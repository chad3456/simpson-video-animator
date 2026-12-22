"""
inkprint.py — monochrome "ink monoprint / photocopy zine" art engine.

Look: warm grey paper, black dry-brush ink shapes with streaky gaps and ragged
edges, hard-edged photocopy grunge rectangles, ink splatter, faint scratches,
ghost marks, sparse widely-spaced text, optional open-book spread with a gutter.

Two ways to use it:
  1. Build compositions in code with the primitives (see loneliness.py).
  2. Turn ANY image into this style from the command line:

       python inkprint.py photo.jpg out.png
       python inkprint.py photo.jpg out.png --book --text "the room|got bigger|after" --seed 7
       python inkprint.py photo.jpg out.png --threshold 0.45 --dryness 0.6 --grunge 4

Dependencies: numpy, opencv-python-headless, pillow
"""
import argparse
import math

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
INK_RGB = np.array([22, 21, 20], np.float32)


# ---------------------------------------------------------------- noise utils
def noise(rng, h, w, scale, sx=1.0, sy=1.0):
    """Smooth value noise in [0,1]. scale = feature size in px; sx/sy stretch."""
    gh = max(2, int(h / (scale * sy)) + 2)
    gw = max(2, int(w / (scale * sx)) + 2)
    g = rng.random((gh, gw)).astype(np.float32)
    return cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)


def fbm(rng, h, w, scale, octaves=4):
    out = np.zeros((h, w), np.float32)
    amp, tot = 1.0, 0.0
    for _ in range(octaves):
        out += amp * noise(rng, h, w, scale)
        tot += amp
        amp *= 0.5
        scale = max(1.0, scale / 2)
    return out / tot


