/* C28 INVERSE LAPLACE BY PARTIAL FRACTIONS v1.0.0 (C28_InverseLaplace/lecture.js)
   The page "C28 Inverse Laplace by Partial Fractions" slide mockups (C28_Inverse_Laplace_by_Partial_Fractions_v1.0.0_
   mockups.html, 178,442 bytes, SHA-256 815c74cb…33f5ad): the opening (from F(s) back to f(t): C25's capacitor voltage
   split by cover-up, the five steps, divide first when improper), five teaching slides (slide 1 factor D(s), slide 2
   simple poles by cover-up, slide 3 a repeated pole, slide 4 a complex pair, slide 5 checks by the initial and final
   value theorems and C26's current recovered), the summary with a checked exit ticket, the partial-fraction lab and four
   experiments with a worksheet. The first release of C28 (v1.0.0). The page markup is C28_InverseLaplace/body.html; this
   script runs each player and its staged parts, expands and plots the lab and keeps the worksheet. Built on shell v05
   (its players) and core v2 (its DOM helpers), as C22 and C27. The page has no charge dots, so no Freeze dots button.
   Model: F(s) = N(s)/D(s) with real coefficients and D(s) monic. A factor (s + p) is a pole at s = −p; a simple pole's
   coefficient is (s + p)F(s) at s = −p; a pole twice needs one term per power; a complex pair keeps its quadratic. Every
   time function carries u(t) (one-sided functions: we look at what happens after t = 0). The lab: D(s) a monic cubic from the chosen poles (p in Np/s for a
   factor (s + p); α in Np/s and β in rad/s for a pair −α ± jβ) and N(s) = n₃s³ + n₂s² + n₁s + n₀; time t in s.
   Sign conventions: a pole at s = −p with p > 0 lies in the left half-plane and its term decays; a current arrow enters
   the + terminal of its capacitor or inductor (the passive sign convention), so C26's discharge current is negative. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a readout (the page's f3) */
