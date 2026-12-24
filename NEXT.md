# Where we left off (pick up here)

## In progress
- Great Molasses Flood Short (Dec 24 2026): full 3D, 18 shots, 71.0 s, APPROVED by the user ("this is great"), ready to post; keeps the current voice. Video: growkaz-stickman-studio/projects/molasses-short/out/The_Great_Molasses_Flood_wm.mp4 (not in git). Cover: projects/molasses-thumb/out/thumbnail.png (thumbs/molasses.js). Upload text: upload/shorts-batch4.md. After posting, log the swipe-away rate.
  3D scenes: blender/molasses.py (all shots) + blender/molasses_all.sh (resumable). New voice: replace input/voiceover.mp3, re-transcribe, delete timeline/whisper_raw.json, retime S in story/build.py and the frame counts in molasses_all.sh, then run projects/molasses-short/finish.sh (text, mix, watermark).
- SHELVED, do not post: Feathering Propeller Short (Dec 24 2026, finished, 45.8 s, projects/feather-short). The user disliked staying on one 3D object the whole time and found it too hard to follow without prior knowledge. Keep the files. So the "single object on a plain gradient" style in guides/3d-hybrid-shorts.md is out; use 3D only as a short moment inside a normal Short.
- Dropped topic: de Havilland Comet (script kept in growkaz-stickman-studio/scripts/shorts-batch4/).
- Watermark: APPROVED. Run growkaz-stickman-studio/tools/watermark.sh VIDEO.mp4 last, on every finished video (position and see-through level stay at the defaults).

## Done and posted / ready
- Tacoma Narrows Short ("Everyone Gets This Wrong"): APPROVED Dec 19 2026, ready to post. 58.2 s (user kept the script as is). Video: projects/tacoma-short/build/review_ch1.mp4 (not in git, user downloaded). After posting, log the swipe-away rate in CLAUDE.md.
  Beats: scenes/shots/beats.js + story/build.py (cue words). Helpers: scenes/props/tkit.js (centred layout). Cover: projects/tacoma-thumb/out/thumbnail.png (thumbs/tacoma.js). Upload text: upload/shorts-batch3.md.
  Kit additions (kits/engkit.js): ribbonBridge (3/4 twisting suspension bridge with stress/snap/collapse), deckSection (solid girder vs open truss), flow (streamlines, block + vortices / pass), wineGlass, loopIcon, textbook.
  Engine: config.film (warm grain + flicker) in engine/player.js. Note: the Citicorp session added config.grade (grain/paper) at the same time; two grain options now exist, could merge later.
- Citicorp Short ("The Skyscraper That Could Have Fallen"): approved Dec 19 2026, ready to post. 68.8 s (voiceover 68.3 s). Video: projects/citicorp-short/build/review_ch1.mp4 (not in git, user downloads). Cover: projects/citicorp-thumb/out/thumbnail.png (thumbs/citicorp.js). Upload text: upload/shorts-batch3.md. After posting, log the swipe-away rate in CLAUDE.md.
  Beats: scenes/shots/beats.js + story/build.py (cue words). Props: scenes/props/citikit.js. Engine: config.grade overrides (grain, paper, tint, vignette), captionStyle.gap; SFX weld, creak, radar, stamp.
- MiG-25 Short ("The Stolen MiG-25"): approved Dec 10, ready to post. Title chosen: "He Stole the Soviets' \"Super-Fighter\"… It Wasn't What Anyone Expected ✈️ #shorts". After posting, log the swipe-away rate in CLAUDE.md. 64.8 s. Upload kit: upload/shorts-batch2.md. Cover: projects/mig25-thumb/out/thumbnail.png (re-render with `tools/make_thumb.sh mig25-short mig25-thumb thumbs/mig25.js 2`). Template additions (mig25-short only): `sea` tpl takes `sr` (jet skimming waves), `runway` tpl takes `jet='mig25'`; cast BELENKO.
- Shorts batch 1: Gimli, Door, SR-71. Upload kit: upload/shorts-batch1.md.
- Tiger Short ("The Fighter Jet That Shot Itself Down"): posted. 21% swiped away at 1,000 views. Upload kit: upload/shorts-batch2.md.
- Backup option for Tiger: stronger opening line in scripts/shorts-batch2/tiger_hook_elevenlabs.txt (not needed so far).

## Ideas queue (Shorts)
Aviation: U-2 shoot-down (1960), X-15, Concorde. Long-form idea: Tenerife 1977.
Engineering (Dec 2026, channel now mixes in engineering):
- Citicorp Center (1977-78): a question about wind on its corners led the engineer to find the tower could fail in a big storm; welders secretly reinforced it at night.
- Tacoma Narrows Bridge (1940): "Galloping Gertie" twisted itself apart in moderate wind (no human deaths).
- Mars Climate Orbiter (1999): a unit mix-up (pound-force vs newtons) lost a ~$125M spacecraft.
- de Havilland Comet (1954): the first jetliner, and metal fatigue at its window and hatch corners (aviation + engineering crossover; respectful tone).
- London Millennium Bridge (2000): opened, wobbled under walking crowds, closed in two days.
- Leaning Tower of Pisa: saved by removing soil from under the high side.
- Kansai Airport: an airport built on an artificial island that keeps sinking.
(Check facts and hedge before scripting.)

## Notes
- Rendered videos and covers are not in git. Re-render them from the projects if needed.
- Channel rules live in CLAUDE.md (frame-1 hook rule; target under 30% swipe-away).

## Talk-Down Short: DONE (approved, Dec 10 2026)
- Approved v2 (1080p, 9:16, 30 fps, 68.6 s; user chose to keep 68 s, no speed-up). Video: growkaz-stickman-studio/projects/talkdown-short/build/review_ch1.mp4 (not in git, user downloaded).
- Cover: projects/talkdown-thumb/out/thumbnail.png (thumbs/talkdown.js). Upload text: upload/shorts-batch2.md.
- Beats are word-synced: scenes/shots/beats.js + story/build.py (cue words; re-run after re-transcribing).
- Engine changes: captionStyle.smart (sentence-aware caption groups, narrower lines) in engine/ui2d.js; tools/render_chunked.sh now uses the project's fps.
- New default cockpit: projects/talkdown-short/scenes/sets/flightdeck.js (see CLAUDE.md). Test frame: projects/flightdeck-test.
- User rules added: center everything; never delete anything from the repo.
- An earlier commit (bd4d87f) has the v1 Talk-Down video in history; user said don't delete anything, so it stays.
