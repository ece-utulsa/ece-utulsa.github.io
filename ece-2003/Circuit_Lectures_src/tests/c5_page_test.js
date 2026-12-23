/* Developer test of C5 Complex Algebra and Phasors v2.0.13 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c5_page_test.js <absolute path to the built C5 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, side-panel rows up to the
   stage, the current row ringed, its chip pressed) with no clipped box, no overlapping SVG labels, text contrast ≥ 4.5:1
   (SVG text measured against the shape under it, blended with its opacity, or the page), no label on an arrow (shaft or
   head), a curve or a dashed line, no label within 2 px of its figure's edge, every arrowhead inside its grid, and every
   figure line drawn in the page's bright colours at its width (getComputedStyle; grid lines alone thin and faint).
   Then (light, 1366): the version in four places, the model text, slide 1's x and y sliders over the whole 21 × 21 grid
   (the three forms against hand polar and exponential values, labels clear at every point), slide 2's result at each
   stage, slide 3's turning arrow and slide 4's cursor moving, freezing with Freeze motion and standing still under
   reduced motion, slide 4's cursor sum, the worked example drawn to its numbers, the lab (120 random settings for each of
   + − × ÷ against hand complex arithmetic for the live line, the arrows along their true angles and inside the grid,
   B = 0 for ÷, the shortened-arrow and tall-wave notes), the experiments' numbers, the exit ticket, the worksheet
   (stored, restored in a fresh context, 5 bad stores refused with their reasons, Export's file), the model and predict
   buttons, the theme button, the chips, and the summary's Previous and Next links. Last, the narration: each staged
   section played through with its recorded clips (all six at once, one page each): every clip ends before its stage
   changes, each stage stays up at least its 7.5 s, and the player stops after the last clip.
   With a screenshot folder, saves the header, each section in both views and the slides at several stages. Prints one
   line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* px sideways, fraction of the smaller box up and down */
const EDGE_PX = 2;                            /* px: least gap between a label and its figure's edge */
const SWEEP = 120;                            /* random lab settings per operation */
const STAGE_WAIT = 550;                       /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                        /* ms: the shell's least time per stage while playing */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]];
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* The page's figure colours (rgb) per view: the final bright set, ink and the grid's ink2. */
const COLOURS = {
  light: { blue: '0,56,255', red: '224,0,18', green: '0,164,60', orange: '255,106,0', ink: '17,20,24', wire: '27,31,36', grid: '43,52,64' },
  dark: { blue: '77,148,255', red: '255,61,61', green: '31,224,90', orange: '255,163,26', ink: '238,241,244', wire: '223,228,234', grid: '208,215,222' }
};
/* Grid (or axis) box of each figure, in its own viewBox px: every arrowhead stays inside it. The opening card's arrows are
   checked against the card they sit in. */
