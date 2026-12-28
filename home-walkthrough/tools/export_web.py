"""Export the finished house to a web viewer bundle (glTF + baked textures + JSON).

    python3 build.py --mode final           # (once) -> renders/house_final.blend
    python3 tools/export_web.py             # -> web/house.gltf, web/house.bin, web/tex/*, web/scene.json

What it does, all from the build output, nothing by hand:
1. Bakes every procedural Cycles material to a tiling texture (albedo, and a
   tangent-space normal map where the material has bump detail) on a flat
   plane, using the same object-space coordinates the material uses.
2. Gives every mesh world-space box-projected UVs, scaled so one texture tile
   covers the same metres it covers in Blender, and swaps each material for a
   plain Principled BSDF that uses the baked maps, so the glTF exporter can write it.
3. Gives the surfaces you can restyle in the viewer (floors, walls, feature
   walls, upholstery) their own material slots.
4. Joins static meshes per collection (doors stay separate on their pivots) and
   exports glTF.
5. Writes scene.json: lights (position, kelvin, watts, room), doors (pivot,
   closed and open angles), rooms, a walkable grid with obstacles from the same
   2D footprints the clearance audit uses, and a floor height map.
"""
import base64
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)

import bpy  # noqa: E402
import bmesh  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Vector  # noqa: E402

import layout as L  # noqa: E402

BLEND = os.path.join(HERE, "renders", "house_final.blend")
OUT = os.path.join(HERE, "web")
TEX = os.path.join(OUT, "tex")

# ---------------------------------------------------------------- bake settings
# tile = metres one texture repeat covers; vertical = bake on an XZ plane (grain that runs with height)
DEFAULT = dict(tile=2.0, res=512, vertical=False)
BAKE = {
    "calacatta_viola": dict(tile=2.4, res=1024), "calacatta_viola_wall": dict(tile=2.4, res=1024, vertical=True),
    "verde_alpi": dict(tile=2.4, res=1024, vertical=True), "verde_alpi_floor": dict(tile=2.4, res=1024),
    "nero_marquina": dict(tile=2.4, res=1024, vertical=True), "nero_marquina_floor": dict(tile=2.4, res=1024),
    "taj_mahal": dict(tile=2.4, res=1024, vertical=True), "bianco_carrara": dict(tile=2.4, res=1024),
    "honey_onyx": dict(tile=2.4, res=1024, vertical=True), "terrazzo": dict(tile=1.2, res=1024),
    "smoked_oak": dict(tile=4.4, res=1024), "teak": dict(tile=4.2, res=1024),
    "walnut": dict(tile=1.5), "walnut_panel": dict(tile=1.2, res=1024, vertical=True),
    "macassar": dict(tile=1.5, vertical=True), "macassar_flute": dict(tile=1.2, res=1024, vertical=True),
    "smoked_oak_flute": dict(tile=1.0, res=1024, vertical=True), "brass_flute": dict(tile=0.6, vertical=True),
    "boucle_oyster": dict(tile=0.5), "linen_ivory": dict(tile=0.5), "linen_taupe": dict(tile=0.5),
    "velvet_rust": dict(tile=0.5), "velvet_burgundy": dict(tile=0.5), "velvet_emerald": dict(tile=0.5),
    "velvet_rose": dict(tile=0.5), "velvet_sage": dict(tile=0.5), "leather_cognac": dict(tile=0.8),
    "wool_rug": dict(tile=0.8), "wool_rug_dark": dict(tile=0.8), "grass": dict(tile=4.0), "tree_leaf": dict(tile=2.0),
}
# Extra finishes offered in the viewer's swatch menus (baked even where the house doesn't use them)
EXTRA_KEYS = ["bianco_carrara", "verde_alpi_floor", "nero_marquina_floor", "taj_mahal", "terrazzo", "teak",
              "velvet_sage", "velvet_rose", "velvet_rust", "velvet_emerald", "velvet_burgundy", "boucle_oyster",
              "linen_ivory", "linen_taupe", "leather_cognac", "limewash_sand", "limewash_sage", "limewash_warm",
              "plaster_white", "walnut_panel", "macassar_flute", "smoked_oak_flute", "calacatta_viola_wall",
              "verde_alpi", "nero_marquina", "honey_onyx", "smoked_oak", "calacatta_viola"]

