---
name: reference-style-match
description: Take a reference video, dissect its visual style and motion (cut rhythm, drawn frame rate and holds, camera paths and easing, palette, texture, sound tempo), and make a new original video or animation that moves and looks the same, then score the match. Use when someone gives a video and asks for "something like this", "same style", "match this animation" or "replicate this look".
---

# Reference Style Match

Turns one reference clip into a **style profile** (numbers, not pixels), then renders a **new piece** with the user's own content in that rhythm, motion and look, and checks the result against the reference with a score. The point is fluency as well as looks: the shot lengths in order, how often the picture is redrawn (ones, twos, threes), the exact camera path of every shot, and the activity envelope are all carried over, not just the palette.

Never copy the reference's pixels, characters, logos, footage, music or lettering into the output. Study it privately, keep the measurements, and draw everything new. If the user wants their own footage or art in the piece, they supply it.

## 0. Toolkit

```
style-match/
  tools/dissect.py      reference video -> profile.json, report.md, keyframes/, contact.jpg, motion.png
  tools/compare.py      reference profile vs render profile -> 0-100 scores per dimension and the knobs to turn
  engine/styler.js      canvas renderer: piece.json + profile.json -> frames (holds, camera paths, transitions, grain, glow...)
  engine/player.html    live preview: ?profile=...&piece=...
  engine/render.mjs     headless Chromium + ffmpeg -> MP4 (or --stills for checking)
  app/                  the Style Match tab of the gallery (index.html#style-match): the same analysis in the browser
  pieces/               example profile (studio-reel-profile.json) and piece (demo.json)
  PIECE.md              piece.json format and the scene kinds
  PROFILE.md            what every profile number means
```

Needs ffmpeg, Python 3 with numpy and Pillow, Node with Playwright (Chromium). No GPU, no paid APIs. Working files go in `.style-match/` (gitignored). Put profiles and pieces you render inside the repo (render.mjs serves the repo root), for example `.style-match/<name>/`.

## 1. Dissect the reference

```bash
python3 style-match/tools/dissect.py path/to/reference.mp4 --out .style-match/ref
```

- Screen recordings and letterboxed clips are cropped automatically to the part of the frame that changes. Check the crop it prints against a still. Override with `--crop x,y,w,h` or `--crop none`.
- Keep `--fps-cap 60` (the default). Capture at the source rate if you can: a 60 fps screen recording of 24 fps animation still shows the true drawing rate, but a 30 fps re-encode of a 60 fps source loses it.
- About 30 to 60 s of CPU for a minute of video.

Then read `report.md`, look at `contact.jpg` and two or three `keyframes/shotNN.jpg` with the Read tool, and `motion.png` for the rhythm. Sanity-check the numbers against what you see: a cut that the tool missed between two near-identical cards, or a "push-in" that is really a subject walking toward camera. Note any disagreements; you correct for them in the piece.

## 2. Write the look (what numbers can't capture)

Fill the `look` block of `profile.json` from the keyframes, in plain words:

- `medium` (cel animation, motion graphics, collage, 3D render, live action with type, ...)
- `subjects`, `linework` (weight, colour, wobble, construction lines), `shading` (flat, two-tone cel, gradient, painterly)
- `typography` (family class, case, weight, how it enters: typed, per word, per letter, masked)
- `composition` (centred, rule of thirds, full-bleed, insets, negative space), `transitions_notes`
- `motifs`: the 3 to 6 recurring devices that make it recognisable (for example "typed-on headline with cursor", "HUD tracking boxes", "giant cropped word")

Show the user a three-line summary (tags, rhythm, look) before building, so a misread is caught early.

## 3. Build the piece

Write `.style-match/<name>/piece.json` (format in `PIECE.md`). Rules of thumb:

