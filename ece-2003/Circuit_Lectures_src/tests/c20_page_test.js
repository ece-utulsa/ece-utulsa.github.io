/* Developer test of C20 Op-Amp Circuits v1.0.1 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c20_page_test.js <absolute path to the built C20 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head) or a curve, and every figure
   line in the colour and width it should have (getComputedStyle: bright primaries, the wire ink or the ink, never a pale
   grey). The schematic checks of the page's own checker, ported: in every circuit drawing (g.ckt) no wire crossing
   without a junction and no overlapping wires; a dot wherever three or more wire ends or pins meet and nowhere else, dots
   at least 30 apart; no dangling wire end and no unconnected pin; no wire through an element; current arrows at least
   14 from a wire and 12 from an element; + and − inside every source; − above + in every op-amp; rail labels to the right
   of their stubs (away from the inputs); no ground drawn as a text label; at least eight drawings; real subscripts (no
   underscore in SVG text); SVG text at least 13 px. Then: the version in four places, the model text and button (ideal
   op-amp, clipping at exactly ±V_CC, schematic, not to scale), the predict button (25 µV), no Freeze dots button, the
   summary (What we determined, ten points visible, one equation per line, ten key equations, the Previous link to C18
   v1.0.1 in the Week 7 folder and the Next link to C21 v1.0.1 in the Week 10 folder, each resolving to a file), the notation v_n and v_p, the colours
   (voltages blue, currents red, power green, results and rail checks orange; every current equation in a figure red),
   the three types on slide 1 and slides 2 to 6 named by type with steps numbered to match, ℧ or S never used as a unit,
   every number on slides 1 to 6 against hand solutions by an op-amp nodal solver written for this test (ideal nullor,
   finite gain A, and the rail re-solve), one equation per line on every figure, side row result, summary point and
   answer, the lab (defaults; every slider swept over its range; the slider ends; a random sweep of 200 settings against
   the hand solution, linear and clipped, with the readouts, the gain, the rail state, the live lines one equation each,
   the warning colour and plain words when clipped, and the identities KCL at n and v_o = v_n − i R_f on the printed
   numbers within their rounding), the experiments' numbers in the lab, the exit ticket (−0.45, 10, 0.2, 1.5), the
   worksheet (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: every note ends on a full stop; spoken text has no symbol (no subscript digits, Ω, µ, ×, −, ≤, =); symbols
   voiced "v sub n", "eye sub n", "R sub f" and currents never "i sub"; "times" for a product; "voltidge", "kilo ohms",
   "op amp", "seven forty-one", "sub see see", "sub oh" respelled; every player played through with stand-in clips of 2 s
   and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own clip's
   ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot folder, saves the header
   and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line per failure and a summary.
   With NO_REAL_CLIPS set, the real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.0.3';
const TITLE = 'Op-Amp Circuits';
const PREV_HREF = '../Week_07/C18_Mesh_Current_Analysis_v1.0.5.html';   /* published before this lecture */
const NEXT_HREF = '../Week_10/C21_Effective_Values_and_Complex_Power_v1.0.4.html';   /* released with this lecture */
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C20_OpAmp', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const MIN_SVG_PX = 13;                       /* px: smallest schematic text (the briefing) */
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'inverting', 7], ['s3', 'summing', 5], ['s4', 'noninverting', 6], ['s5', 'difference', 7], ['s6', 'cascade', 5]];
const N_CLIPS = 39;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
const A_OL = 2e5;                            /* V/V: the open-loop gain the page uses */
/* Figure colours as the page sets them (rgb): blue, red, green, orange. */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' };
const ORANGE_TEXT = { light: 'rgb(176, 69, 0)', dark: 'rgb(255, 163, 26)' };
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };
const GREEN_TEXT = { light: 'rgb(8, 112, 47)', dark: 'rgb(31, 224, 90)' };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [];
const warns = [];
const TIES = [];                             /* lab settings whose printed value sat on a rounding tie */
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
/** Solve a DC op-amp circuit by nodal analysis. Nodes are names, '0' the reference; kΩ, so currents in mA. Elements:
    ['R', a, b, kohm]; ['V', p, m, volts, name]; ['OA', p, n, o, name, vcc]. gain null: ideal (V(p) = V(n)); a number:
    V(o) = gain (V(p) − V(n)). Op-amps whose output would pass a rail are re-solved held at that rail, until none does.
    Returns { v: node volts, i: branch currents (a source's from p through it to m; an op-amp's out of its output),
    clipped: names }. */
function opSolve(els, gain) {
  const fixed = {};
  for (;;) {
    const nodes = [], br = [];
    els.forEach(function (e) { (e[0] === 'OA' ? e.slice(1, 4) : e.slice(1, 3)).forEach(function (x) { if (x !== '0' && nodes.indexOf(x) < 0) nodes.push(x); }); if (e[0] !== 'R') br.push(e[4]); });
    const N = nodes.length + br.length, M = [], z = [];
    for (let r = 0; r < N; r++) { M.push(new Array(N).fill(0)); z.push(0); }
    const ix = function (x) { return nodes.indexOf(x); };
    const put = function (a, b, g) { if (ix(a) >= 0 && ix(b) >= 0) M[ix(a)][ix(b)] += g; };
    els.forEach(function (e) {
      if (e[0] === 'R') { const g = 1 / e[3]; put(e[1], e[1], g); put(e[2], e[2], g); put(e[1], e[2], -g); put(e[2], e[1], -g); return; }
      const k = nodes.length + br.indexOf(e[4]);
      if (e[0] === 'V') {
        if (ix(e[1]) >= 0) { M[ix(e[1])][k] += 1; M[k][ix(e[1])] += 1; }
        if (ix(e[2]) >= 0) { M[ix(e[2])][k] -= 1; M[k][ix(e[2])] -= 1; }
        z[k] = e[3]; return;
      }
      const p = ix(e[1]), n = ix(e[2]), o = ix(e[3]);
      M[o][k] -= 1;
      if (fixed[e[4]] !== undefined) { M[k][o] = 1; z[k] = fixed[e[4]]; }
      else if (gain === null || gain === undefined) { if (p >= 0) M[k][p] += 1; if (n >= 0) M[k][n] -= 1; }
      else { M[k][o] += 1; if (p >= 0) M[k][p] -= gain; if (n >= 0) M[k][n] += gain; }
    });
    const x = gauss(M, z), v = { 0: 0 }, i = {};
    nodes.forEach(function (nd, k) { v[nd] = x[k]; });
    br.forEach(function (b, k) { i[b] = x[nodes.length + k]; });
    const over = els.filter(function (e) { return e[0] === 'OA' && fixed[e[4]] === undefined && Math.abs(v[e[3]]) > e[5] + 1e-9; });
    if (!over.length) return { v: v, i: i, clipped: Object.keys(fixed) };
    fixed[over[0][4]] = Math.sign(v[over[0][3]]) * over[0][5];
  }
}
/** Slide 2's inverting amplifier (the lab) by the solver: source s, R_in to n, R_f from n to o, + grounded. */
function invHand(vs, Rin, Rf, Vcc, gain) {
  const r = opSolve([['V', 's', '0', vs, 'Vs'], ['R', 's', 'n', Rin], ['R', 'n', 'o', Rf], ['OA', '0', 'n', 'o', 'U', Vcc]], gain);
  return { vn: r.v.n, vo: r.v.o, i: (vs - r.v.n) / Rin, clip: r.clipped.length > 0 };
}
/* Rounding bias of labHand: 0, or ±TIE_NUDGE to see both ways a value that sits on a rounding tie (0.6625 mA) may print. */
let BIAS = 0;
const TIE_NUDGE = 1e-9;
/** x to three significant figures, no trailing zeros, true minus, 0 when tiny (the page's readouts, written again here). */
function s3(x) { if (Math.abs(x) < 5e-13) return '0'; x *= 1 + BIAS; return String(+x.toPrecision(3)).replace('-', '−'); }
/** Whether page string p matches hand string h, where every number in p equals that number in h computed with the
    rounding nudged down or up (a value exactly on a rounding tie may print either way; anything else must match). */
