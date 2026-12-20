import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
import {makeStreet} from './street.js';
import {makePerson} from './people.js';
import {makeChintu} from './chintu.js';
import {makePlant} from './plant.js';
import {makeTransit} from './transit.js';
const scene=new T.Scene(); scene.background=new T.Color(0xe9c6a9);
const camera=new T.PerspectiveCamera(42,9/16,0.01,100); camera.position.set(1.2,2.8,8); camera.lookAt(0,1.15,0);
const renderer=new T.WebGLRenderer({antialias:true}); renderer.setSize(540,960,false); renderer.shadowMap.enabled=true; renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping; document.querySelector('#stage').appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xfff1dd,0x8a998e,2)); const sun=new T.DirectionalLight(0xffe4bd,3); sun.position.set(-4,7,5); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const kit=makeStreet(); scene.add(kit.root);
const vendor=makePerson('vendor'); vendor.root.position.set(0.25,0,-0.72); scene.add(vendor.root);
const dog=makeChintu(); dog.root.scale.setScalar(0.55); dog.root.position.set(-1.13,0,1.1); dog.root.rotation.y=0.45; scene.add(dog.root);
kit.can.position.set(0.95,0,1.0); dog.root.position.set(-0.8,0,1.1); dog.root.scale.setScalar(0.65); camera.position.set(0.8,2.6,7.6); camera.lookAt(0,1.15,0.2);
const plant=makePlant(); scene.add(plant.root); const plantView=location.search.includes('plant'); plant.root.visible=plantView; kit.root.visible=!plantView; vendor.root.visible=!plantView; dog.root.visible=!plantView;
if(plantView){ camera.position.set(0,2.5,10); camera.lookAt(0,1.2,0); document.querySelector('h1').textContent='Processing room'; }
const transit=makeTransit(); scene.add(transit.root); const transitView=location.search.includes('transit'); transit.root.visible=transitView; if(transitView){kit.root.visible=false; vendor.root.visible=false; dog.root.visible=false; plant.root.visible=false; camera.position.set(0,2.7,11.5); camera.lookAt(0,1,0); document.querySelector('h1').textContent='Transit';}
function frame(ms){ const t=ms/1000; if(plantView){const x=1.45*Math.sin(t*0.22); camera.position.set(x,1.9,4.7); camera.lookAt(x,1.2,0);} plant.pose(t);transit.update(t);  vendor.pose(t,'idle'); dog.pose(t,'sniff'); renderer.render(scene,camera); requestAnimationFrame(frame); }
requestAnimationFrame(frame);