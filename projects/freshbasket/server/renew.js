import "dotenv/config";
import mongoose from "mongoose";
import { connect, transaction, database } from "./db.js";
import { renewDue, releaseUnpaid, confirmPayment } from "../shared/service.js";
import { integrations } from "./integrations.js";
await connect();
try {
  await transaction((db) =>
    renewDue(
      db,
      new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }),
    ),
  );
  const cutoff = Date.now() - 86400000;
  for (const order of await database().list("orders", {
    status: "Awaiting payment",
  })) {
    if (Date.parse(order.createdAt) > cutoff) continue;
    const payments = await integrations.readPayments(order);
    const paid = payments.find(
      (p) =>
        p.status === "captured" &&
        p.order_id === order.gatewayOrder &&
        p.amount === Math.round(order.total * 100) &&
        p.currency === "INR",
    );
    if (paid)
      await transaction(async (db) =>
        confirmPayment(db, await db.get("orders", order.id), paid.id),
      );
    else if (!payments.some((p) => p.status === "authorized"))
      await transaction((db) => releaseUnpaid(db, order.id));
  }
} finally {
  await mongoose.disconnect();
}