const GRIDS = { z1svg: [34, 14, 346, 326], z2svg: [20, 38, 350, 302], rotsvg: [30, 40, 660, 300], kclsvg: [40, 90, 336, 250], labsvg: [16, 16, 324, 324], worked: [20, 20, 358, 306] };
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Number to 2 decimals with a true minus and no −0 (the page's format, written again here). */
function f2(x) { let s = (Math.abs(x) < 0.005 ? 0 : x).toFixed(2); if (/^-0\.00$/.test(s)) s = '0.00'; return s.replace('-', '−'); }
/** A typed slider value with a true minus. */
function sv(x) { return String(x).replace('-', '−'); }
/** Whether text got differs from want only where a hand value lies on a rounding tie (x.xx5 within 1e-9, where the
    page's and the test's floating-point paths may round apart): the same words, and every number within 0.005 + 1e-9 of
    its exact value in vals (the parts, then magnitude and angle). */
function tieSame(got, want, vals) {
  const NUM = /−?\d+\.\d+/g, g = got.match(NUM) || [], w = want.match(NUM) || [];
  if (got.replace(NUM, '#') !== want.replace(NUM, '#') || g.length !== vals.length) return false;
  return g.every(function (t, k) {
    const v = vals[k], x = +t.replace('−', '-'), onTie = Math.abs(Math.abs(v) * 100 % 1 - 0.5) < 1e-9 * Math.max(1, Math.abs(v) * 100);
    return t === w[k] || onTie && Math.abs(x - v) <= 0.005 + 1e-9;
  });
}
/** Hand complex arithmetic: [re, im] pairs. */
const C = {
  pol: function (m, a) { return [m * Math.cos(a * Math.PI / 180), m * Math.sin(a * Math.PI / 180)]; },
  add: function (p, q) { return [p[0] + q[0], p[1] + q[1]]; },
  sub: function (p, q) { return [p[0] - q[0], p[1] - q[1]]; },
  mul: function (p, q) { return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; },
  div: function (p, q) { const d = q[0] * q[0] + q[1] * q[1]; return d ? [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d] : null; },
  abs: function (p) { return Math.hypot(p[0], p[1]); },
  deg: function (p) { return Math.atan2(Math.abs(p[1]) < 1e-12 * Math.abs(p[0]) ? 0 : p[1], p[0]) * 180 / Math.PI; }
};
/** "a + jb" as the page writes it. */
function rect2(z) { const im = Math.abs(z[1]) < 0.005 ? 0 : z[1]; return f2(z[0]) + (im < 0 ? ' − ' : ' + ') + 'j' + f2(Math.abs(im)); }

/** In-page audit (as the C4 test): sideways scroll, clipped boxes, text contrast, overlapping visible SVG text. */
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

/** In-page figure audit, written apart from the page's own label placement: in screen px, every shown label of a figure
    against every shown arrow (its shaft and its exact head triangle), curve (path or circle, sampled every 2 px) and
    dashed line; every label at least edge px inside its figure; every arrowhead inside its grid (grids: viewBox boxes by
    figure id); and every stroked figure line's computed colour, width and opacity. Returns lists of problems and the
    line styles seen. */
function figAudit(args) {
  const edge = args[0], grids = args[1], only = args[2] || null, out = { label: [], edge: [], grid: [], overlap: [], styles: {} };
  const shown = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  const tr = function (el, x, y) { const p = el.ownerSVGElement.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(el.getScreenCTM()); return [q.x, q.y]; };
  const toLocal = function (svg, x, y) { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const ptSeg = function (p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; const u = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0; return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); };
  const inBox = function (p, r) { return p[0] >= r.left && p[0] <= r.right && p[1] >= r.top && p[1] <= r.bottom; };
  const segsCross = function (a, b, c, d) { const o = function (p, q, r) { return Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); }; return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
  const segBox = function (a, b, r) {
    if (inBox(a, r) || inBox(b, r)) return 0;
    const cs = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]];
    for (let k = 0; k < 4; k++) if (segsCross(a, b, cs[k], cs[(k + 1) % 4])) return 0;
    return Math.min.apply(null, cs.map(function (c) { return ptSeg(c, a, b); }).concat([a, b].map(function (p) { return Math.hypot(Math.max(r.left - p[0], 0, p[0] - r.right), Math.max(r.top - p[1], 0, p[1] - r.bottom)); })));
  };
  const inTri = function (p, t) { const s = function (a, b) { return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); }; const d1 = s(t[0], t[1]), d2 = s(t[1], t[2]), d3 = s(t[2], t[0]); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const triBox = function (t, r) {
    if (t.some(function (p) { return inBox(p, r); })) return true;
    const cs = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]];
    if (cs.some(function (c) { return inTri(c, t); })) return true;
    for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) if (segsCross(t[i], t[(i + 1) % 3], cs[k], cs[(k + 1) % 4])) return true;
    return false;
  };
  document.querySelectorAll('section svg[viewBox]').forEach(function (svg) {
    const id = svg.id || (svg.closest('section') || {}).id, vb = svg.getBoundingClientRect(), scale = svg.getScreenCTM().a;
    if (only && id !== only) return;
    const texts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t); });
    const shapes = [];
    svg.querySelectorAll('line, path, circle').forEach(function (e) {
      if (e.closest('defs') || !shown(e)) return;
      const s = getComputedStyle(e);
      if (s.stroke === 'none' || !s.stroke) return;
      const w = parseFloat(s.strokeWidth), key = e.tagName + '.' + (e.getAttribute('class') || '').replace(/ /g, '.') + ' ' + s.stroke.replace(/rgb\(|\)| /g, '') + ' ' + w + ' ' + s.opacity;
      out.styles[key] = (out.styles[key] || 0) + 1;
      const cls = e.classList;
      if (cls.contains('gl') || cls.contains('cgrid') || cls.contains('wire')) return;   /* grid lines and the timeline: labels may sit on them */
      const hw = w * scale / 2;
      if (e.tagName === 'line') {
        const a = tr(e, +e.getAttribute('x1'), +e.getAttribute('y1')), b = tr(e, +e.getAttribute('x2'), +e.getAttribute('y2'));
        if (cls.contains('axis') || cls.contains('cax') && !e.getAttribute('marker-end')) return;   /* axes: labels may sit beside them */
        const sh = { kind: 'line', a: a, b: b, hw: hw, what: (e.id || e.getAttribute('class')) };
        if (e.getAttribute('marker-end') && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0) {
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], W = w * scale;
          const tip = [b[0] + W * u[0], b[1] + W * u[1]], back = [b[0] - 4 * W * u[0], b[1] - 4 * W * u[1]];
          sh.tri = [tip, [back[0] + 2.5 * W * n[0], back[1] + 2.5 * W * n[1]], [back[0] - 2.5 * W * n[0], back[1] - 2.5 * W * n[1]]];
          const g = cls.contains('cax') || e.closest('g[transform]') ? null : grids[id];
          if (g) sh.tri.forEach(function (p) { const q = toLocal(svg, p[0], p[1]); if (q[0] < g[0] - 0.5 || q[0] > g[2] + 0.5 || q[1] < g[1] - 0.5 || q[1] > g[3] + 0.5) out.grid.push(id + ' ' + sh.what + ' head at ' + q[0].toFixed(1) + ',' + q[1].toFixed(1)); });
          if (!g && e.closest('g[transform]')) { const card = e.closest('g[transform]').querySelector('rect').getBoundingClientRect(); sh.tri.forEach(function (p) { if (!inBox(p, card)) out.grid.push(id + ' card arrow head outside its card'); }); }
        }
        shapes.push(sh);
      } else if (e.tagName === 'path') {
        if (!(e.getAttribute('d') || '').trim()) return;   /* an empty wave (no result wave for × and ÷) */
        const L = e.getTotalLength(), pts = [];
        for (let d = 0; d <= L; d += 2 / scale) { const q = e.getPointAtLength(d); pts.push(tr(e, q.x, q.y)); }
        shapes.push({ kind: 'pts', pts: pts, hw: hw, what: e.id || e.getAttribute('class') });
      } else {
        const cx = +e.getAttribute('cx'), cy = +e.getAttribute('cy'), r = +e.getAttribute('r'), pts = [];
        if (!cls.contains('ring2')) return;
        for (let k = 0; k < 360; k += 1) pts.push(tr(e, cx + r * Math.cos(k * Math.PI / 180), cy + r * Math.sin(k * Math.PI / 180)));
        shapes.push({ kind: 'pts', pts: pts, hw: hw, what: 'circle' });
      }
    });
    texts.forEach(function (t) {
      const r = t.getBoundingClientRect(), name = '"' + t.textContent.trim() + '"';
      if (r.left < vb.left + edge || r.top < vb.top + edge || r.right > vb.right - edge || r.bottom > vb.bottom - edge) out.edge.push(id + ' ' + name);
      shapes.forEach(function (sh) {
        let hit = false;
        if (sh.kind === 'line') hit = segBox(sh.a, sh.b, r) < sh.hw || (sh.tri && triBox(sh.tri, r));
        else hit = sh.pts.some(function (p) { return Math.hypot(Math.max(r.left - p[0], 0, p[0] - r.right), Math.max(r.top - p[1], 0, p[1] - r.bottom)) < sh.hw; });
        if (hit) out.label.push(id + ' ' + name + ' on ' + sh.what);
      });
    });
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {   /* labels on each other (any overlap, 1 px) */
      const a = texts[i].getBoundingClientRect(), b = texts[j].getBoundingClientRect();
      if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.overlap.push(id + ' "' + texts[i].textContent.trim() + '" / "' + texts[j].textContent.trim() + '"');
    }
  });
  return out;
}
/** Check the styles a figure audit saw against the page's colours and widths for theme th. */
function checkStyles(styles, th, tag) {
  const P = COLOURS[th], bright = [P.blue, P.red, P.green, P.orange, P.ink];
  Object.keys(styles).forEach(function (k) {
    const m = k.match(/^(\w+)\.(\S*) (\d+,\d+,\d+) ([\d.]+) ([\d.]+)$/);
    if (!m) { ok(false, tag + ' style not read: ' + k); return; }
    const cls = m[2], col = m[3], w = +m[4], op = +m[5];
    if (/\bgl\b|cgrid/.test(cls)) { ok(col === P.grid && w === 1.2 && op === 0.55, tag + ' grid line ' + k); return; }
    if (/\bwire\b/.test(cls)) { ok(col === P.wire && w === 2.4 && op === 1, tag + ' timeline ' + k); return; }
    if (/\bsc\b/.test(cls)) return;
    ok(bright.indexOf(col) >= 0 && op === 1, tag + ' figure line not in the bright set: ' + k);
    const want = /\barr\b/.test(cls) ? (/\bdsh\b/.test(cls) ? 4 : 6) : /\baxis\b/.test(cls) ? 3 : /\bwv\b|wavep2/.test(cls) ? 4.2 : /ring2/.test(cls) ? 2.6 : /\bdash\b/.test(cls) ? 2.2 : /\bproj\b/.test(cls) ? 3 : null;
    if (want !== null) ok(w === want, tag + ' width ' + k + ' (want ' + want + ')');
    else ok(w >= 2.2, tag + ' thin figure line ' + k);
  });
}

