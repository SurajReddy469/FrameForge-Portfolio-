import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import { service, HttpError, confirmPayment } from "../shared/service.js";
import { connect, database, transaction, collections } from "./db.js";
import {
  authentication as auth,
  integrations,
  signature,
} from "./integrations.js";
if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  !process.env.FRONTEND_ORIGIN
)
  throw Error("Configure JWT_SECRET (32+ characters) and FRONTEND_ORIGIN.");
await connect();
const app = express();
app.set("trust proxy", 1);
app.use(
  helmet(),
  cors({
    origin: process.env.FRONTEND_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
  rateLimit({
    windowMs: 60000,
    limit: 240,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  }),
);
app.get("/api/health", (_, r) => r.json({ ok: true }));
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json", limit: "150kb" }),
  async (req, res) => {
    if (
      !signature(
        process.env.RAZORPAY_WEBHOOK_SECRET,
        req.body,
        req.get("x-razorpay-signature"),
      )
    )
      throw new HttpError(401, "Invalid webhook signature.");
    const e = JSON.parse(req.body.toString());
    if (e.event === "payment.captured") {
      const p = e.payload.payment.entity;
      await transaction(async (db) => {
        const [o] = await db.list("orders", { gatewayOrder: p.order_id });
        if (o && p.currency === "INR" && p.amount === Math.round(o.total * 100))
          await confirmPayment(db, o, p.id);
      });
    }
    res.json({ ok: true });
  },
);
app.use(express.json({ limit: "24kb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60000, limit: 35 }));
app.use("/api/assistant", rateLimit({ windowMs: 60000, limit: 12 }));
app.use("/api", async (req, res, next) => {
  const header = req.get("authorization");
  if (header) {
    try {
      const t = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
        algorithms: ["HS256"],
        issuer: "freshbasket",
      });
      const u = await database().get("users", t.sub);
      if (!u || u.disabled || t.v !== (u.version || 0)) throw Error();
      req.userId = u.id;
    } catch {
      throw new HttpError(401, "Your session has expired. Sign in again.");
    }
  }
  next();
});
app.post("/api/orders/:id/payment", async (req, res) => {
  if (!req.userId) throw new HttpError(401, "Sign in to resume payment.");
  const order = await database().get("orders", req.params.id);
  if (!order || order.userId !== req.userId)
    throw new HttpError(404, "Order unavailable.");
  if (order.method !== "Razorpay" || order.status !== "Awaiting payment")
    throw new HttpError(409, "This order is not waiting for a payment.");
  if (!integrations.onlinePay)
    throw new HttpError(
      503,
      "Configure Razorpay test mode before accepting payments.",
    );
  if (order.gatewayOrder) return res.json(order);
  const now = new Date();
  const lease = await collections.orders.findOneAndUpdate(
    {
      _id: order.id,
      gatewayOrder: null,
      $or: [{ gatewayLeaseUntil: null }, { gatewayLeaseUntil: { $lt: now } }],
    },
    { $set: { gatewayLeaseUntil: new Date(now.getTime() + 60000) } },
    { new: true },
  );
  if (!lease)
    throw new HttpError(
      409,
      "Payment checkout is being prepared. Try again shortly.",
    );
  try {
    const gateway = await integrations.createPayment(order);
    await collections.orders.updateOne(
      { _id: order.id },
      {
        $set: { gatewayOrder: gateway.id, keyId: gateway.keyId },
        $unset: { gatewayLeaseUntil: 1 },
      },
    );
    res.json({ ...order, gatewayOrder: gateway.id, keyId: gateway.keyId });
  } catch (e) {
    await collections.orders.updateOne(
      { _id: order.id },
      { $unset: { gatewayLeaseUntil: 1 } },
    );
    throw e;
  }
});
app.post("/api/uploads/sign", async (req, res) => {
  const u = req.userId && (await database().get("users", req.userId));
  if (u?.role !== "admin")
    throw new HttpError(403, "Administrator access required.");
  const cfg = cloudinary.config();
  if (!cfg.api_secret)
    throw new HttpError(503, "Configure Cloudinary to upload photography.");
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    timestamp,
    folder: "freshbasket/products",
    allowed_formats: "jpg,png,webp",
  };
  res.json({
    ...params,
    cloud: cfg.cloud_name,
    api_key: cfg.api_key,
    signature: cloudinary.utils.api_sign_request(params, cfg.api_secret),
  });
});
app.use("/api", async (req, res) => {
  const run = (db) =>
    service(
      { db, userId: req.userId, auth, integrations },
      req.method,
      req.path,
      req.body || {},
      req.query,
    );
  let result;
  if (req.method === "GET") result = await run(database());
  else result = await transaction(run);
  res.set("Cache-Control", "no-store").json(result);
});
app.use((e, req, res, next) => {
  let status = 500,
    message = "The store could not complete this request.";
  if (e instanceof HttpError) {
    status = e.status;
    message = e.message;
  } else if (e.issues) {
    status = 422;
    message = e.issues[0]?.message || "Invalid form data.";
  } else if (e.code === 11000) {
    status = 409;
    message = "A matching record already exists.";
  } else if (e.type === "entity.too.large") {
    status = 413;
    message = "Request too large.";
  } else if (e.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body.";
  }
  if (status === 500)
    console.error("Request failed", req.method, req.path, e.name);
  res.status(status).json({ error: message });
});
app.listen(process.env.PORT || 4000, "0.0.0.0");
