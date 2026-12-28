# Paper-cut films

Children's story films in a layered cut-paper look: hand-cut jittered edges, soft drop shadows, paper grain,
origami animals filled with wrapping-paper patterns, and red jianzhi (Chinese paper-cut) silhouettes for memories.

- `engine/core.js`: paper helpers, textures, puppets (`person`), origami animals (`tiger`, `goat`, `deer`, `buffalo`, `shark`, `crane`, `dragon`).
- `engine/sets.js`: backgrounds, drawn once per set and cached.
- `engine/scenes.js`: one function per scene, driven by the line timings in `timeline.json`.
- `engine/film.js`, `engine/player.html`: player (captions, transitions, grain); `engine/render.mjs`: headless render to MP4.
- `engine/build_audio.py`: Kokoro voices (English and Mandarin), original score and paper sound effects, mixed to `film.wav`.

## The Paper Menagerie

`films/the-paper-menagerie/story.json` is a 13-minute children's retelling of Ken Liu's short story "The Paper Menagerie" (2011),
with new narration and dialogue, softened for young viewers. Non-commercial fan adaptation; the story belongs to its author.

```bash
pip install kokoro-onnx soundfile numpy scipy
python3 papercut/engine/build_audio.py papercut/films/the-paper-menagerie/story.json --models ~/models
node papercut/engine/render.mjs papercut/films/the-paper-menagerie --stills 30,120,600   # check frames
node papercut/engine/render.mjs papercut/films/the-paper-menagerie                       # full MP4
```
