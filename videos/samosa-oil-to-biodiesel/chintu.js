import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
// Original Chintu character for the biodiesel story. Units are metres; +Z is forward.
const material = (color, roughness=0.82) => new T.MeshStandardMaterial({color, roughness});
const fur = material(0xc98545), cream = material(0xf5d7a1), dark = material(0x38251f), black = material(0x171716,0.35), white = material(0xfff4df), blue = material(0x218e8b), pink = material(0xc36f67);
function ell(parent, pos, scale, m) { const o = new T.Mesh(new T.SphereGeometry(1,32,20),m); o.position.set(...pos); o.scale.set(...scale); o.castShadow=true; o.receiveShadow=true; parent.add(o); return o; }
function ribbon(parent, points, radius, m) { const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))); const o = new T.Mesh(new T.TubeGeometry(curve,24,radius,8,false),m); o.castShadow=true; parent.add(o); return o; }
function earShape(inner=false) { const s=new T.Shape(); const k=inner?0.66:1; s.moveTo(-0.13*k,0); s.bezierCurveTo(-0.19*k,0.18*k,-0.13*k,0.42*k,-0.02*k,0.48*k); s.bezierCurveTo(0.11*k,0.36*k,0.17*k,0.12*k,0.13*k,0); s.closePath(); return new T.ExtrudeGeometry(s,{depth:0.055,bevelEnabled:true,bevelSize:0.025,bevelThickness:0.02,bevelSegments:3,curveSegments:12}); }
export function makeChintu() {
    const root=new T.Group(), body=new T.Group(); root.add(body);
    ell(body,[0,0.68,-0.13],[0.34,0.37,0.67],fur); ell(body,[0,0.55,0.15],[0.25,0.24,0.43],cream); ell(body,[0,0.82,0.34],[0.29,0.34,0.31],fur);
    const head=new T.Group(); head.position.set(0,1.03,0.42); body.add(head);
    ell(head,[0,0.08,0.02],[0.37,0.33,0.34],fur); ell(head,[0,-0.09,0.30],[0.26,0.16,0.31],cream); ell(head,[0,-0.04,0.55],[0.095,0.065,0.075],black);
    ell(head,[-0.19,0.13,0.278],[0.145,0.14,0.05],dark);
    for (const x of [-0.18,0.18]) { ell(head,[x,0.13,0.325],[0.072,0.081,0.042],white); ell(head,[x,0.13,0.365],[0.044,0.052,0.024],black); ell(head,[x-0.014,0.15,0.383],[0.014,0.016,0.008],white); }
    ribbon(head,[[-0.16,-0.16,0.49],[0,-0.19,0.55],[0.16,-0.16,0.49]],0.012,dark);
    const ears=[]; for (const side of [-1,1]) { const e=new T.Group(); e.position.set(side*0.25,0.25,-0.03); e.rotation.z=side*-0.25; head.add(e); const outer=new T.Mesh(earShape(),fur), inner=new T.Mesh(earShape(true),pink); inner.position.set(0,0.035,0.06); e.add(outer,inner); ears.push(e); }
    const collar=new T.Mesh(new T.TorusGeometry(0.28,0.045,10,32),blue); collar.rotation.x=Math.PI/2; collar.position.set(0,0.94,0.38); body.add(collar);
    const scarf=new T.Shape(); scarf.moveTo(-0.22,0); scarf.lineTo(0.22,0); scarf.lineTo(0.04,-0.33); scarf.lineTo(-0.02,-0.27); scarf.closePath(); const knot=new T.Mesh(new T.ExtrudeGeometry(scarf,{depth:0.025,bevelEnabled:true,bevelSize:0.01,bevelThickness:0.01}),blue); knot.position.set(0,0.91,0.67); body.add(knot);
    const legs=[]; for (const z of [-0.51,0.34]) for (const x of [-0.23,0.23]) { const leg=new T.Group(); leg.position.set(x,0.57,z); body.add(leg); ell(leg,[0,-0.20,0],[0.11,0.26,0.12],fur); ell(leg,[0,-0.43,0.06],[0.12,0.08,0.17],cream); for (const dx of [-0.055,0,0.055]) ell(leg,[dx,-0.44,0.19],[0.014,0.016,0.024],dark); legs.push(leg); }
    const tail=new T.Group(); tail.position.set(0,0.82,-0.72); body.add(tail); ribbon(tail,[[0,0,0],[0,0.12,-0.25],[0,0.31,-0.47],[0.04,0.48,-0.50]],0.09,fur); ell(tail,[0.04,0.48,-0.50],[0.09,0.09,0.09],cream);
    function pose(t, action='idle') { const walk=action==='walk'?1:0; const sniff=action==='sniff'?1:0; body.position.y=walk?0.025*Math.sin(t*12):0.012*Math.sin(t*2); head.rotation.x=sniff?0.35+0.08*Math.sin(t*5):0.04*Math.sin(t*2); head.rotation.z=0.08*Math.sin(t*1.6); head.rotation.y=0.08*Math.sin(t*1.3); tail.rotation.y=0.48*Math.sin(t*6); ears[0].rotation.z=0.25+0.05*Math.sin(t*3); ears[1].rotation.z=-0.25-0.06*Math.sin(t*3+1); legs.forEach((leg,i)=>{leg.rotation.x=walk?0.42*Math.sin(t*9+(i===0||i===3?0:Math.PI)):0;}); legs[0].rotation.z=action==='mark'?-0.9:0;}
    root.userData.character='Chintu'; return {root,pose};
}