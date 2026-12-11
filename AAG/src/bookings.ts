export type SeatingZone =
  | 'Main Stone Room'
  | "Chef's Hearth Counter"
  | 'Courtyard Pergola'
  | 'Private Sandstone Vault'

export type DiningFormat = 'À la carte' | 'Vegetarian Tasting (₹2,600)' | 'Chef Hearth Tasting (₹3,400)'

export type ReservationStatus = 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled'

export type ReservationRecord = {
  ref: string
  name: string
  phone: string
  date: string
  time: string
  guests: string
  zone: SeatingZone
  format: DiningFormat
  requests: string
  status: ReservationStatus
  createdAt: string
}

export const seatingZones: { name: SeatingZone; detail: string }[] = [
  { name: 'Main Stone Room', detail: 'Candlelit hand-carved sandstone dining hall' },
  { name: "Chef's Hearth Counter", detail: '6 counter seats facing the live clay tandoors' },
  { name: 'Courtyard Pergola', detail: 'Open-air stone seating beside jasmine & brass lanterns' },
  { name: 'Private Sandstone Vault', detail: 'Secluded alcove for 4 to 8 guests with cellar service' }
]

const STORAGE_KEY = 'aag_reservations_v1'

function todayIso() {
  const now = new Date()
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-')
}

export function getSeedReservations(): ReservationRecord[] {
  const today = todayIso()
  return [
    {
      ref: 'AAG-4182',
      name: 'Ananya Kapoor',
      phone: '+91 98112 40921',
      date: today,
      time: '19:30',
      guests: '2',
      zone: "Chef's Hearth Counter",
      format: 'Chef Hearth Tasting (₹3,400)',
      requests: 'Anniversary seating facing the charcoal grill.',
      status: 'Confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString()
    },
    {
      ref: 'AAG-4209',
      name: 'Vikramaditya Mehta',
      phone: '+91 98204 71855',
      date: today,
      time: '20:30',
      guests: '6',
      zone: 'Private Sandstone Vault',
      format: 'À la carte',
      requests: 'Two Jain vegetarian mains at the table.',
      status: 'Confirmed',
      createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString()
    },
    {
      ref: 'AAG-4147',
      name: 'Meera Krishnan',
      phone: '+91 99100 32844',
      date: today,
      time: '18:30',
      guests: '4',
      zone: 'Main Stone Room',
      format: 'Vegetarian Tasting (₹2,600)',
      requests: 'No peanuts; zero-proof spice pairing requested.',
      status: 'Seated',
      createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString()
    }
  ]
}

export function loadReservations(): ReservationRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore storage errors
  }
  const seeded = getSeedReservations()
  saveReservations(seeded)
  return seeded
}

export function saveReservations(list: ReservationRecord[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
}

export function addReservation(input: Omit<ReservationRecord, 'ref' | 'status' | 'createdAt'>): ReservationRecord {
  const code = 'AAG-' + String(Math.floor(4250 + Math.random() * 5700))
  const record: ReservationRecord = {
    ...input,
    ref: code,
    status: 'Confirmed',
    createdAt: new Date().toISOString()
  }
  const current = loadReservations()
  saveReservations([record, ...current])
  return record
}

export function updateReservationStatus(ref: string, status: ReservationStatus): ReservationRecord[] {
  const next = loadReservations().map((item) => (item.ref === ref ? { ...item, status } : item))
  saveReservations(next)
  return next
}

export function resetSeedReservations(): ReservationRecord[] {
  const seeded = getSeedReservations()
  saveReservations(seeded)
  return seeded
}
