/* C17 NODE-VOLTAGE ANALYSIS v1.0.1 (C17_NodeVoltage/lecture.js)
   The page "C17 Node-Voltage Analysis" slide mockups (121,933 bytes, SHA-256 d3c2b843…1e6d0526, version
   1798056553-67a2): the opening, seven teaching slides (slide 1 the idea, slide 2 the four circuit types and their
   processes, slides 3 to 6 one circuit of each type: current sources only, a voltage source to the reference, a
   supernode, a dependent source; slide 7 a circuit of every type checked by power), the summary with a checked exit
   ticket, the node-voltage lab and four experiments with a worksheet. The first release of C17 (v1.0.0). The page markup
   is C17_NodeVoltage/body.html; this script runs each player and its staged parts, solves the lab and keeps the
   worksheet. Built on shell v05 (its players) and core v2 (its linear solver, number format and DOM helpers), as C16
   Thévenin and Norton: Harder Cases. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: ideal, linear, lumped elements, DC steady state. The lab: slide 3's circuit, a current source I₁ (0 to 20 A)
   into node 1, R₁ = 2 Ω from node 1 to the reference, R₂ (1 to 20 Ω) from node 1 to node 2, R₃ = 8 Ω from node 2 to
   the reference and a current source I₂ (0 to 4 A) drawing current out of node 2. Voltages in V, currents in A,
   resistances in Ω, conductances in ℧ (mhos).
   Sign conventions: node voltages v₁, v₂, v₃ are measured from the node to the reference (0 V); KCL is written as the
   current entering a node equal to the current leaving it; each drawn current arrow is that current's positive
   direction, and a negative value flows against its arrow. The right side of G v = i holds the source current into
   each node (a source drawing current out enters with a minus sign). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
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
  exit: { q1: 1, q2: -12, q3: 8, q4: 3 },
  exp: { e1: { v: [16, 8], i: [8, 2] }, e2: { v: [17.14, 11.43] }, e3: { G: [0.625, 0.25, -0.125], v: [16.89, 4.44] }, e4: { v: [12, 8] } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C17-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C17_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const RICH_SUB_RE = /_([A-Za-z0-9]+)/;    /* in a chip name or a lab line, _xx marks a subscript (the page's rich()) */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Kirchhoff', 'Maxwell', '1975', 'This lecture'],
  s1: ['Nodes', 'Reference', 'Node voltages', 'Ohm\'s law', 'KCL, n − 1'],
  s2: ['Type 1', 'Type 2', 'Type 3', 'Type 4', 'Name it first'],
  s3: ['Type 1', 'Step 1: KCL', 'Step 2: Ohm\'s law', 'Step 3: solve', 'G v = i'],
  s4: ['Type 2', 'Step 1: known node', 'Step 2: KCL at 2', 'KCL at 3', 'Step 3: solve'],
  s5: ['Type 3', 'Step 1: supernode', 'Step 2: KCL', 'Source equation', 'Step 3: solve'],
  s6: ['Type 4', 'Step 1: KCL at 1', 'KCL at 2', 'Step 2: control', 'Step 3: solve'],
  s7: ['The circuit', 'Equations', 'Solve', 'Absorbed', 'Balance']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout to dp decimals (the page's f2): 0 below SHOW_ZERO in size, true minus; cut to PRE_SIG figures first. */
function fx(x, dp) {
  const y = Math.abs(x) < SHOW_ZERO ? 0 : +x.toPrecision(PRE_SIG);
  return num(y, dp);
}
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill element el with text t in which _xx marks a subscript (DOM nodes only). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  t.split(RICH_SUB_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) { kids.push(document.createTextNode(p)); return; }
    if (!svg) { kids.push(H('sub', {}, [p])); return; }
    const a = document.createElementNS(SVG_NS, 'tspan'), b = document.createElementNS(SVG_NS, 'tspan');
    a.setAttribute('dy', '5'); a.setAttribute('font-size', '12'); a.textContent = p;
    b.setAttribute('dy', '-5'); b.textContent = '\u200b';
    kids.push(a, b);
  });
  setKids(el, kids);
}
/** Solve the real linear system A x = b (A as rows) with the core's solver; returns x. */
function solveReal(A, b) {
  return solveLinear(A.map(function (r) { return r.map(function (a) { return cx(a); }); }), b.map(function (a) { return cx(a); }))
    .map(function (z) { return z.re; });
}
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Go to stage k (from 0) of the player in box and play it, through the player's own buttons. */
function playStage(box, n, k) {
  const back = box.querySelector('.ctl .b'), nx = box.querySelector('.ctl .n');
  for (let j = 0; j < n; j++) back.click();
  for (let j = 0; j < k; j++) nx.click();
  box.querySelector('.ctl .pl').click();
}
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip. */
function staged(p, k) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) {
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm.replace(/_/g, '') });
    rich(b, (i + 1) + ' ' + nm);
    return b;
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (the idea), slide 2 (four types), slides 3 to 6 (one circuit of each type) and slide 7 (the
    power check). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= EXIT_TOL * Math.abs(a) ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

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
  return ['KCL at node 1: ' + fx(o.I1, DP_V) + ' = ' + fx(s.i1, DP_V) + ' + ' + fx(s.i2, DP_V) + ' A',
    'KCL at node 2: ' + fx(s.i2, DP_V) + ' = ' + fx(s.i3, DP_V) + ' + ' + fx(o.I2, DP_V) + ' A',
    'G_11 = 1/2 + 1/' + o.R2 + ' = ' + fx(s.G11, DP_G) + ' ℧',
    'G_22 = 1/' + o.R2 + ' + 1/8 = ' + fx(s.G22, DP_G) + ' ℧'];
}
/** The live matrix G v = i as a table of text cells (the page's layout: brackets as cell borders). */
function labMatrix(o, s) {
  const td = function (t, cls, span) { return H('td', { 'class': cls || null, rowspan: span || null }, [t]); };
  const head = H('tr', {}, [H('th', {}, ['']), H('th', { colspan: 2 }, ['G (℧)']), H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['v (V)']),
    H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['']), H('th', {}, ['i (A)']), H('th', {}, [''])]);
  const r1 = H('tr', {}, [td('', 'br', 2), td(fx(s.G11, DP_G)), td(fx(s.G12, DP_G)), td('', 'bl', 2), td('', 'br', 2), td(fx(s.v1, DP_V), 'vv'),
    td('', 'bl', 2), td('=', null, 2), td('', 'br', 2), td(fx(o.I1, DP_V), 'ii'), td('', 'bl', 2)]);
  const r2 = H('tr', {}, [td(fx(s.G12, DP_G)), td(fx(s.G22, DP_G)), td(fx(s.v2, DP_V), 'vv'), td(fx(-o.I2, DP_V), 'ii')]);
  return H('table', { 'class': 'mx', 'aria-label': 'G v = i with the values shown' }, [head, r1, r2]);
}
/** Draw the lab: slider readouts, the figure's values, the currents, the warning, the live lines and the matrix. */
function labDraw() {
  const o = LAB, s = labSolve(o), neg = labNegatives(s);
  putText('vI1', o.I1 + ' A'); $('I1').setAttribute('aria-valuetext', o.I1 + (o.I1 === 1 ? ' ampere' : ' amperes'));
  putText('vI2', o.I2 + ' A'); $('I2').setAttribute('aria-valuetext', o.I2 + (o.I2 === 1 ? ' ampere' : ' amperes'));
  putText('vR2', o.R2 + ' Ω'); $('R2').setAttribute('aria-valuetext', o.R2 + (o.R2 === 1 ? ' ohm' : ' ohms'));
  putText('lI1', o.I1 + ' A'); putText('lI2', o.I2 + ' A'); putText('lR2', o.R2 + ' Ω');
  rich($('lv1'), 'v_1 = ' + fx(s.v1, DP_V) + ' V'); rich($('lv2'), 'v_2 = ' + fx(s.v2, DP_V) + ' V');
  rich($('li1'), 'i_1 = ' + fx(s.i1, DP_V) + ' A'); rich($('li2'), 'i_2 = ' + fx(s.i2, DP_V) + ' A'); rich($('li3'), 'i_3 = ' + fx(s.i3, DP_V) + ' A');
  rich($('lwarn'), neg.length ? neg.join(' and ') + ' negative:' : '');
  putText('lwarn2', neg.length ? (neg.length > 1 ? 'each flows against its arrow' : 'it flows against its arrow') : '');
  const lines = labLines(o, s).map(function (t) { const d = H('div'); rich(d, t); return d; });
  if (neg.length) lines.push(H('div', { 'class': 'warn' }, ['A negative current flows against its arrow; KCL still holds.']));
  setKids($('liveeq'), lines);
  setKids($('livemat'), [labMatrix(o, s)]);
  $('flab').setAttribute('aria-label', 'Node-voltage lab: the slide 3 circuit with live node voltages and currents. ' + lines.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  ['I1', 'I2', 'R2'].forEach(function (k) {
    const sl = $(k);
    sl.value = LAB[k];
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and the four experiment answers, kept in this browser under WS_KEY and exported as a text file to
   hand in. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
/** The worksheet boxes by field. */
function wsBoxes() { const o = {}; document.querySelectorAll('#experiments [data-k]').forEach(function (e) { o[e.dataset.k] = e; }); return o; }
/** Check stored worksheet text s: returns {data} or {why}. */
function wsParse(s) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const bad = Object.keys(d).filter(function (k) { return WS_FIELDS.indexOf(k) < 0 || typeof d[k] !== 'string' || d[k].length > WS_MAX; });
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, 3).join(', ') + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/** Load saved answers, save on every change, and wire Export. */
function worksheet() {
  const B = wsBoxes(), note = $('wsnote');
  let saved = null;
  try { saved = localStorage.getItem(WS_KEY); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved);
    if (r.data) WS_FIELDS.forEach(function (k) { if (r.data[k] !== undefined && B[k]) B[k].value = r.data[k]; });
    else note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  /** Store every box. */
  function save() {
    const d = {};
    WS_FIELDS.forEach(function (k) { if (B[k]) d[k] = B[k].value; });
    try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; }
  }
  WS_FIELDS.forEach(function (k) { if (B[k]) B[k].addEventListener('input', save); });
  $('wsexp').onclick = function () {
    const heads = Array.prototype.slice.call(document.querySelectorAll('#experiments .xp > b')).map(function (b) { return b.textContent; });
    const lines = ['ECE 2003 · Node-Voltage Analysis ' + $('badge').textContent + ' · Experiments', '',
      'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
    ['e1', 'e2', 'e3', 'e4'].forEach(function (k, n) { lines.push(heads[n] || 'Experiment ' + (n + 1)); lines.push(B[k].value, ''); });
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })), a = H('a', { href: url, download: WS_FILE });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, URL_HOLD_MS);
    note.textContent = 'Exported to ' + WS_FILE + '.';
  };
}
// ── END WORKSHEET ────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const all = function (xs, ys, dp) { return xs.length === ys.length && xs.every(function (x, k) { return at(x, ys[k], dp); }); };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const P = SHOWN.pre;
  if (!at((P.v1 - P.v2) / P.R, P.i, 9)) fail('predict');
  /* Slide 3 (Type 1): G v = i by inspection; the currents by Ohm's law. */
  const A = SHOWN.s3, GA = [[1 / A.R1 + 1 / A.R2, -1 / A.R2], [-1 / A.R2, 1 / A.R2 + 1 / A.R3]], vA = solveReal(GA, [A.I1, -A.I2]);
  if (!all(GA[0].concat(GA[1]), A.G[0].concat(A.G[1]), 9) || !all(vA, A.v, 9) || !all([vA[0] / A.R1, (vA[0] - vA[1]) / A.R2, vA[1] / A.R3], A.i, 9)
    || !at(A.I1, A.i[0] + A.i[1], 9)) fail('slide 3');
  /* Slide 4 (Type 2): v₁ = V fixed; KCL at nodes 2 and 3. */
  const B = SHOWN.s4, vB = solveReal([[1, 0, 0], [-1 / B.R12, 1 / B.R12 + 1 / B.R2 + 1 / B.R23, -1 / B.R23], [0, -1 / B.R23, 1 / B.R23 + 1 / B.R3]], [B.V, 0, B.I3]);
  if (!all(vB, B.v, 9) || !all([(vB[0] - vB[1]) / B.R12, vB[1] / B.R2, (vB[1] - vB[2]) / B.R23, vB[2] / B.R3], B.i, 9)) fail('slide 4');
  /* Slide 5 (Type 3): the source equation, KCL for the supernode, KCL at node 3. */
  const C = SHOWN.s5, GC = [[-1, 1, 0], [1 / C.R1, 1 / C.R2 + 1 / C.R23, -1 / C.R23], [0, -1 / C.R23, 1 / C.R23 + 1 / C.R3]], vC = solveReal(GC, [C.V, C.I1, 0]);
  if (!all(vC, C.v, 9) || !all(GC[0].concat(GC[1], GC[2]), C.G[0].concat(C.G[1], C.G[2]), 9) || !all([C.V, C.I1, 0], C.rhs, 9)
    || !all([vC[0] / C.R1, vC[1] / C.R2, (vC[1] - vC[2]) / C.R23, vC[2] / C.R3], C.i, 9) || !at(C.I1 - vC[0] / C.R1, C.iV, 9)) fail('slide 5');
  /* Slide 6 (Type 4): KCL at nodes 1 and 2 with v_x = v₁ − v₂ substituted (the dependent source enters G). */
  const D = SHOWN.s6, GD = [[1 / D.R1 + 1 / D.R12, -1 / D.R12], [-1 / D.R12 - D.g, 1 / D.R12 + D.g + 1 / D.R2]], vD = solveReal(GD, [D.I1, 0]);
  if (!all(vD, D.v, 9) || !all(GD[0].concat(GD[1]), D.G[0].concat(D.G[1]), 9) || !at(vD[0] - vD[1], D.vx, 9) || !at(D.g * (vD[0] - vD[1]), D.idep, 9)) fail('slide 6');
  /* Slide 7: v₃ = V₃; v₁ − v₂ = μv₂ (v₀ = v₂); supernode KCL. Powers: i²R absorbed; sources deliver. */
  const E = SHOWN.s7, vE = solveReal([[1, -(1 + E.mu), 0], [1 / E.R1 + 1 / E.R13, 1 / E.R2 + 1 / E.R23, -1 / E.R13 - 1 / E.R23], [0, 0, 1]], [0, E.I1, E.V3]);
  const a7 = (1 + E.mu) * (1 / E.R1 + 1 / E.R13) + 1 / E.R2 + 1 / E.R23, b7 = E.I1 + E.V3 / E.R13 + E.V3 / E.R23;
  const pr = [vE[0] * vE[0] / E.R1, vE[1] * vE[1] / E.R2, Math.pow(vE[0] - vE[2], 2) / E.R13, Math.pow(vE[1] - vE[2], 2) / E.R23];
  const iV3 = (vE[2] - vE[0]) / E.R13 + (vE[2] - vE[1]) / E.R23, iDep = -(vE[1] / E.R2 + (vE[1] - vE[2]) / E.R23);   /* A: out of the 13 V source's + terminal; out of the dependent source's + terminal (node 1), by KCL at node 2 */
  const ps = [E.I1 * vE[0], E.V3 * iV3, E.mu * vE[1] * iDep], tot = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  if (!at(a7, E.a, 9) || !at(b7, E.b, 9) || !all(vE, E.v, 2) || !all(pr, E.Pr, 2) || !all(ps, E.Ps, 2) || !at(tot(pr), E.P, 2) || !at(tot(ps), E.P, 2)
    || !at(tot(pr), tot(ps), 9)) fail('slide 7');
  const X = SHOWN.exit;
  if (!at(1 / 2 + 1 / 4 + 1 / 4, X.q1, 9) || !at(-12, X.q2, 9) || !at(3 + 5, X.q3, 9) || !at(5 - 1 - 1, X.q4, 9)) fail('exit ticket');
  const Q = SHOWN.exp, L = function (I1, I2, R2) { return labSolve({ I1: I1, I2: I2, R2: R2 }); };
  const e1 = L(10, 1, 4), e2 = L(10, 0, 4), e3 = L(10, 1, 8), e4 = L(7, 0, 4);
  if (!all([e1.v1, e1.v2], Q.e1.v, 9) || !all([e1.i1, e1.i2], Q.e1.i, 9)) fail('experiment 1');
  if (!all([e2.v1, e2.v2], Q.e2.v, 2)) fail('experiment 2');
  if (!all([e3.G11, e3.G22, e3.G12], Q.e3.G, 9) || !all([e3.v1, e3.v2], Q.e3.v, 2)) fail('experiment 3');
  if (!all([e4.v1, e4.v2], Q.e4.v, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
