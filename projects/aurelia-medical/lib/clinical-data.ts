export type VisitMode = "in-person" | "telehealth";

export type DoctorStatus =
  | "Available Today"
  | "Telehealth Only"
  | "In Surgery"
  | "Off Duty";

export type AppointmentStatus =
  | "Confirmed"
  | "Checked In"
  | "In Consultation"
  | "Completed"
  | "Cancelled";

export type TriageUrgency = "routine" | "priority" | "emergency";

export interface DepartmentInfo {
  id: string;
  name: string;
  shortName: string;
  wing: string;
  avgWaitMin: number;
  summary: string;
  capabilities: string[];
  bodyRegion: "head" | "chest" | "joints" | "scan" | "pediatric" | "skin" | "systemic" | "acute";
}

export interface Specialist {
  id: string;
  name: string;
  credentials: string;
  departmentId: string;
  departmentName: string;
  role: string;
  portrait: string;
  yearsExperience: number;
  rating: number;
  reviewCount: number;
  fee: number;
  suite: string;
  languages: string[];
  education: string;
  outcomeMetric: string;
  bio: string;
  focusAreas: string[];
  supportsInPerson: boolean;
  supportsTelehealth: boolean;
  status: DoctorStatus;
  slotsByDay: Record<string, string[]>;
}

export interface TriagePath {
  id: string;
  label: string;
  description: string;
  urgency: TriageUrgency;
  recommendedDeptId: string;
  recommendedMode: VisitMode;
  prepChecklist: string[];
  clinicalNote: string;
}

export interface Appointment {
  id: string;
  passCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  insurance: string;
  doctorId: string;
  doctorName: string;
  departmentId: string;
  departmentName: string;
  suite: string;
  mode: VisitMode;
  date: string;
  time: string;
  urgency: TriageUrgency;
  reason: string;
  syncWearableLabs: boolean;
  fee: number;
  status: AppointmentStatus;
  createdAt: string;
}

export const INSURANCE_PLANS = [
  "Aetna Premier PPO",
  "BlueCross BlueShield",
  "Cigna Open Access",
  "UnitedHealthcare Choice",
  "Medicare Part B",
  "Transparent Self-Pay",
] as const;

