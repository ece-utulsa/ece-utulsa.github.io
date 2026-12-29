/* Developer test of C25b Solving the First-Order Differential Equation v1.0.1 (shell 0.5.0, circuit core 0.2.0). Not acceptance.
   Usage: [DRAFT=1] node tests/c25b_page_test.js <absolute path to the built C25b html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark, and once at phone width (390 px): no console errors, no
   network requests, no sideways scroll; every player stepped through every stage (staged parts, ringed rows, pressed chip,
   the caption the stage's note word for word) with no clipped box, no SVG text outside its figure, no overlapping labels,
   text contrast ≥ 4.5:1, no label on an arrow or a line, and every figure line in its colour and width. Then: the version
   in four places, the predict and model buttons, the moving parts, the slides' numbers and plotted curves against the
   circuits stepped through time by this test (Runge-Kutta on KVL and KCL, no exponential written down), the four Your-turn
   boxes (sort, the s slider at every step, the B slider at every step, the V0/VA sliders), the lab (every circuit, s
   sweeps, K sweeps and 200 random settings, on the printed text, both lamps, the curves, the clip warning), the exit
   ticket (−20, 3, 15, 9.197), experiment 4 (−5, 10, −6, 7.79), the worksheet (stored, restored, bad stores refused,
   Export's file), theme. Narration: every player played through with stand-in clips on a fake clock, and once more with
   the real clips in real time (left out when NO_REAL_CLIPS is set). With DRAFT=1 (a --draft build, no clips) the clip
   count, the voice line and both narration runs are skipped and the run says so.
   ONLY=light-1366 (or another theme-width), fake or real runs that part alone. The audits are C25's (c25_page_test.js). */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], SHOTS = process.argv[3] || null, ONLY = process.env.ONLY || '', URL_ = pathToFileURL(FILE).href;
const VERSION = 'v1.1.0';
const TITLE = 'Solving the First-Order Differential Equation';
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C25b_FirstOrderDE', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'name', 5], ['s2', 'plan', 5], ['s3', 'homogeneous', 7], ['s4', 'particular', 4], ['s5', 'findk', 5], ['s6', 'split', 5], ['s7', 'worked', 6]];
const N_CLIPS = 41;
const DRAFT = !!process.env.DRAFT;               /* a --draft build: no clips are embedded, so the narration checks cannot run */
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
/** Step x' = f(x) from x0 for time T by Runge-Kutta: the circuit itself, with no exponential written down. */
function step(f, x0, T) {
  const n = 400, h = T / n; let x = x0;
  for (let k = 0; k < n; k++) { const a = f(x), b = f(x + h * a / 2), c = f(x + h * b / 2), d = f(x + h * c); x += h * (a + 2 * b + 2 * c + d) / 6; }
  return x;
}
/** A capacitor C (F) that starts at V0, with a source A behind R (Ω), after T s: KVL gives i = (A − v)/R, and v' = i/C. */
function rc(A, R, C, V0, T) { return step(function (v) { return (A - v) / R / C; }, V0, T); }
/** An inductor L (H) that starts at I0, in a loop with source A and R (Ω), after T s: i' = (A − R i)/L. */
function rl(A, R, L, I0, T) { return step(function (i) { return (A - R * i) / L; }, I0, T); }
/** A current source I, R and L in parallel, i_L from I0 after T s: KCL I = v/R + i, v = L i'. */
function prl(I, R, L, I0, T) { return step(function (i) { return (I - i) * R / L; }, I0, T); }
/** The lab's four circuits stepped (the state after T s from x0) and their equation's T_C and x_final, by KVL or KCL. */
const LABC = [
  { f: function (x0, T) { return rc(12, 2000, 1e-4, x0, T); }, T: 0.2, xf: 12, x0: 4, u: 'V', d: 'Circuit A' },
  { f: function (x0, T) { return rc(10, 5000, 50e-6, x0, T); }, T: 0.25, xf: 10, x0: -5, u: 'V', d: 'Circuit B' },
  { f: function (x0, T) { return rl(12, 4, 0.8, x0, T); }, T: 0.2, xf: 3, x0: 1, u: 'A', d: 'Circuit C' },
  { f: function (x0, T) { return prl(2, 5, 0.5, x0, T); }, T: 0.1, xf: 2, x0: 0, u: 'A', d: 'Circuit D' }];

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
      out.lines.push([sec, kind, (el.id ? el.id + ' ' : '') + cls, s.stroke, sw, Number(s.opacity), el.tagName]);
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
    const boxes = Array.prototype.filter.call(svg.querySelectorAll('rect.bgf'), shown).map(function (e) { return { el: e, r: e.getBoundingClientRect() }; });   /* legend boxes: opaque, they hide what is under them */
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
        if (boxes.some(function (bx) { return (cv.el.compareDocumentPosition(bx.el) & Node.DOCUMENT_POSITION_FOLLOWING) && b.left >= bx.r.left && b.right <= bx.r.right && b.top >= bx.r.top && b.bottom <= bx.r.bottom; })) return;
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
    dashed; the slope-field arrows of the approved slide 3 mockup orange at 2.4 px); axes in the ink at 3 px; grid lines in the secondary ink at 1.2 px, opacity .55; wires in the wire ink at
    2.4 px; the dashed separators in the ink at 1.6 px; every other figure line in a bright primary or the ink at 2.4 px
    or more. */
