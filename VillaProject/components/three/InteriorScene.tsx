"use client";
/**
 * Furnished interiors and outdoor rooms, plus the warm interior lights that come up at night.
 * Rooms are grouped by level so the floor cutaway can hide the upper floor.
 */
import { memo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { LEVEL, type FloorId } from "@/lib/villa";
import { transient } from "@/stores/useVilla";
import { Block, Box, useMats } from "./kit";
import {
  ArtFrame,
  Bathtub,
  DiningChair,
  FloorLamp,
  HaloPendant,
  LoungeChair,
  Lounger,
  PendantRow,
  Plant,
  RoundTable,
  Rug,
  Sofa,
  Stool,
  TableDecor,
  TableLamp,
} from "./Furniture";

const { FL0, FL1, ROOF } = LEVEL;

function Living() {
  const treads = Array.from({ length: 17 }, (_, i) => i);
  const rise = (FL1 - FL0) / 18;
  return (
    <group>
      {/* travertine hearth wall + recessed bronze fire slot */}
      <Block a={[-10, FL0, -2.4]} b={[-9.55, ROOF, 2.4]} m="travertine" />
      <Block a={[-9.6, FL0 + 0.48, -1.65]} b={[-9.49, FL0 + 1.07, 1.65]} m="bronze" cast={false} />
      <Block a={[-9.58, FL0 + 0.52, -1.6]} b={[-9.48, FL0 + 1.03, 1.6]} m="black" cast={false} />
      <Block a={[-9.55, FL0 + 0.56, -1.45]} b={[-9.49, FL0 + 0.72, 1.45]} m="fire" cast={false} />
      <Block a={[-9.62, FL0 + 1.07, -1.95]} b={[-9.32, FL0 + 1.14, 1.95]} m="travertineFloor" />
      <Rug p={[-6.4, FL0, 0]} w={5.2} d={5.4} />
      <Sofa p={[-3.9, FL0, 0]} rot={-Math.PI / 2} len={3.6} />
      <Sofa p={[-6.6, FL0, 3.1]} rot={Math.PI} len={2.8} m="fabricTaupe" />
      <LoungeChair p={[-7.5, FL0, -2.4]} rot={0.5} />
      <LoungeChair p={[-5.7, FL0, -2.6]} rot={-0.3} m="fabricIvory" />
      <RoundTable p={[-6.3, FL0, 0.2]} r={0.85} h={0.34} />
      <TableDecor p={[-6.3, FL0 + 0.34, 0.2]} />
      <RoundTable p={[-5.3, FL0, 0.9]} r={0.32} h={0.42} m="brass" />
      <HaloPendant p={[-6.3, 4.2, 0.2]} r={1.45} ceiling={ROOF} />
      <FloorLamp p={[-4.4, FL0, 2.7]} />
      <Plant p={[-9.1, FL0, 5.1]} s={1.6} />
      <Plant p={[-3, FL0, 5.3]} s={1.1} />

      {/* floating oak stair along the north wall with bronze brackets & glass guard */}
      {treads.map((i) => {
        const yTop = FL0 + (i + 1) * rise;
        const x0 = -9.2 + i * 0.38;
        return (
          <group key={i}>
            <Block a={[x0, yTop - 0.065, -4.98]} b={[x0 + 0.34, yTop, -3.85]} m="oak" />
            <Block a={[x0 + 0.08, yTop - 0.09, -5.0]} b={[x0 + 0.26, yTop - 0.065, -4.75]} m="bronze" cast={false} />
          </group>
        );
      })}
      {/* subtle bronze handrail running up the stair */}
      <Box p={[-6.16, FL0 + 2.55, -3.86]} s={[6.7, 0.035, 0.035]} r={[0, 0, 0.45]} m="bronze" />

      {/* framed architectural gallery art above the stair/salon */}
      <ArtFrame p={[-6.2, 5.3, -4.98]} w={3.2} h={2.0} />
    </group>
  );
}

function Kitchen() {
  const mats = useMats();
  return (
    <group>
      {/* tall oak joinery with vertical bronze reveal pulls + smoked glass wine cabinet */}
      <Block a={[-1.6, FL0, -4.98]} b={[0.4, 3.0, -4.35]} m="oak" />
      <Block a={[3.6, FL0, -4.98]} b={[5.6, 3.0, -4.35]} m="oak" />
      <Block a={[-1.6, 3.0, -4.98]} b={[5.6, 3.58, -4.35]} m="plaster" />
      {[-0.6, 4.6].map((x) => (
        <Block key={x} a={[x - 0.015, FL0 + 0.04, -4.355]} b={[x + 0.015, 2.96, -4.33]} m="bronze" cast={false} />
      ))}
      {/* smoked glass display niche inside right tall unit */}
      <Block a={[3.85, FL0 + 0.95, -4.36]} b={[4.55, 2.35, -4.33]} m="smokedGlass" cast={false} />
      <Block a={[3.9, 2.28, -4.52]} b={[4.5, 2.3, -4.38]} m="glowWarm" cast={false} />

      {/* run with marble splash + backlit shelves + undermount sink & brass faucet */}
      <Block a={[0.4, FL0, -4.98]} b={[3.6, FL0 + 0.88, -4.35]} m="oak" />
      <Block a={[0.4, FL0 + 0.88, -4.98]} b={[3.6, FL0 + 0.92, -4.3]} m="marble" />
      <Block a={[0.4, FL0 + 0.92, -4.99]} b={[3.6, 3.0, -4.95]} m="marble" />
      {/* sink recess & brushed brass gooseneck tap */}
      <Block a={[1.65, FL0 + 0.915, -4.82]} b={[2.35, FL0 + 0.925, -4.45]} m="basalt" cast={false} />
      <mesh material={mats.brass} position={[2.0, FL0 + 1.12, -4.86]} castShadow>
        <cylinderGeometry args={[0.014, 0.018, 0.4, 12]} />
      </mesh>
      <mesh material={mats.brass} position={[2.0, FL0 + 1.32, -4.77]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.09, 0.012, 10, 24, Math.PI]} />
      </mesh>
      {[1.75, 2.35].map((y) => (
        <group key={y}>
          <Block a={[0.45, y, -4.95]} b={[3.55, y + 0.04, -4.68]} m="oak" />
          <Block a={[0.45, y - 0.012, -4.94]} b={[3.55, y, -4.7]} m="glowWarm" cast={false} />
        </group>
      ))}

      {/* Calacatta island with recessed bronze toe-kick, induction zone & waterfall ends */}
      <Block a={[-0.26, FL0, -1.2]} b={[3.86, FL0 + 0.06, -0.35]} m="bronze" />
      <Block a={[-0.3, FL0 + 0.06, -1.25]} b={[3.9, FL0 + 0.88, -0.3]} m="oak" />
      <Block a={[-0.45, FL0 + 0.88, -1.35]} b={[4.05, FL0 + 0.95, -0.15]} m="marble" />
      <Block a={[-0.45, FL0, -1.35]} b={[-0.38, FL0 + 0.88, -0.15]} m="marble" />
      <Block a={[3.98, FL0, -1.35]} b={[4.05, FL0 + 0.88, -0.15]} m="marble" />
      {/* flush induction hob */}
      <Block a={[1.25, FL0 + 0.948, -0.98]} b={[2.15, FL0 + 0.956, -0.48]} m="black" cast={false} />
      <TableDecor p={[0.35, FL0 + 0.95, -0.75]} />
      {[0.4, 1.3, 2.2, 3.1].map((x) => (
        <Stool key={x} p={[x, FL0, 0.3]} />
      ))}
      <PendantRow from={[0.4, 0, -0.75]} to={[3.2, 0, -0.75]} y={2.55} ceiling={FL1 - 0.42} />

      {/* dining */}
      <Block a={[0.6, FL0 + 0.72, 2.9]} b={[3.6, FL0 + 0.78, 3.95]} m="oak" />
      <Block a={[1.05, FL0, 3.25]} b={[1.4, FL0 + 0.72, 3.6]} m="travertine" />
      <Block a={[2.8, FL0, 3.25]} b={[3.15, FL0 + 0.72, 3.6]} m="travertine" />
      <TableDecor p={[2.1, FL0 + 0.78, 3.42]} />
      {[1, 2.1, 3.2].map((x) => (
        <group key={x}>
          <DiningChair p={[x, FL0, 2.45]} />
          <DiningChair p={[x, FL0, 4.4]} rot={Math.PI} />
        </group>
      ))}
      <PendantRow from={[1, 0, 3.4]} to={[3.2, 0, 3.4]} y={2.35} ceiling={FL1 - 0.42} n={2} />
      <Plant p={[5.3, FL0, 5.3]} s={1.2} />
    </group>
  );
}