def rotated_noise(rng, h, w, scale_along, scale_across, angle_deg):
    """Streaky noise: long features along angle_deg (brush direction)."""
    d = int(math.hypot(h, w)) + 4
    g = noise(rng, d, d, 1.0, sx=scale_along, sy=scale_across)
    M = cv2.getRotationMatrix2D((d / 2, d / 2), angle_deg, 1.0)
    g = cv2.warpAffine(g, M, (d, d), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    y0, x0 = (d - h) // 2, (d - w) // 2
    return g[y0:y0 + h, x0:x0 + w]


# ---------------------------------------------------------------- canvas
class Canvas:
    def __init__(self, w=2400, h=1500, seed=0, paper_tone=(221, 219, 213)):
        self.w, self.h = w, h
        self.rng = np.random.default_rng(seed)
        self.ink = np.zeros((h, w), np.uint8)       # 0..255 coverage of black ink
        self.paper = make_paper(w, h, self.rng, paper_tone)
        self.texts = []

    # -- combine an alpha patch into the ink layer (max = ink overlaps ink)
    def add(self, alpha, x0=0, y0=0, opacity=1.0):
        a = alpha if opacity >= 1 else (alpha.astype(np.float32) * opacity).astype(np.uint8)
        h, w = a.shape
        xs, ys = max(0, x0), max(0, y0)
        xe, ye = min(self.w, x0 + w), min(self.h, y0 + h)
        if xe <= xs or ye <= ys:
            return
        sub = a[ys - y0:ye - y0, xs - x0:xe - x0]
        np.maximum(self.ink[ys:ye, xs:xe], sub, out=self.ink[ys:ye, xs:xe])

    # ------------------------------------------------------------ primitives
    def brush_shape(self, shape_fn, bbox, angle=None, dryness=0.45, edge=3.0, opacity=1.0, pad=40):
        """Draw a dry-brush ink shape. shape_fn(img, ox, oy) draws white (255)
        into a local uint8 mask using cv2; bbox = (x0,y0,x1,y1) in canvas px."""
        x0, y0, x1, y1 = [int(v) for v in bbox]
        x0 -= pad; y0 -= pad; x1 += pad; y1 += pad
        m = np.zeros((y1 - y0, x1 - x0), np.uint8)
        shape_fn(m, x0, y0)
        if angle is None:
            angle = float(self.rng.uniform(-35, 35))
        self.add(brushify(m, self.rng, angle, dryness, edge), x0, y0, opacity)

    def stone(self, cx, cy, rx, ry, angle=None, wobble=0.22, dryness=0.45, rot=0):
        pts = blob_points(self.rng, cx, cy, rx, ry, wobble, n=9, rot=rot)
        self.brush_shape(lambda m, ox, oy: cv2.fillPoly(m, [pts - [ox, oy]], 255),
                         (cx - rx * 1.4, cy - ry * 1.4, cx + rx * 1.4, cy + ry * 1.4), angle, dryness)

    def bar(self, x0, y0, x1, y1, angle=None, dryness=0.4):
        pts = np.array([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], np.float32)
        pts += self.rng.normal(0, min(x1 - x0, y1 - y0) * 0.04, pts.shape)
        pts = pts.astype(np.int32)
        if angle is None:
            angle = 90 if (y1 - y0) > (x1 - x0) else 0
            angle += float(self.rng.uniform(-6, 6))
        self.brush_shape(lambda m, ox, oy: cv2.fillPoly(m, [pts - [ox, oy]], 255),
                         (x0, y0, x1, y1), angle, dryness)

    def stroke(self, points, width, dryness=0.5, angle=None):
        """Thick dry-brush stroke along a polyline."""
        P = np.array(points, np.int32)
        bx0, by0 = P.min(0) - width
        bx1, by1 = P.max(0) + width
        if angle is None:
            d = P[-1] - P[0]
            angle = -math.degrees(math.atan2(d[1], d[0]))
        self.brush_shape(lambda m, ox, oy: cv2.polylines(m, [P - [ox, oy]], False, 255, int(width), cv2.LINE_AA),
                         (bx0, by0, bx1, by1), angle, dryness)

    def figure(self, cx, base_y, height, lean=0.0, dryness=0.35):
        """A lone standing figure: head + tapered coat body."""
        hw = height * 0.16
        head_r = height * 0.075
        top = base_y - height
        body = np.array([
            [cx - hw * 0.55 + lean * 0.3, top + head_r * 2.3],
            [cx + hw * 0.55 + lean * 0.3, top + head_r * 2.3],
            [cx + hw * 0.95 + lean, base_y - height * 0.12],
            [cx + hw * 0.35 + lean, base_y],
            [cx - hw * 0.35 + lean, base_y],
            [cx - hw * 0.95 + lean, base_y - height * 0.12],
        ], np.float32)
        body += self.rng.normal(0, height * 0.008, body.shape)
        body = body.astype(np.int32)
        hc = (int(cx + lean * 0.15), int(top + head_r * 1.1))

        def draw(m, ox, oy):
            cv2.fillPoly(m, [body - [ox, oy]], 255)
            cv2.ellipse(m, (hc[0] - ox, hc[1] - oy), (int(head_r), int(head_r * 1.15)), 0, 0, 360, 255, -1)
            cv2.line(m, (hc[0] - ox, hc[1] - oy), (hc[0] - ox, int(top + head_r * 2.6) - oy), 255, int(head_r * 0.8))
        self.brush_shape(draw, (cx - hw * 1.5 - abs(lean), top, cx + hw * 1.5 + abs(lean), base_y), 90, dryness)

    def chair(self, x, base_y, size, tipped=False, dryness=0.4):
        s = size
        rects = [(0, -0.55, 0.9, -0.47),   # seat
                 (0.02, -0.47, 0.1, 0.0),  # front leg
                 (0.8, -0.47, 0.88, 0.0),  # back leg
                 (0.78, -1.15, 0.88, -0.5),  # back post
                 (0.45, -1.15, 0.88, -1.03)]  # top rail
        polys = []
        for a, b, c, d in rects:
            p = np.array([[a, b], [c, b], [c, d], [a, d]], np.float32) * s
            polys.append(p)
        ang = math.radians(100 if tipped else 0)   # tipped = fallen onto its back
        R = np.array([[math.cos(ang), -math.sin(ang)], [math.sin(ang), math.cos(ang)]])
        polys = [p @ R.T for p in polys]
        lift = max(p[:, 1].max() for p in polys)        # rest the lowest point on the floor
        polys = [(p + [x, base_y - lift]).astype(np.int32) for p in polys]
        allp = np.concatenate(polys)
        bx0, by0 = allp.min(0)
        bx1, by1 = allp.max(0)
        self.brush_shape(lambda m, ox, oy: [cv2.fillPoly(m, [p - [ox, oy]], 255) for p in polys],
                         (bx0, by0, bx1, by1), 90, dryness)

    def bird(self, x, y, size):
        s = size
        body = np.array([[0, 0], [0.5, -0.35], [1.0, -0.3], [1.25, -0.55], [1.4, -0.45],
                         [1.2, -0.05], [0.7, 0.15], [0.1, 0.12], [-0.45, 0.3], [-0.25, 0.05]], np.float32) * s
        body = (body + [x, y]).astype(np.int32)
        self.brush_shape(lambda m, ox, oy: cv2.fillPoly(m, [body - [ox, oy]], 255),
                         (x - s, y - s, x + s * 1.6, y + s * 0.6), 0, 0.25, edge=1.5)

    def splatter(self, cx, cy, r, drops=60, drips=3, spread=4.0):
        rng = self.rng
        R = int(r * spread)
        h = w = 2 * R
        m = np.zeros((h, w), np.uint8)
        for _ in range(7):  # core blob
            c = (int(R + rng.normal(0, r * 0.35)), int(R + rng.normal(0, r * 0.25)))
            cv2.circle(m, c, int(r * rng.uniform(0.3, 0.75)), 255, -1)
        for _ in range(drops):  # flung droplets
            ang = rng.uniform(0, 2 * math.pi)
            dist = r * (0.8 + rng.exponential(0.9))
            if dist > R * 0.95:
                continue
            c = (int(R + math.cos(ang) * dist), int(R + math.sin(ang) * dist * 0.7))
            cv2.circle(m, c, max(1, int(r * 0.22 * rng.random() ** 2.2 * (1.6 - dist / R))), 255, -1, cv2.LINE_AA)
        for _ in range(drips):
            x = int(R + rng.normal(0, r * 0.3))
            L = int(r * rng.uniform(0.8, 2.6))
            cv2.line(m, (x, R), (x, min(h - 2, R + L)), 255, max(2, int(r * 0.07)), cv2.LINE_AA)
            cv2.circle(m, (x, min(h - 2, R + L)), max(2, int(r * 0.09)), 255, -1)
        m = rough_edge(m, rng, 2.5, 0.35)
        self.add(m, int(cx - R), int(cy - R))

    def photocopy(self, x0, y0, x1, y1, density=0.55, lines=True, opacity=1.0):
        """Hard-edged rectangle of xerox grunge."""
        rng = self.rng
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        h, w = y1 - y0, x1 - x0
        base = 0.6 * fbm(rng, h, w, 140, 5) + 0.25 * noise(rng, h, w, 2.5) + 0.15 * noise(rng, h, w, 18)
        base += 0.22 * (rotated_noise(rng, h, w, 90, 2.0, 0) - 0.5)        # horizontal toner streaks
        base += 0.18 * (rotated_noise(rng, h, w, 200, 3.0, 90) - 0.5)      # vertical drag marks
        if lines:
            rows = (rng.random(h) < 0.015).astype(np.float32) * rng.uniform(0.2, 0.5, h)
            rows = cv2.GaussianBlur(rows[:, None], (1, 0), 1.0).ravel() if False else rows
            base += rows[:, None]
        t = 1.0 - density
        a = np.clip((base - t) * 6.0, 0, 1)
        speck = noise(rng, h, w, 1.3) > 0.86                                   # white dropout
        a[speck] *= 0.2
        a = (a * 255).astype(np.uint8)
        # roughen only the inside, keep the hard rectangular edge
        self.add(a, x0, y0, opacity)

    def hatch(self, x0, y0, x1, y1, n=40, angle=75, length=(40, 160), width=1, alpha=200):
        rng = self.rng
        m = np.zeros((self.h, self.w), np.uint8)
        for _ in range(n):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            L = rng.uniform(*length)
            a = math.radians(angle + rng.normal(0, 4))
            p1 = (int(x), int(y))
            p2 = (int(x + math.cos(a) * L), int(y - math.sin(a) * L))
            cv2.line(m, p1, p2, int(alpha * rng.uniform(0.5, 1)), width, cv2.LINE_AA)
        self.add(m)

    def scratches(self, x0, y0, x1, y1, n=12, alpha=200):
        """Wiry etched scratches: short, jittery, mostly one direction."""
        rng = self.rng
        m = np.zeros((self.h, self.w), np.uint8)
        base_ang = rng.uniform(0, np.pi)
        for _ in range(n):
            p = np.array([rng.uniform(x0, x1), rng.uniform(y0, y1)])
            a = base_ang + rng.normal(0, 0.5)
            L = rng.uniform(0.15, 0.6) * (x1 - x0)
            steps = 40
            pts = [p.copy()]
            for _ in range(steps):
                a += rng.normal(0, 0.08)
                p = p + np.array([math.cos(a), math.sin(a)]) * L / steps + rng.normal(0, 0.7, 2)
                pts.append(p.copy())
            cv2.polylines(m, [np.array(pts, np.int32)], False, int(alpha * rng.uniform(0.5, 1)),
                          1, cv2.LINE_AA)
        self.add(m)

    def speckle(self, n=900, alpha=210, region=None):
        rng = self.rng
        m = np.zeros((self.h, self.w), np.uint8)
        x0, y0, x1, y1 = region or (0, 0, self.w, self.h)
        for _ in range(n):
            r = rng.random() ** 3 * 4
            cv2.circle(m, (int(rng.uniform(x0, x1)), int(rng.uniform(y0, y1))), max(0, int(r)),
                       int(alpha * rng.uniform(0.3, 1)), -1, cv2.LINE_AA)
        self.add(m)

    def ghosts(self, n=6, alpha=0.16):
        """Faint grey leftovers of earlier prints: pale xerox blocks + vertical streaks."""
        rng = self.rng
        for _ in range(n):
            w = rng.uniform(80, 420); h = rng.uniform(60, 380)
            x = rng.uniform(0, self.w - w); y = rng.uniform(0, self.h - h)
            self.photocopy(x, y, x + w, y + h, density=0.5, opacity=alpha * rng.uniform(0.5, 1.2))
        for _ in range(n * 2):
            x = rng.uniform(0, self.w); y = rng.uniform(0, self.h * 0.7)
            L = rng.uniform(80, 500)
            m = np.zeros((int(L), 14), np.uint8)
            cv2.line(m, (7, 0), (7, int(L) - 1), 255, int(rng.uniform(2, 7)))
            m = (m.astype(np.float32) * (0.3 + 0.7 * noise(rng, int(L), 14, 6))).astype(np.uint8)
            self.add(m, int(x), int(y), opacity=alpha * 1.6)

    def text(self, x, y, s, size=30, spacing=2.6, alpha=235):
        self.texts.append((x, y, s, size, spacing, alpha))

    # ------------------------------------------------------------ output
    def render(self, book=True):
        rng = self.rng
        ink = self.ink
        if self.texts:
            ink = ink.copy()
            img = Image.new("L", (self.w, self.h), 0)
            d = ImageDraw.Draw(img)
            for x, y, s, size, spacing, alpha in self.texts:
                f = ImageFont.truetype(FONT, size)
                words = s.split(" ")
                gap = d.textlength(" ", font=f) * spacing
                cx = x
                for wd in words:
                    d.text((cx, y), wd, font=f, fill=alpha)
                    cx += d.textlength(wd, font=f) + gap
            t = np.array(img)
            t = (t.astype(np.float32) * (0.82 + 0.18 * noise(rng, self.h, self.w, 2))).astype(np.uint8)
            np.maximum(ink, t, out=ink)
        a = ink.astype(np.float32) / 255.0
        paper = self.paper.astype(np.float32)
        out = paper * (1 - a[..., None]) + (INK_RGB * (paper / 225.0)) * a[..., None]
        if book:
            out *= book_light(self.w, self.h)[..., None]
        out += rng.normal(0, 2.2, out.shape[:2])[..., None]  # print grain
        return Image.fromarray(out.clip(0, 255).astype(np.uint8))


# ---------------------------------------------------------------- helpers
def make_paper(w, h, rng, tone):
    base = np.array(tone, np.float32)
    mott = (fbm(rng, h, w, 260, 4) - 0.5) * 14 + (noise(rng, h, w, 1.5) - 0.5) * 8
    fibers = (rotated_noise(rng, h, w, 40, 1.2, rng.uniform(0, 180)) - 0.5) * 5
    p = base[None, None, :] + (mott + fibers)[..., None]
    return p.clip(0, 255).astype(np.uint8)


def book_light(w, h):
    x = np.linspace(-1, 1, w, dtype=np.float32)
    g = np.abs(x)
    gut = 1 - 0.55 * np.exp(-(g * w / 2 / 7) ** 2) - 0.22 * np.exp(-(g * w / 2 / 60) ** 2) \
        - 0.06 * np.exp(-(g * w / 2 / 220) ** 2)
    right_lift = np.where(x > 0, 1 + 0.035 * np.exp(-((x - 0.25) / 0.35) ** 2), 1.0)
    edge = 1 - 0.05 * g ** 6
    y = np.linspace(-1, 1, h, dtype=np.float32)
    vert = 1 - 0.04 * y ** 6
    return (gut * right_lift * edge)[None, :] * vert[:, None]


def blob_points(rng, cx, cy, rx, ry, wobble, n=9, rot=0):
    """Rounded pebble: jittered convex hull, corners softened."""
    n = max(n, 10)
    ang = np.linspace(0, 2 * np.pi, n, endpoint=False) + rng.uniform(-0.25, 0.25, n) + rot
    r = 1 + rng.normal(0, wobble * 0.6, n)
    pts = np.stack([cx + np.cos(ang) * rx * r, cy + np.sin(ang) * ry * r], 1).astype(np.float32)
    hull = cv2.convexHull(pts).reshape(-1, 2)
    # Chaikin corner cutting x2 -> stone-like soft facets
    for _ in range(2):
        a, b = hull, np.roll(hull, -1, 0)
        hull = np.concatenate([0.75 * a + 0.25 * b, 0.25 * a + 0.75 * b], 1).reshape(-1, 2)
    return hull.astype(np.int32)


def rough_edge(mask, rng, sigma=3.0, amount=0.4):
    h, w = mask.shape
    m = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), sigma)
    n = 0.6 * noise(rng, h, w, 5) + 0.4 * noise(rng, h, w, 1.6)
    return (((m + (n - 0.5) * amount * 2) > 0.5) * 255).astype(np.uint8)


