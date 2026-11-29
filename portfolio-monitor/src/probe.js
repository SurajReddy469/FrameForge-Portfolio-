import { decodeHtml } from "./discovery.js";

const USER_AGENT = "FStack-Watchdog/1.0 (+local-monitor)";
const DEFAULT_TIMEOUT_MS = 9000;
const ASSET_TIMEOUT_MS = 5000;

const ERROR_SIGNATURES = [
  { pattern: /DEPLOYMENT_NOT_FOUND/i, code: "VERCEL_DEPLOYMENT_NOT_FOUND", msg: "Vercel deployment is missing or deleted." },
  { pattern: /FUNCTION_INVOCATION_FAILED/i, code: "VERCEL_FUNCTION_CRASH", msg: "Serverless function crashed while rendering." },
  { pattern: /vite-error-overlay|Failed to resolve import/i, code: "VITE_COMPILE_ERROR", msg: "Vite dev server reported a build/import error." },
  { pattern: /Application error:\s*a client-side exception/i, code: "NEXT_CLIENT_ERROR", msg: "Next.js client-side runtime exception shell detected." },
  { pattern: /<title>\s*404[:\s-]*This page could not be found/i, code: "APP_404", msg: "Framework returned a 404 Not Found screen." },
  { pattern: /Vercel Authentication|Sign in to Vercel|Authentication Required/i, code: "VERCEL_AUTH_WALL", msg: "Blocked behind Vercel Deployment Protection login." }
];

async function timedFetch(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const start = performance.now();
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      "User-Agent": USER_AGENT,
      ...(options.headers || {})
    }
  });
  const elapsedMs = Math.round(performance.now() - start);
  return { response, elapsedMs };
}

function extractTagAttrs(html, tagRegex, attrName) {
  const urls = [];
  const attrRegex = new RegExp(`${attrName}=["']([^"']+)["']`, "i");
  for (const match of html.matchAll(tagRegex)) {
    const attrMatch = match[0].match(attrRegex);
    if (attrMatch && attrMatch[1]) {
      const val = attrMatch[1].trim();
      if (val && !val.startsWith("data:") && !val.startsWith("mailto:") && !val.startsWith("#")) {
        urls.push(val);
      }
    }
  }
  return urls;
}

function extractAssetsFromHtml(html, baseUrl, extraThumbUrl = null) {
  const targetOrigin = new URL(baseUrl).origin;
  const cssLinks = extractTagAttrs(html, /<link\b[^>]*rel=["'][^"']*stylesheet[^"']*["'][^>]*>/gi, "href");
  const scriptSrcs = extractTagAttrs(html, /<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>/gi, "src");
  const imgSrcs = extractTagAttrs(html, /<img\b[^>]*\bsrc=["'][^"']+["'][^>]*>/gi, "src");

  const seen = new Set();
  const list = [];

  const addAsset = (rawUrl, kind, isRequiredSameOrigin) => {
    try {
      const resolved = new URL(rawUrl, baseUrl).href;
      if (seen.has(resolved)) return;
      seen.add(resolved);
      const sameOrigin = new URL(resolved).origin === targetOrigin;
      list.push({
        url: resolved,
        kind,
        sameOrigin,
        required: isRequiredSameOrigin && sameOrigin
      });
    } catch {
      // Ignore malformed URLs safely
    }
  };

  cssLinks.forEach(u => addAsset(u, "stylesheet", true));
  scriptSrcs.forEach(u => addAsset(u, "script", true));
  imgSrcs.slice(0, 6).forEach(u => addAsset(u, "image", true));
  if (extraThumbUrl) addAsset(extraThumbUrl, "card-thumb", false);

  return list.slice(0, 14);
}

async function checkSingleAsset(asset, assetCache) {
  if (assetCache && assetCache.has(asset.url)) {
    return { ...asset, ...assetCache.get(asset.url), cached: true };
  }

  let status = 0;
  let ok = false;
  let error = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    status = 0;
    ok = false;
    error = null;
    try {
      let { response } = await timedFetch(asset.url, { method: "HEAD", redirect: "follow" }, ASSET_TIMEOUT_MS);
      if (response.status === 405 || response.status === 501) {
        ({ response } = await timedFetch(asset.url, { method: "GET", redirect: "follow" }, ASSET_TIMEOUT_MS));
      }
      status = response.status;
      ok = status >= 200 && status < 400;
      if (!ok) error = `HTTP ${status}`;
      break;
    } catch (err) {
      error = err?.name === "TimeoutError" ? "Asset timeout" : (err?.cause?.code || err?.message || "Fetch error");
      // Single-threaded local servers (e.g., python http.server) can drop burst sockets
      if (attempt === 0 && /ECONNREFUSED|ECONNRESET|fetch failed/i.test(String(error))) {
        await new Promise(resolve => setTimeout(resolve, 90));
        continue;
      }
      break;
    }
  }

  const outcome = { status, ok, error };
  if (assetCache) assetCache.set(asset.url, outcome);
  return { ...asset, ...outcome, cached: false };
}

async function checkAssetsBounded(assets, assetCache, concurrency = 2) {
  const results = new Array(assets.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < assets.length) {
      const idx = cursor++;
      results[idx] = await checkSingleAsset(assets[idx], assetCache);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, assets.length || 1) }, worker));
  return results;
}

