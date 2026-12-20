import bpy, bmesh, math
from pathlib import Path

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, roughness=0.55, metallic=0.0, alpha=1.0, emission=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color[:3], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else 'OPAQUE'
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission[:3], 1.0)
        bsdf.inputs["Emission Strength"].default_value = 1.5
    return m

def add_bevel(obj, width=0.01, segments=2):
    mod = obj.modifiers.new("Bevel", 'BEVEL')
    mod.width = width
    mod.segments = segments
    mod.limit_method = 'ANGLE'
    return obj

def add_array(obj, count, offset):
    mod = obj.modifiers.new("Array", 'ARRAY')
    mod.count = count
    mod.use_relative_offset = False
    mod.use_constant_offset = True
    mod.constant_offset_displace = offset
    return obj

def box(name, size, loc, material, bevel=0.01, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if material:
        o.data.materials.append(material)
    if bevel > 0:
        add_bevel(o, bevel, 2)
    return o

def cyl(name, r, h, loc, material, segs=20, rot=(0,0,0), bevel=0.004):
    bpy.ops.mesh.primitive_cylinder_add(vertices=segs, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if material:
        o.data.materials.append(material)
    if bevel > 0:
        add_bevel(o, bevel, 1)
    return o

def sphere(name, r, loc, material, segs=16, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=10, radius=r, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if material:
        o.data.materials.append(material)
    return o

def torus(name, R, r, loc, material, rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=20, minor_segments=10, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    if material:
        o.data.materials.append(material)
    return o

def lathe(name, profile_rz, loc, material, steps=24):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for s in range(steps):
        ang = 2 * math.pi * s / steps
        ca, sa = math.cos(ang), math.sin(ang)
        ring = [bm.verts.new((r * ca, r * sa, z)) for r, z in profile_rz]
        rings.append(ring)
    for s in range(steps):
        r1 = rings[s]
        r2 = rings[(s + 1) % steps]
        for j in range(len(profile_rz) - 1):
            bm.faces.new((r1[j], r2[j], r2[j+1], r1[j+1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new(name, mesh)
    o.location = loc
    bpy.context.collection.objects.link(o)
    if material:
        o.data.materials.append(material)
    return o

def export_glb(rel_path):
    # Apply smooth shading + box/smart UVs so PBR normal/roughness maps wrap cleanly in Three.js
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.polygons:
            for p in o.data.polygons:
                p.use_smooth = True
            if not o.data.uv_layers:
                uv = o.data.uv_layers.new(name="UVMap").data
                verts = o.data.vertices
                for poly in o.data.polygons:
                    n = poly.normal
                    ax = max(range(3), key=lambda k: abs(n[k]))
                    for li in poly.loop_indices:
                        co = verts[o.data.loops[li].vertex_index].co
                        if ax == 0: uv[li].uv = (co.y * 1.2, co.z * 1.2)
                        elif ax == 1: uv[li].uv = (co.x * 1.2, co.z * 1.2)
                        else: uv[li].uv = (co.x * 1.2, co.y * 1.2)
    out = Path(__file__).resolve().parent.parent / rel_path
    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(
        filepath=str(out),
        export_format='GLB',
        export_apply=True,
        export_draco_mesh_compression_enable=False
    )
    print("Exported:", out)
