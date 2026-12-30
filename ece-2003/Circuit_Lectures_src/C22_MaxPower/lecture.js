/* C22 MAXIMUM POWER TRANSFER v2.0.0 (C22_MaxPower/lecture.js)
   v2.0.0 (30 Dec 2026): this script exactly as on the page Doug played ("maximum power good to go", version
   1798637007-dc2a, its "v1.1.0 mockup"), built with its own layout (build.py build_page): the worked examples of slides
   3 to 5 solved by node voltages (node A the source node, node B the node equation, grounds drawn), no lecture numbers
   in the text, Back to the lecture from the lower sections (WAY BACK). The history below is v1.x's; its "x" node and
   KCL at x are now node B and its node equation.
   Its history:
   The page "C22 Maximum Power Transfer" slide mockups (168,615 bytes, SHA-256 70fd34ce…2beae4, claude.ai artifact
   83d488b7-8460-4d15-bdd6-a06443bc7821): the opening (choose the load, or choose the source?), six teaching slides
   (slide 1 the derivation of R_L = R_Th and p_max, slide 2 the power curve, slide 3 a Type 1 worked example, slide 4
   efficiency, slide 5 a Type 2 worked example with a dependent source, slide 6 a fixed load with an adjustable source),
   the summary with a checked exit ticket, the maximum power lab and four experiments with a worksheet. The first release
   of C22 (v1.0.0). The page markup is C22_MaxPower/body.html; this script runs each player and its staged parts, solves
   and plots the lab and keeps the worksheet. Built on shell v05 (its players) and core v2 (its number format and DOM
   helpers), as C16 and C17. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, DC, resistive load. A linear source seen from terminals a and b is its Thévenin equivalent V_Th in
   series with R_Th; the load is a resistor R_L ≥ 0. The lab: V_Th (1 to 24 V), R_Th (0 to 20 Ω) and R_L (0 to 60 Ω).
   Voltages in V, currents in A, resistances in Ω, powers in W, efficiency η as a fraction (shown in %).
   Sign conventions: i_L flows from terminal a through R_L to terminal b (clockwise in the loop: out of the source's +
   terminal, through R_Th, then down through the load); v_L is measured across R_L, + at a. A power is absorbed by a
   resistor and delivered by a source; efficiency is the load's power over the power the sources deliver. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Lab: the page's sliders as the lab opens (slides 1 and 2: 12 V behind 6 Ω, with a 3 Ω load). */
