/* Developer test of C32 Node-Voltage Analysis in the s-Domain v1.0.2 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c32_page_test.js <absolute path to the built C32 html> [screenshot folder]
   Modelled on the C22 and C30 tests. At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console
   errors, no network requests, no sideways scroll; every player stepped through every stage (staged parts shown from
   their stage on and gone again after their data-to stage, the current row ringed, its chip pressed, the caption the
   stage's note word for word, no charge dots) with no clipped box, no SVG text outside its figure, no overlapping SVG
   labels, text contrast ≥ 4.5:1, no label on an arrow (shaft or head), a curve or a dashed line (a graze of under
   0.5 px of a label's em box is a warning), and every figure line in the colour and width it should have. Then: the
   version in four places, the model text and button, the predict button, no Freeze dots button, the summary (seven
   points, key equations one per row, the Previous link to C31 v1.0.2 in this folder and "Next: end of the series"),
   the schematic topology of every circuit drawing (the mockup checker's section 2), every current label drawn with an
   arrow, the numbers the slides show against hand solutions written for this test (the circuit as a state-space
   system: v_C and i_L and their rates at 0⁺; the impulse as a narrow pulse stepped through time; the op-amp with a
   finite gain of 10⁹), the lab (defaults, slider ends with their warning, every slider swept over its range, and a
   random sweep of 200 settings against the hand solution: readouts, spoken slider values, figure labels, the poles line
   and kind, the three time functions, the checks at 0⁺, the warning, both plotted curves against the circuit stepped
   through time here, and the axis ticks), the experiments' numbers in the lab, the exit ticket (7, 3, 1, −8), the
   worksheet (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: every note ends on a full stop or question mark; the spoken text has "ess", "tee", "jay", "ee to the",
   "mohs" and "voltidge"; every player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more
   with the real clips in real time: each stage changes only after its own clip's ended event and its 7.5 s stage time,
   and every real clip plays to its end. With a screenshot folder, saves the header and every section at its last stage
   in both themes at 1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the
   real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const ID = 'C32', LEC = 'C32_SNode', WEEK = 'Week_15';
const VERSION = 'v1.1.0';
const TITLE = 'Node-Voltage Analysis in the s-Domain';
const STEM = 'C32_Node_Voltage_Analysis_in_the_s_Domain';
const VOICE = 'en-GB-RyanNeural';
const PREV_HREF = 'C31_Mesh_Analysis_in_the_s_Domain_v1.0.3.html';
const WS_KEY = 'ece2003-C32-worksheet', WS_FILE = 'C32_worksheet.txt';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, LEC, 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const GRAZE_PX = 0.5;                        /* px: a label meeting a line only this far past the inset is a graze (warning) */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const REAL_STAGE_TIMEOUT = 70000;            /* ms per stage allowed for the real-clip play-through (longest clip 56.6 s) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'ics', 4], ['s2', 'transform', 4], ['s3', 'node-eqs', 5], ['s4', 'solve', 5], ['s5', 'check', 5], ['s6', 'opamp', 5], ['s7', 'wrap', 5]];
const N_CLIPS = 37;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Lab plot (the page's frame, written again for this test): SVG units, s, samples. */
const TPX0 = 384, TPY0 = 210, TPW = 266, TPH = 180, T_MIN = 2, T_MAX = 60, N_SLOW = 5, N_PTS = 300, N_TSTEP = 4, PRE = 0.15;
const STEP_N = 24000;                        /* midpoint steps over the plot window for the hand time solution */
const PX_TOL = 0.2;                          /* SVG units: a plotted point against the hand time solution */
const C_LIST = [0.1, 0.2, 0.25, 0.5, 1, 2];
/* Figure colours as the page sets them (rgb): blue, red, green, orange, one shade for lines and text. */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: BRIGHT.light[0], dark: BRIGHT.dark[0] }, RED = { light: BRIGHT.light[1], dark: BRIGHT.dark[1] };
const DRED = { light: 'rgb(138, 0, 16)', dark: 'rgb(255, 179, 179)' };   /* the page's dark red */
const ORANGE = { light: BRIGHT.light[3], dark: BRIGHT.dark[3] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const GRAY = { light: 'rgb(93, 104, 115)', dark: 'rgb(165, 175, 185)' };
const CHIP_NAMES = '1 The question/2 The tools/3 The recipe/4 The plan ; 1 The source/2 DC models/3 The split/4 Values at 0⁻ ; 1 The source/2 Capacitor/3 Inductor/4 Admittances ; 1 The rule/2 Node VC/3 Collect/4 Node VL/5 Collect ; 1 Y V = J/2 Δ/3 ΔC/4 VC(s)/5 vC(t) ; 1 Theorem at 0⁺/2 The jump/3 No jump in iL/4 vL at 0⁺/5 As t → ∞ ; 1 The circuit/2 Virtual ground/3 KCL/4 Solve/5 Check ; 1 One equation/2 DC/3 AC/4 Transients/5 Mesh or node?';
const EXIT_SLIDES = ' ✗ try again (slide 5)| ✗ try again (slide 5)| ✗ try again (slide 7)| ✗ try again (slide 6)';
/* What the clips must say, and must not (render_clips.py's spoken text). */
const SPOKEN = [/\bess\b/, /\btee\b/, /\bjay\b/, /\bee to the\b/, /\bmohs\b/, /\bvoltidge\b/];
const UNSPOKEN = [/(^|[^'’\w])s($|[^\w'’-])/, /(^|[^'’\w])t($|[^\w'’-])/, /\bj\b/, /\bmhos?\b/, /\bvoltages?\b/i, /\be to the\b/];
/* The lab's sliders as it opens, its edges, and the slider ranges [id, min, max, step]. */
const LAB_DEF = { R1: 1, Ci: 4, R2: 1, L: 1, I0: 2, Q: 1 };
const LAB_ENDS = [{}, { I0: 0 }, { Q: 0 }, { I0: 0, Q: 0 }, { Ci: 5 }, { R2: 3 }, { R2: 0 }, { R2: 5 }, { R1: 0.5, Ci: 0, R2: 0, L: 0.25, I0: -4, Q: -2 }, { R1: 5, Ci: 5, R2: 5, L: 4, I0: 4, Q: 2 },
  { R1: 5, Ci: 5, R2: 0, L: 4, I0: -4, Q: 2 }, { R1: 0.5, Ci: 0, R2: 5, L: 0.25, I0: 4, Q: -2 }, LAB_DEF];
const SLIDERS = [['R1', 0.5, 5, 0.5], ['Ci', 0, 5, 1], ['R2', 0, 5, 0.5], ['L', 0.25, 4, 0.25], ['I0', -4, 4, 0.5], ['Q', -2, 2, 0.5]];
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
/** 1, 2, 2.5, 5 or 10 times a power of ten at or above y (1 if y is not positive). */
function niceUp(y) { if (!(y > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(y))); return [1, 2, 2.5, 5, 10].map(function (k) { return k * e; }).find(function (k) { return k >= y - 1e-12; }); }
/** Text pieces as the page writes them (written again for this test): a following term, an exponent, cos ωt, a coefficient, a pole. */
function term(x) { return x < 0 ? ' − ' + f3(-x) : ' + ' + f3(x); }
function ex(a) { return (Math.abs(Math.abs(a) - 1) < 1e-12 ? (a < 0 ? '−' : '') : f3(a)) + 't'; }
function wt(w) { return (Math.abs(w - 1) < 1e-12 ? '' : f3(w)) + 't'; }
function cf(x, first) { return Math.abs(Math.abs(x) - 1) < 1e-12 ? (x < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ')) : (first ? f3(x) : term(x)) + ' '; }
function ptxt(z) { return z[1] === 0 ? f3(z[0]) : f3(z[0]) + ' ± j' + f3(Math.abs(z[1])); }
/** The circuit as a state-space system (written for this test): states v_C (V) and i_L (A) after t = 0, nothing driving.
    dv_C/dt = (−v_C/R₁ − i_L)/C, di_L/dt = (v_C − R₂i_L)/L. The values before t = 0 by a DC node solve (C open, L a short),
    and the state just after the impulse by charge: all of Q lands on C (i_L cannot jump; the resistors carry finite
    current). Returns the DC values, the state at 0⁺, its rates, the characteristic polynomial and its poles. */
function sysHand(p) {
  const v0 = p.R2 > 0 ? p.I0 / (1 / p.R1 + 1 / p.R2) : 0, i0 = p.R2 > 0 ? v0 / p.R2 : p.I0;
  const x1 = v0 + p.Q / p.C, x2 = i0;
  const rate = function (v, i) { return [(-v / p.R1 - i) / p.C, (v - p.R2 * i) / p.L]; };
  const d = rate(x1, x2), dd = rate(d[0], d[1]);
  const b = 1 / (p.R1 * p.C) + p.R2 / p.L, c = (p.R2 / p.R1 + 1) / (p.L * p.C), disc = b * b - 4 * c;   /* det(sI − A) = s² + bs + c */
  let kind, poles;
  if (Math.abs(disc) <= 1e-9 * b * b) { kind = 'repeated'; poles = [[-b / 2, 0], [-b / 2, 0]]; }
  else if (disc > 0) { kind = 'real'; poles = [[(-b + Math.sqrt(disc)) / 2, 0], [(-b - Math.sqrt(disc)) / 2, 0]]; }
  else { kind = 'complex'; poles = [[-b / 2, Math.sqrt(-disc) / 2], [-b / 2, -Math.sqrt(-disc) / 2]]; }
  /* v_L = L di_L/dt = v_C − R₂i_L: its value and rate at 0⁺ */
  return { v0: v0, i0: i0, x1: x1, x2: x2, d: d, vl: [x1 - p.R2 * x2, d[0] - p.R2 * d[1]], b: b, c: c, kind: kind, poles: poles };
}
/** The terms of x(t), t > 0, from x(0⁺) and x′(0⁺) for the poles of h (complex A, B; real K₁, K₂; repeated A, B). */
function terms(h, x, dx) {
  if (h.kind === 'complex') { const a = -h.poles[0][0], w = h.poles[0][1]; return { kind: 'complex', a: a, w: w, A: x, B: (dx + a * x) / w }; }
  if (h.kind === 'real') { const p1 = h.poles[0][0], p2 = h.poles[1][0], K1 = (dx - p2 * x) / (p1 - p2); return { kind: 'real', p1: p1, p2: p2, K1: K1, K2: x - K1 }; }
  const pr = h.poles[0][0]; return { kind: 'repeated', pr: pr, A: x, B: dx - pr * x };
}
/** A time function as text from its terms (the page's way of writing it, written again for this test). */
function fText(z) {
  const nz = function (x) { return Math.abs(x) > 1e-9; };
  if (z.kind === 'complex') {
    if (!nz(z.A) && !nz(z.B)) return '0';
    let s = 'e' + ex(-z.a) + '(';
    if (nz(z.A)) s += cf(z.A, true) + 'cos ' + wt(z.w);
    if (nz(z.B)) s += cf(z.B, !nz(z.A)) + 'sin ' + wt(z.w);
    return s + ')';
  }
  if (z.kind === 'real') { let s = ''; [[z.K1, z.p1], [z.K2, z.p2]].forEach(function (q) { if (nz(q[0])) s += (s ? term(q[0]) : f3(q[0])) + 'e' + ex(q[1]); }); return s || '0'; }
  let s = '';
  if (nz(z.A)) s += f3(z.A);
  if (nz(z.B)) s += (s ? term(z.B) : f3(z.B)) + 't';
  const both = nz(z.A) && nz(z.B);
  return s ? (both ? '(' : '') + s + (both ? ')' : '') + 'e' + ex(z.pr) : '0';
}
/** The circuit stepped through time (midpoint rule, STEP_N steps over T) from the state at 0⁺: [t, v_C, i_L] at N_PTS + 1 samples. */
function stepHand(p, h, T) {
  const per = Math.ceil(STEP_N / N_PTS), dt = T / (N_PTS * per), out = [[0, h.x1, h.x2]];
  const f = function (v, i) { return [(-v / p.R1 - i) / p.C, (v - p.R2 * i) / p.L]; };
  let v = h.x1, i = h.x2, t = 0;
  for (let k = 0; k < N_PTS; k++) {
    for (let j = 0; j < per; j++) { const a = f(v, i), m = f(v + dt / 2 * a[0], i + dt / 2 * a[1]); v += dt * m[0]; i += dt * m[1]; t += dt; }
    out.push([t, v, i]);
  }
  return out;
}
/** The impulse as a pulse of charge Q over w seconds from the DC state, stepped finely: the state at its end. */
function pulseHand(p, w) {
  const h = sysHand(p), n = 4000, dt = w / n;
  let v = h.v0, i = h.i0;
  const f = function (v, i) { return [(p.Q / w - v / p.R1 - i) / p.C, (v - p.R2 * i) / p.L]; };
  for (let k = 0; k < n; k++) { const a = f(v, i), m = f(v + dt / 2 * a[0], i + dt / 2 * a[1]); v += dt * m[0]; i += dt * m[1]; }
  return [v, i];
}
/** The lab by hand: DC values, state at 0⁺, poles, the three time functions, checks, warning, window, curves and axis. */
function labHand(p) {
  const h = sysHand(p);
  const slow = Math.min.apply(null, h.poles.map(function (z) { return -z[0]; }));
  const Tw = Math.min(T_MAX, Math.max(T_MIN, N_SLOW / slow)), e = Math.pow(10, Math.floor(Math.log10(Tw)));
  const T = [1, 2, 5, 10].map(function (k) { return k * e; }).find(function (x) { return x >= Tw - 1e-9; });
  const smp = stepHand(p, h, T);
  let m = Math.max(Math.abs(h.v0), Math.abs(h.i0)); smp.forEach(function (r) { m = Math.max(m, Math.abs(r[1]), Math.abs(r[2])); });
  const zv = terms(h, h.x1, h.d[0]), zi = terms(h, h.x2, h.d[1]), zl = terms(h, h.vl[0], h.vl[1]);
  const warn = p.I0 === 0 && p.Q === 0 ? ['Nothing stored and no impulse: every voltage and current stays 0.'] : [];
  return { h: h, T: T, smp: smp, top: niceUp(m || 1), warn: warn,
    polesLine: 'poles: ' + ptxt(h.poles[0]) + (h.kind === 'complex' ? '' : ', ' + ptxt(h.poles[1])) + ' s⁻¹, the roots of s2 + ' + (Math.abs(h.b - 1) < 1e-12 ? '' : f3(h.b)) + 's + ' + f3(h.c) + ' (' + (h.kind === 'complex' ? 'complex: it rings' : h.kind === 'real' ? 'real: no ringing' : 'repeated: critically damped') + ')',
    vc: 'vC(t) = ' + fText(zv) + ' V, t > 0', il: 'iL(t) = ' + fText(zi) + ' A, t > 0', vl: 'vL(t) = ' + fText(zl) + ' V, t > 0' };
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
      if (kind === 'v') { nsrc++; if (txt.indexOf('+') < 0 || (txt.indexOf('−') < 0 && !e.querySelector('line.mneg'))) bad.push('voltage source at ' + bd[1] + ',' + bd[2] + ' without + and − inside'); }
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
    ok(v.txt === NOTES[pi][k], tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
    ok(v.dots === 0, tag + ' ' + p + ': no charge dots (none on the page)');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
    (await page.evaluate(svgBounds, '#' + sec)).forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' ' + c); });
    const f = await labelAudit(page, '#' + sec, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line');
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
  await page.goto(await pageUrl(FILE));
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
    await page.goto(await pageUrl(FILE));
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

/** Labels on lines in section sel: a label box that meets a line only within GRAZE_PX beyond the LABEL_INSET (the
    font's em box, not its ink) is a warning; one that still meets it with the larger inset is a failure. A lab legend
    that a curve runs through at an extreme setting is a warning (the page's legend sits inside the plot). */
async function labelAudit(page, sel, where) {
  const f = await page.evaluate(figAudit, [sel, LABEL_INSET]), g = await page.evaluate(figAudit, [sel, LABEL_INSET + GRAZE_PX]);
  f.onLine.forEach(function (c) {
    if (/solid" on line lc[12]|dashed" on line lc[12]/.test(c)) warns.push(where + ': legend crossed by a curve: ' + c);
    else if (g.onLine.indexOf(c) < 0) warns.push(where + ': grazes by under ' + GRAZE_PX + ' px (em box, no ink contact): ' + c);
    else ok(false, where + ': ' + c);
  });
  return f;
}
/** Whether texts a and b agree: the same words, and each number the same to within one unit of its third significant
    figure (a value exactly halfway rounds either way in floating point) or both zero whatever their signs. */
function sameText(a, b) {
  const NUM = /(?:[−+] ?)?\d+(?:\.\d+)?/g;
  if (a.replace(NUM, '#') !== b.replace(NUM, '#')) return false;
  const na = (a.match(NUM) || []).map(function (x) { return +x.replace(/− ?/, '-').replace(/\+ ?/, ''); }), nb = (b.match(NUM) || []).map(function (x) { return +x.replace(/− ?/, '-').replace(/\+ ?/, ''); });
  return na.length === nb.length && na.every(function (x, k) { const y = nb[k], u = Math.pow(10, Math.floor(Math.log10(Math.max(Math.abs(x), Math.abs(y), 1e-300))) - 2); return (x === 0 && y === 0) || Math.abs(x - y) <= 1.01 * u; });
}

/* ── the lab ── */
/** Set the lab's sliders (only those given). */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    Object.keys(o).forEach(function (id) { const s = document.getElementById(id); s.value = o[id]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, o);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const L = g('liveeq'), kids = Array.prototype.slice.call(L.children);
    const ids = ['R1', 'Ci', 'R2', 'L', 'I0', 'Q'];
    return { lines: kids.filter(function (e) { return !e.classList.contains('warn'); }).map(function (e) { return { cls: e.className, t: e.textContent.replace(/\u200b/g, '').replace(/\u00a0/g, ' ') }; }),
      warn: kids.filter(function (e) { return e.classList.contains('warn'); }).map(function (e) { return e.textContent.replace(/\u200b/g, ''); }), clip: L.classList.contains('clip'),
      out: ids.map(function (id) { return t('v' + id); }), vt: ids.map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      fig: ['lR1', 'lC', 'lR2', 'lL', 'lis', 'lic1', 'lic2'].map(t), c1: g('lc1').getAttribute('points'), c2: g('lc2').getAttribute('points'),
      ticks: Array.prototype.map.call(g('ltk').querySelectorAll('text'), function (e) { return e.textContent; }), zero: +g('ltz').getAttribute('y1'), t0: +g('lt0').getAttribute('x1'), pz: g('lpz').querySelectorAll('path').length };
  });
}
/** Check one lab setting against the hand solution: readouts, labels, poles, time functions, checks, warning and plot. */
async function labCheck(page, o, tag, audits) {
  const s = Object.assign({}, LAB_DEF, o), p = Object.assign({}, s, { C: C_LIST[s.Ci] });
  await labSet(page, s);
  const L = await labRead(page), H = labHand(p), h = H.h, where = tag + ' lab ' + JSON.stringify(o);
  const units = [[p.R1, ' Ω', ' ohms'], [p.C, ' F', ' farads'], [p.R2, ' Ω', ' ohms'], [p.L, ' H', ' henries'], [p.I0, ' A', ' amperes'], [p.Q, ' C', ' coulombs']];
  ok(L.out.join('|') === units.map(function (u) { return f3(u[0]) + u[1]; }).join('|'), where + ': slider readouts ' + L.out);
  ok(L.vt.join('|') === units.map(function (u) { return (f3(u[0]) + u[2]).replace('−', 'minus '); }).join('|'), where + ': slider value texts ' + L.vt);
  ok(L.fig.slice(0, 5).join('|') === [f3(p.R1) + ' Ω', f3(p.C) + ' F', f3(p.R2) + ' Ω', f3(p.L) + ' H', f3(p.I0) + 'u(−t) + ' + f3(p.Q) + 'δ(t) A'].join('|')
    && sameText(L.fig[5], 'vC(0⁻) = ' + f3(h.v0) + ' V') && sameText(L.fig[6], 'iL(0⁻) = ' + f3(h.i0) + ' A'), where + ': figure labels ' + L.fig + ' (hand v0 ' + f3(h.v0) + ', i0 ' + f3(h.i0) + ')');
  const lt = L.lines.map(function (x) { return x.t; }), has = function (want) { return lt.some(function (x) { return sameText(x, want); }); };
  ok(has(H.polesLine), where + ': poles line ' + JSON.stringify(lt.find(function (x) { return /^poles/.test(x); })) + ' vs ' + JSON.stringify(H.polesLine));
  ok(L.pz === 2, where + ': two × marks ' + L.pz);
  ok(has(H.vc) && has(H.il) && has(H.vl), where + ': time functions ' + JSON.stringify(lt.filter(function (x) { return /^[vi][CL]\(t\)/.test(x); })) + ' vs ' + JSON.stringify([H.vc, H.il, H.vl]));
  ok(p.R2 > 0 ? lt.some(function (x) { return /^Y V = J: admittances in ℧\./.test(x); }) : has('R2 = 0 joins VL to VC: one node, with R1, C and L in parallel. The curves and formulas below still hold.'), where + ': the node-equation note');
  ok(has('t = 0⁺: vC = ' + f3(h.x1) + ' V by the initial value theorem, ' + f3(h.x1) + ' V from the formula; before the impulse vC(0⁻) = ' + f3(h.v0) + ' V, so it jumps by'), where + ': vC(0⁺) line (hand ' + f3(h.x1) + ')');
  const ck = L.lines.filter(function (x) { return /lm lo/.test(x.cls); }).map(function (x) { return x.t; }).join('');
  ok(sameText(ck.replace(/^.*=/, '').replace(/\s*V.*$/, ''), f3(p.Q / p.C)) && /✓/.test(ck) && !/✗/.test(ck), where + ': the jump Q/C ✓ ' + ck);
  ok(has('t = 0⁺: iL = ' + f3(h.x2) + ' A by the theorem, ' + f3(h.x2) + ' A from the formula; it must equal iL(0⁻) = ' + f3(h.i0) + ' A ✓'), where + ': iL(0⁺) line');
  ok(lt.indexOf('t → ∞: vC → 0 and iL → 0 (final value theorem: both poles have a negative real part; nothing drives the circuit after t = 0)') >= 0 && H.h.poles.every(function (z) { return z[0] < 0; }), where + ': final values');
  const df = lt.find(function (x) { return /^partial fractions against/.test(x); });
  ok(!!df && (/below 10−9$/.test(df) || +df.replace(/^.*difference /, '').replace('−', '-') < 1e-6), where + ': partial fractions agree with the direct solution ' + df);
  ok(L.warn.join('|') === H.warn.join('|') && L.clip === H.warn.length > 0, where + ': warning ' + JSON.stringify(L.warn) + ' vs ' + JSON.stringify(H.warn));
  /* the two curves (from a little before t = 0) against the circuit stepped here */
  const t0 = -PRE / (1 - PRE) * H.T, X = function (t) { return TPX0 + (t - t0) / (H.T - t0) * TPW; }, Y = function (y) { return TPY0 - TPH / 2 - y / H.top * TPH / 2; };
  const P1 = L.c1.split(' ').map(function (q) { return q.split(',').map(Number); }), P2 = L.c2.split(' ').map(function (q) { return q.split(',').map(Number); });
  let worst = 0;
  if (P1.length === N_PTS + 3 && P2.length === N_PTS + 3) {
    [[t0, 0], [0, 1]].forEach(function (q) { worst = Math.max(worst, Math.abs(P1[q[1]][0] - X(q[0])), Math.abs(P1[q[1]][1] - Y(h.v0)), Math.abs(P2[q[1]][1] - Y(h.i0))); });
    H.smp.forEach(function (r, k) { worst = Math.max(worst, Math.abs(P1[k + 2][0] - X(r[0])), Math.abs(P1[k + 2][1] - Y(r[1])), Math.abs(P2[k + 2][1] - Y(r[2]))); });
  } else worst = Infinity;
  ok(worst <= PX_TOL, where + ': both curves (DC before t = 0, then from the state after the impulse) against the circuit stepped by hand, worst ' + worst.toFixed(3) + ' SVG units (window ' + H.T + ' s, axis ±' + H.top + ')');
  const dt = niceUp(H.T / N_TSTEP), xt = [];
  for (let k = 0; k * dt <= H.T + 1e-9; k++) xt.push(f3(k * dt));
  ok(L.ticks.join('|') === [-1, -0.5, 0, 0.5, 1].map(function (k) { return f3(k * H.top); }).concat(xt).join('|'), where + ': axis ticks ' + L.ticks);
  ok(Math.abs(L.zero - Y(0)) < 1e-6 && Math.abs(L.t0 - X(0)) < 1e-6, where + ': zero line and t = 0 line');
  if (audits) {
    await labelAudit(page, '#lab', where);
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return { L: L, H: H, h: h, s: s, lt: lt };
}

/** Every visible current label in a circuit drawing (is, iL, IL as a bare symbol inside a g.ckt's box) has a
    current arrow (a line or arc with the red arrowhead) within NEAR px of its box: each current is drawn with its direction. */
function currentArrows(sel) {
  const NEAR = 45, out = { n: 0, bad: [] };
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || e.classList.contains('off')) return false; } return true; };
  document.querySelectorAll(sel + ' svg').forEach(function (svg) {
    const boxes = Array.prototype.filter.call(svg.querySelectorAll('g.ckt'), shown).map(function (g) { return g.getBoundingClientRect(); });
    const arr = Array.prototype.filter.call(svg.querySelectorAll('[marker-end="url(#mk-pur)"]'), shown).map(function (l) { return l.getBoundingClientRect(); });
    svg.querySelectorAll('text').forEach(function (t) {
      const s = t.textContent.replace(/\u200b/g, '').trim();
      if (!/^(iL|IL|is|i1|i2|i\(t\))$/.test(s) || !shown(t)) return;
      const r = t.getBoundingClientRect();
      if (!boxes.some(function (b) { return r.left >= b.left - 30 && r.right <= b.right + 30 && r.top >= b.top - 30 && r.bottom <= b.bottom + 30; })) return;
      out.n++;
      const d = Math.min.apply(null, arr.map(function (a) { return Math.hypot(Math.max(a.left - r.right, 0, r.left - a.right), Math.max(a.top - r.bottom, 0, r.top - a.bottom)); }).concat([1e9]));
      if (d > NEAR) out.bad.push((svg.closest('section') || {}).id + ': "' + s + '" ' + d.toFixed(0) + ' px from the nearest current arrow');
    });
  });
  return out;
}

