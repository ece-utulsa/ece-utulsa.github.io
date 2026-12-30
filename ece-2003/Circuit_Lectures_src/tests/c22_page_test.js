/* Developer test of C22 Maximum Power Transfer v1.0.1 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c22_page_test.js <absolute path to the built C22 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: the page's single-shade primaries, the
   grey of the efficiency curve, or the ink, never a pale grey). Then: the version in four places, the model text and
   button, the predict button (6 Ω and 6 W; 5.33 W at 3 Ω and at 12 Ω), no Freeze dots button, the summary (What we
   determined, ten points visible, key equations one per line, the Previous link to C21 v1.0.1 in the Week 10 folder and
   the Next link to C23 v1.0.0 in the Week 11 folder), the symbols V_Th, R_Th, R_L, p_max and η as C24 writes them, the
   colours (voltages blue, currents red, powers green, results orange, efficiency grey dashed), no S or siemens unit,
   one equation per line (a chain of equal values counts as one; the lab's live lines and warnings excepted, as in C17)
   on every figure, side row, summary point and answer, every number on slides 1 to 6 against hand solutions written for
   this test (nodal equations solved by Gaussian elimination: slide 3's open-circuit, short-circuit and sources-off
   values and its own efficiency with the 8 Ω load, 23.1 %; slide 4's 100 % circuit; slide 5's open-circuit,
   short-circuit and test-source values; slide 6's fixed load; the exit ticket's 17.1 %; experiment 4's 96.2 %), the
   schematic topology of every circuit drawing (the mockup checker's section 2: no wire crossing or overlapping another,
   a dot at every junction of three or more and nowhere else, no dangling wire end or unconnected pin, open terminals on
   their wire, no wire through an element, sources marked + and − or with their arrow inside, current arrows clear of
   wires and elements), every current drawn with an arrow, the lab (defaults; the slider ranges; R_L = 0, R_Th = 0 and
   both, near a short and near an open with their warnings; every slider swept over its range; a random sweep of 200
   settings against the hand solution: the readouts, the live lines, the warning, the curves and markers on the plot,
   the power-axis labels, and the identities v_L = i_L R_L, p_L = v_L i_L, source power = p_L + p_R and η = p_L/p_source
   on the printed numbers within their rounding), the experiments' numbers in the lab, the exit ticket (9, 10, 5,
   17.1), the worksheet (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file),
   theme, chips.
   Narration: every note ends on a full stop or question mark; symbols said as written out ("R sub T h", "p sub max",
   "eye sub L"), "times" for a product, "eeta" for η, "voltidge", terminal a said "ay"; every player played through with
   stand-in clips of 2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only
   after its own clip's ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot
   folder, saves the header and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line
   per failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.0.3';
const TITLE = 'Maximum Power Transfer';
const PREV_HREF = '../Week_10/C21_Effective_Values_and_Complex_Power_v1.0.3.html';   /* released with this lecture */
const NEXT_HREF = '../Week_11/C23_Power_Factor_and_Its_Correction_v1.0.0.html';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C22_MaxPower', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const REAL_STAGE_TIMEOUT = 70000;            /* ms per stage allowed for the real-clip play-through (longest clip 64 s) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'derive', 6], ['s2', 'curve', 5], ['s3', 'type-1', 5], ['s4', 'efficiency', 5], ['s5', 'type-2', 6], ['s6', 'fixed-load', 5]];
const N_CLIPS = 36;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Lab plot frame and curve (the page's, written again for this test): SVG units, Ω, samples. */
const PX0 = 60, PY0 = 262, PW = 520, PH = 210, RL_MAX = 60, N_PTS = 240, RL_MIN_IDEAL = 0.5, FAR = 5;
/* Figure colours as the page sets them (rgb): blue, red, green, orange, one shade for lines and text. */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: BRIGHT.light[0], dark: BRIGHT.dark[0] }, RED = { light: BRIGHT.light[1], dark: BRIGHT.dark[1] };
const GREEN = { light: BRIGHT.light[2], dark: BRIGHT.dark[2] }, ORANGE = { light: BRIGHT.light[3], dark: BRIGHT.dark[3] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const GRAY = { light: 'rgb(93, 104, 115)', dark: 'rgb(165, 175, 185)' };   /* --c-gray: the efficiency curve and its label */
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Solve A x = b by Gaussian elimination with partial pivoting (copies A and b): x. */
function gauss(A0, b0) {
  const n = b0.length, A = A0.map(function (r) { return r.slice(); }), b = b0.slice();
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let r = k + 1; r < n; r++) if (Math.abs(A[r][k]) > Math.abs(A[p][k])) p = r;
    const t = A[k]; A[k] = A[p]; A[p] = t; const u = b[k]; b[k] = b[p]; b[p] = u;
    for (let r = k + 1; r < n; r++) { const f = A[r][k] / A[k][k]; for (let c = k; c < n; c++) A[r][c] -= f * A[k][c]; b[r] -= f * b[k]; }
  }
  const x = new Array(n);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let c = r + 1; c < n; c++) s -= A[r][c] * x[c]; x[r] = s / A[r][r]; }
  return x;
}
/** x to 3 significant figures, 0 below 5e-13, true minus (the page's f3, written again for this test). */
function f3(x) { if (Math.abs(x) < 5e-13) return '0'; return String(+x.toPrecision(3)).replace('-', '−'); }
/** A fraction as a percentage to 3 significant figures. */
function pc(x) { return f3(100 * x) + ' %'; }
/** Whether printed string s is x shown to 3 significant figures. */
function sig3(s, x) { return s === f3(x); }
/** The lab by hand: one loop, i_L = V/(R + R_L) from a through R_L to b; null for an ideal source shorted. */
function labHand(V, R, RL) {
  if (R + RL === 0) return null;
  const i = V / (R + RL), vL = i * RL, pL = vL * i, pR = i * i * R, ps = V * i, eta = RL / (R + RL), pmax = R > 0 ? V * V / (4 * R) : Infinity;
  let warn = '';
  if (RL === 0) warn = 'R_L = 0: a short. i_L = V_Th/R_Th = ' + f3(i) + ' A flows, but v_L = 0, so p_L = 0 and η = 0. All ' + f3(ps) + ' W heats R_Th.';
  else if (R === 0) warn = 'R_Th = 0: an ideal source has no peak. p_L = V_Th²/R_L keeps rising as R_L falls; every real source has some R_Th. The curve is plotted from R_L = 0.5 Ω: at R_Th = 0 a short draws unlimited current.';
  else if (RL < R / FAR) warn = 'R_L is far below R_Th: nearly a short. Large current, little voltage: p_L is only ' + pc(pL / pmax) + ' of p_max, and η = ' + pc(eta) + '.';
  else if (RL > FAR * R) warn = 'R_L is far above R_Th: nearly an open circuit. η = ' + pc(eta) + ' is high, but p_L is only ' + pc(pL / pmax) + ' of p_max.';
  const sub = function (s) { return s.replace(/_([A-Za-z0-9]+)/g, '$1'); };
  const eq = ['i_L = V_Th/(R_Th + R_L) = ' + V + '/(' + f3(R) + ' + ' + f3(RL) + ') = ' + f3(i) + ' A, from a through R_L to b', 'v_L = i_L R_L = ' + f3(vL) + ' V', 'p_L = i_L² R_L = ' + f3(pL) + ' W',
    R > 0 ? 'p_max = V_Th²/(4R_Th) = ' + f3(pmax) + ' W, at R_L = R_Th = ' + f3(R) + ' Ω' : 'p_max: none, R_Th = 0', 'η = R_L/(R_Th + R_L) = ' + pc(eta) + ' (the Thévenin equivalent)'].concat(warn ? [warn] : []).map(sub);
  return { i: i, vL: vL, pL: pL, pR: pR, ps: ps, eta: eta, pmax: pmax, warn: sub(warn), eq: eq,
    read: ['iL = ' + f3(i) + ' A', 'vL = ' + f3(vL) + ' V', 'pL = ' + f3(pL) + ' W', R > 0 ? 'pmax = ' + f3(pmax) + ' W at ' + f3(R) + ' Ω' : 'pmax: no peak (RTh = 0)', 'η = ' + pc(eta), 'source gives ' + f3(ps) + ' W'] };
}
/** A power-axis top for curve maximum y: 4 steps of 1, 2, 2.5, 5 or 10 times a power of ten (written again for this test). */
function niceTop(y) { const raw = y / 4, p = Math.pow(10, Math.floor(Math.log10(raw))); return 4 * [1, 2, 2.5, 5, 10].find(function (m) { return m * p >= raw - 1e-12; }) * p; }
/** Slide 3's circuit by hand: 30 V through 6 Ω to x, 12 Ω x to b, 1 A up into x, 4 Ω x to a; load RLoad (null: open,
    0: short). KCL at x in volts: v_x. */
