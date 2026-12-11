"use client";
/** Sculpted parametric architectural furniture, fixtures and staging pieces. */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { Box, useMats, type MatKey } from "./kit";

type V3 = [number, number, number];

function Soft({
  p,
  s,
  m,
  r = 0.08,
  rot,
}: {
  p: V3;
  s: V3;
  m: MatKey;
  r?: number;
  rot?: V3;
}) {
  const mats = useMats();
  return (
    <RoundedBox
      args={s}
      radius={r}
      smoothness={4}
      position={p}
      rotation={rot}
      material={mats[m]}
      castShadow
      receiveShadow
    />
  );
}

/** Low architectural modular sofa facing +z, origin at floor centre. */
export function Sofa({ p, rot = 0, len = 3.2, m = "fabricIvory" as MatKey }: { p: V3; rot?: number; len?: number; m?: MatKey }) {
  const seats = Math.max(2, Math.round(len / 1.05));
  const sw = (len - 0.36) / seats;
  const startX = -(len - 0.36) / 2;
  return (
    <group position={p} rotation={[0, rot, 0]}>
      {/* recessed bronze shadow plinth */}
      <Box p={[0, 0.045, -0.02]} s={[len - 0.12, 0.09, 0.92]} m="bronze" />
      <Soft p={[0, 0.21, -0.04]} s={[len, 0.24, 1.02]} m={m} r={0.05} />
      {/* individual seat + angled back cushions */}
      {Array.from({ length: seats }, (_, i) => {
        const cx = startX + sw * (i + 0.5);
        return (
          <group key={i}>
            <Soft p={[cx, 0.41, 0.08]} s={[sw - 0.025, 0.17, 0.78]} m={m} r={0.065} />
            <Soft p={[cx, 0.63, -0.34]} s={[sw - 0.03, 0.42, 0.18]} m={m} r={0.07} rot={[-0.14, 0, 0]} />
          </group>
        );
      })}
      {/* structural back & wide arms */}
      <Soft p={[0, 0.56, -0.45]} s={[len, 0.54, 0.18]} m={m} r={0.07} />
      <Soft p={[-len / 2 + 0.1, 0.48, 0]} s={[0.2, 0.42, 1.02]} m={m} r={0.07} />
      <Soft p={[len / 2 - 0.1, 0.48, 0]} s={[0.2, 0.42, 1.02]} m={m} r={0.07} />
      {/* accent throw cushions */}
      <Soft p={[-len / 2 + 0.45, 0.62, -0.15]} s={[0.46, 0.4, 0.14]} m="fabricOlive" r={0.05} rot={[-0.25, 0.28, 0.08]} />
      <Soft p={[len / 2 - 0.48, 0.6, -0.17]} s={[0.42, 0.36, 0.13]} m="fabricTaupe" r={0.05} rot={[-0.22, -0.25, -0.06]} />
    </group>
  );
}

/** Sculpted architectural lounge chair with oak/bronze cradle and angled cushion */
export function LoungeChair({ p, rot = 0, m = "fabricTaupe" as MatKey }: { p: V3; rot?: number; m?: MatKey }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Box p={[-0.36, 0.14, 0]} s={[0.04, 0.28, 0.76]} m="bronze" />
      <Box p={[0.36, 0.14, 0]} s={[0.04, 0.28, 0.76]} m="bronze" />
      <Box p={[0, 0.24, -0.34]} s={[0.76, 0.04, 0.04]} m="bronze" />
      <Soft p={[0, 0.31, 0.02]} s={[0.82, 0.18, 0.82]} m={m} r={0.08} rot={[-0.08, 0, 0]} />
      <Soft p={[0, 0.6, -0.32]} s={[0.8, 0.48, 0.18]} m={m} r={0.08} rot={[-0.24, 0, 0]} />
      <Soft p={[-0.39, 0.45, 0]} s={[0.08, 0.14, 0.7]} m="oak" r={0.03} />
      <Soft p={[0.39, 0.45, 0]} s={[0.08, 0.14, 0.7]} m="oak" r={0.03} />
    </group>
  );
}

