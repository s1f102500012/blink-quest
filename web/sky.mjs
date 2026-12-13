import {lights,interval} from './flight.mjs';
export function sky(canvas){
 const g=canvas.getContext('2d'),back=document.createElement('canvas');
 let grain;let c=g,w=0,h=0,px=1,clock=0,yNow,seen=0,burst=-8,by=0;
 const tau=Math.PI*2;
 function dot(x,y,r,col,ry=r,a=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,a,0,tau);c.fill()}
 function shape(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
 function line(x,y,u,v,col,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
 function box(x,y,u,v,col){c.fillStyle=col;c.fillRect(x,y,u,v)}
 function grad(y,b,...colors){let a=c.createLinearGradient(0,y,0,b);colors.forEach((col,i)=>a.addColorStop(i/(colors.length-1),col));return a}
 function glow(x,y,r,col){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');dot(x,y,r,a)}
 function star(x,y,r,col){
  c.save();c.translate(x,y);c.scale(r,r);
  shape('M0 -1 Q.1 -.15 .76 0 Q.1 .14 0 1 Q-.1 .14 -.76 0 Q-.1 -.15 0 -1',col);c.restore()
 }
 function paint(){
  back.width=canvas.width;back.height=canvas.height;c=back.getContext('2d');c.scale(px,px);
  let seed=1984;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  box(0,0,w,h,grad(0,h*.83,'#15173d','#263567','#555087','#9e698f','#f79078','#ffd181'));
  for(let i=0;i<290;i++){
   let x=rand()*w,y=rand()*h*.56;
   dot(x,y,rand()*1.3,'#d2f7ff9c');if(i%19===0)star(x,y,2+rand()*4,'#fff5d7')
  }
  // Curved star trails and loose points of light.
  for(let i=0;i<3;i++){
   c.save();c.translate(w*[.37,.19,.68][i],h*[.12,.675,.25][i]);c.rotate(-.38);
   const trail=c.createLinearGradient(-w*.22,0,0,0);trail.addColorStop(0,'#ffba8000');trail.addColorStop(1,'#ffe4b8bc');
   line(-w*.22,0,0,0,trail,1.6);star(0,0,5,'#ffe7d9');c.restore()
  }
  for(let i=0;i<40;i++){
   const x=rand()*w,y=rand()*h*.55;glow(x,y,rand()*9+6,'#ffd9c557');
   if(i%3===0)star(x,y,2+rand()*3,'#ffeeb2')
  }
  const shortWide=w>h && (h<520 || w<880);
  const m=w*(w<=h?.857:shortWide?.585:.833),n=h*(w<=h?.36:shortWide?.135:.173),r=Math.min(h*.071,w*.061);
  glow(m,n,r*3.5,'#ffd48a88');dot(m,n,r*1.2,'#fff1cb19');dot(m,n,r,grad(n-r,n+r,'#ffffec','#ffe3a3'));
  for(let i=1;i<=1;i++){c.strokeStyle='#fff1cb44';c.beginPath();c.arc(m,n,r*(1.21+.13*i),0,tau);c.stroke()}
  for(let i=0;i<17;i++)dot(m+(rand()-.5)*r*1.33,n+(rand()-.5)*r*1.23,rand()*r*.17,'#f4c28125');
  // Bands of cloud with warm edges in the last daylight.
  for(let i=0;i<24;i++){
   const x=rand()*w,y=(.286+rand()*.34)*h,d=(.07+rand()*.19)*w;
   c.save();c.translate(x,y);c.scale(d/201,d/310);c.globalAlpha=.26+rand()*.3;
   shape('M-113 0Q-80 -5 -62 -4Q-51 -13 -42 -11Q-21 -37 0 -16Q11 -19 20 -11Q32 -15 48 -5L88 -2L42 2Z','#f29697');
   shape('M-113 0Q-39 3 2 -3L-3 0L63 -2L95 -1L12 3Z M-36 6L29 5L-2 8Z','#ffd798');
   c.restore()
  }
  const sea=.817*h;
  for(let k=0;k<3;k++){
   const level=x=>sea-h*(.033+.046*(2-k)+(.21+Math.abs(x/w-.48))*Math.abs(.251*Math.sin(x/w*6+2*k+.4)+.049*Math.sin(x/w*23+k)));
   c.beginPath();c.moveTo(0,sea);
   for(let x=0;x<w+10;x+=6)c.lineTo(x,level(x)-rand()*9);
   c.lineTo(w,sea);c.fillStyle=['#875578','#563f69','#24264b'][k];c.fill();
   // Small distant firs follow the silhouette.
   for(let i=0;i<w/3;i++){let x=rand()*w,y=level(x),z=rand()*(k+1)*5+4;
    shape('M'+x+' '+(y-z)+'l-3 '+(z+2)+'h6Z',c.fillStyle)}
   for(let i=0;i<14;i++){let x=rand()*w,y=sea-rand()*h*.14;
    dot(x,y,rand()*w*.09,'#fdd7a61c',rand()*2.7)}
   if(k===2)box(0,sea-h*.15,w,h*.15,grad(sea-h*.15,sea,'#49275900','#d8715657'))
  }
  box(0,sea,w,h-sea,grad(sea,h,'#c67479','#633e69','#212247'));
  for(let i=0;i<500;i++){
   let x=rand()*w,y=sea+rand()*(h-sea),lit=Math.abs(x-m)<r*rand()*1.2;
   box(x,y,rand()*w*.036,rand()*2+.5,lit?'#ffdc89a6':'#ffa69a52')
  }
  for(let i=0;i<w/8;i++){
   let x=rand()*w,hh=5+rand()*h*.05,b=5+rand()*14;
   if(Math.abs(x/w-.57)<.127)continue;
   box(x,sea-hh,b,hh,'#10253f');shape('M'+x+' '+(sea-hh)+'l'+b/2+' -8l'+b/2+' 8Z','#13263e');
   for(let j=0;j<hh-5;j+=6)if(rand()>.44)box(x+2,sea-hh+j+3,3,2,'#ffcc7e');
   if(rand()>.5)box(x,sea+rand()*15,rand()*8,1.4,'#ffbd67b8')
  }
  c.save();c.translate(w*.885,sea);let sc=Math.min(w/930,h/622);c.scale(sc,sc);
  shape('M-19 0 L-9 -94 H9 L19 0Z','#ffd09a');shape('M0 0V-94H9L19 0Z','#bf6c59');
  shape('M-14 -44 L13 -56 L14 -39 L-16 -26Z','#bc493e');
  box(-36,-8,72,8,'#132c41');
  for(let j=0;j<3;j++)box(-3,-86+j*25,5,9,'#3c2b3a');
  box(-15,-100,30,7,'#12243f');box(-9,-116,18,16,'#fff7b8');box(-16,-103,32,2,'#11253b');
  for(let i=-14;i<=14;i+=7)line(i,-103,i,-96,'#11253b',1);
  for(let i=-10;i<=10;i+=20)line(i,-116,i,-100,'#11253b',2);
  shape('M-16 -116L0 -132L16 -116Z','#192342');line(0,-132,0,-144,'#192342',2);
  shape('M0 -108 L-305 -170V-85Z','#fff8c232');glow(0,-108,62,'#ffe587c4');c.restore();
  // Reflection on the bay, a sloop and two near capes.
  for(let i=0;i<65;i++){
   let z=rand();box(w*.885+(rand()-.54)*w*(.022+.12*z),sea+z*h*.16,rand()*13,1.6,'#ffe4a887')
  }
  c.save();c.translate(w*.636,h*.897);c.scale(sc,sc);
  shape('M-29 0 L31 -3 L20 6 H-16Z','#0b2537');line(-2,-43,-2,0,'#182a3e',2);
  shape('M-5 -41 L-5 -4 L-24 -4 Q-9 -17 -5 -41 M1 -34 Q14 -29 21 -6 H1Z','#fec77e');
  line(-45,8,35,8,'#f8e1ad68',1.3);dot(-1,-41,2,'#fff');c.restore();
  for(let side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   const span=w*(side?.226:.36),top=x=>h*(.99-.154*(1-x/span)**2+.013*Math.sin(x*20/span));
   c.beginPath();c.moveTo(0,h);for(let x=0;x<span;x+=3)c.lineTo(x,top(x));c.lineTo(span,h);
   c.fillStyle='#11162f';c.fill();
   for(let i=0;i<94;i++){
    const x=rand()*span*.9,y=top(x),z=(.02+.25*(1-x/span)**3)*h*(rand()*.66+.34);
    c.save();c.translate(x,y);c.scale(z/100,z/100);
    shape('M0 -100 L-10 -58L-5 -62 L-17 -34 L-10 -39 L-23 -10 L-4 -14L-3 8H4L5 -15 L20 -10 L10 -37L17 -32L6 -64L11 -59Z','#11162f');
    c.restore()
   }
   c.restore()
  }
  const paper=document.createElement('canvas');paper.width=paper.height=192;
  let pc=paper.getContext('2d'),data=pc.createImageData(192,192);
  for(let i=0;i<data.data.length;i+=4){
   let ink=rand()<.49?255:0;data.data.set([ink,ink,ink,rand()*32],i)
  }
  pc.putImageData(data,0,0);c=g;grain=g.createPattern(paper,'repeat')
 }
 function finish(){
  c.save();c.globalCompositeOperation='soft-light';box(0,0,w,h,grain);c.restore()
 }
 // Each part pivots around its joint. The tips lag the stroke and the ears follow the head.
 function courier(x,y,size,t,bank=0){
  const stroke=Math.sin(t*5.6),sway=Math.sin(t*2.6),ink='#512c3c',cream='#fff1c8',rust='#bd4830';
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(bank+.032*sway);
  c.lineJoin='round';c.lineCap='round';
  function cut(d,col,width=1.5,edge=ink){
   const path=new Path2D(d);c.fillStyle=col;c.fill(path);
   if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(path)}
  }
  function pen(d,col=ink,width=1.6){c.beginPath();c.lineWidth=width;c.strokeStyle=col;c.stroke(new Path2D(d))}
  for(let i=0;i<15;i++){
   const d=(i*29+t*44)%144,offset=7+Math.sin(t*2+i*37)*d*.18;
   if(i%4===0)star(-90-d,offset,5*(1-d/180),'#fff1bd');
   else dot(-90-d,offset,1.4*(1-d/180),'#ffdfa3')
  }
  // Brush tail, with a cream tip and a few loose tufts.
  c.save();c.translate(-34,8);c.rotate(-.1+.13*Math.sin(t*2.6-1)-bank*.3);
  cut('M3 -9C-23 -36 -53 6 -84 -28L-82 -21Q-94 -24 -105 -38Q-101 -4 -84 9L-90 8Q-76 26 -57 26L-62 28Q-19 38 5 12Z','#ff812e');
  shape('M-95 -18Q-66 15 -38 8Q-20 4 -5 -8L0 12Q-25 36 -60 28L-55 25Q-80 22 -88 9L-82 10Z',rust);
  cut('M-105 -38Q-94 -24 -82 -21L-84 -28Q-71 -13 -51 -15L-61 -7L-46 -8L-57 2L-42 4L-49 10L-33 21Q-64 28 -88 10L-82 10Q-98 -5 -105 -38',cream,0);
  pen('M-102 -31Q-88 -10 -72 -10M-86 2L-74 9','#ffd09a',2);c.restore();
  function wing(far){
   c.save();c.translate(far?-8:-23,far?-10:-4);c.rotate((far?.47:.11)+stroke*.33);
   cut('M1 0C-14 -33 -42 -39 -61 -57C-62 -39 -52 -27 -45 -23L-56 -28Q-55 -12 -36 -8L-47 -9Q-38 6 -19 4L-25 8Q-7 12 1 0Z',far?'#e5c8b1':'#fff4d7',1.25);
   if(!far){
    shape('M-57 -44Q-48 -26 -19 -17Q-41 -16 -54 -25Q-47 -10 -24 -9L-43 -8Q-30 4 -12 1L-21 8Q-10 11 0 0Q-12 -18 -28 -24Z','#ffd5a3');
    pen('M-53 -42Q-39 -25 -24 -23M-46 -20Q-37 -13 -25 -12M-35 -4Q-21 -1 -16 -5','#e39e74',1)
   }
   c.restore()
  }
  wing(true);
  // Far forepaw and tucked hind leg.
  cut('M-40 6Q-50 9 -58 23Q-64 36 -45 31L-21 18Z',ink);
  cut('M-1 13Q31 23 53 16Q65 14 61 23Q59 30 34 36L3 31Z','#793344');
  cut('M-45 4Q-27 -28 15 -9L34 18Q13 40 -21 29Q-54 27 -45 4Z','#ed6a25');
  shape('M-40 14Q-20 25 13 9L28 25Q4 39 -28 27Z','#b84028');
  cut('M-1 15Q12 24 30 24Q48 21 50 30Q51 40 29 40L23 40Q7 39 -7 31',cream);
  shape('M20 24L26 28L25 24Q48 21 50 30Q52 40 29 40L23 40Q17 34 20 24',ink);
  pen('M41 39Q45 36 43 33M37 39L38 36','#b37058',1.2);
  // Scarf ends and leather post bag.
  c.save();c.translate(3,17);c.rotate(.07+.12*Math.sin(t*3.6-.7));
  cut('M1 -9C-21 2 -30 26 -74 18L-61 28L-74 34Q-20 46 6 -1Z','#c72830');
  cut('M-3 -11Q-41 13 -92 3L-81 14L-94 19Q-23 32 5 -3Z','#fa4f33');
  pen('M-70 9L-66 21M-65 9L-61 21','#ffcb70',2.2);c.restore();
  c.save();c.translate(-17,17);c.rotate(.16-.12*stroke);
  cut('M-17 -11H15Q18 -11 18 -6V10Q18 15 13 15H-14Q-18 15 -18 11Z','#853833');
  cut('M-18 -10H18V-1L1 7L-18 -1Z','#c9652e');
  cut('M-11 -8H12V4H-11Z',cream,.8);pen('M-11 -8L0 0L12 -8','#9a5b44',1);
  dot(1,6,2.6,'#ffcb52');c.restore();
  wing(false);
  cut('M-10 -14Q-2 14 26 21Q23 32 14 32Q-8 25 -15 1Z','#e13327');
  pen('M-8 2Q-1 19 18 24','#ff9160',2);
  dot(4,23,6,ink);dot(4,22,5,'#fda839');star(4,22,4,cream);
  // Face in three-quarter view.
  c.save();c.translate(37,-6);c.rotate(-.06+Math.sin(t*2.6-.4)*.045-bank*.33);
  const fur=grad(-52,25,'#ffbb48','#ff8b2f','#e95f25');
  c.save();c.translate(16,-24);c.rotate(.12+.08*stroke);
  cut('M-9 -5Q6 -28 21 -34Q26 -24 22 10Z',fur);
  shape('M2 -9Q8 -22 18 -26Q21 -18 18 -2Z','#904144');shape('M10 -27L21 -34Q24 -31 23 -18Z',ink);c.restore();
  cut('M-40 -10Q-35 -31 -16 -34L-20 -39L-7 -36L-10 -41Q4 -41 13 -34Q30 -33 36 -15L40 -5L49 -1L43 2L48 5Q43 17 27 25Q-2 35 -27 23L-38 20L-32 17L-47 11L-42 8L-49 5L-41 2Z',fur,1.8);
  c.save();c.translate(-24,-21);c.rotate(-.09+.045*stroke-.21*Math.max(0,Math.sin(t*2.7))**18);
  cut('M-16 13Q-24 0 -24 -40Q-9 -39 16 -9',fur,1.8);
  shape('M-24 -40Q-13 -38 -6 -32L-11 -31L-8 -27L-18 -24L-23 -20Z',ink);
  shape('M-13 5Q-17 -8 -18 -26Q-7 -24 5 -10L1 -11L4 -4Z','#a03b40');
  shape('M-13 -2L-16 -15L-7 -10L-9 -14L0 -6L-2 -2Z','#ffb088');c.restore();
  shape('M-46 5L-37 2L-36 -5Q-16 -5 -4 6Q7 13 13 5Q25 -5 42 -3L47 0L41 2L46 5Q33 28 4 28Q-19 28 -35 20L-29 17L-44 11L-39 8Z',cream);
  shape('M-37 13Q-16 23 -3 21L-8 24Q11 27 27 22Q3 35 -35 20L-29 17Z','#ffcc93');
  for(const [u,v,r] of [[-6,-6,5.6],[29,-8,4.4]]){
   if(t%4.7>4.49)pen('M'+(u-r)+' '+v+'q'+r+' -5 '+(r*2)+' 0',ink,2.6);
   else{dot(u,v,r,'#322135',r*1.37);dot(u+1,v+3,r*.6,'#794041',r*.5);dot(u+1,v-3,r*.4,'#fff9da');dot(u-2,v+2,1,'#fff3c2')}
   dot(u-3,v-12,r*.85,'#ffe8a7',1.9,-.14)
  }
  dot(-18,4,6.6,'#ffad7f',3.5);dot(34,2,4,'#ffad7f',2.6);
  for(let i=0;i<3;i++)line(-20+3*i,3,-21+3*i,5,'#bf5a3b',.9);
  cut('M12 2Q16 -1 22 1Q25 3 19 7Q15 8 12 2','#392030',.8);dot(16,2,1.6,'#f5bd9a',.65);
  pen('M18 6Q16 13 9 10M18 7Q21 12 25 8',ink,1.35);
  c.restore();c.restore()
 }
 return function draw(f,dt,still){
  const W=canvas.clientWidth,H=canvas.clientHeight,D=Math.min(devicePixelRatio||1,2);
  if(w!==W||h!==H||D!==px){w=W;h=H;px=D;canvas.width=w*px;canvas.height=h*px;c.scale(px,px);paint()}
  if(!still)clock+=dt;
  c.drawImage(back,0,0,w,h);
  const t=still?0:clock,small=w<=h;
  if(f.phase!=='flying'){
   yNow=null;courier(w*(small?.59:.73),h*(small?.566:.493)+Math.sin(t*2.6)*h*.012,small?Math.min(w/275,h/490):Math.min(w/502,h/286),t);finish();return
  }
  box(0,0,w,h,'#02183156');
  const x=w*(small?.21:.19),size=Math.min(w/465,h/470,1.45);
  const lane=(u,i)=>h*(.355+.306*i+.024*Math.sin(u/w*7+(still?0:f.at*.97)));
  for(let j=0;j<2;j++){
   c.beginPath();for(let u=0;u<w+6;u+=6)c.lineTo(u,lane(u,j));
   c.strokeStyle=j===f.lane?'#ffdf7c24':'#090e2424';c.lineWidth=7;c.stroke();
   c.setLineDash([3,10]);c.strokeStyle=j===f.lane?'#ffe7a9':'#fff2ea92';c.lineWidth=2;c.stroke();c.setLineDash([])
  }
  for(let i=f.next;i<lights.length;i++){
   const u=x+size*30+((i+1)-f.at/interval)*w*.322;if(u>w+44)break;
   const v=lane(u,lights[i]),r=21*size;
   glow(u,v,3*r,'#ffb822eb');star(u,v,r*1.46,'#f08d28');star(u,v,r*1.28,'#ffd54f');star(u,v,r*.89,'#fffbe0');
   star(u-r*.83,v-r*.7,5+Math.sin(t*5)*2,'#fff')
  }
  if(f.event!==seen){seen=f.event;burst=f.cue==='hit'?clock:-9;by=lane(x,lights[f.next-1])}
  if(clock-burst<.6&&!still)for(let k=0;k<16;k++){let d=(clock-burst)*139;star(x+Math.cos(k*2.4)*d,by+Math.sin(k*2.4)*d,(.6-clock+burst)*12,'#ffe791')}
  let y=lane(x,f.lane);yNow=still||f.at===0||!yNow?y:yNow+(y-yNow)*(1-Math.exp(-dt*19));
  courier(x,yNow,size*(small?.51:.71),t,Math.max(-.42,Math.min(.42,(y-yNow)/h*3.1)));finish()
 }
}
