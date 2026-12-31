# The Quiet Reforms (LUMEN daily series)

A daily Vox-style explainer, one episode a day, on a lesser-known but measurably effective Indian central-government policy since 2014 (the NDA governments). Each episode: what the problem was, how the policy works, what the numbers say, and what auditors and critics found.

- Look: LUMEN paper collage (`meta.look: "collage"`, `music: "collage"`), cream paper scenes for documents and headlines, dark paper (`night`, `slate`) for charts, stats and timelines.
- Length: 6 to 8 minutes, about 850 to 950 words of narration.
- Episode folders: `explainer/episodes/quiet-reforms-dNNN-<slug>/`.
- Candidate bank: `policies.json` in this folder. Its hooks and figures are leads only.

## Daily procedure

1. Pull `claude/project-thread-zhmmbb`. On a fresh container: `pip install kokoro-onnx soundfile numpy pillow`, the two Kokoro files into `~/models` (see the repo README), and link the global Playwright into `node_modules/` (`ln -s $(npm root -g)/playwright node_modules/playwright`, same for `playwright-core`); render with `CHROMIUM_PATH=/opt/pw-browsers/chromium`.
2. Take the first `status: "bank"` policy in `policies.json` (skip one if the person asked for something else in the thread).
3. Research with web search. Every number on screen needs a primary or high-quality source: PIB releases and factsheets, ministry dashboards, Parliament answers (eparlib / sansad), CAG reports, the Economic Survey, RBI, World Bank, UNDP, peer-reviewed studies. Prefer the latest figure and give its date. Write `bible.md` in the episode folder with each claim and its source URL.
4. Script in this shape: cold open with a concrete image and a question; title card (`ctitle`, kicker `The Quiet Reforms · Day N`); 5 or 6 parts with `cchapter` cards: the old problem (with history), how the fix works, the numbers (a `bars` chart of the growth), the evidence it works (an independent study where one exists), who benefits, and **the catch** (CAG, Parliament committees, independent researchers, the latest weak number). Outro: three open questions. `cend` card listing sources.
5. Fairness: state what the data show, not party talking points. No slogans, no attacks on the opposition, no claim of effectiveness without a number and a source. The catch part is mandatory.
6. Practical rules learned on day 1: `stat` takes `dp` for decimals; the headline font has no ₹ glyph (use ₹ only in `hl`, `stat`, `text`, `label`); spell years and financial years in narration ("twenty twenty-four", "the year to March twenty twenty-five"), because the voice misreads "2024-25". For arrows on dark paper use `scrib` with `kind: "arrow"` (relative `x2`, `y2`; use 1, not 0, for a straight vertical); the base `arrow` element draws wrongly here. `icon` labels are white, so on cream paper put the caption in an `hl` card instead.
7. `build_audio.py`, stills (check for clipped text, empty frames, unreadable labels), then the full render with `--crf 28`, then `ffmpeg -i episode.mp4 -c:v libx264 -preset slow -crf 30 -tune animation -pix_fmt yuv420p -c:a aac -b:a 80k -movflags +faststart web.mp4` to keep the file near 10 MB, poster at about 30 s, `explainer/engine/make_script.py` for `script.md`.
8. Mark the policy `done` with the episode slug, commit (not `*.wav`), push.
9. Copy `episode.mp4`, `poster.jpg` and `script.md` to `/mnt/project-files/lumen-explainer/quiet-reforms/dNNN-<slug>/`. Check free space first: if the project folder is full, post the GitHub link instead and say so.
10. Post in the thread: the title, a two-line summary with the headline number, and the files attached.
11. Update the archive site (claude.ai artifact `a6de718f-6ab1-43a6-8c06-6e472928438f`, "The Quiet Reforms archive"): run `python3 explainer/quiet-reforms/archive/build_archive.py /tmp/qr-archive`, copy the result to `/home/user/qr-archive` (publish_files refuses `/tmp`), call `get_artifact` for the live version, then `publish_files` in patch mode with `index.html`, `v/dNNN.mp4` and `p/dNNN.jpg` for the new episode only. Videos are served from the artifact itself as `v/dNNN.mp4`; one call takes at most 64 MiB. Dates on the site come from the day each episode.json was first committed.
