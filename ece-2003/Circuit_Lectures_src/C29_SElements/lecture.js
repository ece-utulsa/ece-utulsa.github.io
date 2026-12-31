/* C29 CIRCUIT ELEMENTS IN THE s-DOMAIN v1.0.0 (C29_SElements/lecture.js)
   The page "C29 Circuit Elements in the s-Domain" slide mockups (172,855 bytes, SHA-256 495d5fea…27bf25), the first
   Week 14 lecture: the opening (a switched RC circuit's differential equation becomes algebra), six teaching slides
   (slide 1 the derivative property and why 0⁻, slide 2 the resistor and the capacitor's two models, slide 3 the
   inductor's two models, slide 4 impedance and admittance in s, slide 5 the initial- and final-value theorems, slide 6
   the RC circuit solved in s and checked), the summary with a checked exit ticket, the element-model lab and four
   experiments with a worksheet. The first release of C29 (v1.0.0). The page markup is C29_SElements/body.html; this
   script runs each player and its staged parts, draws the lab's element model, solves and plots the lab's RC circuit
   with live equations, and keeps the worksheet. Built on shell v05 (its players) and core v2 (its DOM helpers), as C22.
   The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, time-invariant R, L and C; each time function zero-based at the switching instant t = 0; the
   transform runs from 0⁻, so the stored values are v_C(0⁻) and i_L(0⁻). Lab part 2: V_s switched at t = 0 through R
   onto C holding v_C(0⁻): V_C(s) = V_s/s + (v_C(0⁻) − V_s)/(s + 1/τ), τ = RC. Voltages in V, currents in A, R in Ω,
   C in F, L in H, time in s; a transform carries its time function's unit times s (shown without a unit).
   Sign conventions: every current enters the + terminal of its element (passive sign convention); the lab's i(t) is
   positive clockwise, from the source's + through R into the capacitor's + plate. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a shown number (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a number smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const RICH_RE = /(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\})/;   /* _x, _{xy} a subscript, ^{xy} a superscript (the page's rich()) */
