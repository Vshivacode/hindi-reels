import {tailor,hair} from './tailor.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {chintuDog} from './chintu-v3.js';
const live=false;export const preview=!location.search.includes('export');
export const renderer=new T.WebGLRenderer({antialias:!preview,preserveDrawingBuffer:!preview,alpha:false});
let refs;
renderer.shadowMap.enabled=!preview;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
const hdr=await new HDRLoader().loadAsync('/assets/sunset.hdr');hdr.mapping=T.EquirectangularReflectionMapping;
const loader=new GLTFLoader(),bank={},V=(...p)=>new T.Vector3(...p),{PI,sin,cos}=Math;
let scene,cam,seed;
function node(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(g,geo,c,x,y,z,metal=0){
 const a=new T.Mesh(geo,c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:metal,roughness:metal?.34:.73}));
 g.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;return a
}
const box=(g,c,x,y,z,w,h,d,m)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z,m);
const cyl=(g,c,x,y,z,r,h,m)=>mesh(g,new T.CylinderGeometry(r,r,h,preview?18:48),c,x,y,z,m);
const ball=(g,c,x,y,z,w,h,d)=>{const a=mesh(g,new T.SphereGeometry(1,preview?9:20,preview?6:14),c,x,y,z);a.scale.set(w,h,d);return a};
const tube=(g,c,r,...points)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),preview?12:25,r,preview?6:8,false),c,0,0,0);
function light(c,p,x,y,z){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l}
function aim(eye,look,fov=32){cam=new T.PerspectiveCamera(fov,renderer.domElement.width/renderer.domElement.height,.005,120);cam.position.set(...eye);cam.lookAt(...look);cam.userData.focus=V(...look)}
function prepWheels(root,isVan=false){
 if(!root||root.userData.wheelsPrepped)return;
 root.userData.wheelsPrepped=true;
 root.updateMatrixWorld(true);
 const rims={},lugs=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  const mr=/^(Rim|WheelRim)_(\d+)/.exec(o.name);
  if(mr){
   rims[mr[2]]=o;
   const r=isVan?.125:.225,w=isVan?.165:.235;
   for(let k=0;k<5;k++){
    const a=k*2*PI/5;
    const sp=box(o,0x272c30,r*.52*cos(a),0,r*.52*sin(a),r*.84,w,.024,.65);
    sp.rotation.y=-a;
   }
   box(o,0xdfb842,r*.78,0,0,.032,w+.008,.032,.5);
  }
  if(/^Lug_(\d+)_/.test(o.name))lugs.push(o);
  const mt=/^(Tyre|Wheel)_(\d+)/.exec(o.name);
  if(mt){
   const r=isVan?.241:.441,w=isVan?.13:.20;
   for(let k=0;k<8;k++){
    const a=k*PI/4;
    const td=box(o,0x2c3034,r*cos(a),0,r*sin(a),.022,w,.042);
    td.rotation.y=-a;
   }
  }
 });
 for(const lg of lugs){
  const m=/^Lug_(\d+)_/.exec(lg.name);
  if(m&&rims[m[1]])rims[m[1]].attach(lg);
 }
}
function spinWheels(root,dist,radius){
 if(!root)return;
 const ang=-dist/Math.max(0.05,radius);
 root.traverse(o=>{
  if(/^(Wheel|WheelRim|Tyre|Rim|Hub)_/.test(o.name))o.rotation.set(PI/2,ang,0);
 });
}
function evalCatmull(keys,u){
 if(u<=keys[0][0])return V(keys[0][1],keys[0][2],keys[0][3]);
 const last=keys.length-1;
 if(u>=keys[last][0])return V(keys[last][1],keys[last][2],keys[last][3]);
 let i=0;while(i<last-1&&u>keys[i+1][0])i++;
 const [t1,x1,y1,z1]=keys[i],[t2,x2,y2,z2]=keys[i+1];
 const p1=V(x1,y1,z1),p2=V(x2,y2,z2);
 const p0=i>0?V(keys[i-1][1],keys[i-1][2],keys[i-1][3]):p1.clone().multiplyScalar(2).sub(p2);
 const p3=i<last-1?V(keys[i+2][1],keys[i+2][2],keys[i+2][3]):p2.clone().multiplyScalar(2).sub(p1);
 const s=(u-t1)/Math.max(1e-5,t2-t1),s2=s*s,s3=s2*s;
 return new T.Vector3(
  0.5*((2*p1.x)+(-p0.x+p2.x)*s+(2*p0.x-5*p1.x+4*p2.x-p3.x)*s2+(-p0.x+3*p1.x-3*p2.x+p3.x)*s3),
  0.5*((2*p1.y)+(-p0.y+p2.y)*s+(2*p0.y-5*p1.y+4*p2.y-p3.y)*s2+(-p0.y+3*p1.y-3*p2.y+p3.y)*s3),
  0.5*((2*p1.z)+(-p0.z+p2.z)*s+(2*p0.z-5*p1.z+4*p2.z-p3.z)*s2+(-p0.z+3*p1.z-3*p2.z+p3.z)*s3)
 );
}
function evalFov(keys,u){
 if(u<=keys[0][0])return keys[0][1];
 const last=keys.length-1;if(u>=keys[last][0])return keys[last][1];
 let i=0;while(i<last-1&&u>keys[i+1][0])i++;
 const s=T.MathUtils.smoothstep((u-keys[i][0])/Math.max(1e-5,keys[i+1][0]-keys[i][0]),0,1);
 return T.MathUtils.lerp(keys[i][1],keys[i+1][1],s);
}
function camSpline(camKeys,lookKeys,fovKeys,c,u){
 const cc=c||cam;if(!cc)return;
 const pos=evalCatmull(camKeys,u),look=evalCatmull(lookKeys,u);
 cc.fov=evalFov(fovKeys,u);cc.aspect=renderer.domElement.width/renderer.domElement.height;
 cc.updateProjectionMatrix();cc.position.copy(pos);cc.lookAt(look);
}
const CHAR_IDS=new Set(['raju','sunil','imran','sheela','supervisor','worker_a','worker_b','bus_driver','bus_conductor']);
const bankPromises={};
async function loadAsset(id){
 if(bank[id])return bank[id];
 if(!bankPromises[id]){
  bankPromises[id]=loader.loadAsync('/models/'+id+'.glb').then(gl=>{
   if(CHAR_IDS.has(id))tailor(gl.scene,id,preview);
   bank[id]=gl.scene;return gl.scene;
  });
 }
 return bankPromises[id];
}
export async function prefetchAssets(){
 for(const id of ['imran','ape_van','plant_tanks','worker_a','worker_b','supervisor','bus','truck','bus_driver','bus_conductor']){
  if(!bank[id]){await loadAsset(id);await new Promise(r=>setTimeout(r,40));}
 }
}
async function model(id,x=0,y=0,z=0,turn=0){
 await loadAsset(id);
 const o=clone(bank[id]);o.userData.role=id;scene.add(o);o.position.set(x,y,z);o.rotation.y=turn;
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
 const head=b.Head.getWorldPosition(V());
 outfit(id,root,height,head);if(!preview)hair(root,id,scene);
 refs.people.push({root,b,head,id});return {root,b,head}
}
function steer(a,b,dir){
 const curr=b.getWorldPosition(V()).sub(a.getWorldPosition(V())).normalize();
 const rot=new T.Quaternion().setFromUnitVectors(curr,dir.normalize());
 a.quaternion.copy(a.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rot).multiply(a.getWorldQuaternion(new T.Quaternion())));
 a.updateWorldMatrix(true,true)
}
function dog(x,y,z,angle){
 const d=chintuDog(scene,'stand','',preview);d.update('markCart','chintuSniff',.22,0,.3);d.root.position.set(x,y,z);d.root.rotation.y=angle;
 return d.root
}
const labelCache=new Map();
function label(g,text,sub,x,y,z,w,h,bg='#8b261c',fg='#fff1c8'){
 const key=`${text}|${sub}|${w.toFixed(2)}|${h.toFixed(2)}|${bg}|${fg}`;
 let map=labelCache.get(key);
 if(!map){
  const c=document.createElement('canvas');c.width=preview?512:1024;c.height=Math.round(c.width*h/w);
  const ctx=c.getContext('2d'),sc=c.width/1024;ctx.scale(sc,sc);
  const H=Math.round(1024*h/w);
  ctx.fillStyle=bg;ctx.fillRect(0,0,1024,H);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(12,12,1000,H-24);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
  ctx.font='900 '+Math.floor(H*(sub?.44:.61))+'px Arial';ctx.fillText(text,512,H*(sub?.36:.53),936);
  if(sub){ctx.font='bold '+Math.floor(H*.205)+'px Arial';ctx.fillText(sub,512,H*.79,920)}
  map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;labelCache.set(key,map);
 }
 return mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)
}
function outfit(id,root,h,head){
 const g=node(scene,root.position.x,0,root.position.z);root.userData.costume=g;g.rotation.y=root.rotation.y;g.scale.setScalar(h/1.75);
 const base=head.y*1.75/h;
 let iris;
 root.traverse(m=>{
  if(!m.isMesh)return;
  const name=m.material.name;
  if(id==='raju'&&name.endsWith('_Hat')||['supervisor','worker_a'].includes(id)&&name.includes('moustache')||id==='worker_b'&&name.includes('beard'))m.visible=false;
  if(id==='raju'&&name.includes('short03')&&!m.geometry.userData.rajuShifted){
  const p=m.geometry.attributes.position;let z=-100;
  for(let i=0;i<p.count;i++)z=Math.max(z,p.getZ(i));
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.051*T.MathUtils.smoothstep(p.getZ(i),z-.065,z))
  p.needsUpdate=true;m.geometry.userData.rajuShifted=true;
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
const textures=new Map();async function tex(name,repeat){
 const key=name+repeat; if(textures.has(key))return textures.get(key);const map=await new T.TextureLoader().loadAsync('/assets/'+name+'Diffuse.jpg');textures.set(key,map);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
const lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
function lamp(g,color,i,x,y,z,r){
 const l=new T.PointLight(color,i,r);g.add(l);l.position.set(x,y,z);return l
}
function ring(g,c,x,y,z,r,t,flat=true){
 const m=mesh(g,new T.TorusGeometry(r,t,preview?6:10,preview?20:60),c,x,y,z,.58);m.rotation.x=flat?PI/2:0;return m
}
function can(x,z,id='UCO 07'){
 const g=node(scene,x,0,z);g.name='drum';pavementShadow(x,z,.75,.72);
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
 for(let j=preview?-1:-3;j<=(preview?1:3);j++){
  const x=j*3.5;
  const paint=new T.MeshStandardMaterial({map,color:[0xd8ab71,0x78a3a0,0xdb8953,0xe8bf8d][(j+4)%4]});
  box(scene,paint,x,3,-4,3.49,6,3);
  box(scene,j%2?0x23444d:0x7b3921,x,1.2,-2.45,2.93,2.4,.1);
  if(!preview)for(let i=0;i<34;i++)box(scene,0x1b1c21,x,i*.07,-2.385,2.93,.012,.018);
  else box(scene,0x1b1c21,x,1.2,-2.385,2.93,2.35,.018);
  label(scene,['CHAI GHAR','NAVEEN STORES','JANTA CYCLES','SHARMA & SONS'][(j+5)%4],'SADAR BAZAAR',x,2.68,-2.37,3.14,.56,j%2?'#12534c':'#762920');
  box(scene,0x8a5e36,x,3.08,-2.19,3.54,.14,.97);
  for(let k of [-1,1]){
   box(scene,0x31332a,x+k*.74,4.2,-2.47,.89,1.55,.18);
   if(!preview)for(let i=0;i<8;i++)box(scene,0x7a6341,x+k*.74,3.62+i*.153,-2.36,.85,.032,.052);
  }
  if(!preview){
   for(let i=0;i<16;i++)box(scene,0x303435,x-1.48+i*.19,3.49,-1.77,.024,.67,.026);
   if(j%2)foliage(scene,x+.55,3.21,-1.83);
  }
  box(scene,0x353333,x,3.83,-1.77,3.08,.043,.043);
 }
 if(!preview)for(let i=0;i<6;i++)tube(scene,0x2e231a,.009,[-11,4+i*.12,-1],[-1,3.19+i*.069,-1.16],[8,4.8,-.86]);
 for(let j of [-1,1]){
  cyl(scene,0x975231,1.84*j,.166,-.16,.205,.34);if(!preview)foliage(scene,1.84*j,.33,-.16);
 }
 if(!preview)neem(-2.377,-.78,1.235);
 if(!preview)neem(3.38,-.98,1.054);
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
 for(let i=0;i<35;i+=(preview?2:1)){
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
  scene.background=new T.Color(0x52638a);scene.fog=new T.FogExp2(0x625a7a,.036);
  scene.environmentIntensity=.52;scene.children.filter(m=>m.isDirectionalLight||m.isHemisphereLight).forEach(l=>{l.color.set(0xffdfb8);l.intensity*=.88});
  lamp(scene,0xffd088,7.5,1.6,2.5,2.74,8);lamp(scene,0xffc67c,7.2,-1.8,2.4,2.6,7.5);lamp(scene,0x9fd0ff,5.5,3,2.4,-.67,6);
 }
}
async function snack(x,y,z,s=1,crispy=false){
 const a=await model('samosa',x,y,z,PI*.9);a.scale.setScalar(s);
 let base;
 a.traverse(o=>{if(o.isMesh){o.material.color.set(0xb4560f);o.material.roughness=.84;if(!base||o.geometry.attributes.position.count>base.geometry.attributes.position.count)base=o}});
 if(preview&&!crispy)return a;
 const sampler=new MeshSurfaceSampler(base).setRandomGenerator(rand).build();
 const crust=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.78}),s>1.5?920:2200);
 const dummy=new T.Object3D();
 for(let j=0;j<crust.count;j++){
  const n=V();sampler.sample(dummy.position,n);
  const r=.00017+.00125*rand()**3;
  dummy.scale.set(r,r*.86,r*.55);dummy.quaternion.setFromUnitVectors(V(0,0,1),n.normalize());dummy.updateMatrix();
  crust.setMatrixAt(j,dummy.matrix);crust.setColorAt(j,new T.Color([0xb65a10,0x9a410b,0xe18924,0xdf8219,0xc06a2c][j%5]))
 }
 base.add(crust);
 return a
}
function sprinkle(x,y,z,r){
 const n=preview?14:64;
 for(let i=0;i<n;i++){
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
   const sn=refs.tipping=await snack(.226,1.003,1.425,1.65);sn.rotation.z=-.51;sprinkle(.232,.964,1.458,.086);
   aim([.32,1.348,1.848],[.156,1.046,1.36],42)
  }
  if(id==='sniff'||id==='wheel'){
   const sniff=id==='sniff',d=chintuDog(scene,sniff?'sniff':'mark',sniff?'':'mark',preview);
   d.update('markCart',sniff?'chintuSniff':'cartMark',.7,.64,.31);
   if(sniff){
    d.root.position.set(-.469,0,.96);d.root.rotation.y=-.48;
   }else{
    d.root.position.set(-1.26,0,.94);d.root.rotation.y=2.65;
   }
   pavementShadow(sniff?-.469:-1.26,sniff?.96:.94,.98,.44,.66);pavementShadow(-.132,1.183,.17,.13,.75);
   if(!sniff){
    const peeMat=new T.MeshStandardMaterial({color:0xf8cf28,emissive:0x6e5200,emissiveIntensity:.45,roughness:.12});
    refs.gag=scene.children.length;
    tube(scene,peeMat,.0085,[-1.06,.295,.93],[-1.01,.275,.76],[-.97,.17,.61]);
    for(let j=0;j<10;j++)ball(scene,peeMat,-.97+.035*sin(j*1.7),.13+.025*cos(j*1.3),.62+rand()*.015,.006,.008,.006);
    const puddle=mesh(scene,new T.CircleGeometry(.095,20),new T.MeshStandardMaterial({color:0xe5b818,emissive:0x4a3600,emissiveIntensity:.25,roughness:.06,transparent:true,opacity:.88}),-.97,.007,.65);
    puddle.rotation.x=-PI/2;
    refs.gagEnd=scene.children.length;
   }
   refs.food=await snack(-.036,0,1.212,.97);refs.dog=d;refs.crumbs=scene.children.length;sprinkle(-.132,0,1.183,.19);
   aim(sniff?[.58,.24,2.03]:[-.05,.50,1.90],sniff?[-.22,.203,1.143]:[-1.08,.34,.75],sniff?35:46)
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
 const gly=cyl(g,0x764225,0,.495,0,.391,.28,.24);gly.name='glyCyl';
 const oilMat=new T.MeshStandardMaterial({color:0xffa40e,roughness:.2,metalness:.37,emissive:0x9f4203,emissiveIntensity:.68});
 const oil=cyl(g,oilMat,0,1.01,0,.39,.742);oil.name='bioCyl';
 for(let j=0;j<80;j++){
  const a=j*2.4,s=.002+.009*rand();
  ball(g,0xffdb62,.389*cos(a),.66+rand()*.69,.39*sin(a),s,s,s)
 }
 tube(g,0x95653a,.046,[0,.218,0],[0,.136,.19],[0,.136,.6]);
 label(g,'BIODIESEL','',0,1.058,.416,.43,.092,'#202e32');
 label(g,'GLYCERIN','',0,.5,.416,.37,.088,'#502719');
 label(g,'SETTLER    03','',0,1.596,.447,.52,.099,'#334c56');
 return {g,gly,oil};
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
  refs.trafficStart=scene.children.length;
  const bus=await model('bus',0,0,.29);refs.bus=bus;
  busDetail(bus);
  const truck=await model('truck',-6.18,0,-.97);refs.truck=truck;prepWheels(truck,false);
  label(truck,'B20 BIODIESEL TANKER','',-.3,1.45,1.15,2.2,.36,'#174437','#ffd64f');
  label(truck,'SADAR • CITY','',2.91,2.48,0,1.64,.255,'#1c282a','#ffad3c').rotation.y=PI/2;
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
  const g=node(scene,0,.832,1.497);g.name='sieve';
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
let shadowTex;
function pavementShadow(x,z,w,d,opacity=.72,y=.004){
 if(!shadowTex){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,2,64,64,64);grad.addColorStop(0,'#170d0aff');grad.addColorStop(.52,'#170e0bc0');grad.addColorStop(1,'#170e0b00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  shadowTex=new T.CanvasTexture(c);
 }
 const mat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity});
 const plane=mesh(scene,new T.PlaneGeometry(w,d),mat,x,y,z);plane.rotation.x=-PI/2;plane.castShadow=false;return plane
}
function neem(x,z,k){
 const g=node(scene,x,0,z);g.scale.setScalar(k);
 const bark=0x564031;
 if(preview){
  tube(g,bark,.135,[0,0,0],[.042,1.07,.023],[-.036,1.77,0],[.057,2.59,0]);
  const leaves=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshStandardMaterial({roughness:.82}),160);
  const o=new T.Object3D();
  for(let i=0;i<160;i++){
   const a=i*2.4,r=.4+rand()*1.3;
   o.position.set(r*sin(a),2.8+rand()*1.7,r*cos(a));
   const s=.24+.16*rand();o.scale.set(s,s*.65,s);o.rotation.set(rand(),rand()*6,rand());o.updateMatrix();
   leaves.setMatrixAt(i,o.matrix);leaves.setColorAt(i,new T.Color().setHSL(.22+rand()*.07,.45,.18+.15*rand()));
  }
  g.add(leaves);return;
 }
 const leaves=new T.InstancedMesh(new T.SphereGeometry(1,5,3),new T.MeshStandardMaterial({roughness:.82}),9600);
 const o=new T.Object3D();let i=0;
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
function busDetail(bus=null){
 const g=bus??node(scene,0,0,.29);if(!bus)g.name="busTrim";
 const sh=mesh(g,new T.PlaneGeometry(8.6,3.62),new T.MeshBasicMaterial({map:new T.MeshBasicMaterial().map||null,transparent:true,opacity:0}),0,.005,0);
 sh.visible=false;
 for(const s of [-1,1]){
  for(let x of [-2.66,-2,-1.35,-.7,-.05,.6,1.25,1.9,2.55]){
   box(g,glare(270+x*31,122),x,2,s*1.063,.614,.875,.019);
   box(g,0x263942,x,2.23,s*1.08,.582,.304,.011);
   box(g,0x526267,x,2.064,s*1.101,.625,.017,.012);
   for(let y of [1.652,1.76,1.87])box(g,0xabab99,x,y,s*1.1,.618,.014,.012,.67);
  }
  for(let h of [.576,.62,1.376])box(g,0xffb643,0,h,s*1.076,5.78,.022,.018,.54);
 }
 box(g,0x172429,2.906,1.953,0,.041,.93,2.018);
 for(let side of [-1,1]){
  const z=side*.52;
  box(g,glare(240,74),2.934,1.973,z,.022,.847,.936,.23);
  box(g,0x0c141a,2.957,1.665,z,.02,.03,.8).rotation.x=-.4;
  tube(g,0x1b2424,.023,[2.694,2.27,side],[2.925,2.36,1.29*side],[3.096,2.24,1.29*side],[3.101,2.018,1.29*side]);
  box(g,0x232522,3.109,2.042,side*1.29,.104,.4,.205);
  ring(g,0xc0c5be,2.954,.782,.72*side,.117,.017).rotation.z=PI/2;
 }
 label(g,'CITY TRANSPORT','',.05,1.02,1.075,2.24,.298,'#8e261d');
 label(g,'B 20','',2.354,1.055,1.09,0.509,.219,'#174337','#faf4d6');
 label(g,'CITY TRANSPORT • B 20','',.05,1.02,-1.075,2.24,.298,'#174437','#fff1c8').rotation.y=PI;
 label(g,'17','',2.95,2.21,.65,.34,.211,'#181812','#ffdf65').rotation.y=PI/2;
 label(g,'UP  07   3562','',3.044,.544,0,.62,.147,'#ffca35','#201a13').rotation.y=PI/2;
 if(bus)prepWheels(bus,false);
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
 }
 label(v,'UP  07   4821','',1.556,.404,0,.416,.096,'#e8a832','#21180c').rotation.y=PI/2;
 label(v,'USED OIL','COLLECTION',-.624,.669,.632,1.16,.338,'#174653');
 label(v,'USED OIL','COLLECTION',-.624,.669,-.632,1.16,.338,'#174653').rotation.y=PI;
 prepWheels(v,true);
}
function stallDetail(){
 pavementShadow(0,.12,3.677,1.98,.85);
 const charcoal=0x28221b;
 for(let s of [-1,1]){
  const x=.98*s;
  ring(scene,charcoal,x,.224,.588,.199,.025,false);
  ring(scene,0xc9aa70,x,.224,.596,.168,.009,false);
  for(let j=0;j<16;j+=(preview?3:1))box(scene,0x977650,x,.224,.6,.007,.349,.008).rotation.z=j*.196;
  if(!preview)for(let j=0;j<12;j++)box(scene,0x2a5264,s*(j+.5)*.099,.583,.548,.006,.616,.012);
  if(!preview)for(let y of [.272,.88])for(let j=0;j<8;j++)ball(scene,0xd6ad7c,s*(j+.54)*.151,y,.575,.013,.013,.009);
  for(let j=0;j<6;j+=(preview?2:1)){
   const x=s*1.151,y=1.24+.12*j;
   const pack=box(scene,[0xad3121,0xdda121,0x187357][j%3],x,y,.602,.116,.134,.034);
   pack.rotation.z=.045*sin(j);label(scene,j%2?'CHIPS':'MASALA','',x,y,.623,.104,.046,'#a72912')
  }
 }
 for(let y of [.26,.91])box(scene,charcoal,0,y,.564,2.446,.021,.018);
 label(scene,'SAMOSA    15','KACHORI    20',.014,.527,.608,.564,.272,'#203627');
 if(!preview)for(let i=0;i<210;i++){
  const x=rand()*5-2.5,z=.657+rand()*1.82;
  if(i%4===0)ball(scene,[0x815922,0xaf8136,0x84782d][i%3],x,.002,z,.023,.003,.008).rotation.y=rand()*PI
 }
 for(let s of [-1,1])for(let j=0;j<(preview?3:9);j++){
  const x=s*(1.254+rand()*.55),y=2.84+rand()*.312;
  tube(scene,0x24231e,.004,[0,3.24,-1],[x,y,-1.52],[s*6,3.33,-.876]);
 }
}
let gaugeTex;
function gauge(g,x,y,z){
 if(!gaugeTex){
  const c=document.createElement('canvas');c.width=c.height=384;const ctx=c.getContext('2d');
  ctx.fillStyle='#e4dfc9';ctx.fillRect(0,0,384,384);
  ctx.translate(192,192);ctx.rotate(-2.3);
  for(let i=0;i<=50;i++){
   ctx.fillStyle=i>42?'#9b2013':'#252820';ctx.fillRect(-2,-168,4,i%5?13:27);ctx.rotate(.092)
  }
  ctx.rotate(-1.88);ctx.fillStyle='#982c14';ctx.fillRect(-5,-140,10,171);
  gaugeTex=new T.CanvasTexture(c);gaugeTex.colorSpace=T.SRGBColorSpace;
 }
 const o=mesh(g,new T.CircleGeometry(.079,preview?20:60),new T.MeshStandardMaterial({map:gaugeTex}),x,y,z);ring(g,0x373a3a,x,y,z,.081,.009,false)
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
const glareCache=new Map();
function glare(a,b){
 const key=a+'|'+b;
 let mat=glareCache.get(key);
 if(!mat){
  const c=document.createElement('canvas');c.width=c.height=preview?128:384;
  const d=c.getContext('2d'),sc=c.width/384;d.scale(sc,sc);
  const grad=d.createLinearGradient(0,0,0,384);
  grad.addColorStop(0,'#14242f');grad.addColorStop(.42,'#435960');grad.addColorStop(.46,'#4b6465');grad.addColorStop(1,'#15262c');
  d.fillStyle=grad;d.fillRect(0,0,384,384);
  for(let i=0;i<120;i++){
   d.fillStyle='rgba(6,19,25,.21)';d.fillRect(3.2*i,184+48*sin(i/14)+rand()*27,3.5,208)
  }
  d.fillStyle='#ffffff0d';d.beginPath();d.moveTo(a,0);d.lineTo(a+b,0);d.lineTo(a+b-135,384);d.lineTo(a-135,384);d.fill();
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  mat=new T.MeshBasicMaterial({map,toneMapped:false});glareCache.set(key,mat);
 }
 return mat
}
async function board(n){
 const g=scene;
 const liquids=async i=>(await import('./study.js')).liquidStudy(i,{g,aim,ball,box,tube,ring,cyl,mesh,node,rand,pavementShadow});
 if(n===1){await stage('plate');ball(g,wet(0x519312),.203,.961,1.452,.006,.012,.006);
 tube(g,wet(0x618a1f),.004,[.213,.991,1.461],[.206,.983,1.456],[.203,.971,1.452]);aim([.32,1.51,2.023],[.144,1.046,1.36],43);return}
 if(n===2||n===4){await stage(n===2?'sniff':'wheel');if(n===4)aim([-.05,.50,1.90],[-1.08,.34,.75],46);if(n===2)aim([.8,.215,2.18],[-.19,.243,1.115],46);return}
 if([3,5,6,25,26,27].includes(n)){
 if(n!==26)await street(n>=6);else {box(g,0x6e6762,0,-.03,0,30,.06,30);pavementShadow(-1.22,1.98,1.1,.51)}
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
 const d=chintuDog(g,n===26?'mark':'stand',n===26?'mark':'alert',preview);
 if(n===25){
  d.root.position.set(-1.82,0,1.94);d.root.rotation.y=PI;
  aim([-6.41,1.1,-.19],[-.15,1.21,1.53],53);
 }else{
  d.root.position.set(-1.22,0,1.98);d.root.rotation.y=-.68;
  const peeMat=new T.MeshStandardMaterial({color:0xf8cf28,emissive:0x6e5200,emissiveIntensity:.45,roughness:.12});
  refs.gag=g.children.length;
  tube(g,peeMat,.0085,[-1.40,.295,1.92],[-1.52,.27,2.14],[-1.65,.18,2.40]);
  for(let j=0;j<10;j++)ball(g,peeMat,-1.65+.035*sin(j*1.6),.15+.024*cos(j*1.2),2.39+rand()*.015,.006,.008,.006);
  const puddle=mesh(g,new T.CircleGeometry(.105,20),new T.MeshStandardMaterial({color:0xe5b818,emissive:0x4a3600,emissiveIntensity:.25,roughness:.06,transparent:true,opacity:.88}),-1.63,.007,2.36);
  puddle.rotation.x=-PI/2;
  refs.gagEnd=g.children.length;
  aim([-2.82,.50,.82],[-1.48,.36,2.15],46);
 }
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
 if(n===14){refs.moleculeStart=g.children.length;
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
 const mat=wet(color,preview?0:(food?.025:.58));mat.vertexColors=true;
 const geo=new T.RingGeometry(.00001,r,preview?36:144,preview?12:68);geo.rotateX(-PI/2);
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
 for(let j=0;j<(preview?14:(food?130:28));j++){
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
 const plate=refs.plate=node(g,.345,1.226,1.69);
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
 const a=chintuDog(g,'stand',i===4?'tilt':'alert',preview);a.root.position.set(-.468,0,1.002);a.root.rotation.y=i===4?-.37:2.7;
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
 refs.loadStart=g.children.length;const v=await model('ape_van',.7,0,1.68,-.21);vanDetail(v);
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
const brand=await new T.TextureLoader().loadAsync('./brand.jpg');
brand.colorSpace=T.SRGBColorSpace;brand.repeat.set(.63,.42);brand.offset.set(.185,.288);
function badge(g,x,y,z,width,yaw=0){
 const o=mesh(g,new T.PlaneGeometry(width,width*.66),new T.MeshBasicMaterial({map:brand,toneMapped:false,side:T.DoubleSide}),x,y,z);
 o.rotation.y=yaw;o.castShadow=false
}
function groupObjects(g,objects){
 const container=node(g);for(const o of objects)container.add(o);return container
}
const ease=x=>T.MathUtils.smoothstep(x,0,1),smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
async function extra(id){
 const g=scene;
 if(id==='route'){await wavFrame(15);aim([.19,1.14,5.26],[.59,1,1.58],46);return}
 if(id==='friend'){await board(3);return}
 if(id==='share'){await wavFrame(0);aim([-.42,1.5,2.81],[.36,1.411,1.51],46);return}
 if(id==='end'){
 await street(true);
 const d=chintuDog(g,'stand','tilt',preview);d.root.position.set(-.19,0,1);d.root.rotation.y=-1.14;
 pavementShadow(-.19,1,.75,.72);aim([.23,.56,2.24],[-.05,.55,1.34],43);return
 }
 if(['water','bottom','top'].includes(id)){
 await board(16);
 if(id==='water'){
 const under=g.getObjectByName('lower');under.material.color.setHex(0x97c2cf);
 g.getObjectByName('upper').material.color.setHex(0x833e0c);
 label(g,'WATER','',0,.088,.21,.139,.043,'#19536a');
 label(g,'OIL','',0,.251,.211,.104,.041,'#562705')
 }
 if(id==='bottom')aim([.18,.23,.95],[0,.146,.06],35);
 if(id==='top')aim([.12,.66,.85],[0,.406,.07],34);
 return
 }
 if(id==='gold'){await board(20);aim([.09,.49,.87],[0,.213,0],33);return}
 if(id==='dose'){
 await factory();await model('plant_tanks',0,0,0,PI);fittings();
 for(const x of [-.25,.25]){
 const b=node(g,x,0,1.02);cyl(b,0x526774,0,.43,0,.208,.84,.63);
 for(const y of [.04,.22,.65,.856])ring(b,0xaeb8b6,0,y,0,.208,.012);
 label(b,x<0?'CATALYST':'METHANOL','CLOSED FEED',0,.5,.219,.337,.122,'#722516');
 tube(b,0xa5a8ad,.023,[0,.858,0],[0,1.21,-.04],[0,1.23,-.54]);
 const wheel=ring(b,0xba3320,0,1.059,.063,.082,.01,false);wheel.name='control';
 for(let j=0;j<3;j++)box(wheel,0xa32e20,0,0,0,.16,.009,.009).rotation.z=j*PI/3;
 }
 aim([.14,1.025,3.38],[0,.834,1],47);return
 }
 if(id==='blend'){
 await factory();
 for(const x of [-.214,.214]){
 const c=x<0?0xf3b230:0xe5da99;
 label(g,x<0?'B100':'DIESEL',x<0?'20%':'80%',x,1.55,.94,.321,.147,'#134453');
 const pts=[[x,1.434,.9],[x,1.16,.9],[0,.92,.9]];
 tube(g,new T.MeshPhysicalMaterial({transparent:true,opacity:.25,depthWrite:false,roughness:.08,color:0xb6e9ff}),.054,...pts);
 const flow=tube(g,wet(c,.37),.043,...pts);flow.name='feed';
 for(let j=0;j<14;j++)ball(g,0xfff4b0,x,1.39-j*.018,.943,.005,.007,.005).name='feedBubble'
 }
 tube(g,wet(0xe0ac36,.52),.06,[0,.94,.9],[0,.69,.9],[0,.45,.9]);
 label(g,'B20','20% BIODIESEL',0,.568,.978,.398,.148,'#103431');
 aim([.035,1.12,2.93],[0,1.02,.93],43);return
 }
 throw Error(id)
}
function rigDog(d,sniffMode=false){
 const u={lift:{value:0},tail:{value:0},step:{value:0},raise:{value:0}};
 for(const o of d.root.children.filter(m=>m.isLineSegments||m===d.body)){
  o.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,u);
   shader.vertexShader='uniform float lift,tail,stepPhase,raise;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec2 pivot=vec2(.24,${sniffMode?'.25':'.465'});
    float r=lift*smoothstep(.132,.271,position.x)*${sniffMode?'(1.-smoothstep(.243,.41,position.y))':'smoothstep(.34,.486,position.y)'};
    vec2 v=position.xy-pivot;
    transformed.xy=pivot+vec2(v.x*cos(r)-v.y*sin(r),v.x*sin(r)+v.y*cos(r));
    transformed.z+=tail*(1.-smoothstep(-.32,-.21,position.x))*smoothstep(.4,.55,position.y);
    float leg=1.-smoothstep(.02,.242,position.y);
    float gait=stepPhase*sign(position.z)*sign(position.x);
    transformed.x+=leg*gait*.052;
    transformed.y+=leg*max(0.,gait)*.048;
    float foot=smoothstep(.092,.186,position.z)*(1.-smoothstep(-.15,-.08,position.x));
    transformed.y-=foot*raise*.19;
    transformed.z-=foot*raise*.115;`);
   shader.uniforms.stepPhase=u.step;
  };
  o.material.customProgramCacheKey=()=>sniffMode?'dog-low-cont':'dog-high-cont';
 }
 d.uniforms=u;d.baseHead=d.head.position.clone();d.baseQ=d.head.quaternion.clone();
 return d;
}

function makePeeRig(p0,p1,p2,dropPos,pudPos,r=0.0085,pudR=0.105){
 const peeMat=new T.MeshStandardMaterial({color:0xf8cf28,emissive:0x856000,emissiveIntensity:.55,roughness:.12});
 const grp=node(scene,0,0,0);grp.visible=false;
 tube(grp,peeMat,r,p0,p1,p2);
 const drops=[];
 for(let j=0;j<10;j++)drops.push(ball(grp,peeMat,dropPos[0]+.032*sin(j*1.7),dropPos[1]+.022*cos(j*1.3),dropPos[2]+(j%3)*.01,.0065,.0085,.0065));
 const puddle=mesh(grp,new T.CircleGeometry(pudR,20),new T.MeshStandardMaterial({color:0xe5b818,emissive:0x553e00,emissiveIntensity:.35,roughness:.06,transparent:true,opacity:.90}),...pudPos);
 puddle.rotation.x=-PI/2;
 return {grp,drops};
}

async function continuousShot(s,on){
 const g=scene,id=s.id;
 aim([0,1.4,3.0],[0,1.0,0],44);
 // Dynamic key lighting setup tuned per sequence
 if(['drop','mark_cart'].includes(id)){
  g.children.filter(l=>l.isDirectionalLight).forEach((l,idx)=>{if(idx===0)l.intensity=2.95});
  scene.environmentIntensity=.72;
 }

 const movePerson=(p,x,y,z)=>{p.root.position.set(x,y,z);if(p.root.userData.costume)p.root.userData.costume.position.set(x,y,z);};
 const seatIn=(p,veh,lx,ly,lz,yaw=0)=>{p.root.position.set(lx,ly,lz);p.root.rotation.y=yaw;veh.add(p.root);if(p.root.userData.costume){p.root.userData.costume.position.set(lx,ly,lz);p.root.userData.costume.rotation.y=yaw;veh.add(p.root.userData.costume);}};

 if(id==='drop'){
  await street(false);badge(g,-.71,.51,.616,.29);
  for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  const r=await person('raju',-.24,-.63,.18,1.7);
  const a=await person('sunil',.44,1.3,-.26,1.75);
  gesture(a,'Left',V(.49,1.145,1.67));gesture(a,'Right',V(.24,1.26,1.66));
  const plate=node(g,.345,1.226,1.69);
  cyl(plate,0xb0b8ba,0,0,0,.174,.014,.8);ring(plate,0xfafafa,0,.012,0,.168,.009);
  const bowlR=node(plate,-.086,.027,-.04);cyl(bowlR,0x9ca6aa,0,0,0,.041,.04,.72);surface(bowlR,0,.021,0,.039,0xb33914,'red');
  const bowlG=node(plate,-.086,.027,.053);cyl(bowlG,0x9ca6aa,0,0,0,.041,.04,.72);surface(bowlG,0,.021,0,.039,0x63951b,'green');
  const sn=await snack(.402,1.241,1.712,1.28,true);
  const steamMat=new T.MeshBasicMaterial({color:0xfff6e8,transparent:true,opacity:.32,depthWrite:false});
  const steams=[];for(let j=0;j<10;j++)steams.push({m:ball(g,steamMat,.402,.25,1.712,.016,.022,.016),ph:j*.1,r:.02+.015*(j%3)});
  const dustMat=new T.MeshBasicMaterial({color:0xd8bf94,transparent:true,opacity:.50,depthWrite:false});
  const dusts=[];for(let j=0;j<12;j++)dusts.push({m:ball(g,dustMat,-.04,.02,1.21,.015,.008,.015),ang:j*PI/6,spd:.16+.10*(j%3)});
  const crumbs=[];for(let j=0;j<16;j++)crumbs.push({m:mesh(g,new T.IcosahedronGeometry(.004+.005*(j%4)),j%3?0xce751f:0xffc76a,.40,1.24,1.71),ang:j*.393,spd:.14+.14*(j%4)});
  const d=rigDog(chintuDog(g,'stand','alert',preview),false);d.root.position.set(-.52,0,1.00);d.root.rotation.y=-.35;pavementShadow(-.52,1,.96,.47);
  const camK=[[0,.06,1.56,2.42],[.26,.16,1.40,2.24],[.62,.20,.70,2.34],[1,.22,.50,2.38]];
  const lookK=[[0,.36,1.24,1.62],[.26,.28,1.08,1.54],[.62,-.04,.44,1.26],[1,-.24,.28,1.14]];
  const fovK=[[0,42],[.5,45],[1,44]];
  const baseR=r.b.RightHand.quaternion.clone();
  const bgSamosas=[];for(let k=0;k<3;k++)bgSamosas.push(await snack(-.45+.09*cos(k*2.1),1.36,.20+.09*sin(k*2.1),.72));
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   if(u>.70&&u<.84){const sh=sin(PI*12*(u-.70))*Math.exp(-10*(u-.70))*.024;sc.position.y+=sh;sc.position.x+=sh*.6;}
   bgSamosas.forEach((bs,k)=>{bs.position.y=1.355+.012*sin(t*7+k*2);bs.rotation.y=t*.8+k;});
   const reach=smooth(u,.04,.22),recoil=smooth(u,.22,.48);
   if(u<.48)gesture(a,'Right',V(.24+.14*reach-.06*recoil,1.28+.06*sin(reach*PI),1.66+.04*reach));
   else gesture(a,'Right',V(.34,1.46,.12*sin(t*8)+1.48));
   const bump=smooth(u,.15,.44),wob=u>.15?sin(PI*8*(u-.15))*Math.exp(-5*(u-.15))*.09:0;
   plate.rotation.z=-.04-.40*bump+wob;plate.rotation.x=.24*bump;
   bowlR.rotation.z=.22*bump;bowlG.rotation.z=.24*bump;
   const f=Math.min(1,Math.max(0,(u-.22)/.48));
   let sy=1.241*(1-f*f)+.028,sx=.402-.44*f,sz=1.712-.50*f;
   if(u>.70){
    const iu=(u-.70)/.30;
    const h1=iu<.45?sin(PI*iu/.45)*.085:0,h2=iu>=.45&&iu<.80?sin(PI*(iu-.45)/.35)*.026:0;
    sy=.028+h1+h2;sx=-.038-.035*Math.min(1,iu*1.4);sz=1.212-.02*Math.min(1,iu*1.4);
   }
   sn.position.set(sx,sy,sz);
   sn.rotation.set(u>.70?.32*sin(PI*smooth(u,.70,.95)):f*2.8,f*1.4+smooth(u,.70,.95)*.5,-.85*sin(f*PI));
   steams.forEach((st,j)=>{
    const sp=(t*.75+st.ph)%1;st.m.visible=u<.76;
    st.m.position.set(sx+st.r*cos(t*2.4+j),sy+.05+.22*sp,sz+st.r*sin(t*2.4+j));
    const ss=.014+.018*sp;st.m.scale.set(ss,ss*1.3,ss);
   });
   const hit=Math.max(0,(u-.69)/.31);
   dusts.forEach(du=>{
    du.m.visible=hit>0&&hit<.85;
    const dr=.04+.26*smooth(hit,0,.75),ds=.018*(1-hit);
    du.m.position.set(-.04+dr*cos(du.ang),.02+.045*sin(hit*PI),1.21+dr*sin(du.ang));
    du.m.scale.set(ds*1.6,ds*.8,ds*1.6);
   });
   crumbs.forEach((c,j)=>{
    c.m.visible=u>.25;
    if(u<=.70){const cf=Math.max(0,(u-.25)/.45);c.m.position.set(sx+.02*cos(c.ang),sy-.02*(j%3)+.04*sin(cf*PI),sz+.02*sin(c.ang));}
    else{const sp=Math.min(1,(u-.70)/.24);c.m.position.set(-.04+c.spd*sp*cos(c.ang),.005+.055*sin(sp*PI),1.21+c.spd*sp*sin(c.ang));}
   });
   const lookDn=smooth(u,.52,.92);d.uniforms.lift.value=.12*(1-lookDn)-.20*lookDn+.03*sin(t*10);d.uniforms.tail.value=.08*sin(t*16);
   const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),d.uniforms.lift.value);
   d.head.position.copy(d.baseHead).sub(V(.24,.465,0)).applyQuaternion(q).add(V(.24,.465,0));d.head.quaternion.copy(q).multiply(d.baseQ);
   r.b.RightHand.quaternion.copy(baseR).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.06*sin(t*7)));
  });return true;
 }

 if(id==='mark_cart'){
  await street(false);badge(g,-.71,.51,.616,.29);
  for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  const r=await person('raju',-.24,-.63,.18,1.7);const cust=await person('sunil',1.24,1.15,-.55,1.74);
  await snack(-.036,0,1.212,.97,true);sprinkle(-.132,0,1.183,.19);
  pavementShadow(-.469,.96,.98,.44,.66);pavementShadow(-1.26,.94,.98,.44,.66);
  const dSniff=rigDog(chintuDog(g,'sniff','',preview),true);dSniff.root.position.set(-.469,0,.96);dSniff.root.rotation.y=-.48;
  const dWalk=rigDog(chintuDog(g,'stand','alert',preview),false);dWalk.root.position.set(-.469,0,.96);dWalk.root.rotation.y=2.65;
  const dMark=rigDog(chintuDog(g,'mark','mark',preview),false);dMark.root.position.set(-1.26,0,.94);dMark.root.rotation.y=2.65;
  const pee=makePeeRig([-1.06,.295,.93],[-1.01,.275,.76],[-.97,.17,.61],[-.97,.13,.62],[-.97,.007,.65]);
  const camK=[[0,.58,.26,2.04],[.38,.42,.34,2.14],[.58,-.06,.52,2.42],[.76,-.24,.58,2.54],[1,-.26,.58,2.54]];
  const lookK=[[0,-.22,.20,1.14],[.38,-.24,.28,1.12],[.58,-.74,.40,.85],[.76,-.88,.44,.70],[1,-.88,.44,.70]];
  const fovK=[[0,38],[.55,46],[1,48]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   dSniff.root.visible=u<.38;dWalk.root.visible=(u>=.38&&u<.60);dMark.root.visible=u>=.60;
   if(dSniff.root.visible){
    const su=u/.38;const l=.42*(1-smooth(su,0,.4))+.04*sin(28*t)+.42*smooth(su,.72,1);
    dSniff.uniforms.lift.value=l;dSniff.uniforms.tail.value=.06*sin(14*t);
    const q=new T.Quaternion().setFromAxisAngle(V(0,0,1),l);
    dSniff.head.position.copy(dSniff.baseHead).sub(V(.24,.25,0)).applyQuaternion(q).add(V(.24,.25,0));dSniff.head.quaternion.copy(q).multiply(dSniff.baseQ);
   }else if(dWalk.root.visible){
    const wu=(u-.38)/.22;
    dWalk.root.position.set(T.MathUtils.lerp(-.469,-1.26,wu),.015*Math.abs(sin(t*16)),T.MathUtils.lerp(.96,.94,wu));
    dWalk.root.rotation.y=T.MathUtils.lerp(-.48,2.65,wu);
    dWalk.uniforms.step.value=sin(t*16);dWalk.uniforms.tail.value=.06*sin(t*14);
    const turnQ=new T.Quaternion().setFromAxisAngle(V(0,1,0),-.74*smooth(wu,.55,1));
    dWalk.head.position.copy(dWalk.baseHead);dWalk.head.quaternion.copy(turnQ).multiply(dWalk.baseQ);
   }else{
    const mu=(u-.60)/.40;
    dMark.uniforms.raise.value=1-smooth(mu,0,.22)+smooth(mu,.88,1);
    dMark.uniforms.tail.value=.06*sin(t*12);dMark.uniforms.lift.value=.08*sin(mu*PI);
    pee.grp.visible=(mu>.18&&mu<.94);
    pee.drops.forEach((o,j)=>{o.scale.y=.006+.006*sin(j+18*t)**2});
    gesture(r,'Left',V(-.12+.14*sin(t*12),1.52,-.25));gesture(cust,'Right',V(.92,1.52,1.35));
   }
  });return true;
 }

 if(id==='sunset_oil'){
  await street(true);badge(g,-.71,.51,.616,.29);
  for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  const r=await person('raju',-.24,-.63,.18,1.7);
  surface(g,-.45,1.385,.20,.225,0x351202,'oil');
  const fryCrumbs=[],fryBubbles=[];
  for(let k=0;k<36;k++){const a=k*2.4,rk=.19*Math.sqrt(rand());fryCrumbs.push(mesh(g,new T.DodecahedronGeometry(.004+.007*rand()),k%2?0x8c3c0c:0x2b0e02,-.45+rk*cos(a),1.392,.20+rk*sin(a)));}
  for(let k=0;k<18;k++){const a=k*1.9,rk=.17*Math.sqrt(rand());fryBubbles.push(ball(g,0xffcb78,-.45+rk*cos(a),1.39,.20+rk*sin(a),.006,.004,.006));}
  const storeDrum=can(1.42,.82,'UCO 07');badge(storeDrum,0,.53,.23,.115);
  const funnel=node(g,1.54,.72,.82);
  mesh(funnel,new T.CylinderGeometry(.14,.028,.16,24,1,true),new T.MeshStandardMaterial({color:0x8e9ca0,metalness:.75,roughness:.28,side:T.DoubleSide}),0,.08,0);
  const ladlePour=node(g,1.42,1.12,.76);cyl(ladlePour,0x45494a,0,0,0,.09,.12,.6);
  const pourArc=tube(g,wet(0x521d04,.35),.016,[1.42,1.12,.76],[1.48,.96,.80],[1.54,.76,.82]);
  const cDrum2=can(.98,.98,'UCO 08');badge(cDrum2,0,.53,.23,.115);
  const im=await person('imran',2.85,1.25,-.95,1.75);
  const van=await model('ape_van',4.6,0,1.75,2.82);vanDetail(van);pavementShadow(0,0,3.2,1.6).position.set(0,.004,0);van.add(g.children[g.children.length-1]);
  const sky=g.background.clone(),baseL=g.children.filter(a=>a.isLight).map(a=>[a,a.intensity]);
  lamp(g,0xffb866,4.0,-.45,1.68,.30,2.8);lamp(g,0xffcf88,4.2,1.65,1.55,1.1,3.5);
  const camK=[[0,.15,1.62,4.40],[.34,.55,1.42,2.45],[.66,1.35,1.46,3.25],[1,1.65,1.48,3.60]];
  const lookK=[[0,-.15,1.30,.30],[.34,1.20,.98,.78],[.66,1.80,1.08,.90],[1,2.20,1.08,.98]];
  const fovK=[[0,46],[.38,42],[.72,46],[1,46]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   const eve=smooth(u,0,.45);
   g.background.set(0xffc49a).lerp(sky,eve);
   for(const [o,b] of baseL)o.intensity=b*(o.isPointLight?.35+.65*eve:2-.8*eve);
   g.environmentIntensity=.60-.12*eve;
   fryCrumbs.forEach((c,k)=>{c.position.y=1.391+.004*sin(t*9+k);});
   fryBubbles.forEach((b,k)=>{const p=(t*2.4+k*.23)%1;b.scale.setScalar(.0035+.0045*sin(p*PI));});
   const tiltOil=smooth(u,.16,.55);ladlePour.rotation.z=-.75*tiltOil;pourArc.visible=u>.18&&u<.72;
   gesture(r,'Left',V(-.08+.06*sin(t*4),1.48,.24));
   const vu=smooth(u,.26,.86),vx=T.MathUtils.lerp(4.6,2.85,vu),vz=T.MathUtils.lerp(1.75,1.05,vu);
   const dist=Math.hypot(4.6-vx,1.75-vz);
   van.position.set(vx,.004*Math.abs(sin(t*22))*(vu<1?1:0),vz);spinWheels(van,dist,.24);
   const iu=smooth(u,.30,.88);
   movePerson(im,T.MathUtils.lerp(2.85,1.98,iu),0,T.MathUtils.lerp(1.25,.88,iu));
   if(iu>0&&iu<1)gesture(im,'Right',V(im.root.position.x-.22,1.18,im.root.position.z-.18));
  });return true;
 }

 if(id==='kaala_tel'){
  await street(true);badge(g,-.71,.51,.616,.29);
  for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  const r=await person('raju',-.24,-.63,.18,1.7);
  const kX=-.45,kY=1.38,kZ=.20;
  const transOilMat=new T.MeshPhysicalMaterial({color:0xa84c0a,roughness:.12,clearcoat:.9,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide});
  mesh(g,new T.CylinderGeometry(.235,.21,.07,36),transOilMat,kX,kY-.01,kZ);
  ring(g,0xffb85c,kX,kY+.024,kZ,.232,.004);
  const frySam=[];
  for(let k=0;k<5;k++){
   const a=k*1.25,rad=k===0?.02:.115;
   const fs=await snack(kX+rad*cos(a),kY-.022,kZ+rad*sin(a),.84,true);
   fs.rotation.set(.25*sin(k),a,.35*cos(k));
   frySam.push({m:fs,a,rad,y0:kY-.020});
  }
  const bubMat=new T.MeshBasicMaterial({color:0xffe299,transparent:true,opacity:.72});
  const fryBubs=[];for(let j=0;j<42;j++){const a=j*2.39,rad=.19*Math.sqrt(rand());fryBubs.push({m:ball(g,bubMat,kX+rad*cos(a),kY-.03,kZ+rad*sin(a),.006,.006,.006),a,rad,ph:j*.07});}
  const steamMat=new T.MeshBasicMaterial({color:0xfff5e4,transparent:true,opacity:.28,depthWrite:false});
  const stms=[];for(let j=0;j<10;j++)stms.push({m:ball(g,steamMat,kX,kY+.06,kZ,.022,.028,.022),ph:j*.1});
  const jhara=node(g,kX,kY+.03,kZ);ring(jhara,0x9aa4a8,0,0,0,.072,.007);tube(jhara,0x858e92,.007,[.072,0,0],[.22,.15,.02],[.36,.28,.04]);
  lamp(g,0xff9636,4.2,kX,kY+.28,kZ+.12,2.4);lamp(g,0xff6a1a,2.6,kX,kY-.16,kZ,1.4);
  const camK=[[0,-.18,1.76,.98],[.45,-.36,1.66,.86],[1,-.52,1.62,.82]];
  const lookK=[[0,kX,kY-.01,kZ],[1,kX+.04,kY-.01,kZ]];
  const fovK=[[0,36],[1,33]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   frySam.forEach((fs,k)=>{
    const ang=fs.a+t*.55;
    fs.m.position.set(kX+fs.rad*cos(ang),fs.y0+.012*sin(t*5.5+k*1.3),kZ+fs.rad*sin(ang));
    fs.m.rotation.z=.25*sin(t*4+k);fs.m.rotation.y=ang;
   });
   fryBubs.forEach((b,j)=>{
    const cy=(t*3.2+b.ph)%1;
    b.m.position.set(kX+b.rad*cos(b.a+t*.4),kY-.035+.068*cy,kZ+b.rad*sin(b.a+t*.4));
    const s=.004+.006*sin(cy*PI);b.m.scale.set(s,s,s);
   });
   stms.forEach((st,j)=>{
    const sp=(t*.9+st.ph)%1;
    st.m.position.set(kX+.08*sin(t*2+j),kY+.04+.26*sp,kZ+.08*cos(t*2+j));
    const s=.018+.025*sp;st.m.scale.set(s,s*1.3,s);
   });
   jhara.position.set(kX+.05*cos(t*3.5),kY+.035+.015*sin(t*5),kZ+.05*sin(t*3.5));
   jhara.rotation.y=t*.8;
   gesture(r,'Left',V(kX+.36+.05*cos(t*3.5),kY+.30+.015*sin(t*5),kZ+.04+.05*sin(t*3.5)));
  });return true;
 }

 if(id==='cash_van'){
  await street(true);badge(g,-.71,.51,.616,.29);
  const r=await person('raju',1.46,.04,.55,1.79);const im=await person('imran',2.22,.96,-.95,1.75);
  for(let j=0;j<4;j++){
   const note=node(g,1.86+.009*j,1.218+.007*j,.413);refs.notes.push(note);
   note.rotation.y=-.5+j*.14;note.rotation.x=.84;box(note,0xdac67a,0,0,0,.1,.003,.177);box(note,0xefa884,0,.002,0,.102,.001,.044);
   const pr=label(note,'₹','',0,.004,0,.091,.16,'#618476','#f8ecd1');pr.rotation.x=-PI/2;pr.material.side=T.DoubleSide;
  }
  const c1=can(1.46,1.52);badge(c1,0,.53,.23,.115);const c2=can(2.0,1.3,'UCO 08');badge(c2,0,.53,.23,.115);
  const van=await model('ape_van',2.68,0,.62,-.42);vanDetail(van);
  const c1Van=can(-.45,.38,'UCO 07');badge(c1Van,0,.53,.23,.115);
  const c2Van=can(-.85,.38,'UCO 08');badge(c2Van,0,.53,.23,.115);
  van.add(c1Van);van.add(c2Van);c1Van.position.set(-.45,.38,.18);c2Van.position.set(-.88,.38,-.18);
  c1Van.visible=false;c2Van.visible=false;
  const wp1=V(),wp2=V();
  const camK=[[0,1.84,1.46,2.88],[.46,1.98,1.52,3.42],[.76,3.25,1.58,5.15],[1,4.85,1.54,6.05]];
  const lookK=[[0,1.86,1.18,.48],[.46,2.28,1.08,.75],[.76,3.35,.94,.95],[1,5.20,.92,1.72]];
  const fovK=[[0,45],[.5,46],[1,48]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   c1Van.getWorldPosition(wp1);c2Van.getWorldPosition(wp2);
   const payU=smooth(u,0,.42);
   refs.notes.forEach((n,j)=>{n.position.set(1.94+.009*j-.26*payU,1.218+.007*j+.019*sin(PI*payU),.52-.12*payU);n.rotation.z=(j-1)*.036*payU;});
   gesture(r,'Left',V(1.66,1.19,.36));
   if(u<.44)gesture(im,'Right',V(2.04-.26*payU,1.216,.58-.14*payU));
   const ld1=smooth(u,.28,.52),ld2=smooth(u,.34,.56);
   c1.position.set(T.MathUtils.lerp(1.46,wp1.x,ld1),T.MathUtils.lerp(0,wp1.y,ld1)+.42*sin(ld1*PI),T.MathUtils.lerp(1.52,wp1.z,ld1));c1.rotation.y=-.42*ld1;
   c2.position.set(T.MathUtils.lerp(2.00,wp2.x,ld2),T.MathUtils.lerp(0,wp2.y,ld2)+.38*sin(ld2*PI),T.MathUtils.lerp(1.30,wp2.z,ld2));c2.rotation.y=-.42*ld2;
   c1.visible=u<.52;c1Van.visible=u>=.52;
   c2.visible=u<.56;c2Van.visible=u>=.56;
   const stepIn=smooth(u,.46,.62),du=smooth(u,.58,1),dist=5.2*du;
   const vx=2.68+cos(.42)*dist,vz=.62+sin(.42)*dist;
   van.position.set(vx,.005*sin(t*22),vz);spinWheels(van,dist,.24);
   if(u<.62){
    movePerson(im,T.MathUtils.lerp(2.22,vx+.62,stepIn),T.MathUtils.lerp(0,-.34,smooth(u,.50,.62)),T.MathUtils.lerp(.96,vz-.22,stepIn));
    im.root.rotation.y=T.MathUtils.lerp(-.95,-.42,stepIn);
    if(im.root.userData.costume)im.root.userData.costume.rotation.y=im.root.rotation.y;
   }else{
    movePerson(im,vx+.62*cos(-.42),-.34,vz-.62*sin(-.42));
    im.root.rotation.y=-.42;if(im.root.userData.costume)im.root.userData.costume.rotation.y=-.42;
   }
  });return true;
 }

 if(id==='van_gate'){
  g.background=new T.Color(0x9bceec);box(g,0x77756e,0,-.07,0,42,.13,38);
  for(const s of [-1,1]){box(g,0xd6d4bf,s*5.4,1.42,0,6.4,2.84,.41);box(g,0x1f5860,s*2.28,2,0,.4,4,.56);neem(s*3.35,-2.15,1.18);}
  box(g,0x27665a,0,3.78,0,5,.93,.54);label(g,'BIO-FUEL PLANT','RECEIVING   /   GATE 02',0,3.78,.28,4.8,.88,'#27665a');
  await model('plant_tanks',0,0,-4.5);
  box(g,0x37474f,0,2.9,-9.2,18,5.8,.4);box(g,0x586970,0,5.2,-6.5,14,.25,5.5);
  for(const sx of [-5.8,-3.9,4.2,6.0]){cyl(g,0xb8c4c6,sx,2.2,-6.8,.78,4.4,.65);for(const ry of [1.2,2.6,3.8])ring(g,0x395862,sx,ry,-6.8,.80,.03);}
  tube(g,0x93a2a6,.07,[-5.8,3.6,-6.8],[-2.2,3.6,-4.5],[2.2,3.6,-4.5],[6.0,3.6,-6.8]);
  label(g,'BIODIESEL REFINERY','FILTER  •  REACTOR  •  B20 BLEND',0,4.6,-6.4,5.6,.75,'#14424d','#ffd75a');
  const van=await model('ape_van',2.8,0,4.4,2.6);vanDetail(van);
  const im=await person('imran',0,0,0,1.75);seatIn(im,van,.58,-.34,0,0);
  const cA=can(-.45,.38,'UCO 07');badge(cA,0,.53,.23,.115);van.add(cA);cA.position.set(-.45,.38,.18);
  const cB=can(-.88,.38,'UCO 08');badge(cB,0,.53,.23,.115);van.add(cB);cB.position.set(-.88,.38,-.18);
  const camK=[[0,5.8,1.65,9.6],[.5,2.2,2.05,10.2],[1,-.2,2.85,10.8]];
  const lookK=[[0,1.6,1.25,2.8],[.5,.1,1.65,.2],[1,-.4,2.35,-3.6]];
  const fovK=[[0,48],[1,54]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   const vu=smooth(u,0,1),dist=5.8*vu;
   van.position.set(2.8+cos(2.6)*dist,.006*sin(t*22),4.4-sin(2.6)*dist);
   spinWheels(van,dist,.24);
  });return true;
 }

 if(id==='plant_prep'){
  await factory();await model('plant_tanks',0,0,0,PI);fittings();badge(g,0,1.424,.548,.33);
  for(let j=0;j<3;j++)label(g,['B100','REACTOR','FILTER'][j],'',1.4*(j-1),1.72,.541,.734,.165,'#144552');
  const sg=node(g,-1.4,.832,1.497);sg.name='sieve';cyl(sg,0x728286,0,-.086,0,.269,.18,.8);ring(sg,0xcdd1bb,0,.023,0,.269,.016);
  cyl(sg,0x52626b,0,-.24,0,.18,.18,.7);tube(sg,0x75858b,.03,[0,-.32,0],[.52,-.36,-.12],[1.04,-.06,-.24]);
  surface(sg,0,.004,0,.223,0x572306,'oil');
  for(let i=-24;i<=24;i++)for(let j=0;j<2;j++){const d=.0105*i,m=box(sg,0xacb7ad,0,.006,d,2*Math.sqrt(.264**2-d*d),.001,.0015,.55);if(j){m.rotation.y=PI/2;m.position.set(d,.007,0)}}
  const crumbs=[];for(let j=0;j<56;j++){const a=j*2.4,k=.04+rand()*.154;crumbs.push(mesh(sg,new T.IcosahedronGeometry(.004+.012*rand()),j%2?0xa34f1b:0x40220d,cos(a)*k,.016,k*sin(a)));}
  const sStream=tube(sg,wet(0x73320d,.36),.02,[-.12,.334,0],[-.081,.205,0],[0,.021,0]);
  tube(sg,0x54626b,.048,[-.47,.525,-.13],[-.2,.493,0],[-.13,.314,0]);
  const sDrops=[];for(let j=0;j<8;j++)sDrops.push(ball(sg,wet(0x88420c,.4),.04*cos(j*1.7),-.04,.04*sin(j*1.7),.009,.015,.009));
  const dwG=new T.MeshPhysicalMaterial({color:0xbceeff,transparent:true,opacity:.22,depthWrite:false,roughness:.08});
  const sepGrp=node(g,-.36,.52,1.26);
  cyl(sepGrp,dwG,0,.44,0,.155,.84);cyl(sepGrp,0x6e7f84,0,.01,0,.16,.04,.6);
  cyl(sepGrp,dwG,0,-.18,0,.032,.34);cyl(sepGrp,wet(0x4dbcf0,.45),0,-.18,0,.020,.34);
  const waterCol=cyl(sepGrp,wet(0x3ab0e8,.45),0,.18,0,.142,.26);
  const oilCol=cyl(sepGrp,wet(0x78360b,.32),0,.55,0,.142,.42);
  const sepRing=ring(sepGrp,0xffe49e,0,.31,0,.144,.005);
  const wDrop=[];for(let j=0;j<6;j++)wDrop.push(ball(sepGrp,lit(0x64dcff),0,-.04,.012*sin(j),.011,.018,.011));
  cyl(g,0x274048,-.36,.16,1.26,.16,.24);cyl(g,wet(0x3ab0e8,.4),-.36,.27,1.26,.145,.02);
  label(g,'WATER OUT','SEPARATED LAYER',-.36,1.28,1.38,.44,.13,'#155e75','#c6f5ff');
  const wa=await person('worker_a',.98,.878,-.89,1.77);const wb=await person('worker_b',1.82,.85,-2.2,1.72);
  const camK=[[0,.20,2.25,4.85],[.22,-1.18,1.34,2.30],[.48,-1.40,1.22,2.28],[.72,-.36,1.06,2.82],[1,-.10,1.02,2.78]];
  const lookK=[[0,0,1.25,.80],[.22,-1.38,.92,1.48],[.48,-1.38,.86,1.46],[.72,-.36,.84,1.26],[1,-.24,.82,1.22]];
  const fovK=[[0,52],[.35,42],[1,44]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   crumbs.forEach((cr,j)=>{cr.position.y=.016+.008*sin(t*8+j);cr.rotation.y=t*1.5+j;});
   sDrops.forEach((d,j)=>{const cy=(t*2.6+j*.29)%1;d.position.y=-.02-.14*cy;});
   sStream.scale.set(1+.08*sin(t*14),1,1+.08*cos(t*14));
   const sepU=smooth(u,.45,.96);
   const hWater=T.MathUtils.lerp(.12,.38,sepU),hOil=T.MathUtils.lerp(.62,.36,sepU);
   waterCol.scale.y=hWater/.26;waterCol.position.y=hWater*.5;
   oilCol.scale.y=hOil/.42;oilCol.position.y=hWater+hOil*.5;
   sepRing.position.y=hWater;
   wDrop.forEach((d,j)=>{const cy=(t*2.8+j*.33)%1;d.position.y=-.02-.28*cy;});
   gesture(wa,'Left',V(.74,1.10+.08*sin(t*4),1.05));gesture(wb,'Right',V(1.62,1.18+.06*sin(t*3),.72));
  });return true;
 }

 if(id==='reactor_mix'){
  await factory();await model('plant_tanks',0,0,0,PI);fittings();
  const rx=node(g,0,0,1.08);
  for(const a of [0.6,2.5,3.8,5.6])cyl(rx,0x455567,.40*cos(a),.18,.40*sin(a),.036,.36,.7);
  cyl(rx,0x356072,0,.38,0,.46,.14,.7);cyl(rx,0x356072,0,1.62,0,.46,.14,.7);
  for(const y of [.32,.44,1.56,1.68])ring(rx,0x8fa3a8,0,y,0,.455,.022);
  const rGlass=new T.MeshPhysicalMaterial({transparent:true,opacity:.14,color:0xb8f4ff,roughness:.06,depthWrite:false});
  cyl(rx,rGlass,0,1.00,0,.44,1.10);
  for(let j=0;j<4;j++)ring(rx,0xeb6b1c,0,.48+.055*j,0,.448,.012);
  const mixCoreMat=new T.MeshPhysicalMaterial({color:0x6e2e0a,roughness:.38,clearcoat:.25,transparent:true,opacity:.84});
  cyl(rx,mixCoreMat,0,.92,0,.415,.88);
  const shaft=node(rx,0,1.00,0);cyl(shaft,0xc2ccd0,0,.18,0,.028,1.15,.9);
  for(let k=0;k<4;k++){
   const ang=k*PI/2,bl=box(shaft,0xd0d9dd,.18*cos(ang),-.16,.18*sin(ang),.32,.11,.014,.85);
   bl.rotation.set(.35,ang,0);
  }
  const vortex=[],steamV=[];
  for(let j=0;j<64;j++){
   const a=j*2.39,r=.12+.26*Math.sqrt(rand()),y=.56+rand()*.72;
   vortex.push({m:ball(rx,lit(j%3?0xffce47:0x78f0ff),r*cos(a),y,r*sin(a),.011,.015,.011),a,r,y,sp:4+3*(j%3)});
  }
  for(let j=0;j<10;j++)steamV.push({m:ball(rx,new T.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.26,depthWrite:false}),0,1.4,.1,.02,.03,.02),ph:j*.1});
  label(rx,'REACTOR  02','CHEMICAL + HEAT',0,1.62,.47,.68,.15,'#14424d','#ffd85a');
  const dial=node(g,.52,1.38,1.42);cyl(dial,0xe8e2cc,0,0,0,.13,.03).rotation.x=PI/2;ring(dial,0x2a2f32,0,0,.015,.135,.014,false);
  const pNeed=box(dial,0xb02216,0,.04,.025,.01,.09,.008);
  const controls=[],chemPulses=[];
  for(const side of [-1,1]){
   const bx=side*.78,b=node(g,bx,0,.98);
   cyl(b,0x526774,0,.43,0,.208,.84,.63);for(const y of [.04,.22,.65,.856])ring(b,0xaeb8b6,0,y,0,.208,.012);
   label(b,side<0?'CATALYST':'METHANOL','DOSING',0,.5,.219,.337,.122,'#722516');
   const pts=[V(bx,.86,.98),V(bx,1.64,.98),V(side*.22,1.64,1.08),V(side*.18,1.42,1.08)];
   const cv=new T.CatmullRomCurve3(pts);
   tube(g,new T.MeshPhysicalMaterial({transparent:true,opacity:.30,color:0x8be9ff,depthWrite:false}),.032,...pts.map(p=>p.toArray()));
   for(let j=0;j<8;j++)chemPulses.push({m:ball(g,lit(side<0?0xffdc4d:0x60f0ff),bx,.86,.98,.018,.018,.018),cv,ph:j*.125});
   const w=ring(b,0xba3320,0,1.059,.063,.082,.01,false);for(let j=0;j<3;j++)box(w,0xa32e20,0,0,0,.16,.009,.009).rotation.z=j*PI/3;controls.push(w);
  }
  const wa=await person('worker_a',-.95,.95,.45,1.77);
  lamp(g,0xffcb78,1.6,-1.45,1.95,2.4,5.0);
  const camK=[[0,-.72,1.22,2.75],[.38,-.52,1.16,2.52],[.62,.14,1.18,2.58],[1,.38,1.14,2.42]];
  const lookK=[[0,-.55,.95,.98],[.38,-.12,1.02,1.05],[.62,0,1.05,1.08],[1,.05,1.04,1.08]];
  const fovK=[[0,46],[.5,45],[1,43]];
  const cStart=new T.Color(0x5c2408),cMid=new T.Color(0xd97914),cEnd=new T.Color(0xffca3a);
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   controls.forEach(c=>c.rotation.z=8.5*u);
   shaft.rotation.y=t*14.0;
   pNeed.rotation.z=.8-2.2*smooth(u,.15,.85)+.08*sin(t*18);
   const mixU=smooth(u,.18,.95);
   if(mixU<.5)mixCoreMat.color.copy(cStart).lerp(cMid,mixU*2);
   else mixCoreMat.color.copy(cMid).lerp(cEnd,(mixU-.5)*2);
   vortex.forEach(vx=>{const a=vx.a+t*vx.sp,y=.52+((vx.y-.52+t*.25)%.82);vx.m.position.set(vx.r*cos(a),y,vx.r*sin(a));});
   chemPulses.forEach(cp=>{const s=(t*1.6+cp.ph)%1;cp.m.position.copy(cp.cv.getPointAt(s));});
   steamV.forEach(sv=>{const sp=(t*1.4+sv.ph)%1;sv.m.position.set(.12*sin(sv.ph*20+t*3),1.40+.24*sp,.08*cos(sv.ph*15));});
   gesture(wa,'Left',V(-.78,.98+.08*sin(t*6),1.04));
  });return true;
 }

 if(id==='settler'){
  await factory();const ves=vessel(0,.38);barrel(g,1.27,-.18);
  const clk=node(g,-.68,1.66,.42);cyl(clk,0xe8e2cc,0,0,0,.19,.035).rotation.x=PI/2;ring(clk,0x2a2f32,0,0,.02,.20,.018,false);
  const hand=box(clk,0x992218,0,.05,.03,.014,.12,.01);label(clk,'4 HRS','SETTLING',0,-.28,.03,.40,.14,'#1b353e','#ffe878');
  cyl(g,0x4e5c64,0,.08,.76,.22,.16,.5);cyl(g,0x5a2e16,0,.10,.76,.20,.10);
  const gDrain=tube(g,wet(0x633219,.28),.025,[0,.14,.60],[0,.11,.74],[0,.02,.76]);
  cyl(g,0x33444b,1.25,.25,.62,.24,.50);
  const {liquidStudy}=await import('./study.js');
  const goldGrp=node(g,1.25,.49,.62);
  const goldStudy=liquidStudy(4,{g:goldGrp,aim:()=>{},ball,box,tube,ring,cyl,mesh,node,rand,pavementShadow},0);
  for(const c of goldGrp.children.slice(0,22))if(c.geometry?.type==='BoxGeometry')c.visible=false;
  tube(g,0x9ab0b5,.024,[.41,1.25,.38],[.92,1.26,.52],[1.14,1.02,.62]);
  const goldPour=tube(g,wet(0xffda44,.75),.016,[1.14,1.02,.62],[1.18,.86,.62],[1.21,.73,.62]);
  const camK=[[0,-.15,1.42,3.45],[.40,-.08,1.20,2.85],[.64,.82,1.12,2.10],[.76,1.40,.96,1.52],[1,1.46,.92,1.42]];
  const lookK=[[0,-.15,1.12,.38],[.40,-.05,1.10,.40],[.64,.85,.88,.54],[.76,1.24,.72,.62],[1,1.24,.70,.62]];
  const fovK=[[0,45],[.65,42],[1,35]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   hand.rotation.z=-t*5.4;
   const su=smooth(u,.08,.68),gH=T.MathUtils.lerp(.54,.20,su),oH=T.MathUtils.lerp(.40,.88,su);
   ves.gly.scale.y=gH/.28;ves.gly.position.y=.35+gH*.5;
   ves.oil.scale.y=oH/.742;ves.oil.position.y=.35+gH+oH*.5;
   gDrain.visible=u>.22&&u<.78;
   goldPour.visible=u>.52;
   goldStudy.update(t);
  });return true;
 }

 if(id==='lab_blend'){
  await factory();
  // Left bay: washed crystal-clear golden B100 sample & supervisor
  await person('supervisor',-1.22,.86,.35);
  box(g,0xcac8b8,-1.22,.949,1.525,1.1,.058,.58);box(g,0x152832,-1.22,1.009,1.543,.45,.061,.34);
  const gl=new T.MeshStandardMaterial({color:0x9bddfc,transparent:true,opacity:.20,depthWrite:false});
  cyl(g,gl,-1.22,1.199,1.5,.09,.316);mesh(g,new T.CylinderGeometry(.085,.085,.229,48,1,true),wet(0xffdc50,.78),-1.22,1.155,1.5);
  surface(g,-1.22,1.2695,1.5,.085,0xffdc50,'sample');label(g,'B100','WASHED PURE',-1.22,1.139,1.592,.18,.07,'#edebe0','#312721');
  label(g,'SAMPLE 07','QUALITY CHECK',-1.22,1.021,1.745,.32,.078,'#135845');
  // Right bay: Industrial Fuel Blending Station (B100 + Diesel Tanks -> Swirling Static Mixer -> B20 Tank)
  const bx=.45;
  box(g,0x334248,bx,.46,.92,1.18,.06,.52,.65);box(g,0x495960,bx,.23,.92,1.10,.46,.42,.55);
  const curves=[],feeds=[],bubbles=[];
  for(const side of [-1,1]){
   const x=bx+side*.34,c=side<0?0xffc936:0xded596;
   cyl(g,0x586b72,x,1.52,.92,.18,.44,.6);ring(g,0xa6b4b8,x,1.74,.92,.185,.014);
   cyl(g,wet(c,.45),x,1.52,.92,.15,.36);
   label(g,side<0?'B100':'DIESEL',side<0?'20%':'80%',x,1.52,1.11,.28,.13,'#134453');
   const pts=[V(x,1.30,.92),V(x,1.14,.92),V(bx+side*.08,1.02,.92)],cv=new T.CatmullRomCurve3(pts);curves.push(cv);
   tube(g,new T.MeshPhysicalMaterial({transparent:true,opacity:.26,depthWrite:false,roughness:.08,color:0xb6e9ff}),.042,[x,1.30,.92],[x,1.14,.92],[bx+side*.08,1.02,.92]);
   const fl=tube(g,wet(c,.40),.032,[x,1.30,.92],[x,1.14,.92],[bx+side*.08,1.02,.92]);feeds.push(fl);
   for(let j=0;j<8;j++)bubbles.push({m:ball(g,0xfff4b0,x,1.30,.92,.0055,.0075,.0055),cv,ph:j*.125});
  }
  const mixGrp=node(g,bx,.82,.92);
  cyl(mixGrp,new T.MeshPhysicalMaterial({transparent:true,opacity:.22,color:0xa8eeff,depthWrite:false,roughness:.06}),0,0,0,.14,.42);
  for(const y of [-.20,.20])ring(mixGrp,0x8ea0a6,0,y,0,.145,.014);
  const mixShaft=node(mixGrp,0,0,0);cyl(mixShaft,0xd2dade,0,0,0,.018,.38,.8);
  for(let k=0;k<4;k++){const b=box(mixShaft,0xe0e8ec,0,-.12+.08*k,0,.20,.012,.04,.8);b.rotation.y=k*PI/4;}
  const mixFluid=cyl(mixGrp,wet(0xe5b232,.55),0,-.04,0,.122,.28);
  cyl(g,new T.MeshPhysicalMaterial({transparent:true,opacity:.24,color:0xbef2ff,depthWrite:false}),bx,.36,.92,.22,.44);
  const outFill=cyl(g,wet(0xf2b729,.52),bx,.16,.92,.20,.36);
  ring(g,0x8a9aa0,bx,.58,.92,.225,.015);
  label(g,'B20  BIODIESEL','20% BLEND READY',bx,.36,1.15,.44,.16,'#103431','#ffd859');
  const camK=[[0,-1.18,1.48,2.86],[.26,-1.10,1.42,2.78],[.46,.45,1.26,2.85],[.78,.45,1.08,2.55],[1,.45,1.02,2.42]];
  const lookK=[[0,-1.22,1.18,1.50],[.26,-1.10,1.16,1.44],[.46,.45,1.02,.92],[1,.45,.90,.92]];
  const fovK=[[0,43],[.45,46],[1,45]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   const topFill=smooth(u,.24,.62),botFill=smooth(u,.48,.90);
   feeds.forEach(f=>f.geometry.setDrawRange(0,Math.floor(f.geometry.index.count*topFill/3)*3));
   mixShaft.rotation.y=t*12.0;
   mixFluid.scale.y=Math.max(.05,smooth(u,.35,.70));mixFluid.position.y=-.16+.16*mixFluid.scale.y;
   outFill.scale.y=Math.max(.02,botFill);outFill.position.y=.15+.18*botFill;
   bubbles.forEach(b=>{const s=(t*.9+b.ph)%1;b.m.visible=topFill>0.05&&s<=topFill;b.m.position.copy(b.cv.getPointAt(s));});
  });return true;
 }

 if(id==='highway'){
  await plantStage('road');
  const bus=refs.bus,truck=refs.truck;
  box(g,0xdfded1,1.33,.82,2.05,.73,1.64,.51);box(g,0x12746c,1.33,.353,2.05,.74,.69,.52);
  label(g,'BLEND B20','20% BIODIESEL',1.33,1.34,2.317,.685,.271,'#124138','#ffcf3d');
  badge(g,1.33,.931,2.318,.375);
  const hose=tube(g,0x161e21,.037,[1.66,1.09,2.176],[1.93,.363,2.34],[2.31,.49,2.27],[2.37,.97,1.4]);
  const drv=await person('bus_driver',0,0,0,1.71);seatIn(drv,bus,2.30,.38,.36,0);
  const cond=await person('bus_conductor',.32,1.8,.77,1.75);
  const dashes=[];for(let i=-4;i<=14;i++)dashes.push(box(g,0xfed36e,i*2.8,.006,-0.65,1.25,.01,.11));
  const exhMat=new T.MeshBasicMaterial({color:0xf2f7f5,transparent:true,opacity:.26,depthWrite:false});
  const exhs=[];for(let j=0;j<8;j++)exhs.push({m:ball(g,exhMat,-3.1,.45,.4,.06,.05,.06),ph:j*.125});
  on((t,u,v,sc)=>{
   const dock=smooth(u,.16,.28);
   hose.position.set(-.18*dock,.08*dock,.18*dock);hose.scale.set(1-.45*dock,1-.15*dock,1-.55*dock);
   const go=smooth(u,.28,1),dB=9.5*go,dT=15.5*go;
   bus.position.set(dB,.007*sin(t*22)*(go>0&&go<1?1:0),.48);spinWheels(bus,dB,.44);
   truck.position.set(1.6+dT,.008*sin(t*19)*(go>0&&go<1?1:0),-1.78);spinWheels(truck,dT,.44);
   exhs.forEach(e=>{
    const p=(t*1.8+e.ph)%1;e.m.visible=go>.04;
    e.m.position.set(dB-3.1-p*1.4,.46+p*.35,.48+.12*sin(t*3+e.ph*6));
    const s=.04+.12*p;e.m.scale.set(s,s*.8,s);
   });
   const cx=T.MathUtils.lerp(4.4,3.4+dB,.35+.65*smooth(u,.22,1));
   const cz=T.MathUtils.lerp(7.8,15.8,smooth(u,.22,.68));
   const cy=T.MathUtils.lerp(1.56,3.15,smooth(u,.22,.68));
   camSpline([[0,cx,cy,cz],[1,cx,cy,cz]],[[0,2.2+dB,1.35,-.55],[1,2.2+dB,1.35,-.55]],[[0,48],[.4,54],[1,56]],sc,0);
   gesture(cond,'Left',V(.25,1.56+.12*sin(t*7),1.9));
  });return true;
 }

 if(id==='bus_mark'){
  await street(true);badge(g,-.71,.51,.616,.29);
  await person('raju',-.24,-.63,.18,1.7);await person('sunil',1.15,1.15,-.55,1.74);
  lamp(g,0xffd68e,6.5,-2.9,1.35,.9,7.0);lamp(g,0xffe4aa,5.5,-3.6,2.2,3.4,7.5);
  const bus=await model('bus',-2.85,0,3.22,0);busDetail(bus);
  const drv=await person('bus_driver',0,0,0,1.71);seatIn(drv,bus,2.30,.38,.36,0);
  const dWalk=rigDog(chintuDog(g,'stand','alert',preview),false);dWalk.root.position.set(-2.28,0,1.26);dWalk.root.rotation.y=-.45;
  const dMark=rigDog(chintuDog(g,'mark','mark',preview),false);dMark.root.position.set(-1.62,0,1.56);dMark.root.rotation.y=-.10;
  const pee=makePeeRig([-1.76,.285,1.66],[-1.62,.25,1.90],[-1.48,.16,2.14],[-1.50,.13,2.12],[-1.52,.007,2.00],.012,.145);
  pavementShadow(-1.62,1.56,1.0,.48,.66);
  const camK=[[0,1.65,1.98,9.20],[.22,-1.15,1.48,8.00],[.40,-3.75,.64,1.72],[.75,-3.68,.64,1.74],[1,-3.68,.64,1.74]];
  const lookK=[[0,-.65,1.35,2.95],[.22,-1.10,1.05,2.80],[.40,-1.60,.38,2.02],[1,-1.60,.38,2.02]];
  const fovK=[[0,50],[.42,52],[1,52]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   const bu=smooth(u,0,.38),bx=3.01*bu;
   bus.position.set(-2.85+bx,.004*sin(t*18)*(bu<1?1:0),3.22);
   bus.rotation.z=-.018*sin(bu*PI);
   spinWheels(bus,bx,.44);
   dWalk.root.visible=u<.38;dMark.root.visible=u>=.38;
   if(dWalk.root.visible){
    const wu=u/.38;dWalk.root.position.set(T.MathUtils.lerp(-2.28,-1.62,wu),.014*Math.abs(sin(t*16)),T.MathUtils.lerp(1.26,1.56,wu));
    dWalk.root.rotation.y=T.MathUtils.lerp(-.45,-.10,wu);dWalk.uniforms.step.value=sin(t*16);dWalk.uniforms.tail.value=.07*sin(t*14);
    const turnQ=new T.Quaternion().setFromAxisAngle(V(0,1,0),-.74*smooth(wu,.55,1));
    dWalk.head.position.copy(dWalk.baseHead);dWalk.head.quaternion.copy(turnQ).multiply(dWalk.baseQ);
   }else{
    const mu=(u-.38)/.62;
    dMark.uniforms.raise.value=1-smooth(mu,0,.20)+smooth(mu,.90,1);
    dMark.uniforms.tail.value=.06*sin(t*12);dMark.uniforms.lift.value=.08*sin(mu*PI);
    pee.grp.visible=(mu>.18&&mu<.94);
    pee.drops.forEach((o,j)=>{o.scale.y=.006+.006*sin(j+18*t)**2});
   }
  });return true;
 }

 if(id==='finale'){
  await street(true);badge(g,-.71,.51,.616,.29);
  surface(g,-.45,1.385,.20,.225,0x351202,'oil');
  for(let i=0;i<8;i++)await snack(.33+i%4*.17,1+.084*Math.floor(i/4),.449,1.57);
  lamp(g,0xffe09c,7.0,.15,2.2,3.4,8.5);
  const r=await person('raju',-.24,-.63,.18,1.72);const s0=await person('sunil',.68,1.02,-.35,1.73);
  const d=rigDog(chintuDog(g,'stand','tilt',preview),false);d.root.position.set(.15,0,.98);d.root.rotation.y=-.9;pavementShadow(.15,.98,.85,.45);
  const camK=[[0,.45,1.50,5.20],[.55,.10,1.50,4.98],[1,-.10,1.48,4.90]];
  const lookK=[[0,0,1.32,.40],[1,0,1.32,.40]];const fovK=[[0,52],[1,52]];
  on((t,u,v,sc)=>{
   camSpline(camK,lookK,fovK,sc,u);
   d.uniforms.tail.value=.09*sin(t*16);d.uniforms.lift.value=.09*sin(t*4);
   gesture(r,'Left',V(-.08+.08*sin(t*5),1.52,-.22));gesture(s0,'Right',V(.46,1.54+.06*cos(t*5),1.28));
  });return true;
 }
 return false;
}
function byRoleRef(g,name){return g.children.find(o=>o.userData?.role===name);}
export async function createShot(s){
 const id=s.id;
 seed=95;refs={notes:[],people:[]};
 scene=new T.Scene();scene.environment=hdr;scene.environmentIntensity=.64;
 const key=light(0xffefd4,2.38,-3,5,3);key.castShadow=true;key.shadow.mapSize.setScalar(1536);key.shadow.normalBias=.001;
 scene.add(new T.HemisphereLight(0xfffaf0,0xd6ac89,.7));light(0xffda9f,1.9,1,2,-3);
 const g=scene,actions=[],on=fn=>actions.push(fn);
 const handled=await continuousShot(s,on);
 const c=cam;
 if(handled){
  if(preview){
   g.traverse(o=>{
    if(o.material?.transmission>0){o.material.transmission=0;o.material.roughness=.21}
    if(o.isLineSegments&&o.geometry.attributes.position.count>50000)o.geometry.setDrawRange(0,0)
   });
  }
  return {g,c,update(t){
   const u=Math.min(1,Math.max(0,(t-s.start)/(s.end-s.start))),v=.25*u+.75*ease(u);
   for(const fn of actions)fn(t,u,v,c);
  },dispose(){release(g)}};
 }
 if(/^w\d/.test(id))await wavFrame(+id.slice(1));
 else if(/^b\d/.test(id))await board(+id.slice(1));
 else await extra(id);
 const focal=c.userData.focus.clone(),eye=c.position.clone(),offset=eye.clone().sub(focal);
 const people=r.people;
 const byRole=name=>g.children.find(o=>o.userData.role===name);
 const dog=g.userData.dogs?.[0];
 const all=g.children.slice();
 // Printed marks sit on the actual props, in addition to the moving caption signature.
 if(['w0','w1','w3','w4','w5','w6','w7','w8','w16','b25','b27','friend','share','end'].includes(id))badge(g,-.71,.51,.616,.29);
 for(const o of all.filter(o=>o.name==='drum'))badge(o,0,.53,.23,.115);
 if(['b11','b13','b19'].includes(id))badge(g,0,1.424,.548,.33);
 if(id==='b22'||id==='b23')badge(g,1.33,.931,2.318,.375);
 if(id==='b24')badge(g,1.66,1.02,1.39,.524);
 if(id==='w15'||id==='route'){
 const moving=groupObjects(g,all.slice(r.loadStart));
 on((t,u,v)=>{moving.position.x=id==='route'?-1.03+2.1*v:.38*v;moving.position.z=moving.position.x*.21;moving.position.y=.006*sin(t*21)})
 }
 if(id==='b24'){
 const moving=groupObjects(g,g.children.slice(r.trafficStart));
 on((t,u,v)=>{moving.position.x=-3+6*u;c.position.x+=moving.position.x;c.lookAt(focal.clone().add(moving.position))});
 }
 if(id==='b25'||id==='b10'){
 const bus=byRole(id==='b25'?'bus':'ape_van');const base=bus.position.clone();
 on((t,u,v)=>{bus.position.copy(base);if(id==='b25')bus.position.x+=2.6*(1-v);else bus.position.z-=1.43*v})
 }
 if(id==='b23'||id==='b22'){
  const glow=lamp(g,0xffbd63,1,1.4,1.28,2.5,1.2);
  if(glow)on(t=>{glow.intensity=.68+.21*sin(t*10)})
 }
 if(id==='w8'){
 const sky=g.background.clone(),baseLights=all.filter(a=>a.isLight).map(a=>[a,a.intensity]);
 on((t,u,v)=>{g.background.set(0xffc49a).lerp(sky,v);for(const [o,b] of baseLights)o.intensity=b*(o.isPointLight?.12+.88*v:2-v);g.environmentIntensity=.58-.41*v})
 }
 if(r.plate)on((t,u,v)=>{r.plate.rotation.z=-.035*v});
 if(r.tipping){
 const p=r.tipping.position.clone();
 on((t,u,v)=>{r.tipping.position.copy(p).add(V(.065*(v-1),.062*(1-v),0));r.tipping.rotation.z=-.08-.44*v})
 }
 if(id==='w2'){
 const food=r.food,crumbs=all.slice(r.crumbs);
 on((t,u,v)=>{
 const f=Math.min(1,u/.69),b=Math.max(0,sin(PI*(u-.69)/.31))*.049;
 food.position.y=.552*(1-f*f)+b;food.rotation.z=-.86*sin(f*PI);
 crumbs.forEach((q,j)=>{q.position.y=.002+(1-f*f)*(.42+.032*(j%7))+b*(1+j%4);q.visible=u>.08});
 const lift=food.position.y-.31;c.position.y+=lift*.69;c.lookAt(focal.clone().add(V(0,lift*.84,0)))
 })
 }
 for(const {b,id:role} of people){
 const head=b.Head,base=head.quaternion.clone(),amp=role==='raju'?.14:.073;
 const hand=b.RightHand,grip=hand?.quaternion.clone();
 on((t,u,v)=>{
 head.quaternion.copy(base).multiply(new T.Quaternion().setFromEuler(new T.Euler(.038*sin(t*4.3)+amp*sin(PI*u),amp*sin(t*3.3),.032*sin(4*t))));
 if(hand)hand.quaternion.copy(grip).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),.043*sin(t*6)))
 });
 }
 if(id==='w12'||id==='w13'){
 r.notes.forEach((note,j)=>{const p=note.position.clone();on((t,u,v)=>{note.position.copy(p).add(V(-.033*v,.019*sin(PI*u),-.047*v));note.rotation.z=(j-1)*.036*v})});
 on((t,u,v)=>{gesture(r.seller,'Left',V(1.733,1.19,.298+.036*v));gesture(r.courier,'Right',V(1.912-.057*v,1.216,.561-.047*v))})
 }
 if(dog&&dog.root.visible)animateDog(dog,id,on);
 if(preview){
  g.traverse(o=>{
   if(o.material?.transmission>0){o.material.transmission=0;o.material.roughness=.21}
   if(o.isLineSegments&&o.geometry.attributes.position.count>50000)o.geometry.setDrawRange(0,0)
  })
 }
 if(r.gag!=null){
 const gag=all.slice(r.gag,r.gagEnd??(r.gag+(id==='w6'?13:3)));
 on((t,u)=>gag.forEach((o,j)=>{o.visible=u>.14&&u<.90;if(j>0&&j<gag.length-1)o.scale.y=.006+.006*sin(j+18*t)**2}))
 }
 if(id==='b14'){
 const parts=all.slice(r.moleculeStart+130);
 parts.forEach((o,j)=>{const p=o.position.clone(),k=j%15;
 on((t,u,v)=>{o.position.copy(p);o.position.x+=(k<3?-.088:.055)*smooth(u,.42,.78);o.position.y+=.028*sin(5*t+j*.16);if(k===4)o.visible=u<.55})})
 }
 if(id==='b13'||id==='b11'||id==='b23'||id==='friend'||id==='b27'){
 for(const a of people){
 if(!['worker_a','worker_b','bus_conductor','sunil','raju'].includes(a.id))continue;
 const hand=a.b.LeftHand.getWorldPosition(V());
 on((t,u,v)=>gesture(a,'Left',hand.clone().add(V(-.11,.19,.09).multiplyScalar(sin(PI*u)))))
 }}
 if(id==='b17'||id==='b15'||id==='b12'||id==='b20'||id==='gold'||id==='w16'||id==='w11'||id==='b18'||id==='b21'||id==='b16'||id==='bottom'||id==='top'||id==='water'||id==='dose'||id==='blend'||id==='b24')animateProcess(g,id,on);
 return {g,c,update(t){
 const u=Math.min(1,Math.max(0,(t-s.start)/(s.end-s.start))),v=.25*u+.75*ease(u);
 const delta=offset.clone().applyAxisAngle(V(0,1,0),s.arc*(v-.5)).multiplyScalar(1-s.push*(v-.32));
 c.position.copy(focal).add(delta);c.position.y+=offset.length()*.014*sin(u*PI);c.lookAt(focal);
 for(const fn of actions)fn(t,u,v)
 },dispose(){release(g)}}
}
function animateDog(d,id,on){
 const root=d.root,home=root.position.clone(),head=d.head,origin=head.position.clone(),base=head.quaternion.clone();
 const sniff=id==='w3',walk=['w5','b25'].includes(id),mark=['w6','b26'].includes(id);
 const uniforms={lift:{value:0},tail:{value:0},step:{value:0},raise:{value:0}};
 for(const o of root.children.filter(m=>m.isLineSegments||m===d.body)){
  o.material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,uniforms);
   shader.vertexShader='uniform float lift,tail,stepPhase,raise;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    vec2 pivot=vec2(.24,${sniff?'.25':'.465'});
    float r=lift*smoothstep(.132,.271,position.x)*${sniff?'(1.-smoothstep(.243,.41,position.y))':'smoothstep(.34,.486,position.y)'};
    vec2 v=position.xy-pivot;
    transformed.xy=pivot+vec2(v.x*cos(r)-v.y*sin(r),v.x*sin(r)+v.y*cos(r));
    transformed.z+=tail*(1.-smoothstep(-.32,-.21,position.x))*smoothstep(.4,.55,position.y);
    float leg=1.-smoothstep(.02,.242,position.y);
    float gait=stepPhase*sign(position.z)*sign(position.x);
    transformed.x+=leg*gait*.052;
    transformed.y+=leg*max(0.,gait)*.048;
    float foot=smoothstep(.092,.186,position.z)*(1.-smoothstep(-.15,-.08,position.x));
    transformed.y-=foot*raise*.19;
    transformed.z-=foot*raise*.115;`);
   shader.uniforms.stepPhase=uniforms.step
  };
  o.material.customProgramCacheKey=()=>sniff?'dog-low':'dog-high'
 }
 on((t,u,v)=>{
 const lift=sniff?.45*(1-smooth(u,0,.39))+.04*sin(28*t)+.38*smooth(u,.77,1):.117*sin(u*PI*1.7);
 uniforms.lift.value=lift;uniforms.tail.value=.06*sin(14*t);uniforms.step.value=walk?sin(16*t):0;
 uniforms.raise.value=mark?1-smooth(u,.05,.20)+smooth(u,.88,1):0;
 const pivot=V(.24,sniff?.25:.465,0),q=new T.Quaternion().setFromAxisAngle(V(0,0,1),lift);
 head.position.copy(origin).sub(pivot).applyQuaternion(q).add(pivot);head.quaternion.copy(q).multiply(base);
 root.position.copy(home);
 if(walk){root.position.x+=.27-.51*v;root.position.y+=.014*Math.abs(sin(16*t))}
 if(mark)root.rotation.z=.012*sin(PI*u);
 })
}
function animateProcess(g,id,on){
 let j=0;
 g.traverse(o=>{
 const i=j++,geo=o.geometry,kind=geo?.type;
 if(o.name==='wheel'||o.name==='control')on((t,u)=>{o.rotation.z=o.name==='wheel'?-13.6*u:3.8*u});
 if(o.name==='bubble'||o.name==='feedBubble'){
 const p=o.position.clone();
 on(t=>{o.position.copy(p);if(o.name==='feedBubble')o.position.y-=.084*((t*4+i*.1)%1);else{o.position.y+=.002*sin(13*t+i);o.position.x+=.003*cos(8*t+i);o.visible=sin(4*t+i)>.05}})
 }
 if(o.name==='feed')on((t,u)=>geo.setDrawRange(0,Math.floor(geo.index.count*smooth(u,0,.55)/3)*3));
 if(id==='b16'&&['boundary','upper','lower'].includes(o.name)){
 on((t,u,v)=>{
 const boundary=.036+.1*v;
 if(o.name==='boundary')o.position.y=boundary;
 if(o.name==='lower'){o.scale.y=(boundary-.025)/.111;o.position.y=.025*(1-o.scale.y)}
 if(o.name==='upper'){o.scale.y=(.43-boundary)/.294;o.position.y=.43*(1-o.scale.y)}
 })
 }
 if(kind==='RingGeometry'&&geo.attributes.position.count>300){
 const p=geo.attributes.position,initial=p.array.slice();
 on(t=>{for(let k=0;k<p.count;k+=1){
 const a=k*3,x=initial[a],z=initial[a+2];p.array[a+1]=initial[a+1]+.002*sin(102*Math.hypot(x,z)-11*t+sin(30*x+t))
 }p.needsUpdate=true;if(!preview)geo.computeVertexNormals()})
 }
 if(kind==='CylinderGeometry'&&geo.parameters.height===.54){
 const p=geo.attributes.position,raw=p.array.slice();
 on(t=>{for(let k=0;k<p.count;k++)p.setX(k,raw[3*k]+.002*sin(raw[k*3+1]*75-16*t));p.needsUpdate=true})
 }
 if(kind==='IcosahedronGeometry'&&id==='b12'){
 const pos=o.position.clone();on((t,u)=>{const f=1-smooth(u,.007*(i%60),.007*(i%60)+.37);o.position.copy(pos).multiplyScalar(1-f);o.position.y+=.21*f;o.position.x-=.077*f})
 }
 if(kind==='TubeGeometry'&&o.material?.isMeshPhysicalMaterial){
 const p=geo.attributes.position,raw=p.array.slice();
 on(t=>{for(let k=0;k<p.count;k++)p.setX(k,raw[k*3]+.002*sin(raw[k*3+1]*46-t*15));p.needsUpdate=true})
 }
 if(id==='b15'&&kind==='TubeGeometry')on(t=>{o.rotation.y=t*5})
 });
}
function release(g){
 const protectedItems=new Set([brand,hdr,shadowTex,gaugeTex,...textures.values(),...labelCache.values()]);
 for(const mat of glareCache.values()){protectedItems.add(mat);if(mat.map)protectedItems.add(mat.map)}
 for(const root of Object.values(bank))root.traverse(o=>{protectedItems.add(o.geometry);for(const m of Object.values(o.material??{}))if(m?.isTexture)protectedItems.add(m)});
 g.traverse(o=>{
 if(o.geometry&&!protectedItems.has(o.geometry)&&!o.geometry.userData?.shared)o.geometry.dispose();
 if(o.isInstancedMesh)o.dispose();
 if(o.isSkinnedMesh)o.skeleton.dispose();
 if(o.material&&!protectedItems.has(o.material)){
 for(const m of Object.values(o.material))if(m?.isTexture&&!protectedItems.has(m)&&m!==o.material.bumpMap)m.dispose();
 o.material.dispose()
 }
 if(o.shadow)o.shadow.dispose()
 });g.clear()
}
