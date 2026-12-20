import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {tailor} from './tailor.js';
import {roadZ} from './rig.js';

const {sin,cos,PI,sqrt,abs,max,min}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

export const CHAR_IDS=new Set(['raju','sunil','imran','sheela','supervisor','worker_a','worker_b','bus_driver','bus_conductor']);
const loader=new GLTFLoader();
const texLoader=new GLTFLoader(); // unused placeholder
const imgLoader=new T.TextureLoader();
const bank={},bankPromises={};
const texCache=new Map(),labelCache=new Map();
let shadowTex=null,leafGeo=null;

export async function loadTex(name,repeat=[1,1]){
 const key=`${name}|${repeat[0]}|${repeat[1]}`;
 if(texCache.has(key))return texCache.get(key);
 const map=await imgLoader.loadAsync(`/assets/${name}Diffuse.jpg`);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(repeat[0],repeat[1]);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 texCache.set(key,map);return map;
}

export async function loadAsset(id,preview=false){
 if(bank[id])return bank[id];
 if(!bankPromises[id]){
  bankPromises[id]=loader.loadAsync(`/models/${id}.glb`).then(g=>{
   if(CHAR_IDS.has(id))tailor(g.scene,id,preview);
   bank[id]=g.scene;return g.scene;
  });
 }
 return bankPromises[id];
}

export async function spawnModel(parent,id,x=0,y=0,z=0,yaw=0,preview=false){
 await loadAsset(id,preview);
 const o=clone(bank[id]);o.userData.role=id;
 o.position.set(x,y,z);o.rotation.y=yaw;
 o.traverse(m=>{
  if(!m.isMesh)return;
  m.castShadow=!preview;m.receiveShadow=true;m.frustumCulled=false;
  m.material=m.material.clone();
  if(/short0|ponytail|eyebrow|beard|moustache/.test(m.material.name)){
   m.material.alphaTest=0.37;m.material.transparent=false;m.material.side=T.DoubleSide;m.material.color.setHex(0x29211c);
  }
  if(/Skin/.test(m.material.name)){m.material.roughness=0.58;m.material.color.multiplyScalar(1.16);}
 });
 parent.add(o);return o;
}

export function getShadowTex(){
 if(shadowTex)return shadowTex;
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,2,64,64,64);
 g.addColorStop(0,'#170d0aff');g.addColorStop(0.55,'#170e0ba8');g.addColorStop(1,'#170e0b00');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 shadowTex=new T.CanvasTexture(c);return shadowTex;
}

export function addShadow(parent,x,z,w,d,opacity=0.65,y=0.006){
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:getShadowTex(),transparent:true,depthWrite:false,opacity}));
 m.rotation.x=-PI/2;m.position.set(x,y,z);parent.add(m);return m;
}

export function makeLabel(parent,title,sub,x,y,z,w,h,bg='#7e241b',fg='#fff1c8',yaw=0){
 const key=`${title}|${sub}|${w.toFixed(2)}|${h.toFixed(2)}|${bg}|${fg}`;
 let map=labelCache.get(key);
 if(!map){
  const c=document.createElement('canvas');c.width=512;c.height=max(64,Math.round(512*h/w));
  const ctx=c.getContext('2d'),H=c.height;
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,H);
  ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.strokeRect(8,8,496,H-16);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;
  ctx.font=`900 ${Math.floor(H*(sub?0.42:0.56))}px Arial`;ctx.fillText(title,256,H*(sub?0.36:0.52),468);
  if(sub){ctx.font=`bold ${Math.floor(H*0.21)}px Arial`;ctx.fillText(sub,256,H*0.78,460);}
  map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;labelCache.set(key,map);
 }
 const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}));
 p.position.set(x,y,z);p.rotation.y=yaw;parent.add(p);return p;
}

const mat=(c,rough=0.72,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
const litMat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
function box(g,c,x,y,z,w,h,d,m=0){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),c.isMaterial?c:mat(c,m?0.35:0.74,m));
 o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o;
}
function cyl(g,c,x,y,z,r,h,seg=16,m=0){
 const o=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),c.isMaterial?c:mat(c,m?0.32:0.72,m));
 o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o;
}
function ring(g,c,x,y,z,r,t,flat=true,seg=20){
 const o=new T.Mesh(new T.TorusGeometry(r,t,8,seg),c.isMaterial?c:mat(c,0.5,0.4));
 o.position.set(x,y,z);if(flat)o.rotation.x=PI/2;g.add(o);return o;
}
function tube(g,c,r,...pts){
 const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),14,r,7,false),c.isMaterial?c:mat(c,0.65));
 g.add(o);return o;
}
function ball(g,c,x,y,z,sx,sy,sz){
 const o=new T.Mesh(new T.SphereGeometry(1,10,8),c.isMaterial?c:mat(c));
 o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;
}

