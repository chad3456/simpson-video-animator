"""Procedural materials. mode "clay" -> flat grey for everything except glass and glow."""
import math

import bpy

from .core import STATE

_CACHE = {}

CLAY_KEEP = {"glass", "mirror", "sheer"}


def get(key, **kw):
    mode = STATE["mode"]
    if mode == "clay" and key not in CLAY_KEEP and not key.startswith("emit"):
        key = "clay"
        kw = {}
    ck = (key, tuple(sorted(kw.items())))
    if ck in _CACHE:
        return _CACHE[ck]
    m = bpy.data.materials.new(key if not kw else f"{key}_{len(_CACHE)}")
    FACTORIES[key](m, **kw)
    _CACHE[ck] = m
    return m


def reset():
    _CACHE.clear()


# ------------------------------------------------------------------ node helpers
class NT:
    def __init__(self, m):
        m.use_nodes = True
        self.t = m.node_tree
        self.t.nodes.clear()
        self.out = self.n("ShaderNodeOutputMaterial", x=600)

    def n(self, kind, x=0, y=0, **props):
        node = self.t.nodes.new(kind)
        node.location = (x, y)
        for k, v in props.items():
            setattr(node, k, v)
        return node

    def l(self, a, b):
        self.t.links.new(a, b)

    def v(self, node, name, val):
        node.inputs[name].default_value = val


def principled(nt, base=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, **extra):
    p = nt.n("ShaderNodeBsdfPrincipled", x=300)
    if not hasattr(base, "links"):
        nt.v(p, "Base Color", (*base, 1.0) if len(base) == 3 else base)
    else:
        nt.l(base, p.inputs["Base Color"])
    nt.v(p, "Roughness", rough)
    nt.v(p, "Metallic", metal)
    for k, val in extra.items():
        if hasattr(val, "links"):
            nt.l(val, p.inputs[k])
        else:
            nt.v(p, k, val)
    nt.l(p.outputs[0], nt.out.inputs["Surface"])
    return p


def coord(nt, kind="Object", scale=(1, 1, 1), rot=(0, 0, 0), offset=(0, 0, 0)):
    tc = nt.n("ShaderNodeTexCoord", x=-1400)
    mp = nt.n("ShaderNodeMapping", x=-1200)
    mp.inputs["Scale"].default_value = scale
    mp.inputs["Rotation"].default_value = rot
    mp.inputs["Location"].default_value = offset
    nt.l(tc.outputs[kind], mp.inputs["Vector"])
    return mp.outputs["Vector"]


def ramp(nt, fac, stops, x=-200, y=0):
    r = nt.n("ShaderNodeValToRGB", x=x, y=y)
    els = r.color_ramp.elements
    while len(els) > 2:
        els.remove(els[-1])
    for i, (pos, col) in enumerate(stops):
        e = els[i] if i < 2 else els.new(pos)
        e.position = pos
        e.color = (*col, 1.0)
    nt.l(fac, r.inputs["Fac"])
    return r.outputs["Color"]


def mix_rgb(nt, a, b, fac, blend="MIX", x=0, y=0):
    m = nt.n("ShaderNodeMix", x=x, y=y)
    m.data_type = "RGBA"
    m.blend_type = blend
    for sock, val in ((6, a), (7, b)):
        if hasattr(val, "links"):
            nt.l(val, m.inputs[sock])
        else:
            m.inputs[sock].default_value = (*val, 1.0)
    if hasattr(fac, "links"):
        nt.l(fac, m.inputs[0])
    else:
        m.inputs[0].default_value = fac
    return m.outputs[2]


def bump(nt, height, strength=0.2, dist=0.01, normal=None):
    b = nt.n("ShaderNodeBump", x=100, y=-400)
    b.inputs["Strength"].default_value = strength
    b.inputs["Distance"].default_value = dist
    nt.l(height, b.inputs["Height"])
    if normal is not None:
        nt.l(normal, b.inputs["Normal"])
    return b.outputs["Normal"]


def noise(nt, vec, scale=2.0, detail=6.0, rough=0.55, distortion=0.0, x=-900, y=0):
    n = nt.n("ShaderNodeTexNoise", x=x, y=y)
    nt.l(vec, n.inputs["Vector"])
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    n.inputs["Roughness"].default_value = rough
    n.inputs["Distortion"].default_value = distortion
    return n


