# build.py: captions (timeline/words.json) + story/shots.json for the Feathering Propeller Short, timed to the voiceover.
# Usage (from growkaz-stickman-studio): python3 projects/feather-short/story/build.py
# input/script.txt holds the words as RECORDED. Whisper skipped "the drag. On" (25.4-26.6 s), so those times are patched in here.
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..'); sys.path.insert(0, os.path.join(R, '..', '..', 'tools'))
from transcribe import align_script
from common import sentences_from_words, write_timeline
WF = os.path.join(R, 'timeline', 'words.json'); RAW = os.path.join(R, 'timeline', 'whisper_raw.json')
if not os.path.exists(RAW): json.dump(json.load(open(WF)), open(RAW, 'w'), indent=1)
raw = json.load(open(RAW))['words']; i = next(k for k, w in enumerate(raw) if w['word'].lower().startswith('cutting'))
raw = raw[:i + 1] + [dict(word='the', start=25.44, end=25.58), dict(word='drag.', start=25.6, end=25.98), dict(word='On', start=26.5, end=26.58), dict(word='many', start=26.58, end=26.8)] + raw[i + 3:]
script = open(os.path.join(R, 'input', 'script.txt')).read()
words = align_script(re.sub('—', ', ', script).replace(' ,', ','), raw)
write_timeline(os.path.join(R, 'timeline'), words, sentences_from_words(words), 'whisper + script, patched')
END = 45.76
S = [  # id, start, scene, blender dir, sfx [(at, name, gain)], ambience
 ('f01', 0.0, 'HOOK: windmilling cutaway prop, drag arrows: DEAD PROP = HUGE DRAG', 'hook', [(0, 'glitch', -12), (0.05, 'hit', -8), (3.9, 'whoosh', -14)], 'wind'),
 ('f02', 7.2, 'governor X-ray: GOVERNOR + OIL PITCH', 'gov', [(0.1, 'swish', -12), (6.1, 'pop', -10), (6.8, 'pop', -10), (7.4, 'pop', -10)], 'hum'),
 ('f03', 17.72, 'blades turn edge-on: FEATHER = KNIFE EDGE', 'feather', [(0.1, 'swish', -12), (2.2, 'whoosh', -12), (7.6, 'ding', -14)], 'wind'),
 ('f04', 26.4, 'split: OIL HOLDS / LOSS DRIVES', 'oil', [(0.1, 'swish', -12), (4.3, 'hit', -9), (4.5, 'whoosh', -13)], 'hum'),
 ('f05', 33.14, 'RPM falls, pins lock: TOO LATE TO FEATHER', 'late', [(1.0, 'riser', -14), (3.99, 'impact', -7), (4.4, 'buzz', -16), (7.9, 'heartbeat', -14)], 'wind'),
 ('f06', 45.36, 'hard snap back to the hook frame', 'hook', [(0, 'glitch', -12)], 'wind')]
shots = []
for k, (sid, st, scene, d, sfx, amb) in enumerate(S):
    en = S[k + 1][1] if k + 1 < len(S) else END
    shots.append({'id': sid, 'start': st, 'end': en, 'scene': scene, 'line': ' '.join(w['word'] for w in words if st - 0.05 <= w['start'] < en - 0.05), 'clip': {'dir': f'build/blender/{d}', 'frames': round((en - st) * 30), 'ext': 'jpg'},
        'in': {'type': 'cut'}, 'sfx': [dict(at=a, name=n, gain=g) for a, n, g in sfx], 'amb': {'name': amb, 'gain': -26}, 'params': {}})
json.dump({'title': 'Feathering Propeller', 'duration': END, 'shots': shots, 'music': [], 'sfx': []}, open(os.path.join(H, 'shots.json'), 'w'), indent=1)
cp = os.path.join(R, 'config.json'); c = json.load(open(cp)); c['duration'] = END; c['fadeOut'] = 0; json.dump(c, open(cp, 'w'), indent=1)
for s in shots: print(s['id'], s['start'], s['end'], s['clip']['frames'], '|', s['line'][:70])
