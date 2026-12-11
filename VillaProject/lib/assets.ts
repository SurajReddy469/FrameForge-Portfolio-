/**
 * Hybrid-rendering asset manifest.
 *
 * Every story scene renders live in WebGL today. When photoreal renders exist,
 * add them here and SceneTransition cross-fades them over the 3D view for that
 * scene (image), or scrubs a camera-move video with scroll (video).
 * Paths are relative to /public. Leave a field undefined to keep the live 3D view.
 * See docs/ASSETS.md for formats, sizes and generation prompts.
 */
export interface SceneAsset {
  /** 16:9 still, ≥ 2560×1440, WebP/AVIF, e.g. "images/scene-03-living.webp" */
  image?: string;
  /** portrait still for phones, ≥ 1170×2532 */
  imageMobile?: string;
  /** H.264/VP9, all-intra or short GOP for smooth scrubbing, e.g. "videos/scene-03-living.mp4" */
  video?: string;
  alt: string;
}

export const SCENE_ASSETS: Record<string, SceneAsset> = {
  arrival: { alt: "Aerial approach to the AURELIA villa" },
  architecture: { alt: "The cantilevered first floor seen from the garden" },
  living: { alt: "Double-height living room with travertine hearth" },
  kitchen: { alt: "Kitchen with Calacatta marble island" },
  master: { alt: "Master suite in the cantilever" },
  spa: { alt: "Spa bathroom with freestanding stone tub" },
  outdoor: { alt: "Infinity pool, lounge and gardens" },
  invitation: { alt: "The villa at dusk" },
};

/** Professional model slot. When present, VillaModel can be replaced by a GLB loader. */
export const MODEL_ASSET: { url?: string; draco?: boolean } = {};

export const HAS_RENDERED_ASSETS = Object.values(SCENE_ASSETS).some((a) => a.image || a.video);
