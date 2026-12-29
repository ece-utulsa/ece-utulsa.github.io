/* C6 RESISTORS, CAPACITORS AND INDUCTORS v2.1.0 (C6_Elements/lecture.js; C7 until the D2 renumber of 29 Dec 2026)
   The page "Resistors, Capacitors and Inductors: slide mockups" (88,337 bytes, SHA-256 9e9a73b3…7fa83aa, version 1797945085-9a56, approved final; Week 2 briefing
   of 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with a checked exit ticket, the
   element explorer lab, a Your-turn problem and four experiments with a worksheet. The page markup is C6_Elements/body.html; this script
   runs each player and its staged parts, turns slide 1's and slide 4's phasors and draws their waves, runs slide 2's
   capacitor and slide 3's inductor ramps, solves the lab and keeps the worksheet. Built on shell v07 and core v2 (its
   number format num and DOM helpers), as C6 Impedance and Admittance.
   Model: ideal, linear, lumped R, L and C (constants). Slide 1: R = 3 Ω carrying 2 A. Slide 2: C = 1 µF, v ramped
   0 → 10 V in 1 ms, held, ramped down. Slide 3: L = 10 mH, i ramped 0 → 2 A in 1 ms, held, ramped down. Slide 4 and the
   lab: sinusoidal steady state at one ω (rad/s), phasors with the cosine reference, peak values. Voltages in V, currents
   in A (mA where the page says so), charge in µC, flux linkage in mWb-turns, energy in µJ or mJ as the page says,
   power in W, angles in degrees.
   Sign conventions: passive sign convention, the current entering the + terminal: v = Ri, i = C dv/dt, v = L di/dt;
   Z = V/I: Z_R = R, Z_L = jωL (I lags V by 90°), Z_C = 1/(jωC) = −j/(ωC) (I leads V by 90°). Phasor arrows turn
   anticlockwise, real part to the right (SVG y grows downwards, so a value is drawn at y = cy − value·scale). Waves are
   drawn with time to the right over two periods, so a wave that peaks further right lags. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
const SHOW_ZERO = 0.005;                  /* a two-decimal readout smaller than this in size shows as 0.00 */
/* Arrows: the page's marker heads (markers mk-*, 10 units, tip at 10, refX 8, markerWidth 5 stroke widths) on a 6 px solid
   arrow line. Dynamic arrows end one stroke width short of their value, so the head's tip lands on the value. */
const ARROW_W = 6;                        /* px: stroke width of a solid arrow (CSS svg line[marker-end]) */
const HEAD_LEN = 5 * ARROW_W;             /* px: head length, tip to base (10 units × ARROW_W/2) */
/* Animation (display only: slowed down, not to scale). */
const W_DISP = 1.05;                      /* rad/s: how fast the phasors turn on screen (the page: 1.1 rad per 0.016 s step × 60 Hz) */
const DT_MAX = 0.05;                      /* s: the most animation time one frame may add (after a pause or a slow frame) */
const WAVE_N = 120;                       /* points per drawn wave */
const WAVE_SPAN = 4 * Math.PI;            /* rad: every wave shows two periods */
/* Slide 1 (px in the 680×340 viewBox): phasor ring centre and arrow lengths; the wave panel from x0 to x1 about y0, px per
   V, px per A and px per W. */
const S1 = { cx: 160, cy: 235, lenV: 60, lenI: 38, x0: 340, x1: 666, y0: 190, pxV: 14, pxA: 28, pxW: 9 };
/* Slides 2 and 3: the ramp (ms of circuit time) and its graphs (px): time axis from x0 at pxMs px per ms; upper graph
   baseline yTop, lower graph baseline yBot; the cursor covers the upper graph from cTop to cMid and the lower from cLow
   to cBot. RAMP_RATE: ms of circuit time per second of display time (the page: 0.0045 ms per 60 Hz frame); after the
   last ramp a stage holds RAMP_HOLD ms before it starts again. */
