#!/bin/bash
# After the 3D frames: check them, then text pass, sound mix, watermark. Run from anywhere.
cd "$(dirname "$0")/../.." || exit 1; P=projects/molasses-short; export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
while pgrep -f "blender/molasses_all.sh $P/build/blender" >/dev/null; do sleep 15; done
python3 - <<'PY' || exit 1
import json,os
P='projects/molasses-short/';bad=[(s['clip']['dir'],i) for s in json.load(open(P+'story/shots.json'))['shots'] for i in range(1,s['clip']['frames']+1) if not os.path.exists(f"{P}{s['clip']['dir']}/{i:04d}.jpg")]
print('missing frames:',len(bad),bad[:5]); raise SystemExit(1 if bad else 0)
PY
node render.mjs --project $P && python3 audio/mix.py --project $P && tools/watermark.sh "$(ls $P/out/*.mp4 | grep -v _wm | head -1)" && echo FINISHED
