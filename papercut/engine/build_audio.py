#!/usr/bin/env python3
"""Voice, score and sound pass for the paper-cut films.

Reads <film>/story.json, voices every line with Kokoro (English and Mandarin), writes an original score
(music box lullaby, plucked-zither village theme, piano-and-strings grief theme, a warm "home" theme),
lays paper sound effects and room tone, and mixes:
  <film>/film.wav, <film>/timeline.json  ({duration, shots:[{id,start,end}], lines:[{shot,idx,who,start,end,env}]})

Cast options: voice (Kokoro name or blend "a:0.6+b:0.4"), speed, lang ("cmn" for Mandarin), shift (pitch-up factor,
used for children's voices), radio (toy speaker). Line options: text, say, sfx ("a,b"), sfxAt, pause, letter (warm, roomy),
act (a gesture cue for the renderer). Shot options: lines, hold (seconds after the last line), music, amb, sfx.
Usage: python3 papercut/engine/build_audio.py papercut/films/<slug>/story.json [--models ~/models]
"""
import argparse, hashlib, json, os, sys
import importlib.util
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("anime_audio", os.path.join(HERE, "..", "..", "anime", "engine", "build_audio.py"))
A = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(A)
SR = A.SR
piano, strings, celesta, reverb, place, note_hz = A.piano, A.strings, A.celesta, A.reverb, A.place, A.note_hz
envelope = A.envelope


# ================= instruments =================
_pl = {}
def pluck(m, vel=0.6, dur=2.2, bright=0.55, seed=0):
    """Karplus-Strong zither string with a little bend into the note, like a guzheng press."""
    key = (m, round(vel, 2), round(dur, 2), round(bright, 2))
    if key in _pl: return _pl[key]
    f = note_hz(m); n = int(dur * SR)
    P = max(2, int(SR / f)); r = np.random.default_rng(int(m * 7 + seed))
    buf = r.uniform(-1, 1, P); buf = np.convolve(buf, [0.5, 0.5], 'same')
    out = np.empty(n); damp = 0.4985 + 0.0013 * bright
    idx = 0
    for i in range(n):
        v = buf[idx]; nxt = buf[(idx + 1) % P]
        buf[idx] = damp * (v + nxt); out[i] = v; idx = (idx + 1) % P
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.2) * 0.35
    out = (out * 0.8 + body) * np.minimum(1, t / 0.002) * np.clip((dur - t) / 0.3, 0, 1)
    out = sosfilt(butter(2, 5200 + 2500 * bright, 'low', fs=SR, output='sos'), out) * vel * 0.3
    _pl[key] = out
    return out

def musicbox(m, vel=0.5, dur=2.0):
    t = np.arange(int(dur * SR)) / SR; f = note_hz(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * a * np.exp(-t / d) for h, a, d in ((1, 1, 1.1), (3.0, 0.3, 0.18), (5.4, 0.12, 0.07), (2.0, 0.25, 0.5)))
    return s * np.minimum(1, t / 0.002) * vel * 0.17

def pizz(m, vel=0.5):
    t = np.arange(int(0.6 * SR)) / SR; f = note_hz(m)
    s = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** k) for k in range(1, 6)) * np.exp(-t / 0.13)
    return s * np.minimum(1, t / 0.003) * vel * 0.25

def drum(vel=0.6, low=70):
    n = int(0.8 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (low + 50 * np.exp(-t / 0.04)) * t) * np.exp(-t / 0.22) * vel * 0.6

def woodblock(vel=0.4):
    n = int(0.15 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 1250 * t) * np.exp(-t / 0.025) * vel * 0.3


# ================= themes (original) =================
# D major pentatonic "paper theme": (beat, midi, beats) over 8 bars of 4/4
MEL = [(0, 74, 1), (1, 76, 1), (2, 78, 2), (4, 81, 1.5), (5.5, 78, 0.5), (6, 76, 2),
       (8, 74, 1), (9, 71, 1), (10, 69, 2), (12, 71, 1), (13, 74, 1), (14, 76, 2),
       (16, 78, 1), (17, 81, 1), (18, 83, 2), (20, 81, 1), (21, 78, 1), (22, 76, 2),
       (24, 74, 1), (25, 76, 1), (26, 71, 1), (27, 69, 1), (28, 74, 4)]
