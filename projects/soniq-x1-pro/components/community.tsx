"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Minus, Plus } from "lucide-react";
import { SectionLabel, Stars } from "./ui";
const reviews = [
  {
    name: "Maya Chen",
    avatar: "maya",
    use: "Daily commute",
    stars: 5,
    title: "The train fades away.",
    text: "I can hear the quiet guitar line at the beginning of my favorite album, even on the platform. The cushions still feel gentle when I get to work.",
  },
  {
    name: "Leo Martin",
    avatar: "leo",
    use: "Music production",
    stars: 5,
    title: "Plenty of room in the mix.",
    text: "Vocals sit right in the middle and I can place the percussion around them. Moving from my laptop to a call on my phone is easy.",
  },
  {
    name: "Ren Ellis",
    avatar: "ren",
    use: "Gaming & travel",
    stars: 4,
    title: "One charge for a whole trip.",
    text: "They made it through two flights and a weekend of evening sessions. I would love a smaller case, but the fit and battery life are excellent.",
  },
];
const questions = [
  [
    "Where do you ship?",
    "The concept store offers free tracked worldwide shipping, with a standard delivery estimate of 5–10 business days. Express shipping is $15 and takes an estimated 2–4 business days.",
  ],
  [
    "What does the two-year warranty cover?",
    "The sample warranty covers manufacturing defects in the headphones and included cables for two years. Accidental damage and normal wear are excluded.",
  ],
  [
    "Will X1 Pro work with my devices?",
    "Pair with Bluetooth-enabled phones, tablets, laptops and compatible gaming systems. The included 3.5 mm cable also connects to devices with a headphone jack.",
  ],
  [
    "How long does the battery last?",
    "The concept rating is up to 60 hours with noise cancellation off, or 45 hours with it on. A 10-minute USB-C charge provides up to five hours of playback.",
  ],
  [
    "How do returns work?",
    "The sample return policy offers a 30-day money-back guarantee. Return the headphones with the case, cables and original packaging within 30 days of delivery.",
  ],
  [
    "Can I connect two devices at once?",
    "Yes. Bluetooth 5.4 multipoint lets the X1 Pro stay paired with two devices, so you can move between a laptop and a phone without pairing again.",
  ],
];
export function Reviews() {
  const [filter, setFilter] = useState("all");
  const filtered = reviews.filter(
    (r) => filter === "all" || r.stars === Number(filter),
  );
  return (
    <section className="section-block shell reviews" id="reviews">
      <div className="section-head">
        <div>
          <SectionLabel>Customer reviews</SectionLabel>
          <h2>
            Listening notes<span>.</span>
          </h2>
          <p className="muted">
            Demonstration reviews from fictional listeners.
          </p>
        </div>
        <label className="filter">
          Filter{" "}
          <span>
            <select
              aria-label="Filter reviews by rating"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All ratings</option>
              {[5, 4, 3, 2, 1].map((v) => (
                <option key={v} value={v}>
                  {v} {v === 1 ? "star" : "stars"}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </span>
        </label>
      </div>
      <div className="review-grid" aria-live="polite">
        {filtered.length ? (
          filtered.map((r) => (
            <article className="review" key={r.avatar}>
              <Stars rating={r.stars} />
              <h3>{r.title}</h3>
              <p>“{r.text}”</p>
              <div className="reviewer">
                <img
                  src={"/images/avatar-" + r.avatar + ".webp"}
                  alt=""
                  width={38}
                  height={38}
                  loading="lazy"
                />
                <div>
                  <strong>{r.name}</strong>
                  <small>{r.use}</small>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="no-reviews">
            <h3>No {filter}-star demo reviews yet.</h3>
            <button className="text-link" onClick={() => setFilter("all")}>
              Show all reviews <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section-block shell faq" id="faq">
      <div>
        <SectionLabel>Support</SectionLabel>
        <h2>
          Questions,
          <br />
          answered<span>.</span>
        </h2>
        <p className="muted">Sample policies for this portfolio concept.</p>
      </div>
      <div>
        {questions.map(([q, a], i) => (
          <article className="faq-item" key={q}>
            <h3>
              <button
                aria-controls={"faq-answer-" + i}
                aria-expanded={open === i}
                id={"faq-question-" + i}
                onClick={() => setOpen(open === i ? null : i)}
              >
                {q}
                {open === i ? <Minus size={18} /> : <Plus size={18} />}
              </button>
            </h3>
            <div
              id={"faq-answer-" + i}
              role="region"
              aria-labelledby={"faq-question-" + i}
            >
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="answer"
                  >
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
