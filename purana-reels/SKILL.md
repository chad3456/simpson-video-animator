# Purana Shloka a Day: Shiva Purana and Garuda Purana reels

One 45 to 60 second, 1080x1920 reel a day that teaches one real shloka, shown in Devanagari with its exact
reference, so people learn both Puranas from the source. The days alternate: odd days are the **Shiva Purana**,
even days the **Garuda Purana**. Same look and engine as the daily Ramayana reels (`reels/`): centuries-old Indian
paintings with the paint-and-ink treatment, kinetic captions, stickers, Kokoro narration, the Sanskrit chanted in a
temple reverb, an original desi-trap score.

## Make a reel

```bash
pip install kokoro-onnx soundfile numpy scipy pillow indic-transliteration
mkdir -p ~/models && cd ~/models && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin; cd -
# ffmpeg, node and Playwright (Chromium) must work
purana-reels/tools/make_reel.sh purana-reels/days/<slug> --stills-only   # verify, art, paint, audio, 4 stills
purana-reels/tools/make_reel.sh purana-reels/days/<slug>                 # full render + caption + delivery
```

Delivers `reel.mp4`, `poster.jpg`, `caption.txt` to `/mnt/project-files/purana-reels/<slug>/`.

## The daily routine

1. Day number = highest `pNNN` in `purana-reels/days/` + 1. Odd day: Shiva. Even day: Garuda.
2. Take the first lesson in `purana-reels/lessons.json` for that Purana whose `used` is empty. When fewer than
   four are left for a Purana, add new ones first: read a chapter with
   `python3 purana-reels/tools/verse.py chapter garuda 1 109 --iast` (or `search`), type the verse in clean
   Devanagari, and run `verse.py verify purana-reels/lessons.json`. Only verses that pass go in the bank. For the
   Shiva Purana, cross-check the story in Debroy's translation (the epub in the repo root).
3. Write `purana-reels/days/pNNN-<slug>/reel.json` by copying the closest earlier day. Rotate formats as in
   `reels/SKILL.md` (POV storytime, green/red flag, numbered listicle, Hinglish, "myth vs what the text says").
4. Art: `{"lib": key}` from `purana-reels/library/library.json`. To add art, `python3 purana-reels/tools/art.py
   search "<words>"` then `art.py add <key> <id>` (Cleveland Museum of Art Open Access, CC0 only). Add one at a time.
5. Run with `--stills-only`, look at the stills, then the full render. Aim for 45 to 58 seconds (about 110 to 140
   narration words).
6. Mark the lesson `used` with the slug, commit and push, post the reel in the project thread.

## Accuracy rules (non-negotiable)

- The Sanskrit is checked by `verse.py verify` against GRETIL's e-texts in `purana-reels/data/`:
  Shiva Purana books 1 (Vidyeshvara Samhita) and 7 (Vayaviya Samhita, 7.1 and 7.2), Venkateshvara Press edition;
  Garuda Purana books 1 (Achara), 2 (Dharma/Preta), 3 (Brahma). `make_reel.sh` stops if it fails. Never quote from
  memory. References use GRETIL's book.chapter.verse; other editions number differently, so the caption names the source.
- Story beats must be in the text around the verse; note the chapters in `context`. Popular retellings not in the
  text are not presented as the Purana's.
- The Garuda Purana's Preta Kanda is about death and the afterlife: teach it calmly, never as fear-mongering, and no
  graphic hell imagery.
- English rendering is ours and the caption says so. Respectful of the gods; jokes are about us.

## reel.json

As in `reels/SKILL.md`, plus: `verse` = `purana` (shiva|garuda), `book` ("1", "7.1", "7.2" / "1", "2", "3"),
`chapter`, `verse`, `sanskrit`, `iast`, `translation` (verify adds `ref`, `claim`, `seal`); `tag` (SHIVA PURANA /
GARUDA PURANA), `icon` (🔱 / 🦅), `cta_sub` naming tomorrow's Purana.
