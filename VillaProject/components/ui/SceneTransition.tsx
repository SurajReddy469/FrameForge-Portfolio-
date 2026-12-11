"use client";
import { useEffect, useRef } from "react";
import { HAS_RENDERED_ASSETS, SCENE_ASSETS } from "@/lib/assets";
import { STORY } from "@/lib/villa";
import { transient, useVilla } from "@/stores/useVilla";

/**
 * Cinematic layer of the hybrid renderer. For any story scene that has a pre-rendered
 * still or video in lib/assets.ts it cross-fades that media over the live 3D view
 * while the scene is on screen; videos are scrubbed by scroll progress.
 * With no rendered assets configured (current state) it renders nothing and the
 * live WebGL scene is shown everywhere.
 */
export function SceneTransition() {
  const mode = useVilla((s) => s.mode);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (!HAS_RENDERED_ASSETS) return;
    let raf = 0;
    const loop = () => {
      const s = transient.story;
      STORY.forEach((sc, i) => {
        const el = refs.current[i];
        if (!el) return;
        const o = Math.max(0, 1 - Math.max(0, Math.abs(s - (i + 0.16)) - 0.2) / 0.25);
        el.style.opacity = String(o);
        const v = vids.current[i];
        if (v && v.duration && o > 0) v.currentTime = Math.min(Math.max(s - i, 0), 1) * v.duration;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (!HAS_RENDERED_ASSETS || mode === "explore") return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden>
      {STORY.map((sc, i) => {
        const a = SCENE_ASSETS[sc.id];
        if (!a?.image && !a?.video) return null;
        return (
          <div key={sc.id} ref={(el) => { refs.current[i] = el; }} className="absolute inset-0 opacity-0">
            {a.video ? (
              <video ref={(el) => { vids.current[i] = el; }} src={`/${a.video}`} muted playsInline preload="auto" className="h-full w-full object-cover" />
            ) : (
              <picture>
                {a.imageMobile && <source media="(max-aspect-ratio: 1/1)" srcSet={`/${a.imageMobile}`} />}
                <img src={`/${a.image}`} alt={a.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </picture>
            )}
          </div>
        );
      })}
    </div>
  );
}
