/* C9 CIRCUIT ELEMENTS IN PARALLEL v2.0.10 (C9_Parallel/lecture.js)
   The page "Circuit Elements in Parallel: slide mockups" (106,444 bytes, SHA-256 699e2800…044710, version
   1797949260-ba05, approved by Doug for demo release, 22 Dec 2026): the opening, five teaching slides, a worked example,
   the summary with a checked exit ticket, the parallel-branches lab and four experiments with a worksheet. The page markup
   is C9_Parallel/body.html; this script runs each player and its staged parts, moves the charge dots through the parallel
   branches, solves the lab and keeps the worksheet. Built on shell v05 (its players and charge dots) and core v2 (its
   number format num, complex arithmetic and DOM helpers), as C8 Circuit Elements in Series v2.0.0.
   Model: ideal, linear, lumped elements and ideal sources (slide 5's real sources: 0.1 Ω inside each). Slide 3:
   L1 = 6 mH and L2 = 3 mH with a steady 6 V across them; C1 = 2 µF and C2 = 4 µF fully charged at 12 V. Slide 4 and the
   worked example: sinusoidal steady state at one ω (rad/s), phasors with the cosine reference, peak values. The lab: a DC
   source of 0 to 24 V across four resistors of 1 to 12 Ω in parallel. Voltages in V, currents in A, resistances and
   impedances in Ω, conductances, susceptances and admittances in ℧ (mhos), inductance in mH, capacitance in µF, charge
   in µC, angles in degrees.
   Sign conventions: passive sign convention, each branch current entering the + terminal of its element (+ at node a);
   KCL at node a: i − i1 − … − in = 0. Y = 1/Z = I/V = G + jB: Y_R = 1/R, Y_L = 1/(jωL) = −j/(ωL), Y_C = jωC; susceptance
   B_C counts plus and B_L minus. Charge dots move in the direction of the current. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
/* Charge dots (the page's paths): one path per branch, from the + terminal (or node a) along the top wire, down the
   branch and back along the bottom wire; the dots of branches that share a wire add there, as KCL says. The dots are the
   shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px per unit of the value I
   given here and no closer than 11 px (DOT_STYLE.colour). Slides 1 and 4 name no values: I = 1 for every branch. Slide 2
   and the lab: I = the branch current (A) / DOT_A, so 270 px divided by the current. Slide 3: the inductor branches at
   I = their rate of rise in kA/s (1 and 2); no path runs through a capacitor. Paths in px of each figure's 680-wide
   viewBox; from = the stage (from 1) at which the dots appear. */
const DOT_CLS = 'f-pur';                  /* the current's colour (red) */
const DOT_A = 3;                          /* A per dot unit on slide 2 and in the lab (270 px / i) */
/** The dot path of one parallel branch at x: from (x0, y0) up to the top wire yt, across, down to yb and back. */
function branchPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
const CHAINS = [
  { svg: 'par1', from: 4, I: [1, 1, 1, 1], paths: [180, 320, 460, 600].map(function (x) { return branchPath(40, 70, 70, x, 260, 260); }) },
  { svg: 'parr', from: 1, I: [6 / DOT_A, 4 / DOT_A, 3 / DOT_A, 2 / DOT_A], paths: [180, 320, 460, 600].map(function (x) { return branchPath(60, 141, 70, x, 260, 189); }) },
  { svg: 'par3', from: 1, I: [1, 2], paths: [120, 230].map(function (x) { return branchPath(30, 60, 60, x, 180, 180); }) },
  { svg: 'pary', from: 3, I: [1, 1, 1], paths: [100, 190, 280].map(function (x) { return branchPath(30, 60, 60, x, 180, 180); }) }
];
const LAB_X = [200, 330, 460, 590];       /* px: the lab's four branches */
/** The lab's dot path through branch x: + terminal (70, 154) up, across, down, back to the − terminal (70, 206). */
function labPath(x) { return branchPath(70, 154, 60, x, 200, 206); }
/* Lab: a source of 0 to 24 V across R1 to R4 of 1 to 12 Ω in parallel (the page's sliders); the bar under the circuit is
   the source current split into the four branch currents, drawn to scale. */
