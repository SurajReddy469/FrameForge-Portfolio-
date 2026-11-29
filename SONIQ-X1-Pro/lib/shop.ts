export const PRICE = 24900;
export const ORIGINAL_PRICE = 29900;
export const MAX_QUANTITY = 99;
export const COUPON = "SONIQ10";
export const finishes = [
  { id: "black", name: "Midnight Black", swatch: "#343638" },
  { id: "silver", name: "Arctic Silver", swatch: "#ccd0d5" },
  { id: "beige", name: "Sand Beige", swatch: "#c7b498" },
] as const;
export type Finish = (typeof finishes)[number]["id"];
export type Item = { finish: Finish; quantity: number };
export type Cart = { items: Item[]; code: string };
export type Delivery = "standard" | "express";

export type Currency = "USD" | "EUR" | "GBP" | "INR" | "CAD";
export const CURRENCIES: Record<Currency, { symbol: string; label: string; rate: number }> = {
  USD: { symbol: "$", label: "USD ($)", rate: 1.0 },
  EUR: { symbol: "€", label: "EUR (€)", rate: 0.92 },
  GBP: { symbol: "£", label: "GBP (£)", rate: 0.79 },
  INR: { symbol: "₹", label: "INR (₹)", rate: 86.5 },
  CAD: { symbol: "CA$", label: "CAD ($)", rate: 1.36 },
};

export interface Accessory {
  id: string;
  name: string;
  price: number; // in USD cents
  description: string;
  badge?: string;
  icon?: string;
}

export const ACCESSORIES: Accessory[] = [
  {
    id: "stand",
    name: "Acoustic Aluminum Headphone Stand",
    price: 4900,
    description: "Weighted anti-vibration base with integrated cable cradle.",
    badge: "STUDIO",
  },
  {
    id: "cable",
    name: "Braided 4.4mm Balanced OFC Cable",
    price: 3900,
    description: "Silver-plated oxygen-free copper with gold-plated MMCX termination.",
    badge: "HI-RES",
  },
  {
    id: "pads",
    name: "Memory-Foam Cooling Velour Cushions",
    price: 3500,
    description: "Breathable dual-layer acoustic gel for marathon studio sessions.",
    badge: "COMFORT",
  },
];

export type Receipt = {
  id: string;
  items: Item[];
  code: string;
  delivery: Delivery;
  created: number;
  accessories?: string[];
  currency?: Currency;
};
export const emptyCart: Cart = { items: [], code: "" };
export const finishName = (id: Finish) =>
  finishes.find((f) => f.id === id)!.name;
export const productImage = (id: Finish, angle: "front" | "side" = "front") =>
  `/images/${id}-${angle}.webp`;
export const money = (cents: number, currency: Currency = "USD") => {
  const c = CURRENCIES[currency] ?? CURRENCIES.USD;
  const converted = (cents * c.rate) / 100;
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: converted % 1 === 0 ? 0 : 2,
  }).format(converted);
};
export const validCoupon = (code: string) =>
  code.trim().toUpperCase() === COUPON;
function isFinish(id: unknown): id is Finish {
  return finishes.some((f) => f.id === id);
}
export function setQuantity(
  cart: Cart,
  finish: Finish,
  quantity: number,
): Cart {
  if (!Number.isSafeInteger(quantity)) return cart;
  const items = cart.items.filter((i) => i.finish !== finish);
  if (quantity > 0) {
    const updated = { finish, quantity: Math.min(MAX_QUANTITY, quantity) };
    if (cart.items.some((i) => i.finish === finish))
      return {
        ...cart,
        items: cart.items.map((i) => (i.finish === finish ? updated : i)),
      };
    items.push(updated);
  }
  return { items, code: items.length ? cart.code : "" };
}
export function addItem(cart: Cart, finish: Finish, quantity: number): Cart {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return cart;
  const existing = cart.items.find((i) => i.finish === finish)?.quantity ?? 0;
  return setQuantity(cart, finish, existing + quantity);
}
export function decodeCart(value: unknown): Cart {
  if (
    !value ||
    typeof value !== "object" ||
    !("items" in value) ||
    !Array.isArray(value.items)
  )
    return emptyCart;
  let cart = emptyCart;
  for (const item of value.items) {
    if (item && isFinish(item.finish))
      cart = addItem(cart, item.finish, item.quantity);
  }
  return {
    ...cart,
    code:
      cart.items.length &&
      "code" in value &&
      typeof value.code === "string" &&
      validCoupon(value.code)
        ? COUPON
        : "",
  };
}
export function readReceipt(raw: string | null): Receipt | null {
  try {
    const value = JSON.parse(raw ?? "null");
    const cart = decodeCart(value);
    if (
      !cart.items.length ||
      !/^SQ-[A-F0-9]{8}$/.test(value.id) ||
      !Number.isFinite(value.created) ||
      !["standard", "express"].includes(value.delivery)
    )
      return null;
    const res: Receipt = {
      ...cart,
      id: value.id,
      created: value.created,
      delivery: value.delivery,
    };
    if (Array.isArray(value.accessories) && value.accessories.length > 0) {
      res.accessories = value.accessories;
    }
    if (value.currency && value.currency in CURRENCIES) {
      res.currency = value.currency;
    }
    return res;
  } catch {
    return null;
  }
}
export function totals(
  cart: Cart,
  delivery: Delivery = "standard",
  accessoryIds: string[] = [],
) {
  const count = cart.items.reduce((n, i) => n + i.quantity, 0);
  const headSubtotal = count * PRICE;
  const accSubtotal = accessoryIds.reduce((sum, id) => {
    const acc = ACCESSORIES.find((a) => a.id === id);
    return sum + (acc ? acc.price : 0);
  }, 0);
  const subtotal = headSubtotal + accSubtotal;
  const discount = validCoupon(cart.code) ? Math.round(subtotal / 10) : 0;
  const shipping = (count || accessoryIds.length) && delivery === "express" ? 1500 : 0;
  return {
    count: count + accessoryIds.length,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
  };
}
