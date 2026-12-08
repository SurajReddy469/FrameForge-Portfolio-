"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Clock,
  Search,
  Shield,
  Video,
  Building2,
} from "lucide-react";
import { motion } from "framer-motion";
import { VisitMode } from "@/lib/clinical-data";

interface HeroShowcaseProps {
  query: string;
  visitMode: VisitMode;
  onQueryChange: (val: string) => void;
  onVisitModeChange: (mode: VisitMode) => void;
  onFindCare: () => void;
  onSelectQuickChip: (symptomId: string, deptId: string) => void;
}

const QUICK_CHIPS = [
  { label: "Heart palpitations", triageId: "palpitations", deptId: "cardiology" },
  { label: "Migraine consult", triageId: "migraine-nerve", deptId: "neurology" },
  { label: "Sports knee scan", triageId: "sports-joint", deptId: "orthopedics" },
  { label: "Full-body 3T MRI", triageId: "preventive-scan", deptId: "diagnostics" },
];

export function HeroShowcase({
  query,
  visitMode,
  onQueryChange,
  onVisitModeChange,
  onFindCare,
  onSelectQuickChip,
}: HeroShowcaseProps) {
  const [focused, setFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFindCare();
  };

  return (
    <section className="no-print mx-auto max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-12">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <h1 className="text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.035em] text-[#0D1B1E] sm:text-[3.5rem] lg:text-[4rem]">
            Hospital specialists without the{" "}
            <span className="font-normal text-[#0B5D63]">waiting room.</span>
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#506467] sm:text-lg">
            Match your symptoms to board-certified physicians across eight
            specialty pavilions. Confirm Telehealth HD or in-person suites in
            under a minute with a digital QR boarding pass.
          </p>

          <form
            onSubmit={handleSubmit}
            className={`mt-8 rounded-2xl border bg-white p-2.5 shadow-sm transition-all ${
              focused
                ? "border-[#0B5D63] ring-4 ring-[#0B5D63]/10"
                : "border-[#0D1B1E]/12"
            }`}
          >
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2.5 px-2.5">
                <Search className="h-5 w-5 shrink-0 text-[#0B5D63]" aria-hidden="true" />
                <label htmlFor="hero-care-search" className="sr-only">
                  Search symptom, specialty, or doctor
                </label>
                <input
                  id="hero-care-search"
                  type="text"
                  value={query}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onChange={(e) => onQueryChange(e.target.value)}
                  placeholder="Symptom, specialty, or doctor (e.g. chest check, knee MRI)"
                  className="w-full bg-transparent py-2 text-sm text-[#0D1B1E] placeholder:text-[#506467] focus:outline-none sm:text-base"
                />
              </div>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0B5D63] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#073E42] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63]"
              >
                <span>Find Care</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#0D1B1E]/8 px-2 pt-2.5">
              <div
                role="group"
                aria-label="Consultation mode"
                className="inline-flex rounded-lg bg-[#F6F7F5] p-1"
              >
                <button
                  type="button"
                  onClick={() => onVisitModeChange("in-person")}
                  aria-pressed={visitMode === "in-person"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    visitMode === "in-person"
                      ? "bg-white text-[#0D1B1E] shadow-sm"
                      : "text-[#506467] hover:text-[#0D1B1E]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                  In-Person Suite
                </button>
                <button
                  type="button"
                  onClick={() => onVisitModeChange("telehealth")}
                  aria-pressed={visitMode === "telehealth"}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    visitMode === "telehealth"
                      ? "bg-white text-[#0D1B1E] shadow-sm"
                      : "text-[#506467] hover:text-[#0D1B1E]"
                  }`}
                >
                  <Video className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                  Telehealth HD
                </button>
              </div>

              <span className="flex items-center gap-1.5 text-xs text-[#506467]">
                <Shield className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                Major PPOs & transparent self-pay
              </span>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#506467]">Common pathways:</span>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip.triageId}
                type="button"
                onClick={() => onSelectQuickChip(chip.triageId, chip.deptId)}
                className="rounded-full border border-[#0D1B1E]/12 bg-white px-3 py-1.5 text-xs font-medium text-[#0D1B1E] transition-colors hover:border-[#0B5D63] hover:bg-[#E9F0EE]"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[16/11] overflow-hidden rounded-[28px] border border-[#0D1B1E]/10 bg-[#E9F0EE] shadow-[0_24px_60px_-24px_rgba(13,27,30,0.22)]">
            <img
              src="/images/hero-atrium.jpg"
              alt="Sunlit limestone and oak architectural main atrium at Aurelia Medical Center"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1B1E]/45 via-transparent to-transparent" />

            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/40 bg-white/95 p-4 backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-5">
              <div className="grid grid-cols-3 gap-3 divide-x divide-[#0D1B1E]/10">
                <div className="pr-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#506467]">
                    <Video className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                    <span>Next Video MD</span>
                  </div>
                  <p className="mt-1 tabular-nums text-base font-semibold text-[#0D1B1E] sm:text-lg">
                    14 min
                  </p>
                </div>
                <div className="pl-3 pr-2">
                  <div className="flex items-center gap-1.5 text-xs text-[#506467]">
                    <Clock className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                    <span>3T MRI Bays</span>
                  </div>
                  <p className="mt-1 tabular-nums text-base font-semibold text-[#0D1B1E] sm:text-lg">
                    3 open today
                  </p>
                </div>
                <div className="pl-3">
                  <div className="text-xs text-[#506467]">Same-Day Access</div>
                  <p className="mt-1 tabular-nums text-base font-semibold text-[#0B5D63] sm:text-lg">
                    8 Pavilions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