def brushify(mask, rng, angle, dryness=0.45, edge=3.0):
    """Shape mask -> dry-brush ink alpha (streaky gaps, ragged hairy edges)."""
    h, w = mask.shape
    m = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), edge)
    hair = rotated_noise(rng, h, w, 28, 1.6, angle)
    grain = noise(rng, h, w, 1.4)
    m = m + (hair - 0.5) * 0.9 + (grain - 0.5) * 0.35
    shape = np.clip((m - 0.5) * 8, 0, 1)
    streak = 0.5 * rotated_noise(rng, h, w, 90, 3.5, angle) + 0.3 * rotated_noise(rng, h, w, 30, 1.4, angle) + 0.2 * noise(rng, h, w, 1.2)
    lo, hi = np.percentile(streak, 2), np.percentile(streak, 98)
    streak = np.clip((streak - lo) / max(1e-4, hi - lo), 0, 1)
    load = fbm(rng, h, w, 160, 3)                  # where the brush ran out of ink
    load = (load - load.mean()) / (load.std() + 1e-4)
    cov = np.clip((streak - dryness * 0.7 - load * 0.15) * 3.0 + 0.72, 0.08, 0.97)
    cov[grain > 0.93] *= 0.25                      # pin-holes
    return (shape * cov * 255).astype(np.uint8)


