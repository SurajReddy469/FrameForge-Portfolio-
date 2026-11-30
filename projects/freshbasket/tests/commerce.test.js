import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { createHmac } from "node:crypto";
import { products, categories, recipes } from "../shared/catalog.js";
import {
  quote,
  matchList,
  budgetBasket,
  searchProducts,
  deliveryDates,
  defaultCoupons,
  defaultBanner,
  slots,
} from "../shared/commerce.js";
import { service, renewDue, confirmPayment } from "../shared/service.js";
import { signature } from "../server/integrations.js";
function fixture() {
  const data = {};
  const db = {
    get: async (t, id) => structuredClone(data[t]?.[id] || null),
    list: async (t, q = {}) =>
      structuredClone(
        Object.values(data[t] || {}).filter((r) =>
          Object.entries(q).every(([k, v]) => r[k] === v),
        ),
      ),
    set: async (t, row) => {
      (data[t] ??= {})[row.id] = structuredClone(row);
    },
    del: async (t, id) => {
      delete data[t]?.[id];
    },
  };
  for (const [k, rows] of Object.entries({
    products,
    categories,
    recipes,
    coupons: defaultCoupons,
    banners: [defaultBanner],
    users: [
      { id: "buyer", email: "buyer@example.test", role: "customer" },
      { id: "other", role: "customer" },
      { id: "manager", role: "admin" },
    ],
  }))
    data[k] = Object.fromEntries(rows.map((r) => [r.id, structuredClone(r)]));
  return {
    db,
    request: (userId, method, path, body) =>
      service(
        { db, userId, integrations: { onlinePay: false } },
        method,
        path,
        body,
      ),
  };
}
const address = {
  name: "Demo Buyer",
  phone: "9876543210",
  line: "13 Market Road",
  pin: "560001",
};
const buy = (extra = {}) => ({
  items: [{ id: "strawberries", qty: 3 }],
  date: deliveryDates()[0],
  slot: slots[0],
  method: "COD",
  requestId: crypto.randomUUID(),
  address,
  coupon: "FRESH10",
  ...extra,
});
test("catalogue covers all categories with unique stock, translated names and local photography", async () => {
  assert.ok(products.length >= 60);
  assert.equal(categories.length, 12);
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    assert.ok(p.price > 0 && p.price <= p.mrp && Number.isInteger(p.stock));
    assert.ok(p.names.hi && p.names.te);
    assert.ok(categories.some((c) => c.id === p.category));
  }
  for (const item of [...products, ...categories, ...recipes])
    await access(new URL("../public" + item.image, import.meta.url));
  for (const r of recipes)
    assert.ok(r.ingredients.every((id) => products.some((p) => p.id === id)));
});
test("pricing ignores client supplied prices, caps coupons, checks minimum and delivery threshold", () => {
  const r = quote(
    [{ id: "strawberries", qty: 3, price: 1 }],
    products,
    "fresh10",
  );
  assert.equal(r.subtotal, 297);
  assert.equal(r.discount, 29);
  assert.equal(r.delivery, 29);
  assert.equal(r.total, 297);
  const high = quote([{ id: "strawberries", qty: 12 }], products, "FRESH10");
  assert.equal(high.discount, 100);
  assert.equal(high.delivery, 0);
  assert.throws(() =>
    quote([{ id: "strawberries", qty: 1 }], products, "FRESH10"),
  );
});
test("invalid or duplicated basket lines and stock overages fail", () => {
  for (const items of [
    [{ id: "strawberries", qty: -1 }],
    [{ id: "strawberries", qty: 1.2 }],
    [{ id: "strawberries", qty: 75 }],
    [{ id: "missing", qty: 1 }],
    [
      { id: "avocado", qty: 1 },
      { id: "avocado", qty: 1 },
    ],
  ])
    assert.throws(() => quote(items, products));
});
test("search, list matching and budget suggestions use available products", () => {
  assert.ok(
    searchProducts(products, { q: "tomato" }).some(
      (p) => p.id === "vine-tomatoes",
    ),
  );
  const r = matchList("milk, tomatoes, unicorn", products);
  assert.equal(r.results.length, 2);
  assert.deepEqual(r.misses, ["unicorn"]);
  for (const budget of [0, 20, 100, 300, 500])
    assert.ok(
      budgetBasket(budget, products).reduce((a, p) => a + p.price, 0) <= budget,
    );
});
test("cash checkout is idempotent and reserves inventory exactly once", async () => {
  const { db, request } = fixture();
  const body = buy();
  const a = await request("buyer", "POST", "/orders", body);
  const b = await request("buyer", "POST", "/orders", body);
  assert.equal(a.id, b.id);
  assert.equal(a.status, "Confirmed");
  assert.equal(a.total, 297);
  assert.equal((await db.get("products", "strawberries")).stock, 33);
  assert.equal((await db.list("inventory")).length, 1);
  assert.equal((await db.get("carts", "buyer")).items.length, 0);
});
test("checkout validates PIN, time, payment mode, and requires authentication", async () => {
  const { request } = fixture();
  for (const extra of [
    { date: "2020-01-01" },
    { address: { ...address, pin: "000000" } },
    { method: "Razorpay" },
    { slot: "anytime" },
  ])
    await assert.rejects(request("buyer", "POST", "/orders", buy(extra)));
  await assert.rejects(request(null, "POST", "/orders", buy()), /Sign in/);
});
test("customer data and administrator actions stay scoped to their owner", async () => {
  const { request } = fixture();
  const a = await request("buyer", "POST", "/addresses", address);
  await assert.rejects(request("other", "DELETE", "/addresses/" + a.id));
  const order = await request("buyer", "POST", "/orders", buy());
  await assert.rejects(request("other", "GET", "/orders/" + order.id));
  await assert.rejects(request("buyer", "GET", "/admin"));
  await assert.rejects(
    request("buyer", "PUT", "/admin/products/avocado", products[1]),
  );
  const users = (await request("manager", "GET", "/admin")).users;
  assert.ok(users.every((u) => !("hash" in u)));
});
test("delivery progresses in sequence, review moderation controls visibility", async () => {
  const { request } = fixture();
  const order = await request("buyer", "POST", "/orders", buy());
  await assert.rejects(
    request("manager", "PATCH", "/admin/orders/" + order.id, {
      status: "Delivered",
    }),
  );
  await request("manager", "PATCH", "/admin/orders/" + order.id, {
    status: "Packing",
  });
  assert.equal(
    (await request("buyer", "GET", "/orders/" + order.id)).status,
    "Packing",
  );
  const review = await request("buyer", "POST", "/reviews", {
    productId: "avocado",
    rating: 5,
    text: "Perfectly ripe fruit",
  });
  assert.equal((await request(null, "GET", "/catalog")).reviews.length, 0);
  await request("manager", "PATCH", "/admin/reviews/" + review.id, {
    approved: true,
  });
  assert.equal((await request(null, "GET", "/catalog")).reviews.length, 1);
});
test("weekly renewal creates one COD order per due date and cancellation stops renewal", async () => {
  const { db, request } = fixture(),
    today = deliveryDates()[0];
  const sub = await request("buyer", "POST", "/subscriptions", {
    plan: "fruits",
    start: today,
    address,
  });
  await renewDue(db, today);
  await renewDue(db, today);
  assert.equal((await db.list("orders")).length, 1);
  await request("buyer", "DELETE", "/subscriptions/" + sub.id);
  await renewDue(db, "2099-01-01");
  assert.equal((await db.list("orders")).length, 1);
});
test("gateway HMAC checks require the original bytes and matching key", () => {
  const payload = "order_123|pay_abc",
    key = "test-key",
    mac = createHmac("sha256", key).update(payload).digest("hex");
  assert.ok(signature(key, payload, mac));
  assert.ok(!signature(key, payload + "!", mac));
  assert.ok(!signature("other", payload, mac));
  assert.ok(!signature(key, payload, "bad"));
});
test("verified capture replay keeps one payment ledger entry", async () => {
  const { db } = fixture();
  const o = {
    id: "one",
    userId: "buyer",
    status: "Awaiting payment",
    paymentStatus: "Pending",
    total: 100,
  };
  await confirmPayment(db, o, "pay_123");
  await confirmPayment(db, o, "pay_123");
  assert.equal((await db.list("payments")).length, 1);
  assert.equal((await db.get("orders", "one")).paymentStatus, "Paid");
});

