/* C12 CURRENT DIVISION v2.0.1 (C12_CurrentDivision/lecture.js)
   The page "Current Division: slide mockups" (94,033 bytes, SHA-256 38b66822…9d7a72, version 1797960014-7f61, approved
   by Doug, "exactly as it is", 22 Dec 2026): the opening, three teaching slides, a worked example, the two-element special
   case, the summary with a checked exit ticket, the current divider explorer lab and four experiments with a worksheet.
   The page markup is C12_CurrentDivision/body.html; this script runs each player and its staged parts, moves the charge
   dots through the parallel branches, solves the lab and keeps the worksheet. Built on shell v05 (its players and charge
   dots) and core v2 (its number format num, complex arithmetic and DOM helpers), as C11 Voltage Division v2.0.0.
   Model: ideal, linear, lumped elements, an ideal current source and an ideal meter movement with fixed resistance.
   Slide 2, the worked example and slide 5's last stage: sinusoidal steady state at one ω, phasors with the cosine
   reference, peak values. The lab: a DC current source of 0 to 24 A feeding three resistors of 1 to 20 Ω in parallel.
   Currents in A (mA on slide 3), voltages in V (mV on slide 3), resistances and impedances in Ω, conductances and
   admittances in ℧ (mhos), angles in degrees.
   Sign conventions: passive sign convention, each branch current entering the + terminal of its element at node a; KCL at
   node a: i_s = i1 + i2 + i3; KVL round the loop through two branches: v1 − v2 = 0. Y = 1/Z = I/V: Y_R = 1/R = G,
   Y_L = −j/(ωL), Y_C = jωC. Current division: i_k = (Y_k/Y_eq) i_s with Y_eq = ΣY_k; for two resistors
   i1 = R2 i_s/(R1 + R2). Charge dots move in the direction of the current. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
/* Charge dots (the page's paths): one path per branch, from the source's arrow end (or node a) along the top wire, down
   the branch and back along the bottom wire to the source; the dots of branches that share a wire add there, as KCL says.
   The dots are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px divided
   by the value I given here and no closer than 11 px (DOT_STYLE.colour). Slide 1, slide 5 and the lab: I = the branch
   current (A) / DOT_A, so 270 px divided by the current. Slide 2 names no DC values: I = 1 in each branch (90 px), the
   reference direction of each phasor current. Paths in px of each figure's 680-wide viewBox; from = the stage (from 1) at
   which the dots appear (the page's). */
const DOT_CLS = 'f-pur';                  /* the current's colour (red) */
const DOT_A = 3;                          /* A per dot unit on slides 1 and 5 and in the lab (270 px / i) */
/** The dot path of one parallel branch at x: from (x0, y0) up to the top wire yt, across, down to yb and back to (x0, y1). */
function branchPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
const CHAINS = [
  { svg: 'cd1', from: 3, I: [6 / DOT_A, 4 / DOT_A, 2 / DOT_A], paths: [260, 400, 540].map(function (x) { return branchPath(110, 101, 50, x, 200, 149); }) },
  { svg: 'cd2', from: 1, I: [1, 1], paths: [170, 270].map(function (x) { return branchPath(50, 86, 40, x, 180, 134); }) },
  { svg: 'cd5', from: 3, I: [3 / DOT_A, 6 / DOT_A], paths: [320, 480].map(function (x) { return branchPath(100, 126, 50, x, 250, 174); }) }
];
const LAB_X = [250, 390, 530];            /* px: the lab's three branches */
/** The lab's dot path through branch x: from the source's arrow end (90, 106) up, across, down, back to (90, 154). */
function labPath(x) { return branchPath(90, 106, 60, x, 210, 154); }
/* Lab: a current source of 0 to 24 A feeding R1 to R3 of 1 to 20 Ω in parallel (the page's sliders); the bar under the
   circuit is the source current split into the three branch currents, drawn to scale. */