const LAB_DEF = { V: 12, R: 6, RL: 3 };   /* V, Ω, Ω */
const FAR = 5;                            /* warning: R_L more than FAR times R_Th, or below R_Th/FAR (no unit) */
const RL_MAX = 60;                        /* Ω, the right end of the lab plot (the R_L slider maximum) */
const N_PTS = 240;                        /* samples per lab curve */
const RL_MIN_IDEAL = 0.5;                 /* Ω: with R_Th = 0 the curve V²/R_L has no finite value at R_L = 0, so it starts here */
const PX0 = 60, PY0 = 262, PW = 520, PH = 210;   /* lab plot frame, SVG user units: left, bottom (origin), width, height */
const N_TICK = 4;                         /* power-axis steps (labels at 1/4, 2/4, 3/4 and 4/4 of the top) */
const NICE = [1, 2, 2.5, 5, 10];          /* a power-axis step is one of these times a power of ten */
const OFF = -20;                          /* SVG units: where a marker with nothing to mark is parked, outside the plot */
const SIG = 3;                            /* significant figures of a lab readout (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a readout smaller than this in size prints 0 */
const PCT = 100;                          /* a fraction shown in % */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  pre: { V: 12, R: 6, best: 6, pmax: 6, p3: 5.33, p12: 5.33, i3: 1.33, i12: 0.667 },
  s1: { V: 12, R: 6, pmax: 6, IN: 2 },
  s2: { V: 12, R: 6, p30: 3.33, pair: [[3, 12, 5.33], [2, 18, 4.5]], RR: 36, k2: 0.889 },
  s3: { V: 30, R1: 6, R2: 12, Is: 1, R3: 4, vxoc: 24, i1: 1, i2: 2, Voc: 24, vxsc: 12, Isc: 3, Rpar: 4, Rth: 8, pmax: 18, iL: 1.5 },
  s4: { V: 12, R: 6, eta6: 0.5, p6: 6, p18: 4.5, eta18: 0.75, p54: 2.16, eta54: 0.9,
    orig: { RL: 8, vx: 18, i1: 2, P30: 60, PIs: 18, total: 78, PR: [24, 27, 9, 18], eta: 0.231 }, hi: { V1: 1, R1: 1, Is: 1, V: 2, R: 1, va: 1, eta: 1 } },
  s5: { V: 24, R1: 12, R2: 4, g: 2, R3: 2, vxoc: 12, i1: 1, Voc: 12, vxsc: 6, i1sc: 1.5, Isc: 3, Rth: 4, Roff: 5, vxt: 2, vT: 4, i1t: -0.167, dept: -0.333, pmax: 9, iL: 1.5 },
  s6: { V: 20, RL: 10, p: [[10, 10], [5, 17.8], [0, 40]], iMax: 2 },
  exit: { q1: 9, q2: 10, q3: 5, q4: 17.1 },
  exp: { e1: { pmax: 12, p9: 9, partner: 1 }, e2: { RL: 6, pmax: 24 }, e3: { RL: 24, i: 0.4, p: 3.84, frac: 0.64 },
    e4: { V: 5, R: 2, pL: 3.13, va: 2.5, i3V: 0.25, given: 3.25, eta: 0.962 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C22-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C22_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const RICH_SUB_RE = /_([A-Za-z0-9]+)/;    /* in a chip name or a lab line, _xx marks a subscript (the page's rich()) */
const FIG_SUB_DY = 4, FIG_SUB_FS = '85%'; /* SVG subscript drop (user units) and size, as the page's figures (core's SUB_DY is 5) */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The question', 'The model', 'The two ends', 'Two questions'],
  s1: ['The current', 'p_L', 'Slope zero', 'R_L = R_Th', 'Norton form', 'A maximum'],
  s2: ['The curve', 'Both ends', 'The peak', 'Pairs', 'Broad'],
  s3: ['Type 1', 'Step 1: V_oc', 'Step 2: I_sc', 'Step 3: R_Th', 'Load, p_max'],
  s4: ['Efficiency', 'At the match', 'Past the peak', 'Two goals', 'The real circuit'],
  s5: ['Type 2', 'Step 1: V_oc', 'Step 2: I_sc', 'Step 3: R_Th', 'Test source', 'Load, p_max'],
  s6: ['Turn it round', 'Derivative', 'The numbers', 'Which side?', 'Loudspeakers']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout to SIG significant figures (the page's f3): 0 below SHOW_ZERO in size, true minus, no "-0". */
function f3(x) {
  if (Math.abs(x) < SHOW_ZERO) return '0';
  return String(+x.toPrecision(SIG)).replace('-', MINUS);
}
/** A fraction as a percentage to SIG significant figures. */
function pc(x) { return f3(PCT * x) + ' %'; }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill element el with text t in which _xx marks a subscript (DOM nodes only). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  t.split(RICH_SUB_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) { kids.push(document.createTextNode(p)); return; }
    if (!svg) { kids.push(H('sub', {}, [p])); return; }
    const a = document.createElementNS(SVG_NS, 'tspan'), b = document.createElementNS(SVG_NS, 'tspan');
    a.setAttribute('dy', FIG_SUB_DY); a.setAttribute('font-size', FIG_SUB_FS); a.textContent = p;
    b.setAttribute('dy', -FIG_SUB_DY); b.textContent = '\u200b';
    kids.push(a, b);
  });
  setKids(el, kids);
}
/** Load power (W) of V (V) behind R (Ω) into RL (Ω): the course's p_L = V² R_L/(R_Th + R_L)². */
function pLoad(V, R, RL) { return V * V * RL / ((R + RL) * (R + RL)); }
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── WAY BACK ─────────────────────────────────────────────────────────────────────────────────────
let lastSection = 'derive', armed = false;   /* the slide the student was last on: where "Back to the lecture" goes */
/** Remember section id as the last one played (from the first press on; drawing the page does not count). */
function seen(id) { return function () { if (armed) { lastSection = id; $('backnav').setAttribute('href', '#' + id); } }; }
/** Every "Back to the lecture" button, and the Lecture tab: the slide last played, at the stage it was left on. */
function wayBack() {
  armed = true;
  const go = function (e) { e.preventDefault(); $(lastSection).scrollIntoView({ behavior: 'smooth' }); };
  document.querySelectorAll('.bk').forEach(function (b) { b.onclick = go; });
  $('backnav').onclick = go;
}
// ── END WAY BACK ─────────────────────────────────────────────────────────────────────────────────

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
  const chips = CHIPS[p].map(function (nm, i) {
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm.replace(/_/g, '') });
    rich(b, (i + 1) + ' ' + nm);
    return b;
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    seen(sec.id)();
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
/** The players of slide 1 (the derivation), slide 2 (the curve), slide 3 (Type 1), slide 4 (efficiency), slide 5
    (Type 2) and slide 6 (a fixed load). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(function (p, i) { staged(p, i + 1); });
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
/* A Thévenin source V_Th in series with R_Th driving R_L: one loop, one current i_L = V_Th/(R_Th + R_L), from a through
   R_L to b; v_L = i_L R_L (+ at a); p_L = i_L² R_L; the source gives V_Th i_L and R_Th takes i_L² R_Th; η = R_L/(R_Th + R_L)
   for the equivalent; p_max = V_Th²/(4R_Th) at R_L = R_Th when R_Th > 0. With R_Th = 0 and R_L = 0 there is no finite
   answer, and the lab says so. */
