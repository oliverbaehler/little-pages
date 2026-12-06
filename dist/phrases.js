import { phraseLinks } from './data/phrase-links.js';
import { phraseTokens } from './phrase-text.js';
import { getWord } from './vocabulary.js';

export function phraseParts(word,lang,links=phraseLinks){
  const annotation=links[word?.id]?.[lang],text=word?.translations?.[lang];
  if(!annotation||annotation.text!==text)return null;
  const tokens=phraseTokens(text);
  if(!Array.isArray(annotation.words)||tokens.length!==annotation.words.length||annotation.words.some(part=>!part||typeof part!=='object'))return null;
  const parts=tokens.map((token,index)=>({...token,wordIds:annotation.words[index].wordIds}));
  if(parts.some((part,index)=>part.text!==annotation.words[index].text||!Array.isArray(part.wordIds)||part.wordIds.some(id=>id===word.id||!getWord(id))))return null;
  return parts;
}
