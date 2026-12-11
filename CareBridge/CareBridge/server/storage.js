import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const tables = [
  'users',
  'patients',
  'doctors',
  'departments',
  'appointments',
  'slots',
  'notifications',
  'sessions',
  'resets',
  'meta',
];
const indexes = [
  ['users', { email: 1 }, { unique: true }],
  ['patients', { userId: 1 }, { unique: true }],
  ['doctors', { departmentId: 1, active: 1 }, {}],
  ['slots', { doctorId: 1, start: 1 }, { unique: true }],
  [
    'appointments',
    { doctorId: 1, start: 1 },
    { unique: true, partialFilterExpression: { reserved: true } },
  ],
  ['appointments', { patientId: 1, start: 1 }, {}],
  ['notifications', { userId: 1 }, {}],
  ['sessions', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
  ['resets', { expiresAt: 1 }, { expireAfterSeconds: 0 }],
];
export async function openMongo(uri, name) {
  const { MongoClient } = await import('mongodb');
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  const db = client.db(name);
  for (const name of tables)
    if (!(await db.listCollections({ name }).hasNext())) await db.createCollection(name);
  for (const [name, keys, options] of indexes) await db.collection(name).createIndex(keys, options);
  const operations = (session) => ({
    one: (table, filter) => db.collection(table).findOne(filter, { session }),
    list: (table, filter = {}) => db.collection(table).find(filter, { session }).toArray(),
    add: async (table, row) => {
      await db.collection(table).insertOne(row, { session });
      return row;
    },
    edit: async (table, filter, fields) =>
      db
        .collection(table)
        .findOneAndUpdate(filter, { $set: fields }, { session, returnDocument: 'after' }),
    remove: (table, filter) => db.collection(table).deleteMany(filter, { session }),
  });
  return {
    ...operations(),
    transaction: (fn) =>
      client.withSession((session) => session.withTransaction(() => fn(operations(session)))),
    close: () => client.close(),
  };
}

// A disk-backed, loopback-only local preview can run without a MongoDB daemon.
// Both adapters enforce the booking and availability constraints inside the database.
export async function openLocal(filename = ':memory:') {
  const { DatabaseSync } = await import('node:sqlite');
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
  for (const table of tables)
    db.exec(
      'CREATE TABLE IF NOT EXISTS ' +
        table +
        ' (id TEXT PRIMARY KEY, doc TEXT NOT NULL CHECK(json_valid(doc)))',
    );
  const field = (k) => (k === '_id' ? 'id' : "json_extract(doc, '$." + k + "')");
  for (const [table, keys, options] of indexes) {
    const columns = Object.keys(keys);
    db.exec(
      'CREATE ' +
        (options.unique ? 'UNIQUE ' : '') +
        'INDEX IF NOT EXISTS idx_' +
        table +
        '_' +
        columns.join('_') +
        ' ON ' +
        table +
        '(' +
        columns.map(field).join(',') +
        ')' +
        (options.partialFilterExpression ? ' WHERE ' + field('reserved') + '=1' : ''),
    );
  }
  const where = (filter) =>
    Object.keys(filter).length
      ? ' WHERE ' +
        Object.keys(filter)
          .map((key) => field(key) + ' IS ?')
          .join(' AND ')
      : '';
  const args = (f) => Object.values(f).map((v) => (typeof v === 'boolean' ? Number(v) : v));
  const operations = {
    one: async (t, f) => {
      const row = db.prepare('SELECT doc FROM ' + t + where(f) + ' LIMIT 1').get(...args(f));
      return row ? JSON.parse(row.doc) : null;
    },
    list: async (t, f = {}) =>
      db
        .prepare('SELECT doc FROM ' + t + where(f))
        .all(...args(f))
        .map((r) => JSON.parse(r.doc)),
    add: async (t, r) => {
      db.prepare('INSERT INTO ' + t + ' (id,doc) VALUES (?,?)').run(r._id, JSON.stringify(r));
      return r;
    },
    edit: async (t, f, fields) => {
      const row = await operations.one(t, f);
      if (!row) return null;
      Object.assign(row, fields);
      db.prepare('UPDATE ' + t + ' SET doc=? WHERE id=?').run(JSON.stringify(row), row._id);
      return row;
    },
    remove: async (t, f) => db.prepare('DELETE FROM ' + t + where(f)).run(...args(f)),
  };
  let queue = Promise.resolve();
  function serialize(fn) {
    const result = queue.then(fn);
    queue = result.catch(() => {});
    return result;
  }
  const root = Object.fromEntries(
    Object.entries(operations).map(([k, fn]) => [k, (...params) => serialize(() => fn(...params))]),
  );
  return {
    ...root,
    transaction: (fn) =>
      serialize(async () => {
        db.exec('BEGIN IMMEDIATE');
        try {
          const result = await fn(operations);
          db.exec('COMMIT');
          return result;
        } catch (e) {
          db.exec('ROLLBACK');
          throw e;
        }
      }),
    close: () => db.close(),
  };
}
