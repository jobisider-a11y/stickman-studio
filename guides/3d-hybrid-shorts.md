# 3D-hybrid Shorts: Blender objects + studio overlays (set up Dec 23 2026)

This is the start point for the next YouTube Short made with real 3D. Read CLAUDE.md first (channel rules), then this guide.
The pipeline was proven on a 10 s test: projects/gear-machine-3d.

> **Update, Dec 24 2026:** the approved 3D format is now the **multi-scene story** (Great Molasses Flood: 18 different shots, about 4 s each, blender/molasses.py + molasses_all.sh, projects/molasses-short). The single-object style below was tried (propeller Short) and the user rejected it. About 2.7 s/frame at 24 samples: roughly 1 h 35 min for 2,125 frames.

## Reference styles (analysed Dec 23 2026; the videos are not in the repo)
We make our own original videos in these styles. We never copy a creator's video, script or models.

1. **Single-object 3D on a plain gradient** (a car-parts explainer Short, about 67 s, "what your clutch pedal moves"). **Do this one first.**
   - Each shot is one 3D object (engine, driveshaft and wheel, flywheel, clutch disc, pressure plate, pedals) on a flat blue gradient.
   - Simple motion: spin, an exploded view sliding apart, a cutaway, a camera push-in.
   - Everything else is 2D on top: one big word at a time as captions (white, heavy, on a dark rounded box), a small gauge panel ("WHEELS / ENGINE"), and yellow arrows.
   - It is cheap to make. Plain backgrounds render fast. Most parts are discs, shafts, springs and gears, which can be scripted in bpy.
2. **Build-it-piece-by-piece assembly** (a typewriter explainer, about 3 min; TikTok labels it "AI-generated", and it's unclear what that covers).
   - Parts appear one by one on a clean light-grey studio backdrop, with an orbiting camera, depth of field, and brass, chrome and red-paint materials.
   - Captions are two lines with one key word in a coral accent.
   - It looks more premium but is a big build (hundreds of parts, about 4-5 h of render time for 3 min). Save it for a flagship video.

## How we build it
- **3D shots:** a Python script in growkaz-stickman-studio/blender/ renders a JPEG frame sequence into the project's build/blender/ (gitignored). Use growkaz-stickman-studio/blender/gear_train.py as the template.
  - Run it headless: `/Applications/Blender.app/Contents/MacOS/Blender -b -P blender/<script>.py -- <OUT_DIR> [--frames 1,150] [--scale 50] [--fast]`
  - Settings that work: EEVEE, AgX, motion blur on, and rotation keys starting before frame 1 so frame 1 already has blur. Use LINEAR keys for constant spin.
- **Overlays:** the studio engine draws text, gauges, arrows and captions over the frames. A shot uses frames with
  `"clip": { "dir": "build/blender", "frames": N, "ext": "jpg", "offset": <shot start s> }` in story/shots.json. This is generic shot.clip support in engine/player.js, cover-fitted and preloaded. See projects/gear-machine-3d/scenes/shots/beats.js and scenes/props/tkit.js.
- **Mix:** audio/mix.py as usual (voice, SFX, ambience; no music on Shorts).
- **Models:** bpy-procedural where possible (gears, discs, shafts, springs, pedals, cutaways with EXACT booleans). Detailed parts such as an engine block need a free or licensed CAD model. Check the licence and record it in the project's notes before using one.
- **Background style for this format:** a flat studio gradient (a Blender world colour, or render on transparent and draw the gradient in the studio).

## Speed on this Mac (Apple Silicon, measured Dec 2026)
- Blender 1080x1920 with --fast (16 samples, soft shadows off): about 3 s/frame. A 60 s Short at 30 fps is about 1.5 h. Single objects on plain backgrounds are faster.
- A 2D studio render of a 60 s Short takes about 5 min.
- Start with stills (`--frames`) and a short range, and get the user's OK before rendering the whole clip.

## Topic backlog (paused Dec 20 2026, pick one)
These suit a 2D + 3D mix: 3D for the "how it works" moment (10-20 s), 2D studio for the rest.
- de Havilland Comet (1954): fuselage cutaway, crack growing from a square window corner. Top pick; needs a respectful tone.
- SR-71 leaking fuel on the ground by design: wing-panel gaps closing as the metal heats. Safe bet; it's the channel's best topic.
- Leaning Tower of Pisa saved by removing soil: easiest 3D.
- Apollo 13 oxygen tank, Kansai Airport sinking, London Millennium Bridge.
- A car-parts "what X actually moves" format (the reference style 1). Lead with a twist or a failure, not "how X works" (see CLAUDE.md).

## Open items
- projects/gear-machine-3d is a test only. Its Arthur Ganson facts (200 rpm, 12 pairs at 1:50, over 2 trillion years; "100x the age of the universe" was rounded down from about 150x) must be checked before any real use.
- Client work (any non-YouTube project) lives outside this repo. Do not bring it in here.
