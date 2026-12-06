import pg from 'pg';
import { readdir, readFile } from 'node:fs/promises';
import { digest } from './catalog.mjs';

export function databasePool({connectionString=process.env.DATABASE_URL,...options}={}){
  if(!connectionString&&!(process.env.PGHOST&&process.env.PGDATABASE))throw new Error('DATABASE_URL or PGHOST/PGDATABASE is required');
  const pool=new pg.Pool({connectionString,max:Number(process.env.PGPOOL_MAX||5),connectionTimeoutMillis:5000,idleTimeoutMillis:30000,...options});
  pool.on('error',()=>process.stderr.write('A PostgreSQL connection was lost; requests will retry on the next connection.\n'));
  return pool;
}
export async function migrate(pool){
  const client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(19851001)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY,sha256 text NOT NULL,applied_at timestamptz NOT NULL DEFAULT now())');
    const files=(await readdir(new URL('./migrations/',import.meta.url))).filter(file=>/^\d+.*\.sql$/.test(file)).sort();
    for(const name of files){const sql=await readFile(new URL(`./migrations/${name}`,import.meta.url),'utf8'),hash=digest(sql),old=await client.query('SELECT sha256 FROM schema_migrations WHERE name=$1',[name]);if(old.rowCount){if(old.rows[0].sha256!==hash)throw new Error(`Applied migration changed: ${name}`);continue;}await client.query(sql);await client.query('INSERT INTO schema_migrations(name,sha256) VALUES($1,$2)',[name,hash]);}
    await client.query('COMMIT');return files;
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
}
