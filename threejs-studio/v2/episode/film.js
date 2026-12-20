import * as T from 'three';
import {market} from './market.js';
import {workshop,jobs} from './workshop.js';
const {PI,sin}=Math;
const config=new URLSearchParams(location.search),check=config.has('check'),low=config.has('low'),shop=config.has('shop');
const camera=new T.PerspectiveCamera(42,9/16,.001,75);
const world=shop?await market(low):await workshop(low);
// eye, subject, vertical FOV, orbit radians, end distance ratio, acting clock range, optional follow target
const shots={
 lane:[[-4.52,1.19,5.63],[.83,1.975,1.47],56,.11,.84,0,.48],
 arrive:[[1.74,1.35,7.24],[0,2.04,.74],51,-.085,.79,.48,1.1],
 inspect:[[-.086,1.744,.976],[.039,1.65,.124],52,.087,.86,1.1,2.46],
 reaction:[[-.132,1.644,.44],[-.243,1.55,1.265],49,-.09,.89,2.46,2.64],
 shop:[[.806,1.54,2.06],[.055,1.6,.04],49,-.17,.84,2.64,2.88],
 question:[[-.104,1.71,.88],[-.023,1.603,.248],44,.15,.81,2.88,3.14],
 open:[[.19,1.425,1.796],[0,1.29,.268],39,-.16,.81],
 reveal:[[-.162,1.30,.746],[0,1.045,.461],49,.21,.72],
 contacts:[[.043,1.116,.556],[.005,1.02,.459],49,-.21,.73],
 layer:[[.017,1.079,.527],[.005,1.02,.469],42,-.22,.69],
 conduct:[[.009,1.065,.512],[-.008,1.02,.467],44,.11,.94,0,0,[.017,1.02,.466]],
 protect:[[-.039,1.073,.493],[.005,1.02,.469],48,.26,1.25],
 work:[[-.48,1.55,1.146],[-.058,1.201,.394],51,.18,1.11],
 battery:[[.19,1.453,.741],[.01,1.028,.52],47,.096,.81,0,0,[.122,1.026,.523]],
 screen:[[-.212,1.453,.773],[0,1.03,.49],46,-.13,.91,0,0,[-.082,1.025,.519]],
 shell:[[.298,1.64,.845],[0,1.04,.49],57,-.18,1.08],
 break:[[.192,1.247,.855],[0,1.073,.528],46,-.25,.86,0,0,[0,1.045,.595]],
 sort:[[-.48,1.55,1.146],[-.058,1.201,.394],54,.15,.84],
 refine:[[-.312,1.376,.735],[-.15,1.058,.51],49,-.16,.9,0,0,[.051,1.048,.524]],
 samples:[[-.18,1.585,.804],[0,1.042,.515],56,.185,1.11],
 trace:[[-.154,1.297,.695],[-.117,1.037,.545],45,.28,.64],
 scale:[[.066,1.51,1.355],[0,1.217,.531],58,.21,.87],
 weights:[[-.185,1.258,.884],[-.134,1.093,.591],52,-.13,1.26],
 dozens:[[-.05,1.829,1.34],[0,1.042,.725],56,.17,1.18],
 return:[[.806,1.54,2.06],[.055,1.6,.04],49,-.13,.94,2.37,2.63],
 ask:[[-.132,1.644,.44],[-.243,1.55,1.265],49,.1,.88,2.63,4.44],
 look:[[-.086,1.744,.976],[.039,1.675,.124],52,-.12,.92,4.44,4.88],
 offer:[[-.085,1.748,.91],[.039,1.701,.124],49,.037,.84,4.88,6.41],
 share:[[-.132,1.644,.44],[-.243,1.55,1.265],46,-.075,1.05,6.41,6.86],
 follow:[[1.36,1.5,5.9],[0,1.97,.74],53,.096,1.18,6.86,7.99]
};
function place({key,u,at,clock,lip}){
 const [eye,focus,fov,arc,zoom,from,to,end]=shots[key];
 const s=.42*u+.58*u*u*(3-2*u);
 const target=new T.Vector3(...focus),offset=new T.Vector3(...eye).sub(target);
 offset.applyAxisAngle(new T.Vector3(0,1,0),arc*s).multiplyScalar(1+(zoom-1)*s);
 if(end)target.lerp(new T.Vector3(...end),s);
 camera.position.copy(target).add(offset);camera.fov=fov;camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(shop){
  // Crowd time is independent of dialogue pacing. No jump within a location.
  world.play(from+(to-from)*u,clock,{seller:key==='offer'?lip:0,buyer:key==='ask'?lip:0});
 }else world.pose(key,at,u);
 world.scene.updateMatrixWorld(true);
}
let renderer,canvas,ctx;
if(!check){
 const w=+config.get('w'),h=w*16/9;
 renderer=new T.WebGLRenderer({antialias:!low,preserveDrawingBuffer:true,alpha:false});
 renderer.setSize(w,h,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;ctx=canvas.getContext('2d',{alpha:false});
 await document.fonts.load('bold 44px "Nirmala UI"','सोना');
}
function lettering(text,y,size,color){
 let d=ctx;d.textAlign='center';d.textBaseline='middle';d.lineJoin='round';
 d.font='bold '+size+'px "Nirmala UI",Arial,sans-serif';
 d.lineWidth=size*.156;d.strokeStyle='#140d0af0';d.strokeText(text,360,y,648);d.fillStyle=color;d.fillText(text,360,y,648)
}
function overlay(f){
 const d=ctx;d.save();d.scale(canvas.width/720,canvas.width/720);
 const grad=d.createLinearGradient(0,828,0,1280);grad.addColorStop(0,'#130c0300');grad.addColorStop(.62,'#130c036d');grad.addColorStop(1,'#130c0319');d.fillStyle=grad;d.fillRect(0,828,720,452);
 if(f.key==='offer'&&f.u>.20){
  const x=Math.min(1,(f.u-.2)*6);lettering('₹१५०',847,105*(.72+.28*x+.08*sin(PI*x)),'#ffce51')
 }
 if(f.key==='dozens')lettering('१ ग्राम के लिए कई दर्जन फ़ोन',191,39,'#ffe2a3');
 if(f.key==='follow')lettering('शेयर करें  •  फॉलो करें',865,49,'#ffce51');
 if(!config.has('clean'))lettering(f.caption,1047,47,f.accent?'#ffcf5d':'#fff8e8');
 d.restore()
}
window.frame=f=>{
 if(check)throw Error('Rendering disabled during check');
 place(f);renderer.render(world.scene,camera);
 ctx.drawImage(renderer.domElement,0,0);overlay(f);return canvas.toDataURL('image/jpeg',.963).split(',')[1]
};
window.audit=keys=>{
 let count=0;
 for(const key of keys){
  if(!shots[key]||jobs.includes(key)===shop)throw Error('Wrong scene: '+key);
  for(const u of [0,.25,.5,.75,1]){
   place({key,u,at:2+u,clock:2+u,lip:u});
   world.scene.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(key+' invalid pose '+o.name)});
   if(!camera.matrixWorld.elements.every(Number.isFinite))throw Error(key+' camera');
   count++
  }
 }
 return {poses:count,rigs:shop?world.cast.length:world.rigs.length,rendered:!!renderer};
};
window.ready=true;
