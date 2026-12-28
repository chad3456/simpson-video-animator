"""Render the walkthrough shots defined in layout.SHOTS (resumable).

    python3 tools/walkthrough.py renders/house_final.blend renders/frames --res 960x540 --spp 8 [--shots 0,1] [--preview]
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


def ease(t):
    return t * t * (3 - 2 * t)


def lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("blend")
    ap.add_argument("outdir")
    ap.add_argument("--res", default="960x540")
    ap.add_argument("--spp", type=int, default=8)
    ap.add_argument("--shots", default="")
    ap.add_argument("--preview", action="store_true", help="first/last frame of each shot only")
    ap.add_argument("--budget", type=float, default=0, help="stop after this many seconds")
    a = ap.parse_args()
    t_start = time.time()
    bpy.ops.wm.open_mainfile(filepath=os.path.abspath(a.blend))
    sc = bpy.context.scene
    rx, ry = map(int, a.res.split("x"))
    sc.render.resolution_x, sc.render.resolution_y = rx, ry
    sc.cycles.samples = a.spp
    sc.cycles.adaptive_threshold = 0.05
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.denoising_prefilter = "ACCURATE"
    sc.cycles.denoising_quality = "HIGH"
    sc.render.use_persistent_data = True
    cd = bpy.data.cameras.new("walk")
    cd.sensor_width = 36
    cd.clip_start = 0.05
    cam = bpy.data.objects.new("walk", cd)
    sc.collection.objects.link(cam)
    sc.camera = cam
    os.makedirs(a.outdir, exist_ok=True)
    only = {int(s) for s in a.shots.split(",") if s != ""}
    for si, (title, (e0, e1), (t0, t1), secs, lens) in enumerate(L.SHOTS):
        if only and si not in only:
            continue
        n = int(secs * L.WALK_FPS)
        frames = [0, n - 1] if a.preview else range(n)
        cd.lens = lens
        for f in frames:
            path = os.path.join(a.outdir, f"s{si:02d}_{f:04d}.jpg")
            if os.path.exists(path):
                continue
            if a.budget and time.time() - t_start > a.budget:
                print("budget reached", flush=True)
                return
            u = ease(f / max(1, n - 1))
            eye = Vector(lerp(e0, e1, u))
            tgt = Vector(lerp(t0, t1, u))
            d = tgt - eye
            yaw = math.atan2(d.y, d.x) - math.pi / 2
            # level camera (vertical lines stay vertical), slight downward shift instead of tilt
            cam.location = eye
            cam.rotation_euler = (math.radians(90), 0, yaw)
            cd.shift_y = -0.06
            sc.render.filepath = path
            t = time.time()
            bpy.ops.render.render(write_still=True)
            print(f"{title} {f + 1}/{n}: {time.time() - t:.1f}s", flush=True)


main()
