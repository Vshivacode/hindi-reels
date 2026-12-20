import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from common import reset, mat, box, cyl, sphere, torus, add_bevel, add_array, export_glb

reset()

red = mat("BusRed", (0.58, 0.06, 0.04), roughness=0.45, metallic=0.1)
cream = mat("BusCream", (0.90, 0.84, 0.68), roughness=0.5)
steel = mat("BusSteel", (0.65, 0.68, 0.70), roughness=0.28, metallic=0.85)
dark = mat("BusDark", (0.06, 0.07, 0.08), roughness=0.85)
chrome = mat("BusChrome", (0.85, 0.86, 0.88), roughness=0.18, metallic=0.95)
glass = mat("BusGlass", (0.14, 0.25, 0.32), roughness=0.1, metallic=0.3, alpha=0.65)
headlight = mat("Headlight", (1.0, 0.92, 0.68), roughness=0.1, emission=(1.0, 0.9, 0.6))
amber = mat("Indicator", (0.95, 0.45, 0.03), roughness=0.2, emission=(0.95, 0.4, 0.02))
tail = mat("TailLight", (0.85, 0.04, 0.03), roughness=0.2, emission=(0.8, 0.02, 0.02))
seatBlue = mat("SeatBlue", (0.10, 0.24, 0.42), roughness=0.8)
gold = mat("Gold", (0.90, 0.65, 0.14), roughness=0.3, metallic=0.75)

# 1. Lower & upper body shells + rounded roof + yellow/cream stripe (Blender Z-up: X=length, Y=width, Z=height)
box("LowerBody", (5.8, 2.12, 1.05), (0, 0, 1.02), red, bevel=0.05)
box("UpperBody", (5.72, 2.08, 1.02), (0, 0, 2.02), cream, bevel=0.08)
box("RoofCap", (5.60, 1.98, 0.16), (0, 0, 2.60), red, bevel=0.07)
box("BodyStripe", (5.84, 2.15, 0.08), (0, 0, 1.48), gold, bevel=0.01)

# 2. Front windscreen, wipers, grille slats, destination board
box("Windscreen", (0.04, 1.84, 0.72), (2.87, 0, 2.04), glass, bevel=0.01)
box("WindscreenFrame", (0.06, 1.90, 0.78), (2.85, 0, 2.04), dark, bevel=0.01)
for wz in (-0.38, 0.38):
    box(f"WiperArm_{wz}", (0.02, 0.02, 0.42), (2.90, wz, 1.84), dark, bevel=0.003, rot=(0.45, 0, 0))
box("DestBoard", (0.04, 1.25, 0.22), (2.88, 0, 2.48), dark, bevel=0.01)
for i in range(6):
    box(f"GrilleSlat_{i}", (0.04, 1.15, 0.03), (2.91, 0, 0.85 + i * 0.07), chrome, bevel=0.005)

# 3. Round headlights with chrome rims, indicators, dented bumper, license plate
for sz in (-0.72, 0.72):
    cyl(f"HeadlightRim_{sz}", 0.13, 0.06, (2.90, sz, 0.78), chrome, rot=(0, math.pi/2, 0))
    cyl(f"HeadlightBulb_{sz}", 0.10, 0.07, (2.91, sz, 0.78), headlight, rot=(0, math.pi/2, 0))
    cyl(f"Indicator_{sz}", 0.06, 0.05, (2.90, sz * 1.18, 0.78), amber, rot=(0, math.pi/2, 0))
    cyl(f"TailLamp_{sz}", 0.08, 0.05, (-2.91, sz, 0.82), tail, rot=(0, math.pi/2, 0))
box("FrontBumper", (0.14, 2.18, 0.16), (2.95, 0, 0.46), steel, bevel=0.03)
box("RearBumper", (0.14, 2.18, 0.16), (-2.95, 0, 0.46), steel, bevel=0.03)
box("LicensePlate", (0.02, 0.42, 0.12), (3.02, 0, 0.46), cream, bevel=0.004)

