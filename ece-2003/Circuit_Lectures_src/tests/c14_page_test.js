/* Developer test of C14 Source Transformation v1.1.1 (shell v07, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c14_page_test.js <absolute path to the built C14 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: bright primaries or the ink, never a pale
   grey). Then: the version in four places, the model text and button, the predict button, no Freeze dots button (the
   page has no dots) but a Freeze motion button that stops the fades and slide-ins (CQ-C14-003), the summary (What we determined, eight points visible, one equation per line, key equations one per
   line, the Previous link to C13 v1.1.0 in this week folder, the Next link to C15 Thévenin and Norton v1.0.4 in the Week 5
   folder), the Your-turn problem (decision D1), the Weeks 1-4 fix pass items (VIS-C14-001 to -003, PPR-C14-001 to -003,
   SH-VIS-W34-02), the terminals a and b
   labelled, the colours (voltages blue, currents red, powers green, terminals orange), ℧ for the admittance and no S or
   siemens unit (Siemens the company, in the opening, is allowed), "mhos" in the narration, the phase of slide 5's
   current stated, every number on slides 1 to 5 against hand solutions (the terminal lines from KVL and KCL, the end
   points and the load point on the graph, the transform, the power inside R open and shorted, the worked example by a
   nodal solve of the first circuit and by the transforms, the phasor transform and the admittance), the lab (defaults;
   every slider swept over its range; a random sweep of 200 settings against a hand solution written for this test: the
   readouts, the live line (three equations, one per line) and the equivalence identities: both forms give the same v
   and i at the load, the voltage form's KVL and the current form's KCL hold, the load point lies on the common terminal
   line v = V_s − R i, and the power inside R differs as i²R and (v/R)²R; on the page's printed numbers within their
   rounding), the experiments' numbers in the lab, the exit ticket (4, 18, 1.5, 54), the worksheet (stored, restored in a
   fresh context, 5 bad stores refused with their reason, Export's file), theme, chips. Narration: no note ends on a
   comma or colon; no spoken text says a subscripted source symbol ("V s", "I s", "sub s"); every player played through
   with stand-in clips of 2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes
   only after its own clip's ended event and its 7.5 s stage time. With a screenshot folder, saves the header and every
   section at its last stage in both views at 1366×768 and at 125 %. Prints one line per failure and a summary. With
   NO_REAL_CLIPS set, the real-clip play-through is left out. Numbers are compared with a tolerance where a rounding at an
   exact half could go either way. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.1.11';
const TITLE = 'Source Transformation';
const PREV_HREF = 'C13_Linearity_and_Superposition_v1.1.11.html';   /* published with this lecture */
const NEXT_HREF = '../Week_05/C15_Thevenin_and_Norton_v2.0.14.html';   /* C15, published with this version */
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C14_SourceTransformation', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'slide-2', 5], ['s3', 'slide-3', 5], ['s4', 'worked', 6], ['s5', 'slide-5', 4]];
const N_CLIPS = 29;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' };
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const GREEN_TEXT = { light: 'rgb(0, 122, 53)', dark: 'rgb(31, 224, 90)' };     /* --x-in */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
/* Slides 1 and 2's graph: i = 0 at x 380, v = 0 at y 262, 66 px per A and 15 px per V. */
const GRAPH = { x0: 380, y0: 262, pxA: 66, pxV: 15 };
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
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** The voltage form by hand: V (V) in series with R (Ω) feeding RL (Ω), by KVL round the loop: V − R i − v = 0, v = i RL. */
function vForm(V, R, RL) { const i = V / (R + RL); return { i: i, v: i * RL, iR: i, PR: i * i * R }; }
/** The current form by hand: I (A) in parallel with R (Ω) feeding RL (Ω), by KCL at the top node: I = v/R + v/RL. */
function iForm(I, R, RL) { const v = I / (1 / R + 1 / RL), iR = v / R; return { i: v / RL, v: v, iR: iR, PR: iR * iR * R }; }
/** The lab by hand: I_s, both forms at the load and inside, the readouts and the three lines of the live line. */
function labHand(V, R, RL) {
  const I = V / R, a = vForm(V, R, RL), b = iForm(I, R, RL);
  return { I: I, a: a, b: b,
    lo: 'load: v = ' + fx(a.v) + ' V', li: 'load: i = ' + fx(a.i) + ' A', lr1: 'R: ' + fx(a.iR) + ' A', lp1: 'R: ' + fx(a.PR) + ' W', lr2: 'R: ' + fx(b.iR) + ' A', lp2: 'R: ' + fx(b.PR) + ' W',
    eq: ['Is = Vs/R = ' + V + '/' + R + ' = ' + fx(I) + ' A', 'i = Vs/(R + RL) = ' + V + '/(' + R + ' + ' + RL + ') = ' + fx(a.i) + ' A', 'v = i RL = ' + fx(a.v) + ' V'] };
}
/** The worked example's first circuit by hand (nodal solve written for this test): 18 V through 3 Ω to node a, 6 Ω from a
    to the bottom, 2 Ω from a to node b, 3 A into node b, RL from b to the bottom. Returns [va, vb]. */
