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

// ---------- Tacoma Narrows pieces (Dec 2026): pseudo-3D twisting bridge, deck cross-sections, airflow, glass, loop, textbook ----------
const TAU = Math.PI * 2;
const stressHot = (k) => k < 0.5 ? mixc(ENG.steel, '#ffb040', k * 2) : mixc('#ffb040', ENG.compression, (k - 0.5) * 2);
function mixc(a, b, k) { const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k))).join(',')})`; }

// Suspension bridge in an oblique 3/4 view whose deck twists (torsional flutter). Main span between towers at x-w/2 .. x+w/2, deck at y.
// o: { t, twist 0..1 (amplitude), freq (rad/s), nodes (1 = one twist node at mid-span, the Tacoma mode), b (deck half-width px),
//      depth [dx,dy] (screen direction of "into the scene"), th (tower height), side (side-span length px), girder (solid side girders, default true),
//      stress 0..1 (hangers glow amber/red), snap 0..1 (mid-span hangers break), drop 0..1 (centre of the span falls), waterY, tint (deck colour) }
export function ribbonBridge(g, x, y, w, o = {}) {
  const t = o.t || 0, A = (o.twist ?? 0) * 0.8, fq = o.freq ?? 2.4, nodes = o.nodes ?? 1, b = o.b ?? 62, D = o.depth || [0.66, -0.4], th = o.th ?? 360;
  const side = o.side ?? w * 0.22, x0 = x - w / 2, girderH = o.girder === false ? 0 : (o.girderH ?? 34), drop = clamp(o.drop || 0), waterY = o.waterY ?? y + 260;
  const deckCol = o.tint || '#b9c6d2', cableCol = o.cable || ENG.ink, N = 64;
  const theta = (u) => (u <= 0 || u >= 1 ? 0 : A * Math.sin((nodes + 1) * Math.PI * u) * Math.sin(fq * t + (o.phase || 0)));
  const fallen = (u) => drop > 0 && u > 0.2 && u < 0.8;
  const fall = (u) => (fallen(u) ? drop * drop * (waterY - y + 160) : 0);
  const pt = (u, s, k = 1) => { const th0 = theta(u) + (fallen(u) ? drop * 0.5 * Math.sin(u * 9) : 0), c = Math.cos(th0), sn = Math.sin(th0);   // s = -1 near edge, +1 far edge, k = fraction of half-width
    return [x0 + u * w + s * k * b * c * D[0], y + fall(u) + s * k * b * (c * D[1] - sn)]; };
  const nrm = (u) => { const th0 = theta(u), sn = Math.sin(th0), c = Math.cos(th0); return [-sn * D[0], -sn * D[1] - c]; };
  const us = []; for (let i = 0; i <= N; i++) us.push(i / N);
  const sideU = (k) => (-side / w) * (1 - k);                        // left side span u in [-side/w, 0]
  const cableY = (u) => (u < 0 ? y - th + (th - 40) * clamp(-u / (side / w)) : u > 1 ? y - th + (th - 40) * clamp((u - 1) / (side / w)) : y - th + 26 + (th - 70) * 4 * u * (1 - u));
  const cablePt = (u, s) => [x0 + u * w + s * b * D[0], cableY(u) + s * b * D[1]];
  // water
  if (o.water !== false) { g.fillStyle = 'rgba(8,30,48,.92)'; g.fillRect(-E.W, waterY, E.W * 3, E.H); for (let i = 0; i < 6; i++) { const yy = waterY + 14 + i * 26, pts = []; for (let xx = -40; xx <= E.W + 40; xx += 30) pts.push([xx, yy + Math.sin(xx * 0.02 + t * 1.6 + i) * 4]); seg(g, pts, 2, alpha(ENG.ink, 0.12 - i * 0.015)); } }
  const tower = (u, s) => { const [bx, by] = [x0 + u * w + s * b * D[0], y + s * b * D[1]]; rr(g, bx - 14, by - th - 10, 28, th + (waterY - by) + 20, 6); g.fillStyle = s > 0 ? '#3c4a58' : '#56677a'; g.fill(); };
  const edgeCable = (s) => { const pts = []; for (let i = 0; i <= 80; i++) { const u = -side / w + (i / 80) * (1 + 2 * side / w); pts.push(cablePt(u, s)); } seg(g, pts, s > 0 ? 5 : 7, s > 0 ? alpha(cableCol, 0.55) : cableCol); };
  const hangers = (s) => { const H = 30; for (let i = 1; i < H; i++) { const u = i / H, top = cablePt(u, s); let bot = pt(u, s), k = o.stress ? clamp(Math.abs(theta(u)) / 0.6 * o.stress * 1.6) : 0; const col = k > 0 ? stressHot(k) : alpha(cableCol, s > 0 ? 0.4 : 0.75), lw = s > 0 ? 2.5 : 3.5;
      if (fallen(u)) { seg(g, [top, [top[0], top[1] + 50]], lw, alpha(cableCol, 0.5)); continue; }
      const broken = o.snap > 0 && Math.abs(u - 0.5) < 0.12 && (i % 2 === 0);
      if (broken) { const r = ease3(o.snap), mid = (top[1] + bot[1]) / 2; seg(g, [top, [top[0] + Math.sin(i + t * 20) * 14 * (1 - r), lerp(mid, top[1] + 20, r)]], lw, col); seg(g, [bot, [bot[0], lerp(mid, bot[1] - 14, r)]], lw, col); if (o.snap < 0.6) glow(g, top[0], mid, 50, ENG.compression, 0.8 * (1 - o.snap)); continue; }
      seg(g, [top, bot], lw, col); if (k > 0.45 && s < 0) glow(g, bot[0], bot[1], 26 + 30 * k, k > 0.75 ? ENG.compression : '#ffb040', 0.5 * k); } };
  const deck = (u0, u1, fallenPart) => {   // deck surface + girders between u0..u1
    const seq = us.filter(u => u >= u0 - 1e-6 && u <= u1 + 1e-6);
    for (let i = 0; i < seq.length - 1; i++) { const a = seq[i], c = seq[i + 1], th0 = theta((a + c) / 2), lit = clamp(0.5 + Math.sin(th0) * 0.9);
      if (girderH) { const n0 = nrm(a), n1 = nrm(c), F0 = pt(a, 1), F1 = pt(c, 1); poly(g, [[F0[0] + n0[0] * girderH * 0.4, F0[1] + n0[1] * girderH * 0.4], [F1[0] + n1[0] * girderH * 0.4, F1[1] + n1[1] * girderH * 0.4], [F1[0] - n1[0] * girderH, F1[1] - n1[1] * girderH], [F0[0] - n0[0] * girderH, F0[1] - n0[1] * girderH]], '#2c3946'); }
      poly(g, [pt(a, -1), pt(c, -1), pt(c, 1), pt(a, 1)], mixc('#4e5d6c', deckCol, lit));
      if (i % 2 === 0) seg(g, [pt(a, 0, 0), pt(c, 0, 0)], 3, alpha('#ffe9a8', 0.55));
      if (girderH) { const n0 = nrm(a), n1 = nrm(c), N0 = pt(a, -1), N1 = pt(c, -1); poly(g, [[N0[0] + n0[0] * girderH * 0.4, N0[1] + n0[1] * girderH * 0.4], [N1[0] + n1[0] * girderH * 0.4, N1[1] + n1[1] * girderH * 0.4], [N1[0] - n1[0] * girderH, N1[1] - n1[1] * girderH], [N0[0] - n0[0] * girderH, N0[1] - n0[1] * girderH]], mixc('#3a4856', '#6d7f90', lit)); } } };
  // far side first, then deck, then near side
  tower(0, 1); tower(1, 1); edgeCable(1); hangers(1);
  for (const [xa, xb] of [[x0 - side, x0], [x0 + w, x0 + w + side]]) { poly(g, [[xa + b * D[0], y + b * D[1]], [xb + b * D[0], y + b * D[1]], [xb - b * D[0], y - b * D[1]], [xa - b * D[0], y - b * D[1]]], mixc('#4e5d6c', deckCol, 0.5)); if (girderH) poly(g, [[xa - b * D[0], y - b * D[1] - girderH * 0.4], [xb - b * D[0], y - b * D[1] - girderH * 0.4], [xb - b * D[0], y - b * D[1] + girderH], [xa - b * D[0], y - b * D[1] + girderH]], '#4a5968'); }
  if (drop > 0) { deck(0, 0.2); deck(0.8, 1); g.save(); g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, waterY + E.H); g.clip(); deck(0.2, 0.8); g.restore();
    if (drop > 0.7) { const k = (drop - 0.7) / 0.3; for (let i = 0; i < 26; i++) { const sx = x0 + w * (0.22 + 0.56 * ((i * 0.618) % 1)), h = (60 + (i * 37) % 120) * Math.sin(Math.PI * clamp(k)); seg(g, [[sx, waterY], [sx + Math.sin(i) * 20, waterY - h]], 6, alpha('#dff6ff', 0.7 * (1 - k * 0.5))); } } }
  else deck(0, 1);
  tower(0, -1); tower(1, -1);
  for (const u of [0, 1]) { const a = [x0 + u * w - b * D[0], y - th * 0.62 - b * D[1]], c2 = [x0 + u * w + b * D[0], y - th * 0.62 + b * D[1]]; seg(g, [a, c2], 12, '#56677a'); const a2 = [a[0], y - th + 10 - b * D[1]], c3 = [c2[0], y - th + 10 + b * D[1]]; seg(g, [a2, c3], 12, '#56677a'); }
  edgeCable(-1); hangers(-1);
}
const ease3 = (x) => 1 - (1 - clamp(x)) ** 3;

// Bridge deck cross-section, centred on (x,y), rotated by o.tilt (rad). o: { kind: 'solid' (Tacoma: thin slab + solid plate girders) | 'truss' (deep open truss), s, col, glowCol }
// Returns the obstacle box { x, y, rx, ry } that flow() can use.
export function deckSection(g, x, y, o = {}) { const s = o.s ?? 1, k = o.kind || 'solid', col = o.col || ENG.steel; g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(s, s);
  if (k === 'solid') { rr(g, -200, -22, 400, 16, 4); g.fillStyle = col; g.fill(); for (const sx of [-1, 1]) { rr(g, sx * 200 - 11, -52, 22, 112, 4); g.fillStyle = col; g.fill(); }
    seg(g, [[-188, 44], [188, 44]], 6, alpha(col, 0.55)); if (o.glowCol) glow(g, 0, 0, 260, o.glowCol, 0.18); }
  else { const T = -14, B = 150, c = col; seg(g, [[-215, T], [215, T]], 12, c); seg(g, [[-200, B], [200, B]], 8, c); for (const sx of [-200, -67, 67, 200]) seg(g, [[sx, T], [sx, B]], 6, c);
    for (const [a, bb] of [[-200, -67], [-67, 67], [67, 200]]) { seg(g, [[a, T], [bb, B]], 4, alpha(c, 0.8)); seg(g, [[bb, T], [a, B]], 4, alpha(c, 0.8)); } }
  g.restore(); return k === 'solid' ? { x, y, rx: 210 * s, ry: 60 * s } : { x, y: y + 68 * s, rx: 215 * s, ry: 90 * s }; }

// Animated airflow streamlines from x0 to x1 across rows y0..y1. o: { t, n, mode: 'block' (deflects around obs, sheds vortices) | 'pass' (straight through), obs, tilt, color, wake, speed, lw, a }
export function flow(g, o = {}) { const { t = 0, n = 9, x0 = 0, x1 = E.W, y0 = E.H * 0.35, y1 = E.H * 0.65, mode = 'pass', obs = null, color = '#9af2ff', wake = '#ff8a1f', speed = 420, lw = 4, a = 0.85, tilt = 0 } = o;
  g.save(); g.setLineDash([46, 26]); g.lineDashOffset = -t * speed; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const yi = lerp(y0, y1, (i + 0.5) / n), pts = [];
    for (let xx = x0; xx <= x1; xx += 10) { let yy = yi;
      if (obs && mode === 'block') { const d = yi - obs.y, bell = Math.exp(-(((xx - obs.x) / (obs.rx * 1.05)) ** 2)), push = Math.max(0, obs.ry * 1.5 - Math.abs(d)), behind = clamp((xx - obs.x) / obs.rx);
        yy += (d >= 0 ? 1 : -1) * push * bell * 1.1 + tilt * obs.ry * 1.6 * bell * (d < 0 ? 1.2 : 0.6) * Math.tanh((xx - obs.x) / (obs.rx * 0.6));
        yy += Math.exp(-Math.abs(d) / obs.ry) * behind * 26 * Math.sin(xx * 0.028 - t * 9 + i); }
      else if (obs) { yy += Math.sin(xx * 0.02 - t * 4 + i) * 2.5; }
      pts.push([xx, yy]); }
    seg(g, pts, lw, alpha(color, a * (0.55 + 0.45 * Math.sin(Math.PI * (i + 0.5) / n)))); }
  g.restore();
  if (obs && mode === 'block') for (let k = 0; k < 6; k++) { const L = Math.max(200, x1 - obs.x - obs.rx), u = ((t * speed * 0.35 + k * L / 3) % L) / L, vx = obs.x + obs.rx + u * L, vy = obs.y + (k % 2 ? 1 : -1) * obs.ry * 0.7, r = 18 + 26 * u, sp = (k % 2 ? 1 : -1);
    g.save(); g.strokeStyle = alpha(wake, 0.85 * (1 - u)); g.lineWidth = 5; g.beginPath(); for (let j = 0; j <= 40; j++) { const an = sp * (j / 40) * TAU * 1.6 + t * 6 * sp, rr2 = r * (j / 40); g.lineTo(vx + Math.cos(an) * rr2, vy + Math.sin(an) * rr2); } g.stroke(); g.restore(); } }

// Wine glass standing on y. o: { t, buzz 0..1 (vibration + sound rings), shatter 0..1, col }
export function wineGlass(g, x, y, s = 1, o = {}) { const t = o.t || 0, bz = o.buzz || 0, sh = clamp(o.shatter || 0), col = o.col || '#dff6ff'; g.save(); g.translate(x, y); g.scale(s, s);
  seg(g, [[-70, 0], [70, 0]], 8, col); seg(g, [[0, 0], [0, -150]], 7, col);
  if (sh <= 0) { const wob = 1 + 0.05 * bz * Math.sin(t * 70); g.save(); g.translate(0, -150); g.scale(wob, 2 - wob);
      g.beginPath(); g.moveTo(-95, -230); g.bezierCurveTo(-110, -90, -60, -10, 0, 0); g.bezierCurveTo(60, -10, 110, -90, 95, -230); g.strokeStyle = col; g.lineWidth = 7; g.stroke();
      g.fillStyle = alpha('#8a1030', 0.75); g.beginPath(); g.moveTo(-88, -120); g.bezierCurveTo(-75, -40, -40, -8, 0, -6); g.bezierCurveTo(40, -8, 75, -40, 88, -120); g.closePath(); g.fill(); seg(g, [[-60, -200], [-70, -120]], 5, alpha('#ffffff', 0.6)); g.restore();
      for (let k = 0; k < 3 && bz > 0; k++) { const r = 150 + ((t * 300 + k * 70) % 210); g.strokeStyle = alpha(col, bz * 0.6 * (1 - (r - 150) / 210)); g.lineWidth = 4; for (const sd of [-1, 1]) { g.beginPath(); g.arc(0, -270, r, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); } } }
  else { for (let i = 0; i < 18; i++) { const an = -Math.PI / 2 + (i / 18 - 0.5) * 2.6 + Math.sin(i * 3.1) * 0.3, v = 300 + (i * 53) % 260, px = Math.cos(an) * v * sh, py = -270 + Math.sin(an) * v * sh + 500 * sh * sh;
      g.save(); g.translate(px, py); g.rotate(i + sh * 8); poly(g, [[0, -22], [14, 12], [-12, 16]], alpha(col, 1 - sh * 0.8)); g.restore(); } glow(g, 0, -270, 220, '#ffffff', 0.6 * (1 - sh)); }
  g.restore(); }

// Feedback-loop icon: two arrows chasing each other round a circle; labels top/bottom (not rotating). o: { t, speed, col, labels, size, k }
export function loopIcon(g, x, y, r, o = {}) { const t = o.t || 0, sp = o.speed ?? 2, col = o.col || '#ff8a1f', lw = o.lw ?? 16, rot = t * sp; glow(g, x, y, r * 1.6, col, 0.25);
  for (let k = 0; k < 2; k++) { const a0 = rot + k * Math.PI + 0.25, a1 = a0 + Math.PI - 0.5; g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    const hx = x + Math.cos(a1) * r, hy = y + Math.sin(a1) * r, tx = -Math.sin(a1), ty = Math.cos(a1), nx = Math.cos(a1), ny = Math.sin(a1); poly(g, [[hx + tx * lw * 2.4, hy + ty * lw * 2.4], [hx + nx * lw * 1.7, hy + ny * lw * 1.7], [hx - nx * lw * 1.7, hy - ny * lw * 1.7]], col); } }

// Open textbook with a title and a sine-wave diagram. o: { title, col, ink }
export function textbook(g, x, y, s = 1, o = {}) { const col = o.col || '#eef2f4', ink = o.ink || '#22303e'; g.save(); g.translate(x, y); g.scale(s, s);
  poly(g, [[-300, -150], [-10, -170], [-10, 170], [-300, 150]], col); poly(g, [[10, -170], [300, -150], [300, 150], [10, 170]], mixc('#eef2f4', '#c8d0d6', 0.3)); seg(g, [[0, -172], [0, 172]], 6, alpha(ink, 0.35));
  g.save(); g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillStyle = ink; g.fillText(o.title || 'RESONANCE', -155, -100); g.restore();
  for (let i = 0; i < 6; i++) rr(g, -270, -50 + i * 32, 230 - (i % 3) * 40, 10, 5), g.fillStyle = alpha(ink, 0.25), g.fill();
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([40 + u * 230, Math.sin(u * TAU * 2.5) * 60 * Math.sin(Math.PI * u) - 10]); } seg(g, pts, 6, '#2a6ab0'); seg(g, [[40, -10], [270, -10]], 2, alpha(ink, 0.4));
  for (let i = 0; i < 3; i++) rr(g, 40, 90 + i * 26, 220 - i * 50, 9, 4), g.fillStyle = alpha(ink, 0.25), g.fill(); g.restore(); }
