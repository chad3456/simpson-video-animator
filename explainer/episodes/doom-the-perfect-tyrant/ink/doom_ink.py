"""Ink-monoprint story paintings for the Doctor Doom explainer.

Two-colour riso/monoprint look built on inkprint.py: black dry-brush ink plus one
accent ink (a deep Latverian green), on warm grey paper, with xerox grunge,
splatter and scratches. All shapes are drawn in code (original art, no traced frames).

python doom_ink.py OUTDIR            # writes every plate as JPG (1600x900)
python doom_ink.py OUTDIR throne     # one plate
"""
import math
import os
import sys

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import inkprint as ip  # noqa: E402

W, H = 1600, 900
GREEN = np.array([46, 86, 52], np.float32)
RED = np.array([168, 44, 34], np.float32)


class DCanvas(ip.Canvas):
    def __init__(self, seed=0, tone=(222, 219, 211)):
        super().__init__(W, H, seed, tone)
        self.layers = {"k": self.ink, "g": np.zeros((H, W), np.uint8), "r": np.zeros((H, W), np.uint8)}
        self.cur = "k"

    def use(self, layer):
        self.cur = layer
        self.ink = self.layers[layer]
        return self

    # carve paper back (negative space) out of every layer
    def erase(self, fn):
        m = np.zeros((H, W), np.uint8)
        fn(m)
        m = cv2.GaussianBlur(m, (0, 0), 1.2)
        for k in self.layers:
            L = self.layers[k]
            np.minimum(L, 255 - m, out=L)

    def poly(self, pts, dryness=0.4, angle=None, edge=3.0):
        P = np.array(pts, np.float32)
        P += self.rng.normal(0, 1.5, P.shape)
        P = P.astype(np.int32)
        x0, y0 = P.min(0)
        x1, y1 = P.max(0)
        self.brush_shape(lambda m, ox, oy: cv2.fillPoly(m, [P - [ox, oy]], 255), (x0, y0, x1, y1), angle, dryness, edge)

    def ell(self, cx, cy, rx, ry, dryness=0.4, angle=None, rot=0):
        self.brush_shape(lambda m, ox, oy: cv2.ellipse(m, (int(cx - ox), int(cy - oy)), (int(rx), int(ry)), rot, 0, 360, 255, -1),
                         (cx - rx, cy - ry, cx + rx, cy + ry), angle, dryness)

    def wash(self, x0, y0, x1, y1, density=0.5, opacity=0.8):
        """A soft, mottled accent wash (fire, glow, sky)."""
        self.photocopy(x0, y0, x1, y1, density=density, lines=False, opacity=opacity)

    def blot(self, cx, cy, r, opacity=0.85, scale=60):
        """Organic cloud of ink (smoke, fire, flames)."""
        R = int(r)
        h = w = 2 * R
        rng = self.rng
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        d = np.sqrt((xx - R) ** 2 + (yy - R) ** 2) / R
        n = ip.fbm(rng, h, w, scale, 4)
        a = np.clip((n * 1.2 - d * 0.9) * 4, 0, 1)
        self.add((a * 255 * opacity).astype(np.uint8), int(cx - R), int(cy - R))

    # ------------------------------------------------------------------ Doom
    def mask_face(self, cx, cy, s, erase=True):
        """The iron mask, front view, s = mask height. Black ink with paper slits."""
        w = s * 0.72
        pts = [(cx - w / 2, cy - s / 2), (cx + w / 2, cy - s / 2), (cx + w / 2 + s * 0.02, cy + s * 0.12),
               (cx + w * 0.36, cy + s * 0.42), (cx + w * 0.12, cy + s / 2), (cx - w * 0.12, cy + s / 2),
               (cx - w * 0.36, cy + s * 0.42), (cx - w / 2 - s * 0.02, cy + s * 0.12)]
        self.use("k").poly(pts, dryness=0.28, angle=90)
        if not erase:
            return

        def slits(m):
            ey = int(cy - s * 0.1)
            for sx in (-1, 1):
                x0 = int(cx + sx * s * 0.07)
                x1 = int(cx + sx * s * 0.27)
                cv2.line(m, (x0, ey), (x1, ey - int(s * 0.02)), 255, max(3, int(s * 0.045)), cv2.LINE_AA)
            # nose ridge highlight
            cv2.line(m, (int(cx), int(cy - s * 0.35)), (int(cx), int(cy + s * 0.12)), 140, max(1, int(s * 0.012)), cv2.LINE_AA)
            # mouth grille
            my = int(cy + s * 0.26)
            cv2.line(m, (int(cx - s * 0.16), my), (int(cx + s * 0.16), my), 255, max(2, int(s * 0.025)), cv2.LINE_AA)
            for k in range(-3, 4):
                x = int(cx + k * s * 0.045)
                cv2.line(m, (x, my - int(s * 0.05)), (x, my + int(s * 0.05)), 200, max(1, int(s * 0.012)), cv2.LINE_AA)
            # cheek seams and rivets
            for sx in (-1, 1):
                cv2.line(m, (int(cx + sx * s * 0.3), int(cy + s * 0.05)), (int(cx + sx * s * 0.2), int(cy + s * 0.38)), 120, max(1, int(s * 0.01)), cv2.LINE_AA)
                for k in range(3):
                    cv2.circle(m, (int(cx + sx * s * 0.31), int(cy - s * 0.38 + k * s * 0.13)), max(1, int(s * 0.016)), 220, -1, cv2.LINE_AA)
        self.erase(slits)

    def hood(self, cx, cy, s):
        """Green hood framing the mask (cy = mask centre, s = mask height)."""
        w = s * 1.15
        pts = [(cx, cy - s * 0.95), (cx + w * 0.42, cy - s * 0.78), (cx + w * 0.62, cy - s * 0.2), (cx + w * 0.66, cy + s * 0.55),
               (cx + w * 0.9, cy + s * 0.95), (cx - w * 0.9, cy + s * 0.95), (cx - w * 0.66, cy + s * 0.55), (cx - w * 0.62, cy - s * 0.2),
               (cx - w * 0.42, cy - s * 0.78)]
        self.use("g").poly(pts, dryness=0.5, angle=80)

    def doom(self, cx, base, h, pose="stand", cape=1.0, face=True, arm=None):
        """Full figure. pose: stand | throne | back. h = height in px."""
        s = h * 0.16                         # mask height
        hy = base - h + s * 0.75             # mask centre
        sh = base - h + s * 1.65             # shoulder line
        sw = h * 0.17                        # half shoulder width
        # cloak (green) behind
        cw = sw * 1.9 * cape
        self.use("g").poly([(cx - sw * 1.05, sh), (cx + sw * 1.05, sh), (cx + cw, base), (cx - cw, base)], dryness=0.55, angle=88)
        if pose != "back":
            # armoured body (black)
            self.use("k").poly([(cx - sw, sh), (cx + sw, sh), (cx + sw * 0.8, base - h * 0.42), (cx + sw * 0.62, base),
                                (cx + sw * 0.12, base), (cx, base - h * 0.2), (cx - sw * 0.12, base), (cx - sw * 0.62, base),
                                (cx - sw * 0.8, base - h * 0.42)], dryness=0.3, angle=90)
            # green tunic panel
            self.use("g").poly([(cx - sw * 0.75, sh + h * 0.08), (cx + sw * 0.75, sh + h * 0.08), (cx + sw * 0.95, base - h * 0.2),
                                (cx - sw * 0.95, base - h * 0.2)], dryness=0.45, angle=90)
            # belt
            self.use("k").bar(cx - sw * 0.85, base - h * 0.46, cx + sw * 0.85, base - h * 0.43, angle=0, dryness=0.2)
            # arms
            a = arm or "down"
            for sx in (-1, 1):
                if a == "raise" and sx == 1:
                    self.use("k").stroke([(cx + sw, sh + 6), (cx + sw * 1.8, sh - h * 0.12), (cx + sw * 2.1, sh - h * 0.3)], h * 0.07, 0.3)
                    self.use("k").ell(cx + sw * 2.12, sh - h * 0.33, h * 0.04, h * 0.045, 0.2)
                elif a == "throne":
                    self.use("k").stroke([(cx + sx * sw, sh + 6), (cx + sx * sw * 1.35, sh + h * 0.2), (cx + sx * sw * 1.55, sh + h * 0.3)], h * 0.075, 0.3)
                else:
                    self.use("k").stroke([(cx + sx * sw, sh + 6), (cx + sx * sw * 1.25, sh + h * 0.2), (cx + sx * sw * 1.2, base - h * 0.4)], h * 0.075, 0.3)
            self.hood(cx, hy, s)
            if face:
                self.mask_face(cx, hy, s)
            else:
                self.use("k").ell(cx, hy, s * 0.36, s * 0.48, 0.3)
        else:
            # from behind: hood and cloak only
            self.use("g").poly([(cx - s * 0.6, hy - s * 0.7), (cx + s * 0.6, hy - s * 0.7), (cx + sw * 1.1, sh + 8), (cx - sw * 1.1, sh + 8)], dryness=0.5, angle=88)
            self.use("k").stroke([(cx, hy - s * 0.4), (cx, base - h * 0.1)], 3, 0.6)

    def throne(self, cx, base, h):
        w = h * 0.55
        self.use("k").poly([(cx - w / 2, base - h), (cx - w * 0.3, base - h * 1.12), (cx, base - h * 1.2), (cx + w * 0.3, base - h * 1.12),
                            (cx + w / 2, base - h), (cx + w / 2, base), (cx - w / 2, base)], dryness=0.35, angle=90)
        self.use("k").bar(cx - w * 0.8, base - h * 0.42, cx + w * 0.8, base - h * 0.36, angle=0)
        self.use("k").bar(cx - w * 0.85, base - h * 0.42, cx - w * 0.72, base, angle=90)
        self.use("k").bar(cx + w * 0.72, base - h * 0.42, cx + w * 0.85, base, angle=90)

    def castle(self, cx, base, s, layer="k"):
        self.use(layer)
        self.poly([(cx - s, base), (cx - s, base - s * 0.5), (cx + s, base - s * 0.5), (cx + s, base)], 0.4)
        for dx, hh, ww in [(-0.9, 1.15, 0.18), (-0.45, 0.85, 0.16), (0.0, 1.45, 0.22), (0.45, 0.9, 0.16), (0.9, 1.2, 0.18)]:
            x = cx + dx * s
            self.poly([(x - ww * s, base - s * 0.4), (x - ww * s, base - hh * s), (x + ww * s, base - hh * s), (x + ww * s, base - s * 0.4)], 0.35, 90)
            self.poly([(x - ww * s * 1.25, base - hh * s), (x, base - hh * s - s * 0.38), (x + ww * s * 1.25, base - hh * s)], 0.35, 90)

        def windows(m):
            r = np.random.default_rng(int(cx))
            for _ in range(int(14)):
                x = int(cx + r.uniform(-0.95, 0.95) * s)
                y = int(base - r.uniform(0.25, 1.1) * s)
                cv2.rectangle(m, (x - 3, y - 7), (x + 3, y + 7), 255, -1)
        self.erase(windows)

    def mountains(self, y, layer="k", peaks=((200, 330), (520, 260), (900, 380), (1250, 300), (1500, 350)), op=1.0, snow=True):
        self.use(layer)
        pts = [(-40, y)]
        for x, hh in peaks:
            pts += [(x - hh * 0.9, y - hh * 0.15), (x, y - hh)]
        pts += [(W + 40, y - 60), (W + 40, y)]
        self.poly(pts + [(W + 40, y + 10), (-40, y + 10)], 0.55, 20)
        if snow:
            def caps(m):
                for x, hh in peaks:
                    cv2.fillPoly(m, [np.array([(x, y - hh), (x - hh * 0.22, y - hh * 0.72), (x - 6, y - hh * 0.8), (x + hh * 0.2, y - hh * 0.74)], np.int32)], 255)
            self.erase(caps)

    def person(self, cx, base, h, layer="k", dryness=0.35, lean=0.0, hair=False):
        self.use(layer).figure(cx, base, h, lean=lean, dryness=dryness)
        if hair:
            self.use(layer).ell(cx + lean * 0.15, base - h + h * 0.06, h * 0.1, h * 0.06, 0.3)

    def snow(self, n=1500):
        def flakes(m):
            r = self.rng
            for _ in range(n):
                cv2.circle(m, (int(r.uniform(0, W)), int(r.uniform(0, H))), int(r.random() ** 3 * 4) + 1, 255, -1, cv2.LINE_AA)
        self.erase(flakes)

    def label(self, x, y, s, size=26):
        # keep words inside the area the oversized, drifting plate always shows
        self.text(max(x, 150), min(max(y, 110), 740), s, size)

    # ------------------------------------------------------------------ output
    def render_plate(self):
        rng = self.rng
        self.use("k")
        ink = self.layers["k"].copy()
        if self.texts:
            from PIL import ImageDraw, ImageFont
            img = Image.new("L", (W, H), 0)
            d = ImageDraw.Draw(img)
            for x, y, s, size, spacing, alpha in self.texts:
                f = ImageFont.truetype(ip.FONT, size)
                cx = x
                for wd in s.split(" "):
                    d.text((cx, y), wd, font=f, fill=alpha)
                    cx += d.textlength(wd, font=f) + d.textlength(" ", font=f) * spacing
            np.maximum(ink, np.array(img), out=ink)
        paper = self.paper.astype(np.float32)
        out = paper.copy()
        for key, col, k in (("g", GREEN, 0.92), ("r", RED, 0.9)):
            a = self.layers[key].astype(np.float32)[..., None] / 255 * k
            out = out * (1 - a) + (col * (paper / 225.0)) * a
        a = ink.astype(np.float32)[..., None] / 255
        out = out * (1 - a) + (ip.INK_RGB * (paper / 225.0)) * a
        x = np.linspace(-1, 1, W, dtype=np.float32)[None, :]
        y = np.linspace(-1, 1, H, dtype=np.float32)[:, None]
        out *= (1 - 0.18 * (x ** 4 + y ** 4))[..., None]
        out += rng.normal(0, 2.4, out.shape[:2])[..., None]
        return Image.fromarray(out.clip(0, 255).astype(np.uint8))


