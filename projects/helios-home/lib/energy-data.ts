export type EnergyScenarioId = "morning" | "noon" | "evening" | "outage";

export interface EnergyScenario {
  id: EnergyScenarioId;
  timeLabel: string;
  title: string;
  headline: string;
  solarKw: number;
  homeKw: number;
  batteryKw: number; // positive = charging, negative = discharging
  evKw: number;
  gridKw: number; // positive = importing, negative = exporting
  batterySoc: number;
  gridOnline: boolean;
  selfPoweredPct: number;
  summary: string;
}

export interface HardwareSpec {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  alt: string;
  specs: { label: string; value: string }[];
  description: string;
}

export type SurveyStatus =
  | "Requested"
  | "Drone Scheduled"
  | "Engineering Permit"
  | "Ready to Install"
  | "Cancelled";

export interface SiteSurveyBooking {
  id: string;
  reference: string;
  homeownerName: string;
  email: string;
  phone: string;
  address: string;
  zip: string;
  monthlyBill: number;
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
  netEstimate: number;
  estimatedAnnualSavings: number;
  surveyDate: string;
  surveyWindow: string;
  roofType: string;
  status: SurveyStatus;
  createdAt: string;
}

export interface CrewEngineer {
  id: string;
  name: string;
  specialty: string;
  region: string;
  status: "Available Today" | "On Roof Survey" | "Permit Desk";
}

export const ENERGY_SCENARIOS: EnergyScenario[] = [
  {
    id: "morning",
    timeLabel: "07:30 AM",
    title: "Morning Ramp",
    headline: "Solar awakens & refills overnight battery draw",
    solarKw: 2.8,
    homeKw: 1.6,
    batteryKw: 1.2,
    evKw: 0.0,
    gridKw: 0.0,
    batterySoc: 48,
    gridOnline: true,
    selfPoweredPct: 100,
    summary:
      "Early sunlight covers morning HVAC and espresso loads while routing surplus 1.2 kW straight into Helios Core storage.",
  },
  {
    id: "noon",
    timeLabel: "01:15 PM",
    title: "Solar Peak",
    headline: "Direct sunshine charges EV & tops off reserves",
    solarKw: 9.6,
    homeKw: 1.9,
    batteryKw: 3.4,
    evKw: 4.3,
    gridKw: 0.0,
    batterySoc: 92,
    gridOnline: true,
    selfPoweredPct: 100,
    summary:
      "Peak roof output fast-charges your EV on pure sunshine while sealing off afternoon utility imports completely.",
  },
  {
    id: "evening",
    timeLabel: "07:45 PM",
    title: "Peak Tariff Shield",
    headline: "Battery discharges to bypass expensive utility hours",
    solarKw: 0.3,
    homeKw: 2.8,
    batteryKw: -4.1,
    evKw: 1.6,
    gridKw: 0.0,
    batterySoc: 66,
    gridOnline: true,
    selfPoweredPct: 100,
    summary:
      "During peak TOU billing ($0.48/kWh), Helios Core automatically powers your kitchen, heat pump, and EV with stored daytime solar.",
  },
  {
    id: "outage",
    timeLabel: "11:20 PM",
    title: "Grid Outage Island",
    headline: "Instant sub-16ms microgrid transfer keeps home bright",
    solarKw: 0.0,
    homeKw: 2.4,
    batteryKw: -2.4,
    evKw: 0.0,
    gridKw: 0.0,
    batterySoc: 74,
    gridOnline: false,
    selfPoweredPct: 100,
    summary:
      "Utility feeder goes down; the Smart Gateway isolates the home in under 16 milliseconds with zero flicker to Wi-Fi, lighting, or refrigeration.",
  },
];

export interface HourlyTelemetry {
  hour: number;
  timeLabel: string;
  phaseTitle: string;
  headline: string;
  summary: string;
  solarKw: number;
  homeKw: number;
  batteryKw: number; // + charging, - discharging
  evKw: number;
  gridKw: number; // + importing, - exporting surplus
  batterySoc: number;
  gridOnline: boolean;
  selfPoweredPct: number;
}

