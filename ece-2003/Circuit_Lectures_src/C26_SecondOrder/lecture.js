/* C26 SECOND-ORDER RLC CIRCUITS v1.0.0 (C26_SecondOrder/lecture.js)
   The page "Second-Order RLC Circuits: slide mockups": the opening, twelve teaching slides (slide 3 the characteristic
   equation, slide 10 the process, slides 11 and 12 the worked problems), the summary with a checked exit ticket, the series
   RLC lab and four experiments with a worksheet. The page markup is C26_SecondOrder/body.html; this script runs each player
   and its staged parts, moves the charge, the energy bars and the markers on the curves, solves the lab and keeps the
   worksheet. Built on shell v05 (its players and its Freeze dots) and core v2 (its number format num and DOM helpers), as C25.
   Model: one R, L and C in one loop or between two nodes, linear, ideal DC sources, an ideal switch at t = 0.
   Sign convention: the series current enters the + terminal of the capacitor (passive).
   Units: V, A, Ω, H, F, s, rad/s and Np/s on the slides; V, mA, Ω, µF, µs in the lab, with L = 1 mH. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the sliders as the lab opens (slide 9's 10 Ω circuit, from rest). */
const LAB_DEF = { R: 10, C: 1, S: 10, V: 0, I: 0, t: 100 };   /* Ω, µF, V, V, mA, µs */
const LAB_L = 1e-3;                       /* H */
const LAB_X = 70, LAB_Y = 210, PX_US = 0.76, HALF_H = 160;   /* px: where t = 0, v = 0 sits; px per µs; axis top to zero */
const LAB_END = 500, LAB_N = 1000, DRAW_EVERY = 2;           /* µs shown; samples for the highest value; every 2nd is drawn */
const TOPS = [10, 20, 40];                /* V: the axis takes the first of these that holds the curve */
const CRIT_REL = 1e-6;                    /* α and ω₀ this close (relative) count as equal */
const MICRO = 1e-6, MILLI = 1e-3;
/* Moving parts: each carries samples of its own quantity over one display run of CYCLE_S − HOLD_S seconds, then waits HOLD_S
   and repeats. path.fp carries charge dots (data-q: px of travel), rect.fl is a bar (data-h: px), circle.mv a marker. */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const CYCLE_S = 9, HOLD_S = 1;            /* s */
const STILL_AT = 1;                       /* s into the run: where the parts stand when motion is reduced */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  c: { L: 1e-3, C: 1e-6, w0: 31623, Rs: 63.2, Rp: 15.8 },
  s4: { R: 300, s1: -3371, tau: 297 },
  s5: { R: 10, V0: 10, a: 5000, wd: 31225, T: 201, p2: 3.66 },
  s6: { slope: -10000, A2: -0.320, peak: -0.25, tp: 45 },
  s8: { R: 40, V0: 4, VS: 10, a: 20000, wd: 24495, A1: -6, A2: -4.90, peak: 10.46, tp: 128 },
  s9: { peak: 16.05, over: 0.605, tp: 101, left: 1.3, R: 50, t50: 116, t63: 184, z10: 0.16, z300: 4.7 },
  s11: { V: 12, R: 60, L: 0.01, C: 4e-6, I0: 0.2, a: 3000, w0: 5000, wd: 4000, slope: 50000, A1: -12, A2: 3.5, peak: 13.9, tp: 0.55, wrong: { A2: -9, peak: 13.1 } },
  s12: { V: 30, Rs: 1000, R: 200, L: 0.25, C: 1e-6, I0: 0.03, a: 2500, w0: 2000, s1: -1000, s2: -4000, slope: -30000, A1: -10, A2: 10, dip: -4.72, tp: 0.46 },
  exit: { q1: 500, q2: 5000, q3: -200, q4: 800 },
  exp: { e1: [[0.4, 100], [1.6, 50], [2.5, 40]], e2: { R: 20, C: 0.4, t1: 64, v1: 15.27, t2: 192, v2: 11.46 }, e3: { C: 1.6, R: [22, 23], v: [12.15, 11.96] }, e4: { L: 0.1, C: 1e-5, w0: 1000, R: 200, v: 2.642 } }
};
const PEAK_N = 3000;                       /* steps of the search for a curve's highest point, in the start-up check */
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C26-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C26_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Savary', 'Thomson', 'Feddersen', 'This lecture'],
  s1: ['Two stores', 'Two starts', 'Trading', 'Losing', 'A car'],
  s2: ['The loop', 'KVL', 'Element laws', 'Differentiate', 'Second order'],
  s3: ['The equation', 'Guess', 'Two names', 'Two roots', 'The answer'],
  s4: ['The question', 'Overdamped', 'Critical', 'Underdamped', 'Compare'],
  s5: ['Complex roots', 'Cosine and sine', 'Triangle', 'Envelope', 'Change R'],
  s6: ['The value', 'The slope', 'Its formula', 'Solve', 'Other cases'],
  s7: ['The circuit', 'KCL', 'Alpha', 'Duality', 'Compare'],
  s8: ['The circuit', 'Steady state', 'Transient', 'Constants', 'The answer'],
  s9: ['From rest', '10 ohms', '63.2 ohms', '300 ohms', 'Zeta'],
  s10: ['Before', 'After', 'Compare', 'The form', 'Constants'],
  s11: ['The circuit', 'Before', 'After', 'Compare', 'Write it', 'Check'],
  s12: ['The circuit', 'Before', 'After', 'Compare', 'Write it', 'Check']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; a value that rounds to 0 shows as 0. */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** x as a whole number with thousands commas and a true minus. */
