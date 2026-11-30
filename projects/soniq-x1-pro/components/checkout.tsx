"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useStore, RECEIPT_KEY } from "./store";
import { Coupon, TotalRows } from "./chrome";
import {
  finishName,
  money,
  PRICE,
  productImage,
  readReceipt,
  ACCESSORIES,
  type Cart,
  type Delivery,
  type Receipt,
} from "@/lib/shop";
import { SectionLabel } from "./ui";
import { createDemoOrder } from "@/lib/operations";

function OrderItems({ cart, orderAccessories }: { cart: Cart; orderAccessories?: string[] }) {
  const { currency, accessories } = useStore();
  const accList = orderAccessories ?? accessories;
  return (
    <div className="summary-items">
      {cart.items.map((i) => (
        <div className="summary-item" key={i.finish}>
          <img
            src={productImage(i.finish)}
            width={64}
            height={64}
            alt={finishName(i.finish) + " headphones"}
          />
          <div>
            <b>SONIQ X1 Pro</b>
            <span>
              {finishName(i.finish)} · Qty {i.quantity}
            </span>
          </div>
          <strong>{money(i.quantity * PRICE, currency)}</strong>
        </div>
      ))}
      {accList.map((accId) => {
        const acc = ACCESSORIES.find((a) => a.id === accId);
        if (!acc) return null;
        return (
          <div className="summary-item accessory-row" key={accId}>
            <div className="summary-acc-pill">{acc.badge}</div>
            <div>
              <b>{acc.name}</b>
              <span>Studio Ecosystem Add-on</span>
            </div>
            <strong>{money(acc.price, currency)}</strong>
          </div>
        );
      })}
    </div>
  );
}
const fields = [
  { name: "name", label: "Full name", sample: "Alex Morgan", full: true },
  {
    name: "email",
    label: "Email address",
    sample: "alex@example.com",
    full: true,
  },
  {
    name: "address",
    label: "Street address",
    sample: "12 Studio Lane",
    full: true,
  },
  { name: "city", label: "City", sample: "London", full: false },
  {
    name: "postal",
    label: "Postal code (if applicable)",
    sample: "EC1A 1AA",
    full: false,
  },
  {
    name: "country",
    label: "Country or region",
    sample: "United Kingdom",
    full: true,
  },
];
export function Checkout() {
  const { cart, ready, complete, currency, accessories } = useStore();
  const [delivery, setDelivery] = useState<Delivery>("standard");
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const router = useRouter();
  const latest = useRef(cart);
  latest.current = cart;
  if (!ready)
    return (
      <main id="main" className="route-state" role="status">
        <LoaderCircle className="spin" /> Loading your cart…
      </main>
    );
  if (!cart.items.length && !busy)
    return (
      <main id="main" className="route-state">
        <ShoppingBag size={42} />
        <h1>Your cart is empty.</h1>
        <p>Add a pair of X1 Pro headphones to start a demo order.</p>
        <Link className="btn primary" href="/#shop">
          Explore X1 Pro <ArrowRight size={17} />
        </Link>
      </main>
    );
  return (
    <main id="main" className="shell route-page">
      <Link className="back-link" href="/#shop">
        <ArrowLeft size={15} /> Continue shopping
      </Link>
      <SectionLabel>Simulated checkout</SectionLabel>
      <h1>
        Checkout<span>.</span>
      </h1>
      <p className="route-intro">
        Use sample details. This demo records the customer name and order summary locally in SONIQ Ops. It does not save your address or email, and no payment is collected.
      </p>
      <div className="checkout-grid">
        <form
          className="checkout-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (pending.current) return;
            const missing = fields.find(
              (f) => f.name !== "postal" && !values[f.name]?.trim(),
            );
            if (missing) {
              setError("Enter a valid " + missing.label.toLowerCase() + ".");
              document.getElementById("ship-" + missing.name)?.focus();
              return;
            }
            const snapshot = JSON.stringify(cart);
            if (JSON.stringify(latest.current) !== snapshot) {
              setError("Your cart changed. Review the updated order before placing it.");
              return;
            }
            pending.current = true;
            setBusy(true);
            setError("");
            try {
              const order = await createDemoOrder({
                customer: values.name,
                items: cart.items,
                code: cart.code,
                delivery,
                accessories,
                currency,
              });
              complete(order);
              router.replace("/order-confirmation/");
            } catch (requestError) {
              pending.current = false;
              setBusy(false);
              setError(requestError instanceof Error ? requestError.message : "The demo order could not be created.");
            }
          }}
        >
          <fieldset disabled={busy}>
            <legend>
              <MapPin size={18} /> Shipping information
            </legend>
            <button
              type="button"
              className="text-link sample-fill"
              onClick={() => {
                setValues(
                  Object.fromEntries(fields.map((f) => [f.name, f.sample])),
                );
                setError("");
              }}
            >
              Use sample details <ArrowRight size={14} />
            </button>
            <div className="fields">
              {fields.map((f) => (
                <label
                  className={f.full ? "full" : ""}
                  key={f.name}
                  htmlFor={"ship-" + f.name}
                >
                  {f.label}
                  <input
                    id={"ship-" + f.name}
                    type={f.name === "email" ? "email" : "text"}
                    autoComplete="off"
                    required={f.name !== "postal"}
                    maxLength={180}
                    value={values[f.name] || ""}
                    onChange={(e) =>
                      setValues({ ...values, [f.name]: e.target.value })
                    }
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset disabled={busy}>
            <legend>
              <Truck size={18} /> Delivery method
            </legend>
            {(["standard", "express"] as const).map((d) => (
              <label
                className={
                  "shipping-option " + (d === delivery ? "chosen" : "")
                }
                key={d}
              >
                <input
                  type="radio"
                  name="delivery"
                  checked={delivery === d}
                  onChange={() => setDelivery(d)}
                />
                <span>
                  <b>
                    {d === "standard"
                      ? "Standard shipping"
                      : "Express shipping"}
                  </b>
                  <small>
                    {d === "standard" ? "5–10" : "2–4"} business days
                  </small>
                </span>
                <strong>{d === "standard" ? "Free" : "$15"}</strong>
              </label>
            ))}
          </fieldset>
          <fieldset disabled={busy}>
            <legend>
              <CreditCard size={18} /> Payment simulation
            </legend>
            <p className="muted">
              No payment provider is connected. Address and email stay in this form and are discarded when you leave.
            </p>
            <div className="test-payment">
              <Check size={16} /> Demo payment selected
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className="btn primary wide">
            {busy ? (
              <>
                <LoaderCircle size={16} className="spin" /> Placing demo order…
              </>
            ) : (
              <>
                Place demo order <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
        <aside className="summary-panel">
          <h2>Order summary</h2>
          <OrderItems cart={cart} />
          <Coupon />
          <TotalRows cart={cart} delivery={delivery} />
          <div className="quiet-note">
            <LockKeyhole size={14} /> Demo order · All prices in USD
          </div>
        </aside>
      </div>
    </main>
  );
}
export function Confirmation() {
  const { receipt } = useStore();
  const [order, setOrder] = useState<Receipt | null>(receipt);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      setOrder(receipt ?? readReceipt(sessionStorage.getItem(RECEIPT_KEY)));
    } catch {
      setOrder(receipt);
    }
    setReady(true);
  }, [receipt]);
  if (!ready)
    return (
      <main id="main" className="route-state" role="status">
        Loading confirmation…
      </main>
    );
  if (!order)
    return (
      <main id="main" className="route-state">
        <Package size={42} />
        <h1>No demo order yet.</h1>
        <Link href="/#shop" className="btn primary">
          Explore X1 Pro <ArrowRight size={16} />
        </Link>
      </main>
    );
  return (
    <main id="main" className="shell confirmation">
      <span className="confirm-check">
        <Check size={30} />
      </span>
      <SectionLabel>Demo order confirmed</SectionLabel>
      <h1>
        Thanks for listening<span>.</span>
      </h1>
      <p>
        Your simulated order is complete. No payment was taken and no shipment
        will be created.
      </p>
      <div className="summary-panel">
        <div className="receipt-head">
          <h2>Order receipt</h2>
          <span>{order.id}</span>
        </div>
        <OrderItems cart={order} orderAccessories={order.accessories} />
        <TotalRows cart={order} delivery={order.delivery} />
        <div className="quiet-note">
          <Truck size={15} />{" "}
          {order.delivery === "standard" ? "Standard · 5–10" : "Express · 2–4"}{" "}
          business days · Sample delivery estimate
        </div>
      </div>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <Link className="btn secondary" href="/track-order">
          Track Order Logistics <Truck size={16} />
        </Link>
        <Link className="btn primary" href="/">
          Back to SONIQ <ArrowRight size={17} />
        </Link>
      </div>
    </main>
  );
}
