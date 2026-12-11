"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./MaskReveal.module.css";

type Props = {
  text: string;
  as?: "p" | "h1" | "h2" | "span";
  className?: string;
  /** Seconds between each word */
  stagger?: number;
};

/** Splits text into words that rise out of overflow masks when scrolled into view. */
export default function MaskReveal({ text, as: Tag = "p", className, stagger = 0.035 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const isBodyCopy = Tag === "p";
  const words = text.split(" ");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || isBodyCopy) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = el.querySelectorAll("[data-w]");
      const inView = el.getBoundingClientRect().top < window.innerHeight * 0.94;
      if (inView) {
        gsap.fromTo(
          targets,
          { yPercent: 115 },
          { yPercent: 0, duration: 0.7, ease: "power4.out", stagger }
        );
      } else {
        gsap.fromTo(
          el,
          { y: 20 },
          {
            y: 0,
            duration: 0.75,
            ease: "power4.out",
            scrollTrigger: { trigger: el, start: "top 95%", toggleActions: "play none none none" },
          }
        );
      }
    });
    return () => mm.revert();
  }, [text, stagger, isBodyCopy]);

  if (isBodyCopy) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      <span ref={ref} className={styles.wrap}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className={styles.mask}>
              <span className={styles.inner} data-w>{word}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
