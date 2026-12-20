import * as T from 'three';

const {sin,cos,abs,PI,sqrt,max,min,atan2}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

export const clamp=(v,a=0,b=1)=>min(b,max(a,v));
export const smoother=(x,a=0,b=1)=>{const u=clamp((x-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
export const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b);

// Deterministic pseudo-noise for organic handheld motion
const hash=n=>{const s=sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const noise1D=t=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return (1-u)*hash(i)+u*hash(i+1)-0.5};

// Centripetal Catmull-Rom spline evaluator across keyframed [t, x, y, z] points
export function evalSpline(keys,t){
 if(t<=keys[0][0])return V(keys[0][1],keys[0][2],keys[0][3]);
 const last=keys.length-1;
 if(t>=keys[last][0])return V(keys[last][1],keys[last][2],keys[last][3]);
 let i=0;
 while(i<last-1&&t>keys[i+1][0])i++;
 const [t1,x1,y1,z1]=keys[i],[t2,x2,y2,z2]=keys[i+1];
 const p1=V(x1,y1,z1),p2=V(x2,y2,z2);
 const p0=i>0?V(keys[i-1][1],keys[i-1][2],keys[i-1][3]):p1.clone().multiplyScalar(2).sub(p2);
 const p3=i<last-1?V(keys[i+2][1],keys[i+2][2],keys[i+2][3]):p2.clone().multiplyScalar(2).sub(p1);
 const raw=(t-t1)/max(1e-5,t2-t1);
 const u=raw; // linear parameter along segment to guarantee C1 velocity continuity across adjacent keyframes
 const u2=u*u,u3=u2*u;
 // Standard Catmull-Rom (0.5 tension)
 return new T.Vector3(
  0.5*((2*p1.x)+(-p0.x+p2.x)*u+(2*p0.x-5*p1.x+4*p2.x-p3.x)*u2+(-p0.x+3*p1.x-3*p2.x+p3.x)*u3),
  0.5*((2*p1.y)+(-p0.y+p2.y)*u+(2*p0.y-5*p1.y+4*p2.y-p3.y)*u2+(-p0.y+3*p1.y-3*p2.y+p3.y)*u3),
  0.5*((2*p1.z)+(-p0.z+p2.z)*u+(2*p0.z-5*p1.z+4*p2.z-p3.z)*u2+(-p0.z+3*p1.z-3*p2.z+p3.z)*u3)
 );
}

export function evalScalar(keys,t){
 if(t<=keys[0][0])return keys[0][1];
 const last=keys.length-1;
 if(t>=keys[last][0])return keys[last][1];
 let i=0;while(i<last-1&&t>keys[i+1][0])i++;
 const [t0,v0]=keys[i],[t1,v1]=keys[i+1];
 return T.MathUtils.lerp(v0,v1,smoother(t,t0,t1));
}

export function evalColor(keys,t,out=new T.Color()){
 if(t<=keys[0][0])return out.setHex(keys[0][1]);
 const last=keys.length-1;
 if(t>=keys[last][0])return out.setHex(keys[last][1]);
 let i=0;while(i<last-1&&t>keys[i+1][0])i++;
 const [t0,c0]=keys[i],[t1,c1]=keys[i+1];
 return out.setHex(c0).lerp(new T.Color(c1),smoother(t,t0,t1));
}

// Road centerline Z(x) so gali/highway connect seamlessly from market (x=0..28) to factory (x=92..132) to return market (x=252)
export function roadZ(x){
 if(x<24)return 4.5;
 if(x<100){
  const u=smoother(x,24,100);
  return 4.5+2.0*sin(u*PI*2)-0.6*u; // gentle S-curve through gali toward factory gate at z~3.9
 }
 if(x<175)return 4.4;
 if(x<235){
  const u=smoother(x,175,235);
  return 4.4-0.8*sin(u*PI*2); // gentle highway sweep returning at z=4.4
 }
 return 4.4;
}

// Evaluate vehicle curve P(u(t)), tangent heading, speed, distance traveled, wheel angle = distance/radius, suspension
export function evalPathDistance(pts,uSample){
 const steps=60;let dist=0,prev=evalSpline(pts,pts[0][0]);
 const tEnd=pts[0][0]+uSample*(pts[pts.length-1][0]-pts[0][0]);
 for(let s=1;s<=steps;s++){
  const tt=pts[0][0]+(s/steps)*(tEnd-pts[0][0]);
  const p=evalSpline(pts,tt);
  dist+=p.distanceTo(prev);
  prev=p;
 }
 return dist;
}

export function driveVehicle(mesh,pts,wheelRadius,wheels,lights,t,opts={}){
 const t0=pts[0][0],t1=pts[pts.length-1][0];
 const tc=clamp(t,t0,t1);
 const pos=evalSpline(pts,tc);
 const dt=0.04;
 const pNext=evalSpline(pts,min(t1,tc+dt));
 const pPrev=evalSpline(pts,max(t0,tc-dt));
 const vel=pNext.clone().sub(pPrev).divideScalar(max(1e-4,min(t1,tc+dt)-max(t0,tc-dt)));
 const speed=vel.length();
 const yaw=(speed>0.05)?atan2(-vel.z,vel.x):(opts.idleYaw??0);

 // Curvature for suspension body roll
 const pA=evalSpline(pts,max(t0,tc-0.2)),pB=evalSpline(pts,min(t1,tc+0.2));
 const yawA=atan2(-(pos.z-pA.z),max(1e-4,abs(pos.x-pA.x))*(pos.x>=pA.x?1:-1));
 const yawB=atan2(-(pB.z-pos.z),max(1e-4,abs(pB.x-pos.x))*(pB.x>=pos.x?1:-1));
 const dYaw=Math.atan2(sin(yawB-yawA),cos(yawB-yawA));

 // Distance from path start for exact wheel rotation = distance / wheelRadius
 let dist=0,prev=evalSpline(pts,t0);
 const samples=48;
 for(let k=1;k<=samples;k++){
  const p=evalSpline(pts,t0+(k/samples)*(tc-t0));
  dist+=p.distanceTo(prev);prev=p;
 }
 const wheelSpin=-dist/max(0.05,wheelRadius);

 // Acceleration/deceleration pitch (dive/squat)
 const spPrev=evalSpline(pts,max(t0,tc-0.12)).distanceTo(evalSpline(pts,max(t0,tc-0.22)))/0.1;
 const accel=clamp((speed-spPrev)/6,-1,1);
 const vib=speed>0.2?0.006*sin(t*24)+0.004*cos(t*13):0.0015*sin(t*28); // engine idle vs rolling bump

 mesh.position.set(pos.x,(opts.baseY??0)+vib,pos.z);
 mesh.rotation.set(clamp(dYaw*0.25,-0.08,0.08),yaw+(opts.modelYawOffset??0),-accel*0.028);

 for(const w of wheels){
  if(w)w.rotation.z=wheelSpin;
 }
 if(lights){
  const dusk=clamp((t-8.5)/5,0,1);
  for(const l of lights)if(l)l.intensity=(l.userData.base??1)*(dusk>0.2?1:0);
 }
 return {pos,yaw,speed,dist,wheelSpin};
}

// Procedural life & bone rigging helpers
export function steerBone(bone,child,worldDir){
 if(!bone||!child)return;
 const a=V(),b=V();
 bone.getWorldPosition(a);child.getWorldPosition(b);
 const curr=b.sub(a);if(curr.lengthSq()<1e-6)return;
 curr.normalize();
 const rot=new T.Quaternion().setFromUnitVectors(curr,worldDir.clone().normalize());
 const pq=new T.Quaternion();bone.parent.getWorldQuaternion(pq);
 const wq=new T.Quaternion();bone.getWorldQuaternion(wq);
 bone.quaternion.copy(pq.invert().multiply(rot).multiply(wq));
 bone.updateWorldMatrix(true,true);
}

export function poseActorDefault(actor,yaw=0,t=0,seed=0,walkSpeed=0){
 const {root,bones,restQ}=actor;
 if(!restQ)return;
 // Reset cleanly to rest pose before layering life/walk
 for(const [k,b] of Object.entries(bones)){
  if(restQ[k])b.quaternion.copy(restQ[k]);
 }
 root.updateMatrixWorld(true);
 // Natural relaxed arms down by sides
 for(const side of ['Right','Left']){
  const arm=bones[side+'Arm'],el=bones[side+'ForeArm'],hand=bones[side+'Hand'];
  const swing=walkSpeed>0.05?0.42*sin(t*5.8+seed)*(side==='Left'?1:-1):0;
  if(arm&&el)steerBone(arm,el,V(side==='Right'?-0.16:0.16,-1,0.06+swing).applyAxisAngle(V(0,1,0),yaw));
  if(el&&hand)steerBone(el,hand,V(side==='Right'?0.05:-0.05,-1,0.22+swing*0.7).applyAxisAngle(V(0,1,0),yaw));
 }
 // Walk cycle on legs OR standing weight shift + breathing
 if(walkSpeed>0.05){
  const ph=t*5.8+seed;
  const _q=new T.Quaternion(),_e=new T.Euler();
  for(const s of [1,-1]){
   const side=s===1?'Left':'Right',a=s*sin(ph);
   if(bones[side+'UpLeg']){_q.setFromEuler(_e.set(0.38*a,0,0));bones[side+'UpLeg'].quaternion.multiply(_q)}
   if(bones[side+'Leg']){_q.setFromEuler(_e.set(-0.48*max(0,-s*cos(ph)),0,0));bones[side+'Leg'].quaternion.multiply(_q)}
  }
  root.position.y=0.018*abs(sin(ph));
 }else{
  root.position.y=0;
 }
 // Layer 3: breathing + subtle head look-around life
 const breath=sin(t*1.8+seed),micro=sin(t*0.85+seed*1.7);
 const _e=new T.Euler(),_q=new T.Quaternion();
 if(bones.Spine){_q.setFromEuler(_e.set(0.02+0.018*breath,0.025*micro,0));bones.Spine.quaternion.multiply(_q)}
 if(bones.Head){_q.setFromEuler(_e.set(0.03*sin(t*1.3+seed),0.06*sin(t*0.9+seed*2),0));bones.Head.quaternion.multiply(_q)}
}

export function ikArm(actor,side,worldTarget){
 const {bones}=actor;
 const u=bones[side+'Arm'],l=bones[side+'ForeArm'],p=bones[side+'Hand'];
 if(!u||!l||!p)return;
 const pos=o=>o.getWorldPosition(V());
 const a=pos(u),m=pos(l),h=pos(p),la=a.distanceTo(m),lb=m.distanceTo(h);
 const axis=worldTarget.clone().sub(a);
 const dist=clamp(axis.length(),0.05,la+lb-0.005);
 axis.normalize();
 const reach=(la*la-lb*lb+dist*dist)/(2*dist);
 const bendDir=V(0,-1,0.08).projectOnPlane(axis).normalize();
 const elbowWorld=a.clone().addScaledVector(axis,reach).addScaledVector(bendDir,sqrt(max(0,la*la-reach*reach)));
 steerBone(u,l,elbowWorld.sub(a));
 const mNew=pos(l);
 steerBone(l,p,worldTarget.clone().sub(mNew));
}

// Compute camera rig state for sequence s at time t (catmull-rom pos + lookAt + FOV + subtle handheld)
export function evalCameraRig(seq,t,cam,aspect){
 let pos=evalSpline(seq.cam,t);
 let look=evalSpline(seq.look,t);
 const fov=evalScalar(seq.fov,t);
 if(seq.handheld>0){
  const amp=seq.handheld;
  pos.x+=amp*noise1D(t*2.1);
  pos.y+=amp*0.7*noise1D(t*2.7+11);
  pos.z+=amp*noise1D(t*1.9+23);
  look.x+=amp*0.6*noise1D(t*1.5+37);
  look.y+=amp*0.4*noise1D(t*2.3+51);
 }
 cam.fov=fov;
 cam.aspect=aspect;
 cam.updateProjectionMatrix();
 cam.position.copy(pos);
 cam.lookAt(look);
 return {pos,look,fov};
}
