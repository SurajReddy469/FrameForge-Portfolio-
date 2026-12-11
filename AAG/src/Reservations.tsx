import { useEffect, useRef, useState } from 'react'
import { Flame } from './Design'
import {
  DiningFormat,
  ReservationRecord,
  SeatingZone,
  addReservation,
  seatingZones
} from './bookings'

export function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
const slots = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30']
const slotLabel = (slot: string) => (Number(slot.slice(0, 2)) - 12) + slot.slice(2) + ' pm'
export function allowedSlots(date: string, now: Date) {
  const today = localDate(now)
  if (!date || date < today) return []
  return slots.filter(slot => date > today || new Date(date + 'T' + slot + ':00') > now)
}
export const validPhone = (phone: string) => /^\+?[\d\s().-]+$/.test(phone.trim()) && /^\d{7,15}$/.test(phone.replace(/\D/g, ''))

const formats: DiningFormat[] = [
  'À la carte',
  'Vegetarian Tasting (₹2,600)',
  'Chef Hearth Tasting (₹3,400)'
]

export function Reservations({
  requests,
  setRequests,
  revision,
  onOpenDesk
}: {
  requests: string
  setRequests: (v: string) => void
  revision: number
  onOpenDesk: () => void
}) {
  const [now, setNow] = useState(() => new Date())
  const [date, setDate] = useState(() => localDate(new Date()))
  const [time, setTime] = useState('')
  const [zone, setZone] = useState<SeatingZone>('Main Stone Room')
  const [format, setFormat] = useState<DiningFormat>('À la carte')
  const [confirmation, setConfirmation] = useState<ReservationRecord | null>(null)
  const result = useRef<HTMLDivElement>(null)
  const dateInput = useRef<HTMLInputElement>(null)
  const available = allowedSlots(date, now)

  useEffect(() => {
    setConfirmation(null)
    if (revision > 0) setFormat('Chef Hearth Tasting (₹3,400)')
  }, [revision])

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const clock = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => { clearInterval(clock); window.removeEventListener('focus', refresh) }
  }, [])

  useEffect(() => {
    if (confirmation) result.current?.focus()
  }, [confirmation])

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const value = (name: string) => String(data.get(name) ?? '').trim()
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement
    const current = new Date()
    field('date').setCustomValidity(date < localDate(current) ? 'Choose today or a later date.' : '')
    field('time').setCustomValidity(allowedSlots(date, current).includes(time) ? '' : 'Choose an available future sitting.')
    field('name').setCustomValidity(value('name').length < 2 ? 'Enter a name with at least two characters.' : '')
    field('phone').setCustomValidity(validPhone(value('phone')) ? '' : 'Enter a phone number with 7 to 15 digits.')
    if (!form.reportValidity()) { setNow(current); return }

    const saved = addReservation({
      name: value('name'),
      phone: value('phone'),
      date,
      time,
      guests: value('guests'),
      zone,
      format,
      requests
    })
    setConfirmation(saved)
  }

  function reset() {
    setConfirmation(null)
    setDate(localDate(new Date()))
    setTime('')
    setRequests('')
    requestAnimationFrame(() => dateInput.current?.focus())
  }

  return <section className="reservation-section section-pad page-inset" id="reservations" aria-labelledby="reserve-title">
    <div className="reservation-copy">
      <h2 id="reserve-title" className="display reveal">A seat at<br />the <em>hearth.</em></h2>
      <p className="prose">Choose an evening sitting, select your room or chef counter, and allow our kitchen to prepare for your arrival.</p>
      <div className="hearth-note">
        <p className="small-label">Seating & arrival note</p>
        <p>Doors open at 6:00 pm daily. For the 6-seat Chef’s Hearth Counter, please arrive 10 minutes before your sitting.</p>
      </div>
    </div>

    {confirmation ? (
      <div className="reservation-result" tabIndex={-1} ref={result} role="status">
        <Flame />
        <p className="small-label">Table Confirmed · {confirmation.ref}</p>
        <h3>We await you, {confirmation.name}.</h3>
        <p>
          Table for {confirmation.guests} ({confirmation.zone}) on{' '}
          {new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' }).format(new Date(confirmation.date + 'T12:00:00'))} at{' '}
          {slotLabel(confirmation.time)}.
        </p>
        <p className="result-format">{confirmation.format}</p>
        <div className="result-actions">
          <button className="primary-cta" type="button" onClick={reset}>Book another table</button>
          <button className="header-reserve" type="button" onClick={onOpenDesk}>View on Maître d’ Desk</button>
        </div>
      </div>
    ) : (
      <form className="reserve-form" onSubmit={submit} onInput={event => {
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) event.target.setCustomValidity('')
      }}>
        <label>Date<input ref={dateInput} type="date" name="date" min={localDate(now)} required value={date} onChange={event => { setDate(event.target.value); setTime('') }} /></label>
        <label>Time<select name="time" value={available.includes(time) ? time : ''} required onChange={event => setTime(event.target.value)}><option value="">{date ? (available.length ? 'Choose a sitting' : 'No sittings left today') : 'Choose a date first'}</option>{available.map(slot => <option key={slot} value={slot}>{slotLabel(slot)}</option>)}</select></label>
        <label>Number of guests<select name="guests" defaultValue="2" required>{Array.from({ length: 8 }, (_, i) => i + 1).map(n => <option value={n} key={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></label>
        <label>Seating space
          <select name="zone" value={zone} onChange={e => setZone(e.target.value as SeatingZone)}>
            {seatingZones.map(z => <option key={z.name} value={z.name}>{z.name}</option>)}
          </select>
        </label>
        <label>Experience
          <select name="format" value={format} onChange={e => setFormat(e.target.value as DiningFormat)}>
            {formats.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
        </label>
        <label>Your name<input name="name" autoComplete="name" placeholder="Full name" required minLength={2} maxLength={80} /></label>
        <label className="full-field">Phone number<input name="phone" type="tel" autoComplete="tel" placeholder="Include country code" required maxLength={32} /></label>
        <label className="full-field">Dietary notes or occasion <span>(optional)</span><textarea name="requests" rows={2} maxLength={800} placeholder="Allergies, vegetarian count, or celebration" value={requests} onChange={event => setRequests(event.target.value)} /></label>
        <button className="primary-cta form-submit" type="submit">Confirm reservation</button>
      </form>
    )}
  </section>
}

export function Footer({ onOpenDesk }: { onOpenDesk: () => void }) {
  return <footer className="site-footer page-inset">
    <div className="footer-top">
      <div className="footer-brand"><Flame /><span>The Art of Fire</span></div>
      <div className="footer-top-links">
        <a href="#reservations" className="text-button">Reserve your experience</a>
        <a
          href="/admin"
          className="text-button"
          onClick={(e) => {
            e.preventDefault()
            onOpenDesk()
          }}
        >
          Maître d’ Desk
        </a>
      </div>
    </div>
    <div className="footer-columns">
      <div><p className="small-label">Service hours</p><p>Tuesday – Sunday, 6 pm – 11:30 pm<br />Final seating at 9:30 pm</p></div>
      <div><p className="small-label">Courtyard House</p><p>14 Jor Bagh Sandstone Lane, New Delhi<br /><a href="mailto:concierge@aaghearth.in">concierge@aaghearth.in</a></p></div>
      <div><p className="small-label">Kitchen & Press</p><p><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a><br /><a href="https://www.pinterest.com/" target="_blank" rel="noreferrer">Pinterest</a></p></div>
    </div>
    <div className="footer-word" aria-label="AAG">AAG</div>
    <div className="footer-end"><p>AAG — Contemporary Indian Hearth Dining, New Delhi.</p><a className="text-button" href="#home">Back to top</a></div>
  </footer>
}
