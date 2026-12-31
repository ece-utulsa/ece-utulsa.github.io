/* Developer test of C7 Resistors, Capacitors and Inductors v2.2.0 (C7 until the D2 renumber of 29 Dec 2026, C6 from then until the Week 2 order
   of 31 Dec 2026) (shell 0.5.0, circuit core 0.2.0). Not acceptance. Was tests/c6e_page_test.js.
   Usage: node tests/c7e_page_test.js <absolute path to the built C7 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed) with no clipped box, no overlapping SVG labels (the charge
   marks of slide 2 are glyphs, not labels, and are left out of that test), text contrast ≥ 4.5:1 (SVG text measured
   against the shape under it or the page), no label on an arrow (shaft or head), a curve, a field line or a dashed
   line, every turning arrow's tip inside its ring, and every figure line in the colour and width it should have
   (getComputedStyle: bright primaries or the ink, never a pale grey or light blue). Slides 2 and 3 frozen at each stage
   against a hand solution of the ramp. Then: the version in four places, the model text and button, the predict button,
   the summary (visible list, the Previous link to C6 Impedance and Admittance, the Next link to C8 Circuit Elements in Series, Week 3 named as next on slide 4), slide 1's and
   slide 4's phasors and waves sampled while they turn (angles, lead and lag read from the waves, the power wave's mean
   and sign), slide 2's and slide 3's ramps sampled while they run (i = C dv/dt, v = L di/dt, q = Cv, ψ = Li, w = ½Cv²,
   w = ½Li² against the cursor's time), Freeze and resume, the lab (defaults; every element at the slider ends and a
   random sweep of 150 settings against a hand solution: the live line, |Z||I| = 10 V, the current arrow's length,
   angle, head and note, the waves' lead or lag and the power wave's mean), the exit ticket, the worksheet (stored,
   restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, chips. Narration: every
   player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more with the real clips in real
   time: each stage changes only after its own clip's ended event and its 7.5 s stage time. With a screenshot folder,
   saves the header and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line per
   failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through (about 9 minutes) is left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v2.2.0';
const PREV_HREF = 'C6_Impedance_and_Admittance_v2.2.0.html';
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 150;
const CURSOR_MS = 0.0011;                    /* ms: how well the cursor's printed x (0.1 px at 95 px per ms) gives its time */
const ANGLE_MIN_PX = 10;                     /* px: an arrow shorter than this has too few printed digits to test its angle */                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]];
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** The page's two-decimal number: true minus, a size below 0.005 is 0.00. */
function f2(x) { return (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−'); }
/** x to d decimals with a true minus (no "−0"). */
function nd(x, d) { let s = x.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** The ramp: height (0–1) and slope (per ms) at u ms (up 0–1 ms, hold 1–2 ms, down 2–3 ms; corners take the hold). */
function rampY(u) { return u < 1 ? u : u < 2 ? 1 : Math.max(0, 3 - u); }
function rampD(u) { return u < 1 ? 1 : u <= 2 ? 0 : u < 3 ? -1 : 0; }
/** Slide 2 readouts at stage s and ramp time u (ms): 1 µF, 10 V in 1 ms. */
function s2Hand(s, u) {
  const v = s === 1 ? 0 : s === 2 ? 10 : 10 * rampY(u), i = s >= 3 ? 1e-6 * 10 / 1e-3 * rampD(u) * 1e3 : 0;
  const vr = Math.round(v * 10) / 10;   /* v as shown (0.1 V); q and w follow the shown v */
  return { it: Math.abs(i) > 0.01 ? 'i = ' + nd(i, 0) + ' mA' : '', Q: s >= 2 ? 'q = Cv = ' + nd(vr, 1) + ' µC   (v = ' + nd(vr, 1) + ' V)' : 'C = 1 µF, uncharged',
    W: s >= 5 ? 'w = ½Cv² = ' + nd(0.5 * vr * vr, 1) + ' µJ' : '',
    s: s === 4 && u >= 1 ? 'v steady: i = 0, an open circuit at DC' : s === 6 ? 'v cannot jump' : s === 5 && u > 2 ? 'discharging: the energy comes back' : '',
    v: v, i: i, nq: Math.round(v), nfl: [0, 1, 2, 3, 4].filter(function (k) { return v > 2 * k + 0.01; }).length };
}
/** Slide 3 readouts at stage s and ramp time u (ms): 10 mH, 2 A in 1 ms. */
function s3Hand(s, u) {
  const i = s === 1 ? 0 : s === 2 ? 2 : 2 * rampY(u), v = s >= 3 ? 10e-3 * 2 / 1e-3 * rampD(u) : 0;
  const ir = Math.round(i * 100) / 100;   /* i as shown (0.01 A); ψ and w follow the shown i */
  return { it: i > 0.01 ? 'i = ' + nd(ir, 2) + ' A' : '', P: s >= 2 ? 'ψ = Li = ' + nd(10 * ir, 1) + ' mWb-turns   (i = ' + nd(ir, 2) + ' A)' : 'L = 10 mH, no current',
    W: s >= 5 ? 'w = ½Li² = ' + nd(5 * ir * ir, 1) + ' mJ' : '',
    /* w lands exactly on a half (e.g. ½·10 mH·(0.90 A)² = 4.05 mJ) at some shown currents: floating point may round it either way */
    W2: s >= 5 ? 'w = ½Li² = ' + nd(5 * ir * ir + 1e-6, 1) + ' mJ' : '', W3: s >= 5 ? 'w = ½Li² = ' + nd(5 * ir * ir - 1e-6, 1) + ' mJ' : '',
    s: s >= 3 && s !== 6 ? 'v = L di/dt = ' + nd(v, 0) + ' V' + (s === 4 && u >= 1 && u <= 2 ? ': a short circuit at DC' : '') : s === 6 ? 'i cannot jump' : '',
    i: i, v: v, nfl: [0, 1, 2].filter(function (k) { return i > 0.67 * k + 0.01; }).length };
}
/** The lab for element el, slider value val, ω (rad/s): |Z| (Ω), the current's angle against V (°), |I|, P, readouts. */
function labHand(el, val, w) {
  const x = el === 'R' ? val : el === 'L' ? val * 1e-3 : val * 50e-6;
  const Z = el === 'R' ? x : el === 'L' ? w * x : 1 / (w * x), phi = el === 'R' ? 0 : el === 'L' ? 90 : -90, I = 10 / Z, P = el === 'R' ? 100 / (2 * Z) : 0;
  const line = 'Z = ' + (el === 'R' ? f2(Z) + ' Ω' : (el === 'L' ? 'j' : '−j') + f2(Z) + ' Ω') + ',  I = 10∠0° ÷ Z = ' + f2(I) + ' ∠ ' + (phi > 0 ? '−90' : phi < 0 ? '+90' : '0') + '° A,  average p = ' + f2(P) + ' W';
  const shown = el === 'C' ? val * 50 : val, unit = { R: [' Ω', ' ohms'], L: [' mH', ' millihenries'], C: [' µF', ' microfarads'] }[el];
  return { Z: Z, phiI: -phi, I: I, P: P, line: line, vval: shown + unit[0], vt: shown + unit[1] };
}
/** Points [x, y] of an SVG path's data (M/L only). */
function pts(d) { return (d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g) || []).map(function (s) { return s.split(',').map(Number); }); }
/** Normalised wave values (y0 − y)/amp of path data d. */
function vals(d, y0, amp) { return pts(d).map(function (p) { return (y0 - p[1]) / amp; }); }
/** Largest error between wave a and wave b shifted by k points (b[j] against a[j − k]); k > 0: b is a delayed copy of a. */
function shiftErr(a, b, k) { let e = 0; for (let j = Math.max(0, k); j < b.length && j - k < a.length; j++) e = Math.max(e, Math.abs(b[j] - a[j - k])); return e; }
const QUARTER = 15;                          /* points of a wave per quarter period (120 points over two periods) */
/** Angle (°) of a line from its start to its end, with y up. */
function lineDeg(e) { return Math.atan2(-(e[3] - e[1]), e[2] - e[0]) * 180 / Math.PI; }
/** Angle difference a − b folded into (−180, 180]. */
function dAng(a, b) { let d = (a - b) % 360; if (d > 180) d -= 360; if (d <= -180) d += 360; return d; }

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
      out.lines.push([sec, kind, (el.id || cls), s.stroke, sw, Number(s.opacity)]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, u = sw / 2;            /* marker: 10 units, tip at 10, refX 8, width 5·sw */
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

/** Judge the figure lines of one audit: every arrow, curve, cursor, dashed and plain figure line in a bright primary (or
    the ink), at its width; axes in the ink at 3 px; grid lines in the secondary ink at 1.2 px, opacity .55. */

/** Judge the figure lines of one audit: every arrow, curve, cursor, dashed and plain figure line in a bright primary (or
    the ink), at its width; axes in the ink at 3 px; wires in the wire ink at 2.4 px; the coil's field lines and slide 2's
    field arrows at the page's widths (2 px dashed; 2.6 px). */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && /\bfl\b/.test(name)) ok(col === INK[theme] && w === 2.6 && op === 1, where + ': ' + col + ' ' + w);   /* v2.1.1 PPR-C7-001: field arrows in the ink, not current red */
    else if (kind === 'arrow' && /^(r1|p[0-2])[VI]$/.test(name)) ok(bright.indexOf(col) >= 0 && w === 3 && op === 1, where + ': ' + col + ' ' + w);   /* v2.1.1 VIS-C6-R2-002: phasor-circle arrows 3 px, heads 15 px */
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w === 6 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'curve') ok(bright.indexOf(col) >= 0 && w === 4.2, where + ': ' + col + ' ' + w);
    else if (kind === 'cursor') ok(col === INK[theme] && w === 2.2, where + ': ' + col + ' ' + w);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (/\bfline\b/.test(name)) ok(col === INK[theme] && w === 2, where + ': ' + col + ' ' + w);   /* v2.1.1 PPR-C7-005: field lines in the ink */
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}

