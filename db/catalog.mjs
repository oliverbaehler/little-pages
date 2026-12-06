import { createHash } from 'node:crypto';
import { LANGUAGES, PARTS, TOPICS } from '../dist/vocabulary.js';

export const languageCodes=Object.keys(LANGUAGES);
export const digest=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
function requireValue(ok,message){if(!ok)throw new Error(message);}
export function validateBatch(batch){
  requireValue(batch?.version===1&&/^[a-z0-9][a-z0-9._-]{0,99}$/.test(batch.id||''),'Invalid import ID or version');
  requireValue(batch.source&&typeof batch.source.name==='string'&&batch.source.name.trim()&&typeof batch.source.license==='string'&&batch.source.license.trim()&&typeof batch.source.attribution==='string'&&batch.source.attribution.trim(),'Import requires source, license, and attribution');
  requireValue(Array.isArray(batch.concepts)&&batch.concepts.length>0&&batch.concepts.length<=10000,'Import must contain 1–10,000 concepts');
  const ids=new Set();
  for(const word of batch.concepts){
    requireValue(PARTS.includes(word.pos)&&TOPICS.includes(word.topic),`Invalid category: ${word.id}`);
    requireValue(typeof word.id==='string'&&new RegExp(`^${word.pos}\\.[a-z0-9]+(?:-[a-z0-9]+)*$`).test(word.id)&&!ids.has(word.id),`Invalid or duplicate concept ID: ${word.id}`);ids.add(word.id);
    requireValue(typeof word.emoji==='string'&&word.emoji.length<=32&&/\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\uFE0F?\u20E3/u.test(word.emoji)&&!/[<>&"'|\r\n]/u.test(word.emoji),`Missing or unsafe graphic: ${word.id}`);
    requireValue(word.translations&&Object.keys(word.translations).sort().join(',')===[...languageCodes].sort().join(','),`Five translations required: ${word.id}`);
    for(const lang of languageCodes){const value=word.translations[lang];requireValue(typeof value==='string'&&value.trim()===value&&value.length>0&&value.length<=120&&value.normalize('NFC')===value&&!/[|\u0000-\u001f\u007f]/u.test(value),`Invalid translation: ${word.id}:${lang}`);}
  }
  return batch;
}
export async function readCatalog(client){
  const {rows}=await client.query(`SELECT c.id,c.part_of_speech AS pos,c.topic,c.emoji,jsonb_object_agg(t.language,t.label) AS translations FROM concepts c JOIN concept_translations t ON t.concept_id=c.id GROUP BY c.id ORDER BY c.id`);
  for(const word of rows)word.translations=Object.fromEntries(languageCodes.map(lang=>[lang,word.translations[lang]]));
  for(let offset=0;offset<rows.length;offset+=10000)validateBatch({version:1,id:'database',source:{name:'Database',license:'Project sources',attribution:'See vocabulary_imports'},concepts:rows.slice(offset,offset+10000)});
  return rows;
}
export function catalogGroups(words){
  const groups=new Map();
  for(const word of words){const key=`${word.pos}:${word.topic}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push([word.id.slice(word.pos.length+1),word.emoji,...languageCodes.map(lang=>word.translations[lang])].join('|'));}
  return [...groups].map(([key,rows])=>[...key.split(':'),rows.join('\n')]);
}
export function catalogModule(words){return `// Generated PostgreSQL catalog snapshot. Import reviewed batches through scripts/db.mjs.\nexport const lexiconGroups = ${JSON.stringify(catalogGroups(words),null,2).replace(/</g,'\\u003c')};\n`;}
export async function importBatch(pool,input,{allowUpdates=false}={}){
  const batch=validateBatch(input),hash=digest(batch),client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(19851002)');
    const seen=await client.query('SELECT sha256 FROM vocabulary_imports WHERE id=$1',[batch.id]);
    if(seen.rowCount){requireValue(seen.rows[0].sha256===hash,`Import ${batch.id} changed after publication; create a new batch ID`);await client.query('COMMIT');return {id:batch.id,skipped:true,inserted:0,updated:0,unchanged:batch.concepts.length};}
    const current=new Map((await readCatalog(client)).map(word=>[word.id,word]));let inserted=0,updated=0,unchanged=0;
    for(const word of batch.concepts){const old=current.get(word.id);if(!old){inserted++;continue;}requireValue(old.pos===word.pos&&old.topic===word.topic,`Concept identity/category changed: ${word.id}`);const identical=old.emoji===word.emoji&&languageCodes.every(lang=>old.translations[lang]===word.translations[lang]);if(identical)unchanged++;else{requireValue(allowUpdates,`Existing concept changed: ${word.id}; review and use --allow-updates`);updated++;}}
    await client.query(`INSERT INTO concepts(id,part_of_speech,topic,emoji) SELECT id,pos,topic,emoji FROM jsonb_to_recordset($1::jsonb) AS x(id text,pos text,topic text,emoji text) ON CONFLICT(id) DO UPDATE SET emoji=excluded.emoji,updated_at=now() WHERE concepts.emoji IS DISTINCT FROM excluded.emoji`,[JSON.stringify(batch.concepts)]);
    const translations=batch.concepts.flatMap(word=>languageCodes.map(language=>({concept_id:word.id,language,label:word.translations[language]})));
    await client.query(`INSERT INTO concept_translations(concept_id,language,label) SELECT concept_id,language,label FROM jsonb_to_recordset($1::jsonb) AS x(concept_id text,language text,label text) ON CONFLICT(concept_id,language) DO UPDATE SET label=excluded.label WHERE concept_translations.label IS DISTINCT FROM excluded.label`,[JSON.stringify(translations)]);
    await client.query('INSERT INTO vocabulary_imports(id,sha256,source,concept_count,inserted_count,updated_count) VALUES($1,$2,$3,$4,$5,$6)',[batch.id,hash,batch.source,batch.concepts.length,inserted,updated]);
    await client.query('INSERT INTO import_concepts(import_id,concept_id) SELECT $1,unnest($2::text[])',[batch.id,batch.concepts.map(word=>word.id)]);
    await client.query('COMMIT');return {id:batch.id,inserted,updated,unchanged,skipped:false};
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
}
