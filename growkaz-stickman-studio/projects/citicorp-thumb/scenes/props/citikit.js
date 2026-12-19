// props/citikit.js: pieces for the Citicorp Short. Everything is centred on X(0.5) (CLAUDE.md centering rule).
// Palette: blue telemetry (setup, blueprints, night repair) / amber alert (angled wind, bolts, hurricane).
import { E, text, rr, seg, circle, ring, poly, glow, alpha, linGrad, radGrad, rng, ease, prog, clamp, lerp, shade, mix, wordTime, FONTS } from '/engine/core.js';
export const X = (f) => E.W * f, Y = (f) => E.H * f, CX = 0.5;
export const BLUE = { bg: ['#04101c', '#0a2440', '#030b14'], line: 'rgba(154,242,255,.07)', ice: '#9af2ff', deep: '#3da5ff', gold: '#e8c46a', text: '#eef6fa', good: '#5fffb0' };
export const AMBER = { bg: ['#170602', '#5a2208', '#100401'], hot: '#ff8a1f', red: '#ff4a2a', glow: 'rgba(255,138,31,.55)' };
const H32 = (i, s = 1) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------- timing ----------
// word cue: seconds into the shot when `word` is spoken (word@globalTime to search after a time), else a fraction of the shot
export function cue(info, word, frac = 0.3) {
  if (word) { const [w0, at] = word.split('@'), after = at ? +at : info.shot.start - 0.2, w = wordTime(w0, after);
    if (w != null && w - info.shot.start < info.dur + 0.3) return Math.max(0, w - info.shot.start); }
  return frac * info.dur;
}
export const pop = (t, a, d = 0.3) => { const p = prog(t, a, a + d); return p <= 0 ? 0 : ease.outBack(p); };
export const fadeIn = (t, a, d = 0.35) => ease.out(prog(t, a, a + d));

// ---------- backgrounds + type ----------
export function bg(g, t, amber = 0, o = {}) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, BLUE.bg); g.fillRect(0, 0, E.W, E.H);
  const sc = o.scroll ?? 0, step = 72;                                       // blueprint grid, slowly drifting
  for (let x = -step + ((t * sc) % step); x < E.W + step; x += step) seg(g, [[x, 0], [x, E.H]], 1, BLUE.line);
  for (let y = 0; y < E.H; y += step) seg(g, [[0, y], [E.W, y]], 1, BLUE.line);
  for (let x = 0; x < E.W; x += step * 4) seg(g, [[x, 0], [x, E.H]], 2, 'rgba(154,242,255,.05)');
  glow(g, X(CX), Y(0.45), E.W * 0.9, BLUE.ice, 0.07);
  if (amber > 0) { g.save(); g.globalAlpha = clamp(amber); g.fillStyle = linGrad(g, 0, 0, 0, E.H, AMBER.bg); g.fillRect(0, 0, E.W, E.H);
    for (let y = 0; y < E.H; y += step) seg(g, [[0, y], [E.W, y]], 1, 'rgba(255,160,80,.06)');
    glow(g, X(CX), Y(0.48), E.W, AMBER.hot, 0.2 + 0.05 * Math.sin(t * 6)); g.restore(); }
}
export function head(g, s, y, size, color, k = 1, o = {}) { if (k <= 0) return; g.save(); g.translate(X(o.x ?? CX), Y(y)); g.scale(k, k);
  text(g, s, 0, 0, { size, color, font: FONTS.title, weight: 700, stroke: size * 0.13, strokeColor: 'rgba(0,4,10,.95)', glow: o.glow ? 30 : 0, glowColor: o.glow, spacing: o.spacing || 0 }); g.restore(); }
export function tag(g, s, x, y, k, fill, size = 40, o = {}) { if (k <= 0) return; g.save(); g.translate(X(x), Y(y)); g.scale(k, k); g.font = `900 ${size}px "${FONTS.ui}"`;
  const w = g.measureText(s).width + size * 1.2; rr(g, -w / 2, -size * 0.85, w, size * 1.7, size * 0.4); g.fillStyle = fill; g.fill();
  if (o.line) { g.strokeStyle = o.line; g.lineWidth = 3; g.stroke(); } text(g, s, 0, 2, { size, color: o.color || '#fff', font: FONTS.ui, weight: 900, spacing: 1 }); g.restore(); }
// small mono label (blueprint callouts)
export function label(g, s, x, y, o = {}) { text(g, s, x, y, { size: o.size || 30, color: o.color || BLUE.ice, font: FONTS.ui, weight: 900, spacing: 2, alpha: o.a ?? 1, align: o.align || 'center' }); }
// blueprint panel with corner ticks
export function panel(g, x, y, w, h, o = {}) { const c = o.color || BLUE.ice; rr(g, x, y, w, h, 22); g.fillStyle = o.fill || 'rgba(6,22,36,.9)'; g.fill(); g.strokeStyle = alpha(c, 0.55); g.lineWidth = 3; g.stroke();
  const k = 34; for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) seg(g, [[cx + sx * 14, cy + sy * (14 + k)], [cx + sx * 14, cy + sy * 14], [cx + sx * (14 + k), cy + sy * 14]], 4, c);
  if (o.title) label(g, o.title, x + w / 2, y + 44, { color: c, size: 28 }); }
