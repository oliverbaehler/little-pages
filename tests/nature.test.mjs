import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NATURE_MATCHES, NATURE_PLANTS, NATURE_GROUPS, NATURE_CLUES, natureQuestion } from '../dist/nature.js';
import { leafIllustration, treeIllustration, trackIllustration } from '../dist/nature-art.js';
import { LANGUAGES, getWord, label, wordArt } from '../dist/vocabulary.js';
import { t } from '../dist/i18n.js';
import { questionFor, freePracticePage, isCorrect, practiceDefaults } from '../dist/activities.js';
import { renderPractice } from '../dist/views.js';
import { makeState, makePage, makeBook, makeBlock, exportBackup, importBackup } from '../dist/model.js';
import { pageMarkup } from '../dist/page-renderer.js';
import { esc } from '../dist/ui-utils.js';

test('All plant finds and animal tracks reference real concepts and complete five-language observation tips',()=>{
  assert.equal(NATURE_MATCHES.length,35);assert.equal(new Set(NATURE_MATCHES.map(pair=>pair.id)).size,NATURE_MATCHES.length);
  assert.equal(NATURE_PLANTS.length,18);assert.equal(NATURE_PLANTS.filter(p=>p.group==='bushes').length,6);
  for(const pair of NATURE_MATCHES){
    assert.ok(getWord(pair.clueWordId));assert.ok(getWord(pair.wordId));
    for(const lang of Object.keys(LANGUAGES)){assert.ok(label(getWord(pair.wordId),lang));assert.ok(label(getWord(pair.clueWordId),lang));assert.ok(t(lang,pair.hintKey));}
  }
  for(const [type,draw] of [['leaf',leafIllustration],['track',trackIllustration]]){
    const pairs=NATURE_MATCHES.filter(p=>p.id.startsWith(type+'.')&&(type==='track'||['oak','maple','birch','beech','horse-chestnut','ginkgo'].includes(p.artKey)));
    assert.equal(new Set(pairs.map(p=>draw(p.artKey))).size,6);
    for(const pair of pairs){assert.match(draw(pair.artKey),/^<svg /);assert.equal(/<script|<image|href=/.test(draw(pair.artKey)),false);if(type==='leaf')assert.equal(wordArt(getWord(pair.wordId)),treeIllustration(pair.artKey));}
  }
  assert.equal(NATURE_MATCHES.find(p=>p.clueWordId==='noun.conker').wordId,'noun.horse-chestnut');
  assert.equal(NATURE_MATCHES.find(p=>p.clueWordId==='noun.chestnut').wordId,'noun.sweet-chestnut-tree');
  assert.equal(NATURE_MATCHES.find(p=>p.clueWordId==='noun.walnut').wordId,'noun.walnut-tree');
  assert.equal(leafIllustration('unavailable'),'');assert.equal(trackIllustration('unavailable'),'');
});
test('Nature rounds cover every distinct clue before repeating and never duplicate a plant choice',()=>{
  for(const type of ['leaves','tracks'])for(const lang of Object.keys(LANGUAGES)){
    const total=NATURE_MATCHES.filter(p=>p.type===type).length,seen=new Set(),positions=new Set();
    for(let seed=1;seed<=5;seed++)for(let index=0;index<total;index++){
      const q=natureQuestion(type,{lang,index,seed});assert.deepEqual(q,natureQuestion(type,{lang,index,seed}));
      assert.equal(q.options.length,3);assert.equal(new Set(q.options.map(word=>word.id)).size,3);
      assert.equal(new Set(q.options.map(word=>label(word,lang))).size,3);assert.ok(q.options.every(word=>label(word,lang)));
      assert.ok(isCorrect(q,q.word.id));assert.ok(!isCorrect(q,q.options.find(word=>word.id!==q.answer).id));
      positions.add(q.options.findIndex(word=>word.id===q.answer));if(seed===1)seen.add(q.pair.id);
    }
    assert.equal(seen.size,total);assert.equal(positions.size,3);
    assert.equal(natureQuestion(type,{lang,index:0,seed:1}).pair.id,natureQuestion(type,{lang,index:total,seed:1}).pair.id);
  }
});
test('Plant and clue filters cover their requested combinations with explicit unavailable states',()=>{
  const page=freePracticePage('en'),book={customWords:[]};
  for(const lang of Object.keys(LANGUAGES))for(const natureGroup of NATURE_GROUPS)for(const natureClue of NATURE_CLUES){
    const kinds=natureClue==='nuts-fruit'?['nut','fruit']:natureClue==='seeds-cones'?['seed','cone']:[natureClue];
    const pairs=NATURE_MATCHES.filter(p=>p.type==='leaves'&&(natureGroup==='all'||p.plantGroup===natureGroup)&&(natureClue==='all'||kinds.includes(p.clueKind)));
    const prefs={page,book,lang,natureGroup,natureClue,seed:7};
    if(!pairs.length){assert.throws(()=>questionFor('leaves',prefs),/natureNoClues/);assert.ok(t(lang,'natureNoClues'));continue;}
    const seen=new Set();
    for(let index=0;index<pairs.length;index++){
      const q=questionFor('leaves',{...prefs,index});seen.add(q.pair.id);assert.ok(pairs.includes(q.pair));
      if(natureGroup!=='all')assert.ok(q.options.every(word=>NATURE_PLANTS.find(p=>p.wordId===word.id).group===natureGroup));
    }
    assert.deepEqual(seen,new Set(pairs.map(p=>p.id)));
  }
});
test('Nature practice keeps prompts in the learning language and reveals both linked words after a correct match',()=>{
  const state=makeState(),page=freePracticePage('fr'),book={customWords:[]};
  for(const locale of Object.keys(LANGUAGES))for(const type of ['leaves','tracks']){
    state.uiLocale=locale;const practice={...practiceDefaults(page),type,independent:true},q=questionFor(type,{...practice,page,book});
    const before=renderPractice({state,page,book},practice,q);assert.ok(before.includes(t('fr',type==='leaves'?'naturePlantPrompt':'trackPrompt')));
    assert.equal(before.includes('nature-discovery'),false);assert.match(before,/role="img" aria-label=/);
    assert.equal((before.match(/data-action="answer-practice"/g)||[]).length,3);
    practice.solved=true;practice.feedback='correct';const after=renderPractice({state,page,book},practice,q);
    for(const lang of Object.keys(LANGUAGES)){assert.ok(after.includes(esc(label(q.word,lang))));if(type==='leaves')assert.ok(after.includes(esc(label(getWord(q.pair.clueWordId),lang))));}
    assert.ok(after.includes(t('fr',q.pair.hintKey)));assert.match(after,/data-action="nature-word"/);assert.match(after,/aria-live="polite"/);
    if(type==='leaves'){assert.match(after,/data-action="nature-clue-word"/);assert.match(before,/data-practice-property="natureGroup"/);assert.match(before,/data-practice-property="natureClue"/);}
  }
});
test('Plant and find concepts survive book backups and render as multilingual illustrated print cards',()=>{
  const book=makeBook('Nature discoveries'),ids=[...new Set(NATURE_MATCHES.flatMap(p=>[p.wordId,p.clueWordId]))];book.pages=[];
  for(let i=0;i<ids.length;i+=12){const page=makePage('A',{blank:true}),block=makeBlock('translate',page);block.wordIds=ids.slice(i,i+12);page.blocks=[block];book.pages.push(page);}
  assert.deepEqual(importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0],book);
  const html=book.pages.map(page=>pageMarkup(page,book)).join('');for(const id of ids)for(const text of Object.values(getWord(id).translations))assert.ok(html.includes(esc(text)));
  assert.equal((html.match(/class="translation-card"/g)||[]).length,ids.length);assert.equal(html.includes('data-action='),false);
});
