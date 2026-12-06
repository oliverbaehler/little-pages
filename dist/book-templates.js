import { makeBook, makePage, cloneBook, themes, uid, validateBooks } from './model.js';
import { getWord, label, initialLetter, alphabet, searchWords, LANGUAGES } from './vocabulary.js';
import { shuffled } from './grammar.js';
import { randomSeed } from './numeracy.js';
import { t } from './i18n.js';

export const TODDLER_ALPHABET_TEMPLATE='toddler-alphabet';
export const STARTER_BOOK_TEMPLATE='starter-book';
// Reviewed picture words, in alphabet order for each language. A rare initial
// may have one picture; never pad it with a word beginning with another letter.
const rows={
  en:'apple ant|ball bear|cat car|dog duck|elephant egg|fish frog|goat grapes|house horse|ice-cream igloo|jellyfish juice|kangaroo key|lion lemon|monkey moon|nest nose|orange owl|pig pear|queen quilt|rabbit rainbow|sun star|tree turtle|umbrella unicorn|violin vase|whale watermelon|xylophone|yogurt yak|zebra zipper',
  de:'apple monkey|bear ball|clown chameleon|dinosaur dolphin|elephant egg|fish frog|goose violin|dog house|hedgehog igloo|jacket yogurt|cat carrot|lion lamp|mouse moon|nest nose|orange ear|horse penguin|jellyfish|umbrella rainbow|sun star|tomato bag|clock envelope|bird vase|whale cloud|xylophone|yak yacht|zebra lemon|sleeve|oil|surprise',
  it:'airplane tree|whale banana|dog house|dinosaur finger|elephant helicopter|flower butterfly|cat ice-cream|hamburger hotel|igloo island|jeans judo|kiwi koala|lion moon|apple hand|nest cloud|bear goose|ball pear|notebook quail|frog hedgehog|sun star|turtle mouse|egg grapes|vase violin|wafer wallaby|xylophone|yogurt yo-yo|zebra backpack',
  fr:'bee tree|ball banana|cat duck|finger dolphin|elephant star|flower strawberry|frog ice-cream|owl hedgehog|igloo island|toy juice|kangaroo kiwi|lion rabbit|house hand|nest cloud|bear orange|apple fish|tail bowling-pins|fox grapes|sun mouse|turtle tomato|factory|cow car|railcar wallaby|xylophone|yogurt yak|zebra zoo',
  es:'tree bee|whale donkey|house car|finger dolphin|elephant star|flower strawberry|cat goose|egg leaf|iguana island|giraffe toy|kiwi koala|lion moon|apple hand|nest orange|rhea|bear sheep|dog ball|cheese|frog mouse|sun watermelon|turtle tomato|grapes unicorn|cow violin|web|xylophone|yogurt yo-yo|carrot shoe',
};
export const toddlerAlphabetWords=Object.fromEntries(Object.entries(rows).map(([lang,row])=>[lang,Object.fromEntries(row.split('|').map((words,index)=>[alphabet(lang)[index],words.split(' ').map(id=>`noun.${id}`)]))]));
const familiarIds=[...new Set(Object.values(toddlerAlphabetWords).flatMap(letters=>Object.values(letters).flat()))];
export function toddlerWordPool(letter,language){
  const preferred=toddlerAlphabetWords[language]?.[letter]||[];
  return [...new Set([...preferred,...familiarIds])].map(id=>getWord(id)).filter(word=>word&&initialLetter(label(word,language),language)===letter).filter((word,index,list)=>list.findIndex(other=>label(other,language)===label(word,language))===index);
}
export function makeToddlerAlphabetBook(title,language='en',languages=Object.keys(LANGUAGES),{randomize=false,seed=randomSeed()}={}){
  if(!Object.hasOwn(LANGUAGES,language))throw new Error('invalidFile');
  const book=makeBook(title||t(language,'toddlerAlphabetTitle'),language,languages),colors=Object.keys(themes);
  book.isTemplate=false;
  book.pages=alphabet(language).map((letter,index)=>{
    const page=makePage(letter,{language,languages});page.theme=colors[index%colors.length];
    const pool=toddlerWordPool(letter,language),words=randomize?shuffled(pool,seed+index*71):pool;
    page.blocks.find(block=>block.type==='words').wordIds=words.slice(0,2).map(word=>word.id);
    return page;
  });
  return book;
}
export function randomizeBookWords(book,{seed=randomSeed()}={}){
  book.pages.forEach((page,index)=>{
    const replacements=new Map(),used=new Set();
    for(const block of page.blocks)for(const id of block.wordIds||[]){
      if(replacements.has(id))continue;
      const original=getWord(id,book.customWords);
      if(id.startsWith('custom.')){replacements.set(id,id);used.add(id);continue;}
      const candidates=searchWords({lang:page.language,pos:original.pos,topic:original.topic,letter:page.kind==='letter'?page.letter:''})
        .filter(word=>page.languages.every(lang=>label(word,lang))&&!used.has(word.id)&&(!familiarIds.includes(id)||familiarIds.includes(word.id)));
      // Reserve every source word so changing one slot cannot duplicate another
      // slot that has no available alternative.
      const sourceIds=page.blocks.flatMap(section=>section.wordIds||[]);
      const alternatives=candidates.filter(word=>!sourceIds.includes(word.id));
      const chosen=shuffled(alternatives,seed+index*71+replacements.size)[0]?.id||id;
      replacements.set(id,chosen);used.add(chosen);
    }
    for(const block of page.blocks)if(block.wordIds)block.wordIds=block.wordIds.map(id=>replacements.get(id));
  });
  return book;
}
export function bookFromTemplate(source,{title,randomize=false,seed=randomSeed()}={}){
  validateBooks([source]);
  const copy=cloneBook(source);copy.title=title||source.title;copy.childName='';copy.isTemplate=false;copy.updatedAt=Date.now();
  // Custom concept identities remain book-local, with independent translations.
  const customIds=new Map(copy.customWords.map(word=>[word.id,`custom.${uid()}`]));
  copy.customWords.forEach(word=>word.id=customIds.get(word.id));
  for(const page of copy.pages)for(const block of page.blocks)if(block.wordIds)block.wordIds=block.wordIds.map(id=>customIds.get(id)||id);
  if(randomize)randomizeBookWords(copy,{seed});
  return copy;
}
