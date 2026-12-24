// Gear Machine 3D test: Blender renders (shot.clip -> build/blender) with studio overlays on top.
// Fact (hedged): Arthur Ganson's "Machine with Concrete": 12 gear pairs, each 1:50; the motor spins ~200 rpm,
// the last gear (set in concrete) would need over 2 trillion years for one turn.
// Layout centred (x = 50%), text <= 75% wide, overlays in the top band, captions (y ~ 79%) left clear.
// Pop-ins are keyed to spoken words with cue() (fallback: fraction of the shot).
import { E, registerShot, text, linGrad, alpha, clamp, prog, FONTS } from '/engine/core.js';
import { X, Y, CX, BLUE, AMBER, cue, pop, head, tag, card } from '../props/tkit.js';

const reg = (id, draw) => registerShot(id, { draw });
// dark scrims top and bottom so text and captions read over the 3D
function scrim(g, top = 0.36, bot = 0.3) {
  g.fillStyle = linGrad(g, 0, 0, 0, Y(top), ['rgba(2,6,12,.85)', 'rgba(2,6,12,0)']); g.fillRect(0, 0, E.W, Y(top));
  g.fillStyle = linGrad(g, 0, Y(1 - bot), 0, E.H, ['rgba(2,6,12,0)', 'rgba(2,6,12,.8)']); g.fillRect(0, Y(1 - bot), E.W, Y(bot));
}

// 1 HOOK: headline fully visible on frame 1 over the blurred motor gear; tag lands on "never"
reg('g01', (g, t, info) => {
  scrim(g);
  head(g, 'THE LAST GEAR', 0.12, 118, '#ffffff');
  head(g, 'WILL NEVER TURN', 0.195, 132, AMBER.hot, 1, { glow: 'rgba(255,138,31,.55)' });
  tag(g, 'MOTOR: 200 RPM', 0.285, pop(t, cue(info, 'never', 0.6)), 'rgba(14,52,80,.95)', 50);
});

// 2 glide down the train: "50× SLOWER" on "fifty", then the pair counter ticks 1 -> 12
const T0 = 1.3, STEP = 0.14;
reg('g02', (g, t, info) => {
  scrim(g, 0.42);
  head(g, 'EACH GEAR PAIR', 0.12, 104, '#ffffff', pop(t, cue(info, 'each', 0.02)));
  head(g, '50× SLOWER', 0.195, 150, BLUE.cyan, pop(t, cue(info, 'fifty', 0.36)), { glow: 'rgba(61,224,255,.5)' });
  const n = clamp(Math.floor((t - T0) / STEP) + 1, 0, 12);
  if (n > 0) { const k = 1 + 0.1 * (1 - prog(t, T0 + (n - 1) * STEP, T0 + (n - 1) * STEP + 0.12));
    card(g, 0.315, 'GEAR PAIRS', `${n} / 12`, k * pop(t, T0, 0.2), { h: 170, w: 0.52, size: 88, color: n === 12 ? BLUE.gold : '#ffffff' }); }
});

// 3 payoff: "12 PAIRS LATER" -> "ONE TURN TAKES" on "one" -> card on "over", universe line after "years"
reg('g03', (g, t, info) => {
  scrim(g, 0.48);
  const one = cue(info, 'one', 0.27), over = cue(info, 'over', 0.51), yrs = cue(info, 'years', 0.76);
  if (t < one) head(g, '12 PAIRS LATER', 0.12, 104, BLUE.ice, pop(t, 0.1));
  else head(g, 'ONE TURN TAKES', 0.12, 104, '#ffffff', pop(t, one));
  card(g, 0.25, 'OVER', '2 TRILLION YEARS', pop(t, over), { h: 210, w: 0.74, size: 90, line: AMBER.hot, color: BLUE.gold });
  const k = pop(t, yrs + 0.6);
  if (k > 0) { g.save(); g.translate(X(CX), Y(0.36)); g.scale(k, k);
    text(g, '100× THE AGE OF THE UNIVERSE', 0, 0, { size: 50, color: '#ffffff', font: FONTS.ui, weight: 900, stroke: 8, strokeColor: 'rgba(0,4,10,.95)' }); g.restore(); }
  const a = clamp((t - yrs - 0.9) / 0.4);
  if (a > 0) text(g, "ARTHUR GANSON · 'MACHINE WITH CONCRETE'", X(CX), Y(0.405), { size: 28, color: alpha(BLUE.ice, 0.9), font: FONTS.ui, weight: 800, alpha: a, spacing: 2 });
});
