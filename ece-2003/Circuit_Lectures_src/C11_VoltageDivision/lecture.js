/* C11 VOLTAGE DIVISION v2.0.0 (C11_VoltageDivision/lecture.js)
   The page "Voltage Division: slide mockups" (87,473 bytes, SHA-256 00a48d07…746b70, version 1797956479-4f22, approved
   by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with a checked
   exit ticket, the divider explorer lab and four experiments with a worksheet. The page markup is
   C11_VoltageDivision/body.html; this script runs each player and its staged parts, moves the charge dots round the
   dividers, solves the lab and keeps the worksheet. Built on shell v05 (its players and charge dots) and core v2 (its
   number format num, complex arithmetic and DOM helpers), as C10 Wye–Delta Transformations v2.0.0.
   Model: ideal, linear, lumped elements and an ideal source; the divider's output is unloaded (nothing connected across
   it, so it draws no current). Slide 4 and the worked example: sinusoidal steady state at one ω, phasors with the cosine
   reference, peak values. The lab: a DC source of 0 to 24 V across three resistors of 1 to 20 Ω in series. Voltages in
   V, currents in A, resistances and impedances in Ω, angles in degrees.
   Sign conventions: passive sign convention, + where the current enters each resistor; KCL at node b: i1 − i2 = 0; KVL
   round the loop: −v_s + v1 + v2 = 0. Voltage division: v_k = R_k v_s / R_eq with R_eq = ΣR_k; V_k = Z_k V_s / Z_eq.
   Charge dots move in the direction of the current. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
/* Charge dots (the page's paths): one path round each divider, from the source's + terminal through the resistors and
   back to its − terminal. The dots are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour,
   spaced 90 px divided by the value I given here and never closer than 11 px (DOT_STYLE.colour). Slides 1 and 2: I = their
   current, 2 A (45 px). Slide 4: I = 1 (90 px), the reference direction of the phasor current, no value. Paths in px of
   each figure's 680-wide viewBox; from = the stage (from 1) at which the dots appear (the page's). */
const DOT_CLS = 'f-pur';                  /* the current's colour (red) */
const CHAINS = [
  { svg: 'vd1', from: 2, I: 2, path: [[110, 121], [110, 40], [330, 40], [330, 250], [110, 250], [110, 169]] },
  { svg: 'vd2', from: 2, I: 2, path: [[70, 126], [70, 60], [620, 60], [620, 240], [70, 240], [70, 174]] },
  { svg: 'vd4', from: 1, I: 1, path: [[50, 86], [50, 50], [300, 50], [300, 170], [50, 170], [50, 134]] }
];
const LAB_PATH = [[70, 154], [70, 70], [620, 70], [620, 270], [70, 270], [70, 206]];   /* + terminal round to − terminal */
/* Lab: a source of 0 to 24 V across R1 to R3 of 1 to 20 Ω in series (the page's sliders); the bar under the circuit is the
   source voltage split into the three shares, drawn to scale. */
