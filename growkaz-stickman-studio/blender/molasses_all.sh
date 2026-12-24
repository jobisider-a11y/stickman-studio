#!/bin/bash
# Render every molasses shot at its story length. Resumable: finished shots are skipped, frames continue where they stopped.
#   blender/molasses_all.sh OUT_DIR [extra args, e.g. --samples 24]   env: SHOTS="burst run" STEP=3 (every 3rd frame, for previews)
cd "$(dirname "$0")/.."; OUT=$1; shift
ALL="burst:137 run:129 cut:198 groan:104 kids:113 paint:153 warm:101 rivets:123 wall:116 shove:60 street:89 after:150 trapped:96 candles:60 summer:168 plates:171 crest:87 loop:69"
for e in $ALL; do s=${e%:*}; n=${e#*:}; [[ -n "$SHOTS" && " $SHOTS " != *" $s "* ]] && continue
  F=""; for ((i=1;i<=n;i+=${STEP:-1})); do f=$(printf "%s/%s/%04d.jpg" "$OUT" "$s" $i); [ -s "$f" ] || F="$F$i,"; done
  [ -z "$F" ] && continue; a=$(date +%s)
  /Applications/Blender.app/Contents/MacOS/Blender -b -P blender/molasses.py -- "$OUT/$s" --plain --shot $s --n $n --frames "${F%,}" "$@" 2>&1 | grep -E "Error|File \""
  echo "$(date +%H:%M:%S) $s done in $(( $(date +%s)-a ))s"
done
