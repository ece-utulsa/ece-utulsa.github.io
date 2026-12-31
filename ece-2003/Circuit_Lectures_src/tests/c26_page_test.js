/* Developer test of C26 Second-Order RLC Circuits v1.0.7 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c26_page_test.js <absolute path to the built C26 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark, and once at phone width (390 px): no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts, ringed rows, pressed chip,
   the caption the stage's note word for word) with no clipped box, no SVG text outside its figure, no overlapping labels,
   text contrast ≥ 4.5:1, no label on an arrow or a line, and every figure line in its colour and width. Then: the version
   in four places, the predict and "Show me the mistake" buttons, the moving parts (the charge, the energy bars and the
   markers agree with one circuit at one time, start again with a stage, and stop on Freeze dots), the slides' numbers and
   every plotted curve against the circuits stepped through time by this test (Runge-Kutta on KVL and KCL; no exponential,
   root or damping formula used), the lab (slider ends, the edge of critical damping, sweeps and 200 random settings, on the
   printed text, the marks and the curve), the exit ticket (500, 5000, −200, 800), experiment 4 (1000 rad/s, 200 Ω, 2.642 V),
   the worksheet (stored, restored, bad stores refused, Export's file), theme. Narration: every player played through with
   stand-in clips on a fake clock, and once more with the real clips in real time (left out when NO_REAL_CLIPS is set).
   ONLY=light-1366 (or another theme-width), fake or real runs that part alone, so the parts can run side by side.
   The audits are C25's (c25_page_test.js). */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], SHOTS = process.argv[3] || null, ONLY = process.env.ONLY || '', URL_ = pathToFileURL(FILE).href;
