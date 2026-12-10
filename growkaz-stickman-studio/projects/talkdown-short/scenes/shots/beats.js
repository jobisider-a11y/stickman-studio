// The Talk-Down: 17 beats (ids b01..b17). Every animation is keyed to a spoken word via cue(), with a fallback fraction,
// so the same code works before and after the voiceover is transcribed.
import { E, V, registerShot, layer, veil, text, rr, seg, circle, ring, poly, glow, alpha, linGrad, ease, prog, clamp, lerp, FONTS } from '/engine/core.js';
import { drawFigure, POSES, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cockpit, pilotSeat } from '../sets/cockpit.js';
import { PAX, PILOT } from '../cast.js';
import { T, camAt } from '../templates.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, bg, head, tag, wave, bubble, mic, yoke, tower, ear, pause, compass, planeIcon, check, bigX, finger, caravan } from '../props/talkkit.js';

const SLUMP = { ...POSES.sit, head: [46, -132], sh: [16, -130], eF: [26, -92], hF: [30, -50], eB: [20, -92], hB: [24, -52] };
function mask(g, x, y0, len, t, ph) { const sw = Math.sin(t * 2 + ph) * 10; seg(g, [[x, y0], [x + sw, y0 + len]], 4, '#cfd8e0'); rr(g, x + sw - 22, y0 + len, 44, 34, 10); g.fillStyle = '#f2c21a'; g.fill(); }
function cockpitScene(g, t, o = {}) {           // the hook set: slumped pilots, swaying masks, passenger on the radio, amber pulse
  const cam = { z: (o.z ?? 1.34) + 0.015 * t, x: 30, y: 70 }, { GY, M } = cockpit(g, t, cam, { warn: 1, outside: 'night', mood: 'night' });
  const S2 = 2.15, ax = X(0.17), bx = X(0.43), px = X(0.66);
  layer(g, cam, 1, (g) => {
    for (const [mx, ph] of [[ax - 30, 0], [ax + 60, 1.3], [bx - 20, 2.1], [bx + 70, 0.7]]) mask(g, mx, Y(0.36), 150 + (ph * 40) % 60, t, ph);
    pilotSeat(g, bx, GY, S2 * 0.9, M); drawFigure(g, { x: bx, y: GY, s: S2 * 0.9, facing: 1, outfit: PILOT, pose: SLUMP, expr: 'sleepy', blink: true, dim: 0.3, shadow: false });
    pilotSeat(g, ax, GY, S2, M); drawFigure(g, { x: ax, y: GY, s: S2, facing: 1, outfit: PILOT, pose: SLUMP, expr: 'sleepy', blink: true, rim: { color: '#ff9a3a', dir: [1, -0.4], w: 5 }, shadow: false });
    if (!o.empty) { drawFigure(g, { x: px, y: GY, s: S2 * 1.25, facing: -1, outfit: PAX, pose: POSES.phone, expr: 'shocked', look: [-1, 0], rim: { color: BLUE.ice, dir: [-1, -0.3], w: 6 }, shadow: false });
      FX.rings(g, px - 70, GY - 470, t, { count: 3, r0: 50, r1: 280, color: BLUE.ice, a: 0.75, w: 6, speed: 1.2 }); }
  });
  veil(g, '#ff7a1a', 0.08 + 0.1 * (0.5 + 0.5 * Math.sin(t * 9)));
  g.fillStyle = linGrad(g, 0, 0, 0, Y(0.36), ['rgba(1,6,12,.92)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, Y(0.36));
}
const reg = (id, draw) => registerShot(id, { draw });

// 1 HOOK (frame 1: text fully visible, motion from t=0)
reg('b01', (g, t) => { cockpitScene(g, t); head(g, 'BOTH PILOTS', 0.17, 118, '#ffffff'); head(g, 'ARE OUT', 0.245, 150, AMBER.hot, 1, { glow: 'rgba(255,138,31,.55)' }); text(g, '30,000 FT', X(CX), Y(0.3), { size: 46, color: BLUE.ice, font: FONTS.ui, weight: 900 }); });
// 2 push-in on the passenger with a headset, radio arc down to a tower
reg('b02', (g, t, info) => { bg(g, t, 0.25 + 0.1 * Math.sin(t * 6)); const k = 1 + 0.04 * t, fx = X(0.36), fy = Y(0.42);
  g.save(); g.translate(fx, fy); g.scale(k, k); bigFace(g, 0, 0, 230, { outfit: PAX, expr: 'shocked', look: [0.6, 0.3], rimColor: BLUE.ice, rimSide: -1 });
  g.strokeStyle = '#2a2e34'; g.lineWidth = 26; g.beginPath(); g.arc(0, -20, 250, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); rr(g, -280, -60, 56, 110, 24); g.fillStyle = '#2a2e34'; g.fill(); rr(g, 224, -60, 56, 110, 24); g.fill(); seg(g, [[250, 40], [120, 170]], 10, '#2a2e34'); circle(g, 116, 174, 16, '#2a2e34'); g.restore();
  const tx = X(0.72), ty = Y(0.7), a = cue(info, 'radio', 0.2); tower(g, tx, ty, 0.7, BLUE.ice, t);
  const u = clamp((t - a) / 1.2); if (u > 0) { g.save(); g.setLineDash([18, 14]); g.lineDashOffset = -t * 60; g.strokeStyle = BLUE.ice; g.lineWidth = 6; g.beginPath(); g.moveTo(fx + 130, fy + 170); g.quadraticCurveTo(X(0.75), Y(0.5), lerp(fx + 130, tx, u), lerp(fy + 170, ty - 250, u)); g.stroke(); g.restore(); }
  head(g, 'A TALK-DOWN', 0.17, 120, BLUE.ice, pop(t, cue(info, 'talk-down', 0.4)), { glow: 'rgba(154,242,255,.5)' }); });
// 3 yoke crossed out vs glowing mic
reg('b03', (g, t, info) => { bg(g, t); const a = cue(info, 'nothing', 0.5); yoke(g, X(0.22), Y(0.47), 1.1, BLUE.text); const kx = pop(t, a); if (kx > 0) bigX(g, X(0.22), Y(0.47), 1.1 * kx);
  mic(g, X(0.62), Y(0.53), 1.3, BLUE.ice, 0.3 + 0.3 * clamp((t - a) / 0.5)); head(g, "IT'S NOT", 0.18, 100, '#ffffff', pop(t, a)); head(g, 'THE FLYING', 0.25, 120, BLUE.gold, pop(t, a + 0.15)); });
// 4 split telemetry: sim horizon + radar/wave, 0 FLIGHT HOURS
reg('b04', (g, t, info) => { bg(g, t); const pw = X(0.38), ph = Y(0.26), y0 = Y(0.36);
  for (const [px, kind] of [[X(0.04), 'sim'], [X(0.46), 'atc']]) { rr(g, px, y0, pw, ph, 24); g.fillStyle = 'rgba(8,24,38,.95)'; g.fill(); g.strokeStyle = alpha(BLUE.ice, 0.6); g.lineWidth = 4; g.stroke();
    g.save(); rr(g, px, y0, pw, ph, 24); g.clip();
    if (kind === 'sim') { const r = Math.sin(t * 1.3) * 0.25, cx = px + pw / 2, cy = y0 + ph / 2; g.translate(cx, cy); g.rotate(r); g.fillStyle = '#2a7ab0'; g.fillRect(-pw, -ph, pw * 2, ph); g.fillStyle = '#7a4a2a'; g.fillRect(-pw, 0, pw * 2, ph); seg(g, [[-pw, 0], [pw, 0]], 4, '#fff'); g.rotate(-r); seg(g, [[-80, 0], [-25, 0], [-12, 18], [12, 18], [25, 0], [80, 0]], 8, '#ffd45a'); }
    else { const cx = px + pw / 2, cy = y0 + ph * 0.95; for (let k = 1; k <= 4; k++) { g.strokeStyle = alpha(BLUE.ice, 0.35); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, k * ph * 0.22, Math.PI, 0); g.stroke(); } const a = Math.PI + ((t * 1.5) % Math.PI); seg(g, [[cx, cy], [cx + Math.cos(a) * ph * 0.9, cy + Math.sin(a) * ph * 0.9]], 4, BLUE.ice); wave(g, px + 30, y0 + ph * 0.35, pw - 60, 30, t, { lw: 4 }); }
    g.restore(); text(g, kind === 'sim' ? 'SIMULATOR' : 'RADIO', px + pw / 2, y0 + ph + 40, { size: 34, color: alpha(BLUE.text, 0.8), font: FONTS.ui, weight: 900 }); }
  const k = pop(t, cue(info, 'zero', 0.35)); if (k > 0) { g.save(); g.translate(X(CX), Y(0.2)); g.scale(k, k); rr(g, -300, -70, 600, 140, 70); g.fillStyle = AMBER.hot; g.fill(); text(g, '0 FLIGHT HOURS', 0, 4, { size: 70, color: '#fff', font: FONTS.title, weight: 700 }); g.restore(); } });
// 5 a hand presses a button cleanly: check
reg('b05', (g, t, info) => { bg(g, t); const a = cue(info, 'button', 0.45), press = ease.inOut(prog(t, a - 0.4, a)) * (1 - ease.inOut(prog(t, a + 0.3, a + 0.6)));
  const bx = X(0.42), by = Y(0.56); rr(g, bx - 150, by - 40, 300, 120, 24); g.fillStyle = '#0d2236'; g.fill(); circle(g, bx, by + 20, 70, '#1c3a56'); circle(g, bx, by + 12 + press * 10, 60, press > 0.5 || t > a ? '#3de0ff' : '#5a7a96'); if (t > a) glow(g, bx, by + 20, 200, '#3de0ff', 0.4);
  finger(g, bx, by - 50 - (1 - press) * 120, 1, 0); const k = pop(t, a + 0.1); if (k > 0) check(g, X(0.7), Y(0.36), 1.3 * k);
  head(g, 'EASY TO PRESS', 0.18, 110, '#ffffff', pop(t, a)); });
// 6 shift to amber: panic pulse swallows the speech bubble
reg('b06', (g, t, info) => { const a = cue(info, 'panic', 0.35); bg(g, t, ease.inOut(prog(t, 0, Math.max(0.4, a)))); const cx = X(CX), cy = Y(0.48), u = clamp((t - a) / 1.2);
  bubble(g, cx, cy, 170, 1 - ease.in(u), '#eef6fa'); if (t > a - 0.1) { for (let i = 0; i < 3; i++) { const r = (60 + ((t - a) * 420 + i * 120) % 420); g.save(); g.beginPath(); for (let k = 0; k <= 48; k++) { const an = k / 48 * Math.PI * 2, rr2 = r + (k % 2 ? 26 : -26) * (1 - r / 500); g.lineTo(cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2); } g.closePath(); g.strokeStyle = alpha(AMBER.red, 0.9 * (1 - r / 480)); g.lineWidth = 8; g.stroke(); g.restore(); } }
  head(g, 'PANIC ON', 0.18, 110, '#ffffff', pop(t, a)); head(g, 'THE RADIO', 0.255, 130, AMBER.hot, pop(t, a + 0.15), { glow: 'rgba(255,138,31,.5)' }); });
// 7 ATC instruction card typed on, incoming wave
reg('b07', (g, t, info) => { bg(g, t, 1); const a = cue(info, 'descend', 0.15), b = cue(info, 'zero', 0.8), s1 = 'DESCEND 10,000  |  HDG 270', n = Math.round(s1.length * clamp((t - a) / Math.max(0.5, b - a)));
  rr(g, X(0.05), Y(0.2), X(0.78), 190, 26); g.fillStyle = 'rgba(6,18,30,.94)'; g.fill(); g.strokeStyle = BLUE.ice; g.lineWidth = 5; g.stroke();
  text(g, 'ATC', X(CX), Y(0.2) + 46, { size: 38, color: BLUE.ice, font: FONTS.ui, weight: 900 }); text(g, s1.slice(0, n), X(CX), Y(0.2) + 122, { size: 56, color: '#ffffff', font: FONTS.ui, weight: 900 });
  tower(g, X(0.2), Y(0.7), 0.8, BLUE.ice, t); wave(g, X(0.3), Y(0.55), X(0.5), 70, t, { reveal: clamp((t - a) / 1.0), color: BLUE.ice }); });
// 8 scared face, jagged waveform, STATIC/OVERLAP then LATE / RAMBLING / FROZEN
reg('b08', (g, t, info) => { bg(g, t, 1); const fx = X(CX), fy = Y(0.5);
  bigFace(g, fx, fy, 230, { outfit: PAX, expr: 'scared', look: [0.2, -0.3], rimColor: '#ffb040', rimSide: -1, tilt: Math.sin(t * 20) * 0.02 });
  for (const [dx, dy] of [[-280, -110], [270, -50], [-250, 60]]) { const yy = fy + dy + ((t * 40) % 30); g.beginPath(); g.moveTo(fx + dx, yy - 30); g.quadraticCurveTo(fx + dx + 18, yy, fx + dx, yy + 12); g.quadraticCurveTo(fx + dx - 18, yy, fx + dx, yy - 30); g.fillStyle = '#9ad8f0'; g.fill(); }
  wave(g, X(0.05), Y(0.69), X(0.78), 80, t, { panic: 1, color: '#ffb040', seed: 4 });
  const l = cue(info, 'late', 0.35), r = cue(info, 'rambles', 0.6), f = cue(info, 'freezes', 0.8);
  if (t < l) tag(g, 'STATIC / OVERLAP', CX, 0.27, pop(t, 0.05), AMBER.red, 42);
  tag(g, 'LATE', 0.14, 0.27, pop(t, l), AMBER.red, 44); tag(g, 'RAMBLING', 0.42, 0.27, pop(t, r), AMBER.red, 44); tag(g, 'FROZEN', 0.71, 0.27, pop(t, f), '#3a7ab0', 44); });
// 9 exterior: the jet sails on, nobody flying it
reg('b09', (g, t, info) => { T.sky(g, t, info, { tpl: 'sky', mood: 'night', noMoon: true, deckY: 0.85, plane: { x: 0.3, x1: 0.55, y: 0.48, s: 0.7, contrail: 0.8 } }, camAt({ z: [1.0, 1.05] }, t, info.dur)); veil(g, '#ff7a1a', 0.14);
  head(g, 'NOBODY IS', 0.18, 100, '#ffffff', pop(t, cue(info, 'nobody', 0.5))); head(g, 'FLYING IT', 0.255, 130, AMBER.hot, pop(t, cue(info, 'flying', 0.6)), { glow: 'rgba(255,138,31,.5)' }); });
// 10 snap to blue: 3 RULES, then rule 1 LISTEN FIRST (ear + pause, then calm wave)
function rule(g, n, title, k) { if (k <= 0) return; g.save(); g.translate(X(CX), Y(0.2)); g.scale(k, k); circle(g, -X(0.36), 0, 62, BLUE.gold); text(g, String(n), -X(0.36), 4, { size: 80, color: '#05121f', font: FONTS.title, weight: 700 }); text(g, title, X(0.06), 0, { size: 92, color: '#ffffff', font: FONTS.title, weight: 700, stroke: 12, strokeColor: 'rgba(0,4,10,.9)' }); g.restore(); }
reg('b10', (g, t, info) => { bg(g, t); const one = cue(info, 'one', 0.35), key = cue(info, 'key', 0.75);
  if (t < one) { head(g, '3 RULES', 0.3, 170, BLUE.gold, pop(t, 0.05), { glow: 'rgba(232,196,106,.4)' }); return; }
  rule(g, 1, 'LISTEN FIRST', pop(t, one)); ear(g, X(0.24), Y(0.45), 1.3, BLUE.text); pause(g, X(0.58), Y(0.45), 1.1, t < key ? BLUE.gold : alpha(BLUE.gold, 0.25));
  if (t > key) wave(g, X(0.08), Y(0.63), X(0.7), 50, t, { reveal: clamp((t - key) / 0.8), color: '#4ade80' }); });
// 11 rule 2: KEEP IT SHORT, tangle collapses into WHO / WHERE / NEED blocks
reg('b11', (g, t, info) => { bg(g, t); rule(g, 2, 'KEEP IT SHORT', pop(t, cue(info, 'short', 0.1)));
  const w = cue(info, 'who', 0.35), fade = 1 - clamp((t - w + 0.3) / 0.4); if (fade > 0) { const pts = []; for (let i = 0; i < 80; i++) pts.push([X(0.1) + i * X(0.0085) + Math.sin(i * 1.7) * 40, Y(0.45) + Math.sin(i * 0.9 + t * 3) * 90 + Math.cos(i * 2.3) * 40]); g.globalAlpha = fade; seg(g, pts, 5, alpha(BLUE.text, 0.6)); g.globalAlpha = 1; }
  [['WHO', 'who', 0.35], ['WHERE', 'where', 0.5], ['WHAT YOU NEED', 'need', 0.7]].forEach(([s, wd, fr], i) => { const k = pop(t, cue(info, wd, fr)); if (k <= 0) return; g.save(); g.translate(X(CX), Y(0.36 + i * 0.12)); g.scale(k, k); rr(g, -X(0.36), -60, X(0.72), 120, 22); g.fillStyle = 'rgba(14,42,66,.95)'; g.fill(); g.strokeStyle = BLUE.ice; g.lineWidth = 4; g.stroke(); text(g, s, 0, 4, { size: 64, color: '#ffffff', font: FONTS.title, weight: 700 }); g.restore(); }); });
// 12 rule 3: FLY FIRST, AVIATE -> NAVIGATE -> COMMUNICATE
reg('b12', (g, t, info) => { bg(g, t); rule(g, 3, 'FLY FIRST', pop(t, cue(info, 'fly', 0.1)));
  { const av = cue(info, 'aviate', 0.55), a = 1 - clamp((t - av + 0.2) / 0.3); if (a > 0) { g.save(); g.globalAlpha = a; const cx = X(CX), cy = Y(0.48);
    seg(g, [[X(0.06), cy + 40], [X(0.8), cy + 40]], 4, alpha(BLUE.ice, 0.5)); g.translate(cx, cy); g.rotate(0.28 * Math.cos(t * 2.2) * Math.exp(-t * 0.9)); planeIcon(g, 0, 0, 2.4, BLUE.gold); g.restore();
    text(g, 'WINGS LEVEL', X(CX), Y(0.6), { size: 52, color: alpha(BLUE.text, 0.85 * a), font: FONTS.ui, weight: 900 }); } }
  [['AVIATE', 'aviate', 0.55, (x, y, k) => planeIcon(g, x, y, 1.0 * k, BLUE.gold)], ['NAVIGATE', 'navigate', 0.7, (x, y, k) => compass(g, x, y, 0.9 * k, BLUE.ice, Math.sin(t * 2) * 0.4)], ['COMMUNICATE', 'communicate', 0.85, (x, y, k) => wave(g, x - 90 * k, y, 180 * k, 30, t, { lw: 5 })]]
    .forEach(([s, wd, fr, icon], i) => { const k = pop(t, cue(info, wd, fr)), y = Y(0.37 + i * 0.13); if (k <= 0) return; icon(X(0.17), y, k); text(g, `${i + 1}. ${s}`, X(0.33), y + 4, { size: 66 * k, color: i === 0 ? BLUE.gold : '#ffffff', font: FONTS.title, weight: 700, align: 'left' }); if (i < 2) seg(g, [[X(0.17), y + 70], [X(0.17), y + Y(0.13) - 70]], 5, alpha(BLUE.ice, 0.5 * k)); }); });
// 13 2022 · FLORIDA: stylised map, Bahamas -> Palm Beach track, Caravan
const FL = [[0.06, 0.4], [0.3, 0.38], [0.36, 0.41], [0.42, 0.47], [0.47, 0.56], [0.52, 0.64], [0.55, 0.72], [0.52, 0.75], [0.46, 0.72], [0.4, 0.64], [0.37, 0.55], [0.33, 0.49], [0.27, 0.47], [0.2, 0.46], [0.06, 0.48]];
reg('b13', (g, t, info) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#04121e', '#0a2a40', '#04121e']); g.fillRect(0, 0, E.W, E.H); poly(g, FL.map(([a, b]) => [X(a), Y(b)]), '#16384f'); seg(g, [...FL, FL[0]].map(([a, b]) => [X(a), Y(b)]), 4, alpha(BLUE.ice, 0.7));
  circle(g, X(0.5), Y(0.6), 12, BLUE.gold); text(g, 'PALM BEACH', X(0.5) - 20, Y(0.6) - 40, { size: 32, color: BLUE.gold, font: FONTS.ui, weight: 900, align: 'right' });
  const u = ease.inOut(clamp(t / info.dur)), px = lerp(X(0.8), X(0.53), u), py = lerp(Y(0.66), Y(0.6), u); g.save(); g.setLineDash([16, 12]); seg(g, [[X(0.8), Y(0.66)], [px, py]], 4, BLUE.ice); g.restore(); g.save(); g.translate(px, py); g.scale(-1, 1); planeIcon(g, 0, 0, 0.4, '#ffffff'); g.restore();
  g.save(); g.translate(X(0.42), Y(0.28)); g.scale(-1, 1); caravan(g, 0, 0, 0.62, { t, pitch: 0.03 }); g.restore(); head(g, '2022 · FLORIDA', 0.17, 100, '#ffffff', pop(t, cue(info, 'twenty', 0.3))); });
