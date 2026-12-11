import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.avif': 'image/avif',
  '.webmanifest': 'application/manifest+json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

const STATIC_HUB_PREFIXES = [
  '/FStack-Portfolio',
  '/all-sites-hub',
  '/selected-showcase',
  '/projects',
  '/Media',
  '/Docs',
];

const SITES = [
  { port: 4000, name: 'SurajMainPortfolio (Main Hub)', dir: '.', proxyPort: 3005, staticPrefixes: STATIC_HUB_PREFIXES, spa: false },
  { port: 4001, name: 'Muse Dept.', dir: 'projects/muse-dept/client', spa: false },
  { port: 4002, name: 'Estore', dir: 'projects/croma-flashsale', spa: false },
  { port: 4003, name: 'SONIQ X1 Pro', dir: 'projects/soniq-x1-pro/out', spa: false },
  { port: 4004, name: 'UrbanNest Real Estate', dir: 'projects/urbannest/client/dist', spa: true },
  { port: 4006, name: 'Aurelia Medical Center', dir: 'projects/aurelia-medical/out', spa: false },
  { port: 4007, name: 'Helios Home Energy', dir: 'projects/helios-home/out', spa: false },
  { port: 4008, name: 'AAG — The Art of Fire', dir: 'AAG/dist', spa: true },
  { port: 4009, name: 'The Private Residence', dir: 'VillaProject/out', spa: false },
  { port: 4019, name: 'TouchTree', dir: 'projects/touchtree/out', spa: false },
  { port: 4020, name: 'FreshBasket', dir: 'projects/freshbasket/dist', spa: true },
  { port: 4101, name: 'Atelier Forma', dir: 'projects/atelierforma/dist', spa: true },
  { port: 4102, name: 'Aura Botanica', dir: 'projects/aurabotanica/dist', spa: true },
  { port: 4103, name: 'Canvas Curator', dir: 'projects/canvascurator/dist', spa: true },
  { port: 4104, name: 'Gourmet Haven', dir: 'projects/gourmethaven/client/dist', spa: true },
  { port: 4105, name: 'Maison Cacao', dir: 'projects/maisoncacao/dist', spa: true },
  { port: 4106, name: 'Nordic Roast', dir: 'projects/nordicroast/dist', spa: true },
  { port: 4107, name: 'Paw & Cobble', dir: 'projects/pawandcobble/dist', spa: true },
  { port: 4108, name: 'Zero Gravity', dir: 'projects/zerogravity/dist', spa: true },
];

function proxyToLocal(req, res, targetPort) {
  const upstream = http.request(
    {
      hostname: '127.0.0.1',
      port: targetPort,
      path: req.url || '/',
      method: req.method,
      headers: { ...req.headers, host: `localhost:${targetPort}` },
    },
    (upRes) => {
      res.writeHead(upRes.statusCode || 502, upRes.headers);
      upRes.pipe(res);
    }
  );
  upstream.on('error', () => {
    res.writeHead(502, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
      '<!doctype html><html><body style="font-family:system-ui;padding:2rem"><h1>SurajMainPortfolio not running</h1><p>Start it with <code>cd SurajMainPortfolio && npm run start -- -p 3005</code>, or open <a href="/FStack-Portfolio/Suraj-Portfolio.html">FStack Portfolio</a> / <a href="/all-sites-hub/">All-Sites Hub</a>.</p></body></html>'
    );
  });
  req.pipe(upstream);
}

function serveSite(site) {
  const baseDir = path.resolve(ROOT, site.dir);
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);

    if (site.proxyPort) {
      const isStaticLegacy = site.staticPrefixes?.some((prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`));
      if (!isStaticLegacy) {
        proxyToLocal(req, res, site.proxyPort);
        return;
      }
    }

    if (site.rootRedirect && reqPath === '/') {
      res.writeHead(302, { Location: site.rootRedirect });
      res.end();
      return;
    }

    const safeRel = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
    let filePath = path.join(baseDir, safeRel === '/' || safeRel === '\\' ? 'index.html' : safeRel);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      const idx = path.join(filePath, 'index.html');
      if (fs.existsSync(idx)) filePath = idx;
    }

    if (!fs.existsSync(filePath) && !path.extname(filePath)) {
      const htmlCandidate = filePath + '.html';
      if (fs.existsSync(htmlCandidate)) filePath = htmlCandidate;
    }

    if ((!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) && site.spa) {
      filePath = path.join(baseDir, 'index.html');
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`[http://localhost:${site.port}] ${site.name} (already running on another process)`);
      return;
    }
    console.error(`[http://localhost:${site.port}] ${site.name} error:`, err.message);
  });

  server.listen(site.port, '127.0.0.1', () => {
    console.log(`[http://localhost:${site.port}] ${site.name} -> ${site.dir}`);
  });
}

SITES.forEach(serveSite);