export function scanline(g, t, a = 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; const y = (t * 380) % (E.H + 300) - 150; g.fillStyle = linGrad(g, 0, y - 120, 0, y + 120, [alpha(BLUE.ice, 0), alpha(BLUE.ice, a), alpha(BLUE.ice, 0)]); g.fillRect(0, y - 120, E.W, 240); g.restore(); }

// ---------- weather ----------
export function nightSky(g, t, o = {}) { const warm = o.amber || 0;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [mix('#02070e', '#120402', warm), mix('#0a1c2e', '#3a1406', warm), mix('#16324a', '#5a2a10', warm)]); g.fillRect(0, 0, E.W, E.H);
  const r = rng(5); for (let i = 0; i < 9; i++) { const cx = (r() * E.W * 1.6 - E.W * 0.3 + t * (60 + r() * 80)) % (E.W * 1.6) - E.W * 0.3, cy = r() * E.H * 0.45, w = 260 + r() * 420;  // racing storm clouds
    g.fillStyle = alpha(mix('#1c3346', '#4a2410', warm), 0.55); g.beginPath(); g.ellipse(cx, cy, w, 60 + r() * 70, 0, 0, Math.PI * 2); g.fill(); } }
export function windStreaks(g, t, o = {}) { const { count = 40, a = 0.35, color = '#cfe8ff', speed = 1400, y0 = 0, y1 = E.H, ang = 0.06, seed = 12 } = o, r = rng(seed);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < count; i++) { const y = y0 + r() * (y1 - y0), L = 80 + r() * 260, sp = speed * (0.6 + r() * 0.8), x = ((r() * E.W * 2 + t * sp) % (E.W + L * 2)) - L;
    seg(g, [[x, y], [x + L, y + L * ang]], 1.5 + r() * 2.5, alpha(color, a * (0.3 + 0.7 * r()))); } g.restore(); }
// lightning flash amount at shot time t for strikes at times ts
export const flashAt = (t, ts) => ts.reduce((m, s) => Math.max(m, t >= s && t < s + 0.5 ? (1 - (t - s) / 0.5) ** 2 * (Math.sin((t - s) * 60) > -0.3 ? 1 : 0.4) : 0), 0);

// ---------- Manhattan + Citicorp ----------
export function skylineNY(g, by, o = {}) { const { seed = 21, color = '#0b1520', lit = 0.25, win = '#ffd890', h = 1, w0 = 0, w1 = E.W } = o, r = rng(seed); let x = w0 - 30;
  while (x < w1) { const bw = 50 + r() * 110, bh = (120 + r() ** 1.4 * 520) * h; g.fillStyle = color; g.fillRect(x, by - bh, bw, bh + 4);
    if (r() < 0.25) { g.fillRect(x + bw * 0.3, by - bh - 40 * h, bw * 0.4, 40 * h); if (r() < 0.5) g.fillRect(x + bw * 0.48, by - bh - 110 * h, 4, 70 * h); }
    g.fillStyle = alpha(win, 0.8); for (let wy = by - bh + 14; wy < by - 10; wy += 18) for (let wx = x + 8; wx < x + bw - 10; wx += 15) if (r() < lit) g.fillRect(wx, wy, 6, 8);
    x += bw + 4 + r() * 10; } }

