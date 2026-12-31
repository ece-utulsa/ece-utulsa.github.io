/* Developer test of C11 Voltage Division v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c11_page_test.js <absolute path to the built C11 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, the charge dots
   shown from their stage on, in the current's red, as many as the shell's spacing rule gives) with no clipped box, no
   overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured against the shape under it or the page), no label on
   an arrow (shaft or head), a band, a curve or a dashed line, and every figure line in the colour and width it should
   have (getComputedStyle: bright primaries or the ink, never a pale grey). Then: the version in four places, the model
   text and button, the predict button, the summary (What we determined, nine points visible, at most one equation each,
   key equations one per line, the Previous link to C10 v2.0.9 in the same week folder, the next topic named without a
   link), the nodes labelled on every divider the page marks with node dots, the colours (voltages blue, currents red,
   the KVL loops blue bands), no S or siemens unit (no admittance on this page), the phase of the current stated where AC
   appears (lags with the inductor, leads with the capacitor) and no time waves (so no wave can run backwards), every
   number on slides 1 to 5 against hand solutions (the divider, the shares, the design values, the impedance and worked
   phasors, each phasor arrow's tip on its value), the charge dots (moving, still when frozen), the lab (defaults; every
   slider swept over its range; a random sweep of 200 settings against a hand solution: the live line, the current line,
   the bar's parts and labels, the dots, and the identities: each share is R_k/R_eq of the source, any two shares are in
   the ratio of their resistances, the shares add to the source (KVL), the same current v_k/R_k flows through every
   resistor, and the bar's parts add to the whole bar), the experiments' numbers in the lab, the exit ticket, the
   worksheet (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, Freeze
   dots, chips. Narration: no note ends on a comma or colon; every player played through with stand-in clips of 2 s and
   9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own clip's
   ended event and its 7.5 s stage time. With a screenshot folder, saves the header and every section at its last stage
   in both views at 1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the
   real-clip play-through is left out. Numbers are compared with a tolerance where a rounding at an exact half could go
   either way. The lab computes no power (the page has none), so no power-balance identity applies. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const TIP_TOL = 0.25;                         /* px: an arrow tip lands on its value within this (markerWidth 4 heads end 0.2 px short at 6 px) */
const VERSION = 'v2.1.10';
const TITLE = 'Voltage Division';
const PREV_HREF = 'C10_Wye_Delta_Transformations_v2.1.10.html';   /* same week folder; published with this lecture */
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'C11_VoltageDivision', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 7], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 7], ['s5', 'worked', 6]];
const N_CLIPS = 36;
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
const BAR = { x0: 150, w: 410, min: 60 };    /* px: the lab bar's left end, its length for the source voltage, the narrowest labelled part */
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
/** Whether readout s is x shown by fx, allowing either rounding where x sits within 1e-9 of an exact half. */
function shows(s, x) { const d = Math.abs(x) >= 10 ? 1 : 2, q = Math.pow(10, -d); return s === fx(x) || s === fx(x + 1e-9 * Math.max(1, Math.abs(x))) || s === fx(x - 1e-9 * Math.max(1, Math.abs(x))) || Math.abs(+s.replace('−', '-') - x) <= q / 2 + 1e-12; }
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Length of a polyline (px). */
function polyLen(p) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; }
/** Number of dots on a path of length L (px) for a dot value I (the shell's rule). */
function dotCount(L, I) { return I > 1e-6 ? Math.round(L / Math.max(DOT.gapMin, DOT.gapPerA / I)) : 0; }
/* The dividers' dot paths (the page's) and the dot value each runs at: slides 1 and 2 at their 2 A, slide 4 at 1. */
const DOTS = { s1: ['vd1', 2, dotCount(polyLen([[110, 121], [110, 40], [330, 40], [330, 250], [110, 250], [110, 169]]), 2)],
  s2: ['vd2', 2, dotCount(polyLen([[70, 126], [70, 60], [620, 60], [620, 240], [70, 240], [70, 174]]), 2)],
  s4: ['vd4', 1, dotCount(polyLen([[50, 86], [50, 50], [300, 50], [300, 170], [50, 170], [50, 134]]), 1)] };   /* figure, first stage, dot count */
