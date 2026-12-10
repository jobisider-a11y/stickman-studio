// sets/flightdeck.js: front-facing airliner flight deck, camera at the instrument panel looking back at the crew.
// Symmetric about the frame centre. flightdeck(g, t, o) -> { cx }. o: { warn (0..1 amber alarm), pax (bool), z (zoom) }
import { E, rr, seg, circle, poly, glow, alpha, linGrad } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
export const CAPTAIN = { top: 'suit', color: '#e9eef2', head: 'none' };
export const PAXH = { top: 'hoodie', color: '#d64a33', head: 'none' };
const W = () => E.W, H = () => E.H;
function headset(g, x, y, r, tilt = 0, mic = true) { g.save(); g.translate(x, y); g.rotate(tilt);
  g.strokeStyle = '#2b3036'; g.lineWidth = r * 0.13; g.beginPath(); g.arc(0, -r * 0.05, r * 1.08, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  for (const s of [-1, 1]) { rr(g, s * r * 1.02 - r * 0.2, -r * 0.3, r * 0.4, r * 0.62, r * 0.18); g.fillStyle = '#2b3036'; g.fill(); rr(g, s * r * 1.02 - r * 0.12, -r * 0.22, r * 0.24, r * 0.46, r * 0.1); g.fillStyle = '#3d454e'; g.fill(); }
  if (mic) { g.strokeStyle = '#2b3036'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(-r * 1.0, r * 0.2); g.quadraticCurveTo(-r * 0.9, r * 0.75, -r * 0.3, r * 0.62); g.stroke(); circle(g, -r * 0.26, r * 0.6, r * 0.11, '#1a1e22'); }
  g.restore(); }
function pilot(g, x, y, r, t, side) { const tilt = side * (0.26 + 0.03 * Math.sin(t * 0.9 + side)), hx = x + side * r * 0.32, hy = y + r * 0.12;
  bigFace(g, hx, hy, r, { outfit: CAPTAIN, expr: 'sleepy', tilt, rimColor: '#7fd8ff', rimSide: -side, look: [0, 0.6] }); headset(g, hx, hy, r, tilt);
  // upright white shirt drawn over the rotated shoulders, clipped so the slumped head stays in front
  g.save(); g.beginPath(); g.rect(x - r * 3, y - r * 3, r * 6, r * 6); g.arc(hx, hy, r * 1.04, 0, Math.PI * 2, true); g.clip('evenodd');
  const sy = y + r * 1.15; g.fillStyle = '#e9eef2'; g.beginPath(); g.ellipse(x, sy + r * 0.9, r * 1.35, r * 0.95, 0, Math.PI, Math.PI * 2); g.fill(); g.fillRect(x - r * 1.35, sy + r * 0.88, r * 2.7, r * 2);
  g.strokeStyle = '#7fd8ff'; g.lineWidth = r * 0.05; g.beginPath(); g.ellipse(x, sy + r * 0.9, r * 1.35, r * 0.95, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  poly(g, [[x - r * 0.28, sy - r * 0.02], [x, sy + r * 0.3], [x + r * 0.28, sy - r * 0.02]], '#cdd6dd');
  poly(g, [[x - r * 0.09, sy + r * 0.12], [x + r * 0.09, sy + r * 0.12], [x + r * 0.06, sy + r * 0.8], [x, sy + r * 0.92], [x - r * 0.06, sy + r * 0.8]], '#1f2a44');
  for (const s2 of [-1, 1]) { const ex = x + s2 * r * 0.88, ey = sy + r * 0.18; g.save(); g.translate(ex, ey); g.rotate(s2 * 0.45); rr(g, -r * 0.3, -r * 0.09, r * 0.6, r * 0.18, r * 0.05); g.fillStyle = '#1f2a44'; g.fill();
    for (let k = 0; k < 4; k++) seg(g, [[-r * 0.18 + k * r * 0.12, -r * 0.07], [-r * 0.18 + k * r * 0.12, r * 0.07]], r * 0.045, '#e8c46a'); g.restore(); }
  g.restore(); }
function mask(g, x, y0, len, t, ph) { const sw = Math.sin(t * 2.2 + ph) * 18, ex = x + sw, ey = y0 + len;
  g.strokeStyle = alpha('#dfe8ee', 0.8); g.lineWidth = 4; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + sw * 0.3, y0 + len * 0.6, ex, ey); g.stroke();
  g.save(); g.translate(ex, ey); g.rotate(sw * 0.01); poly(g, [[-26, 0], [26, 0], [20, 34], [-20, 34]], '#f2c21a'); rr(g, -30, -6, 60, 12, 6); g.fillStyle = '#d9a90c'; g.fill(); g.restore(); }
export function flightdeck(g, t, o = {}) {
  const cx = W() / 2, warn = o.warn ?? 1, pulse = warn * (0.5 + 0.5 * Math.sin(t * 7)), z = (o.z ?? 1) + 0.012 * t;
  g.save(); g.translate(cx, H() * 0.5); g.scale(z, z); g.translate(-cx, -H() * 0.5);
  // back wall + side windows with clouds streaming past
  g.fillStyle = linGrad(g, 0, 0, 0, H(), ['#070d16', '#0d1826', '#0a121c']); g.fillRect(-200, -200, W() + 400, H() + 400);
  for (const s of [-1, 1]) { const wx = cx + s * W() * 0.39, wy = H() * 0.36, ww = W() * 0.2, wh = H() * 0.15;
    g.save(); g.beginPath(); g.moveTo(wx - ww / 2, wy - wh / 2 + (s < 0 ? 30 : 0)); g.lineTo(wx + ww / 2, wy - wh / 2 + (s > 0 ? 30 : 0)); g.lineTo(wx + ww / 2 - s * 20, wy + wh / 2); g.lineTo(wx - ww / 2 - s * 20, wy + wh / 2); g.closePath(); g.clip();
    g.fillStyle = linGrad(g, 0, wy - wh / 2, 0, wy + wh / 2, ['#0e2a4a', '#2c5a86', '#6a8fb0']); g.fillRect(wx - ww, wy - wh, ww * 2, wh * 2);
    for (let i = 0; i < 7; i++) { const u = ((t * 0.55 + i * 0.37) % 1.4) - 0.2, px = wx - s * (u - 0.5) * ww * 1.6, py = wy + wh * (0.15 + (i % 3) * 0.12); g.fillStyle = alpha('#c8d8e6', 0.55); g.beginPath(); g.ellipse(px, py, 70 + (i % 2) * 40, 20, 0, 0, Math.PI * 2); g.fill(); }
    g.restore(); g.strokeStyle = '#2a3644'; g.lineWidth = 14; g.strokeRect(wx - ww / 2 - 8, wy - wh / 2 - 8, ww + 16, wh + 16); }
  // overhead panel (top) with switch lights; amber caution lights pulse
  poly(g, [[cx - W() * 0.6, 0], [cx + W() * 0.6, 0], [cx + W() * 0.34, H() * 0.2], [cx - W() * 0.34, H() * 0.2]], '#1a2230');
  for (let r = 0; r < 4; r++) for (let c = -7; c <= 7; c++) { const px = cx + c * (52 - r * 6), py = H() * (0.03 + r * 0.04); rr(g, px - 16, py - 9, 32, 18, 4); g.fillStyle = (r * 7 + c * 3 + 40) % 9 === 0 ? alpha('#ffa030', 0.35 + 0.65 * pulse) : (r + c) % 5 === 0 ? '#3de0ff' : '#2c3747'; g.fill(); }
  // cockpit door behind the passenger
  rr(g, cx - W() * 0.13, H() * 0.24, W() * 0.26, H() * 0.42, 16); g.fillStyle = '#121c28'; g.fill(); g.strokeStyle = '#25303e'; g.lineWidth = 8; g.stroke(); circle(g, cx + W() * 0.09, H() * 0.47, 10, '#5a6670');
  // passenger (centre, behind the seats) with headset + radio rings
  if (o.pax !== false) { const py = H() * 0.405, r = W() * 0.13;
    rr(g, cx - r * 1.1, py + r * 1.3, r * 2.2, H() * 0.4, r * 0.2); g.fillStyle = '#b8483a'; g.fill(); seg(g, [[cx - r * 0.25, py + r * 1.3], [cx - r * 0.3, py + r * 2.1]], 6, '#f0e6dc'); seg(g, [[cx + r * 0.25, py + r * 1.3], [cx + r * 0.3, py + r * 2.1]], 6, '#f0e6dc');
    FX.rings(g, cx, py, t, { count: 3, r0: r * 1.2, r1: r * 2.6, color: '#9af2ff', a: 0.6, w: 6, speed: 1.0 });
    bigFace(g, cx, py, r, { outfit: PAXH, expr: 'shocked', look: [0, 0.2], rimColor: '#9af2ff', rimSide: 1 }); headset(g, cx, py, r, 0); glow(g, cx - r * 0.26, py + r * 0.6, 50, '#9af2ff', 0.5); }
  // seats (headrests + backs) then slumped pilots
  for (const s of [-1, 1]) { const sx = cx + s * W() * 0.3, sy = H() * 0.5; rr(g, sx - 150, sy - 210, 300, 520, 60); g.fillStyle = '#1b2430'; g.fill(); rr(g, sx - 95, sy - 250, 190, 120, 40); g.fillStyle = '#232e3c'; g.fill(); }
  pilot(g, cx - W() * 0.3, H() * 0.53, W() * 0.11, t, -1); pilot(g, cx + W() * 0.3, H() * 0.53, W() * 0.11, t, 1);
  for (const [mx, ph] of [[-0.36, 0], [-0.22, 1.4], [0.22, 2.1], [0.36, 0.7]]) mask(g, cx + mx * W(), H() * 0.2, H() * (0.16 + (ph % 1) * 0.05), t, ph);
  // panel uplight on the crew + amber alarm wash
  glow(g, cx, H() * 0.75, W() * 0.8, '#3de0ff', 0.1); glow(g, cx, H() * 0.12, W() * 0.9, '#ff8a1f', 0.15 + 0.25 * pulse); g.fillStyle = alpha('#ff7a1a', 0.05 + 0.08 * pulse); g.fillRect(-200, -200, W() + 400, H() + 400);
  // foreground: glare shield, screens, two yokes, centre pedestal with thrust levers
  poly(g, [[-100, H() * 0.7], [W() + 100, H() * 0.7], [W() + 100, H() + 100], [-100, H() + 100]], '#0c131c');
  rr(g, -60, H() * 0.68, W() + 120, 40, 20); g.fillStyle = '#18212c'; g.fill();
  for (const s of [-1, 1]) for (const k of [0.12, 0.3]) { const sx = cx + s * W() * k, sy = H() * 0.79; rr(g, sx - 85, sy - 70, 170, 140, 10); g.fillStyle = '#05080c'; g.fill();
    g.save(); rr(g, sx - 78, sy - 63, 156, 126, 8); g.clip(); if (k === 0.3) { g.fillStyle = '#2a7ab0'; g.fillRect(sx - 80, sy - 65, 160, 65); g.fillStyle = '#7a4a2a'; g.fillRect(sx - 80, sy, 160, 65); seg(g, [[sx - 80, sy], [sx + 80, sy]], 3, '#fff'); seg(g, [[sx - 40, sy + 4], [sx - 12, sy + 4], [sx, sy + 16], [sx + 12, sy + 4], [sx + 40, sy + 4]], 5, '#ffd45a'); }
    else { for (let a = 1; a <= 3; a++) { g.strokeStyle = alpha('#3de0ff', 0.5); g.lineWidth = 2; g.beginPath(); g.arc(sx, sy + 60, a * 34, Math.PI, 0); g.stroke(); } seg(g, [[sx, sy + 60], [sx + Math.cos(t * 2) * 100, sy + 60 - Math.abs(Math.sin(t * 2)) * 100]], 3, '#3de0ff'); }
    g.restore(); }
  for (const s of [-1, 1]) { const yx = cx + s * W() * 0.3, yy = H() * 0.9; seg(g, [[yx, yy + 200], [yx, yy]], 26, '#202a36');
    g.save(); g.translate(yx, yy); g.rotate(Math.sin(t * 0.7 + s) * 0.05); g.strokeStyle = '#2d3946'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(-120, -70); g.lineTo(-120, 0); g.lineTo(120, 0); g.lineTo(120, -70); g.stroke(); circle(g, 0, 0, 30, '#1a222c'); g.restore(); }
  poly(g, [[cx - 110, H() * 0.86], [cx + 110, H() * 0.86], [cx + 150, H() + 100], [cx - 150, H() + 100]], '#141c26');
  for (const k of [-1, 1]) { seg(g, [[cx + k * 36, H() * 0.95], [cx + k * 30, H() * 0.88]], 16, '#3a4654'); rr(g, cx + k * 30 - 30, H() * 0.86, 60, 26, 10); g.fillStyle = '#c8d0d6'; g.fill(); }
  g.restore();
  return { cx };
}