function th(x) { return Math.round(x).toLocaleString('en-US').replace('-', MINUS); }
/** Resonant frequency (rad/s) of L (H) and C (F). */
function omega0(L, C) { return 1 / Math.sqrt(L * C); }
/** The response x(t) of x'' + 2a x' + w² x = w² xf that starts at x0 with slope d0: which of the three forms it takes (kind),
    its roots or ringing frequency, its two constants A1 and A2, the value at(t) and the slope rate(t). */
function response(a, w, x0, d0, xf) {
  const y = x0 - xf;
  if (Math.abs(a - w) < CRIT_REL * w) {
    const B = d0 + a * y;
    return { kind: 'critically damped', A1: y, A2: B, at: function (t) { return xf + (y + B * t) * Math.exp(-a * t); }, rate: function (t) { return (B - a * (y + B * t)) * Math.exp(-a * t); } };
  }
  if (a > w) {
    const r = Math.sqrt(a * a - w * w), p = -a + r, q = -a - r, A = (d0 - q * y) / (p - q), B = y - A;
    return { kind: 'overdamped', s1: p, s2: q, A1: A, A2: B, at: function (t) { return xf + A * Math.exp(p * t) + B * Math.exp(q * t); }, rate: function (t) { return A * p * Math.exp(p * t) + B * q * Math.exp(q * t); } };
  }
  const d = Math.sqrt(w * w - a * a), B = (d0 + a * y) / d;
  return { kind: 'underdamped', wd: d, A1: y, A2: B, at: function (t) { return xf + Math.exp(-a * t) * (y * Math.cos(d * t) + B * Math.sin(d * t)); },
    rate: function (t) { return Math.exp(-a * t) * ((d * B - a * y) * Math.cos(d * t) - (d * y + a * B) * Math.sin(d * t)); } };
}
/** The capacitor voltage of a series circuit (Ω, H, F) from V0 and I0 with source VS. */
function seriesV(R, L, C, V0, I0, VS) { return response(R / (2 * L), omega0(L, C), V0, I0 / C, VS); }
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
/** Every player, the predict question and slide 8's "Show me the mistake". */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  reveals($('wrongbtn'), 'wrong', true);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── MOVING PARTS ─────────────────────────────────────────────────────────────────────────────────
/* The shell calls place(t) each frame while motion is on (not under reduced motion, not after Freeze dots). Every part
   follows the same clock u, the seconds since the stage appeared, so the charge, the energy bars and the marker agree. */