export function RoundTable({ p, r = 0.6, h = 0.38, m = "travertine" as MatKey }: { p: V3; r?: number; h?: number; m?: MatKey }) {
  const mats = useMats();
  return (
    <group position={p}>
      {/* recessed bronze shadow plinth */}
      <mesh position={[0, 0.015, 0]} material={mats.bronze} castShadow receiveShadow>
        <cylinderGeometry args={[r * 0.48, r * 0.5, 0.03, 36]} />
      </mesh>
      {/* sculpted tapered drum pedestal */}
      <mesh position={[0, h * 0.46, 0]} material={mats[m]} castShadow receiveShadow>
        <cylinderGeometry args={[r * 0.45, r * 0.52, h * 0.86, 48]} />
      </mesh>
      {/* cantilevered beveled tabletop */}
      <mesh position={[0, h - 0.03, 0]} material={mats[m]} castShadow receiveShadow>
        <cylinderGeometry args={[r, r * 0.96, 0.06, 56]} />
      </mesh>
    </group>
  );
}

/** Curated table styling: art books + ceramic vessel */
export function TableDecor({ p }: { p: V3 }) {
  const mats = useMats();
  return (
    <group position={p}>
      <Box p={[-0.18, 0.02, 0.06]} s={[0.32, 0.035, 0.24]} r={[0, 0.18, 0]} m="white" />
      <Box p={[-0.17, 0.052, 0.05]} s={[0.28, 0.028, 0.21]} r={[0, 0.24, 0]} m="fabricTaupe" />
      <mesh position={[0.16, 0.11, -0.06]} material={mats.ceramic} castShadow>
        <cylinderGeometry args={[0.045, 0.085, 0.22, 24]} />
      </mesh>
      <mesh position={[0.04, 0.035, 0.18]} material={mats.travertine} castShadow>
        <cylinderGeometry args={[0.12, 0.07, 0.07, 28]} />
      </mesh>
    </group>
  );
}

/** Large framed architectural artwork with depth + bronze gallery frame */
export function ArtFrame({
  p,
  w,
  h,
  rot = [0, 0, 0],
}: {
  p: V3;
  w: number;
  h: number;
  rot?: V3;
}) {
  return (
    <group position={p} rotation={rot}>
      <Box p={[0, 0, 0.015]} s={[w + 0.08, h + 0.08, 0.04]} m="bronze" />
      <Box p={[0, 0, 0.022]} s={[w, h, 0.03]} m="linen" />
      <Box p={[-w * 0.12, h * 0.05, 0.04]} s={[w * 0.56, h * 0.72, 0.015]} m="fabricTaupe" />
      <Box p={[w * 0.18, -h * 0.08, 0.045]} s={[w * 0.34, h * 0.45, 0.012]} m="basalt" />
    </group>
  );
}

export function Rug({ p, w, d, m = "rug" as MatKey }: { p: V3; w: number; d: number; m?: MatKey }) {
  return <Soft p={[p[0], p[1] + 0.008, p[2]]} s={[w, 0.016, d]} m={m} r={0.006} />;
}

/** Sculptural double halo pendant */
export function HaloPendant({ p, r = 1.3, ceiling }: { p: V3; r?: number; ceiling: number }) {
  const mats = useMats();
  return (
    <group position={p}>
      <mesh material={mats.brass} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <torusGeometry args={[r, 0.024, 14, 96]} />
      </mesh>
      <mesh material={mats.glowWarm} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <torusGeometry args={[r, 0.018, 12, 96]} />
      </mesh>
      <mesh material={mats.brass} rotation={[Math.PI / 2.2, 0.2, 0]} position={[0.3, 0.35, 0.1]}>
        <torusGeometry args={[r * 0.68, 0.022, 14, 96]} />
      </mesh>
      <mesh material={mats.glowWarm} rotation={[Math.PI / 2.2, 0.2, 0]} position={[0.3, 0.33, 0.1]}>
        <torusGeometry args={[r * 0.68, 0.014, 10, 96]} />
      </mesh>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} material={mats.black} position={[Math.cos(a) * r, (ceiling - p[1]) / 2, Math.sin(a) * r]}>
          <cylinderGeometry args={[0.004, 0.004, ceiling - p[1], 4]} />
        </mesh>
      ))}
    </group>
  );
}

