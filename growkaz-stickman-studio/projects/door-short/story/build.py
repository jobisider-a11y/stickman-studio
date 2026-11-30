# build.py: assemble story/shots.json for the Gimli Short. Usage: python3 story/build.py
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotlib import S, W, HERE
import shots_door  # noqa: F401  (registers the shots)
TOTAL = 70.3
d = {"title": "Why You Can't Open a Plane Door Mid-Flight", "duration": TOTAL, "shots": [], "music": [], "sfx": []}
for i, s in enumerate(S):
    end = S[i + 1]['start'] if i + 1 < len(S) else TOTAL
    sh = {"id": f"d{i+1:02d}", "start": s['start'], "end": round(end, 2), "line": ' '.join(x['word'] for x in W if s['start'] - 0.05 <= x['start'] < end - 0.05), "scene": s['scene'], "bars": None,
          "in": {"type": s['tin'], "dur": 0.4} if s['tin'] != 'cut' else {"type": "cut"}, "sfx": s['sfx'], "params": s['params'], "notes": ""}
    if s['amb']: sh['amb'] = {"name": s['amb'], "gain": -26 if s['amb'] in ('roomtone', 'murmur', 'hum') else -24}
    d['shots'].append(sh)
json.dump(d, open(os.path.join(HERE, 'shots.json'), 'w'), indent=1)
print(len(d['shots']), 'shots; too short:', [(a['id'], a['start'], a['end']) for a in d['shots'] if a['end'] - a['start'] < 0.7])
