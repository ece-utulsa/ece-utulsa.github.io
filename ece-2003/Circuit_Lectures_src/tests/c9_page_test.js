/* Developer test of C9 Circuit Elements in Parallel v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c9_page_test.js <absolute path to the built C9 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word) with no clipped
   box, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured against the shape under it or the page), no
   label on an arrow (shaft or head), a curve or a dashed line, and every figure line in the colour and width it should
   have (getComputedStyle: bright primaries or the ink, never a pale grey). The charge dots in the current's red, shown
   from their figure's stage, as many as each branch current asks for, never in the capacitor half of slide 3, moving,
   and still when frozen. Then: the version in four places, the model text and button, the predict button, the summary
   (What we determined, thirteen points visible, at most one equation each, key equations one per line, the Previous link
   to C8 v2.1.0 in the same week folder, the next topic named without a link), units (℧ and mhos, never S or siemens), no
   current divider, the phase stated for every current, the colour rule on the figures (v labels blue, i labels red, the
   lab's current bar red, the worked example's source current red), the KVL loops drawn on slides 1, 4 and 5, nodes a and
   b, slide 4's complex plane (240 px per ℧, tip to tail, Y_eq = 0.6 + j0.8) and the worked example's phasors (50 px per
   A, I_C 8 px aside, tip to tail to 2.5∠36.87°, the current leading by 36.87°) against hand solutions, no time waves on
   the page (so no wave can run backwards), the lab (defaults; every slider swept over its range; a random sweep of 200
   settings against a hand solution: the live line, KCL Σi_k = i, the common voltage v = i_k R_k, G_eq = Σ1/R_k, i = V G_eq,
   power balance V i = Σ i_k²R_k, the bar drawn to scale and labelled where wide enough, the dots' density), the
   experiments' numbers in the lab, the exit ticket, the worksheet (stored, restored in a fresh context, 5 bad stores
   refused with their reason, Export's file), theme, Freeze dots, chips. Narration: no note ends on a comma or colon; every
   player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more with the real clips in real
   time: each stage changes only after its own clip's ended event and its 7.5 s stage time. With a screenshot folder,
   saves the header and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line per
   failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. Numbers are compared with a
   tolerance where a rounding at an exact half could go either way. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const TIP_TOL = 0.25;                         /* px: an arrow tip lands on its value within this (markerWidth 4 heads end 0.2 px short at 6 px) */
