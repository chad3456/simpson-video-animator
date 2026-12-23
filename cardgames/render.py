"""Renderer for THE WHOLE DECK: pixel-symbol collage + kinetic lowercase type.

python3 render.py                 # full film -> out/episode.mp4
python3 render.py --stills 5,60   # stills at seconds -> out/still_*.png
python3 render.py --range 0 30    # preview of a time range -> out/preview.mp4
"""
import json, math, os, subprocess, sys, random
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont
import numpy as np

import sprites as SP
import pixfont as PF

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
W, H, P = 1440, 1080, 6
LW, LH = W // P, H // P
FPS = 24

INK = (21, 20, 26); PAPER = (239, 233, 221); RED = (232, 67, 45)
BLUE = (46, 91, 255); YELLOW = (246, 195, 67); GREEN = (52, 168, 100)
BGS = {'ink': INK, 'paper': PAPER, 'red': RED, 'blue': BLUE, 'yellow': YELLOW, 'green': GREEN}
ACCENTS = [RED, BLUE, YELLOW, GREEN]

FD = '/usr/share/fonts/opentype/inter/'
F_DISPLAY = FD + 'InterDisplay-Bold.otf'
F_MED = FD + 'Inter-Medium.otf' if os.path.exists(FD + 'Inter-Medium.otf') else FD + 'InterDisplay-Medium.otf'
F_SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
_fc = {}


def font(path, size):
    k = (path, int(size))
    if k not in _fc:
        _fc[k] = ImageFont.truetype(path, int(size))
    return _fc[k]


def fg_for(bg):
    return PAPER if bg in (INK, BLUE, RED) else INK


def clean(s):
    return s.replace('_', ' ')


# ------------------------------------------------------------------ sprites
_spr = {}


def sprite(name, outline=None):
    """RGBA lowres sprite at scale 1; outline=(r,g,b) adds a 1px sticker edge."""
    k = (name, outline)
    if k in _spr:
        return _spr[k]
    rows = SP.parse(name)
    h, w = len(rows), len(rows[0])
    a = np.zeros((h + 2, w + 2, 4), np.uint8)
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in SP.PAL:
                a[y + 1, x + 1, :3] = SP.PAL[c]; a[y + 1, x + 1, 3] = 255
    if outline is not None:
        m = a[..., 3] > 0
        d = m.copy()
        d[1:] |= m[:-1]; d[:-1] |= m[1:]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]
        edge = d & ~m
        # lift dark fills so black shapes read on a dark ground
        rgb = a[..., :3].astype(int)
        dark = m & (rgb.sum(-1) < 90)
        inner = dark.copy()
        inner[1:] &= m[:-1]; inner[:-1] &= m[1:]; inner[:, 1:] &= m[:, :-1]; inner[:, :-1] &= m[:, 1:]
        nb = dark.copy(); nb[1:] &= dark[:-1]; nb[:-1] &= dark[1:]; nb[:, 1:] &= dark[:, :-1]; nb[:, :-1] &= dark[:, 1:]
        a[nb, :3] = (78, 78, 96)
        a[edge, :3] = outline; a[edge, 3] = 255
    im = Image.fromarray(a, 'RGBA')
    _spr[k] = im
    return im


def spr_scaled(name, s, bg):
    out = PAPER if bg == INK else None
    im = sprite(name, out)
    s = max(1, int(s))
    return im.resize((im.width * s, im.height * s), Image.NEAREST)


def shadow_of(im, col):
    a = np.array(im)
    sh = np.zeros_like(a)
    sh[..., :3] = col
    sh[..., 3] = (a[..., 3] > 0) * 255
    return Image.fromarray(sh, 'RGBA')


