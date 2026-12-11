# AURELIA — Asset manifest & replacement guide

The site ships as a **procedural architectural prototype**: every surface, plant and texture
is generated in code (no downloads). It is designed so photoreal production assets can be
dropped in without touching the interaction code.

## What is procedural today

| Item | Where | Replace with |
|---|---|---|
| Villa architecture | `components/three/VillaModel.tsx` | GLB of the villa (see below) |
| Furniture | `components/three/Furniture.tsx`, `InteriorScene.tsx` | Furniture inside the same GLB, or separate GLBs |
| Materials (travertine, board-formed concrete, oak, Calacatta, basalt, lawn, plaster, pool mosaic) | `lib/textures.ts` (canvas-painted, 2 m tiles) | 2K/4K PBR sets in `public/textures/<material>/` (basecolor, normal, roughness, AO) |
| Vegetation | `components/three/Landscape.tsx` (instanced) | Instanced GLB plants (olive, cypress, feather grass, boxwood) |
| Reflections | drei `<Environment>` with Lightformers | An HDRI in `public/textures/env/` (e.g. 4K .hdr, clear afternoon) |
| Story scenes | Live WebGL | Pre-rendered stills / scroll-scrubbed video via `lib/assets.ts` |

## Professional model spec

- Format: `.glb` (glTF 2.0), Draco **or** Meshopt compressed. Put it at `public/models/villa.glb`.
- Units: metres, +Y up, villa origin as in `lib/villa.ts` (+X east, +Z south toward the pool).
  Ground floor finished level y = 0.40, first floor y = 4.00, roof soffit y = 7.40.
- Node names: `GF_*`, `FF_*`, `ROOF_*` so the floor cutaway can toggle groups
  (mirrors the `GroundFloor` / `FirstFloor` / `Roofs` groups in `VillaModel.tsx`).
- Glass as separate meshes using `KHR_materials_transmission` or a material named `Glass`.
- Budget: ≤ 400k triangles total, textures ≤ 2048 px (KTX2/Basis preferred), ≤ 15 MB transferred.
- Integration: load with drei `useGLTF("/models/villa.glb", true)` (Draco decoder) inside the
  existing `<Suspense>` in `VillaScene.tsx`; keep `RoomHotspots`, `CameraController` and the
  floor plan — they read from `lib/villa.ts`, not from the geometry.

## Cinematic render slots (`lib/assets.ts`)

For each story scene you can add `image` (2560×1440+ WebP/AVIF), `imageMobile` (1170×2532) or
`video` (H.264/VP9, short GOP or all-intra so scrubbing is smooth, 4–6 s camera move matching the
live camera path). `SceneTransition` cross-fades them over the 3D view; with nothing set, the live
scene shows.

## Generation prompts (consistent across all scenes)

Shared style line — append to every prompt:
> photoreal architectural visualisation, V-Ray/Corona quality, ACES filmic, soft natural light,
> 35 mm lens, eye level unless stated, travertine #D9CFBF, board-formed concrete, warm white oak,
> bronze window frames #2B2622, champagne accents #B69B74, olive and cypress planting, no people,
> no text, no watermark

1. **Arrival (aerial)** — Two-storey modern luxury villa on a travertine podium, double-height glass
   living wing on the west with a travertine blade wall, concrete first floor cantilevered 8 m to
   the east over an outdoor lounge, 18 m infinity pool along the south edge, cypress rows and olive
   trees, rolling hills, late-afternoon sun from the south-east, aerial 3/4 view from the south-east.
2. **Architecture** — Low angle under the 8 m concrete cantilever, oak soffit with a warm LED reveal,
   full-height glazing with slim bronze mullions, oak louvres on the upper bathroom.
3. **Living** — Seven-metre double-height living room, full-height south glazing, honed travertine
   hearth wall with a long linear fireplace, floating oak stair on a board-formed concrete wall,
   ivory bouclé sofas, a sculptural double halo pendant in brass and warm light.
4. **Kitchen** — Minimal kitchen with a monolithic Calacatta waterfall island, cognac leather stools on
   brass legs, fluted oak tall joinery, backlit floating oak shelves on a marble splash, brass pendants.
5. **Master suite** — Bedroom inside a cantilever, glazed on two sides to the garden, oak ceiling and
   oak headboard wall with a hidden light line, low bed in linen, travertine nightstands.
6. **Spa bathroom** — Freestanding oval stone tub, travertine and honed basalt walls, walk-in rain
   shower behind clear glass, floating oak vanity with backlit mirror, light filtered through oak louvres.
7. **Outdoor living** — Infinity pool with water spilling over the southern edge toward a lower lawn,
   sun loungers on travertine, sheltered lounge with fire table beneath the cantilever.
8. **Invitation (dusk)** — Same as 1 from the south-west at blue hour: warm interior light, underwater
   pool lighting, garden uplights on olive trees, LED reveals under the roof edges.
