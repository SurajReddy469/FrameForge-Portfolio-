"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./CustomCursor.module.css";

/**
 * Usage in markup:
 *   data-cursor="view"          -> big accent bubble with a label
 *   data-cursor-text="Open"     -> custom label (default "View")
 * Links and buttons automatically get the "hover" state.
 */
export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const text = textRef.current;
    if (!el || !text) return;

    // Touch devices and reduced-motion users keep the native cursor
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!ok.matches) return;

    const html = document.documentElement;
    html.classList.add("cursor-on");

    const ctx = gsap.context(() => {
      gsap.set(el, { xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });

      const onMove = (e: MouseEvent) => {
        if (el.dataset.visible !== "true") {
          gsap.set(el, { x: e.clientX, y: e.clientY }); // no fly-in from the corner
          el.dataset.visible = "true";
        }
        xTo(e.clientX);
        yTo(e.clientY);
      };

      const onOver = (e: MouseEvent) => {
        const target = (e.target as Element | null)?.closest?.(
          "[data-cursor], a, button, [role='button'], label, input, textarea, select"
        );
        if (!target) {
          el.dataset.state = "default";
          return;
        }
        if (target.matches("input, textarea, select")) {
          el.dataset.state = "hidden";
          return;
        }
        const kind = target.getAttribute("data-cursor") ?? "hover";
        if (kind === "view") text.textContent = target.getAttribute("data-cursor-text") ?? "View";
        el.dataset.state = kind;
      };

      const onLeave = () => (el.dataset.visible = "false");
      const onDown = () => (el.dataset.pressed = "true");
      const onUp = () => (el.dataset.pressed = "false");

      window.addEventListener("mousemove", onMove);
      document.addEventListener("mouseover", onOver);
      html.addEventListener("mouseleave", onLeave);
      window.addEventListener("mousedown", onDown);
      window.addEventListener("mouseup", onUp);

      return () => {
        window.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseover", onOver);
        html.removeEventListener("mouseleave", onLeave);
        window.removeEventListener("mousedown", onDown);
        window.removeEventListener("mouseup", onUp);
      };
    });

    return () => {
      ctx.revert();
      html.classList.remove("cursor-on");
    };
  }, []);

  return (
    <div ref={ref} className={styles.cursor} data-state="default" aria-hidden="true">
      <div className={styles.dot} />
      <span ref={textRef} className={styles.text}>View</span>
    </div>
  );
}