const SHOW_ZERO = 5e-10;                  /* a readout smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const TINY = 1e-12;                       /* a step test smaller than this counts as 0 */
/* Numbers the slides show, checked against the model in checkModel and by the independent check. */
const SHOWN = {
  rc: { top: [4, 60], a: 5, K1: 12, K2: -8 },                                                    /* opening and predict: V(s) = (4s + 60)/(s(s + 5)); 1/s; V */
  open: { D: [1, 6, 11, 6], rem: [-6, -11, -6] },                                                /* s³ over (s + 1)(s + 2)(s + 3): 1 − (6s² + 11s + 6)/D */
  s1: { simple: [5, 6, 2, 3, 1], rep: [4, 4, 2, 0], cplx: [4, 13, 2, 3, -36] },                  /* b, c, the poles' −values or α and β, Δ */
  s2: { n1: 10, p: [1, 2, 3], K: [-5, 20, -15] },
  s3: { N: [1, 0, 2, 6], A: 2, B: -1.5, C: -3.25, D: 2.25, at: [3, 5, -2, 1] },                  /* N, N′, D, D′ of (s + 1)²F(s) at s = −1 */
  s4: { n0: 60, p: 1, q: [4, 13], A: 6, B: -6, C: -18, alpha: 2, beta: 3, Ks: -2, T: 2.09 },     /* Np/s, rad/s, s */
  s5: { f0: [0, 1, 0], finf: [0, 2, 0], slip: 30, alpha: 5000, wd: 31225, wd2: 975e6, amp: -0.320, slope: -1e4 },   /* C26: Np/s, rad/s, (rad/s)², A, A/s */
  rlc: { R: 10, L: 1e-3, C: 1e-6, V0: 10, I0: 0 },                                               /* Ω, H, F, V, A */
  exit: { q1: 4, q2: 1.10, q3: 2, q4: 2 },                                                       /* A, no unit, V, no unit */
  exp: { e1: [-3.33, 10, -6.67], e2a: [-10, 20, -10], e2b: [-50, 57.9, -7.89], e3: [-0.5, 8, -13.5], e4: [6, -6, -2] }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C28-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C28_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Rich text (the page's rich()): _x or _{..} a subscript, ^x or ^{..} a superscript, \f{num}{den} a stacked fraction
   (in a figure, num/den). SVG sub- and superscripts drop or rise this far (user units) at these sizes. */
const FIG_SUB_DY = 4, FIG_SUP_DY = 7, FIG_SUB_FS = '85%', FIG_SUP_FS = '72%';
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['A ratio', 'Split it', 'Back to C25', 'The plan'],
  s1: ['The poles', 'Δ > 0', 'Δ = 0', 'Δ < 0', 'The circuit link'],
  s2: ['One term per pole', 'Why it works', 'A', 'B and C', 'A check', 'Back to time'],
  s3: ['One term per power', 'Cover-up', 'The catch', 'One derivative', 'Or match', 'Back to time'],
  s4: ['Keep the quadratic', 'A', 'B and C', 'The square', 'Shape the top', 'Back to time'],
  s5: ['Initial value', 'Final value', 'Catch a slip', 'C26’s current', 'It checks']
};
/* Lab: the time plot and the s-plane (SVG user units), and which sliders each pole pattern uses. */
const T_MAX = 6;                          /* s, right end of the time plot */
const TP = { x0: 78, y0: 250, w: 552, h: 205 };   /* time plot frame: left, bottom (origin), width, height (left margin holds a six-character tick label) */
const TITLE_DY = 8, IMPL_DX = 80;          /* the value-axis title above the frame; the impulse's label on that row, this far right of the frame */
const SP = { x0: 70, y0: 276, w: 540, h: 250, sa: -7, sb: 2, wa: -7, wb: 7 };   /* s-plane frame, and its range: σ in Np/s, jω in rad/s */
const SP_SIG_STEP = 2, SP_W_STEP = 3;     /* s-plane tick steps: Np/s along σ (from −6), rad/s along jω */
const N_T = 480;                          /* samples on the time curve */
const N_STEP = 4;                         /* about this many value-axis steps */
const NICE = [1, 2, 2.5, 5, 10];          /* a value-axis step is one of these times a power of ten */
const IMP_DX = 10;                        /* the impulse arrow is drawn this far right of the value axis so the two arrows do not merge */
const IMP_INSET = 14;
const IMP_ROOM = 0.4;                     /* the value axis reaches at least this fraction of its span past 0 on the impulse's side */                      /* the impulse arrow's tip stops this far inside the plot */
const CLIP_PAD = 4;                       /* the curve is held this far beyond the plot frame */
const AX_OVER = 16, SP_AX_OVER = 14;      /* axis arrows run this far past the frame (time plot, s-plane) */
const TICK = 6, SP_TICK = 5;              /* tick lengths */
const TICK_LX = 10, TICK_LY = 5, T_LABEL_DY = 26, AXIS_TITLE_DY = 44;   /* tick label offsets and the time-axis title drop (clear of the axis arrowhead) */
const SP_TITLE_DY = 14, SP_TITLE_DX = 13, SP_TOP_DY = 2;   /* s-plane axis titles: σ above its axis, jω right of its axis, clear of the arrowheads */
const SP_TICK_DY = 29, SP_TICK_DY2 = 42, SP_TICK_DY3 = 58, SP_TICK_UP = 10, SP_TICK_DX = 15;   /* s-plane σ tick labels below the axis (lower still if a pole's cross is there), jω labels right of it */
const POLE_R = 7, ZERO_R = 10;            /* half-width of a pole's cross; radius of the ○ of a zero that cancels a pole */
const NLAB_DX = 10, NLAB_DY = 22, NLAB_UP = 12, NLAB_FAR = 16;   /* a pole's "×2" mark, from the pole (below it, or above it) */
const LAB_GAP = 2;                        /* SVG units kept clear around every s-plane label */
const OUTSIDE_COST = 1e6;                 /* placement cost per SVG unit of a label outside its figure (always worse than any overlap) */
const OFF = -400;                         /* SVG x: where an unused label is parked, outside the figure */
const EPS = 1e-9;                         /* two poles closer than this count as one; a coefficient below it prints as absent */
const ZTOL = 1e-7;                        /* a remainder value or coefficient below ZTOL·(1 + largest |n|) counts as zero (a cancellation) */
const USES = { s: ['r1', 'r2', 'r3'], r: ['r1', 'r2'], c: ['r1', 'al', 'be'] };   /* which pole sliders each pattern uses */
const NUMS = ['n3', 'n2', 'n1', 'n0'];    /* numerator sliders, highest power first */
const POLE_IDS = ['r1', 'r2', 'r3'];
const ALL_IDS = ['pat', 'r1', 'r2', 'r3', 'al', 'be', 'n3', 'n2', 'n1', 'n0'];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A readout to SIG significant figures (the page's f3): ∞ when not finite, 0 below SHOW_ZERO, true minus, no "-0". */
function f3(x) {
  if (!isFinite(x)) return '∞';
  if (Math.abs(x) < SHOW_ZERO) return '0';
  return String(+x.toPrecision(SIG)).replace('-', MINUS);
}
/** The group of t that starts at j: {..} as written, or (for a subscript) a run of letters and digits, else one character. */
function richGroup(t, j, sub) {
  if (t[j] === '{') {
    let d = 1, k = j + 1;
    while (d && k < t.length) { if (t[k] === '{') d++; else if (t[k] === '}') d--; k++; }
    return [t.slice(j + 1, k - 1), k];
  }
  const m = sub ? /^[A-Za-z0-9]+/.exec(t.slice(j)) : null;
  return m ? [m[0], j + m[0].length] : [t[j], j + 1];
}
/** Text t split into runs [kind, text] or ['f', num, den]: '' plain, '_' subscript, '^' superscript, 'f' fraction. */
function richRuns(t) {
  const out = [];
  let i = 0, buf = '';
  while (i < t.length) {
    if (t.startsWith('\\f{', i)) {
      if (buf) { out.push(['', buf]); buf = ''; }
      const a = richGroup(t, i + 2, false), b = richGroup(t, a[1], false);
      out.push(['f', a[0], b[0]]); i = b[1]; continue;
    }
    const c = t[i];
    if ((c === '_' || c === '^') && i + 1 < t.length) {
      if (buf) { out.push(['', buf]); buf = ''; }
      const g = richGroup(t, i + 1, c === '_');
      out.push([c, g[0]]); i = g[1]; continue;
    }
    buf += c; i++;
  }
  if (buf) out.push(['', buf]);
  return out;
}
/** Fill element el (HTML or SVG) with rich text t (DOM nodes only; no markup is parsed). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  richRuns(t).forEach(function (r) {
    if (r[0] === '') { kids.push(document.createTextNode(r[1])); return; }
    if (svg) {
      const up = r[0] === '^';
      kids.push(S('tspan', { dy: up ? -FIG_SUP_DY : FIG_SUB_DY, 'font-size': up ? FIG_SUP_FS : FIG_SUB_FS }, [r[0] === 'f' ? r[1] + '/' + r[2] : r[1]]),
        S('tspan', { dy: up ? FIG_SUP_DY : -FIG_SUB_DY }, ['\u200b']));
      return;
    }
    if (r[0] === 'f') {
      const n = H('span', { 'class': 'nu' }), d = H('span', { 'class': 'de' });
      rich(n, r[1]); rich(d, r[2]);
      kids.push(H('span', { 'class': 'fr' }, [n, d]));
      return;
    }
    kids.push(H(r[0] === '_' ? 'sub' : 'sup', {}, [r[1]]));
  });
  setKids(el, kids);
}
/** An element tag holding rich text t, with class cls. */
function el(tag, t, cls) { const e = H(tag, { 'class': cls || null }); rich(e, t); return e; }
/** A value-axis step for a span of about N_STEP steps: 1, 2, 2.5, 5 or 10 times a power of ten. */
function niceStep(span) {
  const raw = span / N_STEP, p = Math.pow(10, Math.floor(Math.log10(raw)));
  return NICE.find(function (k) { return k * p >= raw - TINY; }) * p;
}
/** An SVG text element at x, y with class cls, anchor and content t (plain). */
function svgText(x, y, cls, anchor, t) { return S('text', { x: x, y: y, 'class': cls, 'text-anchor': anchor || 'start' }, [String(t)]); }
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
  const chips = CHIPS[p].map(function (nm, i) {
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm });
    rich(b, (i + 1) + ' ' + nm);
    return b;
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (factor D(s)), slide 2 (simple poles), slide 3 (a repeated pole), slide 4 (a complex pair)
    and slide 5 (the checks). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= EXIT_TOL * Math.abs(a) ? 'ok' : 'no';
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
/* F(s) = N(s)/D(s) with a monic cubic D(s) built from the chosen poles. Polynomials are coefficient arrays, highest power
   first. Inside labModel a pole is its s value (a factor (s − pole)); the sliders set p, a factor (s + p), so labDraw
   hands labModel the values −p. An improper F(s) (n₃ ≠ 0) is divided once: F = n₃ + R(s)/D(s), and n₃ becomes n₃δ(t).
   Simple poles by cover-up; a repeated pole by cover-up and one derivative; a complex pair by cover-up for the real pole
   and matching for Bs + C, then the square completed (slides 2 to 4). The initial value theorem is checked on the
   proper part, the final value theorem on the poles that remain after any cancellation (slide 5). */
/** The product of polynomials a and b. */
function pmul(a, b) {
  const o = new Array(a.length + b.length - 1).fill(0);
  a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] += x * y; }); });
  return o;
}
/** Polynomial a at x (Horner). */
function pev(a, x) { return a.reduce(function (s, c) { return s * x + c; }, 0); }
/** The derivative of polynomial a. */
function pder(a) { return a.slice(0, -1).map(function (c, i) { return c * (a.length - 1 - i); }); }
/** Polynomial a as rich text: "s^3 + 2s + 6" ("0" when every coefficient is 0). */
function ptxt(a) {
  let out = '';
  const n = a.length - 1;
  a.forEach(function (c, i) {
    const k = n - i;
    if (Math.abs(c) < EPS) return;
    const m = Math.abs(c), cs = (k > 0 && Math.abs(m - 1) < EPS) ? '' : f3(m), pw = k === 0 ? '' : (k === 1 ? 's' : 's^' + k);
    out += (out ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + cs + pw;
  });
  return out || '0';
}
/** f(t) as one-sided text: an impulse stays outside, the rest is written [ … ] u(t); "0" if nothing is left.
    ft starts with the impulse text when imp ≠ 0. */
function uText(ft, imp) {
  const d = imp ? deltaText(imp) : '', rest = ft.slice(d.length).replace(/^ \+ /, '').replace(/^ − /, '−');
  return rest ? (d ? d + ' + ' : '') + '[' + rest + '] u(t)' : (d || '0');
}
/** K δ(t) as text ("δ(t)" when K = 1, "−δ(t)" when K = −1). */
function deltaText(K) { return (Math.abs(K - 1) < EPS ? '' : (Math.abs(K + 1) < EPS ? '−' : f3(K))) + 'δ(t)'; }
/** The factor (s − pole) as text: "s + 2", "s", "s − 1". */
function fac(p) { return Math.abs(p) < EPS ? 's' : 's' + (p < 0 ? ' + ' : ' − ') + f3(Math.abs(p)); }
/** e^{pt} as rich text ('' when p = 0; the rate left out when it is 1). */
function expText(p) { return Math.abs(p) < EPS ? '' : 'e^{' + (p < 0 ? '−' : '') + (Math.abs(Math.abs(p) - 1) < EPS ? '' : f3(Math.abs(p))) + 't}'; }
/** One signed term "± K·body" (the first without a leading +; K = ±1 left out before a body). */
function term(K, body, first) {
  const m = Math.abs(K), k = (body && Math.abs(m - 1) < EPS) ? '' : f3(m);
  return (first ? (K < 0 ? '−' : '') : (K < 0 ? ' − ' : ' + ')) + k + body;
}
/** Everything the readout and plots need for pole pattern pat ('s', 'r' or 'c'), poles p1, p2, p3 (s values), a pair
    −al ± j·be and numerator N: the terms, f(t), the poles, cancellations, the two theorems and the warnings. */
function labModel(pat, p1, p2, p3, al, be, N) {
  const md = { terms: [], f: null, imp: 0, poles: [], warn: [], ok: true, ivt: null, fvt: null, f0: null, cancel: [], live: [], tol: 0 };
  let D;
  if (pat === 's') { D = pmul(pmul([1, -p1], [1, -p2]), [1, -p3]); md.Dtxt = '(' + fac(p1) + ')(' + fac(p2) + ')(' + fac(p3) + ')'; md.poles = [[p1, 0], [p2, 0], [p3, 0]]; }
  if (pat === 'r') { D = pmul(pmul([1, -p1], [1, -p1]), [1, -p2]); md.Dtxt = '(' + fac(p1) + ')^2(' + fac(p2) + ')'; md.poles = [[p1, 0], [p1, 0], [p2, 0]]; }
  if (pat === 'c') { const q0 = [1, 2 * al, al * al + be * be]; D = pmul([1, -p1], q0); md.Dtxt = '(' + fac(p1) + ')(' + ptxt(q0) + ')'; md.poles = [[p1, 0], [-al, be], [-al, -be]]; }
  /* improper: N has degree 3 = degree D, so divide once: N = n3·D + R */
  let R = N.slice();
  if (Math.abs(N[0]) > EPS) {
    md.imp = N[0];
    R = N.map(function (c, i) { return c - N[0] * D[i]; });
    md.warn.push('Improper: N(s) has the same degree as D(s). Divide first: F(s) = ' + f3(N[0]) + ' + \\f{R(s)}{D(s)}, with R(s) = ' + ptxt(R.slice(1)) + '. The ' + f3(N[0]) + ' becomes ' + deltaText(N[0]) + ', an impulse at t = 0.');
  }
  const r = R.slice(1);                   /* proper remainder, degree ≤ 2: [r2, r1, r0] */
  const same = function (a, b) { return Math.abs(a - b) < EPS; };
  if (pat === 's' && (same(p1, p2) || same(p1, p3) || same(p2, p3))) { md.ok = false; md.warn.push('Two poles coincide: that is a repeated pole, and cover-up for simple poles divides by zero. Choose “a repeated pole and a simple pole”.'); return md; }
  if (pat === 'r' && same(p1, p2)) { md.ok = false; md.warn.push('p₂ equals p₁: the pole would appear three times, a pattern this lab does not cover. Move p₂.'); return md; }
  if (pat === 's') {
    const P = [p1, p2, p3];
    const K = P.map(function (p, i) { return pev(r, p) / P.filter(function (_, j) { return j !== i; }).reduce(function (s, q) { return s * (p - q); }, 1); });
    md.terms = K.map(function (k, i) { return { K: k, txt: '\\f{' + f3(k) + '}{' + fac(P[i]) + '}', ft: expText(P[i]), p: P[i], w: 0, pw: 1 }; });
    md.f = function (t) { return K.reduce(function (s, k, i) { return s + k * Math.exp(P[i] * t); }, 0); };
  }
  if (pat === 'r') {
    const B = pev(r, p1) / (p1 - p2), C = (pev(pder(r), p1) * (p1 - p2) - pev(r, p1)) / ((p1 - p2) * (p1 - p2)), Dk = pev(r, p2) / ((p2 - p1) * (p2 - p1));
    md.terms = [{ K: B, txt: '\\f{' + f3(B) + '}{(' + fac(p1) + ')^2}', ft: 't' + expText(p1), p: p1, w: 0, pw: 2 },
      { K: C, txt: '\\f{' + f3(C) + '}{' + fac(p1) + '}', ft: expText(p1), p: p1, w: 0, pw: 1 },
      { K: Dk, txt: '\\f{' + f3(Dk) + '}{' + fac(p2) + '}', ft: expText(p2), p: p2, w: 0, pw: 1 }];
    md.f = function (t) { return B * t * Math.exp(p1 * t) + C * Math.exp(p1 * t) + Dk * Math.exp(p2 * t); };
  }
  if (pat === 'c') {
    const q = [1, 2 * al, al * al + be * be], A = pev(r, p1) / pev(q, p1);
    /* (Bs + C)(s − p1) = Bs² + (C − B·p1)s − C·p1 = r − A·q: the s² terms give B, the s¹ terms give C; the s⁰ terms are not used */
    const B = r[0] - A, C = r[1] - A * q[1] + B * p1, Ks = (C - B * al) / be;
    md.terms = [{ K: A, txt: '\\f{' + f3(A) + '}{' + fac(p1) + '}', ft: expText(p1), p: p1, w: 0, pw: 1 },
      { K: B, txt: '', ft: expText(-al) + ' cos ' + f3(be) + 't', p: -al, w: be, pw: 1 },
      { K: Ks, txt: '', ft: expText(-al) + ' sin ' + f3(be) + 't', p: -al, w: be, pw: 1 }];
    const neg = B < -EPS || (Math.abs(B) < EPS && C < 0), den = Math.abs(al) < EPS ? 's^2 + ' + f3(be * be) : '(s + ' + f3(al) + ')^2 + ' + f3(be * be);
    md.cpart = (neg ? ' − ' : ' + ') + '\\f{' + ptxt(neg ? [-B, -C] : [B, C]) + '}{' + den + '}';
    md.f = function (t) { return A * Math.exp(p1 * t) + Math.exp(-al * t) * (B * Math.cos(be * t) + Ks * Math.sin(be * t)); };
  }
  /* f(0⁺) from the time function, and the initial value theorem on the proper part: lim sR(s)/D(s) = r2 */
  md.f0 = md.f(0); md.ivt = r[0];
  /* cancellation: the remainder r(s) is 0 at a pole, so a zero of F(s) sits on that pole and its term drops out */
  const tol = ZTOL * (1 + Math.max.apply(null, N.map(Math.abs))), top = md.imp ? 'the remainder R(s)' : 'N(s)';
  /** Mark a cancelled pole x + jy (and its conjugate). */
  const cw = function (x, y) { md.cancel.push([x, y]); if (y) md.cancel.push([x, -y]); };
  /** |r(x + jy)|, the size of the remainder at a complex s. */
  const rAt = function (x, y) { const re = r[0] * (x * x - y * y) + r[1] * x + r[2], im = r[0] * 2 * x * y + r[1] * y; return Math.hypot(re, im); };
  const one = function (p) { return top + ' is 0 at s = ' + f3(p) + ': a zero of F(s) cancels the pole at ' + f3(p) + ', so that term drops out.'; };
  if (pat === 's') [p1, p2, p3].forEach(function (p) { if (rAt(p, 0) < tol) { cw(p, 0); md.warn.push(one(p)); } });
  if (pat === 'r') {
    if (rAt(p1, 0) < tol) {
      const both = Math.abs(pev(pder(r), p1)) < tol;
      cw(p1, 0);
      md.warn.push(top + ' is 0 at s = ' + f3(p1) + ': a zero cancels ' + (both ? 'both' : 'one of the two') + ' poles at ' + f3(p1) + (both ? ', so both of its terms drop out.' : ', so the \\f{1}{(' + fac(p1) + ')^2} term drops out.'));
    }
    if (rAt(p2, 0) < tol) { cw(p2, 0); md.warn.push(one(p2)); }
  }
  if (pat === 'c') {
    if (rAt(p1, 0) < tol) { cw(p1, 0); md.warn.push(one(p1)); }
    if (rAt(-al, be) < tol) { cw(-al, be); md.warn.push(top + ' is 0 at s = ' + f3(-al) + ' ± j' + f3(be) + ': zeros of F(s) cancel the complex pair, so its terms drop out.'); }
  }
  /* the poles that remain: those whose term is not 0 (multiplicity 2 when the squared term survives) */
  md.terms.forEach(function (t) {
    if (Math.abs(t.K) < tol) return;
    const m = md.live.find(function (q) { return Math.abs(q.s - t.p) < EPS && Math.abs(q.w - t.w) < EPS; });
    if (m) m.n = Math.max(m.n, t.pw); else md.live.push({ s: t.p, w: t.w, n: t.pw });
  });
  md.tol = tol;
  /* final value theorem: every remaining pole of sF(s) in the left half-plane (a single pole at 0 is cancelled by the s) */
  const z = md.live.find(function (q) { return Math.abs(q.s) < EPS && Math.abs(q.w) < EPS; });
  const rhp = md.live.some(function (q) { return q.s > EPS; }), axis = md.live.some(function (q) { return Math.abs(q.s) < EPS && Math.abs(q.w) > EPS; });
  if (rhp) md.fvt = 'rhp';
  else if (axis || (z && z.n > 1)) md.fvt = 'axis';
  else md.fvt = z ? md.terms.filter(function (t) { return Math.abs(t.p) < EPS && t.w === 0 && t.pw === 1; }).reduce(function (s, t) { return s + t.K; }, 0) : 0;   /* f(∞) = the coefficient of 1/s */
  if (rhp) md.warn.push('A pole in the right half-plane: f(t) grows without limit. A circuit whose resistance damps it has every pole at Re s < 0.');
  if (pat === 'c' && Math.abs(al) < EPS && axis) md.warn.push('α = 0: the pair sits on the jω axis, as in a lossless LC circuit or a sinusoidal source. f(t) keeps swinging; the final value theorem does not apply.');
  if (N.every(function (c) { return Math.abs(c) < EPS; })) md.warn = ['N(s) = 0: F(s) = 0 and f(t) = 0. Set a numerator coefficient.'];
  return md;
}
/** The time plot: value axis rescaled to fit, ticks, the curve, and an arrow for the impulse. */
function drawTime(md) {
  const g = $('lgt'), kids = [], pts = [];
  let lo = 0, hi = 0;
  for (let k = 0; k <= N_T; k++) { const t = T_MAX * k / N_T, v = md.ok ? md.f(t) : 0; pts.push([t, v]); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
  if (hi - lo < SHOW_ZERO) { hi = 1; lo = -1; }
  if (md.imp && md.ok) { const span = hi - lo; if (md.imp > 0) hi = Math.max(hi, IMP_ROOM * span); else lo = Math.min(lo, -IMP_ROOM * span); }   /* room on the impulse's side of 0 for its arrow */
  const st = niceStep(hi - lo);
  lo = Math.floor(lo / st + SHOW_ZERO) * st; hi = Math.ceil(hi / st - SHOW_ZERO) * st;   /* no empty band when lo or hi is exactly 0 */
  const X = function (t) { return TP.x0 + t / T_MAX * TP.w; }, Y = function (v) { return TP.y0 - (v - lo) / (hi - lo) * TP.h; }, y0 = Y(0);
  for (let v = lo; v <= hi + SHOW_ZERO; v += st) {
    const yy = Y(v);
    if (Math.abs(v) > SHOW_ZERO) kids.push(S('line', { x1: TP.x0 + 2, y1: yy, x2: TP.x0 + TP.w, y2: yy, 'class': 'gl' }));
    kids.push(S('line', { x1: TP.x0 - TICK, y1: yy, x2: TP.x0, y2: yy, 'class': 'axisn' }), svgText(TP.x0 - TICK_LX, yy + TICK_LY, 'ts', 'end', f3(v)));
  }
  kids.push(S('line', { x1: TP.x0, y1: y0, x2: TP.x0 + TP.w + AX_OVER, y2: y0, 'class': 'axis', 'marker-end': 'url(#mk-ax)' }));
  kids.push(S('line', { x1: TP.x0, y1: TP.y0, x2: TP.x0, y2: TP.y0 - TP.h - AX_OVER, 'class': 'axis', 'marker-end': 'url(#mk-ax)' }));
  for (let t = 0; t <= T_MAX; t++) {
    kids.push(S('line', { x1: X(t), y1: y0, x2: X(t), y2: y0 + TICK, 'class': 'axisn' }));
    if (t > 0) kids.push(svgText(X(t), TP.y0 + T_LABEL_DY, 'ts', 'middle', t));
  }
  kids.push(svgText(TP.x0 + TP.w + AX_OVER, TP.y0 + AXIS_TITLE_DY, 'ts', 'end', 't, s'), svgText(TP.x0 + 8, TP.y0 - TP.h - TITLE_DY, 'ts', 'start', 'f(t)'));
  setKids(g, kids);
  $('lcv').setAttribute('points', pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + Math.min(Math.max(Y(q[1]), TP.y0 - TP.h - CLIP_PAD), TP.y0 + CLIP_PAD).toFixed(1); }).join(' '));
  const imp = $('limp'), il = $('limpl');
  if (md.imp && md.ok) {
    const yt = md.imp > 0 ? TP.y0 - TP.h + IMP_INSET : TP.y0 - IMP_INSET;
    imp.setAttribute('x1', X(0) + IMP_DX); imp.setAttribute('x2', X(0) + IMP_DX); imp.setAttribute('y1', y0); imp.setAttribute('y2', yt);
    il.setAttribute('x', TP.x0 + IMPL_DX); il.setAttribute('y', TP.y0 - TP.h - TITLE_DY);   /* on the title row, clear of the curve */
    rich(il, deltaText(md.imp) + ' at t = 0 (arrow, not to scale)');
  } else { imp.setAttribute('x1', -20); imp.setAttribute('x2', -20); il.setAttribute('x', OFF); il.textContent = ''; }
}
/** The s-plane: axes, the left half-plane shaded, the poles (a pole that appears twice is marked ×2), and a ○ for a
    zero on each pole it cancels. */
