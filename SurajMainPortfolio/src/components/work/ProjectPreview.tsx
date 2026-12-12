"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import styles from "./ProjectPreview.module.css";

type Item = { src: string; alt: string };

/** Floating image that follows the mouse. Desktop with a fine pointer only. */
export default function ProjectPreview({ items, activeIndex }: { items: Item[]; activeIndex: number | null }) {
  const ref = useRef<HTMLDivElement>(null);

  // Follow the mouse
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
    if (!ok.matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let seen = false;
    let lastX = 0;
    let settleTimer: number | null = null;
    const ctx = gsap.context(() => {
      gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0, rotation: 0 });
      const xTo = gsap.quickTo(el, "x", { duration: reduce ? 0 : 0.7, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: reduce ? 0 : 0.7, ease: "power3" });
      const rotTo = gsap.quickTo(el, "rotation", { duration: reduce ? 0 : 0.5, ease: "power3.out" });

      const onMove = (e: MouseEvent) => {
        if (!seen) {
          gsap.set(el, { x: e.clientX, y: e.clientY }); // avoid flying in from the corner
          lastX = e.clientX;
          seen = true;
        }
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        xTo(e.clientX);
        yTo(e.clientY);

        if (!reduce) {
          const tilt = Math.max(-4.5, Math.min(4.5, dx * 0.25));
          rotTo(tilt);
          if (settleTimer !== null) window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(() => rotTo(0), 110);
        }
      };
      window.addEventListener("mousemove", onMove);
      return () => {
        if (settleTimer !== null) window.clearTimeout(settleTimer);
        window.removeEventListener("mousemove", onMove);
      };
    });

    return () => ctx.revert();
  }, []);

  // Show / hide
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = activeIndex !== null;
    if (!on && !el.style.visibility) return;
    gsap.to(el, {
      autoAlpha: on ? 1 : 0,
      scale: on ? 1 : 0.6,
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.5,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [activeIndex]);

  return (
    <div ref={ref} className={styles.preview} aria-hidden="true">
      {items.map((item, i) => i === activeIndex && (
        <div key={item.src + i} className={styles.slide} data-active={i === activeIndex}>
          <Image
            src={item.src}
            alt=""
            fill
            sizes="360px"
            unoptimized={item.src.endsWith(".svg")}
            className={styles.img}
          />
        </div>
      ))}
    </div>
  );
}
