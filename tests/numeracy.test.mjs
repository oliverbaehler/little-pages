import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countingCells,hashSeed,numberChoices,numberSequence,comparisonNumbers,NUMBER_MODES } from '../dist/numeracy.js';
import { svgOutline,rasterOutline } from '../dist/outline.js';
import { illustration } from '../dist/illustrations.js';
import { getWord,wordArt } from '../dist/vocabulary.js';
import { makeBook,makePage,makeBlock,validateBooks,exportBackup,importBackup,StudioStore,STORAGE_KEY } from '../dist/model.js';
import { blockBody,pageMarkup,countingGridMarkup } from '../dist/page-renderer.js';
import { questionFor } from '../dist/activities.js';

test('Counting grids have twelve distinct cells and exactly the requested quantity',()=>{
  for(let n=0;n<=12;n++)for(let seed=0;seed<50;seed++){
    const cells=countingCells(n,seed),items=cells.filter(item=>item!==null);assert.equal(cells.length,12);assert.equal(items.length,n);assert.equal(new Set(items).size,n);
  }
  assert.throws(()=>countingCells(13));assert.throws(()=>countingCells(-1));assert.throws(()=>countingCells(1.5));
});
test('Shuffled positions are stable until the saved seed changes',()=>{
  assert.deepEqual(countingCells(5,15),countingCells(5,15));assert.notDeepEqual(countingCells(5,15),countingCells(5,16));assert.equal(hashSeed('old-block'),hashSeed('old-block'));
});
test('Every counting cell is rendered visibly and pictures never overlap in a shared cell',()=>{
  const html=countingGridMarkup(getWord('noun.apple'),7,5);assert.equal((html.match(/data-cell=/g)||[]).length,12);assert.equal((html.match(/ occupied/g)||[]).length,7);assert.equal((html.match(/role="img"/g)||[]).length,7);
});
test('Native SVG coloring art contains white interiors and black borders without colored fills',()=>{
  const color=illustration('apple'),outline=svgOutline(color);assert.match(color,/#ED725E/);assert.equal(outline.includes('#ED725E'),false);assert.match(outline,/class="outline-art"/);assert.ok([...outline.matchAll(/fill="([^"]+)"/g)].every(([,value])=>['white','none'].includes(value)));assert.ok([...outline.matchAll(/stroke="([^"]+)"/g)].every(([,value])=>value==='#222'));
  assert.equal(wordArt(getWord('noun.apple')),color);assert.equal(wordArt(getWord('noun.apple'),{style:'outline'}),outline);
});
test('Raster tracing produces pure SVG ink with a white interior instead of gray emoji',()=>{
  const width=20,height=20,data=new Uint8ClampedArray(width*height*4);
  for(let y=3;y<17;y++)for(let x=3;x<17;x++){const at=(y*width+x)*4;data[at]=220;data[at+1]=60;data[at+2]=30;data[at+3]=255;}
  const svg=rasterOutline({data,width,height});assert.match(svg,/fill="white"/);assert.match(svg,/fill="#222"/);assert.equal(svg.includes('data:image'),false);assert.equal(svg.includes('M10 10'),false);assert.match(svg,/<path d="M/);
});
test('Coloring style is page-wide and survives backup export/import',()=>{
  const book=makeBook();book.pages[0].imageStyle='outline';const restored=importBackup(exportBackup(book))[0];assert.equal(restored.pages[0].imageStyle,'outline');const html=pageMarkup(restored.pages[0],restored);assert.match(html,/learning-page outline-mode/);assert.match(html,/outline-art/);
});
test('Existing saved counting blocks and pages without new optional fields remain valid',()=>{
  const book=makeBook(),page=book.pages[0],count=makeBlock('count',page);delete page.imageStyle;delete page.template;delete count.layoutSeed;page.blocks=[count];validateBooks([book]);const html=blockBody(count,page,book);assert.equal(html,blockBody(count,page,book));assert.match(html,/count-grid/);
});
test('New number pages and all five number templates are valid in every language',()=>{
  for(const language of ['en','de','it','fr','es'])for(const mode of NUMBER_MODES){const book=makeBook('Numbers',language),page=makePage('A',{language,template:'numbers'});page.blocks[0].mode=mode;book.pages.push(page);validateBooks([book]);const html=pageMarkup(page,book,{answers:true});assert.ok(html.includes(`number-mode-${mode}`));assert.equal(html.includes('undefined'),false);assert.equal(html.includes('data-action='),false);}
});
test('Color-the-quantity tasks always use outlines and leave extra pictures unmarked',()=>{
  const book=makeBook(),page=book.pages[0],b=makeBlock('numbers',page);b.mode='color';b.number=3;const html=blockBody(b,page,book);assert.match(html,/outline-art/);assert.equal((html.match(/ occupied/g)||[]).length,6);assert.equal((html.match(/marked-count/g)||[]).length,0);const key=blockBody(b,page,book,{answers:true});assert.equal((key.match(/marked-count/g)||[]).length,3);
});
test('Number options are unique, include the answer, and stay within the selected range',()=>{
  for(const limit of [5,10])for(let number=1;number<=limit;number++){const choices=numberChoices(number,limit,99);assert.equal(choices.length,3);assert.equal(new Set(choices).size,3);assert.ok(choices.includes(String(number)));assert.ok(choices.every(n=>Number(n)>=1&&Number(n)<=limit));}
  assert.ok(numberChoices(0).includes('0'));
});
test('Missing-number sequences have exactly one gap at the correct position',()=>{
  for(let n=0;n<=10;n++){const sequence=numberSequence(n);assert.equal(sequence.filter(v=>v===null).length,1);const filled=sequence.map(v=>v??n);assert.ok(filled.every((v,i)=>i===0||v===filled[i-1]+1));assert.ok(filled.every(v=>v>=0&&v<=10));}
});
test('Comparison tasks use different amounts, including valid zero and upper bounds',()=>{
  for(let n=0;n<=10;n++){const counts=comparisonNumbers(n);assert.notEqual(counts[0],counts[1]);assert.ok(counts.every(v=>v>=0&&v<=10));}
});
test('Interactive number questions stay easy by default and support a larger range',()=>{
  const book=makeBook(),page=book.pages[0];
  for(const type of ['count','more','sequence'])for(const maxNumber of [5,10])for(let index=0;index<30;index++){
    const q=questionFor(type,{book,page,index,seed:71,maxNumber});
    if(type==='count')assert.ok(q.count>=1&&q.count<=maxNumber);
    if(type==='more'){assert.notEqual(q.counts[0],q.counts[1]);assert.ok(q.counts.every(n=>n>=1&&n<=maxNumber));assert.equal(q.answer,q.counts[0]>q.counts[1]?'left':'right');}
    if(type==='sequence')assert.ok(q.sequence.every(n=>n===null||n>=1&&n<=maxNumber));
  }
});
test('Invalid picture styles and corrupted number-task seeds cannot be imported',()=>{
  let book=makeBook();book.pages[0].imageStyle='url(javascript:bad)';assert.throws(()=>validateBooks([book]));book=makeBook();const b=makeBlock('numbers',book.pages[0]);book.pages[0].blocks.push(b);b.layoutSeed=-1;assert.throws(()=>validateBooks([book]));b.layoutSeed=5;b.mode='unknown';assert.throws(()=>validateBooks([book]));
});