test("expired reservations restore inventory once and record delayed captures for review", async () => {
  const { releaseUnpaid } = await import("../shared/service.js");
  const { db } = fixture();
  const p = await db.get("products", "avocado");
  const o = {
    id: "reserved",
    userId: "buyer",
    status: "Awaiting payment",
    paymentStatus: "Pending",
    total: p.price,
    lines: [{ id: p.id, qty: 1 }],
  };
  await db.set("orders", o);
  await db.set("products", { ...p, stock: p.stock - 1 });
  await releaseUnpaid(db, o.id);
  await releaseUnpaid(db, o.id);
  assert.equal((await db.get("products", p.id)).stock, p.stock);
  await confirmPayment(db, await db.get("orders", o.id), "pay_late");
  assert.equal((await db.get("orders", o.id)).status, "Payment review");
  assert.equal((await db.get("products", p.id)).stock, p.stock);
});

test("order cancellation restores stock before packing and blocks once packed", async () => {
  const { db, request } = fixture();
  const initialStock = (await db.get("products", "avocado")).stock;
  const order = await request(
    "buyer",
    "POST",
    "/orders",
    buy({
      items: [{ id: "avocado", qty: 2 }],
      notes: "Leave at door",
      substitution: "Refund item",
    }),
  );
  assert.equal(order.notes, "Leave at door");
  assert.equal(order.substitution, "Refund item");
  assert.equal((await db.get("products", "avocado")).stock, initialStock - 2);
  const cancelled = await request(
    "buyer",
    "POST",
    "/orders/" + order.id + "/cancel",
  );
  assert.equal(cancelled.status, "Cancelled");
  assert.equal((await db.get("products", "avocado")).stock, initialStock);
  await assert.rejects(
    request("buyer", "POST", "/orders/" + order.id + "/cancel"),
    /packed/,
  );
});
