"""Building shell from layout.py: walls with openings, finish skins, floors,
ceiling, windows, doors, skirting, porch, roof and garden."""
import math

from shapely.geometry import LineString, box as sbox
from shapely.ops import unary_union

import layout as L
from . import materials as M
from .core import box, box_world, collection, cyl, empty, register, STATE

WALLS = L.design_walls()
OPENINGS = L.design_openings()
WALL = {w["id"]: w for w in WALLS}
TOP = L.CEILING + 0.02
BOT = -L.FLOOR_T
DOOR_OPEN_DEG = {"D2": 90, "D3": 92, "D4": 90, "D5": 92, "D6": 88, "D7": 80}


def is_h(w):
    return abs(w["start"][1] - w["end"][1]) < 1e-6


def wall_extent(w):
    """(lo, hi) along the wall axis, joined ends extended by half thickness."""
    (x0, y0), (x1, y1) = w["start"], w["end"]
    free = w.get("free", ())
    e0 = 0 if "start" in free else w["t"] / 2
    e1 = 0 if "end" in free else w["t"] / 2
    a0, a1 = (x0, x1) if is_h(w) else (y0, y1)
    (lo, elo), (hi, ehi) = sorted([(a0, e0), (a1, e1)])
    return lo - elo, hi + ehi


def wall_center(w):
    return w["start"][1] if is_h(w) else w["start"][0]


def openings_on(wid):
    return sorted([o for o in OPENINGS if o["wall"] == wid], key=lambda o: o["a"])


def slab_with_openings(name, horiz, c0, c1, lo, hi, z0, z1, ops, mat, coll):
    """A wall-like slab between c0..c1 (across) and lo..hi (along), cut by openings."""
    def mk(nm, a, b, za, zb):
        if b - a < 1e-4 or zb - za < 1e-4:
            return None
        if horiz:
            return box_world(nm, a, c0, za, b, c1, zb, mat, coll)
        return box_world(nm, c0, a, za, c1, b, zb, mat, coll)

    parts = []
    cur = lo
    for o in ops:
        a, b = max(o["a"], lo), min(o["b"], hi)
        if b <= lo or a >= hi:
            continue
        parts.append(mk(f"{name}_seg", cur, a, z0, z1))
        if o["type"] == "window":
            parts.append(mk(f"{name}_{o['id']}_sill", a, b, z0, min(o["sill"], z1)))
        parts.append(mk(f"{name}_{o['id']}_head", a, b, max(o["head"], z0), z1))
        cur = b
    parts.append(mk(f"{name}_seg", cur, hi, z0, z1))
    return [p for p in parts if p]


# ------------------------------------------------------------------ structure
def build_walls():
    coll = collection("walls")
    for w in WALLS:
        lo, hi = wall_extent(w)
        c, t = wall_center(w), w["t"]
        slab_with_openings(w["id"], is_h(w), c - t / 2, c + t / 2, lo, hi, BOT, TOP,
                           openings_on(w["id"]), M.get("exterior_render" if w["kind"] == "exterior" else "plaster_white"), coll)


def footprint():
    main = sbox(0.0, 2.428, 12.505, 9.378)
    laundry = sbox(10.218, 0.001, 12.505, 2.428)
    return unary_union([main, laundry])


def build_slabs():
    coll = collection("slabs")
    box_world("plinth_main", 0.0, 2.428, L.GROUND_Z, 12.505, 9.378, BOT, M.get("exterior_render"), coll)
    box_world("plinth_laundry", 10.218, 0.001, L.GROUND_Z, 12.505, 2.428, BOT, M.get("exterior_render"), coll)
    box_world("ceiling_main", 0.0, 2.428, L.CEILING, 12.505, 9.378, L.CEILING + L.CEILING_T, M.get("ceiling"), coll)
    box_world("ceiling_laundry", 10.218, 0.001, L.CEILING, 12.505, 2.428, L.CEILING + L.CEILING_T, M.get("ceiling"), coll)
    # roof + parapet
    rt = L.CEILING + L.CEILING_T
    box_world("roof_main", -0.05, 2.378, rt, 12.555, 9.428, rt + 0.12, M.get("exterior_render"), coll)
    box_world("roof_laundry", 10.168, -0.05, rt, 12.555, 2.428, rt + 0.12, M.get("exterior_render"), coll)
    box_world("fascia_porch", 7.76, 2.30, rt - 0.10, 10.22, 2.43, rt + 0.12, M.get("exterior_render"), coll)