const RAMP = { x0: 350, pxMs: 95, yTop: 140, yBot: 250, cTop: 40, cMid: 144, cLow: 204, cBot: 300, perMs: 40 };
const RAMP_RATE = 0.27;                   /* ms of circuit time per s on screen (slowed) */
const EDGE_EPS = 1e-9;                    /* ms: a ramp graph's value at a corner is read this far inside each side */
const RAMP_HOLD = 0.6;                    /* ms held at the end of a stage's ramp before it runs again */
const RAMP_END = [0, 0, 1, 2, 3, 3];      /* ms: how far each stage (from 0) runs the ramp: up; up and hold; up, hold, down */
const CAP = { C: 1e-6, V: 10, pxV: 9, pxMA: 4 };   /* slide 2: F, V (the ramp's top), px per V, px per mA */
const IND = { L: 10e-3, I: 2, pxA: 45, pxV: 2 };    /* slide 3: H, A (the ramp's top), px per A, px per V */
const READ_V = 0.1;                       /* V: slide 2 shows v to 0.1 V; q and w are worked from that shown v, so the readouts agree */
const READ_I = 0.01;                      /* A: slide 3 shows i to 0.01 A; ψ and w are worked from that shown i */
const T_RAMP = 1e-3;                      /* s: each ramp lasts 1 ms */
const FIELD_STEP = 0.67;                  /* A: slide 3 shows one more field line per 0.67 A */
const E_STEP = 2;                         /* V: slide 2 shows one more field arrow per 2 V */
/* Slide 4 (px): ring centres x, ring centre y, arrow lengths; waves 100 px either side of each centre about y0. */
const S4 = { cx: [115, 340, 565], cy: 112, lenV: 46, lenI: 32, half: 100, y0: 250, ampV: 40, ampI: 26, ampP: 34 };
const S4_PHASE = [0, -90, 90];            /* °: the current's phase against the voltage, R, L, C */
/* Lab: a 10∠0° V source across one element (px in the 680×340 viewBox). */
const LAB_V = 10;                         /* V */
const LP = { cx: 150, cy: 170, lenV: 110, pxA: 22, maxI: 112, x0: 310, x1: 666, y0: 170, ampV: 100, ampI: 80, ampP: 60 };
const LAB_DEF = { el: 'L', val: 3, w: 1000 };   /* as the lab opens: L = 3 mH at 1000 rad/s */
const C_STEP = 50e-6;                     /* F: one step of the value slider for C (50 µF) */
const UNIT = { R: [1, ' Ω', ' ohms'], L: [1e-3, ' mH', ' millihenries'], C: [C_STEP, ' µF', ' microfarads'] };
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. */
const SHOWN = {
  s1: { R: 3, I: 2, V: 6, G: 0.333, P: 12, pMean: 6, pSwing: 6 },
  s2: { C_uF: 1, V: 10, T_ms: 1, q_uC: 10, i_mA: 10, w_uJ: 50 },
  s3: { L_mH: 10, I: 2, T_ms: 1, psi_mWb: 20, v: 20, w_mJ: 20 },
  worked: { W: 1000, L: 3e-3, R2: 3, R3: 4, VA: 15, X: 3, z3: { re: 4, im: 3, mag: 5, deg: 36.87 }, i3: { mag: 3, deg: -36.87 },
    i2: { mag: 5, deg: 0 }, vr3: { mag: 12, deg: -36.87, re: 9.6, im: -7.2 }, vl: { mag: 9, deg: 53.13, re: 5.4, im: 7.2 },
    peaks: 21, C: 1 / 3000, C_uF: 333, XC: -3, i3c: { mag: 3, deg: 36.87 } },   /* XC: the capacitor's signed reactance, Ω (D3) */
  exit: { q1: 2, q2: 40, q3: 5, q4: -10 },          /* q4: X_C with its sign, Ω (D3: X = −1/(ωC)) */
  exp: { e1: [3.33, 1.67], e2: [25, 0.5], e3: 5, e4: { C_uF: 250, X: 4, I: 2.5 } }   /* e4.X: the size |X| of both reactances, Ω */
};
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Leyden jar', 'Ohm', 'Faraday', 'Henry'],
  s1: ['v = Ri', 'G = 1/R', 'p ≥ 0', 'In phase', 'AC power', 'Z = R'],
  s2: ['C = εA/l', 'q = Cv', 'i = C dv/dt', 'Open at DC', '½Cv²', 'v continuous'],
  s3: ['L = μN²A/l', 'ψ = Li', 'v = L di/dt', 'Short at DC', '½Li²', 'i continuous'],
  s4: ['R', 'L', 'C', 'Reactance', 'Power', 'Z = V/I'],
  s5: ['X_L', 'Z_3', 'I_3', 'V_{R3}, V_L', 'KVL', 'Swap in C']
};
/* Your-turn problem for the shell's yourTurns() (decision D1; schema: shell/v07/shell.js, YOUR TURN). Answers in Ω and V,
   recomputed by tests/independent_check_c6_elements.py: ωC = 400 × 50 µF = 0.02 ℧, X_C = −1/(ωC) = −50 Ω,
   |V| = |X_C| × 2 A = 100 V. */
