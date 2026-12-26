/* C10 WYE–DELTA TRANSFORMATIONS v2.0.10 (C10_WyeDelta/lecture.js)
   The page "Wye–Delta Transformations: slide mockups" (99,514 bytes, SHA-256 bfd1f431…e58def, version 1797952556-13a0,
   approved by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with
   a checked exit ticket, the delta-to-wye converter lab and four experiments with a worksheet. The page markup is
   C10_WyeDelta/body.html; this script runs each player and its staged parts, solves the lab and keeps the worksheet.
   Built on shell v05 (its players) and core v2 (its number format num, complex arithmetic and DOM helpers), as C9
   Circuit Elements in Parallel v2.0.0.
   Model: ideal, linear, lumped elements. Three-terminal networks that meet the rest of the circuit only at a, b and c;
   two are equivalent when every pair of terminals sees the same resistance with the third terminal open. Slide 4:
   sinusoidal steady state at one ω, impedances as complex numbers. Resistances and impedances in Ω.
   Naming: a Δ side is named by the two terminals it joins (R_ab between a and b), a Y arm by the terminal it reaches
   (R_a from the centre node n to a). Δ to Y: R_a = R_ab R_ca / Σ, R_b = R_ab R_bc / Σ, R_c = R_bc R_ca / Σ with
   Σ = R_ab + R_bc + R_ca. Y to Δ: with P = R_a R_b + R_b R_c + R_c R_a, R_ab = P / R_c, R_bc = P / R_a, R_ca = P / R_b. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the three Δ sides, each 1 to 100 Ω in 1 Ω steps (the page's sliders), and their equivalent Y. */
