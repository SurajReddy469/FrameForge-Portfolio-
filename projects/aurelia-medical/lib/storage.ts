import {
  Appointment,
  buildInitialAppointments,
  INITIAL_DOCTORS,
  Specialist,
} from "./clinical-data";

const DOCTORS_KEY = "aurelia_v2_doctors";
const APPOINTMENTS_KEY = "aurelia_v2_appointments";
export const SYNC_EVENT = "aurelia:data-sync";

export function loadDoctors(): Specialist[] {
  if (typeof window === "undefined") return INITIAL_DOCTORS;
  try {
    const raw = window.localStorage.getItem(DOCTORS_KEY);
    if (!raw) {
      window.localStorage.setItem(DOCTORS_KEY, JSON.stringify(INITIAL_DOCTORS));
      return INITIAL_DOCTORS;
    }
    const parsed = JSON.parse(raw) as Specialist[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DOCTORS;
  } catch {
    return INITIAL_DOCTORS;
  }
}

export function saveDoctors(doctors: Specialist[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DOCTORS_KEY, JSON.stringify(doctors));
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export function loadAppointments(): Appointment[] {
  if (typeof window === "undefined") return buildInitialAppointments();
  try {
    const raw = window.localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) {
      const seed = buildInitialAppointments();
      window.localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Appointment[];
    return Array.isArray(parsed) ? parsed : buildInitialAppointments();
  } catch {
    return buildInitialAppointments();
  }
}

export function saveAppointments(appointments: Appointment[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
}

export function resetClinicalStore(): {
  doctors: Specialist[];
  appointments: Appointment[];
} {
  const seed = buildInitialAppointments();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(DOCTORS_KEY, JSON.stringify(INITIAL_DOCTORS));
    window.localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(seed));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }
  return { doctors: INITIAL_DOCTORS, appointments: seed };
}

export function createPassCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `AUR-${num}`;
}

export function generateQrCells(code: string): boolean[] {
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 11;
  const cells: boolean[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const topLeft = r < 3 && c < 3;
      const topRight = r < 3 && c >= size - 3;
      const bottomLeft = r >= size - 3 && c < 3;
      if (topLeft || topRight || bottomLeft) {
        const lr = r >= size - 3 ? r - (size - 3) : r;
        const lc = c >= size - 3 ? c - (size - 3) : c;
        cells.push(!(lr === 1 && lc === 1));
      } else {
        hash ^= (r * 31 + c * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        cells.push((hash >>> 28) % 2 === 0);
      }
    }
  }
  return cells;
}
