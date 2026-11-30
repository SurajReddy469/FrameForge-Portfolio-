import { tr } from "./locale";
import React, { useState } from "react";
import { Crumbs, ErrorLine } from "./ui";
import { api, demo } from "./api";
import { pins } from "../shared/commerce";
const info = {
  about: [
    "About FreshBasket",
    [
      [
        "Freshness Delivered to Your Doorstep.",
        "FreshBasket brings seasonal produce, dairy, pantry staples and household essentials together in one neighbourhood grocery shop.",
      ],
      [
        "A basket that fits your week",
        "Choose individual products, build a basket around a recipe or plan a recurring weekly delivery. Every product lists its pack size, selling price and availability.",
      ],
    ],
  ],
  privacy: [
    "Privacy policy",
    [
      [
        "Information used by the store",
        "FreshBasket uses your account email, saved delivery details, shopping preferences and order history to operate your account and fulfil orders.",
      ],
      [
        "Storage and payments",
        "The local demo stores records in this browser. A connected store retains account and order records in its configured database. Online payment details are entered with Razorpay.",
      ],
      [
        "Your preferences",
        "You can remove saved addresses and wishlist items from your profile. Contact the store to request access to or deletion of your account information.",
      ],
    ],
  ],
  terms: [
    "Terms and conditions",
    [
      [
        "Shopping and delivery",
        "Prices are shown in Indian rupees. Stock, delivery PIN, discounts and order totals are checked at checkout. The selected slot appears in your order confirmation.",
      ],
      [
        "Weekly baskets",
        "Subscriptions create a weekly cash-on-delivery order for the current selection and price. Cancel upcoming orders from the weekly baskets page before the next scheduled date.",
      ],
      [
        "Product issues",
        "Contact the store with your order reference and a description of the issue so the team can review your request. Demo orders are simulated and do not create a delivery commitment.",
      ],
    ],
  ],
};
const faqs = [
  [
    "Where do you deliver?",
    "Our sample delivery areas include " +
      Object.keys(pins).join(", ") +
      ". Use the delivery location selector to check your PIN.",
  ],
  [
    "How much does delivery cost?",
    "Delivery is ₹29 for orders below ₹499 and free from ₹499.",
  ],
  [
    "How do I use a coupon?",
    "Enter a code in your shopping cart before checkout. FRESH10 takes 10% off eligible baskets of ₹199 or more, up to ₹100.",
  ],
  [
    "Can I track an order?",
    "Open Order history in your profile and select Track order to see its current delivery stage.",
  ],
  [
    "How do weekly baskets work?",
    "Select a basket, address and start date. The store schedules weekly cash-on-delivery orders until you cancel.",
  ],
  [
    "Which payments are supported?",
    "Cash on delivery is available. Razorpay test checkout appears when the store has configured its test credentials.",
  ],
];
export default function Info({ kind }) {
  const [msg, setMsg] = useState(""),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  const title =
    info[kind]?.[0] ||
    (kind === "faq" ? "Frequently asked questions" : "Contact us");
  return (
    <main className="container page narrow">
      <Crumbs current={title} />
      <h1>{title}</h1>
      {info[kind]?.[1].map(([h, p]) => (
        <section key={h} className="info-block">
          <h2>{h}</h2>
          <p>{p}</p>
        </section>
      ))}
      {kind === "faq" &&
        faqs.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      {kind === "contact" && (
        <form
          className="panel fields"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            setBusy(true);
            try {
              await api(
                "/contact",
                "POST",
                Object.fromEntries(new FormData(f)),
              );
              setMsg(
                demo
                  ? "Your demo message is saved in the local store dashboard."
                  : "Your message has been sent to the store team.",
              );
              setErr("");
              f.reset();
            } catch (e) {
              setErr(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <p>For help with an order, include your order reference.</p>
          <label>
            {tr("Name")}
            <input required name="name" />
          </label>
          <label>
            {tr("Email")}
            <input required type="email" name="email" />
          </label>
          <label>
            {tr("Message")}
            <textarea required name="message" minLength="5" maxLength="2000" />
          </label>
          <ErrorLine text={err} />
          <p role="status">{msg}</p>
          <button disabled={busy} className="btn">
            {tr("Send message")}
          </button>
        </form>
      )}
    </main>
  );
}