# ---------------------------------------------------------------- photo -> inkprint
def stylize(src, out_w=2400, seed=0, threshold=0.5, dryness=0.45, grunge=3, book=False, text=None,
            ink_angle=None, margin=0.07):
    """Convert any image into the ink monoprint look."""
    im = Image.open(src).convert("L")
    rng0 = np.random.default_rng(seed)
    aspect = im.height / im.width
    out_h = int(out_w * (0.625 if book else aspect))
    cv_ = Canvas(out_w, out_h, seed)
    rng = cv_.rng
    # fit image inside margins
    iw = int(out_w * (1 - 2 * margin)); ih = int(out_h * (1 - 2 * margin))
    s = min(iw / im.width, ih / im.height)
    tw, th = int(im.width * s), int(im.height * s)
    g = np.array(im.resize((tw, th), Image.LANCZOS), np.float32) / 255
    # local contrast normalise then posterise to "where ink goes"
    lo, hi = np.percentile(g, 3), np.percentile(g, 97)
    g = np.clip((g - lo) / max(1e-3, hi - lo), 0, 1)
    g = cv2.bilateralFilter(g, 9, 0.15, 6)
    dark = 1 - g
    # ink fills where dark > threshold, mid-tones become dry-brush
    hard = (dark > threshold).astype(np.uint8) * 255
    mid = ((dark > threshold * 0.6) & (dark <= threshold)).astype(np.uint8) * 255
    ang = ink_angle if ink_angle is not None else float(rng.uniform(-30, 30))
    a1 = brushify(hard, rng, ang, dryness, 2.0)
    a2 = brushify(mid, rng, ang + 60, min(0.95, dryness + 0.35), 1.5)
    a2 = (a2.astype(np.float32) * 0.55).astype(np.uint8)
    # dissolve the picture's rectangular border into the paper (torn, inky edge)
    yy, xx = np.mgrid[0:th, 0:tw].astype(np.float32)
    edge_d = np.minimum.reduce([xx, yy, tw - 1 - xx, th - 1 - yy]) / (0.18 * min(tw, th))
    fade = np.clip(edge_d + (fbm(rng, th, tw, 90, 4) - 0.5) * 1.4, 0, 1)
    keep = rough_edge(((fade > 0.5) * 255).astype(np.uint8), rng, 1.5, 0.45) > 0
    a1[~keep] = 0
    a2[~keep] = 0
    hard[~keep] = 0
    ox, oy = (out_w - tw) // 2, (out_h - th) // 2
    # extra xerox texture inside the darkest zones
    cv_.ghosts(n=max(2, grunge), alpha=0.12)
    cv_.add(np.maximum(a1, a2), ox, oy)
    for _ in range(grunge):  # hard-edged photocopy blocks anchored on dark areas
        ys, xs = np.nonzero(hard[::8, ::8])
        if len(xs) == 0:
            break
        k = rng.integers(len(xs))
        cx, cy = ox + xs[k] * 8, oy + ys[k] * 8
        bw, bh = rng.uniform(0.06, 0.18) * out_w, rng.uniform(0.08, 0.3) * out_h
        cv_.photocopy(cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2, density=rng.uniform(0.35, 0.6))
    if grunge:
        cv_.splatter(ox + tw * rng.uniform(0.3, 0.7), oy + th * rng.uniform(0.3, 0.7), out_w * 0.012,
                     drops=40, drips=2)
        cv_.scratches(ox, oy, ox + tw, oy + th, n=grunge * 3)
    cv_.speckle(n=500)
    if text:
        lines = text.split("|")
        # put each line where the picture left the paper empty
        dens = cv2.resize(cv_.ink, (out_w // 20, out_h // 20), interpolation=cv2.INTER_AREA).astype(np.float32)
        for i, ln in enumerate(lines):
            best, bxy = 1e9, (0, 0)
            for _ in range(200):
                x = rng.uniform(0.03, 0.8) * out_w
                y = rng.uniform(0.04, 0.92) * out_h
                gx, gy = int(x / 20), int(y / 20)
                score = dens[gy:gy + 3, gx:gx + 15].sum() + abs(y / out_h - (0.1 + 0.8 * i / max(1, len(lines) - 1))) * 4000
                if score < best:
                    best, bxy = score, (x, y)
            cv_.text(bxy[0], bxy[1], ln, size=int(out_w / 80))
    return cv_.render(book=book)


def main():
    ap = argparse.ArgumentParser(description="Turn any image into ink-monoprint art.")
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--width", type=int, default=2400)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--threshold", type=float, default=0.5, help="lower = more ink (0.3..0.7)")
    ap.add_argument("--dryness", type=float, default=0.45, help="higher = more streaky gaps (0.2..0.8)")
    ap.add_argument("--grunge", type=int, default=3, help="number of photocopy blocks (0 = clean)")
    ap.add_argument("--book", action="store_true", help="lay it out as an open book spread")
    ap.add_argument("--text", default=None, help="sparse poem lines separated by |")
    a = ap.parse_args()
    img = stylize(a.input, a.width, a.seed, a.threshold, a.dryness, a.grunge, a.book, a.text)
    img.save(a.output, quality=92) if a.output.lower().endswith((".jpg", ".jpeg")) else img.save(a.output)
    print("saved", a.output)


if __name__ == "__main__":
    main()
