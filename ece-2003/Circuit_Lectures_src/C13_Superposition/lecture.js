/* C13 LINEARITY AND SUPERPOSITION v1.1.0 (C13_Superposition/lecture.js)
   The page "Linearity and Superposition: slide mockups" (88,150 bytes, SHA-256 0b76c752…fa99cf, version
   1797974557-a5dd, approved by Doug, used as is, 23 Dec 2026): the opening, four teaching slides, a worked example, the
   summary with a checked exit ticket, the superposition lab and four experiments with a worksheet. The first release of
   C13 (v1.0.0, Doug's file name). The page markup is C13_Superposition/body.html; this script runs each player and its
   staged parts, moves the charge dots through slide 3's two one-source circuits, solves the lab and keeps the worksheet.
   Built on shell v07 (its players, charge dots and Your-turn problem) and core v2 (its number format num and DOM helpers),
   as C12 Current Division v2.1.0. v1.1.0 (Weeks 1-4 fix pass, 29 Dec 2026): linearity is defined by homogeneity and
   additivity, with the straight v-i line as the resistor's case (PPR-C13-001); one Your-turn problem (decision D1).
   Model: ideal, linear, lumped elements and ideal independent sources, DC steady state. The lab: a DC voltage source V_s of
   0 to 24 V through R1 to node a, a DC current source I_s of 0 to 5 A into node a, and R2 from node a to the bottom node,
   R1 and R2 of 1 to 20 Ω; each source on or off. Voltages in V, currents in A, resistances in Ω, admittances in ℧ (mhos),
   powers in W.
   Sign conventions: passive sign convention; v_a is node a's voltage measured from the bottom node, + at node a; i1 flows
   in R1 from the voltage source toward node a, i2 down through R2, and I_s into node a; KCL at node a: i1 + I_s = i2. A
   voltage source turned off is a short (0 V), a current source turned off an open (0 A). Linearity theorem:
   v_a = k1 V_s + k2 I_s with k1 = R2/(R1 + R2) and k2 = R1 R2/(R1 + R2) Ω. Power P = v_a²/R2 is not the sum of the
   one-source powers. Charge dots move in the direction of the current.
   Colours (decision D4): voltage blue, current red, power green; slide 1's three v-i relations are blue, told apart by
   line style (resistor solid, independent source dashed "12 6", nonlinear dotted "3 5"); the two parts of v_a are both
   full blue, parted by a page-coloured gap and each labelled. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Charge dots (the page's paths, slide 3 only): the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's
   colour, spaced 90 divided by the value I given here and no closer than 11 (DOT_STYLE.colour), in the drawing units of
   each one-source circuit (drawn at 0.9 scale). I = the branch current (A) / DOT_A, so 45 divided by the current. Left
   circuit (V_s alone, from stage 1): 0.75 A round the loop through R1 and R2. Right circuit (I_s alone, from stage 3): from
   the source's arrow end up and left, 0.5 A down through R2 and 1.5 A through R1 and the short, back along the bottom; the
   dots of the two paths add on the wire they share, as KCL says. */
