"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Download,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Users,
} from "lucide-react";
import {
  Appointment,
  AppointmentStatus,
  DEPARTMENTS,
  DoctorStatus,
  getUpcomingDates,
  Specialist,
} from "@/lib/clinical-data";
import {
  createPassCode,
  loadAppointments,
  loadDoctors,
  resetClinicalStore,
  saveAppointments,
  saveDoctors,
  SYNC_EVENT,
} from "@/lib/storage";

const STATUS_FILTERS: ("All" | AppointmentStatus)[] = [
  "All",
  "Confirmed",
  "Checked In",
  "In Consultation",
  "Completed",
  "Cancelled",
];

const DUTY_OPTIONS: DoctorStatus[] = [
  "Available Today",
  "Telehealth Only",
  "In Surgery",
  "Off Duty",
];

export function AdminConsole() {
  const [doctors, setDoctors] = useState<Specialist[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [statusFilter, setStatusFilter] = useState<"All" | AppointmentStatus>("All");
  const [query, setQuery] = useState("");
  const [passLookup, setPassLookup] = useState("");
  const [passNotice, setPassNotice] = useState<string | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInName, setWalkInName] = useState("");
  const [walkInDoctorId, setWalkInDoctorId] = useState("");
  const [walkInReason, setWalkInReason] = useState("");

  useEffect(() => {
    const hydrate = () => {
      const docs = loadDoctors();
      setDoctors(docs);
      setWalkInDoctorId((prev) => prev || docs[0]?.id || "");
      setAppointments(loadAppointments());
    };
    hydrate();
    window.addEventListener("storage", hydrate);
    window.addEventListener(SYNC_EVENT, hydrate);
    return () => {
      window.removeEventListener("storage", hydrate);
      window.removeEventListener(SYNC_EVENT, hydrate);
    };
  }, []);

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    const next = appointments.map((a) => (a.id === id ? { ...a, status } : a));
    setAppointments(next);
    saveAppointments(next);
  };

  const updateDoctorDuty = (docId: string, status: DoctorStatus) => {
    const next = doctors.map((d) => (d.id === docId ? { ...d, status } : d));
    setDoctors(next);
    saveDoctors(next);
  };

  const handlePassCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const code = passLookup.trim().toUpperCase();
    if (!code) return;
    const match = appointments.find((a) => a.passCode.toUpperCase() === code);
    if (!match) {
      setPassNotice(`Pass ${code} was not found in today's ledger.`);
      return;
    }
    if (match.status === "Confirmed") {
      updateAppointmentStatus(match.id, "Checked In");
      setPassNotice(`${match.patientName} (${match.passCode}) checked in for ${match.suite}.`);
    } else {
      setPassNotice(`${match.patientName} (${match.passCode}) is currently ${match.status}.`);
    }
    setPassLookup("");
  };

  const handleWalkInAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === walkInDoctorId) ?? doctors[0];
    if (!doc || !walkInName.trim()) return;
    const todayIso = getUpcomingDates(1)[0].iso;
    const nowTime = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const walkInApt: Appointment = {
      id: `apt-${Date.now()}`,
      passCode: createPassCode(),
      patientName: walkInName.trim(),
      patientEmail: "walkin@aureliamed.org",
      patientPhone: "Atrium Walk-In",
      insurance: "Atrium Rapid Intake",
      doctorId: doc.id,
      doctorName: doc.name,
      departmentId: doc.departmentId,
      departmentName: doc.departmentName,
      suite: doc.suite,
      mode: "in-person",
      date: todayIso,
      time: nowTime,
      urgency: "priority",
      reason: walkInReason.trim() || "Rapid walk-in clinical intake",
      syncWearableLabs: false,
      fee: doc.fee,
      status: "Checked In",
      createdAt: new Date().toISOString(),
    };

    const next = [walkInApt, ...appointments];
    setAppointments(next);
    saveAppointments(next);
    setWalkInName("");
    setWalkInReason("");
    setWalkInOpen(false);
  };

  const handleExportCsv = () => {
    const header = [
      "PassCode",
      "Patient",
      "Doctor",
      "Department",
      "Mode",
      "Date",
      "Time",
      "Status",
      "Insurance",
    ];
    const rows = appointments.map((a) =>
      [
        a.passCode,
        a.patientName,
        a.doctorName,
        a.departmentName,
        a.mode,
        a.date,
        a.time,
        a.status,
        a.insurance,
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "aurelia-triage-queue.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    const reset = resetClinicalStore();
    setDoctors(reset.doctors);
    setAppointments(reset.appointments);
    setPassNotice(null);
  };

  const activeQueueCount = appointments.filter(
    (a) =>
      a.status === "Confirmed" ||
      a.status === "Checked In" ||
      a.status === "In Consultation"
  ).length;
  const checkedInCount = appointments.filter(
    (a) => a.status === "Checked In" || a.status === "In Consultation"
  ).length;
  const availableDoctorsCount = doctors.filter(
    (d) => d.status === "Available Today" || d.status === "Telehealth Only"
  ).length;

  const filteredQueue = appointments.filter((a) => {
    const statusOk = statusFilter === "All" || a.status === statusFilter;
    const q = query.trim().toLowerCase();
    const qOk =
      !q ||
      a.patientName.toLowerCase().includes(q) ||
      a.passCode.toLowerCase().includes(q) ||
      a.doctorName.toLowerCase().includes(q) ||
      a.departmentName.toLowerCase().includes(q);
    return statusOk && qOk;
  });

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#0D1B1E]">
      <header className="sticky top-0 z-30 border-b border-[#0D1B1E]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D1B1E]/15 px-3.5 py-1.5 text-xs font-medium text-[#0D1B1E] hover:bg-[#F6F7F5]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Patient Portal
            </Link>
            <div>
              <h1 className="font-serif text-xl font-medium tracking-tight text-[#0D1B1E] sm:text-2xl">
                Aurelia Operations &amp; Triage Desk
              </h1>
              <p className="text-xs text-[#506467]">
                Live patient intake, QR pass verification, and physician pavilion shifts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWalkInOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0B5D63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#073E42]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Walk-In Intake
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D1B1E]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0D1B1E] hover:bg-[#F6F7F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#0D1B1E]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#506467] hover:text-[#0D1B1E]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Seed
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Metrics Strip */}
        <div className="grid gap-4 border-y border-[#0D1B1E]/12 py-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-xs font-medium text-[#506467]">Active Queue</div>
            <div className="mt-1 font-serif text-3xl font-medium text-[#0D1B1E]">
              {activeQueueCount}
            </div>
          </div>
          <div className="lg:border-l lg:border-[#0D1B1E]/10 lg:pl-6">
            <div className="text-xs font-medium text-[#506467]">Checked In / Roomed</div>
            <div className="mt-1 font-serif text-3xl font-medium text-[#0B5D63]">
              {checkedInCount}
            </div>
          </div>
          <div className="lg:border-l lg:border-[#0D1B1E]/10 lg:pl-6">
            <div className="text-xs font-medium text-[#506467]">Faculty On Duty</div>
            <div className="mt-1 font-serif text-3xl font-medium text-[#0D1B1E]">
              {availableDoctorsCount} / {doctors.length}
            </div>
          </div>
          <div className="lg:border-l lg:border-[#0D1B1E]/10 lg:pl-6">
            <div className="text-xs font-medium text-[#506467]">Total Passes Issued</div>
            <div className="mt-1 font-serif text-3xl font-medium text-[#0D1B1E]">
              {appointments.length}
            </div>
          </div>
        </div>

        {/* Walk-in Rapid Intake Bar */}
        {walkInOpen && (
          <form
            onSubmit={handleWalkInAdd}
            className="mt-6 grid gap-3 rounded-2xl border border-[#0B5D63]/35 bg-white p-5 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              value={walkInName}
              onChange={(e) => setWalkInName(e.target.value)}
              placeholder="Patient full name"
              className="rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2 text-sm focus:border-[#0B5D63] focus:outline-none"
            />
            <select
              value={walkInDoctorId}
              onChange={(e) => setWalkInDoctorId(e.target.value)}
              className="rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2 text-sm focus:border-[#0B5D63] focus:outline-none"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.departmentName})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={walkInReason}
              onChange={(e) => setWalkInReason(e.target.value)}
              placeholder="Chief complaint / reason"
              className="rounded-xl border border-[#0D1B1E]/15 bg-[#F6F7F5] px-3.5 py-2 text-sm focus:border-[#0B5D63] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#0B5D63] px-4 py-2 text-sm font-semibold text-white hover:bg-[#073E42]"
            >
              Check In Immediately
            </button>
          </form>
        )}

        {/* Asymmetric Two-Column Hospital Command Layout */}
        <div className="mt-8 grid gap-8 xl:grid-cols-12">
          {/* Left 8 Cols: Pass Verification + Live Queue */}
          <section className="space-y-5 xl:col-span-8" aria-label="Patient triage queue">
            <form
              onSubmit={handlePassCheckIn}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0D1B1E]/10 bg-white p-4"
            >
              <div className="flex flex-1 items-center gap-2.5 min-w-[220px]">
                <QrCode className="h-5 w-5 shrink-0 text-[#0B5D63]" aria-hidden="true" />
                <label htmlFor="pass-checkin-input" className="sr-only">
                  Enter Boarding Pass Code
                </label>
                <input
                  id="pass-checkin-input"
                  type="text"
                  value={passLookup}
                  onChange={(e) => setPassLookup(e.target.value)}
                  placeholder="Instant Kiosk Check-In: enter pass code (e.g. AUR-4082)"
                  className="w-full bg-transparent font-mono text-xs text-[#0D1B1E] placeholder:text-[#506467] focus:outline-none sm:text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D1B1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B5D63]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Verify &amp; Check In
              </button>
            </form>

            {passNotice && (
              <p
                role="status"
                className="rounded-xl border border-[#0B5D63]/25 bg-[#E9F0EE] px-4 py-2.5 text-xs font-medium text-[#0B5D63]"
              >
                {passNotice}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === st
                        ? "bg-[#0B5D63] text-white"
                        : "border border-[#0D1B1E]/12 bg-white text-[#506467] hover:text-[#0D1B1E]"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#506467]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter queue..."
                  className="rounded-full border border-[#0D1B1E]/15 bg-white py-2 pl-9 pr-4 text-xs text-[#0D1B1E] placeholder:text-[#506467] focus:border-[#0B5D63] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#0D1B1E]/10 bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#0D1B1E]/10 bg-[#F6F7F5] text-xs font-semibold text-[#506467]">
                  <tr>
                    <th className="px-4 py-3">Pass / Time</th>
                    <th className="px-4 py-3">Patient</th>
                    <th className="px-4 py-3">Physician &amp; Pavilion</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0D1B1E]/8">
                  {filteredQueue.map((apt) => (
                    <tr key={apt.id} className="hover:bg-[#F6F7F5]/60">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono text-xs font-semibold text-[#0B5D63]">
                          {apt.passCode}
                        </div>
                        <div className="tabular-nums text-xs text-[#506467]">
                          {apt.date} · {apt.time}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-[#0D1B1E]">
                          {apt.patientName}
                        </div>
                        <div className="text-xs text-[#506467]">{apt.reason}</div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-[#0D1B1E]">
                          {apt.doctorName}
                        </div>
                        <div className="text-xs text-[#506467]">
                          {apt.departmentName} · {apt.mode}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            apt.status === "Cancelled"
                              ? "bg-[#FEF2F2] text-[#B91C1C]"
                              : apt.status === "Completed"
                              ? "bg-[#E9F0EE] text-[#506467]"
                              : "bg-[#E6F2F2] text-[#0B5D63]"
                          }`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {apt.status === "Confirmed" && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, "Checked In")}
                              className="rounded-lg bg-[#0B5D63] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#073E42]"
                            >
                              Check In
                            </button>
                          )}
                          {apt.status === "Checked In" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppointmentStatus(apt.id, "In Consultation")
                              }
                              className="rounded-lg bg-[#0D1B1E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0B5D63]"
                            >
                              Room
                            </button>
                          )}
                          {(apt.status === "Checked In" ||
                            apt.status === "In Consultation") && (
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, "Completed")}
                              className="rounded-lg border border-[#0D1B1E]/15 bg-white px-2.5 py-1 text-xs font-medium text-[#0D1B1E]"
                            >
                              Complete
                            </button>
                          )}
                          {apt.status !== "Cancelled" &&
                            apt.status !== "Completed" && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateAppointmentStatus(apt.id, "Cancelled")
                                }
                                className="rounded-lg border border-[#B91C1C]/25 bg-white px-2.5 py-1 text-xs font-medium text-[#B91C1C]"
                              >
                                Cancel
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right 4 Cols: Pavilion Occupancy & Physician Roster */}
          <aside className="space-y-6 xl:col-span-4" aria-label="Pavilion capacity and faculty duty roster">
            <div className="rounded-2xl border border-[#0D1B1E]/10 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0D1B1E]">
                <Activity className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                <span>Pavilion Occupancy</span>
              </div>
              <div className="mt-4 space-y-3.5">
                {DEPARTMENTS.slice(0, 4).map((dept) => {
                  const count = appointments.filter(
                    (a) => a.departmentId === dept.id && a.status !== "Cancelled"
                  ).length;
                  const pct = Math.min(100, count * 25 + 15);
                  return (
                    <div key={dept.id} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#0D1B1E]">
                          {dept.shortName}
                        </span>
                        <span className="font-mono tabular-nums text-[#506467]">
                          {count} active · {dept.avgWaitMin}m
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#E9F0EE]">
                        <div
                          className="h-full rounded-full bg-[#0B5D63] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#0D1B1E]/10 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0D1B1E]">
                <Users className="h-4 w-4 text-[#0B5D63]" aria-hidden="true" />
                <span>Physician Duty Roster</span>
              </div>
              <div className="mt-4 divide-y divide-[#0D1B1E]/8">
                {doctors.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={doc.portrait}
                        alt={doc.name}
                        className="h-10 w-10 shrink-0 rounded-lg bg-[#E9F0EE] object-cover object-top"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#0D1B1E]">
                          {doc.name}
                        </div>
                        <div className="truncate text-xs text-[#506467]">
                          {doc.suite}
                        </div>
                      </div>
                    </div>

                    <label className="shrink-0">
                      <span className="sr-only">Live duty status for {doc.name}</span>
                      <select
                        value={doc.status}
                        onChange={(e) =>
                          updateDoctorDuty(doc.id, e.target.value as DoctorStatus)
                        }
                        className="rounded-lg border border-[#0D1B1E]/15 bg-[#F6F7F5] px-2.5 py-1.5 text-xs font-semibold text-[#0D1B1E] focus:border-[#0B5D63] focus:outline-none"
                      >
                        {DUTY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