const LAB = Object.assign({}, LAB_DEF);
/** The operating point at V (V), R (Ω), RL (Ω): every lab quantity, or null for an ideal source shorted. */
function labSolve(V, R, RL) {
  if (R + RL === 0) return null;
  const i = V / (R + RL);              /* A, from a through R_L to b */
  return { i: i, vL: i * RL, pL: i * i * RL, pR: i * i * R, ps: V * i, eta: RL / (R + RL), pmax: R > 0 ? V * V / (4 * R) : Infinity };
}
/** A power-axis top at or above y: N_TICK steps of a NICE multiple of a power of ten. */
function niceTop(y) {
  const raw = y / N_TICK, p = Math.pow(10, Math.floor(Math.log10(raw)));
  return N_TICK * NICE.find(function (m) { return m * p >= raw - 1e-12; }) * p;
}
/** x of load resistance r (Ω) on the lab plot. */
function plotX(r) { return PX0 + r / RL_MAX * PW; }
/** Set the slider readouts and the figure's values for V, R, RL. */
function labValues(V, R, RL) {
  putText('vV', V + ' V'); $('V').setAttribute('aria-valuetext', V + (V === 1 ? ' volt' : ' volts'));
  putText('vR', f3(R) + ' Ω'); $('R').setAttribute('aria-valuetext', f3(R) + (R === 1 ? ' ohm' : ' ohms'));
  putText('vRL', f3(RL) + ' Ω'); $('RL').setAttribute('aria-valuetext', f3(RL) + (RL === 1 ? ' ohm' : ' ohms'));
  putText('lV', V + ' V'); putText('lR', f3(R) + ' Ω'); putText('lRL', f3(RL) + ' Ω');
}
/** Park the plot's markers outside the plot and empty its curves (nothing finite to draw). */
function labPark() {
  ['lcp', 'lce'].forEach(function (id) { $(id).setAttribute('points', ''); });
  ['lop', 'loe', 'lpkd'].forEach(function (id) { $(id).setAttribute('cx', OFF); $(id).setAttribute('cy', OFF); });
  ['x1', 'x2'].forEach(function (a) { $('lpk').setAttribute(a, OFF); });
}
/** The plain-words warning for the setting, or '' (the page's: a short, an ideal source, near a short, near an open). */
function labWarn(V, R, RL, s) {
  if (RL === 0) return 'R_L = 0: a short. i_L = V_Th/R_Th = ' + f3(s.i) + ' A flows, but v_L = 0, so p_L = 0 and η = 0. All ' + f3(s.ps) + ' W heats R_Th.';
  if (R === 0) return 'R_Th = 0: an ideal source has no peak. p_L = V_Th²/R_L keeps rising as R_L falls; every real source has some R_Th. The curve is plotted from R_L = ' + RL_MIN_IDEAL + ' Ω: at R_Th = 0 a short draws unlimited current.';
  if (RL < R / FAR) return 'R_L is far below R_Th: nearly a short. Large current, little voltage: p_L is only ' + pc(s.pL / s.pmax) + ' of p_max, and η = ' + pc(s.eta) + '.';
  if (RL > FAR * R) return 'R_L is far above R_Th: nearly an open circuit. η = ' + pc(s.eta) + ' is high, but p_L is only ' + pc(s.pL / s.pmax) + ' of p_max.';
  return '';
}
/** Draw the lab: readouts, curves and markers, the live lines and any warning. */
function labDraw() {
  const V = LAB.V, R = LAB.R, RL = LAB.RL, s = labSolve(V, R, RL), L = $('liveeq');
  labValues(V, R, RL);
  if (!s) {                            /* R_Th = 0 and R_L = 0: an ideal source shorted */
    ['lrv', 'lrp', 'lrm', 'lre', 'lrs'].forEach(function (id) { rich($(id), ''); });
    rich($('lri'), 'i_L: no finite value');
    labPark();
    for (let k = 1; k <= N_TICK; k++) putText('ly' + k, '');
    const w = H('div', { 'class': 'warn' }); rich(w, 'R_Th = 0 and R_L = 0: an ideal source shorted. The current would be infinite; no real source can do this. Raise R_Th or R_L.');
    setKids(L, [w]);
    L.classList.add('clip');
    $('flabplot').setAttribute('aria-label', 'Load power and efficiency against load resistance: nothing to plot, an ideal source shorted.');
    return;
  }
  rich($('lri'), 'i_L = ' + f3(s.i) + ' A'); rich($('lrv'), 'v_L = ' + f3(s.vL) + ' V'); rich($('lrp'), 'p_L = ' + f3(s.pL) + ' W');
  rich($('lrm'), R > 0 ? 'p_max = ' + f3(s.pmax) + ' W at ' + f3(R) + ' Ω' : 'p_max: no peak (R_Th = 0)');
  rich($('lre'), 'η = ' + pc(s.eta)); rich($('lrs'), 'source gives ' + f3(s.ps) + ' W');
  /* the curves: p_L (W) and η (0 to 1) against R_L from 0 (or RL_MIN_IDEAL for an ideal source) to RL_MAX */
  const pts = [];
  let top = 0;
  for (let k = 0; k <= N_PTS; k++) {
    const r = R > 0 ? RL_MAX * k / N_PTS : Math.max(RL_MIN_IDEAL, RL_MAX * k / N_PTS), p = pLoad(V, R, r);
    pts.push([r, p]); top = Math.max(top, p);
  }
  top = niceTop(top);
  for (let k = 1; k <= N_TICK; k++) putText('ly' + k, f3(top * k / N_TICK));
  const Y = function (p) { return PY0 - p / top * PH; };
  $('lcp').setAttribute('points', pts.map(function (q) { return plotX(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '));
  $('lce').setAttribute('points', pts.map(function (q) { return plotX(q[0]).toFixed(1) + ',' + (PY0 - q[0] / (R + q[0]) * PH).toFixed(1); }).join(' '));
  $('lop').setAttribute('cx', plotX(RL).toFixed(1)); $('lop').setAttribute('cy', Y(s.pL).toFixed(1));
  $('loe').setAttribute('cx', plotX(RL).toFixed(1)); $('loe').setAttribute('cy', (PY0 - s.eta * PH).toFixed(1));
  const pk = R > 0 && R <= RL_MAX;
  $('lpk').setAttribute('x1', pk ? plotX(R) : OFF); $('lpk').setAttribute('x2', pk ? plotX(R) : OFF);
  $('lpk').setAttribute('y1', PY0); $('lpk').setAttribute('y2', pk ? Y(s.pmax) : PY0);
  $('lpkd').setAttribute('cx', pk ? plotX(R).toFixed(1) : OFF); $('lpkd').setAttribute('cy', pk ? Y(s.pmax).toFixed(1) : OFF);
  const lines = [['li', 'i_L = V_Th/(R_Th + R_L) = ' + V + '/(' + f3(R) + ' + ' + f3(RL) + ') = ' + f3(s.i) + ' A, from a through R_L to b'],
    ['lv', 'v_L = i_L R_L = ' + f3(s.vL) + ' V'], ['lp', 'p_L = i_L² R_L = ' + f3(s.pL) + ' W'],
    ['lp', R > 0 ? 'p_max = V_Th²/(4R_Th) = ' + f3(s.pmax) + ' W, at R_L = R_Th = ' + f3(R) + ' Ω' : 'p_max: none, R_Th = 0'],
    ['le', 'η = R_L/(R_Th + R_L) = ' + pc(s.eta) + ' (the Thévenin equivalent)']];
  const warn = labWarn(V, R, RL, s);
  if (warn) lines.push(['warn', warn]);
  const kids = lines.map(function (q) { const d = H('div', { 'class': q[0] }); rich(d, q[1]); return d; });
  setKids(L, kids);
  L.classList.toggle('clip', !!warn);
  $('flabplot').setAttribute('aria-label', 'Load power and efficiency against load resistance for the slider values. ' + kids.map(function (e) { return e.textContent; }).join('; '));
}
/** Build the lab: the three sliders. */
function lab() {
  ['V', 'R', 'RL'].forEach(function (k) {
    const sl = $(k);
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
    const lines = ['ECE 2003 · Maximum Power Transfer ' + $('badge').textContent + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the figures the page prints). */
function checkModel() {
  const at = function (x, y) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y) || 1)) - SIG + 1) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const par = function (a, b) { return a * b / (a + b); };
  const P = SHOWN.pre;
  if (!at(pLoad(P.V, P.R, P.best), P.pmax) || !at(pLoad(P.V, P.R, 3), P.p3) || !at(pLoad(P.V, P.R, 12), P.p12) || !at(P.V / (P.R + 3), P.i3) || !at(P.V / (P.R + 12), P.i12)) fail('predict');
  const A = SHOWN.s1;
  if (!at(A.V * A.V / (4 * A.R), A.pmax) || !at(A.V / A.R, A.IN) || !at(A.IN * A.IN * A.R / 4, A.pmax)) fail('slide 1');
  const B = SHOWN.s2;
  if (!at(pLoad(B.V, B.R, 30), B.p30) || !B.pair.every(function (q) { return at(pLoad(B.V, B.R, q[0]), q[2]) && at(pLoad(B.V, B.R, q[1]), q[2]) && at(q[0] * q[1], B.R * B.R); })
    || !at(B.R * B.R, B.RR) || !at(4 * 2 / 9, B.k2)) fail('slide 2');
  /* Slide 3 (Type 1): the node equation at B, open and shorted; R_Th with the sources off. */
  const C = SHOWN.s3, vxo = (C.V / C.R1 + C.Is) / (1 / C.R1 + 1 / C.R2), vxs = (C.V / C.R1 + C.Is) / (1 / C.R1 + 1 / C.R2 + 1 / C.R3);
  const Rt = par(C.R1, C.R2) + C.R3;
  if (!at(vxo, C.vxoc) || !at((C.V - vxo) / C.R1, C.i1) || !at(vxo / C.R2, C.i2) || !at(vxo, C.Voc) || !at(vxs, C.vxsc) || !at(vxs / C.R3, C.Isc)
    || !at(par(C.R1, C.R2), C.Rpar) || !at(Rt, C.Rth) || !at(C.Voc / C.Isc, C.Rth) || !at(C.Voc * C.Voc / (4 * Rt), C.pmax) || !at(C.Isc * C.Isc * Rt / 4, C.pmax)
    || !at(C.Voc / (2 * Rt), C.iL)) fail('slide 3');
  /* Slide 4: efficiency of the equivalent, then slide 3's circuit with its 8 Ω load and the 100 % example. */
  const D = SHOWN.s4, eta = function (R, RL) { return RL / (R + RL); }, O = D.orig;
  const vxL = (C.V / C.R1 + C.Is) / (1 / C.R1 + 1 / C.R2 + 1 / (C.R3 + O.RL)), i1L = (C.V - vxL) / C.R1, iL = vxL / (C.R3 + O.RL);
  const PR = [i1L * i1L * C.R1, vxL * vxL / C.R2, iL * iL * C.R3, iL * iL * O.RL], total = C.V * i1L + vxL * C.Is;
  if (!at(eta(D.R, D.R), D.eta6) || !at(pLoad(D.V, D.R, D.R), D.p6) || !at(pLoad(D.V, D.R, 18), D.p18) || !at(eta(D.R, 18), D.eta18) || !at(pLoad(D.V, D.R, 54), D.p54) || !at(eta(D.R, 54), D.eta54)
    || !at(vxL, O.vx) || !at(i1L, O.i1) || !at(C.V * i1L, O.P30) || !at(vxL * C.Is, O.PIs) || !at(total, O.total) || !PR.every(function (q, k) { return at(q, O.PR[k]); })
    || !at(PR[3] / total, O.eta)) fail('slide 4');
  const Hh = D.hi, vaH = (Hh.V1 / Hh.R1 + Hh.Is) / (1 / Hh.R1 + 1 / Hh.R);
  if (!at(Hh.V1 + Hh.Is * Hh.R1, Hh.V) || !at(Hh.R1, Hh.R) || !at(vaH, Hh.va) || Math.abs(Hh.V1 - vaH) > 1e-12 || !at((vaH * vaH / Hh.R) / (vaH * Hh.Is), Hh.eta)) fail('slide 4, 100 %');
  /* Slide 5 (Type 2): i₁ = (V − V_B)/R₁, the node equation at B: 3i₁ = V_B/R₂ (+ V_B/R₃ shorted); the test source with V off. */
  const E = SHOWN.s5, k1 = 1 + E.g, vo = k1 * E.V / E.R1 / (k1 / E.R1 + 1 / E.R2), vs = k1 * E.V / E.R1 / (k1 / E.R1 + 1 / E.R2 + 1 / E.R3);
  const vt = 1 / (k1 / E.R1 + 1 / E.R2), vT = vt + E.R3;   /* 1 A test: (1 + g)(−V_B/R₁) + 1 = V_B/R₂ */
  if (!at(vo, E.vxoc) || !at((E.V - vo) / E.R1, E.i1) || !at(vo, E.Voc) || !at(vs, E.vxsc) || !at((E.V - vs) / E.R1, E.i1sc) || !at(vs / E.R3, E.Isc)
    || !at(E.Voc / E.Isc, E.Rth) || !at(par(E.R1, E.R2) + E.R3, E.Roff) || !at(vt, E.vxt) || !at(vT, E.vT) || !at(vT / 1, E.Rth) || !at(-vt / E.R1, E.i1t)
    || !at(-E.g * vt / E.R1, E.dept) || !at(E.Voc * E.Voc / (4 * E.Rth), E.pmax) || !at(E.Isc * E.Isc * E.Rth / 4, E.pmax) || !at(E.Voc / (2 * E.Rth), E.iL)) fail('slide 5');
  const F = SHOWN.s6;
  if (!F.p.every(function (q) { return at(pLoad(F.V, q[0], F.RL), q[1]); }) || !at(F.V / F.RL, F.iMax)) fail('slide 6');
  /* Exit ticket. Q3: 20 V through 4 Ω to x, 4 Ω to b, 3 Ω to a. Q4: slide 5 with R_L = 4 Ω, efficiency over the sources that deliver. */
  const X = SHOWN.exit, V3 = 20 * 4 / 8, R3 = par(4, 4) + 3;
  const vx4 = k1 * E.V / E.R1 / (k1 / E.R1 + 1 / E.R2 + 1 / (E.R3 + E.Rth)), i14 = (E.V - vx4) / E.R1, iL4 = vx4 / (E.R3 + E.Rth);
  if (!at(18 * 18 / (4 * 9), X.q1) || !at(2 * 2 * 10 / 4, X.q2) || !at(V3 * V3 / (4 * R3), X.q3) || !at(PCT * iL4 * iL4 * E.Rth / (E.V * i14 + vx4 * E.g * i14), X.q4)) fail('exit ticket');
  const Q = SHOWN.exp, va4 = (3 / 2 + 1) / (1 / 2 + 1 / 2);
  if (!at(12 * 12 / 12, Q.e1.pmax) || !at(pLoad(12, 3, 9), Q.e1.p9) || !at(3 * 3 / 9, Q.e1.partner) || !at(pLoad(12, 3, Q.e1.partner), Q.e1.p9)) fail('experiment 1');
  if (!at(6, Q.e2.RL) || !at(24 * 24 / 24, Q.e2.pmax)) fail('experiment 2');
  if (!at(0.8 * 6 / 0.2, Q.e3.RL) || !at(12 / (6 + Q.e3.RL), Q.e3.i) || !at(pLoad(12, 6, Q.e3.RL), Q.e3.p) || !at(pLoad(12, 6, Q.e3.RL) / 6, Q.e3.frac)) fail('experiment 3');
  if (!at(3 + 1 * 2, Q.e4.V) || !at(2, Q.e4.R) || !at(pLoad(5, 2, 2), Q.e4.pL) || !at(va4, Q.e4.va) || !at((3 - va4) / 2, Q.e4.i3V) || !at(3 * (3 - va4) / 2 + va4 * 1, Q.e4.given)
    || !at(pLoad(5, 2, 2) / (3 * (3 - va4) / 2 + va4 * 1), Q.e4.eta)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet(); wayBack();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────

startLecture();
