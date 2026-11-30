import {
  createHmac,
  timingSafeEqual,
  randomBytes,
  createHash,
} from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { HttpError } from "../shared/service.js";
export function signature(secret, payload, hex) {
  if (!secret || typeof hex !== "string" || !/^[a-f0-9]{64}$/i.test(hex))
    return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(payload).digest(),
    Buffer.from(hex, "hex"),
  );
}
const digest = (s) => createHash("sha256").update(s).digest("hex");
export const authentication = {
  get mailConfigured() {
    return !!(process.env.SMTP_URL && process.env.MAIL_FROM);
  },
  hash: (p) => bcrypt.hash(p, 12),
  compare: (p, h) => bcrypt.compare(p, h),
  token: (u) =>
    jwt.sign({ sub: u.id, v: u.version || 0 }, process.env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: "2h",
      issuer: "freshbasket",
    }),
  async forgot(user, db) {
    if (!process.env.SMTP_URL || !process.env.MAIL_FROM)
      throw new HttpError(503, "Password reset email is unavailable.");
    const raw = randomBytes(32).toString("hex");
    await db.set("resets", {
      id: digest(raw),
      userId: user.id,
      expires: new Date(Date.now() + 1800000),
    });
    await nodemailer
      .createTransport(process.env.SMTP_URL)
      .sendMail({
        from: process.env.MAIL_FROM,
        to: user.email,
        subject: "Reset your FreshBasket password",
        text:
          "Open this link within 30 minutes to choose a new password: " +
          process.env.FRONTEND_ORIGIN +
          "/reset?token=" +
          raw,
      });
  },
  async reset({ token, password }, db) {
    const r = await db.get("resets", digest(token));
    if (!r || new Date(r.expires) < new Date())
      throw new HttpError(422, "This reset link has expired.");
    const u = await db.get("users", r.userId);
    await db.set("users", {
      ...u,
      hash: await this.hash(password),
      version: (u.version || 0) + 1,
    });
    for (const token of await db.list("resets", { userId: u.id }))
      await db.del("resets", token.id);
    return { message: "Password updated. Sign in with your new password." };
  },
};
const env = process.env;
const gateway = async (path, options = {}) => {
  const r = await fetch("https://api.razorpay.com/v1/" + path, {
    ...options,
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(
          env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET,
        ).toString("base64"),
      "Content-Type": "application/json",
    },
  });
  if (!r.ok)
    throw new HttpError(
      502,
      "The payment provider could not complete this request.",
    );
  return r.json();
};
export const integrations = {
  get onlinePay() {
    return !!(
      env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
      env.RAZORPAY_KEY_SECRET &&
      env.RAZORPAY_WEBHOOK_SECRET
    );
  },
  async createPayment(o) {
    const found = await gateway("orders?receipt=" + encodeURIComponent(o.id));
    const prior = found.items?.find(
      (g) =>
        g.receipt === o.id &&
        g.amount === Math.round(o.total * 100) &&
        g.currency === "INR",
    );
    if (prior) return { id: prior.id, keyId: env.RAZORPAY_KEY_ID };
    const g = await gateway("orders", {
      method: "POST",
      body: JSON.stringify({
        amount: Math.round(o.total * 100),
        currency: "INR",
        receipt: o.id,
      }),
    });
    return { id: g.id, keyId: env.RAZORPAY_KEY_ID };
  },
  async readPayments(o) {
    if (!o.gatewayOrder) return [];
    const res = await gateway(
      "orders/" + encodeURIComponent(o.gatewayOrder) + "/payments",
    );
    return res.items || [];
  },
  async verifyPayment(o, data) {
    if (
      !/^pay_\w+$/.test(data.razorpay_payment_id) ||
      data.razorpay_order_id !== o.gatewayOrder ||
      !signature(
        env.RAZORPAY_KEY_SECRET,
        o.gatewayOrder + "|" + data.razorpay_payment_id,
        data.razorpay_signature,
      )
    )
      throw new HttpError(422, "Payment signature could not be verified.");
    const p = await gateway("payments/" + data.razorpay_payment_id);
    if (
      p.order_id !== o.gatewayOrder ||
      p.currency !== "INR" ||
      p.amount !== Math.round(o.total * 100) ||
      p.status !== "captured"
    )
      throw new HttpError(
        409,
        "Waiting for payment capture. Check your order history.",
      );
  },
  async assistant(query, products, recipes) {
    if (!env.OPENAI_API_KEY) return null;
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        signal: AbortSignal.timeout(12000),
        headers: {
          Authorization: "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4o-mini",
          max_tokens: 420,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are a grocery assistant. Provide concise grocery or recipe help in the user language. Return JSON {message,ids}, using only real product IDs from the catalogue. Catalogue: " +
                JSON.stringify(
                  products
                    .filter((p) => p.stock)
                    .map((p) => [p.id, p.name, p.price]),
                ) +
                " Recipes: " +
                recipes.map((r) => r.name).join(", "),
            },
            { role: "user", content: query },
          ],
        }),
      });
      if (!res.ok) return null;
      const data = JSON.parse((await res.json()).choices[0].message.content);
      if (typeof data.message !== "string" || !Array.isArray(data.ids))
        return null;
      return {
        mode: "AI assistant",
        message: data.message,
        ids: data.ids
          .filter((id) => products.some((p) => p.id === id && p.stock > 0))
          .slice(0, 12),
      };
    } catch {
      return null;
    }
  },
};