function drawPlane(md) {
  const X = function (s) { return SP.x0 + (s - SP.sa) / (SP.sb - SP.sa) * SP.w; }, Y = function (w) { return SP.y0 - (w - SP.wa) / (SP.wb - SP.wa) * SP.h; };
  const g = [S('rect', { x: SP.x0, y: SP.y0 - SP.h, width: X(0) - SP.x0, height: SP.h, 'class': 'lhp' }),
    S('line', { x1: SP.x0, y1: Y(0), x2: SP.x0 + SP.w + SP_AX_OVER, y2: Y(0), 'class': 'axis', 'marker-end': 'url(#mk-ax)' }),
    S('line', { x1: X(0), y1: SP.y0, x2: X(0), y2: SP.y0 - SP.h - SP_AX_OVER, 'class': 'axis', 'marker-end': 'url(#mk-ax)' })];
  const spots = [];
  for (let s = SP.sa + 1; s <= SP.sb; s += SP_SIG_STEP) {
    if (!s) continue;
    const sl = svgText(X(s), Y(0) + SP_TICK_DY, 'ts', 'middle', f3(s));
    g.push(S('line', { x1: X(s), y1: Y(0) - SP_TICK, x2: X(s), y2: Y(0) + SP_TICK, 'class': 'axisn' }), sl);
    spots.push({ el: sl, at: [[X(s), Y(0) + SP_TICK_DY, 'middle'], [X(s), Y(0) + SP_TICK_DY2, 'middle'], [X(s), Y(0) - SP_TICK_UP, 'middle'], [X(s), Y(0) + SP_TICK_DY3, 'middle']] });   /* below the axis, lower, above it, or lower still, wherever no pole's cross is */
  }
  for (let w = -2 * SP_W_STEP; w <= 2 * SP_W_STEP; w += SP_W_STEP) {
    if (!w) continue;
    g.push(S('line', { x1: X(0) - SP_TICK, y1: Y(w), x2: X(0) + SP_TICK, y2: Y(w), 'class': 'axisn' }), svgText(X(0) + SP_TICK_DX, Y(w) + TICK_LY, 'ts', 'start', f3(w)));
  }
  g.push(svgText(SP.x0 + SP.w + SP_AX_OVER, Y(0) - SP_TITLE_DY, 'ts', 'end', 'σ, Np/s'), svgText(X(0) + SP_TITLE_DX, SP.y0 - SP.h - SP_TOP_DY, 'ts', 'start', 'jω, rad/s'));
  setKids($('lgs'), g);
  const seen = {}, p = [];
  md.poles.forEach(function (q) { const k = q[0].toFixed(3) + ',' + q[1].toFixed(3); seen[k] = (seen[k] || 0) + 1; });
  Object.keys(seen).forEach(function (k) {
    const sw = k.split(',').map(Number), x = X(sw[0]), y = Y(sw[1]), r = POLE_R;
    p.push(S('path', { d: 'M' + (x - r) + ',' + (y - r) + ' L' + (x + r) + ',' + (y + r) + ' M' + (x - r) + ',' + (y + r) + ' L' + (x + r) + ',' + (y - r), 'class': 'pole' }));
    if (seen[k] > 1) { const nl = svgText(x + NLAB_DX, y + NLAB_DY, 'ts f-out halo', 'start', '×' + seen[k]); p.push(nl); spots.push({ el: nl, at: [[x + NLAB_DX, y + NLAB_DY, 'start'], [x + NLAB_DX, y - NLAB_UP, 'start'], [x - NLAB_DX, y - NLAB_UP, 'end'], [x - NLAB_DX, y + NLAB_DY, 'end'], [x, y + NLAB_DY + NLAB_FAR, 'middle'], [x, y - NLAB_UP - NLAB_FAR, 'middle']] }); }
  });
  md.cancel.forEach(function (q) { p.push(S('circle', { cx: X(q[0]), cy: Y(q[1]), r: ZERO_R, 'class': 'zero zc' })); });
  setKids($('lpz'), p);
  placeLabels($('labs'), spots);
}
/** Put each label of items ({el, at: candidate [x, y, anchor] spots}) at the first spot whose box stays inside svg and
    clears, by LAB_GAP, the s-plane's axis titles, tick labels, axes, crosses, circles and the labels placed before it; if
    none is clear, at the spot that overlaps them least. Measured on the drawn text, so it holds for any font. */
