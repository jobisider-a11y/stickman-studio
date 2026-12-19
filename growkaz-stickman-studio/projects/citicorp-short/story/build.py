# build.py: assemble story/shots.json for the Citicorp Short. Usage: python3 story/build.py
# Each beat starts at its cue word (from timeline/words.json), else at a draft time.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); WP = os.path.join(HERE, '..', 'timeline', 'words.json')
W = json.load(open(WP))['words'] if os.path.exists(WP) else []
def w(word, after=0):
    for x in W:
        if x['start'] >= after - 0.05 and x['word'].lower().strip('.,:;!?"').startswith(word): return x['start']
    raise SystemExit('word not found: %s after %s' % (word, after))
TAIL = 0.55
# id, cue word (word or word@after-seconds; None = 0), draft start, scene, sfx [(at, name, gain)], ambience
B = [
 ('b01', None, 0.0, 'HOOK: Citicorp swaying in a night storm, braces glowing', [(0, 'thunder', -10), (0.02, 'glitch', -14), (0.3, 'creak', -14), (2.7, 'thunder', -14)], 'rain'),
 ('b02', 'and', 5.0, "a student's question: ? pops", [(0.0, 'whoosh', -14), (0.66, 'pop', -10)], None),
 ('b03', 'in@8', 8.3, '1978 daytime: Citicorp Center, 915 ft, triumph', [(0.0, 'whoosh', -14), (0.1, 'pop', -14), (1.4, 'pop', -12), (3.4, 'shimmer', -16)], 'city'),
 ('b04', 'balanced', 12.7, 'base zoom: stilts in the middle, church under the corner', [(0.6, 'blip', -12), (1.5, 'pop', -12), (2.4, 'ding', -18)], 'city'),
 ('b05', 'the@16.5', 16.8, 'plan view: head-on wind checks', [(0.3, 'whoosh', -16), (2.7, 'blip', -12), (2.85, 'blip', -12), (3.0, 'blip', -12), (3.15, 'blip', -12)], 'hum'),
 ('b06', 'then', 20.5, 'plan view: 45° corner wind lights amber', [(1.0, 'riser', -14), (2.2, 'whoosh', -12), (3.0, 'hit', -10)], 'wind'),
 ('b07', 'when', 24.4, 'LeMessurier at his desk re-runs the math', [(0.8, 'pop', -12), (2.3, 'stinger', -14)], 'hum'),
 ('b08', 'the@27', 27.2, 'brace load bar jumps ~40%', [(1.3, 'creak', -10), (2.3, 'hit', -8)], None),
 ('b09', 'worse', 30.8, 'WORSE: steel frame during construction', [(0.0, 'impact', -8), (0.0, 'flash', -14), (1.0, 'whoosh', -16)], 'wind'),
 ('b10', 'critical', 32.8, 'joint close-up: WELDED -> BOLTED', [(0.0, 'pop', -12), (1.2, 'hit', -10), (2.2, 'creak', -14)], None),
 ('b11', 'a@35.5', 35.8, 'change order stamped APPROVED, engineer not told', [(0.3, 'stamp', -6), (0.7, 'whoosh', -18)], 'hum'),
 ('b12', 'by@37.5', 37.9, 'storm: overloaded joints flash, tower sways', [(1.2, 'thunder', -10), (1.4, 'creak', -8), (2.5, 'riser', -14)], 'rain'),
 ('b13', 'once', 41.4, 'calendar flips to 16', [(0.0, 'counter', -14), (1.3, 'hit', -8)], None),
 ('b14', 'nobody', 43.9, 'normal morning street: no citywide panic', [(1.2, 'hit', -12)], 'city'),
 ('b15', 'instead', 46.1, 'night shift: plates welded over ~200 joints', [(0.4, 'weld', -10), (2.2, 'weld', -8), (3.3, 'weld', -10), (4.6, 'counter', -14)], 'wind'),
 ('b16', 'while', 51.4, 'radar map: Hurricane Ella heads up the coast', [(0.0, 'radar', -10), (0.4, 'riser', -14), (1.6, 'radar', -12)], 'wind'),
 ('b17', 'the@53.5', 53.9, 'the fix held, Ella turns out to sea', [(0.25, 'ding', -10), (1.5, 'whoosh', -12)], None),
 ('b18', 'and@56', 56.3, 'years tick 1978 -> 1995, the story comes out', [(0.6, 'counter', -14), (2.4, 'swish', -10), (2.6, 'pop', -10)], 'hum'),
 ('b19', 'the@60.5', 60.9, 'the math checked out', [(0.3, 'swish', -14), (2.6, 'ding', -14)], None),
 ('b20', "they're", 64.7, 'assumption note turns red -> CHECK YOUR ASSUMPTIONS', [(0.2, 'riser', -14), (1.3, 'hit', -8), (3.0, 'stinger', -14)], 'hum'),
 ('b21', None, 68.0, 'snap back to the storm hook (loops into b01)', [(0, 'thunder', -12)], 'rain'),
]
starts, after = [], 0
for i, (bid, cw, draft, *_r) in enumerate(B):
    if not W or cw is None: s = draft
    else:
        word, _, aft = cw.partition('@'); s = round(w(word, max(after, float(aft or 0))) - 0.1, 2)
    if bid == 'b01': s = 0.0
    if bid == 'b21' and W: s = round(W[-1]['end'] + 0.05, 2)
    starts.append(s); after = s + 0.3
TOTAL = round((W[-1]['end'] + TAIL + 0.3) if W else 68.8, 2)
d = {"title": "The Skyscraper That Could Have Fallen", "duration": TOTAL, "shots": [], "music": [], "sfx": []}
for i, (bid, cw, draft, scene, sfx, amb) in enumerate(B):
    st, en = starts[i], (starts[i + 1] if i + 1 < len(B) else TOTAL)
    sh = {"id": bid, "start": st, "end": round(en, 2), "line": ' '.join(x['word'] for x in W if st - 0.05 <= x['start'] < en - 0.05), "scene": scene, "bars": None,
          "in": {"type": "cut"}, "sfx": [dict(at=a, name=n, gain=g) for a, n, g in sfx], "params": {}, "notes": ""}
    if amb: sh['amb'] = {"name": amb, "gain": {'hum': -30, 'rain': -22, 'city': -26, 'wind': -26}[amb]}
    d['shots'].append(sh)
json.dump(d, open(os.path.join(HERE, 'shots.json'), 'w'), indent=1)
print(len(d['shots']), 'shots, total', TOTAL)
for s in d['shots']: print(f"{s['id']} {s['start']:6.2f}-{s['end']:6.2f} ({s['end']-s['start']:.2f}s) {s['line'][:60]}")
