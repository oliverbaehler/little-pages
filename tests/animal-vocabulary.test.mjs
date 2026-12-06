import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {animalArtKeys,animalIllustration} from '../dist/animal-art.js';
import {vocabulary,getWord,label,searchWords,wordArt,LANGUAGES} from '../dist/vocabulary.js';
import {makeBook,makePage,makeBlock,exportBackup,importBackup} from '../dist/model.js';
import {pageMarkup} from '../dist/page-renderer.js';
import {questionFor,isCorrect} from '../dist/activities.js';
import {esc} from '../dist/ui-utils.js';

const files=['013-garden-insects-and-small-animals','014-garden-and-world-birds','015-farm-woodland-and-world-mammals','016-pond-sea-and-reptile-animals','017-more-garden-and-wetland-birds','018-more-garden-insects','019-more-woodland-and-world-mammals','020-more-pond-and-coastal-animals','021-woodland-wetland-and-world-birds','022-butterflies-and-pond-insects','023-small-and-world-mammals','024-rivers-reefs-and-reptiles'];
const words=(await Promise.all(files.map(async file=>JSON.parse(await readFile(new URL(`../data/imports/${file}.json`,import.meta.url),'utf8'))))).flatMap(batch=>batch.concepts);

test('The animal expansion has complete local vector drawings, including coloring outlines without emoji or network fallbacks',()=>{
  assert.equal(words.length,288);assert.equal(new Set(words.map(w=>w.id)).size,words.length);
  assert.deepEqual([...animalArtKeys].sort(),words.map(w=>w.id.slice(5)).sort());
  for(const word of words){
    const actual=getWord(word.id);assert.ok(actual);assert.equal(actual.topic,'animals');assert.deepEqual(actual.translations,word.translations);
    const art=wordArt(actual),outline=wordArt(actual,{style:'outline'});
    assert.match(art,/^<svg /);assert.ok(art.includes(`data-animal-art="${word.id.slice(5)}"`));
    assert.equal(/<script|<image|<foreignObject|href=|emoji-art|data-outline-fallback/.test(art+outline),false,word.id);
    assert.match(outline,/class="outline-art"/);assert.match(outline,/stroke="#222"/);assert.equal(/#[0-9a-f]{6}/i.test(outline),false);
  }
  for(const key of ['missing','constructor','__proto__','<script>'])assert.equal(animalIllustration(key),'');
});
test('Common animal names remain independently searchable in every language, including related animals and accent-free queries',()=>{
  for(const word of words)for(const lang of Object.keys(LANGUAGES)){
    const results=searchWords({lang,query:label(getWord(word.id),lang),pos:'noun',topic:'animals'});assert.ok(results.some(result=>result.id===word.id),`${word.id}:${lang}`);
  }
  for(const [query,id]of [['mesange bleue','blue-tit'],['ciguena','stork'],['Kleinlibelle','damselfly'],['ciuffolotto','bullfinch'],['luciérnaga','firefly'],['gamse','chamois'],['grebe huppe','great-crested-grebe'],['argo azzurro','common-blue'],['vicuna','vicuna'],['típula','cranefly'],['luì piccolo','chiffchaff'],['octodon','degu']]){
    assert.ok(searchWords({lang:'en',query,topic:'animals'}).some(w=>w.id==='noun.'+id),query);
  }
  assert.ok(searchWords({lang:'de',query:'ciguena',topic:'animals'}).some(w=>w.id==='noun.stork'));
  for(const [first,second]of [['rabbit','hare'],['deer','roe-deer'],['bee','bumblebee'],['butterfly','moth'],['dragonfly','damselfly'],['turtle','tortoise'],['seal','sea-lion'],['goldcrest','firecrest'],['common-redstart','black-redstart'],['clam','scallop'],['platypus','beaver'],['blue-jay','jay'],['nautilus','snail'],['jerboa','gerbil'],['backswimmer','water-boatman'],['salamander','fire-salamander']])assert.notDeepEqual(getWord('noun.'+first).translations,getWord('noun.'+second).translations);
});
test('Every new animal survives multilingual book backups, printable vectors, and page-scoped translation games',()=>{
  const book=makeBook('Animal discoveries');book.pages=[];
  for(let i=0;i<words.length;i+=12){const page=makePage('A',{blank:true}),block=makeBlock('translate',page);block.wordIds=words.slice(i,i+12).map(w=>w.id);page.blocks=[block];book.pages.push(page);}
  const restored=importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0];assert.deepEqual(restored,book);
  for(const lang of Object.keys(LANGUAGES)){
    for(const page of restored.pages){
      page.language=lang;page.imageStyle='outline';const html=pageMarkup(page,restored);assert.match(html,/outline-art/);assert.equal(html.includes('data-outline-fallback'),false);
      for(const id of page.blocks[0].wordIds){assert.ok(html.includes(`data-animal-art="${id.slice(5)}"`));for(const text of Object.values(getWord(id).translations))assert.ok(html.includes(esc(text)));}
      for(const targetLang of Object.keys(LANGUAGES).filter(l=>l!==lang))for(let index=0;index<page.blocks[0].wordIds.length;index++){
        const q=questionFor('translation',{page,book:restored,lang,targetLang,scope:'page',index,seed:17});assert.ok(page.blocks[0].wordIds.includes(q.answer));assert.ok(isCorrect(q,q.answer));assert.equal(new Set(q.options.map(w=>label(w,targetLang))).size,q.options.length);
      }
    }
  }
  assert.ok(vocabulary.filter(w=>w.topic==='animals').length>=403);
});
