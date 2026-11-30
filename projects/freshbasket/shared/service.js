import { z } from "zod";
import {
  quote,
  stages,
  plans,
  planItems,
  searchProducts,
  matchList,
  budgetBasket,
} from "./commerce.js";
import {
  adminSchemas,
  addressSchema,
  orderSchema,
  registerSchema,
  loginSchema,
} from "./schemas.js";
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message);
};
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  disabled: !!u.disabled,
});
const emailValue = z
  .string()
  .trim()
  .email()
  .max(160)
  .transform((s) => s.toLowerCase());
const owner = (item, id) => item?.userId === id;
const uniqueId = () => crypto.randomUUID();
const editable = ["products", "categories", "coupons", "banners"];
export async function service(ctx, method, path, body = {}, params = {}) {
  const { db, userId, auth, integrations } = ctx;
  const [resource, key, action] = path.split("/").filter(Boolean);
  const user = userId ? await db.get("users", userId) : null;
  const signed = () => {
    if (!user || user.disabled) fail(401, "Sign in to continue.");
    return user.id;
  };
  const admin = () => {
    signed();
    if (user.role !== "admin") fail(403, "Administrator access required.");
  };
  const ownList = async (type) => db.list(type, { userId: signed() });
  const insert = async (type, data) => {
    const row = {
      ...data,
      id: uniqueId(),
      createdAt: new Date().toISOString(),
    };
    await db.set(type, row);
    return row;
  };
  if (resource === "catalog" && method === "GET") {
    const [products, categories, recipes, banners, reviews, coupons] =
      await Promise.all(
        [
          "products",
          "categories",
          "recipes",
          "banners",
          "reviews",
          "coupons",
        ].map((t) => db.list(t)),
      );
    return {
      products,
      categories,
      recipes,
      banner: banners[0]?.text || "",
      reviews: reviews.filter((r) => r.approved),
      coupons: coupons.filter((c) => c.active),
      onlinePay: integrations.onlinePay,
    };
  }
  if (resource === "products" && method === "GET") {
    if (key)
      return (
        (await db.get("products", key)) || fail(404, "Product unavailable.")
      );
    const all = searchProducts(await db.list("products"), params);
    const page = Math.max(1, Number(params.page) || 1),
      limit = Math.min(100, Math.max(1, Number(params.limit) || 24));
    return {
      products: all.slice((page - 1) * limit, page * limit),
      total: all.length,
      page,
    };
  }
  if (resource === "auth") {
    if (key === "logout" && method === "POST") {
      signed();
      user.version = (user.version || 0) + 1;
      await db.set("users", user);
      return { ok: true };
    }
    if (key === "register" && method === "POST") {
      const data = registerSchema.parse(body);
      if ((await db.list("users", { email: data.email })).length)
        fail(409, "This email already has an account.");
      const account = await insert("users", {
        email: data.email,
        name: data.name,
        hash: await auth.hash(data.password),
        role: "customer",
        version: 0,
      });
      return { user: publicUser(account), token: await auth.token(account) };
    }
    if (key === "login" && method === "POST") {
      const data = loginSchema.parse(body);
      const [u] = await db.list("users", { email: data.email });
      if (!u || u.disabled || !(await auth.compare(data.password, u.hash)))
        fail(401, "Check your email and password.");
      return { user: publicUser(u), token: await auth.token(u) };
    }
    if (key === "forgot" && method === "POST") {
      if (auth.mailConfigured === false)
        fail(503, "Password reset email is unavailable.");
      const email = emailValue.parse(body.email);
      const [u] = await db.list("users", { email });
      if (u) await auth.forgot(u, db);
      return {
        message:
          "If your address is registered, reset instructions are available through the configured email service.",
      };
    }
    if (key === "reset" && method === "POST") {
      const data = z
        .object({
          token: z.string().min(20).max(256),
          password: z.string().min(8).max(72),
        })
        .parse(body);
      return auth.reset(data, db);
    }
  }
  if (resource === "me") {
    signed();
    if (key === "state" && method === "GET") {
      const [cart, wishlist, addresses, orders, subscriptions] =
        await Promise.all([
          db.get("carts", user.id),
          db.get("wishlists", user.id),
          ownList("addresses"),
          ownList("orders"),
          ownList("subscriptions"),
        ]);
      return {
        user: publicUser(user),
        cart: cart?.items || [],
        wishlist: wishlist?.items || [],
        addresses,
        orders: orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        subscriptions,
      };
    }
    if (!key && method === "PATCH") {
      user.name = z.string().trim().min(2).max(100).parse(body.name);
      await db.set("users", user);
      return publicUser(user);
    }
    if (["cart", "wishlist"].includes(key) && method === "PUT") {
      const items =
        key === "cart"
          ? z
              .array(
                z.object({
                  id: z.string().max(150),
                  qty: z.number().int().min(1).max(99),
                }),
              )
              .max(100)
              .parse(body.items)
          : z.array(z.string().max(150)).max(500).parse(body.items);
      await db.set(key === "cart" ? "carts" : "wishlists", {
        id: user.id,
        items,
      });
      return { ok: true };
    }
  }
  if (resource === "addresses") {
    signed();
    if (method === "POST")
      return insert("addresses", { ...addressSchema.parse(body), userId });
    if (!owner(await db.get("addresses", key), userId))
      fail(404, "Address unavailable.");
    if (method === "DELETE") {
      await db.del("addresses", key);
      return { ok: true };
    }
    if (method === "PUT") {
      const a = { ...addressSchema.parse(body), id: key, userId };
      await db.set("addresses", a);
      return a;
    }
  }
  if (resource === "orders") {
    signed();
    if (method === "GET") {
      if (!key) return ownList("orders");
      const o = await db.get("orders", key);
      if (!owner(o, userId)) fail(404, "Order unavailable.");
      return o;
    }
    if (method === "POST" && !key) {
      const data = orderSchema.parse(body);
      const [prior] = await db.list("orders", {
        userId,
        requestId: data.requestId,
      });
      if (prior) return prior;
      if (data.method === "Razorpay" && !integrations.onlinePay)
        fail(422, "Online payments are unavailable. Choose cash on delivery.");
      const catalog = await db.list("products");
      let total;
      try {
        total = quote(
          data.items,
          catalog,
          data.coupon,
          await db.list("coupons"),
        );
      } catch (e) {
        fail(422, e.message);
      }
      for (const line of total.lines) {
        const p = catalog.find((p) => p.id === line.id);
        p.stock -= line.qty;
        await db.set("products", p);
        await insert("inventory", {
          productId: p.id,
          delta: -line.qty,
          reason: "Order reservation",
        });
      }
      const o = await insert("orders", {
        userId,
        requestId: data.requestId,
        ...total,
        address: data.address,
        slot: data.slot,
        date: data.date,
        method: data.method,
        notes: data.notes,
        substitution: data.substitution,
        coupon: data.coupon,
        status: data.method === "COD" ? "Confirmed" : "Awaiting payment",
        paymentStatus: data.method === "COD" ? "Cash on delivery" : "Pending",
      });
      if (data.method === "Razorpay" && integrations.simulated) {
        o.gatewayOrder = "demo-" + o.id;
        await db.set("orders", o);
      }
      await db.set("carts", { id: userId, items: [] });
      return o;
    }
    if (method === "POST" && action === "cancel") {
      const o = await db.get("orders", key);
      if (!owner(o, userId)) fail(404, "Order unavailable.");
      if (!["Confirmed", "Awaiting payment"].includes(o.status))
        fail(422, "Only orders not yet packed can be cancelled.");
      for (const line of o.lines) {
        const p = await db.get("products", line.id);
        if (p) {
          p.stock += line.qty;
          await db.set("products", p);
          await insert("inventory", {
            productId: p.id,
            delta: line.qty,
            reason: "Order cancelled",
          });
        }
      }
      o.status = "Cancelled";
      o.cancelledAt = new Date().toISOString();
      o.paymentStatus =
        o.paymentStatus === "Paid" ? "Refund pending" : "Cancelled";
      await db.set("orders", o);
      return o;
    }
    if (method === "POST" && action === "simulate" && integrations.simulated) {
      const o = await db.get("orders", key);
      if (!owner(o, userId)) fail(404, "Order unavailable.");
      const idx = stages.indexOf(o.status);
      if (idx < 0 || idx >= stages.length - 1)
        fail(422, "Order cannot advance further.");
      o.status = stages[idx + 1];
      if (o.status === "Delivered" && o.method === "COD")
        o.paymentStatus = "Collected";
      await db.set("orders", o);
      return o;
    }
    if (method === "POST" && action === "verify") {
      const o = await db.get("orders", key);
      if (!owner(o, userId) || !o.gatewayOrder)
        fail(404, "Payment order unavailable.");
      await integrations.verifyPayment(o, body);
      return confirmPayment(db, o, body.razorpay_payment_id);
    }
  }
  if (resource === "reviews" && method === "POST") {
    signed();
    const review = z
      .object({
        productId: z.string(),
        rating: z.number().int().min(1).max(5),
        text: z.string().trim().min(5).max(800),
      })
      .parse(body);
    if (!(await db.get("products", review.productId)))
      fail(404, "Product unavailable.");
    return insert("reviews", {
      ...review,
      userId,
      name: user.name,
      approved: false,
    });
  }
  if (resource === "subscriptions") {
    signed();
    if (method === "POST") {
      const plan = plans.find((p) => p.id === body.plan);
      const address = addressSchema.parse(body.address);
      if (!plan) fail(422, "Choose a basket.");
      const start = z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .parse(body.start);
      if (
        !Number.isFinite(Date.parse(start)) ||
        start < new Date().toISOString().slice(0, 10)
      )
        fail(422, "Select a future start date.");
      if (
        (await ownList("subscriptions")).some(
          (s) => s.plan === plan.id && s.status === "Active",
        )
      )
        fail(409, "This basket is already active.");
      return insert("subscriptions", {
        userId,
        plan: plan.id,
        name: plan.name,
        address,
        next: start,
        status: "Active",
      });
    }
    if (method === "DELETE") {
      const s = await db.get("subscriptions", key);
      if (!owner(s, userId)) fail(404, "Subscription unavailable.");
      s.status = "Cancelled";
      await db.set("subscriptions", s);
      return s;
    }
  }
  if (resource === "newsletter" && method === "POST") {
    const email = emailValue.parse(body.email);
    await db.set("newsletter", { id: email, email });
    return { message: "You’re on the list!" };
  }
  if (resource === "contact" && method === "POST") {
    return insert(
      "messages",
      z
        .object({
          name: z.string().min(1).max(120),
          email: emailValue,
          message: z.string().min(5).max(2000),
        })
        .parse(body),
    );
  }
  if (resource === "assistant" && method === "POST") {
    const query = z.string().trim().min(2).max(900).parse(body.query);
    const catalog = await db.list("products");
    const recipes = await db.list("recipes");
    if (integrations.assistant) {
      const ai = await integrations.assistant(query, catalog, recipes);
      if (ai) return ai;
    }
    const budget = query.match(/(?:₹|rs\.?|under|budget)\s*(\d+)/i);
    const recipe = /meal|cook|recipe|dinner|breakfast/i.test(query)
      ? recipes.find((r) =>
          r.name
            .toLowerCase()
            .split(" ")
            .some((w) => query.toLowerCase().includes(w)),
        ) || recipes[0]
      : null;
    const matches = budget
      ? budgetBasket(+budget[1], catalog)
      : recipe
        ? catalog.filter((p) => recipe.ingredients.includes(p.id))
        : matchList(query, catalog).results;
    return {
      mode: "Catalogue guide",
      message: recipe
        ? "Try " + recipe.name + ". " + recipe.steps.join(" ")
        : matches.length
          ? "Here are the available matches for your basket."
          : "Try an ingredient such as tomatoes, a dinner idea, or a budget like “under ₹300”.",
      ids: matches.map((p) => p.id),
    };
  }
  if (resource === "admin") {
    admin();
    if (method === "GET" && !key) {
      const keys = [
        "products",
        "categories",
        "orders",
        "users",
        "coupons",
        "banners",
        "subscriptions",
        "reviews",
        "messages",
        "inventory",
      ];
      const values = await Promise.all(keys.map((t) => db.list(t)));
      const result = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
      result.users = result.users.map(publicUser);
      return result;
    }
    if (editable.includes(key)) {
      if (method === "PUT") {
        const value = adminSchemas[key].parse({ ...body, id: action });
        if (key === "products" && !(await db.get("categories", value.category)))
          fail(422, "Choose an existing category.");
        if (key === "products") {
          const old = await db.get(key, action);
          if (value.stock !== old?.stock)
            await insert("inventory", {
              productId: action,
              delta: value.stock - (old?.stock || 0),
              reason: "Admin adjustment",
            });
        }
        const existing = await db.get(key, action);
        if (existing?.names)
          value.names = { ...existing.names, en: value.name };
        if (existing?.baseRating !== undefined) {
          value.baseRating = existing.baseRating;
          value.baseReviews = existing.baseReviews;
        }
        await db.set(key, value);
        return value;
      }
      if (method === "DELETE") {
        if (
          key === "categories" &&
          (await db.list("products", { category: action })).length
        )
          fail(409, "Move products out of this category first.");
        await db.del(key, action);
        return { ok: true };
      }
    }
    if (
      !["orders", "subscriptions", "users", "reviews"].includes(key) ||
      !action
    )
      fail(404, "Unknown action.");
    const row = await db.get(key, action);
    if (!row) fail(404, "Record unavailable.");
    if (method === "PATCH") {
      if (key === "orders") {
        const next = stages.indexOf(body.status);
        if (
          next < 0 ||
          stages.indexOf(row.status) < 0 ||
          next !== stages.indexOf(row.status) + 1
        )
          fail(422, "Advance the order one delivery step.");
        row.status = body.status;
        if (row.status === "Delivered" && row.method === "COD") {
          row.paymentStatus = "Cash collected";
          await db.set("payments", {
            id: "cod-" + row.id,
            orderId: row.id,
            amount: row.total,
            status: "collected",
          });
        }
      } else if (key === "subscriptions")
        row.status = z.enum(["Cancelled", "Active"]).parse(body.status);
      else if (key === "users") {
        if (row.role === "admin")
          fail(422, "Administrator accounts cannot be suspended here.");
        row.disabled = z.boolean().parse(body.disabled);
        row.version = (row.version || 0) + 1;
      } else if (key === "reviews") {
        row.approved = z.boolean().parse(body.approved);
      } else fail(404, "Unknown action.");
      await db.set(key, row);
      if (key === "reviews") await updateRating(db, row.productId);
      return { ok: true };
    }
    if (key === "reviews" && method === "DELETE") {
      await db.del(key, action);
      await updateRating(db, row.productId);
      return { ok: true };
    }
  }
  fail(404, "This page or record could not be found.");
}
export async function confirmPayment(db, o, paymentId) {
  if (o.paymentStatus === "Paid") return o;
  if (!["Awaiting payment", "Expired"].includes(o.status))
    fail(409, "This payment needs reconciliation.");
  const late = o.status === "Expired";
  o.paymentStatus = "Paid";
  o.status = late ? "Payment review" : "Confirmed";
  await db.set("orders", o);
  await db.set("payments", {
    id: paymentId,
    orderId: o.id,
    amount: o.total,
    status: "captured",
  });
  return o;
}
export async function renewDue(db, today) {
  const subscriptions = await db.list("subscriptions", { status: "Active" });
  for (const s of subscriptions.filter((s) => s.next <= today)) {
    const p = plans.find((p) => p.id === s.plan),
      products = await db.list("products"),
      items = planItems(p, products);
    if (items.length < p.count) continue;
    const costs = quote(items, products);
    const id = "weekly-" + s.id + "-" + s.next;
    if (!(await db.get("orders", id))) {
      await db.set("orders", {
        id,
        userId: s.userId,
        requestId: id,
        createdAt: new Date().toISOString(),
        ...costs,
        address: s.address,
        method: "COD",
        paymentStatus: "Cash on delivery",
        date: s.next,
        slot: "8 am – 11 am",
        status: "Confirmed",
      });
      for (const l of costs.lines) {
        const product = products.find((x) => x.id === l.id);
        await db.set("products", { ...product, stock: product.stock - l.qty });
        await db.set("inventory", {
          id: id + "-" + l.id,
          productId: l.id,
          delta: -l.qty,
          reason: "Weekly subscription",
        });
      }
    }
    const next = new Date(s.next + "T12:00:00Z");
    next.setUTCDate(next.getUTCDate() + 7);
    s.next = next.toISOString().slice(0, 10);
    await db.set("subscriptions", s);
  }
}

async function updateRating(db, id) {
  const product = await db.get("products", id);
  if (!product) return;
  const reviews = (await db.list("reviews", { productId: id })).filter(
    (r) => r.approved,
  );
  product.baseRating ??= product.rating;
  product.baseReviews ??= product.reviewCount || 0;
  const count = product.baseReviews + reviews.length;
  product.rating = count
    ? Number(
        (
          (product.baseRating * product.baseReviews +
            reviews.reduce((n, r) => n + r.rating, 0)) /
          count
        ).toFixed(1),
      )
    : 0;
  product.reviewCount = count;
  await db.set("products", product);
}

export async function releaseUnpaid(db, id) {
  const order = await db.get("orders", id);
  if (!order || order.status !== "Awaiting payment") return;
  for (const item of order.lines) {
    const p = await db.get("products", item.id);
    if (!p) continue;
    p.stock += item.qty;
    await db.set("products", p);
    await db.set("inventory", {
      id: "release-" + id + "-" + p.id,
      productId: p.id,
      delta: item.qty,
      reason: "Expired payment reservation",
    });
  }
  order.status = "Expired";
  order.paymentStatus = "Unpaid";
  await db.set("orders", order);
}
