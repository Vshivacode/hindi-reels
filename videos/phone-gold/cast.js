import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const {sin,cos,PI}=Math;
const clamp=u=>Math.max(0,Math.min(1,u));
function rise(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function pulse(t,a,b,c,d){return rise(t,a,b)-rise(t,c,d)}
function cloth(color,check=false){
 const el=document.createElement('canvas');el.width=el.height=512;const ctx=el.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,512);
 for(let j=0;j<2;j++){
  if(check)for(let i=0;i<512;i+=64){
   ctx.fillStyle='#081e2590';ctx.fillRect(i,0,21,512);ctx.fillStyle='#ffd795b5';ctx.fillRect(i+26,0,3,512);ctx.fillStyle='#ee8f3750';ctx.fillRect(i+39,0,5,512)
  }
  for(let x=0;x<512;x+=2){ctx.fillStyle=x%4?'#ffedde16':'#201a151a';ctx.fillRect(x,0,1,512)}
  ctx.translate(512,0);ctx.rotate(PI/2)
 }
 let m=new T.CanvasTexture(el);m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(check?4:2,check?4:2);m.anisotropy=4;return m
}
function rig(root){
 let bones={};root.traverse(n=>{if(n.isBone)bones[n.name]=n});
 const rotate=(name,x=0,y=0,z=0)=>{if(bones[name])bones[name].rotation.set(name==='Hips'?x-PI/2:x,-z,y)};
 for(let side of ['Left','Right']){
  const foot=bones[side+'Foot'];
  const shoe=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x341e11,roughness:.74}));
  shoe.position.set(0,-.063,-.038);shoe.scale.set(.056,.136,.045);foot.add(shoe)
 }
 return {root,bones,rotate}
}
function features(o,shop){
 const meshes=[];
 let eyes,lips;o.traverse(n=>{if(n.isMesh&&n.material.name==="Human.lips")lips=n;if(n.isMesh&&n.material.name.includes('high-poly'))eyes=n});
 if(!eyes)return ()=>{};
 const box=new T.Box3().setFromBufferAttribute(eyes.geometry.attributes.position),center=box.getCenter(new T.Vector3());
 const mouthCenter=new T.Box3().setFromBufferAttribute(lips.geometry.attributes.position).getCenter(new T.Vector3()).sub(center);
 const rot=new T.Quaternion().setFromEuler(new T.Euler(shop?.31:-.034,shop?-.21:-.12,0,'YXZ')),inv=rot.clone().invert();mouthCenter.applyQuaternion(inv);
 o.traverse(n=>{
  if(!n.isMesh||!/^Human\.(body|lips|teeth|high-poly|eyebrow)/.test(n.material.name))return;
  const g=n.geometry,pos=g.attributes.position,attrs=Array.from({length:9},()=>new Float32Array(pos.count*3));
  const v=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).sub(center).applyQuaternion(inv);
   const h=Math.abs(v.x),eye=n===eyes;
   if(eye&&!shop){
    const offset=Math.sign(v.x)*.032;
    d.copy(v);d.x-=offset;d.applyAxisAngle(new T.Vector3(1,0,0),.086);d.x+=offset;d.applyQuaternion(rot).add(center);
    pos.setXYZ(i,d.x,d.y,d.z)
   }
   const focus=clamp((.026-Math.abs(h-.033))/.012)*clamp((.022-Math.abs(v.y))/.014);
   let blink=eye?-.015:0;
   if(!eye&&v.z>-.007&&Math.abs(v.y)<.022)blink=focus*(v.y>0?-.01:.003);
   d.set(0,blink,eye?-.018:0).applyQuaternion(rot).toArray(attrs[0],3*i);
   const x=v.x-mouthCenter.x,y=v.y-mouthCenter.y,z=v.z-mouthCenter.z;
   const cheek=clamp((.054-Math.abs(x))/.025)*clamp((z+.039)/.029);
   const mouth=cheek*clamp((.031-Math.abs(y))/.019);
   const jaw=clamp((.001-y)/.009)*cheek;
   const side=Math.sign(x),corner=clamp(Math.abs(x)/.024)*mouth;
   d.set(-x*.30*mouth,0,.006*mouth).applyQuaternion(rot).toArray(attrs[3],3*i);
   d.set(.005*side*corner,.001*corner,0).applyQuaternion(rot).toArray(attrs[4],3*i);
   d.set(0,-Math.sign(y)*Math.min(.0035,Math.abs(y)*.6)*mouth,.001*mouth).applyQuaternion(rot).toArray(attrs[5],3*i);
   d.set(0,.004*jaw*mouth,-.003*jaw*mouth).applyQuaternion(rot).toArray(attrs[6],3*i);
   d.set(side*.002*corner,.005*corner,0).applyQuaternion(rot).toArray(attrs[7],3*i);
   d.set(eye?.003:0,0,0).applyQuaternion(rot).toArray(attrs[8],3*i);
   d.set(0,-.011*jaw,-.002*jaw).applyQuaternion(rot).toArray(attrs[1],i*3);
   const brow=clamp(1-Math.abs(v.y-.027)/.023)*clamp((.073-h)/.022)*clamp((v.z+.036)/.028);
   d.set(0,eye?0:.007*brow,0).applyQuaternion(rot).toArray(attrs[2],i*3);
  }
  g.morphTargetsRelative=true;g.morphAttributes.position=attrs.map(a=>new T.BufferAttribute(a,3));n.updateMorphTargets();meshes.push(n)
 });
 return (blink,mouth,expression,smile,gaze)=>{
  const [jaw,round,spread,seal,bite]=mouth||[0,0,0,0,0];
  const values=[clamp(blink),jaw,expression,round,spread,seal,bite,smile,gaze];
  for(const mesh of meshes)for(let i=0;i<values.length;i++)mesh.morphTargetInfluences[i]=values[i];
 }
}
export async function actors(scene){
 const loader=new GLTFLoader(), l=new T.TextureLoader(),skin=await Promise.all(['older','young','vendor'].map(async key=>{const map=await l.loadAsync('assets/'+key+'.png');map.colorSpace=T.SRGBColorSpace;map.flipY=false;return map}));
 const [seller,buyer,man,woman]=await Promise.all(['seth','pintu_ask','pintu','vendor'].map(async(id,index)=>{
 const o=(await loader.loadAsync('assets/'+id+'.glb')).scene;
 o.traverse(n=>{if(!n.isMesh)return;
 n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;let m=n.material;
 if(/^Human\.(body|ears|fingernails|lips|toenails)/.test(m.name)){m.roughness=.66;m.map=skin[index===3?2:index===0?0:1];m.color.set(index===0?0xbf946e:0xb78b62)}
 if(['047970','A9B1B0'].includes(m.name))m.color.set('#'+m.name);
 if(m.name.includes('silk')||m.name.includes('checks')){m.color.set(0xffffff);m.map=cloth(index===0?'#e9c68d':'#39827c',index===1);m.roughness=.94}
 if(m.name==='Human.male_casualsuit03'){m.color.set(0x404046);m.map=null}
 if(m.name==='382118')m.visible=false;
 if(m.name.includes('teeth'))m.color.set(0x755345);
 if(m.name.includes('short')||m.name.includes('ponytail')){m.color.set(0x1d1410);m.roughness=.82}
 if(m.transparent){m.alphaTest=.37;m.depthWrite=true}
 if(m.name.includes('eyebrow')){m.alphaTest=.05;m.transparent=true;m.depthWrite=false;m.color.set(0x25150e)}
 if(m.name==='Human.short02'){m.roughness=.94;m.color.set(0x100d0d);m.alphaTest=.12;m.envMapIntensity=.26}
 if(m.name==='Human.high-poly'&&index===1){m.color.set(0xc5b798);m.roughness=.33}
 
 });
 return o
 }));
 scene.add(seller,buyer);
 const S=rig(seller),P=rig(buyer),sf=features(seller,true),pf=features(buyer,false);
 seller.position.set(.082,.16,0);
 groom(P);
 const crowd=[];
 const pad=document.createElement('canvas');pad.width=pad.height=128;let d=pad.getContext('2d'),grad=d.createRadialGradient(64,64,1,64,64,63);grad.addColorStop(0,'#240e09a0');grad.addColorStop(1,'#240e0900');d.fillStyle=grad;d.fillRect(0,0,128,128);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false});
 function shadow(o){const contact=new T.Mesh(new T.PlaneGeometry(.79,.52),shadowMat);contact.rotation.x=-PI/2;contact.position.y=.014;o.add(contact)}
 shadow(buyer);
 function pedestrian(f,x,z,yaw,shade,size,pace,offset,job){
  const obj=clone(f?woman:man),c=rig(obj);obj.scale.set(size*(job===1?1.12:1),size,size);obj.position.set(x,0,z);obj.rotation.y=yaw;
  obj.traverse(n=>{if(!n.isMesh)return;
   let m=n.material=n.material.clone();
   if(m.name.includes('checks')||m.name.includes('female_casual')){m.map=null;m.color.set(shade);m.roughness=.91}
   if(m.name.includes('female_casual')){
     n.geometry=n.geometry.clone();let pos=n.geometry.attributes.position,cols=[];
     for(let i=0;i<pos.count;i++){
      let y=pos.getY(i);let col=new T.Color(y>.779?(Math.abs(y-.824)<.009?0xdfb976:shade):0x2d2932);
      if(y>.84&&y<1.19&&Math.cos(pos.getX(i)*145)*Math.sin(y*135)>.83)col.lerp(new T.Color(0xe6b879),.63);
      cols.push(col.r,col.g,col.b)
     }
     n.geometry.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.color.set(0xffffff);m.vertexColors=true
   }
   if(m.name.includes('body'))m.color.multiplyScalar(.8+offset*.06);
   if(m.name.includes('male_casual'))m.color.set(0x473528)
  });
  shadow(obj);
  if(f&&job!==1){
   const tote=new T.Group(),bag=new T.Mesh(new T.BoxGeometry(.077,.213,.245),new T.MeshStandardMaterial({color:offset>3?0xb37533:0xd1aa70}));
   tote.add(bag);
   for(let sign of [-1,1]){
    let hoop=new T.Mesh(new T.TorusGeometry(.088,.007,6,18),new T.MeshStandardMaterial({color:0x703c26}));hoop.rotation.y=PI/2;hoop.position.set(.026*sign,.102,0);tote.add(hoop)
   }
   tote.rotation.x=PI/2;tote.position.set(.025,-.06,-.217);c.bones.LeftHand.add(tote)
  }
  scene.add(obj);crowd.push({...c,x,z,yaw,pace,offset,job,size});
 }
 pedestrian(false,-2.37,1.49,.4,0xcf8630,1,0,1,1);
 pedestrian(true,2.84,1.48,-.1,0x994657,1.03,0,2,1);
 pedestrian(false,2.38,2.89,2.77,0x4b6875,.94,0,1,2);
 pedestrian(true,-3.1,2.92,-2.65,0x9b4930,1.11,0,3,2);
 pedestrian(false,-3.95,3.66,PI/2,0xb38b56,.99,.83,.4,0);
 pedestrian(true,4.66,4.49,-PI/2,0x7a385c,1.1,-.79,2.1,0);
 pedestrian(false,5.08,5.36,-PI/2,0x566836,1.05,-.88,4,0);
 pedestrian(true,-5.92,6.03,PI/2,0xb75a33,1,.71,5,0);
 pedestrian(false,-.72,6.97,2.1,0x35546b,1,0,4,2);
 pedestrian(true,-2.47,3.27,PI/2,0x507679,1.06,.73,1.9,0);
 pedestrian(false,3.6,4.19,-PI/2,0xa55735,1.04,-.81,2.85,0);
 const limb=(r,a,strength)=>{
  for(let sign of [-1,1]){
   let side=sign===1?'Left':'Right',s=sign*sin(a);
   r(side+'UpLeg',-.265*s*strength,0,-sign*.13*strength);
   r(side+'Leg',.39*Math.max(0,sign*cos(a))*strength);
   r(side+'Foot',-.19*Math.max(0,sign*cos(a))*strength);
   r(side+'Arm',.32*strength*s,0,-sign*.12);
   r(side+'ForeArm',-.18-.12*strength*Math.max(0,-s))
  }
 };
 const blink=(t,when)=>Math.exp(-(((t-when)/.071)**2));
 function act(t,clock,voice){
  {const t=clock;
  for(const c of crowd){
   const r=c.rotate,phase=t*5.54+c.offset;
   if(c.job===0){
    c.root.position.x=c.x+t*c.pace;c.root.position.y=.003+.019*Math.abs(sin(phase));limb(r,phase,1);
    r('Hips',0,.085*sin(phase),.042*cos(phase));r('Spine2',.055,-.13*sin(phase),0);r('Head',-.043,.24*sin(t*1.35+c.offset))
   }else{
    const reach=pulse((t+c.offset)%4,0,1,1.83,3.13);
    c.root.position.y=c.job===1?.16:0;r('Spine',.06+reach*(c.job===1?.24:.06),.14*reach);
    r('Head',.16+.25*reach,.26*sin(.92*t+c.offset));r('RightArm',-.28-reach*.58,0,.06);r('RightForeArm',-.23-reach*.53);r('LeftForeArm',-.3-.26*sin(t+c.offset))
   }
  }
  }
  for(const side of ['Right','Left'])for(const bone of ['UpLeg','Leg','Foot'])P.rotate(side+bone);
  const {key,u=0,actor,mouth}=voice,hero=key==='hero',shock=key==='shock',answers=key==='reply';
  const eager=hero?pulse(u,.02,.23,.58,.94):0;
  const doubt=answers?pulse(u,.02,.25,.53,.97):0;
  const beat=sin(PI*u),gaze=sin(clock*2.1)*.17;
  const lift=pulse(t,.58,2.44,4.65,6.73),look=rise(t,3.14,4.34),reply=pulse(t,4.25,4.98,6.64,7.65),tilt=sin(2.4*clock),breath=sin(clock*2.64);
  S.rotate('Spine',.027+.051*lift+.014*breath,.077*lift,-.021*reply);
  S.rotate('Head',-.19+.151*lift-.34*look+.061*reply*sin(t*7)+.087*pulse(t,1.56,1.85,2.02,2.36),-.038*lift+.1*look,.08*lift*tilt);
  S.rotate('RightArm',.079*(1-lift),-.065*lift,.04*lift);
  S.rotate('RightForeArm',.36*(1-lift)-.09*reply,.015,.035*lift);
  S.rotate('RightHand',.075*(1-lift),.24*tilt*lift,-.19*(1-lift));
  S.rotate('LeftArm',-.24*reply,0,.069*reply);S.rotate('LeftForeArm',-.44*reply-.14*pulse(t,5.08,5.45,5.68,6.18),.32*reply,.1*reply);
  S.bones.Head.rotation.x+=.078*doubt+.014*sin(clock*3.2);
  S.bones.Head.rotation.z+=.085*doubt;
  S.bones.LeftForeArm.rotation.x-=.27*doubt;
  sf(blink(t,1.31)+blink(t,3.62)+blink(t,6.91)+(answers?blink(u,.63):0),
    actor==='seller'?mouth:null,.5*look+.23*reply+.6*doubt,.37*reply-.3*doubt,gaze-.56*doubt);
  const recoil=pulse(t,5.98,6.36,6.69,7.44),bargain=pulse(t,3.18,3.41,3.65,4.16);
  const ask=pulse(t,2.57,3.55,4.53,5.73),lean=rise(t,1,2.35),nod=pulse(t,5.76,6.01,6.14,6.51);
  buyer.position.set(-.40+.13*lean,.16,1.51-.12*lean+.065*recoil);buyer.rotation.y=PI-.18;
  P.rotate('Spine',.058*lean+.017*breath-.105*recoil+.041*bargain,.081*ask,-.035*lean);
  P.rotate('Head',.032-.014*ask+.085*nod-.153*recoil+.049*bargain,.047*sin(t*1.39),-.08*ask);
  P.rotate('RightArm',.28*(1-ask)-.13*ask,0,-.095*ask);P.rotate('RightForeArm',1.11*(1-ask)+.104*ask*sin(t*6),-.09*ask,-.06);
  P.rotate('RightHand',-.032*ask,.18*ask+.19*bargain,-.23*ask-.12*bargain);
  for(let finger of ['Index','Middle','Ring','Pinky'])P.rotate('RightHand'+finger+'1',.24*(1-ask)+bargain*(finger==='Index'?-.07:.19));
  P.rotate('LeftArm',-.18*lean,0,.1);P.rotate('LeftForeArm',-.31*lean);
  P.bones.Head.rotation.x+=.11*eager-.118*(shock?beat:0)+.014*sin(clock*3);
  P.bones.Head.rotation.z-=.064*eager;
  P.bones.LeftForeArm.rotation.x-=.39*eager+.16*bargain;
  if(key==='lane'){
   const pace=2*PI*2.42*u;
   buyer.position.set(-.27-.19*(1-u),.014+.019*Math.abs(sin(pace))+.146*rise(u,.91,1),4.62-2.98*u);
   buyer.rotation.y=PI-.064;
   limb(P.rotate,pace,1);
   P.rotate('RightForeArm',.43+.12*sin(pace),0,-.07);
   P.rotate('Spine',.031,.061*sin(pace),.035*cos(pace));
   P.rotate('Head',.04-.12*rise(u,.3,.88),.08*sin(pace*.5),.018*cos(pace));
  }
  if(key==='lane'||key==='arrive'){
   for(const finger of ['Index','Middle','Ring','Pinky']){
    P.rotate('RightHand'+finger+'1',.52);
    P.rotate('RightHand'+finger+'2',.58);
   }
  }else for(const finger of ['Index','Middle','Ring','Pinky'])P.rotate('RightHand'+finger+'2');
  if(key==='arrive')buyer.position.z=1.64-.25*rise(u,0,.52);
  if(key==='follow'){
   const surprise=pulse(u,0,.09,.36,.83);
   P.bones.Head.rotation.x+=.43*surprise;
   P.bones.Head.rotation.z-=.19*surprise;
   P.bones.RightUpLeg.rotation.x-=.29*surprise;
   P.bones.RightLeg.rotation.x+=.5*surprise;
   P.bones.LeftArm.rotation.z+=.31*surprise;
   buyer.position.x-=.072*surprise;
  }
  pf(blink(t,2.16)+blink(t,4.96)+(hero?blink(u,.33):0)+(shock?blink(u,.79):0),
    actor==='buyer'?mouth:null,.64*recoil+.52*bargain+.76*eager+(shock?.54*beat:0),
    .76*eager+.44*bargain-.8*recoil,gaze+.52*eager-.38*recoil);
 }
 return {act,cast:[S,P,...crowd]}
}

