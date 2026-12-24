#!/usr/bin/env python3
"""Same Room — a 45 s vertical animation of a son grieving his mother.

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
ap.add_argument('--out', default='same-room.mp4')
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

# ---------------------------------------------------------------- shared drawings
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


# ---------------------------------------------------------------- shots
class Shot:
    dur = 5.0
    def static(self): return layer(N1)
    def anim(self, img, d, t, k): pass      # draw moving parts at 2x (k = drawing index)
    def post(self, arr, t): return arr      # final-res numpy tweaks

def figure_curl(d, cx, cy, heave, seed=0):
    """man curled on his side on the bed, seen from straight above (head at top-left)."""
    hy = -heave * 6; sh = heave * 4
    # legs (black trousers) bent up
    poly(d, chain(bez((40, 140), (140, 170), (230, 200), (250, 260)), bez((250, 260), (260, 330), (200, 360), (120, 360)),
                  [(110, 320)], bez((110, 320), (170, 300), (180, 270), (130, 240)), bez((130, 240), (80, 230), (30, 220), (10, 200))),
         K, 3, K, 1.0, seed, cx, cy)
    poly(d, [(120, 360), (200, 360), (215, 395), (140, 400)], N4, 2.4, K, 0.8, seed + 1, cx, cy)  # sock
    # torso (black hoodie), curled
    torso = chain(bez((-120, -70), (-40, -120 + hy), (60, -60), (90, 40)), bez((90, 40), (100, 140), (70, 200), (20, 210)),
                  bez((20, 210), (-60, 200), (-110, 120), (-130, 40)), bez((-130, 40), (-150, -20), (-140, -50), (-120, -70)))
    poly(d, xf(torso, 0, 0, 0, 1, 0, sh * 0.5), K, 3, K, 1.0, seed + 2, cx, cy)
    for i in range(4):
        ln(d, bez((-90 + i * 30, -40), (-60 + i * 30, 20), (-70 + i * 30, 90), (-50 + i * 25, 160)), 1.4, N3, 1.2, seed + 3 + i, cx, cy + sh * 0.5)
    # arm hugging knees, red hand gripping
    poly(d, chain(bez((-60, 0), (0, 40 + hy * 0.5), (80, 80), (140, 150)), bez((140, 150), (130, 175), (110, 170), (90, 150)), bez((90, 150), (40, 100), (-20, 70), (-80, 40))), N2, 2.4, K, 1.0, seed + 8, cx, cy)
    poly(d, ell(150, 160, 30, 22, 0.7), R, 2.6, K, 0.9, seed + 9, cx, cy)
    for i in range(3):
        ln(d, [(140 + i * 9, 146 + i * 5), (160 + i * 9, 168 + i * 4)], 1.4, K, 0.4, seed + 10 + i, cx, cy)
    # head: black hair from above, red ear + bit of cheek
    hx, hyy = -150, -150 + hy
    poly(d, ell(hx + 6, hyy + 24, 62, 48, -0.6), R, 2.6, K, 0.8, seed + 13, cx, cy)  # face side in light
    poly(d, chain(ell(hx, hyy, 82, 70, -0.6, 40, 0.9, 5.4)), K, 3, K, 1.4, seed + 14, cx, cy)
    for i in range(7):
        a = 1.0 + i * 0.6
        ln(d, [(hx + math.cos(a) * 20, hyy + math.sin(a) * 18), (hx + math.cos(a) * 70, hyy + math.sin(a) * 60)], 1.2, N3, 1.0, seed + 20 + i, cx, cy)
    poly(d, ell(hx + 60, hyy + 6, 12, 18, -0.6), R2, 2.0, K, 0.4, seed + 30, cx, cy)  # ear
    # hand by the face holding the photo
    poly(d, ell(hx + 40, hyy + 78, 34, 22, -0.3), R, 2.4, K, 0.8, seed + 31, cx, cy)

class Overhead(Shot):
    """bird's-eye bedroom: bed on a diagonal, red window light falling across floor"""
    def __init__(self, dur, late=False):
        self.dur = dur; self.late = late
        r = np.random.RandomState(5)
        self.drops = [(r.uniform(0, W), r.uniform(0, H), r.uniform(5, 16), r.uniform(0.6, 1.3)) for _ in range(70)]
    def light_poly(self):
        o = 90 if self.late else 0
        return [(-40, 330 + o), (400 + o, -60), (1120, 700 + o), (680 + o, 1180 + o)]
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        # floorboards
        grad(img, FULL, N3, N1, (300, 300), (900, 1900))
        for i in range(-20, 40):
            x0 = i * 70
            ln(d, [(x0, 0), (x0 + 900, 1920)], 1.6, K, 1.0, 400 + i)
        stipple(img, FULL, 2200, K, 0.5, 1.6, 7)
        # rug
        rug = [(80, 1300), (560, 1150), (700, 1650), (220, 1800)]
        poly(d, rug, N4, 3, K, 1.2, 9)
        poly(d, xf(rug, 390, 1475, 0, 0.82), None, 2, K, 1.0, 10)
        hatch(img, rug, 0.3, 14, 1.0, N2, 11)
        # bed (rotated)
        bc, ba = (560, 820), -0.36
        bed = xf([(560 - 320, 820 - 560), (560 + 320, 820 - 560), (560 + 320, 820 + 560), (560 - 320, 820 + 560)], *bc, ba)
        sh = xf(bed, *bc, 0, 1, 26, 30)
        d.polygon(sc(sh), fill=K)
        poly(d, bed, N3, 4, K, 1.0, 12)
        sheet = xf([(250, 520), (870, 520), (870, 1370), (250, 1370)], *bc, ba)
        poly(d, sheet, N4, 3, K, 1.4, 13)
        for i in range(9):  # sheet folds
            a = xf(bez((300 + i * 60, 560), (330 + i * 55, 800), (280 + i * 66, 1100), (320 + i * 60, 1340)), *bc, ba)
            ln(d, a, 1.6, K, 2.5, 14 + i)
        # headboard
        hb = xf([(220, 230), (900, 230), (900, 290), (220, 290)], *bc, ba)
        poly(d, hb, K, 3, K, 0.8, 30)
        # her old pillow, untouched (right) + his crushed pillow (left)
        p2 = xf(ell(735, 390, 120, 64), *bc, ba)
        poly(d, p2, B, 3, K, 1.2, 31)
        ln(d, xf(bez((650, 380), (700, 360), (760, 372), (820, 390)), *bc, ba), 1.6, K, 1.0, 32)
        p1 = xf(ell(410, 400, 130, 70), *bc, ba)
        poly(d, p1, N4, 3, K, 1.4, 33)
        # blanket bunched at the foot
        bl = xf(chain(bez((250, 1100), (400, 1060), (700, 1150), (870, 1080)), [(870, 1370), (250, 1370)]), *bc, ba)
        poly(d, bl, N3, 3, K, 1.8, 34)
        hatch(img, bl, 0.5, 11, 1.2, K, 35)
        # nightstand + lamp (off), cold cup
        ns = [(860, 160), (1060, 90), (1110, 270), (910, 340)]
        poly(d, ns, N3, 3, K, 1.0, 36)
        poly(d, ell(960, 200, 52, 52), K, 2.6, K, 0.8, 37)
        poly(d, ell(960, 200, 30, 30), N4, 2, K, 0.6, 38)
        poly(d, ell(1040, 230, 20, 20), B, 2, K, 0.5, 39)
        # empty chair with her shawl, bottom right
        ch = [(780, 1380), (1000, 1320), (1060, 1540), (840, 1600)]
        poly(d, ch, N3, 3, K, 1.0, 40)
        poly(d, [(770, 1360), (1010, 1295), (1022, 1335), (782, 1400)], K, 2, K, 0.8, 41)
        shawl = chain(bez((800, 1390), (880, 1360), (950, 1340), (1000, 1330)), bez((1000, 1330), (1030, 1420), (1040, 1500), (1050, 1560)), bez((1050, 1560), (960, 1590), (900, 1600), (850, 1610)), bez((850, 1610), (840, 1540), (820, 1460), (800, 1390)))
        poly(d, shawl, R2, 3, K, 1.4, 42)
        for i in range(6):
            ln(d, bez((820 + i * 30, 1380), (840 + i * 28, 1450), (860 + i * 20, 1530), (880 + i * 12, 1620)), 1.4, K, 1.2, 43 + i)
        # slippers on floor (hers, side by side)
        for i, sx in enumerate((300, 360)):
            poly(d, ell(sx, 1180 + i * 16, 22, 52, -0.36), R3, 2.4, K, 0.8, 50 + i)
        # ---- lit version (red)
        lit = img.copy()
        arr = np.array(lit).astype(np.int16)
        lum = arr[..., :3].mean(-1)
        red = np.zeros_like(arr)
        red[..., 0] = np.clip(60 + lum * 3.2, 0, 236); red[..., 1] = 3; red[..., 2] = np.clip(6 + lum * 0.1, 0, 14); red[..., 3] = 255
        dark = lum < 14
        red[dark] = (9, 4, 8, 255)
        lit = Image.fromarray(red.astype(np.uint8), 'RGBA')
        m = mask_of(self.light_poly()).filter(ImageFilter.GaussianBlur(3 * S))
        img.paste(lit, (0, 0), m)
        # window-frame shadow bars across the light
        dd = ImageDraw.Draw(img)
        L_ = self.light_poly()
        for f in (0.5,):
            a = (L_[0][0] + (L_[1][0] - L_[0][0]) * f, L_[0][1] + (L_[1][1] - L_[0][1]) * f)
            b = (L_[3][0] + (L_[2][0] - L_[3][0]) * f, L_[3][1] + (L_[2][1] - L_[3][1]) * f)
            ln(dd, [a, b], 16, K, 1.0, 60)
        a = ((L_[0][0] + L_[3][0]) / 2, (L_[0][1] + L_[3][1]) / 2); b = ((L_[1][0] + L_[2][0]) / 2, (L_[1][1] + L_[2][1]) / 2)
        ln(dd, [a, b], 14, K, 1.0, 61)
        return img
    def anim(self, img, d, t, k):
        # rain running down the glass, cast as shadows in the light patch
        m = mask_of(self.light_poly())
        tl = layer(); td = ImageDraw.Draw(tl)
        for (x, y, l, sp) in self.drops:
            yy = (y + t * 90 * sp) % H
            ln(td, [(x, yy), (x + 2, yy + l)], 2.2, R3 if (int(x) % 3) else K, 0.3, int(x))
        img.paste(Image.alpha_composite(img, tl), (0, 0), m)
        # the sob: shoulders heave in short bursts
        ph = t * 1.6
        heave = max(0, math.sin(ph * 2 * math.pi)) ** 2 * (1 if (int(ph) % 3) != 2 else 0.3)
        fl = layer(); fd = ImageDraw.Draw(fl)
        figure_curl(fd, 520, 700, heave, 70)
        fl = place(fl, (520, 700), 0.36, 1.3, xf([(520, 700)], 560, 820, -0.36)[0])
        img.alpha_composite(fl)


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
            wet = [(30, 40, 26), (-60, -90, 18)][: (1 if t > 1.2 else 0) + (1 if t > 2.6 else 0)]
        photo(img, d, cx, cy, -0.12 + trem, 1.25, 5, wet)
        hand_pinch(d, cx + 150, cy + 210, 0.5 + trem, 1.0, R, 8)
        if self.ending:
            # tear drops falling onto the print
            for t0, (px, py) in ((0.7, (500, 820)), (2.1, (400, 640))):
                if t0 - 0.6 < t < t0:
                    y = py - (t0 - t) / 0.6 * 900
                    poly(d, chain(bez((px, y - 26), (px + 10, y - 6), (px + 12, y + 6), (px, y + 12)), bez((px, y + 12), (px - 12, y + 6), (px - 10, y - 6), (px, y - 26))), B2, 2, K, 0.3, 90)
                elif t0 <= t < t0 + 0.25:
                    for a in range(6):
                        aa = a * 1.05; rr = 20 + (t - t0) * 160
                        ln(d, [(px + math.cos(aa) * rr * 0.5, py + math.sin(aa) * rr * 0.3), (px + math.cos(aa) * rr, py + math.sin(aa) * rr * 0.6)], 2.4, B2, 0.3, 91 + a)
    def post(self, arr, t):
        if self.ending and t > self.dur - 1.4:   # fade to black
            f = max(0.0, (self.dur - t - 0.3) / 1.1)
            arr = (arr.astype(np.uint16) * int(f * 256) >> 8).astype(np.uint8)
        return arr