ROOM_NAMES = {"living": "Living room", "dining": "Dining", "kitchen": "Kitchen", "bedroom_l": "Principal suite",
              "bedroom_r": "Guest suite", "bath_l": "Verde Alpi bath", "bath_r": "Nero Marquina bath",
              "laundry": "Laundry", "porch": "Porch"}


def kelvin_rgb(k):
    """Blackbody colour (linear sRGB, max channel 1), Tanner Helland's fit."""
    t = k / 100.0
    r = 255 if t <= 66 else 329.698727446 * (t - 60) ** -0.1332047592
    g = 99.4708025861 * math.log(t) - 161.1195681661 if t <= 66 else 288.1221695283 * (t - 60) ** -0.0755148492
    b = 255 if t >= 66 else (0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307)
    c = [max(0, min(255, v)) / 255 for v in (r, g, b)]
    lin = [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c]
    m = max(lin)
    return [v / m for v in lin]


# ---------------------------------------------------------------- material analysis
def surface_node(m):
    out = next((n for n in m.node_tree.nodes if n.type == "OUTPUT_MATERIAL"), None)
    if not out or not out.inputs["Surface"].links:
        return None
    return out.inputs["Surface"].links[0].from_node


def find_principled(m):
    return next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)


def analyse(m):
    nodes = m.node_tree.nodes
    s = surface_node(m)
    info = dict(name=m.name)
    if s is None:
        return dict(info, kind="flat", color=[0.5] * 3, rough=0.6, metal=0.0)
    if s.type == "EMISSION":
        bb = next((n for n in nodes if n.type == "BLACKBODY"), None)
        k = bb.inputs["Temperature"].default_value if bb else 2700
        return dict(info, kind="emit", kelvin=k, color=kelvin_rgb(k), strength=s.inputs["Strength"].default_value)
    if any(n.type == "BSDF_GLASS" for n in nodes):
        g = next(n for n in nodes if n.type == "BSDF_GLASS")
        return dict(info, kind="glass", color=list(g.inputs["Color"].default_value[:3]), rough=0.02, alpha=0.14)
    if any(n.type == "BSDF_TRANSLUCENT" for n in nodes) and not find_principled(m):
        return dict(info, kind="sheer", color=[0.95, 0.93, 0.88], rough=0.9, alpha=0.55)
    p = find_principled(m)
    if p is None:
        return dict(info, kind="flat", color=[0.5] * 3, rough=0.6, metal=0.0)
    bc = p.inputs["Base Color"]
    d = dict(info, kind="pbr", rough=p.inputs["Roughness"].default_value, metal=p.inputs["Metallic"].default_value,
             coat=p.inputs["Coat Weight"].default_value, sheen=p.inputs["Sheen Weight"].default_value,
             color=list(bc.default_value[:3]), base_linked=bool(bc.links), normal_linked=bool(p.inputs["Normal"].links),
             emit_linked=bool(p.inputs["Emission Color"].links), emit_strength=p.inputs["Emission Strength"].default_value)
    if any(n.type == "BSDF_TRANSLUCENT" for n in nodes):
        d["leaf"] = True
    return d


def bake_key(name):
    base = name.split(".")[0]
    for k in sorted(BAKE, key=len, reverse=True):
        if base == k:
            return k
    return base


