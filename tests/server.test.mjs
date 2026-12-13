import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
test('only local assets are served and unauthorised camera requests fail',{timeout:6500},async t=>{
 const home=mkdtempSync(join(tmpdir(),'blink-test-')),port=49000+Math.floor(Math.random()*10000);
 const server=spawn(process.execPath,['server.mjs'],{env:{HOME:home,PORT:port,PATH:process.env.PATH}});
 t.after(()=>{server.kill();rmSync(home,{recursive:true,force:true})});
 await once(server.stdout,'data');const base='http://127.0.0.1:'+port;
 const html=await (await fetch(base)).text();
 assert.match(html,/data-ready="no"/);const token=html.match(/name="consent" content="([^"]+)"/)[1];
 for(const path of ['/camera','/camera.mjs','/server.mjs','/package.json','/.env','/presage.key'])assert.equal((await fetch(base+path)).status,404);
 for(const [origin,value,status] of [['https://example.org',token,403],[base,'invalid',403],[base,token,412]]){
  const response=await fetch(base+'/camera',{method:'POST',headers:{origin,'x-blink-consent':value}});assert.equal(response.status,status)
 }
});

test('a local key enables opt-in without exposing the secret or activating the camera',{timeout:6500},async t=>{
 const home=mkdtempSync(join(tmpdir(),'blink-config-')),port=49000+Math.floor(Math.random()*10000);
 const dir=join(home,'.config','blink-quest');
 mkdirSync(dir,{recursive:true,mode:0o700});
 const marker='synthetic-test-value';
 writeFileSync(join(dir,'presage.key'),marker+'\n',{mode:0o600});
 const server=spawn(process.execPath,['server.mjs'],{env:{HOME:home,PORT:port,PATH:process.env.PATH}});
 t.after(()=>{server.kill();rmSync(home,{recursive:true,force:true})});
 const [line]=await once(server.stdout,'data');
 assert.match(String(line),/configured.*camera OFF/);
 const html=await (await fetch('http://127.0.0.1:'+port+'/')).text();
 assert.match(html,/data-ready="yes"/);
 assert.ok(!html.includes(marker)&&!String(line).includes(marker));
});
