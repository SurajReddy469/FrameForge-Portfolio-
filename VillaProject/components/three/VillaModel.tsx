"use client";
/**
 * Real-time architectural 3D model of the AURELIA villa.
 * Modular architectural assemblies with PBR stone, board-formed concrete, fluted oak,
 * structural bronze glazing frames, slatted cantilever soffits, and parapet roof details.
 */
import { memo, useMemo } from "react";
import type * as THREE from "three";
import { LEVEL, type FloorId } from "@/lib/villa";
import { Block, Box, useMats } from "./kit";

const { FL0, FL1, ROOF } = LEVEL;

/** Vertical bronze mullions, perimeter frame, sliding tracks and door pulls */
function Mullions({
  axis,
  at,
  from,
  to,
  y0,
  y1,
  step = 2,
  transomY,
  handles = false,
}: {
  axis: "x" | "z";
  at: number;
  from: number;
  to: number;
  y0: number;
  y1: number;
  step?: number;
  transomY?: number;
  handles?: boolean;
}) {
  const items: number[] = [];
  for (let v = from; v <= to + 0.001; v += step) items.push(v);
  const midV = (from + to) / 2;

  return (
    <>
      {items.map((v, idx) => {
        const edge = idx === 0 || idx === items.length - 1;
        const hw = edge ? 0.045 : 0.032;
        return axis === "x" ? (
          <Block key={v} a={[v - hw, y0, at - 0.075]} b={[v + hw, y1, at + 0.075]} m="bronze" />
        ) : (
          <Block key={v} a={[at - 0.075, y0, v - hw]} b={[at + 0.075, y1, v + hw]} m="bronze" />
        );
      })}
      {/* head, sill & sliding track reveals */}
      {axis === "x" ? (
        <>
          <Block a={[from, y0, at - 0.08]} b={[to, y0 + 0.055, at + 0.08]} m="bronze" />
          <Block a={[from, y1 - 0.07, at - 0.08]} b={[to, y1, at + 0.08]} m="bronze" />
          {transomY !== undefined && <Block a={[from, transomY - 0.035, at - 0.07]} b={[to, transomY + 0.035, at + 0.07]} m="bronze" />}
          {handles && (
            <>
              <Block a={[midV - 0.14, y0 + 0.85, at - 0.11]} b={[midV - 0.11, y0 + 1.45, at + 0.11]} m="brass" />
              <Block a={[midV + 0.11, y0 + 0.85, at - 0.11]} b={[midV + 0.14, y0 + 1.45, at + 0.11]} m="brass" />
            </>
          )}
        </>
      ) : (
        <>
          <Block a={[at - 0.08, y0, from]} b={[at + 0.08, y0 + 0.055, to]} m="bronze" />
          <Block a={[at - 0.08, y1 - 0.07, from]} b={[at + 0.08, y1, to]} m="bronze" />
          {transomY !== undefined && <Block a={[at - 0.07, transomY - 0.035, from]} b={[at + 0.07, transomY + 0.035, to]} m="bronze" />}
          {handles && (
            <>
              <Block a={[at - 0.11, y0 + 0.85, midV - 0.14]} b={[at + 0.11, y0 + 1.45, midV - 0.11]} m="brass" />
              <Block a={[at - 0.11, y0 + 0.85, midV + 0.11]} b={[at + 0.11, y0 + 1.45, midV + 0.14]} m="brass" />
            </>
          )}
        </>
      )}
    </>
  );
}

/** A glazed plane spanning a rectangle */
function Glass({ axis, at, from, to, y0, y1 }: { axis: "x" | "z"; at: number; from: number; to: number; y0: number; y1: number }) {
  const mats = useMats();
  const len = to - from;
  const h = y1 - y0;
  return (
    <mesh
      material={mats.glass}
      position={axis === "x" ? [(from + to) / 2, (y0 + y1) / 2, at] : [at, (y0 + y1) / 2, (from + to) / 2]}
      rotation={axis === "x" ? [0, 0, 0] : [0, Math.PI / 2, 0]}
      renderOrder={2}
    >
      <planeGeometry args={[len, h]} />
    </mesh>
  );
}

function Louvres() {
  // angled vertical oak fins in bronze top/bottom tracks in front of the spa glazing
  const fins: number[] = [];
  for (let x = -1.9; x <= 3.9; x += 0.22) fins.push(x);
  return (
    <>
      <Block a={[-2.0, FL1, 3.66]} b={[4.0, FL1 + 0.05, 3.95]} m="bronze" />
      <Block a={[-2.0, ROOF - 0.05, 3.66]} b={[4.0, ROOF, 3.95]} m="bronze" />
      {fins.map((x) => (
        <Box key={x} p={[x, (FL1 + ROOF) / 2, 3.82]} s={[0.045, ROOF - FL1 - 0.08, 0.22]} r={[0, 0.38, 0]} m="oak" />
      ))}
    </>
  );
}