const moves = { parts: [], now: 0, from: 0 };
/** The samples in text s ("a b c …") as a function of the clock u, straight lines between them, held at the last one. */
function samples(s) {
  const a = s.split(' ').map(Number);
  return function (u) {
    const x = Math.min(1, u / (CYCLE_S - HOLD_S)) * (a.length - 1), k = Math.min(a.length - 2, Math.floor(x));
    return a[k] + (a[k + 1] - a[k]) * (x - k);
  };
}
/** Dots on path p, drawn just above it: each stands data-q px along from its place, forward or back, as charge does. */
function dotRun(p) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), dots = [], q = samples(p.dataset.q);
  for (let j = 0; j < n; j++) dots.push(p.parentNode.insertBefore(S('circle', { r: DOT_R, 'class': 'f-pur cdot' }), p.nextSibling));
  return function (u) {
    const off = q(u);
    dots.forEach(function (c, j) { const z = p.getPointAtLength((((j + 0.5) * len / n + off) % len + len) % len); c.setAttribute('cx', z.x.toFixed(1)); c.setAttribute('cy', z.y.toFixed(1)); });
  };
}
/** Bar r: data-h px high at each sample, standing on data-b. */
function barRun(r) {
  const h = samples(r.dataset.h);
  return function (u) { r.setAttribute('y', (+r.dataset.b - h(u)).toFixed(1)); r.setAttribute('height', h(u).toFixed(1)); };
}
/** Marker c: rides its curve through the points data-x, data-y. */
function markerRun(c) {
  const x = samples(c.dataset.x), y = samples(c.dataset.y);
  return function (u) { c.setAttribute('cx', x(u).toFixed(1)); c.setAttribute('cy', y(u).toFixed(1)); };
}
/** Put every moving part where it is u seconds after the start. */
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
    const bad = [['y1', 'the resonant frequency'], ['y2', 'the resistance'], ['y3', 'the voltage at 1 ms']].filter(function (q) { const e = $(q[0]); return judge(e.value, +e.dataset.y) !== 'ok'; }).map(function (q) { return q[1]; });
    putText('yres', !bad.length ? '✓ All three right.' : bad.length === 3 ? 'Not yet. Start with ω₀, then set α equal to it.' : 'Check ' + bad.join(' and ') + ' again.');
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* The series circuit of slide 8 with L = 1 mH and any R, C, source and start: the capacitor voltage against time, which of the
   three forms it takes, and the values at one time. */
