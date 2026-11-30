"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Headphones,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from "lucide-react";
import { SectionLabel } from "./ui";

type Mode = "anc" | "transparency" | "off";
type Scene = "subway" | "acoustic" | "spatial";

const scenes: { id: Scene; label: string; tag: string; description: string }[] = [
  {
    id: "subway",
    label: "Metro Transit",
    tag: "Low-Frequency Rumble (60Hz)",
    description: "Simulates high-amplitude train motor hum, rail vibrations, and commuter chatter.",
  },
  {
    id: "acoustic",
    label: "Studio Master",
    tag: "High-Fidelity Vocal & Strings",
    description: "Pure acoustic resonance, micro-dynamics, and delicate vocal transients.",
  },
  {
    id: "spatial",
    label: "3D Binaural Soundstage",
    tag: "360° Object-based Audio",
    description: "Dynamic spatial panning across virtual elevation and azimuth channels.",
  },
];

export function AudioExperience() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("anc");
  const [scene, setScene] = useState<Scene>("subway");
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const [meterBars, setMeterBars] = useState<number[]>(new Array(28).fill(12));

  // Initialize or resume AudioContext safely on user gesture
  const startAudio = async () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Master Gain
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(isMuted ? 0 : volume * 0.35, ctx.currentTime);
        masterGain.connect(ctx.destination);
        gainNodeRef.current = masterGain;

        // Biquad filter for ANC simulation
        const filter = ctx.createBiquadFilter();
        filter.type = "lowshelf";
        filter.frequency.setValueAtTime(450, ctx.currentTime);
        filter.gain.setValueAtTime(-28, ctx.currentTime); // ANC default: deep attenuation
        filter.connect(masterGain);
        filterNodeRef.current = filter;

        // Synthetic ambient noise buffer (white noise passed through lowpass)
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setValueAtTime(140, ctx.currentTime);
        noiseFilter.Q.setValueAtTime(1.2, ctx.currentTime);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.02, ctx.currentTime); // Subtle ambient baseline
        noiseGainRef.current = noiseGain;

        whiteNoise.connect(noiseFilter);
        noiseFilter.connect(filter);
        whiteNoise.start();

        // Musical chord progression (warm analog pads)
        const freqs = [174.61, 220.0, 261.63, 329.63]; // Fmaj7 chord
        const oscs: OscillatorNode[] = [];

        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx % 2 === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          const chordGain = ctx.createGain();
          chordGain.gain.setValueAtTime(0.08 / (idx + 1), ctx.currentTime);

          // Subtle LFO modulation for organic analog feel
          const lfo = ctx.createOscillator();
          lfo.frequency.setValueAtTime(0.2 + idx * 0.1, ctx.currentTime);
          const lfoGain = ctx.createGain();
          lfoGain.gain.setValueAtTime(2.5, ctx.currentTime);
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);
          lfo.start();

          osc.connect(chordGain);
          chordGain.connect(masterGain);
          osc.start();
          oscs.push(osc);
        });

        oscNodesRef.current = oscs;
      }

      if (audioCtxRef.current.state === "suspended") {
        await audioCtxRef.current.resume();
      }

      setIsPlaying(true);
    } catch (e) {
      console.warn("Web Audio interaction permitted upon user click", e);
      setIsPlaying(true);
    }
  };

  const stopAudio = () => {
    if (audioCtxRef.current && audioCtxRef.current.state === "running") {
      audioCtxRef.current.suspend();
    }
    setIsPlaying(false);
  };

  // Update acoustic filter behavior when Mode changes
  useEffect(() => {
    if (!filterNodeRef.current || !noiseGainRef.current || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const filter = filterNodeRef.current;
    const noise = noiseGainRef.current;

    const t = ctx.currentTime;
    if (mode === "anc") {
      // Maximum suppression of low-frequency ambient interference
      filter.type = "lowshelf";
      filter.frequency.setTargetAtTime(600, t, 0.15);
      filter.gain.setTargetAtTime(-34, t, 0.15); // -34dB active cancellation
      noise.gain.setTargetAtTime(0.005, t, 0.15);
    } else if (mode === "transparency") {
      // Microphones amplify external vocal bandwidth (1 kHz - 4 kHz)
      filter.type = "peaking";
      filter.frequency.setTargetAtTime(2400, t, 0.15);
      filter.gain.setTargetAtTime(4.5, t, 0.15);
      noise.gain.setTargetAtTime(0.08, t, 0.15);
    } else {
      // Passive isolation only: mild natural acoustic slope
      filter.type = "lowshelf";
      filter.frequency.setTargetAtTime(250, t, 0.15);
      filter.gain.setTargetAtTime(-8, t, 0.15);
      noise.gain.setTargetAtTime(0.045, t, 0.15);
    }
  }, [mode]);

  // Volume & Mute handling
  useEffect(() => {
    if (!gainNodeRef.current || !audioCtxRef.current) return;
    const targetGain = isMuted ? 0 : volume * 0.35;
    gainNodeRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.05);
  }, [volume, isMuted]);

  // Cleanup Web Audio on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Visual Waveform Animation Frame
  useEffect(() => {
    let phase = 0;
    const updateMeter = () => {
      phase += 0.08;
      const bars = new Array(28).fill(0).map((_, i) => {
        if (!isPlaying) return 6;
        const base = Math.sin(phase + i * 0.35) * 0.5 + 0.5;
        const noiseFactor = Math.random() * 0.3;
        let amplitude = (base * 0.7 + noiseFactor) * 100;

        if (mode === "anc") {
          // Sharp, surgical audio curve: bass ambient clamped, crystal mids
          if (i < 8) amplitude *= 0.15; // Low-end rumble annihilated
          else amplitude *= 0.9;
        } else if (mode === "transparency") {
          // Open high-frequency vocal spikes
          if (i > 14 && i < 24) amplitude = Math.min(100, amplitude * 1.35);
        } else {
          // Passive: moderate flat response
          amplitude *= 0.65;
        }

        return Math.max(8, Math.min(96, amplitude * (isMuted ? 0.05 : 1)));
      });

      setMeterBars(bars);
      animFrameRef.current = requestAnimationFrame(updateMeter);
    };

    animFrameRef.current = requestAnimationFrame(updateMeter);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, mode, isMuted]);

  return (
    <section className="section-block shell audio-simulator" id="audio-demo">
      <div className="section-head">
        <div>
          <SectionLabel>Live Acoustic Demonstration</SectionLabel>
          <h2>
            Hear the cancellation<span>.</span>
          </h2>
          <p className="muted" style={{ maxWidth: 540, marginTop: 8 }}>
            Experience the real-time difference between Adaptive ANC, Natural Transparency, and Passive Studio Isolation through our browser audio synthesis engine.
          </p>
        </div>
        <div className="audio-live-badge">
          <span className="live-dot" />
          <span>Real-time 40mm Driver Engine</span>
        </div>
      </div>

      <div className="sim-dashboard">
        {/* Left Column: Visualizer Stage & Mode Selectors */}
        <div className="sim-stage">
          <div className="sim-screen-header">
            <div className="sim-status">
              <span className={`status-pill ${mode}`}>
                {mode === "anc" && "ANC ACTIVE · -38dB ATTENUATION"}
                {mode === "transparency" && "TRANSPARENCY · VOCAL PASS-THROUGH"}
                {mode === "off" && "PASSIVE ISOLATION ONLY"}
              </span>
              <span className="spec-indicator">Sampling: 48kHz / 24-bit HD</span>
            </div>
            <div className="sim-mode-switches" role="tablist" aria-label="Listening Modes">
              <button
                role="tab"
                aria-selected={mode === "anc"}
                className={`mode-btn ${mode === "anc" ? "active" : ""}`}
                onClick={() => setMode("anc")}
              >
                <Sparkles size={15} />
                <span>Adaptive ANC</span>
              </button>
              <button
                role="tab"
                aria-selected={mode === "transparency"}
                className={`mode-btn ${mode === "transparency" ? "active" : ""}`}
                onClick={() => setMode("transparency")}
              >
                <Mic size={15} />
                <span>Transparency</span>
              </button>
              <button
                role="tab"
                aria-selected={mode === "off"}
                className={`mode-btn ${mode === "off" ? "active" : ""}`}
                onClick={() => setMode("off")}
              >
                <Headphones size={15} />
                <span>Off (Passive)</span>
              </button>
            </div>
          </div>

          {/* Equalizer Spectrum Visualizer */}
          <div className="sim-visualizer" aria-label="Acoustic spectrum visualizer">
            <div className="spectrum-grid">
              {meterBars.map((height, idx) => (
                <div key={idx} className="spectrum-col">
                  <div
                    className={`spectrum-bar ${mode}`}
                    style={{
                      height: `${height}%`,
                      opacity: isPlaying ? 0.35 + (height / 100) * 0.65 : 0.2,
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="spectrum-labels">
              <span>20 Hz (Sub)</span>
              <span>120 Hz (Bass)</span>
              <span>1 kHz (Mid)</span>
              <span>4 kHz (Presence)</span>
              <span>20 kHz (Air)</span>
            </div>
          </div>

          {/* Player Bar */}
          <div className="sim-player-bar">
            <div className="playback-actions">
              <button
                className={`btn ${isPlaying ? "secondary" : "primary"} play-toggle`}
                onClick={() => (isPlaying ? stopAudio() : startAudio())}
                aria-label={isPlaying ? "Pause Sound Demo" : "Start Sound Demo"}
              >
                {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                <span>{isPlaying ? "Pause Demo" : "Start Sound Test"}</span>
              </button>

              <div className="volume-control">
                <button
                  className="icon-btn"
                  onClick={() => setIsMuted(!isMuted)}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  aria-label="Demo Volume"
                  className="volume-slider"
                />
              </div>
            </div>

            <div className="active-scene-summary">
              <strong>{scenes.find((s) => s.id === scene)?.label}:</strong>
              <span>{scenes.find((s) => s.id === scene)?.tag}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Acoustic Scenario Presets & Technical Telemetry */}
        <div className="sim-presets">
          <h3 className="preset-title">Sound Scenarios</h3>
          <p className="preset-subtitle">Test how SONIQ algorithms calibrate to distinct soundscapes:</p>

          <div className="preset-list">
            {scenes.map((s) => (
              <button
                key={s.id}
                className={`preset-card ${scene === s.id ? "selected" : ""}`}
                onClick={() => setScene(s.id)}
              >
                <div className="preset-card-head">
                  <span className="preset-name">{s.label}</span>
                  <span className="preset-pill">{s.tag.split(" ")[0]}</span>
                </div>
                <p className="preset-desc">{s.description}</p>
              </button>
            ))}
          </div>

          <div className="sim-telemetry">
            <div className="telemetry-item">
              <span className="telemetry-label">Active Microphones</span>
              <span className="telemetry-val">6x Beamforming MEMS</span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">DSP Calibration Rate</span>
              <span className="telemetry-val">380,000 times/sec</span>
            </div>
            <div className="telemetry-item">
              <span className="telemetry-label">Latency to Inversion</span>
              <span className="telemetry-val">&lt; 1.2 milliseconds</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
