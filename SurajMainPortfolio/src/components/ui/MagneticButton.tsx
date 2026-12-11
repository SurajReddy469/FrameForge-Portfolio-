"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import styles from "./MagneticButton.module.css";

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "dark" | "accent" | "outline";
  shape?: "circle" | "pill";
  /** Diameter in px for the circle shape */
  size?: number;
  /** How far the button follows the pointer (0 to 1) */
  strength?: number;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
  /** Treat href as a file download (plain <a download>) */
  download?: boolean;
};

export default function MagneticButton({
  children,
  href,
  onClick,
  type = "button",
  variant = "dark",
  shape = "circle",
  size = 160,
  strength = 0.35,
  className,
  ariaLabel,
  disabled,
  download,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Mouse + motion-ok only
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!ok.matches) return;

    const label = el.querySelector<HTMLElement>("[data-label]");

    const ctx = gsap.context(() => {
      const cfg = { duration: 0.9, ease: "elastic.out(1, 0.4)" };
      const xTo = gsap.quickTo(el, "x", cfg);
      const yTo = gsap.quickTo(el, "y", cfg);
      const lxTo = label ? gsap.quickTo(label, "x", cfg) : null;
      const lyTo = label ? gsap.quickTo(label, "y", cfg) : null;
      let active = false;

      const reset = () => {
        active = false;
        xTo(0);
        yTo(0);
        lxTo?.(0);
        lyTo?.(0);
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        // Remove current offset so the pull doesn't feed back on itself
        const cx = r.left + r.width / 2 - (gsap.getProperty(el, "x") as number);
        const cy = r.top + r.height / 2 - (gsap.getProperty(el, "y") as number);
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const reach = Math.max(r.width, r.height) / 2 + 60;

        if (Math.hypot(dx, dy) < reach) {
          active = true;
          xTo(dx * strength);
          yTo(dy * strength);
          lxTo?.(dx * strength * 0.6);
          lyTo?.(dy * strength * 0.6);
        } else if (active) {
          reset();
        }
      };

      window.addEventListener("pointermove", onMove);
      return () => window.removeEventListener("pointermove", onMove);
    });

    return () => ctx.revert();
  }, [strength]);

  const cls = [styles.btn, styles[variant], styles[shape], className].filter(Boolean).join(" ");
  const inner = (
    <>
      <span className={styles.fill} aria-hidden="true" />
      <span className={styles.label} data-label>{children}</span>
    </>
  );

  const external = href && (download || /^(https?:|mailto:|tel:)/.test(href));

  return (
    <span ref={ref} className={styles.magnet} style={{ "--size": `${size}px` } as CSSProperties}>
      {href ? (
        external ? (
          <a
            href={href}
            className={cls}
            aria-label={ariaLabel}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...(download ? { download: true } : {})}
          >
            {inner}
          </a>
        ) : (
          <Link href={href} className={cls} aria-label={ariaLabel}>
            {inner}
          </Link>
        )
      ) : (
        <button type={type} className={cls} onClick={onClick} aria-label={ariaLabel} disabled={disabled}>
          {inner}
        </button>
      )}
    </span>
  );
}
