import {actors} from './cast.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export async function market(low){
const fast=low&&new URLSearchParams(location.search).has('live');
const scene=new T.Scene();
scene.background=new T.Color(0xffe9c2);scene.fog=new T.FogExp2(0xffdbaf,.043);
const V=(...p)=>new T.Vector3(...p),PI=Math.PI,{sin,cos}=Math;
let seed=223;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const l=new T.TextureLoader(),loader=new GLTFLoader(),M=new Map(),groups=new Map();
const hdr=await new HDRLoader().loadAsync('assets/sunset.hdr');hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.43;
function mat(c,metalness=0,roughness=.77){if(typeof c==='object')return c;if(!M.has(c))M.set(c,new T.MeshStandardMaterial({color:c,metalness,roughness}));return M.get(c)}
const brass=mat(0xba7430,.77,.38),gold=mat(0xffb937,.83,.235),cream=0xf6dfac,red=0x9b2817,iron=mat(0x372c27,.51,.57);
const maps={};
await Promise.all(['blue_plaster_weathered','clay_plaster','brick_wall_001','cobblestone_floor_03','oak_wood_planks','red_plaster_weathered'].map(async (s,i)=>{
 const [map,normalMap,p]=await Promise.all(['Diffuse','nor_gl','arm'].map(k=>l.loadAsync('assets/'+s+k+'.jpg')));
 map.colorSpace=T.SRGBColorSpace;
 for(const t of [map,normalMap,p]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
 maps[i]=new T.MeshStandardMaterial({map,normalMap,roughnessMap:p,aoMap:p,aoMapIntensity:.68,color:[0xcfc9ac,0xffdfb1,0xe4b692,0xc2a184,0x815039,0xffddbc][i]});
}));
const [blue,lime,brick,road,wood,rust]=Object.values(maps);
function shape(g,x,y,z,c,rx=0,ry=0,rz=0){
 const m=mat(c);if(g.index)g=g.toNonIndexed();g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
 if(m.normalMap){const {position:p,normal:n,uv}=g.attributes,s=m===wood?1.35:m===road?.42:.5;
 for(let i=0;i<p.count;i++){let a=Math.abs(n.getX(i))>.65,b=Math.abs(n.getY(i))>.65;uv.setXY(i,(a?p.getZ(i):p.getX(i))*s,(b?p.getZ(i):p.getY(i))*s)}}
 const batch=fast?m.uuid+'_'+Math.floor((x+1.9)/3.8)+'_'+Math.floor(z/3):m;
 if(!groups.has(batch))groups.set(batch,{m,gs:[]});groups.get(batch).gs.push(g);
}
function box(x,y,z,w,h,d,c,bev=0,r=0){shape(bev&&!fast?new RoundedBoxGeometry(w,h,d,1,bev):new T.BoxGeometry(w,h,d),x,y,z,c,0,0,r)}
function tube(x,y,z,r,h,c,top=r){shape(new T.CylinderGeometry(top,r,h,fast?10:24),x,y,z,c)}
function ball(x,y,z,r,c,a=1,b=1){shape(new T.SphereGeometry(r,fast?6:10,fast?4:7).scale(a,b,1),x,y,z,c)}
function ring(x,y,z,r,t,c,rx=0,ry=0){shape(new T.TorusGeometry(r,t,fast?4:7,fast?16:36),x,y,z,c,rx,ry)}
function line(points,r,c){shape(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),Math.max(5,points.length*2),r,5,false),0,0,0,c)}
function print(s,sub,bg,fg=cream){
 const el=document.createElement('canvas');el.width=1536;el.height=384;const a=el.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,1536,384);a.strokeStyle='#efba65';a.lineWidth=5;
 for(let i of [10,23])a.strokeRect(i,i,1536-i*2,384-i*2);a.fillStyle='#fff1c7';a.textAlign='center';a.font='bold 165px Nirmala UI';a.fillText(s,768,212,1370);a.font='bold 63px Nirmala UI';a.fillText(sub,768,326,1350);
 for(let i=0;i<15500;i++){a.fillStyle=rand()<.5?'#441d1628':'#ecd5ae32';a.fillRect(rand()*1536,rand()*384,rand()*4,rand()*3)}
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshStandardMaterial({map})
}
function sign(x,y,z,w,h,m,back=false){shape(new T.PlaneGeometry(w,h),x,y,z,m,0,back?PI:0)}
const boards=[print('Pura Scene Sarraf','Sona  •  Chandi  •  @pura_scene','#791c15'),print('Shankar Chai','Kulhad Chai  •  Garam Samose','#10423b'),print('Gupta Mishtan','Desi Ghee Ki Mithai','#a83e14'),print('Pura Scene Vastra','Saree  •  Chunri  •  @pura_scene','#213a60')];
function garland(x,y,z,w,h){
 for(let i=0;i<=w*23;i++){let u=i/(w*23);const a=x+w*u,b=y-h*sin(PI*u);ball(a,b,z,.035+rand()*.011,i%9<2?red:i%3?0xff9c0e:0xf56307);if(i%4===0)ball(a,b-.059,z,.021,0x38591c,.6,2.4)}
}
function pot(x,y,z,r,c){
 const ps=[[0,0],[.51,0],[.84,.29],[1,.75],[.99,1],[.82,1.28],[.5,1.45],[.5,1.62],[.62,1.68],[.58,1.74],[.44,1.73],[.36,1.35],[0,1.15]];
 shape(new T.LatheGeometry(ps.map(p=>new T.Vector2(p[0]*r,p[1]*r)),28),x,y,z,c);
 for(let h of [.71,.83,1.08])ring(x,y+r*h,z,.99*r,.018*r,brass,PI/2)
}
function building(x,i){
 const m=[lime,blue,rust,brick][i],h=6.3+rand()*1.8;
 box(x, .08,0,3.78,.16,3.24,road);box(x,h/2+1.55,-1.06,3.79,h-3.1,3.76,m);
 box(x,1.54,-1.54,3.79,3.1,.2,brick);
 for(let side of [-1,1]){
  let a=x+side*1.72;box(a,1.57,-.32,.37,3.14,2.38,m);
  box(a,1.37,.92,.18,2.43,.18,wood,.012);
  for(let j=0;j<5;j++)box(a,2.3+j*.057,.945,.22+j*.052,.056,.28+j*.06,wood,.008);
  for(let j=0;j<13;j++)ball(a,.32+j*.15,1.028,.026,brass);
  for(let j=0;j<4;j++)box(x+side*(1.28+j*.068),1.37,.79,.067,2.31,.142,i?wood:0x553121,.008);
 }
 box(x,2.936,.91,3.64,.84,.18,wood);sign(x,2.93,1.009,3.51,.77,boards[i]);
 for(let j=0;j<3;j++)garland(x-1.58+j*1.05,2.557,1.078,1.05,.136+rand()*.1)
 box(x,3.425,1,3.82,.115,1.06,wood);
 for(let j=-21;j<=21;j++)shape(new T.CylinderGeometry(.054,.058,1.2,10,1,true,0,PI),x+j*.089,3.464,1.02,j%3?0x994526:0x833623,PI/2+.13);
 for(let a of [x-.92,x+.92]){
  box(a,4.87,.841,1.23,2,.09,wood);
  for(let j=-6;j<=6;j++)box(a+j*.083,4.83,.908,.078,1.83,.067,i%2?wood:blue,.005);
  for(let j of [-1,1])box(a,4.84+j*.645,.96,1.13,.08,.065,wood);
  box(a,5.96,1.054,1.6,.127,.72,wood);
  for(let j=-3;j<=3;j++)box(a+j*.197,5.815,1,.095,.22,.39,wood,.01)
 }
 box(x,3.82,1.073,3.79,.142,1.08,m);
 for(let j=-12;j<=12;j++){const u=x+j*.146;tube(u,4.27,1.546,.017,.8,iron);ball(u,4.24,1.546,.048,wood,1,2.1)}
 box(x,4.69,1.546,3.79,.077,.08,wood,.01);
 for(let j=0;j<3;j++)box(x-.92+j*.66,4.38,1.602,.55,.61+rand()*.3,.03,[red,0xdea331,0x247474][(j+i)%3],.01)
 if(i){for(let j=0;j<43;j++)box(x,.19+j*.054,.64,3.01,.052,.088,i===1?0x26655f:0x653b2b,.008)}
}
for(let i=-3;i<=3;i++)building(i*3.8,i===0?0:i<0?1:2);
box(0,-.065,4.69,34,.13,8.1,road);
for(let i=-3;i<=3;i++){
 let x=i*3.8;box(x,3.28,8.9,3.8,6.56,2.08,[lime,rust,blue][(i+3)%3]);
 sign(x,2.61,7.84,3.54,.82,boards[(i+5)%4],true);
 for(let j=0;j<28;j++)box(x, .05+j*.077,7.81,3.35,.072,.07,0x1c534f);
 for(let j=0;j<4;j++)box(x-1.38+j*.92,4.54,7.8,.785,1.91,.23,wood)
}
for(let i=0;i<6;i++)line([[-12,6+i*.04,2],[-5,4.93+i*.12,2.2],[1,5.05+i*.15,2.23],[5,5.88+i*.04,2.1],[13,4.8,2]],.009,iron)
for(let x of [-3.2,3.55]){
 tube(x,2.96,1.88,.077,5.92,wood);box(x,5.74,1.88,.66,.089,.12,iron);
 for(let j=0;j<3;j++)tube(x-.24+j*.24,5.87,1.88,.046,.2,cream);
}
const velvet=mat(0x771224,0,.91),black=mat(0x172122),teal=mat(0x075348,.36,.26);
box(0,1.275,-1.28,3.08,2.35,.21,wood);
box(0,2.69,-.16,3.37,.12,2.55,wood);
function bust(x,y,z,m){
 shape(new T.LatheGeometry([[0,0],[.118,0],[.122,.021],[.097,.036],[.123,.156],[.156,.192],[.148,.217],[.068,.257],[.062,.31],[0,.31]].map(p=>new T.Vector2(...p)),28).scale(1,1,.59),x,y,z,m);
 for(let i=0;i<3;i++){
 let p=[];for(let j=-14;j<=14;j++){let t=j/14,u=x+.086*t,h=y+.092+.021*i+.154*t*t,d=z+.08-.027*t*t;p.push([u,h,d]);if(j%2===0)ball(u,h,d,.005,gold)}
 line(p,.0022,gold)
 }
 ring(x,y+.071,z+.084,.025,.0045,gold);ball(x,y+.071,z+.087,.019,teal,.85,1.1);
 for(let j=-2;j<=2;j++)ball(x+j*.009,y+.036+.002*j*j,z+.083,.0045,cream)
}
for(let j=0;j<4;j++){
 let y=.666+j*.446;box(0,y,-.962,3.1,.038,.48,wood,.006);box(0,y,-.71,3.12,.009,.012,brass);
 for(let i=-3;i<=3;i++)bust(i*.407,y+.021,-.898,(i+j)%2?velvet:black)
}
for(let x of [-1.52,-.6,.6,1.52]){box(x,1.47,-.947,.064,1.99,.513,wood,.006);box(x,1.47,-.678,.009,1.99,.02,brass)}
box(0,.652,.52,3.11,.985,.61,wood,.025);
for(let i=-3;i<=3;i++){
 let x=.422*i;box(x,.654,.836,.404,.771,.048,wood,.018);box(x,.654,.872,.342,.698,.031,0x522818,.011);
 for(let y of [.485,.837]){ring(x,y,.898,.096,.006,brass);for(let j=0;j<12;j++){const a=j*PI/6;ball(x+.073*cos(a),y+.073*sin(a),.905,.014,brass)}ball(x,y,.906,.034,gold)}
}
box(0,1.15,.52,3.2,.058,.71,wood,.01);box(0,1.184,.534,2.94,.013,.587,velvet,.005);
{
 const logo=await l.loadAsync('assets/pura.jpg');
 const c=document.createElement('canvas');c.width=320;c.height=216;
 c.getContext('2d').drawImage(logo.image,380,590,1280,860,0,0,320,216);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 box(.24,1.192,.71,.16,.002,.108,new T.MeshStandardMaterial({map,roughness:.7}));
 // Desi Indian carved wood & brass A-frame shop standee with the logo.
 const stand=new T.Group();stand.position.set(1.02,.16,1.45);stand.rotation.y=-.34;scene.add(stand);
 const darkWood=mat(0x4a2512,0,.62),maroon=mat(0x6b1811,0,.72),panel=new T.Group();
 panel.position.set(0,.44,.04);panel.rotation.x=-.18;stand.add(panel);
 // Carved side posts with turned brass finials and feet
 for(const sx of [-.20,.20]){
  const post=new T.Mesh(new T.BoxGeometry(.034,.84,.034),darkWood);post.position.set(sx,-.02,0);post.castShadow=true;panel.add(post);
  const foot=new T.Mesh(new T.SphereGeometry(.024,10,8),brass);foot.position.set(sx,-.43,0);panel.add(foot);
  const finial=new T.Mesh(new T.SphereGeometry(.025,10,8),brass);finial.position.set(sx,.42,0);panel.add(finial);
 }
 // Carved top rail, center divider, and bottom rail
 for(const [by,bh] of [[.36,.048],[.01,.032],[-.24,.042]]){
  const bar=new T.Mesh(new T.BoxGeometry(.44,bh,.03),darkWood);bar.position.set(0,by,0);bar.castShadow=true;panel.add(bar);
 }
 // Ornate brass crest at top
 const crest=new T.Mesh(new T.BoxGeometry(.22,.028,.024),brass);crest.position.set(0,.395,0);panel.add(crest);
 const crestGem=new T.Mesh(new T.SphereGeometry(.022,10,8),brass);crestGem.position.set(0,.42,0);panel.add(crestGem);
 // Upper logo panel with brass frame (cleanly separated in Z to avoid z-fighting)
 const backBoard=new T.Mesh(new T.BoxGeometry(.38,.29,.020),darkWood);backBoard.position.set(0,.185,-.002);backBoard.castShadow=true;panel.add(backBoard);
 const trim=new T.Mesh(new T.BoxGeometry(.355,.25,.018),brass);trim.position.set(0,.185,.003);panel.add(trim);
 const card=new T.Mesh(new T.PlaneGeometry(.332,.224),new T.MeshStandardMaterial({map,roughness:.65}));
 card.position.set(0,.185,.015);panel.add(card);
 // Lower decorative maroon & brass-stud panel matching the shop counter
 const lowerPanel=new T.Mesh(new T.BoxGeometry(.36,.21,.018),maroon);lowerPanel.position.set(0,-.115,0);lowerPanel.castShadow=true;panel.add(lowerPanel);
 const medallion=new T.Mesh(new T.TorusGeometry(.045,.006,6,18),brass);medallion.position.set(0,-.115,.012);panel.add(medallion);
 const stud=new T.Mesh(new T.SphereGeometry(.016,8,6),gold);stud.position.set(0,-.115,.014);panel.add(stud);
 // Solid rear A-frame support legs + cross brace
 const rear=new T.Group();rear.position.set(0,.38,-.06);rear.rotation.x=.32;stand.add(rear);
 for(const sx of [-.16,.16]){
  const leg=new T.Mesh(new T.BoxGeometry(.03,.76,.028),darkWood);leg.position.set(sx,-.02,0);leg.castShadow=true;rear.add(leg);
 }
 const brace=new T.Mesh(new T.BoxGeometry(.34,.032,.024),darkWood);brace.position.set(0,-.18,0);rear.add(brace);
}
for(let x of [-.43,.45]){
 box(x,1.28,.549,.31,.075,.076,black,.032);
 for(let i=-10;i<=10;i++)ring(x+.013*i,1.28,.549,.05,i%3?.005:.004,i%3?gold:brass,0,PI/2);
 for(let s of [-1,1])box(x+s*.12,1.236,.549,.018,.089,.069,brass,.004)
}
for(let i=0;i<4;i++){box(-.907,1.214+i*.033,.47,.31,.032,.199,i%2?red:teal,.004);box(-.907,1.214+i*.033,.475,.306,.024,.199,cream)}
for(let x of [-1.236,1.226]){pot(x,1.192,.5,.092,brass);for(let j=0;j<18;j++){let a=j*2.4;ball(x+.065*cos(a),1.387+rand()*.064,.5+.061*sin(a),.036,j%4?0xff8d00:red)}}
for(let x of [-.78,.76]){line([[x,2.65,.216],[x,2.294,.216]],.004,iron);tube(x,2.26,.216,.101,.092,brass,.032);ball(x,2.189,.216,.032,new T.MeshBasicMaterial({color:0xffe4aa}));let lamp=new T.PointLight(0xffb961,1.3,2.7);lamp.position.set(x,2.138,.216);scene.add(lamp)}
for(let s of [-1,1]){
 let x=s*1.307;pot(x,.16,1.19,.165,0xa24020);
 for(let j=0;j<28;j++){let a=j*2.4;let h=.2+rand()*.25;shape(new T.SphereGeometry(.062,7,6).scale(1,h/.11,.28),x+.13*cos(a),.517+h*.27,1.19+.13*sin(a),[0x427828,0x68852b,0x254718][j%3],.78,-a+PI/2)}
}
for(let x of [-2.57,2.88]){
 for(let dx of [-.51,.51]){ring(x+dx,.37,2.246,.353,.026,iron);ring(x+dx,.37,2.246,.322,.012,brass);
 for(let j=0;j<12;j++)line([[x+dx,.37,2.246],[x+dx+.321*cos(j*.524),.37+.321*sin(j*.524),2.246]],.005,iron)}
 box(x,.762,1.899,1.53,.12,.81,wood);box(x,.845,2.303,1.55,.137,.041,blue);
 for(let j=0;j<125;j++){let u=rand()-.5,v=rand()-.5;ball(x+u*1.37,.909+rand()*.086-.16*u*u,1.899+v*.63,.057,[0xeca41b,0xba3313,0x709b1e][Math.floor((u+.5)*3)],1,.87)}
}
for(let i=0;i<330;i++){
 let x=rand()*12-6,z=1.645+rand()*4;
 shape(new T.IcosahedronGeometry(.012+rand()*.017).scale(1,.09,.48),x,.005,z,[0xa85d28,0xae8827,0x584527,0xda7817][i%4],0,rand()*PI)
}
for(let x of [-4.1,4.25]){
 const z=x<0?3.42:5.76;
 line([[x,0,z],[x+.18,1.55,z],[x,3.8,z],[x*.63,5.22,z]],.17,wood);
 for(let i=0;i<14;i++){
 let p=x+(rand()-.5)*5,q=z+(rand()-.5)*4,h=3.79+rand()*2;
 line([[x,2.21,z],[x+(p-x)*.55,3.57,(q+z)/2],[p,h,q]],.056,wood);
 for(let j=0;j<144;j++)shape(new T.IcosahedronGeometry(.131).scale(.5,.21,1.5),p+rand()*1.9-1,h+rand()-.46,q+rand()*1.8-.9,[0x2f5a23,0x456c24,0x799634,0x384a15][j%4],rand(),rand()*6,rand());
 }
}
for(let x of [-2.31,2.32]){
 for(let j=0;j<4;j++){
 let y=.3+j*.26;box(x,y,1.41,.66,.245,.42,wood,.01);
 for(let a=0;a<3;a++)box(x,y-.09+a*.085,1.642,.62,.053,.019,0xb0783e);
 for(let a of [-1,1])box(x+.295*a,y,1.655,.048,.24,.021,wood)
 }
}
for(let i=0;i<4;i++){
 const u=1.26+i*.068;pot(u,1.19,.706,.023,brass)
}
for(let x of [-.19,.21]){
 for(let i=0;i<3;i++)ring(x,.553+ .649+i*.008,.64,.036,.0036,gold,PI/2);
}
for(let i=0;i<46;i++){let a=i*.134;ball(.024+.13*cos(a),1.198,.69+.063*sin(a),.005,i%5?cream:gold)}
for(let j=0;j<5;j++){
 const x=-8+4*j;
 line([[x,4.18,1],[x+.77,3.79,4.36],[x+1.6,4.45,7.88]],.005,iron)
 for(let i=0;i<21;i++){
 let u=i/20;
 let y=4.18+.27*u-.54*sin(PI*u);
 shape(new T.ConeGeometry(.126,.285,3),x+1.6*u,y-.12,1+u*6.88,[red,0xe29a26,0xcf5322][i%3],PI,.43)
 }
}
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

for(let {m,gs} of groups.values()){
 const mesh=new T.Mesh(mergeGeometries(gs),m);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);gs.forEach(g=>g.dispose())
}
groups.clear()

const {act,cast}=await actors(scene);
const sun=new T.DirectionalLight(0xffdb9c,3.12);sun.position.set(-4.2,6.82,6.51);sun.castShadow=true;sun.shadow.mapSize.set(low?768:2048,low?768:2048);Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.3,far:21});sun.shadow.normalBias=.003;sun.shadow.bias=-.00017;scene.add(sun,sun.target);
scene.add(new T.HemisphereLight(0xffefd9,0xc38c67,1.04));
const fill=new T.PointLight(0xffdec1,1.78,3.6);fill.position.set(-.5,1.96,1.01);scene.add(fill);

return {scene,cast,play:(t,clock,voice)=>{act(t,clock,voice);environment(clock)}}
}
