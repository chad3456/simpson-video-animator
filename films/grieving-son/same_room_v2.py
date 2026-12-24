#!/usr/bin/env python3
"""Same Room (v2) — a 45 s vertical animation of a son grieving his mother.

Look matched to a red / navy / black ink-illustration reference: flat red light,
deep navy shadow, black ink line, heavy film grain, locked-off camera, drawings
held on twos (12 a second), ~5 s shots joined by hard cuts.

Usage:  python3 render.py --out same-room.mp4 [--stills 2,6,12] [--w 1080]
Everything is drawn here from code; no outside images.
"""
import argparse, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument('--out', default='same-room-v2.mp4')
ap.add_argument('--stills', default='')
ap.add_argument('--w', type=int, default=1080)
ap.add_argument('--shot', type=int, default=-1)
A = ap.parse_args()


W, H = 1080, 1920          # design space
OW = A.w; OH = OW * 16 // 9
S = 2                       # supersample for drawing
FPS = 24
HOLD = 2                    # on twos

# palette (sampled from the reference)
K = (9, 4, 8, 255)
R = (232, 3, 6, 255); R2 = (192, 5, 10, 255); R3 = (138, 7, 11, 255); R4 = (70, 6, 10, 255)
N1 = (10, 6, 16, 255); N2 = (24, 23, 60, 255); N3 = (32, 34, 100, 255); N4 = (44, 50, 156, 255)
B = (70, 80, 222, 255); B2 = (104, 112, 240, 255)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'

# ---------------------------------------------------------------- primitives
def layer(c=(0, 0, 0, 0)):
    return Image.new('RGBA', (W * S, H * S), c)

def sc(pts, dx=0, dy=0):
    return [((x + dx) * S, (y + dy) * S) for x, y in pts]

def _noise(seed):
    r = np.random.RandomState(seed)
    ph = r.uniform(0, 6.28, 4); fr = r.uniform(0.006, 0.03, 4)
    return lambda s: sum(math.sin(s * fr[i] + ph[i]) for i in range(4)) / 2.0

def resample(pts, step=10, closed=False):
    p = list(pts) + ([pts[0]] if closed else [])
    out = []
    for (x0, y0), (x1, y1) in zip(p[:-1], p[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        for i in range(n):
            out.append((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n))
    out.append(p[-1])
    return out

def wob(pts, amp=1.4, seed=0, closed=False):
    if amp == 0:
        return list(pts)
    p = resample(pts, 9, closed)
    nx, ny = _noise(seed), _noise(seed + 77)
    acc = 0; out = []
    for i, (x, y) in enumerate(p):
        if i:
            acc += math.hypot(x - p[i - 1][0], y - p[i - 1][1])
        out.append((x + nx(acc) * amp, y + ny(acc) * amp))
    return out

def ln(d, pts, w=3, col=K, amp=1.2, seed=0, closed=False, dx=0, dy=0):
    q = sc(wob(pts, amp, seed, closed), dx, dy)
    d.line(q, fill=col, width=max(1, int(w * S)), joint='curve')
    r = w * S / 2
    if r >= 1.5:
        for x, y in (q[0], q[-1]):
            d.ellipse((x - r, y - r, x + r, y + r), fill=col)

def poly(d, pts, fill=None, w=3, col=K, amp=1.2, seed=0, dx=0, dy=0):
    q = wob(pts, amp, seed, True)
    if fill is not None:
        d.polygon(sc(q, dx, dy), fill=fill)
    if w:
        ln(d, q + [q[0]], w, col, 0, seed, dx=dx, dy=dy)

def ell(cx, cy, rx, ry, rot=0, n=56, a0=0, a1=2 * math.pi):
    c, s = math.cos(rot), math.sin(rot)
    out = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        out.append((cx + x * c - y * s, cy + x * s + y * c))
    return out

def bez(*P, n=28):
    out = []
    for i in range(n + 1):
        t = i / n
        if len(P) == 3:
            a, b, c = P
            out.append(((1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0], (1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]))
        else:
            a, b, c, e = P
            out.append(((1-t)**3*a[0]+3*(1-t)**2*t*b[0]+3*(1-t)*t*t*c[0]+t**3*e[0],
                        (1-t)**3*a[1]+3*(1-t)**2*t*b[1]+3*(1-t)*t*t*c[1]+t**3*e[1]))
    return out

def chain(*segs):
    out = []
    for s in segs:
        out += s if not out else s[1:]
    return out

def xf(pts, cx, cy, ang=0, s=1.0, dx=0, dy=0):
    c, si = math.cos(ang), math.sin(ang)
    return [(cx + dx + ((x - cx) * c - (y - cy) * si) * s, cy + dy + ((x - cx) * si + (y - cy) * c) * s) for x, y in pts]

def mask_of(pts):
    m = Image.new('L', (W * S, H * S), 0)
    ImageDraw.Draw(m).polygon(sc(pts), fill=255)
    return m

def hatch(img, pts, ang=0.8, gap=10, w=1.6, col=K, seed=0, jitter=0.35, length=None):
    """ink hatching clipped to polygon"""
    m = mask_of(pts)
    t = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    R_ = math.hypot(max(xs) - min(xs), max(ys) - min(ys)) / 2 + 10
    r = np.random.RandomState(seed)
    c, s = math.cos(ang), math.sin(ang)
    k = -R_
    while k < R_:
        a0, a1 = -R_, R_
        if length:
            a0 = r.uniform(-R_, R_); a1 = a0 + length * r.uniform(0.5, 1.2)
        p0 = (cx + c * a0 - s * k, cy + s * a0 + c * k)
        p1 = (cx + c * a1 - s * k, cy + s * a1 + c * k)
        ln(d, [p0, p1], w * r.uniform(0.7, 1.2), col, 0.8, int(r.randint(1e6)))
        k += gap * r.uniform(1 - jitter, 1 + jitter)
    img.paste(Image.alpha_composite(img, t), (0, 0), m)

def grad(img, pts, c1, c2, p1, p2):
    """linear gradient fill from point p1 (c1) to p2 (c2), clipped to polygon"""
    w_, h_ = img.size
    yy, xx = np.mgrid[0:h_:4, 0:w_:4].astype(np.float32) / S
    vx, vy = p2[0] - p1[0], p2[1] - p1[1]
    t = ((xx - p1[0]) * vx + (yy - p1[1]) * vy) / (vx * vx + vy * vy)
    t = np.clip(t, 0, 1)[..., None]
    a = np.array(c1, np.float32); b = np.array(c2, np.float32)
    g = (a * (1 - t) + b * t).astype(np.uint8)
    g = Image.fromarray(g, 'RGBA').resize((w_, h_), Image.BILINEAR)
    img.paste(g, (0, 0), mask_of(pts))

def radial(img, pts, c1, c2, ctr, rad):
    w_, h_ = img.size
    yy, xx = np.mgrid[0:h_:4, 0:w_:4].astype(np.float32) / S
    t = np.clip(np.hypot(xx - ctr[0], yy - ctr[1]) / rad, 0, 1)[..., None]
    a = np.array(c1, np.float32); b = np.array(c2, np.float32)
    g = Image.fromarray((a * (1 - t) + b * t).astype(np.uint8), 'RGBA').resize((w_, h_), Image.BILINEAR)
    img.paste(g, (0, 0), mask_of(pts))

def stipple(img, pts, n, col=K, rmin=0.6, rmax=1.8, seed=0):
    m = mask_of(pts)
    t = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    r = np.random.RandomState(seed)
    for _ in range(n):
        x, y = r.uniform(min(xs), max(xs)), r.uniform(min(ys), max(ys)); rr = r.uniform(rmin, rmax) * S
        d.ellipse((x * S - rr, y * S - rr, x * S + rr, y * S + rr), fill=col)
    img.paste(Image.alpha_composite(img, t), (0, 0), m)

def text(d, xy, s, size, col, font=FONT, anchor='la'):
    d.text((xy[0] * S, xy[1] * S), s, fill=col, font=ImageFont.truetype(font, int(size * S)), anchor=anchor)

FULL = [(0, 0), (W, 0), (W, H), (0, H)]

def place(lay, ctr, ang=0.0, scale=1.0, to=None):
    """rotate (radians, visual counter-clockwise when ang<0 like xf) and scale a layer about ctr, moving ctr to `to`"""
    cx, cy = ctr[0] * S, ctr[1] * S
    tx, ty = ((to or ctr)[0] * S, (to or ctr)[1] * S)
    c, s_ = math.cos(ang), math.sin(ang)
    # inverse map: out -> in
    a, b = c / scale, s_ / scale
    d_, e = -s_ / scale, c / scale
    return lay.transform(lay.size, Image.AFFINE, (a, b, cx - a * tx - b * ty, d_, e, cy - d_ * tx - e * ty), Image.BICUBIC)

def down(img):
    return img.resize((OW, OH), Image.LANCZOS)

def mother_portrait(d, img, cx, cy, s, ink=K, skin=B, hair=K, bg=N4, seed=0):
    """a smiling woman, head and shoulders, in a print (blue toned)"""
    def P(pts): return [(cx + x * s, cy + y * s) for x, y in pts]
    w = 2.4 * s
    # shoulders / sari
    poly(d, P(chain(bez((-150, 260), (-120, 150), (-60, 120), (0, 120)), bez((0, 120), (60, 120), (120, 150), (150, 260)))) + P([(150, 300), (-150, 300)]), skin, w, ink, 0.8, seed)
    poly(d, P([(-150, 270), (-60, 130), (-20, 135), (40, 300), (-150, 300)]), hair, w, ink, 0.8, seed + 1)  # pallu over shoulder
    for i in range(5):
        ln(d, P(bez((-130 + i * 22, 300), (-90 + i * 20, 220), (-60 + i * 12, 170), (-40 + i * 8, 140))), 1.3 * s, skin, 0.6, seed + 10 + i)
    # neck
    poly(d, P([(-28, 60), (28, 60), (34, 128), (-34, 128)]), skin, w, ink, 0.6, seed + 2)
    # hair back
    poly(d, P(ell(0, -10, 92, 112)), hair, 0, ink, 1.0, seed + 3)
    poly(d, P(ell(70, 40, 36, 30)), hair, 0, ink, 0.6, seed + 4)  # bun
    # face
    face = chain(bez((-62, -30), (-66, 30), (-40, 80), (0, 92)), bez((0, 92), (40, 80), (66, 30), (62, -30)), bez((62, -30), (50, -80), (-50, -80), (-62, -30)))
    poly(d, P(face), skin, w, ink, 0.7, seed + 5)
    # hair parting / fringe
    poly(d, P(chain(bez((-70, -20), (-60, -95), (-5, -110), (0, -72)), bez((0, -72), (5, -110), (60, -95), (70, -20)), [(78, -60), (0, -125), (-78, -60)])), hair, 0, ink, 0.6, seed + 6)
    ln(d, P([(0, -118), (0, -74)]), 1.6 * s, skin, 0.3, seed + 7)
    # smiling eyes
    for sx in (-1, 1):
        ln(d, P(bez((sx * 14, 2), (sx * 26, -10), (sx * 40, -10), (sx * 48, 2))), 2.6 * s, ink, 0.4, seed + 8 + sx)
        ln(d, P(bez((sx * 12, -22), (sx * 26, -32), (sx * 42, -30), (sx * 52, -22))), 2.2 * s, ink, 0.4, seed + 9 + sx)
    d.ellipse(sc([(cx - 5 * s, cy - 40 * s), (cx + 5 * s, cy - 30 * s)]), fill=R)  # bindi
    ln(d, P(bez((-4, 10), (-8, 30), (-10, 40), (2, 44))), 1.8 * s, ink, 0.3, seed + 12)
    ln(d, P(bez((-26, 58), (-10, 72), (14, 72), (28, 56))), 2.6 * s, ink, 0.3, seed + 13)
    ln(d, P(bez((-40, 52), (-36, 60), (-32, 64))), 1.4 * s, ink, 0.2, seed + 14)
    ln(d, P(bez((40, 50), (36, 60), (32, 64))), 1.4 * s, ink, 0.2, seed + 15)
    # earring
    d.ellipse(sc([(cx - 70 * s, cy + 10 * s), (cx - 60 * s, cy + 22 * s)]), fill=R)



class Shot:
    dur = 5.0
    def static(self): return layer(N1)
    def anim(self, img, d, t, k): pass
    def post(self, arr, t): return arr

def _persp(dst, src):
    """coefficients for PIL PERSPECTIVE mapping output (dst) -> input (src)"""
    M = []; b = []
    for (x, y), (u, v) in zip(dst, src):
        M.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        M.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return np.linalg.solve(np.array(M, float), np.array(b, float)).tolist()


class Window(Shot):
    """looking out of his window: the street outside carries on in the rain"""
    def __init__(self, dur):
        self.dur = dur
        r = np.random.RandomState(12)
        self.streaks = [(r.uniform(120, 960), r.uniform(0, H), r.uniform(30, 90), r.uniform(0.7, 1.5)) for _ in range(130)]
        self.drops = [(r.uniform(170, 920), r.uniform(320, 1400), r.uniform(0.3, 1.0)) for _ in range(26)]
    win = [(150, 300), (930, 300), (930, 1420), (150, 1420)]
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        # outside: red sky -> dark, buildings, street
        grad(img, self.win, R2, R4, (540, 300), (540, 1100))
        r = np.random.RandomState(4)
        x = 150
        while x < 930:  # far buildings
            w_ = r.uniform(70, 160); h_ = r.uniform(250, 600)
            poly(d, [(x, 1060), (x, 1060 - h_), (x + w_, 1060 - h_), (x + w_, 1060)], K, 2, K, 0.6, int(x))
            for yy in range(int(1060 - h_ + 20), 1040, 38):
                for xx in range(int(x + 12), int(x + w_ - 16), 26):
                    if r.rand() < 0.35:
                        d.rectangle(sc([(xx, yy), (xx + 12, yy + 18)]), fill=R if r.rand() < 0.6 else B)
            x += w_ + r.uniform(4, 20)
        # street, pavement
        grad(img, [(150, 1060), (930, 1060), (930, 1420), (150, 1420)], N4, N2, (540, 1060), (540, 1420))
        ln(d, [(150, 1060), (930, 1060)], 3, K, 0.6, 5)
        ln(d, [(150, 1300), (930, 1300)], 4, K, 0.8, 6)
        for i in range(8):
            ln(d, [(170 + i * 110, 1180), (230 + i * 110, 1180)], 4, B2, 0.4, 7 + i)
        # street lamp
        ln(d, [(780, 1300), (780, 760), (720, 740)], 6, K, 0.6, 20)
        poly(d, [(700, 735), (745, 735), (735, 760), (708, 760)], R, 2, K, 0.4, 21)
        poly(d, [(722, 760), (640, 1300), (820, 1300)], (232, 3, 6, 70), 0, K, 0, 22)
        stipple(img, self.win, 2500, K, 0.4, 1.4, 23)
        # inside: wall, frame, sill
        wall = layer(); wd = ImageDraw.Draw(wall)
        grad(wall, FULL, N3, N1, (540, 900), (0, 1920))
        stipple(wall, FULL, 4000, K, 0.5, 1.6, 30)
        wd.rectangle(sc([(150, 300), (930, 1420)]), fill=(0, 0, 0, 0))
        img.alpha_composite(wall)
        poly(d, self.win, None, 18, K, 0.8, 31)
        ln(d, [(540, 300), (540, 1420)], 16, K, 0.6, 32)
        ln(d, [(150, 860), (930, 860)], 14, K, 0.6, 33)
        sill = [(90, 1420), (990, 1420), (1040, 1520), (40, 1520)]
        poly(d, sill, N4, 3, K, 0.8, 34)
        hatch(img, [(40, 1520), (1040, 1520), (1040, 1600), (40, 1600)], 0.0, 9, 1.4, K, 35)
        # on the sill: her reading glasses folded, a dead plant
        poly(d, ell(300, 1460, 46, 24), None, 3, K, 0.6, 36)
        poly(d, ell(390, 1460, 46, 24), None, 3, K, 0.6, 37)
        ln(d, bez((346, 1458), (350, 1446), (340, 1446), (344, 1458)), 3, K, 0.3, 38)
        poly(d, [(720, 1380), (800, 1380), (790, 1470), (730, 1470)], R3, 3, K, 0.6, 39)
        for i in range(5):
            ln(d, bez((760, 1380), (740 + i * 12, 1320), (700 + i * 25, 1300), (690 + i * 30, 1330 + i * 6)), 2, K, 0.8, 40 + i)
        # curtain edges
        for side in (0, 1):
            xs = (0, 170) if side == 0 else (910, 1080)
            c = [(xs[0], 200), (xs[1], 200), (xs[1] - 30 if side == 0 else xs[0] + 30, 1600), (xs[0], 1600)]
            poly(d, c, N2, 3, K, 1.6, 50 + side)
            for i in range(5):
                xx = xs[0] + 16 + i * 30
                ln(d, bez((xx, 210), (xx + 8, 700), (xx - 6, 1200), (xx + 4, 1590)), 1.6, K, 1.4, 52 + side * 10 + i)
        return img
    def anim(self, img, d, t, k):
        winm = mask_of(self.win)
        tl = layer(); td = ImageDraw.Draw(tl)
        # traffic: cars both ways, pedestrians with umbrellas
        for j, (sp, y, col) in enumerate([(240, 1215, R), (-180, 1260, B2), (300, 1225, R)]):
            x = ((t + j * 2.1) * sp) % 1400 - 250
            if sp < 0: x = 1150 - (((t + j * 1.3) * -sp) % 1400)
            body = [(x, y), (x + 200, y), (x + 210, y - 40), (x + 160, y - 44), (x + 130, y - 78), (x + 50, y - 78), (x + 20, y - 44), (x - 6, y - 40)]
            poly(td, body, K, 2, K, 0.4, 500 + j)
            for wx in (x + 40, x + 160):
                td.ellipse(sc([(wx - 18, y - 16), (wx + 18, y + 20)]), fill=N2)
            hx = x + 206 if sp > 0 else x - 4
            poly(td, [(hx, y - 30), (hx + (110 if sp > 0 else -110), y - 54), (hx + (110 if sp > 0 else -110), y + 6)], (232, 3, 6, 110), 0, K, 0, 510 + j)
        for j in range(4):
            sp = (36 + j * 9) * (1 if j % 2 else -1)
            x = (j * 260 + t * sp) % 900 + 150
            y = 1105 + j * 10
            st = math.sin(t * 7 + j) * 6
            ln(td, [(x, y - 70), (x, y)], 10, K, 0.4, 520 + j)
            ln(td, [(x, y), (x - 8 + st, y + 30)], 5, K, 0.3, 530 + j)
            ln(td, [(x, y), (x + 8 - st, y + 30)], 5, K, 0.3, 540 + j)
            poly(td, chain(ell(x, y - 80, 48, 30, 0, 20, math.pi, 2 * math.pi)), R if j % 2 else B, 2, K, 0.4, 550 + j)
            ln(td, [(x, y - 80), (x, y - 50)], 2, K, 0.2, 560 + j)
        # rain streaks outside
        for (x, y, l, sp) in self.streaks:
            yy = (y + t * 1100 * sp) % H
            ln(td, [(x, yy), (x - 8, yy + l)], 1.4, (160, 40, 60, 180), 0.2, 0)
        img.paste(Image.alpha_composite(img, tl), (0, 0), winm)
        # drops sliding down the glass (inside the frame)
        for i, (x, y, sp) in enumerate(self.drops):
            yy = 320 + (y - 320 + t * 120 * sp) % 1080
            trail = [(x + math.sin((yy - q) * 0.03 + i) * 3, yy - q) for q in range(0, 80, 8)]
            ln(d, trail, 2, (90, 100, 220, 150), 0.2, 600 + i)
            poly(d, ell(x, yy, 7, 9), B, 1.6, K, 0.2, 620 + i)


class Exterior(Shot):
    """his building at night: one red window among the rest; the street goes on"""
    def __init__(self, dur):
        self.dur = dur
        r = np.random.RandomState(21)
        self.rain = [(r.uniform(0, W), r.uniform(0, H), r.uniform(40, 110), r.uniform(0.7, 1.4)) for _ in range(160)]
        self.flick = [(r.randint(0, 6), r.randint(0, 9), r.uniform(0, 6)) for _ in range(6)]
    def cell(self, c, rr):
        return (90 + c * 150, 140 + rr * 150)
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (540, 0), (540, 1500))
        stipple(img, FULL, 6000, K, 0.5, 1.6, 1200)
        r = np.random.RandomState(3)
        for c in range(6):
            for rr in range(9):
                x, y = self.cell(c, rr)
                fill = N2 if r.rand() < 0.75 else B
                if (c, rr) == (3, 5):
                    fill = R
                poly(d, [(x, y), (x + 110, y), (x + 110, y + 100), (x, y + 100)], fill, 3, K, 0.8, 1201 + c * 10 + rr)
                ln(d, [(x + 55, y), (x + 55, y + 100)], 2, K, 0.4, 1300 + c * 10 + rr)
                ln(d, [(x - 10, y + 112), (x + 120, y + 112)], 4, K, 0.4, 1400 + c * 10 + rr)
        # his window: a tiny figure silhouette inside
        x, y = self.cell(3, 5)
        poly(d, ell(x + 30, y + 58, 12, 12), K, 0, K, 0.3, 1500)
        poly(d, [(x + 14, y + 100), (x + 18, y + 72), (x + 42, y + 72), (x + 46, y + 100)], K, 0, K, 0.3, 1501)
        # street level
        poly(d, [(0, 1500), (1080, 1500), (1080, 1920), (0, 1920)], N2, 3, K, 0.8, 1502)
        grad(img, [(0, 1600), (1080, 1600), (1080, 1920), (0, 1920)], N4, N1, (540, 1600), (540, 1920))
        ln(d, [(0, 1600), (1080, 1600)], 4, K, 0.8, 1503)
        for i in range(6):
            ln(d, [(40 + i * 190, 1760), (140 + i * 190, 1760)], 5, B2, 0.4, 1504 + i)
        return img
    def anim(self, img, d, t, k):
        # a couple of other windows switch on/off: life carries on
        for (c, rr, ph) in self.flick:
            if (c, rr) == (3, 5): continue
            x, y = self.cell(c, rr)
            if math.sin(t * 0.9 + ph) > 0.4:
                poly(d, [(x + 3, y + 3), (x + 107, y + 3), (x + 107, y + 97), (x + 3, y + 97)], B2, 0, K, 0.3, 1600)
                ln(d, [(x + 55, y), (x + 55, y + 100)], 2, K, 0.4, 1601)
        for j, (sp, y) in enumerate([(320, 1700), (-260, 1820), (420, 1720)]):
            x = ((t + j * 1.7) * abs(sp)) % 1600 - 300
            if sp < 0: x = 1300 - x
            body = [(x, y), (x + 220, y), (x + 230, y - 44), (x + 175, y - 48), (x + 140, y - 86), (x + 55, y - 86), (x + 22, y - 48), (x - 6, y - 44)]
            poly(d, body, K, 2, K, 0.4, 1610 + j)
            for wx in (x + 44, x + 176):
                d.ellipse(sc([(wx - 20, y - 18), (wx + 20, y + 22)]), fill=N2, outline=K, width=3 * S)
            hx = x + 228 if sp > 0 else x - 4
            dx = 180 if sp > 0 else -180
            poly(d, [(hx, y - 34), (hx + dx, y - 70), (hx + dx, y + 10)], (232, 3, 6, 120), 0, K, 0, 1620 + j)
        for i in range(3):  # umbrellas along the pavement
            x = (i * 380 + t * (40 + i * 10)) % 1200 - 60
            ln(d, [(x, 1520), (x, 1596)], 10, K, 0.4, 1630 + i)
            poly(d, ell(x, 1515, 56, 34, 0, 20, math.pi, 2 * math.pi), R if i == 1 else B, 2, K, 0.4, 1640 + i)
        tl = layer(); td = ImageDraw.Draw(tl)
        for (x, y, l, sp) in self.rain:
            yy = (y + t * 1300 * sp) % H
            ln(td, [(x, yy), (x - 10, yy + l)], 1.4, (120, 120, 220, 150), 0.2, 0)
        img.alpha_composite(tl)



# ================================================================ v2: rig, story, scenes
ITAL = '/usr/share/fonts/truetype/crosextra/Caladea-Italic.ttf'
INTER = '/usr/share/fonts/opentype/inter/Inter-Regular.otf'
INTERB = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
if not os.path.exists(INTER): INTER = FONT
if not os.path.exists(INTERB): INTERB = FONTB

def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

def kf(t, keys):
    """eased keyframes: keys = [(time, value or tuple)]"""
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys[:-1], keys[1:]):
        if t <= t1:
            u = ease((t - t0) / (t1 - t0))
            if isinstance(v0, tuple): return tuple(a + (b - a) * u for a, b in zip(v0, v1))
            return v0 + (v1 - v0) * u
    return keys[-1][1]

