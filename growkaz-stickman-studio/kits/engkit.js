// kits/engkit.js: reusable engineering visuals (blueprint-friendly, flat style). Copy into a project's scenes/props/ or import '/kits/engkit.js'.
// All draw centered on (x, y) unless noted; t = shot time (s) for animation. Colours: tension blue, compression red, neutral steel.
import { E, rr, seg, circle, poly, glow, alpha, lerp, clamp } from '/engine/core.js';
export const ENG = { steel: '#c8d4de', dark: '#16202c', tension: '#3da5ff', compression: '#ff4a3a', ink: '#e8f0f6', grid: 'rgba(120,200,255,.08)', gold: '#e8c46a' };
const stressCol = (s) => s >= 0 ? alpha(ENG.tension, 0.35 + 0.65 * Math.min(1, s)) : alpha(ENG.compression, 0.35 + 0.65 * Math.min(1, -s));

// Simply supported beam, point load at the middle. o: { load 0..1, stress (bool, colour top/bottom fibres), label }
export function beam(g, x, y, w, o = {}) { const L = o.load ?? 1, d = 60 * L, h = 34, n = 40;
  const yAt = (u) => y + d * Math.sin(Math.PI * u);           // deflected centreline
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, x0 = x - w / 2 + u0 * w, x1 = x - w / 2 + u1 * w, k = Math.sin(Math.PI * (u0 + u1) / 2) * L;
    poly(g, [[x0, yAt(u0) - h / 2], [x1, yAt(u1) - h / 2], [x1, yAt(u1)], [x0, yAt(u0)]], o.stress ? stressCol(-k) : ENG.steel);
    poly(g, [[x0, yAt(u0)], [x1, yAt(u1)], [x1, yAt(u1) + h / 2], [x0, yAt(u0) + h / 2]], o.stress ? stressCol(k) : ENG.steel); }
  for (const s of [-1, 1]) poly(g, [[x + s * w / 2, y + h / 2], [x + s * w / 2 - 34, y + h / 2 + 56], [x + s * w / 2 + 34, y + h / 2 + 56]], ENG.ink);
  arrow(g, x, yAt(0.5) - h / 2 - 170, 0, 150, ENG.gold, 12); if (o.label) text0(g, o.label, x, yAt(0.5) - h / 2 - 200, ENG.gold); }
// Force arrow from (x,y) along (dx,dy).
export function arrow(g, x, y, dx, dy, c = ENG.gold, lw = 10) { const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, hx = x + dx, hy = y + dy;
  seg(g, [[x, y], [hx - ux * lw * 2, hy - uy * lw * 2]], lw, c); poly(g, [[hx, hy], [hx - ux * lw * 3.2 - uy * lw * 2, hy - uy * lw * 3.2 + ux * lw * 2], [hx - ux * lw * 3.2 + uy * lw * 2, hy - uy * lw * 3.2 - ux * lw * 2]], c); }
function text0(g, s, x, y, c) { g.save(); g.font = '900 42px sans-serif'; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y); g.restore(); }

// Pratt truss bridge, side view, deck at y. o: { panels, load 0..1 (sag + stress colours) }
export function truss(g, x, y, w, h, o = {}) { const P = o.panels ?? 8, L = o.load ?? 0, sag = (u) => 30 * L * Math.sin(Math.PI * u), px = (i) => x - w / 2 + (i / P) * w;
  const B = (i) => [px(i), y + sag(i / P)], T = (i) => [px(i), y - h + sag(i / P)], mem = (a, b, s) => seg(g, [a, b], 12, L ? stressCol(s * L) : ENG.steel);
  for (let i = 0; i < P; i++) { mem(B(i), B(i + 1), 0.8); if (i > 0 && i < P - 1) mem(T(i), T(i + 1), -0.9); }
  mem(B(0), T(1), -0.7); mem(B(P), T(P - 1), -0.7);
  for (let i = 1; i < P; i++) { mem(B(i), T(i), -0.3); if (i < P / 2) mem(T(i), B(i + 1), 0.6); else if (i > P / 2) mem(T(i), B(i - 1), 0.6); }
  for (const s of [-1, 1]) { rr(g, x + s * w / 2 - 40, y + 6, 80, 160, 6); g.fillStyle = '#3a4654'; g.fill(); } }