/** Read slide 2 and 3: texts, counts of shown charge marks and field lines/arrows, the cursor's time (ms) and trace ends. */
function rampRead() {
  const g = function (id) { return document.getElementById(id); }, shown = function (e) { return getComputedStyle(e).display !== 'none'; };
  const cur = function (id) { const m = (g(id).getAttribute('d') || '').match(/^M(-?[\d.]+),/); return m ? (+m[1] - 350) / 95 : null; };
  const end = function (id) { const p = (g(id).getAttribute('d') || '').match(/-?[\d.]+,-?[\d.]+/g); return p ? p[p.length - 1].split(',').map(Number) : null; };
  return { s2: { it: g('c2it').textContent, Q: g('c2Q').textContent, W: g('c2W').textContent, s: g('c2s').textContent, u: cur('c2cur'),
    nq: Array.prototype.filter.call(document.querySelectorAll('#c2svg .cq[data-k]'), shown).length / 2, nfl: Array.prototype.filter.call(document.querySelectorAll('#c2svg .fl'), shown).length,
    ia: shown(g('c2ia')) ? +g('c2ia').getAttribute('x2') - +g('c2ia').getAttribute('x1') : 0, pv: end('c2pv'), pi: end('c2pi'), stepD: g('c2pi').getAttribute('d') },
  s3: { it: g('l3it').textContent, P: g('l3P').textContent, W: g('l3W').textContent, s: g('l3s').textContent, u: cur('l3cur'),
    nfl: Array.prototype.filter.call(document.querySelectorAll('#l3svg .fline'), shown).length, ia: shown(g('l3ia')), pi: end('l3pi'), pv: end('l3pv'), stepD: g('l3pv').getAttribute('d') } };
}
/** Check slide 2 (k = 's2') or 3 (k = 's3') at stage s against the hand solution at the cursor's time (or u when given). */
function rampCheck(r, k, s, where, uGiven) {
  const R = r[k];
  let u = uGiven !== undefined ? uGiven : (s >= 3 ? R.u : 0);
  if (uGiven === undefined && s >= 3) {
    /* the cursor's x is printed to 0.1 px, so its time is known to ±CURSOR_MS: take the time in that range that the readouts fit */
    const fits = function (uu) { const h = (k === 's2' ? s2Hand : s3Hand)(s, uu); return R.it === h.it && (k === 's2' ? R.Q === h.Q : R.P === h.P) && R.W === h.W && R.s === h.s; };
    let c;
    for (let j = 0; j <= 22 && c === undefined; j++) { const uu = u + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * CURSOR_MS / 11; if (fits(uu)) c = uu; }
    if (c !== undefined) u = c;
  }
  if (k === 's2') {
    const h = s2Hand(s, u);
    ok(R.it === h.it && R.Q === h.Q && R.W === h.W && R.s === h.s, where + ' slide 2 readouts ' + JSON.stringify([R.it, R.Q, R.W, R.s]) + ' vs ' + JSON.stringify([h.it, h.Q, h.W, h.s]) + ' at u ' + u);
    const near = uGiven !== undefined ? [h] : [h, s2Hand(s, u - CURSOR_MS), s2Hand(s, u + CURSOR_MS)];   /* the cursor's time is known to ±CURSOR_MS */
    ok(near.some(function (x) { return R.nq === x.nq && R.nfl === x.nfl; }), where + ' slide 2: ' + R.nq + ' charge pairs, ' + R.nfl + ' field arrows; want ' + h.nq + ', ' + h.nfl);
    ok(Math.sign(R.ia) === Math.sign(Math.abs(h.i) > 0.01 ? h.i : 0), where + ' slide 2 current arrow direction ' + R.ia + ' for i ' + h.i);
    if (s >= 3) {
      ok(Math.abs(R.pv[0] - (350 + 95 * u)) < 0.2 && Math.abs((140 - R.pv[1]) / 9 - h.v) < 0.02, where + ' slide 2 v trace end ' + R.pv + ' (v ' + h.v + ')');
      ok(Math.abs((250 - R.pi[1]) / 4 - h.i) < 0.03 || Math.abs(u - Math.round(u)) < 0.03, where + ' slide 2 i trace end ' + R.pi + ' (i ' + h.i + ')');
      /* the identities: q = Cv, i = C dv/dt, w = ½Cv² (from the readout numbers, C = 1 µF) */
      const v = +R.Q.match(/v = (−?[\d.]+) V/)[1].replace('−', '-'), q = +R.Q.match(/= (−?[\d.]+) µC/)[1].replace('−', '-');
      ok(Math.abs(q - 1 * v) < 0.051, where + ' q = Cv: ' + q + ' µC at ' + v + ' V');
      if (R.W) ok(Math.abs(+R.W.match(/([\d.]+) µJ/)[1] - 0.5 * v * v) < 0.06 + v * 0.06, where + ' w = ½Cv²: ' + R.W + ' at ' + v + ' V');
    }
  } else {
    const h = s3Hand(s, u);
    ok(R.it === h.it && R.P === h.P && (R.W === h.W || R.W === h.W2 || R.W === h.W3) && R.s === h.s, where + ' slide 3 readouts ' + JSON.stringify([R.it, R.P, R.W, R.s]) + ' vs ' + JSON.stringify([h.it, h.P, h.W, h.s]) + ' at u ' + u);
    const near = uGiven !== undefined ? [h] : [h, s3Hand(s, u - CURSOR_MS), s3Hand(s, u + CURSOR_MS)];
    ok(near.some(function (x) { return R.nfl === x.nfl && R.ia === (x.i > 0.01); }), where + ' slide 3: ' + R.nfl + ' field lines, arrow ' + R.ia + '; want ' + h.nfl);
    if (s >= 3) {
      ok(Math.abs(R.pi[0] - (350 + 95 * u)) < 0.2 && Math.abs((140 - R.pi[1]) / 45 - h.i) < 0.005, where + ' slide 3 i trace end ' + R.pi + ' (i ' + h.i + ')');
      ok(Math.abs((250 - R.pv[1]) / 2 - h.v) < 0.06 || Math.abs(u - Math.round(u)) < 0.03, where + ' slide 3 v trace end ' + R.pv + ' (v ' + h.v + ')');
      const i = +R.P.match(/i = (−?[\d.]+) A/)[1].replace('−', '-'), psi = +R.P.match(/= (−?[\d.]+) mWb/)[1].replace('−', '-');
      ok(Math.abs(psi - 10 * i) < 0.051, where + ' ψ = Li: ' + psi + ' mWb-turns at ' + i + ' A');
      if (R.W) ok(Math.abs(+R.W.match(/([\d.]+) mJ/)[1] - 5 * i * i) < 0.06 + i * 0.05, where + ' w = ½Li²: ' + R.W + ' at ' + i + ' A');
    }
  }
}
/** Read a set of turning arrows (ids) and waves: {ids: [x1, y1, x2, y2]}, {waves: d}. */
function phRead(a) {
  const o = { L: {}, W: {}, head: {} };
  a[0].forEach(function (id) { const e = document.getElementById(id); o.L[id] = ['x1', 'y1', 'x2', 'y2'].map(function (k) { return +e.getAttribute(k); }); o.head[id] = e.hasAttribute('marker-end'); });
  a[1].forEach(function (id) { o.W[id] = document.getElementById(id).getAttribute('d'); });
  o.dots = (a[2] || []).map(function (id) { return +document.getElementById(id).getAttribute('cy'); });
  return o;
}
/** Check one phasor panel: V arrow, I arrow at phase ph (°) against V, their lengths (tip, px), and the waves: v starts at
    the V arrow's real part, i is v shifted by ph (lag = right), p = v·i in the mean. */
