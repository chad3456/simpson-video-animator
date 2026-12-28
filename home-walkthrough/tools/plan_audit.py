"""
plan_audit.py - redraw the floor plan from layout.py over the original image
and flag every place where the table and the drawing disagree.

    python3 tools/plan_audit.py            (run from home-walkthrough/)

Writes:
    audit/overlay.png          original plan + semi-transparent redraw, mismatches red
    audit/measurements.md      wall and opening table (meters, origin bottom-left)
    audit/measurements.csv     same data, one row per wall / opening
    audit/mismatches.md        per-element pixel check

No Blender, no geometry: this only checks the numbers.
"""
import csv
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import layout as L  # noqa: E402

UP = 2  # overlay drawn at 2x the source resolution
OUT = os.path.join(HERE, "audit")
os.makedirs(OUT, exist_ok=True)

ox, oy = L.CALIBRATION["px_origin"]
sx, sy = L.CALIBRATION["px_per_m"]


def to_px(x, y, up=1):
    return ((ox + x * sx) * up, (oy - y * sy) * up)


def is_h(w):
    return abs(w["start"][1] - w["end"][1]) < 1e-6


def wall_rect(w):
    """Axis-aligned rectangle in meters (x0, y0, x1, y1) incl. end extensions."""
    (x0, y0), (x1, y1) = w["start"], w["end"]
    t = w["t"]
    free = w.get("free", ())
    e0 = 0 if "start" in free else t / 2
    e1 = 0 if "end" in free else t / 2
    if is_h(w):
        lo, hi = sorted([(x0, e0), (x1, e1)])
        return (lo[0] - lo[1], y0 - t / 2, hi[0] + hi[1], y0 + t / 2)
    lo, hi = sorted([(y0, e0), (y1, e1)])
    return (x0 - t / 2, lo[0] - lo[1], x0 + t / 2, hi[0] + hi[1])


def opening_rect(o):
    w = WALL[o["wall"]]
    x0, y0, x1, y1 = wall_rect(w)
    if is_h(w):
        return (o["a"], y0, o["b"], y1)
    return (x0, o["a"], x1, o["b"])


def px_box(r, up=1):
    x0, y0, x1, y1 = r
    a = to_px(x0, y1, up)
    b = to_px(x1, y0, up)
    return (a[0], a[1], b[0], b[1])


WALL = {w["id"]: w for w in L.WALLS}

# ---------------------------------------------------------------- masks
src = Image.open(os.path.join(HERE, L.CALIBRATION["image"])).convert("RGB")
W, Hh = src.size
grey = np.asarray(src.convert("L"))
orig_wall = nd.binary_opening(grey < 90, structure=np.ones((4, 4)))

table_mask_img = Image.new("L", (W, Hh), 0)
d = ImageDraw.Draw(table_mask_img)
for w in L.WALLS:
    bx = px_box(wall_rect(w))
    d.rectangle([bx[0], bx[1], bx[2] - 1, bx[3] - 1], fill=255)
for o in L.OPENINGS:
    bx = px_box(opening_rect(o))
    d.rectangle([bx[0], bx[1], bx[2] - 1, bx[3] - 1], fill=0)
table_wall = np.asarray(table_mask_img) > 0

# pixels the table calls wall but the drawing doesn't, and vice versa.
# 1 px edge slivers are anti-aliasing / rounding, not real disagreement.
extra = nd.binary_opening(table_wall & ~orig_wall, structure=np.ones((2, 2)))
missing = nd.binary_opening(orig_wall & ~table_wall, structure=np.ones((2, 2)))


