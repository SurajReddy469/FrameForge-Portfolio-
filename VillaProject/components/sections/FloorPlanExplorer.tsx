"use client";
/**
 * Architectural floor-plan drawings generated from the same room data as the 3D model.
 * Selecting a room highlights it; "View in 3D" flies the camera there.
 */
import { useState } from "react";
import { ArrowRight, Box } from "lucide-react";
import { ROOMS, type Room, type RoomId } from "@/lib/villa";
import { useVilla } from "@/stores/useVilla";
import { Magnetic } from "@/components/ui/Magnetic";

type Level = "ground" | "first";
type R4 = [number, number, number, number];

const WALLS: Record<Level, R4[]> = {
  ground: [
    [-10, -5.35, 6, -5],
    [-10.65, -6.2, -10, 7.4],
    [-10, -2.4, -9.55, 2.4],
    [-2.2, -5.25, -1.9, -4.95],
  ],
  first: [
    [-2, -5.35, 14.4, -5],
    [-2.3, -5, -2, 3.5],
    [3.9, -5, 4.05, 1.6],
    [14, 3.4, 14.4, 3.8],
    [-10.65, -6.2, -10, 7.4],
  ],
};

// glazing lines: [x0, z0, x1, z1]
const GLASS: Record<Level, R4[]> = {
  ground: [
    [-10, 6, 6, 6],
    [6, -5, 6, 6],
  ],
  first: [
    [-2, 3.5, 14, 3.5],
    [14, -5, 14, 3.5],
    [-2, 6.3, 6.4, 6.3],
    [6.35, 3.5, 6.35, 6.3],
  ],
};

// furniture hints: rects drawn as fine lines
const FURN: Record<Level, R4[]> = {
  ground: [
    [-4.4, -1.8, -3.4, 1.8],
    [-8, 2.6, -5.2, 3.6],
    [-8.6, -2.6, -3.6, 2.6],
    [-0.45, -1.35, 4.05, -0.15],
    [0.6, 2.9, 3.6, 3.95],
    [-1.6, -4.98, 5.6, -4.35],
    [8, -3.9, 12.1, -2.9],
    [9.1, -1.9, 11.1, -0.9],
    [-9.2, -4.98, -2.8, -3.85],
    ...[11.3, 12.6, 13.9, 15.2].map((x): R4 => [x - 0.37, 10.2, x + 0.37, 12.2]),
  ],
  first: [
    [7.8, -4.85, 10.2, -2.45],
    [4.05, -4.95, 4.7, 0.9],
    [-0.9, -4.92, 2.7, -4.4],
    [-1.92, -4.92, -0.6, -1.8],
    [-0.27, 1.15, 1.47, 2.05],
    [6.8, -5, 11.2, -4.88],
  ],
};

function center(r: Room) {
  return { x: (r.rect[0] + r.rect[2]) / 2, z: (r.rect[1] + r.rect[3]) / 2 };
}

