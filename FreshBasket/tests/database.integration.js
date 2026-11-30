import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import mongoose from "mongoose";
import { tmpdir } from "node:os";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
async function freePort() {
  const s = createServer();
  s.listen(0, "127.0.0.1");
  await once(s, "listening");
  const port = s.address().port;
  await new Promise((resolve) => s.close(resolve));
  return port;
}
test(
  "Express and MongoDB replica set handle a concurrent stock reservation and a reloaded order",
  { timeout: 180000 },
  async (t) => {
    const mongo = await MongoMemoryReplSet.create({
      replSet: {
        count: 1,
        storageEngine: "wiredTiger",
        args: ["--nounixsocket", "--unixSocketPrefix", tmpdir()],
      },
    });
    t.after(() => mongo.stop());
    const port = await freePort();
    const env = {
      ...process.env,
      MONGODB_URI: mongo.getUri("freshbasket_integration"),
      JWT_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      FRONTEND_ORIGIN: "http://localhost:5173",
      PORT: String(port),
      SEED_DEMO_ACCOUNTS: "false",
      SEED_ADMIN_EMAIL: "manager@example.test",
      SEED_ADMIN_PASSWORD: crypto.randomUUID(),
      RAZORPAY_KEY_ID: "rzp_test_integration",
      RAZORPAY_KEY_SECRET: crypto.randomUUID(),
      RAZORPAY_WEBHOOK_SECRET: crypto.randomUUID(),
      SMTP_URL: "",
    };
    const seed = spawn(process.execPath, ["server/seed.js"], {
      env,
      stdio: "inherit",
    });
    const [exit] = await once(seed, "exit");
    assert.equal(exit, 0);
    const server = spawn(process.execPath, ["server/index.js"], {
      env,
      stdio: "inherit",
    });
    t.after(() => server.kill());
    const base = "http://127.0.0.1:" + port + "/api";
    for (let i = 0; i < 100; i++) {
      try {
        if ((await fetch(base + "/health")).ok) break;
      } catch {}
      await delay(100);
    }
    const request = async (path, method = "GET", body, token) => {
      const res = await fetch(base + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      return { status: res.status, body: await res.json() };
    };
    const admin = await request("/auth/login", "POST", {
      email: env.SEED_ADMIN_EMAIL,
      password: env.SEED_ADMIN_PASSWORD,
    });
    assert.equal(admin.status, 200);
    const buyer = await request("/auth/register", "POST", {
      name: "Test Buyer",
      email: "buyer@example.test",
      password: crypto.randomUUID(),
      role: "admin",
    });
    assert.equal(buyer.body.user.role, "customer");
    const token = buyer.body.token;
    assert.equal((await request("/admin", "GET", null, token)).status, 403);
    assert.equal((await request("/orders", "POST", {}, null)).status, 401);
    const p = (await request("/products/strawberries")).body;
    assert.ok(p.names.te);
    assert.equal(
      (
        await request(
          "/admin/products/" + p.id,
          "PUT",
          { ...p, stock: 1 },
          admin.body.token,
        )
      ).status,
      200,
    );
    const date = new Date(Date.now() + 86400000).toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
    const order = {
      items: [{ id: p.id, qty: 1, price: 0 }],
      coupon: "",
      method: "COD",
      slot: "8 am – 11 am",
      date,
      address: {
        name: "Test Buyer",
        pin: "560001",
        phone: "9876543210",
        line: "20 Market Road",
      },
    };
    const attempts = await Promise.all(
      [1, 2].map(() =>
        request(
          "/orders",
          "POST",
          { ...order, requestId: crypto.randomUUID() },
          token,
        ),
      ),
    );
    assert.deepEqual(attempts.map((r) => r.status).sort(), [200, 422]);
    const placed = attempts.find((r) => r.status === 200).body;
    assert.equal(placed.total, p.price + 29);
    assert.equal((await request("/products/" + p.id)).body.stock, 0);
    assert.equal(
      (await request("/orders/" + placed.id, "GET", null, token)).body.id,
      placed.id,
    );
    const retry = await request(
      "/orders",
      "POST",
      { ...order, requestId: placed.requestId },
      token,
    );
    assert.equal(retry.body.id, placed.id);
    const state = (await request("/me/state", "GET", null, token)).body;
    assert.equal(state.orders.length, 1);
    const pending = await request(
      "/orders",
      "POST",
      {
        ...order,
        items: [{ id: "avocado", qty: 1 }],
        method: "Razorpay",
        requestId: crypto.randomUUID(),
      },
      token,
    );
    assert.equal(pending.body.status, "Awaiting payment");
    const fixture = await mongoose
      .createConnection(env.MONGODB_URI)
      .asPromise();
    try {
      await fixture
        .collection("orders")
        .updateOne(
          { _id: pending.body.id },
          { $set: { gatewayOrder: "order_testfixture" } },
        );
      const event = JSON.stringify({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_fixture",
              status: "captured",
              order_id: "order_testfixture",
              amount: pending.body.total * 100,
              currency: "INR",
            },
          },
        },
      });
      const webhook = (signature) =>
        fetch(base + "/payments/webhook", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": signature,
          },
          body: event,
        });
      assert.equal((await webhook("bad-signature")).status, 401);
      const signature = createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
        .update(event)
        .digest("hex");
      assert.equal((await webhook(signature)).status, 200);
      assert.equal((await webhook(signature)).status, 200);
      assert.equal(
        await fixture
          .collection("payments")
          .countDocuments({ orderId: pending.body.id }),
        1,
      );
      assert.equal(
        (await request("/orders/" + pending.body.id, "GET", null, token)).body
          .paymentStatus,
        "Paid",
      );
    } finally {
      await fixture.close();
    }
    assert.equal(
      (await request("/auth/logout", "POST", {}, token)).status,
      200,
    );
    assert.equal((await request("/me/state", "GET", null, token)).status, 401);
  },
);
