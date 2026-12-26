/* C4 THE PASSIVE SIGN CONVENTION AND POWER BALANCE v2.0.0 (C4/lecture.js)
   The page "The Passive Sign Convention and Power Balance: slide mockups" (artifact 4zHj9k1NVRDJJ2WjauYZMh, briefing
   2026-12-21_ClaudeCode_briefing_ECE2003-C4_v2.0.0.md; a demo release that Doug reviews live): the opening, four teaching
   slides, a worked example, the summary with a checked exit ticket, the lab and four experiments with a worksheet. The page
   markup is C4/body.html; this script runs each player and its staged parts, draws the circuit and its charge dots, drives
   slide 1's element, solves the lab and keeps the worksheet. Built on shell v05 and core/v2 (circuit core, ladder), as C1
   and C2 v2.
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω (the KCL and KVL lectures' circuit); R4's
   place can hold instead an ideal battery (a constant voltage, + at the top, no internal resistance). Every case is solved
   by the circuit core: voltages in V, currents in A, powers in W, energy in J.
   Sign conventions (the references drawn on the page): the source current i_s is taken up through the source, entering its
   − terminal; i1 from node 1 to node A through R1; i2 from A down through R2; i3 from A to B through R3 and on down into
   the + terminal of R4 or of the battery. Every element is on the passive sign convention: p = v i when the current arrow
   enters the + terminal, p = −v i when it enters the − terminal, and p is the power the element ABSORBS (negative p: it
   delivers). A source's power is shown as the power it DELIVERS, −p ≥ 0 (Doug, 25 Dec 2026: "source power: always
   delivered"), except while it absorbs (p > 0, acting as a load, e.g. a battery being charged); the balance is shown as
   power delivered = power absorbed. Node voltages are measured from the reference node (0 V).
   Charge dots are + charge moving the way the current flows: along the arrow for a positive current, against it for a
   negative one. Spacing shows the size of the current; every dot moves at one speed (schematic, not to scale). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Slide 1: the element's presets per stage [v (V), i (A), arrow enters +?], and the signed power bar (px of 680×300). */
const S1_PRESET = [[6, 2, true], [6, 2, true], [6, 2, false], [6, 2, true], [6, -2, false], [6, 2, true]];
const PBAR = { x0: 470, pxPerW: 5, maxW: 160, minW: 2 };   /* bar starts at x0 (p = 0); 5 px per W, at most 160 px */
const P_ZERO = 1e-9;                      /* W: a slide-1 power smaller than this is 0 ("neither") */
/* The circuit: the shell's ladder, a battery that can take R4's place, and the dot paths of i_s, i2 and i3. */
const SRC_MARK = { plus: [100, 154], minus: [100, 176], val: [62, 166] };   /* px: source + and − marks, value label (right end) */
const FLOW_PTS = [[[100, 260], [100, 60], [420, 60]], [[420, 60], [420, 260], [100, 260]], [[420, 60], [560, 60], [560, 260], [100, 260]]];
const BAT = { cover: [545, 182, 34, 66], wire: 'M560,185 V206 M560,224 V245', long: [542, 206, 578, 206, 3], short: [550, 220, 570, 220, 5],
  labCover: [574, 204, 104, 26], lab: [584, 222] };      /* px: the battery drawn over R4 (as on slides 4 and 5) */