const VERSION = 'v2.1.13';
const TITLE = 'Circuit Elements in Parallel';
const PREV_HREF = 'C8_Circuit_Elements_in_Series_v2.1.13.html';   /* same week folder; published with this lecture */
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'C9_Parallel', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 8], ['s5', 'slide-5', 6], ['s6', 'worked', 6]];
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' }, RED_LINE = { light: 'rgb(224, 0, 18)', dark: 'rgb(255, 61, 61)' };
const BLUE_TEXT = BLUE;                                                        /* --c-blue: blue text uses the line shade */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };   /* --x-cur: the red text shade */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const DOT = { gapMin: 11, gapPerA: 90 };     /* the shell's DOT_STYLE.colour spacing: max(gapMin, gapPerA / I) px */
const DOT_A = 3;                             /* A per dot unit on slide 2 and in the lab */
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** x to d decimals with a true minus (no "−0"). */
function nd(x, d) { let s = x.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** The lab's readout: one decimal from 10 up, two below. */
function fx(x) { return nd(x, Math.abs(x) >= 10 ? 1 : 2); }
/** Whether readout s is x shown by fx, allowing either rounding where x sits within 1e-9 of an exact half. */
function shows(s, x) { const d = Math.abs(x) >= 10 ? 1 : 2, q = Math.pow(10, -d); return s === fx(x) || s === fx(x + 1e-9 * Math.max(1, Math.abs(x))) || s === fx(x - 1e-9 * Math.max(1, Math.abs(x))) || Math.abs(+s.replace('−', '-') - x) <= q / 2 + 1e-12; }
/** Number of dots on a path of length L (px) for a dot value I (the shell's rule). */
function dotCount(L, I) { return I > 1e-6 ? Math.round(L / Math.max(DOT.gapMin, DOT.gapPerA / I)) : 0; }
/** The lab by hand: source V (V) across R (four Ω values in parallel): G_eq, the branch currents, i, the live line, the bar. */
function labHand(V, R) {
  let Gq = 0;
  R.forEach(function (r) { Gq += 1 / r; });
  const ik = R.map(function (r) { return V / r; }), i = V * Gq, sum = ik[0] + ik[1] + ik[2] + ik[3];
  const line = 'Geq = ' + R.map(function (r) { return '1/' + r; }).join(' + ') + ' = ' + fx(Gq) + ' ℧,  i = ' + V + ' × ' + fx(Gq) + ' = ' + fx(i) + ' A,  ' + ik.map(fx).join(' + ') + ' = ' + fx(sum) + ' A';
  let x = 130;
  const bars = ik.map(function (c) { const w = i > 0 ? 460 * c / i : 0, b = { x: x, w: w, label: w > 60 ? fx(c) + ' A' : '' }; x += w; return b; });
  const dots = [200, 330, 460, 590].map(function (bx, k) { return dotCount(2 * (bx - 70) + 240, ik[k] / DOT_A); });   /* 94 + (x − 70) + 140 + (x − 70) + 6 px */
  return { Gq: Gq, ik: ik, i: i, sum: sum, line: line, bars: bars, li: 'v = ' + V + ' V across every resistor; i = ' + fx(i) + ' A', dots: dots[0] + dots[1] + dots[2] + dots[3] };
}
/** Complex numbers by hand: [re, im]. */
const C = { add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
  div: function (a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  abs: function (a) { return Math.hypot(a[0], a[1]); }, deg: function (a) { return Math.atan2(a[1], a[0]) * 180 / Math.PI; } };
/** Dot counts by hand of each slide's figure: branch paths from (x0, y0) up to yt, across to x, down to yb, back, to y1. */
function figDots(x0, y0, yt, xs, yb, y1, Is) { return xs.reduce(function (s, x, k) { return s + dotCount((y0 - yt) + 2 * (x - x0) + (yb - yt) + Math.abs(yb - y1), Is[k]); }, 0); }
const DOTS = { s1: ['par1', 4, figDots(40, 70, 70, [180, 320, 460, 600], 260, 260, [1, 1, 1, 1])],
  s2: ['parr', 1, figDots(60, 141, 70, [180, 320, 460, 600], 260, 189, [6 / DOT_A, 4 / DOT_A, 3 / DOT_A, 2 / DOT_A])],
  s3: ['par3', 1, figDots(30, 60, 60, [120, 230], 180, 180, [1, 2])],
  s4: ['pary', 3, figDots(30, 60, 60, [100, 190, 280], 180, 180, [1, 1, 1])] };   /* figure, first stage, dot count */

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

/** Judge the figure lines of one audit: arrows in a bright primary (5 px lines, at least 3 px for curved arrows, 4 px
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
      ok(d.length === DOTS[p][2] && d.every(function (q) { return q[2] === on && q[3] === RED_LINE[theme]; }), tag + ' ' + p + ' stage ' + (k + 1) + ': ' + d.length + ' charge dots, shown ' + on + ', red: ' + JSON.stringify(d.slice(0, 2)));
    }
  }
  return Object.keys(kinds);
}

/** Set the lab by its sliders. */
async function labSet(page, V, R) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['R1', o[1][0]], ['R2', o[1][1]], ['R3', o[1][2]], ['R4', o[1][3]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, R]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    return { eq: g('liveeq').textContent, li: g('li').textContent, lvs: g('lvs').textContent,
      out: ['vVs', 'vR1', 'vR2', 'vR3', 'vR4'].map(function (id) { return g(id).textContent; }),
      vt: ['Vs', 'R1', 'R2', 'R3', 'R4'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      bars: [0, 1, 2, 3].map(function (k) { return { x: +g('lb' + k).getAttribute('x'), w: +g('lb' + k).getAttribute('width'), tx: +g('lt' + k).getAttribute('x'), t: g('lt' + k).textContent, fill: getComputedStyle(g('lb' + k)).fill }; }),
      dots: document.querySelectorAll('#labpar .flowlayer circle').length, label: g('labpar').getAttribute('aria-label') };
  });
}
const LINE_RE = /^Geq = (.+) = ([\d.]+) ℧, {2}i = (\d+) × ([\d.]+) = ([\d.]+) A, {2}(.+) = ([\d.]+) A$/;
/** Whether live line s matches the hand solution h, number by number (either rounding at an exact half). */
function lineClose(s, h, V, R) {
  const m = s.match(LINE_RE);
  if (!m) return false;
  const ik = m[6].split(' + ');
  return m[1] === R.map(function (r) { return '1/' + r; }).join(' + ') && shows(m[2], h.Gq) && +m[3] === V && shows(m[4], h.Gq) && shows(m[5], h.i)
    && ik.length === 4 && ik.every(function (x, k) { return shows(x, h.ik[k]); }) && shows(m[7], h.sum);
}
/** Check one lab setting against the hand solution and the physics identities. */
async function labCheck(page, V, R, tag, theme, audits) {
  await labSet(page, V, R);
  const L = await labRead(page), h = labHand(V, R), where = tag + ' lab ' + V + ' V ' + R.join('/');
  ok(L.eq === h.line || lineClose(L.eq, h, V, R), where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.li === h.li || L.li.replace(/[\d.]+ A$/, '') === h.li.replace(/[\d.]+ A$/, '') && shows(L.li.match(/([\d.]+) A$/)[1], h.i), where + ': current line "' + L.li + '"');
  ok(L.lvs === V + ' V', where + ': source "' + L.lvs + '"');
  ok(L.out.join('|') === [V + ' V'].concat(R.map(function (r) { return r + ' Ω'; })).join('|') && L.vt.join('|') === [V + ' volts'].concat(R.map(function (r) { return r + ' ohms'; })).join('|'), where + ': readouts ' + L.out + ' / ' + L.vt);
  ok(L.dots === h.dots, where + ': ' + L.dots + ' dots, want ' + h.dots);
  ok(L.label === 'Four resistors in parallel. ' + L.eq, where + ': figure label');
  ok(L.bars.every(function (b) { return b.fill === RED_LINE[theme]; }), where + ': every current bar red');
  L.bars.forEach(function (b, k) {
    const hb = h.bars[k];
    ok(Math.abs(b.x - hb.x) < 0.06 && Math.abs(b.w - Math.max(0, hb.w)) < 0.06 && Math.abs(b.tx - (hb.x + hb.w / 2)) < 0.06 && (b.t === hb.label || (hb.label && shows(b.t.replace(' A', ''), h.ik[k]))), where + ': bar ' + (k + 1) + ' ' + JSON.stringify(b) + ' vs ' + JSON.stringify(hb));
  });
  /* identities from the printed numbers: G_eq = Σ1/R_k, i = V G_eq, KCL Σi_k = i, common voltage i_k R_k = V, power
     balance V i = Σ i_k² R_k */
  const m = L.eq.match(LINE_RE);
  ok(!!m, where + ': live line format ' + L.eq);
  if (!m) return;
  const Gq = +m[2], i = +m[5], iks = m[6].split(' + ').map(Number), sum = +m[7];
  const tol = function (x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; };
  const gk = m[1].split(' + ').map(function (s) { return 1 / +s.slice(2); });
  ok(Math.abs(gk.reduce(function (a, b) { return a + b; }, 0) - Gq) <= tol(Gq) + 1e-12, where + ': G_eq = Σ1/R_k');
  ok(Math.abs(V * h.Gq - i) <= tol(i) + 1e-9 && Math.abs(V * Gq - i) <= tol(i) + V * tol(Gq) + 1e-9, where + ': i = V G_eq');
  ok(Math.abs(sum - i) <= tol(sum) + tol(i) && Math.abs(iks.reduce(function (a, b) { return a + b; }, 0) - h.i) <= iks.reduce(function (a, b) { return a + tol(b); }, 0) + 1e-9, where + ': KCL Σi_k = i (' + iks.join('+') + ' = ' + sum + ')');
  iks.forEach(function (ik, k) { ok(Math.abs(ik * R[k] - V) <= tol(ik) * R[k] + 1e-9, where + ': common voltage i' + (k + 1) + ' R' + (k + 1) + ' = V'); });
  const pIn = V * h.i, pOut = R.reduce(function (a, r, k) { return a + h.ik[k] * h.ik[k] * r; }, 0);
  ok(Math.abs(pIn - pOut) <= 1e-9 * Math.max(1, pIn) && Math.abs(iks.reduce(function (a, b, k) { return a + b * b * R[k]; }, 0) - V * i) <= iks.reduce(function (a, b, k) { return a + (2 * Math.abs(b) + tol(b)) * tol(b) * R[k]; }, 0) + V * tol(i) + 1e-9, where + ': power balance V i = Σ i_k²R_k (' + pIn.toFixed(4) + ' W)');
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, where + ': ' + c); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (c) { ok(false, where + ': ' + c); });
  }
}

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
  ok(/\n {2}Version: v2\.1\.13\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C9 · Circuit Elements in Parallel/.test(html), 'header comment version and owner line');
  ok(/C9_Circuit_Elements_in_Parallel_v2\.1\.13\.html$/.test(FILE) && /\/Week_03\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 42, 'forty-two embedded clips');
  ok(/en-GB-LibbyNeural, rate -4 %/.test(html), 'header names the voice en-GB-LibbyNeural at −4 %');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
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
      /* the colour rule on the figures: v labels blue, i labels red (text shade), in every view */
      const col = await page.evaluate(function () {
        const out = [];
        document.querySelectorAll('section svg text').forEach(function (t) {
          const s = t.textContent.trim();
          if (/^[vV]\d?$/.test(s) || /^[iI]\d?$/.test(s) || /^I[RLC]\u200b?$/.test(s)) out.push([s, getComputedStyle(t).fill, (t.closest('section') || {}).id]);
        });
        return out;
      });
      ok(col.length >= 18, tag + ': symbol labels found ' + col.length);
      col.forEach(function (c) {
        if (c[2] === 'worked' && /^I[RLC]/.test(c[0])) return;   /* I_R, I_L, I_C: the page's tip-to-tail colours (flagged), checked in deepChecks */
        const want = /^[vV]/.test(c[0]) ? BLUE_TEXT[theme] : RED_TEXT[theme];
        ok(c[1] === want, tag + ' ' + c[2] + ': label "' + c[0] + '" in ' + c[1]);
      });
      /* Lab at the slider ends and a sweep of each slider over its range, in every view (labels, bar, overlaps). */
      await page.evaluate(function () { document.getElementById('motion').click(); });
      for (const c of [[0, [1, 1, 1, 1]], [24, [1, 1, 1, 1]], [24, [12, 12, 12, 12]], [24, [1, 12, 12, 12]], [1, [12, 1, 12, 1]], [0, [2, 3, 4, 6]], [24, [12, 12, 12, 1]], [1, [12, 12, 12, 12]]]) await labCheck(page, c[0], c[1], tag + ' ends', theme, true);
      for (let V = 0; V <= 24; V += 3) await labCheck(page, V, [2, 3, 4, 6], tag + ' V sweep', theme, vw.w === 1366);
      for (let k = 0; k < 4; k++) for (let r = 1; r <= 12; r += 2.75) { const R = [2, 3, 4, 6]; R[k] = Math.round(r * 2) / 2; await labCheck(page, 12, R, tag + ' R' + (k + 1) + ' sweep', theme, false); }
      await labSet(page, 12, [2, 3, 4, 6]);
      await page.evaluate(function () { document.getElementById('motion').click(); });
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
const warns = [];

