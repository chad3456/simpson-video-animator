#!/usr/bin/env python3
"""Build the Quiet Reforms archive site into a staging folder.
Usage: python3 explainer/quiet-reforms/archive/build_archive.py [outdir]   (default /tmp/qr-archive)
Writes index.html (episode list inlined), and copies each episode's video and poster as
v/dNNN.mp4 and p/dNNN.jpg. Dates are the day each episode was first committed."""
import glob, json, os, re, shutil, subprocess, sys, html
root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/qr-archive"
os.makedirs(f"{out}/v", exist_ok=True); os.makedirs(f"{out}/p", exist_ok=True)
REPO = "https://github.com/chad3456/simpson-video-animator/blob/claude/project-thread-zhmmbb/"
eps = []
for d in sorted(glob.glob(f"{root}/explainer/episodes/quiet-reforms-d[0-9]*")):
    slug = os.path.basename(d); n = int(re.search(r"-d(\d+)", slug).group(1))
    if not os.path.exists(f"{d}/episode.mp4"): continue
    m = json.load(open(f"{d}/episode.json"))["meta"]
    tl = json.load(open(f"{d}/timeline.json"))
    date = subprocess.run(["git", "log", "--diff-filter=A", "--format=%cs", "--", f"{d}/episode.json"],
                          cwd=root, capture_output=True, text=True).stdout.split()
    title, _, topic = m["title"].partition(": ")
    key = f"d{n:03d}"
    shutil.copyfile(f"{d}/episode.mp4", f"{out}/v/{key}.mp4")
    if os.path.exists(f"{d}/poster.jpg"): shutil.copyfile(f"{d}/poster.jpg", f"{out}/p/{key}.jpg")
    log = re.sub(r"^Day \d+ of The Quiet Reforms[^.]*\.\s*", "", m.get("logline", ""))
    eps.append({"n": n, "key": key, "date": date[-1] if date else "", "title": title, "topic": topic or title,
                "log": log, "dur": round(tl["duration"]), "src": m.get("source", ""),
                "script": REPO + f"explainer/episodes/{slug}/script.md", "bible": REPO + f"explainer/episodes/{slug}/bible.md"})
eps.sort(key=lambda e: e["n"], reverse=True)
data = json.dumps(eps, ensure_ascii=False).replace("</", "<\\/")
page = open(os.path.join(os.path.dirname(__file__), "template.html")).read().replace("/*EPISODES*/[]", data)
open(f"{out}/index.html", "w").write(page)
print(f"{len(eps)} episodes -> {out}")
