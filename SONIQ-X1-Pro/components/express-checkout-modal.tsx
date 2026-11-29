"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Lock, ShieldCheck, X } from "lucide-react";
import { useStore } from "./store";
import {
  finishName,
  money,
  PRICE,
  productImage,
  totals,
  type Currency,
  type Delivery,
  type Receipt,
} from "@/lib/shop";
import { createDemoOrder } from "@/lib/operations";

export type WalletType = "apple" | "google" | "shop";

interface ExpressModalProps {
  wallet: WalletType | null;
  onClose: () => void;
}

export function ExpressCheckoutModal({ wallet, onClose }: ExpressModalProps) {
  const router = useRouter();
  const { cart, accessories, currency, complete, toast } = useStore();
  const [delivery, setDelivery] = useState<Delivery>("standard");
  const [busy, setBusy] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  if (!wallet) return null;

  const t = totals(cart, delivery, accessories);

  const handlePay = async () => {
    setBusy(true);
    setError("");
    try {
      const order = await createDemoOrder({
        customer: "Alex Morgan",
        items: cart.items,
        code: cart.code,
        delivery,
        accessories,
        currency,
      });
      setAuthorized(true);
      window.setTimeout(() => {
        complete(order as Receipt);
        onClose();
        toast("Demo order recorded in SONIQ Ops.");
        router.push("/order-confirmation");
      }, 450);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The demo order could not be created.");
      setBusy(false);
    }
  };

  const walletBrand = {
    apple: { name: "Apple Pay", badge: " Pay", color: "#000000" },
    google: { name: "Google Pay", badge: "G Pay", color: "#1f1f1f" },
    shop: { name: "Shop Pay", badge: "shop Pay", color: "#5a31f4" },
  }[wallet];

  return (
    <div
      className="express-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="express-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="express-title">
        <div className="express-sheet-head">
          <div className="wallet-badge-pill" style={{ background: walletBrand.color }}>
            <strong>{walletBrand.badge}</strong>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            disabled={busy}
            aria-label="Close express checkout"
          >
            <X size={18} />
          </button>
        </div>

        <div className="express-sheet-body">
          <h3 id="express-title">Express demo checkout</h3>
          <p className="express-sub">Sample wallet flow · no payment is collected</p>

          <div className="express-account-card">
            <div className="account-avatar">AM</div>
            <div className="account-details">
              <strong>Alex Morgan</strong>
              <span>alex.morgan@icloud.com</span>
              <span className="card-hint">Default Card ···· 4242 (Visa)</span>
            </div>
            <ShieldCheck size={18} className="shield-icon" />
          </div>

          <div className="express-shipping-summary">
            <span className="section-mini-label">Sample destination</span>
            <p>Shipping details are not saved in this demo order.</p>
          </div>

          <div className="express-items-preview">
            {cart.items.map((i) => (
              <div key={i.finish} className="express-item-row">
                <img src={productImage(i.finish)} width={38} height={38} alt="" />
                <div>
                  <b>SONIQ X1 Pro</b>
                  <small>{finishName(i.finish)} × {i.quantity}</small>
                </div>
                <span>{money(i.quantity * PRICE, currency)}</span>
              </div>
            ))}
          </div>

          <div className="express-delivery-options">
            <label className={`delivery-chip ${delivery === "standard" ? "active" : ""}`}>
              <input
                type="radio"
                name="express-deliv"
                checked={delivery === "standard"}
                onChange={() => setDelivery("standard")}
              />
              <span>Standard (Free · 2-3 Days)</span>
            </label>
            <label className={`delivery-chip ${delivery === "express" ? "active" : ""}`}>
              <input
                type="radio"
                name="express-deliv"
                checked={delivery === "express"}
                onChange={() => setDelivery("express")}
              />
              <span>DHL Express (+{money(1500, currency)} · 24h Dispatch)</span>
            </label>
          </div>

          <div className="express-total-due">
            <span>Demo order total:</span>
            <strong>{money(t.total, currency)}</strong>
          </div>

          <button
            className={`btn primary express-pay-btn ${busy ? "busy" : ""} ${authorized ? "authorized" : ""}`}
            onClick={handlePay}
            disabled={busy || authorized}
          >
            {busy ? (
              <>
                <LoaderCircle className="spin" size={17} />
                <span>Recording demo order…</span>
              </>
            ) : authorized ? (
              <>
                <Check size={18} />
                <span>Demo Order Recorded</span>
              </>
            ) : (
              <>
                <Lock size={15} />
                <span>Place demo order · {money(t.total, currency)}</span>
              </>
            )}
          </button>
          {error && <p role="alert" className="error">{error}</p>}
        </div>
      </div>
    </div>
  );
}
