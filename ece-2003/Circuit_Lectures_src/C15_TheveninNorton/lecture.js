/* C15 THÉVENIN AND NORTON v2.0.0 (C15_TheveninNorton/lecture.js)
   v2.0.0 (30 Dec 2026): this script exactly as on the page Doug played and approved ("thevenn and norton good to go",
   version 1798636468-95d7, its "v1.2.0 mockup"), built with its own layout (build.py build_page). Its history:
   The page "Thévenin and Norton Equivalent Circuits: slide mockups" (105,237 bytes, SHA-256 a7cbd5ca…4009e28, version
   1798035304-627d): the opening, six teaching slides (slide 2 the three circuit types and their processes, slides 3 to 5
   one worked circuit of each type, slide 6 a changing load), the summary with a checked exit ticket, the Thévenin lab and
   four experiments with a worksheet. The first release of C15 (v1.0.0). The page markup is C15_TheveninNorton/body.html;
   this script runs each player and its staged parts and solves the lab. Built on shell v07 (its players, exit ticket,
   worksheet, Freeze motion button and Your-turn problem) and core v2 (its number format num and DOM helpers), as C14
   Source Transformation v1.1.0. The page has no charge dots: Freeze motion stops the fades and slide-ins of staged parts.
   v1.1.0 (Weeks 5-7 fix pass, 30 Dec 2026): the middle node is node 1 and its voltage v_1 (decision D6; it was node x and
   v_x), one Your-turn problem (D1), the darker figure orange (D5).
   Model: ideal, linear, lumped elements, DC steady state. The lab: slide 3's circuit, a DC voltage source V_s of 0 to 72 V
   through R₁ = 6 Ω to node 1, R₂ = 3 Ω from node 1 to the bottom wire, a DC current source I_s of 0 to 6 A into node 1,
   and R₃ = 6 Ω from node 1 to terminal a, with a load R_L of 1 to 40 Ω across a–b; beside it, its Thévenin equivalent with the
   same load. Voltages in V, currents in A, resistances in Ω, the gain of a voltage-controlled current source in ℧ (mhos),
   powers in W.
   Sign conventions: the terminal current i leaves terminal a; v is measured from a to b, + at a; the node voltage v_1 is
   measured from node 1 to the bottom wire. KCL at node 1 sums the currents leaving it. The terminal line, by superposition,
   is v = V_oc − R_Th i. Power in a resistor is i²R, taken by it. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Lab: the page's sliders as the lab opens, and the fixed resistors of slide 3's circuit. */
const LAB_DEF = { V: 36, I: 2, RL: 8 };   /* V, A, Ω */
const LAB_R = { R1: 6, R2: 3, R3: 6 };    /* Ω: source to node 1, node 1 to the bottom wire, node 1 to terminal a */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Slide 6's power bars stand on y = base at pxW px per W. */
const SHOWN = {
  pre: { Voc: 16, Isc: 2, RL: 8, RTh: 8, i: 1 },
  t1: { V: 36, R1: 6, R2: 3, I: 2, R3: 6, I1: 6, Isum: 8, par: 2, v1: 16, Voc: 16, Isc: 2, RTh: 8 },
  t2: { V: 24, R1: 6, R2: 4, k: 0.5, R3: 2, ix: 2, i: 3, Voc: 12, is: 1.5, Isc: 3, RTh: 4, wrong: 4.4 },
  t3: { R1: 2, R2: 4, g: 0.25, itest: 1, i: 0.25, vab: 3, RTh: 3, wrong: 6 },
  s6: { VTh: 16, RTh: 8, base: 246, pxW: 7, rows: [[2, 1.60, 3.20, 5.12, 35.8], [4, 1.33, 5.33, 7.11, 49.8], [8, 1.00, 8.00, 8.00, 56.0], [12, 0.80, 9.60, 7.68, 53.8], [24, 0.50, 12.00, 6.00, 42.0]], peak: { RL: 8, P: 8 } },
  exit: { q1: { Voc: 10, Isc: 2, ans: 5 }, q2: { RL: 24, ans: 0.5 }, q3: { V: 12, R: 4, ans: 3 }, q4: { ans: 4.4 } },
  exp: { e1: { i: 1, v: 8 }, e2: { RL: 8, P: 8 }, e3: { V: 72, VTh: 28, RTh: 8 }, e4: { V: 24, I: 1, RL: 4, VTh: 10, i: 0.83 } }
};
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
/* Chip names: one per stage of each player (the page's "Watch:" buttons); x_ab is drawn by the shell as
   italic + subscript. */
