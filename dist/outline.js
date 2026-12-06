// True black-and-white outlines: native SVG paths stay vector paths. Emoji are
// drawn once to a local canvas, then their visible edges are cached as SVG ink.
const outlineCache=new Map();
const emptyOutline='<svg class="outline-art" data-outline-fallback="true" viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="25" y="20" width="110" height="100" rx="14" fill="white" stroke="#222" stroke-width="2.4"/><path d="M69 56c0-15 24-15 24 0 0 10-13 10-13 22m0 10v3" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/></svg>';
function cache(key,create){if(outlineCache.has(key))return outlineCache.get(key);const result=create();if(outlineCache.size>=512)outlineCache.delete(outlineCache.keys().next().value);outlineCache.set(key,result);return result;}
export function svgOutline(svg){
  return cache(svg,()=>svg
    .replace(/<(ellipse|path|circle)\b[^>]*\bopacity="(?:0?\.0\d+)"[^>]*\/>/g,'')
    .replace(/\s(?:opacity|fill-opacity|stroke-opacity)="[^"]*"/g,'')
    .replace(/fill="(?!none)[^"]*"/g,'fill="white"')
    .replace(/stop-color="[^"]*"/g,'stop-color="white"')
    .replace(/stroke="[^"]*"/g,'stroke="#222"')
    .replace(/stroke-width="[^"]*"/g,'stroke-width="2.4"')
    .replace('<svg ','<svg class="outline-art" stroke="#222" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" '));
}
export function rasterOutline({data,width,height}){
  const mask=new Uint8Array(width*height);
  const opaque=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&data[(y*width+x)*4+3]>110;
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    if(!opaque(x,y))continue;
    const at=y*width+x;
    if(!opaque(x-1,y)||!opaque(x+1,y)||!opaque(x,y-1)||!opaque(x,y+1)){mask[at]=1;continue;}
    // Strong color boundaries keep eyes and internal details; smooth emoji
    // shading is discarded instead of being converted into gray fills.
    let strongest=0;
    for(let c=0;c<3;c++){
      const v=(dx,dy)=>data[((y+dy)*width+x+dx)*4+c];
      const gx=-v(-1,-1)+v(1,-1)-2*v(-1,0)+2*v(1,0)-v(-1,1)+v(1,1);
      const gy=-v(-1,-1)-2*v(0,-1)-v(1,-1)+v(-1,1)+2*v(0,1)+v(1,1);
      strongest=Math.max(strongest,Math.hypot(gx,gy));
    }
    if(strongest>300)mask[at]=1;
  }
  let path='';
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    if(!mask[y*width+x])continue;const start=x;
    while(x+1<width&&mask[y*width+x+1])x++;
    const length=x-start+1;path+=`M${start} ${y}h${length}v1h-${length}z`;
  }
  if(!path)return emptyOutline;
  return `<svg class="outline-art" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="${width}" height="${height}" fill="white"/><path d="${path}" fill="#222" stroke="#222" stroke-width=".65" stroke-linejoin="round"/></svg>`;
}
export function emojiOutline(emoji){
  return cache(`emoji:${emoji}`,()=>{
    try{
      if(typeof document==='undefined')return emptyOutline;
      const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
      const context=canvas.getContext?.('2d',{willReadFrequently:true});if(!context)return emptyOutline;
      context.font='184px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      context.textAlign='center';context.textBaseline='middle';context.fillText(emoji,128,138);
      return rasterOutline(context.getImageData(0,0,256,256));
    }catch{return emptyOutline;}
  });
}
