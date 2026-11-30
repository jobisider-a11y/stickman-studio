// Door cover (9:16): passenger yanking the plug-door handle; "YOU CAN'T OPEN THIS DOOR / MID-FLIGHT"
import { E, registerShot, text, rr, linGrad, FONTS } from '/engine/core.js';
import { T, camAt } from '../templates.js';
registerShot('thumb', { draw(g, t, info) {
  T.insert(g, t, info, { tpl: 'insert', obj: 'door', bg: 'cabin', pull: 'EXTRA', jiggle: 0.1 }, camAt({ z: 1.12, y: 120 }, t, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.5, ['rgba(2,8,14,.97)', 'rgba(2,8,14,0)']); g.fillRect(0, 0, E.W, E.H * 0.5);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,6,12,.95)', ...extra });
  text(g, "WHY YOU CAN'T", E.W / 2, 230, o(110, '#ffffff'));
  text(g, 'OPEN THIS DOOR', E.W / 2, 380, o(128, '#ff8a1f', { glow: 36, glowColor: 'rgba(255,138,31,.55)' }));
  text(g, 'MID-FLIGHT', E.W / 2, 530, o(150, '#3de0ff', { glow: 30, glowColor: 'rgba(61,224,255,.45)' }));
  rr(g, E.W / 2 - 390, 640, 780, 104, 52); g.fillStyle = 'rgba(4,16,26,.92)'; g.fill(); g.strokeStyle = '#ff8a1f'; g.lineWidth = 5; g.stroke();
  text(g, 'SEVERAL TONS OF AIR SAY NO', E.W / 2, 692, { size: 48, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