CH_MAJ = [(50, 62, 66, 69), (47, 59, 62, 66), (43, 59, 62, 67), (45, 57, 61, 64),
          (50, 62, 66, 69), (42, 57, 61, 66), (43, 59, 62, 67), (45, 57, 62, 66)]
# B minor version for grief
MEL_MIN = [(0, 71, 2), (2, 74, 1), (3, 73, 1), (4, 71, 3), (7, 69, 1),
           (8, 66, 2), (10, 69, 1), (11, 71, 1), (12, 74, 4),
           (16, 76, 2), (18, 74, 1), (19, 73, 1), (20, 71, 2), (22, 69, 2),
           (24, 66, 1), (25, 69, 1), (26, 71, 2), (28, 71, 4)]
CH_MIN = [(47, 59, 62, 66), (43, 59, 62, 67), (38, 57, 62, 66), (45, 57, 61, 64),
          (40, 55, 59, 64), (42, 57, 61, 66), (43, 55, 59, 62), (42, 54, 58, 61)]

def _loop(total, bpm, bar_fn):
    beat = 60 / bpm; bar = 4 * beat
    out = np.zeros(int((total + 6) * SR)); t = 0.0; i = 0
    while t < total:
        bar_fn(out, t, i, beat); t += bar; i += 1
    return out

def cue_theme(total, seed=1):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[i % 8]
        place(out, t, piano(bass - 12, 0.4, beat * 3.8))
        for j, m in enumerate(ch + [ch[0] + 12]): place(out, t + j * beat * 0.5, piano(m, 0.22, beat * 3))
        for (b, m, ln) in MEL:
            if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, musicbox(m + 12, 0.55, ln * beat + 1.2))
        if i >= 2: place(out, t, strings([c + 12 for c in ch], beat * 4.05, 0.5))
    return reverb(_loop(total, 72, f), 0.35)

def cue_lullaby(total, seed=2):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[i % 8]
        place(out, t, pluck(bass, 0.35, beat * 4))
        for j in range(8):
            m = (ch + [ch[1] + 12])[[0, 1, 2, 3, 2, 1, 2, 1][j]]
            place(out, t + j * beat * 0.5, musicbox(m + 12, 0.28, 1.6))
        if i % 2 == 1:
            for (b, m, ln) in MEL:
                if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, celesta(m + 12, 0.35, ln * beat + 1))
    return reverb(_loop(total, 66, f), 0.4)

def cue_wonder(total, seed=3):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[(i * 3) % 8]
        place(out, t, strings([bass, ch[0] + 12, ch[1] + 12, ch[2] + 12], beat * 4.1, 0.55, att=1.0))
        for j in range(12): place(out, t + j * beat / 3, celesta((ch + [ch[0] + 12, ch[1] + 12])[j % 5] + 12, 0.25, 1.4))
    return reverb(_loop(total, 70, f), 0.45)

def cue_play(total, seed=4):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[i % 8]
        for j in range(4):
            place(out, t + j * beat, pizz(bass if j % 2 == 0 else bass + 7, 0.55))
            place(out, t + j * beat + beat / 2, pizz(ch[(j + i) % 3], 0.35))
        place(out, t, woodblock(0.3)); place(out, t + 2.5 * beat, woodblock(0.22))
        for (b, m, ln) in MEL:
            if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, musicbox(m + 12, 0.42, ln * beat * 0.7 + 0.5))
    return reverb(_loop(total, 104, f), 0.25)

def cue_unease(total, seed=5):
    r = np.random.default_rng(seed)
    def f(out, t, i, beat):
        roots = [47, 43, 45, 42]; b = roots[i % 4]
        place(out, t, strings([b - 12, b, b + 3 + (i % 2)], beat * 4.1, 0.6, att=2.0, bright=0.3))
        for j in range(2):
            if r.random() < 0.8: place(out, t + (j * 2 + r.integers(0, 2)) * beat, piano(int(r.choice([71, 74, 73, 77, 78])), 0.3, beat * 2))
    return reverb(_loop(total, 60, f), 0.4)

