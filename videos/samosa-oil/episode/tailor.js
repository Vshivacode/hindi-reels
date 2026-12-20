import * as T from 'three';
const fabrics={worker_b:[96,101,108],bus_conductor:[187,163,119],sunil:[106,122,74],raju:[111,147,184],imran:[36,58,94],sheela:[10,103,87],worker_a:[108,115,122],supervisor:[213,225,222],bus_driver:[164,135,92]};
const clamp=(x)=>Math.min(1,Math.max(x,0)),V=(...p)=>new T.Vector3(...p);
const {sin,cos,abs,exp,PI}=Math;
let linen;const fabricCache=new Map();
export function tailor(root,id,preview=false){
 if(!fabrics[id])return;
 let seed=71;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 if(!linen){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=preview?256:512;
  const c=canvas.getContext('2d'),w=canvas.width,pixels=c.createImageData(w,w);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;pixels.data.fill(136+56*(rand()-.5)+16*sin(x*PI/2)*cos(y*PI/3),i,i+3);pixels.data[i+3]=255
  }
  c.putImageData(pixels,0,0);linen=new T.CanvasTexture(canvas);linen.wrapS=linen.wrapT=T.RepeatWrapping;linen.repeat.set(4,4)
 }
 let center;
 root.traverse(o=>{if(o.material?.name.includes('high-poly'))center=new T.Box3().setFromBufferAttribute(o.geometry.attributes.position).getCenter(V())});
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,A=m.name;
  if(A.endsWith('_Shirt')||id==='sheela'&&A.endsWith('_Pant')){
   const g=preview?o.geometry:(o.geometry=o.geometry.clone()),p=g.attributes.position,n=g.attributes.normal;
   const [r,gc,b]=fabrics[id];
   m.color.setRGB(r/255,gc/255,b/255,T.SRGBColorSpace);m.map=null;
   if(!preview){
    m.bumpMap=linen;m.bumpScale=.00055;m.roughness=.87;
    const cols=[];
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     let shade=.89+.11*rand()+.07*cos(120*y+sin(x*30)*2);
     if(id==='imran')shade+=.16*(abs(sin(155*x))>.88)+.12*(abs(sin(154*y))>.83);
     if(id==='sunil')shade+=.08*(sin(318*y)>.73);
     cols.push(shade,shade,shade);
     let crease=.00083*sin(y*81+4*x+sin(x*29)*2)*clamp((center.y-y-.095)*22)+.00028*sin(y*188-x*18);
     p.setXYZ(i,x+n.getX(i)*crease,y+n.getY(i)*crease,z+n.getZ(i)*crease)
    }
    m.vertexColors=true;g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();
   }else{m.roughness=.87;}
   if(['worker_a','worker_b','raju','bus_conductor','sheela','bus_driver','imran'].includes(id)){
    const uv=[];
    for(let i=0;i<p.count;i++)uv.push(.5+p.getX(i),.95+(p.getY(i)-center.y));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));m.color.setHex(0xffffff);
    const fkey=id+(preview?'_lo':'_hi');
    let fmap=fabricCache.get(fkey);
    if(!fmap){
     const cv=document.createElement('canvas');cv.width=cv.height=preview?512:1024;
     const ctx=cv.getContext('2d');if(preview)ctx.scale(.5,.5);
     ctx.fillStyle='rgb('+r+','+gc+','+b+')';ctx.fillRect(0,0,1024,1024);
     if(id.startsWith('worker')||id==='imran'){
      if(id==='imran'){ctx.fillStyle='#459641';ctx.fillRect(349,152,326,625);ctx.fillStyle='#233959';ctx.fillRect(490,150,42,622)}
      for(const y of [298,485]){
       ctx.fillStyle='#f37221';ctx.fillRect(0,y,1024,44);ctx.fillStyle='#dee0d0';ctx.fillRect(0,y+8,1024,28)
      }
     }else if(id==='sheela'){
      ctx.translate(535,180);ctx.rotate(-.48);ctx.fillStyle='#174430';ctx.fillRect(-66,-200,133,1300);
      for(const x of [-61,-54,-40,42,51,60]){ctx.fillStyle='#f1be5c';ctx.fillRect(x,-200,4,1300)}
      for(let y=-190;y<1024;y+=31)for(const x of [-22,15]){ctx.fillStyle='#d4a859';ctx.beginPath();ctx.ellipse(x,y,4,10,.7,0,7);ctx.fill()}
     }else if(id==='raju'){
      for(let i=0;i<1024;i+=38){
       ctx.fillStyle='#ffffff88';ctx.fillRect(i,0,7,1024);ctx.fillRect(0,i,1024,7);
       ctx.fillStyle='#04192760';ctx.fillRect(i+10,0,2,1024);ctx.fillRect(0,i+10,1024,2);
      }
     }else{
      for(const x of [382,560]){ctx.strokeStyle='#584527';ctx.lineWidth=2;ctx.strokeRect(x,264,83,99);ctx.fillStyle='#806339';ctx.fillRect(x,265,83,22)}
     }
     fmap=new T.CanvasTexture(cv);fmap.colorSpace=T.SRGBColorSpace;fabricCache.set(fkey,fmap);
    }
    m.map=fmap;
   }
  }
  const skin=A.endsWith('_Skin');
  if(skin&&!preview){
   const g=o.geometry=o.geometry.clone(),p=g.attributes.position;
   m.color.setRGB(1.06,1.19,1.29);m.roughness=.53;m.bumpMap=linen;m.bumpScale=.00012;
   const cols=[];
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)-center.y,z=p.getZ(i)-center.z,h=abs(x);
    const cheek=exp(-(((h-.043)/.02)**2+((y+.033)/.02)**2))*clamp((z+.025)*45);
    const jaw=clamp((-y-.033)*19)*clamp((y+.147)*24)*clamp((z+.094)*24)*clamp((.098-h)*60);
    const smile=exp(-(((h-.024)/.015)**2+((y+.063)/.017)**2))*clamp((z+.018)*80);
    const brow=exp(-(((h-.03)/.025)**2+((y-.023)/.014)**2))*clamp((z+.027)*50);
    const width={sunil:.068,raju:.14,sheela:-.061,imran:-.046,bus_driver:.077,supervisor:-.05,worker_a:.036,worker_b:.146,bus_conductor:-.04}[id];
    p.setXYZ(i,x*(1+width*jaw)+Math.sign(x)*cheek*width*.025,p.getY(i)+smile*(id==='sunil'||id==='sheela'?.006:-.001)+brow*.002,p.getZ(i)+.002*cheek);
    let tint=.91+.14*rand();
    if(['bus_driver','worker_a','supervisor'].includes(id)&&z>-.024&&y<-.042)tint-=jaw*.22*rand();
    cols.push(tint,tint-.09*cheek,tint-.08*cheek)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(cols,3));m.vertexColors=true;g.computeVertexNormals()
  }else if(skin){
   m.color.setRGB(1.04,1.12,1.18);m.roughness=.55;
  }
 });
}
export function hair(root,id,scene){
 const {sin,cos}=Math;
 let seed=120,rand=()=>((seed=seed*48271%2147483647)/2147483647);
 const pos=[],colors=[];
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||!o.visible)return;
  const a=o.material.name,full=a.includes('short02'),beard=/beard|moustache/.test(a);
  if(!full&&!beard)return;
  const g=o.geometry,p=g.attributes.position;
  o.skeleton?.update();
  const roots=[];
  for(let i=0;i<p.count;i++)roots.push(o.getVertexPosition(i,V()).applyMatrix4(o.matrixWorld));
  for(let j=0;j<(full?17800:7000);j++){
   const r=roots[Math.floor(rand()*p.count)],local=root.worldToLocal(r.clone());
   if(full&&local.y<1.367&&local.z>.061)continue;
   const out=beard?V(0,0,1):V(local.x,local.y-(full?1.365:1.34),local.z-.044).normalize();
   out.applyQuaternion(root.quaternion);
   const dir=V(full?-.9:0,beard?-1:.12,beard?.03:-1).applyQuaternion(root.quaternion).projectOnPlane(out).normalize();
   const shade=new T.Color(rand()<(id==='bus_driver'?.44:.015)?0x988977:[0x150e0a,0x37261c,0x241712][j%3]);
   const l=rand()*(beard?.008:.026)+.002;
   const start=r.clone().add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(.003));
   let prev=start;
   for(let k=1;k<=3;k++){
    const u=k/3,tip=start.clone().addScaledVector(dir,l*u).addScaledVector(out,(beard?.0014:.0045)*sin(2.6*u));
    pos.push(...prev.toArray(),...tip.toArray());colors.push(...shade.toArray(),...shade.toArray());prev=tip
   }
  }
 });
 const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(pos,3));lines.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(pos.length)scene.add(new T.LineSegments(lines,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.65})))
}
