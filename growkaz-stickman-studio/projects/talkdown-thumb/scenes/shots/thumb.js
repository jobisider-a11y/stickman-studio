// Talk-Down cover (9:16): pilots out, passenger on the radio, amber alarm glow; "BOTH PILOTS ARE OUT / COULD YOU LAND IT?"
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
import { cockpitScene } from './beats.js';
registerShot('thumb', { draw(g, t) {
  cockpitScene(g, t);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.42, ['rgba(1,6,12,.96)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.42);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'BOTH PILOTS', E.W / 2, 230, o(140, '#ffffff'));
  text(g, 'ARE OUT', E.W / 2, 400, o(190, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  rr(g, E.W / 2 - 400, 520, 800, 110, 55); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#3de0ff'; g.lineWidth = 5; g.stroke();
  text(g, 'COULD YOU LAND IT?', E.W / 2, 577, { size: 64, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
