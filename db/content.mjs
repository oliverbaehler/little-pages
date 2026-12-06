import { languageCodes } from './catalog.mjs';
import { conjugations, conjugate, sentences } from '../dist/grammar.js';
import { dailyConcepts } from '../dist/daily-word.js';
import { messages } from '../dist/i18n.js';
import { NATURE_MATCHES } from '../dist/nature.js';
import { naturePhotos } from '../dist/data/nature-photos.js';
import { seedTimeLearning } from './time-learning.mjs';
import { seedGeography } from './geography.mjs';

export async function seedContent(pool){
  const client=await pool.connect();try{await client.query('BEGIN');
    for(const id of Object.keys(conjugations))for(const lang of languageCodes)for(const row of conjugate(id,lang))await client.query('INSERT INTO verb_forms VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(concept_id,language,person) DO UPDATE SET pronoun=excluded.pronoun,form=excluded.form,phrase=excluded.phrase',[id,lang,row.person,row.pronoun,row.form,row.phrase]);
    for(const scene of sentences){await client.query('INSERT INTO picture_sentences VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET concepts=excluded.concepts',[scene.id,JSON.stringify(scene.concepts)]);for(const lang of languageCodes)await client.query('INSERT INTO sentence_translations VALUES($1,$2,$3) ON CONFLICT(sentence_id,language) DO UPDATE SET sentence=excluded.sentence',[scene.id,lang,scene.translations[lang]]);}
    for(const lang of languageCodes){for(const [key,message] of Object.entries(messages[lang]))await client.query('INSERT INTO ui_messages VALUES($1,$2,$3) ON CONFLICT(language,key) DO UPDATE SET message=excluded.message',[lang,key,message]);for(const [slot,key] of dailyConcepts[lang].entries()){const existing=await client.query('SELECT concept_id FROM daily_word_schedule WHERE language=$1 AND slot=$2',[lang,slot]);if(existing.rowCount&&existing.rows[0].concept_id!==`noun.${key}`)throw new Error('Daily schedule changed; preserve existing puzzle identities');await client.query('INSERT INTO daily_word_schedule VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[lang,slot,`noun.${key}`]);}}

    for(const photo of naturePhotos)await client.query('INSERT INTO nature_photos(id,word_id,kind,scientific_name,file_path,source_url,original_url,author,credit,title,license,license_url,changes,width,height,sha256) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) ON CONFLICT(id) DO UPDATE SET word_id=excluded.word_id,kind=excluded.kind,scientific_name=excluded.scientific_name,file_path=excluded.file_path,source_url=excluded.source_url,original_url=excluded.original_url,author=excluded.author,credit=excluded.credit,title=excluded.title,license=excluded.license,license_url=excluded.license_url,changes=excluded.changes,width=excluded.width,height=excluded.height,sha256=excluded.sha256',[photo.id,photo.wordId,photo.kind,photo.scientificName,photo.src,photo.sourceUrl,photo.originalUrl,photo.author,photo.credit,photo.title,photo.license,photo.licenseUrl,photo.changes,photo.width,photo.height,photo.sha256]);
    for(const pair of NATURE_MATCHES){const photo=naturePhotos.find(photo=>photo.wordId===pair.wordId&&photo.kind===pair.clueKind);if(pair.type==='leaves'&&!photo)throw new Error('Missing reviewed nature photo: '+pair.id);await client.query('INSERT INTO nature_matches(id,activity_type,word_id,clue_word_id,art_key,hint_key,clue_kind,plant_group,clue_photo_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO UPDATE SET activity_type=excluded.activity_type,word_id=excluded.word_id,clue_word_id=excluded.clue_word_id,art_key=excluded.art_key,hint_key=excluded.hint_key,clue_kind=excluded.clue_kind,plant_group=excluded.plant_group,clue_photo_id=excluded.clue_photo_id',[pair.id,pair.type,pair.wordId,pair.clueWordId,pair.artKey,pair.hintKey,pair.clueKind,pair.plantGroup,photo?.id||null]);}
    await seedTimeLearning(client);
    await seedGeography(client);
    await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
}
