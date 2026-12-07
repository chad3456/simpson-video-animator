#!/usr/bin/env bash
# One Purana reel, start to finish: verify the shloka against GRETIL, copy and paint the art, voice and score,
# render, caption, and copy reel.mp4, poster.jpg and caption.txt to the project's shared folder.
# Reuses the Learning-from-Rama engine (reels/engine, reels/tools/prep_art.py).
# Usage: purana-reels/tools/make_reel.sh purana-reels/days/<slug> [--stills-only]
set -euo pipefail
D=${1%/}; OUT=${OUT:-/mnt/project-files/purana-reels}
cd "$(dirname "$0")/../.."
python3 purana-reels/tools/verse.py verify "$D/reel.json"      # stops here if the shloka is not in the Purana at that reference
python3 purana-reels/tools/art.py get "$D/reel.json"
python3 reels/tools/prep_art.py "$D"
python3 reels/engine/build_audio.py "$D/reel.json"
node reels/engine/render.mjs "$D" --stills "${STILLS:-1.5,12,26,40}"
[ "${2:-}" = "--stills-only" ] && { echo "stills in $D"; exit 0; }
node reels/engine/render.mjs "$D"
rm -f "$D/reel_nomusic.mp4"                                     # voice-only cut not delivered
python3 purana-reels/tools/caption.py "$D" > /dev/null
if [ -d "$(dirname "$OUT")" ]; then
  S=$(basename "$D"); mkdir -p "$OUT/$S"
  cp "$D"/reel.mp4 "$D"/poster.jpg "$D"/caption.txt "$OUT/$S/"
  echo "delivered to $OUT/$S"
fi
