import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {geoRegions,geoSources,geoAssets,worldBackdrop,geoScope} from '../dist/data/geography.js';
import {geoSymbols} from '../dist/data/geo-symbols.js';
import {validateGeography,geographyModule,geoSymbolModule} from '../db/geography.mjs';
import {GEO_CONTINENTS,geographyRegions,geographyQuestion,getRegion,containsPlanarPoint,swissMapMarkup,globeMarkup,globeView,globeGeometry,normalizeGlobeZoom} from '../dist/geography.js';
import {geoArea} from '../dist/geo-projection.js';
import {getWord,label,LANGUAGES,wordArt,searchWords} from '../dist/vocabulary.js';
import {practiceDefaults,freePracticePage} from '../dist/activities.js';
import {renderPractice} from '../dist/views.js';
import {makeBook,makePage,makeBlock,exportBackup,importBackup} from '../dist/model.js';
import {pageMarkup} from '../dist/page-renderer.js';
import {t} from '../dist/i18n.js';
import {esc} from '../dist/ui-utils.js';

const source=JSON.parse(await readFile(new URL('../data/geography.json',import.meta.url),'utf8'));
test('The complete 26-canton/195-country source matches database snapshots, local vector bytes, and source licenses',async()=>{
  validateGeography(source);assert.deepEqual(geoRegions,source.regions);assert.deepEqual(worldBackdrop,source.worldBackdrop);assert.equal(geoScope,source.scope);
  assert.deepEqual(geoSymbols,source.symbols);assert.deepEqual(geoAssets.slice().sort((a,b)=>a.id.localeCompare(b.id)),source.assets.slice().sort((a,b)=>a.id.localeCompare(b.id)));assert.deepEqual(geoSources.slice().sort((a,b)=>a.id.localeCompare(b.id)),source.references.slice().sort((a,b)=>a.id.localeCompare(b.id)));
  assert.equal(geographyRegions('cantons').length,26);assert.equal(geographyRegions('countries').length,195);
  assert.equal(new Set(geoRegions.map(region=>region.id)).size,221);
  for(const asset of geoAssets){const bytes=await readFile(new URL('../dist/'+asset.path,import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);assert.equal(bytes.toString(),geoSymbols['noun.'+asset.id]);assert.ok(asset.author&&asset.license&&asset.sourceUrl&&asset.licenseUrl);}
  for(const region of geoRegions)for(const lang of Object.keys(LANGUAGES)){assert.ok(label(getWord(region.id),lang));assert.ok(searchWords({query:label(getWord(region.id),lang),lang}).some(word=>word.id===region.id));}
  assert.equal(getWord('noun.canton-ar').translations.de,'Appenzell Ausserrhoden');assert.equal(getWord('noun.country-ps').translations.en,'Palestine');assert.ok(getRegion('noun.country-va'));assert.ok(getRegion('noun.country-ss'));
});
test('Unsafe symbols, incomplete scope, invalid coordinates, and corrupt asset hashes are rejected before seeding',()=>{
  const hostile=structuredClone(source);hostile.references[0].name='</script><script>alert(1)</script>';assert.equal(geographyModule(hostile).includes('</script>'),false);assert.equal(geoSymbolModule({symbols:{test:'</script>'}}).includes('</script>'),false);
  for(const change of [data=>data.regions.pop(),data=>data.regions[0].center[0]=NaN,data=>data.regions[0].parentId='noun.country-it',data=>data.regions[0].geometry.coordinates=[],data=>data.symbols['noun.country-ch']='<svg><script>alert(1)</script></svg>',data=>data.assets[0].sha256='0'.repeat(64)]){const data=structuredClone(source);change(data);assert.throws(()=>validateGeography(data));}
});
test('Every canton/country cycles before repeating with unique concept-based choices in every language and continent filter',()=>{
  for(const type of ['cantons','countries'])for(const continent of type==='cantons'?['all']:GEO_CONTINENTS){
    const pool=geographyRegions(type,continent),seen=new Set();assert.ok(pool.length>=3);
    for(let index=0;index<pool.length;index++){
      const q=geographyQuestion(type,{index,seed:23,geoContinent:continent});seen.add(q.answer);assert.equal(q.total,pool.length);assert.equal(q.position,index+1);assert.ok(pool.some(region=>region.id===q.answer));assert.equal(new Set(q.options.map(word=>word.id)).size,3);assert.ok(q.options.some(word=>word.id===q.answer));
      for(const lang of Object.keys(LANGUAGES)){const local=geographyQuestion(type,{lang,index,seed:23,geoContinent:continent});assert.equal(local.answer,q.answer);assert.equal(new Set(local.options.map(word=>label(word,lang))).size,3);}
    }
    assert.equal(seen.size,pool.length);assert.equal(geographyQuestion(type,{index:pool.length,seed:23,geoContinent:continent}).answer,geographyQuestion(type,{index:0,seed:23,geoContinent:continent}).answer);
  }
  assert.equal(geographyQuestion('countries',{geoContinent:'invalid'}).total,195);assert.throws(()=>geographyQuestion('invalid'));assert.throws(()=>geographyQuestion('cantons',{lang:'constructor'}));
});
test('Switzerland stays complete, all canton markers lie within their own shapes, and globe rotation clips distant markers',()=>{
  const honduras=getRegion('noun.country-hn').geometry;assert.ok(geoArea(honduras)>Math.PI*2);assert.ok(geoArea(globeGeometry(honduras))<.1);
  for(const feature of worldBackdrop)assert.ok(geoArea(globeGeometry(feature.geometry))<Math.PI*2,feature.id);
  for(const region of geographyRegions('cantons')){assert.ok(containsPlanarPoint(region.geometry,region.center),region.id);const svg=swissMapMarkup(region.id,{description:'Swiss map <test>'});assert.equal((svg.match(/data-geo-region=/g)||[]).length,26);assert.match(svg,/Swiss map &lt;test&gt;/);assert.match(svg,/<circle /);assert.equal(/NaN|Infinity/.test(svg),false);}
  for(const code of ['ch','va','ki','fj','nz','us','ru','cl','mv','sc','ps']){const region=getRegion('noun.country-'+code),svg=globeMarkup(region.id,{description:'Globe "test"'});assert.ok(globeView(region).markerVisible);assert.match(svg,/class="globe-target" cx="200.00" cy="200.00"/);assert.match(svg,/Globe &quot;test&quot;/);assert.equal(/NaN|Infinity|<script/.test(svg),false);const away=globeMarkup(region.id,{lonOffset:180,latOffset:-2*region.center[1]});assert.equal(globeView(region,180,-2*region.center[1]).markerVisible,false);assert.equal(away.includes('class="globe-target"'),false);}
  assert.equal(globeMarkup('noun.canton-zh'),'');assert.equal(globeMarkup('__proto__'),'');assert.match(geoSources.find(source=>source.id==='swisstopo').url,/20260101/);
});
test('Geography vectors support coloring and multilingual book backup/print cards without network fallbacks',()=>{
  const book=makeBook('Our little world');book.pages=[];
  for(let i=0;i<geoRegions.length;i+=12){const page=makePage('A',{blank:true}),block=makeBlock('translate',page);block.wordIds=geoRegions.slice(i,i+12).map(region=>region.id);page.blocks=[block];page.imageStyle='outline';book.pages.push(page);}
  assert.deepEqual(importBackup(JSON.parse(JSON.stringify(exportBackup(book))))[0],book);
  for(const region of geoRegions){const svg=wordArt(getWord(region.id)),outline=wordArt(getWord(region.id),{style:'outline'});assert.match(svg,/^<svg/);assert.match(outline,/class="outline-art"/);assert.equal(/data-outline-fallback|<script|<image|foreignObject|(?:href|url)\s*[=(]\s*["']?https?:/.test(svg+outline),false,region.id);assert.equal(/#[a-f\d]{6}\b/i.test(outline),false,region.id);}
  const html=book.pages.map(page=>pageMarkup(page,book)).join('');for(const region of geoRegions)for(const name of Object.values(getWord(region.id).translations))assert.ok(html.includes(esc(name)),region.id);assert.equal(html.includes('data-action='),false);
});
test('Globe zoom enlarges map geometry inside a fixed viewport, keeps markers readable, and clips offscreen locations',()=>{
  const region=getRegion('noun.country-ch'),first=globeMarkup(region.id),coordinates=svg=>svg.match(/data-geo-target="[^"]+" d="M(-?[\d.]+),(-?[\d.]+)/).slice(1).map(Number),base=coordinates(first);
  for(const zoom of [2,4,8]){
    const svg=globeMarkup(region.id,{zoom}),point=coordinates(svg);assert.match(svg,/viewBox="0 0 400 400"/);assert.match(svg,/class="globe-target" cx="200.00" cy="200.00" r="4.5"/);
    for(let axis=0;axis<2;axis++)assert.ok(Math.abs(point[axis]-(200+(base[axis]-200)*zoom))<.06);
    assert.equal(globeView(region,0,0,zoom).zoom,zoom);
  }
  assert.equal(globeView(region,30,0,1).markerVisible,true);assert.equal(globeView(region,30,0,8).markerVisible,false);assert.equal(globeMarkup(region.id,{lonOffset:30,zoom:8}).includes('class="globe-target"'),false);
  for(const value of [undefined,NaN,Infinity,-3,0])assert.equal(normalizeGlobeZoom(value),1);assert.equal(normalizeGlobeZoom(99),8);assert.equal(normalizeGlobeZoom(2),2);
  assert.equal(/NaN|Infinity/.test(globeMarkup(region.id,{zoom:Infinity})),false);
});
test('Both games render in all UI/learning language pairs with map, clue, credits, three answers, and linked discoveries',()=>{
  for(const uiLocale of Object.keys(LANGUAGES))for(const lang of Object.keys(LANGUAGES))for(const type of ['cantons','countries']){
    const page=freePracticePage(lang),store={state:{uiLocale},page,book:{customWords:[]}},practice={...practiceDefaults(page),type,independent:true},q=geographyQuestion(type,{...practice,seed:3}),before=renderPractice(store,practice,q);
    assert.ok(before.includes(t(lang,type==='cantons'?'geoCantonPrompt':'geoCountryPrompt')));assert.equal((before.match(/data-action="answer-practice"/g)||[]).length,3);assert.match(before,/data-geo-symbol=/);assert.match(before,/geo-map-panel/);assert.equal(before.includes('geo-discovery'),false);assert.ok(before.includes(type==='cantons'?'© swisstopo':'Natural Earth'));
    if(type==='countries'){assert.match(before,/data-practice-property="geoContinent"/);assert.equal((before.match(/data-action="geo-rotate"/g)||[]).length,5);assert.equal((before.match(/data-action="geo-zoom"/g)||[]).length,3);assert.ok(before.includes(`aria-label="${t(lang,'zoomIn')}"`));assert.ok(before.includes(t(lang,'geoZoomReset')));assert.match(before,/>100%<\/output>/);}
    const solved=renderPractice(store,{...practice,solved:true,feedback:'correct'},q);assert.match(solved,/geo-discovery/);assert.match(solved,/aria-live="polite"/);assert.match(solved,/data-action="geo-word"/);for(const name of Object.values(q.word.translations))assert.ok(solved.includes(esc(name)));
  }
});