function groom(person){
 let scalp;
 person.root.traverse(n=>{if(n.isMesh&&n.material.name==='Human.short02')scalp=n});
 if(!scalp)return;
 const g=scalp.geometry,pos=g.attributes.position,norm=g.attributes.normal;
 const geo=new T.BufferGeometry(),v=[],colors=[];let seed=812;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 person.root.updateMatrixWorld(true);
 const inv=person.bones.Head.matrixWorld.clone().invert();
 for(let i=0;i<8200;i++){
  const h=Math.floor(rand()*pos.count),a=new T.Vector3().fromBufferAttribute(pos,h),n=new T.Vector3().fromBufferAttribute(norm,h);
  if(a.y<1.588||a.z<.016||a.z>.12&&a.y<1.626)continue;
  const out=a.clone().sub(new T.Vector3(-.008,1.58,.032)).normalize();
  if(n.dot(out)<0)n.negate();
  const flow=new T.Vector3(-.9,.39+rand()*.26,-.48).projectOnPlane(n).normalize();
  const tint=new T.Color([0x211511,0x140f0b,0x38251b,0x2e2018][i%4]);
  a.addScaledVector(flow,rand()*.013-.005);
  let last;
  const size=.006+.011*rand();
  for(let k=0;k<=4;k++){
   let t=k/4,p=a.clone().addScaledVector(flow,size*t).addScaledVector(n,.001+.0029*sin(t*PI)-.001*t).applyMatrix4(inv);
   if(last){v.push(...last.toArray(),...p.toArray());colors.push(...tint.toArray(),...tint.toArray())}last=p
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 person.bones.Head.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.39,depthWrite:false})))
}