def sobs(t, times, rise=0.14, fall=0.9):
    """sharp catch of breath then slow release, at given times"""
    v = 0.0
    for s0 in times:
        x = t - s0
        if 0 <= x < rise: v = max(v, ease(x / rise))
        elif rise <= x < rise + fall: v = max(v, 1 - ease((x - rise) / fall))
    return v

def breath(t, rate=0.28, amp=1.0):
    return math.sin(t * rate * 2 * math.pi) * amp

def pol(p, ang, r):
    a = math.radians(ang); return (p[0] + math.cos(a) * r, p[1] + math.sin(a) * r)

def capsule(p0, p1, w0, w1, n=10):
    ang = math.degrees(math.atan2(p1[1] - p0[1], p1[0] - p0[0]))
    out = [pol(p0, ang + 90 + 180 * i / n, w0 / 2) for i in range(n + 1)]
    out += [pol(p1, ang - 90 + 180 * i / n, w1 / 2) for i in range(n + 1)]
    return out

def limb(d, p0, p1, w0, w1, fill, line=K, lw=3, seed=0, folds=0, fold_col=None):
    poly(d, capsule(p0, p1, w0, w1), fill, lw, line, 0.8, seed)
    if folds:
        ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
        nx, ny = -math.sin(ang), math.cos(ang)
        r = np.random.RandomState(seed)
        for i in range(folds):
            u0 = r.uniform(0.15, 0.6); u1 = u0 + r.uniform(0.15, 0.35); off = r.uniform(-0.3, 0.3)
            w = (w0 + w1) / 2 * off
            a = (p0[0] + (p1[0] - p0[0]) * u0 + nx * w, p0[1] + (p1[1] - p0[1]) * u0 + ny * w)
            b = (p0[0] + (p1[0] - p0[0]) * u1 + nx * w * 0.6, p0[1] + (p1[1] - p0[1]) * u1 + ny * w * 0.6)
            ln(d, [a, b], max(1.2, lw * 0.5), fold_col or N3, 0.8, seed + i)

def hand(d, wrist, ang, k=1.0, curl=0.3, flip=1, col=R, lw=2.6, seed=0, thumb=0.3, spread=0.0):
    """side-on hand: wrist at `wrist`, pointing `ang` degrees; curl 0 open .. 1.6 fist"""
    def P(x, y):
        a = math.radians(ang); c, s = math.cos(a), math.sin(a); y *= flip
        return (wrist[0] + (x * c - y * s) * k, wrist[1] + (x * s + y * c) * k)
    palm = [P(-6, -20), P(30, -25), P(62, -22), P(66, 0), P(62, 22), P(30, 24), P(-6, 20)]
    poly(d, palm, col, lw, K, 0.5, seed)
    for i, (fy, L) in enumerate([(-17, 30), (-6, 33), (6, 31), (16, 25)]):
        a0 = (spread * (i - 1.5) * 8) * flip
        base = P(62, fy)
        a1 = ang + a0 + curl * 55 * flip
        m = pol(base, a1, L * 0.55 * k)
        a2 = a1 + curl * 60 * flip
        e = pol(m, a2, L * 0.5 * k)
        poly(d, capsule(base, m, 12 * k, 11 * k, 6), col, lw * 0.85, K, 0.3, seed + 10 + i)
        poly(d, capsule(m, e, 11 * k, 9.5 * k, 6), col, lw * 0.85, K, 0.3, seed + 20 + i)
    tb = P(10, -20)
    t1 = pol(tb, ang - flip * (55 - thumb * 50), 26 * k)
    t2 = pol(t1, ang - flip * (20 - thumb * 60), 22 * k)
    poly(d, capsule(tb, t1, 16 * k, 13 * k, 6), col, lw * 0.85, K, 0.3, seed + 30)
    poly(d, capsule(t1, t2, 13 * k, 11 * k, 6), col, lw * 0.85, K, 0.3, seed + 31)
    ln(d, [P(20, 4), P(44, 8)], max(1, lw * 0.5), K, 0.4, seed + 32)


# ---------------------------------------------------------------- the son's head (profile)
# local coords: drawn facing LEFT, neck top at (520, 1180); head ~700 units tall
FACE = chain(bez((470, 520), (400, 560), (370, 650), (362, 760)), bez((362, 760), (350, 790), (330, 830), (300, 880)),
             bez((300, 880), (282, 905), (292, 925), (325, 935)), bez((325, 935), (318, 950), (308, 962), (312, 975)),
             bez((312, 975), (318, 985), (316, 995), (310, 1003)), bez((310, 1003), (318, 1020), (330, 1030), (326, 1050)),
             bez((326, 1050), (330, 1090), (350, 1120), (400, 1130)), bez((400, 1130), (480, 1140), (560, 1100), (620, 1030)),
             [(700, 900), (720, 600)])