# Things the pixels can't settle: drawn inconsistencies and gaps in the drawing.
# (x, y) in meters is where the numbered red marker goes.
ISSUES = [
    ((6.2, 9.263), "W01 north wall reads 0.27 m thick; the other exterior walls read 0.21-0.25 m. "
                   "Likely a drawing quirk - confirm your real exterior wall thickness."),
    ((11.4, 0.116), "Laundry walls W05/W06 read 0.23-0.25 m vs 0.21 m on the main south/east walls."),
    ((2.0, 5.482), "Partitions read 0.10 m (I05, I06), 0.12 m (most) and 0.14 m (I03, I09). "
                   "Probably all one partition type - confirm (e.g. 0.115 m)."),
    ((3.9, 8.78), "Bath doors D2/D4 are only ~0.70 m clear vs 0.89 m for the bedroom doors."),
    ((10.45, 2.591), "Corner of sliding door D1 / laundry: the only red spot over 4 cm (8 cm). The slider runs "
                    "right up to the laundry wall and D6 leaves only ~0.06 m of wall on its west side, so "
                    "three walls meet with almost no jamb. Confirm on site."),
    ((8.0, 0.15), "Porch is drawn with thin lines only: deck, step band and an inner line at "
                  "x=8.36 / y=0.62 are guesses. Is that a step, a railing or a planter edge?"),
    ((9.35, 2.543), "Only two doors to the outside: the sliding door D1 to the porch and D7 into the "
                    "laundry. Is there another front door?"),
    ((6.0, 4.2), "No heights on the plan: ceiling 2.70, door head 2.10, sills 0.90 / 1.05 / 1.40 m "
                 "are assumptions."),
]


def clusters():
    """Each red blob, with where it is and how deep the disagreement goes."""
    lab, n = nd.label(extra | missing)
    out = []
    for i, sl in enumerate(nd.find_objects(lab), 1):
        ys, xs = sl
        h, w_ = ys.stop - ys.start, xs.stop - xs.start
        blob = lab[sl] == i
        # true thickness of the blob (an L-shaped sliver has a big bbox but is thin)
        depth_px = 2 * nd.distance_transform_edt(np.pad(blob, 1))[1:-1, 1:-1].max()
        cx = ((xs.start + xs.stop) / 2 - ox) / sx
        cy = (oy - (ys.start + ys.stop) / 2) / sy
        kind = "table wider than drawing" if extra[sl][lab[sl] == i].any() else "drawing wider than table"
        out.append(dict(x=cx, y=cy, len_cm=max(h, w_) / sx * 100, depth_cm=depth_px / sx * 100,
                        px=int((lab[sl] == i).sum()), kind=kind))
    return sorted(out, key=lambda c: -c["px"])


def element_report():
    rows = []
    for w in L.WALLS:
        bx = [int(round(v)) for v in px_box(wall_rect(w))]
        sl = (slice(max(bx[1] - 2, 0), bx[3] + 2), slice(max(bx[0] - 2, 0), bx[2] + 2))
        deep = int(nd.binary_opening((extra | missing)[sl], structure=np.ones((3, 3))).sum())
        rows.append((w["id"], w["name"], int(extra[sl].sum()), int(missing[sl].sum()), deep))
    for o in L.OPENINGS:
        bx = [int(round(v)) for v in px_box(opening_rect(o))]
        sl = (slice(bx[1], bx[3]), slice(bx[0], bx[2]))
        # an opening should be free of solid wall fill in the drawing
        rows.append((o["id"], f'{o["type"]} - {o["room"]}', 0, int(orig_wall[sl].sum()), int(orig_wall[sl].sum())))
    return rows


# ---------------------------------------------------------------- overlay
big = src.resize((W * UP, Hh * UP), Image.LANCZOS).convert("RGBA")
lay = Image.new("RGBA", big.size, (0, 0, 0, 0))
dl = ImageDraw.Draw(lay)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
except OSError:
    font = small = ImageFont.load_default()

BLUE = (30, 110, 255, 120)
WIN = (0, 190, 210, 150)
DOOR = (255, 150, 0, 170)
OPEN = (140, 70, 220, 150)

for w in L.WALLS:
    dl.rectangle(px_box(wall_rect(w), UP), fill=BLUE, outline=(20, 70, 200, 220))