/** Step one player through its stages and check each stage's view; audit at each stage. */
async function stepPlayer(page, p, sec, n, tag, theme, shots) {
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
      sec.querySelectorAll('.st[data-s]').forEach(function (e) { if (e.classList.contains('off') !== (+e.dataset.s > k + 1)) bad.push('part ' + e.dataset.s); });
      const rowsShown = Array.prototype.filter.call(sec.querySelectorAll('.row.st'), function (e) { return getComputedStyle(e).display !== 'none'; }).map(function (e) { return +e.dataset.s; });
      const now = Array.prototype.map.call(sec.querySelectorAll('.row.now'), function (e) { return +e.dataset.s; });
      const chips = Array.prototype.map.call(box.querySelectorAll('.chips button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      return { bad: bad, now: now, rowsShown: rowsShown, nrows: sec.querySelectorAll('.row.st, ol.check li.st').length, liShown: Array.prototype.filter.call(sec.querySelectorAll('ol.check li.st'), function (e) { return getComputedStyle(e).display !== 'none'; }).length,
        rowsAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length, chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    const T = tag + ' ' + p + ' stage ' + (k + 1);
    ok(!v.bad.length, T + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowsShown.join(',') === Array.from({ length: v.rowsShown.length ? k + 1 : 0 }, function (x, j) { return j + 1; }).join(','), T + ': side rows shown ' + v.rowsShown);
    if (p === 's5') ok(v.liShown === k + 1, T + ': worked steps shown ' + v.liShown);
    else ok(v.rowsShown.length === k + 1, T + ': side rows shown ' + v.rowsShown.length);
    ok(v.rowsAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, T + ': ringed row ' + v.now);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), T + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, T + ' counter "' + v.pos + '"');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, T + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, T + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, T + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, T + ' overlap: ' + c); });
    const f = await page.evaluate(figAudit, [EDGE_PX, GRIDS]);
    f.label.forEach(function (c) { ok(false, T + ' label on a line: ' + c); });
    f.edge.forEach(function (c) { ok(false, T + ' label at the edge: ' + c); });
    f.grid.forEach(function (c) { ok(false, T + ' arrow off its grid: ' + c); });
    f.overlap.forEach(function (c) { ok(false, T + ' labels touch: ' + c); });
    checkStyles(f.styles, theme, T);
    if (p === 's2') {
      const r = await page.evaluate(function () { return ['op', 'r1', 'r2', 'r3', 'r4', 'lR'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; '); });
      ok(r === S2_WANT[k], T + ' readouts: ' + r + ' (want ' + S2_WANT[k] + ')');
    }
    if (shots && (k === 0 || k === n - 1 || k === 2)) {
      await page.evaluate(function () { document.querySelector('nav').classList.add('away'); });
      await (await page.$('#' + sec)).screenshot({ path: shots + '/' + theme + '_' + sec + '_stage' + (k + 1) + '.png' });
      await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); });
    }
  }
}
/* Slide 2's operation, both forms and extra lines at each stage, from hand arithmetic on A = 4 + j3, B = 1 − j2. */
const S2A = [4, 3], S2B = [1, -2];
const S2_R = [C.add(S2A, S2B), C.sub(S2A, S2B), C.mul(S2A, S2B), C.div(S2A, S2B), C.mul([0, 1], S2A), [S2A[0], -S2A[1]]];
const S2_OP = ['A + B: add parts', 'A − B: subtract parts', 'A × B: × magnitudes, + angles', 'A ÷ B: ÷ magnitudes, − angles', 'j A: turned 90°', 'A*: the conjugate'];
const S2_X = [['', ''], ['', ''], ['', ''], ['', ''], ['j = 1∠90°', '1/j = −j'], ['A A* = |A|² = 25', '']];
const S2_WANT = S2_R.map(function (z, k) { return [S2_OP[k], '= ' + rect2(z), '= ' + f2(C.abs(z)) + ' ∠ ' + f2(C.deg(z)) + '°', S2_X[k][0], S2_X[k][1], k === 4 ? 'jA' : k === 5 ? 'A*' : ''].join(' ; '); });

/** Set the lab by its sliders and operation button. */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    [['Am', o.Am], ['Aa', o.Aa], ['Bm', o.Bm], ['Ba', o.Ba]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
    document.querySelector('.tog button[data-o="' + o.op + '"]').click();
  }, o);
}
/** Read what the lab shows: live line, note, arrows' ends, the result arrow hidden or not, waves, readouts, pressed. */
async function labRead(page) {
  return page.evaluate(function () {
    const L = function (id) { const e = document.getElementById(id); return [+e.getAttribute('x2'), +e.getAttribute('y2'), e.classList.contains('away')]; };
    return { eq: document.getElementById('liveeq').textContent, note: document.getElementById('labnote').textContent, A: L('lA2'), B: L('lB2'), R: L('lR2'),
      wR: document.getElementById('lwR').getAttribute('d') || '', wA: document.getElementById('lwA').getAttribute('d'),
      out: ['vAm', 'vAa', 'vBm', 'vBa'].map(function (id) { return document.getElementById(id).textContent; }).join('|'),
      vt: ['Am', 'Aa', 'Bm', 'Ba'].map(function (id) { return document.getElementById(id).getAttribute('aria-valuetext'); }).join('|'),
      pressed: Array.prototype.map.call(document.querySelectorAll('.tog button'), function (b) { return b.getAttribute('aria-pressed') === 'true' && b.classList.contains('on'); }).join(',') };
  });
}
/** Whether the lab arrow end e (px) lies along z's true angle, at its true length (14 px per unit) unless shortened so
    its head stays on the ±154 px grid (then its larger part ends at 148 px), with the head's tip inside the grid. */