HAIR = chain(bez((340, 650), (350, 480), (520, 410), (680, 440)), bez((680, 440), (870, 470), (910, 700), (860, 900)),
             bez((860, 900), (830, 1000), (760, 1060), (690, 1050)), [(700, 900), (650, 770), (560, 730)],
             bez((560, 730), (480, 700), (430, 650), (410, 690)), [(380, 700)])

def son_head(d, img, neck, ang, k, dirn=-1, eye=1.0, brow=0.6, mouth=0.0, tears=(), lit=R, seed=0, hair_col=K, hatch_on=True):
    """neck: world point of the neck top. ang: degrees (+ = chin down/forward). k: scale (1 = 700 px head)."""
    a = math.radians(ang * (1 if dirn < 0 else -1)); c, s = math.cos(a), math.sin(a)
    def P(pts):
        out = []
        for x, y in pts:
            x, y = (x - 520), (y - 1180)
            x, y = x * c - y * s, x * s + y * c
            out.append((neck[0] + (-x if dirn > 0 else x) * k, neck[1] + y * k))
        return out
    lw = lambda w: max(1.3, w * k * 1.25)
    poly(d, P(FACE), lit, lw(3.6), K, 0.6, seed)
    if hatch_on and k > 0.28:
        hatch(img, P([(470, 1000), (620, 1030), (690, 900), (540, 930)]), 0.9, max(4, 9 * k * 1.3), lw(1.4), K, seed + 1)
    stipple(img, P([(360, 1040), (560, 1100), (600, 1010), (420, 1000)]), int(160 * k + 20), K, 0.4, max(0.6, 1.4 * k), seed + 2) if k > 0.25 else None
    poly(d, P(chain(bez((600, 840), (650, 800), (700, 840), (690, 920)), bez((690, 920), (680, 990), (630, 990), (615, 960)))), R2, lw(2.6), K, 0.4, seed + 3)
    ln(d, P(bez((625, 870), (660, 850), (670, 900), (640, 940))), lw(1.8), K, 0.3, seed + 4)
    poly(d, P(HAIR), hair_col, lw(3), K, 1.0, seed + 5)
    for i in range(9):   # strands + fringe falling on the forehead
        ln(d, P(bez((380 + i * 42, 520 + i * 6), (450 + i * 40, 500), (560 + i * 30, 560 + i * 20), (640 + i * 20, 640 + i * 30))), lw(1.2), N4, 0.6, seed + 6 + i)
    for i in range(4):
        x = 360 + i * 24
        poly(d, P([(x, 640), (x + 26, 640), (x + 4 + i * 4, 730 + i * 8)]), hair_col, lw(1.4), K, 0.3, seed + 20 + i)
    # brow: inner (front) end lifts with grief
    by = 752 - brow * 22
    ln(d, P(bez((370, by), (395, by - 8), (430, 742), (472, 752))), lw(5), K, 0.4, seed + 30)
    if brow > 0.3:
        ln(d, P(bez((380, 700), (390, 692), (405, 690), (420, 694))), lw(1.4), K, 0.3, seed + 31)
    # eye
    if eye > 0.15:
        o = eye
        poly(d, P(chain(bez((378, 800), (395, 798 - 10 * o), (425, 790 - 8 * o), (448, 796)), bez((448, 796), (430, 810 + 4 * o), (400, 812 + 4 * o), (378, 800)))), (240, 220, 230, 255), lw(1.8), K, 0.2, seed + 32)
        poly(d, P(ell(392, 802, 9, 10 * o + 1)), K, 0, K, 0.1, seed + 33)
        poly(d, P(ell(388, 798, 3, 3, 0, 10)), B2, 0, K, 0, seed + 99)  # wet glint
        ln(d, P(bez((378, 800), (395, 796 - 10 * o), (425, 788 - 8 * o), (450, 794))), lw(3.4), K, 0.3, seed + 34)
        ln(d, P(bez((384, 818), (400, 822), (420, 822), (440, 812))), lw(1.4), (64, 72, 196, 255), 0.2, seed + 35)  # wet lower lid
    else:
        ln(d, P(bez((376, 804), (400, 816), (430, 816), (462, 800))), lw(3.4), K, 0.3, seed + 36)
        for i in range(5):
            x = 384 + i * 17
            ln(d, P([(x, 812), (x - 6, 826)]), lw(1.8), K, 0.2, seed + 37 + i)
        ln(d, P(bez((392, 782), (410, 776), (430, 776), (450, 784))), lw(1.4), K, 0.3, seed + 43)
    ln(d, P(bez((440, 834), (450, 852), (462, 858), (470, 862))), lw(1.4), K, 0.3, seed + 44)
    ln(d, P(bez((340, 935), (365, 942), (378, 962), (370, 986))), lw(1.8), K, 0.3, seed + 45)
    ln(d, P(bez((322, 918), (330, 922), (338, 920), (342, 914))), lw(1.6), K, 0.2, seed + 46)
    # mouth: closed / trembling / open sob
    m = mouth
    if m < 0.15:
        ln(d, P(bez((312, 990), (330, 992), (345, 996), (356, 1000))), lw(2.2), K, 0.2, seed + 47)
    else:
        poly(d, P(chain(bez((312, 982 - 6 * m), (330, 980 - 8 * m), (350, 988), (360, 998)), bez((360, 998), (350, 1004 + 12 * m), (330, 1010 + 22 * m), (314, 1006 + 20 * m)))), K, lw(2), K, 0.2, seed + 48)
    ln(d, P(bez((330, 1040), (340, 1046), (352, 1046), (360, 1040))), lw(1.2), K, 0.2, seed + 49)
    # tears: (u along path 0..1, alpha)
    path = bez((436, 826), (430, 900), (410, 1000), (384, 1124))
    for (u, al) in tears:
        if al <= 0: continue
        i = max(1, int(min(u, 1) * (len(path) - 1)))
        ln(d, P(path[: i + 1]), lw(3), (104, 112, 240, int(200 * al)), 0.2, seed + 50)
        x, y = path[i]
        poly(d, P(ell(x, y, 7, 10)), (120, 130, 250, int(255 * al)), lw(1.4), K, 0.1, seed + 51)


# ---------------------------------------------------------------- the son's body rig (side view)
def son_body(d, img, J, cloth=K, rim=None, seed=0, near_arm=True, far_arm=True, head=None, hold_phone=None, k=1.0):
    """J: dict of joint points: hip, chest(neck base), neck, shF, elF, wrF, shN, elN, wrN, knF, anF, knN, anN, toeF, toeN.
       draws far limbs, torso, head, near limbs."""
    lw = 3 * k
    sl = (44, 50, 156, 255)   # cloth separation line (blue rim like the reference)
    # far leg
    limb(d, J['hip'], J['knF'], 96 * k, 76 * k, cloth, sl, lw, seed + 1, 2)
    limb(d, J['knF'], J['anF'], 74 * k, 50 * k, cloth, sl, lw, seed + 2, 2)
    poly(d, capsule(J['anF'], J['toeF'], 40 * k, 30 * k, 6), R2, lw, K, 0.4, seed + 3)
    if far_arm:
        limb(d, J['shF'], J['elF'], 58 * k, 50 * k, cloth, sl, lw, seed + 4, 2)
        limb(d, J['elF'], J['wrF'], 50 * k, 40 * k, cloth, sl, lw, seed + 5, 1)
        hand(d, J['wrF'], J.get('haF', math.degrees(math.atan2(J['wrF'][1] - J['elF'][1], J['wrF'][0] - J['elF'][0]))), 0.9 * k, J.get('curlF', 0.9), J.get('flipF', 1), R2, 2.4 * k, seed + 6)
    # torso (hoodie) as a bean between hip and chest
    hp, ch = J['hip'], J['chest']
    ang = math.degrees(math.atan2(ch[1] - hp[1], ch[0] - hp[0]))
    bulge = J.get('bulge', 0)
    back = [pol(hp, ang - 90, 64 * k), pol(((hp[0] + ch[0]) / 2, (hp[1] + ch[1]) / 2), ang - 90, (78 + bulge) * k), pol(ch, ang - 90, 66 * k)]
    front = [pol(ch, ang + 90, 52 * k), pol(((hp[0] + ch[0]) / 2, (hp[1] + ch[1]) / 2), ang + 90, 60 * k), pol(hp, ang + 90, 60 * k)]
    tor = chain(bez(pol(hp, ang + 180, 40 * k), back[0], back[1]), bez(back[1], back[2], pol(ch, ang, 34 * k)), bez(pol(ch, ang, 34 * k), front[0], front[1]), bez(front[1], front[2], pol(hp, ang + 180, 40 * k)))
    poly(d, tor, cloth, lw, sl, 1.0, seed + 7)
    for i in range(4):
        u = 0.2 + i * 0.2
        p = (hp[0] + (ch[0] - hp[0]) * u, hp[1] + (ch[1] - hp[1]) * u)
        ln(d, [pol(p, ang - 90, 50 * k), pol(pol(p, ang - 90, 10 * k), ang, 30 * k)], 1.4 * k, N3, 0.8, seed + 8 + i)
    if rim:  # light catching his back
        ln(d, chain(bez(back[0], back[1], back[2])), 4.5 * k, rim, 0.6, seed + 12)
    # hood bunched at the neck
    poly(d, ell(*pol(ch, ang - 90, 26 * k), 46 * k, 26 * k, math.radians(ang)), cloth, lw, sl, 0.6, seed + 13)
    limb(d, ch, J['neck'], 38 * k, 34 * k, R2, K, lw, seed + 14)
    if head: head()
    # near leg
    limb(d, J['hip'], J['knN'], 100 * k, 80 * k, cloth, sl, lw, seed + 15, 3)
    limb(d, J['knN'], J['anN'], 78 * k, 52 * k, cloth, sl, lw, seed + 16, 2)
    poly(d, capsule(J['anN'], J['toeN'], 42 * k, 32 * k, 6), R, lw, K, 0.4, seed + 17)
    ln(d, [pol(J['toeN'], 200, 10 * k), pol(J['toeN'], 250, 12 * k)], 1.4 * k, K, 0.2, seed + 18)
    if near_arm:
        limb(d, J['shN'], J['elN'], 62 * k, 54 * k, cloth, sl, lw, seed + 19, 2)
        limb(d, J['elN'], J['wrN'], 54 * k, 42 * k, cloth, sl, lw, seed + 20, 2)
        if hold_phone: hold_phone()
        hand(d, J['wrN'], J.get('haN', math.degrees(math.atan2(J['wrN'][1] - J['elN'][1], J['wrN'][0] - J['elN'][0]))), 1.0 * k, J.get('curlN', 0.8), J.get('flipN', 1), R, 2.6 * k, seed + 21, J.get('thumbN', 0.3))

def ik2(a, b, L1, L2, bend=1):
    """two-bone IK: from root a toward target b, returns the middle joint"""
    dx, dy = b[0] - a[0], b[1] - a[1]; D = min(math.hypot(dx, dy), L1 + L2 - 1e-3)
    base = math.atan2(dy, dx)
    cosA = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D); A_ = math.acos(max(-1, min(1, cosA)))
    ang = base - bend * A_
    return (a[0] + math.cos(ang) * L1, a[1] + math.sin(ang) * L1)

def sit_pose(hip, k, lean=0.0, head_up=0.0, phone_up=0.0, t=0.0, sob=0.0):
    """sitting on the floor against the bed, facing LEFT, knees up. returns joints"""
    br = breath(t, 0.25, 1) * 3 * k
    tor_ang = math.radians(-78 - lean * 8 + sob * 3)
    chest = (hip[0] + math.cos(tor_ang) * 250 * k, hip[1] + math.sin(tor_ang) * 250 * k - br - sob * 8 * k)
    neck = pol(chest, -110 + 60 * (1 - head_up) * 0.6, 40 * k)
    J = dict(hip=hip, chest=chest, neck=neck)
    J['shN'] = pol(chest, 100, 26 * k); J['shF'] = pol(chest, -60, 10 * k)
    J['knN'] = (hip[0] - 190 * k, hip[1] - 170 * k); J['knF'] = (hip[0] - 170 * k, hip[1] - 150 * k)
    J['anN'] = (hip[0] - 270 * k, hip[1] + 20 * k); J['anF'] = (hip[0] - 230 * k, hip[1] + 26 * k)
    J['toeN'] = (J['anN'][0] - 60 * k, J['anN'][1] + 6 * k); J['toeF'] = (J['anF'][0] - 56 * k, J['anF'][1] + 6 * k)
    # far arm wraps the knees
    J['wrF'] = (J['knF'][0] + 20 * k, J['knF'][1] + 40 * k)
    J['elF'] = ik2(J['shF'], J['wrF'], 150 * k, 140 * k, -1)
    J['haF'] = 160; J['curlF'] = 1.1; J['flipF'] = -1
    # near arm: phone at the ear (phone_up=1) or resting on the knee (0)
    ear = pol(neck, -100, 120 * k)
    rest = (J['knN'][0] + 10 * k, J['knN'][1] - 20 * k)
    w = (rest[0] + (ear[0] + 40 * k - rest[0]) * phone_up, rest[1] + (ear[1] + 40 * k - rest[1]) * phone_up)
    J['wrN'] = w
    J['elN'] = ik2(J['shN'], w, 150 * k, 140 * k, 1 if phone_up > 0.5 else -1)
    J['haN'] = -100 * phone_up + 170 * (1 - phone_up); J['curlN'] = 0.9; J['flipN'] = 1 if phone_up > 0.5 else -1
    J['bulge'] = br * 0.6 + sob * 6
    return J


# ---------------------------------------------------------------- the room (eye level), now and in memory
DOOR = [(110, 430), (440, 430), (440, 1290), (110, 1290)]
WIN = [(620, 380), (990, 380), (990, 900), (620, 900)]

