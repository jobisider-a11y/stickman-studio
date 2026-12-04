// Test frames for the talk-down Short. h01: hook (cockpit, both pilots out). p01: amber panic beat.
import { E, V, registerShot, layer, veil, text, rr, seg, circle, glow, alpha, linGrad, rng, FONTS } from '/engine/core.js';
import { drawFigure, POSES, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { cockpit, pilotSeat, pilotX } from '../sets/cockpit.js';
import { PAX, PILOT } from '../cast.js';
const SLUMP = { ...POSES.sit, head: [46, -132], sh: [16, -130], eF: [26, -92], hF: [30, -50], eB: [20, -92], hB: [24, -52] };
function mask(g, x, y0, len, t, ph) { const sw = Math.sin(t * 2 + ph) * 10; seg(g, [[x, y0], [x + sw, y0 + len]], 4, '#cfd8e0'); rr(g, x + sw - 22, y0 + len, 44, 34, 10); g.fillStyle = '#f2c21a'; g.fill(); }
function big(g, s, y, size, color, glowC) { text(g, s, E.W * 0.45, E.H * y, { size, color, font: FONTS.title, weight: 700, stroke: size * 0.14, strokeColor: 'rgba(0,4,10,.95)', glow: glowC ? 34 : 0, glowColor: glowC }); }
function mockCaption(g, words, hi) { let x = E.W / 2; text(g, words, x, E.H * 0.79, { size: 72, color: '#ffffff', font: FONTS.title, weight: 700, stroke: 12, strokeColor: '#000' }); }

registerShot('h01', { draw(g, t) {
  const cam = { z: 1.06 + 0.02 * t, x: 0, y: 0 };
  const { GY, M } = cockpit(g, t, cam, { warn: 1, outside: 'night', mood: 'night' });
  const x = pilotX(), s = V(1.5, 1.6), blink = true;
  layer(g, cam, 1, (g) => {
    const S2 = 2.15, ax = E.W * 0.2, bx = E.W * 0.47, px = E.W * 0.7;
    for (const [mx, ph] of [[ax - 30, 0], [ax + 60, 1.3], [bx - 20, 2.1], [bx + 70, 0.7]]) mask(g, mx, E.H * 0.36, 150 + (ph * 40) % 60, t, ph);
    pilotSeat(g, bx, GY, S2 * 0.9, M); drawFigure(g, { x: bx, y: GY, s: S2 * 0.9, facing: 1, outfit: PILOT, pose: SLUMP, expr: 'sleepy', blink, dim: 0.3, shadow: false });
    pilotSeat(g, ax, GY, S2, M); drawFigure(g, { x: ax, y: GY, s: S2, facing: 1, outfit: PILOT, pose: SLUMP, expr: 'sleepy', blink, rim: { color: '#ff9a3a', dir: [1, -0.4], w: 5 }, shadow: false });
    drawFigure(g, { x: px, y: GY, s: S2 * 1.08, facing: -1, outfit: PAX, pose: POSES.phone, expr: 'shocked', look: [-1, 0], rim: { color: '#9af2ff', dir: [-1, -0.3], w: 5 }, shadow: false });
    FX.rings(g, px - 60, GY - 400, t, { count: 3, r0: 50, r1: 260, color: '#9af2ff', a: 0.75, w: 6, speed: 1.2 });
  });
  const f = 0.5 + 0.5 * Math.sin(t * 9); veil(g, '#ff7a1a', 0.1 + 0.1 * f);                            // master warning pulse
  rr(g, E.W * 0.08, E.H * 0.33, 330, 70, 12); g.fillStyle = alpha('#ff3a2a', 0.55 + 0.4 * f); g.fill(); text(g, 'MASTER WARNING', E.W * 0.08 + 165, E.H * 0.33 + 36, { size: 34, color: '#fff', font: FONTS.ui, weight: 900 });
  g.fillStyle = linGrad(g, 0, 0, 0, E.H * 0.34, ['rgba(1,6,12,.92)', 'rgba(1,6,12,0)']); g.fillRect(0, 0, E.W, E.H * 0.34);
  big(g, 'BOTH PILOTS', 0.17, 118, '#ffffff'); big(g, 'ARE OUT', 0.245, 150, '#ff8a1f', 'rgba(255,138,31,.55)');
  text(g, '30,000 FT', E.W * 0.45, E.H * 0.3, { size: 44, color: '#9af2ff', font: FONTS.ui, weight: 900 });
  mockCaption(g, 'IF BOTH PILOTS PASSED');
} });

registerShot('p01', { draw(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a0f04', '#5a2208', '#1a0802']); g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.45, E.H * 0.5, E.W, '#ff7a1a', 0.25);
  bigFace(g, E.W * 0.45, E.H * 0.5, 250, { outfit: PAX, expr: 'scared', look: [0.2, -0.3], rimColor: '#ffb040', rimSide: -1 });
  for (const [dx, dy] of [[-300, -120], [290, -60], [-270, 60]]) { g.beginPath(); g.moveTo(E.W * 0.45 + dx, E.H * 0.5 + dy - 30); g.quadraticCurveTo(E.W * 0.45 + dx + 18, E.H * 0.5 + dy, E.W * 0.45 + dx, E.H * 0.5 + dy + 12); g.quadraticCurveTo(E.W * 0.45 + dx - 18, E.H * 0.5 + dy, E.W * 0.45 + dx, E.H * 0.5 + dy - 30); g.fillStyle = '#9ad8f0'; g.fill(); }
  // ATC instruction card
  rr(g, E.W * 0.07, E.H * 0.15, E.W * 0.76, 150, 22); g.fillStyle = 'rgba(8,20,30,.92)'; g.fill(); g.strokeStyle = '#9af2ff'; g.lineWidth = 4; g.stroke();
  text(g, 'ATC', E.W * 0.45, E.H * 0.15 + 38, { size: 30, color: '#9af2ff', font: FONTS.ui, weight: 900 });
  text(g, 'DESCEND 10,000  |  HDG 270', E.W * 0.45, E.H * 0.15 + 95, { size: 50, color: '#ffffff', font: FONTS.ui, weight: 900 });
  // jagged panic waveform
  const r = rng(4), y0 = E.H * 0.7, pts = []; for (let i = 0; i <= 60; i++) { const xx = E.W * 0.07 + i * (E.W * 0.76 / 60); pts.push([xx, y0 + (r() - 0.5) * (i % 7 < 3 ? 160 : 60)]); }
  seg(g, pts, 6, '#ffb040'); glow(g, E.W * 0.45, y0, 400, '#ff7a1a', 0.2);
  rr(g, E.W * 0.45 - 170, E.H * 0.3, 340, 80, 14); g.fillStyle = '#ff3a2a'; g.fill(); text(g, 'STATIC / OVERLAP', E.W * 0.45, E.H * 0.3 + 41, { size: 34, color: '#fff', font: FONTS.ui, weight: 900 });
  mockCaption(g, 'KEYS THE MIC LATE, RAMBLES');
} });