// 14 calm glideslope onto the centerline: 0 HOURS -> LANDED
reg('b14', (g, t, info) => { bg(g, t); const GY = Y(0.68), P0 = [X(0.02), Y(0.38)], TD = [X(0.4), GY], S = 0.6;
  rr(g, X(0.3), GY - 4, X(0.8), 26, 4); g.fillStyle = '#1c2a36'; g.fill(); for (let x = X(0.3) + 14; x < X(0.36); x += 18) seg(g, [[x, GY + 2], [x, GY + 18]], 6, '#e8eef2');
  for (let x = X(0.42); x < E.W; x += 90) seg(g, [[x, GY + 10], [x + 45, GY + 10]], 5, '#e8eef2'); seg(g, [[0, GY + 22], [E.W, GY + 22]], 3, alpha(BLUE.ice, 0.35));
  g.save(); g.setLineDash([16, 12]); seg(g, [P0, TD], 5, alpha('#4ade80', 0.85)); g.restore(); circle(g, TD[0], TD[1], 10, '#4ade80'); glow(g, TD[0], TD[1], 60, '#4ade80', 0.35);
  text(g, '3° GLIDE PATH', X(0.03), Y(0.62), { size: 34, color: alpha('#4ade80', 0.9), font: FONTS.ui, weight: 900, align: 'left' });
  const land = cue(info, 'instruction', 0.75), u = ease.inOut(clamp(t / Math.max(1, land))), roll = ease.out(clamp((t - land) / 1.6));
  const wx = u < 1 ? lerp(P0[0], TD[0], u) : TD[0] + roll * X(0.07), wy = u < 1 ? lerp(P0[1], TD[1], u) : GY, flare = clamp((u - 0.85) / 0.15);
  caravan(g, wx - 40 * S, wy - 122 * S, S, { t, pitch: 0.02 + 0.06 * flare * (1 - roll) }); if (t > land && t < land + 0.5) glow(g, wx, GY, 80, '#ffffff', 0.4 * (1 - (t - land) / 0.5));
  tower(g, X(0.76), GY - 4, 0.5, BLUE.ice, t); for (let k = 0; k < 3; k++) { const r = 30 + ((t * 70 + k * 40) % 120); g.strokeStyle = alpha('#4ade80', 0.9 * (1 - r / 150)); g.lineWidth = 5; g.beginPath(); g.arc(X(0.76), GY - 250, r, Math.PI * 0.75, Math.PI * 1.25); g.stroke(); }
  head(g, '0 HOURS', 0.17, 110, '#ffffff', pop(t, cue(info, 'zero', 0))); head(g, '→ LANDED', 0.245, 120, '#4ade80', pop(t, land), { glow: 'rgba(74,222,128,.4)' }); });
