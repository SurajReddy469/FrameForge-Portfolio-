import { tr } from "./locale";
import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Tag,
  Trash2,
  MapPin,
  Truck,
  Check,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ShoppingBasket,
  CreditCard,
  Clock3,
} from "lucide-react";
import { useShop } from "./state";
import { Crumbs, Empty, Stepper, ErrorLine, useText, Modal } from "./ui";
import { api, demo, read, save } from "./api";
import {
  quote,
  currency,
  pins,
  slots,
  stages,
  deliveryDates,
} from "../shared/commerce";
export function AddressFields({ value = {}, pin = "560001" }) {
  return (
    <>
      <label>
        {tr("Recipient name")}
        <input
          required
          name="name"
          autoComplete="name"
          defaultValue={value.name || ""}
          maxLength="100"
        />
      </label>
      <label>
        {tr("Mobile number")}
        <input
          required
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          pattern="[6-9][0-9]{9}"
          maxLength="10"
          defaultValue={value.phone || ""}
          placeholder="10-digit mobile number"
        />
      </label>
      <label>
        {tr("Street address")}
        <input
          required
          name="line"
          autoComplete="street-address"
          minLength="5"
          maxLength="240"
          defaultValue={value.line || ""}
          placeholder="House, street and neighbourhood"
        />
      </label>
      <label>
        {tr("Delivery PIN code")}
        <input
          required
          name="pin"
          inputMode="numeric"
          autoComplete="postal-code"
          pattern="[0-9]{6}"
          maxLength="6"
          defaultValue={value.pin || pin}
        />
      </label>
    </>
  );
}
export const addressFrom = (f) =>
  Object.fromEntries(
    ["name", "phone", "line", "pin"].map((k) => [
      k,
      String(f.get(k) || "").trim(),
    ]),
  );
