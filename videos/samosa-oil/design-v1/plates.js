import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {MeshSurfaceSampler} from 'three/addons/math/MeshSurfaceSampler.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {chintuDog} from './chintu.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:true});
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
 const head=b.Head.getWorldPosition(V());
 outfit(id,root,height,head);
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
const cast=['sunil','raju','imran','sheela','worker_a','supervisor','bus_driver','chintu'];
window.draw=async id=>{
 seed=95;scene=new T.Scene();scene.environment=hdr;scene.environmentIntensity=.51;
 const portrait=cast.includes(id),night=id.startsWith('night');
 renderer.setSize(portrait?720:810,portrait?800:1080);
 renderer.toneMappingExposure=portrait?1.06:1;
 const sun=light(0xffe6c6,night?.35:2.2,-3,5,4);
 scene.add(new T.HemisphereLight(0xfff8e8,0xcda083,night?.48:.92));light(0xffcf8d,night?1:2.45,2,2,-3);
 if(portrait){
  if(id==='chintu'){dog(-.11,0,0,-.61);aim([.09,.45,1.55],[0,.352,.06],36)}
  else{
   let n=cast.indexOf(id),a=await person(id,0,0,n%2?.27:-.26);
   const h=a.head.y;
   console.log(id,h);
   aim([0,h+.067,1.28],[0,h-.025,.03],31)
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
  if(/high-poly/.test(name))iris=new T.Box3().setFromObject(m,true).getCenter(V());
  if(['raju','imran','bus_driver'].includes(id)&&/short0/.test(name))m.visible=false;
  if(/_Hat|_Visor/.test(name)&&['raju','imran','bus_driver'].includes(id))m.visible=false;
 });
 const eye=iris?g.worldToLocal(iris):V(0,base+.064,.1);
 console.log(id+' eyes '+eye.toArray().map(x=>x.toFixed(2)));
 if(['raju','imran','bus_driver'].includes(id)){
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
  for(let s of [-1,1])tube(g,0x233340,.005,[s*.088,base-.028,-.061],[s*.062,base-.063,.045],[s*.082,base-.09,.123],[0,base-.205,.151]);
  label(g,id==='imran'?'UCO':'LAB','STAFF',0,base-.246,.16,.072,.084,'#e8e6d8','#17495c')
 }
 if(id==='worker_a'||id==='supervisor'){
  for(let s of [-1,1]){
   const t=mesh(g,new T.TorusGeometry(.034,.0027,8,40),0x34332d,s*.039,eye.y,eye.z+.026);t.scale.y=.76;
   tube(g,0x252928,.0028,[s*.073,eye.y,.125],[s*.083,eye.y,.067],[s*.08,eye.y,.002])
  }
  box(g,0x262324,0,eye.y+.005,eye.z+.026,.015,.004,.004)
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
 const g=node(scene,x,0,z);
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
  box(scene,j%2?0x245054:0x7f4626,x,1.2,-2.45,2.93,2.4,.1);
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
 const stall=await model('samosa_stall',0,0,0,PI);
 label(scene,'RAJU SAMOSA','GARAM GARAM    /    @pura_scene',0,2.28,.619,2.44,.46);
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
  const r=.00016+.00155*rand()**4;
  dummy.scale.set(r,r*.86,r*.55);dummy.quaternion.setFromUnitVectors(V(0,0,1),n.normalize());dummy.updateMatrix();
  crust.setMatrixAt(j,dummy.matrix);crust.setColorAt(j,new T.Color([0xb65a10,0x9a410b,0xe18924,0xdf8219,0xffb14b][j%5]))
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
 scene.background=new T.Color(0x405564);scene.environmentIntensity=.32;
 scene.children.filter(o=>o.isDirectionalLight).forEach(l=>l.color.set(0xe3f2ff));
 box(scene,new T.MeshStandardMaterial({map:await tex('clay_plaster',[4,3]),color:0x818d89}),0,-.055,0,16,.1,12);
 box(scene,0x3d5057,0,2.5,-2.2,15,5,.1);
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
   for(let j=0;j<2;j++){cyl(g,0xa6abab,-.076,.029,j*.095-.05,.041,.043,.65);cyl(g,j?0x466821:0x9a2d10,-.076,.052,j*.095-.05,.038,.005)}
   const sn=await snack(.226,1.003,1.425,1.65);sn.rotation.z=-.51;sprinkle(.232,.964,1.458,.086);
   aim([.32,1.348,1.848],[.156,1.046,1.36],42)
  }
  if(id==='sniff'||id==='wheel'){
   const sniff=id==='sniff',d=chintuDog(scene);d.update('markCart',sniff?'chintuSniff':'cartMark',.7,.64,.31);d.root.position.set(sniff?-.51:-.79,0,.96);d.root.rotation.y=sniff?-.48:-.1;
   if(sniff){d.body.rotation.z=-.62;d.head.rotation.z=-.48;d.head.position.y=.04;d.head.position.x=.357}
   if(!sniff){
    tube(scene,0xe9c673,.0026,[-.977,.301,.983],[-1.074,.26,.834],[-1.078,.164,.577]);
    for(let j=0;j<12;j++)ball(scene,0xedce80,-1.08+.034*sin(j),.15+.021*cos(j*1.3),.59+rand()*.01,.003,.004,.003)
   }
   await snack(-.132,0,1.183,1.39);sprinkle(-.132,0,1.183,.19);
   aim(sniff?[.58,.24,2.03]:[-.51,.39,2.87],sniff?[-.22,.196,1.143]:[-.75,.4,.86],sniff?35:39)
  }
  if(id==='nightPickup'||id==='nightLoad'){
   await model('ape_van',2.68,0,.47,-.47);
   if(id==='nightPickup'){
    const courier=await person('imran',2.15,.991,-.91);
    gesture(r,'Left',V(1.72,1.19,.292));gesture(courier,'Right',V(1.888,1.213,.535));
    for(let j=0;j<4;j++){
     const note=node(scene,1.806+.009*j,1.218+.007*j,.413);
     note.rotation.y=-.5+j*.14;note.rotation.x=-.84;
     box(note,0xdac67a,0,0,0,.1,.003,.177);
     box(note,0xefa884,0,.002,0,.102,.001,.044);
    }
    can(1.551,.973);lamp(scene,0xffd6a5,1.35,1.78,1.799,1.5,2.9);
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
  box(scene,0x555452,0,-.095,0,80,.16,21);
  for(let j=-8;j<=8;j++)box(scene,0xfed36e,3*j,0,2.48,1.52,.01,.104);
  for(let j=-13;j<14;j++){
   box(scene,j%2?0xdda71f:0x292e30,1.2*j,.164,-3.1,1.2,.344,.48);
   const x=j*2.1,y=2.15+rand()*2;
   cyl(scene,0x725647,x,y/2,-5,.123,y);
   for(let k=0;k<14;k++)mesh(scene,new T.IcosahedronGeometry(.58+rand()*.72,1),[0x758246,0x9da648,0x495928][k%3],x+cos(2*k),y+sin(k),-5+sin(2*k));
  }
  for(let j=-5;j<5;j++){
   cyl(scene,0x626769,j*9,2.69,-3.68,.068,5.38,.45);
   tube(scene,0x626769,.06,[j*9,5.35,-3.68],[j*9,5.71,-3.61],[j*9,5.8,-2.01]);
  }
  await model('bus',0,0,.29);
  label(scene,'CITY TRANSPORT','',.05,1.02,1.365,2.24,.298,'#8e261d');
  label(scene,'UP  07   3562','',3.044,.544,.29,.62,.147,'#ffca35','#201a13').rotation.y=PI/2;
  for(let x of [-2.3,-1.55,-.79,-.025,.74,1.5,2.25])for(let i=0;i<2;i++)
   box(scene,0x817566,x,1.8+i*.09,1.36,.604,.014,.01,.5);
  for(let j=0;j<44;j++)foliage(scene,-11+j*.55,2.35+rand(),-3.95);

  await model('truck',-7.7,0,-1.57);
  label(scene,'SADAR   •   CITY','',2.91,2.48,.29,1.64,.255,'#1c282a','#ffad3c').rotation.y=PI/2;
  aim([10.25,1.16,8.46],[.22,1.46,.08],39);
  return
 }
 await factory();
 if(id==='settle'){
  vessel(0,.38);barrel(scene,1.27,-.18);aim([.48,1.25,3.71],[0,.917,.53],36);return
 }
 const plant=await model('plant_tanks',0,0,id==='sample'?-1.32:0,PI);
 if(id!=='sample')for(let j=0;j<3;j++)label(scene,['B100','REACTOR','FILTER'][j],'',1.4*(j-1),1.72,.541,.734,.165,'#144552');
 if(id==='receipt'){
  can(.052,1.54);can(.551,1.355,'UCO 08');await person('worker_a',-.468,1.054,.61,1.799);
  aim([.99,1.316,4.287],[-.056,.998,1.25],41);
 }else if(id==='filter'){
  const g=node(scene,0,.832,1.497);
  cyl(g,0x728286,0,-.086,0,.269,.18,.8);
  ring(g,0xcdd1bb,0,.023,0,.269,.016);
  cyl(g,0x442615,0,.003,0,.215,.005);
  for(let i=-28;i<=28;i++)for(let j=0;j<2;j++){
   const d=.009*i;
   const m=box(g,0xacb7ad,0,.006,d,2*Math.sqrt(.264**2-d*d),.001,.0015,.55);
   if(j){m.rotation.y=PI/2;m.position.set(d,.007,0)}
  }
  for(let j=0;j<72;j++){
   const a=j*2.4,k=.04+rand()*.154;
   mesh(g,new T.IcosahedronGeometry(.004+.014*rand()),j%2?0xa34f1b:0x40220d,cos(a)*k,.016,k*sin(a))
  }
  tube(g,0x683312,.02,[-.12,.334,0],[-.081,.205,0],[0,.021,0]);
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
   cyl(scene,j?0xf9a811:0x462815,x,1.155,1.5,.078,.229,.18);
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
