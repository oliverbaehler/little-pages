import { readFile } from 'node:fs/promises';
import { languageCodes } from './catalog.mjs';
import { getWord } from '../dist/vocabulary.js';

export function validateTimeLearning(data){
  const require=(ok,message)=>{if(!ok)throw new Error(`Invalid time learning data: ${message}`);};
  for(const [type,length] of [['weekdays',7],['months',12]]){
    const ids=data?.calendarSequences?.[type];
    require(Array.isArray(ids)&&ids.length===length&&new Set(ids).size===length,`${type} sequence`);
    require(ids.every(id=>getWord(id)?.pos==='noun'),`${type} word references`);
  }
  require(Array.isArray(data.clockReadings)&&data.clockReadings.length===48,'48 clock readings required');
  const seen=new Set();
  for(const reading of data.clockReadings){
    require(Number.isInteger(reading.hour)&&reading.hour>=1&&reading.hour<=12&&[0,15,30,45].includes(reading.minute),'clock time');
    require(reading.id===`${reading.hour}:${String(reading.minute).padStart(2,'0')}`&&!seen.has(reading.id),'clock identity');seen.add(reading.id);
    require(Object.keys(reading.translations||{}).sort().join(',')===[...languageCodes].sort().join(','),'five readings required');
    for(const lang of languageCodes){
      const {text,links}=reading.translations[lang];
      require(typeof text==='string'&&text.trim()===text&&text.length>0&&text.length<=160&&text.normalize('NFC')===text&&!/[<>\u0000-\u001f]/u.test(text),'clock phrase');
      require(Array.isArray(links)&&links.length>0&&links.length<=20,'base-word links');
      let end=0;for(const link of links){
        require(Number.isInteger(link.start)&&Number.isInteger(link.end)&&link.start>=end&&link.end>link.start&&link.end<=text.length&&getWord(link.wordId),'base-word reference');
        require(/^\p{L}+$/u.test(text.slice(link.start,link.end)),'linked word span');end=link.end;
      }
    }
  }
  return data;
}

export async function seedTimeLearning(client){
  const source=JSON.parse(await readFile(new URL('../data/time-learning.json',import.meta.url),'utf8'));
  if(source.version!==1||!source.source?.license||!source.source?.attribution)throw new Error('Time learning source attribution required');
  validateTimeLearning(source);
  for(const [type,ids] of Object.entries(source.calendarSequences))for(const [position,id] of ids.entries())await client.query('INSERT INTO calendar_sequences VALUES($1,$2,$3) ON CONFLICT(activity_type,position) DO UPDATE SET word_id=excluded.word_id',[type,position,id]);
  for(const reading of source.clockReadings)for(const lang of languageCodes){
    const {text,links}=reading.translations[lang],key=[reading.hour,reading.minute,lang];
    await client.query('INSERT INTO clock_phrases VALUES($1,$2,$3,$4) ON CONFLICT(hour,minute,language) DO UPDATE SET phrase=excluded.phrase',[...key,text]);
    await client.query('DELETE FROM clock_word_links WHERE hour=$1 AND minute=$2 AND language=$3',key);
    for(const [position,link] of links.entries())await client.query('INSERT INTO clock_word_links VALUES($1,$2,$3,$4,$5,$6,$7)',[...key,position,link.start,link.end,link.wordId]);
  }
}

export async function readTimeLearning(client){
  const sequences=await client.query('SELECT activity_type,word_id FROM calendar_sequences ORDER BY activity_type,position');
  const phrases=await client.query('SELECT hour,minute,language,phrase FROM clock_phrases ORDER BY hour,minute,language');
  const links=await client.query('SELECT hour,minute,language,start_offset,end_offset,word_id FROM clock_word_links ORDER BY hour,minute,language,position');
  const calendarSequences={weekdays:[],months:[]};for(const row of sequences.rows)calendarSequences[row.activity_type].push(row.word_id);
  const readings=new Map();for(const row of phrases.rows){
    const id=`${row.hour}:${String(row.minute).padStart(2,'0')}`;
    if(!readings.has(id))readings.set(id,{id,hour:row.hour,minute:row.minute,translations:{}});
    readings.get(id).translations[row.language]={text:row.phrase,links:[]};
  }
  for(const row of links.rows)readings.get(`${row.hour}:${String(row.minute).padStart(2,'0')}`).translations[row.language].links.push({start:row.start_offset,end:row.end_offset,wordId:row.word_id});
  return validateTimeLearning({calendarSequences,clockReadings:[...readings.values()]});
}
export function timeLearningModule(data){return `// Generated PostgreSQL time-learning snapshot. Edit data/time-learning.json and run db:setup.\nexport const calendarSequences = ${JSON.stringify(data.calendarSequences)};\nexport const clockReadings = ${JSON.stringify(data.clockReadings)};\n`;}
