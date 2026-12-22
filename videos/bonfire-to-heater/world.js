// One courtyard, one room, one table and the machine. Shots only switch state and move the camera.
import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V,random,fire,smoke,flow,contact} from './effects.js';
import {makePerson} from './person.js';
import {std,add,wire,steel,chrome,dark,brass,copper,ceramic,black,red,cream,makeHeater,makeCutoff,hotMaterial} from './heater.js';
const {sin,cos,PI}=Math;
export async function makeWorld(renderer){
 const scene=new T.Scene(),L=new T.TextureLoader();
 const hdr=await new HDRLoader().loadAsync('/assets/sunset.hdr');hdr.mapping=T.EquirectangularReflectionMapping;const env=new T.PMREMGenerator(renderer).fromEquirectangular(hdr).texture;
 const surf={};
 await Promise.all([['plaster','blue_plaster_weathered',.55],['clay','clay_plaster',.5],['brick','brick_wall_001',.55],['cobble','cobblestone_floor_03',.42],['wood','oak_wood_planks',1.1]].map(async([k,n,s])=>{
  const [map,normalMap,arm]=await Promise.all(['Diffuse','nor_gl','arm'].map(x=>L.loadAsync(`/assets/${n}${x}.jpg`)));map.colorSpace=T.SRGBColorSpace;
  for(const t of [map,normalMap,arm]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2}
  surf[k]=(color=0xffffff,more={})=>new T.MeshStandardMaterial({map,normalMap,roughnessMap:arm,aoMap:arm,aoMapIntensity:.7,color,userData:{s},...more})}));
 // Boxes use world-size UVs, so texture density stays constant.
 function box(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,round=0){const geo=round?new RoundedBoxGeometry(w,h,d,3,round):new T.BoxGeometry(w,h,d),s=m.userData.s;
  if(s){const {position:p,normal:n,uv}=geo.attributes;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i))>.6,Y=Math.abs(n.getY(i))>.6;uv.setXY(i,((X?p.getZ(i):p.getX(i))+x)*s,((Y?p.getZ(i):p.getY(i))+(Y?z:y))*s)}}
  return add(g,geo,m,x,y,z,rx,ry,rz)}
 const G=()=>{const g=new T.Group();scene.add(g);return g};
 const rnd=random(88);

 // ---------- Courtyard, cold and foggy ----------
 const yard=G();box(yard,surf.cobble(0x9fa9b4),0,-.05,0,16,.1,16);
 box(yard,surf.brick(0xa98f80),0,1.35,-3,9,2.7,.3);box(yard,surf.wood(0x6a4a34),0,2.78,-2.85,9.2,.14,.8);
 const winGlow=new T.MeshBasicMaterial({color:new T.Color(1,.47,.13)});
 function windowFrame(g,x,y,z,pane){box(g,surf.wood(0x694027),x,y,z,1.02,1.12,.09);add(g,new T.PlaneGeometry(.86,.96),pane,x,y,z+.05);for(const a of [-.145,.145])box(g,surf.wood(0x7c4d2e),x+a,y,z+.065,.035,.97,.03);for(const b of [-.17,.17])box(g,surf.wood(0x7c4d2e),x,y+b,z+.065,.88,.03,.03);box(g,surf.wood(0x7c4d2e),x,y-.6,z+.09,1.2,.07,.2)}
 windowFrame(yard,-1.35,1.45,-2.86,winGlow);box(yard,surf.wood(0x376a68),1.35,1.02,-2.82,.95,2.05,.08);for(let i=-3;i<=3;i++)box(yard,surf.wood(0x2c5857),1.35+i*.13,1.02,-2.77,.018,1.95,.02);add(yard,new T.SphereGeometry(.035,16,12),brass,1.03,1,-2.74);
 // Bare winter tree.
 {const bark=std(0x3b322d,.95),grow=(a,d,l,r,n)=>{const b=a.clone().addScaledVector(d,l),m=a.clone().lerp(b,.5).add(V((rnd()-.5)*l*.16,0,(rnd()-.5)*l*.16));add(yard,new T.TubeGeometry(new T.CatmullRomCurve3([a,m,b]),6,r,7),bark);if(n)for(let i=0;i<3;i++)grow(b,d.clone().add(V(rnd()*1.3-.65,rnd()*.5-.05,rnd()*1.3-.65)).normalize(),l*(.62+.18*rnd()),r*.58,n-1)};grow(V(-3,0,-1.9),V(.08,1,0).normalize(),1.35,.13,4)}
 // Stars, moon and ground frost.
 {const p=[];for(let i=0;i<420;i++){const a=rnd()*PI-PI,h=.12+rnd()*1.2;p.push(55*cos(a)*cos(h),55*sin(h),55*sin(a)*cos(h))}const s=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)),new T.PointsMaterial({color:0xcfe0ff,size:1.7,sizeAttenuation:false,fog:false,transparent:true,opacity:.75}));scene.add(s);yard.userData.stars=s;
  const moon=new T.Mesh(new T.CircleGeometry(1.5,48),new T.MeshBasicMaterial({color:new T.Color(1.5,1.65,1.9),fog:false}));moon.position.set(8,24,-44);moon.lookAt(0,1,4);scene.add(moon);yard.userData.moon=moon}
 for(let i=0;i<70;i++){const a=rnd()*6.28,r=1+rnd()*3.6,q=add(yard,new T.CircleGeometry(.03+.07*rnd(),9),new T.MeshStandardMaterial({color:0xe6f1ff,roughness:.9,transparent:true,opacity:.12}),r*cos(a),.004+.002*rnd(),r*sin(a),-PI/2);q.scale.x=1.6;q.castShadow=false}
 const mist=smoke(14,(u,a,b)=>V(-4+8*u,.35+.35*a,-2.1+1.1*b),{size:2.1,grow:.5,color:0x9db4cf,opacity:.12,speed:.03,seed:12,fade:.3});yard.add(mist);

 // ---------- Room, an open-front cutaway ----------
 const room=G(),W=4.3,H=2.65,B=-1.7;
 box(room,surf.clay(0x9a8a78),0,-.06,.25,W,.12,3.9);box(room,surf.plaster(0xd9d6c4),0,H/2,B-.1,W+.4,H,.2);
 box(room,surf.plaster(0x7fb0a8),0,.52,B+.012,W,1.04,.03);box(room,surf.wood(0x6b4127),0,1.06,B+.03,W,.05,.05);
 const sides=G();for(const s of [-1,1]){box(sides,surf.plaster(0xd2cdb9),s*(W/2+.1),H/2,.25,.2,H,3.9);box(sides,surf.plaster(0x7fb0a8),s*(W/2-.008),.52,.25,.03,1.04,3.9)}
 const roof=G();box(roof,surf.brick(0xb39483),0,H+.12,.25,W+.55,.24,4.1);box(roof,surf.clay(0xb9a58e),0,H+.255,.25,W+.6,.04,4.2);for(let i=-3;i<=3;i++)box(room,surf.wood(0x5d3c26),i*.64,H-.07,-.55,.1,.13,2.3);
 const night=document.createElement('canvas');night.width=night.height=256;const frostMap=(clear)=>{const c=night.getContext('2d'),r=random(77);const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0d1a30');g.addColorStop(1,'#2a4260');c.fillStyle=g;c.fillRect(0,0,256,256);for(let i=0;i<3200;i++){const x=r()*256,y=r()*256,e=Math.min(x,y,256-x,256-y)/128;if(r()<Math.max(0,1-e*2.2)){c.fillStyle='rgba(222,238,255,'+(.03+.09*r())*(1-clear)+')';c.beginPath();c.arc(x,y,1+5*r(),0,7);c.fill()}}t.needsUpdate=true};
 const t=new T.CanvasTexture(night);t.colorSpace=T.SRGBColorSpace;const pane=new T.MeshBasicMaterial({map:t});frostMap(0);windowFrame(room,-1.22,1.62,B+.06,pane);
 // Lived-in details.
 box(room,surf.wood(0x74482b),1.2,1.83,B+.17,1.15,.04,.28);for(let i=0;i<4;i++){const x=.8+i*.27,h=.15+.03*(i%2);add(room,new T.CylinderGeometry(.075,.075,h,30),steel,x,1.85+h/2,B+.17);add(room,new T.CylinderGeometry(.079,.079,.02,30),steel,x,1.86+h,B+.17);add(room,new T.SphereGeometry(.012,12,8),steel,x,1.878+h,B+.17)}
 {const c=document.createElement('canvas');c.width=256;c.height=360;const x=c.getContext('2d');x.fillStyle='#f3ead3';x.fillRect(0,0,256,360);x.fillStyle='#a92d1c';x.fillRect(0,0,256,120);const logo=new Image();logo.src='/assets/logo.jpg';await logo.decode();x.drawImage(logo,0,-22,256,169);x.textAlign='center';x.fillStyle='#403129';x.font='bold 22px Poppins';x.fillText('JANUARY',128,152);x.font='16px Poppins';for(let i=0;i<31;i++)x.fillText(i+1,32+(i%7)*32,184+Math.floor(i/7)*34);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;room.userData.calendar=add(room,new T.PlaneGeometry(.34,.48),std(0xffffff,.8,0,{map:m}),.1,1.75,B+.02)}
 // Bed with quilt.
 const bed=G();bed.position.set(-1.6,0,-.45);for(const x of [-.4,.4])for(const z of [-.85,.85])add(bed,new T.CylinderGeometry(.035,.045,.46,16),surf.wood(0x71401f),x,.23,z);for(const x of [-.4,.4])box(bed,surf.wood(0x7c4a28),x,.4,0,.06,.07,1.75);for(const z of [-.85,.85])box(bed,surf.wood(0x7c4a28),0,.4,z,.8,.07,.06);
 box(bed,std(0xd9cdb4,.95),0,.47,0,.8,.1,1.68,0,0,0,.045);{const geo=new T.PlaneGeometry(.95,1.15,46,46),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.09+.014*sin(x*21)*sin(y*19)-Math.max(0,Math.abs(x)-.4)*2.4)}geo.computeVertexNormals();const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#8d2b30';x.fillRect(0,0,256,256);for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=(i+j)%2?'#d99b36':'#33605f';x.beginPath();x.arc(i*16+8,j*16+8,3.2,0,7);x.fill()}const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;add(bed,geo,std(0xffffff,.96,0,{map:m,side:T.DoubleSide}),0,.47,.28,-PI/2)}
 box(bed,std(0xe9e2d2,.95),0,.56,-.62,.58,.12,.32,.12,0,0,.05);bed.add(contact(1.3,2.2,.7));
 // Switchboard.
 const board=G();board.position.set(1.05,1.28,B+.04);box(board,surf.wood(0x4f321f),0,0,0,.36,.24,.035);box(board,cream,-.09,0,.024,.13,.18,.014,0,0,0,.006);box(board,cream,.085,0,.024,.15,.18,.014,0,0,0,.006);const rocker=box(board,black,-.09,.02,.035,.045,.075,.014,-.14);
 for(const [x,y,r] of [[.085,.045,.011],[.055,-.015,.008],[.115,-.015,.008]])add(board,new T.CylinderGeometry(r,r,.004,18),black,x,y,.032,PI/2);
 const plug=new T.Group();board.add(plug);box(plug,black,.085,.01,.085,.085,.1,.05,0,0,0,.012);for(const [x,y,r] of [[.085,.045,.008],[.055,-.015,.006],[.115,-.015,.006]])add(plug,new T.CylinderGeometry(r,r,.04,14),brass,x,y,.045,PI/2);wire(plug,[[.085,-.035,.1],[.085,-.12,.15],[.05,-.32,.16],[.1,-.62,.12],[.06,-1.0,.1]],.007,black);
 // Bulb.
 const bulb=G();wire(bulb,[[.15,H,-.2],[.15,2.2,-.2]],.005,black);add(bulb,new T.CylinderGeometry(.02,.026,.06,18),brass,.15,2.18,-.2);bulb.userData.glass=add(bulb,new T.SphereGeometry(.05,24,18),new T.MeshBasicMaterial({color:new T.Color(2.6,1.75,.85)}),.15,2.11,-.2);

 // ---------- Seats and table ----------
 const stool=G();{const cane=std(0xb98848,.85);add(stool,new T.CylinderGeometry(.2,.2,.05,36),std(0xa53a26,.95),0,.41,0);for(const y of [.03,.38])add(stool,new T.TorusGeometry(.19,.018,10,44),cane,0,y,0,PI/2);for(let i=0;i<22;i++){const a=i*2*PI/22,b=a+.62;for(const [p,q] of [[a,b],[b,a]])wire(stool,[[.19*cos(p),.03,.19*sin(p)],[.13*cos((p+q)/2),.205,.13*sin((p+q)/2)],[.19*cos(q),.38,.19*sin(q)]],.0065,cane)}stool.add(contact(.75,.75,.7))}
 const table=G();box(table,surf.wood(0xb59a78),0,.75,0,1.5,.05,.68);for(const x of [-.68,.68])for(const z of [-.27,.27])box(table,surf.wood(0x7b4c2c),x,.37,z,.06,.74,.06);box(table,surf.wood(0x7b4c2c),0,.68,.29,1.36,.08,.03);
 {const T0=new T.Group();table.add(T0);T0.position.set(-.5,.775,.1);add(T0,new T.CylinderGeometry(.012,.015,.12,20),std(0xc62c1d,.4),0,.015,0,0,0,PI/2);add(T0,new T.CylinderGeometry(.0035,.0035,.13,12),steel,.12,.012,0,0,0,PI/2);wire(T0,[[-.06,.008,.13],[.03,.01,.12],[.1,.012,.15]],.007,dark);wire(T0,[[-.06,.008,.17],[.03,.01,.16],[.1,.012,.13]],.007,dark);const spool=add(T0,new T.CylinderGeometry(.036,.036,.05,28),copper,.02,.026,-.17);for(const y of [0,.052])add(T0,new T.CylinderGeometry(.05,.05,.006,28),ceramic,.02,y,-.17)}
 table.add(contact(2,1.2,.75));

 // ---------- Fire stages ----------
 const hearth=G(),logs=new T.Group();hearth.add(logs);const char=surf.wood(0x3a2a22,{emissive:0xff3a08,emissiveIntensity:0});
 for(let i=0;i<8;i++){const a=i*PI/4+.2,o=add(logs,new T.CylinderGeometry(.034+.012*rnd(),.045,.62,12),char,.15*cos(a),.17,.15*sin(a));o.quaternion.setFromUnitVectors(V(0,1,0),V(-.62*cos(a),.62,-.62*sin(a)).normalize())}
 for(let i=0;i<5;i++)add(logs,new T.CylinderGeometry(.04,.045,.6,12),char,0,.05+.02*(i%2),(i-2)*.1,PI/2,0,i*.7+PI/2);
 const coals=[];for(let i=0;i<60;i++){const a=rnd()*6.28,r=.24*Math.sqrt(rnd()),m=std(0x241a17,.95,0,{emissive:0xff3305});add(logs,new T.IcosahedronGeometry(.018+.022*rnd(),0),m,r*cos(a),.022,r*sin(a),rnd()*6,rnd()*6);coals.push([m,rnd()])}
 const stones=new T.Group();hearth.add(stones);for(let i=0;i<12;i++){const a=i*PI/6,geo=new T.IcosahedronGeometry(.085+.02*rnd(),3),p=geo.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=1+.1*sin(x*50+i)+.08*sin(y*44+z*37);p.setXYZ(j,x*k,y*k*.72,z*k)}geo.computeVertexNormals();add(stones,geo,surf.clay(0x8b8a86),.44*cos(a),.045,.44*sin(a),0,rnd()*6)}
 hearth.add(contact(1.3,1.3,.85));
 const flame=fire(.72,.95,6);hearth.add(flame);
 // Oil drum: real holes are cut in alpha so the fire shows through.
 const drum=G();{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),r=random(17);x.fillStyle='#6d5144';x.fillRect(0,0,1024,512);for(let i=0;i<3200;i++){x.fillStyle=['#8b4a2744','#3d2d2866','#a45c2f33','#5a6a7033'][i%4];x.beginPath();x.ellipse(r()*1024,r()*512,2+r()*22,2+r()*9,r()*3,0,7);x.fill()}x.fillStyle='#31586444';x.fillRect(0,150,1024,190);
  const a=document.createElement('canvas');a.width=1024;a.height=512;const y=a.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,1024,512);y.fillStyle='#000';for(let row=0;row<3;row++)for(let i=0;i<20;i++){y.beginPath();y.arc((i+.5*(row%2)+.25)*51.2,300+row*62,10,0,7);y.fill()}
  const map=new T.CanvasTexture(c),alphaMap=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;const skin=std(0xffffff,.72,.45,{map,alphaMap,alphaTest:.5,side:T.DoubleSide,emissive:0xff2a04,emissiveMap:null,emissiveIntensity:0});drum.userData.skin=skin;
  const e=document.createElement('canvas');e.width=4;e.height=128;const z=e.getContext('2d'),g=z.createLinearGradient(0,0,0,128);g.addColorStop(0,'#000');g.addColorStop(.35,'#200');g.addColorStop(.75,'#c30');g.addColorStop(1,'#410');z.fillStyle=g;z.fillRect(0,0,4,128);skin.emissiveMap=new T.CanvasTexture(e);
  add(drum,new T.CylinderGeometry(.285,.285,.78,72,1,true),skin,0,.45,0);const rust=std(0x5a4034,.7,.5);for(const y of [.06,.32,.58,.84])add(drum,new T.TorusGeometry(.287,y===.84||y===.06?.014:.009,10,72),rust,0,y,0,PI/2);add(drum,new T.CylinderGeometry(.28,.28,.02,48),rust,0,.07,0);for(let i=0;i<3;i++)add(drum,new T.BoxGeometry(.05,.08,.05),rust,.22*cos(i*2.09+.5),.03,.22*sin(i*2.09+.5));drum.add(contact(.95,.95,.85))}
 const chimney=G();const tin=std(0x8a8d8d,.36,.85);add(chimney,new T.CylinderGeometry(.3,.3,.03,60),std(0x4a3c35,.6,.6),0,.86,0);add(chimney,new T.CylinderGeometry(.085,.2,.16,40),tin,0,.94,0);add(chimney,new T.CylinderGeometry(.08,.08,2.35,40),tin,0,2.15,0);for(const y of [1.25,1.85,2.45])add(chimney,new T.TorusGeometry(.083,.009,10,44),tin,0,y,0,PI/2);
 const cowl=new T.Group();chimney.add(cowl);cowl.position.y=3.33;add(cowl,new T.ConeGeometry(.19,.12,40),tin,0,.16,0);for(let i=0;i<3;i++)add(cowl,new T.CylinderGeometry(.006,.006,.14,8),tin,.075*cos(i*2.09),.06,.075*sin(i*2.09));add(chimney,new T.TorusGeometry(.13,.035,12,40),surf.clay(0x91867b),0,H+.28,0,PI/2);
 const woodpile=G();const bark=surf.wood(0x7a5233),stack=n=>{woodpile.clear();for(let i=0;i<n;i++){const row=Math.floor(i/4);add(woodpile,new T.CylinderGeometry(.05,.053,.5,14),bark,.115*(i%4)+.055*(row%2),.055+.1*row,.02*sin(i*7),PI/2)}woodpile.add(contact(.9,.8,.6))};
 // Smoke columns.
 const smokes={wisp:smoke(20,(u,a,b)=>V(.25*u*u+.05*a*u,.12+1.6*u,.05*b*u),{size:.24,grow:2.3,opacity:.12}),
  rise:smoke(18,(u,a,b)=>V(.18*a*u+.2*u,.9+1.6*u,.16*b*u),{size:.36,grow:1.8,opacity:.15,seed:8}),
  room:smoke(60,(u,a,b)=>u<.35?V(.2*a*u*3,.85+1.35*u/.35,.2*b*u*3):V(1.9*a*(u-.2),2.15-.95*(u-.35)*Math.abs(b),1.1*b*(u-.1)),{size:.75,grow:1.25,opacity:.46,color:0xa39b94,seed:5,speed:.07}),
  out:smoke(34,(u,a,b)=>V(.95*u*u+.1*a*u,3.45+1.7*u,.1*b*u),{size:.24,grow:3.6,opacity:.5,color:0xb7bcc6,seed:6}),
  gas:smoke(46,(u,a,b)=>V(2*a,.15+1.6*Math.abs(((u*1.0+b)%1)),1.2*b),{size:.95,grow:.35,opacity:.28,color:0x9db83e,seed:9,speed:.05,fade:.3}),
  steam:smoke(44,(u,a,b)=>V(.02*a+.07*a*u,.965+.34*u,.02*b),{size:.07,grow:2.8,opacity:.3,seed:23,color:0xf2f6ff,speed:1.1}),
  melt:smoke(34,(u,a,b)=>V(.35+.09*a+.06*a*u,1.36+.7*u,-.02+.05*b),{size:.16,grow:2.6,opacity:.3,seed:13,color:0x77716c})};smokes.breath=smoke(12,(u,a,b)=>V(.03*a*u,.05*u+.02*b*u,.34*u),{size:.04,grow:3.6,opacity:.15,color:0xdfeaff,seed:21,speed:.55});for(const s of Object.values(smokes))scene.add(s);
 const sparks=new T.Group();scene.add(sparks);for(let i=0;i<16;i++)add(sparks,new T.SphereGeometry(.0035,6,5),new T.MeshBasicMaterial({color:new T.Color(4,3,1.4)})).castShadow=false;
 // Falling snow-like frost motes.
 const motes=[];{const g=new T.Group();yard.add(g);for(let i=0;i<130;i++){const q=new T.Mesh(new T.SphereGeometry(.0055+.006*rnd(),6,5),new T.MeshBasicMaterial({color:0xcfe2ff}));g.add(q);motes.push([q,rnd()*6-3,rnd(),rnd()*2.9-2.3])}}
 const gust=new T.Group();{const wisps=flow([[-1.8,.48,.26],[-.7,.56,.18],[0,.46,.08],[.85,.66,.02],[1.9,.54,-.12],[-1.7,.92,.14],[-.6,.82,.04],[.15,1.02,-.06],[1.0,.88,-.12],[1.95,.98,-.22]].reduce((a,p,i)=>(i%5?a[a.length-1].push(p):a.push([p]),a),[]),{color:0xcfe7ff,radius:.0045,opacity:.32});gust.add(wisps);
  const specks=[];for(let i=0;i<55;i++){const m=new T.Mesh(new T.BoxGeometry(.055+.04*rnd(),.004,.004),new T.MeshBasicMaterial({color:0xdceeff,transparent:true,opacity:.45,depthWrite:false}));gust.add(m);specks.push([m,rnd()*3.6-1.8,.22+rnd()*1.25,rnd()*.8-.35,.9+rnd()*.8])}
  gust.update=(t,k=1)=>{wisps.update(t,k);specks.forEach(([m,x,y,z,sp])=>{const u=((x+t*sp*2.2+1.8)%3.6)-1.8;m.position.set(u,y+.05*sin(t*5+x),z);m.material.opacity=k*.45*(1-Math.abs(u)/1.9)})}}scene.add(gust);
 const gustRound=flow([[.38,1],[.62,1],[.78,-1],[.5,-1]].map(([y,k])=>[[-1.9,y,.12*k],[-.95,y+.03,.2*k],[-.42,y,.36*k],[0,y,.5*k],[.42,y,.4*k],[.95,y+.05,.22*k],[1.9,y,.1*k]]),{color:0xb9dcff,radius:.005,opacity:.38});scene.add(gustRound);

 // ---------- Electrical stages ----------
 const heater=makeHeater();scene.add(heater);
 const cutoff=makeCutoff();scene.add(cutoff);const cutWire=new T.Group();cutoff.add(cutWire);wire(cutWire,[[-.16,.062,.035],[-.24,.075,.05],[-.34,.02,.07],[-.6,.01,.05]],.009,red);wire(cutWire,[[.15,.062,.035],[.24,.075,.05],[.34,.02,.07],[.6,.01,.05]],.009,red);
 const spark=new T.Group();cutoff.add(spark);
 const heatRays=flow([-.12,-.04,.04,.12].flatMap(x=>[-.07,.07].map(y=>[[x,1.075+y,.06],[x*1.5,1.08+y*1.3,.4],[x*2.2,1.08+y*1.9,.95]])),{color:0xff7a22,radius:.009});scene.add(heatRays);
 const roomAir=flow([0,1,2,3].flatMap(i=>[[[.62,.35+.05*i,.2],[.2-.2*i,.55+.2*i,.75],[-1.1,1.0+.22*i,.5-.2*i],[-1.5,1.75+.1*i,-.7],[-.2,2.1-.12*i,-1.1],[1.3,1.75-.2*i,-.9],[1.6,.8-.1*i,-.2]]]),{color:0xff8a35,radius:.014,opacity:.75});scene.add(roomAir);
 const drumHeat=flow(Array.from({length:12},(_,i)=>{const a=i*PI/6;return[[.33*cos(a),.42,.33*sin(a)],[.62*cos(a),.5,.62*sin(a)],[1*cos(a),.66,1*sin(a)]]}),{color:0xff7a28,radius:.013});scene.add(drumHeat);
 const person=await makePerson();scene.add(person);
 // Burning stick he lights the bonfire with, held in the right hand.
 const torch=G();add(torch,new T.CylinderGeometry(.011,.014,.44,10),surf.wood(0x7a5233),0,.12,0);const torchFire=fire(.15,.24,4);torch.add(torchFire);
 // The finished heater, drawn as a glowing outline around the first fire.
 const plan=G(),planLines=[];{const m=new T.MeshBasicMaterial({color:new T.Color(.12,.62,.85),transparent:true,depthTest:false}),line=(pts,closed=false,r=.0036)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'catmullrom',.12),o=new T.Mesh(new T.TubeGeometry(c,pts.length*8,r,6,closed),m);o.renderOrder=9;plan.add(o);planLines.push(o)};
  const rect=(w,h,z,r=.04)=>[[-w+r,-h],[w-r,-h],[w,-h+r],[w,h-r],[w-r,h],[-w+r,h],[-w,h-r],[-w,-h+r]].map(([x,y])=>[x,.3+y,z]);
  line(rect(.25,.23,.09),true);line(rect(.21,.185,.09),true);line(rect(.25,.23,-.11),true);for(const x of [-.245,.245])for(const y of [.08,.52])line([[x,y,.09],[x,y,-.11]]);
  for(let i=-4;i<=4;i++)line([[i*.045,.12,.1],[i*.045,.48,.1]],false,.002);for(const y of [.225,.375])line([[-.19,y,.03],[.19,y,.03]],false,.007);for(const s of [-1,1])line([[s*.14,.07,.05],[s*.14,.01,.05],[s*.2,.01,.05]]);plan.userData.m=m}
 // Dust and grit thrown out when a part lands.
 const dust=G(),grit=[];for(let i=0;i<34;i++){const q=smoke(1,()=>V(),{size:.2,grow:0,opacity:1,color:0xb9a892,seed:i*7+3}).children[0];dust.add(q);grit.push([q,i*2.4+rnd()*.5,.55+.75*rnd(),rnd()])}
 const chips=[];for(let i=0;i<30;i++){const q=add(dust,new T.SphereGeometry(.005,5,4),new T.MeshBasicMaterial({color:new T.Color(4,1.7,.4)}));q.castShadow=false;chips.push([q,i*2.1,.5+rnd(),rnd()])}
 const shockRing=new T.Mesh(new T.RingGeometry(.62,.95,40),new T.MeshBasicMaterial({color:0xf2d3a8,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));shockRing.rotation.x=-PI/2;shockRing.position.y=.018;shockRing.renderOrder=4;dust.add(shockRing);
 const lick=fire(.2,.3,4);scene.add(lick);
 // One drop of water that hits the hot wire.
 const bead=G();{const p=Array.from({length:25},(_,i)=>{const a=i/24*PI;return new T.Vector2(Math.max(0,.0105*sin(a)*sin(a/2)**1.3),.004+.017*cos(a))});add(bead,new T.LatheGeometry(p,24),std(0x3f9fe0,.06,.35,{emissive:0x1b5f9a,emissiveIntensity:.5}))}

 // ---------- Lights ----------
 const hemi=new T.HemisphereLight(0x9db9e6,0x3a2a22,.5);scene.add(hemi);
 const moonLight=new T.DirectionalLight(0x8fb4ff,1);moonLight.position.set(3.5,6,-2.5);const key=new T.DirectionalLight(0xffe2bd,1);key.position.set(-2.4,4.2,4);
 for(const l of [moonLight,key]){l.castShadow=true;l.shadow.mapSize.setScalar(2048);Object.assign(l.shadow.camera,{left:-3.4,right:3.4,top:3.6,bottom:-3,near:.2,far:16});l.shadow.normalBias=.012;l.shadow.bias=-.0002;scene.add(l,l.target)}
 const fireLight=new T.PointLight(0xff9448,0,9,1.6);fireLight.castShadow=true;fireLight.shadow.mapSize.setScalar(1024);fireLight.shadow.normalBias=.02;scene.add(fireLight);
 const coilLight=new T.PointLight(0xff4f1e,0,3.2,1.8);scene.add(coilLight);const lampLight=new T.PointLight(0xffc27a,0,7,1.5);lampLight.position.set(.15,2.05,-.15);scene.add(lampLight);

 const all={yard,room,sides,roof,bed,board,bulb,stool,table,hearth,drum,chimney,woodpile,heater,cutoff,torch,plan,dust,bead,gust,gustRound,heatRays,roomAir,drumHeat,person,...Object.fromEntries(Object.entries(smokes).map(([k,s])=>['smoke_'+k,s]))};
 // Reflections only on metal and glaze. Matte surfaces get the same light from the hemisphere, at half the render cost.
 const shiny=new Set(),AMBIENT=1.8;scene.traverse(o=>{const m=o.material;if(m?.isMeshStandardMaterial&&(m.metalness>.3||m.roughness<.4)&&!m.userData.s){m.envMap=env;shiny.add(m)}});
 const lights=[moonLight,key,fireLight,coilLight,lampLight];
 function apply(s,time=0){
  for(const g of Object.values(all))g.visible=false;const on=new Set(s.show.split(' '));if(s.heater)on.add('heater');
  for(const k of on){if(!all[k])throw Error('Unknown group '+k);all[k].visible=true}
  const out=on.has('yard');yard.userData.stars.visible=yard.userData.moon.visible=out||on.has('roof');
  scene.background=new T.Color(s.bg??(out||on.has('roof')?0x0d1930:0x0b1019));scene.fog=out?new T.FogExp2(0x1a2a44,.05):null;
  const l={env:.2,hemi:.55,moon:1.1,key:0,lamp:0,fire:0,coil:0,...s.light};for(const m of shiny)m.envMapIntensity=l.env;hemi.intensity=l.hemi+l.env*AMBIENT;moonLight.intensity=l.moon;moonLight.position.x=s.moonX??3.5;bulb.userData.glass.material.color.setRGB(2.6,1.75,.85).multiplyScalar(s.bulbOff?1-.93*s.bulbOff:1);key.intensity=l.key;lampLight.intensity=l.lamp;
  const flick=1+.08*sin(time*17)+.05*sin(time*31);fireLight.intensity=l.fire*flick;fireLight.position.set(...(s.firePos??[0,.62,.02]));fireLight.castShadow=s.fireShadow!==false;coilLight.intensity=l.coil*.13;
  const f=s.fire??0;flame.visible=f>0;const dk=on.has('drum')?s.drumK??1:0,to=(a,b)=>a+(b-a)*dk;flame.position.set(0,to(.06,.42),0);flame.scale.set(to(1,.62),to(1,.78)*(s.flameHeight??1),to(1,.62));flame.update(time,f*.5,s.lean??0,!on.has('chimney')||s.chimneyY>.6);
  stones.visible=dk<1;stones.scale.setScalar(Math.max(.01,1-dk));logs.position.y=to(0,.1);logs.scale.setScalar(to(1,.62));hearth.children.forEach(o=>{if(o.geometry?.type==='PlaneGeometry'&&o.material.map)o.visible=!on.has('drum')});
  coals.forEach(([m,a])=>m.emissiveIntensity=(s.coals??f)*(1.2+2.4*a)*(1+.2*sin(time*5+a*30)));char.emissiveIntensity=.12*(s.coals??f);drum.position.y=s.drumY??0;chimney.position.y=s.chimneyY??0;drum.userData.skin.emissiveIntensity=(s.drumHeat??0)*.55;
  if(on.has('woodpile')){stack(s.wood??9);woodpile.position.set(...(s.woodAt??[.75,0,-.35]))}
  for(const [n,x] of Object.entries(smokes))if(x.visible&&n!=='breath')x.update(time,typeof s.smoke==='object'?s.smoke['smoke_'+n]:s.smoke??1);mist.update(time);motes.forEach(([q,x,o,z])=>{const u=(o+time*.05)%1;q.position.set(x+.2*sin(u*9+x)+(s.lean?u*1.5:0),2.8*(1-u),z)});
  for(const [n,g] of Object.entries({gust,gustRound,heatRays,roomAir,drumHeat}))if(g.visible)g.update(time,typeof s.flow==='object'?s.flow[n]:s.flow??1);
 {const k=s.planK??0;plan.visible=k>.01;plan.position.set(0,.03,.02);plan.scale.setScalar(s.planScale??1.9);plan.userData.m.opacity=s.planFade??1;planLines.forEach((o,i)=>{const n=o.geometry.index.count,q=Math.min(1,Math.max(0,k*1.7-.7*i/planLines.length));o.geometry.setDrawRange(0,Math.floor(n*q/6)*6)})}
  {const h=s.hit,k=h?.k??0;dust.visible=k>0&&k<1;if(dust.visible){const R=h.r??.5,e=1-(1-k)**2.6;dust.position.set(...h.at);shockRing.scale.setScalar(R*(.5+1.45*e));shockRing.material.opacity=.62*(1-k)**1.4*(h.dust??1);grit.forEach(([q,a,v,b])=>{const r=R*(.45+e*v);q.position.set(r*cos(a),.05+.22*R*e*b,r*sin(a));q.scale.setScalar(R*(.45+1.2*e));q.material.opacity=.6*(1-k)**1.5*(h.dust??1)});chips.forEach(([q,a,v,b])=>{const r=R*(.4+1.7*k*v);q.position.set(r*cos(a),.03+R*(2.6*k*b-2.6*k*k),r*sin(a));q.visible=q.position.y>0&&k<.8})}}
  lick.visible=s.lick>0;if(s.lick>0){lick.position.set(.38,1.29,.1);lick.scale.setScalar(s.lick);lick.update(time,.5,0,false)}
  bead.visible=!!s.bead;if(s.bead)bead.position.set(...s.bead);
  bed.position.x=s.bedX??-1.6;stool.position.set(...(s.stoolAt??[0,0,-1]));table.position.set(...(s.tableAt??[0,0,0]));
  plug.position.z=s.plugOut??0;frostMap(s.warm??0);rocker.rotation.x=s.power?.14:-.14;
  const h=s.heater??{};heater.position.set(...(h.at??[0,.775,0]));heater.rotation.set(h.pitch??0,h.yaw??0,h.roll??0);heater.scale.setScalar(h.scale??1);heater.set(h.parts??'',{...h,heat:h.heat??0,spin:h.spin??time*24,tip:h.tip??0,bend:h.bend??0});
  coilLight.position.set(0,h.parts?.includes('coil')?.2:.3,.34).multiplyScalar(h.scale??1).applyEuler(heater.rotation).add(heater.position);
  cutoff.position.set(...(s.cutAt??[0,.775,0]));cutoff.scale.setScalar(s.cutScale??1.5);cutoff.bend(s.bend??0);
  if(on.has('person')){person.pose(s.person,time);if(s.breath){const b=smokes.breath,h=person.head();b.visible=true;b.rotation.y=s.person.yaw??0;b.position.copy(h).add(V(0,-.01,.14).applyAxisAngle(V(0,1,0),b.rotation.y));b.update(time,s.breath*Math.max(0,sin(time*2.6)))}}
  torch.visible=!!s.torch;if(s.torch){torch.position.copy(person.hand('Right'));torch.quaternion.setFromUnitVectors(V(0,1,0),V(...s.torch.dir).normalize());torchFire.position.set(0,.31,0);torchFire.quaternion.copy(torch.quaternion).invert();torchFire.visible=s.torch.lit>0;torchFire.scale.setScalar(Math.max(.01,s.torch.lit));torchFire.update(time,.75*s.torch.lit,0,false)}
  sparks.visible=!!s.spark;if(s.spark){const q=V(...(s.sparkAt??[.05,.965,.01]));sparks.children.forEach((o,i)=>{const r=.015+.085*((time*7+i*.37)%1);o.position.copy(q).add(V(r*cos(i*2.4),r*Math.abs(sin(i*1.7)),r*sin(i*2.4)))})}
  room.userData.calendar.visible=s.card==null;
  for(const q of lights)q.visible=q.intensity>.001;
  cutoff.userData.heat(s.stripHeat??0);
 }
 return {scene,apply,all,person}
}