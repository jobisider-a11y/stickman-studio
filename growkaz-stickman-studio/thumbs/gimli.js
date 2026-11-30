// Gimli Glider cover (9:16): 767 sparks to a stop in front of the drag-race crowd; "OUT OF FUEL / AT 41,000 FT"
import { E, registerShot, text, rr, glow, veil, linGrad, FONTS } from '/engine/core.js';
import { T, camAt } from '../templates.js';
registerShot('thumb', { draw(g, t, info) {
  const p = { tpl: 'runway', mood: 'golden', crowd: true, crowdX: 60, land: 0.3, collapse: 0.6, stop: 2.6, reverse: 0.6, v: 1600, x: 0.42 };
  T.runway(g, t, info, p, camAt({ z: 1.3, y: -60 }, t, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.5, ['rgba(10,6,2,.9)', 'rgba(10,6,2,0)']); g.fillRect(0, 0, E.W, E.H * 0.5);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(15,8,2,.95)', ...extra });
  text(g, 'THEIR JET RAN', E.W / 2, 250, o(96, '#fff6e0'));
  text(g, 'OUT OF FUEL', E.W / 2, 400, o(150, '#ff5a2a', { glow: 40, glowColor: 'rgba(255,90,42,.6)' }));
  text(g, 'AT 41,000 FT', E.W / 2, 560, o(130, '#ffc93a'));
  rr(g, E.W / 2 - 400, 660, 800, 104, 52); g.fillStyle = 'rgba(20,12,4,.9)'; g.fill(); g.strokeStyle = '#ffc93a'; g.lineWidth = 5; g.stroke();
  text(g, 'ALL BECAUSE OF A MATH MISTAKE', E.W / 2, 712, { size: 44, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
