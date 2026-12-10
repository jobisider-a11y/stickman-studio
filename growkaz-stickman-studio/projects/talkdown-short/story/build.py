# build.py: assemble story/shots.json for the Talk-Down Short. Usage: python3 story/build.py
# Each beat starts at its cue word (from timeline/words.json once transcribed), else at the guide's draft time.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); WP = os.path.join(HERE, '..', 'timeline', 'words.json')
W = json.load(open(WP))['words'] if os.path.exists(WP) else []
def w(word, after=0):
    for x in W:
        if x['start'] >= after - 0.05 and x['word'].lower().strip('.,:;!?"').startswith(word): return x['start']
    raise SystemExit('word not found: %s after %s' % (word, after))
TAIL = 0.5
# id, cue word (start of beat, None = 0), draft start, scene, sfx [(at, name, gain)], amb
B = [
 ('b01', None, 0.0, 'HOOK cockpit: pilots out, passenger on radio', [(0, 'glitch', -12), (0.05, 'riser', -16)], 'hum'),
 ("b02", "it's", 4.0, 'push-in passenger + radio arc to tower', [(0.3, 'whoosh', -14), (0.6, 'pop', -12)], 'hum'),
 ('b03', 'and', 7.0, 'yoke crossed out vs mic', [(1.4, 'hit', -12)], None),
 ('b04', 'in', 10.0, 'sim + radio split: 0 FLIGHT HOURS', [(0.2, 'blip', -14), (1.5, 'pop', -10)], 'hum'),
 ('b05', 'not', 14.0, 'button press + check', [(1.3, 'blip', -10), (1.5, 'ding', -16)], None),
 ('b06', 'because@19.9', 17.0, 'amber: panic swallows speech bubble', [(0.0, 'riser', -14), (1.4, 'heartbeat', -10)], None),
 ('b07', 'a@22.9', 20.0, 'ATC card: DESCEND 10,000 | HDG 270', [(0.3, 'counter', -16)], 'hum'),
 ('b08', 'the@27.2', 24.0, 'scared face, jagged waveform, LATE RAMBLING FROZEN', [(0.0, 'glitch', -10), (1.3, 'pop', -10), (2.0, 'pop', -10), (2.8, 'pop', -10)], None),
 ('b09', 'meanwhile', 28.0, 'exterior jet, nobody flying', [(0.0, 'whoosh', -12)], 'wind'),
 ('b10', 'people', 31.0, '3 RULES -> 1 LISTEN FIRST', [(0.0, 'stinger', -14), (1.4, 'pop', -10)], None),
 ('b11', 'two', 35.0, '2 KEEP IT SHORT: WHO WHERE NEED', [(0.0, 'pop', -10), (1.6, 'blip', -12), (2.3, 'blip', -12), (3.0, 'blip', -12)], None),
 ('b12', 'three', 40.0, '3 FLY FIRST: aviate navigate communicate', [(0.0, 'pop', -10), (2.6, 'blip', -12), (3.2, 'blip', -12), (3.8, 'blip', -12)], None),
 ('b13', 'it', 45.0, '2022 FLORIDA map + Caravan', [(0.1, 'whoosh', -14), (1.2, 'pop', -12)], 'wind'),
 ('b14', 'landed', 50.0, 'glideslope to centerline: 0 HOURS -> LANDED', [(4.0, 'ding', -12)], 'wind'),
 ('b15', 'when', 56.0, 'dimmed controls: NOT THE CONTROLS', [(2.8, 'hit', -12)], 'hum'),
 ('b16', "it's", 60.0, 'punch card: PANIC ON THE MIC', [(0.2, 'impact', -10)], None),
 ('b17', None, 63.6, 'snap back to cockpit (loops into b01)', [(0, 'glitch', -12)], 'hum'),
]
starts, after = [], 0
for i, (bid, cw, draft, *_r) in enumerate(B):
    if not W or cw is None: s = draft if (not W or i == 0) else None
    else:
        word, _, aft = cw.partition('@'); s = round(w(word, max(after, float(aft or 0))) - 0.12, 2)
    if bid == 'b01': s = 0.0
    if bid == 'b17' and W: s = round(W[-1]['end'] - 0.05, 2)
    starts.append(s); after = (s or 0) + 0.3
TOTAL = round((W[-1]['end'] + TAIL) if W else 65.0, 2)
lines = json.load(open(os.path.join(HERE, '..', 'timeline', 'sentences.json'))) if W else []
d = {"title": "The Talk-Down", "duration": TOTAL, "shots": [], "music": [], "sfx": []}
for i, (bid, cw, draft, scene, sfx, amb) in enumerate(B):
    st, en = starts[i], (starts[i + 1] if i + 1 < len(B) else TOTAL)
    sh = {"id": bid, "start": st, "end": round(en, 2), "line": ' '.join(x['word'] for x in W if st - 0.05 <= x['start'] < en - 0.05), "scene": scene, "bars": None,
          "in": {"type": "cut"}, "sfx": [dict(at=a, name=n, gain=g) for a, n, g in sfx], "params": {}, "notes": ""}
    if amb: sh['amb'] = {"name": amb, "gain": -28 if amb == 'hum' else -26}
    d['shots'].append(sh)
json.dump(d, open(os.path.join(HERE, 'shots.json'), 'w'), indent=1)
print(len(d['shots']), 'shots, total', TOTAL, '| short:', [(a['id'], a['start'], a['end']) for a in d['shots'] if a['end'] - a['start'] < 1.5])
