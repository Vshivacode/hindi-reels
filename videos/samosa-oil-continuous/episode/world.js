import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {chintuDog} from './chintu-v3.js';
import {buildStitchedWorld} from './sets.js';
import {
 clamp,smoother,smooth,evalSpline,evalScalar,evalColor,roadZ,
 driveVehicle,poseActorDefault,ikArm,evalCameraRig,
} from './rig.js';
import {sequences,sequenceAt,lightKeys,VAN_PATH,BUS_PATH,TRUCK_PATH,ZONES,duration} from './timeline.js';

const {sin,cos,abs,PI,sqrt,max,min}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

export const preview=!location.search.includes('export');
export const renderer=new T.WebGLRenderer({antialias:!preview,preserveDrawingBuffer:false,alpha:false});
renderer.shadowMap.enabled=!preview;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;

const scene=new T.Scene();
scene.background=new T.Color(0x9bd3f2);
scene.fog=new T.FogExp2(0xd8e8f0,0.0065);

const hdr=await new HDRLoader().loadAsync('/assets/sunset.hdr');
hdr.mapping=T.EquirectangularReflectionMapping;
scene.environment=hdr;
scene.environmentIntensity=0.68;

const hemi=new T.HemisphereLight(0xfffaf0,0xc69f7b,1.0);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1d6,2.6);
sun.castShadow=!preview;
sun.shadow.mapSize.setScalar(preview?512:2048);
sun.shadow.bias=-0.0005;
sun.shadow.camera.near=1;sun.shadow.camera.far=90;
const dCam=24;
sun.shadow.camera.left=-dCam;sun.shadow.camera.right=dCam;
sun.shadow.camera.top=dCam;sun.shadow.camera.bottom=-dCam;
scene.add(sun);scene.add(sun.target);

const cam=new T.PerspectiveCamera(42,9/16,0.04,220);

let refs=null,dogs=null,molState=false;