# ====================================================================== plates
def throne(c):
    c.ghosts(5)
    c.use("k").photocopy(0, 0, W, 150, density=0.5, opacity=0.8)
    for x in (180, 420, 1180, 1420):                                  # pillars
        c.use("k").bar(x - 40, 120, x + 40, 900, angle=90, dryness=0.5)
    c.use("g").wash(560, 120, 1040, 900, 0.35, 0.55)                  # banner
    c.throne(800, 820, 560)
    c.doom(800, 830, 470, pose="stand", arm="throne", cape=0.9)
    c.use("k").bar(0, 820, W, 900, angle=0, dryness=0.45)
    c.use("k").splatter(300, 760, 26, drops=40)
    c.use("k").scratches(1100, 200, 1500, 600, n=10)
    c.use("k").speckle(500)


def mask(c):
    c.ghosts(6)
    c.use("k").photocopy(0, 640, W, 900, density=0.45, opacity=0.7)
    c.hood(800, 470, 520)
    c.mask_face(800, 470, 520)
    c.use("g").splatter(1180, 210, 30, drops=40, drips=2)
    c.use("k").scratches(80, 80, 500, 400, n=10)
    c.use("k").speckle(600)
    c.label(1150, 760, "a man who hid one scar", 26)
    c.label(1150, 800, "behind a whole face", 26)


