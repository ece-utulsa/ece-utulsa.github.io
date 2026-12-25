/* C24 MAXIMUM POWER TRANSFER IN AC CIRCUITS v1.0.0 (C24_MaxPowerAC/lecture.js)
   The approved page "Maximum Power Transfer in AC Circuits: slide mockups" (version 1798060425-fa50): the opening, nine
   teaching slides (slides 2 and 3 the two conditions, slide 8 the process, slide 9 the worked problem), the summary with a
   checked exit ticket, the find-the-peak lab and four experiments with a worksheet. The page markup is
   C24_MaxPowerAC/body.html; this script runs each player and its staged parts, swings the charge dots, solves the lab and
   keeps the worksheet. Built on shell v05 (its players and its Freeze dots) and core v2 (its number format num and DOM
   helpers), as C23 Power Factor and Its Correction.
   Model: sinusoidal steady state at one frequency, a fixed Thévenin source, an adjustable load, ideal parts.
   Sign conventions: reactance is positive for an inductor and negative for a capacitor.
   Units: Ω, V rms (slide 5 also gives the peak), A rms, W, VAR. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const V_TH = 60, R_TH = 6, X_TH = 8;      /* V rms, Ω, Ω: the source of slides 1 to 7, the lab and experiments 1 to 3 */
