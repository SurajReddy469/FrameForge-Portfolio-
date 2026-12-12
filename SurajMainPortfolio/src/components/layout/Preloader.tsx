"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { profile as site } from "@/data/profile";
import { markIntroDone } from "@/lib/intro";
import styles from "./Preloader.module.css";

let playedThisLoad = false;
const FLAT = "M0 0 L100 0 L100 0 Q50 0 0 0 Z";
const CURVE = "M0 0 L100 0 L100 0 Q50 100 0 0 Z";

export default function Preloader() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(() => pathname !== "/" || playedThisLoad);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (pathname !== "/" || playedThisLoad || reduce || !root) {
      markIntroDone();
      setDone(true);
      return;
    }

    html.classList.add("is-loading");
    window.scrollTo(0, 0);

    const q = gsap.utils.selector(root);
    const words = q("[data-word]");
    const countEl = q("[data-count]")[0] as HTMLElement | undefined;
    const path = q("[data-path]")[0];
    const curve = q("[data-curve]")[0] as HTMLElement | undefined;
    const counter = { value: 0 };

    const ctx = gsap.context(() => {
      const enterDur = 0.2;
      const holdDur = 0.65;
      const exitDur = 0.15;
      const slot = enterDur + holdDur + exitDur;
      const countDuration = words.length * slot + 0.08;
      const exitAt = words.length * slot + 0.18;

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          playedThisLoad = true;
          html.classList.remove("is-loading");
          setDone(true);
        },
      });

      gsap.set(words.slice(1), { yPercent: 120, autoAlpha: 0 });

      tl.to(
        counter,
        {
          value: 100,
          duration: countDuration,
          ease: "power2.inOut",
          onUpdate: () => {
            if (countEl) countEl.textContent = String(Math.round(counter.value));
          },
        },
        0
      );

      words.forEach((word, i) => {
        const start = i * slot + 0.03;
        if (i > 0) {
          tl.to(word, { yPercent: 0, autoAlpha: 1, duration: enterDur, ease: "power4.out" }, start);
        }
        if (i < words.length - 1) {
          tl.to(
            word,
            { yPercent: -120, autoAlpha: 0, duration: exitDur, ease: "power3.in" },
            start + enterDur + holdDur
          );
        }
      });

      const dropHeight = curve ? curve.offsetHeight : Math.round(window.innerHeight * 0.12);

      tl.addLabel("exit", exitAt)
        .to(q("[data-content]"), { autoAlpha: 0, y: -36, duration: 0.42, ease: "power2.in" }, "exit")
        .fromTo(path, { attr: { d: FLAT } }, { attr: { d: CURVE }, duration: 0.42, ease: "power2.in" }, "exit")
        .to(
          root,
          { y: () => -(window.innerHeight + dropHeight), duration: 0.78, ease: "power4.inOut" },
          "exit+=0.1"
        )
        .add(() => markIntroDone(), "exit+=0.36");

      // Start on a fresh animation frame so hydration doesn't shorten the first greeting.
      const start = gsap.ticker.add(() => { tl.play(0); }, true);
      return () => gsap.ticker.remove(start);
    }, root);

    return () => {
      ctx.revert();
      html.classList.remove("is-loading");
    };
  }, [pathname]);

  if (done) return null;

  return (
    <div ref={rootRef} className={styles.preloader} data-intro-overlay role="status" aria-label="Loading">
      <div className={styles.content} data-content aria-hidden="true">
        <div className={styles.words}>
          {site.greetings.map((word) => {
            const isIndic = /[^\x00-\x7F]/.test(word);
            return (
              <span className={styles.wordMask} key={word}>
                <span className={styles.word} data-word data-indic={isIndic ? "true" : undefined}>
                  {word}
                </span>
              </span>
            );
          })}
        </div>
        <div className={styles.footer}>
          <span>© {site.brand}</span>
          <span className={styles.count} data-count>
            0
          </span>
        </div>
      </div>

      <svg className={styles.curve} data-curve viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path data-path d={FLAT} />
      </svg>
    </div>
  );
}
