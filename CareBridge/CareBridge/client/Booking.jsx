import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  MapPin,
  ShieldCheck,
  UserRound,
  Stethoscope,
} from 'lucide-react';
import {
  useApp,
  requireCatalog,
  Field,
  Failure,
  Busy,
  api,
  msg,
  dateKey,
  dateText,
  timeText,
  money,
  DeptIcon,
  Empty,
} from './core';
import { Photo } from './Doctors';
const stages = ['Department', 'Specialist', 'Date & time', 'Patient details', 'Review'];
export default requireCatalog(function Booking() {
  const { catalog, user, reload, notify } = useApp(),
    [params] = useSearchParams(),
    navigate = useNavigate(),
    initial = catalog.doctors.find((d) => d._id === params.get('doctor')),
    preSlot = initial?.slots.find((s) => s._id === params.get('slot'));
  const [department, setDepartment] = useState(initial?.departmentId || ''),
    [doctorId, setDoctor] = useState(initial?._id || ''),
    [day, setDay] = useState(preSlot ? dateKey(preSlot.start) : ''),
    [slotId, setSlot] = useState(preSlot?._id || ''),
    [step, setStep] = useState(preSlot ? 3 : initial ? 2 : 0),
    [name, setName] = useState(user?.name || ''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [receipt, setReceipt] = useState(null);
  const d = catalog.doctors.find((v) => v._id === doctorId),
    dep = catalog.departments.find((v) => v._id === department),
    slot = d?.slots.find((v) => v._id === slotId),
    days = [...new Set(d?.slots.map((s) => dateKey(s.start)) || [])];
  const next = () => {
    setError('');
    setStep((s) => s + 1);
  };
  const target =
    '/book?doctor=' + encodeURIComponent(doctorId) + '&slot=' + encodeURIComponent(slotId);
  async function confirm() {
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/appointments', { slotId, patientName: name.trim() });
      setReceipt(r.data);
      notify('Appointment confirmed.');
      await reload();
    } catch (e) {
      setError(msg(e));
      if (e.response?.status === 409) {
        await reload();
        setStep(2);
        setSlot('');
      }
    } finally {
      setBusy(false);
    }
  }
  if (receipt)
    return (
      <main id="main" className="wrap page">
        <div className="success-panel">
          <CheckCircle2 size={48} />
          <h1>Appointment confirmed</h1>
          <p>Your visit with {receipt.doctorName} is booked.</p>
          <b className="booking-id">{receipt._id}</b>
          <dl>
            <dt>Appointment</dt>
            <dd>
              {dateText(receipt.start)} · {timeText(receipt.start)} IST
            </dd>
            <dt>Patient</dt>
            <dd>{receipt.patientName}</dd>
            <dt>Consultation fee</dt>
            <dd>{money(receipt.fee)}</dd>
          </dl>
          <div className="action-row">
            <Link className="btn" to="/dashboard/upcoming">
              View appointment
            </Link>
            <a
              className="btn secondary"
              href={'/api/appointments/' + receipt._id + '/receipt'}
              download
            >
              <Download size={16} />
              Receipt
            </a>
          </div>
        </div>
      </main>
    );
  if (user && user.role !== 'patient')
    return (
      <main id="main" className="wrap page">
        <Empty title="Patient account required">
          Staff accounts manage appointments through the{' '}
          <Link to="/dashboard">staff dashboard</Link>.
        </Empty>
      </main>
    );
  return (
    <main id="main" className="wrap page">
      <div className="eyebrow">
        <span className="line" />
        APPOINTMENT BOOKING
      </div>
      <h1>Book an appointment</h1>
      <p className="intro">Choose your specialist and reserve a convenient time.</p>
      <ol className="stepper">
        {stages.map((v, i) => (
          <li
            key={v}
            className={i <= step ? 'current' : ''}
            aria-current={i === step ? 'step' : undefined}
          >
            <span>{i < step ? <Check size={14} /> : i + 1}</span>
            {v}
          </li>
        ))}
      </ol>
      <div className="booking-layout">
        <section className="panel">
          <h2>
            {
              [
                'Choose a department',
                'Choose your specialist',
                'Select a date and time',
                'Patient details',
                'Review your appointment',
              ][step]
            }
          </h2>
          {error && <Failure error={error} />}
          {step === 0 && (
            <div className="pick-grid">
              {catalog.departments.map((v) => (
                <button
                  className={'pick ' + (department === v._id ? 'selected' : '')}
                  key={v._id}
                  onClick={() => {
                    setDepartment(v._id);
                    setDoctor('');
                    setDay('');
                    setSlot('');
                    next();
                  }}
                >
                  <DeptIcon name={v.icon} />
                  {v.name}
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="form-stack">
              {catalog.doctors
                .filter((v) => v.departmentId === department)
                .map((v) => (
                  <button
                    className="doctor-pick"
                    key={v._id}
                    onClick={() => {
                      setDoctor(v._id);
                      setDay('');
                      setSlot('');
                      next();
                    }}
                  >
                    <Photo doctor={v} />
                    <span>
                      <b>{v.name}</b>
                      <small>
                        {v.qualification} · {money(v.fee)}
                      </small>
                    </span>
                  </button>
                ))}
              {!catalog.doctors.some((v) => v.departmentId === department) && (
                <Empty title="No specialists listed">Please choose another department.</Empty>
              )}
            </div>
          )}
          {step === 2 && (
            <>
              <p>Available times are shown in IST (UTC+05:30).</p>
              {days.length ? (
                <>
                  <div className="day-choices">
                    {days.map((v) => (
                      <button
                        className={'day choice ' + (day === v ? 'selected' : '')}
                        key={v}
                        onClick={() => {
                          setDay(v);
                          setSlot('');
                        }}
                      >
                        <small>{dateText(v + 'T12:00:00Z', { weekday: 'short' })}</small>
                        <b>{dateText(v + 'T12:00:00Z', { month: 'short', day: 'numeric' })}</b>
                      </button>
                    ))}
                  </div>
                  {day && (
                    <>
                      <h3>Available times</h3>
                      <div className="choices">
                        {d.slots
                          .filter((v) => dateKey(v.start) === day)
                          .map((s) => (
                            <button
                              key={s._id}
                              onClick={() => setSlot(s._id)}
                              className={'choice ' + (slotId === s._id ? 'selected' : '')}
                            >
                              {timeText(s.start)}
                            </button>
                          ))}
                      </div>
                    </>
                  )}
                  <button className="btn" disabled={!slot} onClick={next}>
                    Continue
                  </button>
                </>
              ) : (
                <Empty title="No open appointments">
                  Choose a different specialist or check back later.
                </Empty>
              )}
            </>
          )}
          {step === 3 &&
            (!user ? (
              <>
                <p>
                  Sign in to securely confirm your patient details. Your selected time will carry
                  over.
                </p>
                <Link className="btn" to={'/login?next=' + encodeURIComponent(target)}>
                  Sign in to continue
                </Link>
              </>
            ) : (
              <form
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  next();
                }}
              >
                <Field label="Patient’s full name">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={90}
                  />
                </Field>
                <p className="hint">Use a fictional name for this demonstration.</p>
                <button className="btn" disabled={name.trim().length < 2}>
                  Review appointment
                </button>
              </form>
            ))}
          {step === 4 && (
            <>
              <p>Confirm the details below to reserve your appointment.</p>
              <dl>
                <dt>Patient</dt>
                <dd>{name}</dd>
                <dt>Specialist</dt>
                <dd>{d?.name}</dd>
                <dt>Department</dt>
                <dd>{dep?.name}</dd>
                <dt>When</dt>
                <dd>
                  {slot
                    ? dateText(slot.start) + ' · ' + timeText(slot.start) + ' IST'
                    : 'Slot no longer available'}
                </dd>
                <dt>Consultation fee</dt>
                <dd>{money(d?.fee)}</dd>
              </dl>
              <button className="btn" disabled={busy || !slot} onClick={confirm}>
                <Busy busy={busy}>Confirm appointment</Busy>
              </button>
            </>
          )}
          {step > 0 && (
            <button
              className="back-btn"
              disabled={busy}
              onClick={() => {
                setStep(step - 1);
                setError('');
              }}
            >
              Back
            </button>
          )}
        </section>
        <aside className="panel summary">
          <div className="eyebrow">YOUR VISIT</div>
          <h3>Appointment summary</h3>
          <p>
            <Stethoscope />
            {d?.name || 'Specialist to be selected'}
          </p>
          <p>
            <CalendarDays />
            {slot
              ? dateText(slot.start) + ' · ' + timeText(slot.start)
              : 'Date and time to be selected'}
          </p>
          <p>
            <MapPin />
            CareBridge, Bengaluru
          </p>
          {d && (
            <div className="summary-fee">
              Consultation fee <b>{money(d.fee)}</b>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
});
