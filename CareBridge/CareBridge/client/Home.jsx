import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Search,
  MapPin,
  HeartPulse,
  ShieldCheck,
  Clock3,
  Stethoscope,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Layers3,
  Hospital,
  Microscope,
  Activity,
  Plus,
  Check,
  Quote,
  Phone,
  ScanLine,
  CalendarCheck2,
  Building2,
  UsersRound,
  CheckCircle2,
} from 'lucide-react';
import { useApp, DeptIcon, money, timeText, dateText, requireCatalog } from './core';
import { DoctorCard } from './Doctors';
const faqs = [
  [
    'How do I book an appointment?',
    'Choose a department and doctor, select an open time, and sign in to confirm. Your dashboard will show your booking ID and receipt.',
  ],
  [
    'Can I change or cancel my appointment?',
    'Yes. Open Upcoming Appointments in your dashboard and choose Reschedule or Cancel before your scheduled time.',
  ],
  [
    'Where can I see consultation fees?',
    'Each doctor’s profile shows their consultation fee in INR. The booking review and appointment receipt display the same fee.',
  ],
  [
    'Are these appointments for a real hospital?',
    'CareBridge is a demonstration with fictional clinicians and appointment records. Please use fictional information when exploring it.',
  ],
];
function Home() {
  const { catalog } = useApp(),
    nav = useNavigate(),
    [term, setTerm] = useState(''),
    [dep, setDep] = useState(''),
    [page, setPage] = useState(0);
  const deps = catalog.departments,
    docs = catalog.doctors;
  const sorted = [...deps].sort(
    (a, b) =>
      [
        'cardiology',
        'neurology',
        'orthopedics',
        'pediatrics',
        'dermatology',
        'gynecology',
        'dental',
        'ophthalmology',
        'medicine',
        'ent',
      ].indexOf(a._id) -
      [
        'cardiology',
        'neurology',
        'orthopedics',
        'pediatrics',
        'dermatology',
        'gynecology',
        'dental',
        'ophthalmology',
        'medicine',
        'ent',
      ].indexOf(b._id),
  );
  const next = docs.flatMap((d) => d.slots.map((s) => s.start)).sort()[0];
  function search(e) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (term) q.set('q', term);
    if (dep) q.set('department', dep);
    nav('/doctors?' + q);
  }
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="line" />
              MULTISPECIALTY HOSPITAL
            </div>
            <h1>
              Better Care.
              <br />
              <em>Healthier Tomorrow.</em>
            </h1>
            <p>
              Find the right specialist, choose a time that works for you, and book your visit with
              CareBridge.
            </p>
            <div className="hero-buttons">
              <Link className="btn" to="/book">
                <CalendarDays size={18} />
                Book Appointment
              </Link>
              <Link className="btn secondary" to="/doctors">
                <Stethoscope size={18} />
                Explore Doctors
              </Link>
            </div>
            <div className="hero-trust">
              <span>
                <ShieldCheck size={16} /> Specialist care
              </span>
              <span>
                <Clock3 size={16} /> Online scheduling
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-mat" />
            <div className="hero-frame">
              <img
                fetchpriority="high"
                src="/images/hero.webp"
                alt="Doctor in a bright hospital consultation room"
              />
            </div>
            <div className="photo-card">
              <div className="photo-icon">
                <CalendarCheck2 size={23} />
              </div>
              <div>
                <small>Next available visit</small>
                <b>
                  {next
                    ? dateText(next, { month: 'short', day: 'numeric' }) + ' · ' + timeText(next)
                    : 'View schedules'}
                </b>
              </div>
              <span className="live-dot" />
            </div>
          </div>
        </div>
      </section>
      <div className="wrap search-wrap">
        <form className="finder" onSubmit={search}>
          <div className="finder-name">
            <Search size={22} />
            <label>
              <small>Find a doctor</small>
              <input
                aria-label="Doctor name or specialty"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Doctor name or specialty"
              />
            </label>
          </div>
          <div className="finder-dept">
            <Layers3 size={22} />
            <label>
              <small>Department</small>
              <select aria-label="Department" value={dep} onChange={(e) => setDep(e.target.value)}>
                <option value="">All departments</option>
                {deps.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button className="btn search-button">
            <Search size={17} />
            Search Doctors
          </button>
        </form>
      </div>
      <section className="wrap section dept-section">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <span className="line" />
              OUR SPECIALTIES
            </div>
            <h2>Explore departments</h2>
          </div>
          <Link className="text-link" to="/departments">
            View all departments <ChevronRight size={16} />
          </Link>
        </div>
        <div className="dept-row">
          {sorted.slice(page, page + 6).map((d, i) => (
            <Link
              to={'/doctors?department=' + d._id}
              className={'dept-card tint-' + ((page + i) % 6)}
              key={d._id}
            >
              <div className="dept-icon">
                <DeptIcon name={d.icon} size={30} />
              </div>
              <h3>{d.name}</h3>
              <small>
                {docs.filter((x) => x.departmentId === d._id).length} specialist
                {docs.filter((x) => x.departmentId === d._id).length === 1 ? '' : 's'}
              </small>
            </Link>
          ))}
        </div>
        {sorted.length > 6 && (
          <div className="rail-nav">
            <button
              className="icon-btn"
              disabled={page === 0}
              onClick={() => setPage(0)}
              aria-label="Previous departments"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              className="icon-btn"
              disabled={page > 0}
              onClick={() => setPage(Math.max(0, sorted.length - 6))}
              aria-label="Next departments"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </section>
      <section className="wash">
        <div className="wrap section">
          <div className="section-head">
            <div>
              <div className="eyebrow">
                <span className="line" />
                OUR CLINICAL TEAM
              </div>
              <h2>Meet our specialists</h2>
            </div>
            <Link className="text-link" to="/doctors">
              View all doctors <ChevronRight size={16} />
            </Link>
          </div>
          <div className="doctors-grid">
            {docs.slice(0, 3).map((d) => (
              <DoctorCard key={d._id} doctor={d} />
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section" id="about">
        <div className="about-grid">
          <img
            loading="lazy"
            src="/images/hospital.webp"
            alt="A bright, modern hospital interior"
          />
          <div>
            <div className="eyebrow">
              <span className="line" />
              WHY CAREBRIDGE
            </div>
            <h2>Care built around you</h2>
            <p>
              Our demonstration hospital brings specialist consultations and appointment management
              into one place.
            </p>
            {[
              [
                UsersRound,
                'A connected clinical team',
                'Explore ten departments and find a specialist for your visit.',
              ],
              [
                CalendarDays,
                'Flexible appointments',
                'Compare open times and manage changes from your dashboard.',
              ],
              [
                ShieldCheck,
                'Clear consultation fees',
                'Review your consultation fee before confirming your appointment.',
              ],
            ].map(([Icon, title, text]) => (
              <div className="feature" key={title}>
                <Icon />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="services" className="wash">
        <div className="wrap section">
          <div className="eyebrow">
            <span className="line" />
            HOSPITAL FACILITIES
          </div>
          <h2>Services at CareBridge</h2>
          <div className="services-grid">
            {[
              [
                Stethoscope,
                'Outpatient consultations',
                'In-person appointments across our medical departments.',
              ],
              [
                Microscope,
                'Diagnostic laboratory',
                'Sample collection and diagnostic testing facilities.',
              ],
              [
                ScanLine,
                'Medical imaging',
                'Imaging facilities for clinician-directed assessments.',
              ],
            ].map(([Icon, title, text]) => (
              <article className="service" key={title}>
                <Icon size={27} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="eyebrow">
          <span className="line" />
          PATIENT STORIES
        </div>
        <div className="section-head">
          <h2>The patient experience</h2>
          <small>Fictional demo testimonials</small>
        </div>
        <div className="testimonials">
          {[
            ['I could compare consultation times and see the fee before I booked.', 'Priya M.'],
            [
              'Moving my appointment took just a few clicks, and my updated receipt was ready.',
              'Kabir S.',
            ],
          ].map(([quote, person]) => (
            <figure key={person}>
              <Quote size={22} />
              <blockquote>“{quote}”</blockquote>
              <figcaption>
                {person} <span>· Fictional patient</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="wrap section faq" id="faq">
        <div>
          <div className="eyebrow">
            <span className="line" />
            PATIENT SUPPORT
          </div>
          <h2>
            Frequently asked
            <br />
            questions
          </h2>
        </div>
        <div>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={18} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
export default requireCatalog(Home);
