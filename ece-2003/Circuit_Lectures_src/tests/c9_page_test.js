/* Developer test of C9 Circuit Elements in Parallel v1.0.0 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c9_page_test.js <absolute path to the built C9 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the charge dots on from their stage) with no clipped box, no
   overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured against the shape under it or the page), no label on
   an arrow (shaft or head) or a figure line, and every figure line in the colour and width it should have
   (getComputedStyle: bright primaries or the ink). Then: the version in four places, the model text and button, the
   predict button, the summary (visible list, the Previous link to C8 Series v2.0.1, the wye–delta note), the lab (defaults, the
   slider ends and a random sweep of 200 settings against a hand solution: the readouts, the stacked bar's segments,
   their labels, the source-current line, the live G_eq line, no dots at 0 V), the exit ticket, the worksheet (stored,
   restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, Freeze, chips. Narration:
   every player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more with the real clips in
   real time: each stage changes only after its own clip's ended event and its 7.5 s stage time. With a screenshot
   folder, saves the header and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line
   per failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through (about 4 minutes) is left out. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.0.0';
const PREV_HREF = 'C8_Circuit_Elements_in_Series_v2.0.1.html';
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 8], ['s5', 'slide-5', 6], ['s6', 'worked', 6]];
const DOTS_FROM = { s1: 4, s2: 1, s3: 1, s4: 3 };   /* stage from which each figure's charge dots show (the page's) */
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(255, 106, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' }, BG = { light: 'rgb(255, 255, 255)', dark: 'rgb(14, 17, 22)' };
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** The lab's number: one decimal from 10 up, two below, true minus, a size below 0.005 is 0. */
function fx(x) { const v = Math.abs(x) < 0.005 ? 0 : x; return v.toFixed(Math.abs(v) >= 10 ? 1 : 2).replace('-', '−'); }
/** The lab by hand: four resistors R (Ω) in parallel across V (V). */
function labHand(V, R) {
  let G = 0; const ik = [];
  for (let k = 0; k < 4; k++) { G += 1 / R[k]; ik.push(V / R[k]); }
  const i = ik[0] + ik[1] + ik[2] + ik[3];
  const w = ik.map(function (c) { return i > 0 ? 460 * c / i : 0; });
  const x = [130, 130 + w[0], 130 + w[0] + w[1], 130 + w[0] + w[1] + w[2]];
  return { G: G, ik: ik, i: i, w: w, x: x, lt: ik.map(function (c, k) { return w[k] > 40 ? fx(c) + ' A' : ''; }),
    li: 'v = ' + V + ' V across every resistor; i = ' + fx(V * G) + ' A',
    live: 'Geq = ' + R.map(function (r) { return '1/' + r; }).join(' + ') + ' = ' + fx(G) + ' ℧,  i = ' + V + ' × ' + fx(G) + ' = ' + fx(V * G) + ' A,  ' + ik.map(fx).join(' + ') + ' = ' + fx(i) + ' A' };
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
        : /\bwire\b/.test(cls) || el.closest('.wire') ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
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

/** Judge the figure lines of one audit: arrows (line) 5 px and dashed arrows 4 px in a bright primary; curved arrows
    (the KVL loop arrows, paths) 4 px; the separator between two figures in the ink, 1.6 px dashed; axes in the ink at
    3 px; wires in the wire ink at 2.4 px; grid lines in the secondary ink at 1.2 px; the white gap behind an internal
    resistor (.gap9) in the page colour; every other figure line in a bright primary or the ink, at least 2.4 px. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagn = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + tagn + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagn === 'line') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'wire') ok(col === WIRE[theme] && w === 2.4, where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2, where + ': ' + col + ' ' + w);
    else if (/\bsep\b/.test(name)) ok(col === INK[theme] && w === 1.6, where + ': ' + col + ' ' + w);
    else if (/\bgap9\b/.test(name)) ok(col === BG[theme] && w === 9, where + ': ' + col + ' ' + w);
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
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
      const dots = Array.prototype.map.call(sec.querySelectorAll('.flowlayer circle'), function (c) { return c.getAttribute('opacity'); });
      return { bad: bad, now: now, rowsOn: rowsOn, rowsTot: sec.querySelectorAll('.row.st').length, rowAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length,
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent, dots: dots };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    if (DOTS_FROM[p]) {
      const on = k + 1 >= DOTS_FROM[p];
      ok(v.dots.length > 0 && v.dots.every(function (o) { return o === (on ? '1' : '0'); }), tag + ' ' + p + ' stage ' + (k + 1) + ': charge dots ' + (on ? 'shown' : 'hidden') + ' (' + v.dots.length + ' dots)');
    } else ok(!v.dots.length, tag + ' ' + p + ': no charge dots');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
    const f = await page.evaluate(figAudit, ['#' + sec, LABEL_INSET]);
    f.onLine.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' label on a line: ' + c); });
    judgeLines(f.lines, theme, tag + ' stage ' + (k + 1)).forEach(function (x) { kinds[sec + ' ' + x] = 1; });
  }
  return Object.keys(kinds);
}

/** Set the lab's sliders (V in volts, R in ohms) as a student would (input events). */
async function labSet(page, V, R) {
  await page.evaluate(function (a) {
    [['Vs', a[0]], ['R1', a[1][0]], ['R2', a[1][1]], ['R3', a[1][2]], ['R4', a[1][3]]].forEach(function (q) {
      const e = document.getElementById(q[0]); e.value = q[1]; e.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }, [V, R]);
}
/** Read the lab's readouts, bar, labels, lines and dots. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    const segs = [0, 1, 2, 3].map(function (k) { return [+g('lb' + k).getAttribute('x'), +g('lb' + k).getAttribute('width'), g('lt' + k).textContent, +g('lt' + k).getAttribute('x')]; });
    return { vVs: g('vVs').textContent, vR: [1, 2, 3, 4].map(function (k) { return g('vR' + k).textContent; }), at: [g('Vs').getAttribute('aria-valuetext')].concat([1, 2, 3, 4].map(function (k) { return g('R' + k).getAttribute('aria-valuetext'); })),
      lvs: g('lvs').textContent, segs: segs, li: g('li').textContent, live: g('liveeq').textContent };
  });
}
/** Check one lab setting against the hand solution. */
async function labCheck(page, V, R, tag) {
  await labSet(page, V, R);
  const r = await labRead(page), h = labHand(V, R), where = tag + ' lab ' + V + ' V, ' + R.join('/') + ' Ω';
  ok(r.vVs === V + ' V' && r.lvs === V + ' V' && r.vR.every(function (s, k) { return s === R[k] + ' Ω'; }), where + ': readouts ' + r.vVs + ' ' + r.lvs + ' ' + r.vR);
  ok(r.at[0] === V + ' volts' && r.at.slice(1).every(function (s, k) { return s === R[k] + ' ohms'; }), where + ': aria-valuetext ' + r.at);
  r.segs.forEach(function (s, k) {
    ok(Math.abs(s[0] - h.x[k]) < 1e-6 && Math.abs(s[1] - h.w[k]) < 1e-6, where + ': bar segment ' + (k + 1) + ' x ' + s[0] + ' w ' + s[1] + ' (want ' + h.x[k] + ', ' + h.w[k] + ')');
    ok(s[2] === h.lt[k] && (!s[2] || Math.abs(s[3] - (h.x[k] + h.w[k] / 2)) < 1e-6), where + ': segment ' + (k + 1) + ' label "' + s[2] + '" (want "' + h.lt[k] + '")');
  });
  ok(V === 0 || Math.abs(r.segs.reduce(function (a, s) { return a + s[1]; }, 0) - 460) < 1e-6, where + ': bar is the source current, 460 px');
  ok(r.li === h.li, where + ': ' + r.li + ' (want ' + h.li + ')');
  ok(r.live === h.live, where + ': live "' + r.live + '" (want "' + h.live + '")');
  ok(Math.abs(V * h.G - h.i) < 1e-9 * Math.max(1, h.i), where + ': KCL i = V·G_eq by hand');
  return r;
}

/** Narration rule on a fake clock with stand-in clips: each stage changes only after its clip's ended event and its 7.5 s. */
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
    }
    ok(!log.some(function (e) { return e.ev === 'pause'; }), 'narration ' + p + ': no clip cut off');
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
    await page.waitForFunction(function (p) { return document.querySelector('[data-p="' + p + '"] .pl').textContent === '▶ Play'; }, p, { timeout: n * 45000, polling: 250 });
    const log = await page.evaluate(function () { return window.testNarrationLog.slice(); });
    const err = await page.evaluate(function (p) { const e = document.querySelector('[data-p="' + p + '"] .clip-err'); return e.hidden ? '' : e.textContent; }, p);
    const ends = log.filter(function (e) { return e.ev === 'ended'; }), stages = log.filter(function (e) { return e.ev === 'stage' && e.p === p; });
    ok(!err && ends.length === n && ends.every(function (e) { return Math.abs(e.at - e.d) < 0.05; }), 'real narration ' + p + ': ' + ends.length + ' of ' + n + ' clips played to their end ' + err);
    ok(!log.some(function (e) { return e.ev === 'pause'; }), 'real narration ' + p + ': a clip was cut off');
    for (let k = 1; k < n; k++) {
      const ch = stages.filter(function (e) { return e.s === 'Stage ' + (k + 1) + ' of ' + n; }).pop(), ek = ends[k - 1];
      ok(!!ch && !!ek && ch.t >= ek.t, 'real narration ' + p + ' stage ' + k + '→' + (k + 1) + ': changed at ' + (ch && ch.t.toFixed(0)) + ', clip ended ' + (ek && ek.t.toFixed(0)));
    }
    ok(!errs.length, 'real narration ' + p + ': page errors ' + errs.join(' | '));
    await ctx.close();
    return p + ' ' + ends.map(function (e) { return e.d.toFixed(1); }).join(' ');
  });
  return Promise.all(runs);
}

