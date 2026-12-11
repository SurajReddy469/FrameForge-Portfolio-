"use client";

import React, { useState } from "react";
import {
  Award,
  Building2,
  Calendar,
  Clock,
  FileText,
  Star,
  Video,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Appointment,
  DEPARTMENTS,
  getUpcomingDates,
  Specialist,
  VisitMode,
} from "@/lib/clinical-data";
import { PhysicianDossierModal } from "./PhysicianDossierModal";

interface SpecialistStudioProps {
  doctors: Specialist[];
  appointments: Appointment[];
  activeDept: string;
  visitMode: VisitMode;
  searchQuery: string;
  onDeptChange: (deptId: string) => void;
  onVisitModeChange: (mode: VisitMode) => void;
  onClearFilters: () => void;
  onOpenBooking: (doctor: Specialist, preselectedTime?: string) => void;
}

export function SpecialistStudio({
  doctors,
  appointments,
  activeDept,
  visitMode,
  searchQuery,
  onDeptChange,
  onVisitModeChange,
  onClearFilters,
  onOpenBooking,
}: SpecialistStudioProps) {
  const [dossierDoctor, setDossierDoctor] = useState<Specialist | null>(null);
  const todayIso = getUpcomingDates(1)[0].iso;

  const filtered = doctors.filter((doc) => {
    const deptOk = activeDept === "all" || doc.departmentId === activeDept;
    const modeOk =
      visitMode === "telehealth"
        ? doc.supportsTelehealth
        : doc.supportsInPerson && doc.status !== "Telehealth Only";
    const q = searchQuery.trim().toLowerCase();
    const queryOk =
      !q ||
      doc.name.toLowerCase().includes(q) ||
      doc.departmentName.toLowerCase().includes(q) ||
      doc.role.toLowerCase().includes(q) ||
      doc.focusAreas.some((f) => f.toLowerCase().includes(q));
    return deptOk && modeOk && queryOk;
  });

  const bookedTodaySet = new Set(
    appointments
      .filter((a) => a.status !== "Cancelled" && a.date === todayIso)
      .map((a) => `${a.doctorId}|${a.time}`)
  );

  const slotsForDoctor = (doc: Specialist) =>
    (doc.slotsByDay[todayIso] ?? []).filter(
      (s) => !bookedTodaySet.has(`${doc.id}|${s}`)
    );

  return (
    <section
      id="specialists"
      className="no-print mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-[#0D1B1E] [text-wrap:balance] sm:text-4xl">
            Board-Certified Medical Faculty
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base text-[#506467] [text-wrap:pretty]">
            Select an open slot directly or inspect any physician’s full clinical
            dossier, languages, and verified outcomes before booking.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter consultation format"
          className="inline-flex self-start rounded-full border border-[#0D1B1E]/12 bg-white p-1"
        >
          <button
            type="button"
            onClick={() => onVisitModeChange("in-person")}
            aria-pressed={visitMode === "in-person"}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              visitMode === "in-person"
                ? "bg-[#0D1B1E] text-white"
                : "text-[#506467] hover:text-[#0D1B1E]"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            In-Person Pavilion
          </button>
          <button
            type="button"
            onClick={() => onVisitModeChange("telehealth")}
            aria-pressed={visitMode === "telehealth"}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              visitMode === "telehealth"
                ? "bg-[#0B5D63] text-white"
                : "text-[#506467] hover:text-[#0D1B1E]"
            }`}
          >
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            Telehealth HD Video
          </button>
        </div>
      </div>

      {/* Department Filter Pills */}
      <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Filter by department">
        <button
          type="button"
          role="tab"
          aria-selected={activeDept === "all"}
          onClick={() => onDeptChange("all")}
          className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors ${
            activeDept === "all"
              ? "bg-[#0B5D63] text-white"
              : "border border-[#0D1B1E]/12 bg-white text-[#506467] hover:text-[#0D1B1E]"
          }`}
        >
          {activeDept === "all" && (
            <motion.span
              layoutId="dept-pill-active"
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="absolute inset-0 rounded-full bg-[#0B5D63]"
            />
          )}
          <span className="relative z-10">All Pavilions ({doctors.length})</span>
        </button>

        {DEPARTMENTS.map((dept) => {
          const active = activeDept === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onDeptChange(dept.id)}
              className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#0B5D63] text-white"
                  : "border border-[#0D1B1E]/12 bg-white text-[#506467] hover:text-[#0D1B1E]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="dept-pill-active"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#0B5D63]"
                />
              )}
              <span className="relative z-10">{dept.shortName}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#0D1B1E]/10 bg-white p-10 text-center">
          <p className="text-lg font-medium text-[#0D1B1E]">
            No specialists match your current filter.
          </p>
          <p className="mt-1 text-sm text-[#506467]">
            Try switching between In-Person and Telehealth or clearing the
            active search criteria.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 rounded-full bg-[#0B5D63] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#073E42]"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filtered.map((doc) => {
            const unavailable =
              doc.status === "In Surgery" || doc.status === "Off Duty";
            const todaySlots = slotsForDoctor(doc);

            return (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-[#0D1B1E]/10 bg-white p-6 transition-colors hover:border-[#0B5D63]/45"
              >
                <div>
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E9F0EE]">
                      <img
                        src={doc.portrait}
                        alt={`${doc.name}, ${doc.role}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            unavailable
                              ? "bg-[#FEF2F2] text-[#B91C1C]"
                              : "bg-[#E6F2F2] text-[#0B5D63]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              unavailable ? "bg-[#B91C1C]" : "bg-[#0B5D63]"
                            }`}
                            aria-hidden="true"
                          />
                          {doc.status}
                        </span>

                        <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#0D1B1E]">
                          <Star
                            className="h-3.5 w-3.5 fill-[#0B5D63] text-[#0B5D63]"
                            aria-hidden="true"
                          />
                          {doc.rating.toFixed(2)} ({doc.reviewCount})
                        </span>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-medium tracking-tight text-[#0D1B1E]">
                        {doc.name}
                      </h3>
                      <p className="text-sm font-medium text-[#0B5D63]">{doc.role}</p>
                      <p className="mt-1 text-xs text-[#506467]">
                        {doc.departmentName} · {doc.yearsExperience} yrs ·{" "}
                        <span className="font-mono font-semibold text-[#0D1B1E]">
                          ${doc.fee}
                        </span>
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#506467] [text-wrap:pretty]">
                    {doc.bio}
                  </p>

                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#0D1B1E]">
                    <Award className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                    <span>{doc.outcomeMetric}</span>
                  </div>
                </div>

                {/* Open Slots + Actions */}
                <div className="mt-5 border-t border-[#0D1B1E]/10 pt-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#506467]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0D1B1E]">
                      <Clock className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                      Today&apos;s Open Slots ({doc.suite})
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {unavailable ? (
                        <span className="text-xs font-medium text-[#B91C1C]">
                          Currently {doc.status.toLowerCase()}
                        </span>
                      ) : todaySlots.length === 0 ? (
                        <span className="text-xs text-[#506467]">
                          Today booked — next days open
                        </span>
                      ) : (
                        todaySlots.slice(0, 3).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => onOpenBooking(doc, slot)}
                            className="font-mono tabular-nums rounded-lg border border-[#0B5D63]/25 bg-[#E9F0EE]/70 px-3 py-1.5 text-xs font-semibold text-[#0B5D63] transition-colors hover:bg-[#0B5D63] hover:text-white"
                          >
                            {slot}
                          </button>
                        ))
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDossierDoctor(doc)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#0D1B1E]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0D1B1E] transition-colors hover:border-[#0B5D63] hover:text-[#0B5D63]"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dossier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenBooking(doc)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1B1E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B5D63]"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Book</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <PhysicianDossierModal
        doctor={dossierDoctor}
        availableTodaySlots={dossierDoctor ? slotsForDoctor(dossierDoctor) : []}
        onClose={() => setDossierDoctor(null)}
        onBookSlot={(doc, slot) => onOpenBooking(doc, slot)}
      />
    </section>
  );
}
