import { resolve } from "node:path";
import app from "../dist/server/index.js";
import { localEnvironment } from "../scripts/local-env.mjs";

let cachedEnv;
function getEnv() {
  if (!cachedEnv) {
    cachedEnv = localEnvironment(
      process.env.VERCEL ? "/tmp/.stride-local" : resolve(".stride-local")
    );
  }
  return cachedEnv;
}

export default async function handler(req, res) {
  try {
    const proto = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
    const origin = `${proto}://${host}`;
    const url = new URL(req.url || "/", origin);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") headers.set(key, value);
    }

    const env = getEnv();
    headers.set("oai-authenticated-user-id", "local-owner");
    headers.set("oai-authenticated-user-email", env.STRIDE_OWNER_EMAIL);
    if (!headers.has("origin") && req.method && !["GET", "HEAD"].includes(req.method)) {
      headers.set("origin", origin);
    }

    let body;
    if (req.method && !["GET", "HEAD"].includes(req.method)) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      if (chunks.length) body = Buffer.concat(chunks);
    }

    const webReq = new Request(url, { method: req.method, headers, body });
    const webRes = await app.fetch(webReq, env);

    res.statusCode = webRes.status;
    webRes.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await webRes.arrayBuffer()));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: err?.message || "Server error" }));
  }
}