def kirby(c):
    """1962: a giant hooded silhouette over a small city, like Death in armour."""
    c.ghosts(5)
    c.use("g").blot(800, 330, 420, 0.55, 90)
    c.doom(800, 900, 860, arm="raise", cape=1.2)
    c.use("k")
    for i, x in enumerate(range(0, W, 70)):                            # skyline
        hh = 90 + (i * 37) % 160
        c.bar(x, 900 - hh, x + 58, 900, angle=90, dryness=0.5)
    c.use("k").speckle(500)
    c.label(80, 80, "july 1962", 28)


def village(c):
    c.ghosts(5)
    c.mountains(560, "g", op=0.8)
    c.use("k").bar(0, 700, W, 900, angle=0, dryness=0.6)
    # caravan wagon
    c.use("k").poly([(980, 520), (1320, 520), (1320, 700), (980, 700)], 0.4, 0)
    c.use("k").poly([(960, 525), (1150, 440), (1340, 525)], 0.4, 0)
    for wx in (1040, 1260):
        c.use("k").brush_shape(lambda m, ox, oy, wx=wx: cv2.circle(m, (wx - ox, 720 - oy), 48, 255, 9), (wx - 50, 670, wx + 50, 770), 0, 0.3)
    c.erase(lambda m: cv2.rectangle(m, (1110, 560), (1190, 640), 255, -1))
    # fire and figures
    c.use("r").blot(560, 650, 70, 0.9, 25)
    c.use("k").splatter(560, 700, 14, drops=20, drips=0)
    c.person(470, 740, 230, hair=True)            # mother
    c.person(650, 740, 120)                       # child
    c.use("k").speckle(600)
    c.label(80, 80, "latveria. a romani camp. a boy called victor.", 26)


