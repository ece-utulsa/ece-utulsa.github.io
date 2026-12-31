/* C30 s-DOMAIN CIRCUIT ANALYSIS v1.0.0 (C30_SAnalysis/lecture.js)
   The page "C30 s-Domain Circuit Analysis" slide mockups (143,612 bytes, SHA-256 b80b780a…7cf3e98), the second Week 14
   lecture: the opening (one method for circuits with stored energy: transform, solve, invert, check), six teaching
   slides (slide 1 step 1, transform the RL circuit with I₀ as a source; slide 2 step 2, KVL in s; slide 3 step 3,
   partial fractions and the inverse; slide 4 step 4, the initial- and final-value checks, the pole and KVL in time;
   slide 5 a capacitor's parallel model and a node equation; slide 6 one method: DC, AC and the full response), the
   summary with a checked exit ticket, the RL lab and four experiments with a worksheet. The first release of C30
   (v1.0.0). The page markup is C30_SAnalysis/body.html; this script runs each player and its staged parts, solves and
   plots the lab's RL circuit with live equations, and keeps the worksheet. Built on shell v05 (its players) and core
   v2 (its DOM helpers), as C22. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, time-invariant circuits, one-sided functions (final answers carry u(t)); each source is the value it holds after t = 0, and what happened
   before enters only through the stored values at 0⁻ (C29's models). Lab: V_s, R and L in series, the inductor
   carrying I₀ at 0⁻: I(s) = (I₀s + V_s/L)/(s(s + R/L)) = K₁/s + K₂/(s + R/L), K₁ = V_s/R, K₂ = I₀ − V_s/R. Voltages in V,
   currents in A, R in Ω, L in H, C in F, time in s, poles in s⁻¹; a transform is shown without a unit.
   Sign conventions: I(s) and i(t) are positive clockwise (from the source's + through R and L); a negative value flows
   anticlockwise. Every current is drawn with its direction and stated with its sign. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a shown number (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a number smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const RICH_RE = /(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\})/;   /* _x, _{xy} a subscript, ^{xy} a superscript (the page's rich()) */
