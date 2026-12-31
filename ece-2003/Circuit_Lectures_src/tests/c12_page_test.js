/* Developer test of C12 Current Division v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c12_page_test.js <absolute path to the built C12 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, the charge dots
   shown from their stage on, in the current's red, as many as the shell's spacing rule gives) with no clipped box, no
   overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured against the shape under it or the page), no label on
   an arrow (shaft or head), a band, a curve or a dashed line, and every figure line in the colour and width it should
   have (getComputedStyle: bright primaries or the ink, never a pale grey). Then: the version in four places, the model
   text and button, the predict button, the summary (What we determined, eight points visible, one equation per line,
   key equations one per line, the Previous link to C11 v2.0.8 in the same week folder, the next topic named without a
   link), the nodes labelled on every figure the page marks with node dots, the colours (voltages blue, currents red,
   the KVL loops blue bands, the share bars red), ℧ for every admittance and no S or siemens unit, "mhos" in the
   narration, the phase of the current stated where AC appears (the inductor current lags, the capacitor current leads)
   and no time waves (so no wave can run backwards), every number on slides 1 to 5 against hand solutions (the divider,
   the shares, the phasor currents with each phasor arrow's tip on its value, the shunt, the two-element form), the
   charge dots (moving, still when frozen), the lab (defaults; every slider swept over its range; a random sweep of 200
   settings against a hand solution: the live line, the voltage, the bar's parts, values and percentages, the dots, and
   the identities: the branch currents add to the source (KCL), the same voltage i_k/Y_k across every branch, each
   current is Y_k/Y_eq of the source (i_k/i_s = G_k/G_eq), any two currents are in the ratio of their conductances, and
   the bar's parts add to the whole bar), the experiments' numbers in the lab, the exit ticket, the worksheet (stored,
   restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, Freeze dots, chips.
   Narration: no note ends on a comma or colon; every player played through with stand-in clips of 2 s and 9 s on a fake
   clock, and once more with the real clips in real time: each stage changes only after its own clip's ended event and
   its 7.5 s stage time. With a screenshot folder, saves the header and every section at its last stage in both views at
   1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through
   is left out. Numbers are compared with a tolerance where a rounding at an exact half could go either way. The lab
   computes no power (the page has none), so no power-balance identity applies. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const TIP_TOL = 0.25;                         /* px: an arrow tip lands on its value within this (markerWidth 4 heads end 0.2 px short at 6 px) */
const VERSION = 'v2.1.13';
const TITLE = 'Current Division';
const PREV_HREF = 'C11_Voltage_Division_v2.1.13.html';   /* same week folder; published with this lecture */
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'C12_CurrentDivision', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 7], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'worked', 6], ['s5', 'slide-5', 8]];
const N_CLIPS = 37;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' }, RED_LINE = { light: 'rgb(224, 0, 18)', dark: 'rgb(255, 61, 61)' };
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const DOT = { gapMin: 11, gapPerA: 90 };     /* the shell's DOT_STYLE.colour spacing: max(gapMin, gapPerA / I) px */
const DOT_A = 3;                             /* A per dot unit on slides 1 and 5 and in the lab (270 px / i) */
const BAR = { x0: 160, w: 440, min: 60 };    /* px: the lab bar's left end, its length for the source current, the narrowest labelled part */
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** x to d decimals with a true minus (no "−0"). */
function nd(x, d) { let s = x.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** The lab's readout: one decimal from 10 up, two below. */
function fx(x) { return nd(x, Math.abs(x) >= 10 ? 1 : 2); }
/** Whether readout s is x shown at d decimals (default: the lab's fx), allowing either rounding at an exact half. */
function shows(s, x, d) {
  const dd = d === undefined ? (Math.abs(x) >= 10 ? 1 : 2) : d, q = Math.pow(10, -dd), f = function (y) { return nd(y, dd); };
  return s === f(x) || s === f(x + 1e-9 * Math.max(1, Math.abs(x))) || s === f(x - 1e-9 * Math.max(1, Math.abs(x))) || Math.abs(+s.replace('−', '-') - x) <= q / 2 + 1e-12;
}
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Length of a polyline (px). */
function polyLen(p) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; }
/** Number of dots on a path of length L (px) for a dot value I (the shell's rule). */
function dotCount(L, I) { return I > 1e-6 ? Math.round(L / Math.max(DOT.gapMin, DOT.gapPerA / I)) : 0; }
/** The dot path through one parallel branch at x (the page's paths): (x0, y0) up to yt, across, down to yb, back to (x0, y1). */
function bPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
/** Total dots of a figure's branches: xs the branch x positions, I their dot values. */
function figDots(x0, y0, yt, xs, yb, y1, I) { return xs.reduce(function (s, x, k) { return s + dotCount(polyLen(bPath(x0, y0, yt, x, yb, y1)), I[k]); }, 0); }
/* The figures' dots and the stage they appear at: slide 1 at its 6, 4, 2 A, slide 5 at its 3, 6 A (270 px / i), slide 2 at
   90 px per branch (the reference directions). */
const DOTS = { s1: ['cd1', 3, figDots(110, 101, 50, [260, 400, 540], 200, 149, [6 / DOT_A, 4 / DOT_A, 2 / DOT_A])],
  s2: ['cd2', 1, figDots(50, 86, 40, [170, 270], 180, 134, [1, 1])],
  s5: ['cd5', 3, figDots(100, 126, 50, [320, 480], 250, 174, [3 / DOT_A, 6 / DOT_A])] };   /* figure, first stage, dot count */
