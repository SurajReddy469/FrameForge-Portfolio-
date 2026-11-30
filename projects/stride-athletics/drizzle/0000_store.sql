CREATE TABLE catalog_edits (
  id TEXT PRIMARY KEY NOT NULL,
  details TEXT NOT NULL,
  revision INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE demo_orders (
  id TEXT PRIMARY KEY NOT NULL,
  shopper TEXT NOT NULL,
  request_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  items TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  UNIQUE(shopper, request_key)
);
--> statement-breakpoint
CREATE INDEX orders_by_date ON demo_orders (created_at DESC);
