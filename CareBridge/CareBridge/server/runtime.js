import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomBytes } from 'node:crypto';
import { openMongo, openLocal } from './storage.js';
import { seedCatalog, seedSlots, seedDemo } from './seed.js';
export async function runtime() {
  const production = process.env.NODE_ENV === 'production',
    local = process.env.DB_DRIVER === 'local';
  if (production && local) throw Error('Production requires MongoDB.');
  const port = Number(process.env.PORT || 4300),
    origin = process.env.APP_ORIGIN || 'http://localhost:' + port;
  if (production && (!origin.startsWith('https://') || !process.env.SMTP_URL))
    throw Error('Set HTTPS APP_ORIGIN and SMTP_URL for production.');
  let secret = process.env.JWT_SECRET;
  if (!production && !secret) {
    await mkdir('.local', { recursive: true });
    const file = '.local/session-secret';
    try {
      await writeFile(file, randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 });
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
    secret = await readFile(file, 'utf8');
  }
  if (!secret || Buffer.byteLength(secret) < 32)
    throw Error('JWT_SECRET must contain at least 32 bytes.');
  const config = {
    port,
    origin,
    secret,
    production,
    demo: !production && process.env.ENABLE_DEMO_ACCOUNTS === 'true',
    smtp: process.env.SMTP_URL,
    from: process.env.MAIL_FROM || 'CareBridge <appointments@carebridge.example>',
    outbox: resolve('.local/outbox'),
    proxyHops: Number(process.env.TRUST_PROXY_HOPS || 0),
  };
  const db = local
    ? await openLocal(resolve('.local/carebridge.sqlite'))
    : await openMongo(
        process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/?replicaSet=rs0&directConnection=true',
        process.env.MONGO_DATABASE || 'carebridge',
      );
  await seedCatalog(db);
  await seedSlots(db);
  if (config.demo) await seedDemo(db);
  return { db, config };
}