export async function initWorld(){
 if(refs)return refs;
 refs=await buildStitchedWorld(scene,preview);

 // Spawn 3 reusable Chintu poses (switch visibility based on t — zero per-shot rebuild!)
 const dStand=chintuDog(scene,'stand','tilt',preview);
 const dSniff=chintuDog(scene,'sniff','',preview);
 const dMark=chintuDog(scene,'mark','mark',preview);
 dogs={stand:dStand,sniff:dSniff,mark:dMark};
 for(const d of Object.values(dogs)){
  d.baseHead=d.head.position.clone();
  d.baseQ=d.head.quaternion.clone();
  d.uniforms={lift:{value:0},tail:{value:0},step:{value:0},raise:{value:0}};
  for(const o of d.root.children.filter(m=>m.isLineSegments||m===d.body)){
   o.material.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,d.uniforms);
    sh.vertexShader='uniform float lift,tail,stepPhase,raise;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     float r=lift*smoothstep(.132,.271,position.x)*smoothstep(.34,.486,position.y);
     vec2 pv=vec2(.24,.465),vp=position.xy-pv;
     transformed.xy=pv+vec2(vp.x*cos(r)-vp.y*sin(r),vp.x*sin(r)+vp.y*cos(r));
     transformed.z+=tail*(1.-smoothstep(-.32,-.21,position.x))*smoothstep(.4,.55,position.y);
     float leg=1.-smoothstep(.02,.242,position.y);
     float gait=stepPhase*sign(position.z)*sign(position.x);
     transformed.x+=leg*gait*.052;
     transformed.y+=leg*max(0.,gait)*.048;
     float foot=smoothstep(.092,.186,position.z)*(1.-smoothstep(-.15,-.08,position.x));
     transformed.y-=foot*raise*.19;
     transformed.z-=foot*raise*.115;`);
    sh.uniforms.stepPhase=d.uniforms.step;
   };
   o.material.customProgramCacheKey=()=>'chintu_unified';
  }
 }
 return refs;
}

function updateLights(t,camPos){
 evalColor(lightKeys.sunColor,t,sun.color);
 evalColor(lightKeys.skyColor,t,scene.background);
 scene.fog.color.copy(scene.background);
 sun.intensity=evalScalar(lightKeys.sunInt,t);
 hemi.intensity=evalScalar(lightKeys.fillInt,t);
 const el=evalScalar(lightKeys.sunElevation,t)*PI/180;
 const sunOff=V(30*cos(el),36*sin(el)+6,18*cos(el));
 sun.position.copy(camPos).add(sunOff);
 sun.target.position.copy(camPos);sun.target.updateMatrixWorld();

 // Interior bright lighting boost during plant flythrough (t = 18.5..36.45)
 const inPlant=smooth(t,18.2,19.2)*(1-smooth(t,36.1,36.6));
 scene.environmentIntensity=0.68+0.16*inPlant;
 const eve=clamp((t-8.2)/4.0,0,1);
 for(const l of refs.lights){
  if(l.userData.mode==='evening')l.intensity=(l.userData.base??2.8)*(t>40?1:eve);
 }
}

function updateDogAt(t){
 for(const d of Object.values(dogs))d.root.visible=false;
 const markCart=refs.props.urineCart,markBus=refs.props.urineBus;
 markCart.group.visible=false;markBus.group.visible=false;

 if(t<2.40){
  // Watching samosa fall from beside Sunil
  const d=dogs.stand;d.root.visible=true;
  d.root.position.set(-0.38,0,1.08);d.root.rotation.y=-0.35;
  d.uniforms.step.value=0;d.uniforms.tail.value=0.04*sin(t*10);d.uniforms.lift.value=0.05*sin(t*4);
 }else if(t<4.55){
  // Sniffing fallen samosa on cobbles
  const d=dogs.sniff;d.root.visible=true;
  const u=clamp((t-2.40)/2.15);
  d.root.position.set(-0.46,0,1.02);d.root.rotation.y=-0.42;
  d.uniforms.lift.value=0.22*(1-smooth(u,0,0.4))+0.05*sin(t*24)+0.35*smooth(u,0.75,1);
  d.uniforms.tail.value=0.06*sin(t*14);d.uniforms.step.value=0;
 }else if(t<5.65){
  // Trotting from cobbles around to left stall wheel (-1.26, 0, 1.12)
  const d=dogs.stand;d.root.visible=true;
  const u=smoother(t,4.55,5.65);
  d.root.position.set(T.MathUtils.lerp(-0.46,-1.26,u),0.015*abs(sin(t*15)),T.MathUtils.lerp(1.02,1.12,u));
  d.root.rotation.y=T.MathUtils.lerp(-2.9,2.65,u);
  d.uniforms.step.value=sin(t*16);d.uniforms.tail.value=0.06*sin(t*14);d.uniforms.lift.value=0.06;
 }else if(t<7.30){
  // Marking stall front-left wheel with WHEEL-SIDE (+Z) leg lifted + visible golden stream!
  const d=dogs.mark;d.root.visible=true;
  const u=clamp((t-5.65)/1.65);
  d.root.position.set(-1.26,0,1.12);d.root.rotation.y=2.65;
  d.uniforms.raise.value=1-smooth(u,0.05,0.18)+smooth(u,0.88,1);
  d.uniforms.tail.value=0.05*sin(t*12);d.uniforms.lift.value=0.08*sin(u*PI);
  markCart.group.visible=(u>0.14&&u<0.92);
  markCart.drops.forEach((o,j)=>{o.scale.y=0.006+0.005*sin(j+18*t)**2;});
 }else if(t<15.50){
  // Watching Raju pour & van arrive/leave (eyes/head turn toward van!)
  const d=dogs.stand;d.root.visible=true;
  d.root.position.set(-0.35,0,1.10);
  d.root.rotation.y=t<10.5?-0.4:-0.4+1.1*smooth(t,10.5,12.5);
  d.uniforms.tail.value=0.06*sin(t*10);d.uniforms.lift.value=0.08*sin(t*3);d.uniforms.step.value=0;
 }else if(t>=44.50&&t<45.45){
  // Return Market: Chintu spots Bus B20 and trots to rear-left tire (bus at 254.0, z=5.45 -> tire center 252.16, z~4.28)
  const d=dogs.stand;d.root.visible=true;
  const u=smoother(t,44.50,45.45);
  d.root.position.set(T.MathUtils.lerp(251.0,252.10,u),0.015*abs(sin(t*15)),T.MathUtils.lerp(2.25,3.82,u));
  d.root.rotation.y=T.MathUtils.lerp(-0.9,-0.10,u);
  d.uniforms.step.value=sin(t*16);d.uniforms.tail.value=0.07*sin(t*14);
 }else if(t>=45.45&&t<47.15){
  // Marks Bus B20 tire with wheel-side (+Z) leg lifted + golden stream right across open gap!
  const d=dogs.mark;d.root.visible=true;
  const u=clamp((t-45.45)/1.70);
  d.root.position.set(252.10,0,3.82);d.root.rotation.y=-0.10;
  d.uniforms.raise.value=1-smooth(u,0.02,0.12)+smooth(u,0.90,1);
  d.uniforms.tail.value=0.06*sin(t*12);d.uniforms.lift.value=0.08*sin(u*PI);
  markBus.group.visible=(u>0.08&&u<0.94);
  markBus.drops.forEach((o,j)=>{o.scale.y=0.006+0.005*sin(j+18*t)**2;});
 }else if(t>=47.15){
  // Trots cheekily to Raju & Sunil with wagging tail for final frame!
  const d=dogs.stand;d.root.visible=true;
  const u=smoother(t,47.15,48.35);
  d.root.position.set(T.MathUtils.lerp(252.10,252.34,u),u<1?0.015*abs(sin(t*15)):0,T.MathUtils.lerp(3.82,2.25,u));
  d.root.rotation.y=T.MathUtils.lerp(-0.10,-2.5,u);
  d.uniforms.step.value=u<1?sin(t*16):0;d.uniforms.tail.value=0.09*sin(t*16);d.uniforms.lift.value=0.1*sin(t*4);
 }
}

function updateCastAndProps(t){
 const {raju,sunil,imran,guard,workerA,workerB,supervisor,driver,conductor,rajuEnd,sunilEnd}=refs.cast;

 // 1. Continuous 14-person crowd walking on pavement loops
 for(const c of refs.crowd){
  const ph=t*c.speed+c.phase;
  const x=c.x0+c.span*sin(ph);
  const dir=cos(ph)>=0?PI/2:-PI/2;
  c.actor.root.position.x=x;c.actor.root.position.z=c.z0;
  c.actor.root.rotation.y=dir;
  poseActorDefault(c.actor,dir,t,c.phase,c.speed);
 }

 // 2. Market Corner: Raju & Sunil & Falling Samosa & Imran pickup
 poseActorDefault(raju,0.1,t,0.2,0);
 if(t<2.4){
  ikArm(raju,'Right',V(0.28,1.25,-0.15+0.08*sin(t*8)));
 }else if(t>=6.8&&t<8.2){
  // Waving jhara at Chintu!
  ikArm(raju,'Right',V(0.15+0.12*sin(t*14),1.48,0.15));
 }else if(t>=9.2&&t<11.8){
  // Pouring black oil from kadhai toward drum
  ikArm(raju,'Right',V(0.55,1.12,0.45+0.1*sin(t*4)));
 }else if(t>=12.2&&t<15.0){
  // Walks slightly toward Imran & reaches out to take notes
  const u=smoother(t,12.2,13.4);
  raju.root.position.set(T.MathUtils.lerp(0.05,5.9,u),0,T.MathUtils.lerp(-0.55,3.2,u));
  raju.root.rotation.y=1.1;
  poseActorDefault(raju,1.1,t,0.2,u<1?0.8:0);
  if(u>=1)ikArm(raju,'Left',V(6.75,1.25,3.55));
 }else{
  raju.root.position.set(0.05,0,-0.55);raju.root.rotation.y=0.1;
 }

 // Sunil & falling samosa (0:00-0:02.4)
 const fs=refs.props.fallingSamosa,pl=refs.props.plate;
 if(t<2.4){
  const drop=smooth(t,0.75,2.25);
  pl.rotation.z=-0.06-0.38*smooth(t,0.3,1.2);
  const bnc=drop>0.85?abs(sin((drop-0.85)*PI/0.15))*0.045:0;
  fs.position.set(0.42-0.46*drop,1.25*(1-drop*drop)+0.03+bnc,1.72-0.54*drop);
  fs.rotation.z=-0.9*sin(drop*PI);
  pl.visible=true;fs.visible=true;
 }else{
  pl.visible=false;fs.position.set(-0.04,0.03,1.18);fs.visible=(t<12);
 }
 poseActorDefault(sunil,-0.5,t,1.4,0);
 if(t<1.0){ikArm(sunil,'Right',V(0.32,1.22,1.62));ikArm(sunil,'Left',V(0.44,1.22,1.66));}
 else if(t<7.5){ikArm(sunil,'Right',V(0.35,1.50,1.45));} // horrified hands up reaction!

 // Imran arriving in van & paying Raju
 const imU=smoother(t,12.1,13.1);
 imran.root.visible=(t>=11.5&&t<16.0);
 imran.root.position.set(T.MathUtils.lerp(8.2,7.1,imU),0,T.MathUtils.lerp(3.8,3.4,imU));
 imran.root.rotation.y=-1.1;
 poseActorDefault(imran,-1.1,t,2.1,imU>0&&imU<1?0.7:0);
 if(t>=13.0&&t<14.8)ikArm(imran,'Right',V(6.8,1.26,3.5));

 // 3. Factory Gate Guard & Barrier (x=92, swings open cleanly at t=17.5..18.5)
 const gateOpen=smoother(t,17.3,18.4);
 refs.props.gateArm.rotation.x=gateOpen*1.35;
 poseActorDefault(guard,0.3,t,3.3,0);
 if(gateOpen>0.2)ikArm(guard,'Right',V(91.3,1.45,roadZ(91)-1.9));

 // 4. Plant Workers + Reactor Valve + Wall Clock + Settler Split + Molecular Snapping
 poseActorDefault(workerB,-0.6,t,4.1,t>22?0.5:0);
 if(t>=19.0&&t<22.0){
  workerB.root.position.set(103.5,0,1.25);
  ikArm(workerB,'Left',V(102.6,1.10,0.95+0.12*sin(t*4)));
 }else{
  workerB.root.position.set(103.5+1.8*sin(t*0.35),0,1.45);
 }

 poseActorDefault(workerA,-0.4,t,5.2,t>26?0.45:0);
 if(t>=21.0&&t<24.2){
  workerA.root.position.set(109.2,0,1.35);
  ikArm(workerA,'Right',V(109.5,1.25,1.05));
  refs.props.valveWheel.rotation.z=-t*3.2;
 }else{
  workerA.root.position.set(110.2+2.2*sin(t*0.3),0,1.55);
 }

 // Bright Molecular Chain-Breaking Animation (t = 23.58 .. 27.64)
 if(t>=23.0&&t<=28.2){
  const mU=clamp((t-23.8)/3.4);
  const approach=smooth(mU,0.0,0.38);
  const split=smooth(mU,0.42,0.82);
  const flash=(mU>0.38&&mU<0.55);
  refs.molecules.forEach((row,ri)=>{
   row.alk.position.y=0.22*(1-approach)+0.02*sin(t*6+ri);
   row.alk.visible=(mU<0.48);
   row.spark.visible=flash;
   row.spark.scale.setScalar(0.06+0.05*abs(sin(t*22+ri)));
   row.segs.forEach((s,ki)=>{
    const dir=s.groupIdx===0?-0.16:0.16;
    s.mesh.position.set(s.base[0]+dir*split,s.base[1]+0.03*sin(t*5+ki+ri)*split,s.base[2]);
   });
   if(row.bonds)row.bonds.forEach(b=>{
    if(b.isBreak){b.mesh.visible=(split<0.25);b.mesh.scale.setScalar(1-split*2);}
    else{const dir=b.groupIdx===0?-0.16:0.16;b.mesh.position.set(b.base[0]+dir*split,b.base[1],b.base[2]);}
   });
  });
 }

 // Wall Clock + Settling Column Layers (t=27.6..32.5)
 refs.props.clkHand.rotation.z=-t*4.5;
 const stU=smoother(t,27.8,31.5);
 const glyH=T.MathUtils.lerp(0.68,0.30,stU),bioH=T.MathUtils.lerp(0.32,0.78,stU);
 refs.settle.glyCyl.scale.y=glyH/0.32;refs.settle.glyCyl.position.y=0.32+glyH*0.5;
 refs.settle.bioCyl.scale.y=bioH/0.72;refs.settle.bioCyl.position.y=0.32+glyH+bioH*0.5;

 // Supervisor Verma holds up glowing golden sample jar (t=32.5..36.2)
 supervisor.root.position.set(122.9,0,0.42);supervisor.root.rotation.y=0.1;
 poseActorDefault(supervisor,0.1,t,6.1,0);
 ikArm(supervisor,'Right',V(123.1,1.38+0.08*smooth(t,33.0,34.8),0.95));

 // 5. Conductor at Depot + Return Market & RajuEnd/SunilEnd wave
 const condWalk=t>38.2&&t<40.1;
 if(t<42.0){
  conductor.root.position.set(159.4,0,3.4);conductor.root.rotation.y=-0.8;
  poseActorDefault(conductor,-0.8,t,7.1,condWalk?0.6:0);
  if(condWalk)ikArm(conductor,'Right',V(158.9,1.42,3.7));
 }else{
  conductor.root.position.set(254.2,0,3.1);conductor.root.rotation.y=-0.6;
  poseActorDefault(conductor,-0.6,t,7.1,0);
  ikArm(conductor,'Right',V(253.8,1.52+0.08*sin(t*7),2.9));
 }
 poseActorDefault(driver,-0.5,t,7.8,0);

 // Return Market Raju & Sunil waving + reacting cheerfully
 poseActorDefault(rajuEnd,0.15,t,8.2,0);
 poseActorDefault(sunilEnd,-0.25,t,9.1,0);
 if(t>=44.5&&t<47.5){
  ikArm(rajuEnd,'Right',V(252.25,1.62+0.08*sin(t*8),1.65));
  ikArm(sunilEnd,'Left',V(252.90,1.60+0.08*cos(t*8),1.65));
 }else if(t>=47.5){
  // Both lean forward playfully gesturing toward Chintu/camera!
  ikArm(rajuEnd,'Left',V(251.95,1.42,1.72));
  ikArm(sunilEnd,'Right',V(252.60,1.44,1.72));
 }

 // Passing Auto-Rickshaw in Gali traffic (t=14.5..19.5)
 const ax=78-6.5*(t-14.0);
 refs.vehicles.autoMesh.position.set(ax,0,roadZ(clamp(ax,26,90))+1.35);
 refs.vehicles.autoMesh.rotation.y=PI;

 // Gentle hopping pigeons
 for(const p of refs.pigeons){
  const spook=t>15.5&&t<18.5?0.65:0.06;
  p.mesh.position.y=p.base.y+abs(sin(t*6+p.phase))*spook;
 }
}

// Track telemetry for automated audit/tests (camera continuity, wheel physics, AABB overlap)
export function updateWorld(t){
 if(!refs)return;
 const seq=sequenceAt(t);
 evalCameraRig(seq,t,cam,renderer.domElement.width/renderer.domElement.height);
 updateLights(t,cam.position);

 const {van,bus,truck}=refs.vehicles;
 const vanState=driveVehicle(van,VAN_PATH,0.23,refs.vanWheels,null,t,{baseY:0});
 const busState=driveVehicle(bus,BUS_PATH,0.44,refs.busWheels,refs.lights.filter(l=>l.parent===bus),t,{baseY:0});
 const truckState=driveVehicle(truck,TRUCK_PATH,0.44,refs.truckWheels,null,t,{baseY:0});

 // Visual cab honk shake on Bus at t=46.8..47.4
 if(t>=46.8&&t<=47.4)bus.position.y+=0.014*sin(t*45);

 updateDogAt(t);
 updateCastAndProps(t);
 scene.updateMatrixWorld(true);
 renderer.render(scene,cam);
 return {seq,vanState,busState,truckState,camPos:cam.position.toArray(),camQuat:cam.quaternion.toArray()};
}

export function renderToCanvas(t){
 updateWorld(t);
 return renderer.domElement;
}

export function getCamera(){return cam;}
export function getScene(){return scene;}
export function getRefs(){return refs;}

export function checkAABBOverlaps(){
 const boxes=[];
 for(const h of refs.heroBoxes){
  if(h.obj){
   const b=new T.Box3().setFromObject(h.obj,true);
   boxes.push({name:h.name,min:[b.min.x,b.min.y,b.min.z],max:[b.max.x,b.max.y,b.max.z]});
  }else{
   boxes.push({name:h.name,min:[h.x-h.w/2,0,h.z-h.d/2],max:[h.x+h.w/2,2,h.z+h.d/2]});
  }
 }
 const overlaps=[];
 for(let i=0;i<boxes.length;i++){
  for(let j=i+1;j<boxes.length;j++){
   const A=boxes[i],B=boxes[j];
   const ix=max(0,min(A.max[0],B.max[0])-max(A.min[0],B.min[0]));
   const iy=max(0,min(A.max[1],B.max[1])-max(A.min[1],B.min[1]));
   const iz=max(0,min(A.max[2],B.max[2])-max(A.min[2],B.min[2]));
   const iv=ix*iy*iz;
   const va=max(1e-4,(A.max[0]-A.min[0])*(A.max[1]-A.min[1])*(A.max[2]-A.min[2]));
   const vb=max(1e-4,(B.max[0]-B.min[0])*(B.max[1]-B.min[1])*(B.max[2]-B.min[2]));
   const pct=iv/min(va,vb);
   if(pct>0.02)overlaps.push({a:A.name,b:B.name,pct:Number((pct*100).toFixed(2))});
  }
 }
 return overlaps;
}

export function getMapData(){
 const camPts=[],vanPts=[],busPts=[],truckPts=[];
 for(let t=0;t<=duration;t+=0.25){
  const s=sequenceAt(t);
  const p=evalSpline(s.cam,t);
  camPts.push({t,seq:s.id,x:p.x,z:p.z});
  const vp=evalSpline(VAN_PATH,t);vanPts.push({x:vp.x,z:vp.z});
  const bp=evalSpline(BUS_PATH,t);busPts.push({x:bp.x,z:bp.z});
  const tp=evalSpline(TRUCK_PATH,t);truckPts.push({x:tp.x,z:tp.z});
 }
 const road=[];for(let x=-10;x<=270;x+=4)road.push({x,z:roadZ(x)});
 return {zones:ZONES,road,camPts,vanPts,busPts,truckPts,crowd:refs.crowd.map(c=>({x0:c.x0,z0:c.z0,span:c.span}))};
}