function MasterSuite() {
  const slats: number[] = [];
  for (let x = 6.9; x <= 11.1; x += 0.14) slats.push(x);

  return (
    <group>
      {/* fluted oak headboard wall + indirect halo light */}
      <Block a={[6.8, FL1, -5]} b={[11.2, FL1 + 2.3, -4.9]} m="oak" />
      {slats.map((x) => (
        <Block key={x} a={[x - 0.025, FL1 + 0.02, -4.9]} b={[x + 0.025, FL1 + 2.28, -4.86]} m="oak" cast={false} />
      ))}
      <Block a={[6.8, FL1 + 2.28, -4.92]} b={[11.2, FL1 + 2.31, -4.82]} m="glowWarm" cast={false} />
      <Rug p={[9, FL1, -2.8]} w={4.6} d={3.8} />

      {/* architectural floating bed */}
      <Block a={[8.0, FL1, -4.82]} b={[10.0, FL1 + 0.1, -2.75]} m="bronze" />
      <Block a={[7.9, FL1 + 0.1, -4.85]} b={[10.1, FL1 + 0.34, -2.55]} m="oak" />
      <Block a={[7.8, FL1 + 0.34, -4.85]} b={[10.2, FL1 + 0.58, -2.42]} m="linen" />
      <Block a={[7.74, FL1 + 0.52, -3.9]} b={[10.26, FL1 + 0.64, -2.38]} m="linen" />
      <Block a={[7.78, FL1 + 0.62, -2.95]} b={[10.22, FL1 + 0.68, -2.42]} m="fabricOlive" />
      {/* layered pillows */}
      <Box p={[8.5, FL1 + 0.74, -4.58]} s={[0.9, 0.24, 0.38]} r={[0.25, 0, 0]} m="white" />
      <Box p={[9.5, FL1 + 0.74, -4.58]} s={[0.9, 0.24, 0.38]} r={[0.25, 0, 0]} m="white" />
      <Box p={[8.5, FL1 + 0.7, -4.32]} s={[0.72, 0.18, 0.28]} r={[0.2, 0.05, 0]} m="fabricTaupe" />
      <Box p={[9.5, FL1 + 0.7, -4.32]} s={[0.72, 0.18, 0.28]} r={[0.2, -0.05, 0]} m="fabricTaupe" />

      {/* nightstands + brass sconces */}
      {[7.3, 10.7].map((x) => (
        <group key={x}>
          <Block a={[x - 0.3, FL1 + 0.15, -4.85]} b={[x + 0.3, FL1 + 0.5, -4.4]} m="travertine" />
          <TableLamp p={[x, FL1 + 0.5, -4.62]} />
        </group>
      ))}
      {/* wardrobe wall with bronze vertical pulls + framed art */}
      <Block a={[4.05, FL1, -4.95]} b={[4.7, FL1 + 2.7, 0.9]} m="oak" />
      {[-3.6, -2.2, -0.8].map((z) => (
        <Block key={z} a={[4.69, FL1 + 0.08, z - 0.015]} b={[4.72, FL1 + 2.62, z + 0.015]} m="bronze" cast={false} />
      ))}
      <ArtFrame p={[4.71, FL1 + 1.65, -2.2]} w={1.6} h={1.2} rot={[0, Math.PI / 2, 0]} />

      <LoungeChair p={[12.7, FL1, 1.9]} rot={-2.4} m="fabricIvory" />
      <RoundTable p={[12.1, FL1, 2.4]} r={0.25} h={0.45} m="brass" />
      <FloorLamp p={[13.4, FL1, 0.9]} />
      <Plant p={[13.4, FL1, -4.4]} s={1.1} />
    </group>
  );
}

