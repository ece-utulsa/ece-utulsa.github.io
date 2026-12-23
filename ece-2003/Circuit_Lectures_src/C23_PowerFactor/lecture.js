/* C23 POWER FACTOR AND ITS CORRECTION v1.0.0 (C23_PowerFactor/lecture.js)
   The approved page "Power Factor and Its Correction: slide mockups" (version 1798056435-ed6c): the opening, nine teaching
   slides (slide 7 the sizing derivation, slide 8 the worked problem), the summary with a checked exit ticket, the
   correction lab and four experiments with a worksheet. The page markup is C23_PowerFactor/body.html; this script runs
   each player and its staged parts, swings the charge dots, solves the lab and keeps the worksheet. Built on shell v05
   (its players and its Freeze dots) and core v2 (its number format num and DOM helpers), as C18 Mesh-Current Analysis.
   Model: sinusoidal steady state at 60 Hz, rms values, an ideal capacitor, a load of constant P and Q on a held voltage.
   Sign conventions: θ = θ_V − θ_I, so a lagging load has θ > 0 and Q > 0; a capacitor has Q < 0 and supplies Q.
   Units: P in kW, Q in kvar, |S| in kVA, C in µF, V in V rms, I in A rms (slide 6 in W, VAR and VA). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const V_LINE = 240, F_LINE = 60;          /* V rms, Hz: slides 4, 8 and 9, the lab and the experiments */