function sameNums(p, lo, hi) {
  const NUM = /\d+(\.\d+)?/g;
  if (p.replace(NUM, '#') !== lo.replace(NUM, '#')) return false;
  const a = p.match(NUM) || [], b = lo.match(NUM) || [], c = hi.match(NUM) || [];
  return a.every(function (x, k) { return x === b[k] || x === c[k]; });
}
/** labHand at both rounding nudges: { lo, hi }. */
function labHand2(vs, Rin, Rf, Vcc) { BIAS = -TIE_NUDGE; const lo = labHand(vs, Rin, Rf, Vcc); BIAS = TIE_NUDGE; const hi = labHand(vs, Rin, Rf, Vcc); BIAS = 0; return { lo: lo, hi: hi }; }
/** x to three significant figures keeping trailing zeros (the page's µV readout). */
function s3z(x) { return x.toPrecision(3).replace('-', '−'); }
/** What the lab should show at a setting, from the hand solution. */
function labHand(vs, Rin, Rf, Vcc) {
  const h = invHand(vs, Rin, Rf, Vcc), ideal = invHand(vs, Rin, Rf, 1e9).vo, fin = invHand(vs, Rin, Rf, 1e9, A_OL);
  const eq = ['KCL at n, in = 0:', 'i = (vs − vn)/Rin = (' + s3(vs) + ' − ' + s3(h.vn) + ')/' + Rin + ' kΩ = ' + s3(h.i) + ' mA',
    'direction: ' + (h.i >= 0 ? 'from the source towards n, then from n towards the output' : 'from n towards the source, and from the output towards n'),
    'vo = vn − i Rf = ' + s3(h.vo) + ' V'];
  if (h.clip) eq.push('in = 0 still:', 'vn = (Rf vs + Rin vo)/(Rin + Rf)', 'vn = (' + Rf + ' × ' + s3(vs) + ' + ' + Rin + ' × (' + s3(h.vo) + '))/' + (Rin + Rf) + ' = ' + s3(h.vn) + ' V',
    'vn ≠ vp: the virtual ground is lost', 'Clipped: vo is held at ' + s3(h.vo) + ' V, not the ideal ' + s3(ideal) + ' V.');
  else eq.push('finite A = 2 × 10⁵:', 'vn = −vo/A = ' + s3z(fin.vn * 1e6) + ' µV, not quite 0');
  return { h: h, ideal: ideal, eq: eq,
    fig: ['vn = ' + s3(h.vn) + ' V', 'i = ' + s3(h.i) + ' mA', 'vo = ' + s3(h.vo) + ' V',
      h.clip ? 'gain vo/vs = ' + s3(h.vo / vs) + ': clipped, not linear' : 'gain vo/vs = −Rf/Rin = ' + s3(-Rf / Rin),
      h.clip ? 'clipped at the ' + (h.vo < 0 ? '−' : '+') + Vcc + ' V rail: ideal ' + s3(ideal) + ' V' : 'linear: |vo| ≤ VCC'] };
}
/* ── in-page audits (as the C13 and C17 tests; the arrowhead size read from its marker, and polarity marks inside elements left out of the label-on-line check) ── */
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
        : /\bwire\b/.test(cls) ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls) + (el.hasAttribute('marker-end') ? ' marker' : ''), s.stroke, sw, Number(s.opacity), el.tagName]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        const mk = document.getElementById((el.getAttribute('marker-end').match(/#([^)]+)/) || [])[1]);
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, u = sw / 2 * (mk ? +mk.getAttribute('markerWidth') / 5 : 1);   /* marker: 10 units, tip at 10, refX 8, width markerWidth·sw */
        const tip = [x2 + 2 * u * ux, y2 + 2 * u * uy], base = [x2 - 8 * u * ux, y2 - 8 * u * uy], h = 5 * u;
        arrows.push({ el: el, a: P(el, x1, y1), b: P(el, x2, y2), tipU: tip, startU: [x1, y1], w: sw * el.getScreenCTM().a,
          tri: [P(el, tip[0], tip[1]), P(el, base[0] - uy * h, base[1] + ux * h), P(el, base[0] + uy * h, base[1] - ux * h)] });
      } else if (kind !== 'grid' && kind !== 'axis' && kind !== 'wire') {
        if (el.tagName === 'path' && !(el.getAttribute('d') || '').trim()) return;
        const n = Math.max(2, Math.ceil(el.getTotalLength() / 2)), pts = [];
        for (let k = 0; k <= n; k++) { const q = el.getPointAtLength(el.getTotalLength() * k / n); pts.push(P(el, q.x, q.y)); }
        curves.push({ el: el, pts: pts, w: sw * el.getScreenCTM().a });
      }
    });
    /* Polarity marks inside an element (g.el: + and − in a source or op-amp) are left out: their font box reaches the element's
       own leads, and their place is checked by the schematic checks. */
    const texts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && t.getBoundingClientRect().width && !t.closest('g.el'); });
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

/** Judge the figure lines of one audit: arrows in a bright primary (5 px lines, at least 3 px for curved arrows, 4 px
    dashed); axes in the ink at 3 px (5 px with an arrowhead, as the page draws them); grid lines in the secondary ink at 1.2 px, opacity .55; wires,
    rail stubs and ground symbols in the wire ink at 2.4 px; the dashed separators in the ink at 1.6 px; every other figure line in a bright
    primary or the ink at 2.4 px or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 5 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire' || /^(rail|gnd)$/.test(name)) ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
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
/** The visible SVG texts of a figure and their fill: [text, fill, the figure's id]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off') || e.classList.contains('away')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill, t.ownerSVGElement.id]; });
}



/* ── schematic topology (the page's checker, section 2, ported) ── */
/** In-page: every g.ckt drawing checked for crossings, overlaps, junction dots, dangling ends, unconnected pins, wires
    through elements, arrows near wires or elements, source and op-amp marks. Returns [[name, problems, counts]]. */
