"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile as site } from "@/data/profile";
import MaskReveal from "@/components/ui/MaskReveal";
import MagneticButton from "@/components/ui/MagneticButton";
import styles from "./ContactSection.module.css";

export default function ContactSection() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const rule = q("[data-contact-rule]");
      if (rule.length > 0 && rule[0].getBoundingClientRect().top >= window.innerHeight * 0.95) {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.95,
            ease: "power4.out",
            scrollTrigger: { trigger: rule, start: "top 92%", toggleActions: "play none none none" },
          }
        );
      }

      gsap.fromTo(
        q("[data-contact-glide]"),
        { x: () => (window.innerWidth >= 640 ? -84 : -28) },
        {
          x: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom 88%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.contact} aria-labelledby="contact-heading">
      <h2 id="contact-heading" className={styles.heading}>
        <MaskReveal as="span" className={styles.line} text="Let’s work" />
        <MaskReveal as="span" className={styles.line} text="together" />
      </h2>

      <div className={styles.divider}>
        <span className={styles.rule} data-contact-rule aria-hidden="true" />
        <div className={styles.btn}>
          <div data-contact-glide>
            <MagneticButton href="/contact" variant="accent" size={190}>
              Start a project
            </MagneticButton>
          </div>
        </div>
      </div>

      <div className={styles.links}>
        {site.contact.email && (
          <a className={`${styles.link} ${styles.email}`} href={`mailto:${site.contact.email}`}>
            {site.contact.email}
          </a>
        )}
        <ul className={styles.socials}>
          {site.contact.socials.map((s) => (
            <li key={s.label}>
              <a
                className={styles.link}
                href={s.href}
                {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
