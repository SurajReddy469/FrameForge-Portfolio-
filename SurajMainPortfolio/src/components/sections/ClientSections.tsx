"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MaskReveal from "@/components/ui/MaskReveal";
import { faqs, offers, processSteps } from "@/data/offers";
import styles from "./ClientSections.module.css";

/** Animates horizontal rules and child blocks inside a section once it scrolls into view. */
function useRevealRows(rootRef: RefObject<HTMLElement | null>, selector: string) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      root.querySelectorAll<HTMLElement>(selector).forEach((item, index) => {
        if (item.getBoundingClientRect().top < window.innerHeight * 0.94) return;
        const rule = item.querySelector<HTMLElement>("[data-row-rule]");
        const body = item.querySelector<HTMLElement>("[data-row-body]");

        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, start: "top 93%", toggleActions: "play none none none" },
        });
        if (rule) {
          tl.fromTo(rule, { scaleX: 0.12 }, { scaleX: 1, duration: 0.85, ease: "power4.out" }, 0);
        }
        if (body) {
          tl.fromTo(
            body,
            { y: 28 },
            { y: 0, duration: 0.85, ease: "power4.out" },
            Math.min(index * 0.04, 0.16)
          );
        }
      });
    });

    return () => mm.revert();
  }, [rootRef, selector]);
}

export function Services({ overview = false }: { overview?: boolean }) {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-offer-card]"));
      const rules = Array.from(root.querySelectorAll<HTMLElement>("[data-offer-rule]"));
      if (cards.length === 0) return;

      const triggerEl = root.querySelector<HTMLElement>("[data-offer-grid]") ?? root;
      const inView = triggerEl.getBoundingClientRect().top < window.innerHeight * 0.94;

      const run = (immediate: boolean) => {
        const tl = gsap.timeline(
          immediate
            ? {}
            : { scrollTrigger: { trigger: triggerEl, start: "top 92%", toggleActions: "play none none none" } }
        );
        tl.fromTo(
          rules,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.85, stagger: 0.09, ease: "power4.out" },
          0
        ).fromTo(
          cards,
          { y: 34 },
          { y: 0, duration: 0.9, stagger: 0.09, ease: "power4.out" },
          0.06
        );
      };

      run(inView);
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.section} aria-label="What I build">
      <div className={styles.heading}>
        <MaskReveal as="h2" text="What I build" />
        {overview && (
          <Link href="/services">
            Services &amp; pricing <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className={styles.cards} data-offer-grid>
        {offers.map((offer) => (
          <article key={offer.name} className={styles.card}>
            <span className={styles.cardRule} data-offer-rule aria-hidden="true" />
            <div className={styles.cardBody} data-offer-card>
              <h3>{offer.name}</h3>
              <p>{offer.brief}</p>
              <ul>{offer.includes.map((item) => <li key={item}>{item}</li>)}</ul>
              <div className={styles.price}>
                <strong>{offer.budget}</strong>
                <span>{offer.time}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.note}>Indicative budgets in USD. I confirm scope, milestones, and timing in writing before work&nbsp;begins.</p>
      {!overview && (
        <div className={styles.policyGrid} aria-label="Handover and post-launch support">
          <div className={styles.policyCard}>
            <h3>Project handover</h3>
            <p>Full GitHub source ownership, deployment to your Vercel or custom domain, environment setup docs, and a recorded walkthrough for routine content updates.</p>
          </div>
          <div className={styles.policyCard}>
            <h3>Post-launch support</h3>
            <p>30 days of included post-launch bug fixes after go-live, plus optional monthly retainer plans for feature additions, dependency updates, and performance tuning.</p>
          </div>
        </div>
      )}
    </section>
  );
}

export function WorkingTogether() {
  return (
    <section className={styles.dark} aria-labelledby="together-heading">
      <h2 id="together-heading">Why work with FStack?</h2>
      <div>
        <h3>Senior product focus from sketch to launch.</h3>
        <p>You work directly with the engineer writing the code — no handoff layers. Every project includes clear weekly staging previews, performance checks, full repository ownership, and 30 days of post-launch bug support.</p>
      </div>
    </section>
  );
}

export function Process() {
  const rootRef = useRef<HTMLElement>(null);
  useRevealRows(rootRef, "[data-process-step]");

  return (
    <section ref={rootRef} className={styles.split} aria-labelledby="process-heading">
      <div className={styles.stickyCol}>
        <h2 id="process-heading" className={styles.splitHeading}>
          <MaskReveal as="span" className={styles.headingLine} text="From brief" />
          <MaskReveal as="span" className={styles.headingLine} text="to launch" />
        </h2>
      </div>
      <ol className={styles.steps}>
        {processSteps.map(([title, detail], i) => (
          <li key={title} data-process-step className={styles.stepItem}>
            <span className={styles.rowRule} data-row-rule aria-hidden="true" />
            <div className={styles.stepBody} data-row-body>
              <span className={styles.stepNum} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const accordionEase = [0.22, 1, 0.36, 1] as const;

export function FAQ() {
  const rootRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();
  useRevealRows(rootRef, "[data-faq-row]");

  return (
    <section ref={rootRef} className={styles.split} aria-label="Project FAQ">
      <div className={styles.stickyCol}>
        <MaskReveal as="h2" className={styles.splitHeading} text="Project FAQ" />
      </div>
      <div className={styles.questions}>
        {faqs.map(([question, answer], i) => {
          const isOpen = openIndex === i;
          const panelId = `faq-panel-${i}`;
          return (
            <div key={question} data-faq-row className={styles.faqItem}>
              <span className={styles.rowRule} data-row-rule aria-hidden="true" />
              <div data-row-body>
                <button
                  type="button"
                  className={styles.faqBtn}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  <span>{question}</span>
                  <motion.span
                    className={styles.faqIcon}
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.3, ease: accordionEase }}
                    aria-hidden="true"
                  >
                    <Plus size={18} strokeWidth={1.75} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={reduce ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.36, ease: accordionEase }}
                      className={styles.faqPanel}
                    >
                      <p className={styles.faqAnswer}>{answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
