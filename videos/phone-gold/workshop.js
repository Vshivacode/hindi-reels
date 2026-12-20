import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const {sin,cos,PI}=Math,V=(...p)=>new T.Vector3(...p);
export const jobs='shop question open reveal contacts layer conduct protect work battery screen shell break sort refine samples trace scale weights dozens'.split(' ');
jobs.push('smelt','residue');
export async function workshop(low){
 const scene=new T.Scene(), tex=new T.TextureLoader(), loader=new GLTFLoader();
 scene.background=new T.Color(0x8b653f);
 const [room,normal,sorting,wood,plaster,skin,puraLogo,hdr]=await Promise.all([
 ...['workshop','worker4','worker8'].map(async n=>(await loader.loadAsync('models/'+n+'.glb')).scene),
 ...['oak_wood_planksDiffuse.jpg','clay_plasterDiffuse.jpg','older.png','pura.jpg'].map(p=>tex.loadAsync('assets/'+p)),
 new HDRLoader().loadAsync('assets/sunset.hdr')]);
 hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.48;
 for(const t of [wood,plaster,skin]){t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping}
 skin.flipY=false;
 scene.add(room,normal,sorting);
 const objects=Object.fromEntries(room.children.map(o=>[o.name,o]));
 scene.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,name=m.name;
  o.frustumCulled=false;o.castShadow=o.receiveShadow=true;
  if(/^[A-F0-9]{6}$/.test(name))m.color.set('#'+name);
  if(name==='75482D'||name==='DBCAAA'){
   const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,uv=[];
   for(let j=0;j<p.count;j++)uv.push(p.getX(j)*1.3,Math.abs(n.getY(j))>.65?p.getZ(j)*1.7:p.getY(j));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   m.map=name==='75482D'?wood:plaster;m.color.set(name==='75482D'?0xb77a4b:0xf6e6c6)
  }
  if(/^Human\.(body|lips|ears)/.test(name)){m.map=skin;m.color.set(0xa78058)}
  if(name.includes('eyebrow')){m.alphaTest=.05;m.transparent=true;m.depthWrite=false;m.color.set(0x25150e)}
  if(name==='Human.high-poly'){m.color.set(0xb8a88a);m.roughness=.33;o.position.z-=.006;o.position.y-=.004}
  if(name.includes('checks'))m.color.set(0xa86432);
  if(name==='FFF2CE'){m.emissive.set(0xffe4c6);m.emissiveIntensity=1.65}
  if(m.transparent&&!name.includes('eyebrow')){m.alphaTest=.37;m.depthWrite=true}
 });
 const key=new T.DirectionalLight(0xffdeaa,2.3);key.position.set(-1.65,3.4,1.54);key.target.position.set(0,1,.44);key.castShadow=true;
 key.shadow.mapSize.setScalar(low?768:2048);Object.assign(key.shadow.camera,{left:-1.52,right:1.52,bottom:-1.42,top:1.42,near:.1,far:6});key.shadow.bias=-.00014;key.shadow.normalBias=.0007;
 scene.add(key,key.target,new T.HemisphereLight(0xfff8db,0x966443,1.19));
 const fill=new T.PointLight(0xffd39f,1.7,3);fill.position.set(.69,1.82,.33);scene.add(fill);
 function pivot(obj,...at){
  if(!obj)throw Error('Missing model at '+at);
  const parent=obj.parent,g=new T.Group();parent.add(g);g.position.set(...at);g.add(obj);obj.position.sub(g.position);return g
 }
 const driver=pivot(objects.Driver,-.016,1.021,.437),probe=pivot(objects.Probe,.005,1.02,.472);
 const beam=pivot(objects.Beam,0,1.30,.591);
 const tool=[8,9,10].map(j=>pivot(objects['Pick'+j],-.096,1.14,.422));
 const box=(g,w,h,d,c,x,y,z,metal=.1)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,metalness:metal,roughness:.49}));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o
 };
 {
  const c=document.createElement('canvas');c.width=320;c.height=216;
  c.getContext('2d').drawImage(puraLogo.image,380,590,1280,860,0,0,320,216);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const frame=new T.Mesh(new T.BoxGeometry(.34,.235,.018),new T.MeshStandardMaterial({color:0x4a2917,roughness:.6}));
  frame.position.set(-.62,1.62,-.56);scene.add(frame);
  const art=new T.Mesh(new T.PlaneGeometry(.30,.202),new T.MeshStandardMaterial({map,roughness:.7}));
  art.position.set(-.62,1.62,-.55);scene.add(art);
  // Miniature desi carved wood & brass desk standee on the right side of the bench.
  const stand=new T.Group();stand.position.set(.26,1.008,.36);stand.rotation.y=-.42;scene.add(stand);
  const darkWood=new T.MeshStandardMaterial({color:0x4a2512,roughness:.6}),brassMat=new T.MeshStandardMaterial({color:0xba7430,metalness:.75,roughness:.35});
  const base=new T.Mesh(new T.BoxGeometry(.12,.012,.055),darkWood);base.position.set(0,.006,0);base.castShadow=true;stand.add(base);
  const bTrim=new T.Mesh(new T.BoxGeometry(.124,.004,.058),brassMat);bTrim.position.set(0,.011,0);stand.add(bTrim);
  const panel=new T.Group();panel.position.set(0,.056,0);panel.rotation.x=-.18;stand.add(panel);
  for(const sx of [-.054,.054]){
   const post=new T.Mesh(new T.BoxGeometry(.010,.095,.010),darkWood);post.position.set(sx,0,0);post.castShadow=true;panel.add(post);
   const finial=new T.Mesh(new T.SphereGeometry(.007,8,6),brassMat);finial.position.set(sx,.05,0);panel.add(finial);
  }
  const bFrame=new T.Mesh(new T.BoxGeometry(.108,.078,.008),darkWood);bFrame.castShadow=true;panel.add(bFrame);
  const gTrim=new T.Mesh(new T.BoxGeometry(.102,.072,.009),brassMat);panel.add(gTrim);
  const bCard=new T.Mesh(new T.PlaneGeometry(.094,.064),new T.MeshStandardMaterial({map,roughness:.65}));
  bCard.position.z=.005;panel.add(bCard);
 }
 // Subtle diegetic bench nameplate so branding lives naturally in the 3D workshop.
 {
  const c=document.createElement('canvas');c.width=512;c.height=112;
  const g=c.getContext('2d');
  g.fillStyle='#2a170e';g.fillRect(0,0,512,112);
  g.strokeStyle='#b88946';g.lineWidth=4;g.strokeRect(6,6,500,100);
  g.fillStyle='#e8c788';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 48px "Nirmala UI",Arial,sans-serif';g.fillText('@pura_scene',256,58);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.BoxGeometry(.12,.002,.026),new T.MeshStandardMaterial({map,roughness:.55,metalness:.25}));
  plate.position.set(-.23,1.009,.65);plate.receiveShadow=true;scene.add(plate);
 }
 // Hand-fed enclosed cutter. The lever pivots above the slotted timber guard.
 const mill=new T.Group();scene.add(mill);
 box(mill,.205,.033,.128,0x693e23,0,1.027,.51);
 for(let s of [-1,1]){
  box(mill,.021,.096,.111,0x40372b,s*.086,1.079,.51,.68);
  for(let j=0;j<3;j++)box(mill,.012,.006,.013,0xb68846,s*.086,1.067+j*.018,.568,.72)
 }
 const bar=new T.Group();mill.add(bar);bar.position.set(-.084,1.103,.514);
 box(bar,.277,.024,.029,0x453833,.117,0,0,.73);box(bar,.106,.031,.04,0x965129,.247,0,0);
 box(mill,.145,.045,.036,0x4b3a30,0,1.071,.534,.68);
 const feed=box(mill,.066,.002,.069,0x176047,0,1.045,.558);
 for(let j=0;j<11;j++)box(feed,.003,.0005,.017,0xe3aa37,(j-5)*.005,.0013,.024,.9);
 const bits=[];
 for(let j=0;j<28;j++){
  let q=box(mill,.013,.002,.009,0x105646,0,0,0);box(q,.005,.0005,.002,0xd69521,0,.0014,0,.9);bits.push(q)
 }
 // A physical sample rack gives the single phone a sense of scale.
 const rack=new T.Group();scene.add(rack);
 const backing=box(scene,.516,.024,.955,0x441c11,0,1.117,.657);
 rack.position.y=.116;
 for(let i=0;i<36;i++){
  const x=(i%6-2.5)*.081,z=.272+Math.floor(i/6)*.154,h=1.019;
  const ph=box(rack,.074,.009,.145,[0x15322e,0x472720,0x55504d,0x262226][i%4],x,h,z);
  ph.rotation.y=.035*sin(i*16);box(ph,.07,.001,.134,0x182325,0,.005,0,.32);box(ph,.018,.001,.002,0x89867b,0,.0058,-.062)
 }
 // A continuity tester at the bench. Its spring contact closes on the pad and the lamp responds.
 const tester=new T.Group();scene.add(tester);
 const wire=(points,color,r)=>{
  const path=new T.CatmullRomCurve3(points.map(x=>V(...x)));
  const lead=new T.Mesh(new T.TubeGeometry(path,36,r,8,false),new T.MeshStandardMaterial({color,roughness:.48}));
  tester.add(lead);return lead
 };
 box(tester,.083,.029,.089,0x582c17,.145,1.026,.486);
 for(const x of [.115,.175])for(const z of [.453,.518])box(tester,.005,.003,.005,0xa88c4e,x,1.042,z,.8);
 wire([[.134,1.04,.50],[.096,1.076,.552],[.049,1.067,.51],[.014,1.021,.468]],0x211710,.002);
 const red=wire([[.146,1.042,.46],[.09,1.088,.413],[.033,1.075,.433],[.001,1.021,.468]],0xaf281b,.002);
 const lamp=new T.Mesh(new T.SphereGeometry(.021,24,16),new T.MeshStandardMaterial({color:0xf2c581,emissive:0xffad32,roughness:.21}));
 lamp.position.set(.145,1.086,.487);tester.add(lamp);
 for(let i=0;i<6;i++){
  const ring=new T.Mesh(new T.CylinderGeometry(.014,.014,.005,24),new T.MeshStandardMaterial({color:i%2?0x775028:0xc79d48,metalness:.66}));
  ring.position.set(.145,1.043+i*.005,.487);tester.add(ring);
 }
 const glow=new T.PointLight(0xffba46,0,.26);lamp.add(glow);
 const spark=new T.Group();scene.add(spark);
 for(let i=0;i<7;i++){
  let o=new T.Mesh(new T.SphereGeometry(.00052,9,6),new T.MeshBasicMaterial({color:0xffe079}));spark.add(o)
 }
 // The scale stands a little farther back when the trays of handsets come out.
 // A captive screw rises on the magnetic bit, then cut to the shell coming away.
 const screw=new T.Group();scene.add(screw);
 const steel=new T.MeshStandardMaterial({color:0xbab3a1,roughness:.3,metalness:.78});
 for(let i=0;i<7;i++){
  const disc=new T.Mesh(new T.CylinderGeometry(i===0?.0033:.0016,i===0?.003:.00115,i===0?.0016:.00075,16),steel);
  disc.position.y=-i*.00076;screw.add(disc)
 }
 box(screw,.004,.0002,.0005,0x27241d,0,.00082,0);
 box(screw,.0005,.0002,.004,0x27241d,0,.00082,0);
 // The screw is on the lower housing, away from the rear camera at z=.437.
 const fastener=V(.033,1.026,.556);
 const pullers=['Left','Right'].map(()=>{
  const g=new T.Group();scene.add(g);
  for(const [top,base,h,y,c] of [[.008,.018,.006,.003,0x30291e],[.004,.004,.059,.035,0xb49359],[.009,.009,.033,.077,0x503322]]){
   const grip=new T.Mesh(new T.CylinderGeometry(top,base,h,20),new T.MeshStandardMaterial({color:c}));
   grip.position.y=y;g.add(grip)
  }
  return g
 });
 const mode={
 shop:'Phone Driver',question:'Phone Driver',open:'Shell Circuit Cell Screen',reveal:'Shell Circuit Screen Cell Probe',contacts:'Shell Circuit Screen Cell Probe',layer:'Shell Circuit Screen Cell Probe',conduct:'Shell Circuit Screen Cell',protect:'Shell Circuit Screen Cell',
 work:'Phone Driver',battery:'Shell Circuit Cell',screen:'Shell Circuit Cell Screen',shell:'Shell Circuit Cell Screen Probe',
 break:'',sort:'Chips Pick8 Shard',refine:'Chips Pick8 Shard',samples:'Metals Pick9 Flake',trace:'Metals Pick9 Flake',
 scale:'Scale Beam Pick10',weights:'Scale Beam Pick10',dozens:'Scale Beam Pick10'};
 const rigs=[normal,sorting].map(root=>{let r={};root.traverse(o=>{if(o.isBone)r[o.name]=o});return r});
 // Two-link arm solve in world coordinates. Transport the wrist along with the object.
 const fingerRest=rigs.map(b=>Object.fromEntries(Object.entries(b).filter(([n])=>/Hand(?:Thumb|Index|Middle|Ring|Pinky)[123]$/.test(n)).map(([n,o])=>[n,o.quaternion.clone()]))),curlAxis=new T.Vector3(1,0,0),curlQ=new T.Quaternion();
 const origin=new T.Vector3(),elbow=new T.Vector3(),wrist=new T.Vector3();
 function reach(b,side,delta){
  const upper=b[side+'Arm'],lower=b[side+'ForeArm'],hand=b[side+'Hand'];
  upper.getWorldPosition(origin);lower.getWorldPosition(elbow);hand.getWorldPosition(wrist);
  const target=wrist.clone().add(delta),axis=target.clone().sub(origin).normalize();
  const a=origin.distanceTo(elbow),d=elbow.distanceTo(wrist);
  const dist=T.MathUtils.clamp(origin.distanceTo(target),Math.abs(a-d)+.0005,a+d-.0005);
  const mid=(a*a+dist*dist-d*d)/(2*dist);
  const bend=elbow.clone().sub(origin).projectOnPlane(axis).normalize();
  const next=origin.clone().addScaledVector(axis,mid).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-mid*mid)));
  const pose=hand.getWorldQuaternion(new T.Quaternion());
  function align(joint,child,end){
   const pos=joint.getWorldPosition(new T.Vector3());
   const dir=child.getWorldPosition(new T.Vector3()).sub(pos).normalize();
   const q=new T.Quaternion().setFromUnitVectors(dir,end.clone().sub(pos).normalize());
   const parentInv=joint.parent.getWorldQuaternion(new T.Quaternion()).invert();
   joint.quaternion.copy(parentInv.multiply(q).multiply(joint.getWorldQuaternion(new T.Quaternion())));
   joint.updateWorldMatrix(true,true)
  }
  align(upper,lower,next);align(lower,hand,target);
  hand.quaternion.copy(lower.getWorldQuaternion(new T.Quaternion()).invert().multiply(pose))
 }
 function pose(name,t,u){
    const processShot=['smelt','refine','residue'].includes(name);
  if(name==='smelt'||name==='residue')name='sort';
  const sort=jobs.indexOf(name)>=jobs.indexOf('sort'),b=rigs[+sort];
  normal.visible=!sort;sorting.visible=sort;
  for(const side of ['Left','Right']){
   for(const seg of ['Arm','ForeArm','Hand'])b[side+seg].quaternion.identity()
  }
  const show=new Set(['Bench','Room',...mode[name].split(' ')]);
  if(processShot) for(const k of ['Chips','Pick8','Shard']) show.delete(k);
  for(let [k,m] of Object.entries(objects))m.visible=show.has(k);
  const progress=u*u*(3-2*u),lift=sin(PI*progress),turn=sin(t*5.2),work=show.has('Driver'),pick=show.has('Pick8')||show.has('Pick9');
  for(const side of ['Left','Right']) for(const finger of ['Thumb','Index','Middle','Ring','Pinky']) for(let joint=1;joint<=3;joint++){const n=side+'Hand'+finger+joint,base=fingerRest[+sort][n];if(!b[n]||!base)continue;const grip=side==='Right'?(work ? .32 : pick ? .24 : show.has('Probe') ? .2 : .08):.1,amount=(grip+.025*sin(t*3+(finger==='Index'?0:1)))*(finger==='Thumb' ? .45 : joint===1 ? .7 : joint===2 ? 1 : .6)*(finger==='Index'&&show.has('Probe') ? .55 : 1);b[n].quaternion.copy(base).multiply(curlQ.setFromAxisAngle(curlAxis,amount));}
  b.Head.rotation.set(-.04+.085*sin(t*2.2),.029*sin(t*2.7),.072*sin(t*1.91));
  b.Spine.rotation.x=.008*sin(3.18*t);
  b.RightHand.rotation.set(.014*turn,work?.36*turn:.048*sin(t*3),.014*turn);
  b.RightForeArm.rotation.x=pick?-.074*lift:work?.007*turn:-.014*turn;
  b.LeftForeArm.rotation.x=-.074*lift;
  b.LeftHand.rotation.z=.064*turn;
  const extraction=name==='question'?T.MathUtils.smoothstep(u,.21,.96):0;
  screw.visible=name==='question';
  screw.position.copy(fastener);screw.position.y+=.029*extraction;
  screw.rotation.y=driver.rotation.y=name==='question'?-6*PI*extraction:-.36*turn;

  const pointing=show.has('Probe');
  const sweep=pointing?.011*sin(2.75*t):0;
  probe.position.set(.005+sweep,1.02+.002*(1+cos(t*5.5)),.47+.008*cos(2.75*t));
  probe.rotation.z=.045*sin(t*2.3);
  if(pointing)reach(b,'Right',V(sweep,.002*(1+cos(t*5.5)),.008*cos(2.75*t)));
  if(work){
   const release=name==='shop'?.004+.03*(1-progress):name==='question'?.006+.029*extraction:.032*T.MathUtils.smoothstep(u,.76,1);
   driver.position.set(fastener.x,1.021+release,fastener.z);
   reach(b,'Right',V(.049,release,.119));
  }
  
  const drop=name==='trace'?T.MathUtils.smoothstep(u,.33,.71):0;
  const transfer=name==='trace'?0:pick?.035*lift*sin(PI*progress):0;
  for(const g of tool){g.rotation.x=0;g.position.set(-.096+transfer,1.14+(pick?.023:.004)*lift,.422)}
  if(pick) reach(b,'Right',V(transfer,.023*lift,0));
  objects.Shard.position.x=objects.Flake.position.x=transfer;
  objects.Shard.position.y=objects.Flake.position.y=pick?.023*lift:0;
  const weigh=name==='weights'?1+u:name==='dozens'?2+u:u;
  if(name==='trace'){
   objects.Flake.position.y=.023*lift*(1-drop)-.011*drop+.004*Math.sin(drop*PI);
   objects.Flake.rotation.z=0;
  }
  beam.rotation.z=.061*sin(weigh*PI*4)*Math.exp(-1.8*weigh);
  const back=name==='dozens'?-.102:0;
  objects.Scale.position.z=back;beam.position.z=.591+back;
  if(name==='dozens'){
   objects.Pick10.visible=objects.Scale.visible=objects.Beam.visible=false;
   for(const side of ['Right','Left']){
    const wrist=b[side+'Hand'].getWorldPosition(V());
    reach(b,side,V(side==='Left'?.422:-.422,1.156,.219).sub(wrist));
   }
  }
  backing.visible=rack.visible=name==='dozens';rack.position.x=0;
  mill.visible=name==='break';const stroke=(1-cos(u*PI*6))/2;
  bar.rotation.z=.535-.46*stroke*stroke;
  feed.position.z=.56-.03*progress;
  bits.forEach((q,j)=>{const f=Math.max(0,Math.min(1,(u-(.14+Math.floor(j/10)/3+.003*(j%10)))*7));q.visible=f>0;q.position.set((j%7-3)*.012,1.047-.033*f+.032*sin(f*PI),.562+(.036+.044*Math.abs(sin(j*62)))*f);q.rotation.set(f*PI*2,j*3,f*PI*2)});
  tester.visible=name==='conduct'||name==='protect';
  const contact=name==='conduct'?T.MathUtils.smoothstep(u,.08,.23):1;
  red.rotation.z=-.11*(1-contact);
  red.position.set(.146*(1-Math.cos(red.rotation.z))+1.042*Math.sin(red.rotation.z),1.042*(1-Math.cos(red.rotation.z))-.146*Math.sin(red.rotation.z),0);
  const current=contact>.974;
  glow.intensity=current?.009:0;lamp.material.emissiveIntensity=current?2.15:0;
  spark.visible=tester.visible&&current;
  if(tester.visible)reach(b,'Right',V(.038,.022*(1-contact),.041));
  // Stagger deposits onto the tray so the quantity builds in groups.
  rack.children.forEach((ph,j)=>{
   const seat=T.MathUtils.smoothstep(u,j/43,j/43+.104);
   ph.visible=seat>0;ph.position.y=1.019+.072*(1-seat);
   ph.rotation.x=-.26*(1-seat);
  });
  spark.children.forEach((m,i)=>m.position.set(.005+(i-3.5)*.0022,1.02054,.475-.019*((2*u+i*.13)%1)));
  objects.Cell.position.set(0,0,0);objects.Screen.position.set(0,0,0);
  if(name==='battery'||name==='screen')u=progress;
  if(name==='battery')objects.Cell.position.set(-.131*(1-u),.049*lift,-.003*(1-u));
  if(name==='open'){
   const off=T.MathUtils.smoothstep(u,.06,.94);
   objects.Screen.position.set(.109*(1-off),.016*(1-off)+.061*sin(PI*off),-.03*(1-off));
   reach(b,'Right',V(.021-.109*off,-.041+.059*sin(PI*off),.046));
  }
  if(name==='screen')objects.Screen.position.set(.109*(1-u),.061*lift+.009*(1-u),-.03*(1-u));
  if(name==='battery')reach(b,'Left',V(-.067+.131*u,-.01+.046*lift,.044));
  if(name==='screen')reach(b,'Right',V(.021-.109*u,-.049+.058*lift,.046));
  if(name==='break'){
   const ang=bar.rotation.z;
   reach(b,'Left',V(-.084+.229*cos(ang)-.106,.049+.229*sin(ang),.046));
  }
  // Close the gap between the removed housing and the exposed board.
  const pry=name==='shell'?T.MathUtils.smoothstep(u,.12,.89):0;
  objects.Shell.position.set(-.06*pry,.043*sin(PI*pry),.124*pry);
  if(name==='shell'){
   objects.Screen.position.x=-.114;
   objects.Screen.position.z=.028;
   objects.Probe.visible=false;
  }
  if(pick)reach(b,'Right',V(transfer,.023*lift,0));
  // Separate wrist corridors. Solve to the puller grips, never to the centre of the slab.
  for(const g of pullers)g.visible=false;
  if(['battery','screen','shell','open'].includes(name)){
   const cell=name==='battery',shell=name==='shell',side=cell?'Left':'Right';
   const offset=cell?objects.Cell.position:shell?objects.Shell.position:objects.Screen.position;
   const handle=pullers[cell?0:1];handle.visible=true;
   handle.position.copy(cell?V(.143,1.016,.483):shell?V(-.024,1.02,.44):V(-.101,1.015,.46)).add(offset);
   for(const s of ['Left','Right']){
    const active=s===side,hand=b[s+'Hand'],arm=b[s+'Arm'];
    for(const part of ['Arm','ForeArm','Hand'])b[s+part].quaternion.identity();
    const dest=active?handle.position.clone().add(V(cell?.065:-.069,.133,-.108)):V(s==='Left'?.238:-.235,1.165,.291);
    reach(b,s,dest.sub(hand.getWorldPosition(V())));
   }
  }else if(!sort&&name!=='break'){
   const idle=b.LeftHand.getWorldPosition(V());
   reach(b,'Left',V(.237,1.16,.31).sub(idle))
  }

 }
 return {scene,pose,objects,rigs}
}
