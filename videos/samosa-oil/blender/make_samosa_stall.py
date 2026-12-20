import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from common import reset, mat, box, cyl, sphere, torus, lathe, export_glb

reset()

blueWood = mat("StallBlue", (0.12, 0.28, 0.42), roughness=0.72)
darkWood = mat("StallWood", (0.28, 0.16, 0.08), roughness=0.75)
tinRust = mat("TinRust", (0.22, 0.19, 0.17), roughness=0.78, metallic=0.45)
iron = mat("KadhaiIron", (0.10, 0.09, 0.09), roughness=0.70, metallic=0.65)
steel = mat("SteelProp", (0.72, 0.76, 0.78), roughness=0.25, metallic=0.88)
brass = mat("BrassProp", (0.82, 0.58, 0.18), roughness=0.32, metallic=0.80)
glass = mat("CaseGlass", (0.80, 0.92, 0.96), roughness=0.10, alpha=0.36)
redCyl = mat("GasRed", (0.72, 0.08, 0.06), roughness=0.45, metallic=0.2)
brick = mat("BrickChulha", (0.45, 0.18, 0.10), roughness=0.88)
samosa = mat("SamosaGold", (0.78, 0.46, 0.12), roughness=0.62)
blackOil = mat("BlackOil", (0.04, 0.025, 0.01), roughness=0.12, metallic=0.2)
chutneyGreen = mat("ChutneyGreen", (0.14, 0.48, 0.14), roughness=0.45)
chutneyRed = mat("ChutneyRed", (0.52, 0.10, 0.08), roughness=0.45)
bulbMat = mat("Bulb100W", (1.0, 0.90, 0.55), roughness=0.1, emission=(1.0, 0.85, 0.45))

# 1. Cart base with blue planks, cart wheels, counter top, corner posts, corrugated tin roof
box("CartBody", (2.45, 1.08, 0.72), (0, 0, 0.56), blueWood, bevel=0.025)
for wx in (-0.98, 0.98):
    for wy in (-0.54, 0.54):
        cyl(f"CartWheel_{wx}_{wy}", 0.22, 0.08, (wx, wy, 0.22), iron, segs=20, rot=(math.pi/2, 0, 0), bevel=0.01)
        cyl(f"CartHub_{wx}_{wy}", 0.07, 0.10, (wx, wy, 0.22), brass, segs=12, rot=(math.pi/2, 0, 0))
box("CartTop", (2.60, 1.22, 0.07), (0, 0, 0.95), darkWood, bevel=0.015)
for sx in (-1.15, 1.15):
    for sy in (-0.48, 0.48):
        box(f"Post_{sx}_{sy}", (0.07, 0.07, 1.65), (sx, sy, 1.76), tinRust, bevel=0.008)
# Corrugated tin roof ribs
for ri in range(14):
    box(f"RoofRib_{ri}", (0.18, 1.48, 0.04), (-1.20 + ri * 0.185, 0, 2.60), tinRust, bevel=0.012, rot=(0.08, 0, 0))
box("BannerBoard", (2.48, 0.05, 0.48), (0, 0.58, 2.28), redCyl, bevel=0.01)
# Used oil drum + funnel beside the cart
cyl("UsedOilDrum", 0.22, 0.58, (1.52, 0.15, 0.29), tinRust, segs=20, bevel=0.02)
lathe("OilFunnel", [(0.025, 0.0), (0.025, 0.08), (0.16, 0.22), (0.15, 0.22), (0.02, 0.08)], (1.52, 0.15, 0.58), steel, steps=18)
# Stool and jute sack bed for Chintu
cyl("VendorStool", 0.18, 0.04, (-1.45, -0.25, 0.36), darkWood, segs=16)
for lx, ly in [(-1.55,-0.35),(-1.35,-0.35),(-1.55,-0.15),(-1.35,-0.15)]:
    cyl(f"StoolLeg_{lx}_{ly}", 0.02, 0.36, (lx, ly, 0.18), darkWood)
box("ChintuSack", (0.62, 0.46, 0.05), (-0.45, 0.48, 0.025), mat("JuteSack", (0.58, 0.44, 0.26), roughness=0.95), bevel=0.02)