def cue_sorrow(total, seed=6):
    def f(out, t, i, beat):
        bass, *ch = CH_MIN[i % 8]
        place(out, t, piano(bass - 12, 0.38, beat * 4))
        for j, m in enumerate([ch[0], ch[1], ch[2], ch[1]]): place(out, t + (j + 0.5) * beat, piano(m, 0.2, beat * 1.5))
        if (i // 8) % 2 == 0 or True:
            for (b, m, ln) in MEL_MIN:
                if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, piano(m + 12, 0.42, ln * beat))
        if i >= 1: place(out, t, strings([c + 12 for c in ch] + [bass], beat * 4.05, 0.55, att=1.8))
    return reverb(_loop(total, 58, f), 0.4)

def cue_letter(total, seed=7):
    def f(out, t, i, beat):
        bass, *ch = CH_MIN[i % 8] if (i // 8) % 2 == 0 else CH_MAJ[i % 8]
        mel = MEL_MIN if (i // 8) % 2 == 0 else MEL
        place(out, t, strings([bass, ch[0] + 12, ch[1] + 12, ch[2] + 12], beat * 4.1, 0.5, att=2.2, bright=0.4))
        for j in range(4): place(out, t + j * beat, pluck((ch + [ch[0] + 12])[j], 0.28, 2.0, 0.4))
        for (b, m, ln) in mel:
            if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, pluck(m + 12, 0.45, ln * beat + 1.0, 0.7))
    return reverb(_loop(total, 60, f), 0.45)

def cue_village(total, seed=8):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[i % 8]
        place(out, t, pluck(bass - 12, 0.5, beat * 4)); place(out, t + 2 * beat, pluck(bass - 5, 0.4, beat * 2))
        for j in range(8): place(out, t + j * beat / 2, pluck((ch + [ch[1] + 12])[[0, 2, 1, 3, 2, 1, 3, 2][j]] + 12, 0.22, 1.2, 0.6))
        for (b, m, ln) in MEL:
            if i % 8 * 4 <= b < i % 8 * 4 + 4: place(out, t + (b - i % 8 * 4) * beat, pluck(m + 12, 0.55, ln * beat + 0.8, 0.8))
        place(out, t, drum(0.25, 90)); place(out, t + 2 * beat, woodblock(0.25)); place(out, t + 3.5 * beat, woodblock(0.18))
    return reverb(_loop(total, 84, f), 0.3)

def cue_storm(total, seed=9):
    def f(out, t, i, beat):
        b = [47, 46, 45, 44][i % 4]
        place(out, t, strings([b - 12, b - 5, b], beat * 4.1, 0.8, att=1.0, bright=0.4))
        place(out, t, drum(0.8, 55)); place(out, t + 1.5 * beat, drum(0.4, 60)); place(out, t + 2 * beat, drum(0.6, 55))
        place(out, t + 3 * beat, pluck(b + 24, 0.3, 2.0, 0.3))
    return reverb(_loop(total, 62, f), 0.35)

def cue_home(total, seed=10):
    def f(out, t, i, beat):
        bass, *ch = CH_MAJ[i % 8]
        place(out, t, piano(bass - 12, 0.42, beat * 3.9))
        for j in range(4): place(out, t + j * beat, piano(ch[j % 3], 0.2, beat))
        for (b, m, ln) in MEL:
            if i % 8 * 4 <= b < i % 8 * 4 + 4:
                place(out, t + (b - i % 8 * 4) * beat, piano(m, 0.5, ln * beat))
                if i >= 8: place(out, t + (b - i % 8 * 4) * beat, pluck(m + 12, 0.35, ln * beat + 1, 0.7))
        place(out, t, strings([c + 12 for c in ch] + [bass], beat * 4.05, 0.6 if i >= 4 else 0.35, att=1.5))
    return reverb(_loop(total, 64, f), 0.38)

CUES = {"theme": cue_theme, "lullaby": cue_lullaby, "wonder": cue_wonder, "play": cue_play, "unease": cue_unease,
        "sorrow": cue_sorrow, "letter": cue_letter, "village": cue_village, "storm": cue_storm, "home": cue_home}


# ================= ambience & sfx =================
_noise, _band, _low, _env = A._noise, A._band, A._low, A._env
def amb_hospital(n, seed=1):
    out = A.amb_room(n, seed) * 1.2; t = 0
    while t < n / SR:
        place(out, t, np.sin(2 * np.pi * 980 * np.arange(int(0.09 * SR)) / SR) * 0.018); t += 1.6
    return out
def amb_school(n, seed=2):
    return _band(_noise(n, seed), 250, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * np.arange(n) / SR)) * 0.03