const LAB_DEF = { V: 12, R: [2, 3, 4, 6] };   /* V, Ω: as the lab opens */
const BAR = { x0: 130, w: 460 };          /* px: left end of the bar and its length for the whole source current */
const BAR_LABEL_MIN = 40;                 /* px: a part of the bar this narrow or narrower carries no label (the page's) */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. */
const SHOWN = {
  s2: { V: 12, R: [2, 3, 4, 6], i: [6, 4, 3, 2], I: 15, Geq: 1.25, Req: 0.8, two: [3, 6, 2] },
  s3: { V: 6, L1: 6, L2: 3, didt: [1000, 2000], sum: 3000, Leq: 2, VC: 12, C1: 2, C2: 4, q: [24, 48], qsum: 72, Ceq: 6 },
  s4: { y1: { re: 0.4, im: 0.3 }, y2: { re: 0, im: -0.5 }, y3: { re: 0.2, im: 1.0 }, yeq: { re: 0.6, im: 0.8, mag: 1, deg: 53.13 },
    mags: [0.5, 0.5, 1.02], zeq: { mag: 1, deg: -53.13 }, two: { z1: { re: 4, im: 0 }, z2: { re: 0, im: 4 }, zeq: { re: 2, im: 2 } }, pxMho: 240 },
  s5: { i1: 2, i2: 3, aid: 5, opp: 1, v1: 12, v2: 11, r: 0.1, circ: 5, term: 11.5 },
  worked: { W: 1000, R: 5, L: 4e-3, C: 400e-6, VS: 10, yr: 0.2, yl: -0.25, yc: 0.4, y: { re: 0.2, im: 0.15, mag: 0.25, deg: 36.87 }, i: { mag: 2.5, deg: 36.87 },
    ir: { mag: 2, deg: 0 }, il: { mag: 2.5, deg: -90 }, ic: { mag: 4, deg: 90 }, sum: { re: 2, im: 1.5 }, peaks: 8.5, lead: 36.87, pxA: 50, aside: 8 },
  pre: { C1: 2, C2: 4, V: 12, qBig: 48 },
  exit: { q1: 2, q2: 6, q3: 1, q4: 0.5 },
  exp: { e1: { i4: [1, 3], i: [4, 6] }, e2: { Geq: 0.5, Req: 2, i: 6, ik: 1.5 }, e3: { ik: [6, 4, 3, 2], i: 15, Geq: 1.25 }, e4: { R4: 8, Geq: 0.5 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C9-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C9_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Kirchhoff', 'Kelvin', 'Heaviside', 'Parallel'],
  s1: ['Definition', 'KVL loop 1', 'Same v', 'Signs', 'KCL', 'Currents sum'],
  s2: ['Same v', 'iₖ = vGₖ', 'KCL', 'G_eq', 'R_eq', 'Two in parallel'],
  s3: ['Own di/dt', '1/L adds', 'Same v', 'q = Cv', 'Charges sum', 'One rule'],
  s4: ['Each Y', 'One V', 'Iₖ = YₖV', 'Y_eq', 'Tip to tail', 'Parts add', 'In Z', 'Two Z'],
  s5: ['I adds', 'Signs', 'One source', 'V matches', 'Unequal', 'Real sources'],
  s6: ['Each Y', 'Y adds', 'I', 'I_R, I_L, I_C', 'KCL', 'Phase']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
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
/** The players of slides 1 to 6, each figure's dots following its slide's stage. */
function slides() {
  const show = CHAINS.map(chain);
  staged('s1', 1, show[0]);
  staged('s2', 2, show[1]);
  staged('s3', 3, show[2]);
  staged('s4', 4, show[3]);
  staged('s5', 5);
  staged('s6', 6);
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
/* A source V (V) across R1 to R4 (Ω) in parallel: G_k = 1/R_k (℧), G_eq = ΣG_k, i_k = V G_k, i = V G_eq. The bar under
   the circuit is the source current, BAR.w px long, split into the four branch currents (all in the current's colour,
   parted by gaps); a part BAR_LABEL_MIN px wide or narrower carries no label, and the live line gives every current. At
   0 V no current flows and the bar is empty. The dots of each branch follow its current. */
const LAB = { V: LAB_DEF.V, R: LAB_DEF.R.slice() };
let labFlows = [];
/** Solve the lab: the conductances (℧), G_eq (℧), the branch currents (A), i = V G_eq (A) and the sum of the currents. */
function labSolve(o) {
  const G = o.R.map(function (r) { return 1 / r; }), Gq = sum(G), ik = G.map(function (g) { return o.V * g; });
  return { G: G, Gq: Gq, ik: ik, i: o.V * Gq, sum: sum(ik) };
}
/** The live line (the page's): "G_eq = 1/R1 + … = … ℧,  i = V × G_eq = … A,  i1 + … + i4 = … A". */
function labLine(o, s) {
  return ['G', H('sub', {}, ['eq']), ' = ' + o.R.map(function (r) { return '1/' + r; }).join(' + ') + ' = ' + fx(s.Gq) + ' ℧,  i = ' + o.V + ' × ' + fx(s.Gq) + ' = ' + fx(s.i) + ' A,  '
    + s.ik.map(fx).join(' + ') + ' = ' + fx(s.sum) + ' A'];
}
/** Draw the lab: slider readouts, the bar and its labels, the current line, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts'); putText('lvs', o.V + ' V');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.ik.forEach(function (c, k) {
    const w = s.i > 0 ? BAR.w * c / s.i : 0, r = $('lb' + k), t = $('lt' + k);
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', Math.max(0, w).toFixed(1));
    t.setAttribute('x', (x + w / 2).toFixed(1)); putText('lt' + k, w > BAR_LABEL_MIN ? fx(c) + ' A' : '');
    x += w;
  });
  putText('li', 'v = ' + o.V + ' V across every resistor; i = ' + fx(s.i) + ' A');
  setKids($('liveeq'), labLine(o, s));
  $('labpar').setAttribute('aria-label', 'Four resistors in parallel. ' + $('liveeq').textContent);
  labFlows.forEach(function (f, k) { f.set(s.ik[k] / DOT_A); });
}
/** Build the lab: the dots and the five sliders. */
function lab() {
  const layer = $('labpar').querySelector('.flowlayer');
  labFlows = LAB_X.map(function (x) { return Flow(layer, labPath(x), 0, DOT_STYLE.colour, DOT_CLS); });
  $('Vs').value = LAB.V;
  $('Vs').addEventListener('input', function (e) { LAB.V = +e.target.value; labDraw(); });
  [0, 1, 2, 3].forEach(function (k) {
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
    const lines = ['ECE 2003 · Circuit Elements in Parallel ' + LECTURE_VERSION + ' · Experiments', '',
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
  const pol = function (z, n, what) { if (!at(cAbs(z), n.mag, 9) || !at(Math.atan2(z.im, z.re) / DEG, n.deg, 2)) fail(what); };
  const a = SHOWN.s2, i2 = a.R.map(function (r) { return a.V / r; });
  if (i2.some(function (x, k) { return !at(x, a.i[k], 9); }) || !at(sum(i2), a.I, 9)) fail('slide 2 currents');
  const g = sum(a.R.map(function (r) { return 1 / r; }));
  if (!at(g, a.Geq, 9) || !at(1 / g, a.Req, 9) || !at(a.V * g, a.I, 9) || !at(a.two[0] * a.two[1] / (a.two[0] + a.two[1]), a.two[2], 9)) fail('slide 2 G_eq, R_eq');
  const b = SHOWN.s3, r1 = b.V / (b.L1 * 1e-3), r2 = b.V / (b.L2 * 1e-3), leq = 1 / (1 / b.L1 + 1 / b.L2);
  if (!at(r1, b.didt[0], 9) || !at(r2, b.didt[1], 9) || !at(r1 + r2, b.sum, 9) || !at(leq, b.Leq, 9) || !at(b.V / (leq * 1e-3), b.sum, 9)) fail('slide 3 inductors');
  if (!at(b.C1 * b.VC, b.q[0], 9) || !at(b.C2 * b.VC, b.q[1], 9) || !at(b.q[0] + b.q[1], b.qsum, 9) || !at(b.C1 + b.C2, b.Ceq, 9) || !at(b.Ceq * b.VC, b.qsum, 9)) fail('slide 3 capacitors');
  const c = SHOWN.s4, ys = [c.y1, c.y2, c.y3].map(function (y) { return cx(y.re, y.im); }), yeq = ys.reduce(cAdd, cx(0, 0));
  if (!at(yeq.re, c.yeq.re, 9) || !at(yeq.im, c.yeq.im, 9)) fail('slide 4 Y_eq');
  pol(yeq, c.yeq, 'slide 4 Y_eq polar');
  ys.forEach(function (y, k) { if (!at(cAbs(y), c.mags[k], 2)) fail('slide 4 |Y' + (k + 1) + '|'); });
  pol(cDiv(cx(1, 0), yeq), c.zeq, 'slide 4 Z_eq');
  const t = c.two, z1 = cx(t.z1.re, t.z1.im), z2 = cx(t.z2.re, t.z2.im), zp = cDiv(cMul(z1, z2), cAdd(z1, z2));
  if (!at(zp.re, t.zeq.re, 9) || !at(zp.im, t.zeq.im, 9)) fail('slide 4 two impedances');
  const d = SHOWN.s5, circ = (d.v1 - d.v2) / (2 * d.r);
  if (d.i1 + d.i2 !== d.aid || d.i2 - d.i1 !== d.opp || !at(circ, d.circ, 9) || !at(d.v1 - circ * d.r, d.term, 9) || !at(d.v2 + circ * d.r, d.term, 9)) fail('slide 5');
  const W = SHOWN.worked, yr = cx(1 / W.R, 0), yl = cDiv(cx(1, 0), cx(0, W.W * W.L)), yc = cx(0, W.W * W.C);
  if (!at(yr.re, W.yr, 9) || !at(yl.im, W.yl, 9) || !at(yl.re, 0, 9) || !at(yc.im, W.yc, 9)) fail('worked admittances');
  const y = cAdd(cAdd(yr, yl), yc), vs = cx(W.VS, 0), i = cMul(y, vs), br = [yr, yl, yc].map(function (e) { return cMul(e, vs); });
  pol(y, W.y, 'worked Y'); pol(i, W.i, 'worked I'); pol(br[0], W.ir, 'worked I_R'); pol(br[1], W.il, 'worked I_L'); pol(br[2], W.ic, 'worked I_C');
  const tot = br.reduce(cAdd, cx(0, 0));
  if (!at(tot.re, W.sum.re, 9) || !at(tot.im, W.sum.im, 9) || !at(cAbs(cSub(tot, i)), 0, 9) || !at(W.ir.mag + W.il.mag + W.ic.mag, W.peaks, 9) || !at(Math.atan2(i.im, i.re) / DEG, W.lead, 2)) fail('worked KCL');
  const P = SHOWN.pre;
  if (!at(P.C2 * P.V, P.qBig, 9) || P.C2 <= P.C1) fail('predict');
  const E = SHOWN.exit;
  if (!at(3 * 6 / (3 + 6), E.q1, 9) || 2 + 4 !== E.q2 || 3 - 2 !== E.q3 || !at(Math.hypot(0.3, 0.6 - 0.2), E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (V, R) { return labSolve({ V: V, R: R }); };
  const e1a = L(12, [12, 12, 12, 12]), e1b = L(12, [12, 12, 12, 4]), e2 = L(12, [8, 8, 8, 8]), e3 = L(12, [2, 3, 4, 6]), e4 = L(24, [6, 8, 12, X.e4.R4]);
  if (!at(e1a.ik[3], X.e1.i4[0], 9) || !at(e1b.ik[3], X.e1.i4[1], 9) || !at(e1b.ik[0], 1, 9) || !at(e1a.i, X.e1.i[0], 9) || !at(e1b.i, X.e1.i[1], 9)) fail('experiment 1');
  if (!at(e2.Gq, X.e2.Geq, 9) || !at(1 / e2.Gq, X.e2.Req, 9) || !at(e2.i, X.e2.i, 9) || !at(e2.ik[0], X.e2.ik, 9)) fail('experiment 2');
  if (e3.ik.some(function (x, k) { return !at(x, X.e3.ik[k], 9); }) || !at(e3.sum, X.e3.i, 9) || !at(e3.Gq, X.e3.Geq, 9)) fail('experiment 3');
  if (!at(e4.i, 12, 9) || !at(e4.Gq, X.e4.Geq, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
