/* Developer test of C21 Effective Values and Complex Power v1.0.6 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c21_page_test.js <absolute path to the built C21 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: voltage blue, current red, power green,
   results orange, or the ink). Then: the version in four places, the model text and button, the predict button (the
   same heat: 120 V is the rms value), no Freeze dots button, the summary (What we determined, ten points visible, key
   equations one per row, the Previous link to C20b Op-Amp Integrator and Differentiator in the Week 8 folder, the Next link to
   C22 Maximum Power Transfer v1.0.1 in the same Week 10 folder, each resolving to a file, Week 11 naming C23 and C24), the opening's cards left to right in time,
   time running left to right on every waveform axis, the legends (voltage, current, power) under every figure, ℧ for
   admittance and no S or siemens unit, "mhos" in the narration, peak or rms on every value, a phase on every current
   phasor, the model stated (linear, sinusoidal steady state at one frequency), one equation per line on every figure,
   math block and experiment answer (a substitution chain a = b = c counts as one, as on the reviewed page), every number
   on slides 1 to 5 against hand solutions written for this test (numerical rms and average integrals by the trapezoid
   rule on a fine grid, a complex nodal solve of slide 5 and its power balance), the slide 5 bars to scale, the schematic
   topology of every circuit drawing (as the reviewed page's checker: no wire crossings or overlaps, a dot at every
   junction of three or more and nowhere else, no dangling wire end or unconnected pin, no wire through an element, every
   current arrow beside its wire and clear of every element, + and − inside every source), the lab (defaults; every
   slider swept over its range; the slider ends; a random sweep of 200 settings against a series RLC solve written here:
   Z, |Z|, I with its angle, S, P, Q, |S|, pf, the six live lines one equation each with real subscripts, the warnings
   for 0 V and for a net Q within 2 % of |S|, the triangle's sides in proportion, and the identities P = |I|²R,
   |S|² = P² + Q², Q = Q_L + Q_C, V I* = S_R + S_L + S_C and pf = P/|S| on the printed numbers within their rounding),
   the source's power stated as delivered on slide 5 (Doug, 25 Dec 2026: the figure, the side row's balance "complex power
   delivered = complex power absorbed", the passive-sign line shown once, in the side row, the narration and the model
   text; the capacitor's −100 VAR kept), the experiments' numbers in the lab, the exit ticket (7.071 V, 50 W, −1152 VAR, −250 VAR), the worksheet (stored,
   restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: no note ends on a comma or colon; the notes write symbols as spoken (no symbol, unit sign or bare
   subscripted name); currents voiced "eye"; "times" for a product; "R M S", "varz", "jay", "voltidge" and "mohs"
   respelled; every player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more with the
   real clips in real time: each stage changes only after its own clip's ended event and its 7.5 s stage time, and every
   real clip plays to its end. With a screenshot folder, saves the header and every section at its last stage in both
   views at 1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the real-clip
   play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.0.20';
const TITLE = 'Effective Values and Complex Power';
const PREV_HREF = '../Week_08/C20b_Op_Amp_Integrator_and_Differentiator_v1.0.10.html';   /* released with this lecture */
const NEXT_HREF = 'C22_Maximum_Power_Transfer_v2.0.7.html';   /* C22, same Week 10 folder, released with this lecture */
const SRC = path.join(__dirname, '..');
const NOTES_JSON = JSON.parse(fs.readFileSync(path.join(SRC, 'C21_ComplexPower', 'notes.json'), 'utf8'));
const NOTES = NOTES_JSON.slides;   /* the captions as written (v1.0.15: written symbols, x_{ab} shown as x with subscript ab) */
/* The words the clips speak: notes.json "spoken" in place of a caption where it has one (v1.0.15, check fixes 31 Dec 2026). */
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
const PLAYERS = [['op', 'opening', 4], ['s1', 'instant', 5], ['s2', 'rms', 5], ['s3', 'average', 5], ['s4', 'complex', 6], ['s5', 'conserve', 6]];
const N_CLIPS = 31;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
const N_INT = 20000;                         /* trapezoid intervals per period for the hand integrals */
const NETQ_FRAC = 0.02;                      /* the page's net-Q warning: |Q| ≤ 2 % of |S| */
const TRI = { x0: 410, y0: 266, wmax: 200, hmax: 74 };   /* the lab triangle's origin and largest sides (SVG units) */
/* Figure colours as the page sets them (rgb): the C20/C21 primaries, the same shade for lines and text. */
const PRIM = { light: ['rgb(0, 56, 255)', 'rgb(196, 0, 15)', 'rgb(8, 112, 47)', 'rgb(176, 69, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 107, 107)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: PRIM.light[0], dark: PRIM.dark[0] }, RED = { light: PRIM.light[1], dark: PRIM.dark[1] };
const GREEN = { light: PRIM.light[2], dark: PRIM.dark[2] }, ORANGE = { light: PRIM.light[3], dark: PRIM.dark[3] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Whether two numbers agree to a relative tol (1e-9 by default). */
function near(x, y, tol) { return Math.abs(x - y) <= (tol || 1e-9) * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Complex numbers as [re, im]: product, quotient, conjugate, magnitude, angle in degrees. */
function cm(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
function cd(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
function cj(a) { return [a[0], -a[1]]; }
function ca(a) { return Math.hypot(a[0], a[1]); }
function cg(a) { return Math.atan2(a[1], a[0]) * 180 / Math.PI; }
/** (1/T) times the integral of f over [0, T], by the trapezoid rule on N_INT intervals. */
function meanOf(f, T) { const h = T / N_INT; let s = (f(0) + f(T)) / 2; for (let k = 1; k < N_INT; k++) s += f(k * h); return s * h / T; }
/** Root of the mean of f squared over [0, T]. */
function rmsOf(f, T) { return Math.sqrt(meanOf(function (t) { return f(t) * f(t); }, T)); }
/** x to four significant figures, 0 below 5e-4 in size, a dash if not finite, true minus (the page's readouts, written again for this test). */
function g4(x) {
  if (!isFinite(x)) return '—';
  if (Math.abs(x) < 5e-4) return '0';
  const r = Number(x.toPrecision(4)), d = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(r))));
  return r.toFixed(d).replace('-', '−');
}
/** x to three decimals, true minus (the power factor). */
function g3(x) { return (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3).replace('-', '−'); }
/** a + jb with unit u, as the page prints it. */
function gc(a, b, u) { const m = g4(Math.abs(b)); return g4(a) + (b < 0 && m !== '0' ? ' − j' : ' + j') + m + ' ' + u; }
/** The lab by hand: a series RLC load (R in Ω, L in mH, C in µF, ω in rad/s) on V_rms∠0°, by complex arithmetic. */
function labHand(R, L, C, w, Vr) {
  const XL = w * L / 1000, XC = 1e6 / (w * C), Z = [R, XL - XC], I = cd([Vr, 0], Z), i2 = I[0] * I[0] + I[1] * I[1];
  const SR = i2 * R, QL = i2 * XL, QC = -i2 * XC, VI = cm([Vr, 0], cj(I)), Sm = Vr * ca(I), thZ = Math.atan2(Z[1], Z[0]) * 180 / Math.PI;
  const P = SR, Q = QL + QC;
  const warn = Vr === 0 ? ['No source: 0 V rms,', 'so no current and no power.', 'No source: 0 V rms, so no current and no power.']
    : Math.abs(Q) <= NETQ_FRAC * Sm ? ['Net Q ≈ 0: L and C trade', 'about ' + g4(QL) + ' VAR with each other.', 'Net Q ≈ 0: L and C trade about ' + g4(QL) + ' VAR with each other.'] : ['', '', ''];
  return { XL: XL, XC: XC, X: Z[1], Z: ca(Z), thZ: thZ, I: ca(I), thI: -thZ, P: P, Q: Q, S: Sm, QL: QL, QC: QC, VI: VI, warn: warn,
    fig: ['Z = ' + gc(R, Z[1], 'Ω'), '|Z| = ' + g4(ca(Z)) + ' Ω', 'I = ' + g4(ca(I)) + (Vr > 0 ? '∠' + g4(-thZ) + '°' : '') + ' A rms', 'S = ' + gc(P, Q, 'VA'), 'P = ' + g4(P) + ' W',
      'Q = ' + g4(Q) + ' VAR', '|S| = ' + g4(Sm) + ' VA', Sm > 0 ? 'pf = P/|S| = ' + g3(P / Sm) : 'pf: undefined, no current'],
    eq: ['X = ωL − 1/(ωC) = ' + g4(XL) + ' − ' + g4(XC) + ' = ' + g4(Z[1]) + ' Ω', 'SR = |I|²R = ' + g4(SR) + ' VA (real: P)', 'SL = j|I|²XL = j' + g4(QL) + ' VA',
      'SC = −j|I|²XC = −j' + g4(-QC) + ' VA', 'SR + SL + SC = ' + gc(SR, QL + QC, 'VA'),
      'V I* = ' + g4(Vr) + '∠0° × ' + g4(ca(I)) + (Vr > 0 ? '∠' + (g4(thZ).charAt(0) === '−' ? '' : '+') + g4(thZ) + '°' : '') + ' (I*) = ' + gc(VI[0], VI[1], 'VA')].concat(warn[2] ? [warn[2]] : []) };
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


/** Figure audit of section sel (or the whole page): labels on arrows (shaft or marker head), curves or dashed lines (ticks,
    grid, axes and wires excepted);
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
      const kind = /\baxis\b/.test(cls) ? 'axis' : el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\btk\b/.test(cls) ? 'tick'
        : /\b(wire|lead|plate|sine)\b/.test(cls) ? 'wire' : /\b(cv|ci|cp)\b/.test(cls) ? 'curve' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls) + (el.hasAttribute('marker-end') ? ' marker' : ''), s.stroke, sw, Number(s.opacity), el.tagName]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        const mk = svg.ownerDocument.getElementById((el.getAttribute('marker-end').match(/#([^)]+)/) || [])[1]);
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, u = sw * (mk ? +mk.getAttribute('markerWidth') : 5) / 10;   /* marker: 10 units, tip at 10, refX 8, width markerWidth·sw */
        const tip = [x2 + 2 * u * ux, y2 + 2 * u * uy], base = [x2 - 8 * u * ux, y2 - 8 * u * uy], h = 5 * u;
        arrows.push({ el: el, a: P(el, x1, y1), b: P(el, x2, y2), tipU: tip, startU: [x1, y1], w: sw * el.getScreenCTM().a,
          tri: [P(el, tip[0], tip[1]), P(el, base[0] - uy * h, base[1] + ux * h), P(el, base[0] + uy * h, base[1] - ux * h)] });
      } else if (kind !== 'grid' && kind !== 'tick' && kind !== 'axis' && kind !== 'wire') {
        if (el.tagName === 'path' && !(el.getAttribute('d') || '').trim()) return;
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


/** Judge the figure lines of one audit: arrows in a primary (current arrows 5 px, phasors 4 px, dashed phasors 4 px);
    axes in the ink at 3 px (5 px with an arrowhead); grid lines in the secondary ink at 1.2 px, opacity .55; ticks in the
    secondary ink at 1.6 px; wires, leads and plates in the wire ink (2.4 px, plates 4 px, the source's sine 2.2 px); the
    dashed separators in the ink at 1.6 px; v(t) blue 3 px, i(t) red dashed 3 px, p(t) green 3.5 px; every other figure
    line in a primary at 2.4 px or more. */
function judgeLines(lines, theme, tag) {
  const prim = PRIM[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + name.replace(/ marker$/, '').replace(/^l[a-zA-Z]+$/, 'live') + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' || kind === 'arrow-dashed') ok(prim.indexOf(col) >= 0 && (/\barr\b/.test(name) ? w === 5 : w === 4) && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 5 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'tick') ok(col === INK2[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else if (kind === 'wire') ok(col === WIRE[theme] && (w === 2.4 || (w === 4 && /\bplate\b/.test(name)) || (w === 2.2 && /\bsine\b/.test(name))), where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else if (/\bcv\b/.test(name)) ok(col === BLUE[theme] && w === 3 && kind === 'curve', where + ': ' + col + ' ' + w);
    else if (/\bci\b/.test(name)) ok(col === RED[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (/\bcp\b/.test(name)) ok(col === GREEN[theme] && w === 3.5, where + ': ' + col + ' ' + w);
    else ok(prim.indexOf(col) >= 0 && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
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
/** The visible SVG texts of a figure and their fill: [text, fill]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off') || e.classList.contains('away')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; });
}


/** Whether list appears in texts as a run of consecutive entries. */
function seq(texts, list) {
  for (let s = 0; s + list.length <= texts.length; s++) if (list.every(function (x, k) { return texts[s + k] === x; })) return true;
  return false;
}


/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, results orange. */
async function colourChecks(page, tag, theme) {
  /** Every text of figure sel and its fill, whatever stage it shows at: [text, fill]. */
  const allTexts = function (sel) { return Array.prototype.map.call(document.querySelectorAll(sel + ' text'), function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; }); };
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 4);
  colours(await page.evaluate(allTexts, '#f1'), [['v (V)', BLUE], ['i (A)', RED], ['p (W)', GREEN], ['v(t) = 141.4 cos(1000t) V', BLUE], ['i(t) = 7.071 cos(1000t − 36.87°) A', RED], ['p(t) = 400', GREEN], ['constant part: 400 W', ORANGE], ['= 0.6435/π = 20.5 %', ORANGE]], 'slide 1 stage 5');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(allTexts, '#f2'), [['v(t) = 169.7 cos(377t) V', BLUE], ['p = v²/R (W)', GREEN], ['Irms = Im/√2 too', RED], ['Vrms = √48 = 6.928 V', ORANGE], ['P = Vrms²/R = 48/4 = 12 W', GREEN], ['6.928 V rms', ORANGE]], 'slide 2 stage 5');
  await goStage(page, 's3', 4);
  colours(await page.evaluate(allTexts, '#f3'), [['P (W)', GREEN], ['Vrms = 141.4/√2 = 100 V', BLUE], ['Irms = 7.071/√2 = 5 A', RED], ['P = 100 × 5 × cos 36.87° = 400 W', ORANGE], ['Irms = 100/20 = 5 A, lags v by 90°', RED], ['P = 0: the energy in goes back', GREEN]], 'slide 3 stage 5');
  await goStage(page, 's4', 5);
  colours(await page.evaluate(allTexts, '#f4'), [['V = 100∠0° V rms', BLUE], ['I = 5∠−36.87° A rms', RED], ['I* = 5∠36.87° A rms', RED], ['P = 400 W', GREEN], ['Q = 300 VAR', GREEN], ['|S| = 500 VA', GREEN], ['S = 500∠36.87° VA', GREEN], ['both: S = 400 + j300 VA', ORANGE]], 'slide 4 stage 6');
  await goStage(page, 's5', 5);
  colours(await page.evaluate(allTexts, '#f5'), [['I1', RED], ['I2', RED], ['I3', RED], ['Vs', BLUE], ['V2 = I1 Z2 = 44.72∠−63.43° V', BLUE], ['I1 = 100/(16 + j12) = 5∠−36.87° A', RED], ['j400 VA', GREEN], ['Vs I1* = 400 + j300 VA', GREEN], ['apparent power is not conserved', ORANGE]], 'slide 5 stage 6');
  ok(await page.evaluate(function (c) { const f = function (s) { return getComputedStyle(document.querySelector('#f5b rect.' + s)).fill; }; return f('bp1') === c[2] && f('bp3') === c[0] && getComputedStyle(document.querySelector('#f5b rect.bp4')).stroke === c[2]; }, PRIM[theme]), tag + ' slide 5 bars: absorbed green, delivered blue, the capacitor dashed green');
  colours(await page.evaluate(allTexts, '#flab'), [['Vs', BLUE], ['I', RED], ['S = 112.4 + j179.8 VA', GREEN], ['|S| = 212.0 VA', GREEN], ['I = 2.120∠−57.99° A rms', RED], ['source peak: √2 × 100 = 141.4 V', BLUE]], 'lab');
  const legends = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.key'), function (k) { return k.textContent.replace(/\s+/g, ' ').trim(); }); });
  const drawsI = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.key'), function (k) { const f = k.closest('section').querySelector('.fig'); return !!f.querySelector('.ci, line.arr, line.s-pur, .f-pur'); }); });
  ok(legends.length === 7 && legends.every(function (k, n) { return /voltage/.test(k) && /power/.test(k) && /current/.test(k) === drawsI[n]; }), tag + ' a legend under every figure naming voltage and power, and current wherever the figure shows a current ' + JSON.stringify([legends, drawsI]));
  const dots = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.key .k'), function (k) { return [k.textContent.trim(), getComputedStyle(k, '::before').backgroundColor]; }); });
  ok(dots.filter(function (d) { return /^voltage/.test(d[0]); }).every(function (d) { return d[1] === BLUE[theme]; }) && dots.filter(function (d) { return /^current/.test(d[0]); }).every(function (d) { return d[1] === RED[theme]; }) && dots.filter(function (d) { return /^power/.test(d[0]); }).every(function (d) { return d[1] === GREEN[theme]; }), tag + ' legend swatches: voltage blue, current red, power green ' + JSON.stringify(dots.slice(0, 4)));
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && /^Sinusoidal steady state at one frequency \(1000 rad\/s on slides 1 to 5, 60 Hz for the outlet\), linear ideal elements\. Passive sign convention: with the current reference entering the \+ terminal, p = vi, P and S are the powers an element absorbs\./.test(model[0]) && /phasors carry rms magnitudes/.test(model[0]) && /admittance in ℧/.test(model[0]) && /the schematics are not to scale/.test(model[0]) && /four significant figures/.test(model[0]), 'model text (the page\'s): ' + model[0]);
  ok(/P and S are the powers an element absorbs\. A source’s power is stated as delivered: on slide 5 the passive sign convention gives the source −\(400 \+ j300\) VA absorbed, which is stated as 400 \+ j300 VA delivered\./.test(model[0]) && !/absorbs a negative amount/.test(model[0]), 'model text: a source\'s power stated as delivered (Doug, 25 Dec 2026): ' + model[0]);
  ok(/R from 1 to 50 Ω in 1 Ω steps, L from 0 to 100 mH in 1 mH steps, C from 10 to 500 µF in 10 µF steps, ω from 100 to 3000 rad\/s in 10 rad\/s steps and Vrms from 0 to 150 V in 5 V steps/.test(model[1]) && /0 V \(no current and no power\)/.test(model[1]) && /within 2 % of \|S\|/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^The same\./.test(a.textContent) && /14\.4 Ω/.test(a.textContent) && /169\.7 V/.test(a.textContent); }), 'predict button');
  ok(near(120 * 120 / 14.4, 1000) && near(meanOf(function (t) { const v = 120 * Math.SQRT2 * Math.cos(2 * Math.PI * 60 * t); return v * v / 14.4; }, 1 / 60), 1000, 1e-6), 'predict by hand: 120²/14.4 = 1000 W, and the mean of v²/R for 169.7 cos 377t is 1000 W too');
  ok(await page.evaluate(function () { return !document.getElementById('motion') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table.keq');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return [r.cells[0].querySelectorAll('math').length, r.cells[1].textContent]; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent.replace(/\s+/g, ' ')]; }),
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3[0] === 'What we determined' && sum.n === 10 && sum.vis, 'summary: What we determined, ten points visible ' + JSON.stringify([sum.h3, sum.n]));
  ok(sum.heads.join('|') === 'Model:|Instantaneous power:|Effective value:|120 V at the outlet:|Average power:|Complex power:|Reactive power:|From the impedance:|Conservation:|Week 11:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.length === 9 && sum.keq.every(function (r) { return r[0] === 1; }) && sum.keq.map(function (r) { return r[1]; }).join('|') === 'slide 1, absorbed|slide 2, any shape|slide 2, sinusoid with no DC part|slide 3|slide 4, rms phasors|slide 4, apparent power, VA|slide 4, VAR|slide 4|slide 5', 'summary key equations, one per row: ' + JSON.stringify(sum.keq));
  ok(sum.links.length === 3 && sum.links[2][0] === '../../index.html' && sum.links[2][1] === 'ECE 2003 Circuit Analysis Lectures' && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'C20b Op-Amp Integrator and Differentiator' && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C22 Maximum Power Transfer' && /Previous: C20b Op-Amp Integrator and Differentiator \(Week 8; Week 9 is spring break\)\. ?Next: C22 Maximum Power Transfer \(Week 10\)\. ?Week 11: C23 Power Factor and Its Correction, and C24 Maximum Power Transfer in AC Circuits\./.test(sum.links[0][2]), 'summary: Previous links to C20b (Week 8); Next links to C22 v1.0.1 (Week 10, same folder); Week 11 names C23 and C24; course page link third ' + JSON.stringify(sum.links));
  [PREV_HREF, NEXT_HREF].forEach(function (h) { ok(fs.existsSync(path.resolve(path.dirname(FILE), h)), 'summary link resolves to a file: ' + h); });
  ok(sum.nav.length >= 9 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  let ph = await page.evaluate(function () {   /* every text node but the chips' (numbered "2 S = V I*"), space-separated (SVG labels would otherwise run together) */
    const out = [];
    document.querySelectorAll('section, header, #model, .pre').forEach(function (e) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (!w.currentNode.parentElement.closest('.chips')) out.push(w.currentNode.nodeValue); });
    return { all: out.join(' ').replace(/[\s\u200b]+/g, ' '), sUnit: out.filter(function (t) { return /siemens|\d ?m?S\b/i.test(t.replace(/\u200b/g, '')); }) };
  });
  const phS = ph.sUnit;
  ph = ph.all;
  const allNotes = SAID.map(function (n) { return n.join(' '); }).join(' ');
  const sUnitN = allNotes.match(/.{0,30}(siemens|\d ?m?S\b).{0,10}/i), sUnit = phS.length ? phS[0] : sUnitN && sUnitN[0];   /* a unit S sits in the same text node as its number */
  ok(!sUnit && (ph.match(/℧/g) || []).length >= 2 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'admittance in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧) ' + (sUnit || ''));
  ok(/sinusoidal steady state/i.test(ph) && /linear/.test(ph) && /one frequency/.test(ph) && /passive sign convention/.test(ph) && /rms phasors/.test(ph), 'the model stated on the page: linear, sinusoidal steady state at one frequency, passive sign convention, rms phasors');
  /* Opening cards left to right in time (the outlet; Joule, 1841; equal heating; this lecture), and time left to right on every waveform axis. */
  const cards = await page.evaluate(function () { return ['the outlet', 'Joule, 1841', 'equal heating', 'this lecture'].map(function (s) { const t = Array.prototype.find.call(document.querySelectorAll('#fo text'), function (e) { return e.textContent.trim() === s; }); return t ? t.getBoundingClientRect().left : null; }); });
  ok(cards.every(function (x, k) { return x !== null && (!k || x > cards[k - 1]); }), 'opening cards left to right ' + cards);
  const axes = await page.evaluate(function () {
    const out = [];
    document.querySelectorAll('main svg').forEach(function (svg) {
      const vis = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) if (Number(getComputedStyle(e).opacity) === 0 || getComputedStyle(e).display === 'none') return false; return true; };
      const all = Array.prototype.filter.call(svg.querySelectorAll('text'), vis);
      const ts = all.filter(function (t) { return /^t( \(ms\))?$/.test(t.textContent.trim()); });
      ts.forEach(function (lab) {
        const lt = lab.getBoundingClientRect().top, rows = {};
        all.forEach(function (t) { const r = t.getBoundingClientRect(); if (/^(\d+|T|2T)$/.test(t.textContent.trim()) && r.top <= lt + 3 && r.top >= lt - 30) { const k = Math.round(r.top); rows[k] = (rows[k] || []).concat([t]); } });
        const best = Object.keys(rows).map(function (k) { return rows[k]; }).sort(function (a, b) { return b.length - a.length; })[0] || [];
        const near = best;
        const val = function (s) { return s === 'T' ? 1 : s === '2T' ? 2 : +s; };
        const xs = near.map(function (t) { return [val(t.textContent.trim()), t.getBoundingClientRect().left]; }).sort(function (a, b) { return a[1] - b[1]; });
        out.push([svg.id, xs.length, xs.every(function (q, k) { return !k || q[0] > xs[k - 1][0]; }) && xs.every(function (q) { return q[1] < lab.getBoundingClientRect().left; })]);
      });
    });
    return out;
  });
  ok(axes.length >= 3 && axes.every(function (a) { return a[1] >= 3 && a[2]; }), 'time runs left to right on every time axis, t at the right end ' + JSON.stringify(axes));
  /* One equation per line (a substitution chain a = b = c counts as one; parts split at a comma or semicolon). */
  const per = await page.evaluate(function () {
    const bad = [], two = function (s) { return s.split(/[,;]/).filter(function (p) { return /=/.test(p); }).length > 1; };
    document.querySelectorAll('main math').forEach(function (m) { if (two(m.textContent)) bad.push('math: ' + m.textContent); });
    document.querySelectorAll('main svg text').forEach(function (t) { if (two(t.textContent)) bad.push('svg: ' + t.textContent); });
    document.querySelectorAll('#experiments details p').forEach(function (p) { const out = ['']; p.childNodes.forEach(function (n) { if (n.nodeName === 'BR') out.push(''); else out[out.length - 1] += n.textContent; }); out.forEach(function (s) { if (two(s)) bad.push('answer: ' + s); }); });
    document.querySelectorAll('#liveeq > div').forEach(function (d) { if (two(d.textContent)) bad.push('live: ' + d.textContent); });
    return bad;
  });
  ok(!per.length, 'one equation per line on figures, math, live lines and answers ' + JSON.stringify(per));
  /* A phase on every phasor current, and peak or rms on every waveform value. */
  const cur = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('main svg text, main math'), function (t) { return t.textContent.replace(/\u200b/g, ''); }).filter(function (s) { return /^\s*I\d? = /.test(s) && /\d°? A\b/.test(s); }); });
  ok(cur.length >= 6 && cur.every(function (s) { return /∠/.test(s); }), 'every phasor current written with its angle ' + JSON.stringify(cur));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  allOn(await tx('instant'), ['141.4 V and 7.07 A are peak values', 'Vm = 141.4 V peak (100 V rms, slide 2)', '7.071 A peak'], 'peak and rms labels, slide 1');
  allOn(await tx('average'), ['141 V and 7.07 A are peaks: 100 V rms and 5 A rms'], 'peak and rms labels, slide 3');
  allOn(await tx('complex'), ['V = 100∠0° V rms', 'I = 5∠−36.87° A rms', 'rms phasors (magnitude rms):'], 'rms labels, slide 4');
  /* Opening and slide 1 by hand: v = 141.4 cos 1000t, i = 7.071 cos(1000t − 36.87°), p = v i. */
  const Z1 = [16, 12], th1 = Math.atan2(12, 16), Vm = 100 * Math.SQRT2, Im = Vm / ca(Z1), T1 = 2 * Math.PI / 1000;
  const p1 = function (t) { return Vm * Math.cos(1000 * t) * Im * Math.cos(1000 * t - th1); };
  const ps = []; for (let k = 0; k < N_INT; k++) ps.push(p1(k * T1 / N_INT));
  const pmax = Math.max.apply(null, ps), pmin = Math.min.apply(null, ps), negShare = ps.filter(function (q) { return q < 0; }).length / N_INT;
  ok(g4(Vm) === '141.4' && g4(Im) === '7.071' && (th1 * 180 / Math.PI).toFixed(2) === '36.87' && near(meanOf(p1, T1), 400, 1e-6) && Math.abs(pmax - 900) < 1e-3 && Math.abs(pmin + 100) < 1e-3 && (100 * negShare).toFixed(1) === '20.5' && Math.acos(0.8).toFixed(4) === '0.6435',
    'slide 1 by hand: 141.4 V and 7.071 A peak, 36.87°, mean of p 400 W, p from −100 to 900 W, p < 0 for 20.5 % of the cycle ' + JSON.stringify([pmax, pmin, negShare]));
  allOn(await tx('instant'), ['|Z| = √(16² + 12²) = 20 Ω', 'i(t) = 7.071 cos(1000t − 36.87°) A', 'p(t) = 400', '+ 500 cos(2000t − 36.87°) W', 'swing: 2ω, from −100 W to 900 W', '= 0.6435/π = 20.5 %'], 'slide 1');
  /* Slide 2 by hand: rms by integral. */
  const saw = function (t) { return 12 * t; }, pulse = function (t) { return t < 0.25 ? 6 : 0; };
  ok(rmsOf(function (t) { return Math.cos(2 * Math.PI * t); }, 1).toFixed(4) === '0.7071' && near(meanOf(function (t) { return saw(t) * saw(t); }, 1), 48, 1e-6) && rmsOf(saw, 1).toFixed(3) === '6.928' && near(meanOf(saw, 1), 6, 1e-6) && (12 / Math.SQRT2).toFixed(3) === '8.485'
    && near(meanOf(function (t) { return saw(t) * saw(t) / 4; }, 1), 12, 1e-6) && Math.abs(rmsOf(pulse, 1) - 3) < 1e-3 && (169.7 / Math.SQRT2).toFixed(0) === '120' && (2 * Math.PI * 60).toFixed(0) === '377',
    'slide 2 by hand: Vm/√2, sawtooth 48 V², 6.928 V rms, average 6 V, not 8.485 V, 12 W in 4 Ω, the pulse 3 V, the outlet 120 V at 377 rad/s');
  allOn(await tx('rms'), ['outlet: 169.7/√2 = 120 V', '= (144/T³)(T³/3) = 48 V²', 'Vrms = √48 = 6.928 V', 'not the average, 6 V', 'not 12/√2 = 8.485 V', 'P = Vrms²/R = 48/4 = 12 W', 'heater: P = 120²/14.4 = 1000 W', 'square wave ±12 V: Vrms = 12 V', '(1/T)(36 × T/4) = 9 V²', 'Vrms = √9 = 3 V'], 'slide 2');
  /* Slide 3 by hand: P = mean of v·i for 16 + j12, 20 Ω, j20 Ω and −j20 Ω. */
  const Pof = function (z) { const im = Vm / ca(z), ph = Math.atan2(z[1], z[0]); return meanOf(function (t) { return Vm * Math.cos(1000 * t) * im * Math.cos(1000 * t - ph); }, T1); };
  ok(near(Pof(Z1), 400, 1e-6) && near(Pof([20, 0]), 500, 1e-6) && Math.abs(Pof([0, 1000 * 0.02])) < 1e-6 && Math.abs(Pof([0, -1 / (1000 * 50e-6)])) < 1e-6 && near(Math.pow(100 / 20, 2) * 16, 400), 'slide 3 by hand: 400 W, 500 W, 0 and 0 by integral; I²R = 25 × 16 = 400 W');
  allOn(await tx('average'), ['P = 100 × 5 × cos 36.87° = 400 W', 'P = Irms²R = 25 × 16 = 400 W', 'P = Vrms Irms = Irms²R = 500 W', 'L = 20 mH: ZL = j20 Ω', 'C = 50 µF: ZC = −j20 Ω', 'Irms = 100/20 = 5 A, lags v by 90°', 'Irms = 100/20 = 5 A, leads v by 90°'], 'slide 3');
  /* Slide 4 by hand: S = V I*. */
  const I4 = cd([100, 0], Z1), S4 = cm([100, 0], cj(I4)), Sc = cm([100, 0], cj(cd([100, 0], [16, -12])));
  ok(near(ca(I4), 5) && cg(I4).toFixed(2) === '-36.87' && near(S4[0], 400) && near(S4[1], 300) && near(ca(S4), 500) && cg(S4).toFixed(2) === '36.87' && near(Sc[1], -300) && near(cd([10000, 0], [16, -12])[0], 400) && near(cd([10000, 0], [16, -12])[1], 300)
    && near(2 * meanOf(function (t) { return p1(t) * Math.sin(2000 * t); }, T1), 300, 1e-6), 'slide 4 by hand: I = 5∠−36.87° A, S = 500∠36.87° VA = 400 + j300, 16 − j12 Ω gives −300 VAR, V²/Z* = 400 + j300, Q is the sin 2ωt amplitude of p(t)');
  allOn(await tx('complex'), ['S = 100∠0° × 5∠36.87°', 'S = 500∠36.87° VA', 'P = |S| cos(θv − θi) = 400 W', 'Q = |S| sin(θv − θi) = 300 VAR', '|S| = Vrms Irms = 500 VA', '500² = 400² + 300²', 'Q = −300 VAR', 'S = Vrms²/Z* = 10 000/(16 − j12)', 'both: S = 400 + j300 VA'], 'slide 4');
  /* Slide 5 by hand: nodal at node 2, then each element's V I* and the balance. */
  const ZL = [0, 16], ZC = [0, -20], Zs = [8, 16], Y2 = [0.1, 0.05];
  const V2 = cd(cd([100, 0], Zs), [cd([1, 0], Zs)[0] + 0.1 + cd([1, 0], ZC)[0], cd([1, 0], Zs)[1] + cd([1, 0], ZC)[1]]);
  const I1 = cd([100 - V2[0], -V2[1]], Zs), I2 = [V2[0] / 10, V2[1] / 10], I3 = cd(V2, ZC);
  const sR1 = cm([I1[0] * 8, I1[1] * 8], cj(I1)), sL = cm(cm(I1, ZL), cj(I1)), sR2 = cm(V2, cj(I2)), sC = cm(V2, cj(I3)), sS = cm([100, 0], cj(I1));
  const tot = [sR1[0] + sL[0] + sR2[0] + sC[0], sR1[1] + sL[1] + sR2[1] + sC[1]];
  ok(near(cd([1, 0], Y2)[0], 8) && near(cd([1, 0], Y2)[1], -4) && near(ca(I1), 5) && cg(I1).toFixed(2) === '-36.87' && g4(ca(V2)) === '44.72' && cg(V2).toFixed(2) === '-63.43' && g4(ca(I2)) === '4.472' && g4(ca(I3)) === '2.236' && cg(I3).toFixed(2) === '26.57'
    && near(ca(V2) * ca(V2), 2000) && near(sR1[0], 200) && near(sL[1], 400) && near(sR2[0], 200) && near(sC[1], -100) && near(sS[0], 400) && near(sS[1], 300) && near(tot[0], sS[0]) && near(tot[1], sS[1])
    && near(ca(sR1) + ca(sL) + ca(sR2) + ca(sC), 900) && near(ca(sS), 500) && near(I1[0] - I2[0] - I3[0], 0) && near(I1[1] - I2[1] - I3[1], 0),
    'slide 5 by hand: Z2 = 8 − j4 Ω, I1 = 5∠−36.87° A, V2 = 44.72∠−63.43° V, I2 = 4.472∠−63.43° A, I3 = 2.236∠26.57° A, S = 200, j400, 200, −j100 VA, sum 400 + j300 VA = Vs I1*, Σ|S| = 900 VA against 500 VA');
  allOn(await tx('conserve'), ['Y2 = 1/10 + j/20 = 0.1 + j0.05 ℧', 'Z2 = 1/Y2 = 8 − j4 Ω', 'Z = 8 + j16 + 8 − j4 = 16 + j12 Ω', 'I1 = 100/(16 + j12) = 5∠−36.87° A', 'V2 = I1 Z2 = 44.72∠−63.43° V', 'I2 = V2/10 = 4.472∠−63.43° A', 'I3 = V2/(−j20) = 2.236∠26.57° A', 'SR1 = |I1|²R1 = 25 × 8 = 200 VA', 'SL = |I1|²ZL = 25(j16) = j400 VA', '|V2|² = 44.72² = 2000 V²', 'SR2 = |V2|²/R2 = 2000/10 = 200 VA', 'SC = |V2|²/ZC* = 2000/(j20) = −j100 VA', 'Vs I1* = 400 + j300 VA', 'Σ|S| = 200 + 400 + 200 + 100 = 900 VA', '|S| of the source = 500 VA', 'C supplies 100 VAR'], 'slide 5');
  /* Source power stated as delivered (Doug, 25 Dec 2026): the figure and the side row's balance; the passive-sign line shown once, in the side row. */
  const s5 = await page.evaluate(function () {
    const f = function (e) { return e.textContent.replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(); };
    const st5 = Array.prototype.map.call(document.querySelectorAll('#f5 g.st[data-s="5"] text'), f);
    const row = document.querySelector('#conserve .row[data-s="5"]');
    const pg = document.body.cloneNode(true); Array.prototype.forEach.call(pg.querySelectorAll('script, style'), function (e) { e.remove(); });   /* the page's text, not its scripts */
    return { st5: st5, row: f(row), rowMath: Array.prototype.map.call(row.querySelectorAll('math'), f), page: f(pg) };
  });
  ok(s5.st5.join(' | ') === 'I1 leaves the source’s + terminal, | so Vs I1* is the power delivered: | Vs I1* = 400 + j300 VA | the source delivers S = 400 + j300 VA | complex power delivered = | complex power absorbed: | 400 + j300 = ΣS of R1, L, R2, C ✓ | KCL and KVL at one frequency: | Σ V I* over all elements = 0 | (Tellegen’s theorem)',
    'slide 5 figure, stage 5: the source delivers S = 400 + j300 VA; complex power delivered = complex power absorbed: ' + s5.st5.join(' | '));
  ok(/the source delivers S = VsI1\* = 400 \+ j300 VA\. By the passive sign convention the source’s S = −\(400 \+ j300\) VA absorbed: that is 400 \+ j300 VA delivered\. Complex power delivered = complex power absorbed:/.test(s5.row)
    && s5.rowMath.length === 2 && s5.rowMath[1].replace(/\s/g, '') === '400+j300=SR1+SL+SR2+SC' && /P: 200 \+ 200 = 400 W\. Q: 400 − 100 = 300 VAR/.test(s5.row),
    'slide 5 side row "The balance": delivered = absorbed, 400 + j300 = SR1 + SL + SR2 + SC: ' + s5.row);
  ok(!/source absorbs/.test(s5.page) && (s5.page.match(/−\(400 \+ j300\) VA absorbed/g) || []).length === 2 && /The capacitor absorbs −100 VAR: it supplies 100 VAR/.test(s5.page),
    'source power: no "source absorbs" on the page; the passive-sign −(400 + j300) VA absorbed only in the model text and once on slide 5; the capacitor\'s −100 VAR kept');
  /* Slide 5 bars to scale: one length per W or VAR. */
  const bars = await page.evaluate(function () { return ['bp1', 'bp2', 'bp3', 'bp4'].map(function (c) { return Array.prototype.map.call(document.querySelectorAll('#f5b rect.' + c), function (r) { return +r.getAttribute('width'); }); }); });
  const k5 = bars[2][0] / 400;
  ok(bars[0].length === 2 && bars[1].length === 1 && bars[2].length === 2 && bars[3].length === 1 && near(bars[0][0] / 200, k5, 1e-3) && near(bars[1][0] / 200, k5, 1e-3) && near(bars[0][1] / 400, k5, 1e-3) && near(bars[2][1] / 300, k5, 1e-3) && near(bars[3][0] / 100, k5, 1e-3) && near(bars[0][0] + bars[1][0], bars[2][0], 1e-3) && near(bars[0][1] - bars[3][0], bars[2][1], 1e-3),
    'slide 5 bars to scale: R1 200 + R2 200 = source 400 W; L 400 − C 100 = source 300 VAR ' + JSON.stringify(bars));
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 25, 50, 100, 1000, 100);
  const L0 = await labRead(page);
  ok(L0.fig.join('|') === 'Z = 25.00 + j40.00 Ω||Z| = 47.17 Ω|I = 2.120∠−57.99° A rms|S = 112.4 + j179.8 VA|P = 112.4 W|Q = 179.8 VAR||S| = 212.0 VA|pf = P/|S| = 0.530' && L0.warn === '|' && L0.eq.length === 6, 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('R') === '1,50,1,25' && s('L') === '0,100,1,50' && s('C') === '10,500,10,100' && s('w') === '100,3000,10,1000' && s('Vr') === '0,150,5,100'; }), 'lab sliders: R 1–50 Ω, L 0–100 mH, C 10–500 µF, ω 100–3000 rad/s, Vrms 0–150 V in the page\'s steps');
  const e1 = await labCheck(page, 25, 50, 20, 1000, 100, tag + ' experiment 1', true);
  ok(e1.fig[0] === 'Z = 25.00 + j0 Ω' && e1.fig[2] === 'I = 4.000∠0° A rms' && e1.fig[4] === 'P = 400.0 W' && e1.fig[5] === 'Q = 0 VAR' && /^SL = j\|I\|²XL = j800\.0 VA$/.test(e1.eq[2]) && e1.warn === 'Net Q ≈ 0: L and C trade|about 800.0 VAR with each other.', 'experiment 1 in the lab: C = 20 µF, Z = 25 Ω, I = 4 A rms, P = 400 W, Q = 0 with L and C trading 800 VAR ' + JSON.stringify(e1));
  const e2 = await labCheck(page, 25, 50, 100, 1000, 100, tag + ' experiment 2', true);
  ok(e2.eq[1] === 'SR = |I|²R = 112.4 VA (real: P)' && e2.eq[2] === 'SL = j|I|²XL = j224.7 VA' && e2.eq[3] === 'SC = −j|I|²XC = −j44.94 VA' && e2.fig[6] === '|S| = 212.0 VA', 'experiment 2 in the lab: |SR| 112.4, |SL| 224.7, |SC| 44.94 VA against |S| = 212.0 VA ' + JSON.stringify(e2.eq));
  const e3 = await labCheck(page, 25, 50, 100, 2000, 100, tag + ' experiment 3', true);
  ok(e3.fig[0] === 'Z = 25.00 + j95.00 Ω' && e3.fig[1] === '|Z| = 98.23 Ω' && /^I = 1\.018∠/.test(e3.fig[2]) && e3.fig[4] === 'P = 25.91 W' && e3.fig[5] === 'Q = 98.45 VAR', 'experiment 3 in the lab: ω = 2000 rad/s ' + JSON.stringify(e3.fig));
  const e4 = await labCheck(page, 30, 40, 50, 1000, 150, tag + ' experiment 4', true);
  ok(e4.fig[0] === 'Z = 30.00 + j20.00 Ω' && e4.fig[1] === '|Z| = 36.06 Ω' && e4.fig[2] === 'I = 4.160∠−33.69° A rms' && e4.fig[3] === 'S = 519.2 + j346.2 VA' && e4.fig[6] === '|S| = 624.0 VA', 'experiment 4 in the lab ' + JSON.stringify(e4.fig));
  const z0 = await labCheck(page, 25, 50, 100, 1000, 0, tag + ' no source', true);
  ok(z0.warn === 'No source: 0 V rms,|so no current and no power.' && z0.fig[2] === 'I = 0 A rms' && z0.fig[7] === 'pf: undefined, no current' && z0.tri === 'no triangle: S = 0', 'lab warns in words at 0 V, and gives a zero current no angle ' + JSON.stringify(z0));
  allOn(await tx('experiments'), ['C = 1/(1000 × 50) = 20 µF.', 'I = 4 A rms and', 'P = 400 W.', 'QL = 42 × 50 = 800 VAR and', '|SR| = 112.4 VA,', '|SL| = 224.7 VA and', '|SC| = 44.94 VA:', 'the sum is 382.0 VA.', 'only 212.0 VA', 'X = 100 − 5 = 95 Ω, so', '|Z| = 98.23 Ω.', 'I falls to 1.018 A rms, so', 'P = 25.91 W and', 'Q = 98.45 VAR:', 'Q goes down from 179.8 VAR', 'I = 150/(30 + j20) = 4.160∠−33.69° A rms,', 'S = |I|2Z = 519.2 + j346.2 VA,', '|S| = 624.0 VA.'], 'experiments\' answers');
  let seed = 21;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let netQ = 0;
  for (let n = 0; n < SWEEP_N; n++) {
    const R = 1 + Math.floor(rnd() * 50), L = Math.floor(rnd() * 101), C = 10 * (1 + Math.floor(rnd() * 50)), w = 100 + 10 * Math.floor(rnd() * 291), Vr = 5 * Math.floor(rnd() * 31);
    const L1 = await labSweep(page, R, L, C, w, Vr, tag + ' sweep', n % 20 === 0);
    if (/^Net Q/.test(L1.warn)) netQ++;
  }
  /* Settings near resonance, so the net-Q warning is met in the sweep too (ω²LC = 1 within 2 %). */
  for (const c of [[10, 10, 100, 1000], [20, 25, 160, 500], [5, 20, 50, 1000], [50, 100, 100, 320]]) { const L1 = await labSweep(page, c[0], c[1], c[2], c[3], 100, tag + ' near resonance', true); if (/^Net Q/.test(L1.warn)) netQ++; }
  ok(netQ >= 3, 'the sweep met the net-Q warning (' + netQ + ' settings)');
  await labSet(page, 25, 50, 100, 1000, 100);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['7.071', '50', '−1152', '−250']), set(['7.1', '49.5', '1152', '-260']), set(['abc', '', 'x', '1e']), set(['10', '100', '-1500', '250'])];
  });
  const q1 = rmsOf(function (t) { return t < 0.5 ? 10 : 0; }, 1), q2 = meanOf(function (t) { return 100 * Math.cos(2 * Math.PI * t) * 2 * Math.sin(2 * Math.PI * t + Math.PI / 6); }, 1), q3 = cm([120, 0], cj(cd([120, 0], [6, -8])))[1];
  ok(Math.abs(q1 - 7.071) < 1e-3 && Math.abs(q2 - 50) < 1e-6 && near(q3, -1152) && 200 - 450 === -250, 'exit answers by hand: 7.071 V by integral, 50 W by integral, −1152 VAR, −250 VAR ' + [q1, q2, q3]);
  ok(ex[0][2].join(',') === '7.071,50,-1152,-250' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 7.071, 50, −1152, −250 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 4)' && ex[1][1][3] === ' ✗ try again (slide 5)', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slides 1 and 3)| ✗ try again (slide 4)| ✗ try again (slide 5)', 'exit slide references ' + JSON.stringify(ex[3]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-25');
  await page.fill('[data-k="e1"]', 'C = 20 µF, P = 400 W');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C21-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"C = 20 µF, P = 400 W"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C21-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C21_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Effective Values and Complex Power v1\.0\.20 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Net Q = 0\nC = 20 µF, P = 400 W/.test(txt) && /Experiment 4: Your turn\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C21_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C21-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto('file://' + FILE); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|C = 20 µF, P = 400 W|2026-12-25|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C21-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto('file://' + FILE); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function () { return ['op', 's1', 's2', 's3', 's4', 's5'].map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent; }).join('/'); }); });
  ok(cn.join(' ; ') === '1 The outlet/2 Joule, 1841/3 Equal heating/4 This lecture ; 1 v and i/2 p = v i/3 Two parts/4 Numbers/5 Power flows back ; 1 Equal heating/2 Root, mean, square/3 Sinusoid/4 Sawtooth/5 Power in R ; 1 Average/2 rms form/3 R/4 L/5 C ; 1 rms phasors/2 S = V I*/3 P and Q/4 |S|, units/5 Sign of Q/6 S = I²Z ; 1 The circuit/2 The current/3 Branches/4 Each element/5 The balance/6 Not |S|', 'chip names as on the page ' + cn.join(' ; '));
}

