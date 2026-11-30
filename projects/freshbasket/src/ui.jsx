import { tr } from "./locale";
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingBasket,
  Leaf,
  MapPin,
  ChevronDown,
  Search,
  Heart,
  UserRound,
  ShoppingCart,
  Truck,
  LayoutGrid,
  Tag,
  BookOpen,
  CalendarDays,
  Sparkles,
  Globe2,
  ChevronRight,
  ArrowRight,
  Plus,
  Minus,
  X,
  Star,
  Home,
  Check,
  History,
} from "lucide-react";
import { useShop } from "./state";
import { pins, currency } from "../shared/commerce";
import { api, demo, read, save } from "./api";
const labels = {
  "Shop by Category": ["श्रेणी से खरीदें", "వర్గం వారీగా కొనండి"],
  "Today’s Best Deals": ["आज के बेहतरीन ऑफ़र", "నేటి ఉత్తమ ఆఫర్లు"],
  "All Categories": ["सभी श्रेणियाँ", "అన్ని వర్గాలు"],
  "Best Deals": ["बेहतरीन ऑफ़र", "ఉత్తమ ఆఫర్లు"],
  Recipes: ["व्यंजन", "వంటకాలు"],
  "Weekly Baskets": ["साप्ताहिक बास्केट", "వారపు బాస్కెట్లు"],
  "Smart Shopping": ["स्मार्ट शॉपिंग", "స్మార్ట్ షాపింగ్"],
  "My Cart": ["मेरा कार्ट", "నా కార్ట్"],
  Login: ["लॉग इन", "లాగిన్"],
  Account: ["खाता", "ఖాతా"],
  "Deliver to": ["डिलीवरी स्थान", "డెలివరీ స్థలం"],
  "View all": ["सभी देखें", "అన్నీ చూడండి"],
  "Shop Now": ["अभी खरीदें", "ఇప్పుడే కొనండి"],
  "Explore Categories": ["श्रेणियाँ देखें", "వర్గాలు చూడండి"],
  Add: ["जोड़ें", "జోడించు"],
  Wishlist: ["पसंदीदा", "ఇష్టమైనవి"],
  "My Basket": ["मेरा बास्केट", "నా బాస్కెట్"],
  Checkout: ["चेकआउट", "చెక్అవుట్"],
  "Continue to checkout": ["चेकआउट पर जाएँ", "చెక్అవుట్‌కు కొనసాగండి"],
  "Search for fruits, vegetables, and more…": [
    "फल, सब्ज़ियाँ और किराना खोजें…",
    "పండ్లు, కూరగాయలు వెతకండి…",
  ],
  "Browse the market": ["बाज़ार देखें", "మార్కెట్ చూడండి"],
  "Trending Products": ["लोकप्रिय उत्पाद", "ప్రసిద్ధ ఉత్పత్తులు"],
  "Seasonal Favourites": ["मौसमी पसंद", "సీజనల్ ఎంపికలు"],
  "Picked for You": ["आपके लिए चुने गए", "మీ కోసం ఎంపికలు"],
  Home: ["होम", "హోమ్"],
  Shop: ["खरीदें", "షాప్"],
  Cart: ["कार्ट", "కార్ట్"],
  "Sign in": ["लॉग इन", "లాగిన్"],
  "Place order": ["ऑर्डर करें", "ఆర్డర్ చేయండి"],
};
export function useText() {
  const { language } = useShop();
  const lang = language === "हिन्दी" ? "hi" : language === "తెలుగు" ? "te" : "en";
  return {
    lang,
    t: (s) => labels[s]?.[lang === "hi" ? 0 : lang === "te" ? 1 : 2] || tr(s),
    name: (p) => p?.names?.[lang] || p?.name,
  };
}
export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="FreshBasket home">
      <span className="logomark">
        <ShoppingBasket size={31} strokeWidth={2.3} />
        <Leaf size={13} className="logo-leaf" fill="currentColor" />
      </span>
      <span>
        Fresh<span>Basket</span>
      </span>
    </Link>
  );
}
export function Header() {
  const s = useShop(),
    { t, name } = useText(),
    nav = useNavigate(),
    loc = useLocation();
  const [q, setQ] = useState(""),
    [focus, setFocus] = useState(false),
    [menu, setMenu] = useState(""),
    [recent, setRecent] = useState(() => read("recent-searches", []));
  const ref = useRef();
  const rememberSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 5);
    setRecent(next);
    save("recent-searches", next);
  };
  useEffect(() => {
    setMenu("");
    setFocus(false);
    setQ(new URLSearchParams(loc.search).get("q") || "");
  }, [loc.pathname, loc.search]);
  useEffect(() => {
    const hide = (e) => {
      if (!ref.current?.contains(e.target)) {
        setMenu("");
        setFocus(false);
      }
    };
    const escape = (e) => {
      if (e.key === "Escape") {
        setMenu("");
        setFocus(false);
      }
    };
    document.addEventListener("pointerdown", hide);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const suggestions = s.products
    .filter((p) =>
      [p.name, ...Object.values(p.names || {})].some((n) =>
        n.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    )
    .slice(0, 5);
  const count = s.cart.reduce((a, b) => a + b.qty, 0);
  return (
    <>
      <div className="announcement">
        <Truck size={15} />
        <span>{s.banner || "Free delivery on orders above ₹499"}</span>
        <i />{" "}
        <span>
          Use code <b>FRESH10</b> for 10% off
        </span>
      </div>
      <header ref={ref}>
        <div className="container head">
          <Logo />
          <button
            className="location-btn"
            onClick={() => s.setModal("location")}
          >
            <MapPin size={20} />
            <span>
              <small>{t("Deliver to")}</small>
              <b>
                {pins[s.pin]} <ChevronDown size={12} />
              </b>
            </span>
          </button>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              rememberSearch(q);
              nav("/shop?q=" + encodeURIComponent(q.trim()));
              setFocus(false);
            }}
          >
            <Search size={19} />
            <input
              aria-label="Search groceries"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus(true)}
              placeholder={t("Search for fruits, vegetables, and more…")}
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ("")}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
            {focus && !q.trim() && recent.length > 0 && (
              <div className="suggest">
                <small>RECENT SEARCHES</small>
                <div className="suggest-chips">
                  {recent.map((r) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => {
                        setQ(r);
                        nav("/shop?q=" + encodeURIComponent(r));
                        setFocus(false);
                      }}
                    >
                      <History size={13} />
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {focus && q.trim() && (
              <div className="suggest">
                <small>PRODUCTS</small>
                {suggestions.map((p) => (
                  <Link
                    key={p.id}
                    to={"/product/" + p.id}
                    onClick={() => rememberSearch(name(p))}
                  >
                    <img src={p.image} alt="" />
                    <span>
                      {name(p)}
                      <small>{p.unit}</small>
                    </span>
                    <b>{currency(p.price)}</b>
                  </Link>
                ))}
                <button type="submit">
                  See results for “{q}” <ArrowRight size={15} />
                </button>
              </div>
            )}
          </form>
          <div className="head-actions">
            <Link className="account-link" to={s.user ? "/profile" : "/login"}>
              <UserRound size={19} />
              <span>{t(s.user ? "Account" : "Login")}</span>
            </Link>
            <Link className="heart-link" to="/wishlist" aria-label="Wishlist">
              <Heart size={21} />
              {s.wishlist.length > 0 && <em>{s.wishlist.length}</em>}
            </Link>
            <Link className="cart-btn" to="/cart">
              <ShoppingCart size={17} />
              <span>{t("My Cart")}</span>
              <b>{count}</b>
            </Link>
          </div>
        </div>
        <div className="navborder">
          <nav className="container navrow">
            <div className="dropdown-wrap">
              <button
                className="category-trigger"
                onClick={() => setMenu(menu === "cats" ? "" : "cats")}
                aria-expanded={menu === "cats"}
              >
                <LayoutGrid size={16} />
                {t("All Categories")}
                <ChevronDown size={13} />
              </button>
              {menu === "cats" && (
                <div className="dropdown cats">
                  <Link to="/shop">
                    {tr("All products")}
                    <ArrowRight size={15} />
                  </Link>
                  {s.categories.map((c) => (
                    <Link key={c.id} to={"/category/" + c.id}>
                      {name(c)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <i />
            <Link to="/shop?sort=deal" className="deals-link">
              <Tag size={15} />
              {t("Best Deals")}
            </Link>
            <Link to="/recipes">
              <BookOpen size={15} />
              {t("Recipes")}
            </Link>
            <Link to="/subscriptions">
              <CalendarDays size={15} />
              {t("Weekly Baskets")}
            </Link>
            <Link to="/smart">
              <Sparkles size={15} />
              {t("Smart Shopping")}
            </Link>
            <div className="language dropdown-wrap">
              <button onClick={() => setMenu(menu === "lang" ? "" : "lang")}>
                <Globe2 size={15} />
                {s.language}
                <ChevronDown size={12} />
              </button>
              {menu === "lang" && (
                <div className="dropdown">
                  {["English", "हिन्दी", "తెలుగు"].map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        s.setLanguage(l);
                        setMenu("");
                      }}
                    >
                      {l}
                      {l === s.language && <Check size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>
      </header>
      <nav className="mobilebar">
        {[
          [Home, "Home", "/"],
          [LayoutGrid, "Shop", "/shop"],
          [Heart, "Wishlist", "/wishlist"],
          [ShoppingCart, "Cart", "/cart"],
          [UserRound, "Account", s.user ? "/profile" : "/login"],
        ].map(([Icon, label, url]) => (
          <Link
            className={loc.pathname === url ? "active" : ""}
            key={label}
            to={url}
          >
            <Icon size={20} />
            {t(label)}
          </Link>
        ))}
      </nav>
    </>
  );
}
export function Modal({ title, children, onClose }) {
  const ref = useRef();
  useEffect(() => {
    const prev = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const els = [
          ...ref.current.querySelectorAll(
            'a[href],button:not([disabled]),input,textarea,select,[tabindex="0"]',
          ),
        ];
        if (!els.length) return;
        if (
          e.shiftKey &&
          (document.activeElement === els[0] ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          els.at(-1).focus();
        } else if (!e.shiftKey && document.activeElement === els.at(-1)) {
          e.preventDefault();
          els[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
      prev?.focus();
    };
  }, []);
  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        ref={ref}
        tabIndex="-1"
      >
        <button className="close" onClick={onClose} aria-label="Close dialog">
          <X size={21} />
        </button>
        <h2>{title}</h2>
        {children}
      </section>
    </div>
  );
}
export function LocationModal() {
  const { setModal, pin, setPin, toast } = useShop();
  const [value, setValue] = useState(pin),
    [err, setErr] = useState("");
  return (
    <Modal title={tr("Your delivery location")} onClose={() => setModal(null)}>
      <p>
        {tr(
          "Enter your six-digit PIN to check delivery in your neighbourhood.",
        )}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!pins[value])
            return setErr(
              "We haven’t reached this PIN yet. Try a listed neighbourhood.",
            );
          setPin(value);
          setModal(null);
          toast("Delivery location set to " + pins[value]);
        }}
      >
        <label>
          {tr("Delivery PIN code")}
          <input
            required
            pattern="[0-9]{6}"
            inputMode="numeric"
            maxLength="6"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setErr("");
            }}
          />
        </label>
        <ErrorLine text={err} />
        <button className="btn">
          {tr("Use this location")}
          <ArrowRight size={16} />
        </button>
      </form>
      <div className="chips">
        {Object.entries(pins).map(([v, l]) => (
          <button
            onClick={() => {
              setValue(v);
              setErr("");
            }}
            key={v}
          >
            {l}
          </button>
        ))}
      </div>
    </Modal>
  );
}
export function ErrorLine({ text }) {
  return text ? (
    <p className="error" role="alert">
      {text}
    </p>
  ) : null;
}
export function Empty({
  icon: Icon = ShoppingBasket,
  title,
  children,
  to = "/shop",
  label = "Browse groceries",
}) {
  return (
    <div className="empty">
      <span>
        <Icon size={32} />
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
      <Link className="btn" to={to}>
        {label}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export function Crumbs({ current }) {
  return (
    <div className="crumbs">
      <Link to="/">{tr("Home")}</Link>
      <ChevronRight size={13} />
      {current}
    </div>
  );
}
export function Stepper({ p, large = false }) {
  const s = useShop(),
    { t } = useText(),
    qty = s.cart.find((l) => l.id === p.id)?.qty || 0;
  return qty ? (
    <div className={"stepper " + (large ? "big" : "")}>
      <button
        onClick={() => s.quantity(p.id, qty - 1)}
        aria-label={"Remove one " + p.name}
      >
        <Minus size={14} />
      </button>
      <b>{qty}</b>
      <button
        disabled={qty >= Math.min(99, p.stock)}
        onClick={() => s.quantity(p.id, qty + 1)}
        aria-label={"Add one " + p.name}
      >
        <Plus size={14} />
      </button>
    </div>
  ) : (
    <button
      className={"add " + (large ? "big" : "")}
      disabled={!p.stock}
      onClick={() => s.addMany([p.id])}
    >
      {p.stock ? (
        <>
          <Plus size={15} />
          {large ? "Add to basket" : t("Add")}
        </>
      ) : (
        "Sold out"
      )}
    </button>
  );
}
export function ProductCard({ p }) {
  const s = useShop(),
    { name } = useText();
  const discount = Math.round(100 * (1 - p.price / p.mrp));
  return (
    <article className="product-card">
      <div className="photo">
        <Link to={"/product/" + p.id} aria-label={p.name}>
          <img src={p.image} alt={p.name} loading="lazy" />
        </Link>
        {discount > 0 && <span className="discount">{discount}% OFF</span>}
        <button
          className={
            "save-product " + (s.wishlist.includes(p.id) ? "selected" : "")
          }
          onClick={() => s.wish(p.id)}
          aria-label={"Save " + p.name}
          aria-pressed={s.wishlist.includes(p.id)}
        >
          <Heart
            size={16}
            fill={s.wishlist.includes(p.id) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <div className="product-copy">
        <div className="product-meta">
          <span className="rating">
            <Star size={12} fill="currentColor" />
            {p.rating}
          </span>
          <span>({p.reviewCount || 0})</span>
        </div>
        <Link to={"/product/" + p.id} className="pname">
          {name(p)}
        </Link>
        <span className="unit">{p.unit}</span>
        <div className="pfoot">
          <div>
            <b>{currency(p.price)}</b> <del>{currency(p.mrp)}</del>
          </div>
          <Stepper p={p} />
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
export function SectionHead({ title, to, children, icon: Icon, extra }) {
  const { t } = useText();
  return (
    <div className="section-head">
      <div className="section-heading">
        {Icon && <Icon size={24} />}
        <h2>{t(title)}</h2>
        {children}
      </div>
      <div className="section-tools">
        {extra}
        {to && (
          <Link className="view-all" to={to}>
            {t("View all")} <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
export function Newsletter() {
  const [result, setResult] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="newsletter"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        setBusy(true);
        try {
          await api("/newsletter", "POST", {
            email: new FormData(f).get("email"),
          });
          setResult("Thanks for subscribing.");
          f.reset();
        } catch (e) {
          setResult(e.message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label htmlFor="subscribe-email">The FreshBasket newsletter</label>
      <p>Seasonal picks, recipes and offers in your inbox.</p>
      <div>
        <input
          required
          type="email"
          id="subscribe-email"
          name="email"
          placeholder="Your email address"
        />
        <button disabled={busy} aria-label="Subscribe to newsletter">
          <ArrowRight size={19} />
        </button>
      </div>
      <small role="status">{result}</small>
    </form>
  );
}
export function Footer() {
  const s = useShop();
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>Freshness Delivered to Your Doorstep.</p>
        </div>
        <div>
          <h4>FreshBasket</h4>
          <Link to="/about">{tr("About us")}</Link>
          <Link to="/contact">{tr("Contact us")}</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/admin">Store dashboard</Link>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/shop">{tr("Shop groceries")}</Link>
          <Link to="/recipes">{tr("Recipe explorer")}</Link>
          <Link to="/subscriptions">{tr("Weekly baskets")}</Link>
          <Link to="/smart">Shopping assistant</Link>
        </div>
        <Newsletter />
      </div>
      <div className="container footnote">
        <span>
          © {new Date().getFullYear()} FreshBasket
          {demo ? " · Demo storefront" : ""}
        </span>
        <div>
          <Link to="/privacy">{tr("Privacy policy")}</Link>
          <Link to="/terms">{tr("Terms & conditions")}</Link>
        </div>
      </div>
    </footer>
  );
}
