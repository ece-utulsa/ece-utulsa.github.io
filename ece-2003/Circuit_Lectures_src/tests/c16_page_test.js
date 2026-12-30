/* Developer test of C16 Thévenin and Norton: Harder Cases v1.1.0 (shell v07 as of 0.7.1, circuit core v3). Not acceptance.
   Usage: node tests/c16_page_test.js <absolute path to the built C16 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: bright primaries or the ink, never a pale
   grey). Then: the version in four places, the model text and button, the predict button (5∠30° Ω by complex division),
   no Freeze dots button, the summary (What we determined, eleven points visible, one equation per line, key equations one
   per line, the Previous link to C15 v1.1.0 in the Week 5 folder, the Next link to C17 v1.1.0 in the Week 6 folder), the
   terminals a and b labelled, the opening's timeline left to right, the colours (voltages blue, currents red, powers
   green, terminals and results orange), ℧ for admittance and gains and no S or siemens unit, "mhos" in the narration,
   the phase of every current stated for the current (lags or leads), slide 1's three types with their numbered process
   and four dependent sources with their gain units, slides 2 to 6 named by type with steps numbered to match, every
   number on slides 2 to 6 against hand solutions (slide 2 by KCL with the controlling current solved again; slide 3 by a
   two-node solve, open and shorted, and the sources-off resistance; slide 4 by a 1 V test source with KCL and the power
   balance; slides 5 and 6 by complex nodal solves, magnitudes and angles, Z_Th by the ratio and by a test source, Y_N in
   rectangular form, V_Th = I_N Z_Th; slide 5's phasor arrows drawn to the planes' scales), the lab (defaults; every slider
   swept over its range; a random sweep of 200 settings against a hand solution written for this test, R_Th found by a
   test-current nodal solve, not the page's formula: the readouts, the type, the warning, the live line (six lines, one
   equation each) and the theorem's identities: the original circuit and its equivalent give the same load current,
   KCL at nodes 1 and 2 holds, the load point lies on the terminal line v = V_oc − R_Th i, the power is i²R_L; on the page's
   printed numbers within their rounding), the experiments' numbers in the lab, the exit ticket (−5, 9, 2, −53.13), the
   worksheet (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips.
   Narration: no note ends on a comma or colon; no spoken text voices a subscripted symbol ("V oc", "R th", "v x",
   "sub"); "eye" not needed (no current symbol is spoken); every player played through with stand-in clips of 2 s and
   9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own clip's
   ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot folder, saves the header
   and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line per failure and a
   summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.1.0';
const TITLE = 'Thévenin and Norton: Harder Cases';
const PREV_HREF = '../Week_05/C15_Thevenin_and_Norton_v1.1.0.html';   /* published with this lecture */
const NEXT_HREF = '../Week_06/C17_Node_Voltage_Analysis_v1.1.0.html';  /* C17, published with this version */
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C16_TheveninNortonHarder', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'type-2a', 5], ['s3', 'type-2b', 5], ['s4', 'type-3', 5], ['s5', 'phasor-1', 6], ['s6', 'phasor-2', 5]];
const N_CLIPS = 35;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
/** A note as the caption shows it: x_ab and x_{ab} drawn as x with subscript ab (SH-PPR-002), so its text has no underscore. */
function shownNote(t) { return t.replace(/([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g, function (m, x, b, c) { return x + (b || c); }); }
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' };
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const GREEN_TEXT = { light: 'rgb(0, 122, 53)', dark: 'rgb(31, 224, 90)' };     /* --x-in */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
/* Slide 5's phasor planes: origins and scales (px per V, px per A). */
const PLANE = { v: { x0: 52, y0: 52, k: 11 }, i: { x0: 316, y0: 52, k: 27 } };
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** Two linear equations a11 x + a12 y = r1, a21 x + a22 y = r2 by Cramer's rule: [x, y]. */
function solve2(a11, a12, a21, a22, r1, r2) { const d = a11 * a22 - a12 * a21; return [(r1 * a22 - a12 * r2) / d, (a11 * r2 - r1 * a21) / d]; }
/** Complex numbers as {re, im}. */
const C = {
  of: function (re, im) { return { re: re, im: im || 0 }; },
  add: function (a, b) { return C.of(a.re + b.re, a.im + b.im); },
  sub: function (a, b) { return C.of(a.re - b.re, a.im - b.im); },
  mul: function (a, b) { return C.of(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); },
  div: function (a, b) { const d = b.re * b.re + b.im * b.im; return C.of((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); },
  abs: function (a) { return Math.hypot(a.re, a.im); },
  deg: function (a) { return Math.atan2(a.im, a.re) * 180 / Math.PI; }
};
/** Two complex linear equations by Cramer's rule: [x, y]. */
function csolve2(a11, a12, a21, a22, r1, r2) { const d = C.sub(C.mul(a11, a22), C.mul(a12, a21)); return [C.div(C.sub(C.mul(r1, a22), C.mul(a12, r2)), d), C.div(C.sub(C.mul(a11, r2), C.mul(r1, a21)), d)]; }
/** x cut to 12 significant figures, then one decimal from 100, two from 10, three below, trailing zeros dropped, true
    minus (the page's lab readouts, written again for this test). */
function f3(x) { if (Math.abs(x) < 5e-4) return '0'; const y = +x.toPrecision(12), a = Math.abs(y); return String(+(a >= 100 ? y.toFixed(1) : a >= 10 ? y.toFixed(2) : y.toFixed(3))).replace('-', '−'); }
/** Slide 3's circuit (the lab) by a nodal solve written for this test: unknowns v_1, v_2 with a load G (S of the branch
    from node 2 through 3 Ω and R_L; 0 open) and a test current It (A) injected at node 2 (V_s off for R_Th). Returns [v_1, v_2]. */
function lab2(V, g, Gy, It) { return solve2(1 / 5 + 1 / 20 + 1 / 2, -1 / 2, -1 / 2 + g, 1 / 2 + Gy, V / 5, It || 0); }
/** The lab by hand: V_oc, I_sc, R_Th (a 1 A test current into y with V_s off, plus 3 Ω), the original circuit's load and
    the equivalent's, the type, the warning, the readouts and the six live lines. */
function labHand(V, g, RL) {
  const oc = lab2(V, g, 0), sc = lab2(V, g, 1 / 3), ld = lab2(V, g, 1 / (3 + RL)), t = lab2(0, g, 0, 1);
  const Voc = oc[1], Isc = sc[1] / 3, RTh = 3 + t[1] / 1, iL = ld[1] / (3 + RL), iE = Voc / (RTh + RL);
  const ratio = Math.abs(Voc) > 1e-9 && Math.abs(Isc) > 1e-9;
  const type = V === 0 ? (g === 0 ? 'no sources: resistors only' : 'Type 3: dependent source only') : (g === 0 ? 'Type 1: independent source only' : 'Type 2: independent and dependent');
  const o = { i: iL, v: iL * RL, P: iL * iL * RL }, e = { i: iE, v: iE * RL, P: iE * iE * RL };
  return { Voc: Voc, Isc: Isc, RTh: RTh, ratio: ratio, type: type, o: o, e: e, x: ld,
    warn: ratio ? '' : (V === 0 ? 'Voc = Isc = 0: RTh from a 1 A test source, not the ratio' : 'Voc = Isc = 0 at this gain: the ratio fails, so RTh is from a test source'),
    eq: [type, 'Voc = ' + f3(Voc) + ' V', 'Isc = ' + f3(Isc) + ' A', ratio ? 'RTh = Voc/Isc = ' + f3(Voc) + '/' + f3(Isc) + ' = ' + f3(Voc / Isc) + ' Ω' : 'RTh = vtest/itest = ' + f3(RTh) + ' Ω',
      'iL = Voc/(RTh + RL) = ' + f3(Voc) + '/(' + f3(RTh) + ' + ' + RL + ') = ' + f3(iE) + ' A', 'PL = iL² RL = ' + f3(e.P) + ' W'] };
}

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
      const kind = /\baxis\b/.test(cls) ? 'axis' : el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
        : /\bwire\b/.test(cls) ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls) + (el.hasAttribute('marker-end') ? ' marker' : ''), s.stroke, sw, Number(s.opacity), el.tagName]);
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
    dashed); axes in the ink at 3 px (6 px with an arrowhead, as the page draws them); grid lines in the secondary ink at 1.2 px, opacity .55; wires in the wire ink at
    2.4 px (capacitor plates 4 px); the dashed separators in the ink at 1.6 px; every other figure line in a bright primary or the ink at 2.4 px
    or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 6 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 6 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && (w === 2.4 || (w === 4 && /\bcap\b/.test(name))), where + ': ' + col + ' ' + w);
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


