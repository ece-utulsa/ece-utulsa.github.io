/* C26b SOLVING THE SECOND-ORDER DIFFERENTIAL EQUATION v1.0.0 (C26b_SecondOrderDE/lecture.js)
   The page "Solving the Second-Order Differential Equation": a predict question, an opening, seven staged slides (slide 4 is
   the approved mockup 2), the summary with an exit ticket, the Move the roots lab and four experiments with a worksheet.
   Runs on shell v05 (Player, exitTicket, yourTurn, tickers, initTheme, initMotion) and core v2 ($, H, S, append, setKids, num).
   TOC: CONSTANTS · NUMBERS AND HELPERS · STAGED SLIDES · MOVING PARTS · SLIDE 4: YOUR TURN · ANSWERS · LAB · WORKSHEET · START
   Units: seconds, volts, amperes, ohms, henries, farads unless a name says ms or µF. Signs: the loop current i enters the +
   terminal of the capacitor, so i = C dv_C/dt; s and the roots are in 1/s, α in Np/s, ω0 and ωd in rad/s. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const L_H = 0.01, C_F = 25e-6;            /* H, F: the circuit of slides 1 to 7 */
const MILLI = 1e-3, MICRO = 1e-6;
const CRIT_REL = 1e-9;                    /* α and ω0 this close (relative) count as equal (the spec's 1 part in 10⁹) */
const CYCLE_S = 7, HOLD_U = 5, STILL_U = 5;   /* s: the clock repeats every 7 s, parts stop at 5 s; frozen, they stand at 5 s */
const DOT_GAP = 62;                       /* px: charge-dot spacing on slide 4's loop, as on the approved page */
const POLE_U = 4.5;                       /* s: time the moving roots take to reach their end */
/* Slide 4 (the approved page's numbers): root axis x = 656 + s·264/5000 at y = 190; R from 50 to 40 Ω. */
const S4_X0 = 656, S4_PX = 264 / 5000, S4_Y = 190, S4_R0 = 50, S4_R1 = 40;
/* Opening stage 3 plane: x = 652 + s·0.028, y = 240 − ω·0.028; R from 100 to 8 Ω. */
const OP_X0 = 652, OP_Y0 = 240, OP_PX = 0.028;
/* Slide 3 plane: x = 300 + s·0.027, y = 190 − ω·0.027; stage 2: R 100 to 40 Ω, stage 3: R 40 to 8 Ω. */
const S3_X0 = 300, S3_Y0 = 190, S3_PX = 0.027;
/* Slide 5: turning arrows on a plane centred at (190, 176), 30 px per volt; time runs at 0.8 ms per second of the clock. */
const PH_X = 190, PH_Y = 176, PH_S = 30, S5_MS_PER_S = 0.8;
const S5_K = { re: 1.5, im: -1.837117307087384 };   /* V: k for 3 V and 6000 V/s at 8 Ω (A1 = 2 Re k, A2 = −2 Im k) */
const IM_TOL = 1e-9;                      /* V: largest imaginary part the sum of the two arrows may have */
/* Slide 5 plots: right, x = 384 + 44·t(ms), y = 312 − (v + 3)·32.25; wide (stages 5, 6), x = 70 + 110·t(ms), y = 200 − 30·v. */
const P5 = { x0: 384, px: 44, y0: 312, py: 32.25, off: 3 }, W5 = { x0: 70, px: 110, y0: 200, py: 27, endMs: 4.7 };   /* slide 5 wide plot: px per ms, px per V; the curve stops at 4.7 ms */
/* Lab: plane x = 330 + s·0.029, y = 180 − ω·0.029; plot x = 400 + 52·t(ms), y = 210 − v·170/top. */
const LAB_L = 0.01;                       /* H */
const LP = { x0: 330, y0: 180, px: 0.029 }, LT = { x0: 400, px: 52, y0: 210, h: 170, end: 5 };
const TOPS = [5, 10, 20, 40];             /* V: the axis takes the first of these that holds the curve */
const LAB_N = 500;                        /* samples of the curve over 5 ms */
const TRAIL_MAX = 1200;                   /* root positions kept for the path */
const LOCUS_STEPS = 120, LOCUS_BISECT = 40;   /* steps of R and C between two draws; halvings that find the critical point */
const LAB_DEF = { R: 100, C: 25, S: 0, V: 3, I: 0.15, t: 1 };   /* Ω, µF, V, V, A, ms */
const PEAK_N = 3000;                      /* steps of the search for a curve's highest point, in the start-up check */
const EXIT_TOL = 0.02;                    /* relative tolerance of an exit-ticket answer (2 %, as on the page) */
const EXP4_TOL = 0.01;                    /* relative tolerance in experiment 4 (1 %, as on the page): 6.1 V is refused for 5.990 V */
const ZERO_3 = 5e-4, ZERO_0 = 0.5;        /* below these a number printed at 3 or at 0 decimals reads as zero and is left out */
const WS_KEY = 'ece2003-C26b-worksheet';  /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C26b_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const CHIPS_OF = {
  op: ['One root', 'Two roots', '1743', 'This lecture'],
  s1: ['The equation', 'Guess', 'Two derivatives', 'Substitute', 'Factor', 'The characteristic equation'],
  s2: ['Solve the quadratic', 'Two names', 'The short form', 'Both work', 'A quick check'],
  s3: ['100 Ω', 'Lower R', '8 Ω', 'Three shapes', 'The same test, with C', 'Change to the voltage'],
  s4: ['Equal roots', 'One is not enough', 'Euler’s idea', 'Substitute', 'A straight line', 'Two constants', 'The part with t'],
  s5: ['A complex pair', 'Two arrows', 'Euler’s formula', 'Collect', 'The real form', 'Read the curve'],
  s6: ['Two conditions', 'Overdamped, 50 Ω', 'Critically damped, 40 Ω', 'Underdamped, 8 Ω', 'One table', 'With a DC source'],
  s7: ['The equation', 'Which case?', 'The final value', 'The value', 'The slope', 'Answer and check']
};
/* Every number the page prints, at the decimals it prints them; checkModel() recomputes each one at start-up. */
/* exp holds experiment 4 only: experiments 1 to 3 print no numbers, their answers are found in the lab. */
const SHOWN = {
  s1: { RL: 10000, LC: 4e6 },
  s2: { a: 5000, w0: 2000, s1: -417, s2: -9583, half: 4583 },
  s3: { A1: 3.791, A2: -0.791, Rc: 40, w8: 1960, a8: 400, C: [4, 25, 625], slope: 6000 },
  s4: { peak: 3.64, tp: 0.25, A2: 12000, invA: 0.5, part: 2.21, slope: 6000 },
  s5: { A1: 3, A2: 3.674, env: 4.74, invA: 2.5, T: 3.21, pct: 36.8 },
  s6: { o: [6, -3], c: [3, 12000], u: [3, 3.674], dc: -9, dcA2: -12000 },
  s7: { A1: -9, A2: -14000, slope: 4000, ipk: 0.171, tpk: 0.357, vR: 4, vL: 5, i0: 0.1, k700: 700, di0: 500 },
  exit: { q1: 280, q2: 100, q3: 5000, q4: 960 },
  exp: { e4: [-1000, -4000, -11, 2, 5.990] }
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus, and no "−0". */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** Set an element's text only when it changes. */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** A whole number with thousands commas and a true minus. */
function th(x) { return (Math.round(x) || 0).toLocaleString('en-US').replace('-', MINUS); }
/** Resonant frequency, rad/s. */
function omega0(L, C) { return 1 / Math.sqrt(L * C); }
/** x'' + 2a x' + w² x = w² xf from x(0) = x0, x'(0) = d0: the case, roots, constants, value at(t) and slope rate(t). */
function response(a, w, x0, d0, xf) {
  const y = x0 - xf;
  if (Math.abs(a - w) <= CRIT_REL * w) {
    const B = d0 + a * y;
    return { kind: 'critically damped', s1: -a, s2: -a, A1: y, A2: B, at: function (t) { return xf + (y + B * t) * Math.exp(-a * t); },
      rate: function (t) { return (B - a * (y + B * t)) * Math.exp(-a * t); } };
  }
  if (a > w) {
    const r = Math.sqrt(a * a - w * w), p = -a + r, q = -a - r, A = (d0 - q * y) / (p - q), B = y - A;
    return { kind: 'overdamped', s1: p, s2: q, A1: A, A2: B, at: function (t) { return xf + A * Math.exp(p * t) + B * Math.exp(q * t); },
      rate: function (t) { return A * p * Math.exp(p * t) + B * q * Math.exp(q * t); } };
  }
  const d = Math.sqrt(w * w - a * a), B = (d0 + a * y) / d;
  return { kind: 'underdamped', wd: d, s1: -a, s2: -a, A1: y, A2: B,
    at: function (t) { return xf + Math.exp(-a * t) * (y * Math.cos(d * t) + B * Math.sin(d * t)); },
    rate: function (t) { return Math.exp(-a * t) * ((d * B - a * y) * Math.cos(d * t) - (d * y + a * B) * Math.sin(d * t)); } };
}
/** Capacitor voltage of the series loop R, L, C from v_C(0) = V0, i(0) = I0, with source VS. */
function seriesV(R, L, C, V0, I0, VS) { return response(R / (2 * L), omega0(L, C), V0, I0 / C, VS); }
/** The two roots of the series loop as [re, im] pairs (im ≥ 0 first). */
function rootsOf(R, L, C) {
  const a = R / (2 * L), w = omega0(L, C);
  if (a >= w) { const r = Math.sqrt(a * a - w * w); return [[-a + r, 0], [-a - r, 0]]; }
  const d = Math.sqrt(w * w - a * a);
  return [[-a, d], [-a, -d]];
}
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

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
  /* An earlier step shows its title only, so the current step stays beside the figure; a click or Enter opens it again. */
  rows.forEach(function (e) {
    e.tabIndex = 0;
    const flip = function () { if (e.classList.contains('past')) e.setAttribute('aria-expanded', e.classList.toggle('open')); };
    e.addEventListener('click', flip);
    e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flip(); } });
  });
  const chips = CHIPS_OF[p].map(function (nm, i) {
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]);
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    restartMoves();
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) {
      const past = +e.dataset.s < st + 1;
      e.classList.toggle('now', +e.dataset.s === st + 1); e.classList.toggle('past', past); e.classList.remove('open');
      e.setAttribute('aria-expanded', past ? 'false' : 'true');
    });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player, the predict question, and the questions on slides 1, 2, 5 and 6. */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  exitTicket('s1q');
  exitTicket('s2q');
  const sub = function (b, s) { return [b, H('sub', {}, [s])]; };
  yourTurn('yt5', { tol: 0.01, done: 'Right: A₁ = k + k* = 6 and A₂ = j(k − k*) = j(j8) = −8.',
    fields: [{ k: 'a1', name: 'A₁', label: sub('A', '1'), ans: 6, unit: '' }, { k: 'a2', name: 'A₂', label: sub('A', '2'), ans: -8, unit: '' }],
    wrong: [{ k: 'a2', val: 8, msg: 'Check the sign: k − k* = j8, and j times j8 is −8.' }, { k: 'a1', val: 3, msg: 'A₁ is k plus k*, the real part twice: 3 + 3.' }],
    hint: function (f) { return f === 'a1' ? 'Add k and its conjugate 3 − j4.' : 'Subtract the conjugate from k, then multiply by j.'; },
    solution: [H('p', {}, ['k* = 3 − j4. A₁ = k + k* = 6. k − k* = j8, so A₂ = j(j8) = −8.'])] });
  yourTurn('yt6', { tol: 1, done: 'Right: in a parallel circuit the inductor has the capacitor’s voltage, so di/dt(0) = V₀/L = 5/0.01 = 500 A/s.',
    fields: [{ k: 'd', name: 'the slope', label: ['di', H('sub', {}, ['L']), '/dt(0)'], ans: 500, unit: 'A/s' }],
    wrong: [{ k: 'd', val: 0.05, msg: 'That is V₀ times L. Divide instead: L di/dt = v.' }],
    hint: function () { return 'The inductor sits across the capacitor, so L di/dt = V₀ at t = 0.'; },
    solution: [H('p', {}, ['L di/dt(0) = V₀, so di/dt(0) = 5 V / 0.01 H = 500 A/s.'])] });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── MOVING PARTS ─────────────────────────────────────────────────────────────────────────────────
