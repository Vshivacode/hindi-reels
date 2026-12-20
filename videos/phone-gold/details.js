import * as T from 'three';
const V=(...p)=>new T.Vector3(...p),smooth=T.MathUtils.smoothstep;
// All teaching inserts are built on the worker's bench in real scene coordinates.
export function benchDetails(w){
 const tray=new T.Group();w.scene.add(tray);
 const groups={};
 function object(id){
  const g=groups[id]=new T.Group();tray.add(g);g.position.set(.02,1.014,.739);return g
 }
 function mesh(g,geometry,c,x,y,z,metal=.15){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,metalness:metal,roughness:.38}));
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m
 }
 const box=(g,c,x,y,z,a,b,d,m)=>mesh(g,new T.BoxGeometry(a,b,d),c,x,y,z,m);
 const gold=0xffb321,copper=0xc76935;
 const section=object('section');
 const layers=[[0x0c5540,.021],[copper,.011],[0x928f87,.006],[gold,.0024]];
 let height=0;
 const stack=layers.map(([c,h],j)=>{
  const m=box(section,c,0,height+h/2,0,.127,h,.073,j?.55:.1);height+=h;return m
 });
 const patina=object('patina');
 box(patina,0x234239,0,.004,0,.235,.008,.126);
 for(let j=0;j<2;j++){
  const x=j?.055:-.055;
  for(let i=0;i<6;i++){
   box(patina,j?gold:copper,x+(i-2.5)*.014,.01,.003,.011,.003,.071,.55);
   box(patina,0x997341,x+(i-2.5)*.014,.009,-.045,.002,.001,.023);
  }
 }
 const spots=Array.from({length:138},(_,i)=>{
  const o=mesh(patina,new T.IcosahedronGeometry(.004,1),i%3?0x388279:0x542f21,-.055+(i%6-2.5)*.014+.002*Math.sin(i*53),.012,.003+.031*Math.sin(1.94*i));
  return o
 });
 const intake=object('intake');
 box(intake,0x70482a,0,.008,0,.45,.014,.203);
 const pieces=[];
 for(let i=0;i<3;i++){
  const x=(i-1)*.142;
  box(intake,0x241d17,x,.017,0,.128,.006,.182);
  const part=new T.Group();intake.add(part);pieces.push(part);
  if(i===0){
   box(part,0x383432,0,0,0,.075,.009,.109);
   for(let j=0;j<4;j++)box(part,gold,(j-1.5)*.008,.004,-.051,.005,.002,.008);
   for(let j=0;j<6;j++)box(part,0xbaad89,0,.005,-.027+j*.009,.047,.0006,.002);
  }else if(i===1){
   box(part,0x151312,0,0,0,.084,.006,.158);
   box(part,0x30474f,0,.004,0,.077,.002,.137,.52);
  }else{
   for(const a of [-1,1]){
    box(part,0x08786e,.039*a,0,0,.006,.011,.154);
    box(part,0x08786e,0,0,.074*a,.077,.011,.006);
   }
  }
 }
 const metal=object('refine'),chips=[];
 box(metal,0x694329,0,.006,0,.422,.012,.198);
 for(let i=0;i<3;i++){
  const x=(i-1)*.131;
  mesh(metal,new T.CylinderGeometry(.06,.054,.012,40),0xdfd3b7,x,.018,0);
  for(let j=0;j<39;j++){
   const r=.006*Math.sqrt(j),z=r*Math.sin(j*2.4);
   const m=mesh(metal,new T.IcosahedronGeometry(.006,1),[gold,0xdce3e8,copper][i],x+r*Math.cos(j*2.4),.029,z,.61);
   m.rotation.set(i,j,j*1.6);chips.push(m)
  }
 }
 const load=object('loadTray'),feed=object('feed'),current=object('current'),cathode=object('cathode'),bullion=object('bullion'),results=object('results');
 function rimmed(g,w,d){box(g,0x4b5960,0,.006,0,w,.012,d,.65);for(const x of [-w/2,w/2])box(g,0x708089,x,.024,0,.008,.036,d,.6);for(const z of [-d/2,d/2])box(g,0x708089,0,.024,z,w,.036,.008,.6)}
 rimmed(load,.32,.21);const loaded=[];
 for(let i=0;i<45;i++){const m=mesh(load,new T.IcosahedronGeometry(.007+(i%3)*.002,0),[0xc09340,0x626c72,0x8c5d38][i%3],((i%9)-4)*.029,.035,(Math.floor(i/9)-2)*.032,.6);m.rotation.set(i,.7*i,.4*i);loaded.push(m)}
 box(feed,0x454c50,0,.075,-.045,.26,.15,.14,.7);box(feed,0x171b1e,0,.075,.028,.18,.085,.006);box(feed,0x693824,0,.055,.032,.14,.035,.008);box(feed,0xabb2b1,0,.012,.115,.25,.018,.16,.7);
 const moving=[];for(let i=0;i<20;i++)moving.push(mesh(feed,new T.IcosahedronGeometry(.008,0),[0xc99d42,0x565e61,0x9a6539][i%3],((i%5)-2)*.034,.03,.13+Math.floor(i/5)*.018,.6));
 function bath(g){rimmed(g,.3,.2);box(g,0x466e70,0,.035,0,.28,.018,.18);box(g,0x929d9c,0,.14,0,.29,.012,.02,.7);for(const x of [-.09,0,.09]){box(g,x===0?0x899da3:0xb47b47,x,.087,0,.055,.1,.008,.7);box(g,0x8c9799,x,.12,0,.006,.055,.012,.7)}}
 bath(current);bath(cathode);const deposit=box(cathode,0xd8874c,0,.087,.007,.047,.085,.006,.85);
 rimmed(bullion,.3,.2);box(bullion,0x282c2d,0,.027,0,.19,.035,.11,.6);const bar=box(bullion,gold,0,.047,0,.16,.022,.075,.85);
