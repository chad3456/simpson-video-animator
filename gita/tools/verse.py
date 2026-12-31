#!/usr/bin/env python3
"""Look up and verify shlokas of the Bhagavad Gita (all 18 chapters, 701 verses).

The corpus in gita/data/gita.json is the Sanskrit text of the Gita Supersite (IIT Kanpur, gitasupersite.iitk.ac.in),
via github.com/bhavykhatri/DharmicData (Open Database License). Each edit quotes a verse as chapter.verse in that
numbering, so a viewer can check it on the Gita Supersite.

An edit shows the verse in clean Devanagari, typed by us. `verify` makes sure that text really is the verse at that
reference, by comparing consonant skeletons with the corpus (fails below 0.80). Nothing renders unless it passes.

Usage:
  python3 gita/tools/verse.py get 2 47
  python3 gita/tools/verse.py search "कर्मण्येवाधिकारस्ते"
  python3 gita/tools/verse.py check 2 47 "कर्मण्येवाधिकारस्ते ..."
  python3 gita/tools/verse.py verify gita/edits/<slug>/reel.json
  python3 gita/tools/verse.py progress          # which shlokas the edits so far have covered
"""
import difflib, glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data", "gita.json")
EDITS = os.path.join(HERE, "..", "edits")
THRESHOLD = 0.80
COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78]
_c = None


def corpus():
    global _c
    if _c is None:
        _c = {(x["chapter"], x["verse"]): x["text"] for x in json.load(open(DATA, encoding="utf-8"))}
    return _c


def get(c, v):
    t = corpus().get((int(c), int(v)))
    if t is None:
        raise SystemExit(f"no verse at {c}.{v}")
    return t


def clean(t):
    t = re.sub(r"[।॥|]+\s*[\d०-९\.]+\s*[।॥|]+\s*$", " ॥", t)
    return re.sub(r"\n\s*\n", "\n", t).strip()


SIGNS = re.compile(r"[़ा-्ऀ-ः॑-॔ॢॣ]")


def skeleton(t):
    t = re.sub(r"\b\S+ उवाच\b", "", t)          # speaker lines ("सञ्जय उवाच") are not part of the verse
    t = re.sub(r"[^ऀ-ॿ]", "", t)
    t = re.sub(r"[।॥०-९]", "", t)
    t = t.replace("ं", "म").replace("ञ्", "म्").replace("ङ्", "म्").replace("ण्", "म्").replace("न्", "म्").replace("ः", "")
    return SIGNS.sub("", t)


def check(c, v, display):
    src = get(c, v)
    return difflib.SequenceMatcher(None, skeleton(src), skeleton(display), autojunk=False).ratio(), src


def verses_of(reel):
    return reel.get("verses") or [reel["verse"]]


def main(a):
    if not a:
        print(__doc__); return
    if a[0] == "get":
        print(clean(get(a[1], a[2])))
    elif a[0] == "search":
        sk = skeleton(a[1])
        for (c, v), t in corpus().items():
            if a[1] in t or (len(sk) > 6 and sk in skeleton(t)):
                print(f"{c}.{v} | {clean(t)}".replace("\n", " "))
    elif a[0] == "check":
        sc, src = check(a[1], a[2], a[3]); print(f"{sc:.2f}"); print(clean(src))
        sys.exit(0 if sc >= THRESHOLD else 1)
    elif a[0] == "verify":
        reel = json.load(open(a[1], encoding="utf-8")); bad = 0
        for v in verses_of(reel):
            sc, src = check(v["chapter"], v["verse"], v["sanskrit"]); good = sc >= THRESHOLD; bad += not good
            print(f"{'OK ' if good else 'BAD'} {sc:.2f}  Bhagavad Gita {v['chapter']}.{v['verse']}")
            if not good:
                print("   corpus:", clean(src).replace("\n", " ")); print("   edit  :", v["sanskrit"].replace("\n", " "))
        sys.exit(1 if bad else 0)
    elif a[0] == "progress":
        done = set()
        for f in glob.glob(os.path.join(EDITS, "*", "reel.json")):
            for v in verses_of(json.load(open(f, encoding="utf-8"))):
                done.add((v["chapter"], v["verse"]))
        nxt = next(((c + 1, v + 1) for c, n in enumerate(COUNTS) for v in range(n) if (c + 1, v + 1) not in done), None)
        print(f"{len(done)}/701 shlokas covered; next: {nxt[0]}.{nxt[1]}" if nxt else "all 701 covered")
    else:
        print(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
