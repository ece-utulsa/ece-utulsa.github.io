/* C9 CIRCUIT ELEMENTS IN PARALLEL v1.0.0 (C9_Parallel/lecture.js)
   The page "Circuit Elements in Parallel: slide mockups" (106,444 bytes, SHA-256 699e2800…4044710; approved by Doug
   22 Dec 2026 14:25Z, "Parallel approved"; Week 3 briefing of 22 Dec 2026): the opening, five teaching slides, a worked
   example, the summary with a checked exit ticket, the parallel-branches lab and four experiments with a worksheet. The
   page markup is C9_Parallel/body.html; this script runs each player and its staged parts, moves the charge dots of the
   parallel figures, solves the lab and keeps the worksheet. Built on shell v05 and core v2 (its complex-number helpers
   cx, cAdd, cMul, cDiv, cAbs), as C7 Resistors, Capacitors and Inductors v2.0.1.
   Model: ideal, linear, lumped elements; slides 4 and 6 sinusoidal steady state at one ω (rad/s). Resistances in Ω,
   conductances, susceptances and admittances in ℧ (mhos), currents in A, voltages in V, inductance in H (mH where the page
   says so), capacitance in F (µF), charge in C (µC), angles in degrees.
   Sign conventions: passive sign convention, each branch current entering its element at + (node a); Y = G + jB with
   B > 0 capacitive (ωC) and B < 0 inductive (−1/(ωL)). On every plane drawn, real is to the right and j is UP: SVG y grows
   downwards, so a value v is drawn at y = y0 − v·scale. Charge dots are schematic (slowed, not to scale) and drawn in the
   current's red (the briefing's rule: voltage blue, current red; the page drew them blue). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = 180 / Math.PI;                /* degrees per radian */
const SHOW_ZERO = 0.005;                  /* a two-decimal readout smaller than this in size shows as 0.00 */
const FX_ONE_DP = 10;                     /* A or ℧: from this size the lab prints one decimal, below it two (the page's) */

/* Every number the page prints, by slide; checkModel() recomputes each from the model at the decimals shown. */
const SHOWN = {
  s2: { V: 12, R: [2, 3, 4, 6], i: [6, 4, 3, 2], iTot: 15, Geq: 1.25, Req: 0.8, two: { R1: 3, R2: 6, Req: 2 } },   /* V, Ω, A, ℧, Ω */
  s3: { V: 6, L: [6e-3, 3e-3], rate: [1000, 2000], rateTot: 3000, Leq_mH: 2,                                         /* V, H, A/s, mH */
    Vc: 12, C: [2e-6, 4e-6], q_uC: [24, 48], qTot_uC: 72, Ceq_uF: 6 },                                                 /* V, F, µC, µF */
  s4: { Y: [{ re: 0.4, im: 0.3 }, { re: 0, im: -0.5 }, { re: 0.2, im: 1.0 }], Yeq: { re: 0.6, im: 0.8, mag: 1, deg: 53.13 },   /* ℧ */
    mags: [0.5, 0.5, 1.02], Zeq: { mag: 1, deg: -53.13 }, two: { Z1: { re: 4, im: 0 }, Z2: { re: 0, im: 4 }, Z: { re: 2, im: 2 } } },   /* ℧, Ω */
  s5: { I: [2, 3], sum: 5, turned: 1, V: [12, 11], Rint: 0.1, circ: 5, Vterm: 11.5 },                                   /* A, V, Ω */
  worked: { W: 1000, R: 5, L: 4e-3, C: 400e-6, V: 10,                                                                  /* rad/s, Ω, H, F, V */
    Y: { R: 0.2, L: -0.25, C: 0.4 }, Ytot: { re: 0.2, im: 0.15, mag: 0.25, deg: 36.87 },                               /* ℧ */
    I: { mag: 2.5, deg: 36.87, re: 2, im: 1.5 }, IR: 2, IL: 2.5, IC: 4, peaks: 8.5 },                                   /* A */
  exit: { q1: 2, q2: 6, q3: 1, q4: 0.5 },                                                                               /* Ω, µF, A, ℧ */
  exp: { e1: { before: [1, 1, 1, 1], i4: 3, iBefore: 4, iAfter: 6 }, e2: { Geq: 0.5, Req: 2, i: 6, each: 1.5 },
    e3: { i: 15, Geq: 1.25 }, e4: { R4: 8, Geq: 0.5 } }
};

