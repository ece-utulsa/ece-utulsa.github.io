/* Developer test of C28 Inverse Laplace by Partial Fractions v1.0.6 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c28_page_test.js <absolute path to the built C28 html> [screenshot folder]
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
const VERSION = 'v1.1.6';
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
  ok(!/\bTODO\b|\bundefined\b|\bNaN\b|\[|\]|[Mm]ockup|[Yy]our call/.test(all), 'notes: no stray tokens');
  ok(NOTES.every(function (n) { return n.every(function (s) { return s.length > 20 && /[.?!]$/.test(s.trim()); }); }), 'notes: every note a sentence');
}

/* ── this lecture ── */
const TITLE = 'Inverse Laplace by Partial Fractions';
const NOTES_JSON = JSON.parse(fs.readFileSync(path.join(SRC, 'C28_InverseLaplace', 'notes.json'), 'utf8'));
const NOTES = NOTES_JSON.slides;   /* the captions as written (check fixes 31 Dec 2026: written symbols, x_{ab} shown as x with subscript ab) */
/* The words the clips speak: notes.json "spoken" in place of a caption where it has one. */
const SAID = NOTES.map(function (seg, s) { return seg.map(function (n, k) { return (NOTES_JSON.spoken || {})['s' + (s + 1) + '_' + (k + 1)] || n; }); });
/** A caption's text as the page shows it: x_{ab} becomes x then ab (the shell's subscript markup). */
function shown(n) { return n.replace(/([A-Za-zα-ω])_\{([^{}]+)\}/g, '$1$2'); }
const PLAYERS = [['op', 'opening', 4], ['s1', 'factor', 5], ['s2', 'simple', 6], ['s3', 'repeated', 6], ['s4', 'complex', 6], ['s5', 'check', 5]];
const N_CLIPS = 32;
const VOICE = /en-GB-RyanNeural, rate -4 %/;
const FILE_RE = /Week_13[\\/]C28_Inverse_Laplace_by_Partial_Fractions_v1\.1\.6\.html$/;
const LECT = {
  title: TITLE,
  model: [/^F\(s\) = N\(s\)D\(s\), a ratio of polynomials with real coefficients.*D\(s\) is monic.*A factor \(s \+ p\) is a pole at s = −p\..*three significant figures\.$/],
  sumHead: 'What we found',
  predict: '^12 V\\. Cover the factor s and set s = 0',
  summary: ['Why:', 'Proper first:', 'Factor D(s):', 'Simple poles:', 'Repeated poles:', 'Complex poles:', 'Check:', 'Circuits:'],
  links: [['C27b_Completing_the_Square_v1.0.10.html', 'C27b Completing the Square'], ['../Week_14/C29_Circuit_Elements_in_the_s_Domain_v1.1.6.html', 'C29 Circuit Elements in the s-Domain'], ['../../index.html', 'ECE 2003 Circuit Analysis Lectures']],
  exitRight: [4, 1.10, 2, 2], exitWrong: [-2, 2, 7, 0], exitSlides: [2, 3, 4, 5],
  wsKey: 'ece2003-C28-worksheet', wsFile: 'C28_worksheet.txt', wsAnswer: '−3.33, 10, −6.67; they add to 0'
};
const LAB_NT = 480, LAB_T = 6, LAB_CLIP = 4;
const USES = { s: ['r1', 'r2', 'r3'], r: ['r1', 'r2'], c: ['r1', 'al', 'be'] };
const SAMPLE_S = [0.37, 1.71, 2.93];   /* 1/s: real points where F(s) is matched to its terms (none is a pole of the lab's range) */

/** The lab by hand: F(s) = N(s)/D(s) for pattern pat with slider values p (a factor s + p), α, β and N = [n3, n2, n1, n0].
    Returns the impulse weight, the terms' coefficients (found by matching F at SAMPLE_S, Gaussian elimination), f(t) of the
    proper part, its poles, f(0⁺), and the final value (a number, 'axis' or 'rhp'); null terms when two poles coincide. */
