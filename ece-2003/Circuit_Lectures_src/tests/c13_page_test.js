/* Developer test of C13 Linearity and Superposition v1.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c13_page_test.js <absolute path to the built C13 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, slide 3's charge
   dots shown from their circuit's stage on, in the current's red, as many as the shell's spacing rule gives) with no
   clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured
   against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and every
   figure line in the colour and width it should have (getComputedStyle: bright primaries or the ink, never a pale grey).
   Then: the version in four places, the model text and button, the predict button, the summary (What we determined,
   eight points visible, one equation per line, key equations one per line, the Previous link to C12 v2.0.1 in the Week 3
   folder (a warning, not a failure, while that file is absent), the Next link to C14 Source Transformation v1.0.0 in this
   week folder (a warning, not a failure, while that file is absent)), the nodes labelled
   on every figure the page marks with node dots, the colours (voltages blue, currents red, powers green, nodes orange,
   the bars of v_a blue and of power green), ℧ for the admittance and no S or siemens unit, "mhos" in the narration, no
   AC on the page (so no phase to state) and no time waves, every number on slides 1 to 5 against hand solutions (the v–i
   line, the nodal solution, the linearity constants, each source alone, the signed sum, the powers and the cross term,
   the worked example and its KCL check), the charge dots (moving, still when frozen), the lab (defaults; every slider
   swept over its range with each source on and off; a random sweep of 200 settings against a hand solution (a nodal
   solve of the whole circuit written for this test): the readouts, the live line, the bar, the sources drawn on or
   off, and the superposition identities: the full solution equals the sum of the one-source solutions for v_a and for
   every branch current (i1 in R1, i2 in R2, the voltage source's current) and for the current source's voltage, KCL at
   node a, KVL round both loops, linearity (doubling a source doubles its part and leaves the other), and power NOT
   superposed (P − (P1 + P2) is the cross term 2 v1 v2/R2, never zero when both parts are), on the page's printed numbers
   within their rounding), the experiments' numbers in the lab, the exit ticket (9, 3, 32, 24), the worksheet (stored,
   restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, Freeze dots, chips.
   Narration: no note ends on a comma or colon; every player played through with stand-in clips of 2 s and 9 s on a fake
   clock, and once more with the real clips in real time: each stage changes only after its own clip's ended event and
   its 7.5 s stage time. With a screenshot folder, saves the header and every section at its last stage in both views at
   1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through
   is left out. Numbers are compared with a tolerance where a rounding at an exact half could go either way. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.1.14';
const TITLE = 'Linearity and Superposition';
const PREV_HREF = '../Week_03/C12_Current_Division_v2.1.14.html';   /* published with this lecture */
const NEXT_HREF = 'C14_Source_Transformation_v1.1.14.html';         /* C14, published with this version */
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'C13_Superposition', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 7], ['s3', 'slide-3', 7], ['s4', 'slide-4', 6], ['s5', 'worked', 6]];
const N_CLIPS = 36;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' }, RED_LINE = { light: 'rgb(224, 0, 18)', dark: 'rgb(255, 61, 61)' };
const GREEN_LINE = { light: 'rgb(0, 164, 60)', dark: 'rgb(31, 224, 90)' };
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const GREEN_TEXT = { light: 'rgb(0, 122, 53)', dark: 'rgb(31, 224, 90)' };     /* --x-in */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const PAGE = { light: 'rgb(255, 255, 255)', dark: 'rgb(14, 17, 22)' };         /* --bg: text written inside a solid bar */
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const DOT = { gapMin: 11, gapPerA: 90 };     /* the shell's DOT_STYLE.colour spacing: max(gapMin, gapPerA / I) px */
const DOT_A = 0.5;                           /* A per dot unit on slide 3 (45 / i apart) */
const BAR = { x0: 40, len: 600, vMin: 30 };  /* px, px, V: the lab bar */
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
/** Number of dots on a path of length L for a dot value I (the shell's rule). */
function dotCount(L, I) { return I > 1e-6 ? Math.round(L / Math.max(DOT.gapMin, DOT.gapPerA / I)) : 0; }
/* Slide 3's dot paths (the page's) and their currents by hand: V_s alone 12/(4 + 12) A round the loop; I_s alone 2 A
   splitting 12/16 of it into R1 and 4/16 into R2. */
const S3_DOTS = {
  left: dotCount(polyLen([[40, 98], [40, 30], [200, 30], [200, 210], [40, 210], [40, 142]]), 12 / 16 / DOT_A),
  right: dotCount(polyLen([[320, 96], [320, 30], [200, 30], [200, 210], [320, 210], [320, 144]]), 2 * 4 / 16 / DOT_A)
    + dotCount(polyLen([[320, 96], [320, 30], [40, 30], [40, 210], [320, 210], [320, 144]]), 2 * 12 / 16 / DOT_A)
};
/** The two-source circuit by hand, a nodal solve written for this test: V through R1 to node a, I into node a, R2 from node
    a to the bottom. Returns node a's voltage va, i1 (in R1 toward a), i2 (down R2), iV (out of the voltage source's +
    terminal, = i1), vI (across the current source, + at its arrow end, = va). A source turned off: V = 0 (short), I = 0 (open). */
