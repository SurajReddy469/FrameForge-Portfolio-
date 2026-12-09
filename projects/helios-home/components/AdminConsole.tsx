"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, RotateCcw, Search, Users, Wrench } from "lucide-react";
import { CrewEngineer, SiteSurveyBooking, SurveyStatus } from "@/lib/energy-data";
import {
  HELIOS_SYNC_EVENT,
  loadCrews,
  loadSurveys,
  resetHeliosOps,
  saveCrews,
  saveSurveys,
} from "@/lib/storage";

const STATUS_FILTERS: ("All" | SurveyStatus)[] = [
  "All",
  "Requested",
  "Drone Scheduled",
  "Engineering Permit",
  "Ready to Install",
  "Cancelled",
];

const CREW_STATUSES: CrewEngineer["status"][] = [
  "Available Today",
  "On Roof Survey",
  "Permit Desk",
];

export function AdminConsole() {
  const [surveys, setSurveys] = useState<SiteSurveyBooking[]>([]);
  const [crews, setCrews] = useState<CrewEngineer[]>([]);
  const [tab, setTab] = useState<"surveys" | "crews">("surveys");
  const [filter, setFilter] = useState<"All" | SurveyStatus>("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const sync = () => {
      setSurveys(loadSurveys());
      setCrews(loadCrews());
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(HELIOS_SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(HELIOS_SYNC_EVENT, sync);
    };
  }, []);

  const updateSurveyStatus = (id: string, status: SurveyStatus) => {
    const next = surveys.map((s) => (s.id === id ? { ...s, status } : s));
    setSurveys(next);
    saveSurveys(next);
  };

  const updateCrewStatus = (id: string, status: CrewEngineer["status"]) => {
    const next = crews.map((c) => (c.id === id ? { ...c, status } : c));
    setCrews(next);
    saveCrews(next);
  };

  const exportCsv = () => {
    const header = ["Reference", "Homeowner", "Address", "System", "NetEstimate", "SurveySlot", "Status"];
    const rows = surveys.map((s) =>
      [
        s.reference,
        s.homeownerName,
        `${s.address} ${s.zip}`,
        `${s.arrayKw}kW / ${s.batteryCount} Bat`,
        `$${s.netEstimate}`,
        `${s.surveyDate} ${s.surveyWindow}`,
        s.status,
      ]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "helios-site-surveys.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = surveys.filter((s) => {
    const statusOk = filter === "All" || s.status === filter;
    const q = query.trim().toLowerCase();
    const qOk =
      !q ||
      s.homeownerName.toLowerCase().includes(q) ||
      s.reference.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q);
    return statusOk && qOk;
  });

  const activePipelineValue = surveys
    .filter((s) => s.status !== "Cancelled")
    .reduce((sum, s) => sum + s.netEstimate, 0);
  const totalMwKw = surveys
    .filter((s) => s.status !== "Cancelled")
    .reduce((sum, s) => sum + s.arrayKw, 0);

  return (
    <div className="min-h-screen bg-[#F7F7F4] text-[#111917]">
      <header className="sticky top-0 z-30 border-b border-[#111917]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111917]/15 px-3 py-1.5 text-xs font-medium hover:bg-[#F7F7F4]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Homeowner View
            </Link>
            <div>
              <h1 className="font-display text-base font-semibold sm:text-lg">
                Helios Engineering &amp; Survey Dispatch
              </h1>
              <p className="text-xs text-[#4B5955]">
                Synced live with homeowner system configurator
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111917]/15 bg-white px-3.5 py-2 text-xs font-medium hover:bg-[#F7F7F4]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                const reset = resetHeliosOps();
                setSurveys(reset.surveys);
                setCrews(reset.crews);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111917]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#4B5955] hover:text-[#111917]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Seed
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#111917]/10 bg-white p-5">
            <div className="text-xs font-medium text-[#4B5955]">
              Active Surveys
            </div>
            <div className="mt-2 tabular-nums font-display text-3xl font-semibold">
              {surveys.filter((s) => s.status !== "Cancelled").length}
            </div>
          </div>
          <div className="rounded-2xl border border-[#111917]/10 bg-white p-5">
            <div className="text-xs font-medium text-[#4B5955]">
              Pipeline Net Value
            </div>
            <div className="mt-2 tabular-nums font-display text-3xl font-semibold text-[#15803D]">
              ${activePipelineValue.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl border border-[#111917]/10 bg-white p-5">
            <div className="text-xs font-medium text-[#4B5955]">
              Queued Solar Capacity
            </div>
            <div className="mt-2 tabular-nums font-display text-3xl font-semibold">
              {totalMwKw.toFixed(1)} kW
            </div>
          </div>
          <div className="rounded-2xl border border-[#111917]/10 bg-white p-5">
            <div className="text-xs font-medium text-[#4B5955]">
              Field Engineers Available
            </div>
            <div className="mt-2 tabular-nums font-display text-3xl font-semibold">
              {crews.filter((c) => c.status === "Available Today").length} / {crews.length}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-[#111917]/12 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("surveys")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                tab === "surveys" ? "bg-[#111917] text-white" : "text-[#4B5955]"
              }`}
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Site Surveys ({surveys.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("crews")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                tab === "crews" ? "bg-[#111917] text-white" : "text-[#4B5955]"
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Engineering Crews ({crews.length})
            </button>
          </div>

          {tab === "surveys" && (
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#4B5955]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reference, homeowner, address..."
                className="rounded-full border border-[#111917]/15 bg-white py-2 pl-9 pr-4 text-xs text-[#111917] placeholder:text-[#4B5955] focus:border-[#15803D] focus:outline-none"
              />
            </div>
          )}
        </div>

        {tab === "surveys" ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    filter === st
                      ? "bg-[#15803D] text-white"
                      : "border border-[#111917]/12 bg-white text-[#4B5955]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#111917]/10 bg-white p-3 sm:p-4">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#111917]/10 bg-[#F7F7F4] text-xs font-semibold text-[#4B5955]">
                  <tr>
                    <th className="px-4 py-3">Ref / Slot</th>
                    <th className="px-4 py-3">Homeowner &amp; Roof</th>
                    <th className="px-4 py-3">System Spec</th>
                    <th className="px-4 py-3">Net Est.</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Dispatch Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111917]/8">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-[#F7F7F4]/60">
                      <td className="px-4 py-3.5 align-top">
                        <div className="tabular-nums font-mono text-xs font-semibold text-[#15803D]">
                          {s.reference}
                        </div>
                        <div className="tabular-nums text-xs text-[#4B5955]">
                          {s.surveyDate} · {s.surveyWindow}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-[#111917]">
                          {s.homeownerName}
                        </div>
                        <div className="text-xs text-[#4B5955]">
                          {s.address}, {s.zip} · {s.roofType}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-[#111917]">
                        {s.arrayKw} kW Solar · {(s.batteryCount * 13.5).toFixed(1)} kWh
                        {s.includeEvCharger ? " + EV Charger" : ""}
                      </td>
                      <td className="px-4 py-3.5 align-top tabular-nums font-semibold">
                        ${s.netEstimate.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            s.status === "Cancelled"
                              ? "bg-[#FEF2F2] text-[#B91C1C]"
                              : "bg-[#ECFDF5] text-[#15803D]"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {s.status === "Requested" && (
                            <button
                              type="button"
                              onClick={() => updateSurveyStatus(s.id, "Drone Scheduled")}
                              className="rounded-lg bg-[#111917] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#15803D]"
                            >
                              Schedule Drone
                            </button>
                          )}
                          {s.status === "Drone Scheduled" && (
                            <button
                              type="button"
                              onClick={() => updateSurveyStatus(s.id, "Engineering Permit")}
                              className="rounded-lg bg-[#15803D] px-2.5 py-1 text-xs font-semibold text-white"
                            >
                              Send to Permit
                            </button>
                          )}
                          {s.status === "Engineering Permit" && (
                            <button
                              type="button"
                              onClick={() => updateSurveyStatus(s.id, "Ready to Install")}
                              className="rounded-lg border border-[#111917]/20 bg-white px-2.5 py-1 text-xs font-semibold text-[#111917]"
                            >
                              Approve Install
                            </button>
                          )}
                          {s.status !== "Cancelled" && s.status !== "Ready to Install" && (
                            <button
                              type="button"
                              onClick={() => updateSurveyStatus(s.id, "Cancelled")}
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
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {crews.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#111917]/10 bg-white p-5"
              >
                <div>
                  <div className="font-semibold text-[#111917]">{c.name}</div>
                  <div className="text-xs text-[#4B5955]">
                    {c.specialty} · {c.region}
                  </div>
                </div>
                <select
                  aria-label={`Duty status for ${c.name}`}
                  value={c.status}
                  onChange={(e) =>
                    updateCrewStatus(c.id, e.target.value as CrewEngineer["status"])
                  }
                  className="rounded-xl border border-[#111917]/15 bg-[#F7F7F4] px-3 py-2 text-xs font-semibold text-[#111917]"
                >
                  {CREW_STATUSES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
