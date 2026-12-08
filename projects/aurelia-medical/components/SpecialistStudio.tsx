"use client";

import React from "react";
import {
  Award,
  Building2,
  Calendar,
  Clock,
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

  return (
    <section
      id="specialists"
      className="no-print mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#0D1B1E] sm:text-4xl">
            Board-Certified Medical Faculty
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base text-[#506467]">
            Choose a live time slot directly on any physician dossier or inspect
            outcomes, languages, and surgical credentials before booking.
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
        <div className="mt-10 rounded-[24px] border border-[#0D1B1E]/10 bg-white p-10 text-center">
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
            const todaySlots = (doc.slotsByDay[todayIso] ?? []).filter(
              (s) => !bookedTodaySet.has(`${doc.id}|${s}`)
            );

            return (
              <article
                key={doc.id}
                className="group flex flex-col justify-between rounded-[24px] border border-[#0D1B1E]/10 bg-white p-5 transition-all hover:border-[#0B5D63]/40 hover:shadow-[0_18px_40px_-24px_rgba(13,27,30,0.18)] sm:p-6"
              >
                <div>
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#E9F0EE]">
                      <img
                        src={doc.portrait}
                        alt={`${doc.name}, ${doc.role}`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            unavailable
                              ? "bg-[#FEF2F2] text-[#B91C1C]"
                              : doc.status === "Telehealth Only"
                              ? "bg-[#E9F0EE] text-[#0B5D63]"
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

                        <span className="tabular-nums inline-flex items-center gap-1 text-xs font-medium text-[#0D1B1E]">
                          <Star
                            className="h-3.5 w-3.5 fill-[#0B5D63] text-[#0B5D63]"
                            aria-hidden="true"
                          />
                          {doc.rating.toFixed(2)}
                          <span className="text-[#506467]">
                            ({doc.reviewCount})
                          </span>
                        </span>
                      </div>

                      <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0D1B1E]">
                        {doc.name}{" "}
                        <span className="text-sm font-normal text-[#506467]">
                          {doc.credentials}
                        </span>
                      </h3>
                      <p className="text-sm font-medium text-[#0B5D63]">
                        {doc.role}
                      </p>
                      <p className="mt-1 text-xs text-[#506467]">
                        {doc.education} · {doc.yearsExperience} yrs experience
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {doc.focusAreas.map((focus) => (
                          <span
                            key={focus}
                            className="rounded-md bg-[#F6F7F5] px-2 py-1 text-[11px] font-medium text-[#0D1B1E]/80"
                          >
                            {focus}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#506467]">
                    {doc.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0D1B1E]/8 pt-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0D1B1E]">
                      <Award className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                      {doc.outcomeMetric}
                    </span>
                    <span className="tabular-nums font-semibold text-[#0D1B1E]">
                      ${doc.fee} consult
                    </span>
                  </div>
                </div>

                {/* Live Same-Day Slot Picker Row */}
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
                          Currently {doc.status.toLowerCase()} — check upcoming days
                        </span>
                      ) : todaySlots.length === 0 ? (
                        <span className="text-xs text-[#506467]">
                          Today booked — tomorrow slots open
                        </span>
                      ) : (
                        todaySlots.slice(0, 4).map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => onOpenBooking(doc, slot)}
                            className="tabular-nums rounded-lg border border-[#0B5D63]/25 bg-[#E9F0EE]/60 px-3 py-1.5 text-xs font-semibold text-[#0B5D63] transition-colors hover:bg-[#0B5D63] hover:text-white"
                          >
                            {slot}
                          </button>
                        ))
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenBooking(doc)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1B1E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0B5D63]"
                    >
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Book / Dossier</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
