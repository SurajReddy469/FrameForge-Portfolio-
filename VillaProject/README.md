# AURELIA — The Private Residence

Immersive 3D website for a fictional luxury villa. Next.js (App Router, static export), React,
TypeScript, Tailwind CSS v4, three.js / React Three Fiber / drei, react-postprocessing, GSAP
ScrollTrigger, Lenis, Zustand, Lucide.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out (relative paths: host it from any folder)
npx serve out      # preview the production build
```

Optional: set `NEXT_PUBLIC_INQUIRY_ENDPOINT=https://…` at build time to POST the viewing form as JSON.
Without it the form is a clearly labelled local demonstration.

## What is real vs. prototype

- **Real, working:** scroll-driven 8-scene camera story (reversible), explore mode (orbit, zoom,
  touch, double-click focus), floor cutaways with hover highlights, room hotspots and navigation,
  camera reset, fullscreen, day/night with animated lighting, interactive floor plans linked to 3D,
  loader driven by real loading steps, custom cursor, magnetic buttons, generative ambient audio
  (user-started), reduced-motion support, no-WebGL fallback, adaptive quality/DPR, validated form.
- **Prototype:** the villa, furniture, textures and plants are procedural. See `docs/ASSETS.md` for
  model specs, render slots and prompts to reach photoreal quality.

## Structure

```
app/                     layout, page, global styles
components/three/        VillaScene, VillaModel, InteriorScene, Furniture, Landscape,
                         PoolWater, EnvironmentLighting, CameraController, RoomHotspots, kit
components/sections/     ScrollExperience, FloorPlanExplorer, InquiryForm, Footer
components/navigation/   Navigation (+ full-screen menu)
components/ui/           LoadingScreen, ExploreDock, DayNightToggle, CustomCursor, Magnetic,
                         SceneTransition, AudioToggle, Grain, WebGLFallback, VillaElevation
hooks/                   useBoot, useLenis, useAmbientAudio
lib/                     villa (rooms, shots, story), textures, materials, assets, scroll
stores/                  useVilla (Zustand + transient per-frame values)
public/{models,textures,videos,images}/   slots for production assets
```

Room data lives once in `lib/villa.ts`; the 3D hotspots, camera shots, floor plans and story all read it.