function Plan({ level, active, onPick }: { level: Level; active: RoomId | null; onPick: (r: RoomId) => void }) {
  const [hover, setHover] = useState<RoomId | null>(null);
  const rooms = ROOMS.filter((r) => r.floor === level);
  const ink = "#101010";
  return (
    <svg viewBox="-16.5 -12 36 29" className="h-auto w-full" role="group" aria-label={`${level === "ground" ? "Ground" : "First"} floor plan`}>
      <defs>
        <pattern id={`hatch-${level}`} width="0.35" height="0.35" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="0.35" stroke={ink} strokeWidth="0.06" />
        </pattern>
      </defs>

      {/* site + podium */}
      <rect x={-14} y={-8} width={31} height={22.6} fill="none" stroke={ink} strokeOpacity={0.3} strokeWidth={0.04} />
      {level === "ground" ? (
        <>
          <rect x={-8} y={9} width={18} height={4.5} fill="#626B59" fillOpacity={0.08} stroke={ink} strokeOpacity={0.6} strokeWidth={0.05} />
          <line x1={-8} y1={13.85} x2={10} y2={13.85} stroke={ink} strokeOpacity={0.4} strokeWidth={0.03} strokeDasharray="0.3 0.2" />
          {[-1.5, -1.1, -0.7, -0.3].map((z, i) => (
            <line key={i} x1={-1.5} y1={-8 + z} x2={2.5} y2={-8 + z} stroke={ink} strokeOpacity={0.4} strokeWidth={0.03} />
          ))}
        </>
      ) : (
        <>
          {/* living void below */}
          <rect x={-10} y={-5} width={7.7} height={11} fill="none" stroke={ink} strokeOpacity={0.35} strokeWidth={0.04} strokeDasharray="0.4 0.25" />
          <line x1={-10} y1={-5} x2={-2.3} y2={6} stroke={ink} strokeOpacity={0.2} strokeWidth={0.03} />
          <line x1={-2.3} y1={-5} x2={-10} y2={6} stroke={ink} strokeOpacity={0.2} strokeWidth={0.03} />
          <text x={-6.15} y={0.9} textAnchor="middle" fontSize={0.6} fill={ink} fillOpacity={0.5} letterSpacing={0.12} fontFamily="var(--font-sans)">
            VOID · DOUBLE HEIGHT
          </text>
          {/* cantilever outline */}
          <rect x={6} y={-5} width={8} height={8.5} fill="none" stroke="#B69B74" strokeWidth={0.04} strokeDasharray="0.25 0.2" />
        </>
      )}

      {/* rooms (interactive) */}
      {rooms.map((r) => {
        const [x0, z0, x1, z1] = r.rect;
        const on = active === r.id || hover === r.id;
        return (
          <rect
            key={r.id}
            className="plan-room"
            x={x0}
            y={z0}
            width={x1 - x0}
            height={z1 - z0}
            fill="#B69B74"
            fillOpacity={active === r.id ? 0.24 : on ? 0.13 : 0}
            stroke={on ? "#B69B74" : "none"}
            strokeWidth={0.06}
            tabIndex={0}
            role="button"
            aria-label={`${r.name}, ${r.area} square metres`}
            aria-pressed={active === r.id}
            onMouseEnter={() => setHover(r.id)}
            onMouseLeave={() => setHover(null)}
            onClick={() => onPick(r.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPick(r.id);
              }
            }}
          />
        );
      })}

      {/* room boundaries */}
      {rooms.map((r) => (
        <rect
          key={`b-${r.id}`}
          x={r.rect[0]}
          y={r.rect[1]}
          width={r.rect[2] - r.rect[0]}
          height={r.rect[3] - r.rect[1]}
          fill="none"
          stroke={ink}
          strokeOpacity={0.28}
          strokeWidth={0.03}
          strokeDasharray="0.18 0.14"
          pointerEvents="none"
        />
      ))}

      {/* furniture */}
      {FURN[level].map(([x0, z0, x1, z1], i) => (
        <rect key={i} x={x0} y={z0} width={x1 - x0} height={z1 - z0} fill="none" stroke={ink} strokeOpacity={0.35} strokeWidth={0.03} pointerEvents="none" />
      ))}

      {/* walls */}
      {WALLS[level].map(([x0, z0, x1, z1], i) => (
        <rect key={i} x={x0} y={z0} width={x1 - x0} height={z1 - z0} fill={`url(#hatch-${level})`} stroke={ink} strokeWidth={0.05} pointerEvents="none" />
      ))}
      {/* glazing: double fine line */}
      {GLASS[level].map(([x0, z0, x1, z1], i) => {
        const horiz = z0 === z1;
        return (
          <g key={i} pointerEvents="none">
            <line x1={x0} y1={z0 - (horiz ? 0.06 : 0)} x2={x1} y2={z1 - (horiz ? 0.06 : 0)} stroke={ink} strokeWidth={0.04} transform={horiz ? undefined : "translate(-0.06 0)"} />
            <line x1={x0} y1={z0 + (horiz ? 0.06 : 0)} x2={x1} y2={z1 + (horiz ? 0.06 : 0)} stroke={ink} strokeWidth={0.04} transform={horiz ? undefined : "translate(0.06 0)"} />
          </g>
        );
      })}

      {/* labels */}
      {rooms.map((r) => {
        const c = center(r);
        return (
          <g key={r.id} pointerEvents="none">
            <text x={c.x} y={c.z - 0.1} textAnchor="middle" fontSize={0.62} fill={ink} fontFamily="var(--font-serif)" fontStyle="italic">
              {r.short}
            </text>
            <text x={c.x} y={c.z + 0.65} textAnchor="middle" fontSize={0.4} fill={ink} fillOpacity={0.6} letterSpacing={0.1} fontFamily="var(--font-sans)">
              {r.area} m²
            </text>
          </g>
        );
      })}

      {/* dimension line */}
      <g stroke={ink} strokeWidth={0.03} strokeOpacity={0.7}>
        <line x1={-10.65} y1={-9.8} x2={14.4} y2={-9.8} />
        <line x1={-10.65} y1={-10.1} x2={-10.65} y2={-9.5} />
        <line x1={14.4} y1={-10.1} x2={14.4} y2={-9.5} />
      </g>
      <text x={1.9} y={-10.05} textAnchor="middle" fontSize={0.45} fill={ink} letterSpacing={0.1} fontFamily="var(--font-sans)">
        25.05 m
      </text>
      {/* north arrow */}
      <g transform="translate(17 -9.5)">
        <circle r={0.9} fill="none" stroke={ink} strokeWidth={0.03} />
        <path d="M0 -0.8 L0.3 0.4 L0 0.15 L-0.3 0.4 Z" fill={ink} />
        <text y={-1.15} textAnchor="middle" fontSize={0.45} fill={ink} fontFamily="var(--font-sans)">
          N
        </text>
      </g>
      {/* scale bar */}
      <g transform="translate(-14 15.6)">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={i} y={0} width={1} height={0.18} fill={i % 2 ? "none" : ink} stroke={ink} strokeWidth={0.02} />
        ))}
        <text x={0} y={0.75} fontSize={0.38} fill={ink} fontFamily="var(--font-sans)">
          0
        </text>
        <text x={5} y={0.75} fontSize={0.38} fill={ink} textAnchor="end" fontFamily="var(--font-sans)">
          5 m
        </text>
      </g>
    </svg>
  );
}

