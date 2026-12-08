#!/usr/bin/env python3
"""Write caption.txt for a Purana reel: caption, hashtags, verse reference with where to check it, art credits, music.
Usage: python3 purana-reels/tools/caption.py purana-reels/days/<slug>"""
import json, os, sys
d = sys.argv[1]
r = json.load(open(os.path.join(d, "reel.json"), encoding="utf-8"))
cr = json.load(open(os.path.join(d, "credits.json"), encoding="utf-8")) if os.path.exists(os.path.join(d, "credits.json")) else []
seen, art = set(), []
for c in cr:
    if c["title"] in seen:
        continue
    seen.add(c["title"])
    art.append(f"• {c['title']} ({c['culture']}, {c['date']}; {c['license']}, {c['source']})")
v = r["verse"]
src = {"shiva": "GRETIL e-text of the Shiva Purana (Venkateshvara Press edition): gretil.sub.uni-goettingen.de",
       "garuda": "GRETIL e-text of the Garuda Purana: gretil.sub.uni-goettingen.de"}[v["purana"]]
out = [r["caption"], "", " ".join(r.get("hashtags", [])), "",
       *([f"हिन्दी अर्थ: {v['hindi']}"] if v.get("hindi") else []),
       f"Verse: {v['ref']}. Sanskrit checked against the {src}. Hindi and English renderings ours, checked against published Hindi translations (Gita Press Garuda Purana; Shri Ram Sharma Acharya's Shiv Puran). English: {v['translation']}",
       "", "Art (CC0 open access, given a paint-and-ink treatment):", *art, "",
       "Music: original score made for this reel (no copyright claims). Suggestions if you swap in a track from Instagram's library:",
       *[f"• {m}" for m in r.get("music_suggestions", [])]]
open(os.path.join(d, "caption.txt"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("\n".join(out))
