"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, ShieldCheck } from "lucide-react";
import { SiteSurveyBooking } from "@/lib/energy-data";
import { HELIOS_SYNC_EVENT, loadSurveys, saveSurveys } from "@/lib/storage";
import { HeaderNav } from "./HeaderNav";
import { HeroSection } from "./HeroSection";
import { EnergyFlowStudio } from "./EnergyFlowStudio";
import { SavingsCalculator } from "./SavingsCalculator";
import { HardwareShowcase } from "./HardwareShowcase";
import { SurveyDrawer } from "./SurveyDrawer";

export function HeliosExperience() {
  const [surveys, setSurveys] = useState<SiteSurveyBooking[]>([]);
  const [monthlyBill, setMonthlyBill] = useState(320);
  const [arrayKw, setArrayKw] = useState(9.6);
  const [batteryCount, setBatteryCount] = useState(2);
  const [includeEvCharger, setIncludeEvCharger] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"book" | "portal">("book");

  useEffect(() => {
    const sync = () => setSurveys(loadSurveys());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(HELIOS_SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(HELIOS_SYNC_EVENT, sync);
    };
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleCreateSurvey = (booking: SiteSurveyBooking) => {
    const next = [booking, ...surveys];
    setSurveys(next);
    saveSurveys(next);
  };

  const handleCancelSurvey = (id: string) => {
    const next = surveys.map((s) =>
      s.id === id ? { ...s, status: "Cancelled" as const } : s
    );
    setSurveys(next);
    saveSurveys(next);
  };

  const activeCount = surveys.filter((s) => s.status !== "Cancelled").length;

  return (
    <>
      <HeaderNav
        activeSurveyCount={activeCount}
        onOpenPortal={() => {
          setDrawerMode("portal");
          setDrawerOpen(true);
        }}
        onBookSurvey={() => {
          setDrawerMode("book");
          setDrawerOpen(true);
        }}
      />

      <main id="main-content">
        <HeroSection
          onStartCalculator={() => scrollTo("calculator")}
          onBookSurvey={() => {
            setDrawerMode("book");
            setDrawerOpen(true);
          }}
        />

        <EnergyFlowStudio
          arrayKw={arrayKw}
          batteryCount={batteryCount}
          includeEvCharger={includeEvCharger}
        />

        <SavingsCalculator
          monthlyBill={monthlyBill}
          arrayKw={arrayKw}
          batteryCount={batteryCount}
          includeEvCharger={includeEvCharger}
          onMonthlyBillChange={setMonthlyBill}
          onArrayKwChange={setArrayKw}
          onBatteryCountChange={setBatteryCount}
          onIncludeEvChange={setIncludeEvCharger}
          onBookWithConfig={() => {
            setDrawerMode("book");
            setDrawerOpen(true);
          }}
        />

        <HardwareShowcase onConfigure={() => scrollTo("calculator")} />
      </main>

      <footer className="border-t border-[#111917]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <div className="font-display text-base font-semibold text-[#111917]">
              Helios Home Energy Systems
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#4B5955]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                Bay Area &amp; Northern California Engineering Hubs
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                25-Year Output &amp; Workmanship Warranty
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setDrawerMode("portal");
                setDrawerOpen(true);
              }}
              className="rounded-full border border-[#111917]/15 px-4 py-2 text-[#111917] hover:bg-[#F7F7F4]"
            >
              My Surveys ({activeCount})
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-[#111917] px-4 py-2 text-white hover:bg-[#15803D]"
            >
              Installer Ops Desk
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>

      <SurveyDrawer
        open={drawerOpen}
        mode={drawerMode}
        monthlyBill={monthlyBill}
        arrayKw={arrayKw}
        batteryCount={batteryCount}
        includeEvCharger={includeEvCharger}
        surveys={surveys}
        onClose={() => setDrawerOpen(false)}
        onCreateSurvey={handleCreateSurvey}
        onCancelSurvey={handleCancelSurvey}
        onSwitchMode={setDrawerMode}
      />
    </>
  );
}
