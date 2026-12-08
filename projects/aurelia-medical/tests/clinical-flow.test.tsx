import { describe, expect, it, beforeEach } from "vitest";
import {
  buildInitialAppointments,
  INITIAL_DOCTORS,
  SYMPTOM_PATHS,
} from "@/lib/clinical-data";
import {
  createPassCode,
  generateQrCells,
  loadAppointments,
  loadDoctors,
  resetClinicalStore,
  saveAppointments,
  saveDoctors,
} from "@/lib/storage";

describe("Aurelia Medical Clinical Data & Store", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, val: string) => store.set(key, String(val)),
        removeItem: (key: string) => store.delete(key),
        clear: () => store.clear(),
      },
    });
  });

  it("includes an emergency red-flag protocol that never schedules as routine", () => {
    const emergency = SYMPTOM_PATHS.find((p) => p.id === "chest-red-flag");
    expect(emergency).toBeDefined();
    expect(emergency?.urgency).toBe("emergency");
    expect(emergency?.recommendedDeptId).toBe("urgent");
  });

  it("seeds doctors and appointments into localStorage and persists updates", () => {
    const docs = loadDoctors();
    expect(docs.length).toBe(INITIAL_DOCTORS.length);

    const updatedDocs = docs.map((d) =>
      d.id === docs[0].id ? { ...d, status: "In Surgery" as const } : d
    );
    saveDoctors(updatedDocs);
    expect(loadDoctors()[0].status).toBe("In Surgery");

    const seedApts = buildInitialAppointments();
    expect(loadAppointments().length).toBe(seedApts.length);

    const nextApts = [
      {
        ...seedApts[0],
        id: "apt-test-999",
        passCode: createPassCode(),
        status: "Confirmed" as const,
      },
      ...seedApts,
    ];
    saveAppointments(nextApts);
    expect(loadAppointments().length).toBe(seedApts.length + 1);

    const reset = resetClinicalStore();
    expect(reset.doctors[0].status).toBe("Available Today");
  });

  it("generates an 11x11 deterministic QR cell matrix for boarding passes", () => {
    const cellsA = generateQrCells("AUR-4082");
    const cellsB = generateQrCells("AUR-4082");
    expect(cellsA).toHaveLength(121);
    expect(cellsA).toEqual(cellsB);
  });
});
