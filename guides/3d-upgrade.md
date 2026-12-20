# 3D upgrade plan (from reference videos, Dec 20 2026)

## What the references do
**"How machines work?" (espresso capsule, 72K likes)**
- Real 3D cutaway (section view) of the object, simple metal/gold materials, dark studio background, slow macro camera moves.
- 5-step chapter progress bar pinned at the top (THE BLADES · THE PRESSURE · ...), lights up as the video advances.
- Callout pills pointing at parts (yellow / blue / red), a pressure gauge dial, a depth-scale card (-620 FT = same pressure).
- Big bold ALL-CAPS 2-3 word captions with one yellow word, lower third.
- Constant engagement prompts: "SEND THIS TO A COFFEE ADDICT", "DID YOU KNOW? COMMENT", "TEAM PODS vs TEAM BEANS", "SAVE IT FOR YOUR NEXT COFFEE".
- Hook is a question about something everyone has seen ("why only one side pierced?").

**Trial & Eureka (concrete pump, 16K likes in 17 h)**
- Stylised 3D, warm pastel palette (orange / teal / gold), soft lighting, construction-site set.
- One hero object (a single red stone) followed through the whole machine = the story.
- Top-down mechanism view: pistons and S-tube animate in a loop; camera glides continuously, no hard cuts.
- Calm centered captions, white mixed case, 2-4 words, mid-frame.

## Toolchain (all free unless noted)
| Need | Tool |
|---|---|
| 3D modelling, materials, animation, rendering | Blender (latest LTS), EEVEE renderer for speed |
| Free HDRIs, textures, some models | Poly Haven (+ its Blender add-on) |
| Ready-made models | BlenderKit add-on (free tier), Sketchfab (check licence), Fab/Megascans |
| Edit, captions, overlays | Our studio (captions, labels, progress bar, SFX, timing) or DaVinci Resolve / CapCut desktop |
| Voice | ElevenLabs (unchanged) |

## Pipeline (hybrid)
1. Script + ElevenLabs as now; transcribe for word timings.
2. Blender: build/animate the 3D shots, render each shot as PNG sequence or MP4 (1080x1920, 30 fps, EEVEE).
3. Studio: new `clip` template plays the Blender renders as backgrounds; studio adds captions, callouts, progress bar, gauges, SFX, all synced to words.json.
4. Claude can write Blender Python (bpy) scripts: procedural parts (gears, pistons, pipes, beams, cutaways via Boolean), camera moves, keyframes timed to the voiceover.

## Hardware notes
- EEVEE at 1080x1920: roughly 1-5 s per frame on Apple silicon -> ~30 min to 2.5 h per 60 s Short. Cycles is much slower.
- Long renders favour a Mac with fans (MacBook Pro) and 16 GB+ RAM.
- .blend files and renders stay OUT of git (repo size rule); keep them in a synced folder or external drive.

## Notes from the "Claude + Blender documentary" tutorial (Fern / Atrium style)
- Stack: Claude (as 3D artist, writing Blender Python) + Blender (engine) + ElevenLabs. Claude works in a local folder on the user's computer so it can run Blender and save renders.
- Six visual types mixed per segment: cinematic 3D, animated maps, documents / typed paper, evidence boards / network charts, archival photos + footage, title + date cards. Not every line needs 3D.
- Step 1: a "visual director" pass: split the script into segments and assign the best visual type to each (our beat guides already do this; extend them with a visual-type column).
- Use ready-made models instead of modelling: Poly Haven (free), CGTrader / Sketchfab (check licence), AI model generators (Tripo, paid) from AI reference images when nothing fits.
- Split the voiceover into parts (one mp3 per part/chapter) so syncing and fixes are easier (we already do this for long-form).
- Build one part first, review camera speed/lighting/sync, give notes (e.g. "slower, smoother camera"), then do the rest in the same style.
- Archival footage needs usage rights.

## How this maps to us
- Our studio already covers maps, cards, title/date cards, captions, SFX, word sync. Missing: document/typewriter, evidence-board/network, and archival-media templates, plus a `clip` template for Blender renders.
- To let Claude drive Blender: either (a) attach the user's Mac folder to a cloud session (Remote Control) and run `Blender -b -P script.py` there, or (b) run Claude Code on the Mac directly. The cloud container has no GPU and only 4 cores, so it is fine for test frames, too slow for full 3D renders.
