import { useMemo, useState } from 'react'
import {
  ReservationRecord,
  ReservationStatus,
  addReservation,
  loadReservations,
  resetSeedReservations,
  seatingZones,
  updateReservationStatus
} from './bookings'
import { Wordmark } from './Design'

const STATUS_OPTIONS: ('All' | ReservationStatus)[] = [
  'All',
  'Confirmed',
  'Seated',
  'Completed',
  'Cancelled'
]

export function MaitreDesk({ onExit }: { onExit: () => void }) {
  const [records, setRecords] = useState<ReservationRecord[]>(() => loadReservations())
  const [statusFilter, setStatusFilter] = useState<'All' | ReservationStatus>('All')
  const [search, setSearch] = useState('')
  const [walkInOpen, setWalkInOpen] = useState(false)
  const [walkName, setWalkName] = useState('')
  const [walkPhone, setWalkPhone] = useState('')
  const [walkGuests, setWalkGuests] = useState('2')
  const [walkZone, setWalkZone] = useState(seatingZones[0].name)

  const stats = useMemo(() => {
    const active = records.filter((r) => r.status !== 'Cancelled')
    const covers = active.reduce((sum, r) => sum + Number(r.guests || 0), 0)
    const seated = records.filter((r) => r.status === 'Seated').length
    const hearthCount = active.filter((r) => r.zone === "Chef's Hearth Counter").length
    return { total: active.length, covers, seated, hearthCount }
  }, [records])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return records.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.ref.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q)
      )
    })
  }, [records, statusFilter, search])

  function handleStatus(ref: string, status: ReservationStatus) {
    setRecords(updateReservationStatus(ref, status))
  }

  function handleWalkIn(e: React.FormEvent) {
    e.preventDefault()
    if (walkName.trim().length < 2) return
    const now = new Date()
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-')
    addReservation({
      name: walkName.trim(),
      phone: walkPhone.trim() || 'Walk-in guest',
      date: today,
      time: '20:00',
      guests: walkGuests,
      zone: walkZone,
      format: 'À la carte',
      requests: 'Seated via Maître d’ desk.'
    })
    setRecords(loadReservations())
    setWalkName('')
    setWalkPhone('')
    setWalkInOpen(false)
  }

  return (
    <div className="maitre-shell">
      <header className="maitre-topbar page-inset">
        <a
          href="/"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault()
            onExit()
          }}
          aria-label="Return to AAG Dining Room"
        >
          <Wordmark />
        </a>
        <div className="maitre-head-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => setRecords(resetSeedReservations())}
          >
            Reset evening ledger
          </button>
          <button type="button" className="header-reserve" onClick={onExit}>
            Back to dining room
          </button>
        </div>
      </header>

      <main className="maitre-main page-inset">
        <div className="maitre-title-row">
          <div>
            <h1 className="display maitre-h1">Maître d’ Floor Desk</h1>
            <p className="maitre-sub">
              Evening sittings, hearth counter allocations, and live guest arrivals synced with the booking desk.
            </p>
          </div>
          <button
            type="button"
            className="primary-cta"
            onClick={() => setWalkInOpen(!walkInOpen)}
          >
            {walkInOpen ? 'Close walk-in form' : 'Add walk-in party'}
          </button>
        </div>

        <section className="maitre-stats" aria-label="Service overview">
          <div className="stat-box">
            <span className="stat-label">Active reservations</span>
            <strong>{stats.total}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Expected covers</span>
            <strong>{stats.covers}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Currently seated</span>
            <strong>{stats.seated}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Hearth counter bookings</span>
            <strong>{stats.hearthCount}</strong>
          </div>
        </section>

        {walkInOpen && (
          <form className="walkin-panel" onSubmit={handleWalkIn}>
            <label>
              Guest name
              <input
                required
                minLength={2}
                placeholder="Full name"
                value={walkName}
                onChange={(e) => setWalkName(e.target.value)}
              />
            </label>
            <label>
              Phone
              <input
                placeholder="+91 ..."
                value={walkPhone}
                onChange={(e) => setWalkPhone(e.target.value)}
              />
            </label>
            <label>
              Party size
              <select value={walkGuests} onChange={(e) => setWalkGuests(e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={String(n)}>
                    {n} {n === 1 ? 'guest' : 'guests'}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Room / Counter
              <select
                value={walkZone}
                onChange={(e) => setWalkZone(e.target.value as (typeof seatingZones)[number]['name'])}
              >
                {seatingZones.map((z) => (
                  <option key={z.name} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="primary-cta walkin-submit">
              Confirm table entry
            </button>
          </form>
        )}

        <div className="maitre-toolbar">
          <div className="maitre-filters" role="group" aria-label="Filter by reservation status">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="maitre-search"
            placeholder="Search guest, code (AAG-...), or room"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="maitre-ledger">
          {filtered.length === 0 ? (
            <p className="maitre-empty">No matching reservations for this filter.</p>
          ) : (
            filtered.map((item) => (
              <article key={item.ref} className="ledger-row">
                <div className="ledger-primary">
                  <div className="ledger-top">
                    <span className="ledger-ref">{item.ref}</span>
                    <span className={`ledger-status status-${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
                  </div>
                  <h2>{item.name}</h2>
                  <p className="ledger-meta">
                    {item.date} · {item.time} · {item.guests} {item.guests === '1' ? 'guest' : 'guests'} · {item.zone}
                  </p>
                  <p className="ledger-format">
                    {item.format}
                    {item.requests ? ` — ${item.requests}` : ''}
                  </p>
                </div>

                <div className="ledger-controls">
                  {item.status !== 'Seated' && item.status !== 'Cancelled' && (
                    <button
                      type="button"
                      className="desk-btn"
                      onClick={() => handleStatus(item.ref, 'Seated')}
                    >
                      Seat party
                    </button>
                  )}
                  {item.status === 'Seated' && (
                    <button
                      type="button"
                      className="desk-btn"
                      onClick={() => handleStatus(item.ref, 'Completed')}
                    >
                      Complete
                    </button>
                  )}
                  {item.status !== 'Cancelled' && (
                    <button
                      type="button"
                      className="desk-btn desk-muted"
                      onClick={() => handleStatus(item.ref, 'Cancelled')}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  )
}