export function formatHourLabel(hour: number): string {
  const h = Math.max(0, Math.min(23, Math.round(hour)));
  const period = h >= 12 ? "PM" : "AM";
  const display12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(display12).padStart(2, "0")}:00 ${period}`;
}

export function computeHourlyTelemetry(params: {
  hour: number;
  outageActive: boolean;
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
}): HourlyTelemetry {
  const { hour, outageActive, arrayKw, batteryCount, includeEvCharger } = params;
  const clampedHour = Math.max(6, Math.min(23, Math.round(hour)));

  // Smooth daytime solar bell curve (sunrise ~6:30, zenith ~13:00, sunset ~19:30)
  const rawSun =
    clampedHour >= 7 && clampedHour <= 19
      ? Math.sin(((clampedHour - 6.5) / 13) * Math.PI)
      : 0;
  const solarKw = Number((arrayKw * 0.92 * Math.pow(Math.max(0, rawSun), 1.15)).toFixed(1));

  // Typical architectural home baseload + HVAC/cooking peak 17:00-21:00
  const homeProfile: Record<number, number> = {
    6: 1.2,
    7: 1.6,
    8: 1.8,
    9: 1.5,
    10: 1.4,
    11: 1.6,
    12: 1.8,
    13: 1.9,
    14: 2.0,
    15: 2.1,
    16: 2.3,
    17: 2.8,
    18: 3.4,
    19: 3.2,
    20: 2.9,
    21: 2.4,
    22: 1.8,
    23: 1.4,
  };
  const homeKw = homeProfile[clampedHour] ?? 1.6;

  // Simulated battery State of Charge progression across the day
  const socCurve: Record<number, number> = {
    6: 36,
    7: 39,
    8: 46,
    9: 56,
    10: 68,
    11: 80,
    12: 89,
    13: 94,
    14: 96,
    15: 97,
    16: 94,
    17: 88,
    18: 79,
    19: 71,
    20: 64,
    21: 57,
    22: 51,
    23: 46,
  };
  const batterySoc = socCurve[clampedHour] ?? 65;

  // Smart surplus EV charging during sunny window when not in outage
  const surplusAfterHome = Math.max(0, solarKw - homeKw);
  const evKw =
    !outageActive && includeEvCharger && clampedHour >= 10 && clampedHour <= 16 && surplusAfterHome >= 1.8
      ? Number(Math.min(5.2, surplusAfterHome * 0.55).toFixed(1))
      : !outageActive && includeEvCharger && (clampedHour === 19 || clampedHour === 20)
      ? 1.4
      : 0;

  const totalDemand = Number((homeKw + evKw).toFixed(1));
  const netBalance = Number((solarKw - totalDemand).toFixed(1));

  const maxBatteryRate = Number((batteryCount * 4.5).toFixed(1));
  let batteryKw = 0;
  let gridKw = 0;

  if (netBalance >= 0) {
    // Excess solar charges battery if < 97%, rest exports to utility (unless outage islanded)
    const chargeRoom = batterySoc < 97 ? Math.min(maxBatteryRate, netBalance) : 0;
    batteryKw = Number(chargeRoom.toFixed(1));
    const leftoverExport = Number((netBalance - chargeRoom).toFixed(1));
    gridKw = outageActive ? 0 : leftoverExport > 0.1 ? -leftoverExport : 0;
  } else {
    // Deficit supplied by Helios Core discharge up to maxBatteryRate
    const needed = Math.abs(netBalance);
    const discharge = Math.min(maxBatteryRate, needed);
    batteryKw = Number((-discharge).toFixed(1));
    const gridImport = Number((needed - discharge).toFixed(1));
    gridKw = outageActive ? 0 : gridImport > 0.1 ? gridImport : 0;
  }

  const selfPoweredPct =
    outageActive || gridKw <= 0
      ? 100
      : Math.max(0, Math.round((1 - gridKw / Math.max(0.5, totalDemand)) * 100));

  let phaseTitle = "Balanced Daylight";
  let headline = "Whole-home solar balanced cleanly in real time";
  let summary =
    "Helios Gateway continuously orchestrates rooftop production, battery charge, and home demand without manual intervention.";

  if (outageActive) {
    phaseTitle = "Grid Outage Island";
    headline = "Utility feeder severed — sub-16ms island backup holding steady";
    summary =
      solarKw > 0.5
        ? `Even with the utility grid down, your ${arrayKw} kW roof runs home loads and recharges Helios Core reserves simultaneously.`
        : `Helios Core (${batterySoc}% SoC) seamlessly powers essential circuits with ${Math.round((batteryCount * 13.5 * (batterySoc / 100)) / Math.max(1, homeKw))}h estimated reserve remaining.`;
  } else if (clampedHour <= 9) {
    phaseTitle = "Morning Ramp";
    headline = "Sunrise generation covers morning load & replenishes reserves";
    summary =
      "As sun angle climbs, rooftop slate covers morning HVAC and kitchen demand before shifting surplus into storage.";
  } else if (clampedHour <= 16) {
    phaseTitle = "Peak Solar Surplus";
    headline = "Peak rooftop output charges Helios Core & EV on clean sunshine";
    summary =
      gridKw < 0
        ? `Your battery & EV are thriving on pure solar while exporting ${Math.abs(gridKw).toFixed(1)} kW net metering credit back to the grid.`
        : "Peak irradiance maximizes clean EV miles and fills storage ahead of evening utility peak rates.";
  } else {
    phaseTitle = "Evening Peak Shield";
    headline = "Stored solar energy blocks expensive utility peak tariffs";
    summary =
      "With the sun set, Helios Core automatically discharges daytime clean power so you pay $0 during peak evening grid hours.";
  }

  return {
    hour: clampedHour,
    timeLabel: formatHourLabel(clampedHour),
    phaseTitle,
    headline,
    summary,
    solarKw,
    homeKw,
    batteryKw,
    evKw,
    gridKw,
    batterySoc,
    gridOnline: !outageActive,
    selfPoweredPct,
  };
}

export const HARDWARE_PILLARS: HardwareSpec[] = [
  {
    id: "solar-roof",
    name: "Helios Architectural Slate",
    subtitle: "Integrated N-Type TOPCon Solar Array",
    image: "/images/architectural-roof.jpg",
    alt: "Close-up of matte-black Helios architectural solar roof tiles against dark timber eaves",
    specs: [
      { label: "Cell Efficiency", value: "23.2% N-Type" },
      { label: "Warranty", value: "25-Yr Performance" },
      { label: "Wind / Hail Rating", value: "160 mph · Class 4" },
    ],
    description:
      "All-black concealed-rail modules with micro-textured anti-glare tempered glass that sit flush to modern roofs without visible aluminum conduit.",
  },
  {
    id: "battery-core",
    name: "Helios Core 13.5 kWh",
    subtitle: "Modular LiFePO4 Whole-Home Storage",
    image: "/images/battery-wall.jpg",
    alt: "Two matte off-white Helios Core battery storage modules mounted cleanly on concrete wall",
    specs: [
      { label: "Usable Capacity", value: "13.5 kWh / module" },
      { label: "Peak Surge Output", value: "11.5 kW continuous" },
      { label: "Chemistry", value: "Cobalt-Free LiFePO4" },
    ],
    description:
      "Stack up to three slim aluminum modules indoors or outdoors (IP67) with silent passive cooling and automatic storm-watch pre-charging.",
  },
  {
    id: "ev-charger",
    name: "Helios Pulse Wallbox",
    subtitle: "Bidirectional Solar-to-EV Charger",
    image: "/images/ev-charger.jpg",
    alt: "Matte obsidian EV wall charger mounted on pale stone exterior wall plugged into electric car",
    specs: [
      { label: "Charge Speed", value: "Up to 44 mi / hr" },
      { label: "Solar Match", value: "Pure Surplus Mode" },
      { label: "Cable Standard", value: "NACS + J1772" },
    ],
    description:
      "Tracks live roof production second-by-second so your vehicle sips excess solar watts automatically instead of exporting them for pennies.",
  },
];

export const INITIAL_CREWS: CrewEngineer[] = [
  {
    id: "eng-1",
    name: "Soren Lindholm, PE",
    specialty: "Structural Roof & LiDAR Survey",
    region: "North Bay / SF",
    status: "Available Today",
  },
  {
    id: "eng-2",
    name: "Maya Deshmukh",
    specialty: "Microgrid & Main Panel Upgrade",
    region: "Peninsula / South Bay",
    status: "On Roof Survey",
  },
  {
    id: "eng-3",
    name: "Caleb Novak",
    specialty: "Utility Interconnection & Permits",
    region: "East Bay",
    status: "Available Today",
  },
  {
    id: "eng-4",
    name: "Elena Navarro, PE",
    specialty: "Commercial & Estate Microgrids",
    region: "Marin / Sonoma",
    status: "Permit Desk",
  },
];

export function calculateSolarPlan(params: {
  monthlyBill: number;
  arrayKw: number;
  batteryCount: number;
  includeEvCharger: boolean;
}) {
  const { monthlyBill, arrayKw, batteryCount, includeEvCharger } = params;
  const solarCost = Math.round(arrayKw * 2450);
  const batteryCost = batteryCount * 8800;
  const evCost = includeEvCharger ? 1150 : 0;
  const grossCost = solarCost + batteryCost + evCost;
  const taxCredit30 = Math.round(grossCost * 0.3);
  const netCost = grossCost - taxCredit30;

  const annualUtilitySpend = monthlyBill * 12;
  const annualProductionKwh = Math.round(arrayKw * 1480);
  const offsetPct = Math.min(
    98,
    Math.round((annualProductionKwh / Math.max(2400, monthlyBill * 42)) * 92 + batteryCount * 4)
  );
  const annualSavings = Math.round(
    (annualUtilitySpend * (offsetPct / 100)) + (includeEvCharger ? 940 : 0)
  );
  const paybackYears = Number((netCost / Math.max(1200, annualSavings)).toFixed(1));
  const savings25Yr = Math.round(annualSavings * 25 * 1.32 - netCost);

  const cumulativeSeries = Array.from({ length: 6 }, (_, idx) => {
    const year = idx * 5;
    const utilityNoSolar = Math.round(annualUtilitySpend * year * (1 + idx * 0.04));
    const cumulativeSavings = Math.round(annualSavings * year * (1 + idx * 0.04) - netCost);
    return { year, utilityNoSolar, cumulativeSavings };
  });

  return {
    grossCost,
    taxCredit30,
    netCost,
    annualSavings,
    offsetPct,
    paybackYears,
    savings25Yr,
    annualProductionKwh,
    backupHours: batteryCount * 16,
    cumulativeSeries,
  };
}

export function buildInitialSurveys(): SiteSurveyBooking[] {
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400_000).toISOString().slice(0, 10);
  return [
    {
      id: "srv-201",
      reference: "HLS-8140",
      homeownerName: "David Kim",
      email: "david.kim@example.com",
      phone: "(415) 782-1940",
      address: "1842 Cedar Ridge Ln",
      zip: "94114",
      monthlyBill: 340,
      arrayKw: 9.6,
      batteryCount: 2,
      includeEvCharger: true,
      netEstimate: 29589,
      estimatedAnnualSavings: 4480,
      surveyDate: today,
      surveyWindow: "09:00 – 10:30 AM",
      roofType: "Standing Seam Metal",
      status: "Drone Scheduled",
      createdAt: new Date(Date.now() - 7200_000).toISOString(),
    },
    {
      id: "srv-202",
      reference: "HLS-5924",
      homeownerName: "Hannah Becker",
      email: "h.becker@example.com",
      phone: "(650) 441-9022",
      address: "712 Madrone Court",
      zip: "94301",
      monthlyBill: 420,
      arrayKw: 12.8,
      batteryCount: 2,
      includeEvCharger: true,
      netEstimate: 35077,
      estimatedAnnualSavings: 5390,
      surveyDate: tomorrow,
      surveyWindow: "01:30 – 03:00 PM",
      roofType: "Architectural Asphalt Shingle",
      status: "Requested",
      createdAt: new Date(Date.now() - 3600_000).toISOString(),
    },
  ];
}
