import {readdir, readFile, mkdir, writeFile} from 'node:fs/promises';
import {join, extname, relative} from 'node:path';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf','.json':'application/json'};
const assets={};
const webDir = 'client';
async function collect(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const filename=join(dir,entry.name);
    if(entry.isDirectory()){await collect(filename);continue;}
    const type=types[extname(filename)];
    if(!type)throw new Error('Unknown asset type '+filename);
    assets['/'+relative(webDir,filename)]={type,data:(await readFile(filename)).toString('base64')};
  }
}
await collect(webDir);
const catalog=await readFile(join(webDir,'catalog.js'),'utf8');
const worker=await readFile('server/store.mjs','utf8');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+catalog+worker);