const LAB_DEF = { V: 24, R: [2, 4, 6] };  /* V, Ω: as the lab opens */
const BAR = { x0: 150, w: 410 };          /* px: left end of the bar and its length for the whole source voltage */
const BAR_LABEL_MIN = 60;                 /* px: a part this wide or narrower carries no value or fraction */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Complex values as { re, im }; polar as { mag, deg }. */
const SHOWN = {
  pre: { R1: 1, R2: 3, V: 8, vBig: 6 },
  s1: { V: 12, R1: 4, R2: 2, i: 2, v1: 8, v2: 4 },
  s2: { V: 24, R: [2, 4, 6], Req: 12, i: 2, v: [4, 8, 12], ratio: 2 },
  s3: { V: 5, half: { R: 10, out: 2.5 }, out: 3.3, ratio: 0.66, R1: 1.7, R2: 3.3, mA: 1, alpha: 0.3, pot: 1.5 },
  s4: { VS: 10, zr: { re: 4, im: 0 }, zl: { re: 0, im: 3 }, zeq: { mag: 5, deg: 36.87 }, vr: { mag: 8, deg: -36.87, re: 6.4, im: -4.8 },
    vl: { mag: 6, deg: 53.13, re: 3.6, im: 4.8 }, mags: 14, i: { mag: 2, deg: -36.87 }, lag: 36.87,
    rlc: { R: 3, XL: 8, XC: -4, zeq: { re: 3, im: 4, mag: 5, deg: 53.13 }, vl: 16 }, pxV: 20 },
  worked: { VS: 20, zr: { re: 6, im: 0 }, zc: { re: 0, im: -8 }, zeq: { mag: 10, deg: -53.13 }, vr: { mag: 12, deg: 53.13, re: 7.2, im: 9.6 },
    vc: { mag: 16, deg: -36.87, re: 12.8, im: -9.6 }, mags: 28, i: { mag: 2, deg: 53.13 }, lead: 53.13, pxV: 10 },
  exit: { q1: 9, q2: 10, q3: 3, q4: 8 },
  exp: { e1: { v: 4 }, e2: { Req: 40, v: [3, 6, 3] }, e3: { v: [3, 6, 9], ratio: 2, half: [1.5, 3, 4.5] }, e4: { R2: 10 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C11-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C11_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Poggendorff', 'Kirchhoff', 'Voltage division'],
  s1: ['Divider', 'KCL at b', 'Signs', 'KVL', 'Ohm’s law', 'Division', 'Numbers'],
  s2: ['R_eq', 'One i', 'v_k', 'Shares', 'Ratios', 'Sum'],
  s3: ['Ratio', 'Half', '3.3 V', 'Potentiometer', 'α v_s', 'Condition'],
  s4: ['Same derivation', 'Z_eq', 'V_R', 'V_L', 'Tip to tail', 'Magnitudes', 'More than V_s'],
  s5: ['Z_eq', 'V_R', 'V_C', 'KVL check', 'Magnitudes', 'Current']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
/** Voltage division: the share (V) of R_k (Ω) in a series chain R (Ω) across v (V). */
function share(Rk, R, v) { return Rk * v / sum(R); }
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
/** The dots of one divider: a Flow along its path in the figure's flow layer, shown from the figure's first stage. */
function chain(c) {
  const f = Flow($(c.svg).querySelector('.flowlayer'), c.path, c.I, DOT_STYLE.colour, DOT_CLS);
  /** Show the dots at stage s (from 1). */
  return function (s) { f.show(s >= c.from); };
}
/** The players of slides 1 to 5, each divider's dots following its slide's stage. */
function slides() {
  const show = CHAINS.map(chain);
  staged('s1', 1, show[0]);
  staged('s2', 2, show[1]);
  staged('s3', 3);
  staged('s4', 4, show[2]);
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
/* A source V (V) across R1 to R3 (Ω) in series: R_eq = ΣR_k, i = V/R_eq (A), v_k = R_k V / R_eq (V). The bar under the
   circuit is the source voltage, BAR.w px long, split into the three shares, each R_k/R_eq of it (all in the voltage's
   colour, parted by gaps); a part BAR_LABEL_MIN px wide or narrower carries no value or fraction, and the live line gives
   every share. At 0 V the parts keep their fractions and every share reads 0. The dots follow i. */
const LAB = { V: LAB_DEF.V, R: LAB_DEF.R.slice() };
let labFlow = null;
/** Solve the lab: R_eq (Ω), i (A), the three shares (V) and their sum (V). */
function labSolve(o) {
  const Rq = sum(o.R), v = o.R.map(function (r) { return share(r, o.R, o.V); });
  return { Rq: Rq, i: o.V / Rq, v: v, sum: sum(v) };
}
/** The live line (the page's): "R_eq = R1 + R2 + R3 = … Ω,  v_1 = R1/R_eq × V = … V, …,  sum … V". */
function labLine(o, s) {
  const out = ['R', H('sub', {}, ['eq']), ' = ' + o.R.join(' + ') + ' = ' + s.Rq + ' Ω'];
  s.v.forEach(function (vk, k) { out.push(',  v', H('sub', {}, [String(k + 1)]), ' = ' + o.R[k] + '/' + s.Rq + ' × ' + o.V + ' = ' + fx(vk) + ' V'); });
  out.push(',  sum ' + fx(s.sum) + ' V');
  return out;
}
/** Draw the lab: slider readouts, the bar with its values and fractions, the current line, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts'); putText('lvs', o.V + ' V');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.v.forEach(function (vk, k) {
    const w = BAR.w * o.R[k] / s.Rq, wide = w > BAR_LABEL_MIN, mid = (x + w / 2).toFixed(1);
    $('lb' + k).setAttribute('x', x.toFixed(1)); $('lb' + k).setAttribute('width', w.toFixed(1));
    $('lt' + k).setAttribute('x', mid); putText('lt' + k, wide ? fx(vk) + ' V' : '');
    $('lf' + k).setAttribute('x', mid); putText('lf' + k, wide ? o.R[k] + '/' + s.Rq : '');
    x += w;
  });
  putText('li', 'i = ' + o.V + ' / ' + s.Rq + ' = ' + fx(s.i) + ' A through all three');
  setKids($('liveeq'), labLine(o, s));
  $('vdlab').setAttribute('aria-label', 'A three-resistor voltage divider. ' + $('liveeq').textContent + '. ' + $('li').textContent + '.');
  labFlow.set(s.i);
}
/** Build the lab: the dots and the four sliders. */
function lab() {
  labFlow = Flow($('vdlab').querySelector('.flowlayer'), LAB_PATH, 0, DOT_STYLE.colour, DOT_CLS);
  $('Vs').value = LAB.V;
  $('Vs').addEventListener('input', function (e) { LAB.V = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Voltage Division ' + LECTURE_VERSION + ' · Experiments', '',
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
  const z = function (o) { return cx(o.re, o.im); };
  const pol = function (p, n, what) { if (!at(cAbs(p), n.mag, 9) || !at(Math.atan2(p.im, p.re) / DEG, n.deg, 2)) fail(what); };
  const rect = function (p, n, what) { if (!at(p.re, n.re, 9) || !at(p.im, n.im, 9)) fail(what); };
  const P = SHOWN.pre;
  if (!at(share(P.R2, [P.R1, P.R2], P.V), P.vBig, 9) || P.R2 <= P.R1) fail('predict');
  const a = SHOWN.s1, r1 = [a.R1, a.R2];
  if (!at(a.V / sum(r1), a.i, 9) || !at(share(a.R1, r1, a.V), a.v1, 9) || !at(share(a.R2, r1, a.V), a.v2, 9) || !at(a.v1 + a.v2, a.V, 9)) fail('slide 1');
  const b = SHOWN.s2, v2 = b.R.map(function (r) { return share(r, b.R, b.V); });
  if (!at(sum(b.R), b.Req, 9) || !at(b.V / b.Req, b.i, 9) || v2.some(function (x, k) { return !at(x, b.v[k], 9); }) || !at(v2[1] / v2[0], b.ratio, 9) || !at(b.R[1] / b.R[0], b.ratio, 9) || !at(sum(v2), b.V, 9)) fail('slide 2');
  const c = SHOWN.s3;
  if (!at(share(c.half.R, [c.half.R, c.half.R], c.V), c.half.out, 9) || !at(c.out / c.V, c.ratio, 9) || !at(c.R2 / (c.R1 + c.R2), c.ratio, 9)
    || !at(share(c.R2, [c.R1, c.R2], c.V), c.out, 9) || !at(c.V / (c.R1 + c.R2), c.mA, 9) || !at(c.alpha * c.V, c.pot, 9)) fail('slide 3');
  const d = SHOWN.s4, vs = cx(d.VS, 0), zeq = cAdd(z(d.zr), z(d.zl)), vr = cDiv(cMul(z(d.zr), vs), zeq), vl = cDiv(cMul(z(d.zl), vs), zeq);
  pol(zeq, d.zeq, 'slide 4 Z_eq'); pol(vr, d.vr, 'slide 4 V_R'); rect(vr, d.vr, 'slide 4 V_R parts'); pol(vl, d.vl, 'slide 4 V_L'); rect(vl, d.vl, 'slide 4 V_L parts');
  rect(cAdd(vr, vl), { re: d.VS, im: 0 }, 'slide 4 KVL'); pol(cDiv(vs, zeq), d.i, 'slide 4 I');
  if (!at(d.vr.mag + d.vl.mag, d.mags, 9) || !at(-Math.atan2(cDiv(vs, zeq).im, cDiv(vs, zeq).re) / DEG, d.lag, 2)) fail('slide 4 magnitudes and lag');
  const q = d.rlc, zr = cx(q.R, q.XL + q.XC);
  rect(zr, q.zeq, 'slide 4 RLC Z_eq'); pol(zr, q.zeq, 'slide 4 RLC Z_eq polar');
  if (!at(cAbs(cDiv(cMul(cx(0, q.XL), vs), zr)), q.vl, 9) || q.vl <= d.VS) fail('slide 4 RLC |V_L|');
  const W = SHOWN.worked, ws = cx(W.VS, 0), wz = cAdd(z(W.zr), z(W.zc)), wr = cDiv(cMul(z(W.zr), ws), wz), wc = cDiv(cMul(z(W.zc), ws), wz), wi = cDiv(ws, wz);
  pol(wz, W.zeq, 'worked Z_eq'); pol(wr, W.vr, 'worked V_R'); rect(wr, W.vr, 'worked V_R parts'); pol(wc, W.vc, 'worked V_C'); rect(wc, W.vc, 'worked V_C parts');
  rect(cAdd(wr, wc), { re: W.VS, im: 0 }, 'worked KVL'); pol(wi, W.i, 'worked I');
  if (!at(W.vr.mag + W.vc.mag, W.mags, 9) || !at(Math.atan2(wi.im, wi.re) / DEG, W.lead, 2)) fail('worked magnitudes and lead');
  const E = SHOWN.exit;
  if (!at(share(3, [1, 3], 12), E.q1, 9) || !at(share(10, [5, 10, 15], 30), E.q2, 9) || !at((5 - 2) / (2 / 2), E.q3, 9) || !at(cAbs(cDiv(cMul(cx(0, 8), cx(10, 0)), cx(6, 8))), E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, L = function (V, R) { return labSolve({ V: V, R: R }); };
  const e1 = L(12, [10, 10, 10]), e2 = L(12, [10, 20, 10]), e3 = L(18, [3, 6, 9]), e3b = L(9, [3, 6, 9]), e4 = L(12, [5, X.e4.R2, 5]);
  if (e1.v.some(function (x) { return !at(x, X.e1.v, 9); })) fail('experiment 1');
  if (!at(e2.Rq, X.e2.Req, 9) || e2.v.some(function (x, k) { return !at(x, X.e2.v[k], 9); })) fail('experiment 2');
  if (e3.v.some(function (x, k) { return !at(x, X.e3.v[k], 9); }) || e3b.v.some(function (x, k) { return !at(x, X.e3.half[k], 9); })
    || !at(e3.v[1] / e3.v[0], X.e3.ratio, 9) || !at(e3b.v[1] / e3b.v[0], X.e3.ratio, 9)) fail('experiment 3');
  if (!at(e4.v[1], 6, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
