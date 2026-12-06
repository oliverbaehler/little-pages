import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { validateBatch, catalogModule } from '../db/catalog.mjs';
import { vocabulary } from '../dist/vocabulary.js';

const folder=new URL('../data/imports/',import.meta.url);
const batchFiles=(await readdir(folder)).filter(name=>name.endsWith('.json')).sort();
const batches=await Promise.all(batchFiles.map(async name=>JSON.parse(await readFile(new URL(name,folder),'utf8'))));

test('Every published import is attributed, complete in five languages, and represented in the fallback catalog',()=>{
  const imports=new Set(),concepts=new Map();
  for(const batch of batches){
    validateBatch(batch);assert.ok(!imports.has(batch.id),`Duplicate batch ID: ${batch.id}`);imports.add(batch.id);
    for(const word of batch.concepts){
      const previous=concepts.get(word.id);
      if(previous){assert.equal(word.pos,previous.pos);assert.equal(word.topic,previous.topic);}
      concepts.set(word.id,word);
    }
  }
  assert.ok(concepts.size>=1004);assert.equal(vocabulary.length,concepts.size);
  for(const {art,...word} of vocabulary)assert.deepEqual(word,concepts.get(word.id),`Snapshot differs for ${word.id}`);
});

test('Import validation rejects broken translations, unsafe graphics, and delimiter injection before database writes',()=>{
  const valid={version:1,id:'test',source:{name:'Test',license:'Apache-2.0',attribution:'Original'},concepts:[structuredClone(batches[0].concepts[0])]};
  for(const change of [
    batch=>delete batch.source.license,
    batch=>delete batch.concepts[0].translations.fr,
    batch=>batch.concepts[0].translations.en='two|rows',
    batch=>batch.concepts[0].translations.fr='e\u0301',
    batch=>batch.concepts[0].emoji='1',
    batch=>batch.concepts[0].emoji='<img src=x>😀',
    batch=>batch.concepts[0].id='noun.Bad ID',
    batch=>batch.concepts.push(batch.concepts[0])
  ]){const invalid=structuredClone(valid);change(invalid);assert.throws(()=>validateBatch(invalid));}
});

test('Generated catalog modules retain accented labels and exact concept identities',async()=>{
  const words=batches.at(-1).concepts,code=catalogModule(words);
  const {lexiconGroups}=await import(`data:text/javascript,${encodeURIComponent(code)}`);
  const rows=lexiconGroups.flatMap(([pos,topic,text])=>text.split('\n').map(row=>{
    const [id,emoji,...labels]=row.split('|');return {id:`${pos}.${id}`,topic,emoji,labels};
  }));
  assert.equal(rows.length,words.length);
  for(const word of words){const row=rows.find(row=>row.id===word.id);assert.equal(row.emoji,word.emoji);assert.deepEqual(row.labels,Object.values(word.translations));}
});
test('Imported text cannot terminate the inline script in a standalone catalog snapshot',async()=>{
  const word=structuredClone(batches[0].concepts[0]);word.translations.en='</script><script>alert(1)</script>';
  const code=catalogModule([word]);assert.equal(code.includes('</script>'),false);
  const {lexiconGroups}=await import(`data:text/javascript,${encodeURIComponent(code)}`);
  assert.equal(lexiconGroups[0][2].split('|')[2],word.translations.en);
});
