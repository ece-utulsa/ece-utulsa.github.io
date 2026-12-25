/* C25 FIRST-ORDER RC AND RL CIRCUITS v1.0.0 (C25_FirstOrder/lecture.js)
   The page "First-Order RC and RL Circuits: slide mockups": the opening, ten teaching slides (slide 3 the solution, slide 8
   the process, slides 9 and 10 the worked problems), the summary with a checked exit ticket, the three-numbers lab and four
   experiments with a worksheet. The page markup is C25_FirstOrder/body.html; this script runs each player and its staged
   parts, moves the charge, the falling voltage bar and the markers on the curves, solves the lab and keeps the worksheet.
   Built on shell v05 (its players and its Freeze dots) and core v2 (its number format num and DOM helpers), as C24.
   Model: one capacitor or inductor, linear resistors, ideal DC sources, an ideal switch at t = 0, DC steady state before it.
   Sign convention: the current arrow enters the + terminal of the capacitor or inductor (passive).
   Units: V, A, Ω, F, H, s on the slides; V, mA, kΩ, µF, s, mJ in the lab. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the sliders as the lab opens (slide 6's circuit). */
const LAB_DEF = { V: 4, A: 12, R: 2, C: 100, t: 0.2 };   /* V, V, kΩ, µF, s */
const LAB_X = 70, LAB_Y = 210, PX_S = 190, PX_V = 13;    /* px: where t = 0, v = 0 sits; px per second and per volt */
const LAB_END = 2, LAB_N = 200;           /* s: end of the time axis; steps of the drawn curve */
const MS_KUF = 1000;                      /* kΩ × µF is ms: 1000 of them to a second */
const DP_V = 2, DP_T = 3;                 /* decimals shown: voltage, current, energy; the time constant */
const EPS = 1e-9;                         /* allowance for rounding when a time is exactly N_DONE time constants */
const N_DONE = 5;                         /* time constants after which the page calls the transient finished */
/* Moving parts: one time constant takes CYCLE_TC-th of a cycle of CYCLE_S seconds, then the motion repeats. path.fp carries
   charge dots, data-i the px of travel per unit of charge; rect.fl is a bar, circle.mv a marker, each from data-a to data-b. */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_TRAVEL = 2;                     /* × data-i px: how far a dot goes before the current has died away */
