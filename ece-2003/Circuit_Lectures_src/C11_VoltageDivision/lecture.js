/* C11 VOLTAGE DIVISION v2.1.0 (C11_VoltageDivision/lecture.js)
   The page "Voltage Division: slide mockups" (87,473 bytes, SHA-256 00a48d07…746b70, version 1797956479-4f22, approved
   by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with a checked
   exit ticket, the divider explorer lab and four experiments with a worksheet. The page markup is
   C11_VoltageDivision/body.html; this script runs each player and its staged parts, moves the charge dots round the
   dividers, solves the lab and keeps the worksheet. Built on shell v07 (its players and charge dots) and core v2 (its
   number format num, complex arithmetic and DOM helpers), as C10 Wye–Delta Transformations.
   Model: ideal, linear, lumped elements and an ideal source; the divider's output is unloaded (nothing connected across
   it, so it draws no current). Slide 4 and the worked example: sinusoidal steady state at one ω, phasors with the cosine
   reference, peak values. The lab: a DC source of 0 to 24 V across three resistors of 1 to 20 Ω in series. Voltages in
   V, currents in A, resistances and impedances in Ω, angles in degrees.
   Sign conventions: passive sign convention, + where the current enters each resistor; KCL at node b: i1 − i2 = 0; KVL
   round the loop: −v_s + v1 + v2 = 0. Voltage division: v_k = R_k v_s / R_eq with R_eq = ΣR_k; V_k = Z_k V_s / Z_eq.
   Charge dots move in the direction of the current. Colours (decision D4): voltages blue, told apart by line style
   (V_s solid, V_R dashed, V_L and V_C dotted); the current red; impedances in the ink, Z_eq (a sum) and results orange. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const DEG = Math.PI / 180;                /* rad per degree */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
const ANGLE_DP = 2;                       /* angles are printed to two decimals */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Complex values as { re, im }; polar as { mag, deg }. */
const SHOWN = {
  pre: { R1: 1, R2: 3, V: 8, vBig: 6 },
  s1: { V: 12, R1: 4, R2: 2, i: 2, v1: 8, v2: 4 },
  s2: { V: 24, R: [2, 4, 6], Req: 12, i: 2, v: [4, 8, 12], ratio: 2 },
  s3: { V: 5, half: { R: 10, out: 2.5 }, out: 3.3, ratio: 0.66, R1: 1.7, R2: 3.3, mA: 1, alpha: 0.3, pot: 1.5 },
  s4: { VS: 10, zr: { re: 4, im: 0 }, zl: { re: 0, im: 3 }, zeq: { mag: 5, deg: 36.87 }, vr: { mag: 8, deg: -36.87, re: 6.4, im: -4.8 },
    vl: { mag: 6, deg: 53.13, re: 3.6, im: 4.8 }, mags: 14, i: { mag: 2, deg: -36.87 }, lag: 36.87,
    rlc: { R: 3, XL: 8, XC: -4, zeq: { re: 3, im: 4, mag: 5, deg: 53.13 }, vl: 16 } },
  worked: { VS: 20, zr: { re: 6, im: 0 }, zc: { re: 0, im: -8 }, zeq: { mag: 10, deg: -53.13 }, vr: { mag: 12, deg: 53.13, re: 7.2, im: 9.6 },
    vc: { mag: 16, deg: -36.87, re: 12.8, im: -9.6 }, mags: 28, i: { mag: 2, deg: 53.13 }, lead: 53.13 },
  exit: { q1: { V: 12, R: [1, 3], k: 1, ans: 9 }, q2: { V: 30, R: [5, 10, 15], k: 1, ans: 10 }, q3: { V: 5, out: 2, R2: 2, ans: 3 },
    q4: { V: 10, R: 6, XL: 8, ans: 8 } },
  exp: { e1: { V: 12, R: [10, 10, 10], v: 4 }, e2: { V: 12, R: [10, 20, 10], Req: 40, v: [3, 6, 3] },
    e3: { V: 18, Vhalf: 9, R: [3, 6, 9], v: [3, 6, 9], ratio: 2, half: [1.5, 3, 4.5] }, e4: { V: 12, R1: 5, R3: 5, v2: 6, R2: 10 } }
};
/* Charge dots (the page's paths): one path round each divider, from the source's + terminal through the resistors and
   back to its − terminal. The dots are the shell's coloured dots (r 4.6 px, a page-coloured ring), in the current's colour,
   spaced 90 px divided by the value I given here and never closer than 11 px (DOT_STYLE.colour). Slides 1 and 2: I = their
   current, 2 A (45 px), from SHOWN. Slide 4: I = 1 (90 px), the reference direction of the phasor current, no value. Paths in px of
   each figure's 680-wide viewBox; from = the stage (from 1) at which the dots appear (the page's). */
