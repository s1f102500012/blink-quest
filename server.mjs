import {createServer} from 'node:http';
import {fork} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
const port=Number(process.env.PORT||47631),host='127.0.0.1:'+port;
const token=randomBytes(24).toString('hex');
function readKey(){
 try{return process.env.SMARTSPECTRA_API_KEY?.trim()||readFileSync(join(homedir(),'.config','blink-quest','presage.key'),'utf8').trim()}catch{return ''}
}
let running=null;
const server=createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
 const stop=(status,msg)=>{res.writeHead(status,{'Content-Type':'text/plain'});res.end(msg)};
 if(req.headers.host!==host)return stop(403,'Local access only');
 if(req.method==='POST'&&req.url==='/camera'){
  if(req.headers.origin!=='http://'+host||req.headers['x-blink-consent']!==token)return stop(403,'Consent required');
  if(running)return stop(409,'A session is already running');
  const key=readKey();if(!key)return stop(412,'Set a SmartSpectra API key first');
  res.writeHead(200,{'Content-Type':'application/x-ndjson'});res.flushHeaders();
  const worker=fork(new URL('camera.mjs',import.meta.url),[],{env:{PATH:process.env.PATH,HOME:homedir(),SMARTSPECTRA_API_KEY:key},stdio:['ignore','ignore','ignore','ipc']});
  const send=msg=>{if(!res.destroyed&&!res.writableEnded)res.write(JSON.stringify(msg)+'\n')};
  let timer,closing=false;
  const end=()=>{
   if(closing)return;closing=true;clearTimeout(timer);
   if(worker.connected)worker.send('stop',()=>{});
   const kill=setTimeout(()=>{if(worker.exitCode===null)worker.kill('SIGKILL')},2400);kill.unref();
   worker.once('exit',()=>clearTimeout(kill));res.end()
  };
  running={end};res.on('close',end);
  worker.on('message',msg=>{send(msg);if(msg.type==='error')end()});
  worker.on('exit',()=>{clearTimeout(timer);running=null;if(!closing){send({type:'error',reason:'Camera session ended'});res.end()}});
  worker.on('error',()=>{send({type:'error',reason:'Could not start SDK'});end()});
  timer=setTimeout(()=>{send({type:'error',reason:'Session limit reached'});end()},180000);
  return
 }
 if(req.method!=='GET')return stop(405,'GET only');
 const pages={'/':'index.html','/flight.mjs':'flight.mjs','/app.mjs':'app.mjs','/style.css':'style.css','/sky.mjs':'sky.mjs'};
 if(!Object.hasOwn(pages,req.url))return stop(404,'Not found');
 const file=pages[req.url],mime=file.endsWith('mjs')?'text/javascript':file.endsWith('css')?'text/css':'text/html';
 try{
  let body=readFileSync(new URL('web/'+file,import.meta.url),'utf8');
  if(file==='index.html')body=body.replace('%%TOKEN%%',token).replace('%%READY%%',readKey()?'yes':'no');
  res.writeHead(200,{'Content-Type':mime+'; charset=utf-8'});res.end(body)
 }catch{stop(500,'File unavailable')}
});
server.listen(port,'127.0.0.1',()=>console.log('Blink Quest  http://'+host+'  •  SmartSpectra key '+(readKey()?'configured':'not set')+'  •  camera OFF'));
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{running?.end();server.close();server.closeIdleConnections()});