function cloneLawn(mat: THREE.MeshStandardMaterial, rx: number, ry: number) {
  const m = mat.clone();
  const cloneTex = (tex: THREE.Texture | null) => {
    if (!tex) return null;
    const t = tex.clone();
    t.repeat.set(rx, ry);
    t.needsUpdate = true;
    return t;
  };
  m.map = cloneTex(mat.map);
  m.normalMap = cloneTex(mat.normalMap);
  m.roughnessMap = cloneTex(mat.roughnessMap);
  return m;
}

function Site() {
  const mats = useMats();
  const lawn = useMemo(() => cloneLawn(mats.lawn, 160, 160), [mats]);

  return (
    <group>
      {/* upper lawn (north of the infinity edge) */}
      <mesh material={lawn} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -150 + 14.2 / 2]} receiveShadow>
        <planeGeometry args={[640, 300 + 14.2]} />
      </mesh>
      {/* lower lawn (south, below the pool) */}
      <mesh material={lawn} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.4, 14.2 + 160]} receiveShadow>
        <planeGeometry args={[640, 320]} />
      </mesh>
      {/* long travertine retaining wall that makes the infinity edge read */}
      <Block a={[-90, -2.4, 14.2]} b={[-14, -0.6, 14.6]} m="travertine" />
      <Block a={[-90, -0.6, 14.16]} b={[-14, -0.52, 14.64]} m="travertineFloor" />
      <Block a={[17, -2.4, 14.2]} b={[90, -0.6, 14.6]} m="travertine" />
      <Block a={[17, -0.6, 14.16]} b={[90, -0.52, 14.64]} m="travertineFloor" />

      {/* main podium & perimeter stone plinth */}
      <Block a={[-14, -0.6, -8]} b={[17, FL0 - 0.06, 8.8]} m="travertine" />
      <Block a={[-14.04, FL0 - 0.06, -8.04]} b={[17.04, FL0, 8.84]} m="travertineFloor" />
      <Block a={[-14, -2.4, 8.8]} b={[-8.2, FL0, 14.6]} m="travertine" />
      <Block a={[10.2, -2.4, 8.8]} b={[17, FL0, 14.6]} m="travertine" />

      {/* subtle architectural bronze slot drain along south terrace */}
      <Block a={[-10, FL0 - 0.01, 8.48]} b={[14, FL0 + 0.005, 8.56]} m="bronze" cast={false} />

      {/* floating north entry steps with recessed step-edge LED glow */}
      {[0, 1, 2, 3].map((i) => {
        const yTop = -0.6 + 0.25 * (i + 1);
        const z0 = -8 - 1.7 + i * 0.44;
        return (
          <group key={i}>
            <Block a={[-1.6, yTop - 0.14, z0]} b={[2.6, yTop, z0 + 0.42]} m="travertineFloor" />
            <Block a={[-1.55, yTop - 0.22, z0 + 0.08]} b={[2.55, yTop - 0.14, z0 + 0.44]} m="bronze" />
            <Block a={[-1.5, yTop - 0.15, z0 + 0.02]} b={[2.5, yTop - 0.14, z0 + 0.06]} m="led" cast={false} />
          </group>
        );
      })}

      {/* north arrival stepping pads & gravel court */}
      <Block a={[-5.2, -0.59, -18.5]} b={[6.2, -0.56, -9.8]} m="gravel" cast={false} />
      {[-11.4, -13.1, -14.8, -16.5].map((z, idx) => (
        <Block key={idx} a={[-1.4, -0.58, z - 0.55]} b={[2.4, -0.52, z + 0.55]} m="travertineFloor" />
      ))}

      {/* pool basin */}
      <Block a={[-8, -1.6, 9]} b={[10, -1.4, 13.5]} m="mosaic" />
      <Block a={[-8.2, -1.6, 8.8]} b={[10.2, 0.34, 9]} m="mosaic" />
      <Block a={[-8.2, -1.6, 9]} b={[-8, 0.34, 13.5]} m="mosaic" />
      <Block a={[10, -1.6, 9]} b={[10.2, 0.34, 13.5]} m="mosaic" />
      <Block a={[-8, -2.4, 9]} b={[10, -1.6, 13.5]} m="travertine" cast={false} />
      {/* shallow lounge ledge & submerged entry steps */}
      <Block a={[7.2, -1.4, 9]} b={[10, -0.02, 11.4]} m="mosaic" />
      {[0, 1, 2].map((s) => (
        <Block key={s} a={[6.1 + s * 0.38, -1.4, 9]} b={[6.48 + s * 0.38, -0.95 + s * 0.32, 10.6]} m="mosaic" />
      ))}
      {/* underwater pool light niches along north wall */}
      {[-5.5, -1.5, 2.5, 6.5].map((x) => (
        <group key={x}>
          <Block a={[x - 0.16, -0.78, 8.99]} b={[x + 0.16, -0.62, 9.03]} m="bronze" cast={false} />
          <Block a={[x - 0.12, -0.75, 9.01]} b={[x + 0.12, -0.65, 9.04]} m="led" cast={false} />
        </group>
      ))}
      {/* infinity weir (honed basalt wet edge) + catch trough */}
      <Block a={[-8.2, -2.4, 13.5]} b={[10.2, 0.25, 13.7]} m="travertine" />
      <Block a={[-8.2, 0.25, 13.5]} b={[10.2, 0.34, 13.7]} m="basalt" />
      <Block a={[-8.2, -2.4, 13.7]} b={[10.2, -0.35, 14.6]} m="travertine" />
      <Block a={[-8.2, -0.35, 14.4]} b={[10.2, -0.05, 14.6]} m="travertine" />
      {/* coping */}
      <Block a={[-8.4, 0.34, 8.6]} b={[10.4, 0.43, 9]} m="travertineFloor" />
      <Block a={[-8.4, 0.34, 9]} b={[-8, 0.43, 13.7]} m="travertineFloor" />
      <Block a={[10, 0.34, 9]} b={[10.4, 0.43, 13.7]} m="travertineFloor" />
    </group>
  );
}

