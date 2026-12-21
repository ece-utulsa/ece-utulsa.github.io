/* C2 THE LUMPED CIRCUIT MODEL v2.0.0 (C2/lecture.js)
   The page of Doug's approved "The Lumped Circuit Model: slide mockups" (artifact GwzoDP68HAUcLkCxMoXwnt, approved
   21 Dec 2026, briefing 2026-12-21_ClaudeCode_briefing_ECE2003-C2_v2.0.0.md): the opening, four teaching slides, a worked
   example, the summary with a checked exit ticket, the lab and four experiments with a worksheet. The page markup is
   C2/body.html; this script runs each player and its staged parts, draws the circuit and its charge dots, moves the wave
   of slide 2, solves the lab and keeps the worksheet. Built on shell v05 and core/v2 (circuit core, ladder), as C1 v2.
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω (the KCL and KVL lectures' circuit), with an
   ideal switch S on the top wire of the R3 branch, an ideal short that can be put across R2 and an ideal open in place
   of R4. Every case is solved by the circuit core (its SW, SHORT and OPEN elements): voltages in V, currents in A, powers
   in W, energy in J, lengths in m, frequencies in Hz.
   Sign conventions: the source current is taken up through the source, out of its + terminal (it delivers p = v i); each
   resistor's current enters its + end (it absorbs p = v i); the switch's voltage is node A minus its far side (node C).
   Node voltages are measured from the reference node (0 V).
   Charge dots are + charge moving the way the current arrow points: spacing shows current, every dot moves at one speed
   (schematic, not to scale). Slide 2's wave is drawn schematically: its drawn length does not change with frequency. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const C_LIGHT = 299792458;                /* m/s, speed of light in free space (exact, SI) */
const LUMP_FRAC = 10;                     /* lumped while the size d < λ / LUMP_FRAC (rule of thumb) */
const SIG = 3;                            /* significant figures of a length or frequency as slide 2 shows it */
/* Slide 2: the log size scale (px of the 680×330 figure): 1 mm at x 60, 56 px per decade, 10⁴ km at x 620. */
const SCALE = { x0: 60, perDecade: 56, logMin: -3, xMax: 620 };
const EDGE_L = 120, EDGE_R = 560;         /* px: a scale label nearer the ends than this is anchored at its start or end */
const ZONE_MIN_W = 4;                     /* px: narrowest the lumped zone is drawn */
const DMARK_Y = 188;                      /* px: the circuit-size marker's tip */
const WAVE = { x0: 40, y0: 80, amp: 34, steps: 120, dx: 5, radPerS: 3.6 };   /* px; the wave's phase speed in rad/s (schematic) */
const S2_PRESET = [[60, 0.1], [60, 0.1], [60, 0.1], [1e9, 0.1], [0, 0.1], [1e9, 0.1]];   /* per stage: Hz (0 = DC), circuit size m */
const SIZE_NAME = { 0.01: 'chip 1 cm', 0.1: 'board 10 cm', 10: 'room 10 m', 100000: 'line 100 km' };
const F_UNITS = [[1e9, 'GHz', 'gigahertz'], [1e6, 'MHz', 'megahertz'], [1e3, 'kHz', 'kilohertz'], [1, 'Hz', 'hertz']];
const L_UNITS = [[1000, 'km'], [1, 'm'], [0.01, 'cm'], [0.001, 'mm']];
/* Key numbers the slides show, checked against λ = c / f in checkModel. */
const LAMBDA_SHOWN = [[60, 5000e3], [1e6, 300], [1e9, 0.3], [50e6, 6]];   /* Hz, m as rounded on the slides */
const BOARD_D = 0.1, BOARD_F_MAX = 300e6;                                 /* m; Hz: a 10 cm board is lumped below about 300 MHz */
/* The circuit: the shell's ladder plus the switch S (node A to node C, the top of R3), a short across R2, an open for R4. */
const SRC_MARK = { plus: [100, 154], minus: [100, 176], val: [62, 166] };   /* px: source + and − marks, value label (right end) */
const FLOW_PTS = [[[100, 260], [100, 60], [420, 60]], [[420, 60], [420, 260], [100, 260]], [[420, 60], [560, 60], [560, 260], [100, 260]],
  [[420, 60], [420, 80], [382, 80], [382, 240], [420, 240], [420, 260], [100, 260]]];   /* px: dot paths of i_s, i2, i3, i_short */