function topology() {
  const segsOf = function (d) {
    const out = []; let x = 0, y = 0;
    const re = /([MHVL])\s*([-\d.,\s]*)/g; let m;
    while ((m = re.exec(d))) {
      const n = (m[2].match(/-?\d+\.?\d*/g) || []).map(Number);
      if (m[1] === 'M') { x = n[0]; y = n[1]; continue; }
      if (m[1] === 'H') n.forEach(function (nx) { out.push([x, y, nx, y]); x = nx; });
      if (m[1] === 'V') n.forEach(function (ny) { out.push([x, y, x, ny]); y = ny; });
      if (m[1] === 'L') for (let j = 0; j < n.length; j += 2) { out.push([x, y, n[j], n[j + 1]]); x = n[j]; y = n[j + 1]; }
    }
    return out;
  };
  const onSeg = function (px, py, s) {
    const e = 0.01;
    if (Math.abs((s[2] - s[0]) * (py - s[1]) - (s[3] - s[1]) * (px - s[0])) > e * Math.max(1, Math.abs(s[2] - s[0]) + Math.abs(s[3] - s[1]))) return false;
    return Math.min(s[0], s[2]) - e <= px && px <= Math.max(s[0], s[2]) + e && Math.min(s[1], s[3]) - e <= py && py <= Math.max(s[1], s[3]) + e;
  };
  const interior = function (px, py, s) { return onSeg(px, py, s) && Math.abs(px - s[0]) + Math.abs(py - s[1]) > 0.01 && Math.abs(px - s[2]) + Math.abs(py - s[3]) > 0.01; };
  const ptsOf = function (s, n) { const o = []; for (let t = 0; t <= n; t++) o.push([s[0] + (s[2] - s[0]) * t / n, s[1] + (s[3] - s[1]) * t / n]); return o; };
  const segDist = function (a, b) { let m = 1e9; const pa = ptsOf(a, 40), pb = ptsOf(b, 40); pa.forEach(function (p) { pb.forEach(function (q) { m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1])); }); }); return m; };
  const side = function (a, b, px, py) { return (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); };
  const inside = function (px, py, bd, margin) {
    const v = bd.slice(1).map(Number);
    if (bd[0] === 'c') return Math.hypot(px - v[0], py - v[1]) < v[2] - margin;
    if (bd[0] === 'b') return v[0] + margin < px && px < v[2] - margin && v[1] + margin < py && py < v[3] - margin;
    if (bd[0] === 't') {
      const P = [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]], s = [0, 1, 2].map(function (i) { return side(P[i], P[(i + 1) % 3], px, py); });
      if (!(s.every(function (x) { return x > 0; }) || s.every(function (x) { return x < 0; }))) return false;
      return Math.min.apply(null, [0, 1, 2].map(function (i) { const a = P[i], b = P[(i + 1) % 3]; return Math.abs(side(a, b, px, py)) / Math.hypot(b[0] - a[0], b[1] - a[1]); })) > margin;
    }
    return false;
  };
  const bodyDist = function (px, py, bd) {
    const v = bd.slice(1).map(Number);
    if (bd[0] === 'c') return Math.max(0, Math.hypot(px - v[0], py - v[1]) - v[2]);
    if (bd[0] === 'b') return Math.hypot(Math.max(v[0] - px, 0, px - v[2]), Math.max(v[1] - py, 0, py - v[3]));
    if (bd[0] === 't') {
      if (inside(px, py, bd, 0)) return 0;
      const P = [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]];
      return Math.min.apply(null, [0, 1, 2].map(function (i) { return segDist([px, py, px, py], [P[i][0], P[i][1], P[(i + 1) % 3][0], P[(i + 1) % 3][1]]); }));
    }
    return 1e9;
  };
  const res = [];
  document.querySelectorAll('g.ckt').forEach(function (ck) {
    const name = ck.getAttribute('data-c'), W = [], pins = [], bodies = [], dots = [], arrows = [], bad = [];
    let srcs = 0, oas = 0;
    ck.querySelectorAll('path').forEach(function (e) { if (e.getAttribute('class') === 'wire') segsOf(e.getAttribute('d')).forEach(function (s) { W.push(s); }); });
    ck.querySelectorAll('g.el').forEach(function (e) {
      const pl = e.getAttribute('data-pins').trim().split(/\s+/).map(function (q) { return q.split(',').map(Number); }), bd = e.getAttribute('data-body').split(',');
      pl.forEach(function (p) { pins.push([p, bd[0]]); }); bodies.push(bd);
      const txts = Array.prototype.map.call(e.querySelectorAll('text'), function (t) { return t.textContent; });
      if (bd[0] === 'c' && +bd[3] > 10) { srcs++; if (txts.indexOf('+') < 0 || txts.indexOf('−') < 0) bad.push('source at ' + bd[1] + ',' + bd[2] + ' lacks + and −'); }
      if (bd[0] === 't') {
        oas++;
        const y = {}; e.querySelectorAll('text').forEach(function (t) { y[t.textContent] = +t.getAttribute('y'); });
        if (y['−'] === undefined || y['+'] === undefined) bad.push('op-amp lacks − and +');
        else if (!(y['−'] < y['+'])) bad.push('op-amp with + on top');
      }
    });
    ck.querySelectorAll('circle').forEach(function (e) { if (/\bjd\b/.test(e.getAttribute('class') || '')) dots.push([+e.getAttribute('cx'), +e.getAttribute('cy')]); });
    ck.querySelectorAll('line').forEach(function (e) { if (/\barr\b/.test(e.getAttribute('class') || '')) arrows.push(['x1', 'y1', 'x2', 'y2'].map(function (a) { return +e.getAttribute(a); })); });
    for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) {
      const a = W[i], b = W[j], ha = a[1] === a[3], hb = b[1] === b[3];
      if (ha !== hb) {
        const h = ha ? a : b, v = ha ? b : a;
        if (Math.min(h[0], h[2]) < v[0] && v[0] < Math.max(h[0], h[2]) && Math.min(v[1], v[3]) < h[1] && h[1] < Math.max(v[1], v[3])) bad.push('crossing at ' + v[0] + ',' + h[1]);
      } else if (ha && hb && a[1] === b[1]) {
        if (Math.min(Math.max(a[0], a[2]), Math.max(b[0], b[2])) - Math.max(Math.min(a[0], a[2]), Math.min(b[0], b[2])) > 0.01) bad.push('overlapping wires at y=' + a[1]);
      } else if (!ha && !hb && a[0] === b[0]) {
        if (Math.min(Math.max(a[1], a[3]), Math.max(b[1], b[3])) - Math.max(Math.min(a[1], a[3]), Math.min(b[1], b[3])) > 0.01) bad.push('overlapping wires at x=' + a[0]);
      }
    }
    const railEnds = [];
    ck.querySelectorAll('path').forEach(function (e) { if (e.getAttribute('class') === 'rail') segsOf(e.getAttribute('d')).forEach(function (s) { railEnds.push([s[2], s[3]]); pins.push([[s[2], s[3]], 'rail']); }); });
    const key = function (p) { return p[0] + ',' + p[1]; }, pts = {};
    W.forEach(function (s) { pts[key([s[0], s[1]])] = [s[0], s[1]]; pts[key([s[2], s[3]])] = [s[2], s[3]]; });
    pins.forEach(function (q) { pts[key(q[0])] = q[0]; });
    const deg = {};
    Object.keys(pts).forEach(function (k) {
      const p = pts[k];
      let d = 0;
      W.forEach(function (s) { d += (Math.abs(s[0] - p[0]) + Math.abs(s[1] - p[1]) < 0.01) + (Math.abs(s[2] - p[0]) + Math.abs(s[3] - p[1]) < 0.01) + 2 * interior(p[0], p[1], s); });
      const pn = pins.filter(function (q) { return Math.abs(q[0][0] - p[0]) + Math.abs(q[0][1] - p[1]) < 0.01; }).length;
      deg[k] = [d, pn];
      const dot = dots.some(function (q) { return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) < 0.01; });
      if (d + pn >= 3 && !dot) bad.push('junction without a dot at ' + k);
      if (d >= 1 && d + pn < 2) bad.push('dangling wire end at ' + k);
    });
    dots.forEach(function (q, i) {
      const dd = deg[key(q)] || [0, 0];
      if (dd[0] + dd[1] < 3) bad.push('dot where fewer than three meet at ' + key(q));
      for (let j = i + 1; j < dots.length; j++) if (Math.hypot(q[0] - dots[j][0], q[1] - dots[j][1]) < 30) bad.push('dots closer than 30 at ' + key(q) + ' and ' + key(dots[j]));
    });
    pins.forEach(function (q) {
      if (railEnds.some(function (r) { return r[0] === q[0][0] && r[1] === q[0][1]; })) return;
      const dd = deg[key(q[0])];
      if (dd[0] + dd[1] < 2) bad.push('unconnected pin at ' + key(q[0]));
    });
    W.forEach(function (s) {
      const n = Math.max(1, Math.floor(Math.max(Math.abs(s[2] - s[0]), Math.abs(s[3] - s[1]))));
      for (let t = 0; t <= n; t++) {
        const px = s[0] + (s[2] - s[0]) * t / n, py = s[1] + (s[3] - s[1]) * t / n;
        const hit = bodies.find(function (bd) {
          if (bd[0] === 'c' && +bd[3] < 10 && [[s[0], s[1]], [s[2], s[3]]].some(function (e) { return Math.abs(+bd[1] - e[0]) + Math.abs(+bd[2] - e[1]) < 0.01; })) return false;
          return inside(px, py, bd, 1.5);
        });
        if (hit) { bad.push('wire through an element (' + hit[0] + ') at ' + px.toFixed(0) + ',' + py.toFixed(0)); break; }
      }
    });
    arrows.forEach(function (a) {
      const L = Math.hypot(a[2] - a[0], a[3] - a[1]), ux = (a[2] - a[0]) / L, uy = (a[3] - a[1]) / L, sh = [a[0], a[1], a[2] + 5 * ux, a[3] + 5 * uy];
      const dw = Math.min.apply(null, W.map(function (s) { return segDist(sh, s); }).concat([1e9]));
      let db = 1e9;
      for (let t = 0; t <= 20; t++) bodies.forEach(function (bd) { db = Math.min(db, bodyDist(sh[0] + (sh[2] - sh[0]) * t / 20, sh[1] + (sh[3] - sh[1]) * t / 20, bd)); });
      if (dw < 14) bad.push('arrow ' + a + ' within ' + dw.toFixed(1) + ' of a wire');
      if (db < 12) bad.push('arrow ' + a + ' within ' + db.toFixed(1) + ' of an element');
    });
    res.push([name, bad, [W.length, dots.length, arrows.length, srcs, oas]]);
  });
  return res;
}

