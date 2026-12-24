#!/bin/bash
# Put the 3D channel watermark on a finished video. Writes a NEW file; the original is never changed.
# usage: tools/watermark.sh IN.mp4 [OUT.mp4]     (default OUT: IN_wm.mp4)
# options (env): OPACITY=0.6  SIZE=0.30 (share of frame width)  Y=0.875 (centre height, 0 top .. 1 bottom; default sits just under the captions)
# The mark is centred. The loop is rendered once into build/watermark/ (delete that folder after changing the name).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; WM="$ROOT/build/watermark"
IN="${1:?usage: tools/watermark.sh IN.mp4 [OUT.mp4]}"; OUT="${2:-${IN%.*}_wm.mp4}"
[ -f "$IN" ] || { echo "not found: $IN"; exit 1; }
[ ! -e "$OUT" ] || { echo "already exists, not overwriting: $OUT"; exit 1; }
if [ ! -s "$WM/0120.png" ]; then
  echo "rendering the watermark loop (first time only)..."
  /Applications/Blender.app/Contents/MacOS/Blender -b -P "$ROOT/blender/watermark.py" -- "$WM" > /dev/null
fi
W=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$IN" | tr -d ',')
w=$(python3 -c "print(round($W*${SIZE:-0.30}/2)*2)")
ffmpeg -v error -stats -n -i "$IN" -stream_loop -1 -framerate 30 -i "$WM/%04d.png" -filter_complex \
  "[1:v]format=rgba,scale=$w:-2:flags=lanczos,colorchannelmixer=aa=${OPACITY:-0.6}[m];[0:v][m]overlay=(W-w)/2:H*${Y:-0.875}-h/2:shortest=1:format=auto,format=yuv420p[v]" \
  -map "[v]" -map "0:a?" -c:v libx264 -crf 17 -preset medium -c:a copy -movflags +faststart "$OUT"
echo "WATERMARKED $OUT"
