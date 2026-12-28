"""Curtains, room-level details."""
import math

import bmesh

import layout as L
from . import materials as M
from .core import _finish, box_world, collection, register
from .shell import OPENINGS, WALL, is_h, wall_center, room_side_is_interior

OP = {o["id"]: o for o in OPENINGS}


def _wavy_panel(name, horiz, along0, along1, across, z0, z1, amp, coll):
    bm = bmesh.new()
    n = max(6, int((along1 - along0) / 0.02))
    top, bot = [], []
    for i in range(n + 1):
        a = along0 + (along1 - along0) * i / n
        off = across + amp * math.sin(i / n * (along1 - along0) / 0.11 * 2 * math.pi)
        p0 = (a, off) if horiz else (off, a)
        bot.append(bm.verts.new((p0[0], p0[1], z0)))
        top.append(bm.verts.new((p0[0], p0[1], z1)))
    for i in range(n):
        bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
    return _finish(name, bm, M.get("sheer"), coll, None, (0, 0, 0), 0, True)


def curtains(room):
    coll = collection(f"room_{room}")
    for oid in L.CURTAINS.get(room, []):
        o = OP[oid]
        w = WALL[o["wall"]]
        c, t = wall_center(w), w["t"]
        # which face is inside this room
        x0, y0, x1, y1 = L.INTERIOR[room]
        if is_h(w):
            sgn = 1 if abs(c + t / 2 - y0) < 0.02 else -1
        else:
            sgn = 1 if abs(c + t / 2 - x0) < 0.02 else -1
        across = c + sgn * (t / 2 + 0.10)
        stack = 0.32
        sides = L.CURTAIN_SIDES.get(oid, "ab")
        spans = []
        if "a" in sides:
            spans.append((o["a"] - stack, o["a"] + 0.02))
        if "b" in sides:
            spans.append((o["b"] - 0.02, o["b"] + stack))
        for k, (a0, a1) in enumerate(spans):
            _wavy_panel(f"curtain_{room}_{oid}_{k}", is_h(w), a0, a1, across, 0.01, L.CEILING - 0.03, 0.035, coll)
            # register as a thin obstacle
            if is_h(w):
                fp = [(a0, across - 0.05), (a1, across - 0.05), (a1, across + 0.05), (a0, across + 0.05)]
            else:
                fp = [(across - 0.05, a0), (across + 0.05, a0), (across + 0.05, a1), (across - 0.05, a1)]
            register("curtain", f"curtain_{oid}_{k}", room, fp, L.CEILING)
        # recessed track
        ta = o["a"] - (stack if "a" in sides else 0.02)
        tb = o["b"] + (stack if "b" in sides else 0.02)
        if is_h(w):
            box_world(f"track_{oid}", ta, across - 0.02, L.CEILING - 0.03, tb, across + 0.02,
                      L.CEILING, M.get("black_metal"), coll)
        elif False:
            box_world(f"track_{oid}", o["a"] - stack, across - 0.02, L.CEILING - 0.03, o["b"] + stack, across + 0.02,
                      L.CEILING, M.get("black_metal"), coll)
        else:
            box_world(f"track_{oid}", across - 0.02, ta, L.CEILING - 0.03, across + 0.02, tb,
                      L.CEILING, M.get("black_metal"), coll)
