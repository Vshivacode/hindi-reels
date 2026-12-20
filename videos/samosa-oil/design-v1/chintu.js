import * as T from 'three';

const V=(...a)=>new T.Vector3(...a),{sin,cos,PI,max,abs}=Math,ease=T.MathUtils.smoothstep,smooth=ease;

// Chintu Bhai: Indian pariah street dog with scruffy tail, red collar, one flopped ear, eye shine, and 6 behaviours.
export function chintuDog(scene){
 const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();parent.add(a);a.position.set(x,y,z);return a};
 const root=group(scene),body=group(root,0,.343);
 const coat=0xb5743c,bib=0xf5e8cf,dark=0x2e1f19,collarCol=0xb83528;
 const put=(g,geo,c,x=0,y=0,z=0,r=.82)=>{
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:r}));
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;
 };
 const sp=new T.SphereGeometry(1,18,12);
 const oval=(g,c,x,y,z,a,b,d,r=.82)=>{const m=put(g,sp,c,x,y,z,r);m.scale.set(a,b,d);return m};

 function profile(g,c,sections){
  const pts=[],idx=[],N=22;
  sections.forEach(([x,y,h,r],i)=>{
   for(let j=0;j<N;j++){
    const a=2*PI*j/N;pts.push(x,y+h*cos(a),r*sin(a));
    const k=i*N+j,l=i*N+(j+1)%N;
    if(i)idx.push(k-N,l-N,k,l-N,l,k);
   }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  return put(g,geo,c);
 }

 profile(body,coat,[[-.30,.001,.01,.009],[-.27,0,.08,.07],[-.20,.001,.11,.095],[-.12,.012,.088,.072],[-.03,.003,.10,.082],[.11,-.008,.132,.105],[.195,.001,.138,.10],[.24,.044,.10,.078],[.26,.068,.014,.02]]);
 const neck=oval(body,coat,.22,.102,0,.095,.16,.08);neck.rotation.z=-.48;
 oval(body,bib,.265,.058,0,.054,.118,.068).rotation.z=-.34;
 const collar=put(body,new T.TorusGeometry(.088,.014,8,18),collarCol,.235,.12,0);
 collar.rotation.set(0,PI/2,-.48);

 const head=group(body,.30,.21);
 profile(head,coat,[[-.095,0,.012,.015],[-.062,.01,.086,.07],[0,0,.094,.08],[.05,-.017,.065,.065],[.092,-.034,.038,.045],[.152,-.036,.028,.03]]);
 oval(head,bib,.108,-.06,0,.065,.025,.042);
 oval(head,dark,.154,-.028,0,.021,.018,.031,.25); // wet shiny nose
 const jaw=oval(head,dark,.104,-.075,0,.062,.012,.035);
 for(const sign of [-1,1]){
  oval(head,dark,.052,.012,.056*sign,.014,.014,.009,.15); // eye shine
  oval(head,0xfff4da,.059,.017,.062*sign,.0045,.0045,.003,.1);
  const ear=put(head,new T.ConeGeometry(.048,.13,7),coat,-.035,.102,.054*sign);
  ear.rotation.set(sign*(sign>0?.28:.62),0,sign>0?.21:.55);ear.scale.x=.5;
 }
 const tail=group(body,-.245,.045);
 const path=new T.CatmullRomCurve3([V(),V(-.10,.105,.01),V(-.098,.22,.015),V(-.012,.27,.015),V(.05,.21,.022)]);
 put(tail,new T.TubeGeometry(path,24,.018,8,false),coat);

 const disk=put(body,new T.CylinderGeometry(.018,.018,.005,24),0xe4af53,.324,.077,.037,.28);disk.rotation.x=PI/2;
 oval(head,bib,.026,.049,.047,.025,.01,.012);
 oval(head,bib,.026,.049,-.047,.025,.01,.012);
 for(const sign of [-1,1]){
  oval(head,0x86472d,-.021,.108,.066*sign,.011,.026,.017).rotation.x=sign*.41;
  for(let i=0;i<4;i++){
   const curve=new T.CatmullRomCurve3([V(.114,-.049,.031*sign),V(.127,-.041,.058*sign),V(.133,-.056+i*.008,.107*sign)]);
   put(head,new T.TubeGeometry(curve,7,.00057,4,false),0xe9dec2)
  }
 }
 const legs=[];
 for(const front of [-1,1])for(const side of [-1,1]){
  const leg=group(root,front*.195,.345,side*.062),rear=front<0;
  oval(leg,coat,rear?.018:0,-.056,0,rear?.078:.048,.12,.045).rotation.z=rear?.2:-.1;
  const shin=group(leg,rear?.028:0,-.132);
  oval(shin,coat,rear?-.03:0,-.045,0,.028,.08,.026).rotation.z=rear?-.52:.03;
  oval(shin,coat,rear?-.051:.003,-.128,0,.019,.067,.019);
  oval(shin,bib,rear?-.035:.016,-.18,0,.04,.022,.024);
  legs.push({leg,shin,rear,side});
 }

 const stream=group(scene);
 const liquid=new T.MeshBasicMaterial({color:0xffe48f,transparent:true,opacity:.86});
 const beads=Array.from({length:24},()=>oval(stream,0xffe48f,0,0,0,.004,.004,.004));
 const drops=Array.from({length:8},()=>oval(stream,0xfff2c2,0,0,0,.004,.005,.004));
 for(const d of [...beads,...drops])d.material=liquid;

 function update(key,cut,u,v,t){
  const visible=['rush','drop','markCart','collect','highway','finale'].includes(key);
  root.visible=visible;
  stream.visible=false;
  if(!visible)return;

  if(key==='rush'||key==='drop'){
   // Sleeping under bench, wakes up on drop
   const wake=key==='drop'?smooth(u,.4,1):0;
   root.position.set(-.45,.04+.18*wake,.55); root.rotation.set(0,.2,0);
   body.position.y=.12+.18*wake+.008*sin(t*2.5); body.rotation.set(0,0,0);
   head.rotation.set(.15-.2*wake,.2+.12*sin(t*2.2),0);
   tail.rotation.set(0,.25*sin(t*6),0);
   for(const {leg,shin} of legs){leg.rotation.set(0,0,1.25*(1-wake));shin.rotation.z=-1.1*(1-wake)}
  }else if(key==='markCart'){
   // Sniff samosa -> circle cart wheel -> raise rear leg -> smug glance
   const mark=cut==='cartMark'?v:0;
   const lift=cut==='cartMark'?smooth(v,.25,.5)*(1-smooth(v,.85,1)):0;
   const x=-.45-.45*smooth(u,.15,.45);
   const z=.55+.25*smooth(u,.15,.45);
   root.position.set(x,0,z); root.rotation.set(0,PI*.3,0);
   body.position.y=.343+.01*abs(sin(t*12)); body.rotation.set(.14*lift,0,0);
   head.rotation.set(.12*(1-mark),-.2*mark,.08*sin(t*4));
   tail.rotation.set(.55*sin(t*9),0,0);
   for(const {leg,shin,rear,side} of legs){
    const raised=rear&&side===1?lift:0;
    leg.rotation.set(-1.15*raised,0,-.22*raised);
    shin.rotation.z=.32*raised;
   }
   if(cut==='cartMark'&&v>.42&&v<.85){
    stream.visible=true;
    const start=V(x-.05,.44,z+.05),hit=V(-.98,.22,.54);
    beads.forEach((b,i)=>{const k=(i+((t*24)%1))/beads.length;b.position.lerpVectors(start,hit,k);b.position.y+=.10*k*(1-k);b.scale.set(.007,.0045,.004)});
    drops.forEach((d,i)=>{const k=(t*4+i/8)%1;d.position.copy(hit).add(V(.04*k*sin(i*2),.03*sin(k*PI)-.08*k*k,.04*k*cos(i*2)))});
   }
  }else if(key==='collect'){
   // Sits watching money exchange, tail wagging
   root.position.set(-.68,0,1.35); root.rotation.set(0,.65,0);
   body.position.y=.26+.006*sin(t*2.8); body.rotation.set(0,0,-.35);
   head.rotation.set(-.18,.15*sin(t*2.2),0);
   tail.rotation.set(.45*sin(t*8),0,0);
   for(const {leg,shin,rear} of legs){leg.rotation.set(0,0,rear?1.05:-.15);shin.rotation.z=rear?-1.15:0}
  }else if(key==='highway'){
   root.position.set(.52,0,1.15); root.rotation.set(0,.4,0);
   body.position.y=.34+.007*sin(t*3.1); body.rotation.set(0,0,0);
   head.rotation.set(-.08,.45*(u-.5),0); tail.rotation.set(.55*sin(t*9),0,0);
   for(const {leg,shin} of legs){leg.rotation.set(0,0,0);shin.rotation.z=0}
  }else if(key==='finale'){
   // Trots to bus front tyre, sniffs, marks it, then trots off smug
   const walk=smooth(u,.15,.42),lift=smooth(u,.44,.58)*(1-smooth(u,.72,.82)),trot=smooth(u,.82,1);
   const x=-.6+1.4*walk+1.4*trot,z=1.35+.95*walk+.4*trot;
   root.position.set(x,0,z); root.rotation.set(0,-.25*trot,0);
   const ph=x*15,moving=(walk>0&&walk<1)||trot>0;
   body.position.y=.343+.012*abs(sin(ph))*(moving?1:0); body.rotation.set(.14*lift,0,0);
   head.rotation.set(.08*sin(t*3),-.25+.15*trot,0); tail.rotation.set(.6*sin(t*9),0,0);
   for(const {leg,shin,rear,side} of legs){
    const p=ph+(side===1?PI:0)+(rear?1.78:0),raised=rear&&side===1?lift:0;
    leg.rotation.set(-1.15*raised,0,.38*sin(p)*(moving?1:0)-.22*raised);
    shin.rotation.z=.32*raised-.36*max(0,cos(p))*(moving?1:0);
   }
   if(u>.48&&u<.72){
    stream.visible=true;
    const start=V(x-.04,.44,z+.05),hit=V(1.82,.32,2.55);
    beads.forEach((b,i)=>{const k=(i+((t*24)%1))/beads.length;b.position.lerpVectors(start,hit,k);b.position.y+=.10*k*(1-k);b.scale.set(.007,.0045,.004)});
    drops.forEach((d,i)=>{const k=(t*4+i/8)%1;d.position.copy(hit).add(V(.04*k*sin(i*2),.03*sin(k*PI)-.08*k*k,.04*k*cos(i*2)))});
   }
  }
 }
 let seed=101;
 const rng=()=>((seed=seed*16807%2147483647)/2147483647);
 const hairs=[];
 root.traverse(o=>{
  if(!o.isMesh||o.material.color.getHex()!==coat)return;
  const geom=o.geometry,p=geom.attributes.position,n=geom.attributes.normal,pts=[];
  o.updateMatrix();const norm=new T.Matrix3().getNormalMatrix(o.matrix);
  for(let j=0;j<1100;j++){
   const i=Math.floor(rng()*p.count);
   const point=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrix);
   const out=new T.Vector3().fromBufferAttribute(n,i).applyMatrix3(norm).normalize();
   const a=point.clone().add(V(rng()-.5,rng()-.5,rng()-.5).multiplyScalar(.0025));
   const tip=a.clone().addScaledVector(out,.002+rng()*.002).add(V(-.003,-.002,0));
   pts.push(...a.toArray(),...tip.toArray());
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  hairs.push([o.parent,new T.LineSegments(g,new T.LineBasicMaterial({color:0x8e4e24,transparent:true,opacity:.22}))]);
 });
 for(const [parent,hair] of hairs)parent.add(hair);
 return {root,head,body,update};
}
