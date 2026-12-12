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
        defaults: { ease: "power4.out" },
        scrollTrigger: {
          trigger: root,
          start: "top 86%",
          toggleActions: "play none none none",
        },
      });

      tl.fromTo(q("[data-intro-kicker]"), { yPercent: 115 }, { yPercent: 0, duration: 0.75 })
        .fromTo(q("[data-intro-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 0.95 }, 0.06)
        .fromTo(q("[data-intro-word]"), { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.024 }, 0.1)
        .fromTo(q("[data-intro-cta]"), { y: 36, scale: 0.86 }, { y: 0, scale: 1, duration: 0.9 }, 0.28);

      // Subtle vertical parallax drift on the CTA circle as user scrolls past the section
      gsap.fromTo(
        q("[data-intro-cta-float]"),
        { y: 26 },
        {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  const words = site.intro.split(" ");

  return (
    <section ref={rootRef} className={styles.about} aria-labelledby="intro-heading">
      <h2 id="intro-heading" className={styles.srOnly}>Introduction</h2>
      <div className={styles.headRow}>
        <span className={styles.kickerWrap} aria-hidden="true">
          <p className={styles.kicker} data-intro-kicker>(Introduction)</p>
        </span>
        <span className={styles.rule} data-intro-rule aria-hidden="true" />
      </div>

      <p className={styles.text}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className={styles.wordWrap}>
              <span className={styles.word} data-intro-word>{word}</span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </p>

      <div className={styles.cta} data-intro-cta-float>
        <div data-intro-cta>
          <MagneticButton href="/about" variant="dark" size={180}>
            About me
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
