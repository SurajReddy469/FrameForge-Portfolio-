"use client";

import React from "react";
import { ArrowUpRight, CheckCircle2, ShieldCheck, Video } from "lucide-react";

interface PavilionArchitectureProps {
  onBookDiagnostics: () => void;
  onStartTelehealth: () => void;
}

export function PavilionArchitecture({
  onBookDiagnostics,
  onStartTelehealth,
}: PavilionArchitectureProps) {
  return (
    <section
      id="pavilions"
      className="no-print bg-[#0D1B1E] py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-10 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Two ways to enter Aurelia.{" "}
              <span className="font-normal text-[#6EE7B7]">
                One clinical standard.
              </span>
            </h2>
          </div>
          <p className="max-w-[50ch] text-base leading-relaxed text-white/75">
            Whether stepping directly into our silent 3T imaging pavilion or
            connecting from home over encrypted HD clinical video, your chart
            and diagnostics stay unified.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {/* Card 1: Precision 3T Diagnostics Wing */}
          <article className="overflow-hidden rounded-[28px] border border-white/15 bg-[#13262A]">
            <div className="aspect-[16/9] overflow-hidden bg-[#1D353A]">
              <img
                src="/images/diagnostics-lab.jpg"
                alt="Aurelia Medical Precision 3T MRI Diagnostics Suite"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6EE7B7]">
                <span>Central Atrium · Level B1</span>
                <span className="tabular-nums">Results in &lt;4h</span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                Silent 3-Tesla Diagnostic Pavilion
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                Wide-bore, acoustic-damped MRI and dual-source cardiac CT bays
                engineered to feel like an architectural gallery rather than a
                basement corridor.
              </p>

              <ul className="mt-5 grid gap-2 text-xs text-white/85 sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Zero-radiation full-body 3T MRI
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Same-day radiologist film review
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  On-site phlebotomy in 6 minutes
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Direct QR pass kiosk check-in
                </li>
              </ul>

              <button
                type="button"
                onClick={onBookDiagnostics}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#0D1B1E] transition-colors hover:bg-[#6EE7B7]"
              >
                <span>Schedule Imaging &amp; Diagnostics</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 2: Encrypted Telehealth Consultation Suite */}
          <article className="overflow-hidden rounded-[28px] border border-white/15 bg-[#13262A]">
            <div className="aspect-[16/9] overflow-hidden bg-[#1D353A]">
              <img
                src="/images/telehealth-suite.jpg"
                alt="Aurelia Medical calm private Telehealth clinician suite"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6EE7B7]">
                <span>HIPAA Encrypted Clinical Video</span>
                <span className="tabular-nums">Same-Day Access</span>
              </div>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">
                Hospital-Backed Telehealth Studio
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                Direct consultations with senior attending faculty from your home
                or office—complete with live prescription routing and instant
                in-person imaging orders if needed.
              </p>

              <ul className="mt-5 grid gap-2 text-xs text-white/85 sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Browser-native HD video room
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Apple Health &amp; wearable ECG sync
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Priority physical follow-up bypass
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                  Transparent flat fee coverage
                </li>
              </ul>

              <button
                type="button"
                onClick={onStartTelehealth}
                className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/30 bg-transparent px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white hover:text-[#0D1B1E]"
              >
                <span>Browse Telehealth Specialists</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