function worked(RL) {
  const g11 = 1 / 3 + 1 / 6 + 1 / 2, g12 = -1 / 2, g22 = 1 / 2 + 1 / RL, r1 = 18 / 3, r2 = 3, det = g11 * g22 - g12 * g12;
  return [(r1 * g22 - g12 * r2) / det, (g11 * r2 - g12 * r1) / det];
}
/** Complex numbers [re, im]: product, quotient, magnitude and angle in degrees. */
const cx = {
  div: function (a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  mag: function (a) { return Math.hypot(a[0], a[1]); },
  deg: function (a) { return Math.atan2(a[1], a[0]) * 180 / Math.PI; }
};

/* ── in-page audits (as the C13 test) ── */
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

/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, terminals orange. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 1);
  colours(await page.evaluate(textsRead, '#ls1'), [['i', RED_TEXT], ['v', BLUE], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['KVL around the loop: Vs − R i − v = 0', BLUE]], 'slide 1 stage 2');
  await goStage(page, 's1', 3);
  colours(await page.evaluate(textsRead, '#ls1'), [['open: 12 V', BLUE], ['short: 3 A', RED_TEXT], ['open terminals, i = 0: v = Vs = 12 V', BLUE], ['shorted terminals, v = 0: i = Vs/R = 3 A', RED_TEXT], ['v = 12 − 4i', BLUE]], 'slide 1 stage 4');
  await goStage(page, 's1', 4);
  colours(await page.evaluate(textsRead, '#ls1'), [['a 4 Ω load: i = 12/(4 + 4) = 1.5 A', RED_TEXT], ['and v = 6 V, a point on the same line', BLUE], ['4 Ω load', ORANGE_TEXT]], 'slide 1 stage 5');
  await goStage(page, 's2', 0);
  colours(await page.evaluate(textsRead, '#ls2'), [['3 A', RED_TEXT], ['i', RED_TEXT], ['v/R', RED_TEXT], ['v', BLUE], ['KCL at the top node: Is = v/R + i', RED_TEXT]], 'slide 2 stage 1');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(textsRead, '#ls2'), [['4 Ω load: v = 3 × (4 ∥ 4) = 3 × 2 = 6 V,', BLUE], ['i = 1.5 A', RED_TEXT], ['1.5 A, 6 V', ORANGE_TEXT]], 'slide 2 stage 5');
  await goStage(page, 's3', 0);
  colours(await page.evaluate(textsRead, '#ls3'), [['open terminals: both read v = 12 V', BLUE], ['and i = 0', RED_TEXT], ['3 A', RED_TEXT]], 'slide 3 stage 1');
  await goStage(page, 's3', 1);
  colours(await page.evaluate(textsRead, '#ls3'), [['inside, open: voltage form R carries 0 A, 0 W;', GREEN_TEXT], ['current form R carries 3 A: 3² × 4 = 36 W', GREEN_TEXT], ['0 A', RED_TEXT]], 'slide 3 stage 2');
  await goStage(page, 's4', 1);
  colours(await page.evaluate(textsRead, '#ls4'), [['18 V with 3 Ω in series → 18/3 = 6 A with 3 Ω in parallel', RED_TEXT], ['6 A', RED_TEXT], ['iL', RED_TEXT], ['A', ORANGE_TEXT], ['B', ORANGE_TEXT]], 'worked stage 2');
  await goStage(page, 's4', 3);
  colours(await page.evaluate(textsRead, '#ls4'), [['6 A with 2 Ω in parallel → 6 × 2 = 12 V with 2 Ω in series', BLUE]], 'worked stage 4');
  await goStage(page, 's4', 5);
  colours(await page.evaluate(textsRead, '#ls4'), [['current division: iL = 6 × 4/(4 + 4) = 3 A;', RED_TEXT], ['VB = 3 × 4 = 12 V', BLUE]], 'worked stage 6');
  await goStage(page, 's5', 0);
  colours(await page.evaluate(textsRead, '#ls5'), [['Vs = 10∠0° V in series with', BLUE]], 'slide 5 stage 1');
  await goStage(page, 's5', 1);
  colours(await page.evaluate(textsRead, '#ls5'), [['Is = Vs/Z = 10∠0°/5∠53.13° = 2∠−53.13° A', RED_TEXT], ['2∠−53.13° A', RED_TEXT]], 'slide 5 stage 2');
  colours(await page.evaluate(textsRead, '#lslab'), [['load: v = 6.00 V', BLUE], ['load: i = 1.50 A', RED_TEXT], ['R: 1.50 A', RED_TEXT], ['R: 9.00 W', GREEN_TEXT], ['12 V', BLUE], ['3.00 A', RED_TEXT]], 'lab');
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && model[0] === 'Ideal, linear, lumped elements; DC steady state on slides 1 to 4, sinusoidal steady state with phasors on slide 5. Terminal current i leaves terminal a; v is measured from a to b. Admittance in mhos (℧). Colours: voltage blue, current red, power green; impedances and admittances in the ink, results orange. Freeze motion stops the fades and slide-ins of staged parts (the page has no charge dots).', 'model text (the page\'s): ' + model[0]);
  ok(/schematic/.test(model[1]) && /66 px per A and 15 px per V/.test(model[1]) && /5∠53\.13° Ω with the angle rounded to two decimals/.test(model[1]) && /2∠−53\.13° A is the source current's amplitude and phase relative to the source voltage's 0°/.test(model[1])
    && /Vs from 0 to 24 V in 1 V steps, R from 1 to 20 Ω in 1 Ω steps, RL from 0\.5 to 40 Ω in 0\.5 Ω steps/.test(model[1]) && /two decimals below 10 and one decimal from 10 up/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^No: 1\.5 A either way\. The two forms have the same terminal line\./.test(a.textContent); }), 'predict button');
  ok(near(vForm(12, 4, 4).i, 1.5) && near(iForm(3, 4, 4).i, 1.5) && near(12 / 4, 3), 'predict by hand: 1.5 A in both forms');
  ok(await page.evaluate(function () { return !document.getElementById('dots') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze dots/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* Freeze motion (CQ-C14-003): stops the fades and slide-ins; resumes them. */
  const fr = await page.evaluate(function () {
    const b = document.getElementById('motion'), st = document.querySelector('#slide-1 .st'), row = document.querySelector('#slide-1 .row');
    const before = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName];
    b.click();
    const on = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')];
    b.click();
    return [before, on, [getComputedStyle(st).transitionDuration, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')], b.textContent];
  });
  ok(/^Freeze motion/.test(fr[3]) && fr[0][0] === '0.45s' && fr[0][1] === 'in' && fr[1][0] === '0s' && fr[1][1] === 'none' && fr[1][2] === 'true' && fr[1][3] === true && fr[2][0] === '0.45s' && fr[2][1] === 'false' && fr[2][2] === false, 'Freeze motion stops the fades and slide-ins, and resumes them ' + JSON.stringify(fr));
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
  ok(sum.heads.join('|') === 'Equivalent circuits:|Voltage form:|Current form:|The transform:|Only at the terminals:|Ideal sources:|Repeated transforms:|Phasors and dependent sources:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:v=Vs−Ri|slide 1 ; 1:i=Is−vR|slide 2 ; 1:Is=VsR|slide 2 ; 1:Vs=RIs|slide 2 ; 1:Is=VsZ|slide 5 ; 1:Y=1Z|slide 5', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the linearity and superposition lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C13 v1.1.1 in this week folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), PREV_HREF))) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C13 v1.1.1 is published with this lecture)');
  ok(/Next in Week 5: Thévenin and Norton equivalents\./.test(sum.text) && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'Thévenin and Norton equivalents' && /^Next in Week 5: /.test(sum.links[1][2]), 'Next link to C15 Thévenin and Norton ' + JSON.stringify(sum.links[1]));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), NEXT_HREF))) warns.push('summary Next link ' + NEXT_HREF + ' does not resolve to a file yet (C15 v1.0.4 is published with this version)');
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  const noCo = function (s) { return s.replace(/Hans Mayer at Siemens/g, ''); };   /* Siemens the company, not the unit */
  ok(!/siemens|\d ?S\b|\bS\)/i.test(noCo(ph) + noCo(allNotes)) && (ph.match(/℧/g) || []).length >= 3 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'admittance in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  ok(/2∠−53\.13° A/.test(ph) && /2 amperes at minus 53\.13 degrees/.test(allNotes), 'slide 5: the phase of the source current stated on screen and in the narration');
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Terminals a and b named on every two-terminal figure. */
  const terms = await page.evaluate(function () {
    return ['ls1', 'ls2', 'ls3', 'ls5', 'opsvg'].map(function (id) { return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^[ab]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(',')]; });
  });
  ok(JSON.stringify(terms) === JSON.stringify([['ls1', 'a,b'], ['ls2', 'a,b'], ['ls3', 'a,a,b,b'], ['ls5', 'a,a,b,b'], ['opsvg', 'a,a,b,b']]), 'terminals a and b named on every two-terminal figure ' + JSON.stringify(terms));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Slide 1 by hand: KVL, the line, the end points and the load point on the graph. */
  const g = function (i, v) { return [GRAPH.x0 + GRAPH.pxA * i, GRAPH.y0 - GRAPH.pxV * v]; }, s1 = vForm(12, 4, 4);
  ok(near(12 - 4 * 0, 12) && near(12 / 4, 3) && near(s1.i, 1.5) && near(s1.v, 6) && near(12 - 4 * s1.i, s1.v) && near(12 - 4 * s1.i - s1.v, 0), 'slide 1 by hand: v = 12 − 4i, open 12 V, short 3 A, a 4 Ω load 1.5 A at 6 V on the line');
  const gr = await page.evaluate(function () {
    const c = function (id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' circle.fink'), function (e) { return [+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r')]; }).filter(function (q) { return q[2] >= 7; }).map(function (q) { return [q[0], q[1]]; }); };
    const l = function (sel) { const e = document.querySelector(sel); return [+e.getAttribute('x1'), +e.getAttribute('y1'), +e.getAttribute('x2'), +e.getAttribute('y2')]; };
    return { c1: c('ls1'), c2: c('ls2'), l1: l('#ls1 line.s-blue'), l2b: l('#ls2 line.s-blue'), l2p: l('#ls2 line.s-cur[stroke-dasharray]') };
  });
  const want = [g(0, 12), g(3, 0), g(s1.i, s1.v)], line = g(0, 12).concat(g(3, 0));
  ok(JSON.stringify(gr.c1) === JSON.stringify(want) && JSON.stringify(gr.c2) === JSON.stringify([want[2]]) && [gr.l1, gr.l2b, gr.l2p].every(function (q) { return q.every(function (x, k) { return near(x, line[k]); }); }), 'slides 1 and 2: the end points, the load point and both terminal lines at 66 px per A and 15 px per V ' + JSON.stringify(gr));
  allOn(await tx('slide-1'), ['R 4 Ω', '12 V', 'KVL around the loop: Vs − R i − v = 0', 'v = Vs − R i = 12 − 4i: a straight line', 'open: 12 V', 'short: 3 A', 'open terminals, i = 0: v = Vs = 12 V', 'shorted terminals, v = 0: i = Vs/R = 3 A', 'a 4 Ω load: i = 12/(4 + 4) = 1.5 A', 'and v = 6 V, a point on the same line'], 'slide 1');
  /* Slide 2 by hand: KCL, the same line when V_s = R I_s, the check with a 4 Ω load. */
  const s2 = iForm(3, 4, 4);
  ok(near(4 * 3, 12) && near(par(4, 4), 2) && near(s2.v, 6) && near(s2.i, 1.5) && near(3, s2.v / 4 + s2.i) && [0, 0.5, 1, 2, 3].every(function (i) { return near(4 * 3 - 4 * i, 12 - 4 * i); }), 'slide 2 by hand: I_s = v/R + i, v = R I_s − R i is the voltage form\'s line when V_s = R I_s, 6 V and 1.5 A with 4 Ω');
  allOn(await tx('slide-2'), ['3 A', 'R 4 Ω', 'KCL at the top node: Is = v/R + i', 'i = Is − v/R,', 'so v = R Is − R i', 'the same line as v = Vs − R i', 'when Vs = R Is', '12 V = 4 Ω × 3 A', 'transform: Is = Vs/R', 'and Vs = R Is, with the same R', '4 Ω load: v = 3 × (4 ∥ 4) = 3 × 2 = 6 V,', 'i = 1.5 A'], 'slide 2');
  /* Slide 3 by hand: inside R, open and shorted. */
  ok(near(vForm(12, 4, 1e12).PR, 0) && Math.abs(iForm(3, 4, 1e12).PR - 36) < 1e-6 && near(vForm(12, 4, 0).PR, 36) && iForm(3, 4, 1e-12).PR < 1e-9 && near(vForm(12, 4, 0).i, 3), 'slide 3 by hand: open, 0 W against 36 W; shorted, 3 A, 36 W against 0 W');
  allOn(await tx('slide-3'), ['0 A', '3 A', 'open terminals: both read v = 12 V', 'and i = 0', 'inside, open: voltage form R carries 0 A, 0 W;', 'current form R carries 3 A: 3² × 4 = 36 W', 'shorted: both give i = 3 A. Inside, voltage form R: 36 W;', 'current form R: 0 A, 0 W', 'and Vs/0 is no current at all'], 'slide 3');
  /* Worked example by hand: a nodal solve of the first circuit, then the transforms. */
  const w = worked(4), Rn = par(3, 6) + 2, In = (18 / 3) * par(3, 6) / Rn + 3;
  ok(near(w[1], 12) && near(w[0], 12) && near(w[1] / 4, 3) && near((w[0] - w[1]) / 2 + 3, w[1] / 4) && near(18 / 3, 6) && near(par(3, 6), 2) && near(6 * 2, 12) && near(Rn, 4) && near(12 / 4, 3) && near(In, 6) && near(In * 4 / (4 + 4), 3), 'worked by hand: nodal v_b = 12 V, i_L = 3 A; 6 A, 2 Ω, 12 V, 4 Ω, 3 + 3 = 6 A, 6 × 4/8 = 3 A');
  allOn(await tx('worked'), ['18 V', '3 Ω', '6 Ω', '2 Ω', 'RL 4 Ω', '18 V with 3 Ω in series → 18/3 = 6 A with 3 Ω in parallel', '3 Ω ∥ 6 Ω = 18/9 = 2 Ω, still in parallel with 6 A', '6 A with 2 Ω in parallel → 6 × 2 = 12 V with 2 Ω in series', 'then 2 Ω + 2 Ω in series = 4 Ω', '2 + 2 = 4 Ω', '12 V with 4 Ω → 3 A with 4 Ω in parallel; 3 A + 3 A = 6 A', 'current division: iL = 6 × 4/(4 + 4) = 3 A', 'VB = 3 × 4 = 12 V', 'check in the first circuit, KCL at A: (18 − VA)/3 + (12 − VA)/2 − VA/6 = 0', 'so 6VA = 72, VA = 12 V; then KCL at B: 3 − 12/4 = 0 ✓'], 'worked example');
  /* Slide 5 by hand: complex arithmetic. */
  const Z = [3, 4], Is = cx.div([10, 0], Z), Y = cx.div([1, 0], Z);
  ok(near(cx.mag(Z), 5) && Math.abs(cx.deg(Z) - 53.13) < 0.005 && near(cx.mag(Is), 2) && Math.abs(cx.deg(Is) + 53.13) < 0.005 && near(Is[0], 1.2) && near(Is[1], -1.6) && near(Y[0], 0.12) && near(Y[1], -0.16) && near(cx.mag(Y), 0.2) && near(2 / 5, 0.4), 'slide 5 by hand: Z = 5∠53.13° Ω, I_s = 2∠−53.13° A = 1.2 − j1.6 A, Y = 0.12 − j0.16 ℧ = 0.2∠−53.13° ℧, 2/5 = 0.4');
  allOn(await tx('slide-5'), ['Z = 3 + j4 Ω', '10∠0° V', '2∠−53.13° A', 'Vs = 10∠0° V in series with', 'Z = 3 + j4 = 5∠53.13° Ω', 'Is = Vs/Z = 10∠0°/5∠53.13° = 2∠−53.13° A', '= 1.2 − j1.6 A; the arrow points to the + terminal', 'Y = 1/Z = 0.12 − j0.16 ℧ = 0.2∠−53.13° ℧', '0.4ix A in parallel with 5 Ω'], 'slide 5');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 12, 4, 4);
  const L0 = await labRead(page);
  ok(L0.eq.join(' | ') === 'Is = Vs/R = 12/4 = 3.00 A | i = Vs/(R + RL) = 12/(4 + 4) = 1.50 A | v = i RL = 6.00 V' && L0.lo.join() === 'load: v = 6.00 V,load: v = 6.00 V' && L0.li.join() === 'load: i = 1.50 A,load: i = 1.50 A'
    && L0.lr.join() === 'R: 1.50 A,R: 1.50 A' && L0.lp.join() === 'R: 9.00 W,R: 9.00 W', 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step].join(','); }; return s('Vs') === '0,24,1' && s('R') === '1,20,1' && s('RL') === '0.5,40,0.5'; }), 'lab sliders: V_s 0–24 V in 1 V steps, R 1–20 Ω in 1 Ω steps, R_L 0.5–40 Ω in 0.5 Ω steps');
  await labCheck(page, 12, 4, 4, tag + ' experiment 1', true);
  const hi = await labCheck(page, 12, 4, 40, tag + ' experiment 2', true), lo = await labCheck(page, 12, 4, 0.5, tag + ' experiment 2', true);
  ok(hi.lp[0] === 'R: 0.30 W' && hi.lp[1] === 'R: 29.8 W' && lo.lp[0] === 'R: 28.4 W' && lo.lp[1] === 'R: 0.44 W', 'experiment 2 in the lab: about 0.3 W against 30 W at 40 Ω, 28 W against 0.4 W at 0.5 Ω ' + JSON.stringify([hi.lp, lo.lp]));
  const r6 = await labCheck(page, 12, 6, 4, tag + ' experiment 3', true);
  ok(r6.eq[0] === 'Is = Vs/R = 12/6 = 2.00 A' && r6.liI === '2.00 A' && r6.liR === '6 Ω', 'experiment 3 in the lab: I_s drops to 2 A, R unchanged in the parallel branch ' + JSON.stringify(r6.eq));
  const e4 = await labCheck(page, 20, 5, 20, tag + ' experiment 4', true);
  ok(e4.eq[0] === 'Is = Vs/R = 20/5 = 4.00 A' && e4.li[0] === 'load: i = 0.80 A' && e4.lo[0] === 'load: v = 16.0 V', 'experiment 4 in the lab: 4 A, 0.8 A, 16 V ' + JSON.stringify(e4.eq));
  allOn(await tx('experiments'), ['Both forms give 6 V and 1.5 A at the load.', 'At 40 Ω the voltage form\'s R takes about 0.3 W and the current form\'s R about 30 W; at 0.5 Ω it is about 28 W against 0.4 W.', 'Is = Vs/R drops from 3 A to 2 A', 'Is = 4 A; i = 20/25 = 0.8 A; v = 0.8 × 20 = 16 V, in both forms.'], 'experiments\' answers');
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = Math.floor(rnd() * 25), R = 1 + Math.floor(rnd() * 20), RL = (1 + Math.floor(rnd() * 80)) / 2;
    await labSweep(page, V, R, RL, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, 12, 4, 4);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['4', '18', '1.5', '54']), set(['4.05', '17.5', '−1.5', '54']), set(['abc', '', 'x', '1e']), set(['1', '2', '4', '6'])];
  });
  ok(near(20 / 5, 4) && near(3 * 6, 18) && near(worked(12)[1] / 12, 1.5) && near(6 * par(4, 12) / 12, 1.5) && near(3 * 3 * 6, 54) && Math.abs(iForm(3, 6, 1e12).PR - 54) < 1e-6, 'exit answers by hand: 4 A, 18 V, 1.5 A (nodal solve with R_L = 12 Ω), 54 W');
  ok(ex[0][2].join(',') === '4,18,1.5,54' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 4, 18, 1.5, 54 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✗ try again (slide 2)' && ex[1][1][2] === ' ✗ try again (slide 4)' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slide 2)| ✗ try again (slide 4)| ✗ try again (slide 3)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"is": 5, "rp": 2, "il": 2}, wrongs: [["is", 180], ["rp", 9], ["il", 3], ["il", 10]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["V_s/R|Vs/R", "product over sum", "other branch", "Transform first"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"is": 5, "rp": 2, "il": 2}).every(function (k) { return ytr.hintText.indexOf(String({"is": 5, "rp": 2, "il": 2}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1-4 fix pass (29 Dec 2026): the opening letters at full size (VIS-C14-001/-002), the ticks clear of the marker
     (VIS-C14-003), the KVL loop drawn (PPR-C14-003), node a derived (PPR-C14-001, by hand above), the lab caption
     (PPR-C14-002), slide 5's admittance in the ink (SH-VIS-W34-02), slide 4's chips from SHOWN.worked (CQ-C14-002). */
  const fx14 = await page.evaluate(function () {
    const sc = document.getElementById('opsvg').getBoundingClientRect().width / 680;
    const op = Array.prototype.filter.call(document.querySelectorAll('#opsvg text'), function (t) { return /^[ab+−]$/.test(t.textContent.trim()); })
      .map(function (t) { return [t.textContent.trim(), parseFloat(getComputedStyle(t).fontSize), t.getBoundingClientRect().height]; });
    const caps = Array.prototype.filter.call(document.querySelectorAll('#opsvg text'), function (t) { return /one source, one resistance|current source ∥ R/.test(t.textContent); }).map(function (t) { return t.getBoundingClientRect(); });
    const letters = Array.prototype.filter.call(document.querySelectorAll('#opsvg text'), function (t) { return /^[ab]$/.test(t.textContent.trim()); }).map(function (t) { return t.getBoundingClientRect(); });
    const clear = letters.every(function (l) { return caps.every(function (c) { return l.bottom <= c.top + 1 || l.top >= c.bottom - 1 || l.right <= c.left || l.left >= c.right; }); });
    const ticks = Array.prototype.filter.call(document.querySelectorAll('#ls1 text'), function (t) { return t.textContent.trim() === '12' && t.getAttribute('text-anchor') === 'end'; }).map(function (t) { return t.getBoundingClientRect(); });
    const mk = Array.prototype.filter.call(document.querySelectorAll('#ls1 circle'), function (c) { return c.getAttribute('r') === '7'; }).map(function (c) { return c.getBoundingClientRect(); });
    const tickClear = ticks.every(function (t) { return mk.every(function (m) { return t.right <= m.left || t.bottom <= m.top || t.top >= m.bottom; }); });
    const loop = document.querySelector('#ls1 g.st[data-s="2"] path[marker-end]'), kvl = Array.prototype.some.call(document.querySelectorAll('#ls1 text'), function (t) { return t.textContent.trim() === 'KVL'; });
    const cap = Array.prototype.map.call(document.querySelectorAll('#lslab text'), function (t) { return t.textContent; }).filter(function (x) { return /^load: what the load sees/.test(x); });
    const y5 = Array.prototype.filter.call(document.querySelectorAll('#ls5 text'), function (t) { return /^Y = 1\/Z/.test(t.textContent); }).map(function (t) { return getComputedStyle(t).fill; });
    const row5 = document.querySelector('#slide-5 .row[data-s="3"]').className;
    const chips = Array.prototype.map.call(document.querySelectorAll('#s4-chips button'), function (b) { return b.textContent; });
    return { sc: sc, op: op, clear: clear, tickClear: tickClear && ticks.length === 1 && mk.length >= 1, loop: !!loop && /mk-out/.test(loop.getAttribute('marker-end')), kvl: kvl, cap: cap, y5: y5, row5: row5, chips: chips };
  });
  ok(fx14.op.length === 6 && fx14.op.every(function (o) { return o[1] >= 14 && o[1] * fx14.sc >= 9; }), 'opening letters a, b, + and − at 14 px, at least 9 px on screen (VIS-C14-001) ' + JSON.stringify(fx14.op) + ' scale ' + fx14.sc);
  ok(fx14.clear, 'opening letters clear of the card captions (VIS-C14-002)');
  ok(fx14.tickClear, 'slide 1 tick "12" clear of the open-circuit marker (VIS-C14-003)');
  ok(fx14.loop && fx14.kvl, 'slide 1 stage 2: the KVL loop drawn with its direction and label (PPR-C14-003)');
  ok(fx14.cap.length === 1 && /which can differ \(equal only at RL = R\)\.$/.test(fx14.cap[0].replace(/\u200b/g, '')) && !/inside, different/.test(fx14.cap[0]), 'lab caption: the inside R can differ (PPR-C14-002) ' + JSON.stringify(fx14.cap));
  ok(fx14.y5.length === 1 && fx14.y5[0] === INK.light && /k-gray/.test(fx14.row5), 'slide 5: the admittance in the ink, figure and side panel (SH-VIS-W34-02) ' + JSON.stringify([fx14.y5, fx14.row5]));
  ok(fx14.chips.join('|') === '1 Goal|2 18 V → 6 A|3 3 ∥ 6|4 12 V, 4 Ω|5 6 A|6 iL', 'slide 4 chips built from SHOWN.worked (CQ-C14-002) ' + fx14.chips.join('|'));
  ok(near(((18 - 12) / 3 + (12 - 12) / 2 - 12 / 6), 0) && near(3 - 12 / 4, 0) && near(6 * (18 / 3 + 12 / 2), 72) && near(6 * (1 / 3 + 1 / 6 + 1 / 2), 6), 'worked by hand: KCL at A (in − out = 0) with V_B = 12 V gives 6V_A = 72, V_A = 12 V; KCL at B: 3 − 12/4 = 0 (PPR-C14-001)');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-23');
  await page.fill('[data-k="e1"]', 'v = 6 V, i = 1.5 A in both forms');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C14-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"v = 6 V, i = 1.5 A in both forms"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C14-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C14_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Source Transformation v1\.1\.11 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Same at the terminals\nv = 6 V, i = 1\.5 A in both forms/.test(txt) && /Experiment 4: Predict, then check\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C14_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C14-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|v = 6 V, i = 1.5 A in both forms|2026-12-23|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C14-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays; the worked example's last chip prints i with subscript L. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
  const c6 = await page.evaluate(function () { const b = document.querySelectorAll('#s4-chips button')[5]; return [b.textContent, b.querySelector('sub') && b.querySelector('sub').textContent, b.getAttribute('aria-label')]; });
  ok(c6.join('|') === '6 iL|L|Play stage 6: i L', 'worked example chip 6: i with subscript L ' + JSON.stringify(c6));
}