def witch(c):
    """The mother, the bargain, the fire."""
    c.ghosts(4)
    c.use("r").blot(800, 520, 430, 0.75, 70)
    c.use("k").blot(800, 250, 300, 0.55, 50)
    # horned shape in the smoke
    c.use("k").poly([(700, 200), (660, 60), (740, 170), (860, 170), (940, 60), (900, 200), (880, 330), (720, 330)], 0.6, 90)
    c.erase(lambda m: [cv2.ellipse(m, (750, 240), (24, 9), 15, 0, 360, 255, -1), cv2.ellipse(m, (850, 240), (24, 9), -15, 0, 360, 255, -1)])
    c.person(800, 860, 420, dryness=0.3, hair=True)
    c.use("k").stroke([(745, 560), (640, 470), (600, 400)], 22, 0.35)
    c.use("k").stroke([(855, 560), (960, 470), (1000, 400)], 22, 0.35)
    c.use("k").speckle(700)
    c.label(80, 60, "cynthia von doom. a witch. a deal she could not win.", 26)


def flight(c):
    """The father carries the boy into the snow."""
    c.ghosts(3)
    c.use("k").photocopy(0, 0, W, 900, density=0.35, opacity=0.5)
    c.mountains(640, "g", peaks=((300, 260), (800, 340), (1300, 280)))
    c.use("k").bar(0, 700, W, 900, angle=0, dryness=0.7)
    c.person(900, 820, 380, lean=-30)
    c.use("k").ell(960, 560, 50, 70, 0.3)          # the child in his arms
    for k, x in enumerate(range(1000, 1500, 70)):  # footprints
        c.use("k").ell(x, 770 + (k % 2) * 14, 12, 6, 0.3)
    c.snow(2200)
    c.label(80, 80, "his father carried him. the cold won.", 26)


