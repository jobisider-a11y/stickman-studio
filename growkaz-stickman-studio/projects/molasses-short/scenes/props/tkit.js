// props/tkit.js: layout + style helpers for the Tacoma Short (centred layout per CLAUDE.md: x = 50%, text <= 75% wide).
import { E, text, rr, seg, glow, alpha, linGrad, ease, prog, clamp, wordTime, measure, FONTS } from '/engine/core.js';
export const X = (f) => E.W * f, Y = (f) => E.H * f, CX = 0.5, MAXW = 0.75;
export const BLUE = { bg: ['#05121f', '#0b2740', '#040d17'], line: 'rgba(154,242,255,.07)', ice: '#9af2ff', cyan: '#3de0ff', gold: '#e8c46a', text: '#eef6fa' };
export const AMBER = { bg: ['#1a0702', '#5c2408', '#120501'], hot: '#ff8a1f', red: '#ff4a2a' };
// seconds into the shot when `word` is spoken (searching from the shot start), else a fraction of the shot
export function cue(info, word, frac = 0.3, after = 0) { if (word) { const w = wordTime(word, info.shot.start - 0.2 + after); if (w != null && w - info.shot.start < info.dur + 0.3) return Math.max(0, w - info.shot.start); } return frac * info.dur; }
export const pop = (t, a, d = 0.3) => { const p = prog(t, a, a + d); return p <= 0 ? 0 : ease.outBack(p); };
export function bg(g, t, amber = 0) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, BLUE.bg); g.fillRect(0, 0, E.W, E.H);
  for (let x = 0; x < E.W; x += 90) seg(g, [[x, 0], [x, E.H]], 1, BLUE.line); for (let y = 0; y < E.H; y += 90) seg(g, [[0, y], [E.W, y]], 1, BLUE.line);
  glow(g, X(CX), Y(0.45), E.W * 0.9, BLUE.ice, 0.08);
  if (amber > 0) { g.save(); g.globalAlpha = clamp(amber); g.fillStyle = linGrad(g, 0, 0, 0, E.H, AMBER.bg); g.fillRect(0, 0, E.W, E.H); glow(g, X(CX), Y(0.48), E.W, AMBER.hot, 0.22 + 0.05 * Math.sin(t * 6)); g.restore(); }
}
// centred headline, shrunk to fit MAXW of the frame
export function head(g, s, y, size, color, k = 1, o = {}) { if (k <= 0) return; const sz = Math.min(size, (E.W * MAXW) / Math.max(1, measure(g, s, size) / size)); g.save(); g.translate(X(CX), Y(y)); g.scale(k, k); text(g, s, 0, 0, { size: sz, color, font: FONTS.title, weight: 700, stroke: sz * 0.13, strokeColor: 'rgba(0,4,10,.95)', glow: o.glow ? 30 : 0, glowColor: o.glow }); g.restore(); }
export function tag(g, s, y, k, fill, size = 44) { if (k <= 0) return; g.save(); g.translate(X(CX), Y(y)); g.scale(k, k); const w = Math.min(E.W * MAXW, measure(g, s, size, FONTS.ui, 900) + 70); rr(g, -w / 2, -size * 0.85, w, size * 1.7, 18); g.fillStyle = fill; g.fill(); text(g, s, 0, 2, { size, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore(); }
// telemetry card: small label + big value, centred
export function card(g, y, label, value, k = 1, o = {}) { if (k <= 0) return; const w = E.W * (o.w ?? 0.7), h = o.h ?? 200; g.save(); g.translate(X(CX), Y(y)); g.scale(k, k); rr(g, -w / 2, -h / 2, w, h, 26); g.fillStyle = 'rgba(6,18,30,.94)'; g.fill(); g.strokeStyle = o.line || BLUE.ice; g.lineWidth = 5; g.stroke();
  text(g, label, 0, -h * 0.22, { size: 36, color: o.line || BLUE.ice, font: FONTS.ui, weight: 900, spacing: 3 }); const vs = Math.min(o.size ?? 92, (w - 60) / Math.max(1, measure(g, value, o.size ?? 92, FONTS.ui, 900) / (o.size ?? 92))); text(g, value, 0, h * 0.16, { size: vs, color: o.color || '#ffffff', font: FONTS.ui, weight: 900 }); g.restore(); }
export function bigX(g, x, y, s, c = AMBER.red) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[-90, -90], [90, 90]], 22, c); seg(g, [[90, -90], [-90, 90]], 22, c); g.restore(); }
export function check(g, x, y, s, c = '#4ade80') { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 120, c, 0.3); seg(g, [[-45, 0], [-12, 32], [50, -36]], 16, c); g.restore(); }
