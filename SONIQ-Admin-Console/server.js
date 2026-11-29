const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3001;
const HOST = "127.0.0.1";
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");
const ALLOWED_ORIGINS = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const FINISHES = {
  black: "Midnight Black",
  silver: "Arctic Silver",
  beige: "Sand Beige",
};
const ACCESSORIES = {
  stand: { name: "Aluminum Headphone Stand", price: 4900, stock: "stand" },
  cable: { name: "4.4mm Balanced OFC Cable", price: 3900, stock: "cable" },
  pads: { name: "Memory-Foam Cooling Velour Cushions", price: 3500, stock: "pads" },
};
const CURRENCY_RATES = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 86.5, CAD: 1.36 };

function seedStore() {
  const now = Date.now();
  return {
    metrics: { grossSales: 148920, unitsDispatched: 512, averageOrderValue: 298.4, qualityPassRate: 99.85 },
    orders: [
      { id: "SQ-8E49A21F", customer: "Elena Rostova", finish: "Midnight Black", qty: 1, total: "$312.00", method: "DHL Express", status: "Dispatched", time: "8m ago", created: now - 8 * 60000, items: [{ finish: "black", quantity: 1 }], accessories: ["stand", "cable"], delivery: "express", currency: "USD", code: "", demo: true },
      { id: "SQ-3B91C804", customer: "Marcus Thorne", finish: "Arctic Silver", qty: 2, total: "$533.00", method: "Standard", status: "QC Approved", time: "24m ago", created: now - 24 * 60000, items: [{ finish: "silver", quantity: 2 }], accessories: [], delivery: "standard", currency: "USD", code: "", demo: true },
      { id: "SQ-7D15A902", customer: "Kenji Sato", finish: "Sand Beige", qty: 1, total: "$298.00", method: "DHL Express", status: "Calibrating", time: "46m ago", created: now - 46 * 60000, items: [{ finish: "beige", quantity: 1 }], accessories: [], delivery: "express", currency: "USD", code: "", demo: true },
      { id: "SQ-1F82D345", customer: "Claire Dupont", finish: "Midnight Black", qty: 1, total: "$249.00", method: "Standard", status: "Delivered", time: "2h ago", created: now - 2 * 3600000, items: [{ finish: "black", quantity: 1 }], accessories: [], delivery: "standard", currency: "USD", code: "", demo: true },
    ],
    stock: {
      black: { name: "Midnight Black", sku: "SQ-X1P-BLK", bin: "B4-02", count: 42, mark: "●" },
      silver: { name: "Arctic Silver", sku: "SQ-X1P-SLV", bin: "B4-08", count: 9, mark: "◐" },
      beige: { name: "Sand Beige", sku: "SQ-X1P-BGE", bin: "B4-14", count: 6, mark: "◒" },
      stand: { name: "Aluminum Headphone Stand", sku: "ACC-STD-01", bin: "ACC-01", count: 34, mark: "⌂" },
      cable: { name: "4.4mm Balanced OFC Cable", sku: "ACC-CBL-02", bin: "ACC-02", count: 28, mark: "⌁" },
      pads: { name: "Memory-Foam Cooling Velour Cushions", sku: "ACC-PAD-03", bin: "ACC-03", count: 18, mark: "◍" },
    },
    events: [
      { text: "Order SQ-8E49A21F passed acoustic burn-in (0.048% THD)", time: "2m ago", icon: "✓" },
      { text: "X1 Pro configured in Sand Beige with engraving", time: "5m ago", icon: "◈" },
      { text: "DHL Express pickup dispatched from Aachen Hub", time: "11m ago", icon: "↗" },
      { text: "Promo code SONIQ10 redeemed in Munich", time: "18m ago", icon: "％" },
    ],
  };
}

let store = seedStore();
let storeReady = loadStore();
let writeQueue = Promise.resolve();

async function loadStore() {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  try {
    const saved = JSON.parse(await fs.promises.readFile(STORE_PATH, "utf8"));
    if (saved && Array.isArray(saved.orders) && saved.stock && Array.isArray(saved.events)) {
      store = { ...seedStore(), ...saved };
      return;
    }
  } catch (error) {
    if (error.code !== "ENOENT") console.error("Could not read saved demo store:", error.message);
  }
  store = seedStore();
  await writeStoreSnapshot();
}

async function writeStoreSnapshot() {
  const content = JSON.stringify(store, null, 2);
  const temporaryPath = STORE_PATH + ".tmp";
  await fs.promises.writeFile(temporaryPath, content, "utf8");
  await fs.promises.rename(temporaryPath, STORE_PATH);
}

