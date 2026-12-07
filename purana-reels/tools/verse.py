#!/usr/bin/env python3
"""Look up, search and verify shlokas of the Shiva Purana and the Garuda Purana.

The corpora in purana-reels/data/ are GRETIL's Sanskrit e-texts (gretil.sub.uni-goettingen.de):
  shiva  : Śivapurāṇa, Book 1 = Vidyeśvara Saṃhitā and Book 7 = Vāyavīya Saṃhitā (parts 7.1 and 7.2) (Venkatesvara Steam Press, Bombay, c. 1920; input by Jun Takashima)
  garuda : Garuḍapurāṇa, books 1 (Ācāra Kāṇḍa), 2 (Dharma/Preta Kāṇḍa), 3 (Brahma Kāṇḍa)
They are in IAST; this tool converts them to Devanagari. References use GRETIL's numbering (book, chapter, verse),
so a viewer can check every verse in the GRETIL file.

A reel shows the verse in clean Devanagari that we type. `verify` compares consonant skeletons with the corpus
and fails below 0.80, so no reel can quote an invented or misattributed shloka.

Usage:
  python3 purana-reels/tools/verse.py get shiva 1 3 22      (book 1, 7.1 or 7.2 for Shiva; 1, 2, 3 for Garuda)
  python3 purana-reels/tools/verse.py chapter garuda 1 108          (whole chapter, Devanagari)
  python3 purana-reels/tools/verse.py search garuda "dharma" [--book 1]   (IAST substring, diacritics optional)
  python3 purana-reels/tools/verse.py verify purana-reels/days/<slug>/reel.json   (or purana-reels/lessons.json)
"""
import difflib, json, os, re, sys, unicodedata
from indic_transliteration import sanscript

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
FILES = {"shiva": ("sa_zivapurANabooks-1-and-7.txt", "śivp"), "garuda": ("sa_garuDapurANa.txt", "garp")}
BOOKS = {"shiva": {"1": ("Vidyeshvara Samhita", "विद्येश्वरसंहिता"),
                   "7.1": ("Vayaviya Samhita, Purva Khanda", "वायवीयसंहिता पूर्वखण्ड"),
                   "7.2": ("Vayaviya Samhita, Uttara Khanda", "वायवीयसंहिता उत्तरखण्ड")},
         "garuda": {"1": ("Achara Kanda", "आचारकाण्ड"), "2": ("Dharma (Preta) Kanda", "धर्मकाण्ड (प्रेतकल्प)"),
                    "3": ("Brahma Kanda", "ब्रह्मकाण्ड")}}
TITLE = {"shiva": ("Shiva Purana", "शिवपुराण"), "garuda": ("Garuda Purana", "गरुडपुराण")}
THRESHOLD = 0.80
_c = {}


def corpus(p):
    """{(book, chapter, verse): IAST text} for one Purana."""
    if p in _c:
        return _c[p]
    fn, ab = FILES[p]
    txt = open(os.path.join(DATA, fn), encoding="utf-8").read().split("# Text", 1)[1]
    out = {}
    if p == "shiva":   # half-verses: <text> // śivp_1,3.22ab/
        parts = re.split(r"//\s*śivp_(\d+(?:\.\d)?),(\d+)\.(\d+)[a-z]*/", txt)
        for i in range(0, len(parts) - 1, 4):
            t = parts[i].strip()
            if "chapter " in t:
                t = t.rsplit("chapter ", 1)[1].split(" ", 1)[1]
            k = (parts[i + 1], int(parts[i + 2]), int(parts[i + 3]))
            out[k] = (out.get(k, "") + " / " + t).strip(" /")
    else:              # full verses: <lines> // garp_1,108.3 //
        parts = re.split(r"//\s*garp_(\d+),(\d+)\.(\d+)\s*//", txt)
        for i in range(0, len(parts) - 1, 4):
            t = parts[i].strip().split("\n\n")[-1].strip()   # drop colophons and headings before the verse
            k = (parts[i + 1], int(parts[i + 2]), int(parts[i + 3]))
            out[k] = re.sub(r"\s*\n\s*", " / ", t)
    sp = re.compile(r"^(?:[^ /]+ )?(?:[^ /]+ )?(?:uvāca|ūcuḥ|uvaca|ūcatuḥ)\s*[/!]*\s*|^\S*uvāca\s*")
    for k, t in out.items():
        t = re.sub(r"(\s*/\s*)+", " / ", t).strip(" /")
        while True:   # speaker labels ("sūta uvāca") are not part of the verse
            t2 = sp.sub("", t).strip(" /")
            if t2 == t:
                break
            t = t2
        out[k] = t
    _c[p] = out
    return out


