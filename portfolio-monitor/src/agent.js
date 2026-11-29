import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { discoverTargets } from "./discovery.js";
import { checkTarget } from "./probe.js";

const MAX_HISTORY = 40;
const MAX_INCIDENTS = 80;
const MAX_LOGS = 120;
const SWEEP_CONCURRENCY = 6;

const DEFAULT_CONFIG = {
  intervalSec: 60,
  latencyThresholdMs: 2500,
  deepAssets: true,
  paused: false,
  webhookUrl: "",
  customTargets: []
};

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonAtomic(filePath, payload) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

function formatDuration(ms) {
  const sec = Math.max(1, Math.round(ms / 1000));
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem ? `${min}m ${rem}s` : `${min}m`;
}

/**
 * Autonomous 24/7 Watchdog Agent that schedules sweeps, records latency/uptime
 * telemetry, manages incident lifecycles, and dispatches alerts.
 */
export class WatchdogAgent extends EventEmitter {
  constructor(portfolioRoot, dataDir) {
    super();
    this.portfolioRoot = portfolioRoot;
    this.dataDir = dataDir;
    this.configPath = path.join(dataDir, "config.json");
    this.statePath = path.join(dataDir, "state.json");

    this.config = { ...DEFAULT_CONFIG, ...readJsonSafe(this.configPath, {}) };
    const savedState = readJsonSafe(this.statePath, {});

    this.metricsById = savedState.metricsById || {};
    this.incidents = Array.isArray(savedState.incidents) ? savedState.incidents : [];
    this.logs = Array.isArray(savedState.logs) ? savedState.logs : [];
    this.sweepCount = Number(savedState.sweepCount || 0);

    this.targets = discoverTargets(this.portfolioRoot, this.config.customTargets);
    this.isSweeping = false;
    this.activeChecks = new Set();
    this.startedAt = new Date().toISOString();
    this.lastSweepAt = savedState.lastSweepAt || null;
    this.lastSweepDurationMs = savedState.lastSweepDurationMs || 0;
    this.nextSweepAt = null;
    this.timer = null;
    this.persistPending = null;
  }

  start() {
    this.log("info", "Watchdog Agent initialized", `${this.targets.length} endpoints discovered across portfolio & local hosts.`);
    this.runSweep("startup");
    this.scheduleNext();
  }

