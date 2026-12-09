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
