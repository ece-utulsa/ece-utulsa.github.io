/* C8 CIRCUIT ELEMENTS IN SERIES v2.1.0 (C8_Series/lecture.js)
   The page "Circuit Elements in Series: slide mockups" (92,898 bytes, SHA-256 1aefefad…f6b70b, version 1797948839-560b,
   approved by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with
   a checked exit ticket, the series-chain lab and four experiments with a worksheet. The page markup is
   C8_Series/body.html; this script runs each player and its staged parts, moves the charge dots on the series chains,
   solves the lab and keeps the worksheet. Built on shell v07 (its players and charge dots) and core v2 (its number format
   num and DOM helpers), first built as Week 2's R, L and C lecture v2.0.1 (then C7; C6 since decision D2, 29 Dec 2026).
   Model: ideal, linear, lumped elements and ideal sources. Slide 2: L1 = 2 mH and L2 = 4 mH with di/dt = 1000 A/s;
   C1 = 6 µF and C2 = 3 µF across 12 V, charged from zero. Slide 3 and the worked example: sinusoidal steady state at one
   ω (rad/s), phasors with the cosine reference, peak values. The lab: a DC source of 0 to 24 V across four resistors of
   0 to 10 Ω. Voltages in V, currents in A, resistances and impedances in Ω, inductance in mH, capacitance in µF, charge
   in µC, angles in degrees.
   Sign conventions: passive sign convention, the current entering the + terminal of each element; KVL around the loop
   from a through the elements to b and back across v: −v + v1 + … + vn = 0. Z = V/I: Z_R = R, Z_L = jωL,
   Z_C = 1/(jωC) = −j/(ωC); reactances signed, X_L = ωL, X_C = −1/(ωC) (decision D3). Charge dots move in the direction of
   the current. Colours (decision D4): voltage blue, current red; impedances in the ink, their sum in orange. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const DEG = Math.PI / 180;                /* rad per degree */
const MH = 1e-3;                          /* H per mH */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
/* Charge dots (the page's): one path per chain, from the stage at which they start (1 = from the first stage). The dots
   are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px per A of the
   chain's current and no closer than 11 px (DOT_STYLE.colour). On slide 2 the capacitor chain is three wire runs that end
   at the plates: no charge crosses the dielectric. Paths in px of each figure's 680-wide viewBox. */
const DOT_CLS = 'f-cur';                  /* the current's colour (red): class .f-cur of this page's CSS */
const CHAINS = [
  { svg: 'ser1', from: 3, I: 1, paths: [[[40, 130], [640, 130]]] },
  { svg: 'ser3', from: 1, I: 1, paths: [[[30, 100], [310, 100]], [[370, 100], [442, 100]], [[458, 100], [552, 100]], [[568, 100], [650, 100]]] },
  { svg: 'serz', from: 2, I: 1, paths: [[[30, 110], [330, 110]]] }
];
const LAB_PATH = [[70, 154], [70, 70], [620, 70], [620, 270], [70, 270], [70, 206]];   /* + terminal round to − terminal */
/* Lab: a source of 0 to 24 V across R1 to R4 of 0 to 10 Ω (the page's sliders); the bar under the chain is the source
   voltage split into the four resistor voltages, drawn to scale. */
const LAB_DEF = { V: 12, R: [2, 3, 4, 3] };   /* V, Ω: as the lab opens */
const BAR = { x0: 130, w: 460 };          /* px: left end of the bar and its length for the whole source voltage */
const BAR_LABEL_MIN = 34;                 /* px: a part of the bar narrower than this carries no label */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints (the drawing scales are in the model text and checked by tests/c8_page_test.js). The exit
   ticket's answers are also checked against the page's data-ans, and each experiment's setting is the one its text
   names. */
