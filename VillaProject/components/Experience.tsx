"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, type ReactNode } from "react";
import { useBoot } from "@/hooks/useBoot";
import { useLenis } from "@/hooks/useLenis";
import { useAmbientAudio } from "@/hooks/useAmbientAudio";
import { LOAD_TASKS, useVilla } from "@/stores/useVilla";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { Navigation } from "@/components/navigation/Navigation";
import { ScrollExperience } from "@/components/sections/ScrollExperience";
import { FloorPlanExplorer } from "@/components/sections/FloorPlanExplorer";
import { InquiryForm } from "@/components/sections/InquiryForm";
import { Footer } from "@/components/sections/Footer";
import { ExploreDock } from "@/components/ui/ExploreDock";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { Grain } from "@/components/ui/Grain";
import { SceneTransition } from "@/components/ui/SceneTransition";
import { WebGLFallback } from "@/components/ui/WebGLFallback";

// three.js + the scene are split into their own chunk and loaded client-side only
const VillaScene = dynamic(() => import("@/components/three/VillaScene"), { ssr: false });

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Experience() {
  useBoot();
  useLenis();
  useAmbientAudio();
  const webgl = useVilla((s) => s.webgl);
  const setWebgl = useVilla((s) => s.setWebgl);
  const mode = useVilla((s) => s.mode);

  // without WebGL there is nothing further to load beyond fonts
  useEffect(() => {
    if (webgl === false) {
      const { complete } = useVilla.getState();
      LOAD_TASKS.filter((t) => t !== "fonts").forEach(complete);
    }
  }, [webgl]);

  return (
    <>
      <LoadingScreen />
      {webgl === true && (
        <SceneBoundary onError={() => setWebgl(false)}>
          <VillaScene />
        </SceneBoundary>
      )}
      {webgl === false && <WebGLFallback />}
      <SceneTransition />
      <Navigation />
      <main className={`content ${mode === "explore" ? "is-hidden" : ""}`}>
        <ScrollExperience />
        <FloorPlanExplorer />
        <InquiryForm />
        <Footer />
      </main>
      <ExploreDock />
      <CustomCursor />
      <Grain />
    </>
  );
}
