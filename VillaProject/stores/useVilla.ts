import { create } from "zustand";
import type { FloorId, RoomId } from "@/lib/villa";

export type Mode = "story" | "explore";
export type Quality = "high" | "low";

/**
 * Real loading steps. Progress is the share of these that have actually finished —
 * nothing here is timed or faked.
 */
export const LOAD_TASKS = [
  "fonts",
  "scene-code",
  "tex-travertine",
  "tex-concrete",
  "tex-oak",
  "tex-marble",
  "tex-basalt",
  "tex-lawn",
  "tex-plaster",
  "tex-mosaic",
  "shaders",
  "first-frame",
] as const;
export type LoadTask = (typeof LOAD_TASKS)[number];

interface VillaState {
  mode: Mode;
  floor: FloorId;
  activeRoom: RoomId | null;
  hoveredRoom: RoomId | null;
  night: boolean;
  menuOpen: boolean;
  storyIndex: number;
  quality: Quality;
  webgl: boolean | null;
  done: Partial<Record<LoadTask, true>>;
  loaded: boolean;
  audioOn: boolean;
  sceneCovered: boolean;

  enterExplore: (room?: RoomId | null) => void;
  exitExplore: () => void;
  setFloor: (f: FloorId) => void;
  selectRoom: (r: RoomId | null) => void;
  setHovered: (r: RoomId | null) => void;
  toggleNight: () => void;
  setMenu: (open: boolean) => void;
  setStoryIndex: (i: number) => void;
  setQuality: (q: Quality) => void;
  setWebgl: (ok: boolean) => void;
  complete: (t: LoadTask) => void;
  finishLoading: () => void;
  setAudio: (on: boolean) => void;
  setSceneCovered: (c: boolean) => void;
}

export const useVilla = create<VillaState>((set) => ({
  mode: "story",
  floor: "exterior",
  activeRoom: null,
  hoveredRoom: null,
  night: false,
  menuOpen: false,
  storyIndex: 0,
  quality: "high",
  webgl: null,
  done: {},
  loaded: false,
  audioOn: false,
  sceneCovered: false,

  enterExplore: (room = null) =>
    set({ mode: "explore", activeRoom: room, floor: "exterior", menuOpen: false, hoveredRoom: null }),
  exitExplore: () => set({ mode: "story", activeRoom: null, floor: "exterior", hoveredRoom: null }),
  setFloor: (floor) => set({ floor, activeRoom: null }),
  selectRoom: (activeRoom) => set({ activeRoom, hoveredRoom: null }),
  setHovered: (hoveredRoom) => set({ hoveredRoom }),
  toggleNight: () => set((s) => ({ night: !s.night })),
  setMenu: (menuOpen) => set({ menuOpen }),
  setStoryIndex: (storyIndex) => set({ storyIndex }),
  setQuality: (quality) => set({ quality }),
  setWebgl: (webgl) => set({ webgl }),
  complete: (t) => set((s) => (s.done[t] ? s : { done: { ...s.done, [t]: true } })),
  finishLoading: () => set({ loaded: true }),
  setAudio: (audioOn) => set({ audioOn }),
  setSceneCovered: (sceneCovered) => set({ sceneCovered }),
}));

export const loadProgress = (done: VillaState["done"]) =>
  Object.keys(done).length / LOAD_TASKS.length;

/**
 * Per-frame values that must NOT trigger React renders. Written by scroll/pointer
 * handlers and GSAP, read inside useFrame.
 */
export const transient = {
  /** story position: 0 … STORY.length - 1 (float) */
  story: 0,
  /** normalised pointer, -1 … 1 */
  pointer: { x: 0, y: 0 },
  /** animated 0 (day) … 1 (night) */
  nightMix: 0,
  reducedMotion: false,
  isMobile: false,
};
