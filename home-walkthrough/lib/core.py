"""Low-level geometry helpers. Everything is built from code; nothing by hand."""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector

STATE = {"mode": "clay", "registry": []}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    STATE["registry"] = []


def collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def _link(obj, coll):
    (coll or bpy.context.scene.collection).objects.link(obj)
    return obj


def empty(name, loc=(0, 0, 0), rot_z=0.0, coll=None, parent=None):
    e = bpy.data.objects.new(name, None)
    e.empty_display_size = 0.2
    e.location = loc
    e.rotation_euler = (0, 0, math.radians(rot_z))
    if parent:
        e.parent = parent
    return _link(e, coll)


def _finish(name, bm, mat, coll, parent, loc, bevel, smooth, rot=None):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    if mat is not None:
        me.materials.append(mat)
    if parent:
        obj.parent = parent
    obj.location = loc
    if rot:
        obj.rotation_euler = rot
    if bevel:
        m = obj.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 3
        m.limit_method = "ANGLE"
        m.harden_normals = True
        me.shade_smooth()
    elif smooth:
        me.shade_smooth()
    return _link(obj, coll)


def box(name, size, loc, mat=None, coll=None, parent=None, bevel=0.0, rot=None):
    """Axis-aligned box. size=(w, d, h). loc = centre of the BOTTOM face."""
    w, d, h = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    return _finish(name, bm, mat, coll, parent, loc, bevel, False, rot)


def box_xyz(name, x0, y0, z0, x1, y1, z1, mat=None, coll=None, parent=None, bevel=0.0):
    """Box from two corners (world or parent space)."""
    x0, x1 = sorted((x0, x1))
    y0, y1 = sorted((y0, y1))
    z0, z1 = sorted((z0, z1))
    return box(name, (x1 - x0, y1 - y0, z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, z0),
               mat, coll, parent, bevel)


def cyl(name, r, h, loc, mat=None, coll=None, parent=None, verts=48, bevel=0.0, r_top=None, rot=None):
    """Cylinder / cone. loc = centre of the bottom face."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts,
                          radius1=r, radius2=r if r_top is None else r_top, depth=h)
    bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
    obj = _finish(name, bm, mat, coll, parent, loc, bevel, True, rot)
    if not bevel:
        obj.data.set_sharp_from_angle(angle=math.radians(40))
    return obj


def sphere(name, r, loc, mat=None, coll=None, parent=None, scale=(1, 1, 1), subdiv=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=r)
    bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
    return _finish(name, bm, mat, coll, parent, loc, 0, True)


def torus(name, R, r, loc, mat=None, coll=None, parent=None, seg=64, ring=16, rot=None):
    bm = bmesh.new()
    verts = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        row = []
        for j in range(ring):
            b = 2 * math.pi * j / ring
            x = (R + r * math.cos(b)) * math.cos(a)
            y = (R + r * math.cos(b)) * math.sin(a)
            z = r * math.sin(b)
            row.append(bm.verts.new((x, y, z)))
        verts.append(row)
    for i in range(seg):
        for j in range(ring):
            bm.faces.new((verts[i][j], verts[(i + 1) % seg][j], verts[(i + 1) % seg][(j + 1) % ring], verts[i][(j + 1) % ring]))
    return _finish(name, bm, mat, coll, parent, loc, 0, True, rot)


def soft_box(name, size, loc, mat=None, coll=None, parent=None, level=2, crease=0.6, rot=None):
    """Cushion / pillow / mattress: a box rounded with subdivision."""
    obj = box(name, size, loc, mat, coll, parent, rot=rot)
    for e in obj.data.edges:
        pass
    m = obj.modifiers.new("soft", "SUBSURF")
    m.levels = level
    m.render_levels = level
    attr = obj.data.attributes.get("crease_edge") or obj.data.attributes.new("crease_edge", "FLOAT", "EDGE")
    for i in range(len(obj.data.edges)):
        attr.data[i].value = crease
    obj.data.shade_smooth()
    return obj


def poly_extrude(name, pts, z0, z1, loc=(0, 0, 0), mat=None, coll=None, parent=None, bevel=0.0):
    """Extrude a 2D polygon (list of (x, y)) between z0 and z1."""
    bm = bmesh.new()
    vb = [bm.verts.new((x, y, z0)) for x, y in pts]
    f = bm.faces.new(vb)
    if f.normal.z > 0:
        f.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    top = [v for v in ext["geom"] if isinstance(v, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(name, bm, mat, coll, parent, loc, bevel, False)


def register(kind, name, room, footprint, height, operable=(), meta=None):
    """Record furniture for the audits. footprint = list of world (x, y) points."""
    STATE["registry"].append(dict(kind=kind, name=name, room=room, footprint=footprint,
                                  height=height, operable=list(operable), meta=meta or {}))


def local_to_world(x, y, ox, oy, rot_deg):
    a = math.radians(rot_deg)
    return (ox + x * math.cos(a) - y * math.sin(a), oy + x * math.sin(a) + y * math.cos(a))


def rect_world(w, d, ox, oy, rot_deg, cx=0.0, cy=0.0):
    pts = [(-w / 2 + cx, -d / 2 + cy), (w / 2 + cx, -d / 2 + cy), (w / 2 + cx, d / 2 + cy), (-w / 2 + cx, d / 2 + cy)]
    return [local_to_world(x, y, ox, oy, rot_deg) for x, y in pts]


def box_world(name, x0, y0, z0, x1, y1, z1, mat=None, coll=None, bevel=0.0):
    """Box with vertices in world space and the object origin at (0,0,0), so
    procedural textures stay continuous across neighbouring pieces."""
    x0, x1 = sorted((x0, x1))
    y0, y1 = sorted((y0, y1))
    z0, z1 = sorted((z0, z1))
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(x1 - x0, y1 - y0, z1 - z0), verts=bm.verts)
    bmesh.ops.translate(bm, vec=((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), verts=bm.verts)
    return _finish(name, bm, mat, coll, None, (0, 0, 0), bevel, False)


def join(objs, name):
    """Join several mesh objects into the first one (keeps material slots)."""
    objs = [o for o in objs if o is not None]
    if len(objs) < 2:
        return objs[0] if objs else None
    ctx = {"active_object": objs[0], "selected_editable_objects": objs, "object": objs[0]}
    with bpy.context.temp_override(**ctx):
        bpy.ops.object.join()
    objs[0].name = name
    return objs[0]


def lathe(name, profile, loc, mat=None, coll=None, parent=None, seg=64):
    """Revolve a (radius, z) profile around Z. Profile runs from the axis outwards and back."""
    bm = bmesh.new()
    rings = []
    for (r, z) in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            vs = (rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i])
            if len({v.co.to_tuple(6) for v in vs}) >= 3:
                try:
                    bm.faces.new(vs)
                except ValueError:
                    pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    obj = _finish(name, bm, mat, coll, parent, loc, 0, True)
    obj.data.set_sharp_from_angle(angle=math.radians(50))
    return obj