def paste_spr(canvas, name, s, cx, cy, bg, shadow=True):
    im = spr_scaled(name, s, bg)
    x = int(cx - im.width / 2); y = int(cy - im.height / 2)
    if shadow:
        sc = tuple(int(c * 0.78) for c in bg) if bg != INK else (0, 0, 0)
        off = max(1, int(s) // 2)
        sh = shadow_of(im, sc)
        canvas.paste(sh, (x + off, y + off), sh)
    canvas.paste(im, (x, y), im)
    return im.size


# ------------------------------------------------------------------ pixel text
def pix_text(canvas, text, scale, cx, cy, col, spacing=1, n=None):
    tw, th = PF.text_size(text, spacing)
    x0 = int(cx - tw * scale / 2); y0 = int(cy - th * scale / 2)
    d = ImageDraw.Draw(canvas)
    cnt = 0
    for (x, y) in PF.cells(text, spacing):
        cnt += 1
        if n is not None and cnt > n:
            break
        d.rectangle([x0 + x * scale, y0 + y * scale, x0 + (x + 1) * scale - 1, y0 + (y + 1) * scale - 1], fill=col)


# ------------------------------------------------------------------ full-res text
_tc = {}


def text_img(text, path, size, col):
    k = (text, path, int(size), col)
    if k in _tc:
        return _tc[k]
    f = font(path, size)
    l, t, r, b = f.getbbox(text)
    im = Image.new('RGBA', (r - l + 8, b - t + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((4 - l, 4 - t), text, font=f, fill=col + (255,))
    if len(_tc) > 400:
        _tc.clear()
    _tc[k] = im
    return im


def draw_text(img, text, path, size, col, cx, cy, anchor='mm'):
    im = text_img(text, path, size, col)
    if anchor == 'mm':
        x = int(cx - im.width / 2); y = int(cy - im.height / 2)
    elif anchor == 'lm':
        x = int(cx); y = int(cy - im.height / 2)
    img.paste(im, (x, y), im)
    return im.size


# ------------------------------------------------------------------ helpers
def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def pop(u, s):
    """Stepped pixel pop-in: small, overshoot, settle."""
    f = int(u * FPS)
    if f <= 0: return max(1, int(s * 0.5))
    if f == 1: return max(1, int(round(s * 1.15)))
    return s


def deco(canvas, seed, u, bg):
    """Collage confetti: a few accent pixel marks that twinkle."""
    rng = random.Random(seed)
    d = ImageDraw.Draw(canvas)
    for i in range(rng.randint(3, 6)):
        x = rng.randint(6, LW - 8); y = rng.randint(6, LH - 8)
        if abs(x - LW / 2) < LW * 0.3 and abs(y - LH / 2) < LH * 0.3:
            continue
        col = rng.choice([c for c in ACCENTS if c != bg])
        ph = rng.random() * 6
        if math.sin(u * 3 + ph) < -0.6:
            continue
        kind = rng.randint(0, 2)
        if kind == 0:
            d.rectangle([x, y, x + 1, y + 1], fill=col)
        elif kind == 1:
            d.rectangle([x - 1, y, x + 1, y], fill=col); d.rectangle([x, y - 1, x, y + 1], fill=col)
        else:
            d.rectangle([x, y, x + 2, y], fill=col)


# ------------------------------------------------------------------ cards
SUIT_OF = {'H': 'heart', 'D': 'diamond', 'S': 'spade', 'C': 'club'}
MICRO = {
    'heart': [".#.#.", "#####", "#####", ".###.", "..#.."],
    'diamond': ["..#..", ".###.", "#####", ".###.", "..#.."],
    'spade': ["..#..", ".###.", "#####", "#####", "..#.."],
    'club': [".###.", ".###.", "#####", "#####", "..#.."],
}
_cardc = {}


def card_face(spec):
    if spec in _cardc:
        return _cardc[spec]
    rank, suit = spec[:-1], spec[-1]
    sname = SUIT_OF[suit]
    red = suit in 'HD'
    col = RED if red else INK
    w, h = 34, 48
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=3, fill=INK)
    d.rounded_rectangle([1, 1, w - 2, h - 2], radius=2, fill=(255, 255, 255))
    pix_text(im, rank, 1, 3 + PF.text_size(rank)[0] / 2, 6, col)
    for y, r in enumerate(MICRO[sname]):
        for x, c in enumerate(r):
            if c == '#':
                d.point((3 + x, 11 + y), fill=col)
                d.point((w - 4 - x, h - 12 - y), fill=col)
    center = {'K': 'king', 'Q': 'queen', 'J': 'jack'}.get(rank, sname)
    if rank == 'A' and suit == 'S':
        d.ellipse([w / 2 - 12, h / 2 - 12, w / 2 + 12, h / 2 + 12], outline=RED)
    sp = sprite(center)
    im.paste(sp, (int(w / 2 - sp.width / 2), int(h / 2 - sp.height / 2)), sp)
    _cardc[spec] = im
    return im


def paste_rot(canvas, im, px, py, ang, pivot_bottom=True):
    """Rotate im about its bottom-centre and put that point at (px, py)."""
    w, h = im.size
    S = 2 * h + 4
    box = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    box.paste(im, (S // 2 - w // 2, S // 2 - h), im)
    r = box.rotate(ang, resample=Image.NEAREST)
    canvas.paste(r, (int(px - S / 2), int(py - S / 2)), r)


# ------------------------------------------------------------------ shot renderers
def r_big(c, img, sh, u, D, bg, fg):
    text = clean(sh['args'][0]) if sh['args'] else ''
    n = len(text)
    size = min(980, int(W * 1.35 / max(1, n * 0.55)))
    k = 1.10 - 0.10 * ease(u / D)
    im = text_img(text, F_DISPLAY, size, fg)
    im2 = im.resize((int(im.width * k), int(im.height * k)), Image.BILINEAR)
    drift = (0.5 - u / D) * 160
    x = int(W / 2 - im2.width / 2 + drift); y = int(H / 2 - im2.height / 2 + size * 0.04)
    return [('img', im2, x, y)]


def r_line(c, img, sh, u, D, bg, fg):
    text = clean(sh['args'][0])
    n = int(len(text) * min(1, u / 0.5)) if u < 0.5 else len(text)
    return [('line', text, n)]


def r_sym(c, img, sh, u, D, bg, fg):
    name = sh['args'][0]
    rows = SP.parse(name)
    s = max(2, min(7, int(110 / max(len(rows), len(rows[0])))))
    bob = round(math.sin(u * 2.4) * 1)
    paste_spr(c, name, pop(u, s), LW / 2, LH * 0.45 + bob, bg)
    out = []
    if len(sh['args']) > 1:
        out.append(('label', clean(sh['args'][1]), W / 2, H * 0.86))
    return out


def r_row(c, img, sh, u, D, bg, fg):
    names = sh['args'][0].split(',')
    labels = sh['args'][1].split('|') if len(sh['args']) > 1 else []
    n = len(names)
    sw = max(len(SP.parse(x)[0]) for x in names)
    s = max(2, min(6, int((LW - 16) / (n * (sw + 4)))))
    gapx = (LW - 8) / n
    out = []
    for i, nm in enumerate(names):
        st = i * min(0.35, D * 0.6 / n)
        if u < st:
            continue
        cx = 4 + gapx * (i + 0.5)
        bob = round(math.sin(u * 2.4 + i) * 1)
        paste_spr(c, nm, pop(u - st, s), cx, LH * 0.46 + bob, bg)
        if i < len(labels):
            out.append(('label', clean(labels[i]), cx * P, H * 0.80))
    return out


def r_scatter(c, img, sh, u, D, bg, fg):
    names = sh['args'][0].split(',')
    rng = random.Random(sh['seed'])
    n = len(names)
    cols = math.ceil(math.sqrt(n * 1.5)); rows = math.ceil(n / cols)
    slots = [(i % cols, i // cols) for i in range(cols * rows)]
    rng.shuffle(slots)
    for i, nm in enumerate(names):
        gx, gy = slots[i]
        cx = (gx + 0.5) * LW / cols + rng.uniform(-10, 10)
        cy = (gy + 0.5) * LH / rows + rng.uniform(-8, 8)
        s = rng.choice([2, 3, 3, 4])
        st = rng.uniform(0, min(0.9, D * 0.5))
        if u < st:
            continue
        dx = math.sin(u * 0.7 + i) * 2; dy = math.cos(u * 0.6 + i * 1.3) * 2
        paste_spr(c, nm, pop(u - st, s), cx + dx, cy + dy, bg)
    return []


def r_grid(c, img, sh, u, D, bg, fg):
    name = sh['args'][0]; N = int(sh['args'][1])
    rows_ = SP.parse(name)
    sh_, sw_ = len(rows_) + 2, len(rows_[0]) + 2
    best = None
    for cols in range(1, N + 1):
        rows = math.ceil(N / cols)
        s = min((LW - 16) / (cols * sw_ * 1.15), (LH - 20) / (rows * sh_ * 1.15))
        if best is None or s > best[0]:
            best = (s, cols, rows)
    s, cols, rows = best
    si = max(1, int(s))
    cw, ch = sw_ * si * 1.15, sh_ * si * 1.15
    x0 = LW / 2 - cols * cw / 2; y0 = LH / 2 - rows * ch / 2
    span = min(D * 0.7, 1.6)
    for i in range(N):
        st = span * i / N
        if u < st:
            continue
        gx, gy = i % cols, i // cols
        paste_spr(c, name, si if u - st > 1 / FPS else max(1, si - 1), x0 + (gx + 0.5) * cw, y0 + (gy + 0.5) * ch, bg,
                  shadow=si >= 2)
    return []


def r_year(c, img, sh, u, D, bg, fg):
    y = sh['args'][0]
    place = clean(sh['args'][1]) if len(sh['args']) > 1 else ''
    tw, th = PF.text_size(y)
    s = max(2, min(7, int((LW - 30) / tw)))
    shown = y
    if u < 0.4:
        rng = random.Random(int(u * FPS) + sh['seed'])
        shown = ''.join(rng.choice('0123456789') if ch.isdigit() else ch for ch in y)
    acc = RED if bg != RED else YELLOW
    pix_text(c, shown, s, LW / 2 + s // 2, LH * 0.42 + s // 2, tuple(int(v * 0.6) for v in bg) if bg != INK else (0, 0, 0))
    pix_text(c, shown, s, LW / 2, LH * 0.42, fg)
    bw = int(tw * s * ease(u / 0.6))
    ImageDraw.Draw(c).rectangle([LW / 2 - tw * s / 2, LH * 0.42 + th * s / 2 + 5,
                                 LW / 2 - tw * s / 2 + bw, LH * 0.42 + th * s / 2 + 6], fill=acc)
    return [('label', place.lower(), W / 2, H * 0.80)] if place and u > 0.25 else []


def r_route(c, img, sh, u, D, bg, fg):
    places = [clean(p) for p in sh['args'][0].split(',')]
    n = len(places)
    pts = []
    for i in range(n):
        x = LW * 0.1 + LW * 0.8 * i / max(1, n - 1)
        y = LH * 0.5 + math.sin(i * 1.7 + 0.6) * LH * 0.14
        pts.append((x, y))
    prog = ease(u / max(0.5, D * 0.75)) * (n - 1)
    d = ImageDraw.Draw(c)
    acc = RED if bg != RED else YELLOW
    # dotted path
    head = pts[0]
    for i in range(n - 1):
        seg = max(0, min(1, prog - i))
        if seg <= 0:
            break
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = int(math.hypot(x1 - x0, y1 - y0))
        for k in range(0, int(L * seg), 3):
            t = k / L
            px, py = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            d.rectangle([px, py, px + 1, py + 1], fill=fg)
        head = (x0 + (x1 - x0) * seg, y0 + (y1 - y0) * seg)
    out = []
    for i, (x, y) in enumerate(pts):
        if prog >= i - 0.02:
            d.rectangle([x - 3, y - 3, x + 3, y + 3], fill=acc)
            d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=fg if bg != INK else PAPER)
            off = -0.13 if i % 2 == 0 else 0.13
            out.append(('small', places[i].lower(), x * P, (y / LH + off) * H))
    cb = spr_scaled('cardback', 1, bg)
    c.paste(cb, (int(head[0] - cb.width / 2), int(head[1] - cb.height - 4)), cb)
    return out


def r_fan(c, img, sh, u, D, bg, fg):
    N = int(sh['args'][0])
    rng = random.Random(sh['seed'])
    ranks = ['A', 'K', 'Q', 'J', '10', '9', '7', '5', '3']
    specs = [rng.choice(ranks) + rng.choice('HDSC') for _ in range(N)]
    spread = 70 * ease(u / 0.7)
    for i, sp in enumerate(specs):
        ang = spread * (i / max(1, N - 1) - 0.5) * -1
        im = card_face(sp)
        im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
        paste_rot(c, im, LW / 2, LH * 0.86, ang)
    return []


def r_cards(c, img, sh, u, D, bg, fg):
    specs = sh['args'][0].split(',')
    n = len(specs)
    sc = 3 if n == 1 else (2 if n <= 4 else 1)
    cw = 34 * sc
    gap = min(cw + 8, (LW - 10) / n)
    for i, sp in enumerate(specs):
        st = i * 0.12
        if u < st:
            continue
        k = ease((u - st) / 0.35)
        im = card_face(sp)
        im = im.resize((im.width * sc, im.height * sc), Image.NEAREST)
        cx = LW / 2 + (i - (n - 1) / 2) * gap
        cy = LH * 0.5 + (1 - k) * LH * 0.7
        sh_ = shadow_of(im, (0, 0, 0) if bg == INK else tuple(int(v * 0.78) for v in bg))
        c.paste(sh_, (int(cx - im.width / 2) + sc, int(cy - im.height / 2) + sc), sh_)
        c.paste(im, (int(cx - im.width / 2), int(cy - im.height / 2)), im)
    return []


def r_chap(c, img, sh, u, D, bg, fg):
    num = sh['args'][0].zfill(2)
    title = clean(sh['args'][1])
    s = 9
    pix_text(c, num, s, LW / 2, LH * 0.36, fg, n=int(200 * ease(u / 0.5)))
    for i, nm in enumerate(['heart', 'spade', 'diamond', 'club']):
        st = 0.25 + i * 0.1
        if u > st:
            paste_spr(c, nm, 2, LW / 2 + (i - 1.5) * 26, LH * 0.84, bg)
    return [('title', title, W / 2, H * 0.62)] if u > 0.3 else []


def r_count(c, img, sh, u, D, bg, fg):
    a, b = int(sh['args'][0]), int(sh['args'][1])
    label = clean(sh['args'][2]) if len(sh['args']) > 2 else ''
    v = int(round(a + (b - a) * ease(u / max(0.4, D * 0.6))))
    # pixel tick bar
    d = ImageDraw.Draw(c)
    acc = RED if bg != RED else YELLOW
    nt = min(b, 60)
    for i in range(int(nt * (v - a) / max(1, b - a))):
        x = LW / 2 - nt * 1.5 + i * 3
        d.rectangle([x, LH * 0.80, x + 1, LH * 0.80 + 3], fill=acc)
    return [('count', str(v), W / 2, H * 0.40), ('label', label, W / 2, H * 0.68)]


def r_quote(c, img, sh, u, D, bg, fg):
    text = '\u201c' + clean(sh['args'][0]) + '\u201d'
    return [('quote', text, int(len(text) * min(1, u / 0.6)))]


def silhouette(c, cx, base, col, s=1.0):
    d = ImageDraw.Draw(c)
    hr = 17 * s
    d.ellipse([cx - hr, base - 92 * s, cx + hr, base - 92 * s + hr * 2.1], fill=col)
    d.rectangle([cx - 8 * s, base - 58 * s, cx + 8 * s, base - 48 * s], fill=col)
    d.ellipse([cx - 52 * s, base - 50 * s, cx + 52 * s, base + 40 * s], fill=col)


def r_fig(c, img, sh, u, D, bg, fg):
    name = sh['args'][0]
    col = INK if bg != INK else (60, 60, 75)
    if bg == BLUE: col = (20, 34, 110)
    if bg == RED: col = (120, 25, 20)
    silhouette(c, LW * 0.5, LH + 6, col, 1.15)
    d = ImageDraw.Draw(c)
    for i in range(3):
        if u > 0.15 + i * 0.12:
            x = LW * 0.5 + 16 + i * 8; y = LH * 0.42 - i * 9
            d.rectangle([x, y, x + 1 + i, y + 1 + i], fill=fg)
    if u > 0.5:
        paste_spr(c, name, pop(u - 0.5, 4), LW * 0.70, LH * 0.24 + round(math.sin(u * 2.4)), bg)
    return []


SKIN = (238, 186, 140); SKIN_D = (196, 132, 92)


def r_hand(c, img, sh, u, D, bg, fg):
    rng = random.Random(sh['seed'])
    specs = ['AS', 'KH', 'QD', 'JC', '10H']
    rng.shuffle(specs)
    spread = 64 * ease(u / 0.6)
    px, py = LW * 0.52, LH * 0.80
    for i, sp in enumerate(specs):
        ang = spread * (0.5 - i / 4)
        im = card_face(sp).resize((68, 96), Image.NEAREST)
        paste_rot(c, im, px, py + 4, ang)
    d = ImageDraw.Draw(c)
    # palm + wrist with ink outline
    for o, col in ((1, INK), (0, SKIN)):
        d.rectangle([px - 22 - o, py + 10 - o, px + 18 + o, LH + 2], fill=col)
        d.ellipse([px - 30 - o, py - 14 - o, px + 26 + o, py + 34 + o], fill=col)
        # thumb over the front of the cards
        d.polygon([(px - 26 - o, py + 4), (px - 6 + o, py - 30 - o), (px + 6 + o, py - 26 - o), (px - 10 + o, py + 10 + o)],
                  fill=col)
        d.ellipse([px - 6 - o, py - 36 - o, px + 8 + o, py - 22 + o], fill=col)
    d.line([(px - 4, py - 26), (px + 2, py - 30)], fill=SKIN_D)
    d.line([(px - 16, py + 18), (px + 8, py + 22)], fill=SKIN_D)
    # cuff
    d.rectangle([px - 23, LH - 14, px + 19, LH + 2], fill=INK if bg != INK else BLUE)
    return []


def r_split(c, img, sh, u, D, bg, fg):
    a, b = sh['args'][0].split('|')
    sa = max(2, min(6, int(64 / max(len(SP.parse(a)), len(SP.parse(a)[0])))))
    sb = max(2, min(6, int(64 / max(len(SP.parse(b)), len(SP.parse(b)[0])))))
    paste_spr(c, a, pop(u, sa), LW * 0.26, LH * 0.48 + round(math.sin(u * 2.4)), bg)
    d = ImageDraw.Draw(c)
    acc = RED if bg != RED else YELLOW
    t2 = D * 0.35
    if u > t2 * 0.6:
        L = int(24 * ease((u - t2 * 0.6) / 0.3))
        x0 = LW / 2 - 12
        d.rectangle([x0, LH * 0.48 - 1, x0 + L, LH * 0.48 + 1], fill=acc)
        if L >= 20:
            for k in range(5):
                d.rectangle([x0 + 20 + k - 4, LH * 0.48 - (4 - k), x0 + 20 + k - 4, LH * 0.48 + (4 - k)], fill=acc)
    if u > t2:
        paste_spr(c, b, pop(u - t2, sb), LW * 0.74, LH * 0.48 + round(math.sin(u * 2.4 + 1)), bg)
    return []


def r_title(c, img, sh, u, D, bg, fg):
    main = clean(sh['args'][0]); sub = clean(sh['args'][1]) if len(sh['args']) > 1 else ''
    for i, nm in enumerate(['heart', 'spade', 'diamond', 'club']):
        st = i * 0.12
        if u > st:
            paste_spr(c, nm, pop(u - st, 3), LW / 2 + (i - 1.5) * 34, LH * 0.27, bg)
    out = [('titlebig', main, W / 2, H * 0.55)]
    if sub and u > 0.6:
        out.append(('label', sub, W / 2, H * 0.70))
    return out


def r_word(c, img, sh, u, D, bg, fg):
    word = sh['args'][0].upper()
    tw, th = PF.text_size(word)
    cell = max(4, int((LW - 30) / tw))
    x0 = LW / 2 - tw * cell / 2; y0 = LH * 0.45 - th * cell / 2
    rng = random.Random(sh['seed'])
    suits = ['heart', 'spade', 'diamond', 'club']
    d = ImageDraw.Draw(c)
    gather = min(1.6, D * 0.4)
    disperse0 = D * 0.72
    for i, (gx, gy) in enumerate(PF.cells(word)):
        tx, ty = x0 + gx * cell, y0 + gy * cell
        sx, sy = rng.uniform(-20, LW + 20), rng.uniform(-20, LH + 20)
        delay = rng.uniform(0, gather * 0.4)
        k = ease((u - delay) / (gather * 0.6))
        x = sx + (tx - sx) * k; y = sy + (ty - sy) * k
        if u > disperse0:
            q = (u - disperse0) / (D - disperse0)
            if rng.random() < q * 1.4:
                continue
            ang = rng.uniform(0, 6.28)
            x += math.cos(ang) * q * 40; y += math.sin(ang) * q * 40 - q * 10
        sname = suits[(gx // 6 + gy) % 4]
        colr = RED if sname in ('heart', 'diamond') else INK
        cs = cell - 1
        d.rectangle([x, y, x + cs - 1, y + cs - 1], fill=INK)
        d.rectangle([x + 1, y + 1, x + cs - 2, y + cs - 2], fill=(255, 255, 255))
        m = MICRO[sname]
        ox, oy = int(x + (cs - 5) / 2), int(y + (cs - 5) / 2)
        for yy, r in enumerate(m):
            for xx, ch in enumerate(r):
                if ch == '#':
                    d.point((ox + xx, oy + yy), fill=colr)
    return []


_field = None


def r_field(c, img, sh, u, D, bg, fg):
    global _field
    if _field is None:
        q = np.zeros((LH, LW, 3), np.float32)
        yy, xx = np.mgrid[0:LH, 0:LW]
        r = np.hypot((xx - LW * 0.5) / LW, (yy - LH * 0.45) / LH)
        g = np.clip(1 - r * 1.6, 0, 1)[..., None]
        base = np.array(PAPER, np.float32); hot = np.array((255, 248, 226), np.float32)
        _field = (base + (hot - base) * g).astype(np.uint8)
    c.paste(Image.fromarray(_field), (0, 0))
    rng = random.Random(sh['seed'])
    d = ImageDraw.Draw(c)
    for i in range(26):
        x = rng.uniform(0, LW); y0 = rng.uniform(0, LH); sp = rng.uniform(3, 9)
        y = (y0 - u * sp) % LH
        a = 0.5 + 0.5 * math.sin(u * 2 + i)
        col = tuple(int(PAPER[j] + (YELLOW[j] - PAPER[j]) * a * 0.6) for j in range(3))
        d.rectangle([x, y, x + 1, y + 1], fill=col)
    return []


R = {'big': r_big, 'line': r_line, 'sym': r_sym, 'row': r_row, 'scatter': r_scatter, 'grid': r_grid,
     'year': r_year, 'route': r_route, 'fan': r_fan, 'cards': r_cards, 'chap': r_chap, 'count': r_count,
     'quote': r_quote, 'fig': r_fig, 'hand': r_hand, 'split': r_split, 'title': r_title, 'word': r_word,
     'field': r_field}

CHAP_BG = [RED, BLUE, YELLOW, INK]


def shot_bg(sh, i):
    if sh['kind'] == 'chap':
        return CHAP_BG[int(sh['args'][0]) % 4] if int(sh['args'][0]) % 4 != 3 else GREEN
    if sh['kind'] == 'title':
        return INK
    return BGS.get(sh.get('bg', 'paper'), PAPER)


# ------------------------------------------------------------------ frame
class Film:
    def __init__(self, tl):
        self.tl = tl
        self.shots = tl['shots']
        for i, s in enumerate(self.shots):
            s['seed'] = i * 7919 + 13
        # chapter tag per shot
        cur = ''
        for s in self.shots:
            if s['kind'] == 'chap':
                cur = s['args'][0].zfill(2) + '  ' + clean(s['args'][1])
            s['tag'] = cur
        self.starts = [s['t0'] for s in self.shots]

    def shot_at(self, t):
        import bisect
        i = max(0, bisect.bisect_right(self.starts, t) - 1)
        return i, self.shots[i]

    def frame(self, t):
        i, sh = self.shot_at(t)
        bg = shot_bg(sh, i)
        fg = fg_for(bg)
        u = t - sh['t0']; D = max(0.05, sh['t1'] - sh['t0'])
        c = Image.new('RGBA', (LW, LH), bg + (255,))
        if sh['kind'] not in ('field', 'chap', 'title', 'big'):
            deco(c, sh['seed'], u, bg)
        ops = R[sh['kind']](c, None, sh, u, D, bg, fg)
        img = c.convert('RGB').resize((W, H), Image.NEAREST)
        for op in ops:
            kind = op[0]
            if kind == 'img':
                _, im, x, y = op
                img.paste(im, (x, y), im)
            elif kind == 'line':
                _, text, n = op
                full = text_img(text, F_MED, 64, fg)
                part = text_img(text[:n] or ' ', F_MED, 64, fg)
                x = int(W / 2 - full.width / 2); y = int(H / 2 - full.height / 2)
                img.paste(part, (x, y), part)
                if n < len(text) or int(u * 2.5) % 2 == 0:
                    cx = x + part.width + 6
                    ImageDraw.Draw(img).rectangle([cx, y + 8, cx + 14, y + full.height - 8],
                                                  fill=RED if bg != RED else INK)
            elif kind == 'label':
                _, text, x, y = op
                draw_text(img, text, F_MED, 50, fg, x, y)
            elif kind == 'small':
                _, text, x, y = op
                draw_text(img, text, F_MED, 38, fg, max(110, min(W - 110, x)), y)
            elif kind == 'title':
                _, text, x, y = op
                draw_text(img, text, F_DISPLAY, 104, fg, x, y)
            elif kind == 'titlebig':
                _, text, x, y = op
                draw_text(img, text, F_DISPLAY, 150, fg, x, y)
            elif kind == 'count':
                _, text, x, y = op
                draw_text(img, text, F_DISPLAY, 420, fg, x, y)
            elif kind == 'quote':
                _, text, n = op
                full = text_img(text, F_SERIF, 84, fg)
                part = text_img(text[:n] or ' ', F_SERIF, 84, fg)
                img.paste(part, (int(W / 2 - full.width / 2), int(H / 2 - full.height / 2)), part)
        if sh['kind'] not in ('chap', 'title', 'field', 'big') and sh['tag']:
            draw_text(img, sh['tag'], F_MED, 24, tuple(int(fg[j] * 0.55 + bg[j] * 0.45) for j in range(3)), 56, 54, 'lm')
        return img


def render_range(args):
    fa, fb, path = args
    tl = json.load(open(os.path.join(OUT, 'timeline.json')))
    film = Film(tl)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
           '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-tune', 'animation',
           '-pix_fmt', 'yuv420p', path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f in range(fa, fb):
        p.stdin.write(film.frame(f / FPS).tobytes())
    p.stdin.close(); p.wait()
    return path


def main():
    tl = json.load(open(os.path.join(OUT, 'timeline.json')))
    if '--stills' in sys.argv:
        film = Film(tl)
        for s in sys.argv[sys.argv.index('--stills') + 1].split(','):
            t = float(s)
            film.frame(t).save(os.path.join(OUT, f'still_{t:07.2f}.png'))
        return
    t0, t1 = 0, tl['total']
    if '--range' in sys.argv:
        k = sys.argv.index('--range'); t0, t1 = float(sys.argv[k + 1]), float(sys.argv[k + 2])
    fa, fb = int(t0 * FPS), int(t1 * FPS)
    nproc = 4
    seg = os.path.join(OUT, 'seg'); os.makedirs(seg, exist_ok=True)
    step = math.ceil((fb - fa) / nproc)
    jobs = [(fa + i * step, min(fb, fa + (i + 1) * step), os.path.join(seg, f'p{i}.mp4')) for i in range(nproc)]
    with Pool(nproc) as pool:
        paths = pool.map(render_range, jobs)
    lst = os.path.join(seg, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in paths))
    name = 'preview.mp4' if '--range' in sys.argv else 'episode.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-ss', str(t0), '-t', str(t1 - t0), '-i', os.path.join(OUT, 'episode.wav'),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k',
                    '-movflags', '+faststart', '-shortest', os.path.join(OUT, name)], check=True)
    print('wrote', os.path.join(OUT, name))


if __name__ == '__main__':
    main()
