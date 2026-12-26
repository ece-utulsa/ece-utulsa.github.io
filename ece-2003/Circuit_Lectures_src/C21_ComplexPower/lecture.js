/* C21 EFFECTIVE VALUES AND COMPLEX POWER v1.0.1 (C21_ComplexPower/lecture.js)
   The page "C21 Effective Values and Complex Power" slide mockups (195,120 bytes, SHA-256 86d9f3ec…e4fd3e1): the
   opening (the 120 V outlet, Joule 1841, equal heating), five teaching slides (slide 1 instantaneous power, slide 2 the
   effective or rms value, slide 3 average power and the special cases R, L and C, slide 4 complex power and the power
   triangle, slide 5 conservation of complex power in a series-parallel RLC circuit), the summary with a checked exit
   ticket, the complex-power lab and four experiments with a worksheet. The first release of C21 (v1.0.0). The page
   markup is C21_ComplexPower/body.html; this script runs each player and its staged parts, solves the lab and keeps the
   worksheet. Built on shell v05 (its players) and core v2 (its complex arithmetic, number format and DOM helpers), as
   C17 Node-Voltage Analysis. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, ideal elements in sinusoidal steady state at one frequency. The lab: a series RLC load, R (1 to 50 Ω),
   L (0 to 100 mH) and C (10 to 500 µF), on a source V_rms∠0° (0 to 150 V rms) at ω (100 to 3000 rad/s). Voltages in V,
   currents in A, impedances in Ω, angles in degrees, S and |S| in VA, P in W, Q in VAR.
   Sign conventions: the passive sign convention: with the current reference entering the + terminal, p = vi and
   S = V I* are the powers an element absorbs; a source's power
   is stated as delivered (the source's S = −(400 + j300) VA absorbed is 400 + j300 VA delivered). Phasors carry rms
   magnitudes; θ = θ_v − θ_i = ∠Z, so Q > 0 for an inductive load and Q < 0 for a capacitive one. The lab's current I
   flows clockwise, out of the source's + terminal. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const RAD = 180 / Math.PI;                /* degrees per radian */
const MILLI = 1e-3, MICRO = 1e-6;         /* H per mH, F per µF (the lab's slider units) */
/* Lab: the page's sliders as the lab opens (Ω, mH, µF, rad/s, V rms), and their units as the readouts print them. */
const LAB_DEF = { R: 25, L: 50, C: 100, w: 1000, Vr: 100 };
const LAB_UNIT = { R: ' Ω', L: ' mH', C: ' µF', w: ' rad/s', Vr: ' V rms' };
const LAB_SPOKEN = { R: [' ohm', ' ohms'], L: [' millihenry', ' millihenries'], C: [' microfarad', ' microfarads'],
  w: [' radian per second', ' radians per second'], Vr: [' volt rms', ' volts rms'] };
