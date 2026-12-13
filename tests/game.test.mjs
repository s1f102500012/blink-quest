import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {lights,interval,advance,fresh,toggle,BlinkSwitch} from '../web/flight.mjs';
import {createReader} from '../signal.mjs';
const require=createRequire(import.meta.url);
const {decodeMetrics,SmartSpectraSDK,MetricType,CameraSelection}=require('@smartspectra/node-sdk');
const {Metrics}=require('@smartspectra/node-sdk/messages');
const packet=values=>Buffer.from(Metrics.encode({face:{blinking:values.map(([ms,detected,stable=true])=>({timestamp:ms*1000,detected,stable}))}}).finish());
test('native binding accepts camera configuration without starting capture',async()=>{
 const sdk=new SmartSpectraSDK({apiKey:'unit-test',requestedMetrics:[MetricType.BLINKING],enableTelemetry:false,enableAccumulatedOutput:false});
 sdk.useCamera(CameraSelection.default);await sdk.destroy()
});
test('assisted route holds, resumes and ends at exactly 16',()=>{
 const f=fresh();f.phase='flying';advance(f,interval);advance(f,interval);
 assert.equal(f.waiting,true);const t=f.at;advance(f,20);assert.equal(f.at,t);
 while(f.phase==='flying'){
  if(f.lane!==lights[f.next])toggle(f);
  advance(f,(f.next+1)*interval-f.at)
 }
 assert.equal(f.score,16);assert.equal(f.best,16);assert.equal(toggle(f),false);advance(f,interval);assert.equal(f.next,16)
});
test('unassisted misses count and break streak',()=>{
 const f=fresh(false);f.phase='flying';for(let i=0;i<500;i++)advance(f,.1);
 assert.equal(f.phase,'done');assert.equal(f.score,lights.filter(n=>!n).length);assert.equal(f.best,2);
});
test('open before closure, bounce, held and stale data',()=>{
 const b=new BlinkSwitch();
 assert.deepEqual([[true,2],[false,4],[true,6],[true,8],[true,601],[false,614],[true,641],[false,650],[true,675],[false,300],[true,3500]].map(([v,t])=>b.feed(v,t,'single')),[false,false,true,false,false,false,true,false,false,false,false])
});
test('pair interval, cooldown and reset',()=>{
 const b=new BlinkSwitch();
 const blink=t=>{b.feed(false,t-20);return b.feed(true,t,'double',480)};
 assert.deepEqual([100,700,940,1130,1900].map(blink),[false,false,true,false,false]);
 b.reset();assert.equal(blink(2120),false);assert.equal(blink(2600),true)
});
test('official codec → stable states → pair → lane, ignoring duplicate packets',()=>{
 const r=createReader(decodeMetrics),b=new BlinkSwitch(),f=fresh();f.phase='flying';
 const buf=packet([[1000,false],[1100,true],[1180,false],[1280,true]]);
 assert.deepEqual(r.read(buf),[]);r.validate(0);
 for(const s of r.read(buf))if(b.feed(s.closed,s.ms))toggle(f);
 assert.equal(f.lane,1);assert.deepEqual(r.read(buf),[]);
 assert.deepEqual(r.read(packet([[1350,false,false]])),[{type:'weak'}]);
 r.validate(1);assert.deepEqual(r.read(packet([[1400,false]])),[])
});
