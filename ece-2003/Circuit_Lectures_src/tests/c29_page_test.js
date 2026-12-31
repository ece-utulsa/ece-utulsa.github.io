/* Developer test of C29 Circuit Elements in the s-Domain v1.0.6 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c29_page_test.js <absolute path to the built C29 html> [screenshot folder]
   Modelled on the C22 test. At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts shown from their stage
   on and gone again after their data-to stage, the current row ringed, its chip pressed, the caption the stage's note
   word for word, no charge dots) with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text
   contrast ≥ 4.5:1, no label on an arrow (shaft or head), a curve or a dashed line, and every figure line in the colour
   and width it should have (getComputedStyle). Then: the version in four places, the model text and button, the
   predict button, no Freeze dots button, the summary (ten points, key equations one per row, the Previous link to C28
   v1.0.3 in the Week 13 folder and the Next link to C30 v1.0.3 in this folder), ℧ never S for admittance, the schematic
   topology of every circuit drawing (the mockup checker's section 2), every current label drawn with an arrow, the
   numbers the slides show against hand solutions written for this test (the RC circuit stepped through time; the
   transforms as rational functions evaluated at test points), the lab (part 1's four models with their source values;
   part 2's defaults, slider ends and edges with their warnings, every slider swept over its range, and a random sweep
   of 200 settings against the hand solution: readouts, live lines, warnings, the curve and markers on the plot, the
   axis ticks, and the identities i(0⁺) = (V_s − v_C(0⁻))/R and the curve's v_C(τ) = V_s − (V_s − v_C(0⁻))/e on the
   printed and plotted values), the experiments' numbers in the lab, the exit ticket (1, 8, 6, 4.53), the worksheet
   (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: every note ends on a full stop or question mark; the spoken text has "ess", "tee", "dee", "jay", "ee to
   the", "mohs" and "voltidge" in place of the lone letters and words; every player played through with stand-in clips
   of 2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own
   clip's ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot folder, saves
   the header and every section at its last stage in both themes at 1366×768 and at 125 %. Prints one line per failure
   and a summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const ID = 'C29', LEC = 'C29_SElements', WEEK = 'Week_14';
const VERSION = 'v1.1.6';
const TITLE = 'Circuit Elements in the s-Domain';
const STEM = 'C29_Circuit_Elements_in_the_s_Domain';
const VOICE = 'en-GB-LibbyNeural';
const PREV_HREF = '../Week_13/C28_Inverse_Laplace_by_Partial_Fractions_v1.1.6.html';
const NEXT_HREF = 'C30_s_Domain_Circuit_Analysis_v1.1.6.html';
const WS_KEY = 'ece2003-C29-worksheet', WS_FILE = 'C29_worksheet.txt';
const SRC = path.join(__dirname, '..');
const NOTES_JSON = JSON.parse(fs.readFileSync(path.join(SRC, LEC, 'notes.json'), 'utf8'));
const NOTES = NOTES_JSON.slides;   /* the captions as written (check fixes 31 Dec 2026: written symbols, x_{ab} shown as x with subscript ab) */
/* The words the clips speak: notes.json "spoken" in place of a caption where it has one. */
const SAID = NOTES.map(function (seg, s) { return seg.map(function (n, k) { return (NOTES_JSON.spoken || {})['s' + (s + 1) + '_' + (k + 1)] || n; }); });
/** A caption's text as the page shows it: x_{ab} becomes x then ab (the shell's subscript markup). */
function shown(n) { return n.replace(/([A-Za-zα-ω])_\{([^{}]+)\}/g, '$1$2'); }
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const REAL_STAGE_TIMEOUT = 70000;            /* ms per stage allowed for the real-clip play-through (longest clip 55 s) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'derivative', 5], ['s2', 'capacitor', 5], ['s3', 'inductor', 5], ['s4', 'impedance', 5], ['s5', 'theorems', 5], ['s6', 'worked', 6]];
const N_CLIPS = 35;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Lab plot frame and curve (the page's, written again for this test): SVG units, s, samples. */
const PX0 = 60, PY0 = 474, PW = 520, PH = 160, T_MIN = 1, T_MAX = 25, N_TAU = 5, N_PTS = 240, OFF = -20;
/* Figure colours as the page sets them (rgb): blue, red, green, orange, one shade for lines and text. */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: BRIGHT.light[0], dark: BRIGHT.dark[0] }, RED = { light: BRIGHT.light[1], dark: BRIGHT.dark[1] };
const ORANGE = { light: BRIGHT.light[3], dark: BRIGHT.dark[3] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const GRAY = { light: 'rgb(93, 104, 115)', dark: 'rgb(165, 175, 185)' };
const CHIP_NAMES = '1 The question/2 A differential equation/3 Algebra in s/4 The plan ; 1 The transform/2 By parts/3 The property/4 Why 0⁻/5 In circuits ; 1 R, and C\'s law/2 Parallel model/3 Series model/4 Directions/5 Source transformation ; 1 L\'s law/2 Series model/3 Parallel model/4 Directions/5 Source transformation ; 1 V = ZI/2 Z(s)/3 Y(s)/4 s = jω/5 Combining ; 1 Initial value/2 Final value/3 It works/4 It fails: cos 2t/5 It fails: et ; 1 The circuit/2 Draw it in s/3 KVL/4 VC(s)/5 Check/6 In time';
/* What the clips must say, and must not (render_clips.py's spoken text). */
const SPOKEN = [/\bess\b/, /\btee\b/, /\bdee f by dee tee\b/, /\bjay\b/, /\bee to the\b/, /\bmohs?\b/, /\bvoltidge\b/];
const UNSPOKEN = [/(^|[^'\w])s($|[^\w'-])/, /\bt\b/, /\bj\b/, /\bmhos?\b/, /\bvoltages?\b/i, /\be to the\b/];
/* The lab's controls as it opens, its edges, and the slider ranges [id key, min, max, step]. */
const LAB_DEF = { el: 'C', md: 's', k: 0.5, x0: 1.8, V: 2, R: 5, C: 0.5, v0: 1.8 };
const LAB_ENDS = [{}, { el: 'C', md: 'p' }, { el: 'L', md: 's' }, { el: 'L', md: 'p' }, { x0: 0 }, { x0: -5 }, { x0: 5, k: 5 }, { k: 0.1, el: 'C', md: 's' },
  { V: 2, v0: 2 }, { V: 0, v0: 5 }, { V: 0, v0: 0 }, { V: 10, v0: -5 }, { R: 20, C: 2 }, { R: 1, C: 0.1 }, { R: 1, C: 0.2 }, { V: 0, v0: -5, R: 20, C: 2 }, LAB_DEF];
const SLIDERS = [['k', 0.1, 5, 0.1], ['x0', -5, 5, 0.1], ['V', 0, 10, 0.5], ['R', 1, 20, 0.5], ['C', 0.1, 2, 0.1], ['v0', -5, 10, 0.1]];
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** x to 3 significant figures, 0 below 5e-13, true minus (the page's f3, written again for this test). */
function f3(x) { if (!isFinite(x)) return '∞'; if (Math.abs(x) < 5e-13) return '0'; return String(+x.toPrecision(3)).replace('-', '−'); }
/** The RC circuit stepped through time (midpoint rule): v_C after t s from v0, source V through R onto C. */
function stepRC(V, R, C, v0, t) { const n = 4000, h = t / n; let v = v0; const g = function (x) { return (V - x) / (R * C); }; for (let k = 0; k < n; k++) v += h * g(v + h * g(v) / 2); return v; }
/** A signed sum as the live line's text: [coefficient, text maker of its shown size]; zero terms dropped. */
function termsText(list) {
  let out = '';
  list.forEach(function (q) { if (Math.abs(q[0]) < 1e-9) return; out += (out ? (q[0] < 0 ? '−' : '+') : (q[0] < 0 ? '−' : '')) + q[1](f3(Math.abs(q[0]))); });
  return out || '0';
}
/** The page's one-sided final answer as text (v1.1.0, u(t) ruling 31 Dec 2026): terms times u(t), in [ ] when more than one is left. */
function uText(list) {
  const n = list.filter(function (q) { return Math.abs(q[0]) >= 1e-9; }).length;
  return !n ? '0' : n > 1 ? '[' + termsText(list) + ']u(t)' : termsText(list) + 'u(t)';
}
/** A nice axis range [start, end] covering lo..hi in 4 steps: the smallest step of 1, 2, 2.5, 5 or 10 times a power of
    ten whose 4 steps from a multiple of it at or below lo reach hi (written again for this test). */
function niceRange(lo, hi) {
  if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
  const raw = (hi - lo) / 4;
  for (let p = Math.pow(10, Math.floor(Math.log10(raw))); ; p *= 10) for (const q of [1, 2, 2.5, 5, 10]) { const m = q * p, a = Math.floor(lo / m + 1e-12) * m; if (m >= raw - 1e-12 && a + 4 * m >= hi - 1e-9) return [a, a + 4 * m]; }
}
/** A tick label with the decimals its step needs (written again for this test). */
function tickHand(v, step) { const e = Math.floor(Math.log10(step) + 1e-9), m = step / Math.pow(10, e), dp = Math.max(0, -e + (Math.abs(m - 2.5) < 1e-9 ? 1 : 0)); const t = String(+v.toFixed(dp)); return t === '-0' ? '0' : t.replace('-', '−'); }
/** Part 1 by hand: the shown model, its source value and its live lines. */
function modelHand(E, md, k, x0) {
  const isC = E === 'C', grp = { Cs: 'mCs', Cp: 'mCp', Ls: 'mLs', Lp: 'mLp' }[E + md];
  const z = isC ? 'Z(s)=1sC=1' + f3(k) + 's=' + f3(1 / k) + 's Ω' : 'Z(s)=sL=' + f3(k) + 's Ω';
  let m;
  if (isC && md === 's') m = 'V(s)=' + termsText([[1, function () { return 'I(s)' + f3(k) + 's'; }], [x0, function (v) { return v + 's'; }]]);
  else if (isC) m = 'I(s)=' + termsText([[k, function (v) { return v + 'sV(s)'; }], [-k * x0, function (v) { return v; }]]);
  else if (md === 's') m = 'V(s)=' + termsText([[k, function (v) { return v + 'sI(s)'; }], [-k * x0, function (v) { return v; }]]);
  else m = 'I(s)=' + termsText([[1, function () { return 'V(s)' + f3(k) + 's'; }], [x0, function (v) { return v + 's'; }]]);
  const src = { mCsV: f3(x0), mCpV: f3(k * x0), mLsV: f3(k * x0), mLpV: f3(x0) };
  const w = x0 === 0 ? ['Part 1: the initial condition is 0, so the source in the model is 0 and the element is its impedance alone.'] : x0 < 0 ? ['Part 1: the initial condition is negative, so the source\'s value is negative: it pushes the other way from the drawn direction.'] : [];
  return { grp: grp, live: [z, m], src: src, warn: w, unit: isC ? ' F' : ' H', ic: (isC ? 'v(0−) = ' : 'i(0−) = ') + f3(x0) + (isC ? ' V' : ' A') };
}
/** Part 2 by hand: the RC circuit's readouts, live lines, warnings and plot. */
function rcHand(V, R, C, v0) {
  const tau = R * C, a = 1 / tau, d = V - v0, i0 = d / R, want = N_TAU * tau, tw = Math.min(T_MAX, Math.max(T_MIN, want)), held = want > T_MAX ? 'long' : want < T_MIN ? 'short' : '';
  const dir = Math.abs(d) < 1e-9 ? 'no current' : d > 0 ? 'clockwise' : 'anticlockwise';
  const ex = function (v) { return v + 'e−' + f3(a) + 't'; };
  const live = ['VC(s)=' + termsText([[V, function (v) { return v + 's'; }], [v0 - V, function (v) { return v + 's+' + f3(a); }]]),
    'vC(t)=' + uText([[V, function (v) { return v; }], [v0 - V, ex]]) + ' V', 'i(t)=' + uText([[d / R, ex]]) + ' A, positive clockwise'];
  const warn = [];
  if (Math.abs(d) < 1e-9) warn.push('vC(0−) = Vs: the capacitor already sits at the source voltage. The transient term, over (s + 1/τ), has coefficient vC(0−) − Vs = 0, so there is no transient and no current.');
  else if (d < 0) warn.push('vC(0−) is above Vs: the capacitor discharges. i is negative: ' + f3(-i0) + ' A flows anticlockwise at 0+, out of the capacitor\'s + plate.');
  if (V === 0) warn.push('Vs = 0: the source is 0 V, so only the stored charge acts. This is the source-free discharge of C25: vC(t) = ' + f3(v0) + 'e−' + f3(a) + 'tu(t) V.');
  if (held === 'long') warn.push('5τ = ' + f3(want) + ' s is longer than the plot\'s ' + T_MAX + ' s limit: the curve has not settled at the right edge.');
  if (held === 'short') warn.push('5τ = ' + f3(want) + ' s is shorter than the plot\'s ' + T_MIN + ' s minimum: the transient is squeezed into the left of the plot.');
  const lo = Math.min(V, v0), hi = Math.max(V, v0), ax = niceRange(lo - 0.02 * (hi - lo + 1), hi + 0.02 * (hi - lo + 1));
  const X = function (t) { return PX0 + t / tw * PW; }, Y = function (v) { return PY0 - (v - ax[0]) / (ax[1] - ax[0]) * PH; };
  const pts = [];
  for (let k = 0; k <= N_PTS; k++) { const t = tw * k / N_PTS; pts.push(X(t).toFixed(1) + ',' + Y(V - d * Math.exp(-a * t)).toFixed(1)); }
  return { tau: tau, i0: i0, tw: tw, held: held, ax: ax, X: X, Y: Y, pts: pts.join(' '), live: live, warn: warn,
    read: ['τ = RC = ' + f3(tau) + ' s', 'vC(0+) = ' + f3(v0) + ' V', 'vC(∞) = ' + f3(V) + ' V', 'i(0+) = ' + f3(i0) + ' A, ' + dir, 'plot: 0 to ' + f3(tw) + ' s', held ? 'plot length held at ' + (held === 'long' ? T_MAX : T_MIN) + ' s' : ''],
    note: Math.abs(ax[0]) > 1e-12 ? 'voltage axis starts at ' + f3(ax[0]) + ' V, not 0' : '' };
}


/* ── schematic topology (the mockup checker's section 2, run on the page) ── */
/** Every circuit drawing (g.ckt) checked: wires, junction dots, pins, open terminals, elements, sources and arrows. */
function topology() {
  const out = [];
  const segsOf = function (d) {
    const s = []; let x = 0, y = 0; const re = /([MHVL])\s*([-\d.,\s]*)/g; let m;
    while ((m = re.exec(d))) {
      const n = (m[2].match(/-?\d+\.?\d*/g) || []).map(Number);
      if (m[1] === 'M') { x = n[0]; y = n[1]; continue; }
      if (m[1] === 'H') n.forEach(function (nx) { s.push([x, y, nx, y]); x = nx; });
      if (m[1] === 'V') n.forEach(function (ny) { s.push([x, y, x, ny]); y = ny; });
      if (m[1] === 'L') for (let k = 0; k + 1 < n.length; k += 2) { s.push([x, y, n[k], n[k + 1]]); x = n[k]; y = n[k + 1]; }
    }
    return s;
  };
  const onSeg = function (px, py, s) { const e = 0.01, x1 = s[0], y1 = s[1], x2 = s[2], y2 = s[3]; if (Math.abs((x2 - x1) * (py - y1) - (y2 - y1) * (px - x1)) > e * Math.max(1, Math.abs(x2 - x1) + Math.abs(y2 - y1))) return false; return Math.min(x1, x2) - e <= px && px <= Math.max(x1, x2) + e && Math.min(y1, y2) - e <= py && py <= Math.max(y1, y2) + e; };
  const interior = function (px, py, s) { return onSeg(px, py, s) && Math.abs(px - s[0]) + Math.abs(py - s[1]) > 0.01 && Math.abs(px - s[2]) + Math.abs(py - s[3]) > 0.01; };
  const segDist = function (a, b) { let m = 1e9; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) { const p = [a[0] + (a[2] - a[0]) * i / 40, a[1] + (a[3] - a[1]) * i / 40], q = [b[0] + (b[2] - b[0]) * j / 40, b[1] + (b[3] - b[1]) * j / 40]; m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); } return m; };
  const insideBody = function (px, py, b) { const v = b.slice(1).map(Number), mg = 1.5; if (b[0] === 'c') return Math.hypot(px - v[0], py - v[1]) < v[2] - mg; if (b[0] === 'd') return Math.abs(px - v[0]) + Math.abs(py - v[1]) < v[2] - mg * 1.42; if (b[0] === 'b') return v[0] + mg < px && px < v[2] - mg && v[1] + mg < py && py < v[3] - mg; return false; };
  const bodyDist = function (px, py, b) { const v = b.slice(1).map(Number); if (b[0] === 'c') return Math.max(0, Math.hypot(px - v[0], py - v[1]) - v[2]); if (b[0] === 'd') return Math.max(0, (Math.abs(px - v[0]) + Math.abs(py - v[1]) - v[2]) / 1.4142); if (b[0] === 'b') { const dx = Math.max(v[0] - px, 0, px - v[2]), dy = Math.max(v[1] - py, 0, py - v[3]); return Math.hypot(dx, dy); } return 1e9; };
  const same = function (p, q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.01; };
  document.querySelectorAll('g.ckt').forEach(function (ck) {
    const name = ck.dataset.c, W = [], pins = [], bodies = [], dots = [], arrows = [], bad = [];
    let nsrc = 0;
    ck.querySelectorAll('path.wire').forEach(function (e) { segsOf(e.getAttribute('d')).forEach(function (s) { W.push(s); }); });
    ck.querySelectorAll('g.el').forEach(function (e) {
      const kind = e.dataset.kind, bd = e.dataset.body.split(',');
      e.dataset.pins.split(' ').forEach(function (q) { pins.push([q.split(',').map(Number), kind]); });
      bodies.push(bd);
      const txt = Array.prototype.map.call(e.querySelectorAll('text'), function (t) { return t.textContent; });
      if (kind === 'v') { nsrc++; if (txt.indexOf('+') < 0 || txt.indexOf('−') < 0) bad.push('voltage source at ' + bd[1] + ',' + bd[2] + ' without + and − inside'); }
      if (kind === 'i' || kind === 'di') { nsrc++; if (!e.querySelector('polygon.fink')) bad.push('current source at ' + bd[1] + ',' + bd[2] + ' without its arrow inside'); }
    });
    ck.querySelectorAll('circle.jd').forEach(function (c) { dots.push([+c.getAttribute('cx'), +c.getAttribute('cy')]); });
    ck.querySelectorAll('line.arr').forEach(function (l) { arrows.push(['x1', 'y1', 'x2', 'y2'].map(function (a) { return +l.getAttribute(a); })); });
    for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) {
      const a = W[i], b = W[j], ha = a[1] === a[3], hb = b[1] === b[3];
      if (ha !== hb) { const hh = ha ? a : b, vv = ha ? b : a; if (Math.min(hh[0], hh[2]) < vv[0] && vv[0] < Math.max(hh[0], hh[2]) && Math.min(vv[1], vv[3]) < hh[1] && hh[1] < Math.max(vv[1], vv[3])) bad.push('crossing at ' + vv[0] + ',' + hh[1]); }
      else if (ha && hb && a[1] === b[1]) { if (Math.min(Math.max(a[0], a[2]), Math.max(b[0], b[2])) - Math.max(Math.min(a[0], a[2]), Math.min(b[0], b[2])) > 0.01) bad.push('overlapping wires at y=' + a[1]); }
      else if (!ha && !hb && a[0] === b[0]) { if (Math.min(Math.max(a[1], a[3]), Math.max(b[1], b[3])) - Math.max(Math.min(a[1], a[3]), Math.min(b[1], b[3])) > 0.01) bad.push('overlapping wires at x=' + a[0]); }
    }
    const pts = [];
    const addPt = function (p) { if (!pts.some(function (q) { return same(p, q); })) pts.push(p); };
    W.forEach(function (s) { addPt([s[0], s[1]]); addPt([s[2], s[3]]); });
    pins.forEach(function (q) { addPt(q[0]); });
    const deg = function (p) {
      let d = 0; W.forEach(function (s) { d += (same([s[0], s[1]], p) ? 1 : 0) + (same([s[2], s[3]], p) ? 1 : 0) + (interior(p[0], p[1], s) ? 2 : 0); });
      const pn = pins.filter(function (q) { return q[1] !== 't' && same(q[0], p); }).length, tn = pins.filter(function (q) { return q[1] === 't' && same(q[0], p); }).length;
      return [d, pn, tn];
    };
    pts.forEach(function (p) {
      const g = deg(p), hasDot = dots.some(function (q) { return same(p, q); });
      if (g[0] + g[1] >= 3 && !hasDot) bad.push('junction without a dot at ' + p);
      if (g[0] >= 1 && g[0] + g[1] + g[2] < 2) bad.push('dangling wire end at ' + p);
    });
    dots.forEach(function (q, i) {
      const g = deg(q); if (g[0] + g[1] < 3) bad.push('dot where fewer than three meet at ' + q);
      for (let j = i + 1; j < dots.length; j++) if (Math.hypot(q[0] - dots[j][0], q[1] - dots[j][1]) < 30) bad.push('dots closer than 30 at ' + q + ' and ' + dots[j]);
    });
    pins.forEach(function (q) { const g = deg(q[0]); if (q[1] === 't' && g[0] < 1) bad.push('open terminal off its wire at ' + q[0]); if (q[1] !== 't' && g[0] + g[1] < 2) bad.push('unconnected pin at ' + q[0]); });
    W.forEach(function (s) {
      const n = Math.max(1, Math.floor(Math.max(Math.abs(s[2] - s[0]), Math.abs(s[3] - s[1]))));
      for (let t = 0; t <= n; t++) {
        const px = s[0] + (s[2] - s[0]) * t / n, py = s[1] + (s[3] - s[1]) * t / n;
        const hit = bodies.find(function (b) { return !(b[0] === 'c' && +b[3] < 10) && insideBody(px, py, b); });
        if (hit) { bad.push('wire through an element (' + hit[0] + ') at ' + px.toFixed(0) + ',' + py.toFixed(0)); break; }
      }
    });
    arrows.forEach(function (a) {
      const L = Math.hypot(a[2] - a[0], a[3] - a[1]), ux = (a[2] - a[0]) / L, uy = (a[3] - a[1]) / L, sh = [a[0], a[1], a[2] + 5 * ux, a[3] + 5 * uy];
      const dw = Math.min.apply(null, W.map(function (s) { return segDist(sh, s); }).concat([1e9]));
      let db = 1e9; for (let t = 0; t <= 20; t++) bodies.forEach(function (b) { db = Math.min(db, bodyDist(sh[0] + (sh[2] - sh[0]) * t / 20, sh[1] + (sh[3] - sh[1]) * t / 20, b)); });
      if (dw < 14) bad.push('arrow ' + a + ' within ' + dw.toFixed(1) + ' of a wire');
      if (db < 12) bad.push('arrow ' + a + ' within ' + db.toFixed(1) + ' of an element');
    });
    out.push({ name: name, wires: W.length, dots: dots.length, arrows: arrows.length, src: nsrc, bad: bad });
  });
  return out;
}

