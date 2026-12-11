"use client";
import { useEffect } from "react";
import { transient, useVilla } from "@/stores/useVilla";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Device detection, pointer tracking, font loading and keyboard shortcuts. */
export function useBoot() {
  const setWebgl = useVilla((s) => s.setWebgl);
  const complete = useVilla((s) => s.complete);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    transient.reducedMotion = rm.matches;
    transient.isMobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const onRm = () => (transient.reducedMotion = rm.matches);
    rm.addEventListener("change", onRm);
    setWebgl(hasWebGL());

    document.fonts.ready.then(() => complete("fonts"));

    const onMove = (e: PointerEvent) => {
      transient.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      transient.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onKey = (e: KeyboardEvent) => {
      const s = useVilla.getState();
      if (e.key === "Escape") {
        if (s.menuOpen) s.setMenu(false);
        else if (s.mode === "explore") {
          if (s.activeRoom) s.selectRoom(null);
          else if (s.floor !== "exterior") s.setFloor("exterior");
          else s.exitExplore();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      rm.removeEventListener("change", onRm);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [setWebgl, complete]);
}
