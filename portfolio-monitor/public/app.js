"use strict";

const $ = (sel, root = document) => root.querySelector(sel);

const state = {
  snapshot: null,
  activeView: "control",
  activeGroup: "all",
  hostingFilter: "all",
  layout: "grid",
  search: "",
  inspectId: null,
  loadPreviewFrame: false,
  notifyOnIncident: localStorage.getItem("sentinel.notify") === "true"
};

const els = {
  ssePill: $("#sse-pill"),
  sseLabel: $("#sse-label"),
  nextSweepPill: $("#next-sweep-pill"),
  intervalSelect: $("#interval-select"),
  btnPause: $("#btn-pause"),
  btnSweep: $("#btn-sweep"),
  btnTheme: $("#btn-theme"),
  statusBanner: $("#status-banner"),
  radarFill: $("#radar-fill"),
  dialPct: $("#dial-pct"),
  dialSub: $("#dial-sub"),
  bannerTitle: $("#banner-title"),
  targetsGrid: $("#targets-grid"),
  targetsTbody: $("#targets-tbody"),
  gridWrap: $("#fleet-grid-wrap"),
  tableWrap: $("#fleet-table-wrap"),
  incidentList: $("#incident-list"),
  logFeed: $("#log-feed"),
  inspectDialog: $("#inspect-dialog"),
  addDialog: $("#add-dialog"),
  settingsDialog: $("#settings-dialog")
};

function escHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtClock(iso) {
  if (!iso) return "--:--:--";
  return new Date(iso).toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function extractPopLabel(target) {
  const vid = target.latest?.vercelId;
  if (vid && vid.includes("::")) return vid.split("::")[0].toUpperCase();
  return target.hosting === "local" ? "LOCAL" : "CLOUD";
}

function statusPillHtml(health, isChecking) {
  if (isChecking) return `<span class="tag-badge tag-pending">CHECKING</span>`;
  if (health === "UP") return `<span class="tag-badge tag-up">● UP</span>`;
  if (health === "DEGRADED") return `<span class="tag-badge tag-degraded">▲ WARN</span>`;
  if (health === "AUTH_BLOCKED") return `<span class="tag-badge tag-auth">🔒 AUTH</span>`;
  if (health === "DOWN") return `<span class="tag-badge tag-down">✕ DOWN</span>`;
  return `<span class="tag-badge tag-pending">PENDING</span>`;
}

function buildSparkHtml(history) {
  const slots = 20;
  const recent = history.slice(-slots);
  const pad = Math.max(0, slots - recent.length);
  const bars = [];
  for (let i = 0; i < pad; i++) bars.push(`<span class="sbar is-empty"></span>`);
  for (const h of recent) {
    const cls = h.health === "UP" ? "" : h.health === "DEGRADED" ? "is-degraded" : "is-down";
    const pct = Math.max(22, Math.min(100, Math.round((h.latencyMs || 100) / 14)));
    bars.push(`<span class="sbar ${cls}" style="height:${pct}%" title="${fmtClock(h.at)} · ${h.health} · ${h.latencyMs}ms"></span>`);
  }
  return bars.join("");
}

function getFilteredTargets() {
  const targets = state.snapshot?.targets || [];
  const q = state.search.trim().toLowerCase();

  return targets.filter(t => {
    if (state.activeGroup === "issues") {
      if (!t.latest || t.latest.health === "UP") return false;
    } else if (state.activeGroup !== "all" && t.category !== state.activeGroup) {
      return false;
    }
    if (state.hostingFilter !== "all" && t.hosting !== state.hostingFilter) return false;
    if (q) {
      const hay = `${t.name} ${t.url} ${t.meta} ${t.latest?.vercelId || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderHeroAndKpis() {
  const snap = state.snapshot;
  if (!snap) return;
  const { agent, summary, targets } = snap;

  els.btnSweep.disabled = agent.isSweeping;
  els.btnSweep.textContent = agent.isSweeping ? "Sweeping…" : "Sweep ↻";
  els.btnPause.textContent = agent.config.paused ? "Resume" : "Pause";
  els.intervalSelect.value = String(agent.config.intervalSec || 60);

  if (agent.config.paused) {
    els.ssePill.dataset.state = "paused";
    els.sseLabel.textContent = "PAUSED";
  }

  const ratio = summary.total ? summary.up / summary.total : 0;
  const pct = summary.total ? Math.round(ratio * 100) : 0;
  const circumference = 314.16;
  els.radarFill.style.strokeDashoffset = String((circumference * (1 - ratio)).toFixed(2));
  els.dialPct.textContent = `${pct}%`;
  els.dialSub.textContent = `${summary.up}/${summary.total}`;

  els.statusBanner.dataset.health = summary.overallHealth;
  if (summary.overallHealth === "OPERATIONAL") {
    els.bannerTitle.textContent = "All Systems Online";
  } else if (summary.overallHealth === "DEGRADED") {
    els.bannerTitle.textContent = `${summary.degraded} Warnings`;
  } else if (summary.overallHealth === "INCIDENT") {
    els.bannerTitle.textContent = `${summary.down + summary.authBlocked} Offline`;
  } else {
    els.bannerTitle.textContent = "Scanning…";
  }

  // Topology breakdown
  const cloud = targets.filter(t => t.hosting === "cloud");
  const local = targets.filter(t => t.hosting === "local");
  const cloudUp = cloud.filter(t => t.latest?.health === "UP").length;
  const localUp = local.filter(t => t.latest?.health === "UP").length;

  $("#bd-sweep-tag").textContent = `SWEEP #${agent.sweepCount}`;
  $("#bd-cloud-txt").textContent = `${cloudUp} / ${cloud.length}`;
  $("#bd-cloud-bar").style.width = cloud.length ? `${Math.round((cloudUp / cloud.length) * 100)}%` : "0%";
  $("#bd-local-txt").textContent = `${localUp} / ${local.length}`;
  $("#bd-local-bar").style.width = local.length ? `${Math.round((localUp / local.length) * 100)}%` : "0%";

  // KPIs
  const avgUptime = targets.length
    ? (targets.reduce((acc, t) => acc + (t.uptimePct ?? 100), 0) / targets.length).toFixed(1)
    : "100.0";

  $("#kpi-up").textContent = `${summary.up} / ${summary.total}`;
  $("#kpi-uptime").textContent = `${avgUptime}%`;
  $("#kpi-latency").textContent = `${summary.avgLatencyMs} ms`;
  $("#kpi-incidents").textContent = String(summary.openIncidents);
  $("#nav-inc-count").textContent = `(${summary.openIncidents})`;

  // Pipeline live stats
  $("#arch-stat-sync").textContent = `${targets.length} sites`;
  $("#arch-stat-lat").textContent = `${summary.avgLatencyMs}ms avg`;
  $("#arch-stat-assets").textContent = agent.config.deepAssets ? "ON" : "OFF";
  $("#arch-stat-inc").textContent = `${summary.openIncidents} open`;
}

function renderFilterCounts() {
  const targets = state.snapshot?.targets || [];
  $("#cnt-all").textContent = `(${targets.length})`;
  $("#cnt-project").textContent = `(${targets.filter(t => t.category === "project").length})`;
  $("#cnt-local").textContent = `(${targets.filter(t => t.category === "local").length})`;
  $("#cnt-custom").textContent = `(${targets.filter(t => t.category === "custom").length})`;
  $("#cnt-issues").textContent = `(${targets.filter(t => t.latest && t.latest.health !== "UP").length})`;
}

function renderGridCard(t) {
  const l = t.latest || {};
  const health = l.health || "PENDING";
  const httpStr = l.httpStatus ? String(l.httpStatus) : (l.networkError ? "ERR" : "--");
  const latStr = l.latencyMs ? `${l.latencyMs}ms` : "--";
  const assetStr = l.assetsChecked ? `${l.assetsPassed}/${l.assetsChecked}` : "--";

  return `
    <article class="node-card" data-health="${escHtml(health)}">
      <div class="node-head">
        <div class="node-title-wrap">
          <h3 title="${escHtml(t.name)}">${escHtml(t.name)}</h3>
          <div class="node-meta">${escHtml(t.meta || t.category)}</div>
        </div>
        <div class="node-tags">
          <span class="tag-pop">${escHtml(extractPopLabel(t))}</span>
          ${statusPillHtml(health, t.isChecking)}
        </div>
      </div>

      <div class="node-metrics">
        <div class="nm-cell"><span>HTTP</span><strong>${escHtml(httpStr)}</strong></div>
        <div class="nm-cell"><span>LATENCY</span><strong>${escHtml(latStr)}</strong></div>
        <div class="nm-cell"><span>UPTIME</span><strong>${t.uptimePct ?? 100}%</strong></div>
        <div class="nm-cell"><span>ASSETS</span><strong>${escHtml(assetStr)}</strong></div>
      </div>

      <div class="spark-strip">${buildSparkHtml(t.history || [])}</div>

      <div class="node-foot">
        <div style="display:flex;gap:6px">
          <button type="button" class="nbtn" data-action="check" data-id="${escHtml(t.id)}">Probe</button>
          <button type="button" class="nbtn" data-action="inspect" data-id="${escHtml(t.id)}">Inspect</button>
        </div>
        <div style="display:flex;gap:6px">
          ${t.category === "custom" ? `<button type="button" class="nbtn danger" data-action="delete" data-id="${escHtml(t.id)}">Remove</button>` : ""}
          <a class="nbtn" href="${escHtml(t.url)}" target="_blank" rel="noopener">Open ↗</a>
        </div>
      </div>
    </article>
  `;
}

function renderTableRow(t) {
  const l = t.latest || {};
  const health = l.health || "PENDING";
  return `
    <tr>
      <td><div class="table-site-wrap"><strong title="${escHtml(t.name)}">${escHtml(t.name)}</strong><span class="table-url" title="${escHtml(t.url)}">${escHtml(t.url)}</span></div></td>
      <td>${statusPillHtml(health, t.isChecking)}</td>
      <td><span class="tag-pop">${escHtml(extractPopLabel(t))}</span></td>
      <td style="font-family:var(--font-mono)">${l.httpStatus || (l.networkError ? "ERR" : "--")}</td>
      <td style="font-family:var(--font-mono)">${l.latencyMs ? l.latencyMs + "ms" : "--"}</td>
      <td style="font-family:var(--font-mono)">${l.assetsChecked ? `${l.assetsPassed}/${l.assetsChecked}` : "--"}</td>
      <td style="font-family:var(--font-mono)">${t.uptimePct ?? 100}%</td>
      <td>
        <div style="display:flex;gap:6px">
          <button type="button" class="nbtn" data-action="check" data-id="${escHtml(t.id)}">Probe</button>
          <button type="button" class="nbtn" data-action="inspect" data-id="${escHtml(t.id)}">Inspect</button>
        </div>
      </td>
    </tr>
  `;
}

const GROUP_ORDER = [
  { key: "project", label: "Projects" },
  { key: "local", label: "Local" },
  { key: "custom", label: "Custom" }
];

function renderFleet() {
  const list = getFilteredTargets();
  els.gridWrap.hidden = state.layout !== "grid";
  els.tableWrap.hidden = state.layout !== "table";

  if (!list.length) {
    els.targetsGrid.className = "fleet-grid";
    els.targetsGrid.innerHTML = `<div class="empty-box" style="grid-column:1/-1">No matches.</div>`;
    els.targetsTbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:24px">No matches.</td></tr>`;
    return;
  }

  const ordered = [...list].sort((a, b) => {
    const ia = GROUP_ORDER.findIndex(g => g.key === a.category);
    const ib = GROUP_ORDER.findIndex(g => g.key === b.category);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  if (state.layout === "table") {
    els.targetsTbody.innerHTML = ordered.map(renderTableRow).join("");
    return;
  }

  if (state.activeGroup === "all" && !state.search.trim()) {
    els.targetsGrid.className = "fleet-sections";
    els.targetsGrid.innerHTML = GROUP_ORDER
      .map(g => {
        const items = ordered.filter(t => t.category === g.key);
        if (!items.length) return "";
        const up = items.filter(t => t.latest?.health === "UP").length;
        return `
          <div class="fleet-group">
            <div class="fleet-group-head">
              <span>${g.label}</span>
              <span>${up}/${items.length}</span>
            </div>
            <div class="fleet-grid">${items.map(renderGridCard).join("")}</div>
          </div>
        `;
      })
      .join("");
    return;
  }

  els.targetsGrid.className = "fleet-grid";
  els.targetsGrid.innerHTML = ordered.map(renderGridCard).join("");
}

function renderIncidents() {
  const incidents = state.snapshot?.incidents || [];
  const openCount = incidents.filter(i => i.state === "OPEN").length;
  $("#incident-badge").textContent = `${openCount} open`;

  if (!incidents.length) {
    els.incidentList.innerHTML = `<div class="empty-box">No incidents.</div>`;
    return;
  }

  els.incidentList.innerHTML = incidents.slice(0, 40).map(inc => `
    <div class="inc-card ${inc.state === "OPEN" ? "" : "is-resolved"}">
      <div class="inc-top">
        <span>${inc.state === "OPEN" ? "🚨 OPEN" : "✅ RESOLVED"} · ${escHtml(inc.targetName)}</span>
        <span>${fmtClock(inc.openedAt)}${inc.durationText ? " · " + escHtml(inc.durationText) : ""}</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px">
        <strong>${escHtml(inc.issueSummary)}</strong>
        <span style="color:var(--muted);font-family:var(--font-mono)">${escHtml(inc.url)}</span>
      </div>
    </div>
  `).join("");
}

function renderLogs() {
  const logs = state.snapshot?.logs || [];
  if (!logs.length) {
    els.logFeed.innerHTML = `<div class="empty-box">No logs.</div>`;
    return;
  }

  els.logFeed.innerHTML = logs.slice(0, 60).map(entry => `
    <div class="log-item is-${escHtml(entry.level)}">
      <time>${fmtClock(entry.at)}</time>
      <div>
        <span class="log-t">${escHtml(entry.title)}</span>
        ${entry.detail ? `<span class="log-d">${escHtml(entry.detail)}</span>` : ""}
      </div>
    </div>
  `).join("");
}

function renderInspectModal() {
  if (!state.inspectId || !state.snapshot) return;
  const target = state.snapshot.targets.find(t => t.id === state.inspectId);
  if (!target) return;
  const l = target.latest || {};

  $("#ins-meta").textContent = `${target.meta || target.category} · ${extractPopLabel(target)}`;
  $("#ins-title").textContent = target.name;
  $("#ins-open").href = target.url;

  const issues = [...(l.brokenAssets || []), ...(l.externalWarnings || [])];
  const assetsHtml = issues.length
    ? issues.map(a => `<li><span>${escHtml(a.kind)} · ${escHtml(a.url)}</span><strong style="color:var(--err)">${escHtml(a.error || a.status)}</strong></li>`).join("")
    : `<li><span>${l.assetsChecked || 0} assets</span><strong style="color:var(--ok)">PASS</strong></li>`;

  $("#ins-body").innerHTML = `
    <div class="ins-stats">
      <div class="ins-tile"><span>STATUS</span><strong>${escHtml(l.health || "PENDING")}</strong></div>
      <div class="ins-tile"><span>HTTP</span><strong>${l.httpStatus || "ERR"}</strong></div>
      <div class="ins-tile"><span>LATENCY</span><strong>${l.latencyMs || 0}ms / ${target.avgLatencyMs || 0}ms</strong></div>
      <div class="ins-tile"><span>SIZE</span><strong>${l.bytes ? (l.bytes / 1024).toFixed(1) + " KB" : "--"}</strong></div>
    </div>

    <div class="ins-tile">
      <span>TITLE</span>
      <strong>${escHtml(l.title || "--")}</strong>
    </div>

    <div class="ins-tile">
      <span>URL</span>
      <strong>${escHtml(l.finalUrl || target.url)}</strong>
    </div>

    ${l.health && l.health !== "UP" ? `
      <div class="ins-tile">
        <span>ISSUE</span>
        <strong>${escHtml(l.issueSummary || "--")}</strong>
      </div>
    ` : ""}

    <div>
      <span style="display:block;font:700 10.5px var(--font-mono);color:var(--muted);margin-bottom:6px">ASSETS</span>
      <ul class="asset-table">${assetsHtml}</ul>
    </div>

    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font:700 10.5px var(--font-mono);color:var(--muted)">PREVIEW</span>
        <button type="button" class="nbtn" id="ins-toggle-frame">${state.loadPreviewFrame ? "Hide" : "Show"}</button>
      </div>
      ${state.loadPreviewFrame ? `<div class="preview-box"><iframe src="${escHtml(target.url)}" title="Preview"></iframe></div>` : ""}
    </div>
  `;
}

function renderAll() {
  renderHeroAndKpis();
  renderFilterCounts();
  renderFleet();
  renderIncidents();
  renderLogs();
  if (els.inspectDialog.open) renderInspectModal();
}

function setActiveView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.view === viewName));
  });
  document.querySelectorAll(".view-pane").forEach(pane => {
    pane.hidden = pane.dataset.pane !== viewName;
  });
}

// Countdown readout
setInterval(() => {
  const snap = state.snapshot;
  if (!snap) return;
  if (snap.agent.config.paused) {
    els.nextSweepPill.textContent = "PAUSED";
    return;
  }
  if (snap.agent.isSweeping) {
    els.nextSweepPill.textContent = "SWEEPING";
    return;
  }
  const ms = snap.agent.nextSweepAt ? new Date(snap.agent.nextSweepAt).getTime() - Date.now() : 0;
  els.nextSweepPill.textContent = `NEXT ${Math.max(0, Math.ceil(ms / 1000))}s`;
}, 1000);

function connectStream() {
  const es = new EventSource("/api/events");

  es.addEventListener("open", () => {
    els.ssePill.dataset.state = "live";
    els.sseLabel.textContent = "LIVE";
  });

  es.addEventListener("snapshot", e => {
    state.snapshot = JSON.parse(e.data);
    renderAll();
  });

  es.addEventListener("sweep-start", e => {
    const d = JSON.parse(e.data);
    if (state.snapshot) {
      state.snapshot.agent.isSweeping = true;
      renderHeroAndKpis();
    }
    els.sseLabel.textContent = `0/${d.total}`;
  });

  es.addEventListener("target-checked", e => {
    const { targetId, snapshot } = JSON.parse(e.data);
    if (!state.snapshot) return;
    const idx = state.snapshot.targets.findIndex(t => t.id === targetId);
    if (idx !== -1) state.snapshot.targets[idx] = snapshot;
    renderFleet();
    renderFilterCounts();
    if (state.inspectId === targetId && els.inspectDialog.open) renderInspectModal();
  });

  es.addEventListener("sweep-complete", e => {
    state.snapshot = JSON.parse(e.data);
    els.sseLabel.textContent = "LIVE";
    renderAll();
  });

  es.addEventListener("config-updated", e => {
    state.snapshot = JSON.parse(e.data);
    renderAll();
  });

  es.addEventListener("incident", e => {
    const inc = JSON.parse(e.data);
    if (state.notifyOnIncident && inc.state === "OPEN" && "Notification" in window && Notification.permission === "granted") {
      new Notification(inc.targetName, { body: `${inc.health} · ${inc.issueSummary}` });
    }
    if (!state.snapshot) return;
    const idx = state.snapshot.incidents.findIndex(i => i.id === inc.id);
    if (idx >= 0) state.snapshot.incidents[idx] = inc;
    else state.snapshot.incidents.unshift(inc);
    renderIncidents();
  });

  es.addEventListener("agent-log", e => {
    const entry = JSON.parse(e.data);
    if (!state.snapshot) return;
    state.snapshot.logs.unshift(entry);
    if (state.snapshot.logs.length > 100) state.snapshot.logs.length = 100;
    renderLogs();
  });

  es.onerror = () => {
    els.ssePill.dataset.state = "error";
    els.sseLabel.textContent = "OFFLINE";
  };
}

async function postJson(url, body = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return res.json();
}

// Navigation & Controls
document.querySelector(".page-nav").addEventListener("click", e => {
  const btn = e.target.closest(".nav-tab");
  if (btn) setActiveView(btn.dataset.view);
});

els.btnSweep.addEventListener("click", () => postJson("/api/scan"));
els.btnPause.addEventListener("click", () => postJson("/api/agent", { paused: !state.snapshot?.agent.config.paused }));
els.intervalSelect.addEventListener("change", () => postJson("/api/agent", { intervalSec: Number(els.intervalSelect.value) }));

document.querySelector(".filter-pills").addEventListener("click", e => {
  const btn = e.target.closest(".fpill");
  if (!btn) return;
  state.activeGroup = btn.dataset.group;
  document.querySelectorAll(".fpill").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  renderFleet();
});

document.querySelector(".view-switch").addEventListener("click", e => {
  const btn = e.target.closest("[data-layout]");
  if (!btn) return;
  state.layout = btn.dataset.layout;
  document.querySelectorAll("[data-layout]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
  renderFleet();
});

$("#hosting-filter").addEventListener("change", e => {
  state.hostingFilter = e.target.value;
  renderFleet();
});

$("#search-input").addEventListener("input", e => {
  state.search = e.target.value;
  renderFleet();
});

document.addEventListener("keydown", e => {
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && !els.inspectDialog.open) {
    e.preventDefault();
    setActiveView("control");
    $("#search-input").focus();
  }
});

async function handleTargetAction(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "check") {
    btn.disabled = true;
    btn.textContent = "…";
    await postJson(`/api/scan?id=${encodeURIComponent(id)}`);
    btn.disabled = false;
    btn.textContent = "Probe";
  } else if (action === "inspect") {
    state.inspectId = id;
    state.loadPreviewFrame = true;
    renderInspectModal();
    els.inspectDialog.showModal();
  } else if (action === "delete") {
    await fetch(`/api/targets/${encodeURIComponent(id)}`, { method: "DELETE" });
  }
}

