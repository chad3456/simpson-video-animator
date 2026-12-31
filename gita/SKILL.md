# Bhagavad Gita, shloka by shloka: vertical edits that cover all 701 verses in order

A series of 45 to 60 second, 1080x1920 Hinglish edits that walk through the whole Bhagavad Gita, all 18 chapters,
in order, so every shloka appears on screen in Devanagari with IAST, a Hindi meaning and its reference. Same family
as the Ramayana and Purana reels: hooks, plot twists, stickers, kinetic captions, an original desi-trap score, and
centuries-old CC0 / public-domain paintings given one paint-and-ink look.

## Make an edit

```bash
pip install kokoro-onnx soundfile numpy scipy pillow
mkdir -p ~/models && cd ~/models && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin; cd -
# Playwright + Chromium and ffmpeg must be installed. The score uses mahagatha/engine/build_audio.py (on main).
gita/tools/make_reel.sh gita/edits/<slug>     # verify, art, paint, audio, stills, render, caption, deliver
STILLS=2,8,14,30 STILLS_ONLY=1 gita/tools/make_reel.sh gita/edits/<slug>   # look at stills before the full render
```

Outputs in `gita/edits/<slug>/`: `reel.mp4`, `reel_nomusic.mp4` (local only), `poster.jpg`, `caption.txt`.
`make_reel.sh` copies reel.mp4, poster.jpg and caption.txt to `/mnt/project-files/gita-edits/<slug>/`.

## The routine

1. `python3 gita/tools/verse.py progress` says how many shlokas are covered and which one is next.
2. Read the next shloka(s): `verse.py get <chapter> <verse>`. Check the meaning against a published translation
   before writing; never paraphrase from memory.
3. Copy the latest `gita/edits/eNNN-*/reel.json` to `eNNN+1-<slug>/`. Put each shloka in `verses[]`
   (`chapter`, `verse`, `speaker`, `header`, `sanskrit`, `iast`, `hindi`, `translation`); each `verse` beat shows
   `verses[v]`. Rotate the format (storytime, green/red flag, listicle, "POV", quiz) so edits don't look the same.
4. Art from `gita/library/library.json` (`{"lib": key}`). Add more with `python3 gita/tools/art.py cma <id> <key> "<scene>"`
   (Cleveland Museum of Art, CC0 only). If a painting stands in for a figure it doesn't show, say so in `scene`.
5. Render, look at the stills, commit, push, post the edit.

## Accuracy rules

- Every shloka passes `verse.py verify` against `gita/data/gita.json`: the Gita Supersite text (IIT Kanpur,
  gitasupersite.iitk.ac.in) via github.com/bhavykhatri/DharmicData (ODbL). make_reel.sh stops on a mismatch.
- Numbering is the Gita Supersite's: 18 chapters, 701 verses (chapter 13 has 35, counting the opening verse).
- Say who is speaking: Dhritarashtra (1.1 only), Sanjaya, Arjuna or Krishna.
- Hindi and English renderings are ours and caption.txt says so. Respectful of Krishna and the text: the Gen Z
  voice jokes about *us*. Violence is never lingered on.

## Engine

Copied from the Ramayana reels (reels/ on the Ramayana branch) and generalised: `engine/reel.js` reads
`verses[]` and draws the Gita seal and Hindi meaning; `engine/build_audio.py` (Kokoro Hindi voice, Sanskrit
recitation in a temple reverb, original score); `engine/render.mjs` (headless Chromium to ffmpeg);
`tools/verse.py`, `tools/art.py`, `tools/prep_art.py`, `tools/caption.py`.
