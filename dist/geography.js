import {geoRegions,worldBackdrop} from './data/geography.js';
import {geoOrthographic,geoPath,geoGraticule10,geoDistance,geoArea} from './geo-projection.js';
import {getWord,label,LANGUAGES} from './vocabulary.js';
import {shuffled} from './grammar.js';
import {esc} from './ui-utils.js';

export const GEO_ACTIVITIES=['cantons','countries'];
export const GEO_CONTINENTS=['all','Europe','Africa','Asia','North America','South America','Oceania'];
export const GLOBE_ZOOM_MIN=1;
export const GLOBE_ZOOM_MAX=8;
export function normalizeGlobeZoom(value){return Number.isFinite(value)?Math.max(GLOBE_ZOOM_MIN,Math.min(GLOBE_ZOOM_MAX,value)):GLOBE_ZOOM_MIN;}
const byId=new Map(geoRegions.map(region=>[region.id,region]));
const cantons=geoRegions.filter(region=>region.kind==='canton');
const countries=geoRegions.filter(region=>region.kind==='country');
export function getRegion(id){return byId.get(id)||null;}
export function geographyRegions(type,continent='all'){return type==='cantons'?cantons:type==='countries'?countries.filter(region=>continent==='all'||!GEO_CONTINENTS.includes(continent)||region.continent===continent):[];}
export function geographyQuestion(type,{lang='en',index=0,seed=1,geoContinent='all'}={}){
  if(!GEO_ACTIVITIES.includes(type)||!Object.hasOwn(LANGUAGES,lang))throw new Error('invalidFile');
  index=Number.isSafeInteger(index)&&index>=0?index:0;seed=Number.isSafeInteger(seed)&&seed>=0?seed:1;
  const pool=geographyRegions(type,geoContinent),region=shuffled(pool,seed)[index%pool.length],word=getWord(region.id),used=new Set([label(word,lang)]);
  const others=shuffled(pool.filter(other=>other.id!==region.id),seed+index+17).filter(other=>{const name=label(getWord(other.id),lang);if(used.has(name))return false;used.add(name);return true;}).slice(0,2);
  return {type,lang,region,word,answer:word.id,options:shuffled([word,...others.map(other=>getWord(other.id))],seed+index+7),total:pool.length,position:index%pool.length+1};
}
const polygons=geometry=>geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
export function containsPlanarPoint(geometry,point){
  const inside=ring=>{let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};
  return polygons(geometry).some(polygon=>inside(polygon[0])&&!polygon.slice(1).some(inside));
}
const allSwissPoints=cantons.flatMap(region=>polygons(region.geometry).flat(2));
const swissBounds=[Math.min(...allSwissPoints.map(p=>p[0])),Math.min(...allSwissPoints.map(p=>p[1])),Math.max(...allSwissPoints.map(p=>p[0])),Math.max(...allSwissPoints.map(p=>p[1]))];
const swissScale=Math.min(600/(swissBounds[2]-swissBounds[0]),400/(swissBounds[3]-swissBounds[1]));
export function swissPoint(point){return [20+(point[0]-swissBounds[0])*swissScale,420-(point[1]-swissBounds[1])*swissScale];}
const swissPaths=new Map(cantons.map(region=>[region.id,polygons(region.geometry).map(polygon=>polygon.map(ring=>ring.map((point,i)=>{const p=swissPoint(point);return `${i?'L':'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`;}).join('')+'Z').join('')).join('')]));
export function swissMapMarkup(targetId,{description=''}={}){
  const region=getRegion(targetId),point=region?.kind==='canton'?swissPoint(region.center):null;
  return `<svg class="swiss-learning-map" viewBox="0 0 640 440" xmlns="http://www.w3.org/2000/svg" ${description?`role="img" aria-label="${esc(description)}"`:'aria-hidden="true"'}><g stroke="#fff" stroke-width="1.4" stroke-linejoin="round" fill-rule="evenodd">${cantons.map(canton=>`<path d="${swissPaths.get(canton.id)}" data-geo-region="${canton.id}" fill="${canton.id===targetId?'#aa8fbd':'#dfe7d8'}" ${canton.id===targetId?'stroke="#785e91" stroke-width="2.2"':''}/>`).join('')}</g>${point?`<circle cx="${point[0].toFixed(2)}" cy="${point[1].toFixed(2)}" r="6" fill="#6d527f" stroke="white" stroke-width="2.3"/>`:''}</svg>`;
}
// D3's spherical rings use clockwise exteriors. Normalize each polygon rather
// than letting one reversed island paint the entire visible hemisphere.
const sphereCache=new WeakMap();
export function globeGeometry(geometry){
  if(sphereCache.has(geometry))return sphereCache.get(geometry);
  const normalize=rings=>rings.map((ring,index)=>{const area=geoArea({type:'Polygon',coordinates:[ring]}),reverse=index?area<Math.PI*2:area>Math.PI*2;return reverse?ring.slice().reverse():ring;});
  const result={type:geometry.type,coordinates:geometry.type==='Polygon'?normalize(geometry.coordinates):geometry.coordinates.map(normalize)};sphereCache.set(geometry,result);return result;
}
const backdrop={type:'FeatureCollection',features:worldBackdrop.map(feature=>({type:'Feature',geometry:globeGeometry(feature.geometry)}))};
const graticule=geoGraticule10();
function globeCamera(region,lonOffset=0,latOffset=0,zoom=1){
  const finite=value=>Number.isFinite(value)?value:0;
  const lon=((region.center[0]+finite(lonOffset)+540)%360)-180,lat=Math.max(-85,Math.min(85,region.center[1]+finite(latOffset)));
  zoom=normalizeGlobeZoom(zoom);
  const projection=geoOrthographic().translate([200,200]).scale(185*zoom).rotate([-lon,-lat]).precision(.4);
  return {center:[lon,lat],zoom,projection,point:projection(region.center)};
}
export function globeView(region,lonOffset=0,latOffset=0,zoom=1){
  const camera=globeCamera(region,lonOffset,latOffset,zoom),[x,y]=camera.point;
  return {center:camera.center,zoom:camera.zoom,markerVisible:geoDistance(camera.center,region.center)<Math.PI/2&&x>=0&&x<=400&&y>=0&&y<=400};
}
export function globeMarkup(targetId,{description='',lonOffset=0,latOffset=0,zoom=1}={}){
  const region=getRegion(targetId);if(region?.kind!=='country')return '';
  const view=globeView(region,lonOffset,latOffset,zoom),{projection,point}=globeCamera(region,lonOffset,latOffset,zoom),path=geoPath(projection).digits(2);
  return `<svg class="learning-globe" viewBox="0 0 400 400" data-globe-zoom="${view.zoom}" xmlns="http://www.w3.org/2000/svg" ${description?`role="img" aria-label="${esc(description)}"`:'aria-hidden="true"'}><circle cx="200" cy="200" r="${185*view.zoom}" fill="#edf5f8" stroke="#cfdee4" stroke-width="2"/><path d="${path(graticule)}" fill="none" stroke="#cddde3" stroke-width=".6"/><path d="${path(backdrop)}" fill="#d8e4cf" stroke="#f8fbf5" stroke-width=".55" stroke-linejoin="round"/><path data-geo-target="${region.id}" d="${path({type:'Feature',geometry:globeGeometry(region.geometry)})||''}" fill="#aa8fbd" stroke="#745887" stroke-width="1.2" stroke-linejoin="round"/>${view.markerVisible?`<circle class="globe-target-ring" cx="${point[0].toFixed(2)}" cy="${point[1].toFixed(2)}" r="8" fill="none" stroke="white" stroke-width="3"/><circle class="globe-target" cx="${point[0].toFixed(2)}" cy="${point[1].toFixed(2)}" r="4.5" fill="#715184" stroke="white" stroke-width="1"/>`:''}</svg>`;
}
