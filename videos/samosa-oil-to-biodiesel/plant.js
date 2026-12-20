import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
// A new, stylized processing room for the oil story.
const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,roughness:0.7,metalness});
function mesh(p,g,m,pos){const o=new T.Mesh(g,m); o.position.set(...pos); o.castShadow=true; o.receiveShadow=true; p.add(o); return o;}
function box(p,pos,size,m){return mesh(p,new T.BoxGeometry(...size),m,pos);}
function cyl(p,pos,r,h,m){return mesh(p,new T.CylinderGeometry(r,r,h,32),m,pos);}
export function makePlant(){
    const root=new T.Group(), floor=mat(0xa8c6bc), wall=mat(0xdce9da), steel=mat(0x647c7a,0.5), ivory=mat(0xf2e8ce), teal=mat(0x236c69), amber=mat(0xe6ad42), dark=mat(0x5d4235);
    const glass=new T.MeshStandardMaterial({color:0xb9e9df,transparent:true,opacity:0.24,depthWrite:false,roughness:0.15});
    box(root,[0,-0.06,0],[8,0.12,5],floor); box(root,[0,1.9,-1.55],[8,3.8,0.15],wall); box(root,[0,0.15,-1.4],[8,0.28,0.1],teal);
    for(const x of [-1.45,0,1.45]) { box(root,[x,0.12,0],[0.95,0.24,0.95],steel); for(const s of [-1,1]) box(root,[x+s*0.35,0.38,0],[0.07,0.57,0.72],steel); }
    cyl(root,[-1.45,1.16,0],0.42,1.4,glass); cyl(root,[-1.45,0.93,0],0.36,0.78,dark); cyl(root,[-1.45,1.9,0],0.45,0.12,steel); cyl(root,[-1.45,0.43,0],0.45,0.12,steel);
    cyl(root,[0,1.2,0],0.5,1.55,ivory); cyl(root,[0,0.43,0],0.53,0.12,steel); cyl(root,[0,1.99,0],0.53,0.13,steel); box(root,[0,1.2,0.5],[0.36,0.5,0.08],teal);
    const rotor=new T.Group(); rotor.position.set(0,2.1,0); root.add(rotor); cyl(rotor,[0,0.12,0],0.08,0.3,steel); box(rotor,[0,0.23,0],[0.48,0.06,0.09],amber);
    cyl(root,[1.45,1.16,0],0.42,1.4,glass); cyl(root,[1.45,0.69,0],0.36,0.35,dark); cyl(root,[1.45,1.23,0],0.36,0.72,amber); cyl(root,[1.45,1.9,0],0.45,0.12,steel); cyl(root,[1.45,0.43,0],0.45,0.12,steel);
    for(const x of [-0.75,0.75]) { const pipe=cyl(root,[x,2.12,0],0.08,1.35,teal); pipe.rotation.z=Math.PI/2; }
    const beads=[]; for(let i=0;i<5;i++){const b=mesh(root,new T.SphereGeometry(0.055,12,8),amber,[-1.45,1,0.25]); beads.push(b);}
    // Symbolic cutaway details: a strainer, molecular motif and settling flecks.
    box(root,[-1.45,1.43,0.43],[0.72,0.035,0.04],steel); for(let i=0;i<5;i++){box(root,[-1.73+i*0.14,1.49,0.43],[0.025,0.12,0.04],steel); mesh(root,new T.IcosahedronGeometry(0.045,0),dark,[-1.72+i*0.13,1.57,0.43]);}
    const molecule=new T.Group(); molecule.position.set(0,1.2,0.65); root.add(molecule); box(molecule,[0,0,0],[0.4,0.04,0.04],steel); box(molecule,[0,0,0],[0.04,0.4,0.04],steel); for(const p of [[-0.2,0,0],[0.2,0,0],[0,0.2,0],[0,-0.2,0]]) mesh(molecule,new T.SphereGeometry(0.09,16,12),amber,p);
    const settling=[]; for(let i=0;i<5;i++){const b=mesh(root,new T.SphereGeometry(0.045,12,8),dark,[1.45,1.4,0.44]); settling.push(b);}
    function pose(t){rotor.rotation.y=t*2; beads.forEach((b,i)=>{b.position.y=0.65+((t*0.2+i*0.21)%1.05); b.position.x=-1.45+0.13*Math.sin(t*2+i);}); molecule.rotation.z=t*0.8; molecule.scale.setScalar(0.9+0.1*Math.sin(t*2)); settling.forEach((b,i)=>{b.position.x=1.45+0.12*Math.sin(i*2); b.position.y=1.55-((t*0.18+i*0.17)%0.85);});}
    return {root,pose};
}