/* C8 CIRCUIT ELEMENTS IN SERIES v2.0.12 (C8_Series/lecture.js)
   The page "Circuit Elements in Series: slide mockups" (92,898 bytes, SHA-256 1aefefad…f6b70b, version 1797948839-560b,
   approved by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with
   a checked exit ticket, the series-chain lab and four experiments with a worksheet. The page markup is
   C8_Series/body.html; this script runs each player and its staged parts, moves the charge dots on the series chains,
   solves the lab and keeps the worksheet. Built on shell v05 (its players and charge dots) and core v2 (its number format
   num and DOM helpers), as C7 Resistors, Capacitors and Inductors v2.0.1.
   Model: ideal, linear, lumped elements and ideal sources. Slide 2: L1 = 2 mH and L2 = 4 mH with di/dt = 1000 A/s;
   C1 = 6 µF and C2 = 3 µF across 12 V, charged from zero. Slide 3 and the worked example: sinusoidal steady state at one
   ω (rad/s), phasors with the cosine reference, peak values. The lab: a DC source of 0 to 24 V across four resistors of
   0 to 10 Ω. Voltages in V, currents in A, resistances and impedances in Ω, inductance in mH, capacitance in µF, charge
   in µC, angles in degrees.
   Sign conventions: passive sign convention, the current entering the + terminal of each element; KVL around the loop
   from a through the elements to b and back across v: −v + v1 + … + vn = 0. Z = V/I: Z_R = R, Z_L = jωL,
   Z_C = 1/(jωC) = −j/(ωC). Charge dots move in the direction of the current. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
/* Charge dots (the page's): one path per chain, from the stage at which they start (1 = from the first stage). The dots
   are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px per A of the
   chain's current and no closer than 11 px (DOT_STYLE.colour). On slide 2 the capacitor chain is three wire runs that end
   at the plates: no charge crosses the dielectric. Paths in px of each figure's 680-wide viewBox. */
const DOT_CLS = 'f-pur';                  /* the current's colour (red) */
const CHAINS = [
  { svg: 'ser1', from: 3, I: 1, paths: [[[40, 130], [640, 130]]] },
  { svg: 'ser3', from: 1, I: 1, paths: [[[30, 100], [310, 100]], [[370, 100], [442, 100]], [[458, 100], [552, 100]], [[568, 100], [650, 100]]] },
  { svg: 'serz', from: 2, I: 1, paths: [[[30, 110], [330, 110]]] }
];
const LAB_PATH = [[70, 154], [70, 70], [620, 70], [620, 270], [70, 270], [70, 206]];   /* + terminal round to − terminal */
/* Lab: a source of 0 to 24 V across R1 to R4 of 0 to 10 Ω (the page's sliders); the bar under the chain is the source
   voltage split into the four resistor voltages, drawn to scale. */
