/* C12 CURRENT DIVISION v2.1.0 (C12_CurrentDivision/lecture.js)
   The page "Current Division: slide mockups" (94,033 bytes, SHA-256 38b66822…9d7a72, version 1797960014-7f61, approved
   by Doug, "exactly as it is", 22 Dec 2026): the opening, three teaching slides, a worked example, the two-element special
   case, the summary with a checked exit ticket, the current divider explorer lab and four experiments with a worksheet.
   The page markup is C12_CurrentDivision/body.html; this script runs each player and its staged parts, moves the charge
   dots through the parallel branches, solves the lab and keeps the worksheet. Built on shell v07 (its players and charge
   dots) and core v2 (its number format num, complex arithmetic and DOM helpers), as C11 Voltage Division.
   Model: ideal, linear, lumped elements, an ideal current source and an ideal meter movement with fixed resistance.
   Slide 2, the worked example and slide 5's last stage: sinusoidal steady state at one ω, phasors with the cosine
   reference, peak values. The lab: a DC current source of 0 to 24 A feeding three resistors of 1 to 20 Ω in parallel.
   Currents in A (mA on slide 3), voltages in V (mV on slide 3), resistances and impedances in Ω, conductances and
   admittances in ℧ (mhos), angles in degrees.
   Sign conventions: passive sign convention, each branch current entering the + terminal of its element at node a; KCL at
   node a: i_s = i1 + i2 + i3; KVL round the loop through two branches: v1 − v2 = 0. Y = 1/Z = I/V: Y_R = 1/R = G,
   Y_L = −j/(ωL) = jB_L with the signed susceptance B_L = −1/(ωL), Y_C = jωC (B_C = ωC). Current division: i_k = (Y_k/Y_eq) i_s with Y_eq = ΣY_k; for two resistors
   i1 = R2 i_s/(R1 + R2). Charge dots move in the direction of the current. Colours (decision D4): currents red, told
   apart by line style on slide 2 and in the worked example (I_s solid, I_R dashed, I_L and I_C dotted); voltage blue;
   admittances in the ink, Y_eq (a sum) and results orange. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const DEG = Math.PI / 180;                /* rad per degree */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const ANGLE_DP = 2;                       /* angles are printed to two decimals */
const SIG_FIGS = 3;                       /* magnitudes are printed to three significant figures */
const MILLI = 1000;                       /* mA per A, mV per V */
const RSH_DP = 4;                         /* decimals of the slide 3 shunt (0.0501 Ω) */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints (magnitudes at three significant figures). Complex values as { re, im }; polar as
   { mag, deg }. */
