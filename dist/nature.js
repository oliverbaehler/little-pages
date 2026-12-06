import { getWord, label } from './vocabulary.js';
import { shuffled } from './grammar.js';

export const NATURE_PLANTS = [
  ...['oak','maple','birch','beech','horse-chestnut','ginkgo','walnut-tree','sweet-chestnut-tree','pine-tree','ash-tree','apple-tree','pear-tree'].map(key=>({wordId:`noun.${key}`,group:'trees',photoKind:'tree'})),
  ...['hazel','elder','hawthorn','blackthorn','holly','dog-rose'].map(key=>({wordId:`noun.${key}`,group:'bushes',photoKind:'plant'}))
];
export const NATURE_GROUPS = ['all','trees','bushes'];
export const NATURE_CLUES = ['all','leaf','nuts-fruit','seeds-cones','flower','bark'];
const plant = (key,kind,clue,hintKey) => ({id:`${kind}.${key}`,type:'leaves',wordId:`noun.${key}`,clueWordId:`noun.${clue}`,artKey:key,clueKind:kind,plantGroup:NATURE_PLANTS.find(p=>p.wordId===`noun.${key}`).group,hintKey});
export const NATURE_MATCHES = [
  ...['oak','maple','birch','beech','horse-chestnut','ginkgo'].map(key=>plant(key,'leaf','leaf',`leafHint${key==='horse-chestnut'?'Chestnut':key[0].toUpperCase()+key.slice(1)}`)),
  plant('walnut-tree','leaf','leaf','findLeafWalnut'),plant('sweet-chestnut-tree','leaf','leaf','findLeafSweetChestnut'),
  plant('hazel','leaf','leaf','findLeafHazel'),plant('holly','leaf','leaf','findLeafHolly'),
  plant('oak','nut','acorn','findAcorn'),plant('beech','nut','beech-nut','findBeechNut'),
  plant('walnut-tree','nut','walnut','findWalnut'),plant('sweet-chestnut-tree','nut','chestnut','findChestnut'),plant('hazel','nut','hazelnut','findHazelnut'),
  plant('horse-chestnut','seed','conker','findConker'),plant('maple','seed','winged-seed','findMapleSeed'),plant('ash-tree','seed','winged-seed','findAshSeed'),
  plant('pine-tree','cone','pine-cone','findPineCone'),
  plant('apple-tree','fruit','apple','findApple'),plant('pear-tree','fruit','pear','findPear'),
  plant('elder','fruit','elderberry','findElderberry'),plant('hawthorn','fruit','haw','findHaw'),plant('blackthorn','fruit','sloe','findSloe'),plant('holly','fruit','holly-berry','findHollyBerry'),plant('dog-rose','fruit','rosehip','findRosehip'),
  plant('elder','flower','elderflower','findElderflower'),plant('dog-rose','flower','flower','findRoseFlower'),plant('birch','bark','bark','findBirchBark'),
  ...['dog','cat','deer','duck','horse','rabbit'].map(key=>({id:`track.${key}`,type:'tracks',wordId:`noun.${key}`,clueWordId:'noun.footprint',artKey:key,clueKind:'track',plantGroup:'animals',hintKey:`trackHint${key[0].toUpperCase()+key.slice(1)}`}))
];
export function natureQuestion(type,{lang='en',index=0,seed=1,natureGroup='all',natureClue='all'}={}){
  const group=NATURE_GROUPS.includes(natureGroup)?natureGroup:'all',clue=NATURE_CLUES.includes(natureClue)?natureClue:'all';
  const pool=NATURE_MATCHES.filter(pair=>pair.type===type&&getWord(pair.wordId)?.translations[lang]&&(type!=='leaves'||group==='all'||pair.plantGroup===group));
  const kinds=clue==='nuts-fruit'?['nut','fruit']:clue==='seeds-cones'?['seed','cone']:[clue];
  const pairs=pool.filter(pair=>type!=='leaves'||clue==='all'||kinds.includes(pair.clueKind));
  if(!pairs.length)throw new Error('natureNoClues');
  const ordered=shuffled(pairs,seed),pair=ordered[index%ordered.length],word=getWord(pair.wordId),used=new Set([label(word,lang)]);
  const others=shuffled([...new Set(pool.map(item=>item.wordId))].filter(id=>id!==pair.wordId),seed+index*17).map(id=>getWord(id)).filter(item=>{const text=label(item,lang);if(!text||used.has(text))return false;used.add(text);return true;}).slice(0,2);
  if(others.length<2)throw new Error('tooFewWords');
  return {type,lang,pair,word,answer:pair.wordId,options:shuffled([word,...others],seed+index*31+11)};
}
