import { PostgresStorage } from './persistence.js';

// Only the PostgreSQL server selects this entry point. Static/standalone apps
// continue to use app.js directly and never transmit local data.
let local;
try{local=window.localStorage;}catch{local=null;}
if(local){const storage=new PostgresStorage(local,{notify:()=>window.dispatchEvent(new Event('workspace-sync'))});await storage.initialize();window.littlePagesStorage=storage;window.addEventListener('online',()=>storage.flush());window.addEventListener('focus',()=>{if(storage.status==='serverOffline')storage.flush();});}
await import('./app.js');