const LAB_DEF = { V: 12, R: [2, 3, 4, 3] };   /* V, Ω: as the lab opens */
const BAR = { x0: 130, w: 460 };          /* px: left end of the bar and its length for the whole source voltage */
const BAR_LABEL_MIN = 34;                 /* px: a part of the bar narrower than this carries no label */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. */
const SHOWN = {
  s2: { L1: 2, L2: 4, didt: 1000, vL1: 2, vL2: 4, Leq: 6, C1: 6, C2: 3, V: 12, q: 24, vC1: 4, vC2: 8, Ceq: 2 },
  s3: { z1: { re: 4, im: 3 }, z2: { re: 0, im: -5 }, z3: { re: 2, im: 10 }, zeq: { re: 6, im: 8, mag: 10, deg: 53.13 }, mags: [5, 5, 10.2], pxOhm: 24 },
  s4: { v1: 9, v2: 3, aid: 12, opp: 6, i1: 2, i2: 2, i2bad: 3 },
  worked: { W: 1000, R: 6, L: 16e-3, C: 125e-6, XL: 16, XC: 8, VS: 10, z: { re: 6, im: 8, mag: 10, deg: 53.13 }, i: { mag: 1, deg: -53.13 },
    vr: { mag: 6, deg: -53.13, re: 3.6, im: -4.8 }, vl: { mag: 16, deg: 36.87, re: 12.8, im: 9.6 }, vc: { mag: 8, deg: -143.13, re: -6.4, im: -4.8 },
    peaks: 30, lag: 53.13, pxV: 18 },
  pre: { C1: 6, C2: 3, V: 12, vBig: 8 },
  exit: { q1: 10, q2: 2, q3: 6, q4: 5 },
  exp: { e1: { Req: [12, 15], i: [1, 0.8], v2: 4.8, v: 2.4 }, e2: { i: 1.33, v: 4 }, e3: { Req: 9, i: 2, v: [2, 4, 6, 6] }, e4: { Req: 16, R4: 4, v4: 6 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C8-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C8_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Volta', 'Ohm', 'Kirchhoff', 'Series'],
  s1: ['Definition', 'KCL node 1', 'Same i', 'Not series', 'Signs', 'KVL', 'Voltages sum', 'R_eq'],
  s2: ['Same di/dt', 'L adds', 'Same q', 'v = q/C', '1/C adds', 'One rule'],
  s3: ['Each Z', 'One I', 'Vₖ = ZₖI', 'Z_eq', 'Tip to tail', 'Parts add'],
  s4: ['V adds', 'Signs', 'One source', 'I matches', 'Unequal', 'The rule'],
  s5: ['Each Z', 'Z adds', 'I', 'V_R, V_L, V_C', 'KVL', 'Phase']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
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
/** The dots of one chain: a Flow per path in the figure's flow layer, shown from the chain's first stage. */
function chain(c) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts) { return Flow(layer, pts, c.I, DOT_STYLE.colour, DOT_CLS); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
/** The players of slides 1 to 5, each chain's dots following its slide's stage. */
function slides() {
  const show = CHAINS.map(chain);
  staged('s1', 1, show[0]);
  staged('s2', 2, show[1]);
  staged('s3', 3, show[2]);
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
/* A source V (V) across R1 to R4 (Ω) in series: R_eq = ΣR_k, i = V/R_eq, v_k = i R_k. The bar under the chain is the
   source voltage, BAR.w px long, split into the four resistor voltages (all in the voltage's colour, parted by gaps); a
   part narrower than BAR_LABEL_MIN px carries no label, and the live line gives every voltage. Every resistor at 0 Ω
   shorts the source: no finite answer, and the lab says so. The dots follow i. */
const LAB = { V: LAB_DEF.V, R: LAB_DEF.R.slice() };
let labFlow = null;
/** Solve the lab: R_eq (Ω), i (A, NaN when shorted), the four voltages (V) and their sum. */
function labSolve(o) {
  const Rq = o.R.reduce(function (a, b) { return a + b; }, 0), i = Rq > 0 ? o.V / Rq : NaN, v = o.R.map(function (r) { return i * r; });
  return { Rq: Rq, i: i, v: v, sum: v.reduce(function (a, b) { return a + b; }, 0) };
}
/** The live line (the page's): "R_eq = … = … Ω,  i = V / R_eq = … A,  v1 + … + v4 = … V", or the short-circuit note. */
function labLine(o, s) {
  if (!isFinite(s.i)) return ['Every resistor at 0 Ω shorts the source: no finite answer.'];
  return ['R', H('sub', {}, ['eq']), ' = ' + o.R.join(' + ') + ' = ' + fx(s.Rq) + ' Ω,  i = ' + o.V + ' / ' + fx(s.Rq) + ' = ' + fx(s.i) + ' A,  '
    + s.v.map(fx).join(' + ') + ' = ' + fx(s.sum) + ' V'];
}
/** Draw the lab: slider readouts, the bar and its labels, the current line, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o), ok = isFinite(s.i);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts'); putText('lvs', o.V + ' V');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.v.forEach(function (vk, k) {
    const w = ok && o.V > 0 ? BAR.w * vk / o.V : 0, r = $('lb' + k), t = $('lt' + k);
    r.setAttribute('x', x.toFixed(1)); r.setAttribute('width', Math.max(0, w).toFixed(1));
    t.setAttribute('x', (x + w / 2).toFixed(1)); putText('lt' + k, w > BAR_LABEL_MIN ? fx(vk) + ' V' : '');
    x += w;
  });
  putText('li', ok ? 'i = ' + fx(s.i) + ' A through every resistor' : 'all four at 0 Ω: a short across the source');
  setKids($('liveeq'), labLine(o, s));
  $('liveeq').classList.toggle('warn', !ok);
  $('labser').setAttribute('aria-label', 'A series chain of four resistors. ' + $('liveeq').textContent);
  labFlow.set(ok ? s.i : 0);
}
/** Build the lab: the dots and the five sliders. */
function lab() {
  labFlow = Flow($('labser').querySelector('.flowlayer'), LAB_PATH, 0, DOT_STYLE.colour, DOT_CLS);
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
    const lines = ['ECE 2003 · Circuit Elements in Series ' + LECTURE_VERSION + ' · Experiments', '',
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
  const a = SHOWN.s2, q = a.C1 * a.C2 / (a.C1 + a.C2) * a.V;
  if (!at(a.L1 * 1e-3 * a.didt, a.vL1, 9) || !at(a.L2 * 1e-3 * a.didt, a.vL2, 9) || !at(a.L1 + a.L2, a.Leq, 9)) fail('slide 2 inductors');
  if (!at(1 / (1 / a.C1 + 1 / a.C2), a.Ceq, 9) || !at(q, a.q, 9) || !at(q / a.C1, a.vC1, 9) || !at(q / a.C2, a.vC2, 9) || !at(a.vC1 + a.vC2, a.V, 9)) fail('slide 2 capacitors');
  const b = SHOWN.s3, zs = [b.z1, b.z2, b.z3].map(function (z) { return cx(z.re, z.im); });
  const zeq = zs.reduce(cAdd, cx(0, 0));
  if (!at(zeq.re, b.zeq.re, 9) || !at(zeq.im, b.zeq.im, 9)) fail('slide 3 Z_eq');
  pol(zeq, b.zeq, 'slide 3 Z_eq polar');
  zs.forEach(function (z, k) { if (!at(cAbs(z), b.mags[k], 1)) fail('slide 3 |Z' + (k + 1) + '|'); });
  const c = SHOWN.s4;
  if (c.v1 + c.v2 !== c.aid || c.v1 - c.v2 !== c.opp || c.i1 !== c.i2 || c.i1 === c.i2bad) fail('slide 4');
  const W = SHOWN.worked, zr = cx(W.R, 0), zl = cx(0, W.W * W.L), zc = cx(0, -1 / (W.W * W.C));
  if (!at(W.W * W.L, W.XL, 9) || !at(1 / (W.W * W.C), W.XC, 9)) fail('worked reactances');
  const z = cAdd(cAdd(zr, zl), zc), vs = cx(W.VS, 0), i = cDiv(vs, z), v = [zr, zl, zc].map(function (e) { return cMul(e, i); });
  pol(z, W.z, 'worked Z'); pol(i, W.i, 'worked I'); pol(v[0], W.vr, 'worked V_R'); pol(v[1], W.vl, 'worked V_L'); pol(v[2], W.vc, 'worked V_C');
  [[v[0], W.vr], [v[1], W.vl], [v[2], W.vc]].forEach(function (p) { if (!at(p[0].re, p[1].re, 9) || !at(p[0].im, p[1].im, 9)) fail('worked rectangular'); });
  if (!at(cAbs(cSub(v.reduce(cAdd, cx(0, 0)), vs)), 0, 9) || W.vr.mag + W.vl.mag + W.vc.mag !== W.peaks || !at(-Math.atan2(i.im, i.re) / DEG, W.lag, 2)) fail('worked KVL');
  const P = SHOWN.pre;
  if (!at(P.C1 / (P.C1 + P.C2) * P.V, P.vBig, 9)) fail('predict');
  const E = SHOWN.exit;
  if (2 + 3 + 5 !== E.q1 || !at(1 / (1 / 6 + 1 / 3), E.q2, 9) || 9 - 3 !== E.q3 || !at(Math.hypot(3, 10 - 6), E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (V, R) { return labSolve({ V: V, R: R }); };
  const e1a = L(12, [3, 3, 3, 3]), e1b = L(12, [3, 6, 3, 3]), e2 = L(12, [3, 3, 3, 0]), e3 = L(18, [1, 2, 3, 3]), e4 = L(24, [2, 4, 6, X.e4.R4]);
  if (!at(e1a.Rq, X.e1.Req[0], 9) || !at(e1b.Rq, X.e1.Req[1], 9) || !at(e1a.i, X.e1.i[0], 9) || !at(e1b.i, X.e1.i[1], 9) || !at(e1b.v[1], X.e1.v2, 9) || !at(e1b.v[0], X.e1.v, 9)) fail('experiment 1');
  if (!at(e2.i, X.e2.i, 2) || !at(e2.v[0], X.e2.v, 9) || e2.v[3] !== 0) fail('experiment 2');
  if (!at(e3.Rq, X.e3.Req, 9) || !at(e3.i, X.e3.i, 9) || e3.v.some(function (x, k) { return !at(x, X.e3.v[k], 9); })) fail('experiment 3');
  if (!at(24 / 1.5, X.e4.Req, 9) || !at(e4.i, 1.5, 9) || !at(e4.v[3], X.e4.v4, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
