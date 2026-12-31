/* Developer test of C27 The Laplace Transform and Its Table v1.0.6 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c27_page_test.js <absolute path to the built C27 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark, and once at phone width (390 px): no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts, ringed rows, pressed chip,
   the caption the stage's note word for word) with no clipped box, no SVG text outside its figure, no overlapping labels,
   text contrast ≥ 4.5:1, no label on an arrow or a line, and every figure line in its class's colour and width. Then the
   version in four places, the lab against hand values written here (the curve point by point on the plot's own ticks, the
   poles and zeros on the s-plane, the theorems, every warning; slider sweeps and random settings at light 1366), the
   slides' numbers recomputed, the Model and predict buttons, the summary and its links, the exit ticket (blank, wrong,
   right, 2 % edge), the worksheet (stored, restored, bad stores refused, Export's file). Narration: every player played
   through with stand-in clips on a fake clock, and once more with the real clips in real time (left out when
   NO_REAL_CLIPS is set). ONLY=light-1366 (or another theme-width), fake or real runs that part alone.
   The audits are C26's (c26_page_test.js), with overlap measured on a text's ink and arrowheads sized from their marker. */

'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], SHOTS = process.argv[3] || null, ONLY = process.env.ONLY || '', URL_ = pathToFileURL(FILE).href;
const VERSION = 'v1.0.19';
const SRC = path.join(__dirname, '..');
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 150;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const CURVE_PX = 0.15;                       /* px: a plotted point may sit this far from the hand value (the page rounds to 0.1) */
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb), by role. */
const COL = {
  light: { blue: 'rgb(0, 56, 255)', red: 'rgb(196, 0, 15)', orange: 'rgb(176, 69, 0)', ink: 'rgb(17, 20, 24)', ink2: 'rgb(43, 52, 64)', gray: 'rgb(93, 104, 115)', wire: 'rgb(27, 31, 36)', rule: 'rgb(207, 216, 227)' },
  dark: { blue: 'rgb(77, 148, 255)', red: 'rgb(255, 107, 107)', orange: 'rgb(255, 163, 26)', ink: 'rgb(238, 241, 244)', ink2: 'rgb(208, 215, 222)', gray: 'rgb(165, 175, 185)', wire: 'rgb(223, 228, 234)', rule: 'rgb(44, 54, 68)' }
};
/* Every figure line by its class: [colour role(s), stroke width(s) in px, opacity]. */
const LINE_RULES = [
  [/\barr\b/, ['red', 'blue', 'ink'], [5], 1], [/\baxis\b/, ['ink'], [3, 5], 1], [/\bgl\b/, ['ink2'], [1.2], 0.55], [/\bwire\b/, ['wire'], [2.4], 1],
  [/\bsep\b/, ['ink'], [1.6], 1], [/\bcv\b/, ['blue'], [3.2], 1], [/\bci\b/, ['red'], [3.2], 1], [/\bimp\b/, ['blue', 'ink', 'red', 'gray'], [3.2, 5], 1], [/\bck\b/, ['ink'], [3.2], 1],
  [/\bcg\b/, ['gray'], [2.6], 1], [/\bco\b/, ['orange'], [3.2], 1], [/\baxisn\b/, ['ink'], [1.6], 1], [/\b(lead|sym)\b/, ['wire'], [2.4], 1], [/\bplate\b/, ['wire'], [4], 1],
  [/\bpole hot\b/, ['orange'], [3.4], 1], [/\bpole\b/, ['ink'], [3.4], 1], [/\btbl-l\b/, ['rule'], [1.4], 1]
];
const fails = [], warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** x to 3 significant figures, 0 below 5e-10, true minus (the page's f3, written again for this test). */
function f3(x) { if (Math.abs(x) < 5e-10) return '0'; return String(+x.toPrecision(3)).replace('-', '−'); }
/** Solve A x = b by Gaussian elimination with partial pivoting (copies A and b): x. */
function gauss(A0, b0) {
  const n = b0.length, A = A0.map(function (r, i) { return r.slice().concat([b0[i]]); });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    const t = A[c]; A[c] = A[p]; A[p] = t;
    for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  return A.map(function (r, i) { return r[n] / r[i]; });
}
/** The number in printed text s after label l (true minus read as a minus). */
function after(s, l) { const m = s.replace(/−/g, '-').match(new RegExp(l + ' ?= ?(-?[0-9.]+)')); return m ? +m[1] : NaN; }

/* ── in-page audits (C26's, with two changes: overlapping text is measured on its ink, not a trailing space, and an
   arrowhead's size is read from its own marker) ── */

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
  /** The box of text t from its first to its last visible character (a trailing space is not ink). */
  const inked = function (t) {
    const r = t.getBoundingClientRect(), s = t.textContent, m = t.getScreenCTM();
    let i = 0, j = s.length - 1;
    while (i < s.length && /[\s\u200b]/.test(s[i])) i++;
    while (j > i && /[\s\u200b]/.test(s[j])) j--;
    try {
      const a = t.getExtentOfChar(i), b = t.getExtentOfChar(j), p = svgPt(t, a.x, 0, m), q = svgPt(t, b.x + b.width, 0, m);
      return { left: Math.min(p.x, q.x), right: Math.max(p.x, q.x), top: r.top, bottom: r.bottom, width: Math.abs(q.x - p.x), height: r.height };
    } catch (e) { return r; }
  };
  /** Point (x, y) of element el's user space on the screen. */
  const svgPt = function (el, x, y, m) { const p = el.ownerSVGElement.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(m); };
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
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && !t.classList.contains('cq'); }).map(function (t) { return { t: t.textContent.trim(), r: inked(t) }; });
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
      out.lines.push([sec, kind, (el.id ? el.id + ' ' : '') + cls, s.stroke, sw, Number(s.opacity), el.tagName]);
      if (el.tagName === 'line' && el.hasAttribute('marker-end')) {
        const x1 = +el.getAttribute('x1'), y1 = +el.getAttribute('y1'), x2 = +el.getAttribute('x2'), y2 = +el.getAttribute('y2'), L = Math.hypot(x2 - x1, y2 - y1);
        if (!L) return;
        const mk = svg.ownerDocument.querySelector((el.getAttribute('marker-end').match(/#[\w-]+/) || ['#none'])[0]), mw = mk ? +mk.getAttribute('markerWidth') : 5;
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, u = sw / 2 * mw / 5;   /* marker: 10 units, tip at 10, refX 8, width mw·sw */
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
        if (inside || segHit(r, a.a, a.b, a.w / 2) || segHit(r, T[0], T[1], 0) || segHit(r, T[1], T[2], 0) || segHit(r, T[2], T[0], 0)) out.onLine.push(sec + ': "' + t.textContent.trim() + '" (x ' + t.getAttribute('x') + ', y ' + t.getAttribute('y') + ') on arrow ' + (a.el.id || a.el.getAttribute('class')));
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

/** Judge the figure lines of one audit against LINE_RULES (colour role, width and opacity by class): the kinds seen. */
function judgeLines(lines, theme, tag) {
  const seen = {}, C = COL[theme];
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = String(l[2]), col = l[3], w = l[4], op = l[5], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + name + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    const rule = LINE_RULES.find(function (r) { return r[0].test(name); });
    ok(!!rule && rule[1].some(function (k) { return C[k] === col; }) && rule[2].indexOf(w) >= 0 && Math.abs(op - rule[3]) < 1e-6, where + ': ' + col + ' ' + w + ' op ' + op + (rule ? '' : ' (no rule for this class)'));
  });
  return Object.keys(seen).sort();
}
/** Go to stage k (from 0) of player p without playing it. */
async function goStage(page, p, k) {
  await page.evaluate(function (a) { const b = document.querySelector('[data-p="' + a[0] + '"]'); for (let j = 0; j < 8; j++) b.querySelector('.ctl .b').click(); for (let j = 0; j < a[1]; j++) b.querySelector('.ctl .n').click(); }, [p, k]);
  await page.waitForTimeout(STAGE_WAIT);
}
/** Run the in-page audits on the lab once it has been set: text outside its figure, overlaps, labels on lines, line rules. */
async function labAudit(page, tag, theme) {
  (await page.evaluate(svgBounds, '#lab')).forEach(function (q) { ok(false, tag + ' ' + q); });
  const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
  a.overlap.concat(a.contrast, a.clipped).forEach(function (q) { ok(false, tag + ' ' + q); });
  const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
  f.onLine.forEach(function (q) { ok(false, tag + ' label on a line: ' + q); });
  judgeLines(f.lines, theme, tag);
}
/** Read the time plot of the lab: the curve's points in seconds and volts, mapped by the plot's own tick labels. */
function readTimePlot() {
  const g = document.getElementById('lgt'), kids = Array.prototype.slice.call(g.children), num = function (s) { return +s.replace(/−/g, '-'); };
  const vt = [], tt = [];
  let vx = null;
  kids.forEach(function (e, k) {
    if (e.tagName === 'line' && e.getAttribute('class') === 'axis' && e.getAttribute('x1') === e.getAttribute('x2')) vx = +e.getAttribute('x1');
    const nx = kids[k + 1];
    if (e.tagName !== 'line' || !nx || nx.tagName !== 'text' || e.getAttribute('class') !== 'axisn') return;
    if (e.getAttribute('y1') === e.getAttribute('y2')) vt.push([num(nx.textContent), +e.getAttribute('y1')]);
    else if (/^[0-9]+$/.test(nx.textContent)) tt.push([+nx.textContent, +nx.getAttribute('x')]);
  });
  const pts = (document.getElementById('lcv').getAttribute('points') || '').trim().split(/\s+/).map(function (q) { return q.split(',').map(Number); });
  return { vt: vt, tt: tt, vx: vx, pts: pts };
}
/** Check the lab's curve against hand values f(t): every point inside the frame within CURVE_PX of the hand curve, the
    value axis holds the hand curve, the ticks are evenly spaced. */
function curveCheck(r, f, tag, nT, tMax, clip) {
  ok(r.vt.length >= 2 && r.tt.length >= 2, tag + ': ticks read ' + r.vt.length + ' ' + r.tt.length);
  if (r.vt.length < 2 || r.tt.length < 2) return;
  const v0 = r.vt[0], v1 = r.vt[r.vt.length - 1], t0 = r.tt[0], t1 = r.tt[r.tt.length - 1];
  const Y = function (v) { return v0[1] + (v - v0[0]) * (v1[1] - v0[1]) / (v1[0] - v0[0]); }, X = function (t) { return t0[1] + (t - t0[0]) * (t1[1] - t0[1]) / (t1[0] - t0[0]); };
  const lo = Math.min(v0[0], v1[0]), hi = Math.max(v0[0], v1[0]);
  ok(r.pts.length === nT + 1, tag + ': ' + r.pts.length + ' curve points, want ' + (nT + 1));
  let worst = 0, outside = 0;
  r.pts.forEach(function (p, k) {
    const t = tMax * k / nT, v = f(t), yy = Math.min(Math.max(Y(v), Math.min(Y(hi), Y(lo)) - clip), Math.max(Y(hi), Y(lo)) + clip);
    if (v < lo - 1e-6 * (hi - lo) || v > hi + 1e-6 * (hi - lo)) outside++;   /* a millionth of the axis: the page snaps a value within 5e-10 of a tick to it */
    worst = Math.max(worst, Math.abs(p[0] - X(t)), Math.abs(p[1] - yy));
  });
  ok(worst <= CURVE_PX + 0.05, tag + ': curve off the hand values by ' + worst.toFixed(2) + ' px');
  ok(outside === 0, tag + ': ' + outside + ' hand values outside the value axis ' + lo + ' to ' + hi);
  const st = r.vt.map(function (q, k) { return k ? q[0] - r.vt[k - 1][0] : null; }).slice(1);
  ok(st.every(function (d) { return Math.abs(d - st[0]) < 1e-9 * Math.max(1, Math.abs(st[0])); }) && r.vt.some(function (q) { return Math.abs(q[0]) < 1e-12; }), tag + ': value ticks even and through 0 ' + r.vt.map(function (q) { return q[0]; }));
}
/** The page's common parts: model button, predict, summary links, exit ticket (right, wrong, not a number), worksheet
    (stored, restored in a fresh context, bad stores refused with their reason, Export's file), storage keys. */
async function commonChecks(page, ctx, browser, tag) {
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s && getComputedStyle(m).display === 'none' && b.getAttribute('aria-expanded') === 'false'; }), tag + ': Model button opens and closes the model and reports it');
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === LECT.model.length && LECT.model.every(function (re, k) { return re.test(model[k]); }), tag + ': model paragraphs ' + JSON.stringify(model.map(function (m) { return m.slice(0, 80); })));
  ok(await page.evaluate(function (re) { const a = document.getElementById('preAns'), b = document.getElementById('preBtn'); const h = a.hidden && b.getAttribute('aria-expanded') === 'false'; b.click(); return h && !a.hidden && b.getAttribute('aria-expanded') === 'true' && new RegExp(re).test(a.textContent); }, LECT.predict), tag + ': predict answer shown on Show answer');
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a');
    return { h3: document.querySelector('#summary h3').textContent, heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent]; }),
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3 === LECT.sumHead && sum.vis && sum.heads.join('|') === LECT.summary.join('|'), tag + ': summary points ' + sum.heads.join('|'));
  ok(JSON.stringify(sum.links) === JSON.stringify(LECT.links), tag + ': summary links ' + JSON.stringify(sum.links));
  LECT.links.forEach(function (l) { if (!fs.existsSync(path.resolve(path.dirname(FILE), l[0]))) warns.push('summary link ' + l[0] + ' does not resolve to a file (yet)'); });
  ok(sum.nav.length >= 9 && sum.nav.every(Boolean), tag + ': every section link has its section');
  /* exit ticket: blank, wrong, right (and right at the 2 % edge) */
  const exitRun = async function (vals) {
    return page.evaluate(function (v) {
      const boxes = document.querySelectorAll('.exit [data-ans]');
      boxes.forEach(function (b, k) { b.value = v[k]; });
      document.getElementById('exitchk').click();
      return { marks: Array.prototype.map.call(boxes, function (b) { return b.parentNode.querySelector('.mark').textContent; }), res: document.getElementById('exitres').textContent };
    }, vals);
  };
  let r = await exitRun(['', 'x', '', '']);
  ok(r.marks.every(function (m) { return m === ' ✗ enter a number'; }) && r.res === '0 of 4 right.', tag + ': exit blank ' + JSON.stringify(r));
  r = await exitRun(LECT.exitWrong.map(String));
  ok(r.marks.every(function (m, k) { return m === ' ✗ try again (slide ' + LECT.exitSlides[k] + ')'; }) && r.res === '0 of 4 right.', tag + ': exit wrong ' + JSON.stringify(r));
  r = await exitRun(LECT.exitRight.map(function (x) { return String(x).replace('-', '−'); }));
  ok(r.marks.every(function (m) { return m === ' ✓'; }) && r.res === '4 of 4 right.', tag + ': exit right ' + JSON.stringify(r));
  r = await exitRun(LECT.exitRight.map(function (x) { return String(x * 1.019); }));
  ok(r.marks.every(function (m) { return m === ' ✓'; }), tag + ': exit right within 2 % ' + JSON.stringify(r));
  r = await exitRun(LECT.exitRight.map(function (x) { return String(x * 1.03); }));
  ok(r.marks.every(function (m) { return m !== ' ✓'; }), tag + ': exit wrong at 3 % ' + JSON.stringify(r));
  /* worksheet */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-26');
  await page.fill('#experiments [data-k="e1"]', LECT.wsAnswer);
  const stored = await page.evaluate(function (k) { return localStorage.getItem(k); }, LECT.wsKey);
  ok(/"name":"Test Student"/.test(stored) && stored.indexOf(JSON.stringify(LECT.wsAnswer).slice(1, -1)) > 0, tag + ': worksheet stored ' + stored);
  ok(await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); }) === [LECT.wsKey, 'ece2003-theme'].sort().join(','), tag + ': only own storage keys');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === LECT.wsFile, tag + ': export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(txt.indexOf('Name: Test Student') > 0 && txt.indexOf(LECT.wsAnswer) > 0 && txt.indexOf(VERSION) > 0 && txt.indexOf(LECT.title) > 0, tag + ': export text ' + txt.slice(0, 120));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to ' + LECT.wsFile + '.', tag + ': export status');
  const rc = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await rc.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [LECT.wsKey, stored]);
  const rp = await rc.newPage(); await rp.goto(URL_); await rp.waitForTimeout(300);
  const back = await rp.evaluate(function () { return ['wsn', 'wss', 'wsd'].map(function (id) { return document.getElementById(id).value; }).concat([document.querySelector('#experiments [data-k="e1"]').value]); });
  ok(back.join('|') === 'Test Student|03|2026-12-26|' + LECT.wsAnswer, tag + ': worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['not json', '[1,2]', '{"name":5}', '{"evil":"x"}', '{"date":"yesterday"}']) {
    const c2 = await browser.newContext();
    await c2.addInitScript(function (a) { localStorage.setItem(a[0], a[1]); }, [LECT.wsKey, bad]);
    const p2 = await c2.newPage(); await p2.goto(URL_); await p2.waitForTimeout(300);
    const q = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    ok(/were not loaded: .+\. The worksheet starts empty\.$/.test(q[0]) && q[1] === '', tag + ': bad store refused ' + bad + ': ' + q[0]);
    await c2.close();
  }
  const det = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#experiments details'), function (d) { return d.querySelector('summary').textContent; }); });
  ok(det.length === 4 && det.every(function (s) { return s === 'What you should see'; }), tag + ': four "What you should see" answers');
  ok(await page.evaluate(function () { return document.querySelectorAll('#experiments textarea[data-k]').length; }) === 4, tag + ': four answer boxes');
}
/** Every stage's narration note is the caption word for word, and the notes hold the page's numbers (no stray tokens). */
function notesChecks() {
  const all = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/\bTODO\b|\bundefined\b|NaN|\[|\]|mockup|your call/i.test(all), 'notes: no stray tokens');
  ok(NOTES.every(function (n) { return n.every(function (s) { return s.length > 20 && /[.?!]$/.test(s.trim()); }); }), 'notes: every note a sentence');
}