/** Go to stage k (from 0) of player p without playing it. */
async function goStage(page, p, k) {
  await page.evaluate(function (a) { const b = document.querySelector('[data-p="' + a[0] + '"]'); for (let j = 0; j < 8; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < a[1]; j++) b.querySelector('.ctl .n').click(); }, [p, k]);
  await page.waitForTimeout(STAGE_WAIT);
}
/** The value arrows of a figure group: [x1, y1, x2, y2, tipX, tipY, class, stroke] (the head's tip one stroke width past the end). */
function arrowsRead(sel) {
  return Array.prototype.map.call(document.querySelectorAll(sel), function (e) {
    const x1 = +e.getAttribute('x1'), y1 = +e.getAttribute('y1'), x2 = +e.getAttribute('x2'), y2 = +e.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1), w = parseFloat(getComputedStyle(e).strokeWidth);
    const mw = +document.querySelector(e.getAttribute('marker-end').replace(/^url\(|\)$/g, '')).getAttribute('markerWidth'), t = 2 * mw / 10 * w;
    return [x1, y1, x2, y2, x2 + (x2 - x1) / L * t, y2 + (y2 - y1) / L * t, e.getAttribute('class'), getComputedStyle(e).stroke];
  });
}
/** The worked example's colours and the KVL loops in one more theme (dark, 1366). */
async function colourChecks(page, tag, theme) {
  await goStage(page, 's6', 5);
  const wa = await page.evaluate(arrowsRead, '#wksvg g[data-s="4"] line, #wksvg g[data-s="5"] line');
  ok(wa.length === 4 && wa.every(function (a) { return a[7] === RED_LINE[theme]; }), tag + ': worked phasor colours (D4): I, I_R, I_L, I_C all current red ' + JSON.stringify(wa.map(function (a) { return a[7]; })));
  for (const c of [['s1', 1, '#par1 g[data-s="2"][data-to="2"]'], ['s1', 2, '#par1 g[data-s="3"][data-to="3"]'], ['s4', 1, '#pary g[data-s="2"][data-to="2"]'], ['s5', 3, '#par4 g[data-s="4"][data-to="5"]'], ['s5', 4, '#par4 g[data-s="4"][data-to="5"]']]) {
    await goStage(page, c[0], c[1]);
    const lp = await page.evaluate(function (sel) {
      const gs = Array.prototype.slice.call(document.querySelectorAll(sel)), els = [];
      gs.forEach(function (g) { Array.prototype.forEach.call(g.querySelectorAll('path, polyline'), function (e) { els.push(e); }); });
      const bands = els.filter(function (e) { return !e.hasAttribute('marker-end') && /s-blue/.test(e.getAttribute('class') || ''); });
      return [gs.length > 0 && gs.every(function (g) { return !g.classList.contains('off') && getComputedStyle(g).opacity === '1'; }), bands.length, bands.map(function (b) { return getComputedStyle(b).stroke; }),
        els.filter(function (e) { return e.hasAttribute('marker-end') && getComputedStyle(e).stroke === getComputedStyle(bands[0] || e).stroke; }).length];
    }, c[2]);
    ok(lp[0] && lp[1] >= 1 && lp[2].every(function (s) { return s === BLUE[theme]; }) && lp[3] >= 1, tag + ' ' + c[0] + ' stage ' + (c[1] + 1) + ': the KVL loop is drawn in blue with its direction arrow ' + JSON.stringify(lp));
  }
}