function labHand(pat, p1, p2, p3, al, be, N) {
  const D = pat === 's' ? function (s) { return (s + p1) * (s + p2) * (s + p3); } : pat === 'r' ? function (s) { return (s + p1) * (s + p1) * (s + p2); } : function (s) { return (s + p1) * ((s + al) * (s + al) + be * be); };
  const Nv = function (s) { return ((N[0] * s + N[1]) * s + N[2]) * s + N[3]; }, F = function (s) { return Nv(s) / D(s) - N[0]; };   /* the proper part: N/D minus the quotient n3 */
  const h = { imp: N[0], ok: true, K: null, f: null, poles: [], zeroN: N.every(function (c) { return c === 0; }) };
  if ((pat === 's' && (p1 === p2 || p1 === p3 || p2 === p3)) || (pat === 'r' && p1 === p2)) { h.ok = false; return h; }
  const basis = pat === 's' ? [function (s) { return 1 / (s + p1); }, function (s) { return 1 / (s + p2); }, function (s) { return 1 / (s + p3); }]
    : pat === 'r' ? [function (s) { return 1 / ((s + p1) * (s + p1)); }, function (s) { return 1 / (s + p1); }, function (s) { return 1 / (s + p2); }]
      : [function (s) { return 1 / (s + p1); }, function (s) { return (s + al) / ((s + al) * (s + al) + be * be); }, function (s) { return be / ((s + al) * (s + al) + be * be); }];
  const K = gauss(SAMPLE_S.map(function (s) { return basis.map(function (g) { return g(s); }); }), SAMPLE_S.map(F));
  h.K = K;
  h.f = pat === 's' ? function (t) { return K[0] * Math.exp(-p1 * t) + K[1] * Math.exp(-p2 * t) + K[2] * Math.exp(-p3 * t); }
    : pat === 'r' ? function (t) { return (K[0] * t + K[1]) * Math.exp(-p1 * t) + K[2] * Math.exp(-p2 * t); }
      : function (t) { return K[0] * Math.exp(-p1 * t) + Math.exp(-al * t) * (K[1] * Math.cos(be * t) + K[2] * Math.sin(be * t)); };
  const tol = 1e-7 * (1 + Math.max.apply(null, N.map(Math.abs)));
  /* the poles that remain (a term whose coefficient is 0 has no pole): [σ, ω, power] */
  if (pat === 's') [p1, p2, p3].forEach(function (p, i) { if (Math.abs(K[i]) > tol) h.poles.push([-p, 0, 1]); });
  if (pat === 'r') { if (Math.abs(K[0]) > tol) h.poles.push([-p1, 0, 2]); else if (Math.abs(K[1]) > tol) h.poles.push([-p1, 0, 1]); if (Math.abs(K[2]) > tol) h.poles.push([-p2, 0, 1]); }
  if (pat === 'c') { if (Math.abs(K[0]) > tol) h.poles.push([-p1, 0, 1]); if (Math.abs(K[1]) > tol || Math.abs(K[2]) > tol) h.poles.push([-al, be, 1]); }
  h.f0 = h.f(0);
  const rhp = h.poles.some(function (q) { return q[0] > 1e-12; }), axis = h.poles.some(function (q) { return q[0] === 0 && q[1] > 0; }), z = h.poles.find(function (q) { return q[0] === 0 && q[1] === 0; });
  h.fin = rhp ? 'rhp' : axis || (z && z[2] > 1) ? 'axis' : z ? 1e-9 * F(1e-9) : 0;   /* the quotient n3 adds s·n3, which is 0 at s = 0 */
  if (typeof h.fin === 'number' && z) h.fin = Math.round(h.fin * 1e6) / 1e6;
  return h;
}
/** Set the lab and read what it shows. */
async function labRead(page, set) {
  return page.evaluate(function (c) {
    const ids = ['pat', 'r1', 'r2', 'r3', 'al', 'be', 'n3', 'n2', 'n1', 'n0'];
    ids.forEach(function (id, k) { const e = document.getElementById(id); e.value = c[k]; e.dispatchEvent(new Event('input')); });
    const o = { out: {} };
    ['vr1', 'vr2', 'vr3', 'val', 'vbe', 'vn3', 'vn2', 'vn1', 'vn0'].forEach(function (id) { o.out[id] = document.getElementById(id).textContent; });
    o.dis = ['r1', 'r2', 'r3', 'al', 'be'].map(function (id) { return document.getElementById(id).disabled; });
    o.dim = ['r1', 'r2', 'r3', 'al', 'be'].map(function (id) { return document.getElementById(id).closest('label').classList.contains('dim'); });
    o.lines = Array.prototype.map.call(document.querySelectorAll('#liveeq > div'), function (d) { return [d.className, d.textContent.replace(/\u200b/g, '')]; });
    o.marks = Array.prototype.map.call(document.querySelectorAll('#lpz path.pole'), function (p) { const n = p.getAttribute('d').match(/-?[0-9.]+/g).map(Number); return [(n[0] + n[2]) / 2, (n[1] + n[3]) / 2]; });
    o.cancel = document.querySelectorAll('#lpz circle').length;
    const imp = document.getElementById('limp'); o.imp = [+imp.getAttribute('x1'), +imp.getAttribute('y1'), +imp.getAttribute('y2')];
    return o;
  }, set).then(async function (o) { o.plot = await page.evaluate(readTimePlot); return o; });
}
/** One lab setting against the hand values: readouts, greyed sliders, the curve, the poles' crosses, the theorems and the
    warnings (improper, coinciding poles, right half-plane, α = 0, N = 0). */