const YT_C = { C: 50e-6, W: 400, I: 2 };   /* F, rad/s, A (peak) */
const YOUR_TURN = [{
  id: 'yt6',
  problem: ['A 50 µF capacitor is driven at ω = 400 rad/s and carries a current of amplitude 2 A.',
    'Find its reactance X_C, with its sign, and the amplitude of the voltage across it, |V|.'],
  tol: 0.5,
  fields: [{ k: 'a', name: 'X_C', ans: -50, unit: 'Ω' }, { k: 'b', name: '|V|', ans: 100, unit: 'V' }],
  wrong: [
    { k: 'a', val: 50, msg: 'Right size, wrong sign: a capacitor\'s reactance is negative, X_C = −1/(ωC).' },
    { k: 'a', val: -0.02, msg: '−0.02 is ωC itself. The reactance is −1 over it: −1/(ωC).' },
    { k: 'a', val: 0.02, msg: '0.02 is ωC itself. The reactance is X_C = −1/(ωC).' },
    { k: 'b', val: -100, msg: 'An amplitude is a size: |V| = |X_C| × |I| is positive.' },
    { k: 'b', val: 0.04, msg: '0.04 V multiplies by ωC. The voltage is |X_C| times the current: divide by ωC.' }
  ],
  hints: ['ωC = 400 × 50 × 10⁻⁶ = 0.02 ℧, and X_C = −1/(ωC).',
    'The amplitudes obey |V| = |X_C| |I|: the size of the reactance times 2 A.'],
  retry: 'Not yet. Work out ωC first, then X_C = −1/(ωC).'
}];
/* Worksheet: before the D2 renumber (29 Dec 2026) this lecture was C7 and kept its answers under ece2003-C7-worksheet,
   which is now the impedance lecture's key; the impedance lecture kept its answers under ece2003-C6-worksheet, now this
   lecture's key. A stored record with neither lecture's Your-turn key was written by a v2.0.x page; it belongs to the
   lecture that used that key then, and is moved across (wsMigrate) before the worksheet loads. */
