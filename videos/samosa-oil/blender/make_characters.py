"""Build 9 unique realistic Indian characters using MPFB2 (MakeHuman for Blender 5.2) and export to models/*.glb."""
import inspect
import math
import random
from pathlib import Path
import bmesh
import bpy
from mathutils import Vector

from bl_ext.blender_org.mpfb.services.humanservice import HumanService as H
from bl_ext.blender_org.mpfb.services.targetservice import TargetService as T

OUT_DIR = Path(__file__).resolve().parent.parent / "models"
OUT_DIR.mkdir(parents=True, exist_ok=True)
LIBRARY = Path(bpy.utils.extension_path_user("bl_ext.blender_org.mpfb")) / "data"
MORPHS = Path(inspect.getfile(H)).parents[1] / "data" / "targets"


def _pack_image(name, w, h, pixels_fn):
    img = bpy.data.images.new(name, width=w, height=h, alpha=False)
    buf = [0.0] * (w * h * 4)
    for y in range(h):
        v = y / max(1, h - 1)
        for x in range(w):
            u = x / max(1, w - 1)
            r, g, b = pixels_fn(u, v, x, y)
            idx = (y * w + x) * 4
            buf[idx] = max(0.0, min(1.0, r))
            buf[idx + 1] = max(0.0, min(1.0, g))
            buf[idx + 2] = max(0.0, min(1.0, b))
            buf[idx + 3] = 1.0
    img.pixels.foreach_set(buf)
    img.pack()
    return img


def make_fabric_mat(name, base_rgb, pattern="weave", accent_rgb=(0.9, 0.85, 0.75), rough=0.80):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    br, bg, bb = base_rgb
    ar, ag, ab = accent_rgb
    rng = random.Random(hash(name) & 0xFFFF)

    def px(u, v, x, y):
        warp = math.sin(x * 1.35) * 0.022
        weft = math.sin(y * 1.35) * 0.022
        noise = (rng.random() - 0.5) * 0.018
        r, g, b = br + warp + weft + noise, bg + warp + weft + noise, bb + warp + weft + noise
        if pattern == "micro_check":
            gx = (x % 20) < 2 or ((x + 10) % 20) < 1
            gy = (y % 20) < 2 or ((y + 10) % 20) < 1
            if gx or gy:
                f = 0.45 if (gx and gy) else 0.30
                r = r * (1 - f) + ar * f
                g = g * (1 - f) + ag * f
                b = b * (1 - f) + ab * f
        elif pattern == "denim":
            tw = math.sin((x + y) * 1.1) * 0.035
            r += tw * 0.7
            g += tw * 0.85
            b += tw * 1.1
        elif pattern == "coverall":
            if (0.42 < v < 0.47) or (0.72 < v < 0.76):
                r, g, b = ar, ag, ab
        elif pattern == "saree_zari":
            if v < 0.12 or v > 0.88:
                gld = 0.7 + 0.3 * math.sin(x * 0.8)
                r, g, b = ar * gld, ag * gld, ab * gld
        return (r, g, b)

    img = _pack_image(f"{name}_tex", 256, 256, px)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    return mat


