// The Citicorp Short: 21 beats (b01..b21). Every animation is keyed to a spoken word via cue(), with a fallback fraction.
// Layout: everything centred on X(0.5); headlines in the 0.12-0.26 band, subjects in 0.28-0.74, captions sit at 0.79.
import { E, registerShot, text, rr, seg, circle, ring, poly, glow, alpha, linGrad, veil, ease, prog, clamp, lerp, mix, FONTS } from '/engine/core.js';
import { drawFigure, POSES, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { LEM, STUDENT, WELDER, WORKER, WORKER2, WORKER3 } from '../cast.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, fadeIn, bg, head, tag, label, panel, scanline, nightSky, windStreaks, flashAt, skylineNY, citicorp, sparks,
  planView, windArrow, check, bigX, qmark, joint, hurricane, coastMap, calendar, magazine, calcSheet, lockBadge, loadBar } from '../props/citikit.js';

const reg = (id, draw) => registerShot(id, { draw });
const GROUND = 0.745;                                      // street level for full-tower shots
function push(g, k, fx, fy) { g.translate(fx, fy); g.scale(k, k); g.translate(-fx, -fy); }
function topShade(g, h = 0.32, a = 0.85) { g.fillStyle = linGrad(g, 0, 0, 0, Y(h), [`rgba(2,8,16,${a})`, `rgba(2,8,16,${a * 0.7})`, 'rgba(2,8,16,0)']); g.fillRect(0, 0, E.W, Y(h)); }
function street(g, y, night = true) { g.fillStyle = night ? '#060b12' : '#3a4450'; g.fillRect(-E.W, y, E.W * 3, E.H); seg(g, [[-E.W, y], [E.W * 2, y]], 4, alpha(night ? BLUE.ice : '#ffffff', 0.25));
  for (let x = 60; x < E.W; x += 240) { FX.lampPost(g, x, y + 4, 200, { color: night ? '#0d151e' : '#2a3240', on: night, light: '#ffd59a', a: 0.16 }); } }

// ---------- the storm hook (b01, reused by the loop beat b21) ----------
function stormTower(g, t, o = {}) {
  const fl = flashAt(t, o.strikes ?? [0.0, 2.7]), by = Y(GROUND);
  nightSky(g, t, { amber: 0.35 + 0.15 * Math.sin(t * 5) });
  if (fl > 0) { FX.lightning(g, { seed: 9 + Math.floor(t * 2) % 3, x1: X(0.18), y1: 0, x2: X(0.3), y2: Y(0.55), a: fl, w: 5 }); }
  g.save(); push(g, (o.z ?? 1) + 0.025 * t, X(CX), by);
  skylineNY(g, by, { seed: 21, color: '#08111b', lit: 0.18, h: 0.9 });
  const tw = citicorp(g, X(CX), by, 0.72, { t, sway: o.sway ?? 1, swayRate: 2.3, lit: 0.42, xray: o.xray ?? (0.18 + 0.12 * Math.sin(t * 7)), stress: 1, hotAll: true, rim: '#ffb070' });
  street(g, by); g.restore();
  FX.rain(g, t, { count: 380, angle: 0.32, speed: 2600, len: 60, color: '#c8dcff', a: 0.36, w: 1.6 });
  windStreaks(g, t, { count: 34, a: 0.3, y0: Y(0.3), y1: Y(0.7), speed: 1700 });
  veil(g, '#ff7a1a', 0.06 + 0.07 * (0.5 + 0.5 * Math.sin(t * 8)));
  if (fl > 0) veil(g, '#dfe8ff', 0.45 * fl, 'lighter');
  g.fillStyle = linGrad(g, 0, 0, 0, Y(0.3), ['rgba(1,4,10,.92)', 'rgba(1,4,10,0)']); g.fillRect(0, 0, E.W, Y(0.3));
  return tw;
}
// 1 HOOK: tower swaying in a night storm, braces glowing, text fully visible at frame 0
reg('b01', (g, t, info) => { stormTower(g, t); head(g, '59 STORIES', 0.125, 120, '#ffffff'); head(g, 'ONE FLAW', 0.2, 150, AMBER.hot, 1 + 0.03 * Math.sin(t * 8), { glow: AMBER.glow });
  const k = pop(t, cue(info, 'hidden', 0.55)); tag(g, 'MANHATTAN', CX, 0.265, k, 'rgba(10,30,44,.9)', 34, { line: alpha(BLUE.ice, 0.6), color: BLUE.ice }); });