const LAB_LEN = polyLen([[70, 154], [70, 70], [620, 70], [620, 270], [70, 270], [70, 206]]);
/** Voltage division by hand: v_k = R_k v / ΣR. */
function divide(R, v) { const S = R[0] + R[1] + R[2]; return R.map(function (r) { return r * v / S; }); }
/** The lab by hand: source V (V) across R (three Ω in series): R_eq, i, the shares, their sum, the lines, the bar, the dots. */
function labHand(V, R) {
  const Rq = R[0] + R[1] + R[2], i = V / Rq, v = divide(R, V), sum = v[0] + v[1] + v[2];
  const line = 'Req = ' + R.join(' + ') + ' = ' + Rq + ' Ω' + v.map(function (vk, k) { return ',  v' + (k + 1) + ' = ' + R[k] + '/' + Rq + ' × ' + V + ' = ' + fx(vk) + ' V'; }).join('') + ',  sum ' + fx(sum) + ' V';
  let x = BAR.x0;
  const bars = R.map(function (r, k) { const w = BAR.w * r / Rq, b = { x: x, w: w, label: w > BAR.min ? fx(v[k]) + ' V' : '', frac: w > BAR.min ? r + '/' + Rq : '' }; x += w; return b; });
  return { Rq: Rq, i: i, v: v, sum: sum, line: line, bars: bars, li: 'i = ' + V + ' / ' + Rq + ' = ' + fx(i) + ' A through all three', dots: dotCount(LAB_LEN, i) };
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
    red, node names orange; slide 2's share bars blue. */
async function colourChecks(page, tag, theme) {
  for (const c of [['s1', 3, 'vd1', 1], ['s1', 2, 'vd1', 0], ['s1', 4, 'vd1', 0], ['s2', 5, 'vd2', 1], ['s2', 4, 'vd2', 0], ['s4', 0, 'vd4', 1], ['s4', 1, 'vd4', 0]]) {
    await goStage(page, c[0], c[1]);
    const b = await page.evaluate(bandsRead, c[2]);
    ok(b.length === c[3] && b.every(function (q) { return q[0] === BLUE[theme] && q[1] === '10px'; }), tag + ' ' + c[0] + ' stage ' + (c[1] + 1) + ': ' + c[3] + ' blue KVL band(s) ' + JSON.stringify(b));
  }
  await goStage(page, 's1', 6);
  const t1 = await page.evaluate(textsRead, '#vd1');
  [['v₁', BLUE], ['v₂', BLUE], ['8 V', BLUE], ['4 V', BLUE], ['vout', BLUE], ['i₁', RED_TEXT], ['i₂', RED_TEXT], ['i', RED_TEXT], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['c', ORANGE_TEXT]].forEach(function (w) {
    const hits = t1.filter(function (q) { return q[0] === w[0]; });
    ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' slide 1: "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
  });
  await goStage(page, 's2', 5);
  const t2 = await page.evaluate(textsRead, '#vd2');
  [['v1', BLUE], ['v2', BLUE], ['v3', BLUE], ['i = 2 A', RED_TEXT], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['c', ORANGE_TEXT], ['d', ORANGE_TEXT]].forEach(function (w) {
    const hits = t2.filter(function (q) { return q[0] === w[0]; });
    ok(hits.length === 1 && hits[0][1] === w[1][theme], tag + ' slide 2: "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
  });
  const bars = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#vd2 rect.lbar'), function (r) { return getComputedStyle(r).fill; }); });
  ok(bars.length === 3 && bars.every(function (f) { return f === BLUE[theme]; }), tag + ' slide 2: the three share bars blue ' + bars);
  await goStage(page, 's4', 5);
  const t4 = await page.evaluate(textsRead, '#vd4');
  ok(t4.some(function (q) { return /^I = Vs \/ Zeq = 2∠−36\.87° A$/.test(q[0]) && q[1] === RED_TEXT[theme]; }), tag + ' slide 4: the current I in red');
  await goStage(page, 's5', 5);
  const t5 = await page.evaluate(textsRead, '#vd5');
  ok(t5.some(function (q) { return /2∠53\.13° A$/.test(q[0]) && q[1] === RED_TEXT[theme]; }), tag + ' worked: the current I in red');
}

/** Phasor arrows of a figure shown now: { cls, x1, y1, tip: [x, y] } with the marker tip 5 px past the line's end. */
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
  ok(model.length === 2 && model[0].indexOf('Ideal, linear, lumped elements and an ideal source. Passive sign convention throughout (C4). The divider output is unloaded: nothing is connected across it, so it draws no current. Slides 4 and 5 are sinusoidal steady state at one ω. Charge dots show the current and are slowed for display.') === 0 && /Colours: voltages blue \(on slide 4 and in the worked example told apart by line style: Vs solid, VR dashed, VL and VC dotted\), the current red, impedances in the ink, Zeq \(a sum\) and results orange\./.test(model[0]) && /ZC = jXC with XC = −1\/\(ωC\)/.test(model[0]), 'model text (the page\'s, with the D4 colours and D3 signed reactance): ' + model[0]);
  ok(/red/.test(model[1]) && /90 px divided by the current in A/.test(model[1]) && /11 px/.test(model[1]) && /2 A: 45 px/.test(model[1]) && /reference direction/.test(model[1]) && /no dots/.test(model[1]) && /schematic/.test(model[1])
    && /20 px per V/.test(model[1]) && /10 px per V/.test(model[1]) && /36\.87° for 36\.869…°/.test(model[1]) && /0 to 24 V in 1 V steps/.test(model[1]) && /1 to 20 Ω in 1 Ω steps/.test(model[1])
    && /410 px/.test(model[1]) && /60 px wide or narrower/.test(model[1]) && /two decimals below 10 and one decimal from 10 up/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^The 3 kΩ one, 6 V\./.test(a.textContent) && /three quarters of 8 V/.test(a.textContent); }), 'predict button');
  ok(near(divide([1, 3, 0], 8)[1], 6) && near(divide([1, 3, 0], 8)[0], 2), 'predict by hand: 1 kΩ and 3 kΩ across 8 V take 2 V and 6 V');
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table.keq');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      eqs: Array.prototype.map.call(li, function (e) { return (e.textContent.match(/=/g) || []).length + e.querySelectorAll('math').length; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return r.cells[0].querySelectorAll('math').length + ':' + r.cells[0].textContent.replace(/\s+/g, '') + '|' + r.cells[1].textContent; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }), text: document.getElementById('summary').textContent,
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3[0] === 'What we determined' && sum.n === 9 && sum.vis && sum.eqs.every(function (k) { return k <= 1; }), 'summary: What we determined, nine points visible, at most one equation each ' + JSON.stringify([sum.h3, sum.n, sum.eqs]));
  ok(sum.heads.join('|') === 'Same current:|Voltages sum:|Two resistors:|Any number:|Ratios:|Design:|Potentiometer:|Impedances:|Phase:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:i=vsR1+R2|slide 1 ; 1:v1=R1R1+R2vs|slide 1 ; 1:v2=R2R1+R2vs|slide 1 ; 1:vk=RkReqvs|slide 2 ; 1:vjvk=RjRk|slide 2 ; 1:vout=αvs|slide 3 ; 1:Vk=ZkZeqVs|slides 4, 5', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  const prevFile = path.resolve(path.dirname(FILE), PREV_HREF);
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the wye–delta lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C10 v2.0.9 in this week folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(prevFile)) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C10 v2.0.9 is published with this lecture)');
  ok(/Next in Week 3: current division\./.test(sum.text) && sum.links.some(function (l) { return l[0] === 'C12_Current_Division_v2.1.10.html' && l[1] === 'current division'; }), 'Next link to C12 Current Division');
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|admittance|conductance|susceptance/i.test(ph + allNotes), 'no S or siemens unit (and no admittance on this page, so no ℧ to show)');
  ok(/the current lags Vs by 36\.87°/.test(ph) && /the current leads Vs by 53\.13°/.test(ph) && /lags the source by 36\.87 degrees/.test(allNotes) && /leads the source by 53\.13 degrees/.test(allNotes)
    && /in the RL divider the current lags by 36\.87°; in the RC divider it leads by 53\.13°\. In general the net reactance decides/.test(ph) && !/lags the source with an inductor/.test(ph), 'phase of the current stated, the summary line scoped to the RL and RC examples (item 22, PPR-C11-001)');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Nodes named on every divider the page marks with node dots. */
  const nodes = await page.evaluate(function () { return ['vd1', 'vd2', 'vd3'].map(function (id) { return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^[a-d]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(''), document.querySelectorAll('#' + id + ' circle.fink').length]; }); });
  ok(JSON.stringify(nodes) === JSON.stringify([['vd1', 'abc', 3], ['vd2', 'abcd', 4], ['vd3', 'abc', 3]]), 'nodes named and dotted: slide 1 a, b, c; slide 2 a, b, c, d; slide 3 a, b, c ' + JSON.stringify(nodes));
  /* Slides 1 to 3 by hand. */
  const s1 = divide([4, 2, 0], 12), s2 = divide([2, 4, 6], 24);
  ok(near(12 / 6, 2) && near(s1[0], 8) && near(s1[1], 4) && near(s1[0] + s1[1], 12), 'slide 1 by hand: i = 2 A, 8 V and 4 V, adding to 12 V');
  ok(near(s2[0], 4) && near(s2[1], 8) && near(s2[2], 12) && near(s2[1] / s2[0], 2) && near(s2[0] + s2[1] + s2[2], 24) && near(24 / 12, 2), 'slide 2 by hand: 4, 8, 12 V, ratio 2, sum 24 V, i = 2 A');
  ok(near(divide([10, 10, 0], 5)[1], 2.5) && near(3.3 / 5, 0.66) && near(3.3 / (1.7 + 3.3), 0.66) && near(divide([1.7, 3.3, 0], 5)[1], 3.3) && near(5 / 5, 1) && near(0.3 * 5, 1.5) && near(54 / 180, 0.3), 'slide 3 by hand: 2.5 V, ratio 0.66, 3.3 V, 1 mA, α = 0.3 gives 1.5 V (the wiper drawn 0.3 of the way up)');
  let seed = 41;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let good = 0;
  for (let n = 0; n < 500; n++) {
    const R = [0.1 + rnd() * 100, 0.1 + rnd() * 100, 0.1 + rnd() * 100], v = 0.1 + rnd() * 50, sh = divide(R, v), i = v / (R[0] + R[1] + R[2]);
    if (near(sh[0] + sh[1] + sh[2], v) && sh.every(function (x, k) { return near(x, R[k] * i); }) && near(sh[1] / sh[0], R[1] / R[0])) good++;
  }
  ok(good === 500, 'divider by hand, 500 random chains: shares add to the source, each is R_k i, ratios follow the resistances (' + good + ')');
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/[\s\u200b]+/g, ' '); }, id); };
  const p1 = await tx('slide-1'), p2 = await tx('slide-2'), p3 = await tx('slide-3'), p4 = await tx('slide-4'), p5 = await tx('worked');
  ok(['i = 12 / 6 = 2 A.', 'v₁ = 4 × 12 / 6 = 8 V.', 'v₂ = 2 × 12 / 6 = 4 V', '8 + 4 = 12 V', 'KCL at b: i₁ − i₂ = 0', '−vs + v₁ + v₂ = 0'].every(function (s) { return p1.indexOf(s) >= 0; }), 'slide 1 numbers on the page');
  ok(['series: Req = 2 + 4 + 6 = 12 Ω', 'i = 24 / 12 = 2 A', '2/12 × 24 = 4 V', '4/12 × 24 = 8 V', '6/12 × 24 = 12 V', 'v₂ / v₁ = R₂ / R₁ = 2', '4 + 8 + 12 = 24 V (KVL)'].every(function (s) { return p2.indexOf(s) >= 0; }), 'slide 2 numbers on the page');
  ok(['5 × 10 / 20 = 2.5 V', 'a ratio of 0.66, so R₂ = 3.3 kΩ and R₁ = 1.7 kΩ', '5 × 3.3 / 5 = 3.3 V, and i = 5 V / 5 kΩ = 1 mA', 'vout = 0.3 × 5 = 1.5 V'].every(function (s) { return p3.indexOf(s) >= 0; }), 'slide 3 numbers on the page');
  /* Slide 4 and the worked example by hand (complex numbers). */
  const z4 = C.add([4, 0], [0, 3]), vr4 = C.div(C.mul([4, 0], [10, 0]), z4), vl4 = C.div(C.mul([0, 3], [10, 0]), z4), i4 = C.div([10, 0], z4), sum4 = C.add(vr4, vl4);
  ok(near(C.abs(z4), 5) && Math.abs(C.deg(z4) - 36.87) < 0.005 && near(C.abs(vr4), 8) && Math.abs(C.deg(vr4) + 36.87) < 0.005 && near(vr4[0], 6.4) && near(vr4[1], -4.8) && near(C.abs(vl4), 6) && Math.abs(C.deg(vl4) - 53.13) < 0.005
    && near(vl4[0], 3.6) && near(vl4[1], 4.8) && near(sum4[0], 10) && Math.abs(sum4[1]) < 1e-12 && near(C.abs(vr4) + C.abs(vl4), 14) && near(C.abs(i4), 2) && Math.abs(C.deg(i4) + 36.87) < 0.005, 'slide 4 by hand: 5∠36.87° Ω, 8∠−36.87° V, 6∠53.13° V, sum 10 V, magnitudes 14, I = 2∠−36.87° A (lags)');
  const z7 = C.add(C.add([3, 0], [0, 8]), [0, -4]), vl7 = C.div(C.mul([0, 8], [10, 0]), z7);
  ok(near(z7[0], 3) && near(z7[1], 4) && near(C.abs(z7), 5) && Math.abs(C.deg(z7) - 53.13) < 0.005 && near(C.abs(vl7), 16), 'slide 4 by hand: 3 + j8 − j4 = 5∠53.13° Ω, |V_L| = 16 V');
  ok(['= 5∠36.87° Ω', 'VR = 4 × 10 / (5∠36.87°) = 8∠−36.87° V', 'VL = (3∠90°) × 10 / (5∠36.87°) = 6∠53.13° V', '(6.4 − j4.8) + (3.6 + j4.8) = 10 V', 'magnitudes: 8 + 6 = 14 ≠ 10', 'I = Vs / Zeq = 2∠−36.87° A', 'Zeq = 3 + j4 = 5∠53.13° Ω', '|VL | = 8 × 10 / 5 = 16 V > 10 V'].every(function (s) { return p4.indexOf(s) >= 0; }), 'slide 4 numbers on the page');
  const zw = C.add([6, 0], [0, -8]), vrw = C.div(C.mul([6, 0], [20, 0]), zw), vcw = C.div(C.mul([0, -8], [20, 0]), zw), iw = C.div([20, 0], zw), sumw = C.add(vrw, vcw);
  ok(near(C.abs(zw), 10) && Math.abs(C.deg(zw) + 53.13) < 0.005 && near(C.abs(vrw), 12) && Math.abs(C.deg(vrw) - 53.13) < 0.005 && near(vrw[0], 7.2) && near(vrw[1], 9.6) && near(C.abs(vcw), 16) && Math.abs(C.deg(vcw) + 36.87) < 0.005
    && near(vcw[0], 12.8) && near(vcw[1], -9.6) && near(sumw[0], 20) && Math.abs(sumw[1]) < 1e-12 && near(C.abs(vrw) + C.abs(vcw), 28) && near(C.abs(iw), 2) && Math.abs(C.deg(iw) - 53.13) < 0.005, 'worked by hand: 10∠−53.13° Ω, 12∠53.13° V, 16∠−36.87° V, sum 20 V, magnitudes 28, I = 2∠53.13° A (leads)');
  ok(['= 10∠−53.13° Ω', 'VR = 6 × 20 / (10∠−53.13°) = 12∠53.13° V', 'VC = (8∠−90°) × 20 / (10∠−53.13°) = 16∠−36.87° V', 'KVL: (7.2 + j9.6) + (12.8 − j9.6) = 20 V = Vs', 'magnitudes: 12 + 16 = 28 V', 'I = 20 / (10∠−53.13°) = 2∠53.13° A'].every(function (s) { return p5.indexOf(s) >= 0; }), 'worked example numbers on the page');
  /* Phasor arrows: each tip on its value (slide 4: origin 400,190, 20 px per V; worked: origin 400,180, 10 px per V). */
  const tipAt = function (a, x, y) { return Math.abs(a.tip[0] - x) < TIP_TOL && Math.abs(a.tip[1] - y) < TIP_TOL; };
  await goStage(page, 's4', 6);
  const a4 = await page.evaluate(arrowsRead, 'vd4');
  const P4 = function (z) { return [400 + 20 * z[0], 190 - 20 * z[1]]; };
  const b4 = a4.filter(function (a) { return /s-blue/.test(a.cls); }), r4 = b4[0], l4 = b4[1], s4 = b4[2];   /* D4: all voltages blue, in DOM order V_R, V_L, V_s */
  ok(!!r4 && !!l4 && !!s4 && r4.x1 === 400 && r4.y1 === 190 && tipAt(r4, P4(vr4)[0], P4(vr4)[1]) && l4.x1 === P4(vr4)[0] && l4.y1 === P4(vr4)[1] && tipAt(l4, P4(sum4)[0], P4(sum4)[1]) && tipAt(s4, P4([10, 0])[0], P4([10, 0])[1]),
    'slide 4: V_R from the origin, V_L from its tip, both tips and V_s\'s on their values ' + JSON.stringify(a4));
  await goStage(page, 's5', 5);
  const a5 = await page.evaluate(arrowsRead, 'vd5');
  const P5 = function (z) { return [400 + 10 * z[0], 180 - 10 * z[1]]; };
  const b5 = a5.filter(function (a) { return /s-blue/.test(a.cls); }), r5 = b5[0], c5 = b5[1], s5 = b5[2];   /* D4: all voltages blue, in DOM order V_R, V_C, V_s */
  ok(!!r5 && !!c5 && !!s5 && r5.x1 === 400 && r5.y1 === 180 && tipAt(r5, P5(vrw)[0], P5(vrw)[1]) && c5.x1 === P5(vrw)[0] && c5.y1 === P5(vrw)[1] && tipAt(c5, P5(sumw)[0], P5(sumw)[1]) && tipAt(s5, P5([20, 0])[0], P5([20, 0])[1]),
    'worked: V_R from the origin, V_C from its tip, both tips and V_s\'s on their values ' + JSON.stringify(a5));
  /* Charge dots: moving with motion on, still when frozen, on the wires. */
  await goStage(page, 's2', 1);
  await seen(page, 'vd2'); const d0 = await page.evaluate(dotsRead, 'vd2'); await page.waitForTimeout(400); const d1 = await page.evaluate(dotsRead, 'vd2');
  ok(JSON.stringify(d0) !== JSON.stringify(d1), 'slide 2: the dots move');
  await page.click('#motion');
  const f0 = await page.evaluate(dotsRead, 'vd2'); await page.waitForTimeout(500); const f1 = await page.evaluate(dotsRead, 'vd2');
  ok(JSON.stringify(f0) === JSON.stringify(f1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze: the dots stand still');
  ok(f0.every(function (q) { return Math.abs(q[0] - 70) < 0.06 || Math.abs(q[0] - 620) < 0.06 || Math.abs(q[1] - 60) < 0.06 || Math.abs(q[1] - 240) < 0.06; }), 'slide 2: the dots ride the loop');
  await page.click('#motion');
  await seen(page, 'vd2'); const m0 = await page.evaluate(dotsRead, 'vd2'); await page.waitForTimeout(400); const m1 = await page.evaluate(dotsRead, 'vd2');
  ok(JSON.stringify(m0) !== JSON.stringify(m1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the dots move');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 24, [2, 4, 6]);
  const L0 = await labRead(page);
  ok(L0.eq === 'Req = 2 + 4 + 6 = 12 Ω,  v1 = 2/12 × 24 = 4.00 V,  v2 = 4/12 × 24 = 8.00 V,  v3 = 6/12 × 24 = 12.0 V,  sum 24.0 V' && L0.li === 'i = 24 / 12 = 2.00 A through all three'
    && L0.bars.map(function (b) { return b.t + ' ' + b.f; }).join('|') === '4.00 V 2/12|8.00 V 4/12|12.0 V 6/12', 'lab defaults ' + L0.eq + ' / ' + L0.li);
  await seen(page, 'vdlab'); const lx0 = await page.evaluate(dotsRead, 'vdlab'); await page.waitForTimeout(300);
  ok(lx0.length === dotCount(LAB_LEN, 2) && JSON.stringify(lx0) !== JSON.stringify(await page.evaluate(dotsRead, 'vdlab')) && lx0.every(function (q) { return q[3] === RED_LINE[theme]; }), 'lab: the red dots move, 45 px apart at 2 A');
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step].join(','); }; return s('Vs') === '0,24,1' && ['R1', 'R2', 'R3'].every(function (id) { return s(id) === '1,20,1'; }); }), 'lab sliders: source 0–24 V in 1 V steps, resistors 1–20 Ω in 1 Ω steps');
  for (const c of [[12, [10, 10, 10], '4.00 V|4.00 V|4.00 V'], [12, [10, 20, 10], '3.00 V|6.00 V|3.00 V'], [18, [3, 6, 9], '3.00 V|6.00 V|9.00 V'], [9, [3, 6, 9], '1.50 V|3.00 V|4.50 V'], [12, [5, 10, 5], '3.00 V|6.00 V|3.00 V']]) {
    await labCheck(page, c[0], c[1], tag + ' experiment', theme, true);
    const r = await labRead(page);
    ok(r.bars.map(function (b) { return b.t; }).join('|') === c[2], 'lab experiment ' + c[0] + ' V ' + c[1] + ': shares ' + r.bars.map(function (b) { return b.t; }));
  }
  const e2 = divide([10, 20, 10], 12), e3 = divide([3, 6, 9], 18), e3b = divide([3, 6, 9], 9), e4 = divide([5, 10, 5], 12);
  ok(divide([10, 10, 10], 12).every(function (x) { return near(x, 4); }) && near(e2[1], 6) && near(e2[0], 3) && near(e2[2], 3) && near(e3[1] / e3[0], 2) && near(e3b[1] / e3b[0], 2) && near(e3b[0], 1.5) && near(e4[1], 6) && near(5 + 5, 10), 'experiments by hand: 4 V each; 3, 6, 3 V; ratio 2 at 18 V and at 9 V; R₂ = 10 Ω gives 6 V');
  const xp = await tx('experiments');
  ok(['4 V each', 'v₂ = 20/40 × 12 = 6 V, and v₁ = v₃ = 3 V', '18 V gives 3, 6 and 9 V, so v₂/v₁ = 2', 'R₂ = R₁ + R₃ = 10 Ω'].every(function (s) { return xp.indexOf(s) >= 0; }), 'experiments\' answers on the page');
  seed = 29;
  for (let n = 0; n < SWEEP_N; n++) await labCheck(page, Math.floor(rnd() * 25), [1 + Math.floor(rnd() * 20), 1 + Math.floor(rnd() * 20), 1 + Math.floor(rnd() * 20)], tag + ' sweep', theme, n % 20 === 0);
  await labSet(page, 24, [2, 4, 6]);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['9', '10', '3', '8']), set(['9.1', '9.9', '−3', '7.5']), set(['abc', '', 'x', '1e']), set(['1', '2', '4', '6'])];
  });
  ok(near(divide([1, 3, 0], 12)[1], 9) && near(divide([5, 10, 15], 30)[1], 10) && near((5 - 2) / (2 / 2), 3) && near(C.abs(C.div(C.mul([0, 8], [10, 0]), [6, 8])), 8), 'exit answers by hand: 9 V, 10 V, 3 kΩ, 8 V');
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 3)' && ex[1][1][3] === ' ✗ try again (slide 4)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 1)| ✗ try again (slide 2)| ✗ try again (slide 3)| ✗ try again (slide 4)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"m": 12, "a": 22.62, "r": 5}, wrongs: [["m", 9.18], ["a", 67.38], ["a", 90], ["r", 3.82]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["divides by 5 \\+ 12", "angle of Z", "angle of Z", "divides by 5 \\+ 12"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"m": 12, "a": 22.62, "r": 5}).every(function (k) { return ytr.hintText.indexOf(String({"m": 12, "a": 22.62, "r": 5}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1–4 fix pass defects (C11): D4 voltages blue by line style with keys that say so (SH-VIS-W34-02), node b's
     label clear of the ring (VIS-C11-001), the share labels clear of the boxes (VIS-C11-002), the 3.3 V chip from SHOWN. */
  const fx11 = await page.evaluate(function () {
    const dash = function (id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' line[marker-end]'), function (e) { return (e.getAttribute('class').match(/s-\w+/) || [''])[0] + ':' + (e.getAttribute('stroke-dasharray') || 'solid'); }); };
    const key = function (id) { return document.getElementById(id).closest('.fig').parentNode.querySelector('.key').textContent.replace(/\s+/g, ' ').trim(); };
    const ring = document.querySelector('#vd1 circle.ring-o').getBBox(), b = Array.prototype.find.call(document.querySelectorAll('#vd1 text'), function (e) { return e.textContent === 'b'; }).getBBox();
    const top = function (id) { const box = document.querySelector('#' + id + ' rect.bgf').getBBox(); return Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^V[RLC]/.test(e.textContent.replace(/\u200b/g, '')) && +e.getAttribute('y') < box.y; }).map(function (e) { const r = e.getBBox(); return box.y - (r.y + r.height); }); };
    return { d4: dash('vd4'), d5: dash('vd5'), k4: key('vd4'), k5: key('vd5'), bGap: ring.x - (b.x + b.width), t4: top('vd4'), t5: top('vd5'), chip: document.querySelectorAll('#s3-chips button')[2].textContent };
  });
  ok(fx11.d4.join('|') === 's-blue:12 6|s-blue:3 5|s-blue:solid' && fx11.d5.join('|') === 's-blue:12 6|s-blue:3 5|s-blue:solid', 'slide 4 and worked: every voltage phasor blue, V_R dashed, V_L / V_C dotted, V_s solid (D4) ' + JSON.stringify([fx11.d4, fx11.d5]));
  ok(fx11.k4 === 'voltages: Vs solid, VR dashed, VL dotted current I impedance Zeq, results' && fx11.k5 === 'voltages: Vs solid, VR dashed, VC dotted current I impedance Zeq', 'keys name the line styles (D4) ' + JSON.stringify([fx11.k4, fx11.k5]));
  ok(fx11.bGap >= 2, 'slide 1: node b label clear of the stage-2 ring (VIS-C11-001) ' + fx11.bGap);
  ok(fx11.t4.length === 2 && fx11.t5.length === 2 && fx11.t4.concat(fx11.t5).every(function (g) { return g >= 0; }), 'share labels above the boxes clear of them (VIS-C11-002) ' + JSON.stringify([fx11.t4, fx11.t5]));
  ok(fx11.chip === '3 3.3 V', 'slide 3 chip 3 reads 3.3 V (from SHOWN, CQ-C11-001) ' + fx11.chip);
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'v₁ = v₂ = v₃ = 4 V');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C11-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"v₁ = v₂ = v₃ = 4 V"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C11-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C11_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Voltage Division v2\.1\.10 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Equal resistors\nv₁ = v₂ = v₃ = 4 V/.test(txt) && /Experiment 4: Find R₂\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C11_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C11-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|v₁ = v₂ = v₃ = 4 V|2026-12-22|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C11-worksheet', b); }, bad);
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
async function labSet(page, V, R) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['R1', o[1][0]], ['R2', o[1][1]], ['R3', o[1][2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, R]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    return { eq: g('liveeq').textContent, li: g('li').textContent, lvs: g('lvs').textContent,
      out: ['vVs', 'vR1', 'vR2', 'vR3'].map(function (id) { return g(id).textContent; }),
      vt: ['Vs', 'R1', 'R2', 'R3'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Vs', 'R1', 'R2', 'R3'].map(function (id) { return +g(id).value; }),
      bars: [0, 1, 2].map(function (k) { return { x: +g('lb' + k).getAttribute('x'), w: +g('lb' + k).getAttribute('width'), tx: +g('lt' + k).getAttribute('x'), t: g('lt' + k).textContent,
        fx: +g('lf' + k).getAttribute('x'), f: g('lf' + k).textContent, fill: getComputedStyle(g('lb' + k)).fill, tw: g('lt' + k).getBBox().width }; }),
      dots: document.querySelectorAll('#vdlab .flowlayer circle').length, label: g('vdlab').getAttribute('aria-label'),
      subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
const LINE_RE = /^Req = (\d+) \+ (\d+) \+ (\d+) = (\d+) Ω, {2}v1 = (\d+)\/(\d+) × (\d+) = ([\d.]+) V, {2}v2 = (\d+)\/(\d+) × (\d+) = ([\d.]+) V, {2}v3 = (\d+)\/(\d+) × (\d+) = ([\d.]+) V, {2}sum ([\d.]+) V$/;
/** Check one lab setting against the hand solution and the physics identities. */
async function labCheck(page, V, R, tag, theme, audits) {
  await labSet(page, V, R);
  const L = await labRead(page), h = labHand(V, R), where = tag + ' lab ' + V + ' V ' + R.join('/');
  const m = L.eq.match(LINE_RE);
  ok(!!m, where + ': live line format "' + L.eq + '"');
  ok(L.eq === h.line || (!!m && [m[1], m[2], m[3], m[4]].join(',') === R.concat([h.Rq]).join(',') && [5, 9, 13].every(function (j, k) { return +m[j] === R[k] && +m[j + 1] === h.Rq && +m[j + 2] === V && shows(m[j + 3], h.v[k]); }) && shows(m[17], h.sum)),
    where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.subs === 'eq|1|2|3', where + ': live line subscripts ' + L.subs);
  ok(L.li === h.li || (L.li.replace(/[\d.]+ A through all three$/, '') === h.li.replace(/[\d.]+ A through all three$/, '') && shows(L.li.match(/([\d.]+) A through/)[1], h.i)), where + ': current line "' + L.li + '"');
  ok(L.lvs === V + ' V', where + ': source "' + L.lvs + '"');
  ok(L.out.join('|') === [V + ' V'].concat(R.map(function (r) { return r + ' Ω'; })).join('|') && L.vt.join('|') === [V + ' volts'].concat(R.map(function (r) { return r + ' ohms'; })).join('|'), where + ': readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [V].concat(R).join('|'), where + ': slider values ' + L.val);
  ok(L.dots === h.dots, where + ': ' + L.dots + ' dots, want ' + h.dots);
  ok(L.label === 'A three-resistor voltage divider. ' + L.eq + '. ' + L.li + '.', where + ': figure label');
  ok(L.bars.every(function (b) { return b.fill === BLUE[theme]; }), where + ': every share bar blue (voltage) ' + L.bars.map(function (b) { return b.fill; }));
  L.bars.forEach(function (b, k) {
    const hb = h.bars[k];
    ok(Math.abs(b.x - hb.x) < 0.06 && Math.abs(b.w - hb.w) < 0.06 && Math.abs(b.tx - (hb.x + hb.w / 2)) < 0.06 && Math.abs(b.fx - (hb.x + hb.w / 2)) < 0.06
      && (b.t === hb.label || (!!hb.label && shows(b.t.replace(' V', ''), h.v[k]))) && b.f === hb.frac, where + ': bar ' + (k + 1) + ' ' + JSON.stringify(b) + ' vs ' + JSON.stringify(hb));
    if (b.t) ok(b.tw + 3 < b.w, where + ': bar ' + (k + 1) + ' label (' + b.tw.toFixed(1) + ' px) inside its part (' + b.w.toFixed(1) + ' px)');
  });
  ok(Math.abs(L.bars[2].x + L.bars[2].w - (BAR.x0 + BAR.w)) < 0.11, where + ': the parts add to the whole bar (the shares add to the source, to scale; x and width each drawn to 0.1 px)');
  /* identities, by hand from the sliders' values */
  const vv = h.v;
  ok(near(vv[0] + vv[1] + vv[2], V), where + ': KVL, the shares add to the source');
  ok(vv.every(function (vk, k) { return near(vk / R[k], h.i); }), where + ': the same current v_k/R_k through every resistor');
  ok([[0, 1], [1, 2], [2, 0]].every(function (p) { return V === 0 || near(vv[p[0]] / vv[p[1]], R[p[0]] / R[p[1]]); }), where + ': any two shares in the ratio of their resistances');
  ok(vv.every(function (vk, k) { return near(vk, R[k] / h.Rq * V); }), where + ': each share is R_k/R_eq of the source');
  /* identities from the printed numbers, within their rounding */
  if (m) {
    const pv = [+m[8], +m[12], +m[16]], psum = +m[17], pi = +L.li.match(/= ([\d.]+) A/)[1];
    const tol = function (x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; };
    ok(Math.abs(pv[0] + pv[1] + pv[2] - psum) <= tol(pv[0]) + tol(pv[1]) + tol(pv[2]) + tol(psum) + 1e-9, where + ': printed shares add to the printed sum');
    ok(Math.abs(psum - V) <= tol(psum) + 1e-9, where + ': printed sum is the source (KVL)');
    ok(pv.every(function (x, k) { return Math.abs(x / R[k] - pi) <= tol(x) / R[k] + tol(pi) + 1e-9; }), where + ': printed v_k/R_k all equal the printed i');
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
  ok(/\n {2}Version: v2\.1\.10\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C11 · Voltage Division/.test(html), 'header comment version and owner line');
  ok(/C11_Voltage_Division_v2\.1\.10\.html$/.test(FILE) && /\/Week_03\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-six embedded clips');
  ok(/en-GB-LibbyNeural, rate -4 %/.test(html), 'header names the voice en-GB-LibbyNeural at −4 %');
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
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').hidden = true; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').hidden = false; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').hidden = true; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').hidden = false; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view (labels, overlaps). */
      for (const c of [[0, [1, 1, 1]], [24, [20, 20, 20]], [24, [1, 20, 20]], [24, [20, 1, 1]], [1, [1, 1, 20]], [24, [1, 1, 1]], [13, [19, 7, 3]], [24, [3, 3, 20]], [0, [20, 1, 20]], [7, [6, 6, 20]]]) await labCheck(page, c[0], c[1], tag + ' ends', theme, true);
      for (let k = 0; k < 4; k++) for (let r = k ? 1 : 0; r <= (k ? 20 : 24); r += 3) { const S = [24, 2, 4, 6]; S[k] = r; await labCheck(page, S[0], S.slice(1), tag + ' slider ' + k + ' sweep', theme, vw.w === 1366); }
      await labSet(page, 24, [2, 4, 6]);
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
