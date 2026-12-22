// Fire, smoke, embers, glow and airflow. Every effect is a pure function of time.
import * as T from 'three';
const {sin,cos,PI}=Math;
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function random(seed=7){let s=seed;return()=>((s=s*16807%2147483647)/2147483647)}

const noise=`
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}`;

// Several offset billboards read as one flame volume and give parallax when the camera moves.
export function fire(w=.8,h=1.1,layers=5){
 const g=new T.Group(),rnd=random(31),mats=[];
 for(let i=0;i<layers;i++){
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{t:{value:0},seed:{value:i*9.7},power:{value:1},lean:{value:0}},
   vertexShader:`varying vec2 q;uniform float lean;void main(){q=uv;
    vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x+lean*uv.y*uv.y;gl_Position=projectionMatrix*c;}`,
   fragmentShader:`varying vec2 q;uniform float t,seed,power;${noise}
   void main(){float x=(q.x-.5)*2.,y=q.y;
    float n=fbm(vec3(x*1.9+seed,y*2.3-t*1.9,t*.45+seed)),n2=fbm(vec3(x*4.6-seed,y*4.2-t*3.1,seed));
    x+=(n-.5)*1.15*y;
    float width=.78*pow(max(0.,1.-y),.72)*smoothstep(-.05,.13,y);
    float body=1.-smoothstep(width*.18,width+.02,abs(x));
    float f=body*smoothstep(.2,.68,n*.75+n2*.5+.42*(1.-y)-.22*y);
    f*=1.-smoothstep(.62,1.,y);
    vec3 c=mix(vec3(.65,.05,.005),vec3(1.,.32,.03),smoothstep(.05,.45,f));
    c=mix(c,vec3(1.,.74,.26),smoothstep(.45,.95,f));
    gl_FragColor=vec4(c*f*power*.95,1.);}`});
  const o=new T.Mesh(new T.PlaneGeometry(w*(.62+.5*rnd()),h*(.62+.42*rnd()),1,12),m);
  o.geometry.translate(0,o.geometry.parameters.height/2,0);
  o.position.set((rnd()-.5)*w*.42,0,(rnd()-.5)*w*.42);o.frustumCulled=false;o.renderOrder=5;g.add(o);mats.push(m)
 }
 // Embers.
 const embers=[];for(let i=0;i<34;i++){const e=new T.Mesh(new T.SphereGeometry(.0045+.004*rnd(),5,4),new T.MeshBasicMaterial({color:new T.Color(5,1.7,.3)}));
  g.add(e);embers.push([e,rnd(),rnd()*6.28,.25+rnd()*.6])}
 g.update=(t,power=1,lean=0,loose=true)=>{
  mats.forEach((m,i)=>{m.uniforms.t.value=t+i*1.3;m.uniforms.power.value=power;m.uniforms.lean.value=lean});
  for(const [e,a,b,s] of embers){const u=(a+t*s*.6)%1;e.position.set(w*.28*sin(b+u*3)*(.4+u)+lean*u*u,h*(.25+1.15*u),w*.28*cos(b+u*2)*(.4+u));e.visible=loose&&power>.15&&u<.95}
 };
 g.update(0);return g
}

let puffMap;
function puff(){
 if(puffMap)return puffMap;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),rnd=random(5);
 for(let i=0;i<46;i++){const a=rnd()*6.28,d=rnd()*30,r=15+rnd()*20,X=64+d*cos(a),Y=64+d*sin(a),g=x.createRadialGradient(X,Y,0,X,Y,r);
  g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 return puffMap=new T.CanvasTexture(c)
}
// path(u, a, b) returns the position of a puff through its life.
export function smoke(n,path,{size=.5,grow=1.4,color=0x8f8a86,opacity=.3,speed=.12,seed=3,fade=.12}={}){
 const g=new T.Group(),rnd=random(seed),list=[];
 for(let i=0;i<n;i++){
  const s=new T.Sprite(new T.SpriteMaterial({map:puff(),color,transparent:true,opacity:0,depthWrite:false,rotation:rnd()*6.28}));
  s.renderOrder=7;g.add(s);list.push([s,i/n+rnd()*.03,rnd()*2-1,rnd()*2-1])}
 g.update=(t,k=1)=>list.forEach(([s,o,a,b])=>{const u=(o+t*speed)%1;s.position.copy(path(u,a,b));s.scale.setScalar(size*(.5+grow*u));
  s.material.opacity=k*opacity*Math.min(1,u/fade)*(1-u)**.8});
 g.update(0);return g
}

// Soft ribbons with chevrons show where air or heat is moving.
export function flow(paths,{color=0xff8a30,radius=.012,opacity=.85}={}){
 const g=new T.Group(),mats=[];
 paths.forEach((pts,i)=>{
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},c:{value:new T.Color(color)},o:{value:opacity},s:{value:i*.23}},
   vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;uniform float t,o,s;uniform vec3 c;void main(){float d=fract(q.x*2.2-t*.9+s);
    float a=smoothstep(0.,.75,d)*(1.-smoothstep(.92,1.,d));a*=smoothstep(0.,.1,q.x)*(1.-smoothstep(.82,1.,q.x));gl_FragColor=vec4(c*1.25,a*o);}`});
  const tube=new T.Mesh(new T.TubeGeometry(curve,60,radius,8),m);tube.renderOrder=6;g.add(tube);mats.push(m)});
 g.update=(t,k=1)=>mats.forEach(m=>{m.uniforms.t.value=t;m.uniforms.o.value=opacity*k});return g
}

let blobMap;
export function contact(w,d,opacity=.75){
 if(!blobMap){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);
  g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);blobMap=new T.CanvasTexture(c)}
 const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:blobMap,transparent:true,depthWrite:false,opacity}));
 o.rotation.x=-PI/2;o.position.y=.006;o.renderOrder=1;return o
}