def wave(nt, vec, scale=1.0, distortion=6.0, detail=6.0, direction="X", profile="SIN", x=-700, y=0, wtype="BANDS"):
    w = nt.n("ShaderNodeTexWave", x=x, y=y)
    w.wave_type = wtype
    if wtype == "BANDS":
        w.bands_direction = direction
    w.wave_profile = profile
    nt.l(vec, w.inputs["Vector"])
    w.inputs["Scale"].default_value = scale
    w.inputs["Distortion"].default_value = distortion
    w.inputs["Detail"].default_value = detail
    w.inputs["Detail Scale"].default_value = 1.5
    return w


def math_node(nt, op, a, b=None, c=None, x=0, y=0, clamp=False):
    m = nt.n("ShaderNodeMath", x=x, y=y)
    m.operation = op
    m.use_clamp = clamp
    for i, val in enumerate((a, b, c)):
        if val is None:
            continue
        if hasattr(val, "links"):
            nt.l(val, m.inputs[i])
        else:
            m.inputs[i].default_value = val
    return m.outputs[0]


def warped(nt, vec, amount=0.6, scale=1.2):
    n = noise(nt, vec, scale=scale, detail=4, x=-1100, y=300)
    vm = nt.n("ShaderNodeVectorMath", x=-950, y=200)
    vm.operation = "MULTIPLY_ADD"
    nt.l(n.outputs["Color"], vm.inputs[0])
    vm.inputs[1].default_value = (amount, amount, amount)
    nt.l(vec, vm.inputs[2])
    return vm.outputs[0]


def tiles(nt, vec, size=1.2, grout=0.002, ratio=1.0):
    """Returns (grout_mask, per_tile_colour) using the brick texture as a slab grid."""
    b = nt.n("ShaderNodeTexBrick", x=-700, y=-500)
    nt.l(vec, b.inputs["Vector"])
    b.offset = 0.5 if ratio != 1.0 else 0.0
    b.inputs["Scale"].default_value = 1.0
    b.inputs["Brick Width"].default_value = size * ratio
    b.inputs["Row Height"].default_value = size
    b.inputs["Mortar Size"].default_value = grout
    b.inputs["Mortar Smooth"].default_value = 0.2
    b.inputs["Color1"].default_value = (0.94, 0.94, 0.94, 1)
    b.inputs["Color2"].default_value = (1.06, 1.06, 1.06, 1)
    b.inputs["Mortar"].default_value = (0, 0, 0, 1)
    return b.outputs["Fac"], b.outputs["Color"]


# ------------------------------------------------------------------ factories
def clay(m):
    nt = NT(m)
    principled(nt, (0.55, 0.55, 0.55), 0.75)


def flat(m, base=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, coat=0.0, sheen=0.0):
    nt = NT(m)
    p = principled(nt, base, rough, metal)
    if coat:
        nt.v(p, "Coat Weight", coat)
    if sheen:
        nt.v(p, "Sheen Weight", sheen)


def marble(m, base, vein, vein2=None, scale=0.6, warp=0.8, vein_w=0.035, rough=0.09, slab=None,
           grout_col=(0.25, 0.24, 0.22), direction="DIAGONAL", contrast=1.0):
    nt = NT(m)
    vec = coord(nt, scale=(scale, scale, scale))
    wv = warped(nt, vec, amount=warp)
    w1 = wave(nt, wv, scale=1.0, distortion=7.0, detail=8.0, direction=direction, x=-700, y=200)
    v1 = ramp(nt, w1.outputs["Fac"], [(0.0, (0, 0, 0)), (vein_w, (1, 1, 1))], x=-450, y=200)
    w2 = wave(nt, wv, scale=3.1, distortion=11.0, detail=10.0, direction="Z", x=-700, y=-100)
    v2 = ramp(nt, w2.outputs["Fac"], [(0.0, (0, 0, 0)), (vein_w * 0.45, (1, 1, 1))], x=-450, y=-100)
    cloud = noise(nt, vec, scale=2.5, detail=8, rough=0.6, x=-700, y=500)
    basec = mix_rgb(nt, tuple(c * 0.93 for c in base), tuple(min(1, c * 1.05) for c in base),
                    cloud.outputs["Fac"], x=-250, y=500)
    col = mix_rgb(nt, vein, basec, v1, x=-50, y=300)
    col = mix_rgb(nt, vein2 or vein, col, math_node(nt, "POWER", v2, 1.0 / max(contrast, 0.01), x=-250, y=-100),
                  x=100, y=200)
    if slab:
        g, tc = tiles(nt, coord(nt, scale=(1, 1, 1)), size=slab, grout=0.0025)
        col = mix_rgb(nt, col, tc, 1.0, blend="MULTIPLY", x=200, y=100)
        # brick Fac = 1 in the joints
        col = mix_rgb(nt, col, grout_col, g, x=300, y=0)
        rough_in = math_node(nt, "MULTIPLY_ADD", g, 0.6, rough, x=200, y=-200)
        p = principled(nt, col, 0.1)
        nt.l(rough_in, p.inputs["Roughness"])
        nt.l(bump(nt, math_node(nt, "SUBTRACT", 1.0, g), 0.3, 0.002), p.inputs["Normal"])
    else:
        principled(nt, col, rough)


