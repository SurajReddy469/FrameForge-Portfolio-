import { beforeEach, describe, expect, it } from "vitest";
import {
  buildInitialSurveys,
  calculateSolarPlan,
  computeHourlyTelemetry,
  ENERGY_SCENARIOS,
  formatHourLabel,
} from "@/lib/energy-data";
import {
  createSurveyRef,
  loadCrews,
  loadSurveys,
  resetHeliosOps,
  saveSurveys,
} from "@/lib/storage";

describe("Helios Home Energy Engine & Ops Store", () => {
  beforeEach(() => {
    const map = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (k: string) => map.get(k) ?? null,
        setItem: (k: string, v: string) => map.set(k, String(v)),
        removeItem: (k: string) => map.delete(k),
        clear: () => map.clear(),
      },
    });
  });

  it("computes 30% Federal ITC credit and 25-year payoff milestones accurately", () => {
    const plan = calculateSolarPlan({
      monthlyBill: 350,
      arrayKw: 9.6,
      batteryCount: 2,
      includeEvCharger: true,
    });
    expect(plan.taxCredit30).toBe(Math.round(plan.grossCost * 0.3));
    expect(plan.netCost).toBe(plan.grossCost - plan.taxCredit30);
    expect(plan.backupHours).toBe(32);
    expect(plan.cumulativeSeries).toHaveLength(6);
  });

  it("provides outage islanding mode with offline grid isolation", () => {
    const outage = ENERGY_SCENARIOS.find((s) => s.id === "outage");
    expect(outage).toBeDefined();
    expect(outage?.gridOnline).toBe(false);
    expect(outage?.batteryKw).toBeLessThan(0);
  });

  it("computes dynamic hourly microgrid flows and blackout islanding", () => {
    expect(formatHourLabel(13)).toBe("01:00 PM");
    const noon = computeHourlyTelemetry({
      hour: 13,
      outageActive: false,
      arrayKw: 9.6,
      batteryCount: 2,
      includeEvCharger: true,
    });
    expect(noon.solarKw).toBeGreaterThan(7);
    expect(noon.evKw).toBeGreaterThan(0);

    const outageNight = computeHourlyTelemetry({
      hour: 21,
      outageActive: true,
      arrayKw: 9.6,
      batteryCount: 2,
      includeEvCharger: true,
    });
    expect(outageNight.gridOnline).toBe(false);
    expect(outageNight.batteryKw).toBeLessThan(0);
    expect(outageNight.evKw).toBe(0);
  });

  it("persists scheduled surveys and crews in localStorage", () => {
    const initial = loadSurveys();
    expect(initial.length).toBe(buildInitialSurveys().length);
    const created = {
      ...initial[0],
      id: "srv-test-1",
      reference: createSurveyRef(),
      status: "Requested" as const,
    };
    saveSurveys([created, ...initial]);
    expect(loadSurveys()).toHaveLength(initial.length + 1);
    expect(loadCrews().length).toBeGreaterThan(0);
    expect(resetHeliosOps().surveys.length).toBe(initial.length);
  });
});
