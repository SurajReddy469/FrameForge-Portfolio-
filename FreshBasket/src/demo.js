import { products, categories, recipes } from "../shared/catalog.js";
import { defaultCoupons, defaultBanner } from "../shared/commerce.js";
import { service, renewDue, releaseUnpaid } from "../shared/service.js";
const key = "freshbasket-demo-v1";
const toMap = (a) => Object.fromEntries(a.map((r) => [r.id, r]));
const encode = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
async function hash(password, salt = crypto.randomUUID()) {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return (
    salt +
    ":" +
    encode(
      await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          salt: new TextEncoder().encode(salt),
          iterations: 85000,
          hash: "SHA-256",
        },
        k,
        256,
      ),
    )
  );
}
function repository(data) {
  return {
    get: async (t, id) => data[t]?.[id] || null,
    list: async (t, q = {}) =>
      Object.values(data[t] || {}).filter((row) =>
        Object.entries(q).every(([k, v]) => row[k] === v),
      ),
    set: async (t, row) => {
      (data[t] ??= {})[row.id] = row;
    },
    del: async (t, id) => {
      if (data[t]) delete data[t][id];
    },
  };
}
async function initial() {
  const credential = await hash("FreshBasketDemo1");
  return {
    products: toMap(products),
    categories: toMap(categories),
    recipes: toMap(recipes),
    coupons: toMap(defaultCoupons),
    banners: toMap([defaultBanner]),
    users: toMap(
      ["shopper", "admin"].map((id) => ({
        id,
        name: id === "admin" ? "Demo Manager" : "Demo Shopper",
        email: id + "@freshbasket.test",
        hash: credential,
        role: id === "admin" ? "admin" : "customer",
        version: 0,
      })),
    ),
    sessions: {},
  };
}
async function handle(path, method, body) {
  const stored = localStorage.getItem(key),
    data = stored ? JSON.parse(stored) : await initial();
  const db = repository(data);
  const token = sessionStorage.getItem("fb-token");
  const sess = data.sessions[token];
  const u = sess && (await db.get("users", sess.userId));
  const auth = {
    hash,
    compare: async (p, h) => (await hash(p, h.split(":")[0])) === h,
    token: async (u) => {
      const id = crypto.randomUUID();
      data.sessions[id] = {
        userId: u.id,
        version: u.version,
        expires: Date.now() + 7200000,
      };
      return id;
    },
    forgot: async (u) => {
      const t = crypto.randomUUID();
      await db.set("resets", {
        id: t,
        userId: u.id,
        expires: Date.now() + 1800000,
      });
      sessionStorage.setItem("fb-demo-mail", t);
    },
    reset: async ({ token, password }) => {
      const reset = await db.get("resets", token);
      if (!reset || reset.expires < Date.now())
        throw Error("This reset link expired.");
      const u = await db.get("users", reset.userId);
      await db.set("users", {
        ...u,
        hash: await hash(password),
        version: u.version + 1,
      });
      await db.del("resets", token);
      sessionStorage.removeItem("fb-demo-mail");
      return { message: "Password updated." };
    },
  };
  if (path === "/catalog") {
    await renewDue(
      db,
      new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
    );
    for (const o of await db.list("orders", { status: "Awaiting payment" })) {
      if (Date.parse(o.createdAt) < Date.now() - 86400000)
        await releaseUnpaid(db, o.id);
    }
  }
  let result;
  try {
    result = await service(
      {
        db,
        userId:
          sess?.expires > Date.now() && u?.version === sess.version
            ? u.id
            : null,
        auth,
        integrations: {
          onlinePay: true,
          simulated: true,
          verifyPayment: async (o, b) => {
            if (
              b.razorpay_payment_id !== "demo-" + o.id ||
              o.gatewayOrder !== "demo-" + o.id
            )
              throw Error("Invalid simulated payment.");
          },
        },
      },
      method,
      path,
      body,
    );
  } catch (e) {
    throw Error(e.issues?.[0]?.message || e.message);
  }
  if (!stored || method !== "GET" || path === "/catalog")
    localStorage.setItem(key, JSON.stringify(data));
  return result;
}
let chain = Promise.resolve();
export function demoRequest(path, method, body) {
  const run = () => handle(path, method, body);
  if (navigator.locks) return navigator.locks.request("freshbasket-demo", run);
  const call = chain.then(run, run);
  chain = call.catch(() => {});
  return call;
}
