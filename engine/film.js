import * as T from 'three';
import {init,heading} from './direction.js';
const config=new URLSearchParams(location.search),check=config.has('check'),low=config.has('low');
const project=await (await fetch('./project.json')).json();
const [left,top,right,bottom]=project.safe, cx=(left+right)/2, cy=(top+bottom)/2;
const camera=new T.PerspectiveCamera(42,9/16,.001,75);
const world=await init(config.get('scene'),low,project);
const V=a=>new T.Vector3(...a);
function place(f){
 const {lens,points=[]}=world.pose(f);
 const [eye,focus,fov,arc,zoom,,,end]=lens;
 const v=f.v,s=.28*v+.72*v*v*(3-2*v),bend=Math.sin(Math.PI*v);
 const target=V(focus),offset=V(eye).sub(target);
 const radius=offset.length();
 offset.applyAxisAngle(V([0,1,0]),arc*s).multiplyScalar(1+(zoom-1)*s);
 offset.y+=radius*arc*.21*bend;
 if(end)target.lerp(V(end),s);
 camera.position.copy(target).add(offset);camera.fov=fov;camera.lookAt(target);
 camera.zoom=1;camera.clearViewOffset();camera.updateMatrixWorld();
 // Protect the performance and keep a separate text band above and below.
 const projected=points.map(p=>V(p).project(camera));
 let x=0,y=0;
 if(projected.length){
  const xs=projected.map(p=>360*p.x),ys=projected.map(p=>-640*p.y);
  const span=a=>Math.max(...a)-Math.min(...a),mid=a=>(Math.max(...a)+Math.min(...a))/2;
  camera.zoom=Math.min(1,(right-left-28)/span(xs),(bottom-top-222)/span(ys));
  x=mid(xs)*camera.zoom;y=mid(ys)*camera.zoom;
 }
 camera.setViewOffset(720,1280,360-cx+x,640-cy+y,720,1280);
 if(check)for(const p of points){
  const q=V(p).project(camera),px=360*(1+q.x),py=640*(1-q.y);
  if(!(Math.abs(q.z)<1&&px>=left&&px<=right&&py>=top+105&&py<=bottom-105))throw Error('Unsafe '+f.cut);
 }
 if(check)world.scene.updateMatrixWorld(true);
 if(live&&low)world.cull?.(camera,f);
}
const live=config.has('live');
let renderer,canvas,ctx;
if(!check){
 const w=+config.get('w'),h=w*16/9;
 renderer=new T.WebGLRenderer({antialias:!low,preserveDrawingBuffer:!live,alpha:false});
 renderer.setSize(w,h,false);renderer.shadowMap.enabled=!live||!low;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d',{alpha:live});
 await document.fonts.load('bold 44px "Nirmala UI"','सोना');
}

function lettering(text,y,size,color){
 const width=right-left-24;
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 ctx.font='bold '+size+'px "Nirmala UI",Arial,sans-serif';
 const ratio=Math.min(1,width/Math.max(1,ctx.measureText(text).width));
 ctx.font='bold '+Math.floor(size*ratio)+'px "Nirmala UI",Arial,sans-serif';
 ctx.lineWidth=size*.13;ctx.strokeStyle='#170d08';ctx.strokeText(text,cx,y,width);
 ctx.fillStyle=color;ctx.fillText(text,cx,y,width)
}
function overlay(f){
 if(config.has('clean'))return;
 ctx.save();ctx.scale(canvas.width/720,canvas.width/720);
 const title=heading(f);
 if(title)lettering(title,top+55,title.startsWith('₹')?78:49,'#ffcf59');
 const gradient=ctx.createLinearGradient(0,bottom-155,0,bottom+85);
 gradient.addColorStop(0,'#12090000');gradient.addColorStop(.62,'#12090094');gradient.addColorStop(1,'#12090000');
 ctx.fillStyle=gradient;ctx.fillRect(0,bottom-155,720,240);
 const color=f.accent?'#ffcf5d':'#fff8e8';
 ctx.font='bold 42px "Nirmala UI",Arial,sans-serif';
 const words=f.caption.split(' ');
 if(ctx.measureText(f.caption).width>right-left-24&&words.length>1){
  let best=1,min=Infinity;
  for(let i=1;i<words.length;i++){
   const score=Math.max(...[words.slice(0,i),words.slice(i)].map(w=>ctx.measureText(w.join(' ')).width));
   if(score<min){best=i;min=score}
  }
  lettering(words.slice(0,best).join(' '),bottom-79,39,color);
  lettering(words.slice(best).join(' '),bottom-30,39,color);
 }else lettering(f.caption,bottom-51,47,color);
 ctx.restore()
}
if(live&&low){
 // Keep the final renderer's materials untouched. Use cheap diffuse shading in motion review.
 const substitutes=new Map();
 world.scene.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial)return;
  if(!substitutes.has(m)){
   const l=new T.MeshLambertMaterial({map:m.map,color:m.color,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,vertexColors:m.vertexColors,visible:m.visible});
   l.emissive=m.emissive;l.emissiveIntensity=m.emissiveIntensity;l.name=m.name;substitutes.set(m,l);
  }
  o.material=substitutes.get(m);
 });
 world.scene.environment=null;
 world.scene.add(new T.HemisphereLight(0xfff1de,0xbc9976,.83));
}
if(live){
 document.body.style.margin='0';
 for(const layer of [renderer.domElement,canvas]){
  layer.style.cssText='position:absolute;inset:0;width:100%;height:100%';
  document.body.append(layer);
 }
 // First-use shader compilation and texture upload outside the playback clock.
 window.prime=async starts=>{
  const seen=new Set();
  for(const f of starts){
   if(seen.has(f.key)&&!['slip','dream','cat','theft','test','carry'].includes(f.cut))continue;
   seen.add(f.key);place(f);
   renderer.render(world.scene,camera);
   await new Promise(r=>setTimeout(r,0));
  }
  const gl=renderer.getContext(),fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,12));
  gl.deleteSync(fence);
 };
 window.previewPose=(f,captions)=>{
  place(f);renderer.render(world.scene,camera);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(captions)overlay(f);
 };
}
window.frame=f=>{
 if(check)throw Error('Rendering disabled during check');
 place(f);renderer.render(world.scene,camera);
 ctx.drawImage(renderer.domElement,0,0);overlay(f);return canvas.toDataURL('image/jpeg',.963).split(',')[1]
};

window.audit=data=>{
 for(const f of data){
  place(f);
  if(!camera.projectionMatrix.elements.concat(camera.matrixWorld.elements).every(Number.isFinite))throw Error(f.cut);
  if(f.v===0||f.v===1)world.scene.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(f.cut+' invalid '+o.name)});
 }
 return {poses:data.length,rendered:!!renderer};
};
window.ready=true;
