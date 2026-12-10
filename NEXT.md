# Where we left off (pick up here)

## In progress: MiG-25 Short ("The Stolen MiG-25")
- Script: growkaz-stickman-studio/scripts/shorts-batch2/mig25_elevenlabs.txt (184 words + pauses, ~61-63 s; revised Dec 10). Status: written, **waiting on voiceover**.
- Next step for the user: generate it in ElevenLabs (John, Multilingual v2, stability ~50%, similarity ~75%) and upload **mig25.mp3**.
- Next steps for Claude once mig25.mp3 arrives:
  1. Copy to projects/mig25-short/input/voiceover.mp3, then run `python3 tools/transcribe.py --project projects/mig25-short --model small.en --lang en --script projects/mig25-short/input/script.txt`.
  2. Write story/shots_mig25.py (pattern: projects/tiger-short/story/shots_tiger.py), set TOTAL in story/build.py to voice length + 1.5 s, then run `python3 story/build.py`.
  3. Frame 1: MiG-25 low over the waves at night (sky tpl, sr=dict(model='mig25'), noMoon=True), with "HE STOLE A SECRET SOVIET JET" visible at at=-1.
  4. Check a contact sheet, then render with `tools/render_chunked.sh mig25-short 1 0 <TOTAL>` and send for approval.
  5. After approval: make the cover with `tools/make_thumb.sh mig25-short mig25-thumb thumbs/mig25.js <t>`, add upload text to upload/shorts-batch2.md, and push.
- Already built: project scaffold (projects/mig25-short) and MiG-25 prop (scenes/props/mig25.js, registered in JETS).

## Done and posted / ready
- Shorts batch 1: Gimli, Door, SR-71. Upload kit: upload/shorts-batch1.md.
- Tiger Short ("The Fighter Jet That Shot Itself Down"): posted. 21% swiped away at 1,000 views. Upload kit: upload/shorts-batch2.md.
- Backup option for Tiger: stronger opening line in scripts/shorts-batch2/tiger_hook_elevenlabs.txt (not needed so far).

## Ideas queue (Shorts)
U-2 shoot-down (1960), X-15, Concorde. Long-form idea: Tenerife 1977.

## Notes
- Rendered videos and covers are not in git. Re-render them from the projects if needed.
- Channel rules live in CLAUDE.md (frame-1 hook rule; target under 30% swipe-away).
