/* C10 WYE–DELTA TRANSFORMATIONS v2.1.0 (C10_WyeDelta/lecture.js)
   The page "Wye–Delta Transformations: slide mockups" (99,514 bytes, SHA-256 bfd1f431…e58def, version 1797952556-13a0,
   approved by Doug for demo release, 22 Dec 2026): the opening, four teaching slides, a worked example, the summary with
   a checked exit ticket, the delta-to-wye converter lab and four experiments with a worksheet. The page markup is
   C10_WyeDelta/body.html; this script runs each player and its staged parts, solves the lab and keeps the worksheet.
   Built on shell v07 (its players and its Freeze motion button, which here stops the fades and slide-ins: the page has
   no charge dots, so the shell runs no frame loop) and core v2 (its number format num, complex arithmetic and DOM
   helpers), as C9 Circuit Elements in Parallel.
   Model: ideal, linear, lumped elements. Three-terminal networks that meet the rest of the circuit only at a, b and c;
   two are equivalent when every pair of terminals sees the same resistance with the third terminal open; the equivalence
   holds at the terminals only (the Y's centre node n has no counterpart in the Δ). Slide 4:
   sinusoidal steady state at one ω, impedances as complex numbers. Resistances and impedances in Ω.
   Naming: a Δ side is named by the two terminals it joins (R_ab between a and b), a Y arm by the terminal it reaches
   (R_a from the centre node n to a). The course book uses the opposite letters (Δ sides R_a, R_b, R_c; Y arms R_1, R_2,
   R_3); the page keeps its own and says so in the summary (Director, PPR-W34-J2). Δ to Y: R_a = R_ab R_ca / Σ, R_b = R_ab R_bc / Σ, R_c = R_bc R_ca / Σ with
   Σ = R_ab + R_bc + R_ca. Y to Δ: with P = R_a R_b + R_b R_c + R_c R_a, R_ab = P / R_c, R_bc = P / R_a, R_ca = P / R_b. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/* Lab: the three Δ sides, each 1 to 100 Ω in 1 Ω steps (the page's sliders), and their equivalent Y. */
const LAB_DEF = { ab: 30, bc: 60, ca: 90 };   /* Ω: as the lab opens */
const ONE_DP_FROM = 10;                   /* Ω: readouts show one decimal from this size up, two below (the page's fx) */
const PAIR_GAP = '     ';                 /* the page's spacing between the three pair checks */
const HALF_DIGIT = 0.5;                   /* a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* binary-rounding allowance when a printed value is compared with the model */
const EXACT = 9;                          /* decimals that stand for "exact" in checkModel's comparisons */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py, each at the
   decimals the page prints. Complex values as { re, im } in Ω. The exit ticket's answers are also checked against the
   page's data-ans, and each experiment's setting is the one its text names. */
const SHOWN = {
  pre: { side: 30, arm: 10, par: 20 },
  s2: { side: 30, arm: 10 },
  s3: { arm: 10, side: 30 },
  s4: { zab: { re: 0, im: 10 }, zbc: { re: 10, im: 0 }, zca: { re: 0, im: -10 }, sum: { re: 10, im: 0 },
    za: { re: 10, im: 0 }, zb: { re: 0, im: 10 }, zc: { re: 0, im: -10 }, balD: { re: 6, im: 9 }, balY: { re: 2, im: 3 } },
  worked: { ab: 12, bc: 24, ca: 36, sum: 72, a: 6, b: 4, c: 12, rest: 60, pairD: 10, pairY: 10, prods: [24, 48, 72], P: 144 },
  exit: { q1: { side: 30, ans: 10 }, q2: { arm: 4, ans: 12 }, q3: { d: { ab: 20, bc: 30, ca: 50 }, ans: 10 }, q4: { y: { a: 2, b: 2, c: 4 }, ans: 5 } },
  exp: { e1: { side: 30, arm: 10 }, e2: { d: { ab: 100, bc: 10, ca: 10 }, a: 8.33, b: 8.33, c: 0.83 }, e3: { d: { ab: 30, bc: 60, ca: 90 }, rest: 150, pair: 25, a: 15, b: 10 },
    e4: { arm: 5, side: 15 } }
};
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Kirchhoff', 'Kennelly', 'Rosen', 'Wye–delta'],
  s1: ['Wye', 'Tee', 'Delta', 'Pi', 'Terminals', 'Same networks'],
  s2: ['Equivalent', 'a to b', 'b to c', 'c to a', 'Solve', 'Y arms', 'The rule'],
  s3: ['Start', 'Products', 'Divide', 'Δ sides', 'The rule', 'Balanced'],
  s4: ['Same argument', 'Δ to Y', 'Y to Δ', 'Example', 'Its Y', 'Balanced'],
  s5: ['The Δ', 'R_a', 'R_b', 'R_c', 'Check a pair', 'Back to Δ']
};
/* Your-turn problem for the shell's yourTurns() (decision D1: Check and Hint, no Show solution). A Δ of R_ab = 10 Ω,
   R_bc = 20 Ω, R_ca = 30 Ω (Σ = 60 Ω) is a Y of R_a = 10 × 30/60 = 5 Ω, R_b = 10 × 20/60 = 3.33 Ω and
   R_c = 20 × 30/60 = 10 Ω (tests/independent_check.py, c10_wyedelta). */
