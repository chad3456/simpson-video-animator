#!/usr/bin/env bash
# One Gita edit, start to finish: verify the shlokas, copy and paint the art, voice and score, render, caption,
# and copy the deliverables to the project's shared folder.
# Usage: gita/tools/make_reel.sh gita/edits/<slug> [--out /mnt/project-files/gita-edits]
set -euo pipefail
D=${1%/}; OUT=${3:-/mnt/project-files/gita-edits}
cd "$(dirname "$0")/../.."
python3 gita/tools/verse.py verify "$D/reel.json"          # stops here if a shloka does not match the Gita text
python3 gita/tools/art.py get "$D/reel.json"
python3 gita/tools/prep_art.py "$D"
python3 gita/engine/build_audio.py "$D/reel.json"
node gita/engine/render.mjs "$D" --stills ${STILLS:-1.5,10,25}
[ -n "${STILLS_ONLY:-}" ] && exit 0
node gita/engine/render.mjs "$D"
python3 gita/tools/caption.py "$D" > /dev/null
if [ -d "$(dirname "$OUT")" ]; then
  S=$(basename "$D"); mkdir -p "$OUT/$S"
  cp "$D"/reel.mp4 "$D"/poster.jpg "$D"/caption.txt "$OUT/$S/"
  echo "delivered to $OUT/$S"
fi
