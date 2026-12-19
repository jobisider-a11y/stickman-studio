// Tacoma Narrows cover (9:16): the deck twisting mid-flutter, amber glow; "EVERYONE GETS THIS WRONG / 1940 · TACOMA NARROWS"
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
import { ribbonBridge, flow } from '/kits/engkit.js';
import { bg } from '../props/tkit.js';
registerShot('thumb', { draw(g, t) {
  bg(g, t, 0.55); flow(g, { t, n: 5, x0: -20, x1: E.W + 20, y0: E.H * 0.42, y1: E.H * 0.52, color: '#9af2ff', a: 0.5 });
  ribbonBridge(g, E.W / 2, E.H * 0.68, E.W * 0.56, { t: 0.55, twist: 1, freq: 2.8, b: 115, th: 400, waterY: E.H * 0.8, side: E.W * 0.12 });
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.42, ['rgba(1,6,12,.96)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.42);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'EVERYONE GETS', E.W / 2, 240, o(118, '#ffffff'));
  text(g, 'THIS WRONG', E.W / 2, 400, o(160, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  rr(g, E.W / 2 - 420, 520, 840, 110, 55); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#3de0ff'; g.lineWidth = 5; g.stroke();
  text(g, '1940 · TACOMA NARROWS', E.W / 2, 577, { size: 54, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
