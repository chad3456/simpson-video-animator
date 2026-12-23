# The Whole Deck: a short history of card games

A 15-minute narrated motion film in a pixel-symbol collage style: oversized cropped lowercase type,
small typed lines, original 16-px pixel symbols on alternating light and dark grounds, and a final
word assembled from tiny suit cards that then disperses into a light field.

- `script.txt`: narration plus a visual cue per line (`text :: visual ; visual`)
- `sprites.py`: 80 original pixel symbols as ASCII grids
- `pixfont.py`: an original 5x7 pixel font
- `build_audio.py`: Kokoro voice (blend `am_michael:0.6+bf_emma:0.4`), an 89.1 BPM numpy score, blips, timeline
- `render.py`: PIL renderer at 240x180 pixel grid upscaled to 1440x1080, 24 fps, 4 processes into ffmpeg

```
python3 build_audio.py --target 900   # out/episode.wav, out/timeline.json
python3 render.py --stills 10,60      # check
python3 render.py                     # out/episode.mp4
ffmpeg -i out/episode.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 160k out/final.mp4
```
