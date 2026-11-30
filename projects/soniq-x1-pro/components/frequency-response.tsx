"use client";

import { useState } from "react";
import { Activity, Check, Info, Sliders, Waves } from "lucide-react";
import { SectionLabel } from "./ui";

type BandId = "sub" | "bass" | "mid" | "presence" | "air";

interface BandInfo {
  id: BandId;
  name: string;
  range: string;
  deviation: string;
  highlightX: [number, number]; // Percentage on SVG X-axis [start, end]
  summary: string;
  tuningNote: string;
}

const bands: BandInfo[] = [
  {
    id: "sub",
    name: "Sub-Bass Physical Impact",
    range: "20 Hz – 60 Hz",
    deviation: "+2.2 dB vs Harman Target",
    highlightX: [3, 20],
    summary: "Extended visceral depth without muddying or masking the mid-bass frequency floor.",
    tuningNote: "Dual acoustic bass-ports behind the 40mm titanium driver prevent harmonic distortion at high volumes.",
  },
  {
    id: "bass",
    name: "Mid-Bass & Rhythm",
    range: "60 Hz – 250 Hz",
    deviation: "±0.5 dB Flat Track",
    highlightX: [20, 38],
    summary: "Linear transit speed delivering punchy, articulate kick drums and bass guitars.",
    tuningNote: "Engineered specifically to avoid the common 150 Hz boominess found in mass-consumer wireless sets.",
  },
  {
    id: "mid",
    name: "Neutral Vocal Midrange",
    range: "250 Hz – 2,000 Hz",
    deviation: "0.0 dB Reference Match",
    highlightX: [38, 62],
    summary: "Flawlessly uncolored vocal presence and acoustic instrument timber.",
    tuningNote: "Ultra-thin bio-cellulose diaphragm surround provides pristine vocal decay and natural stereo separation.",
  },
  {
    id: "presence",
    name: "Upper Presence & Pinna Gain",
    range: "2 kHz – 6 kHz",
    deviation: "+1.0 dB Ear Canal Compensation",
    highlightX: [62, 80],
    summary: "Smooth transition matching human ear anatomy, completely eliminating harsh sibilance ('s' and 't' fatigue).",
    tuningNote: "Acoustic damping mesh behind the memory-foam cushion tames high-energy reflections.",
  },
  {
    id: "air",
    name: "Ultra-High Air & Brilliance",
    range: "6 kHz – 20 kHz",
    deviation: "+1.5 dB Soundstage Expansion",
    highlightX: [80, 97],
    summary: "Extended resolution that reveals room reflections, micro-reverb trails, and breath dynamics.",
    tuningNote: "Titanium dome coating ensures stiffness up to 40,000 Hz, certified for Hi-Res Audio playback.",
  },
];