els.targetsGrid.addEventListener("click", handleTargetAction);
els.targetsTbody.addEventListener("click", handleTargetAction);

$("#ins-body").addEventListener("click", e => {
  if (e.target.id === "ins-toggle-frame") {
    state.loadPreviewFrame = !state.loadPreviewFrame;
    renderInspectModal();
  }
});

$("#ins-recheck").addEventListener("click", async () => {
  if (!state.inspectId) return;
  $("#ins-recheck").disabled = true;
  await postJson(`/api/scan?id=${encodeURIComponent(state.inspectId)}`);
  $("#ins-recheck").disabled = false;
  renderInspectModal();
});

$("#btn-add-target").addEventListener("click", () => {
  $("#add-msg").textContent = "";
  els.addDialog.showModal();
});

$("#add-form").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await postJson("/api/targets", {
    name: fd.get("name"),
    url: fd.get("url"),
    meta: fd.get("meta"),
    expectText: fd.get("expectText")
  });
  if (res.ok) {
    e.target.reset();
    els.addDialog.close();
  } else {
    $("#add-msg").textContent = res.error || "Error";
  }
});

$("#btn-settings").addEventListener("click", () => {
  const cfg = state.snapshot?.agent.config;
  if (cfg) {
    const form = $("#settings-form");
    form.elements.latencyThresholdMs.value = cfg.latencyThresholdMs;
    form.elements.deepAssets.checked = Boolean(cfg.deepAssets);
    form.elements.webhookUrl.value = cfg.webhookUrl || "";
  }
  $("#browser-notify").checked = state.notifyOnIncident;
  $("#settings-msg").textContent = "";
  els.settingsDialog.showModal();
});

