/**
 * Tiny coordination helper: the Preloader calls markIntroDone() when it is
 * finished (or skipped), and anything that should wait for it (Hero intro,
 * Lenis) uses whenIntroDone().
 */
const EVENT = "intro:done";

export function markIntroDone() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event(EVENT));
}

export function isIntroDone() {
  return document.documentElement.dataset.intro === "done";
}

/** Runs cb once the intro is done. Returns a cleanup function. */
export function whenIntroDone(cb: () => void) {
  if (isIntroDone()) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}
