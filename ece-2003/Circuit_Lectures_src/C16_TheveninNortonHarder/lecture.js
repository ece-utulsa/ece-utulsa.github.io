/* C16 v2.0.0 source: the lecture script of the page Doug played (artifact version 1798636791-b5b0, SHA-256 3caf62a9…c76cd02a),
   copied as the page has it; build.py writes NOTES, CLIPS, LECTURE_ID, LECTURE_TITLE, LECTURE_VERSION and
   WORKSHEET_KEY. */
/* C16 THÉVENIN AND NORTON: HARDER CASES v1.1.0 (C16_TheveninNortonHarder/lecture.js)
   The page "Thévenin and Norton, harder cases: slide mockups" (144,886 bytes, SHA-256 12393d22…1ffade832f, version
   1798056424-4944): the opening, six teaching slides (slide 1 the three circuit types and the four dependent sources,
   slides 2 and 3 Type 2 circuits, slide 4 a Type 3 circuit with a negative Thévenin resistance, slides 5 and 6 phasor
   equivalents of Type 1 and Type 2 circuits), the summary with a checked exit ticket, the dependent-source lab and four
   experiments with a worksheet. The first release of C16 (v1.0.0). The page markup is C16_TheveninNortonHarder/page.html (v2.0.0);
   this script runs each player and its staged parts and solves the lab. Built on shell v07 (its players, exit ticket,
   worksheet, Freeze motion button and Your-turn problem) and core v2 (its number format num and DOM helpers), as C15
   Thévenin and Norton v1.1.0. The page has no charge dots: Freeze motion stops the fades and slide-ins of staged parts.
   v1.1.0 (Weeks 5-7 fix pass, 30 Dec 2026): one Your-turn problem (decision D1), voltages blue and currents red on the
   phasor figures with their key (D4), the darker figure orange (D5).
   Model: ideal, linear, lumped elements; slides 2 to 4 and the lab DC steady state, slides 5 and 6 sinusoidal steady
   state at ω = 1000 rad/s with peak-amplitude phasors on a cosine reference. The lab: slide 3's circuit, a DC voltage
   source V_s of 0 to 60 V through R₁ = 5 Ω to node 1, R₂ = 20 Ω from node 1 to the bottom wire, R₃ = 2 Ω from node 1 to node 2,
   a dependent current source g·v_1 (g from 0 to 1 ℧) from node 2 to the bottom wire, and R₄ = 3 Ω from node 2 to terminal a, with a
   load R_L of 1 to 40 Ω across a–b; beside it, its Thévenin equivalent with the same load. Voltages in V, currents in A,
   resistances in Ω, the gain g in ℧ (mhos), powers in W.
   Sign conventions: v is measured from a to b, + at a; node voltages (v_1, v_2) are measured from the node to the bottom
   wire; KCL sums the currents leaving a node. The dependent current g·v_1 flows from node 2 down to the bottom wire. A test
   current flows into terminal a. Power in a resistor is i²R, taken by it. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the page's sliders as the lab opens, and the fixed resistors of slide 3's circuit. */
const LAB_DEF = { V: 30, g: 0.25, RL: 6 };          /* V, ℧, Ω */
const LAB_R = { R1: 5, R2: 20, R3: 2, R4: 3 };      /* Ω: source to node 1, node 1 down, node 1 to node 2, node 2 to terminal a */
const ZERO = 1e-9;                        /* V or A: below this a value counts as zero (the ratio V_oc/I_sc is not used) */
const SHOW_ZERO = 5e-4;                   /* a readout smaller than this in size prints "0" */
const DP_FROM = [[100, 1], [10, 2]];      /* readouts: one decimal from 100 up, two from 10 up, three below (the page's f3) */
const DP_SMALL = 3;
const PRE_SIG = 12;                       /* significant figures kept before a readout's rounding, so a value computed two
                                             ways (original circuit, equivalent) rounds the same way at a half */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. Phasors are
   [real, imaginary]; angles in degrees. */
