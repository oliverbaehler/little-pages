import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { normalizeState } from '../dist/model.js';
import { validateActivityProgress } from '../dist/daily-word.js';
import { readCatalog } from './catalog.mjs';

export const COOKIE_NAME='little_pages_workspace';
const tokenHash=token=>createHash('sha256').update(token).digest('hex');
export function credentials(cookie=''){
  const raw=cookie.split(';').map(part=>part.trim()).find(part=>part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length+1)||'';
  const match=/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\.([A-Za-z0-9_-]{43})$/.exec(raw);
  return match?{id:match[1],hash:tokenHash(match[2])}:null;
}
function fail(status,message){const error=new Error(message);error.status=status;throw error;}
export async function validateWorkspace(pool,payload){
  if(!payload?.state||!payload.activities)fail(400,'A complete workspace is required');
  const catalog=await readCatalog(pool);
  try{return {state:normalizeState(payload.state,{catalogIds:new Set(catalog.map(word=>word.id))}),activities:validateActivityProgress(structuredClone(payload.activities),{catalog})};}
  catch{fail(400,'Invalid workspace; existing data was not changed');}
}
function result(row){return {workspaceId:row.id,revision:Number(row.revision),state:row.state,activities:row.activities};}
export async function createWorkspace(pool,payload,{secure=false}={}){
  const data=await validateWorkspace(pool,payload),id=randomUUID(),token=randomBytes(32).toString('base64url');
  const {rows}=await pool.query('INSERT INTO workspaces(id,token_sha256,state,activities) VALUES($1,$2,$3,$4) RETURNING *',[id,tokenHash(token),data.state,data.activities]);
  return {body:result(rows[0]),cookie:`${COOKIE_NAME}=${id}.${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000${secure?'; Secure':''}`};
}
export async function readWorkspace(pool,auth){
  if(!auth)fail(404,'No workspace session');
  const {rows}=await pool.query('SELECT id,revision,state,activities FROM workspaces WHERE id=$1 AND token_sha256=$2',[auth.id,auth.hash]);
  if(!rows.length)fail(401,'Workspace session is unavailable');return result(rows[0]);
}
export async function updateWorkspace(pool,auth,revision,payload){
  if(!auth)fail(401,'Workspace session required');
  if(!Number.isSafeInteger(revision)||revision<1)fail(428,'A workspace revision is required');
  const data=await validateWorkspace(pool,payload);
  const {rows}=await pool.query('UPDATE workspaces SET state=$1,activities=$2,revision=revision+1,updated_at=now() WHERE id=$3 AND token_sha256=$4 AND revision=$5 RETURNING id,revision,state,activities',[data.state,data.activities,auth.id,auth.hash,revision]);
  if(!rows.length){await readWorkspace(pool,auth);fail(409,'Workspace changed in another session; saved data was not overwritten');}
  return result(rows[0]);
}
