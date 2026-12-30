/* Developer test of C31 Mesh Analysis in the s-Domain v1.0.2 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c31_page_test.js <absolute path to the built C31 html> [screenshot folder]
   Modelled on the C22 and C30 tests. At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console
   errors, no network requests, no sideways scroll; every player stepped through every stage (staged parts shown from
   their stage on and gone again after their data-to stage, the current row ringed, its chip pressed, the caption the
   stage's note word for word, no charge dots) with no clipped box, no SVG text outside its figure, no overlapping SVG
   labels, text contrast ≥ 4.5:1, no label on an arrow (shaft or head), a curve or a dashed line, and every figure line
   in the colour and width it should have (getComputedStyle). Then: the version in four places, the model text and
   button, the predict button, no Freeze dots button, the summary (nine points, key equations one per row, the Previous
   link to C30 v1.0.2 in the Week 14 folder and the Next link to C32 v1.0.2 in this folder), the schematic topology of
   every circuit drawing (the mockup checker's section 2), every current label drawn with an arrow, the numbers the
   slides show against hand solutions written for this test (the 2 × 2 mesh equations solved in complex arithmetic at
   test points, residues by a small contour average, slide 6 by its DC circuit), the lab (defaults, slider ends with
   their warnings, every slider swept over its range, and a random sweep of 200 settings against the hand solution:
   readouts, spoken slider values, figure labels, the poles line, the two time functions (residues found here), the
   checks at 0⁺ and ∞, warnings, both plotted curves against the circuit stepped through time here, and the axis ticks),
   the experiments' numbers in the lab, the exit ticket (1.5, 0.223, 3, 0.8), the worksheet (stored, restored in a fresh
   context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: every note ends on a full stop or question mark; the spoken text has "ess", "tee", "jay", "ee to the",
   "ay" for the matrix entries and the decay rate, and "voltidge"; every player played through with stand-in clips of
   2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own
   clip's ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot folder, saves the
   header and every section at its last stage in both themes at 1366×768 and at 125 %. Prints one line per failure and
   a summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const ID = 'C31', LEC = 'C31_SMesh', WEEK = 'Week_15';
const VERSION = 'v1.0.3';
const TITLE = 'Mesh Analysis in the s-Domain';
const STEM = 'C31_Mesh_Analysis_in_the_s_Domain';
const VOICE = 'en-GB-LibbyNeural';
const PREV_HREF = '../Week_14/C30_s_Domain_Circuit_Analysis_v1.1.0.html';
const NEXT_HREF = 'C32_Node_Voltage_Analysis_in_the_s_Domain_v1.1.0.html';
const WS_KEY = 'ece2003-C31-worksheet', WS_FILE = 'C31_worksheet.txt';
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
const REAL_STAGE_TIMEOUT = 75000;            /* ms per stage allowed for the real-clip play-through (longest clip 61.5 s) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'transform', 5], ['s2', 'mesh-eqs', 5], ['s3', 'cramer', 6], ['s4', 'poles', 6], ['s5', 'time', 5], ['s6', 'stored', 6]];
const N_CLIPS = 37;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Lab plot (the page's frame, written again for this test): SVG units, s, samples. */
const TPX0 = 384, TPY0 = 210, TPW = 266, TPH = 180, T_MIN = 2, T_MAX = 60, N_SLOW = 5, N_PTS = 300, N_TSTEP = 5;
const STEP_N = 24000;                        /* midpoint steps over the plot window for the hand time solution */
const PX_TOL = 0.2;                          /* SVG units: a plotted point against the hand time solution */
const C_LIST = [0.05, 0.1, 0.2, 0.25, 1 / 3, 0.5, 1];
/* Figure colours as the page sets them (rgb): blue, red, green, orange, one shade for lines and text. */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: BRIGHT.light[0], dark: BRIGHT.dark[0] }, RED = { light: BRIGHT.light[1], dark: BRIGHT.dark[1] };
const DRED = { light: 'rgb(138, 0, 16)', dark: 'rgb(255, 179, 179)' };   /* i₂'s dashed dark red */
const ORANGE = { light: BRIGHT.light[3], dark: BRIGHT.dark[3] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const GRAY = { light: 'rgb(93, 104, 115)', dark: 'rgb(165, 175, 185)' };
const CHIP_NAMES = '1 The question/2 The tools/3 The recipe/4 The plan ; 1 In time/2 Initial conditions/3 Sources/4 Elements/5 In s ; 1 The rule/2 Mesh 1/3 Collect/4 Mesh 2/5 Collect ; 1 A x = b/2 Cramer’s rule/3 Δ/4 Δ1/5 I1(s)/6 I2(s) ; 1 Source poles/2 Circuit poles/3 The form/4 Cover-up/5 Complex pair/6 I2 ; 1 The table/2 i1(t)/3 i2(t)/4 Check at 0⁺/5 Check at ∞ ; 1 The circuit/2 iL(0⁻)/3 Series model/4 Mesh equations/5 Solve/6 Time, check';
const EXIT_SLIDES = ' ✗ try again (slide 4)| ✗ try again (slide 6)| ✗ try again (slide 5)| ✗ try again (slide 5)';
/* What the clips must say, and must not (render_clips.py's spoken text). */
const SPOKEN = [/\bess\b/, /\btee\b/, /\bjay\b/, /\bee to the\b/, /\bay one one\b/, /\bminus ay tee\b/, /\bvoltidge\b/];
const UNSPOKEN = [/(^|[^'’\w])s($|[^\w'’-])/, /(^|[^'’\w])t($|[^\w'’-])/, /\bj\b/, /\ba one one\b/, /\bvoltages?\b/i, /\be to the\b/];
/* The lab's sliders as it opens, its edges, and the slider ranges [id, min, max, step]. */
const LAB_DEF = { V1: 4, a1: 2, V2: 2, a2: 1, R: 10, Ci: 4, L: 4, v0: 0, i0: 0 };
const LAB_ENDS = [{}, { i0: 0.5 }, { v0: 4 }, { R: 1 }, { a2: 0 }, { V1: 0, V2: 0 }, { V1: 0, V2: 0, v0: -5, i0: 1 }, { a1: 0, a2: 0 }, { a1: 1, a2: 1 },
  { V1: 10, a1: 5, V2: 10, a2: 5, R: 20, Ci: 6, L: 8, v0: 5, i0: -1 }, { V1: 0, a1: 0, V2: 10, a2: 0, R: 1, Ci: 0, L: 0.5, v0: -5, i0: 1 }, { R: 20, Ci: 0, L: 0.5 }, LAB_DEF];
const SLIDERS = [['V1', 0, 10, 0.5], ['a1', 0, 5, 0.5], ['V2', 0, 10, 0.5], ['a2', 0, 5, 0.5], ['R', 1, 20, 1], ['Ci', 0, 6, 1], ['L', 0.5, 8, 0.5], ['v0', -5, 5, 0.5], ['i0', -1, 1, 0.1]];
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
/** Text with the page's _x, _{x} and ^{x} marks removed: what rich() text reads as. */
function plain(t) { return t.replace(/[_^{}]/g, ''); }
/* complex numbers as [re, im] */
/** a + b. */ function ca(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
/** a − b. */ function cs(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
/** a × b. */ function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
/** a ÷ b. */ function cd(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
/** The real number x as complex. */ function cr(x) { return [x, 0]; }
/** I₁ and I₂ at complex s: KVL round each mesh with the series models, the 2 × 2 system solved by elimination. */
function meshAt(p, s) {
  const z11 = ca(cd(cr(1 / p.C), s), cr(p.R)), z12 = cr(-p.R), z22 = ca(cm(cr(p.L), s), cr(p.R));
  const b1 = cs(p.V1 ? cd(cr(p.V1), ca(s, cr(p.a1))) : cr(0), cd(cr(p.v0), s)), b2 = ca(p.V2 ? cd(cr(p.V2), ca(s, cr(p.a2))) : cr(0), cr(p.L * p.i0));
  const det = cs(cm(z11, z22), cm(z12, z12));
  return [cd(cs(cm(b1, z22), cm(z12, b2)), det), cd(cs(cm(z11, b2), cm(z12, b1)), det)];
}
/** Residue of mesh current k at pole z: the average of (s − z)I_k(s) at four points round z (error ∝ the radius squared). */
function residue(p, k, z) {
  const r = 1e-5 * (1 + Math.hypot(z[0], z[1]));
  let acc = [0, 0];
  [[r, 0], [0, r], [-r, 0], [0, -r]].forEach(function (d) { acc = ca(acc, cm(d, meshAt(p, ca(z, d))[k])); });
  return [acc[0] / 4, acc[1] / 4];
}
/** The poles by hand: −a for each source that is on (each a once), then the roots of RLCs² + Ls + R (+ω first). */
function polesHand(p) {
  const out = [];
  if (p.V1 !== 0) out.push([-p.a1, 0]);
  if (p.V2 !== 0 && !(p.V1 !== 0 && p.a2 === p.a1)) out.push([-p.a2, 0]);
  const A = p.R * p.L * p.C, B = p.L, Cc = p.R, d = B * B - 4 * A * Cc;
  if (d >= 0) out.push([(-B + Math.sqrt(d)) / (2 * A), 0], [(-B - Math.sqrt(d)) / (2 * A), 0]);
  else out.push([-B / (2 * A), Math.sqrt(-d) / (2 * A)], [-B / (2 * A), -Math.sqrt(-d) / (2 * A)]);
  return out;
}
/** The circuit stepped through time (midpoint rule, STEP_N steps over T): states v_C and i_L; [t, i₁, i₂] at N_PTS + 1 samples. */
function stepHand(p, T) {
  const f = function (t, vc, il) { const vb = p.V1 * Math.exp(-p.a1 * t) - vc; return [(il + vb / p.R) / p.C, (vb + p.V2 * Math.exp(-p.a2 * t)) / p.L]; };
  const per = Math.ceil(STEP_N / N_PTS), h = T / (N_PTS * per), out = [];
  let vc = p.v0, il = p.i0, t = 0;
  out.push([0, il + (p.V1 - vc) / p.R, il]);
  for (let k = 0; k < N_PTS; k++) {
    for (let j = 0; j < per; j++) { const a = f(t, vc, il), b = f(t + h / 2, vc + h / 2 * a[0], il + h / 2 * a[1]); vc += h * b[0]; il += h * b[1]; t += h; }
    out.push([t, il + (p.V1 * Math.exp(-p.a1 * t) - vc) / p.R, il]);
  }
  return out;
}
/** 1, 2, 2.5, 5 or 10 times a power of ten at or above y (1 if y is not positive). */
function niceUp(y) { if (!(y > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(y))); return [1, 2, 2.5, 5, 10].map(function (k) { return k * e; }).find(function (k) { return k >= y - 1e-12; }); }
/** A following term " + x" or " − x"; an exponent "−2t"; a pole as text; a capacitance as text; a source as text. */
function term(x) { return x < 0 ? ' − ' + f3(-x) : ' + ' + f3(x); }
function ex(a) { return (Math.abs(Math.abs(a) - 1) < 1e-12 ? (a < 0 ? '−' : '') : f3(a)) + 't'; }
function ptxt(z) { return z[1] === 0 ? f3(z[0]) : f3(z[0]) + ' ± j' + f3(Math.abs(z[1])); }
function cText(C) { return Math.abs(C - 1 / 3) < 1e-12 ? '⅓ F' : f3(C) + ' F'; }
function srcText(V, a) { return V === 0 ? '0 V (off)' : f3(V) + (a === 0 ? 'u(t) V' : 'e' + (a === 1 ? '−' : '−' + f3(a)) + 'tu(t) V'); }
/** A time function as text from poles and residues: complex pairs, then real poles slowest first (as the page writes it). */
function fText(poles, K) {
  const pr = [], re = [];
  poles.forEach(function (z, k) { if (z[1] > 0) pr.push(k); else if (z[1] === 0) re.push(k); });
  re.sort(function (a, b) { return poles[b][0] - poles[a][0]; });
  let s = '';
  pr.forEach(function (k) { const z = poles[k], A = 2 * K[k][0], B = -2 * K[k][1]; if (Math.abs(A) < 1e-9 && Math.abs(B) < 1e-9) return; s += (s ? ' + ' : '') + 'e' + ex(z[0]) + '(' + f3(A) + ' cos ' + f3(z[1]) + 't' + term(B) + ' sin ' + f3(z[1]) + 't)'; });
  re.forEach(function (k) { const c = K[k][0], z = poles[k]; if (Math.abs(c) < 1e-9) return; s += (s ? term(c) : f3(c)) + (Math.abs(z[0]) < 1e-12 ? '' : 'e' + ex(z[0])); });
  return s || '0';
}
/** The lab by hand: poles, residues, time functions, checks, warnings, window, the stepped curves and the axis. */
function labHand(p) {
  const poles = polesHand(p);
  let repeated = false;
  for (let i = 0; i < poles.length; i++) for (let j = i + 1; j < poles.length; j++) if (Math.hypot(poles[i][0] - poles[j][0], poles[i][1] - poles[j][1]) <= 1e-6 * (1 + Math.hypot(poles[i][0], poles[i][1]))) repeated = true;
  const decay = poles.map(function (z) { return -z[0]; }).filter(function (x) { return x > 1e-9; });
  const Tw = Math.min(T_MAX, Math.max(T_MIN, N_SLOW / (decay.length ? Math.min.apply(null, decay) : 1))), e = Math.pow(10, Math.floor(Math.log10(Tw)));
  const T = [1, 2, 5, 10].map(function (k) { return k * e; }).find(function (x) { return x >= Tw - 1e-9; });
  const smp = stepHand(p, T);
  let m = 0; smp.forEach(function (r) { m = Math.max(m, Math.abs(r[1]), Math.abs(r[2])); });
  const top = niceUp(m || 1);
  const K1 = repeated ? null : poles.map(function (z) { return residue(p, 0, z); }), K2 = repeated ? null : poles.map(function (z) { return residue(p, 1, z); });
  const c1 = (p.V1 - p.v0) / p.R + p.i0, c2 = p.i0;
  const step2 = p.V2 !== 0 && p.a2 === 0;
  const warn = [];
  if (p.v0 !== 0 || p.i0 !== 0) warn.push('vC(0⁻) = ' + f3(p.v0) + ' V and iL(0⁻) = ' + f3(p.i0) + ' A: both sources are 0 before t = 0, so the circuit as drawn cannot store this. It was set by a circuit not shown before t = 0 (switched out at t = 0).');
  if (p.V1 === 0 && p.V2 === 0 && p.v0 === 0 && p.i0 === 0) warn.push('Nothing drives the circuit: both sources are off and nothing is stored, so i1 = i2 = 0.');
  if (repeated) warn.push('Two poles coincide: a repeated pole. Its partial fractions need C28’s repeated-pole rule (a t ept term), so the formula is not listed; the curves are still the direct solution.');
  return { poles: poles, repeated: repeated, T: T, smp: smp, top: top, K1: K1, K2: K2, c1: c1, c2: c2, fv1: 0, fv2: step2 ? p.V2 / p.R : 0, warn: warn,
    polesLine: 'poles: ' + poles.filter(function (z) { return z[1] >= 0; }).map(ptxt).join(',  ') + ' s⁻¹ (sources: −a; circuit: RLCs2 + Ls + R = 0)',
    i1: repeated ? null : 'i1(t) = ' + fText(poles, K1) + ' A, t > 0', i2: repeated ? null : 'i2(t) = ' + fText(poles, K2) + ' A, t > 0' };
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
    if (/solid red" on line lc2|dashed dark red" on line lc[12]|solid red" on line lc1/.test(c)) warns.push(where + ': legend crossed by a curve: ' + c);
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
    const ids = ['V1', 'a1', 'V2', 'a2', 'R', 'Ci', 'L', 'v0', 'i0'];
    const nums = function (id) { return Array.prototype.map.call(g(id).querySelectorAll('text'), function (e) { return e.textContent.replace(/\u200b/g, ''); }); };
    return { lines: kids.filter(function (e) { return !e.classList.contains('warn'); }).map(function (e) { return { cls: e.className, t: e.textContent.replace(/\u200b/g, '').replace(/\u00a0/g, ' ') }; }),
      warn: kids.filter(function (e) { return e.classList.contains('warn'); }).map(function (e) { return e.textContent.replace(/\u200b/g, ''); }), clip: L.classList.contains('clip'),
      out: ids.map(function (id) { return t('v' + id); }), vt: ids.map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      fig: ['lv1', 'lv2', 'lC', 'lR', 'lL', 'lic1', 'lic2'].map(t), c1: g('lc1').getAttribute('points'), c2: g('lc2').getAttribute('points'),
      ticks: nums('ltk'), zero: +g('ltz').getAttribute('y1'), pz: g('lpz').querySelectorAll('path').length };
  });
}
/** Check one lab setting against the hand solution: readouts, labels, poles, time functions, checks, warnings and plot. */
async function labCheck(page, o, tag, audits) {
  const s = Object.assign({}, LAB_DEF, o), p = Object.assign({}, s, { C: C_LIST[s.Ci] });
  await labSet(page, s);
  const L = await labRead(page), h = labHand(p), where = tag + ' lab ' + JSON.stringify(o);
  const units = [[p.V1, ' V', ' volts'], [p.a1, ' s⁻¹', ' per second'], [p.V2, ' V', ' volts'], [p.a2, ' s⁻¹', ' per second'], [p.R, ' Ω', ' ohms'], [p.C, null, ' farads'], [p.L, ' H', ' henries'], [p.v0, ' V', ' volts'], [p.i0, ' A', ' amperes']];
  ok(L.out.join('|') === units.map(function (u) { return u[1] ? f3(u[0]) + u[1] : cText(u[0]); }).join('|'), where + ': slider readouts ' + L.out);
  ok(L.vt.join('|') === units.map(function (u) { return (f3(u[0]) + u[2]).replace('−', 'minus '); }).join('|'), where + ': slider value texts ' + L.vt);
  ok(L.fig.join('|') === [srcText(p.V1, p.a1), srcText(p.V2, p.a2), cText(p.C), f3(p.R) + ' Ω', f3(p.L) + ' H', 'vC(0⁻) = ' + f3(p.v0) + ' V', 'iL(0⁻) = ' + f3(p.i0) + ' A'].join('|'), where + ': figure labels ' + L.fig);
  const lt = L.lines.map(function (x) { return x.t; });
  ok(lt.indexOf(h.polesLine) >= 0, where + ': poles line ' + JSON.stringify(lt[2]) + ' vs ' + JSON.stringify(h.polesLine));
  ok(L.pz === h.poles.length, where + ': one × per pole ' + L.pz);
  if (h.repeated) ok(!lt.some(function (x) { return /^i1\(t\) = /.test(x); }), where + ': no formula at a repeated pole');
  else ok(lt.some(function (x) { return sameText(x, h.i1); }) && lt.some(function (x) { return sameText(x, h.i2); }), where + ': time functions ' + JSON.stringify(lt.filter(function (x) { return /^i[12]\(t\)/.test(x); })) + ' vs ' + JSON.stringify([h.i1, h.i2]));
  const t0 = lt.find(function (x) { return /^t = 0⁺: i1 = /.test(x); }) || '', t2 = lt.find(function (x) { return /^t = 0⁺: i2 = /.test(x); }) || '';
  ok(sameText(t0, 't = 0⁺: i1 = ' + f3(h.c1) + ' A by the initial value theorem' + (h.repeated ? '' : ', ' + f3(h.c1) + ' A from the formula') + '; the circuit at 0⁺ gives'), where + ': i1(0⁺) line ' + t0 + ' (hand ' + f3(h.c1) + ')');
  const ck = L.lines.filter(function (x) { return /lm lo/.test(x.cls); }).map(function (x) { return x.t; }).join('');
  ok(sameText(ck.replace(/^.*=/, '').replace(/\s*A.*$/, ''), f3(h.c1)) && /✓/.test(ck) && !/✗/.test(ck), where + ': circuit at 0⁺ gives ' + f3(h.c1) + ' A ✓ ' + ck);
  ok(sameText(t2, 't = 0⁺: i2 = ' + f3(h.c2) + ' A by the theorem' + (h.repeated ? '' : ', ' + f3(h.c2) + ' A from the formula') + '; it must equal iL(0⁻) = ' + f3(h.c2) + ' A ✓'), where + ': i2(0⁺) line ' + t2);
  if (!h.repeated) ok(lt.some(function (x) { return sameText(x, 't → ∞: i1 → ' + f3(h.fv1) + ' A, i2 → ' + f3(h.fv2) + ' A (final value theorem: every pole of sI has a negative real part)'); }), where + ': final values (hand ' + f3(h.fv1) + ', ' + f3(h.fv2) + ')');
  const df = lt.find(function (x) { return /^partial fractions against/.test(x); });
  if (!h.repeated) ok(!!df && (/below 10−9 A$/.test(df) || +df.replace(/^.*difference /, '').replace(' A', '').replace('−', '-') < 1e-6), where + ': partial fractions agree with the direct solution ' + df);
  ok(L.warn.join('|') === h.warn.join('|') && L.clip === h.warn.length > 0, where + ': warnings ' + JSON.stringify(L.warn) + ' vs ' + JSON.stringify(h.warn));
  /* the two curves against the circuit stepped here */
  const X = function (t) { return TPX0 + t / h.T * TPW; }, Y = function (i) { return TPY0 - TPH / 2 - i / h.top * TPH / 2; };
  const P1 = L.c1.split(' ').map(function (q) { return q.split(',').map(Number); }), P2 = L.c2.split(' ').map(function (q) { return q.split(',').map(Number); });
  let worst = 0;
  if (P1.length === N_PTS + 1 && P2.length === N_PTS + 1) h.smp.forEach(function (r, k) { worst = Math.max(worst, Math.abs(P1[k][0] - X(r[0])), Math.abs(P1[k][1] - Y(r[1])), Math.abs(P2[k][1] - Y(r[2]))); });
  else worst = Infinity;
  ok(worst <= PX_TOL, where + ': both curves against the circuit stepped by hand, worst ' + worst.toFixed(3) + ' SVG units (window ' + h.T + ' s, axis ±' + h.top + ' A)');
  const dt = niceUp(h.T / N_TSTEP), xt = [];
  for (let k = 0; k * dt <= h.T + 1e-9; k++) xt.push(f3(k * dt));
  ok(L.ticks.join('|') === [-1, -0.5, 0, 0.5, 1].map(function (k) { return f3(k * h.top); }).concat(xt).join('|'), where + ': axis ticks ' + L.ticks);
  ok(Math.abs(L.zero - Y(0)) < 1e-6, where + ': zero line');
  if (audits) {
    await labelAudit(page, '#lab', where);
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return { L: L, h: h, s: s, lt: lt };
}

/** Every visible current label in a circuit drawing (i1, i2, I1, I2, iL as a bare symbol inside a g.ckt's box) has a
    current arrow (a line or arc with the red arrowhead) within NEAR px of its box: each current is drawn with its direction. */
function currentArrows(sel) {
  const NEAR = 45, out = { n: 0, bad: [] };
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || e.classList.contains('off')) return false; } return true; };
  document.querySelectorAll(sel + ' svg').forEach(function (svg) {
    const boxes = Array.prototype.filter.call(svg.querySelectorAll('g.ckt'), shown).map(function (g) { return g.getBoundingClientRect(); });
    const arr = Array.prototype.filter.call(svg.querySelectorAll('[marker-end="url(#mk-pur)"]'), shown).map(function (l) { return l.getBoundingClientRect(); });
    svg.querySelectorAll('text').forEach(function (t) {
      const s = t.textContent.replace(/\u200b/g, '').trim();
      if (!/^(i1|i2|I1|I2|iL|i\(t\)|I\(s\))$/.test(s) || !shown(t)) return;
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
    guides .8); wires in the wire ink at 2.4 px; i₁ curves red and i₂ curves dashed dark red at 3.5 px; the dashed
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

/** The colours in the dark theme: the lab's curves (i₁ red, i₂ dark red), poles orange and warnings orange. */
async function colourChecks(page, tag, theme) {
  await labSet(page, LAB_DEF);
  const c = await page.evaluate(function () { const g = function (id) { return getComputedStyle(document.getElementById(id)); }; return [g('lc1').stroke, g('lc2').stroke, g('lc2').strokeDasharray, getComputedStyle(document.querySelector('#lpz path')).stroke]; });
  ok(c[0] === RED[theme] && c[1] === DRED[theme] && c[2] !== 'none' && c[3] === ORANGE[theme], tag + ' lab: i1 red, i2 dashed dark red, poles orange ' + c);
  await labSet(page, { i0: 0.5 });
  const wc = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#liveeq .warn'), function (e) { return getComputedStyle(e).color; }); });
  ok(wc.length === 1 && wc.every(function (x) { return x === ORANGE[theme]; }), tag + ' lab warnings orange ' + wc);
  await labSet(page, LAB_DEF);
}

/** Model and buttons, summary, numbers against hand solutions, topology, the lab's random sweep, exit ticket,
    worksheet and chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 1 && /^Linear, time-invariant circuit; ideal sources, resistor, capacitor and inductor\./.test(model[0]) && /initial conditions are the values at 0⁻/.test(model[0]) && /Mesh currents are clockwise/.test(model[0]) && /Time answers hold for t > 0/.test(model[0]) && /Figures are schematic, not to scale; the time plots and the s-plane are drawn to scale/.test(model[0]) && !/textbook/i.test(model[0]), 'model text: linear, 0⁻, clockwise, t > 0, scale ' + model[0].slice(0, 200));
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  const pre = await page.evaluate(function () { const a = document.getElementById('preAns'), h = a.hidden; document.getElementById('preBtn').click(); return [h, a.hidden, document.getElementById('preBtn').getAttribute('aria-expanded'), a.textContent]; });
  const P0 = { V1: 4, a1: 2, V2: 2, a2: 1, R: 10, C: 1 / 3, L: 4, v0: 0, i0: 0 }, i10 = stepHand(P0, 1e-4)[0][1];
  ok(pre[0] && !pre[1] && pre[2] === 'true' && pre[3].indexOf('alone: ' + f3(i10) + ' A') >= 0, 'predict answer (circuit at 0⁺: 0.4 A) ' + JSON.stringify(pre));
  ok(!(await page.$('#freeze')) && !(await page.evaluate(function () { return /Freeze dots/.test(document.body.innerText); })), 'no Freeze dots button (no charge dots on the page)');
  const sum = await page.evaluate(function () {
    const s = document.getElementById('summary');
    return { pts: s.querySelectorAll('ul.sum > li').length, rows: Array.prototype.map.call(s.querySelectorAll('table tr'), function (r) { return r.cells.length; }),
      links: Array.prototype.map.call(s.querySelectorAll('a'), function (a) { return a.getAttribute('href') + ' ' + a.textContent; }) };
  });
  ok(sum.pts === 9, 'summary: nine points ' + sum.pts);
  ok(sum.rows.length === 6 && sum.rows.every(function (n) { return n === 2; }), 'summary: six key equations, one per row ' + sum.rows);
  ok(sum.links.join('|') === PREV_HREF + ' C30 s-Domain Circuit Analysis|' + NEXT_HREF + ' C32 Node-Voltage Analysis in the s-Domain', 'summary links ' + sum.links.join('|'));
  const txt = (await page.evaluate(function () { return document.body.textContent; })).replace(/\u200b/g, '').replace(/\s+/g, ' ');
  ok(!/textbook|Alexander|Sadiku/i.test(await page.evaluate(function () { return document.body.innerText; })), 'no banned words on the page');
  /* Numbers on the slides against hand solutions (the mesh equations solved at test points; residues by contour). */
  const I1 = function (s) { return (s * (16 * s * s + 76 * s + 80)) / ((s + 1) * (s + 2) * (40 * s * s + 12 * s + 30)); }, I2 = function (s) { return (60 * s * s + 86 * s + 12) / ((s + 1) * (s + 2) * (40 * s * s + 12 * s + 30)); };
  ok([0.3, 1, 2.7].every(function (s) { const m = meshAt(P0, [s, 0]); return near(m[0][0], I1(s)) && near(m[1][0], I2(s)); }), 'hand: slide 3 I1, I2 equal the mesh solution at test points');
  const pc = polesHand(P0)[2], k11 = residue(P0, 0, [-1, 0]), k12 = residue(P0, 0, [-2, 0]), k21 = residue(P0, 1, [-1, 0]), k22 = residue(P0, 1, [-2, 0]), g1 = residue(P0, 0, pc), g2 = residue(P0, 1, pc);
  const j2w = function (K) { return cm([0, 2 * pc[1]], K); }, G1 = j2w(g1), G2 = j2w(g2);
  const shown = ['+ ' + (pc[1] * pc[1]).toPrecision(4) + ']', 'ω = √0.7275 ≈ ' + f3(pc[1]), 'poles ' + f3(pc[0]) + ' ± j' + f3(pc[1]), '= ' + f3(k11[0]), '= ' + f3(k12[0]), '= ' + f3(k21[0]), '= ' + f3(k22[0]),
    '= ' + G1[0].toPrecision(4) + ' + j' + G1[1].toPrecision(4), '= ' + G2[0].toPrecision(4) + ' + j' + G2[1].toPrecision(4),
    '(' + f3(2 * g1[0]) + ' cos ' + f3(pc[1]) + 't + ' + f3(-2 * g1[1]) + ' sin ' + f3(pc[1]) + 't)', '(' + f3(2 * g2[0]) + ' cos ' + f3(pc[1]) + 't + ' + f3(-2 * g2[1]) + ' sin ' + f3(pc[1]) + 't)',
    'formula: ' + f3(2 * g1[0]) + ' − ' + f3(-k11[0]) + ' − ' + f3(-k12[0]) + ' = 0.400 ✓', f3(2 * g2[0]) + ' − ' + f3(-k21[0]) + ' − ' + f3(-k22[0]) + ' = 0 ✓'];
  /* slide 6 by its DC circuit and the mesh equations: 12 V then 24 V, three 2 Ω, 1 H */
  const iL0 = (12 / (2 + 1)) / 2, I6 = function (s) { const a = [[4, -2], [-2, s + 4]], b = [24 / s, iL0], d = a[0][0] * a[1][1] - a[0][1] * a[1][0]; return [(b[0] * a[1][1] - a[0][1] * b[1]) / d, (a[0][0] * b[1] - a[1][0] * b[0]) / d]; };
  const r6 = function (k, z) { const e = 1e-6; return (I6(z + e)[k] * e - I6(z - e)[k] * e) / 2; };
  ok(near(r6(0, 0), 8) && Math.abs(r6(0, -3) + 1) < 1e-6 && near(r6(1, 0), 4) && Math.abs(r6(1, -3) + 2) < 1e-6, 'hand: slide 6 residues 8, −1 and 4, −2');
  const vb0 = (24 / 2 - iL0) / (2 / 2);                        /* node b at 0⁺: (24 − v)/2 = v/2 + i_L(0⁺), i_L(0⁺) = i_L(0⁻) */
  shown.push('(0⁺) = ' + f3((24 - vb0) / 2) + ' A', '(t) = ' + f3(r6(0, 0)) + ' − e', '(t) = ' + f3(r6(1, 0)) + ' − ' + f3(-r6(1, -3)) + 'e', 'cover-up at s = 0 and s = −3: ' + f3(r6(0, 0)) + ' and ' + f3(r6(0, -3)));
  shown.forEach(function (sx) { ok(txt.indexOf(sx) >= 0, 'slide shows "' + sx + '" (hand)'); });
  /* Schematic topology of every circuit drawing. */
  const topo = await page.evaluate(topology);
  topo.forEach(function (c) { c.bad.forEach(function (b) { ok(false, 'topology ' + c.name + ': ' + b); }); });
  ok(topo.length >= 7, 'circuit drawings checked ' + topo.map(function (c) { return c.name; }).join(','));
  for (const pl of PLAYERS) {
    await goStage(page, pl[0], pl[2] - 1);
    (await page.evaluate(currentArrows, '#' + pl[1])).bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  }
  (await page.evaluate(currentArrows, '#lab')).bad.forEach(function (b) { ok(false, 'current arrow: ' + b); });
  /* The experiments' numbers in the lab. */
  let r = await labCheck(page, { i0: 0.5 }, tag + ' exp 1', false);
  ok(f3(r.h.c2) === '0.5' && f3(r.h.c1) === '0.9' && r.h.polesLine === labHand(Object.assign({}, P0)).polesLine, 'experiment 1: i2(0⁺) = 0.5 A, i1(0⁺) = 0.9 A, poles unchanged');
  r = await labCheck(page, { v0: 4 }, tag + ' exp 2', false);
  ok(f3(r.h.c1) === '0' && f3(r.h.c2) === '0', 'experiment 2: i1(0⁺) = i2(0⁺) = 0');
  r = await labCheck(page, { R: 2 }, tag + ' exp 3 R = 2', false);
  ok(r.h.poles.some(function (z) { return z[1] > 0; }), 'experiment 3: complex pair at R = 2 Ω');
  r = await labCheck(page, { R: 1 }, tag + ' exp 3 R = 1', false);
  ok(r.h.poles.every(function (z) { return z[1] === 0; }), 'experiment 3: real poles at R = 1 Ω');
  ok(Math.abs(Math.sqrt(4 / (4 * (1 / 3))) - 1.732) < 1e-3, 'experiment 3 by hand: L = 4R²C at R = √3 ≈ 1.73 Ω');
  r = await labCheck(page, { a2: 0 }, tag + ' exp 4', false);
  ok(r.lt.indexOf('t → ∞: i1 → 0 A, i2 → 0.2 A (final value theorem: every pole of sI has a negative real part)') >= 0 && Math.abs(r.h.smp[N_PTS][2] - 0.2) < 0.02, 'experiment 4: i1(∞) = 0, i2(∞) = 0.2 A (stepped end ' + r.h.smp[N_PTS][2].toFixed(4) + ')');
  await labSet(page, LAB_DEF);
  /* Random sweep. */
  let seed = 31;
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
    return [set(['1.5', '0.223', '3', '0.8']), set(['1.52', '−0.223', '3.05', '0.9']), set(['abc', '', 'x', '1e']), set(['9', '9', '9', '9'])];
  });
  const q1 = (5 - 2 * 1) / 2;                                  /* (2s + 5)/((s + 1)² + 4): A = 2, B = (5 − A·α)/ω with α = 1, ω = 2 */
  /* exit 2: v_s = 0 for t > 0. Node b: −v/2 = v/2 + i_L, so v = −i_L; the inductor: 1·di_L/dt = v − 2i_L = −3i_L; i₁ = −v/2 */
  const q2 = (function () { let iL = iL0; const n = 20000, h = 0.5 / n, f = function (x) { return -3 * x; }; for (let k = 0; k < n; k++) iL += h * f(iL + h / 2 * f(iL)); return iL / 2; })();
  ok(f3(q1) === '1.5' && f3(q2) === '0.223' && f3(6 / 2) === '3' && f3(stepHand(Object.assign({}, P0, { R: 5 }), 1e-4)[0][1]) === '0.8', 'exit answers by hand: 1.5, 0.223 (stepped), 3, 0.8 (circuit at 0⁺) ' + [q1, q2]);
  ok(ex[0][2].join(',') === '1.5,0.223,3,0.8' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1].join('|') === ' ✓| ✗ try again (slide 6)| ✓| ✗ try again (slide 5)', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === EXIT_SLIDES, 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-26');
  await page.fill('[data-k="e1"]', 'i2(0+) = 0.5 A, i1(0+) = 0.9 A');
  const stored = await page.evaluate(function (k) { return localStorage.getItem(k); }, WS_KEY);
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i2\(0\+\) = 0.5 A, i1\(0\+\) = 0.9 A"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === WS_KEY + ',ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === WS_FILE, 'export file name ' + dl.suggestedFilename());
  const ws = fs.readFileSync(await dl.path(), 'utf8');
  ok(ws.indexOf('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments\n') === 0 && /Name: Test Student/.test(ws) && /Experiment 1: A current already flowing\ni2\(0\+\) = 0.5 A, i1\(0\+\) = 0.9 A/.test(ws) && /Experiment 4: A step on the right\n/.test(ws), 'export contents ' + JSON.stringify(ws.slice(0, 260)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to ' + WS_FILE + '.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [WS_KEY, stored]);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i2(0+) = 0.5 A, i1(0+) = 0.9 A|2026-12-26|03', 'worksheet restored in a fresh context ' + back.join('|'));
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
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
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