function GroundFloor() {
  return (
    <group>
      {/* interior honed floor */}
      <Block a={[-10, FL0, -5]} b={[6, FL0 + 0.02, 6]} m="travertineFloor" cast={false} />
      {/* north wall (kitchen height) */}
      <Block a={[-10, FL0, -5.35]} b={[6, FL1, -5]} m="concrete" />
      {/* articulated pivot entry door + cantilevered bronze canopy on north facade */}
      <Block a={[-0.3, FL0, -5.42]} b={[1.7, FL1 - 0.45, -5.33]} m="bronze" />
      <Block a={[-0.18, FL0 + 0.03, -5.44]} b={[1.58, FL1 - 0.55, -5.36]} m="oak" />
      <Block a={[1.28, FL0 + 0.85, -5.49]} b={[1.34, FL0 + 1.85, -5.43]} m="brass" />
      <Block a={[-1.2, FL1 - 0.55, -7.1]} b={[2.4, FL1 - 0.4, -5.35]} m="bronze" />
      <Block a={[-1.1, FL1 - 0.57, -7.0]} b={[2.3, FL1 - 0.55, -5.45]} m="oak" cast={false} />
      <Block a={[-1.0, FL1 - 0.58, -6.95]} b={[2.2, FL1 - 0.56, -6.9]} m="led" cast={false} />

      {/* west travertine blade — rises past the roof with stone cap */}
      <Block a={[-10.65, -0.6, -6.2]} b={[-10, ROOF + 0.9, 7.4]} m="travertine" />
      <Block a={[-10.7, ROOF + 0.9, -6.25]} b={[-9.95, ROOF + 0.96, 7.45]} m="bronze" />
      {/* subtle bronze shadow reveal along blade base */}
      <Block a={[-10.67, FL0 - 0.04, -6.22]} b={[-9.98, FL0, 7.42]} m="bronze" />

      {/* living: full-height curtain wall */}
      <Glass axis="x" at={6} from={-10} to={-2} y0={FL0} y1={ROOF} />
      <Mullions axis="x" at={6} from={-10} to={-2} y0={FL0} y1={ROOF} transomY={FL1} />
      {/* kitchen sliders */}
      <Glass axis="x" at={6} from={-2} to={6} y0={FL0} y1={FL1 - 0.4} />
      <Mullions axis="x" at={6} from={-2} to={6} y0={FL0} y1={FL1 - 0.4} handles />
      {/* east glazing to the lounge */}
      <Glass axis="z" at={6} from={-5} to={6} y0={FL0} y1={FL1 - 0.4} />
      <Mullions axis="z" at={6} from={-5} to={6} y0={FL0} y1={FL1 - 0.4} step={2.75} handles />
    </group>
  );
}

