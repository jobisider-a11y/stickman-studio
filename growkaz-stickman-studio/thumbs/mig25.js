// MiG-25 cover (9:16): Foxbat skimming the waves at night under afterburner; "HE STOLE A SECRET SOVIET JET"
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
import { T, camAt } from '../templates.js';
registerShot('thumb', { draw(g, t, info) {
  T.sea(g, t, info, { tpl: 'sea', mood: 'night', wl: 0.66, sr: { model: 'mig25', x: 0.52, y: 0.56, s: 1.05, burner: 1 }, speed: true }, camAt({ z: 1.0 }, t, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.46, ['rgba(1,6,12,.95)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.46);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'HE STOLE A', E.W / 2, 220, o(140, '#ffffff'));
  text(g, 'SECRET', E.W / 2, 380, o(180, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  text(g, 'SOVIET JET', E.W / 2, 550, o(160, '#ff4a3a', { glow: 40, glowColor: 'rgba(255,74,58,.55)' }));
  rr(g, E.W / 2 - 410, 670, 820, 104, 52); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#3de0ff'; g.lineWidth = 5; g.stroke();
  text(g, 'AND FLEW IT TO JAPAN', E.W / 2, 722, { size: 56, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
