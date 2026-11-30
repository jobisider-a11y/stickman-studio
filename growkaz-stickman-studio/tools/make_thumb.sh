#!/bin/bash
# make_thumb.sh SRC_PROJECT THUMB_PROJECT THUMB_JS TIME  -> projects/THUMB/out/thumbnail.png (9:16 or 16:9 per SRC config)
# Reuses SRC's scenes (templates, sets, props, cast) and draws THUMB_JS (registers shot 'thumb') at TIME seconds.
set -e; cd "$(dirname "$0")/.."; S=projects/$1; P=projects/$2
rm -rf "$P/scenes"; mkdir -p "$P/story" "$P/out"; cp -r "$S/scenes" "$P/scenes"
grep -q '^export { T, camAt, overlays }' "$P/scenes/templates.js" || echo 'export { T, camAt, overlays };' >> "$P/scenes/templates.js"
mkdir -p "$P/scenes/shots"; cp "$3" "$P/scenes/shots/thumb.js"
python3 - "$S/config.json" "$P/config.json" <<'P'
import json,sys; c=json.load(open(sys.argv[1])); c.update(title='thumb', duration=6, captions=False, bars='none', fadeIn=0, fadeOut=0, music={'enabled':False}, sfx={'enabled':False}); c.pop('voiceover',None); c.pop('script',None); json.dump(c,open(sys.argv[2],'w'),indent=1)
P
echo '{"title":"thumb","duration":6,"shots":[{"id":"thumb","start":0,"end":6,"line":"","scene":"thumbnail","bars":"none","in":{"type":"cut"},"sfx":[],"vignette":true,"params":{}}]}' > "$P/story/shots.json"
node render.mjs --project "$P" --stills "$4" --workers 1 | tail -1
cp "$P"/build/stills/*s_*.png "$P/out/thumbnail.png" 2>/dev/null || cp $(ls "$P"/build/stills/*.png | grep -v sheet | head -1) "$P/out/thumbnail.png"; echo "THUMB $P/out/thumbnail.png"
