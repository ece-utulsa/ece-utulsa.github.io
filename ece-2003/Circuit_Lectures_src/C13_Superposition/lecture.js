/* C13 LINEARITY AND SUPERPOSITION v1.0.7 (C13_Superposition/lecture.js)
   The page "Linearity and Superposition: slide mockups" (88,150 bytes, SHA-256 0b76c752…fa99cf, version
   1797974557-a5dd, approved by Doug, used as is, 23 Dec 2026): the opening, four teaching slides, a worked example, the
   summary with a checked exit ticket, the superposition lab and four experiments with a worksheet. The first release of
   C13 (v1.0.0, Doug's file name). The page markup is C13_Superposition/body.html; this script runs each player and its
   staged parts, moves the charge dots through slide 3's two one-source circuits, solves the lab and keeps the worksheet.
   Built on shell v05 (its players and charge dots) and core v2 (its number format num and DOM helpers), as C12 Current
   Division v2.0.0.
   Model: ideal, linear, lumped elements and ideal independent sources, DC steady state. The lab: a DC voltage source V_s of
   0 to 24 V through R1 to node a, a DC current source I_s of 0 to 5 A into node a, and R2 from node a to the bottom node,
   R1 and R2 of 1 to 20 Ω; each source on or off. Voltages in V, currents in A, resistances in Ω, admittances in ℧ (mhos),
   powers in W.
   Sign conventions: passive sign convention; v_a is node a's voltage measured from the bottom node, + at node a; i1 flows
   in R1 from the voltage source toward node a, i2 down through R2, and I_s into node a; KCL at node a: i1 + I_s = i2. A
   voltage source turned off is a short (0 V), a current source turned off an open (0 A). Linearity theorem:
   v_a = k1 V_s + k2 I_s with k1 = R2/(R1 + R2) and k2 = R1 R2/(R1 + R2) Ω. Power P = v_a²/R2 is not the sum of the
   one-source powers. Charge dots move in the direction of the current. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Charge dots (the page's paths, slide 3 only): the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's
   colour, spaced 90 divided by the value I given here and no closer than 11 (DOT_STYLE.colour), in the drawing units of
   each one-source circuit (drawn at 0.9 scale). I = the branch current (A) / DOT_A, so 45 divided by the current. Left
   circuit (V_s alone, from stage 1): 0.75 A round the loop through R1 and R2. Right circuit (I_s alone, from stage 3): from
   the source's arrow end up and left, 0.5 A down through R2 and 1.5 A through R1 and the short, back along the bottom; the
   dots of the two paths add on the wire they share, as KCL says. */
