"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { HARDWARE_PILLARS } from "@/lib/energy-data";

interface HardwareShowcaseProps {
  onConfigure: () => void;
}

export function HardwareShowcase({ onConfigure }: HardwareShowcaseProps) {
  return (
    <section
      id="hardware"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#111917]/10 pb-8 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111917] sm:text-4xl">
            Three Integrated Architectural Systems
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base text-[#4B5955]">
            Engineered as one unified home microgrid—concealed roof mounting,
            passive thermal battery enclosures, and zero-export EV load
            balancing.
          </p>
        </div>

        <button
          type="button"
          onClick={onConfigure}
          className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#111917]/20 bg-white px-5 py-2.5 text-xs font-semibold text-[#111917] hover:border-[#111917]"
        >
          <span>Size Your System</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        {HARDWARE_PILLARS.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col justify-between rounded-[24px] border border-[#111917]/10 bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#15803D]/35 hover:shadow-[0_20px_44px_-24px_rgba(17,25,23,0.18)]"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden bg-[#ECEEE9]">
                <img
                  src={item.image}
                  alt={item.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>

              <div className="p-6">
                <h3 className="font-display text-xl font-semibold text-[#111917]">
                  {item.name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#15803D]">
                  {item.subtitle}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#4B5955]">
                  {item.description}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-2 border-t border-[#111917]/10 bg-[#F7F7F4]/60 px-6 py-4">
              {item.specs.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-[11px] text-[#4B5955]">{spec.label}</dt>
                  <dd className="mt-0.5 tabular-nums text-xs font-semibold text-[#111917]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
