/* Developer test of C6 Impedance and Admittance v2.0.13 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c6_page_test.js <absolute path to the built C6 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed) with no clipped box, no overlapping SVG labels, text contrast
   ≥ 4.5:1 (SVG text measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or
   a dashed line, every arrow's tip inside the grid or axes it starts in, and every figure line in the colour and width
   it should have (getComputedStyle: arrows, axes, grid lines, curves and dashed lines, bright primaries, never a pale
   grey or light blue); slide 1's readouts and arrow at each stage, slide 4's readouts against a hand solution at each
   stage (swept stages: the ω shown). Then: the version in four places, the model text and button, the predict button,
   the summary (visible list, Previous link), slide 1's R and X sliders at all 325 positions against a hand solution, slide 4's sweep, Freeze
   and resume, the lab (defaults; a random sweep of 120 settings in Series and Parallel plus the open, short and
   experiment cases against a hand complex-number solution of the live line, the notes, the arrows drawn, their tips,
   the captions and the label rule), the exit ticket, the worksheet (stored, restored in a fresh context, 5 bad stores
   refused with their reason, Export's file), theme, chips. Narration: every player played through with stand-in clips of
   2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its own
   clip's ended event and its 7.5 s stage time. With a screenshot folder, saves the header and every section at its last
   stage in both views at 1366×768. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v2.0.13';
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const THETA_DROP = 0.65;                     /* rad (37°): below this slide 1 may leave out the θ label (no room in the arc) */
const SWEEP_N = 120;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time (its timer starts as the stage is drawn, a few ms before the clip's play) */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]];
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(255, 106, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (plain complex arithmetic, written for this test) ── */
const DEG = 180 / Math.PI;
/** Complex number. */
function C(re, im) { return { re: re, im: im }; }
/** a + b. */
function add(a, b) { return C(a.re + b.re, a.im + b.im); }
/** 1 / a, or null for a = 0 (infinite). */
function inv(a) { const d = a.re * a.re + a.im * a.im; return d === 0 ? null : C(a.re / d, -a.im / d); }
/** |a|. */
function mag(a) { return Math.hypot(a.re, a.im); }
/** The page's two-decimal number: true minus, a size below 0.005 is 0.00. */
function f2(x) { return (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−'); }
/** "+ " or "− " before an imaginary part b shown at two decimals. */
function js(b) { return b < 0 && f2(-b) !== '0.00' ? '− ' : '+ '; }
/** The lab: Z1, Z2, Y1, Y2 (null: infinite), Z (null: infinite), Y (null: infinite). */
function labHand(o) {
  const Z1 = C(o.R1, o.X1), Z2 = C(o.R2, o.X2), Y1 = inv(Z1), Y2 = inv(Z2);
  let Z, Y;
  if (o.con === 's') { Z = add(Z1, Z2); Y = inv(Z); } else if (!Y1 || !Y2) { Z = C(0, 0); Y = null; } else { Y = add(Y1, Y2); Z = inv(Y); }
  return { Z1: Z1, Z2: Z2, Y1: Y1, Y2: Y2, Z: Z, Y: Y };
}
/** The live line the page should show for lab setting o. */
function labLineHand(o) {
  const h = labHand(o), Z = h.Z, Y = h.Y;
  const zs = Z && mag(Z) <= 1e6 ? 'Z = ' + f2(Z.re) + ' ' + js(Z.im) + 'j' + f2(Math.abs(Z.im)) + ' = ' + f2(mag(Z)) + ' ∠ ' + f2(Math.atan2(Z.im, Z.re) * DEG) + '° Ω' : 'an open circuit';
  const ys = Y ? 'Y = ' + f2(Y.re * 1000) + ' ' + js(Y.im) + 'j' + f2(Math.abs(Y.im) * 1000) + ' m℧' : 'Y: infinite, a short circuit';
  return (o.con === 's' ? 'Series: ' : 'Parallel: ') + zs + ';  ' + ys;
}
/** Slide 4 readouts at ω (rad/s), with or without the capacitor (C = 333.3 µF, L = 3 mH, R3 = 4 Ω, node A 15 V). */
function s4Hand(w, cap) {
  const XL = w * 3e-3, IL = 15 / Math.hypot(4, XL), XC = w > 0 ? -1 / (w * 333.3e-6) : -Infinity, IC = w > 0 ? 15 / Math.hypot(4, XC) : 0;
  return { t0: 'ω = ' + w.toFixed(0) + ' rad/s', t: 'coil: 4 + j' + f2(XL) + ' Ω,  ' + f2(IL) + ' A,  θ = ' + f2(Math.atan2(XL, 4) * DEG) + '°',
    t2: cap ? (w > 0 ? 'with C: 4 − j' + f2(-XC) + ' Ω,  ' + f2(IC) + ' A,  θ = ' + f2(Math.atan2(XC, 4) * DEG) + '°' : 'with C: an open circuit, 0 A') : '',
    clip: Math.abs(XL) > 7 || (cap && Math.abs(XC) > 7), IL: IL, IC: IC };
}
/** Slide 1 readouts for R, X (Ω). */
function s1Hand(R, X) {
  const m = Math.hypot(R, X), th = Math.atan2(X, R) * DEG, s = function (x) { return x < 0 ? '−' + (-x) : String(Math.abs(x)); };
  return ['Z = ' + s(R) + ' ' + (X < 0 ? '−' : '+') + ' j' + Math.abs(X) + ' Ω', 'Z = ' + f2(m) + ' ∠ ' + f2(th) + '° Ω',
    X > 0 ? 'inductive: I lags V' : X < 0 ? 'capacitive: I leads V' : 'resistive: in phase',
    m > 0 ? 'at 15∠0° V: I = ' + f2(15 / m) + '∠' + f2(-th) + '° A' : 'a short circuit', 'R = ' + s(R), 'X = ' + s(X), X !== 0 && m > 0 ? 'θ' : ''].join(' ; ');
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
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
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
    svg.querySelectorAll('line, path, polyline').forEach(function (el) {
      if (!shown(el)) return;
      const s = getComputedStyle(el), cls = el.getAttribute('class') || '', sw = parseFloat(s.strokeWidth);
      if (s.stroke === 'none') return;
      const kind = el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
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
    /* Each arrow's tip inside the box of the grid lines and axes that pass its start (SVG units, 1.5 px slack). */
    const frame = Array.prototype.filter.call(svg.querySelectorAll('line.gl, line.axis'), shown).map(function (e) { return [+e.getAttribute('x1'), +e.getAttribute('y1'), +e.getAttribute('x2'), +e.getAttribute('y2')]; });
    arrows.forEach(function (a) {
      const s = a.startU, box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      frame.forEach(function (l) {
        const covers = (l[1] === l[3] && Math.min(l[0], l[2]) <= s[0] && s[0] <= Math.max(l[0], l[2])) || (l[0] === l[2] && Math.min(l[1], l[3]) <= s[1] && s[1] <= Math.max(l[1], l[3]));
        if (covers) { box.x0 = Math.min(box.x0, l[0], l[2]); box.x1 = Math.max(box.x1, l[0], l[2]); box.y0 = Math.min(box.y0, l[1], l[3]); box.y1 = Math.max(box.y1, l[1], l[3]); }
      });
      const t = a.tipU;
      if (!isFinite(box.x0) || t[0] < box.x0 - 1.5 || t[0] > box.x1 + 1.5 || t[1] < box.y0 - 1.5 || t[1] > box.y1 + 1.5) out.outside.push(sec + ': arrow ' + (a.el.id || a.el.getAttribute('class')) + ' tip ' + t.map(function (v) { return v.toFixed(1); }) + ' outside ' + JSON.stringify(box));
    });
  });
  return out;
}

/** Judge the figure lines of one audit: every arrow, curve, cursor, dashed and plain figure line in a bright primary (or
    the ink), at its width; axes in the ink at 3 px; grid lines in the secondary ink at 1.2 px, opacity .55. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w === 6 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && op === 0.55, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'curve') ok(bright.indexOf(col) >= 0 && w === 4.2, where + ': ' + col + ' ' + w);
    else if (kind === 'cursor') ok(col === INK[theme] && w === 2.2, where + ': ' + col + ' ' + w);
    else if (kind === 'wire') ok(w === 2.4, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.6 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
}

/** Read slide 1's readouts. */
function s1Read() {
  return ['fr', 'fp', 'fk', 'fv', 'z1xt', 'z1yt', 'z1th'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; ');
}
/** Read slide 4's readouts and moving parts. */
function s4Read() {
  const g = function (id) { return document.getElementById(id); };
  return { t0: g('w4t0').textContent, t: g('w4t').textContent, t2: g('w4t2').textContent, clip: g('w4clip').textContent,
    dl: [+g('w4dl').getAttribute('cx'), +g('w4dl').getAttribute('cy')], dc: [+g('w4dc').getAttribute('cx'), +g('w4dc').getAttribute('cy')], cur: +g('w4cur').getAttribute('x1') };
}
/** Check slide 4's readouts r against the hand solution at the ω it shows. */
function s4Check(r, cap, where) {
  const w = +r.t0.replace(/[^0-9.]/g, ''), h = s4Hand(w, cap);
  ok(r.t0 === h.t0 && r.t === h.t && r.t2 === h.t2, where + ': slide 4 readouts ' + JSON.stringify([r.t0, r.t, r.t2]) + ' vs ' + JSON.stringify([h.t0, h.t, h.t2]));
  ok((r.clip !== '') === h.clip, where + ': slide 4 cut-arrow note "' + r.clip + '" at ' + w);
  const x = 330 + w * 0.11;
  ok(Math.abs(r.cur - x) < 0.06 * w + 0.6 && Math.abs(r.dl[0] - r.cur) < 0.06 && Math.abs(r.dl[1] - (300 - h.IL * 50)) < 0.06 * 50 + 0.06, where + ': slide 4 cursor and coil dot ' + JSON.stringify(r) + ' at ' + w);
  if (cap) ok(Math.abs(r.dc[1] - (300 - h.IC * 50)) < 0.06 * 50 + 0.06, where + ': slide 4 capacitor dot ' + r.dc + ' at ' + w);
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
      return { bad: bad, now: now, rowsOn: rowsOn, rowsAt: sec.querySelectorAll('.st[data-s="' + (k + 1) + '"]').length, rowsTot: sec.querySelectorAll('.row.st').length,
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    const rowAt = await page.evaluate(function (a) { return document.getElementById(a[0]).querySelectorAll('.row.st[data-s="' + (a[1] + 1) + '"]').length; }, [sec, k]);
    ok(rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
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
    f.outside.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' arrow outside its grid: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
    if (p === 's1') {
      const r = await page.evaluate(s1Read);
      ok(r === s1Hand(4, 3), tag + ' s1 stage ' + (k + 1) + ' readouts: ' + r);
    }
    if (p === 's4') {
      const r = await page.evaluate(s4Read);
      if (k < 3) ok(r.t0 === s4Hand([1000, 0, 1000][k], false).t0, tag + ' s4 stage ' + (k + 1) + ' ω ' + r.t0);
      s4Check(r, k >= 4, tag + ' s4 stage ' + (k + 1));
    }
  }
  return Object.keys(kinds);
}

/** Set the lab: connection, then the four sliders, by the buttons and sliders. */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    document.querySelector('.tog button[data-c="' + o.con + '"]').click();
    ['R1', 'X1', 'R2', 'X2'].forEach(function (k) { const s = document.getElementById(k); s.value = o[k]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, o);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    const ids = ['bZ1', 'bZ2', 'bZ', 'bY1', 'bY2', 'bY'];
    return { eq: g('liveeq').textContent, note: g('labnote').textContent, bzs: g('bzs').textContent, bys: g('bys').textContent,
      on: ids.map(function (id) { return !g(id).classList.contains('away'); }), lab: ids.map(function (id) { return !g('t' + id.slice(1)).classList.contains('away'); }),
      ends: ids.map(function (id) { const e = g(id); return ['x1', 'y1', 'x2', 'y2'].map(function (a) { return +e.getAttribute(a); }); }),
      head: ids.map(function (id) { return g(id).hasAttribute('marker-end'); }),
      vals: ['vR1', 'vX1', 'vR2', 'vX2'].map(function (id) { return g(id).textContent; }),
      vt: ['R1', 'X1', 'R2', 'X2'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      pressed: Array.prototype.map.call(document.querySelectorAll('.tog button'), function (b) { return b.dataset.c + (b.getAttribute('aria-pressed') === 'true' && b.classList.contains('on') ? '+' : '-'); }).join(',') };
  });
}
/** Check one lab setting against the hand solution. */
async function labCheck(page, o, tag) {
  await labSet(page, o);
  const L = await labRead(page), h = labHand(o), where = tag + ' lab ' + JSON.stringify(o);
  const want = labLineHand(o);
  ok(L.eq === want, where + ': live line "' + L.eq + '" vs "' + want + '"');
  const s = function (x) { return x < 0 ? '−' + (-x) : String(x); };
  ok(L.vals.join('|') === [o.R1, o.X1, o.R2, o.X2].map(function (x) { return s(x) + ' Ω'; }).join('|') && L.vt.join('|') === [o.R1, o.X1, o.R2, o.X2].map(function (x) { return s(x) + ' ohms'; }).join('|'), where + ': slider readouts ' + L.vals + ' ' + L.vt);
  ok(L.pressed === (o.con === 's' ? 's+,p-' : 's-,p+'), where + ': toggle ' + L.pressed);
  const vz = [h.Z1, h.Z2, h.Z], vy = [h.Y1, h.Y2, h.Y], drawn = function (z) { return !!z && mag(z) > 0 && mag(z) <= 1e6 * 1e6; };
  const want6 = vz.concat(vy).map(drawn);
  ok(L.on.join() === want6.join() && L.lab.join() === want6.join(), where + ': arrows drawn ' + L.on + ' / labels ' + L.lab + ' vs ' + want6);
  const shortSeen = [];
  [[vz, 170, 0, 1], [vy, 510, 3, 1000]].forEach(function (pl) {
    const big = Math.max.apply(null, pl[0].map(function (z) { return drawn(z) ? mag(z) : 0; })), sc = big > 0 ? 130 / big : 0;
    const cap = pl[1] === 170 ? L.bzs : L.bys;
    ok(cap === (big > 0 ? 'longest arrow: ' + f2(big * pl[3]) + (pl[1] === 170 ? ' Ω' : ' m℧') : 'no arrow to draw'), where + ': caption ' + cap);
    pl[0].forEach(function (z, k) {
      if (!drawn(z)) return;
      const e = L.ends[pl[2] + k], tx = pl[1] + z.re * sc, ty = 180 - z.im * sc, Lp = Math.hypot(e[2] - e[0], e[3] - e[1]), head = L.head[pl[2] + k];
      const ux = Lp ? (e[2] - e[0]) / Lp : 0, uy = Lp ? (e[3] - e[1]) / Lp : 0, tipx = e[2] + (head ? 6 * ux : 0), tipy = e[3] + (head ? 6 * uy : 0);
      const want = Math.hypot(tx - pl[1], ty - 180) >= 30;
      ok(head === want, where + ': arrow ' + (pl[2] + k) + ' head ' + head + ' at ' + Math.hypot(tx - pl[1], ty - 180).toFixed(1) + ' px');
      ok(e[0] === pl[1] && e[1] === 180 && Math.hypot(tipx - tx, tipy - ty) < 0.2, where + ': arrow ' + (pl[2] + k) + ' tip ' + [tipx, tipy] + ' vs ' + [tx, ty]);
      if (!head) shortSeen.push(['Z₁', 'Z₂', 'Z', 'Y₁', 'Y₂', 'Y'][pl[2] + k]);
    });
  });
  /* the notes name every short, the short combination and the open circuit */
  [[h.Z1, '₁'], [h.Z2, '₂']].forEach(function (q) { ok((mag(q[0]) === 0) === L.note.indexOf('Z' + q[1] + ' = 0 Ω, a short circuit') >= 0, where + ': short note for Z' + q[1] + ': ' + L.note); });
  ok((!!h.Z && mag(h.Z) === 0) === /Z = 0 Ω: the combination is a short circuit/.test(L.note), where + ': combination short note: ' + L.note);
  ok(!h.Z === /Y = 0: an open circuit/.test(L.note), where + ': open note: ' + L.note);
  ok(shortSeen.length ? L.note.indexOf(shortSeen.join(', ') + (shortSeen.length > 1 ? ' are' : ' is') + ' too short beside the longest arrow for an arrowhead: drawn as a plain line.') >= 0 : !/too short/.test(L.note), where + ': short-vector note "' + L.note + '" for ' + shortSeen);
  ok((!h.Z) === /an open circuit;/.test(L.eq) && (!h.Y) === /Y: infinite, a short circuit$/.test(L.eq), where + ': open/short words in the live line ' + L.eq);
  const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
  f.onLine.forEach(function (c) { ok(false, where + ': label on a line: ' + c); });
  f.outside.forEach(function (c) { ok(false, where + ': arrow outside its axes: ' + c); });
  const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
  a.overlap.filter(function (c) { return /^lab:/.test(c); }).forEach(function (c) { ok(false, where + ': labels overlap ' + c); });
  return L;
}

/** Narration rule with stand-in clips on a fake clock: every player played through from stage 1. */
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
  ok(/<title>Impedance and Admittance v2\.0\.13<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.0\.13\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/_v2\.0\.13\.html$/.test(FILE), 'file name version');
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
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) net.push(r.url()); });
      await page.goto('file://' + FILE);
      await page.waitForTimeout(300);
      ok(await page.evaluate(function () { return document.documentElement.dataset.theme; }) === theme, tag + ': theme');
      ok(await page.evaluate(function (v) { return document.getElementById('badge').textContent === v && document.getElementById('ver').textContent.indexOf(v) === 0; }, VERSION), tag + ': badge/footer version');
      if (SHOTS && vw.w === 1366) await page.screenshot({ path: SHOTS + '/' + theme + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: 420 } });
      for (const pl of PLAYERS) {
        (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
        if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.concat(f.outside).forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear: sine/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      await ctx.close();
    }
  }
  await narrationFake(browser);
  const real = await narrationReal(browser);
  await browser.close();
  console.log('Figure lines (kind, computed stroke, width) per section, 1366 view:');
  Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  console.log('Real clips played (s): ' + real.join(' | '));
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();

/** Slide 1's sliders, slide 4's sweep and Freeze, the lab, exit ticket, worksheet, chips and buttons (light view at 1366). */
async function deepChecks(page, ctx, tag) {
  /* Model text, as the page gives it; buttons; summary. */
  const model = await page.evaluate(function () { return document.querySelector('#model p').textContent; });
  const model2 = await page.evaluate(function () { const p = document.querySelectorAll('#model p'); return p.length === 2 ? p[1].textContent : ''; });
  ok(model === 'Sinusoidal steady state at one frequency ω, ideal linear elements, passive sign convention. The lecture circuit is the Week 1 circuit with R₄ replaced by a 3 mH coil (the coil itself is the subject of the R, L and C lecture, next), ω = 1000 rad/s, node A at 15∠0° V. Slide 4 holds node A at 15 V while ω changes. Sweeps are slowed for display.', 'model text (the page\'s): ' + model);
  ok(/333\.3 µF, shown as 333 µF/.test(model2) && /computed at the ω shown/.test(model2) && /stop at the plot edge/.test(model2) && /drawn as a plain line/.test(model2) && /θ label is left out/.test(model2), 'model text (the build\'s disclosures): ' + model2);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && /160 m℧/.test(a.textContent); }), 'predict button');
  ok(await page.evaluate(function () { const a = document.querySelectorAll('#summary a'); return a.length === 2 && a[0].getAttribute('href') === 'C5_Complex_Algebra_and_Phasors_v2.0.13.html' && a[1].getAttribute('href') === 'C7_Resistors_Capacitors_and_Inductors_v2.0.12.html' && !/End of Week 2/.test(document.getElementById('summary').textContent); }), 'summary Previous link (Phasors C5 v2.0.13) and Next link (R, L and C C7 v2.0.0)');
  ok(await page.evaluate(function () { const li = document.querySelectorAll('#summary ol.sum li'); return li.length === 5 && Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }); }), 'summary: five points visible');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  /* Slide 1: the R and X sliders at stage 6 against a hand solution, at every slider position. */
  await page.evaluate(function () { const b = document.querySelector('[data-p="s1"]'); for (let j = 0; j < 6; j++) b.querySelector('.ctl .n').click(); });
  await page.waitForTimeout(STAGE_WAIT);
  for (let R = 0; R <= 6; R += 0.5) {             /* every slider position (0.5 Ω steps) */
    for (let X = -6; X <= 6; X += 0.5) {
      const r = await page.evaluate(function (q) {
        const zR = document.getElementById('zR'), zX = document.getElementById('zX');
        zR.value = q[0]; zR.dispatchEvent(new Event('input', { bubbles: true })); zX.value = q[1]; zX.dispatchEvent(new Event('input', { bubbles: true }));
        const v = document.getElementById('z1v'), e = ['x1', 'y1', 'x2', 'y2'].map(function (a) { return +v.getAttribute(a); });
        return { txt: ['fr', 'fp', 'fk', 'fv', 'z1xt', 'z1yt', 'z1th'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; '), e: e,
          head: v.hasAttribute('marker-end'), away: getComputedStyle(v).display === 'none', vt: [zR.getAttribute('aria-valuetext'), zX.getAttribute('aria-valuetext')] };
      }, [R, X]);
      const where = 'slide 1 at R ' + R + ', X ' + X;
      const hand = s1Hand(R, X), thOk = r.txt === hand || (/ ; θ$/.test(hand) && r.txt === hand.slice(0, -1) && Math.abs(Math.atan2(X, R)) < THETA_DROP);
      ok(thOk, where + ': ' + r.txt + ' vs ' + hand);
      const tx = 52 + R * 26, ty = 170 - X * 26, L = Math.hypot(r.e[2] - r.e[0], r.e[3] - r.e[1]), lenPx = Math.hypot(tx - 52, ty - 170), k = r.head ? 6 / L : 0;
      ok(R === 0 && X === 0 ? r.away : !r.away && r.head === (lenPx >= 30) && Math.hypot(r.e[2] + k * (r.e[2] - r.e[0]) - tx, r.e[3] + k * (r.e[3] - r.e[1]) - ty) < 0.2, where + ': vector ends at the point R + jX (head ' + r.head + ')');
      const s = function (x) { return x < 0 ? '−' + (-x) : String(x); };
      ok(r.vt[0] === s(R) + ' ohms' && r.vt[1] === s(X) + ' ohms', where + ': aria-valuetext ' + r.vt);
      const f = await page.evaluate(figAudit, ['#slide-1', LABEL_INSET]);
      f.outside.forEach(function (c) { ok(false, where + ': ' + c); });
      f.onLine.filter(function (c) { return !/"(L: \+jωL|inductive, X > 0|capacitive, X < 0|C: −j\/\(ωC\)|R, real|X, j|R)" on/.test(c); }).forEach(function (c) { ok(false, where + ': ' + c); });
    }
  }
  /* Slide 4: the sweep at stages 4 to 6 against the hand solution, sampled; Freeze stops it; resumed, it moves. */
  for (const k of [3, 4, 5]) {
    await page.evaluate(function (k) { const b = document.querySelector('[data-p="s4"]'); for (let j = 0; j < 6; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < k; j++) b.querySelector('.ctl .n').click(); }, k);
    const seen = {};
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(170);
      const r = await page.evaluate(s4Read);
      s4Check(r, k >= 4, 'slide 4 sweep stage ' + (k + 1) + ' sample ' + i);
      seen[r.t0] = 1;
      const w = +r.t0.replace(/[^0-9.]/g, '');
      ok(k === 5 ? w >= 400 && w <= 1600 : w >= 100 && w <= 3000, 'slide 4 stage ' + (k + 1) + ' ω in range: ' + w);
    }
    ok(Object.keys(seen).length >= 8, 'slide 4 stage ' + (k + 1) + ': ω moves (' + Object.keys(seen).length + ' values in 12 samples)');
    const f = await page.evaluate(figAudit, ['#slide-4', LABEL_INSET]);
    f.onLine.concat(f.outside).forEach(function (c) { ok(false, 'slide 4 sweep stage ' + (k + 1) + ': ' + c); });
  }
  const om = function () { return page.evaluate(function () { return document.getElementById('w4t0').textContent; }); };
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const f0 = await om(); await page.waitForTimeout(500); const f1 = await om();
  ok(f0 === f1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze dots: the sweep stands still (' + f0 + ', ' + f1 + ')');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const m0 = await om(); await page.waitForTimeout(500); const m1 = await om();
  ok(m0 !== m1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: the sweep moves (' + m0 + ', ' + m1 + ')');
  /* Worked example's last stage and slide 3's key numbers, as shown. */
  const wk = await page.evaluate(function () { return document.querySelector('#worked ol.check').textContent; });
  ok(/20∠53\.13° Ω/.test(wk) && /0\.03 − j0\.04 ℧/.test(wk) && /\+j0\.04 ℧/.test(wk) && /Z = 33\.3 Ω/.test(wk) && /5∠−53\.13° A/.test(wk) && /4∠90° A/.test(wk) && /3∠0° A/.test(wk), 'worked example list ' + wk);
  /* Lab at its defaults (Parallel, R1 12, X1 16, R2 0, X2 −25). */
  let L = await labRead(page);
  ok(L.eq === 'Parallel: Z = 33.33 + j0.00 = 33.33 ∠ 0.00° Ω;  Y = 30.00 + j0.00 m℧' && L.vals.join('|') === '12 Ω|16 Ω|0 Ω|−25 Ω' && L.pressed === 's-,p+', 'lab defaults ' + JSON.stringify(L));
  /* Fixed cases: the experiments, shorts and opens. */
  const cases = [
    { con: 's', R1: 40, X1: 30, R2: 0, X2: 0, want: /Y = 16\.00 − j12\.00 m℧$/ },
    { con: 's', R1: 40, X1: 0, R2: 0, X2: 0, want: /Y = 25\.00 \+ j0\.00 m℧$/ },
    { con: 'p', R1: 0, X1: 50, R2: 0, X2: -40, want: /Z = 0\.00 − j200\.00 = 200\.00 ∠ −90\.00° Ω/ },
    { con: 'p', R1: 12, X1: 16, R2: 0, X2: -25, want: /Z = 33\.33 \+ j0\.00 = 33\.33 ∠ 0\.00° Ω/ },
    { con: 's', R1: 10, X1: 20, R2: 10, X2: -20, want: /Z = 20\.00 \+ j0\.00 = 20\.00 ∠ 0\.00° Ω/ },
    { con: 'p', R1: 0, X1: 20, R2: 0, X2: -20, want: /^Parallel: an open circuit;  Y = 0\.00 \+ j0\.00 m℧$/ },
    { con: 'p', R1: 0, X1: 0, R2: 10, X2: 5, want: /Y: infinite, a short circuit$/ },
    { con: 's', R1: 0, X1: 0, R2: 0, X2: 0, want: /Y: infinite, a short circuit$/ },
    { con: 'p', R1: 0, X1: 0, R2: 0, X2: 0, want: /Y: infinite, a short circuit$/ },
    { con: 's', R1: 0, X1: 30, R2: 0, X2: -30, want: /Y: infinite, a short circuit$/ },
    { con: 's', R1: 50, X1: 50, R2: 50, X2: 50, want: /Z = 100\.00 \+ j100\.00/ },
    { con: 'p', R1: 1, X1: 0, R2: 50, X2: -50, want: /^Parallel: Z = / },
    { con: 's', R1: 10, X1: 10, R2: 10, X2: 10, want: /Z = 20\.00 \+ j20\.00/ }
  ];
  for (const c of cases) { L = await labCheck(page, c, tag); ok(c.want.test(L.eq), 'lab case ' + JSON.stringify(c) + ': ' + L.eq); }
  /* Random sweep, Series and Parallel alternating; one in five with a zero branch. */
  let seed = 7;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const o = { con: n % 2 ? 's' : 'p', R1: Math.floor(rnd() * 51), X1: Math.floor(rnd() * 101) - 50, R2: Math.floor(rnd() * 51), X2: Math.floor(rnd() * 101) - 50 };
    if (rnd() < 0.2) { o.R2 = 0; o.X2 = 0; }
    await labCheck(page, o, tag);
  }
  await labSet(page, { con: 'p', R1: 12, X1: 16, R2: 0, X2: -25 });
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['-53.13', '100', '30', '20']), set(['−53.5', '101', '31', '25']), set(['abc', '', 'x', '1e'])];
  });
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 5)' && ex[1][1][3] === ' ✗ try again (slide 3)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'G = 16 m℧, not 25 m℧');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C6-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"G = 16 m℧, not 25 m℧"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C6-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C6_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Impedance and Admittance v2\.0\.13 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: G is not 1\/R\nG = 16 m℧, not 25 m℧/.test(txt) && /Experiment 4: Your turn\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C6_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C6-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto('file://' + FILE); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|G = 16 m℧, not 25 m℧|2026-12-22|02', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C6-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto('file://' + FILE); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
}