const NORMAL = { sw: true, short2: false, open4: false };   /* switch closed, R2 in place, R4 in place */
const S3_CASE = [NORMAL, { sw: true, short2: false, open4: true }, { sw: true, short2: false, open4: true }, NORMAL,
  { sw: true, short2: true, open4: false }, { sw: true, short2: true, open4: false }];   /* slide 3, per stage */
const S4_CASE = [NORMAL, NORMAL, { sw: false, short2: false, open4: false }, { sw: false, short2: false, open4: false }, { sw: false, short2: false, open4: false }];
/* Numbers the slides show, checked against the core in checkModel (A, V, W). */
const SHOWN = {
  normal: { is: 3, i2: 2, i3: 1, p1: 18 },
  open4: { is: 2.4, vA: 7.2, vOpen: 7.2 },
  short2: { is: 6, v1: 12, p1: 72 },
  swOpen: { is: 2.4, v1: 4.8, v2: 7.2, vS: 7.2, p1: 11.52, p2: 17.28, ps: 28.8 },
  at18: { V: 18, is: 3.6, vS: 10.8, ps: 64.8 }
};
const R_SER = 5;                          /* Ω: R1 + R2 with S open, slide 5 */
const DOT_SAT_A = DOT_STYLE.colour.gapPerA / DOT_STYLE.colour.gapMin;   /* A: above this the dots are at their closest (≈ 8.2 A) */
/* Switch, short and open drawn over the lab circuit (px). */
const SW_PTS = { a: [470, 60], b: [510, 60], open: [506, 34], cover: [466, 50, 48, 20], lab: [490, 92], r: 4.5 };
const SHORT_D = 'M420,80 H382 V240 H420', SHORT_LAB = [376, 166];
const OPEN4 = { cover: [545, 182, 34, 66], a: [560, 185], b: [560, 245], r: 5 };
/* Lab. */
const LAB_DEF = { V: 12 };                /* V: the source as the lab opens (switch closed, R2 and R4 in place) */
const CENTS = 100;                        /* per W: the balance line rounds powers to 0.01 W */
const KJ = 1000;                          /* J: the energy counter changes to kJ at this */
const SNAP = 1e9;                         /* a value is rounded to 1e-9 of its unit before it is shown, so solver round-off
                                             (9.9999999999 V) does not change the digits shown */
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C2-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C2_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm and Kirchhoff', 'Maxwell', 'Small and slow', 'Lumped model'],
  s1: ['Two terminals', 'Its voltage', 'Ideal wires', 'One node', 'Four nodes', 'KCL and KVL hold'],
  s2: ['A wave', 'λ = c/f', 'd < λ/10', 'A 10 cm board', 'DC', 'Beyond the rule'],
  s3: ['Open', 'Open R4', 'Voltage across it', 'Short', 'Short R2', 'Danger'],
  s4: ['Closed = short', 'Closed currents', 'Open = open', 'Voltage across S', 't = 0'],
  s5: ['Series', 'Current', 'Voltages', 'Across S', 'Powers', 'Balance']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT ──────────────────────────────────────────────────────────────────────────────────────
/** Draw the circuit (wires, resistors, source with marks and value V volts) into the group p-base. */
function mountBase(p, V) {
  setKids($(p + '-base'), [ladderBody(p, LADDER),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle'),
    svgT(SRC_MARK.val[0], SRC_MARK.val[1], [V + ' V'], 'tl', 'end', p + '-vl')]);
}
/** Blue charge dots of i_s, i2, i3 and the short's current (A, from solve) in the group p-dots; returns the four flows. */
function addFlows(p, c) {
  const L = $(p + '-dots');
  return [c.s, c[2], c[3], c.sh].map(function (i, k) { return Flow(L, FLOW_PTS[k], i, DOT_STYLE.colour, 'f-blue'); });
}
/** Netlist of the circuit at source V (V) in case k ({sw: closed?, short2, open4}); S and the R3 branch are left out
    when they have no path to the reference node (S and R4 both open), since nothing then sets their voltage. */
