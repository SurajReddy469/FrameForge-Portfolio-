"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  finishes,
  finishName,
  money,
  MAX_QUANTITY,
  ORIGINAL_PRICE,
  PRICE,
  productImage,
} from "@/lib/shop";
import { useStore } from "./store";
import { SectionLabel, Stepper } from "./ui";
import { useInventory } from "./use-inventory";

function availabilityText(
  count: number | undefined,
  loading: boolean,
  finish: string,
) {
  if (count === undefined) return loading ? "Checking local inventory…" : "Availability unavailable";
  if (count <= 0) return finish + " is out of stock";
  if (count <= 7) return "Only " + count + (count === 1 ? " unit" : " units") + " left in " + finish;
  return count + " available in " + finish;
}

export function Hero() {
  const { finish, setFinish, add, currency, cart, toast } = useStore();
  const { stock, loading } = useInventory();
  const available = stock?.[finish]?.count;
  const inCart = cart.items.find((item) => item.finish === finish)?.quantity ?? 0;
  const unavailable = available !== undefined && (available <= 0 || inCart >= available);
  const i = finishes.findIndex((f) => f.id === finish);
  const next = (offset: number) =>
    setFinish(finishes[(i + offset + finishes.length) % finishes.length].id);
  return (
    <section className="hero" id="overview" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="shell hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="accent-dash" />
            SONIQ X1 PRO
            <span className="kicker-divider" />
            WIRELESS HEADPHONES
          </div>
          <h1 id="hero-title">
            Hear Everything.
            <br />
            <span>Feel Nothing Else.</span>
          </h1>
          <p>
            Adaptive noise cancellation and immersive spatial audio.
            <br className="optional-break" /> Engineered for the way you listen.
          </p>
          <div className="hero-price">
            <strong>{money(PRICE, currency)}</strong>
            <del>{money(ORIGINAL_PRICE, currency)}</del>
            <span>Save $50</span>
          </div>
          <div className="hero-urgency-strip">
            <span className="urgency-dot" />
            <span>{availabilityText(available, loading, finishName(finish))}</span>
          </div>
          <div className="hero-buttons">
            <button
              className="btn primary"
              disabled={unavailable}
              onClick={() => {
                if (available !== undefined && inCart + 1 > available) {
                  toast("There are no more " + finishName(finish) + " units available.");
                  return;
                }
                add(finish, 1);
              }}
            >
              {unavailable ? "Out of stock" : "Buy Now"} <ArrowRight size={17} />
            </button>
            <a className="btn secondary" href="#features">
              Explore Features <ArrowDown size={15} />
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-glow" />
          <motion.div
            className={
              "hero-photo " + (finish === "black" ? "studio" : "cutout")
            }
            key={finish}
            initial={{ opacity: 0.65, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <img
              src={
                finish === "black" ? "/images/hero.webp" : productImage(finish)
              }
              alt={
                finishName(finish) +
                " SONIQ X1 Pro wireless headphones, three-quarter view"
              }
              width="1536"
              height="1024"
              fetchPriority="high"
            />
          </motion.div>
          <div className="hero-caption">
            <span className="caption-line" />
            <span>{finishName(finish)}</span>
            <div className="slide-counter">
              <b>0{i + 1}</b> / 03
            </div>
            <button aria-label="Previous finish" onClick={() => next(-1)}>
              <ChevronLeft size={14} />
            </button>
            <button aria-label="Next finish" onClick={() => next(1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
        <span className="cross cross-l" aria-hidden="true">
          +
        </span>
        <span className="cross cross-r" aria-hidden="true">
          +
        </span>
      </div>
    </section>
  );
}
export function Benefits() {
  const benefits = [
    { icon: Truck, title: "Free shipping", detail: "Worldwide delivery" },
    {
      icon: LockKeyhole,
      title: "Secure checkout",
      detail: "Simulated payment",
    },
    {
      icon: ShieldCheck,
      title: "Two-year warranty",
      detail: "Coverage included",
    },
    {
      icon: RotateCcw,
      title: "30-day returns",
      detail: "Listen with confidence",
    },
  ];
  return (
    <div className="benefits">
      <div className="shell benefits-inner">
        {benefits.map(({ icon: Icon, title, detail }) => (
          <div className="benefit" key={title}>
            <Icon size={23} strokeWidth={1.5} />
            <div>
              <strong>{title}</strong>
              <span>{detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function ProductShop() {
  const { finish, setFinish, add, currency, toggleAccessory, accessories, cart, toast } = useStore();
  const { stock, loading } = useInventory();
  const available = stock?.[finish]?.count;
  const inCart = cart.items.find((item) => item.finish === finish)?.quantity ?? 0;
  const availableToAdd = available === undefined ? MAX_QUANTITY : Math.max(0, available - inCart);
  const unavailable = available !== undefined && (available <= 0 || inCart >= available);
  const bundleUnavailable = unavailable || (stock !== null && (!stock.stand?.count || !stock.cable?.count));
  const addAvailable = (quantity: number) => {
    if (available !== undefined && inCart + quantity > available) {
      toast(available <= inCart ? "This finish is out of stock." : "Only " + availableToAdd + " more available in this finish.");
      return false;
    }
    add(finish, quantity);
    return true;
  };
  const [angle, setAngle] = useState<"front" | "side">("front");
  const [n, setN] = useState(1);
  const [sticky, setSticky] = useState(false);
  const [engravingOpen, setEngravingOpen] = useState(false);
  const [engravingText, setEngravingText] = useState("");
  const [engravingFont, setEngravingFont] = useState<"mono" | "sans" | "serif">("mono");
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const hero = document.getElementById("overview");
    if (!hero) return;
    let pastHero = false,
      atShop = false,
      inFooter = false;
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hero)
          pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        else if (e.target === section.current) atShop = e.isIntersecting;
        else inFooter = e.isIntersecting;
      }
      setSticky(pastHero && !atShop && !inFooter);
    });
    obs.observe(hero);
    if (section.current) obs.observe(section.current);
    const footer = document.querySelector("footer");
    if (footer) obs.observe(footer);
    return () => obs.disconnect();
  }, []);
  const toggle = () => setAngle(angle === "front" ? "side" : "front");
  return (
    <>
      <section
        ref={section}
        className="section-block shop-block shell"
        id="shop"
      >
        <div className="product-stage">
          <div className="stage-top">
            <span>X1 PRO</span>
            <span>PRODUCT VIEW / 0{angle === "front" ? 1 : 2}</span>
          </div>
          <motion.img
            className="gallery-main"
            key={finish + angle}
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            src={productImage(finish, angle)}
            alt={
              finishName(finish) +
              " X1 Pro, " +
              (angle === "front" ? "three-quarter" : "rear cushion") +
              " view"
            }
            width={700}
            height={700}
            loading="lazy"
          />
          <div className="gallery-controls">
            <div className="thumbs">
              {(["front", "side"] as const).map((a) => (
                <button
                  key={a}
                  aria-label={
                    "Show " +
                    (a === "side" ? "rear cushion" : "three-quarter") +
                    " view"
                  }
                  aria-pressed={a === angle}
                  onClick={() => setAngle(a)}
                >
                  <img
                    src={productImage(finish, a)}
                    alt=""
                    width={54}
                    height={54}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
            <div className="gallery-arrows">
              <button aria-label="Previous product angle" onClick={toggle}>
                <ArrowLeft size={17} />
              </button>
              <button aria-label="Next product angle" onClick={toggle}>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
          {engravingOpen && engravingText && (
            <div className={`engraving-stage-badge finish-${finish}`}>
              <Sparkles size={13} />
              <span>LASER ENGRAVED:</span>
              <strong className={`font-${engravingFont}`}>{engravingText}</strong>
            </div>
          )}
        </div>
        <div className="shop-copy">
          <SectionLabel>Choose your finish</SectionLabel>
          <h2>SONIQ X1 Pro</h2>
          <p>
            Wireless over-ear headphones with adaptive noise cancellation and a
            precisely tuned 40 mm driver.
          </p>
          <div className="hero-price">
            <strong>{money(PRICE, currency)}</strong>
            <del>{money(ORIGINAL_PRICE, currency)}</del>
            <span>Save $50</span>
          </div>
          <div className="shop-dispatch-bar">
            <div className="dispatch-badge">
              <span className={available === 0 ? "live-dot out" : "live-dot"} />
              <span>{availabilityText(available, loading, finishName(finish))}</span>
            </div>
            <div className="dispatch-timer">
              <span>Stock syncs with <b>SONIQ Ops</b></span>
            </div>
          </div>
          <div className="finish-picker">
            <div>
              Color <span>/</span> <b>{finishName(finish)}</b>
            </div>
            <div
              className="swatches"
              role="group"
              aria-label="Headphone finish"
            >
              {finishes.map((f) => (
                <button
                  key={f.id}
                  aria-label={f.name}
                  title={f.name}
                  aria-pressed={f.id === finish}
                  style={{ "--swatch": f.swatch } as React.CSSProperties}
                  onClick={() => setFinish(f.id)}
                >
                  {f.id === finish && (
                    <Check
                      size={16}
                      color={f.id === "black" ? "white" : "black"}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="engraving-studio">
            <button
              type="button"
              className={`engraving-toggle-bar ${engravingOpen ? "open" : ""}`}
              onClick={() => setEngravingOpen(!engravingOpen)}
              aria-expanded={engravingOpen}
            >
              <div className="engraving-label-wrap">
                <Sparkles size={16} />
                <span>Custom Laser Engraving</span>
              </div>
              <span className="free-pill">COMPLIMENTARY</span>
            </button>

            {engravingOpen && (
              <div className="engraving-drawer">
                <p className="engraving-desc">
                  Personalize your X1 Pro headband hinge with custom laser etching. Precision anodized into the aerospace aluminum.
                </p>

                <div className="engraving-input-box">
                  <input
                    type="text"
                    maxLength={14}
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value.toUpperCase())}
                    placeholder="E.G. STUDIO-01 OR INITIALS"
                    className="engraving-input"
                    aria-label="Laser Engraving Text"
                  />
                  <span className="char-badge">{engravingText.length} / 14</span>
                </div>

                <div className="font-choice-row">
                  <span className="font-label">Typeface:</span>
                  <div className="font-pills">
                    {(["mono", "sans", "serif"] as const).map((font) => (
                      <button
                        key={font}
                        type="button"
                        className={`font-pill ${engravingFont === font ? "active" : ""}`}
                        onClick={() => setEngravingFont(font)}
                      >
                        {font === "mono" ? "Technical Mono" : font === "sans" ? "Modern Sans" : "Studio Serif"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`engraving-metal-plaque finish-${finish}`}>
                  <div className="plaque-header">
                    <span>ANODIZED ALUMINUM YOKE · 1:1 LASER ETCH</span>
                  </div>
                  <div className={`plaque-text font-${engravingFont}`}>
                    {engravingText || "YOUR NAME HERE"}
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Studio Producer Bundle Card */}
          <div className="studio-bundle-card">
            <div className="bundle-header">
              <span className="bundle-tag">ONE-CLICK STUDIO BUNDLE · SAVE 15%</span>
            </div>
            <div className="bundle-body">
              <div>
                <strong>Studio Producer Kit</strong>
                <p>X1 Pro ({finishName(finish)}) + Aluminum Stand + 4.4mm OFC Cable</p>
              </div>
              <div className="bundle-pricing">
                <strong>{money(PRICE + 4900 + 3900 - 2500, currency)}</strong>
                <del>{money(PRICE + 4900 + 3900, currency)}</del>
              </div>
            </div>
              <button
              type="button"
              className="bundle-add-btn"
              onClick={() => {
                if (!addAvailable(1)) return;
                if (!accessories.includes("stand")) toggleAccessory("stand");
                if (!accessories.includes("cable")) toggleAccessory("cable");
              }}
              disabled={bundleUnavailable}
            >
              {bundleUnavailable ? "Studio kit currently unavailable" : "Add Complete Studio Kit"}
            </button>
          </div>

          <div className="purchase">
            <Stepper label="Product" value={n} max={Math.max(1, Math.min(MAX_QUANTITY, available ?? MAX_QUANTITY))} onChange={setN} />
            <button className="btn primary" disabled={unavailable || (available !== undefined && n > availableToAdd)} onClick={() => addAvailable(n)}>
              <ShoppingBag size={17} /> {unavailable ? "Out of stock" : "Add to Cart"} <ArrowRight size={16} />
            </button>
          </div>
          <div className="shop-shipping">
            <Truck size={16} /> Complimentary worldwide shipping
          </div>
        </div>
      </section>
      {sticky && (
        <div className="sticky-buy">
          <div>
            <strong>SONIQ X1 Pro</strong>
            <span>{finishName(finish)}</span>
          </div>
          <button className="btn primary" disabled={unavailable} onClick={() => addAvailable(1)}>
            Add to Cart · {money(PRICE, currency)}
          </button>
        </div>
      )}
    </>
  );
}
