/* Developer test of C17 Node-Voltage Analysis v1.1.0 (shell v07 as of 0.7.1, circuit core v3). Not acceptance.
   Usage: node tests/c17_page_test.js <absolute path to the built C17 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: bright primaries or the ink, never a pale
   grey). Then: the version in four places, the model text and button, the predict button (2 A from node 1 to node 2 by
   Ohm's law), no Freeze dots button, the summary (What we determined, ten points visible, one equation per line, key
   equations one per line, the Previous link to C16 v1.1.0 in the Week 5 folder and the Next link to C18 v1.1.0 in the
   Week 7 folder, both resolving to files), the opening's timeline left to right, the numbered node voltages v₁, v₂, v₃
   (never v_a, v_b), the colours (voltages blue, currents red, powers green, results and the supernode orange), ℧ for
   conductance and the gain and no S or siemens unit, "mhos" in the narration, slide 2's four types with their numbered
   processes, slides 3 to 6 named by type with steps numbered to match, every number on slides 3 to 7 against hand
   solutions by a Gaussian-elimination nodal solver written for this test (slide 3 Type 1 and its G by inspection; slide 4
   with the fixed node; slide 5 with the supernode and the source current; slide 6 with the controlled source in G; slide 7
   all types, and the power balance from the hand solution: every resistor's i²R and every source's delivered power), the
   G matrices on the figures, one equation per line on every figure and side row, the lab (defaults; every slider swept
   over its range; the slider ends; a random sweep of 200 settings against the hand solution: the node voltages, the three
   currents, the warning for negative currents, the live lines (four, one equation each), the live matrix, and the
   identities KCL at node 1 and node 2 and Ohm's law on the printed numbers within their rounding), the experiments'
   numbers in the lab, the exit ticket (1, −12, 8, 3), the worksheet (stored, restored in a fresh context, 5 bad stores
   refused with their reason, Export's file), theme, chips.
   Narration: no note ends on a comma or colon; no spoken text voices a subscripted voltage ("v sub", "v one"); current
   symbols written out as "eye one" in the notes themselves; "times" for a product; "voltidge", "mohs" and "Roolee"
   respelled; every player played through with stand-in clips of 2 s and 9 s on a fake clock, and once more with the real
   clips in real time: each stage changes only after its own clip's ended event and its 7.5 s stage time, and every real
   clip plays to its end. With a screenshot folder, saves the header and every section at its last stage in both views at
   1366×768 and at 125 %. Prints one line per failure and a summary. With NO_REAL_CLIPS set, the real-clip play-through is
   left out. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.1.0';
const TITLE = 'Node-Voltage Analysis';
const PREV_HREF = '../Week_05/C16_Thevenin_and_Norton_Harder_Cases_v1.1.0.html';   /* published with this lecture */
const NEXT_HREF = '../Week_07/C18_Mesh_Current_Analysis_v1.1.0.html';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C17_NodeVoltage', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'types', 5], ['s3', 'type-1', 5], ['s4', 'type-2', 5], ['s5', 'type-3', 5], ['s6', 'type-4', 5], ['s7', 'check', 5]];
const N_CLIPS = 39;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
/** A note as the caption shows it: x_ab and x_{ab} drawn as x with subscript ab (SH-PPR-002), so its text has no underscore. */
function shownNote(t) { return t.replace(/([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g, function (m, x, b, c) { return x + (b || c); }); }
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' };
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const GREEN_TEXT = { light: 'rgb(0, 122, 53)', dark: 'rgb(31, 224, 90)' };     /* --x-in */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Whether every entry of xs agrees with ys (near). */
function nearAll(xs, ys) { return xs.length === ys.length && xs.every(function (x, k) { return near(x, ys[k]); }); }
/** Solve A x = b by Gaussian elimination with partial pivoting (copies A and b): x. */
function gauss(A0, b0) {
  const n = b0.length, A = A0.map(function (r) { return r.slice(); }), b = b0.slice();
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let r = k + 1; r < n; r++) if (Math.abs(A[r][k]) > Math.abs(A[p][k])) p = r;
    const t = A[k]; A[k] = A[p]; A[p] = t; const u = b[k]; b[k] = b[p]; b[p] = u;
    for (let r = k + 1; r < n; r++) { const f = A[r][k] / A[k][k]; for (let c = k; c < n; c++) A[r][c] -= f * A[k][c]; b[r] -= f * b[k]; }
  }
  const x = new Array(n);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let c = r + 1; c < n; c++) s -= A[r][c] * x[c]; x[r] = s / A[r][r]; }
  return x;
}
/** x to dp decimals, 0 below half the last digit, true minus (the page's lab readouts, written again for this test). */
function fd(x, dp) { const h = 0.5 * Math.pow(10, -dp); if (Math.abs(x) < h) x = 0; let s = (+x.toPrecision(12)).toFixed(dp); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** The lab (slide 3's circuit) by hand: KCL at nodes 1 and 2 written as currents leaving, solved by gauss. */
function labHand(I1, I2, R2) {
  const v = gauss([[1 / 2 + 1 / R2, -1 / R2], [-1 / R2, 1 / R2 + 1 / 8]], [I1, -I2]);
  const i = [v[0] / 2, (v[0] - v[1]) / R2, v[1] / 8];
  const G = [1 / 2 + 1 / R2, -1 / R2, 1 / R2 + 1 / 8];
  const neg = ['i1', 'i2', 'i3'].filter(function (n, k) { return i[k] <= -0.005; });
  return { v: v, i: i, G: G, neg: neg,
    eq: ['KCL at node 1: ' + fd(I1, 2) + ' = ' + fd(i[0], 2) + ' + ' + fd(i[1], 2) + ' A', 'KCL at node 2: ' + fd(i[1], 2) + ' = ' + fd(i[2], 2) + ' + ' + fd(I2, 2) + ' A',
      'G11 = 1/2 + 1/' + R2 + ' = ' + fd(G[0], 3) + ' ℧', 'G22 = 1/' + R2 + ' + 1/8 = ' + fd(G[2], 3) + ' ℧'].concat(neg.length ? ['A negative current flows against its arrow; KCL still holds.'] : []),
    mx: [fd(G[0], 3), fd(G[1], 3), fd(v[0], 2), fd(I1, 2), fd(G[1], 3), fd(G[2], 3), fd(v[1], 2), fd(-I2, 2)] };
}
/* ── in-page audits (as the C13 test) ── */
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
      const kind = /\baxis\b/.test(cls) ? 'axis' : el.hasAttribute('marker-end') ? (s.strokeDasharray !== 'none' ? 'arrow-dashed' : 'arrow') : /\bgl\b/.test(cls) ? 'grid' : /\baxis\b/.test(cls) ? 'axis'
        : /\bwire\b/.test(cls) ? 'wire' : /\bwv\b/.test(cls) ? 'curve' : /\bdash\b/.test(cls) ? 'cursor' : s.strokeDasharray !== 'none' ? 'dashed' : 'line';
      out.lines.push([sec, kind, (el.id || cls) + (el.hasAttribute('marker-end') ? ' marker' : ''), s.stroke, sw, Number(s.opacity), el.tagName]);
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
    dashed); axes in the ink at 3 px (6 px with an arrowhead, as the page draws them); grid lines in the secondary ink at 1.2 px, opacity .55; wires in the wire ink at
    2.4 px (capacitor plates 4 px); the dashed separators in the ink at 1.6 px; every other figure line in a bright primary or the ink at 2.4 px
    or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 6 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && (w === 3 || (w === 6 && /marker/.test(name))), where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire') ok(col === WIRE[theme] && (w === 2.4 || (w === 4 && /\bcap\b/.test(name))), where + ': ' + col + ' ' + w);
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
/** The visible SVG texts of a figure and their fill: [text, fill]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off') || e.classList.contains('away')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; });
}


/** Whether list appears in texts as a run of consecutive entries. */
function seq(texts, list) {
  for (let s = 0; s + list.length <= texts.length; s++) if (list.every(function (x, k) { return texts[s + k] === x; })) return true;
  return false;
}

/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, results and supernode orange. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 4);
  colours(await page.evaluate(textsRead, '#f1'), [['v1', BLUE], ['v2', BLUE], ['10 A', RED_TEXT], ['1 A', RED_TEXT], ['i = (v1 − v2)/4', RED_TEXT], ['across the 4 Ω: v1 − v2', BLUE], ['reference, 0 V', ORANGE_TEXT], ['n − 1 = 2 equations', ORANGE_TEXT]], 'slide 1 stage 5');
  await goStage(page, 's2', 4);
  colours(await page.evaluate(textsRead, '#fT'), [['1. KCL at each node', RED_TEXT], ['vk = Vs', BLUE], ['1. draw a supernode', ORANGE_TEXT], ['2. its control in v’s', BLUE]], 'slide 2 stage 5');
  await goStage(page, 's3', 4);
  colours(await page.evaluate(textsRead, '#f3'), [['10 = i1 + i2', RED_TEXT], ['10 = v1/2 + (v1 − v2)/4', BLUE], ['v1 = 16 V', ORANGE_TEXT], ['v2 = 8 V', ORANGE_TEXT], ['i1 = 8 A', RED_TEXT], ['i3 = 1 A', RED_TEXT], ['10 A', RED_TEXT], ['i2', RED_TEXT]], 'slide 3 stage 5');
  await goStage(page, 's4', 4);
  colours(await page.evaluate(textsRead, '#f4'), [['30 V', BLUE], ['v1 = 30 V', BLUE], ['i1 = i2 + i3', RED_TEXT], ['v2 = 20 V', ORANGE_TEXT], ['v3 = 12 V', ORANGE_TEXT], ['2 A', RED_TEXT], ['i4', RED_TEXT]], 'slide 4 stage 5');
  await goStage(page, 's5', 4);
  colours(await page.evaluate(textsRead, '#f5'), [['supernode', ORANGE_TEXT], ['8 V', BLUE], ['v2 − v1 = 8', BLUE], ['9 = i1 + i2 + i3', RED_TEXT], ['9 A', RED_TEXT], ['v3 = 4 V', ORANGE_TEXT]], 'slide 5 stage 5');
  await goStage(page, 's6', 4);
  colours(await page.evaluate(textsRead, '#f6'), [['0.25vx', RED_TEXT], ['vx', BLUE], ['vx = v1 − v2', BLUE], ['v1 = 20 V', ORANGE_TEXT], ['vx = 8 V; source: 2 A', RED_TEXT]], 'slide 6 stage 5');
  await goStage(page, 's7', 4);
  colours(await page.evaluate(textsRead, '#f7'), [['absorbed', GREEN_TEXT], ['delivered', GREEN_TEXT], ['total 77.73 W', GREEN_TEXT], ['2 A', RED_TEXT], ['13 V', BLUE], ['2v0', BLUE], ['v1 = 6.23 V', ORANGE_TEXT]], 'slide 7 stage 5');
  ok(await page.evaluate(function (g) { const b = document.querySelectorAll('#f7 rect.bar-g'); return b.length === 7 && Array.prototype.every.call(b, function (r) { return getComputedStyle(r).fill === g; }); }, BRIGHT[theme][2]), tag + ' slide 7: the seven power bars green');
  ok(await page.evaluate(function (o) { const b = document.querySelector('#f7 rect.box-o'); const s = getComputedStyle(b); return s.stroke === o && s.strokeDasharray !== 'none'; }, BRIGHT[theme][3]), tag + ' slide 7: the supernode dashed orange');
  colours(await page.evaluate(textsRead, '#flab'), [['node voltages', BLUE], ['v1 = 16.00 V', BLUE], ['currents', RED_TEXT], ['i1 = 8.00 A', RED_TEXT], ['10 A', RED_TEXT]], 'lab');
  const mx = await page.evaluate(function () { return [getComputedStyle(document.querySelector('#livemat td.vv')).color, getComputedStyle(document.querySelector('#livemat td.ii')).color]; });
  ok(mx[0] === BLUE[theme] && mx[1] === RED_TEXT[theme], tag + ' lab matrix: v blue, i red ' + mx);
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 3 && /^Ideal, linear, lumped elements, DC steady state\. Every node voltage is measured from the reference node, at 0 V\./.test(model[0]) && /mhos \(℧\)/.test(model[0]) && /1\.8 px per W/.test(model[0]) && /rounded to two decimals\.$/.test(model[0]), 'model text (the page\'s): ' + model[0]);
  ok(/schematic/.test(model[1]) && /I1 from 0 to 20 A in 1 A steps, I2 from 0 to 4 A in 0\.5 A steps and R2 from 1 to 20 Ω in 1 Ω steps/.test(model[1]) && /computed before rounding/.test(model[1]) && /flows against its arrow/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^2 A, from node 1 to node 2\. \(16 − 8\)\/4 = 2 A/.test(a.textContent); }), 'predict button');
  ok(near((16 - 8) / 4, 2), 'predict by hand: (16 − 8)/4 = 2 A');
  ok(await page.evaluate(function () { return !document.getElementById('dots') && Array.prototype.every.call(document.querySelectorAll('header button'), function (b) { return !/Freeze dots/.test(b.textContent); }); }), 'no Freeze dots button (no charge dots on the page)');
  /* Freeze motion (item A9): stops the fades and slide-ins; resumes them. */
  const fr = await page.evaluate(function () {
    const b = document.getElementById('motion'), st = document.querySelector('#slide-1 .st'), row = document.querySelector('#slide-1 .row');
    const before = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName];
    b.click();
    const on = [getComputedStyle(st).transitionDuration, getComputedStyle(row).animationName, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')];
    b.click();
    return [before, on, [getComputedStyle(st).transitionDuration, b.getAttribute('aria-pressed'), document.documentElement.classList.contains('frozen')], b.textContent];
  });
  ok(/^Freeze motion/.test(fr[3]) && fr[0][0] === '0.45s' && fr[0][1] === 'in' && fr[1][0] === '0s' && fr[1][1] === 'none' && fr[1][2] === 'true' && fr[1][3] === true && fr[2][0] === '0.45s' && fr[2][1] === 'false' && fr[2][2] === false, 'Freeze motion stops the fades and slide-ins, and resumes them ' + JSON.stringify(fr));
  /* summary */
  const sum = await page.evaluate(function () {
    const li = document.querySelectorAll('#summary ul.sum li'), a = document.querySelectorAll('#summary a'), tab = document.querySelector('#summary table.keq');
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      lines: Array.prototype.map.call(li, function (e) { return e.textContent; }),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return [r.cells[0].querySelectorAll('math').length, r.cells[0].querySelectorAll('mo').length ? Array.prototype.filter.call(r.cells[0].querySelectorAll('mo'), function (m) { return m.textContent === '='; }).length : 0, r.cells[1].textContent]; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }),
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  ok(sum.h3[0] === 'What we determined' && sum.n === 10 && sum.vis && sum.lines.every(function (s) { return (s.match(/=/g) || []).length <= 1; }), 'summary: What we determined, ten points visible, one equation per line ' + JSON.stringify([sum.h3, sum.n]));
  ok(sum.heads.join('|') === 'Node-voltage analysis:|The reference node:|The count:|Ohm’s law:|A process for each circuit type:|Type 1, current sources only:|Type 2, a voltage source to the reference:|Type 3, a voltage source between two nodes:|Type 4, dependent sources:|The check:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.length === 8 && sum.keq.every(function (r) { return r[0] === 1 && r[1] === 1; }) && sum.keq.map(function (r) { return r[2]; }).join('|') === 'slide 1|every node and supernode|slide 3|slide 3, in ℧|slide 3, in ℧|slide 4, + terminal at node k|slide 5, + terminal at node 2|slide 7', 'summary key equations, one per line: ' + JSON.stringify(sum.keq));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'C16 Thévenin and Norton: Harder Cases' && /^Previous: /.test(sum.links[0][2]) && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C18 Mesh-Current Analysis' && /Next: C18/.test(sum.links[1][2]), 'summary Previous link to C16 v1.1.0 (Week 5) and Next link to C18 v1.1.0 (Week 7) ' + JSON.stringify(sum.links));
  [PREV_HREF, NEXT_HREF].forEach(function (h) { if (!fs.existsSync(path.resolve(path.dirname(FILE), h))) warns.push('summary link ' + h + ' does not resolve to a file'); });
  ok(sum.nav.length === 12 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(!/siemens|\d ?S\b|\bS\)/i.test(ph + allNotes) && (ph.match(/℧/g) || []).length >= 10 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'conductance and gain in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  ok(!/\bv_?[abc]\b|v<sub>[abc]/.test(ph) && /v1/.test(ph) && /v3/.test(ph), 'node voltages numbered v1, v2, v3 (never v_a, v_b, v_c)');
  ok(await page.evaluate(function () { return !document.querySelector('.wv'); }), 'no time waves on the page (DC only)');
  /* The opening's timeline runs left to right: years increase with x. */
  const tl = await page.evaluate(function () { return Array.prototype.filter.call(document.querySelectorAll('#fo text'), function (t) { return /^1[89]\d\d$/.test(t.textContent.trim()); }).map(function (t) { return [+t.textContent, +t.getAttribute('x')]; }); });
  ok(tl.length === 3 && tl.every(function (q, k) { return !k || (q[0] > tl[k - 1][0] && q[1] > tl[k - 1][1]); }) && tl.map(function (q) { return q[0]; }).join() === '1845,1873,1975', 'opening timeline: time runs left to right ' + JSON.stringify(tl));
  /* One equation per line: every math block, every figure label (the lab's live lines excepted: they substitute), every answer line. */
  const per = await page.evaluate(function () {
    const bad = [];
    document.querySelectorAll('main math').forEach(function (m) { if (Array.prototype.filter.call(m.querySelectorAll('mo'), function (o) { return o.textContent === '='; }).length > 1) bad.push('math: ' + m.textContent); });
    document.querySelectorAll('main svg text').forEach(function (t) { if ((t.textContent.match(/=/g) || []).length > 1) bad.push('svg: ' + t.textContent); });
    document.querySelectorAll('#experiments details p').forEach(function (p) { const out = ['']; p.childNodes.forEach(function (n) { if (n.nodeName === 'BR') out.push(''); else out[out.length - 1] += n.textContent; }); out.forEach(function (s) { if ((s.match(/=/g) || []).length > 1) bad.push('answer: ' + s); }); });
    return bad;
  });
  ok(!per.length, 'one equation per line on figures, side rows and answers ' + JSON.stringify(per));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const figTexts = async function (id) { return page.evaluate(function (i) { return Array.prototype.map.call(document.querySelectorAll('#' + i + ' text'), function (t) { return t.textContent.replace(/\u200b/g, '').trim(); }); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Slide 1 and slide 2. */
  allOn(await tx('slide-1'), ['this circuit: n = 3 nodes', 'reference node: 0 V', 'node voltages v1 and v2,', 'across the 4 Ω: v1 − v2', 'i = (v1 − v2)/4', 'to the reference: v1/2', 'n − 1 = 2 equations'], 'slide 1');
  allOn(await tx('types'), ['Type 1', 'current sources', '1. KCL at each node', '2. Ohm’s law for', '3. solve: G v = i', 'Type 2', '1. it fixes its node:', 'vk = Vs', '2. KCL at the rest', 'Type 3', '1. draw a supernode', '2. KCL for it, and', 'source equation', 'Type 4', '1. treat it as', '2. its control in v’s', '3. substitute, solve', 'always first: the reference node, and label v1, v2, …'], 'slide 2');
  const heads = await page.evaluate(function () { return ['type-1', 'type-2', 'type-3', 'type-4', 'check'].map(function (id) { return document.querySelector('#' + id + ' h2').textContent; }); });
  ok(heads.join('|') === 'Type 1: current sources only|Type 2: a voltage source to the reference|Type 3: a voltage source between two nodes (supernode)|Type 4: dependent sources|Check it: every type at once, and the power balance', 'slides 3 to 7 titles ' + heads.join('|'));
  const sides = await page.evaluate(function () { return ['type-1', 'type-2', 'type-3', 'type-4'].map(function (id) { return document.querySelector('#' + id + ' .side h3').textContent; }); });
  ok(sides.join('|') === 'Type 1: current sources only|Type 2: a voltage source to the reference|Type 3: the supernode|Type 4: dependent sources', 'slides 3 to 6 name their type ' + sides.join('|'));
  const steps = await page.evaluate(function () { return ['type-1', 'type-2', 'type-3', 'type-4'].map(function (id) { return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .row b'), function (b) { return (b.textContent.match(/^Step (\d)/) || [])[1] || ''; }).filter(Boolean).join(''); }); });
  ok(steps.every(function (s) { return s === '123'; }), 'slides 3 to 6 number their steps 1, 2, 3 to match slide 2 ' + steps);
  /* Slide 3 by hand. */
  const v3 = gauss([[1 / 2 + 1 / 4, -1 / 4], [-1 / 4, 1 / 4 + 1 / 8]], [10, -1]);
  ok(nearAll(v3, [16, 8]) && near(v3[0] / 2, 8) && near((v3[0] - v3[1]) / 4, 2) && near(v3[1] / 8, 1) && near(8 + 2, 10) && near(2, 1 + 1), 'slide 3 by hand: v1 = 16 V, v2 = 8 V, i = 8, 2, 1 A, G = [0.75, −0.25; −0.25, 0.375] ℧');
  allOn(await tx('type-1'), ['10 = i1 + i2', 'i2 = i3 + 1', '10 = v1/2 + (v1 − v2)/4', '(v1 − v2)/4 = v2/8 + 1', '0.75v1 − 0.25v2 = 10', '−0.25v1 + 0.375v2 = −1', 'v1 = 16 V', 'v2 = 8 V', 'i1 = 8 A', 'i2 = 2 A', 'i3 = 1 A'], 'slide 3');
  ok(seq(await figTexts('f3'), ['0.75', '−0.25', '−0.25', '0.375', 'G (℧)', 'v1', 'v2', 'v (V)', '=', '10', '−1']), 'slide 3 figure matrix G v = i: [0.75, −0.25; −0.25, 0.375], right side 10, −1');
  const m3 = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#type-1 table.mx td'), function (t) { return t.textContent.trim(); }).filter(Boolean); });
  ok(m3.join(' ') === '0.75 −0.25 v1 = 10 −0.25 0.375 v2 −1', 'slide 3 side matrix G v = i ' + m3.join(' '));
  /* Slide 4 by hand: v1 = 30 V fixed; KCL at nodes 2 and 3. */
  const v4 = gauss([[1 / 2 + 1 / 5 + 1 / 8, -1 / 8], [-1 / 8, 1 / 8 + 1 / 4]], [30 / 2, 2]);
  ok(nearAll(v4, [20, 12]) && nearAll([(30 - v4[0]) / 2, v4[0] / 5, (v4[0] - v4[1]) / 8, v4[1] / 4], [5, 4, 1, 3]), 'slide 4 by hand: v2 = 20 V, v3 = 12 V, currents 5, 4, 1, 3 A');
  allOn(await tx('type-2'), ['v1 = 30 V', 'i1 = i2 + i3', '(30 − v2)/2 = v2/5 + (v2 − v3)/8', 'i3 + 2 = i4', '(v2 − v3)/8 + 2 = v3/4', 'v2 = 20 V', 'v3 = 12 V', 'i: 5, 4, 1 and 3 A'], 'slide 4');
  ok(seq(await figTexts('f4'), ['1', '−0.5', '0', '0', '0.825', '−0.125', '0', '−0.125', '0.375']) && seq(await figTexts('f4'), ['30', '0', '2']), 'slide 4 figure matrix: rows [1, 0, 0], [−0.5, 0.825, −0.125], [0, −0.125, 0.375], right side 30, 0, 2 (by columns)');
  ok(near(1 / 2 + 1 / 5 + 1 / 8, 0.825) && near(1 / 8 + 1 / 4, 0.375), 'slide 4 by hand: G22 = 0.825 ℧, G33 = 0.375 ℧');
  /* Slide 5 by hand: source equation, supernode KCL, KCL at node 3. */
  const v5 = gauss([[-1, 1, 0], [1 / 4, 1 / 5 + 1 / 8, -1 / 8], [0, -1 / 8, 1 / 8 + 1 / 2]], [8, 9, 0]);
  ok(nearAll(v5, [12, 20, 4]) && near(9 - v5[0] / 4, 6) && nearAll([v5[0] / 4, v5[1] / 5, (v5[1] - v5[2]) / 8, v5[2] / 2], [3, 4, 2, 2]) && near(3 + 4 + 2, 9), 'slide 5 by hand: v1 = 12 V, v2 = 20 V, v3 = 4 V, the source carries 6 A, supernode 3 + 4 + 2 = 9 A');
  allOn(await tx('type-3'), ['9 = i1 + i2 + i3', '9 = v1/4 + v2/5 + (v2 − v3)/8', 'v2 − v1 = 8', 'KCL at node 3: i3 = i4', '(v2 − v3)/8 = v3/2', 'Step 3: v1 = 12 V', 'v2 = 20 V', 'v3 = 4 V', 'the source carries 6 A from node 1 to node 2'], 'slide 5');
  ok(seq(await figTexts('f5'), ['−1', '0.25', '0', '1', '0.325', '−0.125', '0', '−0.125', '0.625']) && seq(await figTexts('f5'), ['8', '9', '0']), 'slide 5 figure matrix (by columns)');
  /* Slide 6 by hand: v_x = v1 − v2 substituted. */
  const v6 = gauss([[1 / 2 + 1 / 8, -1 / 8], [-1 / 8 - 0.25, 1 / 8 + 0.25 + 1 / 4]], [11, 0]);
  ok(nearAll(v6, [20, 12]) && near(v6[0] - v6[1], 8) && near(0.25 * (v6[0] - v6[1]), 2) && near((v6[0] - v6[1]) / 8 + 2, v6[1] / 4), 'slide 6 by hand: v1 = 20 V, v2 = 12 V, vx = 8 V, 2 A, 1 + 2 = 3 A at node 2');
  allOn(await tx('type-4'), ['KCL at node 1: 11 = i1 + i2', '11 = v1/2 + (v1 − v2)/8', 'KCL at node 2: i2 + 0.25vx = i3', '(v1 − v2)/8 + 0.25vx = v2/4', 'vx = v1 − v2', 'v1 = 20 V', 'v2 = 12 V', 'vx = 8 V; source: 2 A', 'gain 0.25 ℧'], 'slide 6');
  const m6 = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#type-4 table.mx td'), function (t) { return t.textContent.trim(); }).filter(Boolean); });
  ok(m6.join(' ') === '0.625 −0.125 v1 = 11 −0.375 0.625 v2 0' && near(-1 / 8 - 0.25, -0.375), 'slide 6 side matrix, not symmetric ' + m6.join(' '));
  /* Slide 7 by hand: v3 = 13, v1 − v2 = 2 v0 with v0 = v2, supernode KCL; the power balance. */
  const v7 = gauss([[1, -3, 0], [1 + 1 / 2, 1 / 4 + 1 / 8, -1 / 2 - 1 / 8], [0, 0, 1]], [0, 2, 13]);
  const pr7 = [v7[0] * v7[0] / 1, v7[1] * v7[1] / 4, Math.pow(v7[0] - 13, 2) / 2, Math.pow(v7[1] - 13, 2) / 8];
  const iDep = -(v7[1] / 4 + (v7[1] - 13) / 8), iV = (13 - v7[0]) / 2 + (13 - v7[1]) / 8, ps7 = [2 * v7[0], 13 * iV, 2 * v7[1] * iDep];
  const sumOf = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  ok(v7[1].toFixed(2) === '2.08' && v7[0].toFixed(2) === '6.23' && near(v7[2], 13) && near(v7[1] * 4.875, 10.125) && pr7.map(function (p) { return p.toFixed(2); }).join() === '38.82,1.08,22.91,14.91'
    && ps7.map(function (p) { return p.toFixed(2); }).join() === '12.46,61.75,3.51' && sumOf(pr7).toFixed(2) === '77.73' && near(sumOf(pr7), sumOf(ps7)), 'slide 7 by hand: v1 = 6.23 V, v2 = 2.08 V, v3 = 13 V, absorbed 38.82 + 1.08 + 22.91 + 14.91 = 77.73 W = delivered 12.46 + 61.75 + 3.51 W ' + JSON.stringify([v7, pr7, ps7]));
  allOn(await tx('check'), ['type 2: v3 = 13 V', 'types 3 and 4: v1 − v2 = 2v0', 'v0 = v2', 'so v1 = 3v2', 'v1 = 6.23 V', 'v2 = 2.08 V', 'v3 = 13 V', '38.82', '1.08', '22.91', '14.91', 'total 77.73 W', '12.46', '61.75', '3.51'], 'slide 7');
  const bars = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#f7 rect.bar-g'), function (r) { return +r.getAttribute('width'); }); });
  ok(bars.length === 7 && pr7.concat(ps7).every(function (p, k) { return Math.abs(bars[k] - 1.8 * p) < 0.1; }), 'slide 7: power bars to scale, 1.8 px per W ' + bars);
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 10, 1, 4);
  const L0 = await labRead(page);
  ok(L0.eq.join(' | ') === 'KCL at node 1: 10.00 = 8.00 + 2.00 A | KCL at node 2: 2.00 = 1.00 + 1.00 A | G11 = 1/2 + 1/4 = 0.750 ℧ | G22 = 1/4 + 1/8 = 0.375 ℧' && L0.fig.join('|') === 'v1 = 16.00 V|v2 = 8.00 V|i1 = 8.00 A|i2 = 2.00 A|i3 = 1.00 A' && L0.warn === '|' && L0.mx.join(' ') === '0.750 −0.250 16.00 10.00 −0.250 0.375 8.00 −1.00', 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('I1') === '0,20,1,10' && s('I2') === '0,4,0.5,1' && s('R2') === '1,20,1,4'; }), 'lab sliders: I1 0–20 A in 1 A steps, I2 0–4 A in 0.5 A steps, R2 1–20 Ω in 1 Ω steps');
  const e1 = await labCheck(page, 10, 1, 4, tag + ' experiment 1', true);
  ok(e1.fig[0] === 'v1 = 16.00 V' && e1.fig[1] === 'v2 = 8.00 V', 'experiment 1 in the lab: 16 V and 8 V');
  const e2 = await labCheck(page, 10, 0, 4, tag + ' experiment 2', true);
  ok(e2.fig[0] === 'v1 = 17.14 V' && e2.fig[1] === 'v2 = 11.43 V' && e2.mx.slice(0, 2).concat(e2.mx.slice(4, 6)).join() === '0.750,−0.250,−0.250,0.375', 'experiment 2 in the lab: 17.14 V and 11.43 V, G unchanged ' + JSON.stringify(e2.fig));
  const e3 = await labCheck(page, 10, 1, 8, tag + ' experiment 3', true);
  ok(e3.fig[0] === 'v1 = 16.89 V' && e3.fig[1] === 'v2 = 4.44 V' && e3.mx.join(' ') === '0.625 −0.125 16.89 10.00 −0.125 0.250 4.44 −1.00', 'experiment 3 in the lab: G11 = 0.625, G22 = 0.25, G12 = G21 = −0.125 ℧, 16.89 V and 4.44 V ' + JSON.stringify(e3.mx));
  const e4 = await labCheck(page, 7, 0, 4, tag + ' experiment 4', true);
  ok(e4.fig[0] === 'v1 = 12.00 V' && e4.fig[1] === 'v2 = 8.00 V', 'experiment 4 in the lab: 12 V and 8 V');
  const neg = await labCheck(page, 0, 4, 1, tag + ' negative currents', true);
  ok(neg.warn === 'i1 and i3 negative:|each flows against its arrow' && /KCL still holds/.test(neg.eq[4] || ''), 'lab warns of negative currents, inside the figure ' + JSON.stringify(neg));
  allOn(await tx('experiments'), ['v1 = 16 V and', 'v2 = 8 V;', 'at node 1, 10 = 8 + 2 A.', 'Both rise: v1 = 17.14 V and', 'v2 = 11.43 V.', 'G11 = 0.625 ℧,', 'G22 = 0.25 ℧,', 'G12 = −0.125 ℧,', 'G21 = −0.125 ℧.', 'v1 = 16.89 V,', 'v2 = 4.44 V.', 'v1 = 12 V and'], 'experiments\' answers');
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const I1 = Math.floor(rnd() * 21), I2 = Math.floor(rnd() * 9) / 2, R2 = 1 + Math.floor(rnd() * 20);
    await labSweep(page, I1, I2, R2, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, 10, 1, 4);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['1', '−12', '8', '3']), set(['1.01', '12', '8.3', '3']), set(['abc', '', 'x', '1e']), set(['2', '12', '5', '4'])];
  });
  ok(near(1 / 2 + 1 / 4 + 1 / 4, 1) && near(-12, -12) && near(3 + 5, 8) && 5 - 1 - 1 === 3, 'exit answers by hand: 1 ℧, −12 V, 8 V, 3 equations');
  ok(ex[0][2].join(',') === '1,-12,8,3' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 1, −12, 8, 3 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✗ try again (slide 4)' && ex[1][1][2] === ' ✗ try again (slide 5)' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance, sign and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 3)| ✗ try again (slide 4)| ✗ try again (slide 5)| ✗ try again (slide 5)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"v1": 10, "v2": 16, "iv": 4}, wrongs: [["v1", 14], ["v2", 8], ["v1", 12], ["v1", 18], ["iv", -4], ["iv", 5]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["wrong way round", "wrong way round", "same voltage", "all 9 A", "wrong direction", "current in the 2"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"v1": 10, "v2": 16, "iv": 4}).every(function (k) { return !new RegExp('= ' + {"v1": 10, "v2": 16, "iv": 4}[k] + ' ').test(ytr.hintText); }), 'Your turn: no hint gives an answer');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-25');
  await page.fill('[data-k="e1"]', 'v1 = 16 V, v2 = 8 V');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C17-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"v1 = 16 V, v2 = 8 V"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C17-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C17_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Node-Voltage Analysis v1\.1\.0 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Both ways\nv1 = 16 V, v2 = 8 V/.test(txt) && /Experiment 4: Predict, then check\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C17_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C17-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|v1 = 16 V, v2 = 8 V|2026-12-25|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C17-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, repaired shell): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 1 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s1-chips button')[2].click(); const b = document.querySelector('[data-p="s1"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 5' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s1"] .pl').click(); });
  const cn = await page.evaluate(function () { return Object.keys({ op: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0 }).map(function (p) { return Array.prototype.map.call(document.querySelectorAll('#' + p + '-chips button'), function (b) { return b.textContent; }).join('/'); }); });
  ok(cn.join(' ; ') === '1 Kirchhoff/2 Maxwell/3 1975/4 This lecture ; 1 Nodes/2 Reference/3 Node voltages/4 Ohm\'s law/5 KCL, n − 1 ; 1 Type 1/2 Type 2/3 Type 3/4 Type 4/5 Name it first ; 1 Type 1/2 Step 1: KCL/3 Step 2: Ohm\'s law/4 Step 3: solve/5 G v = i ; 1 Type 2/2 Step 1: known node/3 Step 2: KCL at 2/4 KCL at 3/5 Step 3: solve ; 1 Type 3/2 Step 1: supernode/3 Step 2: KCL/4 Source equation/5 Step 3: solve ; 1 Type 4/2 Step 1: KCL at 1/3 KCL at 2/4 Step 2: control/5 Step 3: solve ; 1 The circuit/2 Equations/3 Solve/4 Absorbed/5 Balance', 'chip names as on the page ' + cn.join(' ; '));
}

