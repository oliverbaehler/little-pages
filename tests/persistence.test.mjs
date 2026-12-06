import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PostgresStorage, REMOTE_META_KEY } from '../dist/persistence.js';
import { makeState, STORAGE_KEY } from '../dist/model.js';
import { ACTIVITY_STORAGE_KEY } from '../dist/daily-word.js';

const activities=()=>({version:1,language:'en',games:{}});
function disk(state=makeState()){const values=new Map(state?[[STORAGE_KEY,JSON.stringify(state)],[ACTIVITY_STORAGE_KEY,JSON.stringify(activities())]]:[]);return {values,getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)};}
function service(initial=null){
  let remote=initial,calls=[],offline=false,onPut=null;
  const fetchImpl=async(url,options)=>{
    const {method}=options;calls.push(method);if(offline)throw new Error('network unavailable');
    const body=options.body?JSON.parse(options.body):null;
    if(method==='GET')return {ok:!!remote,status:remote?200:404,json:async()=>structuredClone(remote)};
    if(method==='POST'){remote={...body,workspaceId:'test-workspace',revision:1};return {ok:true,status:201,json:async()=>structuredClone(remote)};}
    assert.equal(options.headers['X-Workspace-Id'],remote.workspaceId);
    if(onPut){const callback=onPut;onPut=null;await callback();}
    if(Number(options.headers['If-Match'].replaceAll('"',''))!==remote.revision)return {ok:false,status:409};
    remote={...body,workspaceId:remote.workspaceId,revision:remote.revision+1};return {ok:true,status:200,json:async()=>structuredClone(remote)};
  };
  return {fetchImpl,get remote(){return remote;},set remote(value){remote=value;},calls,set offline(value){offline=value;},set onPut(value){onPut=value;}};
}
test('The first connection migrates readable browser books and activity settings exactly once',async()=>{
  const local=disk(),original=local.getItem(STORAGE_KEY),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  assert.equal(store.status,'serverSaved');assert.deepEqual(api.calls,['GET','POST']);assert.deepEqual(api.remote.state,JSON.parse(original));
  await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(api.calls.filter(method=>method==='POST').length,1);assert.equal(local.getItem(STORAGE_KEY),original);
});
test('Native browser fetch retains its global receiver instead of receiving the storage adapter',async()=>{
  const api=service();async function nativeLikeFetch(...args){assert.equal(this,globalThis);return api.fetchImpl(...args);}
  const store=await new PostgresStorage(disk(),{fetchImpl:nativeLikeFetch}).initialize();assert.equal(store.status,'serverSaved');
});
test('A new browser with a valid session restores its database workspace',async()=>{
  const state=makeState();state.books[0].title='Database book';const local=disk(null),api=service({workspaceId:'existing',revision:8,state,activities:activities()});
  const store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(store.revision,8);assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Database book');
});
test('Offline edits remain local, then upload with the expected database revision',async()=>{
  const local=disk(),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();api.offline=true;
  const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='Offline edit';store.setItem(STORAGE_KEY,JSON.stringify(state));await store.flush();clearTimeout(store.timer);
  assert.equal(store.status,'serverOffline');assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Offline edit');assert.notEqual(api.remote.state.books[0].title,'Offline edit');
  api.offline=false;const restored=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(restored.status,'serverSaved');assert.equal(api.remote.state.books[0].title,'Offline edit');assert.equal(api.remote.revision,2);
});
test('Changed database data replaces only a device copy with no unsynchronized edits',async()=>{
  const local=disk(),api=service();await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();api.remote={...structuredClone(api.remote),revision:2};api.remote.state.books[0].title='Newer server edit';
  await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Newer server edit');
});
test('Conflicting offline and server edits preserve both copies and block an automatic overwrite',async()=>{
  const local=disk(),api=service();await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='Device edit';local.setItem(STORAGE_KEY,JSON.stringify(state));api.remote={...structuredClone(api.remote),revision:2};api.remote.state.books[0].title='Server edit';
  const store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(store.status,'serverConflict');assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Device edit');assert.equal(api.remote.state.books[0].title,'Server edit');assert.equal(api.calls.includes('PUT'),false);
});
test('Edits made during a save are drained into a second revision instead of being lost',async()=>{
  const local=disk(),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='First edit';store.setItem(STORAGE_KEY,JSON.stringify(state));api.onPut=()=>{state.books[0].title='Latest edit';store.setItem(STORAGE_KEY,JSON.stringify(state));};await store.flush();clearTimeout(store.timer);
  assert.equal(api.remote.state.books[0].title,'Latest edit');assert.equal(api.remote.revision,3);assert.equal(store.status,'serverSaved');
});
test('Unreadable device data is not overwritten or sent to the database',async()=>{
  const local=disk();local.setItem(STORAGE_KEY,'{bad json');const api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(store.status,'serverLocalRecovery');assert.equal(local.getItem(STORAGE_KEY),'{bad json');assert.equal(api.calls.length,0);
});
test('A revision conflict during an active save does not acknowledge the unsaved payload',async()=>{
  const local=disk(),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize(),ack=local.getItem(REMOTE_META_KEY);const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='My edit';store.setItem(STORAGE_KEY,JSON.stringify(state));api.remote={...structuredClone(api.remote),revision:9};await store.flush();assert.equal(store.status,'serverConflict');assert.equal(local.getItem(REMOTE_META_KEY),ack);assert.notEqual(api.remote.state.books[0].title,'My edit');
});
test('Edits during the first workspace upload survive reconnect and reach the next revision',async()=>{
  const local=disk(),api=service();api.offline=true;
  const store=await new PostgresStorage(local,{fetchImpl:async(url,options)=>{
    const response=await api.fetchImpl(url,options);
    if(options.method==='POST'){const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='Typed during migration';store.setItem(STORAGE_KEY,JSON.stringify(state));}
    return response;
  }}).initialize();
  api.offline=false;await store.flush();clearTimeout(store.timer);
  assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Typed during migration');
  assert.equal(api.remote.state.books[0].title,'Typed during migration');assert.equal(api.remote.revision,2);
});
test('Edits during a reconnect read are compared with the latest server revision before adoption',async()=>{
  const local=disk(),api=service();await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  api.remote={...structuredClone(api.remote),revision:2};api.remote.state.books[0].title='Server edit';api.offline=true;
  const store=await new PostgresStorage(local,{fetchImpl:async(url,options)=>{
    const response=await api.fetchImpl(url,options);
    if(options.method==='GET'){const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='Typed during reconnect';store.setItem(STORAGE_KEY,JSON.stringify(state));}
    return response;
  }}).initialize();
  api.offline=false;await store.flush();clearTimeout(store.timer);
  assert.equal(store.status,'serverConflict');assert.equal(api.remote.state.books[0].title,'Server edit');
  assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Typed during reconnect');assert.equal(api.calls.includes('PUT'),false);
});
test('A database unavailable at startup reconnects automatically without another edit or focus event',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});const local=disk(),api=service();api.offline=true;
  const store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();assert.equal(store.status,'serverOffline');
  api.offline=false;t.mock.timers.tick(5000);await store.inFlight;
  assert.equal(store.status,'serverSaved');assert.deepEqual(api.remote.state,JSON.parse(local.getItem(STORAGE_KEY)));assert.equal(api.remote.revision,1);
});
test('Version 1 custom words receive stable migrated IDs in both device and database copies',async()=>{
  const old={books:[{id:'legacy-book',title:'First words',childName:'',paper:'a4',pages:[{id:'legacy-page',letter:'A',title:'Letter A',theme:'lavender',blocks:[{id:'legacy-words',type:'words',title:'',words:['Apple','Family nickname'],columns:2,showLabels:true}]}]}],activeBookId:'legacy-book',activePageId:'legacy-page'};
  const local=disk(old),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  const migrated=JSON.parse(local.getItem(STORAGE_KEY));assert.equal(migrated.schemaVersion,2);assert.equal(migrated.books[0].customWords[0].translations.en,'Family nickname');
  assert.deepEqual(migrated,api.remote.state);await store.flush();assert.equal(api.remote.revision,1);assert.equal(store.status,'serverSaved');
});
test('Another tab acknowledging a newer revision never grants an old adapter permission to overwrite it',async()=>{
  const local=disk(),api=service(),store=await new PostgresStorage(local,{fetchImpl:api.fetchImpl}).initialize();
  const state=JSON.parse(local.getItem(STORAGE_KEY));state.books[0].title='Unsynchronized tab edit';store.setItem(STORAGE_KEY,JSON.stringify(state));
  api.remote={...structuredClone(api.remote),revision:2};api.remote.state.books[0].title='Other tab saved this';
  const meta=JSON.parse(local.getItem(REMOTE_META_KEY));local.setItem(REMOTE_META_KEY,JSON.stringify({...meta,revision:2,hash:'another-tab-hash'}));
  await store.flush();clearTimeout(store.timer);
  assert.equal(store.status,'serverConflict');assert.equal(api.remote.state.books[0].title,'Other tab saved this');
  assert.equal(JSON.parse(local.getItem(STORAGE_KEY)).books[0].title,'Unsynchronized tab edit');
});
