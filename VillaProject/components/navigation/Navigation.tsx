"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { scrollToEl, scrollToScene } from "@/lib/scroll";
import { BRAND, STORY } from "@/lib/villa";
import { transient, useVilla } from "@/stores/useVilla";
import { Magnetic } from "@/components/ui/Magnetic";
import { AudioToggle } from "@/components/ui/AudioToggle";

const LINKS = [
  { label: "Residence", go: () => scrollToScene(0) },
  { label: "Architecture", go: () => scrollToScene(1) },
  { label: "Interiors", go: () => scrollToScene(2) },
  { label: "Floor Plans", go: () => scrollToEl("floor-plans") },
];

function leaveExplore() {
  const s = useVilla.getState();
  if (s.mode === "explore") s.exitExplore();
  s.setMenu(false);
}

export function Navigation() {
  const menuOpen = useVilla((s) => s.menuOpen);
  const setMenu = useVilla((s) => s.setMenu);
  const storyIndex = useVilla((s) => s.storyIndex);
  const mode = useVilla((s) => s.mode);
  const covered = useVilla((s) => s.sceneCovered);
  const solid = covered && mode === "story" && !menuOpen;

  const current = mode === "explore" ? -1 : storyIndex === 0 ? 0 : storyIndex === 1 ? 1 : storyIndex >= 2 && storyIndex <= 6 ? 2 : -1;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex h-[var(--nav-h)] items-center justify-between px-5 transition-colors duration-500 md:px-10 ${solid ? "border-b border-ivory/10 bg-obsidian/85 backdrop-blur-md" : "border-b border-transparent"}`}
      >
        <button
          type="button"
          onClick={() => {
            leaveExplore();
            scrollToScene(0);
          }}
          className="display text-[22px] tracking-[0.34em] md:text-[26px]"
          aria-label={`${BRAND.name} — back to top`}
        >
          {BRAND.name}
        </button>

        <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
          <ul className="flex items-center gap-10">
            {LINKS.map((l, i) => (
              <li key={l.label}>
                <button
                  type="button"
                  aria-current={current === i}
                  className="label link-underline text-ivory/80 transition-colors hover:text-ivory"
                  onClick={() => {
                    leaveExplore();
                    l.go();
                  }}
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <AudioToggle />
          </div>
          <div className="hidden sm:block">
          <Magnetic>
            <button
              type="button"
              className="btn btn-solid !min-h-11 !px-5"
              onClick={() => {
                leaveExplore();
                scrollToEl("viewing");
              }}
            >
              Book a Private Viewing
            </button>
          </Magnetic>
          </div>
          <button
            type="button"
            onClick={() => setMenu(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="group relative grid h-11 w-11 place-items-center rounded-full border border-ivory/25 bg-obsidian/30 backdrop-blur-md transition-colors hover:border-champagne"
          >
            <span
              className={`absolute h-px w-4 bg-ivory transition-transform duration-500 ${menuOpen ? "rotate-45" : "-translate-y-[3px]"}`}
            />
            <span
              className={`absolute h-px w-4 bg-ivory transition-transform duration-500 ${menuOpen ? "-rotate-45" : "translate-y-[3px]"}`}
            />
          </button>
        </div>
      </header>
      <FullscreenMenu />
    </>
  );
}

function FullscreenMenu() {
  const open = useVilla((s) => s.menuOpen);
  const root = useRef<HTMLDivElement>(null);
  const enterExplore = useVilla((s) => s.enterExplore);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = el.querySelectorAll("[data-menu-item]");
    const d = transient.reducedMotion ? 0.01 : 1;
    if (open) {
      gsap.set(el, { visibility: "visible" });
      gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 * d, ease: "expo.inOut" });
      gsap.fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 1.0 * d, stagger: 0.045, ease: "expo.out", delay: 0.35 * d });
      (el.querySelector("button") as HTMLButtonElement | null)?.focus({ preventScroll: true });
    } else {
      gsap.to(el, {
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.7 * d,
        ease: "expo.inOut",
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
        },
      });
    }
  }, [open]);

  const close = () => useVilla.getState().setMenu(false);

  return (
    <div
      id="site-menu"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      className="invisible fixed inset-0 z-40 flex flex-col bg-obsidian/95 backdrop-blur-xl"
      style={{ clipPath: "inset(0% 0% 100% 0%)" }}
    >
      <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 gap-10 overflow-y-auto px-6 pb-10 pt-[calc(var(--nav-h)+24px)] md:grid-cols-[1.4fr_1fr] md:px-10">
        <ol className="flex flex-col justify-center">
          {STORY.map((s, i) => (
            <li key={s.id} className="overflow-hidden border-b border-ivory/10">
              <button
                type="button"
                data-menu-item
                onClick={() => {
                  leaveExplore();
                  scrollToScene(i);
                }}
                className="group flex w-full items-baseline gap-5 py-2.5 text-left md:py-3"
              >
                <span className="label w-8 text-champagne">{s.index}</span>
                <span className="display text-[clamp(30px,4.6vw,64px)] text-ivory/85 transition-all duration-500 group-hover:translate-x-3 group-hover:text-ivory group-hover:italic">
                  {s.eyebrow}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex flex-col justify-end gap-8 md:justify-center">
          <div className="overflow-hidden">
            <div data-menu-item className="flex flex-col gap-3">
              <button
                type="button"
                className="btn self-start"
                onClick={() => {
                  close();
                  enterExplore(null);
                }}
              >
                Explore in 3D
              </button>
              <button
                type="button"
                className="btn self-start"
                onClick={() => {
                  leaveExplore();
                  scrollToEl("floor-plans");
                }}
              >
                Floor Plans
              </button>
              <button
                type="button"
                className="btn btn-solid self-start"
                onClick={() => {
                  leaveExplore();
                  scrollToEl("viewing");
                }}
              >
                Book a Private Viewing
              </button>
            </div>
          </div>
          <div className="overflow-hidden">
            <div data-menu-item className="space-y-2 text-sm text-stone/80">
              <p className="label text-champagne">Private Office</p>
              <p>Viewings by appointment only.</p>
              <p>viewings@aurelia.example</p>
            </div>
          </div>
          <div className="md:hidden">
            <AudioToggle />
          </div>
        </div>
      </div>
    </div>
  );
}
