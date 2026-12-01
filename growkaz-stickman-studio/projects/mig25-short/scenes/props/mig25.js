// props/mig25.js: MiG-25 Foxbat, side view (nose to +x), centred. Big boxy intakes, twin fins, steel-grey, red star.
import { seg, circle, poly, glow, alpha } from '/engine/core.js';
export function mig25(g, x, y, s = 1, o = {}) {
  const { t = 0, rim = '#7ff0ff', burner = 0, pitch = 0, facing = 1, dmg = 0, fire = 0 } = o, steel = '#8a949e', dark = '#5e6872', lite = '#b4bec8';
  g.save(); g.translate(x, y); g.rotate(-pitch * facing); g.scale(facing * s, s);
  if (burner > 0) { for (let i = 0; i < 5; i++) { g.globalAlpha = 0.22 * burner; circle(g, -440 - i * 32, 6, 30 + i * 7, i % 2 ? '#ffb040' : '#ff6a20'); } g.globalAlpha = 1; glow(g, -450, 6, 170, '#ff8a30', 0.6 * burner); }
  poly(g, [[-40, 14], [-270, 58], [-320, 56], [-200, 14]], dark);                                                                // far wing
  poly(g, [[-410, -26], [-60, -40], [120, -36], [260, -26], [420, -2], [430, 4], [260, 20], [80, 30], [-200, 30], [-410, 26]], steel); // fuselage
  poly(g, [[-420, -24], [-445, 2], [-420, 28]], '#3e444c');                                                                     // nozzles
  poly(g, [[40, -40], [170, -40], [170, 30], [40, 30]], dark); poly(g, [[170, -40], [196, -26], [196, 22], [170, 30]], '#2a3038'); // boxy intake
  poly(g, [[-260, -36], [-350, -170], [-392, -166], [-350, -32]], steel); poly(g, [[-300, -38], [-370, -140], [-400, -136], [-370, -34]], dark); // twin fins
  seg(g, [[-260, -36], [-350, -170], [-392, -166]], 3, alpha(rim, 0.6));
  { const sx = -330, sy = -110, r = 22; const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; pts.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]); } poly(g, pts, '#d63a2a'); }  // red star
  poly(g, [[230, -28], [270, -56], [330, -48], [350, -20]], '#3d5466'); seg(g, [[240, -30], [272, -55], [328, -47]], 3, alpha(rim, 0.75)); // canopy
  seg(g, [[-410, -28], [-60, -42], [120, -38], [260, -28], [420, -3], [430, 3]], 5, alpha(rim, 0.9));
  poly(g, [[20, 18], [-250, 96], [-310, 92], [-150, 20]], lite); seg(g, [[20, 18], [-250, 96], [-310, 92]], 4, alpha(rim, 0.65));  // near wing (high, swept)
  poly(g, [[-330, 18], [-420, 50], [-440, 44], [-380, 16]], dark);                                                               // tailplane
  g.restore();
}
