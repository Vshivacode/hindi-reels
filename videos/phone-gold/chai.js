import * as T from 'three';
const V=(...p)=>new T.Vector3(...p),{sin,cos,PI}=Math;
const smooth=(v,a,b)=>T.MathUtils.smoothstep(v,a,b);
export function chaiLane(scene){
 const group=(parent,...p)=>{const g=new T.Group();parent.add(g);g.position.set(...p);return g};
 const root=group(scene,.65,.005,2.16);
 const ginger=0xba6129,cream=0xffdfb6,stripe=0x763418;
 const mat=new Map(),sphere=new T.SphereGeometry(1,22,15);
 function mesh(parent,geo,color,x,y,z){
  if(!mat.has(color))mat.set(color,new T.MeshStandardMaterial({color,roughness:.81}));
  const m=new T.Mesh(geo,mat.get(color));m.position.set(x,y,z);parent.add(m);m.castShadow=m.receiveShadow=true;return m
 }
 function oval(g,c,x,y,z,w,h,d){
  const o=mesh(g,sphere,c,x,y,z);o.scale.set(w,h,d);return o
 }
 function tube(g,c,r,...pts){
  return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),22,r,7,false),c,0,0,0)
 }
 const cat=group(root,0,0,0),body=group(cat,0,.196,0);
 oval(body,ginger,0,0,0,.189,.094,.076);
 oval(body,cream,.056,-.03,0,.131,.068,.065);
 oval(body,ginger,-.128,.007,0,.093,.099,.08);
 oval(body,ginger,.133,.037,0,.075,.104,.074).rotation.z=-.41;
 for(let i=-3;i<=3;i++){
  const x=i*.04,k=Math.sqrt(1-(x/.19)**2);
  tube(body,stripe,.0046,[x-.016,.014,-.073*k],[x,.071*k,-.053*k],[x+.009,.094*k,0],[x,.071*k,.053*k],[x-.016,.014,.073*k]);
 }
 const tail=group(body,-.182,.024,0);
 tube(tail,ginger,.014,[0,0,0],[-.088,.076,.008],[-.114,.219,.04],[-.077,.276,.065],[-.04,.26,.062]);
 oval(tail,cream,-.043,.262,.063,.017,.017,.016);
 const head=group(body,.178,.096,0);
 oval(head,ginger,0,0,0,.072,.073,.076);
 for(const side of [-1,1]){
  const ear=mesh(head,new T.ConeGeometry(.037,.088,5),ginger,-.014,.062,.045*side);
  ear.rotation.x=side*.35;ear.scale.x=.55;
  oval(head,0xd69075,.001,.072,.048*side,.006,.024,.014).rotation.x=side*.36;
  oval(head,cream,.059,-.022,.017*side,.025,.023,.024);
  oval(head,0xc6b557,.06,.01,.034*side,.012,.014,.014);
  oval(head,0x231812,.07,.011,.036*side,.005,.012,.005);
  oval(head,0xfff6e3,.074,.018,.038*side,.002,.003,.002);
  for(let i=-1;i<=1;i++)tube(head,cream,.00067,[.072,-.022,.026*side],[.081,-.019+i*.008,.062*side],[.067,-.025+i*.018,.104*side]);
  for(let i=0;i<2;i++)tube(head,stripe,.003,[.035,.052-i*.011,.034*side],[.014,.041-i*.013,.059*side],[-.022,.024-i*.013,.068*side]);
 }
 oval(head,0x75443a,.084,-.013,0,.006,.007,.01);
 const legs=[];
 for(const front of [-1,1])for(const side of [-1,1]){
  const leg=group(cat,front*.126,.197,side*.046);
  oval(leg,ginger,0,-.041,0,.042,.078,.033);
  oval(leg,ginger,-.004,-.122,0,.021,.069,.022);
  oval(leg,cream,.008,-.178,0,.034,.019,.022);
  legs.push({leg,front,side});
 }
 // Fluted terracotta kulhad, tea and a jeera biscuit on a chipped saucer.
 const cup=group(root,.286,0,-.087);
 const clay=[[0,.002],[.036,.002],[.04,.014],[.044,.02],[.043,.027],[.053,.081],[.057,.085],[.056,.093],[.049,.093],[.043,.068],[0,.066]];
 mesh(cup,new T.LatheGeometry(clay.map(p=>new T.Vector2(...p)),38),0xa94f28,0,0,0);
 mesh(cup,new T.CylinderGeometry(.048,.048,.001,32),0x9b5624,0,.083,0);
 for(let j=0;j<3;j++){
  const ridge=mesh(cup,new T.TorusGeometry(.051+j*.001,.0018,6,36),0xcd7647,0,.068+j*.006,0);
  ridge.rotation.x=PI/2;
 }
 const saucer=mesh(root,new T.CylinderGeometry(.075,.055,.014,32),0xede0bd,.245,.008,.06);
 const biscuit=group(root,.245,.021,.06);
 mesh(biscuit,new T.CylinderGeometry(.036,.036,.01,28),0xda9138,0,0,0);
 for(let j=0;j<12;j++)oval(biscuit,0x8d471e,.025*cos(2.4*j),.005,.019*sin(2.4*j),.001,.001,.003).rotation.y=j;
 return f=>{
  const theft=f.cut==='theft';
  root.visible=theft||f.cut==='cat';
  if(!root.visible)return;
  const v=f.v,walk=theft?1-smooth(v,0,.2)+smooth(v,.6,.92):1;
  const dip=theft?smooth(v,.04,.43)-smooth(v,.49,.8):0;
  cat.position.x=theft?-.077+.049*smooth(v,0,.18)-.185*smooth(v,.62,1):-.54+.533*v;
  const phase=cat.position.x*32;
  body.position.y=.196+.008*cos(phase*2)*walk-.025*dip;
  body.rotation.z=-.33*dip;
  head.rotation.set(.08*sin(phase),-.23-.36*sin(PI*v),-.08-.54*dip);
  head.position.y=.096-.074*dip;
  head.position.x=.178+.066*dip;
  tail.rotation.x=.43*sin(f.at*4);tail.rotation.z=.17*cos(f.at*4);
  for(const {leg,side,front} of legs){
   const a=phase+(side===1?PI:0)+(front===1?1.82:0);
   leg.rotation.z=.36*sin(a)*walk;leg.position.y=.197+.022*Math.max(0,cos(a))*walk;
  }
  const bite=smooth(v,.42,.49);
  biscuit.position.set(.245,.021,.06);
  if(theft&&bite>0){
   const mouth=root.worldToLocal(head.localToWorld(V(.102,-.04,.008)));
   if(mouth.y<-.002)throw Error('Cat intersects pavement');
   mouth.y=Math.max(.02,mouth.y);biscuit.position.lerp(mouth,bite);
  }
  biscuit.rotation.z=theft?-.6*bite:0;
  const x=cat.position.x+.117;
  return {lens:[[x+.56,.315,3.48],[x+.65,.202,2.16],52,.14,.92],
   points:[[x+.36,.025,2.21],[x+.82,.45,2.19]]};
 }
}