/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, terminals and results orange. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 4);
  colours(await page.evaluate(textsRead, '#ls1'), [['1. Voc: open a–b', BLUE], ['2. Isc: short a–b', RED_TEXT], ['1. test source at a–b', RED_TEXT], ['2. find the response', BLUE], ['μvx', BLUE], ['rix', BLUE], ['gvx', RED_TEXT], ['βix', RED_TEXT]], 'slide 1 stage 5');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(textsRead, '#ls2'), [['v1 = 18 × 6/(3 + 6) = 12 V', BLUE], ['ix = 12/6 = 2 A', RED_TEXT], ['Voc = 12 + 6 × 2 = 24 V', BLUE], ['Isc = 3 A', RED_TEXT], ['ix', RED_TEXT], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['Step 3: RTh = 24/3 = 8 Ω', ORANGE_TEXT]], 'slide 2 stage 5');
  await goStage(page, 's3', 4);
  colours(await page.evaluate(textsRead, '#ls3'), [['v1 = 12 V', BLUE], ['Voc = v2 = 6 V', BLUE], ['Isc = v2/3 = 1 A', RED_TEXT], ['0.25v1', RED_TEXT]], 'slide 3 stage 5');
  await goStage(page, 's4', 4);
  colours(await page.evaluate(textsRead, '#ls4'), [['v1 = 2 V', BLUE], ['itest = i3 + i1 = −0.25 A', RED_TEXT], ['itest', RED_TEXT], ['i1', RED_TEXT], ['i3', RED_TEXT], ['ix', RED_TEXT], ['circuit delivers 1 × 0.25 = 0.25 W', GREEN_TEXT], ['3ix delivers 0.75 A × 2 V = 1.5 W', GREEN_TEXT], ['resistors absorb 0.5 + 0.5 + 0.25 = 1.25 W', GREEN_TEXT]], 'slide 4 stage 5');
  await goStage(page, 's5', 5);
  colours(await page.evaluate(textsRead, '#ls5'), [['Voc = 14.14∠−45° V', BLUE], ['Isc = 6.325∠−71.57° A', RED_TEXT], ['VTh = 14.14∠−45° V', BLUE], ['IN = 6.325∠−71.57° A', RED_TEXT]], 'slide 5 stage 6');
  colours(await page.evaluate(textsRead, '#ls5p'), [['VTh', BLUE], ['IN', RED_TEXT], ['vTh(t) = 14.14 cos(1000t − 45°) V', BLUE], ['iN(t) = 6.325 cos(1000t − 71.57°) A', RED_TEXT], ['IN lags VTh', RED_TEXT]], 'slide 5 phasor planes');
  ok(await page.evaluate(function (c) { const v = document.querySelector('#ls5p line.s-blue[marker-end]'), i = document.querySelector('#ls5p line.s-cur[marker-end]'); return getComputedStyle(v).stroke === c[0] && getComputedStyle(i).stroke === c[1]; }, [BLUE[theme], BRIGHT[theme][1]]), tag + ' slide 5: the voltage phasor blue, the current phasor red');
  await goStage(page, 's6', 4);
  colours(await page.evaluate(textsRead, '#ls6'), [['Voc = 21.21∠−45° V', BLUE], ['Isc = 3 − j6 = 6.708∠−63.43° A', RED_TEXT], ['IN = 6.708∠−63.43° A', RED_TEXT], ['V1 = 16 + j8 V', BLUE]], 'slide 6 stage 5');
  colours(await page.evaluate(textsRead, '#lslab'), [['iL = 0.5 A', RED_TEXT], ['vL = 3 V', BLUE], ['PL = 1.5 W', GREEN_TEXT], ['30 V', BLUE], ['6 V', BLUE], ['Type 2: independent and dependent', ORANGE_TEXT]], 'lab');
  const live = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#liveeq div'), function (d) { return [d.textContent, getComputedStyle(d).color]; }); });
  ok(live.length === 6 && live[1][1] === BLUE[theme] && live[2][1] === RED_TEXT[theme] && live[4][1] === RED_TEXT[theme] && live[5][1] === GREEN_TEXT[theme] && live[0][1] === ORANGE_TEXT[theme], tag + ' lab live line colours ' + JSON.stringify(live));
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 3 && /^Ideal, linear, lumped elements\. Slides 2 to 4 and the lab are DC steady state; slides 5 and 6 are sinusoidal steady state at ω = 1000 rad\/s/.test(model[0]) && /mhos \(℧\)/.test(model[0]) && /The lab's gain runs from 0 to 1 ℧, where RTh stays positive\.$/.test(model[0]), 'model text (the page\'s): ' + model[0]);
  ok(/schematic/.test(model[1]) && /phasor planes are drawn to scale/.test(model[1]) && /Vs from 0 to 60 V in 1 V steps, g from 0 to 1 ℧ in 0\.05 ℧ steps, RL from 1 to 40 Ω in 1 Ω steps/.test(model[1]) && /four significant figures/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^5∠30° Ω = 4\.33 \+ j2\.5 Ω\./.test(a.textContent); }), 'predict button');
  const zp = C.div(C.of(10), C.of(2 * Math.cos(-Math.PI / 6), 2 * Math.sin(-Math.PI / 6)));
  ok(near(C.abs(zp), 5) && near(C.deg(zp), 30) && zp.re.toFixed(2) === '4.33' && near(zp.im, 2.5), 'predict by hand: 10∠0° / 2∠−30° = 5∠30° Ω = 4.33 + j2.5 Ω');
  ok(await page.evaluate(function () { return !document.getElementById('dots') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze dots/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* Freeze motion (item A9): stops the fades and slide-ins; resumes them. */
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
  const eqs = function (s) { return (s.replace(/∠/g, '').match(/=/g) || []).length; };
  const oneEach = sum.lines.every(function (ls, k) { return ls.every(function (s) { return eqs(s) <= 1 || (k === 8 && /^VTh = INZTh: /.test(s)); }); });
  ok(sum.h3[0] === 'What we determined' && sum.n === 11 && sum.vis && oneEach, 'summary: What we determined, eleven points visible, one equation per line ' + JSON.stringify([sum.h3, sum.n, sum.lines]));
  ok(sum.heads.join('|') === 'Name the type first:|Type 2, solve the control again:|Type 2, more than one node:|Four dependent sources:|Type 3:|Negative RTh:|Phasor form:|Norton impedance:|VTh = INZTh:|Phase of the Norton current:|Never turn a dependent source off:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:RTh=VocIsc|slides 2, 3 ; 1:RTh=vtestitest|slide 4 ; 1:ZTh=VocIsc|slides 5, 6 ; 1:IN=VThZTh|slide 5 ; 1:|VTh|=|IN||ZTh||slide 5 ; 1:∠VTh=∠IN+∠ZTh|slide 5 ; 1:YN=1ZTh|slide 5', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'C15 Thévenin and Norton' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C15 v1.1.0 in the Week 5 folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), PREV_HREF))) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C15 v1.1.0 is published with this lecture)');
  ok(/Next: C17 Node-Voltage Analysis\./.test(sum.text) && sum.links[1] && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C17 Node-Voltage Analysis' && /\. Next: C17/.test(sum.links[1][2]), 'summary Next link to C17 v1.1.0 in the Week 6 folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), NEXT_HREF))) warns.push('summary Next link ' + NEXT_HREF + ' does not resolve to a file yet');
  ok(sum.nav.length === 11 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|\bS\)/i.test(ph + allNotes) && (ph.match(/℧/g) || []).length >= 6 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'admittance and gains in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  /* Phase stated for the current: every "lags"/"leads" has a current (I_N, I_sc, "it" for a current, "the Norton current") as its subject; never a voltage leading or lagging. */
  const lagText = ((ph + ' ' + allNotes).match(/[^.;:]{0,40}\b(lags?|leads?)\b(?! to\b)[^.;]{0,30}/g) || []);
  ok(lagText.length >= 6 && lagText.every(function (s) { return !/(voltage|VTh|Voc|V1)\s+(lags?|leads?)/i.test(s) && /(IN|Isc|current|it lags|it leads|leads it|lag 26)/.test(s); }), 'phase stated for the current, never "the voltage leads" ' + JSON.stringify(lagText));
  const parts = await page.evaluate(function () { const st = function (e) { const c = getComputedStyle(e); return [c.stroke, c.strokeWidth, c.fill]; }; return { caps: Array.prototype.map.call(document.querySelectorAll('line.cap'), st), boxes: Array.prototype.map.call(document.querySelectorAll('rect.bgf.wire'), st) }; });
  ok(parts.caps.length === 16 && parts.caps.every(function (c) { return c[0] === WIRE.light && c[1] === '4px'; }) && parts.boxes.length === 4 && parts.boxes.every(function (c) { return c[0] === WIRE.light && c[1] === '2.4px' && c[2] !== 'none'; }), 'capacitor plates (16, 4 px) and Z_Th/Z_N boxes (4) drawn in the wire ink ' + JSON.stringify(parts));
  ok(await page.evaluate(function () { return !document.querySelector('.wv'); }), 'no time waves on the page (time functions are written, not plotted)');
  /* The opening's timeline runs left to right: years increase with x. */
  const tl = await page.evaluate(function () { return Array.prototype.filter.call(document.querySelectorAll('#opsvg text'), function (t) { return /^1[89]\d\d$/.test(t.textContent.trim()); }).map(function (t) { return [+t.textContent, +t.getAttribute('x')]; }); });
  ok(tl.length === 3 && tl.every(function (q, k) { return !k || (q[0] > tl[k - 1][0] && q[1] > tl[k - 1][1]); }) && tl.map(function (q) { return q[0]; }).join() === '1893,1926,1947', 'opening timeline: time runs left to right ' + JSON.stringify(tl));
  /* Terminals a and b named on every two-terminal figure. */
  const terms = await page.evaluate(function () {
    return ['ls2', 'ls3', 'ls4', 'ls5', 'ls6', 'lslab'].map(function (id) { return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^[ab]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(',')]; });
  });
  ok(terms.every(function (t) { const a = t[1].split(',').filter(function (c) { return c === 'a'; }).length, b = t[1].split(',').filter(function (c) { return c === 'b'; }).length; return a >= 2 && a === b; }), 'terminals a and b named on every two-terminal figure ' + JSON.stringify(terms));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Slide 1: three types with their numbered processes; four dependent sources with their gain units. */
  allOn(await tx('slide-1'), ['Type 1', 'independent only', '1. Voc: open a–b', '2. Isc: short a–b', '3. RTh: sources off', 'Type 2', 'independent + dependent', '3. RTh = Voc/Isc', 'solve the control again', 'Type 3', 'dependent only', 'Voc = 0 and', 'Isc = 0', '1. test source at a–b', '2. find the response', '3. RTh = vtest/itest', 'μvx', 'gain: none', 'rix', 'gain: Ω', 'gvx', 'gain: ℧', 'βix', 'phasors: the same steps, with ZTh = Voc/Isc complex (slides 5, 6)'], 'slide 1');
  const heads = await page.evaluate(function () { return ['type-2a', 'type-2b', 'type-3', 'phasor-1', 'phasor-2'].map(function (id) { return document.querySelector('#' + id + ' h2').textContent; }); });
  ok(heads.join('|') === 'Type 2: a source set by a current elsewhere|Type 2: when the short leaves two unknown nodes|Type 3: a negative Thévenin resistance|Phasor Thévenin and Norton equivalents|Type 2 in phasor form: a dependent source at ω', 'slides 2 to 6 titles ' + heads.join('|'));
  const sides = await page.evaluate(function () { return ['type-2a', 'type-2b', 'type-3', 'phasor-1', 'phasor-2'].map(function (id) { return document.querySelector('#' + id + ' .side h3').textContent; }); });
  ok(sides.join('|') === 'Type 2: a current-controlled voltage source|Type 2: KCL at two nodes|Type 3: dependent source only|Type 1 with phasors|Type 2 with phasors', 'slides 2 to 6 name their type ' + sides.join('|'));
  /* Slide 2 by hand: open i_x = 18/9; shorted, unknowns v_1, i_x: v_1 = 6 i_x, (18 − v_1)/3 = i_x + (v_1 + 6 i_x)/4. */
  const s2 = solve2(1, -6, 1 / 3 + 1 / 4, 1 + 6 / 4, 0, 6);
  ok(near(18 / 9 * 6, 12) && near(18 / 9, 2) && near(12 + 6 * 2, 24) && near(s2[0], 6) && near(s2[1], 1) && near((s2[0] + 6 * s2[1]) / 4, 3) && near(24 / 3, 8) && near(par(3, 6) + 4, 6), 'slide 2 by hand: V_oc = 24 V, v_1 = 6 V and i_x = 1 A shorted, I_sc = 3 A, R_Th = 8 Ω, the wrong 6 Ω');
  allOn(await tx('type-2a'), ['v1 = 18 × 6/(3 + 6) = 12 V', 'ix = 12/6 = 2 A', 'Voc = 12 + 6 × 2 = 24 V', 'Isc = (v1 + 6ix)/4 = v1/2', '(18 − v1)/3 = v1/6 + v1/2', 'v1 = 6 V', 'ix = 1 A, not 2 A', 'Isc = 3 A', 'Step 3: RTh = 24/3 = 8 Ω', 'not 3 ∥ 6 + 4 = 6 Ω', 'Thévenin: 24 V with 8 Ω. Norton: 3 A with 8 Ω'], 'slide 2');
  /* Slide 3 by hand: the lab circuit at 30 V, 0.25 ℧. */
  const o3 = lab2(30, 0.25, 0), sc3 = lab2(30, 0.25, 1 / 3), t3 = lab2(0, 0.25, 0, 1);
  ok(near(o3[0], 12) && near(o3[1], 6) && near(sc3[0], 10) && near(sc3[1], 3) && near(sc3[1] / 3, 1) && near(3 + t3[1], 6) && near(par(5, 20) + 2 + 3, 9) && near(0.25 * o3[0], 3) && near(0.25 * sc3[0], 2.5), 'slide 3 by hand: v_1 = 12, v_2 = 6 V open; 10, 3 V shorted; I_sc = 1 A; R_Th = 6 Ω by a test current; the wrong 9 Ω; dependent current 3 A and 2.5 A');
  allOn(await tx('type-2b'), ['node 2: (v1 − v2)/2 = 0.25v1', 'v2 = 0.5v1', 'node 1: (30 − v1)/5 = v1/20 + 0.25v1', 'v1 = 12 V', 'Voc = v2 = 6 V', 'node 1: (30 − v1)/5 = v1/20 + (v1 − v2)/2', 'node 2: (v1 − v2)/2 = 0.25v1 + v2/3', 'v1 = 10 V', 'v2 = 3 V', 'Isc = v2/3 = 1 A', 'Step 3: RTh = 6/1 = 6 Ω', 'not 5 ∥ 20 + 2 + 3 = 9 Ω', 'Thévenin: 6 V with 6 Ω. Norton: 1 A with 6 Ω'], 'slide 3');
  /* Slide 4 by hand: 1 V at a; KCL at node 1 with i_x = v_1/8: (1 − v_1)/2 + 3 v_1/8 = v_1/8. */
  const v14 = 0.5 / (0.5 + 1 / 8 - 3 / 8), i1 = (1 - v14) / 2, it4 = 1 / 4 + i1, pr = i1 * i1 * 2 + v14 * v14 / 8 + 1 / 4, pd = 3 * (v14 / 8) * v14;
  ok(near(v14, 2) && near(i1, -0.5) && near(it4, -0.25) && near(1 / it4, -4) && par(4, 10).toFixed(2) === '2.86' && near(pd, 1.5) && near(pr, 1.25) && near(pd - pr, -it4 * 1), 'slide 4 by hand: v_1 = 2 V, i₁ = −0.5 A, i_test = −0.25 A, R_Th = −4 Ω, the wrong 2.86 Ω, 1.5 W supplied, 1.25 W absorbed, 0.25 W delivered');
  allOn(await tx('type-3'), ['Voc = 0', 'Isc = 0', 'i3 = 1/4 = 0.25 A', 'KCL at node 1: i1 + 3ix = ix', '(1 − v1)/2 = −2v1/8', 'v1 = 2 V', 'i1 = (1 − 2)/2 = −0.5 A', 'itest = i3 + i1 = −0.25 A', 'Step 3: RTh = 1/(−0.25) = −4 Ω', 'not 4 ∥ (2 + 8) = 2.86 Ω', 'circuit delivers 1 × 0.25 = 0.25 W', '3ix delivers 0.75 A × 2 V = 1.5 W', 'resistors absorb 0.5 + 0.5 + 0.25 = 1.25 W'], 'slide 4');
  /* Slide 5 by hand: nodal at node 1 with the coil to a (open: no current; shorted: j3 Ω to ground). */
  const w = 1000, ZC = C.div(C.of(1), C.of(0, w * 250e-6)), ZL = C.of(0, w * 3e-3), Y = function (z) { return C.div(C.of(1), z); };
  const v15 = C.div(C.of(20 / 4), C.add(C.of(1 / 4), Y(ZC))), v1s5 = C.div(C.of(20 / 4), C.add(C.add(C.of(1 / 4), Y(ZC)), Y(ZL))), isc5 = C.div(v1s5, ZL);
  const zth5 = C.add(C.div(C.of(1), C.add(C.of(1 / 4), Y(ZC))), ZL), y5 = Y(zth5);
  ok(near(ZC.im, -4) && near(ZL.im, 3) && near(v15.re, 10) && near(v15.im, -10) && C.abs(v15).toFixed(2) === '14.14' && near(C.deg(v15), -45) && near(isc5.re, 2) && near(isc5.im, -6) && C.abs(isc5).toFixed(3) === '6.325' && C.deg(isc5).toFixed(2) === '-71.57'
    && near(zth5.re, 2) && near(zth5.im, 1) && C.abs(zth5).toFixed(3) === '2.236' && C.deg(zth5).toFixed(2) === '26.57' && near(C.div(v15, isc5).re, 2) && near(C.div(v15, isc5).im, 1) && near(y5.re, 0.4) && near(y5.im, -0.2)
    && near(C.abs(isc5) * C.abs(zth5), C.abs(v15)) && near(C.deg(isc5) + C.deg(zth5), C.deg(v15)) && near(zth5.im / w, 1e-3), 'slide 5 by hand: V_oc = 10 − j10 = 14.14∠−45° V, I_sc = 2 − j6 = 6.325∠−71.57° A, Z_Th = 2 + j1 = 2.236∠26.57° Ω by both ways, Y_N = 0.4 − j0.2 ℧, 1 mH');
  allOn(await tx('phasor-1'), ['ZC = 1/(jωC) = −j4 Ω', 'ZL = jωL = j3 Ω', 'Voc = 20 × (−j4)/(4 − j4)', '= 10 − j10 V', 'Voc = 14.14∠−45° V', '4 ∥ (−j4) = 2 − j2 Ω', 'Isc = (10 − j10)/(2 − j2 + j3)', '= 2 − j6 A', 'Isc = 6.325∠−71.57° A', 'ZTh = 2 − j2 + j3 = 2 + j1 Ω', '= 2.236∠26.57° Ω', 'YN = 0.4 − j0.2 ℧', '|VTh| = 6.325 × 2.236', '= 14.14 V', '∠VTh = −71.57°', '+ 26.57°', '= −45°', 'IN lags VTh', 'by 26.57°', 'vTh(t) = 14.14 cos(1000t − 45°) V', 'iN(t) = 6.325 cos(1000t − 71.57°) A', 'it lags the source by 71.57°'], 'slide 5');
  /* Node names (Doug, 26 Dec 2026): slides 2 to 6 and the lab name their nodes 1 and 2 (v_1, v_2, V_1), in the figures and the side panels; slide 1's generic μv_x, ri_x, gv_x, βi_x stay. */
  for (const id of ['type-2a', 'type-2b', 'type-3', 'phasor-1', 'phasor-2']) { const t = await tx(id); ok(!/[vV][xy]\b|node [xy]|at [xy]\b|from [xy]\b|into [xy]\b|[xy]: \(/.test(t) && /node 1/.test(t), id + ': the nodes are named 1 and 2, no v_x, v_y or V_x left'); }
  ok(await page.evaluate(function () { return [['#ls2', 4], ['#ls3', 4], ['#ls4', 2], ['#ls5', 4], ['#ls6', 4], ['#lslab', 1]].every(function (q) { const s = q[0]; const ls = Array.prototype.map.call(document.querySelectorAll(s + ' text.f-out'), function (t) { return t.textContent.trim(); }); return ls.filter(function (x) { return x === '1'; }).length === q[1] && ls.indexOf('x') < 0 && ls.indexOf('y') < 0; }); }), 'slides 2 to 6 and the lab: every stage figure labels its nodes 1 and 2, never x or y');
  /* Slide 5's phasor arrows: tips at the phasors on each plane's scale (y down is −j). */
  const arr = await page.evaluate(function () { return ['line.s-blue[marker-end]', 'line.s-cur[marker-end]'].map(function (s) { const e = document.querySelector('#ls5p ' + s); return ['x1', 'y1', 'x2', 'y2'].map(function (a) { return +e.getAttribute(a); }); }); });
  ok(Math.abs(arr[0][2] - (PLANE.v.x0 + PLANE.v.k * v15.re)) < 0.6 && Math.abs(arr[0][3] - (PLANE.v.y0 - PLANE.v.k * v15.im)) < 0.6 && Math.abs(arr[1][2] - (PLANE.i.x0 + PLANE.i.k * isc5.re)) < 0.6 && Math.abs(arr[1][3] - (PLANE.i.y0 - PLANE.i.k * isc5.im)) < 0.6
    && arr[0][0] === PLANE.v.x0 && arr[0][1] === PLANE.v.y0 && arr[1][0] === PLANE.i.x0 && arr[1][1] === PLANE.i.y0, 'slide 5: the phasor arrows end at 10 − j10 V (11 px/V) and 2 − j6 A (27 px/A) ' + JSON.stringify(arr));
  /* Slide 6 by hand: VCVS 0.5V_1 before the j4 Ω coil; shorted, KCL at node 1: (20 − V_1)/4 = V_1/Z_C + 1.5V_1/(j4). */
  const ZL6 = C.of(0, 4), voc6 = C.mul(C.of(1.5), v15), v1s6 = C.div(C.of(5), C.add(C.add(C.of(1 / 4), Y(ZC)), C.div(C.of(1.5), ZL6))), isc6 = C.div(C.mul(C.of(1.5), v1s6), ZL6), z6 = C.div(voc6, isc6);
  /* Z_Th by a test current 1 A into a with the source off: V_1 from the left part, v_a = 1.5 V_1 + j4 × 1. */
  const zt6 = C.add(C.mul(C.of(1.5), C.div(C.of(1), C.add(C.of(1 / 4), Y(ZC)))), ZL6), wrong6 = C.add(C.div(C.of(1), C.add(C.of(1 / 4), Y(ZC))), ZL6);
  ok(near(voc6.re, 15) && near(voc6.im, -15) && C.abs(voc6).toFixed(2) === '21.21' && near(v1s6.re, 16) && near(v1s6.im, 8) && near(isc6.re, 3) && near(isc6.im, -6) && C.abs(isc6).toFixed(3) === '6.708' && C.deg(isc6).toFixed(2) === '-63.43'
    && near(z6.re, 3) && near(z6.im, 1) && near(zt6.re, 3) && near(zt6.im, 1) && C.abs(z6).toFixed(3) === '3.162' && C.deg(z6).toFixed(2) === '18.43' && near(Y(z6).re, 0.3) && near(Y(z6).im, -0.1) && near(wrong6.re, 2) && near(wrong6.im, 2), 'slide 6 by hand: V_oc = 15 − j15 = 21.21∠−45° V, V_1 = 16 + j8 V shorted, I_sc = 3 − j6 = 6.708∠−63.43° A, Z_Th = 3 + j1 Ω by the ratio and by a test source, Y_N = 0.3 − j0.1 ℧, the wrong 2 + j2 Ω');
  allOn(await tx('phasor-2'), ['V1 = 10 − j10 V (slide 5)', 'Voc = 1.5V1 = 15 − j15 V', 'Voc = 21.21∠−45° V', 'Isc = 1.5V1/(j4)', '(20 − V1)/4 = V1/(−j4) + Isc', 'V1 = 16 + j8 V', 'Isc = 3 − j6 = 6.708∠−63.43° A', '= 3 + j1 Ω = 3.162∠18.43° Ω', 'not 2 + j2 Ω', '|VTh| = 6.708 × 3.162 = 21.21 V', '∠VTh = −63.43° + 18.43° = −45°', 'YN = 0.3 − j0.1 ℧', 'IN lags VTh by 18.43°'], 'slide 6');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 30, 0.25, 6);
  const L0 = await labRead(page);
  ok(L0.eq.join(' | ') === 'Type 2: independent and dependent | Voc = 6 V | Isc = 1 A | RTh = Voc/Isc = 6/1 = 6 Ω | iL = Voc/(RTh + RL) = 6/(6 + 6) = 0.5 A | PL = iL² RL = 1.5 W' && L0.o.join() === '0.5,3,1.5' && L0.e.join() === '0.5,3,1.5' && L0.ltV === '6 V' && L0.ltR === '6 Ω' && L0.warn === '', 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('Vs') === '0,60,1,30' && s('g') === '0,1,0.05,0.25' && s('RL') === '1,40,1,6'; }), 'lab sliders: V_s 0–60 V in 1 V steps, g 0–1 ℧ in 0.05 ℧ steps, R_L 1–40 Ω in 1 Ω steps');
  const e1 = await labCheck(page, 30, 0.25, 6, tag + ' experiment 1', true);
  ok(e1.o.join() === '0.5,3,1.5' && e1.e.join() === '0.5,3,1.5', 'experiment 1 in the lab: 0.5 A, 3 V and 1.5 W both ways ' + JSON.stringify([e1.o, e1.e]));
  const e2 = await labCheck(page, 0, 0.25, 6, tag + ' experiment 2', true);
  ok(e2.ltV === '0 V' && e2.ltR === '6 Ω' && e2.eq[1] === 'Voc = 0 V' && e2.eq[2] === 'Isc = 0 A' && e2.eq[3] === 'RTh = vtest/itest = 6 Ω' && e2.ltype === 'Type 3: dependent source only' && /test source/.test(e2.warn), 'experiment 2 in the lab: V_oc = I_sc = 0, R_Th = 6 Ω by a test source ' + JSON.stringify(e2.eq));
  const e3 = await labCheck(page, 30, 0, 6, tag + ' experiment 3', true);
  ok(e3.ltV === '24 V' && e3.ltR === '9 Ω' && e3.ltype === 'Type 1: independent source only', 'experiment 3 in the lab: V_oc = 24 V, R_Th = 9 Ω ' + JSON.stringify(e3.eq));
  const e4 = await labCheck(page, 60, 0.25, 4, tag + ' experiment 4', true);
  ok(e4.ltV === '12 V' && e4.ltR === '6 Ω' && e4.eq[4] === 'iL = Voc/(RTh + RL) = 12/(6 + 4) = 1.2 A' && e4.o[0] === '1.2', 'experiment 4 in the lab: V_oc = 12 V, R_Th = 6 Ω, i_L = 1.2 A ' + JSON.stringify(e4.eq));
  const half = await labCheck(page, 30, 0.5, 6, tag + ' gain 0.5 ℧', true);
  ok(half.eq[1] === 'Voc = 0 V' && half.eq[2] === 'Isc = 0 A' && /at this gain: the ratio fails/.test(half.warn) && half.ltR === '5 Ω', 'lab at g = 0.5 ℧: V_oc = I_sc = 0 with the source on, R_Th = 5 Ω by a test source ' + JSON.stringify(half));
  allOn(await tx('experiments'), ['Both give 0.5 A, 3 V and 1.5 W: 6 V over (6 + 6) Ω.', 'Voc = 0 and', 'Isc = 0, but RTh stays 6 Ω, found by a test source.', 'Voc = 24 V and', 'RTh = 9 Ω = 5 ∥ 20 + 2 + 3.', 'Voc = 12 V (twice 6 V, by linearity);', 'RTh = 6 Ω, unchanged;', 'iL = 12/(6 + 4) = 1.2 A.'], 'experiments\' answers');
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = Math.floor(rnd() * 61), g = Math.floor(rnd() * 21) / 20, RL = 1 + Math.floor(rnd() * 40);
    await labSweep(page, V, g, RL, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, 30, 0.25, 6);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['−5', '9', '2', '−53.13']), set(['-5.05', '9.5', '2.03', '53.13']), set(['abc', '', 'x', '1e']), set(['5', '6', '4', '53'])];
  });
  const q3 = C.div(C.of(10), C.of(3, 4));
  ok(near(2 / -0.4, -5) && near(par(5, 20) + 2 + 3, 9) && near(C.abs(q3), 2) && C.deg(q3).toFixed(2) === '-53.13', 'exit answers by hand: −5 Ω, 9 Ω, 2 A, −53.13°');
  ok(ex[0][2].join(',') === '-5,9,2,-53.13' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers −5, 9, 2, −53.13 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✗ try again (slide 3)' && ex[1][1][2] === ' ✓' && ex[1][1][3] === ' ✗ try again (slide 5)', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 4)| ✗ try again (slide 3)| ✗ try again (slide 5)| ✗ try again (slide 5)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"voc": 12, "isc": 3, "rth": 4}, wrongs: [["voc", 8], ["voc", 4], ["isc", 12], ["rth", 3]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["voltage at node 1", "subtracts the dependent", "open-circuit i", "stays on"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"voc": 12, "isc": 3, "rth": 4}).every(function (k) { return !new RegExp('= ' + {"voc": 12, "isc": 3, "rth": 4}[k] + ' ').test(ytr.hintText); }), 'Your turn: no hint gives an answer');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-23');
  await page.fill('[data-k="e1"]', 'i = 0.5 A both ways');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C16-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i = 0.5 A both ways"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C16-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C16_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Thévenin and Norton: Harder Cases v1\.1\.0 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Both ways\ni = 0\.5 A both ways/.test(txt) && /Experiment 4: Predict, then check\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C16_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C16-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i = 0.5 A both ways|2026-12-23|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C16-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, repaired shell): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays; slide 5's chip 6 prints V_Th = I_N Z_Th with subscripts. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const c6 = await page.evaluate(function () { const b = document.querySelectorAll('#s5-chips button')[5]; return [b.textContent, Array.prototype.map.call(b.querySelectorAll('sub'), function (s) { return s.textContent; }).join(','), b.getAttribute('aria-label')]; });
  ok(c6.join('|') === '6 VTh = IN ZTh|Th,N,Th|Play stage 6: V Th = I N Z Th', 'slide 5 chip 6: V_Th = I_N Z_Th with subscripts ' + JSON.stringify(c6));
}

