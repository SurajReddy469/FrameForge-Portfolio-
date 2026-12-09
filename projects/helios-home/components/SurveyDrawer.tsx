"use client";

import React, { useEffect, useState } from "react";
import { Calendar, CheckCircle2, MapPin, X, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { calculateSolarPlan, SiteSurveyBooking } from "@/lib/energy-data";
import { createSurveyRef } from "@/lib/storage";

interface SurveyDrawerProps {
  open: boolean;
  mode: "book" | "portal";
  monthlyBill: number;
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
  surveys: SiteSurveyBooking[];
  onClose: () => void;
  onCreateSurvey: (survey: SiteSurveyBooking) => void;
  onCancelSurvey: (id: string) => void;
  onSwitchMode: (mode: "book" | "portal") => void;
}

const WINDOWS = ["09:00 – 10:30 AM", "11:30 – 01:00 PM", "02:30 – 04:00 PM"];
const ROOF_TYPES = [
  "Standing Seam Metal",
  "Architectural Asphalt Shingle",
  "Concrete / Clay Tile",
  "Flat / Low-Slope Membrane",
];

export function SurveyDrawer({
  open,
  mode,
  monthlyBill,
  arrayKw,
  batteryCount,
  includeEvCharger,
  surveys,
  onClose,
  onCreateSurvey,
  onCancelSurvey,
  onSwitchMode,
}: SurveyDrawerProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [zip, setZip] = useState("94114");
  const [roofType, setRoofType] = useState(ROOF_TYPES[0]);
  const [surveyDate, setSurveyDate] = useState(
    new Date(Date.now() + 86400_000).toISOString().slice(0, 10)
  );
  const [surveyWindow, setSurveyWindow] = useState(WINDOWS[0]);
  const [confirmed, setConfirmed] = useState<SiteSurveyBooking | null>(null);

  const plan = calculateSolarPlan({
    monthlyBill,
    arrayKw,
    batteryCount,
    includeEvCharger,
  });

  useEffect(() => {
    if (!open) return;
    setConfirmed(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !address.trim()) return;
    const booking: SiteSurveyBooking = {
      id: `srv-${Date.now()}`,
      reference: createSurveyRef(),
      homeownerName: name.trim(),
      email: email.trim(),
      phone: phone.trim() || "(415) 555-0148",
      address: address.trim(),
      zip: zip.trim() || "94114",
      monthlyBill,
      arrayKw,
      batteryCount,
      includeEvCharger,
      netEstimate: plan.netCost,
      estimatedAnnualSavings: plan.annualSavings,
      surveyDate,
      surveyWindow,
      roofType,
      status: "Requested",
      createdAt: new Date().toISOString(),
    };
    onCreateSurvey(booking);
    setConfirmed(booking);
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex justify-end bg-[#111917]/55 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="survey-drawer-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full max-w-xl overflow-y-auto bg-[#F7F7F4] shadow-2xl"
        >
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-[#111917]/10 bg-white px-6 py-4">
            <div>
              <h2
                id="survey-drawer-title"
                className="font-display text-lg font-semibold text-[#111917]"
              >
                {mode === "portal"
                  ? "My Site Surveys & Proposals"
                  : "Schedule LiDAR Roof Survey"}
              </h2>
              <p className="text-xs text-[#4B5955]">
                Synced live with Helios Installer Operations
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111917]/15 text-[#111917] hover:bg-[#F7F7F4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6">
            {mode === "portal" ? (
              <div className="space-y-4">
                {surveys.length === 0 ? (
                  <div className="rounded-2xl border border-[#111917]/10 bg-white p-8 text-center">
                    <p className="text-sm font-semibold text-[#111917]">
                      No scheduled roof surveys yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSwitchMode("book")}
                      className="mt-4 rounded-full bg-[#111917] px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      Book Free LiDAR Survey
                    </button>
                  </div>
                ) : (
                  surveys.map((s) => (
                    <article
                      key={s.id}
                      className="rounded-2xl border border-[#111917]/12 bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="tabular-nums font-mono text-xs font-semibold text-[#15803D]">
                          {s.reference}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            s.status === "Cancelled"
                              ? "bg-[#FEF2F2] text-[#B91C1C]"
                              : "bg-[#ECFDF5] text-[#15803D]"
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-semibold text-[#111917]">
                          {s.homeownerName} — {s.arrayKw} kW +{" "}
                          {(s.batteryCount * 13.5).toFixed(1)} kWh Storage
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#4B5955]">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {s.address}, {s.zip} · {s.roofType}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#111917]/10 pt-3 text-xs">
                        <span className="tabular-nums font-medium text-[#111917]">
                          <Calendar className="mr-1 inline h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                          {s.surveyDate} · {s.surveyWindow}
                        </span>
                        <span className="tabular-nums font-semibold text-[#15803D]">
                          Net Est. ${s.netEstimate.toLocaleString()}
                        </span>
                      </div>

                      {s.status !== "Cancelled" && (
                        <div className="pt-1 text-right">
                          <button
                            type="button"
                            onClick={() => onCancelSurvey(s.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Cancel Survey
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            ) : confirmed ? (
              <div className="rounded-[24px] border border-[#111917]/12 bg-white p-6 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Survey Dispatched to Engineer
                </span>
                <h3 className="font-display text-2xl font-semibold text-[#111917]">
                  Confirmed for {confirmed.homeownerName}
                </h3>
                <p className="font-mono text-sm font-semibold text-[#15803D]">
                  Reference: {confirmed.reference}
                </p>

                <dl className="grid grid-cols-2 gap-3 border-t border-[#111917]/10 pt-4 text-xs">
                  <div>
                    <dt className="text-[#4B5955]">Property</dt>
                    <dd className="font-semibold text-[#111917]">
                      {confirmed.address}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5955]">Survey Slot</dt>
                    <dd className="tabular-nums font-semibold text-[#111917]">
                      {confirmed.surveyDate} · {confirmed.surveyWindow}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5955]">Configured Spec</dt>
                    <dd className="font-semibold text-[#111917]">
                      {confirmed.arrayKw} kW ·{" "}
                      {(confirmed.batteryCount * 13.5).toFixed(1)} kWh
                      {confirmed.includeEvCharger ? " + EV Charger" : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4B5955]">Net After 30% Credit</dt>
                    <dd className="tabular-nums font-semibold text-[#15803D]">
                      ${confirmed.netEstimate.toLocaleString()}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => onSwitchMode("portal")}
                  className="w-full rounded-full bg-[#111917] py-3 text-sm font-semibold text-white hover:bg-[#15803D]"
                >
                  View in My Surveys
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="rounded-2xl border border-[#111917]/10 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#111917]">
                    <span>
                      Locked System: {arrayKw} kW Solar ·{" "}
                      {(batteryCount * 13.5).toFixed(1)} kWh Battery
                      {includeEvCharger ? " · EV Pulse" : ""}
                    </span>
                    <span className="tabular-nums text-[#15803D]">
                      ${plan.netCost.toLocaleString()} net
                    </span>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#111917]/10 bg-white p-5">
                  <label className="block text-xs font-medium text-[#4B5955]">
                    Homeowner Name
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Morgan Ellis"
                      className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] placeholder:text-[#4B5955] focus:border-[#15803D] focus:bg-white focus:outline-none"
                    />
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-medium text-[#4B5955]">
                      Email
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="morgan@example.com"
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] placeholder:text-[#4B5955] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#4B5955]">
                      Mobile Phone
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(415) 555-0148"
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] placeholder:text-[#4B5955] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block text-xs font-medium text-[#4B5955] sm:col-span-2">
                      Installation Street Address
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="240 Hillside Ave"
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] placeholder:text-[#4B5955] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs font-medium text-[#4B5955]">
                      ZIP Code
                      <input
                        type="text"
                        required
                        value={zip}
                        onChange={(e) => setZip(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-medium text-[#4B5955]">
                      Roof Material
                      <select
                        value={roofType}
                        onChange={(e) => setRoofType(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      >
                        {ROOF_TYPES.map((rt) => (
                          <option key={rt} value={rt}>
                            {rt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block text-xs font-medium text-[#4B5955]">
                      Preferred Date
                      <input
                        type="date"
                        value={surveyDate}
                        onChange={(e) => setSurveyDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3.5 py-2.5 text-sm text-[#111917] focus:border-[#15803D] focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-[#4B5955]">
                      Arrival Window
                    </span>
                    <div className="mt-2 grid gap-2 sm:grid-cols-3">
                      {WINDOWS.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setSurveyWindow(w)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                            surveyWindow === w
                              ? "border-[#111917] bg-[#111917] text-white"
                              : "border-[#111917]/15 bg-[#F7F7F4] text-[#111917]"
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#15803D] py-3.5 text-sm font-semibold text-white hover:bg-[#111917]"
                >
                  Confirm Zero-Cost Roof Survey
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