def onyx(m, base=(0.92, 0.58, 0.22), band=(0.50, 0.24, 0.06), glow=1.1):
    nt = NT(m)
    raw = coord(nt)
    # book-match: mirror the pattern every 0.6 m (ping-pong on x and y)
    sep = nt.n("ShaderNodeSeparateXYZ", x=-1150, y=-200)
    nt.l(raw, sep.inputs[0])
    px = math_node(nt, "PINGPONG", sep.outputs[0], 0.6, x=-1000, y=-150)
    py = math_node(nt, "PINGPONG", sep.outputs[1], 0.6, x=-1000, y=-250)
    cmb = nt.n("ShaderNodeCombineXYZ", x=-850, y=-200)
    nt.l(px, cmb.inputs[0])
    nt.l(py, cmb.inputs[1])
    nt.l(sep.outputs[2], cmb.inputs[2])
    vec = cmb.outputs[0]
    wv = warped(nt, vec, 1.4, 1.6)
    w = wave(nt, wv, scale=0.7, distortion=5, detail=6, direction="Z")
    cl = noise(nt, vec, scale=2.2, detail=8, rough=0.65, x=-700, y=400)
    c = ramp(nt, w.outputs["Fac"], [(0.0, band), (0.3, base), (0.6, (0.98, 0.82, 0.55)), (1.0, (0.78, 0.45, 0.14))])
    c = mix_rgb(nt, c, (0.99, 0.88, 0.66), math_node(nt, "POWER", cl.outputs["Fac"], 3.0, x=-450, y=400), x=-50, y=300)
    g, _ = tiles(nt, coord(nt, scale=(1, 1, 1), rot=(1.5708, 0, 0)), size=1.2, grout=0.002, ratio=0.5)
    c = mix_rgb(nt, c, (0.25, 0.12, 0.04), g, x=100, y=200)
    p = principled(nt, c, 0.06)
    nt.v(p, "Coat Weight", 0.6)
    nt.l(c, p.inputs["Emission Color"])
    nt.v(p, "Emission Strength", glow)


def wood(m, base=(0.20, 0.12, 0.07), dark=(0.09, 0.05, 0.03), rough=0.38, planks=True, plank_w=0.22,
         plank_l=1.9, scale=1.0, flute=0.0, stripe=False, axis="X"):
    nt = NT(m)
    s = (1.2 * scale, 22 * scale, 22 * scale) if axis == "X" else (22 * scale, 22 * scale, 1.2 * scale)
    vec = coord(nt, scale=s)
    wv = warped(nt, vec, 0.35, 0.8)
    w = wave(nt, wv, scale=0.6 if not stripe else 0.25, distortion=4 if not stripe else 9, detail=5,
             wtype="RINGS" if not stripe else "BANDS", direction="Y")
    c = ramp(nt, w.outputs["Fac"], [(0.0, dark), (0.55, base), (1.0, tuple(min(1, x * 1.25) for x in base))])
    rough_out = rough
    nrm = None
    if planks:
        g, tc = tiles(nt, coord(nt), size=plank_w, grout=0.0015, ratio=plank_l / plank_w)
        c = mix_rgb(nt, c, tc, 1.0, blend="MULTIPLY", x=200, y=100)
        c = mix_rgb(nt, c, (0.02, 0.015, 0.01), g, x=300, y=0)
        nrm = bump(nt, math_node(nt, "SUBTRACT", 1.0, g), 0.4, 0.002)
    if flute:
        fl = wave(nt, coord(nt), scale=0.314 / flute, distortion=0, detail=0,
                  direction="X" if axis != "Z" else "X", x=-700, y=-700)
        nrm = bump(nt, fl.outputs["Fac"], 0.9, 0.012)
    p = principled(nt, c, rough_out)
    nt.v(p, "Coat Weight", 0.25)
    nt.v(p, "Coat Roughness", 0.2)
    if nrm is not None:
        nt.l(nrm, p.inputs["Normal"])


