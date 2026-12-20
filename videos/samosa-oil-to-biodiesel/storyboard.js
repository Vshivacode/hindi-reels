import * as T from '../samosa-oil/node_modules/three/build/three.module.js';
import {makeStreet} from './street.js';
import {makePerson} from './people.js';
import {makeChintu} from './chintu.js';
import {makePlant} from './plant.js';
import {makeTransit} from './transit.js';
// Picture-only timing study. Replace the provisional timings when narration is recorded.
const scene=new T.Scene(); scene.background=new T.Color(0xe9c6aa);
const camera=new T.PerspectiveCamera(42,9/16,0.01,100);
const renderer=new T.WebGLRenderer({antialias:true}); renderer.setSize(540,960,false); renderer.shadowMap.enabled=true; renderer.outputColorSpace=T.SRGBColorSpace; renderer.toneMapping=T.ACESFilmicToneMapping; document.querySelector('#stage').appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xfff1dd,0x8a998e,2)); const sun=new T.DirectionalLight(0xffe4bd,3); sun.position.set(-4,7,5); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);
const street=makeStreet(), dog=makeChintu(), vendor=makePerson('vendor'), buyer=makePerson('collector'), plant=makePlant(), transit=makeTransit();
scene.add(street.root,dog.root,vendor.root,buyer.root,plant.root,transit.root);
vendor.root.position.set(0.25,0,-0.72); dog.root.scale.setScalar(0.65); dog.root.rotation.y=0.45; street.can.position.set(0.95,0,1);
const samosa=new T.Mesh(new T.ConeGeometry(0.22,0.3,3),new T.MeshStandardMaterial({color:0xd99c42,roughness:0.9})); samosa.rotation.z=Math.PI/2; scene.add(samosa);
const coin=new T.Mesh(new T.CylinderGeometry(0.09,0.09,0.025,20),new T.MeshStandardMaterial({color:0xffd85c,metalness:0.5,roughness:0.4})); coin.rotation.x=Math.PI/2; scene.add(coin);
const lab=new T.Group(); scene.add(lab);
function piece(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;lab.add(o);return o;}
const ivory=new T.MeshStandardMaterial({color:0xe9e2cc}), teal=new T.MeshStandardMaterial({color:0x317f7b}), gold=new T.MeshStandardMaterial({color:0xe8b744}), clear=new T.MeshStandardMaterial({color:0xa4c9c5,transparent:true,opacity:0.4});
piece(new T.BoxGeometry(8,0.1,7),ivory,0,-0.05,0); piece(new T.BoxGeometry(3.4,0.18,1.4),teal,0,0.72,0); for(const x of [-1.3,1.3]) piece(new T.BoxGeometry(0.14,0.72,0.14),teal,x,0.36,0);
for(const x of [-0.9,0,0.9]){piece(new T.CylinderGeometry(0.25,0.25,0.9,24),clear,x,1.26,0);piece(new T.CylinderGeometry(0.19,0.19,0.48,24),gold,x,1.08,0);piece(new T.CylinderGeometry(0.27,0.27,0.06,24),teal,x,1.74,0);}
const aqua=new T.MeshStandardMaterial({color:0x71c9c8}); const wash=[]; for(let i=0;i<5;i++) wash.push(piece(new T.SphereGeometry(0.065,12,8),aqua,-0.9,2,0.2));
const tickA=piece(new T.BoxGeometry(0.08,0.25,0.06),teal,-0.08,2.03,0.2); tickA.rotation.z=0.75; const tickB=piece(new T.BoxGeometry(0.08,0.43,0.06),teal,0.08,2.1,0.2); tickB.rotation.z=-0.75;
const blendDots=[]; for(let i=0;i<6;i++) blendDots.push(piece(new T.SphereGeometry(0.06,12,8),i%2?gold:teal,0.9,2,0.2));
const ranges=[0,3.5,6,12,19,27,36,38.7,41.3,44,50,58];
const captions=['A hot samosa falls','Chintu marks the cart!','A buyer pays for used oil','The oil is filtered','In the reactor, oil is converted','Glycerin settles; golden liquid remains','The liquid is washed','Quality is tested','Blended with diesel','Buses can run on the blend','Was Chintu right? Tell us!'];
let time=0, playing=false, last=0; const slider=document.querySelector('#seek'), button=document.querySelector('#play'), caption=document.querySelector('#caption'), fade=document.querySelector('#fade'), clock=document.querySelector('#clock');
function shot(t){
    wash.forEach((b,i)=>{b.visible=t>=36&&t<38.7; b.position.x=-0.9+0.14*Math.sin(t*2+i*1.4); b.position.y=1.8+((t*0.3+i*0.15)%0.65);}); tickA.visible=t>=38.7&&t<41.3; tickB.visible=tickA.visible; blendDots.forEach((b,i)=>{b.visible=t>=41.3&&t<44; b.position.x=0.9+0.2*Math.sin(t*2+i); b.position.y=2.05+0.18*Math.cos(t*2+i);});
    const streetOn=t<12||t>=50, processOn=t>=12&&t<36, labOn=t>=36&&t<44, driveOn=t>=44&&t<50;
    street.root.visible=streetOn; dog.root.visible=streetOn; vendor.root.visible=streetOn; buyer.root.visible=t>=6&&t<12; plant.root.visible=processOn; lab.visible=labOn; transit.root.visible=driveOn; samosa.visible=t<3.5; coin.visible=t>=8.5&&t<10.5;
    samosa.position.set(-0.55,Math.max(0.18,1.8-t*3),1.3); samosa.rotation.y=Math.min(t,0.54)*2; coin.position.set(0.65,1.05,0.45); coin.rotation.z=t*2;
    dog.root.position.set(-0.8,0,1.1); dog.pose(t,t<3.5?'sniff':t<6?'mark':'idle'); vendor.pose(t,'idle'); buyer.root.position.set(2.25-Math.min(1,Math.max(0,(t-6)/2))*0.8,0,0.8); buyer.root.rotation.y=-0.35; buyer.pose(t,t<8?'walk':'offer'); street.pose(t); plant.pose(t); transit.update(t);
    dog.root.rotation.y=t>=3.5&&t<6?-1.4:0.45; dog.root.position.z=t>=3.5&&t<6?0.75:1.1; if(streetOn){if(t<3.5||t>=50){camera.position.set(-0.8,1.5,4.8);camera.lookAt(-0.8,0.65,1);}else if(t<6){camera.position.set(-1.4,1.5,4.8);camera.lookAt(-0.6,0.8,0.5);}else{camera.position.set(1.2,2.1,6.2);camera.lookAt(0.8,1.2,0.3);}}
    if(processOn){const x=t<19?-1.45:t<27?0:1.45;camera.position.set(x,1.9,4.7);camera.lookAt(x,1.2,0);}
    if(labOn){const x=t<38.7?-0.9:t<41.3?0:0.9; camera.position.set(x,2,3.4); camera.lookAt(x,1.5,0);} if(driveOn){camera.position.set(0,2.7,11.5);camera.lookAt(0,1,0);}
    if(streetOn&&t<3.5) camera.position.z-=0.25*t/3.5; if(processOn){const a=t<19?12:t<27?19:27, b=t<19?19:t<27?27:36; camera.position.z-=0.35*(t-a)/(b-a);} if(labOn){const a=t<38.7?36:t<41.3?38.7:41.3; camera.position.z-=0.2*(t-a)/2.7;} if(driveOn){camera.position.x=0.35*Math.sin((t-44)*0.3); camera.lookAt(0,1,0);}
    let i=ranges.findIndex((v,k)=>k<ranges.length-1&&t>=v&&t<ranges[k+1]); if(i<0)i=captions.length-1; caption.textContent=captions[i]; const d=Math.min(...ranges.slice(1,-1).map(x=>Math.abs(x-t))); fade.style.opacity=Math.max(0,1-d/0.18); clock.textContent=t.toFixed(1)+' / 58 s'; slider.value=t; renderer.render(scene,camera);
}
button.onclick=()=>{if(time>=58)time=0;playing=!playing;button.textContent=playing?'Pause':'Play';last=performance.now();};
slider.oninput=()=>{time=Number(slider.value);shot(time);};
function frame(ms){if(playing){time=Math.min(58,time+(ms-last)/1000);if(time>=58){playing=false;button.textContent='Play';}}last=ms;shot(time);requestAnimationFrame(frame);} requestAnimationFrame(frame);