const OMEGA = 2 * Math.PI * F_LINE;       /* rad/s */
const KILO = 1e3, MICRO = 1e-6;
/* Lab: the sliders as the lab opens. */
const LAB_DEF = { P: 4.8, pf: 0.8, C: 0 };   /* kW, no unit (lagging), µF */
const LAB_X = 60, LAB_Y = 250, LAB_PX = 30;  /* px: the triangles' corner; px per kW, kvar and kVA */
const LAB_GAP = 24, LAB_QC_MIN = 14;      /* px: the capacitor's arrow right of the triangles; no arrow when shorter than this */
const UNITY_Q = 0.01;                     /* |Q| under this fraction of |S| reads "unity" */
const DP_PF = 3, DP_P = 1, DP_Q = 2;      /* decimals shown: pf; P; Q, |S| and currents */
/* Charge dots: one run per path.fp of the markup: data-i the rms current (A), data-th its lag behind the voltage (°). The
   current alternates, so each dot swings about its own point; the swing's size follows the current, its timing the lag. */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_PX_A = 1, DOT_W = 1.5;          /* px of swing per ampere; rad/s of the slowed-down swing */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  s1: { pf: 0.8, th: 36.9 },
  s4: { P: 4.8, R: 0.4, pfB: 0.8, I: [20, 25], loss: [160, 250], S: [4.8, 6], more: 56 },
  s5: { P: [6, 9], pf1: 0.6, S1: 10, Q: 8, S: 17, pf: 0.88, th1: 53.13 },
  s6: { P: 80, Q: 60, S: 100, QC: 45, Q2: 15, S2: 81.4, pf2: 0.98, less: 19 },
  s8: { pf2: 0.96, S: [6, 5], Q: [3.6, 1.4], dQ: 2.2, XC: 26.2, C: 101, I: [25, 20.8], IC: 9.2, loss: 31, wrong: { Q: 2.6, S: 5.46, pf: 0.88 } },
  s9: { C1: 166, C2: 250, I2: 21.4, pfC2: 0.93, light: { P: 1, I0: 5.2, I: 7.3, Q: 0.75, QC: 2.19, Q2: -1.44, pf: 0.57 } },
  exit: { q1: 0.6, q2: 20, q3: 5, q4: 3 },
  exp: { e1: [0.960, 20.84], e2: [21.40, 0.934], e3: [7.32, 5.21, 0.570], e4: { P: 3, pf: 0.6, dQ: 4, XC: 14.4, C: 184.2, I: 12.5, I0: 20.8 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C23-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C23_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Fleming', 'Steinmetz', 'The condenser', 'This lecture'],
  s1: ['In phase', 'Lagging', 'Average', 'Volt-amperes', 'The ratio'],
  s2: ['Reference', 'Lagging', 'Leading', 'Same number', 'Say both'],
  s3: ['Unity', 'Zero', 'Between', 'Triangle'],
  s4: ['Two loads', 'Current', 'Losses', 'Capacity', 'The bill'],
  s5: ['The loads', 'Motor', 'Heaters', 'Add', 'Mistake'],
  s6: ['Before', 'The trouble', 'Capacitor', 'After', 'What changes'],
  s7: ['Its power', 'Delta Q', 'Reactance', 'Capacitance', 'Process'],
  s8: ['The motor', 'Q before', 'Q after', 'Capacitor', 'Current'],
  s9: ['To 0.96', 'To unity', 'Past it', 'Light load']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; a value that rounds to 0 shows as 0. */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Reactive power (same unit as P) of a lagging load of real power P at power factor pf. */
function qOf(P, pf) { return P * Math.tan(Math.acos(pf)); }
/** Reactive power (kvar) a capacitor of C (µF) supplies at the line voltage: ωC V². */
function qCap(C) { return OMEGA * C * MICRO * V_LINE * V_LINE / KILO; }
/** Capacitance (µF) that supplies dQ (kvar) at the line voltage: ΔQ / (ω V²). */
function capFor(dQ) { return dQ * KILO / (OMEGA * V_LINE * V_LINE) / MICRO; }
/** The load of P (kW) at pf lagging with C (µF) across it: Q, |S| and I of the load alone, then of the source, and its pf. */
function solveLoad(o) {
  const Q = qOf(o.P, o.pf), QC = qCap(o.C), q = Q - QC, S1 = Math.hypot(o.P, Q), S2 = Math.hypot(o.P, q);
  return { Q: Q, QC: QC, q: q, S1: S1, S2: S2, I1: S1 * KILO / V_LINE, I2: S2 * KILO / V_LINE, pf2: o.P / S2 };
}
/** The word that goes with a power factor, from the sign of Q (kvar) against |S| (kVA). */
function pfWord(Q, S) { return Math.abs(Q) < UNITY_Q * S ? 'unity' : Q > 0 ? 'lagging' : 'leading'; }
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
  const chips = CHIPS_OF[p].map(function (nm, i) {
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]);
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player, the predict question and slide 8's "Show me the mistake". */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  reveals($('wrongbtn'), 'wrong', true);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell moves everything in tickers while motion is on (not under reduced motion, not after Freeze dots). */
/** Put dots on path p, drawn just above it, and add them to the shell's tickers. */
function dotRun(p) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), amp = DOT_PX_A * +p.dataset.i, lag = +p.dataset.th * Math.PI / 180;
  const g = p.closest('.st'), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.insertBefore(S('circle', { r: DOT_R, 'class': 'f-pur cdot' }), p.nextSibling));
  const run = {};
  /** Put the dots where they are at time t (s). */
  run.place = function (t) {
    if (g.classList.contains('off') && t > 0) return;
    const off = amp * Math.sin(DOT_W * t - lag);
    dots.forEach(function (c, j) { const q = p.getPointAtLength((((j + 0.5) * len / n + off) % len + len) % len); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  };
  run.place(0);
  tickers.push(run);
}
/** Dots on every path the markup marks. */
function chargeDots() { document.querySelectorAll('path.fp').forEach(dotRun); }
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────────
/** Judge the text v against the right number a: 'ok', 'no' or 'nan' (not a number). */
function judge(v, a) {
  const s = v.trim().replace(MINUS, '-');
  if (!NUM_RE.test(s)) return 'nan';
  return Math.abs(parseFloat(s) - a) <= EXIT_TOL * Math.abs(a) + 1e-9 ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket: a wrong answer names the slide to look at again. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el.value, +el.dataset.ans);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
/** Experiment 4: Check, Hint and Show solution. */
function yourTurnCheck() {
  $('ychk').onclick = function () {
    const bad = [['y1', 'ΔQ'], ['y2', 'C'], ['y3', 'the current']].filter(function (q) { const e = $(q[0]); return judge(e.value, +e.dataset.y) !== 'ok'; }).map(function (q) { return q[1]; });
    putText('yres', !bad.length ? '✓ All three right.' : bad.length === 3 ? 'Not yet. Find |S| first, then Q.' : 'Check ' + bad.join(' and ') + ' again.');
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* A load of P (kW) at pf lagging on 240 V rms, 60 Hz, with C (µF) in parallel: two power triangles on one real power, the
   load's own and the one the source sees, to one scale. */
const LAB = Object.assign({}, LAB_DEF);
/** Line id from (x1, y1) to (x2, y2), px. */
function seg(id, x1, y1, x2, y2) { setA($(id), { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) }); }
/** Set several attributes of e. */
function setA(e, o) { Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); }
/** One block of readouts (k: "b" the load alone, "a" with the capacitor): pf and its word, Q, |S| and I. */
function labBlock(k, pf, Q, S1, I) {
  putText(k + '1', 'pf ' + num(pf, DP_PF) + ' ' + pfWord(Q, S1));
  putText(k + '2', 'Q = ' + fz(Q, DP_Q) + ' kvar');
  putText(k + '3', '|S| = ' + num(S1, DP_Q) + ' kVA');
  putText(k + '4', 'I = ' + num(I, DP_Q) + ' A');
}
/** Draw the lab: slider readouts, the triangles, both blocks of readouts, the saving and the live lines. */
function labDraw() {
  const o = LAB, r = solveLoad(o), X = LAB_X + o.P * LAB_PX, y1 = LAB_Y - r.Q * LAB_PX, y2 = LAB_Y - r.q * LAB_PX;
  putText('vP', num(o.P, DP_P) + ' kW'); $('sP').setAttribute('aria-valuetext', num(o.P, DP_P) + ' kilowatts');
  putText('vF', num(o.pf, 2)); $('sF').setAttribute('aria-valuetext', num(o.pf, 2) + (o.pf < 1 ? ' lagging' : ', unity'));
  putText('vC', o.C + ' µF'); $('sC').setAttribute('aria-valuetext', o.C + ' microfarads');
  seg('gP', LAB_X, LAB_Y, X, LAB_Y); seg('gQ1', X, LAB_Y, X, y1); seg('gS1', LAB_X, LAB_Y, X, y1); seg('gS2', LAB_X, LAB_Y, X, y2);
  seg('gC', X + LAB_GAP, y1, X + LAB_GAP, y2);
  $('gC').setAttribute('visibility', r.QC * LAB_PX < LAB_QC_MIN ? 'hidden' : 'visible');
  putText('tP', 'P = ' + num(o.P, DP_P) + ' kW');
  labBlock('b', o.pf, r.Q, r.S1, r.I1); labBlock('a', r.pf2, r.q, r.S2, r.I2);
  putText('osv', fz(r.I1 - r.I2, DP_Q) + ' A'); putText('ols', num(100 * Math.pow(r.I2 / r.I1, 2), 0) + ' %');
  const eqs = ['Q from the capacitor = ω C V² = ' + num(r.QC, DP_Q) + ' kvar', 'Q from the source = ' + num(r.Q, DP_Q) + ' − ' + num(r.QC, DP_Q) + ' = ' + fz(r.q, DP_Q) + ' kvar'];
  setKids($('liveeq'), eqs.map(function (t) { return H('span', { 'class': 'eq' }, [t]); }));
  $('flab').setAttribute('aria-label', 'Correction lab: power triangles before and after the capacitor. ' + eqs.join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['sP', 'P'], ['sF', 'pf'], ['sC', 'C']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and every experiment box (data-k), kept in this browser under WS_KEY and exported as a text file to
   hand in. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
/** The worksheet boxes by field. */
function wsBoxes() { const o = {}; document.querySelectorAll('#experiments [data-k]').forEach(function (e) { o[e.dataset.k] = e; }); return o; }
/** Check stored worksheet text s against the boxes B: returns {data} or {why}. */
function wsParse(s, B) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const bad = Object.keys(d).filter(function (k) { return !Object.prototype.hasOwnProperty.call(B, k) || typeof d[k] !== 'string' || d[k].length > WS_MAX; });
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, 3).join(', ').slice(0, 60) + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/** The text file: the heading, then each experiment's title, table boxes and answer. */
function wsText(B) {
  const lines = ['ECE 2003 · Power Factor and Its Correction ' + LECTURE_VERSION + ' · Experiments', '',
    'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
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
/** Load saved answers, save on every change, and wire Export. */
function worksheet() {
  const B = wsBoxes(), keys = Object.keys(B), note = $('wsnote');
  let saved = null;
  try { saved = localStorage.getItem(WS_KEY); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved, B);
    if (r.data) keys.forEach(function (k) { if (r.data[k] !== undefined) B[k].value = r.data[k]; });
    else note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  /** Store every box. */
  function save() {
    const d = {};
    keys.forEach(function (k) { d[k] = B[k].value; });
    try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; }
  }
  keys.forEach(function (k) { B[k].addEventListener('input', save); });
  $('wsexp').onclick = function () {
    const url = URL.createObjectURL(new Blob([wsText(B)], { type: 'text/plain' })), a = H('a', { href: url, download: WS_FILE });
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
  const need = function (what, list) { list.forEach(function (q) { if (!at(q[0], q[1], q[2])) throw new Error(what + ' disagrees with the model: ' + q[0] + ', shown ' + q[1]); }); };
  const deg = 180 / Math.PI, a = SHOWN.s4, IA = a.P * KILO / V_LINE, IB = IA / a.pfB;
  need('slide 1', [[Math.acos(SHOWN.s1.pf) * deg, SHOWN.s1.th, 1]]);
  need('slide 4', [[IA, a.I[0], 9], [IB, a.I[1], 9], [IA * IA * a.R, a.loss[0], 9], [IB * IB * a.R, a.loss[1], 9], [a.P / a.pfB, a.S[1], 9], [100 * (IB * IB / (IA * IA) - 1), a.more, 0]]);
  const b = SHOWN.s5, Pt = b.P[0] + b.P[1];
  need('slide 5', [[b.P[0] / b.pf1, b.S1, 9], [qOf(b.P[0], b.pf1), b.Q, 9], [Math.hypot(Pt, b.Q), b.S, 9], [Pt / b.S, b.pf, 2], [Math.acos(b.pf1) * deg, b.th1, 2]]);
  const c = SHOWN.s6, S2 = Math.hypot(c.P, c.Q - c.QC);
  need('slide 6', [[Math.hypot(c.P, c.Q), c.S, 9], [c.Q - c.QC, c.Q2, 9], [S2, c.S2, 1], [c.P / S2, c.pf2, 2], [100 * (1 - S2 / c.S), c.less, 0]]);
  const e = SHOWN.s8, dQ = qOf(a.P, a.pfB) - qOf(a.P, e.pf2), C1 = capFor(dQ), r = solveLoad({ P: a.P, pf: a.pfB, C: C1 }), wQ = e.Q[0] - (e.S[0] - e.S[1]);
  need('slide 8', [[qOf(a.P, a.pfB), e.Q[0], 9], [qOf(a.P, e.pf2), e.Q[1], 9], [dQ, e.dQ, 9], [V_LINE * V_LINE / (dQ * KILO), e.XC, 1], [C1, e.C, 0], [r.S1, e.S[0], 9], [r.S2, e.S[1], 9],
    [r.I1, e.I[0], 9], [r.I2, e.I[1], 1], [dQ * KILO / V_LINE, e.IC, 1], [100 * (1 - Math.pow(r.I2 / r.I1, 2)), e.loss, 0], [wQ, e.wrong.Q, 9], [Math.hypot(a.P, wQ), e.wrong.S, 2], [a.P / Math.hypot(a.P, wQ), e.wrong.pf, 2]]);
  const f = SHOWN.s9, L = f.light, m = solveLoad({ P: a.P, pf: a.pfB, C: f.C2 }), n = solveLoad({ P: L.P, pf: a.pfB, C: e.C });
  need('slide 9', [[capFor(e.Q[0]), f.C1, 0], [m.I2, f.I2, 1], [m.pf2, f.pfC2, 2], [n.I1, L.I0, 1], [n.I2, L.I, 1], [n.Q, L.Q, 2], [n.QC, L.QC, 2], [n.q, L.Q2, 2], [n.pf2, L.pf, 2]]);
  const x = SHOWN.exit;
  need('exit ticket', [[3 / 5, x.q1, 9], [2.4 * KILO / (V_LINE * 0.5), x.q2, 9], [Math.hypot(3 + 1, 2 + 1), x.q3, 9], [qOf(4, 0.8), x.q4, 9]]);
  const X = SHOWN.exp, e1 = solveLoad({ P: a.P, pf: a.pfB, C: e.C }), y = X.e4, QY = qOf(y.P, y.pf);
  need('experiments', [[e1.pf2, X.e1[0], 3], [e1.I2, X.e1[1], 2], [m.I2, X.e2[0], 2], [m.pf2, X.e2[1], 3], [n.I2, X.e3[0], 2], [n.I1, X.e3[1], 2], [n.pf2, X.e3[2], 3],
    [QY, y.dQ, 9], [V_LINE * V_LINE / (QY * KILO), y.XC, 9], [capFor(QY), y.C, 1], [y.P * KILO / V_LINE, y.I, 9], [y.P * KILO / y.pf / V_LINE, y.I0, 1]]);
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); chargeDots(); exitCheck(); lab(); yourTurnCheck(); worksheet();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