def deva(iast):
    return sanscript.transliterate(iast, sanscript.IAST, sanscript.DEVANAGARI)


def get(p, b, c, v):
    t = corpus(p).get((str(b), int(c), int(v)))
    if t is None:
        raise SystemExit(f"no verse at {p} {b}.{c}.{v}")
    return t


SIGNS = re.compile(r"[़ा-्ऀ-ः॑-॔ॢॣ]")


def skeleton(t):
    t = re.sub(r"[^ऀ-ॿ]", "", t)
    t = re.sub(r"[।॥०-९]", "", t)
    t = t.replace("ं", "म").replace("ँ", "म").replace("ः", "")
    t = t.replace("ङ", "म").replace("ञ", "म").replace("ण", "म").replace("न", "म")   # anusvara vs nasal spellings
    return SIGNS.sub("", t)


def similarity(src, reel):
    """Whole-verse match, or (for a reel that quotes two of a verse's three lines) how much of the reel's text is
    found, in order, in the corpus verse."""
    a, b = skeleton(src), skeleton(reel)
    m = difflib.SequenceMatcher(None, a, b, autojunk=False)
    whole = m.ratio()
    part = sum(x.size for x in m.get_matching_blocks()) / max(1, len(b)) if len(b) >= 0.55 * len(a) else 0
    return max(whole, part - 0.05)


def ref(v, lang="en"):
    p, b = v["purana"], str(v["book"])
    i = 0 if lang == "en" else 1
    return f"{TITLE[p][i]}, {BOOKS[p][b][i]} {v['chapter']}.{v['verse']}"


def verify_entry(v, label=""):
    ok = True
    for part in v.get("parts") or [v]:
        src = deva(get(part["purana"], part["book"], part["chapter"], part["verse"]))
        sc = similarity(src, part["sanskrit"])
        good = sc >= THRESHOLD
        ok &= good
        print(f"{'OK ' if good else 'BAD'} {sc:.2f}  {label} {ref(part)}")
        if not good:
            print("   corpus :", src)
            print("   reel   :", part["sanskrit"].replace("\n", " "))
    return ok


def fold(s):
    return "".join(ch for ch in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(ch))


def main(a):
    if not a:
        print(__doc__); return
    cmd = a[0]
    if cmd == "get":
        t = get(*a[1:5]); print(t); print("--"); print(deva(t))
    elif cmd == "chapter":
        p, b, c = a[1], a[2], int(a[3])
        for (bb, cc, vv), t in sorted(corpus(p).items()):
            if (bb, cc) == (b, c):
                print(f"{vv:>3} | {deva(t)}" if "--iast" not in a else f"{vv:>3} | {t}")
    elif cmd == "search":
        p, pat = a[1], fold(a[2]); only = a[a.index("--book") + 1] if "--book" in a else None
        for (b, c, v), t in sorted(corpus(p).items()):
            if (only is None or b == only) and pat in fold(t):
                print(f"{p} {b} {c} {v} | {t}")
    elif cmd == "verify":
        d = json.load(open(a[1], encoding="utf-8"))
        items = [(x.get("id", ""), x["verse"]) for x in d] if isinstance(d, list) else [(d.get("slug", ""), d["verse"])]
        ok = all([verify_entry(v, lab) for lab, v in items])
        if not ok:
            raise SystemExit("verse check FAILED: fix the Sanskrit or the reference")
        if isinstance(d, dict):   # a reel: fill in the on-screen claim line and seal for the renderer
            v = d["verse"]
            name = TITLE[v["purana"]][0].upper()
            v.setdefault("claim", f"THE {name} LITERALLY SAYS THIS 👇")
            v.setdefault("seal", f"{name} · {BOOKS[v['purana']][str(v['book'])][0].upper()} {v['chapter']}.{v['verse']}")
            v["ref"] = ref(v)
            json.dump(d, open(a[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    elif cmd == "stats":
        for p in FILES:
            print(p, len(corpus(p)), "verses")
    else:
        print(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