/** Set the lab by its sliders. */
async function labSet(page, V, g, RL) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['g', o[1]], ['RL', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, g, RL]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    return { eq: Array.prototype.map.call(g('liveeq').children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(g('liveeq').children, function (e) { return getComputedStyle(e).display; }),
      o: ['o1', 'o2', 'o3'].map(t), e: ['e1', 'e2', 'e3'].map(t), ltype: t('ltype'), warn: t('lwarn'),
      loV: t('loV'), loGn: t('loGn'), ltV: t('ltV'), ltR: t('ltR'),
      out: ['vVs', 'vg', 'vRL'].map(t), vt: ['Vs', 'g', 'RL'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Vs', 'g', 'RL'].map(function (id) { return +g(id).value; }),
      label: g('lslab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
/** The printed number of a readout ("1.23", "−0.5"). */
function pv(s) { return +String(s).replace(/^.*= /, '').replace(/ [VAWΩ]$/, '').replace('−', '-'); }
/** Half a unit in the last printed place of x (the lab's f3). */
function hp(x) { const a = Math.abs(x); return a >= 100 ? 0.05 : a >= 10 ? 0.005 : 0.0005; }
/** Whether readout s is x printed by f3, allowing either rounding at an exact half. */
function shows(s, x) { return s === f3(x) || s === f3(x * (1 + 1e-9)) || s === f3(x * (1 - 1e-9)); }
/** Check one lab setting against the hand solution: readouts, live line, both circuits' values, slider readouts. */
async function labCheck(page, V, g, RL, tag, audits) {
  await labSet(page, V, g, RL);
  const L = await labRead(page), h = labHand(V, g, RL), where = tag + ' lab ' + V + ' V ' + g + ' ℧ ' + RL + ' Ω';
  ok(L.eq.length === 6 && L.blocks.every(function (d) { return d === 'block'; }), where + ': live line, six lines, one equation each ' + JSON.stringify(L.blocks));
  ok(L.eq.join('|') === h.eq.join('|'), where + ': live line ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
  ok(L.subs === (h.ratio ? 'oc|sc|Th|oc|sc|L|oc|Th|L|L|L|L' : 'oc|sc|Th|test|test|L|oc|Th|L|L|L|L'), where + ': live line subscripts ' + L.subs);
  ok(L.ltype === h.type && L.warn === h.warn, where + ': type and warning ' + [L.ltype, L.warn]);
  ok(shows(L.o[0], h.o.i) && shows(L.o[1], h.o.v) && shows(L.o[2], h.o.P) && shows(L.e[0], h.e.i) && shows(L.e[1], h.e.v) && shows(L.e[2], h.e.P), where + ': the load, both ways ' + JSON.stringify([L.o, L.e]) + ' vs ' + JSON.stringify([h.o, h.e]));
  ok(L.o.join() === L.e.join(), where + ': the original circuit and its equivalent print the same load values ' + JSON.stringify([L.o, L.e]));
  ok(L.loV === V + ' V' && L.loGn === g.toFixed(2) && shows(L.ltV.replace(' V', ''), h.Voc) && shows(L.ltR.replace(' Ω', ''), h.RTh), where + ': the circuits\' values ' + [L.loV, L.loGn, L.ltV, L.ltR]);
  ok(L.out.join('|') === [V + ' V', g.toFixed(2) + ' ℧', RL + ' Ω'].join('|') && L.vt.join('|') === [V + ' volts', g.toFixed(2) + ' mhos', RL + ' ohms'].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [V, g, RL].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Dependent-source lab: the slide 3 circuit with a load, and its Thévenin equivalent with the same load. ' + L.eq.join('; ') + '.', where + ': figure label ' + L.label);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** One random lab setting checked against the hand solution and the theorem's identities (by hand and on the printed
    numbers within their rounding). */
async function labSweep(page, V, g, RL, tag, audits) {
  const where = tag + ' ' + V + ' V ' + g + ' ℧ ' + RL + ' Ω';
  const L = await labCheck(page, V, g, RL, tag, audits), h = labHand(V, g, RL), x = h.x, s = Math.max(1, V);
  /* by hand */
  ok(Math.abs(h.o.i - h.e.i) <= 1e-9 * s && Math.abs(h.o.v - h.e.v) <= 1e-9 * s, where + ': the original circuit and its equivalent give the same load current and voltage');
  ok(Math.abs((x[0] - V) / 5 + x[0] / 20 + (x[0] - x[1]) / 2) <= 1e-9 * s && Math.abs((x[1] - x[0]) / 2 + g * x[0] + x[1] / (3 + RL)) <= 1e-9 * s, where + ': KCL at nodes 1 and 2 hold in the original circuit');
  ok(Math.abs(h.Voc - h.RTh * h.e.i - h.e.v) <= 1e-9 * s, where + ': the load point lies on the terminal line v = V_oc − R_Th i');
  ok(near(h.e.P, h.e.i * h.e.i * RL) && h.e.P <= h.Voc * h.Voc / (4 * h.RTh) + 1e-9 && h.RTh > 0, where + ': P = i²R_L, never above V_oc²/(4R_Th); R_Th > 0');
  if (h.ratio) ok(Math.abs(h.Voc / h.Isc - h.RTh) <= 1e-9 * h.RTh, where + ': V_oc/I_sc equals the test-source R_Th');
  /* on the page's printed numbers */
  const v = pv(L.e[1]), i = pv(L.e[0]), P = pv(L.e[2]), Vo = pv(L.ltV), R = pv(L.ltR);
  ok(Math.abs(i * RL - v) <= hp(i) * RL + hp(v) + 1e-9, where + ': printed v = printed i × R_L within rounding ' + [v, i, RL]);
  ok(Math.abs(i * v - P) <= hp(i) * (Math.abs(v) + hp(v)) + hp(v) * (Math.abs(i) + hp(i)) + hp(P) + 1e-9, where + ': printed P = printed i × printed v within rounding ' + [P, i, v]);
  ok(Math.abs(Vo - R * i - v) <= hp(R) * Math.abs(i) + R * hp(i) + hp(v) + hp(Vo) + 1e-9, where + ': printed load point on the terminal line v = V_oc − R_Th i ' + [Vo, R, i, v]);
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
  ok(/\n {2}Version: v1\.1\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C16 · Thévenin and Norton: Harder Cases/.test(html) && /v1\.1\.0 — /.test(html), 'header comment version, owner line and the v1.1.0 changelog line');
  ok(/C16_Thevenin_and_Norton_Harder_Cases_v1\.1\.0\.html$/.test(FILE) && /\/Week_05\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-five embedded clips');
  ok(/en-GB-RyanNeural/.test(html), 'header names the voice en-GB-RyanNeural');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  /* The spoken text of every clip (render_clips.py's rules): no subscripted symbol voiced; quantities said in words. */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C16_TheveninNortonHarder")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/\b[VIRZY] ?(oc|sc|Th|th)\b|\b[VIRZY] (N|L|C)\b|\b[vi] ?(ab|test)\b|\b[vi] (x|y|L)\b|\bsub\b|[ₓₐ]/.test(sv) && /the open-circuit voltidge/.test(sv) && /the short-circuit current/.test(sv) && /the voltidge at node 1/.test(sv) && /the controlling current/.test(sv) && /the Thévenin impedance/.test(sv), 'narration says the quantities in words, never a subscripted symbol');
  ok(/\btimes\b/.test(sv) && !/×|∠|℧|[−]/.test(sv), 'narration says "times" and the units in words (no ×, ∠, ℧ or minus sign spoken as a symbol)');
  ok(/terminal ay\b/.test(said.s3_1) && /terminal ay\b/.test(said.s4_1) && /mohs/.test(said.s2_4) && /mohs/.test(said.s4_1) && /mohs/.test(said.s6_5) && !/\bmhos\b|siemens/i.test(sv) && /fayzer/.test(said.s1_1) && /cosign 1000 t/.test(said.s6_1) && /\bvoltidge\b/.test(sv) && !/\bvoltage\b/i.test(sv), 'spoken respellings: "terminal ay", "mohs", "fayzer", "cosign", "voltidge"; never siemens ' + [said.s3_1.slice(-80), said.s2_4.slice(0, 40)]);
  ok(/minus 71\.57 degrees: it lags the source/.test(said.s6_3) && /lags the Thévenin voltidge by 26\.57 degrees/.test(said.s6_6) && /lags the Thévenin voltidge by 18\.43 degrees/.test(said.s7_5), 'narration states the phase of the currents (lags)');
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
      const ends = [[0, 0, 1], [60, 1, 40], [60, 0, 1], [0, 1, 1], [60, 1, 1], [0, 0, 40], [1, 0.5, 39], [59, 0.95, 2], [30, 0.25, 6], [30, 0.5, 6], [0, 0.05, 20]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      const RANGES = [[0, 60, 1, 6], [0, 20, 1, 1], [1, 40, 1, 3]];
      for (let k = 0; k < 3; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2] * RANGES[k][3]) { const S = [30, 0.25, 6]; S[k] = k === 1 ? r / 20 : r; await labCheck(page, S[0], S[1], S[2], tag + ' slider ' + k + ' sweep', vw.w === 1366); }
      await labSet(page, 30, 0.25, 6);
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