# ---------------------------------------------------------------- baking
def make_plane(tile, vertical):
    me = bpy.data.meshes.new("bake_plane")
    if vertical:   # facing -Y, u = x, v = z
        vs = [(0, 0, 0), (tile, 0, 0), (tile, 0, tile), (0, 0, tile)]
    else:
        vs = [(0, 0, 0), (tile, 0, 0), (tile, tile, 0), (0, tile, 0)]
    me.from_pydata(vs, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    ob = bpy.data.objects.new("bake_plane", me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def bake_one(mat, info, cfg, fname, art=False):
    """Bakes albedo (+normal, +emission) maps for one material; returns the file names written."""
    scn = bpy.context.scene
    tile, res, vertical = cfg["tile"], cfg["res"], cfg["vertical"]
    ob = make_plane(1.0 if art else tile, vertical and not art)
    if art:   # generated coords span the plane's bounds, so bake a unit plane
        pass
    done = {}
    passes = [("color", "EMIT")] if info.get("base_linked") else []
    if info.get("normal_linked"):
        passes.append(("normal", "NORMAL"))
    if info.get("emit_linked"):
        passes.append(("emit", "EMIT2"))
    for tag, btype in passes:
        m2 = mat.copy()
        ob.data.materials.clear()
        ob.data.materials.append(m2)
        nt = m2.node_tree
        p = find_principled(m2)
        out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        if btype in ("EMIT", "EMIT2"):
            src = p.inputs["Base Color" if btype == "EMIT" else "Emission Color"].links[0].from_socket
            em = nt.nodes.new("ShaderNodeEmission")
            nt.links.new(src, em.inputs["Color"])
            nt.links.new(em.outputs[0], out.inputs["Surface"])
        img = bpy.data.images.new(f"{fname}_{tag}", res, res, alpha=False, float_buffer=False)
        if tag == "normal":
            img.colorspace_settings.name = "Non-Color"
        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = img
        nt.nodes.active = tn
        for o in scn.objects:
            o.select_set(False)
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        if btype == "NORMAL":
            bpy.ops.object.bake(type="NORMAL", normal_space="TANGENT", margin=0)
        else:
            bpy.ops.object.bake(type="EMIT", margin=0)
        path = os.path.join(TEX, f"{fname}_{tag}.jpg")
        img.filepath_raw = path
        img.file_format = "JPEG"
        scn.render.image_settings.quality = 88
        img.save()
        done[tag] = f"tex/{fname}_{tag}.jpg"
        bpy.data.materials.remove(m2)
        bpy.data.images.remove(img)
    bpy.data.objects.remove(ob)
    return done


def bake_all(mats):
    os.makedirs(TEX, exist_ok=True)
    scn = bpy.context.scene
    scn.render.engine = "CYCLES"
    scn.cycles.device = "CPU"
    scn.cycles.samples = 4
    scn.render.bake.margin = 0
    scn.render.image_settings.quality = 88
    manifest = {}
    for m in mats:
        info = analyse(m)
        key = bake_key(m.name)
        cfg = dict(DEFAULT, **BAKE.get(key, {}))
        art = m.name.startswith("art")
        if art:
            cfg = dict(cfg, tile=1.0, res=1024)
        info.update(tile=cfg["tile"], vertical=cfg["vertical"], art=art)
        if info["kind"] == "pbr" and (info["base_linked"] or info["normal_linked"]):
            fname = m.name.replace(".", "_")
            if not os.path.exists(os.path.join(TEX, f"{fname}_color.jpg")) or os.environ.get("REBAKE"):
                info["maps"] = bake_one(m, info, cfg, fname, art)
            else:
                info["maps"] = {t: f"tex/{fname}_{t}.jpg" for t in ("color", "normal", "emit")  # reuse
                                if os.path.exists(os.path.join(TEX, f"{fname}_{t}.jpg"))}
            print("baked", m.name, info["maps"], flush=True)
        manifest[m.name] = info
    return manifest


# ---------------------------------------------------------------- web materials
def image(path):
    full = os.path.join(OUT, path)
    for im in bpy.data.images:
        if im.filepath == full:
            return im
    im = bpy.data.images.load(full)
    if path.endswith("_normal.jpg"):
        im.colorspace_settings.name = "Non-Color"
    return im


def web_material(name, info):
    """A plain Principled BSDF the glTF exporter understands."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(p.outputs[0], out.inputs["Surface"])
    p.inputs["Base Color"].default_value = (*info["color"], 1)
    p.inputs["Roughness"].default_value = info.get("rough", 0.5)
    p.inputs["Metallic"].default_value = info.get("metal", 0.0)
    if info.get("coat"):
        p.inputs["Coat Weight"].default_value = info["coat"]
    if info.get("sheen"):
        p.inputs["Sheen Weight"].default_value = info["sheen"]
    maps = info.get("maps", {})
    if "color" in maps:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image(maps["color"])
        t.extension = "MIRROR"
        nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
    if "normal" in maps:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image(maps["normal"])
        t.extension = "MIRROR"
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(t.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs[0], p.inputs["Normal"])
    if "emit" in maps:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = image(maps["emit"])
        t.extension = "MIRROR"
        nt.links.new(t.outputs["Color"], p.inputs["Emission Color"])
        p.inputs["Emission Strength"].default_value = max(info.get("emit_strength", 1.0), 0.6)
    if info["kind"] == "emit":
        p.inputs["Emission Color"].default_value = (*info["color"], 1)
        p.inputs["Emission Strength"].default_value = min(info["strength"], 12.0)
        p.inputs["Base Color"].default_value = (*info["color"], 1)
    if info["kind"] in ("glass", "sheer"):
        p.inputs["Alpha"].default_value = info["alpha"]
        try:
            m.surface_render_method = "BLENDED"
        except AttributeError:
            m.blend_method = "BLEND"
    return m


# ---------------------------------------------------------------- slots you can restyle
def slot_for(ob, mat_name):
    n = ob.name
    base = mat_name.split(".")[0]
    for room in L.MATERIALS:
        if n == f"floor_{room}":
            return f"floor_{room}"
        if n.startswith(f"skin_{room}_"):
            if base.startswith("limewash") or base == "plaster_white":
                return f"walls_{room}"
            if base == "honey_onyx":
                return f"onyx_{room}"
            return f"feature_{room}"
    root = ob
    while root.parent is not None:
        root = root.parent
    r = root.name
    if r == "living_sofa_0" and base == "boucle_oyster":
        return "sofa"
    if r == "living_lounge_chair_6" and base == "velvet_rust":
        return "lounge_chair"
    if r == "dining_banquette_0" and base == "velvet_emerald":
        return "banquette"
    if r.startswith("bedroom_l_bed") and base == "velvet_rose":
        return "headboard_bedroom_l"
    if r.startswith("bedroom_r_bed") and base == "velvet_rose":
        return "headboard_bedroom_r"
    if (r.startswith("dining_dining_chair") or r == "living_armchair_2") and base == "leather_cognac":
        return "leather"
    return None


# ---------------------------------------------------------------- geometry
def world_uvs(ob, tiles, verticals, arts):
    me = ob.data
    bm = bmesh.new()
    bm.from_mesh(me)
    uvl = bm.loops.layers.uv.verify()
    mw = ob.matrix_world
    nmat = mw.to_3x3().inverted().transposed()
    if any(arts.values()):
        xs = [v.co for v in bm.verts]
        lo = Vector((min(c.x for c in xs), min(c.y for c in xs), min(c.z for c in xs)))
        hi = Vector((max(c.x for c in xs), max(c.y for c in xs), max(c.z for c in xs)))
        span = Vector([max(h - l, 1e-6) for h, l in zip(hi, lo)])
    for f in bm.faces:
        mi = f.material_index
        t = tiles.get(mi, 2.0)
        n = (nmat @ f.normal)
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for lp in f.loops:
            if arts.get(mi):
                g = [(lp.vert.co[i] - lo[i]) / span[i] for i in range(3)]
                lo_n = f.normal
                if abs(lo_n.x) >= max(abs(lo_n.y), abs(lo_n.z)):
                    lp[uvl].uv = (g[1], g[2])
                elif abs(lo_n.y) >= abs(lo_n.z):
                    lp[uvl].uv = (g[0], g[2])
                else:
                    lp[uvl].uv = (g[0], g[1])
                continue
            w = mw @ lp.vert.co
            if az >= ax and az >= ay:
                u, v = w.x, w.y
            elif ax >= ay:
                u, v = (w.y if n.x < 0 else -w.y), w.z
            else:
                u, v = (-w.x if n.y < 0 else w.x), w.z
            lp[uvl].uv = (u / t, v / t)
    bm.to_mesh(me)
    bm.free()


def realise(ob, dg):
    """Apply modifiers in place."""
    if ob.modifiers:
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        ob.modifiers.clear()
        old = ob.data
        ob.data = me
        if old.users == 0:
            bpy.data.meshes.remove(old)
    elif ob.data.users > 1:
        ob.data = ob.data.copy()


def prepare_geometry(manifest):
    dg = bpy.context.evaluated_depsgraph_get()
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    for ob in meshes:
        realise(ob, dg)
    web = {}
    slots = {}
    orig = {m.as_pointer(): m.name for m in bpy.data.materials}

    def wm(name, info):
        if name not in web:
            clash = bpy.data.materials.get(name)
            if clash is not None:
                clash.name = name + "__src"   # keep the exported name exact
            web[name] = web_material(name, info)
        return web[name]

    for ob in meshes:
        tiles, verts, arts = {}, {}, {}
        for i, s in enumerate(ob.material_slots):
            if not s.material:
                continue
            info = manifest[orig[s.material.as_pointer()]]
            tiles[i], verts[i], arts[i] = info["tile"], info["vertical"], info.get("art", False)
        world_uvs(ob, tiles, verts, arts)
        for i, s in enumerate(ob.material_slots):
            if not s.material:
                continue
            src = orig.get(s.material.as_pointer())
            if src is None or src not in manifest:   # already a web material
                continue
            sl = slot_for(ob, src)
            name = f"slot__{sl}" if sl else src
            if sl:
                slots[sl] = src
            mat = wm(name, manifest[src])
            if s.link == "OBJECT":
                s.material = mat
            else:
                ob.data.materials[i] = mat
    return slots


def join_static():
    """Join meshes per collection, except the door collection (pivots animate)."""
    for ob in [o for o in bpy.data.objects if o.parent is not None]:
        if ob.users_collection and ob.users_collection[0].name == "doors":
            continue
        mw = ob.matrix_world.copy()
        ob.parent = None
        ob.matrix_world = mw
    for ob in [o for o in bpy.data.objects if o.type in ("LIGHT", "CAMERA") or
               (o.type == "EMPTY" and not o.name.endswith("_pivot"))]:
        bpy.data.objects.remove(ob)
    for c in list(bpy.data.collections):
        if c.name == "doors":
            continue
        obs = [o for o in c.objects if o.type == "MESH"]
        if len(obs) < 2:
            continue
        with bpy.context.temp_override(active_object=obs[0], selected_editable_objects=obs,
                                       selected_objects=obs, object=obs[0]):
            bpy.ops.object.join()
        obs[0].name = c.name


# ---------------------------------------------------------------- scene data
def lights_json():
    out = []
    for ob in bpy.data.objects:
        if ob.type != "LIGHT" or ob.users_collection[0].name in ("portals", "world"):
            continue
        ld = ob.data
        p = ob.matrix_world.translation
        d = ob.matrix_world.to_3x3() @ Vector((0, 0, -1))
        room = ob.users_collection[0].name.replace("lights_", "")
        out.append(dict(name=ob.name, room=room, type=ld.type, kelvin=round(ld.temperature),
                        watts=round(ld.energy, 2), pos=[round(v, 3) for v in p], dir=[round(v, 3) for v in d],
                        size=round(getattr(ld, "size", 0.0), 3)))
    return out


def doors_json():
    import importlib.util
    spec = importlib.util.spec_from_file_location("shell_doors", os.path.join(HERE, "lib", "shell.py"))
    reg = json.load(open(os.path.join(HERE, "audit", "registry.json")))
    out = []
    for it in reg["items"]:
        if it["kind"] != "door":
            continue
        for op in it["operable"]:
            piv = bpy.data.objects.get(f"{it['name']}_pivot")
            if piv is None:
                continue
            out.append(dict(id=it["name"], label=it["room"], pivot=piv.name, closed=op["base"],
                            open=math.degrees(piv.rotation_euler.z), hinge=op["hinge"], width=op["width"]))
    return out


def walk_grid():
    """Walkable cells at 5 cm: 0 = free, 1 = blocked (walls, windows' wall run, furniture)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("ca", os.path.join(HERE, "tools", "clearance_audit.py"))
    ca = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(ca)
    from shapely.geometry import Point, Polygon
    from shapely.ops import unary_union
    from shapely import contains_xy
    obs = [p for _, p in ca.WPOLY]
    for it in ca.ITEMS:
        if it.get("height", 1) < 0.06 or "rug" in it["name"]:
            continue
        obs.append(Polygon(it["footprint"]))
    # door leaves standing open
    for op in [o for it in ca.REG["items"] if it["kind"] == "door" for o in it["operable"]]:
        name = next(it["name"] for it in ca.REG["items"] if op in it["operable"])
        obs.append(ca.leaf_at(op, ca.DOOR_OPEN_DEG.get(name, 90)))
    blocked = unary_union(obs).buffer(0.16)
    x0, y0, x1, y1, res = -4.0, -5.0, 16.5, 13.0, 0.05
    nx, ny = int(round((x1 - x0) / res)), int(round((y1 - y0) / res))
    xs = x0 + (np.arange(nx) + 0.5) * res
    ys = y0 + (np.arange(ny) + 0.5) * res
    X, Y = np.meshgrid(xs, ys)
    grid = contains_xy(blocked, X, Y).astype(np.uint8)
    return dict(x0=x0, y0=y0, res=res, nx=nx, ny=ny, cells=base64.b64encode(np.packbits(grid.ravel())).decode())


def height_map():
    """Floor height under every 10 cm cell, from the floor / porch / lawn meshes (cm, offset +100)."""
    names = [o for o in bpy.data.objects if o.type == "MESH" and (
        o.name.startswith(("floor_", "threshold_", "plinth_", "porch_deck", "porch_step", "lawn", "paver")))]
    x0, y0, x1, y1, res = -4.0, -5.0, 16.5, 13.0, 0.10
    nx, ny = int(round((x1 - x0) / res)), int(round((y1 - y0) / res))
    hm = np.full((ny, nx), L.GROUND_Z, dtype=np.float32)
    inv = [(o, o.matrix_world.inverted(), o.matrix_world) for o in names]
    for j in range(ny):
        for i in range(nx):
            x, y = x0 + (i + 0.5) * res, y0 + (j + 0.5) * res
            best = None
            for o, iw, w in inv:
                org = iw @ Vector((x, y, 1.0))
                dr = (iw.to_3x3() @ Vector((0, 0, -1))).normalized()
                ok, loc, *_ = o.ray_cast(org, dr, distance=3.0)
                if ok:
                    z = (w @ loc).z
                    if best is None or z > best:
                        best = z
            if best is not None:
                hm[j, i] = best
    q = np.clip(np.round((hm + 1.0) * 100), 0, 255).astype(np.uint8)
    return dict(x0=x0, y0=y0, res=res, nx=nx, ny=ny, cells=base64.b64encode(q.tobytes()).decode())


def rooms_json():
    out = []
    for k, label in ROOM_NAMES.items():
        r = L.INTERIOR.get(k)
        if r is None and k == "porch":
            continue
        out.append(dict(id=k, label=label, rect=list(r) if r else None))
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.wm.open_mainfile(filepath=BLEND)
    used = sorted({s.material.name for o in bpy.data.objects for s in getattr(o, "material_slots", []) if s.material})
    # extra finishes for the swatch menus come from the same factories
    from lib import core, materials as M
    core.STATE["mode"] = "final"
    M.reset()
    extra = []
    for k in EXTRA_KEYS:
        if k not in used:
            extra.append(M.get(k).name)
    mats = [bpy.data.materials[n] for n in used + extra]
    manifest = bake_all(mats)
    lights = lights_json()
    doors = doors_json()
    slots = prepare_geometry(manifest)
    hm = height_map()
    join_static()
    # tidy names for the viewer
    data = dict(
        materials={k: {kk: vv for kk, vv in v.items() if kk not in ("base_linked", "normal_linked", "emit_linked")}
                   for k, v in manifest.items()},
        slots=slots, lights=lights, doors=doors, rooms=rooms_json(), walk=walk_grid(), height=hm,
        sun=dict(az=205, el=16), eye=L.EYE_HEIGHT, ceiling=L.CEILING,
        views=[dict(name=s[0], cam=list(s[1][0]), look=list(s[1][1]), cam2=list(s[2][0]), look2=list(s[2][1]))
               for s in L.SHOTS],
    )
    with open(os.path.join(OUT, "scene.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"), default=list)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, "house.gltf"), export_format="GLTF_SEPARATE",
                              export_texture_dir="tex", export_image_format="AUTO", export_apply=False,
                              export_lights=False, export_cameras=False, export_yup=True,
                              export_texcoords=True, export_normals=True, export_tangents=False,
                              export_materials="EXPORT", use_visible=False, export_extras=False)
    pack_buffer()
    print("exported", OUT)


def pack_buffer():
    """house.bin -> house_bin.json (gzip + base64) and house.gltf -> house_gltf.json: the artifact host
    serves .bin files only as downloads and refuses .gltf."""
    import gzip
    import shutil
    shutil.copyfile(os.path.join(OUT, "house.gltf"), os.path.join(OUT, "house_gltf.json"))
    raw = open(os.path.join(OUT, "house.bin"), "rb").read()
    with open(os.path.join(OUT, "house_bin.json"), "w") as f:
        json.dump(dict(bytes=len(raw), gzip_b64=base64.b64encode(gzip.compress(raw, 9)).decode()), f)


if __name__ == "__main__":
    main()