function labArrowOk(e, z) {
  const dx = e[0] - 170, dy = 170 - e[1], m = C.abs(z);
  if (m < 1e-9) return Math.hypot(dx, dy) < 0.1;
  const L = Math.hypot(dx, dy), along = (dx * z[0] + dy * z[1]) / (L * m), tip = [dx + 6 * dx / L, dy + 6 * dy / L];
  const short = Math.max(Math.abs(z[0]), Math.abs(z[1])) * 14 + 6 > 154;
  const len = short ? Math.abs(Math.max(Math.abs(dx), Math.abs(dy)) - 148) < 0.1 : Math.abs(L - m * 14) < 0.1;
  return along > 0.9999 && len && Math.abs(tip[0]) <= 154.06 && Math.abs(tip[1]) <= 154.06;
}

(async function main() {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === 'v2.0.13', 'meta version ' + ver);
  ok(/<title>Complex Algebra and Phasors v2\.0\.13<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.0\.13\n/.test(html), 'header comment version');
  ok(/Owner Claude: Claude Code \(author\)/.test(html), 'header owner line');
  const js = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|speechSynthesis|new Function/.test(js), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/\.style\.(?!display|minHeight|transition|width|position)/.test(js), 'element.style writes beyond the shell\'s');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[^"')]+/g, '')), 'external URL in the page');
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
      await page.waitForTimeout(400);
      ok(await page.evaluate(function () { return document.documentElement.dataset.theme; }) === theme, tag + ': theme');
      ok(await page.evaluate(function () { return document.getElementById('badge').textContent === 'v2.0.13' && document.getElementById('ver').textContent.indexOf('v2.0.13') === 0; }), tag + ': badge/footer version');
      const shots = SHOTS && vw.w === 1366 ? SHOTS : null;
      if (shots) await page.screenshot({ path: SHOTS + '/' + theme + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: 420 } });
      for (const pl of PLAYERS) {
        await stepPlayer(page, pl[0], pl[1], pl[2], tag, theme, shots);
        if (shots) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); await (await page.$('#' + pl[1])).screenshot({ path: SHOTS + '/' + theme + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      }
      const fa = await page.evaluate(figAudit, [EDGE_PX, GRIDS]);
      fa.label.concat(fa.edge, fa.grid, fa.overlap).forEach(function (c) { ok(false, tag + ' lab/static figures: ' + c); });
      checkStyles(fa.styles, theme, tag + ' page');
      if (theme === 'light' && vw.w === 1366) console.log('figure line styles (light): ' + JSON.stringify(fa.styles));
      if (theme === 'dark' && vw.w === 1366) console.log('figure line styles (dark): ' + JSON.stringify(fa.styles));
      const mk = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('defs marker path'), function (p) { return p.closest('marker').id + ' ' + getComputedStyle(p).fill; }); });
      const P = COLOURS[theme];
      ok(mk.join(';') === ['mk-in rgb(' + P.green + ')', 'mk-out rgb(' + P.orange + ')', 'mk-pur rgb(' + P.red + ')', 'mk-blue rgb(' + P.blue + ')', 'mk-ink rgb(' + P.ink + ')'].join(';').replace(/,/g, ', '), tag + ': arrowhead colours ' + mk.join(';'));
      if (shots) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      ok(!/mockup|your call|approve|voice picker|Hear: sine/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      await ctx.close();
    }
  }
  await reducedMotion(browser);
  await narration(browser);
  await browser.close();
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks');
  process.exit(fails.length ? 1 : 0);
})();