/** Current division by hand: i_k = (1/R_k) i / Σ(1/R). */
function divide(R, i) { const G = R.map(function (r) { return 1 / r; }), S = G.reduce(function (a, b) { return a + b; }, 0); return G.map(function (g) { return g * i / S; }); }
/** The lab by hand: source I (A) into R (three Ω in parallel): Y, Y_eq, v, the currents, their sum, the line, the bar, the dots. */
function labHand(I, R) {
  const Y = R.map(function (r) { return 1 / r; }), Yq = Y[0] + Y[1] + Y[2], v = I / Yq, ik = divide(R, I), sum = ik[0] + ik[1] + ik[2];
  const line = 'Yeq = ' + Y.map(function (y) { return nd(y, 3); }).join(' + ') + ' = ' + nd(Yq, 3) + ' ℧,  v = ' + I + ' / ' + nd(Yq, 3) + ' = ' + fx(v) + ' V'
    + ik.map(function (x, k) { return ',  i' + (k + 1) + ' = (' + nd(Y[k], 3) + '/' + nd(Yq, 3) + ') × ' + I + ' = ' + fx(x) + ' A'; }).join('') + ',  sum ' + fx(sum) + ' A';
  let x = BAR.x0;
  const bars = Y.map(function (y, k) { const w = BAR.w * y / Yq, b = { x: x, w: w, label: w > BAR.min ? fx(ik[k]) + ' A' : '', pct: w > BAR.min ? 100 * y / Yq : null }; x += w; return b; });
  const dots = [250, 390, 530].reduce(function (s, xb, k) { return s + dotCount(polyLen(bPath(90, 106, 60, xb, 210, 154)), ik[k] / DOT_A); }, 0);
  return { Y: Y, Yq: Yq, v: v, i: ik, sum: sum, line: line, bars: bars, lv: 'v = ' + fx(v) + ' V', dots: dots };
}
/** Complex numbers by hand: [re, im]. */
const C = { add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
  div: function (a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  abs: function (a) { return Math.hypot(a[0], a[1]); }, deg: function (a) { return Math.atan2(a[1], a[0]) * 180 / Math.PI; } };

/* ── in-page audits ── */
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
/** A note as the caption shows it: x_ab and x_{ab} drawn as x with subscript ab (SH-PPR-002), so its text has no underscore. */
function shownNote(t) { return t.replace(/([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9Α-Ωα-ω]+))/g, function (m, x, b, c) { return x + (b || c); }); }
function figAudit(args) {
  /** markerWidth of the marker an arrow ends in (4 since item 13's 6 px arrows). */
  const markerW = function (el) { return +document.querySelector(el.getAttribute('marker-end').replace(/^url\(|\)$/g, '')).getAttribute('markerWidth'); };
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
      const kind = el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
        : /\bwire\b/.test(cls) ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls), s.stroke, sw, Number(s.opacity), el.tagName]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, u = sw * markerW(el) / 10;   /* marker: 10 units, tip at 10, refX 8, markerWidth units of sw */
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

/** Judge the figure lines of one audit: arrows in a bright primary (6 px lines, at least 3 px for curved arrows, 5 px
    dashed); axes in the ink at 3 px; grid lines in the secondary ink at 1.2 px, opacity .55; wires in the wire ink at
    2.4 px; the dashed separators in the ink at 1.6 px; every other figure line in a bright primary or the ink at 2.4 px
    or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 6 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}
/** Go to stage k (from 0) of player p without playing it. */
async function goStage(page, p, k) {
  await page.evaluate(function (a) { const b = document.querySelector('[data-p="' + a[0] + '"]'); for (let j = 0; j < 8; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < a[1]; j++) b.querySelector('.ctl .n').click(); }, [p, k]);
  await page.waitForTimeout(STAGE_WAIT);
}
/** The visible SVG texts of a figure and their fill: [text, fill]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; });
}
/** The figure's KVL loop bands (10 px blue strokes) shown now: [stroke, width] for each. */
function bandsRead(id) {
  return Array.prototype.filter.call(document.querySelectorAll('#' + id + ' .s-blue[stroke-width="10"]'), function (e) { return !e.closest('.off'); })
    .map(function (e) { return [getComputedStyle(e).stroke, getComputedStyle(e).strokeWidth]; });
}
/** The colours in one more theme (dark, 1366): the KVL loops as blue bands at their stage only; voltages blue, currents
    red, node names orange; slide 1's share bars red. */
async function colourChecks(page, tag, theme) {
  for (const c of [['s1', 1, 'cd1', 2], ['s1', 0, 'cd1', 0], ['s1', 2, 'cd1', 0], ['s2', 0, 'cd2', 1], ['s2', 1, 'cd2', 0], ['s3', 1, 'cd3', 1], ['s3', 0, 'cd3', 0], ['s3', 2, 'cd3', 0],
    ['s5', 1, 'cd5', 1], ['s5', 0, 'cd5', 0], ['s5', 2, 'cd5', 0]]) {
    await goStage(page, c[0], c[1]);
    const b = await page.evaluate(bandsRead, c[2]);
    ok(b.length === c[3] && b.every(function (q) { return q[0] === BLUE[theme] && q[1] === '10px'; }), tag + ' ' + c[0] + ' stage ' + (c[1] + 1) + ': ' + c[3] + ' blue KVL band(s) ' + JSON.stringify(b));
  }
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 1);
  colours(await page.evaluate(textsRead, '#cd1'), [['v1', BLUE], ['v2', BLUE], ['v3', BLUE], ['+', BLUE], ['is', RED_TEXT], ['12 A', RED_TEXT], ['node a', ORANGE_TEXT], ['node b', ORANGE_TEXT]], 'slide 1 stage 2');
  await goStage(page, 's1', 6);
  colours(await page.evaluate(textsRead, '#cd1'), [['i1', RED_TEXT], ['i2', RED_TEXT], ['i3', RED_TEXT]], 'slide 1 stage 7');
  colours(await page.evaluate(textsRead, '#cd1'), [['Y1 0.5 ℧', INK2], ['Y2 0.333 ℧', INK2], ['Y3 0.167 ℧', INK2]], 'slide 1 admittances in the ink (decision D4)');
  const bars = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#cd1 rect.lbar'), function (r) { return getComputedStyle(r).fill; }); });
  ok(bars.length === 3 && bars.every(function (f) { return f === RED_LINE[theme]; }), tag + ' slide 1: the three share bars red (currents) ' + bars);
  await goStage(page, 's2', 2);
  colours(await page.evaluate(textsRead, '#cd2'), [['V = Is / Yeq = 28.3∠45° V', BLUE], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['Is 10∠0° A', RED_TEXT]], 'slide 2 stage 3');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(textsRead, '#cd2'), [['Is', RED_TEXT], ['tip to tail: IR + IL = Is', RED_TEXT]], 'slide 2 stage 5');
  await goStage(page, 's3', 1);
  colours(await page.evaluate(textsRead, '#cd3'), [['KVL: the same voltage v across the meter and the shunt', BLUE], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['i', RED_TEXT]], 'slide 3 stage 2');
  await goStage(page, 's3', 2);
  colours(await page.evaluate(textsRead, '#cd3'), [['im', RED_TEXT], ['ish', RED_TEXT]], 'slide 3 stage 3');
  await goStage(page, 's4', 5);
  colours(await page.evaluate(textsRead, '#cd4'), [['V = Is / Yeq = 24∠−53.13° V', BLUE], ['the source current leads V by 53.13°', RED_TEXT], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT]], 'worked stage 6');
  await goStage(page, 's5', 6);
  colours(await page.evaluate(textsRead, '#cd5'), [['v₁', BLUE], ['v₂', BLUE], ['18 V', BLUE], ['i₁', RED_TEXT], ['i₂', RED_TEXT], ['3 A', RED_TEXT], ['6 A', RED_TEXT], ['9 A', RED_TEXT], ['node a', ORANGE_TEXT], ['node b', ORANGE_TEXT]], 'slide 5 stage 7');
  colours(await page.evaluate(textsRead, '#cdlab'), [['12 A', RED_TEXT], ['v = 12.0 V', BLUE], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT]], 'lab');
}

