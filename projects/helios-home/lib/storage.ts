import {
  buildInitialSurveys,
  CrewEngineer,
  INITIAL_CREWS,
  SiteSurveyBooking,
} from "./energy-data";

const SURVEYS_KEY = "helios_v1_surveys";
const CREWS_KEY = "helios_v1_crews";
export const HELIOS_SYNC_EVENT = "helios:ops-sync";

export function loadSurveys(): SiteSurveyBooking[] {
  if (typeof window === "undefined") return buildInitialSurveys();
  try {
    const raw = window.localStorage.getItem(SURVEYS_KEY);
    if (!raw) {
      const seed = buildInitialSurveys();
      window.localStorage.setItem(SURVEYS_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as SiteSurveyBooking[];
    return Array.isArray(parsed) ? parsed : buildInitialSurveys();
  } catch {
    return buildInitialSurveys();
  }
}

export function saveSurveys(surveys: SiteSurveyBooking[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SURVEYS_KEY, JSON.stringify(surveys));
  window.dispatchEvent(new CustomEvent(HELIOS_SYNC_EVENT));
}

export function loadCrews(): CrewEngineer[] {
  if (typeof window === "undefined") return INITIAL_CREWS;
  try {
    const raw = window.localStorage.getItem(CREWS_KEY);
    if (!raw) {
      window.localStorage.setItem(CREWS_KEY, JSON.stringify(INITIAL_CREWS));
      return INITIAL_CREWS;
    }
    const parsed = JSON.parse(raw) as CrewEngineer[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CREWS;
  } catch {
    return INITIAL_CREWS;
  }
}

export function saveCrews(crews: CrewEngineer[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CREWS_KEY, JSON.stringify(crews));
  window.dispatchEvent(new CustomEvent(HELIOS_SYNC_EVENT));
}

export function resetHeliosOps(): {
  surveys: SiteSurveyBooking[];
  crews: CrewEngineer[];
} {
  const seed = buildInitialSurveys();
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SURVEYS_KEY, JSON.stringify(seed));
    window.localStorage.setItem(CREWS_KEY, JSON.stringify(INITIAL_CREWS));
    window.dispatchEvent(new CustomEvent(HELIOS_SYNC_EVENT));
  }
  return { surveys: seed, crews: INITIAL_CREWS };
}

export function createSurveyRef(): string {
  return `HLS-${Math.floor(1000 + Math.random() * 9000)}`;
}