/* Charge-dot paths (px, polylines in each figure's viewBox) and the current setting of each, as on the page: every
   branch of slides 1 to 4 alike; slide 3's two inductor branches 1 and 2. from: the stage (from 1) at which the dots
   start. */
const DOTS = {
  s1: { svg: 'par1', from: 4, paths: [180, 320, 460, 600].map(function (x) { return [[40, 70], [x, 70], [x, 260], [40, 260]]; }), I: [1, 1, 1, 1] },
  s2: { svg: 'parr', from: 1, paths: [180, 320, 460, 600].map(function (x) { return [[60, 141], [60, 70], [x, 70], [x, 260], [60, 260], [60, 189]]; }), I: [1, 1, 1, 1] },
  s3: { svg: 'par3', from: 1, paths: [[[30, 60], [120, 60], [120, 180], [30, 180]], [[30, 60], [230, 60], [230, 180], [30, 180]]], I: [1, 2] },
  s4: { svg: 'pary', from: 3, paths: [100, 190, 280].map(function (x) { return [[30, 60], [x, 60], [x, 180], [30, 180]]; }), I: [1, 1, 1] }
};

/* Lab: four resistors in parallel across a source (the page's figure and controls). */
const LAB_X = [200, 330, 460, 590];       /* px: x of each resistor branch */
const LAB_PATH = function (x) { return [[70, 154], [70, 60], [x, 60], [x, 200], [70, 200], [70, 206]]; };   /* px: dot path through branch x */
const LAB_BAR = { x0: 130, w: 460, minLabel: 40 };   /* px: the stacked bar's left end and full width (the source current); shares narrower than minLabel go unlabelled */
const LAB_DOT_MAX = 3;                    /* dot setting of the branch with the largest current (the page's 3·i_k/max i_k) */

const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const EXIT_SLACK = 1e-9;                  /* absolute slack, as on the page, so an answer exactly 2 % off is not lost to rounding */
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