function buildDiagnosis(target, probe) {
  if (probe.networkError) {
    const isRefused = /ECONNREFUSED|fetch failed/i.test(probe.networkError);
    if (target.hosting === "local" && isRefused) {
      return {
        issueSummary: "Local server is offline",
        rootCause: `Connection refused on ${target.url} — the local dev/static process is not listening.`,
        suggestedFix: target.localHint || "Start the local dev server in the project directory."
      };
    }
    return {
      issueSummary: probe.timedOut ? "Request timed out" : "Network unreachable",
      rootCause: probe.networkError,
      suggestedFix: "Verify DNS/internet connectivity or check if the host process crashed."
    };
  }

  if (probe.status === 401 || probe.status === 403 || probe.signature?.code === "VERCEL_AUTH_WALL") {
    return {
      issueSummary: "Protected by Auth Wall",
      rootCause: "Vercel Deployment Protection or SSO intercepted the public HTTP request.",
      suggestedFix: "Disable Deployment Protection in Vercel -> Project Settings -> Security for public portfolio access."
    };
  }

  if (probe.status >= 400 || probe.signature) {
    const msg = probe.signature?.msg || `Endpoint returned HTTP ${probe.status}.`;
    let fix = "Inspect server logs or redeploy the build.";
    if (probe.status === 404 && target.url.includes("vercel.app")) {
      fix = "Verify root directory / output export in Vercel and re-run deployment.";
    } else if (probe.signature?.code === "VITE_COMPILE_ERROR") {
      fix = "Fix the syntax/import error reported by Vite and save the file.";
    }
    return {
      issueSummary: probe.signature ? probe.signature.code : `HTTP ${probe.status} Error`,
      rootCause: msg,
      suggestedFix: fix
    };
  }

  if (probe.brokenRequiredAssets.length > 0) {
    const first = probe.brokenRequiredAssets[0];
    return {
      issueSummary: `${probe.brokenRequiredAssets.length} broken internal asset(s)`,
      rootCause: `${first.kind} failed (${first.error || first.status}): ${first.url}`,
      suggestedFix: target.url.includes("soniq")
        ? "Deploy SONIQ-X1-Pro/out directly so /_next/* assets resolve at root."
        : "Check relative asset paths or rebuild/re-stage the static bundle."
    };
  }

  if (probe.expectTextMissing) {
    return {
      issueSummary: "Expected content missing",
      rootCause: `Page responded 200 OK but expected marker "${target.expectText}" was not found.`,
      suggestedFix: "Check if the wrong route or fallback page is being served."
    };
  }

  if (probe.latencyMs > probe.latencyThresholdMs) {
    return {
      issueSummary: `Slow response (${probe.latencyMs}ms)`,
      rootCause: `Latency exceeded threshold (${probe.latencyThresholdMs}ms). Cold start or heavy upstream load.`,
      suggestedFix: "Warm the route or check external CDN/API latency."
    };
  }

  return {
    issueSummary: "All checks passed",
    rootCause: "HTTP 200 OK, valid HTML structure, and verified assets.",
    suggestedFix: null
  };
}

/**
 * Runs a full multi-layer health check against a target URL (HTTP, HTML, assets, diagnosis).
 */
