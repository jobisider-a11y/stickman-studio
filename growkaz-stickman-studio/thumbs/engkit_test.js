// Test sheet for kits/engkit.js: four panels, everything centred in its panel.
import { E, registerShot, text, rr, seg, FONTS } from '/engine/core.js';
import { ENG, beam, truss, suspension, gears, crack, tower, person } from '/kits/engkit.js';
registerShot('thumb', { draw(g, t) {
  g.fillStyle = '#071422'; g.fillRect(0, 0, E.W, E.H); for (let x = 0; x < E.W; x += 60) seg(g, [[x, 0], [x, E.H]], 1, ENG.grid); for (let y = 0; y < E.H; y += 60) seg(g, [[0, y], [E.W, y]], 1, ENG.grid);
  const cx = E.W / 2, lab = (s, y) => text(g, s, cx, y, { size: 44, color: ENG.gold, font: FONTS.ui, weight: 900 });
  lab('SUSPENSION BRIDGE (TWIST)', 90); suspension(g, cx, 420, 1000, { t, twist: 0.8 }); person(g, cx + 300, 420, 30);
  lab('TRUSS UNDER LOAD', 640); truss(g, cx, 860, 860, 150, { load: 1 });
  lab('BEAM: TENSION / COMPRESSION', 1110); beam(g, cx, 1260, 760, { load: 1, stress: true });
  lab('GEARS · CRACK · TOWER SWAY', 1480); gears(g, cx - 260, 1700, 110, 70, t); crack(g, cx + 60, 1640, 200, 0.8, { ang: 0.5 }); tower(g, cx + 380, 1880, 120, 400, { sway: 1, t: 1, floors: 24 });
} });
