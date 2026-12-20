import {tailor,hair} from './tailor.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {chintuDog} from './chintu-v3.js';
const live=!!document.getElementById('stage');
const renderer=new T.WebGLRenderer({antialias:!live,preserveDrawingBuffer:!live,alpha:true});
const refs={notes:[]};
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
const hdr=await new HDRLoader().loadAsync('/assets/sunset.hdr');hdr.mapping=T.EquirectangularReflectionMapping;
const loader=new GLTFLoader(),bank={},V=(...p)=>new T.Vector3(...p),{PI,sin,cos}=Math;
let scene,cam,seed;
function node(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(g,geo,c,x,y,z,metal=0){
 const a=new T.Mesh(geo,c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:metal,roughness:metal?.34:.73}));
 g.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;return a
}
const box=(g,c,x,y,z,w,h,d,m)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z,m);
const cyl=(g,c,x,y,z,r,h,m)=>mesh(g,new T.CylinderGeometry(r,r,h,48),c,x,y,z,m);
const ball=(g,c,x,y,z,w,h,d)=>{const a=mesh(g,new T.SphereGeometry(1,24,16),c,x,y,z);a.scale.set(w,h,d);return a};
const tube=(g,c,r,...points)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),25,r,8,false),c,0,0,0);
function light(c,p,x,y,z){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l}
function aim(eye,look,fov=32){cam=new T.PerspectiveCamera(fov,renderer.domElement.width/renderer.domElement.height,.005,120);cam.position.set(...eye);cam.lookAt(...look)}
async function model(id,x=0,y=0,z=0,turn=0){
 if(!bank[id])bank[id]=(await loader.loadAsync('/models/'+id+'.glb')).scene;
 const o=clone(bank[id]);scene.add(o);o.position.set(x,y,z);o.rotation.y=turn;
 o.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
 let a=m.material=m.material.clone();
 if(/short0|ponytail|eyebrow|beard|moustache/.test(a.name)){a.alphaTest=.37;a.transparent=false;a.side=T.DoubleSide;a.color.setHex(0x29211c)}
 if(/Skin/.test(a.name)){a.roughness=.62;a.color.multiplyScalar(1.22)}
 if(/Glass/.test(a.name)){a.transparent=true;a.opacity=.26;a.depthWrite=false}
 });return o
}
async function person(id,x=0,z=0,yaw=0,height=1.75){
 const root=await model(id,x,0,z,yaw),b={};
 root.traverse(o=>{if(o.isBone)b[o.name.replace(/^mixamorig:?/,'')]=o});
 const bounds=new T.Box3().setFromObject(root,true);
 root.scale.multiplyScalar(height/(bounds.max.y-bounds.min.y));root.position.y=-bounds.min.y*height/(bounds.max.y-bounds.min.y);
 root.updateMatrixWorld(true);
 for(let side of ['Right','Left']){
  const joint=b[side+'Arm'],el=b[side+'ForeArm'];
  if(!joint||!el)continue;
  steer(joint,el,V(side==='Right'?-.18:.18,-1,.045).applyAxisAngle(V(0,1,0),yaw));
  steer(el,b[side+'Hand'],V(side==='Right'?.07:-.07,-1,.28).applyAxisAngle(V(0,1,0),yaw))
 }
 tailor(root,id);
 const head=b.Head.getWorldPosition(V());
 outfit(id,root,height,head);if(renderer.domElement.height===800)hair(root,id,scene);
 return {root,b,head}
}
function steer(a,b,dir){
 const curr=b.getWorldPosition(V()).sub(a.getWorldPosition(V())).normalize();
 const rot=new T.Quaternion().setFromUnitVectors(curr,dir.normalize());
 a.quaternion.copy(a.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rot).multiply(a.getWorldQuaternion(new T.Quaternion())));
 a.updateWorldMatrix(true,true)
}
function dog(x,y,z,angle){
 const d=chintuDog(scene);d.update('markCart','chintuSniff',.22,0,.3);d.root.position.set(x,y,z);d.root.rotation.y=angle;
 return d.root
}
const cast=['worker_b','bus_conductor','sunil','raju','imran','sheela','worker_a','supervisor','bus_driver','chintu'];
window.draw=async id=>{
 seed=95;scene=new T.Scene();scene.environment=hdr;scene.environmentIntensity=.38;
 if(id.startsWith('study')){
  renderer.setSize(840,760);scene.environmentIntensity=.78;
  await (await import('./study.js')).study(id.slice(5),{scene,aim,light,ball,box,tube,ring,cyl,mesh,node,snack,pavementShadow,rand});
  renderer.render(scene,cam);return renderer.domElement.toDataURL().split(',')[1]
 }
 if(id.startsWith("s_")||id.startsWith("wav_")){
 renderer.setSize(504,896);scene.environmentIntensity=.64;
 const key=light(0xffefd4,2.38,-3,5,3);key.castShadow=true;key.shadow.mapSize.setScalar(1536);key.shadow.normalBias=.001;
 scene.add(new T.HemisphereLight(0xfffaf0,0xd6ac89,.7));light(0xffda9f,1.9,1,2,-3);
 if(id.startsWith("wav_"))await wavFrame(+id.slice(4));else await board(+id.slice(2));renderer.render(scene,cam);return renderer.domElement.toDataURL().split(',')[1]
 }
 const portrait=cast.includes(id),night=id.startsWith('night');
 renderer.setSize(portrait?720:810,portrait?800:1080);
 renderer.toneMappingExposure=portrait?1.06:1;
 const sun=light(0xffebd8,night?.35:portrait?2.6:2.35,-4.9,3.15,3.1);
 scene.add(new T.HemisphereLight(0xfff8e8,0xcda083,night?.48:portrait?.46:.7));light(0xffcf8d,night?1:2.45,2,2,-3);
 if(portrait){
  const y=id==='chintu'?.44:1.55;sun.target.position.y=y;scene.add(sun.target);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(1536);Object.assign(sun.shadow.camera,{top:.68,bottom:-.68,left:-.68,right:.68,near:.05,far:14});sun.shadow.normalBias=.001;sun.shadow.bias=-.00009;

  if(id==='chintu'){chintuDog(scene,'stand','tilt');aim([.95,.63,.385],[.331,.573,0],38)}
  else{
   let n=cast.indexOf(id),a=await person(id,0,0,[.21,-.39,.36,-.15,-.36,.08,.46,-.13,.33][n]);
   const h=a.head.y;
   console.log(id,h);
   aim([0,h+.065,1.55],[0,h-.121,.03],32)
  }
 }else{
  sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);Object.assign(sun.shadow.camera,{top:5,bottom:-5,left:-5,right:5,near:.15,far:22});sun.shadow.normalBias=.002;sun.shadow.bias=-.00018;
  await stage(id)
 }
 renderer.render(scene,cam);return renderer.domElement.toDataURL().split(',')[1]
};
function label(g,text,sub,x,y,z,w,h,bg='#8b261c',fg='#fff1c8'){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);
 const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(12,12,1000,c.height-24);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
 ctx.font='900 '+Math.floor(c.height*(sub?.44:.61))+'px Arial';ctx.fillText(text,512,c.height*(sub?.36:.53),936);
 if(sub){ctx.font='bold '+Math.floor(c.height*.205)+'px Arial';ctx.fillText(sub,512,c.height*.79,920)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)
}
function outfit(id,root,h,head){
 const g=node(scene,root.position.x,0,root.position.z);g.rotation.y=root.rotation.y;g.scale.setScalar(h/1.75);
 const base=head.y*1.75/h;
 let iris;
 root.traverse(m=>{
  if(!m.isMesh)return;
  const name=m.material.name;
  if(id==='raju'&&name.endsWith('_Hat')||['supervisor','worker_a'].includes(id)&&name.includes('moustache')||id==='worker_b'&&name.includes('beard'))m.visible=false;
  if(id==='raju'&&name.includes('short03')){
  const p=m.geometry.attributes.position;let z=-100;
  for(let i=0;i<p.count;i++)z=Math.max(z,p.getZ(i));
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.051*T.MathUtils.smoothstep(p.getZ(i),z-.065,z))
  p.needsUpdate=true;
  }
  if(id==='worker_b'&&name.endsWith('_Hat')){m.material.map=null;m.material.color.setHex(0xf4f3ee)}
  if(id==='supervisor'&&name.includes('short04'))m.material.color.setHex(0x99938e);
  if(/high-poly/.test(name))iris=new T.Box3().setFromObject(m,true).getCenter(V());
  if(['imran','bus_driver'].includes(id)&&/short0/.test(name))m.visible=false;
  if(/_Hat|_Visor/.test(name)&&['imran','bus_driver'].includes(id))m.visible=false;
 });
 const eye=iris?g.worldToLocal(iris):V(0,base+.064,.1);
 if(id==='worker_b')for(const j of [-1,1])for(let l=0;l<8;l++)tube(g,0x2a1914,.002,[0,eye.y-.045-l*.001,.158],[j*.018,eye.y-.047-l*.001,.155],[j*.031,eye.y-.058-l*.001,.141]);
 if(id==='sunil'||id==='bus_conductor'){
 for(let k=-3;k<=3;k++)tube(g,id==='sunil'?0x201e1c:0x583622,.005,[.16+k*.005,base-.041,0],[.12+k*.005,base-.087,.134],[.02+k*.005,base-.21,.183],[-.16+k*.005,base-.47,.179]);
 if(id==='bus_conductor')label(g,'CITY BUS','',-.096,base-.104,.149,.091,.026,'#303437')
 }
 if(id==='worker_a')ball(g,0xaf1e18,0,eye.y+.031,.01,.11,.019,.132);
 console.log(id+' eyes '+eye.toArray().map(x=>x.toFixed(2)));
 if(['imran','bus_driver'].includes(id)){
  const col=id==='bus_driver'?0x70523a:0xf9f4dd;
  const band=node(g,0,eye.y+.052,eye.z-.107);
  ball(band,col,0,.02,0,.105,.081,.126);
  const cap=cyl(band,col,0,.003,0,.105,.06);cap.scale.z=1.23;
  if(id==='raju'){band.rotation.z=.066;band.scale.y=.83;band.scale.x=1.04}
  if(id==='bus_driver'){ball(band,0x38261a,0,-.022,.105,.104,.009,.085);label(band,'DEPOT','',0,.011,.132,.081,.033,'#453628')}
  if(id==='imran')band.scale.y=.79;
  if(id==='imran')for(let j=0;j<3;j++){const t=mesh(band,new T.TorusGeometry(.1055,.0016,6,50),0xd2b989,0,-.017+j*.008,0);t.rotation.x=PI/2;t.scale.y=1.235}
 }
 if(id==='raju'){
  for(let j=0;j<15;j++){
   const x=-.198+j*.007,c=j%6<2?0xfdd9b3:0xb92c21;
   tube(g,c,.006,[x,base-.061,-.07],[x,base-.026,.01],[x,base-.053,.088],[x+.01,base-.17,.143],[x+.017,base-.35,.169])
  }
  for(let j=0;j<14;j++)tube(g,0xffbd88,.0016,[-.197,base-.108-j*.017,.14+j*.002],[-.137,base-.108-j*.017,.15+j*.002],[-.082,base-.108-j*.017,.14+j*.002]);
 }
 if(id==='sheela'||id==='raju'){
  ball(g,id==='raju'?0xd43a18:0x870d0d,0,eye.y+.034,eye.z+.023,.005,id==='raju'?.013:.005,.004);
  if(id==='sheela')for(let s of [-1,1])ball(g,0xffb335,s*.079,eye.y-.054,eye.z-.071,.009,.017,.009)
 }
 if(id==='imran'||id==='supervisor'){
  for(let s of [-1,1])tube(g,id==="supervisor"?0xb7291c:0x234b8c,.005,[s*.062,base-.063,-.037],[s*.059,base-.071,.036],[s*.071,base-.093,.105],[0,base-.205,.151]);
  label(g,id==='imran'?'UCO':'LAB','STAFF',0,base-.246,.16,.072,.084,'#e8e6d8','#17495c')
 }
 if(id==='supervisor'||id==='bus_driver'){
  for(let s of [-1,1]){
   const t=mesh(g,new T.TorusGeometry(.034,.0027,8,40),0x34332d,s*.039,eye.y,eye.z+.026);t.scale.y=.76;
   tube(g,0x252928,.0028,[s*.073,eye.y,.125],[s*.083,eye.y,.067],[s*.08,eye.y,.002])
  }
  box(g,0x262324,0,eye.y+.005,eye.z+.026,.015,.004,.004)
 }
 if(id==='worker_a'){
  label(g,'PLANT A','',.094,base-.102,.14,.095,.029,'#112f3a');
  
 }
 if(id==='sheela'){
  for(let i=0;i<42;i++){
   const t=i/41;ball(g,0xffbc34,.162*(t-.5),base-.052-.066*sin(PI*t),.109+.031*sin(PI*t),.0026,.0031,.003)
  }
  ball(g,0xd49a21,0,base-.124,.14,.01,.012,.003)
 }
 if(id==='bus_driver'||id==='imran'){
  for(let j=0;j<4;j++)ball(g,0x847968,0,base-.08-j*.06,.14,.004,.004,.003)
 }
 if(id==='sunil')label(g,'GULLY','11',.087,base-.105,.129,.072,.056,'#862a1d')
}
const rand=()=>((seed=seed*16807%2147483647)/2147483647);
async function tex(name,repeat){
 const map=await new T.TextureLoader().loadAsync('/assets/'+name+'Diffuse.jpg');
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
const lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
function lamp(g,color,i,x,y,z,r){
 const l=new T.PointLight(color,i,r);g.add(l);l.position.set(x,y,z);return l
}
function ring(g,c,x,y,z,r,t,flat=true){
 const m=mesh(g,new T.TorusGeometry(r,t,10,60),c,x,y,z,.58);m.rotation.x=flat?PI/2:0;return m
}
function can(x,z,id='UCO 07'){
 const g=node(scene,x,0,z);pavementShadow(x,z,.75,.72);
 cyl(g,0x0e5680,0,.342,0,.225,.67,.14);
 for(let y of [.028,.143,.537,.67])ring(g,0x153442,0,y,0,.223,.012);
 cyl(g,0x202931,0,.686,0,.218,.018);
 cyl(g,0xdc7724,.123,.708,0,.044,.025);
 label(g,id,'USED COOKING OIL',0,.36,.228,.307,.17,'#f1e4c2','#192835');
 return g
}
function foliage(g,x,y,z){
 for(let j=0;j<36;j++){
  const a=j*2.4,k=.08+.33*rand(),v=ball(g,[0x536221,0x2c4c23,0x818629][j%3],x+cos(a)*k,y+rand()*.44,z+sin(a)*k,.067,.24,.038);
  v.rotation.set(rand(),a,rand()*2-1);
 }
}
async function street(night){
 scene.background=new T.Color(night?0x303d65:0xffe5bd);scene.fog=new T.FogExp2(night?0x3b3454:0xffe8b9,.046);
 const ground=new T.MeshStandardMaterial({map:await tex('cobblestone_floor_03',[11,10]),color:0xb8a386});
 box(scene,ground,0,-.064,0,25,.12,23);
 const map=await tex('clay_plaster',[2,2]);
 for(let j=-3;j<=3;j++){
  const x=j*3.5;
  const paint=new T.MeshStandardMaterial({map,color:[0xd8ab71,0x78a3a0,0xdb8953,0xe8bf8d][(j+4)%4]});
  box(scene,paint,x,3,-4,3.49,6,3);
  box(scene,j%2?0x23444d:0x7b3921,x,1.2,-2.45,2.93,2.4,.1);
  for(let i=0;i<34;i++)box(scene,0x1b1c21,x,i*.07,-2.385,2.93,.012,.018);
  label(scene,['CHAI GHAR','NAVEEN STORES','JANTA CYCLES','SHARMA & SONS'][(j+5)%4],'SADAR BAZAAR',x,2.68,-2.37,3.14,.56,j%2?'#12534c':'#762920');
  box(scene,0x8a5e36,x,3.08,-2.19,3.54,.14,.97);
  for(let k of [-1,1]){
   box(scene,0x31332a,x+k*.74,4.2,-2.47,.89,1.55,.18);
   for(let i=0;i<8;i++)box(scene,0x7a6341,x+k*.74,3.62+i*.153,-2.36,.85,.032,.052);
  }
  for(let i=0;i<16;i++)box(scene,0x303435,x-1.48+i*.19,3.49,-1.77,.024,.67,.026);
  box(scene,0x353333,x,3.83,-1.77,3.08,.043,.043);
  if(j%2)foliage(scene,x+.55,3.21,-1.83);
 }
 for(let i=0;i<6;i++)tube(scene,0x2e231a,.009,[-11,4+i*.12,-1],[-1,3.19+i*.069,-1.16],[8,4.8,-.86]);
 for(let j of [-1,1]){
  cyl(scene,0x975231,1.84*j,.166,-.16,.205,.34);foliage(scene,1.84*j,.33,-.16);
 }
 if(!live)neem(-2.377,-.78,1.235);
 if(!live)neem(3.38,-.98,1.054);
 stallDetail();
 const stall=await model('samosa_stall',0,0,0,PI);
 const woodMap=await tex('oak_wood_planks',[2,2]);
 stall.traverse(o=>{if(!o.isMesh)return;const m=o.material;
 if(m.name==='StallBlue'||m.name==='StallWood'){m.map=woodMap;m.color.set(m.name==='StallBlue'?0x417c90:0xa27146);m.roughness=.73}
 if(['ChutneyRed','ChutneyGreen','BlackOil'].includes(m.name)){
 const b=new T.Box3().setFromObject(o,true),v=b.getCenter(V()),r=b.getSize(V()).x*.5;
 const green=m.name==='ChutneyGreen',fry=m.name==='BlackOil';
 if(r<.5){o.visible=false;surface(scene,v.x,b.max.y+.001,v.z,r,fry?0x401b04:green?0x4d8617:0xae3610,fry?'oil':green?'green':'red')}
 }
 if(m.name==='SamosaGold')o.visible=false;
 });
 label(scene,'RAJU SAMOSA CENTER','GARAM GARAM    /    @pura_scene',0,2.28,.619,2.44,.46);
 for(let i=0;i<35;i++){
  const x=(i-17)*.067,y=2.055-.135*Math.abs(cos(x*4));
  ball(scene,i%4?0xf49713:0xc5461a,x,y,.575,.041,.05,.045);
 }
 for(let j of [-1,1]){
  const x=j*.94;
  tube(scene,0x202124,.005,[x,2.13,.56],[x,1.89,.56]);
  ball(scene,lit(0xffefb6),x,1.86,.56,.033,.055,.033);
  lamp(scene,0xffbb55,night?1.9:.18,x,1.8,.68,2.65);
 }
 if(night){
  scene.environmentIntensity=.17;scene.children.filter(m=>m.isDirectionalLight||m.isHemisphereLight).forEach(l=>{l.color.set(0x93a9ff);l.intensity*=.57});
  lamp(scene,0xffac55,6,1.5,2.3,2.74,6);lamp(scene,0x78bfff,6,3,2.4,-.67,5)
 }
}
async function snack(x,y,z,s=1){
 const a=await model('samosa',x,y,z,PI*.9);a.scale.setScalar(s);
 let base;
 a.traverse(o=>{if(o.isMesh){o.material.color.set(0xb4560f);o.material.roughness=.84;if(!base||o.geometry.attributes.position.count>base.geometry.attributes.position.count)base=o}});
 const sampler=new MeshSurfaceSampler(base).setRandomGenerator(rand).build();
 const crust=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.78}),2500);
 const dummy=new T.Object3D();
 for(let j=0;j<2500;j++){
  const n=V();sampler.sample(dummy.position,n);
  const r=.00017+.00125*rand()**3;
  dummy.scale.set(r,r*.86,r*.55);dummy.quaternion.setFromUnitVectors(V(0,0,1),n.normalize());dummy.updateMatrix();
  crust.setMatrixAt(j,dummy.matrix);crust.setColorAt(j,new T.Color([0xb65a10,0x9a410b,0xe18924,0xdf8219,0xc06a2c][j%5]))
 }
 base.add(crust);
 return a
}
function sprinkle(x,y,z,r){
 for(let i=0;i<64;i++){
  const t=2.4*i,k=r*rand();
  const a=mesh(scene,new T.IcosahedronGeometry(.002+rand()*.003),i%4?0xcd7420:0xffc76a,x+k*cos(t),y+.002,z+k*sin(t));a.scale.x=1.6;
 }
}
function barrel(g,x,z){
 cyl(g,0x42525b,x,.4,z,.28,.8,.67);
 for(let y of [.04,.22,.63,.78])ring(g,0x81908c,x,y,z,.28,.011)
}
async function factory(){
 scene.background=new T.Color(0x405564);scene.environmentIntensity=.43;
 scene.children.filter(o=>o.isDirectionalLight).forEach(l=>l.color.set(0xe3f2ff));
 box(scene,new T.MeshStandardMaterial({map:await tex('clay_plaster',[4,3]),color:0x818d89}),0,-.055,0,16,.1,12);
 box(scene,0x314147,0,2.5,-2.2,15,5,.1);
 for(let i=-5;i<=5;i++){
  box(scene,0x839196,i*1.1,2.4,-2.1,.08,4.8,.12,.48);
  for(let k=0;k<3;k++)box(scene,lit(0x91bdc3),i*1.1+.54,2.15+k*.45,-2.09,.98,.4,.04);
 }
 for(let i=0;i<4;i++){
  tube(scene,i===1?0xdca124:0x8b9b9d,.052,[-6,1.27+i*.15,-1.87],[4,1.27+i*.15,-1.87]);
  box(scene,lit(0xe2ffff),i*2-3,3.78,-.3,1.6,.08,.12)
 }
 for(let i=0;i<3;i++)barrel(scene,-3.2+i*.68,-1.26);
 for(let j of [-1,1])box(scene,0xe5af29,0,.003,1.76+j*.082,11,.004,.042);
}
async function stage(id){
 if(['stall','plate','sniff','wheel','nightPickup','nightLoad'].includes(id)){
  await street(id.startsWith('night'));
  if(id==='stall'||id.startsWith('night')){
   for(let i=0;i<10;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  }
  const r=await person('raju',id==='nightPickup'?1.51:-.24,id==='nightPickup'?.04:-.63,id==='nightPickup'?.47:.04,1.79);
  if(id==='stall'){
   await person('sunil',1.19,1.13,-1.1,1.71);
   dog(-.51,.006,1.05,-.25);aim([1.16,1.54,6.03],[.035,1.26,.38],43)
  }
  if(id==='plate'){
   const g=node(scene,.1,1.06,1.34);g.rotation.x=.44;g.rotation.z=-.25;
   cyl(g,0x909ea1,0,0,0,.15,.012,.77);ring(g,0xd5d9da,0,.011,0,.143,.008);
   for(let j=0;j<2;j++){cyl(g,0xa6abab,-.076,.029,j*.095-.05,.041,.043,.65);ring(g,0xd8d2c1,-.076,.053,j*.095-.05,.04,.002);
    surface(g,-.076,.052,j*.095-.05,.039,j?0x64962b:0xaf3412,j?'green':'red')}
   const sn=await snack(.226,1.003,1.425,1.65);sn.rotation.z=-.51;sprinkle(.232,.964,1.458,.086);
   aim([.32,1.348,1.848],[.156,1.046,1.36],42)
  }
  if(id==='sniff'||id==='wheel'){
   const sniff=id==='sniff',d=chintuDog(scene,sniff?'sniff':'mark');d.update('markCart',sniff?'chintuSniff':'cartMark',.7,.64,.31);d.root.position.set(sniff?-.469:-.76,0,.96);d.root.rotation.y=sniff?-.48:-.1;
   
   pavementShadow(sniff?-.469:-.76,.96,.98,.44,.66);pavementShadow(-.132,1.183,.17,.13,.75);
   if(!sniff){
    tube(scene,0xe9c673,.0026,[-.977,.301,.983],[-1.074,.26,.834],[-1.078,.164,.577]);
    for(let j=0;j<12;j++)ball(scene,0xedce80,-1.08+.034*sin(j),.15+.021*cos(j*1.3),.59+rand()*.01,.003,.004,.003)
   }
   refs.food=await snack(-.036,0,1.212,.97);refs.dog=d;refs.crumbs=scene.children.length;sprinkle(-.132,0,1.183,.19);
   aim(sniff?[.58,.24,2.03]:[-.53,.39,3.08],sniff?[-.22,.203,1.143]:[-.75,.4,.86],sniff?35:39)
  }
  if(id==='nightPickup'||id==='nightLoad'){
   vanDetail(await model('ape_van',2.68,0,.47,-.47));
   if(id==='nightPickup'){
    const courier=await person('imran',2.15,.991,-.91);
    refs.seller=r;refs.courier=courier;
    gesture(r,'Left',V(1.72,1.19,.292));gesture(courier,'Right',V(1.888,1.213,.535));
    for(let j=0;j<4;j++){
     const note=node(scene,1.806+.009*j,1.218+.007*j,.413);
     refs.notes.push(note);note.rotation.y=-.5+j*.14;note.rotation.x=.84;
     box(note,0xdac67a,0,0,0,.1,.003,.177);
     box(note,0xefa884,0,.002,0,.102,.001,.044);
     const print=label(note,'₹','',0,.004,0,.091,.16,'#618476','#f8ecd1');
     print.rotation.x=-PI/2;print.material.side=T.DoubleSide;
     for(let k of [-1,1])box(note,0xf1d9aa,0,.005,.069*k,.096,.001,.006);
    }
    const canister=can(1.551,.973);
    if(live){
     canister.children.filter(c=>c.position.y>.677).forEach(c=>c.visible=false);
     surface(canister,0,.686,0,.21,0x391903,'oil');
     for(let i=0;i<46;i++)ball(canister,0x95602e,.166*cos(2.4*i),.69,.166*sin(2.4*i),.006,.003,.006)
    }
    lamp(scene,0xffd6a5,1.35,1.78,1.799,1.5,2.9);
    aim([.851,1.422,3.786],[1.802,.936,.584],39)
   }else{
    can(1.46,1.52);can(2,1.3,'UCO 08');await person('imran',2.42,1.57,-.21);
    aim([5.96,1.56,4.54],[2.66,.951,.77],42)
   }
  }
  return
 }
 await plantStage(id)
}
function vessel(x,z){
 const g=node(scene,x,0,z);
 for(let i of [-1,1])cyl(g,0x455567,i*.34,.25,0,.038,.5,.6);
 cyl(g,0x356072,0,.28,0,.44,.128,.7);
 cyl(g,0x356072,0,1.59,0,.44,.132,.7);
 for(const y of [.22,.354,1.52,1.65]){
  ring(g,0x8398a0,0,y,0,.425,.022);
  for(let j=0;j<14;j++)cyl(g,0xa0aba3,.425*cos(j*.449),y+.013,.425*sin(j*.449),.014,.023,.75)
 }
 for(const side of [-1,1])cyl(g,0x729798,side*.398,.949,0,.024,1.17,.71);
 const glass=new T.MeshStandardMaterial({transparent:true,opacity:.119,color:0x74efff,metalness:.3,depthWrite:false});
 cyl(g,glass,0,.937,0,.408,1.177);
 cyl(g,0x764225,0,.495,0,.391,.28,.24);
 const oil=new T.MeshStandardMaterial({color:0xffa40e,roughness:.2,metalness:.37,emissive:0x9f4203,emissiveIntensity:.68});
 cyl(g,oil,0,1.01,0,.39,.742);
 for(let j=0;j<80;j++){
  const a=j*2.4,s=.002+.009*rand();
  ball(g,0xffdb62,.389*cos(a),.66+rand()*.69,.39*sin(a),s,s,s)
 }
 tube(g,0x95653a,.046,[0,.218,0],[0,.136,.19],[0,.136,.6]);
 label(g,'BIODIESEL','',0,1.058,.416,.43,.092,'#202e32');
 label(g,'GLYCERIN','',0,.5,.416,.37,.088,'#502719');
 label(g,'SETTLER    03','',0,1.596,.447,.52,.099,'#334c56');
}
async function plantStage(id){
 if(id==='road'){
  scene.background=new T.Color(0xb7ddec);scene.fog=new T.FogExp2(0xffdfab,.024);
  box(scene,0x555452,0,-.115,0,80,.16,65);
  for(let j=-8;j<=8;j++)box(scene,0xfed36e,3*j,0,2.48,1.52,.01,.104);
  for(let j=-13;j<14;j++)box(scene,j%2?0xdda71f:0x292e30,1.2*j,.164,-3.1,1.2,.344,.48);
  const asphalt=await tex('clay_plaster',[21,7]);
  box(scene,new T.MeshStandardMaterial({color:0x3a4246,map:asphalt}),0,-.027,0,80,.04,65);
  const plaster=await tex('blue_plaster_weathered',[3,3]);
  for(let j=-6;j<=3;j++){
   const h=4+rand()*6;
   box(scene,new T.MeshStandardMaterial({map:plaster,color:0xe2dec9}),j*6,h/2,-11,5.93,h,4);
   for(let i=0;i<4;i++)for(let y=1.5;y<h-.62;y+=1.86){
    box(scene,0x2a454d,6*j+i*1.38-2.14,y,-8.97,.872,1.17,.09);
    box(scene,0xcfc5ab,6*j+i*1.38-2.14,y-.6,-8.97,1.055,.104,.38)
   }
  }
  for(let j=-4;j<=2;j++)neem(4.21*j,-4.978,.85+.57*rand());
  for(let j=-5;j<5;j++){
   cyl(scene,0x626769,j*9,2.69,-3.68,.068,5.38,.45);
   tube(scene,0x626769,.06,[j*9,5.35,-3.68],[j*9,5.71,-3.61],[j*9,5.8,-2.01]);
  }
  await model('bus',0,0,.29);
  label(scene,'CITY TRANSPORT','',.05,1.02,1.365,2.24,.298,'#8e261d');
  label(scene,'UP  07   3562','',3.044,.544,.29,.62,.147,'#ffca35','#201a13').rotation.y=PI/2;
  for(let x of [-2.3,-1.55,-.79,-.025,.74,1.5,2.25])for(let i=0;i<2;i++)
   box(scene,0x817566,x,1.8+i*.09,1.36,.604,.014,.01,.5);
  busDetail();

  await model('truck',-6.18,0,-.97);
  label(scene,'SADAR   •   CITY','',2.91,2.48,.29,1.64,.255,'#1c282a','#ffad3c').rotation.y=PI/2;
  aim([10.04,1.34,8.53],[.22,1.46,.08],39);
  return
 }
 await factory();
 if(id==='settle'){gauge(scene,.367,1.31,.653);
  vessel(0,.38);barrel(scene,1.27,-.18);aim([.48,1.25,3.71],[0,.917,.53],36);return
 }
 const plant=await model('plant_tanks',0,0,id==='sample'?-1.32:0,PI);
 if(id!=='sample')fittings();
 if(id!=='sample')for(let j=0;j<3;j++)label(scene,['B100','REACTOR','FILTER'][j],'',1.4*(j-1),1.72,.541,.734,.165,'#144552');
 if(id==='receipt'){
  can(.052,1.54);can(.551,1.355,'UCO 08');await person('worker_a',-.468,1.054,.61,1.799);
  aim([.99,1.316,4.287],[-.056,.998,1.25],41);
 }else if(id==='filter'){
  const g=node(scene,0,.832,1.497);
  cyl(g,0x728286,0,-.086,0,.269,.18,.8);
  ring(g,0xcdd1bb,0,.023,0,.269,.016);
  surface(g,0,.004,0,.223,0x572306,'oil');
  for(let i=-28;i<=28;i++)for(let j=0;j<2;j++){
   const d=.009*i;
   const m=box(g,0xacb7ad,0,.006,d,2*Math.sqrt(.264**2-d*d),.001,.0015,.55);
   if(j){m.rotation.y=PI/2;m.position.set(d,.007,0)}
  }
  for(let j=0;j<72;j++){
   const a=j*2.4,k=.04+rand()*.154;
   mesh(g,new T.IcosahedronGeometry(.004+.014*rand()),j%2?0xa34f1b:0x40220d,cos(a)*k,.016,k*sin(a))
  }
  tube(g,wet(0x73320d,.36),.02,[-.12,.334,0],[-.081,.205,0],[0,.021,0]);
  tube(g,0x54626b,.048,[-.47,.525,-.13],[-.2,.493,0],[-.13,.314,0]);
  ring(g,0x819499,-.132,.324,0,.05,.01);
  aim([.444,1.48,2.296],[0,.929,1.489],40)
 }else if(id==='reactor'){
  await person('worker_a',1.02,.878,-.89,1.77);
  aim([-1.12,1.75,4.68],[.41,1.204,.284],43)
 }else if(id==='sample'){
  await person('supervisor',.017,.86,.23);
  box(scene,0xcac8b8,0,.949,1.525,1.79,.058,.63);
  box(scene,0x152832,0,1.009,1.543,.63,.061,.364);
  const glass=new T.MeshStandardMaterial({color:0x9bddfc,transparent:true,opacity:.205,depthWrite:false});
  for(let j=0;j<2;j++){
   const x=(j-.5)*.283;
   cyl(scene,glass,x,1.199,1.5,.082,.316);
   for(let side of [-1,1])box(scene,0xa8c3cb,x+side*.079,1.301,1.51,.0028,.115,.005);
   for(let k=0;k<9;k++)box(scene,0xf2ecca,x-.045,1.192+.016*k,1.57,k%3?.011:.024,.002,.002);
   const c=j?0xffdc50:0x652409;
   mesh(scene,new T.CylinderGeometry(.078,.078,.229,96,1,true),wet(c,j?.78:.37),x,1.155,1.5);
   surface(scene,x,1.2695,1.5,.078,c,'sample');
   ring(scene,0xb8c7bf,x,1.047,1.5,.081,.004);
   cyl(scene,0x1b363f,x,1.363,1.5,.083,.032);
   label(scene,j?'B100':'UCO','',x,1.139,1.584,.134,.06,'#edebe0','#312721')
  }
  aim([.17,1.293,2.581],[0,1.36,1.39],44)
 }
}
function gesture(rig,side,goal){
 const b=rig.b,upper=b[side+'Arm'],lower=b[side+'ForeArm'],palm=b[side+'Hand'],pos=o=>o.getWorldPosition(V());
 const a=pos(upper),m=pos(lower),p=pos(palm),l=a.distanceTo(m),r=m.distanceTo(p);
 const axis=goal.clone().sub(a).normalize(),dist=Math.min(l+r-.002,goal.distanceTo(a));
 const reach=(l*l-r*r+dist*dist)/(2*dist);
 const elbow=a.addScaledVector(axis,reach).addScaledVector(V(0,-1,.01).projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,l*l-reach*reach)));
 steer(upper,lower,elbow.sub(pos(upper)));steer(lower,palm,goal.clone().sub(pos(lower)));
 const middle=b[side+'HandMiddle1'];if(middle)steer(palm,middle,side==='Left'?V(.52,.015,1):V(-.56,.07,-1))
}
function pavementShadow(x,z,w,d,opacity=.72,y=.004){
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 const grad=ctx.createRadialGradient(64,64,2,64,64,64);grad.addColorStop(0,'#170d0aff');grad.addColorStop(.52,'#170e0bc0');grad.addColorStop(1,'#170e0b00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity});
 const plane=mesh(scene,new T.PlaneGeometry(w,d),mat,x,y,z);plane.rotation.x=-PI/2;plane.castShadow=false;return plane
}
function neem(x,z,k){
 const g=node(scene,x,0,z);g.scale.setScalar(k);
 const leaves=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshStandardMaterial({roughness:.82}),9600);
 const o=new T.Object3D();let i=0;
 const bark=0x564031;
 tube(g,bark,.135,[0,0,0],[.042,1.07,.023],[-.036,1.77,0],[.057,2.59,0]);
 for(let j=0;j<12;j++){
  const a=j*2.4,r=.55+rand()*1.24;
  const tip=V(r*sin(a),2.9+rand()*1.8,r*cos(a));
  tube(g,bark,.052,[0,1.5+j*.09,0],[tip.x*.48,tip.y*.72,tip.z*.42],tip.toArray());
  for(let n=0;n<8;n++){
   const top=tip.clone().add(V(rand()-.5,rand()*.88,rand()-.5));
   tube(g,bark,.013,tip.toArray(),[top.x,top.y-.34,top.z],top.toArray());
   for(let m=0;m<100;m++){
    const s=.045+.108*rand(),a=rand()*6.28;
    o.position.copy(top).add(V(sin(a)*rand()*.64,(rand()-.54)*.82,cos(a)*rand()*.61));
    o.scale.set(s,.005,s*.4);o.rotation.set(rand()*1.37-.54,rand()*6,rand()*1.5-.65);o.updateMatrix();
    leaves.setMatrixAt(i,o.matrix);leaves.setColorAt(i++,new T.Color().setHSL(.19+rand()*.097,.38+rand()*.29,.12+.21*rand()))
   }
  }
 }
 leaves.castShadow=true;g.add(leaves)
}
function busDetail(){
 const g=node(scene,0,0,.29);
 for(let x of [-1.84,1.84]){
  const wheel=node(g,x,.439,1.078);
  const tyre=ring(wheel,0x141717,0,0,0,.35,.092,false);
  tyre.material.metalness=0;tyre.material.roughness=.91;
  for(let j=0;j<4;j++)ring(wheel,0x333333,0,0,.085,.303+j*.021,.004,false);
  ring(wheel,0x9e9989,0,0,.054,.218,.022,false);
  for(let j=0;j<9;j++)ball(wheel,0x2e2d2a,.172*sin(j*.698),.172*cos(j*.698),.068,.023,.023,.015);
  pavementShadow(x,1.33,1.32,.56,.86)
 }
 pavementShadow(0,.32,8.6,3.62,.9);
 for(let x of [-2.66,-2,-1.35,-.7,-.05,.6,1.25,1.9,2.55]){
  box(g,glare(270+x*31,122),x,2,1.063,.614,.875,.019);
  box(g,0x263942,x,2.23,1.08,.582,.304,.011);
  box(g,0x526267,x,2.064,1.101,.625,.017,.012);
  for(let y of [1.652,1.76,1.87])box(g,0xabab99,x,y,1.1,.618,.014,.012,.67);
  for(let i=0;i<6;i++)ball(g,0x99534a,x,.681+i*.128,1.069,.008,.008,.008)
 }
 for(let h of [.576,.62,1.376])box(g,0xffb643,0,h,1.076,5.78,.022,.018,.54);
 box(g,0x172429,2.906,1.953,0,.041,.93,2.018);
 for(let side of [-1,1]){
  const z=side*.52;
  box(g,glare(240,74),2.934,1.973,z,.022,.847,.936,.23);
  box(g,0x0c141a,2.957,1.665,z,.02,.03,.8).rotation.x=-.4;
  tube(g,0x1b2424,.023,[2.694,2.27,side],[2.925,2.36,1.29*side],[3.096,2.24,1.29*side],[3.101,2.018,1.29*side]);
  box(g,0x232522,3.109,2.042,side*1.29,.104,.4,.205);
  ring(g,0xc0c5be,2.954,.782,.72*side,.117,.017).rotation.z=PI/2;
 }
 label(scene,'B 20', '',2.354,1.055,1.381,.509,.219,'#174337','#faf4d6');
 label(scene,'17', '',2.95,2.21,.94,.34,.211,'#181812','#ffdf65').rotation.y=PI/2
}
function vanDetail(v){
 const dark=0x18272b;
 for(let s of [-1,1]){
  const z=s*.526;
  box(v,dark,.71,1.2,z,.919,.46,.034);
  box(v,glare(316,44),.69,1.2,z+s*.018,.818,.386,.013);
  box(v,0x2e2d23,.72,.612,z,.868,.03,.032);
  box(v,0x5b461a,.59,.756,z,.145,.026,.028);
  for(let i=0;i<7;i++)box(v,0xc99125,-1.388+i*.238,.636,.598*s,.044,.451,.044,.4);
  box(v,0x302c26,.73,.363,.572*s,.884,.116,.11);
  box(v,0xf2d68f,.744,1.212,z+s*.039,.021,.492,.022)
 }
 box(v,glare(218,106),1.252,1.213,0,.033,.441,.924).rotation.z=-.16;
 for(let j=0;j<6;j++)box(v,0x393324,1.525,.474+j*.033,0,.014,.012,.409);
 for(let s of [-1,1]){
  const a=cyl(v,lit(0xffe8b9),1.514,.72,s*.283,.082,.059);a.rotation.z=PI/2;
  ring(v,0x342b1d,1.542,.72,s*.283,.084,.011).rotation.z=PI/2;
  ring(v,0x161715,-.94,.244,.604*s,.184,.067,false).material.metalness=0;
 }
 label(v,'UP  07   4821','',1.556,.404,0,.416,.096,'#e8a832','#21180c').rotation.y=PI/2;
 label(v,'USED OIL','COLLECTION',-.624,.669,.632,1.16,.338,'#174653');
 pavementShadow(2.68,.47,4.48,1.83).rotation.z=.47
}
function stallDetail(){
 pavementShadow(0,.12,3.677,1.98,.85);
 const charcoal=0x28221b;
 for(let s of [-1,1]){
  const x=.98*s;
  ring(scene,charcoal,x,.224,.588,.199,.025,false);
  ring(scene,0xc9aa70,x,.224,.596,.168,.009,false);
  for(let j=0;j<16;j++)box(scene,0x977650,x,.224,.6,.007,.349,.008).rotation.z=j*.196;
  for(let j=0;j<12;j++)box(scene,0x2a5264,s*(j+.5)*.099,.583,.548,.006,.616,.012);
  for(let y of [.272,.88])for(let j=0;j<8;j++)ball(scene,0xd6ad7c,s*(j+.54)*.151,y,.575,.013,.013,.009);
  for(let j=0;j<6;j++){
   const x=s*1.151,y=1.24+.12*j;
   const pack=box(scene,[0xad3121,0xdda121,0x187357][j%3],x,y,.602,.116,.134,.034);
   pack.rotation.z=.045*sin(j);label(scene,j%2?'CHIPS':'MASALA','',x,y,.623,.104,.046,'#a72912')
  }
 }
 for(let y of [.26,.91])box(scene,charcoal,0,y,.564,2.446,.021,.018);
 label(scene,'SAMOSA    15','KACHORI    20',.014,.527,.608,.564,.272,'#203627');
 for(let i=0;i<210;i++){
  const x=rand()*5-2.5,z=.657+rand()*1.82;
  if(i%4===0)ball(scene,[0x815922,0xaf8136,0x84782d][i%3],x,.002,z,.023,.003,.008).rotation.y=rand()*PI
 }
 for(let s of [-1,1])for(let j=0;j<9;j++){
  const x=s*(1.254+rand()*.55),y=2.84+rand()*.312;
  tube(scene,0x24231e,.004,[0,3.24,-1],[x,y,-1.52],[s*6,3.33,-.876]);
 }
}
function gauge(g,x,y,z){
 const c=document.createElement('canvas');c.width=c.height=384;const ctx=c.getContext('2d');
 ctx.fillStyle='#e4dfc9';ctx.fillRect(0,0,384,384);
 ctx.translate(192,192);ctx.rotate(-2.3);
 for(let i=0;i<=50;i++){
  ctx.fillStyle=i>42?'#9b2013':'#252820';ctx.fillRect(-2,-168,4,i%5?13:27);ctx.rotate(.092)
 }
 ctx.rotate(-1.88);ctx.fillStyle='#982c14';ctx.fillRect(-5,-140,10,171);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const o=mesh(g,new T.CircleGeometry(.079,60),new T.MeshStandardMaterial({map}),x,y,z);ring(g,0x373a3a,x,y,z,.081,.009,false)
}
function fittings(){
 for(let x of [-1.4,0,1.4]){
  for(let y of [.7,1.33,1.843]){
   ring(scene,0x6b7f84,x,y,0,x===0?.444:.47,.009)
  }
  tube(scene,0x6e8b91,.027,[x,.94,.48],[x+.31,.927,.52],[x+.36,.98,.54],[x+.359,1.535,.54]);
  gauge(scene,x+.359,1.471,.559);
  const valve=ring(scene,0x982516,x+.34,1.048,.613,.077,.011,false);valve.material.metalness=.25;
  for(let i=0;i<3;i++)box(scene,0x9a241a,x+.34,1.048,.614,.011,.144,.01).rotation.z=i*PI/3;
  tube(scene,0xa1acac,.048,[x,2.03,0],[x,2.48,0],[x+.06,2.56,-.03],[x+.56,2.56,-.31],[x+.63,2.5,-.34],[x+.63,.21,-.46]);
  for(let j=0;j<6;j++)ring(scene,0xb4b8ae,x,2.14+j*.048,0,.056,.006);
 }
}
function glare(a,b){
 const c=document.createElement('canvas');c.width=c.height=384;
 const d=c.getContext('2d'),grad=d.createLinearGradient(0,0,0,384);
 grad.addColorStop(0,'#14242f');grad.addColorStop(.42,'#435960');grad.addColorStop(.46,'#4b6465');grad.addColorStop(1,'#15262c');
 d.fillStyle=grad;d.fillRect(0,0,384,384);
 for(let i=0;i<120;i++){
  d.fillStyle='rgba(6,19,25,.21)';d.fillRect(3.2*i,184+48*sin(i/14)+rand()*27,3.5,208)
 }
 d.fillStyle='#ffffff0d';d.beginPath();d.moveTo(a,0);d.lineTo(a+b,0);d.lineTo(a+b-135,384);d.lineTo(a-135,384);d.fill();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
if(live)bootHook().catch(e=>{document.getElementById('status').textContent=String(e);console.error(e)});
async function bootHook(){
 const $=k=>document.getElementById(k),boxEl=$('stage');
 renderer.setSize(432,768,false);boxEl.prepend(renderer.domElement);renderer.shadowMap.enabled=false;
 const shots=[];
 for(const id of ['sniff','nightPickup']){
  seed=95;scene=new T.Scene();scene.environment=hdr;scene.environmentIntensity=.46;
  light(0xffe3c0,2.1,-4,6,3);light(0xffdfb8,1.75,2,3,-3);scene.add(new T.HemisphereLight(0xfff7e1,0xb4876f,.79));
  await stage(id);
  if(id==='sniff'){
   refs.bits=scene.children.slice(refs.crumbs);
   const plate=refs.plate=node(scene,-.32,1.05,1.08);
   cyl(plate,0xa5b5bf,0,0,0,.175,.012,.8);ring(plate,0xe2e2c8,0,.014,0,.168,.009);
   for(let j=0;j<2;j++){
    cyl(plate,0xb1a491,-.057,.034,.101*j-.056,.046,.043,.79);
    cyl(plate,j?0x368020:0x941207,-.057,.059,.101*j-.056,.042,.003)
   }
   const customer=await person('sunil',-.693,1.09,.56,1.672);
   gesture(customer,'Left',V(-.433,1.004,1.044));
   refs.sunil=customer;
   const d=refs.dog;
   refs.snout={value:0};
   for(const o of d.root.children.filter(a=>a.isLineSegments||a===d.body)){
    o.material.onBeforeCompile=shader=>{
     shader.uniforms.lift=refs.snout;
     shader.vertexShader='uniform float lift;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float r=lift*smoothstep(.14,.268,position.x)*(1.-smoothstep(.247,.39,position.y));
      vec2 v=position.xy-vec2(.24,.25);
      transformed.xy=vec2(.24,.25)+vec2(v.x*cos(r)-v.y*sin(r),v.x*sin(r)+v.y*cos(r));`)
    }
   }
   refs.headHome=d.head.position.clone();
  }
  shots.push(scene);renderer.render(scene,cam)
 }
 const ac=new AudioContext(),audio=await Promise.all([1,2].map(async i=>ac.decodeAudioData(await(await fetch('./hook-'+i+'.mp3')).arrayBuffer())));
 const duration=audio[0].duration+audio[1].duration;
 const sources=[];let offset=0,epoch=0,playing=false,handle;
 const smooth=T.MathUtils.smoothstep,vec=(a,b,k)=>V(...a).lerp(V(...b),k).toArray();
 const time=()=>playing?Math.min(duration,ac.currentTime-epoch):offset;
 function draw(t){
  const e=audio[0].duration;
  const day=t<e;scene=shots[day?0:1];
  let words,hot;
  if(day){
   const drop=T.MathUtils.clamp((t-.22)/.92,0,1),f=refs.food,land=smooth(t,1.12,1.31);
   const bounce=Math.max(0,sin(PI*(t-1.14)/.25))*(t<1.39?.049:0);
   refs.plate.rotation.z=-.08-.44*smooth(t,0,.46);
   f.position.set(-.192+.06*drop,1.046*(1-drop*drop)+bounce,1.183);
   f.rotation.z=-.13-.39*sin(drop*PI)+.12*land;
   refs.bits.forEach((bit,j)=>{bit.visible=t>1.127;bit.position.y=.003+(.013+.002*(j%8))*sin(land*PI)});
   const tilt=.77*(1-smooth(t,.86,1.78))+.86*smooth(t,2.28,2.98)+.05*sin(18*t)*smooth(t,1.38,1.75);
   refs.snout.value=tilt;
   const h=refs.dog.head;
   h.position.copy(refs.headHome).sub(V(.24,.25,0)).applyAxisAngle(V(0,0,1),tilt).add(V(.24,.25,0));h.rotation.z=-.98+tilt;
   const drift=smooth(t,1.14,3.31);
   const focus=vec(f.position.toArray(),[-.237,.267,1.13],drift);focus[1]+=.062*drop;
   const eye=[focus[0]+.112+.443*drift,focus[1]+.256-.123*drop,focus[2]+.70+.779*drift];
   aim(eye,focus,37+6*drift);
   words=t<1.2?'Garam samosa…':t<2.28?'Chintu ne soongha':'Aur chhod diya!';
  }else{
   const u=t-e,pull=smooth(u,.12,2.34),pour=smooth(u,2.53,4.42);
   refs.notes.forEach((note,j)=>{note.position.x=1.858-.077*pull+.009*j;note.position.z=.466-.071*pull;note.rotation.x=.82-.25*pull});
   gesture(refs.seller,'Left',V(1.733,1.19,.298+.036*pull));
   gesture(refs.courier,'Right',V(1.912-.057*pull,1.216,.561-.047*pull));
   const first=vec([1.577,1.443,.946],[1.307,1.502,4.47],pull);
   const target=vec([1.857,1.224,.446],[1.839,1.244,.49],pull);
   const eye=vec(first,[1.431,1.847,1.663],pour);
   aim(eye,vec(target,[1.551,.66,.97],pour),36+3*pull);
   words=u<1.42?'Phir yeh aadmi…':u<2.84?'Kaale tel ke liye':'Paise kyun de raha hai?';
  }
  renderer.render(scene,cam);$('caption').textContent=words;$('seek').value=t;$('time').textContent=t.toFixed(1)+' / '+duration.toFixed(1)+' s'
 }
 function pause(){
  offset=time();playing=false;cancelAnimationFrame(handle);for(const s of sources.splice(0))s.stop();$('play').textContent='Play';
 }
 function tick(){if(!playing)return;const t=time();draw(t);if(t>=duration){pause();return}handle=requestAnimationFrame(tick)}
 async function play(){
  if(playing){pause();return}
  await ac.resume();if(offset>=duration-.02)offset=0;
  playing=true;epoch=ac.currentTime-offset;$('play').textContent='Pause';
  let start=0;
  for(const buf of audio){
   if(start+buf.duration>offset){
    const track=ac.createBufferSource();track.buffer=buf;track.connect(ac.destination);
    track.start(epoch+Math.max(start,offset),Math.max(0,offset-start));sources.push(track)
   }
   start+=buf.duration
  }
  tick()
 }
 $('seek').max=duration;$('seek').oninput=ev=>{const dest=+ev.target.value;pause();offset=dest;draw(offset)};
 $('play').onclick=play;boxEl.onclick=play;
 document.onkeydown=ev=>{if(ev.code==='Space'){ev.preventDefault();play()}};
 document.onvisibilitychange=()=>{if(document.hidden)pause()};
 draw(0);$('status').hidden=true;$('play').disabled=false;window.seekHook=draw;
}
async function board(n){
 const g=scene;
 const liquids=async i=>(await import('./study.js')).liquidStudy(i,{g,aim,ball,box,tube,ring,cyl,mesh,node,rand,pavementShadow});
 if(n===1){await stage('plate');ball(g,wet(0x519312),.203,.961,1.452,.006,.012,.006);
 tube(g,wet(0x618a1f),.004,[.213,.991,1.461],[.206,.983,1.456],[.203,.971,1.452]);aim([.32,1.51,2.023],[.144,1.046,1.36],43);return}
 if(n===2||n===4){await stage(n===2?'sniff':'wheel');if(n===4)aim([-.49,.41,3.72],[-.727,.383,.921],44);if(n===2)aim([.8,.215,2.18],[-.19,.243,1.115],46);return}
 if([3,5,6,25,26,27].includes(n)){
 if(n!==26)await street(n>=6);else {box(g,0x6e6762,0,-.03,0,30,.06,30);pavementShadow(-1.82,1.94,1.1,.51)}
 const vendor=await person('raju',-.24,-.63,.18,1.7);
 const customer=await person('sunil',1.29,1.23,-.49,1.75);
 gesture(customer,'Right',V(.87,1.48,1.36));
 gesture(customer,'Left',V(1.45,1.19,1.534));
 cyl(g,0xb3b9bb,1.39,1.245,1.56,.15,.016,.82);ring(g,0xcccccc,1.39,1.26,1.56,.148,.007);
 gesture(vendor,'Left',V(.065,1.301,-.355));
 tube(g,0x798384,.009,[.049,1.27,-.357],[.112,1.45,-.321],[.17,1.581,-.286]);
 const spoon=cyl(g,0x777b79,.17,1.58,-.286,.075,.011,.58);spoon.rotation.x=1.36;
 for(let k=0;k<14;k++)ball(g,0x302e2c,.17+.053*cos(k*2.4),1.58+.053*sin(k*2.4),-.271-.01*sin(k*2.4),.005,.005,.005);
 for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
 if(n===3)aim([.56,1.49,2.68],[1.2,1.432,1.28],42);
 if(n===5||n===27)aim([-.17,1.66,n===5?1.09:1.77],[-.062,1.463,-.451],n===5?43:46);
 if(n===6)aim([.52,1.35,6.75],[0,1.32,.41],49);
 if(n===25||n===26){
 await model('bus',.16,0,3.54,0);
 const d=chintuDog(g,n===26?'mark':'stand',n===26?'mark':'alert');d.root.position.set(-1.82,0,1.94);d.root.rotation.y=PI;
 if(n===25)aim([-6.41,1.1,-.19],[-.15,1.21,1.53],53);
 else aim([-2.18,.37,-.62],[-1.81,.47,1.92],49);
 }return
 }
 if(n===7){await liquids(1);return}
 if(n===8){await stage('nightPickup');aim([2.48,1.43,3.43],[1.779,1.206,.521],47);return}
 if(n===9){await stage('nightLoad');return}
 if(n===10){
 g.background=new T.Color(0x9bceec);box(g,0x77756e,0,-.07,0,30,.13,28);
 for(const s of [-1,1]){box(g,0xd6d4bf,s*5.4,1.42,0,6.4,2.84,.41);box(g,0x1f5860,s*2.28,2,0,.4,4,.56);neem(s*3.35,-2.15,1.18)}
 box(g,0x27665a,0,3.78,0,5,.93,.54);label(g,'BIO-FUEL PLANT','RECEIVING   /   GATE 02',0,3.78,.28,4.8,.88,'#27665a');
 await model('plant_tanks',0,0,-4);vanDetail(await model('ape_van',-.5,0,.99,2.87));aim([2.14,1.48,10],[0,1.97,0],54);return}
 if(n===11){await stage('receipt');await person('worker_b',1.24,1,-.78,1.66);aim([.41,2.76,6.64],[0,1.15,.61],52);return}
 if(n===12){await stage('filter');return}
 if(n===13){await stage('reactor');label(g,'CATALYST','',.676,1,.84,.364,.087);return}
 if(n===14){
 g.background=new T.Color(0x482009);g.fog=new T.FogExp2(0x462006,.63);
 for(let j=0;j<130;j++){const r=.004+rand()*.02;ball(g,0xbe6b1b,rand()*2-1,rand()*2-1,-rand(),r,r,r)}
 for(let j=-1;j<=1;j++){
 let last;for(let k=0;k<8;k++){
 const p=[-.313+.089*k,.224*j+.027*(k%2),.078*sin(k+j)];
 ball(g,k===0?0xc92711:k===1?0xe7edfa:0x314358,...p,.046,.046,.046);
 if(last)tube(g,0xf2bb54,.012,last,p.map((v,i)=>(v+last[i])/2),p);last=p
 }}aim([.18,.083,1.72],[0,0,0],55);return}
 if(n===15){await liquids(2);return}
 if(n===16){await liquids(3);return}
 if(n===17){
 await liquids(1);g.traverse(m=>{if(m.geometry?.parameters?.height===.54){m.scale.y=.46;m.position.y=.127;const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++){const u=(a.getY(i)-.233)/.54;a.setX(i,a.getX(i)+.086*u*u)}a.needsUpdate=true}});tube(g,0x8b8883,.038,[-.32,.56,0],[-.084,.544,0],[-.068,.438,0]);
 ring(g,0xb82a1d,-.083,.573,.08,.069,.009,false);
 for(let i=0;i<6;i++)tube(g,0xc53721,.005,[-.083,.573,.08],[-.083+.03*cos(i*PI/3),.573+.03*sin(i*PI/3),.08],[-.083+.067*cos(i*PI/3),.573+.067*sin(i*PI/3),.08]);
 aim([.21,.49,.87],[-.061,.397,0],44);return}
 if(n===18){await stage('sample');aim([.334,1.435,2.43],[.063,1.403,1.424],44);return}
 if(n===19){await factory();await model('plant_tanks',0,0,0,PI);fittings();label(g,'BIODIESEL','B100',-1.4,1.55,.561,.77,.314,'#184146');aim([-2.42,1.36,3.23],[-1.36,1.35,.42],51);return}
 if(n===20){await liquids(4);return}
 if(n===21){await stage('sample');label(g,'SAMPLE 07','QUALITY CHECK',0,1.021,1.756,.275,.074,'#135845');aim([.141,1.533,2.641],[0,1.302,1.532],48);return}
 if(n>=22){
 await stage('road');
 if(n===24){aim([7.9,2.48,17],[-2.22,1.48,.03],55);return}
 box(g,0xdfded1,1.33,.82,2.05,.73,1.64,.51);box(g,0x12746c,1.33,.353,2.05,.74,.69,.52);
 label(g,'BLEND B20','20% BIODIESEL',1.33,1.34,2.317,.685,.271,'#124138','#ffcf3d');
 tube(g,0x161e21,.037,[1.66,1.09,2.176],[1.93,.363,2.34],[2.31,.49,2.27],[2.37,.97,1.4]);
 if(n===22)aim([2.7,1.25,4.77],[1.49,1.057,2.08],48);
 else{await person('bus_driver',2.31,2.12,-.73,1.71);await person('bus_conductor',.32,1.8,.77,1.75);aim([4.81,1.46,7.31],[1.45,1.47,1.7],48)}
 }
}
function wet(color,transmission=.1){
 const m=new T.MeshPhysicalMaterial({color,roughness:.14,clearcoat:.95,clearcoatRoughness:.09,transmission,thickness:.079,ior:1.46,envMapIntensity:1.23,side:T.DoubleSide});
 return m
}
function surface(parent,x,y,z,r,color,kind){
 const g=node(parent,x,y,z),food=kind==='red'||kind==='green',green=kind==='green';
 const mat=wet(color,food?.025:.58);mat.vertexColors=true;
 const geo=new T.RingGeometry(.00001,r,144,68);geo.rotateX(-PI/2);
 const p=geo.attributes.position,col=[];
 function height(u,v){
 const d=Math.hypot(u,v),a=Math.atan2(v,u);
 const ripple=.021*sin(16*d-1+sin(a*3)*.3)*Math.exp(-1.8*d);
 return r*(ripple+.035*Math.exp(38*(d-1))+(food?.042*sin(12*u+sin(v*16))*cos(15*v)+.028*(rand()-.5):.003*sin(28*u+v*17)))
 }
 for(let i=0;i<p.count;i++){
 const u=p.getX(i)/r,v=p.getZ(i)/r;
 p.setY(i,height(u,v));
 const tint=food?.62+.48*rand()+.25*sin(13*u+sin(5*v))*cos(9*v):.97+.03*sin(23*u);
 col.push(tint,tint,tint*.91)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();mesh(g,geo,mat,0,0,0);
 for(let j=0;j<(food?130:28);j++){
 const d=.93*Math.sqrt(rand()),a=rand()*6.28,u=d*cos(a),v=d*sin(a),s=r*(.008+.03*rand());
 const part=ball(g,food?(green?[0xb7bc55,0x264416,0x709e31]:[0xfba340,0x742012,0xd64712])[j%3]:wet(color,.4),r*u,height(u,v)+s*.29,r*v,s,s*.6,s*1.6);part.rotation.y=a
 }
}
async function wavFrame(i){
 const g=scene;
 if(i===0){
 await street(false);await person('raju',-.24,-.63,.18,1.7);
 const a=await person('sunil',.44,1.3,-.26,1.75);
 gesture(a,'Left',V(.49,1.131,1.67));gesture(a,'Right',V(.21,1.131,1.64));
 for(const side of ['Right','Left']){
 const palm=a.b[side+'Hand'];steer(palm,a.b[side+'HandMiddle1'],V(side==='Right'?.9:-.9,.015,.32));
 }
 const plate=node(g,.345,1.226,1.69);
 cyl(plate,0xb0b8ba,0,0,0,.174,.014,.8);ring(plate,0xfafafa,0,.012,0,.168,.009);
 for(let j=0;j<2;j++){
 cyl(plate,0x9ca6aa,-.086,.027,.093*j-.04,.041,.04,.72);
 surface(plate,-.086,.048,.093*j-.04,.039,j?0x63951b:0xb33914,j?'green':'red')
 }
 await snack(.402,1.241,1.712,1.34);
 aim([.035,1.69,2.66],[.36,1.427,1.5],44);return
 }
 if(i===1)return board(1);
 if(i===2){
 await stage('sniff');refs.dog.root.visible=false;refs.food.position.set(-.054,.324,1.214);refs.food.rotation.z=-.84;
 refs.food.scale.multiplyScalar(1.36);scene.children.slice(refs.crumbs).forEach((o,j)=>{o.position.y+=.29+.24*rand()});
 aim([.104,.52,1.97],[-.034,.31,1.22],45);return
 }
 if(i===3)return board(2);
 if(i===4||i===5){
 await street(false);
 const a=chintuDog(g,'stand',i===4?'tilt':'alert');a.root.position.set(-.468,0,1.002);a.root.rotation.y=i===4?-.37:2.7;
 pavementShadow(-.46,1,.96,.47);
 await snack(-.03,0,1.21,.97);sprinkle(-.03,0,1.21,.153);
 if(i===4)aim([.43,.58,1.85],[-.146,.561,1.14],33);
 else aim([-1.88,.46,3.18],[-.65,.428,1.01],52);
 return
 }
 if(i===6)return board(4);
 if(i===7)return board(5);
 if(i===8)return board(6);
 if(i===15){
 await street(true);
 const v=await model('ape_van',.7,0,1.68,-.21);vanDetail(v);
 for(let j=0;j<2;j++){const drum=can(.7-.54-j*.48,1.62-.12*j,j?"UCO 08":"UCO 07");drum.position.y=.59}
 aim([2.22,1.79,6.48],[.58,.92,1.68],48);return
 }
 if(i===9||i===14){
 await stage('nightLoad');
 if(i===9)aim([2.63,1.425,3.44],[2.397,1.267,1.51],44);
 else aim([3.06,1.19,4.63],[2.09,.888,1.288],52);
 return
 }
 if(i===10)return board(7);
 if(i===11||i===16){
 await street(true);
 const pot=node(g,.13,.95,1.21);
 cyl(pot,0x302b27,0,0,0,.24,.119,.58);
 ring(pot,0x625345,0,.068,0,.235,.009);
 surface(pot,0,.061,0,.231,0x391300,'oil');
 for(let k=0;k<75;k++){const a=k*2.4,r=.21*Math.sqrt(rand());mesh(pot,new T.DodecahedronGeometry(.003+.008*rand()),k%2?0x87400e:0x321100,r*cos(a),.064,r*sin(a))}
 if(i===16){
 tube(pot,wet(0x632409,.31),.016,[-.164,.74,.011],[-.047,.335,.006],[0,.057,0]);
 for(let j=1;j<=3;j++){const t=ring(pot,wet(0x541c08,.26),0,.062,0,.029*j,.003);t.scale.y=.89}
 aim([.16,1.35,1.86],[.13,1.17,1.21],43)
 }else aim([.18,1.676,1.64],[.13,1.016,1.207],49);return
 }
 await stage('nightPickup');
 if(i===12)aim([1.307,1.502,3.736],[1.839,1.244,.49],41);
 else{
 refs.notes.forEach((o,j)=>{o.position.x=1.842+.009*j;o.position.z=.461;o.rotation.x=.82});
 aim([1.499,1.507,1.147],[1.845,1.213,.454],38)
 }
}
