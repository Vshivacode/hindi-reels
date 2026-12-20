import * as T from 'three';

const {sin,cos,PI,max,min,abs}=Math;

export function labelTex(text,sub,bg='#1c2c3a',fg='#fff4d6',border='#e8b84b',w=512,h=160){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle=border;g.lineWidth=6;g.strokeRect(8,8,w-16,h-16);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 g.font=`bold ${Math.floor(h*.34)}px "Nirmala UI",Arial,sans-serif`;
 g.fillText(text,w/2,sub?h*.38:h*.5,w-32);
 if(sub){
  g.font=`bold ${Math.floor(h*.19)}px "Nirmala UI",Arial,sans-serif`;
  g.fillStyle='#ffd97d';g.fillText(sub,w/2,h*.72,w-32);
 }
 // Subtle wear/grain
 for(let i=0;i<600;i++){
  g.fillStyle=i%2?'rgba(0,0,0,0.06)':'rgba(255,255,255,0.04)';
  g.fillRect((i*73)%w,(i*41)%h,3,2);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
}

// Reusable steam / smoke / bubble / dust emitter
export function makeParticles(parent,count,color,size,opacity=.55){
 const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false});
 const geo=new T.SphereGeometry(size,8,6);
 const items=Array.from({length:count},(_,i)=>{
  const m=new T.Mesh(geo,mat);parent.add(m);return {m,seed:i*1.37};
 });
 return (t,origin,spread,rise,scaleFn)=>{
  items.forEach(({m,seed},i)=>{
   const k=((t*.65+i/count)%1);
   m.position.set(
    origin.x+sin(seed+t*2)*spread*k,
    origin.y+k*rise,
    origin.z+cos(seed*1.3+t*1.7)*spread*k
   );
   const s=scaleFn?scaleFn(k):(.5+k*1.2)*(1-k*.7);
   m.scale.setScalar(max(.01,s));
  });
 };
}

// Piaggio Ape-style 3-wheeler cargo van with jerrycans, decals, and marigold
export function buildApeVan(scene){
 const van=new T.Group();scene.add(van);
 const yellow=new T.MeshStandardMaterial({color:0xe5a722,roughness:.55,metalness:.15});
 const white=new T.MeshStandardMaterial({color:0xefe8d6,roughness:.6});
 const dark=new T.MeshStandardMaterial({color:0x232629,roughness:.8});
 const glass=new T.MeshStandardMaterial({color:0x4b6a7a,roughness:.2,metalness:.4,transparent:true,opacity:.75});
 const blueCan=new T.MeshStandardMaterial({color:0x1b5fa8,roughness:.5});

 // Cab & cargo bed
 const body=new T.Group();van.add(body);
 const cab=new T.Mesh(new T.BoxGeometry(1.15,1.15,.95),yellow);cab.position.set(.75,.82,0);cab.castShadow=true;body.add(cab);
 const roof=new T.Mesh(new T.BoxGeometry(1.20,.12,1.0),white);roof.position.set(.75,1.42,0);body.add(roof);
 const wind=new T.Mesh(new T.PlaneGeometry(.02,.52),glass);wind.position.set(1.33,1.02,0);wind.rotation.y=PI/2;
 const windGlass=new T.Mesh(new T.BoxGeometry(.03,.52,.82),glass);windGlass.position.set(1.33,1.02,0);body.add(windGlass);
 const bed=new T.Mesh(new T.BoxGeometry(1.65,.62,1.12),yellow);bed.position.set(-.62,.58,0);bed.castShadow=true;body.add(bed);
 const frame=new T.Mesh(new T.BoxGeometry(1.62,.52,1.06),dark);frame.position.set(-.62,1.14,0);
 // Side decal "BIO-FUEL COLLECTION" & rear "Horn OK Please"
 const sideDecal=new T.Mesh(new T.PlaneGeometry(1.2,.34),new T.MeshStandardMaterial({map:labelTex('BIO-FUEL','COLLECTION','#164a32','#fff3cf','#f0b942')}));
 sideDecal.position.set(-.62,.62,.565);body.add(sideDecal);
 const rearPlate=new T.Mesh(new T.PlaneGeometry(.82,.26),new T.MeshStandardMaterial({map:labelTex('HORN OK PLEASE','RUCO PARTNER','#b32a18','#fff3cf','#f2be49')}));
 rearPlate.position.set(-1.45,.58,0);rearPlate.rotation.y=-PI/2;body.add(rearPlate);

 // 8 Blue 20-litre plastic jerrycans in cargo bed
 const cans=[];
 for(let i=0;i<8;i++){
  const can=new T.Mesh(new T.BoxGeometry(.28,.38,.22),blueCan);
  can.position.set(-1.15+(i%4)*.34,1.02,(i<4?-.26:.26));
  can.castShadow=true;body.add(can);cans.push(can);
 }

 // 3 wheels
 const wheels=[];
 const wGeo=new T.CylinderGeometry(.24,.24,.14,16);wGeo.rotateX(PI/2);
 for(const [wx,wz] of [[1.05,0],[-1.05,-.52],[-1.05,.52]]){
  const w=new T.Mesh(wGeo,dark);w.position.set(wx,.24,wz);w.castShadow=true;van.add(w);wheels.push(w);
 }

 return (x,z,ry,t,bounce=1)=>{
  van.position.set(x,0,z);van.rotation.y=ry;
  body.position.y=.018*sin(t*18)*bounce;
  for(const w of wheels)w.rotation.z=-t*9*bounce;
  cans.forEach((c,i)=>{c.position.y=1.02+.015*abs(sin(t*14+i))});
 };
}

