"use client";
/**
 * The full-screen WebGL stage. Loaded with next/dynamic (ssr: false) so three.js
 * stays out of the initial bundle. Builds procedural textures with real progress
 * reporting, pre-compiles shaders, and adapts quality to the device.
 */
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { buildAllTextures } from "@/lib/textures";
import { createMaterials, disposeMaterials, type Materials } from "@/lib/materials";
import { transient, useVilla } from "@/stores/useVilla";
import { MaterialsProvider } from "./kit";
import { VillaModel } from "./VillaModel";
import { InteriorScene } from "./InteriorScene";
import { Landscape } from "./Landscape";
import { PoolWater } from "./PoolWater";
import { EnvironmentLighting } from "./EnvironmentLighting";
import { CameraController, controlsRef } from "./CameraController";
import { RoomHotspots } from "./RoomHotspots";

/** compile every program before reveal, then mark the first real frame */
function Warmup() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const complete = useVilla((s) => s.complete);
  const stage = useRef<"compiling" | "compiled" | "done">("compiling");
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        stage.current = "compiled";
        complete("shaders");
      });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, complete]);
  useFrame(() => {
    if (stage.current === "compiled") {
      stage.current = "done";
      requestAnimationFrame(() => complete("first-frame"));
    }
  });
  return null;
}

function Effects({ quality }: { quality: "high" | "low" }) {
  const night = useVilla((s) => s.night);
  if (quality === "low") return null;
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO halfRes aoRadius={1.6} intensity={2.2} distanceFalloff={0.6} quality="medium" />
      <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.2} intensity={night ? 0.9 : 0.35} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.55} />
    </EffectComposer>
  );
}

function Stage({ mats }: { mats: Materials }) {
  const floor = useVilla((s) => s.floor);
  const quality = useVilla((s) => s.quality);
  const mode = useVilla((s) => s.mode);
  return (
    <MaterialsProvider value={mats}>
      <EnvironmentLighting quality={quality} />
      <group
        onDoubleClick={(e) => {
          if (mode !== "explore" || !controlsRef.current) return;
          e.stopPropagation();
          const c = controlsRef.current;
          const d = c.distance;
          c.setTarget(e.point.x, e.point.y, e.point.z, true);
          c.dollyTo(Math.max(d * 0.45, c.minDistance + 0.5), true);
        }}
      >
        <VillaModel floor={floor} />
        <InteriorScene floor={floor} />
      </group>
      <Landscape />
      <PoolWater />
      <RoomHotspots />
      <Effects quality={quality} />
      <Warmup />
    </MaterialsProvider>
  );
}

export default function VillaScene() {
  const [mats, setMats] = useState<Materials | null>(null);
  const complete = useVilla((s) => s.complete);
  const setQuality = useVilla((s) => s.setQuality);
  const covered = useVilla((s) => s.sceneCovered);
  const mode = useVilla((s) => s.mode);

  useEffect(() => {
    complete("scene-code");
    let alive = true;
    let built: Materials | null = null;
    buildAllTextures((k) => complete(`tex-${k}` as Parameters<typeof complete>[0])).then((tex) => {
      if (!alive) {
        Object.values(tex).forEach((set) => {
          set.map.dispose();
          set.normalMap.dispose();
          set.roughnessMap.dispose();
        });
        return;
      }
      built = createMaterials(tex);
      setMats(built);
    });
    return () => {
      alive = false;
      if (built) {
        Object.values(built).forEach((m) => {
          const mm = m as THREE.MeshStandardMaterial;
          mm.map?.dispose();
          mm.normalMap?.dispose();
          mm.roughnessMap?.dispose();
        });
        disposeMaterials(built);
      }
    };
  }, [complete]);

  // low-power devices start on the lighter pipeline
  useEffect(() => {
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    if (transient.isMobile && (cores <= 4 || mem <= 4)) setQuality("low");
  }, [setQuality]);

  const maxDpr = transient.isMobile ? 1.5 : 1.75;

  return (
    <div className={`scene-root ${mode === "explore" ? "is-interactive" : ""}`} aria-hidden={mode !== "explore"}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={[1, maxDpr]}
        frameloop={covered && mode === "story" ? "never" : "always"}
        gl={{ antialias: true, powerPreference: "high-performance", stencil: false }}
        camera={{ fov: 38, near: 0.08, far: 1200, position: [30, 13, 40] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <PerformanceMonitor flipflops={2} onDecline={() => setQuality("low")} />
        <AdaptiveDpr />
        <CameraController />
        <Suspense fallback={null}>{mats && <Stage mats={mats} />}</Suspense>
      </Canvas>
    </div>
  );
}
