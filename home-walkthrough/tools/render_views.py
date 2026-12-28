"""Render eye-level thumbnails of every room (and a top-down plan) from a built .blend.

    python3 tools/render_views.py renders/house_clay.blend renders/clay [--res 640x360] [--spp 24] [--only a,b]
"""
import argparse
import math
import os
import sys
import time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import layout as L  # noqa: E402


def cam(name, eye, target, lens, z=None, tz=None):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.clip_start = 0.05
    ob = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(ob)
    z = L.EYE_HEIGHT if z is None else z
    tz = (L.EYE_HEIGHT - 0.12) if tz is None else tz
    ob.location = (eye[0], eye[1], z)
    d = Vector((target[0] - eye[0], target[1] - eye[1], tz - z))
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    # two-point perspective: keep verticals vertical, shift instead of tilt
    ob.rotation_euler.x = math.radians(90)
    return ob


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("blend")
    ap.add_argument("outdir")
    ap.add_argument("--res", default="640x360")
    ap.add_argument("--spp", type=int, default=24)
    ap.add_argument("--only", default="")
    ap.add_argument("--plan", action="store_true")
    a = ap.parse_args()
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(a.blend))
    sc = bpy.context.scene
    rx, ry = map(int, a.res.split("x"))
    sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.cycles.samples = a.spp
    os.makedirs(a.outdir, exist_ok=True)
    only = set(filter(None, a.only.split(",")))
    for name, (eye, target, lens) in L.VIEWS.items():
        if only and name not in only:
            continue
        ext = name == "exterior"
        ob = cam(f"cam_{name}", eye, target, lens, z=1.6 + (L.GROUND_Z if ext else 0), tz=1.3 + (L.GROUND_Z if ext else 0))
        sc.camera = ob
        sc.render.filepath = os.path.join(os.path.abspath(a.outdir), f"{name}.jpg")
        t = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"{name}: {time.time() - t:.1f}s", flush=True)
    if a.plan:
        for o in bpy.data.objects:
            if o.name.startswith(("ceiling_", "roof_", "fascia", "porch_canopy", "dl_", "chand_", "pend_", "bpend")):
                o.hide_render = True
        cd = bpy.data.cameras.new("plan")
        cd.type = "ORTHO"
        cd.ortho_scale = 13.4
        ob = bpy.data.objects.new("plan", cd)
        sc.collection.objects.link(ob)
        ob.location = (6.25, 4.7, 20)
        sc.camera = ob
        sc.render.resolution_x, sc.render.resolution_y = 1340, 1000
        sc.render.filepath = os.path.join(os.path.abspath(a.outdir), "plan.jpg")
        bpy.ops.render.render(write_still=True)


main()
