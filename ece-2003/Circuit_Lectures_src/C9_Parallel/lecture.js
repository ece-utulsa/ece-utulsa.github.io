/* C9 CIRCUIT ELEMENTS IN PARALLEL v2.1.0 (C9_Parallel/lecture.js)
   The page "Circuit Elements in Parallel: slide mockups" (106,444 bytes, SHA-256 699e2800…044710, version
   1797949260-ba05, approved by Doug for demo release, 22 Dec 2026): the opening, five teaching slides, a worked example,
   the summary with a checked exit ticket, the parallel-branches lab and four experiments with a worksheet. The page markup
   is C9_Parallel/body.html; this script runs each player and its staged parts, moves the charge dots through the parallel
   branches, solves the lab and keeps the worksheet. Built on shell v07 (its players and charge dots) and core v2 (its
   number format num, complex arithmetic and DOM helpers), as C8 Circuit Elements in Series.
   Model: ideal, linear, lumped elements and ideal sources (slide 5's real sources: 0.1 Ω inside each). Slide 3:
   L1 = 6 mH and L2 = 3 mH with a steady 6 V across them; C1 = 2 µF and C2 = 4 µF fully charged at 12 V. Slide 4 and the
   worked example: sinusoidal steady state at one ω (rad/s), phasors with the cosine reference, peak values. The lab: a DC
   source of 0 to 24 V across four resistors of 1 to 12 Ω in parallel. Voltages in V, currents in A, resistances and
   impedances in Ω, conductances, susceptances and admittances in ℧ (mhos), inductance in mH, capacitance in µF, charge
   in µC, angles in degrees.
   Sign conventions: passive sign convention, each branch current entering the + terminal of its element (+ at node a);
   KCL at node a: i − i1 − … − in = 0. Y = 1/Z = I/V = G + jB: Y_R = 1/R, Y_L = 1/(jωL) = −j/(ωL), Y_C = jωC; susceptances
   signed, B_C = ωC positive and B_L = −1/(ωL) negative (as decision D3 signs reactance). Charge dots move in the direction
   of the current; where branches share a wire their dots run along it together. Colours (decision D4): voltage blue,
   current red; admittances in the ink, their sum in orange. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const DEG = Math.PI / 180;                /* rad per degree */
const MH = 1e-3;                          /* H per mH */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints (the drawing scales are in the model text and checked by tests/c9_page_test.js). The exit
   ticket's answers are also checked against the page's data-ans, and each experiment's setting is the one its text
   names. */
const SHOWN = {
  s2: { V: 12, R: [2, 3, 4, 6], i: [6, 4, 3, 2], I: 15, Geq: 1.25, Req: 0.8, two: [3, 6, 2] },
  s3: { V: 6, L1: 6, L2: 3, didt: [1000, 2000], sum: 3000, Leq: 2, VC: 12, C1: 2, C2: 4, q: [24, 48], qsum: 72, Ceq: 6 },
  s4: { y1: { re: 0.4, im: 0.3 }, y2: { re: 0, im: -0.5 }, y3: { re: 0.2, im: 1.0 }, yeq: { re: 0.6, im: 0.8, mag: 1, deg: 53.13 },
    mags: [0.5, 0.5, 1.02], zeq: { mag: 1, deg: -53.13 }, two: { z1: { re: 4, im: 0 }, z2: { re: 0, im: 4 }, zeq: { re: 2, im: 2 } } },
  s5: { i1: 2, i2: 3, aid: 5, opp: 1, v1: 12, v2: 11, r: 0.1, circ: 5, term: 11.5 },
  worked: { W: 1000, R: 5, L: 4e-3, C: 400e-6, VS: 10, yr: 0.2, yl: -0.25, yc: 0.4, y: { re: 0.2, im: 0.15, mag: 0.25, deg: 36.87 }, i: { mag: 2.5, deg: 36.87 },
    ir: { mag: 2, deg: 0 }, il: { mag: 2.5, deg: -90 }, ic: { mag: 4, deg: 90 }, sum: { re: 2, im: 1.5 }, peaks: 8.5, lead: 36.87, bnet: 0.15 },
  pre: { C1: 2, C2: 4, V: 12, qBig: 48 },
  exit: { q1: { R: [3, 6], ans: 2 }, q2: { C: [2, 4], ans: 6 }, q3: { I: [3, 2], ans: 1 }, q4: { G: 0.3, BC: 0.6, BL: -0.2, ans: 0.5 } },
  exp: { e1: { V: 12, R: [12, 12, 12, 12], R4: 4, i4: [1, 3], i: [4, 6] }, e2: { V: 12, R: [8, 8, 8, 8], Geq: 0.5, Req: 2, i: 6, ik: 1.5 },
    e3: { V: 12, R: [2, 3, 4, 6], ik: [6, 4, 3, 2], i: 15, Geq: 1.25 }, e4: { V: 24, R: [6, 8, 12], i: 12, R4: 8, Geq: 0.5 } }
};
/* Charge dots (the page's paths): one path per branch, from the + terminal (or node a) along the top wire, down the
   branch and back along the bottom wire; the dots of branches that share a wire add there, as KCL says. The dots are the
   shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px per unit of the value I
   given here and no closer than 11 px (DOT_STYLE.colour). Slides 1 and 4 name no values: I = 1 for every branch. Slide 2
   and the lab: I = the branch current (A) / DOT_A, so 270 px divided by the current. Slide 3: the inductor branches at
   I = their rate of rise in kA/s (1 and 2); no path runs through a capacitor. Paths in px of each figure's 680-wide
   viewBox; from = the stage (from 1) at which the dots appear. Slide 2's densities come from SHOWN.s2.i (CQ-C9-001). Where
   branches share a wire, their dots run along it together and may sit close together or overlap there: the spacing rule
   holds along each branch's own path, and the shared wire carries the dots of every branch it feeds. */
