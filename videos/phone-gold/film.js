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
 // Let performances settle; follow objects with a straight slide instead of orbiting every subject.
 const v=f.v,ease=v*v*v*(10+v*(-15+6*v));
 const dialogue=['hero','reply','ask','friend','look','offer','shock','listening','reaction'].includes(f.cut);
 const detail=['wear','unthread','peel','reveal','screw','carry','take','test','trace'].includes(f.cut);
 const s=dialogue?1-(1-v)**3:detail?.18*v+.82*ease:ease;
 const bend=Math.sin(Math.PI*v);
 const target=V(focus),offset=V(eye).sub(target);
 const radius=offset.length();
 if(dialogue){
  offset.multiplyScalar(1+(zoom-1)*.42*s);
  offset.x+=radius*(.023*arc*s+.002*Math.sin(3.6*f.at));
  offset.y+=radius*.0018*Math.sin(4.1*f.at);
 }else if(detail){
  const side=V([offset.z,0,-offset.x]).normalize();
  offset.multiplyScalar(1+(zoom-1)*s).addScaledVector(side,radius*arc*.61*s);
 }else{
  offset.applyAxisAngle(V([0,1,0]),arc*s*.68).multiplyScalar(1+(zoom-1)*s);
  offset.y+=radius*arc*.1*bend;
 }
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
let renderer,canvas,ctx,brandImg;
if(!check){
 const w=+config.get('w'),h=w*16/9;
 renderer=new T.WebGLRenderer({antialias:!low,preserveDrawingBuffer:!live,alpha:false});
 renderer.setSize(w,h,false);renderer.shadowMap.enabled=!live||!low;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d',{alpha:live});
 await document.fonts.load('bold 44px "Nirmala UI"','Gold');
 const img=new Image();img.src='./assets/pura-logo.svg';await img.decode().catch(()=>{});if(img.complete&&img.naturalWidth)brandImg=img;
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
 if(f.cut==='walk'&&f.v<.26){
  const k=f.v/.26;
  ctx.save();ctx.globalAlpha=.63*(1-k);ctx.strokeStyle='#ffde8f';ctx.lineWidth=3;
  for(let j=0;j<23;j++){
   const a=j*2.39996,r=246+90*k+(j%4)*21;
   ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*1.35);
   ctx.lineTo(cx+Math.cos(a)*880,cy+Math.sin(a)*1050);ctx.stroke()
  }
  ctx.restore()
 }
 const title=heading(f);
 if(title){
  ctx.save();
  const pop=Math.min(1,f.v*6);
  ctx.translate(cx,top+57);if(f.cut==='walk')ctx.rotate(-.044-.09*(1-pop));ctx.scale(.87+.13*pop+.08*Math.sin(pop*Math.PI),.87+.13*pop+.08*Math.sin(pop*Math.PI));
  ctx.translate(-cx,-top-57);
  if(['walk','reply','shock','surprise','exchange','take'].includes(f.cut)){
   ctx.fillStyle='#ad2819';ctx.beginPath();ctx.roundRect(cx-197,top+14,394,79,13);ctx.fill();
   ctx.beginPath();ctx.moveTo(cx-65,top+88);ctx.lineTo(cx-89,top+112);ctx.lineTo(cx-30,top+88);ctx.fill();
  }
  lettering(title,top+55,title.startsWith('₹')?78:43,'#fff2c0');ctx.restore()
 }
 const gradient=ctx.createLinearGradient(0,bottom-155,0,bottom+85);
 gradient.addColorStop(0,'#12090000');gradient.addColorStop(.62,'#12090094');gradient.addColorStop(1,'#12090000');
 ctx.fillStyle=gradient;ctx.fillRect(0,bottom-155,720,240);
 const color=f.accent?'#ffcf5d':'#fff8e8';
 lettering(f.caption,bottom-51,45,color);
 // Transparent SVG square logo icon + @pura_scene at bottom center (12.5% above bottom).
 ctx.save();
 ctx.globalAlpha=.78;
 ctx.font='bold 24px "Nirmala UI",Arial,sans-serif';
 const tag='@pura_scene',tw=ctx.measureText(tag).width,sz=brandImg?44:0,gap=brandImg?10:0;
 const bw=sz+gap+tw,bx=cx-bw/2,by=1120;
 ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=4;ctx.shadowOffsetY=1;
 if(brandImg){
  ctx.drawImage(brandImg,bx,by-sz/2,sz,sz);
 }
 ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.fillStyle='#fff8e8';ctx.fillText(tag,bx+sz+gap,by);
 ctx.restore();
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
   if(seen.has(f.key)&&!['slip','dream','dog','section','test','carry','intake'].includes(f.cut))continue;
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
  place(f);world.validate(f);
  if(!camera.projectionMatrix.elements.concat(camera.matrixWorld.elements).every(Number.isFinite))throw Error(f.cut);
  if(f.v===0||f.v===1)world.scene.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(f.cut+' invalid '+o.name)});
 }
 return {poses:data.length,rendered:!!renderer};
};
window.ready=true;

