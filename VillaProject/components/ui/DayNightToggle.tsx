"use client";
import { Moon, Sun } from "lucide-react";
import { useVilla } from "@/stores/useVilla";

/** Day / night switch. The lighting transition itself is animated in EnvironmentLighting. */
export function DayNightToggle({ compact = false }: { compact?: boolean }) {
  const night = useVilla((s) => s.night);
  const toggle = useVilla((s) => s.toggleNight);
  if (compact) {
    return (
      <button type="button" className="icon-btn" onClick={toggle} aria-pressed={night} aria-label={night ? "Switch to day" : "Switch to night"} title={night ? "Day" : "Night"}>
        {night ? <Sun size={16} strokeWidth={1.4} /> : <Moon size={16} strokeWidth={1.4} />}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={night}
      aria-label={night ? "Switch to day" : "Switch to night"}
      className="group relative flex h-11 items-center gap-3 rounded-full border border-ivory/20 bg-obsidian/30 pl-1.5 pr-4 backdrop-blur-md transition-colors hover:border-champagne"
    >
      <span className="relative flex h-8 w-14 items-center rounded-full bg-ivory/10">
        <span
          className={`absolute top-1 grid h-6 w-6 place-items-center rounded-full bg-ivory text-obsidian transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${night ? "translate-x-7" : "translate-x-1"}`}
        >
          {night ? <Moon size={12} strokeWidth={1.6} /> : <Sun size={12} strokeWidth={1.6} />}
        </span>
      </span>
      <span className="label text-[10px]">{night ? "Night" : "Day"}</span>
    </button>
  );
}