const DOT_CLS = 'f-cur';                  /* the current's colour (red): class .f-cur of this page's CSS */
const DOT_A = 3;                          /* A per dot unit on slide 2 and in the lab (270 px / i) */
const CHAINS = [
  { svg: 'par1', from: 4, I: [1, 1, 1, 1], paths: [180, 320, 460, 600].map(function (x) { return branchPath(40, 70, 70, x, 260, 260); }) },
  { svg: 'parr', from: 1, I: SHOWN.s2.i.map(function (i) { return i / DOT_A; }), paths: [180, 320, 460, 600].map(function (x) { return branchPath(60, 141, 70, x, 260, 189); }) },
  { svg: 'par3', from: 1, I: [1, 2], paths: [120, 230].map(function (x) { return branchPath(30, 60, 60, x, 180, 180); }) },
  { svg: 'pary', from: 3, I: [1, 1, 1], paths: [100, 190, 280].map(function (x) { return branchPath(30, 60, 60, x, 180, 180); }) }
];
const LAB_X = [200, 330, 460, 590];       /* px: the lab's four branches */
/* Lab: a source of 0 to 24 V across R1 to R4 of 1 to 12 Ω in parallel (the page's sliders); the bar under the circuit is
   the source current split into the four branch currents, drawn to scale. */
const LAB_DEF = { V: 12, R: [2, 3, 4, 6] };   /* V, Ω: as the lab opens */
const BAR = { x0: 130, w: 460 };          /* px: left end of the bar and its length for the whole source current */
const BAR_LABEL_MIN = 40;                 /* px: a part of the bar this narrow or narrower carries no label (the page's) */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* The slide players: each player's data-p, its notes (NOTES/CLIPS index) and the charge-dot chain it drives (CHAINS
   index, or -1 for none). */