export const DEPARTMENTS: DepartmentInfo[] = [
  {
    id: "cardiology",
    name: "Cardiology & Vascular Pavilion",
    shortName: "Cardiology",
    wing: "East Pavilion · Floor 3",
    avgWaitMin: 9,
    summary:
      "Non-invasive echocardiography, arrhythmia telemetry, coronary calcium scoring, and interventional prevention.",
    capabilities: ["12-Lead ECG On-Site", "4D Echocardiography", "Lipid & Lp(a) Panel"],
    bodyRegion: "chest",
  },
  {
    id: "neurology",
    name: "Neurology & Spine Institute",
    shortName: "Neurology",
    wing: "North Pavilion · Floor 4",
    avgWaitMin: 12,
    summary:
      "Refractory migraine protocols, cervical spine diagnostics, vestibular balance testing, and cognitive neurology.",
    capabilities: ["EMG Nerve Conduction", "3T Brain & Spine MRI", "Vestibular Lab"],
    bodyRegion: "head",
  },
  {
    id: "orthopedics",
    name: "Orthopedics & Sports Medicine",
    shortName: "Orthopedics",
    wing: "South Pavilion · Floor 2",
    avgWaitMin: 8,
    summary:
      "Musculoskeletal ultrasound, ligament reconstruction planning, joint preservation, and guided PRP therapeutics.",
    capabilities: ["Dynamic MSK Ultrasound", "Digital Weight-Bearing X-Ray", "Gait Lab"],
    bodyRegion: "joints",
  },
  {
    id: "diagnostics",
    name: "Precision Diagnostics & 3T Imaging",
    shortName: "Diagnostics",
    wing: "Central Atrium · Level B1",
    avgWaitMin: 6,
    summary:
      "Whole-body 3-Tesla MRI without radiation, ultra-low-dose cardiac CT, and rapid genomic biomarker panels.",
    capabilities: ["Silent 3T Wide-Bore MRI", "Dual-Source CT", "Same-Day Radiologist Read"],
    bodyRegion: "scan",
  },
  {
    id: "pediatrics",
    name: "Family & Pediatric Care",
    shortName: "Pediatrics",
    wing: "Garden Pavilion · Floor 1",
    avgWaitMin: 7,
    summary:
      "Dedicated sensory-calm pediatric suites, developmental milestones, same-day acute sick visits, and immunizations.",
    capabilities: ["Rapid Respiratory PCR", "Sensory-Calm Suites", "24/7 Nurse Triage"],
    bodyRegion: "pediatric",
  },
  {
    id: "dermatology",
    name: "Dermatology & Laser Therapeutics",
    shortName: "Dermatology",
    wing: "West Terrace · Floor 2",
    avgWaitMin: 10,
    summary:
      "Digital dermoscopy mole mapping, Mohs micrographic precision, autoimmune skin clinics, and vascular lasers.",
    capabilities: ["AI Dermoscopy Mapping", "Same-Week Biopsy Read", "HD Teledermatology"],
    bodyRegion: "skin",
  },
  {
    id: "longevity",
    name: "Internal Medicine & Longevity",
    shortName: "Longevity",
    wing: "Executive Wing · Floor 5",
    avgWaitMin: 5,
    summary:
      "VO2 max cardiopulmonary profiling, DEXA visceral composition, continuous glucose analytics, and annual health architecture.",
    capabilities: ["120+ Biomarker Panel", "DEXA Body Scan", "VO2 Max Metabolic Lab"],
    bodyRegion: "systemic",
  },
  {
    id: "urgent",
    name: "Acute Walk-In & Rapid Triage",
    shortName: "Rapid Urgent",
    wing: "Ground Atrium · Gate A",
    avgWaitMin: 4,
    summary:
      "Hospital-backed urgent diagnostics for acute infections, lacerations, fractures, and IV hydration with zero ER congestion.",
    capabilities: ["On-Site Stat Labs", "IV Infusion Bays", "Direct Surgical Escalation"],
    bodyRegion: "acute",
  },
];

