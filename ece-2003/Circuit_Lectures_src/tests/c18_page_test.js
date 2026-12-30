/* Developer test of C18 Mesh-Current Analysis v1.1.0 (shell v07 as of 0.7.1, circuit core v3). Not acceptance.
   Usage: node tests/c18_page_test.js <absolute path to the built C18 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark, and once at phone width (390 px): no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts, ringed row, pressed chip,
   the caption the stage's note word for word) with no clipped box, no SVG text outside its figure, no overlapping labels,
   text contrast ≥ 4.5:1, no label on an arrow or a line, and every figure line in its colour and width. Then: the version
   in four places, the predict and "Show me the mistake" buttons, the charge dots (they move, Freeze motion stops them, they
   follow their path's direction), the numbers of slides 2 and 4 to 7 against hand solutions written for this test
   (Cramer's rule, KVL residuals, the power balance), the lab (slider ends, sweeps and 200 random settings against the
   closed-form solution, on the printed text), the exit ticket (−2, −4, 2, 3), experiment 4 (6, 7, 13), the worksheet
   (stored, restored, bad stores refused, Export's file), theme. Narration: every player played through with stand-in
   clips on a fake clock, and once more with the real clips in real time (left out when NO_REAL_CLIPS is set).
   ONLY=light-1366 (or another theme-width), fake or real runs that part alone, so the parts can run side by side.
   The audits are C14's (c14_page_test.js), unchanged. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */

const FILE = process.argv[2], SHOTS = process.argv[3] || null, ONLY = process.env.ONLY || '';
const VERSION = 'v1.1.0';
const TITLE = 'Mesh-Current Analysis';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C18_MeshCurrent', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'slide-2', 6], ['s3', 'cases', 4], ['s4', 'case-1', 6], ['s5', 'case-2', 5], ['s6', 'case-3', 6], ['s7', 'matrix', 5], ['s8', 'planar', 4]];
const N_CLIPS = 45;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
/** A note as the caption shows it: x_ab and x_{ab} drawn as x with subscript ab (SH-PPR-002), so its text has no underscore. */
function shownNote(t) { return t.replace(/([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g, function (m, x, b, c) { return x + (b || c); }); }
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [], warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Three equations by Cramer's rule. */
function cramer(A, b) {
  const det = function (m) { return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); };
  const D = det(A);
  return [0, 1, 2].map(function (c) { return det(A.map(function (r, k) { const q = r.slice(); q[c] = b[k]; return q; })) / D; });
}
/** The lab by hand: i_2 and i_3 in terms of i_1 from mesh 1 and the source equation, then KVL round the supermesh. */
function labHand(V, k, R) {
  const m = (16 - 2 * k) / 12, a = V / (-12 + 10 * m + (2 + R) * (m + k)), b = m * a, c = b + k * a;
  const vm = V - 10 * (b - a), src = [V * b, vm * k * a], res = 4 * a * a + 10 * (b - a) * (b - a) + 2 * (c - a) * (c - a) + R * c * c;
  return { a: a, b: b, c: c, vm: vm, del: Math.max(src[0], 0) + Math.max(src[1], 0), abs: res + Math.max(-src[0], 0) + Math.max(-src[1], 0) };
}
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

/* ── this page's own checks ── */
/** Set the lab's sliders and read every printed value. */
async function labRead(page, V, k, R) {
  return page.evaluate(function (a) {
    ['Vs', 'kk', 'RR'].forEach(function (id, j) { const e = document.getElementById(id); e.value = a[j]; e.dispatchEvent(new Event('input')); });
    const o = {};
    ['vVs', 'vk', 'vR', 'lV', 'lK', 'lR', 'lv', 'li', 'oab', 'opd', 'opa', 'liveeq'].forEach(function (id) { o[id] = document.getElementById(id).textContent.replace(/\u200b/g, ''); });
    return o;
  }, [V, k, R]);
}
/** One lab setting against the hand solution. */
async function labCheck(page, V, k, R, tag) {
  const h = labHand(V, k, R), t = await labRead(page, V, k, R), at = tag + ' lab ' + [V, k, R];
  ok(t.vVs === V + ' V' && t.lV === V + ' V' && t.vk === String(k) && t.lK === k + 'I0' && t.vR === R + ' Ω' && t.lR === R + ' Ω', at + ' settings shown ' + JSON.stringify(t));
  [['i1', h.a], ['i2', h.b], ['i3', h.c]].forEach(function (q) { ok(shows(after(t.lv, q[0]), q[1], 3), at + ' ' + q[0] + ' ' + t.lv + ' want ' + q[1]); });
  [['I0', h.a], ['I1', h.b - h.a], ['I2', h.c - h.a], ['I3', h.c]].forEach(function (q) { ok(shows(after(t.li, q[0]), q[1], 3), at + ' ' + q[0] + ' ' + t.li + ' want ' + q[1]); });
  ok(shows(parseFloat(t.oab.replace('−', '-')), k * h.a, 3), at + ' source current ' + t.oab);
  ok(shows(parseFloat(t.opd), h.del, 2) && shows(parseFloat(t.opa), h.abs, 2) && Math.abs(h.del - h.abs) < 1e-6 * Math.max(1, h.del), at + ' power ' + t.opd + ' / ' + t.opa + ' want ' + h.del + ' / ' + h.abs);
  const kvl = t.liveeq.match(/supermesh: (.*?) = ([0-9.]+) V = Vs/);
  const sum = kvl ? kvl[1].replace(/−/g, '-').replace(/ /g, '').match(/[+-]?[0-9.]+/g).reduce(function (s, x) { return s + (+x); }, 0) : NaN;
  ok(kvl && +kvl[2] === V && Math.abs(sum - V) <= 0.0151, at + ' KVL line ' + t.liveeq);
  ok(!/NaN|Infinity|−0\.000 /.test(JSON.stringify(t)), at + ' bad number');
}
/** Slides' numbers, buttons, dots, exit ticket, experiment 4 and the worksheet. */
async function deepChecks(page, ctx, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/\u200b/g, ''); }); return o; });
  const x4 = cramer([[6, -1, -5], [-1, 16, -9], [-5, -9, 21]], [5, 0, -3]), x6 = labHand(35, 3, 8);
  const has = function (id, s) { ok(txt[id].indexOf(s) >= 0, tag + ' ' + id + ' shows "' + s + '"'); };
  has('case-1', 'i1 = ' + x4[0].toFixed(3) + ' A, i2 = ' + x4[1].toFixed(3) + ' A, i3 = ' + x4[2].toFixed(3) + ' A');
  has('case-3', 'i1 = ' + x6.a.toFixed(3) + ' A, i2 = ' + x6.b.toFixed(3) + ' A, i3 = ' + x6.c.toFixed(3) + ' A');
  ok(8 * 7 - 6 * 4 === 32 && -6 * 7 + 10 * 4 === -2, 'slide 2 by substitution'); has('slide-2', 'i1 = 7 A, i2 = 4 A, and I2 = 3 A');
  ok(!/\bi[abc]\b|[Mm]esh(?: current)? [abc](?![a-z])/.test(Object.values(txt).join(' ')), tag + ' no old mesh names left');
  has('case-2', 'vx = 10 + 28 = 38 V'); ok(2 * 5 + 4 * (5 + 2) === 38, 'slide 5 by hand');
  [x6.a * x6.a * 4, 10 * Math.pow(x6.b - x6.a, 2), 2 * Math.pow(x6.c - x6.a, 2), 8 * x6.c * x6.c, 35 * x6.b, x6.vm * 3 * x6.a, x6.del, x6.abs].forEach(function (p) { has('matrix', p.toFixed(2)); });
  /* buttons */
  const b = await page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, r = [];
    r.push(g('preAns').hidden); g('preBtn').click(); r.push(g('preAns').hidden);
    r.push(g('wrong').hidden); g('wrongbtn').click(); r.push(g('wrong').hidden); g('wrongbtn').click(); r.push(g('wrong').hidden);
    g('modelbtn').click(); r.push(getComputedStyle(g('model')).display); g('modelbtn').click(); r.push(getComputedStyle(g('model')).display);
    return r;
  });
  ok(b.join() === 'true,false,true,false,true,block,none', tag + ' buttons ' + b);
  /* dots: moving and frozen with the figure on screen; still while it is off screen (shell 0.7.1 skips it, SH-CQ-008). Freeze
     is pressed from script, so the page does not scroll away from the figure */
  await goStage(page, 's2', 5);
  const dots = function () { return page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#f2 .cdot'), function (c) { return c.getAttribute('cx') + ',' + c.getAttribute('cy'); }).join(' '); }); };
  const press = function () { return page.evaluate(function () { document.getElementById('motion').click(); }); };
  await page.evaluate(function () { window.scrollTo(0, 0); }); await page.waitForTimeout(200);
  const o1 = await dots(); await page.waitForTimeout(200); ok(o1 === await dots(), tag + ' dots pause while their figure is off screen');
  await page.evaluate(function () { document.getElementById('f2').scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(200);
  const d1 = await dots(); await page.waitForTimeout(200); const d2 = await dots();
  await press(); const d3 = await dots(); await page.waitForTimeout(200); const d4 = await dots();
  ok(d1 && d1 !== d2, tag + ' dots move'); ok(d3 === d4 && await page.getAttribute('#motion', 'aria-pressed') === 'true', tag + ' Freeze motion stops them'); await press();
  /* chips (item A8): chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const x = document.querySelector('[data-p="s2"]'); const r = [x.querySelector('.pos').textContent, x.querySelector('.pl').textContent]; x.querySelector('.pl').click(); return r; });
  ok(ch[0] === 'Stage 3 of 6' && /Pause/.test(ch[1]), tag + ' chip plays its stage ' + JSON.stringify(ch));
  /* exit ticket */
  const ticket = async function (v) { return page.evaluate(function (v) { const q = document.querySelectorAll('.exit [data-ans]'); v.forEach(function (x, k) { q[k].value = x; }); document.getElementById('exitchk').click(); return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }).join('|')]; }, v); };
  ok((await ticket(['-2', '−4', '2', '3']))[0] === '4 of 4 right.', 'exit ticket right');
  const w = await ticket(['2', '4', 'x', '']);
  ok(w[0] === '0 of 4 right.' && w[1] === ' ✗ try again (slide 1)| ✗ try again (slide 5)| ✗ enter a number| ✗ enter a number', 'exit ticket wrong ' + w);
  /* experiment 4 */
  const h = labHand(50, 1, 2); ok(Math.abs(h.a - 6) + Math.abs(h.b - 7) + Math.abs(h.c - 13) < 1e-9, 'experiment 4 by hand ' + [h.a, h.b, h.c]);
  const yt = async function (v) { return page.evaluate(function (v) { v.forEach(function (x, k) { const e = document.getElementById('y' + (k + 1)); e.value = x; e.dispatchEvent(new Event('input')); }); document.getElementById('ychk').click(); return document.getElementById('yres').textContent; }, v); };
  ok(await yt(['6', '7', '13']) === '✓ All three right.' && await yt(['6', '1', '2']) === 'Check i2 and i3 again.' && await yt(['6', '7', '2']) === 'Check i3 again.' && await yt(['1', '1', '1']) === 'Not yet. Start from the source equation.' && await yt(['6', '', '13']) === 'Enter a number in all three boxes first.', 'experiment 4 messages');
  const e2 = labHand(35, 0, 8), e3 = labHand(20, 2, 15);
  ok(shows(3.182, e2.b, 3) && Math.abs(e2.b - e2.c) < 1e-12 && Math.abs(e3.a - e3.b) < 1e-12, 'experiments 2 and 3 by hand');
  /* worksheet */
  const n = await page.evaluate(function () { const q = document.querySelectorAll('#experiments [data-k]'); q.forEach(function (e, k) { e.value = e.type === 'date' ? '2026-12-23' : 'v' + k; e.dispatchEvent(new Event('input')); }); return q.length; });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  const file = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'C18_worksheet.txt' && file.indexOf('Mesh-Current Analysis ' + VERSION) > 0 && /Date: 2026-12-23/.test(file), 'export file name and heading');
  for (let k = 0; k < n; k++) if (k !== 2) ok(new RegExp('v' + k + '(\\s|$)').test(file), 'export holds box ' + k);
  const p2 = await ctx.newPage(); await p2.goto(await pageUrl(FILE));
  ok(await p2.evaluate(function () { return Array.prototype.every.call(document.querySelectorAll('#experiments [data-k]'), function (e, k) { return e.value === (e.type === 'date' ? '2026-12-23' : 'v' + k); }); }), 'worksheet restored');
  for (const bad of ['{', '[1]', '{"nope":"x"}', '{"e1":3}', '{"date":"soon"}', '{"constructor":"x"}']) {
    await p2.evaluate(function (s) { localStorage.setItem('ece2003-C18-worksheet', s); }, bad); await p2.reload();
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
  ok(html.indexOf('<meta name="version" content="' + VERSION + '">') > 0 && html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'meta version and title');
  ok(/\n {2}Version: v1\.1\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/Week_07[\\/]C18_Mesh_Current_Analysis_v1\.1\.0\.html$/.test(FILE), 'file name version and week folder');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'forty-five embedded clips');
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
    page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url()) && !isPageUrl(r.url())) net.push(r.url()); });
    await page.goto(await pageUrl(FILE)); await page.waitForTimeout(300);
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
    for (const c of [[0, 0, 1], [60, 4, 20], [60, 4, 1], [60, 0, 1], [60, 0, 20], [0, 4, 20], [1, 0.25, 1], [35, 3, 8]]) {
      await labCheck(page, c[0], c[1], c[2], tag);
      (await page.evaluate(svgBounds, '#lab')).forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC])).overlap.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(figAudit, ['#lab', LABEL_INSET])).onLine.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
    }
    if (theme === 'light' && vw.w === 1366) {
      for (let V = 0; V <= 60; V += 5) await labCheck(page, V, 3, 8, tag);
      for (let k = 0; k <= 4; k += 0.25) await labCheck(page, 35, k, 8, tag);
      for (let R = 1; R <= 20; R++) await labCheck(page, 35, 3, R, tag);
      for (let j = 0; j < SWEEP_N; j++) await labCheck(page, Math.floor(Math.random() * 61), Math.floor(Math.random() * 17) / 4, 1 + Math.floor(Math.random() * 20), tag + ' random');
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
