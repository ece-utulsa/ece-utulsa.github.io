/* Developer test of C26b Solving the Second-Order Differential Equation v1.0.2 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c26b_page_test.js <absolute path to the built C26b html> [screenshot folder]
   Set DRAFT=1 for a --draft build (no clips): the clip count and the narration runs are then left out and said so.
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark, and once at phone width (390 px): no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts, ringed rows, pressed chip,
   the caption the stage's note word for word) with no clipped box, no SVG text outside its figure, no overlapping labels,
   text contrast ≥ 4.5:1, no label on an arrow or a line, and every figure line in its colour and width. Then: the version
   in four places, the predict and model buttons, the moving parts (slide 4's charge, markers and roots, slide 5's two
   turning arrows: equal, opposite, tip to tail, their sum on the real axis and equal to the voltage), the slides' numbers
   and every plotted curve against the circuits stepped through time by this test (Runge-Kutta on KVL; no exponential, root
   or damping formula used for the answer), the questions on slides 1, 2, 5 and 6, the lab (slider ends, the edge of
   critical damping, sweeps and 200 random settings, on the printed text, the root dots, the marks and the curve), the exit
   ticket (280, 100, 5000, 960), experiment 4 (−1000, −4000, −11 V, 2 V, 5.990 V), the worksheet (stored, restored, bad
   stores refused, Export's file, only this lecture's localStorage key), theme. Narration (final build only): every player
   played through with stand-in clips on a fake clock, and once more with the real clips in real time (NO_REAL_CLIPS skips).
   ONLY=light-1366 (or another theme-width), fake or real runs that part alone. The audits are C26's (c26_page_test.js). */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], SHOTS = process.argv[3] || null, ONLY = process.env.ONLY || '', URL_ = pathToFileURL(FILE).href;
const VERSION = 'v1.0.2';
const TITLE = 'Solving the Second-Order Differential Equation';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C26b_SecondOrderDE', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'guess', 6], ['s2', 'roots', 5], ['s3', 'cases', 6], ['s4', 'equal', 7], ['s5', 'complex', 6], ['s6', 'start', 6], ['s7', 'worked', 6]];
const N_CLIPS = 46;
const DRAFT = !!process.env.DRAFT;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(255, 106, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const GRAY = { light: 'rgb(93, 104, 115)', dark: 'rgb(165, 175, 185)' };   /* final values and loop arrows, as on the page */
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [], warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Step the two states [x, y] of f from s0 for time T by Runge-Kutta, n steps: the circuit itself, no formula for the answer.
    Returns the states at any time (straight line between steps) and at step k. */
function run(f, s0, T, n) {
  const N = n || 5000, h = T / N, a = [s0]; let s = s0;
  const add = function (u, k, c) { return [u[0] + c * k[0], u[1] + c * k[1]]; };
  for (let k = 0; k < N; k++) { const p = f(s), q = f(add(s, p, h / 2)), r = f(add(s, q, h / 2)), z = f(add(s, r, h)); s = [s[0] + h * (p[0] + 2 * q[0] + 2 * r[0] + z[0]) / 6, s[1] + h * (p[1] + 2 * q[1] + 2 * r[1] + z[1]) / 6]; a.push(s); }
  const at = function (t, j) { const x = Math.min(N, Math.max(0, t / h)), k = Math.min(N - 1, Math.floor(x)); return a[k][j] + (a[k + 1][j] - a[k][j]) * (x - k); };
  return { v: function (t) { return at(t, 0); }, i: function (t) { return at(t, 1); }, all: a, h: h };
}
/** Series loop (Ω, H, F): capacitor voltage and loop current from V0, I0 with source A. KVL: L i' = A − R i − v; C v' = i. */
function ser(R, L, C, A, V0, I0, T, n) { return run(function (s) { return [s[1] / C, (A - R * s[1] - s[0]) / L]; }, [V0, I0], T, n); }
/** Parallel, no source: node voltage and inductor current. KCL: C v' = −v/R − i; L i' = v. */
function par(R, L, C, V0, I0, T, n) { return run(function (s) { return [(-s[0] / R - s[1]) / C, s[0] / L]; }, [V0, I0], T, n); }
/** Highest (sign 1) or lowest (sign −1) value of state j of a run, and its time. */
function top(r, j, sign) { let b = [r.all[0][j], 0]; r.all.forEach(function (s, k) { if (sign * s[j] > sign * b[0]) b = [s[j], k * r.h]; }); return b; }
/** Last time state 0 of a run is more than d from x. */
function settled(r, x, d) { let t = 0; r.all.forEach(function (s, k) { if (Math.abs(s[0] - x) > d) t = k * r.h; }); return t; }
/** The number in text s after label l (true minus read as a minus). */
function after(s, l) { const m = s.replace(/−/g, '-').match(new RegExp(l + ' ?= ?(-?[0-9.]+)')); return m ? +m[1] : NaN; }
/** Whether printed number p is x at d decimals. */
function shows(p, x, d) { return Math.abs(p - x) <= 0.5 * Math.pow(10, -d) + 1e-9; }

/* ── in-page audits (C14's) ── */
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
      const kind = el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
        : /\bwire\b/.test(cls) ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls), s.stroke, sw, Number(s.opacity), el.tagName]);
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