const DOT_CLS = 'f-pur';                  /* the current's colour (red) */
const DOT_A = 0.5;                        /* A per dot unit on slide 3 (45 / i apart) */
const S3 = { Vs: 12, Is: 2, R1: 4, R2: 12 };   /* V, A, Ω, Ω: slide 3's circuit */
const S3_PATHS = {
  vs: [[40, 98], [40, 30], [200, 30], [200, 210], [40, 210], [40, 142]],          /* V_s alone: + terminal, R1, R2, back */
  r2: [[320, 96], [320, 30], [200, 30], [200, 210], [320, 210], [320, 144]],      /* I_s alone: through R2 */
  r1: [[320, 96], [320, 30], [40, 30], [40, 210], [320, 210], [320, 144]]         /* I_s alone: through R1 and the short */
};
const S3_FROM = { vs: 1, is: 3 };         /* the stage (from 1) at which each circuit's dots appear (the page's) */
/* Lab: the page's sliders and switches, as the lab opens. */
const LAB_DEF = { V: 12, I: 2, R1: 4, R2: 12, onV: true, onI: true };   /* V, A, Ω, Ω */
const BAR = { x0: 40, len: 600, vMin: 30 };   /* px, px, V: the bar starts at x0 and is len px for max(vMin, v_a) */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
const K_DP = 3;                           /* decimals of k1 (the page's toFixed(3)) */
const P_DP = 2;                           /* decimals of a power (the page's toFixed(2)) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. */
const SHOWN = {
  pre: { vs: 9, is: 6, va: 15 },
  s1: { R: 4, homog: [[1, 4], [2, 8]], add: [1, 2, 12], src: 12, x0: 110, y0: 280, pxA: 100, pxV: 18, end: [420, 56.8], srcY: 64, dots: [[210, 208], [310, 136]] },
  s2: { Vs: 12, Is: 2, R1: 4, R2: 12, va: 15, third: 5, k1: 0.75, k2: 3, parts: [9, 6] },
  s3: { va1: 9, Yeq: 0.333, va2: 6, va: 15, pxV: 16, bars: [144, 96], dot: { vs: 0.75, r1: 1.5, r2: 0.5 } },
  s4: { i1a: 0.75, i1b: -1.5, split: 1.5, i1: -0.75, P: 18.75, P1: 6.75, P2: 3, Psum: 9.75, cross: 9, pxW: 6, bars: [112.5, 40.5, 18] },
  worked: { V1: 10, V2: 6, R1: 2, R2: 4, R3: 4, par23: 2, par13: 1.33, va1: 5, va2: 1.5, va: 6.5, kcl: [-1.75, 1.625, 0.125], doubled: 3, vaDoubled: 8 },
  exit: { q1: 9, q2: 3, q3: 32, q4: 24 },
  exp: { e1: { va1: 9, va2: 6, va: 15 }, e2: { va1: 18, va: 24 }, e3: { P: 18.75, P1: 6.75, P2: 3, sum: 9.75 }, e4: { V: 12, I: 3, R1: 6, R2: 3, va1: 4, par: 2, va2: 6, va: 10 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C13-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C13_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Kirchhoff', 'Helmholtz', 'Superposition'],
  s1: ['Linear', 'Homogeneity', 'Additivity', 'L, C', 'Sources', 'Nonlinear'],
  s2: ['Circuit', 'KCL', 'Ohm’s law', 'Substitute', 'Solve', 'Any values', 'Theorem'],
  s3: ['Iₛ off', 'vₐ′', 'Vₛ off', 'vₐ″', 'Add', 'Off means', 'Steps'],   /* the page wrote I_s, V_s */
  s4: ['i₁′', 'i₁″', 'Sum', 'P total', 'Sum of P', 'Why'],
  s5: ['Find v', '10 V alone', '6 V alone', 'Add', 'KCL check', 'Scale']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** The voltage (V) across Rb of a divider Ra, Rb fed by v (V). */
function vdiv(v, Ra, Rb) { return v * Rb / (Ra + Rb); }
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
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip, then calls extra(stage from 1). */
function staged(p, k, extra) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) { return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]); });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
    if (extra) extra(st + 1);
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell's Flow moves the dots each frame while motion is on (not under reduced motion, not after Freeze dots). */
/** Slide 3's dots: the V_s-alone loop in the left circuit, the two I_s-alone branches in the right; returns show(stage). */
function slide3Dots() {
  const layers = $('ls3').querySelectorAll('.flowlayer');
  const iv = S3.Vs / (S3.R1 + S3.R2), ir1 = idiv(S3.Is, S3.R1, S3.R2), ir2 = idiv(S3.Is, S3.R2, S3.R1);
  const left = [Flow(layers[0], S3_PATHS.vs, iv / DOT_A, DOT_STYLE.colour, DOT_CLS)];
  const right = [Flow(layers[1], S3_PATHS.r2, ir2 / DOT_A, DOT_STYLE.colour, DOT_CLS), Flow(layers[1], S3_PATHS.r1, ir1 / DOT_A, DOT_STYLE.colour, DOT_CLS)];
  /** Show each circuit's dots from its first stage (s from 1). */
  return function (s) {
    left.forEach(function (f) { f.show(s >= S3_FROM.vs); });
    right.forEach(function (f) { f.show(s >= S3_FROM.is); });
  };
}
/** The players of slides 1 to 4 and the worked example; slide 3's dots follow its stage. */
function slides() {
  staged('s1', 1);
  staged('s2', 2);
  staged('s3', 3, slide3Dots());
  staged('s4', 4);
  staged('s5', 5);
}
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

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
/* V_s (V) through R1 to node a, I_s (A) into node a, R2 from node a to the bottom (Ω); a source turned off is a short (V_s)
   or an open (I_s). k1 = R2/(R1 + R2), k2 = R1 R2/(R1 + R2) Ω; the part from V_s is k1 V_s, the part from I_s is k2 I_s,
   v_a their sum (V); P = v_a²/R2 (W), and with both sources on the one-source powers and their sum (which is not P). The
   bar is v_a, BAR.len px for max(BAR.vMin, v_a), the part from V_s then the part from I_s. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab: k1, k2 (Ω), the two parts and v_a (V), and the powers (W). */