const VERSION = 'v1.0.12';
const TITLE = 'Second-Order RLC Circuits';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C26_SecondOrder', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'series', 5], ['s3', 'solve', 5], ['s4', 'cases', 5], ['s5', 'ringing', 5], ['s6', 'constants', 5], ['s7', 'parallel', 5], ['s8', 'step', 5], ['s9', 'damping', 5], ['s10', 'process', 5], ['s11', 'worked-series', 6], ['s12', 'worked-parallel', 6]];
const N_CLIPS = 66;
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
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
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
/** Set the lab's sliders and read every printed value, the marks and the curve. */
async function labRead(page, set) {
  return page.evaluate(function (a) {
    ['sR', 'sC', 'sS', 'sV', 'sI', 'sT'].forEach(function (id, j) { const e = document.getElementById(id); e.value = a[j]; e.dispatchEvent(new Event('input')); });
    const o = {};
    ['vR', 'vC', 'vS', 'vV', 'vI', 'vT', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'osl', 'osr', 'ay0', 'ay1', 'ay2', 'ay3', 'ay4', 'liveeq'].forEach(function (id) { o[id] = document.getElementById(id).textContent; });
    const g = function (id, ks) { return ks.map(function (k) { return +document.getElementById(id).getAttribute(k); }); };
    o.at = g('gp', ['cx', 'cy']); o.gf = g('gf', ['x1', 'y1', 'x2', 'y2']);
    o.curve = document.getElementById('gc').getAttribute('d').slice(1).split('L').map(function (q) { return q.split(',').map(Number); });
    return o;
  }, set);
}
/** First number in a printed text (true minus read as a minus). */
function n1(s) { const m = s.replace(/−/g, '-').match(/-?[0-9]+(\.[0-9]+)?/); return m ? +m[0] : NaN; }
/** One lab setting (Ω, µF, V, V, mA, µs) against the stepped circuit. */
async function labCheck(page, R, C, A, V, I, T, tag) {
  const mi = function (s) { return s.replace(/−/g, '-').replace(/,(?=\d{3})/g, ''); }, t = await labRead(page, [R, C, A, V, I, T]), at = tag + ' lab ' + [R, C, A, V, I, T];
  const r = ser(R, 1e-3, C * 1e-6, A, V, I / 1000, 500e-6), a = R / 0.002, w2 = 1e9 / C, edge = R * R - 4000 / C;   /* edge: sign of the discriminant, Ω² */
  const val = function (id, x, d, re) { ok(Math.abs(n1(mi(t[id])) - x) <= 0.5 * Math.pow(10, -d) + 1e-5 && re.test(t[id]), at + ' ' + id + ' ' + t[id] + ' want ' + x); };
  ok(t.vR === R + ' Ω' && t.vC === C.toFixed(1) + ' µF' && t.vS === A + ' V' && mi(t.vV) === V + ' V' && mi(t.vI) === I + ' mA' && t.vT === T + ' µs', at + ' settings shown');
  const kind = Math.abs(edge) < 1e-3 ? 'critically damped' : edge > 0 ? 'overdamped' : 'underdamped';
  val('b1', a, 0, /^α = .* Np\/s$/); ok(Math.abs(+mi(t.b2).match(/= (\d+) rad\/s$/)[1] - Math.sqrt(w2)) <= 0.501, at + ' b2 ' + t.b2); val('b3', Math.sqrt(a * a / w2), 2, /^ζ = /); ok(t.b4 === kind, at + ' kind ' + t.b4 + ' want ' + kind);
  const roots = mi(t.b5).match(/-?\d+/g).map(Number), poly = function (s) { return Math.abs(s * s + 2 * a * s + w2) <= Math.abs(2 * s + 2 * a) * 0.51 + 0.5; };
  ok(kind === 'underdamped' ? /^ring: .* rad\/s$/.test(t.b5) && Math.abs(roots[0] - Math.sqrt(w2 - a * a)) <= 0.501 : kind === 'overdamped' ? /^s = /.test(t.b5) && roots.length === 2 && roots[0] > roots[1] && roots.every(poly) : / twice$/.test(t.b5) && Math.abs(roots[0] + a) <= 0.501, at + ' roots ' + t.b5);
  let hi = -1e9, big = 0; r.all.forEach(function (s, k) { if (k % 5) return; hi = Math.max(hi, s[0]); big = Math.max(big, Math.abs(s[0])); });
  val('b6', r.v(T * 1e-6), 2, /^v = .* V$/); val('b7', r.i(T * 1e-6) * 1000, 1, /^i = .* mA$/);
  if (V === A && I === 0) ok(t.b8 === 'no transient', at + ' b8 ' + t.b8); else val('b8', hi, 2, /^highest v = .* V$/);
  val('osl', I / C / 1000, 3, / V\/µs$/); val('osr', Math.sqrt(4000 / C), 1, / Ω$/);
  const tp = big <= 10.01 ? 10 : big <= 20.02 ? 20 : 40, y = function (u) { return 210 - 160 * u / tp; }, near = function (p, q, d) { return p.every(function (x, k) { return Math.abs(x - q[k]) < (d || 0.08); }); };
  ok(['ay0', 'ay1', 'ay2', 'ay3', 'ay4'].map(function (k) { return +mi(t[k]); }).join() === [tp, tp / 2, 0, -tp / 2, -tp].join() && big <= tp * 1.001, at + ' axis ' + t.ay0 + ' for ' + big);
  ok(near(t.at, [70 + 0.76 * T, y(r.v(T * 1e-6))]) && near(t.gf, [70, y(A), 450, y(A)]), at + ' marks ' + t.at + ' ' + t.gf);
  ok(t.curve.length === 501 && t.curve.every(function (p, k) { return near(p, [70 + 0.76 * k, y(r.all[10 * k][0])]); }), at + ' curve');
  ok(mi(t.liveeq).indexOf('α = R/2L = ' + R + '/(2 × 0.001) = ' + a.toFixed(0) + ' Np/s') === 0 && mi(t.liveeq).indexOf('so α ' + (kind === 'overdamped' ? '>' : kind === 'underdamped' ? '<' : '=') + ' ω0: ' + kind) > 0, at + ' live lines ' + t.liveeq);
  ok(!/NaN|Infinity|undefined|[−-]0(\.0+)? /.test(JSON.stringify(t)), at + ' bad number');
}
/** Slides' numbers, buttons, dots, exit ticket, experiment 4 and the worksheet. */
async function deepChecks(page, ctx, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/[\u200b\u00a0]/g, ' ').replace(/ +/g, ' '); }); return o; });
  const has = function (id, s) { ok(txt[id].indexOf(s) >= 0, tag + ' ' + id + ' shows "' + s + '"'); };
  const L = 1e-3, C = 1e-6, E = 6e-4, Rc = Math.sqrt(4 * L / C), S1 = function (R) { return ser(R, L, C, 0, 10, 0, E); }, S9 = function (R) { return ser(R, L, C, 10, 0, 0, E); };
  const u4 = S1(10), c4 = S1(Rc), o4 = S1(300), u9 = S9(10), c9 = S9(Rc), o9 = S9(300), r8 = ser(40, L, C, 10, 4, 0, 3e-4), P = function (R) { return par(R, L, C, 0, 0.1, E); };
  const r11 = ser(60, 0.01, 4e-6, 12, 0, 0.2, 3e-3), r12 = par(200, 0.25, 1e-6, 0, 0.03, 5e-3);
  /* slides 4 to 6: the ring read off the stepped run, peak to peak */
  let k1 = 0; u4.all.forEach(function (s, k) { if (k * u4.h > 1.5e-4 && k * u4.h < 2.5e-4 && (!k1 || s[0] > u4.all[k1][0])) k1 = k; });
  const Tr = k1 * u4.h; has('ringing', 'one swing takes 2π/ωd = 201 µs'); has('ringing', 'Here 10 V and 3.66 V');
  ok(shows(201, Tr * 1e6, 0) && shows(3.66, u4.all[k1][0], 2) && Math.abs(Math.log(10 / u4.all[k1][0]) / Tr - 5000) < 5, 'slide 5 by hand ' + Tr + ' ' + u4.all[k1][0]);
  const late = Math.log(o4.v(4e-4) / o4.v(6e-4)) / 2e-4; has('cases', 'so 1/3371 = 297 µs'); has('cases', 'here at R = 63.2 Ω'); ok(shows(3371, late, 0) && shows(63.2, Rc, 1), 'slide 4 slower root by hand ' + late);
  const i6 = top(u4, 1, -1); has('constants', 'about −0.25 A, at 45 µs'); ok(shows(-0.25, i6[0], 2) && Math.abs(i6[1] * 1e6 - 45) < 0.6 && Math.abs(u4.all[1][1] / u4.h + 10000) < 10, 'slide 6 by hand ' + i6);
  has('parallel', '15.8 Ω');
  const p8 = top(r8, 0, 1); has('step', '10.46 V at 128 µs'); ok(shows(10.46, p8[0], 2) && Math.abs(p8[1] * 1e6 - 128) < 0.6, 'slide 8 by hand ' + p8);
  const p9 = top(u9, 0, 1); has('damping', '16.05 V: 60 % over, 10 Ω'); has('damping', 't = π/ωd = 101 µs'); has('damping', '1.3 V still to go after 600 µs');
  ok(shows(16.05, p9[0], 2) && Math.abs(p9[1] * 1e6 - 101) < 0.6 && shows(1.3, 10 - o9.v(E), 1) && top(c9, 0, 1)[0] <= 10 && top(o9, 0, 1)[0] <= 10, 'slide 9 by hand ' + p9);
  const s50 = S9(50); ok(shows(116, settled(s50, 10, 0.2) * 1e6, 0) && shows(184, settled(c9, 10, 0.2) * 1e6, 0) && top(s50, 0, 1)[0] < 10.2, 'slide 9 settling by hand ' + settled(s50, 10, 0.2) + ' ' + settled(c9, 10, 0.2));
  const p11 = top(r11, 0, 1), w11 = top(ser(60, 0.01, 4e-6, 12, 0, 0, 3e-3), 0, 1); has('worked-series', '13.9 V at 0.55 ms'); has('worked-series', 'the peak 13.1 V instead of 13.9 V');
  ok(shows(13.9, p11[0], 1) && shows(0.55, p11[1] * 1e3, 2) && shows(13.1, w11[0], 1), 'slide 11 by hand ' + p11 + ' ' + w11);
  const p12 = top(r12, 0, -1); has('worked-parallel', '−4.72 V at 0.46 ms'); ok(shows(-4.72, p12[0], 2) && shows(0.46, p12[1] * 1e3, 2), 'slide 12 by hand ' + p12);
  const e2 = ser(20, L, 0.4e-6, 10, 0, 0, 2.5e-4), q1 = top(e2, 0, 1); let q2 = [0, 0]; e2.all.forEach(function (s, k) { if (k * e2.h > 1.5e-4 && s[0] > q2[0]) q2 = [s[0], k * e2.h]; });
  has('experiments', 'Peaks near 64 µs (15.27 V) and 192 µs (11.46 V)'); ok(shows(15.27, q1[0], 2) && shows(11.46, q2[0], 2) && Math.abs(q1[1] * 1e6 - 64) < 0.6 && Math.abs(q2[1] * 1e6 - 192) < 0.6, 'experiment 2 by hand ' + q1 + ' ' + q2);
  has('experiments', 'At 23 Ω the highest voltage is 11.96 V; at 22 Ω it is 12.15 V'); ok(shows(11.96, top(ser(23, L, 1.6e-6, 10, 0, 0, 5e-4), 0, 1)[0], 2) && shows(12.15, top(ser(22, L, 1.6e-6, 10, 0, 0, 5e-4), 0, 1)[0], 2), 'experiment 3 by hand');
  /* plotted curves: every point of each drawn curve against the stepped circuit, in the axes' own scale */
  const cv = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#f4 path.w4, #f5 path.w4, #f7 path.w4, #f8 path.w4, #f9 path.w4, #f11 path.w4, #f12 path.w4'), function (p) { return [p.closest('svg').id, p.getAttribute('d')]; })
    .filter(function (q) { return q[1].indexOf('A') < 0; }).map(function (q) { return [q[0], q[1].slice(1).split(' L').map(function (r) { return r.split(',').map(Number); })]; }); });
  const g4 = function (x) { return (x - 80) / 0.9 * 1e-6; }, g5 = function (x) { return (x - 400) * 600 / 250 * 1e-6; }, g7 = function (x) { return (x - 430) * 600 / 220 * 1e-6; }, g8 = function (x) { return (x - 430) * 300 / 220 * 1e-6; }, g11 = function (x) { return (x - 80) / 180 * 1e-3; }, g12 = function (x) { return (x - 80) / 108 * 1e-3; };
  const y4 = function (r) { return ['f4', function (x) { return 180 - 10.5 * r.v(g4(x)); }]; }, y7 = function (r) { return ['f7', function (x) { return 180 - 950 * r.i(g7(x)); }]; }, y9 = function (r) { return ['f9', function (x) { return 290 - 13 * r.v(g4(x)); }]; };
  const en = 10 * Math.sqrt(1 / (1 - 0.025)), env = function (sg) { return ['f5', function (x) { return 180 - sg * 9.5 * en * Math.pow(u4.all[k1][0] / 10, g5(x) / Tr); }]; };   /* the envelope through the ring's own two peaks */
  const want = [y4(o4), y4(c4), y4(u4), ['f5', function (x) { return 180 - 9.5 * u4.v(g5(x)); }], env(1), env(-1), y7(P(100)), y7(P(Math.sqrt(L / C) / 2)), y7(P(10 / 3)),
    ['f8', function (x) { return 285 - 17 * r8.v(g8(x)); }], y9(u9), y9(c9), y9(o9), ['f11', function (x) { return 290 - 15 * r11.v(g11(x)); }], ['f12', function (x) { return 100 - 36 * r12.v(g12(x)); }]];
  const off = cv.map(function (c, k) { return want[k] && c[0] === want[k][0] ? Math.max.apply(null, c[1].map(function (q) { return Math.abs(q[1] - want[k][1](q[0])); })) : NaN; });
  ok(cv.length === want.length && off.every(function (x) { return x < 0.6; }) && cv.every(function (c) { return c[1].length > 50; }), tag + ' plotted curves ' + cv.length + ' of ' + want.length + ': ' + cv.map(function (c, k) { return c[0] + ' ' + off[k].toFixed(2); }));
  /* buttons */
  const b = await page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, r = [];
    r.push(g('preAns').hidden); g('preBtn').click(); r.push(g('preAns').hidden);
    r.push(g('wrong').hidden); g('wrongbtn').click(); r.push(g('wrong').hidden); g('wrongbtn').click(); r.push(g('wrong').hidden);
    g('modelbtn').click(); r.push(getComputedStyle(g('model')).display); g('modelbtn').click(); r.push(getComputedStyle(g('model')).display);
    return r;
  });
  ok(b.join() === 'true,false,true,false,true,block,none', tag + ' buttons ' + b);
  /* moving parts: each moves, they agree, a stage starts them again, Freeze stops them */
  const parts = function (off) { return page.evaluate(function (off) { const g = function (q, ks) { return Array.prototype.map.call(document.querySelectorAll(q), function (e) { return ks.map(function (k) { return +e.getAttribute(k); }); }); };
    const p = document.querySelector('#f1 path.fp'), len = p.getTotalLength(), n = Math.round(len / 62), z = off === null ? null : p.getPointAtLength(((len * 0.5 / n + off) % len + len) % len);
    return { dots: g('#f1 .cdot', ['cx', 'cy']), bar: g('#f1 rect.fl', ['y', 'height']), mv: g('circle.mv', ['cx', 'cy']), due: z && [z.x, z.y] }; }, off === undefined ? null : off); };
  await goStage(page, 's1', 2);
  const m1 = await parts(); await page.waitForTimeout(700); const m2 = await parts();
  ok(m1.dots.length > 5 && JSON.stringify(m1.dots) !== JSON.stringify(m2.dots) && m1.mv.length === 8, tag + ' charge moves');
  const tm = g4(m2.mv[0][0]), eC = Math.pow(u4.v(tm) / 10, 2), eL = L * Math.pow(u4.i(tm), 2) / (C * 100);   /* the time, read off slide 4's marker; energies as a share of the start */
  ok(tm > 5e-5 && Math.abs(m2.bar[2][1] - 150 * eC) < 1.5 && Math.abs(m2.bar[3][1] - 150 * eL) < 1.5 && m2.bar.every(function (b) { return Math.abs(b[0] + b[1] - 250) < 0.2; }) && eC + eL < 1, tag + ' energy bars agree with the circuit at ' + (tm * 1e6).toFixed(0) + ' µs: ' + JSON.stringify(m2.bar) + ' want ' + 150 * eC + ' ' + 150 * eL);
  const mq = [['f4', o4], ['f4', c4], ['f4', u4], ['f5', u4], ['f8', r8], ['f9', u9], ['f11', r11], ['f12', r12]], gm = { f4: [g4, 180, 10.5], f5: [g5, 180, 9.5], f8: [g8, 285, 17], f9: [g4, 290, 13], f11: [g11, 290, 15], f12: [g12, 100, 36] };
  const dm = m2.mv.map(function (q, k) { const s = gm[mq[k][0]]; return Math.abs(q[1] - (s[1] - s[2] * mq[k][1].v(s[0](q[0])))); });
  ok(dm.every(function (x) { return x < 1; }), tag + ' markers on their curves ' + dm.map(function (x) { return x.toFixed(2); }));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .ctl .n').click(); }); const m3 = await parts();
  ok(m3.mv[0][0] < m2.mv[0][0] && m3.mv[0][0] < 100, tag + ' a new stage starts the motion again ' + m3.mv[0]);
  await page.click('#motion'); const f1 = await parts(), f2 = await parts(60 * (1 - u4.v(g4(f1.mv[0][0])) / 10)), d3 = JSON.stringify(await parts());
  ok(Math.hypot(f2.dots[f2.dots.length - 1][0] - f2.due[0], f2.dots[f2.dots.length - 1][1] - f2.due[1]) < 1, tag + ' the charge has moved as the capacitor lost it ' + f2.dots[f2.dots.length - 1] + ' want ' + f2.due); await page.waitForTimeout(200); const d4 = JSON.stringify(await parts());
  ok(d3 === d4 && await page.getAttribute('#motion', 'aria-pressed') === 'true', tag + ' Freeze dots stops them'); await page.click('#motion');
  /* exit ticket */
  const ticket = async function (v) { return page.evaluate(function (v) { const q = document.querySelectorAll('.exit [data-ans]'); v.forEach(function (x, k) { q[k].value = x; }); document.getElementById('exitchk').click(); return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }).join('|')]; }, v); };
  ok((await ticket(['500', '5000', '−200', '800']))[0] === '4 of 4 right.', 'exit ticket right');
  const w = await ticket(['1000', '25', '200', '']);
  ok(w[0] === '0 of 4 right.' && w[1] === ' ✗ try again (slide 7)| ✗ try again (slide 3)| ✗ try again (slide 6)| ✗ enter a number', 'exit ticket wrong ' + w);
  /* experiment 4 */
  const x3 = ser(30, 0.025, 1.6e-6, 0, 2, 0.1, 1e-6), x4 = top(ser(200, 0.1, 1e-5, 10, 0, 0, 2e-2), 0, 1)[0];
  ok(shows(2.642, ser(200, 0.1, 1e-5, 10, 0, 0, 1e-3).v(1e-3), 3) && x4 <= 10 && top(ser(190, 0.1, 1e-5, 10, 0, 0, 2e-2), 0, 1)[0] > 10 && Math.abs(x3.i(x3.h) / x3.h - 0.1 / x3.h + 200) < 0.1, 'experiment 4 and exit 3 by hand');
  const yt = async function (v) { return page.evaluate(function (v) { v.forEach(function (x, k) { const e = document.getElementById('y' + (k + 1)); e.value = x; e.dispatchEvent(new Event('input')); }); document.getElementById('ychk').click(); return document.getElementById('yres').textContent; }, v); };
  ok(await yt(['1000', '200', '2.64']) === '✓ All three right.' && await yt(['100', '200', '1']) === 'Check the resonant frequency and the voltage at 1 ms again.' && await yt(['', '', '']) === 'Not yet. Start with ω₀, then set α equal to it.', 'experiment 4 messages');
  /* worksheet */
  const n = await page.evaluate(function () { const q = document.querySelectorAll('#experiments [data-k]'); q.forEach(function (e, k) { e.value = e.type === 'date' ? '2026-12-25' : 'v' + k; e.dispatchEvent(new Event('input')); }); return q.length; });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  const file = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'C26_worksheet.txt' && file.indexOf('Second-Order RLC Circuits ' + VERSION) > 0 && /Date: 2026-12-25/.test(file), 'export file name and heading');
  for (let k = 0; k < n; k++) if (k !== 2) ok(new RegExp('v' + k + '(\\s|$)').test(file), 'export holds box ' + k);
  const p2 = await ctx.newPage(); await p2.goto(URL_);
  ok(await p2.evaluate(function () { return Array.prototype.every.call(document.querySelectorAll('#experiments [data-k]'), function (e, k) { return e.value === (e.type === 'date' ? '2026-12-25' : 'v' + k); }); }), 'worksheet restored');
  for (const bad of ['{', '[1]', '{"nope":"x"}', '{"e1":3}', '{"date":"soon"}', '{"constructor":"x"}']) {
    await p2.evaluate(function (s) { localStorage.setItem('ece2003-C26-worksheet', s); }, bad); await p2.reload();
    ok(await p2.evaluate(function () { return /were not loaded/.test(document.getElementById('wsnote').textContent) && document.querySelector('[data-k="e1"]').value === ''; }), 'bad store refused ' + bad);
  }
  await p2.close();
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
  ok(/\n {2}Version: v1\.0\.12\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/Week_12[\\/]C26_Second_Order_RLC_Circuits_v1\.0\.12\.html$/.test(FILE), 'file name version and week folder');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'sixty-six embedded clips');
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
    await page.evaluate(function () { ['preBtn', 'wrongbtn', 'exitchk', 'ychk', 'yhint', 'ysol', 'modelbtn'].forEach(function (id) { document.getElementById(id).click(); }); document.querySelectorAll('details').forEach(function (d) { d.open = true; }); });
    if (SHOTS) for (const id of ['summary', 'lab', 'experiments']) await (await page.$('#' + id)).screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' sideways scroll, all open');
    a.contrast.concat(a.clipped, a.overlap).forEach(function (c) { ok(false, tag + ' page, all open: ' + c); });
    ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
    await page.reload(); await page.waitForTimeout(STAGE_WAIT + 200);
    for (const c of [[10, 1, 10, 0, 0, 100], [5, 0.4, 0, 10, 200, 500], [5, 0.4, 10, -10, -200, 60], [300, 4, 10, -10, 200, 0], [300, 0.4, 0, 10, -200, 500], [100, 0.4, 10, 0, 0, 100], [50, 1.6, 10, 0, 0, 200], [40, 2.5, 10, 0, 0, 250], [10, 1, 0, 0, 0, 100], [63, 1, 10, 10, 0, 40], [5, 4, 10, 10, 200, 150], [20, 0.4, 10, 0, 0, 192]]) {
      await labCheck(page, c[0], c[1], c[2], c[3], c[4], c[5], tag);
      (await page.evaluate(svgBounds, '#lab')).forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC])).overlap.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(figAudit, ['#lab', LABEL_INSET])).onLine.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
    }
    if (theme === 'light' && vw.w === 1366) {
      for (let k = 0; k <= 50; k++) await labCheck(page, 10, 1, 10, 0, 0, 10 * k, tag);
      for (let R = 5; R <= 300; R += 5) await labCheck(page, R, 1, 10, 0, 0, 120, tag);
      for (let k = 4; k <= 40; k++) await labCheck(page, 50, k / 10, 0, 10, 0, 90, tag);
      for (let k = -20; k <= 20; k++) await labCheck(page, 30, 2, 5, 0, 10 * k, 50, tag);
      const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
      for (let j = 0; j < SWEEP_N; j++) await labCheck(page, rnd(5, 300), rnd(4, 40) / 10, rnd(0, 10), rnd(-10, 10), 10 * rnd(-20, 20), rnd(0, 500), tag + ' random');
      await deepChecks(page, ctx, tag);
    }
    ok(!errs.length, tag + ': console errors ' + errs.join(' | ')); ok(!net.length, tag + ': network requests ' + net.join(' '));
    await ctx.close();
  }
  if (!ONLY || ONLY === 'fake') await narrationFake(browser);
  const real = process.env.NO_REAL_CLIPS || (ONLY && ONLY !== 'real') ? ['skipped'] : await narrationReal(browser);
  await browser.close();
  console.log('Real clips played (s): ' + real.join(' | '));
  if (process.env.LINES) Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  warns.forEach(function (w) { console.log('WARN ' + w); });
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();
