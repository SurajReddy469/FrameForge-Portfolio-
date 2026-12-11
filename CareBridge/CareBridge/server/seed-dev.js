import { runtime } from './runtime.js';
if (process.env.NODE_ENV === 'production') throw Error('Development only');
process.env.ENABLE_DEMO_ACCOUNTS = 'true';
const { db } = await runtime();
await db.close();
console.log('Fictional development accounts and appointments are ready.');