/* One clock u (seconds since the stage appeared, repeating every CYCLE_S, held at HOLD_U) moves every part, as on the
   approved page: slide 4's charge, markers and roots; the opening's and slide 3's roots; slide 5's turning arrows. The
   shell calls place(t) each frame while motion is on; frozen or under reduced motion every part stands at STILL_U. */
const moves = { parts: [], now: 0, from: 0 };
/** Dots on path p (slide 4's loop): each stands off px along from its place, the approved page's charge formula. */
function dotRun(p) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.insertBefore(S('circle', { r: 5, 'class': 'f-pur cdot' }), p.nextSibling));
  return function (u) {
    const off = DOT_GAP * ((3 + 6 * u) * Math.exp(-u) - 3);
    dots.forEach(function (c, j) { const z = p.getPointAtLength((((j + 0.5) * len / n + off) % len + len) % len); c.setAttribute('cx', z.x.toFixed(1)); c.setAttribute('cy', z.y.toFixed(1)); });
  };
}
/* Markers by data-f: [x, y] at clock u (u is capped at HOLD_U). b0 to b6 are the approved page's (0.5 ms per second). */
const r8 = seriesV(8, L_H, C_F, 3, 0.15, 0);
const MV = {
  b0: function (u) { return [392 + u * 0.5 * 88, 312 - 3 * Math.exp(-u) * 63]; },
  b1: function (u) { return [392 + u * 0.5 * 88, 112 - (3 + 6 * u) * 1.55]; },
  b2: function (u) { return [392 + u * 0.5 * 88, 212 - Math.exp(-u) * 62]; },
  b3: function (u) { return [392 + u * 0.5 * 88, 312 - (3 + 6 * u) * Math.exp(-u) * 15.5]; },
  b6: function (u) { return [392 + u * 0.5 * 88, 312 - (3 + 6 * u) * Math.exp(-u) * 63]; },
  c5: function (u) { const t = u * S5_MS_PER_S; return [P5.x0 + t * P5.px, P5.y0 - (r8.at(t * MILLI) + P5.off) * P5.py]; },
  w5: function (u) { const t = Math.min(u, W5.endMs); return [W5.x0 + t * W5.px, W5.y0 - r8.at(t * MILLI) * W5.py]; }
};
/** Marker c rides its curve. */
function markerRun(c) {
  const f = MV[c.dataset.f];
  return function (u) { const p = f(u); c.setAttribute('cx', p[0].toFixed(1)); c.setAttribute('cy', p[1].toFixed(1)); };
}
/** Resistance at clock u, moving from R0 to R1 over POLE_U. */
function rAt(u, R0, R1) { return R0 + (R1 - R0) * Math.min(1, u / POLE_U); }
/** The two root dots of set name on a plane (x0, y0, px per 1/s), as R moves from R0 to R1. */
function poleRun(name, x0, y0, px, R0, R1) {
  const g = Array.prototype.slice.call(document.querySelectorAll('g.pole[data-set="' + name + '"]'));
  return function (u) {
    const r = rootsOf(rAt(u, R0, R1), L_H, C_F);
    g.forEach(function (e, i) { e.setAttribute('transform', 'translate(' + (x0 + r[i][0] * px).toFixed(1) + ',' + (y0 - r[i][1] * px).toFixed(1) + ')'); });
  };
}
/** Slide 4's roots and their labels, the approved page's code. */
function slide4Poles() {
  const g = Array.prototype.slice.call(document.querySelectorAll('#fb g.pole'));
  const f = function (x) { return MINUS + Math.round(-x).toLocaleString('en-US'); };
  return function (u) {
    const R = S4_R0 - (S4_R0 - S4_R1) * Math.min(1, u / POLE_U), a = R / (2 * L_H), d = Math.sqrt(Math.max(0, a * a - 4e6)), s = [-a + d, -a - d];
    g.forEach(function (e, i) { e.setAttribute('transform', 'translate(' + (S4_X0 + s[i] * S4_PX).toFixed(1) + ',' + S4_Y + ')'); });
    putText('poleR', 'R = ' + R.toFixed(1) + ' Ω'); putText('poleQ', R.toFixed(1) + ' Ω');
    putText('poleS', d < 1 ? 'both roots at ' + f(s[0]) : 's₁ = ' + f(s[0]) + ', s₂ = ' + f(s[1]));
  };
}
/** Put line e from (x1, y1) to (x2, y2). */
function line(e, x1, y1, x2, y2) { e.setAttribute('x1', x1.toFixed(1)); e.setAttribute('y1', y1.toFixed(1)); e.setAttribute('x2', x2.toFixed(1)); e.setAttribute('y2', y2.toFixed(1)); }
/** Slide 5: k e^{jθ}e^{−αt} and, from its tip, k* e^{−jθ}e^{−αt}, each computed on its own; their sum is checked every frame. */
function arrowsRun() {
  const a = $('s5a'), b = $('s5b'), sum = $('s5sum'), proj = $('s5proj'), chk = $('s5chk');
  const alpha = 8 / (2 * L_H), wd = r8.wd;
  return function (u) {
    const t = u * S5_MS_PER_S * MILLI, th_ = wd * t, k = Math.exp(-alpha * t);
    const ax = k * (S5_K.re * Math.cos(th_) - S5_K.im * Math.sin(th_)), ay = k * (S5_K.re * Math.sin(th_) + S5_K.im * Math.cos(th_));
    const bx = k * (S5_K.re * Math.cos(-th_) + S5_K.im * Math.sin(-th_)), by = k * (S5_K.re * Math.sin(-th_) - S5_K.im * Math.cos(-th_));
    const X = function (v) { return PH_X + v * PH_S; }, Y = function (v) { return PH_Y - v * PH_S; };
    line(a, X(0), Y(0), X(ax), Y(ay)); line(b, X(ax), Y(ay), X(ax + bx), Y(ay + by)); line(sum, X(0), Y(0), X(ax + bx), Y(0)); line(proj, X(ax), Y(ay), X(ax), Y(0));
    const im = ay + by, ok = Math.abs(im) <= IM_TOL && Math.abs(ax + bx - r8.at(t)) <= IM_TOL;
    putText('s5t', 't = ' + (t / MILLI).toFixed(2) + ' ms');
    putText('s5chk', ok ? 'imaginary part of the sum: ' + fz(im, 3) + ' V (checked)' : 'Check failed: the sum is off the real axis by ' + im.toExponential(1) + ' V');
    chk.classList.toggle('bad', !ok);
  };
}
/** Put every moving part where it is u seconds after the stage appeared. */
function placeMoves(u) { const v = Math.min(u, HOLD_U); moves.parts.forEach(function (f) { f(v); }); }
/** Start the motion again (a stage has just appeared); frozen parts stay where they are. */
function restartMoves() { moves.from = moves.now; if (motionOn && moves.parts.length) placeMoves(0); }
/** Find the moving parts of the markup and give them to the shell's clock. */
function movingParts() {
  document.querySelectorAll('path.fp').forEach(function (e) { moves.parts.push(dotRun(e)); });
  document.querySelectorAll('circle.mv').forEach(function (e) { moves.parts.push(markerRun(e)); });
  moves.parts.push(slide4Poles(), poleRun('op3', OP_X0, OP_Y0, OP_PX, 100, 8), poleRun('s3a', S3_X0, S3_Y0, S3_PX, 100, 40), poleRun('s3b', S3_X0, S3_Y0, S3_PX, 40, 8), arrowsRun());
  placeMoves(motionOn ? 0 : STILL_U);
  tickers.push({ place: function (t) { if (!moves.now) moves.from = t; moves.now = t; placeMoves((t - moves.from) % CYCLE_S); },
    motion: function () { if (!motionOn) placeMoves(STILL_U); } });
}
// ── END MOVING PARTS ─────────────────────────────────────────────────────────────────────────────

