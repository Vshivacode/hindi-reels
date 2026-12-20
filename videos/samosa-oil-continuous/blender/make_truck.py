import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from common import reset, mat, box, cyl, sphere, torus, export_glb

reset()

orange = mat("TruckOrange", (0.86, 0.38, 0.06), roughness=0.5, metallic=0.12)
yellow = mat("TruckYellow", (0.92, 0.72, 0.10), roughness=0.5)
green = mat("TruckGreen", (0.14, 0.42, 0.22), roughness=0.6)
dark = mat("TruckDark", (0.07, 0.08, 0.09), roughness=0.85)
steel = mat("TruckSteel", (0.68, 0.72, 0.74), roughness=0.3, metallic=0.85)
glass = mat("TruckGlass", (0.16, 0.28, 0.35), roughness=0.1, alpha=0.65)
marigold = mat("Marigold", (0.96, 0.48, 0.02), roughness=0.7)
head = mat("Headlight", (1.0, 0.92, 0.65), roughness=0.1, emission=(1.0, 0.9, 0.55))

# 1. Indian Cargo Truck Cabin + Nose + Windscreen + Decorative Crown
box("CabBody", (1.65, 2.08, 1.45), (1.85, 0, 1.25), orange, bevel=0.06)
box("CabNose", (0.75, 1.98, 0.85), (2.85, 0, 0.95), yellow, bevel=0.08)
box("CabCrown", (1.72, 2.14, 0.22), (1.85, 0, 2.05), green, bevel=0.04)
box("Windscreen", (0.04, 1.82, 0.58), (2.68, 0, 1.62), glass, bevel=0.01)
for sz in (-0.70, 0.70):
    cyl(f"Headlight_{sz}", 0.11, 0.06, (3.22, sz, 0.75), head, rot=(0, math.pi/2, 0))
    box(f"Mirror_{sz}", (0.05, 0.12, 0.22), (2.55, sz * 1.55, 1.65), dark, bevel=0.01)
box("FrontBumper", (0.14, 2.12, 0.18), (3.26, 0, 0.45), steel, bevel=0.03)
# Marigold garland across bumper
for i in range(9):
    sphere(f"Garland_{i}", 0.045, (3.32, -0.64 + i * 0.16, 0.55 - 0.06 * math.sin(i * math.pi / 8)), marigold)

# 2. Decorated Wooden Cargo Bed with side slats & "HORN OK PLEASE" rear gate
box("CargoFloor", (3.8, 2.12, 0.14), (-0.95, 0, 0.82), dark, bevel=0.02)
for sy in (-1.02, 1.02):
    for si in range(3):
        box(f"SideSlat_{sy}_{si}", (3.76, 0.06, 0.34), (-0.95, sy, 1.08 + si * 0.38), green if si % 2 else yellow, bevel=0.01)
box("RearGate", (0.06, 2.08, 1.15), (-2.85, 0, 1.45), orange, bevel=0.02)
box("RearArtBoard", (0.02, 1.65, 0.48), (-2.89, 0, 1.45), yellow, bevel=0.01)

# 3. 6 Wheels with rims & hubcaps + biodiesel fuel pump station beside depot
for idx, (wx, wy) in enumerate([(2.15, -0.95), (2.15, 0.95), (-0.65, -0.95), (-0.65, 0.95), (-1.85, -0.95), (-1.85, 0.95)]):
    cyl(f"Tyre_{idx}", 0.44, 0.22, (wx, wy, 0.44), dark, segs=22, rot=(math.pi/2, 0, 0), bevel=0.02)
    cyl(f"Rim_{idx}", 0.24, 0.24, (wx, wy, 0.44), steel, segs=14, rot=(math.pi/2, 0, 0), bevel=0.01)

export_glb("models/truck.glb")
