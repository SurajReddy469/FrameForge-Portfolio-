"use client";

import React from "react";
import { ArrowRight, Battery, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";

interface HeroSectionProps {
  onStartCalculator: () => void;
  onBookSurvey: () => void;
}

export function HeroSection({
  onStartCalculator,
  onBookSurvey,
}: HeroSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-12">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <h1 className="font-display text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.035em] text-[#111917] sm:text-[3.5rem] lg:text-[4.15rem]">
            Whole-home energy, engineered to disappear.
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4B5955] sm:text-lg">
            Flush matte-black solar architecture paired with modular home battery
            storage and surplus-only EV charging. Lock out peak utility rates
            and keep running through multi-day outages.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartCalculator}
              className="inline-flex items-center gap-2 rounded-full bg-[#111917] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803D]"
            >
              <span>Calculate Home Savings</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onBookSurvey}
              className="inline-flex items-center gap-2 rounded-full border border-[#111917]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#111917] transition-colors hover:border-[#111917]"
            >
              <span>Schedule Roof Survey</span>
            </button>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#111917]/12 pt-6">
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#4B5955]">
                <Zap className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                Transfer Speed
              </dt>
              <dd className="mt-1 tabular-nums font-display text-lg font-semibold text-[#111917] sm:text-xl">
                &lt; 16 ms
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#4B5955]">
                <Battery className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                Max Reserve
              </dt>
              <dd className="mt-1 tabular-nums font-display text-lg font-semibold text-[#111917] sm:text-xl">
                40.5 kWh
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-medium text-[#4B5955]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                Cell Warranty
              </dt>
              <dd className="mt-1 tabular-nums font-display text-lg font-semibold text-[#111917] sm:text-xl">
                25 Years
              </dd>
            </div>
          </dl>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="relative aspect-[16/11] overflow-hidden rounded-[28px] border border-[#111917]/10 bg-[#ECEEE9] shadow-[0_24px_60px_-24px_rgba(17,25,23,0.22)]">
            <img
              src="/images/hero-solar-house.jpg"
              alt="Nordic modern timber and limestone home with flush matte-black Helios solar roof and EV charger"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111917]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/40 bg-white/95 px-4 py-3 text-xs text-[#111917] backdrop-blur-md">
              <span className="font-semibold">
                Live Microgrid Telemetry Demo · Bay Area Profile
              </span>
              <span className="tabular-nums font-mono font-semibold text-[#15803D]">
                30% Federal ITC Eligible
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
