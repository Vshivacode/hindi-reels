import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

const {sin,cos,PI,abs,max}=Math;
const smooth=T.MathUtils.smoothstep;

// 3-layer procedural life system for Blender-rigged characters (no banned phone-gold GLBs).
function rigChar(root){
 const bones={},restQ={};
 root.traverse(o=>{
  if(o.isBone){const k=o.name.replace(/^mixamorig:?/i,'');bones[k]=o;restQ[k]=o.quaternion.clone();}
  if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
 });
 const _e=new T.Euler(),_q=new T.Quaternion();
 const rot=(name,x=0,y=0,z=0)=>{
  const b=bones[name];
  if(b){_q.setFromEuler(_e.set(x,y,z));b.quaternion.copy(_q).multiply(restQ[name]);}
 };
 function applyLife(t,seed=0,frozen=false){
  if(frozen)return;
  const breath=sin(t*1.7+seed);
  const shift=sin(t*.75+seed*1.4);
  const micro=sin(t*2.9+seed*2.1);
  rot('Spine',.03+.02*breath,.02*shift,.015*shift);
  rot('Spine2',.02+.02*breath,-.02*shift,0);
  rot('Neck',.02*micro,.03*sin(t*1.1+seed),0);
 }
 return {root,bones,rot,applyLife};
}

function walkCycle(rig,t,speed,seed){
 const ph=t*5.6*abs(speed)+seed;
 rig.root.position.y=.018*abs(sin(ph));
 for(const s of [1,-1]){
  const side=s===1?'Left':'Right',a=s*sin(ph);
  rig.rot(side+'UpLeg',.32*a,0,0);
  rig.rot(side+'Leg',-.42*max(0,-s*cos(ph)),0,0);
  rig.rot(side+'Arm',-.28*a,0,s*.08);
  rig.rot(side+'ForeArm',-.22,0,0);
 }
}