// Citicorp Center, front elevation, base on (cx, by). s=1 -> 300 px wide, 1180 px tall.
// o: { t, sway 0..1, night, lit 0..1, xray 0..1 (show the chevron braces), stress 0..1 (braces go amber/red), hot [joint ids] pulse,
//      weld 0..1 (plates welded bottom->top, sparks at the current joint), church (bool), rim colour, loadPath 0..1, dim }
export function citicorp(g, cx, by, s = 1, o = {}) {
  const t = o.t || 0, W = 300 * s, H = 1180 * s, SH = H * 0.115, crown = W * 0.9, yb = by - SH, yt = by - H + crown, top = by - H, L = cx - W / 2, R = cx + W / 2;
  const sw = (o.sway || 0) * 64 * s * Math.sin(t * (o.swayRate || 1.8)) + (o.lean || 0) * 64 * s, off = (y) => { const v = clamp((by - y) / H); return sw * v * v; }, P = (x, y) => [x + off(y), y];
  const night = o.night ?? true, skin = night ? '#1a2734' : '#b9c8d4', band = night ? '#2d3d4e' : '#eef3f7', glass = night ? '#0a141e' : '#4f7898', lit = o.lit ?? 0.35;
  // stilts + core (the four mid-side columns; the corners float)
  const colW = W * 0.16;
  for (const sx of [-1, 1]) { rr(g, cx + sx * (W / 2 - W * 0.02) - (sx > 0 ? W * 0.07 : 0), yb - 6, W * 0.07, SH + 6, 3); g.fillStyle = alpha(skin, 0.55); g.fill(); }
  rr(g, cx - W * 0.2, yb - 6, W * 0.4, SH + 6, 4); g.fillStyle = shade(skin, -0.35); g.fill();                       // recessed core
  for (let i = 0; i < 4; i++) { rr(g, cx - W * 0.17 + i * W * 0.09, by - SH * 0.32, W * 0.06, SH * 0.3, 2); g.fillStyle = night ? alpha('#ffd890', 0.55) : alpha('#26404f', 0.7); g.fill(); }  // lobby glass
  rr(g, cx - colW / 2, yb - 6, colW, SH + 6, 4); g.fillStyle = shade(skin, 0.15); g.fill();                           // front centre column
  seg(g, [[cx - colW / 2, yb], [cx - colW / 2, by]], 3, alpha(night ? BLUE.ice : '#ffffff', 0.35));
  if (o.loadPath > 0) { const k = o.loadPath; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const u = ((t * 0.9 + i / 4) % 1); circle(g, cx, lerp(yb - 30, by - 10, u), 12 * s, alpha(BLUE.ice, k * (1 - u))); } glow(g, cx, by - SH / 2, SH, BLUE.ice, 0.25 * k); g.restore(); }
  // shaft: 59 floors of aluminium spandrel + ribbon glass
  const F = 59, fh = (yb - yt) / F, r = rng(o.seed || 3);
  for (let f = 0; f < F; f++) { const y1 = yb - f * fh, y0 = y1 - fh, ym = y0 + fh * 0.5;
    poly(g, [P(L, y0), P(R, y0), P(R, ym), P(L, ym)], band);
    poly(g, [P(L, ym), P(R, ym), P(R, y1), P(L, y1)], glass);
    if (night) for (let c = 0; c < 10; c++) { const on = r() < lit; if (!on) { r(); continue; } const x0 = L + W * (0.02 + c * 0.098), [px, py] = P(x0, ym + 1); g.fillStyle = alpha(r() < 0.3 ? '#fff2c8' : '#ffd890', 0.85); g.fillRect(px, py, W * 0.08, fh * 0.42); }
    else { const [px, py] = P(L, ym); g.fillStyle = alpha('#ffffff', 0.12 + 0.1 * Math.sin(f * 0.4 + t)); g.fillRect(px, py, W * 0.35, fh * 0.2); } }
  // 45-degree crown with louvres
  poly(g, [P(L, yt + 2), P(L, top), P(R, yt + 2)], night ? '#3a4c5e' : '#dfe7ee');
  g.save(); g.beginPath(); const c0 = P(L, yt + 2), c1 = P(L, top), c2 = P(R, yt + 2); g.moveTo(...c0); g.lineTo(...c1); g.lineTo(...c2); g.closePath(); g.clip();
  for (let i = 1; i < 16; i++) { const u = i / 16; seg(g, [P(L, lerp(top, yt, u)), P(lerp(L, R, u), yt)], 3 * s, alpha(night ? '#0c1620' : '#9aaab8', 0.7)); } g.restore();
  if (night) glow(g, ...P(cx - W * 0.2, top + crown * 0.55), W * 0.5, '#e8f4ff', 0.1);
  // outline + rim
  const Ls = [], Rs = []; for (let i = 0; i <= 24; i++) { const y = lerp(yb, top, i / 24); Ls.push(P(L, y)); if (y >= yt) Rs.push(P(R, y)); }
  seg(g, Ls, 3, alpha(o.rim || BLUE.ice, 0.55)); seg(g, Rs, 3, alpha(o.rim || BLUE.ice, 0.35)); seg(g, [P(L, top), P(R, yt)], 3, alpha(o.rim || BLUE.ice, 0.6));
  // x-ray chevron braces: 6 tiers of 8 floors, each a V that funnels load into the mid-side column
  const xr = o.xray || 0, joints = [];
  if (xr > 0) { g.save(); g.globalAlpha = xr; poly(g, [P(L, yb), P(R, yb), P(R, yt), P(L, yt)], 'rgba(3,10,18,.62)');
    const tiers = 6, th = (yb - yt) / tiers, st = o.stress || 0;
    for (let i = 0; i < tiers; i++) { const y1 = yb - i * th, y0 = y1 - th, a = P(L + W * 0.03, y0), b = P(cx, y1), c = P(R - W * 0.03, y0);
      const sc = mix(BLUE.ice, AMBER.red, clamp(st * (0.55 + 0.45 * Math.sin(t * 7 + i)))), lw = 9 * s;
      seg(g, [a, b, c], lw * 1.8, alpha('#000', 0.5)); seg(g, [a, b, c], lw, sc); seg(g, [P(L, y0), P(R, y0)], lw * 0.6, alpha(BLUE.ice, 0.6));
      joints.push(b, a, c); }
    seg(g, [P(cx, yb), P(cx, yt)], 5 * s, alpha(BLUE.ice, 0.35));
    joints.forEach((j, i) => { const hot = (o.hot || []).includes(i) || (o.hotAll && st > 0), pul = 0.5 + 0.5 * Math.sin(t * 9 + i);
      if (hot) glow(g, j[0], j[1], 60 * s, AMBER.red, 0.5 + 0.4 * pul); circle(g, j[0], j[1], 11 * s, hot ? mix(AMBER.hot, '#ffffff', pul * 0.4) : BLUE.ice); circle(g, j[0], j[1], 5 * s, '#04101c'); });
    // weld progress: gold plates on finished joints, sparks at the active one
    if (o.weld != null) { const N = joints.length, done = o.weld * N;
      joints.forEach((j, i) => { if (i < done) { rr(g, j[0] - 15 * s, j[1] - 15 * s, 30 * s, 30 * s, 4); g.fillStyle = BLUE.gold; g.fill(); }
        if (i === Math.floor(done) && o.weld < 1) sparks(g, j[0], j[1], t, { s: s * 1.1, count: 26, seed: i }); }); }
    g.restore(); }
  if (o.church !== false) church(g, R + W * 0.02, by, s, night);
  if (o.dim) { g.save(); g.globalAlpha = o.dim; poly(g, [P(L - 4, by), P(L - 4, top), P(R + 4, yt), P(R + 4, by)], '#02060c'); g.restore(); }
  return { W, H, yb, yt, top, joints, P, L, R, SH };
}
// St. Peter's: small angular church tucked under the tower's floating corner (drawn right of x0 back under the corner)
export function church(g, x0, by, s = 1, night = true) { const w = 150 * s, h = 120 * s, x = x0 - w * 0.55;
  poly(g, [[x, by], [x, by - h * 0.55], [x + w * 0.62, by - h], [x + w, by - h * 0.7], [x + w, by]], night ? '#2a2f38' : '#8f969e');
  seg(g, [[x, by - h * 0.55], [x + w * 0.62, by - h], [x + w, by - h * 0.7]], 3, alpha(night ? BLUE.ice : '#fff', 0.5));
  rr(g, x + w * 0.2, by - h * 0.4, w * 0.12, h * 0.4, 2); g.fillStyle = night ? alpha('#ffcf7a', 0.7) : '#4a5866'; g.fill();
  const cxp = x + w * 0.62; seg(g, [[cxp, by - h - 2], [cxp, by - h - 34 * s]], 4 * s, night ? '#c9d3dc' : '#ffffff'); seg(g, [[cxp - 10 * s, by - h - 24 * s], [cxp + 10 * s, by - h - 24 * s]], 4 * s, night ? '#c9d3dc' : '#ffffff'); }

