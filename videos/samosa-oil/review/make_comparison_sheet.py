"""Render side-by-side comparison sheet: phone-gold characters vs samosa-oil characters."""
import base64, io, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

SAMOSA_ROOT = Path(__file__).resolve().parent.parent
VIDEOS_ROOT = SAMOSA_ROOT.parent  # contains both phone-gold/ and samosa-oil/
OUT_PATH = Path(sys.argv[1]) if len(sys.argv) > 1 else SAMOSA_ROOT / "review" / "comparison_sheet.jpg"

class VideosHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(VIDEOS_ROOT), **kwargs)
    def log_message(self, *args):
        pass

HTML = """<!doctype html><meta charset="utf-8"><base href="/samosa-oil/">
<script type="importmap">{"imports":{"three":"/samosa-oil/node_modules/three/build/three.module.js","three/addons/":"/samosa-oil/node_modules/three/examples/jsm/"}}</script>
<script type="module">
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';

const renderer = new T.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(480, 640, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new T.Scene();
scene.background = new T.Color(0xe6dfd3);
const hdr = await new HDRLoader().loadAsync('/samosa-oil/assets/sunset.hdr');
hdr.mapping = T.EquirectangularReflectionMapping;
scene.environment = hdr;
scene.environmentIntensity = 0.72;
scene.add(new T.HemisphereLight(0xfff4e4, 0x8f745a, 1.35));
const key = new T.DirectionalLight(0xffe6bd, 2.4);
key.position.set(3, 5, 4);
scene.add(key);
const fill = new T.DirectionalLight(0xd8ebff, 1.0);
fill.position.set(-4, 3, 2);
scene.add(fill);

const cam = new T.PerspectiveCamera(32, 480 / 640, 0.05, 100);
const loader = new GLTFLoader();
const texLoader = new T.TextureLoader();
const pgSkins = {};
for (const k of ['older', 'young', 'vendor']) {
  const m = await texLoader.loadAsync('/phone-gold/assets/' + k + '.png');
  m.colorSpace = T.SRGBColorSpace; m.flipY = false; pgSkins[k] = m;
}

window.renderPair = async (url, mode) => {
  const g = (await loader.loadAsync(url)).scene;
  if (url.includes('/phone-gold/')) {
    const sk = url.includes('seth') || url.includes('worker') ? pgSkins.older : url.includes('vendor') ? pgSkins.vendor : pgSkins.young;
    g.traverse(n => {
      if (!n.isMesh) return;
      if (n.material?.name === 'Human.body') { n.material.map = sk; n.material.needsUpdate = true; }
      if (n.material?.name === 'Human.tongue' || n.material?.name === 'Human.teeth') n.visible = false;
    });
  }
  scene.add(g);
  const box = new T.Box3().setFromObject(g);
  const size = box.getSize(new T.Vector3());
  const center = box.getCenter(new T.Vector3());
  if (mode === 'closeup') {
    const headY = box.max.y - Math.min(0.20, size.y * 0.11);
    cam.position.set(center.x + 0.14, headY + 0.04, center.z + 0.85);
    cam.lookAt(center.x, headY - 0.02, center.z);
  } else {
    cam.position.set(center.x + 0.25, center.y + 0.04, center.z + Math.max(2.9, size.y * 1.95));
    cam.lookAt(center.x, center.y, center.z);
  }
  renderer.render(scene, cam);
  const b64 = renderer.domElement.toDataURL('image/jpeg', 0.92).split(',')[1];
  scene.remove(g);
  return b64;
};
window.ready = true;
</script>"""

PAIRS = [
    ("phone-gold: seth.glb", "/phone-gold/assets/seth.glb", "samosa-oil: raju.glb", "/samosa-oil/models/raju.glb"),
    ("phone-gold: pintu.glb", "/phone-gold/assets/pintu.glb", "samosa-oil: sunil.glb", "/samosa-oil/models/sunil.glb"),
    ("phone-gold: vendor.glb", "/phone-gold/assets/vendor.glb", "samosa-oil: sheela.glb", "/samosa-oil/models/sheela.glb"),
    ("phone-gold: worker4.glb", "/phone-gold/models/worker4.glb", "samosa-oil: worker_a.glb", "/samosa-oil/models/worker_a.glb"),
]

with ThreadingHTTPServer(("127.0.0.1", 0), VideosHandler) as srv, sync_playwright() as p:
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    browser = p.chromium.launch(channel="chrome", headless=True, args=["--enable-unsafe-swiftshader"])
    page = browser.new_page()
    page.set_default_timeout(180000)
    page.on("pageerror", lambda e: print("ERR:", e))
    page.route(f"http://127.0.0.1:{srv.server_port}/__cmp__.html", lambda r: r.fulfill(status=200, content_type="text/html", body=HTML))
    page.goto(f"http://127.0.0.1:{srv.server_port}/__cmp__.html", wait_until="domcontentloaded")
    page.wait_for_function("window.ready")

    cols = len(PAIRS)
    w, h = 480, 640
    # 4 rows: phone-gold full, samosa-oil full, phone-gold closeup, samosa-oil closeup
    sheet = Image.new("RGB", (cols * w, 4 * h), (230, 223, 211))
    draw = ImageDraw.Draw(sheet)

    for ci, (pg_lbl, pg_url, so_lbl, so_url) in enumerate(PAIRS):
        for ri, (lbl, url, mode) in enumerate([
            (f"{pg_lbl} (full)", pg_url, "full"),
            (f"{so_lbl} (full)", so_url, "full"),
            (f"{pg_lbl} (head)", pg_url, "closeup"),
            (f"{so_lbl} (head)", so_url, "closeup"),
        ]):
            b64 = page.evaluate("([u, m]) => window.renderPair(u, m)", [url, mode])
            im = Image.open(io.BytesIO(base64.b64decode(b64)))
            sheet.paste(im, (ci * w, ri * h))
            draw.rectangle([ci * w + 8, ri * h + 8, ci * w + 310, ri * h + 34], fill=(28, 22, 18))
            draw.text((ci * w + 16, ri * h + 14), lbl, fill=(255, 240, 210))

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT_PATH, quality=92)
    print(f"Saved {OUT_PATH}")
    browser.close()
    srv.shutdown()