const LAB_DEF = { ab: 30, bc: 60, ca: 90 };   /* Ω: as the lab opens */
const ONE_DP_FROM = 10;                   /* Ω: readouts show one decimal from this size up, two below (the page's fx) */
const PAIR_GAP = '     ';                 /* the page's spacing between the three pair checks */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Complex values as { re, im } in Ω. */
const SHOWN = {
  pre: { side: 30, arm: 10, par: 20 },
  s2: { side: 30, arm: 10 },
  s3: { arm: 10, side: 30 },
  s4: { zab: { re: 0, im: 10 }, zbc: { re: 10, im: 0 }, zca: { re: 0, im: -10 }, sum: { re: 10, im: 0 },
    za: { re: 10, im: 0 }, zb: { re: 0, im: 10 }, zc: { re: 0, im: -10 }, balD: { re: 6, im: 9 }, balY: { re: 2, im: 3 } },
  worked: { ab: 12, bc: 24, ca: 36, sum: 72, a: 6, b: 4, c: 12, rest: 60, pairD: 10, pairY: 10, prods: [24, 48, 72], P: 144 },
  exit: { q1: 10, q2: 12, q3: 10, q4: 5 },
  exp: { e1: { side: 30, arm: 10 }, e2: { a: 8.33, b: 8.33, c: 0.83 }, e3: { rest: 150, pair: 25, a: 15, b: 10 }, e4: { arm: 5, side: 15 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C10-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C10_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Kirchhoff', 'Kennelly', 'Rosen', 'Wye–delta'],
  s1: ['Wye', 'Tee', 'Delta', 'Pi', 'Terminals', 'Same networks'],
  s2: ['Equivalent', 'a to b', 'b to c', 'c to a', 'Solve', 'Y arms', 'The rule'],
  s3: ['Start', 'Products', 'Divide', 'Δ sides', 'The rule', 'Balanced'],
  s4: ['Same argument', 'Δ to Y', 'Y to Δ', 'Example', 'Its Y', 'Balanced'],
  s5: ['The Δ', 'R a', 'R b', 'R c', 'Check a pair', 'Back to Δ']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Two resistances (Ω) in parallel. */
function par(x, y) { return x * y / (x + y); }
/** Δ to Y: the arms {a, b, c} (Ω) of the wye equivalent to the delta d = {ab, bc, ca} (Ω). */
function deltaToWye(d) { const S = d.ab + d.bc + d.ca; return { a: d.ab * d.ca / S, b: d.ab * d.bc / S, c: d.bc * d.ca / S, S: S }; }
/** Y to Δ: the sides {ab, bc, ca} (Ω) of the delta equivalent to the wye y = {a, b, c} (Ω). */
function wyeToDelta(y) { const P = y.a * y.b + y.b * y.c + y.c * y.a; return { ab: P / y.c, bc: P / y.a, ca: P / y.b, P: P }; }
/** Resistance (Ω) between each pair of terminals, the third open: of the delta d and of the wye y. */
function pairs(d, y) {
  return { d: [par(d.ab, d.bc + d.ca), par(d.bc, d.ca + d.ab), par(d.ca, d.ab + d.bc)], y: [y.a + y.b, y.b + y.c, y.c + y.a] };
}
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
/** Player p on notes k: shows the parts of each stage, rings its row and presses its chip. */
function staged(p, k) {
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
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slides 1 to 5. */
function slides() {
  ['s1', 's2', 's3', 's4', 's5'].forEach(function (p, k) { staged(p, k + 1); });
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
/* The three Δ sides (Ω) set by the sliders; the Y arms follow (Δ to Y), and the line under the figure checks each pair of
   terminals, the third open: the Δ's side in parallel with the other two in series against the sum of the two Y arms
   that reach those terminals. Every value is computed before it is rounded for display (fx). */
const LAB = { ab: LAB_DEF.ab, bc: LAB_DEF.bc, ca: LAB_DEF.ca };
/** The live line (the page's): "Σ = … Ω,  R_a = ab × ca / Σ = … Ω,  R_b = …,  R_c = …". */
function labLine(d, y) {
  const arm = function (k, p, q, v) { return [',  R', H('sub', {}, [k]), ' = ' + p + ' × ' + q + ' / ' + y.S + ' = ' + fx(v) + ' Ω']; };
  return ['Σ = ' + d.ab + ' + ' + d.bc + ' + ' + d.ca + ' = ' + y.S + ' Ω'].concat(arm('a', d.ab, d.ca, y.a), arm('b', d.ab, d.bc, y.b), arm('c', d.bc, d.ca, y.c));
}
/** Draw the lab: slider readouts, the Δ and Y labels, the pair checks and the live line. */
function labDraw() {
  const d = LAB, y = deltaToWye(d), pr = pairs(d, y);
  [['ab', 'Rab'], ['bc', 'Rbc'], ['ca', 'Rca']].forEach(function (q) {
    putText('v' + q[1], d[q[0]] + ' Ω'); $(q[1]).setAttribute('aria-valuetext', d[q[0]] + ' ohms'); putText('lab' + q[0].toUpperCase(), d[q[0]] + ' Ω');
  });
  putText('labA', fx(y.a) + ' Ω'); putText('labB', fx(y.b) + ' Ω'); putText('labC', fx(y.c) + ' Ω');
  putText('lchk', ['a–b', 'b–c', 'c–a'].map(function (nm, k) { return nm + ': ' + fx(pr.d[k]) + ' = ' + fx(pr.y[k]) + ' Ω'; }).join(PAIR_GAP));
  putText('lchk2', 'Δ = Y for each pair of terminals, the third open');
  setKids($('liveeq'), labLine(d, y));
  $('labwd').setAttribute('aria-label', 'Delta to wye converter. ' + $('liveeq').textContent + '. ' + $('lchk').textContent);
}
/** Build the lab: the three sliders. */
function lab() {
  ['ab', 'bc', 'ca'].forEach(function (k) {
    const sl = $('R' + k);
    sl.value = LAB[k];
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Wye–Delta Transformations ' + LECTURE_VERSION + ' · Experiments', '',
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
  const same = function (p, q) { return at(p.re, q.re, 9) && at(p.im, q.im, 9); };
  const P = SHOWN.pre, bal = deltaToWye({ ab: P.side, bc: P.side, ca: P.side });
  if (!at(bal.a, P.arm, 9) || !at(par(P.side, 2 * P.side), P.par, 9) || !at(2 * P.arm, P.par, 9)) fail('predict');
  if (!at(bal.a, SHOWN.s2.arm, 9) || !at(SHOWN.s2.side / 3, SHOWN.s2.arm, 9)) fail('slide 2 balanced');
  const back = wyeToDelta({ a: SHOWN.s3.arm, b: SHOWN.s3.arm, c: SHOWN.s3.arm });
  if (!at(back.ab, SHOWN.s3.side, 9) || !at(back.bc, SHOWN.s3.side, 9) || !at(back.ca, SHOWN.s3.side, 9)) fail('slide 3 balanced');
  const c = SHOWN.s4, S = cAdd(cAdd(z(c.zab), z(c.zbc)), z(c.zca));
  if (!same(S, c.sum) || !same(cDiv(cMul(z(c.zab), z(c.zca)), S), c.za) || !same(cDiv(cMul(z(c.zab), z(c.zbc)), S), c.zb)
    || !same(cDiv(cMul(z(c.zbc), z(c.zca)), S), c.zc) || !same(cDiv(z(c.balD), cx(3, 0)), c.balY)) fail('slide 4');
  const W = SHOWN.worked, wy = deltaToWye(W), wd = wyeToDelta(wy), wp = pairs(W, wy);
  if (!at(wy.S, W.sum, 9) || !at(wy.a, W.a, 9) || !at(wy.b, W.b, 9) || !at(wy.c, W.c, 9)) fail('worked Δ to Y');
  if (!at(W.bc + W.ca, W.rest, 9) || !at(wp.d[0], W.pairD, 9) || !at(wp.y[0], W.pairY, 9)) fail('worked pair check');
  if (!at(W.a * W.b, W.prods[0], 9) || !at(W.b * W.c, W.prods[1], 9) || !at(W.c * W.a, W.prods[2], 9) || !at(wd.P, W.P, 9)
    || !at(wd.ab, W.ab, 9) || !at(wd.bc, W.bc, 9) || !at(wd.ca, W.ca, 9)) fail('worked back to Δ');
  const E = SHOWN.exit;
  if (!at(30 / 3, E.q1, 9) || !at(3 * 4, E.q2, 9) || !at(deltaToWye({ ab: 20, bc: 30, ca: 50 }).a, E.q3, 9) || !at(wyeToDelta({ a: 2, b: 2, c: 4 }).ab, E.q4, 9)) fail('exit ticket');
  const X = SHOWN.exp, e1 = deltaToWye({ ab: 30, bc: 30, ca: 30 }), e2 = deltaToWye({ ab: 100, bc: 10, ca: 10 }), e3 = deltaToWye({ ab: 30, bc: 60, ca: 90 });
  if (!at(e1.a, X.e1.arm, 9) || !at(e1.b, X.e1.arm, 9) || !at(e1.c, X.e1.arm, 9)) fail('experiment 1');
  if (!at(e2.a, X.e2.a, 2) || !at(e2.b, X.e2.b, 2) || !at(e2.c, X.e2.c, 2) || !(e2.c < e2.a)) fail('experiment 2');
  if (!at(60 + 90, X.e3.rest, 9) || !at(par(30, X.e3.rest), X.e3.pair, 9) || !at(e3.a, X.e3.a, 9) || !at(e3.b, X.e3.b, 9) || !at(e3.a + e3.b, X.e3.pair, 9)) fail('experiment 3');
  const e4 = deltaToWye({ ab: X.e4.side, bc: X.e4.side, ca: X.e4.side });
  if (!at(3 * X.e4.arm, X.e4.side, 9) || !at(e4.a, X.e4.arm, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
