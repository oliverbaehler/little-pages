import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

export function validateGeography(data){
  const need=(ok,reason)=>{if(!ok)throw new Error('Invalid geography: '+reason);};
  need(data?.version===1&&typeof data.scope==='string','version/scope');
  need(Array.isArray(data.references)&&data.references.length===3,'source records');
  const sources=new Set();for(const source of data.references){need(/^[a-z-]+$/.test(source.id)&&!sources.has(source.id),'source identity');sources.add(source.id);need(source.name&&source.license&&source.licenseUrl?.startsWith('https://')&&source.url?.startsWith('https://')&&source.changes,'source attribution');}
  need(Array.isArray(data.regions)&&data.regions.length===221,'26 cantons and 195 countries');
  const ids=new Set(),codes=new Set();
  const point=(p,kind)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&(kind==='canton'?p[0]>=2400000&&p[0]<=2900000&&p[1]>=1000000&&p[1]<=1400000:Math.abs(p[0])<=180&&Math.abs(p[1])<=90);
  const geometry=(g,kind)=>{
    need(g&&['Polygon','MultiPolygon'].includes(g.type)&&Array.isArray(g.coordinates),'polygon geometry');
    const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;need(polys.length>0&&polys.length<=10000,'polygon count');
    for(const polygon of polys){need(Array.isArray(polygon)&&polygon.length>0,'rings');for(const ring of polygon){need(Array.isArray(ring)&&ring.length>=4&&ring.length<=100000,'ring length');need(ring.every(p=>point(p,kind)),'finite coordinates');need(ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1],'closed ring');}}
  };
  for(const region of data.regions){
    need(['canton','country'].includes(region.kind)&&/^[A-Z]{2}$/.test(region.code)&&region.id===`noun.${region.kind}-${region.code.toLowerCase()}`&&!ids.has(region.id),'region identity');ids.add(region.id);const key=region.kind+region.code;need(!codes.has(key),'duplicate code');codes.add(key);
    need(region.kind==='canton'?region.parentId==='noun.country-ch':region.parentId===null,'parent country');
    need(Number.isInteger(region.order)&&region.order>0&&['Europe','Asia','Africa','North America','South America','Oceania'].includes(region.continent),'ordering/continent');
    need(sources.has(region.mapSourceId)&&point(region.center,region.kind),'source/representative point');geometry(region.geometry,region.kind);
  }
  need(data.regions.filter(r=>r.kind==='canton').length===26&&data.regions.filter(r=>r.kind==='country').length===195,'learning scope');
  need(Array.isArray(data.assets)&&data.assets.length===221&&data.symbols&&Object.keys(data.symbols).length===221,'local symbols');
  const assets=new Set();for(const asset of data.assets){
    const id='noun.'+asset.id,svg=data.symbols[id];need(ids.has(id)&&!assets.has(id),'symbol identity');assets.add(id);
    need(asset.license&&asset.author&&asset.sourceUrl?.startsWith('https://')&&asset.licenseUrl?.startsWith('https://')&&asset.changes,'symbol credit');
    need(asset.path===`assets/geography/symbols/${asset.id}.svg`&&/^[a-f0-9]{64}$/.test(asset.sha256),'local symbol path/hash');
    need(typeof svg==='string'&&svg.startsWith('<svg')&&svg.length<=1000000&&!/<\/?script\b|<style|<image|<img\b|<iframe|<object|<embed|foreignObject|<!DOCTYPE|\son[a-z]+\s*=|(?:href|url)\s*[=(]\s*["']?https?:/i.test(svg),'safe local SVG');
    need(createHash('sha256').update(svg).digest('hex')===asset.sha256,'symbol bytes');
  }
  need(Array.isArray(data.worldBackdrop)&&data.worldBackdrop.length>=195,'world backdrop');for(const feature of data.worldBackdrop)geometry(feature.geometry,'country');
  return data;
}
export async function seedGeography(client){
  const data=validateGeography(JSON.parse(await readFile(new URL('../data/geography.json',import.meta.url),'utf8')));
  for(const source of data.references)await client.query('INSERT INTO geography_sources VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET metadata=excluded.metadata',[source.id,JSON.stringify(source)]);
  for(const region of data.regions)await client.query('INSERT INTO geography_regions VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(word_id) DO UPDATE SET kind=excluded.kind,code=excluded.code,parent_id=excluded.parent_id,position=excluded.position,continent=excluded.continent,center=excluded.center,geometry=excluded.geometry,source_id=excluded.source_id',[region.id,region.kind,region.code,region.parentId,region.order,region.continent,JSON.stringify(region.center),JSON.stringify(region.geometry),region.mapSourceId]);
  for(const asset of data.assets){const id='noun.'+asset.id,svg=data.symbols[id];if(await readFile(new URL('../dist/'+asset.path,import.meta.url),'utf8')!==svg)throw new Error('Geography asset does not match reviewed bytes: '+id);await client.query('INSERT INTO geography_symbols VALUES($1,$2,$3,$4) ON CONFLICT(word_id) DO UPDATE SET svg=excluded.svg,sha256=excluded.sha256,metadata=excluded.metadata',[id,svg,asset.sha256,JSON.stringify(asset)]);}
  await client.query('INSERT INTO geography_backdrops VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET source_id=excluded.source_id,data=excluded.data',['world','natural-earth',JSON.stringify({scope:data.scope,features:data.worldBackdrop})]);
}
export async function readGeography(client){
  const references=(await client.query('SELECT metadata FROM geography_sources ORDER BY id')).rows.map(r=>r.metadata);
  const regions=(await client.query('SELECT word_id,kind,code,parent_id,position,continent,center,geometry,source_id FROM geography_regions ORDER BY kind,position')).rows.map(r=>({id:r.word_id,kind:r.kind,code:r.code,parentId:r.parent_id,order:r.position,continent:r.continent,center:r.center,geometry:r.geometry,mapSourceId:r.source_id}));
  const rows=(await client.query('SELECT word_id,svg,metadata FROM geography_symbols ORDER BY word_id')).rows;
  const backdrop=(await client.query("SELECT data FROM geography_backdrops WHERE id='world'")).rows[0]?.data;
  return validateGeography({version:1,scope:backdrop?.scope,references,regions,symbols:Object.fromEntries(rows.map(r=>[r.word_id,r.svg])),assets:rows.map(r=>r.metadata),worldBackdrop:backdrop?.features});
}
const scriptJSON=value=>JSON.stringify(value).replace(/</g,'\\u003c');
export function geographyModule(data){return `// Generated PostgreSQL geography snapshot. Source: data/geography.json.\nexport const geoRegions = ${scriptJSON(data.regions)};\nexport const geoSources = ${scriptJSON(data.references)};\nexport const geoAssets = ${scriptJSON(data.assets)};\nexport const worldBackdrop = ${scriptJSON(data.worldBackdrop)};\nexport const geoScope = ${scriptJSON(data.scope)};\n`;}
export function geoSymbolModule(data){return `// Generated PostgreSQL SVG symbol snapshot. See assets/geography/CREDITS.json.\nexport const geoSymbols = ${scriptJSON(data.symbols)};\n`;}