  stop() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.persistStateNow();
  }

  scheduleNext() {
    if (this.timer) clearTimeout(this.timer);
    if (this.config.paused) {
      this.nextSweepAt = null;
      return;
    }
    const ms = Math.max(10, Number(this.config.intervalSec || 60)) * 1000;
    this.nextSweepAt = new Date(Date.now() + ms).toISOString();
    this.timer = setTimeout(async () => {
      await this.runSweep("scheduled");
      this.scheduleNext();
    }, ms);
  }

  log(level, title, detail = "") {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      at: new Date().toISOString(),
      level,
      title,
      detail
    };
    this.logs.unshift(entry);
    if (this.logs.length > MAX_LOGS) this.logs.length = MAX_LOGS;
    this.emit("event", { type: "agent-log", payload: entry });
  }

  schedulePersist() {
    if (this.persistPending) return;
    this.persistPending = setTimeout(() => {
      this.persistPending = null;
      this.persistStateNow();
    }, 600);
  }

  persistStateNow() {
    try {
      writeJsonAtomic(this.statePath, {
        lastSweepAt: this.lastSweepAt,
        lastSweepDurationMs: this.lastSweepDurationMs,
        sweepCount: this.sweepCount,
        metricsById: this.metricsById,
        incidents: this.incidents,
        logs: this.logs
      });
    } catch (err) {
      console.error("Failed to save state:", err.message);
    }
  }

  persistConfig() {
    writeJsonAtomic(this.configPath, this.config);
  }

  refreshTargets() {
    this.targets = discoverTargets(this.portfolioRoot, this.config.customTargets);
    return this.targets;
  }

  async sendWebhook(title, description, colorHex = 0x687c40) {
    const url = (this.config.webhookUrl || "").trim();
    if (!url) return { sent: false, reason: "No webhook URL configured" };

    const isDiscord = url.includes("discord.com") || url.includes("discordapp.com");
    const body = isDiscord
      ? {
          username: "FStack Watchdog",
          embeds: [{ title, description, color: colorHex, timestamp: new Date().toISOString() }]
        }
      : {
          text: `[FStack Watchdog] ${title} — ${description}`,
          title,
          description,
          timestamp: new Date().toISOString()
        };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000)
      });
      return { sent: res.ok, status: res.status };
    } catch (err) {
      return { sent: false, reason: err.message };
    }
  }

  recordOutcome(target, result) {
    const prev = this.metricsById[target.id] || {
      checksTotal: 0,
      checksPassed: 0,
      consecutiveFailures: 0,
      history: [],
      latest: null
    };

    const prevHealth = prev.latest?.health || null;
    const isPassing = result.health === "UP";

    prev.checksTotal += 1;
    if (isPassing) prev.checksPassed += 1;
    prev.consecutiveFailures = isPassing ? 0 : prev.consecutiveFailures + 1;

    prev.history.push({
      at: result.checkedAt,
      health: result.health,
      status: result.httpStatus,
      latencyMs: result.latencyMs
    });
    if (prev.history.length > MAX_HISTORY) {
      prev.history = prev.history.slice(-MAX_HISTORY);
    }

    prev.uptimePct = Number(((prev.checksPassed / prev.checksTotal) * 100).toFixed(1));
    const latencies = prev.history.filter(h => h.latencyMs > 0).map(h => h.latencyMs);
    prev.avgLatencyMs = latencies.length
      ? Math.round(latencies.reduce((sum, n) => sum + n, 0) / latencies.length)
      : 0;
    prev.latest = result;

    this.metricsById[target.id] = prev;
    this.handleIncidentTransition(target, prevHealth, result);
  }

  handleIncidentTransition(target, prevHealth, result) {
    const openIncident = this.incidents.find(i => i.targetId === target.id && i.state === "OPEN");
    const healthy = result.health === "UP";

    if (!healthy && !openIncident) {
      const incident = {
        id: `inc-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        targetId: target.id,
        targetName: target.name,
        url: target.url,
        state: "OPEN",
        severity: result.health === "DOWN" || result.health === "AUTH_BLOCKED" ? "critical" : "warning",
        health: result.health,
        issueSummary: result.issueSummary,
        rootCause: result.rootCause,
        suggestedFix: result.suggestedFix,
        openedAt: result.checkedAt,
        resolvedAt: null,
        durationText: null
      };
      this.incidents.unshift(incident);
      if (this.incidents.length > MAX_INCIDENTS) this.incidents.length = MAX_INCIDENTS;

      this.log(
        incident.severity === "critical" ? "error" : "warn",
        `Incident opened: ${target.name} (${result.health})`,
        `${result.issueSummary} — ${result.rootCause}`
      );
      this.emit("event", { type: "incident", payload: incident });

      if (prevHealth !== null || result.health === "DOWN") {
        this.sendWebhook(
          `🚨 ${target.name} is ${result.health}`,
          `${result.issueSummary}\n${result.rootCause}\nURL: ${target.url}`,
          0xc94238
        );
      }
      return;
    }

    if (!healthy && openIncident) {
      openIncident.health = result.health;
      openIncident.issueSummary = result.issueSummary;
      openIncident.rootCause = result.rootCause;
      openIncident.suggestedFix = result.suggestedFix;
      return;
    }

    if (healthy && openIncident) {
      openIncident.state = "RESOLVED";
      openIncident.resolvedAt = result.checkedAt;
      openIncident.durationText = formatDuration(
        new Date(result.checkedAt).getTime() - new Date(openIncident.openedAt).getTime()
      );
      this.log("ok", `Recovered: ${target.name}`, `Back to UP after ${openIncident.durationText} (${result.latencyMs}ms).`);
      this.emit("event", { type: "incident", payload: openIncident });
      this.sendWebhook(
        `✅ ${target.name} recovered`,
        `Healthy again in ${result.latencyMs}ms after ${openIncident.durationText}.\nURL: ${target.url}`,
        0x48884e
      );
    }
  }

  async checkOneTarget(targetId) {
    this.refreshTargets();
    const target = this.targets.find(t => t.id === targetId);
    if (!target) return null;

    this.activeChecks.add(target.id);
    this.emit("event", { type: "target-checking", payload: { targetId: target.id } });

    const assetCache = new Map();
    const result = await checkTarget(target, {
      latencyThresholdMs: this.config.latencyThresholdMs,
      deepAssets: this.config.deepAssets,
      assetCache
    });

    this.activeChecks.delete(target.id);
    this.recordOutcome(target, result);
    this.log(
      result.health === "UP" ? "ok" : result.health === "DEGRADED" ? "warn" : "error",
      `Checked ${target.name}`,
      `${result.health} · HTTP ${result.httpStatus || "ERR"} · ${result.latencyMs}ms`
    );
    this.schedulePersist();
    this.emit("event", { type: "target-checked", payload: { targetId: target.id, snapshot: this.getTargetView(target) } });
    return this.getTargetView(target);
  }

  async runSweep(reason = "manual") {
    if (this.isSweeping) return false;
    this.isSweeping = true;
    const sweepStart = performance.now();
    this.refreshTargets();

    const sweepNum = this.sweepCount + 1;
    this.log("info", `Sweep #${sweepNum} started (${reason})`, `Auditing ${this.targets.length} endpoints...`);
    this.emit("event", { type: "sweep-start", payload: { sweepNum, total: this.targets.length, reason } });

    const assetCache = new Map();
    const queue = [...this.targets];

    const worker = async () => {
      while (queue.length > 0) {
        const target = queue.shift();
        if (!target) break;
        this.activeChecks.add(target.id);
        const result = await checkTarget(target, {
          latencyThresholdMs: this.config.latencyThresholdMs,
          deepAssets: this.config.deepAssets,
          assetCache
        });
        this.activeChecks.delete(target.id);
        this.recordOutcome(target, result);
        this.emit("event", {
          type: "target-checked",
          payload: { targetId: target.id, snapshot: this.getTargetView(target) }
        });
      }
    };

    await Promise.all(Array.from({ length: Math.min(SWEEP_CONCURRENCY, this.targets.length || 1) }, worker));

    this.sweepCount = sweepNum;
    this.lastSweepAt = new Date().toISOString();
    this.lastSweepDurationMs = Math.round(performance.now() - sweepStart);
    this.isSweeping = false;

    const summary = this.getSummary();
    this.log(
      summary.down > 0 || summary.authBlocked > 0 ? "warn" : "ok",
      `Sweep #${sweepNum} finished in ${this.lastSweepDurationMs}ms`,
      `${summary.up}/${summary.total} UP · ${summary.degraded} degraded · ${summary.down + summary.authBlocked} unreachable`
    );

    this.persistStateNow();
    this.emit("event", { type: "sweep-complete", payload: this.getSnapshot() });
    return true;
  }

  updateConfig(patch) {
    const prevInterval = this.config.intervalSec;
    const prevPaused = this.config.paused;

    if (patch.intervalSec !== undefined) {
      this.config.intervalSec = Math.max(10, Math.min(3600, Number(patch.intervalSec) || 60));
    }
    if (patch.latencyThresholdMs !== undefined) {
      this.config.latencyThresholdMs = Math.max(300, Math.min(15000, Number(patch.latencyThresholdMs) || 2500));
    }
    if (patch.deepAssets !== undefined) this.config.deepAssets = Boolean(patch.deepAssets);
    if (patch.paused !== undefined) this.config.paused = Boolean(patch.paused);
    if (patch.webhookUrl !== undefined) this.config.webhookUrl = String(patch.webhookUrl || "").trim();

    this.persistConfig();
    if (prevInterval !== this.config.intervalSec || prevPaused !== this.config.paused) {
      this.scheduleNext();
    }

    this.log(
      "info",
      this.config.paused ? "Agent monitoring paused" : "Agent schedule updated",
      `Interval: ${this.config.intervalSec}s · Latency limit: ${this.config.latencyThresholdMs}ms`
    );
    this.emit("event", { type: "config-updated", payload: this.getSnapshot() });
    return this.config;
  }

  addCustomTarget({ name, url, meta, expectText }) {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Only http:// and https:// URLs are supported.");
    }
    const id = `custom-${Date.now().toString(36)}`;
    const entry = {
      id,
      name: (name || parsed.hostname).trim().slice(0, 60),
      url: parsed.href,
      meta: (meta || "Custom Monitor").trim().slice(0, 48),
      expectText: (expectText || "").trim().slice(0, 80)
    };
    this.config.customTargets.push(entry);
    this.persistConfig();
    this.refreshTargets();
    this.log("info", `Added target: ${entry.name}`, entry.url);
    this.checkOneTarget(id);
    return entry;
  }

  removeCustomTarget(id) {
    const before = this.config.customTargets.length;
    this.config.customTargets = this.config.customTargets.filter(t => t.id !== id);
    if (this.config.customTargets.length === before) return false;
    delete this.metricsById[id];
    this.persistConfig();
    this.persistStateNow();
    this.refreshTargets();
    this.emit("event", { type: "config-updated", payload: this.getSnapshot() });
    return true;
  }

  getTargetView(target) {
    const m = this.metricsById[target.id] || {};
    return {
      ...target,
      isChecking: this.activeChecks.has(target.id),
      checksTotal: m.checksTotal || 0,
      uptimePct: m.uptimePct ?? 100,
      avgLatencyMs: m.avgLatencyMs || 0,
      consecutiveFailures: m.consecutiveFailures || 0,
      history: m.history || [],
      latest: m.latest || null
    };
  }

  getSummary() {
    const items = this.targets.map(t => this.getTargetView(t));
    let up = 0;
    let degraded = 0;
    let authBlocked = 0;
    let down = 0;
    let pending = 0;
    const latencies = [];

    for (const item of items) {
      const h = item.latest?.health;
      if (!h) pending += 1;
      else if (h === "UP") up += 1;
      else if (h === "DEGRADED") degraded += 1;
      else if (h === "AUTH_BLOCKED") authBlocked += 1;
      else down += 1;

      if (item.latest?.latencyMs > 0) latencies.push(item.latest.latencyMs);
    }

    const avgLatencyMs = latencies.length
      ? Math.round(latencies.reduce((s, n) => s + n, 0) / latencies.length)
      : 0;
    const openIncidents = this.incidents.filter(i => i.state === "OPEN").length;

    let overallHealth = "OPERATIONAL";
    if (down > 0 || authBlocked > 0) overallHealth = "INCIDENT";
    else if (degraded > 0) overallHealth = "DEGRADED";
    else if (pending === items.length) overallHealth = "INITIALIZING";

    return {
      total: items.length,
      up,
      degraded,
      authBlocked,
      down,
      pending,
      avgLatencyMs,
      openIncidents,
      overallHealth
    };
  }

  getSnapshot() {
    return {
      agent: {
        startedAt: this.startedAt,
        isSweeping: this.isSweeping,
        sweepCount: this.sweepCount,
        lastSweepAt: this.lastSweepAt,
        lastSweepDurationMs: this.lastSweepDurationMs,
        nextSweepAt: this.nextSweepAt,
        config: { ...this.config, webhookConfigured: Boolean(this.config.webhookUrl) }
      },
      summary: this.getSummary(),
      targets: this.targets.map(t => this.getTargetView(t)),
      incidents: this.incidents,
      logs: this.logs
    };
  }
}