function FirstFloor() {
  // slatted oak soffit battens under the 8 m cantilever
  const slats: number[] = [];
  for (let x = 6.15; x <= 14.05; x += 0.22) slats.push(x);

  return (
    <group>
      {/* kitchen ceiling (plaster) with recessed bronze shadow gap */}
      <Block a={[-2, FL1 - 0.42, -5]} b={[6, FL1 - 0.4, 6]} m="plaster" cast={false} />
      {/* living: upper north wall + gallery wall */}
      <Block a={[-10, FL1, -5.35]} b={[-2, ROOF, -5]} m="concrete" />
      {/* first-floor slab incl. 8 m cantilever + terrace */}
      <Block a={[-2, FL1 - 0.4, -5.35]} b={[14.4, FL1, 3.5]} m="concrete" />
      {/* architectural dark bronze edge trim along cantilever soffit */}
      <Block a={[6, FL1 - 0.42, -5.37]} b={[14.42, FL1 - 0.36, 3.52]} m="bronze" />
      <Block a={[-2, FL1 - 0.4, 3.5]} b={[6.4, FL1 - 0.05, 6.4]} m="concrete" />
      <Block a={[-2, FL1 - 0.05, 3.5]} b={[6.4, FL1, 6.4]} m="travertineFloor" />

      {/* slatted oak soffit + LED reveal under the cantilever */}
      <Block a={[6, FL1 - 0.425, -5]} b={[14.2, FL1 - 0.41, 3.4]} m="black" cast={false} />
      {slats.map((x) => (
        <Block key={x} a={[x - 0.045, FL1 - 0.46, -5]} b={[x + 0.045, FL1 - 0.42, 3.35]} m="oak" cast={false} />
      ))}
      <Block a={[6, FL1 - 0.465, 3.32]} b={[14.2, FL1 - 0.445, 3.4]} m="led" cast={false} />
      <Block a={[14.12, FL1 - 0.465, -5]} b={[14.2, FL1 - 0.445, 3.4]} m="led" cast={false} />

      {/* floors */}
      <Block a={[-2, FL1, -5]} b={[14, FL1 + 0.02, 3.5]} m="oakFloor" cast={false} />
      {/* north wall */}
      <Block a={[-2, FL1, -5.35]} b={[14.4, ROOF, -5]} m="concrete" />
      {/* gallery wall over the living void */}
      <Block a={[-2.3, FL1, -5]} b={[-2, ROOF, 3.5]} m="concrete" />
      {/* bath / bedroom partition with basalt stone reveal */}
      <Block a={[3.9, FL1, -5]} b={[4.05, ROOF, 1.6]} m="basalt" />
      <Block a={[3.9, ROOF - 0.6, 1.6]} b={[4.05, ROOF, 3.5]} m="basalt" />
      {/* bedroom glazing: south + east (corner glass) */}
      <Glass axis="x" at={3.5} from={4} to={14} y0={FL1} y1={ROOF} />
      <Mullions axis="x" at={3.5} from={4} to={14} y0={FL1} y1={ROOF} step={2.5} handles />
      <Glass axis="z" at={14} from={-5} to={3.5} y0={FL1} y1={ROOF} />
      <Mullions axis="z" at={14} from={-5} to={3.5} y0={FL1} y1={ROOF} step={2.125} />
      {/* spa glazing behind oak louvres */}
      <Glass axis="x" at={3.5} from={-2} to={4} y0={FL1} y1={ROOF} />
      <Louvres />
      {/* terrace glass balustrade with bronze base shoe & brass standoffs */}
      <Block a={[-2, FL1, 6.24]} b={[6.4, FL1 + 0.08, 6.36]} m="bronze" />
      <Block a={[6.29, FL1, 3.5]} b={[6.41, FL1 + 0.08, 6.36]} m="bronze" />
      <Glass axis="x" at={6.3} from={-2} to={6.4} y0={FL1 + 0.08} y1={FL1 + 1.1} />
      <Glass axis="z" at={6.35} from={3.5} to={6.3} y0={FL1 + 0.08} y1={FL1 + 1.1} />
      <Block a={[-2, FL1 + 1.08, 6.27]} b={[6.4, FL1 + 1.12, 6.33]} m="bronze" />
      <Block a={[6.32, FL1 + 1.08, 3.5]} b={[6.38, FL1 + 1.12, 6.33]} m="bronze" />
      {/* concrete frame fins that hold the cantilever glass */}
      <Block a={[14, FL1 - 0.4, 3.4]} b={[14.4, ROOF + 0.5, 3.8]} m="concrete" />
    </group>
  );
}

