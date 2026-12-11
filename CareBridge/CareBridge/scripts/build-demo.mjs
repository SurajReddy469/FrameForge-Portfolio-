import { build } from 'esbuild';

// The standalone development entry uses SQLite. The normal server loads the
// MongoDB driver when the Mongo adapter is selected.
await build({
  entryPoints: ['server/preview.js'],
  outfile: 'release/demo.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  external: ['mongodb'],
  legalComments: 'eof',
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
});
