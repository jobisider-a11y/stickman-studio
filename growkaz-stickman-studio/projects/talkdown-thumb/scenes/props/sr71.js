// props/sr71.js: SR-71 Blackbird, side view (nose to +x) and top view. o: { t, rim, burner (0..1), heat (0..1), drip, pitch, facing }
import { seg, circle, poly, glow, alpha, linGrad, rr } from '/engine/core.js';
export function sr71(g, x, y, s = 1, o = {}) {
  // centred on the plane's middle; spans about -470..+470 by -150..+80 units
  const { t = 0, rim = '#7ff0ff', burner = 0, heat = 0, pitch = 0, facing = 1, drip = false } = o, ink = '#1c2028', mid = '#2c323d', lite = '#3a4250';
  g.save(); g.translate(x, y); g.rotate(-pitch * facing); g.scale(facing * s, s);
  if (burner > 0) { for (let i = 0; i < 6; i++) { g.globalAlpha = 0.2 * burner; circle(g, -430 - i * 34, 8, 34 + i * 7, i % 2 ? '#ffb040' : '#ff6a20'); } g.globalAlpha = 1; for (let k = 0; k < 4; k++) circle(g, -460 - k * 50, 8, 12, alpha('#ffe0a0', 0.75 * burner)); glow(g, -440, 8, 190, '#ff8a30', 0.65 * burner); }
  poly(g, [[-140, 30], [-390, 92], [-440, 86], [-300, 30]], mid); seg(g, [[-140, 30], [-390, 92], [-440, 86]], 3, alpha(rim, 0.45));          // far wing
  poly(g, [[-420, -22], [-80, -40], [120, -34], [330, -22], [470, -4], [480, 2], [330, 20], [60, 30], [-200, 36], [-420, 34]], ink);     // fuselage + chines
  poly(g, [[-440, -14], [-100, -34], [-60, 30], [-440, 34]], mid); poly(g, [[-445, -12], [-470, 10], [-445, 32]], lite);                  // engine nacelle + nozzle
  poly(g, [[60, -32], [-60, 18], [-60, 30], [60, 30]], mid); poly(g, [[170, -28], [70, 0], [70, 26], [170, 22]], alpha(mid, 0.6));        // inlet spike + chine shading
  poly(g, [[-330, -34], [-410, -150], [-450, -146], [-400, -30]], ink); poly(g, [[-300, -36], [-365, -128], [-395, -124], [-360, -34]], lite); // twin canted tails
  seg(g, [[-330, -34], [-410, -150], [-450, -146]], 3, alpha(rim, 0.6));
  poly(g, [[150, -32], [205, -58], [270, -50], [282, -26]], '#3d5466'); seg(g, [[160, -34], [208, -57], [268, -49]], 3, alpha(rim, 0.7));  // canopy
  seg(g, [[-420, -24], [-80, -42], [120, -36], [330, -24], [470, -6], [480, 1]], 5, alpha(rim, 0.9));                                     // top rim light
  seg(g, [[-420, 34], [-200, 36], [60, 30], [330, 20], [478, 3]], 2, alpha(rim, 0.35));
  poly(g, [[0, 26], [-330, 104], [-400, 98], [-160, 30]], ink); seg(g, [[0, 26], [-330, 104], [-400, 98]], 4, alpha(rim, 0.65));       // near delta wing
  if (heat > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [hx, hy, hr] of [[460, 0, 100], [300, -16, 130], [100, -26, 150], [-150, 0, 180], [-330, 80, 120]]) glow(g, hx, hy, hr, '#ff5a2a', 0.55 * heat); g.restore(); }
  if (drip) for (let i = 0; i < 7; i++) { const dx = -360 + i * 110, u = ((t * 0.9 + i * 0.37) % 1); circle(g, dx, 40 + u * 140, 6 * (1 - u * 0.4), alpha('#9ad8f0', 0.85 * (1 - u))); }
  g.restore();
}
// top view (nose to +x): blended delta with two engine pods
export function sr71Top(g, x, y, s = 1, color = '#14161c', rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  poly(g, [[60, 0], [20, -4], [-10, -8], [-34, -30], [-40, -30], [-36, -8], [-44, -4], [-44, 4], [-36, 8], [-40, 30], [-34, 30], [-10, 8], [20, 4]], color);
  for (const sy of [-18, 18]) rr(g, -40, sy - 3, 34, 6, 3), g.fillStyle = color, g.fill();
  g.restore();
}