const DOT_CLS = 'f-cur';                  /* the current's colour (red) */
const CHAINS = [
  { svg: 'vd1', from: 2, I: SHOWN.s1.i, path: [[110, 121], [110, 40], [330, 40], [330, 250], [110, 250], [110, 169]] },
  { svg: 'vd2', from: 2, I: SHOWN.s2.i, path: [[70, 126], [70, 60], [620, 60], [620, 240], [70, 240], [70, 174]] },
  { svg: 'vd4', from: 1, I: 1, path: [[50, 86], [50, 50], [300, 50], [300, 170], [50, 170], [50, 134]] }
];
const LAB_PATH = [[70, 154], [70, 70], [620, 70], [620, 270], [70, 270], [70, 206]];   /* + terminal round to − terminal */
/* Lab: a source of 0 to 24 V across R1 to R3 of 1 to 20 Ω in series (the page's sliders); the bar under the circuit is the
   source voltage split into the three shares, drawn to scale. */
const LAB_DEF = { V: 24, R: [2, 4, 6] };  /* V, Ω: as the lab opens */
const BAR = { x0: 150, w: 410 };          /* px: left end of the bar and its length for the whole source voltage */
const BAR_LABEL_MIN = 60;                 /* px: a part this wide or narrower carries no value or fraction */
const ONE_DP_FROM = 10;                   /* readouts show one decimal from this size up, two below (the page's fx) */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Poggendorff', 'Kirchhoff', 'Voltage division'],
  s1: ['Divider', 'KCL at b', 'Signs', 'KVL', 'Ohm’s law', 'Division', 'Numbers'],
  s2: ['R_eq', 'One i', 'v_k', 'Shares', 'Ratios', 'Sum'],
  s3: ['Ratio', 'Half', SHOWN.s3.out + ' V', 'Potentiometer', 'α v_s', 'Condition'],
  s4: ['Same derivation', 'Z_eq', 'V_R', 'V_L', 'Tip to tail', 'Magnitudes', 'More than V_s'],
  s5: ['Z_eq', 'V_R', 'V_C', 'KVL check', 'Magnitudes', 'Current']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). V_s = 13∠0° V across
   R = 5 Ω and Z_L = j12 Ω in series: Z_eq = 5 + j12 = 13∠67.38° Ω, V_L = j12 × 13 / Z_eq = 12∠22.62° V, |V_R| = 5 V
   (tests/independent_check.py, c11_voltagedivision). */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A source V_s = 13∠0° V drives a 5 Ω resistor and an inductor of impedance Z_L = j12 Ω in series. Find the magnitude and the angle of the inductor voltage V_L, and the magnitude of the resistor voltage V_R.'],
  fields: [{ k: 'm', name: '|V_L|', ans: 12, unit: 'V', tol: 0.05 }, { k: 'a', name: '∠V_L', ans: 22.62, unit: '°', tol: 0.1 },
    { k: 'r', name: '|V_R|', ans: 5, unit: 'V', tol: 0.05 }],
  wrong: [{ k: 'm', val: 9.18, msg: 'That divides by 5 + 12 = 17 Ω. Z_eq is a phasor sum: its magnitude is the square root of 5² + 12².' },
    { k: 'a', val: 67.38, msg: 'That is the angle of Z_eq. The share takes the angle of Z_L (90°) minus the angle of Z_eq.' },
    { k: 'a', val: 90, msg: 'That is the angle of Z_L alone. Divide by Z_eq: subtract its angle too.' },
    { k: 'r', val: 3.82, msg: 'That divides by 5 + 12 = 17 Ω. Use |Z_eq|, the magnitude of the phasor sum.' }],
  hints: ['Z_eq is the phasor sum of the two impedances, and its magnitude is not the sum of their magnitudes.',
    'In polar form, dividing phasors divides the magnitudes and subtracts the angles; V_s is at 0°.'],
  done: 'All three right: Z_eq = 5 + j12 = 13∠67.38° Ω, so V_L = (12∠90°)(13)/(13∠67.38°) = 12∠22.62° V and V_R = 5∠−67.38° V. The magnitudes, 12 + 5 = 17 V, are more than the 13 V source.'
}];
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
  /** Source slider: new voltage, redraw. */
  $('Vs').addEventListener('input', function (e) { LAB.V = +e.target.value; labDraw(); });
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
  /** Stop the page: what disagrees. */
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  /** A shown { re, im } as a complex number. */
  const z = function (o) { return cx(o.re, o.im); };
  /** Fail unless phasor p has the shown magnitude and angle n { mag, deg }. */
  const pol = function (p, n, what) { if (!at(cAbs(p), n.mag, EXACT) || !at(Math.atan2(p.im, p.re) / DEG, n.deg, ANGLE_DP)) fail(what); };
  /** Fail unless phasor p has the shown parts n { re, im }. */
  const rect = function (p, n, what) { if (!at(p.re, n.re, EXACT) || !at(p.im, n.im, EXACT)) fail(what); };
  const P = SHOWN.pre;
  if (!at(share(P.R2, [P.R1, P.R2], P.V), P.vBig, EXACT) || P.R2 <= P.R1) fail('predict');
  const a = SHOWN.s1, r1 = [a.R1, a.R2];
  if (!at(a.V / sum(r1), a.i, EXACT) || !at(share(a.R1, r1, a.V), a.v1, EXACT) || !at(share(a.R2, r1, a.V), a.v2, EXACT) || !at(a.v1 + a.v2, a.V, EXACT)) fail('slide 1');
  const b = SHOWN.s2, v2 = b.R.map(function (r) { return share(r, b.R, b.V); });
  if (!at(sum(b.R), b.Req, EXACT) || !at(b.V / b.Req, b.i, EXACT) || v2.some(function (x, k) { return !at(x, b.v[k], EXACT); }) || !at(v2[1] / v2[0], b.ratio, EXACT) || !at(b.R[1] / b.R[0], b.ratio, EXACT) || !at(sum(v2), b.V, EXACT)) fail('slide 2');
  const c = SHOWN.s3;
  if (!at(share(c.half.R, [c.half.R, c.half.R], c.V), c.half.out, EXACT) || !at(c.out / c.V, c.ratio, EXACT) || !at(c.R2 / (c.R1 + c.R2), c.ratio, EXACT)
    || !at(share(c.R2, [c.R1, c.R2], c.V), c.out, EXACT) || !at(c.V / (c.R1 + c.R2), c.mA, EXACT) || !at(c.alpha * c.V, c.pot, EXACT)) fail('slide 3');
  const d = SHOWN.s4, vs = cx(d.VS, 0), zeq = cAdd(z(d.zr), z(d.zl)), vr = cDiv(cMul(z(d.zr), vs), zeq), vl = cDiv(cMul(z(d.zl), vs), zeq);
  pol(zeq, d.zeq, 'slide 4 Z_eq'); pol(vr, d.vr, 'slide 4 V_R'); rect(vr, d.vr, 'slide 4 V_R parts'); pol(vl, d.vl, 'slide 4 V_L'); rect(vl, d.vl, 'slide 4 V_L parts');
  rect(cAdd(vr, vl), { re: d.VS, im: 0 }, 'slide 4 KVL'); pol(cDiv(vs, zeq), d.i, 'slide 4 I');
  if (!at(d.vr.mag + d.vl.mag, d.mags, EXACT) || !at(-Math.atan2(cDiv(vs, zeq).im, cDiv(vs, zeq).re) / DEG, d.lag, ANGLE_DP)) fail('slide 4 magnitudes and lag');
  const q = d.rlc, zr = cx(q.R, q.XL + q.XC);
  rect(zr, q.zeq, 'slide 4 RLC Z_eq'); pol(zr, q.zeq, 'slide 4 RLC Z_eq polar');
  if (!at(cAbs(cDiv(cMul(cx(0, q.XL), vs), zr)), q.vl, EXACT) || q.vl <= d.VS) fail('slide 4 RLC |V_L|');
  const W = SHOWN.worked, ws = cx(W.VS, 0), wz = cAdd(z(W.zr), z(W.zc)), wr = cDiv(cMul(z(W.zr), ws), wz), wc = cDiv(cMul(z(W.zc), ws), wz), wi = cDiv(ws, wz);
  pol(wz, W.zeq, 'worked Z_eq'); pol(wr, W.vr, 'worked V_R'); rect(wr, W.vr, 'worked V_R parts'); pol(wc, W.vc, 'worked V_C'); rect(wc, W.vc, 'worked V_C parts');
  rect(cAdd(wr, wc), { re: W.VS, im: 0 }, 'worked KVL'); pol(wi, W.i, 'worked I');
  if (!at(W.vr.mag + W.vc.mag, W.mags, EXACT) || !at(Math.atan2(wi.im, wi.re) / DEG, W.lead, ANGLE_DP)) fail('worked magnitudes and lead');
  const E = SHOWN.exit;
  if (!at(share(E.q1.R[E.q1.k], E.q1.R, E.q1.V), E.q1.ans, EXACT) || !at(share(E.q2.R[E.q2.k], E.q2.R, E.q2.V), E.q2.ans, EXACT)
    || !at((E.q3.V - E.q3.out) / (E.q3.out / E.q3.R2), E.q3.ans, EXACT) || !at(cAbs(cDiv(cMul(cx(0, E.q4.XL), cx(E.q4.V, 0)), cx(E.q4.R, E.q4.XL))), E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp, L = function (V, R) { return labSolve({ V: V, R: R }); };
  const e1 = L(X.e1.V, X.e1.R), e2 = L(X.e2.V, X.e2.R), e3 = L(X.e3.V, X.e3.R), e3b = L(X.e3.Vhalf, X.e3.R), e4 = L(X.e4.V, [X.e4.R1, X.e4.R2, X.e4.R3]);
  if (e1.v.some(function (x) { return !at(x, X.e1.v, EXACT); })) fail('experiment 1');
  if (!at(e2.Rq, X.e2.Req, EXACT) || e2.v.some(function (x, k) { return !at(x, X.e2.v[k], EXACT); })) fail('experiment 2');
  if (e3.v.some(function (x, k) { return !at(x, X.e3.v[k], EXACT); }) || e3b.v.some(function (x, k) { return !at(x, X.e3.half[k], EXACT); })
    || !at(e3.v[1] / e3.v[0], X.e3.ratio, EXACT) || !at(e3b.v[1] / e3b.v[0], X.e3.ratio, EXACT)) fail('experiment 3');
  if (!at(e4.v[1], X.e4.v2, EXACT)) fail('experiment 4');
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
