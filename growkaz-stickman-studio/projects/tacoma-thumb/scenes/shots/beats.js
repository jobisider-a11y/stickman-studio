// Tacoma Narrows Short: 14 beats (b01..b14), every animation keyed to a spoken word via cue() (fallback: fraction of the shot).
// Layout is centred (x = 50%), headlines <= 75% of the frame wide, action inside the 15%-75% band, clear of the captions (y ~ 79%).
import { E, registerShot, veil, text, measure, rr, seg, glow, alpha, ease, prog, clamp, lerp, shake, FONTS } from '/engine/core.js';
import { ENG, ribbonBridge, deckSection, flow, wineGlass, loopIcon, textbook, arrow } from '/kits/engkit.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, bg, head, tag, card, bigX, check } from '../props/tkit.js';

const reg = (id, draw) => registerShot(id, { draw });
const BR = { x: X(CX), y: Y(0.5), w: X(0.62), b: 92, th: 330, waterY: Y(0.6) };   // bridge framing shared by the bridge beats
const bridge = (g, t, o = {}) => ribbonBridge(g, BR.x, BR.y, BR.w, { t, b: BR.b, th: BR.th, waterY: BR.waterY, ...o });
const wind = (g, t, o = {}) => flow(g, { t, n: 4, x0: -20, x1: E.W + 20, y0: Y(0.3), y1: Y(0.4), mode: 'pass', color: BLUE.ice, a: 0.45, lw: 4, speed: 380, ...o });
const zoomAt = (g, z, cx = X(CX), cy = Y(0.47)) => { g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy); };

// 1 HOOK (frame 1: twisting deck + text fully visible, X snaps over the textbook)
function hook(g, t) { bg(g, t, 0.35 + 0.15 * Math.sin(t * 7)); wind(g, t); bridge(g, t + 0.35, { twist: 0.95, freq: 2.8 });
  textbook(g, X(CX), Y(0.69), 0.72); const k = pop(t, 0.12, 0.22); if (k > 0) bigX(g, X(CX), Y(0.69), 1.35 * k);
  head(g, 'EVERYONE GETS', 0.15, 110, '#ffffff'); head(g, 'THIS WRONG', 0.225, 150, AMBER.hot, 1, { glow: 'rgba(255,138,31,.55)' }); }
reg('b01', (g, t) => hook(g, t));
export { hook };

// 2 1940 telemetry over the bridge profile, steady airflow; red pulse on "wrong"
reg('b02', (g, t, info) => { bg(g, t); wind(g, t, { n: 5, a: 0.6 }); bridge(g, t, { twist: 0.12, freq: 1.4 });
  head(g, '1940', 0.155, 160, BLUE.gold, pop(t, 0.02), { glow: 'rgba(232,196,106,.45)' }); tag(g, '40 MPH WIND', 0.235, pop(t, 0.45), 'rgba(14,52,80,.95)', 56);
  const wr = cue(info, 'wrong', 0.65); if (t > wr && t < wr + 0.35) veil(g, AMBER.red, 0.28 * (1 - (t - wr) / 0.35)); });

// 3 twisting grows: 4 MONTHS AFTER OPENING
reg('b03', (g, t, info) => { const u = ease.inOut(clamp(t / info.dur)); bg(g, t, 0.25 * u); g.save(); zoomAt(g, 1 + 0.03 * t); wind(g, t); bridge(g, t, { twist: lerp(0.12, 0.8, u), freq: 2.6 }); g.restore();
  head(g, '4 MONTHS', 0.155, 140, '#ffffff', pop(t, 0.05)); head(g, 'AFTER OPENING', 0.225, 104, BLUE.ice, pop(t, 0.25)); });

// 4 steady 40 mph gauge, then the deck splits and falls into the water
reg('b04', (g, t, info) => { const c = cue(info, 'collapsed', 0.57), d = clamp((t - c) / 1.3); bg(g, t, 0.4 + 0.3 * d);
  g.save(); if (d > 0 && d < 0.9) { const [sx, sy] = shake(t, 14 * (1 - d), 9); g.translate(sx, sy); } wind(g, t, { n: 5, a: 0.55 }); bridge(g, t, { twist: 0.9, freq: 2.9, drop: d }); g.restore();
  if (t < c) { card(g, 0.2, 'STEADY WIND', '40 MPH', pop(t, 0.05), { h: 190, w: 0.62 }); const pts = []; for (let i = 0; i <= 40; i++) pts.push([X(0.3) + i * X(0.01), Y(0.2) + 62]); }
  else head(g, 'COLLAPSED', 0.19, 150, AMBER.hot, pop(t, c), { glow: 'rgba(255,138,31,.5)' });
  if (t > c && t < c + 0.25) veil(g, '#ffffff', 0.4 * (1 - (t - c) / 0.25)); });

