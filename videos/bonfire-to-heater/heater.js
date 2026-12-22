// The machine that grows one part at a time. Origin is the centre of its base.
import * as T from 'three';
import {V} from './effects.js';
const {sin,cos,PI}=Math;
export const std=(color,roughness=.6,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
export function add(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o}
export const steel=std(0xc9ced1,.24,.95),chrome=std(0xf1f3f4,.09,1),dark=std(0x25282a,.55,.55),brass=std(0xc89443,.3,.9),copper=std(0xc56a35,.32,.9),
 ceramic=std(0xbfb6a6,.45),black=std(0x17191a,.5),red=std(0xb5281c,.38,.12),cream=std(0xf0e3c8,.42,.05);
export const wire=(g,pts,r,m)=>add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),pts.length*14,r,9),m);
class Helix extends T.Curve{constructor(l,r,n){super();Object.assign(this,{l,r,n})}getPoint(u,o=V()){const a=u*this.n*2*PI;return o.set((u-.5)*this.l,this.r*cos(a),this.r*sin(a))}}
export const helix=(l,r,w,n)=>new T.TubeGeometry(new Helix(l,r,n),n*22,w,7);
export function hotMaterial(){const m=std(0x6b6460,.45,.75);m.userData.heat=h=>{m.color.set(0x6b6460).multiplyScalar(1-.72*Math.min(1,h));m.emissive.setRGB(1,.004+.012*h,.001);m.emissiveIntensity=1.25*h*h};
 // front 0..1 is how far the glow has travelled along the wire.
 const front={value:9};m.userData.front=front;m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=q=>{q.uniforms.front=front;q.fragmentShader='uniform float front;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=1.-smoothstep(front-.05,front,vUv.x);totalEmissiveRadiance+=vec3(1.1,1.9,3.4)*smoothstep(front-.07,front-.01,vUv.x)*(1.-smoothstep(front-.01,front+.01,vUv.x))*step(front,1.05);')};return m}
