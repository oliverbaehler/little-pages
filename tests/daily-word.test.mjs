import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ActivityStore, ACTIVITY_STORAGE_KEY, DAILY_TRIES, dailyConcepts, localDay, dailyPuzzle, dailyText, displayDailyLetter, dailyKeys, scoreGuess, dailyStatus, dailyKeyStates } from '../dist/daily-word.js';
import { vocabulary, LANGUAGES, getWord } from '../dist/vocabulary.js';

const days=Array.from({length:32},(_,index)=>new Date(Date.UTC(2026,10,1+index)).toISOString().slice(0,10));
const disk=(raw=null)=>{const values=new Map(raw===null?[]:[[ACTIVITY_STORAGE_KEY,raw]]);return {values,getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)};};
const otherWords=puzzle=>[...new Set(vocabulary.map(word=>dailyText(word.translations[puzzle.lang],puzzle.lang)).filter(word=>/^\p{L}{5}$/u.test(word)&&word!==puzzle.answer))];

test('Each language has a stable daily schedule of 32 illustrated five-letter concepts',()=>{
  for(const lang of Object.keys(LANGUAGES)){
    assert.equal(dailyConcepts[lang].length,32);
    const puzzles=days.map(day=>dailyPuzzle(lang,day));
    assert.equal(new Set(puzzles.map(p=>p.conceptId)).size,32);
    for(const puzzle of puzzles){assert.deepEqual(dailyPuzzle(lang,puzzle.day),puzzle);assert.equal([...puzzle.answer].length,5);assert.equal(getWord(puzzle.conceptId).pos,'noun');assert.ok(puzzle.word.emoji);assert.ok([...puzzle.answer].every(letter=>dailyKeys(lang).flat().includes(letter)));}
  }
});
test('Days use the local calendar and reject impossible dates and unsupported languages',()=>{
  assert.equal(localDay(new Date(2026,10,5,23,59)),'2026-11-05');
  assert.equal(localDay(new Date(2026,10,6,0,0)),'2026-11-06');
  for(const day of ['2026-02-30','2026-13-01','2026-11-00','not-a-date'])assert.throws(()=>dailyPuzzle('en',day));
  assert.throws(()=>dailyPuzzle('__proto__',days[0]));
});
test('Repeated letters use each answer occurrence once and keep exact matches first',()=>{
  assert.deepEqual(scoreGuess('apple','allee'),['correct','present','absent','absent','correct']);
  assert.deepEqual(scoreGuess('sheep','speed'),['correct','present','correct','correct','absent']);
  assert.deepEqual(scoreGuess('apple','apple'),Array(5).fill('correct'));
  assert.deepEqual(scoreGuess('ñandú','nandu'),['absent','correct','correct','correct','absent']);
  assert.throws(()=>scoreGuess('apple','cat'));
});
test('Spelling preserves accents, umlauts, ñ, and the single-letter German sharp s',()=>{
  assert.equal(dailyText(' CAFFE\u0300 ','it'),'caffè');
  assert.equal(dailyText('ÄRMEL','de'),'ärmel');assert.equal(dailyText('ÑANDÚ','es'),'ñandú');
  assert.equal(displayDailyLetter('ß','de'),'ẞ');assert.equal(dailyText('ẞ','de'),'ß');
  assert.deepEqual(scoreGuess('caffè','caffe'),['correct','correct','correct','correct','absent']);
});
test('Keyboard feedback never downgrades a letter already known to be correct',()=>{
  const states=dailyKeyStates({answer:'apple'},{guesses:['eagle','lemon']});
  assert.equal(states.e,'correct');assert.equal(states.l,'correct');assert.equal(states.a,'present');
});
test('A solved puzzle and picture clue survive reload without writing to book storage',()=>{
  const storage=disk();storage.values.set('little-pages-studio-v1','books unchanged');
  const store=new ActivityStore(storage),puzzle=dailyPuzzle('fr',days[0]);store.setLanguage('fr');store.hint(puzzle);store.submit(puzzle,puzzle.answer.toLocaleUpperCase('fr'));
  const restored=new ActivityStore(storage);assert.equal(restored.state.language,'fr');assert.equal(restored.game(puzzle).hintUsed,true);assert.equal(dailyStatus(puzzle,restored.game(puzzle)),'won');assert.equal(restored.discovered('fr'),1);assert.equal(restored.discovered('de'),0);assert.equal(storage.values.get('little-pages-studio-v1'),'books unchanged');
  assert.throws(()=>restored.submit(puzzle,puzzle.answer),/dailyFinished/);
});
test('Invalid, unknown, and repeated guesses do not consume a turn',()=>{
  const store=new ActivityStore(disk()),puzzle=dailyPuzzle('en',days[0]),guess=otherWords(puzzle)[0];
  assert.throws(()=>store.submit(puzzle,'cat'),/dailyLength/);assert.throws(()=>store.submit(puzzle,'zzzzz'),/dailyUnknown/);assert.equal(store.game(puzzle).guesses.length,0);
  store.submit(puzzle,guess);assert.throws(()=>store.submit(puzzle,guess),/dailyRepeated/);assert.equal(store.game(puzzle).guesses.length,1);
});
test('Missing an accent is not silently accepted as the correctly spelled word',()=>{
  const puzzle=days.map(day=>dailyPuzzle('it',day)).find(p=>p.answer==='caffè'),store=new ActivityStore(disk());
  assert.ok(puzzle);assert.throws(()=>store.submit(puzzle,'caffe'),/dailyUnknown/);store.submit(puzzle,'CAFFÈ');assert.equal(dailyStatus(puzzle,store.game(puzzle)),'won');
});
test('Six unsuccessful guesses finish the day and tomorrow starts independently',()=>{
  const store=new ActivityStore(disk()),puzzle=dailyPuzzle('es',days[0]);
  for(const guess of otherWords(puzzle).slice(0,DAILY_TRIES))store.submit(puzzle,guess);
  assert.equal(dailyStatus(puzzle,store.game(puzzle)),'lost');assert.throws(()=>store.submit(puzzle,puzzle.answer),/dailyFinished/);
  const tomorrow=dailyPuzzle('es',days[1]);assert.equal(store.game(tomorrow).guesses.length,0);assert.notEqual(tomorrow.answer,puzzle.answer);assert.equal(store.game(puzzle).guesses.length,6);
});
test('Two tabs merge daily progress instead of replacing each other’s guesses',()=>{
  const storage=disk(),a=new ActivityStore(storage),b=new ActivityStore(storage),puzzle=dailyPuzzle('de',days[0]),guesses=otherWords(puzzle);
  a.submit(puzzle,guesses[0]);b.submit(puzzle,guesses[1]);a.hint(puzzle);
  assert.deepEqual(a.game(puzzle).guesses,guesses.slice(0,2));assert.equal(a.game(puzzle).hintUsed,true);
  const french=dailyPuzzle('fr',days[0]);b.submit(french,french.answer);a.setLanguage('de');assert.equal(a.discovered('fr'),1);assert.equal(a.game(puzzle).guesses.length,2);
});
test('Unreadable progress is preserved while a new game remains playable in memory',()=>{
  for(const raw of ['{bad json',JSON.stringify({version:7,language:'en',games:{}})]){
    const storage=disk(raw),store=new ActivityStore(storage),puzzle=dailyPuzzle('en',days[0]);
    assert.equal(store.error,'dailySaveError');store.submit(puzzle,puzzle.answer);assert.equal(dailyStatus(puzzle,store.game(puzzle)),'won');assert.equal(storage.values.get(ACTIVITY_STORAGE_KEY),raw);
  }
});
test('Corrupt saved records cannot add turns after a win or reuse a guess',()=>{
  const puzzle=dailyPuzzle('en',days[0]);
  for(const guesses of [[puzzle.answer,otherWords(puzzle)[0]],[otherWords(puzzle)[0],otherWords(puzzle)[0]]]){
    const raw=JSON.stringify({version:1,language:'en',games:{[puzzle.key]:{conceptId:puzzle.conceptId,guesses,hintUsed:false}}}),storage=disk(raw),store=new ActivityStore(storage);
    assert.equal(store.error,'dailySaveError');store.setLanguage('de');assert.equal(storage.values.get(ACTIVITY_STORAGE_KEY),raw);
  }
});
test('Unavailable storage keeps progress in memory and exposes the save error',()=>{
  const store=new ActivityStore({getItem(){return null},setItem(){throw new Error('quota');}}),puzzle=dailyPuzzle('en',days[0]);
  store.submit(puzzle,otherWords(puzzle)[0]);assert.equal(store.error,'dailySaveError');store.submit(puzzle,puzzle.answer);assert.equal(store.game(puzzle).guesses.length,2);assert.equal(dailyStatus(puzzle,store.game(puzzle)),'won');
});