/* ── this lecture ── */
const TITLE = 'The Laplace Transform and Its Table';
const NOTES_JSON = JSON.parse(fs.readFileSync(path.join(SRC, 'C27_Laplace', 'notes.json'), 'utf8'));
const NOTES = NOTES_JSON.slides;   /* the captions as written (check fixes 31 Dec 2026: written symbols, x_{ab} shown as x with subscript ab) */
/* The words the clips speak: notes.json "spoken" in place of a caption where it has one. */
const SAID = NOTES.map(function (seg, s) { return seg.map(function (n, k) { return (NOTES_JSON.spoken || {})['s' + (s + 1) + '_' + (k + 1)] || n; }); });
/** A caption's text as the page shows it: x_{ab} becomes x then ab (the shell's subscript markup). */
function shown(n) { return n.replace(/([A-Za-zα-ω])_\{([^{}]+)\}/g, '$1$2'); }
const PLAYERS = [['op', 'opening', 4], ['s1', 'definition', 5], ['s2', 'three', 4], ['s3', 'table', 5], ['s4', 'properties', 4], ['s5', 'calculus', 5], ['s6', 'circuit', 5]];
const N_CLIPS = 32;
const VOICE = /en-GB-LibbyNeural, rate -4 %/;
const FILE_RE = /Week_13[\\/]C27_The_Laplace_Transform_and_Its_Table_v1\.0\.19\.html$/;
const LECT = {
  title: TITLE,
  model: [/^The one-sided Laplace transform: only t ≥ 0− enters the integral.*Circuits are those of C25 and C26.*passive sign convention.*three significant figures\.$/],
  sumHead: 'What we found',
  predict: '^4 V\\. sV\\(s\\) = 12 − ',
  summary: ['Why:', 'The definition:', 'Why 0−:', 'Three from the integral:', 'Poles and zeros:', 'The table:', 'Properties:', 'Start and end:', 'Circuits:'],
  links: [['../Week_12/C26b_Solving_the_Second_Order_Differential_Equation_v2.1.7.html', 'C26b Solving the Second-Order Differential Equation'], ['C27b_Completing_the_Square_v1.0.10.html', 'C27b Completing the Square'], ['../../index.html', 'ECE 2003 Circuit Analysis Lectures']],
  exitRight: [0.12, 20, 6.32, 2], exitWrong: [0.2, 10, 10, 0], exitSlides: [3, 4, 4, 5],
  wsKey: 'ece2003-C27-worksheet', wsFile: 'C27_worksheet.txt', wsAnswer: 'pole at −1, 1 s; at a = 4, 0.25 s'
};
/* The lab's s-plane frame and the time plot's samples and end, written again for this test (σ, jω ranges in Np/s, rad/s). */
const SPF = { x0: 70, y0: 276, w: 540, h: 250, sa: -8, sb: 3, wa: -12, wb: 12 };
const LAB_NT = 480, LAB_T = 6, LAB_CLIP = 4;
const USES = { u: '', d: '', r: '', e: 'a', te: 'a', sin: 'w', cos: 'w', ds: 'aw', dc: 'aw' };
const AUNIT = { r: 'V/s', te: 'V/s', d: 'V·s' };