const SLIDES = [{ p: 's1', notes: 1, chain: 0 }, { p: 's2', notes: 2, chain: 1 }, { p: 's3', notes: 3, chain: 2 },
  { p: 's4', notes: 4, chain: 3 }, { p: 's5', notes: 5, chain: -1 }, { p: 's6', notes: 6, chain: -1 }];
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Kirchhoff', 'Kelvin', 'Heaviside', 'Parallel'],
  s1: ['Definition', 'KVL loop 1', 'Same v', 'Signs', 'KCL', 'Currents sum'],
  s2: ['Same v', 'iₖ = vGₖ', 'KCL', 'G_eq', 'R_eq', 'Two in parallel'],
  s3: ['Own di/dt', '1/L adds', 'Same v', 'q = Cv', 'Charges sum', 'One rule'],
  s4: ['Each Y', 'One V', 'Iₖ = YₖV', 'Y_eq', 'Tip to tail', 'Parts add', 'In Z', 'Two Z'],
  s5: ['I adds', 'Signs', 'One source', 'V matches', 'Unequal', 'Real sources'],
  s6: ['Each Y', 'Y adds', 'I', 'I_R, I_L, I_C', 'KCL', 'Phase']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). A parallel RLC circuit at
   ω = 1000 rad/s: R = 2.5 Ω, L = 2 mH, C = 200 µF, V = 10∠0° V. Y = 0.4 − j0.5 + j0.2 = 0.4 − j0.3 = 0.5∠−36.87° ℧,
   I = 5∠−36.87° A (tests/independent_check.py, c9_parallel). */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A parallel circuit at ω = 1000 rad/s: R = 2.5 Ω, L = 2 mH and C = 200 µF, all across V = 10∠0° V (peak, the cosine reference). Find the magnitude of the total admittance |Y_eq|, the source current magnitude |I| and the angle of the source current, ∠I.'],
  fields: [{ k: 'y', name: '|Y_eq|', ans: 0.5, unit: '℧', tol: 0.005 }, { k: 'i', name: '|I|', ans: 5, unit: 'A', tol: 0.05 },
    { k: 'a', name: '∠I', ans: -36.87, unit: '°', tol: 0.1 }],
  wrong: [{ k: 'y', val: 1.1, msg: 'You added the magnitudes 0.4 + 0.5 + 0.2. Admittances add as complex numbers: add G and the signed susceptances.' },
    { k: 'y', val: 0.806, msg: 'B_L carries a minus sign: B_L = −1/(ωL) = −0.5 ℧, so the susceptances add to 0.2 − 0.5 = −0.3 ℧.' },
    { k: 'i', val: 11, msg: 'That is 10 V times 1.1 ℧: |Y_eq| is not the sum of the magnitudes.' },
    { k: 'a', val: 36.87, msg: 'The net susceptance is negative (inductive), so I = YV lags V: its angle is negative.' }],
  hints: ['Find each admittance first: Y_R = 1/R, Y_L = 1/(jωL) = −j/(ωL) and Y_C = jωC. In parallel, admittances add.',
    'Y_eq = G + j(B_C + B_L) with B_L negative. Then I = Y_eq V: multiply the magnitudes and add the angles.'],
  done: 'All three right: Y_eq = 0.4 − j0.3 = 0.5∠−36.87° ℧, so I = 5∠−36.87° A, lagging V: the inductor wins.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
