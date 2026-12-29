/* C14 SOURCE TRANSFORMATION v1.1.0 (C14_SourceTransformation/lecture.js)
   The page "Source Transformation: slide mockups" (83,674 bytes, SHA-256 e6e1cd5a…bf4b2d, version 1797983145-b4e9):
   the opening, five teaching slides (slide 4 the worked example), the summary with a checked exit ticket, the source
   transformation lab and four experiments with a worksheet. The first release of C14 (v1.0.0). The page markup is
   C14_SourceTransformation/body.html; this script runs each player and its staged parts, solves the lab and keeps the
   worksheet. Built on shell v07 (its players, its Freeze motion button and its Your-turn problem) and core v2 (its number
   format num and DOM helpers), as C13 Linearity and Superposition v1.1.0. The page has no charge dots: Freeze motion
   stops the fades and slide-ins of staged parts (CQ-C14-003), and with no dots the shell starts no frame loop.
   v1.1.0 (Weeks 1-4 fix pass, 29 Dec 2026): one Your-turn problem (decision D1); the worked example's check derives node
   a's 12 V on screen (PPR-C14-001); slide 1 draws its KVL loop (PPR-C14-003); the lab caption says the inside R "can
   differ" (PPR-C14-002).
   Model: ideal, linear, lumped elements; DC steady state on slides 1 to 4, sinusoidal steady state with phasors on
   slide 5. The lab: the voltage form, a DC voltage source V_s of 0 to 24 V in series with R of 1 to 20 Ω, and the current
   form, I_s = V_s/R in parallel with the same R, each feeding the same load R_L of 0.5 to 40 Ω. Voltages in V, currents
   in A, resistances in Ω, admittances in ℧ (mhos), powers in W.
   Sign conventions: the terminal current i leaves terminal a; v is measured from a to b, + at a. Voltage form, KVL:
   V_s − R i − v = 0. Current form, KCL at the top node: I_s = v/R + i, the source's arrow pointing to the + terminal.
   The two have the same terminal line v = V_s − R i when V_s = R I_s. Power in a resistor is i²R, taken by it.
   Colours (decision D4): voltage blue, current red, power green; impedances and admittances in the ink, results orange. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Lab: the page's sliders, as the lab opens. */
const LAB_DEF = { V: 12, R: 4, RL: 4 };   /* V, Ω, Ω */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
const DEG = 180 / Math.PI;                /* degrees per radian */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const ANGLE_DP = 2;                       /* decimals of a printed angle (°) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Graphs of slides 1 and 2: i = 0 at x0, v = 0 at y0, pxA px per A and pxV px per V. */
const SHOWN = {
  pre: { Vs: 12, R: 4, RL: 4, Is: 3, i: 1.5 },
  s1: { Vs: 12, R: 4, open: 12, short: 3, RL: 4, i: 1.5, v: 6, x0: 380, y0: 262, pxA: 66, pxV: 15, ends: [[380, 82], [578, 262]], load: [479, 172] },
  s2: { Is: 3, R: 4, Vs: 12, RL: 4, par: 2, v: 6, i: 1.5 },
  s3: { Vs: 12, Is: 3, R: 4, openV: 12, pOpenV: 0, pOpenI: 36, short: 3, pShortV: 36, pShortI: 0 },
  worked: { V: 18, R1: 3, R2: 6, R3: 2, I: 3, RL: 4, I1: 6, par: 2, V2: 12, Rs: 4, I2: 3, Isum: 6, iL: 3, vb: 12, va: 12, six: 6, sixVa: 72 },
  s5: { V: 10, Zr: 3, Zx: 4, Zmag: 5, Zang: 53.13, Imag: 2, Iang: -53.13, Ire: 1.2, Iim: -1.6, Yre: 0.12, Yim: -0.16, Ymag: 0.2, dep: [2, 5, 0.4] },
  exit: { q1: { V: 20, R: 5, ans: 4 }, q2: { I: 3, R: 6, ans: 18 }, q3: { RL: 12, ans: 1.5 }, q4: { I: 3, R: 6, ans: 54 } },
  exp: { e1: { V: 12, R: 4, RL: 4, v: 6, i: 1.5 }, e2: { hi: { RL: 40, PV: 0.3, PI: 30 }, lo: { RL: 0.5, PV: 28, PI: 0.4 } }, e3: { V: 12, R: [4, 6], from: 3, to: 2 }, e4: { V: 20, R: 5, RL: 20, Is: 4, i: 0.8, v: 16 } }
};
/* Chip names: one per stage of each player (the page's "Watch:" buttons); x_ab is drawn by the shell as italic +
   subscript. Slide 4's are built from SHOWN.worked (CQ-C14-002). */
