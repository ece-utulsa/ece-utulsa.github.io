/* Developer test of C10 Wye–Delta Transformations v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c10_page_test.js <absolute path to the built C10 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word) with no clipped
   box, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text measured against the shape under it or the page), no
   label on an arrow (shaft or head), a band, a curve or a dashed line, and every figure line in the colour and width it
   should have (getComputedStyle: bright primaries or the ink, never a pale grey). Then: the version in four places, the
   model text and button, the predict button, the summary (What we determined, nine points visible, at most one equation
   each, key equations one per line, the Previous link to C9 v2.1.0 in the same week folder, the next topic named
   without a link), the terminals a, b and c and the centre node n labelled on every figure, the page's colours (terminals
   orange, the matched pair blue, slide 4's resistive green, inductive orange and capacitive red), no admittance units and
   no time waves (so no wave can run backwards), every number on slides 2 to 5 against hand solutions (Δ to Y, Y to Δ,
   the impedance example, the worked conversion and its check), the lab (defaults; every slider swept over its range; a
   random sweep of 200 settings against a hand solution: the live line, the Y arms, the pair check, and the identities
   Δ → Y → Δ returns the original, Y → Δ → Y returns the original, and the resistance between every pair of terminals,
   the third open, is the same in both networks), the experiments' numbers in the lab, the exit ticket, the worksheet
   (stored, restored in a fresh context, 5 bad stores refused with their reason, Export's file), theme, Freeze motion,
   chips. Narration: no note ends on a comma or colon; every player played through with stand-in clips of 2 s and 9 s on
   a fake clock, and once more with the real clips in real time: each stage changes only after its own clip's ended
   event and its 7.5 s stage time. With a screenshot folder, saves the header and every section at its last stage in
   both views at 1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the real-clip
   play-through is left out. Numbers are compared with a tolerance where a rounding at an exact half could go either
   way. The lab computes no power, voltage or current (the page has none), so no KVL, KCL or power identity applies. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v2.1.11';
const TITLE = 'Wye–Delta Transformations';
const PREV_HREF = 'C9_Circuit_Elements_in_Parallel_v2.1.11.html';   /* same week folder; published with this lecture */
const NOTES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'C10_WyeDelta', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 7], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]];
const N_CLIPS = 35;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb); the orange is shell v0.7's --fig-orange #e65c00 (decision D5, 29 Dec 2026). */
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const HL = { light: 'rgb(133, 143, 153)', dark: 'rgb(107, 115, 124)' };   /* v2.1.1 PPR-C10-R2-001: the lit bands' grey (--hl), not voltage blue */
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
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
/** Δ to Y by hand: each arm is the product of the two sides that touch its terminal over the sum of the three. */
function d2y(ab, bc, ca) { const S = ab + bc + ca; return { a: ab * ca / S, b: ab * bc / S, c: bc * ca / S, S: S }; }
/** Y to Δ by hand: each side is the sum of the pairwise products over the arm opposite it. */
function y2d(a, b, c) { const P = a * b + b * c + c * a; return { ab: P / c, bc: P / a, ca: P / b, P: P }; }
/** Resistance between two terminals, the third open: Δ side in parallel with the other two in series, Y two arms in series. */
function pairD(x, y, z) { return x * (y + z) / (x + y + z); }
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** The lab by hand for sides ab, bc, ca (Ω): arms, the three pairs in both networks, the live line and the check line. */
function labHand(ab, bc, ca) {
  const y = d2y(ab, bc, ca);
  const pd = [pairD(ab, bc, ca), pairD(bc, ca, ab), pairD(ca, ab, bc)], py = [y.a + y.b, y.b + y.c, y.c + y.a];
  const line = 'Σ = ' + ab + ' + ' + bc + ' + ' + ca + ' = ' + y.S + ' Ω,  Ra = ' + ab + ' × ' + ca + ' / ' + y.S + ' = ' + fx(y.a) + ' Ω,  Rb = ' + ab + ' × ' + bc + ' / ' + y.S + ' = ' + fx(y.b)
    + ' Ω,  Rc = ' + bc + ' × ' + ca + ' / ' + y.S + ' = ' + fx(y.c) + ' Ω';
  const chk = ['a–b', 'b–c', 'c–a'].map(function (n, k) { return n + ': ' + fx(pd[k]) + ' = ' + fx(py[k]) + ' Ω'; }).join('     ');
  return { y: y, pd: pd, py: py, line: line, chk: chk };
}
/** Complex numbers by hand: [re, im]. */
const C = { add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
  div: function (a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; } };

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
    else if (/\bs-hl\b/.test(name)) ok(col === HL[theme] && w === 10 && op === 1, where + ': ' + col + ' ' + w);   /* v2.1.1: lit bands grey, 10 px */
    else ok((bright.indexOf(col) >= 0 || col === INK[theme]) && w >= 2.4 && op === 1, where + ': ' + col + ' ' + w);
  });
  return Object.keys(seen).sort();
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
  }
  return Object.keys(kinds);
}