/** Judge the figure lines of one audit: arrows in a bright primary (5 px lines, at least 3 px for curved arrows, 4 px
    dashed); axes in the ink at 3 px; grid lines in the secondary ink at 1.2 px, opacity .55; wires in the wire ink at
    2.4 px; the dashed separators in the ink at 1.6 px; every other figure line in a bright primary or the ink at 2.4 px
    or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 2.5 && /\bw2_5\b/.test(name))), where + ': ' + col + ' ' + w);   /* tick marks 2.5 px, as on the approved slide 4 */
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && (w === 2.4 || (w === 5 && /\bplate\b/.test(name))), where + ': ' + col + ' ' + w);   /* capacitor plates 5 px, as on the approved slide 4 */
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme] || (col === GRAY[theme] && /s-gray/.test(name))) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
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

/* ── this page's own checks ── */

/* ── this page's own checks ── */
/** Set the lab's sliders and read every printed value, the marks and the curve. */
async function labRead(page, set) {
  return page.evaluate(function (a) {
    ['sR', 'sC', 'sS', 'sV', 'sI', 'sT'].forEach(function (id, j) { const e = document.getElementById(id); e.value = a[j]; e.dispatchEvent(new Event('input')); });
    const o = {};
    ['vR', 'vC', 'vS', 'vV', 'vI', 'vT', 'oa', 'ow', 'ocase', 'oroots', 'oA1', 'oA2', 'ov', 'ly0', 'ly1', 'ly2', 'ly3', 'liveeq'].forEach(function (id) { o[id] = document.getElementById(id).textContent; });
    const g = function (id, ks) { return ks.map(function (k) { return +document.getElementById(id).getAttribute(k); }); };
    o.at = g('ldot', ['cx', 'cy']); o.r1 = g('lr1', ['cx', 'cy']); o.r2 = g('lr2', ['cx', 'cy']); o.fin = document.getElementById('lfin').getAttribute('d');
    o.curve = document.getElementById('lcurve').getAttribute('d').slice(1).split('L').map(function (q) { return q.split(',').map(Number); });
    o.warn = !!document.querySelector('#liveeq .warn');
    return o;
  }, set);
}
/** First number in a printed text (true minus read as a minus, commas dropped). */
function n1(s) { const m = s.replace(/−/g, '-').replace(/,(?=\d{3})/g, '').match(/-?[0-9]+(\.[0-9]+)?/); return m ? +m[0] : NaN; }
/** One lab setting (Ω, µF, V, V, A, ms) against the stepped circuit; the constants are read back off the stepped run. */
async function labCheck(page, R, C, A, V, I, T, tag) {
  const mi = function (s) { return s.replace(/−/g, '-').replace(/,(?=\d{3})/g, ''); }, t = await labRead(page, [R, C, A, V, I, T]), at = tag + ' lab ' + [R, C, A, V, I, T];
  const L = 0.01, Cf = C * 1e-6, r = ser(R, L, Cf, A, V, I, 5e-3, 10000), a = R / (2 * L), w2 = 1 / (L * Cf), edge = a * a - w2;
  const kind = Math.abs(edge) <= 2e-9 * w2 ? 'critically damped' : edge > 0 ? 'overdamped' : 'underdamped';
  ok(t.vR === R + ' Ω' && t.vC === C + ' µF' && t.vS === A + ' V' && mi(t.vV) === V + ' V' && Math.abs(n1(t.vI) - I) < 5e-4 && Math.abs(n1(t.vT) - T) < 0.005, at + ' settings shown ' + [t.vR, t.vC, t.vS, t.vV, t.vI, t.vT]);
  ok(Math.abs(n1(t.oa) - a) <= 0.5 && Math.abs(n1(t.ow) - Math.sqrt(w2)) <= 0.501 && t.ocase === kind, at + ' α, ω0, case ' + [t.oa, t.ow, t.ocase] + ' want ' + kind);
  /* roots: each must make s² + 2αs + ω0² zero (real and imaginary parts), to the printed whole number */
  const nums = mi(t.oroots).match(/-?\d+/g).map(Number);
  if (kind === 'underdamped') ok(/ ± j/.test(t.oroots) && Math.abs(nums[0] + a) <= 0.5 && Math.abs(nums[1] * nums[1] + a * a - w2) <= 2 * nums[1] * 0.51 + 1, at + ' roots ' + t.oroots);
  else if (kind === 'overdamped') ok(nums.length === 2 && nums.every(function (s) { return Math.abs(s * s + 2 * a * s + w2) <= Math.abs(2 * s + 2 * a) * 0.51 + 1; }), at + ' roots ' + t.oroots);
  else ok(/ twice$/.test(t.oroots) && Math.abs(nums[0] + a) <= 0.5, at + ' roots ' + t.oroots);
  /* the constants, read off the stepped run: value and slope at t = 0 of the natural part, then the case's own form */
  const y0 = V - A, d0 = I / Cf, A1 = n1(t.oA1), A2 = n1(mi(t.oA2));
  let A1w, A2w;
  if (kind === 'overdamped') { const p = -a + Math.sqrt(edge), q = -a - Math.sqrt(edge); A1w = (d0 - q * y0) / (p - q); A2w = y0 - A1w; }
  else if (kind === 'critically damped') { A1w = y0; A2w = d0 + a * y0; }
  else { A1w = y0; A2w = (d0 + a * y0) / Math.sqrt(-edge); }
  ok(Math.abs(A1 - A1w) <= 6e-4 && Math.abs(A2 - A2w) <= (kind === 'critically damped' ? 0.5 : 6e-4), at + ' A1, A2 ' + [t.oA1, t.oA2] + ' want ' + [A1w, A2w]);
  ok(Math.abs(n1(t.ov) - r.v(T * 1e-3)) <= 6e-4, at + ' v at your time ' + t.ov + ' want ' + r.v(T * 1e-3));
  /* the live equation: signs written once, no zero terms ("0 +", "+ −", "0t", "0.000e…") */
  ok(!/[+−] [+−]|= 0(\.0+)? [+−]| 0(\.000)?(e|t| cos| sin)|\(0(\.000)? /.test(t.liveeq), at + ' live equation tidy: ' + t.liveeq);
  let big = Math.abs(A); r.all.forEach(function (s, k) { if (k % 20 === 0) big = Math.max(big, Math.abs(s[0])); });
  const tp = [5, 10, 20, 40].find(function (x) { return big <= x * 1.001; }) || 40, Y = function (u) { return 210 - Math.max(-tp, Math.min(tp, u)) * 170 / tp; };
  const near = function (p, q, d) { return p.every(function (x, k) { return Math.abs(x - q[k]) < (d || 0.08); }); };
  ok(['ly0', 'ly1', 'ly2', 'ly3'].map(function (k) { return +mi(t[k]); }).join() === [-tp, -tp / 2, tp / 2, tp].join(), at + ' axis ' + [t.ly0, t.ly3] + ' for ' + big);
  ok(t.warn === (big > tp * 1.001), at + ' cut-off warning ' + t.warn + ' for ' + big);
  ok(near(t.at, [400 + 52 * T, Y(r.v(T * 1e-3))]), at + ' your-time dot ' + t.at);
  ok(t.fin === 'M400,' + Y(A).toFixed(1) + ' H660', at + ' final value line ' + t.fin);
  ok(t.curve.length === 501 && t.curve.every(function (p, k) { return near(p, [400 + 52 * 5 * k / 500, Y(r.all[20 * k][0])]); }), at + ' curve');
  /* root dots: each must make s² + 2αs + ω0² zero, to the 0.1 px the page prints (0.05 px is 1.7 per second) */
  const rr = function (p) { return [(p[0] - 330) / 0.029, (180 - p[1]) / 0.029]; }, q1 = rr(t.r1), q2 = rr(t.r2);
  const res = function (q) { const re = q[0] * q[0] - q[1] * q[1] + 2 * a * q[0] + w2, im = 2 * q[0] * q[1] + 2 * a * q[1]; return Math.hypot(re, im) <= 2.5 * Math.hypot(2 * (q[0] + a), 2 * q[1]) + 20; };
  ok(res(q1) && res(q2) && q1[1] >= q2[1] && Math.min(q1[0], q2[0]) >= -10000, at + ' root dots ' + t.r1 + ' ' + t.r2);
  ok(!/NaN|Infinity|undefined|[−-]0(\.0+)? /.test(JSON.stringify(t)), at + ' bad number');
}
/** Slides' numbers, every plotted curve, buttons, moving parts, the questions, exit ticket, experiment 4 and the worksheet. */
async function deepChecks(page, ctx, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/[\u200b\u00a0]/g, ' ').replace(/ +/g, ' '); }); return o; });
  const has = function (id, s) { ok(txt[id].indexOf(s) >= 0, tag + ' ' + id + ' shows "' + s + '"'); };
  const L = 0.01, C = 25e-6, S = function (R, A, V0, I0, T) { return ser(R, L, C, A, V0, I0, T || 5e-3, 20000); };
  const o100 = S(100, 0, 3, 0.15), c40 = S(40, 0, 3, 0.15), u8 = S(8, 0, 3, 0.15), o50 = S(50, 0, 3, 0.15), c40s = S(40, 12, 3, 0.15), w7 = S(40, 12, 3, 0.1, 3e-3, 30000);
  /* slide 2: the roots read off the stepped 100 Ω run (late and early decay) */
  const late = Math.log(o100.i(3e-3) / o100.i(4e-3)) / 1e-3; has('roots', 's1 = −417'); has('roots', 's2 = −9583'); ok(shows(417, late, 0), 'slide 2 slow root by hand ' + late);
  /* slide 3: the 8 Ω ring, peak to peak */
  const pk = []; u8.all.forEach(function (s, k) { if (k > 0 && k < u8.all.length - 1 && s[0] > u8.all[k - 1][0] && s[0] >= u8.all[k + 1][0]) pk.push(k * u8.h); });
  const Tr = pk[1] - pk[0]; has('complex', 'T = 2π/ωd = 3.21 ms'); has('cases', '8 Ω: s = −400 ± j1960'); ok(shows(3.21, Tr * 1e3, 2) && shows(1960, 2 * Math.PI / Tr, -1), 'slide 5 period by hand ' + Tr);
  has('complex', '1/α = 2.5 ms: 36.8 %');
  /* slide 4: the peak of the critically damped run */
  const p4 = top(c40, 0, 1); has('equal', '3.64 V at 0.25 ms'); ok(shows(3.64, p4[0], 2) && shows(0.25, p4[1] * 1e3, 2), 'slide 4 peak by hand ' + p4);
  /* slide 6: constants read off the 50 Ω run: v(t) − 6e^{−1000t} + 3e^{−4000t} stays zero */
  ok(o50.all.every(function (s, k) { const t = k * o50.h; return Math.abs(s[0] - 6 * Math.exp(-1000 * t) + 3 * Math.exp(-4000 * t)) < 1e-6; }), 'slide 6 overdamped constants 6 and −3 by hand');
  ok(c40.all.every(function (s, k) { const t = k * c40.h; return Math.abs(s[0] - (3 + 12000 * t) * Math.exp(-2000 * t)) < 1e-6; }), 'slide 4 and 6 critical constants 3 and 12,000 by hand');
  /* slide 7: answer, current peak, KVL at the start */
  const i7 = top(w7, 1, 1); has('worked', '0.171 A at 0.357 ms'); has('worked', 'KVL at the start: 4 + 5 + 3 = 12 V'); has('worked', 'C(A2−αA1)=0.1 A'); has('worked', '−CαA2=700 A/s');
  ok(shows(0.171, i7[0], 3) && shows(0.357, i7[1] * 1e3, 3) && w7.all.every(function (s, k) { const t = k * w7.h; return Math.abs(s[0] - 12 + (9 + 14000 * t) * Math.exp(-2000 * t)) < 1e-6; }) && top(w7, 0, 1)[0] <= 12, 'slide 7 by hand ' + i7);
  ok(Math.abs(L * (w7.i(w7.h) - w7.i(0)) / w7.h - 5) < 0.01, 'slide 7: L di/dt(0) = 5 V by hand');
  /* plotted curves: every point of each drawn curve against the stepped circuit, in the axes' own scale */
  const cv = await page.evaluate(function () {
    return Array.prototype.map.call(document.querySelectorAll('#f2 path.s-pur.w4, #f3 path.s-blue.w4, #fb path.s-blue.w4, #f5 path.s-blue.w4, #f6 path.s-blue.w4, #f7 path.w4'), function (p) { return [p.closest('svg').id, p.getAttribute('d')]; })
      .filter(function (q) { return q[1] && q[1].length > 400; }).map(function (q) { return [q[0], q[1].slice(1).split(' L').map(function (r) { return r.split(',').map(Number); })]; });
  });
  const v3 = function (r) { return function (x) { return 312 - (r.v((x - 384) / 44000) + 3) * 32.25; }; };
  const v4 = function (r, b, s) { return function (x) { return b - s * r.v((x - 392) / 88000); }; };
  const want = [['f2', function (x) { return 286 - 400 * o100.i((x - 384) / 1.1e5); }], null, null,
    ['f3', v3(o100)], ['f3', v3(c40)], ['f3', v3(u8)],
    ['fb', v4(S(40, 0, 3, -0.15), 312, 63)], ['fb', null], ['fb', null], ['fb', v4(c40, 312, 15.5)], ['fb', v4(c40, 312, 63)], ['fb', v4(c40, 312, 63)], ['fb', function (x) { return 312 - 63 * 3 * Math.exp(-2000 * (x - 392) / 88000); }],
    ['f5', v3(u8)], ['f5', function (x) { return 200 - 27 * u8.v((x - 70) / 110000); }],
    ['f6', v3(o50)], ['f6', v3(c40)], ['f6', v3(u8)], ['f6', v4(c40s, 312, 20)],
    ['f7', v4(w7, 182, 10)], ['f7', function (x) { return 312 - 500 * w7.i((x - 392) / 88000); }]];
  ok(cv.length === want.length, tag + ' plotted curves found ' + cv.length + ' want ' + want.length + ': ' + cv.map(function (c) { return c[0]; }).join(' '));
  cv.forEach(function (c, k) {
    const w = want[k];
    if (!w || !w[1]) return;
    const off = Math.max.apply(null, c[1].map(function (q) { return Math.abs(q[1] - w[1](q[0])); }));
    ok(c[0] === w[0] && off < 0.6 && c[1].length > 50, tag + ' curve ' + k + ' (' + c[0] + ') off by ' + off.toFixed(2) + ' px');
  });
  /* buttons */
  const b = await page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, r = [];
    r.push(g('preAns').hidden); g('preBtn').click(); r.push(g('preAns').hidden);
    g('modelbtn').click(); r.push(getComputedStyle(g('model')).display); g('modelbtn').click(); r.push(getComputedStyle(g('model')).display);
    return r;
  });
  ok(b.join() === 'true,false,block,none', tag + ' buttons ' + b);
  /* slide 4's moving parts: markers on their curves, the roots on the polynomial, the charge moves, a stage restarts, Freeze stops */
  const s4 = function () { return page.evaluate(function () { const g = function (q, ks) { return Array.prototype.map.call(document.querySelectorAll(q), function (e) { return ks.map(function (k) { return +e.getAttribute(k); }); }); };
    return { dots: g('#fb .cdot', ['cx', 'cy']), mv: g('#fb circle.mv', ['cx', 'cy']), poles: Array.prototype.map.call(document.querySelectorAll('#fb g.pole'), function (e) { return e.getAttribute('transform'); }), R: document.getElementById('poleR').textContent }; }); };
  await goStage(page, 's4', 0);
  const m1 = await s4(); await page.waitForTimeout(800); const m2 = await s4();
  ok(m1.dots.length > 5 && JSON.stringify(m1.dots) !== JSON.stringify(m2.dots), tag + ' slide 4 charge moves');
  const Rn = n1(m2.R), px = m2.poles.map(function (p) { return (+p.match(/translate\(([-0-9.]+)/)[1] - 656) * 5000 / 264; }), aR = Rn / 0.02;
  ok(Rn < 50 && Rn >= 40 && px.every(function (s) { return Math.abs(s * s + 2 * aR * s + 4e6) <= Math.abs(2 * s + 2 * aR) * 4 + 2e4; }), tag + ' slide 4 roots on the polynomial at ' + m2.R + ': ' + px);
  for (const st of [[1, 'b0', 312, 63, S(40, 0, 3, -0.15)], [4, null], [5, 'b6', 312, 63, c40], [6, 'b6', 312, 63, c40]]) {
    await goStage(page, 's4', st[0]); await page.waitForTimeout(400);
    if (!st[1]) {
      const mv = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#fb circle.mv'), function (e) { return e.closest('.off') ? null : [e.dataset.f, +e.getAttribute('cx'), +e.getAttribute('cy')]; }).filter(Boolean); });
      const want3 = { b1: function (x) { const t = (x - 392) / 88000; return 112 - (3 + 12000 * t) * 1.55; }, b2: function (x) { return 212 - Math.exp(-2000 * (x - 392) / 88000) * 62; }, b3: function (x) { return 312 - c40.v((x - 392) / 88000) * 15.5; } };
      ok(mv.length === 3 && mv.every(function (q) { return Math.abs(q[2] - want3[q[0]](q[1])) < 0.6; }), tag + ' slide 4 stage 5 markers on their curves ' + JSON.stringify(mv));
      continue;
    }
    const mv = await page.evaluate(function (f) { const e = Array.prototype.filter.call(document.querySelectorAll('#fb circle.mv[data-f="' + f + '"]'), function (c) { return !c.closest('.off'); })[0]; return [+e.getAttribute('cx'), +e.getAttribute('cy')]; }, st[1]);
    const wantY = st[1] === 'b0' ? 312 - 63 * 3 * Math.exp(-2000 * (mv[0] - 392) / 88000) : st[2] - st[3] * st[4].v((mv[0] - 392) / 88000);
    ok(Math.abs(mv[1] - wantY) < 0.6, tag + ' slide 4 marker ' + st[1] + ' on its curve ' + mv + ' want y ' + wantY.toFixed(1));
  }
  /* slide 5: the two arrows equal in length, opposite in angle, tip to tail, sum on the real axis and on the curve */
  await goStage(page, 's5', 1); await page.waitForTimeout(900);
  const ar = await page.evaluate(function () { const g = function (id) { const e = document.getElementById(id); return ['x1', 'y1', 'x2', 'y2'].map(function (k) { return +e.getAttribute(k); }); };
    return { a: g('s5a'), b: g('s5b'), s: g('s5sum'), t: document.getElementById('s5t').textContent, chk: document.getElementById('s5chk').textContent, bad: document.getElementById('s5chk').classList.contains('bad'), c5: (function () { const e = document.querySelector('circle.mv[data-f="c5"]'); return [+e.getAttribute('cx'), +e.getAttribute('cy')]; })() }; });
  const la = Math.hypot(ar.a[2] - ar.a[0], ar.a[3] - ar.a[1]), lb = Math.hypot(ar.b[2] - ar.b[0], ar.b[3] - ar.b[1]);
  const tms = n1(ar.t), vt = u8.v(tms * 1e-3);
  ok(Math.abs(la - lb) < 0.15 && Math.abs(ar.b[0] - ar.a[2]) < 0.01 && Math.abs(ar.b[1] - ar.a[3]) < 0.01 && Math.abs(ar.b[3] - 176) < 0.15 && Math.abs((ar.a[3] - 176) + (ar.b[3] - ar.a[3])) < 0.15, tag + ' slide 5 arrows tip to tail, equal, sum on the real axis ' + JSON.stringify(ar));
  ok(Math.abs((ar.s[2] - 190) / 30 - vt) < 0.035 && !ar.bad && /checked/.test(ar.chk) && tms > 0, tag + ' slide 5 the sum is the voltage at ' + ar.t + ': ' + ((ar.s[2] - 190) / 30).toFixed(3) + ' want ' + vt.toFixed(3));
  ok(Math.abs(ar.c5[1] - (312 - (u8.v((ar.c5[0] - 384) / 44000) + 3) * 32.25)) < 0.8, tag + ' slide 5 marker on its curve ' + ar.c5);
  /* a new stage starts the motion again; Freeze stops it */
  await goStage(page, 's4', 1); const r1 = await page.evaluate(function () { const e = Array.prototype.filter.call(document.querySelectorAll('#fb circle.mv[data-f="b0"]'), function (c) { return !c.closest('.off'); })[0]; return +e.getAttribute('cx'); });
  await page.evaluate(function () { const b = document.querySelector('[data-p="s4"]'); b.querySelector('.ctl .b').click(); b.querySelector('.ctl .n').click(); });
  const r2 = await page.evaluate(function () { return +document.querySelector('#fb circle.mv[data-f="b0"]').getAttribute('cx'); });
  ok(r2 < r1 && r2 < 400, tag + ' a new stage starts the motion again ' + r1 + ' → ' + r2);
  await page.click('#motion'); const z1 = JSON.stringify(await s4()); await page.waitForTimeout(300); const z2 = JSON.stringify(await s4());
  ok(z1 === z2 && await page.getAttribute('#motion', 'aria-pressed') === 'true', tag + ' Freeze dots stops them'); await page.click('#motion');
  /* slide 4's Your turn: the response drawn for each start is the stepped 40 Ω circuit; the messages */
  const tb = async function (V0, I0) { return page.evaluate(function (a) { const g = function (id) { return document.getElementById(id); };
    g('bV').value = a[0]; g('bV').dispatchEvent(new Event('input')); g('bI').value = a[1]; g('bI').dispatchEvent(new Event('input'));
    return { out: g('bOut').textContent, v: g('bVv').textContent, i: g('bIv').textContent, d: g('lb2').getAttribute('d').slice(1).split('L').map(function (q) { return q.split(',').map(Number); }) }; }, [V0, I0]); };
  for (const c of [[4, -0.5], [3, -0.15], [0, 0], [-2, 0.3], [1, 0.1]]) {
    const r = await tb(c[0], c[1]), run4 = S(40, 0, c[0], c[1], 3e-3), A2 = Math.round(c[1] / C + 2000 * c[0]), tz = A2 ? -c[0] / A2 : -1;
    const offB = Math.max.apply(null, r.d.map(function (q) { return Math.abs(q[1] - (122.5 - run4.v((q[0] - 400) / 264 * 3e-3) * 82.5 / 8)); }));
    const msg = !c[0] && !A2 ? 'No energy at the start' : !A2 ? 'A2 = 0. For this one start' : tz > 0 ? 'crosses zero once, at ' + (tz * 1e3).toFixed(2) + ' ms' : 'never crosses zero';
    ok(r.d.length === 151 && offB < 0.6 && r.out.indexOf(msg) >= 0 && r.v === c[0].toFixed(1).replace('-', '−') + ' V', tag + ' slide 4 your turn ' + c + ': off ' + offB.toFixed(2) + ' px, "' + r.out + '"');
  }
  /* the questions on slides 1, 2, 5 and 6 */
  const q = await page.evaluate(function () {
    const r = [];
    ['s1q', 's2q'].forEach(function (id) { document.querySelector('#' + id + ' .opts button:not([data-ok])').click(); r.push(document.querySelector('#' + id + ' .fb').textContent.slice(0, 12)); document.querySelector('#' + id + ' [data-ok]').click(); r.push(document.querySelector('#' + id + ' .fb').textContent.slice(0, 8)); });
    return r;
  });
  ok(q[0].indexOf('✗') === 0 && q[1].indexOf('✓') === 0 && q[2].indexOf('✗') === 0 && q[3].indexOf('✓') === 0, tag + ' slide 1 and 2 questions ' + q.join('|'));
  const yt = async function (host, vals) { return page.evaluate(function (a) { const ins = document.querySelectorAll('#' + a[0] + ' input'); a[1].forEach(function (v, k) { ins[k].value = v; }); document.querySelector('#' + a[0] + ' button.pri').click(); return document.querySelector('#' + a[0] + ' .fb').textContent; }, [host, vals]); };
  ok(/^Right/.test(await yt('yt5', ['6', '−8'])) && /sign/.test(await yt('yt5', ['6', '8'])) && /Enter a number/.test(await yt('yt5', ['', 'x'])), tag + ' slide 5 your turn');
  ok(/^Right/.test(await yt('yt6', ['500'])) && /Divide/.test(await yt('yt6', ['0.05'])), tag + ' slide 6 your turn');
  /* exit ticket: 280, 100, 5000, 960, each recomputed here by stepping L = 50 mH, C = 20 µF */
  const xr = ser(100, 0.05, 20e-6, 0, 5, 0, 2e-3, 20000), x4 = ser(28, 0.05, 20e-6, 0, 1, 0, 20e-3, 40000);
  const xpk = []; x4.all.forEach(function (s, k) { if (k > 0 && k < x4.all.length - 1 && s[0] > x4.all[k - 1][0] && s[0] >= x4.all[k + 1][0]) xpk.push(k * x4.h); });
  ok(xr.all.every(function (s, k) { const t = k * xr.h; return Math.abs(s[0] - (5 + 5000 * t) * Math.exp(-1000 * t)) < 1e-6; }) && Math.abs(2 * Math.PI / (xpk[1] - xpk[0]) - 960) < 2, 'exit ticket by hand: A2 = 5000, ωd = ' + 2 * Math.PI / (xpk[1] - xpk[0]));
  const ticket = async function (v) { return page.evaluate(function (v) { const qq = document.querySelectorAll('.exit [data-ans]'); v.forEach(function (x, k) { qq[k].value = x; }); document.getElementById('exitchk').click(); return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }).join('|')]; }, v); };
  ok((await ticket(['280', '100', '5000', '960']))[0] === '4 of 4 right.', 'exit ticket right');
  const w = await ticket(['560', '50', '−5000', '']);
  ok(w[0] === '0 of 4 right.' && w[1] === ' ✗ try again (slide 2)| ✗ try again (slide 3)| ✗ try again (slide 4 and 6)| ✗ enter a number', 'exit ticket wrong ' + w);
  /* experiment 4, recomputed by stepping */
  const e4 = S(50, 10, 1, 0.075, 2e-3);
  ok(shows(5.990, e4.v(1e-3), 3) && e4.all.every(function (s, k) { const t = k * e4.h; return Math.abs(s[0] - 10 + 11 * Math.exp(-1000 * t) - 2 * Math.exp(-4000 * t)) < 1e-6; }), 'experiment 4 by hand ' + e4.v(1e-3));
  const ex = async function (v) { return page.evaluate(function (v) { v.forEach(function (x, k) { const e = document.getElementById('y' + (k + 1)); e.value = x; e.dispatchEvent(new Event('input')); }); document.getElementById('ychk').click(); return document.getElementById('yres').textContent; }, v); };
  ok(await ex(['−1000', '-4000', '-11', '2', '5.99']) === '✓ All five right.' && await ex(['-1000', '-4000', '11', '2', '6.5']) === 'Check A₁, the voltage at 1 ms again.' && await ex(['', '', '', '', '']) === 'Not yet. Start with α and ω₀, then the roots.', 'experiment 4 messages');
  /* the roots either way round, each A with its own root; 1 %: 6.0 V counts, 6.1 V does not */
  const e4s = await ex(['-4000', '-1000', '2', '-11', '6.0']), e4t = await ex(['-1000', '-4000', '-11', '2', '6.1']), e4m = await ex(['-4000', '-1000', '-11', '2', '5.99']);
  ok(e4s === '✓ All five right.' && e4t === 'Check the voltage at 1 ms again.' && e4m === 'Check s₁, s₂ again.', 'experiment 4: order and tolerance ' + [e4s, e4t, e4m]);
  ok(txt.experiments.indexOf('1323') < 0 && txt.experiments.indexOf('1200 and 1600') < 0 && txt.experiments.indexOf('−0.2 A') < 0, tag + ' experiments 1 to 3 print no answers');
  /* experiment 2 and 3 by hand */
  const e2 = S(40, 0, 4, -0.2); ok(e2.all.every(function (s, k) { return Math.abs(s[0] - 4 * Math.exp(-2000 * k * e2.h)) < 1e-6; }), 'experiment 2: −0.2 A leaves one exponential, by hand');
  has('experiments', 'Name the roots either way round'); has('experiments', 'For a double root type the same number in both boxes');
  /* the switch: the loop is closed before t = 0 wherever a start current is used with a source */
  has('worked', 'a different start from slide 6: 3 V and 0.1 A'); has('start', 'the loop is never open and the inductor current carries on');
  has('lab', 'the loop is never open'); has('experiments', 'the loop is never open'); has('worked', 'still ringing from an earlier event');
  has('experiments', 'two-position switch'); has('lab', 'two-position switch'); has('start', 'α=12RC'); ok(txt.start.indexOf('For this circuit α') < 0, tag + ' slide 6 Your turn gives no α it does not need'); has('summary', 'parallel');
  /* every stage: the current side-panel step is on screen beside the figure when the figure's top is at the top of the view */
  for (const pl of PLAYERS) for (let k = 0; k < pl[2]; k++) {
    await goStage(page, pl[0], k);
    const g = await page.evaluate(function (a) {
      const b = document.querySelector('[data-p="' + a + '"]'), f = b.querySelector('.fig'), nav = document.querySelector('nav');
      window.scrollTo(0, window.scrollY + f.getBoundingClientRect().top - (nav && getComputedStyle(nav).position !== 'static' ? nav.offsetHeight : 0) - 4);
      const r = b.querySelector('.row.now').getBoundingClientRect();
      return [r.bottom, window.innerHeight, b.querySelectorAll('.row.past:not(.open) small').length === b.querySelectorAll('.row.past').length];
    }, pl[0]);
    ok(g[0] <= g[1] && g[2], tag + ' ' + pl[1] + ' stage ' + (k + 1) + ': current step on screen beside the figure (bottom ' + Math.round(g[0]) + ' of ' + g[1] + ')');
  }
  /* worksheet */
  const n = await page.evaluate(function () { const qq = document.querySelectorAll('#experiments [data-k]'); qq.forEach(function (e, k) { e.value = e.type === 'date' ? '2026-12-29' : 'v' + k; e.dispatchEvent(new Event('input')); }); return qq.length; });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  const file = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'C26b_worksheet.txt' && file.indexOf('Solving the Second-Order Differential Equation ' + VERSION) > 0 && /Date: 2026-12-29/.test(file), 'export file name and heading');
  for (let k = 0; k < n; k++) if (k !== 2) ok(new RegExp('v' + k + '(\\s|$)').test(file), 'export holds box ' + k);
  /* Loading the lecture again: each load is a new page whose localStorage is set by an init script before the lecture's own
     script runs, so the test does not depend on when Chromium passes a write from one page or process to the next. */
  const KEY = 'ece2003-C26b-worksheet', stored = await page.evaluate(function (k) { return localStorage.getItem(k); }, KEY), e2s = [];
  const fresh = async function (val) {
    const q = await ctx.newPage(); q.on('pageerror', function (e) { e2s.push(String(e)); });
    await q.addInitScript(function (a) { try { localStorage.setItem(a[0], a[1]); } catch (e) { /* none */ } }, [KEY, val]);
    await q.goto(URL_); await q.waitForTimeout(300); return q;
  };
  ok(!!stored && JSON.parse(stored).name === 'v0', 'worksheet stored in this browser');
  const q0 = await fresh(stored);
  const rs = await q0.evaluate(function () { return [document.querySelector('[data-k="name"]').value, document.querySelector('[data-k="date"]').value, document.getElementById('wsnote').textContent]; });
  ok(rs[0] === 'v0' && rs[1] === '2026-12-29', 'worksheet restored ' + JSON.stringify(rs)); await q0.close();
  for (const bad of ['{', '[1]', '{"nope":"x"}', '{"e1":3}', '{"date":"soon"}', '{"constructor":"x"}']) {
    const q = await fresh(bad);
    const bs = await q.evaluate(function () { return [document.getElementById('wsnote').textContent, document.querySelector('[data-k="e1"]').value]; });
    ok(/were not loaded/.test(bs[0]) && bs[1] === '', tag + ' bad store refused ' + bad + ' ' + JSON.stringify(bs)); await q.close();
  }
  ok(!e2s.length, 'reloaded pages: errors ' + e2s.join(' | '));
  ok(await page.evaluate(function () { const k = []; for (let j = 0; j < localStorage.length; j++) k.push(localStorage.key(j)); return k.every(function (x) { return x === 'ece2003-C26b-worksheet' || x === 'ece2003-theme'; }); }), 'localStorage: only this lecture\'s keys');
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
      return { bad: bad, now: now, rowsOn: rowsOn, rowsTot: sec.querySelectorAll('.row.st, ol.check li.st').length, rowsDue: Array.prototype.filter.call(sec.querySelectorAll('.row.st, ol.check li.st'), function (e) { return +e.dataset.s <= k + 1; }).length, rowAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length,
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.now.length === v.rowAt && v.now.every(function (x) { return x === k + 1; }), tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === v.rowsDue && v.rowsOn > k, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    ok(v.txt === NOTES[pi][k], tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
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
  await page.goto(URL_);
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
    await page.goto(URL_);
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
  ok(html.indexOf('<meta name="version" content="' + VERSION + '">') > 0 && html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'meta version and title');
  ok(/\n {2}Version: v1\.0\.2\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/Week_12[\\/]C26b_Solving_the_Second_Order_Differential_Equation_v1\.0\.2\.html$/.test(FILE) || DRAFT, 'file name version and week folder');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  if (DRAFT) warns.push('draft build: clip count and narration runs left out'); else ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'forty-six embedded clips');
  ok(/en-GB-RyanNeural, rate -4 %/.test(html), 'header names the voice');
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const lineTable = {}, VS = VIEWS.concat([{ w: 390, h: 844, z: 'phone' }]);
  for (const theme of ['light', 'dark']) for (const vw of VS) {
    if (vw.z === 'phone' && theme === 'dark') continue;
    if (ONLY && ONLY !== theme + '-' + vw.w) continue;
    const tag = theme + ' ' + vw.z, ctx = await browser.newContext({ viewport: { width: vw.w, height: vw.h }, acceptDownloads: true });
    await ctx.addInitScript(function (t) { try { localStorage.setItem('ece2003-theme', t); } catch (e) { /* none */ } }, theme);
    const page = await ctx.newPage(), errs = [], net = [];
    page.on('console', function (m) { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', function (e) { errs.push(String(e)); });
    page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) net.push(r.url()); });
    await page.goto(URL_); await page.waitForTimeout(300);
    ok(await page.evaluate(function (a) { return document.documentElement.dataset.theme === a[0] && document.getElementById('badge').textContent === a[1] && document.getElementById('ver').textContent.indexOf(a[1]) === 0; }, [theme, VERSION]), tag + ': theme, badge and footer');
    if (SHOTS) await page.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_header.png' });
    for (let pi = 0; pi < PLAYERS.length; pi++) {
      const pl = PLAYERS[pi];
      (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme, pi)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
      if (SHOTS) await (await page.$('#' + pl[1])).screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' });
    }
    await page.evaluate(function () { ['preBtn', 'exitchk', 'ychk', 'yhint', 'ysol', 'modelbtn'].forEach(function (id) { document.getElementById(id).click(); }); document.querySelectorAll('details').forEach(function (d) { d.open = true; }); });
    if (SHOTS) for (const id of ['summary', 'lab', 'experiments']) await (await page.$('#' + id)).screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' sideways scroll, all open');
    a.contrast.concat(a.clipped, a.overlap).forEach(function (c) { ok(false, tag + ' page, all open: ' + c); });
    ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
    await page.reload(); await page.waitForTimeout(STAGE_WAIT + 200);
    for (const c of [[100, 25, 0, 3, 0.15, 1], [40, 25, 0, 3, 0.15, 0.25], [8, 25, 0, 3, 0.15, 2.5], [4, 5, 12, -12, 0.2, 5], [4, 5, 0, 12, -0.2, 0], [100, 50, 12, -12, -0.2, 5], [100, 5, 0, 12, 0.2, 0.05], [4, 50, 12, 12, 0.2, 3], [40, 25, 0, 4, -0.2, 1], [50, 25, 10, 1, 0.075, 1], [24, 25, 0, 3, 0.15, 4], [30, 25, 0, 3, 0.15, 2]]) {
      await labCheck(page, c[0], c[1], c[2], c[3], c[4], c[5], tag);
      (await page.evaluate(svgBounds, '#lab')).forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC])).overlap.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(figAudit, ['#lab', LABEL_INSET])).onLine.forEach(function (q) { if (!/ltrail$/.test(q)) ok(false, tag + ' lab ' + c + ' ' + q); });   /* the roots' path is a history drawn under the haloed labels */
    }
    if (theme === 'light' && vw.w === 1366) {
      for (let k = 0; k <= 100; k += 4) await labCheck(page, 40, 25, 0, 3, 0.15, 0.05 * k, tag);
      for (let R = 4; R <= 100; R += 2) await labCheck(page, R, 25, 0, 3, 0.15, 1, tag);
      for (let C = 5; C <= 50; C += 5) await labCheck(page, 40, C, 12, 0, 0, 1, tag);
      for (let k = -8; k <= 8; k++) await labCheck(page, 20, 10, 6, 0, 0.025 * k, 0.5, tag);
      const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
      for (let j = 0; j < SWEEP_N; j++) await labCheck(page, 2 * rnd(2, 50), 5 * rnd(1, 10), rnd(0, 12), rnd(-12, 12), 0.025 * rnd(-8, 8), 0.05 * rnd(0, 100), tag + ' random');
      await deepChecks(page, ctx, tag);
    }
    ok(!errs.length, tag + ': console errors ' + errs.join(' | ')); ok(!net.length, tag + ': network requests ' + net.join(' '));
    await ctx.close();
  }
  if (!DRAFT && (!ONLY || ONLY === 'fake')) await narrationFake(browser);
  const real = DRAFT || process.env.NO_REAL_CLIPS || (ONLY && ONLY !== 'real') ? ['skipped'] : await narrationReal(browser);
  await browser.close();
  console.log('Real clips played (s): ' + real.join(' | '));
  if (process.env.LINES) Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();
