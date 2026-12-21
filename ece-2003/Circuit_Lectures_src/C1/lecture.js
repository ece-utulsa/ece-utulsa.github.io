/* C1 CHARGE, CURRENT, VOLTAGE AND POWER v2.0.2 (C1/lecture.js)
   The page of Doug's approved "Charge, Current, Voltage and Power: slide mockups" (artifact 1A85uQ9Ytg6aZnDVTPT7P6,
   approved 21 Dec 2026, briefing 2026-12-21_ClaudeCode_briefing_ECE2003-C1_v2.0.0.md): the opening, four teaching
   slides, a worked example, the summary with a checked exit ticket, the lab and four experiments with a worksheet. The
   page markup is C1/body.html; this script runs each player and its staged parts, draws the circuit, moves the electrons,
   charge dots and plots, solves the lab and keeps the worksheet. Built on shell v05 and core/v2 (circuit core, ladder).
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω (the KCL and KVL lectures' circuit), solved by
   the circuit core through solveLadder: voltages in V, currents in A, powers in W, energy in J.
   Sign conventions: the source current is taken up through the source, out of its + terminal (it delivers p = v i); each
   resistor's current enters its + end (it absorbs p = v i). Node voltages are measured from the reference node (0 V).
   Charge dots are + charge moving the way the current arrow points: spacing shows current, every dot moves at one speed
   (schematic, not to scale). Slide 1's electrons are drawn schematically: random thermal motion plus a drift to the left. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const E_CHARGE = 1.602176634e-19;         /* C, charge of one electron (exact, SI 2019) */
