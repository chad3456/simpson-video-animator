#!/usr/bin/env python3
"""Openly licensed art for the Purana reels, from the Cleveland Museum of Art Open Access collection (CC0).

Cleveland's API is fast and does not throttle like Wikimedia, and every image it serves with share_license_status
"CC0" can be reused freely. Most of what it holds for these reels is 1650-1900 Indian painting: Pahari, Mewar,
Bundi, Kalighat. The shared cache lives in purana-reels/library (library.json + img/<key>.jpg).

Usage:
  python3 purana-reels/tools/art.py search "shiva" [--n 40]           # id | title | culture | date | size
  python3 purana-reels/tools/art.py add <key> <cleveland id> ["note"] [--crop x0,y0,x1,y1]
  python3 purana-reels/tools/art.py get purana-reels/days/<slug>/reel.json   # copies art, writes credits.json
"""
import json, os, shutil, sys, urllib.parse, urllib.request
from PIL import Image

API = "https://openaccess-api.clevelandart.org/api/artworks/"
LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "library")
UA = {"User-Agent": "PuranaReels/1.0 (open-source reel generator)"}
Image.MAX_IMAGE_PIXELS = None


def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()


def search(q, n=40):
    u = API + "?" + urllib.parse.urlencode({"q": q, "has_image": 1, "cc0": 1, "limit": n})
    for a in json.loads(fetch(u))["data"]:
        w = (a.get("images") or {}).get("print") or (a.get("images") or {}).get("web") or {}
        print(f"{a['id']} | {a['title'][:90]} | {(a.get('culture') or [''])[0]} | {a.get('creation_date')} | {w.get('width')}x{w.get('height')}")


def lib():
    p = os.path.join(LIB, "library.json")
    return json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}


def add(key, aid, note="", crop=None):
    a = json.loads(fetch(API + str(aid)))["data"]
    if a.get("share_license_status") != "CC0":
        raise SystemExit(f"{aid} is not CC0: {a.get('share_license_status')}")
    im = a["images"].get("print") or a["images"]["web"]
    os.makedirs(os.path.join(LIB, "img"), exist_ok=True)
    tmp = os.path.join(LIB, "img", key + ".src")
    open(tmp, "wb").write(fetch(im["url"]))
    img = Image.open(tmp).convert("RGB")
    if crop:
        x0, y0, x1, y1 = crop
        img = img.crop((int(x0 * img.width), int(y0 * img.height), int(x1 * img.width), int(y1 * img.height)))
    img.thumbnail((2600, 2600), Image.LANCZOS)
    img.save(os.path.join(LIB, "img", key + ".jpg"), quality=90)
    os.remove(tmp)
    d = lib()
    d[key] = {"source": "Cleveland Museum of Art", "id": a["id"], "title": a["title"],
              "culture": (a.get("culture") or [""])[0], "date": a.get("creation_date", ""),
              "artist": ", ".join(c.get("description", "") for c in a.get("creators") or []) or "unknown artist",
              "license": "CC0", "page": a.get("url", ""), "note": note, "crop": crop}
    json.dump(d, open(os.path.join(LIB, "library.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("added", key, img.size, a["title"])


def get(reel_path):
    reel = json.load(open(reel_path, encoding="utf-8"))
    base = os.path.dirname(reel_path); d = os.path.join(base, "art"); os.makedirs(d, exist_ok=True)
    L, credits = lib(), []
    for key, a in reel["art"].items():
        e = L[a["lib"]]
        dst = os.path.join(d, key + ".jpg")
        shutil.copy(os.path.join(LIB, "img", a["lib"] + ".jpg"), dst)
        a["path"] = os.path.relpath(dst, base)
        credits.append({"key": key, "title": e["title"], "artist": e["artist"], "culture": e["culture"],
                        "date": e["date"], "license": e["license"], "source": e["source"], "page": e["page"]})
        print(f"{key:12s} {e['license']} {e['title']}")
    json.dump(reel, open(reel_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(credits, open(os.path.join(base, "credits.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == "search":
        search(a[1], int(a[a.index("--n") + 1]) if "--n" in a else 40)
    elif a[0] == "add":
        crop = [float(x) for x in a[a.index("--crop") + 1].split(",")] if "--crop" in a else None
        rest = [x for i, x in enumerate(a[3:]) if x != "--crop" and (3 + i - 1 < 0 or a[3 + i - 1] != "--crop")]
        add(a[1], a[2], rest[0] if rest else "", crop)
    elif a[0] == "get":
        get(a[1])
    else:
        print(__doc__)
