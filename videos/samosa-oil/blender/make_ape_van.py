import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from common import reset, mat, box, cyl, sphere, torus, export_glb

reset()

yellow = mat("ApeYellow", (0.88, 0.60, 0.08), roughness=0.5, metallic=0.12)
cream = mat("ApeCream", (0.92, 0.88, 0.76), roughness=0.55)
dark = mat("ApeDark", (0.08, 0.09, 0.10), roughness=0.82)
steel = mat("ApeSteel", (0.58, 0.62, 0.65), roughness=0.32, metallic=0.82)
glass = mat("ApeGlass", (0.20, 0.34, 0.42), roughness=0.1, alpha=0.65)
head = mat("ApeHeadlight", (1.0, 0.92, 0.65), roughness=0.1, emission=(1.0, 0.9, 0.55))
blueCan = mat("JerryCanBlue", (0.07, 0.30, 0.68), roughness=0.45)
marigold = mat("Marigold", (0.95, 0.48, 0.02), roughness=0.7)
chilli = mat("ChilliGreen", (0.14, 0.52, 0.12), roughness=0.5)

# 1. Curved front cabin, nose cowl, roof, windscreen + wiper, single headlight
box("CabBase", (1.05, 1.02, 0.75), (0.72, 0, 0.62), yellow, bevel=0.06)
box("CabNose", (0.48, 0.86, 0.65), (1.28, 0, 0.56), yellow, bevel=0.12, rot=(0, 0.22, 0))
box("CabRoof", (1.08, 1.04, 0.12), (0.70, 0, 1.48), cream, bevel=0.04)
box("CabWindscreen", (0.04, 0.84, 0.52), (1.18, 0, 1.15), glass, bevel=0.01, rot=(0, -0.18, 0))
box("CabWiper", (0.02, 0.32, 0.02), (1.22, 0, 1.02), dark, bevel=0.003, rot=(0.4, 0, 0))
cyl("HeadlightRim", 0.10, 0.06, (1.50, 0, 0.62), steel, rot=(0, math.pi/2, 0))
cyl("HeadlightLamp", 0.08, 0.07, (1.51, 0, 0.62), head, rot=(0, math.pi/2, 0))
# Handlebar steering + front mudguard
cyl("Handlebar", 0.018, 0.62, (0.95, 0, 0.96), steel)
box("FrontFender", (0.42, 0.22, 0.10), (1.28, 0, 0.42), yellow, bevel=0.04)

# 2. Mirrors with marigold garland + lemon-chilli charm
for sy in (-0.56, 0.56):
    box(f"MirrorArm_{sy}", (0.14, 0.02, 0.02), (1.14, sy, 1.16), dark)
    box(f"Mirror_{sy}", (0.04, 0.12, 0.08), (1.16, sy * 1.08, 1.14), dark, bevel=0.01)
for i in range(4):
    sphere(f"Marigold_{i}", 0.032, (1.16, 0.60, 1.06 - i * 0.05), marigold)
sphere("Lemon", 0.03, (1.42, 0, 0.34), mat("Lemon", (0.9, 0.85, 0.08)))
cyl("Chilli", 0.012, 0.07, (1.42, 0, 0.28), chilli)

# 3. Open cargo box with side rails, rear step, spare tyre
box("CargoBed", (1.68, 1.16, 0.12), (-0.65, 0, 0.38), dark, bevel=0.02)
for sy in (-0.56, 0.56):
    box(f"CargoSide_{sy}", (1.66, 0.04, 0.46), (-0.65, sy, 0.65), yellow, bevel=0.01)
    box(f"CargoRail_{sy}", (1.66, 0.03, 0.03), (-0.65, sy, 0.98), steel, bevel=0.005)
box("RearGate", (0.05, 1.14, 0.44), (-1.48, 0, 0.65), yellow, bevel=0.01)
box("RearStep", (0.18, 0.95, 0.05), (-1.56, 0, 0.32), steel, bevel=0.01)

# 4. 3 Treaded wheels + 1 spare tyre mounted behind cab
for idx, (wx, wy) in enumerate([(1.28, 0), (-1.08, -0.56), (-1.08, 0.56)]):
    cyl(f"Wheel_{idx}", 0.24, 0.14, (wx, wy, 0.24), dark, segs=20, rot=(math.pi/2, 0, 0), bevel=0.02)
    cyl(f"WheelRim_{idx}", 0.14, 0.15, (wx, wy, 0.24), steel, segs=14, rot=(math.pi/2, 0, 0), bevel=0.008)
cyl("SpareTyre", 0.22, 0.12, (0.16, 0, 0.72), dark, segs=18, rot=(0, math.pi/2, 0), bevel=0.02)

# 5. 8 Detailed 20L blue plastic jerrycans (body + handle + screw cap)
for i in range(8):
    cx = -1.20 + (i % 4) * 0.34
    cy = -0.26 if i < 4 else 0.26
    box(f"Can_{i}", (0.28, 0.22, 0.38), (cx, cy, 0.64), blueCan, bevel=0.025)
    box(f"CanHandle_{i}", (0.12, 0.04, 0.05), (cx - 0.04, cy, 0.85), blueCan, bevel=0.008)
    cyl(f"CanCap_{i}", 0.032, 0.03, (cx + 0.07, cy, 0.85), cream, segs=12)

export_glb("models/ape_van.glb")
