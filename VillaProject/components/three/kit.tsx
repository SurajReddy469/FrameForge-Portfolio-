"use client";
/**
 * Small building kit shared by the architecture, interiors and landscape:
 * a materials context and a world-UV block defined by its min/max corners.
 */
import { createContext, useContext, type ReactNode } from "react";
import { worldBox, type Materials } from "@/lib/materials";

const MatCtx = createContext<Materials | null>(null);

export function MaterialsProvider({ value, children }: { value: Materials; children: ReactNode }) {
  return <MatCtx.Provider value={value}>{children}</MatCtx.Provider>;
}

export function useMats() {
  const m = useContext(MatCtx);
  if (!m) throw new Error("useMats outside MaterialsProvider");
  return m;
}

export type MatKey = keyof Materials;

interface BlockProps {
  /** min corner [x, y, z] */
  a: [number, number, number];
  /** max corner [x, y, z] */
  b: [number, number, number];
  m: MatKey;
  cast?: boolean;
  receive?: boolean;
  name?: string;
}

/** Axis-aligned architectural block from two corners, with world-scaled UVs. */
export function Block({ a, b, m, cast = true, receive = true, name }: BlockProps) {
  const mats = useMats();
  const w = Math.abs(b[0] - a[0]);
  const h = Math.abs(b[1] - a[1]);
  const d = Math.abs(b[2] - a[2]);
  return (
    <mesh
      name={name}
      geometry={worldBox(w, h, d)}
      material={mats[m]}
      position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

/** Centre/size variant used for furniture. */
export function Box({
  p,
  s,
  m,
  r,
  cast = true,
}: {
  p: [number, number, number];
  s: [number, number, number];
  m: MatKey;
  r?: [number, number, number];
  cast?: boolean;
}) {
  const mats = useMats();
  return (
    <mesh
      geometry={worldBox(s[0], s[1], s[2])}
      material={mats[m]}
      position={p}
      rotation={r}
      castShadow={cast}
      receiveShadow
    />
  );
}
