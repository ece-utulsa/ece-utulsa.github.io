/* C27 THE LAPLACE TRANSFORM AND ITS TABLE v1.0.0 (C27_Laplace/lecture.js)
   The page "C27 The Laplace Transform and Its Table" slide mockups (C27_The_Laplace_Transform_and_Its_Table_v1.0.0_
   mockups.html, 200,012 bytes, SHA-256 66418c49…5289b8): the opening (why circuits need a transform), six teaching
   slides (slide 1 the definition and what s means, slide 2 three transforms from the definition, slide 3 the table of
   pairs, slide 4 linearity and the two shifts, slide 5 derivatives, integrals and the initial and final value
   theorems, slide 6 C26's underdamped current transformed), the summary with a checked exit ticket, the transform lab
   and four experiments with a worksheet. The first release of C27 (v1.0.0). The page markup is C27_Laplace/body.html;
   this script runs each player and its staged parts, draws and explains the lab and keeps the worksheet. Built on shell
   v05 (its players) and core v2 (its DOM helpers), as C22. The page has no charge dots, so no Freeze dots button.
   Model: the one-sided Laplace transform F(s) = ∫ from 0⁻ to ∞ of f(t)e^{−st} dt, s = σ + jω (σ in Np/s, ω in rad/s,
   s in 1/s). A voltage v(t) in V has a transform V(s) in V·s; a current in A has one in A·s. Every pair holds for t ≥ 0.
   The lab: nine circuit waveforms v(t) with amplitude A (V; V/s for the ramp and t e^{−at}; V·s for the impulse), decay
   rate a (Np/s) and angular frequency ω (rad/s); time t in s.
   Sign conventions: a current arrow enters the + terminal of its capacitor or inductor (the passive sign convention), so
   C26's discharge current is negative; a pole at s = −a with a > 0 lies in the left half-plane and decays. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a readout (the page's f3) */
