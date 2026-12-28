"""Assemble the walkthrough: per-shot motion interpolation 12 -> 24 fps, upscale to
1280x720, room captions, crossfades, title and end cards.

    python3 tools/encode.py renders/frames renders/walkthrough.mp4
"""
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import layout as L  # noqa: E402

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
W, H, FPS, XF = 1280, 720, 24, 0.6


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def esc(t):
    return t.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\u2019")


def shot_clip(frames, si, title, out):
    vf = (f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
          f"scale={W}:{H}:flags=lanczos,unsharp=5:5:0.6,"
          f"drawbox=x=0:y=ih-90:w=iw:h=90:color=black@0.28:t=fill,"
          f"drawtext=fontfile={SERIF}:text='{esc(title)}':x=48:y=h-66:fontsize=34:fontcolor=white:"
          f"alpha='if(lt(t,0.6),t/0.6,1)',"
          f"drawtext=fontfile={SANS}:text='{si + 1:02d} / {len(L.SHOTS):02d}':x=w-tw-48:y=h-58:fontsize=20:fontcolor=white@0.8")
    run(["ffmpeg", "-y", "-framerate", str(L.WALK_FPS), "-i", os.path.join(frames, f"s{si:02d}_%04d.jpg"),
         "-vf", vf, "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", out])


def card(lines, secs, out):
    draws = []
    y0 = H // 2 - 30 * len(lines)
    for i, (txt, size, font, col) in enumerate(lines):
        draws.append(f"drawtext=fontfile={font}:text='{esc(txt)}':x=(w-tw)/2:y={y0 + i * 62}:fontsize={size}:fontcolor={col}:"
                     f"alpha='min(1,t/0.8)*min(1,({secs}-t)/0.6)'")
    vf = ",".join(draws)
    run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c=0x15110e:s={W}x{H}:r={FPS}:d={secs}", "-vf", vf,
         "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", out])


def duration(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def main(frames, out):
    tmp = tempfile.mkdtemp()
    clips = []
    card([("A HOME, RE-IMAGINED", 46, SERIF, "0xE8D9C0"),
          ("Two-bedroom residence  \u00b7  41' 0\" x 30' 10\"", 22, SANS, "0xBFB2A0"),
          ("Calacatta Viola  \u00b7  Verde Alpi  \u00b7  Nero Marquina  \u00b7  Honey onyx  \u00b7  Macassar ebony", 18, SANS, "0x9E9282")],
         4.0, os.path.join(tmp, "title.mp4"))
    clips.append(os.path.join(tmp, "title.mp4"))
    for si, sh in enumerate(L.SHOTS):
        p = os.path.join(tmp, f"shot{si}.mp4")
        shot_clip(frames, si, sh[0], p)
        clips.append(p)
    card([("Designed and rendered entirely from code in Blender", 24, SERIF, "0xE8D9C0"),
          ("every wall, door and fixture placed from layout.py  \u00b7  clearance-audited", 18, SANS, "0xBFB2A0")],
         3.5, os.path.join(tmp, "end.mp4"))
    clips.append(os.path.join(tmp, "end.mp4"))
    # chain crossfades
    inputs, filt = [], []
    for c in clips:
        inputs += ["-i", c]
    off = 0.0
    prev = "[0:v]"
    for i in range(1, len(clips)):
        off += duration(clips[i - 1]) - XF
        lab = f"[v{i}]"
        filt.append(f"{prev}[{i}:v]xfade=transition=fade:duration={XF}:offset={off:.3f}{lab}")
        prev = lab
        # offsets are cumulative from the start of the chain
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filt), "-map", prev, "-c:v", "libx264", "-crf", "17",
         "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out])
    print("wrote", out, f"{duration(out):.1f}s")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
