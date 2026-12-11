import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { specialties, clinicians, dayAt } from '../shared/catalog.js';
export async function seedCatalog(db) {
  await db.transaction(async (tx) => {
    if (await tx.one('meta', { _id: 'catalog-v1' })) return;
    for (const [_id, name, description, icon] of specialties)
      await tx.add('departments', { _id, name, description, icon, active: true });
    for (const [_id, name, departmentId, qualification, experience, fee, bio] of clinicians)
      await tx.add('doctors', {
        _id,
        name,
        departmentId,
        qualification,
        experience,
        fee,
        bio,
        active: true,
        photo: '/images/' + _id + '.webp',
      });
    await tx.add('meta', { _id: 'catalog-v1' });
  });
}
export async function seedSlots(db) {
  const doctors = await db.list('doctors', { active: true });
  for (const doctor of doctors) {
    for (let offset = 0; offset < 15; offset++) {
      const date = dayAt(offset),
        marker = 'schedule:' + doctor._id + ':' + date;
      if (await db.one('meta', { _id: marker })) continue;
      await db.transaction(async (tx) => {
        if (await tx.one('meta', { _id: marker })) return;
        for (const time of ['09:00', '10:00', '11:30', '14:00', '15:30']) {
          const start = new Date(date + 'T' + time + ':00+05:30').toISOString();
          const slotId = doctor._id + '@' + start;
          if (await tx.one('slots', { _id: slotId })) continue;
          await tx.add('slots', {
            _id: slotId,
            doctorId: doctor._id,
            start,
            open: true,
            bookingId: null,
          });
        }
        await tx.add('meta', { _id: marker });
      });
    }
  }
}
export async function seedDemo(db) {
  if (process.env.NODE_ENV === 'production')
    throw new Error('Demo accounts require a development database');
  const hash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
  await db.transaction(async (tx) => {
    if (await tx.one('meta', { _id: 'demo-v1' })) return;
    for (const [role, name] of [
      ['patient', 'Aditi Sharma'],
      ['doctor', 'Dr. Ananya Rao'],
      ['admin', 'Sam Kapoor'],
    ]) {
      const _id = 'demo-' + role;
      await tx.add('users', {
        _id,
        name,
        email: role + '@carebridge.example',
        passwordHash: hash,
        role,
        active: true,
        demo: true,
        doctorId: role === 'doctor' ? 'ananya' : null,
        reminders: true,
      });
      if (role === 'patient') await tx.add('patients', { _id, userId: _id });
    }
    for (const [doctorId, offset, status] of [
      ['ananya', 1, 'confirmed'],
      ['arjun', -10, 'completed'],
      ['kavya', -5, 'cancelled'],
      ['ananya', 0, 'pending'],
    ]) {
      const start = new Date(dayAt(offset) + 'T14:00:00+05:30').toISOString(),
        _id = 'CB-' + randomUUID().slice(0, 8).toUpperCase(),
        slotId = doctorId + '@' + start;
      const d = await tx.one('doctors', { _id: doctorId });
      const reserved = status !== 'cancelled';
      if (reserved) {
        const s = await tx.one('slots', { _id: slotId });
        if (s) await tx.edit('slots', { _id: slotId }, { bookingId: _id });
        else await tx.add('slots', { _id: slotId, doctorId, start, bookingId: _id, open: true });
      }
      await tx.add('appointments', {
        _id,
        patientId: 'demo-patient',
        patientName: 'Aditi Sharma',
        doctorId,
        doctorName: d.name,
        departmentId: d.departmentId,
        fee: d.fee,
        start,
        slotId,
        status,
        reserved,
        createdAt: new Date().toISOString(),
      });
    }
    await tx.add('notifications', {
      _id: randomUUID(),
      userId: 'demo-patient',
      text: 'Your cardiology appointment is confirmed.',
      createdAt: new Date().toISOString(),
      read: false,
    });
    await tx.add('meta', { _id: 'demo-v1' });
  });
}