for o in L.OPENINGS:
    bx = px_box(opening_rect(o), UP)
    col = {"window": WIN, "door": DOOR, "sliding_door": DOOR, "opening": OPEN}[o["type"]]
    dl.rectangle(bx, fill=(255, 255, 255, 200), outline=col[:3] + (255,), width=2)
    dl.rectangle(bx, fill=col)
    if o["type"] == "door":
        wall = WALL[o["wall"]]
        width = o["b"] - o["a"]
        if is_h(wall):
            hx = o["a"] if o["hinge"] == "W" else o["b"]
            hy = wall["start"][1]
            sgn = 1 if o["swing"] == "N" else -1
            leaf_end = (hx, hy + sgn * width)
            other = (o["b"] if o["hinge"] == "W" else o["a"], hy)
        else:
            hy = o["a"] if o["hinge"] == "S" else o["b"]
            hx = wall["start"][0]
            sgn = 1 if o["swing"] == "E" else -1
            leaf_end = (hx + sgn * width, hy)
            other = (hx, o["b"] if o["hinge"] == "S" else o["a"])
        H0 = to_px(hx, hy, UP)
        dl.line([H0, to_px(*leaf_end, UP)], fill=(230, 110, 0, 255), width=3)
        r = width * sx * UP
        a1 = math.degrees(math.atan2(to_px(*leaf_end, UP)[1] - H0[1], to_px(*leaf_end, UP)[0] - H0[0]))
        a2 = math.degrees(math.atan2(to_px(*other, UP)[1] - H0[1], to_px(*other, UP)[0] - H0[0]))
        lo, hi = sorted([a1, a2])
        if hi - lo > 180:
            lo, hi = hi, lo + 360
        dl.arc([H0[0] - r, H0[1] - r, H0[0] + r, H0[1] + r], lo, hi, fill=(230, 110, 0, 255), width=2)

# porch outline (thin, low confidence)
for k in ("deck", "step_band_west", "step_band_south"):
    p = L.PORCH[k]
    dl.rectangle(px_box((p["x0"], p["y0"], p["x1"], p["y1"]), UP), outline=(0, 160, 90, 230), width=2)

# mismatches in red, dilated so they read at a glance
red = nd.binary_dilation(extra | missing, iterations=1)
red_big = np.kron(red, np.ones((UP, UP), dtype=bool))
rgba = np.zeros(big.size[::-1] + (4,), dtype=np.uint8)
rgba[red_big] = (235, 20, 20, 235)
lay = Image.alpha_composite(lay, Image.fromarray(rgba, "RGBA"))
dl = ImageDraw.Draw(lay)

# labels
for w in L.WALLS:
    (x0, y0), (x1, y1) = w["start"], w["end"]
    if w.get("free"):
        cx, cy = (x0 + x1) / 2, max(y0, y1) + 0.18
    else:
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    px, py = to_px(cx, cy, UP)
    if is_h(w):
        py += 14 if w["kind"] == "interior" else (-22 if y0 > 5 else 8)
    else:
        px += 8 if x0 < 6 else -38
    dl.rectangle([px - 2, py - 1, px + 34, py + 16], fill=(20, 70, 200, 230))
    dl.text((px, py), w["id"], fill="white", font=font)
for o in L.OPENINGS:
    x0, y0, x1, y1 = opening_rect(o)
    px, py = to_px((x0 + x1) / 2, (y0 + y1) / 2, UP)
    dl.text((px - 9, py - 7), o["id"], fill=(0, 0, 0, 255), font=small, stroke_width=2, stroke_fill="white")

# origin marker
O = to_px(0, 0, UP)
dl.line([O, (O[0] + 70, O[1])], fill=(200, 0, 120, 255), width=3)
dl.line([O, (O[0], O[1] - 70)], fill=(200, 0, 120, 255), width=3)
dl.text((O[0] + 6, O[1] - 22), "(0,0)  +x", fill=(200, 0, 120, 255), font=font)
dl.text((O[0] + 6, O[1] - 88), "+y", fill=(200, 0, 120, 255), font=font)

for k, ((ix, iy), _) in enumerate(ISSUES, 1):
    px, py = to_px(ix, iy, UP)
    dl.ellipse([px - 13, py - 13, px + 13, py + 13], fill=(220, 0, 0, 255), outline="white", width=2)
    dl.text((px, py), str(k), fill="white", font=font, anchor="mm")

out = Image.alpha_composite(big, lay)