def room_static(memory=False):
    img = layer(N1); d = ImageDraw.Draw(img)
    grad(img, FULL, N3, N1, (560, 300), (300, 1300))
    # wall: faint wallpaper stripes, skirting
    for i in range(16):
        x = 30 + i * 70
        ln(d, [(x, 0), (x + 4, 1290)], 1.2, N2, 1.4, 2000 + i)
    stipple(img, FULL, 6000, K, 0.5, 1.6, 2001)
    poly(d, [(0, 1270), (1080, 1270), (1080, 1300), (0, 1300)], K, 2, K, 0.6, 2002)
    # floor
    grad(img, [(0, 1300), (1080, 1300), (1080, 1920), (0, 1920)], N3, N1, (540, 1300), (540, 1920))
    for i in range(-6, 16):
        ln(d, [(540 + i * 30, 1300), (540 + i * 150, 1920)], 1.6, K, 1.0, 2003 + i)
    for j in range(5):
        y = 1300 + (j + 1) ** 1.7 * 26
        ln(d, [(0, y), (1080, y)], 1.2, K, 1.0, 2030 + j)
    # door: open into the hallway
    hall = [(130, 450), (420, 450), (420, 1290), (130, 1290)]
    if memory:
        grad(img, hall, (210, 200, 160, 255), (90, 80, 60, 255), (275, 450), (275, 1290))
    else:
        grad(img, hall, (12, 8, 16, 255), (4, 2, 6, 255), (275, 450), (275, 1290))
    poly(d, [(130, 1150), (420, 1150), (420, 1290), (130, 1290)], (0, 0, 0, 90), 0, K, 0, 2040)
    poly(d, DOOR, None, 20, K, 0.8, 2041)
    poly(d, [(420, 440), (520, 470), (520, 1270), (420, 1290)], N2, 3, K, 0.8, 2042)  # door leaf swung open
    poly(d, ell(500, 860, 8, 12), B, 2, K, 0.2, 2043)
    for i in range(3):
        ln(d, [(440 + i * 24, 520), (440 + i * 24, 1240)], 1.4, K, 1.0, 2044 + i)
    # window with rain light
    grad(img, WIN, R if not memory else (200, 190, 150, 255), R3 if not memory else (120, 110, 80, 255), (800, 380), (800, 900))
    r = np.random.RandomState(7)
    for i in range(8):
        x0 = 640 + i * 46; h_ = r.uniform(60, 220)
        d.rectangle(sc([(x0, 900 - h_), (x0 + 38, 900)]), fill=R3 if not memory else (110, 100, 70, 255))
    poly(d, WIN, None, 18, K, 0.6, 2050)
    ln(d, [(805, 380), (805, 900)], 12, K, 0.4, 2051)
    ln(d, [(620, 640), (990, 640)], 10, K, 0.4, 2052)
    poly(d, [(590, 900), (1020, 900), (1040, 935), (570, 935)], N4, 3, K, 0.6, 2053)
    # framed photo of her on the wall between door and window
    poly(d, [(520, 560), (600, 560), (600, 660), (520, 660)], K, 3, K, 0.4, 2054)
    t = layer(); td = ImageDraw.Draw(t)
    mother_portrait(td, t, 560, 600, 0.22, skin=B, hair=K, seed=2055)
    m = mask_of([(528, 568), (592, 568), (592, 652), (528, 652)])
    t.putalpha(Image.fromarray(np.minimum(np.array(t.getchannel('A')), np.array(m))))
    img.alpha_composite(t)
    # her chair under the window with the shawl
    poly(d, [(700, 960), (900, 960), (905, 1290), (695, 1290)], N2, 3, K, 0.8, 2060)  # back
    poly(d, [(660, 1180), (950, 1180), (980, 1260), (640, 1260)], N3, 3, K, 0.8, 2061)  # seat
    for x in (660, 950):
        ln(d, [(x, 1260), (x + (-10 if x < 800 else 10), 1420)], 10, K, 0.4, 2062 + x)
    sh = chain(bez((690, 960), (780, 940), (850, 950), (910, 970)), bez((910, 970), (930, 1080), (940, 1150), (960, 1240)), bez((960, 1240), (900, 1256), (840, 1250), (800, 1240)), [(760, 1100), (700, 1060)])
    poly(d, sh, R2, 3, K, 1.0, 2065)
    for i in range(6):
        poly(d, ell(930 + i * 5, 1000 + i * 40, 10, 14, 0.3), B, 1.6, K, 0.3, 2066 + i)
    for i in range(5):
        ln(d, bez((720 + i * 40, 965), (740 + i * 40, 1040), (760 + i * 36, 1120), (790 + i * 30, 1240)), 1.4, K, 1.0, 2075 + i)
    # the bed along the bottom right
    bed = [(380, 1420), (1080, 1380), (1080, 1720), (360, 1760)]
    poly(d, [(360, 1260), (430, 1240), (430, 1430), (360, 1450)], K, 3, K, 0.6, 2080)   # bed post
    poly(d, bed, N4, 3, K, 1.0, 2081)
    poly(d, [(360, 1760), (1080, 1720), (1080, 1800), (360, 1840)], N2, 3, K, 0.8, 2082)
    hatch(img, [(360, 1760), (1080, 1720), (1080, 1800), (360, 1840)], 0.05, 9, 1.4, K, 2083)
    for i in range(6):
        ln(d, bez((420 + i * 110, 1420), (430 + i * 110, 1520), (410 + i * 112, 1640), (430 + i * 108, 1750)), 1.6, K, 1.6, 2084 + i)
    poly(d, ell(980, 1440, 120, 54, -0.05), B, 3, K, 1.0, 2090)  # pillow
    # nightstand + lamp (right edge)
    if not memory:
        # red window light on the floor and bed
        lp = [(600, 935), (1010, 935), (1080, 1600), (420, 1700)]
        lit = img.copy(); a = np.array(lit).astype(np.int16); lum = a[..., :3].mean(-1)
        red = np.zeros_like(a); red[..., 0] = np.clip(50 + lum * 3.0, 0, 232); red[..., 1] = 3; red[..., 2] = 8; red[..., 3] = 255
        red[lum < 14] = (9, 4, 8, 255)
        m = mask_of(lp).filter(ImageFilter.GaussianBlur(14 * S))
        m = Image.fromarray((np.array(m).astype(np.float32) * 0.85).astype(np.uint8))
        img.paste(Image.fromarray(red.astype(np.uint8), 'RGBA'), (0, 0), m)
        dd = ImageDraw.Draw(img)
        ln(dd, [(805, 935), (760, 1650)], 14, K, 1.0, 2095)   # mullion shadow
    return img

def memory_grade(arr):
    """flashbacks: everything turns to one faded blue"""
    f = arr.astype(np.float32)
    lum = (f[..., 0] * 0.45 + f[..., 1] * 0.35 + f[..., 2] * 0.2) / 255
    lum = np.clip(lum * 1.25, 0, 1)[..., None]
    lo = np.array([8, 8, 24], np.float32); mid = np.array([46, 54, 170], np.float32); hi = np.array([180, 190, 250], np.float32)
    out = np.where(lum < 0.5, lo + (mid - lo) * (lum / 0.5), mid + (hi - mid) * ((lum - 0.5) / 0.5))
    # keep strong reds as a faint memory of colour
    redmask = ((f[..., 0] > 150) & (f[..., 1] < 40))[..., None]
    out = np.where(redmask, out * 0.5 + np.array([200, 20, 30], np.float32) * 0.5, out)
    return np.clip(out, 0, 255).astype(np.uint8)

def subtitle(d, s, t, t0, t1, col, y=1730, size=58):
    if not (t0 <= t <= t1) or not s: return
    a = min(1, (t - t0) / 0.35, (t1 - t) / 0.35)
    n = len(s) if t - t0 > 0.05 * len(s) else int((t - t0) / 0.05)  # appears as it is spoken
    shown = s[:max(1, n)]
    c = col[:3] + (int(255 * max(0, a)),)
    f = ImageFont.truetype(ITAL, int(size * S))
    w_ = f.getlength(s)
    x0 = 540 * S - w_ / 2
    d.text((x0 + 3 * S, y * S + 3 * S), shown, font=f, fill=(0, 0, 0, int(200 * max(0, a))))
    d.text((x0, y * S), shown, font=f, fill=c)


# ---------------------------------------------------------------- mother and the boy (memory)
def mother_standing(d, img, foot, k, t, smile=1.0, offer=1.0, turn=0.0, seed=0):
    """front view in a sari, holding a plate of food"""
    cx, fy = foot
    def P(pts): return [(cx + x * k, fy + y * k) for x, y in pts]
    lw = 3 * k
    sway = breath(t, 0.3) * 3
    # sari body
    body = chain(bez((-90, -560), (-120, -400), (-120, -200), (-110, 0)), [(110, 0)], bez((110, 0), (120, -200), (115, -400), (90, -560)))
    poly(d, P(body), N4, lw, K, 1.0, seed)
    for i in range(7):   # pleats
        x = -50 + i * 16
        ln(d, P(bez((x, -260), (x - 4, -160), (x + 4, -80), (x - 2, 0))), 1.6 * k, K, 0.8, seed + 1 + i)
    ln(d, P(bez((-110, -30), (-40, -20), (40, -20), (110, -30))), 5 * k, B2, 0.6, seed + 9)   # border
    # blouse + midriff
    poly(d, P([(-92, -560), (92, -560), (96, -470), (-96, -470)]), R2, lw, K, 0.6, seed + 10)
    # pallu across chest and over the left shoulder
    poly(d, P(chain(bez((-96, -480), (-20, -520), (60, -600), (96, -640)), [(110, -560)], bez((110, -560), (40, -440), (-20, -330), (-80, -260)), [(-110, -300)])), B, lw, K, 1.0, seed + 11)
    for i in range(4):
        ln(d, P(bez((-80 + i * 40, -330 - i * 40), (-40 + i * 34, -400 - i * 40), (0 + i * 30, -470 - i * 30), (40 + i * 20, -560 - i * 16))), 1.4 * k, K, 0.8, seed + 12 + i)
    # shoulders, neck, head
    poly(d, P(chain(bez((-100, -560), (-110, -630), (-60, -650), (-20, -660)), [(20, -660)], bez((20, -660), (60, -650), (110, -630), (100, -560)))), R2, lw, K, 0.6, seed + 16)
    poly(d, P([(-22, -700), (22, -700), (26, -650), (-26, -650)]), R, lw, K, 0.4, seed + 17)
    hx, hy = cx + sway * k * 0.5, fy - 790 * k
    # head (front) using the portrait drawing at scale
    t2 = layer(); td = ImageDraw.Draw(t2)
    mother_portrait(td, t2, hx / 1, hy, 0.85 * k, skin=R, hair=K, bg=N4, seed=seed + 20)
    # clip off the portrait's own shoulders
    m = mask_of([(hx - 120 * k, hy - 160 * k), (hx + 120 * k, hy - 160 * k), (hx + 120 * k, hy + 96 * k), (hx - 120 * k, hy + 96 * k)])
    t2.putalpha(Image.fromarray(np.minimum(np.array(t2.getchannel('A')), np.array(m))))
    t2 = place(t2, (hx, hy + 80 * k), math.radians(-turn * 10), 1.0)
    img.alpha_composite(t2)
    if smile < 0.6:   # smile fades: draw a flatter mouth over the portrait smile
        poly(d, [(hx - 30 * k, hy + 45 * k), (hx + 30 * k, hy + 45 * k), (hx + 30 * k, hy + 72 * k), (hx - 30 * k, hy + 72 * k)], R, 0, K, 0, seed + 30)
        ln(d, bez((hx - 22 * k, hy + 62 * k), (hx - 8 * k, hy + 64 * k - smile * 8 * k), (hx + 8 * k, hy + 64 * k - smile * 8 * k), (hx + 22 * k, hy + 62 * k)), 2.4 * k, K, 0.2, seed + 31)
    # arms forward holding a steel plate
    py_ = fy - (430 + offer * 40) * k
    for sx in (-1, 1):
        sh = (cx + sx * 92 * k, fy - 600 * k)
        el = (cx + sx * 112 * k, fy - 470 * k)
        wr = (cx + sx * 60 * k, py_ + 10 * k)
        limb(d, sh, el, 40 * k, 34 * k, R2, K, lw, seed + 40 + sx)
        limb(d, el, wr, 34 * k, 28 * k, R, K, lw, seed + 42 + sx)
        ln(d, [pol(wr, -90, 14 * k), pol(wr, 90, 14 * k)], 6 * k, B2, 0.3, seed + 44 + sx)  # bangles
    poly(d, P(ell(0, (py_ - fy) / k, 120, 30)), (170, 176, 220, 255), lw, K, 0.6, seed + 50)
    poly(d, P(ell(0, (py_ - fy) / k - 6, 96, 20)), (130, 136, 200, 255), 1.6 * k, K, 0.4, seed + 51)
    for i, (x, c) in enumerate([(-50, R2), (0, (240, 220, 160, 255)), (46, R3)]):
        poly(d, P(ell(x, (py_ - fy) / k - 12, 26, 12)), c, 1.6 * k, K, 0.4, seed + 52 + i)
    for i in range(3):   # steam
        x = -30 + i * 30
        ln(d, P(bez((x, (py_ - fy) / k - 30), (x + 14 * math.sin(t * 3 + i), (py_ - fy) / k - 70), (x - 14, (py_ - fy) / k - 110), (x + 6 * math.sin(t * 2 + i), (py_ - fy) / k - 150))), 2 * k, (200, 210, 255, 160), 0.4, seed + 60 + i)
    for sx in (-1, 1):   # hands under the plate
        poly(d, P(ell(sx * 70, (py_ - fy) / k + 18, 26, 14)), R, 2 * k, K, 0.3, seed + 70 + sx)


def boy_on_bed(d, img, k, t, wave=0.0, seed=0):
    """the son, younger, lying on his stomach on the bed with laptop and headphones, waving her off"""
    hip = (820, 1450)
    chest = (560, 1400)
    lw = 3 * k
    sl = N4
    limb(d, hip, (1000, 1440), 90, 70, K, sl, lw, seed + 1, 2)   # legs
    limb(d, (1000, 1440), (1060, 1330 + math.sin(t * 2.6) * 14), 66, 50, K, sl, lw, seed + 2, 1)  # one foot idly swinging
    poly(d, chain(bez((hip[0] + 30, hip[1] + 40), (700, 1490), (600, 1470), (chest[0] - 40, chest[1] + 40)), bez((chest[0] - 40, chest[1] + 40), (chest[0] - 60, chest[1] - 30), (chest[0] + 20, chest[1] - 70), (700, 1380)), bez((700, 1380), (780, 1390), (hip[0] + 40, 1400), (hip[0] + 30, hip[1] + 40))), (60, 30, 40, 255), lw, K, 1.0, seed + 3)  # t-shirt
    # laptop open in front of him on the bed
    poly(d, [(300, 1420), (470, 1408), (480, 1440), (300, 1452)], (150, 150, 170, 255), lw, K, 0.4, seed + 4)
    poly(d, [(310, 1418), (300, 1270), (450, 1262), (470, 1408)], (60, 62, 90, 255), lw, K, 0.4, seed + 5)
    poly(d, [(318, 1400), (312, 1282), (446, 1276), (460, 1396)], (190, 200, 240, 255), 2, K, 0.3, seed + 6)
    # head propped, facing the laptop (left), headphones on
    neck = (520, 1360)
    son_head(d, img, neck, 18, 0.2, -1, eye=1.0, brow=0.0, mouth=0.0, lit=R, seed=seed + 7, hatch_on=False)
    hc = (neck[0] + 30, neck[1] - 120)
    ln(d, ell(hc[0] + 10, hc[1] + 20, 70, 90, 0, 30, math.pi * 1.1, math.pi * 1.95), 9, K, 0.4, seed + 8)
    poly(d, ell(hc[0] + 40, hc[1] + 48, 22, 30), (40, 40, 60, 255), 2.4, K, 0.3, seed + 9)
    # elbow on the bed, forearm up; the wave-off hand raised toward the door
    sh = (600, 1390)
    el = (470, 1450)
    wr = (el[0] - 30 + wave * 10, el[1] - 120 - wave * 70)
    limb(d, sh, el, 52, 44, (60, 30, 40, 255), K, lw, seed + 10)
    limb(d, el, wr, 44, 36, R2, K, lw, seed + 11)
    hand(d, wr, -100 - wave * 25 + math.sin(t * 9) * 12 * wave, 0.9, 0.15 + (1 - wave) * 0.5, -1, R, 2.4, seed + 12, 0.5, spread=wave)