const MICRO = 1e-6;
/* Lab: the sliders as the lab opens. */
const LAB_DEF = { R: 20, X: 0 };          /* Ω */
const LAB_X = 60, LAB_Y = 200, LAB_PX = 8.5;   /* px: where R_L = 0, X_L = 0 sits; px per ohm */
const DP_Z = 1, DP_I = 3, DP_P = 1;       /* decimals shown: impedances and voltage; current; powers and percentages */
/* Charge dots: one run per path.fp of the markup: data-i the rms current (A), data-th its lag behind the voltage (°). The
   current alternates, so each dot swings about its own point; the swing's size follows the current, its timing the lag. */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_PX_A = 5, DOT_W = 1.5;          /* px of swing per ampere; rad/s of the slowed-down swing */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  s2: { R: 6, X: [0, 8, -8], P: [104, 54, 150], I: 5 },
  s4: { I: 5, VL: 50, P: 150, QL: -200, wrong: { I: 3, P: 54 } },
  s5: { Vm: 84.9, P: 150, pMax: 300 },
  s6: { P6: 104, R: 10, P: 112.5, part: 75 },
  s7: { R: 24, I: 2, P: 96, H: 24, eta: 80 },
  s9: { V: 100, w: 1000, R1: 8, Xs: 8, Z2: [1, 8], Vth: 70.7, ang: 45, Zth: [5, 12], C: 83.3, I: 7.07, P: 250, src: 625, R1P: 325, R2P: 50, eta: 40, wrong: { Z: 26, I: 2.72, P: 37 } },
  exit: { q1: 4, q2: 20, q3: 5, q4: 40 },
  exp: { e1: [89.6, 96.0, 150.0], e2: [103.8, 112.5, 97.3], e3: [150.0, 50.0, 96.0, 80.0], e4: { V: 100, Z: [4, -3], P: 625, R: 5, PR: 555.6 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C24-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C24_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Jacobi', 'Edison', 'Steinmetz', 'This lecture'],
  s1: ['The source', 'The load', 'The current', 'Real power', 'The question'],
  s2: ['Hold R', 'One square', 'Sweep it', 'Cancel', 'What is left'],
  s3: ['What is left', 'Two ends', 'The slope', 'The peak', 'The power'],
  s4: ['Source', 'Mirror', 'Add them', 'The match', 'Sign wrong'],
  s5: ['With rms', 'With peak', 'Why half', 'The mistake'],
  s6: ['No reactance', 'Try R', 'The slope', 'The best R', 'Compare'],
  s7: ['The peak', 'Efficiency', 'Past the peak', 'When to match'],
  s8: ['Thévenin', 'The load', 'The power', 'Build it'],
  s9: ['Open voltage', 'Z Thévenin', 'The load', 'The power', 'Check']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; a value that rounds to 0 shows as 0. */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** A source of V (V rms) behind Rt + jXt (Ω) feeding a load R + jX (Ω): current, load voltage, load power, heat in Rt, η. */
function feed(V, Rt, Xt, R, X) {
  const I = V / Math.hypot(Rt + R, Xt + X);
  return { I: I, VL: I * Math.hypot(R, X), P: I * I * R, Q: I * I * X, H: I * I * Rt, eta: 100 * R / (Rt + R) };
}
/** R + jX as the page prints it. */
function rect(R, X) { return num(R, DP_Z) + (X < 0 ? ' − j' : ' + j') + num(Math.abs(X), DP_Z) + ' Ω'; }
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
/** Every player, the predict question and slide 9's "Show me the mistake". */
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
    const bad = [['y1', 'the load resistance'], ['y2', 'the sign and size of the load reactance'], ['y3', 'the power']].filter(function (q) { const e = $(q[0]); return judge(e.value, +e.dataset.y) !== 'ok'; }).map(function (q) { return q[1]; });
    putText('yres', !bad.length ? '✓ All three right.' : bad.length === 3 ? 'Not yet. Start with the conjugate of the Thévenin impedance.' : 'Check ' + bad.join(' and ') + ' again.');
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* The source of slide 1 with any load R + jX: one point on the load plane (R across, X up), among circles of equal power. */
const LAB = Object.assign({}, LAB_DEF);
/** Draw the lab: slider readouts, the load's point, the readouts beside it and the live lines. */
function labDraw() {
  const R = LAB.R, X = LAB.X, Rt = R_TH + R, Xt = X_TH + X, r = feed(V_TH, R_TH, X_TH, R, X), best = V_TH * V_TH / (4 * R_TH);
  putText('vR', num(R, DP_Z) + ' Ω'); $('sR').setAttribute('aria-valuetext', num(R, DP_Z) + ' ohms');
  putText('vX', fz(X, DP_Z) + ' Ω'); $('sX').setAttribute('aria-valuetext', fz(X, DP_Z) + ' ohms');
  $('lp').setAttribute('cx', (LAB_X + R * LAB_PX).toFixed(1)); $('lp').setAttribute('cy', (LAB_Y - X * LAB_PX).toFixed(1));
  putText('b1', rect(R, X)); putText('b2', X === 0 ? 'a resistor alone' : X < 0 ? 'resistor and capacitor' : 'resistor and inductor');
  putText('b3', 'Z = ' + rect(Rt, Xt)); putText('b4', 'I = ' + num(r.I, DP_I) + ' A'); putText('b5', 'V at load = ' + num(r.VL, DP_Z) + ' V');
  putText('b6', 'P = ' + num(r.P, DP_P) + ' W'); putText('b7', num(100 * r.P / best, DP_P) + ' % of ' + num(best, 0) + ' W'); putText('b8', 'efficiency ' + num(r.eta, DP_P) + ' %');
  putText('osx', fz(Xt, DP_Z) + ' Ω'); putText('osh', num(r.H, DP_P) + ' W');
  const eqs = ['P = V²R / [(6 + R)² + (8 + X)²]', '= 3600 × ' + num(R, DP_Z) + ' / (' + num(Rt * Rt, DP_Z) + ' + ' + num(Xt * Xt, DP_Z) + ') = ' + num(r.P, DP_P) + ' W'];
  setKids($('liveeq'), eqs.map(function (t) { return H('span', { 'class': 'eq' }, [t]); }));
  $('flab').setAttribute('aria-label', 'Load plane: load resistance across, load reactance up, with lines of equal power around the peak. Your load is ' + rect(R, X) + ' and takes ' + num(r.P, DP_P) + ' watts.');
}
/** Build the lab: the two sliders. */
function lab() {
  [['sR', 'R'], ['sX', 'X']].forEach(function (q) {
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
  const lines = ['ECE 2003 · Maximum Power Transfer in AC Circuits ' + LECTURE_VERSION + ' · Experiments', '',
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
  /** The slide source with load R + jX. */
  const at6 = function (R, X) { return feed(V_TH, R_TH, X_TH, R, X); };
  const a = SHOWN.s2;
  need('slide 2', a.X.map(function (X, k) { return [at6(a.R, X).P, a.P[k], 0]; }).concat([[at6(a.R, -X_TH).I, a.I, 9]]));
  const b = SHOWN.s4, m = at6(R_TH, -X_TH), n = at6(R_TH, X_TH);
  need('slides 3 and 4', [[m.I, b.I, 9], [m.VL, b.VL, 9], [m.P, b.P, 9], [V_TH * V_TH / (4 * R_TH), b.P, 9], [m.Q, b.QL, 9], [n.I, b.wrong.I, 9], [n.P, b.wrong.P, 9]]);
  const c = SHOWN.s5, Vm = V_TH * Math.SQRT2;
  need('slide 5', [[Vm, c.Vm, 1], [Vm * Vm / (8 * R_TH), c.P, 9], [2 * m.P, c.pMax, 9], [Vm * Vm / (4 * R_TH), c.pMax, 9]]);
  const d = SHOWN.s6, Rb = Math.hypot(R_TH, X_TH), rb = at6(Rb, 0);
  need('slide 6', [[at6(R_TH, 0).P, d.P6, 0], [Rb, d.R, 9], [rb.P, d.P, 9], [100 * rb.P / m.P, d.part, 9]]);
  const e = SHOWN.s7, r = at6(e.R, -X_TH);
  need('slide 7', [[r.I, e.I, 9], [r.P, e.P, 9], [r.H, e.H, 9], [r.eta, e.eta, 9], [m.eta, 50, 9]]);
  /* slide 9: the divider R1, jXs; R1 in parallel with jXs is (R1 Xs² + j R1² Xs) / (R1² + Xs²) */
  const f = SHOWN.s9, D = f.R1 * f.R1 + f.Xs * f.Xs, Vth = f.V * f.Xs / Math.sqrt(D), Rt = f.R1 * f.Xs * f.Xs / D + f.Z2[0], Xt = f.R1 * f.R1 * f.Xs / D + f.Z2[1];
  const g = feed(Vth, Rt, Xt, Rt, -Xt), w = feed(Vth, Rt, Xt, Rt, Xt), deg = 180 / Math.PI;
  need('slide 9', [[Vth, f.Vth, 1], [Math.atan2(f.R1, f.Xs) * deg, f.ang, 9], [Rt, f.Zth[0], 9], [Xt, f.Zth[1], 9], [1 / (f.w * Xt) / MICRO, f.C, 1], [g.I, f.I, 2], [g.P, f.P, 9], [g.I * g.I * f.Z2[0], f.R2P, 9],
    [f.src - f.R2P - f.P, f.R1P, 9], [100 * f.P / f.src, f.eta, 9], [Math.hypot(2 * Rt, 2 * Xt), f.wrong.Z, 9], [w.I, f.wrong.I, 2], [w.P, f.wrong.P, 0]]);
  const x = SHOWN.exit;
  need('exit ticket', [[4, x.q1, 9], [20 * 20 / (4 * 5), x.q2, 9], [Math.hypot(3, 4), x.q3, 9], [40 * 40 / (8 * 5), x.q4, 9]]);
  const X = SHOWN.exp, y = X.e4, Ry = Math.hypot(y.Z[0], y.Z[1]);
  need('experiments', [[at6(24, 0).P, X.e1[0], 1], [at6(24, -8).P, X.e1[1], 1], [m.P, X.e1[2], 1], [at6(6, 0).P, X.e2[0], 1], [at6(10, 0).P, X.e2[1], 1], [at6(20, 0).P, X.e2[2], 1],
    [m.P, X.e3[0], 1], [m.eta, X.e3[1], 1], [r.P, X.e3[2], 1], [r.eta, X.e3[3], 1], [y.V * y.V / (4 * y.Z[0]), y.P, 9], [Ry, y.R, 9], [feed(y.V, y.Z[0], y.Z[1], Ry, 0).P, y.PR, 1]]);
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
