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
import { motion } from "framer-motion";
import { ENERGY_SCENARIOS, EnergyScenarioId } from "@/lib/energy-data";

export function EnergyFlowStudio() {
  const [scenarioId, setScenarioId] = useState<EnergyScenarioId>("noon");
  const active =
    ENERGY_SCENARIOS.find((s) => s.id === scenarioId) ?? ENERGY_SCENARIOS[1];

  const solarActive = active.solarKw > 0.4;
  const batteryCharging = active.batteryKw > 0;
  const batteryDischarging = active.batteryKw < 0;
  const evCharging = active.evKw > 0;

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
            Switch through any hour of the day to watch how Helios Smart Gateway
            routes rooftop watts across your home loads, battery reserve, EV
            wallbox, and utility grid.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Select time-of-day scenario"
          className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#111917]/12 bg-white p-1"
        >
          {ENERGY_SCENARIOS.map((sc) => {
            const isSelected = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setScenarioId(sc.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? sc.id === "outage"
                      ? "bg-[#B45309] text-white"
                      : "bg-[#111917] text-white"
                    : "text-[#4B5955] hover:text-[#111917]"
                }`}
              >
                {sc.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Telemetry Surface (Flat architectural divider layout, zero nested card stacks) */}
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
        {/* Left Interactive Vector Microgrid Diagram */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-[24px] border border-[#111917]/12 bg-[#111917] p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="tabular-nums font-mono text-sm font-semibold text-[#FBBF24]">
                  {active.timeLabel}
                </span>
                <span className="text-sm font-medium text-white/80">
                  {active.title}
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
                  ? `Grid Connected · ${active.selfPoweredPct}% Self-Powered`
                  : "Grid Offline · Island Backup Active"}
              </span>
            </div>

            {/* 5-Node Energy Topology Grid */}
            <div className="relative mt-8 grid grid-cols-3 gap-4 text-center sm:gap-6">
              {/* Top Center: Solar Array */}
              <div className="col-start-2 flex flex-col items-center">
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors ${
                    solarActive
                      ? "border-[#FBBF24] bg-[#FBBF24]/15 text-[#FBBF24]"
                      : "border-white/15 bg-white/5 text-white/45"
                  }`}
                >
                  <Sun className="h-7 w-7" aria-hidden="true" />
                </div>
                <span className="mt-2 text-xs font-medium text-white/75">
                  Solar Roof
                </span>
                <span className="tabular-nums font-mono text-base font-semibold text-white">
                  {active.solarKw.toFixed(1)} kW
                </span>
              </div>

              {/* Row 2: Battery Left, Gateway Home Center, EV Right */}
              <div className="col-span-3 my-2 grid grid-cols-3 items-center gap-3 sm:gap-5">
                {/* Battery Node */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors ${
                      batteryCharging || batteryDischarging
                        ? "border-[#34D399] bg-[#15803D]/25 text-[#6EE7B7]"
                        : "border-white/15 bg-white/5 text-white/60"
                    }`}
                  >
                    <BatteryCharging className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <span className="mt-2 text-xs font-medium text-white/75">
                    Helios Core ({active.batterySoc}%)
                  </span>
                  <span className="tabular-nums font-mono text-sm font-semibold text-[#6EE7B7]">
                    {active.batteryKw > 0
                      ? `+${active.batteryKw.toFixed(1)} kW chg`
                      : `${Math.abs(active.batteryKw).toFixed(1)} kW out`}
                  </span>
                </div>

                {/* Central Home Microgrid Node */}
                <motion.div
                  key={active.id}
                  initial={{ scale: 0.96, opacity: 0.85 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/30 bg-white/12 text-white">
                    <Home className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-xs font-medium text-white/80">
                    Home Load
                  </span>
                  <span className="tabular-nums font-mono text-lg font-semibold text-white">
                    {active.homeKw.toFixed(1)} kW
                  </span>
                </motion.div>

                {/* EV Wallbox Node */}
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-colors ${
                      evCharging
                        ? "border-[#60A5FA] bg-[#2563EB]/20 text-[#93C5FD]"
                        : "border-white/15 bg-white/5 text-white/45"
                    }`}
                  >
                    <Car className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <span className="mt-2 text-xs font-medium text-white/75">
                    EV Wallbox
                  </span>
                  <span className="tabular-nums font-mono text-sm font-semibold text-white">
                    {evCharging ? `${active.evKw.toFixed(1)} kW` : "Standby"}
                  </span>
                </div>
              </div>

              {/* Bottom Center: Utility Grid Node */}
              <div className="col-start-2 flex flex-col items-center">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors ${
                    active.gridOnline
                      ? "border-white/25 bg-white/10 text-white"
                      : "border-[#F59E0B] bg-[#B45309]/25 text-[#FCD34D]"
                  }`}
                >
                  {active.gridOnline ? (
                    <Zap className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>
                <span className="mt-2 text-xs font-medium text-white/75">
                  Utility Feeder
                </span>
                <span className="tabular-nums font-mono text-sm font-semibold text-white">
                  {active.gridOnline
                    ? `${active.gridKw.toFixed(1)} kW import`
                    : "Isolated (<16ms)"}
                </span>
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
                Battery State of Charge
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
                Zero utility import in this state
              </p>
            </div>
          </dl>

          <div className="border-t border-[#111917]/12 pt-5 text-xs leading-relaxed text-[#4B5955]">
            <strong className="font-semibold text-[#111917]">
              Automated Storm Watch:
            </strong>{" "}
            Before severe weather advisories, Helios Gateway pulls off-peak
            reserve energy automatically so your battery reaches 100% prior to
            outage risk.
          </div>
        </div>
      </div>
    </section>
  );
}