# ---------------------------------------------------------------- shots
class Voicemail(Shot):
    """close: his hand, the phone, her last voicemail. thumb finds play."""
    def __init__(self, dur, calling=False, mode=None):
        self.dur = dur; self.calling = calling
        self.mode = mode or ('calling' if calling else 'vm')
        r = np.random.RandomState(31)
        self.wave = r.uniform(0.15, 1, 60) * np.hanning(60) ** 0.3
    def static(self):
        img = layer(K); d = ImageDraw.Draw(img)
        grad(img, FULL, (24, 14, 28, 255), (6, 3, 6, 255), (540, 0), (540, 1920))
        r = np.random.RandomState(3)
        for i in range(70):
            x = r.uniform(0, W)
            ln(d, [(x, 0), (x + r.uniform(-30, 30), H)], r.uniform(1, 4), (30, 16, 32, 255), 6, i)
        return img
    def anim(self, img, d, t, k):
        trem = math.sin(t * 9.1) * 0.8 + math.sin(t * 5.3) * 1.2 + breath(t, 0.3, 3)
        ang = -0.06 + math.sin(t * 1.3) * 0.006
        cx, cy = 560, 860 + trem
        pw, ph = 470, 940
        body = xf([(cx - pw / 2, cy - ph / 2), (cx + pw / 2, cy - ph / 2), (cx + pw / 2, cy + ph / 2), (cx - pw / 2, cy + ph / 2)], cx, cy, ang)
        # palm + fingers behind the phone (left edge) and on the right edge
        poly(d, chain(bez((150, 1920), (130, 1660), (170, 1460), (290, 1340)), bez((290, 1340), (380, 1300), (470, 1330), (520, 1400)), bez((520, 1400), (560, 1520), (560, 1700), (580, 1920))), R, 3.6, K, 1.0, 3100, 0, trem)
        hatch(img, [(150, 1920), (150, 1660), (220, 1560), (300, 1920)], 1.2, 10, 1.6, K, 3101)
        ln(d, bez((330, 1500), (380, 1600), (400, 1720), (410, 1920)), 2.2, K, 1.0, 3099)
        for i in range(4):  # fingertips wrapping the right edge
            y = cy - 120 + i * 120
            p = xf([(cx + pw / 2 - 10, y)], cx, cy, ang)[0]
            poly(d, capsule((p[0] - 20, p[1]), (p[0] + 46, p[1] + 10), 60, 52, 8), R, 3, K, 0.6, 3102 + i)
            poly(d, ell(p[0] + 34, p[1] + 6, 16, 22, 0.2), R2, 2, K, 0.3, 3106 + i)
        d.polygon(sc(xf(body, cx, cy, 0, 1, 14, 18)), fill=R4)
        poly(d, body, K, 5, K, 0.5, 3110)
        scr = xf([(cx - pw / 2 + 22, cy - ph / 2 + 30), (cx + pw / 2 - 22, cy - ph / 2 + 30), (cx + pw / 2 - 22, cy + ph / 2 - 30), (cx - pw / 2 + 22, cy + ph / 2 - 30)], cx, cy, ang)
        grad(img, scr, (40, 44, 130, 255), (12, 12, 40, 255), (cx, cy - ph / 2), (cx, cy + ph / 2))
        # UI
        ui = Image.new('RGBA', (420 * S, 880 * S), (0, 0, 0, 0)); u = ImageDraw.Draw(ui)
        def tx(x, y, s, sz, col=(230, 232, 255, 255), f=INTER, anchor='la'): u.text((x * S, y * S), s, fill=col, font=ImageFont.truetype(f, int(sz * S)), anchor=anchor)
        tx(210, 40, '9:12', 30, (230, 232, 255, 255), INTERB, 'ma')
        if self.mode == 'incoming':
            self._incoming(u, tx, t)
        elif not self.calling:
            tx(30, 120, 'Voicemail', 40, (230, 232, 255, 255), INTERB)
            u.ellipse([150 * S, 210 * S, 270 * S, 330 * S], fill=(60, 64, 170, 255))
            tx(210, 270, 'M', 56, (230, 232, 255, 255), INTERB, 'mm')
            tx(210, 370, 'Ma', 44, (240, 240, 255, 255), INTERB, 'ma')
            tx(210, 430, 'Sunday, 9:12 PM', 24, (150, 156, 230, 255), INTER, 'ma')
            play_t = 1.0
            prog = 0 if t < play_t else min(1, (t - play_t) / 9.0)
            for i, v in enumerate(self.wave):
                x = 40 + i * 5.7; h_ = v * 70 * (1 + 0.25 * math.sin(t * 14 + i) if t > play_t else 1)
                col = (232, 3, 6, 255) if i / 60 < prog else (110, 116, 210, 255)
                u.rectangle([x * S, (560 - h_ / 2) * S, (x + 3.2) * S, (560 + h_ / 2) * S], fill=col)
            secs = int(prog * 14)
            tx(40, 620, f'0:{secs:02d}', 24, (150, 156, 230, 255)); tx(380, 620, '0:14', 24, (150, 156, 230, 255), INTER, 'ra')
            # play/pause button
            on = t > play_t
            u.ellipse([160 * S, 690 * S, 260 * S, 790 * S], fill=(232, 3, 6, 255) if on else (230, 232, 255, 255))
            if on:
                u.rectangle([195 * S, 720 * S, 205 * S, 760 * S], fill=K); u.rectangle([215 * S, 720 * S, 225 * S, 760 * S], fill=K)
            else:
                u.polygon([(198 * S, 718 * S), (198 * S, 762 * S), (234 * S, 740 * S)], fill=K)
            if play_t <= t < play_t + 0.2:
                u.ellipse([140 * S, 670 * S, 280 * S, 810 * S], outline=(232, 3, 6, 200), width=6 * S)
        else:
            dots = '.' * (1 + int(t * 2) % 3)
            ended = t > self.dur - 1.0
            u.ellipse([130 * S, 180 * S, 290 * S, 340 * S], fill=(60, 64, 170, 255))
            tx(210, 260, 'M', 72, (230, 232, 255, 255), INTERB, 'mm')
            if not ended:
                for rr in range(3):   # ringing pulses
                    q = ((t * 0.9 + rr / 3) % 1)
                    a = int(180 * (1 - q))
                    u.ellipse([(210 - 80 - q * 120) * S, (260 - 80 - q * 120) * S, (210 + 80 + q * 120) * S, (260 + 80 + q * 120) * S], outline=(110, 116, 230, a), width=3 * S)
            tx(210, 400, 'Ma', 52, (240, 240, 255, 255), INTERB, 'ma')
            tx(210, 470, 'Call ended' if ended else 'calling' + dots, 28, (232, 3, 6, 255) if ended else (150, 156, 230, 255), INTER, 'ma')
            u.ellipse([160 * S, 690 * S, 260 * S, 790 * S], fill=(232, 3, 6, 255))
            u.rectangle([185 * S, 735 * S, 235 * S, 748 * S], fill=K)
        src = [(0, 0), (420 * S, 0), (420 * S, 880 * S), (0, 880 * S)]
        dst = sc(scr)
        img.alpha_composite(ui.transform(img.size, Image.PERSPECTIVE, _persp(dst, src), Image.BICUBIC))
        # thumb: reaches over to the play button and presses
        if self.mode == 'vm':
            reach = kf(t, [(0, 0.0), (0.3, 0.0), (0.9, 1.0), (1.0, 1.08), (1.3, 1.0), (2.0, 0.3), (self.dur, 0.25)])
        elif self.mode == 'incoming':
            reach = kf(t, [(0, 0.0), (0.6, 0.0), (1.2, 1.0), (1.3, 1.08), (1.6, 1.0), (2.4, 0.3), (self.dur, 0.25)])
        else:
            reach = kf(t, [(0, 0.2), (self.dur - 1.4, 0.2), (self.dur - 1.0, 1.0), (self.dur - 0.7, 0.4)])
        bu = 110 if self.mode == 'incoming' else 210
        def scrpt(uu, vv):
            return (scr[0][0] + (scr[1][0] - scr[0][0]) * uu / 420 + (scr[3][0] - scr[0][0]) * vv / 880,
                    scr[0][1] + (scr[1][1] - scr[0][1]) * uu / 420 + (scr[3][1] - scr[0][1]) * vv / 880)
        base = (240, 1340 + trem)
        tip_rest = (300, 1260 + trem); tip_go = scrpt(bu, 760)
        tip_go = (tip_go[0] - 10, tip_go[1] - 20 + (reach - 1) * 40 if reach > 1 else tip_go[1] - 20)
        tip = (tip_rest[0] + (tip_go[0] - tip_rest[0]) * min(reach, 1), tip_rest[1] + (tip_go[1] - tip_rest[1]) * min(reach, 1))
        mid = ik2(base, tip, 150, 140, 1)
        poly(d, capsule(base, mid, 96, 82, 10), R, 3.4, K, 0.6, 3120)
        poly(d, capsule(mid, tip, 82, 66, 10), R, 3.4, K, 0.6, 3121)
        a_ = math.degrees(math.atan2(tip[1] - mid[1], tip[0] - mid[0]))
        poly(d, ell(*pol(tip, a_ - 170, 14), 24, 16, math.radians(a_)), R2, 2.2, K, 0.3, 3122)
        ln(d, [pol(mid, a_ + 90, 30), pol(mid, a_ + 60, 40)], 2, K, 0.3, 3123)
        # her words
        if self.mode == 'vm':
            subtitle(d, '"Beta... did you eat?"', t, 1.2, self.dur, (200, 206, 255, 255), 1640)
        elif self.mode == 'incoming':
            subtitle(d, '"Not now, Ma."', t, 1.5, self.dur, (255, 120, 120, 255), 1640)
    def _incoming(self, u, tx, t):
        declined = t > 1.3
        u.ellipse([130 * S, 180 * S, 290 * S, 340 * S], fill=(60, 64, 170, 255))
        tx(210, 260, 'M', 72, (230, 232, 255, 255), INTERB, 'mm')
        if not declined:
            for rr in range(3):
                q = ((t * 1.2 + rr / 3) % 1); a = int(180 * (1 - q))
                u.ellipse([(130 - q * 120) * S, (180 - q * 120) * S, (290 + q * 120) * S, (340 + q * 120) * S], outline=(110, 116, 230, a), width=3 * S)
        tx(210, 400, 'Ma', 52, (240, 240, 255, 255), INTERB, 'ma')
        tx(210, 470, 'Call declined' if declined else 'incoming call', 28, (232, 3, 6, 255) if declined else (150, 156, 230, 255), INTER, 'ma')
        if not declined:
            u.ellipse([60 * S, 690 * S, 160 * S, 790 * S], fill=(232, 3, 6, 255)); u.rectangle([85 * S, 735 * S, 135 * S, 748 * S], fill=K)
            u.ellipse([260 * S, 690 * S, 360 * S, 790 * S], fill=(110, 116, 230, 255)); u.rectangle([285 * S, 735 * S, 335 * S, 748 * S], fill=K); u.rectangle([304 * S, 716 * S, 317 * S, 767 * S], fill=K)
            tx(110, 805, 'Decline', 20, (200, 206, 255, 255), INTER, 'ma'); tx(310, 805, 'Accept', 20, (200, 206, 255, 255), INTER, 'ma')
        if 1.2 <= t < 1.45:
            u.ellipse([40 * S, 670 * S, 180 * S, 810 * S], outline=(232, 3, 6, 200), width=6 * S)
    def post(self, arr, t):
        if self.mode == 'incoming':
            return memory_grade(arr)
        if self.calling and t > self.dur - 0.5:
            f = max(0.0, (self.dur - t) / 0.5)
            arr = (arr.astype(np.uint16) * int(f * 256) >> 8).astype(np.uint8)
        return arr


class RoomNow(Shot):
    """wide: the same room. he sits on the floor against the bed, phone at his ear."""
    def __init__(self, dur, mode='listen'):
        self.dur = dur; self.mode = mode
        r = np.random.RandomState(44)
        self.drops = [(r.uniform(630, 980), r.uniform(390, 890), r.uniform(0.4, 1.0)) for _ in range(22)]
    def static(self): return room_static(False)
    def anim(self, img, d, t, k):
        for i, (x, y, sp) in enumerate(self.drops):   # rain on the window
            yy = 390 + (y - 390 + t * 90 * sp) % 500
            ln(d, [(x, yy - 30), (x + 1, yy)], 2, (120, 10, 20, 200), 0.2, 4000 + i)
            d.ellipse(sc([(x - 3, yy - 3), (x + 3, yy + 4)]), fill=(255, 120, 120, 200))
        if self.mode == 'listen':
            pu = kf(t, [(0, 1.0), (self.dur - 1.6, 1.0), (self.dur - 0.4, 0.0)])
            hu = kf(t, [(0, 0.1), (self.dur, 0.0)])
            sob = sobs(t, [1.2, 2.9, 3.4])
        else:   # looks up at the empty doorway
            pu = 0.0
            hu = kf(t, [(0, 0.0), (0.8, 0.0), (2.4, 1.0)])
            sob = sobs(t, [3.0])
        J = sit_pose((720, 1830), 1.0, 0.3, hu, pu, t, sob)
        def head():
            son_head(d, img, J['neck'], 22 - hu * 40 + sob * 4, 0.34, -1, eye=kf(t, [(0, 0.2), (1, 0.6)]) if self.mode == 'look' else 0.1,
                     brow=0.8, mouth=0.3 if sob > 0.3 else 0.0, lit=R, seed=4100, hatch_on=False)
        def phone():
            if pu > 0.05:
                a_ = math.radians(-60)
                p = J['wrN']
                poly(d, xf([(p[0] - 24, p[1] - 90), (p[0] + 24, p[1] - 90), (p[0] + 24, p[1] + 16), (p[0] - 24, p[1] + 16)], p[0], p[1], -0.5), K, 2.4, N4, 0.2, 4200)
        son_body(d, img, J, K, R, 4300, head=head, hold_phone=phone, k=1.0)
        if self.mode == 'listen':
            subtitle(d, '"...call me when you are free, okay?"', t, 0.2, self.dur - 1.0, (200, 206, 255, 255), 1700, 50)