function judgeLines(lines, theme, tag) {
  const bright = BRIGHT[theme], seen = {};
  lines.forEach(function (l) {
    const sec = l[0], kind = l[1], name = l[2], col = l[3], w = l[4], op = l[5], tagN = l[6], where = tag + ' ' + sec + ' ' + kind + ' ' + name;
    seen[kind + ' ' + col + ' ' + w + (op !== 1 ? ' op ' + op : '')] = 1;
    if (kind === 'arrow' && tagN === 'line') ok((bright.indexOf(col) >= 0 || (col === INK[theme] && /s-ink/.test(name))) && w === 5 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow' && /\bsf\b/.test(name)) ok(col === bright[3] && w === 2.4 && op === 1, where + ': ' + col + ' ' + w);   /* slide 3's slope field, 2.4 px as on the approved mockup */
    else if (kind === 'arrow') ok(bright.indexOf(col) >= 0 && w >= 3 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'arrow-dashed') ok(bright.indexOf(col) >= 0 && w === 4 && op === 1, where + ': ' + col + ' ' + w);
    else if (kind === 'axis') ok(col === INK[theme] && w === 3, where + ': ' + col + ' ' + w);
    else if (kind === 'grid') ok(col === INK2[theme] && w === 1.2 && Math.abs(op - 0.55) < 1e-6, where + ': ' + col + ' ' + w + ' ' + op);
    else if (kind === 'wire' && /\bw5\b/.test(name)) ok(col === WIRE[theme] && w === 5, where + ': ' + col + ' ' + w);   /* capacitor plates, 5 px as on the approved mockup */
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
/** Set the lab (circuit c, s, B, K, t) and read every printed value, both lamps and the curves. */
async function labRead(page, c, s, B, K, T) {
  return page.evaluate(function (a) {
    document.querySelector('#lcirc button[data-c="' + a[0] + '"]').click();
    ['ls', 'lB', 'lK', 'lt0'].forEach(function (id, j) { const e = document.getElementById(id); e.value = a[j + 1]; e.dispatchEvent(new Event('input')); });
    const o = {}, g = function (id) { return document.getElementById(id); };
    ['vls', 'vlB', 'vlK', 'vlt', 'lamp1t', 'lamp2t', 'lnote', 'lcdesc', 'leqn', 'lxv', 'ldv', 'leq', 'lyt', 'ldt', 'lwarn'].forEach(function (id) { o[id] = g(id).textContent; });
    o.warnHidden = g('lwarn').hidden; o.l1 = g('lamp1').classList.contains('on'); o.l2 = g('lamp2').classList.contains('on');
    o.pressed = Array.prototype.map.call(document.querySelectorAll('#lcirc button'), function (b) { return b.getAttribute('aria-pressed'); }).join();
    o.at = [+g('lp').getAttribute('cx'), +g('lp').getAttribute('cy')]; o.tl = +g('lt').getAttribute('x1');
    const pts = function (id) { return g(id).getAttribute('d').slice(1).split('L').map(function (q) { return q.split(',').map(Number); }); };
    o.lc = pts('lc'); o.ld = pts('ld'); o.lf = g('lf').getAttribute('d');
    o.d1 = g('lamp1d').textContent; o.leqDone = g('leq').classList.contains('done'); o.d2 = g('lamp2d').textContent; o.lcCls = g('lc').getAttribute('class');
    o.grids = [g('lgV').getAttribute('class') || '', g('lgA').getAttribute('class') || ''].join();
    return o;
  }, [c, s, B, K, T]);
}
/** First number in a printed text (true minus read as a minus). */
function n1(s) { const m = s.replace(/−/g, '-').match(/-?[0-9]+(\.[0-9]+)?/); return m ? +m[0] : NaN; }
/** One lab setting against the stepped circuit: x is K e^(st) + B stepped as x' = s(x − B); the residual is T x' + x − x_final. */
async function labCheck(page, c, s, B, K, T, tag) {
  const C = LABC[c], at = tag + ' lab ' + [c, s, B, K, T], t = await labRead(page, c, s, B, K, T), mi = function (q) { return q.replace(/−/g, '-'); };
  const x = function (tt) { return step(function (v) { return s * (v - B); }, K + B, tt); };   /* the trial function stepped, not written */
  const r = function (tt) { const v = x(tt); return C.T * s * (v - B) + v - C.xf; };
  const solves = Math.abs(K * (C.T * s + 1)) < 1e-9 && B === C.xf, starts = K + B === C.x0;
  ok(t.pressed === [0, 1, 2, 3].map(function (k) { return String(k === c); }).join(), at + ' circuit pressed ' + t.pressed);
  ok(mi(t.vls) === String(s) + ' per second' && mi(t.vlB) === B + ' ' + C.u && mi(t.vlK) === K + ' ' + C.u && t.vlt === (T === Math.round(T) ? String(T) : T.toFixed(2).replace(/0$/, '')) + ' s', at + ' settings shown ' + JSON.stringify([t.vls, t.vlB, t.vlK, t.vlt]));
  ok(t.l1 === solves && t.l2 === starts && t.lamp1t.indexOf(solves ? 'Solves' : 'Does not solve') === 0 && t.lamp2t.indexOf(starts ? 'Starts right' : 'Does not start right') === 0, at + ' lamps ' + t.lamp1t + ' / ' + t.lamp2t);
  ok(shows(n1(t.lxv), x(T), 2) && shows(n1(t.ldv), r(T), 2) && / [VA]$/.test(t.lxv), at + ' table ' + t.lxv + ' ' + t.ldv + ' want ' + x(T) + ' ' + r(T));
  ok(t.lcdesc.indexOf(C.d) === 0 && t.lyt.indexOf(C.u === 'V' ? 'volts' : 'amperes') > 0, at + ' circuit text ' + t.lcdesc);
  ok(/K = 0 with/.test(t.lnote) || t.lnote === 'Both indicators on: this is the answer.', at + ' note ' + t.lnote);
  ok(t.leqDone === (solves && starts), at + ' formula box colour'); ok(t.d1 === (solves ? 'on' : 'off') && t.d2 === (starts ? 'on' : 'off'), at + ' indicator words ' + t.d1 + t.d2);
  const amp = C.u === 'A', S = amp ? { y0: 130, px: 20, lo: -3, hi: 5, Y0: 320, PX: 8, LO: -10, HI: 10 } : { y0: 126, px: 3.2, lo: -20, hi: 30, Y0: 320, PX: 2, LO: -40, HI: 40 };
  ok(t.lcCls === (amp ? 's-pur w4' : 's-blue w4') && t.grids === (amp ? 'gone,' : ',gone'), at + ' unit colour and grid ' + t.lcCls + ' ' + t.grids);
  const X = function (tt) { return 70 + 560 * tt; }, Yt = function (v) { return S.y0 - S.px * Math.max(S.lo, Math.min(S.hi, v)); }, Yd = function (v) { return S.Y0 - S.PX * Math.max(S.LO, Math.min(S.HI, v)); };
  let outTop = false, outLow = false;
  for (let k = 0; k <= 200; k++) { const v = x(k / 200), w = r(k / 200); if (v > S.hi || v < S.lo) outTop = true; if (w > S.HI || w < S.LO) outLow = true; }
  const near = function (p, q) { return Math.abs(p[0] - q[0]) < 0.08 && Math.abs(p[1] - q[1]) < 0.12; };
  ok(t.lc.length === 201 && t.ld.length === 201 && [0, 7, 30, 99, 200].every(function (k) { return near(t.lc[k], [X(k / 200), Yt(x(k / 200))]) && near(t.ld[k], [X(k / 200), Yd(r(k / 200))]); }), at + ' curves');
  ok(near(t.at, [X(T), Yt(x(T))]) && Math.abs(t.tl - X(T)) < 0.08 && t.lf === 'M70,' + (S.y0 - S.px * C.xf).toFixed(1) + ' H630', at + ' marks ' + t.at + ' ' + t.lf);
  ok(t.warnHidden === !(outTop || outLow) && (!outTop || /your x\(t\) leaves the plot/.test(t.lwarn)) && (!outLow || /difference leaves its plot/.test(t.lwarn)) && !/\(-/.test(t.lwarn), at + ' clip warning ' + t.warnHidden + ' ' + t.lwarn);
  ok(!/NaN|Infinity|[−-]0(\.0+)? /.test(JSON.stringify(t)), at + ' bad number');
}
/** Slides' numbers, the four Your-turn boxes, buttons, moving parts, exit ticket, experiment 4 and the worksheet. */
async function deepChecks(page, ctx, tag) {
  const txt = await page.evaluate(function () { const o = {}; document.querySelectorAll('section').forEach(function (s) { o[s.id] = s.textContent.replace(/[\u200b\u00a0]/g, ' ').replace(/ +/g, ' '); }); return o; });
  const has = function (id, s) { ok(txt[id].indexOf(s) >= 0, tag + ' ' + id + ' shows "' + s + '"'); };
  /* numbers on the slides, by the stepped circuits */
  const V5 = rc(12, 2000, 1e-4, 4, 0.2), tz = (function () { let lo = 0, hi = 0.05; for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; if (prl(3, 20, 0.5, -1, m) < 0) lo = m; else hi = m; } return lo; }());
  has('findk', 'vC (0.2 s) = 9.06 V'); ok(shows(9.06, V5, 2), 'slide 5 v(0.2 s) by hand ' + V5);
  has('findk', 'K = 4 V starts at 16 V'); ok(Math.abs(rc(12, 2000, 1e-4, 16, 0) - 16) < 1e-12, 'slide 5 trap');
  has('worked', '0 at 7.2 ms'); ok(shows(7.2, tz * 1000, 1), 'slide 7 zero crossing by hand ' + tz);
  has('worked', 'v(0⁺) = 80 V,'); has('worked', 'iR (0⁺) = 4 A'); has('worked', 'v(0⁻) = 0.'); ok(shows(80, 0.5 * (3 - (-1)) * 20 / 0.5, 9), 'slide 7 v(0+)');
  has('worked', 'which carries 3 − (−1) = 4 A'); has('worked', 'for t > 0, KCL at the top node');
  has('findk', '12 V / 12 Ω = 1 A'); has('homogeneous', 'before t = 0: 12 V / 4 Ω = 3 A'); has('worked', 'An earlier circuit left 1 A flowing upward'); has('findk', '9.06 V'); ok(shows(1, rl(12, 12, 0.8, 0, 10), 9), 'slide 5 i_L before t = 0 by hand');
  has('homogeneous', 'discharging: vC = 8 V makes i = −4 mA, against the arrow');
  ok(shows(-1, prl(3, 20, 0.5, -1, 0), 9) && Math.abs(prl(3, 20, 0.5, -1, 1) - 3) < 1e-9, 'slide 7 start and end');
  /* plotted curves against the stepped circuits */
  const cv = await page.evaluate(function () { const g = function (q) { const p = document.querySelector(q); return p.getAttribute('d').slice(1).split(' L').map(function (r) { return r.split(',').map(Number); }); };
    return { s3: g('#fa path[d^="M372.0,44.0"].s-blue.w4:not(.dash12-7):not(.dash3-6)'), s5: g('#f5 path.w7'), s5i: g('#f5 path.s-pur.w4'), s7: g('#f7 path.s-pur.w4'), op: g('#fo path.s-blue.w4'), ops: g('#fo path.s-out.w4') }; });
  const worst = function (pts, f) { return Math.max.apply(null, pts.map(function (q) { return Math.abs(q[1] - f(q[0])); })); };
  const offs = [worst(cv.s3, function (x) { return 172 - 16 * rc(0, 2000, 1e-4, 8, (x - 372) / 288); }), worst(cv.s5, function (x) { return 316 - 17 * rc(12, 2000, 1e-4, 4, (x - 372) / 288); }),
    worst(cv.s5i, function (x) { return 316 - 60 * rl(12, 4, 0.8, 1, (x - 372) / 288); }), worst(cv.s7, function (x) { return 244 - 48 * prl(3, 20, 0.5, -1, (x - 372) / 1920); }),
    worst(cv.op, function (x) { return 160 - 15 * step(function (f) { return -5 * f; }, 8, (x - 80) / 540); }), worst(cv.ops, function (x) { return 200 - 3 * -5 * step(function (f) { return -5 * f; }, 8, (x - 80) / 540); })];
  ok(offs.every(function (o) { return o < 0.25; }), tag + ' plotted curves off by ' + offs.map(function (o) { return o.toFixed(3); }));
  /* slide 1: sort the four equations */
  const sortRes = await page.evaluate(function () { const r = []; [['0', 'h'], ['1', 'h'], ['2', 'h'], ['3', 'n']].forEach(function (q) { document.querySelector('ol.sort button[data-q="' + q[0] + '"][data-a="' + q[1] + '"]').click(); r.push(document.getElementById('sortfb' + q[0]).textContent); }); return r; });
  ok(/^✓ Zero/.test(sortRes[0]) && /^✗ The 12 on the right is a source/.test(sortRes[1]) && /^✓ Move/.test(sortRes[2]) && /second one times 5/.test(sortRes[3]), 'slide 1 sort ' + sortRes);
  const sortNo = await page.evaluate(function () { document.querySelector('ol.sort button[data-q="2"][data-a="n"]').click(); return document.getElementById('sortfb2').textContent; });
  ok(/^✗ Move everything to the left: 3 dx\/dt \+ x = 0\. The right side is then 0, so it is homogeneous\.$/.test(sortNo), 'slide 1 item 3 wrong-answer help ' + sortNo);
  /* slide 3: the mockup's slider, every value */
  for (let s = -12; s <= -1; s += 0.5) {
    const o = await page.evaluate(function (s) { const e = document.getElementById('aS'); e.value = s; e.dispatchEvent(new Event('input')); return [document.getElementById('aOut').textContent, document.getElementById('la2').getAttribute('d').slice(1).split('L')[0].split(',').map(Number), document.getElementById('aSv').textContent]; }, s);
    const c = 0.2 * s + 1, lhs0 = 0.2 * (8 * s) + 8;                    /* RC v'(0) + v(0) for the guess 8e^(st) */
    ok(shows(n1(o[0].match(/\+ 1 = (\S+?)Left/)[1]), c, 1) && o[0].indexOf('RCs + 1 = (0.2)(' + s.toFixed(1).replace('-', '−') + ') + 1 = ' + (Math.abs(c) < 1e-9 ? '0.0' : c.toFixed(1).replace('-', '−')) + 'Left side at t = 0: ' + (Math.abs(lhs0) < 1e-9 ? '0.0' : lhs0.toFixed(1).replace('-', '−')) + ' V') === 0 && o[2] === s.toFixed(1).replace('-', '−') && (s === -5 ? /Zero at every instant/.test(o[0]) : /Not zero/.test(o[0]) && o[0].indexOf(s > -5 ? 'too slow' : 'too fast') > 0)
      && Math.abs(o[1][1] - (205 - (lhs0 + 12) * 165 / 20)) < 0.06, 'slide 3 slider at s = ' + s + ': ' + o[0]);
  }
  /* slide 4: B */
  for (let B = 0; B <= 15; B += 0.5) {
    const o = await page.evaluate(function (B) { const e = document.getElementById('bB'); e.value = B; e.dispatchEvent(new Event('input')); return [document.getElementById('bBout').textContent, document.getElementById('bBl').getAttribute('d')]; }, B);
    ok((B === 12 ? /They meet/.test(o[0]) : o[0].indexOf(B < 12 ? 'too small' : 'too large') > 0) && o[1] === 'M70,' + (170 - 9 * B).toFixed(1) + ' H640', 'slide 4 B = ' + B + ': ' + o[0]);
  }
  /* slide 6: which parts move */
  const z = await page.evaluate(function () { const a = document.getElementById('zV0'), b = document.getElementById('zVA'), r = [], d = function () { return ['zT', 'zN', 'zF', 'zI', 'zS'].map(function (id) { return document.getElementById(id).getAttribute('d'); }); };
    const d0 = d(); a.value = -6; a.dispatchEvent(new Event('input')); const d1 = d(); r.push(document.getElementById('zOut').textContent);
    b.value = 3; b.dispatchEvent(new Event('input')); const d2 = d(); r.push(document.getElementById('zOut').textContent);
    return { r: r, m1: d0.map(function (x, k) { return x !== d1[k]; }), m2: d1.map(function (x, k) { return x !== d2[k]; }), zT: d2[0].slice(1).split('L').map(function (q) { return q.split(',').map(Number); }) }; });
  ok(z.m1.join() === 'true,true,false,true,false' && z.m2.join() === 'true,true,true,false,true' && /You moved V0:/.test(z.r[0]) && /You moved VA:/.test(z.r[1]), 'slide 6 parts that move ' + JSON.stringify(z.m1) + JSON.stringify(z.m2));
  ok(worst(z.zT, function (x) { return 126 - 4 * rc(3, 2000, 1e-4, -6, (x - 60) / 360); }) < 0.12, 'slide 6 total for V0 = −6, VA = 3');
  /* buttons */
  const b = await page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, r = [];
    r.push(g('preAns').hidden); g('preBtn').click(); r.push(g('preAns').hidden);
    g('modelbtn').click(); r.push(getComputedStyle(g('model')).display); g('modelbtn').click(); r.push(getComputedStyle(g('model')).display);
    return r;
  });
  ok(b.join() === 'true,false,block,none', tag + ' buttons ' + b);
  /* moving parts: the dots and markers move, the marker rides its curve, a stage starts them again, Freeze stops them */
  const parts = function () { return page.evaluate(function () { const g = function (q, ks) { return Array.prototype.map.call(document.querySelectorAll(q), function (e) { return ks.map(function (k) { return +e.getAttribute(k); }); }); }; return { dots: g('#fa .cdot', ['cx', 'cy']), mv: g('#f7 circle.mv', ['cx', 'cy'])[0] }; }); };
  await goStage(page, 's7', 4);
  const m1 = await parts(); await page.waitForTimeout(500); const m2 = await parts();
  ok(m1.dots.length > 5 && m2.mv[0] > m1.mv[0], tag + ' marker moves ' + m1.mv + ' to ' + m2.mv);
  const u = Math.min(5, (m2.mv[0] - 372) / 48);
  ok(u > 0.2 && Math.abs(m2.mv[1] - (244 - 48 * prl(3, 20, 0.5, -1, 0.025 * u))) < 0.3, tag + ' slide 7 marker on the stepped circuit at ' + u.toFixed(2) + ' time constants');
  await goStage(page, 's3', 0); const d1 = await parts(); await page.waitForTimeout(400); const d2 = await parts();
  ok(JSON.stringify(d1.dots) !== JSON.stringify(d2.dots), tag + ' slide 3 dots move');
  await page.click('#motion'); const d3 = JSON.stringify(await parts()); await page.waitForTimeout(200); const d4 = JSON.stringify(await parts());
  ok(d3 === d4 && await page.getAttribute('#motion', 'aria-pressed') === 'true', tag + ' Freeze dots stops them'); await page.click('#motion');
  /* exit ticket */
  const ticket = async function (v) { return page.evaluate(function (v) { const q = document.querySelectorAll('.exit [data-ans]'); v.forEach(function (x, k) { q[k].value = x; }); document.getElementById('exitchk').click(); return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }).join('|')]; }, v); };
  const e4 = step(function (x) { return -x / 0.1; }, 25, 0.1), e1 = -1 / 0.05, e2 = rl(18, 6, 0.3, 0, 10), e3 = 25 - rc(10, 1, 0.1, 25, 10);
  ok(shows(9.197, e4, 3) && e1 === -20 && shows(3, e2, 6) && shows(15, e3, 6), 'exit ticket by hand ' + [e1, e2, e3, e4]);
  ok((await ticket(['−20', '3', '15', '9.2']))[0] === '4 of 4 right.', 'exit ticket right');
  ok((await ticket(['−20 per second', '3 A', '15', '9.20 V']))[0] === '4 of 4 right.', 'exit ticket accepts a unit after the number');
  ok((await ticket(['−20', '4', '15', '9.2']))[0] === '3 of 4 right. Look again at item 2.', 'exit ticket names the wrong item');
  const w = await ticket(['20', '12', 'x', '']);
  ok(w[0] === '0 of 4 right. Look again at items 1, 2, 3, 4.' && w[1] === ' ✗ try again (slide 3)| ✗ try again (slide 4)| ✗ enter a number| ✗ enter a number', 'exit ticket wrong ' + w);
  /* experiment 4: 2 mA, 5 kΩ, 40 µF in parallel, v(0) = 4 V, by KCL stepped */
  const g4 = function (v) { return (0.002 - v / 5000) / 40e-6; }, v02 = step(g4, 4, 0.2), vf = step(g4, 4, 20);
  ok(shows(7.793, v02, 3) && shows(10, vf, 6), 'experiment 4 by hand ' + v02 + ' ' + vf);
  ok(await page.evaluate(function () { return document.getElementById('ysol').disabled && document.querySelectorAll('.xshow:disabled').length === 3 && Array.prototype.every.call(document.querySelectorAll('.xans'), function (a) { return a.hidden; }); }), 'answers closed before a first Check');
  const yt = async function (v) { return page.evaluate(function (v) { v.forEach(function (x, k) { const e = document.getElementById('y' + (k + 1)); e.value = x; e.dispatchEvent(new Event('input')); }); document.getElementById('ychk').click(); return document.getElementById('yres').textContent; }, v); };
  ok(await yt(['-5', '10', '-6', '7.79']) === '✓ All four right.' && await yt(['-5', '10', '6', '7']) === 'Check K and v at 0.2 s again.' && await yt(['', '', '', '']) === 'Not yet. Start with KCL at the top node.', 'experiment 4 messages');
  ok(await page.evaluate(function () { return !document.getElementById('ysol').disabled; }), 'experiment 4 Show solution opens after Check');
  /* experiments 1 to 3: Check my table, then Show the answers */
  const xt = await page.evaluate(function () {
    const right = { 1: ['4', 'no', '0', 'Yes', '−8 V', 'no'], 2: ['-4', '-4', '10', '10 V', '-15', '-15', '4.48', '4.5'], 3: ['0.368', '0.37 A', '1.896', '1.9', '2.264', '2.26'] }, r = [];
    [1, 2, 3].forEach(function (e) {
      const xp = document.getElementById('xp' + e), cells = xp.querySelectorAll('.dt input');
      cells.forEach(function (c) { c.value = ''; }); xp.querySelector('.xchk').click(); r.push(document.getElementById('xr' + e).textContent, xp.querySelector('.xshow').disabled);
      cells.forEach(function (c, k) { c.value = right[e][k]; }); xp.querySelector('.xchk').click(); r.push(document.getElementById('xr' + e).textContent);
      xp.querySelector('.xshow').click(); r.push(document.getElementById('xa' + e).hidden);
      xp.querySelector('.xshow').click();
    });
    return r;
  });
  ok(xt[0] === '6 of 6 boxes are not right yet (ringed). Show the answers is now open.' && xt[1] === false && xt[2] === '✓ Every box is right.' && xt[3] === false
    && xt[6] === '✓ Every box is right.' && xt[10] === '✓ Every box is right.', 'experiments 1 to 3 checks ' + JSON.stringify(xt));
  /* worksheet: the hand-in rule (Doug, 29 Dec 2026: upload in Harvey before the first Week 13 class; Show solution allowed) */
  const hand = await page.evaluate(function () { return [document.getElementById('wshand').textContent, document.getElementById('wsnote').textContent, document.getElementById('experiments').textContent]; });
  ok(hand[0] === 'Hand in: export this worksheet and upload the file in Harvey before the first Week 13 class. You may use Check my table, Show the answers, Hint and Show solution while you work.', 'worksheet hand-in line ' + hand[0]);
  ok(hand[1] === 'Saves in this browser; Export writes the file you upload in Harvey.', 'worksheet note names Harvey ' + hand[1]);
  ok(!/instructor|may not use|not allowed|without (using )?Show solution/i.test(hand[2]), 'nothing forbids Show solution or defers the hand-in to an instructor');
  const n = await page.evaluate(function () { const q = document.querySelectorAll('#experiments [data-k]'); q.forEach(function (e, k) { e.value = e.type === 'date' ? '2026-12-29' : 'v' + k; e.dispatchEvent(new Event('input')); }); return q.length; });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  const file = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'C25b_worksheet.txt' && file.indexOf('Solving the First-Order Differential Equation ' + VERSION) > 0 && /Date: 2026-12-29/.test(file) && file.indexOf('Hand in: upload this file in Harvey before the first Week 13 class.') > 0, 'export file name, heading and hand-in line');
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C25b_worksheet.txt. Upload it in Harvey before the first Week 13 class.', 'export message names Harvey');
  for (let k = 0; k < n; k++) if (k !== 2) ok(new RegExp('v' + k + '(\\s|$)').test(file), 'export holds box ' + k);
  const p2 = await ctx.newPage();
  /** Load the page in p2 until it sees the stored worksheet text want (a store from another page or written just before a
      navigation reaches the new document late in Chromium: a test-harness race, not the page); false if it never does. */
  const loadSeeing = async function (want) {
    for (let r = 0; r < 25; r++) { await p2.goto(URL_); if (await p2.evaluate(function (w) { const s = localStorage.getItem('ece2003-C25b-worksheet'); return w === null ? s !== null && /"v0"/.test(s) : s === w; }, want)) return true; await p2.waitForTimeout(200); }
    return false;
  };
  ok(await loadSeeing(null), 'worksheet store reached the second page');
  ok(await p2.evaluate(function () { return Array.prototype.every.call(document.querySelectorAll('#experiments [data-k]'), function (e, k) { return e.value === (e.type === 'date' ? '2026-12-29' : 'v' + k); }); }), 'worksheet restored');
  for (const bad of ['{', '[1]', '{"nope":"x"}', '{"e1":3}', '{"date":"soon"}', '{"constructor":"x"}']) {
    await p2.evaluate(function (s) { localStorage.setItem('ece2003-C25b-worksheet', s); }, bad);
    ok(await loadSeeing(bad), 'bad store reached the page ' + bad);   /* a fresh load each time: a reload may restore the boxes from form history */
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
  ok(/\n {2}Version: v1\.1\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(/C25b_Solving_the_First_Order_Differential_Equation_v1\.1\.0\.html$/.test(FILE), 'file name version');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  if (DRAFT) warns.push('draft build: the ' + N_CLIPS + ' clips are not recorded yet; clip count, voice line and both narration runs skipped');
  else { ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'forty-one embedded clips'); ok(/en-GB-LibbyNeural, rate -4 %/.test(html), 'header names the voice'); }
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
    for (const c of [[0, -10, 6, 4, 0.25], [0, -5, 12, -8, 0.2], [1, -4, 10, -15, 0.25], [2, -5, 3, -2, 0.2], [3, -10, 2, -2, 0.5], [0, -5, 12, 0, 0.6], [2, -5, 0, 1, 0.2], [2, -5, 3, -3, 0.2],
      [0, -15, 15, 20, 0], [1, -15, -5, -20, 1], [3, -1, 15, 20, 1], [0, -2.5, 12, 8, 0], [0, -10, 12, 8, 0], [1, -1, -5, 20, 0.05]]) {
      await labCheck(page, c[0], c[1], c[2], c[3], c[4], tag);
      (await page.evaluate(svgBounds, '#lab')).forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC])).overlap.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
      (await page.evaluate(figAudit, ['#lab', LABEL_INSET])).onLine.forEach(function (q) { ok(false, tag + ' lab ' + c + ' ' + q); });
    }
    if (theme === 'light' && vw.w === 1366) {
      for (let c = 0; c < 4; c++) for (let k = 0; k <= 28; k++) await labCheck(page, c, -15 + k / 2, LABC[c].xf, LABC[c].x0 - LABC[c].xf, 0.3, tag);
      for (let k = -20; k <= 20; k++) await labCheck(page, 0, -5, 12, k, Math.round(k + 20) / 40 - ((k + 20) % 2) / 40, tag);
      const rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
      for (let j = 0; j < SWEEP_N; j++) await labCheck(page, rnd(0, 3), rnd(-30, -2) / 2, rnd(-10, 30) / 2, rnd(-40, 40) / 2, rnd(0, 20) / 20, tag + ' random');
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
