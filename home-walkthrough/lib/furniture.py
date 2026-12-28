"""Parameterised furniture. Every function: f(name, room, x, y, rot, **params).
Real width/depth/height in meters; origin = footprint centre on the floor;
local front faces -Y. Each piece registers its footprint and every moving part
(doors, drawers) so the audits can sweep them."""
import math
import random

import bmesh
import bpy

import layout as L
from . import materials as M
from .core import (box, collection, cyl, empty, lathe, local_to_world, rect_world, register, soft_box,
                   sphere, torus, _finish)
from . import lights as LT


def _root(name, room, x, y, rot):
    coll = collection(f"room_{room}")
    return empty(name, (x, y, 0.0), rot, coll), coll


def _reg(kind, name, room, x, y, rot, w, d, h, operable=(), cx=0.0, cy=0.0):
    ops = []
    for op in operable:
        op = dict(op)
        if op["kind"] == "door":
            hx, hy = local_to_world(op["hinge"][0], op["hinge"][1], x, y, rot)
            op["hinge"] = (hx, hy)
            op["base"] = op["base"] + rot
        elif op["kind"] == "drawer":
            op["poly"] = [local_to_world(px, py, x, y, rot) for px, py in op["poly"]]
        ops.append(op)
    register(kind, name, room, rect_world(w, d, x, y, rot, cx, cy), h, ops)


def front_door(local_hinge_x, front_y, width, hinge_left=True, max_deg=95):
    """Hinged door on a front face (local, front = -Y). Closed leaf runs along +/-X."""
    base = 0.0 if hinge_left else 180.0
    sign = -1 if hinge_left else 1  # rotate towards -Y
    return dict(kind="door", hinge=(local_hinge_x, front_y), width=width, base=base, sign=sign, max_deg=max_deg)


def front_drawer(x0, x1, front_y, pull):
    return dict(kind="drawer", poly=[(x0, front_y), (x1, front_y), (x1, front_y - pull), (x0, front_y - pull)])


def _wrinkle(obj, strength, size):
    tex = bpy.data.textures.get(f"wrinkle_{size}") or bpy.data.textures.new(f"wrinkle_{size}", "CLOUDS")
    tex.noise_scale = size
    m = obj.modifiers.new("wrinkle", "DISPLACE")
    m.texture = tex
    m.strength = strength
    m.mid_level = 0.5


# ======================================================================= bedroom
def bed(name, room, x, y, rot, w=1.82, l=2.10, h=1.15, fabric="velvet_rose"):
    r, c = _root(name, room, x, y, rot)
    fab = M.get(fabric)
    box(f"{name}_plinth", (w - 0.2, l - 0.25, 0.10), (0, -0.05, 0), M.get("bronze"), c, r)
    soft_box(f"{name}_frame", (w, l - 0.10, 0.28), (0, -0.05, 0.10), fab, c, r, level=2, crease=0.95)
    soft_box(f"{name}_mattress", (w - 0.08, l - 0.22, 0.24), (0, -0.07, 0.36), M.get("linen_ivory"), c, r, crease=0.4)
    dv = soft_box(f"{name}_duvet", (w + 0.06, l * 0.64, 0.08), (0, -l * 0.20, 0.555), M.get("linen_ivory"), c, r, level=3, crease=0.7)
    _wrinkle(dv, 0.012, 0.18)
    fold = soft_box(f"{name}_fold", (w + 0.04, 0.28, 0.07), (0, l * 0.13 + 0.02, 0.57), M.get("linen_ivory"), c, r, level=3, crease=0.5)
    _wrinkle(fold, 0.008, 0.12)
    soft_box(f"{name}_throw", (w + 0.08, 0.45, 0.035), (0, -l / 2 + 0.38, 0.62), M.get("linen_taupe"), c, r, crease=0.2)
    # headboard: tall upholstered panel with channel tufting (vertical cushions)
    hb_t = 0.12
    nch = 7
    hbw = w + 0.06
    cw = hbw / nch
    for i in range(nch):
        soft_box(f"{name}_hb{i}", (cw - 0.006, hb_t, h - 0.12), (-hbw / 2 + cw * (i + 0.5), l / 2 - hb_t / 2, 0.12),
                 fab, c, r, level=2, crease=0.8)
    # pillows: 2 euro + 2 standard + bolster
    for sx in (-1, 1):
        eu = soft_box(f"{name}_euro", (0.62, 0.16, 0.58), (sx * w / 4, l / 2 - hb_t - 0.12, 0.56), M.get("linen_ivory"), c, r, crease=0.55)
        eu.rotation_euler = (math.radians(-12), 0, 0)
        pl = soft_box(f"{name}_pillow", (0.62, 0.42, 0.15), (sx * w / 4, l / 2 - hb_t - 0.42, 0.60), M.get("linen_ivory"), c, r, crease=0.55)
        pl.rotation_euler = (math.radians(-25), 0, 0)
    soft_box(f"{name}_bolster", (0.80, 0.18, 0.18), (0, l / 2 - hb_t - 0.62, 0.60), M.get("velvet_burgundy"), c, r, crease=0.0)
    _reg("bed", name, room, x, y, rot, w, l - hb_t, h, cy=-hb_t / 2)
    _reg("headboard", f"{name}_headboard", room, x, y, rot, w + 0.06, hb_t, h, cy=l / 2 - hb_t / 2)
    return r