def room_floor_material(room):
    f = L.MATERIALS[room]["floor"]
    return {"verde_alpi": "verde_alpi_floor", "nero_marquina": "nero_marquina_floor"}.get(f, f)


def build_floors():
    coll = collection("floors")
    for room, (x0, y0, x1, y1) in L.INTERIOR.items():
        box_world(f"floor_{room}", x0, y0, -0.02, x1, y1, 0.0, M.get(room_floor_material(room)), coll)
    # thresholds under every door / opening
    for o in OPENINGS:
        if o["type"] == "window":
            continue
        w = WALL[o["wall"]]
        c, t = wall_center(w), w["t"]
        if is_h(w):
            box_world(f"threshold_{o['id']}", o["a"], c - t / 2, -0.02, o["b"], c + t / 2, 0.0, M.get("bianco_carrara"), coll)
        else:
            box_world(f"threshold_{o['id']}", c - t / 2, o["a"], -0.02, c + t / 2, o["b"], 0.0, M.get("bianco_carrara"), coll)


# ------------------------------------------------------------------ finish skins
def room_edges(room):
    x0, y0, x1, y1 = L.INTERIOR[room]
    # (side, horiz, fixed coord, lo, hi, inward sign)
    return [("S", True, y0, x0, x1, +1), ("N", True, y1, x0, x1, -1),
            ("W", False, x0, y0, y1, +1), ("E", False, x1, y0, y1, -1)]


def wall_cover(horiz, fixed, lo, hi):
    """Which walls have a face on this room edge, and over which interval."""
    out = []
    for w in WALLS:
        if is_h(w) != horiz:
            continue
        c, t = wall_center(w), w["t"]
        if min(abs(c - t / 2 - fixed), abs(c + t / 2 - fixed)) > 0.012:
            continue
        a, b = wall_extent(w)
        a, b = max(a, lo), min(b, hi)
        if b - a > 0.01:
            out.append((w, a, b))
    return out


SKIN_T = 0.008


def build_skins():
    coll = collection("finishes")
    for room in L.INTERIOR:
        spec = L.MATERIALS[room]
        feat = spec.get("feature_wall") or ""
        for side, horiz, fixed, lo, hi, sgn in room_edges(room):
            key = spec["feature"] if side in feat else spec["walls"]
            if key in ("calacatta_viola",):
                key = "calacatta_viola_wall"
            for w, a, b in wall_cover(horiz, fixed, lo, hi):
                c0, c1 = sorted((fixed, fixed + sgn * SKIN_T))
                slab_with_openings(f"skin_{room}_{side}_{w['id']}", horiz, c0, c1, a, b, 0.0, L.CEILING,
                                   openings_on(w["id"]), M.get(key), coll)


def build_skirting():
    coll = collection("finishes")
    for room in L.INTERIOR:
        if room.startswith("bath"):
            continue
        for side, horiz, fixed, lo, hi, sgn in room_edges(room):
            for w, a, b in wall_cover(horiz, fixed, lo, hi):
                line = LineString([(a, 0), (b, 0)])
                for o in openings_on(w["id"]):
                    if o["type"] != "window":
                        line = line.difference(LineString([(o["a"] - 0.01, 0), (o["b"] + 0.01, 0)]).buffer(1e-4))
                geoms = getattr(line, "geoms", [line])
                for g in geoms:
                    if g.is_empty or g.length < 0.02:
                        continue
                    xs = [p[0] for p in g.coords]
                    s0, s1 = min(xs), max(xs)
                    c0, c1 = sorted((fixed + sgn * SKIN_T, fixed + sgn * (SKIN_T + 0.014)))
                    if horiz:
                        box_world(f"skirt_{room}_{side}", s0, c0, 0.0, s1, c1, 0.08, M.get("bronze"), coll)
                    else:
                        box_world(f"skirt_{room}_{side}", c0, s0, 0.0, c1, s1, 0.08, M.get("bronze"), coll)


