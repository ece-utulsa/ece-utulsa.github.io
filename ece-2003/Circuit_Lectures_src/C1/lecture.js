/* C1 CHARGE, CURRENT, VOLTAGE AND POWER v2.1.0 (C1/lecture.js)
   The page of Doug's approved "Charge, Current, Voltage and Power: slide mockups" (artifact 1A85uQ9Ytg6aZnDVTPT7P6,
   approved 21 Dec 2026, briefing 2026-12-21_ClaudeCode_briefing_ECE2003-C1_v2.0.0.md): the opening, four teaching
   slides, a worked example, the summary with a checked exit ticket, the lab and four experiments with a worksheet. The
   page markup is C1/body.html; this script runs each player and its staged parts, draws the circuit, moves the electrons,
   charge dots and plots, solves the lab and keeps the worksheet. Built on shell v07 and core/v3 (circuit core, ladder).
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
const EL_N = 24, EL_R = 8, EL_FONT = 17, EL_TY = 5.5;   /* number, disc radius px, "−" size px and baseline drop px
                                          (fewer, larger electrons than v2.0.18 so fewer overlap and the sign reads: VIS-C1-001) */
const EL_X0 = 36, EL_X1 = 644, EL_SPAN = 608;           /* px: an electron leaving one end comes back at the other */
const EL_Y0 = 82, EL_Y1 = 168;                          /* px: top and bottom walls the electrons bounce off */
const EL_START_X = [40, 600], EL_START_Y = [85, 80];    /* px: starting box [left, width], [top, height] */
const EL_THERMAL = 60;                    /* px/s: spread of the random (thermal) velocity, schematic */
const EL_DRIFT = -70;                     /* px/s: drift to the left once the voltage is applied (stage 2 on), schematic */
const EL_KICK = 1.2;                      /* per s: rate at which an electron takes a new random velocity */
const EL_GAP = 2;                         /* px: clear space kept between two discs (electron or ion), so none hides another (VIS-C1-001) */
const EL_SEP_PASSES = 4;                  /* passes of the push-apart step per frame (enough for 24 discs to settle) */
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
const S_PER_MIN = 60;                     /* s in one minute */
const S_PER_H = 3600;                     /* s in one hour */
const WORKED_H = 1;                       /* h: the worked example's run (81 W for 1 h = 81 Wh) */
const MM_PER_M = 1000;                    /* mm in one metre (drift speed shown in mm/s) */
const READ_DP = 1;                        /* decimal places of the counted time in slide 1's and slide 4's readouts */
const READ_STEP = 0.1;                    /* s or min: the counted time is rounded to this before the product is shown (C1-TEST-001) */
const LAB_FMT_0DP = 100, LAB_FMT_1DP = 10;   /* lab values: at or above 100 shown with no decimals, at or above 10 with one, else two */
const CHECK_TOL = { kwh: 1e-9, drift: 0.005, perC: 1e-4 };   /* checkModel tolerances: kWh, mm/s, relative (electrons per C) */
const MULBERRY = { inc: 0x6D2B79F5, s1: 15, s2: 7, m2: 61, s3: 14, span: 4294967296 };   /* mulberry32 constants (2^32 span) */
const HALF = 0.5;                         /* centres a 0–1 random number on 0, for a velocity spread of ± half the range */
const R_KEYS = [1, 2, 3, 4];              /* the four resistors' numbers */
const SLIDE = { op: 0, s1: 1, s2: 2, s3: 3, s4: 4, s5: 5 };   /* notes.json index of each player's narration */
const SNAP = 1e9;                         /* a value is rounded to 1e-9 of its unit before it is shown, so solver round-off
                                             (9.9999999999 V) does not change the digits shown */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Franklin', 'Coulomb and Volta', 'Ampère and Joule', 'The electron', 'SI 2019'],
  s1: ['Charge', 'Electrons drift', 'The arrow', 'i = dq/dt', 'q = ∫ i dt', 'Drift speed'],
  s2: ['v = dw/dq', 'Polarity', 'Sources', 'Reference node', 'Energy walk', 'Ground'],
  s3: ['p = dw/dt', 'p = v i', 'Delivered, absorbed', 'Every element', 'Balance', 'Changing v and i'],
  s4: ['w = ∫ p dt', 'R_1, 10 min', 'kWh', 'In = out', 'Ratings'],
  s5: ['Source', 'R_1 and R_2', 'R_3 and R_4', 'Balance', 'Square law', 'Energy']
};
/* Your-turn problem for the shell's yourTurns() (decision D1, 29 Dec 2026; schema: shell/v07/shell.js, YOUR TURN):
   current from charge and time, power from v and i, energy from power and time. Answers recomputed in
   tests/independent_check_c1.py: 30 C / 12 s = 2.5 A; 6 V × 2.5 A = 15 W; 15 W × 240 s = 3600 J = 3.6 kJ. */