function Bill({ summary, children }) {
  return (
    <aside className="bill">
      <h2>{tr("Order summary")}</h2>
      <dl>
        <div>
          <dt>{tr("Item subtotal")}</dt>
          <dd>{currency(summary.subtotal)}</dd>
        </div>
        <div>
          <dt>{tr("Delivery fee")}</dt>
          <dd>{summary.delivery ? currency(summary.delivery) : tr("Free")}</dd>
        </div>
        {summary.discount > 0 && (
          <div>
            <dt>{tr("Coupon discount")}</dt>
            <dd>−{currency(summary.discount)}</dd>
          </div>
        )}
        <div className="total">
          <dt>{tr("Total")}</dt>
          <dd>{currency(summary.total)}</dd>
        </div>
      </dl>
      {summary.saved > 0 && (
        <p className="savings">
          <Tag size={15} /> You save {currency(summary.saved)} on this order
        </p>
      )}
      {children}
    </aside>
  );
}
function summaryFor(s, code) {
  try {
    return { summary: quote(s.cart, s.products, code, s.coupons), error: "" };
  } catch (e) {
    try {
      return {
        summary: quote(s.cart, s.products, "", s.coupons),
        error: e.message,
      };
    } catch {
      return { summary: null, error: e.message };
    }
  }
}
export function Cart() {
  const s = useShop(),
    { t } = useText();
  const [coupon, setCoupon] = useState(() => read("coupon", "")),
    [draft, setDraft] = useState(coupon),
    [err, setErr] = useState("");
  const { summary, error } = summaryFor(s, coupon);
  return (
    <main className="container page">
      <Crumbs current="Shopping cart" />
      <div className="page-head">
        <h1>{t("My Basket")}</h1>
        <Link className="text-button" to="/shop">
          {tr("Continue shopping")}
          <ArrowRight size={15} />
        </Link>
      </div>
      {!s.cart.length ? (
        <Empty title="Your basket is empty">
          Start with a few farm-fresh favourites.
        </Empty>
      ) : (
        <div className="checkout-layout">
          <div className="panel">
            <div className="list-title">
              <ShoppingBasket size={19} />
              <h3>{tr("Your groceries")}</h3>
              <span>{s.cart.reduce((v, l) => v + l.qty, 0)} items</span>
            </div>
            {s.cart.map((l) => {
              const p = s.products.find((p) => p.id === l.id);
              if (!p)
                return (
                  <div className="cart-row" key={l.id}>
                    Item unavailable
                    <button
                      onClick={() =>
                        s.persist(
                          "cart",
                          s.cart.filter((i) => i.id !== l.id),
                        )
                      }
                    >
                      {tr("Remove")}
                    </button>
                  </div>
                );
              return (
                <div className="cart-row" key={l.id}>
                  <Link to={"/product/" + p.id}>
                    <img src={p.image} alt={p.name} />
                  </Link>
                  <div className="row-grow">
                    <Link to={"/product/" + p.id}>
                      <b>{p.name}</b>
                    </Link>
                    <small>
                      {p.unit} · {currency(p.price)} each
                    </small>
                  </div>
                  <Stepper p={p} />
                  <b>{currency(p.price * l.qty)}</b>
                  <button
                    className="icon-btn"
                    onClick={() => s.quantity(p.id, 0)}
                    aria-label={"Remove " + p.name}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
            <form
              className="coupon-form"
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  const code = draft.trim().toUpperCase();
                  quote(s.cart, s.products, code, s.coupons);
                  setCoupon(code);
                  save("coupon", code);
                  setErr("");
                  s.toast(code ? "Coupon applied" : "Coupon removed");
                } catch (e) {
                  setErr(e.message);
                }
              }}
            >
              <label htmlFor="coupon">
                <Tag size={16} />
                {tr("Coupon code")}
              </label>
              <div>
                <input
                  id="coupon"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={tr("Enter code")}
                />
                <button className="btn secondary">{tr("Apply")}</button>
                {coupon && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setDraft("");
                      setCoupon("");
                      save("coupon", "");
                    }}
                  >
                    {tr("Remove")}
                  </button>
                )}
              </div>
            </form>
            <ErrorLine text={err || error} />
          </div>
          {summary && (
            <Bill summary={summary}>
              <Link
                className="btn full"
                to={s.user ? "/checkout" : "/login?next=/checkout"}
              >
                {t("Continue to checkout")}
                <ArrowRight size={16} />
              </Link>
            </Bill>
          )}
        </div>
      )}
    </main>
  );
}
async function pay(o) {
  if (!o.gatewayOrder)
    o = await api("/orders/" + o.id + "/payment", "POST", {});
  if (!window.Razorpay) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = resolve;
      script.onerror = () => reject(Error("Payment checkout could not load."));
      document.head.appendChild(script);
    });
  }
  return new Promise((resolve, reject) => {
    new window.Razorpay({
      key: o.keyId,
      amount: Math.round(o.total * 100),
      currency: "INR",
      name: "FreshBasket",
      order_id: o.gatewayOrder,
      description: "FreshBasket grocery order",
      theme: { color: "#2e7d32" },
      handler: async (data) => {
        try {
          resolve(await api("/orders/" + o.id + "/verify", "POST", data));
        } catch (e) {
          reject(e);
        }
      },
      modal: {
        ondismiss: () =>
          reject(Error("Payment paused. Resume from your order history.")),
      },
    }).open();
  });
}
function usePayment() {
  const [payment, setPayment] = useState(null),
    [busy, setBusy] = useState(false);
  const attempt = (o) =>
    demo
      ? new Promise((resolve, reject) =>
          setPayment({ order: o, resolve, reject }),
        )
      : pay(o);
  const cancel = () => {
    payment.reject(Error("Payment paused. Resume from your order history."));
    setPayment(null);
  };
  const dialog = payment && (
    <Modal title="Simulated payment" onClose={cancel}>
      <p>
        This browser-only checkout simulates a payment of{" "}
        <b>{currency(payment.order.total)}</b>. No card details or money are
        involved.
      </p>
      <div className="actions">
        <button
          className="btn"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              const order = await api(
                "/orders/" + payment.order.id + "/verify",
                "POST",
                { razorpay_payment_id: "demo-" + payment.order.id },
              );
              payment.resolve(order);
            } catch (e) {
              payment.reject(e);
            } finally {
              setPayment(null);
              setBusy(false);
            }
          }}
        >
          Simulate success
        </button>
        <button
          className="btn secondary"
          disabled={busy}
          onClick={() => {
            payment.reject(
              Error(
                "Simulated payment declined. The order can be retried from order history.",
              ),
            );
            setPayment(null);
          }}
        >
          Simulate decline
        </button>
      </div>
    </Modal>
  );
  return { attempt, dialog };
}
export function Checkout() {
  const payment = usePayment();
  const s = useShop(),
    nav = useNavigate(),
    { t } = useText();
  const [addressId, setAddressId] = useState(s.addresses[0]?.id || "new"),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  const dates = deliveryDates();
  const coupon = read("coupon", ""),
    { summary, error } = summaryFor(s, coupon);
  if (!s.user)
    return (
      <Empty
        title="Sign in to check out"
        to="/login?next=/checkout"
        label={tr("Sign in")}
      />
    );
  if (!s.cart.length) return <Empty title="Your basket is empty" />;
  if (!summary || error)
    return (
      <Empty title="Review your basket" to="/cart" label="Return to basket">
        {error}
      </Empty>
    );
  async function checkout(e) {
    e.preventDefault();
    if (busy) return;
    setErr("");
    setBusy(true);
    const fields = new FormData(e.currentTarget);
    let placedId;
    try {
      await s.flush();
      const address =
        addressId === "new"
          ? addressFrom(fields)
          : s.addresses.find((a) => a.id === addressId);
      if (!pins[address?.pin])
        throw Error("We do not deliver to this PIN yet.");
      const base = {
        items: s.cart,
        address,
        coupon,
        method: fields.get("method"),
        slot: fields.get("slot"),
        date: fields.get("date"),
        notes: String(fields.get("notes") || "").trim(),
        substitution: fields.get("substitution") || "Substitute similar",
      };
      const fingerprint = JSON.stringify([s.user.id, base]),
        prior = read("checkout-attempt", {}),
        requestId =
          prior.fingerprint === fingerprint ? prior.id : crypto.randomUUID();
      save("checkout-attempt", { fingerprint, id: requestId });
      let o = await api("/orders", "POST", { ...base, requestId });
      placedId = o.id;
      if (o.status === "Awaiting payment") o = await payment.attempt(o);
      s.persist("cart", []);
      await s.flush();
      save("coupon", "");
      if (addressId === "new" && fields.get("save")) {
        try {
          await api("/addresses", "POST", address);
        } catch {
          s.toast(
            "Order placed. This address could not be saved to your profile.",
          );
        }
      }
      await s.refresh();
      save("checkout-attempt", {});
      nav("/confirmation/" + o.id, { replace: true });
    } catch (e) {
      setErr(e.message);
      try {
        await s.refresh();
      } catch {}
      if (placedId) {
        s.toast(e.message);
        nav("/orders/" + placedId, { replace: true });
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="container page">
      <Crumbs current="Checkout" />
      <h1>{t("Checkout")}</h1>
      {demo && (
        <div className="notice">
          <ShoppingBasket size={18} />
          {tr(
            "Demo checkout · Orders stay in this browser. No payment or delivery takes place.",
          )}
        </div>
      )}
      <form className="checkout-layout" onSubmit={checkout}>
        <div className="panel fields">
          <h2>
            <MapPin size={20} />
            {tr("Delivery address")}
          </h2>
          {s.addresses.length > 0 && (
            <label>
              {tr("Choose an address")}
              <select
                value={addressId}
                onChange={(e) => setAddressId(e.target.value)}
              >
                {s.addresses.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} · {a.line}
                  </option>
                ))}
                <option value="new">{tr("Enter a new address")}</option>
              </select>
            </label>
          )}
          {addressId === "new" ? (
            <>
              <AddressFields value={{ name: s.user.name }} pin={s.pin} />
              <label className="check">
                <input type="checkbox" name="save" defaultChecked />
                {tr("Save this address")}
              </label>
            </>
          ) : (
            <p>{s.addresses.find((a) => a.id === addressId)?.line}</p>
          )}
          <h2>
            <Clock3 size={20} />
            {tr("Delivery slot")}
          </h2>
          <div className="two-col">
            <label>
              {tr("Delivery date")}
              <select name="date">
                {dates.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              {tr("Time window")}
              <select name="slot">
                {slots.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="two-col">
            <label>
              {tr("Delivery instructions (optional)")}
              <input
                name="notes"
                maxLength="240"
                placeholder="e.g. Leave at door, call on arrival"
              />
            </label>
            <label>
              {tr("If an item is out of stock")}
              <select name="substitution" defaultValue="Substitute similar">
                <option value="Substitute similar">Substitute similar item</option>
                <option value="Refund item">Refund unavailable item</option>
              </select>
            </label>
          </div>
          <h2>
            <CreditCard size={20} />
            {tr("Payment method")}
          </h2>
          <label className="check pay-option">
            <input type="radio" name="method" value="COD" defaultChecked />
            {tr("Cash on delivery")}
          </label>
          <label className="check pay-option">
            <input
              type="radio"
              name="method"
              value="Razorpay"
              disabled={!s.onlinePay}
            />
            {demo ? "Simulated online payment" : tr("Razorpay test checkout")}
            {!s.onlinePay && <small>{tr("Unconfigured")}</small>}
          </label>
        </div>
        <Bill summary={summary}>
          <ErrorLine text={err} />
          <button disabled={busy} className="btn full">
            {busy ? "Placing your order…" : t("Place order")}
            <ArrowRight size={16} />
          </button>
        </Bill>
      </form>
      {payment.dialog}
    </main>
  );
}
export function OrderView({ confirm = false }) {
  const payment = usePayment();
  const { id } = useParams(),
    s = useShop();
  const o = s.orders.find((x) => x.id === id);
  const [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  if (!s.user)
    return (
      <Empty
        title="Sign in to see your order"
        to={"/login?next=/orders/" + id}
        label={tr("Sign in")}
      />
    );
  if (!o)
    return (
      <Empty
        title="Order unavailable"
        to="/orders"
        label="View order history"
      />
    );
  const n = stages.indexOf(o.status);
  return (
    <main className="container page narrow">
      <Crumbs current={confirm ? "Order confirmation" : "Order tracking"} />
      {confirm && <CheckCircle2 className="success-icon" size={48} />}
      <h1>
        {confirm ? tr("Your order is confirmed.") : tr("Track your order")}
      </h1>
      <p>
        Order #{o.id.slice(0, 8).toUpperCase()} · {o.paymentStatus}
      </p>
      <div className="panel order-box">
        <h2>{o.status}</h2>
        <p>
          <Truck size={17} /> {o.date} · {o.slot}
        </p>
        {n >= 0 && (
          <div className="timeline">
            {stages.map((v, i) => (
              <div key={v} className={i <= n ? "done" : ""}>
                <span>{i <= n ? <Check size={13} /> : i + 1}</span>
                {v}
              </div>
            ))}
          </div>
        )}
        <p>
          <MapPin size={17} /> {o.address.name}, {o.address.line},{" "}
          {o.address.pin}
        </p>
        {(o.notes || o.substitution) && (
          <p className="order-prefs">
            {o.substitution && <span>Preference: {o.substitution}</span>}
            {o.notes && <span> · Note: “{o.notes}”</span>}
          </p>
        )}
        <div className="order-lines">
          {o.lines.map((l) => (
            <div key={l.id}>
              <img src={l.image} alt="" />
              <span>
                {l.name}
                <small>
                  {l.unit} × {l.qty}
                </small>
              </span>
              <b>{currency(l.price * l.qty)}</b>
            </div>
          ))}
        </div>
        <dl className="receipt">
          <div>
            <dt>{tr("Delivery")}</dt>
            <dd>{currency(o.delivery)}</dd>
          </div>
          <div>
            <dt>{tr("Discount")}</dt>
            <dd>{currency(o.discount)}</dd>
          </div>
          <div>
            <b>{tr("Total")}</b>
            <b>{currency(o.total)}</b>
          </div>
        </dl>
        <div className="actions">
          {o.status === "Awaiting payment" && (
            <button
              className="btn"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await payment.attempt(o);
                  await s.refresh();
                } catch (e) {
                  setErr(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Resume payment
            </button>
          )}
          {["Confirmed", "Awaiting payment"].includes(o.status) && (
            <button
              className="btn secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr("");
                try {
                  await api("/orders/" + o.id + "/cancel", "POST", {});
                  await s.refresh();
                  s.toast("Order cancelled and stock restored");
                } catch (e) {
                  setErr(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Cancel order
            </button>
          )}
          {demo && n >= 0 && n < stages.length - 1 && (
            <button
              className="btn secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErr("");
                try {
                  const next = await api(
                    "/orders/" + o.id + "/simulate",
                    "POST",
                    {},
                  );
                  await s.refresh();
                  s.toast("Order moved to " + next.status);
                } catch (e) {
                  setErr(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Simulate next stage
            </button>
          )}
        </div>
        <ErrorLine text={err} />
      </div>
      <Link className="btn secondary" to="/orders">
        {tr("Order history")}
        <ArrowRight size={16} />
      </Link>
      {payment.dialog}
    </main>
  );
}
export function Orders() {
  const s = useShop();
  if (!s.user)
    return (
      <Empty title="Your orders" to="/login?next=/orders" label={tr("Sign in")}>
        Sign in to see previous baskets and delivery updates.
      </Empty>
    );
  return (
    <main className="container page narrow">
      <Crumbs current={tr("Order history")} />
      <h1>{tr("Order history")}</h1>
      {!s.orders.length ? (
        <Empty title="Your first order starts here" />
      ) : (
        s.orders.map((o) => (
          <article className="panel history-card" key={o.id}>
            <span className="pill">{o.status}</span>
            <h3>Order #{o.id.slice(0, 8).toUpperCase()}</h3>
            <p>
              {new Date(o.createdAt).toLocaleDateString()} · {o.lines.length}{" "}
              products · {currency(o.total)}
            </p>
            <div className="actions">
              <Link className="btn secondary" to={"/orders/" + o.id}>
                {tr("Track order")}
                <ChevronRight size={15} />
              </Link>
              <button
                className="text-button"
                onClick={() => {
                  const items = [...s.cart.map((l) => ({ ...l }))];
                  let count = 0;
                  for (const line of o.lines) {
                    const p = s.products.find((p) => p.id === line.id);
                    if (!p?.stock) continue;
                    const old = items.find((x) => x.id === p.id);
                    const target = Math.min(
                      99,
                      p.stock,
                      (old?.qty || 0) + line.qty,
                    );
                    count += target - (old?.qty || 0);
                    if (old) old.qty = target;
                    else items.push({ id: p.id, qty: target });
                  }
                  s.persist("cart", items);
                  s.toast(count + " available items added");
                }}
              >
                <RefreshCw size={14} />
                {tr("Reorder")}
              </button>
            </div>
          </article>
        ))
      )}
    </main>
  );
}
