"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { LOAD_TASKS, loadProgress, transient, useVilla } from "@/stores/useVilla";
import { VillaElevation } from "./VillaElevation";

/**
 * Cinematic loader. The percentage is the share of real loading steps that have
 * finished (fonts, scene code, each procedural texture, shader compilation and
 * the first rendered frame) — there are no artificial delays.
 */
export function LoadingScreen() {
  const done = useVilla((s) => s.done);
  const finishLoading = useVilla((s) => s.finishLoading);
  const target = loadProgress(done);
  const [shown, setShown] = useState(0);
  const [gone, setGone] = useState(false);
  const counter = useRef({ v: 0 });
  const root = useRef<HTMLDivElement>(null);

  // ease the displayed number toward the real value
  useEffect(() => {
    const t = gsap.to(counter.current, {
      v: target,
      duration: transient.reducedMotion ? 0.01 : 0.6,
      ease: "power2.out",
      onUpdate: () => setShown(counter.current.v),
    });
    return () => {
      t.kill();
    };
  }, [target]);

  const complete = Object.keys(done).length === LOAD_TASKS.length;

  const exiting = useRef(false);
  useEffect(() => {
    if (!complete || shown < 0.999 || exiting.current) return;
    const el = root.current;
    if (!el) return;
    exiting.current = true;
    // runs once; not killed on re-render so the curtain always finishes
    gsap
      .timeline({ onComplete: () => setGone(true) })
      .to(el.querySelectorAll("[data-fade]"), { opacity: 0, y: -12, duration: 0.6, stagger: 0.05, ease: "power2.in" })
      .add(() => finishLoading(), "-=0.1")
      .to(el, { yPercent: -100, duration: transient.reducedMotion ? 0.01 : 1.2, ease: "expo.inOut" }, "-=0.05");
  }, [complete, shown, finishLoading]);

  if (gone) return null;
  const pct = Math.round(shown * 100);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[80] flex flex-col bg-obsidian text-ivory"
      role="progressbar"
      aria-label="Loading the residence"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="flex items-center justify-between px-6 pt-6 md:px-12 md:pt-10" data-fade>
        <span className="label text-stone/70">The Private Residence</span>
        <span className="label text-stone/70">Est. MMXXVI</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-[760px] text-champagne/80" data-fade>
          <VillaElevation progress={shown} className="h-auto w-full" />
        </div>
        <h1 className="display mt-10 text-[clamp(44px,9vw,120px)] tracking-[0.28em] pl-[0.28em]" data-fade>
          AURELIA
        </h1>
      </div>
      <div className="px-6 pb-8 md:px-12 md:pb-12" data-fade>
        <div className="flex items-end justify-between">
          <span className="label text-stone/60">Preparing the residence</span>
          <span className="display text-[clamp(36px,5vw,64px)] tabular-nums leading-none">
            {String(pct).padStart(3, "0")}
            <span className="text-champagne">%</span>
          </span>
        </div>
        <div className="mt-4 h-px w-full bg-ivory/15">
          <div className="h-px origin-left bg-champagne" style={{ transform: `scaleX(${shown})` }} />
        </div>
      </div>
    </div>
  );
}