const SVG_SUB_DY = 4, SVG_SUP_DY = 7;     /* SVG user units: subscript drop and superscript rise, as the page's figures */
const SVG_SCRIPT_FS = '85%';              /* SVG sub- and superscript size, as the page's figures */
const EPS_TERM = 1e-9;                    /* a live-equation coefficient smaller than this in size is dropped (zero) */
/* Lab: the page's sliders as the lab opens (slides 1 to 4: 10 V, 2 Ω, 1 H and I₀ = 3 A). */
const LAB_DEF = { V: 10, R: 2, L: 1, I0: 3 };   /* V, Ω, H, A */
const T_MIN = 0.5, T_MAX = 10;            /* s: the plot runs for five time constants, held inside this range */
const N_TAU = 5;                          /* time constants shown on the plot */
const N_PTS = 240;                        /* samples per lab curve */
const PX0 = 60, PY0 = 502, PW = 520, PH = 160;   /* lab plot frame, SVG user units: left, bottom (origin), width, height */
const N_XTICK = 5, N_YTICK = 4;           /* time-axis steps and current-axis steps */
const NICE = [1, 2, 2.5, 5, 10];          /* an axis step is one of these times a power of ten */
const AXIS_PAD = 0.02;                    /* fraction of the current span (plus 1 A) added above and below the curve */
const EPS_I = 1e-9;                       /* A: below this a coefficient counts as zero */
const EPS_AXIS = 1e-12;                   /* A: an axis start smaller than this in size is zero */
const OFF = -20;                          /* SVG units: where a marker with nothing to mark is parked, outside the plot */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  pre: { Vold: 6, V: 10, R: 2, L: 1, I0: 3, iEnd: 5, tau: 0.5 },
  s1: { LI0: 3 },
  s3: { num: [3, 10], K1: 5, K2: -2, K2num: 4 },
  s4: { i0p: 3, iinf: 5, pole: -2, tau: 0.5, vL0: 4, vLm: 0 },
  s5: { Vold: 16, V: 10, R1: 2, R2: 2, C: 1, v0: 8, Cv0: 8, num: [8, 5], K1: 5, K2: 3, tau: 1, iC: -3 },
  s6: { w: 10, X: 10, mag: 0.981, ang: -78.7, num: [3, 10, 300], Ktr: 2.81, K: 0.490 },
  exit: { q1: 2.26, q2: -1, q2K1: 3, q3: -3, q4: 1 },
  exp: { e1: { K2: 0 }, e2: { K2: -7, tz: 0.168 }, e3: { pole: -4, tau: 0.25 }, e4: { K1: 2.5, K2: 0.5, pole: -4 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const EXIT_TOL_ABS = 0.011;               /* absolute tolerance for answers near zero (the answer's unit), as on the page */
const WS_KEY = 'ece2003-C30-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C30_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The question', 'In time', 'In s', 'Four steps'],
  s1: ['Transform', 'Source', 'Resistor', 'Inductor', 'One loop'],
  s2: ['KVL', 'Collect', 'Solve', 'Mesh or node'],
  s3: ['Partial fractions', 'Coefficients', 'Split', 'In time'],
  s4: ['Initial value', 'Final value', 'The pole', 'KVL in time'],
  s5: ['The circuit', 'Parallel model', 'KCL at B', 'Solve, invert', 'Check'],
  s6: ['DC', 'AC', 'Full s', 'Drawn to scale', 'One method']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND TEXT ─────────────────────────────────────────────────────────────────────────────
/** A number to SIG significant figures (the page's f3): 0 below SHOW_ZERO in size, true minus, no "-0", ∞ if not finite. */
function f3(x) {
  if (!isFinite(x)) return '∞';
  if (Math.abs(x) < SHOW_ZERO) return '0';
  return String(+x.toPrecision(SIG)).replace('-', MINUS);
}
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill element el with text t in which _x or _{xy} marks a subscript and ^{xy} a superscript (DOM nodes only). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  String(t).split(RICH_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) { kids.push(document.createTextNode(p)); return; }
    const sub = p[0] === '_', v = p.replace(/^[_^]\{?/, '').replace(/\}$/, '');
    if (!svg) { kids.push(H(sub ? 'sub' : 'sup', {}, [v])); return; }
    const dy = sub ? SVG_SUB_DY : -SVG_SUP_DY;
    kids.push(S('tspan', { dy: dy, 'font-size': SVG_SCRIPT_FS }, [v]), S('tspan', { dy: -dy }, ['\u200b']));
  });
  setKids(el, kids);
}
/** Text t with its sub- and superscript marks removed (for an aria-label). */
function plain(t) { return t.replace(/[_^{}]/g, ''); }
// ── END NUMBERS AND TEXT ─────────────────────────────────────────────────────────────────────────

