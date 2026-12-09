"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, Sun, Wrench, X } from "lucide-react";

interface HeaderNavProps {
  activeSurveyCount: number;
  onOpenPortal: () => void;
  onBookSurvey: () => void;
}

export function HeaderNav({
  activeSurveyCount,
  onOpenPortal,
  onBookSurvey,
}: HeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#111917]/10 bg-[#F7F7F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#111917] rounded-lg px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111917] text-[#F7F7F4]">
              <Sun className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">
              Helios <span className="font-normal text-[#4B5955]">Home</span>
            </span>
          </Link>

          <span className="hidden rounded-full border border-[#111917]/12 bg-white px-3 py-1 font-mono text-xs font-medium text-[#111917] lg:inline-flex">
            30% Federal ITC Eligible · 2026
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#111917]/80 md:flex"
        >
          <a href="#energy-flow" className="hover:text-[#15803D]">
            24h Flow
          </a>
          <a href="#calculator" className="hover:text-[#15803D]">
            Savings &amp; ROI
          </a>
          <a href="#hardware" className="hover:text-[#15803D]">
            Hardware
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 hover:text-[#15803D]"
          >
            <Wrench className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            Installer Ops
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center gap-2 rounded-full border border-[#111917]/15 bg-white px-4 py-2 text-sm font-medium text-[#111917] hover:border-[#111917]/40"
          >
            <span>My Surveys</span>
            <span className="tabular-nums rounded-full bg-[#111917] px-2 py-0.5 text-xs font-semibold text-white">
              {activeSurveyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onBookSurvey}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111917] px-5 py-2 text-sm font-medium text-white hover:bg-[#15803D]"
          >
            <span>Book Site Survey</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#111917]/15 bg-white text-[#111917] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#111917]/10 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2 text-sm font-medium">
            <a href="#energy-flow" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F7F7F4]">
              24h Energy Flow
            </a>
            <a href="#calculator" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F7F7F4]">
              Savings &amp; ROI Calculator
            </a>
            <a href="#hardware" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F7F7F4]">
              Hardware Architecture
            </a>
            <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-[#15803D] hover:bg-[#F7F7F4]">
              Installer Operations Desk
            </Link>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenPortal();
                }}
                className="rounded-xl border border-[#111917]/15 py-2.5 text-center font-medium"
              >
                My Surveys ({activeSurveyCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookSurvey();
                }}
                className="rounded-xl bg-[#111917] py-2.5 text-center font-medium text-white"
              >
                Book Survey
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