// 2 a student's question: hoodie student with a sketch of the tower, big ? pops
reg('b02', (g, t, info) => { bg(g, t, 0, { scroll: 20 }); const by = Y(0.7), a = cue(info, 'question', 0.3);
  g.save(); g.globalAlpha = 0.5; citicorp(g, X(CX), Y(0.74), 0.62, { t, xray: 0.6, night: true, lit: 0.1, church: false, rim: BLUE.ice }); g.restore();
  veil(g, '#04101c', 0.45); glow(g, X(CX), by - 300, 420, BLUE.ice, 0.18);
  rr(g, X(CX) - 250, by - 10, 500, 30, 10); g.fillStyle = '#1a3048'; g.fill();                                          // desk
  rr(g, X(CX) - 40, by - 34, 150, 26, 4); g.fillStyle = '#eef6fa'; g.fill(); seg(g, [[X(CX) + 10, by - 30], [X(CX) + 30, by - 14], [X(CX) + 70, by - 30]], 3, '#3da5ff');
  drawFigure(g, { x: X(CX) - 60, y: by + 10, s: 2.3, facing: 1, outfit: STUDENT, pose: t > a ? POSES.pointUp : POSES.think, expr: t > a ? 'surprised' : 'thinking', blink: true, rim: { color: BLUE.ice, dir: [-1, -0.4], w: 6 }, shadow: false });
  const k = pop(t, a, 0.4); if (k > 0) { g.save(); g.translate(X(CX) + 120, Y(0.36)); g.scale(k, k); qmark(g, 0, 0, 1, AMBER.hot, t); g.restore(); }
  head(g, "A STUDENT'S", 0.15, 104, '#ffffff', pop(t, cue(info, "student's", 0.05))); head(g, 'QUESTION', 0.225, 140, AMBER.hot, pop(t, a), { glow: AMBER.glow }); });

