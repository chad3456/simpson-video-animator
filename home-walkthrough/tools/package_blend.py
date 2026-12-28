"""Add the walkthrough cameras (keyframed, 24 fps, marker-switched) and the review
cameras to the final .blend so it renders the tour straight from Blender.

    python3 tools/package_blend.py renders/house_final.blend renders/house_walkthrough.blend
"""
import math
import os
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import layout as L  # noqa: E402

src, dst = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(src))
sc = bpy.context.scene
sc.render.fps = 24
coll = bpy.data.collections.new("walkthrough_cameras")
sc.collection.children.link(coll)
frame = 1
for si, (title, (e0, e1), (t0, t1), secs, lens) in enumerate(L.SHOTS):
    n = int(secs * 24)
    cd = bpy.data.cameras.new(f"shot{si:02d}")
    cd.lens = lens
    cd.sensor_width = 36
    cd.shift_y = -0.06
    cd.clip_start = 0.05
    cam = bpy.data.objects.new(f"{si + 1:02d}_{title}", cd)
    coll.objects.link(cam)
    for k in range(n):
        u = k / (n - 1)
        u = u * u * (3 - 2 * u)
        eye = Vector([a + (b - a) * u for a, b in zip(e0, e1)])
        tgt = Vector([a + (b - a) * u for a, b in zip(t0, t1)])
        d = tgt - eye
        cam.location = eye
        cam.rotation_euler = (math.radians(90), 0, math.atan2(d.y, d.x) - math.pi / 2)
        cam.keyframe_insert("location", frame=frame + k)
        cam.keyframe_insert("rotation_euler", frame=frame + k)
    m = sc.timeline_markers.new(title, frame=frame)
    m.camera = cam
    frame += n
sc.frame_start, sc.frame_end = 1, frame - 1
sc.camera = coll.objects[0]
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.cycles.samples = 128
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(dst), compress=True)
print("frames", frame - 1, "saved", dst)