// welding sparks burst (deterministic)
export function sparks(g, x, y, t, o = {}) { const { s = 1, count = 30, seed = 1, color = '#ffd27a', rate = 1 } = o; g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, x, y, 70 * s * (0.8 + 0.4 * Math.sin(t * 40 + seed)), '#bfe8ff', 0.9); circle(g, x, y, 7 * s, '#ffffff');
  for (let i = 0; i < count; i++) { const ph = ((t * rate * (1.4 + H32(i, seed)) + H32(i + 7, seed)) % 1), a = -Math.PI * (0.05 + 0.9 * H32(i + 3, seed)) + (H32(i + 5, seed) - 0.5) * 0.6, sp = (90 + 160 * H32(i + 11, seed)) * s;
    const px = x + Math.cos(a) * sp * ph, py = y + Math.sin(a) * sp * ph + 260 * s * ph * ph, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp + 520 * s * ph;
    const l = 0.05; seg(g, [[px, py], [px - vx * l, py - vy * l]], 2.5 * s, alpha(i % 4 ? color : '#ffffff', 1 - ph)); }
  g.restore(); }

// ---------- plan view + wind ----------
// Square floor plate seen from above: core, 4 mid-side columns, floating corners. o: { headOn 0..1, angle 0..1, hot 0..1, t, rot }
export function planView(g, cx, cy, S, o = {}) { const t = o.t || 0, h = S / 2; g.save(); g.translate(cx, cy);
  rr(g, -h, -h, S, S, 6); g.fillStyle = 'rgba(10,36,58,.95)'; g.fill(); g.strokeStyle = BLUE.ice; g.lineWidth = 5; g.stroke();
  for (let i = -h + 30; i < h; i += 30) { seg(g, [[i, -h], [i, h]], 1, alpha(BLUE.ice, 0.08)); seg(g, [[-h, i], [h, i]], 1, alpha(BLUE.ice, 0.08)); }
  rr(g, -S * 0.17, -S * 0.17, S * 0.34, S * 0.34, 6); g.fillStyle = 'rgba(154,242,255,.18)'; g.fill(); g.strokeStyle = alpha(BLUE.ice, 0.7); g.lineWidth = 3; g.stroke(); label(g, 'CORE', 0, 0, { size: 24, a: 0.8 });
  for (const [x, y] of [[0, -h], [h, 0], [0, h], [-h, 0]]) { rr(g, x - S * 0.05, y - S * 0.05, S * 0.1, S * 0.1, 4); g.fillStyle = BLUE.gold; g.fill(); }
  const hot = o.hot || 0; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.save(); g.beginPath(); g.moveTo(sx * h, sy * h); g.lineTo(sx * h * 0.55, sy * h); g.lineTo(sx * h, sy * h * 0.55); g.closePath();
    g.fillStyle = alpha(hot && sx > 0 && sy < 0 ? AMBER.red : BLUE.ice, hot && sx > 0 && sy < 0 ? 0.35 + 0.3 * Math.sin(t * 9) : 0.12); g.fill(); g.restore(); }
  // head-on wind: four arrows straight at the faces, with checks
  const k1 = o.headOn || 0; if (k1 > 0) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, d = h + 200 - 40 * Math.sin(t * 4 + i), ux = Math.cos(a), uy = Math.sin(a), u = ease.out(clamp(k1 * 4 - i * 0.6));
    if (u <= 0) continue; g.save(); g.globalAlpha = u; windArrow(g, -ux * d, -uy * d, ux * 130, uy * 130, BLUE.ice, 14); g.restore(); }
  // angled wind at a corner
  const k2 = o.angle || 0; if (k2 > 0) { const d = h * 1.41 + 230 - 40 * Math.sin(t * 5), ux = -Math.SQRT1_2, uy = Math.SQRT1_2, u = ease.out(k2);
    g.save(); g.globalAlpha = u; glow(g, h, -h, 220, AMBER.hot, 0.35 * u); windArrow(g, -ux * d * 0.95 + 0, -uy * d * 0.95, ux * 170 * u, uy * 170 * u, AMBER.hot, 20); g.restore(); }
  g.restore(); }