// 5 textbook answer: an opera note pulses at a wine glass until it shatters
reg('b05', (g, t, info) => { bg(g, t); const r = cue(info, 'resonance', 0.27), op = cue(info, 'opera', 0.44), nt = cue(info, 'note', 0.7), sh = cue(info, 'shatter', 0.79);
  head(g, 'TEXTBOOKS SAY', 0.15, 72, BLUE.ice, pop(t, 0.05)); head(g, '"RESONANCE"', 0.22, 128, BLUE.gold, pop(t, r), { glow: 'rgba(232,196,106,.45)' });
  const buzz = clamp((t - op) / Math.max(0.5, sh - op)), s = clamp((t - sh) / 0.9);
  if (t > op) { const pts = [], amp = 34 + 30 * buzz; for (let i = 0; i <= 90; i++) { const u = i / 90; pts.push([X(0.06) + u * X(0.34), Y(0.47) + Math.sin(u * 30 - t * 18) * amp * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(t * 9))]); } seg(g, pts, 7, alpha(BLUE.gold, 1 - s)); text(g, '♪', X(0.1), Y(0.4) - Math.sin(t * 4) * 12, { size: 90, color: BLUE.gold, alpha: 1 - s }); }
  wineGlass(g, X(CX), Y(0.68), 1.05, { t, buzz: t > nt - 0.3 ? 1 : buzz * 0.6, shatter: s }); if (t > sh && t < sh + 0.2) veil(g, '#ffffff', 0.45 * (1 - (t - sh) / 0.2)); });

// 6 a pulsing note vs a steady wind: NOT "RESONANCE"
reg('b06', (g, t, info) => { bg(g, t); const st = cue(info, 'steady', 0.06);
  head(g, 'NOT "RESONANCE"', 0.17, 120, AMBER.red, pop(t, 0.05), { glow: 'rgba(255,74,42,.45)' });
  const panel = (y, label, k, draw) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); rr(g, X(0.14), Y(y), X(0.72), Y(0.16), 24); g.fillStyle = 'rgba(6,18,30,.94)'; g.fill(); g.strokeStyle = alpha(BLUE.ice, 0.5); g.lineWidth = 4; g.stroke(); text(g, label, X(CX), Y(y) + 44, { size: 38, color: BLUE.ice, font: FONTS.ui, weight: 900, spacing: 2 }); g.save(); rr(g, X(0.14), Y(y), X(0.72), Y(0.16), 24); g.clip(); draw(Y(y) + Y(0.1)); g.restore(); g.restore(); };
  panel(0.29, 'A NOTE: PULSES', pop(t, 0.2), (yc) => { const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; pts.push([X(0.16) + u * X(0.68), yc + Math.sin(u * 26 - t * 12) * 48]); } seg(g, pts, 7, BLUE.gold); });
  panel(0.5, 'WIND: STEADY', pop(t, st), (yc) => flow(g, { t, n: 3, x0: X(0.16), x1: X(0.84), y0: yc - 50, y1: yc + 50, color: BLUE.ice, a: 0.95, lw: 6 }));
  const ne = pop(t, st + 0.3); if (ne > 0) { g.save(); g.translate(X(CX), Y(0.477)); g.scale(ne, ne); seg(g, [[-50, -14], [50, -14]], 10, AMBER.red); seg(g, [[-50, 14], [50, 14]], 10, AMBER.red); seg(g, [[22, -44], [-22, 44]], 10, AMBER.red); g.restore(); } });

