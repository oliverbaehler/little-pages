import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vocabulary, LANGUAGES, PARTS, TOPICS, getWord, label, searchWords, initialLetter, alphabet, wordArt } from '../dist/vocabulary.js';
import { lexiconGroups } from '../dist/data/lexicon.js';
import { messages,t } from '../dist/i18n.js';
import { conjugations,conjugate,sentences,sentenceTokens,shuffled } from '../dist/grammar.js';
import { makeBook,makePage,makeBlock,letterWords,exportBackup,importBackup } from '../dist/model.js';
import { questionFor,isCorrect,ACTIVITY_TYPES } from '../dist/activities.js';
import { pageMarkup } from '../dist/page-renderer.js';
import { esc } from '../dist/ui-utils.js';

test('Catalog has unique shared concepts, all five translations, and eleven word types',()=>{
  assert.ok(vocabulary.length>=840);assert.equal(new Set(vocabulary.map(w=>w.id)).size,vocabulary.length);
  for(const w of vocabulary){assert.ok(PARTS.includes(w.pos),w.id);assert.ok(TOPICS.includes(w.topic),w.id);for(const lang of Object.keys(LANGUAGES))assert.ok(w.translations[lang]?.trim(),`${w.id}:${lang}`);assert.ok(wordArt(w));}
  for(const pos of PARTS)assert.ok(vocabulary.filter(w=>w.pos===pos).length>=6,pos);
});
test('Curated rows have an explicit graphic and exactly five intact translations',()=>{
  for(const [pos,topic,rows] of lexiconGroups)for(const row of rows.trim().split('\n')){
    const columns=row.split('|');assert.equal(columns.length,7,`${pos}:${topic}:${row}`);
    assert.match(columns[1],/\p{Emoji}/u,columns[0]);
    for(const text of columns.slice(2)){assert.equal(text,text.trim(),columns[0]);assert.equal(text,text.normalize('NFC'),columns[0]);}
  }
});
test('Noun and verb homographs keep distinct concepts and their own graphics in every language',()=>{
  for(const key of ['bowl','fish','wave']){
    const noun=getWord(`noun.${key}`),verb=getWord(`verb.${key}`);
    assert.notDeepEqual(noun.translations,verb.translations);
    assert.ok(wordArt(noun).includes(noun.emoji));assert.ok(wordArt(verb).includes(verb.emoji));
    assert.notEqual(wordArt(noun),wordArt(verb));
    for(const lang of Object.keys(LANGUAGES))for(const word of [noun,verb]){
      assert.ok(searchWords({lang,query:word.translations[lang],pos:word.pos}).some(w=>w.id===word.id),`${word.id}:${lang}`);
    }
  }
});
test('Expanded picture vocabulary survives backups and produces multilingual print cards and matching questions',()=>{
  const book=makeBook('Picture words'),page=makePage('A',{blank:true});
  const ids=['noun.donkey','noun.tea','noun.snowman','noun.sponge','noun.minibus','verb.brush-teeth','verb.pack','adjective.shy','noun.ox','noun.abacus','adverb.right','expression.youre-welcome'];
  const block=makeBlock('translate',page);block.wordIds=ids;page.blocks=[block];book.pages=[page];
  const restored=importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0];
  assert.deepEqual(restored.pages[0].blocks[0].wordIds,ids);
  for(const lang of Object.keys(LANGUAGES)){
    restored.pages[0].language=lang;
    const html=pageMarkup(restored.pages[0],restored);
    for(const id of ids)for(const translation of Object.values(getWord(id).translations))assert.ok(html.includes(esc(translation)),`${id}:${translation}`);
    const question=questionFor('translation',{page:restored.pages[0],book:restored,lang,targetLang:lang==='es'?'de':'es',scope:'page',seed:17});
    assert.ok(ids.includes(question.word.id));assert.ok(isCorrect(question,question.word.id));
    assert.equal(conjugate('verb.brush-teeth',lang),null);
  }
  assert.ok(searchWords({lang:'en',query:'ane',topic:'animals'}).some(w=>w.id==='noun.donkey'));
  assert.ok(searchWords({lang:'de',query:'te',pos:'noun',topic:'food'}).some(w=>w.id==='noun.tea'));
  assert.ok(searchWords({lang:'en',query:'boeuf',pos:'noun',topic:'animals'}).some(w=>w.id==='noun.ox'));
  assert.ok(searchWords({lang:'it',query:'abaco',pos:'noun',topic:'home'}).some(w=>w.id==='noun.abacus'));
});
test('Authored requests retain complete punctuation and natural equivalents through backups, printing, and quizzes',()=>{
  const book=makeBook('Everyday requests'),page=makePage('A',{blank:true}),block=makeBlock('translate',page);
  block.wordIds=['expression.may-i-have-water','expression.where-is-toilet','expression.im-hungry','expression.borrow-book','expression.wash-your-hands','expression.is-this-your-bag'];page.blocks=[block];book.pages=[page];
  const restored=importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0];
  assert.deepEqual(restored.pages[0].blocks[0].wordIds,block.wordIds);
  for(const lang of Object.keys(LANGUAGES)){
    restored.pages[0].language=lang;const html=pageMarkup(restored.pages[0],restored);
    for(const id of block.wordIds)for(const text of Object.values(getWord(id).translations))assert.ok(html.includes(esc(text)),`${id}:${text}`);
    for(const targetLang of Object.keys(LANGUAGES).filter(target=>target!==lang))for(let index=0;index<block.wordIds.length;index++){
      const question=questionFor('translation',{page:restored.pages[0],book:restored,lang,targetLang,scope:'page',index,seed:41});
      assert.ok(block.wordIds.includes(question.word.id));assert.ok(isCorrect(question,question.word.id));
    }
  }
  assert.ok(searchWords({lang:'de',query:'bagno',pos:'expression'}).some(word=>word.id==='expression.where-is-toilet'));
});
test('New outdoor words preserve their meanings, accents, graphics, and dictionary forms through book flows',()=>{
  const ids=['noun.fern','noun.bark','noun.pine-cone','noun.puddle','noun.dew','noun.burrow','verb.sprout','verb.graze','adjective.leafy','adjective.evergreen'];
  const book=makeBook('Outside discoveries'),page=makePage('A',{blank:true}),block=makeBlock('translate',page);block.wordIds=ids;page.blocks=[block];book.pages=[page];
  const restored=importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0];assert.deepEqual(restored.pages[0].blocks[0].wordIds,ids);
  const html=pageMarkup(page,restored);for(const id of ids){const word=getWord(id);assert.ok(wordArt(word));for(const lang of Object.keys(LANGUAGES)){assert.ok(html.includes(esc(label(word,lang))));assert.ok(searchWords({lang,query:label(word,lang),pos:word.pos}).some(result=>result.id===id));}}
  assert.equal(getWord('noun.bark').translations.de,'Rinde');assert.equal(getWord('noun.dew').translations.es,'rocío');assert.equal(conjugate('verb.sprout','fr'),null);
});
test('Matching avoids repeated answer labels when directions, adverbs, and greetings share translations',()=>{
  const book=makeBook('Everyday words'),page=makePage('A',{blank:true}),block=makeBlock('translate',page);
  block.wordIds=['adverb.soon','adverb.early','adjective.ready','expression.good-evening','expression.good-night','adverb.right','adjective.right'];page.blocks=[block];
  assert.notDeepEqual(getWord('adverb.right').translations,getWord('adjective.right').translations);
  for(const lang of Object.keys(LANGUAGES))for(const targetLang of Object.keys(LANGUAGES).filter(l=>l!==lang))for(let index=0;index<block.wordIds.length;index++){
    const q=questionFor('translation',{page,book,lang,targetLang,scope:'page',index,seed:29});
    const labels=q.options.map(w=>w.translations[targetLang]);
    assert.equal(new Set(labels).size,labels.length,`${lang}:${targetLang}:${q.word.id}`);
    assert.ok(isCorrect(q,q.word.id));assert.ok(q.options.some(w=>w.id===q.word.id));
  }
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
