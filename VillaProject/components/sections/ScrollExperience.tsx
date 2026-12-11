"use client";
/**
 * Scroll-driven cinematic story (8 scenes). ScrollTrigger maps scroll progress to
 * transient.story, which the CameraController turns into camera moves. Text panels
 * fade/slide from the same value each frame without React re-renders; line reveals
 * fire once per active scene.
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Box } from "lucide-react";
import { BRAND, ROOM_BY_ID, STORY } from "@/lib/villa";
import { scrollToEl, scrollToScene } from "@/lib/scroll";
import { transient, useVilla } from "@/stores/useVilla";
import { Magnetic } from "@/components/ui/Magnetic";
import { DayNightToggle } from "@/components/ui/DayNightToggle";

gsap.registerPlugin(ScrollTrigger);

const N = STORY.length;

function Lines({ text, className }: { text: string; className?: string }) {
  // split headline into two balanced lines for the mask reveal
  const words = text.split(" ");
  const mid = Math.ceil(words.length / 2);
  const parts = words.length > 3 ? [words.slice(0, mid).join(" "), words.slice(mid).join(" ")] : [text];
  return (
    <span className={className}>
      {parts.map((p, i) => (
        <span key={i} className="reveal-line">
          <span>{p}</span>
        </span>
      ))}
    </span>
  );
}

export function ScrollExperience() {
  const container = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const fill = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const storyIndex = useVilla((s) => s.storyIndex);
  const setStoryIndex = useVilla((s) => s.setStoryIndex);
  const loaded = useVilla((s) => s.loaded);
  const enterExplore = useVilla((s) => s.enterExplore);
  const mode = useVilla((s) => s.mode);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        transient.story = self.progress * (N - 1);
      },
    });
    const cover = ScrollTrigger.create({
      trigger: "#floor-plans",
      start: "top top",
      end: "max",
      onToggle: (self) => useVilla.getState().setSceneCovered(self.isActive),
    });

    let raf = 0;
    let lastIdx = -1;
    const loop = () => {
      const s = transient.story;
      panels.current.forEach((p, i) => {
        if (!p) return;
        const c = i + 0.16;
        const d = s - c;
        const o = Math.max(0, 1 - Math.max(0, Math.abs(d) - 0.2) / 0.22);
        p.style.opacity = String(o);
        p.style.transform = `translate3d(0, ${(-d * 70).toFixed(1)}px, 0)`;
        p.style.visibility = o > 0.01 ? "visible" : "hidden";
      });
      const idx = Math.min(N - 1, Math.max(0, Math.floor(s + 0.5)));
      if (idx !== lastIdx) {
        lastIdx = idx;
        setStoryIndex(idx);
      }
      if (fill.current) fill.current.style.transform = `scaleY(${s / (N - 1)})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      st.kill();
      cover.kill();
      cancelAnimationFrame(raf);
    };
  }, [setStoryIndex]);

  // refresh trigger positions once fonts/layout settle
  useEffect(() => {
    if (loaded) ScrollTrigger.refresh();
  }, [loaded]);

  const align = STORY[storyIndex]?.align;

  return (
    <section id="story" ref={container} aria-label="The residence, scene by scene" style={{ height: `${N * 130}svh` }}>
      <div
        ref={scrim}
        className={`scrim ${align === "right" ? "is-right" : align === "center" ? "is-center" : ""}`}
        style={{ opacity: mode === "explore" ? 0 : 1 }}
        aria-hidden
      />
      <div className="sticky top-0 z-[2] h-[100svh] overflow-hidden">
        {STORY.map((sc, i) => {
          const active = loaded && storyIndex === i;
          const room = sc.room ? ROOM_BY_ID[sc.room] : null;
          if (i === 0) {
            return (
              <div
                key={sc.id}
                ref={(el) => {
                  panels.current[i] = el;
                }}
                className={`absolute inset-0 flex flex-col justify-end px-6 pb-[max(env(safe-area-inset-bottom),28px)] md:px-12 md:pb-14 ${active ? "is-active" : ""}`}
              >
                <p className="label fade-up mb-5 text-champagne">
                  {sc.index} — {sc.eyebrow}
                </p>
                <h1 className="display text-[clamp(64px,15vw,220px)] tracking-[0.14em]">
                  <span className="reveal-line">
                    <span>{BRAND.name}</span>
                  </span>
                </h1>
                <div className="mt-4 flex flex-col gap-8 md:mt-2 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="label fade-up text-ivory/90">{BRAND.project}</p>
                    <p className="fade-up mt-3 font-serif text-[clamp(22px,2.4vw,32px)] italic text-ivory/85">{sc.body}</p>
                  </div>
                  <div className="fade-up flex flex-wrap items-center gap-3">
                    <Magnetic>
                      <button type="button" className="btn btn-solid" onClick={() => enterExplore(null)}>
                        <Box size={14} strokeWidth={1.5} /> Explore Residence
                      </button>
                    </Magnetic>
                    <Magnetic>
                      <button type="button" className="btn" onClick={() => scrollToScene(1)}>
                        Discover Architecture
                      </button>
                    </Magnetic>
                  </div>
                </div>
                <div className="fade-up mt-10 hidden items-center gap-4 md:flex">
                  <div className="scroll-cue" />
                  <span className="label text-ivory/60">Scroll to enter</span>
                </div>
              </div>
            );
          }
          const pos =
            sc.align === "right"
              ? "items-end text-right md:pr-24"
              : sc.align === "center"
                ? "items-center text-center"
                : "items-start text-left";
          return (
            <div
              key={sc.id}
              ref={(el) => {
                panels.current[i] = el;
              }}
              className={`invisible absolute inset-0 flex flex-col justify-end px-6 pb-[max(env(safe-area-inset-bottom),32px)] md:justify-center md:px-12 md:pb-0 ${pos} ${active ? "is-active" : ""}`}
              style={{ opacity: 0 }}
              aria-hidden={!active}
            >
              <div className={`max-w-[620px] ${sc.align === "center" ? "mx-auto" : ""}`}>
                <p className="label fade-up mb-6 text-champagne">
                  {sc.index} — {sc.eyebrow}
                </p>
                <h2 className="display text-[clamp(40px,6.4vw,96px)]">
                  <Lines text={sc.title} />
                </h2>
                <p className={`fade-up mt-6 max-w-[440px] text-[15px] leading-relaxed text-ivory/80 md:text-[16px] ${sc.align === "right" ? "ml-auto" : sc.align === "center" ? "mx-auto" : ""}`}>
                  {sc.body}
                </p>
                {room && (
                  <p className="fade-up label mt-4 text-stone/70">
                    {room.area} m² · {room.floor === "ground" ? "Ground floor" : "First floor"}
                  </p>
                )}
                <div className={`fade-up mt-8 flex flex-wrap gap-3 ${sc.align === "right" ? "justify-end" : sc.align === "center" ? "justify-center" : ""}`}>
                  {room && (
                    <Magnetic>
                      <button type="button" className="btn" onClick={() => enterExplore(room.id)}>
                        Explore this space <ArrowRight size={14} strokeWidth={1.5} />
                      </button>
                    </Magnetic>
                  )}
                  {sc.id === "architecture" && (
                    <Magnetic>
                      <button type="button" className="btn" onClick={() => enterExplore(null)}>
                        Orbit the villa <ArrowRight size={14} strokeWidth={1.5} />
                      </button>
                    </Magnetic>
                  )}
                  {sc.id === "invitation" && (
                    <>
                      <Magnetic>
                        <button type="button" className="btn btn-solid" onClick={() => scrollToEl("viewing")}>
                          Book a Private Viewing
                        </button>
                      </Magnetic>
                      <Magnetic>
                        <button type="button" className="btn" onClick={() => scrollToEl("floor-plans")}>
                          View Floor Plans
                        </button>
                      </Magnetic>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* scene progress indicator */}
        <nav aria-label="Story scenes" className="absolute right-4 top-1/2 hidden -translate-y-1/2 md:right-8 md:block">
          <div className="relative flex flex-col items-end gap-4 pr-4">
            <div className="absolute right-0 top-0 h-full w-px bg-ivory/15">
              <div ref={fill} className="h-full w-px origin-top bg-champagne" style={{ transform: "scaleY(0)" }} />
            </div>
            {STORY.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => scrollToScene(i)}
                className="group flex items-center gap-3"
                aria-label={`Scene ${sc.index}: ${sc.eyebrow}`}
                aria-current={storyIndex === i ? "step" : undefined}
              >
                <span
                  className="label translate-x-2 text-[10px] text-ivory/70 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {sc.eyebrow}
                </span>
                <span className={`label text-[10px] tabular-nums ${storyIndex === i ? "text-champagne" : "text-ivory/40"}`}>{sc.index}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="absolute right-5 top-[calc(var(--nav-h)+10px)] md:right-10">
          <div className="hidden md:block">
            <DayNightToggle />
          </div>
          <div className="md:hidden">
            <DayNightToggle compact />
          </div>
        </div>
      </div>
    </section>
  );
}