const YT_TOL = { i: 0.05, p: 0.3, w: 0.05 };   /* A, W, kJ: absolute tolerance of each Your-turn answer (2 % of 2.5 A and
                                                 15 W; 0.05 kJ, about 1.4 % of 3.6 kJ, so the minutes slip 0.06 kJ is not right) */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A lamp passes 30 C of charge in 12 s at a steady rate. It has 6 V across it, and the current enters its + terminal.',
    'Find the current i through the lamp, the power p it absorbs, and the energy w it converts in 4 minutes.'],
  fields: [{ k: 'i', name: 'i', ans: 2.5, unit: 'A', tol: YT_TOL.i }, { k: 'p', name: 'p', ans: 15, unit: 'W', tol: YT_TOL.p },
    { k: 'w', name: 'w', ans: 3.6, unit: 'kJ', tol: YT_TOL.w }],
  wrong: [{ k: 'i', val: 0.4, msg: 'That is Δt/Δq. Current is charge per unit time: i = Δq/Δt.' },
    { k: 'p', val: 2.4, msg: 'That is v/i. Power is the product p = v i.' },
    { k: 'w', val: 0.06, msg: 'That used t in minutes. With p in watts (J/s), t must be in seconds: 4 min = 240 s.' }],
  hints: ['Current is the rate charge crosses: i = Δq/Δt. Then the current enters the + terminal, so the lamp absorbs p = v i.',
    'At steady power the energy is w = p t, with t in seconds. Divide joules by 1000 to get kJ.']
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT ──────────────────────────────────────────────────────────────────────────────────────
/** Draw the circuit (wires, resistors with values R, source with value V volts) into the group p-base, and the source's
    circle again with its + and − marks (haloed) last in the figure p, so that the charge dots pass behind the source
    and never cover its marks (SH-VIS-001). */