function serializeMutation(mutation) {
  const operation = writeQueue.then(async () => {
    await storeReady;
    const result = await mutation();
    await writeStoreSnapshot();
    return result;
  });
  writeQueue = operation.catch(() => {});
  return operation;
}

function sendJson(res, status, value, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(value));
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "600");
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) {
        reject(Object.assign(new Error("Request is too large."), { status: 413 }));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(Object.assign(new Error("Request body must be valid JSON."), { status: 400 })); }
    });
    req.on("error", reject);
  });
}

function addEvent(text, icon) {
  store.events.unshift({ text, icon: icon || "•", time: "Just now" });
  store.events = store.events.slice(0, 20);
}

function formatMoney(cents, currency) {
  const rate = CURRENCY_RATES[currency] || 1;
  const amount = (cents / 100) * rate;
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function cleanName(value) {
  return String(value || "Guest customer").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 80) || "Guest customer";
}

function validateOrder(body) {
  if (body.demo === true) {
    const sampleNames = ["Julian Vane", "Sora Takahashi", "Beatrix Von Holtz", "Liam O’Connor"];
    const availableFinish = Object.keys(FINISHES).find((finish) => store.stock[finish]?.count > 0);
    if (!availableFinish) throw Object.assign(new Error("No headphone finishes are currently in stock."), { status: 409 });
    return { customer: sampleNames[Math.floor(Math.random() * sampleNames.length)], items: [{ finish: availableFinish, quantity: 1 }], accessories: [], delivery: "standard", currency: "USD", code: "", demo: true };
  }

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 3) {
    throw Object.assign(new Error("Choose at least one headphone finish."), { status: 400 });
  }
  const items = [];
  const seen = new Set();
  for (const item of body.items) {
    if (!item || !Object.hasOwn(FINISHES, item.finish) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99 || seen.has(item.finish)) {
      throw Object.assign(new Error("The selected finish or quantity is invalid."), { status: 400 });
    }
    seen.add(item.finish);
    items.push({ finish: item.finish, quantity: item.quantity });
  }
  const allowedAccessories = Array.isArray(body.accessories) ? [...new Set(body.accessories)] : [];
  if (allowedAccessories.some((id) => !Object.hasOwn(ACCESSORIES, id))) {
    throw Object.assign(new Error("One of the selected accessories is unavailable."), { status: 400 });
  }
  const delivery = body.delivery === "express" ? "express" : body.delivery === "standard" ? "standard" : null;
  if (!delivery) throw Object.assign(new Error("Choose a delivery method."), { status: 400 });
  const currency = Object.hasOwn(CURRENCY_RATES, body.currency) ? body.currency : "USD";
  const code = String(body.code || "").trim().toUpperCase();
  if (code && code !== "SONIQ10") throw Object.assign(new Error("That sample discount code is no longer active."), { status: 400 });
  return { customer: cleanName(body.customer), items, accessories: allowedAccessories, delivery, currency, code, demo: true };
}

function createOrder(input) {
  for (const item of input.items) {
    if (store.stock[item.finish].count < item.quantity) {
      throw Object.assign(new Error("There is not enough stock in " + FINISHES[item.finish] + ". Refresh availability and try again."), { status: 409 });
    }
  }
  for (const id of input.accessories) {
    const stockId = ACCESSORIES[id].stock;
    if (store.stock[stockId].count < 1) {
      throw Object.assign(new Error(ACCESSORIES[id].name + " is out of stock."), { status: 409 });
    }
  }

  const quantity = input.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = input.items.reduce((sum, item) => sum + 24900 * item.quantity, 0) + input.accessories.reduce((sum, id) => sum + ACCESSORIES[id].price, 0);
  const discount = input.code === "SONIQ10" ? Math.round(subtotal / 10) : 0;
  const shipping = input.delivery === "express" ? 1500 : 0;
  const totalCents = subtotal - discount + shipping;
  const created = Date.now();
  const id = "SQ-" + require("crypto").randomBytes(4).toString("hex").toUpperCase();
  const order = {
    id,
    customer: input.customer,
    finish: input.items.map((item) => FINISHES[item.finish]).join(" + "),
    qty: quantity,
    items: input.items,
    accessories: input.accessories,
    code: input.code,
    delivery: input.delivery,
    currency: input.currency,
    totalCents,
    total: formatMoney(totalCents, input.currency),
    method: input.delivery === "express" ? "DHL Express" : "Standard",
    status: "Calibrating",
    time: "Just now",
    created,
    demo: true,
    paymentStatus: "Not charged",
  };

  for (const item of input.items) store.stock[item.finish].count -= item.quantity;
  for (const accessoryId of input.accessories) store.stock[ACCESSORIES[accessoryId].stock].count -= 1;
  store.orders.unshift(order);
  addEvent("Demo order " + id + " created for " + input.customer, "＋");
  return order;
}