# 4. Side windows with metal frames + sliding pane bars (5 per side = 10 windows)
for side in (-1, 1):
    for i in range(5):
        wx = -1.9 + i * 0.98
        box(f"WinFrame_{side}_{i}", (0.86, 0.04, 0.66), (wx, side * 1.05, 2.04), dark, bevel=0.008)
        box(f"WinGlass_{side}_{i}", (0.80, 0.02, 0.60), (wx, side * 1.06, 2.04), glass, bevel=0.004)
        box(f"WinDivider_{side}_{i}", (0.02, 0.03, 0.60), (wx, side * 1.07, 2.04), steel, bevel=0.002)

# 5. Passenger door + chrome handrail + side mirrors on arms + fuel cap
box("DoorFrame", (0.78, 0.05, 1.85), (2.15, 1.05, 1.38), dark, bevel=0.01)
cyl("DoorHandrail", 0.018, 0.95, (2.48, 1.10, 1.25), chrome)
for side in (-1, 1):
    box(f"MirrorArm_{side}", (0.18, 0.02, 0.02), (2.82, side * 1.16, 1.98), dark, bevel=0.003)
    box(f"MirrorHead_{side}", (0.06, 0.14, 0.24), (2.88, side * 1.24, 1.92), dark, bevel=0.01)
cyl("FuelCap", 0.07, 0.04, (-1.2, -1.07, 0.72), chrome, rot=(math.pi/2, 0, 0))

# 6. Roof luggage rail (bars + stanchions) + rear ladder
box("RoofRailLeft", (3.8, 0.03, 0.03), (-0.4, -0.78, 2.82), steel, bevel=0.005)
box("RoofRailRight", (3.8, 0.03, 0.03), (-0.4, 0.78, 2.82), steel, bevel=0.005)
for i in range(6):
    box(f"LadderRung_{i}", (0.03, 0.42, 0.03), (-2.94, 0.45, 0.85 + i * 0.34), steel, bevel=0.004)
for lz in (0.24, 0.66):
    box(f"LadderSide_{lz}", (0.03, 0.03, 1.95), (-2.94, lz, 1.72), steel, bevel=0.004)

# 7. Interior seats + Ganesha idol on dashboard (visible through windscreen)
for i in range(5):
    for sy in (-0.58, 0.58):
        box(f"Seat_{i}_{sy}", (0.42, 0.48, 0.45), (-1.8 + i * 0.92, sy, 1.38), seatBlue, bevel=0.03)
sphere("DashGanesha", 0.09, (2.68, 0, 1.62), gold, scale=(0.9, 0.9, 1.25))

# 8. Wheel arches + 6 wheels with hubcaps and lug nuts (front single, rear dual)
wheel_specs = [(1.82, -0.96), (1.82, 0.96), (-1.65, -0.82), (-1.65, -1.02), (-1.65, 0.82), (-1.65, 1.02)]
for idx, (wx, wy) in enumerate(wheel_specs):
    cyl(f"Tyre_{idx}", 0.44, 0.20, (wx, wy, 0.44), dark, segs=24, rot=(math.pi/2, 0, 0), bevel=0.02)
    cyl(f"Rim_{idx}", 0.25, 0.22, (wx, wy, 0.44), steel, segs=18, rot=(math.pi/2, 0, 0), bevel=0.01)
    cyl(f"Hub_{idx}", 0.09, 0.24, (wx, wy, 0.44), red, segs=12, rot=(math.pi/2, 0, 0))
    for k in range(6):
        a = k * math.pi / 3
        sphere(f"Lug_{idx}_{k}", 0.015, (wx + 0.16 * math.cos(a), wy + (0.11 if wy > 0 else -0.11), 0.44 + 0.16 * math.sin(a)), chrome, segs=8)

# Note: Blender Z-up exports to glTF Y-up automatically; rotate so bus faces +X in Three.js
export_glb("models/bus.glb")
