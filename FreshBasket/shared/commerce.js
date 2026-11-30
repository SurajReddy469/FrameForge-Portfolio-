export const currency = (n) =>
  "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const pins = {
  560001: "Bengaluru",
  560034: "Koramangala",
  560038: "Indiranagar",
  560076: "Bannerghatta",
  500001: "Hyderabad",
  500081: "Madhapur",
  110001: "New Delhi",
  400001: "Mumbai",
};
export const slots = ["8 am – 11 am", "12 pm – 3 pm", "5 pm – 8 pm"];
export const stages = ["Confirmed", "Packing", "Out for delivery", "Delivered"];
export const defaultCoupons = [
  { id: "FRESH10", percent: 10, min: 199, max: 100, active: true },
];
export const defaultBanner = {
  id: "home",
  text: "Free delivery on orders above ₹499",
};
export const plans = [
  {
    id: "fruits",
    name: "Seasonal fruit box",
    categories: ["fruits"],
    count: 4,
  },
  {
    id: "vegetables",
    name: "Farm vegetable box",
    categories: ["vegetables"],
    count: 5,
  },
  {
    id: "pantry",
    name: "Everyday essentials box",
    categories: ["dairy", "grains", "bakery"],
    count: 5,
  },
];
export const planItems = (plan, products) =>
  products
    .filter((p) => plan.categories.includes(p.category) && p.stock > 0)
    .slice(0, plan.count)
    .map((p) => ({ id: p.id, qty: 1 }));
export function quote(items, products, code = "", coupons = defaultCoupons) {
  if (!Array.isArray(items) || items.length > 100)
    throw Error("Invalid basket.");
  const unique = new Set();
  let subtotal = 0,
    mrp = 0;
  const lines = items.map(({ id, qty }) => {
    const p = products.find((v) => v.id === id);
    if (!p || unique.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 99)
      throw Error("Please check your basket quantities.");
    if (qty > p.stock)
      throw Error("Only " + p.stock + " left for " + p.name + ".");
    unique.add(id);
    subtotal += p.price * qty;
    mrp += p.mrp * qty;
    return {
      id,
      qty,
      name: p.name,
      price: p.price,
      unit: p.unit,
      image: p.image,
    };
  });
  const coupon = coupons.find(
    (c) => c.id === code.trim().toUpperCase() && c.active,
  );
  if (code && (!coupon || subtotal < coupon.min))
    throw Error(
      coupon
        ? "This code needs a basket of " + currency(coupon.min) + "."
        : "This coupon is unavailable.",
    );
  const discount = coupon
    ? Math.min(coupon.max, Math.floor((subtotal * coupon.percent) / 100))
    : 0;
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 29;
  return {
    lines,
    subtotal,
    discount,
    delivery,
    total: subtotal - discount + delivery,
    saved: mrp - subtotal + discount,
  };
}
export function searchProducts(products, opts = {}) {
  const q = String(opts.q || "")
    .trim()
    .toLowerCase();
  let list = products.filter(
    (p) =>
      (!opts.category || p.category === opts.category) &&
      (!q ||
        (p.name + " " + p.category + " " + p.description)
          .toLowerCase()
          .includes(q)) &&
      p.price <= Number(opts.max || Infinity) &&
      p.rating >= Number(opts.rating || 0),
  );
  if (opts.sort === "low") list.sort((a, b) => a.price - b.price);
  if (opts.sort === "high") list.sort((a, b) => b.price - a.price);
  if (opts.sort === "rated") list.sort((a, b) => b.rating - a.rating);
  if (opts.sort === "deal")
    list.sort((a, b) => 1 - b.price / b.mrp - (1 - a.price / a.mrp));
  return list;
}
export function matchList(input, products) {
  const parts = input
    .toLowerCase()
    .split(/[,;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const results = [],
    misses = [];
  for (const term of parts) {
    const words = term
      .replace(/^\d+\s*(?:kg|g|l|x)?\s*/, "")
      .split(/\s+/)
      .filter(Boolean);
    const item = products
      .filter((p) => p.stock > 0)
      .map((p) => [
        p,
        words.filter((w) =>
          p.name.toLowerCase().includes(w.replace(/(?:es|s)$/, "")),
        ).length,
      ])
      .sort((a, b) => b[1] - a[1])[0];
    if (item?.[1] > 0) {
      if (!results.some((p) => p.id === item[0].id)) results.push(item[0]);
    } else misses.push(term);
  }
  return { results, misses };
}
export function budgetBasket(budget, products) {
  let left = Number(budget);
  const result = [];
  for (const cat of [
    "grains",
    "vegetables",
    "dairy",
    "fruits",
    "bakery",
    "spices",
    "snacks",
    "beverages",
    "organic",
  ]) {
    const p = products
      .filter((p) => p.category === cat && p.stock > 0 && p.price <= left)
      .sort((a, b) => a.price - b.price)[0];
    if (p) {
      result.push(p);
      left -= p.price;
    }
  }
  return result;
}
export function recommended(products, history, orders) {
  const scores = {};
  for (const id of [
    ...history,
    ...orders.flatMap((o) => o.lines.map((l) => l.id)),
  ]) {
    const p = products.find((x) => x.id === id);
    if (p) scores[p.category] = (scores[p.category] || 0) + 1;
  }
  return [...products].sort(
    (a, b) =>
      (scores[b.category] || 0) - (scores[a.category] || 0) ||
      b.rating - a.rating,
  );
}
export function deliveryDates() {
  const dates = [];
  for (let i = 1; i <= 3; i++) {
    const d = new Date(Date.now() + i * 86400000);
    dates.push(d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
  }
  return dates;
}

export function dailyDeals(products, now = Date.now()) {
  const eligible = products.filter((p) => p.stock > 0 && p.price < p.mrp);
  const packs = Math.max(1, Math.floor(Math.min(eligible.length, 24) / 4));
  const day =
    Math.floor((now + 19800000) / 86400000) -
    Math.floor(Date.UTC(2026, 10, 29) / 86400000);
  const start = (((day % packs) + packs) % packs) * 4;
  return [...eligible.slice(start), ...eligible.slice(0, start)].slice(0, 4);
}