def make_simple_mat(name, rgb, rough=0.65, metal=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    return mat


def apply_indian_skin(human_obj, skin_asset, tint_rgb):
    """Load the MPFB diffuse skin PNG, tint it to warm Indian skin tones, pack it, and assign a clean glTF Principled BSDF."""
    tr, tg, tb = tint_rgb
    png_path = next((LIBRARY / "skins" / skin_asset).glob("*.png"))
    src_img = bpy.data.images.load(str(png_path))
    w, h = src_img.size[0], src_img.size[1]
    px = list(src_img.pixels[:])
    for i in range(0, len(px), 4):
        px[i] = min(1.0, px[i] * tr)
        px[i + 1] = min(1.0, px[i + 1] * tg)
        px[i + 2] = min(1.0, px[i + 2] * tb)
    new_img = bpy.data.images.new(f"{human_obj.name}_skin", width=w, height=h, alpha=False)
    new_img.pixels.foreach_set(px)
    new_img.pack()

    mat = bpy.data.materials.new(f"{human_obj.name}_Skin")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = new_img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.56
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.30

    human_obj.data.materials.clear()
    human_obj.data.materials.append(mat)


def recolor_simple_mats(obj, rgb, rough=0.72):
    for mat in obj.data.materials:
        if not mat or not mat.use_nodes:
            continue
        nt = mat.node_tree
        bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        for l in list(bsdf.inputs["Base Color"].links):
            nt.links.remove(l)
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Roughness"].default_value = rough


def split_upper_lower_garments(cloth_obj, upper_mat, lower_mat):
    """Assign distinct upper (shirt/jacket) and lower (trousers/skirt) materials by mesh island Z-height."""
    cloth_obj.data.materials.clear()
    cloth_obj.data.materials.append(upper_mat)
    cloth_obj.data.materials.append(lower_mat)

    bm = bmesh.new()
    bm.from_mesh(cloth_obj.data)
    seen = set()
    for v in bm.verts:
        if v in seen:
            continue
        stack = [v]
        island = []
        while stack:
            cur = stack.pop()
            if cur in seen:
                continue
            seen.add(cur)
            island.append(cur)
            for e in cur.link_edges:
                stack.append(e.other_vert(cur))
        z_min = min(x.co.z for x in island)
        z_max = max(x.co.z for x in island)
        # Upper garment starts above ~0.72m; lower garment extends below ~0.72m
        mat_idx = 0 if (z_min > 0.72 or z_max > 1.15) else 1
        iv_set = set(island)
        for f in bm.faces:
            if f.verts[0] in iv_set:
                f.material_index = mat_idx
    bm.to_mesh(cloth_obj.data)
    bm.free()


def add_headgear(rig, human_obj, hat_type, hat_rgb):
    if not hat_type:
        return
    head_bname = next((b.name for b in rig.data.bones if b.name.endswith("Head")), "Head")
    hb = rig.data.bones.get(head_bname)
    # Use world-space skull top (or Head bone tail)
    z_top = max((human_obj.matrix_world @ v.co).z for v in human_obj.data.vertices)
    top_verts = [(human_obj.matrix_world @ v.co) for v in human_obj.data.vertices if (human_obj.matrix_world @ v.co).z > z_top - 0.08]
    cx = sum(v.x for v in top_verts) / len(top_verts)
    cy = sum(v.y for v in top_verts) / len(top_verts)
    hat_m = make_simple_mat(f"{human_obj.name}_Hat", hat_rgb, rough=0.35 if hat_type == "helmet" else 0.78)
    objs = []

    if hat_type == "helmet":
        hz = (hb.head_local.z + 0.145) if hb else (z_top - 0.105)
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=0.114)
        for v in list(bm.verts):
            if v.co.z < -0.015:
                bm.verts.remove(v)
            else:
                v.co.x = cx + v.co.x * 0.96
                v.co.y = cy + v.co.y * 1.08
                v.co.z = hz + v.co.z * 0.85
        m_hel = bpy.data.meshes.new("HelmetDome")
        bm.to_mesh(m_hel)
        bm.free()
        hel = bpy.data.objects.new("HelmetDome", m_hel)
        bpy.context.collection.objects.link(hel)
        objs.append(hel)

        bm2 = bmesh.new()
        bmesh.ops.create_cone(bm2, cap_ends=True, cap_tris=False, segments=20, radius1=0.118, radius2=0.118, depth=0.009)
        for v in bm2.verts:
            v.co.x = cx + v.co.x * 0.95
            v.co.y = (cy - 0.042) + v.co.y * 1.18
            v.co.z = (hz - 0.004) + v.co.z
        m_brim = bpy.data.meshes.new("HelmetBrim")
        bm2.to_mesh(m_brim)
        bm2.free()
        brim = bpy.data.objects.new("HelmetBrim", m_brim)
        bpy.context.collection.objects.link(brim)
        objs.append(brim)
    elif hat_type in ("nehru_cap", "skullcap", "visor_cap"):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=24, radius1=0.098, radius2=0.094, depth=0.065)
        for v in bm.verts:
            v.co.x = cx + v.co.x * 0.94
            v.co.y = cy + v.co.y * 1.06
            v.co.z = (z_top - 0.028) + v.co.z
        m_cap = bpy.data.meshes.new("Cap")
        bm.to_mesh(m_cap)
        bm.free()
        cap = bpy.data.objects.new("Cap", m_cap)
        bpy.context.collection.objects.link(cap)
        objs.append(cap)
        if hat_type == "visor_cap":
            bm2 = bmesh.new()
            bmesh.ops.create_cone(bm2, cap_ends=True, cap_tris=False, segments=18, radius1=0.104, radius2=0.104, depth=0.009)
            for v in bm2.verts:
                v.co.x = cx + v.co.x * 0.92
                v.co.y = (cy - 0.052) + v.co.y * 1.10
                v.co.z = (z_top - 0.056) + v.co.z
            m_vis = bpy.data.meshes.new("Visor")
            bm2.to_mesh(m_vis)
            bm2.free()
            vis = bpy.data.objects.new("Visor", m_vis)
            bpy.context.collection.objects.link(vis)
            vis.data.materials.append(make_simple_mat(f"{human_obj.name}_Visor", (0.06, 0.06, 0.07), rough=0.35))
            objs.append(vis)

    for ob in objs:
        if not ob.data.materials:
            ob.data.materials.append(hat_m)
        for p in ob.data.polygons:
            p.use_smooth = True
        vg = ob.vertex_groups.new(name=head_bname)
        vg.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
        ob.parent = rig
        ob.modifiers.new("Armature", "ARMATURE").object = rig


