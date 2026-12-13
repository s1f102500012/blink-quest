// Fixed routes let a player practise a difficult transition without randomness.
export const lights = [0,1,1,0,1,0,0,1,0,1,1,0,0,1,0,1];
export const interval = 3.1;
export function fresh(assist=true) {
 return {phase:'ready', assist, at:0, lane:0, score:0, next:0, streak:0, best:0, hits:[], waiting:false, cue:null, event:0};
}
export function toggle(f){
 if(f.phase!=='flying')return false;
 f.lane=1-f.lane;
 if(f.waiting)f.waiting=false;
 return true;
}
export function advance(f,dt){
 if(f.phase!=='flying')return;
 if(f.waiting && f.lane!==lights[f.next])return;
 f.waiting=false; f.at+=dt;
 if(f.assist && f.at>=(f.next+1)*interval-.44 && f.lane!==lights[f.next]){
  f.at=(f.next+1)*interval-.44; f.waiting=true; return;
 }
 if(f.at+1e-8<(f.next+1)*interval)return;
 const hit=f.lane===lights[f.next];
 f.hits.push(hit); f.score+=Number(hit);f.streak=hit?f.streak+1:0;f.best=Math.max(f.best,f.streak);
 f.next++;f.cue=hit?'hit':'miss';f.event++;
 if(f.next===lights.length)f.phase='done';
}

// Process each capture timestamp only once, even when a buffer overlaps its predecessor.
// A switch requires an open sample before each rising edge. No held-eye repeats.
export class BlinkSwitch {
 constructor(){this.reset()}
 reset(){this.last=-Infinity;this.armed=false;this.edge=-Infinity;this.pair=null;this.block=-Infinity}
 feed(detected,ms,mode='double',windowMs=680){
  if(typeof detected!=='boolean'||!Number.isFinite(ms)||ms<=this.last)return false;
  if(ms-this.last>1450){this.armed=false;this.pair=null}
  this.last=ms;
  if(!detected){this.armed=true;return false}
  if(!this.armed)return false;
  this.armed=false;
  if(ms-this.edge<100||ms<this.block)return false;
  this.edge=ms;
  if(mode==='double'){
   if(this.pair===null||ms-this.pair>windowMs){this.pair=ms;return false}
   if(ms-this.pair<135)return false;
  }
  this.pair=null;this.block=ms+430;return true;
 }
}
