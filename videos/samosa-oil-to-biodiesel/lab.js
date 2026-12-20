import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
import {makeChintu} from './chintu-natural.js';
import {makePerson} from './people.js';
const scene=new T.Scene(); scene.background=new T.Color(0xd8e6df);
const camera=new T.PerspectiveCamera(38,9/16,0.01,100); camera.position.set(0,1.65,4.7); camera.lookAt(0,0.86,0);
const renderer=new T.WebGLRenderer({antialias:true}); renderer.setSize(540,960,false); renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap; renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12; document.querySelector('#stage').appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xfff4df,0x809d95,2.0)); const key=new T.DirectionalLight(0xffead3,3); key.position.set(-3,6,4); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.left=-3; key.shadow.camera.right=3; key.shadow.camera.top=3; key.shadow.camera.bottom=-3; scene.add(key);
const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0xc1d2c7,roughness:1})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const dog=location.search.includes('vendor') ? makePerson('vendor') : location.search.includes('collector') ? makePerson('collector') : makeChintu(); scene.add(dog.root); const angle=document.querySelector('#angle'), spin=document.querySelector('#spin'), action=document.querySelector('#action');
const cast=location.search.includes('vendor')?'vendor':location.search.includes('collector')?'collector':'chintu'; document.querySelector('h1').textContent=cast==='vendor'?'Street vendor':cast==='collector'?'Oil collector':'Chintu Bhai';
const chooser=document.createElement('select'); chooser.innerHTML='<option value="chintu">Chintu</option><option value="vendor">Vendor</option><option value="collector">Collector</option>'; chooser.value=cast; chooser.onchange=()=>{ location.search=chooser.value==='chintu'?'':'?cast='+chooser.value; }; document.querySelector('h1').after(chooser);
if(cast!=='chintu') action.innerHTML='<option value="idle">Idle</option><option value="walk">Walk</option><option value="offer">Offer</option><option value="point">Point</option>';
function frame(ms) { const t=ms/1000; dog.root.rotation.y=spin.checked?t*0.35:Number(angle.value)*Math.PI/180; dog.pose(t,action.value); renderer.render(scene,camera); requestAnimationFrame(frame); }
requestAnimationFrame(frame);