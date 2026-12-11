"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin } from "lucide-react";
import { site } from "@/data/site";
import { whenIntroDone } from "@/lib/intro";
import styles from "./Hero.module.css";

// "Suraj Reddy" -> ["Suraj", "Reddy"]
const parts = site.displayName.split(" ");
const lastName = parts[parts.length - 1];
const firstNames = parts.slice(0, -1).join(" ");

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const q = gsap.utils.selector(root);

    // matchMedia = reduced-motion users get the final static layout,
    // and every tween / ScrollTrigger created inside is auto-reverted.
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // --- Intro sequence ---
      // Paused until the preloader hands over (or immediately if it was skipped)
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
      tl.fromTo(
        q("[data-frame]"),
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.inOut" }
      )
        .fromTo(q("[data-img]"), { scale: 1.18 }, { scale: 1, duration: 1.15, ease: "expo.out" }, "<")
        .fromTo(q("[data-reveal]"), { y: 18 }, { y: 0, duration: 0.65, stagger: 0.05 }, 0)
        .fromTo(q("[data-fade]"), { y: 10 }, { y: 0, duration: 0.5, stagger: 0.06 }, 0.05);
      const stopWaiting = whenIntroDone(() => tl.play());

      // --- Scroll-linked motion ---
      const scrollTrigger = {
        trigger: root,
        start: "top top",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
      };

      gsap.to(q("[data-parallax]"), {
        y: () => window.innerHeight * 0.18,
        ease: "none",
        scrollTrigger,
      });
      gsap.to(q('[data-row="1"]'), {
        x: () => -window.innerWidth * 0.35,
        ease: "none",
        scrollTrigger,
      });

      return stopWaiting;
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.hero} aria-label="Introduction">
      <div className={styles.portrait} data-parallax>
        <div className={styles.frame} data-frame>
          <Image
            data-img
            src={site.portrait.src}
            alt={site.portrait.alt}
            fill
            priority
            sizes="(max-width: 700px) 60vw, 440px"
            unoptimized={site.portrait.src.endsWith(".svg")}
            className={styles.img}
          />
        </div>
      </div>

      <h1 className={styles.name} aria-label={site.displayName}>
        <span className={`${styles.row} ${styles.rowInline}`} data-row="1" aria-hidden="true">
          <span className={styles.mask}>
            <span className={styles.inner} data-reveal>{firstNames}</span>
          </span>
          <span className={styles.mask}>
            <span className={styles.inner} data-reveal>{lastName}</span>
          </span>
        </span>
      </h1>

      <div className={`${styles.aside} ${styles.left}`} data-fade>
        <span className={styles.badge}>
          <MapPin size={15} strokeWidth={1.75} aria-hidden="true" />
          {site.badge}
        </span>
      </div>

      <p className={`${styles.aside} ${styles.right}`}>
        {site.roleLines.map((line) => (
          <span className={styles.roleMask} key={line}>
            <span className={styles.roleInner} data-reveal>{line}</span>
          </span>
        ))}
      </p>
    </section>
  );
}
