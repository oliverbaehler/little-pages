import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { readCatalog, catalogModule, digest } from './catalog.mjs';
import { credentials, createWorkspace, readWorkspace, updateWorkspace } from './workspaces.mjs';
import { readPhraseLinks, phraseLinkModule } from './phrase-links.mjs';
import { readTimeLearning, timeLearningModule } from './time-learning.mjs';
import { readGeography, geographyModule, geoSymbolModule } from './geography.mjs';

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.md':'text/plain','.json':'application/json'};
function send(res,status,body,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(body));}
async function jsonBody(req,maxBytes=15*1024*1024){
  if(!req.headers['content-type']?.startsWith('application/json'))throw Object.assign(new Error('Use application/json'),{status:415});
  let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>maxBytes)throw Object.assign(new Error('Workspace is too large'),{status:413});chunks.push(chunk);}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw Object.assign(new Error('Invalid JSON'),{status:400});}
}
export function requestHandler({pool=null,root=resolve('dist'),publicOrigin=process.env.PUBLIC_ORIGIN||'',secureCookie=process.env.COOKIE_SECURE==='true'}={}){
  return async(req,res)=>{
    try{
      const url=new URL(req.url,'http://localhost'),path=url.pathname;
      if(process.env.REQUEST_LOG==='1')res.once('finish',()=>console.log(JSON.stringify({event:'http',method:req.method,path,status:res.statusCode})));
      if(path==='/healthz'){send(res,200,{status:'ok'});return;}
      if(path==='/readyz'){
        if(pool){await pool.query('SELECT 1 FROM schema_migrations LIMIT 1');const check=await pool.query("SELECT id FROM concepts WHERE id='noun.apple'");if(!check.rowCount)throw new Error('Catalog is not initialized');}
        send(res,200,{status:'ready',storage:pool?'postgresql':'browser'});return;
      }
      if(path.startsWith('/api/')){
        if(!pool){send(res,503,{error:'PostgreSQL is not configured'});return;}
        if(!['GET','HEAD'].includes(req.method)){const origin=req.headers.origin,expected=publicOrigin||`${secureCookie?'https':'http'}://${req.headers.host}`;if(origin&&origin!==expected){send(res,403,{error:'Origin is not allowed'});return;}}
        if(path==='/api/catalog'&&req.method==='GET'){const concepts=await readCatalog(pool);send(res,200,{version:1,revision:digest(concepts),concepts});return;}
        if(path==='/api/phrase-links'&&req.method==='GET'){const phrases=await readPhraseLinks(pool);send(res,200,{version:1,revision:digest(phrases),phrases});return;}
        if(path==='/api/geography'&&req.method==='GET'){const geography=await readGeography(pool);send(res,200,{revision:digest(geography),...geography});return;}
        if(path==='/api/time-learning'&&req.method==='GET'){const data=await readTimeLearning(pool);send(res,200,{version:1,revision:digest(data),...data});return;}
        if(path==='/api/workspace'&&req.method==='GET'){const body=await readWorkspace(pool,credentials(req.headers.cookie));send(res,200,body,{ETag:`"${body.revision}"`});return;}
        if(path==='/api/workspace'&&req.method==='POST'){
          if(req.headers.cookie?.includes('little_pages_workspace=')){send(res,409,{error:'A workspace session already exists'});return;}
          const created=await createWorkspace(pool,await jsonBody(req),{secure:secureCookie});send(res,201,created.body,{'Set-Cookie':created.cookie,ETag:`"${created.body.revision}"`});return;
        }
        if(path==='/api/workspace'&&req.method==='PUT'){
          const auth=credentials(req.headers.cookie),expectedWorkspace=req.headers['x-workspace-id'];
          if(!auth){send(res,401,{error:'Workspace session required'});return;}
          if(!expectedWorkspace){send(res,428,{error:'A workspace identity is required'});return;}
          if(expectedWorkspace!==auth.id){send(res,409,{error:'Workspace session changed; saved data was not overwritten'});return;}
          const revision=Number((req.headers['if-match']||'').replaceAll('"',''));const body=await updateWorkspace(pool,auth,revision,await jsonBody(req));send(res,200,body,{ETag:`"${body.revision}"`});return;
        }
        send(res,404,{error:'API route not found'});return;
      }
      if(!['GET','HEAD'].includes(req.method)){send(res,405,{error:'Method not allowed'});return;}
      if(pool&&path==='/data/lexicon.js'){let code;try{code=catalogModule(await readCatalog(pool));}catch{code=await readFile(resolve(root,'data/lexicon.js'),'utf8');}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':code);return;}
      if(pool&&path==='/data/phrase-links.js'){let code;try{code=phraseLinkModule(await readPhraseLinks(pool));}catch{code=await readFile(resolve(root,'data/phrase-links.js'),'utf8');}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':code);return;}
      if(pool&&path==='/data/time-learning.js'){let code;try{code=timeLearningModule(await readTimeLearning(pool));}catch{code=await readFile(resolve(root,'data/time-learning.js'),'utf8');}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':code);return;}
      if(pool&&['/data/geography.js','/data/geo-symbols.js'].includes(path)){let code;try{const data=await readGeography(pool);code=path.endsWith('/geography.js')?geographyModule(data):geoSymbolModule(data);}catch{code=await readFile(resolve(root,path.slice(1)),'utf8');}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':code);return;}
      const relative=decodeURIComponent(path)==='/'?'/index.html':decodeURIComponent(path),file=resolve(root,`.${relative}`);
      if(!file.startsWith(root+sep)){send(res,403,{error:'Forbidden'});return;}
      let data=await readFile(file);
      if(pool&&relative==='/index.html')data=Buffer.from(data.toString().replace('src="app.js"','src="bootstrap.js"'));
      res.writeHead(200,{'Content-Type':`${types[extname(file)]||'application/octet-stream'}; charset=utf-8`,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?'':data);
    }catch(error){send(res,error.status|| (error.code==='ENOENT'?404:503),{error:error.status?error.message:error.code==='ENOENT'?'Not found':'Service unavailable; stored data was not changed'});}
  };
}