function circuit(V, I, R1, R2) {
  /* KCL at a: (va − V)/R1 + va/R2 − I = 0, so va (1/R1 + 1/R2) = V/R1 + I */
  const G = 1 / R1 + 1 / R2, va = (V / R1 + I) / G, i1 = (V - va) / R1, i2 = va / R2;
  return { va: va, i1: i1, i2: i2, iV: i1, vI: va };
}
/** The lab by hand: the parts, v_a, the powers, the readouts, the live line and the bar. */
function labHand(V, I, R1, R2, onV, onI) {
  const k1 = R2 / (R1 + R2), k2 = R1 * R2 / (R1 + R2), v1 = onV ? circuit(V, 0, R1, R2).va : 0, v2 = onI ? circuit(0, I, R1, R2).va : 0, v = v1 + v2;
  const P = v * v / R2, P1 = v1 * v1 / R2, P2 = v2 * v2 / R2, sc = BAR.len / Math.max(BAR.vMin, v);
  return { k1: k1, k2: k2, v1: v1, v2: v2, v: v, P: P, P1: P1, P2: P2,
    lv1: 'from Vₛ: ' + fx(v1) + ' V', lv2: 'from Iₛ: ' + fx(v2) + ' V', lvt: 'VA = ' + fx(v) + ' V', lp: 'power in R₂: ' + nd(P, 2) + ' W',
    lp2: onV && onI ? 'each alone: ' + nd(P1, 2) + ' + ' + nd(P2, 2) + ' = ' + nd(P1 + P2, 2) + ' W' : '',
    line: 'k1 = ' + R2 + '/(' + R1 + ' + ' + R2 + ') = ' + nd(k1, 3) + ',  k2 = ' + R1 + ' × ' + R2 + '/(' + R1 + ' + ' + R2 + ') = ' + fx(k2) + ' Ω,  VA = ' + nd(k1, 3) + ' × ' + (onV ? V : 0) + ' + ' + fx(k2) + ' × ' + (onI ? I : 0) + ' = ' + fx(v1) + ' + ' + fx(v2) + ' = ' + fx(v) + ' V',
    bars: [{ x: BAR.x0, w: v1 * sc }, { x: BAR.x0 + v1 * sc, w: v2 * sc }] };
}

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
/** The fills of the visible rects of a figure with class cls. */
function rectsRead(a) {
  return Array.prototype.filter.call(document.querySelectorAll(a[0] + ' rect.' + a[1]), function (e) { return !e.closest('.off'); }).map(function (e) { return getComputedStyle(e).fill; });
}
/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, nodes orange; the bars of v_a
    both full blue and of power green. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 'op', 3);
  colours(await page.evaluate(textsRead, '#opsvg'), [['Σ i = 0', RED_TEXT], ['Σ v = 0', BLUE], ['v = v′ + v″', BLUE]], 'opening stage 4');
  await goStage(page, 's2', 1);
  colours(await page.evaluate(textsRead, '#ls2'), [['i₁', RED_TEXT], ['i₂', RED_TEXT], ['2 A', RED_TEXT], ['VA', BLUE], ['node A', ORANGE_TEXT], ['b', ORANGE_TEXT], ['i₁ + 2 − i₂ = 0', RED_TEXT]], 'slide 2 stage 2');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(textsRead, '#ls2'), [['5 = VA/3, so VA = 15 V', BLUE]], 'slide 2 stage 5');
  await goStage(page, 's2', 6);
  colours(await page.evaluate(textsRead, '#ls2'), [['12 V gives 0.75 × 12 = 9 V;  2 A gives 3 × 2 = 6 V;  9 + 6 = 15 V', BLUE]], 'slide 2 stage 7');
  await goStage(page, 's3', 1);
  colours(await page.evaluate(textsRead, '#ls3'), [['VA′ = 9 V', BLUE], ['Vs alone', BLUE], ['Is alone', RED_TEXT], ['2 A', RED_TEXT], ['open', ORANGE_TEXT], ['short', ORANGE_TEXT], ['A', ORANGE_TEXT]], 'slide 3 stage 2');
  await goStage(page, 's3', 3);
  colours(await page.evaluate(textsRead, '#ls3'), [['VA″ = 6 V', BLUE], ['voltage across the parallel pair: VA″ = Is / Yeq = 2 / 0.333', BLUE]], 'slide 3 stage 4');
  await goStage(page, 's3', 4);
  colours(await page.evaluate(textsRead, '#ls3'), [['= 15 V', BLUE], ['VA′ 9 V', PAGE], ['VA″ 6 V', PAGE], ['VA = 15 V, as slide 2 found', BLUE]], 'slide 3 stage 5');
  ok(JSON.stringify(await page.evaluate(rectsRead, ['#ls3', 'bar-b'])) === JSON.stringify([BLUE[theme]]) && JSON.stringify(await page.evaluate(rectsRead, ['#ls3', 'bar-b2'])) === JSON.stringify([BLUE[theme]]), tag + ' slide 3: both parts of v_a full blue bars (VIS-C13-001)');
  await goStage(page, 's4', 0);
  colours(await page.evaluate(textsRead, '#ls4'), [['Vs alone: i₁′ = 12/(4 + 12) = 0.75 A, in the arrow\'s direction', RED_TEXT], ['i₁', RED_TEXT], ['2 A', RED_TEXT], ['VA', BLUE]], 'slide 4 stage 1');
  await goStage(page, 's4', 2);
  colours(await page.evaluate(textsRead, '#ls4'), [['i₁ = i₁′ + i₁″ = 0.75 − 1.5 = −0.75 A: add with signs', RED_TEXT]], 'slide 4 stage 3');
  await goStage(page, 's4', 4);
  colours(await page.evaluate(textsRead, '#ls4'), [['sum: 9.75 W', GREEN_TEXT], ['from each source alone: 9²/12 + 6²/12 = 6.75 + 3 = 9.75 W', GREEN_TEXT], ['not 18.75 W: powers do not superpose', GREEN_TEXT]], 'slide 4 stage 5');
  ok(['bar-g', 'bar-g2', 'bar-g3'].every(function () { return true; }) && JSON.stringify(await page.evaluate(rectsRead, ['#ls4', 'bar-g'])) === JSON.stringify([GREEN_LINE[theme]])
    && JSON.stringify(await page.evaluate(rectsRead, ['#ls4', 'bar-g2'])) === JSON.stringify([GREEN_LINE[theme]]) && JSON.stringify(await page.evaluate(rectsRead, ['#ls4', 'bar-g3'])) === JSON.stringify([GREEN_LINE[theme]]), tag + ' slide 4: the power bars green');
  await goStage(page, 's4', 3);
  colours(await page.evaluate(textsRead, '#ls4'), [['power from the total: P = VA²/R₂ = 15²/12 = 18.75 W', GREEN_TEXT]], 'slide 4 stage 4');
  for (const c of [[1, [['10 V alone (6 V shorted): R₂ ∥ R₃ = 2 Ω', BLUE], ['VA′ = 10 × 2/(2 + 2) = 5 V', BLUE]]], [2, [['6 V alone (10 V shorted): R₁ ∥ R₃ = 1.33 Ω', BLUE], ['VA″ = 6 × 1.33/(4 + 1.33) = 1.5 V', BLUE]]],
    [3, [['VA = VA′ + VA″ = 5 + 1.5', BLUE], ['VA = 6.5 V', BLUE]]], [4, [['check, KCL at A: (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4', RED_TEXT], ['= 1.75 − 0.125 − 1.625 = 0 A', RED_TEXT]]], [5, [['VA = 5 + 3 = 8 V, with no new solution', BLUE], ['A', ORANGE_TEXT], ['short', ORANGE_TEXT]]]]) {
    await goStage(page, 's5', c[0]);
    colours(await page.evaluate(textsRead, '#ls5'), c[1].filter(function (w) { return !(c[0] === 5 && w[0] === 'short'); }), 'worked stage ' + (c[0] + 1));
  }
  colours(await page.evaluate(textsRead, '#lslab'), [['from Vₛ: 9.00 V', BLUE], ['from Iₛ: 6.00 V', BLUE], ['VA = 15.0 V', BLUE], ['power in R₂: 18.75 W', GREEN_TEXT], ['each alone: 6.75 + 3.00 = 9.75 W', GREEN_TEXT], ['2 A', RED_TEXT], ['A', ORANGE_TEXT]], 'lab');
  const lb = await page.evaluate(function () { return ['lb1', 'lb2'].map(function (id) { return getComputedStyle(document.getElementById(id)).fill; }); });
  ok(lb[0] === BLUE[theme] && lb[1] === BLUE[theme], tag + ' lab: both parts of the bar of v_a full blue (VIS-C13-001) ' + lb);
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, dots, Freeze, the lab sweep, exit
    ticket, worksheet, chips (light, 1366). */
