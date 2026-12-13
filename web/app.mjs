import {fresh,toggle,advance,BlinkSwitch,lights} from './flight.mjs';
import {sky} from './sky.mjs';
const $=id=>document.getElementById(id);
const draw=sky(document.querySelector('canvas')),detector=new BlinkSwitch();
const configured=document.documentElement.dataset.ready==='yes',offline=location.protocol==='file:';
let f=fresh(),paused=false,stream=null,tracking=false,recent=0,feedback='',sound=false,audio,prior=performance.now();
$('reduced').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('ticks').innerHTML='<i></i>'.repeat(lights.length);
$('trace').innerHTML='<i></i>'.repeat(34);
$('yes').disabled=!configured;
$('keynote').textContent=configured?'':'Camera unavailable. '+(offline?'Open the local server edition for SmartSpectra.':'Set the API key on this Mac and reload. Practice is always available.');
if(offline)$('version').textContent='Offline practice · Camera off';
function beep(hz){
 if(!sound)return;
 const t=audio.currentTime,osc=audio.createOscillator(),env=audio.createGain();
 osc.frequency.value=hz;env.gain.setValueAtTime(.052,t);env.gain.exponentialRampToValueAtTime(.0001,t+.33);
 osc.connect(env).connect(audio.destination);osc.start();osc.stop(t+.34)
}
$('audio').onclick=()=>{
 sound=!sound;if(sound){audio??=new AudioContext();audio.resume();beep(650)}
 $('audio').setAttribute('aria-pressed',String(sound));$('audio').blur()
};
function render(){
 const flying=f.phase==='flying',play=flying&&!paused,done=f.phase==='done';
 $('overlay').hidden=play;document.querySelector('.hud').hidden=!play;
 $('pause').hidden=!play;$('deck').hidden=!play;
 $('stop').hidden=$('signal').hidden=!stream;
 $('switch').disabled=$('switch').hidden=!play||!!stream;
 $('quality').textContent=tracking?($('gesture').value==='double'?'Double blink':'Single blink'):'';
 $('count').textContent=String(f.score).padStart(2,'0');
 [...$('ticks').children].forEach((el,i)=>el.className=i===f.next?'next':i<f.next?f.hits[i]?'good':'bad':'');
 const command=stream?$('gesture').value==='double'?'Blink twice':'Blink':'';
 const lost=stream&&!tracking;
 $('tip').hidden=!play||(!lost&&!f.waiting);
 document.querySelector('canvas').setAttribute('aria-label',f.lane?'Lower path':'Upper path');
 $('tip').textContent=lost?feedback:f.waiting?command+(f.lane?' ↑':' ↓'):'';
 $('tip').classList.toggle('arrow',f.waiting&&!stream);
 if(play)return;
 if(paused||done){
  $('headline').removeAttribute('aria-label');
  $('headline').innerHTML=done?f.score+' / 16':'Paused';
  $('lead').textContent=paused?feedback:'Best streak · '+f.best;
  $('lead').hidden=paused&&!feedback;
  $('play').querySelector('span').textContent=paused?'Resume':'Again';
  $('play').setAttribute('aria-label',paused?'Resume practice':'Play again without camera')
 }
}
function stop(){
 const s=stream;stream=null;s?.abort();tracking=false;detector.reset();
 $('trace').querySelectorAll('i').forEach(el=>el.className='');
 feedback=''
}
function pause(msg=''){
 if(f.phase!=='flying')return;
 stop();paused=true;feedback=msg;render()
}
function start(live){
 stop();if(!paused)f=fresh($('assist').checked);
 f.assist=$('assist').checked;f.phase='flying';paused=false;prior=performance.now();
 if(live){stream=new AbortController();feedback='Waiting for tracking';readEyes(stream)}
 render();document.activeElement?.blur();beep(523)
}
function action(){
 if(paused||!toggle(f))return;
 beep(f.lane?330:440);render()
}
function weak(hint){
 if(tracking||hint!==feedback){tracking=false;feedback=hint;detector.reset();render()}
}
function sample(msg){
 if(msg.type==='error')return pause(msg.reason);
 if(msg.type==='validation'&&!msg.ok)return weak(msg.hint);
 if(msg.type==='weak')return weak('Waiting for stable signal');
 if(msg.type!=='eye')return;
 recent=performance.now();
 if(!tracking){tracking=true;feedback='';render()}
 const trace=$('trace'),bar=trace.firstElementChild;bar.className=msg.closed?'peak':'';trace.append(bar);
 if(detector.feed(msg.closed,msg.ms,$('gesture').value,Number($('timing').value)))action()
}
async function readEyes(session){
 try{
  const response=await fetch('/camera',{method:'POST',signal:session.signal,headers:{'x-blink-consent':document.querySelector('meta[name=consent]').content}});
  if(session!==stream)return;
  if(!response.ok)return pause(response.status===409?'Wait a moment and retry':'Check server and API key');
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending='';
  while(session===stream){
   const {value,done}=await reader.read();if(done||session!==stream)break;
   let rows=(pending+value).split('\n');pending=rows.pop();
   for(const row of rows)if(row&&session===stream)sample(JSON.parse(row))
  }
 }catch{}
 if(session===stream)pause('Camera disconnected')
}
$('play').onclick=()=>start(false);
$('live').onclick=()=>$('consent').showModal();
$('cancel').onclick=()=>$('consent').close();
$('yes').onclick=()=>{if(configured&&!document.hidden){$('consent').close();start(true)}};
$('switch').onclick=()=>{if(!stream)action()};
document.querySelector('canvas').onclick=()=>{if(!stream)action()};
$('pause').onclick=()=>pause();$('stop').onclick=()=>pause('Session stopped');
$('settings').onclick=()=>{if(!paused)pause();$('prefs').showModal()};
$('apply').onclick=()=>$('prefs').close();
$('prefs').onclose=()=>{if(f.waiting&&!$('assist').checked)f.waiting=false;render()};
$('gesture').onchange=()=>{$('timing').disabled=$('gesture').value!=='double'};
addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'&&!paused&&f.phase==='flying'&&!stream&&(!e.target.closest('button')||e.target===$('switch'))){
  e.preventDefault();if(!e.repeat)action()
 }
 if(e.repeat)return;
 if(e.code==='Escape'&&stream)pause('Session stopped');
 if(e.code==='KeyP'&&f.phase==='flying'){if(paused)start(false);else pause()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('pagehide',()=>pause());
function frame(t){
 const dt=Math.max(0,Math.min((t-prior)/1000,.1));prior=t;
 if(stream&&tracking&&t-recent>1450)weak('Signal paused');
 const wait=paused||!!stream&&!tracking;
 if(!wait&&f.phase==='flying'){
  const before=f.next,held=f.waiting;
  advance(f,dt*Number($('speed').value));
  if(before!==f.next){beep(f.cue==='hit'?660+24*f.streak:180);if(f.phase==='done')stop();render()}
  else if(held!==f.waiting)render()
 }
 draw(paused?{phase:'ready'}:f,wait?0:dt,$('reduced').checked);
 requestAnimationFrame(frame)
}
render();requestAnimationFrame(frame)