// ── SLIDE 4: YOUR TURN ───────────────────────────────────────────────────────────────────────────
/* The approved slide's "Your turn: set the two starting values", its code with the readout built as DOM: 40 Ω, 10 mH,
   25 µF; u(t) = V0 + A2 t and v_C = u e^{−2000t}, both over 0 to 3 ms (x = 56 + 264·t/3 ms on the left, 400 + … on the right;
   u at 82.5 px per 90 V, v_C at 82.5 px per 8 V, zero at y = 122.5). */
const TRY_N = 150, TRY_T = 3e-3, TRY_A = 2000;   /* steps; s: time shown; Np/s: α at 40 Ω */
/** x at n decimals with a true minus and no "−0", as the approved page prints it. */
function fx(x, n) { return (Math.abs(x) < 0.5 * Math.pow(10, -n) ? 0 : x).toFixed(n).replace('-', MINUS); }
/** Path data of f over 0..1 (fraction of the 3 ms), mapped by X and Y. */
function tryPath(f, X, Y) { let d = ''; for (let k = 0; k <= TRY_N; k++) d += (k ? 'L' : 'M') + X(k / TRY_N).toFixed(1) + ',' + Y(f(k / TRY_N)).toFixed(1); return d; }
/** Redraw the line, the response and the readout for the two sliders. */
function tryB() {
  const V0 = +$('bV').value, I0 = Math.round(+$('bI').value * 100) / 100, sl = I0 / C_F, A2 = Math.round(sl + TRY_A * V0);
  putText('bVv', fx(V0, 1) + ' V'); putText('bIv', fx(I0, 2) + ' A');
  const u = function (t) { return V0 + A2 * TRY_T * t; };
  $('lb1').setAttribute('d', tryPath(u, function (t) { return 56 + 264 * t; }, function (v) { return 122.5 - v * 82.5 / 90; }));
  $('lb2').setAttribute('d', tryPath(function (t) { return u(t) * Math.exp(-TRY_A * TRY_T * t); }, function (t) { return 400 + 264 * t; }, function (v) { return 122.5 - v * 82.5 / 8; }));
  const N = function (x) { return (x < 0 ? MINUS : '') + Math.abs(Math.round(x)).toLocaleString('en-US'); }, tz = A2 ? -V0 / A2 : -1;
  const A = function (n) { return ['A', H('sub', {}, [n])]; };
  const msg = !V0 && !A2 ? ['No energy at the start, so no response.'] : !A2 ? A('2').concat([' = 0. For this one start, a single exponential is enough.'])
    : tz > 0 ? ['The line crosses zero, so the response crosses zero once, at ' + (tz * 1e3).toFixed(2) + ' ms. Never twice.'] : ['The line never crosses zero for t > 0, so neither does the response.'];
  setKids($('bOut'), ['Slope at the start = I', H('sub', {}, ['0']), '/C = ' + N(sl) + ' V/s', H('br'), A('1')[0], A('1')[1], ' = ' + fx(V0, 1) + ' V', H('br'),
    A('2')[0], A('2')[1], ' = ' + N(A2) + ' V/s', H('br'), H('b', {}, msg)]);
}
/** Wire the two sliders. */
function tryWire() { ['bV', 'bI'].forEach(function (id) { $(id).addEventListener('input', tryB); }); tryB(); }
// ── END SLIDE 4: YOUR TURN ───────────────────────────────────────────────────────────────────────

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────────
/** Judge the text v against the right number a: 'ok', 'no' or 'nan' (not a number). */
function judge(v, a, tol) {
  const s = v.trim().replace(MINUS, '-');
  if (!NUM_RE.test(s)) return 'nan';
  return Math.abs(parseFloat(s) - a) <= (tol === undefined ? EXIT_TOL : tol) * Math.abs(a) + 1e-9 ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket: a wrong answer names the slide to look at again. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el.value, +el.dataset.ans);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