/** The dot path of one parallel branch at x: from (x0, y0) up to the top wire yt, across, down to yb and back. */
function branchPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
/** The lab's dot path through branch x: + terminal (70, 154) up, across, down, back to the − terminal (70, 206). */
function labPath(x) { return branchPath(70, 154, 60, x, 200, 206); }
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show answer: reveal the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slides 1 to 6 (SLIDES), each with its notes and, where it has one, its figure's dots. */
function slides() {
  const show = CHAINS.map(chain);
  SLIDES.forEach(function (sl) { staged(sl.p, sl.notes, sl.chain >= 0 ? show[sl.chain] : undefined); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell's Flow moves the dots each frame while motion is on (not under reduced motion, not after Freeze dots). */
/** The dots of one figure: a Flow per branch in the figure's flow layer, shown from the figure's first stage. */
function chain(c) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts, k) { return Flow(layer, pts, c.I[k], DOT_STYLE.colour, DOT_CLS); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* A source V (V) across R1 to R4 (Ω) in parallel: G_k = 1/R_k (℧), G_eq = ΣG_k, i_k = V G_k, i = V G_eq. The bar under
   the circuit is the source current, BAR.w px long, split into the four branch currents (all in the current's colour,
   parted by gaps); a part BAR_LABEL_MIN px wide or narrower carries no label, and the live line gives every current. At
   0 V no current flows and the bar is empty. The dots of each branch follow its current. */
const LAB = { V: LAB_DEF.V, R: LAB_DEF.R.slice() };
let labFlows = [];
/** Solve the lab: the conductances (℧), G_eq (℧), the branch currents (A), i = V G_eq (A) and the sum of the currents. */
function labSolve(o) {
  const G = o.R.map(function (r) { return 1 / r; }), Gq = sum(G), ik = G.map(function (g) { return o.V * g; });
  return { G: G, Gq: Gq, ik: ik, i: o.V * Gq, sum: sum(ik) };
}
/** The live line (the page's): "G_eq = 1/R1 + … = … ℧,  i = V × G_eq = … A,  i1 + … + i4 = … A". */
function labLine(o, s) {
  return ['G', H('sub', {}, ['eq']), ' = ' + o.R.map(function (r) { return '1/' + r; }).join(' + ') + ' = ' + fx(s.Gq) + ' ℧,  i = ' + o.V + ' × ' + fx(s.Gq) + ' = ' + fx(s.i) + ' A,  '
    + s.ik.map(fx).join(' + ') + ' = ' + fx(s.sum) + ' A'];
}
/** Draw the lab: slider readouts, the bar and its labels, the current line, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts'); putText('lvs', o.V + ' V');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.ik.forEach(function (c, k) {
    const w = s.i > 0 ? BAR.w * c / s.i : 0, r = $('lb' + k), t = $('lt' + k);
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', Math.max(0, w).toFixed(1));
    t.setAttribute('x', (x + w / 2).toFixed(1)); putText('lt' + k, w > BAR_LABEL_MIN ? fx(c) + ' A' : '');
    x += w;
  });
  putText('li', 'v = ' + o.V + ' V across every resistor; i = ' + fx(s.i) + ' A');
  setKids($('liveeq'), labLine(o, s));
  $('labpar').setAttribute('aria-label', 'Four resistors in parallel. ' + $('liveeq').textContent);
  labFlows.forEach(function (f, k) { f.set(s.ik[k] / DOT_A); });
}
/** Build the lab: the dots and the five sliders. */
function lab() {
  const layer = $('labpar').querySelector('.flowlayer');
  labFlows = LAB_X.map(function (x) { return Flow(layer, labPath(x), 0, DOT_STYLE.colour, DOT_CLS); });
  $('Vs').value = LAB.V;
  /** Source slider: new V, redraw. */
  $('Vs').addEventListener('input', function (e) { LAB.V = +e.target.value; labDraw(); });
  LAB.R.forEach(function (r, k) {
    const sl = $('R' + (k + 1));
    sl.value = r;
    /** Resistor slider k: new R_k, redraw. */
    sl.addEventListener('input', function (e) { LAB.R[k] = +e.target.value; labDraw(); });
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
  /** Check complex z against the shown polar form n (magnitude exact, angle to two decimals). */
  const pol = function (z, n, what) { if (!at(cAbs(z), n.mag, EXACT) || !at(Math.atan2(z.im, z.re) / DEG, n.deg, 2)) fail(what); };
  const a = SHOWN.s2, i2 = a.R.map(function (r) { return a.V / r; });
  if (i2.some(function (x, k) { return !at(x, a.i[k], EXACT); }) || !at(sum(i2), a.I, EXACT)) fail('slide 2 currents');
  const g = sum(a.R.map(function (r) { return 1 / r; }));
  if (!at(g, a.Geq, EXACT) || !at(1 / g, a.Req, EXACT) || !at(a.V * g, a.I, EXACT) || !at(a.two[0] * a.two[1] / (a.two[0] + a.two[1]), a.two[2], EXACT)) fail('slide 2 G_eq, R_eq');
  const b = SHOWN.s3, r1 = b.V / (b.L1 * MH), r2 = b.V / (b.L2 * MH), leq = 1 / (1 / b.L1 + 1 / b.L2);
  if (!at(r1, b.didt[0], EXACT) || !at(r2, b.didt[1], EXACT) || !at(r1 + r2, b.sum, EXACT) || !at(leq, b.Leq, EXACT) || !at(b.V / (leq * MH), b.sum, EXACT)) fail('slide 3 inductors');
  if (!at(b.C1 * b.VC, b.q[0], EXACT) || !at(b.C2 * b.VC, b.q[1], EXACT) || !at(b.q[0] + b.q[1], b.qsum, EXACT) || !at(b.C1 + b.C2, b.Ceq, EXACT) || !at(b.Ceq * b.VC, b.qsum, EXACT)) fail('slide 3 capacitors');
  const c = SHOWN.s4, ys = [c.y1, c.y2, c.y3].map(function (y) { return cx(y.re, y.im); }), yeq = ys.reduce(cAdd, cx(0, 0));
  if (!at(yeq.re, c.yeq.re, EXACT) || !at(yeq.im, c.yeq.im, EXACT)) fail('slide 4 Y_eq');
  pol(yeq, c.yeq, 'slide 4 Y_eq polar');
  ys.forEach(function (y, k) { if (!at(cAbs(y), c.mags[k], 2)) fail('slide 4 |Y' + (k + 1) + '|'); });
  pol(cDiv(cx(1, 0), yeq), c.zeq, 'slide 4 Z_eq');
  const t = c.two, z1 = cx(t.z1.re, t.z1.im), z2 = cx(t.z2.re, t.z2.im), zp = cDiv(cMul(z1, z2), cAdd(z1, z2));
  if (!at(zp.re, t.zeq.re, EXACT) || !at(zp.im, t.zeq.im, EXACT)) fail('slide 4 two impedances');
  const d = SHOWN.s5, circ = (d.v1 - d.v2) / (2 * d.r);
  if (d.i1 + d.i2 !== d.aid || d.i2 - d.i1 !== d.opp || !at(circ, d.circ, EXACT) || !at(d.v1 - circ * d.r, d.term, EXACT) || !at(d.v2 + circ * d.r, d.term, EXACT)) fail('slide 5');
  const W = SHOWN.worked, yr = cx(1 / W.R, 0), yl = cDiv(cx(1, 0), cx(0, W.W * W.L)), yc = cx(0, W.W * W.C);
  if (!at(yr.re, W.yr, EXACT) || !at(yl.im, W.yl, EXACT) || !at(yl.re, 0, EXACT) || !at(yc.im, W.yc, EXACT)) fail('worked admittances');
  const y = cAdd(cAdd(yr, yl), yc), vs = cx(W.VS, 0), i = cMul(y, vs), br = [yr, yl, yc].map(function (e) { return cMul(e, vs); });
  pol(y, W.y, 'worked Y'); pol(i, W.i, 'worked I'); pol(br[0], W.ir, 'worked I_R'); pol(br[1], W.il, 'worked I_L'); pol(br[2], W.ic, 'worked I_C');
  const tot = br.reduce(cAdd, cx(0, 0));
  if (!at(tot.re, W.sum.re, EXACT) || !at(tot.im, W.sum.im, EXACT) || !at(cAbs(cSub(tot, i)), 0, EXACT) || !at(W.ir.mag + W.il.mag + W.ic.mag, W.peaks, EXACT) || !at(Math.atan2(i.im, i.re) / DEG, W.lead, 2)) fail('worked KCL');
  const P = SHOWN.pre;
  if (!at(P.C2 * P.V, P.qBig, EXACT) || P.C2 <= P.C1) fail('predict');
  if (!at(W.ic.mag / W.VS + (-W.il.mag / W.VS), W.bnet, EXACT) || !at(y.im, W.bnet, EXACT)) fail('worked net susceptance');
  const E = SHOWN.exit;
  if (!at(E.q1.R[0] * E.q1.R[1] / sum(E.q1.R), E.q1.ans, EXACT) || !at(sum(E.q2.C), E.q2.ans, EXACT) || !at(E.q3.I[0] - E.q3.I[1], E.q3.ans, EXACT)
    || !at(Math.hypot(E.q4.G, E.q4.BC + E.q4.BL), E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp;
  const e1a = labSolve(X.e1), e1b = labSolve({ V: X.e1.V, R: X.e1.R.slice(0, 3).concat([X.e1.R4]) }), e2 = labSolve(X.e2), e3 = labSolve(X.e3);
  const e4 = labSolve({ V: X.e4.V, R: X.e4.R.concat([X.e4.R4]) });
  if (!at(e1a.ik[3], X.e1.i4[0], EXACT) || !at(e1b.ik[3], X.e1.i4[1], EXACT) || !at(e1b.ik[0], e1a.ik[0], EXACT) || !at(e1a.i, X.e1.i[0], EXACT) || !at(e1b.i, X.e1.i[1], EXACT)) fail('experiment 1');
  if (!at(e2.Gq, X.e2.Geq, EXACT) || !at(1 / e2.Gq, X.e2.Req, EXACT) || !at(e2.i, X.e2.i, EXACT) || !at(e2.ik[0], X.e2.ik, EXACT)) fail('experiment 2');
  if (e3.ik.some(function (x, k) { return !at(x, X.e3.ik[k], EXACT); }) || !at(e3.sum, X.e3.i, EXACT) || !at(e3.Gq, X.e3.Geq, EXACT)) fail('experiment 3');
  if (!at(e4.i, X.e4.i, EXACT) || !at(e4.Gq, X.e4.Geq, EXACT) || !at(X.e4.i / X.e4.V - sum(X.e4.R.map(function (r) { return 1 / r; })), 1 / X.e4.R4, EXACT)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  /** Model and assumptions: open or close the panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
