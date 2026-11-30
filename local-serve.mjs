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
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const SITES = [
  { port: 4000, name: 'FStack Portfolio', dir: '.', rootRedirect: '/FStack-Portfolio/Suraj-Portfolio.html', spa: false },
  { port: 4001, name: 'Muse Dept.', dir: 'Gig1/Project6-FashionBoutique/client', spa: false },
  { port: 4002, name: 'Croma Flash Sale', dir: 'Croma-FlashSale-Storefront', spa: false },
  { port: 4003, name: 'SONIQ X1 Pro', dir: 'SONIQ-X1-Pro/out', spa: false },
  { port: 4004, name: 'UrbanNest Real Estate', dir: 'Gig1/Project1-RealEstate/client/dist', spa: true },
  { port: 4005, name: 'GourmetHaven', dir: 'Gig1/Project2-Restaurant/client/dist', spa: true },
  { port: 4006, name: 'ApexMedia Agency', dir: 'Gig1/Project3-Agency/client/dist', spa: true },
  { port: 4007, name: 'FitPulse Gym', dir: 'Gig1/Project4-Gym/client/dist', spa: true },
  { port: 4008, name: 'MediCare Plus Clinic', dir: 'Gig1/Project5-Clinic/client/dist', spa: true },
  { port: 4009, name: 'Vanguard Chrono', dir: 'Gig2/Store01-VanguardChrono/dist', spa: true },
  { port: 4010, name: 'Zero Gravity NYC', dir: 'Gig2/Store02-ZeroGravityNYC/dist', spa: true },
  { port: 4011, name: 'Aura Botanica', dir: 'Gig2/Store03-AuraBotanica/dist', spa: true },
  { port: 4012, name: 'Nordic Roast Co.', dir: 'Gig2/Store04-NordicRoast/dist', spa: true },
  { port: 4013, name: 'KeyCraft Labs', dir: 'Gig2/Store05-KeyCraftLabs/dist', spa: true },
  { port: 4014, name: 'VeloCore Athletics', dir: 'Gig2/Store06-VeloCoreAthletics/dist', spa: true },
  { port: 4015, name: 'Atelier Forma', dir: 'Gig2/Store07-AtelierForma/dist', spa: true },
  { port: 4016, name: 'Maison Cacao', dir: 'Gig2/Store08-MaisonCacao/dist', spa: true },
  { port: 4017, name: 'Paw & Cobble', dir: 'Gig2/Store09-PawAndCobble/dist', spa: true },
  { port: 4018, name: 'Canvas & Curator', dir: 'Gig2/Store10-CanvasCurator/dist', spa: true },
];

function serveSite(site) {
  const baseDir = path.resolve(ROOT, site.dir);
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);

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

  server.listen(site.port, '127.0.0.1', () => {
    console.log(`[http://localhost:${site.port}] ${site.name} -> ${site.dir}`);
  });
}

SITES.forEach(serveSite);