export async function castStreet(scene, samosaModel){
 const loader=new GLTFLoader();
 const [rajuG,sunilG,imranG,sheelaG,driverG,condG]=await Promise.all([
  'raju','sunil','imran','sheela','bus_driver','bus_conductor'
 ].map(n=>loader.loadAsync(`models/${n}.glb`)));

 const raju=rigChar(rajuG.scene); scene.add(raju.root);
 const sunil=rigChar(sunilG.scene); scene.add(sunil.root);
 const imran=rigChar(imranG.scene); scene.add(imran.root);
 const sheela=rigChar(sheelaG.scene); scene.add(sheela.root);
 const driver=rigChar(driverG.scene); scene.add(driver.root);
 const cond=rigChar(condG.scene); scene.add(cond.root);

 // Steel plate + samosa prop for Sunil & jhara ladle + notes for Raju
 const plate=new T.Mesh(new T.CylinderGeometry(.13,.11,.015,18),new T.MeshStandardMaterial({color:0xc8cfd4,metalness:.85,roughness:.25}));
 const plateSamosa=samosaModel.clone(); plateSamosa.position.set(0,.01,0); plate.add(plateSamosa);
 sunil.bones.LeftHand?.add(plate); plate.position.set(0,.06,0);

 const jhara=new T.Group();
 const jHandle=new T.Mesh(new T.CylinderGeometry(.007,.007,.38,8),new T.MeshStandardMaterial({color:0x32363a,metalness:.75,roughness:.35}));
 jHandle.position.y=.18;
 const jCup=new T.Mesh(new T.CylinderGeometry(.065,.055,.012,14),new T.MeshStandardMaterial({color:0x4b5156,metalness:.8,roughness:.3}));
 jCup.position.y=.38; jhara.add(jHandle,jCup);
 raju.bones.RightHand?.add(jhara);

 const notes=new T.Group();
 for(let i=0;i<4;i++){
  const n=new T.Mesh(new T.BoxGeometry(.068,.003,.034),new T.MeshStandardMaterial({color:[0x6fa86d,0xd6964f,0x8c7ab8,0x6fa86d][i]}));
  n.position.set(i*.006,i*.003,0); n.rotation.y=(i-1.5)*.2; notes.add(n);
 }
 raju.bones.LeftHand?.add(notes); notes.visible=false;

 // 8+ distinct background crowd characters (clones of new Blender GLBs with recoloured shirts)
 const crowd=[];
 const bases=[sunilG.scene,imranG.scene,sheelaG.scene,condG.scene];
 const specs=[
  [-4.2,2.7,PI/2,.78,0xc96b2b,0],[-2.5,3.2,PI/2,.58,0x2a6a85,1],[3.8,2.9,-PI/2,-.72,0x8c3248,2],
  [5.2,3.4,-PI/2,-.62,0x45753a,3],[-5.8,3.8,PI/2,.85,0xb88c28,0],[2.2,2.5,-PI/2,-.50,0x584478,1],
  [-1.8,4.6,PI/2,.68,0x2a7560,2],[4.1,4.8,-PI/2,-.80,0xa84828,3],
 ];
 specs.forEach(([x,z,ry,pace,col,bi],idx)=>{
  const g=clone(bases[bi]);
  g.traverse(o=>{if(o.isMesh&&o.material?.name==='Shirt'){o.material=o.material.clone();o.material.color.setHex(col)}});
  g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
  crowd.push({rig:rigChar(g),x,z,pace,seed:idx*1.3});
 });

 function rotArm(rig,side,fwd,down=.45){
  const s=side==='Left'?1:-1;
  rig.rot(side+'Arm',-fwd,0,s*down);
 }
 function update(key,cut,u,v,t){
  for(const c of crowd){
   c.rig.root.position.x=c.x+((t*c.pace+14)%28)-14;
   walkCycle(c.rig,t,c.pace,c.seed);
   c.rig.applyLife(t,c.seed);
  }
  sheela.root.position.set(-.65,0,-.45); sheela.root.rotation.y=.25;
  rotArm(sheela,'Right',.45+.15*sin(t*6),.1);
  sheela.applyLife(t,1.1);

  raju.root.visible=true;
  sunil.root.visible=['rush','drop','markCart','finale'].includes(key);
  imran.root.visible=['collect','transit'].includes(key);
  driver.root.visible=['highway','finale'].includes(key);
  cond.root.visible=['highway','finale'].includes(key);
  jhara.visible=['rush','drop','markCart','evening'].includes(key);
  notes.visible=['collect','finale'].includes(key);
  plate.visible=key==='rush'||(key==='drop'&&cut==='sunilBite');

  if(key==='rush'||key==='drop'||key==='markCart'){
   raju.root.position.set(.15,0,-.15); raju.root.rotation.y=0;
   sunil.root.position.set(key==='rush'?-1.1+.75*u:-.35,0,1.15); sunil.root.rotation.y=2.4;
   if(key==='rush')walkCycle(sunil,t,.8,0);
   else{rotArm(sunil,'Left',.55,.1); rotArm(sunil,'Right',key==='drop'?.65+.2*sin(t*6):.25,.1)}
   sunil.applyLife(t,0.4);
   rotArm(raju,'Right',.45+.18*sin(t*4),.15);
   if(key==='markCart'){rotArm(raju,'Right',.85,.25); raju.rot('Head',.18,-.3,0)}
   raju.applyLife(t,0);
  }else if(key==='evening'||key==='collect'){
   raju.root.position.set(key==='evening'?.55:-.35,0,key==='evening'?.15:1.15); raju.root.rotation.y=key==='evening'?.5:.35;
   imran.root.position.set(.42,0,1.25); imran.root.rotation.y=-.45;
   rotArm(raju,'Left',key==='collect'?.55*sin(PI*u):.35,.12);
   raju.applyLife(t,0);
   rotArm(imran,'Right',.55+.15*sin(t*3),.12);
   imran.applyLife(t,2.1);
  }else if(key==='transit'){
   raju.root.visible=false;
   imran.root.position.set(-2+14*u+.7,0,3.0); imran.root.rotation.y=-PI/2;
   imran.applyLife(t,2.1);
  }else if(key==='highway'){
   raju.root.visible=false;
   driver.root.position.set(-8+16*u+2.1,1.1,4.2); driver.root.rotation.y=-PI/2;
   cond.root.position.set(-8+16*u+1.6,1.1,4.9); cond.root.rotation.y=0;
   driver.applyLife(t,3.1); cond.applyLife(t,3.7);
  }else if(key==='finale'){
   raju.root.position.set(-.35,0,1.15); raju.root.rotation.y=.1;
   sunil.root.position.set(.35,0,1.20); sunil.root.rotation.y=-.15;
   driver.root.position.set(3.4+2.1,1.1,3.3); driver.root.rotation.y=-PI/2;
   cond.root.position.set(3.4+1.5,1.1,3.9); cond.root.rotation.y=0;
   const frozen=cut==='rajuPollFreeze';
   if(frozen){rotArm(raju,'Right',.75,.2); raju.rot('Head',.25,-.2,0)}
   else{rotArm(raju,'Right',.85+.2*sin(t*7),.2)}
   raju.applyLife(t,0,frozen);
   rotArm(sunil,'Right',.80+.2*sin(t*6),.18);
   sunil.applyLife(t,0.4);
  }
 }
 return {raju,sunil,imran,update};
}

export async function castPlant(scene){
 const loader=new GLTFLoader();
 const [supG,waG,wbG]=await Promise.all(['supervisor','worker_a','worker_b'].map(n=>loader.loadAsync(`models/${n}.glb`)));
 const sup=rigChar(supG.scene); scene.add(sup.root);
 const wa=rigChar(waG.scene); scene.add(wa.root);
 const wb=rigChar(wbG.scene); scene.add(wb.root);

 const jar=new T.Mesh(new T.CylinderGeometry(.048,.048,.14,16),new T.MeshStandardMaterial({color:0xffc436,roughness:.12,emissive:0x664000,emissiveIntensity:.35}));
 sup.bones.RightHand?.add(jar); jar.position.set(0,.06,0);

 function update(key,cut,u,t){
  const inDepot=key==='blend';
  wa.root.visible=!inDepot; wb.root.visible=!inDepot;
  jar.visible=key==='drain'||key==='wash';
  wa.root.position.set(-.75,0,.65); wa.root.rotation.y=.55;
  wb.root.position.set(1.25,0,.55); wb.root.rotation.y=-.5;
  sup.root.position.set(inDepot?10.6:2.05,0,inDepot?1.2:1.15); sup.root.rotation.y=-.3;
  wa.rot('RightArm',-(.65+.18*sin(t*3.2)),0,0); wa.applyLife(t,0.7);
  wb.rot('LeftArm',-(.55+.15*cos(t*2.4)),0,0); wb.applyLife(t,2.1);
  sup.rot('RightArm',-(jar.visible?.75+.12*sin(PI*u):.35),0,0); sup.applyLife(t,4.0);
 }
 return {sup,wa,wb,update};
}
