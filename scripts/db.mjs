import { readFile, writeFile, readdir, rename } from 'node:fs/promises';
import { databasePool, migrate } from '../db/database.mjs';
import { importBatch, readCatalog, catalogModule } from '../db/catalog.mjs';
import { seedContent } from '../db/content.mjs';
import { importPhraseLinkBatch, readPhraseLinks, phraseLinkModule } from '../db/phrase-links.mjs';
import { readTimeLearning, timeLearningModule } from '../db/time-learning.mjs';
import { readGeography, geographyModule, geoSymbolModule } from '../db/geography.mjs';

const [command='status',...args]=process.argv.slice(2),pool=databasePool();
async function importFiles(){const files=args.filter(arg=>!arg.startsWith('--'));const paths=files.length?files:(await readdir(new URL('../data/imports/',import.meta.url))).filter(file=>file.endsWith('.json')).sort().map(file=>new URL(`../data/imports/${file}`,import.meta.url));for(const path of paths){const batch=JSON.parse(await readFile(path,'utf8'));console.log(JSON.stringify(await importBatch(pool,batch,{allowUpdates:args.includes('--allow-updates')})));}}
async function importPhrases(){const files=args.filter(arg=>!arg.startsWith('--'));const paths=files.length?files:(await readdir(new URL('../data/phrase-links/',import.meta.url))).filter(file=>file.endsWith('.json')).sort().map(file=>new URL(`../data/phrase-links/${file}`,import.meta.url));for(const path of paths)console.log(JSON.stringify(await importPhraseLinkBatch(pool,JSON.parse(await readFile(path,'utf8')),{allowUpdates:args.includes('--allow-updates')})));}
async function snapshot(){const words=await readCatalog(pool);if(!words.length)throw new Error('Cannot export an empty catalog');const temporary=new URL(`../dist/data/.lexicon-${process.pid}.tmp`,import.meta.url);await writeFile(temporary,catalogModule(words));await rename(temporary,new URL('../dist/data/lexicon.js',import.meta.url));const links=await readPhraseLinks(pool),phraseTemporary=new URL(`../dist/data/.phrase-links-${process.pid}.tmp`,import.meta.url);await writeFile(phraseTemporary,phraseLinkModule(links));await rename(phraseTemporary,new URL('../dist/data/phrase-links.js',import.meta.url));const time=await readTimeLearning(pool),timeTemporary=new URL(`../dist/data/.time-learning-${process.pid}.tmp`,import.meta.url);await writeFile(timeTemporary,timeLearningModule(time));await rename(timeTemporary,new URL('../dist/data/time-learning.js',import.meta.url));const geography=await readGeography(pool);for(const [name,code]of [['geography',geographyModule(geography)],['geo-symbols',geoSymbolModule(geography)]]){const temporary=new URL(`../dist/data/.${name}-${process.pid}.tmp`,import.meta.url);await writeFile(temporary,code);await rename(temporary,new URL(`../dist/data/${name}.js`,import.meta.url));}console.log(JSON.stringify({clockReadings:time.clockReadings.length,snapshot:words.length,translations:words.length*5,annotatedPhrases:Object.keys(links).length}));}
try{
  if(['migrate','setup'].includes(command))console.log(JSON.stringify({migrations:await migrate(pool)}));
  if(['import','setup'].includes(command))await importFiles();
  if(['phrases','setup'].includes(command))await importPhrases();
  if(['seed-content','setup'].includes(command))await seedContent(pool);
  if(['snapshot','setup'].includes(command)&&!args.includes('--no-snapshot'))await snapshot();
  if(command==='status'){const {rows}=await pool.query('SELECT (SELECT count(*)::int FROM concepts) AS concepts,(SELECT count(*)::int FROM concept_translations) AS translations,(SELECT count(*)::int FROM vocabulary_imports) AS imports,(SELECT count(*)::int FROM workspaces) AS workspaces,(SELECT count(DISTINCT phrase_id)::int FROM phrase_annotations) AS annotated_phrases,(SELECT count(*)::int FROM phrase_token_words) AS word_references');console.log(JSON.stringify(rows[0]));}
  if(!['migrate','import','phrases','seed-content','snapshot','setup','status'].includes(command))throw new Error('Use migrate, import [batch.json], phrases [links.json], seed-content, snapshot, setup, or status');
}catch(error){console.error(error.message);process.exitCode=1;}finally{await pool.end();}
