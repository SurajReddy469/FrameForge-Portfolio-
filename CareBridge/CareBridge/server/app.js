import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomUUID, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z, ZodError } from 'zod';
import { authRoutes, guard, fail, publicUser, nameField, emailField } from './auth.js';

const id = z.string().min(1).max(120);
const when = z.string().datetime();
const activeVisit = (a) => ['confirmed', 'pending'].includes(a.status);
const now = () => new Date().toISOString();
const upcoming = (s) => s.open && !s.bookingId && s.start > now();
const doctorFields = z.object({
  name: nameField,
  departmentId: id,
  qualification: z.string().trim().min(2).max(120),
  experience: z.number().int().min(0).max(70),
  fee: z.number().int().min(0).max(100000),
  bio: z.string().trim().max(450),
});
const notice = (tx, userId, text) =>
  tx.add('notifications', { _id: randomUUID(), userId, text, read: false, createdAt: now() });
function checkOwner(u, a) {
  if (
    !a ||
    (u.role === 'patient' && a.patientId !== u._id) ||
    (u.role === 'doctor' && a.doctorId !== u.doctorId)
  )
    fail(404, 'Appointment not found.');
}
async function claim(tx, slotId, bookingId) {
  const slot = await tx.one('slots', { _id: slotId });
  if (!slot || !upcoming(slot)) fail(409, 'That time is no longer available. Choose another slot.');
  const d = await tx.one('doctors', { _id: slot.doctorId, active: true });
  if (!d) fail(409, 'This doctor is unavailable.');
  const dep = await tx.one('departments', { _id: d.departmentId, active: true });
  if (!dep) fail(409, 'This department is unavailable.');
  if (!(await tx.edit('slots', { _id: slotId, open: true, bookingId: null }, { bookingId })))
    fail(409, 'That time has just been booked.');
  return { slot, d };
}
export function createApp(db, config) {
  const app = express();
  app.disable('x-powered-by');
  if (config.proxyHops) app.set('trust proxy', config.proxyHops);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:'],
          'style-src': ["'self'", "'unsafe-inline'"],
          'upgrade-insecure-requests': config.production ? [] : null,
        },
      },
      strictTransportSecurity: config.production ? undefined : false,
    }),
  );
  app.use('/api', express.json({ limit: '20kb' }), (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.headers.origin && req.headers.origin !== config.origin)
        fail(403, 'Request origin rejected.');
      if (
        req.headers['sec-fetch-site'] === 'cross-site' ||
        req.headers['x-carebridge-request'] !== '1'
      )
        fail(403, 'Request verification failed.');
    }
    next();
  });
  const limit = (n, windowMs) =>
    rateLimit({
      windowMs,
      limit: n,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { message: 'Too many requests. Please try again later.' },
    });
  app.use('/api', limit(500, 60000));
  authRoutes(app, db, config, limit(config.test ? 500 : 30, 15 * 60000));
  app.get('/api/catalog', async (req, res) => {
    const [deps, docs, all] = await Promise.all([
      db.list('departments', { active: true }),
      db.list('doctors', { active: true }),
      db.list('slots', { open: true }),
    ]);
    const slots = all.filter(upcoming).sort((a, b) => a.start.localeCompare(b.start));
    res.json({
      departments: deps,
      doctors: docs
        .filter((d) => deps.some((v) => v._id === d.departmentId))
        .map((d) => ({
          ...d,
          slots: slots
            .filter((s) => s.doctorId === d._id)
            .slice(0, 100)
            .map((s) => ({ _id: s._id, start: s.start })),
        })),
    });
  });
  app.get('/api/appointments', guard(), async (req, res) => {
    const u = req.user;
    const filter =
      u.role === 'admin'
        ? {}
        : u.role === 'doctor'
          ? { doctorId: u.doctorId }
          : { patientId: u._id };
    res.json(
      (await db.list('appointments', filter)).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    );
  });
  app.post('/api/appointments', guard('patient'), async (req, res) => {
    const { slotId, patientName } = z
      .object({ slotId: id, patientName: nameField })
      .strict()
      .parse(req.body);
    const a = await db.transaction(async (tx) => {
      const _id = 'CB-' + randomUUID().replaceAll('-', '').slice(0, 14).toUpperCase(),
        { slot, d } = await claim(tx, slotId, _id);
      const row = {
        _id,
        slotId,
        patientName,
        patientId: req.user._id,
        doctorId: d._id,
        doctorName: d.name,
        departmentId: d.departmentId,
        fee: d.fee,
        start: slot.start,
        createdAt: now(),
        status: 'confirmed',
        reserved: true,
      };
      await tx.add('appointments', row);
      await notice(
        tx,
        req.user._id,
        'Your appointment with ' + d.name + ' is confirmed. Booking ' + _id + '.',
      );
      return row;
    });
    res.status(201).json(a);
  });
  app.patch('/api/appointments/:id', guard(), async (req, res) => {
    const input = z
      .discriminatedUnion('action', [
        z.object({ action: z.literal('cancel') }),
        z.object({ action: z.literal('reschedule'), slotId: id }),
        z.object({ action: z.literal('status'), status: z.enum(['confirmed', 'completed']) }),
      ])
      .parse(req.body);
    const row = await db.transaction(async (tx) => {
      const a = await tx.one('appointments', { _id: req.params.id });
      checkOwner(req.user, a);
      if (!activeVisit(a)) fail(409, 'This appointment is already closed.');
      let changes;
      if (input.action === 'reschedule') {
        if (req.user.role === 'doctor')
          fail(403, 'Only patients or administrators can reschedule.');
        if (a.start <= now()) fail(409, 'This appointment has already started.');
        const { slot } = await claim(tx, input.slotId, a._id);
        if (slot.doctorId !== a.doctorId) fail(400, 'Choose a time with the same doctor.');
        await tx.edit('slots', { _id: a.slotId, bookingId: a._id }, { bookingId: null });
        changes = { slotId: slot._id, start: slot.start, status: 'confirmed' };
      } else if (input.action === 'cancel') {
        if (a.start <= now() && req.user.role === 'patient')
          fail(409, 'This appointment has already started.');
        await tx.edit('slots', { _id: a.slotId, bookingId: a._id }, { bookingId: null });
        changes = { status: 'cancelled', reserved: false };
      } else {
        if (req.user.role === 'patient') fail(403, 'Only clinical staff can update visit status.');
        if (input.status === 'completed' && a.start > now())
          fail(400, 'The appointment has not started yet.');
        changes = { status: input.status };
      }
      const result = await tx.edit('appointments', { _id: a._id }, changes);
      await notice(
        tx,
        a.patientId,
        'Booking ' +
          a._id +
          ' was ' +
          (input.action === 'reschedule' ? 'rescheduled' : changes.status) +
          '.',
      );
      return result;
    });
    res.json(row);
  });
  app.get('/api/appointments/:id/receipt', guard(), async (req, res) => {
    const a = await db.one('appointments', { _id: req.params.id });
    checkOwner(req.user, a);
    const date = new Date(a.start).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'long',
      timeStyle: 'short',
    });
    res
      .attachment(a._id + '-receipt.txt')
      .type('text/plain')
      .send(
        [
          'CareBridge | Appointment receipt',
          'Fictional demonstration booking',
          '',
          a._id,
          'Patient: ' + a.patientName,
          'Doctor: ' + a.doctorName,
          'Appointment: ' + date + ' IST',
          'Consultation fee: INR ' + a.fee,
          'Status: ' + a.status,
          'Booked: ' + a.createdAt,
          'This document confirms scheduling only.',
        ].join('\n'),
      );
  });
  app.get('/api/notifications', guard(), async (req, res) =>
    res.json(
      (await db.list('notifications', { userId: req.user._id })).sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt),
      ),
    ),
  );
  app.post('/api/notifications/read', guard(), async (req, res) => {
    await db.transaction(async (tx) => {
      for (const n of await tx.list('notifications', { userId: req.user._id, read: false }))
        await tx.edit('notifications', { _id: n._id }, { read: true });
    });
    res.sendStatus(204);
  });
  app.patch('/api/profile', guard(), async (req, res) => {
    const fields = z
      .object({ name: nameField.optional(), reminders: z.boolean().optional() })
      .strict()
      .parse(req.body);
    res.json(publicUser(await db.edit('users', { _id: req.user._id }, fields)));
  });
  app.get('/api/staff/slots/:doctorId', guard('doctor', 'admin'), async (req, res) => {
    if (req.user.role === 'doctor' && req.params.doctorId !== req.user.doctorId)
      fail(403, 'Choose your own schedule.');
    res.json(
      (await db.list('slots', { doctorId: req.params.doctorId }))
        .filter((s) => s.start > now())
        .sort((a, b) => a.start.localeCompare(b.start)),
    );
  });
  app.post('/api/staff/slots', guard('doctor', 'admin'), async (req, res) => {
    const { doctorId, start, open } = z
      .object({ doctorId: id, start: when, open: z.boolean() })
      .parse(req.body);
    if (req.user.role === 'doctor' && doctorId !== req.user.doctorId)
      fail(403, 'Choose your own schedule.');
    const date = new Date(start);
    if (date <= new Date() || date > Date.now() + 366 * 86400000)
      fail(400, 'Choose a future time within a year.');
    const timestamp = date.toISOString(),
      _id = doctorId + '@' + timestamp;
    await db.transaction(async (tx) => {
      if (!(await tx.one('doctors', { _id: doctorId, active: true })))
        fail(404, 'Doctor unavailable.');
      const s = await tx.one('slots', { _id });
      if (s?.bookingId) fail(409, 'This slot has a booking.');
      if (s) await tx.edit('slots', { _id, bookingId: null }, { open });
      else await tx.add('slots', { _id, doctorId, start: timestamp, open, bookingId: null });
    });
    res.sendStatus(204);
  });
  app.get('/api/staff/doctors', guard('admin', 'doctor'), async (req, res) =>
    res.json(
      await db.list('doctors', req.user.role === 'doctor' ? { _id: req.user.doctorId } : {}),
    ),
  );
  app.post('/api/staff/doctors', guard('admin'), async (req, res) => {
    const fields = doctorFields.extend({ email: emailField }).parse(req.body);
    const { email, ...profile } = fields;
    const _id = randomUUID(),
      hash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
    await db.transaction(async (tx) => {
      if (!(await tx.one('departments', { _id: profile.departmentId, active: true })))
        fail(400, 'Choose an active department.');
      await tx.add('doctors', {
        _id,
        ...profile,
        active: true,
        photo: '/images/doctor-placeholder.svg',
      });
      await tx.add('users', {
        _id: randomUUID(),
        email,
        name: profile.name,
        role: 'doctor',
        doctorId: _id,
        active: true,
        passwordHash: hash,
        reminders: true,
      });
    });
    res.status(201).json({ _id });
  });
  app.patch('/api/staff/doctors/:id', guard('doctor', 'admin'), async (req, res) => {
    const doctorId = req.params.id;
    if (req.user.role === 'doctor' && doctorId !== req.user.doctorId)
      fail(403, 'Choose your own profile.');
    const fields = (
      req.user.role === 'doctor'
        ? doctorFields.pick({ name: true, qualification: true, bio: true })
        : doctorFields.extend({ active: z.boolean() })
    )
      .partial()
      .strict()
      .parse(req.body);
    await db.transaction(async (tx) => {
      if (
        fields.departmentId &&
        !(await tx.one('departments', { _id: fields.departmentId, active: true }))
      )
        fail(400, 'Choose an active department.');
      if (!(await tx.edit('doctors', { _id: doctorId }, fields))) fail(404, 'Doctor not found.');
      const u = await tx.one('users', { doctorId, role: 'doctor' });
      if (u) {
        const updates = {};
        if (fields.name) updates.name = fields.name;
        if (fields.active !== undefined) updates.active = fields.active;
        if (Object.keys(updates).length) await tx.edit('users', { _id: u._id }, updates);
        if (fields.active === false) await tx.remove('sessions', { userId: u._id });
      }
    });
    res.sendStatus(204);
  });
  app.get('/api/admin/departments', guard('admin'), async (req, res) =>
    res.json(await db.list('departments')),
  );
  app.post('/api/admin/departments', guard('admin'), async (req, res) => {
    const fields = z
      .object({ name: nameField, description: z.string().trim().min(3).max(120) })
      .parse(req.body);
    res
      .status(201)
      .json(
        await db.add('departments', {
          _id: randomUUID(),
          ...fields,
          active: true,
          icon: 'Stethoscope',
        }),
      );
  });
  app.patch('/api/admin/departments/:id', guard('admin'), async (req, res) => {
    const fields = z
      .object({
        name: nameField.optional(),
        description: z.string().trim().min(3).max(120).optional(),
        active: z.boolean().optional(),
      })
      .strict()
      .parse(req.body);
    if (!(await db.edit('departments', { _id: req.params.id }, fields)))
      fail(404, 'Department not found.');
    res.sendStatus(204);
  });
  app.get('/api/admin/patients', guard('admin'), async (req, res) =>
    res.json(
      (await db.list('users', { role: 'patient' })).map((u) => ({
        ...publicUser(u),
        active: u.active,
      })),
    ),
  );
  app.patch('/api/admin/patients/:id', guard('admin'), async (req, res) => {
    const fields = z.object({ active: z.boolean() }).strict().parse(req.body);
    await db.transaction(async (tx) => {
      if (!(await tx.edit('users', { _id: req.params.id, role: 'patient' }, fields)))
        fail(404, 'Patient not found.');
      if (!fields.active) await tx.remove('sessions', { userId: req.params.id });
    });
    res.sendStatus(204);
  });
  app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
  app.use((e, req, res, next) => {
    const duplicate = e.code === 11000 || String(e.message).includes('UNIQUE constraint');
    const status = e instanceof ZodError ? 400 : duplicate ? 409 : e.status || 500;
    res
      .status(status)
      .json({
        message:
          e instanceof ZodError
            ? 'Please check ' + (e.issues[0]?.path.join('.') || 'the form') + '.'
            : duplicate
              ? 'This record or appointment already exists.'
              : status >= 500
                ? 'Unable to complete your request. Please try again.'
                : e.message,
      });
  });
  return app;
}