def college(c):
    """Two students and a blackboard."""
    c.ghosts(4)
    c.use("k").poly([(140, 100), (1460, 100), (1460, 560), (140, 560)], 0.55, 0)
    def chalk(m):
        f = cv2.FONT_HERSHEY_SCRIPT_SIMPLEX
        for i, s in enumerate(["E = h v", "d/dt (psi) ...", "x' = x - vt", "?? NETHER-REALM ??", "R ~ 1/r^2"]):
            cv2.putText(m, s, (200 + (i % 2) * 600, 180 + i * 80), f, 1.6, 255, 2, cv2.LINE_AA)
    c.erase(chalk)
    c.person(470, 860, 380, hair=True)                     # Reed, pointing
    c.use("k").stroke([(500, 600), (600, 560), (660, 520)], 18, 0.35)
    c.use("g").figure(1120, 860, 360, dryness=0.3)         # Victor, in green
    c.use("k").speckle(500)
    c.label(80, 40, "state university. the only other mind in the room.", 24)


def blast(c):
    c.ghosts(4)
    c.use("k").poly([(560, 260), (1040, 260), (1080, 760), (520, 760)], 0.4, 90)
    c.erase(lambda m: [cv2.circle(m, (700 + i * 100, 360), 28, 255, 4) for i in range(3)] + [cv2.rectangle(m, (620, 480), (980, 560), 255, 3)])
    c.use("r").blot(800, 420, 380, 0.9, 40)
    c.use("k").splatter(820, 380, 70, drops=140, drips=4, spread=4.5)
    c.use("k").splatter(1150, 500, 30, drops=60)
    c.person(1250, 860, 260, lean=60)
    c.use("k").scratches(200, 100, 1400, 300, n=20)
    c.label(80, 820, "one wrong number. one small scar.", 26)


