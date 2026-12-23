/* C14 SOURCE TRANSFORMATION v1.0.3 (C14_SourceTransformation/lecture.js)
   The page "Source Transformation: slide mockups" (83,674 bytes, SHA-256 e6e1cd5a…bf4b2d, version 1797983145-b4e9):
   the opening, five teaching slides (slide 4 the worked example), the summary with a checked exit ticket, the source
   transformation lab and four experiments with a worksheet. The first release of C14 (v1.0.0). The page markup is
   C14_SourceTransformation/body.html; this script runs each player and its staged parts, solves the lab and keeps the
   worksheet. Built on shell v05 (its players) and core v2 (its number format num and DOM helpers), as C13 Linearity and
   Superposition v1.0.1. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: ideal, linear, lumped elements; DC steady state on slides 1 to 4, sinusoidal steady state with phasors on
   slide 5. The lab: the voltage form, a DC voltage source V_s of 0 to 24 V in series with R of 1 to 20 Ω, and the current
   form, I_s = V_s/R in parallel with the same R, each feeding the same load R_L of 0.5 to 40 Ω. Voltages in V, currents
   in A, resistances in Ω, admittances in ℧ (mhos), powers in W.
   Sign conventions: the terminal current i leaves terminal a; v is measured from a to b, + at a. Voltage form, KVL:
   V_s − R i − v = 0. Current form, KCL at the top node: I_s = v/R + i, the source's arrow pointing to the + terminal.
   The two have the same terminal line v = V_s − R i when V_s = R I_s. Power in a resistor is i²R, taken by it. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the page's sliders, as the lab opens. */