export function windArrow(g, x, y, dx, dy, c, lw = 12) { const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, hx = x + dx, hy = y + dy;
  seg(g, [[x, y], [hx - ux * lw * 1.6, hy - uy * lw * 1.6]], lw, c); poly(g, [[hx + ux * lw * 0.6, hy + uy * lw * 0.6], [hx - ux * lw * 2.4 - uy * lw * 1.8, hy - uy * lw * 2.4 + ux * lw * 1.8], [hx - ux * lw * 2.4 + uy * lw * 1.8, hy - uy * lw * 2.4 - ux * lw * 1.8]], c);
  for (const o of [-1, 1]) seg(g, [[x - ux * 40 + uy * o * lw * 2.2, y - uy * 40 - ux * o * lw * 2.2], [x + ux * l * 0.5 + uy * o * lw * 2.2, y + uy * l * 0.5 - ux * o * lw * 2.2]], lw * 0.3, alpha(c, 0.5)); }
export function check(g, x, y, s, c = BLUE.good) { g.save(); g.translate(x, y); g.scale(s, s); glow(g, 0, 0, 120, c, 0.3); seg(g, [[-45, 0], [-12, 32], [50, -36]], 16, c); g.restore(); }
export function bigX(g, x, y, s, c = AMBER.red) { g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[-80, -80], [80, 80]], 20, c); seg(g, [[80, -80], [-80, 80]], 20, c); g.restore(); }
export function qmark(g, x, y, s, c = AMBER.hot, t = 0) { g.save(); g.translate(x, y + Math.sin(t * 4) * 8); g.scale(s, s); glow(g, 0, 0, 160, c, 0.35); text(g, '?', 0, 0, { size: 260, color: c, font: FONTS.title, weight: 700, stroke: 26, strokeColor: 'rgba(0,4,10,.9)' }); g.restore(); }

// ---------- joint close-up ----------
// Chevron brace joint: two diagonal I-beams meeting a column splice. o: { bolt 0..1 (welded->bolted), strain 0..1, plate 0..1, t }
export function joint(g, cx, cy, s = 1, o = {}) { const t = o.t || 0, k = o.bolt || 0, st = o.strain || 0, jit = st * 3 * Math.sin(t * 50), pl = o.plate || 0;
  g.save(); g.translate(cx + jit, cy); g.scale(s, s);
  const ibeam = (ang, len) => { g.save(); g.rotate(ang); rr(g, 0, -46, len, 92, 6); g.fillStyle = '#5d6e7e'; g.fill(); rr(g, 0, -46, len, 16, 4); g.fillStyle = '#8ea0b0'; g.fill(); rr(g, 0, 30, len, 16, 4); g.fillStyle = '#3e4c5a'; g.fill();
    seg(g, [[0, -6], [len, -6]], 3, alpha('#000', 0.25)); g.restore(); };
  ibeam(-Math.PI * 0.78, 520); ibeam(-Math.PI * 0.22, 520);                   // braces rising to the upper corners
  rr(g, -70, -40, 140, 520, 8); g.fillStyle = '#6b7c8c'; g.fill(); rr(g, -70, -40, 22, 520, 6); g.fillStyle = '#90a2b2'; g.fill();   // column below
  // gusset plate
  poly(g, [[-200, -150], [200, -150], [120, 40], [-120, 40]], '#7d8e9e'); seg(g, [[-200, -150], [200, -150], [120, 40], [-120, 40], [-200, -150]], 4, alpha('#0b141c', 0.6));
  // welded seams (fade as bolts take over)
  if (k < 1) { g.save(); g.globalAlpha = 1 - k; for (const pts of [[[-200, -150], [-120, 40]], [[200, -150], [120, 40]], [[-120, 40], [120, 40]]]) { seg(g, pts, 16, '#c9b48a'); for (let i = 0; i < 12; i++) { const u = i / 12, px = lerp(pts[0][0], pts[1][0], u), py = lerp(pts[0][1], pts[1][1], u); circle(g, px, py, 7, '#e0cc9e'); } } g.restore(); }
  // bolts
  if (k > 0) { g.save(); g.globalAlpha = k; for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 5; c++) { const bx = -120 + c * 60 + (r2 % 2) * 10, by = -110 + r2 * 52, dx = st * 6 * Math.sin(t * 31 + c + r2 * 2), hot = st > 0.2;
      if (hot) glow(g, bx + dx, by, 40, AMBER.red, 0.35 * st); circle(g, bx + dx, by, 17, hot ? mix('#a8b6c2', AMBER.hot, st * (0.5 + 0.5 * Math.sin(t * 8 + c))) : '#a8b6c2'); circle(g, bx + dx, by, 8, '#2a343e'); } g.restore(); }
  // overload: force arrows pulling the braces apart + hairline crack
  if (st > 0) { g.save(); g.globalAlpha = clamp(st * 1.5); for (const sx of [-1, 1]) { const ex = sx * (300 + 30 * Math.sin(t * 6)), ey = -330 - 30 * Math.sin(t * 6); windArrow(g, sx * 210, -230, ex - sx * 210, ey + 230, AMBER.red, 16); }
    const cl = clamp((st - 0.4) / 0.6); if (cl > 0) { const pts = [[-40, 40]]; for (let i = 1; i <= 10 * cl; i++) pts.push([-40 + i * 9 + (H32(i, 4) - 0.5) * 18, 40 - i * 13]); seg(g, pts, 7, '#05080c'); seg(g, pts, 2.5, AMBER.red); } g.restore(); }
  // the fix: a thick plate slides over the splice and gets welded
  if (pl > 0) { const u = ease.out(clamp(pl * 1.6)); g.save(); g.translate(0, -60 - (1 - u) * 500); rr(g, -170, -110, 340, 190, 10); g.fillStyle = '#9fb0bf'; g.fill(); rr(g, -170, -110, 340, 26, 8); g.fillStyle = '#c4d2de'; g.fill(); g.strokeStyle = '#2a343e'; g.lineWidth = 5; rr(g, -170, -110, 340, 190, 10); g.stroke();
    const w = clamp((pl - 0.55) / 0.45); if (w > 0) { const per = [[-170, -110], [170, -110], [170, 80], [-170, 80], [-170, -110]], tot = 2 * (340 + 190); let d = w * tot, pts = [per[0]];
      for (let i = 1; i < per.length && d > 0; i++) { const [ax, ay] = per[i - 1], [bx, by] = per[i], l = Math.hypot(bx - ax, by - ay), f = Math.min(1, d / l); pts.push([lerp(ax, bx, f), lerp(ay, by, f)]); d -= l; }
      seg(g, pts, 14, '#e8c46a'); seg(g, pts, 5, '#fff3c8'); if (w < 1) { const e = pts[pts.length - 1]; sparks(g, e[0], e[1], t, { s: 1.3, count: 34, seed: 5 }); } }
    g.restore(); }
  g.restore(); }