/** Set the lab by its sliders. */
async function labSet(page, I1, I2, R2) {
  await page.evaluate(function (o) {
    [['I1', o[0]], ['I2', o[1]], ['R2', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [I1, I2, R2]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent.replace(/\u200b/g, ''); };
    return { eq: Array.prototype.map.call(g('liveeq').children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(g('liveeq').children, function (e) { return getComputedStyle(e).display; }),
      fig: ['lv1', 'lv2', 'li1', 'li2', 'li3'].map(t), warn: t('lwarn') + '|' + t('lwarn2'), figV: ['lI1', 'lI2', 'lR2'].map(t),
      mx: Array.prototype.map.call(g('livemat').querySelectorAll('td'), function (c) { return c.textContent; }).filter(function (s) { return s && s !== '='; }),
      out: ['vI1', 'vI2', 'vR2'].map(t), vt: ['I1', 'I2', 'R2'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['I1', 'I2', 'R2'].map(function (id) { return +g(id).value; }),
      label: g('flab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
/** The printed number of a readout ("v1 = 1.23 V", "−0.50"). */
function pv(s) { return +String(s).replace(/^.*= /, '').replace(/ [VAWΩ℧]$/, '').replace('−', '-'); }
/** Check one lab setting against the hand solution: readouts, live lines, matrix, warning, slider readouts. */
async function labCheck(page, I1, I2, R2, tag, audits) {
  await labSet(page, I1, I2, R2);
  const L = await labRead(page), h = labHand(I1, I2, R2), where = tag + ' lab ' + I1 + ' A ' + I2 + ' A ' + R2 + ' Ω';
  ok(L.blocks.every(function (d) { return d === 'block'; }) && L.eq.length === (h.neg.length ? 5 : 4), where + ': live lines, one equation each ' + JSON.stringify(L.blocks));
  ok(L.eq.join('|') === h.eq.join('|'), where + ': live lines ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
  ok(L.subs === '11|22', where + ': live line subscripts ' + L.subs);
  ok(L.fig.join('|') === ['v1 = ' + fd(h.v[0], 2) + ' V', 'v2 = ' + fd(h.v[1], 2) + ' V', 'i1 = ' + fd(h.i[0], 2) + ' A', 'i2 = ' + fd(h.i[1], 2) + ' A', 'i3 = ' + fd(h.i[2], 2) + ' A'].join('|'), where + ': figure readouts ' + JSON.stringify(L.fig) + ' vs ' + JSON.stringify([h.v, h.i]));
  ok(L.mx.join(' ') === h.mx.join(' '), where + ': live matrix ' + L.mx.join(' ') + ' vs ' + h.mx.join(' '));
  ok(L.warn === (h.neg.length ? h.neg.join(' and ') + ' negative:|' + (h.neg.length > 1 ? 'each flows against its arrow' : 'it flows against its arrow') : '|'), where + ': warning ' + L.warn);
  ok(L.figV.join('|') === [I1 + ' A', I2 + ' A', R2 + ' Ω'].join('|'), where + ': figure source and resistor values ' + L.figV);
  ok(L.out.join('|') === [I1 + ' A', I2 + ' A', R2 + ' Ω'].join('|') && L.vt.join('|') === [I1 + (I1 === 1 ? ' ampere' : ' amperes'), I2 + (I2 === 1 ? ' ampere' : ' amperes'), R2 + (R2 === 1 ? ' ohm' : ' ohms')].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [I1, I2, R2].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Node-voltage lab: the slide 3 circuit with live node voltages and currents. ' + L.eq.join('; ') + '.', where + ': figure label ' + L.label);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** One random lab setting checked against the hand solution and the circuit laws (by hand and on the printed numbers
    within their rounding: half a unit in the second decimal each). */
async function labSweep(page, I1, I2, R2, tag, audits) {
  const where = tag + ' ' + I1 + ' A ' + I2 + ' A ' + R2 + ' Ω';
  const L = await labCheck(page, I1, I2, R2, tag, audits), h = labHand(I1, I2, R2), s = Math.max(1, I1, I2);
  ok(Math.abs(I1 - h.i[0] - h.i[1]) <= 1e-9 * s && Math.abs(h.i[1] - h.i[2] - I2) <= 1e-9 * s, where + ': KCL at node 1 and node 2 hold by hand');
  const v1 = pv(L.fig[0]), v2 = pv(L.fig[1]), i1 = pv(L.fig[2]), i2 = pv(L.fig[3]), i3 = pv(L.fig[4]), e = 0.005 + 1e-9;
  ok(Math.abs(I1 - i1 - i2) <= 2 * e && Math.abs(i2 - i3 - I2) <= 2 * e, where + ': printed KCL at both nodes within rounding ' + [I1, i1, i2, i3, I2]);
  ok(Math.abs(v1 / 2 - i1) <= e / 2 + e && Math.abs((v1 - v2) / R2 - i2) <= 2 * e / R2 + e && Math.abs(v2 / 8 - i3) <= e / 8 + e, where + ': printed Ohm\'s law within rounding ' + [v1, v2, i1, i2, i3]);
}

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
        chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent, dots: sec.querySelectorAll('.flowlayer, .flowlayer circle').length };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    if (v.rowsTot) ok(v.rowsOn === k + 1, tag + ' ' + p + ' stage ' + (k + 1) + ': side rows shown ' + v.rowsOn);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    ok(v.txt === shownNote(NOTES[pi][k]), tag + ' ' + p + ' stage ' + (k + 1) + ': caption is the note word for word "' + v.txt.slice(0, 60) + '"');
    ok(v.dots === 0, tag + ' ' + p + ': no charge dots (none on the page)');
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
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === VERSION, 'meta version ' + ver);
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0, 'title');
  ok(/\n {2}Version: v1\.1\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C17 · Node-Voltage Analysis/.test(html) && /v1\.1\.0 — /.test(html), 'header comment version, owner line and first release');
  ok(/C17_Node_Voltage_Analysis_v1\.1\.0\.html$/.test(FILE) && /\/Week_06\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-nine embedded clips');
  ok(/en-GB-LibbyNeural/.test(html), 'header names the voice en-GB-LibbyNeural');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  const rawNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  ok(/\beye one\b/.test(rawNotes) && /\beye four\b/.test(rawNotes) && !/[iv][₀-₉]|\bi ?[0-9]\b/.test(rawNotes), 'the notes write the current symbols out ("eye one" … "eye four") and never a symbol');
  /* The spoken text of every clip (render_clips.py's rules): no subscripted voltage voiced; quantities said in words. */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C17_NodeVoltage")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/\bv (sub|one|two|three|zero|x|[0-9])\b|\bsub\b|[₀-₉]/.test(sv) && /the voltidge at node 1/.test(sv) && /the control voltidge/.test(sv) && /\beye three\b/.test(sv), 'narration says the node voltages in words, never a subscripted symbol');
  ok(/G times v equals i/.test(sv) && /\btimes\b/.test(sv) && !/×|∠|℧|[−]/.test(sv), 'narration says "times" and the units in words (no ×, ∠, ℧ or minus sign spoken as a symbol)');
  ok(/mohs/.test(said.s4_5) && /mohs/.test(said.s7_1) && !/\bmhos\b|siemens/i.test(sv) && /\bvoltidge\b/.test(sv) && !/\bvoltages?\b/i.test(sv) && /Roolee/.test(said.s1_3) && !/Ruehli/.test(sv), 'spoken respellings: "mohs", "voltidge", "Roolee"; never siemens');
  ok(/thirty-eight point eight two/.test(said.s8_4) && /seventy-seven point seven three/.test(said.s8_4), 'slide 7 clip 4 speaks its decimals as words (its spoken text)');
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
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view. */
      const ends = [[0, 0, 1], [20, 4, 20], [20, 0, 1], [0, 4, 1], [20, 4, 1], [0, 0, 20], [0, 4, 20], [1, 3.5, 19], [19, 0.5, 2], [10, 1, 4], [0, 0.5, 10]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      const RANGES = [[0, 20, 1], [0, 4, 0.5], [1, 20, 1]];
      for (let k = 0; k < 3; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2]) { const S = [10, 1, 4]; S[k] = r; await labCheck(page, S[0], S[1], S[2], tag + ' slider ' + k + ' sweep', vw.w === 1366); }
      await labSet(page, 10, 1, 4);
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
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
