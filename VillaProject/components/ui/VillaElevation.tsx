/**
 * South elevation of the villa as a single-weight architectural line drawing.
 * Used by the loader (drawn with real progress) and the no-WebGL fallback.
 */
type Seg = [number, number, number, number];

// metres → drawing units (x: −12…18, y: −1…9)
const X = (x: number) => (x + 12) * 10;
const Y = (y: number) => (9 - y) * 10;

const rect = (x0: number, y0: number, x1: number, y1: number): Seg[] => [
  [x0, y0, x1, y0],
  [x1, y0, x1, y1],
  [x1, y1, x0, y1],
  [x0, y1, x0, y0],
];

const SEGMENTS: Seg[] = [
  // ground line + podium
  [-12, -0.6, 18, -0.6],
  ...rect(-11, -0.6, 17, 0.4),
  // west travertine blade
  ...rect(-10.65, -0.6, -10, 8.3),
  // living volume + roof lid
  ...rect(-10, 0.4, -2, 7.4),
  ...rect(-10.65, 7.4, -1.6, 7.9),
  // living mullions + transom
  ...[-8, -6, -4].map((x): Seg => [x, 0.4, x, 7.4]),
  [-10, 4, -2, 4],
  // kitchen glazing
  ...rect(-2, 0.4, 6, 3.6),
  ...[0, 2, 4].map((x): Seg => [x, 0.4, x, 3.6]),
  // cantilevered first floor
  ...rect(-2.4, 3.6, 14.6, 7.9),
  [-2, 4.0, 14.2, 4.0],
  [-2.4, 7.4, 14.6, 7.4],
  ...[6.5, 9, 11.5].map((x): Seg => [x, 4.0, x, 7.4]),
  // spa louvres
  ...Array.from({ length: 13 }, (_, i): Seg => [-1.8 + i * 0.45, 4.1, -1.8 + i * 0.45, 7.3]),
  // terrace balustrade
  [-2, 5.1, 6.4, 5.1],
  // outdoor lounge sofa
  ...rect(8, 0.4, 12, 1.1),
  // pool edge
  [-8, 0.33, 10, 0.33],
  [-8, 0.1, 10, 0.1],
];

export const ELEVATION_LENGTH = SEGMENTS.length;

export function VillaElevation({
  progress = 1,
  className,
  stroke = "currentColor",
}: {
  progress?: number;
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 300 100" className={className} fill="none" aria-hidden="true">
      {SEGMENTS.map(([x0, y0, x1, y1], i) => {
        // lines draw in sequence as progress advances
        const local = Math.min(Math.max(progress * SEGMENTS.length * 1.15 - i * 1.0, 0), 1);
        return (
          <line
            key={i}
            x1={X(x0)}
            y1={Y(y0)}
            x2={X(x1)}
            y2={Y(y1)}
            stroke={stroke}
            strokeWidth={0.35}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - local}
          />
        );
      })}
    </svg>
  );
}