const SHOWN = {
  pre: { I: 12, R: [2, 3, 6], Y: 0.5, Yeq: 1, i: 6 },
  s1: { I: 12, R: [2, 3, 6], Y: [0.5, 0.333, 0.167], Yeq: 1, v: 12, i: [6, 4, 2], ratio: 1.5 },
  s2: { IS: 10, yr: { re: 0.25, im: 0 }, yl: { re: 0, im: -0.25 }, yeq: { mag: 0.354, deg: -45 }, v: { mag: 28.3, deg: 45 },
    ir: { mag: 7.07, deg: 45, re: 5, im: 5 }, il: { mag: 7.07, deg: -45, re: 5, im: -5 }, mags: 14.1, lag: 90,
    rlc: { IS: 1, y: [{ re: 0.1, im: 0 }, { re: 0, im: -0.5 }, { re: 0, im: 0.4 }], yeq: { re: 0.1, im: -0.1, mag: 0.141, deg: -45 }, v: 7.07, il: 3.54 } },
  s3: { Rm: 50, im: 1e-3, i: 1, Gm: 0.02, k: 999, Gsh: 19.98, Rsh: 0.0501, vmV: 50, ishmA: 999, pct: 99.9, frac: 1000 },
  worked: { IS: 10, yr: { re: 0.25, im: 0 }, zc: { re: 0, im: -3 }, yc: { re: 0, im: 0.333 }, yeq: { mag: 0.417, deg: 53.13 },
    ir: { mag: 6, deg: -53.13, re: 3.6, im: -4.8 }, ic: { mag: 8, deg: 36.87, re: 6.4, im: 4.8 }, mags: 14, v: { mag: 24, deg: -53.13 }, leadC: 90, leadS: 53.13 },
  s5: { I: 9, R1: 6, R2: 3, v: 18, i1: 3, i2: 6, z: { IS: 10, z1: { re: 4, im: 0 }, z2: { re: 0, im: -3 }, i1: { mag: 6, deg: -53.13 } } },
  exit: { q1: { I: 12, R: [4, 12], ans: 9 }, q2: { I: 20, Y: [2, 3, 5], k: 1, ans: 6 }, q3: { Gm: 0.01, i: 0.101, im: 0.001, ans: 1 },
    q4: { IS: 10, Z: [3, 4], ans: 8 } },
  exp: { e1: { I: 12, R: [10, 10, 10], i: 4 }, e2: { I: 12, R: [10, 5, 10], Y: [0.1, 0.2, 0.1], Yeq: 0.4, i: [3, 6, 3] },
    e3: { I: 12, Ihalf: 6, R: [2, 4, 4], i: [6, 3, 3], ratio: 2, half: [3, 1.5, 1.5] }, e4: { I: 12, R1: 6, R3: 6, i2: 6, R2: 3 } }
};
/* Charge dots (the page's paths): one path per branch, from the source's arrow end (or node a) along the top wire, down
   the branch and back along the bottom wire to the source; the dots of branches that share a wire add there, as KCL says.
   The dots are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour, spaced 90 px divided
   by the value I given here and no closer than 11 px (DOT_STYLE.colour). Slide 1, slide 5 and the lab: I = the branch
   current (A, from SHOWN on the slides) / DOT_A, so 270 px divided by the current. Slide 2 names no DC values: I = 1 in each branch (90 px), the
   reference direction of each phasor current. Paths in px of each figure's 680-wide viewBox; from = the stage (from 1) at
   which the dots appear (the page's). */
const DOT_CLS = 'f-cur';                  /* the current's colour (red) */
const DOT_A = 3;                          /* A per dot unit on slides 1 and 5 and in the lab (270 px / i) */
const CHAINS = [
  { svg: 'cd1', from: 3, I: SHOWN.s1.i.map(function (i) { return i / DOT_A; }), paths: [260, 400, 540].map(function (x) { return branchPath(110, 101, 50, x, 200, 149); }) },
  { svg: 'cd2', from: 1, I: [1, 1], paths: [170, 270].map(function (x) { return branchPath(50, 86, 40, x, 180, 134); }) },
  { svg: 'cd5', from: 3, I: [SHOWN.s5.i1 / DOT_A, SHOWN.s5.i2 / DOT_A], paths: [320, 480].map(function (x) { return branchPath(100, 126, 50, x, 250, 174); }) }
];
const LAB_X = [250, 390, 530];            /* px: the lab's three branches */
/* Lab: a current source of 0 to 24 A feeding R1 to R3 of 1 to 20 Ω in parallel (the page's sliders); the bar under the
   circuit is the source current split into the three branch currents, drawn to scale. */
