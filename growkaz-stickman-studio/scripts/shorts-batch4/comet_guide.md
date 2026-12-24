# Comet Short: script notes & shot plan (first 3D-hybrid Short, 1080x1920, 9:16, 30 fps)
Draft, Dec 23 2026. Voiceover: comet_elevenlabs.txt (upload as comet.mp3).
Style: reference style 1 in guides/3d-hybrid-shorts.md. One 3D object per shot on a flat blue gradient; all text,
gauges, arrows and captions are 2D studio overlays.

Rules: centre everything, text no wider than ~75%, primary action in the 15%-75% vertical band, captions clear below.
Tension blue, compression red; amber = danger. No music.
Tone: real accidents. Never show an aircraft breaking up, wreckage or people. The only thing that tears on screen is
the test cabin in the water tank.

## 3D models (all scriptable in bpy, three in total)
- A. Fuselage section: a short, open-ended tube with frames, a window row and rivets. "Breathes" via a scale key (exaggerated).
- B. Skin panel close-up: one rounded-square opening, rivet holes, a crack that grows from near the corner.
- C. Water tank: glass-sided box around model A, translucent water.

## Beats (times are estimates; re-sync to the voiceover)
| # | Time | Voice cue | 3D object / motion | 2D overlay |
|---|---|---|---|---|
| 1 | 0:00-0:08 | "The world's first jet airliner..." | B: crack already racing from the corner at frame 1, camera pushing in | THE TEST HID THE FLAW (full at frame 0) |
| 2 | 0:08-0:13 | "In nineteen fifty-two..." | A: slow spin | 1952 · DE HAVILLAND COMET, small side silhouette |
| 3 | 0:13-0:20 | "Up there, the cabin..." | A: skin swells and relaxes | Pressure gauge, outward blue arrows |
| 4 | 0:20-0:27 | "The next year, a test cabin..." | A: fast pulses, then still | 1953, counter to ~18,000, then PLANNED LIFE: 10,000 |
| 5 | 0:27-0:33 | "Then, in nineteen fifty-four..." | A: lights dim, motion stops | 1954 · TWO COMETS LOST (plain, no effects) |
| 6 | 0:33-0:37 | "Investigators pumped up..." | C: water rises around the cabin, pulses | WATER TANK TEST, cycle counter (starts at 1,230 real flights) |
| 7 | 0:37-0:44 | "After about three thousand..." | C, cut to B: crack grows from near the corner | ~3,000 FLIGHTS, amber stress glow at the corner |
| 8 | 0:44-0:51 | "So why did..." | A: cabin from beat 4 returns, swells further than before | Gauge needle sweeps to 2x, DOUBLE PRESSURE |
| 9 | 0:51-0:58 | "That stretched the metal..." | B: corner glows, then settles to blue; crack stops short | HARDER TO CRACK |
| 10 | 0:58-1:04 | "The test hadn't proved..." | Two of A side by side, one blue, one amber; snap to beat 1 to loop | ONE CABIN ≠ EVERY CABIN |

## Facts: checked online Dec 23 2026
Main source: the Court of Inquiry (Cohen) report, text at https://www.oocities.org/capecanaveral/lab/8803/fcogalyp.htm
(paragraph numbers below). "P" = normal working pressure, 8.25 psi.
- Passenger service began May 2 1952 (BOAC), first jet airliner in service.
- 1954 losses: G-ALYP near Elba, January 10 (35 killed); G-ALYY near Naples, April 8 (21 killed). No survivors.
  G-ALYV was lost in a storm near Calcutta on May 2 1953 (43 killed), so keep "in nineteen fifty-four, two".
  The exact origin of the G-ALYY breakup was never found (aerossurance.com).
- Test cabin (a 26 ft front section): about 30 loadings between P and 2P plus 2,000 at just over P came first (para 19),
  then about 16,000 at P. Total about 18,000 by September 1953, ended by a fatigue crack at a window corner (paras 23-24).
  It did crack in the end: never say it "held" or "survived".
- Planned life about 10,000 cycles (aerossurance.com, globalsecurity.org).
- Water tank aircraft G-ALYU: 1,230 real + 1,830 simulated flights = 3,060 (para 64). Figure captions and other sources say
  3,057, so "about three thousand". It tore from the corner of a forward cabin window (the escape hatch window).
  The cabin was in the tank; one source says the wings stuck out of the sides.
- G-ALYP's failure is traced to a roof antenna (ADF) opening, not a passenger window.
- Early double-pressure test made the test cabin last longer: suggested by Sir Arnold Hall (dh-aircraft.co.uk) and stated in
  the FAA Lessons Learned text quoted by aerossurance.com. "Harder to crack" is a simplification of fatigue resistance.
- Passenger Comets were proof tested to about 1.33P (11 psi), not 2P. One source (Engineers Ireland) says 2P for every
  aircraft; the inquiry report and the FAA text disagree with it.
- Do not call the openings "square windows": the corners were rounded, but tight.
