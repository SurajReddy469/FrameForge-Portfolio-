import {
  COUPON,
  money,
  totals,
  validCoupon,
  type Cart,
  type Currency,
  type Delivery,
  type Receipt,
} from "@/lib/shop";

const API_BASE = (
  process.env.NEXT_PUBLIC_OPS_API_URL || "http://127.0.0.1:3001/api"
).replace(/\/$/, "");

const LOCAL_ORDERS_KEY = "soniq.local.orders.v1";

const DEFAULT_STOCK: Record<string, OperationsStock> = {
  black: { name: "Midnight Black", sku: "SNQ-X1P-BLK", bin: "A-12", count: 18 },
  silver: { name: "Arctic Silver", sku: "SNQ-X1P-SLV", bin: "A-14", count: 12 },
  beige: { name: "Sand Beige", sku: "SNQ-X1P-BGE", bin: "A-16", count: 9 },
  stand: { name: "Aluminum Stand", sku: "SNQ-ACC-STD", bin: "B-02", count: 24 },
  cable: { name: "4.4mm OFC Cable", sku: "SNQ-ACC-CBL", bin: "B-04", count: 31 },
};

export type OperationsOrder = Receipt & {
  customer: string;
  finish: string;
  qty: number;
  total: string;
  method: string;
  status: "Calibrating" | "QC Approved" | "Dispatched" | "Delivered";
  time: string;
  totalCents?: number;
  paymentStatus?: string;
  demo?: boolean;
};

export type OperationsStock = {
  name: string;
  sku: string;
  bin: string;
  count: number;
  mark?: string;
};

export type OperationsSnapshot = {
  metrics: {
    grossSales: number;
    unitsDispatched: number;
    averageOrderValue: number;
    qualityPassRate: number;
  };
  orders: OperationsOrder[];
  stock: Record<string, OperationsStock>;
  events: { text: string; time: string; icon?: string }[];
};

export type DemoOrderInput = {
  customer: string;
  items: Cart["items"];
  code: string;
  delivery: Delivery;
  accessories: string[];
  currency: Currency;
};

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_BASE + path, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new Error("The local order service is unavailable. Start the SONIQ Ops server on port 3001 and try again.");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof payload.error === "string"
        ? payload.error
        : "The request could not be completed.",
    );
  }
  return payload as T;
}

function readLocalOrders(): OperationsOrder[] {
  try {
    const raw =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(LOCAL_ORDERS_KEY)
        : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function buildLocalSnapshot(): OperationsSnapshot {
  const orders = readLocalOrders();
  const stock: Record<string, OperationsStock> = structuredClone(DEFAULT_STOCK);
  for (const ord of orders) {
    for (const item of ord.items) {
      if (stock[item.finish]) {
        stock[item.finish].count = Math.max(0, stock[item.finish].count - item.quantity);
      }
    }
    for (const accId of ord.accessories || []) {
      if (stock[accId]) stock[accId].count = Math.max(0, stock[accId].count - 1);
    }
  }
  return {
    metrics: {
      grossSales: orders.reduce((s, o) => s + (o.totalCents ?? 0), 0),
      unitsDispatched: orders.reduce(
        (s, o) => s + o.items.reduce((q, i) => q + i.quantity, 0),
        0,
      ),
      averageOrderValue: orders.length
        ? Math.round(
            orders.reduce((s, o) => s + (o.totalCents ?? 0), 0) / orders.length,
          )
        : 0,
      qualityPassRate: 99.6,
    },
    orders,
    stock,
    events: [],
  };
}

export async function getOperationsSnapshot(): Promise<OperationsSnapshot> {
  try {
    return await apiRequest<OperationsSnapshot>("/store");
  } catch {
    return buildLocalSnapshot();
  }
}

export async function createDemoOrder(input: DemoOrderInput): Promise<OperationsOrder> {
  let order: OperationsOrder;
  try {
    const payload = await apiRequest<{ order: OperationsOrder }>("/orders", {
      method: "POST",
      body: JSON.stringify({
        customer: input.customer,
        items: input.items,
        code: input.code,
        delivery: input.delivery,
        accessories: input.accessories,
        currency: input.currency,
      }),
    });
    order = payload.order;
  } catch {
    await new Promise((r) => setTimeout(r, 40));
    const cart: Cart = { items: input.items, code: input.code };
    const summary = totals(cart, input.delivery, input.accessories);
    const firstFinish = input.items[0]?.finish ?? "black";
    const totalQty = input.items.reduce((s, i) => s + i.quantity, 0);
    const id =
      "SQ-" +
      Math.floor(0x10000000 + Math.random() * 0xefffffff)
        .toString(16)
        .toUpperCase();
    order = {
      id,
      created: Date.now(),
      items: input.items,
      code: validCoupon(input.code) ? COUPON : "",
      delivery: input.delivery,
      accessories: input.accessories,
      customer: "Verified Buyer",
      finish: firstFinish,
      qty: totalQty,
      total: money(summary.total, input.currency),
      totalCents: summary.total,
      method: "Express Digital Order",
      status: "Calibrating",
      time: new Date().toISOString(),
      paymentStatus: "Confirmed",
      demo: true,
    };
    try {
      const existing = readLocalOrders();
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([order, ...existing]));
    } catch {}
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("soniq:inventory-updated"));
  }
  return order;
}

export async function getDemoOrder(id: string): Promise<OperationsOrder> {
  try {
    const payload = await apiRequest<{ order: OperationsOrder }>(
      "/orders/" + encodeURIComponent(id),
    );
    return payload.order;
  } catch {
    const match = readLocalOrders().find(
      (o) => o.id.toLowerCase() === id.trim().toLowerCase(),
    );
    if (!match) {
      throw new Error("No order found with tracking reference " + id + ".");
    }
    return match;
  }
}
