"use client";
import { useEffect, useRef } from "react";
import { useVilla } from "@/stores/useVilla";

/**
 * Generative ambient soundscape (wind/water bed + slow warm pad) synthesised with
 * Web Audio — no audio files. Starts only from an explicit user toggle.
 */
export function useAmbientAudio() {
  const on = useVilla((s) => s.audioOn);
  const ctxRef = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!on) {
      const ctx = ctxRef.current;
      if (ctx && master.current) {
        master.current.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
        const t = window.setTimeout(() => ctx.suspend(), 1600);
        return () => window.clearTimeout(t);
      }
      return;
    }
    let ctx = ctxRef.current;
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      ctxRef.current = ctx;
      const out = ctx.createGain();
      out.gain.value = 0;
      out.connect(ctx.destination);
      master.current = out;

      // brown-noise bed through a slowly sweeping low-pass (wind + distant water)
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.2;
        }
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 520;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(lp.frequency);
      const nGain = ctx.createGain();
      nGain.gain.value = 0.35;
      noise.connect(lp).connect(nGain).connect(out);
      noise.start();
      lfo.start();

      // warm pad: A2, E3, C#4, G#4 with slow tremolo
      [110, 164.81, 277.18, 415.3].forEach((f, i) => {
        const o = ctx!.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        o.detune.value = (i - 1.5) * 4;
        const g = ctx!.createGain();
        g.gain.value = 0.028 / (i + 1);
        const trem = ctx!.createOscillator();
        trem.frequency.value = 0.07 + i * 0.03;
        const tg = ctx!.createGain();
        tg.gain.value = 0.012 / (i + 1);
        trem.connect(tg).connect(g.gain);
        o.connect(g).connect(out);
        o.start();
        trem.start();
      });
    }
    ctx.resume();
    master.current!.gain.setTargetAtTime(0.5, ctx.currentTime, 1.2);
  }, [on]);

  useEffect(
    () => () => {
      ctxRef.current?.close();
      ctxRef.current = null;
    },
    [],
  );
}