/** Version, model, predict, summary, lab sweep, exit ticket, worksheet, theme, Freeze and chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  ok(await page.evaluate(function () { return document.querySelector('header h1').textContent; }) === 'Circuit Elements in Parallel', 'h1 title, no lecture number');
  const m = await page.evaluate(function () { const b = document.getElementById('modelbtn'); const was = getComputedStyle(document.getElementById('model')).display; b.click(); const now = getComputedStyle(document.getElementById('model')).display; return [was, now, b.getAttribute('aria-expanded'), document.getElementById('model').textContent]; });
  ok(m[0] === 'none' && m[1] === 'block' && m[2] === 'true' && /slide 5 gives each voltage source 0\.1 Ω/.test(m[3]), 'model button opens the model text ' + m.slice(0, 3));
  const pr = await page.evaluate(function () { const was = document.getElementById('preAns').hidden; document.getElementById('preBtn').click(); return [was, document.getElementById('preAns').hidden, document.getElementById('preAns').textContent]; });
  ok(pr[0] === true && pr[1] === false && /The 4 µF one, 48 µC/.test(pr[2]), 'predict answer shown on its button');
  const sm = await page.evaluate(function () { const a = document.querySelectorAll('#summary a'); return [a.length, a[0] && a[0].getAttribute('href'), a[0] && a[0].textContent, document.getElementById('summary').textContent, Array.prototype.every.call(document.querySelectorAll('#summary ul.sum li'), function (li) { return getComputedStyle(li).display !== 'none'; })]; });
  ok(sm[0] === 1 && sm[1] === PREV_HREF && sm[2] === 'the series lecture' && /Next in Week 3: wye–delta transformation\./.test(sm[3]) && sm[4], 'summary: Previous link to C8 v2.0.1, wye–delta note, list visible ' + sm.slice(0, 3));
  ok(fs.existsSync(require('path').resolve(require('path').dirname(FILE), PREV_HREF)), 'Previous link target exists in the repo');
  /* lab: defaults, slider ends, random sweep */
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const d0 = await labRead(page), h0 = labHand(12, [2, 3, 4, 6]);
  ok(d0.li === h0.li && d0.live === h0.live && d0.live === 'Geq = 1/2 + 1/3 + 1/4 + 1/6 = 1.25 ℧,  i = 12 × 1.25 = 15.0 A,  6.00 + 4.00 + 3.00 + 2.00 = 15.0 A', 'lab default live line "' + d0.live + '"');
  for (const V of [0, 1, 24]) for (const R of [[1, 1, 1, 1], [12, 12, 12, 12], [1, 12, 1, 12], [12, 1, 6.5, 1.5]]) {
    await labCheck(page, V, R, tag);
  }
  /* no dots at 0 V */
  await labSet(page, 0, [2, 3, 4, 6]);
  const z = await page.evaluate(function () { return document.querySelectorAll('#labpar .flowlayer circle').length; });
  ok(z === 0, 'lab at 0 V: no charge dots (' + z + ')');
  let seed = 9;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = Math.floor(rnd() * 25), R = [0, 1, 2, 3].map(function () { return 1 + 0.5 * Math.floor(rnd() * 23); });
    await labCheck(page, V, R, tag + ' sweep');
  }
  await labSet(page, 12, [2, 3, 4, 6]);
  await page.evaluate(function () { document.getElementById('motion').click(); });
  /* experiments' settings by hand on the lab */
  const e1a = await labCheck(page, 12, [12, 12, 12, 12], 'exp 1 before'), e1b = await labCheck(page, 12, [12, 12, 12, 4], 'exp 1 after');
  ok(/= 4\.00 A$/.test(e1a.live) && /1\.00 \+ 1\.00 \+ 1\.00 \+ 3\.00 = 6\.00 A$/.test(e1b.live), 'experiment 1 on the lab: ' + e1b.live);
  const e2 = await labCheck(page, 12, [8, 8, 8, 8], 'exp 2');
  ok(/= 0\.50 ℧,  i = 12 × 0\.50 = 6\.00 A/.test(e2.live), 'experiment 2 on the lab: ' + e2.live);
  const e4 = await labCheck(page, 24, [6, 8, 12, 8], 'exp 4');
  ok(/= 0\.50 ℧,  i = 24 × 0\.50 = 12\.0 A/.test(e4.live), 'experiment 4 on the lab: ' + e4.live);
  await labSet(page, 12, [2, 3, 4, 6]);
  /* exit ticket */
  const ex = await page.evaluate(function () {
    const b = document.querySelectorAll('.exit [data-ans]'), out = [];
    ['2', '6', '1', '0.5'].forEach(function (v, k) { b[k].value = v; });
    document.getElementById('exitchk').click(); out.push(document.getElementById('exitres').textContent);
    b[0].value = '2.04'; b[1].value = '7'; b[2].value = 'one'; b[3].value = '.49';
    document.getElementById('exitchk').click(); out.push(document.getElementById('exitres').textContent);
    out.push(Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }).join('|'));
    return out;
  });
  ok(ex[0] === '4 of 4 right.' && ex[1] === '2 of 4 right.' && ex[2] === ' ✓| ✗ try again (slide 3)| ✗ enter a number| ✓', 'exit ticket ' + JSON.stringify(ex));
  /* worksheet */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-22'); await page.fill('[data-k="e1"]', 'i4 goes from 1 A to 3 A');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C9-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i4 goes from 1 A to 3 A"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C9-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C9_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Circuit Elements in Parallel v1\.0\.0 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Change one branch\ni4 goes from 1 A to 3 A/.test(txt) && /Experiment 4: Your turn\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C9_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C9-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto('file://' + FILE); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i4 goes from 1 A to 3 A|2026-12-22|02', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C9-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto('file://' + FILE); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* theme and Freeze */
  const th = await page.evaluate(function () { const b = document.getElementById('theme'); b.click(); const a = [document.documentElement.dataset.theme, b.getAttribute('aria-pressed'), localStorage.getItem('ece2003-theme')]; b.click(); return a.concat([document.documentElement.dataset.theme]); });
  ok(th[0] === 'dark' && th[1] === 'true' && th[2] === 'dark' && th[3] === 'light', 'theme switch ' + th);
  const fr = await page.evaluate(async function () {
    const c = document.querySelector('#labpar .flowlayer circle'), b = document.getElementById('motion');
    b.click(); const x0 = c.getAttribute('cx'); await new Promise(function (r) { setTimeout(r, 400); }); const x1 = c.getAttribute('cx'); const pressed = b.getAttribute('aria-pressed');
    b.click(); await new Promise(function (r) { setTimeout(r, 400); }); const x2 = c.getAttribute('cx');
    return [x0 === x1, pressed, x2 !== x1];
  });
  ok(fr[0] && fr[1] === 'true' && fr[2], 'Freeze dots stops and resumes the dots ' + fr);
  /* chips */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s4-chips button')[4].click(); const b = document.querySelector('[data-p="s4"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 5 of 8' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s4"] .pl').click(); });
}

