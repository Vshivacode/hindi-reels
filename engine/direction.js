import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export async function init(location,low,project){
 const setup=project.scenes[location],scene=new T.Scene(),loader=new GLTFLoader();
 scene.background=new T.Color(setup.background);
 const key=new T.DirectionalLight(0xfff0da,2.25);
 key.position.set(3,5,2);key.castShadow=true;
 scene.add(key,new T.HemisphereLight(0xfffaff,0x6f5444,1));
 const actors=[];
 for(const item of setup.models){
  if(!/^[a-z0-9_-]+\.glb$/i.test(item.file))throw Error('Expected local GLB filename');
  const glb=await loader.loadAsync('./models/'+item.file);
  const root=glb.scene;
  root.position.fromArray(item.position||[0,0,0]);
  root.rotation.y=item.yaw||0;root.scale.setScalar(item.scale||1);
  root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  scene.add(root);
  const mixer=new T.AnimationMixer(root);
  if(item.clip)mixer.clipAction(T.AnimationClip.findByName(glb.animations,item.clip)).play();
  actors.push({root,mixer,item});
 }
 return {scene,pose(f){
  for(const {root,mixer,item} of actors){
   mixer.setTime(f.localTime);
   const path=item.moves?.[f.key];
   if(path)root.position.fromArray(path[0]).lerp(new T.Vector3(...path[1]),f.u);
   else if(item.moves)root.position.fromArray(item.position||[0,0,0]);
  }
  const lens=project.lenses[f.cut];
  return {lens,points:project.beats[f.key].protect||[]};
 }};
}
export function heading(f){return f.headline}