// 15 cockpit controls dimmed: NOT THE CONTROLS
reg('b15', (g, t, info) => { cockpitScene(g, t, { empty: true, z: 1.1 }); veil(g, '#020810', 0.55); yoke(g, X(CX), Y(0.55), 1.6, alpha(BLUE.text, 0.35)); const k = pop(t, cue(info, 'controls', 0.7)); if (k > 0) bigX(g, X(CX), Y(0.55), 1.5 * k, alpha(AMBER.red, 0.85));
  head(g, 'NOT THE', 0.18, 100, '#ffffff', pop(t, cue(info, "isn't", 0.6))); head(g, 'CONTROLS', 0.255, 130, BLUE.gold, k); });
// 16 punch card: PANIC ON THE MIC with an amber spike
reg('b16', (g, t, info) => { const a = cue(info, 'panic', 0.25); bg(g, t, 0.35 * ease.out(clamp((t - a) / 0.3))); mic(g, X(CX), Y(0.47), 1.3, t > a ? AMBER.hot : BLUE.ice, 0.5);
  wave(g, X(0.05), Y(0.64), X(0.78), 110, t, { panic: t > a ? 1 : 0.1, color: t > a ? AMBER.red : BLUE.ice, seed: 9 }); if (t > a && t < a + 0.25) veil(g, '#ffffff', 0.5 * (1 - (t - a) / 0.25));
  head(g, 'PANIC', 0.17, 150, AMBER.hot, pop(t, a), { glow: 'rgba(255,138,31,.55)' }); head(g, 'ON THE MIC', 0.255, 110, '#ffffff', pop(t, a + 0.12)); });
// 17 hard snap back to the cockpit at 30,000 FT (loops into b01)
reg('b17', (g, t) => { cockpitScene(g, t + 0.0); head(g, '30,000 FT', 0.21, 130, BLUE.ice, 1, { glow: 'rgba(154,242,255,.4)' }); });
export { cockpitScene };