export function PendantRow({ from, to, y, ceiling, n = 3 }: { from: V3; to: V3; y: number; ceiling: number; n?: number }) {
  const mats = useMats();
  const pts = Array.from({ length: n }, (_, i) =>
    new THREE.Vector3().lerpVectors(new THREE.Vector3(...from), new THREE.Vector3(...to), n === 1 ? 0.5 : i / (n - 1)),
  );
  return (
    <>
      {pts.map((v, i) => (
        <group key={i} position={[v.x, y, v.z]}>
          <mesh material={mats.brass} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 0.28, 32, 1, true]} />
          </mesh>
          <mesh material={mats.brass} position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.03, 0.14, 0.04, 24]} />
          </mesh>
          <mesh material={mats.glowWarm} position={[0, -0.1, 0]}>
            <sphereGeometry args={[0.085, 16, 12]} />
          </mesh>
          <mesh material={mats.black} position={[0, (ceiling - y) / 2, 0]}>
            <cylinderGeometry args={[0.005, 0.005, ceiling - y, 4]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function TableLamp({ p }: { p: V3 }) {
  const mats = useMats();
  return (
    <group position={p}>
      <mesh material={mats.brass} position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.1, 0.03, 24]} />
      </mesh>
      <mesh material={mats.ceramic} position={[0, 0.17, 0]} castShadow>
        <sphereGeometry args={[0.125, 24, 16]} />
      </mesh>
      <mesh material={mats.glowWarm} position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.24, 32, 1, true]} />
      </mesh>
    </group>
  );
}

export function FloorLamp({ p }: { p: V3 }) {
  const mats = useMats();
  return (
    <group position={p}>
      <mesh material={mats.bronze} position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 1.64, 10]} />
      </mesh>
      <mesh material={mats.basalt} position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.18, 0.05, 28]} />
      </mesh>
      <mesh material={mats.brass} position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.024, 0.024, 0.05, 12]} />
      </mesh>
      <mesh material={mats.glowWarm} position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 0.32, 32, 1, true]} />
      </mesh>
    </group>
  );
}

/** Potted olive/ficus tree: stone planter, dark soil, branching trunk and layered canopy */
export function Plant({ p, s = 1 }: { p: V3; s?: number }) {
  const mats = useMats();
  const leafMat = useMemo(() => {
    const m = mats.foliage.clone();
    m.color.set("#59683d");
    return m;
  }, [mats]);
  return (
    <group position={p} scale={s}>
      <mesh material={mats.travertine} position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.22, 0.6, 28]} />
      </mesh>
      <mesh material={mats.soil} position={[0, 0.58, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.03, 20]} />
      </mesh>
      <mesh material={mats.trunk} position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.045, 0.72, 8]} />
      </mesh>
      <mesh material={mats.trunk} position={[0.1, 1.25, 0.05]} rotation={[0.15, 0, -0.38]}>
        <cylinderGeometry args={[0.015, 0.025, 0.42, 6]} />
      </mesh>
      <mesh material={mats.trunk} position={[-0.1, 1.22, -0.04]} rotation={[-0.12, 0, 0.42]}>
        <cylinderGeometry args={[0.015, 0.025, 0.4, 6]} />
      </mesh>
      {[
        [0, 1.48, 0, 0.38],
        [0.24, 1.32, 0.1, 0.28],
        [-0.22, 1.34, -0.08, 0.3],
        [0.06, 1.68, -0.1, 0.26],
        [-0.08, 1.56, 0.2, 0.25],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} material={leafMat} position={[x, y, z]} scale={[1.15, 0.78, 1.1]} castShadow>
          <icosahedronGeometry args={[r, 2]} />
        </mesh>
      ))}
    </group>
  );
}

