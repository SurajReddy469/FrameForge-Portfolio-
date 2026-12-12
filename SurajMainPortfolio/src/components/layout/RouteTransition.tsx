"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/data/profile";
import { isIntroDone } from "@/lib/intro";
import styles from "./RouteTransition.module.css";

function formatRouteLabel(pathname: string, titles: Record<string, string>): string {
  if (pathname === "/") return "Home";
  if (pathname === "/work") return "Work";
  if (pathname === "/services") return "Services";
  if (pathname === "/privacy") return "Privacy";
  if (pathname === "/about") return "About";
  if (pathname === "/contact") return "Contact";
  if (pathname.startsWith("/work/")) {
    const slug = pathname.slice("/work/".length).replace(/\/$/, "");
    return titles[slug] || "Case study";
  }
  return profile.displayName;
}

export default function RouteTransition({ titles }: { titles: Record<string, string> }) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const label = formatRouteLabel(pathname, titles);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;

    // Skip first mount so Preloader handles the opening entrance
    if (prev === null || prev === pathname) return;

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    const curtain = curtainRef.current;
    const text = labelRef.current;
    if (!curtain || !text) return () => window.clearTimeout(refreshId);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !isIntroDone()) {
      return () => window.clearTimeout(refreshId);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.set(curtain, { autoAlpha: 1, yPercent: 0 })
        .fromTo(text, { yPercent: 115, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.24, ease: "power3.out" })
        .to(text, { yPercent: -80, autoAlpha: 0, duration: 0.2, ease: "power2.in" }, "+=0.08")
        .to(curtain, { yPercent: -115, duration: 0.58, ease: "expo.inOut" }, "-=0.1")
        .set(curtain, { autoAlpha: 0 });
    });

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <div ref={curtainRef} className={styles.curtain} aria-hidden="true">
      <div className={styles.labelWrap}>
        <span ref={labelRef} className={styles.label}>
          <span className={styles.dot} />
          {label}
        </span>
      </div>
      <svg className={styles.curve} viewBox="0 0 1440 120" preserveAspectRatio="none">
        <path d="M0,0 L1440,0 L1440,20 Q720,140 0,20 Z" />
      </svg>
    </div>
  );
}
