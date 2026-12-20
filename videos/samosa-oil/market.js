import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {castStreet} from './cast.js';
import {chintuDog} from './dog.js';
import {makeParticles} from './details.js';
import {loadPBRMaps,applyAssetPBR,decalTex} from './materials.js';

const {sin,cos,PI}=Math;

export async function market(low){
 const scene=new T.Scene();
 scene.background=new T.Color(0xffe5b8);
 scene.fog=new T.FogExp2(0xffd79e,.022);

 const l=new T.TextureLoader(),loader=new GLTFLoader();
 const [hdr,pbr,stallG,apeG,busG,truckG,samosaG,roadTex,plasterTex]=await Promise.all([
  new HDRLoader().loadAsync('assets/sunset.hdr'),
  loadPBRMaps(),
  loader.loadAsync('models/samosa_stall.glb'),
  loader.loadAsync('models/ape_van.glb'),
  loader.loadAsync('models/bus.glb'),
  loader.loadAsync('models/truck.glb'),
  loader.loadAsync('models/samosa.glb'),
  l.loadAsync('assets/cobblestone_floor_03Diffuse.jpg'),
  l.loadAsync('assets/clay_plasterDiffuse.jpg'),
 ]);
 hdr.mapping=T.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.72;
 for(const t of [roadTex,plasterTex]){t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping}

 // Bright 3-point + HDRI daylight (no black voids)
 const sun=new T.DirectionalLight(0xffe0a8,2.8);sun.position.set(-4.5,7.2,5.5);sun.castShadow=true;
 sun.shadow.mapSize.setScalar(low?512:1536);
 Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-4,top:6,near:.5,far:24});
 const hemi=new T.HemisphereLight(0xfff4e0,0xa8825e,1.45);
 const fill=new T.DirectionalLight(0xffe8cc,.95);fill.position.set(4,4,6);
 scene.add(sun,hemi,fill);

 const box=(w,h,d,matObj,x,y,z)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),matObj);
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o;
 };

 // Continuous cobblestone road + market sidewalk
 const roadMat=new T.MeshStandardMaterial({color:0xb59a7d,roughness:.85,map:roadTex});
 box(40,.16,14,roadMat,0,-.08,3.6);
 box(40,.16,3.4,new T.MeshStandardMaterial({color:0x9e8064,roughness:.85,map:plasterTex}),0,.08,.1);

 // 6 Indian market buildings with peeling pastel plaster + English shop signs + balconies
 const bCols=[0xe8b29e,0xb2d2aa,0xa4c4db,0xe5c48c,0xdfaa9a,0xbad4b8];
 const shopSigns=[
  ['SHARMA PAAN','CORNER • STD/PCO','#7c1d16'],['GUPTA TAILORS','GENTS & LADIES','#1b463b'],
  ['NEW INDIA','GENERAL STORE','#20395c'],['CHAI & SNACKS','FRESH JALEBI','#8c3a14'],
  ['MOBILE REPAIR','CHARGER • SIM','#2f3842'],['MEDICAL STORE','24 HRS CHEMIST','#195240'],
 ];
 for(let i=-2;i<=3;i++){
  const x=i*4.6;
  box(4.4,6.4,2.8,new T.MeshStandardMaterial({color:bCols[i+2],roughness:.82,map:plasterTex}),x,3.2,-2.2);
  box(3.4,.75,.12,new T.MeshStandardMaterial({color:0x422614,roughness:.7}),x,3.25,-.78);
  const sm=new T.Mesh(new T.PlaneGeometry(3.1,.65),new T.MeshStandardMaterial({map:decalTex(...shopSigns[i+2])}));
  sm.position.set(x,3.25,-.71);scene.add(sm);
 }

 // Tangled overhead wires (foreground parallax)
 const wireMat=new T.MeshBasicMaterial({color:0x1b1a19});
 for(let i=0;i<4;i++){
  const y=3.6+i*.14;
  const c=new T.CatmullRomCurve3([new T.Vector3(-12,y,.9),new T.Vector3(0,y-.35,1.0),new T.Vector3(12,y,1.1)]);
  scene.add(new T.Mesh(new T.TubeGeometry(c,20,.008,5,false),wireMat));
 }

 // HERO STALL (Blender GLB) at x=0
 const stall=stallG.scene; applyAssetPBR(stall,pbr); stall.position.set(0,0,.25); scene.add(stall);
 // Clean unstretched PlaneGeometry banner over BannerBoard; @pura_scene painted on bottom edge ONLY in rush & finale
 const banNorm=decalTex('RAJU SAMOSA CENTER','Garam Garam Samosa & Kachori','#9e2416');
 const banBrand=decalTex('RAJU SAMOSA CENTER','Garam Garam  •  @pura_scene','#9e2416');
 const banMat=new T.MeshStandardMaterial({map:banNorm,roughness:.55});
 const banPlane=new T.Mesh(new T.PlaneGeometry(2.44,.44),banMat);
 banPlane.position.set(0,2.28,.87); scene.add(banPlane);

 // HERO VEHICLES (Blender GLBs)
 const ape=apeG.scene; applyAssetPBR(ape,pbr); scene.add(ape);
 const bus=busG.scene; applyAssetPBR(bus,pbr); scene.add(bus);
 const truck=truckG.scene; applyAssetPBR(truck,pbr); scene.add(truck);

 // Dropped hero samosa on the ground for drop / markCart
 const dropSamosa=samosaG.scene.clone();
 dropSamosa.traverse(o=>{if(o.isMesh)o.material=new T.MeshStandardMaterial({color:0xc97b1e,roughness:.48})});
 scene.add(dropSamosa);

 // Effects: oil bubbles, kadhai steam, incense curl, dust motes, samosa smell lines
 const oilBubbles=makeParticles(scene,14,0x4a3114,.014,.85);
 const oilSteam=makeParticles(scene,16,0xf7efe0,.055,.32);
 const incense=makeParticles(scene,10,0xdbe2e8,.024,.26);
 const dustMotes=makeParticles(scene,18,0xffe4a8,.012,.38);

 const cast=await castStreet(scene,samosaG.scene);
 const chintu=chintuDog(scene);

 function play(key,cut,u,v,t){
  const dusk=['evening','collect','highway','finale'].includes(key);
  sun.color.setHex(dusk?0xff9e5e:0xffe0a8);
  sun.intensity=dusk?2.3:2.85;
  scene.background.setHex(dusk?0xf0aa78:0xffe5b8);
  banMat.map=['rush','finale'].includes(key)?banBrand:banNorm;

  oilBubbles(t*2.4,{x:.45,y:1.38,z:.45},.15,.08,k=>sin(k*PI)*1.1);
  oilSteam(t,{x:.45,y:1.42,z:.45},.18,.75);
  incense(t*.6,{x:-1.05,y:1.6,z:.1},.06,.45);
  dustMotes(t*.3,{x:0,y:1.2,z:1.2},2.2,1.8);

  // Dropped samosa animation
  if(key==='drop'&&cut==='samosaDrop'){
   dropSamosa.visible=true;
   dropSamosa.position.set(-.35,1.0*(1-v)+.02,1.0);
   dropSamosa.rotation.set(v*4,v*3,0);
  }else if(key==='markCart'){
   dropSamosa.visible=true;
   dropSamosa.position.set(-.35,.02,1.0);
   dropSamosa.rotation.set(0,0.4,0);
  }else{
   dropSamosa.visible=false;
  }

  // Ape van choreography
  if(key==='collect'){
   ape.position.set(cut==='vanArrive'?-6.5+4.7*v:-1.8,0,2.3);
  }else if(key==='transit'){
   ape.position.set(-2+14*u,0,3.2);
  }else{
   ape.position.set(-30,0,3.2);
  }

  // Bus & Truck choreography
  if(key==='highway'){
   bus.position.set(-8+16*u,0,4.2);
   truck.position.set(-15+16*u,0,4.2);
  }else if(key==='finale'){
   const bx=cut==='busAtStall'?-7+6.0*v:-1.0;
   bus.position.set(bx,0,3.4);
   truck.position.set(-35,0,4.2);
  }else{
   bus.position.set(-35,0,4.2);
   truck.position.set(-35,0,4.2);
  }

  cast.update(key,cut,u,v,t);
  chintu.update(key,cut,u,v,t);
 }

 return {scene,play};
}