const S4_VB = [2, 2, 2, 8, 7.2];          /* V: slide 4's battery per stage */
const VB_WORKED = 15;                     /* V: the worked example's battery */
const DOT_SAT_A = DOT_STYLE.colour.gapPerA / DOT_STYLE.colour.gapMin;   /* A: above this the dots are at their closest (≈ 8.2 A) */
/* Numbers the slides show, checked against the core in checkModel (A, V, W). */
const SHOWN = {
  normal: { p: { s: -36, 1: 18, 2: 12, 3: 4, 4: 2 }, del: 36, abs: 36, wrong: 72, is: 3, i2: 2, i3: 1, v1: 6 },
  rev2: { i2: -2, v2: 6, p: 12 },
  bat2: { is: 3, i2: 2, i3: 1, pB: 2 },
  bat8: { vA: 96 / 13, is: 2.31, i2: 2.46, i3: -0.154, delB: 1.23 },
  change: { VB: 7.2 },
  worked: { is: 1.5, v1: 3, v2: 9, i2: 3, v3: -6, i3: -1.5, p: { 1: 4.5, 2: 27, 3: 9 }, del: { s: 18, 4: 22.5 }, total: 40.5 },
  yourTurn: { V: 11, VB: 4, vA: 6, i3: 0.5, pB: 2 },
  exit: { v: 4, i: 2, p: -8, pB: 2 }
};
const VA_BAT = { s: 6, b: 3, d: 13 };     /* node A with the battery: vA = (6 Vs + 3 VB) / 13 for R1 2, R2 3, R3 4 Ω */
/* Lab. */
const LAB_DEF = { V: 12, VB: 2 };         /* V: source and battery as the lab opens (R4 in place) */
const CENTS = 100;                        /* per W: the balance line rounds powers to 0.01 W */
const LAB_ZERO = 0.005;                   /* V, A, W: smaller magnitudes show as 0 and neither absorb nor deliver */
const KJ = 1000;                          /* J: the energy counter changes to kJ at this */
const SNAP = 1e9;                         /* a value is rounded to 1e-9 of its unit before it is shown, so solver round-off
                                             (9.9999999999 V) does not change the digits shown */
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C4-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C4_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['By eye', 'Arrows first', 'Two views', 'One rule'],
  s1: ['Two references', 'Enters +', 'Enters −', 'The sign', 'Flip both', 'Resistors'],
  s2: ['References', 'The source', 'R1', 'R2 to R4', 'Balance', 'The check'],
  s3: ['Arrow upward', 'Enters −', 'Flip + and −', 'Same answer'],
  s4: ['2 V battery', 'Same currents', 'It absorbs', '8 V: it delivers', 'Changeover'],
  s5: ['The source', 'R1 and R2', 'R3', 'The battery', 'Balance', 'Who delivers']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT ──────────────────────────────────────────────────────────────────────────────────────
/** Draw the circuit (wires, resistors, source with marks and value V volts) into the group p-base. */
function mountBase(p, V) {
  setKids($(p + '-base'), [ladderBody(p, LADDER),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle'),
    svgT(SRC_MARK.val[0], SRC_MARK.val[1], [V + ' V'], 'tl', 'end', p + '-vl')]);
}
/** Dots of a current that may be negative: two flows, one along the path and one back along it; set(i) runs the one
    that matches the sign of i (A) and empties the other. */
function SignedFlow(layer, pts, i) {
  const back = pts.slice().reverse();
  const f = { fwd: Flow(layer, pts, Math.max(i, 0), DOT_STYLE.colour, 'f-blue'), rev: Flow(layer, back, Math.max(-i, 0), DOT_STYLE.colour, 'f-blue') };
  f.set = function (x) { f.fwd.set(Math.max(x, 0)); f.rev.set(Math.max(-x, 0)); };
  f.count = function () { return f.fwd.dots.length + f.rev.dots.length; };
  return f;
}
/** Blue charge dots of i_s, i2 and i3 (A) in the group p-dots; returns the three signed flows. */
function addFlows(p, c) {
  const L = $(p + '-dots');
  return [c.s, c['2'], c['3']].map(function (i, k) { return SignedFlow(L, FLOW_PTS[k], i); });
}
/** Netlist at source V (V); k.bat puts a battery of k.VB (V, + at the top) in R4's place. */
function c4Net(V, k) {
  const R = LADDER;
  return { elements: [{ id: 's', type: 'V', a: '1', b: GROUND, value: V }, { id: '1', type: 'R', a: '1', b: 'A', value: R.R1 },
    { id: '2', type: 'R', a: 'A', b: GROUND, value: R.R2 }, { id: '3', type: 'R', a: 'A', b: 'B', value: R.R3 },
    k.bat ? { id: '4', type: 'V', a: 'B', b: GROUND, value: k.VB } : { id: '4', type: 'R', a: 'B', b: GROUND, value: R.R4 }] };
}
/** Solve at source V (V) in case k. Returns node voltages V, element voltages v (+ mark minus − mark), currents i along
    the drawn arrows and powers p ABSORBED on the passive sign convention, for s, 1, 2, 3 and 4 (R4 or the battery). */
