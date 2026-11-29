CREATE TABLE stock (
  sku TEXT PRIMARY KEY NOT NULL,
  units INTEGER NOT NULL DEFAULT 0 CHECK(units >= 0)
);
--> statement-breakpoint
CREATE TABLE orders (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL UNIQUE,
  checkout_url TEXT NOT NULL,
  buyer_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('pending','paid','shipped','expired')),
  items TEXT NOT NULL,
  shipping TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  total INTEGER,
  customer TEXT,
  tracking TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX orders_state_created ON orders(state, created_at);
--> statement-breakpoint
CREATE INDEX orders_buyer_state ON orders(buyer_hash, state);
--> statement-breakpoint
CREATE TABLE store_connections (
  name TEXT PRIMARY KEY NOT NULL,
  settings TEXT NOT NULL
);