const SVG_SUB_DY = 4, SVG_SUP_DY = 7;     /* SVG user units: subscript drop and superscript rise, as the page's figures */
const SVG_SCRIPT_FS = '85%';              /* SVG sub- and superscript size, as the page's figures */
const EPS_TERM = 1e-9;                    /* a live-equation coefficient smaller than this in size is dropped (zero) */
/* Lab: the page's controls as the lab opens (slides 2 and 6). Part 1: one element; part 2: the RC circuit. */
const LAB_DEF = { el: 'C', model: 's', k: 0.5, x0: 1.8, V: 2, R: 5, C: 0.5, v0: 1.8 };   /* -, -, F or H, V or A, V, Ω, F, V */
const T_MIN = 1, T_MAX = 25;              /* s: the plot runs for five time constants, held inside this range */
const N_TAU = 5;                          /* time constants shown on the plot */
const N_PTS = 240;                        /* samples per lab curve */
const PX0 = 60, PY0 = 474, PW = 520, PH = 160;   /* lab plot frame, SVG user units: left, bottom (origin), width, height */
const N_XTICK = 5, N_YTICK = 4;           /* time-axis steps and voltage-axis steps */
const NICE = [1, 2, 2.5, 5, 10];          /* an axis step is one of these times a power of ten */
const AXIS_PAD = 0.02;                    /* fraction of the voltage span (plus 1 V) added above and below the curve */
const EPS_V = 1e-9;                       /* V: below this a difference counts as zero */
const EPS_AXIS = 1e-12;                   /* V: an axis start smaller than this in size is zero */
const OFF = -20;                          /* SVG units: where a marker with nothing to mark is parked, outside the plot */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  pre: { V: 2, R: 5, C: 0.5, v0: 1.8, i0: 0.04, tau: 2.5 },
  op: { RC: 2.5, num: [4.5, 2], den: [2.5, 1] },
  s1: { K: 3, a: 2, k0: 3, k1: -6 },
  s4: { L: 2, Cw: 0.01, w: 5, XL: 10, XC: -20, R: 5, C: 0.5, Zc: 2 },
  s5: { v0p: 1.8, vinf: 2, pole: -0.4, w: 2, p: 1 },
  s6: { tau: 2.5, Is: 0.2, I: [0.04, 0.4], VCa: 0.08, K1: 2, K2: -0.2, i0: 0.04, dvdt: 0.08 },
  exit: { q1: 1, q2: 8, q3: 6, q3init: 4, q4: 4.53 },
  exp: { e1: { ser: 1.8, Z: 2, par: 0.9 }, e3: { i0: -0.6, K2: 3 }, e4: { vtau: 1.93, tau2: 5 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const EXIT_TOL_ABS = 0.011;               /* absolute tolerance for answers near zero (the answer's unit), as on the page */
const WS_KEY = 'ece2003-C29-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C29_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The question', 'A differential equation', 'Algebra in s', 'The plan'],
  s1: ['The transform', 'By parts', 'The property', 'Why 0⁻', 'In circuits'],
  s2: ['R, and C\'s law', 'Parallel model', 'Series model', 'Directions', 'Source transformation'],
  s3: ['L\'s law', 'Series model', 'Parallel model', 'Directions', 'Source transformation'],
  s4: ['V = ZI', 'Z(s)', 'Y(s)', 's = jω', 'Combining'],
  s5: ['Initial value', 'Final value', 'It works', 'It fails: cos 2t', 'It fails: e^{t}'],
  s6: ['The circuit', 'Draw it in s', 'KVL', 'V_C(s)', 'Check', 'In time']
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
/** The players of slide 1 (the derivative), slide 2 (R and C), slide 3 (L), slide 4 (impedance), slide 5 (the
    theorems) and slide 6 (the worked RC circuit). */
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
/* Part 1 draws one element's s-domain model (capacitor or inductor, series or parallel) with its values. Part 2 solves
   slide 6's circuit for any values: V_s switched at t = 0 through R onto C holding v_C(0⁻). KVL in s gives
   V_C(s) = V_s/s + (v_C(0⁻) − V_s)/(s + a), a = 1/(RC); v_C(t) = V_s + (v_C(0⁻) − V_s)e^{−at};
   i(t) = (V_s − v_C(0⁻))/R · e^{−at}, positive clockwise. */
/** The checked radio button's value in group n. */
function pick(n) { return document.querySelector('input[name="' + n + '"]:checked').value; }
/** Part 1: show the chosen model and its values; returns the setting. */
function labModel() {
  const E = pick('mel'), md = pick('mmo'), k = +$('mk').value, x0 = +$('m0').value, isC = E === 'C';
  putText('mkn', isC ? 'C' : 'L'); putText('vmk', f3(k) + (isC ? ' F' : ' H'));
  $('mk').setAttribute('aria-valuetext', f3(k) + (isC ? ' farads' : ' henries'));
  rich($('m0n'), isC ? 'v(0^{−})' : 'i(0^{−})'); putText('vm0', f3(x0) + (isC ? ' V' : ' A'));
  $('m0').setAttribute('aria-valuetext', f3(x0) + (isC ? ' volts' : ' amperes'));
  const id = { Cs: 'mCs', Cp: 'mCp', Ls: 'mLs', Lp: 'mLp' }[E + md];
  ['mCs', 'mCp', 'mLs', 'mLp'].forEach(function (g) { $(g).classList.toggle('hid', g !== id); });
  putText('mCsV', f3(x0)); putText('mCpV', f3(k * x0)); putText('mLsV', f3(k * x0)); putText('mLpV', f3(x0));
  rich($('mz'), (isC ? 'C = ' : 'L = ') + f3(k) + (isC ? ' F' : ' H'));
  rich($('ms'), (isC ? 'v(0^{−}) = ' : 'i(0^{−}) = ') + f3(x0) + (isC ? ' V' : ' A'));
  rich($('mn1'), md === 's' ? 'series model: KVL' : 'parallel model: KCL');
  rich($('mn2'), { Cs: 'source: + towards +', Cp: 'source points towards +', Ls: 'source: + towards −', Lp: 'source points + to −' }[E + md]);
  rich($('mn3'), 'I(s) enters the + terminal'); rich($('mn4'), x0 === 0 ? 'no stored energy: the source is 0' : '');
  return { E: E, md: md, k: k, x0: x0, isC: isC };
}
/** v_C(t), i(t) and the s-domain pieces of the RC circuit at V (V), R (Ω), C (F), v0 (V). */
function solveRC(V, R, C, v0) {
  const tau = R * C, a = 1 / tau, d = V - v0;   /* s, 1/s, V */
  return { tau: tau, a: a, d: d, vC: function (t) { return V - d * Math.exp(-a * t); }, i0: d / R };
}
/** A "nice" axis range [start, end, step] covering lo..hi in N_YTICK steps: the smallest step, a NICE multiple of a
    power of ten, whose N_YTICK steps from a multiple of it below lo reach hi. */
function niceRange(lo, hi) {
  if (hi - lo < EPS_V) { lo -= 1; hi += 1; }
  const raw = (hi - lo) / N_YTICK;
  let p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (;;) {
    for (let j = 0; j < NICE.length; j++) {
      const m = NICE[j] * p, a = Math.floor(lo / m + EPS_AXIS) * m;
      if (m >= raw - EPS_AXIS && a + N_YTICK * m >= hi - EPS_V) return [a, a + N_YTICK * m, m];
    }
    p *= 10;
  }
}
/** Axis tick value v printed with the decimals its step needs (three significant figures would print 9.99, 10, 10, 10
    on a narrow axis), true minus. */
function tick(v, step) {
  const e = Math.floor(Math.log10(step) + EPS_V), dp = Math.max(0, -e + (Math.abs(step / Math.pow(10, e) - 2.5) < EPS_V ? 1 : 0));
  const t = String(+v.toFixed(dp));
  return t === '-0' ? '0' : t.replace('-', MINUS);
}
/** Part 2: readouts, plot and warnings of the RC circuit; returns the setting, its solution and its warnings. */
function labRC() {
  const V = +$('V').value, R = +$('R').value, C = +$('C').value, v0 = +$('v0s').value, s = solveRC(V, R, C, v0);
  putText('vV', f3(V) + ' V'); putText('vR', f3(R) + ' Ω'); putText('vC', f3(C) + ' F'); putText('v0', f3(v0) + ' V');
  $('V').setAttribute('aria-valuetext', f3(V) + ' volts'); $('R').setAttribute('aria-valuetext', f3(R) + ' ohms');
  $('C').setAttribute('aria-valuetext', f3(C) + ' farads'); $('v0s').setAttribute('aria-valuetext', f3(v0) + ' volts');
  putText('lV', f3(V) + ' V'); putText('lR', f3(R) + ' Ω'); putText('lC', f3(C) + ' F'); putText('l0', f3(v0) + ' V');
  const want = N_TAU * s.tau, tw = Math.min(T_MAX, Math.max(T_MIN, want)), held = want > T_MAX ? 'long' : want < T_MIN ? 'short' : '';
  const lo = Math.min(V, v0), hi = Math.max(V, v0), ax = niceRange(lo - AXIS_PAD * (hi - lo + 1), hi + AXIS_PAD * (hi - lo + 1)), ya = ax[0], yb = ax[1];
  const X = function (t) { return PX0 + t / tw * PW; }, Y = function (v) { return PY0 - (v - ya) / (yb - ya) * PH; };
  for (let k = 0; k <= N_XTICK; k++) putText('lx' + k, f3(tw * k / N_XTICK));
  for (let k = 0; k <= N_YTICK; k++) putText('ly' + k, tick(ya + (yb - ya) * k / N_YTICK, (yb - ya) / N_YTICK));
  const pts = [];
  for (let k = 0; k <= N_PTS; k++) { const t = tw * k / N_PTS; pts.push(X(t).toFixed(1) + ',' + Y(s.vC(t)).toFixed(1)); }
  $('lcv').setAttribute('points', pts.join(' '));
  ['y1', 'y2'].forEach(function (a) { $('lfin').setAttribute(a, Y(V).toFixed(1)); });
  $('lp0').setAttribute('cx', X(0)); $('lp0').setAttribute('cy', Y(v0).toFixed(1));
  const tx = s.tau <= tw ? X(s.tau) : OFF;
  ['x1', 'x2'].forEach(function (a) { $('ltau').setAttribute(a, tx); });
  $('ltau').setAttribute('y2', s.tau <= tw ? Y(s.vC(s.tau)).toFixed(1) : PY0);
  rich($('rt'), 'τ = RC = ' + f3(s.tau) + ' s'); rich($('r0'), 'v_C(0^{+}) = ' + f3(v0) + ' V'); rich($('rf'), 'v_C(∞) = ' + f3(V) + ' V');
  const dir = Math.abs(s.d) < EPS_V ? 'no current' : s.d > 0 ? 'clockwise' : 'anticlockwise';
  rich($('ri'), 'i(0^{+}) = ' + f3(s.i0) + ' A, ' + dir); rich($('rw'), 'plot: 0 to ' + f3(tw) + ' s'); rich($('rx'), '');
  /* plain-words warnings at the edges */
  const warn = [];
  if (Math.abs(s.d) < EPS_V) warn.push('v_C(0^{−}) = V_s: the capacitor already sits at the source voltage. The transient term, over (s + 1/τ), has coefficient v_C(0^{−}) − V_s = 0, so there is no transient and no current.');
  else if (s.d < 0) warn.push('v_C(0^{−}) is above V_s: the capacitor discharges. i is negative: ' + f3(-s.i0) + ' A flows anticlockwise at 0^{+}, out of the capacitor\'s + plate.');
  if (V === 0) warn.push('V_s = 0: the source is 0 V, so only the stored charge acts. This is the source-free discharge of C25: v_C(t) = ' + f3(v0) + 'e^{−' + f3(s.a) + 't}u(t) V.');
  if (held === 'long') warn.push('5τ = ' + f3(want) + ' s is longer than the plot\'s ' + T_MAX + ' s limit: the curve has not settled at the right edge.');
  if (held === 'short') warn.push('5τ = ' + f3(want) + ' s is shorter than the plot\'s ' + T_MIN + ' s minimum: the transient is squeezed into the left of the plot.');
  if (held) rich($('rx'), 'plot length held at ' + (held === 'long' ? T_MAX : T_MIN) + ' s');
  rich($('lnote'), Math.abs(ya) > EPS_AXIS ? 'voltage axis starts at ' + f3(ya) + ' V, not 0' : '');
  return { V: V, R: R, C: C, v0: v0, s: s, warn: warn };
}
/** The live equations of both parts, with real fractions, and the warnings of both parts. */
function labLive() {
  const m = labModel(), r = labRC(), L = $('liveeq'), k = m.k, x0 = m.x0, out = [];
  const Is = function () { return [Mi('I'), Mo('('), Mi('s'), Mo(')')]; }, Vs = function () { return [Mi('V'), Mo('('), Mi('s'), Mo(')')]; };
  const overS = function (v) { return [Mfrac(Mn(v), Mi('s'))]; }, num = function (v) { return [Mn(v)]; };
  const Zs = function () { return [Mi('Z'), Mo('('), Mi('s'), Mo(')'), Mo('=')]; };
  if (m.isC) {
    out.push(mline('lo', Zs().concat([Mfrac(Mn(1), Mrow(Mi('s'), Mi('C'))), Mo('='), Mfrac(Mn(1), Mrow(Mn(f3(k)), Mi('s'))), Mo('='), Mfrac(Mn(f3(1 / k)), Mi('s')), Mt(' Ω')])));
    if (m.md === 's') out.push(mline('lv', Vs().concat([Mo('=')], terms([[1, function () { return [Mfrac(Mrow.apply(null, Is()), Mrow(Mn(f3(k)), Mi('s')))]; }], [x0, overS]]))));
    else out.push(mline('li', Is().concat([Mo('=')], terms([[k, function (v) { return [Mn(v), Mi('s')].concat(Vs()); }], [-k * x0, num]]))));
  } else {
    out.push(mline('lo', Zs().concat([Mi('s'), Mi('L'), Mo('='), Mn(f3(k)), Mi('s'), Mt(' Ω')])));
    if (m.md === 's') out.push(mline('lv', Vs().concat([Mo('=')], terms([[k, function (v) { return [Mn(v), Mi('s')].concat(Is()); }], [-k * x0, num]]))));
    else out.push(mline('li', Is().concat([Mo('=')], terms([[1, function () { return [Mfrac(Mrow.apply(null, Vs()), Mrow(Mn(f3(k)), Mi('s')))]; }], [x0, overS]]))));
  }
  const sol = r.s, a = sol.a, ex = function (v) { return [Mn(v), Msup(Mi('e'), Mrow(Mo(MINUS), Mn(f3(a)), Mi('t')))]; };
  /* V_C(s) = V_s/s + (v_C(0⁻) − V_s)/(s + a); v_C(t) = V_s + (v_C(0⁻) − V_s)e^{−at}; i = (V_s − v_C(0⁻))/R · e^{−at} */
  out.push(mline('lv', [Msub('V', 'C'), Mo('('), Mi('s'), Mo(')'), Mo('=')].concat(terms([[r.V, overS], [r.v0 - r.V, function (v) { return [Mfrac(Mn(v), Mrow(Mi('s'), Mo('+'), Mn(f3(a))))]; }]]))));
  out.push(mline('lv', [Msub('v', 'C'), Mo('('), Mi('t'), Mo(')'), Mo('=')].concat(uTerms([[r.V, num], [r.v0 - r.V, ex]]), [Mt(' V')])));
  out.push(mline('li', [Mi('i'), Mo('('), Mi('t'), Mo(')'), Mo('=')].concat(uTerms([[sol.d / r.R, ex]]), [Mt(' A, positive clockwise')])));
  const w = r.warn.slice();
  if (m.x0 === 0) w.unshift('Part 1: the initial condition is 0, so the source in the model is 0 and the element is its impedance alone.');
  else if (m.x0 < 0) w.unshift('Part 1: the initial condition is negative, so the source\'s value is negative: it pushes the other way from the drawn direction.');
  w.forEach(function (x) { const d = H('div', { 'class': 'warn' }); rich(d, x); out.push(d); });
  setKids(L, out);
  L.classList.toggle('clip', w.length > 0);
}
/** Build the lab: the two radio groups and six sliders, at their starting values. */
function lab() {
  document.querySelector('input[name="mel"][value="' + LAB_DEF.el + '"]').checked = true;
  document.querySelector('input[name="mmo"][value="' + LAB_DEF.model + '"]').checked = true;
  [['mk', LAB_DEF.k], ['m0', LAB_DEF.x0], ['V', LAB_DEF.V], ['R', LAB_DEF.R], ['C', LAB_DEF.C], ['v0s', LAB_DEF.v0]].forEach(function (q) {
    $(q[0]).value = q[1];
    $(q[0]).addEventListener('input', labLive);
  });
  document.querySelectorAll('input[name="mel"],input[name="mmo"]').forEach(function (e) { e.addEventListener('change', labLive); });
  labLive();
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
    const lines = ['ECE 2003 · Circuit Elements in the s-Domain ' + $('badge').textContent + ' · Experiments', '',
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
  const P = SHOWN.pre, s = solveRC(P.V, P.R, P.C, P.v0);
  if (!at(s.i0, P.i0) || !at(s.tau, P.tau)) fail('predict');
  /* Opening: 2.5[sV − 1.8] + V = 2/s, so V(s)(2.5s + 1) = 2/s + 4.5, V(s) = (4.5s + 2)/(s(2.5s + 1)). */
  const O = SHOWN.op;
  if (!at(P.R * P.C, O.RC) || !at(O.RC * P.v0, O.num[0]) || !at(P.V, O.num[1]) || !at(O.RC, O.den[0]) || O.den[1] !== 1) fail('opening');
  /* Slide 1: f = 3e^{−2t}: sF(s) − f(0⁻) = 3s/(s + 2) = 3 − 6/(s + 2). */
  const A = SHOWN.s1;
  if (!at(A.K, A.k0) || !at(-A.K * A.a, A.k1)) fail('slide 1');
  /* Slide 4: jωL and 1/(jωC); 5 Ω with 0.5 F: Z = 5 + 2/s. */
  const D = SHOWN.s4;
  if (!at(D.w * D.L, D.XL) || !at(-1 / (D.w * D.Cw), D.XC) || !at(1 / D.C, D.Zc)) fail('slide 4');
  /* Slide 5: sV_C(s) = (4.5s + 2)/(2.5s + 1): 1.8 V as s → ∞, 2 V as s → 0, pole −1/2.5. */
  const E = SHOWN.s5;
  if (!at(O.num[0] / O.den[0], E.v0p) || !at(O.num[1] / O.den[1], E.vinf) || !at(-O.den[1] / O.den[0], E.pole)) fail('slide 5');
  /* Slide 6: (5 + 2/s)I = 0.2/s, so I = 0.2/(5s + 2) = 0.04/(s + 0.4); V_C = (2/s)I + 1.8/s = 2/s − 0.2/(s + 0.4). */
  const F = SHOWN.s6;
  if (!at(F.Is, P.V - P.v0) || !at(F.Is / P.R, F.I[0]) || !at(1 / s.tau, F.I[1]) || !at(F.I[0] / P.C, F.VCa) || !at(F.VCa / F.I[1] + P.v0, F.K1)
    || !at(-F.VCa / F.I[1], F.K2) || !at(s.i0, F.i0) || !at(-F.K2 * F.I[1], F.dvdt) || !at(P.C * F.dvdt, F.i0)) fail('slide 6');
  /* Exit ticket: Cv(0⁻), Li(0⁻), final and initial value of (4s + 18)/(s(s + 3)), slide 6 with 6 V, 2 Ω, 1 F, 2 V at 2 s. */
  const X = SHOWN.exit, s4 = solveRC(6, 2, 1, 2);
  if (!at(0.2 * 5, X.q1) || !at(4 * 2, X.q2) || !at(18 / 3, X.q3) || !at(4, X.q3init) || !at(s4.vC(2), X.q4)) fail('exit ticket');
  const Q = SHOWN.exp, s3 = solveRC(2, 5, 0.5, 5);
  if (!at(P.v0, Q.e1.ser) || !at(1 / P.C, Q.e1.Z) || !at(P.C * P.v0, Q.e1.par) || !at(Q.e1.ser / Q.e1.Z, Q.e1.par)) fail('experiment 1');
  if (!at(s3.i0, Q.e3.i0) || !at(-s3.d, Q.e3.K2)) fail('experiment 3');
  if (!at(s.vC(s.tau), Q.e4.vtau) || !at(2 * P.R * P.C, Q.e4.tau2)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