const WS_SWAP = { other: 'ece2003-C7-worksheet', ownMark: 'yt-yt6-a', otherMark: 'yt-yt7-a', otherName: 'impedance', otherId: 'C7', keep: 'ece2003-C6-worksheet-v2.0' };
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND DRAWING HELPERS ──────────────────────────────────────────────────────────────────
/** x to two decimals with a true minus sign; a size below SHOW_ZERO shows as 0.00 (the page's f2). */
function f2(x) { return num(Math.abs(x) < SHOW_ZERO ? 0 : x, 2); }
/** Set a line's two ends (px). */
function setLine(e, x1, y1, x2, y2) { e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', x2); e.setAttribute('y2', y2); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Draw vector e from (x1, y1) to (x2, y2) px. At least HEAD_LEN long: with its marker head, the line stopping ARROW_W
    short so that the head's tip lands on (x2, y2). Shorter: no head (it would reach back past the start), and the line
    ends on (x2, y2). Returns whether the head is drawn. */
function arrowTo(e, x1, y1, x2, y2) {
  if (!e.dataset.mk) e.dataset.mk = e.getAttribute('marker-end');
  const L = Math.hypot(x2 - x1, y2 - y1), head = L >= HEAD_LEN, k = head ? (L - ARROW_W) / L : 1;
  if (head) e.setAttribute('marker-end', e.dataset.mk); else e.removeAttribute('marker-end');
  setLine(e, x1, y1, (x1 + (x2 - x1) * k).toFixed(1), (y1 + (y2 - y1) * k).toFixed(1));
  return head;
}
/** A turning arrow id from (cx, cy), length len px, at angle a rad (anticlockwise, real part to the right). */
function turnArrow(id, cx, cy, len, a) { return arrowTo($(id), cx, cy, cx + len * Math.cos(a), cy - len * Math.sin(a)); }
/** Path data of a wave over two periods from x0 to x1 px about y0: y = y0 − amp·fn(u), u from 0 to 4π with time to the right. */
function wave(x0, x1, y0, amp, fn) {
  let d = '';
  for (let k = 0; k <= WAVE_N; k++) { const u = k / WAVE_N * WAVE_SPAN; d += (k ? 'L' : 'M') + (x0 + (x1 - x0) * k / WAVE_N).toFixed(1) + ',' + (y0 - amp * fn(u)).toFixed(1); }
  return d;
}
/** Set path id's data. */
function setD(id, d) { $(id).setAttribute('d', d); }
// ── END NUMBERS AND DRAWING HELPERS ──────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── ANIMATION ────────────────────────────────────────────────────────────────────────────────────
/* One clock for every moving figure, advanced by the shell's frame loop only while motion is on (not under reduced motion,
   not after Freeze motion). A frame redraws only the figures that move and are near the screen (CQ-C7-001: slide 1 from
   stage 4, slides 2 and 3 during their ramps, slide 4, and the lab's arrows and waves); a stage change, a slider move or a
   section coming into view redraws its figure once. */
let animT = 0;                            /* s of animation time */
let animLast = null;                      /* s: time of the last frame counted, null after a pause */
const rampT0 = { s2: 0, s3: 0 };          /* animT at which slide 2's and slide 3's current stage began */
/** Slide 1 from stage 4: V and I turning together, their waves (time to the right), and from stage 5 the power wave. */
function drawS1() {
  if (!(stageOf.s1 >= 4)) return;
  const a = W_DISP * animT, P = S1, I = SHOWN.s1.I, V = I * SHOWN.s1.R;
  turnArrow('r1V', P.cx, P.cy, P.lenV, a); turnArrow('r1I', P.cx, P.cy, P.lenI, a);
  setD('r1wv', wave(P.x0, P.x1, P.y0, V * P.pxV, function (u) { return Math.cos(a + u); }));
  setD('r1wi', wave(P.x0, P.x1, P.y0, I * P.pxA, function (u) { return Math.cos(a + u); }));
  setD('r1wp', wave(P.x0, P.x1, P.y0, P.pxW, function (u) { return V * I * Math.pow(Math.cos(a + u), 2); }));
  $('r1dv').setAttribute('cx', P.x0); $('r1dv').setAttribute('cy', (P.y0 - V * P.pxV * Math.cos(a)).toFixed(1));
  $('r1di').setAttribute('cx', P.x0); $('r1di').setAttribute('cy', (P.y0 - I * P.pxA * Math.cos(a)).toFixed(1));
}
/** The ramp's height (0 to 1) at u ms: up over the first ms, held over the second, down over the third. */
function rampY(u) { return u < 1 ? u : u < 2 ? 1 : Math.max(0, 3 - u); }
/** The ramp's slope (per ms) at u ms; at a corner the value of the part that starts there (1 ms and 2 ms: the hold). */
function rampD(u) { return u < 1 ? 1 : u <= 2 ? 0 : u < 3 ? -1 : 0; }
/** Path data of fn(u) for u from 0 to t ms on a ramp graph with baseline y0 at sc px per unit. Each whole ms is drawn
    on its own, from the value just after its start to the value just before its end, so a jump at 1, 2 or 3 ms is a
    vertical edge at exactly that time; finished ms are drawn with the same points at every frame, and only the moving
    end changes (the plot does not shake). */
function trace(y0, sc, fn, t) {
  let d = '';
  const pt = function (u, f) { d += (d ? 'L' : 'M') + (RAMP.x0 + u * RAMP.pxMs).toFixed(1) + ',' + (y0 - sc * f).toFixed(1); };
  for (let a = 0; a < t || a === 0; a++) {
    const b = Math.min(a + 1, t), n = Math.max(1, Math.round((b - a) * RAMP.perMs));
    for (let k = 0; k <= n; k++) { const u = a + (b - a) * k / n; pt(u, fn(k === 0 ? a + EDGE_EPS : k === n ? b - EDGE_EPS : u)); }
    if (b >= t) break;
  }
  return d;
}
/** Where a ramp stage stands (ms): running, it loops from 0 to its end and holds RAMP_HOLD; with motion off it shows its end. */
function rampAt(p) {
  const st = stageOf[p], end = RAMP_END[st - 1];
  if (st < 3) return 0;
  if (!motionOn) return end;
  return Math.min(end, ((animT - rampT0[p]) * RAMP_RATE) % (end + RAMP_HOLD));
}
/** The dashed time cursor of a ramp graph at u ms (over the two graphs, not the gap between them). */
function cursorD(u) { const x = (RAMP.x0 + u * RAMP.pxMs).toFixed(1); return 'M' + x + ',' + RAMP.cTop + ' V' + RAMP.cMid + ' M' + x + ',' + RAMP.cLow + ' V' + RAMP.cBot; }
/** Slide 2: the 1 µF capacitor at its stage: charges, field arrows, current arrow, readouts and the v and i graphs. */
function drawS2() {
  const s = stageOf.s2, u = rampAt('s2'), V = CAP.V;
  const v = s === 1 ? 0 : s === 2 ? V : V * rampY(u);                     /* V */
  const i = s >= 3 ? CAP.C * V / T_RAMP * rampD(u) * 1e3 : 0;               /* mA: i = C dv/dt */
  const q = CAP.C * v * 1e6;                                                 /* µC */
  PARTS.cq.forEach(function (e) { e.classList.toggle('away', !(+e.dataset.k < Math.round(q))); });
  PARTS.fl.forEach(function (e, k) { e.classList.toggle('away', !(v > k * E_STEP + 0.01)); });
  if (s >= 3) {
    setD('c2pv', trace(RAMP.yTop, CAP.pxV, function (x) { return V * rampY(x); }, u));
    setD('c2pi', trace(RAMP.yBot, CAP.pxMA, function (x) { return CAP.C * V / T_RAMP * rampD(x) * 1e3; }, u));
    setD('c2cur', cursorD(u));
  }
  const ia = $('c2ia');
  ia.classList.toggle('away', Math.abs(i) <= 0.01);
  if (i > 0) arrowTo(ia, 70, 84, 122, 84); else arrowTo(ia, 122, 84, 70, 84);
  putText('c2it', Math.abs(i) > 0.01 ? 'i = ' + num(i, 0) + ' mA' : '');
  const vr = Math.round(v / READ_V) * READ_V;                                /* V, as shown */
  putText('c2Q', s >= 2 ? 'q = Cv = ' + num(CAP.C * vr * 1e6, 1) + ' µC   (v = ' + num(vr, 1) + ' V)' : 'C = 1 µF, uncharged');
  putText('c2W', s >= 5 ? 'w = ½Cv² = ' + num(0.5 * CAP.C * vr * vr * 1e6, 1) + ' µJ' : '');
  putText('c2s', s === 4 && u >= 1 ? 'v steady: i = 0, an open circuit at DC' : s === 6 ? 'v cannot jump' : s === 5 && u > 2 ? 'discharging: the energy comes back' : '');
}
/** Slide 3: the 10 mH inductor at its stage: field lines, current arrow, readouts and the i and v graphs. */
function drawS3() {
  const s = stageOf.s3, u = rampAt('s3'), I = IND.I;
  const i = s === 1 ? 0 : s === 2 ? I : I * rampY(u);                     /* A */
  const v = s >= 3 ? IND.L * I / T_RAMP * rampD(u) : 0;                     /* V: v = L di/dt */
  PARTS.fline.forEach(function (e) { e.classList.toggle('away', !(i > (+e.dataset.k) * FIELD_STEP + 0.01)); });
  if (s >= 3) {
    setD('l3pi', trace(RAMP.yTop, IND.pxA, function (x) { return I * rampY(x); }, u));
    setD('l3pv', trace(RAMP.yBot, IND.pxV, function (x) { return IND.L * I / T_RAMP * rampD(x); }, u));
    setD('l3cur', cursorD(u));
  }
  const ia = $('l3ia');
  ia.classList.toggle('away', i <= 0.01);
  arrowTo(ia, 48, 32, 96, 32);
  const it = $('l3it'); it.setAttribute('x', 104); it.setAttribute('y', 34);
  const ir = Math.round(i / READ_I) * READ_I;                                /* A, as shown */
  putText('l3it', i > 0.01 ? 'i = ' + num(ir, 2) + ' A' : '');
  putText('l3P', s >= 2 ? 'ψ = Li = ' + num(IND.L * ir * 1e3, 1) + ' mWb-turns   (i = ' + num(ir, 2) + ' A)' : 'L = 10 mH, no current');
  putText('l3W', s >= 5 ? 'w = ½Li² = ' + num(0.5 * IND.L * ir * ir * 1e3, 1) + ' mJ' : '');
  putText('l3s', s >= 3 && s !== 6 ? 'v = L di/dt = ' + num(v, 0) + ' V' + (s === 4 && u >= 1 && u <= 2 ? ': a short circuit at DC' : '') : s === 6 ? 'i cannot jump' : '');
}
/** Slide 4: in each panel V turning and I at its phase, their waves and from stage 5 the power wave. */
function drawS4() {
  const a = W_DISP * animT, P = S4;
  for (let k = 0; k < 3; k++) {
    const ph = S4_PHASE[k] * DEG, x0 = P.cx[k] - P.half, x1 = P.cx[k] + P.half;
    turnArrow('p' + k + 'V', P.cx[k], P.cy, P.lenV, a); turnArrow('p' + k + 'I', P.cx[k], P.cy, P.lenI, a + ph);
    setD('p' + k + 'wv', wave(x0, x1, P.y0, P.ampV, function (u) { return Math.cos(a + u); }));
    setD('p' + k + 'wi', wave(x0, x1, P.y0, P.ampI, function (u) { return Math.cos(a + ph + u); }));
    setD('p' + k + 'wp', wave(x0, x1, P.y0, P.ampP, function (u) { return Math.cos(a + u) * Math.cos(a + ph + u); }));
  }
}
/* Parts redrawn each frame, found once (CQ-C7-001), and which sections are near the screen. */
const PARTS = { cq: [], fl: [], fline: [] };
const NEAR = { 'slide-1': true, 'slide-2': true, 'slide-3': true, 'slide-4': true, lab: true };   /* until the observer reports */
const NEAR_MARGIN = '200px';              /* a section this close to the screen counts as on it */
const MOVE_FROM = { s1: 4, s2: 3, s3: 3 };   /* the stage from which each slide's figure moves */
/** Find the per-frame parts once. */
function findParts() {
  PARTS.cq = Array.prototype.slice.call(document.querySelectorAll('#c2svg .cq'));
  PARTS.fl = Array.prototype.slice.call(document.querySelectorAll('#c2svg .fl'));
  PARTS.fline = Array.prototype.slice.call(document.querySelectorAll('#l3svg .fline'));
}
/** Redraw every figure once (load, Freeze motion and resume). */
function drawAll() { drawS1(); drawS2(); drawS3(); drawS4(); labDraw(); }
/** Redraw the figures that move at the current stage and are near the screen. */
function drawMoving() {
  if (NEAR['slide-1'] && stageOf.s1 >= MOVE_FROM.s1) drawS1();
  if (NEAR['slide-2'] && stageOf.s2 >= MOVE_FROM.s2) drawS2();
  if (NEAR['slide-3'] && stageOf.s3 >= MOVE_FROM.s3) drawS3();
  if (NEAR['slide-4']) drawS4();
  if (NEAR.lab) labMove();
}
/** Hook the clock into the shell's frame loop; Freeze motion stops it where it is (ramps then show their whole run).
    Watch which sections are near the screen, and draw a section once as it comes near. */
function animation() {
  const draw = { 'slide-1': drawS1, 'slide-2': drawS2, 'slide-3': drawS3, 'slide-4': drawS4, lab: labDraw };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (es) { es.forEach(function (e) { NEAR[e.target.id] = e.isIntersecting; if (e.isIntersecting) draw[e.target.id](); }); }, { rootMargin: NEAR_MARGIN });
    Object.keys(draw).forEach(function (id) { io.observe($(id)); });
  }
  tickers.push({ place: function (t) { if (animLast !== null) animT += Math.min(DT_MAX, Math.max(0, t - animLast)); animLast = t; drawMoving(); },
    motion: function () { animLast = null; drawAll(); } });
}
/** The players of slides 1 to 5. */
function slides() {
  staged('s1', 1, drawS1);
  staged('s2', 2, function () { rampT0.s2 = animT; drawS2(); });
  staged('s3', 3, function () { rampT0.s3 = animT; drawS3(); });
  staged('s4', 4, drawS4);
  staged('s5', 5);
}
// ── END ANIMATION ────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* One element across a 10∠0° V source: R in Ω, L in mH or C in 50 µF steps from the value slider, at ω from the ω slider.
   Z = R, jωL or −j/(ωC); I = 10/Z. The V arrow is fixed; the I arrow is 22 px per A, stopped at the circle when longer
   (and the page says so), a plain line when shorter than its head (said too). Each wave is drawn to its own peak. */