// ── NUMBERS ──────────────────────────────────────────────────────────────────────────────────────
/** x printed as the lab prints it: one decimal from FX_ONE_DP up, two below (true minus, no "−0"). */
function fx(x) { const v = Math.abs(x) < SHOW_ZERO ? 0 : x; return v.toFixed(Math.abs(v) >= FX_ONE_DP ? 1 : 2).replace('-', MINUS); }
/** Angle of complex z in degrees. */
function angDeg(z) { return Math.atan2(z.im, z.re) * DEG; }
// ── END NUMBERS ──────────────────────────────────────────────────────────────────────────────────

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
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip, then calls extra(st). */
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
    if (extra) extra(st);
  });
}
/** The charge dots of one slide figure (DOTS[p]) in its flow layer; returns the flows. */
function slideDots(p) {
  const d = DOTS[p], layer = $(d.svg).querySelector('.flowlayer');
  return d.paths.map(function (pts, j) { return Flow(layer, pts, d.I[j], DOT_STYLE.colour, 'f-pur'); });
}
/** A staged slide with charge dots that show from stage DOTS[p].from on. */
function dotSlide(p, k) {
  const flows = slideDots(p);
  staged(p, k, function (st) { flows.forEach(function (f) { f.show(st + 1 >= DOTS[p].from); }); });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
  $('preBtn').setAttribute('aria-expanded', 'false');
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= EXIT_TOL * Math.abs(a) + EXIT_SLACK ? 'ok' : 'no';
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
/* Four resistors in parallel across a source V (0–24 V). Each has V across it (slide 1), so i_k = V/R_k = V·G_k; the
   source current i = V·G_eq with G_eq = ΣG_k (slide 2). The stacked bar is the source current, LAB_BAR.w px long, made
   of the four branch currents to scale. */
/** Solve the lab: G_k (℧), G_eq (℧), i_k (A) and i (A) for source V (V) and resistances R (Ω). */
function labSolve(V, R) {
  const G = R.map(function (r) { return 1 / r; }), Geq = G.reduce(function (a, b) { return a + b; }, 0);
  return { G: G, Geq: Geq, ik: G.map(function (g) { return V * g; }), i: V * Geq };
}
/** Read the sliders, solve, and redraw the readouts, the stacked bar, the dots and the live line. */
function labDraw(flows) {
  const V = +$('Vs').value, R = [1, 2, 3, 4].map(function (k) { return +$('R' + k).value; }), s = labSolve(V, R);
  $('vVs').textContent = V + ' V'; $('Vs').setAttribute('aria-valuetext', V + ' volts');
  R.forEach(function (r, k) { $('vR' + (k + 1)).textContent = r + ' Ω'; $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  $('lvs').textContent = V + ' V';
  let x = LAB_BAR.x0;
  s.ik.forEach(function (c, k) {
    const w = s.i > 0 ? LAB_BAR.w * c / s.i : 0, bar = $('lb' + k), t = $('lt' + k);
    bar.setAttribute('x', x); bar.setAttribute('width', Math.max(0, w));
    t.setAttribute('x', x + w / 2); t.textContent = w > LAB_BAR.minLabel ? fx(c) + ' A' : '';
    x += w;
  });
  $('li').textContent = 'v = ' + V + ' V across every resistor; i = ' + fx(s.i) + ' A';
  const mx = Math.max.apply(null, s.ik);
  flows.forEach(function (f, k) { f.set(V > 0 ? LAB_DOT_MAX * s.ik[k] / mx : 0); });
  const sumIk = s.ik.reduce(function (a, b) { return a + b; }, 0);
  setKids($('liveeq'), ['G', H('sub', {}, ['eq']), ' = ' + R.map(function (r) { return '1/' + r; }).join(' + ') + ' = ' + fx(s.Geq) + ' ℧,  i = '
    + V + ' × ' + fx(s.Geq) + ' = ' + fx(s.i) + ' A,  ' + s.ik.map(fx).join(' + ') + ' = ' + fx(sumIk) + ' A']);
  $('labpar').setAttribute('aria-label', 'Four resistors in parallel across ' + V + ' V: branch currents ' + s.ik.map(fx).join(', ') + ' A, source current ' + fx(s.i) + ' A');
}
/** Build the lab: dots, sliders, first drawing. */
function lab() {
  const layer = $('labpar').querySelector('.flowlayer');
  const flows = LAB_X.map(function (x) { return Flow(layer, LAB_PATH(x), 1, DOT_STYLE.colour, 'f-pur'); });
  ['Vs', 'R1', 'R2', 'R3', 'R4'].forEach(function (id) { $(id).addEventListener('input', function () { labDraw(flows); }); });
  labDraw(flows);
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
  const sum = function (a) { return a.reduce(function (p, q) { return p + q; }, 0); };
  const N = SHOWN, one = cx(1, 0);
  const s2 = labSolve(N.s2.V, N.s2.R);
  if (s2.ik.some(function (c, k) { return !at(c, N.s2.i[k], 9); }) || !at(s2.i, N.s2.iTot, 9)) fail('slide 2 currents');
  if (!at(s2.Geq, N.s2.Geq, 9) || !at(1 / s2.Geq, N.s2.Req, 9) || !at(N.s2.two.R1 * N.s2.two.R2 / (N.s2.two.R1 + N.s2.two.R2), N.s2.two.Req, 9)) fail('slide 2 equivalents');
  const s3 = N.s3, rates = s3.L.map(function (l) { return s3.V / l; });
  if (rates.some(function (r, k) { return !at(r, s3.rate[k], 6); }) || !at(sum(rates), s3.rateTot, 6) || !at(s3.V / sum(rates) * 1e3, s3.Leq_mH, 9)) fail('slide 3 inductors');
  if (!at(1e3 / (1 / s3.L[0] + 1 / s3.L[1]), s3.Leq_mH, 9)) fail('slide 3 1/L_eq');
  const q = s3.C.map(function (c) { return c * s3.Vc * 1e6; });
  if (q.some(function (x, k) { return !at(x, s3.q_uC[k], 9); }) || !at(sum(q), s3.qTot_uC, 9) || !at(sum(q) / s3.Vc, s3.Ceq_uF, 9)) fail('slide 3 capacitors');
  const s4 = N.s4, Ys = s4.Y.map(function (y) { return cx(y.re, y.im); }), Yeq = Ys.reduce(cAdd, cx(0, 0));
  if (!at(Yeq.re, s4.Yeq.re, 9) || !at(Yeq.im, s4.Yeq.im, 9) || !at(cAbs(Yeq), s4.Yeq.mag, 9) || !at(angDeg(Yeq), s4.Yeq.deg, 2)) fail('slide 4 Y_eq');
  if (Ys.some(function (y, k) { return !at(cAbs(y), s4.mags[k], 2); })) fail('slide 4 magnitudes');
  const Zeq = cDiv(one, Yeq), invZ = Ys.map(function (y) { return cDiv(one, y); }).map(function (z) { return cDiv(one, z); }).reduce(cAdd, cx(0, 0));   /* 1/Z_eq = Σ 1/Z_k */
  if (!at(cAbs(Zeq), s4.Zeq.mag, 9) || !at(angDeg(Zeq), s4.Zeq.deg, 2) || !at(cAbs(cDiv(one, invZ)), s4.Zeq.mag, 9)) fail('slide 4 Z_eq');
  const z1 = cx(s4.two.Z1.re, s4.two.Z1.im), z2 = cx(s4.two.Z2.re, s4.two.Z2.im), zp = cDiv(cMul(z1, z2), cAdd(z1, z2));
  if (!at(zp.re, s4.two.Z.re, 9) || !at(zp.im, s4.two.Z.im, 9)) fail('slide 4 product over sum');
  const s5 = N.s5;
  if (!at(s5.I[0] + s5.I[1], s5.sum, 9) || !at(s5.I[1] - s5.I[0], s5.turned, 9)) fail('slide 5 current sources');
  const circ = (s5.V[0] - s5.V[1]) / (2 * s5.Rint);
  if (!at(circ, s5.circ, 9) || !at(s5.V[0] - circ * s5.Rint, s5.Vterm, 9) || !at(s5.V[1] + circ * s5.Rint, s5.Vterm, 9)) fail('slide 5 real sources');
  const W = N.worked, yR = cx(1 / W.R, 0), yL = cDiv(one, cx(0, W.W * W.L)), yC = cx(0, W.W * W.C), y = cAdd(cAdd(yR, yL), yC), V = cx(W.V, 0);
  if (!at(yR.re, W.Y.R, 9) || !at(yL.im, W.Y.L, 9) || !at(yC.im, W.Y.C, 9)) fail('worked admittances');
  if (!at(y.re, W.Ytot.re, 9) || !at(y.im, W.Ytot.im, 9) || !at(cAbs(y), W.Ytot.mag, 9) || !at(angDeg(y), W.Ytot.deg, 2)) fail('worked Y');
  const I = cMul(y, V);
  if (!at(cAbs(I), W.I.mag, 9) || !at(angDeg(I), W.I.deg, 2) || !at(I.re, W.I.re, 9) || !at(I.im, W.I.im, 9)) fail('worked I');
  const iR = cMul(yR, V), iL = cMul(yL, V), iC = cMul(yC, V);
  if (!at(cAbs(iR), W.IR, 9) || !at(cAbs(iL), W.IL, 9) || !at(cAbs(iC), W.IC, 9) || !at(W.IR + W.IL + W.IC, W.peaks, 9)) fail('worked branch currents');
  const E = N.exit;
  if (!at(3 * 6 / 9, E.q1, 9) || !at(2 + 4, E.q2, 9) || !at(3 - 2, E.q3, 9) || !at(cAbs(cx(0.3, 0.6 - 0.2)), E.q4, 9)) fail('exit ticket');
  const X = N.exp, e1a = labSolve(12, [12, 12, 12, 12]), e1b = labSolve(12, [12, 12, 12, 4]);
  if (e1a.ik.some(function (c, k) { return !at(c, X.e1.before[k], 9); }) || !at(e1b.ik[3], X.e1.i4, 9) || !at(e1a.i, X.e1.iBefore, 9) || !at(e1b.i, X.e1.iAfter, 9)) fail('experiment 1');
  const e2 = labSolve(12, [8, 8, 8, 8]);
  if (!at(e2.Geq, X.e2.Geq, 9) || !at(1 / e2.Geq, X.e2.Req, 9) || !at(e2.i, X.e2.i, 9) || !at(e2.ik[0], X.e2.each, 9)) fail('experiment 2');
  const e3 = labSolve(12, [2, 3, 4, 6]);
  if (!at(e3.i, X.e3.i, 9) || !at(e3.Geq, X.e3.Geq, 9)) fail('experiment 3');
  const e4 = labSolve(24, [6, 8, 12, X.e4.R4]);
  if (!at(e4.i, 12, 9) || !at(e4.Geq, X.e4.Geq, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); dotSlide('s1', 1); dotSlide('s2', 2); dotSlide('s3', 3); dotSlide('s4', 4); staged('s5', 5); staged('s6', 6);
  exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