export const SYMPTOM_PATHS: TriagePath[] = [
  {
    id: "chest-red-flag",
    label: "Crushing chest pain, severe shortness of breath, or sudden facial droop",
    description: "Acute cardiopulmonary or neuro-vascular warning symptoms",
    urgency: "emergency",
    recommendedDeptId: "urgent",
    recommendedMode: "in-person",
    prepChecklist: [
      "Do not drive yourself — call 911 or proceed immediately to Gate A Trauma Bay.",
      "Chew 325mg uncoated aspirin if advised by emergency dispatch and not allergic.",
      "Keep a list of current medications ready for the triage team.",
    ],
    clinicalNote:
      "Red-flag symptoms require immediate Emergency Room stabilization rather than a scheduled outpatient slot.",
  },
  {
    id: "palpitations",
    label: "Heart palpitations, elevated blood pressure, or exertional fatigue",
    description: "Cardiovascular rhythm and blood-pressure evaluation",
    urgency: "priority",
    recommendedDeptId: "cardiology",
    recommendedMode: "in-person",
    prepChecklist: [
      "Avoid caffeine or energy supplements 4 hours before your resting ECG.",
      "Bring any Apple Watch / Kardia ECG exports or home BP cuff log.",
      "Wear a comfortable two-piece top for painless chest telemetry.",
    ],
    clinicalNote:
      "Same-day 12-lead ECG and echocardiogram screening are included during in-person cardiology consults.",
  },
  {
    id: "migraine-nerve",
    label: "Recurring migraines, cluster headaches, or radiating neck/arm tingling",
    description: "Neurological & cervical nerve consultation",
    urgency: "routine",
    recommendedDeptId: "neurology",
    recommendedMode: "telehealth",
    prepChecklist: [
      "Note frequency, triggers, and duration of your last 3 episodes.",
      "Upload any prior brain or cervical MRI DICOM files if available.",
      "Join from a quiet, softly lit room if connecting via Telehealth.",
    ],
    clinicalNote:
      "Initial neurological history and treatment planning work seamlessly via HD Telehealth or in-person.",
  },
  {
    id: "sports-joint",
    label: "Knee instability, rotator cuff pain, or acute ankle/running injury",
    description: "Orthopedic & musculoskeletal biomechanics assessment",
    urgency: "priority",
    recommendedDeptId: "orthopedics",
    recommendedMode: "in-person",
    prepChecklist: [
      "Wear athletic shorts or loose sleeves so the affected joint can be examined.",
      "Bring your everyday running shoes or brace for gait evaluation.",
      "Dynamic ultrasound can be performed bedside during the visit.",
    ],
    clinicalNote:
      "South Pavilion includes walk-in weight-bearing X-ray and high-resolution joint ultrasound.",
  },
  {
    id: "preventive-scan",
    label: "Full-body preventive MRI, longevity workup, or metabolic screening",
    description: "Proactive baseline imaging & 120-biomarker deep dive",
    urgency: "routine",
    recommendedDeptId: "diagnostics",
    recommendedMode: "in-person",
    prepChecklist: [
      "Fast (water only) for 8 hours prior if pairing blood biomarkers with imaging.",
      "Remove metallic jewelry and confirm no incompatible implants.",
      "Receive radiologist walkthrough within 4 hours of scan completion.",
    ],
    clinicalNote:
      "Quiet 3T wide-bore MRI suites eliminate claustrophobia with ambient skylights and noise cancellation.",
  },
  {
    id: "pediatric-acute",
    label: "Childhood fever, earache, persistent cough, or school clearance",
    description: "Pediatric same-day acute or wellness care",
    urgency: "priority",
    recommendedDeptId: "pediatrics",
    recommendedMode: "in-person",
    prepChecklist: [
      "Record highest temperature and last dose time of acetaminophen/ibuprofen.",
      "Bring digital immunization record if transferring from another clinic.",
      "Quiet courtyard entrance avoids general hospital crowds.",
    ],
    clinicalNote:
      "Garden Pavilion offers dedicated pediatric waiting sanctuaries with 7-minute average rooming.",
  },
  {
    id: "skin-eval",
    label: "Changing mole, persistent rash, or dermatology procedure consult",
    description: "Digital dermoscopy & dermatologic care",
    urgency: "routine",
    recommendedDeptId: "dermatology",
    recommendedMode: "telehealth",
    prepChecklist: [
      "Avoid heavy makeup, self-tanner, or nail polish on exam areas.",
      "Photograph flare-ups in natural window light before your session.",
      "In-person dermoscopy follow-up can be booked directly if biopsy is needed.",
    ],
    clinicalNote:
      "High-definition video triage quickly determines whether a lesion needs in-person dermoscopy.",
  },
];