const SHOWN = {
  pre: { Voc: [10, 0], Isc: [2 * Math.cos(-Math.PI / 6), 2 * Math.sin(-Math.PI / 6)], Zmag: 5, Zang: 30, R: 4.33, X: 2.5 },
  s2: { V: 18, R1: 3, R2: 6, r: 6, R3: 4, v1: 12, ix: 2, Voc: 24, v1s: 6, ixs: 1, Isc: 3, RTh: 8, wrong: 6 },
  s3: { V: 30, R1: 5, R2: 20, R3: 2, g: 0.25, R4: 3, v1: 12, v2: 6, v1s: 10, v2s: 3, Isc: 1, RTh: 6, wrong: 9, Gopen: 3, Gshort: 2.5 },
  s4: { R1: 2, R2: 8, R3: 4, beta: 3, vt: 1, i3: 0.25, v1: 2, i1: -0.5, it: -0.25, RTh: -4, wrong: 2.86, Pdep: 1.5, Pres: 1.25, Pout: 0.25 },
  s5: { w: 1000, V: 20, R: 4, C: 250e-6, L: 3e-3, ZC: -4, ZL: 3, Voc: [10, -10], VocM: 14.14, VocA: -45, Isc: [2, -6], IscM: 6.325, IscA: -71.57,
    Z: [2, 1], ZM: 2.236, ZA: 26.57, Y: [0.4, -0.2], Lth: 1e-3 },
  s6: { L: 4e-3, mu: 0.5, ZL: 4, Voc: [15, -15], VocM: 21.21, VocA: -45, V1s: [16, 8], Isc: [3, -6], IscM: 6.708, IscA: -63.43,
    Z: [3, 1], ZM: 3.162, ZA: 18.43, Y: [0.3, -0.1], wrong: [2, 2] },
  exit: { q1: { v: 2, i: -0.4, ans: -5 }, q2: { ans: 9 }, q3: { V: [10, 0], Z: [3, 4], ans: 2 }, q4: { ans: -53.13 } },
  exp: { e1: { i: 0.5, v: 3, P: 1.5 }, e2: { RTh: 6 }, e3: { Voc: 24, RTh: 9 }, e4: { V: 60, g: 0.25, RL: 4, Voc: 12, RTh: 6, i: 1.2 } }
};
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const RICH_SUB_RE = /_([A-Za-z]+)/;       /* in SVG text, _xx marks a subscript (HTML text uses the shell's symKids) */
const DEG = 180 / Math.PI;                /* degrees per radian */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Steinmetz', 'Mayer', 'Transistor', 'This lecture'],
  s1: ['Type 1', 'Type 2', 'Type 3', 'Four sources', 'Phasors too'],
  s2: ['Type 2', 'Step 1: KVL left', 'KVL: V_oc', 'Step 2: KCL', 'KVL, right', 'KVL: I_sc', 'Step 3: R_Th', 'Equivalents'],
  s3: ['Type 2', 'Step 1: KCL', 'KVL, left', 'KVL: V_oc', 'Step 2: KCL', 'KVL, right', 'KVL: I_sc', 'Step 3: R_Th', 'Equivalents'],
  s4: ['Type 3', 'Step 1: test', 'Step 2: KCL', 'KVL: i_test', 'Step 3: R_Th', 'What it means'],
  s5: ['Type 1 at ω', 'Step 1: V_oc', 'Step 2: I_sc', 'Step 3: Z_Th', 'Equivalents', 'V_Th = I_N Z_Th'],
  s6: ['Type 2 at ω', 'Step 1: V_oc', 'Step 2: KVL, KCL', 'KVL: I_sc', 'Step 3: Z_Th', 'Equivalents']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). Type 2, as slide 2: 16 V
   through 4 Ω to node 1, 4 Ω from node 1 to b carrying i_x, a dependent source 2i_x (gain 2 Ω, + toward a) and 1 Ω to a.
   Open: i_x = 2 A, v_1 = 8 V, V_oc = 8 + 4 = 12 V. Shorted: (16 − v_1)/4 = v_1/4 + 1.5v_1, v_1 = 2 V, I_sc = 3 A.
   R_Th = 12/3 = 4 Ω. Recomputed in tests/independent_check.py. */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['The dependent voltage source is 2i_x, with a gain of 2 Ω and its + toward terminal a. Name the type, then find V_oc, I_sc and R_Th.'],
  fields: [{ k: 'voc', name: 'V_oc', ans: 12, unit: 'V', tol: 0.02 }, { k: 'isc', name: 'I_sc', ans: 3, unit: 'A', tol: 0.02 },
    { k: 'rth', name: 'R_Th', ans: 4, unit: 'Ω', tol: 0.02 }],
  wrong: [{ k: 'voc', val: 8, msg: 'That is the voltage across the middle 4 Ω. The dependent source adds 2i_x on the way to terminal a.' },
    { k: 'voc', val: 4, msg: 'That subtracts the dependent source. Its + is on the side of terminal a, so it adds.' },
    { k: 'isc', val: 12, msg: 'That keeps the open-circuit i_x. Shorting the terminals changes it, so solve for it again.' },
    { k: 'rth', val: 3, msg: 'That turns the dependent source off. It stays on: use the ratio of V_oc to I_sc.' }],
  hints: ['An independent and a dependent source: Type 2. With a and b open, no current flows in the 1 Ω, so i_x flows in both 4 Ω. KVL, left loop: −16 + 4i_x + 4i_x = 0. KVL, right loop: −4i_x − 2i_x + V_oc = 0.',
    'Short a and b, and call the current from the source i_1. KVL, right loop: −4i_x − 2i_x + 1 × I_sc = 0. KCL: i_1 − i_x − I_sc = 0. Then KVL around the left loop gives the new i_x.'],
  done: 'All three right: open, i_x = 16/8 = 2 A and V_oc = 8 + 2 × 2 = 12 V; shorted, I_sc = 6i_x and i_1 = 7i_x, so −16 + 28i_x + 4i_x = 0, i_x = 0.5 A and I_sc = 3 A; R_Th = 12/3 = 4 Ω. With the dependent source off it would be 4 ∥ 4 + 1 = 3 Ω, which is wrong.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout (the page's f3): "0" below SHOW_ZERO in size; else one decimal from 100, two from 10, three below,
    trailing zeros dropped, true minus. The value is first cut to PRE_SIG significant figures. */