async function labCheck(page, set, tag) {
  const pat = set[0], p1 = set[1], p2 = set[2], p3 = set[3], al = set[4], be = set[5], N = set.slice(6), at = tag + ' lab ' + set.join(' ');
  const o = await labRead(page, set), h = labHand(pat, p1, p2, p3, al, be, N);
  ok(['r1', 'r2', 'r3'].every(function (id, k) { return o.out['v' + id] === f3(set[k + 1]) + ' (pole ' + f3(-set[k + 1]) + ')'; }) && o.out.val === f3(al) + ' Np/s' && o.out.vbe === f3(be) + ' rad/s'
    && ['n3', 'n2', 'n1', 'n0'].every(function (id, k) { return o.out['v' + id] === f3(N[k]); }), at + ': readouts ' + JSON.stringify(o.out));
  ok(['r1', 'r2', 'r3', 'al', 'be'].every(function (id, k) { return o.dis[k] === (USES[pat].indexOf(id) < 0); }) && o.dis.join() === o.dim.join(), at + ': greyed sliders ' + o.dis);
  const txt = o.lines.map(function (l) { return l[1]; }), warn = o.lines.filter(function (l) { return /warn/.test(l[0]); }).map(function (l) { return l[1]; });
  if (h.zeroN) { ok(warn.length === 1 && /^N\(s\) = 0: /.test(warn[0]), at + ': N = 0 ' + JSON.stringify(warn)); return; }
  ok(/^Improper: /.test(warn[0] || '') === (N[0] !== 0), at + ': improper warning ' + JSON.stringify(warn[0]));
  if (!h.ok) { ok(warn.some(function (w) { return /^(Two poles coincide|p₂ equals p₁)/.test(w); }) && txt.length === 1 + warn.length, at + ': coinciding poles refused ' + JSON.stringify(txt)); return; }
  curveCheck(o.plot, h.f, at, LAB_NT, LAB_T, LAB_CLIP);
  const ft = txt.find(function (s) { return /^f\(t\) = /.test(s); }) || '';   /* v1.1.0: one-sided, [ … ] u(t) (u(t) ruling 31 Dec 2026) */
  ok(/(\] u\(t\)|[^\]] u\(t\)|δ\(t\)|= 0)$/.test(ft) && !/t ≥ 0/.test(ft), at + ': f(t) one-sided ' + ft);
  ok(N[0] === 0 ? o.imp[0] < 0 : o.imp[0] > 0 && o.imp[1] !== o.imp[2], at + ': impulse arrow ' + o.imp);
  const distinct = [];
  const all = pat === 's' ? [[-p1, 0], [-p2, 0], [-p3, 0]] : pat === 'r' ? [[-p1, 0], [-p2, 0]] : [[-p1, 0], [-al, be], [-al, -be]];
  all.forEach(function (q) { if (!distinct.some(function (r) { return r[0] === q[0] && r[1] === q[1]; })) distinct.push(q); });
  ok(o.marks.length === distinct.length, at + ': ' + o.marks.length + ' pole crosses, want ' + distinct.length);
  const iv = txt.find(function (s) { return /^initial value: /.test(s); }) || '', fv = txt.find(function (s) { return /^final value: /.test(s); }) || '';
  const m = iv.replace(/−/g, '-').match(/s·\(proper part\) = (-?[0-9.e]+); f\(0\+\) = (-?[0-9.e]+) ✓$/);
  ok(!!m && Math.abs(+m[2] - +f3(h.f0).replace('−', '-')) < 1e-9 && m[1] === m[2], at + ': initial value ' + iv + ' want ' + f3(h.f0));
  if (typeof h.fin === 'number') { const q = fv.replace(/−/g, '-').match(/sF\(s\) = (-?[0-9.e]+) = f\(∞\) ✓$/); ok(!!q && +q[1] === +f3(h.fin).replace('−', '-'), at + ': final value ' + fv + ' want ' + f3(h.fin)); }
  else ok(fv === 'final value: does not apply: sF(s) has ' + (h.fin === 'rhp' ? 'a pole in the right half-plane' : 'poles on the jω axis'), at + ': final value ' + fv + ' want ' + h.fin);
  ok(warn.some(function (w) { return /^A pole in the right half-plane/.test(w); }) === (h.fin === 'rhp'), at + ': right half-plane warning ' + JSON.stringify(warn));
  ok(warn.some(function (w) { return /^α = 0: /.test(w); }) === (pat === 'c' && al === 0 && h.poles.some(function (q) { return q[1] > 0; })), at + ': α = 0 warning');
  ok(!/NaN|Infinity|undefined/.test(JSON.stringify(o)), at + ': bad number');
}
/** The lab settings checked at every view: each pattern at the slides' values, the slider ends, and every warning. */
const LAB_CASES = [['s', 1, 2, 3, 2, 3, 0, 0, 10, 0], ['s', 1, 2, 4, 2, 3, 0, 0, 10, 0], ['s', 1, 1.5, 3, 2, 3, 0, 0, 10, 0], ['s', 1, 1, 3, 2, 3, 0, 0, 10, 0], ['s', 1, 2, 3, 2, 3, 1, 0, 0, 0],
  ['r', 1, 3, 3, 2, 3, 1, 0, 2, 6], ['r', 2, 2, 3, 2, 3, 0, 0, 1, 0], ['c', 1, 2, 3, 2, 3, 0, 0, 0, 60], ['c', 1, 2, 3, 0, 3, 0, 0, 0, 60], ['c', 1, 2, 3, 0.5, 3, 0, 0, 0, 60],
  ['s', -1, 0, 6, 4, 6, 3, 20, -20, 60], ['r', -1, 6, 0, 0, 0.5, -3, -20, 20, -60], ['c', 6, 0, 0, 4, 0.5, 0, 0, 0, 0], ['c', 0, 0, 0, 0, 6, 0, 1, 0, 0], ['s', 1, 2, 3, 2, 3, 0, 1, 3, 2]];
