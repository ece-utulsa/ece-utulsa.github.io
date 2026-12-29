/* C25b SOLVING THE FIRST-ORDER DIFFERENTIAL EQUATION v1.0.1 (C25b_FirstOrderDE/lecture.js)
   Doug's approved plan "Solving the Circuit Equations" (28 Dec 2026), slide 3 its approved mockup: the opening, seven staged
   slides (name the equation, the plan, the homogeneous solution, the particular solution, K from the total, two ways to split
   the answer, a worked parallel RL problem), the summary with a checked exit ticket, the build-the-solution lab and four
   experiments with a worksheet. The page markup is C25b_FirstOrderDE/body.html; this script runs each player and its staged
   parts, moves the dots and the markers on the curves, runs the four "Your turn" boxes and the lab, and keeps the worksheet.
   Built on shell v05 (its players and its Freeze dots) and core v2 (its number format num and DOM helpers), as C25.
   Model: one resistor with one capacitor or one inductor, linear, ideal constant sources, an ideal switch at t = 0. Every
   circuit obeys T_C dx/dt + x = x_final; the trial solution is x = K e^(st) + B.
   Sign convention: the series current enters the + terminal of the capacitor or inductor (passive); in the parallel circuit
   every current points down. Units: V, A, Ω, F, H, s; s in per second. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DP = 2;                             /* decimals of a value the page shows */
const ZERO_TOL = 1e-9;                    /* a coefficient smaller than this is zero (slider steps are exact halves) */
/* Slide 1: the four equations to sort ('h' homogeneous, 'n' not), why, and what to look at after a wrong choice. */
const SORT = [['h', 'Zero on the right: homogeneous.', 'The right side is 0: there is no source, so it is homogeneous.'],
  ['n', 'A source on the right: not homogeneous.', 'The 12 on the right is a source: not homogeneous.'],
  ['h', 'Move the x across: 3 dx/dt + x = 0, homogeneous.', 'Move everything to the left: 3 dx/dt + x = 0. The right side is then 0, so it is homogeneous.'],
  ['n', 'Not homogeneous: it is the second one times 5.', 'The 60 on the right is a source: it is the second one times 5, not homogeneous.']];
/* Slide 3's slider (the approved mockup): RC, the start K, and the plot scales in px. */
const TRY3 = { RC: 0.2, K: 8, x0: 56, xr: 400, pxs: 264, y0: 205, pxv: 165 / 8, pxl: 165 / 20, lmin: -12, n: 150 };
/* Slide 4's slider: the source and the plot scales in px (0 V at y 170, 9 px per volt, t from x 70 to 640). */
const TRY4 = { VA: 12, x0: 70, x1: 640, y0: 170, pxv: 9 };
/* Slide 6's sliders: T_C, and the plot (t 0 to 1 s across x 60..420, 0 V at y 126, 4 px per volt). */
const TRY6 = { Tc: 0.2, x0: 60, pxs: 360, y0: 126, pxv: 4, n: 120, end: 1 };
/* Lab: the four circuits (T_C in s, final and start values, the unit, the answer s, B, K) and the plot scales in px. */
const LAB_CIRC = [
  { T: 0.2, xf: 12, x0: 4, u: 'V', un: 'volts', q: 'v', d: '12 V, 2 kΩ and 100 µF in series', s: -5, B: 12, K: -8 },
  { T: 0.25, xf: 10, x0: -5, u: 'V', un: 'volts', q: 'v', d: '10 V, 5 kΩ and 50 µF in series', s: -4, B: 10, K: -15 },
  { T: 0.2, xf: 3, x0: 1, u: 'A', un: 'amperes', q: 'i', d: '12 V, 4 Ω and 0.8 H in series', s: -5, B: 3, K: -2 },
  { T: 0.1, xf: 2, x0: 0, u: 'A', un: 'amperes', q: 'i', d: '2 A, 5 Ω and 0.5 H in parallel', s: -10, B: 2, K: -2 }];