// 7 shift to amber: steady wind hits a cross-section that twists more and more: AEROELASTIC FLUTTER
reg('b07', (g, t, info) => { bg(g, t, ease.inOut(clamp(t / 0.8))); const fb = cue(info, 'feedback', 0.45), ae = cue(info, 'aeroelastic', 0.73), amp = lerp(0.06, 0.42, ease.inOut(clamp(t / info.dur)));
  for (let i = -1; i <= 1; i++) { const off = ((t * 260 + (i + 1) * 90) % 160); arrow(g, X(0.04) + off * 0.4, Y(0.5) + i * 90, X(0.17), 0, BLUE.ice, 12); }
  deckSection(g, X(CX), Y(0.5), { kind: 'solid', s: 1.15, tilt: amp * Math.sin(t * 6), col: ENG.steel, glowCol: AMBER.hot });
  for (const sd of [-1, 1]) { g.strokeStyle = alpha(AMBER.hot, 0.6); g.lineWidth = 6; g.beginPath(); g.arc(X(CX), Y(0.5), 300, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }
  if (t < ae) head(g, 'FEEDBACK LOOP', 0.19, 110, '#ffffff', pop(t, fb));
  else { head(g, 'AEROELASTIC', 0.155, 118, '#ffffff', pop(t, ae)); head(g, 'FLUTTER', 0.235, 160, AMBER.hot, pop(t, ae + 0.12), { glow: 'rgba(255,138,31,.55)' }); } });

// 8 solid plate-girder section blocks the airflow and sheds vortices: SOLID DECK = WALL
reg('b08', (g, t, info) => { bg(g, t, 1); const th = cue(info, 'thin', 0.44), so = cue(info, 'solid', 0.55);
  const obs = { x: X(CX), y: Y(0.5), rx: 210 * 1.25, ry: 60 * 1.25 };
  flow(g, { t, n: 9, x0: -20, x1: E.W + 20, y0: Y(0.36), y1: Y(0.64), mode: 'block', obs, color: BLUE.ice, wake: AMBER.hot, a: 0.8 });
  deckSection(g, X(CX), Y(0.5), { kind: 'solid', s: 1.25, tilt: 0.04 * Math.sin(t * 5), col: ENG.steel, glowCol: AMBER.hot });
  tag(g, 'THIN + SOLID', 0.69, pop(t, th), 'rgba(120,40,8,.95)', 44);
  head(g, 'SOLID DECK', 0.155, 130, '#ffffff', pop(t, so)); head(g, '= WALL', 0.235, 150, AMBER.hot, pop(t, so + 0.12), { glow: 'rgba(255,138,31,.5)' }); });

// 9 the road tilts, catches the wind like a wing, lift twists it further: ACTS LIKE A WING
reg('b09', (g, t, info) => { bg(g, t, 1); const tl = cue(info, 'tilted', 0.1), wg = cue(info, 'wing', 0.5), lf = cue(info, 'lift', 0.64), fu = cue(info, 'further', 0.87);
  const tilt = -(0.2 * ease.inOut(prog(t, tl, tl + 0.8)) + 0.22 * ease.inOut(prog(t, lf, fu + 0.4))) + 0.02 * Math.sin(t * 7);
  const obs = { x: X(CX), y: Y(0.5), rx: 210 * 1.25, ry: 60 * 1.25 };
  flow(g, { t, n: 9, x0: -20, x1: E.W + 20, y0: Y(0.36), y1: Y(0.64), mode: 'block', obs, tilt: -tilt, color: BLUE.ice, wake: AMBER.hot, a: 0.75 });
  deckSection(g, X(CX), Y(0.5), { kind: 'solid', s: 1.25, tilt, col: ENG.steel, glowCol: AMBER.hot });
  if (t > wg) { g.save(); g.translate(X(CX), Y(0.5)); g.rotate(tilt); g.globalAlpha = 0.35 * clamp((t - wg) / 0.4); g.beginPath(); g.moveTo(-300, 0); g.bezierCurveTo(-240, -110, 120, -90, 300, 0); g.bezierCurveTo(120, 40, -240, 50, -300, 0); g.strokeStyle = BLUE.gold; g.lineWidth = 6; g.setLineDash([18, 12]); g.stroke(); g.restore(); }
  const lk = clamp((t - lf) / 0.4); if (lk > 0) { const lx = X(CX) + Math.cos(tilt) * -230, ly = Y(0.5) + Math.sin(tilt) * -230; for (let i = 0; i < 3; i++) arrow(g, lx + i * 70, ly - 40 + i * 14, 0, -(150 - i * 30) * lk * (1 + 0.1 * Math.sin(t * 10 + i)), AMBER.hot, 12); text(g, 'LIFT', lx + 70, ly - 230 * lk - 30, { size: 54, color: AMBER.hot, font: FONTS.ui, weight: 900, alpha: lk }); }
  if (t < wg) head(g, 'THE ROAD TILTS', 0.19, 110, '#ffffff', pop(t, tl));
  else { head(g, 'ACTS LIKE', 0.155, 110, '#ffffff', pop(t, wg)); head(g, 'A WING', 0.235, 160, AMBER.hot, pop(t, wg + 0.12), { glow: 'rgba(255,138,31,.55)' }); } });

// 10 feedback loop spins faster round the twisting section: TWIST -> WIND -> TWIST
reg('b10', (g, t, info) => { bg(g, t, 1); const c1 = cue(info, 'twist', 0.06), c2 = cue(info, 'wind', 0.33), c3 = cue(info, 'wind', 0.55, 1.2), c4 = cue(info, 'twist', 0.8, 1.2);
  const ang = t * 2 + t * t * 0.9, r = 250, cy = Y(0.49); loopIcon(g, X(CX), cy, r, { t: 1, speed: ang, col: AMBER.hot, lw: 18 });
  deckSection(g, X(CX), cy, { kind: 'solid', s: 0.62, tilt: (0.15 + 0.1 * t) * Math.sin(t * (6 + t * 2)), col: ENG.steel });
  const lab = (s, y, k, c) => { if (k <= 0) return; g.save(); g.translate(X(CX), y); g.scale(k, k); rr(g, -150, -42, 300, 84, 42); g.fillStyle = c; g.fill(); text(g, s, 0, 3, { size: 50, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore(); };
  lab('TWIST', cy - r - 14, Math.max(pop(t, c1), 0) * (t > c4 ? 1 + 0.12 * Math.sin((t - c4) * 20) * Math.exp(-(t - c4) * 4) : 1), AMBER.red); lab('WIND', cy + r + 14, pop(t, c2) * (t > c3 ? 1 + 0.12 * Math.sin((t - c3) * 20) * Math.exp(-(t - c3) * 4) : 1), 'rgba(14,52,80,.98)');
  const hk = pop(t, c1); if (hk > 0) { g.save(); g.translate(X(CX), Y(0.17)); g.scale(hk, hk); const sz = 92, ws = ['TWIST', 'WIND', 'TWIST'].map(w => measure(g, w, sz)), gap = 110, tot = ws.reduce((a, b) => a + b, 0) + gap * 2; let x = -tot / 2;
    ['TWIST', 'WIND', 'TWIST'].forEach((w, i) => { text(g, w, x + ws[i] / 2, 0, { size: sz, color: i === 1 ? BLUE.ice : '#ffffff', stroke: 12, strokeColor: 'rgba(0,4,10,.95)' }); x += ws[i]; if (i < 2) { arrow(g, x + 18, 0, gap - 36, 0, AMBER.hot, 9); x += gap; } }); g.restore(); } });

// 11 every cycle adds energy: hangers glow amber then red and snap: RUNAWAY ENERGY
reg('b11', (g, t, info) => { const sn = cue(info, 'snapped', 0.78), en = cue(info, 'energy', 0.36), s = clamp((t - sn) / 0.7), st = ease.in(clamp(t / sn)); bg(g, t, 1);
  g.save(); if (s > 0 && s < 1) { const [sx, sy] = shake(t, 18 * (1 - s), 11); g.translate(sx, sy); } zoomAt(g, 1.06); wind(g, t, { color: '#ffd0a0', a: 0.35 }); bridge(g, t, { twist: 0.75 + 0.25 * st, freq: 3.1, stress: 0.3 + 0.7 * st, snap: s }); g.restore();
  const bw = X(0.7), bx = X(CX) - bw / 2, by = Y(0.665), cyc = Math.floor(t * 3.1 / Math.PI), fill = clamp(Math.min(t, sn) / sn) * (0.92 + 0.08 * Math.sin(t * 6.2));
  text(g, 'ENERGY IN THE STEEL', X(CX), by - 46, { size: 34, color: alpha('#ffe0c0', 0.9), font: FONTS.ui, weight: 900, spacing: 2 }); rr(g, bx, by - 20, bw, 40, 20); g.fillStyle = 'rgba(40,12,4,.9)'; g.fill();
  rr(g, bx, by - 20, Math.max(40, bw * fill), 40, 20); g.fillStyle = fill > 0.8 ? AMBER.red : AMBER.hot; g.fill(); if (cyc % 2 === 0 && t < sn) glow(g, bx + bw * fill, by, 60, '#ffd0a0', 0.4);
  head(g, 'RUNAWAY', 0.155, 130, '#ffffff', pop(t, Math.min(0.1, en))); head(g, 'ENERGY', 0.235, 160, AMBER.hot, pop(t, en), { glow: 'rgba(255,138,31,.55)' });
  if (t > sn && t < sn + 0.3) veil(g, '#ffffff', 0.55 * (1 - (t - sn) / 0.3)); });

// 12 snap to blue: solid girder crossed out vs open truss with clean cyan airflow: OPEN TRUSS FIX
reg('b12', (g, t, info) => { bg(g, t); const md = cue(info, 'modern', 0.1), op = cue(info, 'open', 0.43), th = cue(info, 'through', 0.87);
  const o1 = { x: X(CX), y: Y(0.35), rx: 210 * 0.72, ry: 60 * 0.72 }; g.save(); g.globalAlpha = 0.7; flow(g, { t, n: 5, x0: X(0.1), x1: X(0.9), y0: Y(0.3), y1: Y(0.4), mode: 'block', obs: o1, color: alpha(BLUE.ice, 0.7), wake: AMBER.hot, a: 0.6, lw: 3 }); g.restore();
  deckSection(g, X(CX), Y(0.35), { kind: 'solid', s: 0.72, tilt: 0.06 * Math.sin(t * 6), col: alpha(ENG.steel, 0.8) }); const kx = pop(t, md + 0.2); if (kx > 0) bigX(g, X(CX), Y(0.35), 1.1 * kx);
  text(g, 'SOLID GIRDER', X(CX), Y(0.425), { size: 34, color: alpha(BLUE.text, 0.75), font: FONTS.ui, weight: 900, spacing: 2 });
  const tk = pop(t, op); if (tk > 0) { g.save(); g.globalAlpha = clamp(tk); flow(g, { t, n: 5, x0: X(0.08), x1: X(0.92), y0: Y(0.515), y1: Y(0.635), mode: 'pass', obs: {}, color: BLUE.cyan, a: 0.95, lw: 5, speed: 520 });
    deckSection(g, X(CX), Y(0.54), { kind: 'truss', s: 0.8, col: BLUE.ice }); text(g, 'OPEN TRUSS', X(CX), Y(0.665), { size: 34, color: BLUE.cyan, font: FONTS.ui, weight: 900, spacing: 2 }); g.restore(); }
  const ck = pop(t, th); if (ck > 0) check(g, X(0.83), Y(0.575), 0.9 * ck);
  head(g, 'OPEN TRUSS FIX', 0.17, 120, BLUE.cyan, pop(t, op), { glow: 'rgba(61,224,255,.45)' }); });

// 13 a steady breeze streams past, the twist starts again: WRONG SHAPE · STEADY BREEZE
reg('b13', (g, t, info) => { const ju = cue(info, 'just', 0.55), wr = cue(info, 'wrong', 0.7), sb = cue(info, 'steady', 0.88), u = ease.inOut(prog(t, wr, info.dur)); bg(g, t, 0.15 + 0.45 * u);
  wind(g, t, { n: 6, y0: Y(0.28), y1: Y(0.42), a: 0.6 }); bridge(g, t, { twist: 0.05 + 0.8 * u, freq: 2.8, phase: -0.35 });
  if (t < ju) { head(g, 'NO HURRICANE', 0.155, 120, '#ffffff', pop(t, 0.1)); head(g, 'NEEDED', 0.235, 140, BLUE.ice, pop(t, 0.25)); }
  else { head(g, 'WRONG SHAPE', 0.155, 130, AMBER.hot, pop(t, wr), { glow: 'rgba(255,138,31,.5)' }); head(g, 'STEADY BREEZE', 0.235, 120, '#ffffff', pop(t, sb)); } });

// 14 hard snap back to the hook frame (seamless replay loop)
reg('b14', (g, t) => hook(g, t));
