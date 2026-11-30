'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isoDate, nights } from '@/lib/discovery';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export default function Calendar({
  checkIn,
  checkOut,
  blockedDay,
  onChange,
}: {
  checkIn: string;
  checkOut: string;
  blockedDay?: number;
  onChange: (nextIn: string, nextOut: string) => void;
}) {
  const today = new Date();
  const todayIso = isoDate(today);
  const initial = checkIn ? new Date(checkIn + 'T12:00:00') : today;
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth());

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  function stepMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  }

  function isMaintenance(day: number) {
    return blockedDay !== undefined && (day === blockedDay || day === blockedDay + 1);
  }

  function selectDay(iso: string, day: number) {
    if (iso < todayIso) return;
    const pickingCheckout = Boolean(checkIn && !checkOut && iso > checkIn);
    if (!pickingCheckout) {
      if (isMaintenance(day)) return;
      onChange(iso, '');
      return;
    }
    const span = nights(checkIn, iso);
    if (span <= 0 || span > 30) return;
    // Allow check-out on the first maintenance night (exclusive), block overlapping interior nights.
    const cursor = new Date(checkIn + 'T12:00:00Z');
    for (let i = 0; i < span; i++) {
      if (isMaintenance(cursor.getUTCDate())) {
        onChange(iso, '');
        return;
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    onChange(checkIn, iso);
  }

  return (
    <div className="mini-calendar" role="group" aria-label="Availability calendar">
      <div className="cal-head">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous month"
          onClick={() => stepMonth(-1)}
        >
          <ChevronLeft size={15} />
        </button>
        <strong>
          {MONTHS[month]} {year}
        </strong>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next month"
          onClick={() => stepMonth(1)}
        >
          <ChevronRight size={15} />
        </button>
      </div>
      <div className="cal-grid">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="cal-wd">
            {wd}
          </span>
        ))}
        {Array.from({ length: firstWeekday }, (_, i) => (
          <span key={'pad-' + i} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const past = iso < todayIso;
          const maintenance = isMaintenance(day);
          const selected = iso === checkIn || iso === checkOut;
          const inRange = Boolean(checkIn && checkOut && iso > checkIn && iso < checkOut);
          const disabled = past || (maintenance && !(checkIn && !checkOut && iso > checkIn && day === blockedDay));
          return (
            <button
              type="button"
              key={iso}
              disabled={disabled}
              title={maintenance ? 'Host maintenance night' : iso}
              aria-label={iso + (maintenance ? ' (maintenance)' : '')}
              aria-pressed={selected}
              className={
                'cal-day' +
                (selected ? ' selected' : '') +
                (inRange ? ' in-range' : '') +
                (maintenance ? ' blocked' : '')
              }
              onClick={() => selectDay(iso, day)}
            >
              {day}
            </button>
          );
        })}
      </div>
      {blockedDay !== undefined && (
        <div className="cal-legend">
          <span className="cal-dot blocked" /> Maintenance nights ({blockedDay}–{blockedDay + 1})
        </div>
      )}
    </div>
  );
}
