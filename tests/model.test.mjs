import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StudioStore,STORAGE_KEY,makeState,makeBook,makePage,makeBlock,cloneBook,copyPageToBook,validateBooks,normalizeState,exportBackup,importBackup,BLOCK_TYPES } from '../dist/model.js';
const storage=(raw=null)=>{const values=new Map(raw===null?[]:[[STORAGE_KEY,raw]]);return {values,getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)};};
function legacy(){return {books:[{id:'old-book',title:'My ABC',childName:'Robin',paper:'a4',pages:[{id:'old-page',letter:'A',title:'Letter A',theme:'lavender',blocks:[{id:'old-hero',type:'hero',title:'A is for amazing!'},{id:'old-words',type:'words',title:'Little words, big discoveries',words:['Apple','Ant','Awesome'],columns:2,showLabels:true},{id:'old-note',type:'text',title:'My own title',text:'Keep this special note.'}]}]}],activeBookId:'old-book',activePageId:'old-page'};}
test('Fresh workspaces are valid and create independent multilingual pages',()=>{
  const state=makeState();validateBooks(state.books);assert.equal(state.books[0].pages.length,3);assert.equal(state.books[0].languages.length,5);assert.notEqual(state.books[0].pages[0].id,state.books[0].pages[1].id);
});
test('Every activity section is valid in every content language',()=>{
  for(const lang of ['en','de','it','fr','es']){const b=makeBook('Test',lang);b.pages[0].blocks=BLOCK_TYPES.map(type=>makeBlock(type,b.pages[0]));validateBooks([b]);}
});
test('Version 1 books migrate with stable concepts, custom words and authored notes intact',()=>{
  const state=normalizeState(legacy()),b=state.books[0],p=b.pages[0];assert.equal(state.schemaVersion,2);assert.equal(b.childName,'Robin');assert.equal(p.language,'en');assert.equal(p.title,'');assert.equal(p.blocks[0].title,'');assert.deepEqual(p.blocks[1].wordIds.slice(0,2),['noun.apple','noun.ant']);assert.equal(b.customWords[0].translations.en,'Awesome');assert.equal(p.blocks[2].title,'My own title');assert.equal(p.blocks[2].text,'Keep this special note.');
});
test('Version 1 backups can still be imported',()=>{
  const books=importBackup({format:'little-pages',version:1,books:legacy().books});assert.equal(books[0].pages[0].blocks[1].wordIds[0],'noun.apple');
});
test('Invalid saved content is preserved instead of overwritten',()=>{
  const original='{not-valid-json',disk=storage(original),store=new StudioStore(disk);assert.equal(store.recoveryRaw,original);store.commit(()=>store.book.title='Temporary work');assert.equal(store.persist(),false);assert.equal(disk.values.get(STORAGE_KEY),original);assert.equal(store.error,'storageRecovery');
});
test('Malformed data with an unknown section is preserved for recovery',()=>{
  const state=makeState();state.books[0].pages[0].blocks[0].type='unknown';const raw=JSON.stringify(state),disk=storage(raw),store=new StudioStore(disk);assert.equal(store.recoveryRaw,raw);assert.equal(store.error,'storageRecovery');assert.equal(disk.values.get(STORAGE_KEY),raw);
});
test('Edits persist and a second session restores active books and pages',()=>{
  const disk=storage(),s=new StudioStore(disk);s.commit(()=>{const p=makePage('Ñ',{language:'es'});s.book.pages.push(p);s.state.activePageId=p.id;});const restored=new StudioStore(disk);assert.equal(restored.page.letter,'Ñ');assert.equal(restored.page.language,'es');assert.equal(restored.book.pages.length,4);
});
test('Undo/redo preserves the chosen interface language',()=>{
  const s=new StudioStore(storage());s.commit(()=>s.book.title='Changed');s.changeLocale('fr');assert.ok(s.undo());assert.equal(s.book.title,'My first ABC');assert.equal(s.state.uiLocale,'fr');s.undo(true);assert.equal(s.book.title,'Changed');assert.equal(s.state.uiLocale,'fr');
});
test('Invalid transactions roll back completely',()=>{
  const s=new StudioStore(storage()),before=JSON.stringify(s.state);assert.throws(()=>s.commit(()=>s.page.blocks[0].type='script'));assert.equal(JSON.stringify(s.state),before);assert.equal(s.undoStack.length,0);
});
test('Storage errors retain in-memory work and expose a recoverable save failure',()=>{
  const s=new StudioStore({getItem(){return null},setItem(){throw new Error('quota');}});s.commit(()=>s.book.title='Keep this');assert.equal(s.book.title,'Keep this');assert.equal(s.error,'storageError');assert.ok(s.undo());
});
test('A stale tab cannot overwrite another tab’s books',()=>{
  const disk=storage(),s=new StudioStore(disk);s.persist();const original=disk.values.get(STORAGE_KEY);s.stale=true;assert.throws(()=>s.commit(()=>s.book.title='Stale'),/otherTab/);assert.equal(disk.values.get(STORAGE_KEY),original);assert.equal(s.book.title,'My first ABC');
});
test('A second tab cannot overwrite books before its storage notification arrives',()=>{
  const disk=storage(),first=new StudioStore(disk);first.persist();const second=new StudioStore(disk);
  first.commit(()=>first.book.title='Newer book');const saved=disk.values.get(STORAGE_KEY);
  second.commit(()=>second.book.title='Older tab edit');
  assert.equal(disk.values.get(STORAGE_KEY),saved);assert.equal(second.stale,true);assert.equal(second.error,'otherTab');
  assert.equal(second.book.title,'Older tab edit');
});
test('Book and page duplication keep independent content and fresh identifiers',()=>{
  const original=makeBook(),copy=cloneBook(original);assert.notEqual(copy.id,original.id);assert.notEqual(copy.pages[0].id,original.pages[0].id);assert.notEqual(copy.pages[0].blocks[0].id,original.pages[0].blocks[0].id);copy.pages[0].blocks[1].wordIds.pop();assert.equal(original.pages[0].blocks[1].wordIds.length,4);
});
test('Copying pages between books carries custom translations and remaps custom identifiers',()=>{
  const source=makeBook(),target=makeBook('Target');source.customWords.push({id:'custom.local',pos:'verb',topic:'everyday',emoji:'✨',translations:{en:'sparkle',de:'funkeln'}});source.pages[0].blocks[1].wordIds.push('custom.local');const p=copyPageToBook(source.pages[0],source,target);assert.notEqual(p.id,source.pages[0].id);assert.equal(target.customWords.length,1);assert.notEqual(target.customWords[0].id,'custom.local');assert.equal(target.customWords[0].translations.de,'funkeln');assert.ok(p.blocks[1].wordIds.includes(target.customWords[0].id));validateBooks([source,target]);
});
test('Version 2 backups round-trip all activity configuration and languages',()=>{
  const b=makeBook('Sprachen','de',['de','it','fr','es']);b.pages[0].blocks.push(makeBlock('sentence',b.pages[0]),makeBlock('conjugate',b.pages[0]));const copy=importBackup(JSON.parse(JSON.stringify(exportBackup(b))))[0];assert.deepEqual(copy,b);
});
test('Backup validation rejects repeated IDs, dangling vocabulary, invalid types and oversized words',()=>{
  const fresh=()=>[makeBook()];let b=fresh();b[0].pages[0].id=b[0].id;assert.throws(()=>validateBooks(b));b=fresh();b[0].pages[0].blocks[1].wordIds=['noun.missing'];assert.throws(()=>validateBooks(b));b=fresh();b[0].pages[0].blocks[0].type='__proto__';assert.throws(()=>validateBooks(b));b=fresh();b[0].customWords=[{id:'custom.bad',pos:'noun',emoji:'✨',translations:{en:'a'.repeat(81)}}];assert.throws(()=>validateBooks(b));
});
test('Unknown schemas and invalid alphabets cannot destroy saved books',()=>{
  const state=makeState();state.schemaVersion=99;assert.throws(()=>normalizeState(state));const book=makeBook();book.pages[0].letter='<';assert.throws(()=>validateBooks([book]));
});