def profile_head(d, img, ox, oy, seed=0):
    """big close-up, profile facing left, eyes shut, red skin, black hair"""
    def P(pts): return [(x + ox, y + oy) for x, y in pts]
    # hoodie
    poly(d, P([(380, 1330), (560, 1260), (980, 1300), (1120, 1500), (1120, 1960), (300, 1960), (260, 1600)]), K, 3, K, 1.2, seed)
    for i in range(5):
        ln(d, P(bez((420 + i * 90, 1360), (440 + i * 90, 1500), (430 + i * 90, 1700), (450 + i * 90, 1960))), 1.6, N3, 1.4, seed + 1 + i)
    # neck
    poly(d, P([(400, 1100), (600, 1150), (640, 1330), (420, 1360)]), R2, 3, K, 1.0, seed + 6)
    hatch(img, P([(420, 1110), (600, 1150), (640, 1330), (430, 1350)]), 1.1, 9, 1.4, K, seed + 7)
    face = chain(bez((470, 520), (400, 560), (370, 650), (362, 760)),   # forehead
                 bez((362, 760), (350, 790), (330, 830), (300, 880)),   # nose bridge
                 bez((300, 880), (282, 905), (292, 925), (325, 935)),   # tip
                 bez((325, 935), (318, 950), (308, 962), (312, 975)),   # upper lip
                 bez((312, 975), (318, 985), (316, 995), (310, 1003)),
                 bez((310, 1003), (318, 1020), (330, 1030), (326, 1050)),  # lower lip
                 bez((326, 1050), (330, 1090), (350, 1120), (400, 1130)),  # chin
                 bez((400, 1130), (480, 1140), (560, 1100), (620, 1030)),  # jaw
                 [(700, 900), (720, 600)])
    poly(d, P(face), R, 3.4, K, 1.0, seed + 8)
    # shadow side of cheek
    hatch(img, P([(470, 1000), (620, 1030), (690, 900), (520, 940)]), 0.9, 9, 1.4, K, seed + 9)
    # ear
    poly(d, P(chain(bez((600, 840), (650, 800), (700, 840), (690, 920)), bez((690, 920), (680, 990), (630, 990), (615, 960)))), R2, 3, K, 0.8, seed + 10)
    ln(d, P(bez((625, 870), (660, 850), (670, 900), (640, 940))), 2, K, 0.6, seed + 11)
    # hair
    hair = chain(bez((330, 640), (360, 480), (520, 420), (680, 450)), bez((680, 450), (860, 480), (900, 700), (850, 900)),
                 bez((850, 900), (820, 1000), (740, 1060), (690, 1050)), [(700, 900), (640, 760), (560, 720)],
                 bez((560, 720), (480, 700), (430, 640), (400, 680)), [(370, 690)])
    poly(d, P(hair), K, 3, K, 1.8, seed + 12)
    for i in range(10):
        ln(d, P(bez((380 + i * 40, 520 + i * 8), (450 + i * 40, 500), (560 + i * 30, 560 + i * 20), (640 + i * 20, 640 + i * 30))), 1.3, N4, 1.2, seed + 13 + i)
    # brow, shut eye squeezed, lashes
    ln(d, P(bez((372, 760), (400, 735), (440, 735), (470, 750))), 5, K, 0.6, seed + 30)
    ln(d, P(bez((376, 800), (400, 812), (430, 812), (462, 798))), 3.4, K, 0.5, seed + 31)
    for i in range(5):
        x = 384 + i * 17
        ln(d, P([(x, 808), (x - 6, 824)]), 2, K, 0.2, seed + 32 + i)
    ln(d, P(bez((440, 830), (450, 850), (462, 856), (470, 860))), 1.6, K, 0.4, seed + 40)  # crease
    ln(d, P(bez((392, 778), (410, 772), (430, 772), (450, 780))), 1.6, K, 0.4, seed + 41)  # squeeze line
    ln(d, P(bez((350, 935), (370, 940), (380, 960), (372, 985))), 1.8, K, 0.4, seed + 42)  # nostril/smile line
    # mouth open in a sob
    poly(d, P([(312, 985), (350, 990), (348, 1004), (314, 1002)]), K, 2, K, 0.4, seed + 43)