const LAB = Object.assign({}, LAB_DEF);
/** The sliders: element id, field, readout id, decimals, unit as printed and as spoken. */
const SLIDERS = [['sR', 'R', 'vR', 0, ' Ω', ' ohms'], ['sC', 'C', 'vC', 1, ' µF', ' microfarads'], ['sS', 'S', 'vS', 0, ' V', ' volts'], ['sV', 'V', 'vV', 0, ' V', ' volts'], ['sI', 'I', 'vI', 0, ' mA', ' milliamperes'], ['sT', 't', 'vT', 0, ' µs', ' microseconds']];
/** The roots of response r (neper frequency a) as the lab prints them. */
function rootsText(r, a) { return r.wd ? 'ring: ' + th(r.wd) + ' rad/s' : r.s1 ? 's = ' + th(r.s1) + ', ' + th(r.s2) : 's = ' + th(-a) + ' twice'; }
/** Draw the lab: slider readouts, the curve and its marks, the readouts beside it and the live lines. */
function labDraw() {
  const C = LAB.C * MICRO, a = LAB.R / (2 * LAB_L), w = omega0(LAB_L, C), r = seriesV(LAB.R, LAB_L, C, LAB.V, LAB.I * MILLI, LAB.S), v = [];
  SLIDERS.forEach(function (q) { const x = fz(LAB[q[1]], q[3]); putText(q[2], x + q[4]); $(q[0]).setAttribute('aria-valuetext', x + q[5]); });
  for (let k = 0; k <= LAB_N; k++) v.push(r.at(LAB_END * MICRO * k / LAB_N));
  const big = Math.max.apply(null, v.map(Math.abs)), top = TOPS.find(function (x) { return big <= x * 1.001; }) || TOPS[TOPS.length - 1];
  const X = function (t) { return LAB_X + t * PX_US; }, Y = function (u) { return LAB_Y - u * HALF_H / top; };
  [1, 0.5, 0, -0.5, -1].forEach(function (f, k) { putText('ay' + k, fz(f * top, 0)); });
  $('gc').setAttribute('d', v.map(function (u, k) { return k % DRAW_EVERY ? '' : (k ? 'L' : 'M') + X(LAB_END * k / LAB_N).toFixed(1) + ',' + Y(u).toFixed(1); }).join(''));
  [['x1', X(0)], ['x2', X(LAB_END)], ['y1', Y(LAB.S)], ['y2', Y(LAB.S)]].forEach(function (q) { $('gf').setAttribute(q[0], q[1].toFixed(1)); });
  const t = LAB.t * MICRO, now = r.at(t), still = LAB.V === LAB.S && LAB.I === 0;
  $('gp').setAttribute('cx', X(LAB.t).toFixed(1)); $('gp').setAttribute('cy', Y(now).toFixed(1));
  putText('b1', 'α = ' + th(a) + ' Np/s'); putText('b2', 'ω₀ = ' + th(w) + ' rad/s'); putText('b3', 'ζ = ' + num(a / w, 2)); putText('b4', r.kind); putText('b5', rootsText(r, a));
  putText('b6', 'v = ' + fz(now, 2) + ' V'); putText('b7', 'i = ' + fz(C * r.rate(t) / MILLI, 1) + ' mA');
  putText('b8', still ? 'no transient' : 'highest v = ' + fz(Math.max.apply(null, v), 2) + ' V');
  putText('osl', fz(LAB.I * MILLI / C * MICRO, 3) + ' V/µs'); putText('osr', num(2 * Math.sqrt(LAB_L / C), 1) + ' Ω');
  const sub0 = function () { return ['ω', H('sub', {}, ['0'])]; }, sign = r.kind === 'overdamped' ? ' > ' : r.kind === 'underdamped' ? ' < ' : ' = ';
  setKids($('liveeq'), [H('span', { 'class': 'eq' }, ['α = R/2L = ' + LAB.R + '/(2 × 0.001) = ' + th(a) + ' Np/s']),
    H('span', { 'class': 'eq' }, sub0().concat([' = 1/√(LC) = ' + th(w) + ' rad/s, so α' + sign], sub0(), [': ' + r.kind]))]);
  $('flab').setAttribute('aria-label', 'Capacitor voltage against time, ' + r.kind + ', from ' + fz(LAB.V, 0) + ' volts toward ' + fz(LAB.S, 0) + ' volts. At ' + LAB.t + ' microseconds it is ' + fz(now, 2) + ' volts.');
}
/** Build the lab: the six sliders. */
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
  const lines = ['ECE 2003 · Second-Order RLC Circuits ' + LECTURE_VERSION + ' · Experiments', '',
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
  /** The largest value of f (or the smallest, sign −1) from 0 to T, as [value, time]. */
  const peak = function (f, T, sign) { let best = [f(0), 0]; for (let k = 1; k <= PEAK_N; k++) { const t = T * k / PEAK_N, x = f(t); if (sign * x > sign * best[0]) best = [x, t]; } return best; };
  /** The last time f is more than band away from xf, up to T. */
  const settled = function (f, xf, band, T) { let last = 0; for (let k = 0; k <= PEAK_N; k++) if (Math.abs(f(T * k / PEAK_N) - xf) > band) last = T * k / PEAK_N; return last; };
  const k = SHOWN.c, w0 = omega0(k.L, k.C), Rc = 2 * Math.sqrt(k.L / k.C), run = function (R, V0, VS) { return seriesV(R, k.L, k.C, V0, 0, VS); };
  need('the plotted circuit', [[w0, k.w0, 0], [Rc, k.Rs, 1], [Math.sqrt(k.L / k.C) / 2, k.Rp, 1]]);
  const a = SHOWN.s4, slow = run(a.R, 10, 0).s1;
  need('slide 4', [[slow, a.s1, 0], [-1 / slow / MICRO, a.tau, 0]]);
  const b = SHOWN.s5, rb = run(b.R, b.V0, 0), Tb = 2 * Math.PI / rb.wd;
  need('slide 5', [[b.R / (2 * k.L), b.a, 9], [rb.wd, b.wd, 0], [Tb / MICRO, b.T, 0], [rb.at(Tb), b.p2, 2], [Math.log(b.V0 / rb.at(Tb)) / Tb, b.a, 3]]);
  const c = SHOWN.s6, pc = peak(function (t) { return k.C * rb.rate(t); }, 2e-4, -1);
  need('slide 6', [[-b.V0 / k.L, c.slope, 6], [c.slope / rb.wd, c.A2, 3], [pc[0], c.peak, 2], [pc[1] / MICRO, c.tp, 0]]);
  const e = SHOWN.s8, re = run(e.R, e.V0, e.VS), pe = peak(re.at, 3e-4, 1);
  need('slide 8', [[e.R / (2 * k.L), e.a, 6], [re.wd, e.wd, 0], [re.A1, e.A1, 9], [re.A2, e.A2, 2], [pe[0], e.peak, 2], [pe[1] / MICRO, e.tp, 0]]);
  const f = SHOWN.s9, pf = peak(run(10, 0, 10).at, 6e-4, 1), T2 = 3e-4;
  need('slide 9', [[pf[0], f.peak, 2], [pf[1] / MICRO, f.tp, 0], [Math.exp(-Math.PI * b.a / rb.wd), f.over, 3], [10 - run(300, 0, 10).at(6e-4), f.left, 1], [settled(run(f.R, 0, 10).at, 10, 0.2, T2) / MICRO, f.t50, 0], [settled(run(Rc, 0, 10).at, 10, 0.2, T2) / MICRO, f.t63, 0],
    [b.a / w0, f.z10, 2], [300 / (2 * k.L) / w0, f.z300, 1]]);
  const g = SHOWN.s11, rg = seriesV(g.R, g.L, g.C, 0, g.I0, g.V), pg = peak(rg.at, 3e-3, 1), bad = seriesV(g.R, g.L, g.C, 0, 0, g.V);
  need('slide 11', [[g.V / g.R, g.I0, 9], [g.R / (2 * g.L), g.a, 6], [omega0(g.L, g.C), g.w0, 6], [rg.wd, g.wd, 6], [g.I0 / g.C, g.slope, 6], [rg.A1, g.A1, 9], [rg.A2, g.A2, 9], [pg[0], g.peak, 1], [pg[1] / MILLI, g.tp, 2], [bad.A2, g.wrong.A2, 9], [peak(bad.at, 3e-3, 1)[0], g.wrong.peak, 1]]);
  const h = SHOWN.s12, rh = response(1 / (2 * h.R * h.C), omega0(h.L, h.C), 0, -h.I0 / h.C, 0), ph = peak(rh.at, 5e-3, -1);
  need('slide 12', [[h.V / h.Rs, h.I0, 9], [1 / (2 * h.R * h.C), h.a, 6], [omega0(h.L, h.C), h.w0, 6], [rh.s1, h.s1, 6], [rh.s2, h.s2, 6], [-h.I0 / h.C, h.slope, 6], [rh.A1, h.A1, 9], [rh.A2, h.A2, 9], [ph[0], h.dip, 2], [ph[1] / MILLI, h.tp, 2]]);
  const x = SHOWN.exit;
  need('exit ticket', [[1 / (2 * 500 * 2e-6), x.q1, 6], [omega0(0.025, 1.6e-6), x.q2, 6], [-(30 * 0.1 + 2) / 0.025, x.q3, 6], [Math.sqrt(1000 * 1000 - 600 * 600), x.q4, 6]]);
  const X = SHOWN.exp, m = X.e2, rm = seriesV(m.R, LAB_L, m.C * MICRO, 0, 0, 10), Tm = 2 * Math.PI / rm.wd, y = X.e4;
  need('experiments', X.e1.map(function (q) { return [2 * Math.sqrt(LAB_L / (q[0] * MICRO)), q[1], 6]; }).concat([[Tm / 2 / MICRO, m.t1, 0], [rm.at(Tm / 2), m.v1, 2], [1.5 * Tm / MICRO, m.t2, 0], [rm.at(1.5 * Tm), m.v2, 2]],
    X.e3.R.map(function (R, j) { return [peak(seriesV(R, LAB_L, X.e3.C * MICRO, 0, 0, 10).at, 5e-4, 1)[0], X.e3.v[j], 2]; }), [[omega0(y.L, y.C), y.w0, 6], [2 * y.L * y.w0, y.R, 6], [seriesV(y.R, y.L, y.C, 0, 0, 10).at(1e-3), y.v, 3]]));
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