function Roofs() {
  return (
    <group>
      {/* bath + bedroom ceilings */}
      <Block a={[-2, ROOF - 0.02, -5]} b={[3.9, ROOF, 3.5]} m="plaster" cast={false} />
      <Block a={[4.05, ROOF - 0.03, -5]} b={[14, ROOF, 3.5]} m="oak" cast={false} />
      {/* living roof lid (overhangs south) with gravel ballast & bronze parapet flashing */}
      <Block a={[-10.65, ROOF, -5.6]} b={[-1.6, ROOF + 0.42, 6.8]} m="concrete" />
      <Block a={[-10, ROOF + 0.42, -5.1]} b={[-2.1, ROOF + 0.48, 6.2]} m="gravel" cast={false} />
      <Block a={[-10.65, ROOF + 0.42, -5.6]} b={[-1.6, ROOF + 0.62, -5.35]} m="concrete" />
      <Block a={[-10.65, ROOF + 0.42, 6.55]} b={[-1.6, ROOF + 0.62, 6.8]} m="concrete" />
      <Block a={[-1.85, ROOF + 0.42, -5.6]} b={[-1.6, ROOF + 0.62, 6.8]} m="concrete" />
      <Block a={[-10.68, ROOF + 0.62, -5.63]} b={[-1.57, ROOF + 0.67, -5.32]} m="bronze" />
      <Block a={[-10.68, ROOF + 0.62, 6.52]} b={[-1.57, ROOF + 0.67, 6.83]} m="bronze" />
      <Block a={[-1.88, ROOF + 0.62, -5.63]} b={[-1.57, ROOF + 0.67, 6.83]} m="bronze" />
      <Block a={[-10, ROOF - 0.02, -5]} b={[-2, ROOF, 6]} m="plaster" cast={false} />
      <Block a={[-10, ROOF - 0.01, 6.7]} b={[-1.6, ROOF + 0.01, 6.8]} m="led" cast={false} />

      {/* first floor roof with parapet coping, gravel ballast & architectural skylight */}
      <Block a={[-2.4, ROOF, -5.6]} b={[14.6, ROOF + 0.42, 3.9]} m="concrete" />
      <Block a={[-2.0, ROOF + 0.42, -5.2]} b={[14.2, ROOF + 0.48, 3.5]} m="gravel" cast={false} />
      {/* perimeter parapet */}
      <Block a={[-2.4, ROOF + 0.42, -5.6]} b={[14.6, ROOF + 0.62, -5.35]} m="concrete" />
      <Block a={[-2.4, ROOF + 0.42, 3.65]} b={[14.6, ROOF + 0.62, 3.9]} m="concrete" />
      <Block a={[14.35, ROOF + 0.42, -5.6]} b={[14.6, ROOF + 0.62, 3.9]} m="concrete" />
      {/* bronze parapet coping */}
      <Block a={[-2.43, ROOF + 0.62, -5.63]} b={[14.63, ROOF + 0.67, -5.32]} m="bronze" />
      <Block a={[-2.43, ROOF + 0.62, 3.62]} b={[14.63, ROOF + 0.67, 3.93]} m="bronze" />
      <Block a={[14.32, ROOF + 0.62, -5.63]} b={[14.63, ROOF + 0.67, 3.93]} m="bronze" />
      {/* skylight curb + glass over spa */}
      <Block a={[-0.8, ROOF + 0.42, -2.6]} b={[2.4, ROOF + 0.62, -0.8]} m="bronze" />
      <Block a={[-0.7, ROOF + 0.62, -2.5]} b={[2.3, ROOF + 0.65, -0.9]} m="glass" cast={false} />
      <Block a={[-2.4, ROOF - 0.01, 3.8]} b={[14.4, ROOF + 0.01, 3.9]} m="led" cast={false} />
    </group>
  );
}

export const VillaModel = memo(function VillaModel({ floor }: { floor: FloorId }) {
  return (
    <group name="villa">
      <Site />
      <GroundFloor />
      <group visible={floor !== "ground"}>
        <FirstFloor />
      </group>
      <group visible={floor === "exterior"}>
        <Roofs />
      </group>
      {/* structural steel/concrete column cues that stay in the ground-floor cutaway */}
      <Box p={[-2.05, FL1 / 2 + FL0 / 2, -5.1]} s={[0.3, FL1 - FL0, 0.3]} m="concrete" />
    </group>
  );
});