$("#settings-form").addEventListener("submit", async e => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const wantNotify = $("#browser-notify").checked;
  if (wantNotify && "Notification" in window && Notification.permission === "default") {
    await Notification.requestPermission();
  }
  state.notifyOnIncident = wantNotify;
  localStorage.setItem("sentinel.notify", String(wantNotify));

  const res = await postJson("/api/agent", {
    latencyThresholdMs: Number(fd.get("latencyThresholdMs")),
    deepAssets: e.target.elements.deepAssets.checked,
    webhookUrl: fd.get("webhookUrl")
  });
  $("#settings-msg").textContent = res.ok ? "Saved ✓" : (res.error || "Error");
});

$("#btn-test-webhook").addEventListener("click", async () => {
  const url = $("#settings-form").elements.webhookUrl.value.trim();
  if (!url) {
    $("#settings-msg").textContent = "URL required";
    return;
  }
  const res = await postJson("/api/webhook/test", { webhookUrl: url });
  $("#settings-msg").textContent = res.sent ? "Sent ✓" : `Failed (${res.reason || res.status})`;
});

document.querySelectorAll("dialog").forEach(dlg => {
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest("[data-close]")) dlg.close();
  });
});

// Theme toggle
(() => {
  const root = document.documentElement;
  const syncTheme = () => {
    const light = root.getAttribute("data-theme") === "light";
    els.btnTheme.textContent = light ? "☾ Dark" : "☀ Light";
  };
  syncTheme();
  els.btnTheme.addEventListener("click", () => {
    const light = root.getAttribute("data-theme") === "light";
    if (light) {
      root.removeAttribute("data-theme");
      localStorage.setItem("watchdog.theme", "dark");
    } else {
      root.setAttribute("data-theme", "light");
      localStorage.setItem("watchdog.theme", "light");
    }
    syncTheme();
  });
})();

connectStream();