class RoomMemory(Shot):
    """the same frame, a year ago, in blue: she brings him food. 'later, ma.'"""
    def __init__(self, dur): self.dur = dur
    def static(self): return room_static(True)
    def anim(self, img, d, t, k):
        offer = kf(t, [(0, 0.0), (0.6, 1.0), (1.8, 1.0), (2.5, 0.2)])
        smile = kf(t, [(0, 1.0), (1.5, 1.0), (2.1, 0.2)])
        wave = kf(t, [(0, 0.0), (0.7, 0.0), (1.0, 1.0), (1.9, 1.0), (2.3, 0.0)])
        step = kf(t, [(0, 0.0), (2.4, 0.0), (self.dur, 1.0)])
        mother_standing(d, img, (275 - step * 30, 1290), 0.9 - step * 0.05, t, smile, offer, step, 4500)
        bl = layer(); bd = ImageDraw.Draw(bl)
        boy_on_bed(bd, bl, 1.0, t, wave, 4600)
        img.alpha_composite(place(bl, (700, 1420), 0.0, 1.35, (700, 1520)))
        subtitle(d, '"Later, Ma. I\'m busy."', t, 0.8, 2.4, (255, 120, 120, 255), 1640, 50)
        if t > 2.2:
            subtitle(d, '"Okay, beta. It\'s getting cold..."', t, 2.25, self.dur, (200, 210, 255, 255), 1720, 46)
    def post(self, arr, t):
        return memory_grade(arr)


class FaceClose(Shot):
    """close profile: he understands. tears, a sob, his hand to his mouth."""
    def __init__(self, dur): self.dur = dur
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (900, 200), (100, 1900))
        for i in range(9):
            y = 120 + i * 120
            poly(d, [(600, y), (1080, y - 60), (1080, y + 10), (600, y + 64)], R if i % 2 == 0 else R2, 0, K, 2, 100 + i)
        stipple(img, FULL, 5000, K, 0.5, 1.8, 101)
        return img
    def anim(self, img, d, t, k):
        sob = sobs(t, [1.1, 2.3, 2.8, 4.0])
        tilt = kf(t, [(0, -4), (1.0, 0), (2.4, 8), (self.dur, 12)]) + sob * 3
        eye = kf(t, [(0, 1.0), (0.9, 1.0), (1.2, 0.0)]) if t < 4.4 else 0.0
        mouth = 0.15 + sob * 0.85
        neck = (560 + sob * 4, 1180 + sob * 12 + breath(t, 0.3, 4))
        # hoodie shoulders
        poly(d, [(330, 1330 + sob * 10), (560, 1260 + sob * 10), (980, 1300 + sob * 10), (1120, 1500), (1120, 1960), (280, 1960), (250, 1600)], K, 3, N4, 1.2, 5000)
        for i in range(5):
            ln(d, bez((380 + i * 100, 1360), (400 + i * 100, 1500), (390 + i * 100, 1700), (410 + i * 100, 1960)), 1.6, N3, 1.4, 5001 + i)
        limb(d, (540, 1340), (560, 1130), 210, 180, R2, K, 3.4, 5010)
        hatch(img, [(470, 1150), (640, 1150), (650, 1340), (450, 1340)], 1.1, 9, 1.4, K, 5011)
        tears = [((t - 0.9) / 1.6, 1.0 if t > 0.9 else 0), ((t - 2.6) / 1.4, 1.0 if t > 2.6 else 0)]
        son_head(d, img, neck, tilt, 1.0, -1, eye, 0.9, mouth, tears, R, 5100)
        # a drop falls from the chin
        for t0 in (2.5, 4.0):
            if t0 < t < t0 + 0.6:
                y = 1124 + (t - t0) ** 2 * 3000
                poly(d, chain(bez((392, y - 18), (400, y - 4), (402, y + 6), (392, y + 10)), bez((392, y + 10), (382, y + 6), (384, y - 4), (392, y - 18))), B2, 1.8, K, 0.2, 5200)
        # his hand rises to cover his mouth
        up = kf(t, [(0, 0.0), (2.1, 0.0), (2.9, 1.0)])
        if up > 0:
            wr = (320 - 40 + 140 * (1 - up), 1500 - 420 * up)
            el = (520, 1900)
            limb(d, el, wr, 120, 96, K, N4, 3.4, 5300, 2)
            hand(d, wr, -70 - 20 * up, 2.4, 0.5, -1, R, 3.4, 5301, 0.6)


class Shawl(Shot):
    """close: her shawl on her chair. his hand reaches in, touches it, takes it."""
    def __init__(self, dur): self.dur = dur
    @staticmethod
    def _cloth(x0, x1, top, hem, sag, waves, sx=0):
        topedge = [(x0 + (x1 - x0) * u, top + math.sin(u * math.pi) * -10) for u in np.linspace(0, 1, 20)]
        right = [(x1 + sx * u + 30 * u, top + (hem - top) * u) for u in np.linspace(0, 1, 16)][1:]
        hemline = [(x1 + sx + 30 - (x1 - x0 + 60) * u, hem + math.sin(u * math.pi * waves) * sag + 30 * math.sin(u * math.pi)) for u in np.linspace(0, 1, 40)][1:]
        left = [(x0 - 30 + sx * (1 - u) * 0 - 30 * (1 - u) + 30 * u, hem - (hem - top) * u) for u in np.linspace(0, 1, 16)][1:]
        return topedge + right + hemline + left
    drape = _cloth.__func__(160, 940, 470, 1560, 40, 7)
    pulled = _cloth.__func__(700, 1180, 900, 1520, 60, 5)
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (300, 300), (900, 1900))
        stipple(img, FULL, 6000, K, 0.5, 1.6, 5500)
        # chair back (wooden spindles) close
        poly(d, [(80, 380), (1000, 380), (1000, 470), (80, 470)], R3, 4, K, 0.8, 5501)
        hatch(img, [(80, 380), (1000, 380), (1000, 470), (80, 470)], 0.2, 8, 1.4, K, 5502)
        for i in range(6):
            x = 140 + i * 160
            poly(d, [(x, 470), (x + 44, 470), (x + 40, 1920), (x + 4, 1920)], R4, 3, K, 0.6, 5503 + i)
        # window light streak
        poly(d, [(0, 1100), (1080, 700), (1080, 820), (0, 1220)], (232, 3, 6, 22), 0, K, 0, 5510)
        return img
    def anim(self, img, d, t, k):
        pull = kf(t, [(0, 0.0), (1.8, 0.0), (3.2, 1.0)])
        n = 160
        A_ = resample(self.drape, 1, True); B_ = resample(self.pulled, 1, True)
        A_ = [A_[int(i * len(A_) / n)] for i in range(n)]; B_ = [B_[int(i * len(B_) / n)] for i in range(n)]
        sh = [(a[0] + (b[0] - a[0]) * pull, a[1] + (b[1] - a[1]) * pull) for a, b in zip(A_, B_)]
        poly(d, sh, R2, 4, K, 1.4, 5600)
        stipple(img, sh, 2500, R3, 0.5, 1.6, 5601)
        # paisley border along the drape's lower and side edges
        for i in range(12):
            u = i / 12
            a = self.drape[int(28 + u * 28) % len(self.drape)]; b = self.pulled[int(28 + u * 28) % len(self.pulled)]
            p = (a[0] + (b[0] - a[0]) * pull, a[1] + (b[1] - a[1]) * pull - 30)
            poly(d, chain(bez((p[0] - 20, p[1]), (p[0] - 20, p[1] - 30), (p[0] + 10, p[1] - 40), (p[0] + 16, p[1] - 10)), bez((p[0] + 16, p[1] - 10), (p[0] + 20, p[1] + 14), (p[0] - 6, p[1] + 20), (p[0] - 20, p[1]))), B, 2, K, 0.4, 5610 + i)
        for i in range(9):   # folds
            u0 = 0.1 + i * 0.09
            a0 = (300 + u0 * 600, 600); a1 = (330 + u0 * 650, 1650)
            b0 = (700 + u0 * 400, 960); b1 = (760 + u0 * 400, 1500)
            p0 = (a0[0] + (b0[0] - a0[0]) * pull, a0[1] + (b0[1] - a0[1]) * pull)
            p1 = (a1[0] + (b1[0] - a1[0]) * pull, a1[1] + (b1[1] - a1[1]) * pull)
            ln(d, bez(p0, (p0[0] + 40, (p0[1] + p1[1]) / 2), (p1[0] - 30, (p0[1] + p1[1]) / 2 + 100), p1), 1.8, K, 1.6, 5630 + i)
        # tassels
        for i in range(14):
            a = sh[int(n * 0.5) + i * 2 - 14]
            ln(d, [a, (a[0] + 4, a[1] + 40)], 2, R3, 0.6, 5650 + i)
        # his hand
        reach = kf(t, [(0, 0.0), (0.2, 0.0), (1.2, 1.0)])
        hold = kf(t, [(0, 0.0), (1.2, 0.0), (1.7, 1.0)])
        tgt = (600 + pull * 300, 1050 - pull * 40)
        wr = (1200 + (tgt[0] + 120 - 1200) * reach, 1500 + (tgt[1] + 60 - 1500) * reach)
        if reach > 0:
            limb(d, (1300, 1900), wr, 170, 130, K, N4, 4, 5700, 3)
            hand(d, wr, 200 - hold * 15 + math.sin(t * 8) * 2, 2.2, 0.3 + hold * 0.9, -1, R, 3.6, 5701, 0.2 + hold * 0.5)


class Curled(Shot):
    """from above, like the reference: he lies on the floor curled around her shawl"""
    def __init__(self, dur):
        self.dur = dur
        r = np.random.RandomState(51)
        self.drops = [(r.uniform(0, W), r.uniform(0, H), r.uniform(8, 18), r.uniform(0.6, 1.3)) for _ in range(80)]
    def light(self): return [(-60, 300), (520, -60), (1140, 980), (520, 1400)]
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (300, 300), (900, 1900))
        for i in range(-20, 40):
            ln(d, [(i * 70, 0), (i * 70 + 900, 1920)], 1.6, K, 1.0, 6000 + i)
        stipple(img, FULL, 3000, K, 0.5, 1.6, 6001)
        # bed edge at the right, chair legs, slippers
        poly(d, [(860, -20), (1100, -20), (1100, 1100), (900, 1100)], N4, 4, K, 1.0, 6002)
        for i in range(8):
            ln(d, bez((880 + i * 26, 0), (900 + i * 24, 300), (880 + i * 26, 700), (910 + i * 24, 1090)), 1.4, K, 1.6, 6003 + i)
        poly(d, [(880, 1100), (1100, 1100), (1100, 1160), (880, 1160)], K, 2, K, 0.6, 6012)
        for i, sx in enumerate((200, 260)):
            poly(d, ell(sx, 1700 + i * 16, 26, 60, 0.4), R3, 2.4, K, 0.8, 6013 + i)
        lit = img.copy(); a = np.array(lit).astype(np.int16); lum = a[..., :3].mean(-1)
        red = np.zeros_like(a); red[..., 0] = np.clip(60 + lum * 3.2, 0, 236); red[..., 1] = 3; red[..., 2] = 8; red[..., 3] = 255
        red[lum < 14] = (9, 4, 8, 255)
        img.paste(Image.fromarray(red.astype(np.uint8), 'RGBA'), (0, 0), mask_of(self.light()).filter(ImageFilter.GaussianBlur(3 * S)))
        dd = ImageDraw.Draw(img)
        L_ = self.light()
        ln(dd, [((L_[0][0] + L_[1][0]) / 2, (L_[0][1] + L_[1][1]) / 2), ((L_[3][0] + L_[2][0]) / 2, (L_[3][1] + L_[2][1]) / 2)], 16, K, 1.0, 6020)
        return img
    def anim(self, img, d, t, k):
        m = mask_of(self.light())
        tl = layer(); td = ImageDraw.Draw(tl)
        for (x, y, l, sp) in self.drops:
            yy = (y + t * 80 * sp) % H
            ln(td, [(x, yy), (x + 2, yy + l)], 2.2, R3 if int(x) % 3 else K, 0.3, int(x))
        img.paste(Image.alpha_composite(img, tl), (0, 0), m)
        sob = sobs(t, [0.5, 1.4, 1.9, 3.0, 3.6, 4.4])
        fl = layer(); fd = ImageDraw.Draw(fl)
        # lying on his left side; in screen space head at top-left, knees drawn up toward the right
        hip = (600, 1080)
        J = dict(hip=hip)
        J['chest'] = (430 - sob * 4, 820 - sob * 10)
        J['neck'] = (380, 760 - sob * 8)
        J['knN'] = (800, 900); J['knF'] = (780, 940)
        J['anN'] = (760, 1240); J['anF'] = (720, 1260)
        J['toeN'] = (700, 1300); J['toeF'] = (660, 1310)
        J['shN'] = (450, 830 - sob * 8); J['shF'] = (420, 800)
        J['wrN'] = (330 + sob * 6, 700); J['elN'] = (560, 760)
        J['wrF'] = (360, 780); J['elF'] = (520, 900)
        J['haN'] = 200; J['curlN'] = 1.3; J['flipN'] = 1; J['haF'] = 210; J['curlF'] = 1.2
        J['bulge'] = sob * 10
        def head():
            son_head(fd, fl, J['neck'], -60, 0.3, -1, 0.0, 1.0, 0.2 + sob * 0.8, [], R, 6100, hatch_on=False)
        son_body(fd, fl, J, K, None, 6200, head=head, k=1.0)
        # the shawl pressed to his face, bunched in his arms
        sh = chain(bez((250, 560), (380, 520), (520, 640), (560, 780)), bez((560, 780), (600, 900), (520, 980), (420, 960)), bez((420, 960), (330, 900), (280, 760), (250, 560)))
        poly(fd, xf(sh, 400, 760, 0, 1 + sob * 0.02), R2, 3, K, 1.6, 6300)
        for i in range(5):
            ln(fd, bez((280 + i * 40, 600), (320 + i * 40, 700), (330 + i * 36, 800), (360 + i * 30, 930)), 1.6, K, 1.4, 6301 + i)
        for i in range(6):
            poly(fd, ell(540 - i * 10, 700 + i * 40, 10, 14, 0.3), B, 1.6, K, 0.3, 6310 + i)
        hand(fd, (520, 820), 200, 1.1, 1.3, 1, R, 2.6, 6320)
        hand(fd, (300, 720), 330, 1.0, 1.4, -1, R, 2.6, 6330)
        img.alpha_composite(place(fl, (560, 960), 0.12, 1.05 + sob * 0.008, (520, 980)))


