import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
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
