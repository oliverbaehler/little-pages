import {test} from 'node:test';
import assert from 'node:assert/strict';
import {toddlerAlphabetWords,toddlerWordPool,makeToddlerAlphabetBook,bookFromTemplate} from '../dist/book-templates.js';
import {makeBook,makeBlock,validateBooks,exportBackup,importBackup,normalizeState,makeState} from '../dist/model.js';
import {alphabet,getWord,initialLetter,label,wordArt} from '../dist/vocabulary.js';
import {pageMarkup} from '../dist/page-renderer.js';

test('Toddler alphabet books cover every locale’s letters with reviewed, translated picture words',()=>{
  assert.deepEqual(alphabet('es').slice(13,16),['N','Ñ','O']);
  for(const language of ['en','de','it','fr','es']){
    const book=makeToddlerAlphabetBook('Alphabet',language);validateBooks([book]);
    assert.deepEqual(book.pages.map(page=>page.letter),alphabet(language));
    assert.deepEqual(Object.keys(toddlerAlphabetWords[language]),alphabet(language));
    for(const page of book.pages){
      assert.equal(page.language,language);assert.deepEqual(page.blocks.map(block=>block.type),['hero','words','trace']);
      const ids=page.blocks[1].wordIds;assert.ok(ids.length>=1&&ids.length<=2);
      assert.deepEqual(ids,toddlerAlphabetWords[language][page.letter]);
      for(const id of ids){const word=getWord(id);assert.equal(word.pos,'noun');assert.equal(initialLetter(label(word,language),language),page.letter);for(const lang of ['en','de','it','fr','es'])assert.ok(label(word,lang));assert.ok(wordArt(word));}
      assert.ok(pageMarkup(page,book).includes('word-card'));assert.equal(pageMarkup(page,book).includes('undefined'),false);
    }
  }
});
test('Random alphabet copies use familiar words with correct initials, stable seeds, and honest rare-letter fallbacks',()=>{
  for(const language of ['en','de','it','fr','es']){
    const defaults=makeToddlerAlphabetBook('Default',language),a=makeToddlerAlphabetBook('Random',language,undefined,{randomize:true,seed:42}),b=makeToddlerAlphabetBook('Again',language,undefined,{randomize:true,seed:42});
    validateBooks([a,b]);
    assert.deepEqual(a.pages.map(page=>page.blocks[1].wordIds),b.pages.map(page=>page.blocks[1].wordIds));
    assert.notDeepEqual(a.pages.map(page=>page.blocks[1].wordIds),defaults.pages.map(page=>page.blocks[1].wordIds));
    for(const page of a.pages){const pool=toddlerWordPool(page.letter,language);assert.ok(page.blocks[1].wordIds.every(id=>pool.some(word=>word.id===id)));assert.equal(new Set(page.blocks[1].wordIds.map(id=>label(getWord(id),language))).size,page.blocks[1].wordIds.length);}
    assert.deepEqual(a.pages.find(page=>page.letter==='X').blocks[1].wordIds,['noun.xylophone']);
  }
});
test('Template instantiation creates independent identities, clears the child and template flag, and preserves authored content',()=>{
  const source=makeBook('Reusable','de');source.isTemplate=true;source.childName='Original child';source.paper='letter';
  source.customWords.push({id:'custom.familiar',pos:'noun',topic:'home',emoji:'🧸',translations:{en:'Teddy',de:'Teddy'}});
  source.pages[0].blocks[1].wordIds.push('custom.familiar');source.pages[1].language='it';source.pages[1].languages=['it','de'];source.pages[1].imageStyle='outline';source.pages[1].blocks.push(makeBlock('count',source.pages[1]),makeBlock('sentence',source.pages[1]));
  const before=structuredClone(source),copy=bookFromTemplate(source,{title:'For another child'});validateBooks([source,copy]);
  assert.deepEqual(source,before);assert.equal(copy.title,'For another child');assert.equal(copy.childName,'');assert.equal(copy.isTemplate,false);assert.equal(copy.paper,'letter');assert.equal(copy.pages[1].language,'it');assert.equal(copy.pages[1].imageStyle,'outline');
  const sourceIds=new Set([source.id,...source.pages.flatMap(page=>[page.id,...page.blocks.map(block=>block.id)]),...source.customWords.map(word=>word.id)]);
  for(const id of [copy.id,...copy.pages.flatMap(page=>[page.id,...page.blocks.map(block=>block.id)]),...copy.customWords.map(word=>word.id)])assert.equal(sourceIds.has(id),false);
  assert.ok(copy.pages[0].blocks[1].wordIds.includes(copy.customWords[0].id));
  copy.customWords[0].translations.de='Geändert';copy.pages[0].blocks[1].wordIds.pop();assert.deepEqual(source,before);
});
test('Random template copies preserve letters, topics, custom words, authored grammar, counts, and page settings',()=>{
  const source=makeToddlerAlphabetBook('Mixed');source.isTemplate=true;source.pages[0].blocks=[source.pages[0].blocks[1],makeBlock('count',source.pages[0]),makeBlock('sentence',source.pages[0]),makeBlock('conjugate',source.pages[0])];
  source.customWords.push({id:'custom.abc',pos:'noun',topic:'home',emoji:'✨',translations:{en:'A special toy'}});source.pages[0].blocks[0].wordIds.push('custom.abc');
  const before=structuredClone(source),copy=bookFromTemplate(source,{randomize:true,seed:19});validateBooks([source,copy]);assert.deepEqual(source,before);
  let changed=false;
  copy.pages.forEach((page,index)=>{
    const old=source.pages[index];assert.equal(page.letter,old.letter);assert.equal(page.language,old.language);assert.equal(page.theme,old.theme);
    page.blocks.forEach((block,i)=>{
      const original=old.blocks[i];if(block.wordIds)block.wordIds.forEach((id,j)=>{
        if(original.wordIds[j].startsWith('custom.')){assert.ok(id.startsWith('custom.'));assert.equal(copy.customWords.find(word=>word.id===id).translations.en,'A special toy');return;}
        const word=getWord(id),was=getWord(original.wordIds[j]);assert.equal(word.pos,was.pos);assert.equal(word.topic,was.topic);assert.equal(initialLetter(label(word,page.language),page.language),page.letter);assert.ok(toddlerWordPool(page.letter,page.language).some(item=>item.id===id));changed ||= id!==was.id;
      });
      for(const field of ['layoutSeed','count','number','mode','sentenceId','verbId','showAnswers'])assert.equal(block[field],original[field]);
    });
    if(page.blocks[1]?.type==='count')assert.equal(page.blocks[0].wordIds[0],page.blocks[1].wordIds[0]);
  });assert.ok(changed);
});
test('Template flags round-trip in v2 backups and workspace state without changing legacy books',()=>{
  const state=makeState();assert.equal(Object.hasOwn(state.books[0],'isTemplate'),false);assert.deepEqual(normalizeState(state),state);
  state.books[0].isTemplate=true;assert.deepEqual(normalizeState(state),state);assert.equal(importBackup(exportBackup(state.books[0]))[0].isTemplate,true);
  for(const value of ['true',1,null,{}]){const invalid=structuredClone(state);invalid.books[0].isTemplate=value;assert.throws(()=>normalizeState(invalid),/invalidFile/);}
});
