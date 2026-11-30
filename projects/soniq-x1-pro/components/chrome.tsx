"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Headphones,
  LockKeyhole,
  Mail,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "./store";
import { Logo, Stepper } from "./ui";
import {
  COUPON,
  finishName,
  money,
  PRICE,
  productImage,
  totals,
  validCoupon,
  ACCESSORIES,
  CURRENCIES,
  type Currency,
} from "@/lib/shop";
import { ExpressCheckoutModal, type WalletType } from "./express-checkout-modal";
const nav = [
  ["Overview", "overview"],
  ["Features", "features"],
  ["Specifications", "specifications"],
  ["Reviews", "reviews"],
];
export function Header() {
  const path = usePathname();
  const { cart, setDrawer, currency, setCurrency, accessories, theme, toggleTheme } = useStore();
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("overview");
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [menu]);
  useEffect(() => {
    if (path !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-5% 0px -65% 0px" },
    );
    nav.forEach(([, id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [path]);
  function link(id: string) {
    return (path === "/" ? "" : "/") + "#" + id;
  }
  return (
    <>
      <div className="announcement">
        <Truck size={14} aria-hidden="true" />
        <span>Free worldwide shipping</span>
        <i />
        <span>30-day money-back guarantee</span>
      </div>
      <header className="site-header">
        <div className="shell nav-inner">
          <Logo />
          <nav aria-label="Main navigation" className="desktop-nav">
            {nav.map(([name, id]) => (
              <a
                className={path === "/" && active === id ? "active" : ""}
                href={link(id)}
                key={id}
                onClick={() => setActive(id)}
              >
                {name}
              </a>
            ))}
            <Link
              href="/track-order"
              className={path === "/track-order" ? "active" : ""}
            >
              Track Order
            </Link>
          </nav>
          <div className="nav-actions">
            <div className="currency-wrap">
              <select
                aria-label="Select currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="currency-select"
              >
                {Object.entries(CURRENCIES).map(([code, c]) => (
                  <option key={code} value={code}>
                    {c.symbol} {code}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="theme-toggle-btn"
              aria-label={theme === "dark" ? "Switch to Day mode" : "Switch to Night mode"}
              title={theme === "dark" ? "Switch to Day mode" : "Switch to Night mode"}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              <span className="theme-toggle-label">{theme === "dark" ? "Day" : "Night"}</span>
            </button>
            <button
              className="cart-toggle"
              aria-label={"Open cart, " + totals(cart, "standard", accessories).count + " items"}
              onClick={() => {
                setMenu(false);
                setDrawer(true);
              }}
            >
              <ShoppingBag size={18} />
              <span>{totals(cart, "standard", accessories).count}</span>
            </button>
            <a href={link("shop")} className="btn primary nav-buy">
              Buy Now <ArrowUpRight size={15} />
            </a>
            <button
              className="menu-button"
              ref={toggle}
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="mobile-nav"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            {[...nav, ["Track Order", "track-order-link"], ["Buy Now", "shop"]].map(([name, id]) => (
              id === "track-order-link" ? (
                <Link href="/track-order" key={id} onClick={() => setMenu(false)}>
                  {name}
                  <ChevronRight size={16} />
                </Link>
              ) : (
                <a href={link(id)} key={id} onClick={() => setMenu(false)}>
                  {name}
                  <ChevronRight size={16} />
                </a>
              )
            ))}
            <button
              type="button"
              className="mobile-theme-row"
              onClick={() => {
                toggleTheme();
                setMenu(false);
              }}
            >
              <span>Appearance Mode</span>
              <span className="mobile-theme-pill">
                {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                {theme === "dark" ? "Switch to Day Mode" : "Switch to Night Mode"}
              </span>
            </button>
          </nav>
        )}
      </header>
    </>
  );
}
export function Coupon() {
  const { cart, coupon, toast } = useStore();
  const [input, setInput] = useState("");
  const inputId = useId();
  const [error, setError] = useState("");
  return cart.code ? (
    <div className="coupon-ok">
      <Check size={15} />
      {cart.code} · 10% off{" "}
      <button
        type="button"
        onClick={() => {
          coupon(false);
          setInput("");
          setError("");
        }}
      >
        Remove
      </button>
    </div>
  ) : (
    <details className="coupon">
      <summary>Add a discount code</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (validCoupon(input)) {
            coupon(true);
            setError("");
            toast("10% discount applied.");
          } else setError("This code is invalid. Try SONIQ10.");
        }}
      >
        <label className="sr-only" htmlFor={inputId}>
          Discount code
        </label>
        <div className="form-row">
          <input
            id={inputId}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError("");
            }}
            placeholder="Discount code"
            required
          />
          <button className="btn secondary" type="submit">
            Apply
          </button>
        </div>
        <small>
          {error || "Try " + COUPON + " for 10% off this demo order."}
        </small>
        <span role="status" className="sr-only">
          {error}
        </span>
      </form>
    </details>
  );
}
export function TotalRows({
  cart,
  delivery = "standard",
}: {
  cart: Parameters<typeof totals>[0];
  delivery?: Parameters<typeof totals>[1];
}) {
  const { currency, accessories } = useStore();
  const t = totals(cart, delivery, accessories);
  return (
    <div className="total-rows">
      <div>
        <span>Subtotal</span>
        <span>{money(t.subtotal, currency)}</span>
      </div>
      {accessories.length > 0 && (
        <div className="accessories-count-row">
          <span>Accessories ({accessories.length})</span>
          <span>Included</span>
        </div>
      )}
      {!!t.discount && (
        <div className="discount-row">
          <span>Discount · {cart.code}</span>
          <span>−{money(t.discount, currency)}</span>
        </div>
      )}
      <div>
        <span>Shipping</span>
        <span>{t.shipping ? money(t.shipping, currency) : "Free"}</span>
      </div>
      <div className="grand-total">
        <strong>Total</strong>
        <strong>
          <small>{currency}</small> {money(t.total, currency)}
        </strong>
      </div>
    </div>
  );
}
export function CartDrawer() {
  const { drawer, setDrawer, cart, ready, change, currency, accessories, toggleAccessory } = useStore();
  const [walletModal, setWalletModal] = useState<WalletType | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => {
    setDrawer(false);
  }, [path, setDrawer]);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (drawer) {
      el.showModal();
      const overflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = overflow;
        el.close();
      };
    }
    el.close();
  }, [drawer]);
  const count = totals(cart, "standard", accessories).count;
  return (
    <>
      <dialog
        ref={dialog}
        className="cart-dialog"
        aria-labelledby="cart-heading"
        onCancel={() => setDrawer(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setDrawer(false);
        }}
      >
        <div className="drawer-content">
          <div className="drawer-head">
            <h2 id="cart-heading">
              Your cart <small>({count})</small>
            </h2>
            <button
              className="icon-btn"
              aria-label="Close cart"
              onClick={() => setDrawer(false)}
              autoFocus
            >
              <X size={20} />
            </button>
          </div>
          {!ready ? (
            <p>Loading your cart…</p>
          ) : count === 0 ? (
            <div className="empty-state">
              <Headphones size={48} strokeWidth={1} />
              <h3>Your cart is empty.</h3>
              <p>Find your finish for the X1 Pro.</p>
              <Link
                href="/#shop"
                className="btn primary"
                onClick={() => setDrawer(false)}
              >
                Explore X1 Pro <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div className="drawer-items">
                {cart.items.map((item) => (
                  <article key={item.finish} className="cart-line">
                    <img
                      src={productImage(item.finish)}
                      width="92"
                      height="92"
                      alt={finishName(item.finish) + " headphones"}
                    />
                    <div>
                      <h3>SONIQ X1 Pro</h3>
                      <p>{finishName(item.finish)}</p>
                      <Stepper
                        label={finishName(item.finish)}
                        value={item.quantity}
                        onChange={(n) => change(item.finish, n)}
                      />
                    </div>
                    <div className="item-end">
                      <b>{money(item.quantity * PRICE, currency)}</b>
                      <button
                        aria-label={"Remove " + finishName(item.finish)}
                        onClick={() => change(item.finish, 0)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Studio Accessories Add-on */}
              <div className="drawer-accessories-section">
                <span className="drawer-acc-heading">Complete Your Studio Setup</span>
                <div className="drawer-acc-grid">
                  {ACCESSORIES.map((acc) => {
                    const isSelected = accessories.includes(acc.id);
                    return (
                      <div key={acc.id} className={`drawer-acc-card ${isSelected ? "selected" : ""}`}>
                        <div className="drawer-acc-body">
                          <div className="drawer-acc-badge">{acc.badge}</div>
                          <strong>{acc.name}</strong>
                          <span>{money(acc.price, currency)}</span>
                        </div>
                        <button
                          type="button"
                          className={`btn-acc-toggle ${isSelected ? "added" : ""}`}
                          onClick={() => toggleAccessory(acc.id)}
                        >
                          {isSelected ? "Added ✓" : "+ Add"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="drawer-bottom">
                <Coupon />
                <TotalRows cart={cart} />
                <Link
                  className="btn primary wide"
                  href="/checkout/"
                  onClick={() => setDrawer(false)}
                >
                  Continue to checkout <ArrowRight size={17} />
                </Link>

                <div className="express-checkout-divider">
                  <span>OR INSTANT 1-CLICK CHECKOUT</span>
                </div>
                <div className="express-buttons-row">
                  <button
                    type="button"
                    className="express-wallet-btn apple"
                    onClick={() => setWalletModal("apple")}
                    aria-label="Pay with Apple Pay"
                  >
                     Pay
                  </button>
                  <button
                    type="button"
                    className="express-wallet-btn google"
                    onClick={() => setWalletModal("google")}
                    aria-label="Pay with Google Pay"
                  >
                    G Pay
                  </button>
                  <button
                    type="button"
                    className="express-wallet-btn shop"
                    onClick={() => setWalletModal("shop")}
                    aria-label="Pay with Shop Pay"
                  >
                    shop Pay
                  </button>
                </div>

                <div className="quiet-note">
                  <LockKeyhole size={13} /> Simulated checkout · No payment
                  details required
                </div>
              </div>
            </>
          )}
        </div>
      </dialog>

      {walletModal && (
        <ExpressCheckoutModal
          wallet={walletModal}
          onClose={() => setWalletModal(null)}
        />
      )}
    </>
  );
}
export function Footer() {
  const { theme, toggleTheme } = useStore();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  useEffect(() => {
    try {
      setSubscribed(localStorage.getItem("soniq.newsletter.v1") === "joined");
    } catch {}
  }, []);
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>Hear Everything. Feel Nothing Else.</p>
            <div className="social-links">
              <a
                href="https://twitter.com/intent/tweet?text=Discover%20the%20SONIQ%20X1%20Pro%20headphone%20concept"
                target="_blank"
                rel="noreferrer"
              >
                Share on X <ArrowUpRight size={12} />
              </a>
              <a
                href={
                  "https://www.reddit.com/submit?url=" +
                  encodeURIComponent(
                    process.env.NEXT_PUBLIC_SITE_URL ||
                      "https://soniq-x1-listening-studio.moistaster32.chatgpt.site",
                  )
                }
                target="_blank"
                rel="noreferrer"
              >
                Reddit <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
          <div className="footer-menu">
            <h3>Customer care</h3>
            <Link href="/information/support/">Customer support</Link>
            <Link href="/information/shipping/">Shipping & returns</Link>
            <Link href="/track-order">Track your order</Link>
            <a href="/#faq">FAQs</a>
          </div>
          <div className="newsletter">
            <h3>SONIQ newsletter</h3>
            <p>Preview the product-news signup.</p>
            {subscribed ? (
              <p className="subscribed">
                <Check size={16} /> Demo subscription saved on this device.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  try {
                    localStorage.setItem("soniq.newsletter.v1", "joined");
                  } catch {}
                  setEmail("");
                  setSubscribed(true);
                  setStatus("Demo subscription confirmed.");
                }}
              >
                <Mail size={15} />
                <label className="sr-only" htmlFor="news-email">
                  Email address
                </label>
                <input
                  id="news-email"
                  type="email"
                  placeholder="Your email address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" aria-label="Subscribe to demo newsletter">
                  <ArrowRight size={18} />
                </button>
              </form>
            )}
            <span className="sr-only" role="status">
              {status}
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © SONIQ · Portfolio concept. Products, reviews and policies are
            fictional.
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={toggleTheme}
              className="footer-theme-toggle"
              aria-label={theme === "dark" ? "Switch to Day mode" : "Switch to Night mode"}
            >
              {theme === "dark" ? <Sun size={13} /> : <Moon size={13} />}
              <span>{theme === "dark" ? "Day Mode" : "Night Mode"}</span>
            </button>
            <a href="http://localhost:3001" target="_blank" rel="noreferrer" style={{ color: "var(--accent-light, #a5b4fc)" }}>
              Admin Console (:3001) ↗
            </a>
            <Link href="/information/privacy/">Privacy policy</Link>
            <Link href="/information/terms/">Terms & conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