/** Set the lab by its sliders. */
async function labSet(page, V, R, RL) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['R', o[1]], ['RL', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, R, RL]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent; };
    return { eq: Array.prototype.map.call(g('liveeq').children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(g('liveeq').children, function (e) { return getComputedStyle(e).display; }),
      lo: [t('lo1'), t('lo2')], li: [t('li1'), t('li2')], lr: [t('lr1'), t('lr2')], lp: [t('lp1'), t('lp2')],
      lvV: t('lvV'), lvR: t('lvR'), liI: t('liI'), liR: t('liR'),
      out: ['vVs', 'vR', 'vRL'].map(t), vt: ['Vs', 'R', 'RL'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Vs', 'R', 'RL'].map(function (id) { return +g(id).value; }),
      label: g('lslab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
/** The printed number of a readout ("label: 1.23 A"). */
function pv(s) { return +s.replace(/^[^:=]*[:=] /, '').replace(/^.*= /, '').replace(/ [VAW]$/, '').replace('−', '-'); }
/** Half a unit in the last printed place of x (the lab's fx). */
function hp(x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; }
/** Check one lab setting against the hand solution: readouts, live line, both circuits' values, slider readouts. */
async function labCheck(page, V, R, RL, tag, audits) {
  await labSet(page, V, R, RL);
  const L = await labRead(page), h = labHand(V, R, RL), where = tag + ' lab ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  ok(L.eq.length === 3 && L.blocks.every(function (d) { return d === 'block'; }), where + ': live line, three equations one per line ' + JSON.stringify(L.blocks));
  const fits = L.eq.length === 3 && shows(L.eq[0].replace(/^.* = /, '').replace(' A', ''), h.I) && shows(L.eq[1].replace(/^.* = /, '').replace(' A', ''), h.a.i) && shows(L.eq[2].replace(/^.* = /, '').replace(' V', ''), h.a.v)
    && L.eq[0].indexOf('Is = Vs/R = ' + V + '/' + R + ' = ') === 0 && L.eq[1].indexOf('i = Vs/(R + RL) = ' + V + '/(' + R + ' + ' + RL + ') = ') === 0 && L.eq[2].indexOf('v = i RL = ') === 0;
  ok(L.eq.join('|') === h.eq.join('|') || fits, where + ': live line ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
  ok(L.subs === 's|s|s|L|L', where + ': live line subscripts ' + L.subs);
  const same = function (s, want, x) { return s === want || shows(s.replace(/^[^:]*: (v = |i = )?/, '').replace(/ [VAW]$/, ''), x); };
  ok(L.lo.every(function (s) { return same(s, h.lo, h.a.v); }) && L.li.every(function (s) { return same(s, h.li, h.a.i); }) && L.lo[0] === L.lo[1] && L.li[0] === L.li[1], where + ': the load, the same in both forms ' + JSON.stringify([L.lo, L.li]) + ' vs ' + [h.lo, h.li]);
  ok(same(L.lr[0], h.lr1, h.a.iR) && same(L.lp[0], h.lp1, h.a.PR) && same(L.lr[1], h.lr2, h.b.iR) && same(L.lp[1], h.lp2, h.b.PR), where + ': inside R ' + JSON.stringify([L.lr, L.lp]) + ' vs ' + [h.lr1, h.lp1, h.lr2, h.lp2]);
  ok(L.lvV === V + ' V' && L.lvR === R + ' Ω' && (L.liI === fx(h.I) + ' A' || shows(L.liI.replace(' A', ''), h.I)) && L.liR === R + ' Ω', where + ': the circuits\' values ' + [L.lvV, L.lvR, L.liI, L.liR]);
  ok(L.out.join('|') === [V + ' V', R + ' Ω', RL + ' Ω'].join('|') && L.vt.join('|') === [V + ' volts', R + ' ohms', RL + ' ohms'].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [V, R, RL].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Source transformation lab: both forms with the same load. ' + L.eq.join('; ') + '.', where + ': figure label ' + L.label);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** One random lab setting checked against the hand solution and the equivalence identities (by hand and on the printed
    numbers within their rounding). */
async function labSweep(page, V, R, RL, tag, audits) {
  const where = tag + ' ' + V + ' V ' + R + ' Ω ' + RL + ' Ω';
  const L = await labCheck(page, V, R, RL, tag, audits), I = V / R, a = vForm(V, R, RL), b = iForm(I, R, RL);
  /* by hand */
  ok(near(a.v, b.v) && near(a.i, b.i), where + ': both forms give the same v and i at the load');
  ok(Math.abs(V - R * a.i - a.v) <= 1e-9 * Math.max(1, V) && Math.abs(I - a.v / R - a.i) <= 1e-9 * Math.max(1, I), where + ': KVL of the voltage form and KCL of the current form hold, and the load point lies on v = V_s − R i');
  ok(near(a.PR, a.i * a.i * R) && near(b.PR, (a.v / R) * (a.v / R) * R) && (V === 0 || RL === R || Math.abs(a.PR - b.PR) > 1e-9), where + ': inside R, i²R against (v/R)²R (equal only when R_L = R)');
  /* on the page's printed numbers */
  const v = pv(L.lo[0]), i = pv(L.li[0]), Ip = pv(L.eq[0]);
  ok(Math.abs(i * RL - v) <= hp(i) * RL + hp(v) + 1e-9, where + ': printed v = printed i × R_L within rounding ' + [v, i, RL]);
  ok(Math.abs(Ip * R - V) <= hp(Ip) * R + 1e-9, where + ': printed I_s × R = V_s within rounding ' + [Ip, R, V]);
  ok(Math.abs(V - R * i - v) <= R * hp(i) + hp(v) + 1e-9, where + ': printed load point on the terminal line v = V_s − R i ' + [V, R, i, v]);
  ok(pv(L.lr[0]) === i && Math.abs(pv(L.lr[1]) - v / R) <= hp(pv(L.lr[1])) + hp(v) / R + 1e-9, where + ': printed R currents: i in the voltage form, v/R in the current form ' + L.lr);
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
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent, dots: sec.querySelectorAll('.flowlayer, .flowlayer circle').length };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    ok(v.txt === shownNote(NOTES[pi][k]), tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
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
  ok(/\n {2}Version: v1\.1\.11\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C14 · Source Transformation/.test(html) && /first release/.test(html), 'header comment version, owner line and first release');
  ok(/C14_Source_Transformation_v1\.1\.11\.html$/.test(FILE) && /\/Week_04\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'twenty-nine embedded clips');
  ok(/en-GB-RyanNeural, rate -4 %/.test(html), 'header names the voice en-GB-RyanNeural at −4 %');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  /* The spoken text of every clip (render_clips.py's rules): the source voltage and current said in words. */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C14_SourceTransformation")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/\b[VI] ?s\b|\bsub s\b|[VI]ₛ/.test(sv) && /the source voltidge/.test(sv) && /the source current/.test(sv), 'narration says "the source voltage" and "the source current", never a subscripted symbol');
  ok(/4 times i\b/.test(said.s2_3) && /terminal ay/.test(said.s2_2) && /mohs/.test(said.s6_3) && !/\bmhos\b/.test(sv), 'spoken respellings: "4 times i", "terminal ay", "mohs" ' + [said.s2_3, said.s6_3]);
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
      /* Lab at the slider ends and a sweep of each slider over its range, in every view. */
      const ends = [[0, 1, 0.5], [24, 20, 40], [24, 1, 0.5], [24, 1, 40], [0, 20, 40], [24, 20, 0.5], [1, 20, 0.5], [23, 19, 39.5], [24, 13, 7.5]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      const RANGES = [[0, 24, 1, 3], [1, 20, 1, 3], [0.5, 40, 0.5, 5]];
      for (let k = 0; k < 3; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2] * RANGES[k][3]) { const S = [12, 4, 4]; S[k] = r; await labCheck(page, S[0], S[1], S[2], tag + ' slider ' + k + ' sweep', vw.w === 1366); }
      await labSet(page, 12, 4, 4);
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
  console.log('Figure lines (kind, computed stroke, width) per section, 1366 view:');
  Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  console.log('Real clips played (s): ' + real.join(' | '));
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures, ' + warns.length + ' warnings');
  process.exit(fails.length ? 1 : 0);
})();