function solveC4(V, k) {
  const r = solveDC(c4Net(V, k)), out = { V: { 1: r.V('1'), A: r.V('A'), B: r.V('B') }, v: {}, i: {}, p: {} };
  ['s', '1', '2', '3', '4'].forEach(function (id) { out.v[id] = r.v(id); out.i[id] = r.i(id); });
  out.i.s = -r.i('s');                    /* the core gives a source's current + → − inside; i_s is drawn up, entering − */
  ['1', '2', '3', '4'].forEach(function (id) { out.p[id] = out.v[id] * out.i[id]; });   /* arrows enter + : p = v i */
  out.p.s = -out.v.s * out.i.s;           /* i_s enters − : p = −v i */
  return out;
}
/** Dot currents (A) of a solved case, by flow: source, R2, R3 branch. */
function flowI(e) { return { s: e.i.s, 2: e.i['2'], 3: e.i['3'] }; }
/** The battery drawn over R4, labelled VB volts. */
function batteryG(VB) {
  const c = BAT.cover, l = BAT.labCover;
  return S('g', {}, [S('rect', { x: c[0], y: c[1], width: c[2], height: c[3], 'class': 'bgr' }), S('path', { d: BAT.wire, 'class': 'wire' }),
    S('line', { x1: BAT.long[0], y1: BAT.long[1], x2: BAT.long[2], y2: BAT.long[3], 'class': 'wire', 'stroke-width': BAT.long[4] }),
    S('line', { x1: BAT.short[0], y1: BAT.short[1], x2: BAT.short[2], y2: BAT.short[3], 'class': 'wire', 'stroke-width': BAT.short[4] }),
    S('rect', { x: l[0], y: l[1], width: l[2], height: l[3], 'class': 'bgr' }), svgT(BAT.lab[0], BAT.lab[1], [VB + ' V'], 'tl f-pur', 'start')]);
}
// ── END CIRCUIT ──────────────────────────────────────────────────────────────────────────────────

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
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
  $('preBtn').setAttribute('aria-expanded', 'false');
}
/** x as text with a true minus sign; −0 shows as 0. */
function sgn(x) { return x < 0 ? MINUS + String(-x) : String(Math.abs(x)); }
/** Slide 1: one element, its v and i sliders, the arrow flip, the rule, p, the signed bar and the verb. */
function slide1() {
  const pvs = $('pvs'), pis = $('pis'), flip = $('pflip');
  let into = true;
  /** Redraw the element from the sliders and the arrow. */
  function psc() {
    const v = +pvs.value, i = +pis.value, raw = into ? v * i : -v * i, p = Math.abs(raw) < P_ZERO ? 0 : raw;
    $('pv').textContent = sgn(v); $('pi').textContent = sgn(i);
    pvs.setAttribute('aria-valuetext', sgn(v) + ' volts'); pis.setAttribute('aria-valuetext', sgn(i) + ' amperes');
    $('arrIn').classList.toggle('away', !into); $('arrOut').classList.toggle('away', into);
    flip.setAttribute('aria-pressed', !into);
    $('prule').textContent = into ? 'arrow enters +: p = v i' : 'arrow enters −: p = −v i';
    $('pval').textContent = 'p = ' + (into ? '' : MINUS) + '(' + sgn(v) + ')(' + sgn(i) + ') = ' + sgn(p) + ' W';
    const w = Math.min(PBAR.maxW, Math.abs(p) * PBAR.pxPerW), bar = $('pbar');
    bar.setAttribute('x', p >= 0 ? PBAR.x0 : PBAR.x0 - w); bar.setAttribute('width', Math.max(PBAR.minW, w));
    bar.setAttribute('class', p >= 0 ? 'f-out' : 'f-in');
    const vb = $('pverb');
    vb.textContent = p > 0 ? 'absorbs ' + sgn(p) + ' W' : p < 0 ? 'delivers ' + sgn(-p) + ' W' : 'neither';
    vb.setAttribute('class', 'tl' + (p > 0 ? ' f-out' : p < 0 ? ' f-in' : ''));
  }
  pvs.addEventListener('input', psc); pis.addEventListener('input', psc);
  flip.onclick = function () { into = !into; psc(); };
  staged('s1', 1, function (s) { const q = S1_PRESET[s]; pvs.value = q[0]; pis.value = q[1]; into = q[2]; psc(); });
}
/** Slides 2 and 3: the lecture circuit with its references; the dots show the normal currents. */
function plainSlide(p, k) {
  mountBase(p + 'c', LADDER.VS);
  addFlows(p + 'c', flowI(solveC4(LADDER.VS, { bat: false })));
  staged(p, k);
}
/** Slide 4: a battery in R4's place; the dots follow each stage's battery voltage (backwards when i3 is negative). */
function slide4() {
  mountBase('s4c', LADDER.VS);
  const F = addFlows('s4c', flowI(solveC4(LADDER.VS, { bat: true, VB: S4_VB[0] })));
  staged('s4', 4, function (s) { const c = flowI(solveC4(LADDER.VS, { bat: true, VB: S4_VB[s] })); F[0].set(c.s); F[1].set(c['2']); F[2].set(c['3']); });
}
/** Slide 5: the worked example with a 15 V battery; readings are markup, frozen. */
function slide5() {
  mountBase('s5c', LADDER.VS);
  staged('s5', 5);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number, or a word for a choice) and data-slide (the slide that teaches it). A box
   that does not hold a number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number where one is asked). */