const N_CU = 8.5e28;                      /* m⁻³, free-electron density of copper */
const WIRE_AREA = 1e-6;                   /* m², the 1 mm² wire of slide 1 */
const DRIFT_I = 3;                        /* A, slide 1's current */
const DRIFT_SHOWN = 0.22;                 /* mm/s, drift speed as slide 1 shows it */
const PER_COULOMB_SHOWN = 6.2415e18;      /* electrons per coulomb as slide 1 shows it (1/e to 5 figures) */
const I0 = { s: 3, 1: 3, 2: 2, 3: 1, 4: 1 };          /* A: currents of the default circuit (checked against the core) */
const V0 = { 1: 12, A: 6, B: 2 };                     /* V: node voltages of the default circuit (checked) */
const P0 = { s: 36, 1: 18, 2: 12, 3: 4, 4: 2 };       /* W: powers of the default circuit (checked) */
const WORKED = { V: 18, i: { s: 4.5, 1: 4.5, 2: 3, 3: 1.5, 4: 1.5 }, p: { s: 81, 1: 40.5, 2: 27, 3: 9, 4: 4.5 }, wh: 81 };   /* slide 5 at 18 V: A, W, Wh in 1 h */
const R1_MIN = 10;                        /* min, slide 4's run of R1 (18 W → 10.8 kJ) */
const R1_KJ = 10.8;                       /* kJ, slide 4's energy as shown */
const KWH_J = 3.6e6;                      /* J in one kilowatt hour */
const CIRCUIT_KWH = 0.288;                /* kWh, 36 W for 8 h as slide 4 shows it */
const CIRCUIT_H = 8;                      /* h, slide 4's whole-circuit run */
const SRC_MARK = { plus: [100, 154], minus: [100, 176], val: [62, 166] };   /* px: source + and − marks, value label (right end) */
const FLOW_PTS = [[[100, 260], [100, 60], [420, 60]], [[420, 60], [420, 260], [100, 260]], [[420, 60], [560, 60], [560, 260], [100, 260]]];   /* px: dot paths of i_s, i2, i3 */
const DOT_SAT_A = DOT_STYLE.colour.gapPerA / DOT_STYLE.colour.gapMin;   /* A: above this the dots are at their closest (≈ 8.2 A) */
const DT_MAX = 0.05;                      /* s: longest time step one frame may take (after a hidden tab) */
/* Slide 1: electrons in the conductor (viewBox px of the 680×330 figure). */
const EL_N = 34, EL_R = 7, EL_FONT = 13, EL_TY = 4.5;   /* number, disc radius px, "−" size px and baseline drop px */
const EL_X0 = 36, EL_X1 = 644, EL_SPAN = 608;           /* px: an electron leaving one end comes back at the other */
const EL_Y0 = 82, EL_Y1 = 168;                          /* px: top and bottom walls the electrons bounce off */
const EL_START_X = [40, 600], EL_START_Y = [85, 80];    /* px: starting box [left, width], [top, height] */
const EL_THERMAL = 60;                    /* px/s: spread of the random (thermal) velocity, schematic */
const EL_DRIFT = -70;                     /* px/s: drift to the left once the voltage is applied (stage 2 on), schematic */
const EL_KICK = 1.2;                      /* per s: rate at which an electron takes a new random velocity */
const EL_SEED = 20261221;                 /* seed of the random positions, so the page draws the same each load */
const S1_DRIFT_ST = 1, S1_READ_ST = 3, S1_PLOT_ST = 4;  /* player stages (from 0): drift, Δq/Δt readout, q–t plot */
const S1_I = 3, S1_T_MAX = 8;             /* A and s: the readout's current and how long it counts */
const S1_PX = { x0: 70, y0: 170, perS: 70, perC: 6 };   /* q–t plot: origin px, px per second, px per coulomb */
const PLOT_STEPS = 40;                    /* line segments of a growing plot */
/* Slide 2: the test charge on the energy stair. */
const STAIR_PTS = [[60, 190], [160, 34], [230, 34], [330, 112], [420, 112], [520, 190], [650, 190]];   /* px */
const S2_WALK_ST = 4, S2_WALK_S = 6;      /* stage (from 0) the walk starts; s per lap */
/* Slide 4: energy into R1 against time. */
const S4_P = 18;                          /* W into R1 */
const S4_RATE = 1.25, S4_T_MAX = 10;      /* plotted minutes per real second; last minute shown */
const S4_PX = { x0: 70, y0: 190, perMin: 57, perKJ: 15.5 };   /* w–t plot: origin px, px per minute, px per kJ */
/* Lab. */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };  /* V, Ω: the circuit as the lab opens */
const LAB_IDS = { V: 'Vs', R1: 'R1', R2: 'R2', R3: 'R3', R4: 'R4' };   /* slider ids */
const UNIT = { V: ' V', R1: ' Ω', R2: ' Ω', R3: ' Ω', R4: ' Ω' }, UNIT_WORD = { V: ' volts', R1: ' ohms', R2: ' ohms', R3: ' ohms', R4: ' ohms' };
const CENTS = 100;                        /* per W: the balance line rounds powers to 0.01 W */
const KJ = 1000;                          /* J: the energy counter changes to kJ at this */
const SNAP = 1e9;                         /* a value is rounded to 1e-9 of its unit before it is shown, so solver round-off
                                             (9.9999999999 V) does not change the digits shown */
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %) */
const WS_KEY = 'ece2003-C1-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C1_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Franklin', 'Coulomb and Volta', 'Ampère and Joule', 'The electron', 'SI 2019'],
  s1: ['Charge', 'Electrons drift', 'The arrow', 'i = dq/dt', 'q = ∫ i dt', 'Drift speed'],
  s2: ['v = dw/dq', 'Polarity', 'Sources', 'Reference node', 'Energy walk', 'Ground'],
  s3: ['p = dw/dt', 'p = v i', 'Delivered, absorbed', 'Every element', 'Balance', 'Changing v and i'],
  s4: ['w = ∫ p dt', 'R1, 10 min', 'kWh', 'In = out', 'Ratings'],
  s5: ['Source', 'R1 and R2', 'R3 and R4', 'Balance', 'Square law', 'Energy']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT ──────────────────────────────────────────────────────────────────────────────────────
