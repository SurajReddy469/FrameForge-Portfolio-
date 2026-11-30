import mongoose from "mongoose";
const { Schema } = mongoose;
const line = {
  id: String,
  qty: Number,
  price: Number,
  name: String,
  unit: String,
  image: String,
};
const address = { name: String, line: String, pin: String, phone: String };
const models = {
  users: {
    email: { type: String, unique: true, index: true },
    hash: String,
    name: String,
    role: String,
    version: Number,
    disabled: Boolean,
  },
  products: {
    name: String,
    names: { en: String, hi: String, te: String },
    baseRating: Number,
    baseReviews: Number,
    category: { type: String, index: true },
    price: Number,
    mrp: Number,
    stock: Number,
    unit: String,
    rating: Number,
    reviewCount: Number,
    tag: String,
    image: String,
    description: String,
  },
  categories: {
    name: String,
    names: { en: String, hi: String, te: String },
    image: String,
  },
  recipes: {
    name: String,
    description: String,
    minutes: Number,
    servings: Number,
    ingredients: [String],
    steps: [String],
    image: String,
  },
  carts: { items: [{ id: String, qty: Number }] },
  wishlists: { items: [String] },
  addresses: { ...address, userId: { type: String, index: true } },
  orders: {
    userId: { type: String, index: true },
    requestId: String,
    lines: [line],
    subtotal: Number,
    discount: Number,
    delivery: Number,
    total: Number,
    saved: Number,
    coupon: String,
    address,
    slot: String,
    date: String,
    method: String,
    status: String,
    paymentStatus: String,
    gatewayOrder: { type: String, index: true },
    keyId: String,
    gatewayLeaseUntil: Date,
  },
  payments: { orderId: String, amount: Number, status: String },
  inventory: { productId: String, delta: Number, reason: String },
  subscriptions: {
    userId: String,
    plan: String,
    name: String,
    address,
    next: String,
    status: String,
  },
  coupons: { percent: Number, min: Number, max: Number, active: Boolean },
  reviews: {
    userId: String,
    productId: String,
    rating: Number,
    text: String,
    name: String,
    approved: Boolean,
  },
  banners: { text: String },
  newsletter: { email: String },
  messages: { email: String, name: String, message: String },
  resets: { userId: String, expires: Date },
};
export const collections = {};
for (const [name, fields] of Object.entries(models)) {
  const schema = new Schema(
    { _id: String, ...fields, createdAt: String },
    { versionKey: false, id: false },
  );
  if (name === "orders")
    schema.index({ userId: 1, requestId: 1 }, { unique: true });
  if (name === "resets")
    schema.index({ expires: 1 }, { expireAfterSeconds: 0 });
  collections[name] = mongoose.model(name, schema, name);
}
export async function connect() {
  if (!process.env.MONGODB_URI)
    throw Error("Set MONGODB_URI to a MongoDB replica set or Atlas URI.");
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all(Object.values(collections).map((m) => m.init()));
}
const unpack = (d) => {
  if (!d) return null;
  const { _id, ...rest } = d;
  return { ...rest, id: _id };
};
export function database(session = null) {
  const model = (t) => {
    if (!Object.hasOwn(collections, t)) throw Error("Unknown collection");
    return collections[t];
  };
  return {
    get: async (t, id) =>
      unpack(await model(t).findById(id).session(session).lean()),
    list: async (t, q = {}) =>
      (await model(t).find(q).session(session).lean()).map(unpack),
    set: async (t, record) => {
      const { id, ...rest } = record;
      await model(t).replaceOne(
        { _id: id },
        { _id: id, ...rest },
        { session, upsert: true, runValidators: true },
      );
    },
    del: async (t, id) => model(t).deleteOne({ _id: id }, { session }),
  };
}
export const transaction = (fn) =>
  mongoose.connection.transaction((session) => fn(database(session)));