# ------------------------------------------------------------------ windows
def build_windows():
    coll = collection("windows")
    fr, depth = 0.05, 0.07
    for o in OPENINGS:
        if o["type"] not in ("window", "sliding_door"):
            continue
        w = WALL[o["wall"]]
        c, t = wall_center(w), w["t"]
        z0 = o.get("sill", 0.0)
        z1 = o["head"]
        a, b = o["a"], o["b"]
        frame = M.get("bronze")
        gl = M.get("glass")

        def bx(nm, al0, al1, ac0, ac1, za, zb, mat):
            if is_h(w):
                return box_world(nm, al0, ac0, za, al1, ac1, zb, mat, coll)
            return box_world(nm, ac0, al0, za, ac1, al1, zb, mat, coll)

        cc = c + (0.02 if (w["id"] in ("W01", "W03") or (w["id"] == "W02")) else 0.0)
        cc = c
        if o["type"] == "window":
            bx(f"{o['id']}_frL", a, a + fr, cc - depth / 2, cc + depth / 2, z0, z1, frame)
            bx(f"{o['id']}_frR", b - fr, b, cc - depth / 2, cc + depth / 2, z0, z1, frame)
            bx(f"{o['id']}_frB", a, b, cc - depth / 2, cc + depth / 2, z0, z0 + fr, frame)
            bx(f"{o['id']}_frT", a, b, cc - depth / 2, cc + depth / 2, z1 - fr, z1, frame)
            n_mull = 1 if (b - a) > 1.0 else 0
            for k in range(n_mull):
                m = a + (b - a) * (k + 1) / (n_mull + 1)
                bx(f"{o['id']}_mull", m - 0.02, m + 0.02, cc - depth / 2, cc + depth / 2, z0, z1, frame)
            if z1 - z0 > 1.6:
                bx(f"{o['id']}_tran", a, b, cc - depth / 2, cc + depth / 2, z1 - 0.45, z1 - 0.41, frame)
            bx(f"{o['id']}_glass", a + fr, b - fr, cc - 0.006, cc + 0.006, z0 + fr, z1 - fr, gl)
            # interior stone ledge on the room side(s)
            for sgn in (-1, 1):
                face = c + sgn * t / 2
                if sgn * (face - c) > 0:
                    pass
            if z0 > 0.05:
                for sgn in (-1, 1):
                    inside = room_side_is_interior(w, sgn)
                    if inside:
                        f0 = c + sgn * depth / 2
                        f1 = c + sgn * (t / 2 + 0.03)
                        bx(f"{o['id']}_ledge", a - 0.02, b + 0.02, min(f0, f1), max(f0, f1), z0 - 0.03, z0,
                           M.get("bianco_carrara"))
        else:  # sliding door: two framed glass panels, east panel parked behind the west one (open)
            half = (b - a) / 2
            for k, (pa, off) in enumerate(((a, -0.03), (a + 0.04, 0.03))):
                pb = pa + half + 0.03
                cy0, cy1 = cc + off - 0.025, cc + off + 0.025
                bx(f"D1_p{k}_L", pa, pa + fr, cy0, cy1, 0.0, z1, frame)
                bx(f"D1_p{k}_R", pb - fr, pb, cy0, cy1, 0.0, z1, frame)
                bx(f"D1_p{k}_B", pa, pb, cy0, cy1, 0.0, 0.08, frame)
                bx(f"D1_p{k}_T", pa, pb, cy0, cy1, z1 - fr, z1, frame)
                bx(f"D1_p{k}_glass", pa + fr, pb - fr, cc + off - 0.005, cc + off + 0.005, 0.08, z1 - fr, gl)
            bx("D1_track", a, b, cc - 0.06, cc + 0.06, z1, z1 + 0.04, frame)


def room_side_is_interior(w, sgn):
    if w["kind"] == "interior":
        return True
    # exterior walls: interior side points into the footprint centre
    if is_h(w):
        return (sgn > 0) == (wall_center(w) < 5.0)
    return (sgn > 0) == (wall_center(w) < 6.0)