/* ── in-page audits (as the C17 test) ── */
/** Text audit: sideways scroll, clipped boxes, text contrast, overlapping visible SVG text. */
function audit(args) {
  const minContrast = args[0], OPX = args[1], OFR = args[2];
  const out = { sideways: document.scrollingElement.scrollWidth > innerWidth + 1, clipped: [], contrast: [], overlap: [] };
  const parse = function (c) { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = function (top, a, under) { return { r: top.r * a + under.r * (1 - a), g: top.g * a + under.g * (1 - a), b: top.b * a + under.b * (1 - a), a: 1 }; };
  const shown = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || e.getAttribute('opacity') === '0') return false; } return true; };
  const bgOf = function (el) { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const opac = function (el) { let a = 1; for (let e = el; e && e.tagName !== 'svg'; e = e.parentElement) a *= Number(getComputedStyle(e).opacity); return a; };
  /** Colour under SVG text t: the last filled rect or circle drawn before it whose box holds its centre, or the page. */
  const under = function (t) {
    const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, page = bgOf(t.ownerSVGElement);
    let hit = null;
    t.ownerSVGElement.querySelectorAll('rect, circle').forEach(function (e) {
      if (e.closest('defs') || !(e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) || !shown(e)) return;
      const f = parse(getComputedStyle(e).fill), b = e.getBoundingClientRect();
      if (f && f.a > 0 && x > b.left && x < b.right && y > b.top && y < b.bottom) hit = e;
    });
    if (!hit) return page;
    const f = parse(getComputedStyle(hit).fill);
    return mix(f, opac(hit) * f.a, page);
  };
  document.querySelectorAll('body *').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto') && el.tagName !== 'svg' && el.tagName !== 'NAV' && shown(el)
      && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) out.clipped.push((el.id || el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
    const box = el.closest('.side, .fig');
    if (box && !(el instanceof SVGElement) && shown(el) && box.getBoundingClientRect().right + 1 < el.getBoundingClientRect().right) out.clipped.push('spills out of its panel: ' + (el.textContent || '').trim().slice(0, 40));
    const own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !shown(el)) return;
    const isSvg = el instanceof SVGElement, fg = parse(isSvg ? s.fill : s.color);
    if (!fg) return;
    const text = isSvg && el.tagName !== 'text' ? el.closest('text') : el;
    const bg = isSvg ? under(text) : bgOf(el), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minContrast) out.contrast.push('"' + el.textContent.trim().slice(0, 30) + '" ' + ratio.toFixed(2));
  });
  document.querySelectorAll('svg').forEach(function (svg) {
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && !t.classList.contains('cq'); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i].r, b = ts[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > OPX && h > OFR * Math.min(a.height, b.height)) out.overlap.push((svg.closest('section') || {}).id + ': "' + ts[i].t + '" / "' + ts[j].t + '"');
    }
  });
  return out;
}