def nightstand(name, room, x, y, rot, w=0.50, d=0.45, h=0.55, lamp_k=2700):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_body", (w, d, 0.30), (0, 0, h - 0.33), M.get("macassar"), c, r, bevel=0.004)
    box(f"{name}_top", (w + 0.01, d + 0.01, 0.03), (0, 0, h - 0.03), M.get("nero_marquina"), c, r, bevel=0.003)
    box(f"{name}_pull", (0.12, 0.012, 0.012), (0, -d / 2 - 0.006, h - 0.13), M.get("brass"), c, r)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(f"{name}_leg", 0.012, h - 0.33, (sx * (w / 2 - 0.04), sy * (d / 2 - 0.04), 0), M.get("brass"), c, r, verts=16)
    # books + small sculpture
    box(f"{name}_book", (0.20, 0.14, 0.03), (0.08, 0.02, h), M.get("linen_taupe"), c, r)
    sphere(f"{name}_orb", 0.05, (0.08, 0.02, h + 0.08), M.get("brass"), c, r)
    _reg("nightstand", name, room, x, y, rot, w, d, h,
         operable=[front_drawer(-w / 2, w / 2, -d / 2, d - 0.08)])
    return r


def wardrobe(name, room, x, y, rot, w=2.4, d=0.46, h=2.40, doors=4):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_carcass", (w, d - 0.025, h - 0.06), (0, 0.0125, 0.06), M.get("walnut"), c, r)
    box(f"{name}_kick", (w - 0.04, d - 0.08, 0.06), (0, 0.03, 0), M.get("bronze"), c, r)
    dw = w / doors
    ops = []
    for i in range(doors):
        cx = -w / 2 + dw * (i + 0.5)
        box(f"{name}_door{i}", (dw - 0.006, 0.022, h - 0.07), (cx, -d / 2 + 0.011, 0.065), M.get("walnut_panel"), c, r, bevel=0.002)
        left = i % 2 == 0
        px = cx + (dw / 2 - 0.05) * (1 if left else -1)
        box(f"{name}_pull{i}", (0.014, 0.03, 0.9), (px, -d / 2 - 0.015, 0.75), M.get("brass"), c, r, bevel=0.004)
        hinge_x = cx - dw / 2 if left else cx + dw / 2
        ops.append(front_door(hinge_x, -d / 2, dw - 0.006, hinge_left=left, max_deg=90))
    # LED cove on top, washing the ceiling
    LT.strip(f"{name}_cove", room, r, (0, 0, h + 0.02), w - 0.1, 0.05, 3000, 10, up=True)
    _reg("wardrobe", name, room, x, y, rot, w, d, h, operable=ops)
    return r


def rug(name, room, x, y, rot, w=2.4, d=1.7, mat="wool_rug"):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}", (w, d, 0.012), (0, 0, 0.0), M.get(mat), c, r, bevel=0.004)
    box(f"{name}_border", (w - 0.16, d - 0.16, 0.0025), (0, 0, 0.012), M.get("wool_rug_dark"), c, r)
    box(f"{name}_inner", (w - 0.26, d - 0.26, 0.003), (0, 0, 0.0125), M.get(mat), c, r)
    # rugs are walked on: not registered as obstacles
    return r


def lounge_chair(name, room, x, y, rot, w=0.75, d=0.80, h=0.82, fabric="velvet_rust"):
    r, c = _root(name, room, x, y, rot)
    fab = M.get(fabric)
    soft_box(f"{name}_seat", (w - 0.04, d - 0.12, 0.16), (0, -0.04, 0.24), fab, c, r, crease=0.3)
    back = soft_box(f"{name}_back", (w, 0.18, h - 0.22), (0, d / 2 - 0.12, 0.30), fab, c, r, crease=0.3)
    back.rotation_euler = (math.radians(-12), 0, 0)
    for sx in (-1, 1):
        soft_box(f"{name}_arm", (0.10, d - 0.18, 0.30), (sx * (w / 2 - 0.05), 0.0, 0.26), fab, c, r, crease=0.4)
        for sy in (-1, 1):
            cyl(f"{name}_leg", 0.014, 0.24, (sx * (w / 2 - 0.08), sy * (d / 2 - 0.10), 0), M.get("brass"), c, r, verts=16)
    _reg("chair", name, room, x, y, rot, w, d, h)
    return r