/** Slide 1 over the whole slider grid, slides 3 and 4 moving, the lab, exit ticket, worksheet, buttons (light, 1366). */
async function deepChecks(page, ctx, tag) {
  /* Model text and buttons. */
  const model = await page.evaluate(function () { return document.querySelector('#model p').textContent; });
  ok(model === "Sinusoidal steady state at one frequency ω; every voltage and current is a sinusoid at that ω. Angles in degrees; atan2 for the angle of a complex number. Slide 4's currents are given; the lag of i₃ comes from the inductor in its branch (the circuit elements lecture). Turning arrows are slowed down for display.", 'model text: ' + model);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && /7\.62 A/.test(a.textContent); }), 'predict button');
  const pts = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#summary ol.sum li'), function (l) { const r = l.getBoundingClientRect(); return getComputedStyle(l).opacity + ' ' + (r.height > 10) + ' ' + l.textContent.slice(0, 12); }); });
  ok(pts.length === 5 && pts.every(function (t) { return /^1 true /.test(t); }), 'summary: the five points shown ' + pts.join(' | '));
  const links = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#summary a'), function (a) { return a.textContent + '=' + a.getAttribute('href'); }); });
  ok(links.join(' ; ') === 'the power lecture=../Week_01/C4_Passive_Sign_Convention_and_Power_Balance_v2.0.14.html ; impedance and admittance=C6_Impedance_and_Admittance_v2.0.13.html', 'summary links ' + links.join(' ; '));
  ok(/^Previous: the power lecture\. Next in Week 2: impedance and admittance, then the circuit elements\.$/.test(await page.evaluate(function () { return document.querySelector('#summary a').parentNode.textContent; })), 'summary Previous and Next sentence');
  /* Theme button: dark and back, remembered. */
  const th = await page.evaluate(function () { const b = document.getElementById('theme'); b.click(); const d = [document.documentElement.dataset.theme, b.getAttribute('aria-pressed'), localStorage.getItem('ece2003-theme')]; b.click(); return d.concat([document.documentElement.dataset.theme, b.getAttribute('aria-pressed')]).join(','); });
  ok(th === 'dark,true,dark,light,false', 'theme button ' + th);
  ok(await page.evaluate(function () { return document.getElementById('motion').textContent; }) === 'Freeze motion', 'Freeze motion button name');

  /* Slide 1: every x, y on the slider grid against hand values; labels clear at every point. */
  await page.evaluate(function () { const box = document.querySelector('[data-p="s1"]'); for (let j = 0; j < 6; j++) box.querySelector('.ctl .n').click(); });
  await page.waitForTimeout(STAGE_WAIT);
  let s1bad = 0, s1n = 0;
  for (let x = -5; x <= 5; x += 0.5) {
    const rows = await page.evaluate(function (x) {
      const zx = document.getElementById('zx'), zy = document.getElementById('zy'), out = [];
      for (let y = -5; y <= 5; y += 0.5) {
        zx.value = x; zx.dispatchEvent(new Event('input', { bubbles: true })); zy.value = y; zy.dispatchEvent(new Event('input', { bubbles: true }));
        out.push({ y: y, t: ['fr', 'fp', 'fe', 'z1xt', 'z1yt', 'z1th', 'z1rt'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; '),
          vt: zx.getAttribute('aria-valuetext') + '|' + zy.getAttribute('aria-valuetext'), away: document.getElementById('z1v').classList.contains('away') });
      }
      return out;
    }, x);
    for (const r of rows) {
      const y = r.y, m = Math.hypot(x, y), d = Math.atan2(y, x) * 180 / Math.PI, zero = m < 0.005;
      const want = ['z = ' + sv(x) + (y < 0 ? ' − ' : ' + ') + 'j' + Math.abs(y), zero ? 'z = 0, angle undefined' : 'z = ' + f2(m) + ' ∠ ' + f2(d) + '°',
        zero ? 'z = 0, angle undefined' : 'z = ' + f2(m) + ' e^(j ' + f2(d * Math.PI / 180) + ')', 'x = ' + sv(x), 'y = ' + sv(y), zero ? '' : 'θ = ' + f2(d) + '°', 'r = ' + f2(m)].join(' ; ');
      s1n++;
      if (r.t !== want || r.vt !== sv(x) + '|' + sv(y) || r.away !== zero) { s1bad++; ok(false, 'slide 1 at x ' + x + ', y ' + y + ': ' + r.t + ' (want ' + want + ') ' + r.vt); }
    }
    for (let y = -5; y <= 5; y += 0.5) {
      await page.evaluate(function (q) { const zx = document.getElementById('zx'), zy = document.getElementById('zy'); zx.value = q[0]; zx.dispatchEvent(new Event('input', { bubbles: true })); zy.value = q[1]; zy.dispatchEvent(new Event('input', { bubbles: true })); }, [x, y]);
      const f = await page.evaluate(figAudit, [EDGE_PX, GRIDS, 'z1svg']);
      f.label.concat(f.edge, f.grid, f.overlap).forEach(function (c) { ok(false, 'slide 1 at x ' + x + ', y ' + y + ': ' + c); });
      checks++;
    }
  }
  ok(s1n === 441 && s1bad === 0, 'slide 1 grid: ' + s1n + ' points, ' + s1bad + ' wrong');
  /* Back at stage 1 the sliders return to 4 + j3. */
  const s1back = await page.evaluate(function () { document.querySelector('[data-p="s1"] .ctl .b').click(); return [document.getElementById('zx').value, document.getElementById('zy').value, document.getElementById('fp').textContent].join(' ; '); });
  ok(s1back === '4 ; 3 ; z = 5.00 ∠ 36.87°', 'slide 1 resets to 4 + j3 before stage 6: ' + s1back);

  /* Slides 3 and 4: moving, labels clear while moving, Freeze motion, resume. */
  const goStage = function (p, k) { return page.evaluate(function (a) { const box = document.querySelector('[data-p="' + a[0] + '"]'); for (let j = 0; j < 6; j++) box.querySelector('.ctl .b').click(); for (let j = 1; j < a[1]; j++) box.querySelector('.ctl .n').click(); }, [p, k]); };
  const rv = function () { return page.evaluate(function () { const l = document.getElementById('rv'); return [+l.getAttribute('x2'), +l.getAttribute('y2')]; }); };
  await goStage('s3', 1); await page.waitForTimeout(300);
  let q0 = await rv(); await page.waitForTimeout(300); let q1 = await rv();
  ok(q0.join() === q1.join() && Math.abs(Math.atan2(170 - q0[1], q0[0] - 150) * 180 / Math.PI - 45) < 0.1 && Math.abs(Math.hypot(q0[0] - 150, q0[1] - 170) - 110) < 0.1, 'slide 3 stage 1: e^(j45°) still, radius 110 ' + q0);
  await goStage('s3', 5); await page.waitForTimeout(300);
  q0 = await rv(); await page.waitForTimeout(300); q1 = await rv();
  ok(q0.join() === q1.join() && Math.abs(Math.atan2(170 - q0[1], q0[0] - 150) * 180 / Math.PI - 40) < 0.1 && Math.abs(Math.hypot(q0[0] - 150, q0[1] - 170) - 88) < 0.1, 'slide 3 stage 5: the phasor 0.8∠40° frozen at t = 0 ' + q0);
  for (const st of [2, 3, 4, 6]) {
    await goStage('s3', st); await page.waitForTimeout(250);
    q0 = await rv(); await page.waitForTimeout(250); q1 = await rv();
    ok(q0.join() !== q1.join(), 'slide 3 stage ' + st + ': the arrow turns');
  }
  /* stage 6: labels clear over a whole turn (2π / 1.2 rad/s = 5.2 s), and the shadow and jωV arrow where they belong */
  let s3bad = 0;
  for (let n = 0; n < 28; n++) {
    await page.waitForTimeout(190);
    const f = await page.evaluate(figAudit, [EDGE_PX, GRIDS, 'rotsvg']);
    f.label.concat(f.edge, f.grid, f.overlap).forEach(function (c) { s3bad++; ok(false, 'slide 3 stage 6 turning: ' + c); });
    const g = await page.evaluate(function () {
      const v = document.getElementById('rv'), d = document.getElementById('rder'), p = document.getElementById('rproj'), dot = document.getElementById('rdot');
      const a1 = Math.atan2(170 - v.getAttribute('y2'), v.getAttribute('x2') - 150), a2 = Math.atan2(170 - d.getAttribute('y2'), d.getAttribute('x2') - 150);
      return { ahead: ((a2 - a1) * 180 / Math.PI + 360) % 360, len: Math.hypot(d.getAttribute('x2') - 150, d.getAttribute('y2') - 170), shadow: Math.abs(+p.getAttribute('x2') - +v.getAttribute('x2')) + Math.abs(+dot.getAttribute('cx') - +v.getAttribute('x2')) + Math.abs(+p.getAttribute('y2') - 170) };
    });
    if (Math.abs(g.ahead - 90) > 0.2 || Math.abs(g.len - 0.85 * 88) > 0.1 || g.shadow > 0.11) { s3bad++; ok(false, 'slide 3 stage 6 geometry ' + JSON.stringify(g)); }
  }
  ok(s3bad === 0, 'slide 3 stage 6: 28 frames over a turn clear');
  /* Waves run with time to the right (v2.0.13): on slide 3 the wave starts at the arrow's present angle and goes on to later
     times; in the lab each wave slides left as time passes (a window moving on in time). */
  await goStage('s3', 4); await page.waitForTimeout(300);
  let dirBad = 0, dirN = 0;
  for (let n = 0; n < 24; n++) {
    await page.waitForTimeout(110);
    const w = await page.evaluate(function () {
      const v = document.getElementById('rv'), ang = Math.atan2(+v.getAttribute('y1') - +v.getAttribute('y2'), +v.getAttribute('x2') - +v.getAttribute('x1'));
      const pts = document.getElementById('rwave').getAttribute('d').slice(1).split('L').map(function (q) { return q.split(',').map(Number); });
      return { s: Math.sin(ang), dy: pts[2][1] - pts[0][1] };
    });
    if (Math.abs(w.s) < 0.3) continue;
    dirN++; if (!(w.dy * w.s > 0)) { dirBad++; ok(false, 'slide 3 wave direction ' + JSON.stringify(w)); }
  }
  ok(dirBad === 0 && dirN >= 8, 'slide 3: wave runs with time to the right (' + dirN + ' frames)');
  const lwPts = function () { return page.evaluate(function () { return document.getElementById('lwA').getAttribute('d').slice(1).split('L').map(function (q) { return +q.split(',')[1]; }); }); };
  const y0 = await lwPts(); await page.waitForTimeout(120); const y1 = await lwPts();
  let best = 0, bestE = 1e9;
  for (let sh = -12; sh <= 12; sh++) { let e = 0, c = 0; for (let k = 15; k < y0.length - 15; k++) { e += Math.abs(y1[k] - y0[k + sh]); c++; } e /= c; if (e < bestE) { bestE = e; best = sh; } }
  ok(best > 0, 'lab wave slides left as time passes (best shift ' + best + ' points)');
  /* Freeze motion stops slide 3, slide 4's cursor and the lab's waves; pressing it again moves them. */
  await goStage('s4', 6); await page.waitForTimeout(200);
  const moving = function () { return page.evaluate(function () { return [document.getElementById('rv').getAttribute('x2'), document.getElementById('tcur').getAttribute('x1'), document.getElementById('lwA').getAttribute('d').slice(0, 30), document.getElementById('tsum').textContent].join('|'); }); };
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const fz0 = await moving(); await page.waitForTimeout(400); const fz1 = await moving();
  ok(fz0 === fz1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('frozen'); }), 'Freeze motion: all still ' + fz0 + ' / ' + fz1);
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const mv0 = await moving(); await page.waitForTimeout(400); const mv1 = await moving();
  const parts0 = mv0.split('|'), parts1 = mv1.split('|');
  ok(parts0[0] !== parts1[0] && parts0[1] !== parts1[1] && parts0[2] !== parts1[2] && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed') === 'false'; }), 'resumed: arrow, cursor and waves move ' + mv0 + ' / ' + mv1);
  /* Slide 4's cursor sum: i2 and i3 at the cursor's time to 0.01 A, their sum within 0.01 A of i1 = 7.62 cos(t − 13.67°). */
  let s4bad = 0;
  for (let n = 0; n < 20; n++) {
    await page.waitForTimeout(170);
    const c = await page.evaluate(function () { return [+document.getElementById('tcur').getAttribute('x1'), document.getElementById('tsum').textContent]; });
    const t = (c[0] - 350) / 315.6 * 4 * Math.PI, i2 = 5 * Math.cos(t), i3 = 3 * Math.cos(t - 36.87 * Math.PI / 180), i1 = C.abs(C.add(C.pol(5, 0), C.pol(3, -36.87))) * Math.cos(t + C.deg(C.add(C.pol(5, 0), C.pol(3, -36.87))) * Math.PI / 180);
    const m = c[1].match(/^i₂ \+ i₃ = (−?[\d.]+) \+ \(?(−?[\d.]+)\)? = (−?[\d.]+) = i₁ \(A\)$/);
    const num = function (s) { return +s.replace('−', '-'); };
    if (!m || Math.abs(num(m[1]) - i2) > 0.0051 + 0.02 || Math.abs(num(m[2]) - i3) > 0.0051 + 0.02 || Math.round((num(m[1]) + num(m[2])) * 100) !== Math.round(num(m[3]) * 100) || Math.abs(num(m[3]) - i1) > 0.011 + 0.04) { s4bad++; ok(false, 'slide 4 cursor at x ' + c[0] + ': ' + c[1] + ' (i2 ' + i2.toFixed(3) + ', i3 ' + i3.toFixed(3) + ', i1 ' + i1.toFixed(3) + ')'); }
  }
  ok(s4bad === 0, 'slide 4: 20 cursor readings add up and agree with i1');
  /* Worked example drawn to its numbers (26 px per V, origin 46, 176). */
  const wl = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#worked line.arr'), function (l) { return [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]; }); });
  const V1 = C.pol(10, 30), V2 = C.pol(5, -60), V = C.add(V1, V2), at = function (z) { return [46 + 26 * z[0], 176 - 26 * z[1]]; };
  const want = [[46, 176].concat(at(V1)), [46, 176].concat(at(V2)), at(V1).concat(at(V)), [46, 176].concat(at(V))];
  ok(wl.length === 4 && wl.every(function (l, k) { return l.every(function (v, j) { return Math.abs(v - want[k][j]) < 0.06; }); }), 'worked example drawn to V1, V2 and V ' + JSON.stringify(wl));
  const wt = await page.evaluate(function () { return document.querySelector('#worked ol.check').textContent; });
  ok(/V₁ = 10∠30°, V₂ = 5∠−60°/.test(wt) && /V₁ = 8\.660 \+ j5\.000; V₂ = 2\.500 − j4\.330/.test(wt) && /V = 11\.160 \+ j0\.670/.test(wt) && /V = 11\.18∠3\.43° V/.test(wt) && /v\(t\) = 11\.18 cos\(ωt \+ 3\.43°\) V/.test(wt) && /= 2\.24∠−41\.57° A/.test(wt), 'worked example steps ' + wt);
  ok(f2(C.abs(V)) === '11.18' && f2(C.deg(V)) === '3.43' && f2(C.abs(V) / 5) === '2.24' && f2(C.deg(V) - 45) === '−41.57' && rect2(V).replace('.00', '') === '11.16 + j0.67', 'worked example numbers by hand');
  const kl = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#kclsvg line.arr'), function (l) { return [+l.getAttribute('x2'), +l.getAttribute('y2')]; }); });
  const I2 = C.pol(5, 0), I3 = C.pol(3, -36.87), I1 = C.add(I2, I3), kat = function (z) { return [120 + 26 * z[0], 170 - 26 * z[1]]; };
  const kw = [kat(I2), kat(I3), kat(I1), kat(I1)];
  ok(kl.length === 4 && kl.every(function (p, k) { return Math.abs(p[0] - kw[k][0]) < 0.06 && Math.abs(p[1] - kw[k][1]) < 0.06; }), 'slide 4 drawn to I2, I3 and I1 ' + JSON.stringify(kl));
  ok(f2(C.abs(I1)) === '7.62' && f2(C.deg(I1)) === '−13.67' && rect2(I3) === '2.40 − j1.80' && rect2(I1) === '7.40 − j1.80', 'slide 4 numbers by hand');

  /* Lab at its defaults, then 120 random settings per operation, then edge cases. */
  let L = await labRead(page);
  const d0 = C.add(C.pol(5, 0), C.pol(3, -35));
  ok(L.eq === 'A + B = ' + rect2(d0) + ' = ' + f2(C.abs(d0)) + ' ∠ ' + f2(C.deg(d0)) + '°' && L.out === '5|0°|3|−35°' && L.vt === '5|0 degrees|3|−35 degrees' && L.pressed === 'true,false,false,false', 'lab defaults ' + JSON.stringify(L));
  let seed = 7;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const opName = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  let labN = 0;
  for (const op of ['+', '-', '*', '/']) {
    for (let n = 0; n < SWEEP + 4; n++) {
      const o = n < SWEEP ? { Am: Math.round(rnd() * 20) / 2, Aa: Math.round(rnd() * 72) * 5 - 180, Bm: Math.round(rnd() * 20) / 2, Ba: Math.round(rnd() * 72) * 5 - 180, op: op }
        : [{ Am: 10, Aa: 0, Bm: 10, Ba: 0, op: op }, { Am: 5, Aa: 30, Bm: 0, Ba: 0, op: op }, { Am: 5, Aa: 0, Bm: 5, Ba: 180, op: op }, { Am: 0, Aa: 0, Bm: 0, Ba: 90, op: op }][n - SWEEP];
      await labSet(page, o);
      L = await labRead(page);
      labN++;
      const A = C.pol(o.Am, o.Aa), B = C.pol(o.Bm, o.Ba), R = op === '+' ? C.add(A, B) : op === '-' ? C.sub(A, B) : op === '*' ? C.mul(A, B) : C.div(A, B);
      const T = 'lab ' + JSON.stringify(o);
      if (!R) {
        ok(L.eq === 'B is zero: no quotient' && L.R[2] === true, T + ': no quotient ' + L.eq + ' hidden ' + L.R[2]);
      } else {
        const m = C.abs(R), name = 'A ' + opName[op] + ' B';
        const want = name + ' = ' + rect2(R) + ' = ' + (m < 0.005 ? '0: the angle of zero is undefined' : f2(m) + ' ∠ ' + f2(C.deg(R)) + '°');
        ok(L.eq === want || tieSame(L.eq, want, m < 0.005 ? [R[0], R[1]] : [R[0], R[1], m, C.deg(R)]), T + ': ' + L.eq + ' (want ' + want + ')');
        ok(L.R[2] === (m < 0.005) && (m < 0.005 || labArrowOk(L.R, R)), T + ': result arrow ' + L.R);
        const short = Math.max(Math.abs(R[0]), Math.abs(R[1])) * 14 + 6 > 154;
        ok(/drawn shortened, along its true angle/.test(L.note) === short, T + ': shortened note ' + short + ' "' + L.note + '"');
        ok(/taller than the panel/.test(L.note) === ((op === '+' || op === '-') && m > 12), T + ': tall wave note "' + L.note + '"');
        ok((L.wR === '') === (op === '*' || op === '/'), T + ': result wave only for + and −');
      }
      ok(/No result wave for/.test(L.note) === (op === '*' || op === '/'), T + ': no-wave note "' + L.note + '"');
      ok(labArrowOk(L.A, A) && labArrowOk(L.B, B), T + ': A and B arrows ' + L.A + ' ' + L.B);
      ok(L.out === [sv(o.Am), sv(o.Aa) + '°', sv(o.Bm), sv(o.Ba) + '°'].join('|') && L.pressed === ['+', '-', '*', '/'].map(function (x) { return x === op; }).join(','), T + ': readouts ' + L.out + ' pressed ' + L.pressed);
      if (n % 30 === 0) {
        const f = await page.evaluate(figAudit, [EDGE_PX, GRIDS, 'labsvg']);
        f.grid.forEach(function (c) { ok(false, T + ': ' + c); });
      }
    }
  }
  ok(labN === 4 * (SWEEP + 4), 'lab settings tried: ' + labN);
  /* Experiments' numbers in the lab. */
  const expt = async function (o) { await labSet(page, o); return (await labRead(page)).eq; };
  ok(await expt({ Am: 5, Aa: 0, Bm: 5, Ba: 180, op: '+' }) === 'A + B = 0.00 + j0.00 = 0: the angle of zero is undefined', 'experiment 1: opposite phasors → 0');
  ok(await expt({ Am: 5, Aa: 0, Bm: 5, Ba: 90, op: '+' }) === 'A + B = 5.00 + j5.00 = 7.07 ∠ 45.00°', 'experiment 2: at right angles → 7.07∠45°');
  ok(await expt({ Am: 5, Aa: 0, Bm: 1, Ba: 90, op: '*' }) === 'A × B = 0.00 + j5.00 = 5.00 ∠ 90.00°', 'experiment 3: × 1∠90° turns A by 90°');
  ok(await expt({ Am: 5, Aa: 40, Bm: 1, Ba: 90, op: '*' }) === 'A × B = ' + rect2(C.pol(5, 130)) + ' = 5.00 ∠ 130.00°', 'experiment 3 at 40°: turned to 130°');
  ok(await expt({ Am: 10, Aa: 30, Bm: 5, Ba: -60, op: '+' }) === 'A + B = 11.16 + j0.67 = 11.18 ∠ 3.43°', 'experiment 4: your turn → 11.18∠3.43°, the worked example');
  const exps = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#experiments details p'), function (p) { return p.textContent; }).join(' | '); });
  ok(exps === 'Zero: the two sinusoids cancel at every instant. | 7.07∠45°: the magnitudes add like the sides of a right triangle, √(25 + 25). | A turns 90° anticlockwise and keeps its length: multiplying by j. | 11.18∠3.43°, the worked example\'s answer.', 'experiment answers ' + exps);
  await labSet(page, { Am: 5, Aa: 0, Bm: 3, Ba: -35, op: '+' });

  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['5', '45', '-20', '7.62']), set(['5.09', '44.2', '−20.3', '7.4']), set(['abc', '50', '20', '']), Array.prototype.map.call(ins, function (i) { return i.dataset.ans + '/' + i.dataset.slide; }).join(' ')];
  });
  ok(ex[3] === '5/1 45/2 -20/3 7.62/4', 'exit answers and slides ' + ex[3]);
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][2] === ' ✓' && ex[1][1][3] === ' ✗ try again (slide 4)', 'exit 2 % tolerance and true minus ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1][0] === ' ✗ enter a number' && ex[2][1][1] === ' ✗ try again (slide 2)' && ex[2][1][2] === ' ✗ try again (slide 3)' && ex[2][1][3] === ' ✗ enter a number', 'exit refusals ' + JSON.stringify(ex[2]));
  /* the four answers by hand */
  ok(C.abs([3, 4]) === 5 && Math.abs(C.deg(C.mul(C.pol(2, 30), C.pol(3, 15))) - 45) < 1e-9 && f2(C.abs(C.add(C.pol(5, 0), C.pol(3, -36.87)))) === '7.62', 'exit answers by hand');

  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-22');
  await page.fill('[data-k="e1"]', 'Zero, they cancel');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C5-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"Zero, they cancel"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C5-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C5_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Complex Algebra and Phasors v2\.0\.13 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Opposite phasors\nZero, they cancel/.test(txt) && /Experiment 4: Your turn\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C5_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C5-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto('file://' + FILE); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|Zero, they cancel|2026-12-22|02', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C5-worksheet', b); }, bad);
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