/** Figure audit of section sel (or the whole page): labels on arrows (shaft or marker head), curves or dashed lines;
    arrow tips outside the grid or axes they start in; and the stroke colour and width every figure line gets. */
function figAudit(args) {
  const sel = args[0], inset = args[1];
  const out = { onLine: [], outside: [], lines: [] };
  const root = sel ? document.querySelector(sel) : document;
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  root.querySelectorAll('svg').forEach(function (svg) {
    if (svg.classList.contains('defs')) return;
    const sec = (svg.closest('section') || {}).id;
    const P = function (el, x, y) { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(el.getScreenCTM()); };
    const arrows = [], curves = [];
    svg.querySelectorAll('line, path, polyline, ellipse').forEach(function (el) {
      if (!shown(el)) return;
      const s = getComputedStyle(el), cls = el.getAttribute('class') || '', sw = parseFloat(s.strokeWidth);
      if (s.stroke === 'none') return;
      const kind = /\baxis\b/.test(cls) ? 'axis' : el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
        : /\bwire\b/.test(cls) ? 'wire' : /\bcurve\b/.test(cls) ? 'curve' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id ? el.id + ' ' : '') + cls + (el.hasAttribute('marker-end') ? ' marker' : ''), s.stroke, sw, Number(s.opacity), el.tagName]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        /* the marker's own geometry: a triangle filling its viewBox, scaled by markerWidth × stroke width / viewBox width */
        const mk = document.getElementById((el.getAttribute('marker-end').match(/#([^)'"]+)/) || [])[1]), vb = mk.viewBox.baseVal;
        const sc = +mk.getAttribute('markerWidth') * sw / vb.width, refX = +mk.getAttribute('refX');
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const tip = [x2 + (vb.width - refX) * sc * ux, y2 + (vb.width - refX) * sc * uy], base = [x2 - refX * sc * ux, y2 - refX * sc * uy], h = vb.height / 2 * sc;
        arrows.push({ el: el, a: P(el, x1, y1), b: P(el, x2, y2), tipU: tip, startU: [x1, y1], w: sw * el.getScreenCTM().a,
          tri: [P(el, tip[0], tip[1]), P(el, base[0] - uy * h, base[1] + ux * h), P(el, base[0] + uy * h, base[1] - ux * h)] });
      } else if (kind !== 'grid' && kind !== 'axis' && kind !== 'wire') {
        if ((el.tagName === 'path' && !(el.getAttribute('d') || '').trim()) || (el.tagName === 'polyline' && !(el.getAttribute('points') || '').trim())) return;   /* nothing drawn */
        const n = Math.max(2, Math.ceil(el.getTotalLength() / 2)), pts = [];
        for (let k = 0; k <= n; k++) { const q = el.getPointAtLength(el.getTotalLength() * k / n); pts.push(P(el, q.x, q.y)); }
        curves.push({ el: el, pts: pts, w: sw * el.getScreenCTM().a });
      }
    });
    const texts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && t.getBoundingClientRect().width; });
    const inR = function (r, p, pad) { return p.x >= r.left - pad && p.x <= r.right + pad && p.y >= r.top - pad && p.y <= r.bottom + pad; };
    const segHit = function (r, a, b, pad) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y))); for (let k = 0; k <= n; k++) if (inR(r, { x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }, pad)) return true; return false; };
    texts.forEach(function (t) {
      const b = t.getBoundingClientRect(), r = { left: b.left + inset, right: b.right - inset, top: b.top + inset, bottom: b.bottom - inset };
      const c = { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
      arrows.forEach(function (a) {
        const T = a.tri, sd = function (p, q) { return (q.x - p.x) * (c.y - p.y) - (q.y - p.y) * (c.x - p.x); };
        const s1 = sd(T[0], T[1]), s2 = sd(T[1], T[2]), s3 = sd(T[2], T[0]), inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
        if (inside || segHit(r, a.a, a.b, a.w / 2) || segHit(r, T[0], T[1], 0) || segHit(r, T[1], T[2], 0) || segHit(r, T[2], T[0], 0)) out.onLine.push(sec + ': "' + t.textContent.trim() + '" on arrow ' + (a.el.id || a.el.getAttribute('class')));
      });
      curves.forEach(function (cv) {
        if (cv.pts.some(function (p) { return inR(r, p, cv.w / 2); })) out.onLine.push(sec + ': "' + t.textContent.trim() + '" on line ' + (cv.el.id || cv.el.getAttribute('class')));
      });
    });
    /* A turning arrow (one that starts at the centre of a ring) keeps its tip inside the ring. */
    const rings = Array.prototype.filter.call(svg.querySelectorAll('circle.ring2'), shown).map(function (c) { return [+c.getAttribute('cx'), +c.getAttribute('cy'), +c.getAttribute('r')]; });
    arrows.forEach(function (a) {
      const ring = rings.find(function (r) { return Math.abs(r[0] - a.startU[0]) < 0.01 && Math.abs(r[1] - a.startU[1]) < 0.01; });
      if (!ring) return;
      const d = Math.hypot(a.tipU[0] - ring[0], a.tipU[1] - ring[1]);
      if (d > ring[2] + 0.5) out.outside.push(sec + ': arrow ' + (a.el.id || a.el.getAttribute('class')) + ' tip ' + d.toFixed(1) + ' px from the centre of a ring of ' + ring[2]);
    });
  });
  return out;
}


