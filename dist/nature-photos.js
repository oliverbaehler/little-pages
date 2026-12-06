import { naturePhotos } from './data/nature-photos.js';
import { leafIllustration, treeIllustration } from './nature-art.js';
import { getWord, wordArt } from './vocabulary.js';
import { esc } from './ui-utils.js';

export function naturePhoto(wordId,kind,tr,photos=naturePhotos,clueWordId=''){
  const photo=photos.find(item=>item.wordId===wordId&&item.kind===kind),key=wordId.replace(/^noun\./,'');
  const drawing=(kind==='leaf'?leafIllustration(key):['tree','plant'].includes(kind)?treeIllustration(key):'')||wordArt(getWord(clueWordId||wordId));
  const fallback=`<span class="nature-photo-fallback" ${photo?'hidden':''}>${drawing}<small>${tr('naturePhotoUnavailable')}</small></span>`;
  return `<span class="nature-photo ${kind==='leaf'?'leaf-photo':'tree-photo'}${photo?'':' photo-unavailable'}">${photo?`<img src="${esc(photo.src)}" width="${photo.width}" height="${photo.height}" alt="" decoding="async" data-nature-photo="${photo.id}">`:''}${fallback}</span>`;
}
export function naturePhotoCredits(tr,wordLabel,photos=naturePhotos){
  return `<details class="nature-photo-credits"><summary>${tr('naturePhotoCredits')}</summary><p>${tr('naturePhotoSources')}</p><ul>${photos.map(photo=>`<li><b>${esc(wordLabel(photo.wordId))} · ${tr(`naturePhotoKind${photo.kind}`)}</b><span class="nature-photo-title">${esc(photo.title)}</span><span>${esc(photo.author)} · <a href="${esc(photo.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(photo.license)}</a> · <a href="${esc(photo.sourceUrl)}" target="_blank" rel="noopener noreferrer">${tr('naturePhotoOriginal')}</a></span>${photo.credit&&!/^own work$/i.test(photo.credit)?`<small>${esc(photo.credit)}</small>`:''}</li>`).join('')}</ul></details>`;
}
export function natureChoicePhotos(wordId,clueKind){
  const photos=naturePhotos.filter(photo=>photo.wordId===wordId);
  return {whole:photos.find(photo=>['tree','plant'].includes(photo.kind)),detail:photos.find(photo=>photo.kind===clueKind)||photos.find(photo=>photo.kind==='leaf')||photos.find(photo=>!['tree','plant'].includes(photo.kind))};
}