function SpaBath() {
  const mats = useMats();
  return (
    <group>
      {/* basalt & travertine clad walls */}
      <Block a={[-2, FL1, -5]} b={[3.9, ROOF, -4.92]} m="travertine" />
      <Block a={[-2, FL1, -5]} b={[-1.92, ROOF, 3.4]} m="basalt" />
      <Block a={[3.75, FL1, -4.92]} b={[3.9, ROOF, 1.6]} m="travertine" />
      <Block a={[-2, FL1, -5]} b={[3.9, FL1 + 0.02, 3.5]} m="basalt" cast={false} />

      {/* floating vanity + double stone vessel basins + wall brass faucets + backlit bronze mirror */}
      <Block a={[-0.9, FL1 + 0.55, -4.92]} b={[2.7, FL1 + 0.95, -4.4]} m="oak" />
      <Block a={[-0.95, FL1 + 0.95, -4.92]} b={[2.75, FL1 + 1.0, -4.35]} m="marble" />
      {[0, 1.8].map((x) => (
        <group key={x}>
          <Block a={[x - 0.25, FL1 + 1.0, -4.8]} b={[x + 0.25, FL1 + 1.12, -4.45]} m="ceramic" />
          {/* wall-mounted brass spout */}
          <mesh material={mats.brass} position={[x, FL1 + 1.24, -4.84]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.18, 10]} />
          </mesh>
        </group>
      ))}
      <Block a={[-0.72, FL1 + 1.32, -4.92]} b={[2.52, FL1 + 2.42, -4.9]} m="glowWarm" cast={false} />
      <Block a={[-0.68, FL1 + 1.34, -4.91]} b={[2.48, FL1 + 2.4, -4.89]} m="bronze" cast={false} />
      <Block a={[-0.65, FL1 + 1.37, -4.89]} b={[2.45, FL1 + 2.37, -4.87]} m="mirror" cast={false} />

      {/* walk-in rain shower with tiled curb, bronze hardware & overhead rain plate */}
      <Block a={[-1.92, FL1, -4.92]} b={[-0.6, FL1 + 0.04, -1.8]} m="basalt" />
      <Block a={[-0.62, FL1, -3.45]} b={[-0.58, FL1 + 0.06, -1.78]} m="bronze" />
      <Box p={[-1.6, FL1 + 0.25, -3.4]} s={[0.5, 0.5, 2.6]} m="travertine" />
      <mesh position={[-0.6, FL1 + 1.2, -2.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 2.4]} />
        <ShowerGlassMat />
      </mesh>
      <Box p={[-1.25, ROOF - 0.08, -3.4]} s={[0.5, 0.025, 0.5]} m="brass" />
      {/* shower mixer + folded towels on bench */}
      <Box p={[-1.9, FL1 + 1.15, -3.4]} s={[0.04, 0.22, 0.14]} m="brass" />
      <Box p={[-1.58, FL1 + 0.54, -2.4]} s={[0.36, 0.08, 0.52]} m="linen" />
      <Box p={[-1.58, FL1 + 0.61, -2.4]} s={[0.32, 0.06, 0.46]} m="fabricOlive" />

      <Bathtub p={[0.6, FL1, 1.6]} />
      <Plant p={[-1.4, FL1, 2.9]} s={0.9} />
      {/* LED cove */}
      <Block a={[-1.9, ROOF - 0.08, -4.9]} b={[3.8, ROOF - 0.06, -4.85]} m="led" cast={false} />
    </group>
  );
}