def tibet(c):
    c.ghosts(3)
    c.mountains(560, "k", peaks=((150, 300), (560, 420), (1000, 360), (1420, 440)))
    c.use("g").poly([(1080, 470), (1240, 470), (1240, 560), (1080, 560)], 0.4, 0)
    c.use("k").poly([(1060, 475), (1160, 420), (1260, 475)], 0.35, 0)
    c.use("k").photocopy(0, 800, W, 900, density=0.4, opacity=0.6)
    c.person(560, 840, 240, lean=-12, dryness=0.2)
    c.use("k").stroke([(620, 840), (780, 760), (920, 660), (1080, 560)], 4, 0.7)
    c.snow(1800)
    c.label(80, 80, "the roof of the world", 28)


def forge(c):
    c.ghosts(4)
    c.use("r").blot(800, 430, 360, 0.85, 35)
    c.use("k").poly([(470, 640), (1130, 640), (1060, 720), (900, 720), (900, 860), (700, 860), (700, 720), (540, 720)], 0.35, 0)
    c.mask_face(800, 470, 300)
    c.use("k").stroke([(200, 330), (420, 380), (560, 420)], 40, 0.35)
    c.use("k").stroke([(1400, 330), (1180, 380), (1040, 420)], 40, 0.35)
    c.use("k").splatter(800, 300, 20, drops=60)
    c.use("k").speckle(600)
    c.label(1000, 820, "he put it on before it cooled", 26)


def latveria(c):
    c.ghosts(4)
    c.use("g").wash(0, 0, W, 520, 0.3, 0.45)
    c.castle(1100, 420, 260)
    c.use("k").poly([(0, 520), (700, 380), (1500, 440), (W, 520), (W, 900), (0, 900)], 0.6, 10)
    for k in range(26):                                         # rooftops
        x = 60 + (k * 61) % 1500
        y = 600 + (k * 47) % 220
        c.use("k").poly([(x - 34, y), (x, y - 30), (x + 34, y), (x + 34, y + 30), (x - 34, y + 30)], 0.3, 0)
        c.erase(lambda m, x=x, y=y: cv2.rectangle(m, (x - 6, y + 6), (x + 6, y + 20), 255, -1))
    c.doom(330, 560, 330, arm="raise", cape=0.8)               # statue
    c.use("k").bar(250, 560, 410, 600, angle=0)
    c.use("k").speckle(500)
    c.label(80, 80, "no crime. no hunger. no choice.", 28)


def world(c):
    """One World Under Doom: crowds before a giant screen."""
    c.ghosts(4)
    c.use("k").poly([(330, 70), (1270, 70), (1270, 590), (330, 590)], 0.3, 0)
    c.erase(lambda m: cv2.rectangle(m, (360, 100), (1240, 560), 255, -1))
    c.use("g").wash(360, 100, 1240, 560, 0.45, 0.6)
    c.hood(800, 320, 250)
    c.mask_face(800, 320, 250)
    for row in range(4):
        y = 680 + row * 60
        for k in range(22):
            x = 40 + k * 74 + (row % 2) * 37
            c.use("k").ell(x, y - 26, 14, 16, 0.3)
            c.use("k").poly([(x - 26, y + 40), (x - 18, y - 8), (x + 18, y - 8), (x + 26, y + 40)], 0.35, 90)
    c.use("k").scratches(40, 40, 300, 400, n=8)
    c.label(1290, 120, "2025", 30)


def battleworld(c):
    """A god over a patchwork world."""
    c.ghosts(3)
    c.use("g").blot(800, 260, 480, 0.6, 110)
    c.doom(800, 640, 600, arm="raise", cape=1.4)
    rng = np.random.default_rng(7)
    for k in range(40):                                         # patchwork land
        x0 = rng.uniform(-50, W)
        y0 = rng.uniform(640, 860)
        c.use("k" if k % 3 else "g").photocopy(x0, y0, x0 + rng.uniform(80, 240), y0 + rng.uniform(30, 80), density=rng.uniform(0.3, 0.6), opacity=0.8)
    for x in (300, 520, 1100, 1320):
        c.person(x, 700, 60)
    c.use("k").speckle(600)
    c.label(80, 80, "battleworld. 2015. god is doom.", 26)


