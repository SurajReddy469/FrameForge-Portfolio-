"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { profile as site } from "@/data/profile";
import { useLenis } from "./SmoothScroll";
import styles from "./Footer.module.css";

export default function Footer() {
  const rootRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // Subtle reveal: content eases up into place as the footer scrolls in
  useLayoutEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        inner,
        { y: -16 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom bottom", scrub: true },
        }
      );
    });
    return () => mm.revert();
  }, []);

  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0 });
  };

  return (
    <footer ref={rootRef} className={styles.footer}>
      <div ref={innerRef} className={styles.inner}>
        <span>© {new Date().getFullYear()} {site.brand}</span>
        <nav className={styles.nav} aria-label="Footer">
          {site.nav.map(item => <Link prefetch={false} href={item.href} key={item.href}>{item.href === "/contact" ? "Start a project" : item.label}</Link>)}
          <Link prefetch={false} href="/privacy">Privacy</Link>
        </nav>
        <div className={styles.nav}>
          <a href={`mailto:${site.contact.email}`}>Email Suraj</a>
          {site.contact.socials.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
        </div>
        <button type="button" className={styles.top} onClick={toTop}>
          Back to top <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
}
