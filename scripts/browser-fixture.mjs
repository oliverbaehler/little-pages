import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { databasePool, migrate } from '../db/database.mjs';
import { importBatch } from '../db/catalog.mjs';
import { seedContent } from '../db/content.mjs';
import { importPhraseLinkBatch } from '../db/phrase-links.mjs';
import { requestHandler } from '../db/http.mjs';

// Each run owns a new schema and browser origin. No existing browser books or
// public-schema workspaces are copied, modified, or removed.
export async function startBrowserFixture({port=0}={}){
  if(!Number.isInteger(port)||port<0||port>65535)throw new Error('Invalid BROWSER_TEST_PORT');
  const runId=randomUUID().replaceAll('-',''),schema=`lp_browser_${runId}`;
  const admin=databasePool();let pool,server,created=false,closing;
  const close=()=>closing??=(async()=>{
    if(server?.listening)await new Promise(resolve=>server.close(resolve));
    await pool?.end();
    try{if(created)await admin.query(`DROP SCHEMA ${schema} CASCADE`);}finally{await admin.end();}
  })();
  try{
    await admin.query(`CREATE SCHEMA ${schema}`);created=true;
    pool=databasePool({options:`-c search_path=${schema}`});
    const check=await pool.query('SELECT current_schema() AS name');
    if(check.rows[0].name!==schema)throw new Error('Browser fixture schema isolation failed');
    await migrate(pool);
    const folder=new URL('../data/imports/',import.meta.url);
    for(const file of (await readdir(folder)).filter(name=>name.endsWith('.json')).sort())await importBatch(pool,JSON.parse(await readFile(new URL(file,folder),'utf8')));
    const phraseFolder=new URL('../data/phrase-links/',import.meta.url);
    for(const file of (await readdir(phraseFolder)).filter(name=>name.endsWith('.json')).sort())await importPhraseLinkBatch(pool,JSON.parse(await readFile(new URL(file,phraseFolder),'utf8')));
    await seedContent(pool);
    server=http.createServer(requestHandler({pool,publicOrigin:'',secureCookie:false}));
    server.requestTimeout=30000;server.headersTimeout=10000;
    await new Promise((resolve,reject)=>{
      server.once('error',reject);
      server.listen(port,'127.0.0.1',()=>{server.off('error',reject);resolve();});
    });
    const actualPort=server.address().port;
    return {schema,origin:`http://little-pages-check-${runId}.localhost:${actualPort}`,loopbackOrigin:`http://127.0.0.1:${actualPort}`,close};
  }catch(error){await close();throw error;}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const running=startBrowserFixture({port:Number(process.env.BROWSER_TEST_PORT||0)});
  let stopping;
  const stop=()=>stopping??=(async()=>{try{await (await running).close();console.log('Disposable browser schema removed.');}catch(error){console.error(error.message);process.exitCode=1;}})();
  // npm and a terminal may both forward the same signal. Keep the idempotent
  // handler installed while asynchronous schema cleanup is in progress.
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
  try{const fixture=await running;if(!stopping)console.log(`Disposable Little Pages browser workspace: ${fixture.origin}/#home\nStop with Ctrl+C to remove only its temporary schema.`);}
  catch(error){console.error(error.message);process.exitCode=1;}
}
