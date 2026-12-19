// Citicorp cover (9:16): the tower swaying in a night storm, x-ray braces glowing red; "THIS SKYSCRAPER COULD FALL / NEW YORK · 1978"
import { E, registerShot, text, rr, linGrad, veil, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { nightSky, skylineNY, citicorp, windStreaks } from '../props/citikit.js';
registerShot('thumb', { draw(g, t) {
  const by = E.H * 0.84; nightSky(g, 1, { amber: 0.45 }); FX.lightning(g, { seed: 11, x1: E.W * 0.16, y1: 0, x2: E.W * 0.26, y2: E.H * 0.6, a: 0.9, w: 6 });
  skylineNY(g, by, { seed: 21, color: '#08111b', lit: 0.2 });
  citicorp(g, E.W / 2, by, 0.88, { t: 0.9, sway: 1, swayRate: 1.8, lit: 0.4, xray: 0.75, stress: 1, hotAll: true, rim: '#ffb070' });
  FX.rain(g, 0.4, { count: 420, angle: 0.32, len: 60, color: '#c8dcff', a: 0.38, w: 1.6 }); windStreaks(g, 0.4, { count: 30, a: 0.3, y0: E.H * 0.35, y1: E.H * 0.75 });
  veil(g, '#ff7a1a', 0.1); g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.42, ['rgba(1,4,10,.96)', 'rgba(1,4,10,0)']); g.fillRect(0, 0, E.W, E.H * 0.42);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'THIS SKYSCRAPER', E.W / 2, 230, o(112, '#ffffff'));
  text(g, 'COULD FALL', E.W / 2, 380, o(164, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  rr(g, E.W / 2 - 330, 490, 660, 110, 55); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#3de0ff'; g.lineWidth = 5; g.stroke();
  text(g, 'NEW YORK · 1978', E.W / 2, 547, { size: 56, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
