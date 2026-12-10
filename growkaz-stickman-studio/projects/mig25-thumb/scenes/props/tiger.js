// props/tiger.js: Grumman F11F Tiger, side view (nose to +x), centred. o: { t, rim, burner, fire (0..1 muzzle flash), pitch, facing, dmg (0..1 smoke/damage) }
import { seg, circle, poly, glow, alpha } from '/engine/core.js';
export function tiger(g, x, y, s = 1, o = {}) {
  const { t = 0, rim = '#7ff0ff', burner = 0, fire = 0, pitch = 0, facing = 1, dmg = 0 } = o, blue = '#1f3f78', dark = '#142a52', lite = '#3a64a8';
  g.save(); g.translate(x, y); g.rotate(-pitch * facing); g.scale(facing * s, s);
  if (dmg > 0) for (let i = 0; i < 16; i++) { const u = ((t * 1.4 + i / 16) % 1); circle(g, 60 - u * 700, -10 - u * 60 + Math.sin(i * 3.1) * 20 * u, 18 + u * 70, alpha('#9aa4b0', 0.45 * dmg * (1 - u))); }
  if (burner > 0) { for (let i = 0; i < 5; i++) { g.globalAlpha = 0.22 * burner; circle(g, -400 - i * 30, 4, 26 + i * 6, i % 2 ? '#ffb040' : '#ff6a20'); } g.globalAlpha = 1; glow(g, -410, 4, 150, '#ff8a30', 0.6 * burner); }
  poly(g, [[-60, 10], [-250, 70], [-300, 66], [-170, 10]], dark);                                                           // far wing
  poly(g, [[-380, -18], [-120, -30], [150, -30], [300, -20], [420, 0], [300, 18], [100, 26], [-200, 24], [-380, 16]], blue); // fuselage
  poly(g, [[-385, -16], [-405, 0], [-385, 14]], '#3a3f48');                                                                  // nozzle
  poly(g, [[-250, -28], [-350, -140], [-385, -138], [-340, -22]], blue); seg(g, [[-250, -28], [-350, -140], [-385, -138]], 3, alpha(rim, 0.6)); // fin
  poly(g, [[-300, 8], [-390, 46], [-405, 40], [-350, 8]], dark);                                                             // tailplane
  poly(g, [[40, -6], [110, -18], [130, 16], [40, 18]], dark);                                                                 // intake
  poly(g, [[170, -30], [215, -62], [280, -52], [300, -22]], '#3d5466'); seg(g, [[180, -32], [218, -60], [278, -51]], 3, alpha(rim, 0.75)); // canopy
  seg(g, [[-380, -20], [-120, -32], [150, -32], [300, -22], [420, -1]], 5, alpha(rim, 0.9));
  seg(g, [[-120, 2], [380, 2]], 3, alpha('#ffffff', 0.25));                                                                   // cheat line
  poly(g, [[20, 12], [-220, 92], [-275, 88], [-110, 14]], lite); seg(g, [[20, 12], [-220, 92], [-275, 88]], 4, alpha(rim, 0.65)); // near wing
  if (fire > 0) { const f = 0.6 + 0.4 * Math.abs(Math.sin(t * 60)); glow(g, 330, 16, 110 * f, '#ffd070', 0.9 * fire); poly(g, [[320, 8], [420 + 60 * f, 16], [320, 24]], alpha('#fff2c0', 0.9 * fire)); }
  if (dmg > 0.3) { glow(g, 250, -40, 60, '#ffb040', 0.5); for (const [cx, cy] of [[240, -44], [380, 2], [90, 4]]) circle(g, cx, cy, 9, '#0a0c10'); }
  g.restore();
}
