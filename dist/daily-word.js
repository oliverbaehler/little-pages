import { LANGUAGES, vocabulary, getWord, label } from './vocabulary.js';
import { hashSeed } from './numeracy.js';

export const ACTIVITY_STORAGE_KEY='little-pages-activities-v1';
export const DAILY_TRIES=6;
// Pin concept order so catalog additions cannot change an unfinished puzzle.
export const dailyConcepts={
  en:['apple','horse','mouse','snail','tiger','whale','sheep','snake','goose','lemon','peach','bread','cloud','beach','house','chair','spoon','paper','piano','broom','flute','heart','shirt','crown','train','robot','onion','honey','melon','water','otter','zebra'],
  de:['cat','bird','bee','fish','fox','horse','sheep','goat','chick','apple','pear','milk','sun','star','cloud','flower','leaf','river','table','chair','cup','soap','candle','bucket','flute','father','dress','shoe','sock','crown','traffic-light','ferry'],
  it:['cat','fish','fox','lion','cow','goat','spider','donkey','swan','peach','milk','water','cake','honey','coffee','flower','river','island','sky','night','door','chair','bed','cup','book','ball','broom','head','heart','train','boat','map'],
  fr:['dog','monkey','owl','rabbit','cow','chicken','swan','apple','pear','peach','soup','sugar','cloud','rain','snow','flower','tree','forest','beach','winter','door','table','cup','glass','soap','book','toy','broom','flute','train','school','rocket'],
  es:['dog','bee','fox','mouse','pig','sheep','goat','spider','rhea','goose','lemon','strawberry','cheese','milk','egg','rice','snow','tree','beach','fire','sky','chair','key','plate','soap','book','pencil','balloon','abacus','mother','car','airplane'],
};
export function localDay(date=new Date()){
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
function dayNumber(day){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw new Error('dailyInvalidDate');
  const value=Date.parse(`${day}T12:00:00Z`);
  if(!Number.isFinite(value)||new Date(value).toISOString().slice(0,10)!==day)throw new Error('dailyInvalidDate');
  return Math.floor(value/86400000);
}
export function dailyText(text,lang){return String(text).trim().normalize('NFC').toLocaleLowerCase(lang);}
export function displayDailyLetter(letter,lang){return letter==='ß'?'ẞ':letter.toLocaleUpperCase(lang);}
const dictionaries=Object.fromEntries(Object.keys(LANGUAGES).map(lang=>[lang,new Set(vocabulary.map(word=>dailyText(label(word,lang),lang)).filter(text=>/^\p{L}{5}$/u.test(text)))]));
export function dailyPuzzle(lang,day=localDay()){
  if(!Object.hasOwn(dailyConcepts,lang))throw new Error('invalidFile');
  const pool=dailyConcepts[lang],index=((dayNumber(day)+hashSeed(lang))%pool.length+pool.length)%pool.length;
  const conceptId=`noun.${pool[index]}`,word=getWord(conceptId),answer=dailyText(label(word,lang),lang);
  if(!/^\p{L}{5}$/u.test(answer))throw new Error('invalidFile');
  return {key:`${day}:${lang}`,day,lang,conceptId,word,answer};
}
export function scoreGuess(answer,guess){
  const target=[...answer],letters=[...guess];
  if(target.length!==letters.length)throw new Error('dailyLength');
  const result=letters.map((letter,index)=>letter===target[index]?'correct':'absent'),remaining=new Map();
  target.forEach((letter,index)=>{if(result[index]!=='correct')remaining.set(letter,(remaining.get(letter)||0)+1);});
  letters.forEach((letter,index)=>{if(result[index]!=='correct'&&remaining.get(letter)>0){result[index]='present';remaining.set(letter,remaining.get(letter)-1);}});
  return result;
}
export function dailyStatus(puzzle,game){return game.guesses.includes(puzzle.answer)?'won':game.guesses.length===DAILY_TRIES?'lost':'playing';}
export function dailyKeyStates(puzzle,game){
  const states={},rank={absent:1,present:2,correct:3};
  for(const guess of game.guesses)scoreGuess(puzzle.answer,guess).forEach((state,index)=>{const letter=[...guess][index];if(!states[letter]||rank[state]>rank[states[letter]])states[letter]=state;});
  return states;
}
export function dailyKeys(lang){
  return ['qwertyuiop','asdfghjkl','zxcvbnm',({en:'',de:'äöüß',it:'àèéìòù',fr:'àâçéèêëîïôùûüÿœ',es:'áéíóúüñ'})[lang]].filter(Boolean).map(row=>[...row]);
}
const freshState=()=>({version:1,language:'en',games:{}});
export function validateActivityProgress(raw,{catalog=null}={}){
  const allowed=catalog?Object.fromEntries(Object.keys(LANGUAGES).map(lang=>[lang,new Set(catalog.map(word=>dailyText(word.translations[lang],lang)).filter(text=>/^\p{L}{5}$/u.test(text)))])):dictionaries;
  if(!raw||raw.version!==1||!Object.hasOwn(LANGUAGES,raw.language)||!raw.games||typeof raw.games!=='object'||Array.isArray(raw.games))throw new Error('dailySaveError');
  for(const [key,game] of Object.entries(raw.games)){
    const [day,lang]=key.split(':');const puzzle=dailyPuzzle(lang,day);
    if(key!==puzzle.key||!game||game.conceptId!==puzzle.conceptId||typeof game.hintUsed!=='boolean'||!Array.isArray(game.guesses)||game.guesses.length>DAILY_TRIES||new Set(game.guesses).size!==game.guesses.length)throw new Error('dailySaveError');
    for(const [index,guess] of game.guesses.entries())if(typeof guess!=='string'||!allowed[lang].has(guess)||game.guesses.indexOf(puzzle.answer)>=0&&index>game.guesses.indexOf(puzzle.answer))throw new Error('dailySaveError');
  }
  return raw;
}
export class ActivityStore {
  constructor(storage){this.storage=storage;this.state=freshState();this.error=null;this.unreadable=false;this.unsaved=false;this.refresh();}
  refresh(){
    if(this.unreadable||this.unsaved)return;
    try{const raw=this.storage?.getItem(ACTIVITY_STORAGE_KEY);if(raw)this.state=validateActivityProgress(JSON.parse(raw));}
    catch{this.unreadable=true;this.error='dailySaveError';}
  }
  persist(){
    if(this.unreadable)return false;
    try{this.storage.setItem(ACTIVITY_STORAGE_KEY,JSON.stringify(this.state));this.unsaved=false;this.error=null;return true;}
    catch{this.unsaved=true;this.error='dailySaveError';return false;}
  }
  setLanguage(lang){if(!Object.hasOwn(LANGUAGES,lang))return;this.refresh();this.state.language=lang;this.persist();}
  game(puzzle){return this.state.games[puzzle.key]||{conceptId:puzzle.conceptId,guesses:[],hintUsed:false};}
  save(puzzle,game){this.state.games[puzzle.key]=game;this.persist();return game;}
  submit(puzzle,text){
    this.refresh();const game=this.game(puzzle),guess=dailyText(text,puzzle.lang);
    if(dailyStatus(puzzle,game)!=='playing')throw new Error('dailyFinished');
    if(!/^\p{L}{5}$/u.test(guess))throw new Error('dailyLength');
    if(!dictionaries[puzzle.lang].has(guess))throw new Error('dailyUnknown');
    if(game.guesses.includes(guess))throw new Error('dailyRepeated');
    return this.save(puzzle,{...game,guesses:[...game.guesses,guess]});
  }
  hint(puzzle){this.refresh();return this.save(puzzle,{...this.game(puzzle),hintUsed:true});}
  discovered(lang){return Object.keys(this.state.games).filter(key=>key.endsWith(`:${lang}`)&&dailyStatus(dailyPuzzle(lang,key.split(':')[0]),this.state.games[key])==='won').length;}
}
