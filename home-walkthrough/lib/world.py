"""Sky, sun, window portals and render settings."""
import math

import bpy
from mathutils import Vector

import layout as L
from .core import STATE, collection
from .shell import OPENINGS, WALL, is_h, wall_center, room_side_is_interior

SUN_AZ = 205.0     # direction towards the sun, degrees from +X (west-south-west)
SUN_EL = 16.0      # late-afternoon golden hour


def sky_and_sun(strength=1.0, sun_w=4.0):
    w = bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_disc = False
    sky.sun_elevation = math.radians(SUN_EL)
    sky.sun_rotation = math.radians(90 - SUN_AZ)
    sky.altitude = 100
    nt.links.new(sky.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = strength
    nt.links.new(bg.outputs[0], out.inputs[0])

    ld = bpy.data.lights.new("sun", "SUN")
    ld.energy = sun_w
    ld.angle = math.radians(0.8)
    ld.use_temperature = True
    ld.temperature = 4800
    ob = bpy.data.objects.new("sun", ld)
    collection("world").objects.link(ob)
    az, el = math.radians(SUN_AZ), math.radians(SUN_EL)
    to_sun = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)))
    ob.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()


def portals():
    coll = collection("portals")
    for o in OPENINGS:
        if o["type"] not in ("window", "sliding_door"):
            continue
        w = WALL[o["wall"]]
        c, t = wall_center(w), w["t"]
        z0 = o.get("sill", 0.0)
        z1 = o["head"]
        for sgn in (-1, 1):
            if not room_side_is_interior(w, sgn):
                continue
            ld = bpy.data.lights.new(f"portal_{o['id']}", "AREA")
            ld.shape = "RECTANGLE"
            ld.size = o["b"] - o["a"]
            ld.size_y = z1 - z0
            ld.cycles.is_portal = True
            ob = bpy.data.objects.new(f"portal_{o['id']}", ld)
            coll.objects.link(ob)
            face = c + sgn * (t / 2 + 0.01)
            mid = (o["a"] + o["b"]) / 2
            if is_h(w):
                ob.location = (mid, face, (z0 + z1) / 2)
                # area light emits along local -Z: point it into the room (+sgn on Y)
                ob.rotation_euler = (math.radians(-90 * sgn), 0, 0)
            else:
                ob.location = (face, mid, (z0 + z1) / 2)
                ob.rotation_euler = (0, math.radians(90 * sgn), 0)
                ld.size, ld.size_y = z1 - z0, o["b"] - o["a"]


def render_settings(res=(1280, 720), samples=64, preview=False):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except TypeError:
        pass
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 4
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.sample_clamp_indirect = 6.0
    sc.cycles.blur_glossy = 1.0
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    sc.view_settings.exposure = 0.0
    # neutralise the warm 2700-3000K interior a little, like a camera's white balance
    sc.view_settings.use_white_balance = True
    sc.view_settings.white_balance_temperature = 5000
    sc.cycles.use_animated_seed = False
    sc.cycles.use_light_tree = True
    sc.render.image_settings.file_format = "JPEG"
    sc.render.image_settings.quality = 92
