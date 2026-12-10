// Test frame: new front-facing flight deck with the hook text (centered).
import { E, registerShot, text, linGrad, FONTS } from '/engine/core.js';
import { flightdeck } from '../sets/flightdeck.js';
registerShot('thumb', { draw(g, t) {
  flightdeck(g, t, { warn: 1 });
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.3, ['rgba(1,6,12,.9)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.3);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'BOTH PILOTS', E.W / 2, 200, o(118, '#ffffff')); text(g, 'ARE OUT', E.W / 2, 345, o(150, '#ff8a1f', { glow: 36, glowColor: 'rgba(255,138,31,.55)' }));
  text(g, '30,000 FT', E.W / 2, 450, { size: 50, color: '#9af2ff', font: FONTS.ui, weight: 900 });
} });