/** Experiment 4: Check, Hint and Show solution. */
function yourTurnCheck() {
  const Q = [['y1', 's₁'], ['y2', 's₂'], ['y3', 'A₁'], ['y4', 'A₂'], ['y5', 'the voltage at 1 ms']];
  /* The roots may be named either way round: s₁ with A₁ and s₂ with A₂ are judged as pairs, in the order that fits best. */
  const SWAP = { y1: 'y2', y2: 'y1', y3: 'y4', y4: 'y3', y5: 'y5' };
  $('ychk').onclick = function () {
    const badIn = function (map) { return Q.filter(function (q) { return judge($(q[0]).value, +$(map[q[0]]).dataset.y, EXP4_TOL) !== 'ok'; }).map(function (q) { return q[1]; }); };
    const same = badIn({ y1: 'y1', y2: 'y2', y3: 'y3', y4: 'y4', y5: 'y5' }), swapped = badIn(SWAP), bad = swapped.length < same.length ? swapped : same;
    putText('yres', !bad.length ? '✓ All five right.' : bad.length === Q.length ? 'Not yet. Start with α and ω₀, then the roots.' : 'Check ' + bad.join(', ') + ' again.');
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* The series loop with L = 10 mH and any R, C, source and start: the roots on the complex plane with the path they have
   taken, the capacitor voltage against time, the case, the constants and the answer with its numbers. */
const LAB = Object.assign({}, LAB_DEF);
const trail = [[], []];
let lastRC = null;                        /* R in Ω and C in µF at the last draw, where the path left off */
/** The sliders: element id, field, readout id, decimals, unit as printed and as spoken. */
const SLIDERS = [['sR', 'R', 'vR', 0, ' Ω', ' ohms'], ['sC', 'C', 'vC', 0, ' µF', ' microfarads'], ['sS', 'S', 'vS', 0, ' V', ' volts'],
  ['sV', 'V', 'vV', 0, ' V', ' volts'], ['sI', 'I', 'vI', 3, ' A', ' amperes'], ['sT', 't', 'vT', 2, ' ms', ' milliseconds']];
/** The answer as DOM pieces: v_C = final + the natural part with numbers. */
/** Signed terms [x, print(|x|), kids after, zero below]: terms that print as zero are left out and each sign is written once
    ("a − b", never "+ −" or "0 +"). Returns [] when every term is zero. */
function signed(list) {
  const k = [];
  list.forEach(function (q) {
    if (Math.abs(q[0]) < q[3]) return;
    k.push(k.length ? (q[0] < 0 ? ' ' + MINUS + ' ' : ' + ') : (q[0] < 0 ? MINUS : ''));
    k.push(q[1](Math.abs(q[0])));
    Array.prototype.push.apply(k, q[2]);
  });
  return k;
}
/** The answer as DOM pieces: v_C = final value + the natural part with numbers, zero terms left out. */
function answerKids(r) {
  const e = function (p) { return ['e', H('sup', {}, [p])]; }, d3 = function (x) { return fz(x, 3); }, d0 = function (x) { return fz(x, 0); };
  let nat;
  if (r.kind === 'overdamped') nat = signed([[r.A1, d3, e(d0(r.s1) + 't'), ZERO_3], [r.A2, d3, e(d0(r.s2) + 't'), ZERO_3]]);
  else {
    const crit = r.kind === 'critically damped';
    const inner = crit ? signed([[r.A1, d3, [], ZERO_3], [r.A2, th, ['t'], ZERO_0]])
      : signed([[r.A1, d3, [' cos ' + th(r.wd) + 't'], ZERO_3], [r.A2, d3, [' sin ' + th(r.wd) + 't'], ZERO_3]]);
    nat = !inner.length ? [] : crit ? ['('].concat(inner, [')'], e(d0(r.s1) + 't')) : e(d0(r.s1) + 't').concat(['('], inner, [')']);
  }
  const all = signed([[LAB.S, d0, [], ZERO_0]]);
  if (nat.length && all.length) {
    if (nat[0] === MINUS) { nat.shift(); all.push(' ' + MINUS + ' '); } else all.push(' + ');
  }
  return ['v', H('sub', {}, ['C']), ' = '].concat(all.length || nat.length ? all.concat(nat) : ['0'], [' V']);
}
/** Root positions in px for R (Ω) and c (µF). */
function rootPx(R, c, PX, PY) { return rootsOf(R, LAB_L, c * MICRO).map(function (z) { return [PX(z[0]), PY(z[1])]; }); }
/** Extend the roots' path from the last R and C to (R1, c1): the true locus, swept in steps, with the critical point (where
    the roots meet and turn onto the circle) put in exactly, so that a click on a track never draws a straight chord. */
function locusTo(R1, c1, PX, PY) {
  if (lastRC && lastRC[0] === R1 && lastRC[1] === c1) return;
  const R0 = lastRC ? lastRC[0] : R1, c0 = lastRC ? lastRC[1] : c1, at = function (f) { return [R0 + (R1 - R0) * f, c0 + (c1 - c0) * f]; };
  const over = function (f) { const q = at(f); return q[0] / (2 * LAB_L) >= omega0(LAB_L, q[1] * MICRO); }, fs = [];
  for (let k = lastRC ? 1 : 0; k <= LOCUS_STEPS; k++) {
    const f = k / LOCUS_STEPS, g = (k - 1) / LOCUS_STEPS;
    if (k && over(f) !== over(g)) {            /* the case changes in this step: find the critical point */
      let lo = g, hi = f;
      for (let j = 0; j < LOCUS_BISECT; j++) { const m = (lo + hi) / 2; if (over(m) === over(lo)) lo = m; else hi = m; }
      fs.push(lo, hi);
    }
    fs.push(f);
  }
  fs.forEach(function (f) {
    const q = at(f);
    rootPx(q[0], q[1], PX, PY).forEach(function (p, i) {
      const tr = trail[i], last = tr[tr.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) tr.push(p);
      if (tr.length > TRAIL_MAX) tr.shift();
    });
  });
  lastRC = [R1, c1];
}
/** Draw the lab: readouts, the roots and their path, the curve and its marks, the table and the answer. */
function labDraw() {
  const C = LAB.C * MICRO, a = LAB.R / (2 * LAB_L), w = omega0(LAB_L, C), r = seriesV(LAB.R, LAB_L, C, LAB.V, LAB.I, LAB.S), v = [];
  SLIDERS.forEach(function (q) { const x = fz(LAB[q[1]], q[3]); putText(q[2], x + q[4]); $(q[0]).setAttribute('aria-valuetext', x + q[5]); });
  const ro = rootsOf(LAB.R, LAB_L, C), PX = function (s) { return LP.x0 + s * LP.px; }, PY = function (o) { return LP.y0 - o * LP.px; };
  ro.forEach(function (z, i) { $('lr' + (i + 1)).setAttribute('cx', PX(z[0]).toFixed(1)); $('lr' + (i + 1)).setAttribute('cy', PY(z[1]).toFixed(1)); });
  locusTo(LAB.R, LAB.C, PX, PY);
  $('lcirc').setAttribute('r', (w * LP.px).toFixed(1));
  $('ltrail').setAttribute('d', trail.map(function (tr) { return tr.map(function (p, k) { return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(''); }).join(''));
  for (let k = 0; k <= LAB_N; k++) v.push(r.at(LT.end * MILLI * k / LAB_N));
  const big = Math.max(Math.abs(LAB.S), Math.max.apply(null, v.map(Math.abs))), top = TOPS.find(function (x) { return big <= x * 1.001; }) || TOPS[TOPS.length - 1];
  const X = function (t) { return LT.x0 + t * LT.px; }, Y = function (u) { return LT.y0 - Math.max(-top, Math.min(top, u)) * LT.h / top; };
  [-1, -0.5, 0.5, 1].forEach(function (f, k) { putText('ly' + k, fz(f * top, top < 10 ? 1 : 0)); });
  $('lcurve').setAttribute('d', v.map(function (u, k) { return (k ? 'L' : 'M') + X(LT.end * k / LAB_N).toFixed(1) + ',' + Y(u).toFixed(1); }).join(''));
  $('lfin').setAttribute('d', 'M' + X(0) + ',' + Y(LAB.S).toFixed(1) + ' H' + X(LT.end));
  const t = LAB.t * MILLI, now = r.at(t);
  ['x1', 'x2'].forEach(function (q) { $('ltime').setAttribute(q, X(LAB.t).toFixed(1)); });
  $('ldot').setAttribute('cx', X(LAB.t).toFixed(1)); $('ldot').setAttribute('cy', Y(now).toFixed(1));
  putText('oa', th(a) + ' Np/s'); putText('ow', th(w) + ' rad/s'); putText('ocase', r.kind);
  putText('oroots', r.kind === 'underdamped' ? th(-a) + ' ± j' + th(r.wd) : r.kind === 'critically damped' ? th(-a) + ' twice' : th(r.s1) + ' and ' + th(r.s2));
  putText('oA1', fz(r.A1, 3) + ' V'); putText('oA2', r.kind === 'critically damped' ? th(r.A2) + ' V/s' : fz(r.A2, 3) + ' V');
  putText('ov', fz(now, 3) + ' V');
  const cut = big > top * 1.001;
  setKids($('liveeq'), [H('span', { 'class': 'eq' }, answerKids(r)), cut ? H('span', { 'class': 'eq warn' }, ['The curve goes past ±' + top + ' V here, and the plot is cut off at the edge.']) : '']);
  $('labfig').setAttribute('aria-label', 'Roots ' + $('oroots').textContent + '; capacitor voltage ' + r.kind + ', from ' + fz(LAB.V, 0) + ' volts toward ' + fz(LAB.S, 0) + ' volts; at ' + fz(LAB.t, 2) + ' ms it is ' + fz(now, 2) + ' volts.');
}
/** Build the lab: the six sliders. */
function lab() {
  SLIDERS.forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and every experiment box (data-k), kept in this browser under WS_KEY and exported as a text file to
   hand in. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
/** The worksheet boxes by field. */
function wsBoxes() { const o = {}; document.querySelectorAll('#experiments [data-k]').forEach(function (e) { o[e.dataset.k] = e; }); return o; }
/** Check stored worksheet text s against the boxes B: returns {data} or {why}. */
function wsParse(s, B) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const bad = Object.keys(d).filter(function (k) { return !Object.prototype.hasOwnProperty.call(B, k) || typeof d[k] !== 'string' || d[k].length > WS_MAX; });
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, 3).join(', ').slice(0, 60) + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/** The text file: the heading, then each experiment's title, table boxes and answer. */
function wsText(B) {
  const lines = ['ECE 2003 · Solving the Second-Order Differential Equation ' + LECTURE_VERSION + ' · Experiments', '',
    'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
  document.querySelectorAll('#experiments .xp').forEach(function (x) {
    lines.push(x.querySelector('b').textContent);
    const heads = Array.prototype.map.call(x.querySelectorAll('th'), function (h) { return h.textContent; });
    if (heads.length) lines.push(heads.join('\t'));
    x.querySelectorAll('.dt tr').forEach(function (tr) {
      const boxes = tr.querySelectorAll('input');
      if (boxes.length) lines.push([tr.cells[0].textContent].concat(Array.prototype.map.call(boxes, function (b) { return b.value; })).join('\t'));
    });
    x.querySelectorAll('label input').forEach(function (b) { lines.push(b.getAttribute('aria-label') + ': ' + b.value); });
    x.querySelectorAll('textarea').forEach(function (b) { lines.push(b.value); });
    lines.push('');
  });
  return lines.join('\n');
}
/** Load saved answers, save on every change, and wire Export. */
function worksheet() {
  const B = wsBoxes(), keys = Object.keys(B), note = $('wsnote');
  let saved = null;
  try { saved = localStorage.getItem(WS_KEY); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved, B);
    if (r.data) keys.forEach(function (k) { if (r.data[k] !== undefined) B[k].value = r.data[k]; });
    else note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  /** Store every box. */
  function save() {
    const d = {};
    keys.forEach(function (k) { d[k] = B[k].value; });
    try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; }
  }
  keys.forEach(function (k) { B[k].addEventListener('input', save); });
  $('wsexp').onclick = function () {
    const url = URL.createObjectURL(new Blob([wsText(B)], { type: 'text/plain' })), a = H('a', { href: url, download: WS_FILE });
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
  const need = function (what, list) { list.forEach(function (q) { if (!at(q[0], q[1], q[2])) throw new Error(what + ' disagrees with the model: ' + q[0] + ', shown ' + q[1]); }); };
  /** The largest value of f (or the smallest, sign −1) from 0 to T, as [value, time]. */
  const peak = function (f, T, sign) { let best = [f(0), 0]; for (let k = 1; k <= PEAK_N; k++) { const t = T * k / PEAK_N, x = f(t); if (sign * x > sign * best[0]) best = [x, t]; } return best; };
  const run = function (R, V0, I0, VS) { return seriesV(R, L_H, C_F, V0, I0, VS); };
  const w0 = omega0(L_H, C_F), a = SHOWN.s2, r100 = run(100, 3, 0.15, 0);
  need('slide 1', [[100 / L_H, SHOWN.s1.RL, 0], [w0 * w0, SHOWN.s1.LC, 0]]);
  need('slide 2', [[100 / (2 * L_H), a.a, 0], [w0, a.w0, 0], [r100.s1, a.s1, 0], [r100.s2, a.s2, 0], [(r100.s1 - r100.s2) / 2, a.half, 0]]);
  const b = SHOWN.s3, r40 = run(40, 3, 0.15, 0);
  need('slide 3', [[r100.A1, b.A1, 3], [r100.A2, b.A2, 3], [2 * Math.sqrt(L_H / C_F), b.Rc, 6], [r8.wd, b.w8, 0], [8 / (2 * L_H), b.a8, 6], [r8.A2, SHOWN.s5.A2, 3],
    [4 * L_H / 100 / 100 / MICRO, b.C[0], 6], [4 * L_H / 40 / 40 / MICRO, b.C[1], 6], [4 * L_H / 8 / 8 / MICRO, b.C[2], 6], [0.15 / C_F, b.slope, 6], [r40.kind === 'critically damped' ? 1 : 0, 1, 0]]);
  const c = SHOWN.s4, p4 = peak(r40.at, 3e-3, 1), a40 = 40 / (2 * L_H);
  need('slide 4', [[p4[0], c.peak, 2], [p4[1] / MILLI, c.tp, 2], [r40.A2, c.A2, 6], [1 / a40 / MILLI, c.invA, 6], [r40.A2 * Math.exp(-1) / a40, c.part, 2], [-a40 * 3, -c.slope, 6]]);
  const d = SHOWN.s5, kk = { re: (r8.A1) / 2, im: -r8.A2 / 2 };
  need('slide 5', [[2 * S5_K.re, d.A1, 6], [-2 * S5_K.im, d.A2, 3], [kk.im, S5_K.im, 9], [Math.hypot(r8.A1, r8.A2), d.env, 2], [1 / (8 / (2 * L_H)) / MILLI, d.invA, 6],
    [2 * Math.PI / r8.wd / MILLI, d.T, 2], [100 * Math.exp(-1), d.pct, 1]]);
  const e = SHOWN.s6, r50 = run(50, 3, 0.15, 0), r6 = run(40, 3, 0.15, 12);
  need('slide 6', [[r50.A1, e.o[0], 6], [r50.A2, e.o[1], 6], [r40.A1, e.c[0], 6], [r40.A2, e.c[1], 6], [r8.A1, e.u[0], 6], [r8.A2, e.u[1], 3], [r6.A1, e.dc, 6], [r6.A2, e.dcA2, 6]]);
  const f = SHOWN.s7, r7 = run(40, 3, 0.1, 12), p7 = peak(function (t) { return C_F * r7.rate(t); }, 3e-3, 1);
  need('slide 7', [[r7.A1, f.A1, 6], [r7.A2, f.A2, 6], [0.1 / C_F, f.slope, 6], [p7[0], f.ipk, 3], [p7[1] / MILLI, f.tpk, 3], [40 * 0.1, f.vR, 6], [12 - 40 * 0.1 - 3, f.vL, 6], [L_H * C_F * (-2 * a40 * r7.rate(0) - w0 * w0 * (3 - 12)), f.vL, 6],
    [C_F * (r7.A2 - a40 * r7.A1), f.i0, 6], [-C_F * a40 * r7.A2, f.k700, 6], [-C_F * a40 * r7.A2 - a40 * C_F * (r7.A2 - a40 * r7.A1), f.di0, 6]]);
  const x = SHOWN.exit, Lx = 0.05, Cx = 20e-6;
  need('exit ticket', [[28 / (2 * Lx), x.q1, 6], [2 * Math.sqrt(Lx / Cx), x.q2, 6], [seriesV(x.q2, Lx, Cx, 5, 0, 0).A2, x.q3, 6], [response(28 / (2 * Lx), omega0(Lx, Cx), 0, 0, 0).wd, x.q4, 6]]);
  const X = SHOWN.exp, r4 = run(50, 1, 0.075, 10);
  need('experiment 4', [[r4.s1, X.e4[0], 6], [r4.s2, X.e4[1], 6], [r4.A1, X.e4[2], 6], [r4.A2, X.e4[3], 6], [r4.at(1e-3), X.e4[4], 3]]);
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); movingParts(); tryWire(); exitCheck(); lab(); yourTurnCheck(); worksheet();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
