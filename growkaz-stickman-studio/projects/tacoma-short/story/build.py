# build.py: assemble story/shots.json for the Tacoma Narrows Short. Usage: python3 story/build.py
# Each beat starts at its cue word (timeline/words.json); 'word@t' searches from t seconds.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); W = json.load(open(os.path.join(HERE, '..', 'timeline', 'words.json')))['words']
def w(word, after=0):
    for x in W:
        if x['start'] >= after - 0.05 and x['word'].lower().strip('.,:;!?"').startswith(word): return x['start']
    raise SystemExit('word not found: %s after %s' % (word, after))
TAIL = 0.5
# id, cue word (None = 0), scene, sfx [(at, name, gain)], ambience
B = [
 ('b01', None, 'HOOK: bridge twisting mid-motion, X snaps over textbook: EVERYONE GETS THIS WRONG', [(0, 'glitch', -12), (0.05, 'riser', -16), (0.25, 'hit', -10)], 'wind'),
 ('b02', '1940', 'telemetry card 1940 · 40 MPH WIND over bridge profile, steady airflow', [(0.1, 'whoosh', -14), (0.4, 'pop', -10), (1.5, 'hit', -12)], 'wind'),
 ('b03', 'four', 'twisting grows: 4 MONTHS AFTER OPENING', [(0.1, 'pop', -10), (1.8, 'riser', -16)], 'wind'),
 ('b04', 'steady@11', 'steady wind gauge, deck splits and falls into the water', [(0.2, 'blip', -14), (2.3, 'impact', -8), (2.6, 'thunder', -18)], 'wind'),
 ('b05', 'for@15', 'textbook RESONANCE: singer note pulses, wine glass shatters', [(0.1, 'swish', -12), (1.7, 'pop', -10), (4.5, 'ding', -14), (5.1, 'glitch', -10), (5.1, 'flash', -12)], None),
 ('b06', 'but@21', 'pulsing note vs steady wind: NOT "RESONANCE"', [(0.1, 'pop', -10), (0.9, 'hit', -12)], 'wind'),
 ('b07', 'what@24', 'amber: steady arrow hits twisting cross-section: AEROELASTIC FLUTTER', [(0.0, 'riser', -14), (3.2, 'stinger', -14)], 'wind'),
 ('b08', 'because@29', 'solid plate-girder section blocks the airflow, vortices shed: SOLID DECK = WALL', [(0.1, 'whoosh', -14), (2.8, 'pop', -10)], 'wind'),
 ('b09', 'as@34', 'section tilts like an airfoil, lift arrows flare: ACTS LIKE A WING', [(0.5, 'swish', -12), (3.0, 'pop', -10), (4.0, 'whoosh', -12)], 'wind'),
 ('b10', 'the@40', 'feedback loop icon spins faster: TWIST -> WIND -> TWIST', [(0.2, 'pop', -10), (1.1, 'pop', -10), (1.8, 'pop', -10), (2.6, 'pop', -10), (0.0, 'heartbeat', -12)], 'wind'),
 ('b11', 'every@43', 'stress hotspots spike on hangers, snap: RUNAWAY ENERGY', [(0.0, 'hum', -16), (3.0, 'hit', -6), (3.05, 'impact', -8)], 'wind'),
 ('b12', 'today@47', 'snap to blue: solid girder crossed out vs open truss with clean airflow: OPEN TRUSS FIX', [(0.0, 'flash', -14), (1.9, 'pop', -10), (3.0, 'ding', -16)], 'wind'),
 ('b13', 'because@52', 'steady breeze streams past, twist starts again: WRONG SHAPE · STEADY BREEZE', [(2.8, 'pop', -10), (4.0, 'riser', -16)], 'wind'),
 ('b14', None, 'hard snap back to the hook frame (loops into b01)', [(0, 'glitch', -12)], 'wind'),
]
starts, after = [], 0
for i, (bid, cw, *_r) in enumerate(B):
    if bid == 'b01': s = 0.0
    elif bid == 'b14': s = round(W[-1]['end'] + 0.02, 2)
    else:
        word, _, aft = cw.partition('@'); s = round(w(word, max(after, float(aft or 0))) - 0.12, 2)
    starts.append(s); after = s + 0.3
TOTAL = round(W[-1]['end'] + TAIL, 2)
d = {"title": "Tacoma Narrows", "duration": TOTAL, "shots": [], "music": [], "sfx": []}
for i, (bid, cw, scene, sfx, amb) in enumerate(B):
    st, en = starts[i], (starts[i + 1] if i + 1 < len(B) else TOTAL)
    sh = {"id": bid, "start": st, "end": round(en, 2), "line": ' '.join(x['word'] for x in W if st - 0.05 <= x['start'] < en - 0.05), "scene": scene, "bars": None,
          "in": {"type": "cut"}, "sfx": [dict(at=a, name=n, gain=g) for a, n, g in sfx], "params": {}, "notes": ""}
    if amb: sh['amb'] = {"name": amb, "gain": -27}
    d['shots'].append(sh)
json.dump(d, open(os.path.join(HERE, 'shots.json'), 'w'), indent=1)
for s in d['shots']: print(s['id'], s['start'], s['end'], round(s['end'] - s['start'], 2), '|', s['line'][:60])
print('total', TOTAL)