const DOT_CLS = 'f-cur';                  /* the current's colour (red) */
const DOT_A = 0.5;                        /* A per dot unit on slide 3 (45 / i apart) */
const S3 = { Vs: 12, Is: 2, R1: 4, R2: 12 };   /* V, A, Ω, Ω: slide 3's circuit */
const S3_PATHS = {
  vs: [[40, 98], [40, 30], [200, 30], [200, 210], [40, 210], [40, 142]],          /* V_s alone: + terminal, R1, R2, back */
  r2: [[320, 96], [320, 30], [200, 30], [200, 210], [320, 210], [320, 144]],      /* I_s alone: through R2 */
  r1: [[320, 96], [320, 30], [40, 30], [40, 210], [320, 210], [320, 144]]         /* I_s alone: through R1 and the short */
};
const S3_FROM = { vs: 1, is: 3 };         /* the stage (from 1) at which each circuit's dots appear (the page's) */
/* Lab: the page's sliders and switches, as the lab opens. */
const LAB_DEF = { V: 12, I: 2, R1: 4, R2: 12, onV: true, onI: true };   /* V, A, Ω, Ω */
const BAR = { x0: 40, len: 600, vMin: 30 };   /* px, px, V: the bar starts at x0 and is len px for max(vMin, v_a) */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
const K_DP = 3;                           /* decimals of k1 (the page's toFixed(3)) */
const P_DP = 2;                           /* decimals of a power (the page's toFixed(2)) */
const BAR_LBL_MIN = 34;                   /* px: a lab bar part this wide or wider carries its label (Vₛ or Iₛ) */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const PAR_DP = 2;                         /* decimals of the worked example's 1.33 Ω (R1 ∥ R3) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. */
const SHOWN = {
  pre: { vs: 9, is: 6, va: 15 },
  s1: { R: 4, homog: [[1, 4], [2, 8]], add: [1, 2, 12], src: 12, x0: 110, y0: 280, pxA: 100, pxV: 18, end: [420, 56.8], srcY: 64, dots: [[210, 208], [310, 136]] },
  s2: { Vs: 12, Is: 2, R1: 4, R2: 12, va: 15, third: 5, k1: 0.75, k2: 3, parts: [9, 6] },
  s3: { va1: 9, Yeq: 0.333, va2: 6, va: 15, pxV: 16, bars: [144, 96], dot: { vs: 0.75, r1: 1.5, r2: 0.5 } },
  s4: { i1a: 0.75, i1b: -1.5, split: 1.5, i1: -0.75, P: 18.75, P1: 6.75, P2: 3, Psum: 9.75, cross: 9, pxW: 6, bars: [112.5, 40.5, 18] },
  worked: { V1: 10, V2: 6, R1: 2, R2: 4, R3: 4, par23: 2, par13: 1.33, va1: 5, va2: 1.5, va: 6.5, kcl: [-1.75, 1.625, 0.125], doubled: 3, vaDoubled: 8 },
  exit: { q1: { k1: 0.75, k2: 3, Vs: 8, Is: 1, ans: 9 }, q2: { parts: [4, -1], ans: 3 }, q3: { R: 2, i: [3, 1], ans: 32 }, q4: { Vs: 24, Is: 2, ans: 24 } },
  exp: { e1: { V: 12, I: 2, R1: 4, R2: 12, va1: 9, va2: 6, va: 15 }, e2: { V: 24, va1: 18, va: 24 }, e3: { P: 18.75, P1: 6.75, P2: 3, sum: 9.75 }, e4: { V: 12, I: 3, R1: 6, R2: 3, va1: 4, par: 2, va2: 6, va: 10 } }
};
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Kirchhoff', 'Helmholtz', 'Superposition'],
  s1: ['Linear', 'Homogeneity', 'Additivity', 'L, C, dependent', 'Sources', 'Nonlinear'],
  s2: ['Circuit', 'KCL', 'Ohm’s law', 'Substitute', 'Solve', 'Any values', 'Theorem'],
  s3: ['I_s off', 'v_a′', 'V_s off', 'v_a″', 'Add', 'Off means', 'Steps'],   /* x_ab: drawn by the shell as italic + subscript */
  s4: ['i_1′', 'i_1″', 'Sum', 'P total', 'Sum of P', 'Why'],
  s5: ['Find v', '10 V alone', '6 V alone', 'Add', 'KCL check', 'Scale']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). Slide 2's circuit with
   new values: V_s = 20 V through R1 = 5 Ω to node a, I_s = 3 A into node a, R2 = 20 Ω to the bottom. V_s alone:
   v_a′ = 20 × 20/25 = 16 V; I_s alone: v_a″ = 3 × (5 ∥ 20) = 12 V; v_a = 28 V. Answers recomputed in
   tests/independent_check.py. */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A 20 V source feeds node a through R_1 = 5 Ω, a 3 A current source feeds node a, and R_2 = 20 Ω runs from node a to the bottom node (slide 2\'s circuit with new values). By superposition, find v_a′ (the 20 V source alone), v_a″ (the 3 A source alone) and v_a.'],
  fields: [{ k: 'p1', name: 'v_a′', ans: 16, unit: 'V', tol: 0.05 }, { k: 'p2', name: 'v_a″', ans: 12, unit: 'V', tol: 0.05 },
    { k: 'va', name: 'v_a', ans: 28, unit: 'V', tol: 0.05 }],
  wrong: [{ k: 'p1', val: 4, msg: 'That is the voltage across R_1. Node a is the top of R_2, so R_2 goes on top of the divider.' },
    { k: 'p2', val: 60, msg: 'That leaves R_1 out. With the voltage source off it is a short, so R_1 is in parallel with R_2.' },
    { k: 'p2', val: 75, msg: 'That puts R_1 and R_2 in series. With the voltage source shorted they are in parallel.' },
    { k: 'va', val: 64, msg: 'That adds 4 V and 60 V: check each part again, then add.' }],
  hints: ['Turn the current source off (an open): the voltage source then drives R_1 and R_2 in series. Turn the voltage source off (a short): the current source then feeds R_1 and R_2 in parallel.',
    'Each part is the node voltage with one source on; v_a is the parts added, each with its sign.'],
  done: 'All three right: v_a′ = 20 × 20/(5 + 20) = 16 V; v_a″ = 3 × (5 ∥ 20) = 3 × 4 = 12 V; v_a = 16 + 12 = 28 V. Check, KCL at a: (20 − 28)/5 + 3 = 1.4 A = 28/20.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** The share x Rb/(Ra + Rb) of x: read with a voltage x (V), the voltage across Rb of a series divider Ra, Rb; read with a
    current x (A), the current in Ra of two in parallel, Ra and Rb (the same formula, the divider duality). */
