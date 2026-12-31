# Purana journey reels: the Shiva Purana and the Garuda Purana, start to finish

Every day, two vertical reels (1080x1920, 45 to 58 seconds): **the next episode of the Shiva Purana** and **the
next episode of the Garuda Purana**. Each Purana is read in text order, from chapter 1 to the end. Every episode
quotes one exact shloka from its chapter, in Devanagari with IAST and its book.chapter.verse reference, and links to
the episodes before and after it. Same look and engine as the daily Ramayana reels (`reels/`): old Indian paintings
with a paint-and-ink treatment, kinetic captions, stickers, Kokoro narration, the Sanskrit chanted in a temple reverb,
an original score.

## Make an episode

```bash
pip install kokoro-onnx soundfile numpy scipy pillow indic-transliteration
mkdir -p ~/models && cd ~/models && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx && \
  curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin; cd -
# ffmpeg, node and Playwright (Chromium) must work
STILLS=1.5,8,14,20,28,36,44 purana-reels/tools/make_reel.sh purana-reels/days/<slug> --stills-only
purana-reels/tools/make_reel.sh purana-reels/days/<slug>
# Run the two reels one after the other, never in parallel: two Kokoro TTS builds at once can stall for 20+ minutes.
```

Delivers `reel.mp4`, `poster.jpg`, `caption.txt` to `/mnt/project-files/purana-reels/<slug>/`.
Slugs: `shiva-eNNN-<words>` and `garuda-eNNN-<words>`.

## The daily routine (both Puranas, every day)

For each Purana:
1. Read `purana-reels/journey.json`: the last episode, its `next` note, and the reading order.
2. Read the next chapter in full: `python3 purana-reels/tools/verse.py chapter garuda 1 2 --iast` (and for the Shiva
   Purana, the same chapter in Debroy's English, the epub in the repo root, to be sure of the story).
3. One episode = one chapter. A run of purely technical chapters (lists of rites, gems, medicines, mantras) may be
   covered together as one episode ("Chapters 68 to 80: the gems"), still quoting one exact verse from that run.
4. Pick the single shloka that carries the chapter. Type it in clean Devanagari with IAST, and give **both a Hindi
   (`verse.hindi`) and an English (`verse.translation`) meaning**; they appear on the verse card after the chant.
   Check the sense against the published Hindi translations in `purana-reels/refs/` (Gita Press Garuda Purana;
   Shri Ram Sharma Acharya's Shiv Puran, Sanskrit with Hindi, parts 1-2; OCR text, so grep loosely). The verse
   beat's narration should speak the English meaning, so the card stays up long enough to read (about 8 seconds).
5. Write `reel.json` by copying the previous episode. Every episode has:
   - a **recap** beat (from episode 2): `"recap": {"art": "<yesterday's main art key>", "text": "<yesterday in 8 words>"}`;
   - the **journey** chip: `"journey": {"label": "<book label>", "chapter": N, "of": <chapters in the book>}`, `"ep": N`;
   - the **verse** beat, then a **gloss** beat: 4 to 6 key words, `"gloss": [{"sa": "...", "en": "..."}]`;
   - a **cta** with a **teaser** for tomorrow's chapter: `"teaser": {"text": "...", "art": "<key>"}`.
6. Then vary the rest so no two days feel the same. Mix at least two of these per episode, and don't repeat
   yesterday's mix:
   - `"quiz": {"q", "options": [a, b], "answer": i, "reveal": 0.65}`: a poll whose answer lights up;
   - caption styles `"caps": "box"` (karaoke highlight) or `"type"` (typewriter on paper), default punch;
   - transitions `"trans": "whip"` or `"zoom"` (default ink bleed); `fx` flash, embers, rays, moon, glitch, shake, desat, ink;
   - formats from `reels/SKILL.md`: POV, green/red flag, numbered listicle with badges, rapid-fire montage, Hinglish;
   - big title cards (`top` + `title`), badges with the verse reference, emoji stickers on words.
6b. **Narrate in Hinglish (the person's request, 15 Dec 2026).** Hindi and English mixed as people actually talk
   ("Brahma aur Vishnu, ego chhodkar, Shiva ki puja karte hain"). Each beat uses `"lines": [{"hi": "<Devanagari,
   English words spelled in Devanagari>", "cap": "<the same words in Roman Hinglish>"}]` instead of `"vo"`; set
   `"voice_hi": "hm_psi"`, `"speed_hi": 1.1`, `"lang": "hinglish"`, `"cta_sub": "KAL EPISODE N"`, and
   `verse.claim` = `"<PURANA> MEIN SACH MEIN LIKHA HAI 👇"`. Titles, badges, quiz, gloss meanings, teaser and recap
   text in Roman Hinglish; pops match words of `cap`. Keep the verse card's Hindi and English meanings as they are.
   Slugs end in `-hinglish`. Open the caption with one Hinglish hook line; the rest stays as before.
7. `STILLS=... make_reel.sh --stills-only`, look at every still (no calligraphy margins, nothing cut off, quiz and
   gloss readable), then the full render.
8. Append the episode to `journey.json` with `summary` and `next`, commit, push.

Post both episodes in the project thread in one message: Shiva first, then Garuda, with reel.mp4 and caption.txt.

## Accuracy rules (non-negotiable)

- `verse.py verify` checks the Sanskrit against GRETIL's e-texts in `purana-reels/data/`; `make_reel.sh` stops if it
  fails. Never quote from memory. GRETIL has the Shiva Purana books 1 and 7 (Venkateshvara Press) and the whole Garuda
  Purana. References are GRETIL's book.chapter.verse; other editions number differently, and the caption says so.
- **The Shiva Purana's books 2 to 6 (Rudra, Shatarudra, Kotirudra, Uma, Kailasa Samhitas) are not in the corpus.**
  Before the Shiva journey reaches the end of the Vidyeshvara Samhita, a verified Sanskrit source must be added to
  `purana-reels/data/` and wired into `verse.py`. If it is still missing then, stop the Shiva track and tell the
  person; do not skip ahead and do not quote unverified Sanskrit.
- **Update, 31 Dec 2026:** the Vidyeshvara Samhita is done, and the person chose to jump to the Vayaviya Samhita
  (book 7.1, then 7.2) rather than pause. Books 2 to 6 are skipped for now (`journey.json` → `shiva.skipped`). In the first
  Vayaviya episode, say briefly in the reel and caption that we are skipping ahead and why.
- Story beats must be in the chapter. Quizzes ask about what the chapter says.
- The Garuda Purana's Preta Kanda is about death and the afterlife: teach it calmly, never fear-mongering, no graphic
  hell imagery.
- English renderings are ours and the caption says so. Respectful of the gods; jokes are about us.

## Art

`{"lib": key}` from `purana-reels/library/library.json` (Cleveland Museum of Art, CC0). To add:
`python3 purana-reels/tools/art.py search "<words>"`, then `art.py add <key> <id>`, one at a time.
