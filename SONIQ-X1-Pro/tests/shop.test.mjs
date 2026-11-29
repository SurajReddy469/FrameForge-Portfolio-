import test from "node:test";
import assert from "node:assert/strict";
import {
  addItem,
  setQuantity,
  decodeCart,
  emptyCart,
  totals,
  validCoupon,
  readReceipt,
  money,
} from "../lib/shop.ts";

test("finishes merge separately and respect quantity limits", () => {
  let cart = addItem(emptyCart, "black", 2);
  cart = addItem(cart, "silver", 1);
  cart = addItem(cart, "black", 3);
  assert.deepEqual(cart.items, [
    { finish: "black", quantity: 5 },
    { finish: "silver", quantity: 1 },
  ]);
  assert.equal(totals(cart).count, 6);
  assert.equal(addItem(cart, "black", 150).items[0].quantity, 99);
  assert.deepEqual(addItem(cart, "silver", 0), cart);
  assert.deepEqual(setQuantity(cart, "silver", 2.5), cart);
});
test("removal and integer-cent totals remain consistent", () => {
  const cart = { ...addItem(emptyCart, "beige", 2), code: "SONIQ10" };
  assert.deepEqual(totals(cart, "express"), {
    count: 2,
    subtotal: 49800,
    discount: 4980,
    shipping: 1500,
    total: 46320,
  });
  assert.equal(totals(cart).total, 44820);
  assert.equal(money(44820), "$448.20");
  assert.equal(validCoupon(" soniq10 "), true);
  assert.equal(validCoupon("wrong"), false);
  assert.deepEqual(setQuantity(cart, "beige", 0), emptyCart);
  assert.equal(totals(emptyCart, "express").total, 0);
});
test("storage recovery sanitizes unknown finishes, counts and coupons", () => {
  for (const value of [undefined, null, [], {}, "abc", { items: false }])
    assert.deepEqual(decodeCart(value), emptyCart);
  const data = {
    items: [
      null,
      { finish: "other", quantity: 4 },
      { finish: "black", quantity: "2" },
      { finish: "silver", quantity: -1 },
      { finish: "beige", quantity: 150 },
    ],
    code: "wrong",
  };
  assert.deepEqual(decodeCart(data), {
    items: [{ finish: "beige", quantity: 99 }],
    code: "",
  });
  assert.equal(decodeCart({ ...data, code: "soniq10" }).code, "SONIQ10");
});
test("receipts are validated before rendering", () => {
  for (const raw of ["{", null, "{}", "[]"])
    assert.equal(readReceipt(raw), null);
  const order = {
    ...addItem(emptyCart, "black", 1),
    id: "SQ-0134ABCD",
    delivery: "standard",
    created: 1770000000000,
  };
  assert.deepEqual(readReceipt(JSON.stringify(order)), order);
  assert.equal(readReceipt(JSON.stringify({ ...order, id: "broken" })), null);
});
