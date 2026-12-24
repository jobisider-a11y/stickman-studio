// Great Molasses Flood Short: Blender scenes (blender/molasses.py -> build/blender/<shot>) with studio text on top.
// Layout centred (x = 50%), text <= 75% wide, captions (y ~ 79%) left clear.
import { E, registerShot, linGrad, text, rr, clamp, ease, FONTS } from '/engine/core.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, head, tag } from '../props/tkit.js';
const W = '#ffffff', A = '#ffb02e', HOT = { glow: 'rgba(255,120,20,.5)' }, CY = { glow: 'rgba(61,224,255,.45)' };
function scrim(g, top = 0.3, bot = 0.28) {
  g.fillStyle = linGrad(g, 0, 0, 0, Y(top), ['rgba(2,6,12,.62)', 'rgba(2,6,12,0)']); g.fillRect(0, 0, E.W, Y(top));
  g.fillStyle = linGrad(g, 0, Y(1 - bot), 0, E.H, ['rgba(2,6,12,0)', 'rgba(2,6,12,.65)']); g.fillRect(0, Y(1 - bot), E.W, Y(bot));
}
// two-line headline; each line pops in on a spoken word (or a time in seconds)
const two = (id, a, b, o = {}) => registerShot(id, { draw(g, t, info) {
  scrim(g); const at = (c, d) => c == null ? d : typeof c === 'number' ? c : cue(info, c, 0.3);
  const ka = o.now ? 1 : pop(t, at(o.a, 0.05)), kb = o.now ? 1 + 0.02 * Math.sin(t * 6) : pop(t, at(o.b, 0.15));
  if (a) head(g, a, 0.125, o.sa || 120, o.ca || W, ka); if (b) head(g, b, 0.205, o.sb || 150, o.cb || A, kb, o.cb === BLUE.cyan ? CY : HOT);
  if (o.more) o.more(g, t, info);
} });
two('m01', 'A TSUNAMI', 'OF SYRUP', { now: true, sa: 150, sb: 165 }); two('m19', 'A TSUNAMI', 'OF SYRUP', { now: true, sa: 150, sb: 165 });
two('m02', '35 MPH', 'SYRUP WAVE', { a: 0.9, b: 2.3, sa: 170, sb: 140 });
two('m03', null, 'GALLONS', { b: 'gallons', cb: BLUE.cyan, sb: 140, more(g, t) { const v = 2.3 * ease.out(clamp(t / 1.5)); head(g, v.toFixed(1) + ' MILLION', 0.125, 140, W, pop(t, 0.05)); } });
two('m04', 'IT GROANED', 'FOR 3 YEARS', { a: 'groaned', b: 'every', cb: BLUE.cyan });
two('m05', 'KIDS COLLECTED', 'THE DRIPS', { a: 0.1, b: 'drips' });
two('m06', 'PAINTED OVER', 'THE LEAKS', { a: 'painting', b: 'hide' });
// big thermometer, degrees F
function thermo(g, y, f, color) {
  const w = E.W * 0.6, x0 = X(CX) - w / 2, h = 46, k = clamp((f + 10) / 70);
  rr(g, x0 - 14, y - h / 2 - 14, w + 28, h + 28, 40); g.fillStyle = 'rgba(4,14,24,.88)'; g.fill(); rr(g, x0, y - h / 2, w, h, 23); g.fillStyle = 'rgba(154,242,255,.2)'; g.fill();
  rr(g, x0, y - h / 2, Math.max(h, w * k), h, 23); g.fillStyle = color; g.fill();
}
two('m07', 'JAN 15, 1919', null, { sa: 100, more(g, t, info) { const k = ease.inOut(clamp((t - 0.7) / 1.5)), f = 2 + 38 * k; head(g, Math.round(f) + '\u00b0F', 0.21, 190, k > 0.5 ? A : BLUE.cyan, pop(t, 0.3)); if (t > 0.3) thermo(g, Y(0.285), f, k > 0.5 ? AMBER.hot : BLUE.cyan); } });
two('m08', 'RIVETS', 'SNAPPED', { a: 'rivets', b: 'shot', sa: 160, sb: 170 });
two('m09', '25-FOOT', 'WALL', { a: 0.1, b: 'wall', sa: 160, sb: 190 });
two('m10', 'KNOCKED OFF', 'FOUNDATIONS', { a: 0.1, b: 'foundations', sb: 130 });
two('m11', 'TWISTED', 'STEEL', { a: 0.05, b: 'steel', sa: 160, sb: 180 });
registerShot('m12', { draw(g, t, info) {   // first the cold, then the syrup thickening
  scrim(g); const k = cue(info, 'thicker', 0.65) - 0.1;
  if (t < k) { head(g, 'TEMPERATURE', 0.125, 120, W, pop(t, 0.05)); head(g, 'DROPPED', 0.205, 150, BLUE.cyan, pop(t, cue(info, 'dropped', 0.2)), CY); }
  else { head(g, 'THICKER', 0.125, 150, W, pop(t, k)); head(g, '& THICKER', 0.205, 150, A, pop(t, k + 0.75), HOT); }
} });
two('m13', 'WAIST-DEEP', 'IN GLUE', { a: 0.6, b: 'glue', sa: 140 });
two('m14', '21 PEOPLE', 'DIED', { a: 0.02, b: 'died', sa: 150, cb: W });
two('m15', 'DECADES LATER...', 'STILL SMELLED', { a: 0.1, b: 'smelled', sa: 100, sb: 130 });
two('m16', 'HALF AS THICK', 'AS IT SHOULD BE', { a: 'far', b: 'thin', sb: 110, more(g, t) { const k = pop(t, 0.5); if (k > 0) { for (const [x, s, c] of [[0.3, 'BUILT', 'rgba(170,70,8,.95)'], [0.68, 'NEEDED', 'rgba(10,84,128,.95)']]) { g.save(); g.translate(E.W * (x - 0.5), 0); tag(g, s, 0.7, k, c, 44); g.restore(); } } } });
two('m17', 'A DEADLY FLOOD', 'WITHOUT WATER', { a: 'deadly', b: 'water', sb: 120 });
two('m18', 'THIN STEEL', 'IGNORED WARNINGS', { a: 'thin', b: 'ignored', sa: 140, sb: 120 });
