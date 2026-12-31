#!/usr/bin/env python3
"""Write caption.txt for a Gita edit: caption, hashtags, verse references, Hindi meaning, art credits, music note.
Usage: python3 gita/tools/caption.py gita/edits/<slug>"""
import json, os, sys
d = sys.argv[1]
r = json.load(open(os.path.join(d, "reel.json"), encoding="utf-8"))
cr = json.load(open(os.path.join(d, "credits.json"), encoding="utf-8")) if os.path.exists(os.path.join(d, "credits.json")) else []
art, seen = [], set()
for c in cr:
    if c["title"] in seen:
        continue
    seen.add(c["title"])
    bits = ", ".join(x for x in (c.get("culture") or c.get("artist"), c.get("date")) if x)
    art.append(f"• {c['title']} ({bits}; {c['license']}, {c['source']})")
vs = r.get("verses") or [r["verse"]]
out = [r["caption"], "", " ".join(r.get("hashtags", [])), ""]
for v in vs:
    out += [f"हिन्दी अर्थ ({v['chapter']}.{v['verse']}): {v['hindi']}",
            f"Verse: Bhagavad Gita {v['chapter']}.{v['verse']}, spoken by {v['speaker']}. English: {v['translation']}"]
out += ["Sanskrit checked against the Gita Supersite text (IIT Kanpur, gitasupersite.iitk.ac.in). Hindi and English renderings ours.",
        "", "Art (public domain / CC0, given a paint-and-ink treatment):", *art, "",
        "Music: original score made for this edit (no copyright claims). Suggestions if you swap in a track from Instagram's library:",
        *[f"• {m}" for m in r.get("music_suggestions", [])]]
open(os.path.join(d, "caption.txt"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print("\n".join(out))