/** Every visible SVG text of section sel (or the page) inside its figure: the text's box within the svg's box (0.5 px). */
function svgBounds(sel) {
  const out = [];
  const root = sel ? document.querySelector(sel) : document;
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  root.querySelectorAll('svg').forEach(function (svg) {
    if (svg.classList.contains('defs')) return;
    const b = svg.getBoundingClientRect();
    svg.querySelectorAll('text').forEach(function (t) {
      if (!t.textContent.trim() || !shown(t)) return;
      const r = t.getBoundingClientRect();
      if (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - 0.5 || r.bottom > b.bottom + 0.5) out.push((svg.closest('section') || {}).id + ': "' + t.textContent.trim() + '" outside its figure by ' + Math.max(b.left - r.left, r.right - b.right, b.top - r.top, r.bottom - b.bottom).toFixed(1) + ' px');
    });
  });
  return out;
}
/** Go to stage k (from 0) of player p without playing it. */
async function goStage(page, p, k) {
  await page.evaluate(function (a) { const b = document.querySelector('[data-p="' + a[0] + '"]'); for (let j = 0; j < 8; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < a[1]; j++) b.querySelector('.ctl .n').click(); }, [p, k]);
  await page.waitForTimeout(STAGE_WAIT);
}
/** The visible SVG texts of a figure and their fill: [text, fill]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off') || e.classList.contains('away')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; });
}



/** Step player p of section sec through its n stages: staged parts, ringed row, chip, caption, audits and figure lines. */
async function stepPlayer(page, p, sec, n, tag, theme, pi) {
  const kinds = {};
  for (let k = 0; k < n; k++) {
    await page.evaluate(function (a) {
      const box = document.querySelector('[data-p="' + a[0] + '"]');
      const back = box.querySelector('.ctl .b'), nx = box.querySelector('.ctl .n');
      for (let j = 0; j < a[2]; j++) back.click();
      for (let j = 0; j < a[1]; j++) nx.click();
    }, [p, k, n]);
    await page.waitForTimeout(STAGE_WAIT);
    const v = await page.evaluate(function (a) {
      const sec = document.getElementById(a[0]), k = a[1], box = sec.querySelector('[data-p]');
      const bad = [];
      sec.querySelectorAll('.st[data-s]').forEach(function (e) { if (e.classList.contains('off') !== (+e.dataset.s > k + 1 || (e.dataset.to !== undefined && k + 1 > +e.dataset.to))) bad.push('part ' + e.dataset.s); });
      const now = Array.prototype.map.call(sec.querySelectorAll('.row.now'), function (e) { return +e.dataset.s; });
      const rowsOn = Array.prototype.filter.call(sec.querySelectorAll('.row.st, ol.check li.st'), function (e) { return getComputedStyle(e).display !== 'none'; }).length;
      const chips = Array.prototype.map.call(box.querySelectorAll('.chips button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      return { bad: bad, now: now, rowsOn: rowsOn, rowsTot: sec.querySelectorAll('.row.st, ol.check li.st').length, rowAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length,
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent, dots: sec.querySelectorAll('.flowlayer, .flowlayer circle').length };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    ok(v.txt === shown(NOTES[pi][k]), tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
    ok(v.dots === 0, tag + ' ' + p + ': no charge dots (none on the page)');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
    (await page.evaluate(svgBounds, '#' + sec)).forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' ' + c); });
    const f = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
  }
  return Object.keys(kinds);
}


/** Narration rule with stand-in clips on a fake clock: each player played through; each stage changes only after its own
    clip's ended event and its stage time. */
async function narrationFake(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function (durs) {
    const log = [];
    let n = 0;
    window.testNarrationLog = log;
    /** Stand-in for Audio: plays for durs[n % 2] ms of the page's clock, then fires ended. */
    function FakeAudio(src) { this.src = src; this.currentTime = 0; this.duration = NaN; this.onended = null; this.onerror = null; this.t = null; }
    FakeAudio.prototype.play = function () {
      const me = this, d = durs[n++ % durs.length];
      me.duration = d / 1000; log.push({ ev: 'play', t: performance.now(), d: d, ok: /^data:audio\/mpeg;base64,/.test(me.src) && me.src.length > 1000 });
      me.t = setTimeout(function () { me.currentTime = me.duration; log.push({ ev: 'ended', t: performance.now() }); if (me.onended) me.onended(); }, d);
      return Promise.resolve();
    };
    FakeAudio.prototype.pause = function () { clearTimeout(this.t); log.push({ ev: 'pause', t: performance.now() }); };
    window.Audio = FakeAudio;
    document.addEventListener('DOMContentLoaded', function () {
      document.querySelectorAll('[data-p] .pos').forEach(function (pos) {
        new MutationObserver(function () { log.push({ ev: 'stage', p: pos.closest('[data-p]').dataset.p, s: pos.textContent, t: performance.now() }); }).observe(pos, { childList: true, characterData: true, subtree: true });
      });
    });
  }, FAKE_CLIP);
  const page = await ctx.newPage();
  await page.clock.install();
  const errs = [];
  page.on('pageerror', function (e) { errs.push(String(e)); });
  await page.goto('file://' + FILE);
  await page.clock.runFor(500);
  for (const pl of PLAYERS) {
    const p = pl[0], n = pl[2];
    await page.evaluate(function (p) { window.testNarrationLog.length = 0; document.querySelector('[data-p="' + p + '"] .ctl .rs').click(); }, p);
    await page.clock.runFor(n * (STAGE_MS + FAKE_CLIP[1]) + 2000);
    const log = await page.evaluate(function () { return window.testNarrationLog.slice(); });
    const plays = log.filter(function (e) { return e.ev === 'play'; }), ends = log.filter(function (e) { return e.ev === 'ended'; });
    const stages = log.filter(function (e) { return e.ev === 'stage' && e.p === p; });
    const state = await page.evaluate(function (p) { const b = document.querySelector('[data-p="' + p + '"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; }, p);
    ok(plays.length === n && ends.length === n && plays.every(function (e) { return e.ok; }), 'narration ' + p + ': ' + plays.length + ' clips played, ' + ends.length + ' ended (want ' + n + ', each a real embedded clip)');
    ok(state[0] === 'Stage ' + n + ' of ' + n && state[1] === '▶ Play', 'narration ' + p + ': ends at the last stage, stopped: ' + state);
    for (let k = 1; k < n; k++) {
      const ch = stages.filter(function (e) { return e.s === 'Stage ' + (k + 1) + ' of ' + n; }).pop();
      const pk = plays[k - 1], ek = ends[k - 1];
      ok(!!ch && !!pk && !!ek && ch.t >= ek.t && ch.t >= pk.t + STAGE_MS - 50 && Math.abs(ch.t - Math.max(ek.t, pk.t + STAGE_MS)) < 50,
        'narration ' + p + ' stage ' + k + '→' + (k + 1) + ': changed at ' + (ch && ch.t) + ', clip ' + k + ' played ' + (pk && pk.t) + ' for ' + (pk && pk.d) + ' ms, ended ' + (ek && ek.t));
      ok(!log.some(function (e) { return e.ev === 'pause'; }), 'narration ' + p + ': no clip cut off');
    }
  }
  ok(!errs.length, 'narration (stand-in clips): page errors ' + errs.join(' | '));
  await ctx.close();
}

/** Narration rule with the real clips in real time: each player in its own page, played through; every clip ends
    (currentTime at its duration) before its stage changes. */
async function narrationReal(browser) {
  const runs = PLAYERS.map(async function (pl) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.addInitScript(function () {
      const log = [], A = window.Audio;
      window.testNarrationLog = log;
      /** The real Audio, logging play, ended and pause with the clip's position. */
      window.Audio = function (src) {
        const a = new A(src);
        a.addEventListener('playing', function () { log.push({ ev: 'play', t: performance.now(), d: a.duration }); });
        a.addEventListener('ended', function () { log.push({ ev: 'ended', t: performance.now(), at: a.currentTime, d: a.duration }); });
        a.addEventListener('pause', function () { if (!a.ended) log.push({ ev: 'pause', t: performance.now(), at: a.currentTime, d: a.duration }); });
        return a;
      };
      document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-p] .pos').forEach(function (pos) {
          new MutationObserver(function () { log.push({ ev: 'stage', p: pos.closest('[data-p]').dataset.p, s: pos.textContent, t: performance.now() }); }).observe(pos, { childList: true, characterData: true, subtree: true });
        });
      });
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', function (e) { errs.push(String(e)); });
    await page.goto('file://' + FILE);
    await page.waitForTimeout(300);
    const p = pl[0], n = pl[2];
    await page.evaluate(function (p) { window.testNarrationLog.length = 0; document.querySelector('[data-p="' + p + '"] .ctl .rs').click(); }, p);
    await page.waitForFunction(function (p) { return document.querySelector('[data-p="' + p + '"] .pl').textContent === '▶ Play'; }, p, { timeout: n * REAL_STAGE_TIMEOUT, polling: 250 });
    const log = await page.evaluate(function () { return window.testNarrationLog.slice(); });
    const err = await page.evaluate(function (p) { const e = document.querySelector('[data-p="' + p + '"] .clip-err'); return e.hidden ? '' : e.textContent; }, p);
    const ends = log.filter(function (e) { return e.ev === 'ended'; }), stages = log.filter(function (e) { return e.ev === 'stage' && e.p === p; });
    ok(!err && ends.length === n && ends.every(function (e) { return Math.abs(e.at - e.d) < 0.05; }), 'real narration ' + p + ': ' + ends.length + ' of ' + n + ' clips played to their end ' + err);
    ok(!log.some(function (e) { return e.ev === 'pause'; }), 'real narration ' + p + ': a clip was cut off ' + JSON.stringify(log.filter(function (e) { return e.ev === 'pause'; })));
    const durs = [];
    for (let k = 1; k < n; k++) {
      const ch = stages.filter(function (e) { return e.s === 'Stage ' + (k + 1) + ' of ' + n; }).pop(), ek = ends[k - 1];
      ok(!!ch && !!ek && ch.t >= ek.t, 'real narration ' + p + ' stage ' + k + '→' + (k + 1) + ': changed at ' + (ch && ch.t.toFixed(0)) + ', clip ended ' + (ek && ek.t.toFixed(0)));
    }
    ends.forEach(function (e) { durs.push(e.d.toFixed(1)); });
    ok(!errs.length, 'real narration ' + p + ': page errors ' + errs.join(' | '));
    await ctx.close();
    return p + ' ' + durs.join(' ');
  });
  return Promise.all(runs);
}