function ShowerGlassMat() {
  const mats = useMats();
  return <primitive object={mats.showerGlass} attach="material" />;
}

function Terrace() {
  return (
    <group>
      <LoungeChair p={[0.5, FL1, 5.0]} rot={Math.PI + 0.3} m="fabricIvory" />
      <LoungeChair p={[2.2, FL1, 5.0]} rot={Math.PI - 0.3} m="fabricIvory" />
      <RoundTable p={[1.35, FL1, 5.4]} r={0.3} h={0.4} m="brass" />
      <Plant p={[5.6, FL1, 5.7]} s={1.1} />
    </group>
  );
}

function Outdoor() {
  return (
    <group>
      {/* lounge under the cantilever */}
      <Rug p={[10, FL0, -1.4]} w={5.2} d={4.2} m="fabricTaupe" />
      <Sofa p={[10, FL0, -3.4]} len={4.2} m="fabricTaupe" />
      <Sofa p={[7.4, FL0, -1.2]} rot={Math.PI / 2} len={2.6} m="fabricTaupe" />
      <Block a={[9.1, FL0, -1.9]} b={[11.1, FL0 + 0.38, -0.9]} m="basalt" />
      <Block a={[9.36, FL0 + 0.36, -1.6]} b={[10.84, FL0 + 0.39, -1.2]} m="bronze" cast={false} />
      <Block a={[9.4, FL0 + 0.38, -1.55]} b={[10.8, FL0 + 0.43, -1.25]} m="fire" cast={false} />
      <LoungeChair p={[12.4, FL0, 0.3]} rot={-2.2} />
      <Plant p={[13.4, FL0, -4.3]} s={1.4} />
      {/* pool deck loungers + travertine side tables */}
      {[11.3, 12.6, 13.9, 15.2].map((x) => (
        <Lounger key={x} p={[x, FL0, 11.2]} />
      ))}
      <RoundTable p={[11.95, FL0, 10.6]} r={0.24} h={0.36} m="travertine" />
      <RoundTable p={[14.55, FL0, 10.6]} r={0.24} h={0.36} m="travertine" />
      <Plant p={[16.2, FL0, 9.3]} s={1.3} />
      <Plant p={[-9.2, FL0, 9.4]} s={1.3} />
    </group>
  );
}