def kneel(c):
    """Reed and Victor at the end of everything."""
    c.ghosts(5)
    c.use("k").photocopy(0, 0, W, 900, density=0.3, opacity=0.4)
    c.use("k").bar(0, 760, W, 900, angle=0, dryness=0.6)
    c.person(1080, 780, 420, hair=True)                              # Reed standing
    # Doom kneeling: compress figure
    c.use("g").poly([(420, 520), (640, 520), (720, 780), (360, 780)], 0.5, 88)
    c.use("k").poly([(460, 520), (600, 520), (640, 700), (420, 700)], 0.3, 90)
    c.hood(530, 450, 130)
    c.mask_face(530, 450, 130)
    c.use("k").splatter(800, 300, 24, drops=30, drips=3)
    c.label(80, 80, "\"you could have done better.\"", 28)


def hell(c):
    """Triumph and Torment: a soul let go."""
    c.ghosts(3)
    c.use("r").blot(800, 760, 480, 0.8, 50)
    c.use("k").blot(800, 880, 380, 0.6, 40)
    c.erase(lambda m: cv2.ellipse(m, (1120, 300), (170, 250), 0, 0, 360, 255, -1))
    c.use("k").brush_shape(lambda m, ox, oy: cv2.ellipse(m, (1120 - ox, 300 - oy), (170, 250), 0, 0, 360, 255, 6), (950, 50, 1290, 550), 0, 0.5)
    c.person(1120, 500, 360, layer="g", dryness=0.2, hair=True)
    c.doom(480, 870, 440, arm="raise", cape=0.9)
    c.use("k").scratches(900, 50, 1400, 300, n=14)
    c.label(80, 80, "the one person he ever tried to save", 26)


def mirror(c):
    """The end: the mask in his hand, his back to us."""
    c.ghosts(5)
    c.use("k").poly([(900, 120), (1360, 120), (1360, 760), (900, 760)], 0.4, 90)
    c.erase(lambda m: cv2.rectangle(m, (930, 150), (1330, 730), 255, -1))
    c.use("k").photocopy(930, 150, 1330, 730, density=0.3, opacity=0.45)
    c.use("k").ell(1130, 360, 70, 95, 0.4)                            # reflection
    c.doom(560, 900, 640, pose="back", cape=1.0)
    c.mask_face(820, 640, 110)
    c.use("k").speckle(500)
    c.label(80, 80, "the scar was small.", 30)
    c.label(80, 130, "the mask was a choice.", 30)


def valeria(c):
    """Unthinkable: a trade."""
    c.ghosts(4)
    c.use("r").blot(800, 450, 300, 0.65, 40)
    c.doom(560, 860, 520, arm="raise")
    c.person(1080, 860, 400, dryness=0.2, hair=True)
    c.use("k").scratches(950, 300, 1300, 800, n=20)
    c.use("k").splatter(820, 460, 34, drops=70, drips=3)
    c.label(80, 80, "power, for the only person who loved him", 26)


def empty(c):
    """The perfect world, and nothing to do in it."""
    c.ghosts(6)
    c.throne(800, 800, 420)
    c.doom(800, 810, 360, arm="throne", cape=0.8)
    c.use("k").bar(0, 800, W, 900, angle=0, dryness=0.5)
    c.label(80, 80, "a world that agreed with him", 28)
    c.label(80, 125, "about everything", 28)


PLATES = {f.__name__: f for f in [throne, mask, kirby, village, witch, flight, college, blast, tibet, forge, latveria, world,
                                   battleworld, kneel, hell, mirror, valeria, empty]}

if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    names = sys.argv[2:] or list(PLATES)
    for i, n in enumerate(names):
        c = DCanvas(seed=__import__("zlib").crc32(n.encode()) % 1000)
        PLATES[n](c)
        c.render_plate().save(os.path.join(out, n + ".jpg"), quality=88)
        print(n)