// Suspension bridge. o: { t, twist 0..1 (Tacoma-style torsional wave), sway }
export function suspension(g, x, y, w, o = {}) { const t = o.t || 0, tw = o.twist || 0, span = w * 0.62, tx = span / 2, th = 360, n = 26;
  const wave = (u) => tw * 40 * Math.sin(u * Math.PI * 2 + t * 3) * Math.sin(Math.PI * u);
  for (const s of [-1, 1]) { rr(g, x + s * tx - 22, y - th, 44, th + 200, 8); g.fillStyle = '#4a5866'; g.fill(); rr(g, x + s * tx - 34, y - th * 0.55, 68, 16, 4); g.fill(); }
  const cable = (u) => [x - tx + u * span, y - th + 20 + 300 * 4 * u * (1 - u) * 0.75];
  g.strokeStyle = ENG.ink; g.lineWidth = 8; g.beginPath(); g.moveTo(x - w / 2, y - 40); for (let i = 0; i <= 40; i++) { const [cx, cy] = cable(i / 40); g.lineTo(cx, cy); } g.lineTo(x + w / 2, y - 40); g.stroke();
  for (let i = 1; i < n; i++) { const u = i / n, [cx, cy] = cable(u); seg(g, [[cx, cy], [cx, y + wave(u)]], 3, alpha(ENG.ink, 0.7)); }
  g.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60, X = x - w / 2 + u * w, su = clamp((X - (x - tx)) / span); g.lineTo(X, y + (X > x - tx && X < x + tx ? wave(su) : 0)); }
  g.strokeStyle = ENG.steel; g.lineWidth = 22; g.stroke(); g.strokeStyle = alpha(ENG.dark, 0.7); g.lineWidth = 6; g.stroke(); }

// Meshing spur gears; driver radius r1, driven r2, sitting side by side centred on x. Driven turns r1/r2 as fast, opposite way.
export function gears(g, x, y, r1, r2, t, o = {}) { const m = 14, x1 = x - (r1 + r2) / 2 + r2 - r2, gap = r1 + r2 - m * 0.2, c1 = [x - gap / 2 - (r1 - r2) / 2, y], c2 = [c1[0] + gap, y], w = o.speed ?? 1;
  gear(g, c1[0], c1[1], r1, t * w, o.c1 || ENG.gold); gear(g, c2[0], c2[1], r2, -t * w * r1 / r2 + Math.PI / Math.round(r2 / 9), o.c2 || ENG.steel); }
export function gear(g, x, y, r, a, c) { const N = Math.max(8, Math.round(r / 9)), m = 14; g.save(); g.translate(x, y); g.rotate(a); g.beginPath();
  for (let i = 0; i < N; i++) { const a0 = (i / N) * Math.PI * 2, s = Math.PI / N; for (const [aa, rr2] of [[a0 - s * 0.55, r - m], [a0 - s * 0.3, r + m], [a0 + s * 0.3, r + m], [a0 + s * 0.55, r - m]]) g.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); }
  g.closePath(); g.fillStyle = c; g.fill(); circle(g, 0, 0, r * 0.62, alpha(ENG.dark, 0.35)); circle(g, 0, 0, r * 0.2, ENG.dark); seg(g, [[0, -r * 0.2], [0, -r * 0.5]], 8, alpha(ENG.dark, 0.6)); g.restore(); }

// Fatigue crack growing from (x,y) in direction ang; p 0..1 = how far along len it has grown.
export function crack(g, x, y, len, p, o = {}) { const ang = o.ang ?? 0, seed = o.seed ?? 3, n = 18, pts = [[x, y]]; let px = x, py = y;
  for (let i = 1; i <= n * clamp(p); i++) { const j = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, r = (j - Math.floor(j) - 0.5) * 0.9; px += Math.cos(ang + r) * len / n; py += Math.sin(ang + r) * len / n; pts.push([px, py]); }
  if (pts.length > 1) { seg(g, pts, 9, '#05080c'); seg(g, pts, 3, alpha(ENG.compression, 0.9)); glow(g, px, py, 40, ENG.compression, 0.6); } }

// Skyscraper (base at y). o: { floors, sway 0..1 (wind sway, bends with height), t, lit }
export function tower(g, x, y, w, h, o = {}) { const F = o.floors ?? 30, sw = (o.sway || 0) * 60 * Math.sin((o.t || 0) * 1.6), off = (v) => sw * v * v;
  const L = [], R = []; for (let i = 0; i <= 20; i++) { const v = i / 20, yy = y - v * h; L.push([x - w / 2 + off(v), yy]); R.push([x + w / 2 + off(v), yy]); }
  poly(g, [...L, ...R.reverse()], '#22303e'); R.reverse();
  for (let f = 1; f < F; f++) { const v = f / F, yy = y - v * h, ox = off(v); for (let c = 0; c < 6; c++) { const wx = x - w / 2 + ox + w * (0.1 + c * 0.14); rr(g, wx, yy - h / F * 0.7, w * 0.09, h / F * 0.5, 2); g.fillStyle = (f * 7 + c * 3) % 5 === 0 && o.lit !== false ? alpha('#ffd890', 0.85) : alpha('#5a7a96', 0.45); g.fill(); } }
  seg(g, L, 4, alpha(ENG.ink, 0.5)); seg(g, R, 4, alpha(ENG.ink, 0.5)); }

// Little reference person for scale (height h px), standing on y.
export function person(g, x, y, h, c = ENG.ink) { const r = h * 0.11; circle(g, x, y - h + r, r, c); seg(g, [[x, y - h + 2 * r], [x, y - h * 0.42]], h * 0.07, c);
  seg(g, [[x - h * 0.16, y - h * 0.66], [x, y - h * 0.74], [x + h * 0.16, y - h * 0.66]], h * 0.06, c); seg(g, [[x - h * 0.12, y], [x, y - h * 0.42], [x + h * 0.12, y]], h * 0.07, c); }
