"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/data/site";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "./AboutSection.module.css";

export default function AboutSection() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: root,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      });

      tl.fromTo(q("[data-intro-kicker]"), { y: 14 }, { y: 0, duration: 0.7 })
        .fromTo(q("[data-intro-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power4.out" }, 0.08)
        .fromTo(q("[data-intro-word]"), { y: 18 }, { y: 0, duration: 0.85, stagger: 0.028 }, 0.14)
        .fromTo(q("[data-intro-cta]"), { y: 24, scale: 0.9 }, { y: 0, scale: 1, duration: 0.9, ease: "power4.out" }, 0.35);
    });

    return () => mm.revert();
  }, []);

  const words = site.intro.split(" ");

  return (
    <section ref={rootRef} className={styles.about} aria-labelledby="intro-heading">
      <h2 id="intro-heading" className={styles.srOnly}>Introduction</h2>
      <div className={styles.headRow}>
        <p className={styles.kicker} data-intro-kicker aria-hidden="true">(Introduction)</p>
        <span className={styles.rule} data-intro-rule aria-hidden="true" />
      </div>

      <p className={styles.text}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className={styles.wordWrap}>
            <span className={styles.word} data-intro-word>{word}</span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </p>

      <div className={styles.cta} data-intro-cta>
        <MagneticButton href="/about" variant="dark" size={180}>
          About me
        </MagneticButton>
      </div>
    </section>
  );
}
