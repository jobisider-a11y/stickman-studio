# Channel preferences (read before writing scripts or building videos)

## Short-form (Shorts / TikTok / Reels)
- Length: 60-65 seconds. Never under 60 s. ~175-185 spoken words + a few 0.5-0.6 s pauses.
- Format: 9:16, 1080p, word-by-word captions, SFX + ambience, no music.
- Structure: hook in the first sentence, payoff/twist near the end, end on a strong last line. No "Follow for more" (the user removed it).
- Frame 1 must grab: motion + stakes + a bold on-screen text hook from the very first frame (no static shots, no fade-in from black). Door Short opened on a still door: 75% swiped away, 20 views. SR-71 opened on a missile chase: 24% swiped away, 1,300 views. Target: under 30% swipe-away. Tiger Short (jet firing + "HE SHOT HIMSELF DOWN" fully visible at frame 0, despite a date-first voice line): 21% swiped away, holding at 1,000 views.
- Topics that work: famous aircraft, Cold War / military, records, "wait, what?" twists. Generic explainers (how X works) underperform.
- Engineering (added Dec 2026, channel now mixes aviation + engineering): same rules. Lead with a failure, a near-miss, a record or a twist (a bridge that tore itself apart, a skyscraper secretly fixed at night), then explain the engineering in 1-2 simple visuals. Never open on "how X works". Hook frame shows the dramatic moment (collapse, sway, crack) with the text hook.
- Engineering visuals: growkaz-stickman-studio/kits/engkit.js (import '/kits/engkit.js'): beam (bending + tension/compression colours), truss (stress-coloured members), suspension (bridge, torsional twist), gears (meshing), crack (fatigue crack growth), tower (skyscraper sway), arrow (forces), person (scale figure). Colour code: tension blue, compression red. Test sheet: projects/engkit-test (thumbs/engkit_test.js). Add new pieces to the kit, not to one project, so every video can reuse them.
- The user approves each Short at full resolution (no half-res previews).
- Cockpit: for any cockpit/flight-deck scene use the front-facing flight deck, growkaz-stickman-studio/projects/talkdown-short/scenes/sets/flightdeck.js (copy it into the new project's scenes/sets/). Call flightdeck(g, t, { warn, pax, z }): warn 0..1 amber alarm pulse, pax false hides the passenger. Pilots wear white shirts, epaulettes and headsets. Do not use the old side-view sets/cockpit.js or the yellow-cap PILOT outfit for new videos.
- Centering: all on-screen text (headlines, tags, cards, captions) and the main subject must be horizontally centered on the frame (x = 50%, i.e. E.W / 2). Do not offset content left to dodge the right-side UI; keep it clear of the right-edge buttons by limiting width instead (centered text no wider than about 75% of the frame). Check centering on every test frame before rendering.

- 3D (Dec 2026): Blender renders + studio overlays via shot.clip. Read guides/3d-hybrid-shorts.md before starting a 3D Short; blender/ scripts render frame sequences into the project's build/blender/.

## Long-form
- ~13-15 minutes, 5 chapters, 16:9, 720p, Arctic Glass style, no captions, no music.
- Retention devices: open loop in the cold open paid off at the end, clock/time cards, chapter cliffhangers, viewer question, callbacks to earlier videos.
- Render each approved chapter at full 720p for approval (no previews); use tools/render_chunked.sh (survives workspace restarts).

## Voice / ElevenLabs
- Voice: "John" (Conversational), Multilingual v2, stability ~50%, similarity ~75%. Speaks ~185 words per minute.
- Numbers written out in words. Upload files named by topic (e.g. gimli.mp3) or chapter (e.g. blackboxch1.mp3).
- Budget: ~1 credit per character.

## Workflow
- Save to GitHub (jobisider-a11y/stickman-studio) after every chapter or Short.
- Rendered videos are not in git; tell the user to download them.
- Repo size: after each push, check `git count-objects -vH` (size-pack). If it passes ~700 MB, remind the user they are nearing GitHub's ~1 GB recommended limit and suggest moving voiceover mp3s to Git LFS. Never commit a file over 50 MB.
- Facts: accurate, hedged where uncertain; respectful tone for real accidents.
