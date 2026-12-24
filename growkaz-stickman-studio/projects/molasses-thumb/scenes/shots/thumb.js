// Great Molasses Flood cover (9:16): the wave tossing a wagon (projects/molasses-short/input/cover/0001.jpg, blender/molasses.py --shot run, frame 100, 96 samples)
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
const img = new Image(); img.src = '/projects/molasses-short/input/cover/0001.jpg'; await img.decode();
registerShot('thumb', { draw(g) {
  const k = 1.16, w = E.W * k, h = E.H * k; g.drawImage(img, (E.W - w) / 2 - 20, E.H * 0.56 - h * 0.5, w, h);   // wave a little larger and lower, room for the headline
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.44, ['rgba(1,6,12,.92)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.44);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'A TSUNAMI', E.W / 2, 240, o(150, '#ffffff'));
  text(g, 'OF SYRUP', E.W / 2, 415, o(182, '#ffb02e', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  rr(g, E.W / 2 - 330, 540, 660, 110, 55); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#ffb02e'; g.lineWidth = 5; g.stroke();
  text(g, 'BOSTON · 1919', E.W / 2, 597, { size: 60, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