def limewash(m, base=(0.78, 0.72, 0.63), var=0.08):
    nt = NT(m)
    vec = coord(nt, scale=(1, 1, 1))
    n = noise(nt, vec, scale=1.4, detail=9, rough=0.65)
    lo = tuple(max(0, c * (1 - var)) for c in base)
    hi = tuple(min(1, c * (1 + var * 0.6)) for c in base)
    col = mix_rgb(nt, lo, hi, n.outputs["Fac"])
    p = principled(nt, col, 0.93)
    nt.l(bump(nt, n.outputs["Fac"], 0.05, 0.01), p.inputs["Normal"])


def terrazzo(m):
    nt = NT(m)
    vec = coord(nt, scale=(28, 28, 28))
    vo = nt.n("ShaderNodeTexVoronoi", x=-700)
    nt.l(vec, vo.inputs["Vector"])
    vo.inputs["Randomness"].default_value = 1.0
    chips = ramp(nt, vo.outputs["Distance"], [(0.0, (1, 1, 1)), (0.22, (1, 1, 1)), (0.24, (0, 0, 0)), (1.0, (0, 0, 0))])
    cc = ramp(nt, math_node(nt, "FRACT", nt_sep(nt, vo.outputs["Color"]), None, x=-450, y=-300),
              [(0.0, (0.55, 0.22, 0.12)), (0.33, (0.28, 0.35, 0.28)), (0.66, (0.15, 0.14, 0.13)), (1.0, (0.85, 0.8, 0.72))],
              x=-250, y=-300)
    col = mix_rgb(nt, (0.86, 0.84, 0.79), cc, chips)
    principled(nt, col, 0.25)


def nt_sep(nt, color):
    s = nt.n("ShaderNodeSeparateColor", x=-600, y=-300)
    nt.l(color, s.inputs[0])
    return s.outputs[0]


def fabric(m, base=(0.78, 0.74, 0.68), rough=0.85, sheen=0.6, boucle=0.0, scale=180):
    nt = NT(m)
    vec = coord(nt, scale=(scale, scale, scale))
    n = noise(nt, vec, scale=1.0, detail=4, rough=0.7)
    col = mix_rgb(nt, tuple(c * 0.85 for c in base), base, n.outputs["Fac"])
    p = principled(nt, col, rough)
    nt.v(p, "Sheen Weight", sheen)
    nt.v(p, "Sheen Roughness", 0.4)
    if boucle:
        vo = nt.n("ShaderNodeTexVoronoi", x=-700, y=-300)
        nt.l(coord(nt, scale=(90, 90, 90)), vo.inputs["Vector"])
        nt.l(bump(nt, vo.outputs["Distance"], boucle, 0.004), p.inputs["Normal"])


def leather(m, base=(0.36, 0.14, 0.05)):
    nt = NT(m)
    vec = coord(nt, scale=(60, 60, 60))
    vo = nt.n("ShaderNodeTexVoronoi", x=-700)
    nt.l(vec, vo.inputs["Vector"])
    p = principled(nt, base, 0.42)
    nt.v(p, "Coat Weight", 0.3)
    nt.l(bump(nt, vo.outputs["Distance"], 0.15, 0.002), p.inputs["Normal"])


def metal(m, base=(0.80, 0.60, 0.33), rough=0.25, aniso=0.5):
    nt = NT(m)
    p = principled(nt, base, rough, 1.0)
    nt.v(p, "Anisotropic", aniso)


