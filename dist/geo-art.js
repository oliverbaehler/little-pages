import {geoSymbols} from './data/geo-symbols.js';
export function geoIllustration(id){return Object.hasOwn(geoSymbols,id)?geoSymbols[id]:'';}
