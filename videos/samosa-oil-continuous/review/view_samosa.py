import base64, io, json, struct, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
with open(ROOT / "models/samosa.glb", "rb") as f:
    f.read(12); l = struct.unpack("<I", f.read(4))[0]; f.read(4); g = json.loads(f.read(l))
print("Samosa meshes:", len(g["meshes"]), "tris:", sum(g["accessors"][p["indices"]]["count"] // 3 for m in g["meshes"] for p in m["primitives"] if "indices" in p))

HTML = """<!doctype html><meta charset="utf-8"><base href="/">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const r = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(512,512,false); r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.05;
const s = new T.Scene(); s.background = new T.Color(0xefe6d5);
const hdr = await new HDRLoader().loadAsync('assets/sunset.hdr'); hdr.mapping=T.EquirectangularReflectionMapping; s.environment=hdr; s.environmentIntensity=0.8;
s.add(new T.HemisphereLight(0xfff4e0,0x7d5838,1.3));
const k = new T.DirectionalLight(0xffe6bd,2.4); k.position.set(2,3,2); s.add(k);
const cam = new T.PerspectiveCamera(35,1,0.01,10);
// Rich golden-amber fried samosa crust matching reference photo
function samosaMaps(){
 const dc=document.createElement('canvas'); dc.width=512; dc.height=512;
 const dg=dc.getContext('2d');
 dg.fillStyle='#c97b1e'; dg.fillRect(0,0,512,512);
 const bc=document.createElement('canvas'); bc.width=512; bc.height=512;
 const bg=bc.getContext('2d');
 bg.fillStyle='#808080'; bg.fillRect(0,0,512,512);
 let s=42; const rnd=()=>{s=(s*16807)%2147483647; return s/2147483647};
 for(let i=0;i<7000;i++){
  const x=rnd()*512, y=rnd()*512, r=0.8+rnd()*3.5;
  const k=rnd();
  dg.fillStyle=k<0.18?'rgba(138,68,10,0.28)':k<0.55?'rgba(232,166,64,0.24)':'rgba(182,102,22,0.20)';
  dg.beginPath(); dg.arc(x,y,r,0,Math.PI*2); dg.fill();
  bg.fillStyle=k<0.45?'rgba(255,255,255,0.32)':'rgba(30,30,30,0.28)';
  bg.beginPath(); bg.arc(x,y,r,0,Math.PI*2); bg.fill();
 }
 const dTex=new T.CanvasTexture(dc); dTex.colorSpace=T.SRGBColorSpace; dTex.wrapS=dTex.wrapT=T.RepeatWrapping; dTex.repeat.set(4,4);
 const bTex=new T.CanvasTexture(bc); bTex.wrapS=bTex.wrapT=T.RepeatWrapping; bTex.repeat.set(4,4);
 return {dTex,bTex};
}
const {dTex,bTex} = samosaMaps();
const g = (await new GLTFLoader().loadAsync('models/samosa.glb')).scene;
g.traverse(o=>{if(o.isMesh){o.material=new T.MeshStandardMaterial({map:dTex,bumpMap:bTex,bumpScale:0.010,roughness:0.48,metalness:0.0,color:o.name==='SamosaFlap'?0xf5dcba:0xffffff})}});
s.add(g);
const box = new T.Box3().setFromObject(g), c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3()).length();
const d = sz * 1.35;
const views = [[0,d*0.25,d],[d,d*0.35,0],[0,d*0.25,-d],[-d,d*0.35,0],[0,d,0.01],[d*0.7,d*0.5,d*0.7]];
window.imgs = views.map(([x,y,z]) => { cam.position.set(c.x+x,c.y+y,c.z+z); cam.lookAt(c); r.render(s,cam); return r.domElement.toDataURL('image/jpeg',0.92).split(',')[1]; });
window.ready = true;
</script>"""
(ROOT / "samosa_view.html").write_text(HTML, encoding="utf-8")

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a): pass

with ThreadingHTTPServer(("127.0.0.1", 0), H) as srv, sync_playwright() as pw:
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = pw.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    pg = br.new_page(); pg.goto(f"http://127.0.0.1:{srv.server_port}/samosa_view.html"); pg.wait_for_function("window.ready")
    b64s = pg.evaluate("window.imgs")
    sheet = Image.new("RGB", (512 * 3, 512 * 2))
    for i, b in enumerate(b64s):
        sheet.paste(Image.open(io.BytesIO(base64.b64decode(b))), ((i % 3) * 512, (i // 3) * 512))
    sheet.save(ROOT / "review/samosa_closeup.jpg", quality=92)
    br.close(); srv.shutdown()

(ROOT / "samosa_view.html").unlink(missing_ok=True)
print("Saved review/samosa_closeup.jpg")
