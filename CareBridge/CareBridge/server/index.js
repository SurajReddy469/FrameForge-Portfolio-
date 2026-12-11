import express from 'express';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { runtime } from './runtime.js';
import { createApp } from './app.js';
import { seedSlots } from './seed.js';
const { db, config } = await runtime();
const app = createApp(db, config);
if (!existsSync('dist/index.html'))
  throw Error('Build the frontend with npm run build before starting CareBridge.');
app.use(express.static(resolve('dist')));
app.get('/{*path}', (req, res) => res.sendFile(resolve('dist/index.html')));
const server = app.listen(config.port, config.production ? '0.0.0.0' : '127.0.0.1', () =>
  console.log('CareBridge listening at ' + config.origin),
);
const timer = setInterval(
  () => seedSlots(db).catch(() => console.error('Could not extend the appointment schedule.')),
  6 * 3600000,
);
async function close() {
  clearInterval(timer);
  server.close(async () => {
    await db.close();
    process.exit(0);
  });
}
process.on('SIGTERM', close);
process.on('SIGINT', close);
