import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {makeWorld} from './world.js';
import {shots,duration,FPS} from './shots.js';
import {animate} from './motion.js';
// 3D renders at 720p; captions, labels, and logo draw crisply at output scale.
const query=new URLSearchParams(location.search),R=+(query.get('scale')??1);
const $=id=>document.getElementById(id),W=720,H=1280,canvas=$('film'),c=canvas.getContext('2d');
await Promise.all([700,800].map(w=>document.fonts.load(w+' 40px Poppins')));
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});canvas.width=W*R;canvas.height=H*R;renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const world=await makeWorld(renderer),camera=new T.PerspectiveCamera(40,W/H,.02,140);
const target=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:+(query.get('samples')??4)}),composer=new EffectComposer(renderer,target);
composer.addPass(new RenderPass(world.scene,camera));composer.addPass(new UnrealBloomPass(new T.Vector2(W/2,H/2),.26,.45,1.08));composer.addPass(new OutputPass());
const font=(n,w=800)=>c.font=`${w} ${n}px Poppins`;
const project=p=>{const v=new T.Vector3(...p).project(camera);return [(v.x+1)*W/2,(1-v.y)*H/2]};
function pill(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,h/2);c.fill()}
function outlined(s,x,y,color,width=7){c.lineJoin='round';c.lineWidth=width;c.strokeStyle='rgba(12,10,10,.84)';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)}
const logo=new Image();logo.src='/assets/logo.jpg';await logo.decode();
function overlay(s,local){
 c.textBaseline='middle';
 {const g=c.createLinearGradient(0,900,0,1280);g.addColorStop(0,'rgba(6,8,12,0)');g.addColorStop(.45,'rgba(6,8,12,.38)');g.addColorStop(1,'rgba(6,8,12,.28)');c.fillStyle=g;c.fillRect(0,900,W,380)}
 // Keep all HUD badges, pointer labels & headlines strictly inside Instagram Reels 9:16 safe area (x: 54..616, y: 185..865)
 for(const [text,color,p,k=1] of s.tags??[]){if(k<=0)continue;c.globalAlpha=k;let [x,y]=project(p);font(20,700);const w=c.measureText(text).width+28;x=Math.max(w/2+54,Math.min(W-w/2-104,x));y=Math.max(200,Math.min(860,y));pill(x-w/2,y-19,w,38,'rgba(10,12,16,.76)');c.textAlign='center';c.fillStyle=color;c.fillText(text,x,y+1);c.globalAlpha=1}
 const lk=s.labelK??1;if(s.label&&lk>0){c.globalAlpha=lk;const [rx,ry]=project(s.labelAt??s.label[1]);const x=Math.max(54,Math.min(W-104,rx)),y=Math.max(195,Math.min(865,ry));font(22);const w=c.measureText(s.label[0]).width,left=x<W/2+40,[ox,oy]=s.labelOff??[left?110:-110,-125],ex=Math.max(w/2+56,Math.min(W-w/2-104,x+ox)),ey=Math.max(210,Math.min(845,y+oy));c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey+18);c.stroke();c.fillStyle='#ffb13b';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.textAlign='center';outlined(s.label[0],ex,ey,'#fff',6);c.globalAlpha=1}
 if(s.big){c.globalAlpha=s.bigK??1;c.textAlign='center';const [head,sub,color='#ffb13b',rawSize=120]=s.big,size=Math.round(rawSize*.64),y=Math.max(215,175+size/2),g=.8+.2*(s.bigK??1);c.save();c.translate(W/2-12,y);c.scale(g,g);font(size);outlined(head,0,0,color,Math.max(8,size*.095));font(22);if(sub)outlined(sub,0,size/2+18,'#fff',6);c.restore();c.globalAlpha=1}
 if(s.note&&s.noteK>0){const lines=s.note.split('|'),h=lines.length*32+20,y=150+24*(1-s.noteK);c.globalAlpha=s.noteK;c.textAlign='center';font(23,700);const w=Math.max(...lines.map(l=>c.measureText(l).width))+44;c.fillStyle='rgba(255,248,232,.95)';c.beginPath();c.roundRect((W-w)/2,y,w,h,18);c.fill();c.fillStyle='#1c1512';lines.forEach((l,i)=>c.fillText(l,W/2,y+26+i*32));c.globalAlpha=1}
 const parts=s.caption.split('|'),weight=parts.map(p=>p.length+6),sum=weight.reduce((p,q)=>p+q);let n=0,edge=weight[0]/sum*s.sec,begin=0;while(n<parts.length-1&&local>=edge){begin=edge;n++;edge+=weight[n]/sum*s.sec}
 const pop=Math.min(1,(local-begin)/.16+(s.id==='01'?1:.25)),grow=.86+.14*(1-(1-pop)**3),bits=parts[n].split('*');let size=36;for(;size>24;size--){font(size);if(c.measureText(bits.join('')).width<560)break}
 c.save();c.globalAlpha=pop;c.translate(W/2,985);c.scale(grow,grow);c.textAlign='left';let x=-c.measureText(bits.join('')).width/2;bits.forEach((b,i)=>{outlined(b,x,0,i%2?(s.tone==='red'?'#ff5b3d':'#ffa02e'):'#fff',7);x+=c.measureText(b).width});c.restore();
 // Centered SVG/logo + @pura_scene cleanly below safe area.
 {font(21,700);const tw=c.measureText('@pura_scene').width,lw=56,x=(W-lw-10-tw)/2,by=1132;c.globalAlpha=.85;badge(x,by-lw*516/780/2,lw);c.textAlign='left';c.fillStyle='#fff8e8';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=5;c.fillText('@pura_scene',x+lw+10,by);c.shadowBlur=0;c.globalAlpha=1}
}
function badge(x,y,w){const h=w*516/780;c.save();c.beginPath();c.roundRect(x,y,w,h,w*.09);c.clip();c.drawImage(logo,x,y,w,h);c.restore()}
function draw(i,local,clean=false){
 const time=shots[i].start+local,s=animate(shots[i],local);world.apply(s,time);const [eye,look,fov]=s.cam;camera.position.set(...eye.map((v,k)=>look[k]+(v-look[k])*(s.back??1)));camera.fov=fov;if(s.shake){camera.position.x+=s.shake*Math.sin(time*83);camera.position.y+=s.shake*Math.sin(time*97)}camera.lookAt(...look);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 // Offset projection slightly so subjects clear the lower captions.
 camera.setViewOffset(W,H,0,65,W,H);composer.render();c.setTransform(R,0,0,R,0,0);c.imageSmoothingQuality='high';c.drawImage(renderer.domElement,0,0,W,H);
 if(s.flash){c.fillStyle=`rgba(${s.flashColor??'255,244,210'},${s.flash})`;c.fillRect(0,0,W,H)}
 if(!clean)overlay(s,local);return s
}
const total=Math.round(duration*FPS),show=n=>{const t=n/FPS;let i=shots.length-1;while(i&&shots[i].start>t+1e-6)i--;return draw(i,t-shots[i].start)};
let playing=false,start=0;const bar=$('bar');bar.max=total-1;
const audio=query.has('capture')?null:(()=>{const a=new Audio('/hair-wig-audio.wav');a.preload='auto';return a})();
const seek=n=>{const s=show(+n);bar.value=n;$('info').value=`Shot ${s.id}  ${(n/FPS).toFixed(1)} s`;$('voice').textContent=s.voice};
const tick=()=>{if(!playing)return;const elapsed=audio&&!audio.paused?audio.currentTime:(performance.now()-start)/1000;const n=Math.floor(elapsed*FPS);if(n>=total){playing=false;audio?.pause();return}seek(n);requestAnimationFrame(tick)};
bar.oninput=()=>{playing=false;audio?.pause();seek(bar.value);if(audio)audio.currentTime=bar.value/FPS};
$('play').onclick=()=>{playing=!playing;if(playing){const t=+bar.value/FPS;start=performance.now()-t*1000;if(audio){audio.currentTime=t;audio.play().catch(()=>{})}tick()}else{audio?.pause()}};
window.board={shots,duration,total,FPS,frame:n=>{show(n);return canvas.toDataURL('image/jpeg',.95).split(',')[1]}};
if(!query.has('capture'))seek(0);
