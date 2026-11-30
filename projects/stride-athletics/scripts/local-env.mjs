import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export function localEnvironment(dir) {
  mkdirSync(join(dir,'photos'),{recursive:true});
  const sqlite=new DatabaseSync(join(dir,'store.sqlite'));
  if (sqlite.prepare('PRAGMA user_version').get().user_version===0) {
    sqlite.exec('BEGIN IMMEDIATE');
    try {
      if(sqlite.prepare('PRAGMA user_version').get().user_version===0){
        sqlite.exec(readFileSync(new URL('../drizzle/0000_store.sql',import.meta.url),'utf8'));
        sqlite.exec('PRAGMA user_version=1');
      }
      sqlite.exec('COMMIT');
    } catch(err){sqlite.exec('ROLLBACK');throw err;}
  }
  function prepare(sql,params=[]) {
    const statement=sqlite.prepare(sql);
    return {bind:(...values)=>prepare(sql,values),all:async()=>({results:statement.all(...params)}),
      first:async()=>statement.get(...params)??null,run:async()=>({meta:{changes:statement.run(...params).changes}})};
  }
  function file(key) {
    if (!/^[0-9a-f]{64}\.(png|webp|jpg)$/.test(key)) throw new Error('Invalid image name');
    return join(dir,'photos',key);
  }
  return {
    DB:{prepare},STRIDE_OWNER_EMAIL:'owner@stride.local',
    BUCKET:{async put(key,data){writeFileSync(file(key),data);},
      async head(key){return existsSync(file(key)) ? {key} : null;},
      async get(key){return existsSync(file(key)) ? {body:readFileSync(file(key)),httpMetadata:{contentType:'image/'+(key.endsWith('.jpg')?'jpeg':key.split('.').pop())}} : null;}}
  };
}
