import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { vocabulary, getWord } from '../dist/vocabulary.js';
import { phraseLinks } from '../dist/data/phrase-links.js';
import { phraseParts } from '../dist/phrases.js';
import { phraseTokens } from '../dist/phrase-text.js';
import { validatePhraseLinkBatch, phraseLinkModule } from '../db/phrase-links.mjs';

const folder=new URL('../data/phrase-links/',import.meta.url);
const batches=await Promise.all((await readdir(folder)).filter(name=>name.endsWith('.json')).sort().map(async name=>JSON.parse(await readFile(new URL(name,folder),'utf8'))));
const part=(id,lang,text)=>phraseParts(getWord(id),lang).find(word=>word.text===text);

test('Reviewed phrase links cover all five locales and match the generated fallback snapshot',()=>{
  const expected={};for(const batch of batches){validatePhraseLinkBatch(batch,vocabulary);for(const phrase of batch.phrases)expected[phrase.id]=phrase.languages;}
  assert.deepEqual(phraseLinks,expected);
  for(const [id,languages] of Object.entries(expected))for(const lang of Object.keys(languages)){
    const word=getWord(id),parts=phraseParts(word,lang);assert.ok(parts);let rebuilt='',end=0;
    for(const part of parts){rebuilt+=word.translations[lang].slice(end,part.start)+part.text;end=part.end;}
    rebuilt+=word.translations[lang].slice(end);assert.equal(rebuilt,word.translations[lang]);
  }
});
test('Inflected words point to base entries while contractions retain all available components',()=>{
  assert.deepEqual(part('expression.where-is-toilet','en','is').wordIds,['verb.be']);
  assert.deepEqual(part('expression.is-this-your-bag','en','Is').wordIds,['verb.be']);
  assert.deepEqual(part('expression.im-hungry','en','I’m').wordIds,['pronoun.i','verb.be']);
  assert.deepEqual(part('expression.im-hungry','fr','J’ai').wordIds,['pronoun.i','verb.have']);
  assert.deepEqual(part('expression.im-hungry','it','Ho').wordIds,['verb.have']);
  assert.deepEqual(part('expression.im-hungry','es','Tengo').wordIds,['verb.have']);
  assert.deepEqual(part('expression.may-i-have-water','it','dell’acqua').wordIds,['preposition.of','determiner.the','noun.water']);
  assert.deepEqual(phraseTokens('Bon week-end.').map(word=>word.text),['Bon','week-end']);
});
test('Phrase context distinguishes homographs, object pronouns, and separable verbs',()=>{
  assert.deepEqual(part('expression.close-the-door','fr','Ferme').wordIds,['verb.close']);
  assert.deepEqual(part('expression.stop-please','es','Para').wordIds,['verb.stop']);
  assert.deepEqual(part('expression.i-can-do-it','fr','le').wordIds,['pronoun.it']);
  assert.deepEqual(part('expression.close-the-door','de','zu').wordIds,['verb.shut']);
  assert.deepEqual(part('expression.lets-go-home','de','nach').wordIds,['preposition.toward']);
  assert.deepEqual(part('expression.after-you','de','Nach').wordIds,['preposition.after']);
});
test('Unavailable forms stay unlinked and stale phrase text cannot attach references to the wrong words',()=>{
  assert.deepEqual(part('expression.where-is-toilet','es','está').wordIds,[]);
  const changed=structuredClone(getWord('expression.where-is-toilet'));changed.translations.en='Where is a bathroom?';assert.equal(phraseParts(changed,'en'),null);
  const broken=structuredClone(phraseLinks);broken['expression.where-is-toilet'].en.words[1].wordIds=['verb.unavailable'];assert.equal(phraseParts(getWord('expression.where-is-toilet'),'en',broken),null);
  broken['expression.where-is-toilet'].en.words[1]=null;assert.equal(phraseParts(getWord('expression.where-is-toilet'),'en',broken),null);
});
test('Incomplete or unsafe word-reference imports are rejected before database writes',()=>{
  const original={...structuredClone(batches[0]),phrases:[structuredClone(batches[0].phrases[0])]};
  for(const change of [batch=>delete batch.phrases[0].languages.es,batch=>batch.phrases[0].languages.en.text='Changed',batch=>batch.phrases[0].languages.en.words.pop(),batch=>batch.phrases[0].languages.en.words[0].text='Wrong',batch=>batch.phrases[0].languages.en.words[0].wordIds=['noun.missing'],batch=>batch.phrases[0].languages.en.words[0].wordIds=[batch.phrases[0].id]]){
    const invalid=structuredClone(original);change(invalid);assert.throws(()=>validatePhraseLinkBatch(invalid,vocabulary));
  }
  const code=phraseLinkModule({text:'</script>'});assert.equal(code.includes('</script>'),false);
});