function labSolve(o) {
  const k1 = o.R2 / (o.R1 + o.R2), k2 = par(o.R1, o.R2), v1 = o.onV ? k1 * o.V : 0, v2 = o.onI ? k2 * o.I : 0, v = v1 + v2;
  return { k1: k1, k2: k2, v1: v1, v2: v2, v: v, P: v * v / o.R2, P1: v1 * v1 / o.R2, P2: v2 * v2 / o.R2 };
}
/** The live line (the page's): "k1 = R2/(R1 + R2) = …,  k2 = R1 × R2/(R1 + R2) = … Ω,  va = k1 × Vs + k2 × Is = … V". */
function labLine(o, s) {
  return ['k', H('sub', {}, ['1']), ' = ' + o.R2 + '/(' + o.R1 + ' + ' + o.R2 + ') = ' + num(s.k1, K_DP) + ',  k', H('sub', {}, ['2']),
    ' = ' + o.R1 + ' × ' + o.R2 + '/(' + o.R1 + ' + ' + o.R2 + ') = ' + fx(s.k2) + ' Ω,  v', H('sub', {}, ['a']),
    ' = ' + num(s.k1, K_DP) + ' × ' + (o.onV ? o.V : 0) + ' + ' + fx(s.k2) + ' × ' + (o.onI ? o.I : 0) + ' = ' + fx(s.v1) + ' + ' + fx(s.v2) + ' = ' + fx(s.v) + ' V'];
}
/** Draw the lab: slider readouts, the sources (on, or short and open), the parts, v_a, the powers, the bar, the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vIs', o.I + ' A'); $('Is').setAttribute('aria-valuetext', o.I + ' amperes');
  putText('vR1', o.R1 + ' Ω'); $('R1').setAttribute('aria-valuetext', o.R1 + ' ohms');
  putText('vR2', o.R2 + ' Ω'); $('R2').setAttribute('aria-valuetext', o.R2 + ' ohms');
  $('lvsOn').classList.toggle('away', !o.onV); $('lvsOff').classList.toggle('away', o.onV);
  $('lisOn').classList.toggle('away', !o.onI); $('lisOff').classList.toggle('away', o.onI);
  putText('lvsT', o.onV ? o.V + ' V' : ''); putText('lisT', o.onI ? o.I + ' A' : '');
  putText('lv1', 'from Vₛ: ' + fx(s.v1) + ' V'); putText('lv2', 'from Iₛ: ' + fx(s.v2) + ' V'); putText('lvt', 'vₐ = ' + fx(s.v) + ' V');
  putText('lp', 'power in R₂: ' + num(s.P, P_DP) + ' W');
  putText('lp2', o.onV && o.onI ? 'each alone: ' + num(s.P1, P_DP) + ' + ' + num(s.P2, P_DP) + ' = ' + num(s.P1 + s.P2, P_DP) + ' W' : '');
  const sc = BAR.len / Math.max(BAR.vMin, s.v);
  $('lb1').setAttribute('x', BAR.x0); $('lb1').setAttribute('width', (s.v1 * sc).toFixed(1));
  $('lb2').setAttribute('x', (BAR.x0 + s.v1 * sc).toFixed(1)); $('lb2').setAttribute('width', (s.v2 * sc).toFixed(1));
  setKids($('liveeq'), labLine(o, s));
  $('lslab').setAttribute('aria-label', 'Superposition lab: two sources, each on or off. ' + $('liveeq').textContent + '.');
}
/** Build the lab: the four sliders and the two switches. */
function lab() {
  [['Vs', 'V'], ['Is', 'I'], ['R1', 'R1'], ['R2', 'R2']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  [['onV', 'onV'], ['onI', 'onI']].forEach(function (q) {
    const cb = $(q[0]);
    cb.checked = LAB[q[1]];
    cb.addEventListener('change', function (e) { LAB[q[1]] = e.target.checked; labDraw(); });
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
    const lines = ['ECE 2003 · Linearity and Superposition ' + LECTURE_VERSION + ' · Experiments', '',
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
  /** v_a (V) of the slide 2 circuit: V through Ra to node a, I into node a, Rb to the bottom (nodal equation solved). */
  const node = function (V, I, Ra, Rb) { return (V / Ra + I) / (1 / Ra + 1 / Rb); };
  const P = SHOWN.pre;
  if (!at(node(12, 0, 4, 12), P.vs, 9) || !at(node(0, 2, 4, 12), P.is, 9) || !at(P.vs + P.is, P.va, 9)) fail('predict');
  const a = SHOWN.s1, px = function (i, v) { return [a.x0 + a.pxA * i, a.y0 - a.pxV * v]; };
  if (a.homog.some(function (q, k) { return !at(a.R * q[0], q[1], 9) || !at(px(q[0], q[1])[0], a.dots[k][0], 9) || !at(px(q[0], q[1])[1], a.dots[k][1], 9); })
    || !at(a.R * (a.add[0] + a.add[1]), a.add[2], 9) || !at(a.R * a.add[0] + a.R * a.add[1], a.add[2], 9)
    || !at((a.y0 - a.end[1]) / a.pxV / ((a.end[0] - a.x0) / a.pxA), a.R, 9) || !at(a.y0 - a.pxV * a.src, a.srcY, 9)) fail('slide 1');
  const b = SHOWN.s2, va2 = node(b.Vs, b.Is, b.R1, b.R2);
  if (!at(va2, b.va, 9) || !at((b.Vs - va2) / b.R1 + b.Is, va2 / b.R2, 9) || !at(b.Vs / b.R1 + b.Is, va2 / b.R1 + va2 / b.R2, 9) || !at(va2 / 3, b.third, 9)
    || !at(b.R2 / (b.R1 + b.R2), b.k1, 9) || !at(par(b.R1, b.R2), b.k2, 9) || !at(b.k1 * b.Vs, b.parts[0], 9) || !at(b.k2 * b.Is, b.parts[1], 9)
    || !at(b.parts[0] + b.parts[1], b.va, 9)) fail('slide 2');
  const c = SHOWN.s3, yeq = 1 / S3.R1 + 1 / S3.R2;
  if (!at(vdiv(S3.Vs, S3.R1, S3.R2), c.va1, 9) || !at(yeq, c.Yeq, 3) || !at(S3.Is / yeq, c.va2, 9) || !at(c.va1 + c.va2, c.va, 9)
    || !at(node(S3.Vs, S3.Is, S3.R1, S3.R2), c.va, 9) || !at(c.pxV * c.va1, c.bars[0], 9) || !at(c.pxV * c.va2, c.bars[1], 9)
    || !at(S3.Vs / (S3.R1 + S3.R2), c.dot.vs, 9) || !at(idiv(S3.Is, S3.R1, S3.R2), c.dot.r1, 9) || !at(idiv(S3.Is, S3.R2, S3.R1), c.dot.r2, 9)
    || !at(c.dot.r1 + c.dot.r2, S3.Is, 9)) fail('slide 3');
  const d = SHOWN.s4, i1b = -idiv(S3.Is, S3.R1, S3.R2), vt = node(S3.Vs, S3.Is, S3.R1, S3.R2);
  if (!at(S3.Vs / (S3.R1 + S3.R2), d.i1a, 9) || !at(i1b, d.i1b, 9) || !at(-i1b, d.split, 9) || !at(d.i1a + d.i1b, d.i1, 9) || !at((S3.Vs - vt) / S3.R1, d.i1, 9)
    || !at(vt * vt / S3.R2, d.P, 9) || !at(c.va1 * c.va1 / S3.R2, d.P1, 9) || !at(c.va2 * c.va2 / S3.R2, d.P2, 9) || !at(d.P1 + d.P2, d.Psum, 9)
    || !at(2 * c.va1 * c.va2 / S3.R2, d.cross, 9) || !at(d.Psum + d.cross, d.P, 9) || d.Psum === d.P
    || [d.P, d.P1, d.P2].some(function (p, k) { return !at(d.pxW * p, d.bars[k], 9); })) fail('slide 4');
  const W = SHOWN.worked, wv = function (V1, V2) { return (V1 / W.R1 + V2 / W.R2) / (1 / W.R1 + 1 / W.R2 + 1 / W.R3); };
  const w1 = vdiv(W.V1, W.R1, par(W.R2, W.R3)), w2 = vdiv(W.V2, W.R2, par(W.R1, W.R3)), wt = wv(W.V1, W.V2);
  if (!at(par(W.R2, W.R3), W.par23, 9) || !at(par(W.R1, W.R3), W.par13, 2) || !at(w1, W.va1, 9) || !at(w2, W.va2, 9) || !at(w1 + w2, W.va, 9) || !at(wt, W.va, 9)
    || !at((wt - W.V1) / W.R1, W.kcl[0], 9) || !at(wt / W.R3, W.kcl[1], 9) || !at((wt - W.V2) / W.R2, W.kcl[2], 9) || !at(W.kcl[0] + W.kcl[1] + W.kcl[2], 0, 9)
    || !at(2 * w2, W.doubled, 9) || !at(wv(W.V1, 2 * W.V2), W.vaDoubled, 9)) fail('worked example');
  const E = SHOWN.exit;
  if (!at(0.75 * 8 + 3 * 1, E.q1, 9) || !at(4 + (-1), E.q2, 9) || !at((3 + 1) * (3 + 1) * 2, E.q3, 9) || !at(node(24, 2, 4, 12), E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (V, I, R1, R2) { return labSolve({ V: V, I: I, R1: R1, R2: R2, onV: true, onI: true }); };
  const e1 = L(12, 2, 4, 12), e2 = L(24, 2, 4, 12), e4 = L(X.e4.V, X.e4.I, X.e4.R1, X.e4.R2);
  if (!at(e1.v1, X.e1.va1, 9) || !at(e1.v2, X.e1.va2, 9) || !at(e1.v, X.e1.va, 9)) fail('experiment 1');
  if (!at(e2.v1, X.e2.va1, 9) || !at(e2.v, X.e2.va, 9)) fail('experiment 2');
  if (!at(e1.P, X.e3.P, 9) || !at(e1.P1, X.e3.P1, 9) || !at(e1.P2, X.e3.P2, 9) || !at(e1.P1 + e1.P2, X.e3.sum, 9)) fail('experiment 3');
  if (!at(e4.v1, X.e4.va1, 9) || !at(e4.k2, X.e4.par, 9) || !at(e4.v2, X.e4.va2, 9) || !at(e4.v, X.e4.va, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