/** Interior & fire point lights whose intensity follows the day/night mix + subtle fire flicker */
function NightLights() {
  const refs = useRef<(THREE.PointLight | null)[]>([]);
  const lights: { p: [number, number, number]; i: number; d: number; fire?: boolean }[] = [
    { p: [-6.3, 3.6, 0.2], i: 12, d: 14 },
    { p: [-9.0, 1.1, 0], i: 4.5, d: 5.5, fire: true },
    { p: [1.8, 2.3, -0.8], i: 6.5, d: 8.5 },
    { p: [2.2, 2.2, 3.4], i: 4.5, d: 6 },
    { p: [9, 6.6, -2.5], i: 7.5, d: 9.5 },
    { p: [0.8, 6.6, -1.5], i: 6.5, d: 8.5 },
    { p: [10, 2.4, -1.4], i: 6.5, d: 8.5 },
    { p: [10.1, 1.1, -1.4], i: 3.5, d: 5, fire: true },
  ];
  useFrame((state) => {
    const n = transient.nightMix;
    const day = 1 - n;
    const t = state.clock.elapsedTime;
    refs.current.forEach((l, k) => {
      if (!l) return;
      const flicker = lights[k].fire && !transient.reducedMotion ? 0.88 + 0.12 * Math.sin(t * 7.3 + k * 2.1) * Math.cos(t * 11.7) : 1;
      l.intensity = lights[k].i * (0.09 * day + n) * flicker;
      l.visible = l.intensity > 0.05;
    });
  });
  return (
    <>
      {lights.map((l, k) => (
        <pointLight
          key={k}
          ref={(el) => {
            refs.current[k] = el;
          }}
          position={l.p}
          color={l.fire ? "#ff9848" : "#ffc888"}
          distance={l.d}
          decay={1.6}
          intensity={0}
        />
      ))}
    </>
  );
}

export const InteriorScene = memo(function InteriorScene({ floor }: { floor: FloorId }) {
  return (
    <group name="interiors">
      <Living />
      <Kitchen />
      <group visible={floor !== "ground"}>
        <MasterSuite />
        <SpaBath />
        <Terrace />
      </group>
      <Outdoor />
      <NightLights />
    </group>
  );
});