/** Model and buttons, summary, units and phase, figures against hand solutions, dots, Freeze, the lab sweep, exit ticket,
    worksheet, chips (light, 1366). */
async function deepChecks(page, ctx, tag, theme) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && /^Ideal, linear, lumped elements and ideal sources, except where slide 5 gives each voltage source 0\.1 Ω inside\. Passive sign convention throughout \(C4\)\./.test(model[0]) && /Charge dots show the current and are slowed for display\.$/.test(model[0]), 'model text (the page\'s, slide 5 for the internal resistance): ' + model[0]);
  ok(/red/.test(model[1]) && /11 px/.test(model[1]) && /90 px apart/.test(model[1]) && /270 px divided by the branch current/.test(model[1]) && /no dot runs through a capacitor/.test(model[1]) && /240 px per ℧/.test(model[1]) && /50 px per A/.test(model[1]) && /8 px aside/.test(model[1])
    && /1\.0198 ℧ is shown as 1\.02 ℧/.test(model[1]) && /460 px/.test(model[1]) && /60 px/.test(model[1]) && /two decimals below 10/.test(model[1]) && /computed before rounding/.test(model[1]) && /At 0 V no current flows/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /The 4 µF one, 48 µC\./.test(a.textContent); }), 'predict button');
  ok(2 * 12 === 24 && 4 * 12 === 48, 'predict by hand: q = Cv, 24 and 48 µC');
  /* summary: What we determined, thirteen visible points, key equations one per line, links */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tabs = document.querySelectorAll('#summary table.keq');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      maths: Array.prototype.map.call(li, function (e) { return e.querySelectorAll('math').length; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tabs[0].rows, function (r) { return r.cells[0].querySelectorAll('math').length + ':' + r.cells[0].textContent.replace(/\s+/g, '') + '|' + r.cells[1].textContent; }),
      cmp: Array.prototype.map.call(tabs[1].rows, function (r) { return Array.prototype.map.call(r.cells, function (c) { return c.textContent; }).join('|'); }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }), text: document.getElementById('summary').textContent,
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3[0] === 'What we determined' && sum.n === 13 && sum.vis && sum.maths.every(function (k) { return k <= 1; }), 'summary: What we determined, thirteen points visible, at most one equation each ' + JSON.stringify([sum.h3, sum.n, sum.maths]));
  ok(sum.heads.join('|') === 'Parallel:|Same voltage:|Currents sum:|Resistors:|Two resistors:|Inductors:|Capacitors:|Admittances:|Impedances:|Two impedances:|AC circuit:|Current sources:|Voltage sources:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:i=i1+i2+…|slide 1 ; 1:Geq=G1+G2+…|slide 2 ; 1:1Leq=1L1+1L2|slide 3 ; 1:Ceq=C1+C2|slide 3 ; 1:Yeq=∑Yk|slides 4, 6 ; 1:1Zeq=∑1Zk|slide 4 ; 1:Zeq=Z1Z2Z1+Z2|slide 4', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  ok(sum.cmp.join(' ; ') === '|Series|Parallel ; shared|same current|same voltage ; adds|voltages|currents ; equivalent|Z, R, L add|Y, G, C add', 'series and parallel table ' + sum.cmp.join(' ; '));
  const prevFile = path.resolve(path.dirname(FILE), PREV_HREF);
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the series lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C8 v2.1.1 in this week folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(prevFile)) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C8 v2.1.1 is published with this lecture)');
  ok(/Next in Week 3: wye–delta transformation\./.test(sum.text) && sum.links.some(function (l) { return l[0] === 'C10_Wye_Delta_Transformations_v2.1.13.html' && l[1] === 'wye–delta transformation'; }), 'Next link to C10 Wye–Delta Transformations');
  ok(sum.nav.length === 11 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/\s+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  /* Phase stated for every current that has one: I_R in phase, I_L lags, I_C leads, I leads (capacitive circuit). */
  ok(/I\s*R\s*\u200b?\s*= 2∠0°, in phase with V/.test(ph) && /2\.5∠−90°, lagging V by 90°/.test(ph) && /4∠90° A, leading V by 90°/.test(ph) && /leads V by 36\.87°/.test(ph), 'phase on the page: I_R in phase, I_L lags, I_C leads, I leads');
  ok(/in phase with the voltage/.test(allNotes) && /lagging the voltage by 90 degrees/.test(allNotes) && /leading the voltage by 90 degrees/.test(allNotes) && /The current leads the voltage by 36\.87 degrees\./.test(allNotes) && !/voltage leads|voltage lags|V leads I|V lags I/.test(ph + allNotes), 'phase in the narration, stated for the current');
  /* Units: admittance, conductance and susceptance in mhos, ℧; never S or siemens. */
  ok(/℧/.test(ph) && /mhos?/.test(allNotes) && !/siemens/i.test(ph + allNotes) && !/\d\s?m?S\b/.test(ph) && !/\bmS\b/.test(ph), 'units in ℧ and mhos, never S or siemens');
  ok(!/current divider|divider/i.test(ph + allNotes), 'no current-divider content');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  /* Waves: the page plots no wave against time (slides 4 and 6 are static phasor sums), so none can run backwards. */
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Nodes a and b on the KCL and KVL figures. */
  const ab = await page.evaluate(function () { return ['par1', 'par3', 'pary', 'par4'].map(function (id) { const t = Array.prototype.map.call(document.querySelectorAll('#' + id + ' text'), function (e) { return e.textContent.trim(); }); return [id, t.filter(function (s) { return s === 'a' || s === 'node a'; }).length, t.filter(function (s) { return s === 'b' || s === 'node b'; }).length]; }); });
  ok(ab.every(function (r) { return r[1] >= 1 && r[2] >= 1; }), 'nodes a and b labelled on slides 1, 3, 4 and 5 ' + JSON.stringify(ab));
  /* Slide 2 by hand: 12 V across 2, 3, 4, 6 Ω. */
  const s2 = [2, 3, 4, 6].map(function (r) { return 12 / r; }), g2 = 1 / 2 + 1 / 3 + 1 / 4 + 1 / 6;
  ok(s2.join(',') === '6,4,3,2' && Math.abs(g2 - 1.25) < 1e-12 && Math.abs(1 / g2 - 0.8) < 1e-12 && 3 * 6 / (3 + 6) === 2, 'slide 2 by hand: 6, 4, 3, 2 A, G_eq 1.25 ℧, R_eq 0.8 Ω, 3 ∥ 6 = 2 Ω');
  const t2 = await page.evaluate(function () { return document.getElementById('slide-2').textContent.replace(/\s+/g, ' '); });
  ok(['6 + 4 + 3 + 2 = 15 A', '= 1.25 ℧', '= 0.8 Ω', '18 / 9 = 2 Ω'].every(function (s) { return t2.indexOf(s) >= 0; }), 'slide 2 numbers on the page');
  /* Slide 3 by hand. */
  const l3 = 1 / (1 / 6 + 1 / 3);
  ok(6 / 6e-3 === 1000 && 6 / 3e-3 === 2000 && Math.abs(l3 - 2) < 1e-12 && Math.abs(6 / (l3 * 1e-3) - 3000) < 1e-9 && 2 * 12 === 24 && 4 * 12 === 48 && 2 + 4 === 6, 'slide 3 by hand: 1000 and 2000 A/s, L_eq 2 mH, 24 and 48 µC, C_eq 6 µF');
  /* Slide 4: the complex plane, 240 px per ℧ about (400, 256): Y1, Y2, Y3 tip to tail, Y_eq from the origin to the last tip. */
  await goStage(page, 's4', 4);
  const ya = await page.evaluate(arrowsRead, '#pary g[data-s="5"] line');
  const yh = [[0.4, 0.3], [0, -0.5], [0.2, 1.0]], o4 = [400, 256];
  let at = o4.slice();
  yh.forEach(function (y, k) {
    const want = [at[0] + 240 * y[0], at[1] - 240 * y[1]];
    ok(Math.abs(ya[k][0] - at[0]) < 0.05 && Math.abs(ya[k][1] - at[1]) < 0.05 && Math.abs(ya[k][4] - want[0]) < TIP_TOL && Math.abs(ya[k][5] - want[1]) < TIP_TOL, 'slide 4: Y' + (k + 1) + ' from ' + at + ' to ' + want + ', drawn ' + ya[k].slice(0, 6).map(function (x) { return x.toFixed(1); }));
    at = want;
  });
  const yeq = C.add(C.add(yh[0], yh[1]), yh[2]);
  ok(Math.abs(yeq[0] - 0.6) < 1e-12 && Math.abs(yeq[1] - 0.8) < 1e-12 && Math.abs(ya[3][4] - (400 + 240 * 0.6)) < TIP_TOL && Math.abs(ya[3][5] - (256 - 240 * 0.8)) < TIP_TOL && Math.abs(ya[3][4] - at[0]) < TIP_TOL && /s-out/.test(ya[3][6]) && ya.slice(0, 3).every(function (y) { return /s-ink/.test(y[6]); }), 'slide 4 (D4): Y1–Y3 in the ink, Y_eq orange; Y_eq = 0.6 + j0.8 ends at the last tip ' + ya[3].slice(4, 6));
  const zeq = C.div([1, 0], yeq), zz = C.div(C.mul([4, 0], [0, 4]), C.add([4, 0], [0, 4]));
  ok(Math.abs(C.abs(yeq) - 1) < 1e-12 && Math.abs(C.deg(yeq) - 53.13) < 0.005 && Math.abs(C.abs(yh[2]) - 1.02) < 0.005 && Math.abs(C.abs(zeq) - 1) < 1e-12 && Math.abs(C.deg(zeq) + 53.13) < 0.005 && Math.abs(zz[0] - 2) < 1e-12 && Math.abs(zz[1] - 2) < 1e-12, 'slide 4 by hand: 1∠53.13° ℧, |Y3| 1.02, Z_eq 1∠−53.13° Ω, 4 ∥ j4 = 2 + j2 Ω');
  const t4 = await page.evaluate(function () { return document.getElementById('slide-4').textContent.replace(/\s+/g, ' '); });
  ok(['0.4 + 0 + 0.2 = 0.6 ℧', '0.3 − 0.5 + 1.0 = 0.8 ℧', '0.6 + j0.8 = 1∠53.13° ℧', '0.5 + 0.5 + 1.02 ≠ 1', '1∠−53.13° Ω', 'j16 / (4 + j4) = 2 + j2 Ω'].every(function (s) { return t4.indexOf(s) >= 0; }), 'slide 4 numbers on the page');
  /* Slide 5 by hand. */
  ok(2 + 3 === 5 && 3 - 2 === 1 && Math.abs((12 - 11) / 0.2 - 5) < 1e-12 && Math.abs(12 - 5 * 0.1 - 11.5) < 1e-12 && Math.abs(11 + 5 * 0.1 - 11.5) < 1e-12, 'slide 5 by hand: 5 A, 1 A, 5 A circulating, 11.5 V');
  /* Worked example, 50 px per A about (400, 190), I_C drawn 8 px aside. */
  await goStage(page, 's6', 5);
  const W = 1000, yR = [1 / 5, 0], yL = C.div([1, 0], [0, W * 4e-3]), yC = [0, W * 400e-6], Y = C.add(C.add(yR, yL), yC), V = [10, 0];
  const I = C.mul(Y, V), IR = C.mul(yR, V), IL = C.mul(yL, V), IC = C.mul(yC, V), IS = C.add(C.add(IR, IL), IC);
  ok(Math.abs(IS[0] - 2) < 1e-12 && Math.abs(IS[1] - 1.5) < 1e-12 && Math.abs(C.abs(IS) - 2.5) < 1e-12 && Math.abs(C.abs(IR) + C.abs(IL) + C.abs(IC) - 8.5) < 1e-12, 'worked by hand: KCL 2 + j1.5 = 2.5 A, peaks 8.5');
  ok(Math.abs(C.deg(I) - 36.87) < 0.005 && Math.abs(C.deg(Y) - 36.87) < 0.005 && Math.abs(C.abs(Y) - 0.25) < 1e-12 && C.deg(I) > 0 && Math.abs(C.deg(IL) + 90) < 1e-9 && Math.abs(C.deg(IC) - 90) < 1e-9 && Math.abs(C.deg(IR)) < 1e-9, 'worked by hand: I leads V by 36.87° (capacitive), I_L lags 90°, I_C leads 90°, I_R in phase');
  const wa = await page.evaluate(arrowsRead, '#wksvg g[data-s="4"] line, #wksvg g[data-s="5"] line');
  const off = [8, 0];
  [[IR, [400, 190], [0, 0]], [IL, [400 + 50 * IR[0], 190 - 50 * IR[1]], [0, 0]], [IC, [400 + 50 * (IR[0] + IL[0]), 190 - 50 * (IR[1] + IL[1])], off], [I, [400, 190], [0, 0]]].forEach(function (q, k) {
    const s = [q[1][0] + q[2][0], q[1][1] + q[2][1]], e = [s[0] + 50 * q[0][0], s[1] - 50 * q[0][1]], d = wa[k];
    ok(Math.abs(d[0] - s[0]) < 0.06 && Math.abs(d[1] - s[1]) < 0.06 && Math.abs(d[4] - e[0]) < TIP_TOL && Math.abs(d[5] - e[1]) < TIP_TOL, 'worked: phasor ' + ['I_R', 'I_L', 'I_C', 'I'][k] + ' from ' + s.map(function (x) { return x.toFixed(1); }) + ' to ' + e.map(function (x) { return x.toFixed(1); }) + ', drawn ' + d.slice(0, 6).map(function (x) { return x.toFixed(1); }));
  });
  ok(wa.every(function (a) { return a[7] === RED_LINE[theme]; }) && new Set(wa.slice(0, 3).map(function (a) { return a[6]; })).size === 1, 'worked (D4): I_R, I_L, I_C and the source current I all red ' + JSON.stringify(wa.map(function (a) { return a[7]; })));
  ok(Math.abs(Math.hypot(off[0], off[1]) - 8) < 1e-12 && Math.abs(off[0] * IC[0] / C.abs(IC) + off[1] * IC[1] / C.abs(IC)) < 1e-9, 'worked: I_C drawn 8 px aside, square to its direction');
  const wk = await page.evaluate(function () { return document.querySelector('#worked').textContent.replace(/\s+/g, ' '); });
  ok(['0.2 ℧', '−j0.25 ℧', 'j0.4 ℧', '0.2 + j0.15 = 0.25∠36.87° ℧', '2.5∠36.87° A', '2∠0°', '2.5∠−90°', '4∠90° A', '2 − j2.5 + j4 = 2 + j1.5 A', '2 + 2.5 + 4 = 8.5', 'leads V by 36.87°'].every(function (s) { return wk.indexOf(s) >= 0; }), 'worked example numbers on the page');
  const ilab = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#wksvg text'), function (t) { return [t.textContent.trim(), getComputedStyle(t).fill]; }).filter(function (q) { return /^I = 2\.5∠36\.87°/.test(q[0]); }); });
  ok(ilab.length === 2 && ilab.every(function (q) { return q[1] === RED_TEXT[theme]; }), 'worked: the source current\'s labels in red ' + JSON.stringify(ilab));
  /* Charge dots: moving with motion on, still when frozen; slide 3's dots only in the inductor half. */
  await goStage(page, 's3', 0);
  await seen(page, 'par3'); const d0 = await page.evaluate(dotsRead, 'par3'); await page.waitForTimeout(400); const d1 = await page.evaluate(dotsRead, 'par3');
  ok(JSON.stringify(d0) !== JSON.stringify(d1), 'slide 3: the dots move');
  let inCap = 0;
  for (let i = 0; i < 20; i++) { (await page.evaluate(dotsRead, 'par3')).forEach(function (q) { if (q[0] > 340) inCap++; }); await page.waitForTimeout(60); }
  ok(inCap === 0, 'slide 3: no dot on the capacitor side (' + inCap + ')');
  await goStage(page, 's2', 0);
  const per = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#parr .flowlayer circle'), function (c) { return c; }).length; });
  ok(per === DOTS.s2[2], 'slide 2: ' + per + ' dots, densest in the 2 Ω branch');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const f0 = await page.evaluate(dotsRead, 'parr'); await page.waitForTimeout(500); const f1 = await page.evaluate(dotsRead, 'parr');
  ok(JSON.stringify(f0) === JSON.stringify(f1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze dots: the dots stand still');
  ok(f0.every(function (q) { return (Math.abs(q[0] - 60) < 0.06 || Math.abs(q[1] - 70) < 0.06 || Math.abs(q[1] - 260) < 0.06 || [180, 320, 460, 600].some(function (x) { return Math.abs(q[0] - x) < 0.06; })); }), 'slide 2: the dots ride the wires');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  await seen(page, 'parr'); const m0 = await page.evaluate(dotsRead, 'parr'); await page.waitForTimeout(400); const m1 = await page.evaluate(dotsRead, 'parr');
  ok(JSON.stringify(m0) !== JSON.stringify(m1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the dots move');
  /* Lab: defaults, the page's experiments, random sweep (frozen, so the dots hold still). */
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const L0 = await labRead(page);
  ok(L0.eq === 'Geq = 1/2 + 1/3 + 1/4 + 1/6 = 1.25 ℧,  i = 12 × 1.25 = 15.0 A,  6.00 + 4.00 + 3.00 + 2.00 = 15.0 A' && L0.out.join('|') === '12 V|2 Ω|3 Ω|4 Ω|6 Ω' && L0.li === 'v = 12 V across every resistor; i = 15.0 A', 'lab defaults ' + L0.eq);
  for (const c of [[12, [12, 12, 12, 12], /= 0\.33 ℧, {2}i = 12 × 0\.33 = 4\.00 A, {2}1\.00 \+ 1\.00 \+ 1\.00 \+ 1\.00 = 4\.00 A$/], [12, [12, 12, 12, 4], /i = 12 × 0\.50 = 6\.00 A, {2}1\.00 \+ 1\.00 \+ 1\.00 \+ 3\.00 = 6\.00 A$/],
    [12, [8, 8, 8, 8], /= 0\.50 ℧, {2}i = 12 × 0\.50 = 6\.00 A, {2}1\.50 \+ 1\.50 \+ 1\.50 \+ 1\.50 = 6\.00 A$/], [12, [2, 3, 4, 6], /= 1\.25 ℧, {2}i = 12 × 1\.25 = 15\.0 A, {2}6\.00 \+ 4\.00 \+ 3\.00 \+ 2\.00 = 15\.0 A$/],
    [24, [6, 8, 12, 8], /= 0\.50 ℧, {2}i = 24 × 0\.50 = 12\.0 A, {2}4\.00 \+ 3\.00 \+ 2\.00 \+ 3\.00 = 12\.0 A$/]]) {
    await labCheck(page, c[0], c[1], tag + ' experiment', theme, true);
    ok(c[2].test((await labRead(page)).eq), 'lab experiment case ' + c[0] + ' V ' + c[1] + ': ' + (await labRead(page)).eq);
  }
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) await labCheck(page, Math.floor(rnd() * 25), [0, 1, 2, 3].map(function () { return 1 + Math.floor(rnd() * 23) / 2; }), tag + ' sweep', theme, n % 20 === 0);
  await labSet(page, 12, [2, 3, 4, 6]);
  await page.evaluate(function () { document.getElementById('motion').click(); });
  await seen(page, 'labpar'); const lx0 = await page.evaluate(dotsRead, 'labpar'); await page.waitForTimeout(300);
  ok(JSON.stringify(lx0) !== JSON.stringify(await page.evaluate(dotsRead, 'labpar')) && lx0.every(function (q) { return q[3] === RED_LINE[theme]; }), 'lab: the red dots move');
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['2', '6', '1', '0.5']), set(['2.03', '6.1', '−1', '0.509']), set(['abc', '', 'x', '1e']), set(['3', '5', '2', '1'])];
  });
  ok(3 * 6 / 9 === 2 && 2 + 4 === 6 && 3 - 2 === 1 && Math.abs(Math.hypot(0.3, 0.6 - 0.2) - 0.5) < 1e-12, 'exit answers by hand: 2 Ω, 6 µF, 1 A, 0.5 ℧');
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 5)' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slide 3)| ✗ try again (slide 5)| ✗ try again (slide 4)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"y": 0.5, "i": 5, "a": -36.87}, wrongs: [["y", 1.1], ["y", 0.806], ["a", 36.87]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["added the magnitudes", "minus sign", "lags V"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"y": 0.5, "i": 5, "a": -36.87}).every(function (k) { return ytr.hintText.indexOf(String({"y": 0.5, "i": 5, "a": -36.87}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1–4 fix pass defects: D3 signed susceptance (summary, exit 4, worked stage 6), voltage sources match in polarity
     (PPR note under PPR-C8-003), the model text's dot rule on shared wires (VIS-C9-001), the lab readout not in current red
     (SH-VIS-W3A-002), plate signs clear of the plates (SH-VIS-W3A-005). */
  const fx9 = await page.evaluate(function () {
    const t = function (sel) { return document.querySelector(sel).textContent.replace(/\s+/g, ' '); };
    const plates = Array.prototype.filter.call(document.querySelectorAll('#par3 text'), function (e) { return /^[+−] [+−]$/.test(e.textContent.trim()); }).map(function (e) { return +e.getAttribute('y'); });
    return { sum: t('#summary'), exit: t('.exit'), wk: t('#worked'), s5: t('#slide-5'), model: t('#model'), li: getComputedStyle(document.getElementById('li')).fill, plates: plates };
  });
  ok(/BL = −1\/\(ωL\) negative/.test(fx9.sum) && /BL = −0\.2 ℧/.test(fx9.exit) && /BL = −1\/\(ωL\) = −0\.25 ℧/.test(fx9.wk) && /B = 0\.15 ℧ > 0/.test(fx9.wk), 'signed susceptance B_L = −1/(ωL) in summary, exit 4 and worked example (D3)');
  ok(/same value and polarity/.test(fx9.sum) && /in value and polarity/.test(fx9.s5), 'ideal voltage sources in parallel: same value and polarity');
  ok(/may sit close together or overlap/.test(fx9.model), 'model text says dots of branches on a shared wire may overlap (VIS-C9-001)');
  ok(fx9.li === INK[theme], 'lab readout in the ink, not current red (SH-VIS-W3A-002) ' + fx9.li);
  ok(fx9.plates.length === 8 && fx9.plates.every(function (y) { return y <= 100 || y >= 153; }), 'slide 3 plate signs clear of the plates at 112/128 (SH-VIS-W3A-005) ' + fx9.plates);
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'i₄ rises to 3 A; i rises to 6 A');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C9-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i₄ rises to 3 A; i rises to 6 A"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C9-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C9_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Circuit Elements in Parallel v2\.1\.13 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Change one branch\ni₄ rises to 3 A; i rises to 6 A/.test(txt) && /Experiment 4: Find the resistor\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C9_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C9-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i₄ rises to 3 A; i rises to 6 A|2026-12-22|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C9-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 4 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s4-chips button')[2].click(); const b = document.querySelector('[data-p="s4"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 8' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s4"] .pl').click(); });
}