(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(/<title>Circuit Elements in Parallel v1\.0\.0<\/title>/.test(html), 'title');
  ok(/\n  Version: v1\.0\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/C9_Circuit_Elements_in_Parallel_v1\.0\.0\.html$/.test(FILE) && /\/Week_03\//.test(FILE), 'file name version and week folder');
  ok(/Narration: en-GB-LibbyNeural/.test(html), 'Libby voice named in the header');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/\bsiemens\b|\d S\b|m℧|\bS\)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '').replace(/<script>[\s\S]*<\/script>/, '')), 'mhos only, never siemens or S');
  ok(!/current divider|current division/i.test(html.replace(/<!--[\s\S]*?-->/, '')), 'no current divider in this lecture');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 42, 'forty-two embedded clips');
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
      if (SHOTS) await page.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: Math.min(420, vw.h) } });
      for (const pl of PLAYERS) {
        (await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme)).forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' ' + x] = 1; });
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      a.overlap.forEach(function (c) { ok(false, tag + ' page overlap: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      await ctx.close();
    }
  }
  await narrationFake(browser);
  const real = process.env.NO_REAL_CLIPS ? ['skipped (NO_REAL_CLIPS)'] : await narrationReal(browser);
  await browser.close();
  console.log('Figure lines (kind, element, computed stroke, width) per section, 1366 view:');
  Object.keys(lineTable).sort().forEach(function (k) { console.log('  ' + k); });
  console.log('Real clips played (s): ' + real.join(' | '));
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();
