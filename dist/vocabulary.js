import { lexiconGroups } from './data/lexicon.js';
import { illustration } from './illustrations.js';
import { svgOutline, emojiOutline } from './outline.js';
import { geoIllustration } from './geo-art.js';

export const LANGUAGES = Object.freeze({en:{name:'English',speech:'en-GB'},de:{name:'Deutsch',speech:'de-DE'},it:{name:'Italiano',speech:'it-IT'},fr:{name:'Français',speech:'fr-FR'},es:{name:'Español',speech:'es-ES'}});
export const PARTS = ['noun','verb','adjective','adverb','pronoun','determiner','preposition','conjunction','interjection','numeral','expression'];
export const TOPICS = ['animals','food','nature','home','people','places','actions','describing','position','grammar','numbers','everyday'];
export const vocabulary = lexiconGroups.flatMap(([pos,topic,rows])=>rows.trim().split('\n').map(row=>{
  const [key,emoji,en,de,it,fr,es]=row.split('|');
  if(!key||[en,de,it,fr,es].some(t=>!t))throw new Error(`Incomplete vocabulary row: ${row}`);
  return {id:`${pos}.${key}`,pos,topic,emoji,translations:{en,de,it,fr,es},art:key};
}));
const byId = new Map(vocabulary.map(word=>[word.id,word]));
export function getWord(id,customWords=[]){return byId.get(id)||customWords.find(word=>word.id===id)||null;}
export function label(word,lang){return word?.translations?.[lang]||'';}
export function fold(text){return String(text).normalize('NFD').replace(/\p{M}/gu,'').replace(/œ/g,'oe').replace(/Œ/g,'OE').replace(/ß/g,'ss').toLocaleLowerCase();}
export function alphabet(lang){const letters=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];if(lang==='es')letters.splice(14,0,'Ñ');if(lang==='de')letters.push('Ä','Ö','Ü');return letters;}
export function initialLetter(text,lang='en'){
  const first=String(text).trim().charAt(0).toLocaleUpperCase(lang);
  if((lang==='de'&&'ÄÖÜ'.includes(first))||(lang==='es'&&first==='Ñ'))return first;
  return fold(first).toLocaleUpperCase(lang).charAt(0);
}
export function searchWords({lang='en',query='',pos='',topic='',letter='',limit=Infinity,customWords=[]}={}){
  const q=fold(query.trim());
  return [...vocabulary,...customWords].filter(w=>label(w,lang)&&(!pos||w.pos===pos)&&(!topic||w.topic===topic)&&(!letter||initialLetter(label(w,lang),lang)===letter)&&(!q||Object.values(w.translations).some(value=>fold(value).includes(q))))
    .sort((a,b)=>label(a,lang).localeCompare(label(b,lang),lang)).slice(0,limit);
}
export function legacyConcept(text){return vocabulary.find(w=>fold(w.translations.en)===fold(text))?.id||null;}
export function wordArt(word,{style='color'}={}){
  if(!word)return '<span class="emoji-art" aria-hidden="true">✧</span>';
  const svg=geoIllustration(word.id)||illustration(word.art||'');
  if(svg.startsWith('<svg'))return style==='outline'?svgOutline(svg):svg;
  if(style==='outline')return emojiOutline(word.emoji||'✧');
  // Emoji comes from the curated catalog or a validated custom entry, never HTML.
  const safe=String(word.emoji||'✧').replace(/[<>&"']/g,'');
  return `<span class="emoji-art" aria-hidden="true">${safe}</span>`;
}