// Red-and-cream state transport City Bus ("CITY CENTRE")
export function buildCityBus(scene){
 const bus=new T.Group();scene.add(bus);
 const red=new T.MeshStandardMaterial({color:0xb82418,roughness:.5});
 const cream=new T.MeshStandardMaterial({color:0xf4ebd4,roughness:.55});
 const dark=new T.MeshStandardMaterial({color:0x1f2326,roughness:.8});
 const glass=new T.MeshStandardMaterial({color:0x2d4352,roughness:.18,metalness:.5,transparent:true,opacity:.78});

 const body=new T.Group();bus.add(body);
 const lower=new T.Mesh(new T.BoxGeometry(5.6,1.15,2.05),red);lower.position.set(0,.98,0);lower.castShadow=true;body.add(lower);
 const upper=new T.Mesh(new T.BoxGeometry(5.55,1.05,2.02),cream);upper.position.set(0,2.05,0);upper.castShadow=true;body.add(upper);
 const roof=new T.Mesh(new T.BoxGeometry(5.45,.12,1.94),red);roof.position.set(0,2.62,0);body.add(roof);
 // Side windows & front windshield
 for(let i=-2;i<=2;i++){
  const win=new T.Mesh(new T.BoxGeometry(.85,.62,2.04),glass);
  win.position.set(i*1.02,2.05,0);body.add(win);
 }
 const frontGlass=new T.Mesh(new T.BoxGeometry(.05,.72,1.78),glass);frontGlass.position.set(2.78,2.05,0);body.add(frontGlass);
 // Destination board "CITY CENTRE"
 const dest=new T.Mesh(new T.PlaneGeometry(1.1,.24),new T.MeshStandardMaterial({map:labelTex('CITY CENTRE','BIODIESEL B20','#14181c','#ffd45c','#b82418')}));
 dest.position.set(2.81,2.48,0);dest.rotation.y=PI/2;body.add(dest);
 // Headlights + dusk beams
 const headMat=new T.MeshBasicMaterial({color:0xfff2be});
 for(const z of [-.68,.68]){
  const hl=new T.Mesh(new T.SphereGeometry(.09,10,8),headMat);hl.position.set(2.81,.78,z);body.add(hl);
  const cone=new T.Mesh(new T.ConeGeometry(.65,2.8,14,1,true),new T.MeshBasicMaterial({color:0xffe9a6,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide}));
  cone.rotation.z=PI/2;cone.position.set(4.1,.68,z);body.add(cone);
 }
 // 4 wheels + roof luggage rail
 const wheels=[];
 const wGeo=new T.CylinderGeometry(.42,.42,.24,18);wGeo.rotateX(PI/2);
 for(const [wx,wz] of [[1.75,-.98],[1.75,.98],[-1.75,-.98],[-1.75,.98]]){
  const w=new T.Mesh(wGeo,dark);w.position.set(wx,.42,wz);w.castShadow=true;bus.add(w);wheels.push(w);
 }
 const rail=new T.Mesh(new T.BoxGeometry(3.8,.12,1.7),dark);rail.position.set(-.3,2.74,0);body.add(rail);
 const exhaust=makeParticles(bus,10,0xdcdad4,.12,.22);

 return (x,z,ry,t,moving=true)=>{
  bus.position.set(x,0,z);bus.rotation.y=ry;
  body.position.y=moving?.022*sin(t*14):.006*sin(t*4);
  if(moving)for(const w of wheels)w.rotation.z=-t*7;
  exhaust(t,{x:-2.85,y:.38,z:-.65},.18,.45);
 };
}