/* ── lab ── */
const LAB_IDS = ['R', 'L', 'C', 'w', 'Vr'];
const LAB_UNITS = [' Ω', ' mH', ' µF', ' rad/s', ' V rms'];
const LAB_SPOKEN = [[' ohm', ' ohms'], [' millihenry', ' millihenries'], [' microfarad', ' microfarads'], [' radian per second', ' radians per second'], [' volt rms', ' volts rms']];
/** Set the lab by its sliders. */
async function labSet(page, R, L, C, w, Vr) {
  await page.evaluate(function (o) {
    o[0].forEach(function (id, k) { const s = document.getElementById(id); s.value = o[1][k]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [LAB_IDS, [R, L, C, w, Vr]]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function (ids) {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    const pts = g('ltri').getAttribute('points').trim().split(/\s+/).map(function (p) { return p.split(',').map(Number); });
    return { eq: Array.prototype.map.call(g('liveeq').children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(g('liveeq').children, function (e) { return getComputedStyle(e).display; }),
      warnDiv: Array.prototype.map.call(g('liveeq').querySelectorAll('.warn'), function (e) { return e.textContent; }),
      fig: ['lz', 'lzm', 'li', 'lS', 'lP', 'lQ', 'lA', 'lpf'].map(t), warn: t('lwarn') + '|' + t('lwarn2'), figV: ['lR', 'lL', 'lC', 'lw', 'lVr'].map(t), pk: t('lpk'),
      tri: t('ltsc'), triP: t('ltPl'), triQ: t('ltQl'), pts: pts,
      out: ids.map(function (id) { return t('v' + id); }), vt: ids.map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ids.map(function (id) { return +g(id).value; }),
      label: g('flab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  }, LAB_IDS);
}
/** The printed number of a readout ("P = 112.4 W", "−j44.94 VA"): the last number on it, with its sign. */
function pv(s) { const m = String(s).replace(/−/g, '-').match(/-?j?-?[0-9.]+(?=[^0-9.]*$)/); return m ? +m[0].replace('j', '') : NaN; }
/** Whether two printed lines agree: the same words, and each number the same or one unit apart in its last printed digit
    (a value on a rounding tie, such as 156.25, may print either way from two correct computations). */
function sameShown(a, b) {
  if (a === b) return true;
  const NUM = /\d+(?:\.\d+)?/g, wa = a.replace(NUM, '#'), wb = b.replace(NUM, '#');
  if (wa !== wb) return false;
  const na = a.match(NUM) || [], nb = b.match(NUM) || [];
  return na.every(function (x, k) { const d = (x.split('.')[1] || '').length; return Math.abs(+x - +nb[k]) <= 1.0001 * Math.pow(10, -d); });
}
/** Whether two lists of printed lines agree line by line (sameShown). */
function sameAll(xs, ys) { return xs.length === ys.length && xs.every(function (x, k) { return sameShown(x, ys[k]); }); }
/** Check one lab setting against the hand solution: readouts, live lines, warning, triangle, slider readouts. */
async function labCheck(page, R, L, C, w, Vr, tag, audits) {
  await labSet(page, R, L, C, w, Vr);
  const Lr = await labRead(page), h = labHand(R, L, C, w, Vr), where = tag + ' lab ' + [R, L, C, w, Vr].join(' ');
  ok(Lr.blocks.every(function (d) { return d === 'block'; }) && Lr.eq.length === (h.warn[2] ? 7 : 6), where + ': live lines, one equation each ' + JSON.stringify(Lr.blocks));
  ok(sameAll(Lr.eq, h.eq), where + ': live lines ' + JSON.stringify(Lr.eq) + ' vs ' + JSON.stringify(h.eq));
  ok(Lr.subs === 'R|L|L|C|C|R|L|C', where + ': live line subscripts ' + Lr.subs);
  ok(sameAll(Lr.fig, h.fig), where + ': figure readouts ' + JSON.stringify(Lr.fig) + ' vs ' + JSON.stringify(h.fig));
  ok(sameShown(Lr.warn, h.warn[0] + '|' + h.warn[1]) && sameShown(Lr.warnDiv.join('|'), h.warn[2]), where + ': warning in the figure and in words under it ' + Lr.warn + ' / ' + Lr.warnDiv);
  ok(Lr.figV.join('|') === [R + ' Ω', L + ' mH', C + ' µF', w + ' rad/s', Vr + ' V'].join('|') && Lr.pk === 'source peak: √2 × ' + Vr + ' = ' + g4(Vr * Math.SQRT2) + ' V', where + ': figure values and the source peak ' + Lr.figV + ' ' + Lr.pk);
  ok(Lr.out.join('|') === [R, L, C, w, Vr].map(function (v, k) { return v + LAB_UNITS[k]; }).join('|') && Lr.vt.join('|') === [R, L, C, w, Vr].map(function (v, k) { return v + LAB_SPOKEN[k][v === 1 ? 0 : 1]; }).join('|'), where + ': slider readouts ' + Lr.out + ' / ' + Lr.vt);
  ok(Lr.val.join('|') === [R, L, C, w, Vr].join('|'), where + ': slider values ' + Lr.val);
  ok(Lr.label === 'Complex-power lab: a series RLC load with live complex power. ' + Lr.fig[0] + '; ' + Lr.fig[2] + '; ' + Lr.fig[3] + '; ' + Lr.fig[6] + (Lr.warnDiv[0] ? '; ' + Lr.warnDiv[0] : '') + '.', where + ': figure label ' + Lr.label);
  /* The triangle: origin, P along x, Q up for Q > 0, one scale for both sides, the larger side at its limit. */
  const pt = Lr.pts, dx = pt[1][0] - TRI.x0, dy = TRI.y0 - pt[2][1];
  if (h.S > 0) {
    const k = Math.min(TRI.wmax / Math.max(h.P, 1e-9), TRI.hmax / Math.max(Math.abs(h.Q), 1e-9));
    ok(pt[0][0] === TRI.x0 && pt[0][1] === TRI.y0 && pt[1][1] === TRI.y0 && pt[2][0] === pt[1][0] && Math.abs(dx - h.P * k) <= 0.051 && Math.abs(dy - h.Q * k) <= 0.051 && (Math.abs(dx - TRI.wmax) <= 0.051 || Math.abs(Math.abs(dy) - TRI.hmax) <= 0.051),
      where + ': triangle sides in proportion (P along x, Q up), one at its limit ' + JSON.stringify(pt));
    ok(Lr.triP === Lr.fig[4] && Lr.triQ === Lr.fig[5] && sameShown(Lr.triP, 'P = ' + g4(h.P) + ' W') && Lr.tri === 'sides to scale (W, VAR, VA)', where + ': triangle labels ' + Lr.triP + ' / ' + Lr.triQ);
  } else ok(Math.abs(dx) <= 0.05 && Math.abs(dy) <= 0.05 && Lr.triP === '' && Lr.triQ === '' && Lr.tri === 'no triangle: S = 0', where + ': no triangle at S = 0 ' + JSON.stringify(pt));
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return Lr;
}
/** One random lab setting checked against the hand solution and the power identities (by hand, and on the printed numbers
    within their rounding: half a unit in the fourth significant figure of each). */
async function labSweep(page, R, L, C, w, Vr, tag, audits) {
  const where = tag + ' ' + [R, L, C, w, Vr].join(' ');
  const Lr = await labCheck(page, R, L, C, w, Vr, tag, audits), h = labHand(R, L, C, w, Vr), s = Math.max(1, h.S);
  ok(Math.abs(h.P * h.P + h.Q * h.Q - h.S * h.S) <= 1e-9 * s * s && Math.abs(h.VI[0] - h.P) <= 1e-9 * s && Math.abs(h.VI[1] - h.Q) <= 1e-9 * s && Math.abs(h.P - h.I * h.I * R) <= 1e-9 * s, where + ': |S|² = P² + Q², V I* = P + jQ, P = |I|²R hold by hand');
  const rel = 0.5e-3 * 1.01;   /* half a unit in the fourth significant figure, relative to the value, with margin */
  const P = pv(Lr.fig[4]), Q = pv(Lr.fig[5]), S = pv(Lr.fig[6]), I = +Lr.fig[2].replace(/^I = /, '').split('∠')[0], QL = pv(Lr.eq[2]), QC = pv(Lr.eq[3]);
  const tolOf = function (x) { return Math.max(Math.abs(x) * rel, 5e-4); };
  if (Vr > 0) {
    ok(Math.abs(S * S - P * P - Q * Q) <= 2 * (S * tolOf(S) + Math.abs(P) * tolOf(P) + Math.abs(Q) * tolOf(Q)) + 1e-6, where + ': printed |S|² = P² + Q² within rounding ' + [S, P, Q]);
    ok(Math.abs(I * I * R - P) <= 2 * I * tolOf(I) * R + tolOf(P), where + ': printed P = |I|²R within rounding ' + [I, R, P]);
    ok(Math.abs(QL + QC - Q) <= tolOf(QL) + tolOf(QC) + tolOf(Q), where + ': printed Q = QL + QC within rounding ' + [QL, QC, Q]);
    ok(Math.abs(Vr * I - S) <= Vr * tolOf(I) + tolOf(S), where + ': printed |S| = Vrms |I| within rounding ' + [Vr, I, S]);
    ok(Math.abs(+Lr.fig[7].replace(/^.*= /, '') - h.P / h.S) <= 5e-4 + 1e-9, where + ': pf = P/|S| ' + Lr.fig[7]);
  }
  return Lr;
}

/* ── schematic topology (as the reviewed page's checker) ── */
/** Read every circuit drawing (g.ckt): its wire segments, element pins and bodies, junction dots, current arrows, and the + and − inside each source. */
function readCircuits() {
  return Array.prototype.map.call(document.querySelectorAll('g.ckt'), function (ck) {
    const segs = [];
    ck.querySelectorAll('path').forEach(function (p) {
      if (p.getAttribute('class') !== 'wire') return;
      let x = 0, y = 0;
      (p.getAttribute('d').match(/[MHVL][-\d.,\s]*/g) || []).forEach(function (cmd) {
        const n = (cmd.slice(1).match(/-?\d+\.?\d*/g) || []).map(Number), c = cmd[0];
        if (c === 'M') { x = n[0]; y = n[1]; return; }
        if (c === 'H') n.forEach(function (nx) { segs.push([x, y, nx, y]); x = nx; });
        if (c === 'V') n.forEach(function (ny) { segs.push([x, y, x, ny]); y = ny; });
        if (c === 'L') for (let j = 0; j < n.length; j += 2) { segs.push([x, y, n[j], n[j + 1]]); x = n[j]; y = n[j + 1]; }
      });
    });
    const els = Array.prototype.map.call(ck.querySelectorAll('g.el'), function (e) {
      return { pins: e.getAttribute('data-pins').trim().split(/\s+/).map(function (q) { return q.split(',').map(Number); }), body: e.getAttribute('data-body').split(','),
        texts: Array.prototype.map.call(e.querySelectorAll('text'), function (t) { return t.textContent.trim(); }) };
    });
    return { name: ck.getAttribute('data-c'), segs: segs, els: els,
      dots: Array.prototype.map.call(ck.querySelectorAll('circle.jd'), function (c) { return [+c.getAttribute('cx'), +c.getAttribute('cy')]; }),
      arrows: Array.prototype.map.call(ck.querySelectorAll('line.arr'), function (l) { return ['x1', 'y1', 'x2', 'y2'].map(function (a) { return +l.getAttribute(a); }); }),
      texts: Array.prototype.map.call(ck.querySelectorAll('text'), function (t) { return t.textContent.trim(); }) };
  });
}
/** Whether point p lies on segment s (within eps). */
function onSeg(px, py, s) { const e = 0.01; if (Math.abs((s[2] - s[0]) * (py - s[1]) - (s[3] - s[1]) * (px - s[0])) > e * Math.max(1, Math.abs(s[2] - s[0]) + Math.abs(s[3] - s[1]))) return false; return Math.min(s[0], s[2]) - e <= px && px <= Math.max(s[0], s[2]) + e && Math.min(s[1], s[3]) - e <= py && py <= Math.max(s[1], s[3]) + e; }
/** Whether p lies on s away from its ends. */
function interior(px, py, s) { return onSeg(px, py, s) && Math.abs(px - s[0]) + Math.abs(py - s[1]) > 0.01 && Math.abs(px - s[2]) + Math.abs(py - s[3]) > 0.01; }
/** Least distance between two segments (sampled; segments are short). */
function segDist(a, b) { let m = 1e9; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 40; j++) m = Math.min(m, Math.hypot(a[0] + (a[2] - a[0]) * i / 40 - b[0] - (b[2] - b[0]) * j / 40, a[1] + (a[3] - a[1]) * i / 40 - b[1] - (b[3] - b[1]) * j / 40)); return m; }
/** Whether p is inside an element body (circle c, box b or triangle t) by more than the margin. */
function insideBody(px, py, bd, margin) {
  const v = bd.slice(1).map(Number);
  if (bd[0] === 'c') return Math.hypot(px - v[0], py - v[1]) < v[2] - margin;
  if (bd[0] === 'b') return v[0] + margin < px && px < v[2] - margin && v[1] + margin < py && py < v[3] - margin;
  return false;
}
/** Distance from p to an element body (0 inside). */
function bodyDist(px, py, bd) {
  const v = bd.slice(1).map(Number);
  if (bd[0] === 'c') return Math.max(0, Math.hypot(px - v[0], py - v[1]) - v[2]);
  if (bd[0] === 'b') return Math.hypot(Math.max(v[0] - px, 0, px - v[2]), Math.max(v[1] - py, 0, py - v[3]));
  return 1e9;
}
/** The reviewed page's schematic rules on one circuit: problems found (empty when clean). */
function topology(ck) {
  const W = ck.segs, bad = [], pins = [], bodies = ck.els.map(function (e) { return e.body; });
  ck.els.forEach(function (e) {
    e.pins.forEach(function (p) { pins.push(p); });
    if (e.body[0] === 'c' && +e.body[3] > 10 && !(e.texts.indexOf('+') >= 0 && e.texts.indexOf('−') >= 0)) bad.push('source without + and − inside');
  });
  for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) {
    const a = W[i], b = W[j], ha = a[1] === a[3], hb = b[1] === b[3];
    if (ha !== hb) { const h = ha ? a : b, v = ha ? b : a; if (Math.min(h[0], h[2]) < v[0] && v[0] < Math.max(h[0], h[2]) && Math.min(v[1], v[3]) < h[1] && h[1] < Math.max(v[1], v[3])) bad.push('crossing at ' + v[0] + ',' + h[1]); }
    else if (ha && hb && a[1] === b[1]) { if (Math.min(Math.max(a[0], a[2]), Math.max(b[0], b[2])) - Math.max(Math.min(a[0], a[2]), Math.min(b[0], b[2])) > 0.01) bad.push('overlapping wires at y=' + a[1]); }
    else if (!ha && !hb && a[0] === b[0]) { if (Math.min(Math.max(a[1], a[3]), Math.max(b[1], b[3])) - Math.max(Math.min(a[1], a[3]), Math.min(b[1], b[3])) > 0.01) bad.push('overlapping wires at x=' + a[0]); }
  }
  const key = function (p) { return p[0] + ',' + p[1]; }, pts = {};
  W.forEach(function (s) { pts[key([s[0], s[1]])] = [s[0], s[1]]; pts[key([s[2], s[3]])] = [s[2], s[3]]; });
  pins.forEach(function (p) { pts[key(p)] = p; });
  const deg = {};
  Object.keys(pts).forEach(function (k) {
    const p = pts[k];
    const d = W.reduce(function (n, s) { return n + (Math.abs(s[0] - p[0]) + Math.abs(s[1] - p[1]) < 0.01) + (Math.abs(s[2] - p[0]) + Math.abs(s[3] - p[1]) < 0.01) + 2 * interior(p[0], p[1], s); }, 0);
    const pn = pins.filter(function (q) { return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 0.01; }).length;
    deg[k] = [d, pn];
    const dot = ck.dots.some(function (q) { return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 0.01; });
    if (d + pn >= 3 && !dot) bad.push('junction without a dot at ' + k);
    if (d >= 1 && d + pn < 2) bad.push('dangling wire end at ' + k);
  });
  ck.dots.forEach(function (q, i) {
    const dd = deg[key(q)] || [0, 0];
    if (dd[0] + dd[1] < 3) bad.push('dot where fewer than three meet at ' + key(q));
    ck.dots.slice(i + 1).forEach(function (r) { if (Math.hypot(q[0] - r[0], q[1] - r[1]) < 30) bad.push('dots closer than 30 at ' + key(q)); });
  });
  pins.forEach(function (p) { const d = deg[key(p)]; if (d[0] + d[1] < 2) bad.push('unconnected pin at ' + key(p)); });
  W.forEach(function (s) {
    const n = Math.max(1, Math.floor(Math.max(Math.abs(s[2] - s[0]), Math.abs(s[3] - s[1]))));
    for (let t = 0; t <= n; t++) {
      const px = s[0] + (s[2] - s[0]) * t / n, py = s[1] + (s[3] - s[1]) * t / n;
      const hit = bodies.find(function (bd) { return !(bd[0] === 'c' && +bd[3] < 10 && [[s[0], s[1]], [s[2], s[3]]].some(function (e) { return Math.abs(+bd[1] - e[0]) + Math.abs(+bd[2] - e[1]) < 0.01; })) && insideBody(px, py, bd, 1.5); });
      if (hit) { bad.push('wire through an element (' + hit[0] + ') at ' + px.toFixed(0) + ',' + py.toFixed(0)); break; }
    }
  });
  ck.arrows.forEach(function (a) {
    const L = Math.hypot(a[2] - a[0], a[3] - a[1]), ux = (a[2] - a[0]) / L, uy = (a[3] - a[1]) / L, shaft = [a[0], a[1], a[2] + 5 * ux, a[3] + 5 * uy];
    const dw = Math.min.apply(null, W.map(function (s) { return segDist(shaft, s); }).concat([1e9]));
    let db = 1e9;
    for (let t = 0; t <= 20; t++) bodies.forEach(function (bd) { db = Math.min(db, bodyDist(shaft[0] + (shaft[2] - shaft[0]) * t / 20, shaft[1] + (shaft[3] - shaft[1]) * t / 20, bd)); });
    if (dw < 14) bad.push('arrow ' + a + ' within ' + dw.toFixed(1) + ' of a wire');
    if (db < 12) bad.push('arrow ' + a + ' within ' + db.toFixed(1) + ' of an element');
  });
  if (ck.texts.some(function (t) { return /^(common ground|ground|GND|gnd)$/i.test(t); })) bad.push('ground drawn as a text label');
  return bad;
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
    await page.waitForFunction(function (p) { return document.querySelector('[data-p="' + p + '"] .pl').textContent === '▶ Play'; }, p, { timeout: n * 70000, polling: 250 });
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
  ok(/\n {2}Version: v1\.0\.20\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C21 · Effective Values and Complex Power/.test(html) && /first release/.test(html), 'header comment version, owner line and first release');
  ok(/C21_Effective_Values_and_Complex_Power_v1\.0\.20\.html$/.test(FILE) && /\/Week_10\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-one embedded clips');
  ok(/en-GB-LibbyNeural/.test(html), 'header names the voice en-GB-LibbyNeural');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const rawNotes = SAID.map(function (n) { return n.join(' '); }).join(' ');
  ok(/400 plus j 300 volt-amperes delivered\. Complex power delivered equals complex power absorbed/.test(SAID[5][4]) && !/absorbs minus 400|source absorbs/.test(rawNotes),
    'narration: slide 5 stage 5 states the source\'s 400 plus j 300 as delivered, and no clip says the source absorbs minus 400');
  const badNotes = [].concat.apply([], SAID).filter(function (n) { return /[_₀-₉Ωµ×−≤≥→=∠°√²½*∫Σ℧]|\bk[ΩO]\b|\bVAR\b|\bVA\b|\bW\b/.test(n); });
  ok(!badNotes.length, 'the notes write every symbol as spoken (no symbol, unit sign or bare subscripted name) ' + JSON.stringify(badNotes.slice(0, 2)));
  ok((rawNotes.match(/\b[Ee]ye\b/g) || []).length >= 10 && !/\bi sub\b|\bI (sub|star|one|two|three|equals)\b/.test(rawNotes), 'currents voiced "eye", never "i sub" or a bare capital I');
  ok(/\bstar\b|\bconjugate\b/.test(rawNotes) && /\btimes\b/.test(rawNotes) && /\bmhos\b/.test(rawNotes), 'the notes say "star" or "conjugate", "times" and "mhos"');
  /* The spoken text of every clip (render_clips.py's rules). */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C21_ComplexPower")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/[₀-₉×∠℧−°√²]/.test(sv), 'narration speaks no symbol (×, ∠, ℧, minus sign, degree, root or square)');
  ok(/\bR M S\b/.test(sv) && !/\brms\b/i.test(sv) && /\bvarz\b/.test(sv) && !/\bvars\b/.test(sv) && /\bmohs\b/.test(sv) && !/\bmhos\b|siemens/i.test(sv) && /\bvoltidge\b/.test(sv) && !/\bvoltages?\b/i.test(sv) && /\bjay\b/.test(sv) && !/(^|[^a-z])j([^a-z]|$)/i.test(sv.replace(/Joule/g, '')), 'spoken respellings: "R M S", "varz", "mohs", "voltidge", "jay"; no bare j; never siemens');
  /* Schematic topology of every circuit drawing (as the reviewed page's checker). */
  const lineTable = {};
  let topoDone = false;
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
      if (!topoDone) {
        const cks = await page.evaluate(readCircuits);
        ok(cks.length === 4 && cks.map(function (c) { return c.name; }).join() === 'heat-dc,heat-ac,conserve,lab', 'every circuit drawing found ' + cks.map(function (c) { return c.name; }));
        cks.forEach(function (c) { const b = topology(c); ok(!b.length, 'schematic ' + c.name + ': ' + c.segs.length + ' wire runs, ' + c.dots.length + ' dots, ' + c.arrows.length + ' arrows: ' + (b.join('; ') || 'clean')); });
        topoDone = true;
      }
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
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view. */
      const ends = [[1, 0, 10, 100, 0], [50, 100, 500, 3000, 150], [1, 0, 10, 100, 150], [50, 0, 10, 3000, 150], [1, 100, 500, 100, 150], [1, 100, 10, 3000, 5], [50, 100, 10, 100, 150],
        [1, 0, 500, 3000, 150], [25, 50, 100, 1000, 100], [1, 50, 20, 1000, 150], [2, 99, 490, 110, 145]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], c[3], c[4], tag + ' ends', true);
      const RANGES = [[1, 50, 1], [0, 100, 1], [10, 500, 10], [100, 3000, 10], [0, 150, 5]];
      for (let k = 0; k < 5; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2]) { const S = [25, 50, 100, 1000, 100]; S[k] = r; await labCheck(page, S[0], S[1], S[2], S[3], S[4], tag + ' slider ' + LAB_IDS[k] + ' sweep', vw.w === 1366 && r % (RANGES[k][2] * 5) === 0); }
      await labSet(page, 25, 50, 100, 1000, 100);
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