// 3 1978: the engineering triumph, daytime skyline, tilt up the tower, height dimension
reg('b03', (g, t, info) => { const by = Y(GROUND), u = ease.inOut(prog(t, 0, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2f5f86', '#8fc0de', '#f4d9a8']); g.fillRect(0, 0, E.W, E.H); FX.sun(g, X(0.18), Y(0.2), 60, '#fff6e0', '#ffd59a', 3);
  FX.clouds(g, { y: Y(0.1), h: Y(0.25), count: 8, a: 0.25 });
  g.save(); g.translate(0, lerp(-60, 40, u)); skylineNY(g, by, { seed: 33, color: '#5a7088', lit: 0, h: 1 });
  const tw = citicorp(g, X(CX), by, 0.72, { t, night: false, church: true, rim: '#ffffff' });
  glow(g, X(CX) - 60, tw.top + 80, 200, '#fff6e0', 0.35 + 0.2 * Math.sin(t * 3)); street(g, by, false);
  const kd = fadeIn(t, cue(info, 'engineering', 0.6), 0.6); if (kd > 0) { const x = X(CX) + tw.W / 2 + 70; g.save(); g.globalAlpha = kd; seg(g, [[x, by], [x, lerp(by, tw.top, kd)]], 5, '#ffffff');
    for (const yy of [by, tw.top]) seg(g, [[x - 20, yy], [x + 20, yy]], 5, '#ffffff'); g.restore(); text(g, '915 FT', x, lerp(by, tw.top, 0.5), { size: 40, color: '#ffffff', font: FONTS.ui, weight: 900, stroke: 6, strokeColor: '#1a2a3a', alpha: kd }); }
  g.restore();
  tag(g, 'NEW YORK · 1978', CX, 0.27, pop(t, cue(info, 'nineteen', 0.05)), 'rgba(8,24,38,.88)', 36, { color: BLUE.gold });
  head(g, 'CITICORP', 0.13, 128, '#ffffff', pop(t, cue(info, 'citicorp', 0.25))); head(g, 'CENTER', 0.2, 112, '#ffffff', pop(t, cue(info, 'center', 0.3)));
  const kt = pop(t, cue(info, 'triumph', 0.75)); if (kt > 0) { tag(g, 'ENGINEERING TRIUMPH', CX, 0.665, kt, 'rgba(232,196,106,.95)', 40, { color: '#1a1206' }); for (let i = 0; i < 18; i++) FX.sparkle(g, X(0.2 + 0.6 * ((i * 0.37) % 1)), Y(0.3 + 0.35 * ((i * 0.61) % 1)), 18, '#fff6d0', 0.6 * (0.5 + 0.5 * Math.sin(t * 6 + i)) * kt); } });

// 4 the stilts: zoom on the base, church under the floating corner
reg('b04', (g, t, info) => { const by = Y(0.7), k = 1.02 + 0.03 * t;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a9cc0', '#b8d8ea', '#e8d2b0']); g.fillRect(0, 0, E.W, E.H);
  g.save(); push(g, k, X(CX), by); skylineNY(g, by, { seed: 41, color: '#7a90a6', lit: 0, h: 1.6 });
  const tw = citicorp(g, X(CX), by, 1.9, { t, night: false, church: true, rim: '#ffffff' }); street(g, by, false);
  const ks = fadeIn(t, cue(info, 'stilts', 0.35), 0.4), cx = X(CX), ys = by - tw.SH / 2;
  if (ks > 0) { glow(g, cx, ys, 160, BLUE.ice, 0.4 * ks); g.save(); g.globalAlpha = ks; g.strokeStyle = BLUE.ice; g.lineWidth = 6; g.setLineDash([16, 10]); g.lineDashOffset = -t * 40; rr(g, cx - tw.W * 0.1, tw.yb - 10, tw.W * 0.2, tw.SH + 14, 8); g.stroke(); g.restore(); }
  const kc = fadeIn(t, cue(info, 'church', 0.65), 0.4); if (kc > 0) { const chx = tw.R - 10; g.save(); g.globalAlpha = kc; g.strokeStyle = BLUE.gold; g.lineWidth = 6; g.beginPath(); g.arc(chx, by - 80, 150, 0, Math.PI * 2); g.stroke(); g.restore(); }
  // corner overhang hatch
  const kh = fadeIn(t, cue(info, 'corner', 0.85), 0.4); if (kh > 0) { g.save(); g.globalAlpha = kh * 0.8; for (let i = 0; i < 8; i++) seg(g, [[tw.R - 180 + i * 24, tw.yb + 6], [tw.R - 140 + i * 24, tw.yb + 60]], 4, AMBER.hot); g.restore(); }
  g.restore(); topShade(g, 0.34);
  head(g, 'STILTS IN', 0.14, 112, '#ffffff', pop(t, cue(info, 'stilts', 0.35))); head(g, 'THE MIDDLE', 0.21, 124, BLUE.ice, pop(t, cue(info, 'stilts', 0.35) + 0.15), { glow: 'rgba(154,242,255,.5)' });
  tag(g, '4 STILTS', 0.5, 0.29, pop(t, cue(info, 'four', 0.25)), 'rgba(8,24,38,.9)', 36, { color: BLUE.ice });
  tag(g, 'A CHURCH KEEPS ITS CORNER', CX, 0.335, pop(t, cue(info, 'church', 0.65)), 'rgba(232,196,106,.95)', 34, { color: '#1a1206' }); });

// 5 plan view: the standard checks, wind straight at each wall
reg('b05', (g, t, info) => { bg(g, t, 0, { scroll: 14 }); scanline(g, t); const a = cue(info, 'wind', 0.15), b = cue(info, 'head', 0.75);
  panel(g, X(0.12), Y(0.29), X(0.76), Y(0.42), { title: 'PLAN VIEW · FROM ABOVE' });
  planView(g, X(CX), Y(0.505), 380, { t, headOn: clamp((t - a) / 1.6) });
  if (t > b) for (let i = 0; i < 4; i++) { const ang = i * Math.PI / 2, k = pop(t, b + i * 0.12); if (k > 0) check(g, X(CX) - Math.cos(ang) * 330, Y(0.505) - Math.sin(ang) * 330 + (i % 2 ? 0 : 0), 0.7 * k); }
  head(g, 'STANDARD CHECK:', 0.15, 92, '#ffffff', pop(t, cue(info, 'standard', 0.05))); head(g, 'WIND HEAD-ON', 0.22, 120, BLUE.ice, pop(t, b - 0.3), { glow: 'rgba(154,242,255,.5)' }); });

// 6 the student's angle: a corner arrow lights amber
reg('b06', (g, t, info) => { const a = cue(info, 'corners', 0.5), b = cue(info, 'angle', 0.75); bg(g, t, 0.75 * ease.inOut(prog(t, a - 0.6, b))); scanline(g, t, 0.04);
  panel(g, X(0.12), Y(0.29), X(0.76), Y(0.42), { title: 'WIND AT AN ANGLE?', color: mix(BLUE.ice, AMBER.hot, prog(t, a - 0.4, a)) });
  g.save(); g.globalAlpha = 1 - 0.7 * prog(t, a - 0.5, a); planView(g, X(CX), Y(0.505), 380, { t, headOn: 1 }); g.restore();
  g.save(); g.globalAlpha = prog(t, a - 0.5, a); planView(g, X(CX), Y(0.505), 380, { t, angle: clamp((t - a + 0.2) / 0.7), hot: prog(t, b, b + 0.4) }); g.restore();
  const k = pop(t, b + 0.1); if (k > 0) { g.save(); g.translate(X(CX), Y(0.505)); g.rotate(-Math.PI / 4); text(g, '45°', 300, -40, { size: 54 * k, color: AMBER.hot, font: FONTS.ui, weight: 900, stroke: 8, strokeColor: '#100401' }); g.restore(); }
  head(g, 'ANGLE WIND', 0.15, 116, '#ffffff', pop(t, cue(info, 'wind', 0.25))); head(g, 'CHECK', 0.225, 150, AMBER.hot, pop(t, a), { glow: AMBER.glow }); });

// 7 LeMessurier re-runs the numbers at his desk
reg('b07', (g, t, info) => { bg(g, t, 0.2); const by = Y(0.7), cx = X(CX), a = cue(info, 'william', 0.3), m = cue(info, 'math', 0.8);
  FX.lightCone(g, cx + 160, Y(0.3), { angle: Math.PI * 0.62, spread: 0.7, len: 760, color: '#ffe2a8', a: 0.2 });
  seg(g, [[cx + 220, by - 20], [cx + 180, Y(0.33)], [cx + 140, Y(0.32)]], 8, '#2a3a4c'); circle(g, cx + 140, Y(0.32), 26, '#ffe2a8'); glow(g, cx + 140, Y(0.32) + 10, 120, '#ffe2a8', 0.5);   // desk lamp
  rr(g, cx - 330, by - 14, 660, 34, 10); g.fillStyle = '#1c2c3c'; g.fill(); rr(g, cx - 300, by + 20, 28, 220, 6); g.fill(); rr(g, cx + 272, by + 20, 28, 220, 6); g.fill();
  calcSheet(g, cx + 60, by - 120, 0.26, { reveal: clamp((t - 0.2) / 1.6), t }); calcSheet(g, cx + 190, by - 110, 0.22, { reveal: clamp((t - m) / 0.8), t });
  for (let i = 0; i < 5; i++) { const ph = ((t * 0.7 + i * 0.21) % 1); if (t > m) { g.save(); g.globalAlpha = 1 - ph; text(g, ['Σ M', 'σ ↑', '× 1.4', 'F 45°', 'P / A'][i], cx - 200 + i * 110, Y(0.45) - ph * 180, { size: 44, color: AMBER.hot, font: FONTS.serif, weight: 700, italic: true }); g.restore(); } }
  drawFigure(g, { x: cx - 150, y: by + 210, s: 2.4, facing: 1, outfit: LEM, pose: t > m ? POSES.handsOnHead : POSES.think, expr: t > m ? 'shocked' : 'thinking', blink: true, rim: { color: '#ffe2a8', dir: [1, -0.5], w: 6 }, shadow: false });
  head(g, 'WILLIAM', 0.13, 96, '#ffffff', pop(t, a)); head(g, 'LeMESSURIER', 0.2, 118, BLUE.gold, pop(t, a + 0.25), { glow: 'rgba(232,196,106,.5)' });
  tag(g, 'CHIEF ENGINEER', CX, 0.27, pop(t, cue(info, 'chief', 0.05)), 'rgba(8,24,38,.9)', 34, { color: BLUE.ice }); });

// 8 the load on some braces jumps about 40%
reg('b08', (g, t, info) => { const j = cue(info, 'jumped', 0.4), f = cue(info, 'forty', 0.75), v = 1 + 0.4 * ease.outBack(prog(t, j, j + 0.9)); bg(g, t, 0.85 * prog(t, j, j + 0.8));
  const cx = X(CX), by = Y(0.7);
  g.save(); g.globalAlpha = 0.9; citicorp(g, cx - 230, by, 0.36, { t, xray: 1, stress: prog(t, j, j + 0.8), hotAll: t > j, night: true, lit: 0.1, church: false }); g.restore();
  loadBar(g, cx + 170, by, 150, Y(0.38), v, t, { max: 1.6 });
  label(g, 'BRACE LOAD', cx + 170, by + 44, { size: 30, color: '#ffffff' });
  const k = pop(t, f, 0.4); if (k > 0) { g.save(); g.translate(cx, Y(0.215)); g.scale(k, k); text(g, '+40%', 0, 0, { size: 200, color: AMBER.hot, font: FONTS.title, weight: 700, stroke: 24, strokeColor: '#100401', glow: 40, glowColor: AMBER.glow }); g.restore(); }
  head(g, 'THE LOAD JUMPED', 0.12, 90, '#ffffff', pop(t, cue(info, 'load', 0.1))); tag(g, 'ABOUT', CX, 0.29, pop(t, f - 0.2), 'rgba(16,4,1,.85)', 30, { color: AMBER.hot }); });

// 9 WORSE: during construction (steel frame rising, crane)
reg('b09', (g, t, info) => { bg(g, t, 1); const cx = X(CX), by = Y(0.72), c = cue(info, 'construction', 0.5), rise = ease.out(prog(t, 0, info.dur)) ;
  veil(g, '#ffffff', 0.5 * (1 - prog(t, 0, 0.25)), 'lighter');
  const W = 300, Hf = 560 + 200 * rise; for (let i = 0; i <= 6; i++) seg(g, [[cx - W / 2 + i * W / 6, by], [cx - W / 2 + i * W / 6, by - Hf]], 8, alpha('#c8d4de', 0.85));
  for (let y = by; y > by - Hf; y -= 46) seg(g, [[cx - W / 2, y], [cx + W / 2, y]], 6, alpha('#c8d4de', 0.7));
  for (let k = 0; k < 4; k++) { const y1 = by - k * 140; seg(g, [[cx - W / 2, y1 - 140], [cx, y1], [cx + W / 2, y1 - 140]], 6, alpha(AMBER.hot, 0.8)); }
  const top = by - Hf; seg(g, [[cx + 60, top], [cx + 60, top - 260]], 12, '#ffd24a'); seg(g, [[cx - 300, top - 240], [cx + 320, top - 240]], 12, '#ffd24a');            // crane
  const hx = cx - 180 + 60 * Math.sin(t * 1.2); seg(g, [[hx, top - 240], [hx, top - 80]], 3, '#ffd24a'); rr(g, hx - 50, top - 80, 100, 26, 4); g.fillStyle = '#c8d4de'; g.fill();
  for (let i = 0; i < 3; i++) drawFigure(g, { x: cx - 120 + i * 120, y: by - 46 * (2 + i * 3), s: 0.9, facing: i % 2 ? -1 : 1, outfit: WELDER, pose: POSES.reach, expr: 'neutral', shadow: false, rim: { color: AMBER.hot, dir: [0, -1], w: 3 } });
  street(g, by, true); head(g, 'WORSE.', 0.17, 190, AMBER.hot, pop(t, 0, 0.25) * (1 + 0.02 * Math.sin(t * 10)), { glow: AMBER.glow });
  tag(g, 'DURING CONSTRUCTION', CX, 0.265, pop(t, c), 'rgba(16,4,1,.88)', 38, { color: '#ffffff', line: alpha(AMBER.hot, 0.7) }); });

// 10 BOLTS, NOT WELDS: the joint close-up swaps
reg('b10', (g, t, info) => { bg(g, t, 1); const b = cue(info, 'bolted', 0.4), w = cue(info, 'welded', 0.75), k = ease.inOut(prog(t, b - 0.2, b + 0.4));
  joint(g, X(CX), Y(0.55), 0.95, { t, bolt: k, strain: 0.4 * prog(t, w, w + 0.6) });
  const kw = pop(t, cue(info, 'critical', 0.05)); tag(g, 'WELDED', 0.3, 0.3, kw, alpha('#2a6a4a', 1 - 0.65 * k), 40, { color: alpha('#ffffff', 1 - 0.5 * k) });
  if (t > w) { const u = prog(t, w, w + 0.25); seg(g, [[X(0.3) - 120, Y(0.3)], [X(0.3) - 120 + 240 * u, Y(0.3)]], 8, AMBER.red); }
  tag(g, 'BOLTED', 0.7, 0.3, pop(t, b) * (1 + 0.05 * Math.sin(t * 10)), AMBER.red, 40);
  head(g, 'BOLTS,', 0.14, 140, '#ffffff', pop(t, b)); head(g, 'NOT WELDS', 0.215, 130, AMBER.hot, pop(t, w), { glow: AMBER.glow }); });

// 11 a change made without him knowing: change order stamped, engineer away
reg('b11', (g, t, info) => { bg(g, t, 0.9); const c = cue(info, 'change', 0.1), wk = cue(info, 'without', 0.5), cx = X(CX);
  g.save(); g.translate(cx, Y(0.415)); g.rotate(-0.04); g.scale(0.85, 0.85); rr(g, -300, -260, 600, 520, 12); g.fillStyle = '#f2ede2'; g.fill();
  text(g, 'CHANGE ORDER', 0, -190, { size: 56, color: '#141414', font: FONTS.serif, weight: 700 }); seg(g, [[-250, -150], [250, -150]], 3, '#2a2a2a');
  text(g, 'BRACE JOINTS:', -240, -90, { size: 36, color: '#2a2a2a', font: FONTS.ui, weight: 900, align: 'left' });
  text(g, 'WELDED', -240, -30, { size: 40, color: '#888', font: FONTS.ui, weight: 900, align: 'left' }); seg(g, [[-245, -30], [-75, -30]], 5, AMBER.red);
  text(g, 'BOLTED', -40, -30, { size: 40, color: '#141414', font: FONTS.ui, weight: 900, align: 'left' });
  for (let i = 0; i < 5; i++) seg(g, [[-240, 40 + i * 30], [240 - (i % 2) * 90, 40 + i * 30]], 5, alpha('#3a3a3a', 0.4));
  const ks = pop(t, c + 0.2, 0.18); if (ks > 0) { g.save(); g.translate(120, 170); g.rotate(-0.22); g.scale(2 - ks, 2 - ks); g.globalAlpha = Math.min(1, ks); rr(g, -180, -55, 360, 110, 12); g.strokeStyle = '#c0281c'; g.lineWidth = 10; g.stroke();
    text(g, 'APPROVED', 0, 4, { size: 62, color: '#c0281c', font: FONTS.ui, weight: 900, spacing: 3 }); g.restore(); }
  g.restore();
  const ke = fadeIn(t, wk, 0.5); if (ke > 0) { g.save(); g.globalAlpha = ke; drawFigure(g, { x: cx, y: Y(0.755), s: 1.45, facing: 1, outfit: LEM, pose: POSES.stand, expr: 'neutral', blink: true, dim: 0.5, shadow: false, rim: { color: BLUE.ice, dir: [-1, 0], w: 4 } });
    text(g, '?', cx + 90, Y(0.755) - 330, { size: 110, color: BLUE.ice, font: FONTS.title, weight: 700 }); g.restore(); }
  head(g, 'WITHOUT', 0.13, 116, '#ffffff', pop(t, wk)); head(g, 'HIM KNOWING', 0.2, 124, AMBER.hot, pop(t, cue(info, 'knowing', 0.8)), { glow: AMBER.glow }); });

// 12 by his own estimate: storm, overloaded joints flash, tower sways hard
reg('b12', (g, t, info) => { const s = cue(info, 'storm', 0.3), d = cue(info, 'down', 0.75);
  stormTower(g, t + 3, { strikes: [s + 3, s + 4.6], sway: 1.2 + 0.6 * prog(t, s, d), xray: 0.55 + 0.4 * prog(t, s, d), z: 1.0 });
  tag(g, 'BY HIS OWN MATH', CX, 0.27, pop(t, cue(info, 'estimate', 0.05)), 'rgba(16,4,1,.88)', 36, { color: AMBER.hot, line: alpha(AMBER.hot, 0.7) });
  head(g, 'A STORM COULD', 0.125, 96, '#ffffff', pop(t, s)); head(g, 'BRING IT DOWN', 0.2, 120, AMBER.red, pop(t, d - 0.2) * (1 + 0.03 * Math.sin(t * 12)), { glow: 'rgba(255,74,42,.6)' }); });

// 13 about once every sixteen years: the calendar flips to 16
reg('b13', (g, t, info) => { bg(g, t, 1); const a = cue(info, 'once', 0.05), b = cue(info, 'years', 0.75), u = prog(t, a, b), n = Math.max(1, Math.min(16, Math.floor(1 + u * 15.99))), fl = (u * 15) % 1;
  calendar(g, X(CX), Y(0.5), 1.25, n, { t, flip: n < 16 ? fl : 0, top: n >= 16 ? AMBER.red : '#5a6670' });
  if (n >= 16) { glow(g, X(CX), Y(0.5), 420, AMBER.red, 0.35); FX.rings(g, X(CX), Y(0.5), t, { count: 3, r0: 260, r1: 520, color: AMBER.hot, a: 0.6, w: 6 }); }
  head(g, 'ABOUT 1 IN 16', 0.14, 120, '#ffffff', pop(t, a)); head(g, 'YEARS', 0.215, 150, AMBER.hot, pop(t, b - 0.1), { glow: AMBER.glow });
  tag(g, 'HIS OWN ESTIMATE', CX, 0.29, pop(t, a + 0.3), 'rgba(16,4,1,.88)', 34, { color: AMBER.hot }); });

// 14 no citywide panic: a normal morning street under the tower
reg('b14', (g, t, info) => { const by = Y(0.72);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a6a90', '#a8cce2', '#f0dcb8']); g.fillRect(0, 0, E.W, E.H); FX.clouds(g, { y: Y(0.08), h: Y(0.2), count: 7, a: 0.25 });
  skylineNY(g, by, { seed: 51, color: '#6a8098', lit: 0, h: 1.3 }); citicorp(g, X(CX), by, 0.62, { t, night: false, rim: '#ffffff' }); street(g, by, false);
  const people = [[WORKER, 0, 1], [WORKER2, 0.3, -1], [WORKER3, 0.55, 1], [WORKER, 0.8, -1], [WORKER2, 0.15, 1]];
  people.forEach(([of, ph, dir], i) => { const x = ((ph * E.W * 1.4 + dir * t * 120) % (E.W * 1.4) + E.W * 1.4) % (E.W * 1.4) - E.W * 0.2;
    drawFigure(g, { x, y: by + 34 + i * 7, s: 1.1, facing: dir, outfit: of, pose: walkPose(t * 7 + i * 1.3), expr: 'neutral', blink: true, shadow: true }); });
  const k = pop(t, cue(info, 'panic', 0.6)); if (k > 0) { bigX(g, X(CX), Y(0.47), 1.4 * k, alpha(AMBER.red, 0.9)); }
  topShade(g, 0.3, 0.75); head(g, 'NO CITYWIDE', 0.13, 110, '#ffffff', pop(t, cue(info, 'nobody', 0.05))); head(g, 'PANIC', 0.21, 160, AMBER.red, pop(t, cue(info, 'panic', 0.6)), { glow: 'rgba(255,74,42,.5)' }); });

// 15 night shift: crews weld plates over ~200 joints (tower -> joint close-up -> tower with counter)
reg('b15', (g, t, info) => { const w = cue(info, 'welding', 0.35), j = cue(info, 'joints', 0.8), by = Y(GROUND), D = info.dur;
  if (t < w || t > j - 0.15) {
    nightSky(g, t, { amber: 0.1 }); FX.stars(g, t, { count: 80, area: [0, 0, E.W, E.H * 0.4] });
    const wp = t < w ? 0.12 * prog(t, 0, w) : lerp(0.15, 1, ease.inOut(prog(t, j - 0.15, D - 0.2)));
    g.save(); skylineNY(g, by, { seed: 21, color: '#08111b', lit: 0.08 }); citicorp(g, X(CX), by, 0.72, { t, xray: 0.95, weld: wp, lit: 0.08, rim: BLUE.ice }); street(g, by); g.restore();
    if (t > j - 0.15) { const n = Math.round(200 * ease.out(prog(t, j - 0.15, D - 0.3))); g.save(); g.translate(X(CX), Y(0.705)); rr(g, -230, -50, 460, 100, 50); g.fillStyle = 'rgba(4,16,28,.92)'; g.fill(); g.strokeStyle = BLUE.gold; g.lineWidth = 4; g.stroke();
      text(g, `~${n} JOINTS`, 0, 4, { size: 58, color: BLUE.gold, font: FONTS.ui, weight: 900 }); g.restore(); }
  } else {
    bg(g, t, 0.1); const p = prog(t, w, j - 0.2); joint(g, X(CX), Y(0.56), 0.9, { t, bolt: 1, plate: p });
    FX.lightCone(g, X(CX), Y(0.26), { angle: Math.PI / 2, spread: 0.9, len: 900, color: '#ffe2a8', a: 0.1 });
    tag(g, 'THICK STEEL PLATES', CX, 0.29, pop(t, cue(info, 'plates', 0.6) ), 'rgba(232,196,106,.95)', 36, { color: '#1a1206' });
  }
  head(g, 'NIGHT SHIFT', 0.13, 116, '#ffffff', pop(t, cue(info, 'night', 0.1))); head(g, 'WELDS', 0.21, 156, BLUE.gold, pop(t, w), { glow: 'rgba(232,196,106,.6)' }); });

// 16 storm on the radar: Hurricane Ella heads up the coast, the feared track points at New York
reg('b16', (g, t, info) => { bg(g, t, 0.85); const h = cue(info, 'hurricane', 0.1), c = cue(info, 'coast', 0.8), b = { x: X(0.1), y: Y(0.28), w: X(0.8), h: Y(0.46) };
  coastMap(g, b, t, { amber: 1, real: lerp(0.0, 0.47, ease.inOut(prog(t, 0, info.dur))), fear: ease.out(prog(t, h + 0.3, c + 0.3)), name: t > h ? 'HURRICANE ELLA' : null, stormR: b.w * 0.15 });
  label(g, 'SEPT 1978', X(0.85) - 40, b.y + 46, { size: 26, color: AMBER.hot, align: 'right' });
  head(g, 'STORM ON', 0.13, 120, '#ffffff', pop(t, h)); head(g, 'THE RADAR', 0.21, 138, AMBER.hot, pop(t, h + 0.2), { glow: AMBER.glow }); });

// 17 the fix held, and the storm turned out to sea
reg('b17', (g, t, info) => { const f = cue(info, 'fix', 0.1), s = cue(info, 'sea', 0.8), am = 1 - prog(t, f, s), b = { x: X(0.1), y: Y(0.28), w: X(0.8), h: Y(0.46) };
  bg(g, t, 0.85 * am); coastMap(g, b, t, { amber: am, real: lerp(0.47, 1, ease.inOut(prog(t, 0.2, s + 0.3))), fear: 1 - prog(t, f, f + 0.8), name: 'ELLA', cityColor: mix(BLUE.good, AMBER.red, am), stormR: b.w * 0.15 });
  const k = pop(t, f + 0.15, 0.4); lockBadge(g, X(CX), Y(0.42), 0.8, k * (1 - 0.6 * prog(t, s - 0.6, s)));
  head(g, 'THE FIX HELD', 0.135, 110, BLUE.good, pop(t, f), { glow: 'rgba(95,255,176,.45)' });
  head(g, 'TURNED OUT TO SEA', 0.21, 86, '#ffffff', pop(t, cue(info, 'storm', 0.5))); });

// 18 the public didn't learn the full story for seventeen years (1978 -> 1995)
reg('b18', (g, t, info) => { bg(g, t, 0, { scroll: 30 }); const p = cue(info, 'public', 0.15), s = cue(info, 'seventeen', 0.6), u = prog(t, p, s), yr = Math.round(lerp(1978, 1995, ease.inOut(u)));
  const km = ease.out(prog(t, s - 0.3, s + 0.4)); magazine(g, X(CX), lerp(Y(1.3), Y(0.52), km), 0.82, { t, rot: lerp(0.3, -0.05, km) });
  g.save(); g.globalAlpha = 1 - km; text(g, String(yr), X(CX), Y(0.46), { size: 230, color: BLUE.ice, font: FONTS.title, weight: 700, stroke: 20, strokeColor: '#04101c', glow: 30, glowColor: 'rgba(154,242,255,.5)' }); g.restore();
  head(g, 'SECRET FOR', 0.13, 112, '#ffffff', pop(t, p)); head(g, '17 YEARS', 0.21, 150, BLUE.gold, pop(t, s), { glow: 'rgba(232,196,106,.55)' }); });

// 19 the scariest failures aren't always bad math: the calculation checks out
reg('b19', (g, t, info) => { bg(g, t, 0); const m = cue(info, 'math', 0.65), cx = X(CX);
  calcSheet(g, cx, Y(0.5), 0.95, { t, reveal: clamp(t / Math.max(0.6, m)), check: prog(t, m, m + 0.3) });
  head(g, 'NOT BAD MATH', 0.14, 120, '#ffffff', pop(t, cue(info, 'bad', 0.55))); tag(g, 'THE MATH CHECKED OUT', CX, 0.215, pop(t, m), 'rgba(8,24,38,.9)', 34, { color: BLUE.good }); });

// 20 it's the assumptions nobody checks: the head-on note turns red, the tower locks
reg('b20', (g, t, info) => { const a = cue(info, 'assumptions', 0.12), c = cue(info, 'checks', 0.4), l = cue(info, 'late', 0.85), cx = X(CX), z = 1 + 0.25 * ease.inOut(prog(t, a, c));
  bg(g, t, 0.6 * prog(t, a, c) * (1 - prog(t, l, l + 0.3)));
  g.save(); push(g, z, cx, Y(0.62)); calcSheet(g, cx, Y(0.5), 0.95, { t, reveal: 1, check: 1, flaw: prog(t, a, c + 0.4) }); g.restore();
  const k = pop(t, l, 0.35); if (k > 0) { veil(g, '#04101c', 0.55 * k); lockBadge(g, cx, Y(0.48), 1, k); }
  head(g, 'CHECK YOUR', 0.13, 120, '#ffffff', pop(t, a)); head(g, 'ASSUMPTIONS', 0.21, 126, t > l ? BLUE.good : AMBER.hot, pop(t, c), { glow: t > l ? 'rgba(95,255,176,.5)' : AMBER.glow }); });

// 21 snap back to the storm hook (loops into b01)
reg('b21', (g, t) => { stormTower(g, t, { strikes: [0.0] }); head(g, '59 STORIES', 0.125, 120, '#ffffff'); head(g, 'ONE FLAW', 0.2, 150, AMBER.hot, 1, { glow: AMBER.glow }); });