- **Let the reference time it.** Leave out `dur` so each scene takes the next reference shot's length, in order. Use `shots: n` to break one idea into a run of quick reference-timed cuts (that is how rapid strobe runs are matched). Set `duration` to the reference's length to cycle scenes until it is filled.
- **Let the reference move it.** Leave out `camera` so each shot replays the reference shot's recorded path (pan, tilt, zoom, roll and its easing, scaled to the new length). Only override for a story reason.
- **Holds come for free.** Each shot redraws at the reference shot's `drawn_fps`. Don't fight it with smooth tweening on a twos reference.
- **Map motifs to scenes.** Built-in kinds: `type`, `lines`, `grid`, `strokes`, `blobs`, `particles`, `image`, `split`, `solid`. When a motif needs something they can't draw, write a custom scene: a small JS file that calls `StyleMatch.scenes.myScene = (ctx, W, H, t, s) => { ... }`, list it in `piece.scripts`, and use `kind: "myScene"`. `s` gives you `T` (palette roles and texture knobs), `dur`, `f` (0..1), `energy`, `beat`, `seed`, `rnd`, `img`. Draw in the reference's language: its line weight, fill style, type behaviour and composition from the `look` block.
- **Colour**: the profile gives background, ink, light, dark and accents. Override in `piece.style` only to fix a misread (the screen-recording background, a UI colour). Per-scene `background`, `color`, `colors` handle the reference's colour cards.
- **Photographic references** (live action, 3D renders): the texture, contrast and edge numbers come from detail that flat vector scenes don't have. Use `image` scenes with the user's own pictures, or draw denser custom scenes, or accept a lower texture score and say so.
- **Sound**: the profile measures tempo, onset rate and whether cuts land on hits. If the user wants music, make an original track at that bpm (numpy synthesis like `engine/build_audio.py`, or a file they give you) and pass `--audio`. Never reuse the reference's audio.

## 4. Render, check, iterate

```bash
# a few stills first (cheap): times in seconds
node style-match/engine/render.mjs --profile .style-match/ref/profile.json --piece .style-match/ref/piece.json --stills 0.5,3,8,12
# then the full video
node style-match/engine/render.mjs --profile .style-match/ref/profile.json --piece .style-match/ref/piece.json --out .style-match/ref/out.mp4 [--fps 30] [--width 1280] [--audio music.wav]
# measure the render the same way and compare
python3 style-match/tools/dissect.py .style-match/ref/out.mp4 --out .style-match/ref/out --crop none
python3 style-match/tools/compare.py .style-match/ref/profile.json .style-match/ref/out/profile.json
```

`compare.py` scores rhythm, motion, camera, colour, texture (and tempo when both have sound) from 0 to 100 and names the three biggest gaps with the knob for each. Look at the render's `contact.jpg` next to the reference's too: the numbers can't see a wrong motif. Do two or three rounds. Aim for 75 or more on rhythm, motion and camera; colour and texture depend on content and can sit lower for photographic references. Stop when another round wouldn't change what a viewer feels.

Render at the reference's aspect (the player uses `profile.source.aspect` unless `piece.aspect` is set). Rendering takes roughly 1 s of wall time per second of video at 1280 px.

## 5. Deliver

- The MP4, a contact sheet of the render next to the reference's, and the final compare table.
- One paragraph: what was matched (rhythm, holds, camera, palette, texture), what was deliberately different, and anything the tool misread that you corrected by hand.
- Keep the reference, its frames and its profile out of git and out of shared folders unless the user owns the reference. `profile.json` holds only numbers and is fine to keep; `keyframes/` is not.

## In the app

The gallery's **Style Match** tab (`index.html#style-match`) runs a lighter version of step 1 in the browser (it plays the video once and reads every frame), shows what it learned, builds a starter piece from the user's lines and images, previews it beside the reference, records a WebM, and downloads `profile.json` and `piece.json`. Those files drop straight into steps 3 and 4. The Python dissect is more precise (phase correlation and full-rate decoding); prefer it when you have the file.
