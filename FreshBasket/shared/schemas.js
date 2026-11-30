import { z } from "zod";
import { pins, slots, deliveryDates } from "./commerce.js";
const label = z.string().trim().min(1).max(150);
export const addressSchema = z.object({
  name: label,
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
  line: z.string().trim().min(5).max(240),
  pin: z
    .string()
    .refine((p) => !!pins[p], "Delivery is unavailable at this PIN."),
});
export const itemsSchema = z
  .array(z.object({ id: label, qty: z.number().int().min(1).max(99) }))
  .min(1)
  .max(100);
export const orderSchema = z.object({
  items: itemsSchema,
  coupon: z.string().max(30).default(""),
  address: addressSchema,
  slot: z.enum(slots),
  date: z
    .string()
    .refine(
      (v) => deliveryDates().includes(v),
      "Select an available delivery date.",
    ),
  method: z.enum(["COD", "Razorpay"]),
  notes: z.string().trim().max(240).default(""),
  substitution: z
    .enum(["Substitute similar", "Refund item"])
    .default("Substitute similar"),
  requestId: z.string().uuid(),
});
export const loginSchema = z.object({
  email: z
    .string()
    .email()
    .max(160)
    .transform((s) => s.toLowerCase()),
  password: z
    .string()
    .min(8)
    .max(72)
    .refine(
      (s) => new TextEncoder().encode(s).length <= 72,
      "Use a password of up to 72 UTF-8 bytes.",
    ),
});
export const registerSchema = loginSchema.extend({ name: label });
const photo = z
  .string()
  .max(800)
  .refine(
    (s) => /^\/images\/[\w./-]+$/.test(s) || /^https:\/\//.test(s),
    "Use a local image or HTTPS URL.",
  );
export const adminSchemas = {
  products: z
    .object({
      id: label,
      name: label,
      category: label,
      price: z.number().positive().max(100000),
      mrp: z.number().positive().max(100000),
      stock: z.number().int().min(0).max(100000),
      unit: label,
      image: photo,
      description: z.string().min(3).max(1600),
      rating: z.number().min(0).max(5).default(4.5),
      reviewCount: z.number().int().nonnegative().default(0),
      tag: z.string().max(40).default(""),
    })
    .refine((p) => p.mrp >= p.price, "MRP must cover the selling price."),
  categories: z.object({ id: label, name: label, image: photo }),
  coupons: z.object({
    id: z.string().regex(/^[A-Z0-9]{3,20}$/),
    percent: z.number().min(1).max(100),
    min: z.number().nonnegative(),
    max: z.number().positive(),
    active: z.boolean(),
  }),
  banners: z.object({ id: z.literal("home"), text: label }),
};