/** Judge the figure lines of one audit: arrows (straight, or a mesh arc with an arrowhead) in a bright primary or the
    ink; axes in the ink at 3 px (5 px with an arrowhead); grid lines in the secondary ink at 1.2 px, opacity .55 (dashed
    guides .8); wires in the wire ink at 2.4 px; v_C curves blue and i_L curves red (dashed in the lab) at 3.5 px; the dashed
    separators in the ink at 1.6 px; every other figure line (a lead, a plate, a bracket, a pole mark, a minus bar) in a
    bright primary, the dark red, the ink or the wire ink at 1.6 px or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + name.replace(/^l[a-z0-9]+ /, '') + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && /\bmarc\b/.test(name)) ok(col === RED[theme] && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || w === 2 || (w === 5 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - (/\bgd\b/.test(name) ? 0.8 : 0.55)) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (/\bci2\b/.test(name)) ok(col === DRED[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (/\bci\b/.test(name)) ok(col === RED[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (/\bcv\b/.test(name)) ok(col === BLUE[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'curve') ok(col === GRAY[theme] && w === 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === DRED[theme] || col === INK[theme] || col === WIRE[theme] || col === INK2[theme]) && w >= 1.2 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}

/** The colours in the dark theme: the lab's curves (v_C blue solid, i_L red dashed), poles orange and the warning orange. */
async function colourChecks(page, tag, theme) {
  await labSet(page, LAB_DEF);
  const c = await page.evaluate(function () { const g = function (id) { return getComputedStyle(document.getElementById(id)); }; return [g('lc1').stroke, g('lc1').strokeDasharray, g('lc2').stroke, g('lc2').strokeDasharray, getComputedStyle(document.querySelector('#lpz path')).stroke]; });
  ok(c[0] === BLUE[theme] && c[1] === 'none' && c[2] === RED[theme] && c[3] !== 'none' && c[4] === ORANGE[theme], tag + ' lab: vC blue solid, iL red dashed, poles orange ' + c);
  await labSet(page, { I0: 0, Q: 0 });
  const wc = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#liveeq .warn'), function (e) { return getComputedStyle(e).color; }); });
  ok(wc.length === 1 && wc.every(function (x) { return x === ORANGE[theme]; }), tag + ' lab warning orange ' + wc);
  await labSet(page, LAB_DEF);
}

