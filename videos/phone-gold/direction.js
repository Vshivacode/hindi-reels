import {streetDog} from './dog.js';
import {benchDetails} from './details.js';
import {counterStory,fantasy} from './story.js';
import * as T from 'three';
import {market} from './market.js';
import {workshop,jobs} from './workshop.js';
const shots={
 flinch:[[.35,1.51,.31],[-.295,1.571,1.34],55,-.09,.88],
  count:[[0,2.18,.72],[0,1.14,.66],56,0,.96],
   benchArrival:[[.34,1.42,1.41],[0,1.28,.334],52,-.08,.84,0,0,[0,1.11,.464]],
 unthread:[[.107,1.094,.659],[.033,1.028,.556],42,-.09,.72,0,0,[.033,1.046,.556]],
 peel:[[-.084,1.263,.693],[.005,1.032,.498],49,.09,.84,0,0,[.006,1.041,.459]],
 hero:[[.12,1.46,.48],[-.27,1.676,1.26],54,-.32,.77,2.43,2.58],
 reply:[[-.26,1.57,.922],[.05,1.7,.13],48,.31,.86,2.58,2.84],
 shock:[[.11,1.61,.61],[-.278,1.67,1.286],49,-.14,.83,6.05,6.5],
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

// Additional setups retain the continuous performance clock of their parent beat.
Object.assign(shots,{
 handset:[[-.105,1.55,.67],[-.012,1.577,.334],52,.37,.80],
 friend:[[.22,1.51,.43],[-.283,1.664,1.31],48,-.24,.82],
 counter:[[.95,1.45,2.37],[0,1.56,.43],46,-.23,.8],
 appraisal:[[.26,1.69,.88],[.016,1.64,.212],52,-.26,.84],
 glance:[[.23,1.58,.87],[.043,1.72,.15],52,-.16,.89],
 listening:[[.34,1.69,.83],[.06,1.72,.15],50,-.19,1.08],
 surprise:[[-.08,1.57,.57],[-.27,1.66,1.28],51,.14,.92],
 benchSide:[[.32,1.26,.87],[0,1.065,.465],48,-.31,.77],
 probe:[[-.085,1.119,.568],[.005,1.032,.466],48,.29,.88],
 worker:[[.38,1.38,1.17],[0,1.45,.15],54,-.29,.85],
 edge:[[-.032,1.048,.518],[.005,1.021,.469],42,.44,.91],
 track:[[-.024,1.087,.484],[.005,1.021,.47],43,.36,.84,0,0,[.005,1.021,.457]],
 rim:[[.04,1.061,.508],[.005,1.02,.465],51,-.45,1.39],
 screw:[[-.093,1.18,.649],[-.016,1.055,.437],49,.35,.76],
 cell:[[-.071,1.331,.755],[.085,1.065,.52],55,.21,.92,0,0,[.13,1.025,.52]],
 glass:[[.18,1.259,.725],[0,1.06,.49],55,-.25,1.21],
 lever:[[-.38,1.38,1.01],[.032,1.15,.516],53,.36,.85],
 chips:[[-.114,1.156,.811],[0,1.048,.596],48,.37,.81],
 tweezers:[[.112,1.29,.868],[-.11,1.06,.52],46,-.26,.84],
 metals:[[.249,1.372,.816],[.06,1.047,.52],49,-.3,.91,0,0,[-.08,1.047,.528]],
 beam:[[.26,1.211,1.06],[0,1.245,.591],51,-.38,1.12],
 rack:[[-.355,1.375,1.28],[0,1.055,.754],56,.31,1.22]
});
export async function init(location,low){
 const shop=location==='shop',w=shop?await market(low):await workshop(low);
 const dog=shop?streetDog(w):null;
 const detail=shop?null:benchDetails(w);
 const imagine=shop?fantasy(w.scene):null;
 const counter=shop?await counterStory(w):null;
 const lips=[];
 if(shop)for(const actor of w.cast.slice(0,2)){
  let mouth;
  actor.root.traverse(n=>{if(n.isMesh&&n.material.name==='Human.lips')mouth=n});
  if(!mouth||mouth.morphTargetInfluences.length<9)throw Error('Incomplete mouth rig');
  lips.push(mouth);
 }
 const frustum=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Box3(),padding=new T.Vector3(.49,1.21,.49);
 return {scene:w.scene,cull(camera,f){
  if(!shop)return;
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const reverse=['walk','carry','approach','present','flinch','hero','ask','friend','shock','reaction','surprise'].includes(f.cut);
  const single=['reply','inspect','glance','appraisal','handset','look','listening','offer','question'].includes(f.cut);
  w.cast[0].root.visible=!reverse||f.cut==='ask';
  w.cast[1].root.visible=!single;
  for(const person of w.cast.slice(2)){
   const center=person.root.position.clone();center.y+=1;
   bounds.min.copy(center).sub(padding);bounds.max.copy(center).add(padding);
   const clear=!(['dog','dogExit'].includes(f.cut)&&Math.abs(person.root.position.x)<1.4&&person.root.position.z>2);
    person.root.visible=!single&&clear&&frustum.intersectsBox(bounds)
  }
 },validate(f){
  if(shop){
   for(const digit of ['Thumb','Index','Middle','Ring','Pinky']){
    const tip=w.cast[0].bones['LeftHand'+digit+'3'].getWorldPosition(new T.Vector3());
    if(tip.y<1.212&&tip.z>.16)throw Error('Counter contact '+f.cut+' '+digit+' '+tip.y)
   }
  }
  lips.forEach((mesh,i)=>{
   const m=mesh.morphTargetInfluences;
   const expected=f.actor===(i===0?'seller':'buyer')?f.mouth:[0,0,0,0,0];
   if(!m.every(Number.isFinite)||[1,3,4,5,6].some((index,j)=>Math.abs(m[index]-expected[j])>.0001))
    throw Error('Unexpected mouth pose '+f.key+' '+f.at);
  })
 },pose(f){
  const {key,cut,u,at,lip}=f;
  if(shop===jobs.includes(key))throw Error(key);
  let points=[];
  if(shop){
   const [,,,,,a,b]=shots[key];
   let t=a+(b-a)*u;
   if(key==='lane'||key==='arrive')t=2.44;
   if(key==='inspect')t=2.44+.18*u;
   if(key==='follow')t=6.86+1.13*u;
   const clock=f.localTime*.85;
   w.play(t,clock,{key,u,actor:f.actor,mouth:f.mouth});
   const phone=counter(f);
   const dream=imagine(f);if(dream)return dream;
   if(cut==='wear'){
    const p=phone.toArray();
    return {lens:[[p[0]+.108,p[1]+.058,p[2]+.208],p,49,-.23,.78],
     points:[[p[0]-.042,p[1]-.049,p[2]],[p[0]+.042,p[1]+.05,p[2]]]};
   }
   const street=dog(f);if(street)return street;
        if(cut==='ask')return {lens:[[1.05,1.72,.8],[-.18,1.35,.78],60,.06,1],points:[[-.4,1.05,1.5],[-.4,1.9,1.5],[.05,1.05,.1],[.05,1.9,.1]]};
       if(cut==='walk'||cut==='approach'){
    const b=w.cast[1].root.position;
    const wide=cut==='walk';
    const target=[b.x,b.y+1.13,b.z];
    return {lens:[wide?[.02,1.57,.32]:[.28,1.535,.38],target,wide?51:58,.045,.94],
     points:[[b.x-.34,b.y+(wide?.015:1.03),b.z],[b.x+.34,b.y+1.77,b.z]]}
   }
   if(cut==='carry'){
    const x=phone.x,y=phone.y,z=phone.z;
    return {lens:[[x+.18,y+.147,z-.49],[x,y,z],49,.19,.96],points:[[x-.093,y-.124,z],[x+.093,y+.124,z]]};
   }
   if(cut==='present'){
    const p=phone.toArray();
    return {lens:[[.19,1.478,.424],p,49,-.22,.87],points:[[p[0]-.105,p[1]-.12,p[2]],[p[0]+.1,p[1]+.12,p[2]]]}
   }
   if(cut==='reply')return {lens:shots.reply,points:[[-.084,1.46,.18],[.216,1.96,.18]]};
   if(cut==='hero'){
    const h=w.cast[1].bones.Head.getWorldPosition(new T.Vector3());
    const aim=h.add(new T.Vector3(0,.067,-.084)).lerp(phone,.43*f.v*f.v);
    return {lens:[[.13,1.38+.24*f.v,.43],aim.toArray(),54,-.31,.8],points:[[-.44,1.51,1.29],[-.11,1.918,1.29],[phone.x+.055,phone.y-.096,phone.z]]};
   }
   if(phone){
    const offset=cut==='carry'?[.27,.20,-.623]:cut==='take'?[.31,.17,.492]:[.68,.156,.13];
    const center=phone.toArray(),eye=phone.clone().add(new T.Vector3(...offset)).toArray();
    return {lens:[eye,center,cut==='exchange'?53:47,cut==='carry'?-.43:.32,.82],
     points:[[-.09,-.127,-.055],[.082,.108,.058]].map(v=>new T.Vector3(...v).add(phone).toArray())};
   }
   if(cut==='slip')return {lens:[[.06,1.81,.95],[.06,1.3,.726],49,-.22,.83],points:[[.054+.12*(1-f.v)**3-.095,1.31,.58+.071*f.v],[.054+.12*(1-f.v)**3+.095,1.29,.792+.071*f.v]]};
   if(['flinch','shock','friend','ask','reaction','share','surprise'].includes(cut)){
    const h=w.cast[1].bones.Head.getWorldPosition(new T.Vector3());
    points=[[h.x-.155,h.y-.14,h.z-.09],[h.x+.155,h.y+.275,h.z-.09]];
   }else if(cut==='handset')points=[[-.084,1.453,.347],[.07,1.69,.347]];
   else if(!['lane','arrive','follow'].includes(cut))points=[[-.085,1.402,.348],[-.07,1.96,.18],[.22,1.96,.18],[.22,1.5,.18]];
  }else{
   w.pose(key,at,u);
   const insert=detail(f);if(insert)return insert;
   if(cut==='test')return {lens:[[.18,1.35,.86],[.08,1.063,.49],51,-.35,.84],points:[[-.032,1.016,.47],[.192,1.133,.516]]};
   // World-space bounds from the local GLB. Follow the selected detail, not the whole desk.
   const protect=(lo,hi,shift=new T.Vector3())=>{
    for(const x of [lo[0],hi[0]])for(const y of [lo[1],hi[1]])for(const z of [lo[2],hi[2]])
     points.push([x+shift.x,y+shift.y,z+shift.z]);
   };
   if(cut==='unthread')protect([.018,1.018,.545],[.048,1.063,.568]);
   if(cut==='peel')protect([-.035,1.012,.41],[.048,1.10,.56]);
   if(key==='battery')protect([.083,1.008,.46],[.19,1.068,.58],w.objects.Cell.position);
   if(key==='screen')protect([-.17,1.01,.431],[-.04,1.07,.61],w.objects.Screen.position);
   if(cut==='screw')protect([-.034,1.018,.42],[.012,1.205,.455]);
   if(cut==='lever')protect([-.124,1.043,.49],[.219,1.26,.57]);
   if(cut==='break')protect([-.105,1.021,.5],[.111,1.158,.626]);
   if(cut==='chips')protect([-.058,1.01,.563],[.058,1.085,.65]);
   if(cut==='scale'||cut==='beam')protect([-.205,1.071,.52],[.205,1.348,.657]);
   if(cut==='weights')protect([-.203,1.064,.52],[-.063,1.163,.656]);
    if(cut==='count')protect([-.268,1.131,.184],[.268,1.152,1.13]);
               if(cut==='dozens'||cut==='rack')protect([-.243,1.018,.617],[.243,1.065,.928]);
   if(cut==='tweezers')protect([-.152,1.055,.473],[-.079,1.184,.535]);
   if(cut==='samples'||cut==='metals')protect([-.17,1.009,.46],[.17,1.075,.622]);
   if(cut==='trace')protect([-.138,1.033,.518],[-.093,1.092,.562]);
   if(['layer','edge','conduct','track','rim','contacts','probe'].includes(cut))
    protect([-.003,1.019,.456],[.013,1.023,.475]);

   if(['worker','open','work','sort','benchArrival'].includes(cut))points=[[-.16,1.82,.12],[.16,1.82,.12],[-.175,1,.53],[.175,1,.53]];
  }
  return {lens:shots[cut],points};
 }}
}
export function heading(f){
 if(f.cut==='walk')return 'GAREEB DOST';

 if(f.cut==='approach')return 'Gold shop pe?!';
 if(f.key==='inspect')return 'Kitne milenge?';
 if(f.cut==='dream')return 'Ring jitna gold?!';
 if(f.cut==='section')return 'Gold coating  •  Zoom';
 if(f.cut==='patina')return 'Copper     vs     Gold plating';
 if(f.cut==='intake')return 'Battery   /   Screen   /   Body';
 if(f.cut==='refine')return 'Metal separation  •  Demo';
 if(f.cut==='metals')return 'Gold   /   Silver   /   Copper';
 if(f.key==='trace')return 'Ek phone se bas itna!';
 if(f.cut==='test')return 'Current pass hua!';
 if(f.key==='look')return 'Final offer...';
 if(f.key==='dozens')return Math.min(36,Math.ceil(f.u*43))+' phones  •  Example';
}
