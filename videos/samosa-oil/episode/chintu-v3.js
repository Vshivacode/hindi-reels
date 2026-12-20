import * as T from 'three';
const data={};
await Promise.all(['stand','mark','sniff'].map(async p=>data[p]=await(await fetch('chintu3-'+p+'.bin')).arrayBuffer()));
const V=(...args)=>new T.Vector3(...args),{sin,cos,abs,PI}=Math;
const prepared=new Map();
export function chintuDog(scene,pose='stand',act='',skipFur=false){
 let seed=741;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const root=new T.Group();scene.add(root);
 const sniff=pose==='sniff',angle=sniff?-.98:-.085;
 const head=new T.Group();root.add(head);head.position.set(sniff?.334:.292,sniff?.155:.568,0);head.rotation.z=angle;
 const cacheKey=pose+(skipFur?'_nofur':'_fur');
 let baseData=prepared.get(cacheKey);
 const a=V(),n=V(),b=V(),d=V(),q=V(),color=new T.Color();
 if(!baseData){
  const buf=data[pose],[count,triangles]=new Uint32Array(buf,0,2),geom=new T.BufferGeometry();
  const attr=(k,o)=>geom.setAttribute(k,new T.BufferAttribute(new Float32Array(buf,8+o*12*count,count*3).slice(),3));
  attr('position',0);attr('normal',1);geom.setIndex(new T.BufferAttribute(new Uint32Array(buf,8+24*count,triangles*3),1));
  const coat=[],fibers=[],shades=[];
  for(let i=0;i<count;i++){
   a.fromBufferAttribute(geom.attributes.position,i);n.fromBufferAttribute(geom.attributes.normal,i);
   q.copy(a).sub(head.position).applyAxisAngle(V(0,0,1),-angle);
   if(a.y<.305 && !(sniff&&a.x>.25)){a.x+=Math.sign(a.z)*.039*(1-a.y/.305)*(sniff?1-T.MathUtils.smoothstep(a.x,.215,.25):1);geom.attributes.position.setX(i,a.x)}
   const {x,y,z}=a,patch=.005*sin(x*220+z*70)*cos(137*y)+.009*sin(x*62-z*51+48*y);
   const mask=q.x>-.055&&q.y>-.11;
   const tan= y+.09*sin(x*13+z*21)+patch>.431?0x904425:0xb56129;
   let c=tan;
   if(y<.095+patch||x<-.209&&x>-.258&&y>.553&&y<.621||x>.115&&x<.302&&y<.28+patch&&abs(z)<.059||x>.23&&x<.314&&abs(z)<.054&&y>.247&&y<.46)c=0xebba84;
   if(mask){
    c=0xb56129;
    if(q.y>.071&&q.x<.033)c=0x803e20;
    if(q.x>.114&&q.y<.005)c=0x984c1d;
    if(q.x>.098&&q.y<-.005+patch*.35)c=0xf5d7a7;
    if(q.x>.071&&abs(z)<.013+.007*cos(q.y*55)+patch*.26)c=0xffe1b6;
    if(q.y>.09&&q.x>-.044)c=0x9c5846;
    if(q.x>.042&&q.y<-.036+patch||q.x>.079&&abs(z)<.009+patch*.46)c=0xf6deb9;
    if((q.x-.065)**2+(q.y-.015)**2<.00088&&abs(z)>.035)c=0xe39b53;
    if((q.y-.047)**2+(abs(z)-.047)**2<.00026&&q.x>.059)c=0xcd884a;
   }
   if(mask&&q.y>.031&&q.y<.056&&q.x>.075&&abs(abs(z)-.043)<.021)c=0xe8ad6b;
   color.set(c).multiplyScalar(.73+.38*rnd()+.09*sin(x*88+z*79));
   coat.push(color.r,color.g,color.b);
   if(!skipFur){
    const len=(mask?.0036:.008)*(.5+.8*rnd());
    d.set(mask?-1:-.63,y<.24?-1:-.57,.12*(rnd()-.5)).projectOnPlane(n).normalize();
    b.copy(a).addScaledVector(d,len).addScaledVector(n,len*(.21+.18*rnd()));
    fibers.push(...a.toArray(),...b.toArray());
    color.multiplyScalar(.42+rnd()*.62);shades.push(...color.toArray(),...color.multiplyScalar(1.36).toArray())
   }
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(coat,3));
  let strand=null;
  if(!skipFur){
   strand=new T.BufferGeometry();strand.setAttribute('position',new T.Float32BufferAttribute(fibers,3));strand.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  }
  baseData={geom,strand};prepared.set(cacheKey,baseData);
 }
 function mesh(g,geo,color,x,y,z,r=.77){
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:r}));o.position.set(x,y,z);g.add(o);o.castShadow=o.receiveShadow=true;return o
 }
 function oval(g,c,x,y,z,w,h,d,r){const o=mesh(g,new T.SphereGeometry(1,skipFur?10:24,skipFur?8:18),c,x,y,z,r);o.scale.set(w,h,d);return o}
 const line=(g,c,r,...pts)=>mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),skipFur?10:24,r,skipFur?5:7),c,0,0,0);
 const turn=act==='reject'?.82:act==='tilt'?-.18:act==='mark'?-1.06:act==='alert'?-.32:0;
 const geom=turn?baseData.geom.clone():baseData.geom;
 if(!turn)geom.userData.shared=true;
 const fur=mesh(root,geom,0xffffff,0,0,0);fur.material.vertexColors=true;
 const strand=baseData.strand?(turn?baseData.strand.clone():baseData.strand):null;
 if(strand&&!turn)strand.userData.shared=true;
 if(strand)root.add(new T.LineSegments(strand,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.48})));
 for(const s of [-1,1]){
  const eye=new T.Group();head.add(eye);eye.position.set(.079,.016,.053*s);eye.rotation.y=-s*.55;
  eye.scale.y=act==='reject'?.51:sniff?.84:1;
  oval(eye,0x492919,0,0,0,.015,.014,.018,.2);
  oval(eye,0xd98f3c,.009,0,0,.007,.011,.011,.26);
  oval(eye,0x100c09,.013,.001,0,.005,.009,.008,.13);
  oval(eye,0xfff9e7,.017,.005,.003,.0031,.0031,.0031).material.emissive.setHex(0xfff8e5);
  eye.scale.multiplyScalar(1.10);
  for(const k of [-1,1])line(eye,0x301910,k>0?.0027:.0016,[.005,0,-.018],[.012,k*.012,0],[.005,0,.018]);
  line(head,0x321d13,.0017,[.188,-.03,0],[.182,-.042,0],[.152,-.045,.029*s]);
  for(let k=0;k<8;k++)oval(head,0x623c29,.144+k%4*.007,-.022-.009*Math.floor(k/4),s*(.039-.001*(k%4)),.0014,.0014,.0014);
  line(head,0x281812,.0025,[.157,-.04,.03*s],[.121,-.041,.045*s],[.096,-.038,.048*s],[.07,-.03,.057*s]);
  for(let i=0;i<7;i++){
   const y=-.014-rnd()*.024,x=.107+rnd()*.038;
   line(head,0x40271e,.00039,[x,y,s*.037],[x+.007,y+.006,s*.059],[x-.008,y-.009+rnd()*.018,s*.089])
  }
  oval(head,0x050405,.193,-.014,.017*s,.005,.006,.008);
 }
 oval(head,0x24201e,.179,-.013,0,.018,.021,.033,.27);
 const strap=mesh(root,new T.CylinderGeometry(.096,.098,.039,64,1,true),0xb02a22,.251,sniff?.237:.483,0);
 strap.scale.set(sniff?.98:1.055, .84,.91);strap.rotation.z=sniff?.45:-.43;strap.material.side=T.DoubleSide;
 for(let k=0;k<6;k++)line(strap,0xb02a22,.006,[.071,-.008,.068],[.08,-.043,.069+k*.003],[.073,-.097+k*.004,.063+k*.004]);
 const delta=new T.Quaternion().setFromEuler(new T.Euler(act==='tilt'?.35:0,turn,act==='reject'?.32:act==='alert'?.14:0,'YZX'));
 const rotate=(pos)=>{
  for(let i=0;i<pos.count;i++){
   a.fromBufferAttribute(pos,i).sub(head.position);
   const w=T.MathUtils.smoothstep(a.x+.61*a.y,-.15,-.025);
   b.copy(a).applyQuaternion(delta);a.lerp(b,w).add(head.position);pos.setXYZ(i,a.x,a.y,a.z)
  }
 };
 if(turn){rotate(geom.attributes.position);if(strand)rotate(strand.attributes.position);geom.computeVertexNormals();head.quaternion.premultiply(delta)}
 root.position.y=-.005;
 const dog={root,head,body:fur,update(){}}; (scene.userData.dogs??=[]).push(dog);return dog
}

