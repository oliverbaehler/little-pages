import { STORAGE_KEY, normalizeState, makeState } from './model.js';
import { ACTIVITY_STORAGE_KEY, validateActivityProgress } from './daily-word.js';

export const REMOTE_META_KEY='little-pages-postgres-v1';
const canonical=value=>Array.isArray(value)?`[${value.map(canonical).join(',')}]`:value&&typeof value==='object'?`{${Object.keys(value).sort().map(key=>`${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`:JSON.stringify(value);
export async function workspaceHash(payload){const bytes=new TextEncoder().encode(canonical(payload)),hash=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(hash)].map(value=>value.toString(16).padStart(2,'0')).join('');}
export function validateRemote(payload){return {state:normalizeState(payload.state),activities:validateActivityProgress(payload.activities)};}
export class PostgresStorage {
  constructor(storage,{fetchImpl=globalThis.fetch,notify=()=>{},delay=350}={}){this.storage=storage;this.fetchImpl=fetchImpl.bind(globalThis);this.notify=notify;this.delay=delay;this.status='serverConnecting';this.revision=null;this.workspaceId=null;this.ackHash=null;this.active=false;this.inFlight=null;this.timer=null;}
  setStatus(status){this.status=status;this.notify(status);}
  retryLater(){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),5000);this.timer?.unref?.();}
  getItem(key){return this.storage.getItem(key);}
  setItem(key,value){this.storage.setItem(key,value);if(this.active&&[STORAGE_KEY,ACTIVITY_STORAGE_KEY].includes(key)&&this.status!=='serverConflict'){if(this.status==='serverLocalRecovery'){try{this.snapshot();}catch{return;}}this.setStatus('serverSaving');clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),this.delay);}}
  snapshot(){const state=this.getItem(STORAGE_KEY),activities=this.getItem(ACTIVITY_STORAGE_KEY);return {state:state?normalizeState(JSON.parse(state)):(this.emptyState??=makeState()),activities:activities?validateActivityProgress(JSON.parse(activities)):{version:1,language:'en',games:{}}};}
  localVersion(){return JSON.stringify([this.getItem(STORAGE_KEY),this.getItem(ACTIVITY_STORAGE_KEY)]);}
  metadata(){try{return JSON.parse(this.getItem(REMOTE_META_KEY)||'null');}catch{return null;}}
  async request(method,body,revision,workspaceId=this.workspaceId){
    const response=await this.fetchImpl('/api/workspace',{method,credentials:'same-origin',headers:{...(body?{'Content-Type':'application/json'}:{}),...(revision?{'If-Match':`"${revision}"`}:{}),...(method==='PUT'&&workspaceId?{'X-Workspace-Id':workspaceId}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(7000)});
    if(!response.ok)throw Object.assign(new Error(`Workspace request failed (${response.status})`),{status:response.status});return response.json();
  }
  async acknowledge(remote,payload){this.workspaceId=remote.workspaceId;this.revision=remote.revision;this.ackHash=await workspaceHash(payload);this.storage.setItem(REMOTE_META_KEY,JSON.stringify({workspaceId:this.workspaceId,revision:this.revision,hash:this.ackHash}));this.setStatus('serverSaved');}
  async adopt(remote){const payload=validateRemote(remote);this.storage.setItem(STORAGE_KEY,JSON.stringify(payload.state));this.storage.setItem(ACTIVITY_STORAGE_KEY,JSON.stringify(payload.activities));await this.acknowledge(remote,payload);}
  async connect(){
    try{this.snapshot();}catch{this.setStatus('serverLocalRecovery');return;}
    let remote;try{remote=await this.request('GET');}catch(error){
      if(error.status!==404)throw error;
      const version=this.localVersion(),local=this.snapshot();remote=await this.request('POST',local);
      if(this.localVersion()===version)await this.adopt(remote);
      else await this.acknowledge(remote,local);
      return;
    }
    const checked=validateRemote(remote),remoteHash=await workspaceHash(checked);
    for(;;){
      const version=this.localVersion(),local=this.snapshot(),localHash=await workspaceHash(local),meta=this.metadata();
      // A reconnect can run while the parent is editing. Recheck after hashing,
      // before adopting a server copy, so an in-flight read cannot erase input.
      if(this.localVersion()!==version)continue;
      const hasLocal=!!(this.getItem(STORAGE_KEY)||this.getItem(ACTIVITY_STORAGE_KEY));
      if(!hasLocal||localHash===remoteHash||meta?.workspaceId===remote.workspaceId&&meta.hash===localHash){await this.adopt(remote);return;}
      if(meta?.workspaceId===remote.workspaceId&&meta.revision===remote.revision){const saved=await this.request('PUT',local,remote.revision,remote.workspaceId);await this.acknowledge(saved,local);return;}
      this.setStatus('serverConflict');return;
    }
  }
  async initialize(){try{await this.connect();}catch(error){this.setStatus(error.status===409?'serverConflict':'serverOffline');}this.active=true;if(this.status==='serverOffline')this.retryLater();return this;}
  async flush(){
    clearTimeout(this.timer);if(this.inFlight||['serverConflict','serverLocalRecovery'].includes(this.status))return this.inFlight;
    this.inFlight=(async()=>{try{
      if(!this.revision){await this.connect();if(!this.revision)return;}
      let payload=this.snapshot(),hash=await workspaceHash(payload);
      while(hash!==this.ackHash){this.setStatus('serverSaving');const saved=await this.request('PUT',payload,this.revision);await this.acknowledge(saved,payload);payload=this.snapshot();hash=await workspaceHash(payload);}
      this.setStatus('serverSaved');
    }catch(error){this.setStatus(error.status===409?'serverConflict':'serverOffline');}finally{this.inFlight=null;if(this.status==='serverOffline')this.retryLater();}})();return this.inFlight;
  }
  async useServerCopy(){const remote=await this.request('GET');await this.adopt(remote);return remote;}
}