/** Model and buttons, summary, numbers against hand solutions, topology, the lab's random sweep, exit ticket,
    worksheet and chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 1 && /^Linear, time-invariant circuit; ideal sources, resistors, capacitor, inductor and an ideal op-amp/.test(model[0]) && /initial conditions are the values at 0⁻ and an impulse at t = 0 is inside the transform/.test(model[0]) && /admittances are in ℧/.test(model[0]) && /Time answers hold for t > 0/.test(model[0]) && /Figures are schematic, not to scale; the time plots and the s-plane are drawn to scale/.test(model[0]) && !/textbook|\bS\b/i.test(model[0].replace(/\bs\b/g, '')), 'model text: linear, op-amp, 0⁻ and the impulse, ℧, t > 0, scale ' + model[0].slice(0, 200));
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  const pre = await page.evaluate(function () { const a = document.getElementById('preAns'), h = a.hidden; document.getElementById('preBtn').click(); return [h, a.hidden, document.getElementById('preBtn').getAttribute('aria-expanded'), a.textContent]; });
  const P0 = { R1: 1, C: 1, R2: 1, L: 1, I0: 2, Q: 1 }, pu = pulseHand(P0, 1e-5);
  ok(pre[0] && !pre[1] && pre[2] === 'true' && pre[3].indexOf(f3(pu[0]) + ' V. At the instant') === 0 && pre[3].indexOf('from 1 V to 2 V') > 0, 'predict answer (a 10 µs pulse of 1 C stepped: ' + pu[0].toFixed(4) + ' V) ' + JSON.stringify(pre));
  ok(!(await page.$('#freeze')) && !(await page.evaluate(function () { return /Freeze dots/.test(document.body.innerText); })), 'no Freeze dots button (no charge dots on the page)');
  const sum = await page.evaluate(function () {
    const s = document.getElementById('summary');
    return { pts: s.querySelectorAll('ul.sum > li').length, rows: Array.prototype.map.call(s.querySelectorAll('table tr'), function (r) { return r.cells.length; }),
      links: Array.prototype.map.call(s.querySelectorAll('a'), function (a) { return a.getAttribute('href') + ' ' + a.textContent; }), txt: s.textContent };
  });
  ok(sum.pts === 7, 'summary: seven points ' + sum.pts);
  ok(sum.rows.length === 5 && sum.rows.every(function (n) { return n === 2; }), 'summary: five key equations, one per row ' + sum.rows);
  ok(sum.links.join('|') === PREV_HREF + ' C31 Mesh Analysis in the s-Domain' && /Next: end of the series\./.test(sum.txt), 'summary links ' + sum.links.join('|'));
  const txt = (await page.evaluate(function () { return document.body.textContent; })).replace(/\u200b/g, '').replace(/\s+/g, ' ');
  ok(!/textbook|Alexander|Sadiku/i.test(await page.evaluate(function () { return document.body.innerText; })), 'no banned words on the page');
  ok(!/\d\s?(m)?S\b/.test(await page.evaluate(function () { return document.body.innerText; })), 'conductance never in S (℧ only)');
  /* Slides 1 to 5 by the state-space hand solution; the node equations at test points; the impulse as a pulse. */
  const h = sysHand(P0), zv = terms(h, h.x1, h.d[0]), zi = terms(h, h.x2, h.d[1]), zl = terms(h, h.vl[0], h.vl[1]);
  ok(near(h.v0, 1) && near(h.i0, 1) && near(h.b, 2) && near(h.c, 2), 'hand: v_C(0⁻) = 1 V, i_L(0⁻) = 1 A, s² + 2s + 2');
  ok(Math.abs(pu[0] - h.x1) < 1e-3 && Math.abs(pu[1] - h.x2) < 1e-3, 'hand: a 10 µs pulse of 1 C gives v_C = 2 V, i_L = 1 A (' + pu.map(function (x) { return x.toFixed(5); }) + ')');
  const VC = function (s) { return (2 * s + 1) / (s * s + 2 * s + 2); }, VL = function (s) { return (s - 2) / (s * s + 2 * s + 2); };
  ok([0.3, 1, 2.7].every(function (s) { return near((s + 2) * VC(s) - VL(s), 2) && near(-VC(s) + (s + 1) * VL(s) / s, -1 / s); }), 'hand: slide 3 node equations hold for V_C = (2s + 1)/(s² + 2s + 2), V_L = (s − 2)/(s² + 2s + 2)');
  const shown = ['(' + fText(zv).replace(/^e−t\(/, '').replace(/\)$/, '') + ') V', '(' + fText(zi).replace(/^e−t\(/, '').replace(/\)$/, '') + ') A', '(' + fText(zl).replace(/^e−t\(/, '').replace(/\)$/, '') + ') V',
    'formula: ' + f3(zv.A) + ' cos 0 − sin 0 = ' + f3(zv.A) + ' ✓', '= ' + f3(pu[0] - h.v0) + ' V ✓', f3(h.x1) + ' V − (1 Ω)(' + f3(h.x2) + ' A) = ' + f3(h.vl[0]) + ' V', 'the formula: cos 0 − 3 sin 0 = ' + f3(zl.A) + ' ✓', ptxt(h.poles[0]) + ', have negative real parts'];
  /* slide 6: the op-amp with a gain of 10⁹, KCL at the − input; v_o for a 2 V step stepped through time */
  const G = 1e9, R1 = 10e3, R2 = 20e3, Cf = 50e-6;   /* open-loop gain; Ω, Ω, F */
  const Hs = function (s) { const Yf = 1 / R2 + s * Cf; return -G * (1 / R1) / (1 / R1 + Yf * (1 + G)); };
  let vo = 0; { const n = 40000, dt = 10 / n, f = function (v) { return (-2 / R1 - v / R2) / Cf; }; for (let k = 0; k < n; k++) vo += dt * f(vo + dt / 2 * f(vo)); }
  ok(Math.abs(Hs(1e-12) + 2) < 1e-6 && Math.abs(vo + 4) < 1e-3 && Math.abs(1 / Hs(-1 + 1e-9)) < 1e-6, 'hand: slide 6 H(0) = −2, pole at −1, v_o(∞) = −4 V (stepped ' + vo.toFixed(4) + ')');
  shown.push('sC = ' + f3(1e3 * Cf) + 's (C = 50 µF)', f3(1e3 / R2) + ' + ' + f3(1e3 * Cf) + 's', f3(vo) + '(1 − e');
  shown.forEach(function (sx) { ok(txt.indexOf(sx) >= 0, 'slide shows "' + sx + '" (hand)'); });
  /* Schematic topology of every circuit drawing. */
  const topo = await page.evaluate(topology);
  topo.forEach(function (c) { c.bad.forEach(function (b) { ok(false, 'topology ' + c.name + ': ' + b); }); });
  ok(topo.length >= 5, 'circuit drawings checked ' + topo.map(function (c) { return c.name; }).join(','));
  for (const pl of PLAYERS) {
    await goStage(page, pl[0], pl[2] - 1);
    (await page.evaluate(currentArrows, '#' + pl[1])).bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  }
  (await page.evaluate(currentArrows, '#lab')).bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  /* The experiments' numbers in the lab. */
  let r = await labCheck(page, { I0: 0 }, tag + ' exp 1', false);
  ok(near(r.h.x1, 1) && near(r.h.x2, 0) && r.H.vc === 'vC(t) = e−t(cos t) V, t > 0', 'experiment 1: vC(0⁺) = 1 V, iL(0⁺) = 0, vC = e^−t cos t ' + r.H.vc);
  r = await labCheck(page, { Q: 0 }, tag + ' exp 2', false);
  ok(near(r.h.x1, r.h.v0) && near(r.h.x1, 1) && r.H.vc === 'vC(t) = e−t(cos t − sin t) V, t > 0', 'experiment 2: no jump, vC = e^−t(cos t − sin t) ' + r.H.vc);
  r = await labCheck(page, { Ci: 5 }, tag + ' exp 3', false);
  ok(near(r.h.x1, 1.5) && near(r.h.v0, 1) && f3(r.h.poles[0][0]) === '−0.75' && f3(r.h.poles[0][1]) === '0.661', 'experiment 3: jump 0.5 V to 1.5 V, poles −0.75 ± j0.661');
  r = await labCheck(page, { R2: 3 }, tag + ' exp 4', false);
  ok(r.h.kind === 'repeated' && near(r.h.poles[0][0], -2) && near(r.h.v0, 1.5) && near(r.h.i0, 0.5), 'experiment 4: repeated pole −2, vC(0⁻) = 1.5 V, iL(0⁻) = 0.5 A');
  await labSet(page, LAB_DEF);
  /* Random sweep. */
  let seed = 32;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pick = function (lo, hi, st) { return +(lo + Math.floor(rnd() * (Math.round((hi - lo) / st) + 1)) * st).toFixed(2); };
  for (let n = 0; n < SWEEP_N; n++) {
    const o = {}; SLIDERS.forEach(function (sl) { o[sl[0]] = pick(sl[1], sl[2], sl[3]); });
    await labCheck(page, o, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, LAB_DEF);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['7', '3', '1', '−8']), set(['7.1', '−3', '1', '-8.5']), set(['abc', '', 'x', '1e']), set(['9', '9', '9', '9'])];
  });
  const q1 = (function () { let v = 3; const w = 1e-6, n = 1000, dt = w / n, f = function (x) { return (2 / w - x / 1e6) / 0.5; }; for (let k = 0; k < n; k++) v += dt * f(v + dt / 2 * f(v)); return v; })();   /* 0.5 F at 3 V with 1 MΩ across it; 2 C in 1 µs */
  const q2 = (function () { const s = 1e7; return s * (3 * s + 5) / (s * s + 4 * s + 8); })();
  const q4 = (function () { const Yf = 1 / 40e3; return -G * (1 / R1) / (1 / R1 + Yf * (1 + G)) * 2; })();
  ok(Math.abs(q1 - 7) < 0.01 && f3(q2) === '3' && Math.min(2 - 1, 4 - 2 + 1) === 1 && f3(q4) === '−8', 'exit answers by hand: 7 (pulse stepped ' + q1.toFixed(4) + '), 3, 1 (min of nodes − 1 and meshes), −8 (op-amp, gain 10⁹)');
  ok(ex[0][2].join(',') === '7,3,1,-8' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1].join('|') === ' ✓| ✗ try again (slide 5)| ✓| ✗ try again (slide 6)', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === EXIT_SLIDES, 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-26');
  await page.fill('[data-k="e1"]', 'vC(0+) = 1 V, iL(0+) = 0');
  const stored = await page.evaluate(function (k) { return localStorage.getItem(k); }, WS_KEY);
  ok(/"name":"Test Student"/.test(stored) && /"e1":"vC\(0\+\) = 1 V, iL\(0\+\) = 0"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === WS_KEY + ',ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === WS_FILE, 'export file name ' + dl.suggestedFilename());
  const ws = fs.readFileSync(await dl.path(), 'utf8');
  ok(ws.indexOf('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments\n') === 0 && /Name: Test Student/.test(ws) && /Experiment 1: The impulse alone\nvC\(0\+\) = 1 V, iL\(0\+\) = 0/.test(ws) && /Experiment 4: Stop the ringing\n/.test(ws), 'export contents ' + JSON.stringify(ws.slice(0, 260)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to ' + WS_FILE + '.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [WS_KEY, stored]);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|vC(0+) = 1 V, iL(0+) = 0|2026-12-26|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [WS_KEY, bad]);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const rr = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(rr[0]) && rr[1] === '', 'bad store refused ' + bad + ': ' + rr[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 4' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function (ids) { return ids.map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent.replace(/\u200b/g, ''); }).join('/'); }); }, PLAYERS.map(function (p) { return p[0]; }));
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
  const rawNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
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
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url()) && !isPageUrl(r.url())) net.push(r.url()); });
      await page.goto(await pageUrl(FILE));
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
      const f = await labelAudit(page, '#lab', tag + ' lab');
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
