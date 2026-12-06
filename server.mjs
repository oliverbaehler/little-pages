import http from 'node:http';
import { databasePool } from './db/database.mjs';
import { requestHandler } from './db/http.mjs';
const port = Number(process.env.PORT || 4173);
const host=process.env.HOST||'127.0.0.1',pool=process.env.DATABASE_URL||process.env.PGHOST&&process.env.PGDATABASE?databasePool():null;
const server=http.createServer(requestHandler({pool}));server.requestTimeout=30000;server.headersTimeout=10000;
server.listen(port,host,()=>console.log(`Little Pages is ready at http://${host}:${port} (${pool?'PostgreSQL':'browser storage'})`));
let stopping=false;
async function stop(){if(stopping)return;stopping=true;server.close(async()=>{await pool?.end();process.exit(0);});setTimeout(()=>process.exit(1),10000).unref();}
process.on('SIGTERM',stop);process.on('SIGINT',stop);