const CHIPS = {
  op: ['Helmholtz', 'Thévenin', 'Mayer, Norton', 'This lecture'],
  s1: ['Source, load', 'The line', 'Thévenin', 'Norton', 'Three numbers'],
  s2: ['Type 1', 'Type 2', 'Type 3', 'The process'],
  s3: ['Type 1', 'Step 1: V_oc', 'Step 2: I_sc', 'Step 3: R_Th', 'Equivalents'],
  s4: ['Type 2', 'Step 1: KCL', 'KVL: V_oc', 'Step 2: KCL', 'KVL, right', 'KVL: I_sc', 'Step 3: R_Th', 'Equivalents'],
  s5: ['Type 3', 'Step 1: test', 'Step 2: KCL', 'KVL: v_ab', 'Step 3: R_Th', 'Equivalent'],
  s6: ['One division', '2, 4, 8 Ω', '12, 24 Ω', 'Power peak', 'Inside']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). Type 1, as slide 3: 20 V
   through 4 Ω to node 1, 4 Ω from node 1 to b, 1 A into node 1, 3 Ω from node 1 to a; load 7 Ω. 20/4 + 1 = 6 A into
   4 ∥ 4 = 2 Ω: V_Th = 12 V; R_Th = 2 + 3 = 5 Ω; i_L = 12/(5 + 7) = 1 A. Recomputed in tests/independent_check.py. */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['The 7 Ω resistor is the load. Name the type of the circuit to the left of terminals a and b. Then find V_Th, R_Th and the load current i_L.'],
  fields: [{ k: 'vth', name: 'V_Th', ans: 12, unit: 'V', tol: 0.02 }, { k: 'rth', name: 'R_Th', ans: 5, unit: 'Ω', tol: 0.02 },
    { k: 'il', name: 'i_L', ans: 1, unit: 'A', tol: 0.02 }],
  wrong: [{ k: 'vth', val: 10, msg: 'That is the 20 V source alone. The 1 A source adds to it.' },
    { k: 'vth', val: 2, msg: 'That is the 1 A source alone. Transform the 20 V source and add its current.' },
    { k: 'rth', val: 11, msg: 'That adds all three resistors. With the 20 V source turned into a short, the two 4 Ω are in parallel.' },
    { k: 'rth', val: 2, msg: 'That leaves out the 3 Ω that leads to terminal a.' },
    { k: 'rth', val: 7, msg: 'That leaves out the 4 Ω to the 20 V source. A voltage source that is off is a short, not an open.' },
    { k: 'il', val: 2.4, msg: 'That is the short-circuit current. The 7 Ω load is in series with R_Th.' },
    { k: 'il', val: 1.71, msg: 'That is 12/7. The load current also flows through R_Th.' }],
  hints: ['Only independent sources, so this is Type 1. With a and b open, no current flows in the 3 Ω, so V_Th is the voltage across the middle 4 Ω. Transform the 20 V source and its 4 Ω, then add the 1 A.',
    'For R_Th turn both sources off: the 20 V source becomes a short and the 1 A source an open. Then the load is one division: V_Th over R_Th plus the load.'],
  done: 'All three right: 20/4 + 1 = 6 A into 4 ∥ 4 = 2 Ω gives V_Th = 12 V; R_Th = 2 + 3 = 5 Ω; i_L = 12/(5 + 7) = 1 A. Check in the original circuit: the 3 Ω and the load together have 1 × (3 + 7) = 10 V. KCL, in − out: (20 − 10)/4 + 1 − 10/4 − 1 = 0.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus; the size is judged after rounding
    to two decimals, so 9.999 and 10.001 both print 10.0. */
