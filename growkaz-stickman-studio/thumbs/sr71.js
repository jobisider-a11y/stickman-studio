// SR-71 cover (9:16): Blackbird on full afterburner, a missile falling behind; "IT OUTRAN MISSILES"
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
import { T, camAt } from '../templates.js';
registerShot('thumb', { draw(g, t, info) {
  T.sky(g, t, info, { tpl: 'sky', mood: 'night', deckY: 1.1, sr: { x: 0.56, y: 0.55, s: 0.85, burner: 1 }, missile: 0.2, speedup: 3.6, burner: 0, speed: true, dots: 60, dotSpeed: 2000 }, camAt({ z: 1.0 }, t, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.46, ['rgba(1,6,12,.95)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.46);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'THIS PLANE', E.W / 2, 230, o(110, '#ffffff'));
  text(g, 'OUTRAN', E.W / 2, 390, o(190, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  text(g, 'MISSILES', E.W / 2, 560, o(170, '#3de0ff', { glow: 30, glowColor: 'rgba(61,224,255,.45)' }));
  rr(g, E.W / 2 - 400, 670, 800, 104, 52); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#ff8a1f'; g.lineWidth = 5; g.stroke();
  text(g, 'BUILT WITH SOVIET METAL', E.W / 2, 722, { size: 52, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
