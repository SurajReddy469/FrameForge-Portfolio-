"use client";

import React, { useEffect } from "react";
import {
  Award,
  Building2,
  Calendar,
  GraduationCap,
  Languages,
  ShieldCheck,
  Star,
  Video,
  X,
} from "lucide-react";
import { INSURANCE_PLANS, Specialist } from "@/lib/clinical-data";

interface PhysicianDossierModalProps {
  doctor: Specialist | null;
  availableTodaySlots: string[];
  onClose: () => void;
  onBookSlot: (doctor: Specialist, slot?: string) => void;
}

export function PhysicianDossierModal({
  doctor,
  availableTodaySlots,
  onClose,
  onBookSlot,
}: PhysicianDossierModalProps) {
  useEffect(() => {
    if (!doctor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doctor, onClose]);

  if (!doctor) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B1E]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#0D1B1E]/12 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-[#0D1B1E]/10 pb-6">
          <div className="flex items-center gap-4">
            <img
              src={doctor.portrait}
              alt={`${doctor.name}, ${doctor.role}`}
              className="h-24 w-20 shrink-0 rounded-xl bg-[#E9F0EE] object-cover object-top"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#0B5D63]">
                <span className="font-semibold">{doctor.departmentName}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[#0D1B1E]">
                  <Star className="h-3.5 w-3.5 fill-[#0B5D63] text-[#0B5D63]" aria-hidden="true" />
                  {doctor.rating.toFixed(2)} ({doctor.reviewCount} verified reviews)
                </span>
              </div>
              <h3
                id="dossier-title"
                className="mt-1 font-serif text-2xl font-medium tracking-tight text-[#0D1B1E] sm:text-3xl"
              >
                {doctor.name}{" "}
                <span className="font-sans text-sm font-normal text-[#506467]">
                  {doctor.credentials}
                </span>
              </h3>
              <p className="text-sm font-medium text-[#0B5D63]">{doctor.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close physician dossier"
            className="rounded-full border border-[#0D1B1E]/15 p-2 text-[#506467] hover:bg-[#F6F7F5] hover:text-[#0D1B1E]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#0D1B1E]/85 [text-wrap:pretty]">
            {doctor.bio}
          </p>

          <dl className="grid gap-4 border-y border-[#0D1B1E]/10 py-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D63]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#506467]">Education &amp; Board</dt>
                <dd className="font-medium text-[#0D1B1E]">
                  {doctor.education} · {doctor.yearsExperience} yrs
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D63]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#506467]">Verified Outcome</dt>
                <dd className="font-medium text-[#0D1B1E]">{doctor.outcomeMetric}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Languages className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D63]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#506467]">Languages</dt>
                <dd className="font-medium text-[#0D1B1E]">{doctor.languages.join(", ")}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D63]" aria-hidden="true" />
              <div>
                <dt className="text-xs text-[#506467]">Suite &amp; Fee</dt>
                <dd className="font-mono font-semibold text-[#0D1B1E]">
                  {doctor.suite} · ${doctor.fee} self-pay
                </dd>
              </div>
            </div>
          </dl>

          <div>
            <h4 className="text-xs font-semibold text-[#506467]">Clinical Focus</h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {doctor.focusAreas.map((focus) => (
                <span
                  key={focus}
                  className="rounded-lg border border-[#0D1B1E]/10 bg-[#F6F7F5] px-3 py-1 text-xs font-medium text-[#0D1B1E]"
                >
                  {focus}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F6F7F5] p-4">
            <div className="flex items-center gap-2 text-xs text-[#0D1B1E]">
              <ShieldCheck className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
              <span>Accepts {INSURANCE_PLANS.slice(0, 3).join(", ")} + major PPOs</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium text-[#0B5D63]">
              {doctor.supportsInPerson && <span>In-Person Suite</span>}
              {doctor.supportsTelehealth && (
                <span className="inline-flex items-center gap-1">
                  <Video className="h-3.5 w-3.5" aria-hidden="true" />
                  Telehealth HD
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap gap-2">
              {availableTodaySlots.slice(0, 4).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookSlot(doctor, slot);
                  }}
                  className="font-mono rounded-lg border border-[#0B5D63]/30 bg-[#E9F0EE] px-3 py-2 text-xs font-semibold text-[#0B5D63] hover:bg-[#0B5D63] hover:text-white"
                >
                  {slot}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookSlot(doctor);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D1B1E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B5D63]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Full Schedule</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