const LAB_DEF = { c: 0, s: -10, B: 6, K: 4, t: 0.25 };    /* as the lab opens: circuit A, s per second, B, K, time in s */
const LAB_X = 70, LAB_PXS = 560, LAB_N = 200;            /* px: t = 0; px per second; steps of a drawn curve (1 s) */
/* The plot scales by the circuit's unit (the grids lgV and lgA of body.html): top, your x; low, left minus right; y0 the px
   of zero, px the px per volt or ampere, lo and hi the range shown. Current is drawn red, voltage blue. */
const LAB_SCALE = {
  V: { top: { y0: 126, px: 3.2, lo: -20, hi: 30 }, low: { y0: 320, px: 2, lo: -40, hi: 40 }, grid: 'lgV', col: 'blue' },
  A: { top: { y0: 130, px: 20, lo: -3, hi: 5 }, low: { y0: 320, px: 8, lo: -10, hi: 10 }, grid: 'lgA', col: 'pur' } };
/* Moving parts: one time constant takes a second of a cycle of CYCLE_S seconds, then the motion repeats. path.fp carries
   charge dots, data-i the px of travel per unit of charge; circle.mv is a marker from data-a to data-b. */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_TRAVEL = 2;                     /* × data-i px: how far a dot goes before the current has died away */
