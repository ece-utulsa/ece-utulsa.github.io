/* C17 NODE-VOLTAGE ANALYSIS v2.0.0 (C17_NodeVoltage/lecture.js)
   v2.0.0 (30 Dec 2026): this script exactly as on the page Doug played ("Node Voltage Analysis is good to go", version
   1798635450-e091, its "v2.0.0 mockup"), built with its own layout (build.py build_page): nodes A, B and C with node
   voltages V_A, V_B, V_C; one line for each node written straight from the circuit; a node on a voltage source gets
   V_A = V_s and its own matrix row; six steps, step 6 solved with the calculator; the equation bar over each circuit with
   the term spoken lit in yellow; Back to the lecture from the lower sections. The history below names the older
   v₁, v₂, v₃ and "reference node" of v1.x; the page and this script now use V_A, V_B, V_C and the ground node.
   Its history:
   The page "C17 Node-Voltage Analysis" slide mockups (121,933 bytes, SHA-256 d3c2b843…1e6d0526, version
   1798056553-67a2): the opening, seven teaching slides (slide 1 the idea, slide 2 the four circuit types and their
   processes, slides 3 to 6 one circuit of each type: current sources only, a voltage source to the reference, a
   supernode, a dependent source; slide 7 a circuit of every type checked by power), the summary with a checked exit
   ticket, the node-voltage lab and four experiments with a worksheet. The first release of C17 (v1.0.0). The page markup
   is C17_NodeVoltage/body.html; this script runs each player and its staged parts and solves the lab. Built on
   shell v07 (its players, exit ticket, worksheet, Freeze motion button and Your-turn problem) and core v2 (its linear
   solver, number format and DOM helpers), as C16 Thévenin and Norton: Harder Cases v1.1.0. The page has no charge dots:
   Freeze motion stops the fades and slide-ins of staged parts.
   v1.1.0 (Weeks 5-7 fix pass, 30 Dec 2026): one Your-turn problem (decision D1), the darker figure orange (D5).
   Model: ideal, linear, lumped elements, DC steady state. The lab: slide 3's circuit, a current source I₁ (0 to 20 A)
   into node 1, R₁ = 2 Ω from node 1 to the reference, R₂ (1 to 20 Ω) from node 1 to node 2, R₃ = 8 Ω from node 2 to
   the reference and a current source I₂ (0 to 4 A) drawing current out of node 2. Voltages in V, currents in A,
   resistances in Ω, conductances in ℧ (mhos).
   Sign conventions: node voltages v₁, v₂, v₃ are measured from the node to the reference (0 V); KCL is written as the
   current entering a node equal to the current leaving it; each drawn current arrow is that current's positive
   direction, and a negative value flows against its arrow. The right side of G v = i holds the source current into
   each node (a source drawing current out enters with a minus sign). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Lab: the page's sliders as the lab opens, and the fixed resistors of slide 3's circuit. */
