"""Automated Gate C-F checks: GLB minimums, banned GLBs, 14-shot contact sheet, brightness & edge density."""
import base64, io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from browser import player
from render import build, frames, scene

ROOT = Path(__file__).resolve().parent.parent
REVIEW = ROOT / "review"
REVIEW.mkdir(exist_ok=True)

# 1. Hero GLB mesh & triangle minimums
for name in ("samosa_stall", "ape_van", "plant_tanks", "bus", "truck"):
    with open(ROOT / "models" / f"{name}.glb", "rb") as f:
        f.read(12); l = struct.unpack("<I", f.read(4))[0]; f.read(4); g = json.loads(f.read(l))
    mc = len(g.get("meshes", []))
    tc = sum(g["accessors"][p["indices"]]["count"] // 3 for m in g.get("meshes", []) for p in m.get("primitives", []) if "indices" in p)
    print(f"GLB {name:14s}: {mc:3d} meshes, {tc:5d} tris")
    assert mc >= 15 and tc >= 500

# 2. Banned phone-gold GLBs check
cast_txt = (ROOT / "cast.js").read_text("utf-8")
for banned in ("seth.glb", "pintu.glb", "pintu_ask.glb", "vendor.glb", "worker4.glb", "worker8.glb"):
    assert banned not in cast_txt, f"Banned GLB found in cast.js: {banned}"
print("Banned GLB check: PASS (0 reused phone-gold rigs)")

# 3. Render 1 mid-frame per shot -> contact_sheet.jpg + brightness & edge density
shots, _ = build(30, offline=True)
batches = frames(shots, 30)
tiles = []

with player(software=True) as load:
    pages = {loc: load(loc, 360, False) for loc in ("street", "plant")}
    for q, b in zip(shots, batches):
        loc = scene(q)
        f = b[len(b) // 2]
        jpg = base64.b64decode(pages[loc].evaluate("f => window.frame(f)", f))
        im = Image.open(io.BytesIO(jpg)).convert("RGB")
        arr = np.asarray(im, dtype=np.float32) / 255.0
        brightness = float(arr.mean() * 100.0)
        edges = float(np.asarray(im.convert("L").filter(ImageFilter.FIND_EDGES), dtype=np.float32).mean())
        flag = " [FLAG]" if (brightness < 20 or brightness > 70 or edges < 3.0) else ""
        print(f"Shot {q['line']:2d} ({q['key']:9s} / {f['cut']:14s}): brightness={brightness:5.1f}%  edge={edges:5.2f}{flag}")
        tiles.append(im)
    for p in pages.values():
        p.close()

# Assemble 7x2 contact sheet
W, H = 360, 640
sheet = Image.new("RGB", (W * 7, H * 2))
for i, im in enumerate(tiles):
    sheet.paste(im.resize((W, H)), ((i % 7) * W, (i // 7) * H))
sheet.save(REVIEW / "contact_sheet.jpg", quality=90)
print("Saved review/contact_sheet.jpg")