async function deepChecks(page, ctx, tag, theme) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && model[0] === 'Ideal, linear, lumped elements and ideal independent sources, DC steady state. Passive sign convention throughout (C4). Slide 1\'s curved line stands for any nonlinear element and is not drawn to a diode\'s scale. An element is linear when its defining relation obeys homogeneity and additivity; the straight v–i line through the origin is the resistor\'s case. Colours: voltage blue, current red, power green; slide 1\'s three v–i relations are all blue, told apart by line style (resistor solid, independent source dashed, nonlinear dotted); the two parts of VA are both full blue, parted by a gap and each labelled. Charge dots show the current and are slowed for display.', 'model text (the page\'s): ' + model[0]);
  ok(/measured from the bottom node, named b on slide 2/.test(model[1]) && /red/.test(model[1]) && /45 divided by the branch current in A/.test(model[1]) && /never closer than 11/.test(model[1]) && /0\.75 A through R₁ and R₂ \(60 apart\)/.test(model[1])
    && /1\.5 A through R₁ and the short \(30 apart\)/.test(model[1]) && /0\.5 A through R₂ \(90 apart\)/.test(model[1]) && /schematic/.test(model[1]) && /100 px per A and 18 px per V/.test(model[1]) && /16 px per V/.test(model[1]) && /6 px per W/.test(model[1])
    && /0\.333 ℧, so 2\/0\.333 is the rounded form of 6 V/.test(model[1]) && /1\.33 Ω, so 6 × 1\.33\/\(4 \+ 1\.33\) is the rounded form of 1\.5 V/.test(model[1]) && /0 to 24 V in 1 V steps/.test(model[1]) && /0 to 5 A in 0\.5 A steps/.test(model[1])
    && /1 to 20 Ω in 1 Ω steps/.test(model[1]) && /20 px per V up to 30 V and 600 px/.test(model[1]) && /two decimals below 10 and one decimal from 10 up/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^15 V\. In a linear circuit the parts add\./.test(a.textContent); }), 'predict button');
  ok(near(circuit(12, 0, 4, 12).va, 9) && near(circuit(0, 2, 4, 12).va, 6) && near(circuit(12, 2, 4, 12).va, 15), 'predict by hand: 9 V + 6 V = 15 V (the slide 2 circuit)');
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
  const oneEach = sum.lines.every(function (ls) { return ls.every(function (s) { return eqs(s) <= 1; }); });
  ok(sum.h3[0] === 'What we determined' && sum.n === 8 && sum.vis && oneEach, 'summary: What we determined, eight points visible, one equation per line ' + JSON.stringify([sum.h3, sum.n, sum.lines]));
  ok(sum.heads.join('|') === 'Linear elements:|Homogeneity and additivity:|Linearity theorem:|Superposition:|Turning a source off:|Signs:|Power does not superpose:|Nonlinear elements:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:VA=k1Vs+k2Is|slide 2 ; 1:VA=VA′+VA″|slide 3 ; 1:i1=i1′+i1″|slide 4 ; 1:P=VA2R≠VA′2R+VA″2R|slide 4', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  const prevFile = path.resolve(path.dirname(FILE), PREV_HREF);
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the current division lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C12 v2.1.0 in the Week 3 folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(prevFile)) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C12 v2.1.0 is published with this lecture)');
  ok(/Next in Week 4: source transformation\./.test(sum.text) && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'source transformation' && /^Next in Week 4: /.test(sum.links[1][2]), 'Next link to C14 Source Transformation ' + JSON.stringify(sum.links[1]));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), NEXT_HREF))) warns.push('summary Next link ' + NEXT_HREF + ' does not resolve to a file yet (C14 v1.0.0 is published with this version)');
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|\bS\)/.test(ph + allNotes) && (ph.match(/℧/g) || []).length >= 3 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'admittance in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  ok(!/∠|phasor|\bAC\b|sinusoid/i.test(ph + allNotes), 'no AC on the page (DC steady state), so no phase of a current to state');
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Nodes named on every figure the page marks with node dots. */
  const nodes = await page.evaluate(function () {
    return ['ls2', 'ls3', 'ls4', 'ls5', 'lslab'].map(function (id) {
      return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^(node )?[abA]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(','),
        Array.prototype.filter.call(document.querySelectorAll('#' + id + ' circle.fink'), function (c) { return +c.getAttribute('r') === 5; }).length];
    });
  });
  ok(JSON.stringify(nodes) === JSON.stringify([['ls2', 'b,node A', 2], ['ls3', 'A,A', 2], ['ls4', 'A', 1], ['ls5', 'A,A,A,A', 4], ['lslab', 'A', 1]]), 'nodes named and dotted on every figure ' + JSON.stringify(nodes));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Slide 1 by hand: a 4 Ω resistor on 100 px per A and 18 px per V from (110, 280). */
  const gp = function (i, v) { return [110 + 100 * i, 280 - 18 * v]; };
  ok(near(4 * 1, 4) && near(4 * 2, 8) && near(4 * (1 + 2), 12) && near(4 * 1 + 4 * 2, 12) && near(gp(1, 4)[1], 208) && near(gp(2, 8)[0], 310) && near(gp(2, 8)[1], 136) && near((280 - 56.8) / 18 / ((420 - 110) / 100), 4) && near(gp(0, 12)[1], 64), 'slide 1 by hand: v = 4i, 1 A 4 V, 2 A 8 V, 1 + 2 A 12 V; the dots, the line and the source line on the graph');
  const s1 = await page.evaluate(function () { const c = Array.prototype.map.call(document.querySelectorAll('#ls1 circle.fink'), function (e) { return [+e.getAttribute('cx'), +e.getAttribute('cy')]; }); const l = document.querySelector('#ls1 line.s-blue'), sl = document.querySelector('#ls1 line[stroke-dasharray="12 6"]'); return [c, [+l.getAttribute('x2'), +l.getAttribute('y2')], +sl.getAttribute('y1')]; });
  ok(JSON.stringify(s1[0]) === JSON.stringify([[210, 208], [310, 136]]) && near(s1[1][0], 420) && near(s1[1][1], 56.8) && s1[2] === 64, 'slide 1: the homogeneity dots at 1 A, 4 V and 2 A, 8 V; the 4 Ω line; the 12 V source line ' + JSON.stringify(s1));
  allOn(await tx('slide-1'), ['resistor, 4 Ω', 'resistor, v = 4i:', 'a straight line', '1 A gives 4 V,', 'so 2 A gives 8 V', '1 + 2 A gives 12 V', 'v = 12 V for any i,'], 'slide 1');
  /* Slide 2 by hand. */
  const c2 = circuit(12, 2, 4, 12);
  ok(near(c2.va, 15) && near(c2.i1 + 2, c2.i2) && near((12 - 15) / 4, c2.i1) && near(15 / 12, c2.i2) && near(15 / 3, 5) && near(12 / (4 + 12), 0.75) && near(4 * 12 / (4 + 12), 3) && near(0.75 * 12, 9) && near(3 * 2, 6) && near(9 + 6, c2.va), 'slide 2 by hand: KCL i1 + 2 = i2, v_a = 15 V, k1 = 0.75, k2 = 3 Ω, 9 V + 6 V');
  allOn(await tx('slide-2'), ['R₁ 4 Ω', 'R₂ 12 Ω', 'i₁ + 2 − i₂ = 0', 'i₁ = (12 − VA)/4', 'i₂ = VA/12', '(12 − VA)/4 + 2 − VA/12 = 0', '3 − VA/4 + 2 = VA/12', '5 = VA/3, so VA = 15 V', 'any source values: VA = 0.75 Vs + 3 Is', '0.75 = 12/(4 + 12) and 3 Ω = 4 × 12/(4 + 12): the resistors alone', '12 V gives 0.75 × 12 = 9 V; 2 A gives 3 × 2 = 6 V; 9 + 6 = 15 V'], 'slide 2');
  /* Slide 3 by hand. */
  ok(near(circuit(12, 0, 4, 12).va, 12 * 12 / 16) && near(12 * 12 / 16, 9) && shows('0.333', 1 / 4 + 1 / 12, 3) && near(2 / (1 / 4 + 1 / 12), 6) && near(circuit(0, 2, 4, 12).va, 6) && near(16 * 9, 144) && near(16 * 6, 96), 'slide 3 by hand: v_a′ = 9 V (open), Y_eq = 1/3 ℧, v_a″ = 6 V (short), the bar at 16 px per V');
  allOn(await tx('slide-3'), ['voltage division: VA′ = 12 × 12/(4 + 12)', 'VA′ = 9 V', 'Yeq = 1/4 + 1/12 = 0.333 ℧', 'VA″ = Is / Yeq = 2 / 0.333', 'VA″ = 6 V', 'VA′ 9 V', 'VA″ 6 V', '= 15 V', 'VA = VA′ + VA″ = 9 + 6', 'VA = 15 V, as slide 2 found'], 'slide 3');
  /* Slide 4 by hand. */
  const a1 = circuit(12, 0, 4, 12).i1, b1 = circuit(0, 2, 4, 12).i1;
  ok(near(a1, 0.75) && near(b1, -1.5) && near(2 * 12 / 16, 1.5) && near(a1 + b1, -0.75) && near(c2.i1, -0.75) && near(15 * 15 / 12, 18.75) && near(81 / 12, 6.75) && near(36 / 12, 3) && near(6.75 + 3, 9.75) && near(2 * 9 * 6 / 12, 9) && near(9.75 + 9, 18.75)
    && near(6 * 18.75, 112.5) && near(6 * 6.75, 40.5) && near(6 * 3, 18), 'slide 4 by hand: i1′ = 0.75 A, i1″ = −1.5 A, i1 = −0.75 A; 18.75 W against 6.75 + 3 = 9.75 W; cross term 9 W; bars at 6 px per W');
  allOn(await tx('slide-4'), ['i₁′ = 12/(4 + 12) = 0.75 A', '2 × 12/16 = 1.5 A', 'i₁″ = −1.5 A', 'i₁ = i₁′ + i₁″ = 0.75 − 1.5 = −0.75 A', 'check: (12 − 15)/4 = −0.75 A', '18.75 W, from VA', 'P = VA²/R₂ = 15²/12 = 18.75 W', '9²/12 + 6²/12 = 6.75 + 3 = 9.75 W', 'sum: 9.75 W', 'the cross term, 2 × 9 × 6/12 = 9 W'], 'slide 4');
  /* Worked example by hand: 10 V through 2 Ω, 6 V through 4 Ω, 4 Ω to the bottom (a nodal solve). */
  const wk = function (V1, V2) { return (V1 / 2 + V2 / 4) / (1 / 2 + 1 / 4 + 1 / 4); };
  ok(near(wk(10, 0), 5) && near(wk(0, 6), 1.5) && near(wk(10, 6), 6.5) && near(4 * 4 / 8, 2) && shows('1.33', 2 * 4 / 6, 2) && near((10 - 6.5) / 2, 1.75) && near((6 - 6.5) / 4, -0.125) && near(-6.5 / 4, -1.625) && near(1.75 - 0.125 - 1.625, 0) && near(wk(0, 12), 3) && near(wk(10, 12), 8), 'worked by hand: 5 + 1.5 = 6.5 V, KCL −1.75 + 1.625 + 0.125 = 0, the 6 V doubled gives 8 V');
  allOn(await tx('worked'), ['R₂ ∥ R₃ = 2 Ω', 'VA′ = 10 × 2/(2 + 2) = 5 V', 'R₁ ∥ R₃ = 1.33 Ω', 'VA″ = 6 × 1.33/(4 + 1.33) = 1.5 V', 'VA = 6.5 V', '= 1.75 − 0.125 − 1.625 = 0 A', 'VA = 5 + 3 = 8 V, with no new solution'], 'worked example');
  /* Charge dots: moving with motion on, still when frozen, on the wires. */
  await goStage(page, 's3', 2);
  await seen(page, 'ls3'); const d0 = await page.evaluate(dotsRead, 'ls3'); await page.waitForTimeout(400); const d1 = await page.evaluate(dotsRead, 'ls3');
  ok(JSON.stringify(d0) !== JSON.stringify(d1), 'slide 3: the dots move');
  await page.click('#motion');
  const f0 = await page.evaluate(dotsRead, 'ls3'); await page.waitForTimeout(500); const f1 = await page.evaluate(dotsRead, 'ls3');
  ok(JSON.stringify(f0) === JSON.stringify(f1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze dots: the dots stand still');
  ok(f0.every(function (q) { return [40, 200, 320].some(function (x) { return Math.abs(q[0] - x) < 0.06; }) || Math.abs(q[1] - 30) < 0.06 || Math.abs(q[1] - 210) < 0.06; }), 'slide 3: the dots ride the wires');
  await page.click('#motion');
  await seen(page, 'ls3'); const m0 = await page.evaluate(dotsRead, 'ls3'); await page.waitForTimeout(400); const m1 = await page.evaluate(dotsRead, 'ls3');
  ok(JSON.stringify(m0) !== JSON.stringify(m1) && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the dots move');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 12, 2, 4, 12, true, true);
  const L0 = await labRead(page);
  ok(L0.eq === 'k1 = 12/(4 + 12) = 0.750,  k2 = 4 × 12/(4 + 12) = 3.00 Ω,  VA = 0.750 × 12 + 3.00 × 2 = 9.00 + 6.00 = 15.0 V' && L0.lv1 === 'from Vₛ: 9.00 V' && L0.lv2 === 'from Iₛ: 6.00 V' && L0.lvt === 'VA = 15.0 V' && L0.lp === 'power in R₂: 18.75 W' && L0.lp2 === 'each alone: 6.75 + 3.00 = 9.75 W', 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step].join(','); }; return s('Vs') === '0,24,1' && s('Is') === '0,5,0.5' && ['R1', 'R2'].every(function (id) { return s(id) === '1,20,1'; }); }), 'lab sliders: V_s 0–24 V in 1 V steps, I_s 0–5 A in 0.5 A steps, resistors 1–20 Ω in 1 Ω steps');
  /* the page's experiments */
  const ex1 = [];
  for (const sw of [[true, false], [false, true], [true, true]]) { await labCheck(page, 12, 2, 4, 12, sw[0], sw[1], tag + ' experiment 1', theme, true); ex1.push((await labRead(page)).lvt); }
  ok(ex1.join('|') === 'VA = 9.00 V|VA = 6.00 V|VA = 15.0 V', 'experiment 1 in the lab: 9 V, 6 V, together 15 V ' + ex1);
  await labCheck(page, 24, 2, 4, 12, true, true, tag + ' experiment 2', theme, true);
  const e2 = await labRead(page);
  ok(e2.lv1 === 'from Vₛ: 18.0 V' && e2.lv2 === 'from Iₛ: 6.00 V' && e2.lvt === 'VA = 24.0 V', 'experiment 2 in the lab: the V_s part doubles to 18 V, v_a 24 V ' + JSON.stringify(e2));
  await labCheck(page, 12, 2, 4, 12, true, true, tag + ' experiment 3', theme, true);
  const e3 = await labRead(page);
  ok(e3.lp === 'power in R₂: 18.75 W' && e3.lp2 === 'each alone: 6.75 + 3.00 = 9.75 W', 'experiment 3 in the lab: 18.75 W, 6.75 + 3 = 9.75 W ' + JSON.stringify(e3));
  await labCheck(page, 12, 3, 6, 3, true, true, tag + ' experiment 4', theme, true);
  const e4 = await labRead(page);
  ok(e4.lv1 === 'from Vₛ: 4.00 V' && e4.lv2 === 'from Iₛ: 6.00 V' && e4.lvt === 'VA = 10.0 V', 'experiment 4 in the lab: 4 V, 6 V, 10 V ' + JSON.stringify(e4));
  ok(near(circuit(12, 0, 6, 3).va, 4) && near(6 * 3 / 9, 2) && near(circuit(0, 3, 6, 3).va, 6) && near(circuit(12, 3, 6, 3).va, 10) && near(circuit(24, 0, 4, 12).va, 18), 'experiments by hand: 9, 6, 15 V; 18 V and 24 V; 18.75, 6.75 and 3 W; 4, 6 and 10 V');
  allOn(await tx('experiments'), ['Vs alone gives 9 V and Is alone gives 6 V. Their sum, 15 V', 'Only the Vs part doubles, from 9 V to 18 V. VA goes from 15 V to 24 V.', '18.75 W with both on, 6.75 W and 3 W separately. 9.75 W is not 18.75 W', 'VA′ = 12 × 3/9 = 4 V; VA″ = 3 × (6 ∥ 3 = 2 Ω) = 6 V; VA = 10 V.'], 'experiments\' answers');
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = Math.floor(rnd() * 25), I = Math.floor(rnd() * 11) / 2, R1 = 1 + Math.floor(rnd() * 20), R2 = 1 + Math.floor(rnd() * 20);
    await labSweep(page, V, I, R1, R2, tag + ' sweep', theme, n % 20 === 0);
  }
  await labSet(page, 12, 2, 4, 12, true, true);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['9', '3', '32', '24']), set(['9.1', '2.95', '−32', '23']), set(['abc', '', 'x', '1e']), set(['1', '2', '4', '6'])];
  });
  ok(near(0.75 * 8 + 3 * 1, 9) && near(4 + -1, 3) && near(Math.pow(3 + 1, 2) * 2, 32) && near(circuit(24, 2, 4, 12).va, 24) && Math.pow(3, 2) * 2 + Math.pow(1, 2) * 2 !== 32, 'exit answers by hand: 9 V, 3 V, 32 W (the currents add first; 18 + 2 = 20 W is the wrong power sum), 24 V');
  ok(ex[0][2].join(',') === '9,3,32,24' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 9, 3, 32, 24 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 4)' && ex[1][1][3] === ' ✗ try again (slide 2)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slide 4)| ✗ try again (slide 4)| ✗ try again (slide 2)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"p1": 16, "p2": 12, "va": 28}, wrongs: [["p1", 4], ["p2", 60], ["p2", 75], ["va", 64]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["voltage across R1", "leaves R1 out", "in series", "adds 4 V and 60 V"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"p1": 16, "p2": 12, "va": 28}).every(function (k) { return ytr.hintText.indexOf(String({"p1": 16, "p2": 12, "va": 28}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1–4 fix pass defects (C13): linearity by homogeneity and additivity (item 24, PPR-C13-001), both limits named
     (PPR-C13-002), the parallel pair's voltage (PPR-C13-003), slide 1 relations blue by line style (D4, SH-VIS-W34-02),
     labels clear (VIS-C13-003/-004/-005), the bar parts labelled (VIS-C13-001), CQ-C13-001 one divider helper. */
  const fx13 = await page.evaluate(function () {
    const txt = function (id) { return document.getElementById(id).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); };
    const ls1 = Array.prototype.map.call(document.querySelectorAll('#ls1 line.s-blue, #ls1 polyline.s-blue'), function (e) { return e.tagName + ':' + (e.getAttribute('stroke-dasharray') || 'solid'); });
    const other = document.querySelectorAll('#ls1 .s-cur, #ls1 .s-in, #ls1 .f-cur, #ls1 .f-in').length;
    const bb = function (sel, k) { const e = document.querySelectorAll(sel)[k || 0]; const b = e.getBBox(); return [b.x, b.y, b.x + b.width, b.y + b.height]; };
    const tick3 = Array.prototype.find.call(document.querySelectorAll('#ls1 text'), function (e) { return e.textContent.trim() === '3'; }).getBBox();
    const iA = Array.prototype.find.call(document.querySelectorAll('#ls1 text'), function (e) { return e.textContent.trim() === 'i (A)'; }).getBBox();
    const g3 = document.getElementById('ls3'), byT = function (t) { return Array.prototype.find.call(g3.querySelectorAll('text'), function (e) { return e.textContent.trim() === t; }); };
    const ctm = function (e) { const b = e.getBBox(), m = e.getCTM(), r = e.ownerSVGElement.getCTM().inverse().multiply(m); return [r.a * b.x + r.e, r.d * b.y + r.f, r.a * (b.x + b.width) + r.e, r.d * (b.y + b.height) + r.f]; };
    const ring = function (cx, cy) { return Array.prototype.find.call(g3.querySelectorAll('circle.ring-o'), function (c) { return +c.getAttribute('cx') === cx && +c.getAttribute('cy') === cy; }); };
    return { s1: txt('slide-1'), op: txt('opening'), s3: txt('slide-3'), sum: txt('summary'), ls1: ls1, other: other, key1: document.querySelector('#slide-1 .key').textContent.replace(/\s+/g, ' ').trim(),
      tick3: [tick3.x, tick3.y, tick3.x + tick3.width, tick3.y + tick3.height], iA: [iA.x, iA.y, iA.x + iA.width, iA.y + iA.height],
      open: ctm(byT('open')), short: ctm(byT('short')), rOpen: [288, 140, 30], rShort: [376, 140, 30], hasRings: !!ring(288, 140) && !!ring(376, 140),
      lbt: ['lbt1', 'lbt2'].map(function (id) { const e = document.getElementById(id); return [e.textContent, e.classList.contains('away'), getComputedStyle(e).fill]; }),
      st6: Array.prototype.map.call(g3.querySelectorAll('.st[data-s="6"] text, .st[data-s="7"] text'), function (e) { return +e.getAttribute('y'); }) };
  });
  ok(/Linear elements: homogeneity and additivity/.test(fx13.s1) && !/straight lines through the origin/.test(fx13.s1) && /its defining relation obeys homogeneity and additivity/.test(fx13.s1) && /For a resistor that relation, v = Ri, is a straight line through the origin/.test(fx13.s1)
    && /a derivative obeys homogeneity and additivity, so L and C are linear, though their v–i graph is not a line/.test(fx13.s1) && /its output is a constant times its controlling voltage or current/.test(fx13.s1), 'slide 1: linearity by homogeneity and additivity, the line the resistor\'s case (PPR-C13-001)');
  ok(/an element is linear when its defining relation obeys homogeneity and additivity; a resistor's, v = Ri, is a straight line through the origin/.test(fx13.sum), 'summary: the same definition (PPR-C13-001)');
  ok(/its two limits: it needs a linear circuit, and power does not superpose/.test(fx13.op) && !/its limit: power/.test(fx13.op) && /its two limits: it needs a linear circuit, and power does not superpose/.test(NOTES[0][3]), 'opening stage 4: both limits, on screen and in the narration (PPR-C13-002)');
  ok(!/current division \(C12\)/.test(fx13.s3) && /voltage across the parallel pair: VA″ = Is \/ Yeq/.test(fx13.s3) && /^The voltage across the parallel pair is the source current over Y_eq/.test(NOTES[3][3]), 'slide 3 stage 4: the parallel pair\'s voltage, not current division (PPR-C13-003)');
  ok(/defining relation obeys two rules, homogeneity and additivity/.test(NOTES[1][0]) && /a derivative obeys both rules/.test(NOTES[1][3]), 'slide 1 stages 1 and 4 narration re-recorded with the definition (item 24)');
  ok(fx13.ls1.join('|') === 'line:solid|line:12 6|polyline:3 5' && fx13.other === 0 && fx13.key1 === 'v–i relations: resistor (linear) solid, independent source dashed, nonlinear dotted homogeneity guides', 'slide 1: the three relations blue by line style, no red or green, a key that says so (D4) ' + JSON.stringify([fx13.ls1, fx13.other, fx13.key1]));
  ok(fx13.iA[1] >= fx13.tick3[3] + 2, 'slide 1: "i (A)" below the tick "3", not one string (VIS-C13-003) ' + JSON.stringify([fx13.tick3, fx13.iA]));
  const outside = function (b, r) { const nx = Math.max(b[0], Math.min(r[0], b[2])), ny = Math.max(b[1], Math.min(r[1], b[3])); return Math.hypot(nx - r[0], ny - r[1]) > r[2] + 2 || (b[3] < r[1] - r[2] - 1); };
  ok(fx13.hasRings && outside(fx13.open, fx13.rOpen) && outside(fx13.short, fx13.rShort), 'slide 3: "open" and "short" clear of their rings (VIS-C13-004) ' + JSON.stringify([fx13.open, fx13.short]));
  ok(fx13.st6.every(function (y) { return y >= 284; }), 'slide 3 stages 6 and 7: lines below the bar\'s subscripts (VIS-C13-005) ' + fx13.st6);
  ok(fx13.lbt[0][0] === 'Vs' && fx13.lbt[1][0] === 'Is' && !fx13.lbt[0][1] && !fx13.lbt[1][1] && fx13.lbt[0][2] === PAGE[theme], 'lab: each part of the bar labelled in the page colour at the defaults (VIS-C13-001) ' + JSON.stringify(fx13.lbt));
  ok(!/function (vdiv|idiv)\b/.test(fs.readFileSync(FILE, 'utf8')) && (fs.readFileSync(FILE, 'utf8').match(/function share\(/g) || []).length === 1, 'one divider helper, share (CQ-C13-001)');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-23');
  await page.fill('[data-k="e1"]', 'vₐ′ = 9 V, vₐ″ = 6 V, sum 15 V');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C13-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"vₐ′ = 9 V, vₐ″ = 6 V, sum 15 V"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C13-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C13_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Linearity and Superposition v1\.1\.14 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: One at a time\nvₐ′ = 9 V, vₐ″ = 6 V, sum 15 V/.test(txt) && /Experiment 4: Predict the parts\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C13_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C13-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|vₐ′ = 9 V, vₐ″ = 6 V, sum 15 V|2026-12-23|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C13-worksheet', b); }, bad);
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
  ok(ch[0] === 'Stage 3 of 7' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
}

/** Set the lab by its sliders and switches. */
async function labSet(page, V, I, R1, R2, onV, onI) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['Is', o[1]], ['R1', o[2]], ['R2', o[3]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
    [['onV', o[4]], ['onI', o[5]]].forEach(function (q) { const c = document.getElementById(q[0]); if (c.checked !== q[1]) { c.checked = q[1]; c.dispatchEvent(new Event('change', { bubbles: true })); } });
  }, [V, I, R1, R2, onV, onI]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    const vis = function (id) { return getComputedStyle(g(id)).display !== 'none'; };
    return { eq: g('liveeq').textContent, lv1: g('lv1').textContent, lv2: g('lv2').textContent, lvt: g('lvt').textContent, lp: g('lp').textContent, lp2: g('lp2').textContent,
      vsT: g('lvsT').textContent, isT: g('lisT').textContent, on: [vis('lvsOn'), vis('lvsOff'), vis('lisOn'), vis('lisOff')],
      out: ['vVs', 'vIs', 'vR1', 'vR2'].map(function (id) { return g(id).textContent; }),
      vt: ['Vs', 'Is', 'R1', 'R2'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Vs', 'Is', 'R1', 'R2'].map(function (id) { return +g(id).value; }),
      bars: ['lb1', 'lb2'].map(function (id) { return { x: +g(id).getAttribute('x'), w: +g(id).getAttribute('width') }; }),
      label: g('lslab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
const NUM = '([\\d.]+)';
const LINE_RE = new RegExp('^k1 = (\\d+)/\\((\\d+) \\+ (\\d+)\\) = ' + NUM + ', {2}k2 = (\\d+) × (\\d+)/\\((\\d+) \\+ (\\d+)\\) = ' + NUM + ' Ω, {2}VA = ' + NUM + ' × ([\\d.]+) \\+ ' + NUM + ' × ([\\d.]+) = ' + NUM + ' \\+ ' + NUM + ' = ' + NUM + ' V$');
/** Check one lab setting against the hand solution: readouts, live line, bar, the sources drawn on or off. */
async function labCheck(page, V, I, R1, R2, onV, onI, tag, theme, audits) {
  await labSet(page, V, I, R1, R2, onV, onI);
  const L = await labRead(page), h = labHand(V, I, R1, R2, onV, onI), where = tag + ' lab ' + V + ' V ' + I + ' A ' + R1 + '/' + R2 + ' Ω ' + (onV ? 'V on' : 'V off') + ' ' + (onI ? 'I on' : 'I off');
  const m = L.eq.match(LINE_RE);
  ok(!!m, where + ': live line format "' + L.eq + '"');
  const fits = !!m && +m[1] === R2 && +m[2] === R1 && +m[3] === R2 && shows(m[4], h.k1, 3) && +m[5] === R1 && +m[6] === R2 && +m[7] === R1 && +m[8] === R2 && shows(m[9], h.k2) && shows(m[10], h.k1, 3)
    && +m[11] === (onV ? V : 0) && shows(m[12], h.k2) && +m[13] === (onI ? I : 0) && shows(m[14], h.v1) && shows(m[15], h.v2) && shows(m[16], h.v);
  ok(L.eq === h.line || fits, where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.subs === '1|2|A', where + ': live line subscripts ' + L.subs);
  const val = function (s, pre, post) { return s.slice(pre.length, s.length - post.length); };
  ok((L.lv1 === h.lv1 || shows(val(L.lv1, 'from Vₛ: ', ' V'), h.v1)) && (L.lv2 === h.lv2 || shows(val(L.lv2, 'from Iₛ: ', ' V'), h.v2)) && (L.lvt === h.lvt || shows(val(L.lvt, 'VA = ', ' V'), h.v)), where + ': readouts ' + [L.lv1, L.lv2, L.lvt] + ' vs ' + [h.lv1, h.lv2, h.lvt]);
  ok(L.lp === h.lp || shows(val(L.lp, 'power in R₂: ', ' W'), h.P, 2), where + ': power "' + L.lp + '" vs "' + h.lp + '"');
  ok(L.lp2 === h.lp2 || (!!h.lp2 && /^each alone: [\d.]+ \+ [\d.]+ = [\d.]+ W$/.test(L.lp2)), where + ': one-source powers "' + L.lp2 + '" vs "' + h.lp2 + '"');
  ok(L.vsT === (onV ? V + ' V' : '') && L.isT === (onI ? I + ' A' : '') && L.on.join() === [onV, !onV, onI, !onI].join(), where + ': the sources drawn on, or short and open ' + JSON.stringify([L.vsT, L.isT, L.on]));
  ok(L.out.join('|') === [V + ' V', I + ' A', R1 + ' Ω', R2 + ' Ω'].join('|') && L.vt.join('|') === [V + ' volts', I + ' amperes', R1 + ' ohms', R2 + ' ohms'].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [V, I, R1, R2].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Superposition lab: two sources, each on or off. ' + L.eq + '.', where + ': figure label');
  ok(L.bars.every(function (b, k) { return Math.abs(b.x - h.bars[k].x) < 0.06 && Math.abs(b.w - h.bars[k].w) < 0.06; }), where + ': bar ' + JSON.stringify(L.bars) + ' vs ' + JSON.stringify(h.bars));
  /* each attribute is written to 0.1 px, so the end of the second part is within 0.1 px of v_a's scaled end */
  ok(Math.abs(L.bars[1].x + L.bars[1].w - (BAR.x0 + BAR.len * h.v / Math.max(BAR.vMin, h.v))) <= 0.1 + 1e-6 && L.bars[1].x + L.bars[1].w <= BAR.x0 + BAR.len + 0.1 + 1e-6, where + ': the two parts end at v_a, to scale, within 600 px');
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** The printed number of a readout (V or W). */
function pv(s) { return +s.replace(/^[^:=]*[:=] /, '').replace(/ [VW]$/, '').replace('−', '-'); }
/** One random lab setting: both on, V_s alone, I_s alone and V_s doubled, checked against the hand solution and the
    superposition identities (by hand and on the printed numbers within their rounding). */
async function labSweep(page, V, I, R1, R2, tag, theme, audits) {
  const where = tag + ' ' + V + ' V ' + I + ' A ' + R1 + '/' + R2 + ' Ω';
  const both = await labCheck(page, V, I, R1, R2, true, true, tag, theme, audits);
  const onlyV = await labCheck(page, V, I, R1, R2, true, false, tag, theme, false);
  const onlyI = await labCheck(page, V, I, R1, R2, false, true, tag, theme, false);
  /* by hand: the whole circuit against its one-source circuits */
  const F = circuit(V, I, R1, R2), A = circuit(V, 0, R1, R2), B = circuit(0, I, R1, R2);
  ok(['va', 'i1', 'i2', 'iV', 'vI'].every(function (q) { return near(F[q], A[q] + B[q]); }), where + ': the full solution is the sum of the one-source solutions (v_a, i1, i2, the V_s current, the I_s voltage)');
  ok([F, A, B].every(function (c, k) { const Ik = [I, 0, I][k]; return near(c.i1 + Ik, c.i2); }), where + ': KCL at node A, in all three circuits');
  ok([F, A, B].every(function (c, k) { const Vk = [V, V, 0][k]; return Math.abs(-Vk + c.i1 * R1 + c.i2 * R2) <= 1e-9 * Math.max(1, Vk) && Math.abs(c.vI - c.i2 * R2) <= 1e-9 * Math.max(1, c.vI); }), where + ': KVL round both loops (V_s, R1, R2; R2 and I_s), in all three circuits');
  const P = F.va * F.va / R2, P1 = A.va * A.va / R2, P2 = B.va * B.va / R2;
  ok(near(P - P1 - P2, 2 * A.va * B.va / R2) && (A.va * B.va === 0 || Math.abs(P - P1 - P2) > 1e-9), where + ': power not superposed: P − (P1 + P2) is the cross term 2 v1 v2/R2');
  /* on the page: the part shown with one source off is the part shown with both on; the parts add to v_a */
  const t = function (x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; };
  ok(onlyV.lvt === both.lv1.replace('from Vₛ: ', 'VA = ') && onlyI.lvt === both.lv2.replace('from Iₛ: ', 'VA = ') && onlyV.lv2 === 'from Iₛ: 0.00 V' && onlyI.lv1 === 'from Vₛ: 0.00 V', where + ': v_a with one source off is that source\'s part with both on ' + [onlyV.lvt, both.lv1, onlyI.lvt, both.lv2]);
  ok(Math.abs(pv(both.lv1) + pv(both.lv2) - pv(both.lvt)) <= t(pv(both.lv1)) + t(pv(both.lv2)) + t(pv(both.lvt)) + 1e-9, where + ': printed parts add to the printed v_a');
  const p = pv(both.lp), ps = both.lp2.match(/^each alone: ([\d.]+) \+ ([\d.]+) = ([\d.]+) W$/);
  ok(!!ps && Math.abs(+ps[1] + +ps[2] - +ps[3]) <= 0.015 + 1e-9 && Math.abs(p - +ps[3] - 2 * pv(both.lv1) * pv(both.lv2) / R2) <= 0.01 + 2 * (t(pv(both.lv1)) * pv(both.lv2) + t(pv(both.lv2)) * pv(both.lv1)) / R2 + 1e-9,
    where + ': printed P − (P1 + P2) is the cross term within rounding ' + both.lp + ' / ' + both.lp2);
  /* linearity: doubling V_s doubles its part and leaves the part from I_s */
  if (2 * V <= 24) {
    const dbl = await labCheck(page, 2 * V, I, R1, R2, true, true, tag, theme, false);
    ok(shows(dbl.lv1.replace('from Vₛ: ', '').replace(' V', ''), 2 * A.va) && dbl.lv2 === both.lv2 && Math.abs(pv(dbl.lv1) - 2 * pv(both.lv1)) <= t(pv(dbl.lv1)) + 2 * t(pv(both.lv1)) + 1e-9 && near(circuit(2 * V, 0, R1, R2).va, 2 * A.va),
      where + ': linearity, V_s doubled doubles its part (' + both.lv1 + ' → ' + dbl.lv1 + ') and leaves ' + both.lv2);
  }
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
/** The charge dots of a figure a (an id, or [id, k] for flow layer k only): [cx, cy, shown, fill] for each. */
function dotsRead(a) {
  const id = Array.isArray(a) ? a[0] : a, k = Array.isArray(a) ? a[1] : undefined;
  const layers = document.querySelectorAll('#' + id + ' .flowlayer');
  const cs = k === undefined ? document.querySelectorAll('#' + id + ' .flowlayer circle') : layers[k].querySelectorAll('circle');
  return Array.prototype.map.call(cs, function (c) {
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
    (await page.evaluate(svgBounds, '#' + sec)).forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' ' + c); });
    const f = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
    if (p === 's3') {
      const L = await page.evaluate(dotsRead, ['ls3', 0]), R = await page.evaluate(dotsRead, ['ls3', 1]);
      const onL = k + 1 >= 1, onR = k + 1 >= 3, red = function (q) { return q[3] === RED_LINE[theme]; };
      ok(L.length === S3_DOTS.left && L.every(function (q) { return q[2] === onL && red(q); }) && R.length === S3_DOTS.right && R.every(function (q) { return q[2] === onR && red(q); }),
        tag + ' s3 stage ' + (k + 1) + ': charge dots ' + L.length + ' + ' + R.length + ' (want ' + S3_DOTS.left + ' + ' + S3_DOTS.right + '), shown from stages 1 and 3, red: ' + JSON.stringify([L.slice(0, 1), R.slice(0, 1)]));
    } else ok(await page.evaluate(function (id) { return document.querySelectorAll('#' + id + ' .flowlayer circle').length; }, sec) === 0, tag + ' ' + p + ': no charge dots (none on the page)');
  }
  return Object.keys(kinds);
}

(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(/\n {2}Version: v1\.1\.14\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C13 · Linearity and Superposition/.test(html) && /first release/.test(html), 'header comment version, owner line and first release');
  ok(/C13_Linearity_and_Superposition_v1\.1\.14\.html$/.test(FILE) && /\/Week_04\/[^/]+$/.test(FILE), 'file name version and week folder');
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
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, each source on and off, in every view. */
      const ends = [[0, 0, 1, 1], [24, 5, 20, 20], [24, 5, 1, 20], [24, 5, 20, 1], [24, 0, 1, 1], [0, 5, 20, 20], [24, 5, 1, 1], [23, 4.5, 19, 7], [1, 0.5, 20, 1], [24, 5, 10, 20]];
      for (const c of ends) for (const sw of [[true, true], [true, false], [false, true], [false, false]]) await labCheck(page, c[0], c[1], c[2], c[3], sw[0], sw[1], tag + ' ends', theme, true);
      const RANGES = [[0, 24, 1], [0, 5, 0.5], [1, 20, 1], [1, 20, 1]];
      for (let k = 0; k < 4; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2] * (k === 1 ? 1 : 3)) { const S = [12, 2, 4, 12]; S[k] = r; await labCheck(page, S[0], S[1], S[2], S[3], true, true, tag + ' slider ' + k + ' sweep', theme, vw.w === 1366); }
      await labSet(page, 12, 2, 4, 12, true, true);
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