const LAB_DEF = { I: 12, R: [2, 3, 6] };  /* A, Ω: as the lab opens */
const BAR = { x0: 160, w: 440 };          /* px: left end of the bar and its length for the whole source current */
const BAR_LABEL_MIN = 60;                 /* px: a part this wide or narrower carries no value or percentage */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
const Y_DP = 3;                           /* decimals of an admittance in the live line (the page's f3) */
const PCT = 100;                          /* per cent per unit share */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Kirchhoff', 'Kelvin', 'Current division'],
  s1: ['Divider', 'KVL', 'KCL at a', 'Ohm’s law', 'Division', 'Shares', 'Sums'],
  s2: ['Same derivation', 'Y_eq', 'I_R', 'I_L', 'Tip to tail', 'More than I_s'],
  s3: ['Meter', 'Shunt', 'Divide', 'Solve', 'Check', 'Why'],
  s4: ['Y_eq', 'I_R', 'I_C', 'KCL check', 'Magnitudes', 'Phase'],
  s5: ['Two elements', 'KVL', 'KCL at a', 'Ohm’s law', 'Division', 'Slide 1 form', 'Numbers', 'Impedances']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). I_s = 6∠0° A into
   Y_R = 0.4 ℧ and Y_C = j0.3 ℧ in parallel: Y_eq = 0.5∠36.87° ℧, I_R = 0.4 × 6 / Y_eq = 4.8∠−36.87° A,
   I_C = j0.3 × 6 / Y_eq = 3.6∠53.13° A (tests/independent_check.py, c12_currentdivision). */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A current source I_s = 6∠0° A feeds a resistor of admittance Y_R = 0.4 ℧ in parallel with a capacitor of admittance Y_C = j0.3 ℧. Find the magnitude of the resistor current I_R, and the magnitude and angle of the capacitor current I_C.'],
  fields: [{ k: 'r', name: '|I_R|', ans: 4.8, unit: 'A', tol: 0.05 }, { k: 'c', name: '|I_C|', ans: 3.6, unit: 'A', tol: 0.05 },
    { k: 'a', name: '∠I_C', ans: 53.13, unit: '°', tol: 0.1 }],
  wrong: [{ k: 'r', val: 3.43, msg: 'That divides by 0.4 + 0.3 = 0.7 ℧. Y_eq is a phasor sum: its magnitude is the square root of 0.4² + 0.3².' },
    { k: 'c', val: 2.57, msg: 'That divides by 0.4 + 0.3 = 0.7 ℧. Use |Y_eq|, the magnitude of the phasor sum.' },
    { k: 'a', val: 90, msg: 'That is the angle of Y_C alone. Divide by Y_eq: subtract its angle too.' },
    { k: 'a', val: 36.87, msg: 'That is the angle of Y_eq. The branch takes the angle of Y_C (90°) minus the angle of Y_eq.' }],
  hints: ['Y_eq is the phasor sum of the two admittances, and its magnitude is not the sum of their magnitudes.',
    'Each branch takes Y_k/Y_eq of the source: in polar form divide the magnitudes and subtract the angles; I_s is at zero degrees.'],
  done: 'All three right: Y_eq = 0.4 + j0.3 = 0.5∠36.87° ℧, so I_R = 4.8∠−36.87° A and I_C = 3.6∠53.13° A. Check: (3.84 − j2.88) + (2.16 + j2.88) = 6 A, while the magnitudes add to 8.4 A.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout: one decimal from ONE_DP_FROM up, two below (the page's fx), true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? 1 : 2); }
