import * as T from 'three';
import {init,heading} from './direction.js';

const config=new URLSearchParams(location.search),check=config.has('check'),low=config.has('low');
const project=await (await fetch('./project.json')).json();
const [left,top,right,bottom]=project.safe,cx=(left+right)/2,cy=(top+bottom)/2;
const camera=new T.PerspectiveCamera(42,9/16,.001,90);
const world=await init(config.get('scene'),low,project);
const V=a=>new T.Vector3(...a);

function place(f){
 const {lens,points=[]}=world.pose(f);
 const [eye,focus,fov,arc,zoom,,,end]=lens;
 const v=f.v,ease=v*v*v*(10+v*(-15+6*v));
 const target=V(focus),offset=V(eye).sub(target);
 const radius=offset.length();
 offset.applyAxisAngle(V([0,1,0]),arc*ease*.68).multiplyScalar(1+(zoom-1)*ease);
 offset.y+=radius*arc*.08*Math.sin(Math.PI*v);
 if(end)target.lerp(V(end),ease);

 // Handheld Perlin-like organic noise (reduced on emotional close-ups)
 const calm=['hookPush','rajuFreeze','heroPour'].includes(f.cut)?0.2:1.0;
 const hx=calm*(.004*Math.sin(f.at*4.3)+.002*Math.cos(f.at*9.1));
 const hy=calm*(.003*Math.cos(f.at*3.7)+.002*Math.sin(f.at*7.9));
 camera.position.copy(target).add(offset).add(new T.Vector3(hx,hy,0));

 // Dolly zoom (vertigo) on rajuFreeze
 camera.fov=f.cut==='rajuFreeze'?fov+12*ease:fov;
 camera.lookAt(target);
 camera.zoom=1;camera.clearViewOffset();camera.updateMatrixWorld();

 const projected=points.map(p=>V(p).project(camera));
 let x=0,y=0;
 if(projected.length){
  const xs=projected.map(p=>360*p.x),ys=projected.map(p=>-640*p.y);
  const span=a=>Math.max(.001,Math.max(...a)-Math.min(...a)),mid=a=>(Math.max(...a)+Math.min(...a))/2;
  camera.zoom=Math.min(1,(right-left-28)/span(xs),(bottom-top-222)/span(ys));
  x=mid(xs)*camera.zoom;y=mid(ys)*camera.zoom;
 }
 camera.setViewOffset(720,1280,360-cx+x,640-cy+y,720,1280);
 if(check)world.scene.updateMatrixWorld(true);
}

const live=config.has('live');
let renderer,canvas,ctx;
if(!check){
 const w=+config.get('w'),h=w*16/9;
 renderer=new T.WebGLRenderer({antialias:!low,preserveDrawingBuffer:!live,alpha:false});
 renderer.setSize(w,h,false);renderer.shadowMap.enabled=!live||!low;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d',{alpha:live});
 await document.fonts.load('bold 44px "Nirmala UI"','Gold');
}

function drawCaptionLine(text,y,size,baseColor,highlight){
 const width=right-left-24;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.font=`bold ${size}px "Nirmala UI",Arial,sans-serif`;
 const ratio=Math.min(1,width/Math.max(1,ctx.measureText(text).width));
 const fSize=Math.floor(size*ratio);
 ctx.font=`bold ${fSize}px "Nirmala UI",Arial,sans-serif`;
 ctx.lineWidth=fSize*.14;ctx.strokeStyle='#150c07';ctx.strokeText(text,cx,y,width);
 ctx.fillStyle=baseColor;ctx.fillText(text,cx,y,width);
 // Highlight keyword in yellow if present
 if(highlight&&text.toLowerCase().includes(highlight.toLowerCase())){
  const idx=text.toLowerCase().indexOf(highlight.toLowerCase());
  const fullW=ctx.measureText(text).width;
  const preW=ctx.measureText(text.slice(0,idx)).width;
  const kw=text.slice(idx,idx+highlight.length);
  const kwW=ctx.measureText(kw).width;
  ctx.textAlign='left';
  const startX=cx-fullW/2+preW;
  ctx.strokeText(kw,startX,y);
  ctx.fillStyle='#ffd24c';ctx.fillText(kw,startX,y);
  ctx.textAlign='center';
 }
}

