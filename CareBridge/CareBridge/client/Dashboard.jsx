import React, { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarDays,
  History,
  Bell,
  UserRound,
  Settings,
  LogOut,
  UsersRound,
  Stethoscope,
  Layers3,
  Clock3,
  Menu,
  X,
  Download,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  CalendarCheck2,
  CalendarX,
  Activity,
  ClipboardList,
  Search,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import {
  api,
  useApp,
  msg,
  dateKey,
  dateText,
  timeText,
  money,
  Field,
  Failure,
  Empty,
  Skeleton,
  Busy,
  Modal,
} from './core';
import {
  ManageDoctors,
  ManageDepartments,
  ManagePatients,
  Availability,
  DoctorEdit,
} from './Manage';
const navs = {
  patient: [
    ['overview', 'Dashboard overview', LayoutDashboard],
    ['book', 'Book Appointment', CalendarPlus],
    ['upcoming', 'Upcoming Appointments', CalendarDays],
    ['history', 'Appointment History', History],
    ['notifications', 'Notifications', Bell],
    ['profile', 'My Profile', UserRound],
    ['settings', 'Settings', Settings],
  ],
  doctor: [
    ['overview', 'Dashboard overview', LayoutDashboard],
    ['today', 'Today’s appointments', CalendarCheck2],
    ['upcoming', 'Upcoming appointments', CalendarDays],
    ['availability', 'Manage availability', Clock3],
    ['history', 'Appointment history', History],
    ['profile', 'Doctor profile', UserRound],
    ['settings', 'Settings', Settings],
  ],
  admin: [
    ['overview', 'Dashboard overview', LayoutDashboard],
    ['appointments', 'Appointments', CalendarDays],
    ['doctors', 'Manage doctors', Stethoscope],
    ['patients', 'Manage patients', UsersRound],
    ['departments', 'Departments', Layers3],
    ['availability', 'Doctor availability', Clock3],
    ['profile', 'Admin profile', UserRound],
    ['settings', 'Settings', Settings],
  ],
};
export function useData(load, deps) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [rev, setRev] = useState(0);
  useEffect(() => {
    let active = true;
    setError('');
    setData(null);
    load()
      .then((data) => {
        if (active) setData(data);
      })
      .catch((e) => {
        if (active) setError(msg(e));
      });
    return () => {
      active = false;
    };
  }, [...deps, rev]);
  return { data, error, refresh: () => setRev((v) => v + 1) };
}
function State({ state, children }) {
  return state.error ? (
    <Failure error={state.error} retry={state.refresh} />
  ) : state.data == null ? (
    <Skeleton />
  ) : (
    children(state.data)
  );
}
export function Pager({ page, total, size = 8, onPage }) {
  const last = Math.max(1, Math.ceil(total / size));
  return (
    <div className="pager">
      <small>
        {total
          ? (page - 1) * size + 1 + '–' + Math.min(page * size, total) + ' of ' + total
          : '0 results'}
      </small>
      <span>
        <button
          className="icon-btn"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        {page} / {last}
        <button
          className="icon-btn"
          aria-label="Next page"
          disabled={page >= last}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </span>
    </div>
  );
}
export function Badge({ value }) {
  return <span className={'badge ' + value}>{value}</span>;
}
function AppointmentDialog({ appt: a, action, onClose, refresh }) {
  const { catalog, notify, reload } = useApp(),
    [slotId, setSlot] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const slots = catalog.doctors.find((d) => d._id === a.doctorId)?.slots || [];
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.patch('/appointments/' + a._id, {
        action: action === 'cancel' || action === 'reschedule' ? action : 'status',
        status: action,
        slotId: slotId || undefined,
      });
      await reload();
      notify('Appointment updated.');
      onClose();
      refresh();
    } catch (e) {
      setError(msg(e));
      setBusy(false);
    }
  }
  return (
    <Modal
      title={
        action === 'reschedule'
          ? 'Reschedule appointment'
          : action === 'cancel'
            ? 'Cancel this appointment?'
            : 'Update appointment status'
      }
      onClose={onClose}
    >
      <p>
        {a.doctorName} · {dateText(a.start)} · {timeText(a.start)} IST
      </p>
      <p className="hint">{a._id}</p>
      {error && <Failure error={error} />}
      <form className="form-stack" onSubmit={submit}>
        {action === 'reschedule' ? (
          <Field label="New appointment time">
            <select required value={slotId} onChange={(e) => setSlot(e.target.value)}>
              <option value="">Select an available time</option>
              {slots.map((s) => (
                <option key={s._id} value={s._id}>
                  {dateText(s.start)} · {timeText(s.start)} IST
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <p>
            {action === 'cancel'
              ? 'The reserved time will become available to other patients.'
              : 'Mark this appointment as ' + action + '?'}
          </p>
        )}
        <div className="action-row">
          <button
            className={'btn ' + (action === 'cancel' ? 'danger' : '')}
            disabled={busy || (action === 'reschedule' && !slotId)}
          >
            <Busy busy={busy}>{action === 'cancel' ? 'Cancel appointment' : 'Confirm change'}</Busy>
          </button>
          <button type="button" className="btn secondary" onClick={onClose}>
            Go back
          </button>
        </div>
      </form>
    </Modal>
  );
}
function Visits({ rows, refresh, compact = false }) {
  const { user } = useApp(),
    [q, setQ] = useState(''),
    [status, setStatus] = useState(''),
    [page, setPage] = useState(1),
    [modal, setModal] = useState(null),
    [detail, setDetail] = useState(null);
  const list = rows.filter(
      (a) =>
        (!status || a.status === status) &&
        (a._id + ' ' + a.doctorName + ' ' + a.patientName).toLowerCase().includes(q.toLowerCase()),
    ),
    n = compact ? 5 : 8,
    pg = Math.min(page, Math.max(1, Math.ceil(list.length / n)));
  return (
    <>
      {!compact && (
        <div className="toolbar">
          <input
            aria-label="Search appointments"
            placeholder="Search by name or booking ID"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <select
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {['confirmed', 'pending', 'completed', 'cancelled'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      {list.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{user.role === 'doctor' ? 'Patient' : 'Specialist'}</th>
                <th>Appointment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.slice((pg - 1) * n, pg * n).map((a) => {
                const active = ['pending', 'confirmed'].includes(a.status),
                  future = new Date(a.start) > new Date();
                return (
                  <tr key={a._id}>
                    <td>
                      <b>{user.role === 'doctor' ? a.patientName : a.doctorName}</b>
                      <small>{a._id}</small>
                    </td>
                    <td>
                      {dateText(a.start)}
                      <small>{timeText(a.start)} IST</small>
                    </td>
                    <td>
                      <Badge value={a.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button onClick={() => setDetail(a)}>Details</button>
                        {active && future && user.role !== 'doctor' && (
                          <button onClick={() => setModal({ appt: a, action: 'reschedule' })}>
                            Reschedule
                          </button>
                        )}
                        {active && (future || user.role !== 'patient') && (
                          <button onClick={() => setModal({ appt: a, action: 'cancel' })}>
                            Cancel
                          </button>
                        )}
                        {active &&
                          user.role !== 'patient' &&
                          (!future || a.status === 'pending') && (
                            <button
                              onClick={() =>
                                setModal({ appt: a, action: future ? 'confirmed' : 'completed' })
                              }
                            >
                              {future ? 'Confirm' : 'Complete'}
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty title="No appointments found">
          {user.role === 'patient' ? (
            <Link className="text-link" to="/book">
              Book an appointment
            </Link>
          ) : (
            'Appointments matching this view will appear here.'
          )}
        </Empty>
      )}
      {!compact && <Pager page={pg} total={list.length} size={n} onPage={setPage} />}
      {modal && <AppointmentDialog {...modal} onClose={() => setModal(null)} refresh={refresh} />}
      {detail && (
        <Modal title="Appointment details" onClose={() => setDetail(null)}>
          <Badge value={detail.status} />
          <dl>
            {[
              ['Booking ID', detail._id],
              ['Patient', detail.patientName],
              ['Specialist', detail.doctorName],
              ['Visit', dateText(detail.start) + ' · ' + timeText(detail.start) + ' IST'],
              ['Booked on', dateText(detail.createdAt)],
              ['Consultation fee', money(detail.fee)],
            ].map(([k, v]) => (
              <React.Fragment key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </React.Fragment>
            ))}
          </dl>
          <a
            className="btn secondary"
            href={'/api/appointments/' + detail._id + '/receipt'}
            download
          >
            <Download size={16} />
            Download receipt
          </a>
        </Modal>
      )}
    </>
  );
}
function Overview({ rows, refresh }) {
  const { user } = useApp(),
    admin = user.role === 'admin',
    staff = useData(
      async () =>
        admin
          ? Promise.all([api.get('/admin/patients'), api.get('/staff/doctors')]).then((r) =>
              r.map((v) => v.data.length),
            )
          : [0, 0],
      [admin],
    );
  const upcoming = rows
      .filter(
        (a) => a.start > new Date().toISOString() && ['confirmed', 'pending'].includes(a.status),
      )
      .sort((a, b) => a.start.localeCompare(b.start)),
    count = (s) => rows.filter((v) => v.status === s).length;
  const stats = admin
    ? [
        ['Patients', staff.data?.[0] ?? '…', UsersRound],
        ['Doctors', staff.data?.[1] ?? '…', Stethoscope],
        ['Appointments', rows.length, CalendarDays],
        ['Completed', count('completed'), CheckCircle2],
        ['Pending', count('pending'), Clock3],
        ['Cancelled', count('cancelled'), CalendarX],
      ]
    : [
        ['Upcoming', upcoming.length, CalendarDays],
        ['Completed', count('completed'), CheckCircle2],
        ['Cancelled', count('cancelled'), CalendarX],
      ];
  const days = Array.from({ length: 7 }, (_, i) => {
    const time = Date.now() + (i - 3) * 86400000,
      key = dateKey(time);
    return {
      day: dateText(time, { month: 'short', day: 'numeric' }),
      appointments: rows.filter((a) => dateKey(a.start) === key && a.status !== 'cancelled').length,
      cancelled: rows.filter((a) => dateKey(a.start) === key && a.status === 'cancelled').length,
    };
  });
  return (
    <>
      {staff.error && <Failure error={staff.error} retry={staff.refresh} />}
      <div className="stats">
        {stats.map(([title, value, Icon]) => (
          <article key={title}>
            <span>
              <Icon size={19} />
              {title}
            </span>
            <b>{value}</b>
          </article>
        ))}
      </div>
      {user.reminders && upcoming[0] && (
        <div className="callout">
          <CalendarCheck2 size={20} />
          <span>
            Next visit{' '}
            <b>
              {dateText(upcoming[0].start)} · {timeText(upcoming[0].start)} IST
            </b>{' '}
            with {user.role === 'doctor' ? upcoming[0].patientName : upcoming[0].doctorName}.
          </span>
        </div>
      )}
      {admin && (
        <section className="panel">
          <h2>Appointment activity</h2>
          <p className="hint">Visits by appointment date · seven-day view</p>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days}>
                <CartesianGrid vertical={false} stroke="#dce8e9" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                <Tooltip cursor={{ fill: '#eaf7f7' }} />
                <Bar
                  name="Appointments"
                  dataKey="appointments"
                  fill="#078b91"
                  radius={[5, 5, 0, 0]}
                />
                <Bar name="Cancelled" dataKey="cancelled" fill="#d99078" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
      <section className="panel">
        <div className="section-head">
          <h2>{admin ? 'Recent bookings' : 'Upcoming appointments'}</h2>
          <Link
            className="text-link"
            to={admin ? '/dashboard/appointments' : '/dashboard/upcoming'}
          >
            View all
          </Link>
        </div>
        <Visits rows={admin ? rows : upcoming} refresh={refresh} compact />
      </section>
    </>
  );
}
function Profile({ settings = false }) {
  const { user, setUser, notify, dark, setDark } = useApp(),
    [name, setName] = useState(user.name),
    [reminders, setReminders] = useState(user.reminders),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.patch('/profile', settings ? { reminders } : { name });
      setUser(data);
      notify('Changes saved.');
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel narrow">
      {error && <Failure error={error} />}
      <form className="form-stack" onSubmit={save}>
        {settings ? (
          <>
            <Field label="Appearance">
              <select
                value={dark ? 'dark' : 'light'}
                onChange={(e) => setDark(e.target.value === 'dark')}
              >
                <option value="light">Light mode</option>
                <option value="dark">Dark mode</option>
              </select>
            </Field>
            <label className="check">
              <input
                type="checkbox"
                checked={reminders}
                onChange={(e) => setReminders(e.target.checked)}
              />
              Show the next visit on my overview
            </label>
          </>
        ) : (
          <>
            <Field label="Full name">
              <input
                required
                minLength={2}
                maxLength={90}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </Field>
            <Field label="Email address">
              <input value={user.email} disabled />
            </Field>
            <Field label="Account role">
              <input disabled value={user.role} />
            </Field>
          </>
        )}
        <button className="btn" disabled={busy}>
          <Busy busy={busy}>Save changes</Busy>
        </button>
      </form>
    </section>
  );
}
function Notifications() {
  const s = useData(async () => (await api.get('/notifications')).data, []),
    { notify } = useApp(),
    [error, setError] = useState('');
  return (
    <State state={s}>
      {(rows) => (
        <div className="panel">
          {error && <Failure error={error} />}
          <div className="section-head">
            <h2>Appointment updates</h2>
            <button
              className="text-btn"
              disabled={!rows.some((n) => !n.read)}
              onClick={async () => {
                try {
                  await api.post('/notifications/read');
                  s.refresh();
                  notify('Notifications marked as read.');
                } catch (e) {
                  setError(msg(e));
                }
              }}
            >
              Mark all as read
            </button>
          </div>
          {rows.length ? (
            rows.map((n) => (
              <article key={n._id} className={'notification ' + (n.read ? '' : 'unread')}>
                <Bell size={18} />
                <div>
                  <b>{n.text}</b>
                  <small>
                    {dateText(n.createdAt)} · {timeText(n.createdAt)}
                  </small>
                </div>
              </article>
            ))
          ) : (
            <Empty title="No notifications yet">Your appointment updates will appear here.</Empty>
          )}
        </div>
      )}
    </State>
  );
}
export default function Dashboard() {
  const { user, logout, notify } = useApp(),
    { section = 'overview' } = useParams(),
    navigate = useNavigate(),
    [open, setOpen] = useState(false),
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState('');
  const routes = navs[user.role],
    current = routes.find(([key]) => key === section),
    s = useData(async () => (await api.get('/appointments')).data, [user._id, section]);
  useEffect(() => setOpen(false), [section]);
  const today = dateKey(Date.now()),
    now = new Date().toISOString();
  return (
    <main id="main" className="dashboard">
      <aside className={'sidebar ' + (open ? 'shown' : '')}>
        <div className="dash-identity">
          <span>
            {user.name
              .split(' ')
              .filter((v) => v !== 'Dr.')
              .map((v) => v[0])
              .slice(0, 2)
              .join('')}
          </span>
          <div>
            <b>{user.name}</b>
            <small>{user.role} workspace</small>
          </div>
        </div>
        <nav aria-label="Dashboard navigation">
          {routes.map(([key, label, Icon]) => (
            <Link
              key={key}
              className={key === section ? 'selected' : ''}
              to={key === 'book' ? '/book' : '/dashboard/' + key}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
          <button onClick={() => setConfirm(true)}>
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      </aside>
      <div className="dash-main">
        <button className="btn secondary dash-menu" onClick={() => setOpen(!open)}>
          <Menu size={17} />
          Dashboard menu
        </button>
        <div className="eyebrow">{user.role.toUpperCase()} WORKSPACE</div>
        <h1>{current?.[1] || 'Page unavailable'}</h1>
        {error && <Failure error={error} />}
        {section === 'overview' && (
          <State state={s}>{(rows) => <Overview rows={rows} refresh={s.refresh} />}</State>
        )}
        {['appointments', 'upcoming', 'history', 'today'].includes(section) && current && (
          <section className="panel">
            <State state={s}>
              {(rows) => (
                <Visits
                  refresh={s.refresh}
                  rows={rows
                    .filter(
                      (a) =>
                        section === 'appointments' ||
                        (section === 'today'
                          ? dateKey(a.start) === today
                          : section === 'upcoming'
                            ? a.start > now && ['confirmed', 'pending'].includes(a.status)
                            : a.start <= now || ['cancelled', 'completed'].includes(a.status)),
                    )
                    .sort((a, b) =>
                      section === 'upcoming' || section === 'today'
                        ? a.start.localeCompare(b.start)
                        : b.start.localeCompare(a.start),
                    )}
                />
              )}
            </State>
          </section>
        )}
        {section === 'profile' &&
          (user.role === 'doctor' ? <DoctorEdit /> : <Profile key="profile" />)}
        {section === 'settings' && <Profile key="settings" settings />}
        {section === 'notifications' && user.role === 'patient' && <Notifications />}
        {section === 'availability' && user.role !== 'patient' && <Availability />}
        {user.role === 'admin' && (
          <>
            {section === 'doctors' && <ManageDoctors />}
            {section === 'departments' && <ManageDepartments />}
            {section === 'patients' && <ManagePatients />}
          </>
        )}
        {!current && (
          <Link className="text-link" to="/dashboard">
            Return to overview
          </Link>
        )}
      </div>
      {confirm && (
        <Modal title="Sign out of CareBridge?" onClose={() => setConfirm(false)}>
          <div className="action-row">
            <button
              className="btn"
              onClick={async () => {
                try {
                  await logout();
                  navigate('/');
                } catch (e) {
                  setError(msg(e));
                  setConfirm(false);
                }
              }}
            >
              Sign out
            </button>
            <button className="btn secondary" onClick={() => setConfirm(false)}>
              Stay signed in
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