def amb_attic(n, seed=3): return A.amb_wind(n, seed) * 0.5 + A.amb_room(n, seed + 1)
AMB = {"room": A.amb_room, "night": A.amb_crickets, "wind": A.amb_wind, "city": A.amb_city, "hospital": amb_hospital,
       "school": amb_school, "attic": amb_attic}

def sfx_fold():
    out = np.zeros(int(1.6 * SR))
    for k, at in enumerate((0, 0.35, 0.7, 1.05)):
        n = int(0.22 * SR); place(out, at, _band(_noise(n, 30 + k), 1800, 8000) * _env(n, 0.01, 0.07) * 0.35)
    return out
def sfx_crinkle(): return A.sfx_page() * 1.3
def sfx_rustle():
    n = int(1.4 * SR); s = _band(_noise(n, 41), 1500, 9000)
    return s * (np.random.default_rng(4).random(n) > 0.6) * np.sin(np.pi * np.arange(n) / n) * 0.3
def sfx_breath():
    n = int(1.6 * SR); return _band(_noise(n, 42), 300, 3000) * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.18
def sfx_growl():
    n = int(1.0 * SR); t = np.arange(n) / SR
    g = _low(_noise(n, 43), 600) * (0.5 + 0.5 * np.sin(2 * np.pi * 32 * t))
    r = _band(_noise(n, 44), 2000, 7000) * 0.4
    return (g + r) * np.sin(np.pi * t / 1.0) ** 0.7 * 0.35
def sfx_purr(): return A.sfx_purr() * 1.2 + _band(_noise(int(2.5 * SR), 45), 3000, 8000) * 0.02
def sfx_splash():
    n = int(0.8 * SR); return _band(_noise(n, 46), 400, 6000) * _env(n, 0.005, 0.18) * 0.35
def sfx_zap():
    n = int(0.6 * SR); t = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * (300 + 900 * t) * t)) * _env(n, 0.01, 0.2) * 0.05
def sfx_crash():
    n = int(0.9 * SR); out = _band(_noise(n, 47), 800, 9000) * _env(n, 0.002, 0.12) * 0.5
    place(out, 0, A.sfx_thump(), 0.6); return out
def sfx_thump(): return A.sfx_thump()
def sfx_rip():
    n = int(0.9 * SR); t = np.arange(n) / SR
    s = _band(_noise(n, 48), 1200, 9000) * (0.4 + 0.6 * (np.random.default_rng(5).random(n) > 0.45))
    return s * np.minimum(1, t / 0.05) * np.exp(-t / 0.5) * 0.55
def sfx_flutter():
    n = int(2.2 * SR); t = np.arange(n) / SR
    return _band(_noise(n, 49), 500, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) ** 2 * np.sin(np.pi * t / 2.2) * 0.2
def sfx_firecrackers():
    out = np.zeros(int(3 * SR)); r = np.random.default_rng(50)
    for k in range(26):
        n = int(0.08 * SR); place(out, r.uniform(0, 2.7), _band(_noise(n, 60 + k), 600, 8000) * _env(n, 0.001, 0.02) * r.uniform(0.15, 0.35))
    return reverb(out, 0.3)