export function getUpcomingDates(count = 6): { iso: string; weekday: string; dayNum: string; month: string; label: string }[] {
  const days: { iso: string; weekday: string; dayNum: string; month: string; label: string }[] = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayNum = d.toLocaleDateString("en-US", { day: "numeric" });
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${weekday}, ${month} ${dayNum}`;
    days.push({ iso, weekday, dayNum, month, label });
  }
  return days;
}

function makeSlots(offsets: string[][]): Record<string, string[]> {
  const dates = getUpcomingDates(6);
  const map: Record<string, string[]> = {};
  dates.forEach((d, idx) => {
    map[d.iso] = offsets[idx % offsets.length];
  });
  return map;
}

export const INITIAL_DOCTORS: Specialist[] = [
  {
    id: "dr-meera-nair",
    name: "Dr. Meera Nair",
    credentials: "MD, FACC",
    departmentId: "cardiology",
    departmentName: "Cardiology & Vascular Pavilion",
    role: "Chief of Non-Invasive Cardiology",
    portrait: "/images/doc-1.jpg",
    yearsExperience: 15,
    rating: 4.98,
    reviewCount: 412,
    fee: 240,
    suite: "East Pavilion · Suite 304",
    languages: ["English", "Hindi", "Malayalam"],
    education: "Johns Hopkins University School of Medicine",
    outcomeMetric: "99.4% early arrhythmia detection accuracy",
    bio: "Specializes in preventive lipidology, complex palpitation telemetry, and women's cardiovascular diagnostics using zero-wait 4D echocardiography.",
    focusAreas: ["Arrhythmia & Atrial Fib", "Hypertension Architecture", "Coronary Prevention"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["09:30", "11:00", "14:15", "16:30"],
      ["08:45", "10:30", "13:30", "15:45"],
      ["09:00", "11:30", "16:00"],
      ["10:00", "14:00", "15:15", "17:00"],
    ]),
  },
  {
    id: "dr-henrik-lindqvist",
    name: "Dr. Henrik Lindqvist",
    credentials: "MD, PhD",
    departmentId: "neurology",
    departmentName: "Neurology & Spine Institute",
    role: "Director of Headache & Spine Neurology",
    portrait: "/images/doc-2.jpg",
    yearsExperience: 19,
    rating: 4.96,
    reviewCount: 328,
    fee: 260,
    suite: "North Pavilion · Suite 412",
    languages: ["English", "Swedish", "German"],
    education: "Karolinska Institutet · Stanford Fellowship",
    outcomeMetric: "84% reduction in chronic migraine days at 90d",
    bio: "Focuses on precision CGRP migraine protocols, cervical radiculopathy, and high-resolution 3T neuroimaging correlation without unnecessary surgery.",
    focusAreas: ["Chronic Migraine", "Cervical Nerve Pain", "Vestibular Disorders"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["10:15", "13:00", "15:30"],
      ["09:15", "11:45", "14:45", "16:45"],
      ["08:30", "12:00", "15:00"],
      ["09:45", "13:45", "16:15"],
    ]),
  },
  {
    id: "dr-amara-osei",
    name: "Dr. Amara Osei",
    credentials: "MD, FAAOS",
    departmentId: "orthopedics",
    departmentName: "Orthopedics & Sports Medicine",
    role: "Lead Sports & Joint Preservation Surgeon",
    portrait: "/images/doc-3.jpg",
    yearsExperience: 12,
    rating: 4.99,
    reviewCount: 519,
    fee: 220,
    suite: "South Pavilion · Suite 208",
    languages: ["English", "French"],
    education: "Harvard Medical School · HSS Fellowship",
    outcomeMetric: "96% return-to-sport rate within protocol",
    bio: "Former Olympic team consultant specializing in ACL preservation, shoulder labral stabilization, and ultrasound-guided biologics.",
    focusAreas: ["ACL & Meniscus Care", "Shoulder Labrum", "Running Biomechanics"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["08:30", "10:00", "13:45", "16:00"],
      ["09:30", "11:15", "14:30"],
      ["08:45", "13:15", "15:45", "17:15"],
      ["10:30", "14:00", "16:30"],
    ]),
  },
  {
    id: "dr-kenji-takahashi",
    name: "Dr. Kenji Takahashi",
    credentials: "MD, DABR",
    departmentId: "diagnostics",
    departmentName: "Precision Diagnostics & 3T Imaging",
    role: "Chief of Whole-Body & Neuro Imaging",
    portrait: "/images/doc-4.jpg",
    yearsExperience: 14,
    rating: 4.95,
    reviewCount: 274,
    fee: 290,
    suite: "Central Atrium · Bay B1-04",
    languages: ["English", "Japanese"],
    education: "UCSF School of Medicine",
    outcomeMetric: "Under 4h full radiologist consultation",
    bio: "Pioneers radiation-free whole-body 3T MRI screening and ultra-low-dose coronary CT angiography with live bedside film review.",
    focusAreas: ["Preventive 3T MRI", "Cardiac Calcium CT", "Oncologic Screening"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["08:00", "10:30", "13:00", "15:00"],
      ["08:30", "11:00", "14:30", "16:45"],
      ["09:15", "12:15", "15:30"],
      ["08:00", "11:30", "14:00"],
    ]),
  },
  {
    id: "dr-elena-rossi",
    name: "Dr. Elena Rossi",
    credentials: "MD, FAAP",
    departmentId: "pediatrics",
    departmentName: "Family & Pediatric Care",
    role: "Senior Pediatrician & Adolescent Lead",
    portrait: "/images/doc-5.jpg",
    yearsExperience: 11,
    rating: 4.99,
    reviewCount: 640,
    fee: 175,
    suite: "Garden Pavilion · Suite 106",
    languages: ["English", "Italian", "Spanish"],
    education: "Columbia Vagelos College of Physicians",
    outcomeMetric: "7 min average atrium-to-exam time",
    bio: "Designs trauma-free, sensory-gentle pediatric exams covering acute childhood fevers, respiratory diagnostics, allergy testing, and growth milestones.",
    focusAreas: ["Same-Day Acute Sick", "Pediatric Allergies", "Developmental Care"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["09:00", "10:45", "13:30", "15:15", "16:45"],
      ["08:30", "10:15", "12:30", "14:45"],
      ["09:30", "11:30", "14:15", "16:00"],
      ["08:45", "11:00", "13:45", "15:45"],
    ]),
  },
  {
    id: "dr-tariq-al-mansoor",
    name: "Dr. Tariq Al-Mansoor",
    credentials: "MD, FAAD",
    departmentId: "dermatology",
    departmentName: "Dermatology & Laser Therapeutics",
    role: "Director of Dermoscopy & Cutaneous Surgery",
    portrait: "/images/doc-6.jpg",
    yearsExperience: 13,
    rating: 4.94,
    reviewCount: 388,
    fee: 195,
    suite: "West Terrace · Suite 215",
    languages: ["English", "Arabic"],
    education: "NYU Grossman School of Medicine",
    outcomeMetric: "48h digital pathology turnaround",
    bio: "Specializes in total-body digital mole mapping, inflammatory dermatology, and precision fractional laser restoration.",
    focusAreas: ["Mole & Melanoma Map", "Eczema & Biologics", "Laser Restoration"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Telehealth Only",
    slotsByDay: makeSlots([
      ["11:15", "13:45", "16:00", "17:30"],
      ["10:00", "12:30", "15:15"],
      ["09:45", "13:00", "16:30"],
      ["10:30", "14:15", "17:00"],
    ]),
  },
  {
    id: "dr-claire-vance",
    name: "Dr. Claire Vance",
    credentials: "MD, FACP",
    departmentId: "longevity",
    departmentName: "Internal Medicine & Longevity",
    role: "Chair of Preventive Longevity Medicine",
    portrait: "/images/doc-7.jpg",
    yearsExperience: 17,
    rating: 4.97,
    reviewCount: 295,
    fee: 280,
    suite: "Executive Wing · Suite 501",
    languages: ["English", "French"],
    education: "Yale School of Medicine",
    outcomeMetric: "120+ biomarker longitudinal profiling",
    bio: "Architects multi-year healthspan roadmaps integrating metabolic ApoB lowering, DEXA visceral metrics, sleep architecture, and hormone optimization.",
    focusAreas: ["Metabolic Longevity", "Complex Diagnostics", "Executive Physicals"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["09:00", "11:30", "14:30"],
      ["08:45", "13:15", "15:45"],
      ["10:15", "14:00", "16:30"],
      ["09:30", "12:00", "15:00"],
    ]),
  },
  {
    id: "dr-mateo-silva",
    name: "Dr. Mateo Silva",
    credentials: "MD, FACEP",
    departmentId: "urgent",
    departmentName: "Acute Walk-In & Rapid Triage",
    role: "Chief of Rapid Acute Diagnostics",
    portrait: "/images/doc-8.jpg",
    yearsExperience: 10,
    rating: 4.96,
    reviewCount: 482,
    fee: 160,
    suite: "Ground Atrium · Gate A-2",
    languages: ["English", "Spanish", "Portuguese"],
    education: "University of Pennsylvania Perelman",
    outcomeMetric: "4 min average bedside triage start",
    bio: "Directs Aurelia's hospital-integrated rapid care bay, bridging minor trauma, stat blood panels, IV rehydration, and direct specialist handoffs.",
    focusAreas: ["Same-Hour Acute Care", "Minor Fracture & Sutures", "IV Therapeutics"],
    supportsInPerson: true,
    supportsTelehealth: true,
    status: "Available Today",
    slotsByDay: makeSlots([
      ["08:15", "09:45", "11:15", "14:00", "16:15", "18:00"],
      ["08:30", "10:00", "12:45", "15:00", "17:15"],
      ["09:00", "11:30", "13:45", "16:30"],
      ["08:15", "10:45", "14:30", "17:45"],
    ]),
  },
];

export function buildInitialAppointments(): Appointment[] {
  const dates = getUpcomingDates(3);
  return [
    {
      id: "apt-101",
      passCode: "AUR-4082",
      patientName: "Sophia Lin",
      patientEmail: "sophia.lin@example.com",
      patientPhone: "(415) 891-4420",
      insurance: "Aetna Premier PPO",
      doctorId: "dr-meera-nair",
      doctorName: "Dr. Meera Nair",
      departmentId: "cardiology",
      departmentName: "Cardiology & Vascular Pavilion",
      suite: "East Pavilion · Suite 304",
      mode: "in-person",
      date: dates[0].iso,
      time: "10:00",
      urgency: "priority",
      reason: "Resting palpitations review & Apple Watch ECG export",
      syncWearableLabs: true,
      fee: 240,
      status: "Checked In",
      createdAt: new Date(Date.now() - 3600_000 * 3).toISOString(),
    },
    {
      id: "apt-102",
      passCode: "AUR-7195",
      patientName: "Daniel Mercer",
      patientEmail: "d.mercer@example.com",
      patientPhone: "(415) 602-8831",
      insurance: "BlueCross BlueShield",
      doctorId: "dr-henrik-lindqvist",
      doctorName: "Dr. Henrik Lindqvist",
      departmentId: "neurology",
      departmentName: "Neurology & Spine Institute",
      suite: "North Pavilion · Suite 412",
      mode: "telehealth",
      date: dates[0].iso,
      time: "14:00",
      urgency: "routine",
      reason: "Migraine aura follow-up and CGRP titration",
      syncWearableLabs: false,
      fee: 260,
      status: "Confirmed",
      createdAt: new Date(Date.now() - 3600_000 * 2).toISOString(),
    },
    {
      id: "apt-103",
      passCode: "AUR-3318",
      patientName: "Maya Kulkarni",
      patientEmail: "maya.k@example.com",
      patientPhone: "(650) 319-7712",
      insurance: "Cigna Open Access",
      doctorId: "dr-amara-osei",
      doctorName: "Dr. Amara Osei",
      departmentId: "orthopedics",
      departmentName: "Orthopedics & Sports Medicine",
      suite: "South Pavilion · Suite 208",
      mode: "in-person",
      date: dates[1].iso,
      time: "10:30",
      urgency: "priority",
      reason: "Right knee medial meniscus discomfort post half-marathon",
      syncWearableLabs: true,
      fee: 220,
      status: "Confirmed",
      createdAt: new Date(Date.now() - 3600_000).toISOString(),
    },
  ];
}