const SHOWN = {
  s2: { L1: 2, L2: 4, didt: 1000, vL1: 2, vL2: 4, Leq: 6, C1: 6, C2: 3, V: 12, q: 24, vC1: 4, vC2: 8, Ceq: 2 },
  s3: { z1: { re: 4, im: 3 }, z2: { re: 0, im: -5 }, z3: { re: 2, im: 10 }, zeq: { re: 6, im: 8, mag: 10, deg: 53.13 }, mags: [5, 5, 10.2] },
  s4: { v1: 9, v2: 3, aid: 12, opp: 6, i1: 2, i2: 2, i2bad: 3 },
  worked: { W: 1000, R: 6, L: 16e-3, C: 125e-6, XL: 16, XC: -8, VS: 10, z: { re: 6, im: 8, mag: 10, deg: 53.13 }, i: { mag: 1, deg: -53.13 },
    vr: { mag: 6, deg: -53.13, re: 3.6, im: -4.8 }, vl: { mag: 16, deg: 36.87, re: 12.8, im: 9.6 }, vc: { mag: 8, deg: -143.13, re: -6.4, im: -4.8 },
    peaks: 30, lag: 53.13 },
  pre: { C1: 6, C2: 3, V: 12, vBig: 8 },
  exit: { q1: { R: [2, 3, 5], ans: 10 }, q2: { C: [6, 3], ans: 2 }, q3: { v: [9, 3], ans: 6 }, q4: { R: 3, XL: 10, XC: -6, ans: 5 } },
  exp: { e1: { V: 12, R: [3, 3, 3, 3], R2: 6, Req: [12, 15], i: [1, 0.8], v2: 4.8, v: 2.4 },
    e2: { V: 12, R: [3, 3, 3, 0], i: 1.33, v: 4 },
    e3: { V: 18, R: [1, 2, 3, 3], Req: 9, i: 2, v: [2, 4, 6, 6] },
    e4: { V: 24, R: [2, 4, 6], i: 1.5, Req: 16, R4: 4, v4: 6 } }
};
/* The slide players: each player's data-p, its notes (NOTES/CLIPS index) and the charge-dot chain it drives (CHAINS
   index, or -1 for none). */
