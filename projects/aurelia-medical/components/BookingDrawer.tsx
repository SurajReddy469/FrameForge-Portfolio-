"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Languages,
  Printer,
  ShieldCheck,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Appointment,
  getUpcomingDates,
  INSURANCE_PLANS,
  Specialist,
  TriageUrgency,
  VisitMode,
} from "@/lib/clinical-data";
import { createPassCode } from "@/lib/storage";
import { QrMatrix } from "./QrMatrix";

interface BookingDrawerProps {
  doctor: Specialist | null;
  initialTime?: string;
  initialMode: VisitMode;
  appointments: Appointment[];
  onClose: () => void;
  onConfirmBooking: (appointment: Appointment) => void;
  onOpenMyVisits: () => void;
}

export function BookingDrawer({
  doctor,
  initialTime,
  initialMode,
  appointments,
  onClose,
  onConfirmBooking,
  onOpenMyVisits,
}: BookingDrawerProps) {
  const days = getUpcomingDates(6);
  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [mode, setMode] = useState<VisitMode>(initialMode);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [insurance, setInsurance] = useState<string>(INSURANCE_PLANS[0]);
  const [urgency, setUrgency] = useState<TriageUrgency>("routine");
  const [reason, setReason] = useState("");
  const [syncWearable, setSyncWearable] = useState(true);
  const [confirmedPass, setConfirmedPass] = useState<Appointment | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!doctor) return;
    const effectiveMode: VisitMode =
      doctor.status === "Telehealth Only"
        ? "telehealth"
        : initialMode === "in-person" && doctor.supportsInPerson
        ? "in-person"
        : doctor.supportsTelehealth
        ? "telehealth"
        : "in-person";
    setMode(effectiveMode);
    setSelectedDate(days[0].iso);
    setSelectedTime(initialTime || (doctor.slotsByDay[days[0].iso]?.[0] ?? ""));
    setConfirmedPass(null);
    setErrorMsg("");
  }, [doctor, initialTime, initialMode]);

  useEffect(() => {
    if (!doctor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doctor, onClose]);

  if (!doctor) return null;

  const isDoctorUnavailableToday =
    doctor.status === "In Surgery" || doctor.status === "Off Duty";

  const daySlots = doctor.slotsByDay[selectedDate] ?? [];
  const bookedOnDay = new Set(
    appointments
      .filter(
        (a) =>
          a.doctorId === doctor.id &&
          a.date === selectedDate &&
          a.status !== "Cancelled"
      )
      .map((a) => a.time)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) {
      setErrorMsg("Please select an available time slot first.");
      return;
    }
    if (!patientName.trim() || !patientEmail.trim() || !patientPhone.trim()) {
      setErrorMsg("Please complete your full name, email, and mobile number.");
      return;
    }

    const created: Appointment = {
      id: `apt-${Date.now()}`,
      passCode: createPassCode(),
      patientName: patientName.trim(),
      patientEmail: patientEmail.trim(),
      patientPhone: patientPhone.trim(),
      insurance,
      doctorId: doctor.id,
      doctorName: doctor.name,
      departmentId: doctor.departmentId,
      departmentName: doctor.departmentName,
      suite: doctor.suite,
      mode,
      date: selectedDate,
      time: selectedTime,
      urgency,
      reason: reason.trim() || "Comprehensive specialist consultation",
      syncWearableLabs: syncWearable,
      fee: doctor.fee,
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(created);
    setConfirmedPass(created);
    setErrorMsg("");
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[#0D1B1E]/55 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-drawer-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full max-w-2xl overflow-y-auto bg-[#F6F7F5] shadow-2xl"
        >
          {/* Sticky Top Bar */}
          <div className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-[#0D1B1E]/10 bg-white/95 px-6 py-4 backdrop-blur-md">
            <div>
              <h2
                id="booking-drawer-title"
                className="text-lg font-semibold text-[#0D1B1E]"
              >
                {confirmedPass
                  ? "Confirmed Clinical Boarding Pass"
                  : `Schedule with ${doctor.name}`}
              </h2>
              <p className="text-xs text-[#506467]">
                {doctor.departmentName} · {doctor.suite}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking drawer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0D1B1E]/15 text-[#0D1B1E] hover:bg-[#F6F7F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {confirmedPass ? (
              /* Step 3: Digital Boarding Pass */
              <div className="print-pass rounded-[24px] border border-[#0D1B1E]/15 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0D1B1E]/10 pb-6">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F2F2] px-3 py-1 text-xs font-semibold text-[#0B5D63]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Slot Locked &amp; Synced to Ops Desk
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#0D1B1E]">
                      {confirmedPass.patientName}
                    </h3>
                    <p className="mt-1 tabular-nums font-mono text-sm font-semibold text-[#0B5D63]">
                      PASS {confirmedPass.passCode}
                    </p>
                  </div>

                  <QrMatrix code={confirmedPass.passCode} size={108} />
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-[#506467]">Physician</dt>
                    <dd className="mt-0.5 font-semibold text-[#0D1B1E]">
                      {confirmedPass.doctorName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#506467]">Date &amp; Time</dt>
                    <dd className="mt-0.5 tabular-nums font-semibold text-[#0D1B1E]">
                      {confirmedPass.date} · {confirmedPass.time}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#506467]">Format</dt>
                    <dd className="mt-0.5 font-semibold text-[#0B5D63] capitalize">
                      {confirmedPass.mode === "telehealth"
                        ? "HD Telehealth Video"
                        : "In-Person Pavilion"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#506467]">Location</dt>
                    <dd className="mt-0.5 font-medium text-[#0D1B1E]">
                      {confirmedPass.mode === "telehealth"
                        ? "Encrypted Room Link Ready"
                        : confirmedPass.suite}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#506467]">Insurance</dt>
                    <dd className="mt-0.5 font-medium text-[#0D1B1E]">
                      {confirmedPass.insurance}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#506467]">Consult Fee</dt>
                    <dd className="mt-0.5 tabular-nums font-semibold text-[#0D1B1E]">
                      ${confirmedPass.fee}
                    </dd>
                  </div>
                </dl>

                <div className="mt-6 rounded-2xl bg-[#F6F7F5] p-4 text-xs text-[#0D1B1E]">
                  <p className="font-semibold">
                    {confirmedPass.mode === "telehealth"
                      ? "Telehealth Pre-Flight Guidance"
                      : "Atrium Express Check-In Guidance"}
                  </p>
                  <p className="mt-1 leading-relaxed text-[#506467]">
                    {confirmedPass.mode === "telehealth"
                      ? "Your encrypted consultation room opens 10 minutes before your scheduled slot inside My Visits. Keep photo ID and medication list nearby."
                      : `Scan QR code ${confirmedPass.passCode} at any Atrium Self-Check-In Totem 10 minutes before arrival to bypass front-desk lines and route straight to ${confirmedPass.suite}.`}
                  </p>
                </div>

                <div className="no-print mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#0D1B1E]/20 bg-white px-4 py-3 text-sm font-medium text-[#0D1B1E] hover:bg-[#F6F7F5]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Print Boarding Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenMyVisits();
                    }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B5D63] px-4 py-3 text-sm font-medium text-white hover:bg-[#073E42]"
                  >
                    Manage in My Visits
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Physician Dossier Header Card */}
                <div className="rounded-[20px] border border-[#0D1B1E]/10 bg-white p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <img
                      src={doctor.portrait}
                      alt={doctor.name}
                      className="h-24 w-20 rounded-2xl object-cover object-top bg-[#E9F0EE]"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-[#0D1B1E]">
                        {doctor.name} {doctor.credentials}
                      </h3>
                      <p className="text-sm font-medium text-[#0B5D63]">
                        {doctor.role}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#506467]">
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                          {doctor.education}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Languages className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                          {doctor.languages.join(", ")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Mode Switcher */}
                  <div className="rounded-[20px] border border-[#0D1B1E]/10 bg-white p-5">
                    <span className="text-xs font-semibold text-[#0D1B1E]">
                      1. Consultation Format
                    </span>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <button
                        type="button"
                        disabled={doctor.status === "Telehealth Only"}
                        onClick={() => setMode("in-person")}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                          mode === "in-person"
                            ? "border-[#0B5D63] bg-[#E9F0EE]/70"
                            : "border-[#0D1B1E]/12 hover:border-[#0B5D63]/40"
                        }`}
                      >
                        <Building2 className="mt-0.5 h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                        <div>
                          <div className="text-sm font-semibold text-[#0D1B1E]">
                            In-Person Pavilion
                          </div>
                          <div className="text-xs text-[#506467]">
                            {doctor.suite}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMode("telehealth")}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          mode === "telehealth"
                            ? "border-[#0B5D63] bg-[#E9F0EE]/70"
                            : "border-[#0D1B1E]/12 hover:border-[#0B5D63]/40"
                        }`}
                      >
                        <Video className="mt-0.5 h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                        <div>
                          <div className="text-sm font-semibold text-[#0D1B1E]">
                            HD Telehealth Video
                          </div>
                          <div className="text-xs text-[#506467]">
                            Encrypted clinical video link
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Date & Slot Matrix */}
                  <div className="rounded-[20px] border border-[#0D1B1E]/10 bg-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D1B1E]">
                        <Calendar className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                        2. Select Date &amp; Exact Slot
                      </span>
                      <span className="text-xs text-[#506467]">
                        Real-time availability
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {days.map((d) => {
                        const active = d.iso === selectedDate;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => {
                              setSelectedDate(d.iso);
                              const firstOpen = (doctor.slotsByDay[d.iso] ?? []).find(
                                (t) =>
                                  !appointments.some(
                                    (a) =>
                                      a.doctorId === doctor.id &&
                                      a.date === d.iso &&
                                      a.time === t &&
                                      a.status !== "Cancelled"
                                  )
                              );
                              setSelectedTime(firstOpen ?? "");
                            }}
                            className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
                              active
                                ? "border-[#0B5D63] bg-[#0B5D63] text-white"
                                : "border-[#0D1B1E]/10 bg-[#F6F7F5] text-[#0D1B1E] hover:border-[#0B5D63]/40"
                            }`}
                          >
                            <div className="text-[11px] opacity-80">
                              {d.weekday}
                            </div>
                            <div className="tabular-nums text-sm font-semibold">
                              {d.month} {d.dayNum}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      {selectedDate === days[0].iso && isDoctorUnavailableToday ? (
                        <div className="rounded-xl border border-[#B91C1C]/25 bg-[#FEF2F2] p-3 text-xs font-medium text-[#B91C1C]">
                          {doctor.name} is marked &ldquo;{doctor.status}&rdquo; today by the
                          Ops Desk. Please choose tomorrow or another date above.
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {daySlots.map((slot) => {
                            const taken = bookedOnDay.has(slot);
                            const active = selectedTime === slot && !taken;
                            return (
                              <button
                                key={slot}
                                type="button"
                                disabled={taken}
                                onClick={() => setSelectedTime(slot)}
                                className={`tabular-nums inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                                  taken
                                    ? "cursor-not-allowed border-[#0D1B1E]/8 bg-[#F6F7F5] text-[#506467]/45 line-through"
                                    : active
                                    ? "border-[#0B5D63] bg-[#0B5D63] text-white shadow-sm"
                                    : "border-[#0D1B1E]/15 bg-white text-[#0D1B1E] hover:border-[#0B5D63]"
                                }`}
                              >
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Patient Details */}
                  <div className="rounded-[20px] border border-[#0D1B1E]/10 bg-white p-5 space-y-4">
                    <span className="text-xs font-semibold text-[#0D1B1E]">
                      3. Patient Intake &amp; Coverage
                    </span>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-medium text-[#506467]">
                        Full Legal Name
                        <input
                          type="text"
                          required
                          value={patientName}
                          onChange={(e) => setPatientName(e.target.value)}
                          placeholder="Jordan Alvarez"
                          className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                        />
                      </label>

                      <label className="block text-xs font-medium text-[#506467]">
                        Mobile Phone (SMS Pass)
                        <input
                          type="tel"
                          required
                          value={patientPhone}
                          onChange={(e) => setPatientPhone(e.target.value)}
                          placeholder="(415) 555-0194"
                          className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                        />
                      </label>

                      <label className="block text-xs font-medium text-[#506467]">
                        Email Address
                        <input
                          type="email"
                          required
                          value={patientEmail}
                          onChange={(e) => setPatientEmail(e.target.value)}
                          placeholder="jordan@example.com"
                          className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                        />
                      </label>

                      <label className="block text-xs font-medium text-[#506467]">
                        Insurance / Plan
                        <select
                          value={insurance}
                          onChange={(e) => setInsurance(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                        >
                          {INSURANCE_PLANS.map((plan) => (
                            <option key={plan} value={plan}>
                              {plan}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-medium text-[#506467]">
                        Urgency Tier
                        <select
                          value={urgency}
                          onChange={(e) =>
                            setUrgency(e.target.value as TriageUrgency)
                          }
                          className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                        >
                          <option value="routine">Routine Consultation</option>
                          <option value="priority">
                            Priority Same-Day / Next-Day
                          </option>
                        </select>
                      </label>

                      <div className="flex items-end">
                        <label className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-xs font-medium text-[#0D1B1E]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                            Sync Wearable &amp; Lab PDF
                          </span>
                          <input
                            type="checkbox"
                            checked={syncWearable}
                            onChange={(e) => setSyncWearable(e.target.checked)}
                            className="h-4 w-4 accent-[#0B5D63]"
                          />
                        </label>
                      </div>
                    </div>

                    <label className="block text-xs font-medium text-[#506467]">
                      Clinical Notes / Reason for Visit
                      <textarea
                        rows={2}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Describe symptoms, timeline, or desired imaging orders..."
                        className="mt-1 w-full rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2.5 text-sm text-[#0D1B1E] focus:border-[#0B5D63] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-xl border border-[#B91C1C]/30 bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#B91C1C]"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#0D1B1E]/10 bg-white p-4">
                    <div>
                      <div className="text-xs text-[#506467]">
                        Transparent Visit Rate
                      </div>
                      <div className="tabular-nums text-lg font-semibold text-[#0D1B1E]">
                        ${doctor.fee}{" "}
                        <span className="text-xs font-normal text-[#506467]">
                          (Est. $25–$45 w/ PPO)
                        </span>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B5D63] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#073E42]"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Confirm &amp; Issue QR Pass
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
