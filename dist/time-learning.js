import { calendarSequences, clockReadings } from './data/time-learning.js';
import { getWord, LANGUAGES } from './vocabulary.js';
import { shuffled } from './grammar.js';
import { esc } from './ui-utils.js';

export const TIME_ACTIVITIES=['weekdays','months','clock'];
export const CALENDAR_MODES=['after','before','missing'];
export const CLOCK_LEVELS=['hours','halves','quarters'];
const clockById=new Map(clockReadings.map(reading=>[reading.id,reading]));
const nonnegative=value=>Number.isSafeInteger(value)&&value>=0?value:0;
export function clockReading(hour,minute){return clockById.get(`${hour}:${String(minute).padStart(2,'0')}`);}
export function clockDigital(reading){return `${reading.hour}:${String(reading.minute).padStart(2,'0')}`;}
export function calendarWords(type){return (calendarSequences[type]||[]).map(id=>getWord(id));}
export function timeQuestion(type,{lang='en',index=0,seed=1,calendarMode='after',clockLevel='hours'}={}){
  if(!Object.hasOwn(LANGUAGES,lang))throw new Error('invalidFile');
  index=nonnegative(index);seed=nonnegative(seed);
  if(type==='clock'){
    const level=CLOCK_LEVELS.includes(clockLevel)?clockLevel:'hours',minutes=level==='hours'?[0]:level==='halves'?[0,30]:[0,15,30,45];
    const eligible=clockReadings.filter(reading=>minutes.includes(reading.minute)),order=shuffled(eligible,seed),reading=order[index%order.length];
    const near=shuffled(eligible.filter(other=>other.id!==reading.id&&(other.hour===reading.hour||other.minute===reading.minute)),seed+index).slice(0,2);
    return {type,lang,level,reading,answer:reading.id,options:shuffled([reading,...near],seed+index+13)};
  }
  if(!['weekdays','months'].includes(type))throw new Error('invalidFile');
  const mode=CALENDAR_MODES.includes(calendarMode)?calendarMode:'after',ids=calendarSequences[type],ordered=shuffled(ids,seed),anchorId=ordered[index%ids.length],position=ids.indexOf(anchorId);
  const previous=ids[(position+ids.length-1)%ids.length],next=ids[(position+1)%ids.length],answer=mode==='before'?previous:mode==='after'?next:anchorId;
  const sequence=mode==='before'?[null,anchorId]:mode==='after'?[anchorId,null]:[previous,null,next];
  const distractors=shuffled(ids.filter(id=>id!==answer),seed+index+5).slice(0,2);
  return {type,lang,mode,anchorId,sequence,answer,options:shuffled([answer,...distractors],seed+index+13).map(id=>getWord(id))};
}

export function clockPhraseParts(reading,lang){
  const phrase=reading?.translations[lang];if(!phrase)return [];
  const parts=[];let cursor=0;
  for(const link of phrase.links){if(link.start>cursor)parts.push({text:phrase.text.slice(cursor,link.start)});parts.push({text:phrase.text.slice(link.start,link.end),wordId:link.wordId});cursor=link.end;}
  if(cursor<phrase.text.length)parts.push({text:phrase.text.slice(cursor)});
  return parts;
}

export function clockMarkup(hour,minute,{label=''}={}){
  if(!clockReading(hour,minute))return '';
  const ticks=Array.from({length:60},(_,i)=>`<line x1="140" y1="${i%5===0?26:23}" x2="140" y2="${i%5===0?36:28}" transform="rotate(${i*6} 140 140)" stroke="${i%5===0?'#9b86af':'#d4c6de'}" stroke-width="${i%5===0?3:1.5}"/>`).join('');
  const numbers=Array.from({length:12},(_,i)=>{const n=i+1,angle=n*Math.PI/6;return `<text x="${(140+Math.sin(angle)*96).toFixed(2)}" y="${(140-Math.cos(angle)*96).toFixed(2)}" text-anchor="middle" dominant-baseline="central">${n}</text>`;}).join('');
  return `<svg class="learning-clock" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'}><circle cx="140" cy="140" r="133" fill="#fcfaff" stroke="#d9cbe5" stroke-width="5"/>${ticks}<g fill="#68517e" font-family="Nunito, system-ui, sans-serif" font-size="21" font-weight="750">${numbers}</g><line class="clock-hour-hand" x1="140" y1="149" x2="140" y2="81" transform="rotate(${hour%12*30+minute/2} 140 140)" stroke="#826699" stroke-width="10" stroke-linecap="round"/><line class="clock-minute-hand" x1="140" y1="152" x2="140" y2="54" transform="rotate(${minute*6} 140 140)" stroke="#668a79" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="140" r="8" fill="#68517e"/><circle cx="140" cy="140" r="3" fill="#fcfaff"/></svg>`;
}
