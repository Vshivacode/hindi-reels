const breeze=[],rotors=[];
for(let x of [-.78,.76]){
 const g=new T.Group();g.position.set(x,2.38,-.39);
 for(let i=0;i<3;i++){
 let blade=new T.Mesh(new T.BoxGeometry(.28,.011,.061),mat(0x382017));blade.rotation.y=i*PI*2/3;blade.position.set(.15*cos(blade.rotation.y),0,-.15*sin(blade.rotation.y));g.add(blade)
 }
 tube(x,2.516,-.39,.008,.273,iron);tube(x,2.372,-.39,.062,.041,brass);scene.add(g);rotors.push(g)
}
function environment(t){for(let g of rotors)g.rotation.y=t*5.8;for(let g of breeze)g.rotation.z=.052*sin(2.32*t+g.position.x)}
function leavesAt(parent,x,y,z,spread,num,hang=false){
 const palette=[0x274720,0x416222,0x67852a,0x6f902e,0x8c9a31];
 const verts=[],colors=[],norm=[],tmp=new T.Vector3(),c=new T.Color();
 for(let i=0;i<num;i++){
  let a=rand()*PI*2,r=spread*Math.sqrt(rand()),h=hang?-.54*rand():spread*(rand()-.36),cx=x+r*cos(a),cy=y+h,cz=z+r*sin(a),len=(.07+rand()*.13)*(hang?.67:1.35),w=len*(hang?.24:.21);
  const p=[[0,0,0],[.38*len,.017,w],[.65*len,.018,.78*w],[len,-len*(.17+rand()*.35),0],[.65*len,.017,-.84*w],[.38*len,.016,-w],[.48*len,.032,0]];
  c.set(palette[Math.floor(rand()*5)]).multiplyScalar(.69+.61*rand());
  for(let j=0;j<6;j++)for(let k of [j,6,(j+1)%6]){
   const [u,v,b]=p[k];verts.push(cx+u*cos(a)-b*sin(a),cy+v,cz+u*sin(a)+b*cos(a));colors.push(c.r,c.g,c.b)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}));mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
}
for(let side of [-1,1]){
 const x=side*1.31;leavesAt(scene,x,.81,1.17,.148,125);
 for(let j=0;j<6;j++){
  const root=new T.Group();root.position.set(side*(2.8+.41*j),3.58+.38*sin(j),2.84+.18*j);scene.add(root);
  leavesAt(root,0,0,0,.85,346);breeze.push(root)
 }
}
for(let j=0;j<7;j++){
 let x=(j-3)*3.8;
 for(let s of [-1,1]){
  const a=x+1.48*s;
  pot(a,3.916,1.343,.134,0xab4e29);leavesAt(scene,a,4.23,1.45,.203,85);
  let root=new T.Group();root.position.set(a,4.11,1.605);scene.add(root);leavesAt(root,0,0,0,.071,58,true);breeze.push(root);
  let u=x+s*.919;
  for(let i=0;i<9;i++){
   let a=(i-4)*PI/9;
   box(u+.591*sin(a),5.395+.451*cos(a),1.01,.184,.207,.13,i%2?0xab6d43:0xc2824e,.01,-a)
  }
  for(let i=0;i<6;i++)box(u-.493+i*.192,5.68,1.042,.139,.068,.07,iron,.007)
 }
 for(let i=0;i<12;i++)box(x-1.73+i*.314,3.664,1.33,.14,.285,.44,wood,.02);
 for(let i=0;i<17;i++){
  let u=x-1.74+i*.216;
  box(u,6.12,1.025,.086,.142,.21,wood,.008)
 }
 if(j!==3){
  let k=j%2?1:-1;
  box(x+k*1.065,1.54,.721,.48,.71,.02,print(j%2?'???':'?????','?? ?? ???',j%2?'#8c3d19':'#467953'));
  for(let a=0;a<3;a++)line([[x-1.554,.185,.921+a*.05],[x-1.548,2.314,.921+a*.05],[x-1.578,4.63,.934+a*.05]],.013,iron);
 }
}
for(let j=0;j<3;j++){
 const x=-2.21-.311*j;
 const c=[0xcc7522,0xad2721,0xddaa29][j];
 for(let i=0;i<28;i++){let a=i*.223;ball(x+.111*cos(a),1.189+.11*sin(a),2.215,.028,c,1,1.2)}
}
for(let j=0;j<9;j++){
 const x=-1.18+j*.293;
 const c=[0x5c2f1e,0x8d4f27,0x3c281f][j%3];
 box(x,.239,1.099,.272,.145,.5,c,.008)
}
for(let s of [-1,1]){
 let x=1.09*s;
 for(let j=0;j<3;j++)box(x+.12*s*j,1.258,.54,.101,.134,.12,velvet,.008);
 for(let j=0;j<10;j++){
  let u=x+.03*s*j;ring(u,1.34,.59,.018,.0024,gold);ball(u,1.36,.59,.006,teal)
 }
}
const hanging=[];
for(let i=0;i<5;i++){
 const x=-1.12+.55*i;
 line([[x,2.61,1.052],[x,2.415,1.052]],.0035,brass);
 tube(x,2.383,1.052,.042,.065,brass,.018);ball(x,2.344,1.052,.009,gold)
}
for(let i=0;i<8;i++){
 let x=1.37+(i%2)*.184,z=3.36+Math.floor(i/2)*.401;
 box(x,.009,z,.158,.016,.36,road,.005)
}
for(let j=0;j<6;j++){
 let x=-4+j*1.83;line([[x,5.76,1.5],[x+.19,4.83,4.55],[x+.76,5.9,8.03]],.006,iron)
}