def fluted_metal(m, base, rough, pitch):
    nt = NT(m)
    p = principled(nt, base, rough, 1.0)
    fl = wave(nt, coord(nt), scale=0.314 / pitch, distortion=0, detail=0, direction="X", x=-700, y=-700)
    nt.l(bump(nt, fl.outputs["Fac"], 0.9, 0.01), p.inputs["Normal"])


def glass(m, tint=(0.97, 0.99, 0.98)):
    nt = NT(m)
    g = nt.n("ShaderNodeBsdfGlass", x=100, y=100)
    g.inputs["Color"].default_value = (*tint, 1)
    g.inputs["Roughness"].default_value = 0.0
    g.inputs["IOR"].default_value = 1.5
    tr = nt.n("ShaderNodeBsdfTransparent", x=100, y=-100)
    lp = nt.n("ShaderNodeLightPath", x=-200, y=300)
    mx = nt.n("ShaderNodeMixShader", x=350)
    # camera rays see glass; light/shadow/diffuse rays pass straight through (no caustic noise)
    nt.l(lp.outputs["Is Camera Ray"], mx.inputs[0])
    nt.l(tr.outputs[0], mx.inputs[1])
    nt.l(g.outputs[0], mx.inputs[2])
    nt.l(mx.outputs[0], nt.out.inputs["Surface"])


def sheer(m):
    nt = NT(m)
    tl = nt.n("ShaderNodeBsdfTranslucent", x=100, y=100)
    tl.inputs["Color"].default_value = (0.95, 0.93, 0.88, 1)
    tr = nt.n("ShaderNodeBsdfTransparent", x=100, y=-100)
    mx = nt.n("ShaderNodeMixShader", x=350)
    mx.inputs[0].default_value = 0.45
    nt.l(tl.outputs[0], mx.inputs[1])
    nt.l(tr.outputs[0], mx.inputs[2])
    nt.l(mx.outputs[0], nt.out.inputs["Surface"])


def emit(m, kelvin=2700, strength=8.0):
    nt = NT(m)
    bb = nt.n("ShaderNodeBlackbody", x=-200)
    bb.inputs["Temperature"].default_value = kelvin
    e = nt.n("ShaderNodeEmission", x=200)
    nt.l(bb.outputs[0], e.inputs["Color"])
    e.inputs["Strength"].default_value = strength
    nt.l(e.outputs[0], nt.out.inputs["Surface"])


def art(m, palette=((0.55, 0.25, 0.12), (0.85, 0.75, 0.58), (0.12, 0.14, 0.16), (0.65, 0.45, 0.3)), seed=0.0):
    nt = NT(m)
    vec = coord(nt, kind="Generated", scale=(1.3, 1.0, 1.0), offset=(seed, seed * 0.7, 0))
    n = noise(nt, vec, scale=1.6, detail=2, rough=0.4, distortion=1.5)
    c = ramp(nt, n.outputs["Fac"], [(0.0, palette[0]), (0.42, palette[1]), (0.58, palette[2]), (1.0, palette[3])])
    r = nt.n("ShaderNodeValToRGB")
    principled(nt, c, 0.8)


def leaf(m, base=(0.06, 0.16, 0.05)):
    nt = NT(m)
    p = nt.n("ShaderNodeBsdfPrincipled", x=100, y=100)
    p.inputs["Base Color"].default_value = (*base, 1)
    p.inputs["Roughness"].default_value = 0.45
    tl = nt.n("ShaderNodeBsdfTranslucent", x=100, y=-150)
    tl.inputs["Color"].default_value = (base[0] * 2, base[1] * 2.5, base[2] * 1.5, 1)
    mx = nt.n("ShaderNodeMixShader", x=350)
    mx.inputs[0].default_value = 0.3
    nt.l(p.outputs[0], mx.inputs[1])
    nt.l(tl.outputs[0], mx.inputs[2])
    nt.l(mx.outputs[0], nt.out.inputs["Surface"])


def grass(m):
    nt = NT(m)
    vec = coord(nt, scale=(3, 3, 3))
    n = noise(nt, vec, scale=2, detail=10, rough=0.7)
    col = mix_rgb(nt, (0.07, 0.08, 0.025), (0.14, 0.14, 0.05), n.outputs["Fac"])
    principled(nt, col, 0.95)


