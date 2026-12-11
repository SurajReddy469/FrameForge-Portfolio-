import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import { openLocal, openMongo } from '../server/storage.js';
import { seedCatalog, seedSlots, seedDemo } from '../server/seed.js';
import { createApp } from '../server/app.js';
let db, app, config, root, patient, doctor, admin, other, booking, dbName, password;
const uri = process.env.TEST_MONGO_URI;
const email = 'test-' + randomUUID() + '@example.test';
const send = (method, path, cookie, body) => {
  let r = request(app)
    [method]('/api' + path)
    .set('X-CareBridge-Request', '1');
  if (cookie) r = r.set('Cookie', cookie);
  if (body) r = r.send(body);
  return r;
};
const cookie = (r) => r.headers['set-cookie'][0].split(';')[0];
async function demo(role) {
  return cookie(await send('post', '/auth/demo', null, { role }).expect(200));
}
async function slots(doctorId = 'ananya') {
  return (await db.list('slots', { doctorId }))
    .filter((s) => s.start > new Date().toISOString() && s.open && !s.bookingId)
    .sort((a, b) => a.start.localeCompare(b.start));
}
before(async () => {
  root = await mkdtemp(join(tmpdir(), 'carebridge-test-'));
  dbName = 'carebridge_test_' + randomUUID().replaceAll('-', '');
  db = uri ? await openMongo(uri, dbName) : await openLocal(join(root, 'database.sqlite'));
  config = {
    origin: 'http://localhost:4300',
    production: false,
    demo: true,
    test: true,
    secret: randomBytes(48).toString('hex'),
    outbox: join(root, 'mail'),
  };
  await seedCatalog(db);
  await seedSlots(db);
  await seedDemo(db);
  app = createApp(db, config);
  password = randomBytes(20).toString('hex');
  doctor = await demo('doctor');
  admin = await demo('admin');
  other = await demo('patient');
});
after(async () => {
  await db?.close();
  if (uri && dbName) {
    const client = new MongoClient(uri);
    await client.connect();
    await client.db(dbName).dropDatabase();
    await client.close();
  }
  if (root) await rm(root, { recursive: true, force: true });
});
test('registration hashes the password, grants patient role and returns an HTTP-only session', async () => {
  const r = await send('post', '/auth/register', null, {
    name: 'Fictional Patient',
    email,
    password,
  }).expect(200);
  patient = cookie(r);
  assert.match(r.headers['set-cookie'][0], /HttpOnly/);
  assert.match(r.headers['set-cookie'][0], /SameSite=Strict/);
  assert.equal(r.body.role, 'patient');
  assert.equal(r.body.passwordHash, undefined);
  const user = await db.one('users', { email });
  assert.notEqual(user.passwordHash, password);
  assert.ok(await bcrypt.compare(password, user.passwordHash));
  assert.ok(await db.one('patients', { userId: user._id }));
  await send('post', '/auth/register', null, { name: 'Duplicate Patient', email, password }).expect(
    409,
  );
});
test('login, rejected credentials, logout and revocation of the original session', async () => {
  await send('post', '/auth/login', null, { email, password: 'incorrect password' }).expect(401);
  const r = await send('post', '/auth/login', null, { email, password }).expect(200),
    second = cookie(r);
  assert.equal((await send('get', '/session', second)).body.user.email, email);
  await send('post', '/auth/logout', second, {}).expect(204);
  await send('get', '/appointments', second).expect(401);
});
test('unauthenticated, cross-origin, role and input checks', async () => {
  await send('get', '/appointments').expect(401);
  await send('get', '/admin/patients', patient).expect(403);
  await send('get', '/admin/departments', doctor).expect(403);
  await send('post', '/appointments', admin, { slotId: 'x', patientName: 'Demo Patient' }).expect(
    403,
  );
  await send('post', '/auth/register', null, {
    name: 'Example',
    email: 'bad',
    password: 'short',
  }).expect(400);
  await send('post', '/auth/register', null, {
    name: 'Example',
    email: 'role@example.test',
    password,
    role: 'admin',
  }).expect(400);
  await request(app).post('/api/auth/logout').set('Cookie', patient).expect(403);
  await send('post', '/auth/logout', patient, {})
    .set('Origin', 'https://elsewhere.example')
    .expect(403);
});
test('simultaneous reservations produce exactly one confirmed visit, one notification and one occupied slot', async () => {
  const s = (await slots())[0];
  const body = { slotId: s._id, patientName: 'Fictional Patient' };
  const attempts = await Promise.all([
    send('post', '/appointments', patient, body),
    send('post', '/appointments', patient, body),
  ]);
  assert.deepEqual(attempts.map((r) => r.status).sort(), [201, 409]);
  booking = attempts.find((r) => r.status === 201).body;
  assert.match(booking._id, /^CB-[A-F0-9]{14}$/);
  assert.equal((await db.one('slots', { _id: s._id })).bookingId, booking._id);
  assert.equal((await db.list('notifications', { userId: booking.patientId })).length, 1);
  await assert.rejects(db.add('appointments', { ...booking, _id: 'CB-TEST-DUPLICATE' }));
});
test('receipts and patient, doctor and administrative access are scoped', async () => {
  const receipt = await send('get', '/appointments/' + booking._id + '/receipt', patient).expect(
    200,
  );
  assert.match(receipt.headers['content-disposition'], /attachment/);
  assert.ok(receipt.text.includes(booking._id));
  await send('get', '/appointments/' + booking._id + '/receipt', other).expect(404);
  await send('patch', '/appointments/' + booking._id, other, { action: 'cancel' }).expect(404);
  const assigned = (await send('get', '/appointments', doctor).expect(200)).body;
  assert.ok(assigned.every((a) => a.doctorId === 'ananya'));
  assert.ok(assigned.some((a) => a._id === booking._id));
  const foreign = (await db.list('appointments', { doctorId: 'arjun' }))[0];
  await send('get', '/appointments/' + foreign._id + '/receipt', doctor).expect(404);
  await send('patch', '/appointments/' + foreign._id, doctor, { action: 'cancel' }).expect(404);
  await send('get', '/staff/slots/arjun', doctor).expect(403);
  assert.ok((await send('get', '/appointments', admin)).body.length > assigned.length);
});
test('failed rescheduling retains the original, successful rescheduling releases only the original', async () => {
  const original = booking.slotId,
    occupied = (await db.list('slots', { doctorId: 'ananya' })).find(
      (s) => s.bookingId && s._id !== original,
    );
  await send('patch', '/appointments/' + booking._id, patient, {
    action: 'reschedule',
    slotId: occupied._id,
  }).expect(409);
  const foreign = (await slots('arjun'))[0];
  await send('patch', '/appointments/' + booking._id, patient, {
    action: 'reschedule',
    slotId: foreign._id,
  }).expect(400);
  assert.equal((await db.one('slots', { _id: foreign._id })).bookingId, null);
  assert.equal((await db.one('slots', { _id: original })).bookingId, booking._id);
  const target = (await slots())[0];
  booking = (
    await send('patch', '/appointments/' + booking._id, patient, {
      action: 'reschedule',
      slotId: target._id,
    }).expect(200)
  ).body;
  assert.equal(booking.slotId, target._id);
  assert.equal((await db.one('slots', { _id: original })).bookingId, null);
  assert.equal((await db.one('slots', { _id: target._id })).bookingId, booking._id);
});
test('cancellation preserves history, releases the slot for another patient and prevents further changes', async () => {
  await send('patch', '/appointments/' + booking._id, patient, { action: 'cancel' }).expect(200);
  assert.equal((await db.one('appointments', { _id: booking._id })).status, 'cancelled');
  assert.equal((await db.one('slots', { _id: booking.slotId })).bookingId, null);
  const again = (
    await send('post', '/appointments', other, {
      slotId: booking.slotId,
      patientName: 'Demo Patient',
    }).expect(201)
  ).body;
  assert.notEqual(again._id, booking._id);
  await send('patch', '/appointments/' + booking._id, patient, { action: 'cancel' }).expect(409);
  await send('patch', '/appointments/' + again._id, patient, {
    action: 'status',
    status: 'completed',
  }).expect(404);
});
test('doctors close and reopen available times, booked slots stay protected, staff can complete a started visit', async () => {
  const s = (await slots())[0];
  await send('post', '/staff/slots', doctor, {
    doctorId: s.doctorId,
    start: s.start,
    open: false,
  }).expect(204);
  await send('post', '/appointments', patient, {
    slotId: s._id,
    patientName: 'Fictional Patient',
  }).expect(409);
  await send('post', '/staff/slots', doctor, {
    doctorId: s.doctorId,
    start: s.start,
    open: true,
  }).expect(204);
  const a = (
    await send('post', '/appointments', patient, {
      slotId: s._id,
      patientName: 'Fictional Patient',
    })
  ).body;
  await send('post', '/staff/slots', doctor, {
    doctorId: s.doctorId,
    start: s.start,
    open: false,
  }).expect(409);
  await send('patch', '/appointments/' + a._id, doctor, {
    action: 'status',
    status: 'completed',
  }).expect(400);
  const past = new Date(Date.now() - 3600000).toISOString();
  await db.edit('appointments', { _id: a._id }, { start: past });
  await send('patch', '/appointments/' + a._id, doctor, {
    action: 'status',
    status: 'completed',
  }).expect(200);
});
test('admin department and doctor management, account deactivation and profile settings', async () => {
  const dep = (
    await send('post', '/admin/departments', admin, {
      name: 'Rehabilitation',
      description: 'Mobility support',
    }).expect(201)
  ).body;
  const d = (
    await send('post', '/staff/doctors', admin, {
      name: 'Dr. Demo Example',
      email: 'clinical@example.test',
      departmentId: dep._id,
      qualification: 'MBBS',
      experience: 8,
      fee: 600,
      bio: 'Rehabilitation care',
    }).expect(201)
  ).body;
  await send('patch', '/staff/doctors/' + d._id, admin, { active: false }).expect(204);
  assert.ok(!(await send('get', '/catalog')).body.doctors.some((v) => v._id === d._id));
  await send('patch', '/admin/departments/' + dep._id, admin, { active: false }).expect(204);
  const changed = (
    await send('patch', '/profile', patient, {
      reminders: false,
      name: 'Fictional Example',
    }).expect(200)
  ).body;
  assert.equal(changed.reminders, false);
  await send('post', '/notifications/read', patient, {}).expect(204);
  assert.ok((await send('get', '/notifications', patient)).body.every((n) => n.read));
  await send('patch', '/admin/patients/demo-patient', admin, { active: false }).expect(204);
  await send('get', '/appointments', other).expect(401);
});
test('recovery is one-time, revokes sessions and enables login with the new password', async () => {
  await send('post', '/auth/forgot', null, { email }).expect(200);
  const [file] = await readdir(config.outbox),
    mail = await readFile(join(config.outbox, file), 'utf8'),
    token = mail.split('#token=')[1];
  const newPassword = randomBytes(18).toString('hex');
  await send('post', '/auth/reset', null, { token, password: newPassword }).expect(204);
  await send('get', '/appointments', patient).expect(401);
  await send('post', '/auth/reset', null, { token, password: newPassword }).expect(400);
  await send('post', '/auth/login', null, { email, password }).expect(401);
  await send('post', '/auth/login', null, { email, password: newPassword }).expect(200);
});
test('production disables demo login and issues Secure session cookies', async () => {
  const prod = createApp(db, { ...config, production: true, demo: false });
  await request(prod)
    .post('/api/auth/demo')
    .set('X-CareBridge-Request', '1')
    .send({ role: 'admin' })
    .expect(404);
  assert.equal((await request(prod).get('/api/session').set('Cookie', admin)).body.user, null);
  const r = await request(prod)
    .post('/api/auth/register')
    .set('X-CareBridge-Request', '1')
    .send({ name: 'Production Shape', email: 'production-shape@example.test', password })
    .expect(200);
  assert.match(r.headers['set-cookie'][0], /Secure/);
});
test('data persists after a fresh database connection', async () => {
  const second = uri
    ? await openMongo(uri, dbName)
    : await openLocal(join(root, 'database.sqlite'));
  try {
    assert.equal((await second.one('appointments', { _id: booking._id })).status, 'cancelled');
  } finally {
    await second.close();
  }
});
