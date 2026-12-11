import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Clock3,
  Search,
  SlidersHorizontal,
  BriefcaseMedical,
  GraduationCap,
  ChevronRight,
  MapPin,
  Stethoscope,
  IndianRupee,
} from 'lucide-react';
import {
  useApp,
  DeptIcon,
  money,
  dateText,
  timeText,
  dateKey,
  requireCatalog,
  Empty,
  Field,
} from './core';
export function Photo({ doctor, className = '' }) {
  return (
    <img
      loading="lazy"
      className={className}
      src={doctor.photo}
      alt={doctor.name + ', fictional clinician'}
      onError={(e) => {
        if (!e.target.src.endsWith('doctor-placeholder.svg'))
          e.target.src = '/images/doctor-placeholder.svg';
      }}
    />
  );
}
export function DoctorCard({ doctor: d }) {
  const { catalog } = useApp(),
    dep = catalog.departments.find((v) => v._id === d.departmentId),
    s = d.slots?.[0];
  return (
    <article className="doctor-card">
      <div className="doctor-photo">
        <Photo doctor={d} />
        <span className="specialty-tag">{dep?.name || 'Specialist'}</span>
      </div>
      <div className="doctor-content">
        <h3>
          <Link to={'/doctors/' + d._id}>{d.name}</Link>
        </h3>
        <p className="qual">{d.qualification}</p>
        <div className="doctor-meta">
          <span>
            <BriefcaseMedical size={15} />
            {d.experience} years
          </span>
          <span>{money(d.fee)} / visit</span>
        </div>
        <div className="availability">
          <Clock3 size={15} />
          {s
            ? dateText(s.start, { month: 'short', day: 'numeric' }) +
              ' · ' +
              timeText(s.start) +
              ' IST'
            : 'No open slots'}
        </div>
        <div className="card-actions">
          <Link className="btn secondary" to={'/doctors/' + d._id}>
            View Profile
          </Link>
          <Link className="btn" to={'/book?doctor=' + d._id}>
            Book Appointment
          </Link>
        </div>
      </div>
    </article>
  );
}
export const Directory = requireCatalog(function Directory() {
  const { catalog } = useApp(),
    [params, setParams] = useSearchParams();
  const q = params.get('q') || '',
    dep = params.get('department') || '',
    avail = params.get('availability') || '',
    sort = params.get('sort') || '',
    years = params.get('years') || '',
    fee = params.get('fee') || '';
  function set(k, v) {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  }
  const specialtyNames = new Map(catalog.departments.map((item) => [item._id, item.name]));
  const today = dateKey(Date.now()),
    docs = catalog.doctors
      .filter((d) => {
        const name = specialtyNames.get(d.departmentId) || '';
        return (
          (!dep || d.departmentId === dep) &&
          (!years || d.experience >= Number(years)) &&
          (!fee || d.fee <= Number(fee)) &&
          (!avail || d.slots.some((s) => avail === 'open' || dateKey(s.start) === today)) &&
          (d.name + ' ' + name + ' ' + d.bio).toLowerCase().includes(q.toLowerCase().trim())
        );
      })
      .sort((a, b) => {
        switch (sort) {
          case 'specialty':
            return specialtyNames.get(a.departmentId).localeCompare(specialtyNames.get(b.departmentId));
          case 'fee':
            return a.fee - b.fee;
          case 'experience':
            return b.experience - a.experience;
          case 'available':
            return (a.slots[0]?.start || 'z').localeCompare(b.slots[0]?.start || 'z');
          default:
            return 0;
        }
      });
  return (
    <main id="main" className="wrap page">
      <div className="eyebrow">
        <span className="line" />
        SPECIALIST DIRECTORY
      </div>
      <h1>Find a doctor</h1>
      <p className="intro">Compare specialists, consultation fees and available appointments.</p>
      <div className="filters">
        <Field label="Search">
          <input
            value={q}
            onChange={(e) => set('q', e.target.value)}
            placeholder="Name or specialty"
          />
        </Field>
        <Field label="Department">
          <select value={dep} onChange={(e) => set('department', e.target.value)}>
            <option value="">All departments</option>
            {catalog.departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Availability">
          <select value={avail} onChange={(e) => set('availability', e.target.value)}>
            <option value="">Any availability</option>
            <option value="open">Has open slots</option>
            <option value="today">Available today</option>
          </select>
        </Field>
        <Field label="Experience">
          <select value={years} onChange={(e) => set('years', e.target.value)}>
            <option value="">Any experience</option>
            <option value="10">10+ years</option>
            <option value="15">15+ years</option>
          </select>
        </Field>
        <Field label="Consultation fee">
          <select value={fee} onChange={(e) => set('fee', e.target.value)}>
            <option value="">Any fee</option>
            <option value="600">Up to ₹600</option>
            <option value="800">Up to ₹800</option>
            <option value="1000">Up to ₹1,000</option>
          </select>
        </Field>
      </div>
      <div className="result-line">
        <b>
          {docs.length} specialist{docs.length === 1 ? '' : 's'}
        </b>
        <label>
          Sort by{' '}
          <select
            aria-label="Sort results"
            value={sort}
            onChange={(e) => set('sort', e.target.value)}
          >
            <option value="">Featured</option>
            <option value="specialty">Specialty A–Z</option>
            <option value="fee">Lowest fee</option>
            <option value="experience">Most experienced</option>
            <option value="available">Earliest availability</option>
          </select>
        </label>
        {params.size > 0 && (
          <button className="text-btn" onClick={() => setParams({})}>
            Clear filters
          </button>
        )}
      </div>
      {docs.length ? (
        <div className="doctors-grid">
          {docs.map((d) => (
            <DoctorCard doctor={d} key={d._id} />
          ))}
        </div>
      ) : (
        <Empty title="No matching doctors">Try another department or adjust your filters.</Empty>
      )}
    </main>
  );
});
export const Departments = requireCatalog(function Departments() {
  const { catalog } = useApp();
  return (
    <main id="main" className="wrap page">
      <div className="eyebrow">
        <span className="line" />
        OUR SPECIALTIES
      </div>
      <h1>Medical departments</h1>
      <p className="intro">Explore our departments and the specialists available for your visit.</p>
      <div className="department-grid">
        {catalog.departments.map((d, i) => (
          <Link
            className={'dept-card tint-' + (i % 6)}
            key={d._id}
            to={'/doctors?department=' + d._id}
          >
            <div className="dept-icon">
              <DeptIcon name={d.icon} />
            </div>
            <h3>{d.name}</h3>
            <p>{d.description}</p>
            <span className="text-link">
              Find a doctor <ChevronRight size={14} />
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
});
export const DoctorProfile = requireCatalog(function DoctorProfile() {
  const { id } = useParams(),
    { catalog } = useApp(),
    d = catalog.doctors.find((d) => d._id === id);
  if (!d)
    return (
      <main id="main" className="wrap page">
        <Empty title="Doctor unavailable">
          <Link to="/doctors">Explore other specialists</Link>
        </Empty>
      </main>
    );
  return (
    <main id="main" className="wrap page">
      <Link className="text-link" to="/doctors">
        Doctor directory
      </Link>
      <div className="profile-hero">
        <Photo doctor={d} />
        <div>
          <div className="eyebrow">
            {catalog.departments.find((s) => s._id === d.departmentId)?.name}
          </div>
          <h1>{d.name}</h1>
          <p>{d.qualification}</p>
          <p>{d.bio}.</p>
          <div className="profile-facts">
            <span>
              <BriefcaseMedical />
              {d.experience} years of experience
            </span>
            <span>
              <MapPin />
              CareBridge, Bengaluru
            </span>
            <span>
              <IndianRupee />
              {money(d.fee)} per consultation
            </span>
          </div>
          <Link className="btn" to={'/book?doctor=' + d._id}>
            <CalendarDays size={17} />
            Book Appointment
          </Link>
        </div>
      </div>
      <h2>Next available appointments</h2>
      <p>All times are in India Standard Time.</p>
      <div className="choices">
        {d.slots.slice(0, 8).map((s) => (
          <Link
            className="choice"
            key={s._id}
            to={'/book?doctor=' + d._id + '&slot=' + encodeURIComponent(s._id)}
          >
            {dateText(s.start)} · {timeText(s.start)}
          </Link>
        ))}
        {!d.slots.length && (
          <Empty title="No available appointments">Check back for new times.</Empty>
        )}
      </div>
    </main>
  );
});
