"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile as site } from "@/data/profile";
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
      const head = q("[data-intro-head]");
      const text = q("[data-intro-text]");

      const tl = gsap.timeline({
        defaults: { ease: "power4.out" },
        scrollTrigger: {
          trigger: head.length ? head : root,
          start: "top 92%",
          toggleActions: "play none none none",
        },
      });

      tl.fromTo(q("[data-intro-kicker]"), { y: 20 }, { y: 0, duration: 0.75 })
        .fromTo(q("[data-intro-rule]"), { scaleX: 0.14 }, { scaleX: 1, duration: 1.05 }, 0.05);

      gsap.fromTo(
        q("[data-intro-word]"),
        { y: 42, skewY: 2.5 },
        {
          y: 0,
          skewY: 0,
          duration: 0.95,
          stagger: 0.024,
          ease: "power4.out",
          scrollTrigger: {
            trigger: text.length ? text : root,
            start: "top 94%",
            toggleActions: "play none none none",
          },
        }
      );

      gsap.fromTo(
        q("[data-intro-cta]"),
        { y: 48, scale: 0.82 },
        {
          y: 0,
          scale: 1,
          duration: 1.0,
          ease: "power4.out",
          scrollTrigger: {
            trigger: q("[data-intro-cta-float]"),
            start: "top 96%",
            toggleActions: "play none none none",
          },
        }
      );

      // Subtle vertical parallax drift on the CTA circle as user scrolls past the section
      gsap.fromTo(
        q("[data-intro-cta-float]"),
        { y: 30 },
        {
          y: -30,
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
      <div className={styles.headRow} data-intro-head>
        <p className={styles.kicker} data-intro-kicker aria-hidden="true">(Introduction)</p>
        <span className={styles.rule} data-intro-rule aria-hidden="true" />
      </div>

      <p className={styles.text} data-intro-text>
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className={styles.wordWrap}>
            <span className={styles.word} data-intro-word>{word}</span>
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
