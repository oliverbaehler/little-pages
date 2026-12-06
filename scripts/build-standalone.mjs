import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { inlinePhotoAssets } from './photo-assets.mjs';
import { makeToddlerAlphabetBook } from '../dist/book-templates.js';
import { exportBackup } from '../dist/model.js';
const base=new URL('../',import.meta.url);
const [html,css,learningCss,favicon]=await Promise.all(['dist/index.html','dist/styles.css','dist/learning.css','dist/assets/favicon.svg'].map(p=>readFile(new URL(p,base),'utf8')));
const seen=new Set(),parts=[];
async function bundle(relative){
  if(seen.has(relative))return;
  seen.add(relative);
  let code=await readFile(new URL(`dist/${relative}`,base),'utf8');
  const imports=[...code.matchAll(/^import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?\s*$/gm)];
  for(const match of imports){
    const dependency=path.posix.normalize(path.posix.join(path.posix.dirname(relative),match[2]));
    await bundle(dependency);
    const names=match[1].trim().replace(/\s+as\s+/g,':');
    code=code.replace(match[0],()=>`const {${names}}=__modules[${JSON.stringify(dependency)}];`);
  }
  code=await inlinePhotoAssets(code);
  const names=[...code.matchAll(/^export\s+(?:async\s+)?(?:const|let|function|class)\s+(\w+)/gm)].map(m=>m[1]);
  code=code.replace(/^export\s+/gm,'');
  parts.push(`__modules[${JSON.stringify(relative)}]=(()=>{\n${code}\nreturn {${names.join(',')}};\n})();`);
}
await bundle('app.js');
const script=`const __modules=Object.create(null);\n${parts.join('\n')}`;
const result=html.replace('<link rel="stylesheet" href="styles.css">',()=>`<style>${css}</style>`)
  .replace('<link rel="stylesheet" href="learning.css">',()=>`<style>${learningCss}</style>`)
  .replace('<script type="module" src="app.js"></script>',()=>`<script type="module">${script}</script>`)
  .replace('href="assets/favicon.svg"',()=>`href="data:image/svg+xml,${encodeURIComponent(favicon)}"`);
await mkdir(new URL('outputs/',base),{recursive:true});
const destination=new URL('outputs/little-pages.html',base);
await writeFile(destination,result);
for(const lang of ['en','de','it','fr','es'])await writeFile(new URL(`outputs/toddler-alphabet-${lang}.json`,base),JSON.stringify(exportBackup(makeToddlerAlphabetBook(undefined,lang)),null,2)+'\n');
console.log(`Standalone app ready: ${fileURLToPath(destination)}`);
