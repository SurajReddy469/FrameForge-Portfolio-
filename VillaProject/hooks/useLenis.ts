"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lenisRef } from "@/lib/scroll";
import { transient, useVilla } from "@/stores/useVilla";

gsap.registerPlugin(ScrollTrigger);

/** Lenis smooth scrolling synchronised with GSAP ScrollTrigger. Disabled for reduced motion. */
export function useLenis() {
  const mode = useVilla((s) => s.mode);
  const menuOpen = useVilla((s) => s.menuOpen);
  const loaded = useVilla((s) => s.loaded);

  useEffect(() => {
    if (transient.reducedMotion) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // lock page scroll while loading, exploring or in the menu
  useEffect(() => {
    const lock = mode === "explore" || menuOpen || !loaded;
    const l = lenisRef.current;
    if (l) {
      if (lock) l.stop();
      else l.start();
    }
    document.documentElement.style.overflow = lock ? "hidden" : "";
  }, [mode, menuOpen, loaded]);
}