/** Draw the circuit (wires, resistors with values R, source with marks and value V volts) into the group p-base. */
function mountBase(p, V, R) {
  setKids($(p + '-base'), [ladderBody(p, R),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle'),
    svgT(SRC_MARK.val[0], SRC_MARK.val[1], [V + ' V'], 'tl', 'end', p + '-vl')]);
}
/** Blue charge dots of i_s, i2 and i3 (A) in the group p-dots; returns the three flows. */
function addFlows(p, c) {
  const L = $(p + '-dots');
  return [c.s, c[2], c[3]].map(function (i, k) { return Flow(L, FLOW_PTS[k], i, DOT_STYLE.colour, 'f-blue'); });
}
/** Element voltages (V), currents (A) and powers (W) of a solved circuit: source (delivered) and R1..R4 (absorbed). */
function elements(o) {
  const s = solveLadder(o), V = s.V, i = s.i;
  const v = { s: V[1], 1: V[1] - V.A, 2: V.A, 3: V.A - V.B, 4: V.B };
  const p = {};
  Object.keys(v).forEach(function (k) { p[k] = v[k] * i[k]; });
  return { v: v, i: i, p: p, V: V };
}
// ── END CIRCUIT ──────────────────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear); the current stage's side-panel row is ringed
   (.now) and its chip pressed. A chip plays its stage. */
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
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1); });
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
/** A small seeded random generator (mulberry32): the same electrons every load. */
function seeded(a) {
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Path data of a straight plot from the origin o up to x = T: x px per unit along, y px per unit of slope·T. */
function plotD(o, T, ax, slope, ay) {
  let d = 'M' + o.x0 + ',' + o.y0;
  for (let k = 0; k <= PLOT_STEPS; k++) {
    const t = T * k / PLOT_STEPS;
    d += ' L' + (o.x0 + t * ax).toFixed(1) + ',' + (o.y0 - t * slope * ay).toFixed(1);
  }
  return d;
}
/** Slide 1: drifting electrons, the Δq/Δt readout and the q–t plot. */
function slide1() {
  const rnd = seeded(EL_SEED), layer = $('s1e'), q = $('s1q'), qp = $('s1qp');
  const E = [];
  for (let j = 0; j < EL_N; j++) {
    const g = layer.appendChild(S('g', {}, [S('circle', { r: EL_R, 'class': 'f-pur' }), S('text', { 'text-anchor': 'middle', 'class': 'tw', 'font-size': EL_FONT, y: EL_TY }, ['−'])]));
    E.push({ g: g, x: EL_START_X[0] + rnd() * EL_START_X[1], y: EL_START_Y[0] + rnd() * EL_START_Y[1], vx: (rnd() - 0.5) * EL_THERMAL, vy: (rnd() - 0.5) * EL_THERMAL });
  }
  let st = 0, t1 = 0, last = null;
  /** Put every electron where it is. */
  function drawE() { E.forEach(function (e) { e.g.setAttribute('transform', 'translate(' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + ')'); }); }
  /** Readout and plot at T s after the stage began. */
  function drawQ(T) {
    q.textContent = 'Δq = ' + (S1_I * T).toFixed(1) + ' C in Δt = ' + T.toFixed(1) + ' s,  so  i = Δq/Δt = ' + S1_I.toFixed(1) + ' A';
    qp.setAttribute('d', st >= S1_PLOT_ST ? plotD(S1_PX, T, S1_PX.perS, S1_I, S1_PX.perC) : 'M' + S1_PX.x0 + ',' + S1_PX.y0);
  }
  const tk = {
    /** Frame hook: move the electrons; count the readout from the stage's start. */
    place: function (t) {
      const dt = last === null ? 0 : Math.min(DT_MAX, Math.max(0, t - last)); last = t;
      const drift = st >= S1_DRIFT_ST ? EL_DRIFT : 0;
      E.forEach(function (e) {
        e.x += (e.vx + drift) * dt; e.y += e.vy * dt;
        if (e.y < EL_Y0 || e.y > EL_Y1) { e.vy = -e.vy; e.y = Math.min(EL_Y1, Math.max(EL_Y0, e.y)); }
        if (rnd() < EL_KICK * dt) { e.vx = (rnd() - 0.5) * EL_THERMAL; e.vy = (rnd() - 0.5) * EL_THERMAL; }
        if (e.x < EL_X0) e.x += EL_SPAN; if (e.x > EL_X1) e.x -= EL_SPAN;
      });
      drawE();
      if (st >= S1_READ_ST) { t1 += dt; drawQ(Math.min(t1, S1_T_MAX)); }
    },
    /** Freeze dots: frozen, the readout and plot show their end; moving, they count again from the start. */
    motion: function () { last = null; t1 = 0; drawQ(motionOn ? 0 : S1_T_MAX); }
  };
  tickers.push(tk);
  drawE();
  staged('s1', 1, function (s) { st = s; t1 = 0; drawQ(motionOn ? 0 : S1_T_MAX); });
}
/** Slide 2: the circuit with node voltages, and the test charge walking the energy stair. */
function slide2() {
  mountBase('s2c', LADDER.VS, LADDER);
  const P = prepPath(STAIR_PTS), w = $('s2w');
  document.querySelector('#s2stair .stairp').setAttribute('d', pathD(STAIR_PTS));
  let st = 0;
  /** Put the test charge a fraction u (0–1) of the way along the stair. */
  function at(u) { const q = ptAt(P, u * P.L); w.setAttribute('cx', q[0].toFixed(1)); w.setAttribute('cy', q[1].toFixed(1)); }
  tickers.push({ place: function (t) { if (st >= S2_WALK_ST) at((t % S2_WALK_S) / S2_WALK_S); }, motion: function () { if (!motionOn) at(0); } });
  staged('s2', 2, function (s) { st = s; if (!motionOn || s < S2_WALK_ST) at(0); });
}
/** Slide 3: the circuit with its charge dots; the power bars and table are markup. */
function slide3() {
  const c = solveLadder({ V: LADDER.VS, R1: LADDER.R1, R2: LADDER.R2, R3: LADDER.R3, R4: LADDER.R4 }).i;
  mountBase('s3c', LADDER.VS, LADDER); addFlows('s3c', c);
  staged('s3', 3);
}
/** Slide 4: the circuit with its dots, and R1's energy growing against time. */
function slide4() {
  const c = solveLadder({ V: LADDER.VS, R1: LADDER.R1, R2: LADDER.R2, R3: LADDER.R3, R4: LADDER.R4 }).i;
  mountBase('s4c', LADDER.VS, LADDER); addFlows('s4c', c);
  const wp = $('s4wp'), wt = $('s4wt'), kjPerMin = S4_P * 60 / KJ;
  let t4 = 0, last = null;
  /** The plot and its label at T minutes. */
  function draw(T) {
    wp.setAttribute('d', plotD(S4_PX, T, S4_PX.perMin, kjPerMin, S4_PX.perKJ));
    setKids(wt, ['t = ' + T.toFixed(1) + ' min,  ', S('tspan', { 'font-style': 'italic' }, ['w']), ' = 18 W × t = ' + (kjPerMin * T).toFixed(2) + ' kJ']);
  }
  tickers.push({
    place: function (t) { const dt = last === null ? 0 : Math.min(DT_MAX, Math.max(0, t - last)); last = t; t4 += dt; draw(Math.min(t4 * S4_RATE, S4_T_MAX)); },
    motion: function () { last = null; t4 = 0; draw(motionOn ? 0 : S4_T_MAX); }
  });
  staged('s4', 4, function () { t4 = 0; draw(motionOn ? 0 : S4_T_MAX); });
}
/** Slide 5: the worked example at 18 V; readings are markup, frozen. */
function slide5() {
  mountBase('s5c', WORKED.V, LADDER);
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
const LAB = Object.assign({}, LAB_DEF);
const labE = { W: 0, t: 0, P: 0 };        /* energy counter: J delivered since Reset, time of the last count (ms), source power (W) */
let LF = null;
/** A lab value with unit u at 3 significant places, as the page shows them. */
function labFmt(x, u) { x = Math.round(x * SNAP) / SNAP; const a = Math.abs(x); return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : x.toFixed(2)) + ' ' + u; }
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
/** Solve the lab circuit and redraw its labels, dots, table, balance line and notes. */
function labDraw() {
  const e = elements(LAB), names = { s: 'source', 1: 'R1', 2: 'R2', 3: 'R3', 4: 'R4' }, K = ['s', '1', '2', '3', '4'];
  Object.keys(LAB_IDS).forEach(function (k) {
    const s = $(LAB_IDS[k]); s.value = LAB[k]; s.setAttribute('aria-valuetext', LAB[k] + UNIT_WORD[k]);
    $('v' + LAB_IDS[k]).textContent = LAB[k] + UNIT[k];
  });
  $('labc-vl').textContent = LAB.V + ' V';
  [1, 2, 3, 4].forEach(function (k) { $('labc-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  $('labc').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V, R1 ' + LAB.R1 + ' ohm, R2 ' + LAB.R2 + ' ohm, R3 ' + LAB.R3
    + ' ohm, R4 ' + LAB.R4 + ' ohm; source current ' + labFmt(e.i.s, 'A') + ', i2 ' + labFmt(e.i[2], 'A') + ', i3 ' + labFmt(e.i[3], 'A'));
  LF[0].set(e.i.s); LF[1].set(e.i[2]); LF[2].set(e.i[3]);
  setKids($('labtab'), [H('tr', {}, [H('th'), H('th', {}, [H('i', {}, ['v'])]), H('th', {}, [H('i', {}, ['i'])]), H('th', {}, [H('i', {}, ['p'])])]),
    K.map(function (k, n) {
      return H('tr', {}, [H('td', {}, [names[k]]), H('td', {}, [labFmt(e.v[k], 'V')]), H('td', {}, [labFmt(e.i[k], 'A')]),
        H('td', n ? {} : { 'class': 'f-in' }, [labFmt(e.p[k], 'W') + (n ? '' : ' out')])]);
    })]);
  const c = balancedCents(K.slice(1).map(function (k) { return e.p[k]; }), e.p.s), tot = c.reduce(function (s, x) { return s + x; }, 0);
  $('liveeq').textContent = 'Power balance: delivered ' + (Math.round(e.p.s * CENTS) / CENTS).toFixed(2) + ' W = '
    + c.map(function (x) { return (x / CENTS).toFixed(2); }).join(' + ') + ' = ' + (tot / CENTS).toFixed(2) + ' W absorbed';
  const note = ['Powers in the balance line are rounded to 0.01 W so that they add up as shown.'];
  if (Math.max(e.i.s, e.i[2], e.i[3]) > DOT_SAT_A) note.push(' Above ' + DOT_SAT_A.toFixed(1) + ' A the dots are at their closest, so their spacing no longer shows more current: read the table.');
  if (LAB.V === 0) note.push(' At 0 V no current flows, so no dots move.');
  else if (LF.some(function (f) { return !f.dots.length; })) note.push(' A branch with too little current for one dot on its path shows none: read its current in the table.');
  setKids($('labnote'), note);
  labCount(); labE.P = e.p.s; labShowW();
}
/** Build the lab: circuit, dots, sliders, energy counter. */
function lab() {
  mountBase('labc', LAB_DEF.V, LAB_DEF);
  LF = addFlows('labc', solveLadder(LAB_DEF).i);
  labE.t = performance.now();
  Object.keys(LAB_IDS).forEach(function (k) { $(LAB_IDS[k]).addEventListener('input', function (ev) { LAB[k] = +ev.target.value; labDraw(); }); });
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
    const lines = ['ECE 2003 · Charge, Current, Voltage and Power ' + LECTURE_VERSION + ' · Experiments', '',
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
  const e = elements(LAB_DEF), w = elements(Object.assign({}, LAB_DEF, { V: WORKED.V }));
  Object.keys(I0).forEach(function (k) { if (!near(e.i[k], I0[k], ZERO_I)) fail('default current ' + k); });
  Object.keys(V0).forEach(function (k) { if (!near(e.V[k], V0[k], ZERO_V)) fail('default node voltage ' + k); });
  Object.keys(P0).forEach(function (k) { if (!near(e.p[k], P0[k], ZERO_V)) fail('default power ' + k); });
  Object.keys(WORKED.i).forEach(function (k) { if (!near(w.i[k], WORKED.i[k], ZERO_I) || !near(w.p[k], WORKED.p[k], ZERO_V)) fail('worked example ' + k); });
  if (!near(w.p.s * 1, WORKED.wh, ZERO_V)) fail('worked example energy');
  if (!near(P0[1] * R1_MIN * 60 / KJ, R1_KJ, ZERO_V)) fail('R1 energy in 10 min');
  if (!near(P0.s * CIRCUIT_H * 3600 / KWH_J, CIRCUIT_KWH, 1e-9)) fail('circuit energy in 8 h');
  if (!near(DRIFT_I / (N_CU * WIRE_AREA * E_CHARGE) * 1000, DRIFT_SHOWN, 0.005)) fail('drift speed');
  if (!near(1 / E_CHARGE / PER_COULOMB_SHOWN, 1, 1e-4)) fail('electrons per coulomb');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); slide2(); slide3(); slide4(); slide5(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
