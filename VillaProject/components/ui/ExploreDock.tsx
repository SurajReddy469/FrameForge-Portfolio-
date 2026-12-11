"use client";
/**
 * Explore-mode controls: back to story, floor selector, room navigation (with prev/next),
 * camera reset, fullscreen, day/night, sound and the active room card.
 */
import { useEffect, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import { ROOMS, ROOM_BY_ID, type FloorId } from "@/lib/villa";
import { useVilla } from "@/stores/useVilla";
import { DayNightToggle } from "./DayNightToggle";
import { AudioToggle } from "./AudioToggle";

const FLOORS: { id: FloorId; label: string }[] = [
  { id: "exterior", label: "Exterior" },
  { id: "ground", label: "Ground" },
  { id: "first", label: "First" },
];

export function ExploreDock() {
  const mode = useVilla((s) => s.mode);
  const floor = useVilla((s) => s.floor);
  const activeRoom = useVilla((s) => s.activeRoom);
  const hovered = useVilla((s) => s.hoveredRoom);
  const setFloor = useVilla((s) => s.setFloor);
  const selectRoom = useVilla((s) => s.selectRoom);
  const exitExplore = useVilla((s) => s.exitExplore);
  const [fs, setFs] = useState(false);
  const canFs = useSyncExternalStore(
    noopSubscribe,
    () => !!document.documentElement.requestFullscreen,
    () => false,
  );

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const step = (dir: 1 | -1) => {
    const i = activeRoom ? ROOMS.findIndex((r) => r.id === activeRoom) : dir === 1 ? -1 : 0;
    const next = ROOMS[(i + dir + ROOMS.length) % ROOMS.length];
    selectRoom(next.id);
  };

  useEffect(() => {
    if (mode !== "explore") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* refused by the browser or the embedding frame */
    }
  };

  const open = mode === "explore";
  const room = activeRoom ? ROOM_BY_ID[activeRoom] : null;
  const hint = hovered ? ROOM_BY_ID[hovered] : null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-700 ${open ? "opacity-100" : "opacity-0"}`}
      aria-hidden={!open}
      inert={!open}
    >
      {/* top-left: back */}
      <div className="pointer-events-auto absolute left-5 top-[calc(var(--nav-h)+8px)] flex items-center gap-3 md:left-10">
        <button
          type="button"
          className="btn !min-h-11 !px-4"
          onClick={() => {
            if (room) selectRoom(null);
            else exitExplore();
          }}
        >
          <ArrowLeft size={14} strokeWidth={1.5} /> {room ? "All spaces" : "Back to story"}
        </button>
      </div>

      {/* right rail: tools */}
      <div className="pointer-events-auto absolute right-5 top-[calc(var(--nav-h)+8px)] flex flex-col items-end gap-2 md:right-10">
        <DayNightToggle compact />
        <button
          type="button"
          className="icon-btn"
          onClick={() => window.dispatchEvent(new Event("villa:reset"))}
          aria-label="Reset camera"
          title="Reset camera"
        >
          <RotateCcw size={16} strokeWidth={1.4} />
        </button>
        {canFs && (
          <button type="button" className="icon-btn" onClick={toggleFs} aria-pressed={fs} aria-label={fs ? "Exit fullscreen" : "Enter fullscreen"} title="Fullscreen">
            {fs ? <Minimize2 size={16} strokeWidth={1.4} /> : <Maximize2 size={16} strokeWidth={1.4} />}
          </button>
        )}
        <div className="md:hidden">
          <AudioToggle />
        </div>
      </div>

      {/* room card */}
      <div
        className={`glass pointer-events-auto absolute bottom-[172px] left-5 right-5 max-w-[340px] p-4 transition-all duration-700 md:bottom-auto md:right-auto md:left-10 md:top-[calc(var(--nav-h)+68px)] md:p-6 ${room || hint ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
        aria-live="polite"
      >
        {(room ?? hint) && (
          <>
            <p className="label text-champagne">
              {(room ?? hint)!.floor === "ground" ? "Ground floor" : "First floor"} · {(room ?? hint)!.area} m²
            </p>
            <h3 className="display mt-2 text-[28px] md:mt-3 md:text-[40px]">{(room ?? hint)!.name}</h3>
            <p className="mt-3 hidden text-[14px] leading-relaxed text-ivory/75 md:block">{(room ?? hint)!.blurb}</p>
            {!room && <p className="label mt-4 text-ivory/50">Click to enter</p>}
          </>
        )}
      </div>

      {/* bottom dock */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-3 md:bottom-8">
        <div className="glass flex max-w-full items-center gap-1 rounded-full p-1">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFloor(f.id)}
              aria-pressed={!activeRoom && floor === f.id}
              className={`label min-h-10 rounded-full px-4 text-[10px] transition-colors md:px-5 ${!activeRoom && floor === f.id ? "bg-ivory text-obsidian" : "text-ivory/75 hover:text-ivory"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="glass flex max-w-full items-center gap-1 rounded-full p-1">
          <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ivory/80 hover:text-ivory" onClick={() => step(-1)} aria-label="Previous space">
            <ChevronLeft size={16} strokeWidth={1.4} />
          </button>
          <div className="flex snap-x gap-1 overflow-x-auto [scrollbar-width:none]">
            {ROOMS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRoom(r.id)}
                aria-pressed={activeRoom === r.id}
                className={`label min-h-10 shrink-0 snap-start rounded-full px-3.5 text-[10px] transition-colors md:px-4 ${activeRoom === r.id ? "bg-champagne text-obsidian" : "text-ivory/75 hover:text-ivory"}`}
              >
                {r.short}
              </button>
            ))}
          </div>
          <button type="button" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-ivory/80 hover:text-ivory" onClick={() => step(1)} aria-label="Next space">
            <ChevronRight size={16} strokeWidth={1.4} />
          </button>
        </div>
        <p className="label hidden text-[9px] text-ivory/45 md:block">
          Drag to orbit · Scroll to zoom · Double-click to focus a detail · ← → between spaces · Esc to go back
        </p>
        <p className="label text-[9px] text-ivory/45 md:hidden">Drag to orbit · Pinch to zoom · Double-tap to focus</p>
      </div>
    </div>
  );
}
