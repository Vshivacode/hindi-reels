import {createShot,renderer,preview,prefetchAssets} from './world.js';
import {duration,shots,shotAt} from './timeline.js';
const $=id=>document.getElementById(id),audio=$('vo'),canvas=$('film'),ctx=canvas.getContext('2d',{alpha:false});
const size=preview?360:1080;
renderer.setPixelRatio(1);
renderer.setSize(size,size*16/9,false);canvas.width=preview?450:1080;canvas.height=canvas.width*16/9;
const scale=canvas.width/720;
const cache=new Map(),loading=new Map();
let chain=Promise.resolve(),active=0,goal=0;
function trim(){
 const back=preview?2:1,ahead=preview?4:1;
 for(const [i,o] of cache)if(i!==active&&(i<goal-back||i>goal+ahead)){o.dispose();cache.delete(i)}
}
function build(i){
 if(cache.has(i))return Promise.resolve(cache.get(i));
 if(loading.has(i))return loading.get(i);
 const maxBack=preview?2:1,maxAhead=preview?4:1;
 const task=chain.then(async()=>{
  if(i<goal-maxBack||i>goal+maxAhead)return null;
  const o=await createShot(shots[i]);cache.set(i,o);trim();return cache.get(i)
 }).finally(()=>loading.delete(i));
 chain=task.catch(()=>{});loading.set(i,task);return task
}
const accent='#ffcd38',ink='#151819';
function pill(x,y,w,h,c,r=12){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function text(s,x,y,size,color,align='center'){
 ctx.font='900 '+size+'px Arial';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)
}
function graphics(t,s){
 ctx.save();ctx.scale(scale,scale);
 const caption=s.caption;
 let fs=55;const width=a=>ctx.measureText(a).width;
 while(fs>25){ctx.font='900 '+fs+'px Arial';if(width(caption)<523)break;fs--}
 const split=caption.lastIndexOf(' ')+1,lead=caption.slice(0,split),hot=caption.slice(split);
 const left=-width(caption)/2,x=left+width(lead);
 const y=['w3','w6','w13','b26'].includes(s.id)?889:817;
 const pop=1+.055*Math.sin(Math.min(1,(t-s.start)/.15)*Math.PI);
 ctx.save();ctx.translate(346,y);ctx.scale(pop,pop);
 ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle='#100f0edf';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.strokeText(lead,left,0);ctx.fillStyle='white';ctx.fillText(lead,left,0);
 pill(x-5,-fs*.63,width(hot)+15,fs*1.29,accent);
 ctx.fillStyle=ink;ctx.fillText(hot,x+2,0);ctx.restore();
 if(s.id==='end'){pill(188,212,318,62,'#a1291b');text('@pura_scene',347,245,38,'white')}
 ctx.restore()
}
function paint(o,s,t){
 o.update(t);renderer.render(o.g,o.c);
 ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);graphics(t,s);
 active=s.i;$('clock').value=t.toFixed(2)+' / 49.80';$('seek').value=t;
 $('info').textContent='Shot '+(s.i+1)+' / '+shots.length+'   ·   '+s.caption;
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
window.studio={shots,show,play,pause,jump,cache,frame:async t=>{await show(t);return canvas.toDataURL('image/jpeg',.967).split(',')[1]}};
if(preview){await show(0,true);$('go').disabled=false;setTimeout(()=>prefetchAssets().catch(()=>{}),150)}
