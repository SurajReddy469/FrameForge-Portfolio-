import "dotenv/config";
import mongoose from "mongoose";
import { connect, database } from "./db.js";
import { products, categories, recipes } from "../shared/catalog.js";
import { defaultCoupons, defaultBanner } from "../shared/commerce.js";
import { authentication as auth } from "./integrations.js";
await connect();
const db = database();
for (const [type, rows] of Object.entries({
  products,
  categories,
  recipes,
  coupons: defaultCoupons,
  banners: [defaultBanner],
}))
  for (const row of rows)
    if (!(await db.get(type, row.id))) await db.set(type, row);
async function account(email, password, role, name) {
  if (!email || !password) return;
  if (password.length < 12)
    throw Error("Use a seed password of at least 12 characters.");
  if (!(await db.list("users", { email })).length)
    await db.set("users", {
      id: crypto.randomUUID(),
      name,
      email,
      hash: await auth.hash(password),
      role,
      version: 0,
    });
}
await account(
  process.env.SEED_ADMIN_EMAIL?.toLowerCase(),
  process.env.SEED_ADMIN_PASSWORD,
  "admin",
  "Store manager",
);
if (
  process.env.SEED_DEMO_ACCOUNTS === "true" &&
  process.env.NODE_ENV !== "production"
) {
  await account(
    "shopper@freshbasket.test",
    "FreshBasketDemo1",
    "customer",
    "Demo Shopper",
  );
  await account(
    "admin@freshbasket.test",
    "FreshBasketDemo1",
    "admin",
    "Demo Manager",
  );
}
await mongoose.disconnect();
console.log("FreshBasket catalogue seeded.");