rimmed(results,.36,.2);const bars=[gold,0xd5d8d8,copper].map((c,i)=>{const g=new T.Group();results.add(g);g.position.set(0,.037,(i-1)*.06);const geo=new T.BoxGeometry(.18,.022,.045);const p=geo.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)>0){p.setX(j,p.getX(j)*.9);p.setZ(j,p.getZ(j)*.82)}geo.computeVertexNormals();mesh(g,geo,c,0,0,0,.85);return g});
 const furnace=object('furnace');box(furnace,0x303638,0,.012,0,.30,.024,.23,.65);mesh(furnace,new T.CylinderGeometry(.108,.10,.12,32),0x555a5b,0,.075,0,.7);for(const y of [.045,.105])mesh(furnace,new T.CylinderGeometry(.11,.11,.006,32),0x858b88,0,y,0,.75);mesh(furnace,new T.CylinderGeometry(.096,.096,.012,32),0x282a29,0,.141,0,.5);const melt=mesh(furnace,new T.CylinderGeometry(.077,.077,.004,32),0xff8b22,0,.149,0,.25);melt.material.emissive.setHex(0xe84c09);melt.material.emissiveIntensity=.6;for(let i=0;i<7;i++){const a=i*2.4,r=.018+.006*i;mesh(furnace,new T.IcosahedronGeometry(.004+(i%2)*.002,1),0xffbd52,r*Math.cos(a),.153,r*Math.sin(a),.35)}box(furnace,0x30393e,.14,.073,.045,.05,.10,.07,.65);box(furnace,0x79a9a8,.14,.125,.045,.035,.003,.045,.4);
 const casting=object('casting'),sludge=object('sludge'),lab=object('lab');
 rimmed(casting,.32,.2);box(casting,0x30363a,.05,.03,0,.15,.035,.09,.6);const castFill=box(casting,0xe58b39,.05,.051,0,.125,.012,.065,.8);
 const ladle=mesh(casting,new T.CylinderGeometry(.052,.038,.055,32),0x646a68,-.04,.14,0,.7);box(ladle,0x555d60,-.08,.01,0,.12,.014,.014,.7);const pour=mesh(casting,new T.CylinderGeometry(.006,.004,.095,12),0xffbd32,.018,.083,0,.55);
 mesh(ladle,new T.CylinderGeometry(.043,.043,.003,32),0xffb32f,0,.029,0,.55);
 rimmed(sludge,.3,.2);box(sludge,0x4b4035,0,.025,0,.26,.02,.16);for(let i=0;i<55;i++)mesh(sludge,new T.IcosahedronGeometry(.004+(i%3)*.001,0),[0x806b51,0x665849,0xb1986c][i%3],((i%11)-5)*.022,.038,(Math.floor(i/11)-2)*.028,.4);
 box(lab,0x4b5e63,0,.016,0,.32,.02,.16,.6);box(lab,0x75898b,0,.09,0,.29,.012,.08,.6);for(let i=0;i<4;i++){const x=(i-1.5)*.065;const vial=mesh(lab,new T.CylinderGeometry(.014,.014,.105,24,1,true),0xc6d4d1,x,.067,0,.2);vial.material.transparent=true;vial.material.opacity=.35;vial.material.depthWrite=false;const rim=mesh(lab,new T.TorusGeometry(.014,.0015,6,24),0x9aabad,x,.12,0,.65);rim.rotation.x=Math.PI/2;mesh(lab,new T.CylinderGeometry(.011,.011,.035,24),[0x9b724c,0xb8b3a8,0xd6ad4c,0x8c725e][i],x,.032,0,.5)}
 const hot=Array.from({length:10},(_,i)=>{const a=i*2.4,r=.02+.004*i,m=mesh(furnace,new T.IcosahedronGeometry(.003,1),0xffc64b,r*Math.cos(a),.152,r*Math.sin(a),.3);m.material.emissive.setHex(0xff7900);return m});
 const bubbles=[current,cathode].flatMap(g=>Array.from({length:14},(_,i)=>mesh(g,new T.SphereGeometry(.003,8,6),0xa5d9e2,(i%7-3)*.025,.044,(Math.floor(i/7)-.5)*.09,.15)));
 const pipette=new T.Group();lab.add(pipette);mesh(pipette,new T.CylinderGeometry(.003,.002,.09,12),0xd5ecea,0,0,0,.1);mesh(pipette,new T.SphereGeometry(.007,12,8),0x496675,0,.05,0,.2);const drop=mesh(pipette,new T.SphereGeometry(.003,8,6),gold,0,-.05,0,.6);
 for(const x of [-.15,.15])box(lab,0x687d7f,x,.14,.015,.008,.23,.012,.5);box(lab,0x687d7f,0,.255,.015,.31,.009,.012,.5);const carriage=box(lab,0x394f53,-.0975,.255,.015,.024,.016,.02,.4);
 const sparks=Array.from({length:9},(_,i)=>{const a=i*2.4,m=mesh(furnace,new T.IcosahedronGeometry(.002,0),0xffad28,.05*Math.cos(a),.16,.05*Math.sin(a),.2);m.material.emissive.setHex(0xff6200);return m});