# 2. Hanging 100W yellow bulb with plastic shade
cyl("BulbCord", 0.006, 0.38, (-0.55, 0.45, 2.15), iron)
cyl("BulbShade", 0.11, 0.06, (-0.55, 0.45, 1.96), blueWood)
sphere("BulbGlow", 0.042, (-0.55, 0.45, 1.91), bulbMat)

# 3. Glass display case + stacked triangular samosas
box("DisplayCase", (0.86, 0.48, 0.44), (-0.65, 0.28, 1.16), glass, bevel=0.006)
box("DisplayFrame", (0.88, 0.50, 0.03), (-0.65, 0.28, 0.95), steel, bevel=0.005)
for si in range(9):
    sx = -0.88 + (si % 3) * 0.20
    sy = 0.20 + (si % 2) * 0.14
    sz = 1.00 + (si // 3) * 0.08
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.055, depth=0.08, location=(sx, sy, sz), rotation=(0, 0, si * 0.6))
    o = bpy.context.active_object; o.name = f"Samosa_{si}"; o.data.materials.append(samosa)

# 4. Brick chulha + gas cylinder + hammered black kadhai with 2 handles + oil surface
box("ChulhaBase", (0.54, 0.54, 0.34), (0.45, 0.20, 1.10), brick, bevel=0.015)
cyl("GasCylinder", 0.17, 0.52, (0.45, 0.10, 0.26), redCyl, segs=20, bevel=0.03)
cyl("CylNeck", 0.06, 0.08, (0.45, 0.10, 0.55), steel)
torus("CylGuard", 0.09, 0.015, (0.45, 0.10, 0.59), redCyl)
# Kadhai via lathe
k_prof = [(0.001, 0.0), (0.14, 0.02), (0.24, 0.08), (0.28, 0.16), (0.26, 0.16), (0.22, 0.08), (0.12, 0.025), (0.001, 0.015)]
lathe("Kadhai", k_prof, (0.45, 0.20, 1.26), iron, steps=28)
for hx in (-0.28, 0.28):
    torus(f"KadhaiHandle_{hx}", 0.045, 0.010, (0.45 + hx, 0.20, 1.40), iron, rot=(0, math.pi/2, 0))
cyl("OilSurface", 0.24, 0.01, (0.45, 0.20, 1.38), blackOil, segs=24)

# Marigold garland along canopy + brass counter studs + Ganesha frame
marigold = mat("Marigold", (0.95, 0.48, 0.02), roughness=0.7)
for gi in range(22):
    u = gi / 21.0
    gx = -1.15 + u * 2.30
    gz = 2.02 - 0.14 * math.sin(u * math.pi)
    sphere(f"Garland_{gi}", 0.036, (gx, 0.56, gz), marigold if gi % 3 else redCyl)
for mi in range(5):
    mx = -0.92 + mi * 0.46
    torus(f"CounterMedallion_{mi}", 0.08, 0.01, (mx, 0.55, 0.56), brass, rot=(math.pi/2, 0, 0))
    sphere(f"CounterStud_{mi}", 0.025, (mx, 0.56, 0.56), brass)
box("GaneshaFrame", (0.24, 0.02, 0.30), (-1.05, -0.44, 1.55), brass, bevel=0.008)

# 5. Props: thali stack, jhara ladle, steel dabbas, chutney bowls, transistor radio, cash tin
for ti in range(4):
    cyl(f"Thali_{ti}", 0.13, 0.012, (-0.12, -0.15, 0.96 + ti * 0.014), steel, segs=20)
for di in range(2):
    cyl(f"Dabba_{di}", 0.075, 0.14, (0.92 + di * 0.17, -0.15, 1.02), steel, segs=18)
for bi, col in enumerate([chutneyGreen, chutneyRed]):
    bx = -0.05 + bi * 0.17
    cyl(f"ChutneyBowl_{bi}", 0.065, 0.045, (bx, 0.35, 0.97), steel, segs=16)
    cyl(f"Chutney_{bi}", 0.058, 0.01, (bx, 0.35, 0.99), col, segs=16)
box("Radio", (0.16, 0.08, 0.11), (-0.98, -0.20, 1.00), iron, bevel=0.01)
box("CashTin", (0.18, 0.13, 0.07), (0.05, -0.28, 0.98), brass, bevel=0.008)
cyl("RadioAntenna", 0.004, 0.22, (-0.92, -0.20, 1.16), steel, rot=(0, 0.2, 0))

export_glb("models/samosa_stall.glb")