def desk(name, room, x, y, rot, w=1.1, d=0.5, h=0.75):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_top", (w, d, 0.035), (0, 0, h - 0.035), M.get("walnut"), c, r, bevel=0.004)
    box(f"{name}_drawer", (w * 0.5, d - 0.06, 0.08), (0, 0.02, h - 0.115), M.get("walnut"), c, r, bevel=0.003)
    for sx in (-1, 1):
        box(f"{name}_side", (0.025, d - 0.04, h - 0.035), (sx * (w / 2 - 0.05), 0, 0), M.get("brass"), c, r)
    # chair tucked in
    cr = empty(f"{name}_chair", (0, -d / 2 - 0.05, 0), 0, c, r)
    soft_box(f"{name}_chseat", (0.48, 0.46, 0.08), (0, 0, 0.44), M.get("velvet_burgundy"), c, cr, crease=0.4)
    soft_box(f"{name}_chback", (0.46, 0.08, 0.36), (0, -0.21, 0.5), M.get("velvet_burgundy"), c, cr, crease=0.4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(f"{name}_chleg", 0.012, 0.44, (sx * 0.2, sy * 0.19, 0), M.get("brass"), c, cr, verts=12)
    # brass desk lamp
    cyl(f"{name}_lampbase", 0.08, 0.02, (w / 2 - 0.18, 0.08, h), M.get("brass"), c, r)
    cyl(f"{name}_lampstem", 0.008, 0.38, (w / 2 - 0.18, 0.08, h + 0.02), M.get("brass"), c, r, verts=12)
    cyl(f"{name}_lampshade", 0.10, 0.12, (w / 2 - 0.18, 0.08, h + 0.36), M.get("brass"), c, r, r_top=0.05)
    LT.point(f"{name}_lamp", room, r, (w / 2 - 0.18, 0.08, h + 0.34), 2700, 6, 0.03)
    _reg("desk", name, room, x, y, rot, w, d + 0.30, h, cy=-0.15,
         operable=[front_drawer(-w / 4, w / 4, -d / 2, 0.35)])
    return r


# ======================================================================= bathroom
def wc_wallhung(name, room, x, y, rot, w=0.36, d=0.55, h=0.40):
    r, c = _root(name, room, x, y, rot)
    cer = M.get("ceramic_white")
    bowl = cyl(f"{name}_bowl", w / 2, 0.26, (0, -0.02, 0.12), cer, c, r, verts=48, r_top=w / 2 + 0.01)
    bowl.scale = (1.0, d / w * 0.92, 1.0)
    box(f"{name}_back", (w - 0.02, 0.16, 0.28), (0, d / 2 - 0.08, 0.12), cer, c, r, bevel=0.03)
    seat = cyl(f"{name}_seat", w / 2 + 0.012, 0.025, (0, -0.02, 0.38), cer, c, r, verts=48)
    seat.scale = (1.0, d / w * 0.92, 1.0)
    # concealed cistern ledge in stone + gold flush plate
    box(f"{name}_ledge", (0.62, 0.18, 1.05), (0, d / 2 + 0.09 - 0.18, 0), M.get(L.MATERIALS[room]["walls"]), c, r, bevel=0.003)
    box(f"{name}_flush", (0.24, 0.012, 0.16), (0, d / 2 - 0.18 - 0.006 + 0.0, 0.88), M.get("gold"), c, r, bevel=0.004)
    _reg("wc", name, room, x, y, rot, w + 0.1, d + 0.1, h, cy=0.0)
    return r


def shower(name, room, x, y, rot, w=0.92, d=0.85):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_drain", (w - 0.12, 0.05, 0.003), (0, -d / 2 + 0.08, 0.0), M.get("gold"), c, r)
    # fixed frameless glass along the +Y edge, walk-in from the side
    box(f"{name}_glass", (w - 0.02, 0.01, 2.0), (0.0, d / 2 - 0.005, 0.0), M.get("glass"), c, r)
    box(f"{name}_bar", (w - 0.02, 0.016, 0.02), (0.0, d / 2 - 0.005, 2.0), M.get("gold"), c, r)
    box(f"{name}_brace", (0.016, d - 0.02, 0.016), (w / 2 - 0.02, 0.0, 2.0), M.get("gold"), c, r)
    # ceiling rain head + wall mixer + hand spray
    box(f"{name}_rain", (0.30, 0.30, 0.012), (0, 0, L.CEILING - 0.03), M.get("gold"), c, r, bevel=0.003)
    cyl(f"{name}_arm", 0.012, 0.03, (0, 0, L.CEILING - 0.03), M.get("gold"), c, r)
    cyl(f"{name}_mixer", 0.035, 0.03, (0.15, -d / 2 + 0.015, 0.95), M.get("gold"), c, r, rot=(math.radians(90), 0, 0))
    box(f"{name}_niche", (0.60, 0.012, 0.28), (-0.10, -d / 2 + 0.006, 1.10), M.get("gold"), c, r)
    LT.strip(f"{name}_niche_led", room, r, (-0.10, -d / 2 + 0.05, 1.36), 0.56, 0.02, 3000, 4, up=False)
    LT.spot(f"{name}_down", room, r, (0, 0.15, L.CEILING - 0.01), 3000, 10, 50)
    _reg("shower", name, room, x, y, rot, w, d, 2.0)
    return r


def vanity(name, room, x, y, rot, w=0.95, d=0.46, h=0.85, front="walnut_panel", basin="bianco_carrara"):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_body", (w, d, 0.40), (0, 0, h - 0.45), M.get(front), c, r, bevel=0.003)
    box(f"{name}_top", (w + 0.02, d + 0.01, 0.04), (0, 0, h - 0.05), M.get(L.MATERIALS[room]["walls"]), c, r, bevel=0.003)
    # carved stone vessel: hollow bowl revolved from a profile
    lathe(f"{name}_basin", [(0.0, 0.0), (0.16, 0.0), (0.20, 0.05), (0.215, 0.11), (0.215, 0.135), (0.200, 0.138),
                            (0.195, 0.10), (0.17, 0.05), (0.10, 0.03), (0.0, 0.028)], (0, -0.02, h - 0.01), M.get(basin), c, r)
    cyl(f"{name}_drain", 0.025, 0.003, (0, -0.02, h + 0.018), M.get("gold"), c, r, verts=24)
    # wall spout + lever
    box(f"{name}_spout", (0.03, 0.20, 0.03), (0, d / 2 - 0.10, h + 0.24), M.get("gold"), c, r, bevel=0.008)
    cyl(f"{name}_lever", 0.02, 0.06, (0.16, d / 2 - 0.03, h + 0.20), M.get("gold"), c, r, rot=(math.radians(90), 0, 0))
    # round backlit mirror on the wall + warm ring glow
    mz = 1.62
    m = cyl(f"{name}_mirror", 0.40, 0.02, (0, d / 2 - 0.04, mz), M.get("mirror"), c, r, verts=96, rot=(math.radians(90), 0, 0))
    torus(f"{name}_mirror_rim", 0.405, 0.008, (0, d / 2 - 0.045, mz), M.get("gold"), c, r, rot=(math.radians(90), 0, 0))
    torus(f"{name}_mirror_glow", 0.36, 0.012, (0, d / 2 - 0.02, mz), M.get("emit", kelvin=3000, strength=40), c, r,
          rot=(math.radians(90), 0, 0))
    # towel ring + accessories
    torus(f"{name}_towelring", 0.09, 0.008, (w / 2 + 0.18, d / 2 - 0.03, 1.15), M.get("gold"), c, r, rot=(math.radians(90), 0, 0))
    soft_box(f"{name}_towel", (0.16, 0.05, 0.45), (w / 2 + 0.18, d / 2 - 0.05, 0.62), M.get("linen_ivory"), c, r, crease=0.2)
    cyl(f"{name}_soap", 0.035, 0.16, (-w / 2 + 0.14, 0.05, h), M.get("bronze_glass"), c, r)
    cyl(f"{name}_diffuser", 0.04, 0.12, (-w / 2 + 0.25, 0.08, h), M.get("lacquer_black"), c, r)
    _reg("vanity", name, room, x, y, rot, w, d, h,
         operable=[front_drawer(-w / 2, w / 2, -d / 2, d - 0.08)])
    return r


# ======================================================================= living
def sofa(name, room, x, y, rot, w=2.27, d=0.95, h=0.72, fabric="boucle_oyster"):
    r, c = _root(name, room, x, y, rot)
    fab = M.get(fabric)
    box(f"{name}_plinth", (w - 0.1, d - 0.1, 0.08), (0, 0, 0), M.get("bronze"), c, r)
    soft_box(f"{name}_base", (w, d, 0.24), (0, 0, 0.08), fab, c, r, crease=0.9)
    n = 3
    sw = (w - 0.30) / n
    for i in range(n):
        cx = -w / 2 + 0.15 + sw * (i + 0.5)
        soft_box(f"{name}_seat{i}", (sw - 0.01, d - 0.28, 0.16), (cx, -0.10, 0.31), fab, c, r, crease=0.8)
        bk = soft_box(f"{name}_back{i}", (sw - 0.01, 0.20, 0.40), (cx, d / 2 - 0.25, 0.32), fab, c, r, crease=0.75)
        bk.rotation_euler = (math.radians(-8), 0, 0)
    soft_box(f"{name}_backrest", (w, 0.16, h - 0.32), (0, d / 2 - 0.08, 0.32), fab, c, r, crease=0.9)
    for sx in (-1, 1):
        soft_box(f"{name}_arm", (0.17, d, 0.36), (sx * (w / 2 - 0.085), 0, 0.30), fab, c, r, crease=0.9)
    # scatter cushions
    for i, (cx, key) in enumerate(((-w / 2 + 0.40, "velvet_burgundy"), (-w / 2 + 0.66, "linen_taupe"),
                                   (w / 2 - 0.40, "velvet_burgundy"))):
        cu = soft_box(f"{name}_cush{i}", (0.40, 0.12, 0.38), (cx, d / 2 - 0.42, 0.45), M.get(key), c, r, crease=0.5)
        cu.rotation_euler = (math.radians(-14), 0, math.radians(6 * (i - 1)))
    soft_box(f"{name}_throw", (0.50, 0.70, 0.03), (w / 2 - 0.45, -0.05, 0.47), M.get("linen_taupe"), c, r, crease=0.1)
    _reg("sofa", name, room, x, y, rot, w, d, h)
    return r


def coffee_table(name, room, x, y, rot, d=0.90, h=0.36):
    r, c = _root(name, room, x, y, rot)
    cyl(f"{name}_drum", d / 2 - 0.04, h - 0.04, (0, 0, 0), M.get("nero_marquina"), c, r, verts=96, bevel=0.006)
    cyl(f"{name}_top", d / 2, 0.04, (0, 0, h - 0.04), M.get("nero_marquina"), c, r, verts=96, bevel=0.008)
    cyl(f"{name}_tray", 0.17, 0.015, (0.12, 0.05, h), M.get("brass"), c, r, verts=48)
    cyl(f"{name}_vase", 0.06, 0.24, (0.12, 0.05, h + 0.015), M.get("ceramic_white"), c, r, verts=32, r_top=0.035)
    box(f"{name}_books", (0.30, 0.22, 0.06), (-0.12, -0.08, h), M.get("linen_taupe"), c, r)
    box(f"{name}_books2", (0.26, 0.20, 0.035), (-0.12, -0.08, h + 0.06), M.get("velvet_burgundy"), c, r)
    _reg("table", name, room, x, y, rot, d, d, h)
    return r


def side_table(name, room, x, y, rot, d=0.45, h=0.55):
    r, c = _root(name, room, x, y, rot)
    cyl(f"{name}_top", d / 2, 0.025, (0, 0, h - 0.025), M.get("calacatta_viola_wall"), c, r, verts=64, bevel=0.004)
    cyl(f"{name}_stem", 0.04, h - 0.045, (0, 0, 0.02), M.get("brass"), c, r, verts=32)
    cyl(f"{name}_foot", 0.17, 0.02, (0, 0, 0), M.get("brass"), c, r, verts=48)
    _reg("table", name, room, x, y, rot, d, d, h)
    return r


def armchair(name, room, x, y, rot, w=0.83, d=0.80, h=0.75):
    r, c = _root(name, room, x, y, rot)
    lea = M.get("leather_cognac")
    box(f"{name}_frame", (w, d, 0.05), (0, 0, 0.18), M.get("walnut"), c, r, bevel=0.01)
    for sx in (-1, 1):
        box(f"{name}_side", (0.05, d, 0.55), (sx * (w / 2 - 0.025), 0, 0.0), M.get("walnut"), c, r, bevel=0.01)
    soft_box(f"{name}_seat", (w - 0.12, d - 0.14, 0.14), (0, -0.04, 0.23), lea, c, r, crease=0.3)
    bk = soft_box(f"{name}_back", (w - 0.12, 0.14, 0.46), (0, d / 2 - 0.10, 0.30), lea, c, r, crease=0.3)
    bk.rotation_euler = (math.radians(-10), 0, 0)
    _reg("chair", name, room, x, y, rot, w, d, h)
    return r


def media_wall(name, room, x, y, rot, w=1.98, d=0.30, h=0.45):
    r, c = _root(name, room, x, y, rot)
    # floating fluted console with a linear fire set into its front
    box(f"{name}_console", (w, d, h - 0.15), (0, 0, 0.15), M.get("smoked_oak_flute"), c, r, bevel=0.003)
    box(f"{name}_top", (w + 0.02, d + 0.01, 0.03), (0, 0, h), M.get("nero_marquina"), c, r, bevel=0.003)
    box(f"{name}_fire_box", (w * 0.55, 0.01, 0.12), (0, -d / 2 - 0.002, 0.24), M.get("lacquer_black"), c, r)
    box(f"{name}_fire", (w * 0.52, 0.01, 0.05), (0, -d / 2 - 0.006, 0.255), M.get("emit", kelvin=1900, strength=25), c, r)
    LT.point(f"{name}_fire_light", room, r, (0, -d / 2 - 0.06, 0.29), 1900, 15, 0.15)
    # 75" screen above in a thin bronze bezel
    tw, th = 1.66, 0.94
    box(f"{name}_tv_bezel", (tw + 0.02, 0.03, th + 0.02), (0, d / 2 - 0.05, 1.10), M.get("bronze"), c, r, bevel=0.003)
    box(f"{name}_tv", (tw, 0.01, th), (0, d / 2 - 0.071, 1.11), M.get("screen"), c, r)
    # decor on the console
    lathe(f"{name}_vase1", [(0.0, 0.0), (0.05, 0.0), (0.09, 0.10), (0.06, 0.26), (0.03, 0.36), (0.025, 0.36), (0.0, 0.33)],
          (-w / 2 + 0.25, 0, h + 0.03), M.get("terracotta"), c, r)
    sphere(f"{name}_orb", 0.09, (w / 2 - 0.25, 0, h + 0.12), M.get("brass"), c, r)
    _reg("media", name, room, x, y, rot, w, d, h)
    return r


def sideboard(name, room, x, y, rot, w=1.59, d=0.42, h=0.75):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_body", (w, d, h - 0.18), (0, 0, 0.15), M.get("walnut_panel"), c, r, bevel=0.003)
    box(f"{name}_top", (w + 0.02, d + 0.01, 0.03), (0, 0, h - 0.03), M.get("calacatta_viola_wall"), c, r, bevel=0.003)
    for sx in (-1, 1):
        box(f"{name}_leg", (0.03, d - 0.06, 0.15), (sx * (w / 2 - 0.12), 0, 0), M.get("brass"), c, r)
    # large artwork above (hung on the wall behind = local +Y)
    art = box(f"{name}_art", (1.30, 0.03, 0.90), (0, d / 2 - 0.015, 1.15), M.get("art", seed=0.3), c, r)
    box(f"{name}_artframe", (1.34, 0.025, 0.94), (0, d / 2 - 0.005, 1.13), M.get("bronze"), c, r)
    lathe(f"{name}_vase", [(0.0, 0.0), (0.07, 0.0), (0.12, 0.12), (0.11, 0.26), (0.05, 0.36), (0.045, 0.42), (0.035, 0.42),
                           (0.035, 0.38), (0.0, 0.38)], (-w / 2 + 0.25, 0, h), M.get("ceramic_white"), c, r)
    cyl(f"{name}_bowl", 0.16, 0.08, (w / 2 - 0.35, 0, h), M.get("brass"), c, r, r_top=0.20)
    ops = []
    nd = 4
    dw = w / nd
    for i in range(nd):
        left = i % 2 == 0
        hx = -w / 2 + dw * i if left else -w / 2 + dw * (i + 1)
        ops.append(front_door(hx, -d / 2, dw, hinge_left=left, max_deg=95))
    _reg("sideboard", name, room, x, y, rot, w, d, h, operable=ops)
    return r


def planter(name, room, x, y, rot, d=0.55, h=1.4, kind="fiddle", seed=1):
    r, c = _root(name, room, x, y, rot)
    pot_h = 0.45 if h > 1.1 else 0.40
    R = d / 2
    lathe(f"{name}_pot", [(0.0, 0.0), (R * 0.62, 0.0), (R * 0.92, pot_h * 0.25), (R, pot_h * 0.62), (R * 0.96, pot_h),
                          (R * 0.90, pot_h), (R * 0.90, pot_h - 0.05), (0.0, pot_h - 0.05)], (0, 0, 0), M.get("stone_pot"), c, r)
    cyl(f"{name}_soil", d / 2 - 0.03, 0.01, (0, 0, pot_h - 0.04), M.get("soil"), c, r, verts=32)
    rng = random.Random(seed)
    for k in range(3):
        a = rng.uniform(0, 2 * math.pi)
        t = cyl(f"{name}_trunk{k}", 0.018, h - pot_h - 0.1, (0.03 * math.cos(a), 0.03 * math.sin(a), pot_h - 0.04),
                M.get("bark"), c, r, verts=10, r_top=0.010)
        t.rotation_euler = (rng.uniform(-0.15, 0.15), rng.uniform(-0.15, 0.15), 0)
    # leaf cards in a canopy ellipsoid
    bm = bmesh.new()
    big = kind == "fiddle"
    n = 70 if big else 380
    lw, ll = (0.16, 0.24) if big else (0.025, 0.09)
    cz = pot_h + (h - pot_h) * 0.62
    rad = d * 0.85 if big else d * 1.1
    for i in range(n):
        u, v = rng.uniform(0, 2 * math.pi), rng.uniform(-1, 1)
        rr = rad * (rng.random() ** 0.4)
        px, py = rr * math.cos(u) * math.sqrt(1 - v * v), rr * math.sin(u) * math.sqrt(1 - v * v)
        pz = cz + v * (h - pot_h) * 0.42
        yaw, pitch = rng.uniform(0, 2 * math.pi), rng.uniform(-0.9, 0.5)
        dx, dy, dz = math.cos(yaw) * math.cos(pitch), math.sin(yaw) * math.cos(pitch), math.sin(pitch)
        sx, sy = -math.sin(yaw), math.cos(yaw)
        pts = []
        for (a_, b_) in ((0, 0), (ll * 0.5, lw * 0.5), (ll, 0), (ll * 0.5, -lw * 0.5)):
            pts.append(bm.verts.new((px + dx * a_ + sx * b_, py + dy * a_ + sy * b_, pz + dz * a_ + 0.02 * math.sin(a_ * 20))))
        bm.faces.new(pts)
    leaves = _finish(f"{name}_leaves", bm, M.get("leaf" if big else "olive_leaf"), c, r, (0, 0, 0), 0, True)
    _reg("planter", name, room, x, y, rot, d, d, h)
    return r


# ======================================================================= dining
def dining_table(name, room, x, y, rot, w=1.98, d=0.90, h=0.75):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_top", (w, d, 0.05), (0, 0, h - 0.05), M.get("calacatta_viola_wall"), c, r, bevel=0.008)
    for sx in (-1, 1):
        cyl(f"{name}_ped", 0.13, h - 0.05, (sx * (w / 2 - 0.45), 0, 0), M.get("brass"), c, r, verts=48, r_top=0.09)
        cyl(f"{name}_foot", 0.22, 0.03, (sx * (w / 2 - 0.45), 0, 0), M.get("brass"), c, r, verts=48)
    # centrepiece
    for i, px in enumerate((-0.35, 0.0, 0.35)):
        cyl(f"{name}_candle{i}", 0.035, 0.18 + 0.06 * (i % 2), (px, 0, h), M.get("ceramic_white"), c, r, verts=24)
    cyl(f"{name}_bowl", 0.20, 0.10, (0.0, 0.0, h), M.get("terracotta"), c, r, r_top=0.26)
    _reg("table", name, room, x, y, rot, w, d, h)
    return r


def dining_chair(name, room, x, y, rot, w=0.50, d=0.55, h=0.82):
    r, c = _root(name, room, x, y, rot)
    lea = M.get("leather_cognac")
    soft_box(f"{name}_seat", (w, d - 0.08, 0.09), (0, -0.02, 0.40), lea, c, r, crease=0.4)
    bk = soft_box(f"{name}_back", (w - 0.02, 0.07, 0.40), (0, d / 2 - 0.06, 0.48), lea, c, r, crease=0.4)
    bk.rotation_euler = (math.radians(-8), 0, 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            leg = cyl(f"{name}_leg", 0.016, 0.42, (sx * (w / 2 - 0.05), sy * (d / 2 - 0.07), 0), M.get("walnut"), c, r,
                      verts=12, r_top=0.012)
    _reg("chair", name, room, x, y, rot, w, d, h)
    return r


def banquette(name, room, x, y, rot, w=2.6, d=0.55, h=0.95):
    r, c = _root(name, room, x, y, rot)
    fab = M.get("velvet_emerald")
    box(f"{name}_base", (w, d, 0.36), (0, 0, 0), M.get("walnut_panel"), c, r, bevel=0.004)
    box(f"{name}_kick", (w - 0.04, d - 0.06, 0.06), (0, 0.03, 0), M.get("bronze"), c, r)
    soft_box(f"{name}_seat", (w - 0.02, d - 0.10, 0.10), (0, -0.04, 0.36), fab, c, r, crease=0.4)
    nb = 6
    bw = w / nb
    for i in range(nb):
        bk = soft_box(f"{name}_back{i}", (bw - 0.01, 0.10, h - 0.48), (-w / 2 + bw * (i + 0.5), d / 2 - 0.05, 0.47),
                      fab, c, r, crease=0.3)
        bk.rotation_euler = (math.radians(-6), 0, 0)
    LT.strip(f"{name}_toe_led", room, r, (0, -d / 2 + 0.05, 0.03), w - 0.1, 0.02, 3000, 3, up=False)
    _reg("banquette", name, room, x, y, rot, w, d, h)
    return r


# ======================================================================= kitchen + laundry
def counter_run(name, room, x, y, rot, length=3.0, depth=0.60, h=0.92, sink_at=None, hob_at=None, drawers=(),
                front="smoked_oak_flute", top="taj_mahal", wall_units=False, blind=(), shelves=None):
    r, c = _root(name, room, x, y, rot)
    lx = -length / 2
    box(f"{name}_kick", (length, depth - 0.08, 0.10), (0, 0.04, 0), M.get("bronze"), c, r)
    box(f"{name}_carcass", (length, depth - 0.03, h - 0.13), (0, 0.015, 0.10), M.get("walnut"), c, r)
    box(f"{name}_top", (length, depth + 0.02, 0.03), (0, -0.01, h - 0.03), M.get(top), c, r, bevel=0.003)
    # fronts: drawers where listed, hinged doors elsewhere (<= 0.6 m each)
    spans = sorted(drawers)
    doors = []
    cur = 0.0
    for a, b in sorted(blind):
        # blind corner unit: fixed panel, nothing opens
        box(f"{name}_blind", (b - a - 0.004, 0.02, h - 0.145), (lx + (a + b) / 2, -depth / 2 + 0.01, 0.11), M.get(front), c, r)
    for a, b in sorted(spans + list(blind)) + [(length, length)]:
        if a - cur > 0.05:
            n = max(1, math.ceil((a - cur) / 0.6 - 1e-6))
            for k in range(n):
                doors.append((cur + (a - cur) * k / n, cur + (a - cur) * (k + 1) / n))
        cur = max(cur, b)
    ops = []
    fy = -depth / 2
    for i, (a, b) in enumerate(spans):
        for k, (z0, z1) in enumerate(((0.11, 0.42), (0.43, 0.65), (0.66, h - 0.035))):
            box(f"{name}_drw{i}_{k}", (b - a - 0.004, 0.02, z1 - z0 - 0.004), (lx + (a + b) / 2, fy + 0.01, z0),
                M.get(front), c, r, bevel=0.002)
        box(f"{name}_drwpull{i}", (min(0.30, b - a - 0.1), 0.02, 0.012), (lx + (a + b) / 2, fy - 0.01, h - 0.07),
            M.get("brass"), c, r, bevel=0.003)
        ops.append(front_drawer(lx + a, lx + b, fy, depth - 0.10))
    for i, (a, b) in enumerate(doors):
        box(f"{name}_door{i}", (b - a - 0.004, 0.02, h - 0.145), (lx + (a + b) / 2, fy + 0.01, 0.11), M.get(front), c, r, bevel=0.002)
        left = i % 2 == 0
        px = lx + (b - 0.05 if left else a + 0.05)
        box(f"{name}_dpull{i}", (0.012, 0.02, 0.22), (px, fy - 0.01, h - 0.30), M.get("brass"), c, r, bevel=0.003)
        ops.append(front_door(lx + (a if left else b), fy, b - a, hinge_left=left, max_deg=100))
    if sink_at is not None:
        sx = lx + sink_at
        box(f"{name}_sink", (0.72, 0.42, 0.005), (sx, -0.02, h - 0.002), M.get("appliance_steel"), c, r)
        box(f"{name}_sink_well", (0.70, 0.40, 0.005), (sx, -0.02, h - 0.004), M.get("lacquer_black"), c, r)
        cyl(f"{name}_tap", 0.022, 0.34, (sx, depth / 2 - 0.08, h), M.get("brass"), c, r, verts=24)
        torus(f"{name}_tap_neck", 0.10, 0.014, (sx, depth / 2 - 0.18, h + 0.34), M.get("brass"), c, r, seg=48, ring=12,
              rot=(0, math.radians(90), 0))
    if hob_at is not None:
        hx = lx + hob_at
        box(f"{name}_hob", (0.80, 0.52, 0.006), (hx, -0.02, h), M.get("screen"), c, r, bevel=0.003)
        for i in range(4):
            torus(f"{name}_hobring{i}", 0.09, 0.002, (hx + (-0.2 if i % 2 == 0 else 0.2), -0.02 + (-0.12 if i < 2 else 0.12), h + 0.007),
                  M.get("chrome"), c, r, seg=32, ring=6)
        # plaster-clad hood up to the ceiling, with a task light underneath
        hood = box(f"{name}_hood", (0.95, 0.55, L.CEILING - 1.62), (hx, 0.025, 1.62), M.get(top), c, r, bevel=0.004)
        box(f"{name}_hood_band", (0.96, 0.56, 0.04), (hx, 0.025, 1.62), M.get("brass"), c, r)
        LT.spot(f"{name}_hood_light", room, r, (hx, 0.0, 1.60), 3000, 8, 80)
    if shelves:
        a, b = shelves
        for k, z in enumerate((1.45, 1.85)):
            box(f"{name}_shelf{k}", (b - a, 0.26, 0.035), (lx + (a + b) / 2, depth / 2 - 0.13, z), M.get("walnut"), c, r, bevel=0.003)
            box(f"{name}_shelfrail{k}", (b - a, 0.012, 0.012), (lx + (a + b) / 2, depth / 2 - 0.255, z - 0.012), M.get("brass"), c, r)
            LT.strip(f"{name}_shelf_led{k}", room, r, (lx + (a + b) / 2, depth / 2 - 0.20, z - 0.005), b - a - 0.05, 0.015, 3000, 3)
            rng = random.Random(k + 11)
            px = lx + a + 0.08
            while px < lx + b - 0.12:
                kind = rng.random()
                if kind < 0.4:
                    lathe(f"{name}_jar{k}", [(0, 0), (0.05, 0), (0.06, 0.05), (0.055, 0.16), (0.03, 0.2), (0, 0.2)],
                          (px, depth / 2 - 0.13, z + 0.035), M.get(rng.choice(["ceramic_white", "terracotta", "stone_pot"])), c, r, seg=32)
                    px += 0.16
                elif kind < 0.7:
                    for j in range(3):
                        cyl(f"{name}_plate{k}", 0.11, 0.012, (px + 0.06, depth / 2 - 0.13, z + 0.035 + j * 0.013),
                            M.get("ceramic_white"), c, r, verts=32)
                    px += 0.26
                else:
                    box(f"{name}_cookbooks{k}", (0.14, 0.20, 0.24), (px + 0.04, depth / 2 - 0.13, z + 0.035),
                        M.get(rng.choice(["linen_taupe", "velvet_burgundy", "velvet_emerald"])), c, r)
                    px += 0.20
    # under-worktop toe LED
    LT.strip(f"{name}_toe", room, r, (0, fy + 0.03, 0.02), length - 0.1, 0.02, 3000, 3, up=False)
    _reg("counter", name, room, x, y, rot, length, depth, h, operable=ops)
    return r


def tall_fridge(name, room, x, y, rot, w=0.76, d=0.62, h=2.40, max_deg=110):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_carcass", (w, d - 0.02, h), (0, 0.01, 0), M.get("walnut"), c, r)
    box(f"{name}_door", (w - 0.006, 0.022, h - 0.12), (0, -d / 2 + 0.011, 0.10), M.get("smoked_oak_flute"), c, r, bevel=0.002)
    box(f"{name}_pull", (0.016, 0.03, 1.2), (w / 2 - 0.06, -d / 2 - 0.015, 0.6), M.get("brass"), c, r, bevel=0.004)
    _reg("fridge", name, room, x, y, rot, w, d, h,
         operable=[front_door(-w / 2, -d / 2, w - 0.006, hinge_left=True, max_deg=max_deg)])
    return r


def laundry_bench(name, room, x, y, rot, length=2.3, depth=0.62, h=0.92, machines_at=(0.33, 0.97), upper_gap=None):
    r, c = _root(name, room, x, y, rot)
    lx = -length / 2
    box(f"{name}_kick", (length, depth - 0.08, 0.08), (0, 0.04, 0), M.get("bronze"), c, r)
    box(f"{name}_top", (length, depth + 0.02, 0.03), (0, -0.01, h - 0.03), M.get("terrazzo"), c, r, bevel=0.003)
    ops = []
    # washer + dryer under the worktop (front loaders)
    for i, ax in enumerate(machines_at):
        box(f"{name}_appl{i}", (0.60, depth - 0.04, h - 0.12), (lx + ax, 0.0, 0.08), M.get("ceramic_white"), c, r, bevel=0.01)
        cyl(f"{name}_port{i}", 0.17, 0.02, (lx + ax, -depth / 2 + 0.02, 0.42), M.get("chrome"), c, r, verts=48,
            rot=(math.radians(90), 0, 0))
        cyl(f"{name}_portg{i}", 0.14, 0.022, (lx + ax, -depth / 2 + 0.021, 0.42), M.get("bronze_glass"), c, r, verts=48,
            rot=(math.radians(90), 0, 0))
        ops.append(front_door(lx + ax - 0.17, -depth / 2, 0.34, hinge_left=True, max_deg=120))
    # sage cabinet with sink over the rest
    me = max(machines_at) + 0.32
    box(f"{name}_filler", (machines_at[0] - 0.32, depth - 0.03, h - 0.11), (lx + (machines_at[0] - 0.32) / 2, 0.015, 0.08),
        M.get("lacquer_sage"), c, r)
    cw = length - me - 0.03
    box(f"{name}_cab", (cw, depth - 0.03, h - 0.11), (lx + me + cw / 2, 0.015, 0.08),
        M.get("lacquer_sage"), c, r, bevel=0.003)
    box(f"{name}_endfill", (0.03, depth - 0.03, h - 0.11), (lx + length - 0.015, 0.015, 0.08), M.get("lacquer_sage"), c, r)
    sx = lx + me + cw / 2
    box(f"{name}_sink", (0.55, 0.40, 0.005), (sx, -0.02, h - 0.002), M.get("appliance_steel"), c, r)
    cyl(f"{name}_tap", 0.02, 0.30, (sx, depth / 2 - 0.08, h), M.get("brass"), c, r)
    for k in range(2):
        box(f"{name}_cabdoor{k}", (cw / 2 - 0.004, 0.02, h - 0.13), (sx + (k - 0.5) * cw / 2, -depth / 2 + 0.01, 0.09),
            M.get("lacquer_sage"), c, r, bevel=0.002)
    ops.append(front_door(sx - cw / 2, -depth / 2, cw / 2, hinge_left=True))
    ops.append(front_door(sx + cw / 2, -depth / 2, cw / 2, hinge_left=False))
    # wall cabinets + hanging rail
    uppers = [(0.0, length)] if not upper_gap else [(0.0, upper_gap[0]), (upper_gap[1], length)]
    for k, (a, b) in enumerate(uppers):
        if b - a < 0.2:
            continue
        box(f"{name}_upper{k}", (b - a, 0.35, 0.70), (lx + (a + b) / 2, depth / 2 - 0.175, 1.65), M.get("lacquer_sage"), c, r, bevel=0.003)
        LT.strip(f"{name}_under{k}", room, r, (lx + (a + b) / 2, depth / 2 - 0.30, 1.64), b - a - 0.1, 0.03, 3000, 4, up=False)
    _reg("laundry", name, room, x, y, rot, length, depth, h, operable=ops)
    return r


def lounger(name, room, x, y, rot, w=0.70, l=1.90):
    r, c = _root(name, room, x, y, rot)
    box(f"{name}_frame", (w, l, 0.08), (0, 0, 0.22), M.get("teak"), c, r, bevel=0.01)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(f"{name}_leg", (0.05, 0.05, 0.22), (sx * (w / 2 - 0.05), sy * (l / 2 - 0.08), 0), M.get("teak"), c, r)
    soft_box(f"{name}_pad", (w - 0.04, l * 0.62, 0.08), (0, -l * 0.17, 0.30), M.get("linen_ivory"), c, r, crease=0.3)
    bk = soft_box(f"{name}_backpad", (w - 0.04, l * 0.34, 0.08), (0, l * 0.30, 0.34), M.get("linen_ivory"), c, r, crease=0.3)
    bk.rotation_euler = (math.radians(35), 0, 0)
    _reg("lounger", name, room, x, y, rot, w, l, 0.5)
    return r


REGISTRY = {f.__name__: f for f in (bed, nightstand, wardrobe, rug, lounge_chair, desk, wc_wallhung, shower, vanity,
                                    sofa, coffee_table, side_table, armchair, media_wall, sideboard, planter,
                                    dining_table, dining_chair, banquette, counter_run, tall_fridge, laundry_bench,
                                    lounger)}


def place(room, items):
    out = []
    for i, (fn, params, (x, y), rot) in enumerate(items):
        out.append(REGISTRY[fn](f"{room}_{fn}_{i}", room, x, y, rot, **params))
    return out
