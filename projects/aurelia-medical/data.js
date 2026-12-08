const DEPARTMENTS = [
  { id: "all", name: "All Specialties", code: "ALL-08" },
  { id: "cardiology", name: "Cardiology", code: "CRD-01" },
  { id: "neurology", name: "Neurology", code: "NRG-02" },
  { id: "orthopedics", name: "Orthopedics", code: "ORT-03" },
  { id: "pediatrics", name: "Pediatrics", code: "PED-04" },
  { id: "dermatology", name: "Dermatology", code: "DRM-05" }
];

const SYMPTOM_TRIAGE = [
  { id: "chest", label: "Chest tightness / palpitations", dept: "cardiology", urgency: "URGENT", wait: "Same-day priority slot", note: "Immediate ECG & cardiologist triage recommended." },
  { id: "migraine", label: "Persistent migraine / dizziness", dept: "neurology", urgency: "PRIORITY", wait: "Within 24 hours", note: "Neurological consult + MRI screening check." },
  { id: "joint", label: "Joint injury / sports sprain", dept: "orthopedics", urgency: "STANDARD", wait: "Next available slot", note: "Digital X-ray + orthopedic mobility exam." },
  { id: "fever", label: "Child fever / pediatric checkup", dept: "pediatrics", urgency: "PRIORITY", wait: "Same-day telehealth or clinic", note: "Pediatric vitals & rapid panel." },
  { id: "rash", label: "Skin rash / allergy flare-up", dept: "dermatology", urgency: "STANDARD", wait: "Video consult ready", note: "HD dermatology review + prescription." },
  { id: "checkup", label: "Annual preventive screening", dept: "cardiology", urgency: "ROUTINE", wait: "Flexible scheduling", note: "Comprehensive metabolic & cardiac baseline." }
];

const INITIAL_DOCTORS = [
  {
    id: "dr-meera-sen",
    name: "Dr. Meera Sen",
    dept: "cardiology",
    deptLabel: "Cardiology",
    credentials: "MD, DM (Cardiology) · 16 yrs exp",
    wing: "Tower A · Floor 4",
    languages: "English, Hindi, Bengali",
    fee: 1200,
    rating: "4.9",
    reviews: 312,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80",
    bio: "Lead interventional cardiologist specializing in preventive heart care, arrhythmia diagnostics, and stress echo protocols.",
    slots: ["09:00 AM", "09:30 AM", "10:30 AM", "11:30 AM", "02:00 PM", "03:30 PM", "04:30 PM", "05:30 PM"]
  },
  {
    id: "dr-arjun-kapoor",
    name: "Dr. Arjun Kapoor",
    dept: "cardiology",
    deptLabel: "Cardiology",
    credentials: "MD, FACC · 12 yrs exp",
    wing: "Tower A · Floor 4",
    languages: "English, Hindi",
    fee: 1000,
    rating: "4.8",
    reviews: 204,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&q=80",
    bio: "Focuses on hypertension optimization, lipid management, and non-invasive cardiac imaging.",
    slots: ["10:00 AM", "11:00 AM", "12:00 PM", "02:30 PM", "04:00 PM", "05:00 PM"]
  },
  {
    id: "dr-elena-rostova",
    name: "Dr. Elena Rostova",
    dept: "neurology",
    deptLabel: "Neurology",
    credentials: "MD, PhD (Neuro) · 14 yrs exp",
    wing: "Tower B · Floor 2",
    languages: "English, Russian",
    fee: 1400,
    rating: "4.9",
    reviews: 189,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&q=80",
    bio: "Specializes in migraine precision protocols, vestibular disorders, and neuro-rehabilitation.",
    slots: ["09:30 AM", "10:30 AM", "01:30 PM", "03:00 PM", "04:30 PM"]
  },
  {
    id: "dr-rohan-desai",
    name: "Dr. Rohan Desai",
    dept: "orthopedics",
    deptLabel: "Orthopedics",
    credentials: "MS (Ortho), Sports Med · 15 yrs exp",
    wing: "Surgical Wing · Floor 1",
    languages: "English, Hindi, Marathi",
    fee: 1100,
    rating: "4.8",
    reviews: 276,
    telehealth: false,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80",
    bio: "Minimally invasive arthroscopy, ACL reconstruction, and sports biomechanics recovery.",
    slots: ["09:00 AM", "10:00 AM", "11:30 AM", "02:00 PM", "03:30 PM", "05:00 PM"]
  },
  {
    id: "dr-ananya-iyer",
    name: "Dr. Ananya Iyer",
    dept: "pediatrics",
    deptLabel: "Pediatrics",
    credentials: "MD (Pediatrics) · 11 yrs exp",
    wing: "Family Pavilion · Floor 1",
    languages: "English, Tamil, Hindi",
    fee: 850,
    rating: "5.0",
    reviews: 418,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=400&q=80",
    bio: "Childhood immunization, acute fever management, and developmental nutrition guidance.",
    slots: ["09:00 AM", "09:30 AM", "10:30 AM", "11:00 AM", "02:30 PM", "04:00 PM", "05:30 PM"]
  },
  {
    id: "dr-kabir-nair",
    name: "Dr. Kabir Nair",
    dept: "dermatology",
    deptLabel: "Dermatology",
    credentials: "MD (Dermatology) · 10 yrs exp",
    wing: "Outpatient Clinic · Floor 3",
    languages: "English, Malayalam, Hindi",
    fee: 900,
    rating: "4.9",
    reviews: 263,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&q=80",
    bio: "Clinical dermatology, eczema & allergy diagnostics, and high-resolution dermoscopy.",
    slots: ["10:00 AM", "11:00 AM", "12:30 PM", "03:00 PM", "04:00 PM", "05:30 PM"]
  },
  {
    id: "dr-sara-menon",
    name: "Dr. Sara Menon",
    dept: "neurology",
    deptLabel: "Neurology",
    credentials: "MD, DM (Neuro) · 9 yrs exp",
    wing: "Tower B · Floor 2",
    languages: "English, Hindi",
    fee: 1250,
    rating: "4.8",
    reviews: 141,
    telehealth: true,
    status: "In Surgery",
    photo: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80",
    bio: "Sleep neurology, EEG telemetry, and peripheral neuropathy care.",
    slots: ["02:00 PM", "03:30 PM", "05:00 PM"]
  },
  {
    id: "dr-vikram-bhat",
    name: "Dr. Vikram Bhat",
    dept: "orthopedics",
    deptLabel: "Orthopedics",
    credentials: "MS (Ortho), Spine · 18 yrs exp",
    wing: "Surgical Wing · Floor 1",
    languages: "English, Kannada, Hindi",
    fee: 1350,
    rating: "4.9",
    reviews: 295,
    telehealth: true,
    status: "Available",
    photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=400&q=80",
    bio: "Cervical & lumbar spine diagnostics, posture correction, and joint preservation.",
    slots: ["09:30 AM", "11:00 AM", "01:00 PM", "03:00 PM", "04:30 PM"]
  }
];