/** The lab by hand for waveform fn: v(t), the poles [σ, ω], the zeros, v(0⁺) (null: an impulse), and the final value
    (a number, 'axis' or 'rhp'), all from the definitions written here (no page code). */
function labHand(fn, A, a, w) {
  const E = function (t) { return Math.exp(-a * t); };
  const h = { f: null, poles: [], zeros: [], v0: null, fin: null };
  if (fn === 'u') { h.f = function () { return A; }; h.poles = [[0, 0]]; h.v0 = A; h.fin = A; }
  if (fn === 'd') { h.f = function () { return 0; }; h.v0 = null; h.fin = 0; }
  if (fn === 'r') { h.f = function (t) { return A * t; }; h.poles = [[0, 0], [0, 0]]; h.v0 = 0; h.fin = 'axis'; }
  if (fn === 'e') { h.f = function (t) { return A * E(t); }; h.poles = [[-a, 0]]; h.v0 = A; h.fin = a > 0 ? 0 : a === 0 ? A : 'rhp'; }
  if (fn === 'te') { h.f = function (t) { return A * t * E(t); }; h.poles = [[-a, 0], [-a, 0]]; h.v0 = 0; h.fin = a > 0 ? 0 : a === 0 ? 'axis' : 'rhp'; }
  if (fn === 'sin') { h.f = function (t) { return A * Math.sin(w * t); }; h.poles = [[0, w], [0, -w]]; h.v0 = 0; h.fin = 'axis'; }
  if (fn === 'cos') { h.f = function (t) { return A * Math.cos(w * t); }; h.poles = [[0, w], [0, -w]]; h.zeros = [[0, 0]]; h.v0 = A; h.fin = 'axis'; }
  if (fn === 'ds' || fn === 'dc') {
    const sn = fn === 'ds';
    h.f = function (t) { return A * E(t) * (sn ? Math.sin(w * t) : Math.cos(w * t)); }; h.poles = [[-a, w], [-a, -w]]; if (!sn) h.zeros = [[-a, 0]];
    h.v0 = sn ? 0 : A; h.fin = a > 0 ? 0 : a === 0 ? 'axis' : 'rhp';
  }
  if (A === 0) { h.poles = []; h.zeros = []; }
  return h;
}
/** Poles as the page words them, built here from hand poles: "−2", "−2 ± j4", "±j4", "0 (twice)", "none". */
function poleWords(P) {
  if (!P.length) return 'none';
  const out = [], seen = {};
  P.forEach(function (q) {
    if (q[1] < 0) return;
    const k = q[0].toFixed(3) + ',' + q[1].toFixed(3);
    if (seen[k]) return;
    seen[k] = 1;
    const n = P.filter(function (o) { return o[0].toFixed(3) === q[0].toFixed(3) && o[1].toFixed(3) === q[1].toFixed(3); }).length;
    out.push((q[1] > 0 ? (q[0] === 0 ? '±j' + f3(q[1]) : f3(q[0]) + ' ± j' + f3(q[1])) : f3(q[0])) + (n > 1 ? ' (twice)' : ''));
  });
  return out.join(', ');
}
/** Set the lab and read what it shows. */
async function labRead(page, fn, A, a, w) {
  return page.evaluate(function (c) {
    const fnEl = document.getElementById('fn'); fnEl.value = c[0]; fnEl.dispatchEvent(new Event('input'));
    [['A', c[1]], ['a', c[2]], ['w', c[3]]].forEach(function (q) { const e = document.getElementById(q[0]); e.value = q[1]; e.dispatchEvent(new Event('input')); });
    const o = {};
    ['vA', 'va', 'vw', 'labnow'].forEach(function (id) { o[id] = document.getElementById(id).textContent; });
    o.dis = ['a', 'w'].map(function (id) { return document.getElementById(id).disabled; });
    o.dim = ['a', 'w'].map(function (id) { return document.getElementById(id).closest('label').classList.contains('dim'); });
    o.vt = ['A', 'a', 'w'].map(function (id) { return document.getElementById(id).getAttribute('aria-valuetext'); });
    o.lines = Array.prototype.map.call(document.querySelectorAll('#liveeq > div'), function (d) { return [d.className, d.textContent.replace(/\u200b/g, '')]; });
    o.marks = Array.prototype.map.call(document.querySelectorAll('#lpz path.pole'), function (p) { const n = p.getAttribute('d').match(/-?[0-9.]+/g).map(Number); return [(n[0] + n[2]) / 2, (n[1] + n[3]) / 2]; });
    o.zeros = Array.prototype.map.call(document.querySelectorAll('#lpz circle.zero'), function (c) { return [+c.getAttribute('cx'), +c.getAttribute('cy')]; });
    const imp = document.getElementById('limp'); o.imp = [+imp.getAttribute('x1'), +imp.getAttribute('y1'), +imp.getAttribute('y2')];
    return o;
  }, [fn, A, a, w]).then(async function (o) { o.plot = await page.evaluate(readTimePlot); return o; });
}
/** One lab setting against the hand values: readouts, greyed sliders, the curve, poles and zeros on the s-plane, the
    live lines (poles, theorems) and the warnings. */
