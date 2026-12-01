// Tiger cover (9:16): F11F flying into its own tracer shells, impact flash; "HE SHOT HIMSELF DOWN"
import { E, registerShot, text, rr, linGrad, seg, glow, alpha, FONTS } from '/engine/core.js';
import { T, camAt } from '../templates.js';
registerShot('thumb', { draw(g, t, info) {
  T.sky(g, t, info, { tpl: 'sky', mood: 'night', noMoon: true, deckY: 1.1, sr: { model: 'tiger', x: 0.34, y: 0.56, s: 0.9, pitch: -0.18, burner: 1 }, speed: true, dots: 60, dotSpeed: 2000 }, camAt({ z: 1.0 }, t, info.dur));
  { const pr = -0.18, cx = Math.cos(pr), sy = -Math.sin(pr), nx = E.W * 0.34 + 430 * 0.9 * cx, ny = E.H * 0.56 + 430 * 0.9 * sy;
    for (let i = 1; i <= 6; i++) { const d = 40 + i * 70 * (1 + i * 0.12), x = nx + cx * d, y = ny + sy * d + (i % 2 ? -10 : 12); seg(g, [[x, y], [x + cx * 46, y + sy * 46]], 9, alpha('#ffd070', 1)); glow(g, x, y, 34, '#ffb040', 0.7); }
    glow(g, nx - 20, ny - 6, 220, '#ffe0a0', 0.85); glow(g, nx - 20, ny - 6, 90, '#ffffff', 0.9);
    for (let k = 0; k < 10; k++) { const an = k * 0.63 + 0.3; seg(g, [[nx - 20, ny - 6], [nx - 20 + Math.cos(an) * 120, ny - 6 + Math.sin(an) * 120]], 5, alpha('#ffd070', 0.9)); } }
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.46, ['rgba(1,6,12,.95)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.46);
  const o = (size, color, extra = {}) => ({ size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', ...extra });
  text(g, 'HE SHOT', E.W / 2, 220, o(150, '#ffffff'));
  text(g, 'HIMSELF', E.W / 2, 380, o(170, '#ff8a1f', { glow: 40, glowColor: 'rgba(255,138,31,.6)' }));
  text(g, 'DOWN', E.W / 2, 550, o(190, '#ff4a3a', { glow: 40, glowColor: 'rgba(255,74,58,.55)' }));
  rr(g, E.W / 2 - 410, 670, 820, 104, 52); g.fillStyle = 'rgba(4,14,24,.92)'; g.fill(); g.strokeStyle = '#3de0ff'; g.lineWidth = 5; g.stroke();
  text(g, 'WITH HIS OWN BULLETS', E.W / 2, 722, { size: 56, color: '#ffffff', font: FONTS.ui, weight: 900 });
} });
