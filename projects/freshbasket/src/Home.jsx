import { tr } from "./locale";
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Sprout,
  Truck,
  ShieldCheck,
  Flame,
  Clock3,
  CalendarDays,
} from "lucide-react";
import { motion } from "framer-motion";
import { useShop } from "./state";
import { ProductGrid, SectionHead, useText } from "./ui";
import { recommended, dailyDeals } from "../shared/commerce";
const slides = [
  [
    "THE FRESH EDIT",
    "Farm fresh,",
    "right to your door.",
    "Handpicked fruits, crisp vegetables, and everyday essentials.",
    "/shop",
  ],
  [
    "SEASONAL PICKS",
    "In season,",
    "full of flavour.",
    "Discover bright fruit and tender greens for your next meal.",
    "/category/fruits",
  ],
  [
    "THE WEEKLY BASKET",
    "A fresh start,",
    "every single week.",
    "Choose a weekly box of seasonal favourites for your kitchen.",
    "/subscriptions",
  ],
];
function Stamp() {
  return (
    <div className="stamp" aria-label="Farm fresh, handpicked">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path
            id="seal-text"
            d="M50 50 m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"
          />
        </defs>
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth=".8"
          strokeDasharray="2 2"
        />
        <text>
          <textPath href="#seal-text" textLength="225">
            FARM FRESH • HANDPICKED •{" "}
          </textPath>
        </text>
      </svg>
      <Sprout size={33} strokeWidth={1.6} />
    </div>
  );
}
function Hero() {
  const [idx, setIdx] = useState(0),
    { t, lang } = useText();
  const [kicker, lead, accent, desc, to] = slides[idx];
  const local =
    idx === 0 && lang !== "en"
      ? lang === "hi"
        ? [
            "खेतों से ताज़ा,",
            "आपके द्वार तक।",
            "चुनिंदा फल, ताज़ी सब्ज़ियाँ और रोज़मर्रा की ज़रूरतें।",
          ]
        : ["పొలం నుంచి,", "మీ ఇంటి వరకు.", "తాజా పండ్లు, కూరగాయలు, రోజువారీ సరుకులు."]
      : null;
  return (
    <section className="hero">
      <img
        className="hero-photo"
        src="/images/hero.webp"
        alt="Freshly picked vegetables in a wooden market crate"
        fetchPriority="high"
      />
      <div className="hero-blend" />
      <div className="hero-content">
        <motion.div
          key={idx}
          initial={{ opacity: 0.35, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="eyebrow">
            <Leaf size={13} fill="currentColor" />
            {kicker}
          </div>
          <h1>
            {local?.[0] || lead}
            <br />
            <em>{local?.[1] || accent}</em>
          </h1>
          <p>{local?.[2] || desc}</p>
          <div className="hero-actions">
            <Link className="btn" to={to}>
              {t("Shop Now")} <ArrowRight size={16} />
            </Link>
            <button
              className="btn secondary"
              onClick={() =>
                document
                  .getElementById("categories")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              {t("Explore Categories")}
            </button>
          </div>
        </motion.div>
        <div className="dots">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={idx === i ? "current" : ""}
              aria-label={"View promotion " + (i + 1)}
              aria-pressed={idx === i}
            />
          ))}
        </div>
      </div>
      <Stamp />
    </section>
  );
}
const short = {
  vegetables: "Vegetables",
  fruits: "Fresh Fruits",
  dairy: "Dairy & Eggs",
  grains: "Rice & Grains",
  bakery: "Bakery",
  spices: "Spices & Masalas",
  household: "Household",
  personal: "Personal Care",
  organic: "Organic Foods",
  frozen: "Frozen Foods",
};
const order = [
  "vegetables",
  "fruits",
  "dairy",
  "grains",
  "snacks",
  "beverages",
  "bakery",
  "spices",
  "organic",
  "household",
  "personal",
  "frozen",
];
function Categories() {
  const s = useShop(),
    { lang, name } = useText(),
    ref = useRef(),
    [moved, setMoved] = useState(false),
    [atEnd, setAtEnd] = useState(false);
  const cats = [...s.categories].sort(
    (a, b) => order.indexOf(a.id) - order.indexOf(b.id),
  );
  return (
    <section className="home-section" id="categories">
      <SectionHead
        title="Shop by Category"
        to="/categories"
        extra={
          <div className="arrows">
            <button
              disabled={!moved}
              onClick={() =>
                ref.current.scrollBy({
                  left: -ref.current.clientWidth * 0.8,
                  behavior: "smooth",
                })
              }
              aria-label="Previous categories"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              disabled={atEnd}
              onClick={() =>
                ref.current.scrollBy({
                  left: ref.current.clientWidth * 0.8,
                  behavior: "smooth",
                })
              }
              aria-label="Next categories"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        }
      />
      <div
        className="category-strip"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          setMoved(el.scrollLeft > 2);
          setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
        }}
      >
        {cats.map((c) => (
          <Link
            className={"cat-card tint-" + c.id}
            to={"/category/" + c.id}
            key={c.id}
          >
            <div>
              <img src={c.image} alt="" loading="lazy" />
            </div>
            <b>{lang === "en" ? short[c.id] || c.name : name(c)}</b>
          </Link>
        ))}
      </div>
    </section>
  );
}
function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = 86400 - Math.floor((now / 1000 + 19800) % 86400);
  const parts = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ];
  return (
    <span
      className="countdown"
      title="Daily deals refresh at midnight Indian Standard Time"
    >
      <Clock3 size={13} />
      <span>Ends in</span>{" "}
      <strong>
        {parts.map((p) => String(p).padStart(2, "0")).join(" : ")}
      </strong>
    </span>
  );
}
export default function Home() {
  const s = useShop();
  return (
    <main className="container home">
      <Hero />
      <Categories />
      <section className="home-section deals">
        <SectionHead
          title="Today’s Best Deals"
          icon={Flame}
          to="/shop?sort=deal"
        >
          <Countdown />
        </SectionHead>
        <ProductGrid products={dailyDeals(s.products)} />
      </section>
      <section className="home-section">
        <SectionHead title="Trending Products" to="/shop?sort=rated" />
        <ProductGrid
          products={[...s.products]
            .sort((a, b) => b.reviewCount - a.reviewCount)
            .slice(0, 4)}
        />
      </section>
      <div className="weekly-band">
        <div className="eyebrow">
          <CalendarDays size={14} />
          WEEKLY BASKETS
        </div>
        <h2>Your weekly shop, sorted.</h2>
        <p>
          Seasonal fruit, vegetables and pantry staples on a weekly schedule.
        </p>
        <Link className="btn" to="/subscriptions">
          Explore weekly baskets <ArrowRight size={16} />
        </Link>
        <img
          src="/images/catalog/category-vegetables.webp"
          alt="Fresh seasonal vegetables"
          loading="lazy"
        />
      </div>
      <section className="home-section">
        <SectionHead title="Seasonal Favourites" to="/category/fruits" />
        <ProductGrid
          products={s.products
            .filter((p) => p.category === "fruits")
            .slice(2, 6)}
        />
      </section>
      <section className="home-section">
        <SectionHead title="Picked for You" to="/shop" />
        <ProductGrid
          products={recommended(s.products, s.history, s.orders).slice(0, 4)}
        />
      </section>
      <section className="home-section">
        <SectionHead title={tr("Why choose FreshBasket?")} />
        <div className="benefits">
          {[
            [
              Sprout,
              "Handpicked produce",
              "Fresh fruit and vegetables selected for your basket.",
            ],
            [
              Truck,
              "Delivery on your schedule",
              "Choose a neighbourhood delivery slot at checkout.",
            ],
            [
              ShieldCheck,
              "Clear, upfront prices",
              "See pack sizes, savings and delivery fees before you order.",
            ],
          ].map(([Icon, title, desc]) => (
            <div key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="home-section reviews-home">
        <SectionHead title={tr("From our shoppers")} />
        <div className="benefits">
          {[
            [
              "The weekly vegetable box takes one more thing off my list.",
              "Ananya R.",
              "Bengaluru",
            ],
            [
              "I love being able to add everything for a recipe in one go.",
              "Kiran M.",
              "Hyderabad",
            ],
            [
              "The delivery slot fits perfectly around my workday.",
              "Meera S.",
              "Mumbai",
            ],
          ].map(([q, n, c]) => (
            <div key={n}>
              <span className="stars">★★★★★</span>
              <blockquote>“{q}”</blockquote>
              <b>{n}</b>
              <small>{c} · Sample testimonial</small>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
