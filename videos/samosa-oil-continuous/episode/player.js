import {initWorld,updateWorld,renderer,preview,checkAABBOverlaps,getMapData} from './world.js';
import {duration,captions,captionAt,sequences,sequenceAt} from './timeline.js';

const $=id=>document.getElementById(id),audio=$('vo'),canvas=$('film'),ctx=canvas.getContext('2d',{alpha:false});
const size=preview?360:1080;
renderer.setPixelRatio(1);
renderer.setSize(size,size*16/9,false);
canvas.width=preview?540:1080;
canvas.height=canvas.width*16/9;
const scale=canvas.width/720;

const accent='#ffcd38',ink='#151819';
function pill(x,y,w,h,c,r=10){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function text(s,x,y,sz,color,align='center'){
 ctx.font=`900 ${sz}px Arial`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);
}

function drawCaption(t,cap){
 ctx.save();ctx.scale(scale,scale);
 // Soft lower-third dark gradient behind caption so it reads cleanly without clutter
 const grad=ctx.createLinearGradient(0,860,0,1080);
 grad.addColorStop(0,'rgba(12,16,18,0)');
 grad.addColorStop(1,'rgba(12,16,18,0.62)');
 ctx.fillStyle=grad;ctx.fillRect(0,860,720,220);

 const txt=cap.text;
 let fs=52;
 const wFn=a=>ctx.measureText(a).width;
 while(fs>26){ctx.font=`900 ${fs}px Arial`;if(wFn(txt)<540)break;fs--;}
 const split=txt.lastIndexOf(' ')+1,lead=txt.slice(0,split),hot=txt.slice(split);
 const left=-wFn(txt)/2,x=left+wFn(lead);
 // Lower third at ~75% from top (75% of 1280 = 960; never over banner/faces!)
 const y=950;
 const pop=1+0.045*Math.sin(Math.min(1,(t-cap.start)/0.14)*Math.PI);
 ctx.save();ctx.translate(360,y);ctx.scale(pop,pop);
 ctx.lineJoin='round';ctx.lineWidth=9;ctx.strokeStyle='rgba(14,14,14,0.88)';
 ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.strokeText(lead,left,0);ctx.fillStyle='#ffffff';ctx.fillText(lead,left,0);
 pill(x-6,-fs*0.62,wFn(hot)+14,fs*1.24,accent,10);
 ctx.fillStyle=ink;ctx.fillText(hot,x+1,0);
 ctx.restore();ctx.restore();
}

let lastStats=null;
function paint(t){
 const tc=Math.max(0,Math.min(duration-0.001,t));
 lastStats=updateWorld(tc);
 ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
 const cap=captionAt(tc),seq=sequenceAt(tc);
 drawCaption(tc,cap);
 if($('clock'))$('clock').value=`${tc.toFixed(2)} / ${duration.toFixed(2)}`;
 if($('seek'))$('seek').value=tc;
 if($('info'))$('info').textContent=`${seq.name} · ${cap.text}`;
 return lastStats;
}

let playing=false,raf=0,lastTick=0;
function pause(){playing=false;audio.pause();cancelAnimationFrame(raf);if($('go'))$('go').textContent='Play';}
function tick(){
 if(!playing)return;
 const t=audio.currentTime;
 if(audio.ended||t>=duration){pause();return;}
 if(Math.abs(t-lastTick)>0.015){paint(t);lastTick=t;}
 raf=requestAnimationFrame(tick);
}
async function play(){
 if(playing){pause();return;}
 if(audio.ended||audio.currentTime>=duration-0.02)jump(0);
 playing=true;if($('go'))$('go').textContent='Pause';
 await audio.play();
 tick();
}
function jump(t){
 const resume=playing;pause();
 const tc=Math.max(0,Math.min(duration-0.002,t));
 if(audio)audio.currentTime=tc;
 paint(tc);
 if(resume)play().catch(console.error);
}

await initWorld();
if($('go'))$('go').onclick=()=>play().catch(console.error);
if($('prev'))$('prev').onclick=()=>{
 const cur=sequenceAt(audio.currentTime);
 const idx=Math.max(0,sequences.indexOf(cur)-1);
 jump(sequences[idx].t0);
};
if($('next'))$('next').onclick=()=>{
 const cur=sequenceAt(audio.currentTime);
 const idx=Math.min(sequences.length-1,sequences.indexOf(cur)+1);
 jump(sequences[idx].t0);
};
if($('seek'))$('seek').oninput=e=>jump(+e.target.value);
if($('speed'))$('speed').onchange=e=>{audio.playbackRate=+e.target.value;};
document.onvisibilitychange=()=>{if(document.hidden)pause();};
document.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();play().catch(console.error);}};

window.studio={
 duration,
 sequences,
 captions,
 show:t=>paint(t),
 play,
 pause,
 jump,
 checkOverlaps:checkAABBOverlaps,
 getMapData,
 frame:t=>{paint(t);return canvas.toDataURL('image/jpeg',0.95).split(',')[1];},
};

if(preview){
 paint(0);
 if($('go'))$('go').disabled=false;
}