function placeLabels(svg, items) {
  const vb = svg.viewBox.baseVal, mine = items.map(function (it) { return it.el; });
  const boxes = Array.prototype.filter.call(svg.querySelectorAll('text, path, circle, line.axis'), function (e) { return mine.indexOf(e) < 0; }).map(function (e) { return e.getBBox(); });
  /** How much box b overlaps the obstacles (each grown by LAB_GAP), plus a large amount for any part outside the figure. */
  const clash = function (b) {
    const out = Math.max(0, vb.x - b.x) + Math.max(0, vb.y - b.y) + Math.max(0, b.x + b.width - vb.x - vb.width) + Math.max(0, b.y + b.height - vb.y - vb.height);
    return out * OUTSIDE_COST + boxes.reduce(function (sum, o) {
      const w = Math.min(b.x + b.width, o.x + o.width + LAB_GAP) - Math.max(b.x, o.x - LAB_GAP), h = Math.min(b.y + b.height, o.y + o.height + LAB_GAP) - Math.max(b.y, o.y - LAB_GAP);
      return sum + (w > 0 && h > 0 ? (w + 1) * (h + 1) : 0);
    }, 0);
  };
  items.forEach(function (it) {
    const put = function (c) { it.el.setAttribute('x', c[0]); it.el.setAttribute('y', c[1]); it.el.setAttribute('text-anchor', c[2]); };
    let best = null, least = Infinity;
    for (let k = 0; k < it.at.length && least > 0; k++) { put(it.at[k]); const c = clash(it.el.getBBox()); if (c < least) { least = c; best = it.at[k]; } }
    put(best);
    boxes.push(it.el.getBBox());
  });
}
/** Read the controls, redraw both plots and the live readout. */
function labDraw() {
  const pat = $('pat').value, v = function (id) { return +$(id).value; };
  ['r1', 'r2', 'r3', 'al', 'be'].forEach(function (id) { const on = USES[pat].indexOf(id) >= 0; $(id).disabled = !on; $(id).closest('label').classList.toggle('dim', !on); });
  POLE_IDS.forEach(function (id) {
    $('v' + id).textContent = f3(v(id)) + ' (pole ' + f3(-v(id)) + ')';
    $(id).setAttribute('aria-valuetext', f3(v(id)).replace(MINUS, 'minus ') + ' nepers per second, a pole at ' + f3(-v(id)).replace(MINUS, 'minus '));
  });
  NUMS.forEach(function (id) { $('v' + id).textContent = f3(v(id)); $(id).setAttribute('aria-valuetext', f3(v(id)).replace(MINUS, 'minus ')); });
  $('val').textContent = f3(v('al')) + ' Np/s'; $('vbe').textContent = f3(v('be')) + ' rad/s';
  $('al').setAttribute('aria-valuetext', f3(v('al')) + ' nepers per second'); $('be').setAttribute('aria-valuetext', f3(v('be')) + ' radians per second');
  const N = NUMS.map(v), md = labModel(pat, -v('r1'), -v('r2'), -v('r3'), v('al'), v('be'), N);   /* a slider value p is the pole at s = −p */
  drawTime(md); drawPlane(md);
  const L = $('liveeq'), lines = [el('div', 'F(s) = \\f{' + ptxt(N) + '}{' + md.Dtxt + '}', 'lk')];
  if (md.ok && !N.every(function (c) { return Math.abs(c) < EPS; })) {
    /** One simple term: "+ \f{K}{…}", or "− \f{|K|}{…}" when K < 0. */
    const sgn = function (t) { return (t.K < 0 ? ' − ' : ' + ') + t.txt.replace('\\f{−', '\\f{'); };
    const parts = (pat === 'c' ? [md.terms[0]] : md.terms).filter(function (t) { return Math.abs(t.K) >= md.tol; }).map(sgn).join('')
      + (pat === 'c' && md.live.some(function (q) { return q.w; }) ? md.cpart : '');
    const pf = md.imp ? f3(md.imp) + parts : parts.replace(/^ \+ /, '').replace(/^ − /, '−');
    lines.push(el('div', '= ' + pf, 'lk'));
    let ft = md.imp ? deltaText(md.imp) : '';
    md.terms.forEach(function (t) { if (Math.abs(t.K) > ZTOL) ft += term(t.K, t.ft, !ft); });
    lines.push(el('div', 'f(t) = ' + uText(ft, md.imp), 'lk'));
    lines.push(el('div', 'initial value: lim_{s→∞} s·(proper part) = ' + f3(md.ivt) + '; f(0^+) = ' + f3(md.f0) + (Math.abs(md.ivt - md.f0) < 1e-6 ? ' ✓' : ' ✗'), 'lg'));
    lines.push(el('div', 'final value: ' + (typeof md.fvt === 'number' ? 'lim_{s→0} sF(s) = ' + f3(md.fvt) + ' = f(∞) ✓'
      : 'does not apply: sF(s) has ' + (md.fvt === 'rhp' ? 'a pole in the right half-plane' : 'poles on the jω axis')), 'lg'));
  }
  setKids(L, lines);
  L.classList.toggle('clip', md.warn.length > 0);
  append(L, md.warn.map(function (t) { return el('div', t, 'warn'); }));
}
/** Wire the lab's controls and draw it as it opens (slide 2's F(s)). */
function lab() {
  ALL_IDS.forEach(function (id) { $(id).addEventListener('input', labDraw); });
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
    const lines = ['ECE 2003 · Inverse Laplace by Partial Fractions ' + $('badge').textContent + ' · Experiments', '',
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
/** Simple-pole coefficients of top/((s − P[0])(s − P[1])…) by cover-up: one per pole in P. */
function coverUp(top, P) { return P.map(function (p, i) { return pev(top, p) / P.reduce(function (s, q, j) { return j === i ? s : s * (p - q); }, 1); }); }
/** Throw if a number the page shows disagrees with the model (each compared at the figures the page prints, sig of them). */
function checkModel() {
  const at = function (x, y, sig) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y) || 1)) - (sig || SIG) + 1) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const all = function (got, want) { return got.length === want.length && got.every(function (g, k) { return at(g, want[k]); }); };
  const P = SHOWN.rc, K = coverUp(P.top, [0, -P.a]);
  if (!at(K[0], P.K1) || !at(K[1], P.K2)) fail('opening');
  const O = SHOWN.open, D3 = pmul(pmul([1, 1], [1, 2]), [1, 3]);
  if (!all(D3, O.D) || !all([0, 0, 0].map(function (z, i) { return -D3[i + 1]; }), O.rem)) fail('opening, divide first');
  const F = SHOWN.s1;
  if (F.simple[0] * F.simple[0] - 4 * F.simple[1] !== F.simple[4] || F.simple[2] + F.simple[3] !== F.simple[0] || F.simple[2] * F.simple[3] !== F.simple[1]
    || F.rep[0] * F.rep[0] - 4 * F.rep[1] !== F.rep[3] || 2 * F.rep[2] !== F.rep[0] || F.cplx[0] * F.cplx[0] - 4 * F.cplx[1] !== F.cplx[4] || F.cplx[0] / 2 !== F.cplx[2]
    || F.cplx[1] - F.cplx[2] * F.cplx[2] !== F.cplx[3] * F.cplx[3]) fail('slide 1');
  const B2 = SHOWN.s2;
  if (!all(coverUp([B2.n1, 0], B2.p.map(function (p) { return -p; })), B2.K) || Math.abs(B2.K[0] + B2.K[1] + B2.K[2]) > 1e-12) fail('slide 2');
  /* Slide 3: (s³ + 2s + 6)/(s(s + 1)²(s + 3)); B and C from g(s) = (s + 1)²F(s) = N/(s² + 3s) at s = −1. */
  const C3 = SHOWN.s3, Dg = [1, 3, 0], n = pev(C3.N, -1), n1 = pev(pder(C3.N), -1), d = pev(Dg, -1), d1 = pev(pder(Dg), -1);
  if (!all([n, n1, d, d1], C3.at) || !at(pev(C3.N, 0) / (1 * 3), C3.A) || !at(n / d, C3.B) || !at((n1 * d - n * d1) / (d * d), C3.C) || !at(pev(C3.N, -3) / (-3 * 4), C3.D)
    || !at(C3.A + C3.C + C3.D, 1)) fail('slide 3');
  const E = SHOWN.s4, A4 = E.n0 / pev([1, E.q[0], E.q[1]], -E.p), B4 = -A4, C4 = E.n0 - E.q[1] * A4;
  if (!at(A4, E.A) || !at(B4, E.B) || !at(C4, E.C) || !at(E.q[0] / 2, E.alpha) || !at(Math.sqrt(E.q[1] - E.alpha * E.alpha), E.beta) || !at((C4 - B4 * E.alpha) / E.beta, E.Ks)
    || !at(2 * Math.PI / E.beta, E.T) || Math.abs(E.q[0] * A4 + B4 + C4) > 1e-12) fail('slide 4');
  const G = SHOWN.s5, R = SHOWN.rlc, al = R.R / (2 * R.L), wd2 = 1 / (R.L * R.C) - al * al;
  if (!all([B2.K[0] + B2.K[1] + B2.K[2], C3.A + C3.C + C3.D, E.A + E.B], G.f0) || !all([0, pev(C3.N, 0) / (1 * 3), 0], G.finf) || !at(B2.K[0] + B2.K[1] - B2.K[2], G.slip)
    || !at(al, G.alpha) || !at(Math.sqrt(wd2), G.wd, 5) || !at(wd2, G.wd2) || !at(-(R.V0 / R.L) / Math.sqrt(wd2), G.amp) || !at(-(R.R * R.I0 + R.V0) / R.L, G.slope)) fail('slide 5');
  const X = SHOWN.exit;
  if (!at(coverUp([2, 12], [-2, -4])[0], X.q1) || !at(2 * Math.exp(-1) + Math.exp(-1), X.q2) || !at((7 - 1) / 3, X.q3) || !at(20 / 10, X.q4)) fail('exit ticket');
  const Q = SHOWN.exp;
  if (!all(coverUp([10, 0], [-1, -2, -4]), Q.e1) || !all(coverUp([10, 0], [-1, -1.5, -3]), Q.e2a) || !all(coverUp([10, 0], [-1, -1.1, -3]), Q.e2b)
    || !all(coverUp(O.rem, [-1, -2, -3]), Q.e3) || !all([E.A, E.B, E.Ks], Q.e4)) fail('experiments');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