async function labCheck(page, fn, A, a, w, tag) {
  const o = await labRead(page, fn, A, a, w), h = labHand(fn, A, a, w), at = tag + ' lab ' + [fn, A, a, w].join(' ');
  const unit = AUNIT[fn] || 'V';
  ok(o.vA === f3(A) + ' ' + unit && o.va === f3(a) + ' Np/s' && o.vw === f3(w) + ' rad/s', at + ': readouts ' + [o.vA, o.va, o.vw]);
  ok(o.dis[0] === (USES[fn].indexOf('a') < 0) && o.dis[1] === (USES[fn].indexOf('w') < 0) && o.dis.join() === o.dim.join(), at + ': greyed sliders ' + o.dis + ' ' + o.dim);
  ok(/^(minus )?[0-9.]+ (volts|volts per second|volt seconds)$/.test(o.vt[0]) && / nepers per second$/.test(o.vt[1]) && / radians per second$/.test(o.vt[2]), at + ': spoken values ' + o.vt);
  const txt = o.lines.map(function (l) { return l[1]; }), warn = o.lines.filter(function (l) { return /warn/.test(l[0]); }).map(function (l) { return l[1]; });
  if (A === 0) {
    ok(txt[0] === 'v(t) = 0, V(s) = 0' && warn.length === 1 && /^A = 0: /.test(warn[0]) && o.marks.length === 0, at + ': A = 0 lines ' + JSON.stringify(txt));
    return;
  }
  if (fn !== 'd') curveCheck(o.plot, h.f, at, LAB_NT, LAB_T, LAB_CLIP);
  else ok(o.imp[0] > 0 && o.imp[1] !== o.imp[2] && o.plot.pts.length === 2, at + ': impulse drawn as an arrow, the curve flat ' + o.imp);
  const pl = txt.find(function (s) { return /^poles: /.test(s); }) || '';
  ok(pl.indexOf('poles: ' + poleWords(h.poles) + (h.zeros.length ? '; zero (V(s) = 0) at ' + f3(h.zeros[0][0]) : '') + '; exists for ') === 0, at + ': poles line "' + pl + '" want ' + poleWords(h.poles));
  const X = function (s) { return SPF.x0 + (s - SPF.sa) / (SPF.sb - SPF.sa) * SPF.w; }, Y = function (x) { return SPF.y0 - (x - SPF.wa) / (SPF.wb - SPF.wa) * SPF.h; };
  const distinct = h.poles.filter(function (q, k) { return h.poles.findIndex(function (r) { return r[0] === q[0] && r[1] === q[1]; }) === k; });
  ok(o.marks.length === distinct.length && distinct.every(function (q) { return o.marks.some(function (m) { return Math.abs(m[0] - X(q[0])) < 0.05 && Math.abs(m[1] - Y(q[1])) < 0.05; }); }), at + ': pole crosses ' + JSON.stringify(o.marks));
  ok(o.zeros.length === h.zeros.length && h.zeros.every(function (q) { return o.zeros.some(function (m) { return Math.abs(m[0] - X(q[0])) < 0.05 && Math.abs(m[1] - Y(q[1])) < 0.05; }); }), at + ': zero circles ' + JSON.stringify(o.zeros));
  const iv = txt.find(function (s) { return /^initial value: /.test(s); }) || '', fv = txt.find(function (s) { return /^final value: /.test(s); }) || '';
  if (h.v0 === null) ok(/does not apply: V\(s\) is not proper/.test(iv), at + ': initial value for the impulse ' + iv);
  else { const m = iv.replace(/−/g, '-').match(/sV\(s\) = (-?[0-9.]+) V; v\(0\+\) = (-?[0-9.]+) V ✓$/); ok(!!m && +m[1] === +f3(h.v0).replace('−', '-') && +m[2] === +m[1] && Math.abs(h.f(0) - h.v0) < 1e-12, at + ': initial value ' + iv); }
  if (typeof h.fin === 'number') { const m = fv.replace(/−/g, '-').match(/sV\(s\) = (-?[0-9.]+) V; v\(∞\) = (-?[0-9.]+) V ✓$/); ok(!!m && +m[1] === +f3(h.fin).replace('−', '-') && +m[2] === +m[1] && (fn === 'd' || Math.abs(h.f(200) - h.fin) < 1e-3 * Math.max(1, Math.abs(A))), at + ': final value ' + fv); }
  else {
    const grows = fn === 'r' || ((fn === 'e' || fn === 'te') && a < 0) || (fn === 'te' && a === 0);
    ok(fv === 'final value: does not apply: ' + (h.fin === 'axis' ? 'sV(s) has poles on the jω axis' : 'sV(s) has a pole in the right half-plane') + '; v(t) ' + (grows ? 'grows' : 'never settles'), at + ': final value ' + fv);
  }
  const wantWarn = [];
  if (USES[fn].indexOf('a') >= 0 && a < 0) wantWarn.push('a < 0');
  if ((fn === 'ds' || fn === 'dc') && a === 0) wantWarn.push('a = 0: no damping');
  if (fn === 'te' && a === 0) wantWarn.push('a = 0: t e');
  ok(warn.length === wantWarn.length && wantWarn.every(function (w0, k) { return warn[k].indexOf(w0) === 0; }), at + ': warnings ' + JSON.stringify(warn) + ' want ' + wantWarn);
  ok(!/NaN|Infinity|undefined/.test(JSON.stringify(o)), at + ': bad number');
}
/** The lab settings checked at every view: each waveform at its defaults, the slider ends, and every warning. */
const LAB_CASES = [['e', 5, 2, 4], ['u', 5, 2, 4], ['d', -3, 2, 4], ['r', 2, 2, 4], ['te', 10, 2, 4], ['sin', 5, 2, 4], ['cos', 5, 2, 3], ['ds', 5, 1, 4], ['dc', -7.5, 1, 4],
  ['e', 10, -1, 0.5], ['te', 10, 0, 10], ['ds', 10, 0, 10], ['dc', -10, 6, 0.5], ['e', 0, 2, 4], ['e', -10, 6, 4], ['ds', 5, -1, 10], ['sin', -10, 2, 0.5]];