# legend strip
legend_h = 70
canvas = Image.new("RGBA", (out.width, out.height + legend_h), "white")
canvas.paste(out, (0, 0))
dg = ImageDraw.Draw(canvas)
items = [(BLUE, "wall (from table)"), (WIN, "window"), (DOOR, "door + swing"), (OPEN, "cased opening"),
         ((0, 160, 90, 230), "porch (thin lines, low conf.)"), ((235, 20, 20, 235), "MISMATCH table vs drawing")]
x = 20
for col, txt in items:
    y = out.height + 22
    dg.rectangle([x, y, x + 26, y + 20], fill=col)
    dg.text((x + 34, y + 2), txt, fill="black", font=font)
    x += 46 + int(dg.textlength(txt, font=font)) + 18
dg.text((20, out.height + 50), "All coordinates in meters, origin = bottom-left of the 41'0\" x 30'10\" bounding box. "
        "Only the two overall dimensions are labelled; everything else is scaled (estimated, +/-2 cm).",
        fill=(60, 60, 60), font=small)
# side panel: numbered issues + red blob summary
import textwrap
panel_w = 560
full = Image.new("RGB", (canvas.width + panel_w, canvas.height), "white")
full.paste(canvas.convert("RGB"), (0, 0))
dp = ImageDraw.Draw(full)
x0 = canvas.width + 20
y = 24
dp.text((x0, y), "Confirm before modelling", fill=(200, 0, 0), font=font)
y += 30
for k, (_, txt) in enumerate(ISSUES, 1):
    dp.ellipse([x0, y, x0 + 22, y + 22], fill=(220, 0, 0))
    dp.text((x0 + 11, y + 11), str(k), fill="white", font=small, anchor="mm")
    for line in textwrap.wrap(txt, 72):
        dp.text((x0 + 32, y + 3), line, fill="black", font=small)
        y += 17
    y += 12
cl = clusters()
y += 10
dp.text((x0, y), "Red pixel mismatches (table vs drawing)", fill=(200, 0, 0), font=font)
y += 26
worst = max((c["depth_cm"] for c in cl), default=0)
summary = (f"{len(cl)} spots, deepest {worst:.1f} cm. Anything up to ~4 cm is the pixel limit of an "
           f"800x600 image (1 px = 1.94 cm), not a real disagreement.")
for line in textwrap.wrap(summary, 72):
    dp.text((x0, y), line, fill="black", font=small)
    y += 17
y += 6
for c in cl[:14]:
    dp.text((x0, y), f"({c['x']:.2f}, {c['y']:.2f})  {c['len_cm']:.0f} cm long, {c['depth_cm']:.1f} cm deep - {c['kind']}",
            fill=(90, 0, 0), font=small)
    y += 17
full.save(os.path.join(OUT, "overlay.png"))

# ---------------------------------------------------------------- tables
def fmt(v):
    return f"{v:.3f}"


def wall_len(w):
    return math.dist(w["start"], w["end"])


with open(os.path.join(OUT, "measurements.csv"), "w", newline="") as f:
    cw = csv.writer(f)
    cw.writerow(["kind", "id", "name_or_room", "wall", "x0", "y0", "x1", "y1", "thickness_m", "length_or_width_m",
                 "sill_m", "head_m", "hinge", "swing", "source"])
    for w in L.WALLS:
        cw.writerow(["wall", w["id"], w["name"], "", *map(fmt, (*w["start"], *w["end"], w["t"], wall_len(w))),
                     "", "", "", "", w["src"] + ("" if not w.get("free") else "; free end at start")])
    for o in L.OPENINGS:
        x0, y0, x1, y1 = opening_rect(o)
        wall = WALL[o["wall"]]
        if is_h(wall):
            y0 = y1 = wall["start"][1]
        else:
            x0 = x1 = wall["start"][0]
        cw.writerow(["opening:" + o["type"], o["id"], o["room"], o["wall"], *map(fmt, (x0, y0, x1, y1)),
                     fmt(wall["t"]), fmt(o["b"] - o["a"]), fmt(o["sill"]) if "sill" in o else "",
                     fmt(o["head"]), o.get("hinge", ""), o.get("swing", ""), o["src"] + " (heights assumed)"])