function c2Net(V, k) {
  const R = LADDER, floating = !k.sw && k.open4;
  const el = [{ id: 's', type: 'V', a: '1', b: GROUND, value: V }, { id: '1', type: 'R', a: '1', b: 'A', value: R.R1 },
    { id: '2', type: 'R', a: 'A', b: GROUND, value: R.R2 }];
  if (k.short2) el.push({ id: 'sh', type: 'SHORT', a: 'A', b: GROUND });
  if (!floating) {
    el.push({ id: 'S', type: 'SW', a: 'A', b: 'C', closed: k.sw }, { id: '3', type: 'R', a: 'C', b: 'B', value: R.R3 },
      k.open4 ? { id: '4', type: 'OPEN', a: 'B', b: GROUND } : { id: '4', type: 'R', a: 'B', b: GROUND, value: R.R4 });
  }
  return { elements: el };
}
/** Solve the circuit at source V (V) in case k. Returns node voltages V, element voltages v, currents i and powers p
    (source: delivered; the rest: absorbed) for s, 1, 2, 3, 4, S and sh; v of S and 4 is null when nothing sets it. */
function solveC2(V, k) {
  const r = solveDC(c2Net(V, k)), floating = !k.sw && k.open4;
  const has = function (id) { return id === 'sh' ? k.short2 : !floating || ['3', '4', 'S'].indexOf(id) < 0; };
  const out = { V: { 1: r.V('1'), A: r.V('A') }, v: {}, i: {}, p: {} };
  ['s', '1', '2', '3', '4', 'S', 'sh'].forEach(function (id) {
    if (!has(id)) { out.v[id] = id === '3' ? 0 : null; out.i[id] = 0; out.p[id] = 0; return; }
    const sgn = id === 's' ? -1 : 1;      /* the core gives the source's current + → − inside it */
    out.v[id] = r.v(id); out.i[id] = sgn * r.i(id); out.p[id] = out.v[id] * out.i[id];
  });
  return out;
}
/** Dot currents (A) of a solved case, by flow: source, R2, R3 branch, short. */
function flowI(e) { return { s: e.i.s, 2: e.i['2'], 3: e.i['3'], sh: e.i.sh }; }
/** The switch S drawn closed or open, with its label. */
function switchG(closed) {
  const c = SW_PTS.cover, end = closed ? SW_PTS.b : SW_PTS.open;
  return S('g', {}, [S('rect', { x: c[0], y: c[1], width: c[2], height: c[3], 'class': 'bgr' }),
    S('circle', { cx: SW_PTS.a[0], cy: SW_PTS.a[1], r: SW_PTS.r, 'class': 'term' }), S('circle', { cx: SW_PTS.b[0], cy: SW_PTS.b[1], r: SW_PTS.r, 'class': 'term' }),
    S('line', { x1: SW_PTS.a[0], y1: SW_PTS.a[1], x2: end[0], y2: end[1], 'class': 'lever' }),
    svgT(SW_PTS.lab[0], SW_PTS.lab[1], ['S'], 'tl', 'middle')]);
}
/** The short across R2, with its label. */
function shortG() { return S('g', {}, [S('path', { d: SHORT_D, 'class': 'short' }), svgT(SHORT_LAB[0], SHORT_LAB[1], ['short'], 'tl f-out', 'end')]); }
/** R4 replaced by an open: its zigzag covered, its two terminals left. */
function openG() {
  const c = OPEN4.cover;
  return S('g', {}, [S('rect', { x: c[0], y: c[1], width: c[2], height: c[3], 'class': 'bgr' }),
    S('circle', { cx: OPEN4.a[0], cy: OPEN4.a[1], r: OPEN4.r, 'class': 'term' }), S('circle', { cx: OPEN4.b[0], cy: OPEN4.b[1], r: OPEN4.r, 'class': 'term' })]);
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
/** Opening: the timeline player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
  $('preBtn').setAttribute('aria-expanded', 'false');
}
/** Slide 1: the lumped element, the ideal wire, and the lecture circuit with its nodes circled. */
function slide1() {
  mountBase('s1c', LADDER.VS);
  staged('s1', 1);
}
/** x (3 significant figures, no exponent) as text. */
function sig(x) { return String(+x.toPrecision(SIG)); }
/** A frequency f > 0 (Hz) as [number, unit symbol, unit word]. */
function freqParts(f) { const u = F_UNITS.find(function (q) { return f >= q[0]; }) || F_UNITS[F_UNITS.length - 1]; return [sig(f / u[0]), u[1], u[2]]; }
/** A length m (m) in km, m, cm or mm at 3 significant figures. */
function fmtLen(m) { const u = L_UNITS.find(function (q) { return m >= q[0]; }) || L_UNITS[L_UNITS.length - 1]; return sig(m / u[0]) + ' ' + u[1]; }
/** x px on the size scale of a length m (m), not clamped. */
function scaleX(m) { return SCALE.x0 + SCALE.perDecade * (Math.log10(m) - SCALE.logMin); }
/** Slide 2: the moving wave, λ = c/f, the lumped zone up to λ/10, the circuit-size marker and the verdict. */
function slide2() {
  const lf = $('logf'), wave = $('wave'), sizeBtns = Array.prototype.slice.call(document.querySelectorAll('.sizeb button'));
  let F = S2_PRESET[0][0], d = S2_PRESET[0][1];
  /** Draw the wave at phase ph (rad). */
  function drawWave(ph) {
    let s = 'M' + WAVE.x0 + ',' + WAVE.y0;
    for (let k = 0; k <= WAVE.steps; k++) s += ' L' + (WAVE.x0 + k * WAVE.dx) + ',' + (WAVE.y0 - WAVE.amp * Math.sin(2 * Math.PI * k / WAVE.steps - ph)).toFixed(1);
    wave.setAttribute('d', s);
  }
  /** Redraw everything that depends on the frequency F and the size d. */
  function upd() {
    const dc = F === 0, lam = dc ? Infinity : C_LIGHT / F, fp = dc ? null : freqParts(F);
    $('ftxt').textContent = dc ? 'DC' : fp[0] + ' ' + fp[1];
    lf.setAttribute('aria-valuetext', dc ? 'DC, zero hertz' : fp[0] + ' ' + fp[2]);
    $('lamtxt').textContent = dc ? 'λ = infinite at DC' : 'λ = ' + fmtLen(lam) + ' at ' + fp[0] + ' ' + fp[1];
    const raw = dc ? Infinity : scaleX(lam / LUMP_FRAC), off = raw > SCALE.xMax, x10 = Math.min(SCALE.xMax, raw);
    $('lam10').setAttribute('x1', x10); $('lam10').setAttribute('x2', x10);
    const t = $('lam10t');
    t.setAttribute('x', x10); t.setAttribute('text-anchor', x10 > EDGE_R ? 'end' : x10 < EDGE_L ? 'start' : 'middle');
    t.textContent = dc ? 'λ/10: off the scale' : 'λ/10 = ' + fmtLen(lam / LUMP_FRAC) + (off ? ', off the scale' : '');
    $('okzone').setAttribute('width', Math.max(ZONE_MIN_W, x10 - SCALE.x0));
    $('dmark').setAttribute('transform', 'translate(' + scaleX(d) + ',' + DMARK_Y + ')');
    $('dtxt').textContent = SIZE_NAME[d];
    const ok = dc || d < lam / LUMP_FRAC, v = $('verdict');
    v.textContent = SIZE_NAME[d] + (ok ? ': lumped. KCL and KVL hold.' : ': NOT lumped at this frequency.');
    v.setAttribute('class', 'tl ' + (ok ? 'f-in' : 'f-out'));
    sizeBtns.forEach(function (b) { const on = +b.dataset.d === d; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  lf.addEventListener('input', function () { const x = +lf.value; F = x === 0 ? 0 : Math.pow(10, x); upd(); });
  sizeBtns.forEach(function (b) { b.onclick = function () { d = +b.dataset.d; upd(); }; });
  tickers.push({ place: function (t) { drawWave(t * WAVE.radPerS); }, motion: function () { if (!motionOn) drawWave(0); } });
  drawWave(0);
  staged('s2', 2, function (s) {
    F = S2_PRESET[s][0]; d = S2_PRESET[s][1];
    lf.value = F === 0 ? 0 : Math.log10(F);
    upd();
  });
}
/** A slide whose dots follow its stage's case (slides 3 and 4). */
function caseSlide(p, k, cases) {
  mountBase(p + 'c', LADDER.VS);
  const F = addFlows(p + 'c', flowI(solveC2(LADDER.VS, cases[0])));
  staged(p, k, function (s) { const c = flowI(solveC2(LADDER.VS, cases[s])); F[0].set(c.s); F[1].set(c[2]); F[2].set(c[3]); F[3].set(c.sh); });
}
/** Slide 5: the worked example with the switch open; readings are markup, frozen. */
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
  const a = el.dataset.ans, v = el.value.trim().replace('−', '-');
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
const LAB = { V: LAB_DEF.V, sw: NORMAL.sw, short2: NORMAL.short2, open4: NORMAL.open4 };
const labE = { W: 0, t: 0, P: 0 };        /* energy counter: J delivered since Reset, time of the last count (ms), source power (W) */
let LF = null;
/** A lab value with unit u at 3 significant places, as the page shows them; null is "not set". */
function labFmt(x, u) {
  if (x === null) return 'not set';
  x = Math.round(x * SNAP) / SNAP; const a = Math.abs(x);
  return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : x.toFixed(2)) + ' ' + u;
}
/** Absorbed powers p (W) rounded to 0.01 W so that they add up to the delivered power ps rounded to 0.01 W (largest
    remainders take the leftover hundredths). Returns cents. */
function balancedCents(p, ps) {
  const want = Math.round(ps * CENTS), raw = p.map(function (x) { return x * CENTS; });
  const out = raw.map(Math.floor);
  let left = want - out.reduce(function (s, x) { return s + x; }, 0);
  const order = raw.map(function (x, k) { return k; }).sort(function (a, b) { return (raw[b] - out[b]) - (raw[a] - out[a]); });
  for (let j = 0; left > 0 && j < order.length; j++, left--) out[order[j]]++;
  return out;
}
/** Add the energy delivered since the last count at the power then in force. */
function labCount() { const now = performance.now(); labE.W += labE.P * (now - labE.t) / 1000; labE.t = now; }
/** Show the energy counter. */
function labShowW() { labCount(); $('labw').textContent = labE.W >= KJ ? (labE.W / KJ).toFixed(2) + ' kJ' : labE.W.toFixed(0) + ' J'; }
/** Solve the lab circuit and redraw its overlays, labels, dots, table, balance line and notes. */
function labDraw() {
  const e = solveC2(LAB.V, LAB);
  const rows = [['source', 's'], ['R1', '1'], ['R2', '2'], ['R3', '3'], ['R4', '4'], ['switch S', 'S']].concat(LAB.short2 ? [['short', 'sh']] : []);
  $('Vs').value = LAB.V; $('Vs').setAttribute('aria-valuetext', LAB.V + ' volts'); $('vVs').textContent = LAB.V + ' V';
  $('labc-vl').textContent = LAB.V + ' V';
  setKids($('labover'), [LAB.open4 ? openG() : null, LAB.short2 ? shortG() : null, switchG(LAB.sw)].filter(Boolean));
  document.querySelectorAll('.tog button').forEach(function (b) {
    const on = (b.parentNode.querySelector('button') === b) === { sw: LAB.sw, r2: !LAB.short2, r4: !LAB.open4 }[b.dataset.t];
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  });
  $('labc').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V; switch S ' + (LAB.sw ? 'closed' : 'open') + '; R2 '
    + (LAB.short2 ? 'shorted' : '3 ohm') + '; R4 ' + (LAB.open4 ? 'open' : '2 ohm') + '; source current ' + labFmt(e.i.s, 'A'));
  const c = flowI(e); LF[0].set(c.s); LF[1].set(c[2]); LF[2].set(c[3]); LF[3].set(c.sh);
  setKids($('labtab'), [H('tr', {}, [H('th'), H('th', {}, [H('i', {}, ['v'])]), H('th', {}, [H('i', {}, ['i'])]), H('th', {}, [H('i', {}, ['p'])])]),
    rows.map(function (r, n) {
      const id = r[1];
      return H('tr', {}, [H('td', {}, [r[0]]), H('td', e.v[id] === null ? { 'class': 'warn2' } : {}, [labFmt(e.v[id], 'V')]), H('td', {}, [labFmt(e.i[id], 'A')]),
        H('td', n ? {} : { 'class': 'f-in' }, [labFmt(e.p[id], 'W') + (n ? '' : ' out')])]);
    })]);
  const ab = ['1', '2', '3', '4'], cents = balancedCents(ab.map(function (k) { return e.p[k]; }), e.p.s), tot = cents.reduce(function (s, x) { return s + x; }, 0);
  $('liveeq').textContent = 'Power balance: delivered ' + (Math.round(e.p.s * CENTS) / CENTS).toFixed(2) + ' W = '
    + cents.map(function (x) { return (x / CENTS).toFixed(2); }).join(' + ') + ' = ' + (tot / CENTS).toFixed(2) + ' W absorbed by R1 to R4 (switch and short: 0 W)';
  const note = ['Powers in the balance line are rounded to 0.01 W so that they add up as shown.'];
  if (e.v.S === null) note.push(' With S and R4 both open, the far side of S has no path to the reference node: nothing in the circuit sets the voltage across S or across R4.');
  if (Math.max(c.s, c[2], c[3], c.sh) > DOT_SAT_A) note.push(' Above ' + DOT_SAT_A.toFixed(1) + ' A the dots are at their closest, so their spacing no longer shows more current: read the table.');
  if (LAB.V === 0) note.push(' At 0 V no current flows, so no dots move.');
  else if (LF.some(function (f, k) { return !f.dots.length && [c.s, c[2], c[3], c.sh][k] > DOT_I_MIN; })) note.push(' A branch with too little current for one dot on its path shows none: read its current in the table.');
  setKids($('labnote'), note);
  labCount(); labE.P = e.p.s; labShowW();
}
/** Build the lab: circuit, dots, source slider, toggles, energy counter. */
function lab() {
  mountBase('labc', LAB_DEF.V);
  LF = addFlows('labc', flowI(solveC2(LAB.V, LAB)));
  labE.t = performance.now();
  $('Vs').addEventListener('input', function (ev) { LAB.V = +ev.target.value; labDraw(); });
  document.querySelectorAll('.tog button').forEach(function (b) {
    b.onclick = function () {
      const first = b.parentNode.querySelector('button') === b;
      if (b.dataset.t === 'sw') LAB.sw = first; else if (b.dataset.t === 'r2') LAB.short2 = !first; else LAB.open4 = !first;
      labDraw();
    };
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
    const lines = ['ECE 2003 · The Lumped Circuit Model ' + LECTURE_VERSION + ' · Experiments', '',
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
  const V = LADDER.VS, n = solveC2(V, NORMAL), o = solveC2(V, S3_CASE[1]), s = solveC2(V, S3_CASE[4]), w = solveC2(V, S4_CASE[2]);
  const h = solveC2(SHOWN.at18.V, S4_CASE[2]), N = SHOWN;
  if (!near(n.i.s, N.normal.is, ZERO_I) || !near(n.i['2'], N.normal.i2, ZERO_I) || !near(n.i['3'], N.normal.i3, ZERO_I) || !near(n.p['1'], N.normal.p1, ZERO_V)) fail('normal circuit');
  if (!near(o.i.s, N.open4.is, ZERO_I) || !near(o.V.A, N.open4.vA, ZERO_V) || !near(o.v['4'], N.open4.vOpen, ZERO_V)) fail('R4 open');
  if (!near(s.i.s, N.short2.is, ZERO_I) || !near(s.v['1'], N.short2.v1, ZERO_V) || !near(s.p['1'], N.short2.p1, ZERO_V)) fail('R2 shorted');
  const W = N.swOpen;
  if (!near(V / R_SER, W.is, ZERO_I) || !near(w.i.s, W.is, ZERO_I) || !near(w.v['1'], W.v1, ZERO_V) || !near(w.v['2'], W.v2, ZERO_V) || !near(w.v.S, W.vS, ZERO_V)
    || !near(w.p['1'], W.p1, ZERO_V) || !near(w.p['2'], W.p2, ZERO_V) || !near(w.p.s, W.ps, ZERO_V) || !near(w.p['1'] + w.p['2'], W.ps, ZERO_V)) fail('switch open');
  if (!near(h.i.s, N.at18.is, ZERO_I) || !near(h.v.S, N.at18.vS, ZERO_V) || !near(h.p.s, N.at18.ps, ZERO_V)) fail('switch open at 18 V');
  LAMBDA_SHOWN.forEach(function (q) { if (sig(C_LIGHT / q[0]) !== sig(q[1])) fail('wavelength at ' + q[0] + ' Hz'); });
  if (!near(C_LIGHT / (LUMP_FRAC * BOARD_D), BOARD_F_MAX, 0.01 * BOARD_F_MAX)) fail('10 cm board limit');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); slide2(); caseSlide('s3', 3, S3_CASE); caseSlide('s4', 4, S4_CASE); slide5(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
