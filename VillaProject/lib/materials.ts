import * as THREE from "three";
import { TEX_METRES, type PBRTextureSet, type TextureKey } from "./textures";

export type Textures = Record<TextureKey, PBRTextureSet>;

/** Build the full PBR material kit for the villa from the procedural PBR texture sets. */
export function createMaterials(t: Textures) {
  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);

  const m = {
    travertine: std({
      map: t.travertine.map,
      normalMap: t.travertine.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: t.travertine.roughnessMap,
      roughness: 1,
      envMapIntensity: 0.75,
    }),
    travertineFloor: std({
      map: t.travertine.map,
      normalMap: t.travertine.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: t.travertine.roughnessMap,
      roughness: 0.62,
      envMapIntensity: 0.95,
    }),
    concrete: std({
      map: t.concrete.map,
      normalMap: t.concrete.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: t.concrete.roughnessMap,
      roughness: 1,
      envMapIntensity: 0.65,
    }),
    oak: std({
      map: t.oak.map,
      normalMap: t.oak.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: t.oak.roughnessMap,
      roughness: 1,
      envMapIntensity: 0.8,
    }),
    oakFloor: std({
      map: t.oak.map,
      normalMap: t.oak.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: t.oak.roughnessMap,
      roughness: 0.82,
      envMapIntensity: 0.9,
    }),
    marble: phys({
      map: t.marble.map,
      normalMap: t.marble.normalMap,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: t.marble.roughnessMap,
      roughness: 0.9,
      clearcoat: 0.75,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
      envMapIntensity: 1.1,
    }),
    basalt: std({
      map: t.basalt.map,
      normalMap: t.basalt.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: t.basalt.roughnessMap,
      roughness: 0.95,
      envMapIntensity: 0.85,
    }),
    lawn: std({
      map: t.lawn.map,
      normalMap: t.lawn.normalMap,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: t.lawn.roughnessMap,
      roughness: 1,
      envMapIntensity: 0.45,
    }),
    plaster: std({
      map: t.plaster.map,
      normalMap: t.plaster.normalMap,
      normalScale: new THREE.Vector2(0.3, 0.3),
      roughnessMap: t.plaster.roughnessMap,
      roughness: 1,
      envMapIntensity: 0.55,
    }),
    mosaic: phys({
      map: t.mosaic.map,
      normalMap: t.mosaic.normalMap,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: t.mosaic.roughnessMap,
      roughness: 0.9,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.0,
    }),
    glass: phys({
      color: "#c2d4d3",
      metalness: 0,
      roughness: 0.03,
      transparent: true,
      opacity: 0.2,
      ior: 1.52,
      reflectivity: 0.95,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.6,
      side: THREE.DoubleSide,
      depthWrite: false,
      specularIntensity: 1,
    }),
    showerGlass: phys({
      color: "#e2ecea",
      roughness: 0.05,
      transparent: true,
      opacity: 0.14,
      ior: 1.5,
      clearcoat: 0.9,
      envMapIntensity: 2.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    smokedGlass: phys({
      color: "#1f1d1b",
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1,
      envMapIntensity: 1.8,
    }),
    bronze: std({ color: "#27221e", metalness: 0.88, roughness: 0.3, envMapIntensity: 1.1 }),
    brass: std({ color: "#bfa37a", metalness: 0.96, roughness: 0.24, envMapIntensity: 1.25 }),
    steel: std({ color: "#cfccc6", metalness: 0.96, roughness: 0.2, envMapIntensity: 1.2 }),
    mirror: std({ color: "#d8dcda", metalness: 0.95, roughness: 0.06, envMapIntensity: 2.4 }),
    black: std({ color: "#151413", roughness: 0.65 }),
    white: std({ color: "#f2eee7", roughness: 0.55 }),
    linen: phys({ color: "#efe9de", roughness: 0.96, sheen: 1, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.85 }),
    fabricIvory: phys({ color: "#e8e0d0", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#fff6e8"), sheenRoughness: 0.75 }),
    fabricTaupe: phys({ color: "#a49682", roughness: 0.95, sheen: 1, sheenColor: new THREE.Color("#e8dcc8"), sheenRoughness: 0.75 }),
    fabricOlive: phys({ color: "#626b59", roughness: 0.92, sheen: 1, sheenColor: new THREE.Color("#9aa38c"), sheenRoughness: 0.65 }),
    rug: std({ color: "#cfc4b2", roughness: 0.98 }),
    leather: phys({ color: "#7b4929", roughness: 0.48, clearcoat: 0.15, clearcoatRoughness: 0.4 }),
    ceramic: phys({ color: "#f6f3ee", roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.1 }),
    foliage: std({ color: "#ffffff", roughness: 0.82 }),
    trunk: std({ color: "#594838", roughness: 0.95 }),
    soil: std({ color: "#382d24", roughness: 1 }),
    gravel: std({ color: "#c2baaa", roughness: 0.95 }),
    hill: std({ color: "#747a5e", roughness: 0.95 }),
    // Emissive materials — their intensity is driven by the day/night mix every frame.
    glowWarm: std({ color: "#fff3df", emissive: new THREE.Color("#ffc983"), emissiveIntensity: 0.2, roughness: 0.55 }),
    led: std({ color: "#1a1714", emissive: new THREE.Color("#ffcf8f"), emissiveIntensity: 0 }),
    uplight: std({ color: "#1a1714", emissive: new THREE.Color("#ffd9a3"), emissiveIntensity: 0 }),
    fire: std({ color: "#1a0a04", emissive: new THREE.Color("#ff7a2a"), emissiveIntensity: 0 }),
  };
  return m;
}

export type Materials = ReturnType<typeof createMaterials>;

const geoCache = new Map<string, THREE.BufferGeometry>();

/**
 * Box geometry with UVs scaled to world metres, so a 16 m wall and a 1 m plinth
 * show the same texture scale instead of stretching one tile over each face.
 */
export function worldBox(w: number, h: number, d: number) {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
  const hit = geoCache.get(key);
  if (hit) return hit;
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // face order: +x, -x, +y, -y, +z, -z (4 verts each)
  const dims: [number, number][] = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * dims[f][0]) / TEX_METRES, (uv.getY(i) * dims[f][1]) / TEX_METRES);
    }
  }
  uv.needsUpdate = true;
  geoCache.set(key, g);
  return g;
}

export function disposeMaterials(m: Materials) {
  Object.values(m).forEach((mat) => mat.dispose());
  geoCache.forEach((g) => g.dispose());
  geoCache.clear();
}
