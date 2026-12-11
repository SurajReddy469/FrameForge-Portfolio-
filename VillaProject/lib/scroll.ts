import type Lenis from "lenis";
import { STORY } from "./villa";

/** Shared Lenis instance (set by useLenis) so any component can navigate. */
export const lenisRef: { current: Lenis | null } = { current: null };

export function scrollToY(y: number, immediate = false) {
  if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate, duration: 2.2, force: true });
  else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
}

export function scrollToEl(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  scrollToY(el.getBoundingClientRect().top + window.scrollY);
}

/** scroll offset at which story scene i is resting */
export function storySceneY(i: number) {
  const el = document.getElementById("story");
  if (!el) return 0;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const range = el.offsetHeight - window.innerHeight;
  const s = i === 0 ? 0 : Math.min(i + 0.12, STORY.length - 1);
  return top + (range * s) / (STORY.length - 1);
}

export function scrollToScene(i: number) {
  scrollToY(storySceneY(i));
}