def foliage(m):
    nt = NT(m)
    vec = coord(nt, scale=(6, 6, 6))
    vo = nt.n("ShaderNodeTexVoronoi", x=-700)
    nt.l(vec, vo.inputs["Vector"])
    n = noise(nt, coord(nt, scale=(0.6, 0.6, 0.6)), scale=1.5, detail=3, x=-700, y=300)
    col = mix_rgb(nt, (0.06, 0.07, 0.02), (0.15, 0.15, 0.05), n.outputs["Fac"])
    col = mix_rgb(nt, col, (0.02, 0.03, 0.015), vo.outputs["Distance"], blend="MULTIPLY")
    p = principled(nt, col, 0.7)
    nt.l(bump(nt, vo.outputs["Distance"], 0.8, 0.05), p.inputs["Normal"])


FACTORIES = {
    "clay": clay,
    # stones
    "calacatta_viola": lambda m: marble(m, (0.90, 0.885, 0.86), (0.22, 0.05, 0.07), (0.55, 0.42, 0.42),
                                        scale=0.38, warp=0.65, vein_w=0.022, slab=1.2),
    "calacatta_viola_wall": lambda m: marble(m, (0.90, 0.885, 0.86), (0.22, 0.05, 0.07), (0.55, 0.42, 0.42),
                                             scale=0.42, warp=0.7, vein_w=0.03),
    "verde_alpi": lambda m: marble(m, (0.03, 0.10, 0.06), (0.50, 0.62, 0.52), (0.20, 0.32, 0.22),
                                   scale=1.2, warp=1.1, vein_w=0.03, rough=0.07),
    "verde_alpi_floor": lambda m: marble(m, (0.03, 0.10, 0.06), (0.50, 0.62, 0.52), (0.20, 0.32, 0.22),
                                         scale=1.2, warp=1.1, vein_w=0.03, slab=0.6, grout_col=(0.1, 0.12, 0.1)),
    "nero_marquina": lambda m: marble(m, (0.018, 0.018, 0.02), (0.75, 0.74, 0.72), (0.35, 0.35, 0.35),
                                      scale=0.9, warp=0.8, vein_w=0.02, rough=0.07),
    "nero_marquina_floor": lambda m: marble(m, (0.018, 0.018, 0.02), (0.75, 0.74, 0.72), (0.35, 0.35, 0.35),
                                            scale=0.9, warp=0.8, vein_w=0.02, slab=0.6, grout_col=(0.08, 0.08, 0.08)),
    "taj_mahal": lambda m: marble(m, (0.84, 0.78, 0.68), (0.62, 0.50, 0.34), (0.72, 0.62, 0.48),
                                  scale=0.35, warp=1.2, vein_w=0.08, rough=0.12),
    "bianco_carrara": lambda m: marble(m, (0.90, 0.90, 0.89), (0.45, 0.47, 0.50), None,
                                       scale=1.0, warp=0.9, vein_w=0.03),
    "honey_onyx": lambda m: onyx(m, glow=1.1),
    "terrazzo": terrazzo,
    # woods
    "smoked_oak": lambda m: wood(m, (0.22, 0.14, 0.08), (0.08, 0.05, 0.03), planks=True, plank_w=0.24, plank_l=2.2),
    "walnut": lambda m: wood(m, (0.26, 0.14, 0.08), (0.10, 0.05, 0.03), planks=False, rough=0.32),
    "walnut_panel": lambda m: wood(m, (0.26, 0.14, 0.08), (0.10, 0.05, 0.03), planks=False, flute=0.03, axis="Z"),
    "macassar_flute": lambda m: wood(m, (0.20, 0.10, 0.05), (0.03, 0.02, 0.015), planks=False, stripe=True,
                                     flute=0.04, axis="Z", rough=0.3),
    "macassar": lambda m: wood(m, (0.20, 0.10, 0.05), (0.03, 0.02, 0.015), planks=False, stripe=True, axis="Z"),
    "smoked_oak_flute": lambda m: wood(m, (0.17, 0.11, 0.07), (0.06, 0.04, 0.03), planks=False, flute=0.025, axis="Z"),
    "teak": lambda m: wood(m, (0.36, 0.21, 0.11), (0.18, 0.10, 0.05), planks=True, plank_w=0.14, plank_l=3.0, rough=0.6),
    # plasters
    "limewash_warm": lambda m: limewash(m, (0.76, 0.73, 0.68)),
    "limewash_sand": lambda m: limewash(m, (0.72, 0.67, 0.60)),
    "limewash_sage": lambda m: limewash(m, (0.60, 0.63, 0.57)),
    "plaster_white": lambda m: flat(m, (0.84, 0.83, 0.80), 0.9),
    "ceiling": lambda m: flat(m, (0.86, 0.86, 0.85), 0.92),
    "exterior_render": lambda m: limewash(m, (0.82, 0.80, 0.76), 0.05),
    # metals
    "brass": lambda m: metal(m, (0.80, 0.60, 0.33), 0.28, 0.5),
    "brass_flute": lambda m: fluted_metal(m, (0.80, 0.60, 0.33), 0.25, 0.02),
    "gold": lambda m: metal(m, (0.90, 0.72, 0.42), 0.16, 0.3),
    "bronze": lambda m: metal(m, (0.12, 0.08, 0.05), 0.35, 0.0),
    "black_metal": lambda m: flat(m, (0.02, 0.02, 0.02), 0.4, 0.8),
    "chrome": lambda m: metal(m, (0.9, 0.9, 0.9), 0.05, 0.0),
    "mirror": lambda m: flat(m, (0.95, 0.95, 0.95), 0.01, 1.0),
    # soft goods
    "boucle_oyster": lambda m: fabric(m, (0.78, 0.74, 0.67), 0.9, 0.4, boucle=0.6),
    "velvet_rust": lambda m: fabric(m, (0.42, 0.13, 0.06), 0.7, 1.0),
    "velvet_burgundy": lambda m: fabric(m, (0.30, 0.05, 0.07), 0.7, 1.0),
    "velvet_emerald": lambda m: fabric(m, (0.02, 0.13, 0.08), 0.7, 1.0),
    "velvet_rose": lambda m: fabric(m, (0.55, 0.33, 0.30), 0.7, 1.0),
    "velvet_sage": lambda m: fabric(m, (0.33, 0.38, 0.30), 0.7, 1.0),
    "linen_ivory": lambda m: fabric(m, (0.86, 0.83, 0.77), 0.95, 0.3),
    "linen_taupe": lambda m: fabric(m, (0.52, 0.45, 0.38), 0.95, 0.3),
    "wool_rug": lambda m: fabric(m, (0.62, 0.56, 0.48), 1.0, 0.3, boucle=0.3, scale=120),
    "wool_rug_dark": lambda m: fabric(m, (0.24, 0.21, 0.19), 1.0, 0.3, boucle=0.3, scale=120),
    "leather_cognac": leather,
    "sheer": sheer,
    # ceramics, glass
    "ceramic_white": lambda m: flat(m, (0.92, 0.92, 0.91), 0.04, coat=0.5),
    "glass": glass,
    "bronze_glass": lambda m: glass(m, (0.55, 0.45, 0.35)),
    "lacquer_sage": lambda m: flat(m, (0.30, 0.36, 0.30), 0.25, coat=0.6),
    "lacquer_black": lambda m: flat(m, (0.015, 0.015, 0.015), 0.2, coat=0.8),
    "appliance_steel": lambda m: metal(m, (0.55, 0.55, 0.55), 0.3, 0.6),
    "terracotta": lambda m: flat(m, (0.45, 0.20, 0.11), 0.85),
    "stone_pot": lambda m: flat(m, (0.12, 0.11, 0.10), 0.8),
    "bark": lambda m: flat(m, (0.12, 0.09, 0.07), 0.9),
    "leaf": leaf,
    "olive_leaf": lambda m: leaf(m, (0.12, 0.16, 0.08)),
    "grass": grass,
    "tree_leaf": lambda m: foliage(m),
    "soil": lambda m: flat(m, (0.06, 0.04, 0.03), 1.0),
    "screen": lambda m: flat(m, (0.005, 0.005, 0.006), 0.05, coat=1.0),
    "art": art,
    "emit": emit,
}
