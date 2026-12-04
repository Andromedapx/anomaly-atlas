'use strict';
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const {fetchOfficial,fetchPopularity,mergeRecords,pageviewPeriod}=require('./source-lib.cjs');
const ROOT=__dirname,DATA=path.join(ROOT,'runtime-data'),DAY=86400000;
const PORT=Number(process.env.ATLAS_PORT||8773);
const token=crypto.randomBytes(24).toString('hex');
let db,autoEnabled=true,refreshing=false,nextRunAt=null,writeQueue=Promise.resolve();
async function saveFile(name,value){await fs.mkdir(DATA,{recursive:true});const final=path.join(DATA,name),temporary=final+'.tmp';await fs.writeFile(temporary,JSON.stringify(value,null,2));await fs.rename(temporary,final);}
async function persist(){writeQueue=writeQueue.catch(()=>{}).then(async()=>{await saveFile('latest.json',db);const target=path.join(ROOT,'archive-current.js');await fs.writeFile(target+'.tmp','/* Latest saved local archive snapshot. */\nwindow.ATLAS_CURRENT = '+JSON.stringify(db)+';\n');await fs.rename(target+'.tmp',target);});await writeQueue;}
function scheduleTime(){nextRunAt=autoEnabled?new Date(Math.max(Date.now(),Date.parse(db.lastAttemptAt||db.lastSuccessAt||0)+DAY)).toISOString():null;}
function state(){return {...db,serverRunning:true,autoEnabled,nextRunAt,refreshing,token};}
async function refresh(reason='manual'){
  if(refreshing)return {busy:true};refreshing=true;const previous=db;const at=new Date().toISOString(),id=at.replace(/[:.]/g,'-')+'-'+crypto.randomBytes(3).toString('hex');
  const entry={id,at,reason,status:'error',added:0,changed:0,message:''};
  try{
    const official=await fetchOfficial();
    const merged=mergeRecords(db.records,official.records,at);
    let popularity=db.popularity,popularityNote='Pageview period unchanged; saved metrics retained.';
    if(!popularity||popularity.period.end!==pageviewPeriod().end){try{popularity=await fetchPopularity();popularityNote='Pageview metrics updated.';}catch(e){popularityNote='Pageview metrics preserved: '+e.message;}}
    const changed=official.hash!==db.sourceHash;
    const newDb={...db,records:merged.records,popularity,lastSuccessAt:at,lastAttemptAt:at,indexUrl:official.indexUrl,sourceHash:official.hash};
    Object.assign(entry,{status:'success',recordCount:merged.records.length,currentSourceCount:official.records.length,added:merged.added,changed:merged.changed,retained:merged.retained,message:`Official index checked. ${merged.added} new; ${merged.changed} changed; ${merged.retained} retained from earlier snapshots. ${popularityNote}`});
    if(changed){await saveFile('snapshot-'+id+'.json',{...newDb,history:undefined});entry.snapshot='snapshot-'+id+'.json';await fs.writeFile(path.join(DATA,'source-'+id+'.csv'),official.csv);}
    newDb.history=[entry,...db.history];db=newDb;await persist();
  }catch(e){entry.status='error';entry.message='Update failed; saved archive preserved. '+e.message;db={...previous,lastAttemptAt:at,history:[entry,...previous.history]};await persist();}
  finally{refreshing=false;scheduleTime();}
  console.log(`[${at}] ${entry.status}: ${entry.message}`);return entry;
}
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value));}
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>2048)throw new Error('Request too large');}return data?JSON.parse(data):{};}
function allowedRequest(req){const host=req.headers.host;return host===`127.0.0.1:${PORT}`||host===`localhost:${PORT}`;}
async function main(){
  const seed=JSON.parse(await fs.readFile(path.join(ROOT,'archive-seed.json'),'utf8'));
  try{db=JSON.parse(await fs.readFile(path.join(DATA,'latest.json'),'utf8'));if(!Array.isArray(db.records)||!Array.isArray(db.history))throw new Error('Invalid saved archive');}catch(e){if(e.code!=='ENOENT')throw new Error('Saved archive could not be read; refusing to replace it. '+e.message);db=seed;}
  try{autoEnabled=JSON.parse(await fs.readFile(path.join(DATA,'settings.json'),'utf8')).autoEnabled!==false;}catch(e){if(e.code!=='ENOENT')throw e;}
  scheduleTime();
  const server=http.createServer(async(req,res)=>{
    try{
      if(!allowedRequest(req))return json(res,403,{error:'Local access only'});
      const url=new URL(req.url,'http://127.0.0.1:'+PORT);
      if(req.method==='POST'){
        const origin=req.headers.origin;
        if(req.headers['x-atlas-token']!==token||origin&&!['http://127.0.0.1:'+PORT,'http://localhost:'+PORT].includes(origin))return json(res,403,{error:'Open Atlas locally before updating'});
        if(url.pathname==='/api/refresh'){const result=await refresh('manual');return json(res,200,{result,state:state()});}
        if(url.pathname==='/api/settings'){const value=await body(req);if(typeof value.autoEnabled!=='boolean')return json(res,400,{error:'Expected autoEnabled'});autoEnabled=value.autoEnabled;await saveFile('settings.json',{autoEnabled});scheduleTime();return json(res,200,state());}
        return json(res,404,{error:'Not found'});
      }
      if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
      if(url.pathname==='/api/state')return json(res,200,state());
      if(url.pathname==='/api/export'){res.setHeader('Content-Disposition','attachment; filename="anomaly-atlas-archive.json"');return json(res,200,{...db,exportedAt:new Date().toISOString()});}
      if(url.pathname.startsWith('/api/snapshot/')){const name=url.pathname.slice('/api/snapshot/'.length);if(!/^snapshot-[A-Za-z0-9-]+\.json$/.test(name))return json(res,400,{error:'Invalid snapshot'});res.setHeader('Content-Disposition','attachment; filename="'+name+'"');res.writeHead(200,{'Content-Type':'application/json'});return res.end(await fs.readFile(path.join(DATA,name)));}
      const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
      const target=path.resolve(ROOT,'.'+relative);
      if(!target.startsWith(ROOT+path.sep)||relative.includes('runtime-data')||relative.endsWith('.cjs')||relative.endsWith('.cmd'))return json(res,403,{error:'Not available'});
      const ext=path.extname(target);const content=await fs.readFile(target);
      res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.md':'text/plain; charset=utf-8'})[ext]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(req.method==='HEAD'?undefined:content);
    }catch(e){if(!res.headersSent)json(res,e.code==='ENOENT'?404:500,{error:e.code==='ENOENT'?'Not found':e.message});else res.end();}
  });
  server.listen(PORT,'127.0.0.1',()=>{console.log(`Anomaly Atlas v0.6: http://127.0.0.1:${PORT}`);console.log('Archive updates: '+(autoEnabled?'every 24 hours while this window stays open':'manual only'));console.log('All saved data stays inside: '+DATA);});
  setInterval(()=>{if(autoEnabled&&!refreshing&&Date.now()>=Date.parse(nextRunAt))refresh('daily').catch(console.error);},30000).unref();
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
