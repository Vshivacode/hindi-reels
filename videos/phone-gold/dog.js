import * as T from 'three';
const V=(...a)=>new T.Vector3(...a),{sin,cos,PI}=Math,ease=T.MathUtils.smoothstep;
export function streetDog(w){
 const group=(parent,x=0,y=0,z=0)=>{const a=new T.Group();parent.add(a);a.position.set(x,y,z);return a};
 const root=group(w.scene),body=group(root,0,.343),coat=0xb56c33,bib=0xffe0b1,dark=0x34231d;
 const put=(g,geo,c,x=0,y=0,z=0)=>{
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.84}));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o
 };
 const sp=new T.SphereGeometry(1,20,13);
 function oval(g,c,x,y,z,a,b,d){const m=put(g,sp,c,x,y,z);m.scale.set(a,b,d);return m}
 // Cross-sections run from rump to chest, with a tucked waist and prominent withers.
 function profile(g,c,sections){
  const pts=[],idx=[],N=24;
  sections.forEach(([x,y,h,r],i)=>{
   for(let j=0;j<N;j++){
    const a=2*PI*j/N;pts.push(x,y+h*cos(a),r*sin(a));
    const k=i*N+j,l=i*N+(j+1)%N;
    if(i)idx.push(k-N,l-N,k,l-N,l,k)
   }
  });
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();
  return put(g,geo,c)
 }
 profile(body,coat,[[-.306,.001,.01,.009],[-.274,0,.085,.074],[-.206,.001,.118,.101],[-.12,.013,.093,.077],[-.032,.003,.106,.086],[.112,-.008,.14,.113],[.195,.001,.145,.106],[.244,.044,.108,.082],[.262,.069,.014,.02]]);
 const neck=oval(body,coat,.22,.102,0,.102,.169,.085);neck.rotation.z=-.48;
 oval(body,bib,.269,.058,0,.057,.122,.071).rotation.z=-.34;
 const head=group(body,.302,.212);
 profile(head,coat,[[-.099,0,.012,.015],[-.064,.01,.09,.073],[0,0,.098,.083],[.052,-.017,.068,.068],[.094,-.035,.04,.047],[.156,-.038,.029,.032]]);
 oval(head,bib,.111,-.062,0,.069,.026,.044);
 oval(head,dark,.157,-.029,0,.022,.019,.033);
 const jaw=oval(head,dark,.106,-.078,0,.065,.012,.037);
 for(const sign of [-1,1]){
  oval(head,dark,.054,.012,.058*sign,.014,.014,.009);
  oval(head,0xfff4da,.061,.017,.064*sign,.004,.004,.003);
  oval(head,bib,.036,.036,.055*sign,.019,.008,.009);
  const ear=put(head,new T.ConeGeometry(.052,.135,7),coat,-.035,.105,.056*sign);
  ear.rotation.set(sign*.29,0,.21);ear.scale.x=.52;
  oval(head,0x633829,-.017,.111,.058*sign,.009,.042,.026).rotation.x=sign*.28;
 }
 const tail=group(body,-.247,.045);
 const path=new T.CatmullRomCurve3([V(),V(-.104,.109,.01),V(-.102,.23,.015),V(-.012,.278,.015),V(.054,.22,.022),V(.038,.17,.023)]);
 put(tail,new T.TubeGeometry(path,32,.019,10,false),coat);oval(tail,bib,.038,.169,.023,.022,.031,.022);
 const legs=[];
 for(const front of [-1,1])for(const side of [-1,1]){
  const leg=group(root,front*.201,.348,side*.064),rear=front<0;
  oval(leg,coat,rear?.019:0,-.059,0,rear?.082:.051,.125,.047).rotation.z=rear?.21:-.11;
  const shin=group(leg,rear?.03:0,-.138);
  oval(shin,coat,rear?-.032:0,-.047,0,.03,.083,.028).rotation.z=rear?-.55:.03;
  oval(shin,bib,rear?-.058:0,-.136,0,.021,.067,.02);
  oval(shin,bib,rear?-.038:.017,-.188,0,.043,.023,.026);
  legs.push({leg,shin,rear,side})
 }
 const stream=group(w.scene),beads=Array.from({length:28},()=>oval(stream,0xecc974,0,0,0,.003,.003,.003));
 const liquid=new T.MeshBasicMaterial({color:0xffdf8a,transparent:true,opacity:.86});
 const drops=Array.from({length:9},()=>oval(stream,0xffefbc,0,0,0,.004,.005,.004));
 for(const dot of [...beads,...drops])dot.material=liquid;
 const left=w.cast[1].bones;
 return f=>{
  const intro=f.key==='lane',end=f.cut==='dog'||f.cut==='dogExit'||f.cut==='flinch';
  root.visible=intro||end;stream.visible=false;if(!root.visible)return;
  const t=f.cut==='dog'?f.v:f.cut==='flinch'?1:0;
  const exit=f.cut==='dogExit'?f.v:0;
  const lift=ease(t,.12,.47)*(1-ease(t,.8,1));
    const walking=intro?1:f.cut==='dogExit'?ease(exit,0,.16):1-ease(t,0,.18);
  const x=intro?-.03+f.u*1.27:.38-.15*(1-ease(t,0,.23))*(f.cut==='dogExit'?0:1)+.12*exit;
  root.position.set(x,intro?.002:.161,intro?3.46:1.353+.65*ease(exit,0,.7));
  root.rotation.y=-1.1*ease(exit,0,.28);const phase=x*14+9*ease(exit,0,.7);
  body.position.y=.343+.01*Math.abs(sin(phase))*walking;
  body.rotation.x=.12*lift;
  head.rotation.set(.09*sin(f.at*3),-.34+.1*exit,.07*sin(phase)-.18*(1-lift));
  jaw.position.y=-.08-.004*sin(f.at*9);
  tail.rotation.x=.52*sin(f.at*6);
  for(const {leg,shin,rear,side} of legs){
   const p=phase+(side===1?PI:0)+(rear?1.78:0),raised=rear&&side===1?lift:0;
   leg.rotation.set(-1.18*raised,0,.39*sin(p)*walking-.24*raised);
   shin.rotation.z=.33*raised-.37*Math.max(0,cos(p))*walking;
  }
  if(intro)return;
  const foot=left.RightFoot.getWorldPosition(V()),knee=left.RightLeg.getWorldPosition(V());
  const hit=foot.lerp(knee,.28).add(V(.039,0,.036));
  const start=V(x-.196,.461,1.459);
  stream.visible=t>.33&&t<.91;
  drops.forEach((d,i)=>{
   const z=(f.at*4+i/9)%1;
   d.visible=t>.46;
   d.position.copy(hit).add(V(.05*z*Math.abs(sin(i)),.03*sin(z*PI)-.104*z*z,.057*z*cos(i)));
  });
  beads.forEach((bead,i)=>{
   const u=(i+((f.at*27)%1))/beads.length;
   bead.visible=u<(t-.33)*9&&u>(t-.8)*9;
   bead.position.lerpVectors(start,hit,u);bead.position.y+=.136*u*(1-u);
   bead.scale.set(.008,.0048,.0042);bead.rotation.z=-.51*u;
  });
    if(f.cut==='dogExit')return {lens:[[.3,2.25,5.5],[0,1.7,.75],63,-.06,1],points:[]};
    if(f.cut==='flinch')return;
  return {lens:[[.20,.56,3.63],[.24,.506,1.357],49,-.072,.9],
   points:[[-.18,.17,1.48],[.86+.36*exit,.915,1.35]]};
 }
}