/** Every visible SVG text's computed font size, in px of the figure's own units (the size the drawing sets), with its text. */
function svgSizes() {
  const out = [];
  document.querySelectorAll('main svg text, main svg tspan').forEach(function (t) {
    if (!t.textContent.replace(/\u200b/g, '').trim()) return;
    let px = parseFloat(getComputedStyle(t).fontSize);
    out.push([t.textContent.replace(/\u200b/g, '').trim().slice(0, 30), px, (t.closest('section') || {}).id]);
  });
  return out;
}

/** The colours in one theme: voltages blue, currents red, power green, results orange; every current equation red. */
async function colourChecks(page, tag, theme) {
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  /* The texts of every figure at every stage (a part that leaves again is read at its own stage). */
  const all = [], byFig = {};
  for (const pl of PLAYERS) {
    for (let k = 0; k < pl[2]; k++) {
      await goStage(page, pl[0], k);
      (await page.evaluate(textsRead, '#' + pl[1] + ' svg')).forEach(function (q) {
        const fig = q[2];
        if (!all.some(function (a) { return a[0] === fig && a[1] === q[0] && a[2] === q[1]; })) all.push([fig, q[0], q[1]]);
        (byFig[fig] = byFig[fig] || []).push([q[0], q[1]]);
      });
    }
  }
  /* Every current equation in a figure (i, i_x or i_L on the left of =) is red. */
  const cur = all.filter(function (q) { return /^(Step \d: )?i[a-zA-Z0-9]{0,3} = /.test(q[1]) && !/^in = ip/.test(q[1]); });
  ok(cur.length >= 20 && cur.every(function (q) { return q[2] === RED_TEXT[theme]; }), tag + ': every current equation in a figure red (' + cur.length + ') ' + JSON.stringify(cur.filter(function (q) { return q[2] !== RED_TEXT[theme]; }).slice(0, 4)));
  /* Voltage equations blue (derivation) or orange (result). */
  const volt = all.filter(function (q) { return /^(Step \d: )?v[a-zA-Z0-9]{0,3} = .* V$/.test(q[1]); });
  ok(volt.length >= 15 && volt.every(function (q) { return q[2] === BLUE[theme] || q[2] === ORANGE_TEXT[theme]; }), tag + ': every voltage equation blue (derivation) or orange (result) (' + volt.length + ') ' + JSON.stringify(volt.filter(function (q) { return q[2] !== BLUE[theme] && q[2] !== ORANGE_TEXT[theme]; }).slice(0, 4)));
  colours(byFig.f2, [['i = 0.625 mA', RED_TEXT], ['past the rail: vo = −12 V', ORANGE_TEXT], ['vn = 0.5 V: not a virtual ground', ORANGE_TEXT], ['0.5 V', ORANGE_TEXT], ['i = 0.2 mA', RED_TEXT]], 'slide 2');
  colours(byFig.f3, [['vo = −2.5 V', ORANGE_TEXT], ['ia = 1/30 kΩ = 33.33 µA', RED_TEXT], ['KCL, in = 0:', RED_TEXT], ['if = ia + ib + ic', RED_TEXT]], 'slide 3');
  colours(byFig.f4, [['vo = 6 V', ORANGE_TEXT], ['vp = 3 × 20/30 = 2 V', BLUE], ['i = 2 V/5 kΩ = 0.4 mA', RED_TEXT]], 'slide 4');
  colours(byFig.f6, [['i1 = 0.5 V/10 kΩ = 50 µA', RED_TEXT], ['if2 = −100 µA + 50 µA = −50 µA', RED_TEXT]], 'slide 6');
  /* Legends: voltage blue, current red in every slide; power green in the opening. */
  const keys = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.key'), function (k) { return Array.prototype.map.call(k.querySelectorAll('span'), function (s) { return [s.textContent, getComputedStyle(s, '::before').backgroundColor || '', s.className]; }); }); });
  ok(keys.length === 8 && keys.every(function (k) { return k[0][0] === 'voltage' && /k-blue/.test(k[0][2]) && k[1][0] === 'current' && /k-pur/.test(k[1][2]); }) && keys[0][2][0] === 'power' && /k-in/.test(keys[0][2][2]), tag + ': legends (voltage blue, current red, power green in the opening) ' + JSON.stringify(keys.map(function (k) { return k.map(function (s) { return s[0] + ' ' + s[2]; }); })));
}

