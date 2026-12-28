"""Light fixtures. Every light records its room and colour temperature so the
audit can enforce max 3 colour temperatures per room."""
import math

import bpy

import layout as L
from . import materials as M
from .core import STATE, collection, cyl, sphere, torus, box, empty


def _light(name, room, kind, loc, kelvin, watts, parent=None, **props):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = watts
    ld.use_temperature = True
    ld.temperature = kelvin
    for k, v in props.items():
        setattr(ld, k, v)
    ob = bpy.data.objects.new(name, ld)
    collection(f"lights_{room}").objects.link(ob)
    if parent:
        ob.parent = parent
    ob.location = loc
    STATE.setdefault("lights", []).append(dict(name=name, room=room, kelvin=kelvin, watts=watts, kind=kind))
    return ob


def point(name, room, parent, loc, kelvin, watts, radius=0.05):
    return _light(name, room, "POINT", loc, kelvin, watts, parent, shadow_soft_size=radius)


def spot(name, room, parent, loc, kelvin, watts, angle_deg=60, blend=0.6, radius=0.03):
    return _light(name, room, "SPOT", loc, kelvin, watts, parent, spot_size=math.radians(angle_deg),
                  spot_blend=blend, shadow_soft_size=radius)


def strip(name, room, parent, loc, length, width, kelvin, watts, up=False):
    ob = _light(name, room, "AREA", loc, kelvin, watts, parent, shape="RECTANGLE", size=length, size_y=width)
    if up:
        ob.rotation_euler = (math.pi, 0, 0)
    return ob


# ------------------------------------------------------------------ ceiling fixtures
def downlight(room, x, y, kelvin=3000, watts=14, angle=55, idx=0):
    c = collection(f"lights_{room}")
    z = L.CEILING
    cyl(f"dl_{room}_{idx}_trim", 0.045, 0.006, (x, y, z - 0.006), M.get("black_metal"), c)
    cyl(f"dl_{room}_{idx}_lens", 0.028, 0.002, (x, y, z - 0.0075), M.get("emit", kelvin=kelvin, strength=30), c)
    return spot(f"dl_{room}_{idx}", room, None, (x, y, z - 0.02), kelvin, watts, angle, 0.7)


def chandelier(room, x, y, z, kelvin=2700, ring_r=0.45, globes=10, watts=4):
    c = collection(f"lights_{room}")
    root = empty(f"chand_{room}", (x, y, z), 0, c)
    cyl(f"chand_{room}_canopy", 0.08, 0.03, (0, 0, L.CEILING - z - 0.03), M.get("brass"), c, root)
    for k in range(3):
        a = 2 * math.pi * k / 3
        rod = cyl(f"chand_{room}_rod{k}", 0.004, L.CEILING - z - 0.03, (ring_r * 0.6 * math.cos(a), ring_r * 0.6 * math.sin(a), 0),
                  M.get("brass"), c, root, verts=8)
    torus(f"chand_{room}_ring", ring_r, 0.012, (0, 0, 0), M.get("brass"), c, root)
    torus(f"chand_{room}_ring2", ring_r * 0.6, 0.010, (0, 0, 0.12), M.get("brass"), c, root)
    for k in range(globes):
        a = 2 * math.pi * k / globes
        gx, gy = ring_r * math.cos(a), ring_r * math.sin(a)
        sphere(f"chand_{room}_globe{k}", 0.06, (gx, gy, 0.07), M.get("emit", kelvin=kelvin, strength=6), c, root)
        point(f"chand_{room}_l{k}", room, root, (gx, gy, 0.07), kelvin, watts, 0.055)
    return root


def pendant_linear(room, x, y, z, length=1.6, kelvin=2700, watts=40):
    c = collection(f"lights_{room}")
    root = empty(f"pend_{room}", (x, y, z), 0, c)
    box(f"pend_{room}_bar", (length, 0.06, 0.05), (0, 0, 0), M.get("brass"), c, root, bevel=0.006)
    box(f"pend_{room}_diff", (length - 0.04, 0.035, 0.004), (0, 0, -0.003), M.get("emit", kelvin=kelvin, strength=25), c, root)
    for sx in (-1, 1):
        cyl(f"pend_{room}_cable", 0.002, L.CEILING - z - 0.05, (sx * (length / 2 - 0.15), 0, 0.05), M.get("black_metal"), c, root, verts=6)
    strip(f"pend_{room}_light", room, root, (0, 0, -0.01), length - 0.04, 0.035, kelvin, watts)
    point(f"pend_{room}_up", room, root, (0, 0, 0.10), kelvin, 8, 0.3)
    return root


def bedside_pendant(room, x, y, z, kelvin=2700, watts=6, idx=0):
    c = collection(f"lights_{room}")
    root = empty(f"bpend_{room}_{idx}", (x, y, z), 0, c)
    cyl(f"bpend_{room}_{idx}_cable", 0.002, L.CEILING - z, (0, 0, 0.12), M.get("black_metal"), c, root, verts=6)
    sphere(f"bpend_{room}_{idx}_glass", 0.11, (0, 0, 0.0), M.get("emit", kelvin=kelvin, strength=4), c, root, scale=(1, 1, 1.15))
    cyl(f"bpend_{room}_{idx}_cap", 0.05, 0.05, (0, 0, 0.10), M.get("brass"), c, root)
    point(f"bpend_{room}_{idx}_l", room, root, (0, 0, 0), kelvin, watts, 0.10)
    return root


def sconce(room, x, y, z, facing_deg, kelvin=2700, watts=5, idx=0):
    c = collection(f"lights_{room}")
    root = empty(f"sconce_{room}_{idx}", (x, y, z), facing_deg, c)
    box(f"sconce_{room}_{idx}_plate", (0.10, 0.015, 0.22), (0, 0.0, -0.11), M.get("brass"), c, root, bevel=0.004)
    cyl(f"sconce_{room}_{idx}_shade", 0.07, 0.16, (0, -0.09, -0.08), M.get("emit", kelvin=kelvin, strength=3), c, root, r_top=0.06)
    point(f"sconce_{room}_{idx}_l", room, root, (0, -0.09, 0.0), kelvin, watts, 0.06)
    return root


def floor_lamp(room, x, y, kelvin=2700, watts=10, idx=0):
    c = collection(f"lights_{room}")
    root = empty(f"flamp_{room}_{idx}", (x, y, 0), 0, c)
    cyl(f"flamp_{room}_{idx}_base", 0.14, 0.03, (0, 0, 0), M.get("nero_marquina"), c, root, verts=48)
    cyl(f"flamp_{room}_{idx}_stem", 0.01, 1.45, (0, 0, 0.03), M.get("brass"), c, root, verts=12)
    cyl(f"flamp_{room}_{idx}_shade", 0.22, 0.28, (0, 0, 1.30), M.get("emit", kelvin=kelvin, strength=2.5), c, root, r_top=0.17)
    point(f"flamp_{room}_{idx}_l", room, root, (0, 0, 1.42), kelvin, watts, 0.12)
    return root


def build_room_lights(room):
    spec = L.LIGHTS.get(room, {})
    for i, (x, y) in enumerate(spec.get("downlights", [])):
        downlight(room, x, y, spec.get("down_k", 3000), spec.get("down_w", 14), idx=i)
    for kind, args in spec.get("fixtures", []):
        globals()[kind](room, *args)
