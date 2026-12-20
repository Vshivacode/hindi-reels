import * as T from 'three';
const V=(...p)=>new T.Vector3(...p),pos=o=>o.getWorldPosition(V()),quat=o=>o.getWorldQuaternion(new T.Quaternion());
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
function point(joint,child,end){
 const p=pos(joint),rot=new T.Quaternion().setFromUnitVectors(pos(child).sub(p).normalize(),end.clone().sub(p).normalize());
 joint.quaternion.copy(quat(joint.parent).invert().multiply(rot).multiply(quat(joint)));
}
function reach(b,dest,forward,side='Right'){
 const arm=b[side+'Arm'],elbow=b[side+'ForeArm'],hand=b[side+'Hand'];
 const a=pos(arm),e=pos(elbow),h=pos(hand),pose=quat(hand);
 if(forward)pose.premultiply(new T.Quaternion().setFromUnitVectors(pos(b[side+'HandMiddle1']).sub(h).normalize(),forward.normalize()));
 const upper=a.distanceTo(e),lower=e.distanceTo(h),axis=dest.clone().sub(a).normalize();
 const distance=T.MathUtils.clamp(a.distanceTo(dest),Math.abs(upper-lower)+.001,upper+lower-.001);
 const along=(upper**2-lower**2+distance**2)/(2*distance);
 const mid=a.clone().addScaledVector(axis,along).addScaledVector(V(side==="Right"?-.3:.3,-1,0).projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,upper**2-along**2)));
 point(arm,elbow,mid);point(elbow,hand,a.addScaledVector(axis,distance));
 hand.quaternion.copy(quat(elbow).invert().multiply(pose));
}
export async function counterStory(w){
 const [seller,buyer]=w.cast,loose=new T.Group(),original=[];
 // Freeze only the handset vertices from the authored grip, keeping its case and camera details.
 w.play(2.44,0,{seller:0,buyer:0});w.scene.updateMatrixWorld(true);
 seller.root.traverse(m=>{
  if(!m.isSkinnedMesh||!'A9B1B0 047970 0A1119 131A22 0D344A 59DDDC F5E2B7 125956'.split(' ').includes(m.material.name))return;
  original.push(m);
  const g=m.geometry.clone(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const v=m.getVertexPosition(i,V()).applyMatrix4(m.matrixWorld).sub(V(-.01,1.586,.332));
   p.setXYZ(i,v.x,v.y,v.z);
  }
  g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.computeVertexNormals();g.computeBoundingSphere();
  const part=new T.Mesh(g,m.material);part.castShadow=true;loose.add(part);
 });
 if(!original.length)throw Error('Handset missing');
 w.scene.add(loose);
 // Track the real handset case in wrist space, including its tilt and finger motion.
 const wristBone=seller.bones.RightHand;
 const mount=wristBone.worldToLocal(V(-.01,1.586,.332));
 const zero=quat(wristBone).invert();
 const scratches=new T.Group();w.scene.add(scratches);
 const scuff=new T.LineBasicMaterial({color:0xd4ceba,transparent:true,opacity:.57});
 for(let j=0;j<13;j++){
  const x=.022+.012*sinus(j),y=.043+.018*sinus(j*19);
  const g=new T.BufferGeometry().setFromPoints([V(x,y,.015),V(x-.006,y+.003,.015),V(x-.009-.006*sinus(j),y+.004,.015)]);
  scratches.add(new T.Line(g,scuff));
 }
 function sinus(i){return Math.sin(i*3.63)}
 const sheen=new T.PointLight(0xffedcd,.002,.086);scratches.add(sheen);
 const logo=await new T.TextureLoader().loadAsync('assets/pura.jpg');logo.colorSpace=T.SRGBColorSpace;
 // The quote is a small carbon-copy appraisal slip. The masthead is part of the paper.
 const paper=new T.Group(),c=document.createElement('canvas');c.width=768;c.height=960;
 const d=c.getContext('2d');d.fillStyle='#f9eed3';d.fillRect(0,0,768,960);
 d.textAlign='center';d.fillStyle='#292323';d.font='bold 36px monospace';d.fillText('@pura_scene',384,338);
 d.fillText('---------------------------',384,399);d.fillText('PURANA PHONE    x 1',384,492);
 d.fillText('AAJ KA OFFER',384,607);d.font='bold 160px Arial';d.fillStyle='#b32b19';d.fillText('₹150',384,815);
 const ledger=new T.Mesh(new T.BoxGeometry(.55,.064,.41),new T.MeshStandardMaterial({color:0x572419,roughness:.89}));
 ledger.position.set(.104,1.252,.704);w.scene.add(ledger);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const slip=new T.Mesh(new T.PlaneGeometry(.16,.2,12,18),new T.MeshStandardMaterial({map,side:T.DoubleSide}));
 const pp=slip.geometry.attributes.position;
 for(let i=0;i<pp.count;i++)pp.setZ(i,.006*Math.sin(pp.getY(i)*37));
 slip.geometry.computeVertexNormals();paper.add(slip);w.scene.add(paper);
 return f=>{
  const intro=['hero','reply','lane','arrive'].includes(f.key);
  seller.root.position.z=0;
  const sb=seller.bones;
  sb.LeftHand.quaternion.identity();
  const resting=pos(sb.LeftHand);
  resting.y=Math.max(resting.y,1.345+.008*Math.sin(f.at*3));
  reach(sb,resting,V(.19,-.41,.92),'Left');
  ledger.visible=paper.visible=f.cut==='slip';
  paper.position.set(.054+.12*(1-f.v)**3,1.292,.686+.071*f.v);
  paper.rotation.set(-1.565,0,-.13+.15*f.v);
  loose.visible=intro;original.forEach(m=>m.visible=!intro);
  scratches.visible=f.cut==='wear';
  if(scratches.visible){
   scratches.position.copy(wristBone.localToWorld(mount.clone()));
   scratches.quaternion.copy(quat(wristBone).multiply(zero));
   sheen.position.set(-.038+.078*f.v,.046,.046);
   return V(.001,.026,.014).applyQuaternion(scratches.quaternion).add(scratches.position)
  }
  if(!intro)return;
  // Carry against the right palm, then present from the customer's side of the counter.
  // Cut on the offer to the jeweller's authored grip. No simultaneous intersecting grasps.
  const hand=buyer.bones.RightHand;
  const palm=pos(buyer.bones.RightHandMiddle1);
  const hold=palm.clone().sub(pos(hand)).normalize().multiplyScalar(.049).add(palm);
  if(f.key==='lane'){
   loose.position.copy(hold).add(V(.028,.011,-.016));
   loose.rotation.set(.09,-.36,.15*Math.sin(f.u*15));
   return loose.position.clone();
  }
  const extend=smooth(f.u,0,1);
  const wrist=V(-.11,1.296,1.148).lerp(V(-.084,1.43,.98),extend);
  reach(buyer.bones,wrist,V(.09,.55,-1));
  loose.position.copy(pos(buyer.bones.RightHandMiddle1)).add(V(.026,.037,-.036));
  loose.rotation.set(.095,-.39+.28*extend,.07-.12*extend);
  return loose.position.clone();
 };
}
// A brief imagined payoff in the jeweller's display case, before the actual valuation.
export function fantasy(scene){
 const tray=new T.Group();scene.add(tray);tray.position.set(0,1.246,.766);
 const velvet=new T.MeshStandardMaterial({color:0x681128,roughness:.96});
 for(let j=-5;j<=5;j++){
  const roll=new T.Mesh(new T.CylinderGeometry(.012,.012,.3,32),velvet);
  roll.rotation.z=Math.PI/2;roll.position.z=j*.022;roll.receiveShadow=true;tray.add(roll);
 }
 const gold=new T.MeshStandardMaterial({color:0xffb02b,metalness:.81,roughness:.18});
 const ring=new T.Group();tray.add(ring);
 for(const [z,r,tube] of [[0,.019,.0032],[-.003,.019,.001],[.003,.019,.001]]){
  const band=new T.Mesh(new T.TorusGeometry(r,tube,16,76),gold);
  band.position.z=z;band.castShadow=true;ring.add(band);
 }
 for(let i=0;i<11;i++){
  const angle=(i-5)*.125;
  const bead=new T.Mesh(new T.OctahedronGeometry(i===5?.0033:.00165,1),new T.MeshStandardMaterial({color:i===5?0xb41524:0xffde93,metalness:.38,roughness:.16}));
  bead.position.set(.022*Math.sin(angle),.022*Math.cos(angle),0);ring.add(bead);
 }
 const glint=new T.PointLight(0xffefbe,.012,.18);tray.add(glint);
 return f=>{
  tray.visible=f.cut==='dream';
  if(!tray.visible)return;
  const motion=1-(1-f.v)**3;
  ring.position.set(-.047+.047*motion,.034,.003);
  ring.rotation.set(-.12,.4*Math.sin(f.v*Math.PI),2.2*(1-motion)+.23*Math.sin(f.v*12)*(1-f.v));
  glint.position.set(-.09+.16*f.v,.089,.042);
  return {lens:[[.047,1.318,.91],[0,1.28,.769],48,-.56,.81],
    points:[[-.031,1.25,.77],[.031,1.31,.77]].map(([x,y,z])=>[x+ring.position.x,y,z])};
 }
}