const LAB_DEF = { I: 12, R: [2, 3, 6] };  /* A, Ω: as the lab opens */
const BAR = { x0: 160, w: 440 };          /* px: left end of the bar and its length for the whole source current */
const BAR_LABEL_MIN = 60;                 /* px: a part this wide or narrower carries no value or percentage */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
const Y_DP = 3;                           /* decimals of an admittance in the live line (the page's f3) */
const PCT = 100;                          /* per cent per unit share */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints (magnitudes at three significant figures). Complex values as { re, im }; polar as
   { mag, deg }. */
const SHOWN = {
  pre: { I: 12, R: [2, 3, 6], Y: 0.5, Yeq: 1, i: 6 },
  s1: { I: 12, R: [2, 3, 6], Y: [0.5, 0.333, 0.167], Yeq: 1, v: 12, i: [6, 4, 2], ratio: 1.5 },
  s2: { IS: 10, yr: { re: 0.25, im: 0 }, yl: { re: 0, im: -0.25 }, yeq: { mag: 0.354, deg: -45 }, v: { mag: 28.3, deg: 45 },
    ir: { mag: 7.07, deg: 45, re: 5, im: 5 }, il: { mag: 7.07, deg: -45, re: 5, im: -5 }, mags: 14.1, lag: 90,
    rlc: { IS: 1, y: [{ re: 0.1, im: 0 }, { re: 0, im: -0.5 }, { re: 0, im: 0.4 }], yeq: { re: 0.1, im: -0.1, mag: 0.141, deg: -45 }, v: 7.07, il: 3.54 }, pxA: 20 },
  s3: { Rm: 50, im: 1e-3, i: 1, Gm: 0.02, k: 999, Gsh: 19.98, Rsh: 0.0501, vmV: 50, ishmA: 999, pct: 99.9, frac: 1000 },
  worked: { IS: 10, yr: { re: 0.25, im: 0 }, zc: { re: 0, im: -3 }, yc: { re: 0, im: 0.333 }, yeq: { mag: 0.417, deg: 53.13 },
    ir: { mag: 6, deg: -53.13, re: 3.6, im: -4.8 }, ic: { mag: 8, deg: 36.87, re: 6.4, im: 4.8 }, mags: 14, v: { mag: 24, deg: -53.13 }, leadC: 90, leadS: 53.13, pxA: 20 },
  s5: { I: 9, R1: 6, R2: 3, v: 18, i1: 3, i2: 6, z: { IS: 10, z1: { re: 4, im: 0 }, z2: { re: 0, im: -3 }, i1: { mag: 6, deg: -53.13 } } },
  exit: { q1: 9, q2: 6, q3: 1, q4: 8 },
  exp: { e1: { i: 4 }, e2: { Y: [0.1, 0.2, 0.1], Yeq: 0.4, i: [3, 6, 3] }, e3: { i: [6, 3, 3], ratio: 2, half: [3, 1.5, 1.5] }, e4: { R2: 3 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C12-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C12_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Kirchhoff', 'Kelvin', 'Current division'],
  s1: ['Divider', 'KVL', 'KCL at a', 'Ohm’s law', 'Division', 'Shares', 'Sums'],
  s2: ['Same derivation', 'Y_eq', 'I_R', 'I_L', 'Tip to tail', 'More than I_s'],
  s3: ['Meter', 'Shunt', 'Divide', 'Solve', 'Check', 'Why'],
  s4: ['Y_eq', 'I_R', 'I_C', 'KCL check', 'Magnitudes', 'Phase'],
  s5: ['Two elements', 'KVL', 'KCL at a', 'Ohm’s law', 'Division', 'Slide 1 form', 'Numbers', 'Impedances']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** An admittance in the live line: Y_DP decimals (the page's f3). */
function f3(x) { return num(x, Y_DP); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
/** Current division: the current (A) of the branch of admittance Yk (℧) among admittances Y (℧) fed by i (A). */
function divide(Yk, Y, i) { return Yk * i / sum(Y); }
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
/** The dots of one figure: a Flow per branch in the figure's flow layer, shown from the figure's first stage. */
function chain(c) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts, k) { return Flow(layer, pts, c.I[k], DOT_STYLE.colour, DOT_CLS); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
/** The players of slides 1 to 5 and the worked example, each figure's dots following its slide's stage. */
function slides() {
  const show = CHAINS.map(chain);
  staged('s1', 1, show[0]);
  staged('s2', 2, show[1]);
  staged('s3', 3);
  staged('s4', 4);
  staged('s5', 5, show[2]);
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
/* A current source I (A) feeding R1 to R3 (Ω) in parallel: Y_k = 1/R_k (℧), Y_eq = ΣY_k, v = I/Y_eq (V),
   i_k = (Y_k/Y_eq) I (A). The bar under the circuit is the source current, BAR.w px long, split into the three branch
   currents, each Y_k/Y_eq of it (all in the current's colour, parted by gaps); a part BAR_LABEL_MIN px wide or narrower
   carries no value or percentage, and the live line gives every current. At 0 A the parts keep their fractions and every
   current reads 0. The dots in each branch follow its current. */
const LAB = { I: LAB_DEF.I, R: LAB_DEF.R.slice() };
let labFlows = [];
/** Solve the lab: the admittances (℧), Y_eq (℧), v (V), the three currents (A) and their sum (A). */
function labSolve(o) {
  const Y = o.R.map(function (r) { return 1 / r; }), Yq = sum(Y);
  const i = Y.map(function (y) { return divide(y, Y, o.I); });
  return { Y: Y, Yq: Yq, v: o.I / Yq, i: i, sum: sum(i) };
}
/** The live line (the page's): "Y_eq = Y1 + Y2 + Y3 = … ℧,  v = … V,  i_1 = (Y1/Y_eq) × I = … A, …,  sum … A". */
function labLine(o, s) {
  const out = ['Y', H('sub', {}, ['eq']), ' = ' + s.Y.map(f3).join(' + ') + ' = ' + f3(s.Yq) + ' ℧,  v = ' + o.I + ' / ' + f3(s.Yq) + ' = ' + fx(s.v) + ' V'];
  s.i.forEach(function (ik, k) { out.push(',  i', H('sub', {}, [String(k + 1)]), ' = (' + f3(s.Y[k]) + '/' + f3(s.Yq) + ') × ' + o.I + ' = ' + fx(ik) + ' A'); });
  out.push(',  sum ' + fx(s.sum) + ' A');
  return out;
}
/** Draw the lab: slider readouts, the bar with its values and percentages, the voltage, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vIs', o.I + ' A'); $('Is').setAttribute('aria-valuetext', o.I + ' amperes'); putText('lis', o.I + ' A');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.i.forEach(function (ik, k) {
    const w = BAR.w * s.Y[k] / s.Yq, wide = w > BAR_LABEL_MIN, mid = (x + w / 2).toFixed(1);
    $('lb' + k).setAttribute('x', x.toFixed(1)); $('lb' + k).setAttribute('width', w.toFixed(1));
    $('lt' + k).setAttribute('x', mid); putText('lt' + k, wide ? fx(ik) + ' A' : '');
    $('lf' + k).setAttribute('x', mid); putText('lf' + k, wide ? Math.round(PCT * s.Y[k] / s.Yq) + '%' : '');
    x += w;
  });
  putText('lv', 'v = ' + fx(s.v) + ' V');
  setKids($('liveeq'), labLine(o, s));
  $('cdlab').setAttribute('aria-label', 'A three-branch current divider. ' + $('liveeq').textContent + '.');
  labFlows.forEach(function (f, k) { f.set(s.i[k] / DOT_A); });
}
/** Build the lab: the dots and the four sliders. */
function lab() {
  const layer = $('cdlab').querySelector('.flowlayer');
  labFlows = LAB_X.map(function (x) { return Flow(layer, labPath(x), 0, DOT_STYLE.colour, DOT_CLS); });
  $('Is').value = LAB.I;
  $('Is').addEventListener('input', function (e) { LAB.I = +e.target.value; labDraw(); });
  [0, 1, 2].forEach(function (k) {
    const sl = $('R' + (k + 1));
    sl.value = LAB.R[k];
    sl.addEventListener('input', function (e) { LAB.R[k] = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Current Division ' + LECTURE_VERSION + ' · Experiments', '',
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
  const sig3 = function (x, y) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y))) - 2) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const z = function (o) { return cx(o.re, o.im); };
  const ang = function (p) { return Math.atan2(p.im, p.re) / DEG; };
  const pol = function (p, n, what) { if (!sig3(cAbs(p), n.mag) || !at(ang(p), n.deg, 2)) fail(what); };
  const rect = function (p, n, what) { if (!at(p.re, n.re, 9) || !at(p.im, n.im, 9)) fail(what); };
  const G = function (R) { return R.map(function (r) { return 1 / r; }); };
  const P = SHOWN.pre;
  if (!at(divide(1 / P.R[0], G(P.R), P.I), P.i, 9) || !at(1 / P.R[0], P.Y, 9) || !at(sum(G(P.R)), P.Yeq, 9)) fail('predict');
  const a = SHOWN.s1, y1 = G(a.R);
  if (y1.some(function (y, k) { return !at(y, a.Y[k], 3); }) || !at(sum(y1), a.Yeq, 9) || !at(a.I / sum(y1), a.v, 9)
    || y1.some(function (y, k) { return !at(divide(y, y1, a.I), a.i[k], 9) || !at(y * a.v, a.i[k], 9); }) || !at(sum(a.i), a.I, 9) || !at(y1[0] / y1[1], a.ratio, 9)) fail('slide 1');
  const b = SHOWN.s2, is2 = cx(b.IS, 0), yq2 = cAdd(z(b.yr), z(b.yl)), v2 = cDiv(is2, yq2), ir2 = cMul(z(b.yr), v2), il2 = cMul(z(b.yl), v2);
  if (!at(z(b.yr).re, 1 / 4, 9) || !at(z(b.yl).im, -1 / 4, 9)) fail('slide 2 admittances of 4 Ω and j4 Ω');
  pol(yq2, b.yeq, 'slide 2 Y_eq'); pol(v2, b.v, 'slide 2 V'); pol(ir2, b.ir, 'slide 2 I_R'); rect(ir2, b.ir, 'slide 2 I_R parts');
  pol(il2, b.il, 'slide 2 I_L'); rect(il2, b.il, 'slide 2 I_L parts'); rect(cAdd(ir2, il2), { re: b.IS, im: 0 }, 'slide 2 KCL');
  pol(cDiv(cMul(z(b.yr), is2), yq2), b.ir, 'slide 2 I_R by division');
  if (!sig3(cAbs(ir2) + cAbs(il2), b.mags) || !at(ang(v2) - ang(il2), b.lag, 9)) fail('slide 2 magnitudes and lag');
  const q = b.rlc, yq = q.y.reduce(function (s, y) { return cAdd(s, z(y)); }, cx(0, 0)), vq = cDiv(cx(q.IS, 0), yq);
  rect(yq, q.yeq, 'slide 2 RLC Y_eq'); pol(yq, q.yeq, 'slide 2 RLC Y_eq polar');
  if (!sig3(cAbs(vq), q.v) || !sig3(cAbs(cMul(z(q.y[1]), vq)), q.il) || q.il <= q.IS) fail('slide 2 RLC |I_L|');
  const c = SHOWN.s3, gsh = c.Gm * (c.i - c.im) / c.im;
  if (!at(1 / c.Rm, c.Gm, 9) || !at((c.i - c.im) / c.im, c.k, 9) || !at(gsh, c.Gsh, 9) || !at(1 / gsh, c.Rsh, 4) || !at(c.Rm * c.im * 1000, c.vmV, 9)
    || !at(c.Rm * c.im / (1 / gsh) * 1000, c.ishmA, 9) || !at(c.im * 1000 + c.ishmA, c.i * 1000, 9) || !at(divide(c.Gm, [c.Gm, gsh], c.i), c.im, 9)
    || !at(PCT * (1 - c.im / c.i), c.pct, 9) || !at(c.i / c.im, c.frac, 9)) fail('slide 3');
  const W = SHOWN.worked, iw = cx(W.IS, 0), yc = cDiv(cx(1, 0), z(W.zc)), yqw = cAdd(z(W.yr), yc);
  rect(yc, { re: 0, im: 1 / 3 }, 'worked Y_C'); if (!at(yc.im, W.yc.im, 3)) fail('worked Y_C shown');
  pol(yqw, W.yeq, 'worked Y_eq');
  const irw = cDiv(cMul(z(W.yr), iw), yqw), icw = cDiv(cMul(yc, iw), yqw), vw = cDiv(iw, yqw);
  pol(irw, W.ir, 'worked I_R'); rect(irw, W.ir, 'worked I_R parts'); pol(icw, W.ic, 'worked I_C'); rect(icw, W.ic, 'worked I_C parts');
  rect(cAdd(irw, icw), { re: W.IS, im: 0 }, 'worked KCL'); pol(vw, W.v, 'worked V');
  if (!at(cAbs(irw) + cAbs(icw), W.mags, 9) || !at(ang(icw) - ang(vw), W.leadC, 9) || !at(-ang(vw), W.leadS, 2)) fail('worked magnitudes and phase');
  const T = SHOWN.s5, Z = T.z;
  if (!at(T.I * T.R1 * T.R2 / (T.R1 + T.R2), T.v, 9) || !at(T.R2 * T.I / (T.R1 + T.R2), T.i1, 9) || !at(T.R1 * T.I / (T.R1 + T.R2), T.i2, 9)
    || !at(divide(1 / T.R1, G([T.R1, T.R2]), T.I), T.i1, 9) || !at(T.i1 + T.i2, T.I, 9)) fail('slide 5');
  const zi = cDiv(cMul(z(Z.z2), cx(Z.IS, 0)), cAdd(z(Z.z1), z(Z.z2)));
  pol(zi, Z.i1, 'slide 5 two impedances'); pol(zi, W.ir, 'slide 5 against the worked example');
  const E = SHOWN.exit;
  if (!at(divide(1 / 4, G([4, 12]), 12), E.q1, 9) || !at(divide(3, [2, 3, 5], 20), E.q2, 9) || !at(1 / (0.01 * (0.101 - 0.001) / 0.001), E.q3, 9)
    || !at(cAbs(cDiv(cMul(cx(0, 4), cx(10, 0)), cx(3, 4))), E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (I, R) { return labSolve({ I: I, R: R }); };
  const e1 = L(12, [10, 10, 10]), e2 = L(12, [10, 5, 10]), e3 = L(12, [2, 4, 4]), e3b = L(6, [2, 4, 4]), e4 = L(12, [6, X.e4.R2, 6]);
  if (e1.i.some(function (x) { return !at(x, X.e1.i, 9); })) fail('experiment 1');
  if (!at(e2.Yq, X.e2.Yeq, 9) || e2.Y.some(function (x, k) { return !at(x, X.e2.Y[k], 9); }) || e2.i.some(function (x, k) { return !at(x, X.e2.i[k], 9); })) fail('experiment 2');
  if (e3.i.some(function (x, k) { return !at(x, X.e3.i[k], 9); }) || e3b.i.some(function (x, k) { return !at(x, X.e3.half[k], 9); })
    || !at(e3.i[0] / e3.i[1], X.e3.ratio, 9) || !at(e3b.i[0] / e3b.i[1], X.e3.ratio, 9)) fail('experiment 3');
  if (!at(e4.i[1], 6, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
