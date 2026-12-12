"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { profile as site } from "@/data/profile";
import { useLenis } from "./SmoothScroll";
import styles from "./Navbar.module.css";

const ease = [0.76, 0, 0.24, 1] as const;

/** Text that "rolls" upward on hover (pure CSS). */
function Roll({ children }: { children: string }) {
  return (
    <span className={styles.roll}>
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [onDark, setOnDark] = useState(pathname === "/" || pathname === "/contact");
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const close = () => setOpen(false);

  // Switch header ink between dark (#1c1d20) and light (#fff) based on section behind it
  useEffect(() => {
    let raf = 0;
    const detectTone = () => {
      raf = 0;
      const stack = document.elementsFromPoint(Math.round(window.innerWidth / 2), 32);
      for (const el of stack) {
        if (el.closest("header") || el.getAttribute("role") === "status") continue;
        const bg = getComputedStyle(el).backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) continue;
        const alpha = m[4] === undefined ? 1 : Number(m[4]);
        if (alpha < 0.2) continue;
        const luma = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
        setOnDark(luma < 128);
        return;
      }
      setOnDark(pathname === "/contact");
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(detectTone);
    };
    detectTone();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  // Lock page scroll while the overlay is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) lenis?.stop();
    else lenis?.start();
    return () => {
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open, lenis]);

  // Escape closes the menu
  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const toggle = toggleRef.current;
    if (!menu || !toggle) return;
    const links = Array.from(menu.querySelectorAll<HTMLElement>("a[href], button"));
    links[0]?.focus({ preventScroll: true });
    const background = Array.from(document.querySelectorAll<HTMLElement>("main, footer, .skip-link"));
    background.forEach(el => { el.inert = true; });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const edge = e.shiftKey ? links[0] : links[links.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? links[links.length - 1] : links[0])?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      background.forEach(el => { el.inert = false; });
      toggle.focus({ preventScroll: true });
    };
  }, [open]);

  // Close the overlay when the viewport grows to desktop size
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const d = (n: number) => (reduce ? 0 : n);

  return (
    <>
      <header className={`${styles.header} ${onDark ? styles.onDark : ""} ${open ? styles.open : ""}`}>
        <Link prefetch={false} href="/" className={styles.logo} onClick={close} aria-label={`© ${site.brand}, home`}>
          <span aria-hidden="true">©</span>
          <Roll>{site.brand}</Roll>
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary">
          <ul>
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link prefetch={false} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={styles.link}>
                  <Roll>{item.label}</Roll>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          ref={toggleRef}
          className={styles.burger}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className={styles.overlay}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: d(0.8), ease }}
          >
            <button type="button" className={styles.closeMenu} onClick={close}>Close menu</button>
            <nav aria-label="Mobile">
              <ul>
                {site.nav.map((item, i) => (
                  <li key={item.href} className={styles.mask}>
                    <motion.div
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "110%" }}
                      transition={{ duration: d(0.8), ease, delay: d(0.25 + i * 0.08) }}
                    >
                      <Link prefetch={false} href={item.href} className={styles.bigLink} onClick={close}>
                        <span className={styles.idx}>0{i + 1}</span>
                        {item.label}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>

            <div className={styles.overlayFoot}>
              {site.contact.email ? (
                <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
              ) : (
                <span>© {site.brand}</span>
              )}
              <span>{site.badge}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
