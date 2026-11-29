import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
const files = {};
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
async function collect(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const filename = path.join(dir,entry.name);
    if (entry.isDirectory()) await collect(filename);
    else files['/' + path.relative('public',filename).split(path.sep).join('/')] = [types[path.extname(filename)],(await readFile(filename)).toString('base64')];
  }
}
await collect('public');
const base = JSON.parse(await readFile('worker/catalog.json','utf8'));
const app = await readFile('worker/index.mjs','utf8');
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js','const assets = '+JSON.stringify(files)+';\nconst initialCatalog = '+JSON.stringify(base)+';\n'+app);
await writeFile('dist/.openai/hosting.json',await readFile('.openai/hosting.json'));
