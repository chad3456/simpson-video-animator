#!/usr/bin/env python3
"""Openly licensed art for the Gita edits, kept in a small shared library (gita/library).

Sources: the Cleveland Museum of Art open-access API (CC0 only) and Wikimedia Commons (public domain / CC0 /
CC BY / CC BY-SA only). Each library entry keeps its credit line for caption.txt.

Usage:
  python3 gita/tools/art.py cma <object id> <key> "<scene>"     # add a Cleveland CC0 work to the library
  python3 gita/tools/art.py get gita/edits/<slug>/reel.json     # copy each {"lib": key} into art/, write credits.json
"""
import json, os, shutil, sys, urllib.request
from PIL import Image

LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "library")
LJ = os.path.join(LIB, "library.json")
UA = {"User-Agent": "GitaEdits/1.0 (open-source reel generator)"}


def load():
    return json.load(open(LJ, encoding="utf-8")) if os.path.exists(LJ) else {}


def save(lib):
    json.dump(lib, open(LJ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def shrink(path, side=2200):
    im = Image.open(path).convert("RGB"); im.thumbnail((side, side), Image.LANCZOS); im.save(path, quality=90)


def cma(oid, key, scene):
    a = json.load(urllib.request.urlopen(urllib.request.Request(
        f"https://openaccess-api.clevelandart.org/api/artworks/{oid}", headers=UA), timeout=60))["data"]
    if a.get("share_license_status") != "CC0":
        raise SystemExit(f"{oid} is not CC0")
    img = a["images"].get("print") or a["images"]["web"]
    dst = os.path.join(LIB, "img", key + ".jpg")
    if not os.path.exists(dst):
        open(dst, "wb").write(urllib.request.urlopen(urllib.request.Request(img["url"], headers=UA), timeout=120).read())
    shrink(dst)
    lib = load()
    lib[key] = {"source": "Cleveland Museum of Art", "id": oid, "title": a["title"], "scene": scene,
                "culture": "; ".join(a.get("culture") or []), "date": a.get("creation_date", ""), "license": "CC0",
                "page": a.get("url", "")}
    save(lib); print("added", key, a["title"])


def get(reel_path):
    reel = json.load(open(reel_path, encoding="utf-8")); lib = load()
    d = os.path.join(os.path.dirname(reel_path), "art"); os.makedirs(d, exist_ok=True)
    credits = []
    for key, a in reel["art"].items():
        e = lib[a["lib"]]
        dst = os.path.join(d, key + ".jpg"); shutil.copy(os.path.join(LIB, "img", a["lib"] + ".jpg"), dst)
        a["path"] = f"art/{key}.jpg"
        credits.append(e)
    json.dump(credits, open(os.path.join(os.path.dirname(reel_path), "credits.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(reel, open(reel_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["cma"]:
        cma(a[1], a[2], a[3])
    elif a[:1] == ["get"]:
        get(a[1])
    else:
        print(__doc__)
