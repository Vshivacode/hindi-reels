"""Render 6-view turntables for hero GLBs and a character lineup sheet using Three.js."""
import base64, io, json, struct, sys
from pathlib import Path
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from browser import player

ROOT = Path(__file__).resolve().parent.parent
REVIEW = ROOT / "review"
ASSETS_OUT = REVIEW / "assets"
ASSETS_OUT.mkdir(parents=True, exist_ok=True)

def glb_stats(path):
    with open(path, "rb") as f:
        f.read(12)
        length = struct.unpack("<I", f.read(4))[0]
        f.read(4)
        gltf = json.loads(f.read(length))
    meshes = len(gltf.get("meshes", []))
    tris = 0
    for m in gltf.get("meshes", []):
        for p in m.get("primitives", []):
            if "indices" in p:
                acc = gltf["accessors"][p["indices"]]
                tris += acc["count"] // 3
            elif "POSITION" in p.get("attributes", {}):
                acc = gltf["accessors"][p["attributes"]["POSITION"]]
                tris += acc["count"] // 3
    return meshes, tris

# Verify Section 7 minimums
for name in ("samosa_stall", "ape_van", "plant_tanks", "bus", "truck"):
    m, t = glb_stats(ROOT / "models" / f"{name}.glb")
    print(f"HERO {name}: {m} meshes, {t} triangles")
    assert m >= 15 and t >= 500, f"{name} failed minimum detail check ({m} meshes, {t} tris)"

# Serve a tiny turntable HTML page via Playwright
TURNTABLES_HTML = """<!doctype html><meta charset="utf-8"><base href="/">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {loadPBRMaps, applyAssetPBR} from '/materials.js';
const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(512,512,false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new T.Scene();
scene.background = new T.Color(0xe6dfd3);
const hdr = await new HDRLoader().loadAsync('assets/sunset.hdr');
hdr.mapping = T.EquirectangularReflectionMapping;
scene.environment = hdr; scene.environmentIntensity = 0.72;
scene.add(new T.HemisphereLight(0xfff4e4, 0x8f745a, 1.35));
const key = new T.DirectionalLight(0xffe6bd, 2.5); key.position.set(5, 8, 6); key.castShadow = true; scene.add(key);
const fill = new T.DirectionalLight(0xd8ebff, 1.1); fill.position.set(-5, 4, -4); scene.add(fill);
const pbr = await loadPBRMaps();
const cam = new T.PerspectiveCamera(40, 1, 0.05, 100);
const loader = new GLTFLoader();

window.renderTurntable = async (file) => {
  const g = (await loader.loadAsync(file)).scene;
  applyAssetPBR(g, pbr);
  scene.add(g);
  const box = new T.Box3().setFromObject(g);
  const center = box.getCenter(new T.Vector3());
  const size = box.getSize(new T.Vector3()).length();
  const dist = size * 1.15;
  const views = [
    [0, 0, dist], [0, 0, -dist], [-dist, 0, 0], [dist, 0, 0], [0, dist, 0.01], [dist*0.7, dist*0.45, dist*0.7]
  ];
  const imgs = [];
  for (const [dx, dy, dz] of views) {
    cam.position.set(center.x + dx, center.y + dy, center.z + dz);
    cam.lookAt(center);
    renderer.render(scene, cam);
    imgs.push(renderer.domElement.toDataURL('image/jpeg', 0.9).split(',')[1]);
  }
  scene.remove(g);
  return imgs;
};

window.renderLineup = async (files) => {
  renderer.setSize(1400, 520, false);
  cam.aspect = 1400 / 520; cam.updateProjectionMatrix();
  const group = new T.Group();
  for (let i = 0; i < files.length; i++) {
    const g = (await loader.loadAsync(files[i])).scene;
    g.position.x = (i - (files.length - 1) / 2) * 0.95;
    group.add(g);
  }
  scene.add(group);
  cam.position.set(0, 1.15, 6.2);
  cam.lookAt(0, 0.95, 0);
  renderer.render(scene, cam);
  const out = renderer.domElement.toDataURL('image/jpeg', 0.92).split(',')[1];
  scene.remove(group);
  return out;
};
window.ready = true;
</script>"""

(ROOT / "turntable.html").write_text(TURNTABLES_HTML, encoding="utf-8")

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import threading

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(ROOT), **kw)
    def log_message(self, *a): pass

with ThreadingHTTPServer(("127.0.0.1", 0), H) as srv, sync_playwright() as p:
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    br = p.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
    page = br.new_page()
    page.goto(f"http://127.0.0.1:{srv.server_port}/turntable.html")
    page.wait_for_function("window.ready")

    sheet_rows = []
    for name in ("samosa_stall", "ape_van", "plant_tanks", "bus", "truck"):
        b64s = page.evaluate("f => window.renderTurntable(f)", f"models/{name}.glb")
        row = Image.new("RGB", (512 * 3, 512 * 2))
        for idx, b in enumerate(b64s):
            im = Image.open(io.BytesIO(base64.b64decode(b)))
            row.paste(im, ((idx % 3) * 512, (idx // 3) * 512))
        row.save(ASSETS_OUT / f"{name}_turntable.jpg", quality=90)
        sheet_rows.append(row.resize((900, 600)))
        print("Saved turntable:", name)

    assets_sheet = Image.new("RGB", (1800, 1800))
    for i, r in enumerate(sheet_rows):
        assets_sheet.paste(r, ((i % 2) * 900, (i // 2) * 600))
    assets_sheet.save(REVIEW / "assets_sheet.jpg", quality=90)

    chars = [f"models/{c}.glb" for c in ("raju", "sunil", "imran", "sheela", "supervisor", "worker_a", "worker_b", "bus_driver", "bus_conductor")]
    lineup_b64 = page.evaluate("fs => window.renderLineup(fs)", chars)
    Image.open(io.BytesIO(base64.b64decode(lineup_b64))).save(REVIEW / "characters_sheet.jpg", quality=92)
    print("Saved review/assets_sheet.jpg and review/characters_sheet.jpg")
    br.close(); srv.shutdown()

(ROOT / "turntable.html").unlink(missing_ok=True)