const LAB = { el: LAB_DEF.el, val: LAB_DEF.val, w: LAB_DEF.w };
/** Solve the lab: |Z| (Ω), the angle of Z (°: 0, 90 or −90), |I| (A), the average power (W), the element value as shown. */
function labSolve(o) {
  const x = o.val * UNIT[o.el][0];
  const Z = o.el === 'R' ? x : o.el === 'L' ? o.w * x : 1 / (o.w * x), phi = o.el === 'R' ? 0 : o.el === 'L' ? 90 : -90;
  return { Z: Z, phi: phi, I: LAB_V / Z, P: o.el === 'R' ? LAB_V * LAB_V / (2 * Z) : 0, shown: (o.el === 'C' ? Math.round(o.val * C_STEP * 1e6) : o.val) };
}
/** The live line (the page's): "Z = …,  I = 10∠0° ÷ Z = … ∠ …° A,  average p = … W". */
function labLine(o, s) {
  return 'Z = ' + (o.el === 'R' ? f2(s.Z) + ' Ω' : (o.el === 'L' ? 'j' : MINUS + 'j') + f2(s.Z) + ' Ω') + ',  I = 10∠0° ÷ Z = ' + f2(s.I)
    + ' ∠ ' + (s.phi > 0 ? MINUS + '90' : s.phi < 0 ? '+90' : '0') + '° A,  average p = ' + f2(s.P) + ' W';
}
/** The lab's moving parts at the current time: the V and I arrows and the waves; returns whether I has its head. */
function labMove() {
  const s = labSolve(LAB), P = LP, a = W_DISP * animT, ia = -s.phi * DEG;
  turnArrow('xV', P.cx, P.cy, P.lenV, a);
  const head = turnArrow('xI', P.cx, P.cy, Math.min(P.maxI, s.I * P.pxA), a + ia);
  setD('xwv', wave(P.x0, P.x1, P.y0, P.ampV, function (t) { return Math.cos(a + t); }));
  setD('xwi', wave(P.x0, P.x1, P.y0, P.ampI, function (t) { return Math.cos(a + ia + t); }));
  setD('xwp', wave(P.x0, P.x1, P.y0, P.ampP, function (t) { return Math.cos(a + t) * Math.cos(a + ia + t); }));
  return head;
}
/** Draw the lab on a change (CQ-C7-001: not every frame): slider readouts, toggles, the moving parts, the live line and
    the note. */