async function handleApi(req, res, url) {
  cors(req, res);
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return true;
  }
  const pathname = url.pathname;
  if (!pathname.startsWith("/api/")) return false;
  await storeReady;
  await writeQueue;

  if (req.method === "GET" && pathname === "/api/store") {
    sendJson(res, 200, { metrics: store.metrics, orders: store.orders, stock: store.stock, events: store.events });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/orders") {
    const body = await readJson(req);
    const input = validateOrder(body);
    const order = await serializeMutation(async () => createOrder(input));
    sendJson(res, 201, { order });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/orders") {
    sendJson(res, 200, { orders: store.orders });
    return true;
  }

  const orderMatch = pathname.match(/^\/api\/orders\/(SQ-[A-F0-9]{8})$/i);
  if (orderMatch && req.method === "GET") {
    const order = store.orders.find((entry) => entry.id === orderMatch[1].toUpperCase());
    if (!order) sendJson(res, 404, { error: "No demo order matches that confirmation number." });
    else sendJson(res, 200, { order });
    return true;
  }

  if (orderMatch && req.method === "PATCH") {
    const body = await readJson(req);
    const allowedStatuses = ["Calibrating", "QC Approved", "Dispatched", "Delivered"];
    if (!allowedStatuses.includes(body.status)) {
      sendJson(res, 400, { error: "Choose a valid fulfillment status." });
      return true;
    }
    const order = await serializeMutation(async () => {
      const found = store.orders.find((entry) => entry.id === orderMatch[1].toUpperCase());
      if (!found) return null;
      found.status = body.status;
      found.time = "Just now";
      addEvent("Order " + found.id + " moved to " + body.status, "↗");
      return found;
    });
    if (!order) sendJson(res, 404, { error: "Order not found." });
    else sendJson(res, 200, { order });
    return true;
  }

  const stockMatch = pathname.match(/^\/api\/inventory\/(black|silver|beige|stand|cable|pads)$/);
  if (stockMatch && req.method === "PATCH") {
    const body = await readJson(req);
    if (![ -1, 1, 25 ].includes(body.delta)) {
      sendJson(res, 400, { error: "Stock adjustment must be −1, +1, or +25 units." });
      return true;
    }
    const item = await serializeMutation(async () => {
      const found = store.stock[stockMatch[1]];
      found.count = Math.max(0, found.count + body.delta);
      addEvent("Inventory updated: " + found.name + " (" + (body.delta > 0 ? "+" : "") + body.delta + " units)", "▤");
      return found;
    });
    sendJson(res, 200, { item, stock: store.stock });
    return true;
  }

  sendJson(res, 404, { error: "API endpoint not found." });
  return true;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (await handleApi(req, res, url)) return;

    let decodedPath;
    try { decodedPath = decodeURIComponent(url.pathname); }
    catch { sendJson(res, 400, { error: "Invalid URL path." }); return; }
    const relativePath = decodedPath === "/" ? "index.html" : decodedPath.replace(/^\/+/, "");
    let filePath = path.resolve(PUBLIC_DIR, relativePath);
    if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }
    if (!path.extname(filePath)) {
      if (fs.existsSync(filePath + ".html")) filePath += ".html";
      else filePath = path.join(filePath, "index.html");
    }

    fs.stat(filePath, (error, stats) => {
      if (error || !stats.isFile()) {
        fs.readFile(path.join(PUBLIC_DIR, "index.html"), (fallbackError, data) => {
          if (fallbackError) {
            res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("404 Not Found");
          } else {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
            res.end(data);
          }
        });
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream", "Cache-Control": "no-cache" });
      fs.createReadStream(filePath).pipe(res);
    });
  } catch (error) {
    if (!res.headersSent) sendJson(res, error.status || 500, { error: error.message || "Unexpected server error." });
    else res.end();
  }
});

server.listen(PORT, HOST, async () => {
  await storeReady;
  console.log("SONIQ Ops demo API and dashboard running at http://localhost:" + PORT);
});