const CYCLE_S = 7;                        /* s: length of one run, at one time constant per second */
const STILL_AT = 1;                       /* time constants: where the parts stand when motion is reduced */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check_c25b.py. */
const SHOWN = {
  s1: { R: 2000, C: 1e-4, V: 12, RL: 4, L: 0.8, Tc: 0.2, If: 3 },
  s3: { V0: 8, i0: -4e-3, s: -5, Tc: 0.2, slope8: -40, slope4: -20, guesses: [-2.5, -5, -10] },
  s5: { V0: 4, K: -8, Ks: [-12, -8, -4, 4], starts: [0, 4, 8, 16], v1: 9.06, trap: 16, R8: 8, I0: 1, KL: -2 },
  s7: { I: 3, R: 20, L: 0.5, I0: -1, sw: 4, Tc: 0.025, s: -40, K: -4, tz: 7.2e-3, slope0: 160, v0: 80, iR0: 4 },
  exit: { q1: -20, q2: 3, q3: 15, q4: 9.197 },
  exp: { e1: [4, 0, -8], e2: { s: -4, B: 10, K: -15, v: 4.48 }, e3: [0.368, 1.896, 2.264], e4: { s: -5, vp: 10, K: -6, v: 7.793 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const UNIT_RE = /\s*(v|volts?|a|amperes?|amps?|per second|\/s|1\/s|s⁻¹)$/i;   /* a unit typed after an answer, dropped */
const WS_KEY = 'ece2003-C25b-worksheet';  /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C25b_worksheet.txt';
const WS_HAND_IN = 'Upload it in Harvey before the first Week 13 class.';  /* hand-in rule (Doug, 29 Dec 2026) */
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Same shape', '1739, a letter', '1743, in print', 'This lecture'],
  s1: ['KVL, capacitor', 'One unknown', 'KVL, inductor', 'One form', 'Its name'],
  s2: ['The hard part', 'Source off', 'Source on', 'Add them', 'Is that all?'],
  s3: ['The equation', 'Guess', 'Substitute', 'Factor', 'One s works', 'No guess', 'The inductor'],
  s4: ['Try a constant', 'Put it in', 'What it means', 'The inductor'],
  s5: ['Many answers', 'Use the start', 'Solve for K', 'The trap', 'The inductor'],
  s6: ['The total', 'Natural and forced', 'Zero input', 'Zero state', 'Same curve'],
  s7: ['KCL', 'One unknown', 'Source off', 'Source on', 'Find K', 'Check it']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; a value that rounds to 0 shows as 0. */
function fz(x, dp) { return num(Math.abs(x) < 0.5 * Math.pow(10, -dp) ? 0 : x, dp); }
/** x at the fewest decimals (0 to dp) that show it exactly at dp. */
function fs(x, dp) { const r = +x.toFixed(dp); return fz(r, Number.isInteger(r) ? 0 : (Number.isInteger(r * 10) ? 1 : dp)); }
/** x in brackets when it is negative (for a printed product or sum). */
function br(x, dp) { return x < 0 ? '(' + fs(x, dp) + ')' : fs(x, dp); }
/** a e^(sup) V as page nodes; 0 V when a is 0. */
function times(a, sup) { return Math.abs(a) < ZERO_TOL ? ['0 V'] : [fz(a, 0) + 'e', H('sup', {}, sup), ' V']; }
/** The exponent st as printed: −t for s = −1, otherwise s t. */
function expo(s) { return s === -1 ? MINUS + 't' : fs(s, 1) + 't'; }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** The trial solution x = K e^(st) + B at time t (s). */
function trial(K, s, B, t) { return K * Math.exp(s * t) + B; }
/** Left side minus right side of T dx/dt + x = xf for the trial K e^(st) + B, at time t. */
function residual(K, s, B, T, xf, t) { return K * (T * s + 1) * Math.exp(s * t) + B - xf; }
/** Path data of y = f(t), n steps over [0, end], with screen X(t) and Y(y). */
function pathOf(f, n, end, X, Y) {
  let d = '';
  for (let k = 0; k <= n; k++) { const t = end * k / n; d += (k ? 'L' : 'M') + X(t).toFixed(1) + ',' + Y(f(t)).toFixed(1); }
  return d;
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
  const chips = CHIPS_OF[p].map(function (nm, i) {
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]);
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    restartMoves();
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player and the predict question. */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── MOVING PARTS ─────────────────────────────────────────────────────────────────────────────────
/* The shell calls place(t) each frame while motion is on (not under reduced motion, not after Freeze dots). Every part
   follows the same clock u, the time constants since the stage appeared, so the dots and the markers agree. */
const moves = { parts: [], now: 0, from: 0 };
/** Dots on path p, drawn just above it: each goes forward by data-i × DOT_TRAVEL × (1 − e^−u) px (backward if negative). */
function dotRun(p) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.insertBefore(S('circle', { r: DOT_R, 'class': 'f-pur cdot' }), p.nextSibling));
  return function (u) {
    const off = +p.dataset.i * DOT_TRAVEL * (1 - Math.exp(-u));
    dots.forEach(function (c, j) { const at = (((j + 0.5) * len / n + off) % len + len) % len, q = p.getPointAtLength(at); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  };
}
/** Marker c: rides its curve, data-dx px per time constant across and data-k px per unit up, and waits at data-m. */
function markerRun(c) {
  const d = c.dataset;
  return function (u) { const m = Math.min(u, +d.m); c.setAttribute('cx', (+d.x + m * +d.dx).toFixed(1)); c.setAttribute('cy', (+d.y - ((+d.a - +d.b) * Math.exp(-m) + +d.b) * +d.k).toFixed(1)); };
}
/** Put every moving part where it is u time constants after the start. */
function placeMoves(u) { moves.parts.forEach(function (f) { f(u); }); }
/** Start the motion again (a stage has just appeared); frozen parts stay where they are. */
function restartMoves() { moves.from = moves.now; if (motionOn && moves.parts.length) placeMoves(0); }
/** Find the moving parts of the markup and give them to the shell's clock. */
function movingParts() {
  [['path.fp', dotRun], ['circle.mv', markerRun]].forEach(function (q) { document.querySelectorAll(q[0]).forEach(function (e) { moves.parts.push(q[1](e)); }); });
  placeMoves(motionOn ? 0 : STILL_AT);
  tickers.push({ place: function (t) { if (!moves.now) moves.from = t; moves.now = t; placeMoves((t - moves.from) % CYCLE_S); } });
}
// ── END MOVING PARTS ─────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN BOXES ──────────────────────────────────────────────────────────────────────────────
/** Slide 1: sort the four equations; each answer says why. */
function sortTask() {
  document.querySelectorAll('ol.sort button').forEach(function (b) {
    b.onclick = function () {
      const q = +b.dataset.q, right = SORT[q][0] === b.dataset.a, fb = $('sortfb' + q);
      document.querySelectorAll('ol.sort button[data-q="' + q + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      fb.className = 'fb ' + (right ? 'ok' : 'no');
      fb.textContent = right ? '✓ ' + SORT[q][1] : '✗ ' + SORT[q][2];
    };
  });
}
/** Slide 3 (the approved mockup, its text and one-decimal numbers): the guess 8e^(st) with its slope field, and the left side 8(RCs + 1)e^(st). */
function try3() {
  const sl = $('aS'), T = TRY3;
  /** Redraw both curves and the three output lines for the slider's s. */
  function draw() {
    const s = +sl.value, c = T.RC * s + 1, zero = Math.abs(c) < ZERO_TOL;
    putText('aSv', fz(s, 1)); sl.setAttribute('aria-valuetext', fz(s, 1) + ' per second');
    $('la1').setAttribute('d', pathOf(function (t) { return T.K * Math.exp(s * t); }, T.n, 1, function (t) { return T.x0 + T.pxs * t; }, function (v) { return T.y0 - v * T.pxv; }));
    $('la2').setAttribute('d', pathOf(function (t) { return T.K * c * Math.exp(s * t); }, T.n, 1, function (t) { return T.xr + T.pxs * t; }, function (v) { return T.y0 - (v - T.lmin) * T.pxl; }));
    setKids($('aOut'), [H('span', {}, ['RCs + 1 = (0.2)(' + fz(s, 1) + ') + 1 = ' + fz(c, 1)]), H('br', {}),
      H('span', {}, ['Left side at t = 0: ' + fz(T.K * c, 1) + ' V']), H('br', {}),
      H('b', {}, [zero ? 'Zero at every instant. This s is the solution.' : 'Not zero, so this guess is not a solution. The curve is too ' + (s > -1 / T.RC ? 'slow.' : 'fast.')])]);
  }
  sl.addEventListener('input', draw);
  draw();
}
/** Slide 4: the left side, a constant v_p, against the right side 12 V. */
function try4() {
  const sl = $('bB'), T = TRY4;
  /** Redraw the left side and the verdict for the slider's v_p (B here). */
  function draw() {
    const B = +sl.value, y = (T.y0 - B * T.pxv).toFixed(1);
    putText('bBv', fs(B, 1) + ' V'); sl.setAttribute('aria-valuetext', fs(B, 1) + ' volts');
    $('bBl').setAttribute('d', 'M' + T.x0 + ',' + y + ' H' + T.x1);
    setKids($('bBout'), [H('span', {}, ['Left side: (0.2 s) × 0 + ' + fs(B, 1) + ' V = ' + fs(B, 1) + ' V. Right side: 12 V.']), H('br', {}),
      H('b', {}, B === T.VA ? ['They meet: v', H('sub', {}, ['p']), ' = 12 V is the particular solution.'] : ['Not equal: v', H('sub', {}, ['p']), ' is too ' + (B < T.VA ? 'small.' : 'large.')])]);
  }
  sl.addEventListener('input', draw);
  draw();
}
/** Slide 6: the five parts of v_C for the sliders' V_0 and V_A, and which of them the last move changed. */
function try6() {
  const a = $('zV0'), b = $('zVA'), T = TRY6, last = { V0: +a.value, VA: +b.value };
  const X = function (t) { return T.x0 + T.pxs * t; }, Y = function (v) { return T.y0 - v * T.pxv; }, e = function (t) { return Math.exp(-t / T.Tc); };
  /** Redraw the five curves; moved names the slider just moved (or none). */
  function draw(moved) {
    const V0 = +a.value, VA = +b.value;
    putText('zV0v', fz(V0, 0) + ' V'); a.setAttribute('aria-valuetext', fz(V0, 0) + ' volts');
    putText('zVAv', fz(VA, 0) + ' V'); b.setAttribute('aria-valuetext', fz(VA, 0) + ' volts');
    $('zT').setAttribute('d', pathOf(function (t) { return (V0 - VA) * e(t) + VA; }, T.n, T.end, X, Y));
    $('zN').setAttribute('d', pathOf(function (t) { return (V0 - VA) * e(t); }, T.n, T.end, X, Y));
    $('zF').setAttribute('d', 'M' + X(0).toFixed(1) + ',' + Y(VA).toFixed(1) + ' H' + X(T.end).toFixed(1));
    $('zI').setAttribute('d', pathOf(function (t) { return V0 * e(t); }, T.n, T.end, X, Y));
    $('zS').setAttribute('d', pathOf(function (t) { return VA * (1 - e(t)); }, T.n, T.end, X, Y));
    const kids = [H('span', {}, ['natural '].concat(times(V0 - VA, [MINUS + '5t']), ['; forced ' + fz(VA, 0) + ' V'])), H('br', {}),
      H('span', {}, ['zero-input '].concat(times(V0, [MINUS + '5t']), ['; zero-state '], VA ? [fz(VA, 0) + '(1 ' + MINUS + ' e', H('sup', {}, [MINUS + '5t']), ') V'] : ['0 V']))];
    if (moved) kids.push(H('br', {}), H('b', {}, moved === 'V0' ? ['You moved V', H('sub', {}, ['0']), ': the zero-input and natural parts changed; zero-state and forced did not.']
      : ['You moved V', H('sub', {}, ['A']), ': the zero-state, natural and forced parts changed; zero-input did not.']));
    setKids($('zOut'), kids);
  }
  [[a, 'V0'], [b, 'VA']].forEach(function (q) { q[0].addEventListener('input', function () { draw(+q[0].value !== last[q[1]] ? q[1] : ''); last[q[1]] = +q[0].value; }); });
  draw('');
}
// ── END YOUR TURN BOXES ──────────────────────────────────────────────────────────────────────────

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────────
/** Judge the text v against the right number a: 'ok', 'no' or 'nan' (not a number). A unit after the number is allowed. */
function judge(v, a) {
  const s = v.trim().replace(MINUS, '-').replace(UNIT_RE, '');
  if (!NUM_RE.test(s)) return 'nan';
  return Math.abs(parseFloat(s) - a) <= EXIT_TOL * Math.abs(a) + 1e-9 ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket: a wrong answer names the slide to look at again. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    const wrong = [];
    boxes.forEach(function (el, k) {
      const r = judge(el.value, +el.dataset.ans);
      if (r === 'ok') ok++; else wrong.push(k + 1);
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.' + (wrong.length ? ' Look again at ' + (wrong.length > 1 ? 'items ' : 'item ') + wrong.join(', ') + '.' : '');
  };
}
/** Experiments 1 to 3: Check judges the table (numbers within EXIT_TOL, yes or no), then Show the answers can open. */
function tableChecks() {
  document.querySelectorAll('.xchk').forEach(function (b) {
    const e = b.dataset.x, xp = $('xp' + e), show = xp.querySelector('.xshow');
    b.onclick = function () {
      const cells = Array.prototype.slice.call(xp.querySelectorAll('.dt input')), bad = cells.filter(function (c) {
        return c.dataset.w ? c.value.trim().toLowerCase() !== c.dataset.w : judge(c.value, +c.dataset.y) !== 'ok';
      });
      cells.forEach(function (c) { c.classList.toggle('bad', bad.indexOf(c) >= 0); });
      putText('xr' + e, !bad.length ? '✓ Every box is right.' : bad.length + ' of ' + cells.length + ' boxes are not right yet (ringed). Show the answers is now open.');
      show.disabled = false;
    };
    show.onclick = function () { const a = $('xa' + e); a.hidden = !a.hidden; show.setAttribute('aria-expanded', !a.hidden); };
  });
}
/** Experiment 4: Check, Hint and Show solution (which opens after the first Check). */
function yourTurnCheck() {
  $('ychk').onclick = function () {
    const bad = [['y1', 's'], ['y2', 'the particular solution'], ['y3', 'K'], ['y4', 'v at 0.2 s']].filter(function (q) { const e = $(q[0]); return judge(e.value, +e.dataset.y) !== 'ok'; }).map(function (q) { return q[1]; });
    putText('yres', !bad.length ? '✓ All four right.' : bad.length === 4 ? 'Not yet. Start with KCL at the top node.' : 'Check ' + bad.join(' and ') + ' again.');
    $('ysol').disabled = false;
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Build the solution: choose a circuit, set s, x_p and K in x = K e^(st) + x_p (x_p is the field B here); the page draws x and,
   below it, the left side of the equation minus the right side, on the scale of the circuit's unit. Equation indicator: that
   difference is zero for every t. Start indicator: K + x_p = x(0). A curve that leaves its plot is cut at the edge, and the
   page says so. */
const LAB = Object.assign({}, LAB_DEF);
/** The sliders: element id, field, readout id, decimals, unit as printed and as spoken (null: the circuit's unit). */
const SLIDERS = [['ls', 's', 'vls', 1, ' per second', ' per second'], ['lB', 'B', 'vlB', 1, null, null], ['lK', 'K', 'vlK', 1, null, null], ['lt0', 't', 'vlt', 2, ' s', ' seconds']];
/** Clip v to the plot P; note in flag.out when it had to. */
function clipTo(P, v, flag) { if (v > P.hi || v < P.lo) { flag.out = true; return Math.max(P.lo, Math.min(P.hi, v)); } return v; }
/** Draw the lab: readouts, the two curves, the final value, the time marker, the indicators and the live equations. */
function labDraw() {
  const c = LAB_CIRC[LAB.c], s = LAB.s, B = LAB.B, K = LAB.K, t = LAB.t, u = ' ' + c.u, P = LAB_SCALE[c.u], top = P.top, low = P.low;
  const X = function (tt) { return LAB_X + LAB_PXS * tt; };
  const Yt = function (v) { return top.y0 - v * top.px; }, Yd = function (v) { return low.y0 - v * low.px; };
  Object.keys(LAB_SCALE).forEach(function (k) { $(LAB_SCALE[k].grid).classList.toggle('gone', k !== c.u); });
  $('lc').setAttribute('class', 's-' + P.col + ' w4'); $('lp').setAttribute('class', 'f-' + P.col); $('lkx').className = 'k k-' + P.col;
  const topOut = { out: false }, lowOut = { out: false };
  SLIDERS.forEach(function (q) { const x = fs(LAB[q[1]], q[3]); putText(q[2], x + (q[4] || u)); $(q[0]).setAttribute('aria-valuetext', x + (q[5] || ' ' + c.un)); });
  $('lc').setAttribute('d', pathOf(function (tt) { return clipTo(top, trial(K, s, B, tt), topOut); }, LAB_N, 1, X, Yt));
  $('ld').setAttribute('d', pathOf(function (tt) { return clipTo(low, residual(K, s, B, c.T, c.xf, tt), lowOut); }, LAB_N, 1, X, Yd));
  $('lf').setAttribute('d', 'M' + X(0) + ',' + Yt(c.xf).toFixed(1) + ' H' + X(1));
  ['lt', 'lt2'].forEach(function (id) { const e = $(id); e.setAttribute('x1', X(t).toFixed(1)); e.setAttribute('x2', X(t).toFixed(1)); });
  const x = trial(K, s, B, t), r = residual(K, s, B, c.T, c.xf, t);
  $('lp').setAttribute('cx', X(t).toFixed(1)); $('lp').setAttribute('cy', Yt(clipTo(top, x, { out: false })).toFixed(1));
  const solves = Math.abs(K * (c.T * s + 1)) < ZERO_TOL && Math.abs(B - c.xf) < ZERO_TOL, starts = Math.abs(K + B - c.x0) < ZERO_TOL;
  $('lamp1').classList.toggle('on', solves); $('lamp2').classList.toggle('on', starts); $('leq').classList.toggle('done', solves && starts);
  putText('lamp1d', solves ? 'on' : 'off'); putText('lamp2d', starts ? 'on' : 'off');
  putText('lamp1t', (solves ? 'Solves the equation' : 'Does not solve the equation') + ' (left minus right is ' + (solves ? 'zero for every t)' : 'not zero for every t)'));
  putText('lamp2t', (starts ? 'Starts right' : 'Does not start right') + ': K + xₚ = ' + fs(K + B, 1) + u + ', x(0) = ' + fs(c.x0, 0) + u);
  putText('lnote', solves && starts ? 'Both indicators on: this is the answer.' : solves && Math.abs(K) < ZERO_TOL ? 'K = 0 with xₚ at the final value also solves the equation: it is the particular solution alone. Only the start picks K.'
    : 'K = 0 with the right xₚ also solves the equation: the start is what picks K.');
  putText('lcdesc', 'Circuit ' + 'ABCD'[LAB.c] + ': ' + c.d + '; x(0) = ' + fs(c.x0, 0) + u + '.');
  setKids($('leqn'), [H('b', {}, ['(' + fs(c.T, 2) + ' s) d' + c.q + '/dt + ' + c.q + ' = ' + fs(c.xf, 0) + u]), ' (T', H('sub', {}, ['C']), ' = ' + fs(c.T, 2) + ' s)']);
  putText('lyt', 'your x(t) = ' + c.q + '(t), ' + c.un);
  putText('ldt', 'left side minus right side, ' + c.un);
  putText('lxv', fz(x, DP) + u); putText('ldv', fz(r, DP) + u);
  const w = $('lwarn'), parts = [];
  if (topOut.out) parts.push('your x(t) leaves the plot (' + fz(top.lo, 0) + ' to ' + top.hi + u + ')');
  if (lowOut.out) parts.push('the difference leaves its plot (' + fz(low.lo, 0) + ' to ' + low.hi + u + ')');
  w.hidden = !parts.length;
  w.textContent = parts.length ? 'Cut at the edge: ' + parts.join('; ') + '. The values in the table are not cut.' : '';
  setKids($('leq'), [H('span', { 'class': 'eq' }, ['x = Ke', H('sup', {}, ['st']), ' + x', H('sub', {}, ['p']), ' = ' + br(K, 1) + 'e', H('sup', {}, [expo(s)]), ' + ' + br(B, 1) + u]),
    H('span', { 'class': 'eq' }, ['left ' + MINUS + ' right = K(T', H('sub', {}, ['C']), 's + 1)e', H('sup', {}, ['st']), ' + x', H('sub', {}, ['p']), ' ' + MINUS + ' x', H('sub', {}, ['final']),
      ' = ' + br(K, 1) + '(' + fs(c.T * s + 1, 3) + ')e', H('sup', {}, [expo(s)]), ' + ' + br(B - c.xf, 1) + u]),
    H('span', { 'class': 'eq' }, ['at t = ' + fs(t, 2) + ' s: x = ' + fz(x, DP) + u + ', left ' + MINUS + ' right = ' + fz(r, DP) + u])]);
  $('flab').setAttribute('aria-label', 'Your trial solution x = ' + fs(K, 1) + ' e to the ' + fs(s, 1) + ' t plus ' + fs(B, 1) + u + ' for circuit ' + 'ABCD'[LAB.c] + ', and the left side of its equation minus the right side. '
    + (solves ? 'It solves the equation' : 'It does not solve the equation') + (starts ? ' and starts right.' : ' and does not start right.'));
}
/** Build the lab: the circuit buttons and the four sliders. */
function lab() {
  const btns = document.querySelectorAll('#lcirc button');
  /** Press circuit k's button. */
  function press(k) { btns.forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.c === k); }); }
  btns.forEach(function (b) { b.onclick = function () { LAB.c = +b.dataset.c; press(LAB.c); labDraw(); }; });
  press(LAB.c);
  SLIDERS.forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and every experiment box (data-k), kept in this browser under WS_KEY and exported as a text file that
   students upload in Harvey before the first Week 13 class. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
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
  const lines = ['ECE 2003 · Solving the First-Order Differential Equation ' + LECTURE_VERSION + ' · Experiments', '',
    'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, 'Hand in: upload this file in Harvey before the first Week 13 class.', ''];
  document.querySelectorAll('#experiments .xp').forEach(function (x) {
    lines.push(x.querySelector('b').textContent);
    const heads = Array.prototype.map.call(x.querySelectorAll('th'), function (h) { return h.textContent; });
    if (heads.length) lines.push(heads.join('\t'));
    x.querySelectorAll('.dt tr').forEach(function (tr) {
      const boxes = tr.querySelectorAll('input');
      if (boxes.length) lines.push([tr.cells[0].textContent].concat(Array.prototype.map.call(boxes, function (b) { return b.value; })).join('\t'));
    });
    x.querySelectorAll('label input').forEach(function (b) { lines.push(b.getAttribute('aria-label') + ': ' + b.value); });
    x.querySelectorAll('textarea').forEach(function (b) { lines.push(b.getAttribute('aria-label') + ' ' + b.value); });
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
    note.textContent = 'Exported to ' + WS_FILE + '. ' + WS_HAND_IN;
  };
}
// ── END WORKSHEET ────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const need = function (what, list) { list.forEach(function (q) { if (!at(q[0], q[1], q[2])) throw new Error(what + ' disagrees with the model: ' + q[0] + ', shown ' + q[1]); }); };
  const a = SHOWN.s1, T = a.R * a.C;
  need('slide 1', [[T, a.Tc, 9], [a.L / a.RL, a.Tc, 9], [a.V / a.RL, a.If, 9]]);
  const b = SHOWN.s3;
  need('slide 3', [[-1 / T, b.s, 9], [-b.V0 / a.R, b.i0, 9], [-8 / T, b.slope8, 9], [-4 / T, b.slope4, 9], [residual(8, b.guesses[1], 0, T, 0, 0), 0, 9],
    [residual(8, b.guesses[0], 0, T, 0, 0), 4, 9], [residual(8, b.guesses[2], 0, T, 0, 0), -8, 9]]);
  const c = SHOWN.s5;
  need('slide 5', [[c.V0 - a.V, c.K, 9], [trial(c.K, b.s, a.V, b.Tc), c.v1, 2], [trial(c.V0, b.s, a.V, 0), c.trap, 9], [a.V / (a.RL + c.R8), c.I0, 9], [c.I0 - a.If, c.KL, 9]].concat(c.Ks.map(function (K, k) { return [K + a.V, c.starts[k], 9]; })));
  const d = SHOWN.s7, Td = d.L / d.R;
  need('slide 7', [[Td, d.Tc, 9], [-1 / Td, d.s, 9], [d.I0 - d.I, d.K, 9], [Td * Math.log(-d.K / d.I), d.tz, 4], [-d.K / Td, d.slope0, 9], [d.L * d.slope0, d.v0, 9], [d.v0 / d.R, d.iR0, 9], [d.iR0 + d.I0, d.I, 9], [d.I - d.I0, d.sw, 9]]);
  const x = SHOWN.exit;
  need('exit ticket', [[-1 / 0.05, x.q1, 9], [18 / 6, x.q2, 9], [25 - 10, x.q3, 9], [25 * Math.exp(-1), x.q4, 3]]);
  const X = SHOWN.exp, A = LAB_CIRC[0], B2 = LAB_CIRC[1], C2 = LAB_CIRC[2];
  need('experiment 1', [-2.5, -5, -10].map(function (s, k) { return [residual(8, s, 12, A.T, A.xf, 0), X.e1[k], 9]; }));
  need('experiment 2', [[-1 / B2.T, X.e2.s, 9], [B2.xf, X.e2.B, 9], [B2.x0 - B2.xf, X.e2.K, 9], [trial(X.e2.K, X.e2.s, X.e2.B, 0.25), X.e2.v, 2]]);
  need('experiment 3', [[trial(C2.x0, -5, 0, 0.2), X.e3[0], 3], [trial(-C2.xf, -5, C2.xf, 0.2), X.e3[1], 3], [trial(C2.x0 - C2.xf, -5, C2.xf, 0.2), X.e3[2], 3]]);
  const y = X.e4, Ty = 5000 * 40e-6;
  need('experiment 4', [[-1 / Ty, y.s, 9], [0.002 * 5000, y.vp, 9], [4 - y.vp, y.K, 9], [trial(y.K, y.s, y.vp, 0.2), y.v, 3]]);
  need('lab answers', LAB_CIRC.map(function (q) { return [residual(q.K, q.s, q.B, q.T, q.xf, 0.3) + Math.abs(q.K + q.B - q.x0), 0, 9]; }));
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); movingParts(); sortTask(); try3(); try4(); try6(); exitCheck(); lab(); tableChecks(); yourTurnCheck(); worksheet();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