function labDraw() {
  const o = LAB, s = labSolve(o), P = LP, u = UNIT[o.el];
  putText('vlab', o.el); putText('vval', s.shown + u[1]); putText('vw', o.w + ' rad/s');
  $('xval').setAttribute('aria-valuetext', s.shown + u[2]); $('xw').setAttribute('aria-valuetext', o.w + ' radians per second');
  document.querySelectorAll('.tog button').forEach(function (b) { const on = b.dataset.el === o.el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const want = s.I * P.pxA, head = labMove();
  const line = labLine(o, s);
  putText('liveeq', line);
  $('labsvg').setAttribute('aria-label', 'Element explorer. ' + line);
  putText('labnote', want > P.maxI ? 'The current arrow stops at the circle: |I| = ' + f2(s.I) + ' A would be ' + num(want, 0) + ' px long at ' + P.pxA + ' px per A.'
    : !head ? 'The current arrow is shorter than its arrowhead (|I| = ' + f2(s.I) + ' A, ' + num(want, 0) + ' px at ' + P.pxA + ' px per A): drawn as a plain line.' : '');
}
/** Build the lab: element buttons and both sliders. */
function lab() {
  $('xval').addEventListener('input', function (e) { LAB.val = +e.target.value; labDraw(); });
  $('xw').addEventListener('input', function (e) { LAB.w = +e.target.value; labDraw(); });
  document.querySelectorAll('.tog button').forEach(function (b) { b.onclick = function () { LAB.el = b.dataset.el; labDraw(); }; });
  $('xval').value = LAB.val; $('xw').value = LAB.w;
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const N = SHOWN, a = N.s1;
  if (!at(a.R * a.I, a.V, 9) || !at(1 / a.R, a.G, 3) || !at(a.I * a.I * a.R, a.P, 9) || !at(a.P / 2, a.pMean, 9) || !at(a.P / 2, a.pSwing, 9)) fail('slide 1');
  const c = N.s2;
  if (!at(CAP.C * 1e6, c.C_uF, 9) || !at(CAP.V, c.V, 9) || !at(CAP.C * CAP.V * 1e6, c.q_uC, 9) || !at(CAP.C * CAP.V / T_RAMP * 1e3, c.i_mA, 9) || !at(0.5 * CAP.C * CAP.V * CAP.V * 1e6, c.w_uJ, 9)) fail('slide 2');
  const l = N.s3;
  if (!at(IND.L * 1e3, l.L_mH, 9) || !at(IND.I, l.I, 9) || !at(IND.L * IND.I * 1e3, l.psi_mWb, 9) || !at(IND.L * IND.I / T_RAMP, l.v, 9) || !at(0.5 * IND.L * IND.I * IND.I * 1e3, l.w_mJ, 9)) fail('slide 3');
  const W = N.worked, z3 = cx(W.R3, W.W * W.L), va = cx(W.VA, 0), i3 = cDiv(va, z3), vr = cMul(cx(W.R3, 0), i3), vl = cMul(cx(0, W.W * W.L), i3);
  const pol = function (z, n, what) { if (!at(cAbs(z), n.mag, 9) || !at(Math.atan2(z.im, z.re) / DEG, n.deg, 2)) fail(what); };
  if (!at(W.W * W.L, W.X, 9)) fail('worked X_L');
  pol(z3, W.z3, 'worked Z3'); pol(i3, W.i3, 'worked I3'); pol(cDiv(va, cx(W.R2, 0)), W.i2, 'worked I2'); pol(vr, W.vr3, 'worked V_R3'); pol(vl, W.vl, 'worked V_L');
  if (!at(vr.re, W.vr3.re, 9) || !at(vr.im, W.vr3.im, 9) || !at(vl.re, W.vl.re, 9) || !at(vl.im, W.vl.im, 9) || !at(cAbs(cSub(cAdd(vr, vl), va)), 0, 9)) fail('worked KVL');
  if (W.vr3.mag + W.vl.mag !== W.peaks || !at(W.C * 1e6, W.C_uF, 0) || !at(-1 / (W.W * W.C), W.XC, 9)) fail('worked capacitor');
  pol(cDiv(va, cx(W.R3, -1 / (W.W * W.C))), W.i3c, 'worked I3 with C');
  const E = N.exit;
  if (!at(2e-6 * 1000 * 1e3, E.q1, 9) || !at(0.5 * 5e-3 * 16 * 1e3, E.q2, 9) || !at(500 * 10e-3, E.q3, 9) || !at(-1 / (1000 * 100e-6), E.q4, 9)) fail('exit ticket');
  const yt = YOUR_TURN[0], xc = -1 / (YT_C.W * YT_C.C);
  if (!at(xc, yt.fields[0].ans, 9) || !at(Math.abs(xc) * YT_C.I, yt.fields[1].ans, 9)) fail('your turn');
  const X = N.exp, I = function (o) { return labSolve(o).I; };
  if (!at(I({ el: 'L', val: 3, w: 1000 }), X.e1[0], 2) || !at(I({ el: 'L', val: 3, w: 2000 }), X.e1[1], 2)) fail('experiment 1');
  if (!at(I({ el: 'C', val: 10, w: 5000 }), X.e2[0], 9) || !at(I({ el: 'C', val: 10, w: 100 }), X.e2[1], 9)) fail('experiment 2');
  if (!at(labSolve({ el: 'R', val: 10, w: 1000 }).P, X.e3, 9)) fail('experiment 3');
  if (!at(labSolve({ el: 'C', val: X.e4.C_uF * 1e-6 / C_STEP, w: 1000 }).Z, X.e4.X, 9) || !at(I({ el: 'L', val: 4, w: 1000 }), X.e4.I, 9)) fail('experiment 4');
}
/** Move v2.0.x worksheet records between this lecture's key and the other renumbered lecture's key (WS_SWAP): a record
    with neither lecture's Your-turn key is a v2.0.x record of the lecture that used that key then. Never overwrites a
    record written by a v2.1 page; a v2.0.x record whose new home already holds one is kept under WS_SWAP.keep and not
    loaded. Returns a sentence for the note under the worksheet when anything moved, else ''. Any storage error leaves
    the keys as they were and returns ''. */
function wsMigrate() {
  try {
    const get = function (k) { const t = localStorage.getItem(k); if (t === null) return null; try { const d = JSON.parse(t); return d && typeof d === 'object' && !Array.isArray(d) ? d : 'bad'; } catch (e) { return 'bad'; } };
    const legacy = function (d) { return d !== null && d !== 'bad' && !(WS_SWAP.ownMark in d) && !(WS_SWAP.otherMark in d); };
    const own = get(WORKSHEET_KEY), oth = get(WS_SWAP.other), ownOld = legacy(own), othOld = legacy(oth);
    if (!ownOld && !othOld) return '';
    const mark = function (d, k) { const c = Object.assign({}, d); c[k] = ''; return JSON.stringify(c); };
    const othFree = oth === null || othOld, ownFree = own === null || ownOld;
    const out = 'Answers saved here by the older version belonged to the ' + WS_SWAP.otherName + ' lecture (now ' + WS_SWAP.otherId + ')';
    if (ownOld && othOld) {
      localStorage.setItem(WS_SWAP.other, mark(own, WS_SWAP.otherMark)); localStorage.setItem(WORKSHEET_KEY, mark(oth, WS_SWAP.ownMark));
      return out + ' and were moved there; this lecture\'s older answers were moved here.';
    }
    if (ownOld) {
      if (othFree) { localStorage.setItem(WS_SWAP.other, mark(own, WS_SWAP.otherMark)); localStorage.removeItem(WORKSHEET_KEY); return out + ' and were moved there.'; }
      localStorage.setItem(WS_SWAP.keep, JSON.stringify(own)); localStorage.removeItem(WORKSHEET_KEY);
      return out + ', which already has newer answers in this browser; they were kept aside and not loaded.';
    }
    if (ownFree) { localStorage.setItem(WORKSHEET_KEY, mark(oth, WS_SWAP.ownMark)); localStorage.removeItem(WS_SWAP.other); return 'This lecture\'s answers saved by the older version were moved here from the old key.'; }
    return '';
  } catch (e) { return ''; /* storage refused: the worksheet loads whatever is stored, as before */ }
}
/** The worksheet, after any move of v2.0.x records; a move is named first in the note under it. */
function worksheetAfterMove() {
  const moved = wsMigrate();
  worksheet();
  if (moved) $('wsnote').textContent = moved + ' ' + $('wsnote').textContent;
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  findParts(); opening(); slides(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheetAfterMove(); animation(); drawAll();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