const SLIDES = [{ p: 's1', notes: 1, chain: 0 }, { p: 's2', notes: 2, chain: 1 }, { p: 's3', notes: 3, chain: 2 },
  { p: 's4', notes: 4, chain: -1 }, { p: 's5', notes: 5, chain: -1 }];
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Volta', 'Ohm', 'Kirchhoff', 'Series'],
  s1: ['Definition', 'KCL node 1', 'Same i', 'Not series', 'Signs', 'KVL', 'Voltages sum', 'R_eq'],
  s2: ['Same di/dt', 'L adds', 'Same q', 'v = q/C', '1/C adds', 'One rule'],
  s3: ['Each Z', 'One I', 'Vₖ = ZₖI', 'Z_eq', 'Tip to tail', 'Parts add'],
  s4: ['V adds', 'Signs', 'One source', 'I matches', 'Unequal', 'The rule'],
  s5: ['Each Z', 'Z adds', 'I', 'V_R, V_L, V_C', 'KVL', 'Phase']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). A series RLC loop at
   ω = 1000 rad/s: R = 8 Ω, L = 10 mH, C = 250 µF, V_s = 20∠0° V. Z = 8 + j10 − j4 = 8 + j6 = 10∠36.87° Ω,
   I = 2∠−36.87° A (tests/independent_check.py, c8_your_turn). */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A series loop at ω = 1000 rad/s: R = 8 Ω, L = 10 mH and C = 250 µF, driven by V_s = 20∠0° V (peak, the cosine reference). Find the magnitude of the loop impedance |Z_eq|, the current magnitude |I| and the angle of the current, ∠I.'],
  fields: [{ k: 'z', name: '|Z_eq|', ans: 10, unit: 'Ω', tol: 0.05 }, { k: 'i', name: '|I|', ans: 2, unit: 'A', tol: 0.01 },
    { k: 'a', name: '∠I', ans: -36.87, unit: '°', tol: 0.1 }],
  wrong: [{ k: 'z', val: 22, msg: 'You added the magnitudes 8 + 10 + 4. Impedances add as complex numbers: add R and the signed reactances.' },
    { k: 'z', val: 16.12, msg: 'X_C carries a minus sign: X_C = −1/(ωC) = −4 Ω, so the reactances add to 10 − 4 = 6 Ω.' },
    { k: 'i', val: 0.91, msg: 'That is 20 V over 22 Ω: |Z_eq| is not the sum of the magnitudes.' },
    { k: 'a', val: 36.87, msg: 'That is the angle of Z_eq. I = V_s/Z_eq, so the current\'s angle is 0° − 36.87°: an inductive loop makes the current lag.' }],
  hints: ['Find each impedance first: Z_L = jωL and Z_C = 1/(jωC) = −j/(ωC). In series, impedances add.',
    'Z_eq = R + j(X_L + X_C) with X_C negative. Then I = V_s/Z_eq: divide the magnitudes and subtract the angles.'],
  done: 'All three right: Z_eq = 8 + j6 = 10∠36.87° Ω, so I = 2∠−36.87° A, lagging V_s.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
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
/** The players of slides 1 to 5 (SLIDES), each with its notes and, where it has one, its chain's dots. */
function slides() {
  const show = CHAINS.map(chain);
  SLIDES.forEach(function (sl) { staged(sl.p, sl.notes, sl.chain >= 0 ? show[sl.chain] : undefined); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell's Flow moves the dots each frame while motion is on (not under reduced motion, not after Freeze dots). */
/** The dots of one chain: a Flow per path in the figure's flow layer, shown from the chain's first stage. */
function chain(c) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts) { return Flow(layer, pts, c.I, DOT_STYLE.colour, DOT_CLS); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* A source V (V) across R1 to R4 (Ω) in series: R_eq = ΣR_k, i = V/R_eq, v_k = i R_k. The bar under the chain is the
   source voltage, BAR.w px long, split into the four resistor voltages (all in the voltage's colour, parted by gaps); a
   part narrower than BAR_LABEL_MIN px carries no label, and the live line gives every voltage. Every resistor at 0 Ω
   shorts the source: no finite answer, and the lab says so. The dots follow i. */
const LAB = { V: LAB_DEF.V, R: LAB_DEF.R.slice() };
let labFlow = null;
/** Solve the lab: R_eq (Ω), i (A, NaN when shorted), the four voltages (V) and their sum. */
function labSolve(o) {
  const Rq = o.R.reduce(function (a, b) { return a + b; }, 0), i = Rq > 0 ? o.V / Rq : NaN, v = o.R.map(function (r) { return i * r; });
  return { Rq: Rq, i: i, v: v, sum: v.reduce(function (a, b) { return a + b; }, 0) };
}
/** The live line (the page's): "R_eq = … = … Ω,  i = V / R_eq = … A,  v1 + … + v4 = … V", or the short-circuit note. */
function labLine(o, s) {
  if (!isFinite(s.i)) return ['Every resistor at 0 Ω shorts the source: no finite answer.'];
  return ['R', H('sub', {}, ['eq']), ' = ' + o.R.join(' + ') + ' = ' + fx(s.Rq) + ' Ω,  i = ' + o.V + ' / ' + fx(s.Rq) + ' = ' + fx(s.i) + ' A,  '
    + s.v.map(fx).join(' + ') + ' = ' + fx(s.sum) + ' V'];
}
/** Draw the lab: slider readouts, the bar and its labels, the current line, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o), ok = isFinite(s.i);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts'); putText('lvs', o.V + ' V');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.v.forEach(function (vk, k) {
    const w = ok && o.V > 0 ? BAR.w * vk / o.V : 0, r = $('lb' + k), t = $('lt' + k);
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', Math.max(0, w).toFixed(1));
    t.setAttribute('x', (x + w / 2).toFixed(1)); putText('lt' + k, w > BAR_LABEL_MIN ? fx(vk) + ' V' : '');
    x += w;
  });
  putText('li', ok ? 'i = ' + fx(s.i) + ' A through every resistor' : 'all four at 0 Ω: a short across the source');
  setKids($('liveeq'), labLine(o, s));
  $('liveeq').classList.toggle('warn', !ok);
  $('labser').setAttribute('aria-label', 'A series chain of four resistors. ' + $('liveeq').textContent);
  labFlow.set(ok ? s.i : 0);
}
/** Build the lab: the dots and the five sliders. */
function lab() {
  labFlow = Flow($('labser').querySelector('.flowlayer'), LAB_PATH, 0, DOT_STYLE.colour, DOT_CLS);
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
  const a = SHOWN.s2, q = a.C1 * a.C2 / (a.C1 + a.C2) * a.V;
  if (!at(a.L1 * MH * a.didt, a.vL1, EXACT) || !at(a.L2 * MH * a.didt, a.vL2, EXACT) || !at(a.L1 + a.L2, a.Leq, EXACT)) fail('slide 2 inductors');
  if (!at(1 / (1 / a.C1 + 1 / a.C2), a.Ceq, EXACT) || !at(q, a.q, EXACT) || !at(q / a.C1, a.vC1, EXACT) || !at(q / a.C2, a.vC2, EXACT) || !at(a.vC1 + a.vC2, a.V, EXACT)) fail('slide 2 capacitors');
  const b = SHOWN.s3, zs = [b.z1, b.z2, b.z3].map(function (z) { return cx(z.re, z.im); });
  const zeq = zs.reduce(cAdd, cx(0, 0));
  if (!at(zeq.re, b.zeq.re, EXACT) || !at(zeq.im, b.zeq.im, EXACT)) fail('slide 3 Z_eq');
  pol(zeq, b.zeq, 'slide 3 Z_eq polar');
  zs.forEach(function (z, k) { if (!at(cAbs(z), b.mags[k], 1)) fail('slide 3 |Z' + (k + 1) + '|'); });
  const c = SHOWN.s4;
  if (c.v1 + c.v2 !== c.aid || c.v1 - c.v2 !== c.opp || c.i1 !== c.i2 || c.i1 === c.i2bad) fail('slide 4');
  const W = SHOWN.worked, zr = cx(W.R, 0), zl = cx(0, W.W * W.L), zc = cx(0, -1 / (W.W * W.C));
  if (!at(W.W * W.L, W.XL, EXACT) || !at(-1 / (W.W * W.C), W.XC, EXACT)) fail('worked reactances');   /* X_C = −1/(ωC) (D3) */
  const z = cAdd(cAdd(zr, zl), zc), vs = cx(W.VS, 0), i = cDiv(vs, z), v = [zr, zl, zc].map(function (e) { return cMul(e, i); });
  pol(z, W.z, 'worked Z'); pol(i, W.i, 'worked I'); pol(v[0], W.vr, 'worked V_R'); pol(v[1], W.vl, 'worked V_L'); pol(v[2], W.vc, 'worked V_C');
  [[v[0], W.vr], [v[1], W.vl], [v[2], W.vc]].forEach(function (p) { if (!at(p[0].re, p[1].re, EXACT) || !at(p[0].im, p[1].im, EXACT)) fail('worked rectangular'); });
  if (!at(cAbs(cSub(v.reduce(cAdd, cx(0, 0)), vs)), 0, EXACT) || W.vr.mag + W.vl.mag + W.vc.mag !== W.peaks || !at(-Math.atan2(i.im, i.re) / DEG, W.lag, 2)) fail('worked KVL');
  const P = SHOWN.pre;
  if (!at(P.C1 / (P.C1 + P.C2) * P.V, P.vBig, EXACT)) fail('predict');
  const E = SHOWN.exit, sum = function (xs) { return xs.reduce(function (x, y) { return x + y; }, 0); };
  if (!at(sum(E.q1.R), E.q1.ans, EXACT) || !at(1 / sum(E.q2.C.map(function (x) { return 1 / x; })), E.q2.ans, EXACT)
    || !at(E.q3.v[0] - E.q3.v[1], E.q3.ans, EXACT) || !at(Math.hypot(E.q4.R, E.q4.XL + E.q4.XC), E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (qq, k) { return ans[k] !== qq.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp, L = labSolve;
  const e1a = L({ V: X.e1.V, R: X.e1.R }), e1b = L({ V: X.e1.V, R: [X.e1.R[0], X.e1.R2, X.e1.R[2], X.e1.R[3]] });
  const e2 = L(X.e2), e3 = L(X.e3), e4 = L({ V: X.e4.V, R: X.e4.R.concat([X.e4.R4]) });
  if (!at(e1a.Rq, X.e1.Req[0], EXACT) || !at(e1b.Rq, X.e1.Req[1], EXACT) || !at(e1a.i, X.e1.i[0], EXACT) || !at(e1b.i, X.e1.i[1], EXACT) || !at(e1b.v[1], X.e1.v2, EXACT) || !at(e1b.v[0], X.e1.v, EXACT)) fail('experiment 1');
  if (!at(e2.i, X.e2.i, 2) || !at(e2.v[0], X.e2.v, EXACT) || e2.v[3] !== 0) fail('experiment 2');
  if (!at(e3.Rq, X.e3.Req, EXACT) || !at(e3.i, X.e3.i, EXACT) || e3.v.some(function (x, k) { return !at(x, X.e3.v[k], EXACT); })) fail('experiment 3');
  if (!at(X.e4.V / X.e4.i, X.e4.Req, EXACT) || !at(X.e4.Req - sum(X.e4.R), X.e4.R4, EXACT) || !at(e4.i, X.e4.i, EXACT) || !at(e4.v[3], X.e4.v4, EXACT)) fail('experiment 4');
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