// ---------- storm + map ----------
export function hurricane(g, x, y, r, t, o = {}) { const a0 = -t * (o.spin ?? 0.9), c = o.color || '#f2f6fa'; g.save(); g.translate(x, y);
  glow(g, 0, 0, r * 1.5, o.glow || AMBER.hot, 0.18);
  for (let arm = 0; arm < 4; arm++) { for (let i = 0; i < 46; i++) { const u = i / 46, th = a0 + arm * Math.PI / 2 + u * Math.PI * 2.3, rr2 = r * (0.14 + u * 0.95);
      circle(g, Math.cos(th) * rr2, Math.sin(th) * rr2 * 0.92, r * (0.05 + 0.1 * (1 - u)) * (0.8 + 0.4 * H32(i + arm * 50)), alpha(c, 0.12 + 0.35 * (1 - u))); } }
  circle(g, 0, 0, r * 0.13, alpha('#0a1622', 0.95)); ring(g, 0, 0, r * 0.15, r * 0.04, alpha(c, 0.8)); g.restore(); }
// lat/lon -> box
const COAST = [[45.0, -67.0], [44.4, -68.2], [43.7, -70.2], [42.9, -70.8], [42.4, -70.9], [41.9, -70.5], [42.05, -70.15], [41.7, -69.95], [41.55, -70.6], [41.5, -71.3], [41.3, -72.0], [41.2, -72.9], [40.95, -73.7], [40.6, -74.0],
  [40.3, -74.0], [39.8, -74.1], [39.35, -74.45], [38.95, -74.9], [39.2, -75.2], [38.8, -75.1], [38.3, -75.1], [37.6, -75.6], [37.1, -75.95], [37.0, -76.3], [36.9, -76.0], [36.3, -75.8], [35.6, -75.45], [35.2, -75.5], [34.7, -76.4],
  [34.5, -77.4], [33.9, -78.0], [33.6, -78.9], [32.8, -79.9], [32.1, -80.8], [31.3, -81.3], [30.4, -81.4], [29.2, -81.0], [28.1, -80.6], [27.0, -80.1], [26.0, -80.1], [25.2, -80.4]];
