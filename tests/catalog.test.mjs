import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vocabulary, LANGUAGES, PARTS, TOPICS, getWord, searchWords, initialLetter, alphabet, wordArt } from '../dist/vocabulary.js';
import { messages,t } from '../dist/i18n.js';
import { conjugations,conjugate,sentences,sentenceTokens,shuffled } from '../dist/grammar.js';
import { makeBook,makePage,letterWords } from '../dist/model.js';
import { questionFor,isCorrect,ACTIVITY_TYPES } from '../dist/activities.js';

test('Catalog has unique shared concepts, all five translations, and eleven word types',()=>{
  assert.ok(vocabulary.length>=600);assert.equal(new Set(vocabulary.map(w=>w.id)).size,vocabulary.length);
  for(const w of vocabulary){assert.ok(PARTS.includes(w.pos),w.id);assert.ok(TOPICS.includes(w.topic),w.id);for(const lang of Object.keys(LANGUAGES))assert.ok(w.translations[lang]?.trim(),`${w.id}:${lang}`);assert.ok(wordArt(w));}
  for(const pos of PARTS)assert.ok(vocabulary.filter(w=>w.pos===pos).length>=6,pos);
});
test('Car is one concept with the requested five translations',()=>{
  assert.deepEqual(getWord('noun.car').translations,{en:'car',de:'Auto',it:'automobile',fr:'voiture',es:'coche'});
});
test('Vocabulary search is multilingual, accent tolerant, and combines filters',()=>{
  assert.ok(searchWords({lang:'en',query:'voiture'}).some(w=>w.id==='noun.car'));
  assert.ok(searchWords({lang:'fr',query:'ecouter',pos:'verb'}).some(w=>w.id==='verb.listen'));
  const results=searchWords({lang:'de',pos:'verb',topic:'actions',letter:'S'});assert.ok(results.length>0);assert.ok(results.every(w=>w.pos==='verb'&&w.topic==='actions'&&initialLetter(w.translations.de,'de')==='S'));
});
test('Letters respect German umlauts, Spanish ñ, and French accents',()=>{
  assert.equal(initialLetter('Ärmel','de'),'Ä');assert.equal(initialLetter('Öl','de'),'Ö');assert.equal(initialLetter('ñandú','es'),'Ñ');assert.equal(initialLetter('éléphant','fr'),'E');
  for(const lang of Object.keys(LANGUAGES))for(const letter of alphabet(lang))assert.ok(searchWords({lang,letter}).length,`${lang}:${letter}`);
});
test('Starter letter words match their localized initial in all alphabets',()=>{
  for(const lang of Object.keys(LANGUAGES))for(const letter of alphabet(lang))for(const id of letterWords(letter,lang))assert.equal(initialLetter(getWord(id).translations[lang],lang),letter,`${id}:${lang}`);
  assert.deepEqual(letterWords('A','de'),['noun.apple','noun.ant','noun.car','noun.monkey']);
});
test('Every interface key exists in every locale with the same placeholders',()=>{
  const keys=Object.keys(messages.en).sort();assert.ok(keys.length>230);
  for(const lang of Object.keys(LANGUAGES)){assert.deepEqual(Object.keys(messages[lang]).sort(),keys);for(const key of keys){assert.ok(messages[lang][key]);assert.deepEqual([...messages[lang][key].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),[...messages.en[key].matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort(),`${lang}:${key}`);}}
  assert.equal(t('de','progress',{n:1}),'1 Entdeckung');assert.equal(t('fr','pageCount',{n:1}),'1 page');assert.equal(t('es','wordCount',{n:2}),'2 palabras');assert.throws(()=>t('en','nonexistent-key'));
});
test('Curated conjugations have six explicit forms in each language',()=>{
  assert.equal(Object.keys(conjugations).length,24);
  for(const id of Object.keys(conjugations)){assert.equal(getWord(id).pos,'verb');for(const lang of Object.keys(LANGUAGES)){const rows=conjugate(id,lang);assert.equal(rows.length,6);assert.ok(rows.every(row=>row.form&&row.pronoun&&!row.form.includes('undefined')));}}
});
test('Irregular verbs, German person changes, and French elision remain correct',()=>{
  assert.deepEqual(conjugate('verb.eat','de').map(r=>r.form),['esse','isst','isst','essen','esst','essen']);
  assert.equal(conjugate('verb.have','fr')[0].phrase,'j’ai');assert.equal(conjugate('verb.love','fr')[0].phrase,'j’aime');
  assert.equal(conjugate('verb.play','it')[1].form,'giochi');assert.equal(conjugate('verb.go','es')[4].form,'vais');assert.equal(conjugate('verb.be','en')[2].form,'is');
  assert.equal(conjugate('verb.bake','de'),null);
});
test('Picture sentences contain complete authored language versions and real visual concepts',()=>{
  assert.equal(sentences.length,32);assert.equal(new Set(sentences.map(s=>s.id)).size,sentences.length);
  for(const scene of sentences){for(const id of scene.concepts)assert.ok(getWord(id),`${scene.id}:${id}`);for(const lang of Object.keys(LANGUAGES)){assert.match(scene.translations[lang],/[.!?]$/);assert.ok(sentenceTokens(scene,lang).length>=2);}}
  assert.equal(sentences.find(s=>s.id==='apple').translations.de,'Ich esse einen Apfel.');assert.equal(sentences.find(s=>s.id==='apple-red').translations.it,'La mela è rossa.');
});
test('Activity questions always have a valid correct answer across every language',()=>{
  const book=makeBook();
  for(const lang of Object.keys(LANGUAGES))for(const type of ACTIVITY_TYPES)for(let index=0;index<15;index++){
    const page=makePage('A',{language:lang});const q=questionFor(type,{page,book,lang,targetLang:lang==='de'?'fr':'de',index,seed:123});
    if(type==='sentence'){assert.ok(isCorrect(q,q.solution.map(text=>({text}))));assert.ok(!isCorrect(q,[]));assert.equal(q.tiles.length,q.solution.length);}
    else {const options=q.options.map(o=>typeof o==='object'?o.id:o);assert.ok(options.includes(q.answer),`${type}:${lang}`);assert.equal(new Set(options).size,options.length);assert.ok(isCorrect(q,q.answer));assert.ok(!isCorrect(q,'wrong'));}
  }
});
test('Practice handles insufficient page words and a missing target language explicitly',()=>{
  const book=makeBook(),page=makePage('A',{blank:true,languages:['en']});
  assert.throws(()=>questionFor('translation',{page,book,targetLang:'de',scope:'page'}),/tooFewWords/);
  assert.throws(()=>questionFor('translation',{page,book,targetLang:'en'}),/matchNeedLanguages/);
  assert.throws(()=>questionFor('sort',{page,book,scope:'page'}),/tooFewWords/);
});
test('Shuffling is deterministic and preserves duplicate sentence tiles',()=>{
  const original=['a','b','a','c'];assert.deepEqual(shuffled(original,7),shuffled(original,7));assert.deepEqual(shuffled(original,7).sort(),original.toSorted());assert.deepEqual(original,['a','b','a','c']);
});
