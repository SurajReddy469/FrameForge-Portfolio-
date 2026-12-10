"use client";

import React from "react";
import { ArrowRight, BatteryCharging, Car, CheckCircle2, Sun } from "lucide-react";
import { calculateSolarPlan } from "@/lib/energy-data";

interface SavingsCalculatorProps {
  monthlyBill: number;
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
  onMonthlyBillChange: (val: number) => void;
  onArrayKwChange: (val: number) => void;
  onBatteryCountChange: (val: number) => void;
  onIncludeEvChange: (val: boolean) => void;
  onBookWithConfig: () => void;
}

const ARRAY_OPTIONS = [6.4, 9.6, 12.8];
const BATTERY_OPTIONS = [1, 2, 3];

export function SavingsCalculator({
  monthlyBill,
  arrayKw,
  batteryCount,
  includeEvCharger,
  onMonthlyBillChange,
  onArrayKwChange,
  onBatteryCountChange,
  onIncludeEvChange,
  onBookWithConfig,
}: SavingsCalculatorProps) {
  const plan = calculateSolarPlan({
    monthlyBill,
    arrayKw,
    batteryCount,
    includeEvCharger,
  });

  const maxChartVal = Math.max(
    1,
    ...plan.cumulativeSeries.map((pt) =>
      Math.max(pt.utilityNoSolar, Math.abs(pt.cumulativeSavings))
    )
  );

  return (
    <section
      id="calculator"
      className="border-y border-[#111917]/10 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#111917]/10 pb-8 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111917] sm:text-4xl">
              System Configurator &amp; 30% Tax-Credit ROI
            </h2>
            <p className="mt-2.5 max-w-[60ch] text-base text-[#4B5955]">
              Dial in your monthly utility spend, solar capacity, and battery
              reserves to preview net cost after the 30% Federal Clean Energy
              Credit.
            </p>
          </div>
          <span className="tabular-nums font-mono text-xs font-semibold text-[#15803D]">
            Est. Payback: {plan.paybackYears} yrs
          </span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-7 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="monthly-bill-range"
                  className="text-sm font-semibold text-[#111917]"
                >
                  Average Monthly Electric Bill
                </label>
                <span className="tabular-nums font-display text-2xl font-semibold text-[#15803D]">
                  ${monthlyBill} / mo
                </span>
              </div>
              <input
                id="monthly-bill-range"
                type="range"
                min={120}
                max={850}
                step={10}
                value={monthlyBill}
                onChange={(e) => onMonthlyBillChange(Number(e.target.value))}
                className="mt-3 w-full accent-[#15803D] cursor-pointer"
              />
              <div className="mt-1 flex justify-between text-xs text-[#4B5955]">
                <span>$120/mo</span>
                <span>$485/mo</span>
                <span>$850+/mo</span>
              </div>
            </div>

            <div className="border-t border-[#111917]/10 pt-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#111917]">
                <Sun className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                <span>Architectural Solar Array Size</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {ARRAY_OPTIONS.map((kw) => {
                  const selected = kw === arrayKw;
                  return (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => onArrayKwChange(kw)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
                        selected
                          ? "border-[#111917] bg-[#111917] text-white"
                          : "border-[#111917]/15 bg-[#F7F7F4] text-[#111917] hover:border-[#111917]"
                      }`}
                    >
                      <div className="tabular-nums font-display text-base font-semibold">
                        {kw} kW
                      </div>
                      <div
                        className={`text-xs ${
                          selected ? "text-white/75" : "text-[#4B5955]"
                        }`}
                      >
                        {kw === 6.4 ? "2–3 Bed" : kw === 9.6 ? "4–5 Bed" : "Estate"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#111917]/10 pt-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#111917]">
                  <BatteryCharging className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  <span>Helios Core Battery Modules (13.5 kWh each)</span>
                </div>
                <span className="tabular-nums text-xs font-medium text-[#15803D]">
                  ~{plan.backupHours}h outage reserve
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {BATTERY_OPTIONS.map((cnt) => {
                  const selected = cnt === batteryCount;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onBatteryCountChange(cnt)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
                        selected
                          ? "border-[#111917] bg-[#111917] text-white"
                          : "border-[#111917]/15 bg-[#F7F7F4] text-[#111917] hover:border-[#111917]"
                      }`}
                    >
                      <div className="tabular-nums font-display text-base font-semibold">
                        {(cnt * 13.5).toFixed(1)} kWh
                      </div>
                      <div
                        className={`text-xs ${
                          selected ? "text-white/75" : "text-[#4B5955]"
                        }`}
                      >
                        {cnt} {cnt === 1 ? "Unit" : "Units"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#111917]/10 pt-6">
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#111917]/15 bg-[#F7F7F4] p-4">
                <div className="flex items-center gap-3">
                  <Car className="h-5 w-5 text-[#111917]" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-semibold text-[#111917]">
                      Include Helios Pulse EV Charger (11.5 kW)
                    </div>
                    <div className="text-xs text-[#4B5955]">
                      Adds solar-surplus EV matching (+$1,150 before 30% credit)
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeEvCharger}
                  onChange={(e) => onIncludeEvChange(e.target.checked)}
                  className="h-4 w-4 accent-[#15803D]"
                />
              </label>
            </div>
          </div>

          {/* Right Financial Output & 25-Year Cumulative Comparison */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#111917]/12 bg-[#F7F7F4] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="grid grid-cols-2 gap-4 border-b border-[#111917]/12 pb-6">
                <div>
                  <div className="text-xs font-medium text-[#4B5955]">
                    Net Cost After 30% Federal Credit
                  </div>
                  <div className="mt-1 tabular-nums font-display text-3xl font-semibold text-[#111917]">
                    ${plan.netCost.toLocaleString()}
                  </div>
                  <div className="mt-1 tabular-nums text-xs text-[#15803D] font-medium">
                    Saves ${plan.taxCredit30.toLocaleString()} via 30% ITC
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#4B5955]">
                    25-Year Projected Utility Savings
                  </div>
                  <div className="mt-1 tabular-nums font-display text-3xl font-semibold text-[#15803D]">
                    +${plan.savings25Yr.toLocaleString()}
                  </div>
                  <div className="mt-1 tabular-nums text-xs text-[#4B5955]">
                    {plan.offsetPct}% utility offset · Est. bill ~${Math.max(12, Math.round(monthlyBill * (1 - plan.offsetPct / 100)))}/mo
                  </div>
                </div>
              </div>

              {/* Clean 25-Yr Milestone Comparison Chart */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-semibold text-[#111917]">
                  <span>Utility Spend Avoided vs. Net Savings (25 Years)</span>
                  <span className="tabular-nums text-[#4B5955]">
                    {plan.annualProductionKwh.toLocaleString()} kWh / yr
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-6 items-end gap-2.5 h-40 border-b border-[#111917]/15 pb-2">
                  {plan.cumulativeSeries.map((pt) => {
                    const utilH = Math.max(
                      6,
                      Math.round((pt.utilityNoSolar / maxChartVal) * 100)
                    );
                    const savH = Math.max(
                      4,
                      Math.round(
                        (Math.max(0, pt.cumulativeSavings) / maxChartVal) * 100
                      )
                    );
                    return (
                      <div
                        key={pt.year}
                        className="flex h-full flex-col items-center justify-end gap-1"
                      >
                        <div className="flex w-full items-end justify-center gap-1 h-full">
                          <div
                            title={`Yr ${pt.year} Utility Cost: $${pt.utilityNoSolar.toLocaleString()}`}
                            className="w-3 rounded-t bg-[#111917]/20 transition-all duration-300"
                            style={{ height: `${utilH}%` }}
                          />
                          <div
                            title={`Yr ${pt.year} Net Savings: $${Math.max(0, pt.cumulativeSavings).toLocaleString()}`}
                            className="w-3 rounded-t bg-[#15803D] transition-all duration-300"
                            style={{ height: `${savH}%` }}
                          />
                        </div>
                        <span className="tabular-nums text-xs text-[#4B5955]">
                          Y{pt.year}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap gap-5 text-xs text-[#4B5955]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#111917]/25" aria-hidden="true" />
                    Cumulative utility bills without solar
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#15803D]" aria-hidden="true" />
                    Net cumulative homeowner gain
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-7 border-t border-[#111917]/12 pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111917]">
                  <CheckCircle2 className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  Includes free LiDAR drone roof shading scan
                </span>
                <button
                  type="button"
                  onClick={onBookWithConfig}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111917] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
                >
                  <span>Lock Spec &amp; Book Roof Survey</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