function fx(x) { return num(x, Math.abs(+x.toFixed(2)) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** Load current (A) of a Thévenin source VTh (V) with RTh (Ω) into RL (Ω). */
function loadI(VTh, RTh, RL) { return VTh / (RTh + RL); }
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── WAY BACK ─────────────────────────────────────────────────────────────────────────────────────
let lastSection = 'slide-1', armed = false;   /* the slide the student was last on: where "Back to the lecture" goes */
/** Remember section id as the last one played (from the first press on; drawing the page does not count). */
function seen(id) { return function () { if (armed) { lastSection = id; $('backnav').setAttribute('href', '#' + id); } }; }
/** Every "Back to the lecture" button, and the Lecture tab: the slide last played, at the stage it was left on. */
function wayBack() {
  armed = true;
  const go = function (e) { e.preventDefault(); $(lastSection).scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto' }); };
  document.querySelectorAll('.bk').forEach(function (b) { b.onclick = go; });
  $('backnav').onclick = go;
}
// ── END WAY BACK ─────────────────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0, seen('opening'));
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (the theorem), slide 2 (the three types), slides 3 to 5 (one of each type) and slide 6. */
function slides() {
  staged('s1', 1, seen('slide-1'));
  staged('s2', 2, seen('types'));
  staged('s3', 3, seen('type-1'));
  staged('s4', 4, seen('type-2'));
  staged('s5', 5, seen('type-3'));
  staged('s6', 6, seen('loads'));
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Original circuit, KCL at node 1 (currents leaving it): (v_1 − V_s)/R₁ + v_1/R₂ − I_s + v_1/(R₃ + R_L) = 0,
   so v_1 = (V_s/R₁ + I_s)/(1/R₁ + 1/R₂ + 1/(R₃ + R_L)) (V) and the load takes i = v_1/(R₃ + R_L) (A). Equivalent:
   V_Th = (V_s/R₁ + I_s)(R₁ ∥ R₂) (V, slide 3's step 1), R_Th = R₁ ∥ R₂ + R₃ (Ω, step 3), i = V_Th/(R_Th + R_L) (A).
   At the load v = i R_L (V) and P = i² R_L (W), taken by the load. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab both ways: the original circuit's v_1 and load i, v, P, and the equivalent's V_Th, R_Th and load i, v, P. */
function labSolve(o) {
  const R = LAB_R, vn = (o.V / R.R1 + o.I) / (1 / R.R1 + 1 / R.R2 + 1 / (R.R3 + o.RL)), i1 = vn / (R.R3 + o.RL);
  const rp = par(R.R1, R.R2), VT = (o.V / R.R1 + o.I) * rp, RT = rp + R.R3, i2 = loadI(VT, RT, o.RL);
  return { vn: vn, i1: i1, v1: i1 * o.RL, P1: i1 * i1 * o.RL, VT: VT, RT: RT, i2: i2, v2: i2 * o.RL, P2: i2 * i2 * o.RL };
}
/** The live line (the page's three equations, one to a line): V_Th, R_Th and i_L with the slider values. */
function labLine(o, s) {
  /** A subscript element. */
  const sub = function (t) { return H('sub', {}, [t]); };
  return [
    H('span', { 'class': 'eq' }, ['V', sub('Th'), ' = (' + o.V + '/6 + ' + o.I + ') × (6 ∥ 3) = ' + fx(s.VT) + ' V']),
    H('span', { 'class': 'eq' }, ['R', sub('Th'), ' = 2 + 6 = ' + s.RT + ' Ω']),
    H('span', { 'class': 'eq' }, ['i', sub('L'), ' = ' + fx(s.VT) + '/(8 + ' + o.RL + ') = ' + fx(s.i2) + ' A'])
  ];
}
/** Draw the lab: slider readouts, the two circuits' values, the load readouts of each, the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vIs', o.I + ' A'); $('Is').setAttribute('aria-valuetext', o.I + ' amperes');
  putText('vRL', o.RL + ' Ω'); $('RL').setAttribute('aria-valuetext', o.RL + ' ohms');
  putText('loV', o.V + ' V'); putText('loI', o.I + ' A'); putText('ltV', fx(s.VT) + ' V'); putText('ltR', fx(s.RT) + ' Ω');
  putText('li1', 'load: i = ' + fx(s.i1) + ' A'); putText('li2', 'load: i = ' + fx(s.i2) + ' A');
  putText('lv1', 'load: v = ' + fx(s.v1) + ' V'); putText('lv2', 'load: v = ' + fx(s.v2) + ' V');
  putText('lp1', 'load power: ' + fx(s.P1) + ' W'); putText('lp2', 'load power: ' + fx(s.P2) + ' W');
  const eqs = labLine(o, s);
  setKids($('liveeq'), eqs);
  $('lslab').setAttribute('aria-label', 'Thévenin lab: the original circuit and its equivalent with the same load. ' + eqs.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['Vs', 'V'], ['Is', 'I'], ['RL', 'RL']].forEach(function (q) {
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
  const P = SHOWN.pre;
  if (!at(P.Voc / P.Isc, P.RTh, EXACT) || !at(loadI(P.Voc, P.RTh, P.RL), P.i, EXACT)) fail('predict');
  /* Type 1: KCL at node 1, open (a–b open, no current in R₃) and shorted (R₃ to the bottom wire). */
  const A = SHOWN.t1, gA = 1 / A.R1 + 1 / A.R2, inA = A.V / A.R1 + A.I;
  const v1o = inA / gA, v1s = inA / (gA + 1 / A.R3), isc = v1s / A.R3;
  if (!at(A.V / A.R1, A.I1, EXACT) || !at(A.I1 + A.I, A.Isum, EXACT) || !at(par(A.R1, A.R2), A.par, EXACT) || !at(A.Isum * A.par, A.v1, EXACT)
    || !at(v1o, A.Voc, EXACT) || !at(isc, A.Isc, EXACT) || !at(A.v1 / (A.par + A.R3), A.Isc, EXACT) || !at(par(A.R1, A.R2) + A.R3, A.RTh, EXACT)
    || !at(A.Voc / A.Isc, A.RTh, EXACT)) fail('slide 3');
  /* Type 2, KCL and KVL. Open: i = (1 + k) i_x and −V + R₁ i_x + R₂ i = 0. Shorted: (1 + k) i_x − i − I_sc = 0, −R₂ i + R₃ I_sc = 0
     and −V + R₁ i_x + R₂ i = 0. */
  const B = SHOWN.t2, kk = 1 + B.k, ixo = B.V / (B.R1 + B.R2 * kk), io = kk * ixo;
  const q = B.R2 / B.R3, is = B.V / (B.R1 * (1 + q) / kk + B.R2);
  if (!at(ixo, B.ix, EXACT) || !at(io, B.i, EXACT) || !at(B.R2 * io, B.Voc, EXACT) || !at(is, B.is, EXACT) || !at(q * is, B.Isc, EXACT) || !at(B.Voc / B.Isc, B.RTh, EXACT)
    || !at(par(B.R1, B.R2) + B.R3, B.wrong, EXACT)) fail('slide 4');
  /* Type 3, test current I into a. KCL: I − g v_ab − i = 0; KVL: −v_ab + R₁ I + R₂ i = 0. */
  const C = SHOWN.t3, vab = (C.R1 + C.R2) * C.itest / (1 + C.R2 * C.g), i3 = C.itest - C.g * vab;
  if (!at(i3, C.i, EXACT) || !at(vab, C.vab, EXACT) || !at(vab / C.itest, C.RTh, EXACT) || !at(C.R1 + C.R2, C.wrong, EXACT)) fail('slide 5');
  const F = SHOWN.s6;
  F.rows.forEach(function (r) {
    const i = loadI(F.VTh, F.RTh, r[0]), v = i * r[0], p = v * i;
    if (!at(i, r[1], 2) || !at(v, r[2], 2) || !at(p, r[3], 2) || !at(p * F.pxW, r[4], 1)) fail('slide 6 row ' + r[0] + ' Ω');
  });
  const peak = F.VTh * F.VTh / (4 * F.RTh);
  if (!at(F.RTh, F.peak.RL, EXACT) || !at(peak, F.peak.P, EXACT) || F.rows.some(function (r) { return r[3] > peak + FLOAT_SLACK; })) fail('slide 6 peak');
  const E = SHOWN.exit;
  if (!at(E.q1.Voc / E.q1.Isc, E.q1.ans, EXACT) || !at(loadI(F.VTh, F.RTh, E.q2.RL), E.q2.ans, EXACT) || !at(E.q3.V / E.q3.R, E.q3.ans, EXACT) || !at(B.wrong, E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp;
  /** The lab solved for V (V), I (A) and RL (Ω). */
  const L = function (V, I, RL) { return labSolve({ V: V, I: I, RL: RL }); };
  const e1 = L(LAB_DEF.V, LAB_DEF.I, LAB_DEF.RL), e3 = L(X.e3.V, LAB_DEF.I, LAB_DEF.RL), e4 = L(X.e4.V, X.e4.I, X.e4.RL);
  if (!at(e1.i1, X.e1.i, EXACT) || !at(e1.i2, X.e1.i, EXACT) || !at(e1.v1, X.e1.v, EXACT) || !at(e1.v2, X.e1.v, EXACT)) fail('experiment 1');
  if (!at(L(LAB_DEF.V, LAB_DEF.I, X.e2.RL).P2, X.e2.P, EXACT) || !at(e1.RT, X.e2.RL, EXACT)) fail('experiment 2');
  if (!at(e3.VT, X.e3.VTh, EXACT) || !at(e3.RT, X.e3.RTh, EXACT)) fail('experiment 3');
  if (!at(e4.VT, X.e4.VTh, EXACT) || !at(e4.i2, X.e4.i, 2) || !at(e4.i1, X.e4.i, 2)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  /** Open or close the model panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet(); wayBack();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────

startLecture();
