import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy, bmesh
from mathutils import Vector
from common import reset, mat, export_glb

reset()

crust = mat("SamosaCrust", (0.78, 0.46, 0.12), roughness=0.50, metallic=0.0)

# 1. Main plump tetrahedral samosa body
bm = bmesh.new()
v0 = bm.verts.new((-0.050, -0.032, 0.000))
v1 = bm.verts.new(( 0.050, -0.030, 0.000))
v2 = bm.verts.new(( 0.000,  0.048, 0.000))
v3 = bm.verts.new(( 0.002, -0.002, 0.078))

bm.faces.new((v0, v2, v1))
bm.faces.new((v0, v1, v3))
bm.faces.new((v1, v2, v3))
bm.faces.new((v2, v0, v3))

bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=5, use_grid_fill=True)
center = Vector((0.0, 0.0, 0.024))

for v in bm.verts:
    d = v.co - center
    if v.co.z > 0.003:
        puff = 0.008 * math.sin(min(1.0, d.length / 0.055) * math.pi)
        blister = 0.0014 * math.sin(v.co.x * 210 + v.co.y * 160) * math.cos(v.co.z * 230)
        v.co += d.normalized() * (puff + blister)
    v.co.z = max(0.0, v.co.z)

bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
mesh = bpy.data.meshes.new("SamosaBody")
bm.to_mesh(mesh)
bm.free()

body = bpy.data.objects.new("SamosaBody", mesh)
bpy.context.collection.objects.link(body)
body.data.materials.append(crust)
sub = body.modifiers.new("Subsurf", 'SUBSURF')
sub.levels = 1
sub.render_levels = 1

# 2. Clean, straight-edged folded pastry flap sitting smoothly outside the front face (no clipping)
bm2 = bmesh.new()
# Runs from apex down to bottom-left and bottom-center, puffed slightly outward (-Y) so it never clips SamosaBody
a0 = bm2.verts.new(( 0.002, -0.006, 0.077)) # apex
a1 = bm2.verts.new((-0.048, -0.034, 0.002)) # bottom-left
a2 = bm2.verts.new(( 0.012, -0.038, 0.002)) # bottom overlap edge
a3 = bm2.verts.new(( 0.008, -0.028, 0.042)) # mid overlap edge
a4 = bm2.verts.new((-0.022, -0.026, 0.040)) # mid left edge

bm2.faces.new((a0, a4, a3))
bm2.faces.new((a4, a1, a2, a3))

bmesh.ops.subdivide_edges(bm2, edges=bm2.edges, cuts=2, use_grid_fill=True)
for v in bm2.verts:
    if 0.005 < v.co.z < 0.072:
        v.co.y -= 0.004 * math.sin((v.co.z / 0.075) * math.pi)
bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
flap_mesh = bpy.data.meshes.new("SamosaFlap")
bm2.to_mesh(flap_mesh)
bm2.free()

flap = bpy.data.objects.new("SamosaFlap", flap_mesh)
bpy.context.collection.objects.link(flap)
flap.data.materials.append(crust)
sw = flap.modifiers.new("Shrinkwrap", 'SHRINKWRAP')
sw.target = body
sw.offset = 0.0012
sol = flap.modifiers.new("Solidify", 'SOLIDIFY')
sol.thickness = 0.0025
sol.offset = 1.0
sub2 = flap.modifiers.new("Subsurf", 'SUBSURF')
sub2.levels = 1
sub2.render_levels = 1

export_glb("models/samosa.glb")
