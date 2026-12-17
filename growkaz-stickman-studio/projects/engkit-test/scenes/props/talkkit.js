// props/talkkit.js: reusable pieces for the talk-down Short (backgrounds, icons, waveforms, Cessna Caravan, ATC tower).
import { E, V, text, rr, seg, circle, ring, poly, glow, alpha, linGrad, rng, ease, prog, clamp, lerp, wordTime, FONTS } from '/engine/core.js';
export const X = (f) => E.W * f, Y = (f) => E.H * f, CX = 0.44;          // content centred left of the Shorts UI strip
export const BLUE = { bg: ['#05121f', '#0b2740', '#040d17'], line: 'rgba(154,242,255,.07)', ice: '#9af2ff', gold: '#e8c46a', text: '#eef6fa' };
export const AMBER = { bg: ['#1a0702', '#5c2408', '#120501'], hot: '#ff8a1f', red: '#ff4a2a' };
// word cue: seconds into the shot when `word` is spoken (after the shot starts), else a fraction of the shot
export function cue(info, word, frac = 0.3) { if (word) { const w = wordTime(word, info.shot.start - 0.2); if (w != null && w - info.shot.start < info.dur + 0.3) return Math.max(0, w - info.shot.start); } return frac * info.dur; }
export const pop = (t, a, d = 0.3) => { const p = prog(t, a, a + d); return p <= 0 ? 0 : ease.outBack(p); };
export function bg(g, t, amber = 0) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, BLUE.bg); g.fillRect(0, 0, E.W, E.H);
  for (let x = 0; x < E.W; x += 90) seg(g, [[x, 0], [x, E.H]], 1, BLUE.line); for (let y = 0; y < E.H; y += 90) seg(g, [[0, y], [E.W, y]], 1, BLUE.line);
  glow(g, X(CX), Y(0.45), E.W * 0.9, BLUE.ice, 0.08);
  if (amber > 0) { g.save(); g.globalAlpha = clamp(amber); g.fillStyle = linGrad(g, 0, 0, 0, E.H, AMBER.bg); g.fillRect(0, 0, E.W, E.H); glow(g, X(CX), Y(0.48), E.W, AMBER.hot, 0.22 + 0.05 * Math.sin(t * 6)); g.restore(); }
}
export function head(g, s, y, size, color, k = 1, o = {}) { if (k <= 0) return; g.save(); g.translate(X(o.x ?? CX), Y(y)); g.scale(k, k); text(g, s, 0, 0, { size, color, font: FONTS.title, weight: 700, stroke: size * 0.13, strokeColor: 'rgba(0,4,10,.95)', glow: o.glow ? 30 : 0, glowColor: o.glow }); g.restore(); }
export function tag(g, s, x, y, k, fill, size = 40) { if (k <= 0) return; g.save(); g.translate(X(x), Y(y)); g.scale(k, k); const w = s.length * size * 0.62 + 50; rr(g, -w / 2, -size * 0.85, w, size * 1.7, 16); g.fillStyle = fill; g.fill(); text(g, s, 0, 2, { size, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore(); }
export function wave(g, x, y, w, h, t, o = {}) {   // radio waveform: calm (smooth) or panic (jagged)
  const { panic = 0, color = BLUE.ice, lw = 6, seed = 3, reveal = 1 } = o, r = rng(seed), n = 90, pts = [];
  for (let i = 0; i <= n * reveal; i++) { const u = i / n, xx = x + u * w, env = Math.sin(Math.PI * u);
    const calm = Math.sin(u * 22 + t * 5) * 0.5 + Math.sin(u * 9 - t * 3) * 0.3, jag = (r() - 0.5) * 2 * (0.6 + 0.4 * Math.sin(t * 17 + i));
    pts.push([xx, y + h * env * lerp(calm, jag * 1.6, panic)]); }
  if (pts.length > 1) { seg(g, pts, lw, color); glow(g, x + w / 2, y, w * 0.6, color, 0.12); }
}
export function bubble(g, x, y, r, k = 1, c = '#eef6fa') { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rr(g, -r, -r * 0.62, r * 2, r * 1.24, r * 0.5); g.fillStyle = c; g.fill(); poly(g, [[-r * 0.4, r * 0.55], [-r * 0.75, r * 1.0], [-r * 0.05, r * 0.6]], c); for (let i = -1; i <= 1; i++) circle(g, i * r * 0.5, 0, r * 0.14, '#0b2740'); g.restore(); }
export function mic(g, x, y, s, c = BLUE.ice, glowA = 0.4) { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, -40, 160, c, glowA); rr(g, -38, -130, 76, 130, 38); g.fillStyle = c; g.fill(); for (let i = 0; i < 4; i++) seg(g, [[-24, -100 + i * 22], [24, -100 + i * 22]], 4, alpha('#05121f', 0.5)); g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); g.arc(0, -40, 62, 0.15, Math.PI - 0.15); g.stroke(); seg(g, [[0, 22], [0, 70]], 10, c); seg(g, [[-40, 72], [40, 72]], 10, c); g.restore(); }
export function yoke(g, x, y, s, c = BLUE.ice) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[0, 30], [0, 130]], 22, c); rr(g, -120, 0, 240, 34, 17); g.fillStyle = c; g.fill(); for (const sx of [-1, 1]) { rr(g, sx * 120 - 17, -70, 34, 104, 17); g.fill(); } circle(g, 0, 17, 26, '#05121f'); g.restore(); }
export function tower(g, x, y, s, c = BLUE.ice, t = 0) { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-26, 0], [26, 0], [16, -230], [-16, -230]], alpha(c, 0.85)); poly(g, [[-70, -230], [70, -230], [56, -300], [-56, -300]], c); for (let i = -2; i <= 2; i++) rr(g, i * 24 - 9, -286, 18, 40, 4), g.fillStyle = '#05121f', g.fill(); seg(g, [[0, -300], [0, -340]], 6, c); circle(g, 0, -344, 10, (t % 1) < 0.5 ? '#ff4a2a' : '#5a1a10'); g.restore(); }
export function ear(g, x, y, s, c = BLUE.ice) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = c; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-30, 70); g.bezierCurveTo(-60, 20, -70, -80, 0, -90); g.bezierCurveTo(70, -90, 70, -10, 20, 20); g.bezierCurveTo(-5, 40, 10, 80, -30, 90); g.stroke(); g.lineWidth = 10; g.beginPath(); g.arc(0, -30, 28, Math.PI, Math.PI * 2.2); g.stroke(); g.restore(); }
export function pause(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -40, -55, 28, 110, 8); g.fillStyle = c; g.fill(); rr(g, 12, -55, 28, 110, 8); g.fill(); g.restore(); }
export function compass(g, x, y, s, c, a = 0) { g.save(); g.translate(x, y); g.scale(s, s); ring(g, 0, 0, 70, 8, c); g.rotate(a); poly(g, [[0, -58], [16, 0], [0, 10], [-16, 0]], c); poly(g, [[0, 58], [16, 0], [0, -10], [-16, 0]], alpha(c, 0.4)); g.restore(); }
export function planeIcon(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -90, -12, 180, 24, 12); g.fillStyle = c; g.fill(); poly(g, [[-10, -8], [40, -8], [-40, -70], [-60, -70]], c); poly(g, [[-10, 8], [40, 8], [-40, 70], [-60, 70]], c); poly(g, [[-80, -6], [-60, -6], [-90, -36], [-100, -36]], c); poly(g, [[-80, 6], [-60, 6], [-90, 36], [-100, 36]], c); g.restore(); }
export function check(g, x, y, s, c = '#4ade80') { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 120, c, 0.3); seg(g, [[-45, 0], [-12, 32], [50, -36]], 16, c); g.restore(); }
export function bigX(g, x, y, s, c = AMBER.red) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[-90, -90], [90, 90]], 20, c); seg(g, [[90, -90], [-90, 90]], 20, c); g.restore(); }
export function finger(g, x, y, s, press = 0) { g.save(); g.translate(x, y + press * 26 * s); g.scale(s, s); rr(g, -34, -320, 68, 240, 34); g.fillStyle = '#e8c4a0'; g.fill(); rr(g, -24, -116, 48, 34, 12); g.fillStyle = '#f6dcc4'; g.fill(); rr(g, -70, -420, 160, 140, 50); g.fillStyle = '#e8c4a0'; g.fill(); g.restore(); }
// Cessna 208 Caravan, side view (nose +x), centred. High wing on struts, fixed gear, big nose prop, belly cargo pod.
export function caravan(g, x, y, s = 1, o = {}) { const { t = 0, pitch = 0, rim = BLUE.ice } = o; g.save(); g.translate(x, y); g.rotate(-pitch); g.scale(s, s);
  const body = '#e8eef2', stripe = '#2a6ab0';
  poly(g, [[-300, -20], [-120, -40], [170, -44], [230, -30], [250, 0], [230, 26], [150, 34], [-120, 26], [-300, 6]], body);
  rr(g, -80, 26, 220, 26, 12); g.fillStyle = '#c8d0d6'; g.fill();                                   // cargo pod
  seg(g, [[-280, -4], [240, -8]], 8, stripe);
  poly(g, [[-250, -16], [-320, -120], [-290, -120], [-200, -24]], body); poly(g, [[-300, 4], [-360, 14], [-350, 24], [-290, 14]], body); // fin, tailplane
  for (let i = 0; i < 6; i++) rr(g, -60 + i * 36, -32, 22, 18, 5), g.fillStyle = '#3d5466', g.fill();
  poly(g, [[150, -44], [190, -30], [150, -30]], '#3d5466');                                           // windscreen
  rr(g, -150, -66, 340, 20, 10); g.fillStyle = body; g.fill(); seg(g, [[60, -50], [-10, 10]], 6, '#b8c4cc');   // high wing + strut
  seg(g, [[60, 30], [40, 100]], 7, '#5a6670'); circle(g, 40, 104, 18, '#1a1e24'); seg(g, [[200, 26], [205, 92]], 6, '#5a6670'); circle(g, 205, 96, 15, '#1a1e24');
  g.save(); g.translate(256, 0); g.scale(0.25, 1); circle(g, 0, 0, 110, alpha('#dfe8ee', 0.22)); g.restore(); circle(g, 254, 0, 14, '#9aa4ae');
  const sp = t * 40; seg(g, [[256, Math.sin(sp) * 105], [256, -Math.sin(sp) * 105]], 6, alpha('#2a2e34', 0.6));
  seg(g, [[-300, -22], [-120, -42], [170, -46], [230, -32]], 4, alpha(rim, 0.8)); g.restore(); }