/** Model and buttons, summary, notation, figures and numbers against hand solutions, the lab, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 1 && /^Ideal op-amp, DC, linear resistors\./.test(model[0]) && /clip at exactly ±VCC/.test(model[0]) && /Figures are schematic, not to scale\./.test(model[0]) && /a negative value flows against its arrow/.test(model[0]), 'model text (the page\'s): ' + model[0]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^25 µV\. vp − vn = 5 V\/\(2 × 105\) = 25 µV/.test(a.textContent); }), 'predict button');
  ok(near(5 / A_OL * 1e6, 25), 'predict by hand: 5 V/(2 × 10⁵) = 25 µV');
  ok(await page.evaluate(function () { return !document.getElementById('motion') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table.keq');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return [r.cells[0].querySelectorAll('math').length, r.cells[1].textContent]; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }),
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3.join('|') === 'What we determined|Key equations|Exit ticket' && sum.n === 10 && sum.vis, 'summary: What we determined, ten points visible ' + JSON.stringify([sum.h3, sum.n]));
  ok(sum.heads.join('|') === 'The device:|Two ideal rules:|Open loop:|Where the power comes from:|Type 1, input at −:|Type 2, input at +:|Type 3, both inputs or two op-amps:|Difference amplifier:|Currents:|Always check the rails:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.length === 10 && sum.keq.every(function (r) { return r[0] === 1; }) && sum.keq.map(function (r) { return r[1]; }).join('|') === 'slide 1, open loop|slide 1, always|slide 1, negative feedback, inside the rails|slide 2, inverting|slide 3, summing|slide 4, non-inverting|slide 5, balanced difference|slide 2, inverting, clipped|slide 2, finite gain, + grounded|every slide: the rail check', 'summary key equations, one per row: ' + JSON.stringify(sum.keq));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'C18 Mesh-Current Analysis' && /^Previous: C18 Mesh-Current Analysis \(Week 7\)\./.test(sum.links[0][2]) && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C21 Effective Values and Complex Power' && /Next: C21 Effective Values and Complex Power \(Week 10; Week 9 is spring break\)\.$/.test(sum.links[1][2]), 'summary Previous link to C18 v1.0.1 (Week 7) and Next link to C21 v1.0.1 (Week 10) ' + JSON.stringify(sum.links));
  [PREV_HREF, NEXT_HREF].forEach(function (h) { ok(fs.existsSync(path.resolve(path.dirname(FILE), h)), 'summary link resolves to a file: ' + h); });
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  /* Notation, units, model statement. */
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  ok(!/siemens|\d ?S\b|℧/.test(ph), 'no conductance unit on the page (no S, siemens or ℧ needed in C20)');
  ok(/\bvn\b/.test(ph) && /\bvp\b/.test(ph) && !/\bv[-+]\b|v<sub>[-+]/.test(ph), 'input voltages written vn and vp (never v−, v+)');
  ok(/Ideal op-amp/.test(ph) && /schematic, not to scale/i.test(ph) && /clip at exactly ±VCC/.test(ph), 'the model is stated: ideal op-amp, clipping at exactly ±VCC, schematic not to scale');
  ok(await page.evaluate(function () { return !document.querySelector('.wv'); }), 'no time waves on the page (DC only)');
  /* One equation per line: math blocks, figure labels, side-panel results, summary points, experiment answers. */
  const per = await page.evaluate(function () {
    /* lines split at <br> (brL) and the equations a line holds (eqc): parts between commas, semicolons and ": " with =, ≤, ≥ or ≠ */
    const brL = function (el) {
      const out = [''];
      const walk = function (n) { n.childNodes.forEach(function (c) { if (c.nodeName === 'BR' || c.nodeName.toLowerCase() === 'math') out.push(''); else if (c.nodeType === 3) out[out.length - 1] += c.textContent; else walk(c); }); };
      walk(el);
      return out.map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    };
    const eqc = function (x) { return x.split(/[,;]|: /).filter(function (q) { return /[=≤≥≠]/.test(q); }).length; };
    const bad = [];
    document.querySelectorAll('main svg text').forEach(function (t) { const x = t.textContent.replace(/\u200b/g, ''); if (eqc(x) > 1) bad.push('svg: ' + x); });
    document.querySelectorAll('#summary ul.sum li, #experiments details p').forEach(function (p) { brL(p).forEach(function (x) { if (eqc(x) > 1) bad.push('text: ' + x); }); });
    document.querySelectorAll('.row small').forEach(function (p) { const head = p.parentNode.querySelector('b').textContent; if (/^The circuit$/.test(head)) return; brL(p).forEach(function (x) { if (eqc(x) > 1) bad.push(head + ': ' + x); }); });
    return bad;
  });
  ok(!per.length, 'one equation per line on figures, side rows, summary and answers ' + JSON.stringify(per));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Types and steps. */
  const heads = await page.evaluate(function () { return ['inverting', 'summing', 'noninverting', 'difference', 'cascade'].map(function (id) { return document.querySelector('#' + id + ' h2').textContent; }); });
  ok(heads.every(function (h, k) { return h.indexOf(['Type 1', 'Type 1', 'Type 2', 'Type 3', 'Type 3'][k]) === 0; }), 'slides 2 to 6 named by type ' + heads.join('|'));
  allOn(await tx('slide-1'), ['in = ip = 0', 'vn = vp', '75 µV'], 'slide 1');
  const steps = await page.evaluate(function () { return ['inverting', 'summing', 'noninverting', 'difference', 'cascade'].map(function (id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .row b'), function (b) { const m = b.textContent.match(/Steps? (\d)(?: and (\d))?/); return m ? m[1] + (m[2] || '') : ''; }).filter(Boolean).join(''); }); });
  ok(steps.join(' ') === '1234 1234 123 1234 1234', 'slides 2 to 6 number their steps (1 the rules, 2 KCL at n, 3 solve, 4 the rails; slide 4 names its rail check without the number, as the page does) ' + steps.join(' '));
  /* Slides 1 to 6 by hand. */
  ok(near(15 / A_OL * 1e6, 75), 'slide 1 by hand: 15/(2 × 10⁵) = 75 µV');
  const s2 = invHand(0.8, 4, 20, 12), s2A = invHand(0.8, 4, 20, 1e9, A_OL), s2c = invHand(3, 4, 20, 12);
  ok(near(s2.vn, 0) && near(s2.i, 0.2) && near(s2.vo, -4) && !s2.clip && s2A.vo.toFixed(5) === '-3.99988' && (s2A.vn * 1e6).toFixed(1) === '20.0'
    && invHand(1, 4, 20, 1e9, 1e5).vo.toFixed(4) === '-4.9997' && invHand(1, 4, 20, 1e9, 1e6).vo.toFixed(5) === '-4.99997' && s2c.clip && near(s2c.vo, -12) && near(s2c.vn, 0.5) && near(s2c.i, 0.625)
    && !invHand(2.4, 4, 20, 12).clip && invHand(2.5, 4, 20, 12).clip, 'slide 2 by hand: 0.2 mA, −4 V, linear to 2.4 V; finite A −3.99988 V, 20.0 µV, gains −4.9997 and −4.99997; at 3 V −12 V, 0.5 V, 0.625 mA');
  allOn(await tx('inverting'), ['i = 0.2 mA', 'vo = −4 V', '|vs| ≤ 2.4 V', 'vo = −3.99988 V', 'vn = 20.0 µV', 'G = −4.9997', 'G = −4.99997', 'ideal vo = −15 V', 'past the rail: vo = −12 V', 'vn = 0.5 V: not a virtual ground', 'i = (3 − 0.5)/4 kΩ = 0.625 mA', '0.75 mA'], 'slide 2');
  const sm = opSolve([['V', 'a', '0', 1, 'Va'], ['R', 'a', 'n', 30], ['V', 'b', '0', 0.5, 'Vb'], ['R', 'b', 'n', 20], ['V', 'c', '0', -0.2, 'Vc'], ['R', 'c', 'n', 12], ['R', 'n', 'o', 60], ['OA', '0', 'n', 'o', 'U', 15]]);
  ok(near(sm.v.o, -2.5) && (1 / 30 * 1e3).toFixed(2) === '33.33' && (-0.2 / 12 * 1e3).toFixed(2) === '-16.67' && ((sm.v.n - sm.v.o) / 60 * 1e3).toFixed(2) === '41.67'
    && near((-15 + 60 * (1 / 30 + 0.5 / 20)) / (-60 / 12), 2.3) && near((15 + 60 * (1 / 30 + 0.5 / 20)) / (-60 / 12), -3.7), 'slide 3 by hand: 33.33 + 25.00 − 16.67 = 41.67 µA, −2.5 V; v_c from −3.7 V to 2.3 V');
  allOn(await tx('summing'), ['ia = 1/30 kΩ = 33.33 µA', 'ib = 0.5/20 kΩ = 25.00 µA', 'ic = −0.2/12 kΩ = −16.67 µA', 'if = 41.67 µA', 'vo = −2.5 V', 'vc = 2.3 V', 'vc = −3.7 V'], 'slide 3');
  const ni = opSolve([['V', 's', '0', 3, 'Vs'], ['R', 's', 'p', 10], ['R', 'p', '0', 20], ['R', 'n', '0', 5], ['R', 'n', 'o', 10], ['OA', 'p', 'n', 'o', 'U', 15]]);
  const fl = opSolve([['V', 's', '0', 5, 'Vs'], ['R', 's', 'p', 10], ['OA', 'p', 'o', 'o', 'U', 15], ['R', 'o', '0', 10]]);
  ok(near(ni.v.p, 2) && near(-ni.i.Vs, 0.1) && near(ni.v.n / 5, 0.4) && near(ni.v.o, 6) && near(fl.v.o, 5) && near(fl.i.U, 0.5) && near(fl.i.Vs, 0) && near(5 * 10 / 20, 2.5), 'slide 4 by hand: v_p = 2 V, 0.1 mA, 0.4 mA, 6 V; follower 5 V, 0.5 mA, none from the source; direct 2.5 V');
  allOn(await tx('noninverting'), ['i1 = 3 V/30 kΩ = 0.1 mA', 'vp = 3 × 20/30 = 2 V', '2 V behind 6.67 kΩ', 'i = 2 V/5 kΩ = 0.4 mA', 'vo = 6 V', 'vL = 5 × 10/(10 + 10) = 2.5 V', 'iL = 0.25 mA', 'iL = 0.5 mA'], 'slide 4');
  const dif = function (va, vb, R3, R4) { return opSolve([['V', 'a', '0', va, 'Va'], ['V', 'b', '0', vb, 'Vb'], ['R', 'a', 'n', 10], ['R', 'n', 'o', 40], ['R', 'b', 'p', R3], ['R', 'p', '0', R4], ['OA', 'p', 'n', 'o', 'U', 15]]); };
  const d0 = dif(1, 1.5, 10, 40), dc = dif(1, 1, 10, 40), du = dif(1, 1.5, 20, 30), duc = dif(1, 1, 20, 30);
  ok(near(d0.v.p, 1.2) && near((1 - d0.v.n) / 10 * 1e3, -20) && near(d0.v.o, 2) && near(dc.v.p, 0.8) && near(dc.v.o, 0) && near(du.v.p, 0.9) && near(du.v.o, 0.5) && near(duc.v.p, 0.6) && near(duc.v.o, -1), 'slide 5 by hand: 1.2 V, −20 µA, 2 V; common mode 0.8 V, 0 V; unbalanced 0.9 V, 0.5 V; 0.6 V, −1 V');
  allOn(await tx('difference'), ['i3 = 1.5 V/50 kΩ = 30 µA', 'vp = 1.5 × 40/50 = 1.2 V', 'i1 = (1 − 1.2)/10 kΩ = −20 µA', 'vp = 1 × 40/50 = 0.8 V', 'vp = 1.5 × 30/50 = 0.9 V', 'vp = 1 × 30/50 = 0.6 V'], 'slide 5');
  const two = [['V', 's', '0', 0.5, 'Vs'], ['R', 's', 'n1', 10], ['R', 'n1', 'o1', 30], ['OA', '0', 'n1', 'o1', 'U1', 15], ['R', 'o1', 'n2', 15], ['R', 's', 'n2', 10], ['R', 'n2', 'o2', 30], ['OA', '0', 'n2', 'o2', 'U2', 15]];
  const c2 = opSolve(two), c2A = opSolve(two, A_OL);
  ok(near(c2.v.o1, -1.5) && near(c2.v.o2, 1.5) && near((c2.v.o1 - c2.v.n2) / 15 * 1e3, -100) && near((c2.v.n2 - c2.v.o2) / 30 * 1e3, -50) && near(-c2.i.U1 * 1e3, 150) && (c2A.v.n1 * 1e6).toFixed(1) === '7.5' && (c2A.v.n2 * 1e6).toFixed(1) === '-7.5', 'slide 6 by hand: −1.5 V and +1.5 V, −100 µA, −50 µA, op-amp 1 sinks 150 µA, finite A ±7.5 µV');
  allOn(await tx('cascade'), ['i1 = 0.5 V/10 kΩ = 50 µA', 'i2 = (vo1 − 0)/15 kΩ = −100 µA', 'if2 = −100 µA + 50 µA = −50 µA', 'sinks 150 µA', 'vn1 = 7.5 µV', 'vn2 = −7.5 µV'], 'slide 6');
  /* Lab: defaults, sliders, the experiments, a random sweep (linear and clipped). */
  await labSet(page, 0.8, 4, 20, 12);
  const L0 = await labRead(page);
  ok(L0.fig.join('|') === 'vn = 0 V|i = 0.2 mA|vo = −4 V|gain vo/vs = −Rf/Rin = −5|linear: |vo| ≤ VCC' && L0.eq.join('|') === 'KCL at n, in = 0:|i = (vs − vn)/Rin = (0.8 − 0)/4 kΩ = 0.2 mA|direction: from the source towards n, then from n towards the output|vo = vn − i Rf = −4 V|finite A = 2 × 10⁵:|vn = −vo/A = 20.0 µV, not quite 0' && !L0.clip, 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('vs') === '-5,5,0.1,0.8' && s('Rin') === '1,20,1,4' && s('Rf') === '1,60,1,20' && s('Vcc') === '5,15,1,12'; }), 'lab sliders: v_s −5 to 5 V in 0.1 V steps, R_in 1–20 kΩ, R_f 1–60 kΩ, V_CC 5–15 V');
  const e1a = await labCheck(page, 1.6, 5, 30, 10, tag + ' experiment 1', true), e1b = await labCheck(page, 1.7, 5, 30, 10, tag + ' experiment 1', true);
  ok(e1a.fig[2] === 'vo = −9.6 V' && !e1a.clip && e1b.clip && e1b.fig[0] === 'vn = 0.0286 V' && e1b.fig[2] === 'vo = −10 V', 'experiment 1 in the lab: −9.6 V at 1.6 V; clipped at −10 V with v_n = 0.0286 V at 1.7 V');
  const e2 = await labCheck(page, -3, 2, 6, 6, tag + ' experiment 2', true);
  ok(e2.clip && e2.fig[2] === 'vo = 6 V' && e2.fig[0] === 'vn = −0.75 V' && e2.fig[1] === 'i = −1.13 mA' && /from n towards the source/.test(e2.eq[2]), 'experiment 2 in the lab: +6 V, −0.75 V, −1.13 mA from n towards the source ' + JSON.stringify(e2.fig));
  const e3 = await labCheck(page, -2, 4, 20, 12, tag + ' experiment 3', true);
  ok(!e3.clip && e3.fig[2] === 'vo = 10 V' && e3.fig[1] === 'i = −0.5 mA', 'experiment 3 in the lab: +10 V, −0.5 mA');
  const e4a = await labCheck(page, 2, 5, 15, 9, tag + ' experiment 4', true), e4b = await labCheck(page, 3.5, 5, 15, 9, tag + ' experiment 4', true);
  ok(e4a.fig[2] === 'vo = −6 V' && e4a.fig[0] === 'vn = 0 V' && e4b.clip && e4b.fig[2] === 'vo = −9 V' && e4b.fig[0] === 'vn = 0.375 V', 'experiment 4 in the lab: −6 V, 0 V; −9 V clipped, 0.375 V');
  const c3 = await labCheck(page, 3, 4, 20, 12, tag + ' slide 2 past the rail', true);
  ok(c3.clip && c3.eq[c3.eq.length - 1] === 'Clipped: vo is held at −12 V, not the ideal −15 V.' && c3.warnCol === ORANGE_TEXT.light && c3.border === BRIGHT.light[3], 'lab clipped at 3 V: the page\'s words and the warning colour ' + JSON.stringify(c3));
  allOn(await tx('experiments'), ['|vs| ≤ 1.67 V', '(1.6 V gives −9.6 V)', 'vn = (30 × 1.7 − 5 × 10)/35 = 0.0286 V', 'vn = (6 × (−3) + 2 × 6)/8 = −0.75 V', '= −1.13 mA', 'i = −2/4 kΩ = −0.5 mA', 'vn = (15 × 3.5 − 5 × 9)/20 = 0.375 V'], 'experiments\' answers');
  let seed = 31, nClip = 0;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const vs = Math.round(rnd() * 100 - 50) / 10, Rin = 1 + Math.floor(rnd() * 20), Rf = 1 + Math.floor(rnd() * 60), Vcc = 5 + Math.floor(rnd() * 11);
    if ((await labSweep(page, vs, Rin, Rf, Vcc, tag + ' sweep', n % 20 === 0)).clip) nClip++;
  }
  ok(nClip > 20 && nClip < SWEEP_N - 20, 'the random sweep covers linear and clipped settings: ' + nClip + ' of ' + SWEEP_N + ' clipped');
  await labSet(page, 0.8, 4, 20, 12);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['−0.45', '10', '0.2', '1.5']), set(['-0.46', '12', '0.21', '1.52']), set(['abc', '', 'x', '1e']), set(['0', '12', '1', '6'])];
  });
  const q1 = invHand(-1.5, 2, 18, 9), q2 = opSolve([['V', 's', '0', 3, 'Vs'], ['R', 'n', '0', 4], ['R', 'n', 'o', 12], ['OA', 's', 'n', 'o', 'U', 10]]);
  const q3 = opSolve([['V', 'a', '0', 0.3, 'Va'], ['R', 'a', 'n', 10], ['V', 'b', '0', -0.2, 'Vb'], ['R', 'b', 'n', 5], ['R', 'n', 'o', 20], ['OA', '0', 'n', 'o', 'U', 15]]);
  ok(q1.clip && near(q1.vn, -0.45) && near(q2.v.o, 10) && q2.clipped.length === 1 && near(q3.v.o, 0.2) && near(3 * (2.5 - 2), 1.5), 'exit answers by hand: −0.45 V (clipped at +9 V), 10 V (clipped), 0.2 V, 1.5 V');
  ok(ex[0][2].join(',') === '-0.45,10,0.2,1.5' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers −0.45, 10, 0.2, 1.5 all right (true minus accepted) ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '1 of 4 right.' && ex[1][1][0] === ' ✗ see slide 2 (past the rail)' && ex[1][1][1] === ' ✗ see slide 4 (rails: slide 2)' && ex[1][1][2] === ' ✗ see slide 3' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance (1.52 for 1.5 right; −0.46 for −0.45 and 0.21 for 0.2 wrong) and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ see slide 2 (past the rail)| ✗ see slide 4 (rails: slide 2)| ✗ see slide 3| ✗ see slide 5', 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-25');
  await page.fill('[data-k="e1"]', 'edge 1.67 V, vn = 0.0286 V');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C20-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"edge 1.67 V, vn = 0.0286 V"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C20-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C20_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Op-Amp Circuits v1\.0\.3 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Find the edge\nedge 1\.67 V, vn = 0\.0286 V/.test(txt) && /Experiment 4: Your turn\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C20_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C20-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|edge 1.67 V, vn = 0.0286 V|2026-12-25|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C20-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function () { return ['op', 's1', 's2', 's3', 's4', 's5', 's6'].map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent; }).join('/'); }); });
  ok(cn.join(' ; ') === '1 The device/2 The supplies/3 Rails/4 This lecture ; 1 The symbol/2 Open loop: 75 µV/3 in = ip = 0/4 vn = vp/5 Three types ; 1 Type 1/2 Step 1: vn = 0/3 Step 2: KCL at n/4 Step 3: vo/5 Step 4: rails/6 Finite gain/7 Past the rail ; 1 Type 1, three inputs/2 Step 1: vn = 0/3 Step 2: currents/4 KCL, Step 3/5 Step 4: rails ; 1 Type 2/2 Step 1: vp/3 Steps 2, 3: KCL at n/4 vo, rails/5 Follower/6 Loading ; 1 Type 3/2 Step 1: vp/3 Steps 2, 3: KCL at n/4 Step 4: rails/5 In symbols/6 Common mode/7 Unbalanced ; 1 Type 3, two op-amps/2 Steps 1, 2: rules/3 KCL at n1/4 KCL at n2/5 Step 4: rails', 'chip names as on the page ' + cn.join(' ; '));
}

