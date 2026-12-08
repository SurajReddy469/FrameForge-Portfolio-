"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Mic,
  Printer,
  Video,
  Wifi,
  X,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Appointment,
  getUpcomingDates,
  Specialist,
} from "@/lib/clinical-data";
import { QrMatrix } from "./QrMatrix";

interface PatientVisitsDrawerProps {
  open: boolean;
  appointments: Appointment[];
  doctors: Specialist[];
  onClose: () => void;
  onReschedule: (appointmentId: string, newDate: string, newTime: string) => void;
  onCancel: (appointmentId: string) => void;
}

export function PatientVisitsDrawer({
  open,
  appointments,
  doctors,
  onClose,
  onReschedule,
  onCancel,
}: PatientVisitsDrawerProps) {
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [expandedPassId, setExpandedPassId] = useState<string | null>(null);
  const [preflightId, setPreflightId] = useState<string | null>(null);
  const days = getUpcomingDates(6);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const startReschedule = (apt: Appointment) => {
    setRescheduleId(apt.id);
    setNewDate(apt.date);
    setNewTime(apt.time);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[#0D1B1E]/55 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visits-portal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full max-w-2xl overflow-y-auto bg-[#F6F7F5] shadow-2xl"
        >
          <div className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-[#0D1B1E]/10 bg-white/95 px-6 py-4 backdrop-blur-md">
            <div>
              <h2
                id="visits-portal-title"
                className="text-lg font-semibold text-[#0D1B1E]"
              >
                My Visits &amp; Digital Boarding Passes
              </h2>
              <p className="text-xs text-[#506467]">
                Live synced with Aurelia Hospital Triage Ops
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close My Visits drawer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0D1B1E]/15 text-[#0D1B1E] hover:bg-[#F6F7F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 p-6">
            {appointments.length === 0 ? (
              <div className="rounded-2xl border border-[#0D1B1E]/10 bg-white p-10 text-center">
                <p className="text-base font-medium text-[#0D1B1E]">
                  No scheduled consultations yet.
                </p>
                <p className="mt-1 text-sm text-[#506467]">
                  Select any specialist to lock an instant slot and receive your
                  QR check-in pass.
                </p>
              </div>
            ) : (
              appointments.map((apt) => {
                const doc = doctors.find((d) => d.id === apt.doctorId);
                const isCancelled = apt.status === "Cancelled";
                const isRescheduling = rescheduleId === apt.id;
                const isPassOpen = expandedPassId === apt.id;
                const isPreflightOpen = preflightId === apt.id;

                const openSlotsForDate =
                  (doc?.slotsByDay[newDate] ?? []).filter(
                    (s) =>
                      !appointments.some(
                        (other) =>
                          other.id !== apt.id &&
                          other.doctorId === apt.doctorId &&
                          other.date === newDate &&
                          other.time === s &&
                          other.status !== "Cancelled"
                      )
                  );

                return (
                  <article
                    key={apt.id}
                    className={`rounded-[20px] border bg-white p-5 transition-all ${
                      isCancelled
                        ? "border-[#0D1B1E]/10 opacity-70"
                        : "border-[#0D1B1E]/12 shadow-sm"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tabular-nums rounded-md bg-[#F6F7F5] px-2 py-0.5 font-mono text-xs font-semibold text-[#0D1B1E]">
                            {apt.passCode}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              apt.status === "Cancelled"
                                ? "bg-[#FEF2F2] text-[#B91C1C]"
                                : apt.status === "Completed"
                                ? "bg-[#E9F0EE] text-[#506467]"
                                : "bg-[#E6F2F2] text-[#0B5D63]"
                            }`}
                          >
                            {apt.status}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#506467]">
                            {apt.mode === "telehealth" ? (
                              <Video className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                            ) : (
                              <Building2 className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                            )}
                            {apt.mode === "telehealth"
                              ? "HD Video Consult"
                              : apt.suite}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-lg font-semibold text-[#0D1B1E]">
                          {apt.doctorName}
                        </h3>
                        <p className="text-xs font-medium text-[#0B5D63]">
                          {apt.departmentName}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="tabular-nums text-sm font-semibold text-[#0D1B1E]">
                          {apt.date}
                        </div>
                        <div className="tabular-nums text-lg font-semibold text-[#0B5D63]">
                          {apt.time}
                        </div>
                      </div>
                    </div>

                    <p className="mt-3 rounded-xl bg-[#F6F7F5] px-3.5 py-2 text-xs text-[#506467]">
                      <strong className="text-[#0D1B1E]">Patient:</strong>{" "}
                      {apt.patientName} ({apt.insurance}) · {apt.reason}
                    </p>

                    {!isCancelled && (
                      <div className="no-print mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPassId(isPassOpen ? null : apt.id)
                          }
                          className="rounded-lg border border-[#0B5D63]/30 bg-[#E9F0EE]/60 px-3 py-1.5 text-xs font-semibold text-[#0B5D63] hover:bg-[#0B5D63] hover:text-white"
                        >
                          {isPassOpen ? "Hide QR Pass" : "Show QR Pass"}
                        </button>

                        {apt.mode === "telehealth" && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreflightId(isPreflightOpen ? null : apt.id)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#0D1B1E]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#0D1B1E] hover:bg-[#F6F7F5]"
                          >
                            <Wifi className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                            Video Pre-Flight
                          </button>
                        )}

                        {apt.status !== "Completed" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                isRescheduling
                                  ? setRescheduleId(null)
                                  : startReschedule(apt)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-[#0D1B1E]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#0D1B1E] hover:bg-[#F6F7F5]"
                            >
                              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => onCancel(apt.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#B91C1C]/25 bg-white px-3 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    {/* Expanded QR Boarding Pass */}
                    {isPassOpen && (
                      <div className="print-pass mt-4 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#0D1B1E]/12 bg-[#F6F7F5] p-4 sm:flex-row">
                        <div className="space-y-1 text-xs">
                          <div className="font-semibold text-[#0D1B1E]">
                            Aurelia Atrium Express QR
                          </div>
                          <div className="text-[#506467]">
                            Scan at Gate A/B kiosk or present to clinician suite.
                          </div>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="no-print mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#0D1B1E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0B5D63]"
                          >
                            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                            Print Pass
                          </button>
                        </div>
                        <QrMatrix code={apt.passCode} size={92} />
                      </div>
                    )}

                    {/* Simulated Telehealth Pre-Flight Check */}
                    {isPreflightOpen && (
                      <div className="mt-4 rounded-2xl border border-[#0B5D63]/20 bg-[#E9F0EE]/50 p-4 text-xs">
                        <div className="font-semibold text-[#0D1B1E]">
                          Encrypted Clinical Room Diagnostic
                        </div>
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                          <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                            <CheckCircle2 className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                            <span>TLS 1.3 Tunnel Ready</span>
                          </div>
                          <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                            <Video className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                            <span>1080p Camera Verified</span>
                          </div>
                          <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                            <Mic className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                            <span>Audio Latency 18ms</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Inline Reschedule Panel */}
                    {isRescheduling && (
                      <div className="mt-4 rounded-2xl border border-[#0B5D63]/30 bg-[#F6F7F5] p-4 space-y-3">
                        <div className="text-xs font-semibold text-[#0D1B1E]">
                          Select New Date &amp; Open Slot
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                          {days.map((d) => (
                            <button
                              key={d.iso}
                              type="button"
                              onClick={() => {
                                setNewDate(d.iso);
                                setNewTime("");
                              }}
                              className={`rounded-lg border px-2 py-1.5 text-center text-xs ${
                                newDate === d.iso
                                  ? "border-[#0B5D63] bg-[#0B5D63] text-white"
                                  : "border-[#0D1B1E]/12 bg-white text-[#0D1B1E]"
                              }`}
                            >
                              {d.month} {d.dayNum}
                            </button>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {openSlotsForDate.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setNewTime(slot)}
                              className={`tabular-nums rounded-lg border px-3 py-1 text-xs font-semibold ${
                                newTime === slot
                                  ? "border-[#0B5D63] bg-[#0B5D63] text-white"
                                  : "border-[#0D1B1E]/12 bg-white text-[#0D1B1E]"
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setRescheduleId(null)}
                            className="rounded-lg border border-[#0D1B1E]/15 bg-white px-3 py-1.5 text-xs font-medium"
                          >
                            Keep Original
                          </button>
                          <button
                            type="button"
                            disabled={!newTime}
                            onClick={() => {
                              onReschedule(apt.id, newDate, newTime);
                              setRescheduleId(null);
                            }}
                            className="rounded-lg bg-[#0B5D63] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                          >
                            Save New Time
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