function mountBase(p, V, R) {
  setKids($(p + '-base'), [ladderBody(p, R), svgT(SRC_MARK.val[0], SRC_MARK.val[1], [V + ' V'], 'tl', 'end', p + '-vl')]);
  $(p).appendChild(S('g', { 'class': 'srcmarks' }, [S('g', { 'class': 'wire' }, [S('circle', { cx: LADDER_SRC[0], cy: LADDER_SRC[1], r: LADDER_SRC[2], 'class': 'bgf' })]),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl lbl-halo', 'middle'),
    svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl lbl-halo', 'middle')]));
}
/** Blue charge dots of i_s, i2 and i3 (A) in the group p-dots; returns the three flows. */
function addFlows(p, c) { return flowsOn($(p + '-dots'), FLOW_PTS, [c.s, c[2], c[3]], 'f-blue'); }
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
/** T rounded to the readouts' step (0.1 s or 0.1 min). */
function roundTo(T) { return Math.round(T / READ_STEP) * READ_STEP; }
/** A small seeded random generator (mulberry32): the same electrons every load. */
function seeded(a) {
  return function () {
    a = (a + MULBERRY.inc) | 0;
    let t = Math.imul(a ^ (a >>> MULBERRY.s1), 1 | a);
    t = (t + Math.imul(t ^ (t >>> MULBERRY.s2), MULBERRY.m2 | t)) ^ t;
    return ((t ^ (t >>> MULBERRY.s3)) >>> 0) / MULBERRY.span;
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
    E.push({ g: g, x: EL_START_X[0] + rnd() * EL_START_X[1], y: EL_START_Y[0] + rnd() * EL_START_Y[1], vx: (rnd() - HALF) * EL_THERMAL, vy: (rnd() - HALF) * EL_THERMAL });
  }
  let st = 0, t1 = 0, last = null, shownQ = null;   /* shownQ: the stage and time last drawn by drawQ */
  const ions = Array.prototype.map.call(layer.ownerSVGElement.querySelectorAll('.ion circle'), function (c) {
    return { x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), r: +c.getAttribute('r') };
  });
  /** Push apart any electron that overlaps another electron or a fixed ion, keeping EL_GAP px between discs (VIS-C1-001;
      schematic: the picture shows separate particles, not a collision model). */
  function separate() {
    for (let pass = 0; pass < EL_SEP_PASSES; pass++) {
      E.forEach(function (a, i) {
        ions.forEach(function (o) { push(a, o, EL_R + o.r + EL_GAP, 1); });
        for (let j = i + 1; j < E.length; j++) push(a, E[j], 2 * EL_R + EL_GAP, HALF);
        a.y = Math.min(EL_Y1, Math.max(EL_Y0, a.y));
      });
    }
  }
  /** Move a (and b, when b is an electron) apart along the line joining them until they are dMin px apart; part is the
      part of the overlap a takes (1: b is fixed). */
  function push(a, b, dMin, part) {
    let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
    if (d >= dMin) return;
    if (d === 0) { dx = 0; dy = 1; d = 1; }
    const k = (dMin - d) / d;
    a.x += dx * k * part; a.y += dy * k * part;
    if (part < 1) { b.x -= dx * k * (1 - part); b.y -= dy * k * (1 - part); }
  }
  /** Put every electron where it is. */
  function drawE() { E.forEach(function (e) { e.g.setAttribute('transform', 'translate(' + e.x.toFixed(1) + ',' + e.y.toFixed(1) + ')'); }); }
  /** Readout and plot at T s after the stage began; the readout uses T rounded to the 0.1 s it shows, so Δq/Δt as shown
      gives i (C1-TEST-001). */
  function drawQ(T) {
    const Ts = roundTo(T);
    const key = st + ':' + T;
    if (key === shownQ) return;           /* capped or unchanged: nothing to redraw (CQ2-C1-01) */
    shownQ = key;
    q.textContent = 'Δq = ' + (S1_I * Ts).toFixed(READ_DP) + ' C in Δt = ' + Ts.toFixed(READ_DP) + ' s,  so  i = Δq/Δt = ' + S1_I.toFixed(1) + ' A';
    qp.setAttribute('d', st >= S1_PLOT_ST ? plotD(S1_PX, T, S1_PX.perS, S1_I, S1_PX.perC) : 'M' + S1_PX.x0 + ',' + S1_PX.y0);
  }
  const tk = {
    el: layer.ownerSVGElement,
    /** Frame hook: move the electrons; count the readout from the stage's start. */
    place: function (t) {
      const dt = last === null ? 0 : Math.min(DT_MAX, Math.max(0, t - last)); last = t;
      const drift = st >= S1_DRIFT_ST ? EL_DRIFT : 0;
      E.forEach(function (e) {
        e.x += (e.vx + drift) * dt; e.y += e.vy * dt;
        if (e.y < EL_Y0 || e.y > EL_Y1) { e.vy = -e.vy; e.y = Math.min(EL_Y1, Math.max(EL_Y0, e.y)); }
        if (rnd() < EL_KICK * dt) { e.vx = (rnd() - HALF) * EL_THERMAL; e.vy = (rnd() - HALF) * EL_THERMAL; }
        if (e.x < EL_X0) e.x += EL_SPAN; if (e.x > EL_X1) e.x -= EL_SPAN;
      });
      separate(); drawE();
      if (st >= S1_READ_ST) { t1 += dt; drawQ(Math.min(t1, S1_T_MAX)); }
    },
    /** Freeze dots: frozen, the readout and plot show their end; moving, they count again from the start. */
    motion: function () { last = null; t1 = 0; drawQ(motionOn ? 0 : S1_T_MAX); }
  };
  tickers.push(tk);
  separate(); drawE();
  staged('s1', SLIDE.s1, function (s) { st = s - 1; t1 = 0; drawQ(motionOn ? 0 : S1_T_MAX); });
}
/** Slide 2: the circuit with node voltages, and the test charge walking the energy stair. */
function slide2() {
  mountBase('s2c', LADDER.VS, LADDER);
  const P = prepPath(STAIR_PTS), w = $('s2w');
  document.querySelector('#s2stair .stairp').setAttribute('d', pathD(STAIR_PTS));
  let st = 0;
  /** Put the test charge a fraction u (0–1) of the way along the stair. */
  function at(u) { const q = ptAt(P, u * P.L); w.setAttribute('cx', q[0].toFixed(1)); w.setAttribute('cy', q[1].toFixed(1)); }
  tickers.push({ el: w.ownerSVGElement, place: function (t) { if (st >= S2_WALK_ST) at((t % S2_WALK_S) / S2_WALK_S); }, motion: function () { if (!motionOn) at(0); } });
  staged('s2', SLIDE.s2, function (s) { st = s - 1; if (!motionOn || st < S2_WALK_ST) at(0); });
}
/** Slide 3: the circuit with its charge dots; the power bars and table are markup. */
function slide3() {
  const c = solveLadder({ V: LADDER.VS, R1: LADDER.R1, R2: LADDER.R2, R3: LADDER.R3, R4: LADDER.R4 }).i;
  mountBase('s3c', LADDER.VS, LADDER); addFlows('s3c', c);
  staged('s3', SLIDE.s3);
}
/** Slide 4: the circuit with its dots, and R1's energy growing against time. */
function slide4() {
  const c = solveLadder({ V: LADDER.VS, R1: LADDER.R1, R2: LADDER.R2, R3: LADDER.R3, R4: LADDER.R4 }).i;
  mountBase('s4c', LADDER.VS, LADDER); addFlows('s4c', c);
  const wp = $('s4wp'), wt = $('s4wt'), kjPerMin = S4_P * S_PER_MIN / KJ;
  let t4 = 0, last = null, shownT = null;   /* shownT: the time (min) last drawn */
  /** The plot and its label at T minutes; the label uses T rounded to the 0.1 min it shows, so S4_P × t as shown gives w
      (C1-TEST-001). */
  function draw(T) {
    if (T === shownT) return;             /* capped or unchanged: nothing to redraw (CQ2-C1-01) */
    shownT = T;
    const Ts = roundTo(T);
    wp.setAttribute('d', plotD(S4_PX, T, S4_PX.perMin, kjPerMin, S4_PX.perKJ));
    setKids(wt, ['t = ' + Ts.toFixed(READ_DP) + ' min,  ', S('tspan', { 'font-style': 'italic' }, ['w']), ' = ' + S4_P + ' W × t = ' + (kjPerMin * Ts).toFixed(2) + ' kJ']);
  }
  tickers.push({
    el: wp.ownerSVGElement,
    place: function (t) { const dt = last === null ? 0 : Math.min(DT_MAX, Math.max(0, t - last)); last = t; t4 += dt; draw(Math.min(t4 * S4_RATE, S4_T_MAX)); },
    motion: function () { last = null; t4 = 0; draw(motionOn ? 0 : S4_T_MAX); }
  });
  staged('s4', SLIDE.s4, function () { t4 = 0; draw(motionOn ? 0 : S4_T_MAX); });
}
/** Slide 5: the worked example at 18 V; readings are markup, frozen. */
function slide5() {
  mountBase('s5c', WORKED.V, LADDER);
  staged('s5', SLIDE.s5);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
const LAB = Object.assign({}, LAB_DEF);
let labW = null;                          /* the energy counter (the shell's EnergyCounter): J the source delivered since Reset */
let LF = null;
/** A lab value with unit u at 3 significant places, as the page shows them. */
function labFmt(x, u) { x = Math.round(x * SNAP) / SNAP; const a = Math.abs(x); return (a >= LAB_FMT_0DP ? x.toFixed(0) : a >= LAB_FMT_1DP ? x.toFixed(1) : x.toFixed(2)) + ' ' + u; }
/** Solve the lab circuit and redraw its labels, dots, table, balance line and notes. */
function labDraw() {
  const e = elements(LAB), names = { s: 'source', 1: 'R_1', 2: 'R_2', 3: 'R_3', 4: 'R_4' }, K = ['s', '1', '2', '3', '4'];
  Object.keys(LAB_IDS).forEach(function (k) {
    const s = $(LAB_IDS[k]); s.value = LAB[k]; s.setAttribute('aria-valuetext', LAB[k] + UNIT_WORD[k]);
    $('v' + LAB_IDS[k]).textContent = LAB[k] + UNIT[k];
  });
  $('labc-vl').textContent = LAB.V + ' V';
  R_KEYS.forEach(function (k) { $('labc-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  $('labc').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V, R1 ' + LAB.R1 + ' ohm, R2 ' + LAB.R2 + ' ohm, R3 ' + LAB.R3
    + ' ohm, R4 ' + LAB.R4 + ' ohm; source current ' + labFmt(e.i.s, 'A') + ', i2 ' + labFmt(e.i[2], 'A') + ', i3 ' + labFmt(e.i[3], 'A'));
  LF[0].set(e.i.s); LF[1].set(e.i[2]); LF[2].set(e.i[3]);
  setKids($('labtab'), [H('tr', {}, [H('th'), H('th', {}, [H('i', {}, ['v'])]), H('th', {}, [H('i', {}, ['i'])]), H('th', {}, [H('i', {}, ['p'])])]),
    K.map(function (k, n) {
      return H('tr', {}, [H('td', {}, symKids(names[k])), H('td', {}, [labFmt(e.v[k], 'V')]), H('td', {}, [labFmt(e.i[k], 'A')]),
        H('td', n ? {} : { 'class': 'f-in' }, [labFmt(e.p[k], 'W') + (n ? '' : ' delivered')])]);
    })]);
  const c = balancedCents(K.slice(1).map(function (k) { return e.p[k]; }), e.p.s), tot = sum(c);
  $('liveeq').textContent = 'Power balance: delivered ' + (Math.round(e.p.s * CENTS) / CENTS).toFixed(2) + ' W = '
    + c.map(function (x) { return (x / CENTS).toFixed(2); }).join(' + ') + ' = ' + (tot / CENTS).toFixed(2) + ' W absorbed';
  const note = ['Powers in the balance line are rounded to 0.01 W so that they add up as shown.'];
  if (Math.max(e.i.s, e.i[2], e.i[3]) > DOT_SAT_A) note.push(' Above ' + DOT_SAT_A.toFixed(1) + ' A the dots are at their closest, so their spacing no longer shows more current: read the table.');
  if (LAB.V === 0) note.push(' At 0 V no current flows, so no dots move.');
  else if (LF.some(function (f) { return !f.dots.length; })) note.push(' A branch with too little current for one dot on its path shows none: read its current in the table.');
  setKids($('labnote'), note);
  labW.setP(e.p.s);
}
/** Build the lab: circuit, dots, sliders, energy counter. */
function lab() {
  mountBase('labc', LAB_DEF.V, LAB_DEF);
  LF = addFlows('labc', solveLadder(LAB_DEF).i);
  labW = EnergyCounter('labw');          /* counts with Freeze and reduced motion too (SH-TEST-002) */
  Object.keys(LAB_IDS).forEach(function (k) { $(LAB_IDS[k]).addEventListener('input', function (ev) { LAB[k] = +ev.target.value; labDraw(); }); });
  /** Reset: the energy counter back to 0 J. */
  $('labreset').onclick = function () { labW.reset(); };
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the circuit core or the physics. */
function checkModel() {
  const near = shownNear, fail = modelFail;
  const e = elements(LAB_DEF), w = elements(Object.assign({}, LAB_DEF, { V: WORKED.V }));
  Object.keys(I0).forEach(function (k) { if (!near(e.i[k], I0[k], ZERO_I)) fail('default current ' + k); });
  Object.keys(V0).forEach(function (k) { if (!near(e.V[k], V0[k], ZERO_V)) fail('default node voltage ' + k); });
  Object.keys(P0).forEach(function (k) { if (!near(e.p[k], P0[k], ZERO_V)) fail('default power ' + k); });
  Object.keys(WORKED.i).forEach(function (k) { if (!near(w.i[k], WORKED.i[k], ZERO_I) || !near(w.p[k], WORKED.p[k], ZERO_V)) fail('worked example ' + k); });
  if (!near(w.p.s * WORKED_H, WORKED.wh, ZERO_V)) fail('worked example energy');
  if (!near(P0[1] * R1_MIN * S_PER_MIN / KJ, R1_KJ, ZERO_V)) fail('R1 energy in 10 min');
  if (!near(P0.s * CIRCUIT_H * S_PER_H / KWH_J, CIRCUIT_KWH, CHECK_TOL.kwh)) fail('circuit energy in 8 h');
  if (!near(DRIFT_I / (N_CU * WIRE_AREA * E_CHARGE) * MM_PER_M, DRIFT_SHOWN, CHECK_TOL.drift)) fail('drift speed');
  if (!near(1 / E_CHARGE / PER_COULOMB_SHOWN, 1, CHECK_TOL.perC)) fail('electrons per coulomb');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initPage();
  openingPlayer(SLIDE.op); slide1(); slide2(); slide3(); slide4(); slide5(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