SFX = {"fold": sfx_fold, "crinkle": sfx_crinkle, "rustle": sfx_rustle, "breath": sfx_breath, "growl": sfx_growl,
       "purr": sfx_purr, "splash": sfx_splash, "zap": sfx_zap, "crash": sfx_crash, "thump": sfx_thump, "rip": sfx_rip,
       "flutter": sfx_flutter, "firecrackers": sfx_firecrackers, "train": A.sfx_train, "pencil": A.sfx_pencil}


# ---- storybook-cinema cues: harpsichord, glockenspiel, pizzicato, snare ----
def harpsi(m, vel=0.5, dur=0.9):
    a = pluck(m, vel * 0.8, dur, 1.0).copy(); b = pluck(m + 12, vel * 0.35, dur * 0.7, 1.0); a[:len(b)] += b; return a
def glock(m, vel=0.5, dur=1.6):
    t = np.arange(int(dur * SR)) / SR; f = note_hz(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * a * np.exp(-t / d) for h, a, d in ((1, 1, 0.9), (2.76, 0.35, 0.25), (5.4, 0.15, 0.08)))
    return s * np.minimum(1, t / 0.001) * vel * 0.2
def snare(vel=0.4):
    n = int(0.25 * SR); return _band(_noise(n, 77), 1500, 8000) * _env(n, 0.001, 0.06) * vel * 0.5
G_MAJ = [(43, 55, 59, 62), (40, 52, 55, 59), (36, 52, 55, 60), (38, 54, 57, 62), (43, 55, 59, 62), (47, 54, 59, 62), (36, 52, 55, 60), (38, 54, 57, 62)]
G_MEL = [(0, 74, 0.5), (0.5, 76, 0.5), (1, 78, 1), (2, 79, 0.5), (2.5, 78, 0.5), (3, 76, 1),
         (4, 72, 0.5), (4.5, 74, 0.5), (5, 76, 1), (6, 74, 2),
         (8, 71, 0.5), (8.5, 72, 0.5), (9, 74, 1), (10, 79, 1), (11, 78, 1),
         (12, 76, 0.5), (12.5, 74, 0.5), (13, 72, 1), (14, 74, 2),
         (16, 74, 0.5), (16.5, 76, 0.5), (17, 78, 1), (18, 79, 0.5), (18.5, 81, 0.5), (19, 83, 1),
         (20, 84, 1), (21, 83, 0.5), (21.5, 81, 0.5), (22, 79, 2),
         (24, 76, 1), (25, 78, 1), (26, 74, 1), (27, 72, 1), (28, 71, 1), (29, 69, 1), (30, 67, 2)]
def _mel(out, t, i, beat, mel, inst, tr=0, bars=8):
    for (b, m, ln) in mel:
        if i % bars * 4 <= b < i % bars * 4 + 4: place(out, t + (b - i % bars * 4) * beat, inst(m + tr, ln * beat))
def cue_baroque(total, seed=11):
    def f(out, t, i, beat):
        bass, *ch = G_MAJ[i % 8]
        for j in range(8): place(out, t + j * beat / 2, harpsi((ch + [ch[0] + 12])[[0, 1, 2, 3, 2, 1, 2, 1][j]], 0.3, 0.7))
        place(out, t, harpsi(bass, 0.45, 1.6)); place(out, t + 2 * beat, harpsi(bass + 7, 0.35, 1.2))
        _mel(out, t, i, beat, G_MEL, lambda m, d: harpsi(m, 0.5, d + 0.4))
        if i >= 8: _mel(out, t, i, beat, G_MEL, lambda m, d: glock(m + 12, 0.3, d + 1))
    return reverb(_loop(total, 112, f), 0.22)
def cue_waltz(total, seed=12):
    beat = 60 / 132; bar = 3 * beat
    out = np.zeros(int((total + 6) * SR)); t = 0.0; i = 0
    while t < total:
        bass, *ch = G_MAJ[i % 8]
        place(out, t, pizz(bass, 0.6)); place(out, t + beat, pizz(ch[1], 0.35)); place(out, t + 2 * beat, pizz(ch[2], 0.35))
        m = [79, 78, 76, 74, 76, 78, 81, 79][i % 8]; place(out, t, glock(m, 0.4, 1.4)); place(out, t + 2 * beat, glock(m - 3, 0.25, 1))
        t += bar; i += 1
    return reverb(out, 0.3)
