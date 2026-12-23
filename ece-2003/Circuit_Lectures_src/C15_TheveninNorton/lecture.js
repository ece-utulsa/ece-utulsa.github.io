/* C15 THÉVENIN AND NORTON v1.0.0 (C15_TheveninNorton/lecture.js)
   The page "Thévenin and Norton Equivalent Circuits: slide mockups" (105,237 bytes, SHA-256 a7cbd5ca…4009e28, version
   1798035304-627d): the opening, six teaching slides (slide 2 the three circuit types and their processes, slides 3 to 5
   one worked circuit of each type, slide 6 a changing load), the summary with a checked exit ticket, the Thévenin lab and
   four experiments with a worksheet. The first release of C15 (v1.0.0). The page markup is C15_TheveninNorton/body.html;
   this script runs each player and its staged parts, solves the lab and keeps the worksheet. Built on shell v05 (its
   players) and core v2 (its number format num and DOM helpers), as C14 Source Transformation v1.0.2. The page has no
   charge dots, so the shell's Freeze dots button is left out.
   Model: ideal, linear, lumped elements, DC steady state. The lab: slide 3's circuit, a DC voltage source V_s of 0 to 72 V
   through R₁ = 6 Ω to node x, R₂ = 3 Ω from x to the bottom wire, a DC current source I_s of 0 to 6 A into x, and
   R₃ = 6 Ω from x to terminal a, with a load R_L of 1 to 40 Ω across a–b; beside it, its Thévenin equivalent with the
   same load. Voltages in V, currents in A, resistances in Ω, the gain of a voltage-controlled current source in ℧ (mhos),
   powers in W.
   Sign conventions: the terminal current i leaves terminal a; v is measured from a to b, + at a; node voltages (v_x) are
   measured from the node to the bottom wire. KCL at x sums the currents leaving x. The terminal line, by superposition,
   is v = V_oc − R_Th i. Power in a resistor is i²R, taken by it. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the page's sliders as the lab opens, and the fixed resistors of slide 3's circuit. */
