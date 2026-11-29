import http from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { localEnvironment } from './local-env.mjs';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
await import('./build.mjs');
const {default:app}=await import(pathToFileURL(resolve('dist/server/index.js')).href);
const env=localEnvironment(resolve('.stride-local'));
const port=Number(process.env.PORT || 3000);
const hosts=new Set(['127.0.0.1:'+port,'localhost:'+port]);
http.createServer(async (incoming,outgoing)=>{
  try{
    if(!hosts.has(incoming.headers.host)){outgoing.writeHead(403).end('Use the loopback address printed in the terminal.');return;}
    const headers=new Headers();
    for(const k of ['accept','content-type','content-length','origin'])if(typeof incoming.headers[k]==='string')headers.set(k,incoming.headers[k]);
    headers.set('oai-authenticated-user-id','local-owner');
    headers.set('oai-authenticated-user-email',env.STRIDE_OWNER_EMAIL);
    const parts=[];let length=0;
    for await(const part of incoming){length+=part.length;if(length>1100000){outgoing.writeHead(413).end();return;}parts.push(part);}
    const req=new Request('http://'+incoming.headers.host+incoming.url,{method:incoming.method,headers,body:parts.length?Buffer.concat(parts):undefined});
    const res=await app.fetch(req,env);
    outgoing.writeHead(res.status,Object.fromEntries(res.headers));
    outgoing.end(Buffer.from(await res.arrayBuffer()));
  }catch{outgoing.writeHead(500).end('Unable to serve this request.');}
}).listen(port,'127.0.0.1',()=>console.log('STRIDE storefront: http://127.0.0.1:'+port+'/\nSTRIDE admin: http://127.0.0.1:'+port+'/admin'));