def cue_march(total, seed=13):
    def f(out, t, i, beat):
        bass, *ch = G_MAJ[i % 8]
        for j in range(4): place(out, t + j * beat, pizz(bass if j % 2 == 0 else bass + 7, 0.5))
        for j in range(8): place(out, t + j * beat / 2, snare(0.35 if j % 2 else 0.6))
        _mel(out, t, i, beat, G_MEL, lambda m, d: glock(m, 0.45, d + 0.8), -12)
    return reverb(_loop(total, 104, f), 0.2)
def cue_cosmic(total, seed=14):
    def f(out, t, i, beat):
        bass, *ch = G_MAJ[(i * 5) % 8]
        place(out, t, strings([bass, ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[2] + 24], beat * 4.1, 0.6, att=2.5, bright=0.35))
        for j in range(6): place(out, t + j * beat * 0.66, glock((ch + [ch[0] + 12, ch[1] + 12, ch[2] + 12])[(j * 2 + i) % 6] + 12, 0.18, 2))
    return reverb(_loop(total, 54, f), 0.55)
def cue_tiny(total, seed=15):
    def f(out, t, i, beat):
        bass, *ch = G_MAJ[i % 8]
        for j in range(16): place(out, t + j * beat / 4, pizz((ch + [ch[0] + 12])[j % 4] + 12, 0.22))
        place(out, t, pizz(bass, 0.5)); place(out, t + 2 * beat, pizz(bass + 7, 0.4))
        _mel(out, t, i, beat, G_MEL, lambda m, d: glock(m + 12, 0.35, d + 0.6))
    return reverb(_loop(total, 120, f), 0.2)
CUES.update({"baroque": cue_baroque, "waltz": cue_waltz, "march": cue_march, "cosmic": cue_cosmic, "tiny": cue_tiny})
def sfx_chime():
    out = np.zeros(int(2.2 * SR)); place(out, 0, glock(84, 0.7, 2)); place(out, 0.16, glock(91, 0.6, 2)); return reverb(out, 0.3)
def sfx_scratch():
    n = int(2.5 * SR); t = np.arange(n) / SR
    return _band(_noise(n, 81), 2000, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * 0.06
def sfx_clunk():
    out = np.zeros(int(1.5 * SR)); place(out, 0, A.sfx_thump(), 0.9); place(out, 0.08, _band(_noise(int(0.4 * SR), 82), 300, 2000) * _env(int(0.4 * SR), 0.002, 0.1) * 0.4); return reverb(out, 0.4)
def sfx_steam():
    n = int(2.0 * SR); return _band(_noise(n, 83), 2500, 9000) * _env(n, 0.05, 0.8) * 0.25
def sfx_drip():
    out = np.zeros(int(3 * SR))
    for k in range(6):
        n = int(0.12 * SR); tt = np.arange(n) / SR; place(out, k * 0.45, np.sin(2 * np.pi * (900 + 600 * tt / 0.12) * tt) * _env(n, 0.001, 0.03) * 0.25)
    return reverb(out, 0.3)
def sfx_clink(): return reverb(glock(96, 0.5, 1.0), 0.2)
def sfx_drum():
    out = np.zeros(int(2.5 * SR))
    for k, at in enumerate((0, 0.5, 1.0, 1.25, 1.5)): place(out, at, drum(0.7, 60))
    return reverb(out, 0.3)
def sfx_fridge():
    n = int(2.5 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 60 * t) * 0.5 + np.sin(2 * np.pi * 120 * t) * 0.3) * np.minimum(1, t / 0.3) * np.clip((2.5 - t) / 0.6, 0, 1) * 0.06