const LONGISLAND = [[40.6, -74.0], [40.65, -73.5], [40.75, -72.8], [40.95, -72.0], [41.07, -71.85], [41.0, -72.3], [40.98, -72.9], [40.92, -73.6]];
export const ELLA_REAL = [[30.0, -71.8], [31.6, -73.0], [33.2, -74.1], [34.6, -74.6], [35.8, -74.4], [37.4, -73.4], [39.2, -71.2], [41.3, -68.0], [43.4, -64.6], [45.5, -61.0]];
export const ELLA_FEAR = [[30.0, -71.8], [31.6, -73.0], [33.2, -74.1], [34.6, -74.6], [35.8, -74.4], [37.6, -74.1], [39.2, -73.9], [40.6, -73.95]];
export function mapBox(b) { const lo0 = -82, lo1 = -60, la0 = 24.5, la1 = 46.5; return ([la, lo]) => [b.x + (lo - lo0) / (lo1 - lo0) * b.w, b.y + (la1 - la) / (la1 - la0) * b.h]; }
export function coastMap(g, b, t, o = {}) { const M = mapBox(b), am = o.amber ?? 1;
  g.save(); rr(g, b.x, b.y, b.w, b.h, 24); g.clip();
  g.fillStyle = linGrad(g, b.x, 0, b.x + b.w, 0, ['#0a2236', '#06182a']); g.fillRect(b.x, b.y, b.w, b.h);                                    // ocean
  for (let la = 26; la <= 46; la += 4) { const [, y] = M([la, -70]); seg(g, [[b.x, y], [b.x + b.w, y]], 1, alpha(BLUE.ice, 0.12)); label(g, `${la}°N`, b.x + b.w - 44, y - 12, { size: 18, a: 0.5 }); }
  for (let lo = -80; lo <= -62; lo += 4) { const [x] = M([30, lo]); seg(g, [[x, b.y], [x, b.y + b.h]], 1, alpha(BLUE.ice, 0.12)); }
  const land = COAST.map(M); g.beginPath(); g.moveTo(b.x - 10, b.y - 10); g.lineTo(land[0][0], b.y - 10); land.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(b.x - 10, land[land.length - 1][1]); g.lineTo(b.x - 10, b.y + b.h + 10); g.closePath();
  g.fillStyle = '#142a3c'; g.fill(); g.beginPath(); LONGISLAND.map(M).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  seg(g, land, 4, alpha(BLUE.ice, 0.85)); seg(g, [...LONGISLAND.map(M), M(LONGISLAND[0])], 3, alpha(BLUE.ice, 0.85));
  // radar sweep from NYC
  const ny = M([40.75, -73.97]); if (o.radar !== false) { g.save(); g.globalCompositeOperation = 'lighter'; const a = (t * 1.6) % (Math.PI * 2);
    for (let i = 0; i < 24; i++) { const aa = a - i * 0.04; g.beginPath(); g.moveTo(ny[0], ny[1]); g.arc(ny[0], ny[1], b.w * 1.1, aa - 0.04, aa); g.closePath(); g.fillStyle = alpha(mix(BLUE.ice, AMBER.hot, am), 0.12 * (1 - i / 24)); g.fill(); }
    for (let k = 1; k <= 4; k++) ring(g, ny[0], ny[1], k * b.w * 0.2, 1.5, alpha(BLUE.ice, 0.18)); g.restore(); }
  // city
  const pulse = 0.5 + 0.5 * Math.sin(t * 6); glow(g, ny[0], ny[1], 60, o.cityColor || AMBER.red, 0.4 + 0.3 * pulse); circle(g, ny[0], ny[1], 12, '#ffffff'); ring(g, ny[0], ny[1], 22 + pulse * 10, 3, alpha(o.cityColor || AMBER.red, 0.8));
  label(g, 'NEW YORK', ny[0] - 120, ny[1] - 6, { size: 30, color: '#ffffff' });
  // tracks
  const track = (pts, u, c, dash, lw) => { const P2 = pts.map(M), n = (P2.length - 1) * clamp(u), i0 = Math.floor(n), f = n - i0, out = P2.slice(0, i0 + 1); if (i0 < P2.length - 1) out.push([lerp(P2[i0][0], P2[i0 + 1][0], f), lerp(P2[i0][1], P2[i0 + 1][1], f)]);
    g.save(); if (dash) { g.setLineDash(dash); g.lineDashOffset = -t * 40; } seg(g, out, lw, c); g.restore(); return out[out.length - 1]; };
  if (o.fear > 0) track(ELLA_FEAR, o.fear, alpha(AMBER.red, 0.9), [18, 14], 6);
  let pos = null; if (o.real != null) { if (o.real > 0) pos = track(ELLA_REAL, o.real, alpha('#ffffff', 0.85), null, 5); else pos = M(ELLA_REAL[0]); }
  if (o.stormAt) pos = M(o.stormAt);
  if (pos) { hurricane(g, pos[0], pos[1], o.stormR || b.w * 0.16, t, { glow: mix(BLUE.ice, AMBER.hot, am) }); if (o.name) label(g, o.name, pos[0], pos[1] + (o.stormR || b.w * 0.16) + 36, { size: 30, color: mix(BLUE.ice, AMBER.hot, am) }); }
  g.restore(); rr(g, b.x, b.y, b.w, b.h, 24); g.strokeStyle = alpha(mix(BLUE.ice, AMBER.hot, am), 0.7); g.lineWidth = 4; g.stroke(); return { M, pos, ny }; }

// ---------- paper props ----------
export function calendar(g, x, y, s, n, o = {}) { const t = o.t || 0, flip = o.flip || 0; g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -170, -200, 340, 400, 26); g.fillStyle = '#f4f1ea'; g.fill(); rr(g, -170, -200, 340, 96, 26); g.fillStyle = o.top || AMBER.red; g.fill(); g.fillRect(-170, -130, 340, 26);
  for (const sx of [-90, 90]) { rr(g, sx - 12, -236, 24, 70, 12); g.fillStyle = '#5a6670'; g.fill(); }
  text(g, 'YEAR', 0, -150, { size: 46, color: '#fff', font: FONTS.ui, weight: 900, spacing: 4 }); text(g, String(n), 0, 50, { size: 210, color: '#1a2230', font: FONTS.title, weight: 700 });
  if (flip > 0) { g.save(); g.translate(0, -104); g.scale(1, 1 - flip); rr(g, -170, 0, 340, 304, 20); g.fillStyle = shade('#f4f1ea', -0.12 * flip); g.fill(); g.restore(); }
  g.restore(); }