export function FrequencyResponse() {
  const [selectedBand, setSelectedBand] = useState<BandId>("mid");
  const [showHarman, setShowHarman] = useState(true);

  const active = bands.find((b) => b.id === selectedBand) ?? bands[2];

  return (
    <section className="section-block shell frequency-section" id="acoustic-curve">
      <div className="section-head">
        <div>
          <SectionLabel>Acoustic Engineering</SectionLabel>
          <h2>
            Measured to perfection<span>.</span>
          </h2>
          <p className="muted" style={{ maxWidth: 540, marginTop: 8 }}>
            Explore the laboratory-measured sound signature of the SONIQ X1 Pro benchmarked against the gold-standard 2024 Harman Target Curve.
          </p>
        </div>

        <div className="curve-legend-controls">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={showHarman}
              onChange={(e) => setShowHarman(e.target.checked)}
            />
            <span className="legend-sample harman" />
            <span>Harman Target (2024 Reference)</span>
          </label>
          <div className="legend-item soniq">
            <span className="legend-sample soniq-line" />
            <span>SONIQ X1 Pro Signature</span>
          </div>
        </div>
      </div>

      <div className="frequency-container">
        {/* Interactive SVG Chart */}
        <div className="chart-wrapper">
          <svg
            viewBox="0 0 800 360"
            className="curve-svg"
            preserveAspectRatio="none"
            aria-label="Acoustic Frequency Response Graph"
          >
            <defs>
              {/* Highlight Region Gradient */}
              <linearGradient id="bandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.02" />
              </linearGradient>

              {/* SONIQ Glow Line Gradient */}
              <linearGradient id="curveGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a5b4fc" />
              </linearGradient>
            </defs>

            {/* Horizontal Decibel Grid Lines */}
            <g className="grid-lines" stroke="#26262d" strokeWidth="1">
              <line x1="40" y1="60" x2="780" y2="60" />
              <line x1="40" y1="120" x2="780" y2="120" />
              <line x1="40" y1="180" x2="780" y2="180" strokeDasharray="3 3" />
              <line x1="40" y1="240" x2="780" y2="240" />
              <line x1="40" y1="300" x2="780" y2="300" />
            </g>

            {/* Vertical Frequency Log Grid Lines */}
            <g className="grid-lines" stroke="#222228" strokeWidth="1">
              <line x1="140" y1="40" x2="140" y2="320" />
              <line x1="300" y1="40" x2="300" y2="320" />
              <line x1="490" y1="40" x2="490" y2="320" />
              <line x1="640" y1="40" x2="640" y2="320" />
            </g>

            {/* dB Y-Axis Labels */}
            <g className="axis-labels" fill="#71717a" fontSize="11" fontFamily="var(--display)">
              <text x="32" y="64" textAnchor="end">+10 dB</text>
              <text x="32" y="124" textAnchor="end">+5 dB</text>
              <text x="32" y="184" textAnchor="end">0 dB (Ref)</text>
              <text x="32" y="244" textAnchor="end">-5 dB</text>
              <text x="32" y="304" textAnchor="end">-10 dB</text>
            </g>

            {/* Active Band Highlight Column */}
            {active && (
              <rect
                x={40 + (active.highlightX[0] / 100) * 740}
                y="40"
                width={((active.highlightX[1] - active.highlightX[0]) / 100) * 740}
                height="280"
                fill="url(#bandGradient)"
                stroke="#6366f1"
                strokeOpacity="0.4"
                strokeWidth="1"
                rx="4"
              />
            )}

            {/* Harman Reference Target Curve (Dotted Grey) */}
            {showHarman && (
              <path
                d="M 40,135 C 100,128 160,150 240,175 C 320,180 420,180 490,120 C 560,70 610,135 670,140 C 720,145 750,170 780,185"
                fill="none"
                stroke="#71717a"
                strokeWidth="2"
                strokeDasharray="5 5"
                opacity="0.8"
              />
            )}

            {/* SONIQ X1 Pro Measured Signature Curve */}
            <path
              d="M 40,122 C 90,118 150,148 240,176 C 320,180 420,180 490,112 C 550,65 610,132 670,132 C 720,130 750,155 780,168"
              fill="none"
              stroke="url(#curveGradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Interactive Target Dots on Curve */}
            {bands.map((b) => {
              const midXPercent = (b.highlightX[0] + b.highlightX[1]) / 2;
              const xPos = 40 + (midXPercent / 100) * 740;
              // Approximate curve Y positions corresponding to the bezier path
              const yPosMap: Record<BandId, number> = {
                sub: 122,
                bass: 165,
                mid: 180,
                presence: 98,
                air: 140,
              };
              const isSelected = b.id === selectedBand;

              return (
                <g
                  key={b.id}
                  className="interactive-dot"
                  onClick={() => setSelectedBand(b.id)}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={xPos}
                    cy={yPosMap[b.id]}
                    r={isSelected ? 7 : 4}
                    fill={isSelected ? "#ffffff" : "#6366f1"}
                    stroke="#141414"
                    strokeWidth="2"
                  />
                  {isSelected && (
                    <circle
                      cx={xPos}
                      cy={yPosMap[b.id]}
                      r="13"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="1.5"
                      opacity="0.6"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Frequency Bands Bottom Labels */}
          <div className="freq-band-selectors">
            {bands.map((b) => (
              <button
                key={b.id}
                className={`freq-band-tab ${b.id === selectedBand ? "active" : ""}`}
                onClick={() => setSelectedBand(b.id)}
              >
                <span className="band-range">{b.range}</span>
                <span className="band-name">{b.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Inspector Card */}
        <div className="band-inspector-card">
          <div className="inspector-head">
            <span className="kicker-pill">{active.range}</span>
            <span className="deviation-pill">{active.deviation}</span>
          </div>

          <h3 className="inspector-title">{active.name}</h3>
          <p className="inspector-summary">{active.summary}</p>

          <div className="inspector-box">
            <div className="box-title">
              <Sliders size={14} /> Acoustic Tuning Rationale
            </div>
            <p className="box-body">{active.tuningNote}</p>
          </div>

          <div className="acoustic-specs-grid">
            <div className="spec-metric">
              <span className="metric-label">Driver Coherence</span>
              <strong className="metric-val">0.05% THD</strong>
            </div>
            <div className="spec-metric">
              <span className="metric-label">Cushion Seal Volume</span>
              <strong className="metric-val">18.4 cm³</strong>
            </div>
            <div className="spec-metric">
              <span className="metric-label">Target Compliance</span>
              <strong className="metric-val">99.4% Harman</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