def sfx_match():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return _band(_noise(n, 91), 1500, 8000) * _env(n, 0.005, 0.08) * 0.5 + _low(_noise(n, 92), 800) * np.minimum(1, t / 0.1) * np.exp(-t / 0.8) * 0.12
def sfx_doors():
    out = np.zeros(int(4 * SR))
    for k in range(5): place(out, k * 0.7, A.sfx_thump(), 0.35)
    return reverb(out, 0.3)
def sfx_laugh():
    out = np.zeros(int(3 * SR))
    for k in range(9): n = int(0.12 * SR); tt = np.arange(n) / SR; place(out, 0.2 + k * 0.22 + (k > 4) * 0.5, _band(_noise(n, 93 + k), 300, 2500) * np.sin(np.pi * tt / 0.12) * 0.12)
    return out
def sfx_wave():
    n = int(4 * SR); t = np.arange(n) / SR
    return _low(_noise(n, 95), 1200) * np.sin(np.pi * t / 4) ** 2 * 0.3
def amb_hum(n, seed=1):
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 60 * t) * 0.5 + np.sin(2 * np.pi * 120 * t) * 0.25 + np.sin(2 * np.pi * 61.3 * t) * 0.3) * 0.02 + A.amb_room(n, seed)
def amb_office(n, seed=2): return A.amb_room(n, seed) + amb_hum(n, seed) * 0.5 + _band(_noise(n, seed + 5), 400, 3000) * 0.006
def amb_sea(n, seed=3):
    t = np.arange(n) / SR
    return _low(_noise(n, seed), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 7)) ** 2 * 0.08
AMB.update({"hum": amb_hum, "office": amb_office, "sea": amb_sea})
SFX.update({"fridge": sfx_fridge, "match": sfx_match, "doors": sfx_doors, "laugh": sfx_laugh, "wave": sfx_wave})
SFX.update({"chime": sfx_chime, "scratch": sfx_scratch, "clunk": sfx_clunk, "steam": sfx_steam, "drip": sfx_drip, "clink": sfx_clink, "drum": sfx_drum})