function type1(RLoad) { const gL = RLoad === null ? 0 : 1 / (4 + RLoad); return gauss([[1 / 6 + 1 / 12 + gL]], [30 / 6 + 1])[0]; }
/** Slide 5's circuit by hand: unknowns v_x and i₁; i₁ = (Vs − v_x)/12, KCL at x: i₁ + 2i₁ + I_test = v_x/4 + v_x/(2 + RLoad). */
function type2(Vs, RLoad, Itest) { const gL = RLoad === null ? 0 : 1 / (2 + RLoad); return gauss([[1 / 12, 1], [1 / 4 + gL, -3]], [Vs / 12, Itest]); }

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
/** Every visible current label in a figure (i_L, i₁, i₂, I_sc as a bare symbol) has a current arrow (a line with the
    red arrowhead) within NEAR px of its box: each current is drawn with its direction. */
function currentArrows(sel) {
  const NEAR = 45, out = { n: 0, bad: [] };
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  document.querySelectorAll(sel + ' svg').forEach(function (svg) {
    const arr = Array.prototype.filter.call(svg.querySelectorAll('line[marker-end="url(#mk-pur)"]'), shown).map(function (l) { return l.getBoundingClientRect(); });
    svg.querySelectorAll('text').forEach(function (t) {
      const s = t.textContent.replace(/\u200b/g, '').trim();
      if (!/^(iL|i1|i2|Isc)$/.test(s) || !shown(t)) return;
      out.n++;
      const r = t.getBoundingClientRect();
      const d = Math.min.apply(null, arr.map(function (a) { return Math.hypot(Math.max(a.left - r.right, 0, r.left - a.right), Math.max(a.top - r.bottom, 0, r.top - a.bottom)); }).concat([1e9]));
      if (d > NEAR) out.bad.push(svg.id + ': "' + s + '" ' + d.toFixed(0) + ' px from the nearest current arrow');
    });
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

/** Judge the figure lines of one audit: arrows in a bright primary (5 px lines); axes in the ink at 3 px (5 px with an
    arrowhead, as the page draws them); grid lines in the secondary ink at 1.2 px, opacity .55 (dashed guides .8); wires
    in the wire ink at 2.4 px (the shorted wire orange); the power curves green at 3.5 px; the efficiency curve grey,
    dashed, 3 px; the short orange at 6 px; the dashed separators in the ink at 1.6 px; the leader line in the secondary
    ink at 1.4 px; every other figure line (a source's arrow, a picture's outline) in a bright primary or the ink or the
    wire ink at 2.4 px or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + name.replace(/^l[a-z]+ /, '') + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 5 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - (/\bgd\b/.test(name) ? 0.8 : 0.55)) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok((/\bwsh\b/.test(name) ? col === ORANGE[theme] : col === WIRE[theme]) && w === 2.4, where + ': ' + col + ' ' + w);
    else if (kind === 'curve' && /\bcp\b|lcp/.test(name)) ok(col === GREEN[theme] && w === 3.5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'curve') ok(col === GRAY[theme] && w === 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (/\bshort\b/.test(name)) ok(col === ORANGE[theme] && w === 6, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else if (/\bldr\b/.test(name)) ok(col === INK2[theme] && w === 1.4, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme] || col === WIRE[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}

/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, results orange, efficiency
    grey. Each figure's texts are gathered over every stage of its player. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits.slice(0, 3)));
    });
  };
  /** The visible texts of figure fig at every stage of player p: [text, fill]. */
  const allStages = async function (p, n, fig) {
    let t = [];
    for (let k = 0; k < n; k++) { await goStage(page, p, k); t = t.concat(await page.evaluate(textsRead, fig)); }
    return t;
  };
  colours(await allStages('op', 4, '#fo'), [['VTh', BLUE], ['vL', BLUE], ['iL', RED], ['VTh in series with RTh', BLUE], ['a short: vL = 0', BLUE], ['so pL = 0', GREEN], ['towards an open: iL → 0', RED], ['in between pL > 0: a peak', ORANGE], ['1: source given, choose RL', ORANGE]], 'opening');
  colours(await allStages('s1', 6, '#f1'), [['VTh', BLUE], ['vL', BLUE], ['iL', RED], ['iL = VTh/(RTh + RL)', RED], ['pL = iL² RL', GREEN], ['pL = VTh² RL/(RTh + RL)²', GREEN], ['dpL/dRL = VTh²(RTh − RL)/(RTh + RL)³', GREEN], ['RL = RTh', ORANGE], ['pmax = VTh²/(4RTh)', GREEN], ['pmax = IN² RTh/4', GREEN], ['12 V, 6 Ω: pmax = 144/24 = 6 W', GREEN]], 'slide 1');
  colours(await allStages('s2', 5, '#f2'), [['5.33 W', GREEN], ['4.5 W', GREEN], ['6 Ω, 6 W', ORANGE], ['pL = 144RL/(6 + RL)²', GREEN], ['pmax = 6 W', GREEN], ['3 Ω and 12 Ω: 5.33 W', GREEN], ['pL/pmax = 4k/(1 + k)²', GREEN]], 'slide 2');
  ok(await page.evaluate(function (g) { const c = document.querySelectorAll('#f2 .curve.cp'); return c.length >= 1 && Array.prototype.every.call(c, function (e) { return getComputedStyle(e).stroke === g; }); }, GREEN[theme]), tag + ' slide 2: the power curve green');
  colours(await allStages('s3', 5, '#f3'), [['Vs', BLUE], ['30 V', BLUE], ['i1', RED], ['i2', RED], ['Isc', RED], ['iL', RED], ['1 A', RED], ['vx = 24 V', BLUE], ['VTh = Voc = 24 V', ORANGE], ['vx = 12 V', BLUE], ['Isc = 12/4 = 3 A, a to b', RED], ['IN = 3 A', ORANGE], ['pmax = 24²/(4 × 8) = 18 W', GREEN], ['iL = 24/16 = 1.5 A', RED], ['load: RL = RTh = 8 Ω', ORANGE]], 'slide 3');
  colours(await allStages('s4', 5, '#f4'), [['η', GRAY], ['ps = VTh iL', GREEN], ['vx = 18 V', BLUE], ['i1 = (30 − 18)/6 = 2 A', RED], ['30 V × 2 A = 60 W', GREEN], ['η = 18/78 = 23.1 %, not 50 %', ORANGE]], 'slide 4');
  ok(await page.evaluate(function (g) { const c = document.querySelectorAll('#f4 .curve.ce'); return c.length >= 1 && Array.prototype.every.call(c, function (e) { const s = getComputedStyle(e); return s.stroke === g && s.strokeDasharray !== 'none'; }); }, GRAY[theme]), tag + ' slide 4: the efficiency curve grey and dashed');
  colours(await allStages('s5', 6, '#f5'), [['Vs', BLUE], ['24 V', BLUE], ['i1', RED], ['2i1', RED], ['Isc', RED], ['iL', RED], ['1 A', RED], ['vT', BLUE], ['vx = 12 V', BLUE], ['VTh = Voc = 12 V', ORANGE], ['vx = 6 V', BLUE], ['Isc = 6/2 = 3 A, a to b', RED], ['vT = 2 + 1 × 2 = 4 V', BLUE], ['i1 = −0.167 A: against its arrow', RED], ['pmax = 12²/(4 × 4) = 9 W', GREEN], ['iL = 12/8 = 1.5 A', RED]], 'slide 5');
  colours(await allStages('s6', 5, '#f6'), [['Vs', BLUE], ['20 V', BLUE], ['iL', RED], ['pL = Vs² RL/(Rs + RL)²', GREEN], ['Rs = 10 Ω: 10 W', GREEN], ['matched: 10 W', ORANGE]], 'slide 6');
  colours(await page.evaluate(textsRead, '#flab'), [['VTh', BLUE], ['12 V', BLUE], ['iL', RED], ['vL', BLUE], ['iL = 1.33 A', RED], ['vL = 4 V', BLUE], ['pL = 5.33 W', GREEN], ['pmax = 6 W at 6 Ω', GREEN], ['source gives 16 W', GREEN], ['η = 33.3 %', GRAY]], 'lab');
  colours(await page.evaluate(textsRead, '#flabplot'), [['pL (W)', GREEN]], 'lab plot');
  const live = await page.evaluate(function () { return ['li', 'lv', 'lp', 'le'].map(function (c) { return getComputedStyle(document.querySelector('#liveeq .' + c)).color; }); });
  ok(live.join('|') === [RED[theme], BLUE[theme], GREEN[theme], GRAY[theme]].join('|'), tag + ' lab live lines: current red, voltage blue, power green, efficiency grey ' + live);
  await labSet(page, 12, 6, 0);
  const wc = await page.evaluate(function () { return getComputedStyle(document.querySelector('#liveeq .warn')).color; });
  ok(wc === ORANGE[theme], tag + ' lab warning orange ' + wc);
  await labSet(page, 12, 6, 3);
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && /^DC steady state; ideal sources and linear resistors\./.test(model[0]) && /Thévenin equivalent \(VTh in series with RTh, C15\) holds for every load; the load RL is a resistor, RL ≥ 0\./.test(model[0]) && /computed for the Thévenin equivalent/.test(model[0]) && /Figures are schematic, not to scale; the power and efficiency curves are drawn to scale\./.test(model[0]), 'model text (the page\'s): linear, DC, resistive load ' + model[0]);
  ok(/VTh from 1 to 24 V in 1 V steps, RTh from 0 to 20 Ω in 0\.5 Ω steps, and the load RL from 0 \(a short\) to 60 Ω in 0\.5 Ω steps/.test(model[1]) && /three significant figures/.test(model[1]) && /plotted from RL = 0\.5 Ω/.test(model[1]) && /the lab shows no values and says why/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^6 Ω, with 6 W\. 3 Ω and 12 Ω take 5\.33 W each:/.test(a.textContent); }), 'predict button');
  ok(near(144 * 6 / 144, 6) && f3(144 * 3 / 81) === '5.33' && f3(144 * 12 / 324) === '5.33' && f3(12 / 9) === '1.33' && f3(12 / 18) === '0.667', 'predict by hand: 6 W at 6 Ω; 5.33 W at 3 and 12 Ω; 1.33 A and 0.667 A');
  ok(await page.evaluate(function () { return !document.getElementById('motion') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return [r.cells[0].querySelectorAll('math').length, Array.prototype.filter.call(r.cells[0].querySelectorAll('mo'), function (m) { return m.textContent === '='; }).length, r.cells[1].textContent]; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }),
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3[0] === 'What we determined' && sum.n === 10 && sum.vis, 'summary: What we determined, ten points visible ' + JSON.stringify([sum.h3, sum.n]));
  ok(sum.heads.join('|') === 'The model:|Load power:|The peak:|The most power:|A broad peak:|Efficiency:|Two goals:|The process:|A fixed load:|Currents:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.length === 8 && sum.keq.every(function (r, k) { return r[0] === 1 && r[1] === (k === 7 ? 0 : 1); }) && sum.keq.map(function (r) { return r[2]; }).join('|') === 'slide 1|slide 1|slide 1, the matched load|slide 1|slide 1, Norton form|slide 2, RL = kRTh|slide 4, the Thévenin equivalent|slide 6, a fixed load, Vs fixed', 'summary key equations, one per line: ' + JSON.stringify(sum.keq));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'C21 Effective Values and Complex Power' && /^Previous: C21 Effective Values and Complex Power \(Week 10\)\./.test(sum.links[0][2]) && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C23 Power Factor and Its Correction' && /Next: C23 Power Factor and Its Correction \(Week 11\)\. Next week, C24 finds the AC version of this lecture, the conjugate match\./.test(sum.links[1][2]), 'summary Previous link to C21 v1.0.1 (Week 10) and Next link to C23 v1.0.0 (Week 11) ' + JSON.stringify(sum.links));
  [PREV_HREF, NEXT_HREF].forEach(function (h) { if (!fs.existsSync(path.resolve(path.dirname(FILE), h))) warns.push('summary link ' + h + ' does not resolve to a file'); });
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|\bS\)|mho/i.test(ph + allNotes) && !/℧/.test(ph), 'no conductance on the page and no S or siemens unit');
  /* symbols as C24 writes them: V_Th, R_Th, R_L, p_max = V_Th²/(4R_Th), η = R_L/(R_Th + R_L) */
  ok(/pmax = VTh2\/\(4RTh\)/.test(ph) && /η = RL\/\(RTh \+ RL\)/.test(ph) && !/\bR_?th\b|\bV_?th\b|Pmax|P_max|\bR_?T\b|efficiency e\b/.test(ph), 'symbols V_Th, R_Th, R_L, p_max and η as C24 writes them');
  ok(await page.evaluate(function () { return !document.querySelector('.wv'); }), 'no time waves on the page (DC only)');
  /* One equation per line: a line is split at , ; : and sentence ends; at most one part may hold "=" (a chain of equal
     values is one equation). Math blocks, figure labels, side rows, summary points, the predict answer and the
     experiments' answers; the lab's live lines and warnings (they substitute and explain) are left out, as in C17. */
  const per = await page.evaluate(function () {
    const bad = [];
    const judge = function (where, s) { const parts = s.replace(/\u200b/g, '').split(/[,;:]|\.\s+(?=\S)/); if (parts.filter(function (p) { return /=/.test(p); }).length > 1) bad.push(where + ': ' + s.trim()); };
    /** The text lines of an element: split at <br>, block children and math. */
    const linesOf = function (el) {
      const out = ['']; const walk = function (n) {
        if (n.nodeName === 'BR') { out.push(''); return; }
        if (n.nodeName === 'math' || n.nodeName === 'MATH' || (n.nodeType === 1 && /^(DIV|P|LI|B|SMALL)$/.test(n.nodeName) && n !== el && getComputedStyle(n).display === 'block')) { out.push(''); n.childNodes.forEach(walk); out.push(''); return; }
        if (n.nodeType === 3) out[out.length - 1] += n.textContent; else n.childNodes.forEach(walk);
      };
      el.childNodes.forEach(walk);
      return out.filter(function (s) { return s.trim(); });
    };
    document.querySelectorAll('main math').forEach(function (m) { judge('math', m.textContent); });
    document.querySelectorAll('main svg text').forEach(function (t) { judge('svg', t.textContent); });
    document.querySelectorAll('.row').forEach(function (r) { linesOf(r).forEach(function (s) { judge('side row', s); }); });
    document.querySelectorAll('#summary ul.sum li').forEach(function (r) { linesOf(r).forEach(function (s) { judge('summary', s); }); });
    linesOf(document.getElementById('preAns')).forEach(function (s) { judge('predict', s); });
    document.querySelectorAll('#experiments details p').forEach(function (p) { linesOf(p).forEach(function (s) { judge('answer', s); }); });
    return bad;
  });
  ok(!per.length, 'one equation per line on figures, side rows, summary and answers ' + JSON.stringify(per));
  /* Every current drawn with its direction: each visible current label has its arrow, at every stage. */
  let nCur = 0;
  for (const pl of PLAYERS) for (let k = 0; k < pl[2]; k++) {
    await goStage(page, pl[0], k);
    const c = await page.evaluate(currentArrows, '#' + pl[1]);
    nCur += c.n;
    c.bad.forEach(function (b) { ok(false, 'current without its arrow, ' + pl[0] + ' stage ' + (k + 1) + ': ' + b); });
  }
  const cl = await page.evaluate(currentArrows, '#lab');
  cl.bad.forEach(function (b) { ok(false, 'current without its arrow, lab: ' + b); });
  ok(nCur >= 20 && cl.n === 1, 'current labels checked for their arrows: ' + nCur + ' on the slides, ' + cl.n + ' in the lab');
  /* Schematic topology (the mockup checker's section 2). */
  const topo = await page.evaluate(topology);
  topo.forEach(function (t) { ok(!t.bad.length, 'schematic ' + t.name + ': ' + t.wires + ' wire runs, ' + t.dots + ' dots, ' + t.arrows + ' arrows, ' + t.src + ' sources: ' + (t.bad.join('; ') || 'clean')); });
  ok(topo.length === 9 && topo.map(function (t) { return t.name; }).join() === 'thev-open,thev,type1,type1-load,type2,type2-test,type2-load,fixed,lab', 'every circuit drawing checked (' + topo.length + ')');
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  const heads = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section h2'), function (h) { return h.textContent; }); });
  ok(heads.join('|') === 'Choose the load, or choose the source?|The derivation: RL = RTh|The curve: one broad peak|Worked example, Type 1: independent sources|Efficiency at maximum power: 50 % for the Thévenin equivalent|Worked example, Type 2: a dependent source|Worked example: a fixed load, an adjustable source|Summary and exit ticket|Maximum power lab: find the peak, watch the efficiency|Four experiments to hand in', 'section titles ' + heads.join('|'));
  /* Slides 1 and 2 by hand: 12 V behind 6 Ω. */
  const pL = function (V, R, RL) { return V * V * RL / ((R + RL) * (R + RL)); };
  let best = 0, bestR = 0;
  for (let r = 0; r <= 60; r += 0.001) { const p = pL(12, 6, r); if (p > best) { best = p; bestR = r; } }
  ok(Math.abs(bestR - 6) < 0.002 && near(best, 6) && near(144 / 24, 6) && near(2 * 2 * 6 / 4, 6) && f3(pL(12, 6, 30)) === '3.33' && f3(pL(12, 6, 3)) === f3(pL(12, 6, 12)) && f3(pL(12, 6, 2)) === '4.5' && near(pL(12, 6, 2), pL(12, 6, 18)) && near(pL(12, 6, 12) / 6, 8 / 9) && Math.round(800 / 9) === 89, 'slides 1 and 2 by hand: the best load 6 Ω (dense search), 6 W, 3.33 W at 30 Ω, pairs 3/12 Ω and 2/18 Ω, 8/9 = 89 %');
  for (let n = 0; n < 50; n++) {   /* slide 1's simplified slope against a numerical derivative, at spread-out points */
    const V = 1 + n % 7, R = 0.5 + (n * 7) % 19, RL = 0.25 + (n * 13) % 37, h = 1e-6;
    const num = (pL(V, R, RL + h) - pL(V, R, RL - h)) / (2 * h), form = V * V * (R - RL) / Math.pow(R + RL, 3);
    ok(Math.abs(num - form) <= 1e-6 * Math.max(1, Math.abs(form)), 'slide 1 slope formula at ' + [V, R, RL] + ': ' + num + ' vs ' + form);
  }
  allOn(await tx('derive'), ['iL = VTh/(RTh + RL)', 'pL = VTh² RL/(RTh + RL)²', 'dpL/dRL = VTh²(RTh − RL)/(RTh + RL)³', 'RL = RTh', 'pmax = VTh²/(4RTh)', 'pmax = IN² RTh/4', '12 V, 6 Ω: pmax = 144/24 = 6 W', 'IN = 2 A', '2² × 6/4 = 6 W'], 'slide 1');
  allOn(await tx('curve'), ['pL = 144RL/(6 + RL)²', 'RL RL′ = RTh² = 36 Ω²', '3 Ω and 12 Ω: 5.33 W', '2 Ω and 18 Ω: 4.5 W', 'pL/pmax = 4k/(1 + k)²', '8/9 = 89 %', 'loses only 11 %', '3.33 W at 30 Ω', '6 Ω, 6 W'], 'slide 2');
  /* Slide 3 by hand: open circuit, short circuit, sources off, the 8 Ω load, and the original circuit's efficiency. */
  const vo3 = type1(null), vs3 = type1(0), Rth3 = 6 * 12 / 18 + 4, vL3 = type1(8), i13 = (30 - vL3) / 6, iL3 = vL3 / 12;
  const P3 = [30 * i13, vL3 * 1], R3 = [i13 * i13 * 6, vL3 * vL3 / 12, iL3 * iL3 * 4, iL3 * iL3 * 8];
  ok(near(vo3, 24) && near((30 - vo3) / 6, 1) && near(vo3 / 12, 2) && near(vs3, 12) && near(vs3 / 4, 3) && near(Rth3, 8) && near(vo3 / (vs3 / 4), 8) && near(24 * 24 / 32, 18) && near(9 * 8 / 4, 18) && near(24 / 16, 1.5), 'slide 3 by hand: Voc = 24 V, i1 = 1 A, i2 = 2 A, Isc = 3 A, RTh = 8 Ω both ways, pmax = 18 W, iL = 1.5 A');
  ok(near(vL3, 18) && near(i13, 2) && near(P3[0] + P3[1], 78) && R3.map(Math.round).join() === '24,27,9,18' && near(R3.reduce(function (a, b) { return a + b; }, 0), 78) && pc(R3[3] / 78) === '23.1 %', 'slide 4 by hand: slide 3 with 8 Ω, vx = 18 V, i1 = 2 A, 60 + 18 = 78 W delivered = 24 + 27 + 9 + 18 W absorbed, η = 23.1 %');
  allOn(await tx('type-1'), ['KCL at x: i1 + 1 = i2', '(30 − vx)/6 + 1 = vx/12', 'vx = 24 V', 'VTh = Voc = 24 V', '(30 − vx)/6 + 1 = vx/12 + vx/4', 'vx = 12 V', 'Isc = 12/4 = 3 A, a to b', '6 ∥ 12 = 72/18 = 4 Ω', 'RTh = 4 + 4 = 8 Ω', 'check: 24/3 = 8 Ω', 'load: RL = RTh = 8 Ω', 'pmax = 24²/(4 × 8) = 18 W', 'Norton: 3² × 8/4 = 18 W', 'iL = 24/16 = 1.5 A', 'i1 = 1 A', 'i2 = 2 A', 'iL = 1.5 A, from a down through RL'], 'slide 3');
  /* Slide 4: efficiency of the equivalent, and the 100 % circuit (1 V behind 1 Ω into a, 1 A pushed into a). */
  const vaH = gauss([[1 / 1 + 1 / 1]], [1 / 1 + 1])[0];
  ok(near(6 / 12, 0.5) && f3(pL(12, 6, 18)) === '4.5' && near(18 / 24, 0.75) && f3(pL(12, 6, 54)) === '2.16' && near(54 / 60, 0.9) && near(vaH, 1) && near((1 - vaH) / 1, 0) && near((vaH * vaH / 1) / (vaH * 1), 1) && near(1 + 1 * 1, 2), 'slide 4 by hand: 50 %, 4.5 W at 75 %, 2.16 W at 90 %; the 1 V, 1 Ω, 1 A circuit: VTh = 2 V, RTh = 1 Ω, va = 1 V, no current in its 1 Ω, η = 100 %');
  allOn(await tx('efficiency'), ['ps = VTh iL', 'η = pL/ps', 'η = RL/(RTh + RL)', 'at the match: η = 50 %', 'RL = 18 Ω: 4.5 W at 75 %', 'RL = 54 Ω: 2.16 W at 90 %', 'vx = 18 V', 'i1 = (30 − 18)/6 = 2 A', '30 V × 2 A = 60 W', '18 V × 1 A = 18 W: 78 W in all', 'resistors: 24 + 27 + 9 + 18 = 78 W', 'η = 18/78 = 23.1 %, not 50 %', 'VTh = 2 V', 'RTh = 1 Ω', 'va = 1 V, so no current flows in the 1 Ω', 'η = 100 %'], 'slide 4');
  /* Slide 5 by hand: open circuit, short circuit, the test source, the 4 Ω load. */
  const o5 = type2(24, null, 0), s5 = type2(24, 0, 0), t5 = type2(0, null, 1);
  const vT5 = t5[0] + 1 * 2;
  ok(near(o5[0], 12) && near(o5[1], 1) && near(s5[0], 6) && near(s5[1], 1.5) && near(s5[0] / 2, 3) && near(12 / 3, 4) && near(12 * 4 / 16 + 2, 5) && near(t5[0], 2) && near(vT5, 4) && f3(t5[1]) === '−0.167' && f3(2 * t5[1]) === '−0.333' && near(144 / 16, 9) && near(9 * 4 / 4, 9) && near(12 / 8, 1.5), 'slide 5 by hand: Voc = 12 V, i1 = 1 A; Isc = 3 A, i1 = 1.5 A; RTh = 4 Ω by the ratio and by the test source (vx = 2 V, vT = 4 V, i1 = −0.167 A); the wrong 5 Ω; pmax = 9 W, iL = 1.5 A');
  allOn(await tx('type-2'), ['i1 + 2i1 = vx/4', '3(24 − vx)/12 = vx/4', 'vx = 12 V', 'i1 = (24 − 12)/12 = 1 A', 'VTh = Voc = 12 V', '3i1 = vx/4 + vx/2', 'vx = 6 V', 'i1 = (24 − 6)/12 = 1.5 A', 'Isc = 6/2 = 3 A, a to b', 'Step 3: RTh = 12/3 = 4 Ω', '12 ∥ 4 + 2 = 5 Ω, wrong', 'i1 = −vx/12', '3i1 + 1 = vx/4', 'vx = 2 V', 'vT = 2 + 1 × 2 = 4 V', 'RTh = vT/1 A = 4 Ω', 'i1 = −0.167 A: against its arrow', '2i1 = −0.333 A: it pushes down', 'pmax = 12²/(4 × 4) = 9 W', 'Norton: 3² × 4/4 = 9 W', 'iL = 12/8 = 1.5 A'], 'slide 5');
  /* Slide 6 by hand: 20 V, R_s from 0 to 20 Ω, fixed 10 Ω. */
  let mono = true;
  for (let r = 0; r < 20; r += 0.01) if (pL(20, r + 0.01, 10) >= pL(20, r, 10)) mono = false;
  ok(mono && near(pL(20, 10, 10), 10) && f3(pL(20, 5, 10)) === '17.8' && near(pL(20, 0, 10), 40) && near(20 / 10, 2) && near(10 / 40, 0.25), 'slide 6 by hand: pL falls for every Rs; 10 W, 17.8 W, 40 W; 2 A from the ideal source; matched is a quarter');
  allOn(await tx('fixed-load'), ['pL = Vs² RL/(Rs + RL)²', 'dpL/dRs = −2Vs²RL/(Rs + RL)³', 'Rs = 10 Ω: 10 W', 'Rs = 5 Ω: 17.8 W', '400/10 = 40 W', 'ideal source: it must supply 2 A', 'matched: 10 W, a quarter of 40 W', 'output resistance far below 8 Ω'], 'slide 6');
  /* Lab: defaults, the page's experiments, the edge settings, random sweep. */
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('V') === '1,24,1,12' && s('R') === '0,20,0.5,6' && s('RL') === '0,60,0.5,3'; }), 'lab sliders: V_Th 1–24 V in 1 V steps, R_Th 0–20 Ω in 0.5 Ω steps, R_L 0–60 Ω in 0.5 Ω steps, from 12 V, 6 Ω, 3 Ω');
  const L0 = await labCheck(page, 12, 6, 3, tag + ' defaults', true);
  ok(L0.read.join('|') === 'iL = 1.33 A|vL = 4 V|pL = 5.33 W|pmax = 6 W at 6 Ω|η = 33.3 %|source gives 16 W' && L0.ticks.join() === '2,4,6,8', 'lab defaults ' + JSON.stringify(L0.read) + ' ' + L0.ticks);
  const e1 = [await labCheck(page, 12, 3, 3, tag + ' experiment 1', true), await labCheck(page, 12, 3, 9, tag + ' experiment 1', true), await labCheck(page, 12, 3, 1, tag + ' experiment 1', true)];
  ok(e1[0].read[2] === 'pL = 12 W' && e1[0].read[3] === 'pmax = 12 W at 3 Ω' && e1[1].read[2] === 'pL = 9 W' && e1[2].read[2] === 'pL = 9 W', 'experiment 1 in the lab: 12 W at 3 Ω; 9 W at 9 Ω and at 1 Ω');
  const e2 = await labCheck(page, 24, 6, 6, tag + ' experiment 2', true);
  ok(e2.read[3] === 'pmax = 24 W at 6 Ω' && e2.read[2] === 'pL = 24 W', 'experiment 2 in the lab: 24 W at 6 Ω');
  const e3 = await labCheck(page, 12, 6, 24, tag + ' experiment 3', true);
  ok(e3.read[0] === 'iL = 0.4 A' && e3.read[2] === 'pL = 3.84 W' && e3.read[4] === 'η = 80 %', 'experiment 3 in the lab: 0.4 A, 3.84 W at 80 %');
  const e4 = await labCheck(page, 5, 2, 2, tag + ' experiment 4', true);
  ok(e4.read[2] === 'pL = 3.13 W' && e4.read[4] === 'η = 50 %', 'experiment 4 in the lab: 3.13 W at 50 %');
  const va4b = gauss([[1 / 2 + 1 / 2]], [3 / 2 + 1])[0];   /* KCL at a: (3 − va)/2 + 1 = va/2 with the matched 2 Ω load */
  ok(near(va4b, 2.5) && near((3 - va4b) / 2, 0.25) && near(3 * 0.25 + 2.5 * 1, 3.25) && pc(3.125 / 3.25) === '96.2 %' && near(3 + 1 * 2, 5) && f3(pL(5, 2, 2)) === '3.13', 'experiment 4 by hand: va = 2.5 V, 0.25 A from the 3 V source, 3.25 W delivered, η = 96.2 %');
  ok(near(0.8 * 6 / 0.2, 24) && near(12 / 30, 0.4) && near(pL(12, 6, 24), 3.84) && near(3.84 / 6, 0.64) && near(12 * 12 / 12, 12) && near(pL(12, 3, 9), 9) && near(pL(12, 3, 1), 9) && near(24 * 24 / 24, 24), 'experiments 1 to 3 by hand');
  allOn(await tx('experiments'), ['pmax = 144/12 = 12 W, at 3 Ω.', 'so pL = 9 W at 9 Ω.', 'The partner is RTh2/RL = 9/9 = 1 Ω', 'pmax = 24²/24 = 24 W', 'η = RL/(6 + RL) = 0.8', 'gives RL = 24 Ω.', 'iL = 0.4 A,', 'pL = 3.84 W, which is 64 % of 6 W.', 'VTh = 3 + 1 × 2 = 5 V and', 'the lab shows 3.13 W at η = 50 %.', 'In the original circuit va = 2.5 V', 'η = 3.125/3.25 = 96.2 %, far above 50 %.'], 'experiments\' answers');
  /* the edges: a short, an ideal source, both, near a short, near an open */
  const sh = await labCheck(page, 12, 6, 0, tag + ' short', true);
  ok(/^RL = 0: a short\. iL = VTh\/RTh = 2 A flows, but vL = 0, so pL = 0 and η = 0\. All 24 W heats RTh\.$/.test(sh.warn) && sh.clip, 'lab R_L = 0: the warning, in the warning colour ' + sh.warn);
  const id = await labCheck(page, 12, 0, 3, tag + ' ideal source', true);
  ok(/^RTh = 0: an ideal source has no peak\./.test(id.warn) && id.read[3] === 'pmax: no peak (RTh = 0)' && id.clip && id.pk === 'off', 'lab R_Th = 0: no peak, the warning, no peak marker ' + id.warn);
  const both = await labCheck(page, 12, 0, 0, tag + ' ideal source shorted', true);
  ok(both.short, 'lab R_Th = 0 and R_L = 0: nothing plotted, no values, the warning ' + JSON.stringify(both));
  const ns = await labCheck(page, 12, 10, 1, tag + ' near a short', true);
  ok(/^RL is far below RTh: nearly a short\. Large current, little voltage: pL is only 33\.1 % of pmax, and η = 9\.09 %\.$/.test(ns.warn), 'lab near a short ' + ns.warn);
  const no = await labCheck(page, 12, 2, 60, tag + ' near an open', true);
  ok(/^RL is far above RTh: nearly an open circuit\. η = 96\.8 % is high, but pL is only 12\.5 % of pmax\.$/.test(no.warn), 'lab near an open ' + no.warn);
  let seed = 22;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = 1 + Math.floor(rnd() * 24), R = Math.floor(rnd() * 41) / 2, RL = Math.floor(rnd() * 121) / 2;
    await labSweep(page, V, R, RL, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, 12, 6, 3);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['9', '10', '5', '17.1']), set(['9.1', '−10', '5.08', '17.14']), set(['abc', '', 'x', '1e']), set(['8', '20', '6', '50'])];
  });
  const q3 = gauss([[1 / 4 + 1 / 4]], [20 / 4])[0], R3q = 4 * 4 / 8 + 3, o4 = type2(24, 4, 0), i14 = o4[1], vx4 = o4[0], iL4 = vx4 / 6;
  ok(near(18 * 18 / 36, 9) && near(2 * 2 * 10 / 4, 10) && near(q3 * q3 / (4 * R3q), 5) && pc(iL4 * iL4 * 4 / (24 * i14 + vx4 * 2 * i14)) === '17.1 %', 'exit answers by hand: 9 W, 10 W, 5 W (VTh = 10 V, RTh = 5 Ω), 17.1 % (9 W of 30 + 22.5 W)');
  ok(ex[0][2].join(',') === '9,10,5,17.1' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 9, 10, 5, 17.1 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✗ try again (slide 1)' && ex[1][1][2] === ' ✓' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 1)| ✗ try again (slide 1)| ✗ try again (slide 3)| ✗ try again (slide 4)', 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-25');
  await page.fill('[data-k="e1"]', 'pmax = 12 W, 9 W at 9 Ω and 1 Ω');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C22-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"pmax = 12 W, 9 W at 9 Ω and 1 Ω"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C22-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C22_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Maximum Power Transfer v1\.0\.2 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Three times the match\npmax = 12 W, 9 W at 9 Ω and 1 Ω/.test(txt) && /Experiment 4: Beat 50 %\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C22_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C22-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|pmax = 12 W, 9 W at 9 Ω and 1 Ω|2026-12-25|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C22-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function () { return ['op', 's1', 's2', 's3', 's4', 's5', 's6'].map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent.replace(/\u200b/g, ''); }).join('/'); }); });
  ok(cn.join(' ; ') === '1 The question/2 The model/3 The two ends/4 Two questions ; 1 The current/2 pL/3 Slope zero/4 RL = RTh/5 Norton form/6 A maximum ; 1 The curve/2 Both ends/3 The peak/4 Pairs/5 Broad ; 1 Type 1/2 Step 1: Voc/3 Step 2: Isc/4 Step 3: RTh/5 Load, pmax ; 1 Efficiency/2 At the match/3 Past the peak/4 Two goals/5 The real circuit ; 1 Type 2/2 Step 1: Voc/3 Step 2: Isc/4 Step 3: RTh/5 Test source/6 Load, pmax ; 1 Turn it round/2 Derivative/3 The numbers/4 Which side?/5 Loudspeakers', 'chip names ' + cn.join(' ; '));
}