/* ── the lab ── */
/** Set the lab: part 1's radios and sliders, part 2's sliders (only those given). */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    if (o.el) { const r = document.querySelector('input[name="mel"][value="' + o.el + '"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    if (o.md) { const r = document.querySelector('input[name="mmo"][value="' + o.md + '"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    [['mk', o.k], ['m0', o.x0], ['V', o.V], ['R', o.R], ['C', o.C], ['v0s', o.v0]].forEach(function (q) { if (q[1] === undefined) return; const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, o);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const L = g('liveeq');
    return { live: Array.prototype.filter.call(L.children, function (e) { return !e.classList.contains('warn'); }).map(function (e) { return e.textContent.replace(/\u200b/g, '').replace(/\u00a0/g, ' '); }),
      warn: Array.prototype.filter.call(L.children, function (e) { return e.classList.contains('warn'); }).map(function (e) { return e.textContent.replace(/\u200b/g, ''); }), clip: L.classList.contains('clip'),
      read: ['rt', 'r0', 'rf', 'ri', 'rw', 'rx'].map(t), note: t('lnote'), fig: ['lV', 'lR', 'lC', 'l0'].map(t), out: ['vV', 'vR', 'vC', 'v0'].map(t),
      vt: ['V', 'R', 'C', 'v0s', 'mk', 'm0'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      xt: [0, 1, 2, 3, 4, 5].map(function (k) { return t('lx' + k); }), yt: [0, 1, 2, 3, 4].map(function (k) { return t('ly' + k); }),
      pts: g('lcv').getAttribute('points'), fin: [+g('lfin').getAttribute('y1'), +g('lfin').getAttribute('y2')], p0: [+g('lp0').getAttribute('cx'), +g('lp0').getAttribute('cy')],
      tau: ['x1', 'x2', 'y2'].map(function (a) { return +g('ltau').getAttribute(a); }),
      grp: ['mCs', 'mCp', 'mLs', 'mLp'].filter(function (id) { return !g(id).classList.contains('hid'); }), src: ['mCsV', 'mCpV', 'mLsV', 'mLpV'].map(t),
      m: ['mkn', 'vmk', 'm0n', 'vm0', 'mz', 'ms', 'mn1', 'mn2', 'mn3', 'mn4'].map(t) };
  });
}
/** Check one lab setting against the hand solution: part 1's model, part 2's readouts, live lines, warnings and plot. */
async function labCheck(page, o, tag, audits) {
  const s = Object.assign({}, LAB_DEF, o);
  await labSet(page, s);
  const L = await labRead(page);
  const where = tag + ' lab ' + JSON.stringify(o), m = modelHand(s.el, s.md, s.k, s.x0), h = rcHand(s.V, s.R, s.C, s.v0);
  ok(L.grp.join() === m.grp, where + ': shown model ' + L.grp);
  ok(L.src.join('|') === [m.src.mCsV, m.src.mCpV, m.src.mLsV, m.src.mLpV].join('|'), where + ': model source values ' + L.src);
  const isC = s.el === 'C';
  ok(L.m.join('|') === [isC ? 'C' : 'L', f3(s.k) + m.unit, isC ? 'v(0−)' : 'i(0−)', f3(s.x0) + (isC ? ' V' : ' A'), (isC ? 'C = ' : 'L = ') + f3(s.k) + m.unit, m.ic,
    s.md === 's' ? 'series model: KVL' : 'parallel model: KCL', { Cs: 'source: + towards +', Cp: 'source points towards +', Ls: 'source: + towards −', Lp: 'source points + to −' }[s.el + s.md],
    'I(s) enters the + terminal', s.x0 === 0 ? 'no stored energy: the source is 0' : ''].join('|'), where + ': part 1 labels ' + L.m.join('|'));
  ok(L.fig.join('|') === [f3(s.V) + ' V', f3(s.R) + ' Ω', f3(s.C) + ' F', f3(s.v0) + ' V'].join('|') && L.out.join('|') === L.fig.join('|'), where + ': figure and slider values ' + L.fig + ' / ' + L.out);
  ok(L.vt.join('|') === [f3(s.V) + ' volts', f3(s.R) + ' ohms', f3(s.C) + ' farads', f3(s.v0) + ' volts', f3(s.k) + (isC ? ' farads' : ' henries'), f3(s.x0) + (isC ? ' volts' : ' amperes')].join('|'), where + ': slider value texts ' + L.vt);
  ok(L.read.join('|') === h.read.join('|'), where + ': readouts ' + JSON.stringify(L.read) + ' vs ' + JSON.stringify(h.read));
  ok(L.note === h.note, where + ': axis note "' + L.note + '"');
  ok(L.live.join('|') === m.live.concat(h.live).join('|'), where + ': live lines ' + JSON.stringify(L.live) + ' vs ' + JSON.stringify(m.live.concat(h.live)));
  const w = m.warn.concat(h.warn);
  ok(L.warn.join('|') === w.join('|') && L.clip === w.length > 0, where + ': warnings ' + JSON.stringify(L.warn) + ' vs ' + JSON.stringify(w));
  ok(L.pts === h.pts, where + ': the curve, ' + (N_PTS + 1) + ' points');
  ok(L.xt.join('|') === [0, 1, 2, 3, 4, 5].map(function (k) { return f3(h.tw * k / 5); }).join('|') && L.yt.join('|') === [0, 1, 2, 3, 4].map(function (k) { return tickHand(h.ax[0] + (h.ax[1] - h.ax[0]) * k / 4, (h.ax[1] - h.ax[0]) / 4); }).join('|') && new Set(L.yt).size === 5, where + ': axis ticks ' + L.xt + ' / ' + L.yt);
  ok(h.ax[0] <= Math.min(s.V, s.v0) && h.ax[1] >= Math.max(s.V, s.v0), where + ': the curve inside the voltage axis');
  ok(Math.abs(L.fin[0] - h.Y(s.V)) < 0.06 && L.fin[0] === L.fin[1] && Math.abs(L.p0[0] - PX0) < 1e-9 && Math.abs(L.p0[1] - h.Y(s.v0)) < 0.06, where + ': final-value line and starting dot ' + L.fin + ' ' + L.p0);
  ok(h.tau <= h.tw ? Math.abs(L.tau[0] - h.X(h.tau)) < 1e-6 && L.tau[0] === L.tau[1] && Math.abs(L.tau[2] - h.Y(s.V - (s.V - s.v0) / Math.E)) < 0.06 : L.tau[0] === OFF, where + ': τ marker ' + L.tau);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return { L: L, h: h, s: s };
}
/** Half a unit in the last of 3 significant figures of x: the rounding of a printed readout. */
function half(x) { return x === 0 ? 5e-13 : 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 2); }
/** One random setting checked against the hand solution and the circuit's laws on the printed and plotted values:
    i(0⁺) = (V_s − v_C(0⁻))/R, τ = RC, and the curve's value at τ against the time-stepped circuit. */
async function labSweep(page, o, tag, audits) {
  const r = await labCheck(page, o, tag, audits), s = r.s, where = tag + ' ' + JSON.stringify(o);
  const pi = +r.L.read[3].replace(/^i\(0\+\) = /, '').replace(/ A,.*$/, '').replace('−', '-'), pt = +r.L.read[0].replace(/^τ = RC = /, '').replace(/ s$/, '');
  const ti = (s.V - s.v0) / s.R;
  ok(Math.abs(pi - ti) <= half(ti) + 1e-12, where + ': printed i(0+) = (Vs − vC(0−))/R within rounding ' + pi);
  ok(Math.abs(pt - s.R * s.C) <= half(s.R * s.C) + 1e-12, where + ': printed τ = RC within rounding ' + pt);
  const P = r.L.pts.split(' ').map(function (q) { return q.split(',').map(Number); });
  const k = Math.round(N_PTS / 2), tk = r.h.tw * k / N_PTS, vk = stepRC(s.V, s.R, s.C, s.v0, tk);
  ok(Math.abs(P[k][1] - r.h.Y(vk)) < 0.06 && Math.abs(P[0][1] - r.h.Y(s.v0)) < 0.06, where + ': the plotted curve against the time-stepped circuit at ' + tk.toFixed(3) + ' s');
}

/** Every visible current label in a circuit drawing (i(t), I(s), i1, i2 as a bare symbol inside a g.ckt's box) has a
    current arrow (a line with the red arrowhead) within NEAR px of its box: each current is drawn with its direction. */
function currentArrows(sel) {
  const NEAR = 45, out = { n: 0, bad: [] };
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  document.querySelectorAll(sel + ' svg').forEach(function (svg) {
    const boxes = Array.prototype.filter.call(svg.querySelectorAll('g.ckt'), shown).map(function (g) { return g.getBoundingClientRect(); });
    const arr = Array.prototype.filter.call(svg.querySelectorAll('line[marker-end="url(#mk-pur)"]'), shown).map(function (l) { return l.getBoundingClientRect(); });
    svg.querySelectorAll('text').forEach(function (t) {
      const s = t.textContent.replace(/\u200b/g, '').trim();
      if (!/^(i\(t\)|I\(s\)|i1|i2|I1\(s\)|I2\(s\))$/.test(s) || !shown(t)) return;
      const r = t.getBoundingClientRect();
      if (!boxes.some(function (b) { return r.left >= b.left - 30 && r.right <= b.right + 30 && r.top >= b.top - 30 && r.bottom <= b.bottom + 30; })) return;
      out.n++;
      const d = Math.min.apply(null, arr.map(function (a) { return Math.hypot(Math.max(a.left - r.right, 0, r.left - a.right), Math.max(a.top - r.bottom, 0, r.top - a.bottom)); }).concat([1e9]));
      if (d > NEAR) out.bad.push((svg.closest('section') || {}).id + ': "' + s + '" ' + d.toFixed(0) + ' px from the nearest current arrow');
    });
  });
  return out;
}

/** Judge the figure lines of one audit: arrows in a bright primary (5 px); axes in the ink at 3 px (5 px with an
    arrowhead); grid lines in the secondary ink at 1.2 px, opacity .55 (dashed guides .8); wires in the wire ink at
    2.4 px; voltage curves blue and current curves red at 3.5 px, the grey guide curve 3 px; the dashed separators in
    the ink at 1.6 px; every other figure line (a lead, a plate, a pole mark, a minus bar) in a bright primary, the ink
    or the wire ink at 2.4 px or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + name.replace(/^l[a-z]+ /, '') + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 5 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - (/\bgd\b/.test(name) ? 0.8 : 0.55)) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (kind === 'curve' && /\bcv\b/.test(name)) ok(col === BLUE[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'curve' && /\bci\b/.test(name)) ok(col === RED[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'curve') ok(col === GRAY[theme] && w === 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme] || col === WIRE[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}

/** The colours in the dark theme: the lab's live lines (impedance orange, voltage blue, current red) and warnings orange. */
async function colourChecks(page, tag, theme) {
  await labSet(page, { el: 'C', md: 's', k: 0.5, x0: 1.8, V: 2, R: 5, C: 0.5, v0: 1.8 });
  const live = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#liveeq > div'), function (e) { return e.className + ' ' + getComputedStyle(e).color; }); });
  ok(live.join('|') === ['lo ' + ORANGE[theme], 'lv ' + BLUE[theme], 'lv ' + BLUE[theme], 'lv ' + BLUE[theme], 'li ' + RED[theme]].join('|'), tag + ' lab live lines: impedance orange, voltages blue, current red ' + live);
  await labSet(page, { x0: 0, v0: 2 });
  const wc = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#liveeq .warn'), function (e) { return getComputedStyle(e).color; }); });
  ok(wc.length === 2 && wc.every(function (c) { return c === ORANGE[theme]; }), tag + ' lab warnings orange ' + wc);
  const fills = await page.evaluate(function () { return [getComputedStyle(document.getElementById('lcv')).stroke, getComputedStyle(document.getElementById('rt')).fill, getComputedStyle(document.getElementById('ri')).fill, getComputedStyle(document.getElementById('r0')).fill]; });
  ok(fills[0] === BLUE[theme] && fills[2] === RED[theme] && fills[3] === BLUE[theme], tag + ' lab: the voltage curve and readouts blue, the current readout red ' + fills);
  await labSet(page, { x0: 1.8, v0: 1.8 });
}

/** Model and buttons, summary, symbols and units, numbers against hand solutions, topology, the lab's random sweep,
    exit ticket, worksheet and chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 1 && /^Linear, time-invariant elements: ideal sources, resistors, capacitors and inductors\./.test(model[0]) && /the transform runs from 0−/.test(model[0]) && /Every current enters the \+ terminal of its element \(passive sign convention, C4\)/.test(model[0]) && /impedances in Ω, admittances in ℧/.test(model[0]) && /Schematics are not to scale; the plots are drawn to scale/.test(model[0]) && !/textbook/i.test(model[0]), 'model text: linear, time-invariant, from 0−, passive sign convention, ℧, scale ' + model[0]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  const pre = await page.evaluate(function () { const a = document.getElementById('preAns'), h = a.hidden; document.getElementById('preBtn').click(); return [h, a.hidden, document.getElementById('preBtn').getAttribute('aria-expanded'), a.textContent]; });
  const i0 = (2 - 1.8) / 5, tau = 5 * 0.5;
  ok(pre[0] && !pre[1] && pre[2] === 'true' && pre[3].indexOf('from 1.8 V to 2 V') >= 0 && pre[3].indexOf(' = ' + f3(i0) + ' A, clockwise') >= 0 && pre[3].indexOf('τ = RC = ' + f3(tau) + ' s') >= 0, 'predict answer (hand: 0.04 A, τ = 2.5 s) ' + JSON.stringify(pre));
  ok(!(await page.$('#freeze')) && !(await page.evaluate(function () { return /Freeze dots/.test(document.body.innerText); })), 'no Freeze dots button (no charge dots on the page)');
  const sum = await page.evaluate(function () {
    const s = document.getElementById('summary');
    return { pts: s.querySelectorAll('ul.sum > li').length, rows: Array.prototype.map.call(s.querySelectorAll('table tr'), function (r) { return r.cells.length; }),
      links: Array.prototype.map.call(s.querySelectorAll('a'), function (a) { return a.getAttribute('href') + ' ' + a.textContent; }), text: s.innerText };
  });
  ok(sum.pts === 10, 'summary: ten points ' + sum.pts);
  ok(sum.rows.length === 8 && sum.rows.every(function (n) { return n === 2; }), 'summary: eight key equations, one per row ' + sum.rows);
  ok(sum.links.join('|') === PREV_HREF + ' C28 Inverse Laplace by Partial Fractions|' + NEXT_HREF + ' C30 s-Domain Circuit Analysis|../../index.html ECE 2003 Circuit Analysis Lectures', 'summary links ' + sum.links.join('|'));
  const txt = await page.evaluate(function () { return document.body.innerText; });
  ok(/℧/.test(txt) && !/ S\)| in S\b/.test(txt), 'admittance in ℧, never S');
  ok(!/textbook|Alexander|Sadiku/i.test(txt), 'no banned words on the page');
  /* Numbers on the slides against hand solutions (the RC circuit stepped through time, the transforms evaluated). */
  const vEnd = stepRC(2, 5, 0.5, 1.8, 60), vTau = stepRC(2, 5, 0.5, 1.8, 2.5);
  ok(Math.abs(vEnd - 2) < 1e-6 && Math.abs(vTau - (2 - 0.2 / Math.E)) < 1e-6, 'hand: the stepped RC circuit ends at 2 V and has 2 − 0.2/e at τ');
  const Vc = function (s) { return (4.5 * s + 2) / (s * (2.5 * s + 1)); }, Vc2 = function (s) { return 2 / s - 0.2 / (s + 0.4); };
  ok([0.3, 1, 2.7].every(function (s) { return near(Vc(s), Vc2(s)) && near(Vc(s), (1.8 * s + 0.8) / (s * (s + 0.4))); }), 'hand: (4.5s + 2)/(s(2.5s + 1)) = 2/s − 0.2/(s + 0.4) = (1.8s + 0.8)/(s(s + 0.4))');
  ok(near(0.2 / (5 * 1.3 + 2), 0.04 / 1.7) && near(3 * 1 / 3, 3 - 6 / 3), 'hand: 0.2/(5s + 2) = 0.04/(s + 0.4); 3s/(s + 2) = 3 − 6/(s + 2)');
  const shown = ['= ' + f3(i0) + ' A, clockwise', 'τ = RC = 5 × 0.5 = ' + f3(tau) + ' s', '2 H at 5 rad/s: j' + f3(5 * 2) + ' Ω', '0.01 F at 5 rad/s: −j' + f3(1 / (5 * 0.01)) + ' Ω',
    ') = ' + f3(4.5 / 2.5) + ' V ✓', ') = ' + f3(2 / 1) + ' V ✓', 'pole −' + f3(1 / 2.5) + ' s', 'i(t) = ' + f3(i0) + 'e', '= 0.5 × ' + f3(0.2 / 2.5) + 'e', 'vC(t) = [2 − ' + f3(vEnd - 1.8) + 'e'];
  shown.forEach(function (sx) { ok(txt.replace(/\u200b/g, '').indexOf(sx) >= 0, 'slide shows "' + sx + '" (hand)'); });
  /* Schematic topology of every circuit drawing (each lab model shown in turn). */
  for (const mdl of [['C', 's'], ['C', 'p'], ['L', 's'], ['L', 'p']]) {
    await labSet(page, { el: mdl[0], md: mdl[1] });
    const topo = await page.evaluate(topology);
    topo.forEach(function (c) { c.bad.forEach(function (b) { ok(false, 'topology ' + c.name + ': ' + b); }); });
    if (mdl[0] === 'C' && mdl[1] === 's') ok(topo.length === 17, 'seventeen circuit drawings checked ' + topo.map(function (c) { return c.name; }).join(','));
  }
  await labSet(page, { el: 'C', md: 's' });
  for (const pl of PLAYERS) {
    await goStage(page, pl[0], pl[2] - 1);
    const ca = await page.evaluate(currentArrows, '#' + pl[1]);
    ca.bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  }
  const caLab = await page.evaluate(currentArrows, '#lab');
  caLab.bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  /* The experiments' numbers in the lab. */
  let r = await labCheck(page, { el: 'C', md: 's', k: 0.5, x0: 1.8 }, tag + ' exp 1', false);
  ok(r.L.src[0] === '1.8' && r.L.live[0] === 'Z(s)=1sC=10.5s=2s Ω', 'experiment 1: series source 1.8, Z = 2/s ' + r.L.src);
  r = await labCheck(page, { md: 'p' }, tag + ' exp 1', false);
  ok(r.L.src[1] === '0.9' && near(1.8 / 2, 0.9), 'experiment 1: parallel source 0.9 = 1.8 ÷ 2 ' + r.L.src);
  r = await labCheck(page, { md: 's', V: 2, v0: 2 }, tag + ' exp 2', false);
  ok(r.L.live[2] === 'VC(s)=2s' && r.L.read[3] === 'i(0+) = 0 A, no current', 'experiment 2: no transient ' + r.L.live[2]);
  r = await labCheck(page, { V: 2, R: 5, C: 0.5, v0: 5 }, tag + ' exp 3', false);
  ok(r.L.read[3] === 'i(0+) = −0.6 A, anticlockwise' && r.L.live[3] === 'vC(t)=[2+3e−0.4t]u(t) V', 'experiment 3: −0.6 A, 2 + 3e^(−0.4t) ' + r.L.read[3]);
  r = await labCheck(page, { v0: 1.8, R: 10 }, tag + ' exp 4', false);
  ok(r.L.read[0] === 'τ = RC = 5 s' && f3(stepRC(2, 5, 0.5, 1.8, 2.5)) === '1.93', 'experiment 4: v_C(τ) = 1.93 V (stepped), τ = 5 s at 10 Ω ' + r.L.read[0]);
  await labSet(page, { R: 5 });
  /* Random sweep. */
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const o = { el: rnd() < 0.5 ? 'C' : 'L', md: rnd() < 0.5 ? 's' : 'p', k: (1 + Math.floor(rnd() * 50)) / 10, x0: (Math.floor(rnd() * 101) - 50) / 10,
      V: Math.floor(rnd() * 21) / 2, R: (2 + Math.floor(rnd() * 39)) / 2, C: (1 + Math.floor(rnd() * 20)) / 10, v0: (Math.floor(rnd() * 151) - 50) / 10 };
    await labSweep(page, o, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, { el: 'C', md: 's', k: 0.5, x0: 1.8, V: 2, R: 5, C: 0.5, v0: 1.8 });
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['1', '8', '6', '4.53']), set(['1.01', '−8', '6.2', '4.6']), set(['abc', '', 'x', '1e']), set(['5', '2', '4', '6'])];
  });
  ok(near(0.2 * 5, 1) && near(4 * 2, 8) && near(1e-9 * (4e-9 + 18) / (1e-9 * (1e-9 + 3)), 6) && f3(stepRC(6, 2, 1, 2, 2)) === '4.53', 'exit answers by hand: 1, 8, 6, 4.53 (stepped)');
  ok(ex[0][2].join(',') === '1,8,6,4.53' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1].join('|') === ' ✓| ✗ try again (slide 3)| ✗ try again (slide 5)| ✓', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slide 3)| ✗ try again (slide 5)| ✗ try again (slide 6)', 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-26');
  await page.fill('[data-k="e1"]', 'series 1.8/s, Z = 2/s, parallel 0.9');
  const stored = await page.evaluate(function (k) { return localStorage.getItem(k); }, WS_KEY);
  ok(/"name":"Test Student"/.test(stored) && /"e1":"series 1.8\/s, Z = 2\/s, parallel 0.9"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === WS_KEY + ',ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === WS_FILE, 'export file name ' + dl.suggestedFilename());
  const ws = fs.readFileSync(await dl.path(), 'utf8');
  ok(ws.indexOf('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments\n') === 0 && /Name: Test Student/.test(ws) && /Experiment 1: One model, two drawings\nseries 1\.8\/s, Z = 2\/s, parallel 0\.9/.test(ws) && /Experiment 4: Read τ off the plot\n/.test(ws), 'export contents ' + JSON.stringify(ws.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to ' + WS_FILE + '.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [WS_KEY, stored]);
  const tab = await rc.newPage();
  await tab.goto('file://' + FILE); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|series 1.8/s, Z = 2/s, parallel 0.9|2026-12-26|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [WS_KEY, bad]);
    const p2 = await c2.newPage();
    await p2.goto('file://' + FILE); await p2.waitForTimeout(400);
    const rr = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(rr[0]) && rr[1] === '', 'bad store refused ' + bad + ': ' + rr[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function () { return ['op', 's1', 's2', 's3', 's4', 's5', 's6'].map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent.replace(/\u200b/g, ''); }).join('/'); }); });
  ok(cn.join(' ; ') === CHIP_NAMES, 'chip names ' + cn.join(' ; '));
}