# ------------------------------------------------------------------ doors
def door_geometry(o, angle_deg):
    """Hinge point, closed direction, rotation sign and swing normal for a door."""
    w = WALL[o["wall"]]
    c, t = wall_center(w), w["t"]
    if is_h(w):
        n = (0, 1) if o["swing"] == "N" else (0, -1)
        hx = o["a"] if o["hinge"] == "W" else o["b"]
        d = (1, 0) if o["hinge"] == "W" else (-1, 0)
        hinge = (hx, c + n[1] * (t / 2 - L.DOOR_LEAF_T / 2 - 0.01))
    else:
        n = (1, 0) if o["swing"] == "E" else (-1, 0)
        hy = o["a"] if o["hinge"] == "S" else o["b"]
        d = (0, 1) if o["hinge"] == "S" else (0, -1)
        hinge = (c + n[0] * (t / 2 - L.DOOR_LEAF_T / 2 - 0.01), hy)
    sign = 1 if (d[0] * n[1] - d[1] * n[0]) > 0 else -1
    base = math.degrees(math.atan2(d[1], d[0]))
    return hinge, base, sign, n


def build_doors():
    coll = collection("doors")
    for o in OPENINGS:
        if o["type"] not in ("door", "opening"):
            continue
        w = WALL[o["wall"]]
        c, t = wall_center(w), w["t"]
        width = o["b"] - o["a"]
        casing = M.get("walnut")
        # architraves on both faces
        for sgn in (-1, 1):
            f0, f1 = c + sgn * (t / 2 + SKIN_T), c + sgn * (t / 2 + SKIN_T + 0.018)
            f0, f1 = sorted((f0, f1))
            cw = 0.07
            if is_h(w):
                box_world(f"{o['id']}_casL", o["a"] - cw, f0, 0, o["a"], f1, o["head"] + cw, casing, coll)
                box_world(f"{o['id']}_casR", o["b"], f0, 0, o["b"] + cw, f1, o["head"] + cw, casing, coll)
                box_world(f"{o['id']}_casT", o["a"] - cw, f0, o["head"], o["b"] + cw, f1, o["head"] + cw, casing, coll)
            else:
                box_world(f"{o['id']}_casL", f0, o["a"] - cw, 0, f1, o["a"], o["head"] + cw, casing, coll)
                box_world(f"{o['id']}_casR", f0, o["b"], 0, f1, o["b"] + cw, o["head"] + cw, casing, coll)
                box_world(f"{o['id']}_casT", f0, o["a"] - cw, o["head"], f1, o["b"] + cw, o["head"] + cw, casing, coll)
        # jamb linings inside the opening
        if is_h(w):
            box_world(f"{o['id']}_jamL", o["a"], c - t / 2, 0, o["a"] + 0.02, c + t / 2, o["head"], casing, coll)
            box_world(f"{o['id']}_jamR", o["b"] - 0.02, c - t / 2, 0, o["b"], c + t / 2, o["head"], casing, coll)
            box_world(f"{o['id']}_jamT", o["a"], c - t / 2, o["head"] - 0.02, o["b"], c + t / 2, o["head"], casing, coll)
        else:
            box_world(f"{o['id']}_jamL", c - t / 2, o["a"], 0, c + t / 2, o["a"] + 0.02, o["head"], casing, coll)
            box_world(f"{o['id']}_jamR", c - t / 2, o["b"] - 0.02, 0, c + t / 2, o["b"], o["head"], casing, coll)
            box_world(f"{o['id']}_jamT", c - t / 2, o["a"], o["head"] - 0.02, c + t / 2, o["b"], o["head"], casing, coll)
        if o["type"] == "opening":
            continue
        ang = DOOR_OPEN_DEG.get(o["id"], 90)
        hinge, base, sign, n = door_geometry(o, ang)
        piv = empty(f"{o['id']}_pivot", (hinge[0], hinge[1], 0.0), base + sign * ang, coll)
        lw = width - 0.04
        lh = o["head"] - 0.03
        leaf_mat = M.get("smoked_oak_flute") if o["id"] != "D7" else M.get("walnut")
        box(f"{o['id']}_leaf", (lw, L.DOOR_LEAF_T, lh), (0.02 + lw / 2, 0, 0.008), leaf_mat, coll, piv, bevel=0.002)
        # brass lever handles both sides
        hx = 0.02 + lw - 0.07
        for s in (-1, 1):
            cyl(f"{o['id']}_rose", 0.025, 0.012, (hx, s * L.DOOR_LEAF_T / 2, 1.0), M.get("brass"), coll, piv,
                rot=(math.radians(-90 * s), 0, 0))
            box(f"{o['id']}_lever", (0.13, 0.018, 0.016), (hx - 0.06, s * (L.DOOR_LEAF_T / 2 + 0.05), 0.992),
                M.get("brass"), coll, piv, bevel=0.004)
            box(f"{o['id']}_neck", (0.016, 0.05, 0.016), (hx, s * (L.DOOR_LEAF_T / 2 + 0.025), 0.992),
                M.get("brass"), coll, piv)
        for hz in (0.25, lh - 0.25):
            cyl(f"{o['id']}_hinge", 0.008, 0.10, (0.0, 0.0, hz), M.get("brass"), coll, piv)
        register("door", o["id"], o["room"], [], lh,
                 operable=[dict(kind="door", hinge=hinge, width=lw + 0.02, base=base, sign=sign, max_deg=ang)])