class WindowV2(Window):
    """outside the world goes on. a mother and her small son pass under one umbrella."""
    def anim(self, img, d, t, k):
        super().anim(img, d, t, k)
        winm = mask_of(self.win)
        tl = layer(); td = ImageDraw.Draw(tl)
        x = 120 + t * 95; y = 1108
        st = math.sin(t * 6) * 7
        for (ox, hgt, s_) in ((0, 1.0, 0), (46, 0.6, 1)):   # mother, child
            px = x + ox; top = y - 90 * hgt
            ln(td, [(px, top), (px, y)], 14 * hgt + 2, K, 0.3, 7000 + s_)
            ln(td, [(px, y), (px - 8 * hgt + st * hgt, y + 34 * hgt)], 6, K, 0.3, 7002 + s_)
            ln(td, [(px, y), (px + 8 * hgt - st * hgt, y + 34 * hgt)], 6, K, 0.3, 7004 + s_)
            td.ellipse(sc([(px - 9 * hgt, top - 20 * hgt), (px + 9 * hgt, top - 2)]), fill=K)
        ln(td, [(x + 6, y - 50), (x + 40, y - 40)], 4, K, 0.2, 7010)  # holding hands
        ln(td, [(x, y - 90), (x, y - 130)], 2, K, 0.2, 7011)
        poly(td, chain(ell(x + 20, y - 132, 70, 40, 0, 24, math.pi, 2 * math.pi)), R, 2, K, 0.4, 7012)
        img.paste(Image.alpha_composite(img, tl), (0, 0), winm)
        # his faint reflection in the glass
        rl = layer(); rd = ImageDraw.Draw(rl)
        son_head(rd, rl, (700, 1250), 10, 0.36, 1, 1.0, 0.9, 0.0, [], (90, 100, 210, 255), 7100, (20, 20, 50, 255), False)
        rl.putalpha(Image.fromarray((np.array(rl.getchannel('A')) * 0.28).astype(np.uint8)))
        img.paste(Image.alpha_composite(img, rl), (0, 0), winm)


class ExteriorV2(Exterior):
    def post(self, arr, t):
        if self.dur - 2.6 < t < self.dur - 1.8:
            f = max(0.0, (self.dur - t - 1.8) / 0.8)
            arr = (arr.astype(np.uint16) * int(f * 256) >> 8).astype(np.uint8)
        elif t > self.dur - 0.35:
            arr = (arr.astype(np.uint16) * int(max(0, (self.dur - t) / 0.35) * 256) >> 8).astype(np.uint8)
        return arr
    def anim(self, img, d, t, k):
        if t < self.dur - 1.8:
            super().anim(img, d, t, k)
        else:
            d.rectangle([0, 0, W * S, H * S], fill=K)
        a = int(255 * min(1, max(0, (t - (self.dur - 1.7)) / 0.5)))
        if a:
            text(d, (540, 900), 'everything is where she left it.', 52, (232, 3, 6, a), ITAL, 'mm')
            if t > self.dur - 0.9:
                text(d, (540, 990), 'except her.', 52, (232, 3, 6, int(255 * min(1, (t - (self.dur - 0.9)) / 0.4))), ITAL, 'mm')


def photo(img, d, cx, cy, ang, s=1.0, seed=0, wet=None):
    """a small printed photo of the mother, white-ish (blue) border"""
    pw, ph = 300 * s, 380 * s
    corners = [(-pw / 2, -ph / 2), (pw / 2, -ph / 2), (pw / 2, ph / 2), (-pw / 2, ph / 2)]
    c = xf([(cx + x, cy + y) for x, y in corners], cx, cy, ang)
    poly(d, c, B2, 3, K, 0.6, seed)
    inner = xf([(cx + x * 0.86, cy + y * 0.86 - 16 * s) for x, y in corners], cx, cy, ang)
    # draw portrait into temp then rotate
    t = layer(); td = ImageDraw.Draw(t)
    ix0, iy0 = cx - pw * 0.43, cy - ph * 0.43 - 16 * s
    box = [(ix0, iy0), (ix0 + pw * 0.86, iy0), (ix0 + pw * 0.86, iy0 + ph * 0.86), (ix0, iy0 + ph * 0.86)]
    grad(t, box, N4, N2, (cx, iy0), (cx, iy0 + ph * 0.86))
    mother_portrait(td, t, cx, cy - 6 * s, 0.95 * s, skin=B, hair=K, seed=seed + 50)
    m = mask_of(box); t.putalpha(Image.fromarray(np.minimum(np.array(t.getchannel('A')), np.array(m))))
    t = t.rotate(-math.degrees(ang), resample=Image.BICUBIC, center=(cx * S, cy * S))
    img.alpha_composite(t)
    ln(d, inner + [inner[0]], 2.4, K, 0.5, seed + 3)
    if wet:
        for (wx, wy, wr) in wet:
            p = xf([(cx + wx * s, cy + wy * s)], cx, cy, ang)[0]
            poly(d, ell(p[0], p[1], wr, wr * 0.8, 0.3), (110, 120, 240, 150), 1.4, K, 0.6, seed + 9)


def hand_pinch(d, x, y, ang, s=1.0, skin=R, seed=0):
    """a big hand entering from bottom-right, thumb and index pinching a point at (x,y)"""
    def P(pts): return xf([(x + px * s, y + py * s) for px, py in pts], x, y, ang)
    back = chain(bez((-20, 20), (-40, 60), (-30, 110), (10, 140)), bez((10, 140), (60, 190), (150, 200), (230, 210)),
                 [(330, 300), (420, 700), (900, 900), (900, 420)], bez((520, 200), (420, 120), (330, 40), (260, -10)),
                 bez((260, -10), (170, -70), (60, -40), (10, -10)))
    poly(d, P(back), skin, 3.6, K, 1.4, seed)
    # index finger curling over the top
    poly(d, P(chain(bez((10, -10), (40, -60), (160, -90), (250, -20)), bez((250, -20), (200, -50), (90, -40), (14, 6)))), skin, 3.2, K, 1.0, seed + 1)
    # thumb under
    poly(d, P(chain(bez((-14, 18), (30, 70), (120, 110), (210, 140)), bez((210, 140), (130, 150), (40, 120), (-14, 18)))), skin, 3.0, K, 1.0, seed + 2)
    # nails
    poly(d, P(ell(4, -6, 22, 13, 0.5)), R2, 2.2, K, 0.6, seed + 3)
    poly(d, P(ell(-4, 26, 18, 11, 0.9)), R2, 2.0, K, 0.6, seed + 4)
    # knuckle lines and the dark hollow between finger and thumb (like the reference hand)
    poly(d, P(chain(bez((60, 30), (110, -10), (190, 0), (230, 60)), bez((230, 60), (200, 110), (110, 100), (60, 30)))), K, 0, K, 1.0, seed + 5)
    for i, (a, b) in enumerate([((280, 30), (300, 70)), ((300, 110), (320, 140)), ((140, -40), (160, -30))]):
        ln(d, P([a, b]), 2.2, K, 0.6, seed + 6 + i)
    ln(d, P(bez((380, 180), (420, 300), (470, 420), (520, 600))), 2.0, K, 1.2, seed + 9)


class HandPhoto(Shot):
    def __init__(self, dur, ending=False):
        self.dur = dur; self.ending = ending
    def static(self):
        img = layer(K); d = ImageDraw.Draw(img)
        grad(img, FULL, (20, 12, 22, 255), (6, 3, 6, 255), (540, 0), (540, 1920))
        r = np.random.RandomState(3)
        for i in range(60):  # faint vertical streaks like the reference's black card
            x = r.uniform(0, W)
            ln(d, [(x, 0), (x + r.uniform(-30, 30), H)], r.uniform(1, 4), (28, 16, 30, 255), 6, i)
        return img
    def anim(self, img, d, t, k):
        trem = math.sin(k * 1.7) * 0.006 + math.sin(k * 0.53) * 0.004
        cx, cy = 470, 760
        wet = None
        if self.ending:
            wet = [(30, 40, 26), (-60, -90, 18)][: (1 if t > 0.75 else 0) + (1 if t > 1.85 else 0)]
        photo(img, d, cx, cy, -0.12 + trem, 1.25, 5, wet)
        hand_pinch(d, cx + 150, cy + 210, 0.5 + trem, 1.0, R, 8)
        if self.ending:
            # tear drops falling onto the print
            for t0, (px, py) in ((0.7, (500, 820)), (1.8, (400, 640))):
                if t0 - 0.6 < t < t0:
                    y = py - (t0 - t) / 0.6 * 900
                    poly(d, chain(bez((px, y - 26), (px + 10, y - 6), (px + 12, y + 6), (px, y + 12)), bez((px, y + 12), (px - 12, y + 6), (px - 10, y - 6), (px, y - 26))), B2, 2, K, 0.3, 90)
                elif t0 <= t < t0 + 0.25:
                    for a in range(6):
                        aa = a * 1.05; rr = 20 + (t - t0) * 160
                        ln(d, [(px + math.cos(aa) * rr * 0.5, py + math.sin(aa) * rr * 0.3), (px + math.cos(aa) * rr, py + math.sin(aa) * rr * 0.6)], 2.4, B2, 0.3, 91 + a)
    def post(self, arr, t):
        if False:
            f = max(0.0, (self.dur - t - 0.3) / 1.1)
            arr = (arr.astype(np.uint16) * int(f * 256) >> 8).astype(np.uint8)
        return arr