/** Set the lab by its sliders. */
async function labSet(page, vs, Rin, Rf, Vcc) {
  await page.evaluate(function (o) {
    [['vs', o[0]], ['Rin', o[1]], ['Rf', o[2]], ['Vcc', o[3]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [vs, Rin, Rf, Vcc]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const live = g('liveeq');
    return { eq: Array.prototype.map.call(live.children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(live.children, function (e) { return getComputedStyle(e).display; }),
      cls: Array.prototype.map.call(live.children, function (e) { return e.className; }),
      fig: ['lrn', 'lri', 'lro', 'lrg', 'lwarn'].map(t), figV: ['lvs', 'lRin', 'lRf', 'lVp', 'lVn'].map(t),
      fill: ['lrn', 'lri', 'lro', 'lrg', 'lwarn'].map(function (id) { return getComputedStyle(g(id)).fill; }),
      out: ['vvs', 'vRin', 'vRf', 'vVcc'].map(t), vt: ['vs', 'Rin', 'Rf', 'Vcc'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['vs', 'Rin', 'Rf', 'Vcc'].map(function (id) { return +g(id).value; }),
      clip: live.classList.contains('clip'), border: getComputedStyle(live).borderLeftColor,
      warnCol: live.querySelector('.warn') ? getComputedStyle(live.querySelector('.warn')).color : '',
      label: g('flab').getAttribute('aria-label'), subs: Array.prototype.map.call(live.querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
/** The printed number of a readout ("vn = 1.23 V", "i = −0.5 mA"). */
function pv(s) { return +String(s).replace(/^.*= /, '').replace(/ (V|mA)$/, '').replace('−', '-'); }
/** Check one lab setting against the hand solution: readouts, colours, live lines, warning, slider readouts. */
async function labCheck(page, vs, Rin, Rf, Vcc, tag, audits) {
  await labSet(page, vs, Rin, Rf, Vcc);
  const L = await labRead(page), H = labHand(vs, Rin, Rf, Vcc), where = tag + ' lab ' + vs + ' V ' + Rin + ' kΩ ' + Rf + ' kΩ ±' + Vcc + ' V';
  const theme = await page.evaluate(function () { return document.documentElement.dataset.theme; });
  ok(L.blocks.every(function (d) { return d === 'block'; }) && L.eq.length === (H.h.clip ? 9 : 6), where + ': live lines, one each ' + JSON.stringify(L.blocks));
  const H2 = labHand2(vs, Rin, Rf, Vcc);
  ok(L.eq.length === H.eq.length && L.eq.every(function (e, k) { return sameNums(e, H2.lo.eq[k], H2.hi.eq[k]); }), where + ': live lines ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(H.eq));
  ok(L.fig.every(function (e, k) { return sameNums(e, H2.lo.fig[k], H2.hi.fig[k]); }), where + ': figure readouts ' + JSON.stringify(L.fig) + ' vs ' + JSON.stringify(H.fig));
  if (L.eq.join('|') !== H.eq.join('|')) TIES.push(where);
  ok(L.clip === H.h.clip, where + ': clipped state ' + L.clip);
  const want = H.h.clip ? [ORANGE_TEXT, RED_TEXT, ORANGE_TEXT, ORANGE_TEXT, ORANGE_TEXT] : [BLUE, RED_TEXT, BLUE, INK, GREEN_TEXT];
  ok(L.fill.every(function (f, k) { return f === want[k][theme]; }), where + ': readout colours (warning colour when clipped) ' + JSON.stringify(L.fill));
  ok(H.h.clip ? L.cls[L.cls.length - 1] === 'warn' && L.warnCol === ORANGE_TEXT[theme] && /^Clipped: vo is held at /.test(L.eq[L.eq.length - 1]) : L.warnCol === '', where + ': clipped warning in plain words, warning colour ' + L.warnCol);
  ok(L.figV.join('|') === [s3(vs) + ' V', Rin + ' kΩ', Rf + ' kΩ', '+' + Vcc + ' V', '−' + Vcc + ' V'].join('|'), where + ': figure source, resistor and rail values ' + L.figV);
  ok(L.out.join('|') === [s3(vs) + ' V', Rin + ' kΩ', Rf + ' kΩ', '±' + Vcc + ' V'].join('|') && L.vt.join('|') === [s3(vs) + (Math.abs(vs) === 1 ? ' volt' : ' volts'), Rin + (Rin === 1 ? ' kilohm' : ' kilohms'), Rf + (Rf === 1 ? ' kilohm' : ' kilohms'), 'plus and minus ' + Vcc + ' volts'].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [vs, Rin, Rf, Vcc].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Lab: the slide 2 inverting amplifier with live values. ' + L.eq.join('; '), where + ': figure label ' + L.label);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  L.clip = H.h.clip;
  return L;
}
/** One random lab setting checked against the hand solution and the circuit laws (by hand, and on the printed numbers
    within their rounding: three significant figures each). */
async function labSweep(page, vs, Rin, Rf, Vcc, tag, audits) {
  const where = tag + ' ' + vs + ' V ' + Rin + ' kΩ ' + Rf + ' kΩ ±' + Vcc + ' V';
  const L = await labCheck(page, vs, Rin, Rf, Vcc, tag, audits), h = invHand(vs, Rin, Rf, Vcc);
  ok(near(h.i, (vs - h.vn) / Rin) && near(h.vo, h.vn - h.i * Rf) && (h.clip ? near(Math.abs(h.vo), Vcc) : near(h.vn, 0) && Math.abs(h.vo) <= Vcc + 1e-9), where + ': KCL at n and the rails hold by hand');
  const vn = pv(L.fig[0]), i = pv(L.fig[1]), vo = pv(L.fig[2]);
  const r = function (x) { return Math.abs(x) < 5e-13 ? 0 : 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 2); };
  ok(Math.abs((vs - vn) / Rin - i) <= r(vn) / Rin + r(i) + 1e-12 && Math.abs(vn - i * Rf - vo) <= r(vn) + r(i) * Rf + r(vo) + 1e-12, where + ': printed i = (vs − vn)/Rin and vo = vn − i Rf within rounding ' + [vn, i, vo]);
  return L;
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
    await page.waitForFunction(function (p) { return document.querySelector('[data-p="' + p + '"] .pl').textContent === '▶ Play'; }, p, { timeout: n * 40000, polling: 250 });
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
  ok(/\n {2}Version: v1\.0\.3\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C20 · Op-Amp Circuits/.test(html) && /first release/.test(html), 'header comment version, owner line and first release');
  ok(/C20_Op_Amp_Circuits_v1\.0\.3\.html$/.test(FILE) && /\/Week_08\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-nine embedded clips');
  ok(/en-GB-RyanNeural/.test(html), 'header names the voice en-GB-RyanNeural');
  /* Schematics: the page's checker, ported (static parts on the file). */
  const svgs = html.match(/<svg viewBox=[\s\S]*?<\/svg>/g) || [];
  const svgText = svgs.join('').replace(/<tspan[^>]*>|<\/tspan>/g, '').match(/<text[^>]*>([\s\S]*?)<\/text>/g) || [];
  ok(!svgText.some(function (t) { return /_/.test(t.replace(/<[^>]+>/g, '')); }), 'real subscripts: no underscore left in any SVG text');
  ok(!svgText.some(function (t) { return /\b[RrVvIi] (in|f|n|p|o|s|CC|L)\b/.test(t.replace(/<[^>]+>/g, '')); }), 'no spaced-letter subscripts in SVG text');
  const railRe = /<path d="M([\d.]+),[\d.]+ V[\d.]+ M[\d.]+,[\d.]+ V[\d.]+" class="rail"\/>[\s\S]*?<\/g><text x="([\d.]+)"/g;
  let rm, nRail = 0;
  while ((rm = railRe.exec(html))) { nRail++; ok(+rm[2] > +rm[1], 'rail label at x=' + rm[2] + ' right of its stub at x=' + rm[1]); }
  ok(nRail >= 6, 'rail labels checked: ' + nRail);
  const cktTxt = (html.match(/<g class="ckt"[\s\S]*?<\/g><\/g>/g) || []).join(' ');
  ok(!/>\s*(common ground|ground|GND|gnd)\s*</i.test(cktTxt), 'no ground drawn as a text label in any schematic');
  /* Narration. */
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const rawNotes = NOTES.map(function (n) { return n.join(' '); });
  ok(!rawNotes.some(function (n) { return /[_₀-₉Ωµ×−≤≥→=]|\bk[ΩO]\b/.test(n); }), 'notes written as spoken: no symbols or units as symbols');
  ok(rawNotes.join(' ').split('eye sub').length - 1 >= 4 && !/\bi sub\b/.test(rawNotes.join(' ')) && /\bv sub n\b/.test(rawNotes.join(' ')) && /\bR sub f\b/.test(rawNotes.join(' ')), 'symbols voiced "v sub n", "R sub f"; currents "eye sub", never "i sub"');
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C20_OpAmp")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/[_₀-₉Ωµ×−≤≥=℧]/.test(sv) && /\btimes\b/.test(sv), 'spoken text: no symbol, "times" for a product');
  ok(/\bvoltidge\b/.test(sv) && !/\bvoltages?\b/i.test(sv) && /kilo ohms/.test(sv) && !/kilohms/i.test(sv) && /\bop amps?\b/.test(sv) && !/op-amp/i.test(sv) && /seven forty-one/.test(sv) && !/741/.test(sv)
    && /V sub see see/.test(sv) && !/sub C C/.test(sv) && /v sub oh/.test(sv) && !/\bsub o\b/.test(sv) && /sub ay/.test(sv) && /sub bee/.test(sv) && /sub see\b/.test(sv) && !/\bsub [abc]\b/.test(sv), 'spoken respellings: voltidge, kilo ohms, op amp, seven forty-one, sub see see, sub oh, sub ay, sub bee, sub see');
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
      if (theme === 'light' && vw.w === 1366) {
        const topo = await page.evaluate(topology);
        topo.forEach(function (t) { ok(!t[1].length, 'schematic ' + t[0] + ' (' + t[2].join(' wires, ').replace(/, (\d+)$/, '') + ' wire runs, dots, arrows, sources, op-amps): ' + t[1].join('; ')); });
        ok(topo.length >= 8, 'every circuit drawing checked (' + topo.length + ')');
        const small = (await page.evaluate(svgSizes)).filter(function (q) { return q[1] < MIN_SVG_PX - 0.01; });
        ok(!small.length, 'schematic text at least ' + MIN_SVG_PX + ' px ' + JSON.stringify(small.slice(0, 5)));
      }
      if (SHOTS) await page.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: Math.min(420, vw.h) } });
      for (let pi = 0; pi < PLAYERS.length; pi++) {
        const pl = PLAYERS[pi];
        (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme, pi)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view (linear and clipped). */
      const ends = [[-5, 1, 60, 5], [5, 1, 60, 15], [5, 20, 1, 5], [-5, 20, 1, 15], [0, 4, 20, 12], [0.1, 20, 1, 5], [-0.1, 1, 60, 15], [2.4, 4, 20, 12], [2.5, 4, 20, 12], [-2.4, 4, 20, 12], [-2.5, 4, 20, 12]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], c[3], tag + ' ends', true);
      const RANGES = [[-5, 5, 0.1], [1, 20, 1], [1, 60, 1], [5, 15, 1]];
      for (let k = 0; k < 4; k++) for (let n = 0; RANGES[k][0] + n * RANGES[k][2] <= RANGES[k][1] + 1e-9; n++) {
        const S = [0.8, 4, 20, 12]; S[k] = +(RANGES[k][0] + n * RANGES[k][2]).toFixed(1);
        await labCheck(page, S[0], S[1], S[2], S[3], tag + ' slider ' + ['vs', 'Rin', 'Rf', 'Vcc'][k] + ' sweep', vw.w === 1366 && n % 5 === 0);
      }
      if (SHOTS) {
        await labSet(page, 0.8, 4, 20, 12);
        await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; });
        for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); }
        await labSet(page, 3, 4, 20, 12);
        const el = await page.$('#lab'); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_lab_clipped.png' });
        await page.evaluate(function () { document.querySelector('nav').style.position = ''; });
      }
      await labSet(page, 0.8, 4, 20, 12);
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      if (vw.w === 1366) await colourChecks(page, tag, theme);
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      await ctx.close();
    }
  }
  await narrationFake(browser);
  const real = process.env.NO_REAL_CLIPS ? ['skipped (NO_REAL_CLIPS)'] : await narrationReal(browser);
  await browser.close();
  console.log('Figure lines (kind, computed stroke, width) per section, 1366 view:');
  Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  console.log('Real clips played (s): ' + real.join(' | '));
  console.log('Lab settings with a value on a rounding tie (printed either way): ' + TIES.length + (TIES.length ? ' (first: ' + TIES[0] + ')' : ''));
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures, ' + warns.length + ' warnings');
  process.exit(fails.length ? 1 : 0);
})();
