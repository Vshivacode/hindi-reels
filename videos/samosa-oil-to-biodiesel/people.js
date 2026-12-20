import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
// Original cast for the collection story: independently modeled, not loaded from earlier films.
const mat=(color,roughness=0.85)=>new T.MeshStandardMaterial({color,roughness});
function ell(p,pos,scale,m){ const o=new T.Mesh(new T.SphereGeometry(1,32,20),m); o.position.set(...pos); o.scale.set(...scale); o.castShadow=true; o.receiveShadow=true; p.add(o); return o; }
function block(p,pos,size,m){ const o=new T.Mesh(new T.BoxGeometry(...size),m); o.position.set(...pos); o.castShadow=true; o.receiveShadow=true; p.add(o); return o; }
export function makePerson(kind='vendor') {
    const vendor=kind==='vendor', root=new T.Group(), rig=new T.Group(); root.add(rig);
    const skin=mat(vendor?0xad6845:0x805339), hair=mat(0x252120), shirt=mat(vendor?0xe1a55e:0x3b6f82), pants=mat(vendor?0x504945:0x293f52), shoes=mat(0x372b26), detail=mat(vendor?0x287c78:0xd2a043), white=mat(0xfff2df), pupil=mat(0x17191a,0.4);
    ell(rig,[0,1.16,0],[0.34,0.43,0.21],shirt); ell(rig,[0,0.87,0],[0.28,0.19,0.18],pants); block(rig,[0,0.91,0.18],[0.52,0.075,0.06],detail);
    const head=new T.Group(); head.position.set(0,1.65,0); rig.add(head); ell(head,[0,0,0],[0.25,0.29,0.215],skin); ell(head,[0,0.23,-0.025],[0.25,0.12,0.21],hair);
    for(const x of [-0.25,0.25]) ell(head,[x,0,0],[0.055,0.085,0.05],skin);
    for(const x of [-0.105,0.105]) { ell(head,[x,0.04,0.19],[0.065,0.05,0.03],white); ell(head,[x,0.04,0.219],[0.027,0.033,0.014],pupil); ell(head,[x-0.008,0.052,0.232],[0.009,0.009,0.006],white); ell(head,[x,0.125,0.185],[0.075,0.018,0.02],hair); }
    ell(head,[0,-0.035,0.215],[0.055,0.075,0.055],skin); ell(head,[0,-0.14,0.205],[0.105,0.024,0.018],hair);
    if(vendor) { ell(head,[-0.055,-0.105,0.213],[0.075,0.028,0.02],hair); ell(head,[0.055,-0.105,0.213],[0.075,0.028,0.02],hair); ell(head,[0,0.30,0],[0.28,0.065,0.23],detail); }
    else { block(rig,[0.19,1.22,0.19],[0.10,0.12,0.025],detail); block(rig,[0.19,1.22,0.21],[0.055,0.02,0.01],white); }
    const arms=[]; for(const side of [-1,1]) { const a=new T.Group(); a.position.set(side*0.32,1.39,0); rig.add(a); ell(a,[side*0.045,-0.15,0],[0.13,0.23,0.13],shirt); ell(a,[side*0.075,-0.39,0],[0.085,0.19,0.085],skin); ell(a,[side*0.075,-0.56,0],[0.10,0.11,0.075],skin); arms.push(a); }
    const legs=[]; for(const side of [-1,1]) { const l=new T.Group(); l.position.set(side*0.15,0.82,0); rig.add(l); ell(l,[0,-0.23,0],[0.13,0.27,0.13],pants); ell(l,[0,-0.51,0],[0.105,0.22,0.105],pants); ell(l,[0,-0.72,0.07],[0.13,0.09,0.20],shoes); legs.push(l); }
    function pose(t,action='idle') { const w=action==='walk'?Math.sin(t*7):0; rig.position.y=action==='walk'?0.025+0.025*Math.cos(t*14):0.012*Math.sin(t*2); head.rotation.z=0.035*Math.sin(t*1.7); head.rotation.x=action==='offer'?0.12:0; legs[0].rotation.x=w*0.36; legs[1].rotation.x=-w*0.36;
        arms[0].rotation.x=-w*0.28; arms[1].rotation.x=action==='offer'?-1.05:action==='point'?-1.4:w*0.28; arms[0].rotation.z=0.1; arms[1].rotation.z=action==='point'?-0.35:-0.1; }
        return {root,pose}; }