function share(x, Ra, Rb) { return x * Rb / (Ra + Rb); }
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slides 1 to 4 and the worked example; slide 3's dots follow its stage. */
function slides() {
  staged('s1', 1);
  staged('s2', 2);
  staged('s3', 3, slide3Dots());
  staged('s4', 4);
  staged('s5', 5);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell's Flow moves the dots each frame while motion is on (not under reduced motion, not after Freeze dots). */
/** Slide 3's dots: the V_s-alone loop in the left circuit, the two I_s-alone branches in the right; returns show(stage). */
function slide3Dots() {
  const layers = $('ls3').querySelectorAll('.flowlayer');
  const iv = S3.Vs / (S3.R1 + S3.R2), ir1 = share(S3.Is, S3.R1, S3.R2), ir2 = share(S3.Is, S3.R2, S3.R1);
  const left = [Flow(layers[0], S3_PATHS.vs, iv / DOT_A, DOT_STYLE.colour, DOT_CLS)];
  const right = [Flow(layers[1], S3_PATHS.r2, ir2 / DOT_A, DOT_STYLE.colour, DOT_CLS), Flow(layers[1], S3_PATHS.r1, ir1 / DOT_A, DOT_STYLE.colour, DOT_CLS)];
  /** Show each circuit's dots from its first stage (s from 1). */
  return function (s) {
    left.forEach(function (f) { f.show(s >= S3_FROM.vs); });
    right.forEach(function (f) { f.show(s >= S3_FROM.is); });
  };
}
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* V_s (V) through R1 to node a, I_s (A) into node a, R2 from node a to the bottom (Ω); a source turned off is a short (V_s)
   or an open (I_s). k1 = R2/(R1 + R2), k2 = R1 R2/(R1 + R2) Ω; the part from V_s is k1 V_s, the part from I_s is k2 I_s,
   v_a their sum (V); P = v_a²/R2 (W), and with both sources on the one-source powers and their sum (which is not P). The
   bar is v_a, BAR.len px for max(BAR.vMin, v_a), the part from V_s then the part from I_s. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab: k1, k2 (Ω), the two parts and v_a (V), and the powers (W). */
function labSolve(o) {
  const k1 = o.R2 / (o.R1 + o.R2), k2 = par(o.R1, o.R2), v1 = o.onV ? k1 * o.V : 0, v2 = o.onI ? k2 * o.I : 0, v = v1 + v2;
  return { k1: k1, k2: k2, v1: v1, v2: v2, v: v, P: v * v / o.R2, P1: v1 * v1 / o.R2, P2: v2 * v2 / o.R2 };
}
/** The live line (the page's): "k1 = R2/(R1 + R2) = …,  k2 = R1 × R2/(R1 + R2) = … Ω,  va = k1 × Vs + k2 × Is = … V". */
function labLine(o, s) {
  return ['k', H('sub', {}, ['1']), ' = ' + o.R2 + '/(' + o.R1 + ' + ' + o.R2 + ') = ' + num(s.k1, K_DP) + ',  k', H('sub', {}, ['2']),
    ' = ' + o.R1 + ' × ' + o.R2 + '/(' + o.R1 + ' + ' + o.R2 + ') = ' + fx(s.k2) + ' Ω,  v', H('sub', {}, ['a']),
    ' = ' + num(s.k1, K_DP) + ' × ' + (o.onV ? o.V : 0) + ' + ' + fx(s.k2) + ' × ' + (o.onI ? o.I : 0) + ' = ' + fx(s.v1) + ' + ' + fx(s.v2) + ' = ' + fx(s.v) + ' V'];
}
/** Draw the lab: slider readouts, the sources (on, or short and open), the parts, v_a, the powers, the bar, the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vIs', o.I + ' A'); $('Is').setAttribute('aria-valuetext', o.I + ' amperes');
  putText('vR1', o.R1 + ' Ω'); $('R1').setAttribute('aria-valuetext', o.R1 + ' ohms');
  putText('vR2', o.R2 + ' Ω'); $('R2').setAttribute('aria-valuetext', o.R2 + ' ohms');
  $('lvsOn').classList.toggle('away', !o.onV); $('lvsOff').classList.toggle('away', o.onV);
  $('lisOn').classList.toggle('away', !o.onI); $('lisOff').classList.toggle('away', o.onI);
  putText('lvsT', o.onV ? o.V + ' V' : ''); putText('lisT', o.onI ? o.I + ' A' : '');
  putText('lv1', 'from Vₛ: ' + fx(s.v1) + ' V'); putText('lv2', 'from Iₛ: ' + fx(s.v2) + ' V'); putText('lvt', 'vₐ = ' + fx(s.v) + ' V');
  putText('lp', 'power in R₂: ' + num(s.P, P_DP) + ' W');
  putText('lp2', o.onV && o.onI ? 'each alone: ' + num(s.P1, P_DP) + ' + ' + num(s.P2, P_DP) + ' = ' + num(s.P1 + s.P2, P_DP) + ' W' : '');
  const sc = BAR.len / Math.max(BAR.vMin, s.v);
  $('lb1').setAttribute('x', BAR.x0); $('lb1').setAttribute('width', (s.v1 * sc).toFixed(1));
  $('lb2').setAttribute('x', (BAR.x0 + s.v1 * sc).toFixed(1)); $('lb2').setAttribute('width', (s.v2 * sc).toFixed(1));
  [['lbt1', BAR.x0, s.v1 * sc], ['lbt2', BAR.x0 + s.v1 * sc, s.v2 * sc]].forEach(function (q) {
    $(q[0]).setAttribute('x', (q[1] + q[2] / 2).toFixed(1)); $(q[0]).classList.toggle('away', q[2] < BAR_LBL_MIN);
  });
  setKids($('liveeq'), labLine(o, s));
  $('lslab').setAttribute('aria-label', 'Superposition lab: two sources, each on or off. ' + $('liveeq').textContent + '.');
}
/** Build the lab: the four sliders and the two switches. */
function lab() {
  [['Vs', 'V'], ['Is', 'I'], ['R1', 'R1'], ['R2', 'R2']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    /** A slider moved: store its value and redraw. */
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  [['onV', 'onV'], ['onI', 'onI']].forEach(function (q) {
    const cb = $(q[0]);
    cb.checked = LAB[q[1]];
    /** A source switched on or off: store it and redraw. */
    cb.addEventListener('change', function (e) { LAB[q[1]] = e.target.checked; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  /** Whether x shown to dp decimals is y (EXACT: equal up to binary rounding). */
  const at = function (x, y, dp) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, -dp) + FLOAT_SLACK; };
  /** Stop the page: what disagrees. */
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  /** v_a (V) of the slide 2 circuit: V through Ra to node a, I into node a, Rb to the bottom (nodal equation solved). */
  const node = function (V, I, Ra, Rb) { return (V / Ra + I) / (1 / Ra + 1 / Rb); };
  const P = SHOWN.pre;
  if (!at(node(S3.Vs, 0, S3.R1, S3.R2), P.vs, EXACT) || !at(node(0, S3.Is, S3.R1, S3.R2), P.is, EXACT) || !at(P.vs + P.is, P.va, EXACT)) fail('predict');
  /** The drawn point (px) of (i A, v V) on slide 1's graph. */
  const a = SHOWN.s1, px = function (i, v) { return [a.x0 + a.pxA * i, a.y0 - a.pxV * v]; };
  if (a.homog.some(function (q, k) { return !at(a.R * q[0], q[1], EXACT) || !at(px(q[0], q[1])[0], a.dots[k][0], EXACT) || !at(px(q[0], q[1])[1], a.dots[k][1], EXACT); })
    || !at(a.R * (a.add[0] + a.add[1]), a.add[2], EXACT) || !at(a.R * a.add[0] + a.R * a.add[1], a.add[2], EXACT)
    || !at((a.y0 - a.end[1]) / a.pxV / ((a.end[0] - a.x0) / a.pxA), a.R, EXACT) || !at(a.y0 - a.pxV * a.src, a.srcY, EXACT)) fail('slide 1');
  const b = SHOWN.s2, va2 = node(b.Vs, b.Is, b.R1, b.R2);
  if (!at(va2, b.va, EXACT) || !at((b.Vs - va2) / b.R1 + b.Is, va2 / b.R2, EXACT) || !at(b.Vs / b.R1 + b.Is, va2 / b.R1 + va2 / b.R2, EXACT) || !at(va2 / 3, b.third, EXACT)
    || !at(b.R2 / (b.R1 + b.R2), b.k1, EXACT) || !at(par(b.R1, b.R2), b.k2, EXACT) || !at(b.k1 * b.Vs, b.parts[0], EXACT) || !at(b.k2 * b.Is, b.parts[1], EXACT)
    || !at(b.parts[0] + b.parts[1], b.va, EXACT)) fail('slide 2');
  const c = SHOWN.s3, yeq = 1 / S3.R1 + 1 / S3.R2;
  if (!at(share(S3.Vs, S3.R1, S3.R2), c.va1, EXACT) || !at(yeq, c.Yeq, 3) || !at(S3.Is / yeq, c.va2, EXACT) || !at(c.va1 + c.va2, c.va, EXACT)
    || !at(node(S3.Vs, S3.Is, S3.R1, S3.R2), c.va, EXACT) || !at(c.pxV * c.va1, c.bars[0], EXACT) || !at(c.pxV * c.va2, c.bars[1], EXACT)
    || !at(S3.Vs / (S3.R1 + S3.R2), c.dot.vs, EXACT) || !at(share(S3.Is, S3.R1, S3.R2), c.dot.r1, EXACT) || !at(share(S3.Is, S3.R2, S3.R1), c.dot.r2, EXACT)
    || !at(c.dot.r1 + c.dot.r2, S3.Is, EXACT)) fail('slide 3');
  const d = SHOWN.s4, i1b = -share(S3.Is, S3.R1, S3.R2), vt = node(S3.Vs, S3.Is, S3.R1, S3.R2);
  if (!at(S3.Vs / (S3.R1 + S3.R2), d.i1a, EXACT) || !at(i1b, d.i1b, EXACT) || !at(-i1b, d.split, EXACT) || !at(d.i1a + d.i1b, d.i1, EXACT) || !at((S3.Vs - vt) / S3.R1, d.i1, EXACT)
    || !at(vt * vt / S3.R2, d.P, EXACT) || !at(c.va1 * c.va1 / S3.R2, d.P1, EXACT) || !at(c.va2 * c.va2 / S3.R2, d.P2, EXACT) || !at(d.P1 + d.P2, d.Psum, EXACT)
    || !at(2 * c.va1 * c.va2 / S3.R2, d.cross, EXACT) || !at(d.Psum + d.cross, d.P, EXACT) || d.Psum === d.P
    || [d.P, d.P1, d.P2].some(function (p, k) { return !at(d.pxW * p, d.bars[k], EXACT); })) fail('slide 4');
  /** v_a (V) of the worked example with sources V1 and V2 (V): its nodal equation solved. */
  const W = SHOWN.worked, wv = function (V1, V2) { return (V1 / W.R1 + V2 / W.R2) / (1 / W.R1 + 1 / W.R2 + 1 / W.R3); };
  const w1 = share(W.V1, W.R1, par(W.R2, W.R3)), w2 = share(W.V2, W.R2, par(W.R1, W.R3)), wt = wv(W.V1, W.V2);
  if (!at(par(W.R2, W.R3), W.par23, EXACT) || !at(par(W.R1, W.R3), W.par13, PAR_DP) || !at(w1, W.va1, EXACT) || !at(w2, W.va2, EXACT) || !at(w1 + w2, W.va, EXACT) || !at(wt, W.va, EXACT)
    || !at((wt - W.V1) / W.R1, W.kcl[0], EXACT) || !at(wt / W.R3, W.kcl[1], EXACT) || !at((wt - W.V2) / W.R2, W.kcl[2], EXACT) || !at(W.kcl[0] + W.kcl[1] + W.kcl[2], 0, EXACT)
    || !at(2 * w2, W.doubled, EXACT) || !at(wv(W.V1, 2 * W.V2), W.vaDoubled, EXACT)) fail('worked example');
  const E = SHOWN.exit;
  if (!at(E.q1.k1, b.k1, EXACT) || !at(E.q1.k2, b.k2, EXACT) || !at(E.q1.k1 * E.q1.Vs + E.q1.k2 * E.q1.Is, E.q1.ans, EXACT)
    || !at(E.q2.parts[0] + E.q2.parts[1], E.q2.ans, EXACT) || !at(Math.pow(E.q3.i[0] + E.q3.i[1], 2) * E.q3.R, E.q3.ans, EXACT)
    || !at(node(E.q4.Vs, E.q4.Is, b.R1, b.R2), E.q4.ans, EXACT) || E.q4.Is !== b.Is) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  /** The lab solved with both sources on. */
  const X = SHOWN.exp, L = function (V, I, R1, R2) { return labSolve({ V: V, I: I, R1: R1, R2: R2, onV: true, onI: true }); };
  if (X.e1.V !== LAB_DEF.V || X.e1.I !== LAB_DEF.I || X.e1.R1 !== LAB_DEF.R1 || X.e1.R2 !== LAB_DEF.R2) fail('experiment 1 start (the lab\'s defaults)');
  const e1 = L(X.e1.V, X.e1.I, X.e1.R1, X.e1.R2), e2 = L(X.e2.V, X.e1.I, X.e1.R1, X.e1.R2), e4 = L(X.e4.V, X.e4.I, X.e4.R1, X.e4.R2);
  if (!at(e1.v1, X.e1.va1, EXACT) || !at(e1.v2, X.e1.va2, EXACT) || !at(e1.v, X.e1.va, EXACT)) fail('experiment 1');
  if (!at(e2.v1, X.e2.va1, EXACT) || !at(e2.v, X.e2.va, EXACT)) fail('experiment 2');
  if (!at(e1.P, X.e3.P, EXACT) || !at(e1.P1, X.e3.P1, EXACT) || !at(e1.P2, X.e3.P2, EXACT) || !at(e1.P1 + e1.P2, X.e3.sum, EXACT)) fail('experiment 3');
  if (!at(e4.v1, X.e4.va1, EXACT) || !at(e4.k2, X.e4.par, EXACT) || !at(e4.v2, X.e4.va2, EXACT) || !at(e4.v, X.e4.va, EXACT)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  /** Open or close the model panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
