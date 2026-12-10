"use client";

import React, { useState } from "react";
import {
  BatteryCharging,
  Car,
  Home,
  ShieldAlert,
  Sun,
  Zap,
} from "lucide-react";
import { computeHourlyTelemetry } from "@/lib/energy-data";

interface EnergyFlowStudioProps {
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
}

const PRESETS = [
  { label: "07 AM · Morning", hour: 7, outage: false },
  { label: "01 PM · Solar Peak", hour: 13, outage: false },
  { label: "07 PM · Evening TOU", hour: 19, outage: false },
  { label: "Outage Drill", hour: 21, outage: true },
] as const;

export function EnergyFlowStudio({
  arrayKw,
  batteryCount,
  includeEvCharger,
}: EnergyFlowStudioProps) {
  const [hour, setHour] = useState<number>(13);
  const [outageActive, setOutageActive] = useState<boolean>(false);

  const active = computeHourlyTelemetry({
    hour,
    outageActive,
    arrayKw,
    batteryCount,
    includeEvCharger,
  });

  const solarActive = active.solarKw > 0.2;
  const batteryCharging = active.batteryKw > 0;
  const batteryDischarging = active.batteryKw < 0;
  const evCharging = active.evKw > 0;
  const exporting = active.gridKw < -0.1;
  const importing = active.gridKw > 0.1;

  return (
    <section
      id="energy-flow"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col justify-between gap-5 border-b border-[#111917]/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111917] sm:text-4xl">
            24-Hour Autonomous Microgrid Simulation
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base text-[#4B5955]">
            Drag across the day or simulate a utility blackout to watch live
            power beams balance your {arrayKw} kW solar roof,{" "}
            {(batteryCount * 13.5).toFixed(1)} kWh battery reserve, and EV load.
          </p>
        </div>

        <div
          role="group"
          aria-label="Quick time-of-day scenarios"
          className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#111917]/12 bg-white p-1"
        >
          {PRESETS.map((p) => {
            const selected = hour === p.hour && outageActive === p.outage;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setHour(p.hour);
                  setOutageActive(p.outage);
                }}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selected
                    ? p.outage
                      ? "bg-[#B45309] text-white"
                      : "bg-[#111917] text-white"
                    : "text-[#4B5955] hover:text-[#111917]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
        {/* Left Interactive Topology Canvas */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[24px] border border-[#111917]/12 bg-[#111917] p-6 text-white sm:p-8">
            {/* Status Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="tabular-nums font-mono text-sm font-semibold text-[#FBBF24]">
                  {active.timeLabel}
                </span>
                <span className="text-sm font-medium text-white/80">
                  {active.phaseTitle}
                </span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  active.gridOnline
                    ? "bg-[#15803D] text-white"
                    : "bg-[#B45309] text-white"
                }`}
              >
                {active.gridOnline
                  ? `Grid Online · ${active.selfPoweredPct}% Self-Powered`
                  : "Utility Outage · <16ms Island Mode"}
              </span>
            </div>

            {/* Interactive SVG Circuit Topology */}
            <div className="relative mx-auto mt-6 max-w-[560px]">
              <svg
                viewBox="0 0 600 400"
                className="w-full h-auto"
                role="img"
                aria-label={`Energy flow at ${active.timeLabel}: Solar ${active.solarKw} kW, Home ${active.homeKw} kW, Battery ${active.batteryKw} kW, EV ${active.evKw} kW`}
              >
                {/* Static conduit tracks */}
                <g stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" fill="none" strokeLinecap="round">
                  <line x1="300" y1="88" x2="300" y2="164" />
                  <line x1="252" y1="204" x2="136" y2="204" />
                  <line x1="348" y1="204" x2="464" y2="204" />
                  <line x1="300" y1="244" x2="300" y2="320" />
                </g>

                {/* Animated Solar -> Gateway Beam */}
                {solarActive && (
                  <line
                    x1="300"
                    y1="88"
                    x2="300"
                    y2="164"
                    stroke="#FBBF24"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                )}

                {/* Animated Gateway <-> Battery Beam */}
                {batteryCharging && (
                  <line
                    x1="252"
                    y1="204"
                    x2="136"
                    y2="204"
                    stroke="#34D399"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                )}
                {batteryDischarging && (
                  <line
                    x1="136"
                    y1="204"
                    x2="252"
                    y2="204"
                    stroke="#FBBF24"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                )}

                {/* Animated Gateway -> EV Charger Beam */}
                {evCharging && (
                  <line
                    x1="348"
                    y1="204"
                    x2="464"
                    y2="204"
                    stroke="#60A5FA"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                )}

                {/* Animated Gateway <-> Utility Grid Beam or Break */}
                {!active.gridOnline ? (
                  <g stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round">
                    <line x1="291" y1="274" x2="309" y2="292" />
                    <line x1="309" y1="274" x2="291" y2="292" />
                  </g>
                ) : exporting ? (
                  <line
                    x1="300"
                    y1="244"
                    x2="300"
                    y2="320"
                    stroke="#34D399"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                ) : importing ? (
                  <line
                    x1="300"
                    y1="320"
                    x2="300"
                    y2="244"
                    stroke="#FCD34D"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="flow-beam-forward"
                  />
                ) : null}

                {/* Node 1: Solar Roof (Top Center) */}
                <g transform="translate(300, 52)">
                  <circle
                    r="34"
                    fill={solarActive ? "rgba(251, 191, 36, 0.16)" : "rgba(255,255,255,0.06)"}
                    stroke={solarActive ? "#FBBF24" : "rgba(255,255,255,0.2)"}
                    strokeWidth="2"
                  />
                  <foreignObject x="-12" y="-22" width="24" height="24">
                    <div className="flex h-6 w-6 items-center justify-center text-[#FBBF24]">
                      <Sun className="h-5 w-5" />
                    </div>
                  </foreignObject>
                  <text y="18" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600" className="tabular-nums font-mono">
                    {active.solarKw.toFixed(1)} kW
                  </text>
                  <text y="-42" textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="11.5" fontWeight="500">
                    Solar Roof ({arrayKw} kW)
                  </text>
                </g>

                {/* Node 2: Helios Core Battery (Center Left) */}
                <g transform="translate(96, 204)">
                  <circle
                    r="38"
                    fill={batteryCharging || batteryDischarging ? "rgba(52, 211, 153, 0.14)" : "rgba(255,255,255,0.06)"}
                    stroke={batteryCharging ? "#34D399" : batteryDischarging ? "#FBBF24" : "rgba(255,255,255,0.22)"}
                    strokeWidth="2"
                  />
                  <foreignObject x="-12" y="-22" width="24" height="24">
                    <div className="flex h-6 w-6 items-center justify-center text-[#6EE7B7]">
                      <BatteryCharging className="h-5 w-5" />
                    </div>
                  </foreignObject>
                  <text y="18" textAnchor="middle" fill="#6EE7B7" fontSize="12" fontWeight="600" className="tabular-nums font-mono">
                    {active.batteryKw > 0
                      ? `+${active.batteryKw.toFixed(1)}`
                      : active.batteryKw < 0
                      ? `${active.batteryKw.toFixed(1)}`
                      : "0.0"}{" "}
                    kW
                  </text>
                  <text y="56" textAnchor="middle" fill="rgba(255,255,255,0.78)" fontSize="11.5" fontWeight="500">
                    Battery ({active.batterySoc}%)
                  </text>
                </g>

                {/* Node 3: Home Gateway Center */}
                <g transform="translate(300, 204)">
                  <circle
                    r="42"
                    fill="rgba(255, 255, 255, 0.1)"
                    stroke="rgba(255, 255, 255, 0.45)"
                    strokeWidth="2.2"
                  />
                  <foreignObject x="-12" y="-24" width="24" height="24">
                    <div className="flex h-6 w-6 items-center justify-center text-white">
                      <Home className="h-5 w-5" />
                    </div>
                  </foreignObject>
                  <text y="18" textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontWeight="700" className="tabular-nums font-mono">
                    {active.homeKw.toFixed(1)} kW
                  </text>
                  <text y="-50" x="58" textAnchor="start" fill="rgba(255,255,255,0.65)" fontSize="11">
                    Home Load
                  </text>
                </g>

                {/* Node 4: EV Wallbox (Center Right) */}
                <g transform="translate(504, 204)">
                  <circle
                    r="38"
                    fill={evCharging ? "rgba(96, 165, 250, 0.16)" : "rgba(255,255,255,0.06)"}
                    stroke={evCharging ? "#60A5FA" : "rgba(255,255,255,0.22)"}
                    strokeWidth="2"
                  />
                  <foreignObject x="-12" y="-22" width="24" height="24">
                    <div className="flex h-6 w-6 items-center justify-center text-[#93C5FD]">
                      <Car className="h-5 w-5" />
                    </div>
                  </foreignObject>
                  <text y="18" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600" className="tabular-nums font-mono">
                    {evCharging ? `${active.evKw.toFixed(1)} kW` : "Standby"}
                  </text>
                  <text y="56" textAnchor="middle" fill="rgba(255,255,255,0.78)" fontSize="11.5" fontWeight="500">
                    EV Wallbox
                  </text>
                </g>

                {/* Node 5: Utility Feeder (Bottom Center) */}
                <g transform="translate(300, 354)">
                  <circle
                    r="34"
                    fill={active.gridOnline ? "rgba(255,255,255,0.08)" : "rgba(180, 83, 9, 0.25)"}
                    stroke={active.gridOnline ? "rgba(255,255,255,0.28)" : "#F59E0B"}
                    strokeWidth="2"
                  />
                  <foreignObject x="-12" y="-22" width="24" height="24">
                    <div className="flex h-6 w-6 items-center justify-center text-white">
                      {active.gridOnline ? (
                        <Zap className="h-5 w-5 text-white" />
                      ) : (
                        <ShieldAlert className="h-5 w-5 text-[#FCD34D]" />
                      )}
                    </div>
                  </foreignObject>
                  <text y="18" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="600" className="tabular-nums font-mono">
                    {!active.gridOnline
                      ? "OFFLINE"
                      : exporting
                      ? `${Math.abs(active.gridKw).toFixed(1)} Exp`
                      : importing
                      ? `${active.gridKw.toFixed(1)} Imp`
                      : "0.0 kW"}
                  </text>
                  <text y="46" textAnchor="middle" fill="rgba(255,255,255,0.72)" fontSize="11.5" fontWeight="500">
                    Utility Grid
                  </text>
                </g>
              </svg>
            </div>

            {/* Interactive 24-Hour Time Scrubber & Blackout Toggle inside Telemetry Stage */}
            <div className="mt-6 border-t border-white/12 pt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-white/80">
                  <label htmlFor="hour-scrubber">
                    Interactive Time-of-Day Scrubber
                  </label>
                  <span className="tabular-nums font-mono text-[#FBBF24]">
                    {active.timeLabel}
                  </span>
                </div>
                <input
                  id="hour-scrubber"
                  type="range"
                  min={6}
                  max={23}
                  step={1}
                  value={hour}
                  onChange={(e) => setHour(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[#FBBF24] cursor-pointer"
                />
                <div className="mt-1 flex justify-between font-mono text-[11px] text-white/55">
                  <span>06 AM</span>
                  <span>10 AM</span>
                  <span>02 PM</span>
                  <span>07 PM</span>
                  <span>11 PM</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-white/75">
                  Test seamless microgrid transfer during utility grid failure:
                </span>
                <button
                  type="button"
                  onClick={() => setOutageActive((prev) => !prev)}
                  aria-pressed={outageActive}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    outageActive
                      ? "bg-[#B45309] text-white"
                      : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {outageActive ? "Restore Utility Grid" : "Simulate Blackout"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Telemetry Summary & Breakdown */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-tight text-[#111917]">
              {active.headline}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B5955]">
              {active.summary}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-5 border-t border-[#111917]/12 pt-6">
            <div>
              <dt className="text-xs font-medium text-[#4B5955]">
                Battery Reserve ({(batteryCount * 13.5).toFixed(1)} kWh)
              </dt>
              <dd className="mt-1 tabular-nums font-display text-2xl font-semibold text-[#111917]">
                {active.batterySoc}%
              </dd>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#111917]/10">
                <div
                  className="h-full rounded-full bg-[#15803D] transition-all duration-300"
                  style={{ width: `${active.batterySoc}%` }}
                />
              </div>
            </div>

            <div>
              <dt className="text-xs font-medium text-[#4B5955]">
                Grid Independence
              </dt>
              <dd className="mt-1 tabular-nums font-display text-2xl font-semibold text-[#15803D]">
                {active.selfPoweredPct}%
              </dd>
              <p className="mt-1 text-xs text-[#4B5955]">
                {exporting
                  ? `Sending ${Math.abs(active.gridKw).toFixed(1)} kW net credit`
                  : importing
                  ? `Drawing ${active.gridKw.toFixed(1)} kW off-peak`
                  : "Zero utility import right now"}
              </p>
            </div>
          </dl>

          <div className="border-t border-[#111917]/12 pt-5 text-xs leading-relaxed text-[#4B5955]">
            <strong className="font-semibold text-[#111917]">
              Synchronized Sizing:
            </strong>{" "}
            Adjusting your solar array or battery count in the ROI Configurator
            below immediately scales live charge capacity and outage reserve
            here.
          </div>
        </div>
      </div>
    </section>
  );
}