md = ["# Floor plan measurements", "",
      "Meters. Origin (0,0) = bottom-left of the 41'0\" x 30'10\" bounding box, +x east (right), +y north (up).",
      "", "**Only two numbers are printed on the drawing** (41'0\" = 12.497 m and 30'10\" = 9.398 m). "
      "Every value marked *est.* below is scaled from the image at ~1.94 cm/px, so read it as +/-2 cm. "
      "Heights are not on a 2D plan at all and are marked *assumed*.", "",
      "## Walls (centerlines)", "",
      "| ID | Wall | Start (x, y) | End (x, y) | Thickness | Length | Source |",
      "|---|---|---|---|---|---|---|"]
for w in L.WALLS:
    note = "est." + (" (free end at start)" if w.get("free") else "")
    md.append(f"| {w['id']} | {w['name']} | ({fmt(w['start'][0])}, {fmt(w['start'][1])}) | "
              f"({fmt(w['end'][0])}, {fmt(w['end'][1])}) | {w['t']:.3f} | {wall_len(w):.3f} | {note} |")
md += ["", "## Openings", "",
       "Span = clear opening along the wall (x for east-west walls, y for north-south walls).", "",
       "| ID | Type | Where | Wall | Span from | Span to | Width | Sill | Head | Hinge / swing | Source |",
       "|---|---|---|---|---|---|---|---|---|---|---|"]
for o in L.OPENINGS:
    axis = "x" if is_h(WALL[o["wall"]]) else "y"
    hs = f"{o['hinge']} / into {o['swing']}" if "hinge" in o else ("2 panels" if o["type"] == "sliding_door" else "-")
    sill = f"{o['sill']:.2f} *assumed*" if "sill" in o else "-"
    md.append(f"| {o['id']} | {o['type'].replace('_', ' ')} | {o['room']} | {o['wall']} | {axis}={fmt(o['a'])} | "
              f"{axis}={fmt(o['b'])} | {o['b'] - o['a']:.3f} est. | {sill} | {o['head']:.2f} *assumed* | {hs} | est. |")
md += ["", "## Porch (thin lines only, low confidence)", ""]
for k, p in L.PORCH.items():
    md.append(f"- **{k}**: " + ", ".join(f"{a}={v}" for a, v in p.items()))
md += ["", "## Heights (all assumed)", ""]
for k, v in L.HEIGHTS.items():
    md.append(f"- {k}: {v['value']:.2f} m")
open(os.path.join(OUT, "measurements.md"), "w").write("\n".join(md) + "\n")

rep = element_report()
mm = ["# Pixel check: table vs drawing", "",
      "`extra` = pixels the table calls solid wall that are not solid in the drawing. "
      "`missing` = solid wall in the drawing the table does not cover (for openings: solid fill inside the opening). "
      "1 px anti-aliasing slivers are ignored.", "",
      "| Element | What | extra px | missing px | Verdict |", "|---|---|---|---|---|"]
for eid, what, ex, mi, deep in rep:
    verdict = "OK" if ex + mi == 0 else ("edge only (<= 4 cm)" if deep == 0 else "**CHECK** (> 4 cm)")
    mm.append(f"| {eid} | {what} | {ex} | {mi} | {verdict} |")
total_unexplained = int((missing & ~nd.binary_dilation(table_wall, iterations=3)).sum())
mm += ["", f"Solid wall pixels in the drawing far from any table wall (missed walls): {total_unexplained}"]
mm += ["", "## Red spots", "", "| x | y | length cm | depth cm | kind |", "|---|---|---|---|---|"]
for c in clusters():
    mm.append(f"| {c['x']:.2f} | {c['y']:.2f} | {c['len_cm']:.0f} | {c['depth_cm']:.1f} | {c['kind']} |")
mm += ["", "## Confirm before modelling", ""] + [f"{k}. {t}" for k, (_, t) in enumerate(ISSUES, 1)]
open(os.path.join(OUT, "mismatches.md"), "w").write("\n".join(mm) + "\n")
print("\n".join(mm))