export function magazine(g, x, y, s, o = {}) { const t = o.t || 0; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  rr(g, -270, -360, 540, 720, 10); g.fillStyle = '#f2ede2'; g.fill(); g.strokeStyle = '#cfc6b4'; g.lineWidth = 3; g.stroke();
  text(g, o.year || '1995', -200, -300, { size: 40, color: '#8a1c12', font: FONTS.serif, weight: 700, align: 'left' }); seg(g, [[-230, -268], [230, -268]], 3, '#2a2a2a');
  text(g, o.title || 'THE SECRET FIX', 0, -200, { size: 64, color: '#141414', font: FONTS.serif, weight: 700 });
  text(g, o.sub || 'How a skyscraper was saved, quietly', 0, -140, { size: 28, color: '#4a4a4a', font: FONTS.serif, weight: 400, italic: true });
  g.save(); g.translate(-120, 30); citicorp(g, 0, 150, 0.22, { night: false, church: true }); g.restore();
  for (let c = 0; c < 2; c++) for (let i = 0; i < 15; i++) { const lx = 10 + c * 120, ly = -90 + i * 22, w = 100 - (H32(i + c * 30) * 30); seg(g, [[lx, ly], [lx + w, ly]], 6, alpha('#3a3a3a', 0.5)); }
  for (let i = 0; i < 4; i++) seg(g, [[-230, 250 + i * 22], [230 - H32(i) * 80, 250 + i * 22]], 6, alpha('#3a3a3a', 0.5));
  g.restore(); }
// hand-drawn looking calculation sheet. o: { reveal 0..1, check 0..1, flaw 0..1 (the assumption note turns red) }
export function calcSheet(g, x, y, s, o = {}) { const t = o.t || 0, rv = o.reveal ?? 1; g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -300, -380, 600, 760, 14); g.fillStyle = '#eaf2f6'; g.fill(); for (let i = 0; i < 22; i++) seg(g, [[-280, -320 + i * 32], [280, -320 + i * 32]], 1.5, 'rgba(60,120,170,.25)'); seg(g, [[-220, -380], [-220, 380]], 2, 'rgba(220,80,80,.35)');
  const lines = ['F = q · A · Cd', 'q = ½ ρ v²', 'M = F · h / 2', 'σ = M / S', 'σ ≤ σ allow  ✓'];
  lines.forEach((s2, i) => { const u = clamp(rv * lines.length - i); if (u <= 0) return; g.save(); g.beginPath(); g.rect(-210, -330 + i * 96, 480 * u, 90); g.clip(); text(g, s2, -200, -280 + i * 96, { size: 52, color: '#1c3a5a', font: FONTS.serif, weight: 700, align: 'left', italic: true }); g.restore(); });
  const ck = o.check || 0; if (ck > 0) check(g, 200, -300, 1.2 * ease.outBack(clamp(ck)), '#1f9e5a');
  const fl = o.flaw || 0; if (fl > 0) { g.save(); g.translate(0, 250); g.rotate(-0.06); g.scale(ease.outBack(clamp(fl * 2)), ease.outBack(clamp(fl * 2)));
    rr(g, -230, -70, 460, 140, 10); g.fillStyle = mix('#ffe58a', '#ff6a4a', clamp(fl * 2 - 1)); g.fill(); text(g, 'ASSUME: WIND HEAD-ON', 0, 0, { size: 40, color: '#2a1a08', font: FONTS.ui, weight: 900 }); g.restore();
    if (fl > 0.5) { g.save(); g.globalAlpha = clamp(fl * 2 - 1); ring(g, 0, 250, 245 + 6 * Math.sin(t * 8), 8, AMBER.red); g.restore(); } }
  g.restore(); }
// a padlock/check badge
export function lockBadge(g, x, y, s, k = 1, c = BLUE.good) { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * k, s * k); glow(g, 0, 0, 200, c, 0.35); circle(g, 0, 0, 110, alpha('#04101c', 0.92)); ring(g, 0, 0, 110, 10, c);
  g.strokeStyle = c; g.lineWidth = 16; g.beginPath(); g.arc(0, -24, 38, Math.PI, 0); g.stroke(); rr(g, -56, -24, 112, 86, 16); g.fillStyle = c; g.fill(); circle(g, 0, 14, 12, '#04101c'); g.restore(); }
// load meter: a vertical bar that fills to `v` (1 = design load); over 1 turns amber/red
export function loadBar(g, x, y, w, h, v, t, o = {}) { rr(g, x - w / 2, y - h, w, h, 18); g.fillStyle = 'rgba(6,22,36,.92)'; g.fill(); g.strokeStyle = alpha(BLUE.ice, 0.6); g.lineWidth = 4; g.stroke();
  const max = o.max || 1.6, fh = h * clamp(v / max), c = v > 1.02 ? mix(AMBER.hot, AMBER.red, clamp((v - 1) / 0.4)) : BLUE.ice;
  rr(g, x - w / 2 + 10, y - fh + 4, w - 20, Math.max(0, fh - 14), 12); g.fillStyle = c; g.fill(); if (v > 1) glow(g, x, y - fh, w * 1.2, c, 0.35);
  const ly = y - h * (1 / max); seg(g, [[x - w / 2 - 30, ly], [x + w / 2 + 30, ly]], 4, '#ffffff'); label(g, o.mark || 'DESIGN', x, ly + 34, { size: 26, color: '#ffffff' }); }
