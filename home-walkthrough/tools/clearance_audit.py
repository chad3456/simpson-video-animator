"""Clearance audit (no Blender needed): reads audit/registry.json written by build.py.

1. Sweeps every door / drawer through its full opening arc in 5 degree steps and
   reports anything it hits (walls, furniture) or overlaps (other moving parts).
2. Measures every circulation path in layout.WALKWAYS as the widest corridor that
   connects its two ends, and flags anything under layout.WALKWAY_MIN (0.80 m).
3. Counts colour temperatures per room (max 3).

    python3 tools/clearance_audit.py      -> audit/clearance.md, audit/clearance.png
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from shapely.geometry import LineString, Point, Polygon, box as sbox
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import layout as L  # noqa: E402

REG = json.load(open(os.path.join(HERE, "audit", "registry.json")))
WALLS = L.design_walls()
OPENINGS = L.design_openings()
WALL = {w["id"]: w for w in WALLS}
DOOR_OPEN_DEG = {"D2": 90, "D3": 92, "D4": 90, "D5": 92, "D6": 88, "D7": 80}


def is_h(w):
    return abs(w["start"][1] - w["end"][1]) < 1e-6


def wall_polys():
    out = []
    for w in WALLS:
        (x0, y0), (x1, y1) = w["start"], w["end"]
        free = w.get("free", ())
        t = w["t"]
        e0 = 0 if "start" in free else t / 2
        e1 = 0 if "end" in free else t / 2
        a0, a1 = (x0, x1) if is_h(w) else (y0, y1)
        (lo, elo), (hi, ehi) = sorted([(a0, e0), (a1, e1)])
        lo, hi = lo - elo, hi + ehi
        c = y0 if is_h(w) else x0
        segs = []
        cur = lo
        for o in sorted([o for o in OPENINGS if o["wall"] == w["id"]], key=lambda o: o["a"]):
            if o["type"] == "window":
                continue  # windows don't open the floor plan
            segs.append((cur, o["a"]))
            cur = o["b"]
        segs.append((cur, hi))
        for a, b in segs:
            if b - a < 1e-3:
                continue
            out.append((w["id"], sbox(a, c - t / 2, b, c + t / 2) if is_h(w) else sbox(c - t / 2, a, c + t / 2, b)))
    return out


WPOLY = wall_polys()
ITEMS = [it for it in REG["items"] if it["footprint"]]
FURN = [(it["name"], Polygon(it["footprint"])) for it in ITEMS]


def leaf_at(op, deg):
    hx, hy = op["hinge"]
    a = math.radians(op["base"] + op["sign"] * deg)
    # leaf starts 3 cm off the hinge so the jamb it hangs on doesn't count
    p0 = (hx + 0.03 * math.cos(a), hy + 0.03 * math.sin(a))
    p1 = (hx + op["width"] * math.cos(a), hy + op["width"] * math.sin(a))
    return LineString([p0, p1]).buffer(0.012)


def swept(op):
    if op["kind"] == "drawer":
        return Polygon(op["poly"])
    hx, hy = op["hinge"]
    pts = [(hx, hy)]
    for k in range(0, int(op["max_deg"]) + 1, 5):
        a = math.radians(op["base"] + op["sign"] * k)
        pts.append((hx + op["width"] * math.cos(a), hy + op["width"] * math.sin(a)))
    return Polygon(pts)


def door_audit():
    hits, overlaps = [], []
    movers = []
    for it in REG["items"]:
        for i, op in enumerate(it["operable"]):
            movers.append((it, i, op))
    for it, i, op in movers:
        own = it["name"]
        label = f"{own} #{i + 1} ({op['kind']})"
        if op["kind"] == "door":
            found = {}
            for deg in range(5, int(op["max_deg"]) + 1, 5):
                leaf = leaf_at(op, deg)
                for nm, poly in FURN:
                    if nm == own:
                        continue
                    if leaf.intersects(poly) and leaf.intersection(poly).area > 1e-4:
                        found.setdefault(nm, deg)
                for wid, poly in WPOLY:
                    if leaf.intersection(poly).area > 2e-4:
                        found.setdefault(f"wall {wid}", deg)
            for nm, deg in found.items():
                hits.append((label, nm, f"hits at {deg} deg of {int(op['max_deg'])}"))
        else:
            poly = Polygon(op["poly"]).buffer(-0.005)
            for nm, fp in FURN:
                if nm != own and poly.intersects(fp) and poly.intersection(fp).area > 1e-4:
                    hits.append((label, nm, "pull-out blocked"))
            for wid, wp in WPOLY:
                if poly.intersection(wp).area > 1e-4:
                    hits.append((label, f"wall {wid}", "pull-out blocked"))
    # moving part vs moving part of a different piece
    sw = [(it["name"], i, op, swept(op)) for it, i, op in movers]
    for a in range(len(sw)):
        for b in range(a + 1, len(sw)):
            na, ia, oa, pa = sw[a]
            nb, ib, ob, pb = sw[b]
            if na == nb:
                continue
            ov = pa.intersection(pb).area
            if ov > 0.01:
                overlaps.append((f"{na} #{ia + 1}", f"{nb} #{ib + 1}", f"{ov:.2f} m2"))
    return hits, overlaps, sw


# ------------------------------------------------------------------ walkways
RES = 0.02
X0, Y0, X1, Y1 = -0.2, -0.2, 12.8, 9.6


def grid_free():
    nx, ny = int((X1 - X0) / RES), int((Y1 - Y0) / RES)
    free_geom = unary_union([sbox(*r) for r in L.INTERIOR.values()] +
                            [p for p in door_gaps()])
    blocked = unary_union([p for _, p in FURN if True] + open_leaves())
    img = Image.new("L", (nx, ny), 0)
    d = ImageDraw.Draw(img)

    def draw(geom, val):
        geoms = getattr(geom, "geoms", [geom])
        for g in geoms:
            if g.is_empty:
                continue
            pts = [((x - X0) / RES, (Y1 - y) / RES) for x, y in g.exterior.coords]
            d.polygon(pts, fill=val)
    draw(free_geom, 255)
    draw(blocked, 0)
    return np.asarray(img) > 0


def door_gaps():
    out = []
    for o in OPENINGS:
        if o["type"] == "window":
            continue
        w = WALL[o["wall"]]
        c, t = (w["start"][1] if is_h(w) else w["start"][0]), w["t"]
        a, b = o["a"] + 0.02, o["b"] - 0.02  # jamb linings
        out.append(sbox(a, c - t / 2 - 0.01, b, c + t / 2 + 0.01) if is_h(w) else sbox(c - t / 2 - 0.01, a, c + t / 2 + 0.01, b))
    return out


def open_leaves():
    """Building doors in their walkthrough position are obstacles too."""
    out = []
    for it in REG["items"]:
        if it["kind"] != "door":
            continue
        op = it["operable"][0]
        out.append(leaf_at(dict(op, width=op["width"]), op["max_deg"]).buffer(0.01))
    return out


def to_px(x, y):
    return int(round((x - X0) / RES)), int(round((Y1 - y) / RES))


def widest_path(free, dist, a, b, arrive=0.40):
    """Maximin path: the route whose narrowest point is as wide as possible.
    Returns (clear width, (path cells, pinch point))."""
    import heapq
    ax, ay = to_px(*a)
    bx, by = to_px(*b)
    if not (free[ay, ax] and free[by, bx]):
        return 0.0, None
    dist = dist.copy()
    yy, xx = np.ogrid[:dist.shape[0], :dist.shape[1]]
    for px, py in ((ax, ay), (bx, by)):
        # arrival zones: the 0.40 m around each end is where you stop, not a corridor
        disc = ((xx - px) ** 2 + (yy - py) ** 2) <= (arrive / RES) ** 2
        dist[disc & free] = 5.0
    H, W = dist.shape
    best = np.full(dist.shape, -1.0)
    prev = -np.ones(dist.shape, dtype=np.int64)
    best[ay, ax] = dist[ay, ax]
    pq = [(-best[ay, ax], ay, ax)]
    nb = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1))
    while pq:
        negv, y, x = heapq.heappop(pq)
        v = -negv
        if v < best[y, x]:
            continue
        if (y, x) == (by, bx):
            break
        for dy, dx in nb:
            ny_, nx_ = y + dy, x + dx
            if 0 <= ny_ < H and 0 <= nx_ < W and dist[ny_, nx_] > 0:
                nv = min(v, dist[ny_, nx_])
                if nv > best[ny_, nx_]:
                    best[ny_, nx_] = nv
                    prev[ny_, nx_] = y * W + x
                    heapq.heappush(pq, (-nv, ny_, nx_))
    if best[by, bx] <= 0:
        return 0.0, None
    path = []
    cur = by * W + bx
    while cur >= 0:
        y, x = divmod(cur, W)
        path.append((y, x))
        cur = prev[y, x]
    k = min(path, key=lambda p: dist[p])
    # +1 cell: the distance transform measures to cell centres
    return 2 * best[by, bx] + RES, (path, (X0 + k[1] * RES, Y1 - k[0] * RES))


def main():
    hits, overlaps, sw = door_audit()
    free = grid_free()
    dist = nd.distance_transform_edt(free) * RES
    walk = []
    for name, a, b, mn in L.WALKWAYS:
        width, info = widest_path(free, dist, a, b)
        walk.append((name, a, b, min(width, 5.0), info, mn))

    # colour temperatures
    temps = {}
    for lt in REG["lights"]:
        temps.setdefault(lt["room"], set()).add(int(lt["kelvin"]))
    for room, ks in L.EMISSIVE_K.items():
        temps.setdefault(room, set()).update(ks)

    # ------------------------------------------------------------ report
    md = ["# Clearance audit", "",
          f"Doors and drawers swept in 5 degree steps; walkways measured as the widest corridor between "
          f"their two ends (grid {int(RES * 100)} cm). Minimum walkway: {L.WALKWAY_MIN:.2f} m.", "",
          "## Moving parts that hit something", ""]
    md += [f"- **{a}** -> {b}: {c}" for a, b, c in hits] or ["- none"]
    md += ["", "## Moving parts of different pieces whose swing areas overlap (can't both be open)", ""]
    md += [f"- {a} / {b}: {c}" for a, b, c in overlaps] or ["- none"]
    md += ["", "## Walkways", "", "| Path | Narrowest point | Verdict | Pinch point |", "|---|---|---|---|"]
    for name, a, b, width, info, mn in walk:
        bott = info[1] if info else None
        verdict = f"OK (>= {mn:.2f})" if width >= mn else f"**TOO NARROW** (< {mn:.2f})"
        pp = f"({bott[0]:.2f}, {bott[1]:.2f})" if bott and width < mn else ""
        md.append(f"| {name} | {width:.2f} m | {verdict} | {pp} |")
    md += ["", "## Colour temperatures per room (max 3)", ""]
    for room, ks in sorted(temps.items()):
        md.append(f"- {room}: {', '.join(f'{k}K' for k in sorted(ks))} {'OK' if len(ks) <= 3 else '**OVER**'}")
    if L.AUDIT_FIXES:
        md += ["", "## Fixes made by the audit loop", ""] + [f"{i}. {t}" for i, t in enumerate(L.AUDIT_FIXES, 1)]
    open(os.path.join(HERE, "audit", "clearance.md"), "w").write("\n".join(md) + "\n")
    print("\n".join(md))

    # ------------------------------------------------------------ picture
    S = 80
    W, H = int((X1 - X0) * S), int((Y1 - Y0) * S)
    im = Image.new("RGB", (W, H + 40), "white")
    d = ImageDraw.Draw(im, "RGBA")
    P = lambda x, y: ((x - X0) * S, (Y1 - y) * S)

    def poly(g, fill, outline=None):
        for gg in getattr(g, "geoms", [g]):
            if not gg.is_empty and hasattr(gg, "exterior"):
                d.polygon([P(*c) for c in gg.exterior.coords], fill=fill, outline=outline)
    # clearance heat: free space shaded by local width
    heat = np.zeros((H, W, 4), np.uint8)
    yy, xx = np.mgrid[0:H, 0:W]
    gx = ((xx / S) / RES).astype(int).clip(0, free.shape[1] - 1)
    gy = ((yy / S) / RES).astype(int).clip(0, free.shape[0] - 1)
    w2 = dist[gy, gx] * 2
    fm = free[gy, gx]
    heat[fm & (w2 < L.WALKWAY_MIN)] = (255, 120, 120, 90)
    heat[fm & (w2 >= L.WALKWAY_MIN)] = (150, 220, 160, 70)
    im.paste(Image.fromarray(heat[..., :3]), (0, 0), Image.fromarray(heat[..., 3]))
    d = ImageDraw.Draw(im, "RGBA")
    for _, p in WPOLY:
        poly(p, (40, 40, 50, 255))
    for nm, p in FURN:
        poly(p, (120, 120, 130, 160), (60, 60, 70, 255))
    for nm, i, op, s in sw:
        poly(s, (60, 120, 255, 40), (60, 120, 255, 160))
    for a, b, c in hits:
        pass
    for name, a, b, width, info, mn in walk:
        col = (0, 150, 60, 255) if width >= mn else (220, 0, 0, 255)
        if info and info[0]:
            pts = [(X0 + x * RES, Y1 - y * RES) for y, x in info[0][::6]]
            if len(pts) > 1:
                d.line([P(*p) for p in pts], fill=col, width=3)
        if info and info[1] and width < mn:
            bx, by = P(*info[1])
            d.ellipse([bx - 12, by - 12, bx + 12, by + 12], outline=(220, 0, 0, 255), width=4)
            d.text((bx + 14, by - 8), f"{width:.2f} m", fill=(220, 0, 0, 255))
    d.text((10, H + 12), "green line = walkway >= 0.80 m, red = too narrow (circle = pinch point); blue = door/drawer swing; "
           "pink floor = locally under 0.80 m", fill="black")
    im.save(os.path.join(HERE, "audit", "clearance.png"))


main()
