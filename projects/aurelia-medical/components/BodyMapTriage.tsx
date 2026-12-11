"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  PhoneCall,
  Stethoscope,
  Video,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DEPARTMENTS,
  SYMPTOM_PATHS,
  TriagePath,
  VisitMode,
} from "@/lib/clinical-data";

interface BodyMapTriageProps {
  selectedTriageId: string;
  onSelectTriage: (triage: TriagePath) => void;
  onRouteToDepartment: (deptId: string, preferredMode: VisitMode) => void;
}

const REGION_NODES: {
  triageId: string;
  cx: number;
  cy: number;
  short: string;
}[] = [
  { triageId: "migraine-nerve", cx: 110, cy: 48, short: "Neuro" },
  { triageId: "chest-red-flag", cx: 92, cy: 112, short: "Acute" },
  { triageId: "palpitations", cx: 122, cy: 114, short: "Cardio" },
  { triageId: "preventive-scan", cx: 110, cy: 152, short: "3T Scan" },
  { triageId: "skin-eval", cx: 64, cy: 146, short: "Derm" },
  { triageId: "pediatric-acute", cx: 156, cy: 146, short: "Peds" },
  { triageId: "sports-joint", cx: 88, cy: 232, short: "Ortho" },
];

export function BodyMapTriage({
  selectedTriageId,
  onSelectTriage,
  onRouteToDepartment,
}: BodyMapTriageProps) {
  const activePath =
    SYMPTOM_PATHS.find((p) => p.id === selectedTriageId) ?? SYMPTOM_PATHS[1];
  const activeDept =
    DEPARTMENTS.find((d) => d.id === activePath.recommendedDeptId) ??
    DEPARTMENTS[0];
  const isEmergency = activePath.urgency === "emergency";

  return (
    <section
      id="care-map"
      className="no-print mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#0D1B1E]/10 pb-8 md:flex-row md:items-end">
        <div>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-[#0D1B1E] [text-wrap:balance] sm:text-4xl">
            Clinical Symptom &amp; Pavilion Triage
          </h2>
          <p className="mt-2.5 max-w-[62ch] text-base text-[#506467]">
            Select an anatomical focus or primary concern below to match the
            right department, preparation guidance, and real-time consultation
            format.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium text-[#506467]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 border border-[#0D1B1E]/10">
            <span className="h-2 w-2 rounded-full bg-[#0B5D63]" aria-hidden="true" />
            Outpatient / Priority
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 border border-[#0D1B1E]/10">
            <span className="h-2 w-2 rounded-full bg-[#B91C1C]" aria-hidden="true" />
            Emergency Protocol
          </span>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Left Interactive Anatomical & Symptom List */}
        <div className="grid gap-8 border-t border-[#0D1B1E]/10 pt-6 lg:col-span-7 md:grid-cols-12">
          <div className="flex flex-col items-center justify-center md:col-span-5">
            <svg
              viewBox="0 0 220 310"
              className="w-full max-w-[210px]"
              role="img"
              aria-label="Interactive anatomical focus selector"
            >
              {/* Architectural clean body contour */}
              <g fill="#DDE7E5" stroke="#0B5D63" strokeOpacity="0.22" strokeWidth="1.5">
                <circle cx="110" cy="48" r="22" />
                <path d="M98 71h24l8 16c18 6 28 20 30 42l6 56c1 7-4 13-11 13s-12-5-13-12l-5-46v56l6 88c0 8-6 14-14 14s-14-6-14-14l-5-64-5 64c0 8-6 14-14 14s-14-6-14-14l6-88v-56l-5 46c-1 7-6 12-13 12s-12-6-11-13l6-56c2-22 12-36 30-42l8-16z" />
              </g>

              {REGION_NODES.map((node) => {
                const selected = node.triageId === activePath.id;
                const redFlag = node.triageId === "chest-red-flag";
                const nodeColor = redFlag ? "#B91C1C" : "#0B5D63";
                return (
                  <g
                    key={node.triageId}
                    className="cursor-pointer"
                    onClick={() => {
                      const match = SYMPTOM_PATHS.find(
                        (s) => s.id === node.triageId
                      );
                      if (match) onSelectTriage(match);
                    }}
                  >
                    {selected && (
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r="16"
                        fill={nodeColor}
                        fillOpacity="0.16"
                      />
                    )}
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={selected ? 9 : 7}
                      fill={selected ? nodeColor : "#FFFFFF"}
                      stroke={nodeColor}
                      strokeWidth="2.2"
                    />
                    <text
                      x={node.cx}
                      y={node.cy + (node.cy < 60 ? -15 : 22)}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={selected ? "700" : "500"}
                      fill={selected ? nodeColor : "#506467"}
                    >
                      {node.short}
                    </text>
                  </g>
                );
              })}
            </svg>
            <p className="mt-2 text-center text-xs text-[#506467]">
              Tap any clinical node or pick a concern
            </p>
          </div>

          <div className="flex flex-col gap-2 md:col-span-7">
            <span className="mb-1 text-xs font-medium text-[#506467]">
              Primary clinical concern
            </span>
            {SYMPTOM_PATHS.map((path) => {
              const selected = path.id === activePath.id;
              const emergency = path.urgency === "emergency";
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => onSelectTriage(path)}
                  aria-pressed={selected}
                  className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5D63] ${
                    selected
                      ? emergency
                        ? "border-[#B91C1C] bg-[#FEF2F2] text-[#0D1B1E]"
                        : "border-[#0B5D63] bg-[#E9F0EE]/80 text-[#0D1B1E]"
                      : "border-[#0D1B1E]/10 bg-white text-[#0D1B1E] hover:border-[#0B5D63]/40 hover:bg-[#F6F7F5]"
                  }`}
                >
                  <div>
                    <div className="text-sm font-medium leading-snug">
                      {path.label}
                    </div>
                    <div className="mt-0.5 text-xs text-[#506467]">
                      {path.description}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      emergency
                        ? "bg-[#B91C1C] text-white"
                        : path.urgency === "priority"
                        ? "bg-[#0B5D63] text-white"
                        : "bg-[#E9F0EE] text-[#0B5D63]"
                    }`}
                  >
                    {path.urgency}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Clinical Routing Recommendation */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePath.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className={`flex h-full flex-col justify-between rounded-[24px] border p-6 sm:p-7 ${
                isEmergency
                  ? "border-[#B91C1C]/35 bg-[#FEF2F2]"
                  : "border-[#0D1B1E]/10 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isEmergency
                        ? "bg-[#B91C1C] text-white"
                        : "bg-[#E9F0EE] text-[#0B5D63]"
                    }`}
                  >
                    {isEmergency ? (
                      <>
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Immediate ER Escalation
                      </>
                    ) : (
                      <>
                        <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                        Matched Pavilion Pathway
                      </>
                    )}
                  </span>
                  <span className="tabular-nums flex items-center gap-1 text-xs font-medium text-[#506467]">
                    <Clock className="h-3.5 w-3.5 text-[#0B5D63]" aria-hidden="true" />
                    Avg wait {activeDept.avgWaitMin} min
                  </span>
                </div>

                <h3 className="mt-4 text-2xl font-semibold tracking-tight text-[#0D1B1E]">
                  {isEmergency ? "Emergency Gate A Protocol" : activeDept.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#0B5D63]">
                  {activeDept.wing}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#506467]">
                  {activePath.clinicalNote}
                </p>

                <div className="mt-5 border-t border-[#0D1B1E]/10 pt-4">
                  <div className="text-xs font-semibold text-[#0D1B1E]">
                    Pre-Visit Preparation Checklist
                  </div>
                  <ul className="mt-2.5 space-y-2">
                    {activePath.prepChecklist.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-[#0D1B1E]/85"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isEmergency ? "text-[#B91C1C]" : "text-[#0B5D63]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {!isEmergency && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activeDept.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-lg border border-[#0D1B1E]/10 bg-white px-2.5 py-1 text-xs font-medium text-[#506467]"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-5 border-t border-[#0D1B1E]/10">
                {isEmergency ? (
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href="tel:911"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#991B1B]"
                    >
                      <PhoneCall className="h-4 w-4" aria-hidden="true" />
                      Call 911 Now
                    </a>
                    <button
                      type="button"
                      onClick={() => onRouteToDepartment("urgent", "in-person")}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#0D1B1E]/20 bg-white px-4 py-3 text-sm font-semibold text-[#0D1B1E] hover:bg-[#F6F7F5]"
                    >
                      Check Gate A Bay Status
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onRouteToDepartment(
                        activeDept.id,
                        activePath.recommendedMode
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D1B1E] px-5 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#0B5D63]"
                  >
                    {activePath.recommendedMode === "telehealth" ? (
                      <Video className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      View {activeDept.shortName} Specialists (
                      {activePath.recommendedMode === "telehealth"
                        ? "Telehealth Ready"
                        : "In-Person"}
                      )
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
