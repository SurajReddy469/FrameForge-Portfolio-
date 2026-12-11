"use client";
/**
 * Instanced Mediterranean landscaping: multi-forked olive trees, cypress columns,
 * swaying feather-grass beds, boxwood, natural stone boulders, path bollards,
 * and distant sculpted hills. Every species is a single draw call.
 */
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { transient } from "@/stores/useVilla";
import { useMats } from "./kit";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface Inst {
  p: [number, number, number];
  s: [number, number, number];
  r?: [number, number, number];
  c?: string;
}

function Instanced({
  geometry,
  material,
  items,
  cast = true,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: Inst[];
  cast?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      if (it.c) mesh.setColorAt(i, col.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={cast}
      receiveShadow
      frustumCulled={false}
    />
  );
}

const UPPER = -0.6;
const LOWER = -2.4;

const OLIVES: [number, number, number, number][] = [
  [-20, -4, UPPER, 1.2],
  [-18.5, 6, UPPER, 1.0],
  [-21, 11.5, UPPER, 1.15],
  [22, -6, UPPER, 1.1],
  [21.5, 4, UPPER, 0.95],
  [24, 12, UPPER, 1.2],
  [6, -15, UPPER, 1.0],
  [14, -14, UPPER, 1.15],
  [-8, -15, UPPER, 1.05],
  [-16, -13, UPPER, 0.95],
  [-30, 24, LOWER, 1.1],
  [34, 18, LOWER, 1.2],
  [40, 12, UPPER, 1.3],
  [-34, 4, UPPER, 1.2],
];

export const Landscape = memo(function Landscape() {
  const mats = useMats();

  const geos = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.11, 0.24, 2.3, 8);
    trunk.translate(0, 1.15, 0);
    const branch = new THREE.CylinderGeometry(0.04, 0.09, 1.35, 7);
    branch.translate(0, 0.675, 0);

    const blob = new THREE.IcosahedronGeometry(1, 2);
    {
      const pos = blob.attributes.position as THREE.BufferAttribute;
      const r = rng(7);
      const seen = new Map<string, number>();
      for (let i = 0; i < pos.count; i++) {
        const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
        let k = seen.get(key);
        if (k === undefined) {
          k = 0.8 + r() * 0.36;
          seen.set(key, k);
        }
        pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
      }
      blob.computeVertexNormals();
    }

    const cyp = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.55, 0.4),
        new THREE.Vector2(0.78, 2.2),
        new THREE.Vector2(0.68, 4.2),
        new THREE.Vector2(0.46, 6.2),
        new THREE.Vector2(0.22, 7.8),
        new THREE.Vector2(0, 8.6),
      ],
      16,
    );

    // feather-grass tuft: fan of thin tapered blades
    const grass = (() => {
      const verts: number[] = [];
      const blades = 9;
      for (let b = 0; b < blades; b++) {
        const a = (b / blades) * Math.PI * 2 + b * 0.37;
        const lean = 0.22 + (b % 3) * 0.08;
        const h = 0.75 + (b % 4) * 0.12;
        const w = 0.035;
        const cx = Math.cos(a);
        const cz = Math.sin(a);
        const px = -cz * w;
        const pz = cx * w;
        const tx = cx * lean * h;
        const tz = cz * lean * h;
        const mx = cx * lean * h * 0.4;
        const mz = cz * lean * h * 0.4;
        verts.push(-px, 0, -pz, px, 0, pz, mx + px * 0.7, h * 0.5, mz + pz * 0.7);
        verts.push(-px, 0, -pz, mx + px * 0.7, h * 0.5, mz + pz * 0.7, mx - px * 0.7, h * 0.5, mz - pz * 0.7);
        verts.push(mx - px * 0.7, h * 0.5, mz - pz * 0.7, mx + px * 0.7, h * 0.5, mz + pz * 0.7, tx, h, tz);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      g.computeVertexNormals();
      return g;
    })();

    const box = new THREE.IcosahedronGeometry(0.5, 1);
    const light = new THREE.CylinderGeometry(0.08, 0.1, 0.06, 12);
    const bollardPost = new THREE.CylinderGeometry(0.035, 0.04, 0.65, 10);
    bollardPost.translate(0, 0.325, 0);
    const bollardHead = new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12);
    const boulder = new THREE.DodecahedronGeometry(0.65, 1);
    {
      const pos = boulder.attributes.position as THREE.BufferAttribute;
      const r = rng(31);
      for (let i = 0; i < pos.count; i++) {
        const s = 0.85 + r() * 0.25;
        pos.setXYZ(i, pos.getX(i) * s, pos.getY(i) * (0.65 + r() * 0.2), pos.getZ(i) * s);
      }
      boulder.computeVertexNormals();
    }
    const hill = new THREE.IcosahedronGeometry(1, 3);
    return { trunk, branch, blob, cyp, grass, box, light, bollardPost, bollardHead, boulder, hill };
  }, []);

  // grass material with wind sway
  const timeUniform = useRef({ value: 0 });
  const grassMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform.current;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           #ifdef USE_INSTANCING
             float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
             transformed.x += sin(uTime * 1.4 + ph) * 0.18 * position.y;
             transformed.z += cos(uTime * 1.1 + ph) * 0.1 * position.y;
           #endif`,
        );
    };
    return m;
  }, []);

  useFrame((_, dt) => {
    if (!transient.reducedMotion) timeUniform.current.value += dt;
  });

  const data = useMemo(() => {
    const r = rng(42);
    const trunks: Inst[] = [];
    const branches: Inst[] = [];
    const leaves: Inst[] = [];
    const lights: Inst[] = [];
    const olive = ["#7f8a68", "#6a7656", "#939c7d", "#5f6b4c", "#8a9475", "#9ea788"];

    OLIVES.forEach(([x, z, y, s]) => {
      const lean = (r() - 0.5) * 0.22;
      trunks.push({ p: [x, y, z], s: [s, s, s], r: [lean, r() * 6, lean * 0.6] });
      // 3 forked primary branches per olive tree
      for (let b = 0; b < 3; b++) {
        const ang = (b / 3) * Math.PI * 2 + r() * 0.6;
        branches.push({
          p: [x, y + 1.85 * s, z],
          s: [s, s, s],
          r: [Math.cos(ang) * 0.55, ang, Math.sin(ang) * 0.55],
        });
      }
      for (let k = 0; k < 18; k++) {
        const a = r() * Math.PI * 2;
        const d = r() * 1.85 * s;
        const sz = (0.5 + r() * 0.55) * s;
        leaves.push({
          p: [x + Math.cos(a) * d, y + 2.35 * s + r() * 1.4 * s, z + Math.sin(a) * d],
          s: [sz * 1.35, sz * 0.68, sz * 1.2],
          r: [r(), r(), r()],
          c: olive[k % olive.length],
        });
      }
      lights.push({ p: [x + 0.7, y + 0.03, z + 0.7], s: [1, 1, 1] });
    });

    const cypress: Inst[] = [];
    const cypCols = ["#3c4a2d", "#34422a", "#45532f"];
    for (let x = -12; x <= 17; x += 3.5) {
      const s = 0.92 + r() * 0.35;
      cypress.push({ p: [x, UPPER, -11.2 - r() * 0.6], s: [s, s * (0.95 + r() * 0.22), s], r: [(r() - 0.5) * 0.04, r() * 6, 0], c: cypCols[cypress.length % 3] });
    }
    for (let z = -6; z <= 12; z += 3.5) {
      const s = 0.92 + r() * 0.35;
      cypress.push({ p: [-16.6, UPPER, z], s: [s, s, s], r: [0, r() * 6, (r() - 0.5) * 0.04], c: cypCols[cypress.length % 3] });
    }

    const grass: Inst[] = [];
    const gcol = ["#cdbd8c", "#b9a978", "#dccfa2", "#a99b6c"];
    const addBed = (x0: number, x1: number, z0: number, z1: number, y: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const s = 0.6 + r() * 0.7;
        grass.push({
          p: [x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0)],
          s: [s, s * (0.8 + r() * 0.6), s],
          r: [0, r() * 6, 0],
          c: gcol[i % 4],
        });
      }
    };
    addBed(17.2, 19.6, -8, 14, UPPER, 130);
    addBed(-16, -14.2, -8, 14, UPPER, 100);
    addBed(-30, -9, 15, 18, LOWER, 170);
    addBed(11, 22, 15, 17, LOWER, 80);
    addBed(-6, 12, -10.5, -8.6, UPPER, 110);

    const boxwood: Inst[] = [];
    for (let i = 0; i < 28; i++) {
      const s = 0.7 + r() * 0.6;
      const side = i % 2 === 0;
      boxwood.push({
        p: [side ? 18.4 + r() : -15 - r(), UPPER + 0.3 * s, -7 + (i / 28) * 21],
        s: [s, s * 0.8, s],
        c: "#4d5d35",
      });
    }

    const boulders: Inst[] = [];
    const bCols = ["#b8b0a1", "#9b9487", "#c7bfb0"];
    for (let i = 0; i < 16; i++) {
      const side = i < 8 ? -1 : 1;
      const s = 0.55 + r() * 0.8;
      boulders.push({
        p: [side * (16 + r() * 4.5), UPPER + 0.1 * s, -9 + r() * 21],
        s: [s * 1.2, s * 0.75, s],
        r: [r() * 0.4, r() * 6, r() * 0.4],
        c: bCols[i % bCols.length],
      });
    }

    const bollardPosts: Inst[] = [];
    const bollardHeads: Inst[] = [];
    [-16.4, -13.6, -10.8].forEach((z) => {
      [-2.1, 3.1].forEach((x) => {
        bollardPosts.push({ p: [x, UPPER, z], s: [1, 1, 1] });
        bollardHeads.push({ p: [x, UPPER + 0.64, z], s: [1, 1, 1] });
      });
    });

    const hills: Inst[] = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + r() * 0.25;
      const d = 185 + r() * 65;
      const w = 52 + r() * 44;
      hills.push({
        p: [Math.cos(a) * d, -6, Math.sin(a) * d],
        s: [w, 14 + r() * 18, w * 0.72],
        r: [0, a, 0],
        c: i % 2 ? "#7a8264" : "#6c7459",
      });
    }

    return { trunks, branches, leaves, cypress, grass, boxwood, boulders, bollardPosts, bollardHeads, lights, hills };
  }, []);

  const hillMat = useMemo(() => {
    const m = mats.hill.clone();
    m.color.set("#ffffff");
    m.flatShading = true;
    return m;
  }, [mats]);

  const boulderMat = useMemo(() => {
    const m = mats.concrete.clone();
    m.color.set("#ffffff");
    return m;
  }, [mats]);

  return (
    <group name="landscape">
      <Instanced geometry={geos.trunk} material={mats.trunk} items={data.trunks} />
      <Instanced geometry={geos.branch} material={mats.trunk} items={data.branches} />
      <Instanced geometry={geos.blob} material={mats.foliage} items={data.leaves} />
      <Instanced geometry={geos.cyp} material={mats.foliage} items={data.cypress} />
      <Instanced geometry={geos.grass} material={grassMat} items={data.grass} cast={false} />
      <Instanced geometry={geos.box} material={mats.foliage} items={data.boxwood} />
      <Instanced geometry={geos.boulder} material={boulderMat} items={data.boulders} />
      <Instanced geometry={geos.bollardPost} material={mats.bronze} items={data.bollardPosts} />
      <Instanced geometry={geos.bollardHead} material={mats.uplight} items={data.bollardHeads} cast={false} />
      <Instanced geometry={geos.light} material={mats.uplight} items={data.lights} cast={false} />
      <Instanced geometry={geos.hill} material={hillMat} items={data.hills} cast={false} />
    </group>
  );
});
