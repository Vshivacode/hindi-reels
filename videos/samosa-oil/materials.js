import * as T from 'three';

export function decalTex(text, sub, bg='#791c15', fg='#fff2c8', border='#efba65', w=768, h=220){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle=border;g.lineWidth=6;g.strokeRect(8,8,w-16,h-16);
 g.strokeRect(16,16,w-32,h-32);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
 g.font=`bold ${Math.floor(h*.38)}px "Nirmala UI",Arial,sans-serif`;
 g.fillText(text,w/2,sub?h*.38:h*.5,w-48);
 if(sub){
  g.font=`bold ${Math.floor(h*.19)}px "Nirmala UI",Arial,sans-serif`;
  g.fillStyle='#ffe084';g.fillText(sub,w/2,h*.74,w-48);
 }
 for(let i=0;i<1800;i++){
  g.fillStyle=i%2?'rgba(0,0,0,0.06)':'rgba(255,255,255,0.04)';
  g.fillRect((i*97)%w,(i*53)%h,3,2);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}

export async function loadPBRMaps(){
 const l=new T.TextureLoader();
 const names=['oak_wood_planks','brick_wall_001','blue_plaster_weathered','red_plaster_weathered','clay_plaster'];
 const maps={};
 await Promise.all(names.map(async s=>{
  const [map,normalMap,arm]=await Promise.all(['Diffuse','nor_gl','arm'].map(k=>l.loadAsync(`assets/${s}${k}.jpg`)));
  map.colorSpace=T.SRGBColorSpace;
  for(const t of [map,normalMap,arm]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
  maps[s]={map,normalMap,roughnessMap:arm,aoMap:arm,aoMapIntensity:.65};
 }));
 return maps;
}

export function applyAssetPBR(root, pbr){
 const decals={
  BannerBoard: decalTex('RAJU SAMOSA CENTER','Garam Garam  •  Samosa & Kachori','#9e2416'),
  DestBoard: decalTex('CITY CENTRE','BIODIESEL B20','#14181c','#ffd45c','#b82418',512,128),
  RearArtBoard: decalTex('HORN OK PLEASE','USE DIPPER AT NIGHT','#e8a818','#1c140e','#b82418',512,160),
  LicensePlate: decalTex('MH 12 AB 4821','','#f2ead6','#181a1c','#333',256,80),
 };
 root.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=true;o.receiveShadow=true;
  if(decals[o.name]){
   o.material=new T.MeshStandardMaterial({map:decals[o.name],roughness:.55});
   return;
  }
  const m=o.material;
  const mn=m?.name||'';
  if(mn==='StallWood'||mn==='LabWood'){
   Object.assign(m,pbr.oak_wood_planks);m.color.setHex(0xb87e52);m.normalScale=new T.Vector2(1.5,1.5);m.needsUpdate=true;
  }else if(mn==='StallBlue'){
   Object.assign(m,pbr.blue_plaster_weathered);m.color.setHex(0x6e9ab8);m.normalScale=new T.Vector2(1.6,1.6);m.needsUpdate=true;
  }else if(mn==='BrickChulha'){
   Object.assign(m,pbr.brick_wall_001);m.color.setHex(0xd48e70);m.normalScale=new T.Vector2(1.8,1.8);m.needsUpdate=true;
  }else if(mn==='BusRed'||mn==='TruckOrange'){
   Object.assign(m,pbr.red_plaster_weathered);
   m.color.setHex(mn==='BusRed'?0xc83a2b:0xe88a3a);
   m.normalScale=new T.Vector2(1.2,1.2);m.roughness=.46;m.needsUpdate=true;
  }else if(mn==='ApeYellow'){
   Object.assign(m,pbr.clay_plaster);
   m.color.setHex(0xf2b424);
   m.normalScale=new T.Vector2(1.0,1.0);m.roughness=.46;m.needsUpdate=true;
  }else if(mn==='BrushedSteel'||mn==='BusSteel'||mn==='SteelProp'||mn==='DarkSteel'){
   Object.assign(m,pbr.blue_plaster_weathered);
   m.color.setHex(mn==='DarkSteel'?0x485058:0xaab4bc);
   m.metalness=.82;m.roughness=.32;m.normalScale=new T.Vector2(0.8,0.8);m.needsUpdate=true;
  }else if(mn==='GoldFuel'){
   m.emissive.setHex(0xb87a08);m.emissiveIntensity=.45;
  }
 });
}
