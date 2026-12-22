import * as T from 'three';
import {chintuDog} from './chintu-v3.js';
export async function study(id,{scene:g,aim,light,ball,box,tube,ring,cyl,mesh,node,snack,pavementShadow,rand}){
 const {sin,cos,PI}=Math, dog=id.startsWith('D'),i=+id[1];
 g.background=new T.Color(dog?0x89aea6:0x647d82);
 let key=light(0xffeed7,2.4,2,3,2);key.castShadow=true;key.shadow.mapSize.setScalar(2048);
 Object.assign(key.shadow.camera,{top:1,bottom:-1,left:-1,right:1,near:.1,far:9});key.shadow.normalBias=.0006;
 light(0xffda9a,3,-2,2,-3);light(0xfffaff,1.4,3,1,-1);
 box(g,dog?0xb19a7b:0x556565,0,-.036,0,20,.07,20);
 if(dog){
 g.fog=new T.Fog(0x89aea6,2.15,5.7);const act=['face','tilt','alert','sniff','reject','mark'][i];
 chintuDog(g,i===3?'sniff':i===5?'mark':'stand',act);
 pavementShadow(0,0,1.03,.42,.48);
 if(i>=3){
 await snack(.522,0,-.01,.88);
 for(let j=0;j<44;j++)ball(g,0xc47925,.46+.18*(rand()-.5),.004,.05+.18*(rand()-.5),.006,.004,.004)
 }
 if(i===5){
 const w=node(g,-.24,.268,-.215);
 ring(w,0x262422,0,0,0,.249,.021,false);ring(w,0xb9b2a0,0,0,0,.228,.009,false);
 for(let j=0;j<20;j++)tube(w,0x706555,.002,[0,0,0],[.114*sin(j*PI/10),.114*cos(j*PI/10),0],[.228*sin(j*PI/10),.228*cos(j*PI/10),0]);
 box(g,0x14483e,-.39,.625,-.34,.93,.24,.23);
 }
 const [eye,target,fov]=[
 [[1.05,.604,.03],[.34,.597,0],33],[[.99,.66,.48],[.337,.593,0],32],
 [[1.04,.43,1.25],[.047,.38,0],34],[[.69,.16,.69],[.402,.166,0],32],
 [[1.11,.52,.14],[.32,.577,0],36],[[.43,.37,1.65],[.02,.37,0],35]][i];
 aim(eye,target,fov);return
 }
 await liquidStudy(i,{g,aim,ball,box,tube,ring,cyl,mesh,node,rand,pavementShadow})
}
export function liquidStudy(i,{g,aim,ball,box,tube,ring,cyl,mesh,node,rand,pavementShadow},t=0){
 const {cos,sin,PI}=Math;
 const lo=!location.search.includes('export');
 const physical=(color,transmission,roughness,ior=1.47)=>new T.MeshPhysicalMaterial({color,transmission:lo?0:transmission,roughness,ior,thickness:.14,clearcoat:lo?.2:.85,clearcoatRoughness:.06,envMapIntensity:1.22,side:T.DoubleSide});
 const glass=physical(0xf1ffff,.99,.035,1.49);glass.transmission=0;glass.transparent=true;glass.opacity=.135;glass.depthWrite=false;glass.side=T.FrontSide;
 const steel=new T.MeshStandardMaterial({color:0x98a2a5,metalness:.89,roughness:.21});
 const oil=physical([0x401502,0x79400c,0xb85c09,0xffdf52,0xffed87,0xffdd42][i],i<2?.42:.83,.068);
 oil.attenuationColor=new T.Color(i<2?0x762701:0xffdb47);oil.attenuationDistance=.23;
 const h=i===3?.43:.245,r=.195;
 box(g,0x46636c,0,.4,-.63,5,2,.05);
 for(let j=-9;j<=9;j++){
  box(g,j%3?0x91a5a3:0xe6ede2,j*.17,.39,-.594,.162,.74,.012);
  if(!lo||j%2===0)box(g,0x364845,j*.14,0,0,.003,.002,3);
 }
 for(let j of [-1,1]){
  cyl(g,steel,j*.44,.4,-.39,.042,.8);
  ring(g,steel,j*.44,.38,-.39,.049,.01)
 }
 const lathe=(pts,m)=>mesh(g,new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),lo?36:128),m,0,0,0);
 const rim=i===0?.28:i===3?.53:.34;
 lathe([[.001,.008],[.19,.008],[.2,.019],[.202,rim],[.196,rim],[.196,.03],[.001,.024]],i===0?steel:glass);
 ring(g,i===0?steel:glass,0,rim,0,.199,.005);if(i!==0)ring(g,steel,0,rim,0,.199,.0016);
 pavementShadow(0,0,.72,.72,.63);
 const low=i===3?.136:.025;
 lathe([[.001,low],[r,low],[r,h]],oil).name='upper';
 if(i===3){
 const heavy=physical(0x792909,.49,.15);
 lathe([[.001,.025],[r,.025],[r,low],[.001,low]],heavy).name='lower';
 ring(g,heavy,0,low,0,r,.002).name='boundary';
 }
 const stream=i===1||i===5;
 const offset=stream?-.041:.014;
 function surface(x,z){
 const d=Math.hypot(x-offset,z),rad=Math.hypot(x,z);
 return h+.009*Math.exp((rad-r)*220)+((i===3||i===4?.00028:.0016)+.003*(stream||i===2))*sin(157*d-8*t+sin(z*42)*.36)*Math.exp(-d*9)+(i===3||i===4?.00016:.0016)*sin(x*74+t)*cos(z*49-t)+(stream?.019*Math.exp(-((d-.033)**2)/.00019)-.016*Math.exp(-d*80):0)
 }
 
 // Dense radial mesh keeps the specular bands continuous.
 const disk=new T.RingGeometry(.00001,r,lo?42:192,lo?16:94);disk.rotateX(-PI/2);
 const p=disk.attributes.position,diskOrig=p.array.slice();
 const calcSurface=(x,z,tt)=>{
  const d=Math.hypot(x-offset,z),rad=Math.hypot(x,z);
  return h+.009*Math.exp((rad-r)*220)+((i===3||i===4?.00028:.0016)+.003*(stream||i===2))*sin(157*d-8*tt+sin(z*42)*.36)*Math.exp(-d*9)+(i===3||i===4?.00016:.0016)*sin(x*74+tt)*cos(z*49-tt)+(stream?.019*Math.exp(-((d-.033)**2)/.00019)-.016*Math.exp(-d*80):0);
 };
 for(let k=0;k<p.count;k++)p.setY(k,calcSurface(p.getX(k),p.getZ(k),t));
 disk.computeVertexNormals();mesh(g,disk,oil,0,0,0);
 let jetGeo=null,jetOrig=null,splashes=[];
 if(stream){
 jetGeo=new T.CylinderGeometry(.023,.012, .54,lo?20:64,lo?24:100, true);
 const a=jetGeo.attributes.position;jetOrig=a.array.slice();
 const calcJet=(tt)=>{
  for(let k=0;k<a.count;k++){
   const bx=jetOrig[3*k],by=jetOrig[3*k+1],bz=jetOrig[3*k+2];
   const y=by+.27,u=1+.042*sin(77*y-14*tt)+.022*sin(193*y-7*tt);
   a.setXYZ(k,bx*u+offset-.39*y*y+.003*sin(31*y-6*tt),y+h-.012,bz*u);
  }
  a.needsUpdate=true;if(!lo)jetGeo.computeVertexNormals();
 };
 calcJet(t);mesh(g,jetGeo,oil,0,0,0);
 for(let j=0;j<(lo?6:13);j++){
 const u=rand()*6.28,d=.042+rand()*.049,s=.0015+rand()*.004;
 splashes.push({m:ball(g,oil,offset+d*cos(u),h+.014+rand()*.048,d*sin(u),s,s*1.48,s),ang:u,d,s});
 }
 }
 const bubble=physical(0xffe7b8,.79,.035,1.1);bubble.transparent=true;bubble.opacity=.48;bubble.transmission=0;bubble.depthWrite=false;
 const bubs=[],flakes=[];
 for(let j=0;j<(lo?28:(i===2?330:i<2?150:37));j++){
 const u=rand()*6.28,d=stream?.03+rand()*.05:.185*Math.sqrt(rand()),x=offset+d*cos(u),z=d*sin(u),s=.0012+rand()**3*.007;
 if(Math.hypot(x,z)>.187)continue;
 const y=calcSurface(x,z,t);
 const bm=ball(g,bubble,x,y-.0005,z,s,s*.77,s);bm.name='bubble';bubs.push({m:bm,x,z,ph:j*.7,r:d,a:u});
 if(i<2&&j%3===0){const f=mesh(g,new T.DodecahedronGeometry(.002+rand()*.006),0x421d08,x,y,z);f.scale.set(1.6,.58,1);f.rotation.y=u;flakes.push({m:f,x,z,r:d,a:u,y0:y});}
 }
 if(i===2){
 for(let j=0;j<3;j++)tube(g,steel,.009,[0,.21,0],[.051*cos(j*2.09),.23,.051*sin(j*2.09)],[.127*cos(j*2.09),.25,.127*sin(j*2.09)]);
 cyl(g,steel,0,.464,0,.021,.48)
 }
 if(i>=3)for(let j=1;j<rim*40;j++){
 const u=.68;
 tube(g,0xf9f8eb,.0012,...[0,.044,j%4===0?.21:.109].map(a=>[.203*sin(u+a),j*.025,.203*cos(u+a)]))
 }
 const [eye,look,fov]=[
 [[.15,.75,.29],[0,.24,0],38],[[.32,.56,.56],[-.022,.305,0],32],
 [[.15,.82,.34],[0,.24,0],39],[[.12,.423,1.12],[0,.26,0],34],
 [[.22,.55,.89],[0,.181,0],32],[[.17,.56,.46],[-.038,.265,0],29]][i];
 aim(eye,look,fov);
 return {
  update(tt){
   for(let k=0;k<p.count;k++){
    const x=diskOrig[3*k],z=diskOrig[3*k+2];
    p.setY(k,calcSurface(x,z,tt));
   }
   p.needsUpdate=true;if(!lo)disk.computeVertexNormals();
   if(jetGeo){
    const a=jetGeo.attributes.position;
    for(let k=0;k<a.count;k++){
     const bx=jetOrig[3*k],by=jetOrig[3*k+1],bz=jetOrig[3*k+2];
     const y=by+.27,u=1+.042*sin(77*y-14*tt)+.022*sin(193*y-7*tt);
     a.setXYZ(k,bx*u+offset-.39*y*y+.003*sin(31*y-6*tt),y+h-.012,bz*u);
    }
    a.needsUpdate=true;if(!lo)jetGeo.computeVertexNormals();
    splashes.forEach((sp,idx)=>{const cy=(tt*3.2+idx*.37)%1;sp.m.position.set(offset+sp.d*cos(sp.ang+tt*.6),h+.008+sin(cy*PI)*.055,sp.d*sin(sp.ang+tt*.6));});
   }
   bubs.forEach(b=>{const xx=offset+b.r*cos(b.a+tt*.35),zz=b.r*sin(b.a+tt*.35);b.m.position.set(xx,calcSurface(xx,zz,tt)+.001,zz);});
   flakes.forEach(f=>{const xx=offset+f.r*cos(f.a+tt*.35),zz=f.r*sin(f.a+tt*.35);f.m.position.set(xx,calcSurface(xx,zz,tt)+.0015,zz);f.m.rotation.y=f.a+tt*.4;});
  }
 };
}
