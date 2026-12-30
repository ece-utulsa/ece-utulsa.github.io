/* C18 MESH-CURRENT ANALYSIS v2.0.0 (C18_MeshCurrent/lecture.js)
   v2.0.0 (30 Dec 2026): this script exactly as on the page Doug played ("mesh current including the voice is good to
   go", version 1798642748-66ba, its "v2.0.0 mockup"), built with its own layout (build.py build_page): clockwise mesh
   currents I_1, I_2, I_3 (ruling 30 Dec 2026, 14:27); one line for each mesh written straight from the circuit; five
   steps, the last solved with the calculator; four types (voltage sources only, a current source in one mesh, a supermesh,
   a dependent source); the equation bar over each circuit with the term spoken lit in yellow; Back to the lecture from
   the lower sections. The history below names the older i_1, i_2, i_3 of v1.x; the page and this script now use I_1, I_2,
   I_3 for the mesh currents.
   Its history:
   The approved page "Mesh-Current Analysis: slide mockups" (version 1798053428-afa6): the opening, eight teaching slides
   (slides 4 to 6 the worked cases), the summary with a checked exit ticket, the supermesh lab and four experiments with a
   worksheet. v1.0.1: mesh currents named i_1, i_2, i_3 and element
   currents I_0, I_1, … (Doug, 23 Dec 2026). The page markup is C18_MeshCurrent/body.html; this script runs each player and its
   staged parts, moves the charge dots, solves the lab and checks experiment 4. Built on shell v07 (its players, exit
   ticket, worksheet and Freeze motion button) and core v2 (its number format num and DOM helpers), as C14 Source
   Transformation v1.1.0. Its own parts: the dots (their speed follows √current, which the shell's do not) and Export
   (the shell's writes no table boxes). v1.1.0 (Weeks 5-7 fix pass, 30 Dec 2026): the darker figure orange (decision D5).
   Model: ideal, linear, lumped elements, DC steady state, planar circuits. Voltages in V, currents in A, resistances in
   Ω, powers in W.
   Sign conventions: every mesh current clockwise; passive sign convention; in a clockwise KVL sum a drop counts + and a
   rise counts −. The lab's circuit is slide 6's: mesh 1 (4, 10 and 2 Ω), mesh 2 (V_s and 10 Ω), mesh 3 (2 Ω and R), the
   dependent source k I_0 between meshes 2 and 3, pushing up, with I_0 = i_1. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the sliders as the lab opens, and the resistors that stay (Ω). */
const LAB_DEF = { V: 35, k: 3, R: 8 };    /* V, no unit, Ω */
const R4 = 4, R10 = 10, R2 = 2;           /* Ω: in the outside of mesh 1, shared 1–2, shared 1–3 */
const DP_A = 3, DP_W = 2, DP_V = 2;       /* decimals shown: currents, powers, voltages */
const I_ZERO = 0.0005, V_ZERO = 0.005;    /* A, V: smaller magnitudes show as 0 */
/* Charge dots: one run per path.fp of the markup, whose data-i is the current (A). */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_V0 = 14, DOT_V1 = 18;           /* px/s: speed = DOT_V0 + DOT_V1 √i, so a small current still moves */
const DOT_PH = 13;                        /* px: start offset between successive runs */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. A holds each set of
   mesh equations as printed, b its right side, i the mesh currents i_1, i_2, i_3 (A), i2 and el element currents I_n (A). */