/** An admittance in the live line: Y_DP decimals (the page's f3). */
function f3(x) { return num(x, Y_DP); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
/** Current division: the current (A) of the branch of admittance Yk (℧) among admittances Y (℧) fed by i (A). */
function divide(Yk, Y, i) { return Yk * i / sum(Y); }
/** The dot path of one parallel branch at x: from (x0, y0) up to the top wire yt, across, down to yb and back to (x0, y1). */
function branchPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
/** The lab's dot path through branch x: from the source's arrow end (90, 106) up, across, down, back to (90, 154). */
function labPath(x) { return branchPath(90, 106, 60, x, 210, 154); }
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show answer: reveal the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The shell's Flow moves the dots each frame while motion is on (not under reduced motion, not after Freeze dots). */
/** The dots of one figure: a Flow per branch in the figure's flow layer, shown from the figure's first stage. */
function chain(c) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts, k) { return Flow(layer, pts, c.I[k], DOT_STYLE.colour, DOT_CLS); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
/** The players of slides 1 to 5 and the worked example, each figure's dots following its slide's stage. */
function slides() {
  const show = CHAINS.map(chain);
  staged('s1', 1, show[0]);
  staged('s2', 2, show[1]);
  staged('s3', 3);
  staged('s4', 4);
  staged('s5', 5, show[2]);
}
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* A current source I (A) feeding R1 to R3 (Ω) in parallel: Y_k = 1/R_k (℧), Y_eq = ΣY_k, v = I/Y_eq (V),
   i_k = (Y_k/Y_eq) I (A). The bar under the circuit is the source current, BAR.w px long, split into the three branch
   currents, each Y_k/Y_eq of it (all in the current's colour, parted by gaps); a part BAR_LABEL_MIN px wide or narrower
   carries no value or percentage, and the live line gives every current. At 0 A the parts keep their fractions and every
   current reads 0. The dots in each branch follow its current. */
const LAB = { I: LAB_DEF.I, R: LAB_DEF.R.slice() };
let labFlows = [];
/** Solve the lab: the admittances (℧), Y_eq (℧), v (V), the three currents (A) and their sum (A). */
function labSolve(o) {
  const Y = o.R.map(function (r) { return 1 / r; }), Yq = sum(Y);
  const i = Y.map(function (y) { return divide(y, Y, o.I); });
  return { Y: Y, Yq: Yq, v: o.I / Yq, i: i, sum: sum(i) };
}
/** The live line (the page's): "Y_eq = Y1 + Y2 + Y3 = … ℧,  v = … V,  i_1 = (Y1/Y_eq) × I = … A, …,  sum … A". */
function labLine(o, s) {
  const out = ['Y', H('sub', {}, ['eq']), ' = ' + s.Y.map(f3).join(' + ') + ' = ' + f3(s.Yq) + ' ℧,  v = ' + o.I + ' / ' + f3(s.Yq) + ' = ' + fx(s.v) + ' V'];
  s.i.forEach(function (ik, k) { out.push(',  i', H('sub', {}, [String(k + 1)]), ' = (' + f3(s.Y[k]) + '/' + f3(s.Yq) + ') × ' + o.I + ' = ' + fx(ik) + ' A'); });
  out.push(',  sum ' + fx(s.sum) + ' A');
  return out;
}
/** Draw the lab: slider readouts, the bar with its values and percentages, the voltage, the live line and the dots. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vIs', o.I + ' A'); $('Is').setAttribute('aria-valuetext', o.I + ' amperes'); putText('lis', o.I + ' A');
  o.R.forEach(function (r, k) { putText('vR' + (k + 1), r + ' Ω'); $('R' + (k + 1)).setAttribute('aria-valuetext', r + ' ohms'); });
  let x = BAR.x0;
  s.i.forEach(function (ik, k) {
    const w = BAR.w * s.Y[k] / s.Yq, wide = w > BAR_LABEL_MIN, mid = (x + w / 2).toFixed(1);
    $('lb' + k).setAttribute('x', x.toFixed(1)); $('lb' + k).setAttribute('width', w.toFixed(1));
    $('lt' + k).setAttribute('x', mid); putText('lt' + k, wide ? fx(ik) + ' A' : '');
    $('lf' + k).setAttribute('x', mid); putText('lf' + k, wide ? Math.round(PCT * s.Y[k] / s.Yq) + '%' : '');
    x += w;
  });
  putText('lv', 'v = ' + fx(s.v) + ' V');
  setKids($('liveeq'), labLine(o, s));
  $('cdlab').setAttribute('aria-label', 'A three-branch current divider. ' + $('liveeq').textContent + '.');
  labFlows.forEach(function (f, k) { f.set(s.i[k] / DOT_A); });
}
/** Build the lab: the dots and the four sliders. */
function lab() {
  const layer = $('cdlab').querySelector('.flowlayer');
  labFlows = LAB_X.map(function (x) { return Flow(layer, labPath(x), 0, DOT_STYLE.colour, DOT_CLS); });
  $('Is').value = LAB.I;
  /** Source slider: new current, redraw. */
  $('Is').addEventListener('input', function (e) { LAB.I = +e.target.value; labDraw(); });
  [0, 1, 2].forEach(function (k) {
    const sl = $('R' + (k + 1));
    sl.value = LAB.R[k];
    /** Resistor slider k: new resistance, redraw. */
    sl.addEventListener('input', function (e) { LAB.R[k] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  /** Whether x shown to dp decimals is y (EXACT: equal up to binary rounding). */
  const at = function (x, y, dp) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, -dp) + FLOAT_SLACK; };
  /** Whether x shown to SIG_FIGS significant figures is y. */
  const sig3 = function (x, y) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, Math.floor(Math.log10(Math.abs(y))) - (SIG_FIGS - 1)) + FLOAT_SLACK; };
  /** Stop the page: what disagrees. */
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  /** A shown { re, im } as a complex number. */
  const z = function (o) { return cx(o.re, o.im); };
  /** The angle of phasor p in degrees. */
  const ang = function (p) { return Math.atan2(p.im, p.re) / DEG; };
  /** Fail unless phasor p has the shown magnitude and angle n { mag, deg }. */
  const pol = function (p, n, what) { if (!sig3(cAbs(p), n.mag) || !at(ang(p), n.deg, ANGLE_DP)) fail(what); };
  /** Fail unless phasor p has the shown parts n { re, im }. */
  const rect = function (p, n, what) { if (!at(p.re, n.re, EXACT) || !at(p.im, n.im, EXACT)) fail(what); };
  /** Conductances (℧) of resistances R (Ω). */
  const G = function (R) { return R.map(function (r) { return 1 / r; }); };
  const P = SHOWN.pre;
  if (!at(divide(1 / P.R[0], G(P.R), P.I), P.i, EXACT) || !at(1 / P.R[0], P.Y, EXACT) || !at(sum(G(P.R)), P.Yeq, EXACT)) fail('predict');
  const a = SHOWN.s1, y1 = G(a.R);
  if (y1.some(function (y, k) { return !at(y, a.Y[k], Y_DP); }) || !at(sum(y1), a.Yeq, EXACT) || !at(a.I / sum(y1), a.v, EXACT)
    || y1.some(function (y, k) { return !at(divide(y, y1, a.I), a.i[k], EXACT) || !at(y * a.v, a.i[k], EXACT); }) || !at(sum(a.i), a.I, EXACT) || !at(y1[0] / y1[1], a.ratio, EXACT)) fail('slide 1');
  const b = SHOWN.s2, is2 = cx(b.IS, 0), yq2 = cAdd(z(b.yr), z(b.yl)), v2 = cDiv(is2, yq2), ir2 = cMul(z(b.yr), v2), il2 = cMul(z(b.yl), v2);
  if (!at(z(b.yr).re, 1 / 4, EXACT) || !at(z(b.yl).im, -1 / 4, EXACT)) fail('slide 2 admittances of 4 Ω and j4 Ω');
  pol(yq2, b.yeq, 'slide 2 Y_eq'); pol(v2, b.v, 'slide 2 V'); pol(ir2, b.ir, 'slide 2 I_R'); rect(ir2, b.ir, 'slide 2 I_R parts');
  pol(il2, b.il, 'slide 2 I_L'); rect(il2, b.il, 'slide 2 I_L parts'); rect(cAdd(ir2, il2), { re: b.IS, im: 0 }, 'slide 2 KCL');
  pol(cDiv(cMul(z(b.yr), is2), yq2), b.ir, 'slide 2 I_R by division');
  if (!sig3(cAbs(ir2) + cAbs(il2), b.mags) || !at(ang(v2) - ang(il2), b.lag, EXACT)) fail('slide 2 magnitudes and lag');
  const q = b.rlc, yq = q.y.reduce(function (s, y) { return cAdd(s, z(y)); }, cx(0, 0)), vq = cDiv(cx(q.IS, 0), yq);
  rect(yq, q.yeq, 'slide 2 RLC Y_eq'); pol(yq, q.yeq, 'slide 2 RLC Y_eq polar');
  if (!sig3(cAbs(vq), q.v) || !sig3(cAbs(cMul(z(q.y[1]), vq)), q.il) || q.il <= q.IS) fail('slide 2 RLC |I_L|');
  const c = SHOWN.s3, gsh = c.Gm * (c.i - c.im) / c.im;
  if (!at(1 / c.Rm, c.Gm, EXACT) || !at((c.i - c.im) / c.im, c.k, EXACT) || !at(gsh, c.Gsh, EXACT) || !at(1 / gsh, c.Rsh, RSH_DP) || !at(c.Rm * c.im * MILLI, c.vmV, EXACT)
    || !at(c.Rm * c.im / (1 / gsh) * MILLI, c.ishmA, EXACT) || !at(c.im * MILLI + c.ishmA, c.i * MILLI, EXACT) || !at(divide(c.Gm, [c.Gm, gsh], c.i), c.im, EXACT)
    || !at(PCT * (1 - c.im / c.i), c.pct, EXACT) || !at(c.i / c.im, c.frac, EXACT)) fail('slide 3');
  const W = SHOWN.worked, iw = cx(W.IS, 0), yc = cDiv(cx(1, 0), z(W.zc)), yqw = cAdd(z(W.yr), yc);
  rect(yc, { re: 0, im: 1 / 3 }, 'worked Y_C'); if (!at(yc.im, W.yc.im, Y_DP)) fail('worked Y_C shown');
  pol(yqw, W.yeq, 'worked Y_eq');
  const irw = cDiv(cMul(z(W.yr), iw), yqw), icw = cDiv(cMul(yc, iw), yqw), vw = cDiv(iw, yqw);
  pol(irw, W.ir, 'worked I_R'); rect(irw, W.ir, 'worked I_R parts'); pol(icw, W.ic, 'worked I_C'); rect(icw, W.ic, 'worked I_C parts');
  rect(cAdd(irw, icw), { re: W.IS, im: 0 }, 'worked KCL'); pol(vw, W.v, 'worked V');
  if (!at(cAbs(irw) + cAbs(icw), W.mags, EXACT) || !at(ang(icw) - ang(vw), W.leadC, EXACT) || !at(-ang(vw), W.leadS, ANGLE_DP)) fail('worked magnitudes and phase');
  const T = SHOWN.s5, Z = T.z;
  if (!at(T.I * T.R1 * T.R2 / (T.R1 + T.R2), T.v, EXACT) || !at(T.R2 * T.I / (T.R1 + T.R2), T.i1, EXACT) || !at(T.R1 * T.I / (T.R1 + T.R2), T.i2, EXACT)
    || !at(divide(1 / T.R1, G([T.R1, T.R2]), T.I), T.i1, EXACT) || !at(T.i1 + T.i2, T.I, EXACT)) fail('slide 5');
  const zi = cDiv(cMul(z(Z.z2), cx(Z.IS, 0)), cAdd(z(Z.z1), z(Z.z2)));
  pol(zi, Z.i1, 'slide 5 two impedances'); pol(zi, W.ir, 'slide 5 against the worked example');
  const E = SHOWN.exit;
  if (!at(divide(1 / E.q1.R[0], G(E.q1.R), E.q1.I), E.q1.ans, EXACT) || !at(divide(E.q2.Y[E.q2.k], E.q2.Y, E.q2.I), E.q2.ans, EXACT)
    || !at(1 / (E.q3.Gm * (E.q3.i - E.q3.im) / E.q3.im), E.q3.ans, EXACT) || !at(cAbs(cDiv(cMul(cx(0, E.q4.Z[1]), cx(E.q4.IS, 0)), cx(E.q4.Z[0], E.q4.Z[1]))), E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp, L = function (I, R) { return labSolve({ I: I, R: R }); };
  const e1 = L(X.e1.I, X.e1.R), e2 = L(X.e2.I, X.e2.R), e3 = L(X.e3.I, X.e3.R), e3b = L(X.e3.Ihalf, X.e3.R), e4 = L(X.e4.I, [X.e4.R1, X.e4.R2, X.e4.R3]);
  if (e1.i.some(function (x) { return !at(x, X.e1.i, EXACT); })) fail('experiment 1');
  if (!at(e2.Yq, X.e2.Yeq, EXACT) || e2.Y.some(function (x, k) { return !at(x, X.e2.Y[k], EXACT); }) || e2.i.some(function (x, k) { return !at(x, X.e2.i[k], EXACT); })) fail('experiment 2');
  if (e3.i.some(function (x, k) { return !at(x, X.e3.i[k], EXACT); }) || e3b.i.some(function (x, k) { return !at(x, X.e3.half[k], EXACT); })
    || !at(e3.i[0] / e3.i[1], X.e3.ratio, EXACT) || !at(e3b.i[0] / e3b.i[1], X.e3.ratio, EXACT)) fail('experiment 3');
  if (!at(e4.i[1], X.e4.i2, EXACT)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  /** Model and assumptions: open or close the panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