export function FloorPlanExplorer() {
  const [level, setLevel] = useState<Level>("ground");
  const [active, setActive] = useState<RoomId | null>(null);
  const enterExplore = useVilla((s) => s.enterExplore);
  const room = active ? ROOMS.find((r) => r.id === active) ?? null : null;

  const total = { ground: 0, first: 0 } as Record<Level, number>;
  ROOMS.forEach((r) => (total[r.floor] += r.interior ? r.area : 0));

  return (
    <section id="floor-plans" className="relative z-10 bg-ivory text-obsidian" aria-labelledby="fp-title">
      <div className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr] md:gap-16">
          <div className="flex flex-col">
            <p className="label text-champagne">Floor Plans</p>
            <h2 id="fp-title" className="display mt-5 text-[clamp(44px,5.6vw,84px)]">
              Two levels,
              <br />
              <em>one gesture.</em>
            </h2>
            <p className="mt-6 max-w-[420px] text-[15px] leading-relaxed text-obsidian/70">
              Select a space on the drawing to see its details, then step inside it in three dimensions.
            </p>

            <div className="mt-10 flex gap-2" role="tablist" aria-label="Level">
              {(["ground", "first"] as Level[]).map((l) => (
                <button
                  key={l}
                  role="tab"
                  type="button"
                  aria-selected={level === l}
                  onClick={() => {
                    setLevel(l);
                    setActive(null);
                  }}
                  className={`label min-h-11 border px-5 text-[10px] transition-colors ${level === l ? "border-obsidian bg-obsidian text-ivory" : "border-obsidian/25 text-obsidian/70 hover:border-obsidian"}`}
                >
                  {l === "ground" ? "Ground Floor" : "First Floor"}
                </button>
              ))}
            </div>

            <ul className="mt-8 border-t border-obsidian/15">
              {ROOMS.filter((r) => r.floor === level).map((r) => (
                <li key={r.id} className="border-b border-obsidian/15">
                  <button
                    type="button"
                    onClick={() => setActive(r.id)}
                    aria-pressed={active === r.id}
                    className={`group flex min-h-12 w-full items-center justify-between py-3 text-left transition-colors ${active === r.id ? "text-obsidian" : "text-obsidian/65 hover:text-obsidian"}`}
                  >
                    <span className="font-serif text-[22px]">
                      {active === r.id && <span className="mr-2 text-champagne">—</span>}
                      {r.name}
                    </span>
                    <span className="label text-[10px] tabular-nums">{r.area} m²</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-8 min-h-[150px]">
              {room ? (
                <div key={room.id} className="reveal-in">
                  <p className="text-[15px] leading-relaxed text-obsidian/75">{room.blurb}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Magnetic>
                      <button type="button" className="btn btn-dark" onClick={() => enterExplore(room.id)}>
                        View in 3D <ArrowRight size={14} strokeWidth={1.5} />
                      </button>
                    </Magnetic>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Magnetic>
                    <button type="button" className="btn btn-dark" onClick={() => enterExplore(null)}>
                      <Box size={14} strokeWidth={1.5} /> Exterior view
                    </button>
                  </Magnetic>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="relative border border-obsidian/15 bg-[#f7f5ef] p-3 md:p-6">
              <Plan level={level} active={active} onPick={setActive} />
              <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-obsidian/15 pt-3">
                <div>
                  <p className="label text-[10px] text-obsidian/60">AURELIA — The Private Residence</p>
                  <p className="font-serif text-[20px]">{level === "ground" ? "Ground Floor Plan" : "First Floor Plan"}</p>
                </div>
                <div className="flex gap-6 text-right">
                  <div>
                    <p className="label text-[9px] text-obsidian/55">Interior</p>
                    <p className="font-serif text-[18px] tabular-nums">{total[level]} m²</p>
                  </div>
                  <div>
                    <p className="label text-[9px] text-obsidian/55">Level</p>
                    <p className="font-serif text-[18px] tabular-nums">{level === "ground" ? "+0.40" : "+4.00"}</p>
                  </div>
                  <div>
                    <p className="label text-[9px] text-obsidian/55">Sheet</p>
                    <p className="font-serif text-[18px]">{level === "ground" ? "A-101" : "A-102"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