function overlay(f){
 if(config.has('clean'))return;
 ctx.save();ctx.scale(canvas.width/720,canvas.width/720);

 // Top progress strip: Collect -> Filter -> Heat -> React -> Fuel -> Bus
 const steps=['Collect','Filter','React','Settle','Blend','Bus'];
 const sw=(right-left-20)/steps.length;
 ctx.font='bold 14px "Nirmala UI",Arial,sans-serif';
 steps.forEach((label,i)=>{
  const sx=left+10+i*sw,active=i<=f.step;
  ctx.fillStyle=active?'rgba(255,200,72,0.9)':'rgba(255,255,255,0.22)';
  ctx.beginPath();ctx.roundRect(sx,top-24,sw-5,6,3);ctx.fill();
  ctx.fillStyle=active?'#ffe394':'rgba(255,255,255,0.55)';
  ctx.textAlign='center';ctx.fillText(label,sx+(sw-5)/2,top-34);
 });

 // Step / beat headline badge
 const title=heading(f);
 if(title){
  ctx.save();
  const pop=Math.min(1,f.v*7);
  ctx.translate(cx,top+54);
  ctx.scale(.88+.12*pop+.06*Math.sin(pop*Math.PI),.88+.12*pop+.06*Math.sin(pop*Math.PI));
  ctx.translate(-cx,-top-54);
  ctx.fillStyle='#ad2819';ctx.beginPath();ctx.roundRect(cx-185,top+16,370,68,12);ctx.fill();
  drawCaptionLine(title,top+50,38,'#fff2c0','');
  ctx.restore();
 }

 // Bottom gradient + 1-2 line captions with keyword highlight
 const grad=ctx.createLinearGradient(0,bottom-155,0,bottom+85);
 grad.addColorStop(0,'#12090000');grad.addColorStop(.62,'#12090094');grad.addColorStop(1,'#12090000');
 ctx.fillStyle=grad;ctx.fillRect(0,bottom-155,720,240);
 const color='#fff8e8';
 ctx.font='bold 42px "Nirmala UI",Arial,sans-serif';
 const words=f.caption.split(' ');
 if(ctx.measureText(f.caption).width>right-left-24&&words.length>1){
  let best=1,min=Infinity;
  for(let i=1;i<words.length;i++){
   const score=Math.max(...[words.slice(0,i),words.slice(i)].map(w=>ctx.measureText(w.join(' ')).width));
   if(score<min){best=i;min=score}
  }
  drawCaptionLine(words.slice(0,best).join(' '),bottom-79,38,color,f.highlight);
  drawCaptionLine(words.slice(best).join(' '),bottom-30,38,color,f.highlight);
 }else{
  drawCaptionLine(f.caption,bottom-51,44,color,f.highlight);
 }

 // Poll sticker "Sahi / Galat?" on rajuPollFreeze
 if(f.cut==='rajuPollFreeze'){
  ctx.save();
  ctx.fillStyle='rgba(25,18,14,0.88)';
  ctx.beginPath();ctx.roundRect(cx-155,top+110,310,74,14);ctx.fill();
  ctx.strokeStyle='#ffd24c';ctx.lineWidth=3;ctx.stroke();
  drawCaptionLine('Chintu: Sahi / Galat?',top+147,28,'#ffd24c','');
  ctx.restore();
 }

 // 2-frame transition flash on beat entry only
 if(f.u<0.025&&['filter','settle','highway'].includes(f.key)){
  ctx.fillStyle=`rgba(255,248,225,${0.42*(1-f.u/0.025)})`;
  ctx.fillRect(0,0,720,1280);
 }
 ctx.restore();
}

if(live){
 document.body.style.margin='0';
 for(const layer of [renderer.domElement,canvas]){
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%';
  document.body.append(layer);
 }
 window.prime=async starts=>{
  for(const f of starts){place(f);renderer.render(world.scene,camera);await new Promise(r=>setTimeout(r,0))}
 };
 window.previewPose=(f,captions)=>{
  place(f);renderer.render(world.scene,camera);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(captions)overlay(f);
 };
}

window.audit=frames=>{
 for(const f of frames)place(f);
 return {rendered:false,poses:frames.length};
};
window.frame=f=>{
 place(f);renderer.render(world.scene,camera);
 ctx.drawImage(renderer.domElement,0,0);overlay(f);
 return canvas.toDataURL('image/jpeg',.94).split(',')[1];
};
window.ready=true;