const SHOW_ZERO = 5e-10;                  /* a readout smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const TINY = 1e-12;                       /* a slider value smaller than this in size is taken as exactly 0 */
/* Numbers the slides show, checked against the model in checkModel and by the independent check. */
const SHOWN = {
  rc: { V: 12, R: 2000, C: 100e-6, V0: 4, tau: 0.2, a: 5, K1: 12, K2: -8, top: [4, 60], ivt: 4, fvt: 12 },   /* opening, slides 1, 2 and 5, predict: V, Ω, F, V, s, 1/s, V, V */
  s1: { s: 2, area: 4.86 },                                                                          /* 1/s, V·s */
  s4: { ramp: [2, 4], top: [4, 2], shiftA: 2, shiftW: 4, shiftB: 16, steps: [[3, 0], [-5, 1], [2, 2]] },   /* V/s and V; Np/s, rad/s; V at s */
  s5: { trapW: 3 },                                                                                  /* rad/s */
  rlc: { R: 10, L: 1e-3, C: 1e-6, V0: 10, I0: 0, alpha: 5000, wd: 31225, wd2: 975e6, amp: -0.320, b1: 1e4, b0: 1e9, slope: -1e4 },   /* Ω, H, F, V, A, Np/s, rad/s, (rad/s)², A, 1/s, 1/s², A/s */
  exit: { q1: 0.12, q2: 20, q3: 6.32, q4: 2 },                                                       /* s, A/s, V·s, V */
  exp: { e1: { A: 10, a1: 1, v1: 3.68, t1: 1, a4: 4, t4: 0.25 }, e2: { a: 1, w: 4, T: 1.57 }, e3: { A: 5, w: 3 }, e4: { A: 10, a: 2, tp: 0.5, peak: 1.84 } }   /* V, Np/s, V, s; Np/s, rad/s, s; V, rad/s; V/s, Np/s, s, V */
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C27-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C27_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Rich text (the page's rich()): _x or _{..} a subscript, ^x or ^{..} a superscript, \f{num}{den} a stacked fraction
   (in a figure, num/den). SVG sub- and superscripts drop or rise this far (user units) at these sizes. */
const FIG_SUB_DY = 4, FIG_SUP_DY = 7, FIG_SUB_FS = '85%', FIG_SUP_FS = '72%';
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['C25: guess, then fit', 'C26: two constants', 'Algebra instead', 'The road'],
  s1: ['The integral', 'An area', 's = σ + jω', 'Why 0⁻', 't ≥ 0 only'],
  s2: ['The step', 'e⁻ᵃᵗ', 'The impulse', 'Poles, zeros'],
  s3: ['Impulse, step, ramp', 'Exponentials', 'Sine, cosine', 'Damped', 'Read the poles'],
  s4: ['Linearity', 'Frequency shift', 'Time shift', 'Whole shift'],
  s5: ['Derivatives', 'Integrals', 'Initial value', 'Final value', 'A trap'],
  s6: ['C26’s current', 'The pair', 'I(s)', 'Its poles', 'Check']
};
/* Lab: the time plot and the s-plane (SVG user units), and which sliders each waveform uses. */
const T_MAX = 6;                          /* s, right end of the time plot */
const TP = { x0: 78, y0: 250, w: 552, h: 205 };   /* time plot frame: left, bottom (origin), width, height (left margin holds a six-character tick label) */
const TITLE_DY = 8, IMPL_DX = 80;          /* the value-axis title above the frame; the impulse's label on that row, this far right of the frame */
const SP = { x0: 70, y0: 276, w: 540, h: 250, sa: -8, sb: 3, wa: -12, wb: 12 };   /* s-plane frame, and its range: σ in Np/s, jω in rad/s */
const SP_SIG_STEP = 2, SP_W_STEP = 5;     /* s-plane tick steps: Np/s along σ, rad/s along jω */
const N_T = 480;                          /* samples on the time curve */
const N_STEP = 4;                         /* about this many value-axis steps */
const NICE = [1, 2, 2.5, 5, 10];          /* a value-axis step is one of these times a power of ten */
const IMP_DX = 10;                        /* the impulse arrow is drawn this far right of the value axis so the two arrows do not merge */
const IMP_INSET = 14;                      /* the impulse arrow's tip stops this far inside the plot */
const CLIP_PAD = 4;                       /* the curve is held this far beyond the plot frame */
const AX_OVER = 16, SP_AX_OVER = 14;      /* axis arrows run this far past the frame (time plot, s-plane) */
const TICK = 6, SP_TICK = 5;              /* tick lengths */
const TICK_LX = 10, TICK_LY = 5, T_LABEL_DY = 26, AXIS_TITLE_DY = 44;   /* tick label offsets and the time-axis title drop (clear of the axis arrowhead) */
const SP_TITLE_DY = 14, SP_TITLE_DX = 13, SP_TOP_DY = 2;   /* s-plane axis titles: σ above its axis, jω right of its axis, clear of the arrowheads */
const SP_TICK_DY = 29, SP_TICK_DY2 = 42, SP_TICK_DY3 = 58, SP_TICK_UP = 10, SP_TICK_DX = 15;   /* s-plane σ tick labels below the axis (clear of a pole's cross), jω labels right of it */
const POLE_R = 7;                         /* half-width of a pole's cross and radius of a zero's circle */
const PLAB_DX = 12, PLAB_DY = 12, PLAB_DN = 26, NLAB_DX = 10, NLAB_DY = 24, NLAB_UP = 12, NLAB_FAR = 16;   /* a pole's label (above or below it), and its "×2" mark, from the pole */
const LAB_GAP = 2;                        /* SVG units kept clear around every s-plane label */
const OUTSIDE_COST = 1e6;                 /* placement cost per SVG unit of a label outside its figure (always worse than any overlap) */
const OFF = -400;                         /* SVG x: where an unused label is parked, outside the figure */
const USES = { u: '', d: '', r: '', e: 'a', te: 'a', sin: 'w', cos: 'w', ds: 'aw', dc: 'aw' };   /* which sliders each waveform uses */
const AUNIT = { r: 'V/s', te: 'V/s', d: 'V·s' };   /* the unit of A where it is not V */
const SPOKEN_UNIT = { V: 'volts', 'V/s': 'volts per second', 'V·s': 'volt seconds' };
const LAB_START = 'e';                    /* the lab opens on 5e^{−2t} V: slide 2's e^{−at} with a = 2 */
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
/** The players of slide 1 (the definition), slide 2 (three transforms), slide 3 (the table), slide 4 (properties),
    slide 5 (calculus and the two theorems) and slide 6 (a circuit response). */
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
/* A circuit voltage v(t), t ≥ 0, its transform V(s) in V·s from the table (slides 2 and 3), the poles and zeros of V(s),
   and the two theorems of slide 5: the initial value theorem needs V(s) proper (the impulse is not), the final value
   theorem needs every pole of sV(s) in the left half-plane (it fails for a < 0, and on the jω axis). */
/** e^{−at} as rich text: '' for a = 0, the rate left out when it is 1, e^{0.5t} when a < 0. */
function expText(a) {
  if (Math.abs(a) < TINY) return '';
  const r = f3(Math.abs(a)) === '1' ? '' : f3(Math.abs(a));
  return (a > 0 ? 'e^{−' : 'e^{') + r + 't}';
}
/** "s + a" with the sign of a shown ("s" when a = 0). */
function sPlus(a) { return Math.abs(a) < TINY ? 's' : 's' + (a < 0 ? ' − ' : ' + ') + f3(Math.abs(a)); }
/** Everything the plots and readout need for waveform fn at A, a (Np/s), w (rad/s): text forms, the curve, poles,
    zeros, the region where the transform exists, the two theorems and the warnings. */
function labModel(fn, A, a, w) {
  const sa = sPlus(a), sq = Math.abs(a) < TINY ? 's^2' : '(' + sa + ')^2', w2 = f3(w * w), Af = f3(A), Aw = f3(A * w), ex = expText(a);
  const zeroA = Math.abs(a) < TINY, decays = a > 0;
  const md = { poles: [], zeros: [], ivt: null, fvt: null, v0: null, vinf: null, roc: '', vt: '', Vs: '', f: null, imp: false, warn: [] };
  if (fn === 'u') { md.vt = Af; md.Vs = '\\f{' + Af + '}{s}'; md.poles = [[0, 0]]; md.f = function () { return A; }; md.v0 = A; md.ivt = A; md.vinf = A; md.fvt = A; md.roc = 'Re s > 0'; }
  if (fn === 'd') { md.vt = '(' + Af + ' V·s) δ(t)'; md.Vs = Af; md.imp = true; md.f = function () { return 0; }; md.v0 = 0; md.ivt = 'inf'; md.vinf = 0; md.fvt = 0; md.roc = 'every s'; }
  if (fn === 'r') { md.vt = Af + 't'; md.Vs = '\\f{' + Af + '}{s^2}'; md.poles = [[0, 0], [0, 0]]; md.f = function (t) { return A * t; }; md.v0 = 0; md.ivt = 0; md.vinf = 'grows'; md.fvt = 'axis'; md.roc = 'Re s > 0'; }
  if (fn === 'e') {
    md.vt = Af + ex; md.Vs = '\\f{' + Af + '}{' + sa + '}'; md.poles = [[-a, 0]]; md.f = function (t) { return A * Math.exp(-a * t); }; md.v0 = A; md.ivt = A;
    md.vinf = decays ? 0 : (zeroA ? A : 'grows'); md.fvt = decays ? 0 : (zeroA ? A : 'rhp'); md.roc = 'Re s > ' + f3(-a);
  }
  if (fn === 'te') {
    md.vt = Af + 't' + ex; md.Vs = '\\f{' + Af + '}{' + sq + '}'; md.poles = [[-a, 0], [-a, 0]]; md.f = function (t) { return A * t * Math.exp(-a * t); }; md.v0 = 0; md.ivt = 0;
    md.vinf = decays ? 0 : 'grows'; md.fvt = decays ? 0 : (zeroA ? 'axis' : 'rhp'); md.roc = 'Re s > ' + f3(-a);
  }
  if (fn === 'sin') { md.vt = Af + ' sin ' + f3(w) + 't'; md.Vs = '\\f{' + Aw + '}{s^2 + ' + w2 + '}'; md.poles = [[0, w], [0, -w]]; md.f = function (t) { return A * Math.sin(w * t); }; md.v0 = 0; md.ivt = 0; md.vinf = 'swings'; md.fvt = 'axis'; md.roc = 'Re s > 0'; }
  if (fn === 'cos') { md.vt = Af + ' cos ' + f3(w) + 't'; md.Vs = '\\f{' + Af + 's}{s^2 + ' + w2 + '}'; md.poles = [[0, w], [0, -w]]; md.zeros = [[0, 0]]; md.f = function (t) { return A * Math.cos(w * t); }; md.v0 = A; md.ivt = A; md.vinf = 'swings'; md.fvt = 'axis'; md.roc = 'Re s > 0'; }
  if (fn === 'ds' || fn === 'dc') {
    const sn = fn === 'ds';
    md.vt = Af + ex + (sn ? ' sin ' : ' cos ') + f3(w) + 't';
    md.Vs = sn ? '\\f{' + Aw + '}{' + sq + ' + ' + w2 + '}' : '\\f{' + Af + '(' + sa + ')}{' + sq + ' + ' + w2 + '}';
    md.poles = [[-a, w], [-a, -w]];
    if (!sn) md.zeros = [[-a, 0]];
    md.f = sn ? function (t) { return A * Math.exp(-a * t) * Math.sin(w * t); } : function (t) { return A * Math.exp(-a * t) * Math.cos(w * t); };
    md.v0 = sn ? 0 : A; md.ivt = md.v0; md.vinf = decays ? 0 : 'swings'; md.fvt = decays ? 0 : (zeroA ? 'axis' : 'rhp'); md.roc = 'Re s > ' + f3(-a);
  }
  if (USES[fn].indexOf('a') >= 0 && a < 0) md.warn.push('a < 0: the pole is at s = +' + f3(-a) + ', in the right half-plane. v(t) grows without limit; a circuit whose resistance damps it never does this.');
  if ((fn === 'ds' || fn === 'dc') && zeroA) md.warn.push('a = 0: no damping, as in a lossless LC circuit or a sinusoidal source. The poles sit on the jω axis and v(t) never settles.');
  if (fn === 'te' && zeroA) md.warn.push('a = 0: t e^{−at} becomes the ramp t, with its pole at 0 twice; v(t) grows.');
  return md;
}
/** The time plot: value axis rescaled to fit, ticks, the curve (or, for the impulse, a flat line and an arrow). */
function drawTime(md, A) {
  const g = $('lgt'), kids = [], pts = [];
  let lo = 0, hi = 0;
  for (let k = 0; k <= N_T; k++) { const t = T_MAX * k / N_T, v = md.f(t); pts.push([t, v]); if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
  if (md.imp) { lo = Math.min(0, A); hi = Math.max(0, A); }
  if (hi - lo < SHOW_ZERO) { hi = 1; lo = -1; }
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
  kids.push(svgText(TP.x0 + TP.w + AX_OVER, TP.y0 + AXIS_TITLE_DY, 'ts', 'end', 't, s'), svgText(TP.x0 + 8, TP.y0 - TP.h - TITLE_DY, 'ts f-blue', 'start', 'v(t), V'));
  setKids(g, kids);
  const imp = $('limp'), il = $('limpl');
  if (md.imp) {
    $('lcv').setAttribute('points', X(0).toFixed(1) + ',' + y0.toFixed(1) + ' ' + X(T_MAX).toFixed(1) + ',' + y0.toFixed(1));
    const yt = A > 0 ? TP.y0 - TP.h + IMP_INSET : TP.y0 - IMP_INSET;
    imp.setAttribute('x1', X(0) + IMP_DX); imp.setAttribute('x2', X(0) + IMP_DX); imp.setAttribute('y1', y0); imp.setAttribute('y2', yt);
    il.setAttribute('x', TP.x0 + IMPL_DX); il.setAttribute('y', TP.y0 - TP.h - TITLE_DY);   /* on the title row, clear of the curve */
    rich(il, '(' + f3(A) + ' V·s) δ(t) at t = 0: arrow, not to scale');
  } else {
    $('lcv').setAttribute('points', pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + Math.min(Math.max(Y(q[1]), TP.y0 - TP.h - CLIP_PAD), TP.y0 + CLIP_PAD).toFixed(1); }).join(' '));
    imp.setAttribute('x1', -20); imp.setAttribute('x2', -20); il.setAttribute('x', OFF); il.textContent = '';
  }
}
/** The s-plane: axes, the left half-plane shaded, poles × and zeros ○ (a pole that appears twice is marked ×2). */
function drawPlane(md) {
  const X = function (s) { return SP.x0 + (s - SP.sa) / (SP.sb - SP.sa) * SP.w; }, Y = function (w) { return SP.y0 - (w - SP.wa) / (SP.wb - SP.wa) * SP.h; };
  const g = [S('rect', { x: SP.x0, y: SP.y0 - SP.h, width: X(0) - SP.x0, height: SP.h, 'class': 'lhp' }),
    S('line', { x1: SP.x0, y1: Y(0), x2: SP.x0 + SP.w + SP_AX_OVER, y2: Y(0), 'class': 'axis', 'marker-end': 'url(#mk-ax)' }),
    S('line', { x1: X(0), y1: SP.y0, x2: X(0), y2: SP.y0 - SP.h - SP_AX_OVER, 'class': 'axis', 'marker-end': 'url(#mk-ax)' })];
  const spots = [];
  for (let s = SP.sa; s <= SP.sb; s += SP_SIG_STEP) {
    if (!s) continue;
    const sl = svgText(X(s), Y(0) + SP_TICK_DY, 'ts', 'middle', f3(s));
    g.push(S('line', { x1: X(s), y1: Y(0) - SP_TICK, x2: X(s), y2: Y(0) + SP_TICK, 'class': 'axisn' }), sl);
    spots.push({ el: sl, at: [[X(s), Y(0) + SP_TICK_DY, 'middle'], [X(s), Y(0) + SP_TICK_DY2, 'middle'], [X(s), Y(0) - SP_TICK_UP, 'middle'], [X(s), Y(0) + SP_TICK_DY3, 'middle']] });   /* below the axis, lower, above it, or lower still, wherever no pole's cross is */
  }
  for (let w = -2 * SP_W_STEP; w <= 2 * SP_W_STEP; w += SP_W_STEP) {
    if (!w) continue;
    const tl = svgText(X(0) + SP_TICK_DX, Y(w) + TICK_LY, 'ts', 'start', f3(w));
    g.push(S('line', { x1: X(0) - SP_TICK, y1: Y(w), x2: X(0) + SP_TICK, y2: Y(w), 'class': 'axisn' }), tl);
    spots.push({ el: tl, at: [[X(0) + SP_TICK_DX, Y(w) + TICK_LY, 'start'], [X(0) - SP_TICK_DX, Y(w) + TICK_LY, 'end']] });   /* right of the axis, or left of it if a pole is there */
  }
  g.push(svgText(SP.x0 + SP.w + SP_AX_OVER, Y(0) - SP_TITLE_DY, 'ts', 'end', 'σ, Np/s'), svgText(X(0) + SP_TITLE_DX, SP.y0 - SP.h - SP_TOP_DY, 'ts', 'start', 'jω, rad/s'));
  setKids($('lgs'), g);
  const seen = {}, p = [];
  md.poles.forEach(function (q) { const k = q[0].toFixed(3) + ',' + q[1].toFixed(3); seen[k] = (seen[k] || 0) + 1; });
  Object.keys(seen).forEach(function (k) {
    const sw = k.split(',').map(Number), s = sw[0], w = sw[1], x = X(s), y = Y(w), r = POLE_R;
    p.push(S('path', { d: 'M' + (x - r) + ',' + (y - r) + ' L' + (x + r) + ',' + (y + r) + ' M' + (x - r) + ',' + (y + r) + ' L' + (x + r) + ',' + (y - r), 'class': 'pole' }));
    if (seen[k] > 1) { const nl = svgText(x + NLAB_DX, y + NLAB_DY, 'ts f-out halo', 'start', '×' + seen[k]); p.push(nl); spots.push({ el: nl, at: [[x + NLAB_DX, y + NLAB_DY, 'start'], [x + NLAB_DX, y - NLAB_UP, 'start'], [x - NLAB_DX, y - NLAB_UP, 'end'], [x - NLAB_DX, y + NLAB_DY, 'end'], [x, y + NLAB_DY + NLAB_FAR, 'middle'], [x, y - NLAB_UP - NLAB_FAR, 'middle']] }); }
    /* a pole near or right of the jω axis is labelled on its right, clear of the axis */
    if (w >= 0) {
      const R = [x + PLAB_DX, y - PLAB_DY, 'start'], Rd = [x + PLAB_DX, y + PLAB_DN, 'start'], L = [x - PLAB_DX, y - PLAB_DY, 'end'], Ld = [x - PLAB_DX, y + PLAB_DN, 'end'];
      const pl = svgText(R[0], R[1], 'ts f-out halo', 'start', Math.abs(w) < SHOW_ZERO ? f3(s) : (Math.abs(s) < SHOW_ZERO ? '' : f3(s) + ' ') + '+ j' + f3(w));
      p.push(pl);
      spots.push({ el: pl, at: s > -1 ? [R, Rd, L, Ld] : [L, Ld, R, Rd] });   /* a pole near or right of the jω axis is labelled on its right first */
    }
  });
  md.zeros.forEach(function (q) { p.push(S('circle', { cx: X(q[0]), cy: Y(q[1]), r: POLE_R, 'class': 'zero' })); });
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
/** The poles as text: "−2", "−2 ± j4", "0 (twice)", or "none". */
function poleText(md) {
  if (!md.poles.length) return 'none';
  const out = [], seen = {};
  md.poles.forEach(function (q) {
    const s = q[0], w = q[1];
    if (w < 0) return;
    const k = s.toFixed(3) + ',' + w.toFixed(3);
    if (seen[k]) return;
    seen[k] = true;
    const n = md.poles.filter(function (o) { return o[0].toFixed(3) === s.toFixed(3) && o[1].toFixed(3) === w.toFixed(3); }).length;
    out.push((w > 0 ? (Math.abs(s) < TINY ? '±j' + f3(w) : f3(s) + ' ± j' + f3(w)) : f3(s)) + (n > 1 ? ' (twice)' : ''));
  });
  return out.join(', ');
}
/** Read the controls, redraw both plots and the live readout. */
function labDraw() {
  const fn = $('fn').value, A = +$('A').value, a = +$('a').value, w = +$('w').value, unit = AUNIT[fn] || 'V';
  ['a', 'w'].forEach(function (id) { const on = USES[fn].indexOf(id) >= 0; $(id).disabled = !on; $(id).closest('label').classList.toggle('dim', !on); });
  $('vA').textContent = f3(A) + ' ' + unit; $('va').textContent = f3(a) + ' Np/s'; $('vw').textContent = f3(w) + ' rad/s';
  $('A').setAttribute('aria-valuetext', f3(A).replace(MINUS, 'minus ') + ' ' + SPOKEN_UNIT[unit]);
  $('a').setAttribute('aria-valuetext', f3(a).replace(MINUS, 'minus ') + ' nepers per second');
  $('w').setAttribute('aria-valuetext', f3(w) + ' radians per second');
  const md = labModel(fn, A, a, w);
  if (A === 0) { md.poles = []; md.zeros = []; md.warn = ['A = 0: v(t) = 0 and V(s) = 0; there are no poles to show.']; }
  drawTime(md, A); drawPlane(md);
  const L = $('liveeq');
  const ivt = md.ivt === 'inf' ? 'does not apply: V(s) is not proper (its top’s degree is not less than its bottom’s: an impulse at t = 0), so sV(s) → ∞'
    : 'lim_{s→∞} sV(s) = ' + f3(md.ivt) + ' V; v(0^+) = ' + f3(md.v0) + ' V ✓';
  const fv = typeof md.fvt === 'number' ? 'lim_{s→0} sV(s) = ' + f3(md.fvt) + ' V; v(∞) = ' + f3(md.vinf) + ' V ✓'
    : 'does not apply: ' + (md.fvt === 'axis' ? 'sV(s) has poles on the jω axis' : 'sV(s) has a pole in the right half-plane') + '; v(t) ' + (md.vinf === 'grows' ? 'grows' : 'never settles');
  if (A === 0) setKids(L, [el('div', 'v(t) = 0, V(s) = 0', 'lv')]);
  else {
    setKids(L, [el('div', 'v(t) = ' + md.vt + (fn === 'd' ? '' : ' V') + ', t ≥ 0', 'lv'), el('div', 'V(s) = ' + md.Vs + ' V·s', 'lv'),
      el('div', 'poles: ' + poleText(md) + (md.zeros.length ? '; zero (V(s) = 0) at ' + f3(md.zeros[0][0]) : '') + '; exists for ' + md.roc, 'lk'),
      el('div', 'initial value: ' + ivt, 'lg'), el('div', 'final value: ' + fv, 'lg')]);
  }
  rich($('labnow'), A === 0 ? 'v(t) = 0' : 'v(t) = ' + md.vt + (fn === 'd' ? '' : ' V'));
  L.classList.toggle('clip', md.warn.length > 0);
  append(L, md.warn.map(function (t) { return el('div', t, 'warn'); }));
}
/** Wire the lab's controls and draw it as it opens. */
function lab() {
  ['fn', 'A', 'a', 'w'].forEach(function (id) { $(id).addEventListener('input', labDraw); });
  $('fn').value = LAB_START;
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
    const lines = ['ECE 2003 · The Laplace Transform and Its Table ' + $('badge').textContent + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the figures the page prints, sig of them). */
function checkModel() {
  const at = function (x, y, sig) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y) || 1)) - (sig || SIG) + 1) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  /* C25's RC circuit: RC[sV − v(0⁻)] + V = V_s/s, so V(s) = (v(0⁻)s + V_s/RC)/(s(s + 1/RC)) = K1/s + K2/(s + a). */
  const P = SHOWN.rc, tau = P.R * P.C, a = 1 / tau, V = function (s) { return (P.V0 * s + P.V / tau) / (s * (s + a)); };
  if (!at(tau, P.tau) || !at(a, P.a) || !at(P.V0, P.top[0]) || !at(P.V / tau, P.top[1]) || !at(P.V / tau / a, P.K1) || !at((P.V0 * -a + P.V / tau) / -a, P.K2)
    || !at(P.K1 + P.K2, P.ivt) || !at(P.K1, P.fvt) || !at(V(3), P.K1 / 3 + P.K2 / (3 + a))) fail('C25 circuit');
  const A1 = SHOWN.s1;
  if (!at(P.K1 / A1.s + P.K2 / (A1.s + a), A1.area) || !at(V(A1.s), A1.area)) fail('slide 1');
  const D = SHOWN.s4, sx = 1.7, steps = D.steps.reduce(function (q, st) { return q + st[0] * Math.exp(-st[1] * sx) / sx; }, 0);
  if (!at(D.ramp[0] / (sx * sx) + D.ramp[1] / sx, (D.top[0] * sx + D.top[1]) / (sx * sx)) || !at(D.shiftW * D.shiftW, D.shiftB)
    || !at(steps, (3 - 5 * Math.exp(-sx) + 2 * Math.exp(-2 * sx)) / sx) || D.steps[0][0] + D.steps[1][0] !== -2 || D.steps[0][0] + D.steps[1][0] + D.steps[2][0] !== 0) fail('slide 4');
  /* C26's series RLC: α = R/2L, ω_d² = 1/LC − α², I(s) = −(V0/L)/(s² + (R/L)s + 1/LC) A·s. */
  const R = SHOWN.rlc, al = R.R / (2 * R.L), wd2 = 1 / (R.L * R.C) - al * al;
  if (!at(al, R.alpha) || !at(Math.sqrt(wd2), R.wd, 5) || !at(wd2, R.wd2) || !at(-(R.V0 / R.L) / Math.sqrt(wd2), R.amp) || !at(R.R / R.L, R.b1) || !at(1 / (R.L * R.C), R.b0)
    || !at(-(R.R * R.I0 + R.V0) / R.L, R.slope) || R.I0 !== 0) fail('slide 6');
  const X = SHOWN.exit;
  if (!at(3 / (3 * 3 + 16), X.q1) || !at(2 * (sx + 10) - 2 * sx, X.q2) || !at(5 * (1 - Math.exp(-2 * 0.5)) / 0.5, X.q3) || !at(50 / 25, X.q4)) fail('exit ticket');
  const Q = SHOWN.exp;
  if (!at(Q.e1.A * Math.exp(-Q.e1.a1 * Q.e1.t1), Q.e1.v1) || !at(1 / Q.e1.a1, Q.e1.t1) || !at(1 / Q.e1.a4, Q.e1.t4) || !at(2 * Math.PI / Q.e2.w, Q.e2.T) || !at(1 / Q.e4.a, Q.e4.tp)
    || !at(Q.e4.A / (Q.e4.a * Math.E), Q.e4.peak) || SHOWN.s5.trapW * SHOWN.s5.trapW !== 9 || Q.e3.w !== 3) fail('experiments');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
