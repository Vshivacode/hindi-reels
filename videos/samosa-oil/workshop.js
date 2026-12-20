import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {castPlant} from './cast.js';
import {makeParticles} from './details.js';
import {loadPBRMaps,applyAssetPBR,decalTex} from './materials.js';

const {sin,PI}=Math;

export async function workshop(low){
 const scene=new T.Scene();
 scene.background=new T.Color(0x3a4a58);
 scene.fog=new T.FogExp2(0x3a4a58,.018);

 const l=new T.TextureLoader(),loader=new GLTFLoader();
 const [hdr,pbr,tanksG,busG,truckG,plasterTex]=await Promise.all([
  new HDRLoader().loadAsync('assets/sunset.hdr'),
  loadPBRMaps(),
  loader.loadAsync('models/plant_tanks.glb'),
  loader.loadAsync('models/bus.glb'),
  loader.loadAsync('models/truck.glb'),
  l.loadAsync('assets/clay_plasterDiffuse.jpg'),
 ]);
 hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.72;
 plasterTex.colorSpace=T.SRGBColorSpace;plasterTex.wrapS=plasterTex.wrapT=T.RepeatWrapping;

 // Bright industrial tube lighting + warm lab accent
 const key=new T.DirectionalLight(0xe4f1ff,2.4);key.position.set(-2.5,6.0,4.0);key.castShadow=true;
 key.shadow.mapSize.setScalar(low?512:1536);
 Object.assign(key.shadow.camera,{left:-6,right:10,bottom:-4,top:6,near:.5,far:24});
 const hemi=new T.HemisphereLight(0xdcecff,0x5a6875,1.35);
 const labLamp=new T.PointLight(0xffcf87,2.2,4.5);labLamp.position.set(2.5,2.2,.8);
 scene.add(key,hemi,labLamp);

 const box=(w,h,d,matObj,x,y,z)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),matObj);
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o;
 };

 // Shed floor, yellow safety lines, back wall, steel trusses, safety posters, wall clock
 box(30,.14,12,new T.MeshStandardMaterial({color:0x4c5660,roughness:.75}),4,-.07,1);
 box(18,.01,.42,new T.MeshStandardMaterial({color:0xe3b124,roughness:.5}),2,.006,2.2);
 box(16,5.0,.2,new T.MeshStandardMaterial({color:0x586876,roughness:.72,map:plasterTex}),0,2.5,-2.2);
 box(18,.12,6.5,new T.MeshStandardMaterial({color:0x363e45,roughness:.6}),0,4.9,0);
 const p1=new T.Mesh(new T.PlaneGeometry(1.15,.52),new T.MeshStandardMaterial({map:decalTex('SAFETY FIRST','GLOVES & GOGGLES','#1b4668')}));
 p1.position.set(-1.6,2.55,-2.08);scene.add(p1);
 const p2=new T.Mesh(new T.PlaneGeometry(1.25,.52),new T.MeshStandardMaterial({map:decalTex('RUCO PLANT','USED OIL TO BIODIESEL','#1a4d34')}));
 p2.position.set(1.5,2.55,-2.08);scene.add(p2);

 // Wall clock for time-lapse ("a few hours")
 const clockFace=new T.Mesh(new T.CylinderGeometry(.22,.22,.04,24),new T.MeshStandardMaterial({color:0xf4efe4}));
 clockFace.rotation.x=PI/2;clockFace.position.set(0,2.6,-2.06);scene.add(clockFace);
 const clockHand=new T.Mesh(new T.BoxGeometry(.02,.16,.02),new T.MeshStandardMaterial({color:0x1b1817}));
 clockHand.position.set(0,2.65,-2.03);scene.add(clockHand);

 // HERO BIODIESEL PLANT TANKS (Blender GLB)
 const tanks=tanksG.scene; applyAssetPBR(tanks,pbr); scene.add(tanks);
 const b100Label=new T.Mesh(new T.PlaneGeometry(.62,.24),new T.MeshStandardMaterial({map:decalTex('BIODIESEL','B100 • CLEAN','#14452f')}));
 b100Label.position.set(1.4,1.35,.50); scene.add(b100Label);

 // Macro molecule chain breaking group (shown in react -> moleculeMacro)
 const molGroup=new T.Group(); molGroup.position.set(0,1.25,1.25); molGroup.visible=false; scene.add(molGroup);
 const molNodes=[];
 for(let i=0;i<9;i++){
  const sp=new T.Mesh(new T.SphereGeometry(.045,14,10),new T.MeshStandardMaterial({color:i%3===0?0xe84828:i%3===1?0xffc436:0x38a8e8,roughness:.3}));
  molGroup.add(sp); molNodes.push(sp);
 }

 // DEPOT & BLEND B20 FUEL PUMP (at x = 10.2)
 box(1.2,2.2,.65,new T.MeshStandardMaterial({color:0x1f4b78,roughness:.45,metalness:.25}),10.2,1.1,.2);
 const pumpSign=new T.Mesh(new T.PlaneGeometry(1.05,.38),new T.MeshStandardMaterial({map:decalTex('BLEND B20','BIODIESEL PUMP','#b82418')}));
 pumpSign.position.set(10.2,1.92,.54);scene.add(pumpSign);
 const bus=busG.scene; applyAssetPBR(bus,pbr); bus.position.set(12.2,0,1.8); scene.add(bus);
 const truck=truckG.scene; applyAssetPBR(truck,pbr); truck.position.set(14.5,0,-0.4); scene.add(truck);

 const steam=makeParticles(scene,16,0xeaf2f8,.055,.32);
 const sparkle=makeParticles(scene,12,0xffe484,.018,.75);
 const cast=await castPlant(scene);

 function play(key,cut,u,v,t){
  clockHand.rotation.z=key==='settle'?-t*12:-t*.5;
  molGroup.visible=(key==='react'&&cut==='moleculeMacro');
  if(molGroup.visible){
   const split=T.MathUtils.smoothstep(v,.3,.75);
   molNodes.forEach((n,i)=>{
    const grp=Math.floor(i/3)-1;
    n.position.set((i-4)*.085+grp*split*.16,sin(t*4+i)*.03,0);
   });
  }
  steam(t,{x:-1.4,y:2.0,z:0},.2,.8);
  if(['settle','drain','wash'].includes(key))sparkle(t*1.5,{x:2.5,y:1.0,z:.65},.12,.28);
  cast.update(key,cut,u,t);
 }

 return {scene,play};
}
