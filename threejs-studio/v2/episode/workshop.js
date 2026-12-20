import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const {sin,cos,PI}=Math,V=(...p)=>new T.Vector3(...p);
export const jobs='open reveal contacts layer conduct protect work battery screen shell break sort refine samples trace scale weights dozens'.split(' ');
export async function workshop(low){
 const scene=new T.Scene(), tex=new T.TextureLoader(), loader=new GLTFLoader();
 scene.background=new T.Color(0x8b653f);
 const [room,normal,sorting,wood,plaster,skin,hdr]=await Promise.all([
 ...['workshop','worker4','worker8'].map(async n=>(await loader.loadAsync('episode/models/'+n+'.glb')).scene),
 ...['oak_wood_planksDiffuse.jpg','clay_plasterDiffuse.jpg','older.png'].map(p=>tex.loadAsync('assets/'+p)),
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
  if(name.includes('checks'))m.color.set(0xa86432);
  if(name==='FFF2CE'){m.emissive.set(0xffe4c6);m.emissiveIntensity=1.65}
  if(m.transparent)m.alphaTest=.25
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
 for(let i=0;i<36;i++){
  const x=(i%6-2.5)*.081,z=.694+Math.floor(i/18)*.156,h=1.019+Math.floor(i%18/6)*.011;
  const ph=box(rack,.074,.009,.145,[0x15322e,0x472720,0x55504d,0x262226][i%4],x,h,z);
  ph.rotation.y=.035*sin(i*16);box(ph,.07,.001,.134,0x182325,0,.005,0,.32);box(ph,.018,.001,.002,0x89867b,0,.0058,-.062)
 }
 const spark=new T.Group();scene.add(spark);
 for(let i=0;i<7;i++){
  let o=new T.Mesh(new T.SphereGeometry(.00052,9,6),new T.MeshBasicMaterial({color:0xffe079}));spark.add(o)
 }
 // The scale stands a little farther back when the trays of handsets come out.
 const mode={
 open:'Phone Driver',reveal:'Shell Circuit Screen Cell Probe',contacts:'Shell Circuit Screen Cell Probe',layer:'Shell Circuit Screen Cell Probe',conduct:'Shell Circuit Screen Cell',protect:'Shell Circuit Screen Cell',
 work:'Phone Driver',battery:'Shell Circuit Cell',screen:'Shell Circuit Cell Screen',shell:'Shell Circuit Cell Screen Probe',
 break:'',sort:'Chips Pick8 Shard',refine:'Chips Pick8 Shard',samples:'Metals Pick9 Flake',trace:'Metals Pick9 Flake',
 scale:'Scale Beam Pick10',weights:'Scale Beam Pick10',dozens:'Scale Beam Pick10'};
 const rigs=[normal,sorting].map(root=>{let r={};root.traverse(o=>{if(o.isBone)r[o.name]=o});return r});
 // Two-link arm solve in world coordinates. Transport the wrist along with the object.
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
  const sort=jobs.indexOf(name)>=jobs.indexOf('sort'),b=rigs[+sort];
  normal.visible=!sort;sorting.visible=sort;
  for(const side of ['Left','Right']){
   for(const seg of ['Arm','ForeArm','Hand'])b[side+seg].quaternion.identity()
  }
  const show=new Set(['Bench','Room',...mode[name].split(' ')]);
  for(let [k,m] of Object.entries(objects))m.visible=show.has(k);
  const lift=sin(PI*u),turn=sin(t*5.2),work=show.has('Driver'),pick=show.has('Pick8')||show.has('Pick9');
  b.Head.rotation.set(-.04+.085*sin(t*2.2),.029*sin(t*2.7),.072*sin(t*1.91));
  b.Spine.rotation.x=.008*sin(3.18*t);
  b.RightHand.rotation.set(.014*turn,work?.36*turn:.048*sin(t*3),.014*turn);
  b.RightForeArm.rotation.x=pick?-.074*lift:work?.007*turn:-.014*turn;
  b.LeftForeArm.rotation.x=-.074*lift;
  b.LeftHand.rotation.z=.064*turn;
  driver.rotation.y=-.36*turn;
  probe.rotation.z=.026*sin(t*2.3);
  for(const g of tool){g.rotation.x=-.048*lift;g.position.y=1.14+(pick?.019:.004)*lift}
  objects.Shard.position.y=objects.Flake.position.y=pick?.023*lift:0;
  beam.rotation.z=.045*sin(u*PI*4)*Math.exp(-2.5*u);
  const back=name==='dozens'?-.102:0;
  objects.Scale.position.z=back;beam.position.z=.591+back;
  if(name==='dozens')objects.Pick10.visible=false;
  rack.visible=name==='dozens';rack.position.x=-.035*(1-u);
  mill.visible=name==='break';bar.rotation.z=.075+.46*(1+cos(u*PI*6))/2;feed.position.z=.56-.03*u;
  bits.forEach((q,j)=>{const f=Math.max(0,Math.min(1,(u-j*.024)*4));q.visible=f>0;q.position.set((j%7-3)*.012,1.047-.033*f+.032*sin(f*PI),.562+(.036+.044*Math.abs(sin(j*62)))*f);q.rotation.set(f*PI*2,j*3,f*PI*2)});
  spark.visible=name==='conduct';
  spark.children.forEach((m,i)=>m.position.set(.005+(i-3.5)*.0022,1.02054,.475-.019*((2*u+i*.13)%1)));
  objects.Cell.position.set(0,0,0);objects.Screen.position.set(0,0,0);
  if(name==='battery')objects.Cell.position.set(-.131*(1-u),.049*lift,-.003*(1-u));
  if(name==='screen')objects.Screen.position.set(.109*(1-u),.061*lift+.009*(1-u),-.03*(1-u));
  if(name==='battery')reach(b,'Left',V(-.067+.131*u,-.01+.046*lift,.044));
  if(name==='screen')reach(b,'Right',V(.021-.109*u,-.049+.058*lift,.046));
  if(name==='break'){
   const ang=bar.rotation.z;
   reach(b,'Left',V(-.084+.229*cos(ang)-.106,.049+.229*sin(ang),.046));
  }
  if(pick)reach(b,'Right',V(0,.011*lift,0));
 }
 return {scene,pose,objects,rigs}
}