/** The lab: the cases, then (light, 1366) sweeps of every slider for every pattern and random settings. */
async function labAll(page, tag, theme, full) {
  for (const c of LAB_CASES) { await labCheck(page, c, tag); await labAudit(page, tag + ' lab ' + c, theme); }
  if (!full) return;
  for (const pat of ['s', 'r', 'c']) {
    for (let k = -2; k <= 12; k++) await labCheck(page, [pat, k / 2, 2.5, 4, 1.5, 2, 0, 1, 10, 0], tag + ' sweep p1');
    for (let k = -2; k <= 12; k++) await labCheck(page, [pat, 1, k / 2, 4, 1.5, 2, 0, 1, 10, 0], tag + ' sweep p2');
    for (let k = 0; k <= 8; k++) await labCheck(page, [pat, 1, 2, 3, k / 2, 2.5, 0, 0, 5, 20], tag + ' sweep α');
    for (let k = -20; k <= 20; k += 4) await labCheck(page, [pat, 1, 2, 3, 2, 3, 0, k, 3, 7], tag + ' sweep n2');
    for (let k = -3; k <= 3; k++) await labCheck(page, [pat, 1, 2, 3, 2, 3, k, 2, 3, 7], tag + ' sweep n3');
  }
  const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, pats = ['s', 'r', 'c'];
  for (let j = 0; j < SWEEP_N; j++) {
    const set = [pats[rnd(0, 2)], rnd(-2, 12) / 2, rnd(-2, 12) / 2, rnd(-2, 12) / 2, rnd(0, 8) / 2, rnd(1, 12) / 2, rnd(-3, 3), rnd(-20, 20), rnd(-20, 20), rnd(-60, 60)];
    await labCheck(page, set, tag + ' random');
    if (j % 3 === 0) await labAudit(page, tag + ' random lab ' + set, theme);
  }
  await labCheck(page, ['s', 1, 2, 3, 2, 3, 0, 0, 10, 0], tag + ' back to the start');
}
/** This lecture's slides against hand values: coefficients found here by matching F(s) at sample points. */
async function deepChecks(page, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/[\u200b\u00a0]/g, ' ').replace(/ +/g, ' '); }); return o; });
  const fit = function (F, basis) { return gauss(SAMPLE_S.map(function (s) { return basis.map(function (g) { return g(s); }); }), SAMPLE_S.map(F)); };
  const k2 = fit(function (s) { return 10 * s / ((s + 1) * (s + 2) * (s + 3)); }, [1, 2, 3].map(function (p) { return function (s) { return 1 / (s + p); }; }));
  ok(['= ' + f3(k2[0]), '= ' + f3(k2[1]), '= ' + f3(k2[2])].every(function (x) { return txt.simple.indexOf(x) >= 0; }), tag + ': slide 2 coefficients ' + k2.map(f3));
  const k3 = gauss([0.37, 1.71, 2.93, 4.4].map(function (s) { return [1 / s, 1 / ((s + 1) * (s + 1)), 1 / (s + 1), 1 / (s + 3)]; }), [0.37, 1.71, 2.93, 4.4].map(function (s) { return (s * s * s + 2 * s + 6) / (s * (s + 1) * (s + 1) * (s + 3)); }));
  ok(txt.repeated.indexOf('A = ' + f3(k3[0]) + ', B = ' + f3(k3[1]) + ', C = ' + f3(k3[2]) + ', D = ' + f3(k3[3])) >= 0, tag + ': slide 3 coefficients ' + k3.map(f3));
  const q = function (s) { return s * s + 4 * s + 13; }, k4 = fit(function (s) { return 60 / ((s + 1) * q(s)); }, [function (s) { return 1 / (s + 1); }, function (s) { return s / q(s); }, function (s) { return 1 / q(s); }]);
  ok(txt.complex.indexOf('so B = ' + f3(k4[1])) >= 0 && txt.complex.indexOf('so C = ' + f3(k4[2])) >= 0 && txt.complex.indexOf('= ' + f3(2 * Math.PI / 3) + ' s') >= 0, tag + ': slide 4 B, C and the swing ' + k4.map(f3));
  const wd = Math.sqrt(1e9 - 25e6);
  ok(txt.check.indexOf(Math.round(wd).toLocaleString('en-US') + 't u(t) A ✓') >= 0 && txt.check.indexOf((-1e4 / wd).toFixed(3).replace('-', '−')) >= 0, tag + ': slide 5 the circuit current');
  const e1 = fit(function (s) { return 10 * s / ((s + 1) * (s + 2) * (s + 4)); }, [1, 2, 4].map(function (p) { return function (s) { return 1 / (s + p); }; }));
  ok(txt.experiments.indexOf('= ' + f3(e1[0]) + ',') >= 0 && txt.experiments.indexOf('= ' + f3(e1[2]) + ';') >= 0, tag + ': experiment 1 ' + e1.map(f3));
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
  ok(/\n {2}Version: v1\.1\.6\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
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
