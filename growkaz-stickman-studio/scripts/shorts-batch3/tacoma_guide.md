# Tacoma Narrows Short: animation & production guide (1080x1920, 9:16, 3-4 s beats)
Source: user's script + guide (Dec 19 2026). User script: tacoma_user.txt.
Voiceover: tacoma_elevenlabs.txt (upload as tacoma.mp3). 172 spoken words + ~2.9 s of breaks
(about 59 s at John's ~185 wpm, which is under the 60 s floor; see Open questions).

Safe zones: primary visuals and text inside the 15%-75% vertical band; keep clear of the right-edge
Shorts UI by limiting width (centered, no wider than ~75%), not by offsetting (CLAUDE.md centering rule);
keep bottom callouts above the caption strip.
Palette: Blue Telemetry for the myth breakdown, the wind-tunnel cross-section and the modern open-truss fix;
Amber/Alert for the twisting feedback loop and the structural snap.
Final pass: warm film/paper grain overlay over the full timeline (engine has no grain overlay yet: add one,
ideally reusable for Citicorp too).
Kit pieces: kits/engkit.js suspension (torsional twist), truss (open-truss fix), arrow (wind/lift), crack/stress
colours. New pieces needed: deck cross-section (solid plate girder vs open truss, tiltable), wine glass, loop icon.
Add them to the kit, not to the project.

| Beat | Time | Palette | Visual / motion | On-screen text |
|---|---|---|---|---|
| 1 | 0:00-0:04 | Blue + amber pulse | Hook (frame 1): suspension bridge deck twisting mid-motion; bold red/amber X snaps over a textbook diagram. Motion + text fully visible at frame 0. | EVERYONE GETS THIS WRONG |
| 2 | 0:04-0:08 | Blue | Date/wind telemetry card slides in over the bridge profile; steady horizontal airflow arrows | 1940 · 40 MPH WIND |
| 3 | 0:08-0:13 | Blue | Wave travels along the deck, deck splits and falls toward the water line | 4 MONTHS AFTER OPENING |
| 4 | 0:13-0:18 | Blue | Split screen: vibrating wine glass next to a steady sine wave, then fade out | NOT "RESONANCE" |
| 5 | 0:18-0:24 | Shift to amber | Steady horizontal arrow hitting a twisting deck cross-section | AEROELASTIC FLUTTER |
| 6 | 0:24-0:30 | Amber | Cross-section: thin, solid plate-girder deck blocks the airflow | SOLID DECK = WALL |
| 7 | 0:30-0:36 | Amber | Cross-section tilts like an airfoil; lift arrows flare on the leading edge | ACTS LIKE A WING |
| 8 | 0:36-0:42 | Amber | Glowing loop icon spins faster around the twisting deck | TWIST → WIND → TWIST |
| 9 | 0:42-0:48 | Amber | Stress hotspots spike along hangers and cables, sharp snap + vibration pulse | RUNAWAY ENERGY |
| 10 | 0:48-0:55 | Snap to blue | Blueprint: solid plate girder crossed out next to an open truss deck, cyan airflow passing through | OPEN TRUSS FIX |
| 11 | 0:55-1:03 | Blue + amber loop | Wind streams cleanly past the bridge; hard snap back to the beat 1 frame for a seamless replay loop | WRONG SHAPE · STEADY BREEZE |

Facts (checked; hedge where noted):
- Opened July 1, 1940; collapsed November 7, 1940 (just over four months). Wind about 40-42 mph.
- No human deaths. A dog (Tubby) left in a car on the deck was lost.
- Deck: narrow and shallow, stiffened by 8-ft solid plate girders that blocked the wind.
- Failure: torsional aeroelastic flutter (self-excited), not forced resonance; this is the standard modern
  explanation (e.g. Billah & Scanlan, 1991). The "deck acts like a wing" line is a simplification.
- A cable band at mid-span slipped shortly before the twisting began; the final failure was hangers/suspenders
  snapping and the main span dropping.
- Replacement (1950) used a deep open stiffening truss. Many modern long spans instead use streamlined
  (aerodynamic) box decks, so "modern suspension bridges use open trusses" is a simplification.