// Rounded rectangle with an opening, extruded into a casing.
function frame(w,h,r,hole,depth){
 const s=new T.Shape(),p=(c,w,h,r)=>{c.moveTo(-w/2+r,-h/2);c.lineTo(w/2-r,-h/2);c.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);c.lineTo(w/2,h/2-r);c.quadraticCurveTo(w/2,h/2,w/2-r,h/2);c.lineTo(-w/2+r,h/2);c.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);c.lineTo(-w/2,-h/2+r);c.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)};
 p(s,w,h,r);if(hole){const q=new T.Path();p(q,...hole);s.holes.push(q)}
 const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:4,curveSegments:14});g.translate(0,0,-depth/2);return g
}
export function makeHeater(){
 const root=new T.Group(),part=n=>{const g=new T.Group();g.name=n;root.add(g);return parts[n]=g},parts={};
 const Y=.3,hot=hotMaterial();
 // Bare coil on a wooden test board.
 let g=part('board');add(g,new T.BoxGeometry(.52,.035,.2),std(0x7a4a28,.72),0,.018,0);
 for(const s of [-1,1]){add(g,new T.CylinderGeometry(.021,.027,.12,32),ceramic,s*.19,.095,0);add(g,new T.SphereGeometry(.017,20,14),brass,s*.19,.163,0);wire(g,[[s*.19,.16,0],[s*.225,.13,-.03],[s*.235,.05,-.07],[s*.21,.045,-.12],[s*.1,.03,-.2]],.0052,s>0?red:black)}
 g=part('coil');const wound=[];wound[0]=add(g,helix(.345,.021,.0028,30),hot,0,.163,0);
 // Two ceramic rods carry the same wire.
 g=part('rods');for(const y of [-.075,.075]){add(g,new T.CylinderGeometry(.0155,.0155,.4,28),ceramic,0,Y+y,.028,0,0,PI/2);
  for(const s of [-1,1]){add(g,new T.CylinderGeometry(.025,.025,.022,28),ceramic,s*.19,Y+y,.028,0,0,PI/2);add(g,new T.CylinderGeometry(.018,.018,.018,24),brass,s*.208,Y+y,.028,0,0,PI/2)}}
 g=part('winding');for(const y of [-.075,.075])wound[wound.length]=add(g,helix(.335,.0185,.003,40),hot,0,Y+y,.028);
 g=part('stand');add(g,new T.BoxGeometry(.5,.02,.16),dark,0,.01,0);for(const s of [-1,1])add(g,new T.BoxGeometry(.012,.44,.05),steel,s*.222,.23,.02);
 // Parabolic reflector in slats: air from the fan passes between them.
 g=part('reflector');const n=9;for(let i=0;i<n;i++){const a=-1+2*i/n+.028,b=-1+2*(i+1)/n-.028,pos=[],idx=[];
  for(let j=0;j<=8;j++){const u=a+(b-a)*j/8;for(const x of [-.212,.212])pos.push(x,Y+.178*u,-.052+.088*u*u);if(j<8){const k=j*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();add(g,geo,new T.MeshStandardMaterial({color:0xfbf6ea,metalness:1,roughness:.42,side:T.DoubleSide}))}
 // Casing: front bezel, shell, feet, knob.
 g=part('case');const paint=std(0xc23a24,.33,.15);add(g,frame(.5,.46,.05,[.425,.37,.022],.03),cream,0,Y,.085);add(g,frame(.5,.46,.05,[.476,.436,.04],.18),paint,0,Y,-.025);
 add(g,frame(.35,.045,.02,null,.05),dark,0,.555,-.02);for(const s of [-1,1])add(g,new T.BoxGeometry(.05,.07,.24),dark,s*.17,.04,-.01);
 g=part('knob');add(g,new T.CylinderGeometry(.024,.027,.024,36),dark,.19,.1,.108,PI/2);add(g,new T.BoxGeometry(.005,.028,.006),cream,.19,.107,.122);const led=add(g,new T.SphereGeometry(.0065,14,10),new T.MeshBasicMaterial({color:new T.Color(.1,2.4,.5)}),.14,.1,.105);
 // Front guard.
 g=part('grille');for(let i=0;i<17;i++)wire(g,[[-.21+i*.02625,Y-.184,.088],[-.21+i*.02625,Y-.17,.112],[-.21+i*.02625,Y,.12],[-.21+i*.02625,Y+.17,.112],[-.21+i*.02625,Y+.184,.088]],.0021,chrome);
 for(const y of [-.095,.095])add(g,new T.CylinderGeometry(.003,.003,.426,10),chrome,0,Y+y,.117,0,0,PI/2);
 // Fan.
 g=part('fan');add(g,new T.TorusGeometry(.172,.009,12,72),dark,0,Y,-.15);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;add(g,new T.BoxGeometry(.012,.12,.008),dark,.118*cos(a),Y+.118*sin(a),-.178,0,0,a-PI/2)}
 add(g,new T.CylinderGeometry(.05,.05,.055,36),steel,0,Y,-.192,PI/2);const spin=new T.Group();spin.position.set(0,Y,-.145);g.add(spin);add(spin,new T.CylinderGeometry(.031,.034,.036,32),dark,0,0,0,PI/2);
 for(let i=0;i<5;i++){const geo=new T.PlaneGeometry(1,1,10,14),p=geo.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),v=p.getY(j)+.5,r=.026+.128*v,w=(.055+.06*sin(PI*Math.min(1,v*1.05+.1)))*(v>.93?.9:1);const a=x*w/r*.95+.35*v;p.setXYZ(j,r*sin(a),r*cos(a),x*.038*(1.2-.4*v))}geo.computeVertexNormals();
  const o=add(spin,geo,std(0x2f7f93,.4,.1,{side:T.DoubleSide}),0,0,0,0,0,i*2*PI/5)}
 // Bimetal cut-off, right side, visible when the casing is hidden.
 g=part('switch');g.position.set(.19,.1,-.06);g.scale.setScalar(.5);const cut=makeCutoff();g.add(cut);
 // Tip-over switch below the base.
 g=part('tip');add(g,new T.BoxGeometry(.05,.034,.04),black,0,.035,-.02);const plunger=add(g,new T.CylinderGeometry(.008,.008,.04,18),brass,0,.012,-.02);
 g=part('cord');wire(g,[[.18,.09,-.12],[.22,.07,-.2],[.3,.015,-.28],[.5,.012,-.3],[.75,.012,-.5]],.006,black);
 // A towel dropped over the front, with a scorch mark. Used for the overheating shot.
 let scorch;g=part('cloth');{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#d8d2c2';x.fillRect(0,0,256,256);x.fillStyle='#3f7f8c';for(const y of [14,34,206,226])x.fillRect(0,y,256,9);const plain=document.createElement('canvas');plain.width=plain.height=256;plain.getContext('2d').drawImage(c,0,0);const b=x.createRadialGradient(128,150,8,128,150,74);x.clearRect(0,0,256,256);b.addColorStop(0,'#1c0f08');b.addColorStop(.45,'#5b2f16e0');b.addColorStop(1,'#8a4a2000');x.fillStyle=b;x.fillRect(0,0,256,256);const map=new T.CanvasTexture(plain),burn=new T.CanvasTexture(c);map.colorSpace=burn.colorSpace=T.SRGBColorSpace;
  const path=new T.CatmullRomCurve3([[-.16,.36],[-.145,.52],[-.07,.6],[.05,.59],[.135,.52],[.142,.36],[.15,.2]].map(([z,y])=>V(0,y,z))),geo=new T.PlaneGeometry(1,1,40,60),p=geo.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=.5-p.getY(i),q=path.getPoint(v),w=Math.abs(v-.45)*2;p.setXYZ(i,u*.31+.012*sin(v*9),q.y+.012*sin(u*7)*w,q.z+.011*sin(u*24+v*2)*w)}geo.computeVertexNormals();add(g,geo,std(0xffffff,.96,0,{map,side:T.DoubleSide}));scorch=std(0xffffff,1,0,{map:burn,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});add(g,geo,scorch).castShadow=false}
 root.parts=parts;const home=Object.fromEntries(Object.entries(parts).map(([k,o])=>[k,o.position.clone()]));
 root.set=(names,{heat=0,spin:s=0,tip=0,bend=0,wind=1,off={},fan=1,front=9,scorch:burn=1}={})=>{for(const [k,o] of Object.entries(parts)){o.position.copy(home[k]);if(off[k])o.position.add(V(...off[k]))}for(const m of wound)m.geometry.setDrawRange(0,Math.floor(m.geometry.index.count*wind/42)*42);scorch.opacity=burn;
  parts.reflector.children.forEach((o,i,all)=>{const k=T.MathUtils.smoothstep(fan*1.6-.6*i/(all.length-1),0,1);o.position.z=-.45*(1-k);o.visible=k>.02});for(const [k,o] of Object.entries(parts))o.visible=names.split(' ').includes(k);hot.userData.heat(heat);hot.userData.front.value=front;spin.rotation.z=s;led.visible=heat>0;plunger.position.y=.012-.024*tip;cut.bend(bend)};
 return root
}
// Large, readable model of the bimetal cut-off.
export function makeCutoff(){
 const g=new T.Group();add(g,new T.BoxGeometry(.4,.03,.12),ceramic,0,.015,0);
 for(const x of [-.16,.15]){add(g,new T.CylinderGeometry(.018,.022,.02,6),brass,x,.04,.035);add(g,new T.CylinderGeometry(.011,.011,.012,24),steel,x,.055,.035)}
 add(g,new T.BoxGeometry(.05,.075,.055),brass,-.155,.067,-.01);add(g,new T.BoxGeometry(.055,.014,.05),copper,.15,.037,-.01);add(g,new T.CylinderGeometry(.013,.016,.045,24),copper,.14,.066,-.01);add(g,new T.SphereGeometry(.0125,20,12),chrome,.14,.089,-.01);
 const make=(m,o)=>{const geo=new T.BoxGeometry(.31,.0055,.046,48,1,1),raw=geo.attributes.position.array.slice(),q=add(g,geo,m);q.userData={raw,o};return q};
 const hotSide=copper.clone();hotSide.emissive.set(0xff3208);g.userData.heat=h=>hotSide.emissiveIntensity=.8*h;const strips=[make(hotSide,0),make(steel,.0056)],tip=add(g,new T.SphereGeometry(.0115,20,12),chrome);
 g.bend=k=>{const c=k*2.7;const at=(x,o)=>{const s=x+.155,th=c*s;return c<1e-4?[-.155+s,.108+o]:[-.155+sin(th)/c-o*sin(th),.108+(1-cos(th))/c+o*cos(th)]};
  for(const q of strips){const p=q.geometry.attributes.position,{raw,o}=q.userData;for(let i=0;i<p.count;i++){const [x,y]=at(raw[i*3],raw[i*3+1]+o);p.setXYZ(i,x,y,raw[i*3+2]-.01)}p.needsUpdate=true;q.geometry.computeVertexNormals()}
  const [x,y]=at(.14,-.009);tip.position.set(x,y,-.01)};
 g.bend(0);return g
}