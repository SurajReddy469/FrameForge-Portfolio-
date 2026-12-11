/**
 * Procedural, seamlessly tiling PBR material texture sets painted on <canvas>.
 * Each texture key produces matched albedo + normal + roughness maps derived from
 * a shared heightfield so stone joints, wood planks, concrete boards and marble
 * veins catch light physically in real-time 3D.
 */
import * as THREE from "three";

export const TEX_METRES = 2; // one texture tile covers 2 m × 2 m

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** periodic value noise so every texture tiles without seams */
function makeNoise(seed: number) {
  const r = rng(seed);
  const table = new Float32Array(256 * 256);
  for (let i = 0; i < table.length; i++) table[i] = r();
  const fade = (t: number) => t * t * (3 - 2 * t);
  const at = (x: number, y: number, p: number) =>
    table[(((y % p) + p) % p) * 256 + (((x % p) + p) % p)];
  const noise = (x: number, y: number, period: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = fade(x - xi);
    const yf = fade(y - yi);
    const a = at(xi, yi, period);
    const b = at(xi + 1, yi, period);
    const c = at(xi, yi + 1, period);
    const d = at(xi + 1, yi + 1, period);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  /** fbm over [0,1)² with base frequency f (integer → tileable) */
  return (u: number, v: number, f: number, oct = 4) => {
    let amp = 0.5;
    let sum = 0;
    let norm = 0;
    let freq = f;
    for (let o = 0; o < oct; o++) {
      sum += amp * noise(u * freq, v * freq, freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };
}

type RGB = [number, number, number];
const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const S = 512;

function toTexture(canvas: HTMLCanvasElement, srgb: boolean) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/**
 * Paint albedo, height (converted to tangent-space normal map via Sobel), and
 * roughness in a single pass so every surface joint and grain catches light.
 */
function paintPBR(
  size: number,
  normalStrength: number,
  fn: (u: number, v: number, x: number, y: number) => { rgb: RGB; h: number; r: number },
): PBRTextureSet {
  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const normalCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = size;
  roughCanvas.width = roughCanvas.height = size;
  normalCanvas.width = normalCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const nCtx = normalCanvas.getContext("2d")!;

  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const nImg = nCtx.createImageData(size, size);
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const { rgb, h, r } = fn(x / size, y / size, x, y);
      const idx = y * size + x;
      const i = idx * 4;
      cImg.data[i] = rgb[0];
      cImg.data[i + 1] = rgb[1];
      cImg.data[i + 2] = rgb[2];
      cImg.data[i + 3] = 255;

      const rv = Math.round(clamp01(r) * 255);
      rImg.data[i] = rv;
      rImg.data[i + 1] = rv;
      rImg.data[i + 2] = rv;
      rImg.data[i + 3] = 255;

      height[idx] = h;
    }
  }

  // Sobel normal map with wrap-around sampling for seamless tiling
  const at = (x: number, y: number) => height[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = at(x - 1, y - 1);
      const t = at(x, y - 1);
      const tr = at(x + 1, y - 1);
      const l = at(x - 1, y);
      const r = at(x + 1, y);
      const bl = at(x - 1, y + 1);
      const b = at(x, y + 1);
      const br = at(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * normalStrength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * normalStrength;
      const dz = 1;
      const inv = 1 / Math.hypot(dx, dy, dz);

      const i = (y * size + x) * 4;
      nImg.data[i] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 2] = Math.round((dz * inv * 0.5 + 0.5) * 255);
      nImg.data[i + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  return {
    map: toTexture(colorCanvas, true),
    normalMap: toTexture(normalCanvas, false),
    roughnessMap: toTexture(roughCanvas, false),
  };
}

export const painters: Record<
  "travertine" | "concrete" | "oak" | "marble" | "basalt" | "lawn" | "plaster" | "mosaic",
  () => PBRTextureSet
> = {
  travertine() {
    const n = makeNoise(11);
    const base = hex("#dad0c0");
    const warm = hex("#c8b393");
    const pale = hex("#ede6d9");
    const poreCol = hex("#9f8e73");
    const jointCol = hex("#9e917c");
    const r = rng(101);
    const slabShift = Array.from({ length: 8 }, () => (r() - 0.5) * 0.08);
    // 2 m tile → staggered running-bond travertine slabs (1.0 m × 0.5 m)
    return paintPBR(S, 2.2, (u, v, x, y) => {
      const row = Math.floor(y / 128);
      const sx = (x + (row % 2) * 128) % S;
      const col = Math.floor(sx / 256);
      const tone = slabShift[(row * 2 + col) % slabShift.length];

      const band = n(u * 0.4 + tone, v * 6.5, 2, 5);
      const blot = n(u, v, 4, 4);
      const micro = n(u, v, 32, 2);

      let rgb = mix(base, warm, clamp01((band - 0.4) * 2.3 + tone));
      rgb = mix(rgb, pale, clamp01((blot - 0.54) * 2.8));
      rgb = mix(rgb, warm, (micro - 0.5) * 0.14);

      const pit = n(u, v, 64, 2);
      const isPit = pit > 0.83;
      if (isPit) rgb = mix(rgb, poreCol, clamp01((pit - 0.83) * 4.5));

      const jx = sx % 256;
      const jy = y % 128;
      const edgeDist = Math.min(jx, 256 - jx, jy, 128 - jy);
      const joint = edgeDist < 2;
      const bevel = edgeDist < 5;

      let h = 0.68 + band * 0.12 + micro * 0.06 - (isPit ? (pit - 0.83) * 1.4 : 0);
      let rough = 0.56 + (1 - band) * 0.16 + (isPit ? 0.25 : 0);
      if (bevel && !joint) h -= (5 - edgeDist) * 0.04;
      if (joint) {
        rgb = mix(rgb, jointCol, 0.72);
        h = 0.15;
        rough = 0.94;
      }
      return { rgb, h, r: rough };
    });
  },
  concrete() {
    const n = makeNoise(23);
    const base = hex("#a6a29b");
    const dark = hex("#848078");
    const light = hex("#bfbbb2");
    const r = rng(202);
    const boardShift = Array.from({ length: 8 }, () => (r() - 0.5) * 0.12);
    return paintPBR(S, 2.6, (u, v, x, y) => {
      const board = Math.floor(y / 64);
      const bTone = boardShift[board % boardShift.length];
      const blot = n(u, v, 3, 5);
      const grain = n(u * 0.5, v * 8, 4, 3);
      const fine = n(u, v, 48, 2);

      let rgb = mix(dark, light, clamp01(blot * 1.35 - 0.15 + bTone));
      rgb = mix(rgb, base, 0.35);
      rgb = mix(rgb, hex("#938f88"), clamp01((grain - 0.45) * 0.45));
      rgb = mix(rgb, hex("#7d7a73"), clamp01((fine - 0.55) * 0.4));

      let h = 0.65 + blot * 0.12 + grain * 0.08 + fine * 0.06;
      let rough = 0.78 + fine * 0.16;

      // board-formed plank seam every 0.25 m
      if (y % 64 < 2) {
        rgb = mix(rgb, hex("#6d6a64"), 0.55);
        h = 0.32;
        rough = 0.95;
      }
      // vertical butt joints staggered per board
      const vx = (x + (board % 2) * 256) % 512;
      if (vx < 2) {
        rgb = mix(rgb, hex("#6d6a64"), 0.45);
        h = 0.36;
      }
      // architectural form-tie cones on a 1 m grid
      const dx = (x % 256) - 128;
      const dy = (y % 256) - 96;
      const d2 = dx * dx + dy * dy;
      if (d2 < 25) {
        const k = 1 - Math.sqrt(d2) / 5;
        rgb = mix(rgb, hex("#524f4a"), 0.85 * k);
        h -= 0.45 * k;
        rough = 0.96;
      }
      return { rgb, h, r: rough };
    });
  },
  oak() {
    const n = makeNoise(37);
    const light = hex("#c79f70");
    const mid = hex("#ad8356");
    const dark = hex("#86603b");
    const plankW = 64; // 0.25 m boards
    const r = rng(5);
    const tones = Array.from({ length: 16 }, () => r());
    return paintPBR(S, 1.8, (u, v, x, y) => {
      const p = Math.floor(x / plankW);
      const tone = tones[p % 16];
      const warp = n(u + tone * 0.3, v * 0.35, 4, 4);
      const grain = Math.sin((u * 150 + warp * 20 + tone * 12) * Math.PI);
      const fine = n(u * 10, v * 0.4, 8, 3);
      const pores = n(u * 20, v * 2, 16, 2);

      let rgb = mix(dark, light, clamp01(0.32 + tone * 0.42 + grain * 0.1 + (fine - 0.5) * 0.38));
      rgb = mix(rgb, mid, 0.22);
      if (pores > 0.78) rgb = mix(rgb, hex("#6b4c2e"), (pores - 0.78) * 1.4);

      const px = x % plankW;
      const endJoint = (y + p * 137) % 512 < 2;
      const seam = px < 2 || px >= plankW - 1 || endJoint;

      let h = 0.65 + grain * 0.06 + fine * 0.05 - (pores > 0.78 ? 0.08 : 0);
      let rough = 0.36 + (1 - tone) * 0.12 + (grain * 0.05 + 0.05);
      if (seam) {
        rgb = mix(rgb, hex("#4b3521"), 0.7);
        h = 0.22;
        rough = 0.85;
      }
      return { rgb, h, r: rough };
    });
  },
  marble() {
    const n = makeNoise(51);
    const base = hex("#f2eee8");
    const softGrey = hex("#e0dad1");
    const veinDark = hex("#7f7972");
    const gold = hex("#b89a6f");
    return paintPBR(S, 0.9, (u, v) => {
      const w = n(u, v, 2, 6);
      const w2 = n(u + 0.3, v + 0.1, 4, 4);
      const s = Math.abs(Math.sin((u * 2 + v * 3 + w * 5.2) * Math.PI));
      const s2 = Math.abs(Math.sin((u * 5 - v * 2 + w2 * 4.0) * Math.PI));
      const vv = Math.pow(1 - s, 20);
      const vv2 = Math.pow(1 - s2, 34) * 0.55;
      const soft = n(u, v, 3, 4);

      let rgb = mix(base, softGrey, soft * 0.55);
      rgb = mix(rgb, veinDark, clamp01((vv + vv2) * 1.35));
      rgb = mix(rgb, gold, clamp01(Math.pow(1 - s, 54) * 0.75));

      const veinDepth = clamp01(vv + vv2);
      const h = 0.8 - veinDepth * 0.12;
      const rough = 0.12 + veinDepth * 0.18 + soft * 0.05;
      return { rgb, h, r: rough };
    });
  },
  basalt() {
    const n = makeNoise(67);
    return paintPBR(S, 2.0, (u, v, x, y) => {
      const f = n(u, v, 36, 3);
      const b = n(u, v, 3, 4);
      const speck = n(u, v, 96, 1);
      let rgb = mix(hex("#282624"), hex("#474440"), clamp01(f * 0.65 + b * 0.45 - 0.15));
      if (speck > 0.82) rgb = mix(rgb, hex("#595550"), 0.4);

      const joint = x % 256 < 2 || y % 512 < 2;
      let h = 0.65 + f * 0.12;
      let rough = 0.46 + (1 - b) * 0.18;
      if (joint) {
        rgb = mix(rgb, hex("#161513"), 0.8);
        h = 0.2;
        rough = 0.92;
      }
      return { rgb, h, r: rough };
    });
  },
  lawn() {
    const n = makeNoise(79);
    return paintPBR(S, 2.4, (u, v) => {
      const b = n(u, v, 4, 4);
      const f = n(u, v, 64, 3);
      const blade = n(u * 2, v * 2, 128, 1);
      let rgb = mix(hex("#45542d"), hex("#6a7b41"), clamp01(b * 1.25 - 0.1));
      rgb = mix(rgb, hex("#839452"), clamp01((f - 0.5) * 2.0));
      rgb = mix(rgb, hex("#3a4626"), clamp01((0.35 - blade) * 1.5));
      return { rgb, h: 0.4 + blade * 0.45 + f * 0.15, r: 0.88 + (1 - f) * 0.1 };
    });
  },
  plaster() {
    const n = makeNoise(97);
    return paintPBR(S, 1.1, (u, v) => {
      const b = n(u, v, 5, 4);
      const fine = n(u, v, 40, 2);
      const rgb = mix(hex("#e8e2d7"), hex("#f5f2eb"), clamp01(b * 1.35 - 0.18 + (fine - 0.5) * 0.12));
      return { rgb, h: 0.6 + b * 0.12 + fine * 0.08, r: 0.88 + fine * 0.08 };
    });
  },
  mosaic() {
    const n = makeNoise(103);
    const r = rng(9);
    const tiles = Array.from({ length: 64 * 64 }, () => r());
    return paintPBR(S, 2.2, (u, v, x, y) => {
      const tx = Math.floor(x / 16);
      const ty = Math.floor(y / 16);
      const t = tiles[(ty % 64) * 64 + (tx % 64)];
      let rgb = mix(hex("#2f7e86"), hex("#6ec0c1"), t * 0.75 + n(u, v, 4, 2) * 0.25);
      const gx = x % 16;
      const gy = y % 16;
      const grout = gx < 2 || gy < 2;
      let h = 0.78 - Math.abs(gx - 8) * 0.01 - Math.abs(gy - 8) * 0.01;
      let rough = 0.16 + t * 0.1;
      if (grout) {
        rgb = hex("#cfdcd7");
        h = 0.25;
        rough = 0.92;
      }
      return { rgb, h, r: rough };
    });
  },
};

export type TextureKey = keyof typeof painters;

export function buildTexture(key: TextureKey) {
  return painters[key]();
}

/** Paint every PBR texture set one per frame so the loader reflects real work. */
export async function buildAllTextures(onEach: (k: TextureKey) => void) {
  const out = {} as Record<TextureKey, PBRTextureSet>;
  for (const k of Object.keys(painters) as TextureKey[]) {
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    out[k] = buildTexture(k);
    onEach(k);
  }
  return out;
}