(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(html.indexOf('\n  Version: ' + VERSION + '\n') > 0 && /Owner Claude: Claude Code \(author\)/.test(html) && html.indexOf(ID + ' · ' + TITLE) > 0 && /first release/.test(html), 'header comment version, owner line and first release');
  ok(FILE.endsWith('/' + WEEK + '/' + STEM + '_' + VERSION + '.html'), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, N_CLIPS + ' embedded clips');
  ok(html.indexOf(VOICE) > 0, 'header names the voice ' + VOICE);
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop or question mark, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const rawNotes = SAID.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/[ᵢₗₘ₀-₉⁻⁺]|_\{?|\^/.test(rawNotes) && !/textbook|Alexander|Sadiku/i.test(rawNotes), 'the notes write symbols out, never as symbols, and name no book');
  /* The spoken text of every clip (render_clips.py's rules). */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("' + LEC + '")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && /\btimes\b/.test(sv) && !/[×∠℧Ωω−²³∥→⁻⁺]/.test(sv), 'narration says "times" and the units and symbols in words');
  ok(SPOKEN.every(function (re) { return re.test(sv); }) && UNSPOKEN.every(function (re) { return !re.test(sv); }), 'spoken respellings ' + SPOKEN.concat(UNSPOKEN).filter(function (re, i) { return i < SPOKEN.length ? !re.test(sv) : re.test(sv); }).join(' '));
  const lineTable = {};
  for (const theme of ['light', 'dark']) {
    for (const vw of VIEWS) {
      const tag = theme + ' ' + vw.z;
      const ctx = await browser.newContext({ viewport: { width: vw.w, height: vw.h }, acceptDownloads: true });
      await ctx.addInitScript(function (t) { try { localStorage.setItem('ece2003-theme', t); } catch (e) { /* none */ } }, theme);
      const page = await ctx.newPage();
      const errs = [], net = [];
      page.on('console', function (m) { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', function (e) { errs.push(String(e)); });
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) net.push(r.url()); });
      await page.goto('file://' + FILE);
      await page.waitForTimeout(300);
      ok(await page.evaluate(function () { return document.documentElement.dataset.theme; }) === theme, tag + ': theme');
      ok(await page.evaluate(function (v) { return document.getElementById('badge').textContent === v && document.getElementById('ver').textContent.indexOf(v) === 0; }, VERSION), tag + ': badge/footer version');
      if (SHOTS) await page.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: Math.min(420, vw.h) } });
      for (let pi = 0; pi < PLAYERS.length; pi++) {
        const pl = PLAYERS[pi];
        (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme, pi)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      ok(!a.sideways, tag + ': sideways scroll');
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      for (const c of LAB_ENDS) await labCheck(page, c, tag + ' ends', true);
      for (const sl of SLIDERS) for (let r = sl[1]; r <= sl[2] + 1e-9; r += sl[3]) { const o = {}; o[sl[0]] = +r.toFixed(2); await labCheck(page, o, tag + ' slider ' + sl[0] + ' sweep', vw.w === 1366 && Math.round(r / sl[3]) % 8 === 0); }
      await labSet(page, LAB_DEF);
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      if (theme === 'dark' && vw.w === 1366) await colourChecks(page, tag, theme);
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      await ctx.close();
    }
  }
  await narrationFake(browser);
  const real = process.env.NO_REAL_CLIPS ? ['skipped (NO_REAL_CLIPS)'] : await narrationReal(browser);
  await browser.close();
  console.log('Figure lines (kind, class, computed stroke, width) per section, 1366 view:');
  Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  console.log('Real clips played (s): ' + real.join(' | '));
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures, ' + warns.length + ' warnings');
  process.exit(fails.length ? 1 : 0);
})();
