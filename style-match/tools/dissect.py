#!/usr/bin/env python3
"""Dissect a reference video into a style profile: timing, motion, colour, texture and sound.

    python3 style-match/tools/dissect.py REF.mp4 [--out .style-match/<name>] [--crop auto|none|x,y,w,h]
                                         [--max-seconds 600] [--fps-cap 60]

Writes, under --out (default .style-match/<video name>/, gitignored):
  profile.json      the machine-readable style profile (schema in style-match/PROFILE.md)
  report.md         a human summary: tags, rhythm, camera grammar, palette, texture, per-shot table
  keyframes/        one frame from the middle of every shot (480 px), for Claude to look at
  contact.jpg       all keyframes on one sheet
  motion.png        activity, camera speed and cut timeline as a strip chart

Needs only ffmpeg/ffprobe, numpy and Pillow. Everything runs at low resolution, so a 1 minute 60 fps
clip takes about 20 to 40 seconds on a laptop CPU.

The frames and audio of someone else's video are for private study: keep the numbers, never ship the pixels.
"""
import argparse, json, math, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

AW = 256          # analysis width for motion and cuts
TW = 640          # texture-sample width


# ---------------------------------------------------------------- probing and decoding

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,avg_frame_rate:format=duration",
                        "-of", "json", path], capture_output=True, text=True, check=True)
    info = json.loads(r.stdout)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    num, den = (v.get("avg_frame_rate") or v["r_frame_rate"]).split("/")
    fps = float(num) / float(den) if float(den) else 30.0
    if not (1 < fps < 241):
        num, den = v["r_frame_rate"].split("/"); fps = float(num) / float(den)
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    return dict(width=int(v["width"]), height=int(v["height"]), fps=fps, duration=float(info["format"].get("duration", 0)), has_audio=has_audio)