def build_character(cfg):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    cid = cfg["id"]

    traits = T.get_default_macro_info_dict()
    traits.update(
        gender=cfg["gender"],
        age=cfg["age"],
        muscle=cfg["muscle"],
        weight=cfg["weight"],
        height=cfg["height"],
        race={"african": 0.15, "asian": 0.45, "caucasian": 0.40},
    )
    human = H.create_human(macro_detail_dict=traits)
    human.name = cid

    def shape(key, val):
        p = MORPHS / f"{key}.target.gz"
        if p.exists():
            T.load_target(human, str(p), weight=val)

    shape(cfg.get("head_shape", "head/head-oval"), cfg.get("head_w", 0.25))
    shape("nose/nose-scale-depth-incr", cfg.get("nose", 0.28))
    shape("nose/nose-nostrils-width-incr", 0.18)
    shape("chin/chin-height-incr", 0.12)

    rig = H.add_builtin_rig(human, "mixamo", import_weights=True)

    def fit(category, key, mode):
        seen = set(bpy.context.scene.objects)
        p = next((LIBRARY / category / key).glob("*.mhclo"))
        H.add_mhclo_asset(str(p), human, asset_type=mode, subdiv_levels=1)
        obj = next(x for x in bpy.context.scene.objects if x not in seen and x.type == "MESH")
        obj.name = f"{cid}_{mode}_{key}"
        return obj

    human.modifiers.new("Subsurf", "SUBSURF").levels = 1
    apply_indian_skin(human, cfg["skin_asset"], cfg["skin_tint"])

    fit("eyes", "high-poly", "Eyes")
    recolor_simple_mats(fit("eyebrows", cfg["eyebrow"], "Eyebrows"), (0.04, 0.03, 0.025), rough=0.8)
    recolor_simple_mats(fit("hair", cfg["hair"], "Hair"), cfg.get("hair_col", (0.06, 0.045, 0.035)), rough=0.82)

    if cfg.get("facial_hair"):
        recolor_simple_mats(fit("clothes", cfg["facial_hair"], "Clothes"), cfg.get("hair_col", (0.06, 0.045, 0.035)), rough=0.85)

    cloth = fit("clothes", cfg["suit"], "Clothes")
    up_m = make_fabric_mat(f"{cid}_Shirt", cfg["shirt"], cfg.get("shirt_pat", "weave"), cfg.get("shirt_acc", (0.9, 0.9, 0.9)))
    lo_m = make_fabric_mat(f"{cid}_Pant", cfg["pant"], cfg.get("pant_pat", "weave"), cfg.get("pant_acc", (0.85, 0.85, 0.85)))
    split_upper_lower_garments(cloth, up_m, lo_m)

    if cfg.get("shoes"):
        recolor_simple_mats(fit("clothes", cfg["shoes"], "Clothes"), cfg.get("shoe_col", (0.12, 0.09, 0.07)), rough=0.55)

    add_headgear(rig, human, cfg.get("hat"), cfg.get("hat_col", (0.92, 0.92, 0.90)))

    out_path = OUT_DIR / f"{cid}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out_path), export_format="GLB", export_apply=True)
    print(f"Exported {out_path.name} ({out_path.stat().st_size // 1024} KB)")