# ------------------------------------------------------------------ porch + garden
def _displace(obj, strength, size):
    import bpy
    tex = bpy.data.textures.get("crown_noise") or bpy.data.textures.new("crown_noise", "CLOUDS")
    tex.noise_scale = size
    tex.noise_depth = 3
    m = obj.modifiers.new("disp", "DISPLACE")
    m.texture = tex
    m.strength = strength
    m.mid_level = 0.5


def build_porch_and_garden():
    coll = collection("exterior")
    P = L.PORCH
    d = P["deck"]
    box_world("porch_deck", d["x0"], d["y0"], L.GROUND_Z, d["x1"], 2.428, L.PORCH_Z, M.get("teak"), coll)
    box_world("porch_step_w", P["step_band_west"]["x0"], 0.0, L.GROUND_Z, d["x0"], 2.428, L.STEP_Z, M.get("teak"), coll)
    box_world("porch_step_s", P["step_band_west"]["x0"], 0.0, L.GROUND_Z, d["x1"], d["y0"], L.STEP_Z, M.get("teak"), coll)
    # porch canopy posts
    for (px, py) in ((7.85, 0.09), (7.85, 2.30)):
        box_world("porch_post", px - 0.06, py - 0.06, L.STEP_Z, px + 0.06, py + 0.06, L.CEILING + 0.05, M.get("bronze"), coll)
    box_world("porch_canopy", 7.76, 0.0, L.CEILING + 0.05, 10.218, 2.428, L.CEILING + 0.17, M.get("exterior_render"), coll)
    box_world("porch_canopy_soffit", 7.80, 0.04, L.CEILING + 0.03, 10.218, 2.40, L.CEILING + 0.05, M.get("teak"), coll)
    # lawn
    box_world("lawn", -25, -25, L.GROUND_Z - 0.05, 37, 35, L.GROUND_Z, M.get("grass"), coll)
    # stone path to the step
    for k in range(5):
        box_world("paver", 8.3 - 0.35, -0.55 - k * 0.75, L.GROUND_Z, 8.3 + 0.35, -0.10 - k * 0.75, L.GROUND_Z + 0.02,
                  M.get("bianco_carrara"), coll)
    # low clipped hedges at the plot edge, trees beyond (what the windows look out on)
    for (x0, y0, x1, y1) in ((-6, -7, 19, -6.2), (-6, 15.5, 19, 16.3), (-6.8, -7, -6, 16.3), (18.2, -7, 19, 16.3)):
        box_world("hedge", x0, y0, L.GROUND_Z, x1, y1, 0.9, M.get("leaf"), coll, bevel=0.15)
    import random
    rng = random.Random(7)
    from .core import sphere as _sph, cyl as _cyl
    spots = [(-9, -3), (-10, 3), (-9, 9), (-11, 14), (3, 19), (9, 20), (15, 19), (22, 12), (23, 5), (22, -2),
             (16, -10), (5, -11), (-2, -10), (12, -12)]
    for k, (tx, ty) in enumerate(spots):
        hgt = rng.uniform(4.5, 7.5)
        _cyl(f"tree_trunk{k}", 0.18, hgt * 0.45, (tx, ty, L.GROUND_Z), M.get("bark"), coll, verts=12)
        for j in range(4):
            cr = _sph(f"tree_crown{k}_{j}", rng.uniform(1.4, 2.2),
                      (tx + rng.uniform(-1, 1), ty + rng.uniform(-1, 1), L.GROUND_Z + hgt * rng.uniform(0.55, 0.8)),
                      M.get("tree_leaf"), coll, scale=(1, 1, 0.8), subdiv=4)
            _displace(cr, 0.55, 0.9)