/** Set the lab by its sliders. */
async function labSet(page, V, R, RL) {
  await page.evaluate(function (o) {
    [['V', o[0]], ['R', o[1]], ['RL', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, R, RL]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const L = g('liveeq'), warn = L.querySelector('.warn');
    return { eq: Array.prototype.map.call(L.children, function (e) { return e.textContent.replace(/\u200b/g, ''); }), blocks: Array.prototype.map.call(L.children, function (e) { return getComputedStyle(e).display; }),
      read: ['lri', 'lrv', 'lrp', 'lrm', 'lre', 'lrs'].map(t), warn: warn ? warn.textContent : '', clip: L.classList.contains('clip'),
      figV: ['lV', 'lR', 'lRL'].map(t), out: ['vV', 'vR', 'vRL'].map(t), vt: ['V', 'R', 'RL'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['V', 'R', 'RL'].map(function (id) { return +g(id).value; }), ticks: ['ly1', 'ly2', 'ly3', 'ly4'].map(t),
      cp: g('lcp').getAttribute('points'), ce: g('lce').getAttribute('points'),
      op: [+g('lop').getAttribute('cx'), +g('lop').getAttribute('cy')], oe: [+g('loe').getAttribute('cx'), +g('loe').getAttribute('cy')],
      pkd: [+g('lpkd').getAttribute('cx'), +g('lpkd').getAttribute('cy')], pkl: ['x1', 'x2', 'y1', 'y2'].map(function (a) { return +g('lpk').getAttribute(a); }),
      label: g('flabplot').getAttribute('aria-label') };
  });
}
/** Check one lab setting against the hand solution: readouts, live lines, warning, curves, markers, axis, sliders. */
async function labCheck(page, V, R, RL, tag, audits) {
  await labSet(page, V, R, RL);
  const L = await labRead(page), h = labHand(V, R, RL), where = tag + ' lab ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  const vtx = function (x, one, many) { return f3(x) + (x === 1 ? one : many); };
  ok(L.figV.join('|') === [V + ' V', f3(R) + ' Ω', f3(RL) + ' Ω'].join('|') && L.out.join('|') === L.figV.join('|'), where + ': figure and slider values ' + L.figV + ' / ' + L.out);
  ok(L.vt.join('|') === [vtx(V, ' volt', ' volts'), vtx(R, ' ohm', ' ohms'), vtx(RL, ' ohm', ' ohms')].join('|'), where + ': slider value texts ' + L.vt);
  ok(L.val.join('|') === [V, R, RL].join('|'), where + ': slider values ' + L.val);
  const X = function (r) { return PX0 + r / RL_MAX * PW; };
  if (!h) {
    L.short = L.read.join('|') === 'iL: no finite value|||||' && L.cp === '' && L.ce === '' && L.ticks.join('') === '' && L.op[0] < 0 && L.oe[0] < 0 && L.pkd[0] < 0 && L.pkl[0] < 0
      && L.eq.length === 1 && L.warn === 'RTh = 0 and RL = 0: an ideal source shorted. The current would be infinite; no real source can do this. Raise RTh or RL.' && L.clip;
    ok(L.short, where + ': an ideal source shorted: no values, nothing plotted, the warning ' + JSON.stringify(L));
  } else {
    ok(L.read.join('|') === h.read.join('|'), where + ': readouts ' + JSON.stringify(L.read) + ' vs ' + JSON.stringify(h.read));
    ok(L.eq.join('|') === h.eq.join('|') && L.blocks.every(function (d) { return d === 'block'; }), where + ': live lines ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
    ok(L.warn === h.warn && L.clip === !!h.warn, where + ': warning ' + L.warn);
    /* the curves, sampled as the page samples them, and the markers on them */
    const pts = [];
    let top = 0;
    for (let k = 0; k <= N_PTS; k++) { const r = R > 0 ? RL_MAX * k / N_PTS : Math.max(RL_MIN_IDEAL, RL_MAX * k / N_PTS), p = V * V * r / ((R + r) * (R + r)); pts.push([r, p]); top = Math.max(top, p); }
    top = niceTop(top);
    const Y = function (p) { return PY0 - p / top * PH; };
    const cp = pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).join(' '), ce = pts.map(function (q) { return X(q[0]).toFixed(1) + ',' + (PY0 - q[0] / (R + q[0]) * PH).toFixed(1); }).join(' ');
    ok(L.cp === cp && L.ce === ce, where + ': the power and efficiency curves, ' + (N_PTS + 1) + ' points each');
    ok(L.ticks.join('|') === [1, 2, 3, 4].map(function (k) { return f3(top * k / 4); }).join('|') && top >= Math.max.apply(null, pts.map(function (q) { return q[1]; })) - 1e-9, where + ': power axis ' + L.ticks);
    ok(Math.abs(L.op[0] - X(RL)) < 0.06 && Math.abs(L.op[1] - Y(h.pL)) < 0.06 && Math.abs(L.oe[0] - X(RL)) < 0.06 && Math.abs(L.oe[1] - (PY0 - h.eta * PH)) < 0.06, where + ': operating point markers ' + L.op + ' ' + L.oe);
    L.pk = R > 0 ? (Math.abs(L.pkd[0] - X(R)) < 0.06 && Math.abs(L.pkd[1] - Y(h.pmax)) < 0.06 && Math.abs(L.pkl[0] - X(R)) < 1e-9 && L.pkl[2] === PY0 && Math.abs(L.pkl[3] - Y(h.pmax)) < 1e-9 ? 'on' : 'wrong') : (L.pkd[0] < 0 && L.pkl[0] < 0 ? 'off' : 'wrong');
    ok(L.pk !== 'wrong', where + ': peak marker and guide ' + L.pkd + ' ' + L.pkl);
    ok(L.label === 'Load power and efficiency against load resistance for the slider values. ' + L.eq.join('; '), where + ': plot label ' + L.label);
  }
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** The printed number of a readout ("iL = 1.23 A", "η = 33.3 %"). */
function pv(s) { return +String(s).replace(/^source gives /, '').replace(/^.*= /, '').replace(/ (V|A|W|%)$/, '').replace(/ W at .*$/, '').replace('−', '-'); }
/** Half a unit in the last of 3 significant figures of x: the rounding of a printed readout. */
function half(x) { return x === 0 ? 5e-13 : 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 2); }
/** One random lab setting checked against the hand solution and the circuit laws on the printed numbers within their
    rounding: v_L = i_L R_L, p_L = v_L i_L, source power = p_L + p_R (p_R = i_L² R_Th) and η = p_L/p_source. */
async function labSweep(page, V, R, RL, tag, audits) {
  const where = tag + ' ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  const L = await labCheck(page, V, R, RL, tag, audits), h = labHand(V, R, RL);
  if (!h) return;
  ok(near(h.vL, h.i * RL) && near(h.pL, h.vL * h.i) && near(h.ps, h.pL + h.pR) && near(h.eta, h.pL / h.ps) && (R === 0 || h.pL <= h.pmax * (1 + 1e-12)), where + ': the identities hold by hand');
  const i = pv(L.read[0]), vL = pv(L.read[1]), p = pv(L.read[2]), eta = pv(L.read[4]) / 100, ps = pv(L.read[5]);
  const ei = half(i), ev = half(vL), ep = half(p), es = half(ps), ee = half(eta * 100) / 100;
  ok(Math.abs(vL - i * RL) <= ev + ei * RL + 1e-9, where + ': printed v_L = i_L R_L within rounding ' + [vL, i, RL]);
  ok(Math.abs(p - vL * i) <= ep + ev * i + ei * vL + ev * ei + 1e-9, where + ': printed p_L = v_L i_L within rounding ' + [p, vL, i]);
  ok(Math.abs(ps - V * i) <= es + V * ei + 1e-9 && Math.abs(ps - p - i * i * R) <= es + ep + (2 * i * ei + ei * ei) * R + 1e-9, where + ': printed source power = V_Th i_L = p_L + p_R within rounding ' + [ps, p, i]);
  if (ps > 0) ok(Math.abs(eta - p / ps) <= ee + (ep * ps + es * p) / (ps * (ps - es)) + 1e-9, where + ': printed η = p_L/p_source within rounding ' + [eta, p, ps]);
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





(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(/\n {2}Version: v1\.0\.2\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C22 · Maximum Power Transfer/.test(html) && /first release/.test(html), 'header comment version, owner line and first release');
  ok(/C22_Maximum_Power_Transfer_v1\.0\.2\.html$/.test(FILE) && /\/Week_10\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-six embedded clips');
  ok(/en-GB-RyanNeural/.test(html), 'header names the voice en-GB-RyanNeural');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop or question mark, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const rawNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(/\bR sub T h\b/.test(rawNotes) && /\bV sub T h\b/.test(rawNotes) && /\bp sub max\b/.test(rawNotes) && /\b[Ee]ye sub L\b/.test(rawNotes) && !/\bp max\b|[ᵢₗₘ₀-₉]|_\{?|\bR_?Th\b/.test(rawNotes), 'the notes write the symbols out ("R sub T h", "V sub T h", "p sub max", "eye sub L"), never as symbols');
  /* The spoken text of every clip (render_clips.py's rules). */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C22_MaxPower")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && /\btimes\b/.test(sv) && !/[×∠℧Ωη−²³∥≪≫→]/.test(sv), 'narration says "times" and the units and symbols in words (no ×, Ω, η, ², minus sign or arrow spoken as a symbol)');
  ok(/\beeta\b/.test(sv) && !/\beta\b/i.test(sv) && /\bvoltidge\b/.test(sv) && !/\bvoltages?\b/i.test(sv) && /terminal ay\b/.test(sv) && !/\bterminal a\b/.test(sv) && /\bThévenin\b/.test(sv), 'spoken respellings: "eeta", "voltidge", "terminal ay"; Thévenin as written');
  ok(!/\bp max\b/.test(sv) && /p sub max/.test(said.s2_5), 'p sub max said in full (clip s2_5 included)');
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
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and the edges, and a sweep of each slider over its range, in every view. */
      const ends = [[1, 0, 0], [24, 0, 0], [12, 0, 0.5], [24, 0, 60], [1, 20, 0], [24, 20, 60], [1, 0.5, 60], [24, 20, 0.5], [12, 6, 0], [12, 0, 3], [12, 10, 1], [12, 2, 60], [12, 6, 6], [1, 0.5, 0.5]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      const RANGES = [[1, 24, 1], [0, 20, 0.5], [0, 60, 0.5]];
      for (let k = 0; k < 3; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2]) { const S = [12, 6, 3]; S[k] = r; await labCheck(page, S[0], S[1], S[2], tag + ' slider ' + k + ' sweep', vw.w === 1366 && Math.round(r * 2) % 4 === 0); }
      await labSet(page, 12, 6, 3);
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
