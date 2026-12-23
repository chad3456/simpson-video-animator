"""Voice, score and timeline for THE WHOLE DECK.

python3 build_audio.py [--target SECONDS]
Writes out/episode.wav and out/timeline.json.
"""
import hashlib, json, os, re, sys
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
CACHE = os.path.join(HERE, '.voice-cache'); os.makedirs(CACHE, exist_ok=True)
SR = 24000
VOICE = 'am_michael:0.6+bf_emma:0.4'
SPEED = 0.94
BPM = 89.1


def parse_script(path):
    entries = []
    for raw in open(path, encoding='utf-8'):
        line = raw.rstrip('\n')
        if not line.strip() or line.startswith('#'):
            continue
        if '::' not in line:
            continue
        text, vis = line.split('::', 1)
        text = text.strip()
        visuals, dur = [], None
        for v in vis.split(';'):
            toks = v.split()
            if not toks:
                continue
            kv = {}
            pos = []
            for t in toks:
                if '=' in t and not t.startswith('='):
                    k, val = t.split('=', 1)
                    kv[k] = val
                else:
                    pos.append(t)
            if 'dur' in kv:
                dur = float(kv.pop('dur'))
            visuals.append({'kind': pos[0], 'args': pos[1:], **kv})
        entries.append({'text': '' if text == '-' else text, 'visuals': visuals, 'dur': dur})
    return entries


def voice_style(k):
    parts = []
    for p in VOICE.split('+'):
        n, w = p.split(':')
        parts.append(k.get_voice_style(n) * float(w))
    return sum(parts)


def tts(entries):
    from kokoro_onnx import Kokoro
    k = None
    clips = []
    for e in entries:
        if not e['text']:
            clips.append(None)
            continue
        key = hashlib.md5(f"{VOICE}|{SPEED}|{e['text']}".encode()).hexdigest()
        fp = os.path.join(CACHE, key + '.wav')
        if not os.path.exists(fp):
            if k is None:
                k = Kokoro(os.path.expanduser('~/models/kokoro-v1.0.onnx'),
                           os.path.expanduser('~/models/voices-v1.0.bin'))
                style = voice_style(k)
            a, sr = k.create(e['text'], voice=style, speed=SPEED, lang='en-us')
            # trim silence
            idx = np.where(np.abs(a) > 0.01)[0]
            if len(idx):
                a = a[max(0, idx[0] - 240): idx[-1] + 600]
            sf.write(fp, a, sr)
        a, _ = sf.read(fp, dtype='float32')
        clips.append(a)
    return clips


# ---------------------------------------------------------------- music
def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a, r):
    e = np.ones(n, np.float32)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e


PROGS = [  # (root midi, chord intervals) per chapter colour, gentle minor/modal moods
    [(45, (0, 7, 12, 15, 19)), (41, (0, 7, 12, 16, 19)), (48, (0, 7, 12, 16, 19)), (43, (0, 7, 12, 14, 19))],
    [(50, (0, 7, 12, 15, 19)), (46, (0, 7, 12, 16, 21)), (41, (0, 7, 12, 16, 19)), (48, (0, 7, 12, 16, 19))],
    [(43, (0, 7, 12, 15, 19)), (48, (0, 7, 12, 15, 19)), (46, (0, 7, 12, 16, 19)), (41, (0, 7, 12, 14, 19))],
    [(48, (0, 7, 12, 16, 19)), (45, (0, 7, 12, 15, 19)), (41, (0, 7, 12, 16, 21)), (43, (0, 7, 12, 14, 19))],
]


