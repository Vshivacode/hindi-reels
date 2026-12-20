import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
// Original transit vignette: a stylized bus, road and moving landmarks.
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:0.8});
function mesh(p,g,m,pos){const o=new T.Mesh(g,m); o.position.set(...pos); o.castShadow=true; o.receiveShadow=true; p.add(o); return o;}
function box(p,pos,size,m){return mesh(p,new T.BoxGeometry(...size),m,pos);}
export function makeTransit(){
    const root=new T.Group(), bus=new T.Group(), wheels=[], landmarks=[];
    const road=mat(0x414d50), curb=mat(0xd7c5a4), body=mat(0xe6ac35), trim=mat(0x216e70), glass=mat(0x9dd3d1), rubber=mat(0x222c31), metal=mat(0xd9e3dd);
    box(root,[0,-0.08,0],[24,0.16,20],road);
    box(root,[0,-0.01,-3.2],[24,0.2,1.4],curb);
    for(let i=0;i<12;i++){const dash=box(root,[-11+i*2,0.015,1.85],[0.95,0.03,0.09],metal);landmarks.push({obj:dash,base:-11+i*2,span:24});}
    root.add(bus); bus.position.set(0,0,0);
    box(bus,[0,1.18,0],[4.1,1.35,1.35],body);
    box(bus,[0,0.55,0],[4.2,0.25,1.4],trim);
    box(bus,[-0.05,1.9,0],[3.95,0.12,1.3],metal);
    for(let i=0;i<4;i++) box(bus,[-1.38+i*0.78,1.43,0.681],[0.64,0.57,0.02],glass);
    box(bus,[1.76,1.46,0.681],[0.38,0.62,0.02],glass);
    box(bus,[2.057,1.45,0],[0.025,0.60,1.05],glass);
    box(bus,[2.07,0.82,-0.48],[0.04,0.15,0.2],metal); box(bus,[2.07,0.82,0.48],[0.04,0.15,0.2],metal);
    box(bus,[0,0.89,0.69],[3.75,0.09,0.025],trim);
    for(const x of [-1.32,1.28]) for(const z of [-0.72,0.72]){const w=new T.Group();w.position.set(x,0.38,z);bus.add(w);const tire=mesh(w,new T.CylinderGeometry(0.36,0.36,0.18,24),rubber,[0,0,0]);tire.rotation.x=Math.PI/2;const hub=mesh(w,new T.CylinderGeometry(0.16,0.16,0.19,20),metal,[0,0,0]);hub.rotation.x=Math.PI/2;box(w,[0,0,0.11],[0.24,0.035,0.02],trim);wheels.push(w);}
    const sign=box(bus,[1.1,1.76,0.7],[1.05,0.18,0.03],trim);
    for(let i=0;i<8;i++){const g=new T.Group();const x=-10+i*3;g.position.set(x,0,-4.1);root.add(g);const h=1.5+(i%3)*0.5;box(g,[0,h/2,0],[1.65,h,0.7],mat([0xbcc9b2,0xd9b69c,0xc9d3c8][i%3]));box(g,[0,h+0.06,0],[1.8,0.12,0.8],trim);for(let j=0;j<2;j++)box(g,[-0.48+j*0.9,h*0.65,0.36],[0.46,0.54,0.03],glass);landmarks.push({obj:g,base:x,span:24});}
    function update(t){bus.position.y=0.025*Math.sin(t*8);for(const w of wheels)w.rotation.z=-t*3.5;for(const l of landmarks)l.obj.position.x=((l.base-t*2+12)%l.span+l.span)%l.span-12;}
    return {root,update};
}