function f3(x) {
  if (Math.abs(x) < SHOW_ZERO) return '0';
  const y = +x.toPrecision(PRE_SIG), a = Math.abs(y), row = DP_FROM.find(function (r) { return a >= r[0]; }), s = String(+y.toFixed(row ? row[1] : DP_SMALL));
  return s.replace('-', MINUS);
}
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill SVG text element el with text t in which _xx marks a subscript (the core's svgSub and svgUp; the shell's
    symKids does HTML text). */
function svgText(el, t) {
  const kids = [];
  t.split(RICH_SUB_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) kids.push(document.createTextNode(p));
    else kids.push(svgSub(p), svgUp('\u200b'));
  });
  setKids(el, kids);
}
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** Complex helpers on [re, im] pairs. */
function cAdd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
/** Complex product. */
function cMul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
/** Complex quotient. */
function cDiv(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
/** Magnitude of a complex number. */
function cAbs(a) { return Math.hypot(a[0], a[1]); }
/** Angle of a complex number in degrees. */
function cAng(a) { return Math.atan2(a[1], a[0]) * DEG; }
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
/** The players of slide 1 (types and sources), slides 2 to 4 (Type 2, Type 2 at two nodes, Type 3) and slides 5 and 6
    (phasors). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(function (p, i) { staged(p, i + 1, seen(document.querySelector('[data-p="' + p + '"]').closest('section').id)); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Original circuit, KCL at nodes 1 and 2 (currents leaving each node), with G_2 = 1/(R₄ + R_L) the load branch seen from
   node 2 (0 open, 1/R₄ shorted):
     node 1: (v_1 − V_s)/R₁ + v_1/R₂ + (v_1 − v_2)/R₃ = 0
     node 2: (v_2 − v_1)/R₃ + g v_1 + G_2 v_2 = 0
   V_oc = v_2 open, I_sc = v_2/R₄ shorted, load current i_L = v_2/(R₄ + R_L). R_Th by a test source with V_s off (the
   page's formula): with R_p = R₁ ∥ R₂, v_1 = R_p/(R_p + R₃) v_2 and the test current i_t = v_1(1/R_p + g), so
   R_Th = R₄ + ((R_p + R₃)/R_p)/(1/R_p + g). The equivalent: i = V_oc/(R_Th + R_L), v = i R_L, P = i² R_L. */
const LAB = Object.assign({}, LAB_DEF);
/** Node voltages v_1, v_2 (V) of the lab circuit at V_s = V (V), gain g (℧) and load RL (Ω; Infinity open, 0 shorted). */
function nodes(V, g, RL) {
  const R = LAB_R, G2 = isFinite(RL) ? 1 / (R.R4 + RL) : 0;
  const a11 = 1 / R.R1 + 1 / R.R2 + 1 / R.R3, a12 = -1 / R.R3, a21 = -1 / R.R3 + g, a22 = 1 / R.R3 + G2, b1 = V / R.R1, det = a11 * a22 - a12 * a21;
  return { v1: b1 * a22 / det, v2: -a21 * b1 / det };
}
/** The circuit's type as the page names it. */
function labType(V, g) {
  if (V === 0) return g === 0 ? 'no sources: resistors only' : 'Type 3: dependent source only';
  return g === 0 ? 'Type 1: independent source only' : 'Type 2: independent and dependent';
}
/** Solve the lab both ways: V_oc, I_sc, R_Th (by the ratio when both are nonzero, else the test source), the original
    circuit's load i, v, P and the equivalent's. */
function labSolve(o) {
  const R = LAB_R, oc = nodes(o.V, o.g, Infinity), sc = nodes(o.V, o.g, 0), ld = nodes(o.V, o.g, o.RL);
  const Voc = oc.v2, Isc = sc.v2 / R.R4, iL = ld.v2 / (R.R4 + o.RL);
  const Rp = par(R.R1, R.R2), RTh = R.R4 + ((Rp + R.R3) / Rp) / (1 / Rp + o.g);
  const byRatio = Math.abs(Voc) > ZERO && Math.abs(Isc) > ZERO, iE = Voc / (RTh + o.RL);
  return { Voc: Voc, Isc: Isc, RTh: RTh, byRatio: byRatio, type: labType(o.V, o.g),
    o: { i: iL, v: iL * o.RL, P: iL * iL * o.RL }, e: { i: iE, v: iE * o.RL, P: iE * iE * o.RL } };
}
/** The live line (the page's lines, one equation to a line), each [class, text with _xx subscripts]. */
function labLines(o, s) {
  return [['lo', s.type], ['lv', 'V_oc = ' + f3(s.Voc) + ' V'], ['li', 'I_sc = ' + f3(s.Isc) + ' A'],
    ['lo', s.byRatio ? 'R_Th = V_oc/I_sc = ' + f3(s.Voc) + '/' + f3(s.Isc) + ' = ' + f3(s.Voc / s.Isc) + ' Ω' : 'R_Th = v_test/i_test = ' + f3(s.RTh) + ' Ω'],
    ['li', 'i_L = V_oc/(R_Th + R_L) = ' + f3(s.Voc) + '/(' + f3(s.RTh) + ' + ' + o.RL + ') = ' + f3(s.e.i) + ' A'],
    ['lp', 'P_L = i_L² R_L = ' + f3(s.e.P) + ' W']];
}
/** Draw the lab: slider readouts, the circuits' values, the type, the load readouts of each, the warning, the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o), gs = o.g.toFixed(2);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vg', gs + ' ℧'); $('g').setAttribute('aria-valuetext', gs + ' mhos');
  putText('vRL', o.RL + ' Ω'); $('RL').setAttribute('aria-valuetext', o.RL + ' ohms');
  putText('loV', o.V + ' V'); putText('loGn', gs);
  putText('ltV', f3(s.Voc) + ' V'); putText('ltR', f3(s.RTh) + ' Ω'); putText('ltype', s.type);
  putText('o1', f3(s.o.i)); putText('o2', f3(s.o.v)); putText('o3', f3(s.o.P));
  putText('e1', f3(s.e.i)); putText('e2', f3(s.e.v)); putText('e3', f3(s.e.P));
  svgText($('lwarn'), s.byRatio ? '' : (o.V === 0 ? 'V_oc = I_sc = 0: R_Th from a 1 A test source, not the ratio' : 'V_oc = I_sc = 0 at this gain: the ratio fails, so R_Th is from a test source'));
  const lines = labLines(o, s).map(function (q) { return H('div', { 'class': q[0] }, symKids(q[1])); });
  setKids($('liveeq'), lines);
  $('lslab').setAttribute('aria-label', 'Dependent-source lab: the slide 3 circuit with a load, and its Thévenin equivalent with the same load. ' + lines.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['Vs', 'V'], ['g', 'g'], ['RL', 'RL']].forEach(function (q) {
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
  /** The same for complex z and w. */
  const atC = function (z, w, dp) { return at(z[0], w[0], dp) && at(z[1], w[1], dp); };
  /** Stop the page: what disagrees. */
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const P = SHOWN.pre, Zp = cDiv(P.Voc, P.Isc);
  if (!at(cAbs(Zp), P.Zmag, EXACT) || !at(cAng(Zp), P.Zang, EXACT) || !at(Zp[0], P.R, 2) || !at(Zp[1], P.X, EXACT)) fail('predict');
  /* Slide 2 (CCVS r·i_x): open, i_x = V/(R₁ + R₂); shorted, KCL at node 1: (V − v_1)/R₁ = v_1/R₂ + (v_1 + r i_x)/R₃. */
  const A = SHOWN.s2, ixo = A.V / (A.R1 + A.R2), v1o = ixo * A.R2;
  const v1s = A.V / A.R1 / (1 / A.R1 + 1 / A.R2 + (1 + A.r / A.R2) / A.R3), ixs = v1s / A.R2, isc2 = (v1s + A.r * ixs) / A.R3;
  if (!at(v1o, A.v1, EXACT) || !at(ixo, A.ix, EXACT) || !at(v1o + A.r * ixo, A.Voc, EXACT) || !at(v1s, A.v1s, EXACT) || !at(ixs, A.ixs, EXACT) || !at(isc2, A.Isc, EXACT)
    || !at(A.Voc / A.Isc, A.RTh, EXACT) || !at(par(A.R1, A.R2) + A.R3, A.wrong, EXACT)) fail('slide 2');
  /* Slide 3: the lab circuit at 30 V and 0.25 ℧. */
  const B = SHOWN.s3, o3 = nodes(B.V, B.g, Infinity), s3 = nodes(B.V, B.g, 0), L3 = labSolve({ V: B.V, g: B.g, RL: 1 });
  if (!at(o3.v1, B.v1, EXACT) || !at(o3.v2, B.v2, EXACT) || !at(s3.v1, B.v1s, EXACT) || !at(s3.v2, B.v2s, EXACT) || !at(s3.v2 / B.R4, B.Isc, EXACT) || !at(B.v2 / B.Isc, B.RTh, EXACT)
    || !at(L3.RTh, B.RTh, EXACT) || !at(par(B.R1, B.R2) + B.R3 + B.R4, B.wrong, EXACT) || !at(B.g * o3.v1, B.Gopen, EXACT) || !at(B.g * s3.v1, B.Gshort, EXACT)) fail('slide 3');
  /* Slide 4 (CCCS β·i_x up into node 1): 1 V at a; KCL at node 1: (v_t − v_1)/R₁ + β v_1/R₂ = v_1/R₂. */
  const C = SHOWN.s4, v14 = (C.vt / C.R1) / (1 / C.R1 + (1 - C.beta) / C.R2), i1 = (C.vt - v14) / C.R1, it = C.vt / C.R3 + i1;
  const pres = i1 * i1 * C.R1 + Math.pow(v14 / C.R2, 2) * C.R2 + C.vt * C.vt / C.R3, pdep = C.beta * (v14 / C.R2) * v14;
  if (!at(C.vt / C.R3, C.i3, EXACT) || !at(v14, C.v1, EXACT) || !at(i1, C.i1, EXACT) || !at(it, C.it, EXACT) || !at(C.vt / it, C.RTh, EXACT)
    || !at(par(C.R3, C.R1 + C.R2), C.wrong, 2) || !at(pdep, C.Pdep, EXACT) || !at(pres, C.Pres, EXACT) || !at(-C.vt * it, C.Pout, EXACT) || !at(pdep - pres, C.Pout, EXACT)) fail('slide 4');
  /* Slide 5: Type 1 at ω; divider for V_oc, Thévenin seen from node 1 for I_sc, Z_Th with the source off. */
  const D = SHOWN.s5, zc = [0, -1 / (D.w * D.C)], zl = [0, D.w * D.L], Rr = [D.R, 0];
  const voc = cDiv(cMul([D.V, 0], zc), cAdd(Rr, zc)), zx = cDiv(cMul(Rr, zc), cAdd(Rr, zc)), zth = cAdd(zx, zl), isc = cDiv(voc, zth);
  if (!at(zc[1], D.ZC, EXACT) || !at(zl[1], D.ZL, EXACT) || !atC(voc, D.Voc, EXACT) || !at(cAbs(voc), D.VocM, 2) || !at(cAng(voc), D.VocA, EXACT) || !atC(isc, D.Isc, EXACT)
    || !at(cAbs(isc), D.IscM, 3) || !at(cAng(isc), D.IscA, 2) || !atC(zth, D.Z, EXACT) || !at(cAbs(zth), D.ZM, 3) || !at(cAng(zth), D.ZA, 2)
    || !atC(cDiv([1, 0], zth), D.Y, EXACT) || !at(zth[1] / D.w, D.Lth, EXACT) || !at(cAbs(isc) * cAbs(zth), cAbs(voc), EXACT) || !at(cAng(isc) + cAng(zth), cAng(voc), EXACT)) fail('slide 5');
  /* Slide 6: VCVS μ·V_1; open V_oc = (1 + μ)V_1; shorted KCL at node 1: (V − V_1)/R = V_1/Z_C + (1 + μ)V_1/Z_L. */
  const E = SHOWN.s6, zl6 = [0, D.w * E.L], k6 = [1 + E.mu, 0], voc6 = cMul(k6, voc);
  const y1 = cAdd(cAdd(cDiv([1, 0], Rr), cDiv([1, 0], zc)), cDiv(k6, zl6)), v1s6 = cDiv([D.V / D.R, 0], y1), isc6 = cDiv(cMul(k6, v1s6), zl6), z6 = cDiv(voc6, isc6);
  if (!at(zl6[1], E.ZL, EXACT) || !atC(voc6, E.Voc, EXACT) || !at(cAbs(voc6), E.VocM, 2) || !at(cAng(voc6), E.VocA, EXACT) || !atC(v1s6, E.V1s, EXACT) || !atC(isc6, E.Isc, EXACT)
    || !at(cAbs(isc6), E.IscM, 3) || !at(cAng(isc6), E.IscA, 2) || !atC(z6, E.Z, EXACT) || !at(cAbs(z6), E.ZM, 3) || !at(cAng(z6), E.ZA, 2)
    || !atC(cDiv([1, 0], z6), E.Y, EXACT) || !atC(cAdd(zx, zl6), E.wrong, EXACT)) fail('slide 6');
  const X = SHOWN.exit, q3 = cDiv(X.q3.V, X.q3.Z);
  if (!at(X.q1.v / X.q1.i, X.q1.ans, EXACT) || !at(B.wrong, X.q2.ans, EXACT) || !at(cAbs(q3), X.q3.ans, EXACT) || !at(cAng(q3), X.q4.ans, 2)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([X.q1, X.q2, X.q3, X.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const Q = SHOWN.exp;
  /** The lab solved for V (V), g (℧) and RL (Ω). */
  const L = function (V, g, RL) { return labSolve({ V: V, g: g, RL: RL }); };
  const d0 = LAB_DEF, e1 = L(d0.V, d0.g, d0.RL), e2 = L(0, d0.g, d0.RL), e3 = L(d0.V, 0, d0.RL), e4 = L(Q.e4.V, Q.e4.g, Q.e4.RL);
  if (!at(e1.o.i, Q.e1.i, EXACT) || !at(e1.e.i, Q.e1.i, EXACT) || !at(e1.e.v, Q.e1.v, EXACT) || !at(e1.e.P, Q.e1.P, EXACT)) fail('experiment 1');
  if (!at(e2.RTh, Q.e2.RTh, EXACT) || e2.byRatio || !at(e2.Voc, 0, EXACT)) fail('experiment 2');
  if (!at(e3.Voc, Q.e3.Voc, EXACT) || !at(e3.RTh, Q.e3.RTh, EXACT) || !at(e3.Voc / e3.Isc, Q.e3.RTh, EXACT)) fail('experiment 3');
  if (!at(e4.Voc, Q.e4.Voc, EXACT) || !at(e4.RTh, Q.e4.RTh, EXACT) || !at(e4.e.i, Q.e4.i, EXACT) || !at(e4.o.i, Q.e4.i, EXACT)) fail('experiment 4');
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
