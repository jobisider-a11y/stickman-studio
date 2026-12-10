# Where we left off (pick up here)

## In progress: MiG-25 Short ("The Stolen MiG-25")
- Voiceover in (projects/mig25-short/input/voiceover.mp3, 63.2 s), transcribed, 18 shots built (story/shots_mig25.py, TOTAL 64.8).
- Status: full 1080p render done/in progress via `tools/render_chunked.sh mig25-short 1 0 64.8` -> build/review_ch1.mp4, **waiting on user approval**.
- After approval: cover with `tools/make_thumb.sh mig25-short mig25-thumb thumbs/mig25.js <t>`, upload text in upload/shorts-batch2.md, push.
- Template additions (mig25-short only): `sea` tpl takes `sr` (jet skimming the waves + spray); `runway` tpl takes `jet='mig25'`. Cast: BELENKO.

## Done and posted / ready
- Shorts batch 1: Gimli, Door, SR-71. Upload kit: upload/shorts-batch1.md.
- Tiger Short ("The Fighter Jet That Shot Itself Down"): posted. 21% swiped away at 1,000 views. Upload kit: upload/shorts-batch2.md.
- Backup option for Tiger: stronger opening line in scripts/shorts-batch2/tiger_hook_elevenlabs.txt (not needed so far).

## Ideas queue (Shorts)
U-2 shoot-down (1960), X-15, Concorde. Long-form idea: Tenerife 1977.

## Notes
- Rendered videos and covers are not in git. Re-render them from the projects if needed.
- Channel rules live in CLAUDE.md (frame-1 hook rule; target under 30% swipe-away).
