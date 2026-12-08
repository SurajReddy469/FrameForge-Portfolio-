"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, PhoneCall, ShieldCheck } from "lucide-react";
import {
  Appointment,
  Specialist,
  SYMPTOM_PATHS,
  TriagePath,
  VisitMode,
} from "@/lib/clinical-data";
import {
  loadAppointments,
  loadDoctors,
  saveAppointments,
  SYNC_EVENT,
} from "@/lib/storage";
import { HeaderNav } from "./HeaderNav";
import { HeroShowcase } from "./HeroShowcase";
import { BodyMapTriage } from "./BodyMapTriage";
import { SpecialistStudio } from "./SpecialistStudio";
import { PavilionArchitecture } from "./PavilionArchitecture";
import { BookingDrawer } from "./BookingDrawer";
import { PatientVisitsDrawer } from "./PatientVisitsDrawer";

export function PatientExperience() {
  const [doctors, setDoctors] = useState<Specialist[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [visitMode, setVisitMode] = useState<VisitMode>("in-person");
  const [activeDept, setActiveDept] = useState<string>("all");
  const [selectedTriageId, setSelectedTriageId] = useState<string>(
    SYMPTOM_PATHS[1].id
  );
  const [bookingDoctor, setBookingDoctor] = useState<Specialist | null>(null);
  const [bookingTime, setBookingTime] = useState<string | undefined>(undefined);
  const [visitsOpen, setVisitsOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setDoctors(loadDoctors());
      setAppointments(loadAppointments());
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(SYNC_EVENT, sync);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectQuickChip = (triageId: string, deptId: string) => {
    setSelectedTriageId(triageId);
    setActiveDept(deptId);
    scrollToSection("care-map");
  };

  const handleSelectTriage = (triage: TriagePath) => {
    setSelectedTriageId(triage.id);
  };

  const handleRouteToDepartment = (deptId: string, preferredMode: VisitMode) => {
    setActiveDept(deptId);
    setVisitMode(preferredMode);
    scrollToSection("specialists");
  };

  const handleOpenBooking = (doc: Specialist, preTime?: string) => {
    setBookingDoctor(doc);
    setBookingTime(preTime);
  };

  const handleConfirmBooking = (apt: Appointment) => {
    const next = [apt, ...appointments];
    setAppointments(next);
    saveAppointments(next);
  };

  const handleReschedule = (id: string, newDate: string, newTime: string) => {
    const next = appointments.map((a) =>
      a.id === id ? { ...a, date: newDate, time: newTime } : a
    );
    setAppointments(next);
    saveAppointments(next);
  };

  const handleCancel = (id: string) => {
    const next = appointments.map((a) =>
      a.id === id ? { ...a, status: "Cancelled" as const } : a
    );
    setAppointments(next);
    saveAppointments(next);
  };

  const activeVisitsCount = appointments.filter(
    (a) => a.status !== "Cancelled" && a.status !== "Completed"
  ).length;

  return (
    <>
      <HeaderNav
        activeVisitCount={activeVisitsCount}
        onOpenVisits={() => setVisitsOpen(true)}
        onQuickBook={() => scrollToSection("specialists")}
      />

      <main id="main-content">
        <HeroShowcase
          query={searchQuery}
          visitMode={visitMode}
          onQueryChange={setSearchQuery}
          onVisitModeChange={setVisitMode}
          onFindCare={() => scrollToSection("specialists")}
          onSelectQuickChip={handleSelectQuickChip}
        />

        <BodyMapTriage
          selectedTriageId={selectedTriageId}
          onSelectTriage={handleSelectTriage}
          onRouteToDepartment={handleRouteToDepartment}
        />

        <SpecialistStudio
          doctors={doctors}
          appointments={appointments}
          activeDept={activeDept}
          visitMode={visitMode}
          searchQuery={searchQuery}
          onDeptChange={setActiveDept}
          onVisitModeChange={setVisitMode}
          onClearFilters={() => {
            setActiveDept("all");
            setSearchQuery("");
            setVisitMode("in-person");
          }}
          onOpenBooking={handleOpenBooking}
        />

        <PavilionArchitecture
          onBookDiagnostics={() => {
            setActiveDept("diagnostics");
            setVisitMode("in-person");
            scrollToSection("specialists");
          }}
          onStartTelehealth={() => {
            setActiveDept("all");
            setVisitMode("telehealth");
            scrollToSection("specialists");
          }}
        />
      </main>

      <footer className="no-print border-t border-[#0D1B1E]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <div className="text-base font-semibold text-[#0D1B1E]">
              Aurelia Medical Center
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-[#506467]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                450 Pavilion Way, San Francisco
              </span>
              <span className="inline-flex items-center gap-1">
                <PhoneCall className="h-3.5 w-3.5 text-[#B91C1C]" aria-hidden="true" />
                24/7 Gate A Trauma &amp; Direct Triage: 911 / (415) 890-2400
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                JCI Accredited Academic Flagship
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
            <button
              type="button"
              onClick={() => setVisitsOpen(true)}
              className="rounded-full border border-[#0D1B1E]/15 px-4 py-2 text-[#0D1B1E] hover:bg-[#F6F7F5]"
            >
              My Visits ({activeVisitsCount})
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-full bg-[#0D1B1E] px-4 py-2 text-white hover:bg-[#0B5D63]"
            >
              Hospital Ops Console
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>

      <BookingDrawer
        doctor={bookingDoctor}
        initialTime={bookingTime}
        initialMode={visitMode}
        appointments={appointments}
        onClose={() => setBookingDoctor(null)}
        onConfirmBooking={handleConfirmBooking}
        onOpenMyVisits={() => setVisitsOpen(true)}
      />

      <PatientVisitsDrawer
        open={visitsOpen}
        appointments={appointments}
        doctors={doctors}
        onClose={() => setVisitsOpen(false)}
        onReschedule={handleReschedule}
        onCancel={handleCancel}
      />
    </>
  );
}