/** The lab: the cases, then (light, 1366) sweeps of every slider for every waveform and random settings. */
async function labAll(page, tag, theme, full) {
  for (const c of LAB_CASES) { await labCheck(page, c[0], c[1], c[2], c[3], tag); await labAudit(page, tag + ' lab ' + c, theme); }
  if (!full) return;
  for (const fn of Object.keys(USES)) {
    for (let k = -20; k <= 20; k += 5) await labCheck(page, fn, k / 2, 1.5, 3.5, tag + ' sweep A');
    if (USES[fn].indexOf('a') >= 0) for (let k = -10; k <= 60; k += 7) await labCheck(page, fn, 4, k / 10, 3.5, tag + ' sweep a');
    if (USES[fn].indexOf('w') >= 0) for (let k = 1; k <= 20; k += 3) await labCheck(page, fn, 4, 0.8, k / 2, tag + ' sweep ω');
  }
  const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, fns = Object.keys(USES);
  for (let j = 0; j < SWEEP_N; j++) {
    const set = [fns[rnd(0, fns.length - 1)], rnd(-20, 20) / 2, rnd(-10, 60) / 10, rnd(1, 20) / 2];
    await labCheck(page, set[0], set[1], set[2], set[3], tag + ' random');
    if (j % 3 === 0) await labAudit(page, tag + ' random lab ' + set, theme);
  }
  await labCheck(page, 'e', 5, 2, 4, tag + ' back to the start');
}
/** This lecture's slides against hand values: the numbers each slide prints, recomputed here. */
async function deepChecks(page, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/[\u200b\u00a0]/g, ' ').replace(/ +/g, ' '); }); return o; });
  const tau = 2000 * 100e-6, area = 12 / 2 - 8 / (2 + 5), wd = Math.sqrt(1 / (1e-3 * 1e-6) - 5000 * 5000), amp = -10 / (1e-3 * wd);
  ok(txt.opening.indexOf('RC = 2 kΩ × 100 µF = ' + f3(tau) + ' s') >= 0, tag + ': opening tau ' + f3(tau));
  ok(txt.definition.indexOf('= ' + f3(area) + ' V·s') >= 0, tag + ': slide 1 V(2) ' + f3(area));
  ok(txt.circuit.indexOf('= ' + Math.round(wd).toLocaleString('en-US') + ' rad/s') >= 0 && txt.circuit.indexOf('≈ ' + amp.toFixed(3).replace('-', '−') + ' A') >= 0, tag + ': slide 6 ω_d and the constant ' + Math.round(wd) + ' ' + f3(amp));
  ok(txt.calculus.indexOf('sV(s) → 12 − 0 = 12 V ✓') >= 0 && txt.calculus.indexOf('→ 12 − 8 = 4 V') >= 0, tag + ': slide 5 theorems');
  ok(txt.experiments.indexOf('= ' + f3(0.5) + ' s; the peak is') >= 0 && txt.experiments.indexOf('= ' + f3(10 * 0.5 * Math.exp(-1)) + ' V.') >= 0, tag + ': experiment 4 peak');
  ok(txt.experiments.indexOf('= ' + f3(2 * Math.PI / 4) + ' s.') >= 0, tag + ': experiment 2 swing');
}


