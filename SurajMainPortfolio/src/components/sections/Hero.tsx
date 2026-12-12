"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { profile as site } from "@/data/profile";
import { whenIntroDone } from "@/lib/intro";
import styles from "./Hero.module.css";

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
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: "expo.inOut" }
      )
        .fromTo(q("[data-img]"), { scale: 1.24 }, { scale: 1, duration: 1.85, ease: "expo.out" }, "<")
        .fromTo(q("[data-reveal]"), { yPercent: 115 }, { yPercent: 0, duration: 1.05, stagger: 0.08 }, 0.16)
        .fromTo(q("[data-fade]"), { y: 18 }, { y: 0, duration: 0.9, stagger: 0.08 }, 0.28);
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
        y: () => window.innerHeight * 0.2,
        scale: 1.04,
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
            sizes="(max-width: 700px) 90vw, 43vw"
            unoptimized={site.portrait.src.endsWith(".svg")}
            className={styles.img}
          />
        </div>
      </div>

      <div className={styles.copy}>
        <p className={styles.availability} data-fade><span aria-hidden="true" />{site.badge}</p>
        <h1 className={styles.headline}>
          <span className={styles.mask}><span data-reveal>Websites that</span></span>{" "}
          <span className={styles.mask}><span data-reveal>turn interest</span></span>{" "}
          <span className={styles.mask}><span data-reveal>into inquiries.</span></span>
        </h1>
        <p className={styles.summary} data-fade>Fast, custom-engineered websites and interactive web applications crafted for founders, startups, and modern&nbsp;brands.</p>
        <div className={styles.actions}>
          <Link href="/contact" className={styles.primary}>Start a Project <ArrowUpRight aria-hidden="true" size={19} /></Link>
          <Link href="#featured-work" className={styles.secondary}>Explore My Work <ArrowDownRight aria-hidden="true" size={18} /></Link>
        </div>
      </div>
    </section>
  );
}
