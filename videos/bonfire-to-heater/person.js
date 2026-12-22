// One recurring person. Poses are world-space limb directions, so they work seated or standing.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {V,random,contact} from './effects.js';
const {sin,cos,PI,max,sqrt,abs}=Math;
const pos=o=>o.getWorldPosition(V());
function steer(bone,child,dir){
 const now=pos(child).sub(pos(bone)).normalize(),turn=new T.Quaternion().setFromUnitVectors(now,dir.clone().normalize());
 const parent=bone.parent.getWorldQuaternion(new T.Quaternion()),world=bone.getWorldQuaternion(new T.Quaternion());
 bone.quaternion.copy(parent.invert().multiply(turn).multiply(world));bone.updateWorldMatrix(true,true)
}
export async function makePerson(){
 const root=new T.Group(),model=(await new GLTFLoader().loadAsync('/models/sunil.glb')).scene;root.add(model);
 const b={};model.traverse(o=>{if(o.isBone)b[o.name.replace(/^mixamorig:?/,'')]=o});
 const knit=document.createElement('canvas');knit.width=knit.height=128;const x=knit.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,128,128);
 for(let i=0;i<8;i++)for(let j=0;j<16;j++){x.strokeStyle=j%2?'#c8c8c8':'#b0b0b0';x.lineWidth=4;x.beginPath();x.moveTo(i*16+1,j*8);x.lineTo(i*16+8,j*8+7);x.lineTo(i*16+15,j*8);x.stroke()}
 const wool=new T.CanvasTexture(knit);wool.wrapS=wool.wrapT=T.RepeatWrapping;wool.repeat.set(14,14);
 model.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const m=o.material=o.material.clone(),n=m.name;
  if(/Shirt/.test(n)){m.map=null;m.color.set(0x7a2d23);m.bumpMap=wool;m.bumpScale=1.2;m.roughness=.95}
  if(/Pant/.test(n)){m.map=null;m.color.set(0x3a4148);m.roughness=.93}
  if(/Skin/.test(n)){m.roughness=.6;m.color.setRGB(1.1,1.12,1.14)}
  if(/short0|eyebrow/.test(n)){m.alphaTest=.35;m.transparent=false;m.side=T.DoubleSide;m.color.set(0x1d1613);m.roughness=.85}});
 model.updateWorldMatrix(true,true);
 const box=new T.Box3().setFromObject(model,true),k=1.7/(box.max.y-box.min.y);model.scale.multiplyScalar(k);model.position.y=-box.min.y*k;root.updateMatrixWorld(true);
 const rest={};for(const [n,o] of Object.entries(b))rest[n]=o.quaternion.clone();
 const hipHome=b.Hips.position.clone(),hipY=pos(b.Hips).y;
 // Woollen cap follows the head bone.
 const eyes=new T.Box3();model.traverse(o=>{if(/high-poly/.test(o.material?.name))eyes.setFromObject(o,true)});const eye=eyes.getCenter(V());
 const cap=new T.Group(),woolMat=new T.MeshStandardMaterial({color:0xc98a2b,roughness:.97,bumpMap:wool,bumpScale:2});
 const pts=[[.112,-.005],[.117,.02],[.116,.05],[.108,.085],[.088,.118],[.055,.14],[.02,.149],[0,.15]].map(p=>new T.Vector2(...p));
 const dome=new T.Mesh(new T.LatheGeometry(pts,48),woolMat);dome.scale.set(.86,1,1.08);
 const band=new T.Mesh(new T.TorusGeometry(.112,.02,12,56),new T.MeshStandardMaterial({color:0x7d2a1d,roughness:.97,bumpMap:wool,bumpScale:2}));band.rotation.x=PI/2;band.scale.set(.86,1.08,1.25);
 const pom=new T.Mesh(new T.IcosahedronGeometry(.034,3),band.material);pom.position.y=.165;{const p=pom.geometry.attributes.position,r=random(4);for(let i=0;i<p.count;i++){const s=.85+.3*r();p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}pom.geometry.computeVertexNormals()}
 cap.add(dome,band,pom);cap.traverse(o=>{o.castShadow=true});cap.position.set(0,eye.y+.052,eye.z-.082);cap.rotation.x=-.1;root.add(cap);root.updateMatrixWorld(true);b.Head.attach(cap);
 // Shawl, open at the front. Built in root space and rebuilt per pose from the neck.
 const cloth=document.createElement('canvas');cloth.width=cloth.height=512;{const c=cloth.getContext('2d');c.fillStyle='#5b6b52';c.fillRect(0,0,512,512);
  for(let i=0;i<512;i+=64){c.fillStyle='#2f3b3199';c.fillRect(i,0,26,512);c.fillRect(0,i,512,26);c.fillStyle='#d7b36a90';c.fillRect(i+42,0,4,512);c.fillRect(0,i+42,512,4)}
  const r=random(9);for(let i=0;i<30000;i++){c.fillStyle=r()<.5?'#0000001c':'#ffffff18';c.fillRect(r()*512,r()*512,2,1)}}
 const plaid=new T.CanvasTexture(cloth);plaid.colorSpace=T.SRGBColorSpace;plaid.wrapS=plaid.wrapT=T.RepeatWrapping;plaid.repeat.set(2.4,1.6);plaid.anisotropy=8;
 const N=110,M=44,shawl=new T.Mesh(new T.PlaneGeometry(1,1,N,M),new T.MeshStandardMaterial({map:plaid,side:T.DoubleSide,roughness:.96,bumpMap:wool,bumpScale:.8,vertexColors:true}));
 {const n=(N+1)*(M+1);shawl.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3))}shawl.castShadow=shawl.receiveShadow=true;shawl.frustumCulled=false;root.add(shawl);
 const scarf=new T.Mesh(new T.TorusGeometry(.082,.034,14,60),band.material);scarf.rotation.x=PI/2-.12;scarf.castShadow=true;root.add(scarf);
 const shade=contact(.95,.7,.7);root.add(shade);
 const local=v=>v.clone().applyQuaternion(root.quaternion);
 function limb(side,arm,goal,hint){
  const [A,B,C]=arm?['Arm','ForeArm','Hand']:['UpLeg','Leg','Foot'],a=b[side+A],m=b[side+B],h=b[side+C];
  const pa=pos(a),l=pa.distanceTo(pos(m)),r=pos(m).distanceTo(pos(h)),d=goal.clone().sub(pa),dist=Math.min(l+r-.004,d.length()),axis=d.normalize();
  const along=(l*l-r*r+dist*dist)/(2*dist),mid=pa.clone().addScaledVector(axis,along).addScaledVector(local(hint).projectOnPlane(axis).normalize(),sqrt(max(0,l*l-along*along)));
  steer(a,m,mid.sub(pa));steer(m,h,goal.clone().sub(pos(m)))
 }
 const world=a=>root.localToWorld(V(...a));
 // p: x z yaw sit(seat height or 0) lean head[pitch,yaw] L/R(hand goals, root space) shawl
 root.pose=(p,t=0)=>{
  root.position.set(p.x??0,p.y??0,p.z??0);root.rotation.y=p.yaw??0;
  for(const [n,o] of Object.entries(b))o.quaternion.copy(rest[n]);b.Hips.position.copy(hipHome);root.updateMatrixWorld(true);
  const shiver=(p.shiver??0)*.006*sin(t*47),drop=p.sit?hipY-(p.sit+.09):0;
  const hp=pos(b.Hips);hp.y-=drop;b.Hips.position.copy(b.Hips.parent.worldToLocal(hp));b.Hips.updateWorldMatrix(true,true);
  for(const [n,w] of [['Spine',.4],['Spine1',.35],['Spine2',.25]]){const q=new T.Quaternion().setFromAxisAngle(local(V(1,0,0)),(p.lean??.05)*w+shiver),o=b[n],W=o.getWorldQuaternion(new T.Quaternion()),P=o.parent.getWorldQuaternion(new T.Quaternion());o.quaternion.copy(P.invert().multiply(q).multiply(W));o.updateWorldMatrix(true,true)}
  {const [px,py]=p.head??[0,0],q=new T.Quaternion().setFromAxisAngle(local(V(1,0,0)),px).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),py+shiver*3)),o=b.Head,W=o.getWorldQuaternion(new T.Quaternion()),P=o.parent.getWorldQuaternion(new T.Quaternion());o.quaternion.copy(P.invert().multiply(q).multiply(W));o.updateWorldMatrix(true,true)}
  if(p.sit)for(const [s,k] of [['Left',1],['Right',-1]]){limb(s,false,world([k*.17,.1,.43]),V(k*.25,1,.6));steer(b[s+'Foot'],b[s+'ToeBase'],local(V(k*.12,-.32,1)))}
  const neck=root.worldToLocal(pos(b.Neck));
  for(const [s,k,g] of [['Left',1,p.L],['Right',-1,p.R]]){
   const goal=g??[k*.2,neck.y-.62,.12];limb(s,true,world([goal[0],goal[1]+shiver,goal[2]]),V(k*.7,-1,-.35));
   if(p.palm){steer(b[s+'Hand'],b[s+'HandMiddle1'],local(V(...p.palm)))}
   for(const f of ['Index','Middle','Ring','Pinky'])for(const j of [1,2]){const o=b[s+'Hand'+f+j];if(o)o.rotateX((p.curl??.18)*(j===2?1.2:1))}
  }
  scarf.position.set(0,neck.y+.022,neck.z+.012);scarf.visible=shawl.visible=p.shawl!==false;
  if(shawl.visible){const q=shawl.geometry.attributes.position,uv=shawl.geometry.attributes.uv,col=shawl.geometry.attributes.color,len=p.shawlLength??(p.sit?.6:.68),lean=p.lean??.05;
   for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/M,gap=.3+.3*v,a=gap+u*(2*PI-2*gap),s=T.MathUtils.smoothstep(v,0,.3);
    const rx=.085+(.292-.085)*s+.045*v,rz=.088+(.182-.088)*s+.07*v,fold=(.004+.02*v)*(sin(a*9+2*v)+.5*sin(a*17+1));
    const y=neck.y+.035-.115*s*(.35+.65*abs(sin(a)))-len*Math.max(0,v-.1);
    q.setXYZ(j*(N+1)+i,(rx+fold)*sin(a),y+.008*sin(a*7)*v,neck.z-.012+(rz+fold)*cos(a)-(neck.y-y)*Math.tan(lean)*.75);if(p.wind)q.setX(j*(N+1)+i,q.getX(j*(N+1)+i)+p.wind*v*v*(.09+.045*sin(t*9+a*2+v*3)));uv.setXY(j*(N+1)+i,u,v);
    const f=(p.frost??0)*Math.max(0,-cos(a)*1.25+.12)*T.MathUtils.smoothstep(.62*sin(i*.9+j*1.7)*sin(j*.8-i*.35)+.55*sin(i*2.3)*sin(j*2.1),-.55,.5);col.setXYZ(j*(N+1)+i,1+5*f,1+6*f,1+9*f)}
   q.needsUpdate=uv.needsUpdate=col.needsUpdate=true;shawl.geometry.computeVertexNormals()}
  root.updateMatrixWorld(true)
 };
 root.head=()=>pos(b.Head);root.hand=s=>pos(b[s+'HandMiddle1']);return root
}