/** Under prefers-reduced-motion the arrows, cursor and waves stand still and Freeze motion shows pressed. */
async function reducedMotion(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('file://' + FILE); await page.waitForTimeout(300);
  await page.evaluate(function () { ['s3', 's4'].forEach(function (p) { const box = document.querySelector('[data-p="' + p + '"]'); for (let j = 1; j < 6; j++) box.querySelector('.ctl .n').click(); }); });
  const look = function () { return page.evaluate(function () { return [document.getElementById('rv').getAttribute('x2'), document.getElementById('tcur').getAttribute('x1'), document.getElementById('lwA').getAttribute('d').slice(0, 40)].join('|'); }); };
  const a = await look(); await page.waitForTimeout(500); const b = await look();
  ok(a === b && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed'); }) === 'true', 'reduced motion: still, Freeze motion pressed ' + a + ' / ' + b);
  await ctx.close();
}

/** Play each staged section through with its recorded clips (one page per section, all at once): every clip must end
    before its stage changes, every stage must stay up at least STAGE_MS, and the player must stop after the last clip. */
async function narration(browser) {
  const runs = PLAYERS.map(async function (pl) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.addInitScript(function () {
      const log = [];
      Object.defineProperty(window, 'clipLog', { value: log });   /* the test's own record, added by the test, not the page */
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        const a = this, rec = { start: performance.now(), end: null, dur: null, at: null };
        log.push(rec);
        a.addEventListener('ended', function (e) { rec.end = e.timeStamp; rec.dur = a.duration; rec.at = a.currentTime; });   /* the time the clip ended, before any handler ran */
        return play.call(this);
      };
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', function (e) { errs.push(String(e)); });
    await page.goto('file://' + FILE); await page.waitForTimeout(300);
    await page.evaluate(function (p) {
      const pos = document.querySelector('[data-p="' + p + '"] .pos');
      window.stageLog = [{ t: performance.now(), s: pos.textContent }];
      new MutationObserver(function () { window.stageLog.push({ t: performance.now(), s: pos.textContent }); }).observe(pos, { childList: true, characterData: true, subtree: true });
    }, pl[0]);
    await page.click('[data-p="' + pl[0] + '"] .ctl .pl');
    const t0 = Date.now();
    while (Date.now() - t0 < 200000) {
      await page.waitForTimeout(500);
      const done = await page.evaluate(function (p) { return document.querySelector('[data-p="' + p + '"] .pl').textContent === '▶ Play'; }, pl[0]);
      if (done) break;
    }
    const r = await page.evaluate(function () { return { clips: window.clipLog, stages: window.stageLog }; });
    await ctx.close();
    const T = 'narration ' + pl[1];
    const changes = r.stages.filter(function (s, k) { return k === 0 || s.s !== r.stages[k - 1].s; });
    ok(!errs.length, T + ': page errors ' + errs.join(' | '));
    ok(r.clips.length === pl[2], T + ': ' + r.clips.length + ' clips played of ' + pl[2]);
    ok(changes.length === pl[2] && changes[pl[2] - 1].s === 'Stage ' + pl[2] + ' of ' + pl[2], T + ': stages reached ' + changes.map(function (c) { return c.s; }).join(', '));
    r.clips.forEach(function (c, k) {
      ok(c.end !== null && Math.abs(c.at - c.dur) < 0.05, T + ' clip ' + (k + 1) + ' played to its end (' + c.at + ' of ' + c.dur + ' s)');
      const next = changes[k + 1];
      if (next) {
        ok(c.end !== null && c.end <= next.t, T + ' clip ' + (k + 1) + ' ended before stage ' + (k + 2) + ' (' + (c.end && (next.t - c.end).toFixed(0)) + ' ms)');
        ok(next.t - c.start >= STAGE_MS - 50, T + ' stage ' + (k + 1) + ' stayed up ' + (next.t - c.start).toFixed(0) + ' ms');
      }
    });
    const lastClip = r.clips[r.clips.length - 1];
    ok(lastClip && lastClip.end !== null, T + ': the last clip ended');
    console.log(T + ': ' + r.clips.map(function (c) { return c.dur ? c.dur.toFixed(1) + ' s' : '?'; }).join(', '));
  });
  await Promise.all(runs);
}
