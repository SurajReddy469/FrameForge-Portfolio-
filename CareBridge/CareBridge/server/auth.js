import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { z } from 'zod';

export function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}
export const nameField = z.string().trim().min(2).max(90);
export const emailField = z.string().trim().toLowerCase().email().max(254);
export const passwordField = z
  .string()
  .min(10)
  .max(72)
  .refine((s) => Buffer.byteLength(s) <= 72, 'Use at most 72 UTF-8 bytes.');
export const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  doctorId: u.doctorId,
  reminders: u.reminders !== false,
});
const digest = (value) => createHash('sha256').update(value).digest('hex');
const hours = 8 * 3600 * 1000;
export function authRoutes(app, db, config, authLimit) {
  const cookie = 'cb_session',
    options = { httpOnly: true, sameSite: 'strict', secure: config.production, path: '/' };
  const mailer = config.smtp ? nodemailer.createTransport(config.smtp) : null;
  const fakeHash = bcrypt.hashSync(randomBytes(20).toString('hex'), 12);
  async function session(res, user) {
    const _id = randomUUID();
    await db.add('sessions', { _id, userId: user._id, expiresAt: new Date(Date.now() + hours) });
    const token = jwt.sign({ sub: user._id, jti: _id }, config.secret, {
      algorithm: 'HS256',
      expiresIn: '8h',
      issuer: 'carebridge',
      audience: 'carebridge-web',
    });
    res.cookie(cookie, token, { ...options, maxAge: hours });
    return res.json(publicUser(user));
  }
  app.use('/api', async (req, res, next) => {
    const value = (req.headers.cookie || '')
      .split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith(cookie + '='))
      ?.slice(cookie.length + 1);
    if (value) {
      let claim;
      try {
        claim = jwt.verify(value, config.secret, {
          algorithms: ['HS256'],
          issuer: 'carebridge',
          audience: 'carebridge-web',
        });
      } catch {}
      if (claim) {
        const s = await db.one('sessions', { _id: claim.jti, userId: claim.sub });
        if (s && new Date(s.expiresAt) > new Date()) {
          const user = await db.one('users', { _id: claim.sub, active: true });
          if (user && (!user.demo || config.demo)) {
            req.user = user;
            req.sessionId = s._id;
          }
        }
      }
    }
    next();
  });
  app.get('/api/session', (req, res) =>
    res.json({ user: req.user ? publicUser(req.user) : null, demo: config.demo }),
  );
  app.post('/api/auth/register', authLimit, async (req, res) => {
    const { name, email, password } = z
      .object({ name: nameField, email: emailField, password: passwordField })
      .strict()
      .parse(req.body);
    const user = {
      _id: randomUUID(),
      role: 'patient',
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      active: true,
      reminders: true,
    };
    await db.transaction(async (tx) => {
      await tx.add('users', user);
      await tx.add('patients', { _id: user._id, userId: user._id });
    });
    await session(res, user);
  });
  app.post('/api/auth/login', authLimit, async (req, res) => {
    const { email, password } = z
      .object({ email: emailField, password: z.string().min(1).max(256) })
      .parse(req.body);
    const u = await db.one('users', { email });
    const valid = await bcrypt.compare(password, u?.passwordHash || fakeHash);
    if (!valid || !u?.active || (u.demo && !config.demo))
      fail(401, 'Check your email address and password.');
    await session(res, u);
  });
  if (config.demo)
    app.post('/api/auth/demo', authLimit, async (req, res) => {
      const role = z.enum(['patient', 'doctor', 'admin']).parse(req.body.role);
      const u = await db.one('users', { _id: 'demo-' + role, active: true, demo: true });
      if (!u) fail(404, 'Demo account unavailable.');
      await session(res, u);
    });
  app.post('/api/auth/logout', async (req, res) => {
    if (req.sessionId) await db.remove('sessions', { _id: req.sessionId });
    res.clearCookie(cookie, options).sendStatus(204);
  });
  app.post('/api/auth/forgot', authLimit, async (req, res) => {
    const email = emailField.parse(req.body.email),
      u = await db.one('users', { email, active: true });
    if (u && !u.demo) {
      const token = randomBytes(32).toString('base64url'),
        id = digest(token);
      await db.transaction(async (tx) => {
        await tx.remove('resets', { userId: u._id });
        await tx.add('resets', {
          _id: id,
          userId: u._id,
          expiresAt: new Date(Date.now() + 20 * 60 * 1000),
        });
      });
      const link = config.origin + '/reset#token=' + token;
      if (mailer) {
        try {
          await mailer.sendMail({
            to: email,
            from: config.from,
            subject: 'Reset your CareBridge password',
            text: 'Use this private link within 20 minutes to reset your password.\n' + link,
          });
        } catch {
          await db.remove('resets', { _id: id });
          console.error('Recovery email delivery failed. Check SMTP configuration.');
        }
      } else if (!config.production) {
        await mkdir(config.outbox, { recursive: true });
        await writeFile(
          resolve(config.outbox, randomUUID() + '.txt'),
          'Development mailbox for ' + email + '\n' + link,
          { mode: 0o600 },
        );
      }
    }
    res.json({ message: 'If the account is eligible, a recovery link will be sent.' });
  });
  app.post('/api/auth/reset', authLimit, async (req, res) => {
    const { token, password } = z
      .object({ token: z.string().min(35).max(80), password: passwordField })
      .parse(req.body);
    const hash = await bcrypt.hash(password, 12);
    await db.transaction(async (tx) => {
      const row = await tx.one('resets', { _id: digest(token) });
      if (!row || new Date(row.expiresAt) <= new Date())
        fail(400, 'This recovery link is invalid or expired.');
      await tx.edit('users', { _id: row.userId }, { passwordHash: hash });
      await tx.remove('resets', { userId: row.userId });
      await tx.remove('sessions', { userId: row.userId });
    });
    res.clearCookie(cookie, options).sendStatus(204);
  });
}
export const guard =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) fail(401, 'Please sign in to continue.');
    if (roles.length && !roles.includes(req.user.role))
      fail(403, 'This action is unavailable for your role.');
    next();
  };