const NETQ_FRAC = 0.02;                   /* |Q| at or below 2 % of |S| counts as net Q ≈ 0 (the warning is shown) */
const SIG = 4;                            /* significant figures of a lab readout (the page's f4) */
const SHOW_ZERO = 5e-4;                   /* a readout smaller than this in size prints 0 (the page's f4) */
const PF_DP = 3;                          /* decimals of the power factor (the page's f3) */
/* Lab power triangle, in the lab figure's SVG units: origin, largest width and height, label offsets. */
const TRI_X0 = 410, TRI_Y0 = 266;         /* origin (P along +x, Q up for Q > 0) */
const TRI_WMAX = 200, TRI_HMAX = 74;      /* largest width (P) and height (|Q|): one scale for both, so the sides are in proportion */
const TRI_PL_UP = 8, TRI_PL_DOWN = 22;    /* P label above the base when Q < 0, below it otherwise */
const TRI_QL_DX = 8, TRI_QL_XMAX = 560, TRI_QL_DY = 5;   /* Q label: right of the Q side (start kept left of this x) */
const TRI_QL_MIN_H = 26;                  /* a Q side shorter than this leaves no room beside it: the label moves clear of the base */
const TRI_QL_UP = 8, TRI_QL_DOWN = 22;    /* Q label above the base (Q ≥ 0) or below it (Q < 0) when the triangle is flat */
const TRI_BASE_END = 672;                 /* right end of the triangle's base line: a Q label that cannot go beside ends here */
const TINY = 1e-9;                        /* stands in for a zero P or Q when the triangle's scale is chosen */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  open: { Vr: 120, Vm: 169.7, R: 14.4, P: 1000, f: 60, w: 377 },
  s1: { R: 16, X: 12, w: 1000, Vr: 100, Z: 20, th: 36.87, Vm: 141.4, Im: 7.071, P: 400, A: 500, pmax: 900, pmin: -100, negPct: 20.5, acos: 0.6435 },
  s2: { k: 0.7071, saw: 12, ms: 48, rms: 6.928, avg: 6, wrong: 8.485, R: 4, P: 12, ppk: 36, sq: 12, pulse: 6, pms: 9, prms: 3 },
  s3: { P: 400, I2R: 400, Rz: 20, PR: 500, pRmax: 1000, L: 20e-3, C: 50e-6, I: 5 },
  s4: { V: 100, I: 5, thI: -36.87, S: 500, th: 36.87, P: 400, Q: 300, Qc: -300 },
  s5: { Vs: 100, w: 1000, R1: 8, L: 16e-3, C: 50e-6, R2: 10, XL: 16, XC: -20, Y2: [0.1, 0.05], Z2: [8, -4], Z: [16, 12],
    I1: [5, -36.87], V2: [44.72, -63.43], I2: [4.472, -63.43], I3: [2.236, 26.57], V2sq: 2000,
    SR1: 200, QL: 400, SR2: 200, QC: -100, S: [400, 300], sumAbs: 900, srcAbs: 500 },
  exit: { q1: 7.071, q2: 50, q3: -1152, q4: -250 },
  lab: { P: 112.4, Q: 179.8, S: 212.0, Z: 47.17, th: 57.99 },
  exp: { e1: { C: 20, I: 4, P: 400, QL: 800 }, e2: { SR: 112.4, SL: 224.7, SC: 44.94, sum: 382.0, S: 212.0 },
    e3: { X: 95, Z: 98.23, I: 1.018, P: 25.91, Q: 98.45 }, e4: { Z: 36.06, I: 4.160, th: -33.69, P: 519.2, Q: 346.2, S: 624.0 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C21-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C21_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const RICH_SUB_RE = /_([A-Za-z0-9]+)/;    /* in a lab line, _xx marks a subscript (the page's subLine) */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The outlet', 'Joule, 1841', 'Equal heating', 'This lecture'],
  s1: ['v and i', 'p = v i', 'Two parts', 'Numbers', 'Power flows back'],
  s2: ['Equal heating', 'Root, mean, square', 'Sinusoid', 'Sawtooth', 'Power in R'],
  s3: ['Average', 'rms form', 'R', 'L', 'C'],
  s4: ['rms phasors', 'S = V I*', 'P and Q', '|S|, units', 'Sign of Q', 'S = I²Z'],
  s5: ['The circuit', 'The current', 'Branches', 'Each element', 'The balance', 'Not |S|']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x to four significant figures (the page's f4): 0 below SHOW_ZERO in size, a dash if not finite, true minus. */
function f4(x) {
  if (!isFinite(x)) return '—';
  if (Math.abs(x) < SHOW_ZERO) return '0';
  const r = +x.toPrecision(SIG), d = Math.max(0, SIG - 1 - Math.floor(Math.log10(Math.abs(r))));
  return r.toFixed(d).replace('-', MINUS);
}
/** x to three decimals (the power factor, the page's f3), true minus. */
function f3(x) { return (Math.abs(x) < SHOW_ZERO ? 0 : x).toFixed(PF_DP).replace('-', MINUS); }
/** a + jb with unit u, each part to four significant figures (the page's cpx); a part that prints as 0 takes a plus sign. */
function cpxText(a, b, u) { const m = f4(Math.abs(b)); return f4(a) + (b < 0 && m !== '0' ? ' − j' : ' + j') + m + ' ' + u; }
/** An angle in degrees to four significant figures with its sign written (+ for zero and above): the angle of I*. */
function signedDeg(d) { const t = f4(d); return t.charAt(0) === MINUS ? t : '+' + t; }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** A div holding text t in which _xx marks a subscript (DOM nodes only; the page's subLine), with class cls. */
function subLine(t, cls) {
  const kids = [];
  t.split(RICH_SUB_RE).forEach(function (p, i) { if (p) kids.push(i % 2 ? H('sub', {}, [p]) : document.createTextNode(p)); });
  return H('div', { 'class': cls || null }, kids);
}
/** Set several attributes of the SVG element id. */
function attrs(id, o) { const e = $(id); Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); }
/** Magnitude and angle (degrees) of complex z. */
function polar(z) { return [cAbs(z), Math.atan2(z.im, z.re) * RAD]; }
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
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]);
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
/** The players of slide 1 (instantaneous power), slide 2 (the rms value), slide 3 (average power), slide 4 (complex
    power) and slide 5 (conservation). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide or slides that teach it). A box that does not
   hold a number is refused with that reason; a wrong answer names the slide to look at again. */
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
      const r = judge(el), sl = el.dataset.slide;
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (' + (/ and /.test(sl) ? 'slides ' : 'slide ') + sl + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* A series RLC load on the source V_rms∠0° at ω: X = ωL − 1/(ωC), Z = R + jX, I = V/Z (rms, clockwise), and the complex
   power each part absorbs: S_R = |I|²R, S_L = j|I|²X_L, S_C = −j|I|²X_C, whose sum is the source's V I*. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab at R (Ω), L (mH), C (µF), ω (rad/s), V_rms (V): reactances, |Z|, ∠Z, I, P, Q, |S| and V I* from the phasors. */
function labSolve(o) {
  const XL = o.w * o.L * MILLI, XC = 1 / (o.w * o.C * MICRO), X = XL - XC;   /* Ω */
  const Z = Math.hypot(o.R, X), I = o.Vr / Z, thZ = Math.atan2(X, o.R);     /* Ω, A rms, rad (θ_v − θ_i) */
  const VI = cMul(cx(o.Vr, 0), cConj(cx(I * Math.cos(-thZ), I * Math.sin(-thZ))));   /* V I*: V∠0° times the conjugate of I∠−θ_Z, VA */
  const S = o.Vr * I;
  return { XL: XL, XC: XC, X: X, Vm: o.Vr * Math.SQRT2, Z: Z, I: I, thZ: thZ, thI: -thZ, P: I * I * o.R, Q: I * I * X, S: S,
    VIr: VI.re, VIi: VI.im, pf: S > 0 ? I * I * o.R / S : NaN, QL: I * I * XL, QC: -I * I * XC };
}
/** The lab's warning for solution s at source o: [first line, second line, the whole sentence], or empty. */
function labWarn(o, s) {
  if (o.Vr === 0) return ['No source: 0 V rms,', 'so no current and no power.', 'No source: 0 V rms, so no current and no power.'];
  if (Math.abs(s.Q) <= NETQ_FRAC * s.S) return ['Net Q ≈ 0: L and C trade', 'about ' + f4(s.QL) + ' VAR with each other.', 'Net Q ≈ 0: L and C trade about ' + f4(s.QL) + ' VAR with each other.'];
  return ['', '', ''];
}
/** The live lines under the figure (the page's, one equation to a line), each text with _xx subscripts. */
function labLines(o, s) {
  return ['X = ωL − 1/(ωC) = ' + f4(s.XL) + ' − ' + f4(s.XC) + ' = ' + f4(s.X) + ' Ω',
    'S_R = |I|²R = ' + f4(s.P) + ' VA (real: P)',
    'S_L = j|I|²X_L = j' + f4(s.QL) + ' VA',
    'S_C = −j|I|²X_C = −j' + f4(-s.QC) + ' VA',
    'S_R + S_L + S_C = ' + cpxText(s.P, s.QL + s.QC, 'VA'),
    'V I* = ' + f4(o.Vr) + '∠0° × ' + f4(s.I) + (s.I > 0 ? '∠' + signedDeg(s.thZ * RAD) + '°' : '') + ' (I*) = ' + cpxText(s.VIr, s.VIi, 'VA')];
}
/** Draw the power triangle of solution s to scale (one scale for P and Q), with its labels. */
function labTriangle(s) {
  const k = s.S > 0 ? Math.min(TRI_WMAX / Math.max(s.P, TINY), TRI_HMAX / Math.max(Math.abs(s.Q), TINY)) : 0;
  const xp = (TRI_X0 + s.P * k).toFixed(1), yq = (TRI_Y0 - s.Q * k).toFixed(1);
  attrs('ltri', { points: TRI_X0 + ',' + TRI_Y0 + ' ' + xp + ',' + TRI_Y0 + ' ' + xp + ',' + yq });
  attrs('ltS', { x2: xp, y2: yq }); attrs('ltP', { x2: xp }); attrs('ltQ', { x1: xp, x2: xp, y2: yq });
  attrs('ltPl', { x: TRI_X0, y: s.Q < 0 ? TRI_Y0 - TRI_PL_UP : TRI_Y0 + TRI_PL_DOWN });
  putText('ltPl', s.S > 0 ? 'P = ' + f4(s.P) + ' W' : '');
  /* Q label: beside the Q side when there is room; above or below the base, right of the triangle, when it is flat; else
     on the side of the base away from the triangle, ending at the base's right end (clear of the P label at its left). */
  const h = Math.abs(TRI_Y0 - +yq), roomRight = +xp + TRI_QL_DX <= TRI_QL_XMAX;
  const ql = roomRight && h >= TRI_QL_MIN_H ? { x: +xp + TRI_QL_DX, y: (TRI_Y0 + +yq) / 2 + TRI_QL_DY, a: 'start' }
    : roomRight ? { x: +xp + TRI_QL_DX, y: s.Q < 0 ? TRI_Y0 + TRI_QL_DOWN : TRI_Y0 - TRI_QL_UP, a: 'start' }
      : { x: TRI_BASE_END, y: s.Q < 0 ? TRI_Y0 - TRI_QL_UP : TRI_Y0 + TRI_QL_DOWN, a: 'end' };
  attrs('ltQl', { x: ql.x, y: ql.y, 'text-anchor': ql.a });
  putText('ltQl', s.S > 0 ? 'Q = ' + f4(s.Q) + ' VAR' : '');
  putText('ltsc', s.S > 0 ? 'sides to scale (W, VAR, VA)' : 'no triangle: S = 0');
}
/** Draw the lab: slider readouts, the figure's values and readouts, the warning, the triangle and the live lines. */
function labDraw() {
  const o = LAB, s = labSolve(o), w = labWarn(o, s);
  Object.keys(LAB_DEF).forEach(function (k) {
    putText('v' + k, o[k] + LAB_UNIT[k]);
    $(k).setAttribute('aria-valuetext', o[k] + LAB_SPOKEN[k][o[k] === 1 ? 0 : 1]);
  });
  putText('lR', o.R + ' Ω'); putText('lL', o.L + ' mH'); putText('lC', o.C + ' µF'); putText('lw', o.w + ' rad/s'); putText('lVr', o.Vr + ' V');
  putText('lpk', 'source peak: √2 × ' + o.Vr + ' = ' + f4(s.Vm) + ' V');
  putText('lz', 'Z = ' + cpxText(o.R, s.X, 'Ω'));
  putText('lzm', '|Z| = ' + f4(s.Z) + ' Ω');
  putText('li', 'I = ' + f4(s.I) + (s.I > 0 ? '∠' + f4(s.thI * RAD) + '°' : '') + ' A rms');   /* a zero current has no angle */
  putText('lS', 'S = ' + cpxText(s.P, s.Q, 'VA')); putText('lP', 'P = ' + f4(s.P) + ' W'); putText('lQ', 'Q = ' + f4(s.Q) + ' VAR');
  putText('lA', '|S| = ' + f4(s.S) + ' VA');
  putText('lpf', isNaN(s.pf) ? 'pf: undefined, no current' : 'pf = P/|S| = ' + f3(s.pf));
  putText('lwarn', w[0]); putText('lwarn2', w[1]);
  labTriangle(s);
  const lines = labLines(o, s).map(function (t) { return subLine(t); });
  if (w[2]) lines.push(H('div', { 'class': 'warn' }, [w[2]]));
  setKids($('liveeq'), lines);
  $('flab').setAttribute('aria-label', 'Complex-power lab: a series RLC load with live complex power. ' + $('lz').textContent + '; ' + $('li').textContent + '; '
    + $('lS').textContent + '; ' + $('lA').textContent + (w[2] ? '; ' + w[2] : '') + '.');
}
/** Build the lab: the five sliders. */
function lab() {
  Object.keys(LAB_DEF).forEach(function (k) {
    const sl = $(k);
    sl.value = LAB[k];
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Effective Values and Complex Power ' + $('badge').textContent + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const ph = function (z, m, a, dpm, dpa) { const p = polar(z); return at(p[0], m, dpm) && at(p[1], a, dpa); };
  const O = SHOWN.open;
  if (!at(O.Vr * Math.SQRT2, O.Vm, 1) || !at(O.Vr * O.Vr / O.R, O.P, 9) || !at(2 * Math.PI * O.f, O.w, 0)) fail('opening');
  /* Slide 1: v = V_m cos ωt, i = I_m cos(ωt − θ); p = ½V_mI_m cos θ + ½V_mI_m cos(2ωt − θ). */
  const A = SHOWN.s1, th1 = Math.atan2(A.X, A.R), half = 0.5 * A.Vr * Math.SQRT2 * (A.Vr * Math.SQRT2 / A.Z);
  if (!at(Math.hypot(A.R, A.X), A.Z, 9) || !at(th1 * RAD, A.th, 2) || !at(A.Vr * Math.SQRT2, A.Vm, 1) || !at(A.Vr * Math.SQRT2 / A.Z, A.Im, 3)
    || !at(half * Math.cos(th1), A.P, 9) || !at(half, A.A, 9) || !at(A.P + A.A, A.pmax, 9) || !at(A.P - A.A, A.pmin, 9)
    || !at(Math.acos(A.P / A.A), A.acos, 4) || !at(100 * Math.acos(A.P / A.A) / Math.PI, A.negPct, 1)) fail('slide 1');
  /* Slide 2: rms from the mean square; the sawtooth (12t/T)² averages 144/3. */
  const B = SHOWN.s2;
  if (!at(1 / Math.SQRT2, B.k, 4) || !at(B.saw * B.saw / 3, B.ms, 9) || !at(Math.sqrt(B.ms), B.rms, 3) || !at(B.saw / 2, B.avg, 9)
    || !at(B.saw / Math.SQRT2, B.wrong, 3) || !at(B.ms / B.R, B.P, 9) || !at(B.saw * B.saw / B.R, B.ppk, 9) || !at(B.pulse * B.pulse / 4, B.pms, 9)
    || !at(Math.sqrt(B.pms), B.prms, 9) || !at(Math.sqrt(B.sq * B.sq), B.sq, 9)) fail('slide 2');
  /* Slide 3: P = V_rms I_rms cos θ; |Z| = 20 Ω for R, L and C at 1000 rad/s. */
  const C = SHOWN.s3;
  if (!at(A.Vr * (A.Vr / A.Z) * Math.cos(th1), C.P, 9) || !at(Math.pow(A.Vr / A.Z, 2) * A.R, C.I2R, 9) || !at(A.Vr * A.Vr / C.Rz, C.PR, 9)
    || !at(2 * A.Vr * A.Vr / C.Rz, C.pRmax, 9) || !at(A.w * C.L, C.Rz, 9) || !at(1 / (A.w * C.C), C.Rz, 9) || !at(A.Vr / C.Rz, C.I, 9)) fail('slide 3');
  /* Slide 4: S = V I* with rms phasors. */
  const D = SHOWN.s4, V4 = cx(D.V, 0), I4 = cDiv(V4, cx(A.R, A.X)), S4 = cMul(V4, cConj(I4)), Sc = cMul(V4, cConj(cDiv(V4, cx(A.R, -A.X))));
  if (!ph(I4, D.I, D.thI, 9, 2) || !ph(S4, D.S, D.th, 9, 2) || !at(S4.re, D.P, 9) || !at(S4.im, D.Q, 9) || !at(Sc.im, D.Qc, 9)) fail('slide 4');
  /* Slide 5: the series-parallel circuit; each element's S; their sum against the source's V_s I₁*. */
  const E = SHOWN.s5, ZL = cx(0, E.w * E.L), ZC = cx(0, -1 / (E.w * E.C)), Y2 = cAdd(cx(1 / E.R2, 0), cDiv(cx(1, 0), ZC)), Z2 = cDiv(cx(1, 0), Y2);
  const Z5 = cAdd(cAdd(cx(E.R1, 0), ZL), Z2), I1 = cDiv(cx(E.Vs, 0), Z5), V2 = cMul(I1, Z2), I2 = cDiv(V2, cx(E.R2, 0)), I3 = cDiv(V2, ZC);
  const m1 = cAbs(I1) * cAbs(I1), m2 = cAbs(V2) * cAbs(V2);
  const Sk = [cx(m1 * E.R1, 0), cMul(cx(m1, 0), ZL), cx(m2 / E.R2, 0), cDiv(cx(m2, 0), cConj(ZC))], Ss = cMul(cx(E.Vs, 0), cConj(I1));
  const tot = Sk.reduce(function (s, z) { return cAdd(s, z); }, cx(0, 0));
  if (!at(ZL.im, E.XL, 9) || !at(ZC.im, E.XC, 9) || !at(Y2.re, E.Y2[0], 9) || !at(Y2.im, E.Y2[1], 9) || !at(Z2.re, E.Z2[0], 9) || !at(Z2.im, E.Z2[1], 9)
    || !at(Z5.re, E.Z[0], 9) || !at(Z5.im, E.Z[1], 9) || !ph(I1, E.I1[0], E.I1[1], 9, 2) || !ph(V2, E.V2[0], E.V2[1], 2, 2) || !ph(I2, E.I2[0], E.I2[1], 3, 2)
    || !ph(I3, E.I3[0], E.I3[1], 3, 2) || !at(m2, E.V2sq, 6) || !at(Sk[0].re, E.SR1, 9) || !at(Sk[1].im, E.QL, 9) || !at(Sk[2].re, E.SR2, 9) || !at(Sk[3].im, E.QC, 9)
    || !at(Ss.re, E.S[0], 9) || !at(Ss.im, E.S[1], 9) || !at(tot.re, Ss.re, 9) || !at(tot.im, Ss.im, 9)
    || !at(Sk.reduce(function (s, z) { return s + cAbs(z); }, 0), E.sumAbs, 9) || !at(cAbs(Ss), E.srcAbs, 9)) fail('slide 5');
  /* Exit ticket: 10 V for half the period; 100 cos ωt with 2 cos(ωt − 60°); 120² over (6 − j8)*; Q balance. */
  const X = SHOWN.exit, S3 = cDiv(cx(120 * 120, 0), cConj(cx(6, -8)));
  if (!at(Math.sqrt(100 / 2), X.q1, 3) || !at(0.5 * 100 * 2 * Math.cos(60 / RAD), X.q2, 9) || !at(S3.im, X.q3, 9) || !at(200 - 450, X.q4, 9)) fail('exit ticket');
  /* Lab default and the experiments, by the lab's own solver. */
  const L0 = labSolve(LAB_DEF), F = SHOWN.lab, Q = SHOWN.exp;
  if (!at(L0.P, F.P, 1) || !at(L0.Q, F.Q, 1) || !at(L0.S, F.S, 1) || !at(L0.Z, F.Z, 2) || !at(L0.thZ * RAD, F.th, 2)) fail('lab default');
  const e1 = labSolve(Object.assign({}, LAB_DEF, { C: Q.e1.C }));
  if (!at(1 / (LAB_DEF.w * LAB_DEF.w * LAB_DEF.L * MILLI) / MICRO, Q.e1.C, 9) || !at(e1.I, Q.e1.I, 9) || !at(e1.P, Q.e1.P, 9) || !at(e1.QL, Q.e1.QL, 9)) fail('experiment 1');
  const i2 = L0.I * L0.I;
  if (!at(i2 * LAB_DEF.R, Q.e2.SR, 1) || !at(i2 * L0.XL, Q.e2.SL, 1) || !at(i2 * L0.XC, Q.e2.SC, 2) || !at(i2 * (LAB_DEF.R + L0.XL + L0.XC), Q.e2.sum, 1) || !at(L0.S, Q.e2.S, 1)) fail('experiment 2');
  const e3 = labSolve(Object.assign({}, LAB_DEF, { w: 2 * LAB_DEF.w }));
  if (!at(e3.X, Q.e3.X, 9) || !at(e3.Z, Q.e3.Z, 2) || !at(e3.I, Q.e3.I, 3) || !at(e3.P, Q.e3.P, 2) || !at(e3.Q, Q.e3.Q, 2)) fail('experiment 3');
  const e4 = labSolve({ R: 30, L: 40, C: 50, w: 1000, Vr: 150 });
  if (!at(e4.Z, Q.e4.Z, 2) || !at(e4.I, Q.e4.I, 3) || !at(e4.thI * RAD, Q.e4.th, 2) || !at(e4.P, Q.e4.P, 1) || !at(e4.Q, Q.e4.Q, 1) || !at(e4.S, Q.e4.S, 1)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