// ── MATHML BUILDERS ──────────────────────────────────────────────────────────────────────────────
/* The lab's live equations, with real fractions, built as MathML DOM nodes. */
/** An identifier. */
function Mi(x) { return M('mi', {}, [x]); }
/** A number (true minus). */
function Mn(x) { return M('mn', {}, [String(x).replace('-', MINUS)]); }
/** An operator. */
function Mo(x) { return M('mo', {}, [x]); }
/** Text; its edge spaces kept as no-break spaces (MathML trims plain spaces). */
function Mt(x) { return M('mtext', {}, [x.replace(/^ +| +$/g, function (m) { return '\u00a0'.repeat(m.length); })]); }
/** A row of nodes. */
function Mrow() { return M('mrow', {}, Array.prototype.slice.call(arguments)); }
/** A fraction a over b. */
function Mfrac(a, b) { return M('mfrac', {}, [Mrow(a), Mrow(b)]); }
/** Symbol b with subscript s. */
function Msub(b, s) { return M('msub', {}, [Mi(b), Mi(s)]); }
/** Base b raised to s. */
function Msup(b, s) { return M('msup', {}, [Mrow(b), Mrow(s)]); }
/** A display-style math line of nodes kids inside a div of class cls. */
function mline(cls, kids) { return H('div', { 'class': cls }, [M('math', {}, [M('mstyle', { displaystyle: 'true' }, [M('mrow', {}, kids)])])]); }
/** A final time function, one-sided: terms(list) times u(t), in [ ] when more than one term is left; "0" alone if none. */
function uTerms(list) {
  const n = list.filter(function (q) { return Math.abs(q[0]) >= EPS_TERM; }).length, u = [Mi('u'), Mo('('), Mi('t'), Mo(')')];
  if (!n) return terms(list);
  return n > 1 ? [Mo('[')].concat(terms(list), [Mo(']')], u) : terms(list).concat(u);
}
/** A signed sum c₁·f₁ + c₂·f₂ + … as nodes, from [coefficient, maker of the term's nodes from its shown size]: zero
    terms dropped, signs folded into the operators, "0" if nothing is left. */
function terms(list) {
  const out = [];
  list.forEach(function (q) {
    const c = q[0];
    if (Math.abs(c) < EPS_TERM) return;
    if (out.length) out.push(Mo(c < 0 ? MINUS : '+')); else if (c < 0) out.push(Mo(MINUS));
    q[1](f3(Math.abs(c))).forEach(function (n) { out.push(n); });
  });
  return out.length ? out : [Mn(0)];
}
// ── END MATHML BUILDERS ──────────────────────────────────────────────────────────────────────────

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
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + plain(nm) });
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
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (transform), slide 2 (solve), slide 3 (invert), slide 4 (check), slide 5 (a capacitor and
    a node) and slide 6 (one method). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= Math.max(EXIT_TOL * Math.abs(a), EXIT_TOL_ABS) ? 'ok' : 'no';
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
/* The RL circuit for any V_s, R, L and I₀: KVL in s with the inductor's series model gives
   I(s) = (I₀s + V_s/L)/(s(s + a)) = K₁/s + K₂/(s + a), a = R/L, K₁ = V_s/R, K₂ = I₀ − V_s/R; i(t) = K₁ + K₂e^{−at},
   positive clockwise. */
/** Every piece of the solution at V (V), R (Ω), L (H), I0 (A). */
function solveRL(V, R, L, I0) {
  const a = R / L, A = V / R, B = I0 - V / R;   /* 1/s, A, A */
  return { a: a, A: A, B: B, tau: 1 / a, i: function (t) { return A + B * Math.exp(-a * t); }, num1: I0, num0: V / L };
}
/** A "nice" axis range [start, end, step] covering lo..hi in N_YTICK steps: the smallest step, a NICE multiple of a
    power of ten, whose N_YTICK steps from a multiple of it below lo reach hi. */