const YOUR_TURN = [{
  id: 'yt',
  problem: ['A Δ has R_ab = 10 Ω (between a and b), R_bc = 20 Ω and R_ca = 30 Ω. Find the arms of the equivalent Y, with this lecture\'s labels: R_a from the centre node to a, R_b to b and R_c to c.'],
  tol: 0.02,
  fields: [{ k: 'a', name: 'R_a', ans: 5, unit: 'Ω' }, { k: 'b', name: 'R_b', ans: 3.33, unit: 'Ω' }, { k: 'c', name: 'R_c', ans: 10, unit: 'Ω' }],
  wrong: [{ k: 'a', val: 3.33, msg: 'That uses R_ab and R_bc. The arm at a takes the two Δ sides that touch a: R_ab and R_ca.' },
    { k: 'a', val: 300, msg: 'That is R_ab R_ca without the division: divide by the sum of all three sides, 60 Ω.' },
    { k: 'c', val: 5, msg: 'That uses R_ab and R_ca. The arm at c takes the two sides that touch c: R_bc and R_ca.' },
    { k: 'c', val: 600, msg: 'That is R_bc R_ca without the division: divide by the sum of all three sides, 60 Ω.' }],
  hints: ['Each Y arm is a product of two Δ sides, divided by the sum of all three sides.',
    'The arm at a terminal uses the two sides that meet at that terminal; the side that does not touch it is left out.'],
  done: 'All three right: R_a = 300/60 = 5 Ω, R_b = 200/60 = 3.33 Ω, R_c = 600/60 = 10 Ω. Check a to b, c open: 10 ∥ 50 = 8.33 Ω = 5 + 3.33 Ω.'
}];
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
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show answer: reveal the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slides 1 to 5. */
function slides() {
  ['s1', 's2', 's3', 's4', 's5'].forEach(function (p, k) { staged(p, k + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* The three Δ sides (Ω) set by the sliders; the Y arms follow (Δ to Y), and the line under the figure checks each pair of
   terminals, the third open: the Δ's side in parallel with the other two in series against the sum of the two Y arms
   that reach those terminals. Every value is computed before it is rounded for display (fx). */
const LAB = { ab: LAB_DEF.ab, bc: LAB_DEF.bc, ca: LAB_DEF.ca };
/** The live line (the page's): "Σ = … Ω,  R_a = ab × ca / Σ = … Ω,  R_b = …,  R_c = …". */
function labLine(d, y) {
  /** One arm's part of the line: R_k = p × q / Σ = v Ω. */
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
    /** Δ side slider k: new side, redraw. */
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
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
  /** Whether complex p equals the shown { re, im } q exactly. */
  const same = function (p, q) { return at(p.re, q.re, EXACT) && at(p.im, q.im, EXACT); };
  const P = SHOWN.pre, bal = deltaToWye({ ab: P.side, bc: P.side, ca: P.side });
  if (!at(bal.a, P.arm, EXACT) || !at(par(P.side, 2 * P.side), P.par, EXACT) || !at(2 * P.arm, P.par, EXACT)) fail('predict');
  if (!at(bal.a, SHOWN.s2.arm, EXACT) || !at(SHOWN.s2.side / 3, SHOWN.s2.arm, EXACT)) fail('slide 2 balanced');
  const back = wyeToDelta({ a: SHOWN.s3.arm, b: SHOWN.s3.arm, c: SHOWN.s3.arm });
  if (!at(back.ab, SHOWN.s3.side, EXACT) || !at(back.bc, SHOWN.s3.side, EXACT) || !at(back.ca, SHOWN.s3.side, EXACT)) fail('slide 3 balanced');
  const c = SHOWN.s4, S = cAdd(cAdd(z(c.zab), z(c.zbc)), z(c.zca));
  if (!same(S, c.sum) || !same(cDiv(cMul(z(c.zab), z(c.zca)), S), c.za) || !same(cDiv(cMul(z(c.zab), z(c.zbc)), S), c.zb)
    || !same(cDiv(cMul(z(c.zbc), z(c.zca)), S), c.zc) || !same(cDiv(z(c.balD), cx(3, 0)), c.balY)) fail('slide 4');
  const W = SHOWN.worked, wy = deltaToWye(W), wd = wyeToDelta(wy), wp = pairs(W, wy);
  if (!at(wy.S, W.sum, EXACT) || !at(wy.a, W.a, EXACT) || !at(wy.b, W.b, EXACT) || !at(wy.c, W.c, EXACT)) fail('worked Δ to Y');
  if (!at(W.bc + W.ca, W.rest, EXACT) || !at(wp.d[0], W.pairD, EXACT) || !at(wp.y[0], W.pairY, EXACT)) fail('worked pair check');
  if (!at(W.a * W.b, W.prods[0], EXACT) || !at(W.b * W.c, W.prods[1], EXACT) || !at(W.c * W.a, W.prods[2], EXACT) || !at(wd.P, W.P, EXACT)
    || !at(wd.ab, W.ab, EXACT) || !at(wd.bc, W.bc, EXACT) || !at(wd.ca, W.ca, EXACT)) fail('worked back to Δ');
  const E = SHOWN.exit;
  if (!at(deltaToWye({ ab: E.q1.side, bc: E.q1.side, ca: E.q1.side }).a, E.q1.ans, EXACT) || !at(wyeToDelta({ a: E.q2.arm, b: E.q2.arm, c: E.q2.arm }).ab, E.q2.ans, EXACT)
    || !at(deltaToWye(E.q3.d).a, E.q3.ans, EXACT) || !at(wyeToDelta(E.q4.y).ab, E.q4.ans, EXACT)) fail('exit ticket');
  const ans = Array.prototype.map.call(document.querySelectorAll('.exit [data-ans]'), function (el) { return +el.dataset.ans; });
  if ([E.q1, E.q2, E.q3, E.q4].some(function (q, k) { return ans[k] !== q.ans; })) fail('exit ticket data-ans');
  const X = SHOWN.exp, e1 = deltaToWye({ ab: X.e1.side, bc: X.e1.side, ca: X.e1.side }), e2 = deltaToWye(X.e2.d), e3 = deltaToWye(X.e3.d);
  if (!at(e1.a, X.e1.arm, EXACT) || !at(e1.b, X.e1.arm, EXACT) || !at(e1.c, X.e1.arm, EXACT)) fail('experiment 1');
  if (!at(e2.a, X.e2.a, 2) || !at(e2.b, X.e2.b, 2) || !at(e2.c, X.e2.c, 2) || !(e2.c < e2.a)) fail('experiment 2');
  if (!at(X.e3.d.bc + X.e3.d.ca, X.e3.rest, EXACT) || !at(par(X.e3.d.ab, X.e3.rest), X.e3.pair, EXACT) || !at(e3.a, X.e3.a, EXACT) || !at(e3.b, X.e3.b, EXACT) || !at(e3.a + e3.b, X.e3.pair, EXACT)) fail('experiment 3');
  const e4 = deltaToWye({ ab: X.e4.side, bc: X.e4.side, ca: X.e4.side });
  if (!at(wyeToDelta({ a: X.e4.arm, b: X.e4.arm, c: X.e4.arm }).ab, X.e4.side, EXACT) || !at(e4.a, X.e4.arm, EXACT)) fail('experiment 4');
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
