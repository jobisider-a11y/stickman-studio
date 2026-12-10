# Where we left off (pick up here)

## In progress
- Nothing. Pick the next Short from the ideas queue.

## Done and posted / ready
- MiG-25 Short ("The Stolen MiG-25"): approved Dec 10, ready to post. Title chosen: "He Stole the Soviets' \"Super-Fighter\"… It Wasn't What Anyone Expected ✈️ #shorts". After posting, log the swipe-away rate in CLAUDE.md. 64.8 s. Upload kit: upload/shorts-batch2.md. Cover: projects/mig25-thumb/out/thumbnail.png (re-render with `tools/make_thumb.sh mig25-short mig25-thumb thumbs/mig25.js 2`). Template additions (mig25-short only): `sea` tpl takes `sr` (jet skimming waves), `runway` tpl takes `jet='mig25'`; cast BELENKO.
- Shorts batch 1: Gimli, Door, SR-71. Upload kit: upload/shorts-batch1.md.
- Tiger Short ("The Fighter Jet That Shot Itself Down"): posted. 21% swiped away at 1,000 views. Upload kit: upload/shorts-batch2.md.
- Backup option for Tiger: stronger opening line in scripts/shorts-batch2/tiger_hook_elevenlabs.txt (not needed so far).

## Ideas queue (Shorts)
U-2 shoot-down (1960), X-15, Concorde. Long-form idea: Tenerife 1977.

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