// Detailed multi-branch leafy neem tree (never flat cones!)
export function addTree(g,x,z,scale=1,seed=1){
 const tr=new T.Group();tr.position.set(x,0,z);tr.scale.setScalar(scale);g.add(tr);
 addShadow(tr,0,0,2.4,2.4,0.45);
 const bark=0x563f2e;
 tube(tr,bark,0.14,[0,0,0],[0.05,1.1,0.02],[-0.04,1.9,-0.02],[0.03,2.7,0]);
 if(!leafGeo)leafGeo=new T.IcosahedronGeometry(1,1);
 const leaves=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({roughness:0.84}),120);
 const d=new T.Object3D();let idx=0;
 let s=seed*937+17;const rnd=()=>((s=(s*16807)%2147483647)/2147483647);
 for(let b=0;b<6;b++){
  const ang=b*1.05+rnd()*0.4,rad=0.6+rnd()*0.75,ty=2.8+rnd()*1.1;
  tube(tr,bark,0.048,[0,1.7+b*0.1,0],[rad*0.5*cos(ang),ty*0.8,rad*0.5*sin(ang)],[rad*cos(ang),ty,rad*sin(ang)]);
  for(let k=0;k<20;k++){
   d.position.set(rad*cos(ang)+(rnd()-0.5)*1.1,ty+(rnd()-0.45)*0.9,rad*sin(ang)+(rnd()-0.5)*1.1);
   const ls=0.14+rnd()*0.18;d.scale.set(ls,ls*0.55,ls*0.75);d.rotation.set(rnd()*2,rnd()*6,rnd()*2);d.updateMatrix();
   leaves.setMatrixAt(idx,d.matrix);leaves.setColorAt(idx++,new T.Color().setHSL(0.22+rnd()*0.07,0.46,0.18+rnd()*0.14));
  }
 }
 tr.add(leaves);return tr;
}

// Build low-poly background shop vehicle / scooter / cow / shrine / veg cart props cleanly
function addCow(g,x,z,yaw=0){
 const c=new T.Group();c.position.set(x,0,z);c.rotation.y=yaw;g.add(c);
 addShadow(c,0,0,1.4,0.8,0.55);
 const cream=0xede2cf,spot=0x6b4b38,horn=0x3a322c;
 ball(c,cream,0,0.78,0,0.55,0.34,0.28);
 ball(c,spot,-0.12,0.85,0.14,0.22,0.18,0.18);
 const head=new T.Group();head.position.set(0.62,0.92,0);c.add(head);
 ball(head,cream,0.12,0,0,0.20,0.16,0.14);
 ball(head,0xd69f9a,0.28,-0.04,0,0.08,0.07,0.09);
 for(const s of [-1,1]){
  cyl(head,horn,0.05,0.14,s*0.10,0.022,0.16).rotation.z=-0.5;
  cyl(c,cream,0.32,0.35,s*0.16,0.055,0.70);
  cyl(c,cream,-0.36,0.35,s*0.16,0.058,0.70);
 }
 return {root:c,head};
}

function addScooter(g,x,z,yaw=0,col=0x2a7886){
 const s=new T.Group();s.position.set(x,0,z);s.rotation.y=yaw;g.add(s);
 addShadow(s,0,0,1.3,0.5,0.55);
 for(const wx of [-0.46,0.46])ring(s,0x1a1c1e,wx,0.20,0,0.17,0.05,false,16);
 box(s,col,-0.18,0.45,0,0.68,0.26,0.34);
 box(s,0x2a241e,-0.15,0.62,0,0.52,0.08,0.28);
 cyl(s,col,0.36,0.58,0,0.10,0.76,12).rotation.z=0.22;
 box(s,0x222528,0.28,0.98,0,0.06,0.05,0.54);
 ball(s,litMat(0xffefb8),0.44,0.88,0,0.06,0.06,0.06);
 return s;
}

function addAutoRickshaw(g){
 const a=new T.Group();g.add(a);
 box(a,0x1d6836,0,0.58,0,2.2,0.65,1.24);
 box(a,0xf5c024,0,1.22,0,2.0,0.72,1.18);
 box(a,0x191d20,0,1.58,0,2.1,0.08,1.22);
 box(a,0x22333b,0.95,1.12,0,0.06,0.52,0.96);
 for(const [wx,wz] of [[0.78,0],[-0.72,-0.52],[-0.72,0.52]]){
  ring(a,0x16181a,wx,0.22,wz,0.20,0.06,false,14);
 }
 makeLabel(a,'AUTO','',0.0,0.60,0.64,0.65,0.22,'#19502b','#ffd84d');
 return a;
}