function phCheck(o, ids, ph, lens, amps, y0, where) {
  const V = o.L[ids[0]], I = o.L[ids[1]], aV = lineDeg(V), aI = lineDeg(I);
  if (lens[1] >= ANGLE_MIN_PX) ok(Math.abs(dAng(aI, aV) - ph) < 0.6, where + ': I at ' + dAng(aI, aV).toFixed(2) + '° from V, want ' + ph);
  [[V, lens[0], ids[0]], [I, lens[1], ids[1]]].forEach(function (q) {
    const L = Math.hypot(q[0][2] - q[0][0], q[0][3] - q[0][1]) + (o.head[q[2]] ? 6 : 0);
    ok(Math.abs(L - q[1]) < 0.25, where + ': ' + q[2] + ' tip at ' + L.toFixed(2) + ' px, want ' + q[1]);
  });
  const v = vals(o.W[ids[2]], y0, amps[0]), i = vals(o.W[ids[3]], y0, amps[1]), p = vals(o.W[ids[4]], y0, amps[2]);
  ok(v.length === 121 && Math.abs(v[0] - Math.cos(aV * Math.PI / 180)) < 0.03, where + ': v wave starts at the V arrow\'s real part ' + v[0] + ' vs ' + Math.cos(aV * Math.PI / 180));
  const k = Math.round(-ph / 90 * QUARTER);
  ok(shiftErr(v, i, k) < 0.03, where + ': i wave is v shifted ' + k + ' points (' + (k > 0 ? 'lags' : k < 0 ? 'leads' : 'in phase') + '), error ' + shiftErr(v, i, k).toFixed(3));
  const mean = p.slice(0, 120).reduce(function (s, x) { return s + x; }, 0) / 120, want = Math.cos(ph * Math.PI / 180) / 2;
  ok(Math.abs(mean - want) < 0.02 && p.every(function (x, j) { return Math.abs(x - v[j] * i[j]) < 0.03; }), where + ': p = v·i, mean ' + mean.toFixed(3) + ' (want ' + want + ')');
}