CHARACTERS = [
    {"id": "raju", "gender": 1.0, "age": 0.62, "muscle": 0.36, "weight": 0.68, "height": 0.48,
     "head_shape": "head/head-round", "head_w": 0.35, "nose": 0.32,
     "skin_asset": "middleage_asian_male", "skin_tint": (0.64, 0.44, 0.30),
     "eyebrow": "eyebrow008", "hair": "short03", "facial_hair": "rehmanpolanski_moustache_viking",
     "suit": "male_casualsuit01", "shirt": (0.86, 0.87, 0.85), "shirt_pat": "micro_check", "shirt_acc": (0.40, 0.56, 0.72),
     "pant": (0.34, 0.32, 0.30), "pant_pat": "micro_check", "pant_acc": (0.20, 0.20, 0.18),
     "shoes": "shoes02", "shoe_col": (0.24, 0.14, 0.09), "hat": "nehru_cap", "hat_col": (0.92, 0.91, 0.88)},

    {"id": "sunil", "gender": 1.0, "age": 0.28, "muscle": 0.44, "weight": 0.36, "height": 0.50,
     "head_shape": "head/head-diamond", "head_w": 0.22, "nose": 0.24,
     "skin_asset": "young_asian_male", "skin_tint": (0.72, 0.52, 0.36),
     "eyebrow": "eyebrow005", "hair": "short02",
     "suit": "male_casualsuit02", "shirt": (0.82, 0.26, 0.18), "shirt_pat": "weave",
     "pant": (0.14, 0.22, 0.42), "pant_pat": "denim",
     "shoes": "shoes03", "shoe_col": (0.84, 0.84, 0.86)},

    {"id": "imran", "gender": 1.0, "age": 0.44, "muscle": 0.46, "weight": 0.48, "height": 0.53,
     "head_shape": "head/head-oval", "head_w": 0.26, "nose": 0.30,
     "skin_asset": "middleage_asian_male", "skin_tint": (0.68, 0.48, 0.33),
     "eyebrow": "eyebrow009", "hair": "short01", "facial_hair": "grinsegold_beard_sigmund_wip",
     "suit": "male_casualsuit04", "shirt": (0.16, 0.28, 0.48), "pant": (0.18, 0.18, 0.20),
     "shoes": "shoes01", "shoe_col": (0.10, 0.08, 0.07), "hat": "skullcap", "hat_col": (0.94, 0.94, 0.92)},

    {"id": "sheela", "gender": 0.0, "age": 0.34, "muscle": 0.24, "weight": 0.40, "height": 0.40,
     "head_shape": "head/head-oval", "head_w": 0.20, "nose": 0.18,
     "skin_asset": "young_asian_female", "skin_tint": (0.74, 0.54, 0.38),
     "eyebrow": "eyebrow003", "hair": "ponytail01",
     "suit": "female_casualsuit01", "shirt": (0.18, 0.50, 0.30),
     "pant": (0.18, 0.50, 0.30), "pant_pat": "saree_zari", "pant_acc": (0.88, 0.70, 0.22),
     "shoes": "shoes04", "shoe_col": (0.28, 0.16, 0.10)},

    {"id": "supervisor", "gender": 1.0, "age": 0.52, "muscle": 0.38, "weight": 0.45, "height": 0.54,
     "head_shape": "head/head-diamond", "head_w": 0.25, "nose": 0.28,
     "skin_asset": "middleage_asian_male", "skin_tint": (0.72, 0.52, 0.36),
     "eyebrow": "eyebrow010", "hair": "short04", "hair_col": (0.16, 0.14, 0.12), "facial_hair": "rehmanpolanski_moustache_viking",
     "suit": "male_elegantsuit01", "shirt": (0.90, 0.91, 0.93), "pant": (0.20, 0.24, 0.30),
     "shoes": "shoes01", "shoe_col": (0.10, 0.09, 0.08), "hat": "helmet", "hat_col": (0.95, 0.95, 0.95)},

    {"id": "worker_a", "gender": 1.0, "age": 0.40, "muscle": 0.58, "weight": 0.52, "height": 0.52,
     "head_shape": "head/head-round", "head_w": 0.28, "nose": 0.28,
     "skin_asset": "middleage_asian_male", "skin_tint": (0.62, 0.42, 0.28),
     "eyebrow": "eyebrow007", "hair": "short01", "facial_hair": "rehmanpolanski_moustache_viking",
     "suit": "male_worksuit01", "shirt": (0.22, 0.28, 0.38), "shirt_pat": "coverall", "shirt_acc": (0.92, 0.82, 0.18),
     "pant": (0.22, 0.28, 0.38), "shoes": "shoes05", "shoe_col": (0.16, 0.12, 0.09), "hat": "helmet", "hat_col": (0.95, 0.74, 0.12)},

    {"id": "worker_b", "gender": 1.0, "age": 0.34, "muscle": 0.52, "weight": 0.44, "height": 0.51,
     "head_shape": "head/head-oval", "head_w": 0.24, "nose": 0.24,
     "skin_asset": "young_asian_male", "skin_tint": (0.68, 0.48, 0.33),
     "eyebrow": "eyebrow006", "hair": "short02", "facial_hair": "wdg_scruffy_beard",
     "suit": "male_worksuit01", "shirt": (0.20, 0.36, 0.34), "shirt_pat": "coverall", "shirt_acc": (0.92, 0.82, 0.18),
     "pant": (0.20, 0.36, 0.34), "shoes": "shoes05", "shoe_col": (0.16, 0.12, 0.09), "hat": "helmet", "hat_col": (0.95, 0.74, 0.12)},

    {"id": "bus_driver", "gender": 1.0, "age": 0.58, "muscle": 0.42, "weight": 0.64, "height": 0.52,
     "head_shape": "head/head-round", "head_w": 0.32, "nose": 0.30,
     "skin_asset": "middleage_asian_male", "skin_tint": (0.64, 0.44, 0.30),
     "eyebrow": "eyebrow011", "hair": "short03", "facial_hair": "rehmanpolanski_moustache_viking",
     "suit": "male_casualsuit06", "shirt": (0.64, 0.56, 0.42), "pant": (0.42, 0.36, 0.28),
     "shoes": "shoes01", "shoe_col": (0.12, 0.10, 0.08), "hat": "visor_cap", "hat_col": (0.46, 0.40, 0.30)},

    {"id": "bus_conductor", "gender": 1.0, "age": 0.32, "muscle": 0.40, "weight": 0.38, "height": 0.48,
     "head_shape": "head/head-diamond", "head_w": 0.22, "nose": 0.22,
     "skin_asset": "young_asian_male", "skin_tint": (0.70, 0.50, 0.35),
     "eyebrow": "eyebrow004", "hair": "short02",
     "suit": "male_casualsuit03", "shirt": (0.64, 0.56, 0.42), "pant": (0.42, 0.36, 0.28),
     "shoes": "shoes02", "shoe_col": (0.18, 0.13, 0.09)},
]

if __name__ == "__main__":
    for cfg in CHARACTERS:
        build_character(cfg)
    print("All 9 MPFB2 characters built and exported.")