const LAB_DEF = { I1: 10, I2: 1, R2: 4 };  /* A, A, Ω */
const LAB_R = { R1: 2, R3: 8 };            /* Ω: node 1 to the reference, node 2 to the reference */
const SHOW_ZERO = 0.005;                  /* a readout smaller than this in size prints 0.00 (half the last digit) */
const DP_V = 2;                           /* decimals of a lab node voltage or current (the page's f2) */
const DP_G = 3;                           /* decimals of a lab conductance in G (the page's toFixed(3)) */
const PRE_SIG = 12;                       /* significant figures kept before a readout's rounding, so a value that
                                             lands on a half rounds the same way however it was computed */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  pre: { v1: 16, v2: 8, R: 4, i: 2 },
  s3: { I1: 10, R1: 2, R2: 4, R3: 8, I2: 1, G: [[0.75, -0.25], [-0.25, 0.375]], v: [16, 8], i: [8, 2, 1] },
  s4: { V: 30, R12: 2, R2: 5, R23: 8, R3: 4, I3: 2, v: [30, 20, 12], i: [5, 4, 1, 3] },
  s5: { I1: 9, R1: 4, V: 8, R2: 5, R23: 8, R3: 2, v: [12, 20, 4], i: [3, 4, 2, 2], iV: 6,
    G: [[-1, 1, 0], [0.25, 0.325, -0.125], [0, -0.125, 0.625]], rhs: [8, 9, 0] },
  s6: { I1: 11, R1: 2, R12: 8, R2: 4, g: 0.25, v: [20, 12], vx: 8, idep: 2, G: [[0.625, -0.125], [-0.375, 0.625]], rhs: [11, 0] },
  s7: { I1: 2, R1: 1, mu: 2, R2: 4, R13: 2, R23: 8, V3: 13, a: 4.875, b: 10.125, v: [6.23, 2.08, 13],
    Pr: [38.82, 1.08, 22.91, 14.91], Ps: [12.46, 61.75, 3.51], P: 77.73 },
  exit: { q1: { R: [4, 5, 20], ans: 0.5 }, q2: { V: 12, ans: -12 }, q3: { v2: 3, V: 5, ans: 8 }, q4: { nodes: 5, ans: 4 } },
  exp: { e1: { v: [16, 8], i: [8, 2] }, e2: { v: [17.14, 11.43] }, e3: { R2: 8, G: [0.625, 0.25, -0.125], v: [16.89, 4.44] }, e4: { I1: 7, I2: 0, R2: 4, v: [12, 8] } }
};
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const RICH_SUB_RE = /_([A-Za-z0-9]+)/;    /* in SVG text, _xx marks a subscript (HTML text uses the shell's symKids) */
/* Chip names: one per stage of each player. */
const CHIPS = {"op": ["Kirchhoff", "Maxwell", "1975", "This lecture"], "s1": ["Nodes", "Ground", "V_A and V_B", "One line", "Own", "Neighbor", "Source", "Why", "Node B"], "s2": ["Six steps", "Type 1", "Type 2", "Type 3", "Type 4", "Name it"], "s3": ["Circuit", "A: own", "A: neighbor", "A: source", "Node B", "Simplify", "Matrix", "Solve", "A current"], "s4": ["Circuit", "Node A", "B: own", "B: neighbors", "B: source", "Node C", "Simplify", "Matrix", "Solve", "A current"], "s5": ["Circuit", "Source", "Node C", "Supernode", "Current in", "Currents out", "Simplify", "Matrix", "Solve", "Source current"], "s6": ["Circuit", "Node A", "Node B", "Control", "Substitute", "Simplify", "Matrix", "Solve", "V_0"], "s7": ["Circuit", "Node C", "Dependent", "Supernode", "Simplify", "Matrix", "Solve", "Absorbed", "Source currents", "Delivered"]};
const YOUR_TURN = [
 {
  "id": "yt1",
  "problem": [
   "Write the three node-voltage equations straight from the circuit, then solve. G is the number that multiplies V_B in node B’s own line, once its fractions are added."
  ],
  "fields": [
   {
    "k": "g",
    "name": "G",
    "ans": 1,
    "unit": "℧",
    "tol": 0.01
   },
   {
    "k": "vb",
    "name": "V_B",
    "ans": 16,
    "unit": "V",
    "tol": 0.05
   },
   {
    "k": "vc",
    "name": "V_C",
    "ans": 12,
    "unit": "V",
    "tol": 0.05
   }
  ],
  "wrong": [
   {
    "k": "g",
    "val": 0.75,
    "msg": "Three resistors touch node B. Count the 2 Ω as well."
   },
   {
    "k": "g",
    "val": 0.5,
    "msg": "Three resistors touch node B: the 2 Ω, the 4 Ω down and the 4 Ω to node C."
   },
   {
    "k": "g",
    "val": 10,
    "msg": "Add 1 over each resistance, not the resistances."
   },
   {
    "k": "vb",
    "val": 13.7142857,
    "msg": "That leaves out the 2 A at node C, or has it with the wrong sign. It points into node C, so node C’s line equals +2."
   }
  ],
  "hints": [
   "Node A is on the voltage source, so its equation is V_A = 26.",
   "Node B: V_B(1/2 + 1/4 + 1/4) − V_A(1/2) − V_C(1/4) = 0.",
   "Node C: V_C(1/4 + 1/4) − V_B(1/4) = 2. Three lines, so a 3 by 3 matrix. Enter it in your calculator."
  ],
  "done": "All three right. V_B − 13 − 0.25V_C = 0 and 0.5V_C − 0.25V_B = 2 give V_B = 16 V and V_C = 12 V."
 },
 {
  "id": "yt",
  "problem": [
   "Name the type, then find V_A, V_B and the current I_V through the 6 V source, from node A to node B."
  ],
  "fields": [
   {
    "k": "v1",
    "name": "V_A",
    "ans": 10,
    "unit": "V",
    "tol": 0.02
   },
   {
    "k": "v2",
    "name": "V_B",
    "ans": 16,
    "unit": "V",
    "tol": 0.02
   },
   {
    "k": "iv",
    "name": "I_V",
    "ans": 4,
    "unit": "A",
    "tol": 0.02
   }
  ],
  "wrong": [
   {
    "k": "v1",
    "val": 14,
    "msg": "That has the source the wrong way round. Its + end is at node B, so V_B is the higher one."
   },
   {
    "k": "v2",
    "val": 8,
    "msg": "That has the source the wrong way round. Its + end is at node B, so V_B is 6 V above V_A."
   },
   {
    "k": "v1",
    "val": 12,
    "msg": "That puts both nodes at the same voltage. The supernode shares one equation, not one voltage."
   },
   {
    "k": "v1",
    "val": 18,
    "msg": "That sends all 9 A through the 2 Ω. Part of it goes through the source to node B."
   },
   {
    "k": "iv",
    "val": -4,
    "msg": "Right size, wrong direction: the current asked for runs from node A to node B."
   },
   {
    "k": "iv",
    "val": 5,
    "msg": "That is the current in the 2 Ω. The rest of the 9 A goes through the source."
   }
  ],
  "hints": [
   "A voltage source between two nodes, neither of them ground: Type 3. The source gives V_B − V_A = 6.",
   "The supernode around nodes A and B: currents in minus currents out equal 0, so 9 − V_A/2 − V_B/4 = 0.",
   "For the source’s own current, look at node A alone: 9 A in, V_A/2 down through the 2 Ω, and the rest through the source."
  ],
  "done": "All three right. V_B = V_A + 6 in 9 − V_A/2 − V_B/4 = 0 gives V_A = 10 V and V_B = 16 V. The 2 Ω takes 5 A, so the source carries 9 − 5 = 4 A."
 },
 {
  "id": "yt3",
  "problem": [
   "The dependent source is controlled by a current, I_0, the current in the 4 Ω from node A to node B. Write I_0 in node voltages first. Then find V_B, V_C and I_0."
  ],
  "fields": [
   {
    "k": "vb",
    "name": "V_B",
    "ans": 20,
    "unit": "V",
    "tol": 0.05
   },
   {
    "k": "vc",
    "name": "V_C",
    "ans": 16,
    "unit": "V",
    "tol": 0.05
   },
   {
    "k": "i0",
    "name": "I_0",
    "ans": 3.5,
    "unit": "A",
    "tol": 0.02
   }
  ],
  "wrong": [
   {
    "k": "i0",
    "val": -3.5,
    "msg": "Right size, wrong direction. I_0 flows from node A to node B, so it is (V_A − V_B)/4."
   }
  ],
  "hints": [
   "V_A = 34, and I_0 = (V_A − V_B)/4.",
   "Node B: V_B(1/4 + 1/8 + 1/4) − V_A(1/4) − V_C(1/4) = 0.",
   "Node C: V_C(1/4 + 1/2) − V_B(1/4) = 2I_0. Put in I_0, then move every node voltage to the left."
  ],
  "done": "All three right. 0.625V_B − 0.25V_C = 8.5 and 0.25V_B + 0.75V_C = 17 give V_B = 20 V and V_C = 16 V, so I_0 = (34 − 20)/4 = 3.5 A."
 }
];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout to dp decimals (the page's f2): 0 below SHOW_ZERO in size, true minus; cut to PRE_SIG figures first. */
function fx(x, dp) {
  const y = Math.abs(x) < SHOW_ZERO ? 0 : +x.toPrecision(PRE_SIG);
  return num(y, dp);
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
/** Solve the real linear system A x = b (A as rows) with the core's solver; returns x. */
function solveReal(A, b) {
  return solveLinear(A.map(function (r) { return r.map(function (a) { return cx(a); }); }), b.map(function (a) { return cx(a); }))
    .map(function (z) { return z.re; });
}
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── LIGHTS AND WAY BACK ─────────────────────────────────────────────────────────────────────────
let lastSection = 'slide-1', armed = false;   /* the slide the student was last on: where "Back to the lecture" goes */
/** Remember section id as the last one played (from the first press on; drawing the page does not count). */
function seen(id) { return function () { if (armed) { lastSection = id; $('backnav').setAttribute('href', '#' + id); } }; }
/** Player p's extra step: light the equation terms the current sentence is about (data-lit lists stages). */
function lights(p) {
  const box = document.querySelector('[data-p="' + p + '"]'), id = box.closest('section').id, mark = seen(id);
  const terms = Array.prototype.slice.call(box.querySelectorAll('.tm[data-lit]')).map(function (e) { return [e, e.dataset.lit.split(',').map(Number)]; });
  return function (s) { terms.forEach(function (t) { t[0].classList.toggle('lit', t[1].indexOf(s) >= 0); }); mark(); };
}
/** Every "Back to the lecture" button, and the Lecture tab: the slide last played, at the stage it was left on. */
function wayBack() {
  armed = true;
  const go = function (e) { e.preventDefault(); $(lastSection).scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto' }); };
  document.querySelectorAll('.bk').forEach(function (b) { b.onclick = go; });
  $('backnav').onclick = go;
}
// ── END LIGHTS AND WAY BACK ─────────────────────────────────────────────────────────────────────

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
/** The players of slide 1 (the idea), slide 2 (four types), slides 3 to 6 (one circuit of each type) and slide 7 (the
    power check). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].forEach(function (p, i) { staged(p, i + 1, lights(p)); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Slide 3's circuit written by inspection as G v = i (℧, V, A):
     [ 1/R₁ + 1/R₂    −1/R₂       ] [v₁]   [ I₁ ]
     [ −1/R₂          1/R₂ + 1/R₃ ] [v₂] = [ −I₂]
   solved by Cramer's rule (the page's method); then i₁ = v₁/R₁ down, i₂ = (v₁ − v₂)/R₂ from node 1 to node 2,
   i₃ = v₂/R₃ down. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab at I₁ (A), I₂ (A), R₂ (Ω): G, the node voltages and the three resistor currents. */
function labSolve(o) {
  const R = LAB_R, G11 = 1 / R.R1 + 1 / o.R2, G22 = 1 / o.R2 + 1 / R.R3, G12 = -1 / o.R2, det = G11 * G22 - G12 * G12;
  const v1 = (G22 * o.I1 - G12 * -o.I2) / det, v2 = (G11 * -o.I2 - G12 * o.I1) / det;
  return { G11: G11, G12: G12, G22: G22, v1: v1, v2: v2, i1: v1 / R.R1, i2: (v1 - v2) / o.R2, i3: v2 / R.R3 };
}
/** The currents of solution s that come out negative (below the shown zero), by name. */
function labNegatives(s) {
  return [['i_1', s.i1], ['i_2', s.i2], ['i_3', s.i3]].filter(function (q) { return q[1] <= -SHOW_ZERO; }).map(function (q) { return q[0]; });
}
/** The live lines under the figure (the page's, one equation to a line), each text with _xx subscripts. */
function labLines(o, s) {
  const par = function (x, d) { const t = fx(x, d); return '(' + t + ')'; };
  return ['Node A: V_A(1/2 + 1/' + o.R2 + ') − V_B(1/' + o.R2 + ') = ' + o.I1,
    'check: ' + par(s.v1, DP_V) + '(' + fx(s.G11, DP_G) + ') − ' + par(s.v2, DP_V) + '(' + fx(-s.G12, DP_G) + ') = ' + fx(o.I1, DP_V),
    'Node B: V_B(1/' + o.R2 + ' + 1/8) − V_A(1/' + o.R2 + ') = ' + (o.I2 ? '−' + o.I2 : '0'),
    'check: ' + par(s.v2, DP_V) + '(' + fx(s.G22, DP_G) + ') − ' + par(s.v1, DP_V) + '(' + fx(-s.G12, DP_G) + ') = ' + fx(-o.I2, DP_V)];
}
/** The live matrix G v = i as a table of text cells (the page's layout: brackets as cell borders). */
function labMatrix(o, s) {
  /** A table cell of text t. */
  const td = function (t, cls, span) { return H('td', { 'class': cls || null, rowspan: span || null }, [t]); };
  const head = H('tr', {}, [H('th', {}, ['']), H('th', { colspan: 2 }, ['matrix (℧)']), H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['V (V)']),
    H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['in (A)']), H('th', {}, [''])]);
  const r1 = H('tr', {}, [td('', 'br', 2), td(fx(s.G11, DP_G)), td(fx(s.G12, DP_G)), td('', 'bl', 2), td('', 'br', 2), td(fx(s.v1, DP_V), 'vv'),
    td('', 'bl', 2), td('=', null, 2), td('', 'br', 2), td(fx(o.I1, DP_V), 'ii'), td('', 'bl', 2)]);
  const r2 = H('tr', {}, [td(fx(s.G12, DP_G)), td(fx(s.G22, DP_G)), td(fx(s.v2, DP_V), 'vv'), td(fx(-o.I2, DP_V), 'ii')]);
  return H('table', { 'class': 'mx', 'aria-label': 'the matrix equation with the values shown' }, [head, r1, r2]);
}
/** Draw the lab: slider readouts, the figure's values, the currents, the warning, the live lines and the matrix. */
function labDraw() {
  const o = LAB, s = labSolve(o), neg = labNegatives(s);
  putText('vI1', o.I1 + ' A'); $('I1').setAttribute('aria-valuetext', o.I1 + (o.I1 === 1 ? ' ampere' : ' amperes'));
  putText('vI2', o.I2 + ' A'); $('I2').setAttribute('aria-valuetext', o.I2 + (o.I2 === 1 ? ' ampere' : ' amperes'));
  putText('vR2', o.R2 + ' Ω'); $('R2').setAttribute('aria-valuetext', o.R2 + (o.R2 === 1 ? ' ohm' : ' ohms'));
  putText('lI1', o.I1 + ' A'); putText('lI2', o.I2 + ' A'); putText('lR2', o.R2 + ' Ω');
  svgText($('lv1'), 'V_A = ' + fx(s.v1, DP_V) + ' V'); svgText($('lv2'), 'V_B = ' + fx(s.v2, DP_V) + ' V');
  svgText($('li1'), 'i_1 = ' + fx(s.i1, DP_V) + ' A'); svgText($('li2'), 'i_2 = ' + fx(s.i2, DP_V) + ' A'); svgText($('li3'), 'i_3 = ' + fx(s.i3, DP_V) + ' A');
  svgText($('lwarn'), neg.length ? neg.join(' and ') + ' negative: ' + (neg.length > 1 ? 'each flows against its arrow' : 'it flows against its arrow') : '');
  putText('lwarn2', '');
  const lines = labLines(o, s).map(function (t) { return H('div', {}, symKids(t)); });
  if (neg.length) lines.push(H('div', { 'class': 'warn' }, ['A negative current flows against its arrow.']));
  setKids($('liveeq'), lines);
  setKids($('livemat'), [labMatrix(o, s)]);
  $('flab').setAttribute('aria-label', 'Node-voltage lab: the slide 3 circuit with live node voltages and currents. ' + lines.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  ['I1', 'I2', 'R2'].forEach(function (k) {
    const sl = $(k);
    sl.value = LAB[k];
    /** A slider moved: store its value and redraw. */
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  /** Whether x shown to dp decimals is y (EXACT: equal up to binary rounding). */
  const at = function (x, y, dp) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, -dp) + FLOAT_SLACK; };
  /** The same for every pair of two lists. */
  const all = function (xs, ys, dp) { return xs.length === ys.length && xs.every(function (x, k) { return at(x, ys[k], dp); }); };
  /** Stop the page: what disagrees. */
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const P = SHOWN.pre;
  if (!at((P.v1 - P.v2) / P.R, P.i, EXACT)) fail('predict');
  /* Slide 3 (Type 1): G v = i by inspection; the currents by Ohm's law. */
  const A = SHOWN.s3, GA = [[1 / A.R1 + 1 / A.R2, -1 / A.R2], [-1 / A.R2, 1 / A.R2 + 1 / A.R3]], vA = solveReal(GA, [A.I1, -A.I2]);
  if (!all(GA[0].concat(GA[1]), A.G[0].concat(A.G[1]), EXACT) || !all(vA, A.v, EXACT) || !all([vA[0] / A.R1, (vA[0] - vA[1]) / A.R2, vA[1] / A.R3], A.i, EXACT)
    || !at(A.I1, A.i[0] + A.i[1], EXACT)) fail('slide 3');
  /* Slide 4 (Type 2): v₁ = V fixed; KCL at nodes 2 and 3. */
  const B = SHOWN.s4, vB = solveReal([[1, 0, 0], [-1 / B.R12, 1 / B.R12 + 1 / B.R2 + 1 / B.R23, -1 / B.R23], [0, -1 / B.R23, 1 / B.R23 + 1 / B.R3]], [B.V, 0, B.I3]);
  if (!all(vB, B.v, EXACT) || !all([(vB[0] - vB[1]) / B.R12, vB[1] / B.R2, (vB[1] - vB[2]) / B.R23, vB[2] / B.R3], B.i, EXACT)) fail('slide 4');
  /* Slide 5 (Type 3): the source equation, KCL for the supernode, KCL at node 3. */
  const C = SHOWN.s5, GC = [[-1, 1, 0], [1 / C.R1, 1 / C.R2 + 1 / C.R23, -1 / C.R23], [0, -1 / C.R23, 1 / C.R23 + 1 / C.R3]], vC = solveReal(GC, [C.V, C.I1, 0]);
  if (!all(vC, C.v, EXACT) || !all(GC[0].concat(GC[1], GC[2]), C.G[0].concat(C.G[1], C.G[2]), EXACT) || !all([C.V, C.I1, 0], C.rhs, EXACT)
    || !all([vC[0] / C.R1, vC[1] / C.R2, (vC[1] - vC[2]) / C.R23, vC[2] / C.R3], C.i, EXACT) || !at(C.I1 - vC[0] / C.R1, C.iV, EXACT)) fail('slide 5');
  /* Slide 6 (Type 4): KCL at nodes 1 and 2 with v_x = v₁ − v₂ substituted (the dependent source enters G). */
  const D = SHOWN.s6, GD = [[1 / D.R1 + 1 / D.R12, -1 / D.R12], [-1 / D.R12 - D.g, 1 / D.R12 + D.g + 1 / D.R2]], vD = solveReal(GD, [D.I1, 0]);
  if (!all(vD, D.v, EXACT) || !all(GD[0].concat(GD[1]), D.G[0].concat(D.G[1]), EXACT) || !at(vD[0] - vD[1], D.vx, EXACT) || !at(D.g * (vD[0] - vD[1]), D.idep, EXACT)) fail('slide 6');
  /* Slide 7: v₃ = V₃; v₁ − v₂ = μv₂ (v₀ = v₂); supernode KCL. Powers: i²R absorbed; sources deliver. */
  const E = SHOWN.s7, vE = solveReal([[1, -(1 + E.mu), 0], [1 / E.R1 + 1 / E.R13, 1 / E.R2 + 1 / E.R23, -1 / E.R13 - 1 / E.R23], [0, 0, 1]], [0, E.I1, E.V3]);
  const a7 = (1 + E.mu) * (1 / E.R1 + 1 / E.R13) + 1 / E.R2 + 1 / E.R23, b7 = E.I1 + E.V3 / E.R13 + E.V3 / E.R23;
  const pr = [vE[0] * vE[0] / E.R1, vE[1] * vE[1] / E.R2, Math.pow(vE[0] - vE[2], 2) / E.R13, Math.pow(vE[1] - vE[2], 2) / E.R23];
  const iV3 = (vE[2] - vE[0]) / E.R13 + (vE[2] - vE[1]) / E.R23, iDep = -(vE[1] / E.R2 + (vE[1] - vE[2]) / E.R23);   /* A: out of the 13 V source's + terminal; out of the dependent source's + terminal (node 1), by KCL at node 2 */
  const ps = [E.I1 * vE[0], E.V3 * iV3, E.mu * vE[1] * iDep], tot = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  if (!at(a7, E.a, EXACT) || !at(b7, E.b, EXACT) || !all(vE, E.v, 2) || !all(pr, E.Pr, 2) || !all(ps, E.Ps, 2) || !at(tot(pr), E.P, 2) || !at(tot(ps), E.P, 2)
    || !at(tot(pr), tot(ps), EXACT)) fail('slide 7');
  const X = SHOWN.exit;
  if (!at(X.q1.R.reduce(function (g, r) { return g + 1 / r; }, 0), X.q1.ans, EXACT) || !at(-X.q2.V, X.q2.ans, EXACT) || !at(X.q3.v2 + X.q3.V, X.q3.ans, EXACT)
    || !at(X.q4.nodes - 1, X.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([X.q1, X.q2, X.q3, X.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const Q = SHOWN.exp;
  /** The lab solved for I1 (A), I2 (A) and R2 (Ω). */
  const L = function (I1, I2, R2) { return labSolve({ I1: I1, I2: I2, R2: R2 }); };
  const d0 = LAB_DEF, e1 = L(d0.I1, d0.I2, d0.R2), e2 = L(d0.I1, 0, d0.R2), e3 = L(d0.I1, d0.I2, Q.e3.R2), e4 = L(Q.e4.I1, Q.e4.I2, Q.e4.R2);
  if (!all([e1.v1, e1.v2], Q.e1.v, EXACT) || !all([e1.i1, e1.i2], Q.e1.i, EXACT)) fail('experiment 1');
  if (!all([e2.v1, e2.v2], Q.e2.v, 2)) fail('experiment 2');
  if (!all([e3.G11, e3.G22, e3.G12], Q.e3.G, EXACT) || !all([e3.v1, e3.v2], Q.e3.v, 2)) fail('experiment 3');
  if (!all([e4.v1, e4.v2], Q.e4.v, EXACT)) fail('experiment 4');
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
