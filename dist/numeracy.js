// A saved seed keeps a worksheet stable across editing, preview, and printing.
export const NUMBER_MODES=['trace','choose','color','sequence','more'];
export const numberModeKey=mode=>({trace:'numberTrace',choose:'numberChoose',color:'numberColor',sequence:'numberSequence',more:'numberMore'})[mode];
export const numberIds=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
export const randomSeed=()=>Math.floor(Math.random()*1000000);
export function hashSeed(value){let result=2166136261;for(const char of String(value)){result^=char.charCodeAt(0);result=Math.imul(result,16777619);}return result>>>0;}
export function shuffledCells(seed=1){
  const cells=Array.from({length:12},(_,i)=>i);let state=Number(seed)>>>0;
  for(let i=cells.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[cells[i],cells[j]]=[cells[j],cells[i]];}
  return cells;
}
export function countingCells(count,seed=1){
  if(!Number.isInteger(count)||count<0||count>12)throw new RangeError('Counting grids support 0–12 pictures.');
  const occupied=new Map(shuffledCells(seed).slice(0,count).map((cell,item)=>[cell,item]));
  return Array.from({length:12},(_,cell)=>occupied.has(cell)?occupied.get(cell):null);
}
export function numberChoices(number,limit=10,seed=1){
  const low=number===0?0:1,values=[number];
  for(const other of [number+1,number-1,number+2,number-2,low,limit])if(other>=low&&other<=limit&&!values.includes(other)&&values.length<3)values.push(other);
  return shuffledCells(seed).filter(i=>i<values.length).map(i=>String(values[i]));
}
export function numberSequence(number,limit=10){
  const low=number===0?0:1,length=Math.min(5,limit-low+1),start=Math.max(low,Math.min(limit-length+1,number-2));
  return Array.from({length},(_,i)=>start+i===number?null:start+i);
}
export function comparisonNumbers(number,limit=10){return [number,number>=limit?Math.max(0,number-2):Math.min(limit,number+2)];}