/** Step one player through its stages and check each stage's view; audit at each stage. */
async function stepPlayer(page, p, sec, n, tag, theme) {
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
      const rowsOn = Array.prototype.filter.call(sec.querySelectorAll('.row.st'), function (e) { return getComputedStyle(e).display !== 'none'; }).length;
      const chips = Array.prototype.map.call(box.querySelectorAll('.chips button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      return { bad: bad, now: now, rowsOn: rowsOn, rowsTot: sec.querySelectorAll('.row.st').length, rowAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length,
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
    const f = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line: ' + c); });
    f.outside.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' arrow outside its ring: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
    if (p === 's2' || p === 's3') {
      /* frozen, a ramp stage shows its whole run: the readouts at the end of the stage's ramp */
      await page.evaluate(function () { document.getElementById('motion').click(); });
      const r = await page.evaluate(rampRead);
      rampCheck(r, p, k + 1, tag + ' frozen stage ' + (k + 1), [0, 0, 1, 2, 3, 3][k]);
      const f2a = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
      f2a.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' frozen stage ' + (k + 1) + ' label on a line: ' + c); });
      const a2 = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a2.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' frozen stage ' + (k + 1) + ' overlap: ' + c); });
      await page.evaluate(function () { document.getElementById('motion').click(); });
    }
  }
  return Object.keys(kinds);
}