const CHIPS = {
  op: ['Helmholtz', 'Thévenin', 'Mayer, Norton', 'This lecture'],
  s1: ['Equivalent', 'KVL', 'The line', 'Open, short', 'A load'],
  s2: ['KCL', 'The line', 'Same line', 'Transform', 'Check'],
  s3: ['Open', 'Inside', 'Shorted', 'Leave out', 'Ideal'],
  s4: ['Goal', SHOWN.worked.V + ' V → ' + SHOWN.worked.I1 + ' A', SHOWN.worked.R1 + ' ∥ ' + SHOWN.worked.R2, SHOWN.worked.V2 + ' V, ' + SHOWN.worked.Rs + ' Ω', SHOWN.worked.Isum + ' A', 'i_L'],
  s5: ['Phasor source', 'Transform', 'Admittance', 'Dependent']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). 30 V in series with
   6 Ω feeds terminals a, b; across them 3 Ω and the load R_L = 3 Ω in parallel. Transform: I_s = 5 A with 6 Ω in
   parallel; 6 ∥ 3 = 2 Ω; i_L = 5 × 2/(2 + 3) = 2 A. Answers recomputed in tests/independent_check.py. */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A 30 V source in series with 6 Ω feeds terminals a and b. Across a and b are a 3 Ω resistor and the load R_L = 3 Ω, in parallel. Transform the source, then find the source current I_s of the current form, the resistance of the 6 Ω and the 3 Ω in parallel, and the load current i_L.'],
  fields: [{ k: 'is', name: 'I_s', ans: 5, unit: 'A', tol: 0.02 }, { k: 'rp', name: '6 Ω ∥ 3 Ω', ans: 2, unit: 'Ω', tol: 0.02 },
    { k: 'il', name: 'i_L', ans: 2, unit: 'A', tol: 0.02 }],
  wrong: [{ k: 'is', val: 180, msg: 'That multiplies 30 V by 6 Ω. The current form\'s source is V_s/R.' },
    { k: 'rp', val: 9, msg: 'That adds 6 Ω and 3 Ω. After the transform they are in parallel: product over sum.' },
    { k: 'il', val: 3, msg: 'That puts R_L on top of the divider. The load takes the other branch\'s resistance over the sum.' },
    { k: 'il', val: 10, msg: 'That is 30/3: the 30 V is not across the load. Transform first, then divide the current.' }],
  hints: ['Transform first: the series source becomes V_s/R in parallel with the same R, and that R then sits in parallel with the other resistor.',
    'Combine the two parallel resistors into one, then divide the source current between that one and the load: the load takes the other branch\'s resistance over the sum.'],
  done: 'All three right: I_s = 30/6 = 5 A; 6 ∥ 3 = 18/9 = 2 Ω; i_L = 5 × 2/(2 + 3) = 2 A. Check in the first circuit: 3 ∥ 3 = 1.5 Ω, so the source gives 30/7.5 = 4 A, v = 6 V and i_L = 6/3 = 2 A.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** The share (A) of current i (A) that takes resistance Ra of two in parallel, Ra and Rb (current division). */
