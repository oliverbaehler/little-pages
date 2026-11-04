import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import * as views from '../dist/views.js';
import { StudioStore,makeBlock,BLOCK_TYPES,STORAGE_KEY } from '../dist/model.js';
import { pageMarkup } from '../dist/page-renderer.js';
import { practiceDefaults,questionFor,ACTIVITY_TYPES } from '../dist/activities.js';

let source=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
const dependencies={};
for(const match of [...source.matchAll(/^import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?\s*$/gm)]){
  dependencies[match[2]]=await import(new URL(`../dist/${match[2]}`,import.meta.url));
  source=source.replace(match[0],`const {${match[1]}}=dependencies[${JSON.stringify(match[2])}];`);
}
function appHarness({width=1440,raw=null}={}){
  const nodes=new Map(),events={},windowEvents={},values=new Map(raw?[[STORAGE_KEY,raw]]:[]),downloads=[];
  const element=()=>({innerHTML:'',textContent:'',inert:false,dataset:{},classList:{add(){},remove(){}},focus(){},scrollIntoView(){},click(){if(this.download)downloads.push(this.download);}});
  for(const id of ['#app','#modal-root','#toast','#print-root','#catalog-results','#sidebar-results','#picker-results'])nodes.set(id,element());
  const document={title:'Little Pages',documentElement:{lang:'en'},activeElement:null,body:element(),querySelector:s=>nodes.get(s)||null,querySelectorAll:()=>[],createElement:element,addEventListener:(name,fn)=>events[name]=fn};
  const window={innerWidth:width,localStorage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)},addEventListener:(name,fn)=>windowEvents[name]=fn,print(){this.prints=(this.prints||0)+1;}};
  class Form {constructor(form){this.fields=form.fields;}get(key){const value=this.fields[key];return Array.isArray(value)?value[0]:value??null;}getAll(key){const value=this.fields[key];return value===undefined?[]:Array.isArray(value)?value:[value];}}
  const context={dependencies,window,document,FormData:Form,console,crypto:webcrypto,structuredClone,URL,Blob,requestAnimationFrame:fn=>fn(),setTimeout:()=>1,clearTimeout(){}};
  vm.createContext(context);vm.runInContext(source+'\nglobalThis.api={store,ui,actions,openModal,closeModal,preparePrint};',context);
  return {api:context.api,nodes,events,windowEvents,window,values,downloads,submit:(id,fields)=>events.submit({preventDefault(){},target:{id,fields}})};
}
const fake=dataset=>({dataset});
test('All views, dialogs, and activities render in every UI locale without missing keys',()=>{
  const store=new StudioStore({getItem(){return null},setItem(){}}),filter={lang:'en',query:'',pos:'',topic:'',letter:''};
  const ui={view:'editor',tab:'elements',selected:store.page.blocks[1].id,zoom:70,sidebarFilter:filter,catalogFilter:filter,pickerFilter:filter,catalogLimit:36,sidebarLimit:24,pickerLimit:24};
  for(const locale of ['en','de','it','fr','es']){
    store.state.uiLocale=locale;
    for(const name of ['renderHeader','renderSidebar','renderWorkspace','renderInspector','renderLibrary','renderVocabulary'])assert.equal(views[name](store,ui).includes('undefined'),false,`${locale}:${name}`);
    for(const kind of ['add-page','page-languages','new-book','book-settings','word-picker','custom-word','word-detail','preview','copy-page','confirm','recovery'])assert.ok(views.renderDialog(store,ui,{kind,language:'en',index:0,name:'Test',wordId:'verb.eat'}));
    for(const type of ACTIVITY_TYPES){const session={...practiceDefaults(store.page),type};assert.ok(views.renderPractice(store,session,questionFor(type,{...session,page:store.page,book:store.book})));}
  }
});
test('Parent UI language changes independently of the learning content',()=>{
  const h=appHarness();h.events.change({target:{id:'ui-language',value:'fr',dataset:{}}});assert.equal(h.api.store.state.uiLocale,'fr');assert.equal(h.api.store.page.language,'en');assert.equal(h.window.localStorage.getItem(STORAGE_KEY).includes('"uiLocale":"fr"'),true);assert.match(h.nodes.get('#app').innerHTML,/Mes livres/);assert.match(h.nodes.get('#app').innerHTML,/Let’s discover A!/);
});
test('A new German book starts with German letter words and a German vocabulary filter',()=>{
  const h=appHarness();h.api.actions['new-book']();h.submit('book-form',{title:'Meine Welt',language:'de',languages:['de','it','fr','es'],childName:'Sam',paper:'a4'});assert.equal(h.api.store.book.title,'Meine Welt');assert.equal(h.api.store.page.language,'de');assert.equal(h.api.store.page.blocks[1].wordIds[0],'noun.apple');assert.equal(h.api.ui.catalogFilter.lang,'de');assert.match(h.nodes.get('#app').innerHTML,/Apfel/);
});
test('Changing a page language preserves the chosen concepts and custom headings',()=>{
  const h=appHarness(),ids=[...h.api.store.page.blocks[1].wordIds];h.api.store.page.blocks[0].title='A special heading';h.api.actions['page-languages']();h.submit('page-language-form',{language:'it',languages:['it','fr']});assert.equal(h.api.store.page.language,'it');assert.deepEqual(h.api.store.page.blocks[1].wordIds,ids);assert.equal(h.api.store.page.blocks[0].title,'A special heading');assert.match(h.nodes.get('#app').innerHTML,/mela/);
});
test('Multilingual car cards display all selected language equivalents',()=>{
  const h=appHarness();h.api.actions['detail-add-translation'](fake({wordId:'noun.car'}));const block=h.api.store.page.blocks.at(-1);assert.equal(block.type,'translate');const html=pageMarkup(h.api.store.page,h.api.store.book);for(const text of ['car','Auto','automobile','voiture','coche'])assert.ok(html.includes(text),text);
});
test('Any word type can be added and custom multilingual words survive reload',()=>{
  const h=appHarness();h.api.actions['add-word'](fake({wordId:'verb.run'}));assert.equal(h.api.store.page.blocks[1].wordIds.at(-1),'verb.run');h.api.actions['custom-word']();h.submit('custom-word-form',{en:'sparkle',de:'funkeln',it:'scintillare',fr:'scintiller',es:'brillar',pos:'verb',emoji:'✨'});const word=h.api.store.book.customWords[0];assert.equal(word.pos,'verb');assert.equal(word.translations.fr,'scintiller');const restored=appHarness({raw:h.values.get(STORAGE_KEY)});assert.equal(restored.api.store.book.customWords[0].translations.de,'funkeln');
});
test('Adding duplicate words or more than 12 words does not corrupt the section',()=>{
  const h=appHarness(),b=h.api.store.page.blocks[1];h.api.actions['add-word'](fake({wordId:'noun.apple'}));assert.equal(b.wordIds.length,4);for(const id of ['verb.run','verb.eat','adjective.red','adjective.big','noun.dog','noun.bear','noun.house','noun.book','noun.chair'])h.api.actions['add-word'](fake({wordId:id}));assert.equal(h.api.store.page.blocks[1].wordIds.length,12);
});
test('Custom word text is rendered as escaped text rather than HTML',()=>{
  const h=appHarness();h.api.actions['custom-word']();h.submit('custom-word-form',{en:'<img src=x onerror=alert(1)>',pos:'noun',emoji:'<svg>'});const html=h.nodes.get('#app').innerHTML;assert.match(html,/&lt;img/);assert.equal(html.includes('<img src=x'),false);assert.equal(h.api.store.book.customWords[0].emoji.includes('<'),false);
});
test('Typing keeps the editing control intact and groups the field into one undo step',()=>{
  const h=appHarness(),el={id:'section-title',dataset:{property:'title'},value:'My heading',matches:s=>s.includes('textarea')};h.events.input({target:el});el.value='My edited heading';h.events.input({target:el});assert.equal(h.api.store.page.blocks[1].title,'My edited heading');assert.equal(h.api.store.undoStack.length,1);h.api.actions.undo();assert.equal(h.api.store.page.blocks[1].title,'');
});
test('Counting cards replace their picture instead of appending multiple concepts',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'count'}));h.api.actions['add-word'](fake({wordId:'noun.cat'}));const b=h.api.store.page.blocks.at(-1);assert.equal(b.type,'count');assert.equal(b.wordIds.length,1);assert.equal(b.wordIds[0],'noun.cat');
});
test('Native drag-and-drop action handlers reorder sections and pages',()=>{
  const h=appHarness(),transfer={setData(){}};
  const start=dataset=>h.events.dragstart({target:{closest:()=>fake(dataset)},dataTransfer:transfer});
  const drop=dataset=>h.events.drop({preventDefault(){},target:{closest:()=>fake(dataset)}});
  const ids=h.api.store.book.pages.map(p=>p.id);start({dragType:'page',id:ids[0]});drop({pageDrop:ids[2]});assert.equal(h.api.store.book.pages.at(-1).id,ids[0]);
  const first=h.api.store.page.blocks[0].id,last=h.api.store.page.blocks.at(-1).id;start({dragType:'block',id:last});drop({blockDrop:first});assert.equal(h.api.store.page.blocks[0].id,last);
  start({dragType:'palette',type:'sentence'});drop({blockDrop:'end'});assert.equal(h.api.store.page.blocks.at(-1).type,'sentence');
});
test('Sentence practice accepts a correct sentence and cannot count it twice',()=>{
  const h=appHarness();h.api.actions.practice(fake({type:'sentence'}));const q=h.api.ui.question;for(let id=0;id<q.solution.length;id++)h.api.actions['pick-token'](fake({tokenId:String(id)}));h.api.actions['check-sentence']();assert.equal(h.api.ui.practice.score,1);assert.equal(h.api.ui.practice.solved,true);h.api.actions['clear-tokens']();h.api.actions['check-sentence']();assert.equal(h.api.ui.practice.score,1);h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);assert.equal(h.api.ui.practice.solved,false);
});
test('Wrong quiz answers invite another attempt and correct answers advance once',()=>{
  const h=appHarness();h.api.actions.practice(fake({type:'verb'}));h.api.actions['answer-practice'](fake({answer:'wrong'}));assert.equal(h.api.ui.practice.feedback,'tryAgain');assert.equal(h.api.ui.practice.score,0);h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));assert.equal(h.api.ui.practice.score,1);h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));assert.equal(h.api.ui.practice.score,1);
});
test('Modal backgrounds are inert and close restores editor interactions',()=>{
  const h=appHarness();h.api.actions.preview();assert.equal(h.nodes.get('#app').inert,true);assert.match(h.nodes.get('#modal-root').innerHTML,/aria-modal="true"/);h.api.actions['close-modal']();assert.equal(h.nodes.get('#app').inert,false);assert.equal(h.nodes.get('#modal-root').innerHTML,'');
});
test('Print output contains all pages and no editing actions in either paper format',()=>{
  const h=appHarness();for(const paper of ['a4','letter']){h.api.store.book.paper=paper;h.api.actions.print();const root=h.nodes.get('#print-root');assert.equal(root.dataset.paper,paper);assert.equal((root.innerHTML.match(/class="learning-page"/g)||[]).length,3);assert.equal(root.innerHTML.includes('data-action='),false);assert.match(root.innerHTML,new RegExp(`size:${paper==='a4'?'A4':'letter'}`));}assert.equal(h.window.prints,2);
});
test('Every printable activity renders with translated instructions in all five languages',()=>{
  const h=appHarness();for(const language of ['en','de','it','fr','es']){h.api.store.page.language=language;h.api.store.page.blocks=BLOCK_TYPES.map(type=>makeBlock(type,h.api.store.page));const html=pageMarkup(h.api.store.page,h.api.store.book,{answers:true});assert.equal(html.includes('undefined'),false);assert.equal(html.includes('data-action='),false);assert.ok(html.includes(`lang="${language}"`));assert.ok(html.includes('conjugation-table'));}
});
test('Narrow viewports start with a page that fits their width',()=>{
  for(const width of [320,375,390,430,640]){const h=appHarness({width});assert.ok(640*h.api.ui.zoom/100<=width-34,`${width}:${h.api.ui.zoom}`);}
});
test('Bulk alphabet creation skips existing pages and includes German umlauts',()=>{
  const h=appHarness();h.api.store.book.language='de';h.api.actions['add-page']();h.api.actions['full-alphabet']();const pages=h.api.store.book.pages.filter(p=>p.language==='de');assert.equal(pages.length,29);assert.ok(pages.some(p=>p.letter==='Ä'));h.api.actions['add-page']();h.api.actions['full-alphabet']();assert.equal(h.api.store.book.pages.filter(p=>p.language==='de').length,29);
});
test('Storage events block further content writes from a stale tab',()=>{
  const h=appHarness(),before=h.values.get(STORAGE_KEY);h.windowEvents.storage({key:STORAGE_KEY,newValue:'changed'});assert.equal(h.api.store.stale,true);assert.throws(()=>h.api.actions['add-block'](fake({type:'text'})),/otherTab/);assert.equal(h.values.get(STORAGE_KEY),before);
});
test('New-page language and number categories preserve all existing letter and activity templates',()=>{
  const h=appHarness();h.api.actions['add-page']();let html=h.nodes.get('#modal-root').innerHTML;assert.match(html,/Language pages/);assert.match(html,/Number pages/);assert.match(html,/data-letter="A"/);for(const type of ['words','trace','find','draw','text','translate','match','sentence','conjugate','sort'])assert.ok(html.includes(`data-section="${type}"`),type);
  h.api.actions['page-category'](fake({category:'numbers'}));html=h.nodes.get('#modal-root').innerHTML;for(const mode of ['trace','choose','color','sequence','more'])assert.ok(html.includes(`data-number-mode="${mode}"`),mode);assert.equal(html.includes('data-letter="Z"'),false);
});
test('A number page opens its editable task without adding language sections',()=>{
  const h=appHarness();h.api.actions['add-page']();h.api.actions['create-page'](fake({letter:'A',template:'numbers',numberMode:'choose'}));assert.equal(h.api.store.page.template,'numbers');assert.equal(h.api.store.page.kind,'activity');assert.equal(h.api.store.page.blocks.length,1);assert.equal(h.api.store.page.blocks[0].mode,'choose');assert.equal(h.api.ui.selected,h.api.store.page.blocks[0].id);
});
test('Coloring style changes apply to the canvas and print output and can be undone',()=>{
  const h=appHarness();h.events.change({target:{dataset:{pageProperty:'imageStyle'},value:'outline',matches:()=>false}});assert.equal(h.api.store.page.imageStyle,'outline');assert.match(h.nodes.get('#app').innerHTML,/learning-page outline-mode/);h.api.actions.print();assert.match(h.nodes.get('#print-root').innerHTML,/outline-art/);h.api.actions.undo();assert.equal(h.api.store.page.imageStyle,'color');
});
test('Shuffling counting pictures changes their saved seed without changing quantity',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'count'}));const original=h.api.store.page.blocks.at(-1).layoutSeed;h.api.actions['shuffle-pictures']();const b=h.api.store.page.blocks.at(-1);assert.equal(b.count,3);assert.equal(typeof b.layoutSeed,'number');h.api.actions.undo();assert.equal(h.api.store.page.blocks.at(-1).layoutSeed,original);
});
test('Number activities support zero and replacing their single picture',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'numbers'}));h.events.change({target:{dataset:{property:'number'},type:'number',min:'0',value:'0',matches:()=>false}});let b=h.api.store.page.blocks.at(-1);assert.equal(b.number,0);h.api.actions['add-word'](fake({wordId:'noun.duck'}));b=h.api.store.page.blocks.at(-1);assert.equal(b.wordIds.length,1);assert.equal(b.wordIds[0],'noun.duck');
});
