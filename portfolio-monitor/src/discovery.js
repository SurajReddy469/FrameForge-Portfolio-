import fs from "node:fs";
import path from "node:path";

const LOCAL_HUB_ORIGIN = "http://localhost:8080/FStack-Portfolio/";

const LOCAL_DEV_SERVERS = [
  {
    id: "local-hub-8080",
    name: "Static Server (:8080)",
    url: "http://localhost:8080/FStack-Portfolio/Suraj-Portfolio.html",
    category: "local",
    meta: "HTTP · :8080",
    expectTitle: "FStack",
    localHint: "python -m http.server 8080"
  },
  {
    id: "local-soniq-3002",
    name: "SONIQ X1 Pro Export (:3002)",
    url: "http://localhost:3002/",
    category: "local",
    meta: "Next.js Static Export · :3002",
    expectTitle: "SONIQ",
    localHint: "Set-Location SONIQ-X1-Pro\\out; python -m http.server 3002"
  },
  {
    id: "local-urbannest-5173",
    name: "UrbanNest Dev (:5173)",
    url: "http://localhost:5173/",
    category: "local",
    meta: "Vite Dev Server · Gig1/Project1",
    localHint: "Set-Location Gig1\\Project1-RealEstate\\client; npm run dev"
  },
  {
    id: "local-gourmet-5174",
    name: "GourmetHaven Dev (:5174)",
    url: "http://localhost:5174/",
    category: "local",
    meta: "Vite Dev Server · Gig1/Project2",
    localHint: "Set-Location Gig1\\Project2-Restaurant\\client; npm run dev"
  },
  {
    id: "local-apex-5175",
    name: "ApexMedia Dev (:5175)",
    url: "http://localhost:5175/",
    category: "local",
    meta: "Vite Dev Server · Gig1/Project3",
    localHint: "Set-Location Gig1\\Project3-Agency\\client; npm run dev"
  },
  {
    id: "local-fitpulse-5176",
    name: "FitPulse Dev (:5176)",
    url: "http://localhost:5176/",
    category: "local",
    meta: "Vite Dev Server · Gig1/Project4",
    localHint: "Set-Location Gig1\\Project4-Gym\\client; npm run dev"
  },
  {
    id: "local-medicare-5177",
    name: "MediCare Plus Dev (:5177)",
    url: "http://localhost:5177/",
    category: "local",
    meta: "Vite Dev Server · Gig1/Project5",
    localHint: "Set-Location Gig1\\Project5-Clinic\\client; npm run dev"
  }
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Decodes common HTML character entities to plain text. */
export function decodeHtml(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—");
}

function resolveProjectUrl(rawHref) {
  if (/^https?:\/\//i.test(rawHref)) return rawHref;
  return new URL(rawHref, LOCAL_HUB_ORIGIN).href;
}

/**
 * Parses <article class="project"> cards from FStack-Portfolio/work.html so
 * every project added or updated in the portfolio is automatically monitored.
 */
export function parseWorkHtmlProjects(portfolioRoot) {
  const workPath = path.join(portfolioRoot, "FStack-Portfolio", "work.html");
  if (!fs.existsSync(workPath)) return [];

  const html = fs.readFileSync(workPath, "utf8");
  const articleRegex = /<article\s+class="project"[^>]*data-cat="([^"]*)"[^>]*>([\s\S]*?)<\/article>/gi;
  const results = [];

  for (const match of html.matchAll(articleRegex)) {
    const subCat = match[1] || "general";
    const block = match[2];
    const hrefMatch = block.match(/<a[^>]+href="([^"]+)"/i);
    const imgMatch = block.match(/<img[^>]+src="([^"]+)"/i);
    const titleMatch =
      block.match(/data-preview-title="([^"]+)"/i) ||
      block.match(/<h3>([\s\S]*?)<\/h3>/i) ||
      block.match(/<strong>([\s\S]*?)<\/strong>/i);
    const metaMatch = block.match(/<div\s+class="project-meta">([\s\S]*?)<\/div>/i);

    if (!hrefMatch || !titleMatch) continue;

    const rawTitle = titleMatch[1]
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const name = decodeHtml(rawTitle);
    const rawHref = hrefMatch[1].trim();
    const resolvedUrl = resolveProjectUrl(rawHref);
    const meta = metaMatch ? decodeHtml(metaMatch[1].trim()) : subCat;
    const rawThumb = imgMatch ? imgMatch[1].trim() : null;
    const thumbUrl = rawThumb ? resolveProjectUrl(rawThumb) : null;
    const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)/i.test(resolvedUrl);

    results.push({
      id: `proj-${slugify(name)}`,
      name,
      url: resolvedUrl,
      rawHref,
      thumbUrl,
      category: "project",
      subCategory: subCat,
      hosting: isLocal ? "local" : "cloud",
      meta,
      source: "work.html",
      localHint: name.includes("STRIDE")
        ? "Start STRIDE Athletics in stride-athletics-admin (port 3000)"
        : isLocal
          ? "Ensure local static hub server is running on port 8080"
          : null
    });
  }

  return results;
}

/**
 * Combines auto-discovered work.html projects, local dev preview servers,
 * and user-added custom endpoints.
 */
export function discoverTargets(portfolioRoot, customTargets = []) {
  const workProjects = parseWorkHtmlProjects(portfolioRoot);

  const localServers = LOCAL_DEV_SERVERS.map(srv => ({
    ...srv,
    subCategory: "dev-server",
    hosting: "local",
    source: "workspace-ports"
  }));

  const customList = (customTargets || []).map(item => ({
    id: item.id || `custom-${slugify(item.name || item.url)}`,
    name: item.name || item.url,
    url: item.url,
    category: "custom",
    subCategory: "custom",
    hosting: /^http:\/\/(127\.0\.0\.1|localhost)/i.test(item.url) ? "local" : "cloud",
    meta: item.meta || "Custom Endpoint",
    source: "user-added",
    expectText: item.expectText || ""
  }));

  return [...workProjects, ...localServers, ...customList];
}
