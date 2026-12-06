import { languageCodes, digest, readCatalog } from './catalog.mjs';
import { phraseTokens } from '../dist/phrase-text.js';

const requireValue=(ok,message)=>{if(!ok)throw new Error(message);};
function validateHeader(batch){
  requireValue(batch?.version===1&&/^[a-z0-9][a-z0-9._-]{0,99}$/.test(batch.id||''),'Invalid phrase-link import ID or version');
  requireValue(batch.source&&['name','license','attribution'].every(key=>typeof batch.source[key]==='string'&&batch.source[key].trim()),'Phrase links require source, license, and attribution');
}
export function validatePhraseLinkBatch(batch,catalog){
  validateHeader(batch);
  requireValue(Array.isArray(batch.phrases)&&batch.phrases.length>0&&batch.phrases.length<=10000,'Phrase-link import must contain 1–10,000 phrases');
  const words=new Map(catalog.map(word=>[word.id,word])),seen=new Set();
  let tokens=0,linked=0;
  for(const phrase of batch.phrases){
    requireValue(words.get(phrase.id)?.pos==='expression'&&!seen.has(phrase.id),`Invalid or repeated phrase: ${phrase.id}`);seen.add(phrase.id);
    requireValue(phrase.languages&&Object.keys(phrase.languages).sort().join(',')===[...languageCodes].sort().join(','),`Five phrase languages required: ${phrase.id}`);
    for(const lang of languageCodes){
      const value=phrase.languages[lang],expected=words.get(phrase.id).translations[lang];
      requireValue(value?.text===expected,`Phrase text differs from catalog: ${phrase.id}:${lang}`);
      const spans=phraseTokens(expected);
      requireValue(spans.length>0&&Array.isArray(value.words)&&value.words.length===spans.length,`Incomplete phrase tokens: ${phrase.id}:${lang}`);
      value.words.forEach((token,index)=>{
        requireValue(token?.text===spans[index].text,`Phrase token differs: ${phrase.id}:${lang}:${index}`);
        requireValue(Array.isArray(token.wordIds)&&token.wordIds.length<=4&&new Set(token.wordIds).size===token.wordIds.length&&token.wordIds.every(id=>id!==phrase.id&&words.has(id)),`Unknown or invalid base word: ${phrase.id}:${lang}:${index}`);
        tokens++;if(token.wordIds.length)linked++;
      });
    }
  }
  return {phrases:batch.phrases.length,tokens,linked,unavailable:tokens-linked};
}
export async function readPhraseLinks(client){
  const {rows}=await client.query(`SELECT a.phrase_id,a.language,a.text,t.position,t.surface,coalesce(jsonb_agg(w.word_id ORDER BY w.reference_index) FILTER (WHERE w.word_id IS NOT NULL),'[]'::jsonb) AS word_ids FROM phrase_annotations a JOIN phrase_tokens t USING(phrase_id,language) LEFT JOIN phrase_token_words w USING(phrase_id,language,position) GROUP BY a.phrase_id,a.language,a.text,t.position,t.surface ORDER BY a.phrase_id,a.language,t.position`);
  const result={};
  for(const row of rows){result[row.phrase_id]??={};result[row.phrase_id][row.language]??={text:row.text,words:[]};result[row.phrase_id][row.language].words.push({text:row.surface,wordIds:row.word_ids});}
  return result;
}
export function phraseLinkModule(links){return `// Generated phrase-to-base-word references. Import reviewed data/phrase-links batches.\nexport const phraseLinks = ${JSON.stringify(links,null,2).replace(/</g,'\\u003c')};\n`;}
export async function importPhraseLinkBatch(pool,batch,{allowUpdates=false}={}){
  validateHeader(batch);const hash=digest(batch),client=await pool.connect();
  try{
    await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(19851002)');
    const seen=await client.query('SELECT sha256 FROM phrase_link_imports WHERE id=$1',[batch.id]);
    if(seen.rowCount){requireValue(seen.rows[0].sha256===hash,`Phrase-link import ${batch.id} changed after publication; create a new batch ID`);await client.query('COMMIT');return {id:batch.id,skipped:true};}
    const stats=validatePhraseLinkBatch(batch,await readCatalog(client)),existing=await readPhraseLinks(client),changes=[];
    for(const phrase of batch.phrases)for(const lang of languageCodes){
      const value=phrase.languages[lang],old=existing[phrase.id]?.[lang];
      if(old&&JSON.stringify(old)===JSON.stringify(value))continue;
      requireValue(!old||allowUpdates,`Existing phrase links changed: ${phrase.id}:${lang}; review and use --allow-updates`);
      changes.push({id:phrase.id,lang,value});
    }
    await client.query('INSERT INTO phrase_link_imports(id,sha256,source,phrase_count,token_count,linked_token_count) VALUES($1,$2,$3,$4,$5,$6)',[batch.id,hash,batch.source,stats.phrases,stats.tokens,stats.linked]);
    for(const {id,lang,value} of changes){
      await client.query('INSERT INTO phrase_annotations(phrase_id,language,text,import_id) VALUES($1,$2,$3,$4) ON CONFLICT(phrase_id,language) DO UPDATE SET text=excluded.text,import_id=excluded.import_id',[id,lang,value.text,batch.id]);
      await client.query('DELETE FROM phrase_tokens WHERE phrase_id=$1 AND language=$2',[id,lang]);
      const tokens=value.words.map((word,position)=>({position,surface:word.text})),references=value.words.flatMap((word,position)=>word.wordIds.map((word_id,reference_index)=>({position,reference_index,word_id})));
      await client.query('INSERT INTO phrase_tokens(phrase_id,language,position,surface) SELECT $1,$2,position,surface FROM jsonb_to_recordset($3::jsonb) AS x(position integer,surface text)',[id,lang,JSON.stringify(tokens)]);
      if(references.length)await client.query('INSERT INTO phrase_token_words(phrase_id,language,position,reference_index,word_id) SELECT $1,$2,position,reference_index,word_id FROM jsonb_to_recordset($3::jsonb) AS x(position integer,reference_index integer,word_id text)',[id,lang,JSON.stringify(references)]);
    }
    await client.query('COMMIT');return {id:batch.id,skipped:false,...stats,changedLanguages:changes.length};
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
}