const SHOWN = {
  s2: { A: [[8, -6], [-6, 10]], b: [32, -2], i: [7, 4], i2: 3, wrong: [4, -0.2, 33.2] },
  s4: { A: [[6, -1, -5], [-1, 16, -9], [-5, -9, 21]], b: [5, 0, -3], i: [0.989, 0.150, 0.157], el: [0.839, 0.832, 0.007], loop: 2 },
  s5: { i: [5, -2], i2: 7, v2: 28, vx: 38 },
  s6: { A: [[16, -10, -2], [-3, -1, 1], [-12, 10, 10]], b: [0, 0, 35], i: [1.010, 0.841, 3.870], el: [-0.168, 2.861] },
  s7: { V: 29.45, D: 111.11, r4: 4.08, r10: 0.28, r2: 16.37, r8: 119.83, tot: 140.55, vm: 36.68 },
  exit: { q1: { i: [3, 5], ans: -2 }, q2: { I: 4, ans: -4 }, q3: { V: 10, ans: 2 }, q4: { meshes: 4, sources: 1, ans: 3 } },
  exp: { e2: 3.182, e3k: 2, e4: { V: 50, k: 1, R: 2, i: [6, 7, 13] } }
};
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const YT_TOL = 0.02;                      /* relative tolerance of experiment 4's answers (2 %, as the exit ticket) */
/* Chip names: one per stage of each player. */
const CHIPS = {"op": ["Kirchhoff", "Maxwell, 1873", "Maxwell, 1881", "This lecture"], "s1": ["Meshes", "Mesh currents", "Outside", "Shared", "KCL"], "s2": ["Two meshes", "Currents", "One line", "Own", "Neighbor", "Source", "Why", "Mesh 2"], "s3": ["Five steps", "Type 1", "Type 2", "Type 3", "Type 4", "Name it"], "s4": ["Circuit", "Mesh 1: own", "Neighbor", "Its source", "Mesh 2", "Rewrite", "Matrix", "Solve", "Shared current"], "s5": ["Circuit", "Mesh 1", "Its sources", "Mesh 2", "Mesh 3", "Rewrite", "Matrix", "Solve"], "s6": ["Circuit", "Mesh 2", "Mesh 1", "Rewrite", "Matrix", "Solve", "Shared current", "Source voltage"], "s7": ["Circuit", "Mesh 1", "Source", "Supermesh", "Its line", "Rewrite", "Matrix", "Solve"], "s8": ["Circuit", "Mesh 1", "Source", "Supermesh", "Control", "Rewrite", "Matrix", "Solve", "Delivered", "Absorbed"], "s9": ["Crossed", "Redrawn", "Non-planar", "Which method"]};
const YOUR_TURN = [
 {
  "id": "yt1",
  "problem": [
   "Write the two mesh-current equations straight from the circuit, then solve. Sum is the number that multiplies I_1 in mesh 1’s line, with its resistances added."
  ],
  "fields": [
   {
    "k": "r",
    "name": "Sum",
    "ans": 12,
    "unit": "Ω",
    "tol": 0.01
   },
   {
    "k": "i1",
    "name": "I_1",
    "ans": 3,
    "unit": "A",
    "tol": 0.02
   },
   {
    "k": "i2",
    "name": "I_2",
    "ans": 2,
    "unit": "A",
    "tol": 0.02
   }
  ],
  "wrong": [
   {
    "k": "r",
    "val": 4,
    "msg": "Count the shared 8 Ω as well. It is in mesh 1 too."
   },
   {
    "k": "i1",
    "val": 4.142857,
    "msg": "That has the 4 V source with the wrong sign. Going clockwise in mesh 2 you meet its + end first."
   }
  ],
  "hints": [
   "Type 1: voltage sources only, so one line for each mesh.",
   "Mesh 1: I_1(4 + 8) − I_2(8) − 20 = 0.",
   "Mesh 2: I_2(8 + 2) − I_1(8) + 4 = 0. Rewrite both, then enter the 2 by 2 matrix in your calculator."
  ],
  "done": "All three right. 12I_1 − 8I_2 = 20 and −8I_1 + 10I_2 = −4 give I_1 = 3 A and I_2 = 2 A."
 },
 {
  "id": "yt2",
  "problem": [
   "Name the type, then find I_1, I_2 and V_x, the voltage across the current source, with + at the top."
  ],
  "fields": [
   {
    "k": "i1",
    "name": "I_1",
    "ans": 1,
    "unit": "A",
    "tol": 0.02
   },
   {
    "k": "i2",
    "name": "I_2",
    "ans": 4,
    "unit": "A",
    "tol": 0.02
   },
   {
    "k": "vx",
    "name": "V_x",
    "ans": 28,
    "unit": "V",
    "tol": 0.1
   }
  ],
  "wrong": [
   {
    "k": "i1",
    "val": 5.666667,
    "msg": "That has the source the wrong way round. Its arrow points up, along I_2 and against I_1."
   },
   {
    "k": "i2",
    "val": 2.666667,
    "msg": "That has the source the wrong way round. Its arrow points up, along I_2 and against I_1."
   }
  ],
  "hints": [
   "A current source between two meshes: Type 3. The arrow goes along I_2, so I_2 − I_1 = 3.",
   "The line around the supermesh: I_1(2) + I_2(4 + 3) − 30 = 0.",
   "For V_x, write mesh 1’s own line with the currents known: I_1(2) + V_x − 30 = 0."
  ],
  "done": "All three right. I_2 − I_1 = 3 and 2I_1 + 7I_2 = 30 give I_1 = 1 A and I_2 = 4 A, so V_x = 30 − 2 = 28 V."
 },
 {
  "id": "yt3",
  "problem": [
   "The dependent source is a voltage source of 2I_x, and I_x is the current down through the 4 Ω. Write I_x in mesh currents first. Then find I_1, I_2 and I_x."
  ],
  "fields": [
   {
    "k": "i1",
    "name": "I_1",
    "ans": 5,
    "unit": "A",
    "tol": 0.02
   },
   {
    "k": "i2",
    "name": "I_2",
    "ans": 2,
    "unit": "A",
    "tol": 0.02
   },
   {
    "k": "ix",
    "name": "I_x",
    "ans": 3,
    "unit": "A",
    "tol": 0.02
   }
  ],
  "wrong": [
   {
    "k": "i1",
    "val": 6.6,
    "msg": "That has I_x the wrong way round. Its arrow points down, the way I_1 goes, so I_1 comes first."
   },
   {
    "k": "ix",
    "val": -3,
    "msg": "Right size, wrong direction. The arrow points down, the way I_1 goes."
   }
  ],
  "hints": [
   "Where: I_x = I_1 − I_2. The dependent voltage source goes in mesh 2’s line like any other voltage source.",
   "Mesh 1: I_1(2 + 4) − I_2(4) − 22 = 0.",
   "Mesh 2: I_2(4 + 3) − I_1(4) + 2I_x = 0. Put in I_x and collect: −2I_1 + 5I_2 = 0."
  ],
  "done": "All three right. 6I_1 − 4I_2 = 22 and −2I_1 + 5I_2 = 0 give I_1 = 5 A and I_2 = 2 A, so I_x = 3 A."
 }
];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; magnitudes under zero show as 0. */
function fz(x, dp, zero) { return num(Math.abs(x) < zero ? 0 : x, dp); }
/** A current (A) as the page prints it. */
function fA(x) { return fz(x, DP_A, I_ZERO); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** HTML symbol i with subscript n. */
function iSub(n) { return ['I', H('sub', {}, [n])]; }
/** SVG label parts: symbol s (i a mesh current, I an element current) with subscript n, then the text after. */
function iSvg(s, n, after) { return [s, svgSub(n), svgUp('\u200b' + after)]; }
/** Solve A x = b for a small real system (Gaussian elimination with row pivoting). */
function solveReal(A, b) {
  const n = b.length, M1 = A.map(function (r, k) { return r.concat([b[k]]); });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M1[r][c]) > Math.abs(M1[p][c])) p = r;
    const t = M1[c]; M1[c] = M1[p]; M1[p] = t;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M1[r][c] / M1[c][c];
      for (let q = c; q <= n; q++) M1[r][q] -= f * M1[c][q];
    }
  }
  return M1.map(function (r, k) { return r[n] / r[k]; });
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
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player, the predict question and slide 2's "Show me the mistake". */
function slides() {
  Object.keys(CHIPS).forEach(function (p, k) { staged(p, k, p === 'op' ? seen('opening') : lights(p)); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  reveals($('wrongbtn'), 'wrong', true);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The page's dots: evenly spaced on each path, faster in a larger current. The shell moves everything in tickers while
   motion is on (not under reduced motion, not after Freeze motion). */
/** Put dots on path p and add them to the shell's tickers; k numbers the run. */
function dotRun(p, k) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), v = DOT_V0 + DOT_V1 * Math.sqrt(+p.dataset.i);
  const g = p.closest('.st'), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.appendChild(S('circle', { r: DOT_R, 'class': 'f-cur cdot' })));
  const run = {};
  /** Put the dots where they are at time t (s). */
  run.place = function (t) {
    if (t > 0 && g.classList.contains('off')) return;     /* hidden dots are not moved */
    const off = k * DOT_PH + v * t;
    dots.forEach(function (c, j) { const q = p.getPointAtLength((off + j * len / n) % len); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  };
  run.place(0);
  tickers.push(run);
}
/** Dots on every path the markup marks. */
function chargeDots() { document.querySelectorAll('path.fp').forEach(dotRun); }
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────────
/** Experiment 4: Check, Hint and Show solution. */
function yourTurnCheck() {
  const boxes = ['y1', 'y2', 'y3'].map($);
  /** An edited answer: the old message no longer applies. */
  boxes.forEach(function (e) { e.addEventListener('input', function () { setKids($('yres'), []); }); });
  /** Check: refuse a box without a number, else name the currents to look at again. */
  $('ychk').onclick = function () {
    const vals = boxes.map(function (e) { return readNumber(e.value); });
    if (vals.some(function (v) { return v === null; })) { setKids($('yres'), ['Enter a number in all three boxes first.']); return; }
    const bad = boxes.map(function (e, k) { return withinTol(vals[k], +e.dataset.y, YT_TOL * Math.abs(+e.dataset.y)) ? '' : String(k + 1); }).filter(Boolean);
    let msg = ['✓ All three right.'];
    if (bad.length === boxes.length) msg = ['Not yet. Start from the source equation.'];
    else if (bad.length) msg = ['Check '].concat(iSub(bad[0]), bad.length > 1 ? [' and '].concat(iSub(bad[1])) : [], [' again.']);
    setKids($('yres'), msg);
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Slide 6's circuit with V_s (V), the multiplier k and the right-hand resistor R (Ω) free. Three equations: KVL in mesh
   1, the source equation i_3 − i_2 = k I_0 with I_0 = i_1, and KVL round the supermesh. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab: mesh currents a, b, c = i_1, i_2, i_3 (A), power delivered and absorbed (W) and the supermesh's three drops (V). */
function labSolve(o) {
  const x = solveReal([[R4 + R10 + R2, -R10, -R2], [-o.k, -1, 1], [-(R10 + R2), R10, R2 + o.R]], [0, 0, o.V]);
  const a = x[0], b = x[1], c = x[2];
  const drops = [R10 * (b - a), R2 * (c - a), o.R * c];
  const src = [o.V * b, (o.V - drops[0]) * o.k * a];       /* W delivered: V_s, then the dependent source (its voltage × its current) */
  const res = R4 * a * a + R10 * (b - a) * (b - a) + R2 * (c - a) * (c - a) + o.R * c * c;
  const sum = function (sg) { return src.reduce(function (s, p) { return s + Math.max(sg * p, 0); }, 0); };
  return { a: a, b: b, c: c, drops: drops, del: sum(1), abs: res + sum(-1) };
}
/** The live line, one equation to a line: KVL round the supermesh with its three drops, then the source equation. */
function labLine(o, s) {
  const S1 = iSub('1'), S2 = iSub('2'), S3 = iSub('3');
  /** One line: its name, then its parts. */
  const line = function (name, parts) { return H('span', { 'class': 'eq' }, [H('b', {}, [name + ': '])].concat(parts)); };
  const kx = function (n) { return n.map(function (x) { return typeof x === 'string' ? x : x.cloneNode ? x.cloneNode(true) : x; }); };
  return [
    line('Mesh 1', kx(S1).concat(['(4 + 10 + 2) − '], kx(S2), ['(10) − '], kx(S3), ['(2) = 0'])),
    line('Source', kx(S3).concat([' − '], kx(S2), [' = ' + (o.k === 1 ? '' : o.k)], kx(S1), [':  ' + fA(s.c) + ' − ' + (s.b < -I_ZERO ? '(' + fA(s.b) + ')' : fA(s.b)) + ' = ' + fA(o.k * s.a)])),
    line('Supermesh', kx(S2).concat(['(10) + '], kx(S3), ['(2 + ' + o.R + ') − '], kx(S1), ['(10 + 2) − ' + o.V + ' = 0']))
  ];
}
/** A row of "s_n = value A" labels, comma separated, for SVG text. */
function iList(s, pairs) {
  return pairs.reduce(function (out, q, k) { return out.concat(iSvg(s, q[0], ' = ' + fA(q[1]) + ' A' + (k < pairs.length - 1 ? ',  ' : ''))); }, []);
}
/** Draw the lab: slider readouts, the circuit's values, the currents, the powers and the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vk', String(o.k)); $('kk').setAttribute('aria-valuetext', String(o.k));
  putText('vR', o.R + ' Ω'); $('RR').setAttribute('aria-valuetext', o.R + ' ohms');
  putText('lV', o.V + ' V'); putText('lR', o.R + ' Ω');
  setKids($('lK'), [String(o.k)].concat(iSvg('I', '0', '')));
  setKids($('lv'), iList('I', [['1', s.a], ['2', s.b], ['3', s.c]]));
  putText('li', 'in the 10 Ω: ' + fA(s.b - s.a) + ' A to the right;  in the 2 Ω: ' + fA(s.c - s.a) + ' A up');
  putText('oab', fA(o.k * s.a) + ' A');
  putText('opd', num(s.del, DP_W) + ' W'); putText('opa', num(s.abs, DP_W) + ' W');
  const eqs = labLine(o, s);
  setKids($('liveeq'), eqs);
  $('flab').setAttribute('aria-label', 'Supermesh lab: the slide 8 circuit with live values. ' + eqs.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['Vs', 'V'], ['kk', 'k'], ['RR', 'R']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    /** A slider moved: store its value and redraw. */
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── EXPORT ───────────────────────────────────────────────────────────────────────────────────────
/* The shell keeps, checks and clears every worksheet box; its Export writes only the answer boxes e1 to e4, so this
   lecture's Export writes its table boxes and experiment 4's three currents as well. */
/** The text file: the heading, then each experiment's title, table boxes and answer. */
function wsText() {
  /** The text of worksheet box k. */
  const val = function (k) { return document.querySelector('#experiments [data-k="' + k + '"]').value; };
  const lines = ['ECE 2003 · ' + LECTURE_TITLE + ' ' + LECTURE_VERSION + ' · Experiments', '',
    'Name: ' + val('name'), 'Section: ' + val('section'), 'Date: ' + val('date'), ''];
  document.querySelectorAll('#experiments .xp').forEach(function (x) {
    lines.push(x.querySelector('b').textContent);
    const heads = Array.prototype.map.call(x.querySelectorAll('th'), function (h) { return h.textContent; });
    if (heads.length) lines.push(heads.join('\t'));
    x.querySelectorAll('.dt tr').forEach(function (tr) {
      const boxes = tr.querySelectorAll('input');
      if (boxes.length) lines.push([tr.cells[0].textContent].concat(Array.prototype.map.call(boxes, function (b) { return b.value; })).join('\t'));
    });
    x.querySelectorAll('label input').forEach(function (b) { lines.push(b.getAttribute('aria-label') + ': ' + b.value); });
    x.querySelectorAll('textarea').forEach(function (b) { lines.push(b.value); });
    lines.push('');
  });
  return lines.join('\n');
}
/** After the shell's worksheet(): this lecture's Export, short number boxes, and Clear also empties experiment 4's message. */
function ownWorksheet() {
  ['y1', 'y2', 'y3'].forEach(function (id) { $(id).setAttribute('maxlength', ANSWER_MAX_LEN); });
  /** Export worksheet: write every box to a text file. */
  $('wsexp').onclick = function () {
    const file = LECTURE_ID + '_worksheet.txt', url = URL.createObjectURL(new Blob([wsText()], { type: 'text/plain' })), a = H('a', { href: url, download: file });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, URL_HOLD_MS);
    $('wsnote').textContent = 'Exported to ' + file + '.';
  };
  /** Clear my answers (the shell's handler runs first): drop the message that judged them. */
  $('wsclr').addEventListener('click', function () { if (!$('y1').value) setKids($('yres'), []); });
}
// ── END EXPORT ───────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  /** Whether x shown to dp decimals is y (EXACT: equal up to binary rounding). */
  const at = function (x, y, dp) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, -dp) + FLOAT_SLACK; };
  /** Throw if any [value, shown, decimals] of list disagrees. */
  const need = function (what, list) { list.forEach(function (q) { if (!at(q[0], q[1], q[2])) throw new Error(what + ' disagrees with the model: ' + q[0] + ', shown ' + q[1]); }); };
  const a = SHOWN.s2, x2 = solveReal(a.A, a.b), w1 = 32 / (2 + 6), w2 = -2 / (6 + 4);
  need('slide 2', [[x2[0], a.i[0], EXACT], [x2[1], a.i[1], EXACT], [x2[0] - x2[1], a.i2, EXACT], [w1, a.wrong[0], EXACT], [w2, a.wrong[1], EXACT], [2 * w1 + 6 * (w1 - w2), a.wrong[2], EXACT]]);
  const c = SHOWN.s4, x4 = solveReal(c.A, c.b);
  need('slide 4', x4.map(function (v, k) { return [v, c.i[k], 3]; }).concat([[x4[0] - x4[1], c.el[0], 3], [x4[0] - x4[2], c.el[1], 3], [x4[2] - x4[1], c.el[2], 3], [6 * x4[1] + 7 * x4[2], c.loop, EXACT]]));
  const d = SHOWN.s5;
  need('slide 5', [[d.i[0] - d.i[1], d.i2, EXACT], [4 * d.i2, d.v2, EXACT], [2 * d.i[0] + 4 * d.i2, d.vx, EXACT]]);
  const e = SHOWN.s6, x6 = solveReal(e.A, e.b), L = labSolve(LAB_DEF);
  need('slide 6', x6.map(function (v, k) { return [v, e.i[k], 3]; }).concat([[x6[1] - x6[0], e.el[0], 3], [x6[2] - x6[0], e.el[1], 3], [L.a, x6[0], EXACT], [L.b, x6[1], EXACT], [L.c, x6[2], EXACT]]));
  const p = SHOWN.s7, vm = 35 - 10 * (x6[1] - x6[0]);
  need('slide 7', [[35 * x6[1], p.V, 2], [vm, p.vm, 2], [vm * 3 * x6[0], p.D, 2], [4 * x6[0] * x6[0], p.r4, 2], [10 * Math.pow(x6[1] - x6[0], 2), p.r10, 2],
    [2 * Math.pow(x6[2] - x6[0], 2), p.r2, 2], [8 * x6[2] * x6[2], p.r8, 2], [L.del, p.tot, 2], [L.abs, p.tot, 2]]);
  const E = SHOWN.exit, ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  need('exit ticket', [[E.q1.i[0] - E.q1.i[1], E.q1.ans, EXACT], [-E.q2.I, E.q2.ans, EXACT], [solveReal(a.A, [E.q3.V, a.b[1]])[0], E.q3.ans, EXACT], [E.q4.meshes - E.q4.sources, E.q4.ans, EXACT]]);
  need('exit ticket data-ans', [E.q1, E.q2, E.q3, E.q4].map(function (q, k) { return [q.ans, ans[k], EXACT]; }));
  const X = SHOWN.exp, e2 = labSolve({ V: 35, k: 0, R: 8 }), e3 = labSolve({ V: 35, k: X.e3k, R: 8 }), e4 = labSolve(X.e4);
  need('experiments', [[e2.b, X.e2, 3], [e2.c, X.e2, 3], [e3.b - e3.a, 0, EXACT], [e4.a, X.e4.i[0], EXACT], [e4.b, X.e4.i[1], EXACT], [e4.c, X.e4.i[2], EXACT]]);
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  /** Open or close the model panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); chargeDots(); exitCheck(); lab(); yourTurnCheck(); yourTurns(YOUR_TURN); worksheet(); ownWorksheet(); wayBack();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────

startLecture();