function niceRange(lo, hi) {
  if (hi - lo < EPS_I) { lo -= 1; hi += 1; }
  const raw = (hi - lo) / N_YTICK;
  let p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (;;) {
    for (let j = 0; j < NICE.length; j++) {
      const m = NICE[j] * p, a = Math.floor(lo / m + EPS_AXIS) * m;
      if (m >= raw - EPS_AXIS && a + N_YTICK * m >= hi - EPS_I) return [a, a + N_YTICK * m, m];
    }
    p *= 10;
  }
}
/** Draw the lab: readouts, plot, live equations and warnings. */
function labDraw() {
  const V = +$('V').value, R = +$('R').value, L = +$('L').value, I0 = +$('I0').value, s = solveRL(V, R, L, I0);
  putText('vV', f3(V) + ' V'); putText('vR', f3(R) + ' Ω'); putText('vL', f3(L) + ' H'); putText('v0', f3(I0) + ' A');
  $('V').setAttribute('aria-valuetext', f3(V) + ' volts'); $('R').setAttribute('aria-valuetext', f3(R) + ' ohms');
  $('L').setAttribute('aria-valuetext', f3(L) + ' henries'); $('I0').setAttribute('aria-valuetext', f3(I0) + ' amperes');
  putText('lV', f3(V) + ' V'); putText('lR', f3(R) + ' Ω'); putText('lL', f3(L) + ' H'); putText('l0', f3(I0) + ' A');
  const want = N_TAU * s.tau, tw = Math.min(T_MAX, Math.max(T_MIN, want)), held = want > T_MAX ? 'long' : want < T_MIN ? 'short' : '';
  const lo = Math.min(0, I0, s.A), hi = Math.max(0, I0, s.A), pad = AXIS_PAD * (hi - lo + 1), ax = niceRange(lo - pad, hi + pad), ya = ax[0], yb = ax[1];
  const X = function (t) { return PX0 + t / tw * PW; }, Y = function (v) { return PY0 - (v - ya) / (yb - ya) * PH; };
  for (let k = 0; k <= N_XTICK; k++) putText('lx' + k, f3(tw * k / N_XTICK));
  for (let k = 0; k <= N_YTICK; k++) putText('ly' + k, f3(ya + (yb - ya) * k / N_YTICK));
  const pts = [];
  for (let k = 0; k <= N_PTS; k++) { const t = tw * k / N_PTS; pts.push(X(t).toFixed(1) + ',' + Y(s.i(t)).toFixed(1)); }
  $('lci').setAttribute('points', pts.join(' '));
  ['y1', 'y2'].forEach(function (a) { $('lfin').setAttribute(a, Y(s.A).toFixed(1)); });
  ['y1', 'y2'].forEach(function (a) { $('lzero').setAttribute(a, ya < -EPS_AXIS ? Y(0).toFixed(1) : OFF); });
  $('lp0').setAttribute('cx', X(0)); $('lp0').setAttribute('cy', Y(I0).toFixed(1));
  const tx = s.tau <= tw ? X(s.tau) : OFF;
  ['x1', 'x2'].forEach(function (a) { $('ltau').setAttribute(a, tx); });
  $('ltau').setAttribute('y2', s.tau <= tw ? Y(s.i(s.tau)).toFixed(1) : PY0);
  rich($('rp'), 'pole: s = −' + f3(s.a) + ' s^{−1} (−R ÷ L)'); rich($('rt'), 'τ = L ÷ R = ' + f3(s.tau) + ' s');
  rich($('r0'), 'i(0^{+}) = ' + f3(I0) + ' A = I_0'); rich($('rf'), 'i(∞) = ' + f3(s.A) + ' A = V_s ÷ R');
  rich($('rz'), 'K_1 = ' + f3(s.A) + ' A, K_2 = ' + f3(s.B) + ' A'); rich($('rw'), 'plot: 0 to ' + f3(tw) + ' s');
  rich($('rx'), held ? 'plot length held at ' + (held === 'long' ? T_MAX : T_MIN) + ' s' : '');
  /* the live equations, with real fractions: I(s) = (I₀s + V_s/L)/(s(s + a)) = K₁/s + K₂/(s + a) */
  const out = [], Is = function () { return [Mi('I'), Mo('('), Mi('s'), Mo(')'), Mo('=')]; };
  const den1 = function () { return Mrow(Mi('s'), Mo('+'), Mn(f3(s.a))); };
  if (Math.abs(s.num0) > EPS_I) out.push(mline('li', Is().concat([Mfrac(Mrow.apply(null, terms([[s.num1, function (v) { return [Mn(v), Mi('s')]; }], [s.num0, function (v) { return [Mn(v)]; }]])), Mrow(Mi('s'), Mo('('), Mi('s'), Mo('+'), Mn(f3(s.a)), Mo(')')))])));
  else out.push(mline('li', Is().concat([Mfrac(Mn(f3(s.num1)), den1()), Mt('   ('), Msub('V', 's'), Mt(' = 0: the s cancels)')])));
  out.push(mline('li', Is().concat(terms([[s.A, function (v) { return [Mfrac(Mn(v), Mi('s'))]; }], [s.B, function (v) { return [Mfrac(Mn(v), den1())]; }]]))));
  out.push(mline('li', [Mi('i'), Mo('('), Mi('t'), Mo(')'), Mo('=')].concat(uTerms([[s.A, function (v) { return [Mn(v)]; }], [s.B, function (v) { return [Mn(v), Msup(Mi('e'), Mrow(Mo(MINUS), Mn(f3(s.a)), Mi('t')))]; }]]), [Mt(' A, positive clockwise')])));
  out.push(mline('lo', [Mt('check: '), Mi('i'), Mo('('), Msup(Mn(0), Mo('+')), Mo(')'), Mo('='), Msub('K', '1'), Mo('+'), Msub('K', '2'), Mo('='), Mn(f3(s.A + s.B)), Mt(' A'), Mo('='), Msub('I', '0')]));
  out.push(mline('lo', [Mt('check: '), Mi('i'), Mo('('), Mi('∞'), Mo(')'), Mo('='), Mfrac(Msub('V', 's'), Mi('R')), Mo('='), Mn(f3(s.A)), Mt(' A')]));
  /* plain-words warnings at the edges */
  const warn = [];
  if (Math.abs(s.B) < EPS_I) warn.push('I_0 = V_s ÷ R: the inductor already carries its final current. The factor (s + ' + f3(s.a) + ') cancels, K_2 = 0, and there is no transient.');
  if (V === 0) warn.push('V_s = 0: no source after t = 0. This is the source-free decay of C25: i(t) = ' + f3(I0) + 'e^{−' + f3(s.a) + 't}u(t) A, ending at 0.');
  if (I0 < 0) warn.push('I_0 is negative: at 0^{−} the current flows anticlockwise, ' + f3(-I0) + ' A.');
  if (I0 * s.A < 0 && Math.abs(s.B) > EPS_I) {
    const tz = Math.log(-s.B / s.A) / s.a;
    if (tz > 0) warn.push('i(t) changes direction at t = ' + f3(tz) + ' s, where K_1 + K_2e^{−at} = 0.');
  }
  if (held === 'long') warn.push('5τ = ' + f3(want) + ' s is longer than the plot\'s ' + T_MAX + ' s limit: the curve has not settled at the right edge.');
  if (held === 'short') warn.push('5τ = ' + f3(want) + ' s is shorter than the plot\'s ' + T_MIN + ' s minimum: the transient is squeezed into the left of the plot.');
  warn.forEach(function (w) { const d = H('div', { 'class': 'warn' }); rich(d, w); out.push(d); });
  setKids($('liveeq'), out);
  $('liveeq').classList.toggle('clip', warn.length > 0);
}
/** Build the lab: the four sliders, at their starting values. */
function lab() {
  [['V', LAB_DEF.V], ['R', LAB_DEF.R], ['L', LAB_DEF.L], ['I0', LAB_DEF.I0]].forEach(function (q) {
    $(q[0]).value = q[1];
    $(q[0]).addEventListener('input', labDraw);
  });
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
    const lines = ['ECE 2003 · s-Domain Circuit Analysis ' + $('badge').textContent + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the figures the page prints). */
function checkModel() {
  const at = function (x, y) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y) || 1)) - SIG + 1) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  /* Predict and slides 1 to 4: I₀ = 6/2 = 3 A; I(s) = (3s + 10)/(s(s + 2)) = 5/s − 2/(s + 2). */
  const P = SHOWN.pre, s = solveRL(P.V, P.R, P.L, P.I0);
  if (!at(P.Vold / P.R, P.I0) || !at(s.A, P.iEnd) || !at(s.tau, P.tau)) fail('predict');
  if (!at(P.L * P.I0, SHOWN.s1.LI0)) fail('slide 1');
  const C3 = SHOWN.s3;
  if (!at(P.L * P.I0 / P.L, C3.num[0]) || !at(P.V / P.L, C3.num[1]) || !at(C3.num[1] / s.a, C3.K1) || !at((C3.num[0] * -s.a + C3.num[1]), C3.K2num)
    || !at(C3.K2num / -s.a, C3.K2) || !at(s.A, C3.K1) || !at(s.B, C3.K2)) fail('slide 3');
  const D = SHOWN.s4;
  if (!at(s.i(0), D.i0p) || !at(s.A, D.iinf) || !at(-s.a, D.pole) || !at(s.tau, D.tau) || !at(P.V - P.R * P.I0, D.vL0) || Math.abs(P.Vold - P.R * P.I0 - D.vLm) > 1e-12) fail('slide 4');
  /* Slide 5: v_C(0⁻) = 16 × 2/4; node A held at V_A(s) = 10/s; KCL at B: V_B(s)(1/2 + s + 1/2) − V_A(s)(1/2) = 8, so V_B(s)(s + 1) = 5/s + 8. */
  const E = SHOWN.s5, g = 1 / E.R1 + 1 / E.R2;
  if (!at(E.Vold * E.R2 / (E.R1 + E.R2), E.v0) || !at(E.C * E.v0, E.Cv0) || !at(E.Cv0, E.num[0]) || !at(E.V / E.R1, E.num[1]) || !at(E.num[1] / (g / E.C), E.K1)
    || !at(E.v0 - E.K1, E.K2) || !at(E.C / g, E.tau) || !at(-E.K2 / E.tau * E.C, E.iC) || !at(E.V * E.R2 / (E.R1 + E.R2), E.K1)) fail('slide 5');
  /* Slide 6: 10 cos 10t V: |I| = 10/|2 + j10|, angle −tan⁻¹(10/2); the full I(s) = 10s/((s² + 100)(s + 2)) + 3/(s + 2). */
  const F = SHOWN.s6, Zm = Math.hypot(P.R, F.w * P.L);
  if (!at(F.w * P.L, F.X) || !at(10 / Zm, F.mag) || !at(-Math.atan2(F.w * P.L, P.R) * 180 / Math.PI, F.ang) || !at(P.I0, F.num[0]) || !at(10, F.num[1]) || !at(P.I0 * F.w * F.w, F.num[2])
    || !at(10 * -2 / (4 + F.w * F.w) + P.I0, F.Ktr) || !at(5 / Zm, F.K) || !at(2 * 5 / Zm, F.mag)) fail('slide 6');
  /* Exit ticket: 12 V, 4 Ω, 2 H, I₀ = 1 A at 0.5 s; (2s + 12)/(s(s + 4)); slide 5 with v_C(0⁻) = 2 V; |10/(6 + j8)|. */
  const X = SHOWN.exit, s1 = solveRL(12, 4, 2, 1);
  if (!at(s1.i(0.5), X.q1) || !at(12 / 4, X.q2K1) || !at((2 * -4 + 12) / -4, X.q2) || !at(2 - E.K1, X.q3) || !at(10 / Math.hypot(6, 10 * 0.8), X.q4)) fail('exit ticket');
  const Q = SHOWN.exp, e2 = solveRL(10, 2, 1, -2), e3 = solveRL(10, 2, 0.5, 3), e4 = solveRL(10, 4, 1, 3);
  if (Math.abs(solveRL(10, 2, 1, 5).B - Q.e1.K2) > 1e-12) fail('experiment 1');
  if (!at(e2.B, Q.e2.K2) || !at(Math.log(-e2.B / e2.A) / e2.a, Q.e2.tz)) fail('experiment 2');
  if (!at(-e3.a, Q.e3.pole) || !at(e3.tau, Q.e3.tau)) fail('experiment 3');
  if (!at(e4.A, Q.e4.K1) || !at(e4.B, Q.e4.K2) || !at(-e4.a, Q.e4.pole)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
