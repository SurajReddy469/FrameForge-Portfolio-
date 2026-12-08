"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarCheck,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface HeaderNavProps {
  activeVisitCount: number;
  onOpenVisits: () => void;
  onQuickBook: () => void;
}

export function HeaderNav({
  activeVisitCount,
  onOpenVisits,
  onQuickBook,
}: HeaderNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#0D1B1E]/10 bg-[#F6F7F5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#0D1B1E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] rounded-lg px-1 py-0.5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B5D63] text-white shadow-sm">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 4v16M4 12h16"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="9.2"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  opacity="0.45"
                />
              </svg>
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Aurelia <span className="font-normal text-[#506467]">Medical</span>
            </span>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-[#0B5D63]/20 bg-white px-3 py-1 text-xs font-medium text-[#0B5D63] lg:flex">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#14B8A6] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#0B5D63]" />
            </span>
            <span className="tabular-nums">Atrium Triage Wait: 4 min</span>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#0D1B1E]/80 md:flex"
        >
          <a
            href="#care-map"
            className="transition-colors hover:text-[#0B5D63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] rounded px-1 py-0.5"
          >
            Symptom Triage
          </a>
          <a
            href="#specialists"
            className="transition-colors hover:text-[#0B5D63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] rounded px-1 py-0.5"
          >
            Specialists
          </a>
          <a
            href="#pavilions"
            className="transition-colors hover:text-[#0B5D63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] rounded px-1 py-0.5"
          >
            Pavilions
          </a>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#0B5D63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] rounded px-1 py-0.5"
          >
            <Activity className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
            Ops Console
          </Link>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={onOpenVisits}
            className="inline-flex items-center gap-2 rounded-full border border-[#0D1B1E]/15 bg-white px-4 py-2 text-sm font-medium text-[#0D1B1E] transition-colors hover:border-[#0B5D63]/40 hover:bg-[#E9F0EE]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63]"
          >
            <CalendarCheck className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
            <span>My Visits</span>
            <span className="tabular-nums rounded-full bg-[#0B5D63] px-2 py-0.5 text-xs font-semibold text-white">
              {activeVisitCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onQuickBook}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D1B1E] px-5 py-2 text-sm font-medium text-white transition-all hover:bg-[#0B5D63] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Book Visit</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#0D1B1E]/15 bg-white text-[#0D1B1E] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#0D1B1E]/10 bg-white md:hidden"
          >
            <div className="flex flex-col gap-2 px-4 py-4 text-sm font-medium">
              <a
                href="#care-map"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[#0D1B1E] hover:bg-[#F6F7F5]"
              >
                Symptom Triage
              </a>
              <a
                href="#specialists"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[#0D1B1E] hover:bg-[#F6F7F5]"
              >
                Specialists
              </a>
              <a
                href="#pavilions"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[#0D1B1E] hover:bg-[#F6F7F5]"
              >
                Pavilions
              </a>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[#0B5D63] hover:bg-[#F6F7F5]"
              >
                Hospital Ops Console
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenVisits();
                  }}
                  className="rounded-xl border border-[#0D1B1E]/15 px-4 py-2.5 text-center font-medium text-[#0D1B1E]"
                >
                  My Visits ({activeVisitCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onQuickBook();
                  }}
                  className="rounded-xl bg-[#0B5D63] px-4 py-2.5 text-center font-medium text-white"
                >
                  Book Visit
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