/* ── players and narration (C26's) ── */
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
    ok(v.txt === shown(NOTES[pi][k]), tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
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
  ok(/\n {2}Version: v1\.0\.19\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(FILE_RE.test(FILE), 'file name version and week folder');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/<!--[\s\S]*?-->/g, '')), 'no web addresses in the page');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, N_CLIPS + ' embedded clips');
  ok(VOICE.test(html), 'header names the voice');
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  notesChecks();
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
    await page.evaluate(function () { ['preBtn', 'exitchk', 'modelbtn'].forEach(function (id) { document.getElementById(id).click(); }); document.querySelectorAll('details').forEach(function (d) { d.open = true; }); });
    if (SHOTS) for (const id of ['summary', 'lab', 'experiments']) await (await page.$('#' + id)).screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' sideways scroll, all open');
    a.contrast.concat(a.clipped, a.overlap).forEach(function (c) { ok(false, tag + ' page, all open: ' + c); });
    (await page.evaluate(svgBounds, null)).forEach(function (c) { ok(false, tag + ' page, all open: ' + c); });
    ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
    await page.reload(); await page.waitForTimeout(STAGE_WAIT + 200);
    const full = theme === 'light' && vw.w === 1366;
    await labAll(page, tag, theme, full);
    if (full) { await deepChecks(page, tag); await commonChecks(page, ctx, browser, tag); }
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
