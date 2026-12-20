import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
// Original street kit for the waste-oil story. Dimensions are in scene units.
const mat=(c,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness:0.78,metalness});
function add(p,g,m,pos){ const o=new T.Mesh(g,m); o.position.set(...pos); o.castShadow=true; o.receiveShadow=true; p.add(o); return o; }
function box(p,pos,size,m){return add(p,new T.BoxGeometry(...size),m,pos);}
function cyl(p,pos,top,bottom,h,m,n=32){return add(p,new T.CylinderGeometry(top,bottom,h,n),m,pos);}
export function makeStreet(){
    const root=new T.Group(), wall=mat(0xe8b69d), paving=mat(0xc4a685), teal=mat(0x287b72), cream=mat(0xf5dba8), coral=mat(0xd66f50), metal=mat(0x565c59,0.45), gold=mat(0xd99732);
    box(root,[0,-0.07,0],[8,0.14,6],paving); box(root,[0,1.6,-2.35],[8,3.2,0.18],wall);
    for(const x of [-2.6,2.6]) { box(root,[x,1.55,-2.23],[1.25,1.65,0.08],teal); box(root,[x,1.55,-2.16],[1.06,1.45,0.06],cream); for(const y of [1.1,1.55,2.0]) box(root,[x,y,-2.11],[1.06,0.025,0.03],teal); }
    const cart=new T.Group(); root.add(cart); box(cart,[0,0.63,0],[2.3,0.60,0.88],teal); box(cart,[0,0.99,0],[2.45,0.14,1.02],cream); box(cart,[0,0.55,0.46],[1.95,0.27,0.04],coral);
    for(const x of [-1,1]) { box(cart,[x,1.73,-0.38],[0.06,1.55,0.06],metal); const wheel=cyl(cart,[x,0.23,0.49],0.22,0.22,0.10,metal); wheel.rotation.x=Math.PI/2; cyl(cart,[x,0.23,0.56],0.10,0.10,0.03,cream).rotation.x=Math.PI/2; }
    for(let i=0;i<6;i++) box(cart,[-1.05+i*0.42,2.55,0],[0.42,0.09,1.1],i%2?coral:cream);
    cyl(cart,[-0.58,1.15,0],0.38,0.18,0.20,metal); cyl(cart,[-0.58,1.26,0],0.34,0.34,0.02,gold);
    box(cart,[0.52,1.09,0],[0.72,0.05,0.55],metal); for(const x of [0.28,0.52,0.76]) { const s=add(cart,new T.ConeGeometry(0.16,0.27,3),gold,[x,1.24,0]); s.rotation.y=Math.PI/6; }
    const can=new T.Group(); can.position.set(1.65,0,0.35); root.add(can); cyl(can,[0,0.38,0],0.27,0.24,0.76,metal); cyl(can,[0,0.78,0],0.29,0.29,0.05,cream); box(can,[0,0.42,0.26],[0.38,0.18,0.02],teal); const handle=add(can,new T.TorusGeometry(0.22,0.025,8,24,Math.PI),metal,[0,0.8,0]); 
    const vapor=new T.MeshStandardMaterial({color:0xf9e7cd,transparent:true,opacity:0.42,depthWrite:false}); const puffs=[]; for(let i=0;i<5;i++){const p=add(cart,new T.SphereGeometry(0.09,12,8),vapor,[-0.58,1.3,0.05]); p.castShadow=false; puffs.push(p);} return {root,cart,can,pose(t){puffs.forEach((p,i)=>{const q=(t*0.35+i*0.2)%1; p.position.set(-0.58+0.07*Math.sin(t*2+i),1.3+q*0.9,0.05); p.scale.setScalar(0.4+q); p.visible=q<0.92;});}};
}