/** Set the lab by its sliders. */
async function labSet(page, ab, bc, ca) {
  await page.evaluate(function (o) {
    [['Rab', o[0]], ['Rbc', o[1]], ['Rca', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [ab, bc, ca]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); };
    return { eq: g('liveeq').textContent, chk: g('lchk').textContent, chk2: g('lchk2').textContent,
      arms: ['labA', 'labB', 'labC'].map(function (id) { return g(id).textContent; }), sides: ['labAB', 'labBC', 'labCA'].map(function (id) { return g(id).textContent; }),
      out: ['vRab', 'vRbc', 'vRca'].map(function (id) { return g(id).textContent; }), vt: ['Rab', 'Rbc', 'Rca'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Rab', 'Rbc', 'Rca'].map(function (id) { return +g(id).value; }), label: g('labwd').getAttribute('aria-label'),
      subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('') };
  });
}
const LINE_RE = /^Σ = (\d+) \+ (\d+) \+ (\d+) = (\d+) Ω, {2}Ra = (\d+) × (\d+) \/ (\d+) = ([\d.]+) Ω, {2}Rb = (\d+) × (\d+) \/ (\d+) = ([\d.]+) Ω, {2}Rc = (\d+) × (\d+) \/ (\d+) = ([\d.]+) Ω$/;
const CHK_RE = /^a–b: ([\d.]+) = ([\d.]+) Ω {5}b–c: ([\d.]+) = ([\d.]+) Ω {5}c–a: ([\d.]+) = ([\d.]+) Ω$/;
/** Check one lab setting against the hand solution and the identities. */
async function labCheck(page, ab, bc, ca, tag, audits) {
  await labSet(page, ab, bc, ca);
  const L = await labRead(page), h = labHand(ab, bc, ca), where = tag + ' lab ' + ab + '/' + bc + '/' + ca;
  const m = L.eq.match(LINE_RE), c = L.chk.match(CHK_RE);
  ok(L.eq === h.line || (!!m && +m[1] === ab && +m[2] === bc && +m[3] === ca && +m[4] === h.y.S && shows(m[8], h.y.a) && shows(m[12], h.y.b) && shows(m[16], h.y.c)
    && [m[5], m[6], m[7], m[9], m[10], m[11], m[13], m[14], m[15]].join(',') === [ab, ca, h.y.S, ab, bc, h.y.S, bc, ca, h.y.S].join(',')), where + ': live line "' + L.eq + '" vs "' + h.line + '"');
  ok(L.subs === 'abc', where + ': live line subscripts ' + L.subs);
  ok(L.chk === h.chk || (!!c && [0, 1, 2].every(function (k) { return shows(c[1 + 2 * k], h.pd[k]) && shows(c[2 + 2 * k], h.py[k]); })), where + ': pair check "' + L.chk + '" vs "' + h.chk + '"');
  ok(!!c && c[1] === c[2] && c[3] === c[4] && c[5] === c[6], where + ': the pair check shows Δ = Y for every pair ' + L.chk);
  ok(L.chk2 === 'Δ = Y for each pair of terminals, the third open', where + ': check caption');
  ok(L.arms.every(function (s, k) { const mm = s.match(/^([\d.]+) Ω$/); return !!mm && shows(mm[1], [h.y.a, h.y.b, h.y.c][k]); }), where + ': Y arms ' + L.arms);
  ok(L.sides.join('|') === [ab, bc, ca].map(function (r) { return r + ' Ω'; }).join('|') && L.out.join('|') === L.sides.join('|') && L.vt.join('|') === [ab, bc, ca].map(function (r) { return r + ' ohms'; }).join('|'), where + ': sides and readouts ' + L.sides + ' / ' + L.out + ' / ' + L.vt);
  ok(L.label === 'Delta to wye converter. ' + L.eq + '. ' + L.chk, where + ': figure label');
  /* identities, by hand from the sliders' values: Δ → Y → Δ returns the sides, the pairs agree, each arm is below both
     sides that touch it, the sum of the arms' pairwise products over an arm is the side opposite it */
  const back = y2d(h.y.a, h.y.b, h.y.c);
  ok(near(back.ab, ab) && near(back.bc, bc) && near(back.ca, ca), where + ': Δ → Y → Δ returns ' + [back.ab, back.bc, back.ca]);
  ok([0, 1, 2].every(function (k) { return near(h.pd[k], h.py[k]); }), where + ': every pair of terminals sees the same resistance in both networks');
  ok(h.y.a < Math.min(ab, ca) && h.y.b < Math.min(ab, bc) && h.y.c < Math.min(bc, ca), where + ': each arm smaller than the sides that touch it');
  /* identities from the printed numbers: the printed pair values match the printed arms' sums within rounding */
  if (c) {
    const arms = L.arms.map(function (s) { return parseFloat(s); }), tol = function (x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; };
    [[0, 1], [1, 2], [2, 0]].forEach(function (p, k) { ok(Math.abs(arms[p[0]] + arms[p[1]] - +c[2 + 2 * k]) <= tol(arms[p[0]]) + tol(arms[p[1]]) + tol(+c[2 + 2 * k]) + 1e-9, where + ': printed arms ' + p + ' add to the printed pair ' + (k + 1)); });
  }
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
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
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(/\n {2}Version: v2\.1\.11\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C10 · Wye–Delta Transformations/.test(html), 'header comment version and owner line');
  ok(/C10_Wye_Delta_Transformations_v2\.1\.11\.html$/.test(FILE) && /\/Week_03\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-five embedded clips');
  ok(/en-GB-RyanNeural, rate -4 %/.test(html), 'header names the voice en-GB-RyanNeural at −4 %');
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
      /* the page's colours: terminal names a, b, c orange (text shade) on every figure */
      const col = await page.evaluate(function () {
        const out = [];
        document.querySelectorAll('section svg text').forEach(function (t) { const s = t.textContent.trim(); if (/^[abc]$/.test(s)) out.push([s, getComputedStyle(t).fill, (t.closest('section') || {}).id]); });
        return out;
      });
      ok(col.length === 36, tag + ': terminal labels found ' + col.length);
      col.forEach(function (c) { ok(c[1] === ORANGE_TEXT[theme], tag + ' ' + c[2] + ': terminal "' + c[0] + '" in ' + c[1]); });
      /* Lab at the slider ends and a sweep of each slider over its range, in every view (labels, overlaps). */
      for (const c of [[1, 1, 1], [100, 100, 100], [1, 100, 100], [100, 1, 1], [1, 1, 100], [100, 100, 1], [1, 100, 1], [100, 10, 10], [99, 98, 97]]) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      for (let k = 0; k < 3; k++) for (let r = 1; r <= 100; r += 11) { const R = [30, 60, 90]; R[k] = r; await labCheck(page, R[0], R[1], R[2], tag + ' slider ' + (k + 1) + ' sweep', vw.w === 1366); }
      await labSet(page, 30, 60, 90);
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
/** The page's colours in one more theme (dark, 1366): the matched pair's blue bands, slide 4's impedance colours. */
async function colourChecks(page, tag, theme) {
  for (const c of [['s2', 1, 'wd2', 3], ['s2', 2, 'wd2', 3], ['s2', 3, 'wd2', 3], ['s5', 1, 'wd5', 2], ['s5', 4, 'wd5', 3]]) {
    await goStage(page, c[0], c[1]);
    const b = await page.evaluate(function (id) {
      return Array.prototype.filter.call(document.querySelectorAll('#' + id + ' polyline.s-hl'), function (e) { return !e.closest('.off'); }).map(function (e) { return [getComputedStyle(e).stroke, getComputedStyle(e).strokeWidth]; });
    }, c[2]);
    ok(b.length === c[3] && b.every(function (q) { return q[0] === HL[theme] && q[1] === '10px'; }), tag + ' ' + c[0] + ' stage ' + (c[1] + 1) + ': the matched pair marked by ' + c[3] + ' grey bands ' + JSON.stringify(b));
  }
  await goStage(page, 's4', 4);
  const t4 = await page.evaluate(textsRead, '#wd4');
  /* v2.1.1 PPR-C10-R2-001 / VIS-C10-R2-001: each impedance once in the ink (the Δ side) and once orange (the Y arm, a result). */
  ['j10 Ω', '−j10 Ω', '10 Ω'].forEach(function (v) {
    const hits = t4.filter(function (q) { return q[0] === v; }).map(function (q) { return q[1]; }).sort();
    ok(hits.length === 2 && hits.indexOf(INK[theme]) >= 0 && hits.indexOf(ORANGE_TEXT[theme]) >= 0, tag + ' slide 4: "' + v + '" once in the ink and once orange ' + JSON.stringify(hits));
  });
}

/** Model and buttons, summary, figures and numbers against hand solutions, Freeze, the lab sweep, exit ticket,
    worksheet, chips (light, 1366). */
async function deepChecks(page, ctx, tag, theme) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 2 && !/ideal source/.test(model[0]) && /networks of resistors/.test(model[0]) && /impedances \(slide 4\)/.test(model[0]) && /the equivalence holds at those three terminals only/.test(model[0]) && /Slide 4 is sinusoidal steady state at one ω\./.test(model[0]), 'model text: no ideal source (item 21, PPR-C10-001), equivalence at the terminals only (PPR-C10-002): ' + model[0]);
  ok(/not to scale/.test(model[1]) && /centre node is labelled n/.test(model[1]) && /No charge dots/.test(model[1]) && /Freeze motion stops/.test(model[1]) && /The course book uses the opposite letters \(Δ sides Ra, Rb, Rc; Y arms R1, R2, R3\); this page keeps its own/.test(model[1]) && /1 to 100 Ω in 1 Ω steps/.test(model[1])
    && /computed before rounding/.test(model[1]) && /two decimals below 10 Ω and one decimal from 10 Ω up/.test(model[1]) && /8\.33 Ω/.test(model[1]) && /0\.83 Ω/.test(model[1]) && /rounds both sides the same way/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^Smaller: 10 Ω\./.test(a.textContent) && /30 Ω in parallel with 60 Ω, which is 20 Ω/.test(a.textContent); }), 'predict button');
  ok(near(d2y(30, 30, 30).a, 10) && near(pairD(30, 30, 30), 20) && near(30 * 60 / 90, 20) && 10 + 10 === 20, 'predict by hand: 10 Ω arms, 30 ∥ 60 = 20 Ω = 10 + 10');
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
  ok(sum.h3[0] === 'What we determined' && sum.n === 10 && sum.vis && sum.eqs.every(function (k) { return k <= 1; }), 'summary: What we determined, ten points visible, at most one equation each ' + JSON.stringify([sum.h3, sum.n, sum.eqs]));
  ok(sum.heads.join('|') === 'Three-terminal networks:|Y and T|Equivalent|Δ to Y:|Y to Δ:|Balanced, Δ to Y:|Balanced, Y to Δ:|Impedances:|Check:|Labels:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:Ra=RabRcaRab+Rbc+Rca|slide 2 ; 1:Rb=RabRbcRab+Rbc+Rca|slide 2 ; 1:Rc=RbcRcaRab+Rbc+Rca|slide 2 ; 1:Rab=RaRb+RbRc+RcRaRc|slide 3 ; 1:Rbc=RaRb+RbRc+RcRaRa|slide 3 ; 1:Rca=RaRb+RbRc+RcRaRb|slide 3 ; 1:ZY=ZΔ3|slide 4', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  const prevFile = path.resolve(path.dirname(FILE), PREV_HREF);
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the parallel lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C9 v2.1.1 in this week folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(prevFile)) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C9 v2.1.1 is published with this lecture)');
  ok(/Next in Week 3: voltage division\./.test(sum.text) && sum.links.some(function (l) { return l[0] === 'C11_Voltage_Division_v2.1.11.html' && l[1] === 'voltage division'; }), 'Next link to C11 Voltage Division');
  ok(sum.nav.length === 10 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/\s+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|℧|mho|admittance|conductance|susceptance/i.test(ph + allNotes), 'no admittance content (so no ℧ or S units to get wrong)');
  ok(await page.evaluate(function () { const t = document.getElementById('theme'); t.click(); const d = document.documentElement.dataset.theme === 'dark' && t.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ece2003-theme') === 'dark'; t.click(); return d && document.documentElement.dataset.theme === 'light' && t.getAttribute('aria-pressed') === 'false'; }), 'theme button');
  ok(await page.evaluate(function () { return !document.querySelector('.wv') && !Array.prototype.some.call(document.querySelectorAll('svg text'), function (t) { return /^t( \(|$)/.test(t.textContent.trim()); }); }), 'no time waves on the page');
  /* Terminals a, b, c on every network figure and the centre node n on every wye. */
  const ab = await page.evaluate(function () { return ['wd1', 'wd2', 'wd3', 'wd4', 'wd5', 'labwd'].map(function (id) { const t = Array.prototype.map.call(document.querySelectorAll('#' + id + ' text'), function (e) { return e.textContent.trim(); }); return [id, t.filter(function (s) { return /^a( \(1\))?$/.test(s); }).length, t.filter(function (s) { return /^b( \(3\))?$/.test(s); }).length, t.filter(function (s) { return s === 'c' || /^c: /.test(s); }).length, t.filter(function (s) { return s === 'n'; }).length]; }); });
  ok(ab.every(function (r) { return r[1] >= 2 && r[2] >= 2 && r[3] >= 2 && r[4] === 1; }), 'terminals a, b and c on both networks of every figure, the centre node n on every wye ' + JSON.stringify(ab));
  /* Slide 2 and 3 by hand: the derivation and the balanced cases, with random networks. */
  let seed = 41;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let good = 0;
  for (let n = 0; n < 500; n++) {
    const ab_ = 0.5 + rnd() * 200, bc = 0.5 + rnd() * 200, ca = 0.5 + rnd() * 200, S = ab_ + bc + ca, y = d2y(ab_, bc, ca), d = y2d(y.a, y.b, y.c);
    const ya = 0.5 + rnd() * 100, yb = 0.5 + rnd() * 100, yc = 0.5 + rnd() * 100, dd = y2d(ya, yb, yc), yy = d2y(dd.ab, dd.bc, dd.ca);
    if (near(y.a + y.b, ab_ * (bc + ca) / S) && near(y.b + y.c, bc * (ca + ab_) / S) && near(y.c + y.a, ca * (ab_ + bc) / S)   /* the three pair equations */
      && near(2 * y.a, 2 * ab_ * ca / S)                                                                                       /* add ab and ca, subtract bc */
      && near(y.a * y.b + y.b * y.c + y.c * y.a, ab_ * bc * ca / S) && near(d.ab, ab_) && near(d.bc, bc) && near(d.ca, ca)       /* slide 3 and Δ → Y → Δ */
      && near(yy.a, ya) && near(yy.b, yb) && near(yy.c, yc)                                                                    /* Y → Δ → Y */
      && near(pairD(dd.ab, dd.bc, dd.ca), ya + yb) && near(pairD(dd.bc, dd.ca, dd.ab), yb + yc) && near(pairD(dd.ca, dd.ab, dd.bc), yc + ya)) good++;
  }
  ok(good === 500, 'slides 2 and 3 by hand, 500 random networks: the pair equations, 2R_a, the products, Δ → Y → Δ and Y → Δ → Y return the original, every pair matches (' + good + ')');
  ok(near(d2y(30, 30, 30).a, 10) && near(y2d(10, 10, 10).ab, 30), 'balanced by hand: 30 Ω sides give 10 Ω arms, 10 Ω arms give 30 Ω sides');
  const t2 = await page.evaluate(function () { return document.getElementById('slide-2').textContent.replace(/[\s\u200b]+/g, ''); });
  ok(['2Ra=2RabRca/(Rab+Rbc+Rca)', 'Ra=RabRca/(Rab+Rbc+Rca)', 'Rb=RabRbc/(Rab+Rbc+Rca)', 'Rc=RbcRca/(Rab+Rbc+Rca)', 'RY=RΔ/3'].every(function (s) { return t2.indexOf(s) >= 0; }), 'slide 2 results on the page');
  const t3 = await page.evaluate(function () { return document.getElementById('slide-3').textContent.replace(/[\s\u200b]+/g, ''); });
  ok(['RaRb+RbRc+RcRa=RabRbcRca/Σ', 'Rab=(RaRb+RbRc+RcRa)/Rc', 'Rbc=(RaRb+RbRc+RcRa)/Ra', 'Rca=(RaRb+RbRc+RcRa)/Rb', 'RΔ=3RY', 'three10Ωarmsbecomethree30Ωsides'].every(function (s) { return t3.indexOf(s) >= 0; }), 'slide 3 results on the page');
  /* Slide 4 by hand: j10, 10, −j10 Ω. */
  const zab = [0, 10], zbc = [10, 0], zca = [0, -10], zs = C.add(C.add(zab, zbc), zca);
  const za = C.div(C.mul(zab, zca), zs), zb = C.div(C.mul(zab, zbc), zs), zc = C.div(C.mul(zbc, zca), zs), bal = C.div([6, 9], [3, 0]);
  ok(near(zs[0], 10) && near(zs[1], 0) && near(za[0], 10) && near(za[1], 0) && near(zb[0], 0) && near(zb[1], 10) && near(zc[0], 0) && near(zc[1], -10) && near(bal[0], 2) && near(bal[1], 3), 'slide 4 by hand: sum 10 Ω, Z_a = 10, Z_b = j10, Z_c = −j10 Ω, (6 + j9)/3 = 2 + j3 Ω');
  const zy = [za, zb, zc], zp = C.add(C.add(C.mul(zy[0], zy[1]), C.mul(zy[1], zy[2])), C.mul(zy[2], zy[0])), zback = [C.div(zp, zy[2]), C.div(zp, zy[0]), C.div(zp, zy[1])];
  ok(near(zback[0][0], 0) && near(zback[0][1], 10) && near(zback[1][0], 10) && near(zback[1][1], 0) && near(zback[2][0], 0) && near(zback[2][1], -10), 'slide 4 by hand: Y → Δ returns j10, 10, −j10 Ω');
  const t4 = await page.evaluate(function () { return document.getElementById('slide-4').textContent.replace(/[\s\u200b]+/g, ' '); });
  ok(['sum: j10 + 10 − j10 = 10 Ω', '(j10)(−j10) / 10 = 10 Ω', '(j10)(10) / 10 = j10 Ω', '(10)(−j10) / 10 = −j10 Ω', 'a Δ of 6 + j9 Ω sides is a Y of 2 + j3 Ω arms'].every(function (s) { return t4.indexOf(s) >= 0; }), 'slide 4 numbers on the page');
  /* Worked example by hand: 12, 24, 36 Ω. */
  const w = d2y(12, 24, 36), wb = y2d(w.a, w.b, w.c);
  ok(w.S === 72 && near(w.a, 6) && near(w.b, 4) && near(w.c, 12) && near(pairD(12, 24, 36), 10) && near(w.a + w.b, 10) && near(12 * 60 / 72, 10) && near(wb.P, 144) && near(6 * 4, 24) && near(4 * 12, 48) && near(12 * 6, 72)
    && near(wb.ab, 12) && near(wb.bc, 24) && near(wb.ca, 36), 'worked by hand: 6, 4, 12 Ω; a to b 10 Ω both ways; products 24 + 48 + 72 = 144; back to 12, 24, 36 Ω');
  const tw = await page.evaluate(function () { return document.getElementById('worked').textContent.replace(/[\s\u200b]+/g, ' '); });
  ok(['sum 72 Ω', '= 12 × 36 / 72 = 6 Ω', '= 12 × 24 / 72 = 4 Ω', '= 24 × 36 / 72 = 12 Ω', '12 Ω in parallel with 24 + 36 = 60 Ω, which is 10 Ω', '= 6 + 4 = 10 Ω', '6 × 4 + 4 × 12 + 12 × 6 = 144', '= 144/12 = 12 Ω', '= 144/6 = 24 Ω', '= 144/4 = 36 Ω', '12 ∥ 60 = 10 Ω'].every(function (s) { return tw.indexOf(s) >= 0; }), 'worked example numbers on the page');
  await goStage(page, 's5', 5);
  const ww = await page.evaluate(textsRead, '#wd5');
  ok(['R a 6 Ω', 'R b 4 Ω', 'R c 12 Ω'].every(function (s) { return ww.some(function (q) { return q[0].replace(/\s+/g, ' ').replace(/^R(\w)/, 'R $1') === s && q[1] === ORANGE_TEXT[theme]; }); }), 'worked: the Y arms labelled 6, 4 and 12 Ω in orange ' + JSON.stringify(ww.filter(function (q) { return /^R/.test(q[0]); })));
  /* Freeze motion (C10-T-001): stops the fades and slide-ins; resumes them. */
  const fr = await page.evaluate(function () {
    const b = document.getElementById('motion'), st = document.querySelector('#slide-1 .st'), row = document.querySelector('#slide-1 .row');
    const before = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName];
    b.click();
    const on = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')];
    b.click();
    return [before, on, [getComputedStyle(st).transitionDuration, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')]];
  });
  ok(fr[0][0] === '0.45s' && fr[0][1] === 'in' && fr[1][0] === '0s' && fr[1][1] === 'none' && fr[1][2] === 'true' && fr[1][3] === true && fr[2][0] === '0.45s' && fr[2][1] === 'false' && fr[2][2] === false, 'Freeze motion stops the fades and slide-ins, and resumes them ' + JSON.stringify(fr));
  ok(/^Freeze motion/.test(await page.evaluate(function () { return document.getElementById('motion').textContent; })), 'the button reads Freeze motion, not Freeze dots (C10-T-001)');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 30, 60, 90);
  const L0 = await labRead(page);
  ok(L0.eq === 'Σ = 30 + 60 + 90 = 180 Ω,  Ra = 30 × 90 / 180 = 15.0 Ω,  Rb = 30 × 60 / 180 = 10.0 Ω,  Rc = 60 × 90 / 180 = 30.0 Ω' && L0.chk === 'a–b: 25.0 = 25.0 Ω     b–c: 40.0 = 40.0 Ω     c–a: 45.0 = 45.0 Ω' && L0.out.join('|') === '30 Ω|60 Ω|90 Ω', 'lab defaults ' + L0.eq + ' / ' + L0.chk);
  ok(await page.evaluate(function () { return ['Rab', 'Rbc', 'Rca'].every(function (id) { const s = document.getElementById(id); return s.min === '1' && s.max === '100' && s.step === '1'; }); }), 'lab sliders 1–100 Ω in 1 Ω steps');
  for (const c of [[[30, 30, 30], ['10.0 Ω', '10.0 Ω', '10.0 Ω']], [[100, 10, 10], ['8.33 Ω', '8.33 Ω', '0.83 Ω']], [[30, 60, 90], ['15.0 Ω', '10.0 Ω', '30.0 Ω']], [[15, 15, 15], ['5.00 Ω', '5.00 Ω', '5.00 Ω']]]) {
    await labCheck(page, c[0][0], c[0][1], c[0][2], tag + ' experiment', true);
    const r = await labRead(page);
    ok(r.arms.join('|') === c[1].join('|'), 'lab experiment ' + c[0] + ': arms ' + r.arms);
  }
  ok(/^a–b: 25\.0 = 25\.0 Ω/.test((await labSet(page, 30, 60, 90), await labRead(page)).chk) && near(pairD(30, 60, 90), 25) && near(30 * 150 / 180, 25), 'experiment 3: 30 ∥ 150 = 25 Ω in both networks');
  const ex2 = d2y(100, 10, 10);
  ok(ex2.c < ex2.a && ex2.c < ex2.b && near(ex2.a, 1000 / 120) && near(ex2.c, 100 / 120), 'experiment 2 by hand: R_c the smallest, 8.33 and 0.83 Ω');
  ok(near(y2d(5, 5, 5).ab, 15) && near(d2y(15, 15, 15).a, 5), 'experiment 4 by hand: 5 Ω arms need 15 Ω sides');
  const xp = await page.evaluate(function () { return document.getElementById('experiments').textContent.replace(/\s+/g, ' '); });
  ok(['10 Ω each', 'Ra = Rb = 8.33 Ω and Rc = 0.83 Ω', '30 in parallel with 150 = 25 Ω', 'Ra + Rb = 15 + 10 = 25 Ω', 'RΔ = 3 × 5 = 15 Ω'].every(function (s) { return xp.indexOf(s) >= 0; }), 'experiments\' answers on the page');
  seed = 29;
  for (let n = 0; n < SWEEP_N; n++) await labCheck(page, 1 + Math.floor(rnd() * 100), 1 + Math.floor(rnd() * 100), 1 + Math.floor(rnd() * 100), tag + ' sweep', n % 20 === 0);
  await labSet(page, 30, 60, 90);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['10', '12', '10', '5']), set(['10.1', '11.9', '−10', '5.2']), set(['abc', '', 'x', '1e']), set(['3', '5', '2', '1'])];
  });
  ok(near(30 / 3, 10) && near(3 * 4, 12) && near(d2y(20, 30, 50).a, 10) && near(y2d(2, 2, 4).ab, 5), 'exit answers by hand: 10, 12, 10, 5 Ω');
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 2)' && ex[1][1][3] === ' ✗ try again (slide 3)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 2)| ✗ try again (slide 3)| ✗ try again (slide 2)| ✗ try again (slide 3)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"a": 5, "b": 3.33, "c": 10}, wrongs: [["a", 3.33], ["a", 300], ["c", 5], ["c", 600]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["touch a:", "without the division", "touch c", "without the division"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"a": 5, "b": 3.33, "c": 10}).every(function (k) { return ytr.hintText.indexOf(String({"a": 5, "b": 3.33, "c": 10}[k])) < 0; }), 'Your turn: no hint gives an answer');
  /* Weeks 1–4 fix pass defects (C10): the course book's labels named once (PPR-W34-J2), equivalence at the terminals
     only (PPR-C10-002), the opening caption on two lines (VIS-C10-001), slide 3's R_c label clear of the ring
     (VIS-C10-002), the slide 5 chips with real subscripts (item 12), no empty frame loop (CQ-C10-001). */
  const fx10 = await page.evaluate(function () {
    const t = function (sel) { return document.querySelector(sel).textContent.replace(/\s+/g, ' '); };
    const cap = Array.prototype.filter.call(document.querySelectorAll('#opening svg text'), function (e) { return /KCL at a node|KVL round a loop/.test(e.textContent); }).map(function (e) { return e.getBBox().width; });
    const ring = document.querySelector('#wd3 circle.ring-o').getBBox(), lab = Array.prototype.find.call(document.querySelectorAll('#wd3 text'), function (e) { return e.textContent.replace(/\u200b/g, '') === 'Rc' && +e.getAttribute('y') === 194; });
    const lb = lab.getBBox();
    const chips = Array.prototype.slice.call(document.querySelectorAll('#s5-chips button'), 1, 4).map(function (b) { return b.querySelectorAll('sub').length + ':' + b.textContent; });
    return { sum: t('#summary ul.sum'), s1: t('#slide-1 .side'), s2: t('#slide-2 .side'), cap: cap, ringR: ring.x + ring.width, labL: lb.x, chips: chips };
  });
  ok(/The course book uses the opposite letters, Δ sides Ra, Rb, Rc and Y arms R1, R2, R3; this lecture keeps its own/.test(fx10.sum), 'summary names the course book\'s opposite labels once and keeps this page\'s (PPR-W34-J2)');
  ok(/It holds at a, b and c only/.test(fx10.sum) && /equivalence will hold at those terminals only/.test(fx10.s1) && /equivalent at a, b and c only, not inside/.test(fx10.s2), 'equivalence at the terminals only: summary, slide 1, slide 2 (PPR-C10-002)');
  ok(fx10.cap.length === 2 && fx10.cap.every(function (w) { return w <= 170; }), 'opening caption on two lines inside the 190-wide card (VIS-C10-001) ' + fx10.cap);
  ok(fx10.labL >= fx10.ringR + 2, 'slide 3: R_c label starts right of the ring (VIS-C10-002) ' + [fx10.labL, fx10.ringR]);
  ok(fx10.chips.join('|') === '1:2 Ra|1:3 Rb|1:4 Rc', 'slide 5 chips R_a, R_b, R_c with subscripts (item 12) ' + fx10.chips.join('|'));
  const raf0 = await page.evaluate(function () { return new Promise(function (res) { let n = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = function (f) { n++; return r.call(window, f); }; setTimeout(function () { window.requestAnimationFrame = r; res(n); }, 1500); }); });
  ok(raf0 === 0, 'no frame loop runs on this page with no charge dots (CQ-C10-001): ' + raf0 + ' requestAnimationFrame calls in 1.5 s');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'Rₐ = R_b = R_c = 10 Ω');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C10-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"Rₐ = R_b = R_c = 10 Ω"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C10-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C10_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Wye–Delta Transformations v2\.1\.11 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Balanced\nRₐ = R_b = R_c = 10 Ω/.test(txt) && /Experiment 4: Find the Δ\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C10_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C10-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|Rₐ = R_b = R_c = 10 Ω|2026-12-22|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C10-worksheet', b); }, bad);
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
