"""Rebuild the whole house from layout.py.

    python3 build.py --mode clay|final [--out renders/house.blend]

Never edit the .blend by hand: change layout.py or a generator and rebuild."""
import argparse
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import bpy  # noqa: E402

import layout as L  # noqa: E402
from lib import core, materials, shell, world  # noqa: E402

ROOMS = ["living", "dining", "kitchen", "bedroom_l", "bedroom_r", "bath_l", "bath_r", "laundry", "porch"]


def build(mode="clay"):
    core.reset_scene()
    core.STATE["mode"] = mode
    core.STATE["lights"] = []
    materials.reset()
    shell.build_walls()
    shell.build_slabs()
    shell.build_floors()
    shell.build_skins()
    shell.build_skirting()
    shell.build_windows()
    shell.build_doors()
    shell.build_porch_and_garden()
    for r in ROOMS:
        importlib.import_module(f"rooms.{r}").build()
    world.sky_and_sun()
    if mode == "final":
        world.portals()
    world.render_settings()


def dump_registry(path):
    reg = dict(items=core.STATE["registry"], lights=core.STATE.get("lights", []))
    with open(path, "w") as f:
        json.dump(reg, f, indent=1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", default="clay")
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    build(a.mode)
    os.makedirs(os.path.join(HERE, "audit"), exist_ok=True)
    dump_registry(os.path.join(HERE, "audit", "registry.json"))
    out = a.out or os.path.join(HERE, "renders", f"house_{a.mode}.blend")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=out)
    print("objects:", len(bpy.data.objects), "saved", out)
