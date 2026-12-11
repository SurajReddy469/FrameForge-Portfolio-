if (process.env.NODE_ENV === 'production')
  throw Error('Local demo requires a development environment.');
process.env.DB_DRIVER = 'local';
process.env.ENABLE_DEMO_ACCOUNTS = 'true';
await import('./index.js');