const digital=object('scale');digital.position.set(3,1.06,3);box(digital,0x49372a,0,.19,-.13,.9,.8,.01);box(digital,0x6d4930,0,-.012,0,.52,.024,.4);box(digital,0xd8dbd6,0,.04,0,.22,.08,.18,.25);mesh(digital,new T.CylinderGeometry(.072,.075,.012,40),0xc9cfcd,0,.087,-.018,.7);const speck=mesh(digital,new T.SphereGeometry(.004,12,8),gold,0,.096,-.018,.8);
const cv=document.createElement('canvas');cv.width=512;cv.height=128;const cx=cv.getContext('2d'),dt=new T.CanvasTexture(cv);dt.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(.145,.035),new T.MeshBasicMaterial({map:dt}));screen.position.set(0,.04,.092);digital.add(screen);
const loupe=new T.Group();digital.add(loupe);loupe.position.set(0,.21,-.01);mesh(loupe,new T.TorusGeometry(.047,.0035,10,40),0xd6a948,0,0,0,.8);mesh(loupe,new T.SphereGeometry(.02,16,12),gold,0,0,-.006,.8);const handle=box(loupe,0x9b6e30,.057,-.065,0,.012,.1,.012,.5);handle.rotation.z=.65;const lamp=new T.PointLight(0xffdda8,.6,2);lamp.position.set(0,.35,.35);digital.add(lamp);
 return f=>{
const active=f.cut==='trace'?'scale':f.cut;for(const [key,g] of Object.entries(groups))g.visible=key===active;if(!groups[active])return;const u=f.cut==='trace'?f.v*.35:f.cut==='scale'?.35+f.v*.65:f.v;
if(active==='scale'){speck.scale.setScalar(.25+.75*smooth(u,0,.2));loupe.scale.setScalar(.01+.99*smooth(u,.28,.63));cx.fillStyle='#102622';cx.fillRect(0,0,512,128);cx.font='bold 76px monospace';cx.textAlign='center';cx.fillStyle='#8af0ad';cx.fillText((.03*smooth(u,.05,.8)).toFixed(3)+' g',256,91);dt.needsUpdate=true;return {lens:[[3,1.34,3.5],[3,1.12,3],42,.02,.96],points:[[2.87,1,2.88],[3.13,1.26,3.1]]};}
  sparks.forEach((m,i)=>{const p=(u*2+i*.19)%1;m.position.y=.16+.07*p;m.scale.setScalar(.3+.7*(1-p))});
  carriage.position.x=-.0975+.195*smooth(u,.35,.7);sludge.children.slice(6).forEach((m,i)=>{const p=smooth(u,.02+i*.005,.32+i*.005);m.position.y=.038+.025*(1-p)});
  hot.forEach((m,i)=>{const p=(u*3+i*.137)%1;m.scale.setScalar(.55+.6*Math.sin(Math.PI*p));m.position.y=.151+.002*Math.sin(p*6.283)});melt.material.emissiveIntensity=.55+.16*Math.sin(u*18);
  bubbles.forEach((m,i)=>{const p=(u*2.3+i*.17)%1;m.position.y=.04+.09*p;m.scale.setScalar(.35+.65*Math.sin(Math.PI*p))});
  pipette.position.set(-.0975+.195*smooth(u,.35,.7),.19-.035*(Math.sin(Math.PI*smooth(u,.05,.3))+Math.sin(Math.PI*smooth(u,.72,.97))),.015);drop.visible=u>.3&&u<.8;
  ladle.rotation.z=-.65*smooth(u,.12,.5);pour.visible=f.cut==='casting'&&u>.45&&u<.85;const fill=smooth(u,.45,.85);castFill.visible=fill>0;castFill.scale.x=.1+.9*fill;castFill.scale.z=.1+.9*fill;castFill.position.x=.018+.032*fill;
  if(f.cut==='furnace')return {lens:[[.33,1.42,1.22],[.02,1.14,.739],50,-.17,.91],points:[[-.17,1.014,.62],[.21,1.18,.86]]};
  if(f.cut==='lab')return {lens:[[.28,1.36,1.22],[.02,1.08,.739],50,-.17,.91],points:[[-.17,1.014,.62],[.21,1.18,.86]]};
  if(f.cut==='casting')return {lens:[[.15,1.32,1.1],[.02,1.08,.739],45,-.17,.91],points:[[-.12,1.03,.65],[.14,1.18,.84]]};
  if(f.cut==='sludge')return {lens:[[.38,1.31,1.19],[.02,1.06,.739],48,.24,.9],points:[[-.15,1.014,.63],[.19,1.1,.85]]};
  if(['furnace','casting','sludge','lab'].includes(f.cut))return {lens:[[.18,1.62,1.18],[.02,1.08,.739],52,-.17,.91],points:[[-.17,1.014,.62],[.21,1.18,.86]]};

  loaded.forEach((m,i)=>{m.visible=u>i/55;m.position.y=.035+.025*(1-smooth(u,i/55,Math.min(.98,i/55+.12)))});
  moving.forEach((m,i)=>{m.position.z=.13+Math.floor(i/5)*.018-.17*smooth(u,.05,.95);m.visible=m.position.z>.03});
  deposit.scale.y=.08+.92*smooth(u,.08,.85);bar.scale.y=.1+.9*smooth(u,.05,.85);bar.position.y=.036+.011*bar.scale.y;
bars.forEach((m,i)=>{const t=.04+i*.24,s=smooth(u,t,t+.2);m.visible=s>0;m.scale.setScalar(.05+.95*s);m.position.y=.037+.025*(1-s)});
  if(f.cut==='cathode')return {lens:[[-.28,1.36,1.22],[.02,1.08,.739],42,-.17,.91],points:[[-.17,1.014,.62],[.21,1.18,.86]]};
  if(f.cut==='feed')return {lens:[[-.3,1.38,1.22],[.02,1.08,.739],48,.2,.9],points:[[-.17,1.014,.62],[.21,1.18,.86]]};
  if(f.cut==='current')return {lens:[[-.22,1.27,1.08],[.02,1.08,.739],45,.2,.9],points:[[-.13,1.014,.65],[.17,1.16,.83]]};
    if(f.cut==='bullion')return {lens:[[.32,1.32,1.15],[.02,1.06,.739],46,-.22,.87],points:[[-.15,1.014,.63],[.19,1.13,.85]]};
if(f.cut==='results')return {lens:[[.02,1.48,.93],[.02,1.045,.739],42,.08,.94],points:[[-.10,1.035,.66],[.14,1.09,.82]]};
  if(['loadTray','feed','current','cathode','bullion','results'].includes(f.cut))return {lens:[[.18,1.62,1.18],[.02,1.08,.739],52,-.17,.91],points:[[-.17,1.014,.62],[.21,1.18,.86]]};

  stack.forEach((m,i)=>m.position.y=[.0105,.0265,.035,.0392][i]+i*.011*Math.sin(Math.PI*u));
  spots.forEach((m,i)=>{const s=smooth(u,.07+.55*i/spots.length,.33+.55*i/spots.length);m.scale.set(s,.36*s,1.76*s)});
  pieces.forEach((m,i)=>{const t=smooth(u,i*.22,i*.22+.48);m.position.set((i-1)*.142,.027+.055*(1-t),0);m.rotation.y=(1-t)*.63});
  chips.forEach((m,i)=>{const s=smooth(u,.64*i/chips.length,.25+.64*i/chips.length);m.visible=s>0;m.position.y=.029+.067*(1-s);m.scale.setScalar(.3+.7*s)});
  const size={section:.088,patina:.148,intake:.262,refine:.25}[f.cut];
  const eye=f.cut==='section'?[.136,1.135,.988]:[.02+size*.45,1.04+size*3.25,.739+size*1.97];
  return {lens:[eye,[.02,1.04,.739],52,-.17,.91],points:[[.02-size,1.014,.739],[.02+size,1.107,.739]]}
 }
}
