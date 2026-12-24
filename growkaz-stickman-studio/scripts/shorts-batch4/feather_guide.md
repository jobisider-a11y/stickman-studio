# Feathering Propeller Short: production guide (first 3D-hybrid Short, 1080x1920, 9:16)
Source: user's script + guide (Dec 23 2026). User script: feather_user.txt. Voiceover: feather_elevenlabs.txt (upload as feather.mp3).
User chose their own wording at about 46 s (Dec 23 2026); only the lock-pin line was corrected. A 60 s version is kept in
feather_60s_option_elevenlabs.txt. Beat times below are estimates until the voiceover exists.
3D: one hero hub for the whole Short, blender/prop_hub.py. Overlays: projects/feather-short.

Framing: hardware and gauges in the 15%-75% vertical band; text centred and no wider than ~75% (CLAUDE.md centering rule,
which also keeps it clear of the right-side buttons); captions clear below.
Colour: blue telemetry = governor balance, airflow, feathered; amber = windmilling drag, oil loss, pin lock.
Render: camera orbits, cutaways and 2D HUD only, no environment swaps; 3-4 s beats; warm film/paper grain on export;
Outer limits watermark last (tools/watermark.sh).

| Time (approx.) | Palette | 3D hero action and camera | On-screen text |
|---|---|---|---|
| 0:00-0:07 | Amber pulse | Low cutaway orbit of a windmilling prop, thick red/amber drag arrows off the hub | DEAD PROP = HUGE DRAG |
| 0:07-0:16 | Blue telemetry | X-ray zoom into the hub: flyweights, speeder spring, oil ports shifting blade angle | GOVERNOR + OIL PITCH |
| 0:16-0:26 | Blue to cyan | Blades twist edge-on to the airstream; drag vector shrinks to a thin ribbon | FEATHER = KNIFE EDGE |
| 0:26-0:33 | Blue + amber split | Dual-state cutaway: oil-pressure hold vs loss-of-oil feathering | OIL HOLDS · LOSS DRIVES |
| 0:33-0:46 | Amber, loop snap | RPM gauge drops past the lock threshold, pulse warning, hard snap back to frame 1 | TOO LATE TO FEATHER |

## Facts (checked online Dec 23 2026; the FAA handbook itself could not be opened)
- Drag: migflug.com cites the FAA Airplane Flying Handbook, ch. 13: a windmilling prop at low blade angles can add as much
  PARASITE drag as the whole airframe. "Can" must stay.
- Oil: on most piston twins oil pressure drives toward low pitch, springs/counterweights toward feather (same source).
- Pins: low RPM lets the pins engage, and the pins block feathering. One cause, not two (NTSB SA-091). The RPM varies by
  propeller: ~800 (migflug), 950 (Piper Seminole training supplement), 1,000 recommended in one accident case (NTSB).
  Do not show one number as universal.
- Time: about 6 s on a Seminole; an old patent gives 8-10 s for conventional systems. "Up to ten seconds" is fair.
- Governor: it twists the blades to hold RPM steady. It sits on the engine, not inside the hub: in the X-ray beat show the
  flyweights and speeder spring as a linked unit behind the hub.
- Blade travel from low pitch to feather is less than a full 90 degrees; animate about 14 to 85.
