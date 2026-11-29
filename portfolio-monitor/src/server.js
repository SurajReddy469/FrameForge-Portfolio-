import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WatchdogAgent } from "./agent.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONITOR_ROOT = path.resolve(__dirname, "..");
const PORTFOLIO_ROOT = path.resolve(MONITOR_ROOT, "..");
const PUBLIC_DIR = path.join(MONITOR_ROOT, "public");
const DATA_DIR = path.join(MONITOR_ROOT, "data");

const PORT = Number(process.env.MONITOR_PORT || 4300);
const HOST = process.env.MONITOR_HOST || "127.0.0.1";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

const agent = new WatchdogAgent(PORTFOLIO_ROOT, DATA_DIR);
const sseClients = new Set();

agent.on("event", evt => {
  const frame = `event: ${evt.type}\ndata: ${JSON.stringify(evt.payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(frame);
    } catch {
      sseClients.delete(res);
    }
  }
});

function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, status, payload) {
  setCorsHeaders(res);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 64_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(reqPath, res) {
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath;
  const resolved = path.resolve(PUBLIC_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(PUBLIC_DIR) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache"
  });
  fs.createReadStream(resolved).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = reqUrl.pathname;

  if (req.method === "OPTIONS") {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  try {
    if (req.method === "GET" && pathname === "/api/health") {
      const snap = agent.getSnapshot();
      return sendJson(res, 200, {
        ok: true,
        overallHealth: snap.summary.overallHealth,
        summary: snap.summary,
        lastSweepAt: snap.agent.lastSweepAt,
        isSweeping: snap.agent.isSweeping,
        paused: snap.agent.config.paused,
        dashboardUrl: `http://${HOST}:${PORT}`
      });
    }

    if (req.method === "GET" && pathname === "/api/status") {
      return sendJson(res, 200, agent.getSnapshot());
    }

    if (req.method === "GET" && pathname === "/api/events") {
      setCorsHeaders(res);
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive"
      });
      res.write(`event: snapshot\ndata: ${JSON.stringify(agent.getSnapshot())}\n\n`);
      sseClients.add(res);
      req.on("close", () => sseClients.delete(res));
      return;
    }

    if (req.method === "POST" && pathname === "/api/scan") {
      const targetId = reqUrl.searchParams.get("id");
      if (targetId) {
        const view = await agent.checkOneTarget(targetId);
        if (!view) return sendJson(res, 404, { error: "Target not found" });
        return sendJson(res, 200, { ok: true, target: view });
      }
      const started = await agent.runSweep("manual");
      return sendJson(res, 200, { ok: true, started, snapshot: agent.getSnapshot() });
    }

    if (req.method === "POST" && pathname === "/api/agent") {
      const body = await readBody(req);
      const updated = agent.updateConfig(body);
      return sendJson(res, 200, { ok: true, config: updated, snapshot: agent.getSnapshot() });
    }

    if (req.method === "POST" && pathname === "/api/targets") {
      const body = await readBody(req);
      if (!body.url) return sendJson(res, 400, { error: "URL is required" });
      const created = agent.addCustomTarget(body);
      return sendJson(res, 201, { ok: true, target: created });
    }

    if (req.method === "DELETE" && pathname.startsWith("/api/targets/")) {
      const id = decodeURIComponent(pathname.replace("/api/targets/", ""));
      const removed = agent.removeCustomTarget(id);
      if (!removed) return sendJson(res, 404, { error: "Custom target not found" });
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === "POST" && pathname === "/api/webhook/test") {
      const body = await readBody(req);
      if (body.webhookUrl !== undefined) {
        agent.updateConfig({ webhookUrl: body.webhookUrl });
      }
      const resHook = await agent.sendWebhook(
        "🔔 FStack Watchdog Test Alert",
        `Connected from local monitor at http://${HOST}:${PORT} (${agent.targets.length} endpoints watched).`,
        0x687c40
      );
      return sendJson(res, resHook.sent ? 200 : 400, resHook);
    }

    if (req.method === "GET") {
      return serveStaticFile(pathname, res);
    }

    sendJson(res, 404, { error: "Endpoint not found" });
  } catch (err) {
    sendJson(res, 400, { error: err.message || "Request failed" });
  }
});

// Keep SSE connections alive through proxies/browsers
const heartbeat = setInterval(() => {
  for (const res of sseClients) {
    try {
      res.write(": ping\n\n");
    } catch {
      sseClients.delete(res);
    }
  }
}, 20000);

server.listen(PORT, HOST, () => {
  console.log(`FStack Watchdog Dashboard listening on http://${HOST}:${PORT}`);
  agent.start();
});

function shutdown() {
  clearInterval(heartbeat);
  agent.stop();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