function addShopRow(g,xStart,xEnd,step,clayTex,names){
 let idx=0;
 for(let x=xStart;x<=xEnd;x+=step){
  const col=[0xd8ab71,0x78a3a0,0xdb8953,0xe8bf8d,0xc89d76][idx%5];
  const wallMat=new T.MeshStandardMaterial({map:clayTex,color:col,roughness:0.86});
  box(g,wallMat,x,2.8,-4.1,step-0.15,5.6,3.2);
  box(g,idx%2?0x23444d:0x7b3921,x,1.1,-2.48,step-0.65,2.2,0.08);
  box(g,0x8a5e36,x,2.92,-2.2,step-0.05,0.14,0.92);
  for(const k of [-1,1])box(g,0x31332a,x+k*0.75,4.1,-2.49,0.78,1.35,0.14);
  makeLabel(g,names[idx%names.length],'SADAR BAZAAR',x,2.52,-2.40,min(2.9,step-0.5),0.50,idx%2?'#12534c':'#762920');
  idx++;
 }
}

function makeOilCan(g,x,y,z,id='UCO 07'){
 const c=new T.Group();c.position.set(x,y,z);c.name='drum';g.add(c);
 addShadow(c,0,0,0.65,0.65,0.55);
 cyl(c,0x0e5680,0,0.34,0,0.22,0.67,18);
 for(const ry of [0.04,0.20,0.52,0.66])ring(c,0x153442,0,ry,0,0.222,0.012,true,18);
 cyl(c,0xdc7724,0.11,0.69,0,0.042,0.025,12);
 makeLabel(c,id,'USED COOKING OIL',0,0.36,0.225,0.30,0.16,'#f1e4c2','#192835');
 return c;
}

