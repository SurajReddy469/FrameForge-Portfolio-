'use client';
import { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  CalendarDays,
  UsersRound,
  SlidersHorizontal,
  Search,
  Plus,
  Minus,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useDiscovery } from '@/lib/store';
import { defaults, isoDate, tomorrow, nights, type Filters } from '@/lib/discovery';
import { amenities, moods, propertyTypes, regions } from '@/lib/stays';
import { Dialog } from './Dialog';
import Calendar from './Calendar';
export function DateFields({
  a,
  b,
  change,
}: {
  a: string;
  b: string;
  change: (a: string, b: string) => void;
}) {
  const today = isoDate(new Date());
  return (
    <div className="date-fields">
      <label>
        Check-in
        <input
          type="date"
          value={a}
          min={today}
          onChange={(e) => {
            const v = e.target.value;
            change(v, v && b > v ? b : '');
          }}
        />
      </label>
      <label>
        Check-out
        <input
          type="date"
          value={b}
          min={a ? tomorrow(a) : tomorrow(today)}
          onChange={(e) => change(a, e.target.value)}
        />
      </label>
    </div>
  );
}
export function Stepper({
  value,
  onChange,
  max = 6,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
}) {
  return (
    <div className="stepper">
      <button
        type="button"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        aria-label="Remove one guest"
      >
        <Minus size={15} />
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="Add one guest"
      >
        <Plus size={15} />
      </button>
    </div>
  );
}
const concise = (v: string) =>
  new Date(v + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export default function SearchBar() {
  const { filters, apply, reset } = useDiscovery(),
    [draft, setDraft] = useState<Filters>(filters),
    [panel, setPanel] = useState(''),
    [error, setError] = useState('');
  const priorDraft = useRef<Filters>(filters);
  useEffect(() => setDraft(filters), [filters]);
  function change<K extends keyof Filters>(k: K, v: Filters[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
    setError('');
  }
  function open(p: string) {
    priorDraft.current = draft;
    setPanel(p);
    setError('');
  }
  function valid() {
    if (draft.checkIn || draft.checkOut) {
      if (
        !draft.checkIn ||
        !draft.checkOut ||
        draft.checkIn < isoDate(new Date()) ||
        nights(draft.checkIn, draft.checkOut) < 1 ||
        nights(draft.checkIn, draft.checkOut) > 30
      ) {
        setError('Choose a future stay of 1–30 nights, or clear both dates.');
        return false;
      }
    }
    if (draft.minPrice > draft.maxPrice) {
      setError('The minimum price must be below the maximum.');
      return false;
    }
    return true;
  }
  function search() {
    if (!valid()) {
      setPanel(draft.minPrice > draft.maxPrice ? 'filters' : 'dates');
      return;
    }
    apply(draft);
    setPanel('');
    requestAnimationFrame(() =>
      document.getElementById('stays')?.scrollIntoView({ behavior: 'smooth' }),
    );
  }
  const count =
    Number(!!draft.type) +
    Number(!!draft.mood) +
    draft.amenities.length +
    Number(draft.minPrice > 0 || draft.maxPrice < 400);
  return (
    <div className="search-wrap">
      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <label className="search-field destination">
          <MapPin />
          <span>
            <strong>Destination</strong>
            <input
              aria-label="Search destinations"
              list="destinations-list"
              placeholder={draft.region || 'Where to?'}
              value={draft.query}
              onChange={(e) => setDraft({ ...draft, query: e.target.value, region: '' })}
            />
          </span>
          <datalist id="destinations-list">
            {regions.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </label>
        <button type="button" className="search-field" onClick={() => open('dates')}>
          <CalendarDays />
          <span>
            <strong>Travel dates</strong>
            <small>
              {draft.checkIn && draft.checkOut
                ? concise(draft.checkIn) + ' – ' + concise(draft.checkOut)
                : 'Add dates'}
            </small>
          </span>
          <ChevronDown className="field-chevron" />
        </button>
        <button type="button" className="search-field" onClick={() => open('guests')}>
          <UsersRound />
          <span>
            <strong>Travelers</strong>
            <small>{draft.guests === 1 ? 'Add guests' : draft.guests + ' guests'}</small>
          </span>
          <ChevronDown className="field-chevron" />
        </button>
        <div className="search-actions">
          <button type="button" className="filter-btn" onClick={() => open('filters')}>
            <SlidersHorizontal size={17} />
            Filters{count > 0 ? ' (' + count + ')' : ''}
          </button>
          <button type="submit" className="search-submit">
            <Search size={16} />
            Find stays
          </button>
        </div>
      </form>
      {panel && (
        <Dialog
          title={
            panel === 'dates'
              ? 'Travel dates'
              : panel === 'guests'
                ? 'Travelers'
                : 'Refine your search'
          }
          close={() => {
            setDraft(priorDraft.current);
            setPanel('');
          }}
        >
          <div className="form-stack">
            {panel === 'dates' && (
              <>
                <DateFields
                  a={draft.checkIn}
                  b={draft.checkOut}
                  change={(a, b) => setDraft({ ...draft, checkIn: a, checkOut: b })}
                />
                <Calendar
                  checkIn={draft.checkIn}
                  checkOut={draft.checkOut}
                  onChange={(a, b) => setDraft({ ...draft, checkIn: a, checkOut: b })}
                />
                <p>Choose up to 30 nights to check sample availability.</p>
                <button
                  className="text-button"
                  onClick={() => setDraft({ ...draft, checkIn: '', checkOut: '' })}
                >
                  Clear dates
                </button>
              </>
            )}
            {panel === 'guests' && (
              <div className="label-row">
                <span>Number of guests</span>
                <Stepper value={draft.guests} onChange={(v) => change('guests', v)} />
              </div>
            )}
            {panel === 'filters' && (
              <>
                <fieldset>
                  <legend>Nightly price (USD)</legend>
                  <div className="date-fields">
                    <label>
                      Minimum
                      <input
                        type="number"
                        min={0}
                        max={400}
                        value={draft.minPrice}
                        onChange={(e) =>
                          change('minPrice', Math.max(0, Math.min(400, Number(e.target.value))))
                        }
                      />
                    </label>
                    <label>
                      Maximum
                      <input
                        type="number"
                        min={0}
                        max={400}
                        value={draft.maxPrice}
                        onChange={(e) =>
                          change('maxPrice', Math.max(0, Math.min(400, Number(e.target.value))))
                        }
                      />
                    </label>
                  </div>
                  <input
                    aria-label="Maximum nightly price"
                    type="range"
                    min={0}
                    max={400}
                    step={5}
                    value={draft.maxPrice}
                    onChange={(e) => change('maxPrice', Number(e.target.value))}
                  />
                </fieldset>
                <label>
                  Property type
                  <select value={draft.type} onChange={(e) => change('type', e.target.value)}>
                    <option value="">All property types</option>
                    {propertyTypes.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <fieldset>
                  <legend>Amenities</legend>
                  <div className="choices">
                    {amenities.map((a) => (
                      <button
                        className={draft.amenities.includes(a) ? 'selected' : ''}
                        type="button"
                        key={a}
                        aria-pressed={draft.amenities.includes(a)}
                        onClick={() =>
                          change(
                            'amenities',
                            draft.amenities.includes(a)
                              ? draft.amenities.filter((x) => x !== a)
                              : [...draft.amenities, a],
                          )
                        }
                      >
                        {draft.amenities.includes(a) && <Check size={13} />} {a}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Travel mood</legend>
                  <div className="choices">
                    {moods.map((m) => (
                      <button
                        className={draft.mood === m ? 'selected' : ''}
                        aria-pressed={draft.mood === m}
                        key={m}
                        onClick={() => change('mood', draft.mood === m ? '' : m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              {panel === 'filters' && (
                <button
                  className="text-button"
                  onClick={() => {
                    reset();
                    setDraft(defaults);
                    setPanel('');
                  }}
                >
                  Reset all
                </button>
              )}
              <button
                className="primary"
                onClick={() => {
                  if (panel === 'filters') search();
                  else if (valid()) setPanel('');
                }}
              >
                {panel === 'filters' ? 'Show stays' : 'Done'}
                <Check size={15} />
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
