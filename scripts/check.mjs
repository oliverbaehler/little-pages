import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const base=new URL('../',import.meta.url);
const directories=['dist','dist/data','scripts','db'];
const files=['server.mjs',...(await Promise.all(directories.map(async dir=>(await readdir(new URL(`${dir}/`,base))).filter(name=>/\.(m?js)$/.test(name)).map(name=>`${dir}/${name}`)))).flat()];
for(const name of files){const result=spawnSync(process.execPath,['--check',fileURLToPath(new URL(name,base))],{encoding:'utf8'});if(result.status){process.stderr.write(result.stderr);process.exit(result.status||1);}}
await import('../dist/views.js');
console.log(`Syntax and module checks passed (${files.length} files).`);
