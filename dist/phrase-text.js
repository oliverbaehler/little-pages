// Keep the written phrase intact; punctuation and spaces remain between spans.
// A contraction may reference several base words without inventing a spelling.
export function phraseTokens(text){
  return [...text.matchAll(/[\p{L}\p{M}]+(?:[’'\-][\p{L}\p{M}]+)*/gu)].map(match=>({text:match[0],start:match.index,end:match.index+match[0].length}));
}
