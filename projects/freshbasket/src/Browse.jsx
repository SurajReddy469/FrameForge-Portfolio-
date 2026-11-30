import { tr } from "./locale";
import React, { useEffect, useState } from "react";
import {
  Link,
  useParams,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  SlidersHorizontal,
  Heart,
  Star,
  ChevronRight,
  Search,
  MapPin,
  Leaf,
} from "lucide-react";
import { useShop } from "./state";
import {
  Crumbs,
  Empty,
  ProductGrid,
  Stepper,
  SectionHead,
  ErrorLine,
  useText,
} from "./ui";
import { currency, searchProducts, pins } from "../shared/commerce";
import { api } from "./api";
export function CategoriesPage() {
  const s = useShop(),
    { t, name } = useText();
  return (
    <main className="container page">
      <Crumbs current="Categories" />
      <h1>{t("Shop by Category")}</h1>
      <div className="category-page">
        {s.categories.map((c) => (
          <Link
            className={"cat-card tint-" + c.id}
            key={c.id}
            to={"/category/" + c.id}
          >
            <div>
              <img src={c.image} alt="" />
            </div>
            <b>{name(c)}</b>
          </Link>
        ))}
      </div>
    </main>
  );
}
export function Browse() {
  const s = useShop(),
    { id } = useParams(),
    [params, setParams] = useSearchParams(),
    { t, name } = useText();
  const wish = useLocation().pathname === "/wishlist";
  const [mobileFilters, setMobileFilters] = useState(false);
  const opts = Object.fromEntries(params);
  const cat = id || opts.category;
  const category = s.categories.find((c) => c.id === cat);
  const title = wish
    ? t("Wishlist")
    : opts.q
      ? "Results for “" + opts.q + "”"
      : category
        ? name(category)
        : opts.sort === "deal"
          ? t("Today’s Best Deals")
          : t("Browse the market");
  const filtered = searchProducts(
    s.products
      .filter((p) => !wish || s.wishlist.includes(p.id))
      .map((p) => ({
        ...p,
        description:
          p.description + " " + Object.values(p.names || {}).join(" "),
      })),
    { ...opts, category: cat },
  );
  const set = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true });
  };
  return (
    <main className="container page">
      <Crumbs current={title} />
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p>
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
        </div>
        <button
          className="btn secondary filter-mobile"
          onClick={() => setMobileFilters(!mobileFilters)}
        >
          <SlidersHorizontal size={16} />
          {tr("Filters")}
        </button>
        <label className="sort">
          {tr("Sort by")}
          <select
            aria-label="Sort products"
            value={opts.sort || ""}
            onChange={(e) => set("sort", e.target.value)}
          >
            <option value="">{tr("Featured")}</option>
            <option value="low">{tr("Price: low to high")}</option>
            <option value="high">{tr("Price: high to low")}</option>
            <option value="rated">{tr("Top rated")}</option>
            <option value="deal">{tr("Best discount")}</option>
          </select>
        </label>
      </div>
      <div className="browse-layout">
        <aside className={"filter " + (mobileFilters ? "shown" : "")}>
          <h3>
            <SlidersHorizontal size={17} />
            {tr("Filters")}
          </h3>
          <h4>{tr("Category")}</h4>
          <Link
            to={wish ? "/wishlist" : "/shop"}
            className={!cat ? "chosen" : ""}
          >
            {tr("All products")}
          </Link>
          {s.categories.map((c) => (
            <Link
              to={wish ? "/wishlist?category=" + c.id : "/category/" + c.id}
              className={cat === c.id ? "chosen" : ""}
              key={c.id}
            >
              {name(c)}
            </Link>
          ))}
          <label>
            {tr("Maximum price")}
            <span>{opts.max ? currency(opts.max) : "Any"}</span>
            <input
              type="range"
              min="20"
              max="500"
              step="10"
              value={opts.max || 500}
              onChange={(e) => set("max", e.target.value)}
            />
          </label>
          <label>
            {tr("Customer rating")}
            <select
              value={opts.rating || ""}
              onChange={(e) => set("rating", e.target.value)}
            >
              <option value="">{tr("All ratings")}</option>
              <option value="4">4 stars & up</option>
              <option value="4.5">4.5 stars & up</option>
            </select>
          </label>
          <button className="text-button" onClick={() => setParams({})}>
            {tr("Clear filters")}
          </button>
        </aside>
        <div>
          {filtered.length ? (
            <ProductGrid products={filtered} />
          ) : (
            <Empty
              icon={wish ? Heart : Search}
              title={
                wish && !s.wishlist.length
                  ? "Your wishlist is waiting"
                  : "No products found"
              }
            >
              {wish
                ? "Tap the heart on a product to save it here."
                : "Try a different search or clear your filters."}
            </Empty>
          )}
        </div>
      </div>
    </main>
  );
}
export function Product() {
  const s = useShop(),
    { id } = useParams(),
    nav = useNavigate(),
    { name } = useText();
  const p = s.products.find((p) => p.id === id),
    [err, setErr] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (p) s.track(p.id);
    setErr("");
  }, [id]);
  if (!p) return <Empty title="Product unavailable" />;
  const cat = s.categories.find((c) => c.id === p.category),
    reviews = s.reviews.filter((r) => r.productId === id);
  return (
    <main className="container page">
      <Crumbs current={p.name} />
      <div className="detail">
        <div className="detail-photo">
          <img src={p.image} alt={p.name} />
          <span className="discount">
            {Math.round(100 * (1 - p.price / p.mrp))}% OFF
          </span>
        </div>
        <div className="detail-copy">
          <Link className="eyebrow" to={"/category/" + p.category}>
            <Leaf size={13} />
            {cat && name(cat)}
          </Link>
          <h1>{name(p)}</h1>
          <span className="rating">
            <Star size={14} fill="currentColor" />
            {p.rating} · {p.reviewCount} catalogue ratings
          </span>
          <p>{p.description}</p>
          <div className="pack">
            <small>{tr("Pack size")}</small>
            <b>{p.unit}</b>
          </div>
          <div className="detail-price">
            {currency(p.price)} <del>{currency(p.mrp)}</del>
          </div>
          <small>
            Inclusive of all taxes ·{" "}
            {p.stock ? p.stock + " packs available" : "Sold out"}
          </small>
          <div className="detail-actions">
            <Stepper p={p} large />
            <button className="btn secondary" onClick={() => s.wish(id)}>
              <Heart
                size={17}
                fill={s.wishlist.includes(id) ? "currentColor" : "none"}
              />
              {s.wishlist.includes(id) ? "Saved" : "Save"}
            </button>
          </div>
          <button
            className="delivery-note"
            onClick={() => s.setModal("location")}
          >
            <MapPin size={17} /> Delivering to {pins[s.pin]} · {s.pin}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      <section className="home-section">
        <SectionHead title={tr("Ratings & reviews")} />
        {reviews.length ? (
          reviews.map((r) => (
            <div className="review" key={r.id}>
              <b>
                {r.name} · {r.rating} ★
              </b>
              <p>{r.text}</p>
            </div>
          ))
        ) : (
          <p>{tr("No published written reviews yet.")}</p>
        )}
        <form
          className="inline-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!s.user)
              return nav("/login?next=" + encodeURIComponent("/product/" + id));
            const f = e.currentTarget,
              b = Object.fromEntries(new FormData(f));
            setBusy(true);
            try {
              await api("/reviews", "POST", {
                productId: id,
                rating: +b.rating,
                text: b.text,
              });
              s.toast("Review submitted for moderation.");
              f.reset();
            } catch (e) {
              setErr(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            {tr("Your rating")}
            <select name="rating">
              {[5, 4, 3, 2, 1].map((v) => (
                <option key={v} value={v}>
                  {v} stars
                </option>
              ))}
            </select>
          </label>
          <label>
            {tr("Your review")}
            <input
              required
              name="text"
              minLength="5"
              maxLength="800"
              placeholder="How was this product?"
            />
          </label>
          <button className="btn" disabled={busy}>
            {tr("Submit review")}
          </button>
        </form>
        <ErrorLine text={err} />
      </section>
      <section className="home-section">
        <SectionHead title={tr("You might also like")} />
        <ProductGrid
          products={s.products
            .filter((x) => x.category === p.category && x.id !== id)
            .slice(0, 4)}
        />
      </section>
    </main>
  );
}