const CYCLE_S = 7;                        /* s: length of one run, at one time constant per second */
const STILL_AT = 1;                       /* time constants: where the parts stand when motion is reduced */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  s2: { R: 2000, C: 1e-4, V0: 12, Tc: 0.2, v1: 4.41, slope: 60, left: [0.368, 0.135, 0.050, 0.018, 0.007] },
  s5: { R: 4, L: 0.8, I0: 3, Tc: 0.2, i1: 1.10, v0: -12, R2: 8, v2: -24 },
  s6: { VA: 12, V0: 4, K: -8, v1: 9.06, gap: 2.94 },
  s9: { V: 24, R1: 4, R2: 12, R3: 6, C: 50, V0: 18, Vf: 12, Rth: 2, Tc: 0.1, v1: 14.2, iC: -3, iIn: 1.5, iOut: 4.5, wrong: { R: 3, Tc: 0.15 } },
  s10: { V: 24, R1: 6, R2: 3, R3: 2, L: 0.4, seen: 7.2, Is: 3.33, I0: 2, If: 3, Rth: 8, Tc: 0.05, i1: 2.63, vL: 8 },
  exit: { q1: 0.04, q2: 0.2, q3: 6, q4: 4.943 },
  exp: { e1: [-0.62, 3.56, 5.88], gap: [18, 6.62, 2.44], e2: { Tc: 0.721, v: 6.01 }, e3: [-8.00, -3.17, -2.94], e4: { L: 1, R: 2, V: 10, I0: 3, Tc: 0.5, If: 5, i1: 4.264 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C25-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C25_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Henry', 'Faraday', 'Thomson', 'This lecture'],
  s1: ['Energy', 'A change', 'No jump', 'Continuous', 'What can jump'],
  s2: ['Charged', 'Switch closes', 'KVL', 'Element law', 'Read it'],
  s3: ['The equation', 'Guess', 'Factor', 'Find K', 'The answer'],
  s4: ['The curve', 'After one', 'Five', 'The slope', 'Change R'],
  s5: ['At the start', 'KVL', 'The answer', 'Duality', 'Change R'],
  s6: ['The circuit', 'Forced', 'Natural', 'Find K', 'The answer'],
  s7: ['Four circuits', 'One form', 'Three numbers', 'Zero input', 'Zero state'],
  s8: ['Initial', 'Final', 'Time constant', 'Write it'],
  s9: ['The circuit', 'Initial', 'Final', 'Time constant', 'Write it', 'Check'],
  s10: ['The circuit', 'Initial', 'Final', 'Time constant', 'Write it', 'Check']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; a value that rounds to 0 shows as 0. */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** The state variable at time t: from x0 toward xf with time constant Tc (t and Tc in the same unit). */
function firstOrder(x0, xf, Tc, t) { return (x0 - xf) * Math.exp(-t / Tc) + xf; }
/** Two resistances in parallel. */
function par(a, b) { return a * b / (a + b); }
/** x at dp decimals, in brackets when it is negative (for a printed sum). */
function br(x, dp) { return x < 0 ? '(' + fz(x, dp) + ')' : fz(x, dp); }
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
    restartMoves();
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player, the predict question and slide 6's "Show me the mistake". */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  reveals($('wrongbtn'), 'wrong', true);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── MOVING PARTS ─────────────────────────────────────────────────────────────────────────────────
/* The shell calls place(t) each frame while motion is on (not under reduced motion, not after Freeze dots). Every part
   follows the same clock u, the time constants since the stage appeared, so the charge, the bar and the marker agree. */
const moves = { parts: [], now: 0, from: 0 };
/** Dots on path p, drawn just above it: each goes forward by data-i × DOT_TRAVEL × (1 − e^−u) px, as charge does. */
function dotRun(p) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.insertBefore(S('circle', { r: DOT_R, 'class': 'f-pur cdot' }), p.nextSibling));
  return function (u) {
    const off = +p.dataset.i * DOT_TRAVEL * (1 - Math.exp(-u));
    dots.forEach(function (c, j) { const q = p.getPointAtLength(((j + 0.5) * len / n + off) % len); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  };
}
/** Bar r: its height follows the voltage from data-a to data-b (fractions of data-h px), standing on data-y. */
function barRun(r) {
  const d = r.dataset;
  return function (u) { const h = firstOrder(+d.a, +d.b, 1, u) * +d.h; r.setAttribute('y', (+d.y - h).toFixed(1)); r.setAttribute('height', h.toFixed(1)); };
}
/** Marker c: rides its curve, data-dx px per time constant across and data-k px per unit up, and waits at data-m. */
function markerRun(c) {
  const d = c.dataset;
  return function (u) { const m = Math.min(u, +d.m); c.setAttribute('cx', (+d.x + m * +d.dx).toFixed(1)); c.setAttribute('cy', (+d.y - firstOrder(+d.a, +d.b, 1, m) * +d.k).toFixed(1)); };
}
/** Put every moving part where it is u time constants after the start. */
function placeMoves(u) { moves.parts.forEach(function (f) { f(u); }); }
/** Start the motion again from the switch (a stage has just appeared); frozen parts stay where they are. */
function restartMoves() { moves.from = moves.now; if (motionOn && moves.parts.length) placeMoves(0); }
/** Find the moving parts of the markup and give them to the shell's clock. */
function movingParts() {
  [['path.fp', dotRun], ['rect.fl', barRun], ['circle.mv', markerRun]].forEach(function (q) { document.querySelectorAll(q[0]).forEach(function (e) { moves.parts.push(q[1](e)); }); });
  placeMoves(motionOn ? 0 : STILL_AT);
  tickers.push({ place: function (t) { if (!moves.now) moves.from = t; moves.now = t; placeMoves((t - moves.from) % CYCLE_S); } });
}
// ── END MOVING PARTS ─────────────────────────────────────────────────────────────────────────────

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
    const bad = [['y1', 'the time constant'], ['y2', 'the final current'], ['y3', 'the current after one time constant']].filter(function (q) { const e = $(q[0]); return judge(e.value, +e.dataset.y) !== 'ok'; }).map(function (q) { return q[1]; });
    putText('yres', !bad.length ? '✓ All three right.' : bad.length === 3 ? 'Not yet. Start with the final value: the inductor is a short circuit.' : 'Check ' + bad.join(' and ') + ' again.');
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Slide 6's circuit with any start, source, resistor and capacitor: the voltage against time, and the values at one time. */
const LAB = Object.assign({}, LAB_DEF);
/** The sliders: element id, field, readout id, decimals, unit as printed and as spoken. */
const SLIDERS = [['sV', 'V', 'vV', 0, ' V', ' volts'], ['sA', 'A', 'vA', 0, ' V', ' volts'], ['sR', 'R', 'vR', 1, ' kΩ', ' kilohms'], ['sC', 'C', 'vC', 0, ' µF', ' microfarads'], ['sT', 't', 'vT', 2, ' s', ' seconds']];
/** Give line e the ends (x1, y1) and (x2, y2). */
function ends(e, x1, y1, x2, y2) { [['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2]].forEach(function (q) { e.setAttribute(q[0], q[1].toFixed(1)); }); }
/** Draw the lab: slider readouts, the curve and its marks, the readouts beside it and the live lines. */
function labDraw() {
  const Tc = LAB.R * LAB.C / MS_KUF, n = LAB.t / Tc, v = firstOrder(LAB.V, LAB.A, Tc, LAB.t), flat = LAB.V === LAB.A;
  const X = function (t) { return LAB_X + t * PX_S; }, Y = function (u) { return LAB_Y - u * PX_V; };
  SLIDERS.forEach(function (q) { const x = fz(LAB[q[1]], q[3]); putText(q[2], x + q[4]); $(q[0]).setAttribute('aria-valuetext', x + q[5]); });
  let d = '';
  for (let k = 0; k <= LAB_N; k++) { const t = LAB_END * k / LAB_N; d += (k ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(firstOrder(LAB.V, LAB.A, Tc, t)).toFixed(1); }
  $('gc').setAttribute('d', d);
  ends($('gf'), X(0), Y(LAB.A), X(LAB_END), Y(LAB.A));
  ends($('gt'), X(Tc), Y(0), X(Tc), Y(firstOrder(LAB.V, LAB.A, Tc, Tc)));
  $('gp').setAttribute('cx', X(LAB.t).toFixed(1)); $('gp').setAttribute('cy', Y(v).toFixed(1));
  putText('b1', 'RC = ' + num(Tc, DP_T) + ' s'); putText('b2', 't = ' + num(n, DP_V) + ' × RC');
  putText('b3', 'v = ' + fz(v, DP_V) + ' V'); putText('b4', 'i = ' + fz((LAB.A - v) / LAB.R, DP_V) + ' mA'); putText('b5', 'w = ' + num(LAB.C * v * v / 2 / MS_KUF, DP_V) + ' mJ');
  putText('b6', flat ? 'no transient' : num(100 * (1 - Math.exp(-n)), 1) + ' % done');
  putText('b7', flat ? 'start and end are equal' : n >= N_DONE - EPS ? 'steady state' : 'still changing');
  putText('osi', fz((LAB.A - LAB.V) / LAB.R, DP_V) + ' mA'); putText('os5', num(N_DONE * Tc, DP_V) + ' s');
  setKids($('liveeq'), [H('span', { 'class': 'eq' }, ['v = (initial − final) × e', H('sup', {}, ['−t/RC']), ' + final']),
    H('span', { 'class': 'eq' }, ['= (' + br(LAB.V, 0) + ' − ' + br(LAB.A, 0) + ') × ' + num(Math.exp(-n), 4) + ' + ' + br(LAB.A, 0) + ' = ' + fz(v, DP_V) + ' V'])]);
  $('flab').setAttribute('aria-label', 'Capacitor voltage against time, from ' + fz(LAB.V, 0) + ' volts toward ' + fz(LAB.A, 0) + ' volts with a time constant of ' + num(Tc, DP_T) + ' seconds. At ' + num(LAB.t, 2) + ' seconds it is ' + fz(v, DP_V) + ' volts.');
}
/** Build the lab: the five sliders. */
function lab() {
  SLIDERS.forEach(function (q) {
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
  const lines = ['ECE 2003 · First-Order RC and RL Circuits ' + LECTURE_VERSION + ' · Experiments', '',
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
  const E1 = Math.exp(-1), a = SHOWN.s2, Ta = a.R * a.C;
  need('slides 2 to 4', [[Ta, a.Tc, 9], [firstOrder(a.V0, 0, Ta, Ta), a.v1, 2], [a.V0 / Ta, a.slope, 9]].concat(a.left.map(function (x, k) { return [Math.exp(-k - 1), x, 3]; })));
  const b = SHOWN.s5, Tb = b.L / b.R;
  need('slide 5', [[Tb, b.Tc, 9], [firstOrder(b.I0, 0, Tb, Tb), b.i1, 2], [-b.R * b.I0, b.v0, 9], [-b.R2 * b.I0, b.v2, 9]]);
  const c = SHOWN.s6;
  need('slide 6', [[c.V0 - c.VA, c.K, 9], [firstOrder(c.V0, c.VA, Ta, Ta), c.v1, 2], [(c.VA - c.V0) * E1, c.gap, 2]]);
  /* slide 9, kΩ and µF: C open before and after the switch; then the resistance C sees */
  const f = SHOWN.s9, R23 = par(f.R2, f.R3), Rf = par(f.R1, R23), Tf = Rf * f.C / MS_KUF;
  need('slide 9', [[f.V * f.R2 / (f.R1 + f.R2), f.V0, 9], [f.V * R23 / (f.R1 + R23), f.Vf, 9], [Rf, f.Rth, 9], [Tf, f.Tc, 9], [firstOrder(f.V0, f.Vf, Tf, Tf), f.v1, 1], [(f.Vf - f.V0) / Rf, f.iC, 9],
    [(f.V - f.V0) / f.R1, f.iIn, 9], [f.V0 / R23, f.iOut, 9], [par(f.R1, f.R2), f.wrong.R, 9], [f.wrong.R * f.C / MS_KUF, f.wrong.Tc, 9]]);
  const g = SHOWN.s10, seen = g.R1 + par(g.R2, g.R3), Rg = g.R1 + g.R3, Tg = g.L / Rg;
  need('slide 10', [[seen, g.seen, 9], [g.V / seen, g.Is, 2], [g.V / seen * g.R2 / (g.R2 + g.R3), g.I0, 9], [g.V / Rg, g.If, 9], [Rg, g.Rth, 9], [Tg, g.Tc, 9], [firstOrder(g.I0, g.If, Tg, Tg), g.i1, 2], [g.V - Rg * g.I0, g.vL, 9]]);
  const x = SHOWN.exit;
  need('exit ticket', [[par(6, 3) * 20 / MS_KUF, x.q1, 9], [0.6 / (1 + 2), x.q2, 9], [2 * (1 + 2), x.q3, 9], [firstOrder(10, 2, 1, 1), x.q4, 3]]);
  const X = SHOWN.exp, y = X.e4, Ty = y.L / y.R;
  need('experiments', [1, 2, 5].map(function (n, k) { return [firstOrder(-12, 6, 1, n), X.e1[k], 2]; }).concat([0, 1, 2].map(function (n) { return [18 * Math.exp(-n), X.gap[n], 2]; }), [[0.5 / Math.LN2, X.e2.Tc, 3], [firstOrder(0, 12, 0.72, 0.5), X.e2.v, 2],
    [-24 / 3, X.e3[0], 2], [firstOrder(12, -12, 1, 1), X.e3[1], 2], [(-12 - firstOrder(12, -12, 1, 1)) / 3, X.e3[2], 2], [Ty, y.Tc, 9], [y.V / y.R, y.If, 9], [firstOrder(y.I0, y.V / y.R, Ty, Ty), y.i1, 3]]));
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); movingParts(); exitCheck(); lab(); yourTurnCheck(); worksheet();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
