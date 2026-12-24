// Feathering Propeller Short: Blender hub (blender/prop_hub.py -> build/blender/<shot>) with studio overlays on top.
// Layout centred (x = 50%), text <= 75% wide, captions (y ~ 79%) left clear.
import { E, registerShot, linGrad, text, seg, alpha, clamp, ease, prog, FONTS } from '/engine/core.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, head, tag } from '../props/tkit.js';
function scrim(g, top = 0.34, bot = 0.3) {
  g.fillStyle = linGrad(g, 0, 0, 0, Y(top), ['rgba(2,6,12,.8)', 'rgba(2,6,12,0)']); g.fillRect(0, 0, E.W, Y(top));
  g.fillStyle = linGrad(g, 0, Y(1 - bot), 0, E.H, ['rgba(2,6,12,0)', 'rgba(2,6,12,.75)']); g.fillRect(0, Y(1 - bot), E.W, Y(bot));
}
// 1 HOOK: headline fully visible on frame 1, amber pulse
const hook = { draw(g, t) {
  scrim(g);
  head(g, 'DEAD PROP =', 0.12, 128, '#ffffff');
  head(g, 'HUGE DRAG', 0.2, 170, AMBER.hot, 1 + 0.025 * Math.sin(t * 6), { glow: 'rgba(255,100,20,.6)' });
} };
registerShot('f01', hook); registerShot('f06', hook);   // f06 = loop snap back to frame 1
const CY = { glow: 'rgba(61,224,255,.5)' }, HOT = { glow: 'rgba(255,100,20,.6)' };
const label = (g, s, x, y, k, c) => { if (k > 0) text(g, s, X(x), Y(y), { size: 40, color: c, font: FONTS.ui, weight: 900, stroke: 9, strokeColor: 'rgba(0,4,10,.95)', alpha: clamp(k), spacing: 1 }); };
// half-ring gauge: v 0..1, optional red zone below `lock`
function gauge(g, y, r, v, name, color, lock = 0) {
  const a = (k) => Math.PI * (1 + k), cx = X(CX), cy = Y(y);
  const arc = (k0, k1, w, c) => { g.beginPath(); g.arc(cx, cy, r, a(k0), a(k1)); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  g.save(); g.lineCap = 'butt'; arc(0, 1, 40, 'rgba(4,14,24,.9)'); if (lock) arc(0, lock, 26, alpha(AMBER.red, 0.9)); arc(lock, 1, 26, 'rgba(154,242,255,.28)'); if (v > lock) arc(lock, v, 26, color);
  seg(g, [[cx, cy], [cx + Math.cos(a(v)) * r * 0.86, cy + Math.sin(a(v)) * r * 0.86]], 12, '#ffffff'); g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.restore();
  text(g, name, cx, cy + 52, { size: 40, color: '#ffffff', font: FONTS.ui, weight: 900, stroke: 9, strokeColor: 'rgba(0,4,10,.95)', spacing: 2 });
}
// 2 governor X-ray: labels land on the spoken words
registerShot('f02', { draw(g, t, info) {
  scrim(g);
  head(g, 'GOVERNOR +', 0.12, 124, '#ffffff', pop(t, 0.05)); head(g, 'OIL PITCH', 0.195, 158, BLUE.cyan, pop(t, 0.15), CY);
  const w = cue(info, 'flyweights', 0.63), s = cue(info, 'springs', 0.68), o = cue(info, 'oil', 0.73);
  tag(g, t < s ? 'FLYWEIGHTS' : t < o ? 'SPEEDER SPRING' : 'OIL PRESSURE', 0.7, pop(t, t < s ? w : t < o ? s : o, 0.2), 'rgba(14,60,92,.95)', 52);
} });
// 3 feather: drag gauge falls as the blades turn edge-on (same timing as the Blender keys: frames 60..215)
registerShot('f03', { draw(g, t) {
  scrim(g); const k = ease.inOut(clamp((t * 30 - 60) / 155));
  head(g, 'FEATHER =', 0.12, 124, '#ffffff', pop(t, 0.05)); head(g, 'KNIFE EDGE', 0.195, 158, BLUE.cyan, pop(t, 0.15), CY);
  gauge(g, 0.715, 150, 0.92 - 0.78 * k, 'DRAG', k > 0.5 ? BLUE.cyan : AMBER.hot);
} });
// 4 split: top = oil holds, bottom = oil lost
registerShot('f04', { draw(g, t, info) {
  const h = 844;
  g.fillStyle = linGrad(g, 0, 0, 0, Y(0.24), ['rgba(2,6,12,.85)', 'rgba(2,6,12,0)']); g.fillRect(0, 0, E.W, Y(0.24));
  seg(g, [[0, h], [E.W, h]], 10, '#ffffff');
  head(g, 'OIL HOLDS', 0.12, 140, BLUE.cyan, pop(t, 0.05), CY);
  head(g, 'LOSS DRIVES', 0.505, 132, AMBER.hot, pop(t, cue(info, 'losing', 0.67)), HOT);
} });
// 5 too late: RPM falls into the red zone, then the pins lock (Blender frame 120 = 4.0 s, on "pins")
registerShot('f05', { draw(g, t) {
  const v = 0.85 - 0.66 * ease.inOut(clamp((t - 0.2) / 2.9)), locked = t >= 3.97, p = 0.5 + 0.5 * Math.sin(t * 9);
  if (locked) { const e = g.createRadialGradient(X(CX), Y(0.45), E.W * 0.45, X(CX), Y(0.45), E.H * 0.6); e.addColorStop(0, 'rgba(255,40,10,0)'); e.addColorStop(1, `rgba(255,40,10,${0.3 + 0.25 * p})`); g.fillStyle = e; g.fillRect(0, 0, E.W, E.H); }
  scrim(g);
  head(g, 'TOO LATE', 0.12, 150, '#ffffff', pop(t, 0.05)); head(g, 'TO FEATHER', 0.2, 150, AMBER.hot, pop(t, 0.15), HOT);
  gauge(g, 0.7, 150, v, 'RPM', AMBER.hot, 0.25);
  if (locked) tag(g, 'PINS LOCKED', 0.275, pop(t, 3.97, 0.2), alpha(AMBER.red, 0.95), 50);
} });
