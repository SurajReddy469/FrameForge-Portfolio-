"use client";
import { Volume2, VolumeX } from "lucide-react";
import { useVilla } from "@/stores/useVilla";

/** Explicit, user-controlled ambient sound. Nothing plays until this is pressed. */
export function AudioToggle() {
  const on = useVilla((s) => s.audioOn);
  const setAudio = useVilla((s) => s.setAudio);
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={() => setAudio(!on)}
      aria-pressed={on}
      aria-label={on ? "Mute ambient sound" : "Play ambient sound"}
      title={on ? "Sound on" : "Sound off"}
    >
      {on ? <Volume2 size={16} strokeWidth={1.4} /> : <VolumeX size={16} strokeWidth={1.4} />}
    </button>
  );
}