class Bedside(Shot):
    """the nightstand: her missed calls, his unsent reply, a cold cup, the clock ticking"""
    def __init__(self, dur):
        self.dur = dur
        r = np.random.RandomState(8)
        self.rain = [(r.uniform(0, W), r.uniform(0, H), r.uniform(10, 26), r.uniform(0.5, 1.2)) for _ in range(40)]
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N2, N1, (540, 0), (540, 600))
        # table top seen from above, lit red like the reference's cafe table
        top = chain(bez((-40, 520), (200, 470), (800, 440), (1120, 500)), [(1120, 1920), (-40, 1920)])
        poly(d, top, R, 4, K, 1.4, 700)
        grad(img, [(-40, 1500), (1120, 1500), (1120, 1920), (-40, 1920)], (232, 3, 6, 0), (150, 6, 10, 200), (540, 1500), (540, 1920))
        stipple(img, top, 9000, R3, 0.5, 1.6, 701)
        stipple(img, top, 2000, K, 0.4, 1.0, 702)
        ln(d, bez((-40, 560), (200, 520), (800, 490), (1120, 550)), 2, K, 1.4, 703)
        # phone, face up
        ph = [(170, 820), (560, 760), (640, 1440), (250, 1500)]
        d.polygon(sc(xf(ph, 400, 1130, 0, 1, 18, 24)), fill=R4)
        poly(d, ph, K, 4, K, 0.6, 704)
        scr = [(200, 850), (540, 798), (612, 1408), (272, 1460)]
        grad(img, scr, B2, N4, (380, 820), (440, 1440))
        ln(d, scr + [scr[0]], 2, K, 0.4, 705)
        # clock (body), cup, her bangle
        poly(d, ell(840, 760, 140, 140), K, 4, K, 0.8, 706)
        poly(d, ell(840, 760, 118, 118), N4, 3, K, 0.6, 707)
        for i in range(12):
            a = i * math.pi / 6
            ln(d, [(840 + math.cos(a) * 96, 760 + math.sin(a) * 96), (840 + math.cos(a) * 110, 760 + math.sin(a) * 110)], 3, K, 0.2, 708 + i)
        poly(d, ell(860, 1260, 130, 120), N3, 4, K, 1.0, 730)
        poly(d, ell(860, 1260, 100, 92), R4, 3, K, 0.8, 731)  # cold tea, flat
        poly(d, ell(845, 1245, 40, 18, 0.2), R3, 0, K, 0.6, 732)
        ln(d, bez((985, 1220), (1050, 1200), (1060, 1300), (980, 1310)), 7, K, 0.8, 733)
        poly(d, ell(760, 1600, 90, 52, 0.15), None, 6, K, 1.0, 734)
        poly(d, ell(760, 1600, 76, 40, 0.15), None, 2, R4, 1.0, 735)
        return img
    def anim(self, img, d, t, k):
        # phone UI (drawn flat then sheared onto the screen)
        ui = Image.new('RGBA', (360 * S, 600 * S), (0, 0, 0, 0)); u = ImageDraw.Draw(ui)
        def tx(x, y, s, sz, col=K, f=FONT): u.text((x * S, y * S), s, fill=col, font=ImageFont.truetype(f, int(sz * S)))
        tx(130, 22, '9:41', 30, K, FONTB)
        u.rounded_rectangle([14 * S, 90 * S, 346 * S, 230 * S], 18 * S, fill=(20, 18, 60, 200))
        tx(34, 104, 'Ma', 30, B2, FONTB)
        tx(34, 146, '3 missed calls', 24, (200, 205, 255, 255))
        tx(34, 182, 'Sunday', 20, (140, 150, 240, 255))
        # his reply, typed but never sent
        u.rounded_rectangle([60 * S, 290 * S, 346 * S, 400 * S], 22 * S, fill=(232, 3, 6, 255))
        msg = "will call you this weekend, ma"
        n = len(msg) if t > 1.8 else int(len(msg) * min(1, t / 1.6))
        lines = [msg[:18], msg[18:n] if n > 18 else ''] if n > 18 else [msg[:n], '']
        tx(80, 308, lines[0], 22, K); tx(80, 344, lines[1], 22, K)
        if t > 2.1:
            tx(196, 410, 'not sent  (!)', 20, R)
        if (k // 6) % 2 == 0 and t <= 1.8:
            u.rectangle([(80 + 12 * len(lines[1] if n > 18 else lines[0])) * S, 344 * S if n > 18 else 308 * S, (82 + 12 * len(lines[1] if n > 18 else lines[0])) * S, (372 if n > 18 else 336) * S], fill=K)
        src = [(0, 0), (360 * S, 0), (360 * S, 600 * S), (0, 600 * S)]
        dst = sc([(206, 856), (534, 805), (604, 1400), (276, 1452)])
        coeffs = _persp(dst, src)
        warped = ui.transform(img.size, Image.PERSPECTIVE, coeffs, Image.BICUBIC)
        img.alpha_composite(warped)
        # clock hands: second hand ticks every second
        sec = 37 + int(t)
        a = sec / 60 * 2 * math.pi - math.pi / 2
        ln(d, [(840, 760), (840 + math.cos(-math.pi / 2 + 2.1) * 60, 760 + math.sin(-math.pi / 2 + 2.1) * 60)], 7, K, 0.2, 800)
        ln(d, [(840, 760), (840 + math.cos(-math.pi / 2 + 5.8) * 88, 760 + math.sin(-math.pi / 2 + 5.8) * 88)], 5, K, 0.2, 801)
        ln(d, [(840, 760), (840 + math.cos(a) * 100, 760 + math.sin(a) * 100)], 2.4, R, 0.1, 802)
        d.ellipse(sc([(832, 752), (848, 768)]), fill=R)
        # rain shadows on the table
        tl = layer(); td = ImageDraw.Draw(tl)
        for (x, y, l, sp) in self.rain:
            yy = (y + t * 120 * sp) % H
            ln(td, [(x, yy), (x + 1, yy + l)], 2.4, K, 0.2, int(y))
        img.alpha_composite(tl)


class HandsMemory(Shot):
    """a memory in blue: his small hand holding her finger. Then only his hand is left."""
    def __init__(self, dur): self.dur = dur
    def static(self):
        img = layer(N2); d = ImageDraw.Draw(img)
        radial(img, FULL, N4, N1, (540, 900), 1100)
        stipple(img, FULL, 6000, K, 0.5, 1.8, 900)
        r = np.random.RandomState(9)
        for i in range(40):  # floating dust in old light
            x, y = r.uniform(0, W), r.uniform(0, H)
            d.ellipse(sc([(x - 2, y - 2), (x + 2, y + 2)]), fill=B2)
        return img
    def mom_hand(self, d, alpha):
        col = (232, 3, 6, alpha); ink = (9, 4, 8, alpha)
        # wrist + sleeve from the left, index finger reaching right
        poly(d, [(-60, 600), (180, 640), (190, 900), (-60, 960)], (39, 43, 112, alpha), 3, ink, 1.0, 950)
        hand = chain(bez((170, 640), (260, 600), (380, 640), (430, 700)), [(620, 720)], bez((620, 720), (660, 724), (664, 770), (620, 776)),
                     [(440, 790)], bez((440, 790), (430, 860), (350, 900), (260, 900)), [(180, 890)])
        poly(d, hand, col, 3.4, ink, 1.0, 951)
        for i in range(3):  # curled fingers
            poly(d, ell(400 - i * 10, 830 + i * 30, 50, 26, 0.2), col, 2.6, ink, 0.6, 952 + i)
        ln(d, bez((260, 680), (300, 700), (330, 720), (360, 720)), 2, ink, 0.6, 960)
        ln(d, bez((190, 650), (196, 720), (196, 800), (190, 880)), 7, (64, 72, 196, alpha), 0.6, 961)  # bangle
        ln(d, bez((206, 650), (212, 720), (212, 800), (206, 880)), 5, (64, 72, 196, alpha), 0.6, 962)
        poly(d, [(600, 726), (632, 728), (632, 768), (600, 770)], (192, 5, 10, alpha), 1.8, ink, 0.3, 963)  # nail
    def child_hand(self, d, gripping, sway):
        col = R; ink = K
        oy = sway
        # small arm from bottom right
        poly(d, xf([(560, 1900), (760, 1900), (640, 1000), (520, 1000)], 0, 0, 0, 1, 0, oy), N4, 3, K, 1.2, 970)
        palm = chain(bez((500, 1010), (470, 940), (480, 860), (530, 830)), bez((530, 830), (580, 810), (640, 830), (660, 880)), bez((660, 880), (680, 950), (660, 1010), (620, 1040)), [(520, 1040)])
        poly(d, xf(palm, 0, 0, 0, 1, 0, oy), col, 3, K, 1.0, 971)
        if gripping:   # tiny fingers wrapped over her finger
            for i in range(4):
                x = 500 + i * 34
                poly(d, xf(chain(bez((x, 840), (x - 6, 760), (x + 6, 700), (x + 22, 698)), bez((x + 22, 698), (x + 34, 704), (x + 34, 760), (x + 30, 840))), 0, 0, 0, 1, 0, oy), col, 2.6, K, 0.5, 972 + i)
            poly(d, xf(chain(bez((640, 880), (690, 860), (700, 800), (680, 776)), bez((680, 776), (660, 790), (650, 830), (630, 850))), 0, 0, 0, 1, 0, oy), col, 2.6, K, 0.5, 977)
        else:          # open, reaching, nothing to hold
            for i, a in enumerate((-0.5, -0.2, 0.08, 0.35)):
                bx, by = 505 + i * 40, 840
                tip = (bx + math.sin(a) * 120, by - math.cos(a) * 120)
                poly(d, xf([(bx - 14, by), (tip[0] - 12, tip[1]), (tip[0] + 12, tip[1] - 2), (bx + 16, by)], 0, 0, 0, 1, 0, oy), col, 2.6, K, 0.6, 980 + i)
            poly(d, xf([(650, 900), (740, 840), (756, 860), (664, 940)], 0, 0, 0, 1, 0, oy), col, 2.6, K, 0.6, 985)
        for i in range(3):
            ln(d, xf(bez((520 + i * 30, 960), (540 + i * 30, 980), (560 + i * 30, 990), (590 + i * 26, 990)), 0, 0, 0, 1, 0, oy), 1.6, K, 0.5, 986 + i)
    def anim(self, img, d, t, k):
        cut = 1.5
        sway = math.sin(t * 2.2) * 6
        big = layer(); img0, d0 = img, d
        img, d = big, ImageDraw.Draw(big)
        if t < cut + 1.0:
            a = 255 if t < cut else int(255 * (1 - (t - cut)))
            # dissolve her hand in grain instead of a soft fade
            hl = layer(); hd = ImageDraw.Draw(hl)
            self.mom_hand(hd, 255)
            if a < 255:
                rr = np.random.RandomState(k).rand(H * S // 8, W * S // 8)
                keep = Image.fromarray(((rr < a / 255) * 255).astype(np.uint8)).resize((W * S, H * S), Image.NEAREST)
                al = np.minimum(np.array(hl.getchannel('A')), np.array(keep))
                hl.putalpha(Image.fromarray(al))
            img.alpha_composite(hl)
        self.child_hand(d, t < cut + 0.3, sway)
        img0.alpha_composite(place(big, (430, 860), 0.0, 1.45, (540, 900)))



class HandsMemoryBlue(HandsMemory):
    def post(self, arr, t): return memory_grade(arr)

SHOTS = [
    Voicemail(2.5),                       # her last voicemail. "Beta... did you eat?"
    RoomNow(3.5, 'listen'),               # on the floor, phone to his ear. "...call me when you are free"
    RoomMemory(4.0),                      # flashback, same frame: "Later, Ma. I'm busy."
    RoomNow(3.0, 'look'),                 # now: he looks up at the empty doorway
    Voicemail(3.0, mode='incoming'),      # flashback: her call. his thumb hits Decline. "Not now, Ma."
    FaceClose(3.5),                       # it lands: tears, sob, hand to mouth
    Bedside(3.5),                         # her 3 missed calls, his reply never sent, the clock ticking
    WindowV2(3.0),                        # outside a mother and son pass under one umbrella
    HandsMemoryBlue(3.5),                 # flashback: his small hand around her finger. her hand crumbles away
    Shawl(3.5),                           # her shawl on her chair. he takes it
    Curled(3.5),                          # from above: curled on the floor around it
    HandPhoto(3.0, True),                 # her photo trembling in his hand; tears fall on it
    Voicemail(2.5, True),                 # he calls her. calling... call ended
    ExteriorV2(3.5),                      # one red window. "everything is where she left it. except her."
]
TOTAL = sum(s.dur for s in SHOTS)

# ---------------------------------------------------------------- texture (grain like the reference)
rng = np.random.RandomState(42)
def make_grain():
    g = rng.normal(0, 1, (OH, OW)).astype(np.float32)
    sp = (rng.rand(OH // 2, OW // 2) < 0.06).astype(np.float32)
    sp = np.array(Image.fromarray((sp * 255).astype(np.uint8)).resize((OW, OH), Image.BILINEAR)).astype(np.float32) / 255
    return g, sp
GRAINS = [make_grain() for _ in range(6)]
lowf = rng.rand(OH // 60 + 2, OW // 60 + 2).astype(np.float32)
MOTTLE = np.array(Image.fromarray((lowf * 255).astype(np.uint8)).resize((OW, OH), Image.BICUBIC)).astype(np.float32) / 255
yy, xx = np.mgrid[0:OH, 0:OW].astype(np.float32)
VIG = 1 - 0.12 * np.clip(np.hypot((xx - OW / 2) / (OW * 0.62), (yy - OH / 2) / (OH * 0.62)) ** 2, 0, 1)

def texture(arr, k):
    g, sp = GRAINS[k % len(GRAINS)]
    f = arr.astype(np.float32)
    f *= (0.86 + 0.14 * MOTTLE)[..., None]
    f *= (1 - 0.45 * sp)[..., None]
    f += g[..., None] * 5
    f *= VIG[..., None]
    return np.clip(f, 0, 255).astype(np.uint8)


# ---------------------------------------------------------------- audio (all original: rain, drone, piano, phone)
def make_audio(path):
    sr = 44100; n = int(TOTAL * sr); t = np.arange(n) / sr
    r = np.random.RandomState(1)
    starts = np.cumsum([0] + [s.dur for s in SHOTS])
    noise = r.normal(0, 1, n)
    rain = noise - np.convolve(noise, np.ones(40) / 40, 'same')
    rain = np.convolve(rain, np.ones(4) / 4, 'same') * (0.045 + 0.02 * np.sin(t * 0.4))
    # muffle the rain during the memory
    for si, sh_ in enumerate(SHOTS):
        if type(sh_).__name__ in ('RoomMemory', 'HandsMemoryBlue') or getattr(sh_, 'mode', '') == 'incoming':
            rain[int(starts[si] * sr):int(starts[si + 1] * sr)] *= 0.35
    drone = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in [(73.42, .05, 0), (110.0, .028, 1), (146.83, .016, 2), (174.61, .010, 3)])
    drone *= np.clip(t / 3, 0, 1) * (0.7 + 0.3 * np.clip((t - starts[4]) / 3, 0, 1))
    out = rain + drone
    def note(st, f, amp=0.09, dec=1.3):
        i0 = int(st * sr); L = min(n - i0, int(4.5 * sr))
        if L <= 0: return
        tt = np.arange(L) / sr
        env = np.exp(-tt * dec) * np.clip(tt / 0.008, 0, 1)
        out[i0:i0 + L] += sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.6 for h in (1, 2, 3, 4)) * env * amp
    # a simple lullaby-like phrase in D minor, starting when her voice is heard, rising at the realisation
    mel = [(2.0, 587.3), (2.8, 523.3), (3.6, 440.0), (5.4, 466.2), (6.6, 440.0), (8.0, 392.0), (9.4, 349.2),
           (10.6, 440.0), (11.2, 523.3), (11.8, 587.3), (13.2, 523.3), (14.6, 440.0),
           (18.6, 293.7), (19.4, 349.2), (20.2, 440.0), (21.0, 587.3), (22.0, 523.3), (23.6, 466.2),
           (25.5, 440.0), (27.0, 392.0), (28.6, 349.2), (30.4, 440.0), (31.2, 392.0), (32.8, 349.2), (34.4, 293.7),
           (36.0, 349.2), (37.6, 293.7), (41.0, 220.0), (42.4, 293.7), (43.2, 349.2), (44.0, 293.7)]
    for st, f in mel:
        note(st, f)
        if 18 < st < 24: note(st, f / 2, 0.05)
    # voicemail press click + her message tone
    pt = starts[0] + 1.5
    i0 = int(pt * sr); L = int(0.04 * sr); out[i0:i0 + L] += r.normal(0, 1, L) * np.exp(-np.arange(L) / (0.005 * sr)) * 0.2
    # phone ringing out (two-tone), then the hang-up beeps
    ci = [i for i, sh_ in enumerate(SHOTS) if getattr(sh_, 'mode', '') == 'calling'][0]; c0 = starts[ci]
    for k_ in range(1):
        a = int((c0 + 0.3 + k_ * 1.3) * sr); L = int(0.9 * sr)
        tt = np.arange(L) / sr
        out[a:a + L] += (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * 0.05 * np.clip(tt / 0.02, 0, 1) * np.clip((0.9 - tt) / 0.02, 0, 1)
    for k_ in range(3):
        a = int((c0 + SHOTS[ci].dur - 1.0 + k_ * 0.28) * sr); L = int(0.16 * sr)
        tt = np.arange(L) / sr
        out[a:a + L] += np.sin(2 * np.pi * 620 * tt) * 0.06
    for si, sh_ in enumerate(SHOTS):
        if type(sh_).__name__ == 'Bedside':
            for sec in np.arange(starts[si] + 0.02, starts[si + 1], 1.0):
                i0 = int(sec * sr); L = int(0.03 * sr)
                out[i0:i0 + L] += r.normal(0, 1, L) * np.exp(-np.arange(L) / (0.004 * sr)) * 0.25
        if getattr(sh_, 'mode', '') == 'incoming':
            a = int((starts[si] + 0.05) * sr); L = int(1.25 * sr); tt = np.arange(L) / sr
            out[a:a + L] += np.sin(2 * np.pi * 880 * tt) * (np.sin(2 * np.pi * 8 * tt) > 0) * 0.035
    out *= np.clip((TOTAL - t) / 2.0, 0, 1)
    out = np.tanh(out * 1.4) * 0.6
    pcm = (out * 32767).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())

# ---------------------------------------------------------------- render
def frames_for(shot_i):
    shot = SHOTS[shot_i]
    base = shot.static()
    return shot, base

def render_frame(shot, base, t, k):
    img = base.copy(); d = ImageDraw.Draw(img)
    shot.anim(img, d, t, k)
    arr = np.array(down(img).convert('RGB'))
    arr = shot.post(arr, t)
    return texture(arr, k)

def main():
    if A.stills:
        times = [float(x) for x in A.stills.split(',')]
        os.makedirs('stills', exist_ok=True)
        cache = {}
        for T in times:
            acc = 0
            for i, s in enumerate(SHOTS):
                if T < acc + s.dur: break
                acc += s.dur
            if i not in cache: cache[i] = s.static()
            t = T - acc; k = int(t * FPS) // HOLD
            Image.fromarray(render_frame(s, cache[i], k * HOLD / FPS, k)).save(f'stills/t{T:05.1f}.png')
            print('still', T, type(s).__name__, flush=True)
        return
    wav = os.path.splitext(A.out)[0] + '.wav'
    make_audio(wav)
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                          '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p',
                          '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', A.out], stdin=subprocess.PIPE)
    gk = 0
    for i, shot in enumerate(SHOTS):
        base = shot.static()
        nf = int(round(shot.dur * FPS))
        last = None
        for f in range(nf):
            if f % HOLD == 0:
                k = f // HOLD
                last = render_frame(shot, base, f / FPS, k + gk)
            p.stdin.write(last.tobytes())
        gk += nf
        print(f'shot {i} {type(shot).__name__} done', flush=True)
    p.stdin.close(); p.wait()
    os.remove(wav)

main()