/** Phasor arrows of a figure shown now: { cls, x1, y1, tip: [x, y] } with the marker tip 2 marker units past the line's end. */
function arrowsRead(id) {
  return Array.prototype.filter.call(document.querySelectorAll('#' + id + ' line[marker-end]'), function (e) { return !e.closest('.off'); }).map(function (e) {
    const x1 = +e.getAttribute('x1'), y1 = +e.getAttribute('y1'), x2 = +e.getAttribute('x2'), y2 = +e.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1), sw = parseFloat(getComputedStyle(e).strokeWidth);
    const mw = +document.querySelector(e.getAttribute('marker-end').replace(/^url\(|\)$/g, '')).getAttribute('markerWidth'), t = 2 * mw / 10 * sw;   /* tip 2 marker units past the end */
    return { cls: e.getAttribute('class'), x1: x1, y1: y1, tip: [x2 + t * (x2 - x1) / L, y2 + t * (y2 - y1) / L], sw: sw };
  });
}


/** Model and buttons, summary, units and phase, figures and numbers against hand solutions, dots, Freeze, the lab sweep,
    exit ticket, worksheet, chips (light, 1366). */
async function deepChecks(page, ctx, tag, theme) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && model[0] === 'Ideal, linear, lumped elements, an ideal current source and an ideal meter movement with fixed resistance. Passive sign convention throughout (C4). Conductance and admittance are in mhos, ℧. Slides 2 and 4 are sinusoidal steady state at one ω. Charge dots show the current and are slowed for display.', 'model text (the page\'s): ' + model[0]);
  ok(/red/.test(model[1]) && /270 px divided by the branch current in A/.test(model[1]) && /11 px/.test(model[1]) && /45, 67\.5 and 135 px/.test(model[1]) && /90 and 45 px/.test(model[1]) && /reference directions/.test(model[1])
    && /Slides 3 and 4 have no dots/.test(model[1]) && /schematic/.test(model[1]) && /20 px per A/.test(model[1]) && /0\.333 ℧ for 1\/3 ℧/.test(model[1]) && /53\.13° for 53\.130…°/.test(model[1]) && /0\.05005… Ω, shown as 0\.0501 Ω/.test(model[1])
    && /0 to 24 A in 1 A steps/.test(model[1]) && /1 to 20 Ω in 1 Ω steps/.test(model[1]) && /440 px/.test(model[1]) && /60 px wide or narrower/.test(model[1]) && /two decimals below 10 and one decimal from 10 up/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^The 2 Ω one, 6 A\./.test(a.textContent) && /0\.5 ℧, is half of the 1 ℧ total/.test(a.textContent); }), 'predict button');
  ok(near(divide([2, 3, 6], 12)[0], 6) && near(1 / 2 + 1 / 3 + 1 / 6, 1), 'predict by hand: 2, 3 and 6 Ω fed by 12 A, Y_eq = 1 ℧, the 2 Ω takes 6 A');
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table.keq');
    /** The lines of a list item: its text split at each <br>. */
    const lines = function (e) { const out = ['']; e.childNodes.forEach(function (n) { if (n.nodeName === 'BR') out.push(''); else out[out.length - 1] += n.textContent; }); return out; };
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      lines: Array.prototype.map.call(li, lines),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return r.cells[0].querySelectorAll('math').length + ':' + r.cells[0].textContent.replace(/\s+/g, '') + '|' + r.cells[1].textContent; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }), text: document.getElementById('summary').textContent,
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  const eqs = function (s) { return (s.match(/=/g) || []).length; };
  const oneEach = sum.lines.every(function (ls) { return ls.every(function (s) { return eqs(s) <= 1 || s.trim() === 'For a resistor, Y = G = 1/R.'; }); });
  ok(sum.h3[0] === 'What we determined' && sum.n === 8 && sum.vis && oneEach, 'summary: What we determined, eight points visible, one equation per line ' + JSON.stringify([sum.h3, sum.n, sum.lines]));
  ok(JSON.stringify(sum.lines[2]) === JSON.stringify(['Current division: each branch current is a ratio of admittances times the source current, ik = (Yk/Yeq) is,', 'with Yeq = ΣYk in mhos (℧).', 'For a resistor, Y = G = 1/R.'])
    && JSON.stringify(sum.lines[7]) === JSON.stringify(['Two elements, the special case: i₁ = R₂ is/(R₁ + R₂),', 'and for impedances I₁ = Z₂ Is/(Z₁ + Z₂).']), 'summary: the two many-equation points broken one equation per line ' + JSON.stringify([sum.lines[2], sum.lines[7]]));
  ok(sum.heads.join('|') === 'Same voltage:|Currents sum:|Current division:|Shares:|Phasors:|Phase:|Design:|Two elements, the special case:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:Yeq=∑Yk|slide 1 ; 1:ik=YkYeqis|slide 1 ; 1:ijik=YjYk|slide 1 ; 1:Ik=YkYeqIs|slides 2, 4 ; 1:Gsh=Gmi−imim|slide 3 ; 1:i1=R2R1+R2is|slide 5 ; 1:i2=R1R1+R2is|slide 5 ; 1:I1=Z2Z1+Z2Is|slide 5', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  const prevFile = path.resolve(path.dirname(FILE), PREV_HREF);
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the voltage division lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C11 v2.0.8 in this week folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(prevFile)) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C11 v2.0.8 is published with this lecture)');
  ok(/Next in Week 4: linearity and superposition\./.test(sum.text) && sum.links.some(function (l) { return l[0] === '../Week_04/C13_Linearity_and_Superposition_v1.1.13.html' && l[1] === 'linearity and superposition'; }), 'Next link to C13 Linearity and Superposition');
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|\bS\)/.test(ph + allNotes) && (ph.match(/℧/g) || []).length >= 30 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'admittance in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  ok(/the inductor current lags V by 90°/.test(ph) && /the capacitor current leads V by 90°/.test(ph) && /The inductor current lags the voltage by 90 degrees/.test(allNotes) && /The capacitor current leads the voltage by 90 degrees/.test(allNotes)
    && /the inductor current lags the voltage by 90°; the capacitor current leads it by 90°/.test(ph), 'phase of the current stated: lags in the inductor, leads in the capacitor');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Nodes named on every figure the page marks with node dots. */
  await goStage(page, 's3', 1);
  const nodes = await page.evaluate(function () {
    return ['cd1', 'cd2', 'cd3', 'cd4', 'cd5', 'cdlab'].map(function (id) {
      return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^(node )?[ab]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(','), document.querySelectorAll('#' + id + ' circle.fink').length];
    });
  });
  ok(JSON.stringify(nodes) === JSON.stringify([['cd1', 'node a,node b', 6], ['cd2', 'a,b', 2], ['cd3', 'a,b', 2], ['cd4', 'a,b', 2], ['cd5', 'node a,node b', 4], ['cdlab', 'a,b', 6]]), 'nodes named and dotted on every figure ' + JSON.stringify(nodes));
  /* Slide 1 by hand. */
  const s1 = divide([2, 3, 6], 12), Y1 = [1 / 2, 1 / 3, 1 / 6];
  ok(near(s1[0], 6) && near(s1[1], 4) && near(s1[2], 2) && near(Y1[0] + Y1[1] + Y1[2], 1) && near(12 / 1, 12) && near(s1[0] / s1[1], 1.5) && near(Y1[0] / Y1[1], 1.5) && shows('0.333', Y1[1], 3) && shows('0.167', Y1[2], 3), 'slide 1 by hand: Y = 0.5, 0.333, 0.167 ℧, Y_eq = 1 ℧, v = 12 V, 6, 4 and 2 A, i1/i2 = 1.5');
  let seed = 41;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let good = 0;
  for (let n = 0; n < 500; n++) {
    const R = [0.1 + rnd() * 100, 0.1 + rnd() * 100, 0.1 + rnd() * 100], is = 0.1 + rnd() * 50, ik = divide(R, is), G = R.map(function (r) { return 1 / r; }), Gq = G[0] + G[1] + G[2], v = is / Gq;
    if (near(ik[0] + ik[1] + ik[2], is) && ik.every(function (x, k) { return near(x * R[k], v) && near(x / is, G[k] / Gq); }) && near(ik[1] / ik[0], R[0] / R[1])) good++;
  }
  ok(good === 500, 'divider by hand, 500 random dividers: currents add to the source (KCL), one voltage across every branch, i_k/i_s = G_k/G_eq, ratios follow the conductances (' + good + ')');
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/[\s\u200b]+/g, ' '); }, id); };
  const p1 = await tx('slide-1'), p2 = await tx('slide-2'), p3 = await tx('slide-3'), p4 = await tx('worked'), p5 = await tx('slide-5');
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  allOn(p1, ['Y1 0.5 ℧', 'Y2 0.333 ℧', 'Y3 0.167 ℧', 'Yeq = 0.5 + 0.333 + 0.167 = 1 ℧', 'v = is / Yeq = 12 V', '0.5 × 12 = 6 A', '0.333 × 12 = 4 A', '0.167 × 12 = 2 A', '6 + 4 + 2 = 12 A (KCL)', 'i₁ / i₂ = Y₁ / Y₂ = 1.5', 'is = i₁ + i₂ + i₃', 'v₁ − v₂ = 0 and v₂ − v₃ = 0'], 'slide 1');
  /* Slide 2 by hand (complex numbers). */
  const yq2 = C.add([0.25, 0], C.div([1, 0], [0, 4])), v2 = C.div([10, 0], yq2), ir2 = C.mul([0.25, 0], v2), il2 = C.mul(C.div([1, 0], [0, 4]), v2), s2 = C.add(ir2, il2);
  ok(near(yq2[0], 0.25) && near(yq2[1], -0.25) && shows('0.354', C.abs(yq2), 3) && Math.abs(C.deg(yq2) + 45) < 1e-9 && shows('28.3', C.abs(v2), 1) && Math.abs(C.deg(v2) - 45) < 1e-9 && near(ir2[0], 5) && near(ir2[1], 5) && near(il2[0], 5) && near(il2[1], -5)
    && shows('7.07', C.abs(ir2), 2) && Math.abs(C.deg(il2) + 45) < 1e-9 && near(C.deg(v2) - C.deg(il2), 90) && near(s2[0], 10) && Math.abs(s2[1]) < 1e-12 && shows('14.1', C.abs(ir2) + C.abs(il2), 1), 'slide 2 by hand: Y_eq = 0.354∠−45° ℧, V = 28.3∠45° V, I_R = 5 + j5, I_L = 5 − j5 (lags V by 90°), sum 10 A, magnitudes 14.1 A');
  const yr3 = C.add(C.add([0.1, 0], [0, -0.5]), [0, 0.4]), vr3 = C.div([1, 0], yr3), ilr = C.mul([0, -0.5], vr3);
  ok(near(yr3[0], 0.1) && near(yr3[1], -0.1) && shows('0.141', C.abs(yr3), 3) && shows('7.07', C.abs(vr3), 2) && shows('3.54', C.abs(ilr), 2) && C.abs(ilr) > 1, 'slide 2 by hand: 0.1 − j0.5 + j0.4 = 0.141∠−45° ℧, |V| = 7.07 V, |I_L| = 3.54 A > 1 A');
  allOn(p2, ['R 4 Ω: YR = 0.25 ℧', 'L, Z = j4 Ω: YL = −j0.25 ℧', 'Yeq = 0.25 − j0.25 = 0.354∠−45° ℧', 'V = Is / Yeq = 28.3∠45° V', 'IR = 0.25 × 28.3∠45°', '= 7.07∠45° A, in phase with V', 'IL = −j0.25 × 28.3∠45°', '= 7.07∠−45° A', 'the inductor current lags V by 90°',
    '(5 + j5) + (5 − j5) = 10 A', 'magnitudes: 7.07 + 7.07 = 14.1 ≠ 10', 'Yeq = 0.1 − j0.1 = 0.141∠−45° ℧, |V| = 7.07 V', '|IL | = 0.5 × 7.07 = 3.54 A > 1 A'], 'slide 2');
  /* Slide 3 by hand. */
  const gm = 1 / 50, gsh = gm * (1 - 0.001) / 0.001, rsh = 1 / gsh, vm = 50 * 0.001, ish = vm / rsh;
  ok(near(gm, 0.02) && near(gsh, 19.98) && shows('0.0501', rsh, 4) && near(vm, 0.05) && near(ish, 0.999) && near(0.001 + ish, 1) && near(gm / (gm + gsh), 0.001) && near(100 * ish, 99.9), 'slide 3 by hand: G_m = 0.02 ℧, G_sh = 19.98 ℧, R_sh = 0.0501 Ω, 50 mV, 999 mA, 1 A, 99.9 %');
  allOn(p3, ['Rm 50 Ω', 'full scale 1 mA', 'current division: im = Gm i / (Gm + Gsh )', 'KCL at the top node: i = im + ish', 'Gsh = Gm (i − im ) / im = 0.02 × 999 = 19.98 ℧', 'Rsh = 1 / 19.98 = 0.0501 Ω for 1 A full scale', 'check: v = 50 Ω × 1 mA = 50 mV, and 50 mV / 0.0501 Ω = 999 mA', 'KCL: 1 mA + 999 mA = 1 A', 'the small shunt takes 99.9% of the current'], 'slide 3');
  /* Worked example by hand. */
  const yc = C.div([1, 0], [0, -3]), yqw = C.add([0.25, 0], yc), irw = C.div(C.mul([0.25, 0], [10, 0]), yqw), icw = C.div(C.mul(yc, [10, 0]), yqw), vw = C.div([10, 0], yqw), sw = C.add(irw, icw);
  ok(shows('0.333', yc[1], 3) && shows('0.417', C.abs(yqw), 3) && Math.abs(C.deg(yqw) - 53.13) < 0.005 && near(C.abs(irw), 6) && Math.abs(C.deg(irw) + 53.13) < 0.005 && near(irw[0], 3.6) && near(irw[1], -4.8) && near(C.abs(icw), 8) && Math.abs(C.deg(icw) - 36.87) < 0.005
    && near(icw[0], 6.4) && near(icw[1], 4.8) && near(sw[0], 10) && Math.abs(sw[1]) < 1e-12 && near(C.abs(irw) + C.abs(icw), 14) && near(C.abs(vw), 24) && Math.abs(C.deg(vw) + 53.13) < 0.005 && near(C.deg(icw) - C.deg(vw), 90) && Math.abs(-C.deg(vw) - 53.13) < 0.005,
  'worked by hand: Y_eq = 0.417∠53.13° ℧, I_R = 6∠−53.13° A, I_C = 8∠36.87° A, sum 10 A, magnitudes 14 A, V = 24∠−53.13° V, I_C leads V by 90°, I_s by 53.13°');
  allOn(p4, ['C, Z = −j3 Ω: YC = j0.333 ℧', 'Yeq = 0.25 + j0.333 = 0.417∠53.13° ℧', '= 0.25 × 10 / (0.417∠53.13°)', '= 6∠−53.13° A', '= (0.333∠90°) × 10 / (0.417∠53.13°)', '= 8∠36.87° A', 'KCL: (3.6 − j4.8) + (6.4 + j4.8)', '= 10 A = Is', 'magnitudes: 6 + 8 = 14 A',
    'V = Is / Yeq = 24∠−53.13° V', 'the capacitor current leads V by 90°', 'the source current leads V by 53.13°'], 'worked example');
  /* Slide 5 by hand. */
  const t5 = divide([6, 3], 9), z5 = C.div(C.mul([0, -3], [10, 0]), C.add([4, 0], [0, -3]));
  ok(near(9 * 6 * 3 / 9, 18) && near(t5[0], 3) && near(t5[1], 6) && near(3 * 9 / 9, 3) && near(t5[0] + t5[1], 9) && near(C.abs(z5), 6) && Math.abs(C.deg(z5) + 53.13) < 0.005 && near(z5[0], irw[0]) && near(z5[1], irw[1]), 'slide 5 by hand: v = 18 V, 3 A and 6 A, and −j3 × 10/(4 − j3) = 6∠−53.13° A, the worked example\'s I_R');
  allOn(p5, ['R₁ 6 Ω', 'R₂ 3 Ω', 'v = 9 × 6 × 3 / 9 = 18 V.', 'i₁ = 3 × 9 / 9 = 3 A.', 'i₂ = 6 × 9 / 9 = 6 A', '3 + 6 = 9 A: the smaller resistance takes the larger current', 'slide 4: IR = −j3 × 10 / (4 − j3) = 6∠−53.13° A, the same', 'v₁ − v₂ = 0, so v₁ = v₂ = v: the same voltage'], 'slide 5');
  /* Phasor arrows: each tip on its value (slide 2 and the worked example: origin 400,190, 20 px per A). */
  const tipAt = function (a, x, y) { return Math.abs(a.tip[0] - x) < TIP_TOL && Math.abs(a.tip[1] - y) < TIP_TOL; };
  const P = function (z) { return [400 + 20 * z[0], 190 - 20 * z[1]]; };
  for (const c of [['s2', 'cd2', ir2, 's-out'], ['s4', 'cd4', irw, 's-out']]) {
    await goStage(page, c[0], 5);
    const a = (await page.evaluate(arrowsRead, c[1])).filter(function (q) { return q.x1 >= 380; });
    const cur = a.filter(function (q) { return /s-cur/.test(q.cls); }), r = cur[0], o = cur[1], s = cur[2];   /* D4: all currents red, in DOM order I_R, I_L or I_C, I_s */
    ok(a.length === 3 && !!r && !!o && !!s && r.x1 === 400 && r.y1 === 190 && tipAt(r, P(c[2])[0], P(c[2])[1]) && Math.abs(o.x1 - P(c[2])[0]) < 0.01 && Math.abs(o.y1 - P(c[2])[1]) < 0.01 && tipAt(o, P([10, 0])[0], P([10, 0])[1]) && s.x1 === 400 && tipAt(s, P([10, 0])[0], P([10, 0])[1]),
      c[1] + ': I_R from the origin, the other branch current from its tip, both tips and I_s\'s on their values ' + JSON.stringify(a));
  }
  /* Charge dots: moving with motion on, still when frozen, on the wires. */
  await goStage(page, 's1', 2);
  await seen(page, 'cd1'); const d0 = await page.evaluate(dotsRead, 'cd1'); await page.waitForTimeout(400); const d1 = await page.evaluate(dotsRead, 'cd1');
  ok(JSON.stringify(d0) !== JSON.stringify(d1), 'slide 1: the dots move');
  await page.click('#motion');
  const f0 = await page.evaluate(dotsRead, 'cd1'); await page.waitForTimeout(500); const f1 = await page.evaluate(dotsRead, 'cd1');
  ok(JSON.stringify(f0) === JSON.stringify(f1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze dots: the dots stand still');
  ok(f0.every(function (q) { return [110, 260, 400, 540].some(function (x) { return Math.abs(q[0] - x) < 0.06; }) || Math.abs(q[1] - 50) < 0.06 || Math.abs(q[1] - 200) < 0.06; }), 'slide 1: the dots ride the source and branch wires');
  await page.click('#motion');
  await seen(page, 'cd1'); const m0 = await page.evaluate(dotsRead, 'cd1'); await page.waitForTimeout(400); const m1 = await page.evaluate(dotsRead, 'cd1');
  ok(JSON.stringify(m0) !== JSON.stringify(m1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the dots move');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 12, [2, 3, 6]);
  const L0 = await labRead(page);
  ok(L0.eq === 'Yeq = 0.500 + 0.333 + 0.167 = 1.000 ℧,  v = 12 / 1.000 = 12.0 V,  i1 = (0.500/1.000) × 12 = 6.00 A,  i2 = (0.333/1.000) × 12 = 4.00 A,  i3 = (0.167/1.000) × 12 = 2.00 A,  sum 12.0 A' && L0.lv === 'v = 12.0 V'
    && L0.bars.map(function (b) { return b.t + ' ' + b.f; }).join('|') === '6.00 A 50%|4.00 A 33%|2.00 A 17%', 'lab defaults ' + L0.eq + ' / ' + L0.lv + ' / ' + L0.bars.map(function (b) { return b.t + ' ' + b.f; }));
  await seen(page, 'cdlab'); const lx0 = await page.evaluate(dotsRead, 'cdlab'); await page.waitForTimeout(300);
  ok(lx0.length === labHand(12, [2, 3, 6]).dots && JSON.stringify(lx0) !== JSON.stringify(await page.evaluate(dotsRead, 'cdlab')) && lx0.every(function (q) { return q[3] === RED_LINE[theme]; }), 'lab: the red dots move, 270 px / i_k apart in each branch');
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step].join(','); }; return s('Is') === '0,24,1' && ['R1', 'R2', 'R3'].every(function (id) { return s(id) === '1,20,1'; }); }), 'lab sliders: source 0–24 A in 1 A steps, resistors 1–20 Ω in 1 Ω steps');
  for (const c of [[12, [10, 10, 10], '4.00 A|4.00 A|4.00 A'], [12, [10, 5, 10], '3.00 A|6.00 A|3.00 A'], [12, [2, 4, 4], '6.00 A|3.00 A|3.00 A'], [6, [2, 4, 4], '3.00 A|1.50 A|1.50 A'], [12, [6, 3, 6], '3.00 A|6.00 A|3.00 A']]) {
    await labCheck(page, c[0], c[1], tag + ' experiment', theme, true);
    const r = await labRead(page);
    ok(r.bars.map(function (b) { return b.t; }).join('|') === c[2], 'lab experiment ' + c[0] + ' A ' + c[1] + ': currents ' + r.bars.map(function (b) { return b.t; }));
  }
  const e2 = divide([10, 5, 10], 12), e3 = divide([2, 4, 4], 12), e3b = divide([2, 4, 4], 6), e4 = divide([6, 3, 6], 12);
  ok(divide([10, 10, 10], 12).every(function (x) { return near(x, 4); }) && near(e2[1], 6) && near(e2[0], 3) && near(e2[2], 3) && near(0.1 + 0.2 + 0.1, 0.4) && near(e3[0], 6) && near(e3[1], 3) && near(e3[0] / e3[1], 2) && near(e3b[0] / e3b[1], 2) && near(e3b[0], 3) && near(e4[1], 6) && near(1 / 6 + 1 / 6, 1 / 3),
    'experiments by hand: 4 A each; 3, 6, 3 A; 6, 3, 3 A with ratio 2 at 12 A and at 6 A; R₂ = 3 Ω gives 6 A');
  allOn(await tx('experiments'), ['4 A each', 'Y = 0.1, 0.2 and 0.1 ℧, so Yeq = 0.4 ℧. i₂ = 0.2/0.4 × 12 = 6 A, and i₁ = i₃ = 3 A', '12 A gives 6, 3 and 3 A, so i₁/i₂ = 2 = R₂/R₁', 'Y₂ = Y₁ + Y₃ = 1/3 ℧ and R₂ = 3 Ω'], 'experiments\' answers');
  seed = 29;
  for (let n = 0; n < SWEEP_N; n++) await labCheck(page, Math.floor(rnd() * 25), [1 + Math.floor(rnd() * 20), 1 + Math.floor(rnd() * 20), 1 + Math.floor(rnd() * 20)], tag + ' sweep', theme, n % 20 === 0);
  await labSet(page, 12, [2, 3, 6]);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['9', '6', '1', '8']), set(['9.1', '5.9', '−1', '7.5']), set(['abc', '', 'x', '1e']), set(['1', '2', '4', '6'])];
  });
  ok(near(divide([4, 12], 12)[0], 9) && near(3 / (2 + 3 + 5) * 20, 6) && near(1 / ((1 / 100) * (0.101 - 0.001) / 0.001), 1) && near(C.abs(C.div(C.mul([0, 4], [10, 0]), [3, 4])), 8), 'exit answers by hand: 9 A, 6 A, 1 Ω, 8 A');
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 3)' && ex[1][1][3] === ' ✗ try again (slide 2)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 5)| ✗ try again (slide 1)| ✗ try again (slide 3)| ✗ try again (slide 2)', 'exit slide references ' + JSON.stringify(ex[3]));
  /* Your turn (decision D1): Check and Hint only, the stated tolerance, right answers, the likeliest mistakes named. */
  const ytr = await page.evaluate(function (a) {
    const h = document.getElementById(a.host), btns = Array.prototype.map.call(h.querySelectorAll('button'), function (b) { return b.textContent; });
    const put = function (vals) { Object.keys(vals).forEach(function (k) { const el = document.getElementById(a.host + '-' + k); el.value = String(vals[k]); el.dispatchEvent(new Event('input')); });
      h.querySelector('button.pri').click(); return [Array.prototype.map.call(h.querySelectorAll('.mark'), function (m) { return m.textContent.trim(); }).join('|'), h.querySelector('.fb').textContent]; };
    const out = { btns: btns, tol: h.querySelector('.yt-tol').textContent, right: put(a.right), wrong: a.wrongs.map(function (w) { const v = Object.assign({}, a.right); v[w[0]] = w[1]; return put(v); }) };
    const hb = Array.prototype.find.call(h.querySelectorAll('button'), function (b) { return /^Hint/.test(b.textContent); });
    for (let n = 0; n < a.n; n++) hb.click();
    out.hints = h.querySelectorAll('.yt-hints li').length + '#' + hb.disabled;
    out.hintText = h.querySelector('.yt-hints').textContent;
    put(Object.keys(a.right).reduce(function (o, k) { o[k] = ''; return o; }, {}));
    return out;
  }, { host: "yt", right: {"r": 4.8, "c": 3.6, "a": 53.13}, wrongs: [["r", 3.43], ["c", 2.57], ["a", 90], ["a", 36.87]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["0\\.4 \\+ 0\\.3 = 0\\.7", "0\\.4 \\+ 0\\.3 = 0\\.7", "angle of Y", "angle of Y"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"r": 4.8, "c": 3.6, "a": 53.13}).every(function (k) { return ytr.hintText.indexOf(String({"r": 4.8, "c": 3.6, "a": 53.13}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1–4 fix pass defects (C12): D4 currents red by line style with keys that say so (SH-VIS-W34-02), the opening
     formulas in the ink, the rounding note (item 23, PPR-C12-001, C12-T02/T03), the v readout inside the figure
     (VIS-C12-001), opening captions inside their cards (VIS-C12-002), the lab caption clear of the wire (VIS-C12-003). */
  const fx12 = await page.evaluate(function () {
    const dash = function (id) { return Array.prototype.filter.call(document.querySelectorAll('#' + id + ' line[marker-end]'), function (e) { return +e.getAttribute('x1') >= 380; }).map(function (e) { return (e.getAttribute('class').match(/s-\w+/) || [''])[0] + ':' + (e.getAttribute('stroke-dasharray') || 'solid'); }); };
    const key = function (id) { return document.getElementById(id).closest('.fig').parentNode.querySelector('.key').textContent.replace(/\s+/g, ' ').trim(); };
    const op = Array.prototype.filter.call(document.querySelectorAll('#opening svg text'), function (e) { return /^(i = v \/ R|G = 1\/R)$/.test(e.textContent); }).map(function (e) { return getComputedStyle(e).fill; });
    const caps = Array.prototype.filter.call(document.querySelectorAll('#opening svg text.ts'), function (e) { return /less resistance|more current|the in splits|among the outs/.test(e.textContent); }).map(function (e) { return e.getBBox().width; });
    const lab = document.getElementById('cdlab'), cap = Array.prototype.find.call(lab.querySelectorAll('text'), function (e) { return /^each branch current, to scale/.test(e.textContent); }).getBBox();
    return { d2: dash('cd2'), d4: dash('cd4'), k2: key('cd2'), k4: key('cd4'), op: op, caps: caps, capTop: cap.y, round: document.getElementById('lround').textContent.replace(/\s+/g, ' '), lvAnchor: document.getElementById('lv').getAttribute('text-anchor'), lvX: +document.getElementById('lv').getAttribute('x') };
  });
  ok(fx12.d2.join('|') === 's-cur:12 6|s-cur:3 5|s-cur:solid' && fx12.d4.join('|') === 's-cur:12 6|s-cur:3 5|s-cur:solid', 'slide 2 and worked: every current phasor red, I_R dashed, I_L / I_C dotted, I_s solid (D4) ' + JSON.stringify([fx12.d2, fx12.d4]));
  ok(fx12.k2 === 'currents: Is solid, IR dashed, IL dotted voltage V admittance Yeq, results' && fx12.k4 === 'currents: Is solid, IR dashed, IC dotted voltage V admittance Yeq', 'keys name the line styles (D4) ' + JSON.stringify([fx12.k2, fx12.k4]));
  ok(fx12.op.length === 2 && fx12.op.every(function (c) { return c === INK[theme]; }), 'opening: i = v/R and G = 1/R in the ink, not power green or voltage blue (SH-VIS-W34-02) ' + fx12.op);
  ok(fx12.caps.length === 4 && fx12.caps.every(function (w) { return w <= 170; }), 'opening captions on two lines inside the 190-wide cards (VIS-C12-002) ' + fx12.caps);
  ok(fx12.capTop >= 290, 'lab bar caption below the bar, clear of the bottom wire at y 210 and its dots (VIS-C12-003) ' + fx12.capTop);
  ok(/percentages need not add to exactly 100 % \(three equal branches show 33 % each\)/.test(fx12.round) && /0\.333 \+ 0\.333 \+ 0\.333 against 1\.000 ℧/.test(fx12.round), 'lab: the rounding of the percentages and admittances said on screen (item 23) ' + fx12.round);
  ok(fx12.lvAnchor === 'end' && fx12.lvX <= 676, 'lab: the v readout right-aligned inside the 680-wide figure (VIS-C12-001)');
  const lvMax = await page.evaluate(function () {
    const set = function (id, v) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); };
    set('Is', 24); set('R1', 20); set('R2', 20); set('R3', 20);
    const t = document.getElementById('lv'), b = t.getBBox(), r = [t.textContent, b.x, b.x + b.width];
    set('Is', 12); set('R1', 2); set('R2', 3); set('R3', 6);
    return r;
  });
  ok(lvMax[0] === 'v = 160.0 V' && lvMax[1] >= 572 && lvMax[2] <= 680, 'lab at 24 A and 20/20/20 Ω: "v = 160.0 V" whole inside the figure, clear of R3 (VIS-C12-001) ' + JSON.stringify(lvMax));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'i₁ = i₂ = i₃ = 4 A');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C12-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i₁ = i₂ = i₃ = 4 A"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C12-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C12_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Current Division v2\.1\.13 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Equal branches\ni₁ = i₂ = i₃ = 4 A/.test(txt) && /Experiment 4: Find R₂\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C12_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C12-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i₁ = i₂ = i₃ = 4 A|2026-12-22|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C12-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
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

/** Scroll figure id to the middle of the screen and let the page see it: a figure moves only while it is on screen (shell
    0.7.1, SH-CQ-008), as a student sees it. */
async function seen(page, id) { await page.evaluate(function (x) { document.getElementById(x).scrollIntoView({ block: 'center' }); }, id); await page.waitForTimeout(150); }
/** The charge dots of a figure: [cx, cy, shown, fill] for each. */
function dotsRead(id) {
  return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .flowlayer circle'), function (c) {
    return [+c.getAttribute('cx'), +c.getAttribute('cy'), c.getAttribute('opacity') !== '0', getComputedStyle(c).fill];
  });
}

/** Step one player through its stages and check each stage's view; audit at each stage. */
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
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    ok(v.txt === shownNote(NOTES[pi][k]), tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
    const f = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
    if (DOTS[p]) {
      const d = await page.evaluate(dotsRead, DOTS[p][0]), on = k + 1 >= DOTS[p][1];
      ok(d.length === DOTS[p][2] && d.every(function (q) { return q[2] === on && q[3] === RED_LINE[theme]; }), tag + ' ' + p + ' stage ' + (k + 1) + ': ' + d.length + ' charge dots (want ' + DOTS[p][2] + '), shown ' + on + ', red: ' + JSON.stringify(d.slice(0, 2)));
    } else ok(await page.evaluate(function (id) { return document.querySelectorAll('#' + id + ' .flowlayer circle').length; }, sec) === 0, tag + ' ' + p + ': no charge dots (none on the page)');
  }
  return Object.keys(kinds);
}