/** Set the lab by its buttons and sliders. */
async function labSet(page, el, val, w) {
  await page.evaluate(function (o) {
    document.querySelector('.tog button[data-el="' + o[0] + '"]').click();
    [['xval', o[1]], ['xw', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [el, val, w]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    const o = { eq: g('liveeq').textContent, note: g('labnote').textContent, vlab: g('vlab').textContent, vval: g('vval').textContent, vw: g('vw').textContent,
      vt: [g('xval').getAttribute('aria-valuetext'), g('xw').getAttribute('aria-valuetext')],
      pressed: Array.prototype.map.call(document.querySelectorAll('.tog button'), function (b) { return b.dataset.el + (b.getAttribute('aria-pressed') === 'true' && b.classList.contains('on') ? '+' : '-'); }).join(','),
      L: {}, head: {}, W: {} };
    ['xV', 'xI'].forEach(function (id) { const e = g(id); o.L[id] = ['x1', 'y1', 'x2', 'y2'].map(function (k) { return +e.getAttribute(k); }); o.head[id] = e.hasAttribute('marker-end'); });
    ['xwv', 'xwi', 'xwp'].forEach(function (id) { o.W[id] = g(id).getAttribute('d'); });
    return o;
  });
}
/** Check one lab setting against the hand solution (motion frozen, so the arrows and waves hold still). */
async function labCheck(page, el, val, w, tag) {
  await labSet(page, el, val, w);
  const L = await labRead(page), h = labHand(el, val, w), where = tag + ' lab ' + el + ' ' + val + ' at ' + w;
  ok(L.eq === h.line, where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.vlab === el && L.vval === h.vval && L.vw === w + ' rad/s' && L.vt[0] === h.vt && L.vt[1] === w + ' radians per second', where + ': readouts ' + [L.vlab, L.vval, L.vw] + ' ' + L.vt);
  ok(L.pressed === ['R', 'L', 'C'].map(function (e) { return e + (e === el ? '+' : '-'); }).join(','), where + ': toggle ' + L.pressed);
  /* identities from the line: |Z| |I| = 10 V; average p = |I|²R/2 for R, 0 for L and C */
  const m = L.eq.match(/^Z = −?j?([\d.]+) Ω,  I = 10∠0° ÷ Z = ([\d.]+) ∠ ([−+]?\d+)° A,  average p = ([\d.]+) W$/);
  ok(!!m && Math.abs(+m[1] * +m[2] - 10) <= 0.005 * (+m[1] + +m[2]) + 1e-9 && (el === 'R' ? Math.abs(+m[4] - +m[2] * +m[2] * +m[1] / 2) < 0.01 * +m[4] + 0.02 : +m[4] === 0), where + ': |Z||I| = 10 V and the power ' + L.eq);
  const want = Math.min(112, h.I * 22), head = want >= 30;
  ok(L.head.xI === head, where + ': current arrow head ' + L.head.xI + ' at ' + want.toFixed(1) + ' px');
  ok(L.note === (h.I * 22 > 112 ? 'The current arrow stops at the circle: |I| = ' + f2(h.I) + ' A would be ' + nd(h.I * 22, 0) + ' px long at 22 px per A.'
    : !head ? 'The current arrow is shorter than its arrowhead (|I| = ' + f2(h.I) + ' A, ' + nd(h.I * 22, 0) + ' px at 22 px per A): drawn as a plain line.' : ''), where + ': note "' + L.note + '"');
  phCheck({ L: L.L, head: L.head, W: L.W }, ['xV', 'xI', 'xwv', 'xwi', 'xwp'], h.phiI, [110, want], [100, 80, 60], 170, where);
  const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
  f.onLine.concat(f.outside).forEach(function (c) { ok(false, where + ': ' + c); });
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
  ok(/<title>Resistors, Capacitors and Inductors v2\.1\.10<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.1\.10\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/C7_Resistors_Capacitors_and_Inductors_v2\.2\.0\.html$/.test(FILE), 'file name version');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 34, 'thirty-four embedded clips');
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
      for (const pl of PLAYERS) {
        (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.concat(f.outside).forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends for each element, in every view (clamp note, plain line, labels). */
      await page.evaluate(function () { document.getElementById('motion').click(); });
      for (const el of ['R', 'L', 'C']) for (const val of [1, 20]) for (const w of [100, 5000]) await labCheck(page, el, val, w, tag);
      await page.evaluate(function () { document.getElementById('motion').click(); });
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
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
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();

/** Go to stage k (from 0) of player p without playing it. */
async function goStage(page, p, k) {
  await page.evaluate(function (a) { const b = document.querySelector('[data-p="' + a[0] + '"]'); b.scrollIntoView(); for (let j = 0; j < 6; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < a[1]; j++) b.querySelector('.ctl .n').click(); }, [p, k]);
  await page.waitForTimeout(STAGE_WAIT);
}
/** The step graph (slide 2's i, slide 3's v; baseline 250, sc px per unit, jumps of size jump units): at every whole ms
    the trace has passed, a vertical edge at exactly that ms from the value before to the value after; the part of the
    path up to the last whole ms passed is returned, to compare between frames. */
function stepCheck(d, u, sc, where) {
  const P = pts(d), want = { 1: [1, 0], 2: [0, -1], 3: [-1, 0] };
  let prefix = '';
  for (let m = 1; m <= 3 && m < u - 1e-6; m++) {
    const x = 350 + 95 * m, at = P.map(function (p, j) { return [p, j]; }).filter(function (q) { return Math.abs(q[0][0] - x) < 0.06; });
    ok(at.length === 2 && at[1][1] === at[0][1] + 1 && Math.abs((250 - at[0][0][1]) / sc - want[m][0]) < 1e-6 && Math.abs((250 - at[1][0][1]) / sc - want[m][1]) < 1e-6,
      where + ': a vertical edge at ' + m + ' ms from ' + want[m][0] + ' to ' + want[m][1] + ' (points there: ' + JSON.stringify(at.map(function (q) { return q[0]; })) + ')');
    const k = at.length ? at[at.length - 1][1] : 0;
    prefix = P.slice(0, k + 1).join(' ');
  }
  ok(P.every(function (p, j) { return j === 0 || p[0] >= P[j - 1][0] - 1e-9; }), where + ': the step graph never runs backwards in time');
  return prefix;
}
/** Model and buttons, summary, moving figures sampled, Freeze, the lab sweep, exit ticket, worksheet, chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && /^Ideal, linear, lumped elements: R, L and C are constants\. Passive sign convention throughout/.test(model[0]) && /Waves and turning arrows are slowed for display\.$/.test(model[0]), 'model text (the page\'s): ' + model[0]);
  ok(/time to the right, so a wave that peaks further right lags/.test(model[1]) && /333\.3 µF/.test(model[1]) && /22 px per A/.test(model[1]) && /stops at the circle/.test(model[1]) && /plain line/.test(model[1]) && /Freeze motion/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /open circuit/i.test(a.textContent); }), 'predict button');
  ok(await page.evaluate(function (h) { const a = document.querySelectorAll('#summary a'); return a.length === 2 && a[0].getAttribute('href') === h && a[0].textContent === 'impedance and admittance' && /^Previous: /.test(a[0].parentNode.textContent) && a[1].getAttribute('href') === '../Week_03/C8_Circuit_Elements_in_Series_v2.1.11.html' && a[1].textContent === 'circuit elements in series' && /Next in Week 3: circuit elements in series\.$/.test(a[1].parentNode.textContent); }, PREV_HREF), 'summary: Previous link (C6 Impedance), Next link (C8 Series), Week 2 order');
  ok(await page.evaluate(function () { const t = document.body.textContent; return t.indexOf('Week 3, next, puts them together in circuits') >= 0 && t.indexOf('impedance lecture, next') < 0; }), 'slide 4: Week 3 named as next (Week 2 order)');
  const keq = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#summary table.keq tr'), function (r) { return r.cells[0].textContent.replace(/\s+/g, '') + '|' + r.cells[1].textContent; }); });
  ok(keq.join(' ; ') === 'q=Cv|slide 2 ; ψ=Li|slide 3 ; wC=12Cv2|slide 2 ; wL=12Li2|slide 3 ; V=ZI|slide 4 ; XL=ωL|slide 4 ; XC=−1ωC|slide 4', 'summary key equations, one per line: ' + keq.join(' ; '));
  const ph = await page.evaluate(function () { return document.body.textContent.replace(/\s+/g, ' '); });
  ok(!/V leads I|voltage leads the current|ahead of I/.test(ph) && /I lags V by 90°/.test(ph) && /I leads V by 90°/.test(ph) && /The current lags the voltage by 90 degrees/.test(ph) && /I3 lags this voltage by 90 degrees/.test(ph), 'phase stated for the current (lags in L, leads in C)');
  ok(await page.evaluate(function () { const li = document.querySelectorAll('#summary ol.sum li'); return li.length === 5 && Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }); }), 'summary: five points visible');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  /* Slide 1 stages 4–6 and slide 4: sampled while they turn. */
  await goStage(page, 's1', 5);
  const ang = [];
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(140);
    const o = await page.evaluate(phRead, [['r1V', 'r1I'], ['r1wv', 'r1wi', 'r1wp'], ['r1dv', 'r1di']]);
    /* v = 6 cos, i = 2 cos at 14 and 28 px per unit: both 84 / 56 px; p = 12 cos² at 9 px per W */
    phCheck(o, ['r1V', 'r1I', 'r1wv', 'r1wi', 'r1wp'], 0, [60, 38], [84, 56, 108], 190, 'slide 1 sample ' + i);
    const p = vals(o.W.r1wp, 190, 9);
    ok(p.every(function (x) { return x >= -0.02 && x <= 12.02; }) && Math.abs(p.slice(0, 120).reduce(function (s, x) { return s + x; }, 0) / 120 - 6) < 0.05, 'slide 1 sample ' + i + ': p between 0 and 12 W, average 6 W');
    ang.push(lineDeg(o.L.r1V).toFixed(1));
    const dots = o.dots;
    ok(Math.abs(dots[0] - pts(o.W.r1wv)[0][1]) < 0.15 && Math.abs(dots[1] - pts(o.W.r1wi)[0][1]) < 0.15, 'slide 1 sample ' + i + ': the dots ride the waves at x = 340');
  }
  ok(new Set(ang).size >= 6, 'slide 1: the phasors turn (' + ang.join(', ') + ')');
  await goStage(page, 's4', 5);
  const ang4 = [];
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(140);
    const o = await page.evaluate(phRead, [['p0V', 'p0I', 'p1V', 'p1I', 'p2V', 'p2I'], ['p0wv', 'p0wi', 'p0wp', 'p1wv', 'p1wi', 'p1wp', 'p2wv', 'p2wi', 'p2wp']]);
    [0, -90, 90].forEach(function (ph, k) {
      const n = 'p' + k;
      phCheck(o, [n + 'V', n + 'I', n + 'wv', n + 'wi', n + 'wp'], ph, [46, 32], [40, 26, 34], 250, 'slide 4 ' + 'RLC'[k] + ' sample ' + i);
      const x = pts(o.W[n + 'wv']);
      ok(Math.abs(x[0][0] - ([115, 340, 565][k] - 100)) < 0.05 && Math.abs(x[120][0] - ([115, 340, 565][k] + 100)) < 0.05, 'slide 4 ' + 'RLC'[k] + ': waves span the panel');
    });
    ang4.push(lineDeg(o.L.p0V).toFixed(1));
  }
  ok(new Set(ang4).size >= 6, 'slide 4: the phasors turn (' + ang4.join(', ') + ')');
  /* Slides 2 and 3: ramps sampled while they run, at stages 3 to 6. */
  for (const p of ['s2', 's3']) {
    for (const k of [2, 3, 4, 5]) {
      await goStage(page, p, k);
      const us = [], prefixes = {};
      for (let i = 0; i < 10; i++) {
        await page.waitForTimeout(230);
        const r = await page.evaluate(rampRead);
        rampCheck(r, p, k + 1, 'running ' + p + ' stage ' + (k + 1) + ' sample ' + i);
        us.push(r[p].u.toFixed(3));
        const pre = stepCheck(r[p].stepD, r[p].u, 40, p + ' stage ' + (k + 1) + ' sample ' + i);
        const whole = Math.min(3, Math.floor(r[p].u - 1e-6));
        if (whole >= 1) { if (prefixes[whole] !== undefined) ok(prefixes[whole] === pre, p + ' stage ' + (k + 1) + ' sample ' + i + ': the graph up to ' + whole + ' ms moved between frames'); else prefixes[whole] = pre; }
        ok(r[p].u >= 0 && r[p].u <= [0, 0, 1, 2, 3, 3][k] + 1e-9, p + ' stage ' + (k + 1) + ': the cursor within the stage\'s ramp (' + r[p].u + ' ms)');
        const f = await page.evaluate(figAudit, ['#' + (p === 's2' ? 'slide-2' : 'slide-3'), LABEL_INSET]);
        f.onLine.forEach(function (c) { ok(false, 'running ' + p + ' stage ' + (k + 1) + ' sample ' + i + ': label on a line ' + c); });
        const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
        a.overlap.forEach(function (c) { ok(false, 'running ' + p + ' stage ' + (k + 1) + ' sample ' + i + ' overlap: ' + c); });
      }
      ok(new Set(us).size >= 6, p + ' stage ' + (k + 1) + ': the ramp runs (' + us.join(', ') + ')');
    }
  }
  /* Freeze dots: everything stands still; resumed, it moves. */
  const snap = function () { return page.evaluate(function () { return ['r1V', 'p1I', 'xI'].map(function (id) { return document.getElementById(id).getAttribute('x2'); }).join(',') + '|' + document.getElementById('l3cur').getAttribute('d'); }); };
  await goStage(page, 's3', 4);
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const f0 = await snap(); await page.waitForTimeout(500); const f1 = await snap();
  ok(f0 === f1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze dots: everything stands still (' + f0 + ' / ' + f1 + ')');
  ok(/^M635\.0,/.test(f0.split('|')[1]), 'Freeze dots: slide 3 shows its whole ramp (cursor ' + f0.split('|')[1] + ')');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const m0 = await snap(); await page.waitForTimeout(500); const m1 = await snap();
  ok(m0 !== m1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the figures move');
  /* Worked example's last stage. */
  const wk = await page.evaluate(function () { return document.querySelector('#worked').textContent; });
  ok(/X_?L = ωL = 3 Ω|XL = ωL =\s*3 Ω/.test(wk.replace(/\s+/g, ' ')) && /5∠36\.87° Ω/.test(wk) && /3∠−36\.87° A/.test(wk) && /5∠0° A/.test(wk) && /12∠−36\.87° V/.test(wk) && /9∠53\.13° V/.test(wk) && /\(9\.6 − j7\.2\) \+ \(5\.4 \+ j7\.2\) = 15 \+ j0 V/.test(wk) && /333 µF/.test(wk) && /3∠\+36\.87° A/.test(wk), 'worked example numbers');
  /* Lab: defaults, experiments, random sweep (frozen, so arrows and waves hold still). */
  await page.evaluate(function () { document.getElementById('motion').click(); });
  await labSet(page, 'L', 3, 1000);
  const L0 = await labRead(page);
  ok(L0.eq === 'Z = j3.00 Ω,  I = 10∠0° ÷ Z = 3.33 ∠ −90° A,  average p = 0.00 W' && L0.vval === '3 mH' && L0.vw === '1000 rad/s', 'lab defaults ' + L0.eq);
  for (const c of [['L', 3, 1000, /3\.33 ∠ −90° A/], ['L', 3, 2000, /1\.67 ∠ −90° A/], ['C', 10, 5000, /25\.00 ∠ \+90° A/], ['C', 10, 100, /0\.50 ∠ \+90° A/],
    ['R', 10, 1000, /average p = 5\.00 W$/], ['C', 5, 1000, /Z = −j4\.00 Ω/], ['L', 4, 1000, /2\.50 ∠ −90° A/], ['C', 5, 1000, /2\.50 ∠ \+90° A/]]) {
    await labCheck(page, c[0], c[1], c[2], tag + ' experiment');
    ok(c[3].test((await labRead(page)).eq), 'lab experiment case ' + c.slice(0, 3) + ': ' + (await labRead(page)).eq);
  }
  let seed = 11;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) await labCheck(page, 'RLC'[n % 3], 1 + Math.floor(rnd() * 20), 100 + 100 * Math.floor(rnd() * 50), tag + ' sweep');
  await labSet(page, 'L', 3, 1000);
  await page.evaluate(function () { document.getElementById('motion').click(); document.getElementById('lab').scrollIntoView(); });
  /* Lab moves with motion on (v2.1.1: only while it is near the screen). */
  const lx0 = await page.evaluate(function () { return document.getElementById('xV').getAttribute('x2'); }); await page.waitForTimeout(300);
  ok(lx0 !== await page.evaluate(function () { return document.getElementById('xV').getAttribute('x2'); }), 'lab: the phasors turn');
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['2', '40', '5', '−10']), set(['2.03', '40.7', '5.2', '10']), set(['abc', '', 'x', '1e'])];   /* v2.1.1 D3: q4 is X_C with its sign; +10 is wrong */
  });
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 4)' && ex[1][1][3] === ' ✗ try again (slide 4)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  const ex2 = await page.evaluate(function () { const ins = document.querySelectorAll('.exit [data-ans]'); ['1', '30', '5', '10'].forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click(); return Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }); });
  ok(ex2[0] === ' ✗ try again (slide 2)' && ex2[1] === ' ✗ try again (slide 3)', 'exit slide references 2 and 3 ' + JSON.stringify(ex2));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', '|I| halves: X_L = ωL doubles');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C7-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"\|I\| halves: X_L = ωL doubles"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C7-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C6_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Resistors, Capacitors and Inductors v2\.1\.10 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Double the frequency\n\|I\| halves: X_L = ωL doubles/.test(txt) && /Experiment 4: Match the currents\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C6_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C7-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student||I| halves: X_L = ωL doubles|2026-12-22|02', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5,"yt-yt6-a":""}', '{"hack":"x","yt-yt6-a":""}', '{"date":"yesterday","yt-yt6-a":""}']) {   /* v2.1.1: the yt-yt6-a box marks a v2.1 record (a record without it is moved as v2.0.x, tested in wk2_page_test.js) */
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C7-worksheet', b); }, bad);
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
