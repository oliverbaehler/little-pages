import { readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { databasePool } from '../db/database.mjs';
import { importBatch, readCatalog, catalogModule, digest } from '../db/catalog.mjs';
import { importPhraseLinkBatch, readPhraseLinks, phraseLinkModule } from '../db/phrase-links.mjs';

const pool=databasePool(),seen=new Map(),failed=new Map(),interval=Math.max(5,Number(process.env.IMPORT_INTERVAL_SECONDS||30))*1000;
let stopping=false,timer,wake,needsBuild=true;
const stop=()=>{stopping=true;clearTimeout(timer);wake?.();};process.on('SIGINT',stop);process.on('SIGTERM',stop);
function build(){return new Promise((resolve,reject)=>{const child=spawn(process.execPath,['scripts/build-standalone.mjs'],{stdio:['ignore','pipe','pipe']});let errors='';child.stderr.on('data',chunk=>errors+=chunk);child.on('error',reject);child.on('exit',code=>code?reject(new Error(errors||'Standalone build failed')):resolve());});}
async function pass(){
  for(const name of (await readdir(new URL('../data/imports/',import.meta.url))).filter(name=>name.endsWith('.json')).sort()){
    if(stopping)break;const raw=await readFile(new URL(`../data/imports/${name}`,import.meta.url),'utf8'),hash=digest(raw);if(seen.get(name)===hash)continue;
    try{const result=await importBatch(pool,JSON.parse(raw));seen.set(name,hash);failed.delete(name);if(!result.skipped){needsBuild||=result.inserted>0||result.updated>0;console.log(JSON.stringify({event:'imported',...result}));}}
    catch(error){const failure=hash+error.message;if(failed.get(name)!==failure)console.error(JSON.stringify({event:'rejected',file:name,error:error.message}));failed.set(name,failure);}
  }
  for(const name of (await readdir(new URL('../data/phrase-links/',import.meta.url))).filter(name=>name.endsWith('.json')).sort()){
    if(stopping)break;const key=`phrase:${name}`,raw=await readFile(new URL(`../data/phrase-links/${name}`,import.meta.url),'utf8'),hash=digest(raw);if(seen.get(key)===hash)continue;
    try{const result=await importPhraseLinkBatch(pool,JSON.parse(raw));seen.set(key,hash);failed.delete(key);if(!result.skipped){needsBuild||=result.changedLanguages>0;console.log(JSON.stringify({event:'phrase-links-imported',...result}));}}
    catch(error){const failure=hash+error.message;if(failed.get(key)!==failure)console.error(JSON.stringify({event:'rejected',file:name,error:error.message}));failed.set(key,failure);}
  }
  if(needsBuild){const catalog=await readCatalog(pool),target=new URL('../dist/data/lexicon.js',import.meta.url),temporary=new URL(`../dist/data/.lexicon-${process.pid}.tmp`,import.meta.url);await writeFile(temporary,catalogModule(catalog));await rename(temporary,target);const links=await readPhraseLinks(pool),phraseTemporary=new URL(`../dist/data/.phrase-links-${process.pid}.tmp`,import.meta.url);await writeFile(phraseTemporary,phraseLinkModule(links));await rename(phraseTemporary,new URL('../dist/data/phrase-links.js',import.meta.url));await build();needsBuild=false;console.log(JSON.stringify({event:'snapshot-built',concepts:catalog.length,translations:catalog.length*5,annotatedPhrases:Object.keys(links).length}));}
}
try{do{
  try{await pass();}catch(error){console.error(JSON.stringify({event:'retrying',error:error.message}));if(process.argv.includes('--once')){process.exitCode=1;break;}}
  if(process.argv.includes('--once')||stopping)break;
  await new Promise(resolve=>{wake=resolve;timer=setTimeout(resolve,interval);});wake=null;
}while(!stopping);}finally{clearTimeout(timer);await pool.end();}