/** Set the lab by its sliders. */
async function labSet(page, I, R) {
  await page.evaluate(function (o) {
    [['Is', o[0]], ['R1', o[1][0]], ['R2', o[1][1]], ['R3', o[1][2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [I, R]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    return { eq: g('liveeq').textContent, lv: g('lv').textContent, lis: g('lis').textContent,
      out: ['vIs', 'vR1', 'vR2', 'vR3'].map(function (id) { return g(id).textContent; }),
      vt: ['Is', 'R1', 'R2', 'R3'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Is', 'R1', 'R2', 'R3'].map(function (id) { return +g(id).value; }),
      bars: [0, 1, 2].map(function (k) { return { x: +g('lb' + k).getAttribute('x'), w: +g('lb' + k).getAttribute('width'), tx: +g('lt' + k).getAttribute('x'), t: g('lt' + k).textContent,
        fx: +g('lf' + k).getAttribute('x'), f: g('lf' + k).textContent, fill: getComputedStyle(g('lb' + k)).fill, tw: g('lt' + k).getBBox().width }; }),
      dots: document.querySelectorAll('#cdlab .flowlayer circle').length, label: g('cdlab').getAttribute('aria-label'),
      subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
const NUM = '([\\d.]+)';
const LINE_RE = new RegExp('^Yeq = ' + NUM + ' \\+ ' + NUM + ' \\+ ' + NUM + ' = ' + NUM + ' ℧, {2}v = (\\d+) / ' + NUM + ' = ' + NUM + ' V'
  + [1, 2, 3].map(function (k) { return ', {2}i' + k + ' = \\(' + NUM + '/' + NUM + '\\) × (\\d+) = ' + NUM + ' A'; }).join('') + ', {2}sum ' + NUM + ' A$');
/** Check one lab setting against the hand solution and the physics identities. */
async function labCheck(page, I, R, tag, theme, audits) {
  await labSet(page, I, R);
  const L = await labRead(page), h = labHand(I, R), where = tag + ' lab ' + I + ' A ' + R.join('/');
  const m = L.eq.match(LINE_RE);
  ok(!!m, where + ': live line format "' + L.eq + '"');
  const fits = !!m && [1, 2, 3].every(function (j, k) { return shows(m[j], h.Y[k], 3); }) && shows(m[4], h.Yq, 3) && +m[5] === I && shows(m[6], h.Yq, 3) && shows(m[7], h.v)
    && [8, 12, 16].every(function (j, k) { return shows(m[j], h.Y[k], 3) && shows(m[j + 1], h.Yq, 3) && +m[j + 2] === I && shows(m[j + 3], h.i[k]); }) && shows(m[20], h.sum);
  ok(L.eq === h.line || fits, where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.subs === 'eq|1|2|3', where + ': live line subscripts ' + L.subs);
  ok(L.lv === h.lv || shows(L.lv.replace(/^v = | V$/g, ''), h.v), where + ': voltage "' + L.lv + '"');
  ok(L.lis === I + ' A', where + ': source "' + L.lis + '"');
  ok(L.out.join('|') === [I + ' A'].concat(R.map(function (r) { return r + ' Ω'; })).join('|') && L.vt.join('|') === [I + ' amperes'].concat(R.map(function (r) { return r + ' ohms'; })).join('|'), where + ': readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [I].concat(R).join('|'), where + ': slider values ' + L.val);
  ok(L.dots === h.dots, where + ': ' + L.dots + ' dots, want ' + h.dots);
  ok(L.label === 'A three-branch current divider. ' + L.eq + '.', where + ': figure label');
  ok(L.bars.every(function (b) { return b.fill === RED_LINE[theme]; }), where + ': every bar part red (current) ' + L.bars.map(function (b) { return b.fill; }));
  L.bars.forEach(function (b, k) {
    const hb = h.bars[k], pctOk = hb.pct === null ? b.f === '' : [Math.round(hb.pct), Math.round(hb.pct - 1e-9), Math.round(hb.pct + 1e-9)].some(function (p) { return b.f === p + '%'; });
    ok(Math.abs(b.x - hb.x) < 0.06 && Math.abs(b.w - hb.w) < 0.06 && Math.abs(b.tx - (hb.x + hb.w / 2)) < 0.06 && Math.abs(b.fx - (hb.x + hb.w / 2)) < 0.06
      && (b.t === hb.label || (!!hb.label && shows(b.t.replace(' A', ''), h.i[k]))) && pctOk, where + ': bar ' + (k + 1) + ' ' + JSON.stringify(b) + ' vs ' + JSON.stringify(hb));
    if (b.t) ok(b.tw + 3 < b.w, where + ': bar ' + (k + 1) + ' label (' + b.tw.toFixed(1) + ' px) inside its part (' + b.w.toFixed(1) + ' px)');
  });
  ok(Math.abs(L.bars[2].x + L.bars[2].w - (BAR.x0 + BAR.w)) < 0.11, where + ': the parts add to the whole bar (the currents add to the source, to scale; x and width each drawn to 0.1 px)');
  /* identities, by hand from the sliders' values */
  const ik = h.i;
  ok(near(ik[0] + ik[1] + ik[2], I), where + ': KCL, the branch currents add to the source');
  ok(ik.every(function (x, k) { return near(x / h.Y[k], h.v); }), where + ': the same voltage i_k/Y_k across every branch');
  ok(ik.every(function (x, k) { return I === 0 ? x === 0 : near(x / I, h.Y[k] / h.Yq); }), where + ': i_k/i_s = G_k/G_eq');
  ok([[0, 1], [1, 2], [2, 0]].every(function (p) { return I === 0 || near(ik[p[0]] / ik[p[1]], R[p[1]] / R[p[0]]); }), where + ': any two currents in the ratio of their conductances');
  /* identities from the printed numbers, within their rounding */
  if (m) {
    const tol = function (x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; }, pi = [+m[11], +m[15], +m[19]], psum = +m[20], pv = +m[7], py = [+m[1], +m[2], +m[3]];
    ok(Math.abs(pi[0] + pi[1] + pi[2] - psum) <= tol(pi[0]) + tol(pi[1]) + tol(pi[2]) + tol(psum) + 1e-9, where + ': printed currents add to the printed sum');
    ok(Math.abs(psum - I) <= tol(psum) + 1e-9, where + ': printed sum is the source (KCL)');
    ok(pi.every(function (x, k) { return Math.abs(x - py[k] * pv) <= tol(x) + py[k] * tol(pv) + pv * 0.0005 + 1e-9; }), where + ': printed i_k = Y_k v for every branch (one voltage)');
  }
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
}

(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(/\n {2}Version: v2\.1\.13\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C12 · Current Division/.test(html), 'header comment version and owner line');
  ok(/C12_Current_Division_v2\.1\.13\.html$/.test(FILE) && /\/Week_03\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-seven embedded clips');
  ok(/en-GB-RyanNeural, rate -4 %/.test(html), 'header names the voice en-GB-RyanNeural at −4 %');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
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
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.display = 'none'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.display = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.display = 'none'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.display = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view (labels, overlaps). */
      for (const c of [[0, [1, 1, 1]], [24, [20, 20, 20]], [24, [1, 20, 20]], [24, [20, 1, 1]], [1, [1, 1, 20]], [24, [1, 1, 1]], [13, [19, 7, 3]], [24, [3, 3, 20]], [0, [20, 1, 20]], [7, [6, 6, 20]], [23, [1, 2, 20]], [24, [8, 8, 1]]]) await labCheck(page, c[0], c[1], tag + ' ends', theme, true);
      for (let k = 0; k < 4; k++) for (let r = k ? 1 : 0; r <= (k ? 20 : 24); r += 3) { const S = [12, 2, 3, 6]; S[k] = r; await labCheck(page, S[0], S.slice(1), tag + ' slider ' + k + ' sweep', theme, vw.w === 1366); }
      await labSet(page, 12, [2, 3, 6]);
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag, theme);
      if (theme === 'dark' && vw.w === 1366) await colourChecks(page, tag, theme);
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
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures, ' + warns.length + ' warnings');
  process.exit(fails.length ? 1 : 0);
})();