function idiv(i, Ra, Rb) { return i * Rb / (Ra + Rb); }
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
/** The players of slides 1 to 3, the worked example (slide 4) and slide 5. */
function slides() {
  staged('s1', 1);
  staged('s2', 2);
  staged('s3', 3);
  staged('s4', 4);
  staged('s5', 5);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Voltage form: V_s (V) in series with R (Ω) feeding R_L (Ω). Current form: I_s = V_s/R (A) in parallel with the same R
   feeding the same R_L. At the load both give i = V_s/(R + R_L) (A) and v = i R_L (V). Inside: the voltage form's R carries
   i, the current form's R carries v/R; each takes i²R (W). */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab: I_s (A), the load's i (A) and v (V), and each form's R current (A) and power (W). */
function labSolve(o) {
  const I = o.V / o.R, i = o.V / (o.R + o.RL), v = i * o.RL, iV = i, iI = v / o.R;
  return { I: I, i: i, v: v, iV: iV, iI: iI, PV: iV * iV * o.R, PI: iI * iI * o.R };
}
/** The live line (the page's three equations, one to a line): I_s = V_s/R, i = V_s/(R + R_L), v = i R_L. */
function labLine(o, s) {
  /** A subscript element. */
  const sub = function (t) { return H('sub', {}, [t]); };
  return [
    H('span', { 'class': 'eq' }, ['I', sub('s'), ' = V', sub('s'), '/R = ' + o.V + '/' + o.R + ' = ' + fx(s.I) + ' A']),
    H('span', { 'class': 'eq' }, ['i = V', sub('s'), '/(R + R', sub('L'), ') = ' + o.V + '/(' + o.R + ' + ' + o.RL + ') = ' + fx(s.i) + ' A']),
    H('span', { 'class': 'eq' }, ['v = i R', sub('L'), ' = ' + fx(s.v) + ' V'])
  ];
}
/** Draw the lab: slider readouts, the two circuits' values, the load and inside readouts, the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vR', o.R + ' Ω'); $('R').setAttribute('aria-valuetext', o.R + ' ohms');
  putText('vRL', o.RL + ' Ω'); $('RL').setAttribute('aria-valuetext', o.RL + ' ohms');
  putText('lvV', o.V + ' V'); putText('lvR', o.R + ' Ω'); putText('liI', fx(s.I) + ' A'); putText('liR', o.R + ' Ω');
  ['1', '2'].forEach(function (n) {
    putText('lo' + n, 'load: v = ' + fx(s.v) + ' V');
    putText('li' + n, 'load: i = ' + fx(s.i) + ' A');
  });
  putText('lr1', 'R: ' + fx(s.iV) + ' A'); putText('lp1', 'R: ' + fx(s.PV) + ' W');
  putText('lr2', 'R: ' + fx(s.iI) + ' A'); putText('lp2', 'R: ' + fx(s.PI) + ' W');
  const eqs = labLine(o, s);
  setKids($('liveeq'), eqs);
  $('lslab').setAttribute('aria-label', 'Source transformation lab: both forms with the same load. ' + eqs.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['Vs', 'V'], ['R', 'R'], ['RL', 'RL']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    /** A slider moved: store its value and redraw. */
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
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
  /** The lab solved for V (V), R and RL (Ω). */
  const L = function (V, R, RL) { return labSolve({ V: V, R: R, RL: RL }); };
  const P = SHOWN.pre, pv = L(P.Vs, P.R, P.RL);
  if (!at(P.Vs / P.R, P.Is, EXACT) || !at(pv.i, P.i, EXACT) || !at(idiv(P.Is, P.RL, P.R), P.i, EXACT)) fail('predict');
  /** The drawn point (px) of (i A, v V) on slide 1's graph. */
  const a = SHOWN.s1, px = function (i, v) { return [a.x0 + a.pxA * i, a.y0 - a.pxV * v]; }, a1 = L(a.Vs, a.R, a.RL);
  const pts = [px(0, a.open), px(a.short, 0), px(a.i, a.v)], want = [a.ends[0], a.ends[1], a.load];
  if (!at(a.Vs, a.open, EXACT) || !at(a.Vs / a.R, a.short, EXACT) || !at(a1.i, a.i, EXACT) || !at(a1.v, a.v, EXACT) || !at(a.Vs - a.R * a.i, a.v, EXACT)
    || pts.some(function (q, k) { return !at(q[0], want[k][0], EXACT) || !at(q[1], want[k][1], EXACT); })) fail('slide 1');
  const b = SHOWN.s2;
  if (!at(b.R * b.Is, b.Vs, EXACT) || !at(par(b.R, b.RL), b.par, EXACT) || !at(b.Is * b.par, b.v, EXACT) || !at(b.v / b.RL, b.i, EXACT) || !at(b.Is - b.v / b.R, b.i, EXACT)) fail('slide 2');
  const c = SHOWN.s3;
  if (!at(c.Vs / c.R, c.Is, EXACT) || !at(c.Is * c.R, c.openV, EXACT) || !at(0, c.pOpenV, EXACT) || !at(c.Is * c.Is * c.R, c.pOpenI, EXACT)
    || !at(c.Vs / c.R, c.short, EXACT) || !at(c.short * c.short * c.R, c.pShortV, EXACT) || !at(0, c.pShortI, EXACT)) fail('slide 3');
  const W = SHOWN.worked;
  /* Nodal check of the first circuit: node a (18 V through 3 Ω, 6 Ω down, 2 Ω to node b), node b (3 A in, R_L down). */
  const det = (1 / W.R1 + 1 / W.R2 + 1 / W.R3) * (1 / W.R3 + 1 / W.RL) - 1 / (W.R3 * W.R3);
  const va = ((W.V / W.R1) * (1 / W.R3 + 1 / W.RL) + W.I / W.R3) / det;
  const vb = ((1 / W.R1 + 1 / W.R2 + 1 / W.R3) * W.I + (W.V / W.R1) / W.R3) / det;
  const pr = par(W.R1, W.R2), V2 = W.I1 * pr, Rs = pr + W.R3, I2 = V2 / Rs;
  if (!at(W.V / W.R1, W.I1, EXACT) || !at(pr, W.par, EXACT) || !at(V2, W.V2, EXACT) || !at(Rs, W.Rs, EXACT) || !at(I2, W.I2, EXACT) || !at(I2 + W.I, W.Isum, EXACT)
    || !at(idiv(W.Isum, W.RL, W.Rs), W.iL, EXACT) || !at(vb / W.RL, W.iL, EXACT) || !at(vb, W.vb, EXACT) || !at((va - vb) / W.R3 + W.I, vb / W.RL, EXACT)
    || !at(va, W.va, EXACT) || !at((W.va - W.V) / W.R1 + W.va / W.R2 + (W.va - W.vb) / W.R3, 0, EXACT) || !at(W.six * (W.V / W.R1 + W.vb / W.R3), W.sixVa, EXACT)
    || !at(W.six * (1 / W.R1 + 1 / W.R2 + 1 / W.R3), W.six, EXACT) || !at(W.sixVa / W.six, W.va, EXACT)) fail('worked example');
  const F = SHOWN.s5, zm = Math.hypot(F.Zr, F.Zx), za = Math.atan2(F.Zx, F.Zr) * DEG, im = F.V / zm;
  if (!at(zm, F.Zmag, EXACT) || !at(za, F.Zang, ANGLE_DP) || !at(im, F.Imag, EXACT) || !at(-za, F.Iang, ANGLE_DP) || !at(im * Math.cos(-za / DEG), F.Ire, EXACT)
    || !at(im * Math.sin(-za / DEG), F.Iim, EXACT) || !at(F.Zr / (zm * zm), F.Yre, EXACT) || !at(-F.Zx / (zm * zm), F.Yim, EXACT) || !at(1 / zm, F.Ymag, EXACT)
    || !at(F.dep[0] / F.dep[1], F.dep[2], EXACT)) fail('slide 5');
  const E = SHOWN.exit;
  if (!at(E.q1.V / E.q1.R, E.q1.ans, EXACT) || !at(E.q2.I * E.q2.R, E.q2.ans, EXACT) || !at(idiv(W.Isum, E.q3.RL, W.Rs), E.q3.ans, EXACT) || !at(E.q4.I * E.q4.I * E.q4.R, E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp;
  if (X.e1.V !== LAB_DEF.V || X.e1.R !== LAB_DEF.R || X.e1.RL !== LAB_DEF.RL) fail('experiment 1 start (the lab\'s defaults)');
  const e1 = L(X.e1.V, X.e1.R, X.e1.RL), hi = L(X.e1.V, X.e1.R, X.e2.hi.RL), lo = L(X.e1.V, X.e1.R, X.e2.lo.RL), e4 = L(X.e4.V, X.e4.R, X.e4.RL);
  if (!at(e1.v, X.e1.v, EXACT) || !at(e1.i, X.e1.i, EXACT)) fail('experiment 1');
  if (!at(hi.PV, X.e2.hi.PV, 1) || !at(hi.PI, X.e2.hi.PI, 0) || !at(lo.PV, X.e2.lo.PV, 0) || !at(lo.PI, X.e2.lo.PI, 1)) fail('experiment 2');
  if (!at(X.e3.V / X.e3.R[0], X.e3.from, EXACT) || !at(X.e3.V / X.e3.R[1], X.e3.to, EXACT)) fail('experiment 3');
  if (!at(e4.I, X.e4.Is, EXACT) || !at(e4.i, X.e4.i, EXACT) || !at(e4.v, X.e4.v, EXACT)) fail('experiment 4');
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
