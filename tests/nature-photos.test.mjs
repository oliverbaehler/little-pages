import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { naturePhotos } from '../dist/data/nature-photos.js';
import { naturePhoto, naturePhotoCredits } from '../dist/nature-photos.js';
import { NATURE_MATCHES, NATURE_PLANTS } from '../dist/nature.js';
import { getWord, label, LANGUAGES } from '../dist/vocabulary.js';
import { t } from '../dist/i18n.js';
import { inlinePhotoAssets } from '../scripts/photo-assets.mjs';
import { esc } from '../dist/ui-utils.js';

test('Every plant and clue has a packaged real photograph with intact bytes and complete attribution',async()=>{
  assert.equal(naturePhotos.length,47);assert.equal(new Set(naturePhotos.map(photo=>photo.id)).size,naturePhotos.length);
  for(const plant of NATURE_PLANTS)assert.ok(naturePhotos.find(p=>p.wordId===plant.wordId&&p.kind===plant.photoKind),plant.wordId);
  for(const pair of NATURE_MATCHES.filter(pair=>pair.type==='leaves'))assert.ok(naturePhotos.find(p=>p.wordId===pair.wordId&&p.kind===pair.clueKind),pair.id);
  for(const photo of naturePhotos){
    assert.match(photo.src,/^assets\/nature\/[a-z0-9-]+\.jpg$/);assert.ok(photo.author&&photo.title&&photo.scientificName&&photo.changes);
    assert.match(photo.sourceUrl,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);assert.match(photo.license,/^(CC (BY|BY-SA)|CC0|Public domain)/);assert.match(photo.licenseUrl,/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//);
    assert.ok(photo.width>=300&&photo.height>=200);assert.ok(getWord(photo.wordId));
    const bytes=await readFile(new URL(`../dist/${photo.src}`,import.meta.url));assert.deepEqual([...bytes.subarray(0,3)],[255,216,255]);
    assert.equal(createHash('sha256').update(bytes).digest('hex'),photo.sha256);
  }
  assert.equal(new Set(naturePhotos.map(photo=>photo.sha256)).size,naturePhotos.length);
});
test('Photo clues keep accessible names outside the image and provide localized credits and explicit drawing fallbacks',()=>{
  for(const lang of Object.keys(LANGUAGES)){
    const tr=key=>t(lang,key),photo=naturePhoto('noun.oak','leaf',tr);
    assert.match(photo,/data-nature-photo="oak-leaf"/);assert.match(photo,/alt=""/);assert.match(photo,/nature-photo-fallback" hidden/);
    const unavailable=naturePhoto('noun.oak','leaf',tr,[]);assert.equal(unavailable.includes('<img'),false);assert.ok(unavailable.includes(tr('naturePhotoUnavailable')));assert.match(unavailable,/<svg /);
    const credits=naturePhotoCredits(tr,id=>label(getWord(id),lang));assert.ok(credits.includes(tr('naturePhotoCredits')));
    for(const entry of naturePhotos){assert.ok(credits.includes(entry.sourceUrl));assert.ok(credits.includes(entry.licenseUrl));assert.ok(credits.includes(esc(entry.author)));assert.ok(credits.includes(esc(entry.title)));}
  }
  const escaped=naturePhotoCredits(key=>t('en',key),()=>'<script>unsafe</script>');assert.equal(escaped.includes('<script>'),false);
});
test('Standalone photo embedding retains every reviewed image byte and credit without adjacent files or remote image requests',async()=>{
  const source=await readFile(new URL('../dist/data/nature-photos.js',import.meta.url),'utf8'),embedded=await inlinePhotoAssets(source);
  assert.equal(embedded.includes('"src": "assets/nature/'),false);
  const images=[...embedded.matchAll(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/g)];assert.equal(images.length,naturePhotos.length);
  assert.deepEqual(images.map(match=>createHash('sha256').update(Buffer.from(match[1],'base64')).digest('hex')),naturePhotos.map(photo=>photo.sha256));
  for(const photo of naturePhotos){assert.ok(embedded.includes(photo.sourceUrl));assert.ok(embedded.includes(photo.licenseUrl));}
});
