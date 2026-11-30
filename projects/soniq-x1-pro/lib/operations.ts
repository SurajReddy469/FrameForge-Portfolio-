import type { Cart, Currency, Delivery, Finish, Receipt } from "@/lib/shop";

const API_BASE = (
  process.env.NEXT_PUBLIC_OPS_API_URL || "http://127.0.0.1:3001/api"
).replace(/\/$/, "");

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

export async function getOperationsSnapshot() {
  const payload = await apiRequest<OperationsSnapshot>("/store");
  return payload;
}

export async function createDemoOrder(input: DemoOrderInput) {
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
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("soniq:inventory-updated"));
  }
  return payload.order;
}

export async function getDemoOrder(id: string) {
  const payload = await apiRequest<{ order: OperationsOrder }>(
    "/orders/" + encodeURIComponent(id),
  );
  return payload.order;
}