# ================= voices =================
def speak(kokoro, text, who, cache_dir):
    voice, speed, lang = who["voice"], who.get("speed", 1.0), who.get("lang", "en-us")
    shift = who.get("shift", 1.0)
    key = hashlib.sha1(f"{voice}|{speed}|{lang}|{shift}|{text}".encode()).hexdigest()[:16]
    path = os.path.join(cache_dir, key + ".wav")
    if os.path.exists(path):
        return sf.read(path)[0]
    if voice[0] == "b" and lang == "en-us": lang = "en-gb"
    if "+" in voice or ":" in voice:
        parts = [(v.split(":") + ["1"])[:2] for v in voice.split("+")]
        style = sum(kokoro.get_voice_style(nm) * float(w) for nm, w in parts).astype(np.float32)
    else:
        style = voice
    s, sr = kokoro.create(text, voice=style, speed=speed / shift, lang=lang)
    if shift != 1.0:
        fr = Fraction(1 / shift).limit_denominator(50)
        s = resample_poly(s, fr.numerator, fr.denominator)
    nz = np.where(np.abs(s) > 0.01)[0]
    if len(nz): s = s[max(0, nz[0] - 600): nz[-1] + 1800]
    sf.write(path, s, SR)
    return s


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("--models", default=os.environ.get("KOKORO_MODELS", os.path.expanduser("~/models")))
    args = ap.parse_args()
    from kokoro_onnx import Kokoro
    model = os.path.join(args.models, "kokoro-v1.0.onnx")
    if not os.path.exists(model): model = os.path.join(args.models, "kokoro-v1.0.int8.onnx")
    kokoro = Kokoro(model, os.path.join(args.models, "voices-v1.0.bin"))

    path = os.path.abspath(args.story); out_dir = os.path.dirname(path)
    cache = os.path.join(out_dir, ".voice-cache"); os.makedirs(cache, exist_ok=True)
    st = json.load(open(path)); meta = st["meta"]; cast = st["cast"]; gap = meta.get("gap", 0.5)

    clips, shots, lines, mus, amb = [], [], [], [], []
    t = 0.5
    for sh in st["shots"]:
        s0 = t
        if sh.get("sfx"): clips.append((t + 0.3, SFX[sh["sfx"]](), 0.7))
        if sh.get("lines"):
            t += sh.get("lead", 0.9)
            for i, ln in enumerate(sh["lines"]):
                who = cast[ln["who"]]
                print(f"  {ln['who']:8s} {ln['text'][:70]}", file=sys.stderr)
                sig = speak(kokoro, ln.get("say", ln["text"]), who, cache)
                dur = len(sig) / SR
                if who.get("radio"): sig = _band(sig, 500, 3500) * 1.5
                if ln.get("letter"): sig = reverb(_low(sig, 6000), 0.22) * 0.95
                for k, nm in enumerate(str(ln.get("sfx", "")).split(",")):
                    if nm.strip(): clips.append((t + ln.get("sfxAt", 0) + k * 0.6, SFX[nm.strip()](), ln.get("sfxVol", 0.7)))
                clips.append((t, sig, 1.0))
                lines.append({"shot": sh["id"], "idx": i, "who": ln["who"], "start": round(t, 3), "end": round(t + dur, 3),
                              "env": envelope(sig, dur)})
                t += dur + ln.get("pause", gap + (0.25 if ln["who"] == "narr" else 0.1))
            t += sh.get("hold", 0.6)
        else:
            t += sh.get("hold", 4)
        shots.append({"id": sh["id"], "start": round(s0, 3), "end": round(t, 3)})
        mus.append([sh.get("music"), s0, t]); amb.append([sh.get("amb") or [], s0, t])
    total = t + 0.5
    N = int(total * SR) + SR
    voice = np.zeros(N)
    for a, sig, g in clips: place(voice, a, sig, g)

    merged = []
    for cue, a, b in mus:
        if merged and merged[-1][0] == cue: merged[-1][2] = b
        else: merged.append([cue, a, b])
    music = np.zeros(N)
    for k, (cue, a, b) in enumerate(merged):
        if not cue: continue
        L = b - a + 3.0
        sig = CUES[cue](L, seed=k + 1); n = min(len(sig), int(L * SR)); sig = sig[:n].copy()
        rms = np.sqrt(np.mean(sig[: int(min(L, 30) * SR)] ** 2)) + 1e-9
        sig *= 0.075 / rms
        fi, fo = int(1.5 * SR), int(3.0 * SR)
        sig[:fi] *= np.linspace(0, 1, fi); sig[-fo:] *= np.linspace(1, 0, fo)
        place(music, max(0, a - 0.3), sig)
    gain = np.full(N, 1.0)
    for ln in lines:
        aa, bb = int(ln["start"] * SR), int(ln["end"] * SR)
        gain[max(0, aa - int(0.2 * SR)):bb + int(0.3 * SR)] = 0.42
    k = int(0.7 * SR); c = np.cumsum(np.insert(gain, 0, 0)); sm = (c[k:] - c[:-k]) / k; gain[: len(sm)] = sm
    mix = music * gain * meta.get("musicLevel", 0.5)

    ambb = np.zeros(N)
    for names, a, b in amb:
        if not names: continue
        L = int((b - a + 1.6) * SR)
        sig = sum(AMB[nm](L, seed=int(a * 10) % 997 + j) for j, nm in enumerate(names))
        f = int(0.8 * SR); sig[:f] *= np.linspace(0, 1, f); sig[-f:] *= np.linspace(1, 0, f)
        place(ambb, max(0, a - 0.6), sig)
    mix += ambb * 0.8 + voice
    peak = np.abs(mix).max()
    if peak > 0.97: mix *= 0.97 / peak
    sf.write(os.path.join(out_dir, "film.wav"), mix.astype(np.float32), SR)
    json.dump({"duration": round(total, 3), "envFps": 30, "shots": shots, "lines": lines},
              open(os.path.join(out_dir, "timeline.json"), "w"))
    print(f"wrote film.wav + timeline.json ({total:.1f}s = {total / 60:.1f} min, {len(shots)} shots)", file=sys.stderr)


if __name__ == "__main__":
    main()