class Profile(Shot):
    def __init__(self, dur): self.dur = dur
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (900, 200), (100, 1900))
        # blinds of red light behind
        for i in range(9):
            y = 120 + i * 120
            poly(d, [(560, y), (1080, y - 60), (1080, y + 10), (560, y + 64)], R if i % 2 == 0 else R2, 0, K, 2, 100 + i)
        stipple(img, FULL, 5000, K, 0.5, 1.8, 101)
        return img
    def anim(self, img, d, t, k):
        ph = t * 1.4
        bump = max(0, math.sin(ph * 2 * math.pi)) ** 3 * (1 if int(ph) % 2 == 0 else 0.4)
        ox, oy = -bump * 6, bump * 14
        profile_head(d, img, ox, oy, 200)
        # tears: one runs from the eye down the cheek and drips off the chin
        path = bez((430, 828), (420, 900), (400, 1000), (380, 1126))
        for t0 in (0.2, 2.2):
            u = (t - t0) / 1.6
            if 0 <= u < 1:
                i = int(u * (len(path) - 1)); x, y = path[i]
                trail = [(px + ox, py + oy) for px, py in path[: i + 1]]
                if len(trail) > 1:
                    ln(d, trail, 3, B2, 0.3, 300)
                poly(d, ell(x + ox, y + oy, 7, 10), B2, 1.8, K, 0.2, 301)
            elif 1 <= u < 1.5:
                y = 1126 + (u - 1) ** 2 * 3200
                trail = [(px + ox, py + oy) for px, py in path]
                ln(d, trail, 2, (80, 90, 214, 160), 0.3, 302)
                poly(d, chain(bez((380, y - 18), (388, y - 4), (390, y + 6), (380, y + 10)), bez((380, y + 10), (370, y + 6), (372, y - 4), (380, y - 18))), B2, 1.8, K, 0.2, 303)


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
        n = len(msg) if t > 2.6 else int(len(msg) * min(1, t / 2.4))
        lines = [msg[:18], msg[18:n] if n > 18 else ''] if n > 18 else [msg[:n], '']
        tx(80, 308, lines[0], 22, K); tx(80, 344, lines[1], 22, K)
        if t > 3.0:
            tx(196, 410, 'not sent  (!)', 20, R)
        if (k // 6) % 2 == 0 and t <= 2.6:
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


def _persp(dst, src):
    """coefficients for PIL PERSPECTIVE mapping output (dst) -> input (src)"""
    M = []; b = []
    for (x, y), (u, v) in zip(dst, src):
        M.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.append(u)
        M.append([0, 0, 0, x, y, 1, -v * x, -v * y]); b.append(v)
    return np.linalg.solve(np.array(M, float), np.array(b, float)).tolist()


class Memory(Shot):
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
        cut = 3.2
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


def figure_back(d, cx, cy, shake, seed=0):
    """seen from behind, sitting on the bed edge, hunched, head bowed into his hands"""
    s = shake
    def P(pts): return [(x + cx, y + cy) for x, y in pts]
    back = chain(bez((-280, 440), (-300, 250), (-270, 60), (-220, -10 + s)), bez((-220, -10 + s), (-170, -80 + s), (-90, -96 + s), (0, -96 + s)),
                 bez((0, -96 + s), (90, -96 + s), (170, -80 + s), (220, -10 + s)), bez((220, -10 + s), (270, 60), (300, 250), (280, 440)))
    # nape of the neck catching the light, then the bowed head low between the shoulders
    poly(d, P(ell(0, -92 + s * 1.2, 52, 26)), R2, 2.6, K, 0.6, seed + 30)
    poly(d, P(back), K, 3, K, 1.6, seed)
    poly(d, P(ell(0, -120 + s * 1.5, 84, 70)), K, 3, K, 1.6, seed + 10)
    ln(d, P(ell(0, -120 + s * 1.5, 84, 70, 0, 30, math.pi * 1.08, math.pi * 1.92)), 4, R, 1.0, seed + 11)
    for i in range(7):
        a = math.pi * (1.1 + i * 0.13)
        ln(d, P([(0, -100 + s * 1.5), (math.cos(a) * 78, -120 + s * 1.5 + math.sin(a) * 64)]), 1.3, N3, 1.0, seed + 12 + i)
    # rim light from the window on both shoulders
    ln(d, P(bez((-262, 120), (-250, 20), (-200, -40 + s), (-110, -90 + s))), 5, R, 1.0, seed + 1)
    ln(d, P(bez((110, -90 + s), (200, -40 + s), (250, 20), (262, 120))), 5, R, 1.0, seed + 2)
    # hoodie folds, spine, upper arms pressed in
    for sx in (-1, 1):
        ln(d, P(bez((sx * 200, 0 + s), (sx * 230, 120), (sx * 220, 260), (sx * 200, 430))), 2.2, N3, 1.4, seed + 3 + sx)
        ln(d, P(bez((sx * 120, -60 + s), (sx * 140, 80), (sx * 130, 240), (sx * 140, 430))), 1.4, N3, 1.4, seed + 6 + sx)
    ln(d, P(bez((0, -60 + s), (6, 100), (-6, 260), (2, 430))), 2.4, N4, 1.4, seed + 9)


class BackView(Shot):
    """he sits on the bed facing the bright window; her shawl on the empty chair"""
    def __init__(self, dur): self.dur = dur
    def static(self):
        img = layer(N1); d = ImageDraw.Draw(img)
        grad(img, FULL, N3, N1, (540, 700), (540, 1920))
        stipple(img, FULL, 5000, K, 0.5, 1.6, 1000)
        win = [(250, 220), (830, 220), (830, 900), (250, 900)]
        grad(img, win, R, R2, (540, 220), (540, 900))
        stipple(img, win, 3000, R3, 0.5, 1.6, 1001)
        # city faint through the glass
        r = np.random.RandomState(2); x = 250
        while x < 830:
            w_ = r.uniform(50, 120); h_ = r.uniform(120, 360)
            d.rectangle(sc([(x, 900 - h_), (x + w_, 900)]), fill=R3)
            x += w_ + 10
        poly(d, win, None, 20, K, 0.8, 1002)
        ln(d, [(540, 220), (540, 900)], 16, K, 0.6, 1003)
        ln(d, [(250, 560), (830, 560)], 12, K, 0.6, 1004)
        # light spilling on the floor
        poly(d, [(250, 1300), (830, 1300), (1080, 1920), (0, 1920)], (232, 3, 6, 90), 0, K, 0, 1005)
        # bed
        poly(d, [(80, 1180), (1000, 1180), (1060, 1420), (20, 1420)], N4, 4, K, 1.2, 1006)
        hatch(img, [(20, 1420), (1060, 1420), (1060, 1520), (20, 1520)], 0.0, 8, 1.6, K, 1007)
        poly(d, [(20, 1420), (1060, 1420), (1060, 1520), (20, 1520)], None, 3, K, 1.0, 1008)
        for i in range(7):
            ln(d, bez((120 + i * 130, 1190), (140 + i * 130, 1260), (110 + i * 132, 1340), (130 + i * 130, 1415)), 1.6, K, 1.6, 1009 + i)
        # chair in the foreground left with her shawl
        poly(d, [(-40, 1400), (260, 1420), (240, 1920), (-40, 1920)], K, 3, K, 1.0, 1020)
        sh = chain(bez((-40, 1380), (100, 1360), (220, 1390), (290, 1450)), bez((290, 1450), (320, 1600), (280, 1800), (240, 1920)), [(-40, 1920)])
        poly(d, sh, R2, 3, K, 1.6, 1021)
        for i in range(8):  # paisley-ish border
            y = 1470 + i * 56
            poly(d, ell(250 - i * 3, y, 16, 22, 0.4), B, 2, K, 0.6, 1022 + i)
        for i in range(6):
            ln(d, bez((0 + i * 40, 1400), (20 + i * 40, 1560), (0 + i * 42, 1760), (20 + i * 40, 1920)), 1.6, K, 1.4, 1031 + i)
        return img
    def anim(self, img, d, t, k):
        ph = t * 1.5
        shake = (max(0, math.sin(ph * 2 * math.pi)) ** 2) * (10 if int(ph) % 3 else 4)
        figure_back(d, 560, 1040, shake, 1100)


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


class Caption(Shot):
    def __init__(self, dur): self.dur = dur
    def static(self):
        img = layer(K)
        return img
    def anim(self, img, d, t, k):
        a = int(255 * min(1, max(0, t / 0.6)) * min(1, max(0, (self.dur - t) / 0.5)))
        text(d, (540, 900), 'everything is where she left it.', 54, (232, 3, 6, a), SERIF, 'mm')
        if t > 1.1:
            a2 = int(a * min(1, (t - 1.1) / 0.5))
            text(d, (540, 990), 'nothing is the same.', 54, (232, 3, 6, a2), SERIF, 'mm')


SHOTS = [
    HandPhoto(3.5),        # her photo trembling in his hand
    Overhead(6.0),         # empty room from above, he is curled on the bed sobbing
    Profile(4.5),          # close: tears
    Window(5.5),           # outside the world goes on in the rain
    Bedside(5.0),          # missed calls, the reply he never sent, the clock
    Memory(5.5),           # the memory: small hand holding her finger, then alone
    BackView(5.0),         # sitting facing the window, her shawl on the chair
    Exterior(4.5),         # one red window in a city that kept moving
    HandPhoto(3.0, True),  # tears fall on the photo, fade
    Caption(2.5),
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

# ---------------------------------------------------------------- audio (original: rain, drone, sparse piano, clock)
def make_audio(path):
    sr = 44100; n = int(TOTAL * sr); t = np.arange(n) / sr
    r = np.random.RandomState(1)
    noise = r.normal(0, 1, n)
    # rain: high-passed noise with slow swell
    rain = noise - np.convolve(noise, np.ones(40) / 40, 'same')
    rain = np.convolve(rain, np.ones(4) / 4, 'same') * (0.05 + 0.02 * np.sin(t * 0.4))
    # low drone, D minor
    drone = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in [(73.42, .05, 0), (110.0, .03, 1), (146.83, .018, 2), (174.61, .012, 3)])
    drone *= np.clip(t / 3, 0, 1)
    out = rain + drone
    # sparse piano (additive with decay)
    notes = [(1.0, 587.3), (3.6, 440.0), (5.0, 523.3), (9.6, 349.2), (11.0, 440.0), (14.6, 392.0), (16.4, 349.2),
             (19.8, 293.7), (24.6, 587.3), (25.6, 523.3), (26.6, 440.0), (28.2, 466.2), (30.4, 349.2), (33.0, 293.7),
             (35.6, 440.0), (37.4, 392.0), (40.0, 349.2), (41.2, 293.7), (42.6, 220.0)]
    for st, f in notes:
        i0 = int(st * sr); L = min(n - i0, int(4.5 * sr))
        tt = np.arange(L) / sr
        env = np.exp(-tt * 1.3) * np.clip(tt / 0.008, 0, 1)
        tone = sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.6 for h in (1, 2, 3, 4))
        out[i0:i0 + L] += tone * env * 0.09
    # clock ticks during the bedside shot
    s0 = sum(s.dur for s in SHOTS[:4]); s1 = s0 + SHOTS[4].dur
    for sec in np.arange(s0 + 0.02, s1, 1.0):
        i0 = int(sec * sr); L = int(0.03 * sr)
        out[i0:i0 + L] += r.normal(0, 1, L) * np.exp(-np.arange(L) / (0.004 * sr)) * 0.25
    # fade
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
