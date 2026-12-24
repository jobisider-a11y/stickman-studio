# build.py: captions (timeline/words.json) + story/shots.json for the Great Molasses Flood Short, timed to the voiceover.
# Usage (from growkaz-stickman-studio): python3 projects/molasses-short/story/build.py   (after a new voice: re-transcribe, delete timeline/whisper_raw.json, update S and blender/molasses_all.sh)
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..'); sys.path.insert(0, os.path.join(R, '..', '..', 'tools'))
from transcribe import align_script
from common import sentences_from_words, write_timeline
WF = os.path.join(R, 'timeline', 'words.json'); RAW = os.path.join(R, 'timeline', 'whisper_raw.json')
if not os.path.exists(RAW): json.dump(json.load(open(WF)), open(RAW, 'w'), indent=1)
raw = [dict(w, word={'21': 'Twenty-one', '2': 'two', '25': 'twenty-five', '35': 'thirty-five', '50': 'fifty'}.get(w['word'], w['word'])) for w in json.load(open(RAW))['words']]   # Whisper writes digits
words = align_script(open(os.path.join(R, 'input', 'script.txt')).read().replace('problem...', 'problem,'), raw)
write_timeline(os.path.join(R, 'timeline'), words, sentences_from_words(words), 'whisper + script')
END = 71.0
S = [  # blender dir, start, scene, sfx [(at, name, gain)], ambience
 ('burst', 0.0, 'HOOK: tank bursting: A TSUNAMI OF SYRUP', [(0, 'impact', -5), (0.05, 'creak', -10), (1.6, 'whoosh', -13)], 'wind'),
 ('run', 4.55, 'wave races down the street: 35 MPH', [(0, 'whoosh', -9), (2.4, 'slowmo', -12), (3.5, 'hit', -10)], 'wind'),
 ('cut', 8.85, 'cutaway tank fills: 2 MILLION GALLONS', [(0.1, 'swish', -12), (0.8, 'counter', -18)], 'hum'),
 ('groan', 15.45, 'tank shudders: IT GROANED', [(0.9, 'creak', -6), (2.3, 'creak', -9)], 'wind'),
 ('kids', 18.9, 'kids collect drips', [(0.1, 'swish', -13), (1.5, 'pop', -14), (2.5, 'pop', -14)], 'city'),
 ('paint', 22.65, 'PAINTED OVER THE LEAKS', [(0.3, 'swish', -10), (1.7, 'swish', -10), (3.2, 'swish', -10)], 'roomtone'),
 ('warm', 27.75, 'thermometer 2F to 40F', [(0.1, 'swish', -13), (0.9, 'riser', -14)], 'city'),
 ('rivets', 31.1, 'seam splits: RIVETS SNAPPED', [(0.0, 'creak', -7), (1.65, 'gunfire', -6), (2.6, 'gunfire', -9)], 'hum'),
 ('wall', 35.2, '25 FT WALL', [(0, 'impact', -7), (1.4, 'whoosh', -11)], 'wind'),
 ('shove', 39.05, 'house shoved off its foundation', [(0.0, 'hit', -7), (0.2, 'creak', -8)], 'wind'),
 ('street', 41.05, 'elevated railway: TWISTED STEEL', [(0, 'impact', -8), (0.4, 'creak', -7)], 'wind'),
 ('after', 44.0, 'cold falls: temperature drops, THICKER', [(0.2, 'freeze', -12)], 'wind'),
 ('trapped', 49.0, 'people and a horse: WAIST-DEEP', [(0.1, 'swish', -14), (1.2, 'heartbeat', -13)], 'wind'),
 ('candles', 52.2, '21 candles: 21 PEOPLE DIED', [(0.1, 'ding', -18)], 'roomtone'),
 ('summer', 54.2, 'decades later the smell remains', [(0.1, 'shimmer', -19)], 'city'),
 ('plates', 59.8, 'HALF AS THICK AS IT SHOULD BE', [(0.1, 'swish', -13), (2.6, 'stamp', -8), (4.5, 'stamp', -8)], 'hum'),
 ('crest', 65.5, 'slow crest', [(0, 'slowmo', -10)], 'wind'),
 ('loop', 68.4, 'THIN STEEL / IGNORED WARNINGS', [(0.1, 'creak', -8), (1.0, 'riser', -12)], 'wind'),
 ('burst', 70.7, 'hard snap back to the hook frame', [(0, 'hit', -9)], 'wind')]
shots = []
for k, (d, st, scene, sfx, amb) in enumerate(S):
    en = S[k + 1][1] if k + 1 < len(S) else END; sid = 'm%02d' % (k + 1)
    shots.append({'id': sid, 'start': st, 'end': en, 'scene': scene, 'line': ' '.join(w['word'] for w in words if st - 0.05 <= w['start'] < en - 0.05), 'clip': {'dir': f'build/blender/{d}', 'frames': round((en - st) * 30), 'ext': 'jpg'},
        'in': {'type': 'cut'}, 'sfx': [dict(at=a, name=n, gain=g) for a, n, g in sfx], 'amb': {'name': amb, 'gain': -26}, 'params': {}})
json.dump({'title': 'The Great Molasses Flood', 'duration': END, 'shots': shots, 'music': [], 'sfx': []}, open(os.path.join(H, 'shots.json'), 'w'), indent=1)
for s in shots: print(s['id'], s['start'], s['clip']['dir'][14:], s['clip']['frames'], '|', s['line'][:80])
