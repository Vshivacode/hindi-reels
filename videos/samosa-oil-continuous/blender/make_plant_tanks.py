import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from common import reset, mat, box, cyl, sphere, torus, lathe, export_glb

reset()

steel = mat("BrushedSteel", (0.62, 0.66, 0.70), roughness=0.30, metallic=0.88)
darkSteel = mat("DarkSteel", (0.24, 0.27, 0.30), roughness=0.50, metallic=0.75)
copper = mat("CopperPipe", (0.76, 0.40, 0.18), roughness=0.35, metallic=0.82)
valveRed = mat("ValveRed", (0.72, 0.08, 0.06), roughness=0.40, metallic=0.25)
brass = mat("BrassGauge", (0.82, 0.60, 0.16), roughness=0.28, metallic=0.85)
glass = mat("SightGlass", (0.82, 0.94, 0.98), roughness=0.08, alpha=0.42)
goldFuel = mat("GoldFuel", (0.98, 0.72, 0.12), roughness=0.15, emission=(0.45, 0.30, 0.02))
yellow = mat("SafetyYellow", (0.90, 0.68, 0.08), roughness=0.5)

# Torispherical dished tank builder (lathe profile, weld seam, manhole, nozzles, sight glass, ladder, legs)
def build_tank(prefix, x, y, r=0.48, h=1.40, with_ladder=True):
    # Lathe profile with dished bottom and dished top
    prof = [
        (0.001, 0.0), (r * 0.55, 0.03), (r * 0.88, 0.10), (r, 0.20),
        (r, 0.20 + h), (r * 0.88, 0.30 + h), (r * 0.55, 0.37 + h), (0.001, 0.40 + h)
    ]
    lathe(f"{prefix}_Shell", prof, (x, y, 0.42), steel, steps=28)
    # Vertical weld seam + insulation straps
    box(f"{prefix}_WeldSeam", (0.015, 0.015, h), (x, y + r + 0.003, 0.62 + h / 2), darkSteel, bevel=0.003)
    for sz in (0.72, 1.32, 1.82):
        torus(f"{prefix}_Strap_{sz}", r + 0.01, 0.012, (x, y, sz), darkSteel)
    # 4 legs with base plates
    for a_i in range(4):
        a = a_i * math.pi / 2 + math.pi / 4
        lx, ly = x + (r - 0.06) * math.cos(a), y + (r - 0.06) * math.sin(a)
        cyl(f"{prefix}_Leg_{a_i}", 0.04, 0.55, (lx, ly, 0.275), darkSteel)
        box(f"{prefix}_Plate_{a_i}", (0.14, 0.14, 0.025), (lx, ly, 0.0125), darkSteel, bevel=0.004)
    # Bolted manhole on front
    cyl(f"{prefix}_Manhole", 0.16, 0.08, (x, y + r + 0.02, 1.15), darkSteel, rot=(math.pi/2, 0, 0))
    for k in range(8):
        a = k * math.pi / 4
        cyl(f"{prefix}_Bolt_{k}", 0.012, 0.03, (x + 0.13 * math.cos(a), y + r + 0.06, 1.15 + 0.13 * math.sin(a)), steel, segs=6, rot=(math.pi/2, 0, 0))
    # Sight glass + golden liquid inside + pressure gauge
    cyl(f"{prefix}_SightTube", 0.04, 0.78, (x + r * 0.65, y + r * 0.78, 1.25), glass)
    cyl(f"{prefix}_SightFluid", 0.032, 0.64, (x + r * 0.65, y + r * 0.78, 1.20), goldFuel)
    cyl(f"{prefix}_Gauge", 0.065, 0.035, (x - r * 0.45, y + r + 0.05, 1.65), brass, rot=(math.pi/2, 0, 0))
    if with_ladder:
        for sx in (-0.16, 0.16):
            box(f"{prefix}_LadderSide_{sx}", (0.025, 0.025, 2.05), (x - r - 0.12, y + sx, 1.05), yellow, bevel=0.004)
        for ri in range(6):
            box(f"{prefix}_Rung_{ri}", (0.02, 0.34, 0.02), (x - r - 0.12, y, 0.35 + ri * 0.30), yellow, bevel=0.003)

build_tank("Heat", -1.4, 0, r=0.46, h=1.35, with_ladder=True)
build_tank("React", 0.0, 0, r=0.44, h=1.25, with_ladder=False)
build_tank("B100", 1.4, 0, r=0.48, h=1.45, with_ladder=True)

# Overhead pipe manifold with flanges & red valve wheels
cyl("ManifoldPipe", 0.045, 3.2, (0, 0.45, 1.45), copper, rot=(0, math.pi/2, 0))
for vx in (-0.7, 0.7):
    cyl(f"Flange_{vx}", 0.085, 0.03, (vx, 0.45, 1.45), darkSteel, rot=(0, math.pi/2, 0))
    torus(f"Valve_{vx}", 0.09, 0.016, (vx, 0.56, 1.45), valveRed, rot=(math.pi/2, 0, 0))

# Control panel with switches and gauges
box("ControlBox", (0.55, 0.25, 0.85), (-2.25, 0.35, 1.15), darkSteel, bevel=0.02)
box("ControlStand", (0.12, 0.12, 0.75), (-2.25, 0.35, 0.38), darkSteel, bevel=0.01)
for gi in range(3):
    cyl(f"PanelGauge_{gi}", 0.045, 0.02, (-2.42 + gi * 0.17, 0.48, 1.35), brass, rot=(math.pi/2, 0, 0))
    cyl(f"PanelBtn_{gi}", 0.018, 0.025, (-2.42 + gi * 0.17, 0.48, 1.05), valveRed if gi == 0 else yellow, rot=(math.pi/2, 0, 0))

# Chemical dosing drums ("METHANOL" and "CATALYST") + glycerin drain pot + lab bench
cyl("MethanolDrum", 0.22, 0.65, (-0.55, 0.72, 0.325), mat("MethanolBlue", (0.10, 0.32, 0.68), roughness=0.5), segs=20, bevel=0.02)
cyl("CatalystDrum", 0.20, 0.60, (0.05, 0.78, 0.30), mat("CatalystOrange", (0.85, 0.38, 0.08), roughness=0.5), segs=20, bevel=0.02)
cyl("GlycerinPot", 0.14, 0.24, (0.55, 0.62, 0.12), darkSteel, segs=16, bevel=0.01)
# Lab bench with beakers & microscope
box("LabBench", (1.10, 0.60, 0.76), (2.55, 0.65, 0.38), mat("LabWood", (0.38, 0.22, 0.12), roughness=0.7), bevel=0.015)
for bi in range(3):
    cyl(f"Beaker_{bi}", 0.045, 0.14, (2.25 + bi * 0.16, 0.65, 0.83), glass, segs=14)
cyl("MicroscopeBase", 0.08, 0.03, (2.82, 0.65, 0.78), darkSteel)
cyl("MicroscopeTube", 0.025, 0.18, (2.82, 0.65, 0.92), steel, rot=(0.25, 0, 0))

export_glb("models/plant_tanks.glb")