export async function checkTarget(target, options = {}) {
  const {
    latencyThresholdMs = 2500,
    assetCache = null,
    deepAssets = true
  } = options;

  const checkedAt = new Date().toISOString();
  const state = {
    status: 0,
    ok: false,
    latencyMs: 0,
    finalUrl: target.url,
    redirected: false,
    title: "",
    bytes: 0,
    contentType: "",
    vercelId: "",
    isSpa: false,
    signature: null,
    expectTextMissing: false,
    networkError: null,
    timedOut: false,
    assetsChecked: 0,
    assetsPassed: 0,
    brokenRequiredAssets: [],
    externalWarnings: [],
    latencyThresholdMs
  };

  try {
    const { response, elapsedMs } = await timedFetch(target.url, { method: "GET", redirect: "follow" });
    state.status = response.status;
    state.ok = response.ok;
    state.latencyMs = elapsedMs;
    state.finalUrl = response.url || target.url;
    state.redirected = Boolean(response.redirected);
    state.contentType = response.headers.get("content-type") || "";
    state.vercelId = response.headers.get("x-vercel-id") || "";

    if (state.finalUrl.includes("vercel.com/login") || state.finalUrl.includes("vercel.com/sso")) {
      state.signature = { code: "VERCEL_AUTH_WALL", msg: "Redirected to Vercel SSO login page." };
    }

    const rawText = await response.text();
    state.bytes = Buffer.byteLength(rawText, "utf8");

    if (state.contentType.includes("text/html") || rawText.includes("<html") || rawText.includes("<!doctype")) {
      const titleMatch = rawText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      state.title = titleMatch ? decodeHtml(titleMatch[1].replace(/\s+/g, " ").trim()).slice(0, 120) : "";
      state.isSpa = /id=["'](?:root|__next|app)["']/i.test(rawText);

      for (const sig of ERROR_SIGNATURES) {
        if (sig.pattern.test(rawText)) {
          state.signature = sig;
          break;
        }
      }

      if (target.expectText && !rawText.toLowerCase().includes(target.expectText.toLowerCase())) {
        state.expectTextMissing = true;
      }

      if (deepAssets && state.ok && !state.signature) {
        const assets = extractAssetsFromHtml(rawText, state.finalUrl, target.thumbUrl);
        const assetResults = await checkAssetsBounded(assets, assetCache, target.hosting === "local" ? 2 : 4);
        state.assetsChecked = assetResults.length;
        state.assetsPassed = assetResults.filter(a => a.ok).length;
        state.brokenRequiredAssets = assetResults.filter(a => !a.ok && a.sameOrigin);
        state.externalWarnings = assetResults.filter(a => !a.ok && !a.sameOrigin);
      }
    }
  } catch (err) {
    state.timedOut = err?.name === "TimeoutError" || /aborted/i.test(err?.message || "");
    const code = err?.cause?.code ? `${err.cause.code}: ` : "";
    state.networkError = `${code}${err?.message || "Connection failed"}`;
  }

  let health = "UP";
  if (state.status === 401 || state.status === 403 || state.signature?.code === "VERCEL_AUTH_WALL") {
    health = "AUTH_BLOCKED";
  } else if (state.networkError || !state.ok || state.signature || state.bytes < 64) {
    health = "DOWN";
  } else if (state.brokenRequiredAssets.length > 0 || state.expectTextMissing || state.latencyMs > latencyThresholdMs) {
    health = "DEGRADED";
  }

  const diagnosis = buildDiagnosis(target, state);

  return {
    targetId: target.id,
    checkedAt,
    health,
    httpStatus: state.status,
    latencyMs: state.latencyMs,
    title: state.title,
    bytes: state.bytes,
    finalUrl: state.finalUrl,
    redirected: state.redirected,
    isSpa: state.isSpa,
    vercelId: state.vercelId,
    assetsChecked: state.assetsChecked,
    assetsPassed: state.assetsPassed,
    brokenAssets: state.brokenRequiredAssets.map(a => ({ url: a.url, kind: a.kind, status: a.status, error: a.error })),
    externalWarnings: state.externalWarnings.map(a => ({ url: a.url, kind: a.kind, status: a.status, error: a.error })),
    ...diagnosis
  };
}