export function Stool({ p }: { p: V3 }) {
  const mats = useMats();
  return (
    <group position={p}>
      <Soft p={[0, 0.72, 0]} s={[0.42, 0.075, 0.39]} m="leather" r={0.03} />
      <Soft p={[0, 0.87, -0.17]} s={[0.42, 0.22, 0.055]} m="leather" r={0.025} rot={[-0.12, 0, 0]} />
      {[
        [-0.17, -0.15],
        [0.17, -0.15],
        [-0.17, 0.15],
        [0.17, 0.15],
      ].map(([x, z], i) => (
        <mesh key={i} material={mats.brass} position={[x, 0.34, z]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.68, 8]} />
        </mesh>
      ))}
      {/* brass footrest stretcher */}
      <Box p={[0, 0.24, 0.15]} s={[0.34, 0.016, 0.016]} m="brass" />
      <Box p={[0, 0.24, -0.15]} s={[0.34, 0.016, 0.016]} m="brass" />
      <Box p={[-0.17, 0.24, 0]} s={[0.016, 0.016, 0.3]} m="brass" />
      <Box p={[0.17, 0.24, 0]} s={[0.016, 0.016, 0.3]} m="brass" />
    </group>
  );
}

export function DiningChair({ p, rot = 0 }: { p: V3; rot?: number }) {
  const mats = useMats();
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Soft p={[0, 0.45, 0.01]} s={[0.5, 0.075, 0.48]} m="fabricTaupe" r={0.03} />
      <Soft p={[0, 0.79, -0.21]} s={[0.5, 0.56, 0.055]} m="oak" r={0.025} rot={[-0.1, 0, 0]} />
      {[
        [-0.2, -0.19],
        [0.2, -0.19],
        [-0.2, 0.19],
        [0.2, 0.19],
      ].map(([x, z], i) => (
        <mesh key={i} material={mats.oak} position={[x, 0.21, z]} castShadow>
          <cylinderGeometry args={[0.018, 0.013, 0.42, 8]} />
        </mesh>
      ))}
    </group>
  );
}

export function Lounger({ p, rot = 0 }: { p: V3; rot?: number }) {
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <Box p={[0, 0.17, 0]} s={[0.78, 0.07, 2.02]} m="oak" />
      <Soft p={[0, 0.25, 0.22]} s={[0.72, 0.09, 1.42]} m="linen" r={0.035} />
      <Soft p={[0, 0.41, -0.68]} s={[0.72, 0.09, 0.6]} m="linen" r={0.035} rot={[0.42, 0, 0]} />
      <Soft p={[0, 0.54, -0.82]} s={[0.46, 0.09, 0.14]} m="fabricTaupe" r={0.04} />
      <Box p={[0, 0.07, -0.6]} s={[0.64, 0.14, 0.06]} m="bronze" />
      <Box p={[0, 0.07, 0.6]} s={[0.64, 0.14, 0.06]} m="bronze" />
    </group>
  );
}

/** Sculpted oval freestanding stone tub + floor-mounted brass tub filler */
export function Bathtub({ p }: { p: V3 }) {
  const mats = useMats();
  const geo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.5, 0),
      new THREE.Vector2(0.58, 0.18),
      new THREE.Vector2(0.62, 0.55),
      new THREE.Vector2(0.6, 0.6),
      new THREE.Vector2(0.54, 0.58),
      new THREE.Vector2(0.5, 0.2),
      new THREE.Vector2(0.4, 0.1),
      new THREE.Vector2(0, 0.1),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  return (
    <group position={p}>
      <mesh geometry={geo} material={mats.ceramic} scale={[1.45, 1, 0.75]} castShadow receiveShadow />
      <mesh material={mats.mosaic} position={[0, 0.45, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.45 * 0.52, 0.75 * 0.52, 1]}>
        <circleGeometry args={[1, 48]} />
      </mesh>
      {/* minimalist floor-mounted brass tub filler */}
      <group position={[1.05, 0, 0]}>
        <mesh material={mats.brass} position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.96, 12]} />
        </mesh>
        <mesh material={mats.brass} position={[-0.12, 0.94, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.24, 10]} />
        </mesh>
      </group>
    </group>
  );
}