// Build ONE complete stitched world from x=-12 to x=272
export async function buildStitchedWorld(scene,preview=false){
 const refs={
  crowd:[],workers:[],trees:[],lights:[],pigeons:[],drums:{},
  samosas:[],heroBoxes:[],busWheels:[],vanWheels:[],truckWheels:[],autoWheels:[],
  molecules:[],sparkles:[],settle:{},props:{},
 };

 const cobbleTex=await loadTex('cobblestone_floor_03',[36,8]);
 const clayTex=await loadTex('clay_plaster',[2,2]);
 const floorTex=await loadTex('clay_plaster',[8,3]);
 const woodTex=await loadTex('oak_wood_planks',[2,2]);
 const plazaTex=await loadTex('blue_plaster_weathered',[4,3]);

 // 1. Continuous Ground + Pavement + Gently Curving Road Ribbon (x = -15 .. 275)
 const roadGround=new T.Mesh(new T.BoxGeometry(295,0.12,26),new T.MeshStandardMaterial({map:cobbleTex,color:0xa8967d,roughness:0.9}));
 roadGround.position.set(130,-0.06,3.5);roadGround.receiveShadow=true;scene.add(roadGround);

 // Smooth curving dark-asphalt highway & gali strip across entire X
 const roadPts=[];
 for(let x=-14;x<=274;x+=4)roadPts.push(V(x,0.012,roadZ(x)));
 const roadCurve=new T.CatmullRomCurve3(roadPts);
 const roadRibbon=new T.Mesh(new T.TubeGeometry(roadCurve,120,2.5,4,false),new T.MeshStandardMaterial({color:0x3c4347,roughness:0.88}));
 roadRibbon.scale.y=0.012;roadRibbon.position.y=0.004;roadRibbon.receiveShadow=true;scene.add(roadRibbon);
 // Dashed center divider line
 const laneDashes=new T.InstancedMesh(new T.BoxGeometry(1.8,0.015,0.11),mat(0xf5cd52,0.7),46);
 const dm=new T.Object3D();
 for(let i=0;i<46;i++){
  const x=-8+i*6.2;
  dm.position.set(x,0.025,roadZ(x));
  dm.rotation.set(0,Math.atan2(-(roadZ(x+1)-roadZ(x-1)),2),0);
  dm.updateMatrix();laneDashes.setMatrixAt(i,dm.matrix);
 }
 scene.add(laneDashes);

 // 2. Helper to dress either Market Corner (cx=0) or Return Market (cx=252)
 async function buildMarketCluster(cx,isReturn){
  const m=new T.Group();m.position.x=cx;scene.add(m);
  addShopRow(m,-8,22,3.8,clayTex,['CHAI GHAR','NAVEEN STORES','JANTA CYCLES','SHARMA & SONS','DELUXE SWEETS']);
  // Hero stall at local (0, 0, 0.2)
  const stall=await spawnModel(m,'samosa_stall',0,0,0.2,PI,preview);
  stall.traverse(o=>{
   if(!o.isMesh)return;
   if(o.material.name==='StallBlue'||o.material.name==='StallWood'){
    o.material.map=woodTex;o.material.color.setHex(o.material.name==='StallBlue'?0x417c90:0xa27146);
   }
   if(o.material.name==='SamosaGold')o.visible=false;
  });
  // ONLY place with brand mark: painted subtly on the stall banner! (Zero logos anywhere else!)
  makeLabel(m,'RAJU SAMOSA CENTER','GARAM GARAM  •  @pura_scene',0,2.28,0.82,2.44,0.46,'#7e241b','#fff1c8');
  makeLabel(m,'SAMOSA 15','KACHORI 20',0,0.55,0.80,0.58,0.28,'#203627','#fff1c8');
  addShadow(m,0,0.3,3.5,1.9,0.75);
  // Wheels on cart (front-left wheel at (-0.98, 0.224, 0.78))
  for(const s of [-1,1]){
   ring(m,0x24201c,0.98*s,0.224,0.78,0.20,0.028,false,18);
   ring(m,0xc9aa70,0.98*s,0.224,0.78,0.165,0.009,false,18);
   for(let j=0;j<6;j++){
    const sp=box(m,0x977650,0.98*s,0.224,0.78,0.008,0.34,0.008);sp.rotation.z=j*PI/6;
   }
  }
  // Festive bulbs + warm evening point lights
  for(let i=-8;i<=8;i++){
   const bx=i*0.14,by=2.04-0.12*abs(cos(bx*4));
   ball(m,litMat(i%3?0xffd36e:0xff7b36),bx,by,0.77,0.032,0.044,0.032);
  }
  const stallLamp=new T.PointLight(0xffb454,isReturn?2.8:0.2,6.5);stallLamp.position.set(0,2.1,1.3);
  stallLamp.userData={base:isReturn?2.8:3.0,mode:'evening'};m.add(stallLamp);refs.lights.push(stallLamp);

  // Veg cart (-4.5), Tea stall (+4.6), Shrine (+13.8), Scooter (-2.8)
  box(m,0x6e472b,-4.5,0.72,0.4,1.65,0.10,0.92);
  for(const lx of [-5.2,-3.8])cyl(m,0x40332a,lx,0.36,0.4,0.04,0.72,8);
  for(let v=0;v<8;v++)ball(m,[0xc93b24,0x4b872a,0xe39e25][v%3],-4.9+v*0.11,0.82,0.4,0.11,0.08,0.12);
  makeLabel(m,'FRESH VEG','',-4.5,0.52,0.88,0.82,0.24,'#1d5932');

  box(m,0x4d3c30,4.6,0.48,0.3,1.25,0.96,0.72);
  cyl(m,0x9fa8ad,4.5,1.08,0.3,0.14,0.26,14,0.7);
  makeLabel(m,'CHAI','',4.6,0.52,0.68,0.65,0.24,'#7a3118');

  box(m,0xebe1cf,13.6,0.55,-1.1,0.85,1.10,0.75);
  box(m,0xb8371c,13.6,1.26,-1.1,0.55,0.38,0.55);
  addScooter(m,-2.8,2.5,0.4,0x277582);
  addCow(m,12.2,2.2,-0.5);
  addTree(m,-6.5,1.8,0.95,cx+1);
  addTree(m,16.5,-0.5,1.05,cx+2);
  if(!isReturn){
   // Marked UCO Bay at x=8.6, z=4.4 (> 6m from stall, ZERO clipping!)
   box(m,0xe5af29,8.6,0.02,3.4,3.6,0.01,0.06);
   box(m,0xe5af29,8.6,0.02,5.4,3.6,0.01,0.06);
   makeLabel(m,'UCO BAY','',8.6,0.025,5.55,1.2,0.36,'#1f3038','#ffcf40');
   for(let i=0;i<6;i++)await spawnModel(m,'samosa',0.32+(i%3)*0.16,1.02+0.08*Math.floor(i/3),0.62,PI*0.9,preview);
  }
  return m;
 }

 await buildMarketCluster(0,false);
 await buildMarketCluster(252,true);

 // Samosa prop for falling samosa in Seq 1 (0:00-0:04)
 const fallingSamosa=await spawnModel(scene,'samosa',0.42,1.25,1.72,PI*0.9,preview);
 fallingSamosa.scale.setScalar(1.3);refs.props.fallingSamosa=fallingSamosa;

 // Sunil's steel plate prop in Seq 1
 const plateGrp=new T.Group();plateGrp.position.set(0.36,1.22,1.70);scene.add(plateGrp);
 cyl(plateGrp,0xb5bec2,0,0,0,0.16,0.014,18,0.75);
 cyl(plateGrp,0x4d8617,-0.06,0.025,0,0.036,0.026,12);
 cyl(plateGrp,0xae3610,0.05,0.025,0,0.036,0.026,12);
 refs.props.plate=plateGrp;

 // Pigeons near stall/road
 for(let p=0;p<6;p++){
  const pg=ball(scene,0x828e99,1.8+p*0.28,0.08,2.6+(p%2)*0.3,0.06,0.05,0.09);
  refs.pigeons.push({mesh:pg,base:pg.position.clone(),phase:p*1.1});
 }

 // Urine marking rigs for both w6 (market x=-0.98) and b26 (return market x=251.7)
 function createUrineRig(p0,p1,p2,dropPos,pudPos,r=0.0085,pudR=0.095){
  const uMat=new T.MeshStandardMaterial({color:0xf8cf28,emissive:0x8a6400,emissiveIntensity:0.55,roughness:0.12});
  const g=new T.Group();scene.add(g);g.visible=false;
  tube(g,uMat,r,p0,p1,p2);
  const drops=[];
  for(let j=0;j<8;j++){
   const d=ball(g,uMat,dropPos[0]+0.03*sin(j*1.6),dropPos[1]+0.02*cos(j*1.2),dropPos[2]+(j%3)*0.01,0.007,0.009,0.007);
   drops.push(d);
  }
  const pud=new T.Mesh(new T.CircleGeometry(pudR,18),new T.MeshStandardMaterial({color:0xf0c41e,emissive:0x5e4400,emissiveIntensity:0.35,roughness:0.06,transparent:true,opacity:0.90}));
  pud.rotation.x=-PI/2;pud.position.set(...pudPos);g.add(pud);
  return {group:g,drops};
 }
 refs.props.urineCart=createUrineRig([-1.06,0.295,1.08],[-1.01,0.275,0.92],[-0.97,0.17,0.78],[-0.97,0.13,0.79],[-0.97,0.008,0.82]);
 refs.props.urineBus=createUrineRig([251.96,0.285,3.92],[252.04,0.255,4.08],[252.12,0.16,4.26],[252.10,0.13,4.24],[252.06,0.008,4.12],0.011,0.13);

 // 3. Zone 2: Gali & Main Road (x = 28..88)
 addShopRow(scene,28,84,5.6,clayTex,['BHARAT HARDWARE','KISAN AGRO','SHREE TEA','METRO MOTORS','KIRANA MART']);
 for(let x=26;x<88;x+=12){
  addTree(scene,x+3,roadZ(x)-3.4,0.92,x);
  cyl(scene,0x555c60,x,2.6,roadZ(x)-2.8,0.06,5.2,8,0.5);
 }
 addCow(scene,58,roadZ(58)+2.4,-1.2);
 const autoMesh=addAutoRickshaw(scene);refs.props.autoMesh=autoMesh;

 // 4. Zone 3: Factory Gate & Bio-Fuel Plant (x = 88..134)
 const fg=new T.Group();fg.position.set(92,0,roadZ(92));scene.add(fg);
 for(const s of [-1,1])box(fg,0x1f5860,0,2.1,s*2.2,0.45,4.2,0.45);
 box(fg,0x27665a,0,3.95,0,0.55,0.95,5.0);
 makeLabel(fg,'BIO-FUEL PLANT','RECEIVING  •  GATE 02',0.30,3.95,0,4.6,0.82,'#27665a','#fff1c8',-PI/2);
 const gateArm=box(fg,0xe5b226,0,1.05,-0.1,0.08,0.08,4.0);
 gateArm.position.set(0,1.05,-1.9);refs.props.gateArm=gateArm;

 // Open-front Plant Hall (x=99..130, z=-3.2..3.2)
 const ph=new T.Group();ph.position.set(114,0,0);scene.add(ph);
 box(ph,new T.MeshStandardMaterial({map:floorTex,color:0x7e8a87,roughness:0.75}),0,-0.02,0,32,0.04,8.5);
 box(ph,0x33444b,0,2.6,-3.1,32,5.2,0.16); // back wall
 for(let x=-14;x<=14;x+=3.5){
  box(ph,0x7d8b90,x,2.6,-2.95,0.14,5.2,0.16,0.4);
  box(ph,litMat(0xdbf7ff),x+1.7,4.7,-0.2,2.2,0.08,0.16);
 }
 // Plant tanks hero GLB around Reactor (x=109.5)
 await spawnModel(scene,'plant_tanks',109.5,0,0.4,PI,preview);
 makeLabel(scene,'STEP 1: FILTER','TRASH & WATER OUT',103.0,2.15,0.4,1.3,0.34,'#144552');
 makeLabel(scene,'STEP 2: REACTOR','CATALYST + METHANOL',109.5,2.35,0.4,1.5,0.34,'#144552');
 makeLabel(scene,'STEP 3: SETTLE','GLYCERIN DOWN • FUEL UP',116.5,2.25,0.4,1.6,0.34,'#144552');

 // Station 1 (x=103): Filter strainer & drum
 const filt=new T.Group();filt.position.set(103.0,0.85,0.6);scene.add(filt);
 cyl(filt,0x6d7f84,0,0,0,0.28,0.22,18,0.7);
 cyl(filt,0x3d1904,0,0.08,0,0.24,0.04,16);
 tube(filt,0x54626b,0.048,[0,0.10,0],[2.5,0.10,-0.2],[5.8,0.25,-0.2]);
 makeOilCan(scene,102.3,0.15,0.9,'UCO 07').rotation.z=-0.55;

 // Station 2 (x=109.5): Catalyst + Methanol drums + illuminated Reactor window & BRIGHT MOLECULE WORLD
 makeOilCan(scene,108.5,0,1.2,'CATALYST');
 makeOilCan(scene,110.5,0,1.2,'METHANOL');
 const valveWheel=ring(scene,0xba3320,109.5,1.25,1.02,0.12,0.015,false,16);
 refs.props.valveWheel=valveWheel;
 // Illuminated Molecular Portal Chamber behind reactor window at (109.5, 1.48, -1.45)
 const molBox=new T.Group();molBox.position.set(109.5,1.48,-1.45);scene.add(molBox);
 box(molBox,litMat(0x0c5c70),0,0,-0.55,1.8,1.5,0.1);
 for(const s of [-1,1])box(molBox,litMat(0x0f7188),s*0.85,0,-0.2,0.08,1.5,0.9);
 box(molBox,litMat(0x13849c),0,0.70,-0.2,1.8,0.08,0.9);
 box(molBox,litMat(0x094959),0,-0.70,-0.2,1.8,0.08,0.9);
 for(let c=0;c<3;c++){
  const row=new T.Group();row.position.set(0,(c-1)*0.22,0);molBox.add(row);
  const segs=[],bonds=[];
  for(let k=0;k<7;k++){
   const px=-0.30+k*0.10,py=0.025*(k%2);
   const bcol=k===0?0x00f5d4:(k%2?0xff9f1c:0xff2a85);
   const sp=ball(row,litMat(bcol),px,py,0,0.042,0.042,0.042);
   segs.push({mesh:sp,base:[px,py,0],groupIdx:k<3?0:1});
   if(k>0){
    const bn=cyl(row,litMat(k===3?0xffe66d:0xe8f9ff),px-0.05,py*0.5,0,0.011,0.10,8);
    bn.rotation.z=PI/2;bonds.push({mesh:bn,isBreak:k===3,base:[px-0.05,py*0.5,0],groupIdx:k<=3?0:1});
   }
  }
  const alk=ball(row,litMat(0xffe66d),-0.04,0.20,0.04,0.036,0.036,0.036);
  const spark=ball(row,litMat(0xffffff),-0.04,0,0.06,0.08,0.08,0.08);spark.visible=false;
  refs.molecules.push({row,segs,bonds,alk,spark});
 }

 // Station 3 (x=113.5..118.5): Fast Wall Clock + Glass Settling Column + Drain Pot
 const clk=new T.Group();clk.position.set(113.5,2.25,-2.7);scene.add(clk);
 cyl(clk,0xe8e2cc,0,0,0,0.26,0.04,20).rotation.x=PI/2;
 ring(clk,0x2a2f32,0,0,0.02,0.27,0.025,false,20);
 const clkHand=box(clk,0x992218,0,0.08,0.035,0.018,0.16,0.01);
 refs.props.clkHand=clkHand;

 const setCol=new T.Group();setCol.position.set(116.5,0,0.6);scene.add(setCol);
 const glassMat=new T.MeshStandardMaterial({color:0x8be9ff,transparent:true,opacity:0.24,roughness:0.1,depthWrite:false});
 cyl(setCol,glassMat,0,1.0,0,0.34,1.3,18);
 const glyCyl=cyl(setCol,mat(0x6b2c0c,0.2),0,0.48,0,0.31,0.32,16);
 const bioCyl=cyl(setCol,new T.MeshStandardMaterial({color:0xffb824,emissive:0x6e4300,emissiveIntensity:0.55,roughness:0.14}),0,1.02,0,0.31,0.72,16);
 refs.settle={glyCyl,bioCyl};
 makeLabel(setCol,'SETTLER 03','GOLDEN FUEL ON TOP',0,1.78,0.38,0.78,0.22,'#243d46');
 tube(scene,0x6e2f0e,0.04,[116.5,0.35,0.6],[117.6,0.25,0.6],[118.5,0.32,0.6]);
 cyl(scene,0x35434b,118.5,0.24,0.6,0.26,0.48,14);
 makeLabel(scene,'GLYCERIN','',118.5,0.28,0.88,0.52,0.18,'#522414');

 // Station 4 (x=123.0): Lab Bench + Sample Jars (UCO dark vs B100 golden) + Pipe out to Blend Yard
 box(scene,0x855331,123.0,0.46,0.9,1.75,0.92,0.68);
 cyl(scene,mat(0x471d06,0.2),122.75,1.06,0.95,0.065,0.24,14);
 cyl(scene,new T.MeshStandardMaterial({color:0xffcf38,emissive:0x785000,emissiveIntensity:0.65,roughness:0.1}),123.25,1.08,0.95,0.065,0.26,14);
 makeLabel(scene,'B100 LAB','',123.25,0.94,1.26,0.44,0.16,'#174437');
 // Quality Pass B100 tank & gauge between lab & blend yard (x=126.8) so 35..36.4s frames real hardware
 const qTank=new T.Group();qTank.position.set(126.8,0,0.65);scene.add(qTank);
 cyl(qTank,0x495c64,0,0.95,0,0.38,1.50,18,0.6);
 cyl(qTank,new T.MeshStandardMaterial({color:0xffce36,emissive:0x6e4800,emissiveIntensity:0.5,roughness:0.12}),0,0.95,0.32,0.09,0.95,12);
 makeLabel(qTank,'B100 TESTED','PASS  •  EN 14214',0,1.72,0.40,0.86,0.24,'#144d38','#ffe878');
 tube(scene,new T.MeshStandardMaterial({color:0xffc830,emissive:0x553800,emissiveIntensity:0.4,roughness:0.15}),0.05,[116.5,1.25,0.6],[124.0,1.35,0.5],[126.8,1.25,0.65],[138.8,1.38,1.35]);

 // 5. Zone 4: Blending Manifold & Fuel Depot (x = 134..172)
 tube(scene,0xe0cf85,0.048,[137.0,1.55,1.35],[138.8,1.38,1.35]); // Diesel 80% pipe
 tube(scene,new T.MeshStandardMaterial({color:0xf3b324,emissive:0x604000,emissiveIntensity:0.45}),0.055,[138.8,1.38,1.35],[138.8,0.75,1.35],[142.5,0.75,4.1]);
 makeLabel(scene,'BLEND B20','20% BIODIESEL • 80% DIESEL',138.8,1.88,1.42,1.35,0.34,'#124138','#ffcf3d');

 // Fuel Depot Island at x=156, z=1.4 (clear 3.3m away from Bus B20 lane at z=4.7!)
 box(scene,0xdedbd0,156.0,0.85,1.4,1.2,1.70,0.65);
 box(scene,0x12746c,156.0,0.38,1.4,1.24,0.76,0.68);
 box(scene,0x27404a,156.0,3.6,2.8,7.2,0.22,5.6);
 for(const px of [153.2,158.8])cyl(scene,0x40545e,px,1.8,1.1,0.12,3.6,12);
 makeLabel(scene,'CITY DEPOT • B20 PUMP','',156.0,3.6,5.65,3.2,0.45,'#174437','#fff1c8');
 tube(scene,0x181c1e,0.032,[156.2,1.1,1.72],[156.6,0.45,2.55],[157.0,0.85,3.55]); // fueling hose reaching cleanly to Bus side

 // 6. Zone 5: Highway (x = 172..240) with far-side parallax trees + lamp posts every 8m + flyover arch at 235
 for(let x=174;x<238;x+=8){
  addTree(scene,x,roadZ(x)-4.0,1.0,x);
  cyl(scene,0x646c72,x,2.6,roadZ(x)-2.7,0.07,5.2,8,0.5);
  box(scene,litMat(0xfff1c4),x,5.25,roadZ(x)-2.2,0.45,0.10,0.95);
 }
 // Flyover / Overhead Sign Arch at x=235
 box(scene,0x49535a,235,3.8,roadZ(235),0.45,0.7,6.8);
 for(const s of [-1,1])cyl(scene,0x49535a,235,1.9,roadZ(235)+s*3.2,0.18,3.8,10);
 makeLabel(scene,'SADAR BAZAAR  •  2 KM','',235.3,3.8,roadZ(235),3.2,0.52,'#19503d','#fff1c8',PI/2);

 // 7. Vehicles & Actors spawned once into unified scene!
 const van=await spawnModel(scene,'ape_van',26,0,roadZ(26),0,preview);
 makeLabel(van,'USED OIL','COLLECTION',-0.55,0.68,0.62,1.12,0.32,'#174653');
 for(const wx of [-0.94,0.94])for(const s of [-1,1])refs.vanWheels.push(ring(van,0x161819,wx,0.23,s*0.58,0.18,0.06,false,14));

 const bus=await spawnModel(scene,'bus',157.5,0,4.7,0,preview);
 makeLabel(bus,'CITY TRANSPORT • B 20','',0.05,1.04,1.34,2.35,0.30,'#8e261d');
 for(const wx of [-1.84,1.84])refs.busWheels.push(ring(bus,0x141717,wx,0.44,1.08,0.35,0.09,false,16));
 const busHeadlight=new T.PointLight(0xffe9b0,0,9);busHeadlight.position.set(3.2,0.8,0);busHeadlight.userData={base:3.5};bus.add(busHeadlight);refs.lights.push(busHeadlight);

 const truck=await spawnModel(scene,'truck',143,0,4.4,0,preview);
 makeLabel(truck,'B20 BIODIESEL TANKER','',-0.3,1.45,1.15,2.2,0.36,'#174437','#ffd64f');
 for(const wx of [-1.5,1.5])refs.truckWheels.push(ring(truck,0x141717,wx,0.44,1.05,0.36,0.09,false,14));

 // Preload rest of cast into actors dict
 async function spawnActor(key,id,x,z,yaw,h=1.74){
  const root=await spawnModel(scene,id,x,0,z,yaw,preview);
  const bones={},restQ={};
  root.traverse(o=>{if(o.isBone){const k=o.name.replace(/^mixamorig:?/,'');bones[k]=o;restQ[k]=o.quaternion.clone();}});
  const bounds=new T.Box3().setFromObject(root,true);
  const sc=h/max(0.5,bounds.max.y-bounds.min.y);
  root.scale.multiplyScalar(sc);root.position.y=-bounds.min.y*sc;
  const actor={key,id,root,bones,restQ,baseYaw:yaw};
  refs.workers.push(actor);return actor;
 }

 const cast={
  raju: await spawnActor('raju','raju',0.05,-0.55,0.1,1.76),
  sunil: await spawnActor('sunil','sunil',0.58,1.35,-0.5,1.72),
  imran: await spawnActor('imran','imran',7.4,3.4,-1.0,1.76),
  guard: await spawnActor('guard','worker_b',91.0,roadZ(91)-2.4,0.3,1.74),
  workerA: await spawnActor('workerA','worker_a',109.2,1.25,-0.4,1.75),
  workerB: await spawnActor('workerB','worker_b',103.5,1.25,-0.6,1.72),
  supervisor: await spawnActor('supervisor','supervisor',122.9,0.42,0.1,1.78),
  driver: await spawnActor('driver','bus_driver',255.2,5.45,-0.5,1.72),
  conductor: await spawnActor('conductor','bus_conductor',159.4,3.4,-0.8,1.72),
  rajuEnd: await spawnActor('rajuEnd','raju',252.00,1.45,0.1,1.76),
  sunilEnd: await spawnActor('sunilEnd','sunil',252.68,1.50,-0.25,1.72),
 };
 // Raju frying ladle (jhara) & rupee notes props in hands
 const jhara=new T.Group();
 cyl(jhara,0x666e72,0,0.20,0,0.008,0.40,8,0.6);
 cyl(jhara,0x777b79,0,0.40,0,0.068,0.012,12,0.7);
 cast.raju.bones.RightHand?.add(jhara);

 // 14 Background Crowd Actors walking looping paths in Market (x=-4..18), Depot (x=152..164), & Return Market (x=246..259)
 const crowdPool=['sheela','sunil','bus_conductor','worker_b','imran','sheela','sunil'];
 for(let c=0;c<14;c++){
  const role=crowdPool[c%crowdPool.length];
  const zoneX=c<7?(-2+c*2.8):c<10?(153+(c-7)*2.2):(247+(c-10)*2.5);
  const zPos=c<7?(1.8+(c%3)*0.6):c<10?(2.2+(c%2)*0.4):(1.9+(c%3)*0.5);
  const cr=await spawnActor(`crowd_${c}`,role,zoneX,zPos,c%2?PI/2:-PI/2,1.66+0.06*(c%3));
  refs.crowd.push({actor:cr,x0:zoneX,z0:zPos,span:2.6+(c%3),speed:0.55+0.25*(c%4),phase:c*0.9});
 }

 // Return world objects
 refs.vehicles={van,bus,truck,autoMesh};
 refs.cast=cast;
 refs.heroBoxes=[
  {name:'Stall',obj:mByRole(scene,'samosa_stall')},
  {name:'Van',obj:van},
  {name:'PlantTanks',obj:mByRole(scene,'plant_tanks')},
  {name:'PumpIsland',x:156,z:1.4,w:1.3,d:0.8},
  {name:'Bus',obj:bus},
  {name:'Truck',obj:truck},
 ];
 return refs;
}

function mByRole(g,role){return g.children.find(o=>o.userData?.role===role);}