const LAB_DEF = { V: 36, I: 2, RL: 8 };   /* V, A, Ω */
const LAB_R = { R1: 6, R2: 3, R3: 6 };    /* Ω: source to x, x to the bottom wire, x to terminal a */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Slide 6's power bars stand on y = base at pxW px per W. */
const SHOWN = {
  pre: { Voc: 16, Isc: 2, RL: 8, RTh: 8, i: 1 },
  t1: { V: 36, R1: 6, R2: 3, I: 2, R3: 6, I1: 6, Isum: 8, par: 2, vx: 16, Voc: 16, Isc: 2, RTh: 8 },
  t2: { V: 24, R1: 6, R2: 4, k: 0.5, R3: 2, vx: 12, Voc: 12, vxs: 6, Isc: 3, RTh: 4, wrong: 4.4 },
  t3: { R1: 2, R2: 4, g: 0.25, itest: 1, vx: 1, vab: 3, RTh: 3, wrong: 6 },
  s6: { VTh: 16, RTh: 8, base: 246, pxW: 7, rows: [[2, 1.60, 3.20, 5.12, 35.8], [4, 1.33, 5.33, 7.11, 49.8], [8, 1.00, 8.00, 8.00, 56.0], [12, 0.80, 9.60, 7.68, 53.8], [24, 0.50, 12.00, 6.00, 42.0]], peak: { RL: 8, P: 8 } },
  exit: { q1: 5, q2: 0.5, q3: 3, q4: 4.4 },
  exp: { e1: { i: 1, v: 8 }, e2: { RL: 8, P: 8 }, e3: { V: 72, VTh: 28, RTh: 8 }, e4: { V: 24, I: 1, RL: 4, VTh: 10, i: 0.83 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C15-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C15_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons); a name given as [text, subscript, after]
   prints the subscript as such (the page wrote V_oc). */
const CHIPS = {
  op: ['Helmholtz', 'Thévenin', 'Mayer, Norton', 'This lecture'],
  s1: ['Source, load', 'The line', 'Thévenin', 'Norton', 'Three numbers'],
  s2: ['Type 1', 'Type 2', 'Type 3', 'The process'],
  s3: ['Type 1', ['Step 1: V', 'oc'], ['Step 2: I', 'sc'], ['Step 3: R', 'Th'], 'Equivalents'],
  s4: ['Type 2', ['Step 1: V', 'oc'], ['Step 2: I', 'sc'], ['Step 3: R', 'Th'], 'Equivalents'],
  s5: ['Type 3', 'Step 1: test', ['Step 2: v', 'ab'], ['Step 3: R', 'Th'], 'Equivalent'],
  s6: ['One division', '2, 4, 8 Ω', '12, 24 Ω', 'Power peak', 'Inside']
};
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
/** The label of chip name nm: its text, or text with a subscript. */
function chipKids(nm) { return Array.isArray(nm) ? [nm[0], H('sub', {}, [nm[1]])] : [nm]; }
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip. */
function staged(p, k) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) {
    const said = Array.isArray(nm) ? nm.join('') : nm;
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + said }, [(i + 1) + ' '].concat(chipKids(nm)));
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
/** The players of slide 1 (the theorem), slide 2 (the three types), slides 3 to 5 (one of each type) and slide 6. */
function slides() {
  staged('s1', 1);
  staged('s2', 2);
  staged('s3', 3);
  staged('s4', 4);
  staged('s5', 5);
  staged('s6', 6);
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
/* Original circuit, KCL at x (currents leaving x): (v_x − V_s)/R₁ + v_x/R₂ − I_s + v_x/(R₃ + R_L) = 0, so
   v_x = (V_s/R₁ + I_s)/(1/R₁ + 1/R₂ + 1/(R₃ + R_L)) (V) and the load takes i = v_x/(R₃ + R_L) (A). Equivalent:
   V_Th = (V_s/R₁ + I_s)(R₁ ∥ R₂) (V, slide 3's step 1), R_Th = R₁ ∥ R₂ + R₃ (Ω, step 3), i = V_Th/(R_Th + R_L) (A).
   At the load v = i R_L (V) and P = i² R_L (W), taken by the load. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab both ways: the original circuit's v_x and load i, v, P, and the equivalent's V_Th, R_Th and load i, v, P. */
function labSolve(o) {
  const R = LAB_R, vx = (o.V / R.R1 + o.I) / (1 / R.R1 + 1 / R.R2 + 1 / (R.R3 + o.RL)), i1 = vx / (R.R3 + o.RL);
  const rp = par(R.R1, R.R2), VT = (o.V / R.R1 + o.I) * rp, RT = rp + R.R3, i2 = loadI(VT, RT, o.RL);
  return { vx: vx, i1: i1, v1: i1 * o.RL, P1: i1 * i1 * o.RL, VT: VT, RT: RT, i2: i2, v2: i2 * o.RL, P2: i2 * i2 * o.RL };
}
/** The live line (the page's three equations, one to a line): V_Th, R_Th and i_L with the slider values. */
function labLine(o, s) {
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
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Thévenin and Norton Equivalent Circuits ' + LECTURE_VERSION + ' · Experiments', '',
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
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const P = SHOWN.pre;
  if (!at(P.Voc / P.Isc, P.RTh, 9) || !at(loadI(P.Voc, P.RTh, P.RL), P.i, 9)) fail('predict');
  /* Type 1: KCL at x, open (a–b open, no current in R₃) and shorted (R₃ to the bottom wire). */
  const A = SHOWN.t1, gA = 1 / A.R1 + 1 / A.R2, inA = A.V / A.R1 + A.I;
  const vxo = inA / gA, vxs = inA / (gA + 1 / A.R3), isc = vxs / A.R3;
  if (!at(A.V / A.R1, A.I1, 9) || !at(A.I1 + A.I, A.Isum, 9) || !at(par(A.R1, A.R2), A.par, 9) || !at(A.Isum * A.par, A.vx, 9)
    || !at(vxo, A.Voc, 9) || !at(isc, A.Isc, 9) || !at(A.vx / (A.par + A.R3), A.Isc, 9) || !at(par(A.R1, A.R2) + A.R3, A.RTh, 9)
    || !at(A.Voc / A.Isc, A.RTh, 9)) fail('slide 3');
  /* Type 2: i_x = (V − v_x)/R₁ from the source to x; KCL at x: i_x + k i_x = v_x/R₂ (+ v_x/R₃ when shorted). */
  const B = SHOWN.t2, kk = 1 + B.k;
  const vx2 = kk * B.V / B.R1 / (kk / B.R1 + 1 / B.R2), vx2s = kk * B.V / B.R1 / (kk / B.R1 + 1 / B.R2 + 1 / B.R3);
  if (!at(vx2, B.vx, 9) || !at(vx2, B.Voc, 9) || !at(vx2s, B.vxs, 9) || !at(vx2s / B.R3, B.Isc, 9) || !at(B.Voc / B.Isc, B.RTh, 9)
    || !at(par(B.R1, B.R2) + B.R3, B.wrong, 9)) fail('slide 4');
  /* Type 3: test current into a through R₁ to x; KCL at x: i = v_x/R₂ + g v_ab; KVL: v_ab = R₁ i + v_x. */
  const C = SHOWN.t3, vx3 = C.itest * (1 - C.g * C.R1) / (1 / C.R2 + C.g), vab = C.R1 * C.itest + vx3;
  if (!at(vx3, C.vx, 9) || !at(vab, C.vab, 9) || !at(vab / C.itest, C.RTh, 9) || !at(C.R1 + C.R2, C.wrong, 9)) fail('slide 5');
  const F = SHOWN.s6;
  F.rows.forEach(function (r) {
    const i = loadI(F.VTh, F.RTh, r[0]), v = i * r[0], p = v * i;
    if (!at(i, r[1], 2) || !at(v, r[2], 2) || !at(p, r[3], 2) || !at(p * F.pxW, r[4], 1)) fail('slide 6 row ' + r[0] + ' Ω');
  });
  const peak = F.VTh * F.VTh / (4 * F.RTh);
  if (!at(F.RTh, F.peak.RL, 9) || !at(peak, F.peak.P, 9) || F.rows.some(function (r) { return r[3] > peak + 1e-9; })) fail('slide 6 peak');
  const E = SHOWN.exit;
  if (!at(10 / 2, E.q1, 9) || !at(loadI(F.VTh, F.RTh, 24), E.q2, 9) || !at(12 / 4, E.q3, 9) || !at(B.wrong, E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (V, I, RL) { return labSolve({ V: V, I: I, RL: RL }); };
  const e1 = L(36, 2, 8), e3 = L(X.e3.V, 2, 8), e4 = L(X.e4.V, X.e4.I, X.e4.RL);
  if (!at(e1.i1, X.e1.i, 9) || !at(e1.i2, X.e1.i, 9) || !at(e1.v1, X.e1.v, 9) || !at(e1.v2, X.e1.v, 9)) fail('experiment 1');
  if (!at(L(36, 2, X.e2.RL).P2, X.e2.P, 9) || !at(e1.RT, X.e2.RL, 9)) fail('experiment 2');
  if (!at(e3.VT, X.e3.VTh, 9) || !at(e3.RT, X.e3.RTh, 9)) fail('experiment 3');
  if (!at(e4.VT, X.e4.VTh, 9) || !at(e4.i2, X.e4.i, 2) || !at(e4.i1, X.e4.i, 2)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