function judge(el) {
  const a = el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (isNaN(+a)) return v === a ? 'ok' : 'no';
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - +a) <= EXIT_TOL * Math.abs(+a) ? 'ok' : 'no';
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
const LAB = { V: LAB_DEF.V, bat: false, VB: LAB_DEF.VB };
const labE = { W: 0, t: 0, P: 0 };        /* energy counter: J the source delivered since Reset, time of the last count (ms),
                                             power the source delivers now (W; negative while it absorbs) */
let LF = null;
/** A lab value x with unit u as the page shows it (3 significant places down to 0.1, 3 decimals below 1, true minus);
    below LAB_ZERO it is 0. */
function labFmt(x, u) {
  x = Math.round(x * SNAP) / SNAP; const a = Math.abs(x);
  if (a < LAB_ZERO) return '0 ' + u;
  return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : a >= 1 ? x.toFixed(2) : x.toFixed(3)).replace('-', MINUS) + ' ' + u;
}
/** Powers p (W) rounded to 0.01 W so that they add to exactly zero, as they do in the circuit: the rounding leftover goes,
    a hundredth at a time, to the powers whose rounding moved them furthest the other way. Returns cents. */
function zeroSumCents(p) {
  const raw = p.map(function (x) { return x * CENTS; }), out = raw.map(Math.round);
  let left = -out.reduce(function (s, x) { return s + x; }, 0);
  const dir = Math.sign(left);
  const order = raw.map(function (x, k) { return k; }).sort(function (a, b) { return dir * ((raw[b] - out[b]) - (raw[a] - out[a])); });
  for (let j = 0; left !== 0 && j < order.length; j++, left -= dir) out[order[j]] += dir;
  return out;
}
/** Add the energy delivered since the last count at the power then in force. */
function labCount() { const now = performance.now(); labE.W += labE.P * (now - labE.t) / 1000; labE.t = now; }
/** Show the energy counter. */
function labShowW() {
  labCount(); const a = Math.abs(labE.W);
  $('labw').textContent = (a >= KJ ? (labE.W / KJ).toFixed(2) + ' kJ' : labE.W.toFixed(0) + ' J').replace('-', MINUS);
}
/** Solve the lab circuit and redraw its battery, labels, dots, table, balance line and notes. */
function labDraw() {
  const e = solveC4(LAB.V, LAB), ids = ['s', '1', '2', '3', '4'];
  const names = ['source', 'R1', 'R2', 'R3', LAB.bat ? 'battery' : 'R4'];
  $('Vs').value = LAB.V; $('Vs').setAttribute('aria-valuetext', LAB.V + ' volts'); $('vVs').textContent = LAB.V + ' V';
  $('VB').value = LAB.VB; $('VB').setAttribute('aria-valuetext', LAB.VB + ' volts'); $('vVB').textContent = LAB.VB + ' V';
  $('VB').disabled = !LAB.bat;
  $('labc-vl').textContent = LAB.V + ' V';
  setKids($('labover'), LAB.bat ? [batteryG(LAB.VB)] : []);
  document.querySelectorAll('.tog button').forEach(function (b) {
    const on = (b.parentNode.querySelector('button') === b) === !LAB.bat;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  });
  $('labc').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V; in R4\'s place ' + (LAB.bat ? 'a ' + LAB.VB + ' V battery, + at the top' : 'R4, 2 ohm')
    + '; source current ' + labFmt(e.i.s, 'A') + '; R3 branch current ' + labFmt(e.i['3'], 'A'));
  const c = flowI(e); LF[0].set(c.s); LF[1].set(c['2']); LF[2].set(c['3']);
  /* Power column: a delivering element shows the power it delivers (−p), an absorbing one the power it absorbs (p). */
  setKids($('labtab'), [H('tr', {}, [H('th'), H('th', {}, [H('i', {}, ['v'])]), H('th', {}, [H('i', {}, ['i'])]), H('th', {}, ['power'])]),
    ids.map(function (id, n) {
      const p = e.p[id], txt = p >= LAB_ZERO ? labFmt(p, 'W') + ' absorbed' : p <= -LAB_ZERO ? labFmt(-p, 'W') + ' delivered' : labFmt(p, 'W');
      return H('tr', {}, [H('td', {}, [names[n]]), H('td', {}, [labFmt(e.v[id], 'V')]), H('td', {}, [labFmt(e.i[id], 'A')]),
        H('td', p <= -LAB_ZERO ? { 'class': 'f-in' } : {}, [txt])]);
    })]);
  const cents = zeroSumCents(ids.map(function (id) { return e.p[id]; }));
  /** One side of the balance: the elements whose rounded power has sign sg (−1 delivered, +1 absorbed), named. */
  const side = function (sg) {
    const t = cents.map(function (x, n) { return x * sg > 0 ? names[n] + ' ' + (Math.abs(x) / CENTS).toFixed(2) : null; }).filter(Boolean);
    return t.length ? t.join(' + ') : '0';
  };
  const tot = cents.reduce(function (s, x) { return s + Math.max(x, 0); }, 0);
  const still = [c.s, c['2'], c['3']].every(function (x) { return Math.abs(x) < LAB_ZERO; });
  $('liveeq').textContent = tot > 0 ? 'Power delivered = power absorbed: ' + side(-1) + ' = ' + side(1) + ' = ' + (tot / CENTS).toFixed(2) + ' W'
    : (still ? 'No current flows' : 'Every power is below 0.005 W') + ': nothing delivers or absorbs power (0.00 W)';
  const note = ['Powers in the balance line are rounded to 0.01 W so that the two sides agree as shown. The energy counter counts the energy the source delivers.'];
  if (!LAB.bat) note.push(' The battery slider works when R4\'s position holds the battery.');
  if (e.p.s >= LAB_ZERO) note.push(' The source is absorbing power now: current enters its + terminal, so it acts as a load and the energy counter goes down.');
  if (LAB.bat && e.p['4'] >= LAB_ZERO) note.push(' The battery absorbs power: current enters its + terminal, so it is being charged and acts as a load.');
  if (Math.max(Math.abs(c.s), Math.abs(c['2']), Math.abs(c['3'])) > DOT_SAT_A) note.push(' Above ' + DOT_SAT_A.toFixed(1) + ' A the dots are at their closest, so their spacing no longer shows more current: read the table.');
  if (LF.some(function (f, k) { return !f.count() && Math.abs([c.s, c['2'], c['3']][k]) > DOT_I_MIN; })) note.push(' A branch with too little current for one dot on its path shows none: read its current in the table.');
  if ([c.s, c['2'], c['3']].some(function (x) { return x < -DOT_I_MIN; })) note.push(' Dots that run against an arrow show a negative current.');
  setKids($('labnote'), note);
  labCount(); labE.P = -e.p.s; labShowW();
}
/** Build the lab: circuit, dots, source and battery sliders, R4 position toggle, energy counter. */
function lab() {
  mountBase('labc', LAB_DEF.V);
  LF = addFlows('labc', flowI(solveC4(LAB.V, LAB)));
  labE.t = performance.now();
  $('Vs').addEventListener('input', function (ev) { LAB.V = +ev.target.value; labDraw(); });
  $('VB').addEventListener('input', function (ev) { LAB.VB = +ev.target.value; labDraw(); });
  document.querySelectorAll('.tog button').forEach(function (b) {
    b.onclick = function () { LAB.bat = b.parentNode.querySelector('button') !== b; labDraw(); };
  });
  $('labreset').onclick = function () { labCount(); labE.W = 0; labShowW(); };
  tickers.push({ place: labShowW });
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
    const lines = ['ECE 2003 · The Passive Sign Convention and Power Balance ' + LECTURE_VERSION + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the circuit core or the physics. */
function checkModel() {
  const near = function (a, b, tol) { return Math.abs(a - b) <= tol; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const at2 = function (x, y) { return near(x, y, ZERO_I); };          /* agrees to the 2 decimals shown */
  const V = LADDER.VS, N = SHOWN, ids = ['s', '1', '2', '3', '4'];
  const sum = function (e) { return ids.reduce(function (s, id) { return s + e.p[id]; }, 0); };
  const n = solveC4(V, { bat: false });
  ids.forEach(function (id) { if (!near(n.p[id], N.normal.p[id], ZERO_V)) fail('slide 2 power of ' + id); });
  if (!near(sum(n), 0, ZERO_V) || !near(sum(n) - 2 * n.p.s, N.normal.wrong, ZERO_V)) fail('slide 2 power balance');
  if (!near(-n.p.s, N.normal.del, ZERO_V) || !near(n.p['1'] + n.p['2'] + n.p['3'] + n.p['4'], N.normal.abs, ZERO_V)) fail('slide 2 delivered = absorbed');
  if (!at2(n.i.s, N.normal.is) || !at2(n.i['2'], N.normal.i2) || !at2(n.i['3'], N.normal.i3) || !near(n.v['1'], N.normal.v1, ZERO_V)) fail('normal currents');
  const r = N.rev2;                                                    /* slide 3: R2's arrow reversed */
  if (!at2(-n.i['2'], r.i2) || !near(-r.v2 * r.i2, r.p, ZERO_V) || !near(-r.v2 * r.i2, n.p['2'], ZERO_V)) fail('slide 3');
  const S1 = S1_PRESET;                                                /* slide 1: 12 W absorbed, −12 W with the arrow flipped */
  if (S1[0][0] * S1[0][1] !== n.p['2'] || -S1[2][0] * S1[2][1] !== -n.p['2'] || -S1[4][0] * S1[4][1] !== n.p['2']) fail('slide 1 presets');
  const b2 = solveC4(V, { bat: true, VB: S4_VB[0] }), b8 = solveC4(V, { bat: true, VB: S4_VB[3] }), bc = solveC4(V, { bat: true, VB: S4_VB[4] });
  if (!at2(b2.i.s, N.bat2.is) || !at2(b2.i['2'], N.bat2.i2) || !at2(b2.i['3'], N.bat2.i3) || !near(b2.p['4'], N.bat2.pB, ZERO_V)) fail('2 V battery');
  if (!near(b8.V.A, N.bat8.vA, ZERO_V) || !at2(b8.i.s, N.bat8.is) || !at2(b8.i['2'], N.bat8.i2) || !at2(b8.i['3'], N.bat8.i3) || !at2(-b8.p['4'], N.bat8.delB) || !near(S4_VB[3] * -N.bat8.i3, N.bat8.delB, ZERO_V)
    || Math.abs(b8.i['3'] - N.bat8.i3) > 0.0005) fail('8 V battery');
  if (S4_VB[4] !== N.change.VB || !near(bc.i['3'], 0, ZERO_I) || !near(bc.p['4'], 0, ZERO_V)) fail('changeover');
  const w = solveC4(V, { bat: true, VB: VB_WORKED }), W = N.worked;
  if (!at2(w.i.s, W.is) || !near(w.v['1'], W.v1, ZERO_V) || !near(w.v['2'], W.v2, ZERO_V) || !at2(w.i['2'], W.i2) || !near(w.v['3'], W.v3, ZERO_V) || !at2(w.i['3'], W.i3)) fail('worked example readings');
  ['1', '2', '3'].forEach(function (id) { if (!near(w.p[id], W.p[id], ZERO_V)) fail('worked example power of ' + id); });
  if (!near(-w.p.s, W.del.s, ZERO_V) || !near(-w.p['4'], W.del['4'], ZERO_V) || !near(W.del.s + W.del['4'], W.total, ZERO_V)
    || !near(w.p['1'] + w.p['2'] + w.p['3'], W.total, ZERO_V)) fail('worked example delivered = absorbed');
  [b2, b8, bc, w].forEach(function (e) { if (!near(sum(e), 0, ZERO_V)) fail('power balance with the battery'); });
  const y = N.yourTurn, yt = solveC4(y.V, { bat: true, VB: y.VB });
  if (!near(yt.V.A, y.vA, ZERO_V) || !at2(yt.i['3'], y.i3) || !near(yt.p['4'], y.pB, ZERO_V)) fail('experiment 4');
  [[V, S4_VB[3]], [y.V, y.VB], [V, VB_WORKED]].forEach(function (q) {
    if (!near(solveC4(q[0], { bat: true, VB: q[1] }).V.A, (VA_BAT.s * q[0] + VA_BAT.b * q[1]) / VA_BAT.d, ZERO_V)) fail('node A formula');
  });
  if (-N.exit.v * N.exit.i !== N.exit.p || !near(b2.p['4'], N.exit.pB, ZERO_V)) fail('exit ticket');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); plainSlide('s2', 2); plainSlide('s3', 3); slide4(); slide5(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
