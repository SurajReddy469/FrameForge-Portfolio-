import React, { useState } from 'react';
import { Plus, CalendarPlus, Clock3 } from 'lucide-react';
import {
  api,
  useApp,
  Field,
  Failure,
  Empty,
  Modal,
  Busy,
  Skeleton,
  msg,
  dateText,
  timeText,
  dateKey,
  money,
} from './core';
import { useData, Pager, Badge } from './Dashboard';
function Loaded({ state, children }) {
  return state.error ? (
    <Failure error={state.error} retry={state.refresh} />
  ) : state.data === null ? (
    <Skeleton />
  ) : (
    children(state.data)
  );
}
function ManageList({ type, url, renderRow, form: Form }) {
  const s = useData(async () => (await api.get(url)).data, [url]),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState(''),
    [page, setPage] = useState(1),
    [edit, setEdit] = useState(null),
    [toggle, setToggle] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    { notify, reload } = useApp();
  async function refresh() {
    await reload();
    s.refresh();
  }
  async function change() {
    setBusy(true);
    setError('');
    try {
      await api.patch(url + '/' + toggle._id, { active: !toggle.active });
      setToggle(null);
      await refresh();
      notify(type + ' updated.');
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      {error && !toggle && <Failure error={error} />}
      <div className="toolbar">
        <input
          aria-label={'Search ' + type}
          placeholder={'Search ' + type.toLowerCase() + 's'}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        <select
          aria-label="Filter by status"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        {Form && (
          <button className="btn" onClick={() => setEdit({})}>
            <Plus size={16} />
            Add {type.toLowerCase()}
          </button>
        )}
      </div>
      <Loaded state={s}>
        {(items) => {
          const rows = items.filter(
              (i) =>
                (!filter || (filter === 'active') === i.active) &&
                (i.name + ' ' + (i.email || '') + ' ' + (i.description || ''))
                  .toLowerCase()
                  .includes(query.toLowerCase()),
            ),
            pg = Math.min(page, Math.max(1, Math.ceil(rows.length / 8)));
          return (
            <>
              {rows.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{type}</th>
                        <th>Details</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice((pg - 1) * 8, pg * 8).map((i) => (
                        <tr key={i._id}>
                          <td>
                            <b>{i.name}</b>
                          </td>
                          <td>{renderRow(i)}</td>
                          <td>
                            <Badge value={i.active ? 'active' : 'inactive'} />
                          </td>
                          <td>
                            <div className="row-actions">
                              {Form && <button onClick={() => setEdit(i)}>Edit</button>}
                              <button
                                onClick={() => {
                                  setToggle(i);
                                  setError('');
                                }}
                              >
                                {i.active ? 'Deactivate' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty title="No matching records">Adjust your search or filter.</Empty>
              )}
              <Pager total={rows.length} page={pg} onPage={setPage} />
            </>
          );
        }}
      </Loaded>
      {edit && Form && (
        <Modal
          title={(edit._id ? 'Edit ' : 'Add ') + type.toLowerCase()}
          onClose={() => setEdit(null)}
        >
          <Form
            entity={edit}
            onDone={async () => {
              setEdit(null);
              await refresh();
            }}
          />
        </Modal>
      )}
      {toggle && (
        <Modal
          title={(toggle.active ? 'Deactivate ' : 'Activate ') + toggle.name + '?'}
          onClose={() => setToggle(null)}
        >
          <p>
            {toggle.active
              ? 'This record will be marked inactive. Existing appointment history will be retained.'
              : 'This record will become active.'}
          </p>
          {error && <Failure error={error} />}
          <div className="action-row">
            <button className="btn" disabled={busy} onClick={change}>
              Confirm change
            </button>
            <button className="btn secondary" onClick={() => setToggle(null)}>
              Go back
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
function DoctorForm({ entity: d, onDone, own = false }) {
  const { catalog, notify, reload, user, setUser } = useApp(),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (!own) {
      values.fee = Number(values.fee);
      values.experience = Number(values.experience);
    }
    try {
      if (d._id) await api.patch('/staff/doctors/' + d._id, values);
      else await api.post('/staff/doctors', values);
      await reload();
      if (own) setUser({ ...user, name: values.name });
      notify('Doctor profile saved.');
      await onDone();
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack" onSubmit={save}>
      {error && <Failure error={error} />}
      <Field label="Doctor name">
        <input name="name" defaultValue={d.name} required minLength={2} maxLength={90} />
      </Field>
      {!d._id && (
        <>
          <Field label="Doctor account email">
            <input type="email" name="email" required />
          </Field>
          <small>The doctor can use password recovery to set their first password.</small>
        </>
      )}
      <Field label="Qualifications">
        <input
          required
          name="qualification"
          defaultValue={d.qualification}
          minLength={2}
          maxLength={120}
        />
      </Field>
      {!own && (
        <>
          <Field label="Department">
            <select name="departmentId" required defaultValue={d.departmentId || ''}>
              <option value="">Choose a department</option>
              {catalog.departments.map((v) => (
                <option value={v._id} key={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="pair">
            <Field label="Experience (years)">
              <input
                type="number"
                name="experience"
                min={0}
                max={70}
                required
                defaultValue={d.experience}
              />
            </Field>
            <Field label="Consultation fee (INR)">
              <input type="number" name="fee" min={0} max={100000} required defaultValue={d.fee} />
            </Field>
          </div>
        </>
      )}
      <Field label="Clinical interests">
        <textarea name="bio" rows="3" maxLength={450} defaultValue={d.bio} />
      </Field>
      <button className="btn" disabled={busy}>
        <Busy busy={busy}>Save doctor profile</Busy>
      </button>
    </form>
  );
}
function DepartmentForm({ entity: d, onDone }) {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    { notify } = useApp();
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (d._id) await api.patch('/admin/departments/' + d._id, fields);
      else await api.post('/admin/departments', fields);
      notify('Department saved.');
      await onDone();
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack" onSubmit={save}>
      {error && <Failure error={error} />}
      <Field label="Department name">
        <input name="name" defaultValue={d.name} minLength={2} maxLength={90} required />
      </Field>
      <Field label="Description">
        <input
          name="description"
          defaultValue={d.description}
          minLength={3}
          maxLength={120}
          required
        />
      </Field>
      <button disabled={busy} className="btn">
        <Busy busy={busy}>Save department</Busy>
      </button>
    </form>
  );
}
export function ManageDoctors() {
  return (
    <ManageList
      type="Doctor"
      url="/staff/doctors"
      form={DoctorForm}
      renderRow={(d) => (
        <>
          {d.qualification}
          <small>
            {d.experience} years · {money(d.fee)}
          </small>
        </>
      )}
    />
  );
}
export function ManageDepartments() {
  return (
    <ManageList
      type="Department"
      url="/admin/departments"
      form={DepartmentForm}
      renderRow={(d) => d.description}
    />
  );
}
export function ManagePatients() {
  return <ManageList type="Patient" url="/admin/patients" renderRow={(d) => d.email} />;
}
export function DoctorEdit() {
  const s = useData(async () => (await api.get('/staff/doctors')).data, []);
  return (
    <section className="panel narrow">
      <Loaded state={s}>
        {(docs) =>
          docs[0] ? (
            <DoctorForm key={docs[0]._id} entity={docs[0]} own onDone={s.refresh} />
          ) : (
            <Empty title="Doctor profile unavailable" />
          )
        }
      </Loaded>
    </section>
  );
}
export function Availability() {
  const { catalog, user, reload, notify } = useApp(),
    [doctor, setDoctor] = useState(
      user.role === 'doctor' ? user.doctorId : catalog.doctors[0]?._id || '',
    ),
    [day, setDay] = useState(dateKey(Date.now())),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [slot, setSlot] = useState(null);
  const s = useData(
    async () => (doctor ? (await api.get('/staff/slots/' + doctor)).data : []),
    [doctor],
  );
  async function save(data) {
    setBusy(true);
    setError('');
    try {
      await api.post('/staff/slots', { doctorId: doctor, ...data });
      s.refresh();
      await reload();
      setSlot(null);
      notify('Availability updated.');
    } catch (e) {
      setError(msg(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <div className="pair">
        {user.role === 'admin' && (
          <Field label="Doctor">
            <select value={doctor} onChange={(e) => setDoctor(e.target.value)}>
              {catalog.doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Schedule date (IST)">
          <input
            type="date"
            min={dateKey(Date.now())}
            value={day}
            onChange={(e) => setDay(e.target.value)}
            required
          />
        </Field>
      </div>
      {error && !slot && <Failure error={error} />}
      <h2 className="spaced">Appointment slots</h2>
      <Loaded state={s}>
        {(rows) => {
          const slots = rows.filter((v) => dateKey(v.start) === day);
          return slots.length ? (
            <div className="schedule-list">
              {slots.map((v) => (
                <div key={v._id}>
                  <b>
                    <Clock3 size={16} />
                    {timeText(v.start)}
                  </b>
                  <Badge value={v.bookingId ? 'booked' : v.open ? 'open' : 'closed'} />
                  <button
                    className="text-btn"
                    disabled={!!v.bookingId || busy}
                    onClick={() => setSlot(v)}
                  >
                    {v.open ? 'Close slot' : 'Open slot'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No future slots on this date">Add an appointment time below.</Empty>
          );
        }}
      </Loaded>
      <form
        className="toolbar add-time"
        onSubmit={(e) => {
          e.preventDefault();
          const time = new FormData(e.currentTarget).get('time');
          if (day)
            save({ start: new Date(day + 'T' + time + ':00+05:30').toISOString(), open: true });
        }}
      >
        <Field label="New time (IST)">
          <input type="time" name="time" required />
        </Field>
        <button className="btn" disabled={busy || !doctor || !day}>
          <CalendarPlus size={16} />
          Add time slot
        </button>
      </form>
      {slot && (
        <Modal
          title={slot.open ? 'Close this time slot?' : 'Open this time slot?'}
          onClose={() => setSlot(null)}
        >
          <p>
            {dateText(slot.start)} · {timeText(slot.start)} IST
          </p>
          {error && <Failure error={error} />}
          <button
            disabled={busy}
            className="btn"
            onClick={() => save({ start: slot.start, open: !slot.open })}
          >
            Confirm change
          </button>
        </Modal>
      )}
    </section>
  );
}
