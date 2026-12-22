import {createShot,renderer,preview,prefetchAssets} from './world.js';
import {duration,shots,captions,shotAt,captionAt} from './timeline.js';
const $=id=>document.getElementById(id),audio=$('vo'),canvas=$('film'),ctx=canvas.getContext('2d',{alpha:false});
const size=preview?360:1080;
renderer.setPixelRatio(1);
renderer.setSize(size,size*16/9,false);canvas.width=preview?450:1080;canvas.height=canvas.width*16/9;
const scale=canvas.width/720;
const cache=new Map(),loading=new Map();
let chain=Promise.resolve(),active=0,goal=0;
function trim(){
 const back=preview?2:0,ahead=preview?4:1;
 for(const [i,o] of cache)if(i!==active&&(i<goal-back||i>goal+ahead)){o.dispose();cache.delete(i)}
}
function build(i){
 if(cache.has(i))return Promise.resolve(cache.get(i));
 if(loading.has(i))return loading.get(i);
 const maxBack=preview?2:0,maxAhead=preview?4:1;
 const task=chain.then(async()=>{
  if(i<goal-maxBack||i>goal+maxAhead)return null;
  const o=await createShot(shots[i]);cache.set(i,o);trim();return cache.get(i)
 }).finally(()=>loading.delete(i));
 chain=task.catch(()=>{});loading.set(i,task);return task
}
const accent='#ffcd38',ink='#151819';
let brandImg=null;
{
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="20" fill="#f7eedc"/><rect x="3" y="3" width="122" height="122" rx="17" fill="none" stroke="#24160e" stroke-width="4" stroke-opacity="0.22"/><text x="64" y="60" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="38" letter-spacing="1" fill="#1b1817">PURA</text><g transform="translate(64 88) rotate(-4)"><rect x="-46" y="-17" width="92" height="34" rx="5" fill="#b82518"/><text x="0" y="7" text-anchor="middle" font-family="Arial Black, sans-serif" font-weight="900" font-size="22" letter-spacing="2.5" fill="#fff6e3">SCENE</text></g></svg>';
 const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 await Promise.all([document.fonts.load('bold 45px "Nirmala UI"','Gold').catch(()=>{}),img.decode().catch(()=>{})]);
 if(img.complete&&img.naturalWidth)brandImg=img;
}
function pill(x,y,w,h,c,r=12){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function lettering(text,y,size,color){
 const cx=360,width=580;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.font='bold '+size+'px "Nirmala UI",Arial,sans-serif';
 const ratio=Math.min(1,width/Math.max(1,ctx.measureText(text).width));
 ctx.font='bold '+Math.floor(size*ratio)+'px "Nirmala UI",Arial,sans-serif';
 ctx.lineWidth=size*.13;ctx.strokeStyle='#170d08';ctx.strokeText(text,cx,y,width);
 ctx.fillStyle=color;ctx.fillText(text,cx,y,width);
}

function drawHookAndCta(t){
 ctx.save();ctx.scale(scale,scale);
 if(t<1.75){
  const alpha=t<1.30?1:1-(t-1.30)/0.45;
  const pulse=1+0.035*Math.sin(t*14);
  ctx.globalAlpha=Math.max(0,alpha);
  ctx.save();ctx.translate(360,148);ctx.scale(pulse,pulse);
  const msg='JALE TEL SE  BUS CHALTI HAI?!';
  ctx.font='900 30px Arial';const tw=ctx.measureText(msg).width;
  pill(-tw/2-24,-26,tw+48,52,'rgba(16,20,24,0.92)',14);
  ctx.strokeStyle=accent;ctx.lineWidth=3.5;
  ctx.beginPath();ctx.roundRect(-tw/2-24,-26,tw+48,52,14);ctx.stroke();
  ctx.fillStyle=accent;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(msg,0,0);
  const sub='SAMOSA  →  BIODIESEL';
  ctx.font='800 18px Arial';const sw=ctx.measureText(sub).width;
  pill(-sw/2-14,32,sw+28,28,'rgba(182,42,24,0.94)',8);
  ctx.fillStyle='#fff6dc';ctx.fillText(sub,0,46);
  ctx.restore();
 }
 if(t>=45.20){
  const alpha=Math.min(1,(t-45.20)/0.25);
  ctx.globalAlpha=alpha;
  const cta='COMMENT MEIN BATAO!';
  ctx.font='900 24px Arial';const cw=ctx.measureText(cta).width;
  pill(360-cw/2-18,828,cw+36,38,'rgba(255,205,56,0.95)',10);
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(cta,360,847);
 }
 ctx.restore();
}

function graphics(t,cap){
 ctx.save();ctx.scale(scale,scale);
 if(cap&&cap.text){
  const pop=1+.035*Math.sin(Math.min(1,(t-cap.start)/.14)*Math.PI);
  ctx.save();ctx.translate(360,900);ctx.scale(pop,pop);ctx.translate(-360,-900);
  lettering(cap.text,900,45,'#fff8e8');
  ctx.restore();
 }
 // Transparent SVG square logo icon + @pura_scene centered (12.5% above bottom, matching phone-gold).
 ctx.save();
 ctx.globalAlpha=.78;
 ctx.font='bold 24px "Nirmala UI",Arial,sans-serif';
 const tag='@pura_scene',tw=ctx.measureText(tag).width,sz=brandImg?44:0,gap=brandImg?10:0;
 const bw=sz+gap+tw,bx=360-bw/2,by=1120;
 ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=4;ctx.shadowOffsetY=1;
 if(brandImg)ctx.drawImage(brandImg,bx,by-sz/2,sz,sz);
 ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.fillStyle='#fff8e8';ctx.fillText(tag,bx+sz+gap,by);
 ctx.restore();
 ctx.restore();
}
function paint(o,s,t){
 o.update(t);renderer.render(o.g,o.c);
 ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
 const cap=captionAt(t);
 graphics(t,cap);drawHookAndCta(t);
 active=s.i;$('clock').value=t.toFixed(2)+' / '+duration.toFixed(2);$('seek').max=duration;$('seek').value=t;
 $('info').textContent='Shot '+(s.i+1)+' / '+shots.length+'   ·   '+cap.text;
}
let serial=0,playing=false,raf=0,previous=0;
function handleError(e){console.error(e);pause();$('info').textContent=String(e)}
function preloadNext(idx){
 const ahead=preview?3:1;
 for(let k=1;k<=ahead;k++){
  if(idx+k<shots.length&&!cache.has(idx+k)&&!loading.has(idx+k)){
   setTimeout(()=>{if(Math.abs(goal-idx)<=1)build(idx+k).catch(handleError)},k*12);
  }
 }
}
async function show(t,preload=false){
 const token=++serial,s=shotAt(t);goal=s.i;
 if(!cache.has(goal))$('info').textContent='Preparing shot '+(goal+1)+'…';
 const o=await build(goal);
 if(!o||token!==serial)return false;
 paint(o,s,t);trim();
 if(preload)preloadNext(s.i);
 return true
}
function pause(){playing=false;audio.pause();cancelAnimationFrame(raf);$('go').textContent='Play'}
async function tick(){
 if(!playing)return;
 const t=audio.currentTime,s=shotAt(t);
 if(audio.ended||t>=duration){pause();return}
 if(!cache.has(s.i)){
  audio.pause();
  if(!await show(t,true)||!playing)return;
  previous=t;await audio.play()
 }else if(s.i!==active||Math.abs(t-previous)>.024){
  if(s.i!==active){goal=s.i;await show(t,true)}
  else paint(cache.get(s.i),s,t);
  previous=t
 }
 if(playing)raf=requestAnimationFrame(()=>tick().catch(handleError))
}
async function play(){
 if(playing){pause();return}
 if(audio.ended||audio.currentTime>=duration-.01)await jump(0);
 playing=true;$('go').textContent='Pause';await audio.play();await tick()
}
async function jump(t){
 const resume=playing;pause();t=Math.max(0,Math.min(duration-.002,t));audio.currentTime=t;
 if(await show(t,true)&&resume)await play()
}
$('go').onclick=()=>play().catch(handleError);
$('prev').onclick=()=>jump(shots[Math.max(0,active-1)].start);
$('next').onclick=()=>jump(shots[Math.min(shots.length-1,active+1)].start);
$('seek').onchange=e=>jump(+e.target.value).catch(handleError);
$('speed').onchange=e=>audio.playbackRate=+e.target.value;
document.onvisibilitychange=()=>{if(document.hidden)pause()};
document.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();play().catch(handleError)}};
window.studio={shots,captions,show,play,pause,jump,cache,frame:async t=>{await show(t);return canvas.toDataURL('image/jpeg',.967).split(',')[1]}};
if(preview){await show(0,true);$('go').disabled=false;setTimeout(()=>prefetchAssets().catch(()=>{}),150)}