def read_frames(path, vf, w, h, max_seconds, start=None):
    """Yield uint8 RGB frames (h, w, 3) from ffmpeg."""
    cmd = ["ffmpeg", "-loglevel", "error"] + (["-ss", str(start)] if start else []) + ["-i", path, "-t", str(max_seconds), "-vf", vf,
           "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = w * h * 3
    try:
        while True:
            b = p.stdout.read(n)
            if len(b) < n:
                break
            yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    finally:
        p.stdout.close(); p.wait()


def scaled_size(cw, ch, width):
    h = int(round(ch * width / cw / 2)) * 2
    return width, max(2, h)


def detect_crop(path, info, max_seconds):
    """Find the part of the frame that actually changes: strips browser chrome, letterbox bars and borders."""
    W, H = info["width"], info["height"]
    w, h = scaled_size(W, H, 320)
    dur = min(info["duration"] or max_seconds, max_seconds)
    step = max(dur / 48, 0.05)
    fr = np.stack([f.astype(np.int16).mean(2) for f in read_frames(path, f"fps=1/{step:.4f},scale={w}:{h}", w, h, max_seconds)])
    if len(fr) < 4:
        return None
    # a pixel is picture if it changes clearly in at least 3 sampled steps; page chrome and bars never do
    # (a passing cursor touches a pixel once or twice, and only a thin share of any row)
    changing = (np.abs(np.diff(fr, axis=0)) > 10).sum(0) >= 3
    rows, cols = np.where(changing.any(1))[0], np.where(changing.any(0))[0]
    if len(rows) < h * 0.1 or len(cols) < w * 0.1:
        return None
    # keep the rows/cols where a meaningful share of pixels change
    rr = np.where(changing.mean(1) > 0.04)[0]; cc = np.where(changing.mean(0) > 0.04)[0]
    if len(rr) == 0 or len(cc) == 0:
        return None
    y0, y1, x0, x1 = rr[0], rr[-1] + 1, cc[0], cc[-1] + 1
    if (y1 - y0) * (x1 - x0) > 0.93 * w * h:
        return None
    sx, sy = W / w, H / h
    x, y = int(x0 * sx) & ~1, int(y0 * sy) & ~1
    cw, ch = (int((x1 - x0) * sx) & ~1), (int((y1 - y0) * sy) & ~1)
    return [x, y, max(16, cw), max(16, ch)]


# ---------------------------------------------------------------- motion helpers

def hann(n):
    return np.hanning(n).astype(np.float32)


def phase_shift(a, b, win):
    """Shift (dx, dy) that moves block a onto block b, and a confidence 0..1."""
    A = np.fft.rfft2((a - a.mean()) * win); B = np.fft.rfft2((b - b.mean()) * win)
    R = B * np.conj(A); R /= np.abs(R) + 1e-6
    c = np.fft.irfft2(R, s=a.shape)
    iy, ix = np.unravel_index(np.argmax(c), c.shape)
    peak = c[iy, ix]
    h, w = c.shape

    def sub(cm, c0, cp):
        d = cm - 2 * c0 + cp
        return 0.0 if abs(d) < 1e-9 else 0.5 * (cm - cp) / d
    dx = ix + sub(c[iy, (ix - 1) % w], peak, c[iy, (ix + 1) % w])
    dy = iy + sub(c[(iy - 1) % h, ix], peak, c[(iy + 1) % h, ix])
    if dx > w / 2: dx -= w
    if dy > h / 2: dy -= h
    return dx, dy, float(peak)


class Motion:
    """Fits translation + zoom + rotation from a 3x3 grid of phase-correlated blocks."""
    def __init__(self, w, h):
        self.bs = bs = 64 if h >= 140 else 32
        self.win = np.outer(hann(bs), hann(bs))
        xs = np.linspace(bs / 2, w - bs / 2, 3); ys = np.linspace(bs / 2, h - bs / 2, 3)
        self.centres = [(x, y) for y in ys for x in xs]
        self.cx, self.cy = w / 2, h / 2

    def __call__(self, a, b):
        bs, rows, conf = self.bs, [], []
        for (x, y) in self.centres:
            x0, y0 = int(x - bs / 2), int(y - bs / 2)
            dx, dy, c = phase_shift(a[y0:y0 + bs, x0:x0 + bs], b[y0:y0 + bs, x0:x0 + bs], self.win)
            rows.append((x - self.cx, y - self.cy, dx, dy)); conf.append(c)
        conf = np.array(conf); wgt = np.clip(conf, 0.02, 1.0)
        M, v, W = [], [], []
        for (X, Y, dx, dy), wi in zip(rows, wgt):
            M += [[1, 0, X, -Y], [0, 1, Y, X]]; v += [dx, dy]; W += [wi, wi]
        M, v, W = np.array(M, float), np.array(v, float), np.sqrt(np.array(W))
        sol, *_ = np.linalg.lstsq(M * W[:, None], v * W, rcond=None)
        resid = float(np.sqrt(np.mean((M @ sol - v) ** 2)))
        return sol, resid, float(conf.mean())          # tx, ty (px), s (scale-1 per frame), r (rad per frame)


# ---------------------------------------------------------------- texture and colour

def box(a, r):
    """Box blur of a 2D float array with radius r (cumsum, edges clamped)."""
    if r < 1: return a
    p = np.pad(a, r, mode="edge")
    c = p.cumsum(0); c = np.vstack([np.zeros((1, c.shape[1])), c]); p = (c[2 * r + 1:] - c[:-2 * r - 1])
    c = p.cumsum(1); c = np.hstack([np.zeros((c.shape[0], 1)), c]); p = (c[:, 2 * r + 1:] - c[:, :-2 * r - 1])
    return p / (2 * r + 1) ** 2


def texture_stats(rgb):
    f = rgb.astype(np.float32) / 255
    L = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    gx = np.zeros_like(L); gy = np.zeros_like(L)
    gx[:, 1:-1] = (L[:, 2:] - L[:, :-2]) / 2; gy[1:-1] = (L[2:] - L[:-2]) / 2
    g = np.hypot(gx, gy)
    edges = g > 0.08
    lap = L[1:-1, 1:-1] * 4 - L[:-2, 1:-1] - L[2:, 1:-1] - L[1:-1, :-2] - L[1:-1, 2:]
    resid = L - box(L, 1)
    smooth = box(g, 3) < 0.02
    grain = float(resid[smooth].std()) if smooth.mean() > 0.02 else float(resid.std())
    h, w = L.shape
    ch, cw = max(2, h // 8), max(2, w // 8)
    corners = np.concatenate([L[:ch, :cw].ravel(), L[:ch, -cw:].ravel(), L[-ch:, :cw].ravel(), L[-ch:, -cw:].ravel()]).mean()
    centre = L[h // 3:2 * h // 3, w // 3:2 * w // 3].mean()
    # glow: brightness that spills softly around highlights
    bright = (L > 0.82).astype(np.float32)
    small = np.asarray(Image.fromarray((bright * 255).astype(np.uint8)).resize((w // 4, h // 4), Image.BILINEAR), np.float32) / 255
    halo = np.asarray(Image.fromarray((np.clip(box(small, 3) * 4, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR), np.float32) / 255
    ring = (halo > 0.15) & (bright < 0.5)
    glow = float(L[ring].mean() - np.median(L)) if ring.mean() > 0.003 and bright.mean() < 0.5 else 0.0
    # ink outlines: edge pixels that are much darker than the surrounding mean
    dark_edges = float(((L < box(L, 3) - 0.12) & edges).sum() / max(1, edges.sum()))
    q = Image.fromarray(rgb).resize((160, int(160 * h / w) or 1)).quantize(colors=64, method=Image.Quantize.MEDIANCUT)
    hist = np.bincount(np.asarray(q).ravel(), minlength=64) / q.size[0] / q.size[1]
    return dict(edge_density=float(edges.mean()), flatness=float((g < 0.012).mean()), grain=grain,
                sharpness=float(lap.var() * 1000), vignette=float((centre - corners) / max(centre, 1e-3)),
                glow=max(0.0, glow), outline=dark_edges, colour_count=int((hist > 0.004).sum()))


def hsv_stats(rgb):
    hsv = np.asarray(Image.fromarray(rgb).convert("HSV"), np.float32) / 255
    f = rgb.astype(np.float32) / 255
    L = f @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    s, v = hsv[..., 1], hsv[..., 2]
    hues = hsv[..., 0][(s > 0.25) & (v > 0.2)]
    hh = np.bincount((hues * 12).astype(int) % 12, minlength=12) / max(1, len(hues))
    return dict(saturation=float(s.mean()), brightness=float(L.mean()), contrast=float(L.std()),
                temperature=float((f[..., 0] - f[..., 2]).mean()), dark_share=float((L < 0.2).mean()),
                light_share=float((L > 0.85).mean()), vivid_share=float(((s > 0.55) & (v > 0.55)).mean()),
                hue_hist=hh.round(3).tolist())


def palette(frames, k=8):
    px = np.concatenate([np.asarray(Image.fromarray(f).resize((96, max(1, int(96 * f.shape[0] / f.shape[1])))), np.uint8).reshape(-1, 3) for f in frames])
    img = Image.fromarray(px.reshape(1, -1, 3))
    q = img.quantize(colors=k * 2, method=Image.Quantize.MEDIANCUT, kmeans=2)
    pal = np.array(q.getpalette()[: k * 2 * 3]).reshape(-1, 3)
    counts = np.bincount(np.asarray(q).ravel(), minlength=k * 2).astype(float)
    # merge near-duplicates
    out = []
    for i in np.argsort(-counts):
        if counts[i] <= 0: continue
        c = pal[i].astype(float)
        for o in out:
            if np.abs(o["rgb"] - c).sum() < 36:
                o["share"] += counts[i]; break
        else:
            out.append(dict(rgb=c, share=counts[i]))
    tot = sum(o["share"] for o in out)
    res = []
    for o in sorted(out, key=lambda o: -o["share"])[:k]:
        r, g, b = o["rgb"]
        mx, mn = max(r, g, b), min(r, g, b)
        res.append(dict(hex="#%02x%02x%02x" % (int(r), int(g), int(b)), share=round(o["share"] / tot, 3),
                        sat=round((mx - mn) / mx, 3) if mx else 0.0, lum=round((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, 3)))
    return res


# ---------------------------------------------------------------- audio

def audio_stats(path, max_seconds, cuts):
    sr = 22050
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-t", str(max_seconds), "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                       capture_output=True)
    x = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
    if len(x) < sr:
        return None
    hop, n = 512, 1024
    nfr = (len(x) - n) // hop
    idx = np.arange(n)[None, :] + hop * np.arange(nfr)[:, None]
    frames = x[idx] * np.hanning(n).astype(np.float32)
    mag = np.abs(np.fft.rfft(frames, axis=1))
    rms = np.sqrt((frames ** 2).mean(1)) + 1e-6
    db = 20 * np.log10(rms)
    loud = db > db.max() - 50
    flux = np.maximum(0, np.diff(np.log1p(mag * 10), axis=0)).sum(1)
    flux = np.concatenate([[0], flux])
    env = flux - np.convolve(flux, np.ones(16) / 16, "same")
    env = np.maximum(env, 0)
    dt = hop / sr
    # onsets: local maxima over mean + 1 std
    thr = env.mean() + env.std()
    peaks = [i for i in range(1, len(env) - 1) if env[i] > thr and env[i] >= env[i - 1] and env[i] >= env[i + 1]]
    onsets = []
    for p in peaks:
        if not onsets or (p - onsets[-1]) * dt > 0.08:
            onsets.append(p)
    onset_t = np.array(onsets) * dt
    # tempo from the autocorrelation of the onset envelope (60 to 180 bpm)
    e = env - env.mean()
    ac = np.correlate(e, e, "full")[len(e) - 1:]
    lo, hi = int(60 / 180 / dt), int(60 / 60 / dt)
    bpm, beat_conf = None, 0.0
    if hi < len(ac) and ac[0] > 0:
        lag = lo + int(np.argmax(ac[lo:hi]))
        bpm = round(60 / (lag * dt), 1); beat_conf = round(float(ac[lag] / ac[0]), 3)
    on_beat = None
    if len(cuts) and len(onset_t):
        on_beat = round(float(np.mean([np.min(np.abs(onset_t - c)) < 0.1 for c in cuts])), 3)
    speechish = None
    if mag.shape[1] > 200:
        band = mag[:, int(300 / sr * n):int(3400 / sr * n)].sum(1) / (mag.sum(1) + 1e-6)
        speechish = round(float(band[loud].mean()), 3) if loud.any() else None
    return dict(bpm=bpm, beat_confidence=beat_conf, onset_rate=round(len(onset_t) / (len(x) / sr), 2),
                loudness_db=round(float(db[loud].mean()), 1) if loud.any() else None,
                dynamic_range_db=round(float(np.percentile(db[loud], 95) - np.percentile(db[loud], 10)), 1) if loud.any() else None,
                silence_share=round(float(1 - loud.mean()), 3), cuts_on_onsets=on_beat, voice_band_share=speechish,
                onsets=[round(float(t), 3) for t in onset_t[:400]])


# ---------------------------------------------------------------- main analysis

def classify_easing(speed):
    s = np.asarray(speed, float)
    if len(s) < 6 or s.max() <= 1e-6:
        return "none"
    s = np.convolve(s, np.ones(3) / 3, "same")
    a, b, c = np.array_split(s, 3)
    a, b, c = a.mean(), b.mean(), c.mean()
    if b > 1.3 * a and b > 1.3 * c: return "ease-in-out"
    if a > 1.4 * c and a >= b * 0.9: return "ease-out"
    if c > 1.4 * a and c >= b * 0.9: return "ease-in"
    return "linear"


def smoothness(speed, held):
    """1 = camera speed changes gently from drawing to drawing, 0 = jerky."""
    v = speed[~held]
    v = v[v > 0.01]
    if len(v) < 6:
        return 1.0
    return round(float(1 / (1 + np.median(np.abs(np.diff(v))) / (np.median(v) + 1e-3))), 3)


def camera_label(tx, ty, zs, rs, jitter):
    """tx, ty: fraction of width per second the content moves; zs: zoom per second; rs: degrees per second."""
    cand = {"pan": abs(tx) / 0.025, "tilt": abs(ty) / 0.025, "zoom": abs(zs) / 0.03, "roll": abs(rs) / 3.0}
    k = max(cand, key=cand.get)
    if cand[k] < 1:
        return "handheld" if jitter > 0.004 else "static"
    if k == "pan": return "pan-right" if tx < 0 else "pan-left"        # content moving left = camera moving right
    if k == "tilt": return "tilt-down" if ty < 0 else "tilt-up"
    if k == "zoom": return "push-in" if zs > 0 else "pull-out"
    return "roll-cw" if rs > 0 else "roll-ccw"


def analyse(path, out, crop_arg="auto", max_seconds=600, fps_cap=60):
    info = probe(path)
    if crop_arg == "auto":
        crop = detect_crop(path, info, max_seconds)
    elif crop_arg in ("none", "", None):
        crop = None
    else:
        crop = [int(v) for v in crop_arg.split(",")]
    cw, ch = (crop[2], crop[3]) if crop else (info["width"], info["height"])
    cropf = f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}," if crop else ""
    fps = min(info["fps"], fps_cap)
    fpsf = f"fps={fps}," if info["fps"] > fps_cap + 0.5 else ""
    aw, ah = scaled_size(cw, ch, AW)
    print(f"[dissect] {os.path.basename(path)}: {info['width']}x{info['height']} @ {info['fps']:.2f} fps, {info['duration']:.1f}s"
          + (f"; cropped to {crop}" if crop else ""), file=sys.stderr)

    motion = Motion(aw, ah)
    lum_w = np.array([0.2126, 0.7152, 0.0722], np.float32)
    diffs, hdist, luma, sat_m, times = [], [], [], [], []
    cam = []           # per frame: (tx, ty, s, r, resid, conf) or None for a held frame
    prev = prev_u = None; prev_h = None; hist_ring = []
    for i, f in enumerate(read_frames(path, f"{cropf}{fpsf}scale={aw}:{ah}", aw, ah, max_seconds)):
        g = (f.astype(np.float32) @ lum_w)
        h = np.histogram(g, 32, (0, 255))[0].astype(np.float32); h /= h.sum()
        hs = np.concatenate([h, np.histogram(f[..., 0], 8, (0, 256))[0] / g.size, np.histogram(f[..., 2], 8, (0, 256))[0] / g.size])
        times.append(i / fps); luma.append(g.mean() / 255)
        mx, mn = f.max(2).astype(np.float32), f.min(2).astype(np.float32)
        sat_m.append(float(((mx - mn) / (mx + 1)).mean()))
        if prev is None:
            diffs.append(0.0); hdist.append(0.0); cam.append(None)
        else:
            d = float(np.abs(g - prev).mean())
            diffs.append(d); hdist.append(float(0.5 * np.abs(hs - prev_h).sum()))
            if d < 0.9:
                cam.append(None)          # held / duplicate frame
            else:
                sol, resid, conf = motion(prev_u, g)
                cam.append((*sol, resid, conf))
        if prev is None or diffs[-1] >= 0.9:
            prev_u = g
        prev, prev_h = g, hs
    n = len(times)
    if n < 3:
        sys.exit("[dissect] could not decode frames")
    dur = n / fps
    diffs, hdist, luma = np.array(diffs), np.array(hdist), np.array(luma)

    # ---- cuts (hard) and gradual transitions
    med = np.median(hdist[hdist > 0]) if (hdist > 0).any() else 0.01
    cut_thr = max(0.28, med * 6)
    cuts = []
    hw = max(2, int(fps * 0.5))
    for i in range(1, n):
        nb = np.concatenate([diffs[max(1, i - hw):i], diffs[i + 1:i + hw + 1]])
        nb = nb[nb > 0.9]
        spike = len(nb) == 0 or diffs[i] > 6 * np.median(nb)        # a lone jump in a quiet stretch: a cut between similar cards
        if (hdist[i] > cut_thr and diffs[i] > 12) or (spike and diffs[i] > 4 and hdist[i] > 0.04):
            lo, hi = max(1, i - 3), min(n, i + 4)
            if hdist[i] >= hdist[lo:hi].max() and (not cuts or times[i] - cuts[-1][0] > 0.2):
                cuts.append((times[i], "cut", i))
    k = max(3, int(round(fps * 0.4)))
    grad = []
    i = k
    while i < n:
        span = hdist[i - k + 1:i + 1]
        d_long = None
        if span.max() < cut_thr * 0.8 and span.sum() > max(0.45, cut_thr * 1.6) and diffs[i - k + 1:i + 1].mean() > 2:
            seg = luma[i - k:i + 1]
            kind = "fade-black" if seg.min() < 0.06 and seg.min() < min(seg[0], seg[-1]) - 0.05 else \
                   "fade-white" if seg.max() > 0.94 and seg.max() > max(seg[0], seg[-1]) + 0.05 else "dissolve"
            t = times[i - k // 2]
            if all(abs(t - c[0]) > 0.6 for c in cuts) and all(abs(t - g_[0]) > 0.6 for g_ in grad):
                grad.append((t, kind, i - k // 2)); i += k; continue
        i += 1
    events = sorted(cuts + grad)
    # merge transitions that are too close (flashes, strobes) and too short shots
    merged = []
    for e in events:
        if merged and e[0] - merged[-1][0] < 0.25:
            continue
        merged.append(e)
    bounds = [0.0] + [e[0] for e in merged] + [dur]
    kinds = ["start"] + [e[1] for e in merged]

    # ---- holds / drawn frame rate
    held = np.array([c is None for c in cam]); held[0] = False
    active = np.zeros(n, bool)
    win = max(1, int(fps * 0.25))
    moving = ~held
    cs = np.concatenate([[0], np.cumsum(moving)])
    for i in range(n):
        a, b = max(0, i - win), min(n, i + win + 1)
        active[i] = (cs[b] - cs[a]) >= 2
    for e in merged:                   # drop the cut frames themselves from the drawn-rate count
        active[max(0, e[2] - 1):e[2] + 1] = False
    act_unique = moving[active].mean() if active.any() else 1.0
    drawn_fps = float(fps * act_unique)
    runs, r = [], 0
    for i in range(1, n):
        if not active[i]: r = 0; continue
        if held[i]: r += 1
        else:
            runs.append(r + 1); r = 0
    on = int(np.bincount(runs).argmax()) if runs else 1
    still_share = float(1 - active.mean())

    # ---- per-frame camera, normalised per second
    T = np.zeros((n, 6)); last = 0
    for i, c in enumerate(cam):
        if c is not None:
            T[i] = c; last = i
    W = float(aw)
    tx_s = T[:, 0] / W * fps; ty_s = T[:, 1] / W * fps
    zs = T[:, 2] * fps; rs = np.degrees(T[:, 3]) * fps
    # per frame speed in "fraction of width per second" (zoom counted as edge travel)
    speed = np.hypot(tx_s, ty_s) + np.abs(zs) * 0.5

    shots = []
    for si in range(len(bounds) - 1):
        a, b = bounds[si], bounds[si + 1]
        ia, ib = int(a * fps) + 1, max(int(a * fps) + 2, int(b * fps) - 1)
        sel = slice(ia, min(ib, n))
        conf = T[sel, 5]
        good = (conf > 0.08) & (np.arange(ia, min(ib, n)) < n)
        mov = ~held[sel]
        def m(x):
            v = x[sel][good & mov] if (good & mov).any() else np.array([0.0])
            return float(np.median(v)) * (mov.mean() if len(mov) else 0)   # median per moving frame, scaled by moving share
        mtx, mty, mzs, mrs = m(tx_s), m(ty_s), m(zs), m(rs)
        jit = float(np.std(tx_s[sel][good & mov]) / fps) if (good & mov).sum() > 3 else 0.0
        # cumulative camera path through the shot, sampled at 16 points (content motion, in width fractions)
        path_ = np.cumsum(np.stack([T[sel, 0] / W, T[sel, 1] / W, np.log1p(T[sel, 2]), T[sel, 3]], 1) * good[:, None], 0)
        if len(path_) < 2:
            path_ = np.zeros((2, 4))
        idx = np.linspace(0, len(path_) - 1, 16).round().astype(int)
        cam_kind = camera_label(mtx, mty, mzs, mrs, jit)
        if cam_kind == "static":
            path_ = np.zeros_like(path_)          # what is left is estimation noise, not a camera move
        act = diffs[sel] / 255 * fps
        asel = active[sel]
        sh_drawn = float(fps * (mov[asel].mean() if asel.any() else 1.0))
        shots.append(dict(start=round(a, 3), end=round(b, 3), dur=round(b - a, 3), transition_in=kinds[si],
                          camera=cam_kind,
                          pan=round(mtx, 4), tilt=round(mty, 4), zoom=round(mzs, 4), roll=round(mrs, 3),
                          easing=classify_easing(speed[sel]), jitter=round(jit, 5), drawn_fps=round(sh_drawn, 2),
                          activity=round(float(act.mean()) if len(act) else 0.0, 3),
                          local_motion=round(float(T[sel, 4][mov].mean()) / W * fps if mov.any() else 0.0, 4),
                          luma=round(float(luma[sel].mean()) if len(luma[sel]) else float(luma[min(ia, n - 1)]), 3),
                          path=np.round(path_[idx], 4).tolist()))

    # ---- texture/colour samples (every ~2s, plus shot keyframes)
    tw, th = scaled_size(cw, ch, TW)
    every = max(dur / 40, 0.5)
    samples = list(read_frames(path, f"{cropf}fps=1/{every:.4f},scale={tw}:{th}", tw, th, max_seconds))
    tex = [texture_stats(f) for f in samples]
    col = [hsv_stats(f) for f in samples]
    avg = lambda L, k: round(float(np.mean([d[k] for d in L])), 4)
    pal = palette(samples, 8)

    os.makedirs(os.path.join(out, "keyframes"), exist_ok=True)
    kfs = []
    kw, kh = scaled_size(cw, ch, 480)
    for si, s in enumerate(shots[:60]):
        t = (s["start"] + s["end"]) / 2
        fr = next(read_frames(path, f"{cropf}scale={kw}:{kh}", kw, kh, 0.2, start=t), None)
        if fr is None: continue
        fn = f"shot{si + 1:02d}.jpg"
        Image.fromarray(fr).save(os.path.join(out, "keyframes", fn), quality=85)
        s["keyframe"] = "keyframes/" + fn
        s["palette"] = [p["hex"] for p in palette([fr], 5)]
        kfs.append(fr)
    if kfs:
        cols = 6; rows = (len(kfs) + cols - 1) // cols
        sw, sh = 240, int(240 * kh / kw)
        sheet = Image.new("RGB", (cols * sw, rows * sh), (12, 12, 16))
        for i, fr in enumerate(kfs):
            sheet.paste(Image.fromarray(fr).resize((sw, sh)), ((i % cols) * sw, (i // cols) * sh))
        sheet.save(os.path.join(out, "contact.jpg"), quality=82)

    au = audio_stats(path, max_seconds, [e[0] for e in merged]) if info["has_audio"] else None

    # ---- rhythm envelope (0.25 s buckets)
    bucket = max(1, int(round(fps / 4)))
    act_env = [round(float(diffs[i:i + bucket].mean() / 255 * fps), 3) for i in range(0, n, bucket)]
    spd_env = [round(float(speed[i:i + bucket].mean()), 4) for i in range(0, n, bucket)]

    lens = np.array([s["dur"] for s in shots])
    moves = {}
    for s in shots:
        base = s["camera"].split("-")[0]
        moves[base] = moves.get(base, 0) + s["dur"]
    moves = {k: round(v / dur, 3) for k, v in sorted(moves.items(), key=lambda x: -x[1])}
    eas = {}
    for s in shots:
        if s["camera"] not in ("static",): eas[s["easing"]] = eas.get(s["easing"], 0) + 1
    trans = {}
    for s in shots[1:]:
        trans[s["transition_in"]] = trans.get(s["transition_in"], 0) + 1

    texture = {k: avg(tex, k) for k in tex[0]}
    colour = {k: avg(col, k) for k in col[0] if k != "hue_hist"}
    colour["hue_hist"] = np.mean([c["hue_hist"] for c in col], 0).round(3).tolist()
    colour["palette"] = pal
    colour["background"] = pal[0]["hex"] if pal else "#000000"
    colour["accents"] = [p["hex"] for p in sorted(pal, key=lambda p: -p["sat"] * (0.4 + p["lum"]))[:3]]

    prof = dict(
        version=1,
        source=dict(name=os.path.basename(path), duration=round(dur, 3), capture_fps=round(info["fps"], 3), analysed_fps=round(fps, 3),
                    width=info["width"], height=info["height"], crop=crop, aspect=round(cw / ch, 4)),
        timing=dict(shots=len(shots), asl=round(float(lens.mean()), 3), median_shot=round(float(np.median(lens)), 3),
                    shot_len_cv=round(float(lens.std() / lens.mean()), 3) if lens.mean() else 0, min_shot=round(float(lens.min()), 3),
                    max_shot=round(float(lens.max()), 3), cuts_per_min=round(60 * (len(shots) - 1) / dur, 2), transitions=trans),
        motion=dict(drawn_fps=round(drawn_fps, 2), on=on, still_share=round(still_share, 3),
                    camera_mix=moves, easing_mix=eas,
                    pan_speed=round(float(np.mean([abs(s["pan"]) + abs(s["tilt"]) for s in shots])), 4),
                    zoom_speed=round(float(np.mean([abs(s["zoom"]) for s in shots])), 4),
                    roll_speed=round(float(np.mean([abs(s["roll"]) for s in shots])), 3),
                    jitter=round(float(np.mean([s["jitter"] for s in shots])), 5),
                    activity=round(float(np.mean(act_env)), 3),
                    local_motion=round(float(np.mean([s["local_motion"] for s in shots])), 4),
                    smoothness=smoothness(speed, held)),
        colour=colour, texture=texture, audio=au,
        rhythm=dict(bucket=0.25, activity=act_env[:2400], camera_speed=spd_env[:2400]),
        shots_detail=shots,
        look=dict(medium="", subjects="", linework="", shading="", typography="", composition="", transitions_notes="", motifs=[],
                  notes="Fill these by looking at keyframes/ and contact.jpg (see style-match/SKILL.md, step 2)."),
    )
    prof["tags"] = tags(prof)
    return prof


def tags(p):
    t, tm, tx, c, mo = [], p["timing"], p["texture"], p["colour"], p["motion"]
    asl = tm["asl"]
    t.append("rapid-fire cutting" if asl < 1.2 else "fast cutting" if asl < 2.5 else "measured pacing" if asl < 6 else "long takes")
    if mo["drawn_fps"] < 14: t.append(f"limited animation (~{mo['drawn_fps']:.0f} drawings/s)")
    elif mo["drawn_fps"] < 20: t.append("animated on twos")
    else: t.append("smooth full-rate motion")
    top = next(iter(mo["camera_mix"]), "static")
    t.append({"static": "locked-off camera", "pan": "panning camera", "tilt": "tilting camera", "zoom": "push-ins and pull-outs",
              "roll": "rolling camera", "handheld": "handheld drift"}.get(top, top))
    if mo["local_motion"] > 0.03: t.append("lots of in-frame movement")
    if tx["flatness"] > 0.6: t.append("flat fills")
    elif tx["flatness"] < 0.25: t.append("dense texture / detail")
    if tx["grain"] > 0.02: t.append("visible grain")
    if tx["outline"] > 0.35 and tx["edge_density"] > 0.03: t.append("dark ink outlines")
    if tx["glow"] > 0.08: t.append("glow / bloom")
    if tx["vignette"] > 0.15: t.append("vignette")
    if tx["sharpness"] < 0.4: t.append("soft focus")
    if c["saturation"] > 0.45: t.append("saturated colour")
    elif c["saturation"] < 0.12: t.append("near-monochrome")
    if c["brightness"] < 0.25: t.append("low-key / dark")
    elif c["brightness"] > 0.65: t.append("high-key / bright")
    if c["temperature"] > 0.06: t.append("warm")
    elif c["temperature"] < -0.06: t.append("cool")
    tr = tm["transitions"]
    if tr.get("dissolve", 0) + tr.get("fade-black", 0) + tr.get("fade-white", 0) > tr.get("cut", 0): t.append("soft transitions")
    a = p.get("audio")
    if a and a.get("cuts_on_onsets") and a["cuts_on_onsets"] > 0.6 and tm["shots"] > 4: t.append("cuts on the beat")
    return t


def write_report(p, out):
    tm, mo, c, tx, a = p["timing"], p["motion"], p["colour"], p["texture"], p.get("audio")
    L = [f"# Style profile: {p['source']['name']}\n", "**Tags:** " + ", ".join(p["tags"]) + "\n",
         "## Rhythm", f"- {tm['shots']} shots in {p['source']['duration']:.1f}s, average {tm['asl']}s (median {tm['median_shot']}s, "
         f"spread {tm['shot_len_cv']}), {tm['cuts_per_min']} cuts a minute", f"- transitions: {tm['transitions'] or 'none'}",
         "## Motion", f"- drawn frame rate ~{mo['drawn_fps']} fps (held for {mo['on']} capture frame(s)); still share {mo['still_share']}",
         f"- camera mix (share of running time): {mo['camera_mix']}; easing on moving shots: {mo['easing_mix']}",
         f"- pan/tilt {mo['pan_speed']} width/s, zoom {mo['zoom_speed']}/s, roll {mo['roll_speed']} deg/s, jitter {mo['jitter']}",
         f"- activity {mo['activity']}, local motion {mo['local_motion']}, smoothness {mo['smoothness']}",
         "## Colour", "- palette: " + " ".join(f"`{q['hex']}` {int(q['share'] * 100)}%" for q in c["palette"]),
         f"- background {c['background']}, accents {', '.join(c['accents'])}",
         f"- saturation {c['saturation']:.2f}, brightness {c['brightness']:.2f}, contrast {c['contrast']:.2f}, temperature {c['temperature']:+.3f}",
         "## Texture", "- " + ", ".join(f"{k} {v}" for k, v in tx.items())]
    if a:
        L += ["## Sound", f"- tempo {a['bpm']} bpm (confidence {a['beat_confidence']}), {a['onset_rate']} onsets/s, loudness {a['loudness_db']} dB, "
              f"cuts landing on onsets {a['cuts_on_onsets']}, voice-band share {a['voice_band_share']}"]
    L += ["## Shots", "| # | start | dur | in | camera | easing | activity | palette |", "|---|---|---|---|---|---|---|---|"]
    for i, s in enumerate(p["shots_detail"]):
        L.append(f"| {i + 1} | {s['start']:.2f} | {s['dur']:.2f} | {s['transition_in']} | {s['camera']} | {s['easing']} | {s['activity']} | "
                 + " ".join(f"`{h}`" for h in s.get("palette", [])) + " |")
    open(os.path.join(out, "report.md"), "w").write("\n".join(L) + "\n")


def motion_chart(p, out):
    act, spd = p["rhythm"]["activity"], p["rhythm"]["camera_speed"]
    if not act: return
    W, H = 1200, 260
    im = Image.new("RGB", (W, H), (16, 16, 22)); d = ImageDraw.Draw(im)
    n = len(act); dur = p["source"]["duration"]
    def line(vals, col, top, hgt):
        m = max(max(vals), 1e-6)
        pts = [(i / max(1, n - 1) * W, top + hgt - v / m * hgt) for i, v in enumerate(vals)]
        d.line(pts, fill=col, width=2)
    line(act, (255, 196, 64), 10, 100); line(spd, (100, 200, 255), 130, 80)
    for s in p["shots_detail"]:
        x = s["start"] / dur * W
        d.line([(x, 220), (x, 255)], fill=(255, 92, 147) if s["transition_in"] == "cut" else (180, 255, 160), width=2)
    d.text((6, 4), "activity", fill=(255, 196, 64)); d.text((6, 124), "camera speed", fill=(100, 200, 255)); d.text((6, 222), "cuts", fill=(255, 92, 147))
    im.save(os.path.join(out, "motion.png"))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--out")
    ap.add_argument("--crop", default="auto", help="auto, none, or x,y,w,h in source pixels")
    ap.add_argument("--max-seconds", type=float, default=600)
    ap.add_argument("--fps-cap", type=float, default=60)
    a = ap.parse_args()
    name = re.sub(r"[^A-Za-z0-9_-]+", "-", os.path.splitext(os.path.basename(a.video))[0]).strip("-").lower()[:48] or "ref"
    out = a.out or os.path.join(".style-match", name)
    os.makedirs(out, exist_ok=True)
    p = analyse(a.video, out, a.crop, a.max_seconds, a.fps_cap)
    json.dump(p, open(os.path.join(out, "profile.json"), "w"), indent=1)
    write_report(p, out); motion_chart(p, out)
    print(f"[dissect] {p['timing']['shots']} shots, ASL {p['timing']['asl']}s, drawn {p['motion']['drawn_fps']} fps; tags: {', '.join(p['tags'])}", file=sys.stderr)
    print(f"[dissect] wrote {out}/profile.json, report.md, contact.jpg, motion.png, keyframes/", file=sys.stderr)


if __name__ == "__main__":
    main()