def score(total, chapter_times):
    n = int(total * SR) + SR
    out = np.zeros(n, np.float32)
    beat = 60.0 / BPM
    bar = beat * 4
    t_grid = np.arange(n) / SR
    rng = np.random.default_rng(7)

    def prog_at(t):
        ci = sum(1 for c in chapter_times if c <= t)
        return PROGS[ci % len(PROGS)], ci

    nbars = int(total / bar) + 2
    for b in range(nbars):
        t0 = b * bar
        prog, ci = prog_at(t0)
        root, iv = prog[(b // 2) % len(prog)]
        i0 = int(t0 * SR); i1 = min(n, int((t0 + bar) * SR) + int(0.6 * SR))
        if i1 - i0 < SR // 2:
            break
        seg = t_grid[i0:i1] - t0
        L = i1 - i0
        # pad: detuned sines, slow swell
        pad = np.zeros(L, np.float32)
        for k, semi in enumerate(iv):
            f = midi(root + semi + 12)
            for det in (-0.12, 0.12):
                pad += np.sin(2 * np.pi * f * (1 + det / 100) * seg + k).astype(np.float32)
        pad *= env_adsr(L, 0.5, 0.7) * 0.012
        out[i0:i1] += pad
        # bass pulse on each beat
        for q in range(4):
            tb = t0 + q * beat
            j0 = int(tb * SR); L2 = int(0.32 * SR)
            if j0 + L2 >= n: continue
            s = np.arange(L2) / SR
            f = midi(root - 12)
            bass = np.sin(2 * np.pi * f * s) * np.exp(-s * 7)
            kick = np.sin(2 * np.pi * (52 + 90 * np.exp(-s * 40)) * s) * np.exp(-s * 18)
            out[j0:j0 + L2] += (bass * 0.05 + kick * (0.07 if q % 2 == 0 else 0.035)).astype(np.float32)
        # arpeggio plucks (8ths), from chapter 1 onward a little busier
        notes = [root + 24 + s for s in iv]
        for e8 in range(8):
            if ci == 0 and e8 % 2: continue
            if rng.random() < 0.18: continue
            tb = t0 + e8 * beat / 2
            j0 = int(tb * SR); L2 = int(0.4 * SR)
            if j0 + L2 >= n: continue
            s = np.arange(L2) / SR
            f = midi(notes[(e8 * 3 + b) % len(notes)])
            sq = np.sign(np.sin(2 * np.pi * f * s)) * 0.35 + np.sin(2 * np.pi * f * s) * 0.65
            out[j0:j0 + L2] += (sq * np.exp(-s * 9) * 0.016).astype(np.float32)
        # soft hat on offbeats
        for q in range(4):
            tb = t0 + q * beat + beat / 2
            j0 = int(tb * SR); L2 = int(0.05 * SR)
            if j0 + L2 >= n: continue
            hat = rng.standard_normal(L2) * np.exp(-np.arange(L2) / SR * 80)
            out[j0:j0 + L2] += (np.diff(np.concatenate([[0], hat])) * 0.012).astype(np.float32)
    # simple lowpass-ish smoothing of whole bed
    return out


def blip(freq=880, dur=0.06, vol=0.05):
    s = np.arange(int(dur * SR)) / SR
    return (np.sign(np.sin(2 * np.pi * freq * s)) * np.exp(-s * 40) * vol).astype(np.float32)


def whoosh(dur=0.7, vol=0.08):
    L = int(dur * SR)
    rng = np.random.default_rng(3)
    nz = rng.standard_normal(L).astype(np.float32)
    k = np.ones(30) / 30
    nz = np.convolve(nz, k, 'same')
    e = np.sin(np.linspace(0, np.pi, L)) ** 2
    return (nz * e * vol * 3).astype(np.float32)


def main():
    target = None
    if '--target' in sys.argv:
        target = float(sys.argv[sys.argv.index('--target') + 1])
    entries = parse_script(os.path.join(HERE, 'script.txt'))
    clips = tts(entries)
    speech = sum(len(c) for c in clips if c is not None) / SR
    fixed = sum(e['dur'] for e, c in zip(entries, clips) if c is None and e['dur'])
    nvoiced = sum(1 for c in clips if c is not None)
    gap = 0.5
    if target:
        gap = max(0.35, min(1.1, (target - speech - fixed - 1.0) / nvoiced))
    print(f'speech {speech:.1f}s fixed {fixed:.1f}s lines {nvoiced} gap {gap:.2f}')

    t = 0.6
    shots, voice_place, chapters = [], [], []
    for e, c in zip(entries, clips):
        if c is None:
            d = e['dur'] or 2.0
            if e['visuals'] and e['visuals'][0]['kind'] == 'chap':
                chapters.append(t)
        else:
            vlen = len(c) / SR
            d = max(vlen + gap, e['dur'] or 0)
            voice_place.append((t + 0.08, c))
        nv = len(e['visuals'])
        # word-weighted split: the first visual waits for the first words
        for i, v in enumerate(e['visuals']):
            a = t + d * i / nv
            b = t + d * (i + 1) / nv
            shots.append({'t0': round(a, 4), 't1': round(b, 4), **v, 'line': e['text']})
        t += d
    total = t + 0.4
    n = int(total * SR) + SR
    voice = np.zeros(n, np.float32)
    for st, c in voice_place:
        i = int(st * SR)
        voice[i:i + len(c)] += c * 0.9
    # voice envelope for ducking
    env = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
    duck = 1.0 - 0.45 * np.clip(env / 0.05, 0, 1)
    mus = score(total, chapters)[:n]
    mus = np.pad(mus, (0, n - len(mus)))
    mus *= duck
    sfx = np.zeros(n, np.float32)
    rng = np.random.default_rng(11)
    for s in shots:
        i = int(s['t0'] * SR)
        if s['kind'] in ('chap', 'title'):
            w = whoosh(); sfx[i:i + len(w)] += w[:max(0, n - i)]
        elif s['kind'] in ('sym', 'big', 'count', 'year', 'word'):
            bl = blip(freq=float(rng.choice([660, 880, 990, 1320])), vol=0.025)
            sfx[i:i + len(bl)] += bl[:max(0, n - i)]
    # fade the bed in and out
    fi = int(1.5 * SR); mus[:fi] *= np.linspace(0, 1, fi)
    fo = int(4 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
    mix = voice + mus * 1.0 + sfx
    peak = np.max(np.abs(mix))
    mix = mix / peak * 0.89
    sf.write(os.path.join(OUT, 'episode.wav'), np.stack([mix, mix], 1), SR)
    json.dump({'total': total, 'fps': 24, 'shots': shots, 'chapters': chapters},
              open(os.path.join(OUT, 'timeline.json'), 'w'), indent=1)
    print(f'total {total:.1f}s ({total/60:.2f} min), {len(shots)} shots, avg {total/len(shots):.2f}s')


if __name__ == '__main__':
    main()
