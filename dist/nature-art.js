// Original simplified teaching drawings. Shape, rather than colour, carries the clue.
const svg=body=>`<svg viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">${body}</svg>`;
const stem='<path d="M80 108v20" stroke="#648367" stroke-width="3" stroke-linecap="round"/>';
const vein=paths=>`<path d="${paths}" stroke="#52775B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const leaves={
  oak:`<path d="M80 109C68 106 51 105 51 96c0-6 12-6 9-12-3-5-22-3-22-13 0-9 17-5 17-12-1-6-18-8-13-17 5-8 17 3 21-4 3-5-7-14 0-19 7-5 11 4 17-10 6 14 10 5 17 10 7 5-3 14 0 19 4 7 16-4 21 4 5 9-12 11-13 17 0 7 17 3 17 12 0 10-19 8-22 13-3 6 9 6 9 12 0 9-17 10-29 13Z" fill="#A8C6A0"/>${vein('M80 25v86m0-62-17-9m17 26-22-8m22 27-22-6m22-30 17-9M80 66l22-8M80 85l22-6')}`,
  maple:`<path d="m80 10 13 27 12-8-3 25 29-15-4 15 14 1-24 28 9 15-35-5-11 17-11-17-35 5 9-15L19 55l14-1-4-15 29 15-3-25 12 8Z" fill="#A8C6A0"/>${vein('M80 24v87m0-28L42 62m38 21 38-21M80 68 66 45m14 23 14-23')}`,
  birch:`<path d="m80 13 9 15 7 1 1 9 9 2-1 9 10 4-3 9 9 6-6 8 8 8-10 5 4 9-12 2 1 8-14 4-12 1-12-1-14-4 1-8-12-2 4-9-10-5 8-8-6-8 9-6-3-9 10-4-1-9 9-2 1-9 7-1Z" fill="#A8C6A0"/>${vein('M80 28v84m0-15L52 84m28-1L56 68m24-1L63 51m17 46 28-13M80 83l24-15M80 67l17-16')}`,
  beech:`<path d="M80 13C65 26 46 30 44 46c-8 10-10 21-5 31-3 11 5 23 17 26 6 9 16 10 24 10s18-1 24-10c12-3 20-15 17-26 5-10 3-21-5-31-2-16-21-20-36-33Z" fill="#A8C6A0"/>${vein('M80 23v90m0-15L47 83m33 0L45 64m35 3L52 44m28 54 33-15M80 83l35-19M80 67l28-23')}`,
  'horse-chestnut':`${[-68,-36,0,36,68].map((angle,i)=>`<g transform="rotate(${angle} 80 110)"><path d="M80 110C48 84 55 41 80 ${i===0||i===4?44:12}c25 29 32 72 0 ${i===0||i===4?66:98}Z" fill="#A8C6A0" stroke="#6F9472" stroke-width="1.2"/>${vein('M80 109V39')}</g>`).join('')}`,
  ginkgo:`<path d="M80 111C69 94 41 78 24 49 35 25 55 19 70 29l10 24 10-24c15-10 35-4 46 20-17 29-45 45-56 62Z" fill="#A8C6A0"/>${vein('M80 110 39 44m41 66L53 35m27 75L66 41m14 69 41-66m-41 66 27-75m-27 75 14-69')}`
};
export function leafIllustration(key){return leaves[key]?svg(stem+leaves[key]):'';}
const crowns={
  oak:'M24 86C8 77 13 53 31 49c-5-19 17-33 32-26 9-17 34-17 43-1 18-7 37 9 30 26 21 6 24 30 9 39-30 13-91 14-121-1Z',
  maple:'M26 91 19 75l10-12-6-15 22-5 3-18 23 2 10-16 14 17 22-1 6 20 22 7-7 17 8 14-19 14Z',
  birch:'M53 96C32 85 36 65 46 52c-4-20 8-32 22-33 8-17 26-13 33 1 17 6 22 19 17 35 13 16 10 34-9 42Z',
  beech:'M28 87C14 74 26 52 41 48c-3-24 22-39 39-32 18-7 43 8 40 32 15 4 27 26 13 39-26 20-79 20-105 0Z',
  'horse-chestnut':'M20 90C6 73 16 57 34 53c-8-20 14-38 30-30 10-16 29-16 39 0 16-8 38 10 30 30 18 4 28 20 14 37-22 18-105 18-127 0Z',
  ginkgo:'M27 91 20 71l22-2-5-20 19 1-1-20 17 4 9-23 12 23 17-4-1 20 19-1-5 20 22 2-7 20Z'
};
export function treeIllustration(key){
  if(!crowns[key])return '';
  const birch=key==='birch';
  return svg(`<ellipse cx="79" cy="130" rx="56" ry="5" fill="#E6EEE1"/><path d="m70 126 4-55h12l5 55Z" fill="${birch?'#F5F1E6':key==='beech'?'#A6AAA0':'#A98C6E'}" stroke="${birch?'#817F76':'none'}" stroke-width="1.3"/><path d="M80 95 53 71m27 17 24-27" stroke="${birch?'#B4AEA0':'#A98C6E'}" stroke-width="5" stroke-linecap="round"/><path d="${crowns[key]}" fill="#A8C6A0"/><path d="M40 75c1-13 10-19 19-18m24-18c11-5 21 0 25 9" stroke="#BDD6B3" stroke-width="5" stroke-linecap="round"/>${birch?'<path d="m75 103 8 1m-9 11 6 1m0 8 9-1" stroke="#696E65" stroke-width="2.5"/>':''}<g transform="translate(104 71) scale(.43)"><circle cx="80" cy="71" r="64" fill="#FFFDF4"/>${stem}${leaves[key]}</g>`);
}
const paw=(cat=false)=>`<g fill="#857563">${cat?'<path d="M49 96c-6-9 1-18 8-18 6-17 27-20 36-3 12-1 23 13 17 22-4 7-12 10-19 4-5 9-14 10-20 2-9 6-18 1-22-7Z"/>':'<path d="M53 91c1-11 16-28 27-27 13-1 28 16 28 27 0 10-10 17-20 12-6 7-18 5-22-1-8 3-15-4-13-11Z"/>'}<ellipse cx="44" cy="62" rx="11" ry="15" transform="rotate(-27 44 62)"/><ellipse cx="67" cy="42" rx="11" ry="15" transform="rotate(-9 67 42)"/><ellipse cx="94" cy="${cat?39:42}" rx="11" ry="15" transform="rotate(9 94 42)"/><ellipse cx="117" cy="62" rx="11" ry="15" transform="rotate(27 117 62)"/>${cat?'':'<path d="m36 41 1-9 7 6m19-18 4-9 4 9m19 0 4-9 4 9m19 18 7-6 1 9Z"/>'}</g>`;
const tracks={
  dog:paw(),cat:paw(true),
  deer:'<path d="M74 22C58 35 42 60 44 86c1 19 14 28 29 24 4-25 4-60 1-88Zm12 0c16 13 32 38 30 64-1 19-14 28-29 24-4-25-4-60-1-88Z" fill="#857563"/>',
  duck:'<path d="m80 108-8-26-35-38 18 54 25 16 25-16 18-54-35 38-8-59-8 59Z" fill="#857563"/><path d="m80 104-25-8-14-41m39 49V34m0 70 25-8 14-41" stroke="#B5A28A" stroke-width="2.5" stroke-linecap="round"/><path d="m80 110-9 14" stroke="#857563" stroke-width="7" stroke-linecap="round"/>',
  horse:'<path d="M45 110C31 94 33 56 48 36c16-21 48-21 64 0 15 20 17 58 3 74l-19-8c6-16 8-38-16-48-24 10-22 32-16 48Z" fill="#857563"/><path d="m80 63-10 29h20Z" fill="#857563"/>',
  rabbit:'<g fill="#857563"><ellipse cx="55" cy="42" rx="14" ry="29" transform="rotate(-8 55 42)"/><ellipse cx="105" cy="42" rx="14" ry="29" transform="rotate(8 105 42)"/><ellipse cx="75" cy="94" rx="10" ry="16" transform="rotate(-8 75 94)"/><ellipse cx="85" cy="119" rx="10" ry="14" transform="rotate(8 85 119)"/></g>'
};
export function trackIllustration(key){return tracks[key]?svg(tracks[key]):'';}
