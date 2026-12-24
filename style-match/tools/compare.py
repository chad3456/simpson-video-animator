#!/usr/bin/env python3
"""Score how closely a render matches a reference, dimension by dimension.

    python3 style-match/tools/compare.py REF/profile.json OUT/profile.json [--json]

Both files come from dissect.py (run it on your render too). Prints a table of 0-100 scores for rhythm, motion,
camera, colour, texture and sound, an overall score, and the three biggest gaps with the knob to turn for each.
Use it in the loop: render -> dissect -> compare -> adjust piece.json -> render again.
"""
import argparse, json, math, sys


def ratio_score(a, b, tol):
    """100 when equal, ~50 when off by a factor of (1 + tol)."""
    a, b = abs(a or 0), abs(b or 0)
    if a < 1e-6 and b < 1e-6: return 100.0
    r = abs(math.log((a + 1e-3) / (b + 1e-3)))
    return 100.0 / (1 + (r / math.log(1 + tol)) ** 2)


def diff_score(a, b, scale):
    return 100.0 / (1 + ((a or 0) - (b or 0)) ** 2 / scale ** 2)


def hex_rgb(h):
    h = h.lstrip("#"); return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def palette_score(pa, pb):
    """Earth-mover-ish: each reference colour finds its nearest render colour, weighted by share."""
    if not pa or not pb: return 0.0
    tot = 0.0
    for a in pa:
        ra = hex_rgb(a["hex"])
        d = min(math.dist(ra, hex_rgb(b["hex"])) for b in pb)
        tot += a["share"] * (100.0 / (1 + (d / 60) ** 2))
    return tot / sum(a["share"] for a in pa)


def mix_score(ma, mb):
    keys = set(ma) | set(mb)
    if not keys: return 100.0
    ta, tb = sum(ma.values()) or 1, sum(mb.values()) or 1
    return 100.0 * (1 - 0.5 * sum(abs(ma.get(k, 0) / ta - mb.get(k, 0) / tb) for k in keys))


def compare(a, b):
    ta, tb, ma, mb = a["timing"], b["timing"], a["motion"], b["motion"]
    ca, cb, xa, xb = a["colour"], b["colour"], a["texture"], b["texture"]
    rows = [
        ("rhythm", "average shot length", ratio_score(ta["asl"], tb["asl"], 0.35), "pace (or scene dur)"),
        ("rhythm", "shot length spread", diff_score(ta["shot_len_cv"], tb["shot_len_cv"], 0.35), "vary scene dur / use shots:n"),
        ("rhythm", "transitions", mix_score(ta.get("transitions", {}), tb.get("transitions", {})), "scene transition"),
        ("motion", "drawn frame rate", ratio_score(ma["drawn_fps"], mb["drawn_fps"], 0.25), "drawn_fps"),
        ("motion", "in-frame activity", ratio_score(ma["activity"], mb["activity"], 0.6), "style.energy / scene count"),
        ("motion", "smoothness", diff_score(ma["smoothness"], mb["smoothness"], 0.25), "easing / drawn_fps"),
        ("camera", "camera mix", mix_score(ma["camera_mix"], mb["camera_mix"]), "scene camera"),
        ("camera", "pan/tilt speed", ratio_score(ma["pan_speed"], mb["pan_speed"], 0.6), "camera_scale"),
        ("camera", "zoom speed", ratio_score(ma["zoom_speed"], mb["zoom_speed"], 0.6), "camera_scale"),
        ("colour", "palette", palette_score(ca["palette"], cb["palette"]), "style.background / accents / scene colors"),
        ("colour", "saturation", diff_score(ca["saturation"], cb["saturation"], 0.08), "scene colors"),
        ("colour", "brightness", diff_score(ca["brightness"], cb["brightness"], 0.08), "background / ink"),
        ("colour", "contrast", diff_score(ca["contrast"], cb["contrast"], 0.06), "ink vs background"),
        ("texture", "flatness", diff_score(xa["flatness"], xb["flatness"], 0.12), "style.flat"),
        ("texture", "edge density", ratio_score(xa["edge_density"], xb["edge_density"], 0.6), "detail: counts, type size, linework"),
        ("texture", "grain", ratio_score(xa["grain"], xb["grain"], 0.6), "style.grain"),
        ("texture", "glow", diff_score(xa["glow"], xb["glow"], 0.05), "style.glow"),
        ("texture", "vignette", diff_score(xa["vignette"], xb["vignette"], 0.08), "style.vignette"),
    ]
    if a.get("audio") and b.get("audio") and a["audio"].get("bpm") and b["audio"].get("bpm"):
        rows.append(("sound", "tempo", ratio_score(a["audio"]["bpm"], b["audio"]["bpm"], 0.08), "music bpm"))
    groups = {}
    for g, _, s, _ in rows: groups.setdefault(g, []).append(s)
    gs = {g: sum(v) / len(v) for g, v in groups.items()}
    return rows, gs, sum(gs.values()) / len(gs)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("reference"); ap.add_argument("render"); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    ref, out = json.load(open(a.reference)), json.load(open(a.render))
    rows, gs, total = compare(ref, out)
    if a.json:
        print(json.dumps(dict(overall=round(total, 1), groups={k: round(v, 1) for k, v in gs.items()},
                              rows=[dict(group=g, metric=m, score=round(s, 1), knob=k) for g, m, s, k in rows]), indent=1)); return
    print(f"{'group':8} {'metric':22} {'score':>5}  knob")
    for g, m, s, k in rows:
        print(f"{g:8} {m:22} {s:5.0f}  {k}")
    print("\n" + "  ".join(f"{g} {v:.0f}" for g, v in gs.items()) + f"   OVERALL {total:.0f}/100")
    worst = sorted(rows, key=lambda r: r[2])[:3]
    print("biggest gaps: " + "; ".join(f"{m} ({s:.0f}) -> {k}" for _, m, s, k in worst))


if __name__ == "__main__":
    main()