const INITIAL_APPOINTMENTS = [
  {
    id: "AMC-4821",
    patientName: "Aarav Sharma",
    phone: "+91 98765 43210",
    doctorId: "dr-meera-sen",
    doctorName: "Dr. Meera Sen",
    dept: "Cardiology",
    visitType: "In-Person",
    date: "Today",
    slot: "10:30 AM",
    urgency: "URGENT",
    reason: "Routine cardiac checkup & ECG",
    fee: 1200,
    status: "Checked-In"
  },
  {
    id: "AMC-4822",
    patientName: "Neha Kulkarni",
    phone: "+91 98204 11223",
    doctorId: "dr-ananya-iyer",
    doctorName: "Dr. Ananya Iyer",
    dept: "Pediatrics",
    visitType: "Telehealth",
    date: "Today",
    slot: "11:00 AM",
    urgency: "PRIORITY",
    reason: "Pediatric fever follow-up",
    fee: 850,
    status: "Confirmed"
  },
  {
    id: "AMC-4823",
    patientName: "Rohan Verma",
    phone: "+91 98111 44556",
    doctorId: "dr-rohan-desai",
    doctorName: "Dr. Rohan Desai",
    dept: "Orthopedics",
    visitType: "In-Person",
    date: "Tomorrow",
    slot: "09:00 AM",
    urgency: "STANDARD",
    reason: "Right knee sports sprain assessment",
    fee: 1100,
    status: "Confirmed"
  }
];

function getDoctorsStore() {
  try {
    const raw = JSON.parse(localStorage.getItem("aurelia_doctors") || "null");
    if (Array.isArray(raw) && raw.length) return raw;
  } catch {}
  localStorage.setItem("aurelia_doctors", JSON.stringify(INITIAL_DOCTORS));
  return INITIAL_DOCTORS;
}

function saveDoctorsStore(list) {
  localStorage.setItem("aurelia_doctors", JSON.stringify(list));
}

function getAppointmentsStore() {
  try {
    const raw = JSON.parse(localStorage.getItem("aurelia_appointments") || "null");
    if (Array.isArray(raw)) return raw;
  } catch {}
  localStorage.setItem("aurelia_appointments", JSON.stringify(INITIAL_APPOINTMENTS));
  return INITIAL_APPOINTMENTS;
}

function saveAppointmentsStore(list) {
  localStorage.setItem("aurelia_appointments", JSON.stringify(list));
}