const LAB_DEF = { V: 12, R: 4, RL: 4 };   /* V, Ω, Ω */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Graphs of slides 1 and 2: i = 0 at x0, v = 0 at y0, pxA px per A and pxV px per V. */
const SHOWN = {
  pre: { Vs: 12, R: 4, RL: 4, Is: 3, i: 1.5 },
  s1: { Vs: 12, R: 4, open: 12, short: 3, RL: 4, i: 1.5, v: 6, x0: 380, y0: 262, pxA: 66, pxV: 15, ends: [[380, 82], [578, 262]], load: [479, 172] },
  s2: { Is: 3, R: 4, Vs: 12, RL: 4, par: 2, v: 6, i: 1.5 },
  s3: { Vs: 12, Is: 3, R: 4, openV: 12, pOpenV: 0, pOpenI: 36, short: 3, pShortV: 36, pShortI: 0 },
  worked: { V: 18, R1: 3, R2: 6, R3: 2, I: 3, RL: 4, I1: 6, par: 2, V2: 12, Rs: 4, I2: 3, Isum: 6, iL: 3, vb: 12 },
  s5: { V: 10, Zr: 3, Zx: 4, Zmag: 5, Zang: 53.13, Imag: 2, Iang: -53.13, Ire: 1.2, Iim: -1.6, Yre: 0.12, Yim: -0.16, Ymag: 0.2, dep: [2, 5, 0.4] },
  exit: { q1: 4, q2: 18, q3: 1.5, q4: 54 },
  exp: { e1: { v: 6, i: 1.5 }, e2: { hi: { RL: 40, PV: 0.3, PI: 30 }, lo: { RL: 0.5, PV: 28, PI: 0.4 } }, e3: { from: 3, to: 2 }, e4: { V: 20, R: 5, RL: 20, Is: 4, i: 0.8, v: 16 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C14-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C14_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons); a name given as [text, subscript] prints the
   subscript as such (the page wrote i_L). */
const CHIPS = {
  op: ['Helmholtz', 'Thévenin', 'Mayer, Norton', 'This lecture'],
  s1: ['Equivalent', 'KVL', 'The line', 'Open, short', 'A load'],
  s2: ['KCL', 'The line', 'Same line', 'Transform', 'Check'],
  s3: ['Open', 'Inside', 'Shorted', 'Leave out', 'Ideal'],
  s4: ['Goal', '18 V → 6 A', '3 ∥ 6', '12 V, 4 Ω', '6 A', ['i', 'L']],
  s5: ['Phasor source', 'Transform', 'Admittance', 'Dependent']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** The share (A) of current i (A) that takes resistance Ra of two in parallel, Ra and Rb. */
function idiv(i, Ra, Rb) { return i * Rb / (Ra + Rb); }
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
    const said = Array.isArray(nm) ? nm.join(' ') : nm;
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
/** The players of slides 1 to 3, the worked example (slide 4) and slide 5. */
function slides() {
  staged('s1', 1);
  staged('s2', 2);
  staged('s3', 3);
  staged('s4', 4);
  staged('s5', 5);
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
    const lines = ['ECE 2003 · Source Transformation ' + LECTURE_VERSION + ' · Experiments', '',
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
  const L = function (V, R, RL) { return labSolve({ V: V, R: R, RL: RL }); };
  const P = SHOWN.pre, pv = L(P.Vs, P.R, P.RL);
  if (!at(P.Vs / P.R, P.Is, 9) || !at(pv.i, P.i, 9) || !at(idiv(P.Is, P.RL, P.R), P.i, 9)) fail('predict');
  const a = SHOWN.s1, px = function (i, v) { return [a.x0 + a.pxA * i, a.y0 - a.pxV * v]; }, a1 = L(a.Vs, a.R, a.RL);
  const pts = [px(0, a.open), px(a.short, 0), px(a.i, a.v)], want = [a.ends[0], a.ends[1], a.load];
  if (!at(a.Vs, a.open, 9) || !at(a.Vs / a.R, a.short, 9) || !at(a1.i, a.i, 9) || !at(a1.v, a.v, 9) || !at(a.Vs - a.R * a.i, a.v, 9)
    || pts.some(function (q, k) { return !at(q[0], want[k][0], 9) || !at(q[1], want[k][1], 9); })) fail('slide 1');
  const b = SHOWN.s2;
  if (!at(b.R * b.Is, b.Vs, 9) || !at(par(b.R, b.RL), b.par, 9) || !at(b.Is * b.par, b.v, 9) || !at(b.v / b.RL, b.i, 9) || !at(b.Is - b.v / b.R, b.i, 9)) fail('slide 2');
  const c = SHOWN.s3;
  if (!at(c.Vs / c.R, c.Is, 9) || !at(c.Is * c.R, c.openV, 9) || !at(0, c.pOpenV, 9) || !at(c.Is * c.Is * c.R, c.pOpenI, 9)
    || !at(c.Vs / c.R, c.short, 9) || !at(c.short * c.short * c.R, c.pShortV, 9) || !at(0, c.pShortI, 9)) fail('slide 3');
  const W = SHOWN.worked;
  /* Nodal check of the first circuit: node a (18 V through 3 Ω, 6 Ω down, 2 Ω to node b), node b (3 A in, R_L down). */
  const det = (1 / W.R1 + 1 / W.R2 + 1 / W.R3) * (1 / W.R3 + 1 / W.RL) - 1 / (W.R3 * W.R3);
  const va = ((W.V / W.R1) * (1 / W.R3 + 1 / W.RL) + W.I / W.R3) / det;
  const vb = ((1 / W.R1 + 1 / W.R2 + 1 / W.R3) * W.I + (W.V / W.R1) / W.R3) / det;
  const pr = par(W.R1, W.R2), V2 = W.I1 * pr, Rs = pr + W.R3, I2 = V2 / Rs;
  if (!at(W.V / W.R1, W.I1, 9) || !at(pr, W.par, 9) || !at(V2, W.V2, 9) || !at(Rs, W.Rs, 9) || !at(I2, W.I2, 9) || !at(I2 + W.I, W.Isum, 9)
    || !at(idiv(W.Isum, W.RL, W.Rs), W.iL, 9) || !at(vb / W.RL, W.iL, 9) || !at(vb, W.vb, 9) || !at((va - vb) / W.R3 + W.I, vb / W.RL, 9)) fail('worked example');
  const F = SHOWN.s5, zm = Math.hypot(F.Zr, F.Zx), za = Math.atan2(F.Zx, F.Zr) * 180 / Math.PI, im = F.V / zm;
  if (!at(zm, F.Zmag, 9) || !at(za, F.Zang, 2) || !at(im, F.Imag, 9) || !at(-za, F.Iang, 2) || !at(im * Math.cos(-za * Math.PI / 180), F.Ire, 9)
    || !at(im * Math.sin(-za * Math.PI / 180), F.Iim, 9) || !at(F.Zr / (zm * zm), F.Yre, 9) || !at(-F.Zx / (zm * zm), F.Yim, 9) || !at(1 / zm, F.Ymag, 9)
    || !at(F.dep[0] / F.dep[1], F.dep[2], 9)) fail('slide 5');
  const E = SHOWN.exit;
  if (!at(20 / 5, E.q1, 9) || !at(3 * 6, E.q2, 9) || !at(idiv(W.Isum, 12, W.Rs), E.q3, 9) || !at(3 * 3 * 6, E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, e1 = L(12, 4, 4), hi = L(12, 4, X.e2.hi.RL), lo = L(12, 4, X.e2.lo.RL), e4 = L(X.e4.V, X.e4.R, X.e4.RL);
  if (!at(e1.v, X.e1.v, 9) || !at(e1.i, X.e1.i, 9)) fail('experiment 1');
  if (!at(hi.PV, X.e2.hi.PV, 1) || !at(hi.PI, X.e2.hi.PI, 0) || !at(lo.PV, X.e2.lo.PV, 0) || !at(lo.PI, X.e2.lo.PI, 1)) fail('experiment 2');
  if (!at(12 / 4, X.e3.from, 9) || !at(12 / 6, X.e3.to, 9)) fail('experiment 3');
  if (!at(e4.I, X.e4.Is, 9) || !at(e4.i, X.e4.i, 9) || !at(e4.v, X.e4.v, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
