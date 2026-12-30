/* Developer test of C15 Thévenin and Norton Equivalent Circuits v1.1.0 (shell v07 as of 0.7.1, circuit core v3). Not acceptance.
   Usage: node tests/c15_page_test.js <absolute path to the built C15 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed, the caption the stage's note word for word, no charge dots)
   with no clipped box, no SVG text outside its figure, no overlapping SVG labels, text contrast ≥ 4.5:1 (SVG text
   measured against the shape under it or the page), no label on an arrow (shaft or head), a curve or a dashed line, and
   every figure line in the colour and width it should have (getComputedStyle: bright primaries or the ink, never a pale
   grey). Then: the version in four places, the model text and button, the predict button, no Freeze dots button (the
   page has no dots), the summary (What we determined, nine points visible, one equation per line, key equations one per
   line, the Previous link to C14 v1.1.0 in the Week 4 folder, the Next link to C16 v1.1.0 in the same folder), the terminals a
   and b labelled, the opening's timeline left to right, the colours (voltages blue, currents red, powers green, terminals
   and results orange; slide 6's power bars green), ℧ for the gain and no S or siemens unit (Siemens the company, in the
   opening, is allowed), "mhos" in the narration, slide 2's three types each with its numbered process and slides 3 to 5
   named by type with steps numbered to match, every number on slides 3 to 6 against hand solutions (slide 3 by a nodal
   solve of the whole circuit open and shorted and R_Th with the sources off; slide 4 by KCL with the dependent source,
   open and shorted; slide 5 by a test source with KCL and KVL; slide 6's load table, bar heights at 7 px per W and the
   power peak), the lab (defaults; every slider swept over its range; a random sweep of 200 settings against a hand
   solution written for this test: the readouts, the live line (three equations, one per line) and the theorem's
   identities: the original circuit and its equivalent give the same load current, KCL at node 1 holds, the load point lies
   on the terminal line v = V_Th − R_Th i, the power is i²R_L; on the page's printed numbers within their rounding), the
   experiments' numbers in the lab, the exit ticket (5, 0.5, 3, 4.4), the worksheet (stored, restored in a fresh context,
   5 bad stores refused with their reason, Export's file), theme, chips. Narration: no note ends on a comma or colon; no
   spoken text voices a subscripted symbol ("V oc", "R th", "v x", "sub"); every player played through with stand-in
   clips of 2 s and 9 s on a fake clock, and once more with the real clips in real time: each stage changes only after its
   own clip's ended event and its 7.5 s stage time, and every real clip plays to its end. With a screenshot folder, saves
   the header and every section at its last stage in both views at 1366×768 and at 125 %. Prints one line per failure and
   a summary. With NO_REAL_CLIPS set, the real-clip play-through is left out. Numbers are compared with a tolerance where
   a rounding at an exact half could go either way. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const VERSION = 'v1.1.0';
const TITLE = 'Thévenin and Norton Equivalent Circuits';
const PREV_HREF = '../Week_04/C14_Source_Transformation_v1.1.0.html';   /* published with this lecture */
const NEXT_HREF = 'C16_Thevenin_and_Norton_Harder_Cases_v1.1.0.html';  /* C16, published with this version */
const SRC = path.join(__dirname, '..');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'C15_TheveninNorton', 'notes.json'), 'utf8')).slides;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* text on text: px sideways, fraction of the smaller box up and down */
const LABEL_INSET = 1;                       /* px: a label box is shrunk by this before it is tested against lines */
const SWEEP_N = 200;                         /* random lab settings */
const STAGE_WAIT = 550;                      /* ms: a staged part fades in over 450 ms; audit once it has */
const STAGE_MS = 7500;                       /* ms: the shell's stage time */
const FAKE_CLIP = [2000, 9000];              /* ms: stand-in clip lengths, alternating (shorter and longer than a stage) */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 5], ['s2', 'types', 4], ['s3', 'type-1', 5], ['s4', 'type-2', 5], ['s5', 'type-3', 5], ['s6', 'loads', 5]];
const N_CLIPS = 33;
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
/* Figure colours as the page sets them (rgb). */
/** A note as the caption shows it: x_ab and x_{ab} drawn as x with subscript ab (SH-PPR-002), so its text has no underscore. */
function shownNote(t) { return t.replace(/([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g, function (m, x, b, c) { return x + (b || c); }); }
const BRIGHT = { light: ['rgb(0, 56, 255)', 'rgb(224, 0, 18)', 'rgb(0, 164, 60)', 'rgb(230, 92, 0)'],
  dark: ['rgb(77, 148, 255)', 'rgb(255, 61, 61)', 'rgb(31, 224, 90)', 'rgb(255, 163, 26)'] };
const BLUE = { light: 'rgb(0, 56, 255)', dark: 'rgb(77, 148, 255)' };
const GREEN = { light: 'rgb(0, 164, 60)', dark: 'rgb(31, 224, 90)' };          /* --c-in, figure fills */
const ORANGE_TEXT = { light: 'rgb(176, 70, 0)', dark: 'rgb(255, 163, 26)' };   /* --x-out */
const RED_TEXT = { light: 'rgb(196, 0, 15)', dark: 'rgb(255, 107, 107)' };     /* --x-cur */
const GREEN_TEXT = { light: 'rgb(0, 122, 53)', dark: 'rgb(31, 224, 90)' };     /* --x-in */
const INK = { light: 'rgb(17, 20, 24)', dark: 'rgb(238, 241, 244)' }, INK2 = { light: 'rgb(43, 52, 64)', dark: 'rgb(208, 215, 222)' };
const WIRE = { light: 'rgb(27, 31, 36)', dark: 'rgb(223, 228, 234)' };
/* Slide 6's bars: base y 246, 7 px per W. */
const BARS = { base: 246, pxW: 7 };
const fails = [];
const warns = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** x to d decimals with a true minus (no "−0"). */
function nd(x, d) { let s = x.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** The lab's readout: one decimal from 10 up, two below, the size judged after rounding to two decimals. */
function fx(x) { return nd(x, Math.abs(+x.toFixed(2)) >= 10 ? 1 : 2); }
/** Whether readout s is x shown at d decimals (default: the lab's fx), allowing either rounding at an exact half. */
function shows(s, x, d) {
  const dd = d === undefined ? (Math.abs(+x.toFixed(2)) >= 10 ? 1 : 2) : d, q = Math.pow(10, -dd), f = function (y) { return nd(y, dd); };
  return s === f(x) || s === f(x + 1e-9 * Math.max(1, Math.abs(x))) || s === f(x - 1e-9 * Math.max(1, Math.abs(x))) || Math.abs(+s.replace('−', '-') - x) <= q / 2 + 1e-12;
}
/** Whether two numbers agree to a relative 1e-9. */
function near(x, y) { return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y)); }
/** Two resistances in parallel (Ω). */
function par(a, b) { return a * b / (a + b); }
/** Two linear equations a11 x + a12 y = r1, a21 x + a22 y = r2 by Cramer's rule: [x, y]. */
function solve2(a11, a12, a21, a22, r1, r2) { const d = a11 * a22 - a12 * a21; return [(r1 * a22 - a12 * r2) / d, (a11 * r2 - r1 * a21) / d]; }
/** Slide 3's circuit by a nodal solve (written for this test): V (V) through 6 Ω to node 1, 3 Ω from node 1 down, I (A) into
    x, 6 Ω from node 1 to a, RL (Ω) across a–b (Infinity for open). Returns [v_1, v_a]. */
function type1(V, I, RL) { const gL = isFinite(RL) ? 1 / RL : 0; return solve2(1 / 6 + 1 / 3 + 1 / 6, -1 / 6, -1 / 6, 1 / 6 + gL, V / 6 + I, 0); }
/** The lab by hand: the original circuit's load i, v, P (nodal solve), the equivalent's V_Th, R_Th and load i, v, P, the
    readouts and the three lines of the live line. */
function labHand(V, I, RL) {
  const va = type1(V, I, RL)[1], i1 = va / RL, VT = type1(V, I, Infinity)[1], RT = par(6, 3) + 6, i2 = VT / (RT + RL);
  const o = { i: i1, v: i1 * RL, P: i1 * i1 * RL }, e = { i: i2, v: i2 * RL, P: i2 * i2 * RL };
  return { o: o, e: e, VT: VT, RT: RT,
    li: ['load: i = ' + fx(o.i) + ' A', 'load: i = ' + fx(e.i) + ' A'], lv: ['load: v = ' + fx(o.v) + ' V', 'load: v = ' + fx(e.v) + ' V'], lp: ['load power: ' + fx(o.P) + ' W', 'load power: ' + fx(e.P) + ' W'],
    eq: ['VTh = (' + V + '/6 + ' + I + ') × (6 ∥ 3) = ' + fx(VT) + ' V', 'RTh = 2 + 6 = 8 Ω', 'iL = ' + fx(VT) + '/(8 + ' + RL + ') = ' + fx(i2) + ' A'] };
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
/** The visible SVG texts of a figure and their fill: [text, fill]. */
function textsRead(sel) {
  return Array.prototype.filter.call(document.querySelectorAll(sel + ' text'), function (t) {
    for (let e = t; e && e.nodeType === 1; e = e.parentElement) if (e.classList.contains('off') || e.classList.contains('away')) return false;
    return true;
  }).map(function (t) { return [t.textContent.replace(/\u200b/g, '').trim(), getComputedStyle(t).fill]; });
}


/** The colours in one more theme (dark, 1366): voltages blue, currents red, powers green, terminals and results orange. */
async function colourChecks(page, tag, theme) {
  /** Each [text, colour] of want is shown in that colour (at least once, every time it is shown). */
  const colours = function (t, want, where) {
    want.forEach(function (w) {
      const hits = t.filter(function (q) { return q[0] === w[0]; });
      ok(hits.length >= 1 && hits.every(function (q) { return q[1] === w[1][theme]; }), tag + ' ' + where + ': "' + w[0] + '" in ' + w[1][theme] + ' ' + JSON.stringify(hits));
    });
  };
  await goStage(page, 's1', 1);
  colours(await page.evaluate(textsRead, '#ls1'), [['i', RED_TEXT], ['v', BLUE], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT], ['Voc', BLUE], ['Isc', RED_TEXT], ['linear: by superposition, v = Voc − RTh i', BLUE]], 'slide 1 stage 2');
  await goStage(page, 's1', 3);
  colours(await page.evaluate(textsRead, '#ls1'), [['Norton: IN = Isc in parallel with RTh', RED_TEXT], ['IN', RED_TEXT]], 'slide 1 stage 4');
  await goStage(page, 's2', 2);
  colours(await page.evaluate(textsRead, '#lsT'), [['1. test source at a–b', RED_TEXT], ['2. find the other v or i', BLUE]], 'slide 2 stage 3');
  await goStage(page, 's3', 2);
  colours(await page.evaluate(textsRead, '#ls2'), [['Voc = v1 = 16 V', BLUE], ['Isc = 16/(2 + 6) = 2 A = IN', RED_TEXT], ['2 A', RED_TEXT], ['a', ORANGE_TEXT], ['b', ORANGE_TEXT]], 'slide 3 stage 3');
  await goStage(page, 's4', 2);
  colours(await page.evaluate(textsRead, '#ls4'), [['v1 = 12 V = Voc', BLUE], ['Isc = 6/2 = 3 A', RED_TEXT], ['0.5ix', RED_TEXT], ['ix', RED_TEXT]], 'slide 4 stage 3');
  await goStage(page, 's5', 2);
  colours(await page.evaluate(textsRead, '#ls5'), [['vab = 3 V', BLUE], ['vab', BLUE], ['1 A', RED_TEXT], ['0.25vab', RED_TEXT]], 'slide 5 stage 3');
  await goStage(page, 's6', 3);
  colours(await page.evaluate(textsRead, '#ls3'), [['load power PL = vL iL', GREEN_TEXT], ['peaks at RL = RTh = 8 Ω: 8 W, the matched load', GREEN_TEXT], ['iL', RED_TEXT]], 'slide 6 stage 4');
  ok(await page.evaluate(function (g) { const b = document.querySelectorAll('#ls3 rect.bar-g, #ls3 rect.bar-g2'); return b.length === 5 && Array.prototype.every.call(b, function (r) { return getComputedStyle(r).fill === g; }); }, GREEN[theme]), tag + ' slide 6: the power bars green');
  colours(await page.evaluate(textsRead, '#lslab'), [['load: i = 1.00 A', RED_TEXT], ['load: v = 8.00 V', BLUE], ['load power: 8.00 W', GREEN_TEXT], ['36 V', BLUE], ['2 A', RED_TEXT], ['16.0 V', BLUE]], 'lab');
}

/** Model and buttons, summary, units, figures and numbers against hand solutions, the lab sweep, exit ticket, worksheet,
    chips (light, 1366). */
async function deepChecks(page, ctx, tag) {
  const model = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#model p'), function (p) { return p.textContent; }); });
  ok(model.length === 3 && model[0] === 'Ideal, linear, lumped elements, DC steady state. Terminal current i leaves terminal a; v is measured from a to b. Derivations use KCL at one node with Ohm\'s law, KVL, source transformation (C14) and superposition (C13); node-voltage analysis comes later. A dependent current source controlled by a voltage has its gain in mhos (℧).', 'model text (the page\'s): ' + model[0]);
  ok(/schematic/.test(model[1]) && /terminal line is a sketch, not to scale/.test(model[1]) && /7 px per W/.test(model[1])
    && /Vs from 0 to 72 V in 1 V steps, Is from 0 to 6 A in 0\.5 A steps, RL from 1 to 40 Ω in 1 Ω steps/.test(model[1]) && /two decimals below 10 and one decimal from 10 up/.test(model[1]) && /computed before rounding/.test(model[1]), 'model text (the build\'s disclosures): ' + model[1]);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden && document.getElementById('preBtn').getAttribute('aria-expanded') === 'true' && /^1 A\. 16 V over 2 A gives RTh = 8 Ω, and 16\/\(8 \+ 8\) = 1 A\./.test(a.textContent); }), 'predict button');
  ok(near(16 / 2, 8) && near(16 / (8 + 8), 1), 'predict by hand: R_Th = 8 Ω, 1 A');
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
    /** The lines of a list item: its text split at each <br>. */
    const lines = function (e) { const out = ['']; e.childNodes.forEach(function (n) { if (n.nodeName === 'BR') out.push(''); else out[out.length - 1] += n.textContent; }); return out; };
    return { h3: Array.prototype.map.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent; }), n: li.length,
      vis: Array.prototype.every.call(li, function (e) { return getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 10; }),
      lines: Array.prototype.map.call(li, lines),
      heads: Array.prototype.map.call(li, function (e) { return e.querySelector('b').textContent; }),
      keq: Array.prototype.map.call(tab.rows, function (r) { return r.cells[0].querySelectorAll('math').length + ':' + r.cells[0].textContent.replace(/\s+/g, '') + '|' + r.cells[1].textContent; }),
      links: Array.prototype.map.call(a, function (x) { return [x.getAttribute('href'), x.textContent, x.parentNode.textContent]; }), text: document.getElementById('summary').textContent,
      nav: Array.prototype.map.call(document.querySelectorAll('nav a'), function (x) { return !!document.querySelector(x.getAttribute('href')); }) };
  });
  const eqs = function (s) { return (s.match(/=/g) || []).length; };
  const oneEach = sum.lines.every(function (ls) { return ls.every(function (s) { return eqs(s) <= 1; }); });
  ok(sum.h3[0] === 'What we determined' && sum.n === 9 && sum.vis && oneEach, 'summary: What we determined, nine points visible, one equation per line ' + JSON.stringify([sum.h3, sum.n, sum.lines]));
  ok(sum.heads.join('|') === 'The theorem:|Thévenin:|Norton:|Three numbers:|A process for each circuit type:|Type 1, independent sources only:|Type 2, independent and dependent sources:|Type 3, dependent sources only:|Loads:', 'summary points in the page\'s order ' + sum.heads.join('|'));
  ok(sum.keq.join(' ; ') === '1:v=Voc−RThi|slide 1 ; 1:VTh=Voc|slide 1 ; 1:IN=Isc|slide 1 ; 1:RTh=VocIsc|slide 4 ; 1:iL=VThRTh+RL|slide 6', 'summary key equations, one per line: ' + sum.keq.join(' ; '));
  ok(sum.links.length === 2 && sum.links[0][0] === PREV_HREF && sum.links[0][1] === 'the source transformation lecture' && /^Previous: /.test(sum.links[0][2]), 'summary Previous link to C14 v1.1.0 in the Week 4 folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), PREV_HREF))) warns.push('summary Previous link ' + PREV_HREF + ' does not resolve to a file yet (C14 v1.1.0 is published with this lecture)');
  ok(/Next in Week 5: C16 Thévenin and Norton: Harder Cases\./.test(sum.text) && sum.links[1] && sum.links[1][0] === NEXT_HREF && sum.links[1][1] === 'C16 Thévenin and Norton: Harder Cases' && /^Next in Week 5: /.test(sum.links[1][2]), 'summary Next link to C16 v1.1.0 in the same folder ' + JSON.stringify(sum.links));
  if (!fs.existsSync(path.resolve(path.dirname(FILE), NEXT_HREF))) warns.push('summary Next link ' + NEXT_HREF + ' does not resolve to a file yet');
  ok(sum.nav.length === 11 && sum.nav.every(Boolean), 'every section link has its section ' + sum.nav);
  const ph = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('section, header, #model, .pre'), function (e) { return e.textContent; }).join(' ').replace(/[\s\u200b]+/g, ' '); });
  const allNotes = NOTES.map(function (n) { return n.join(' '); }).join(' ');
  const noCo = function (s) { return s.replace(/Hans Mayer at Siemens/g, ''); };   /* Siemens the company, not the unit */
  ok(!/siemens|\d ?S\b|\bS\)/i.test(noCo(ph) + noCo(allNotes)) && (ph.match(/℧/g) || []).length >= 2 && /\bmhos\b/.test(allNotes) && !/℧/.test(allNotes), 'gain in ℧ on screen and "mhos" in the narration; no S or siemens unit (' + (ph.match(/℧/g) || []).length + ' ℧)');
  ok(!/∠/.test(ph), 'no AC on the page (no current phase to state)');
  ok(await page.evaluate(function () { return !document.querySelector('.wv'); }), 'no time waves on the page');
  /* The opening's timeline runs left to right: years increase with x. */
  const tl = await page.evaluate(function () { return Array.prototype.filter.call(document.querySelectorAll('#opsvg text'), function (t) { return /^1[89]\d\d$/.test(t.textContent.trim()); }).map(function (t) { return [+t.textContent, +t.getAttribute('x')]; }); });
  ok(tl.length === 3 && tl.every(function (q, k) { return !k || (q[0] > tl[k - 1][0] && q[1] > tl[k - 1][1]); }), 'opening timeline: time runs left to right ' + JSON.stringify(tl));
  /* Terminals a and b named on every two-terminal figure. */
  const terms = await page.evaluate(function () {
    return ['opsvg', 'ls1', 'ls2', 'ls4', 'ls5', 'ls3', 'lslab'].map(function (id) { return [id, Array.prototype.filter.call(document.querySelectorAll('#' + id + ' text'), function (e) { return /^[ab]$/.test(e.textContent.trim()); }).map(function (e) { return e.textContent.trim(); }).sort().join(',')]; });
  });
  ok(JSON.stringify(terms) === JSON.stringify([['opsvg', 'a,a,b,b'], ['ls1', 'a,b'], ['ls2', 'a,a,a,a,a,a,b,b,b,b,b,b'], ['ls4', 'a,a,a,a,a,b,b,b,b,b'], ['ls5', 'a,a,b,b'], ['ls3', 'a,b'], ['lslab', 'a,a,b,b']]), 'terminals a and b named on every two-terminal figure ' + JSON.stringify(terms));
  const tx = async function (id) { return page.evaluate(function (i) { return document.getElementById(i).textContent.replace(/\u200b/g, '').replace(/\s+/g, ' '); }, id); };
  const allOn = function (p, list, what) { const miss = list.filter(function (s) { return p.indexOf(s) < 0; }); ok(!miss.length, what + ' numbers on the page, missing: ' + JSON.stringify(miss)); };
  /* Slide 1: the terminal line joins the V_oc and I_sc points and falls (slope −R_Th). */
  const gr = await page.evaluate(function () {
    const c = Array.prototype.map.call(document.querySelectorAll('#ls1 circle.fink'), function (e) { return [+e.getAttribute('cx'), +e.getAttribute('cy'), +e.getAttribute('r')]; }).filter(function (q) { return q[2] >= 7; });
    const e = document.querySelector('#ls1 line.s-blue'); return { c: c, l: [+e.getAttribute('x1'), +e.getAttribute('y1'), +e.getAttribute('x2'), +e.getAttribute('y2')] };
  });
  ok(gr.c.length === 2 && near(gr.l[0], gr.c[0][0]) && near(gr.l[1], gr.c[0][1]) && near(gr.l[2], gr.c[1][0]) && near(gr.l[3], gr.c[1][1]) && gr.l[3] > gr.l[1] && gr.l[2] > gr.l[0], 'slide 1: the terminal line joins V_oc and I_sc and falls ' + JSON.stringify(gr));
  allOn(await tx('slide-1'), ['linear: by superposition, v = Voc − RTh i', 'Thévenin: VTh = Voc in series with RTh', 'Norton: IN = Isc in parallel with RTh', 'three numbers: Voc, Isc, RTh, linked by Voc = RTh Isc'], 'slide 1');
  /* Slide 2: three types, each with its numbered process; slides 3 to 5 named by type with steps numbered to match. */
  allOn(await tx('types'), ['Type 1', 'independent only', '1. Voc: open a–b', '2. Isc: short a–b', '3. RTh: sources off', 'Type 2', 'independent + dependent', '3. RTh = Voc/Isc', 'dependent sources stay on', 'Type 3', 'dependent only', '1. test source at a–b', '2. find the other v or i', '3. RTh = vtest/itest', 'first name the type, then follow its process'], 'slide 2');
  const heads = await page.evaluate(function () { return ['type-1', 'type-2', 'type-3'].map(function (id) { return document.querySelector('#' + id + ' h2').textContent; }); });
  ok(heads.join('|') === 'Type 1: independent sources only|Type 2: independent and dependent sources|Type 3: dependent sources only', 'slides 3 to 5 titled by type ' + heads.join('|'));
  /* Slide 3 by hand: a nodal solve of the whole circuit, open and shorted; R_Th with the sources off. */
  const o3 = type1(36, 2, Infinity), s3 = type1(36, 2, 1e-12), isc3 = s3[1] / 1e-12, r3 = par(6, 3) + 6;
  ok(near(o3[0], 16) && near(o3[1], 16) && Math.abs(isc3 - 2) < 1e-6 && near(r3, 8) && Math.abs(o3[1] / isc3 - r3) < 1e-6 && near(36 / 6 + 2, 8) && near(par(6, 3), 2), 'slide 3 by hand: V_oc = 16 V, I_sc = 2 A, R_Th = 8 Ω = V_oc/I_sc');
  allOn(await tx('type-1'), ['Step 1, Voc: 36 V, 6 Ω → 6 A ∥ 6 Ω', '6 A + 2 A = 8 A', 'into 6 ∥ 3 = 2 Ω', 'v1 = 8 × 2 = 16 V; a–b open,', 'Voc = v1 = 16 V', 'Step 2, Isc: short a–b;', 'Isc = 16/(2 + 6) = 2 A = IN', 'Step 3, RTh: 36 V short, 2 A open:', '6 ∥ 3 + 6 = 8 Ω', 'check: Voc/Isc = 16/2 = 8 Ω ✓', 'Thévenin: 16 V with 8 Ω. Norton: 2 A with 8 Ω'], 'slide 3');
  /* Slide 4 by hand: unknowns v_1, i_x; v_1 + 6 i_x = 24; KCL at node 1 1.5 i_x = v_1/4 (+ v_1/2 shorted). */
  const o4 = solve2(1, 6, -1 / 4, 1.5, 24, 0), s4 = solve2(1, 6, -1 / 4 - 1 / 2, 1.5, 24, 0);
  ok(near(o4[0], 12) && near(s4[0], 6) && near(s4[0] / 2, 3) && near(o4[0] / (s4[0] / 2), 4) && near(par(6, 4) + 2, 4.4), 'slide 4 by hand: V_oc = 12 V, v_1 = 6 V shorted, I_sc = 3 A, R_Th = 4 Ω, the wrong 4.4 Ω');
  allOn(await tx('type-2'), ['ix + 0.5ix = v1/4', 'ix = (24 − v1)/6, so', '(24 − v1)/4 = v1/4', 'v1 = 12 V = Voc', '1.5ix = v1/4 + v1/2', 'v1 = 6 V', 'Isc = 6/2 = 3 A', 'Step 3: RTh = Voc/Isc = 12/3 = 4 Ω', 'not 6 ∥ 4 + 2 = 4.4 Ω', 'Thévenin: 12 V with 4 Ω. Norton: 3 A with 4 Ω'], 'slide 4');
  /* Slide 5 by hand: KCL at node 1 v_1/4 + 0.25 v_ab = 1; KVL v_ab − v_1 = 2. */
  const t5 = solve2(1 / 4, 0.25, -1, 1, 1, 2);
  ok(near(t5[0], 1) && near(t5[1], 3) && near(t5[1] / 1, 3) && near(2 + 4, 6), 'slide 5 by hand: v_1 = 1 V, v_ab = 3 V, R_Th = 3 Ω, the wrong 6 Ω');
  allOn(await tx('type-3'), ['KCL at node 1: 1 = v1/4 + 0.25vab', 'KVL: vab = 2 × 1 + v1', '1 = 0.5v1 + 0.5:', 'v1 = 1 V', 'vab = 3 V', 'Step 3: RTh = 3 V/1 A = 3 Ω', 'not 2 + 4 = 6 Ω', 'gain 0.25 ℧'], 'slide 5');
  /* Slide 5's test current flows from a into x (the arrow on the 2 Ω points left, toward x). */
  ok(await page.evaluate(function () { const l = Array.prototype.find.call(document.querySelectorAll('#ls5 line.s-cur'), function (e) { return e.getAttribute('y1') === '74.0'; }); return !!l && +l.getAttribute('x2') < +l.getAttribute('x1'); }), 'slide 5: the 1 A arrow points from a to node 1');
  /* Slide 6 by hand: the table, the bars and the peak. */
  const rows6 = await page.evaluate(function () {
    const t = Array.prototype.map.call(document.querySelectorAll('#ls3 g.st text'), function (e) { return [e.textContent.trim(), +e.getAttribute('x'), +e.getAttribute('y')]; });
    const bars = Array.prototype.map.call(document.querySelectorAll('#ls3 rect.bar-g, #ls3 rect.bar-g2'), function (r) { return [+r.getAttribute('y'), +r.getAttribute('height'), r.getAttribute('class')]; });
    return { t: t, bars: bars };
  });
  const RLs = [2, 4, 8, 12, 24];
  RLs.forEach(function (RL, k) {
    const i = 16 / (8 + RL), v = i * RL, P = v * i, y = 70 + 24 * k;
    const at = function (x) { const c = rows6.t.find(function (q) { return q[1] === x && q[2] === y; }); return c ? c[0] : null; };
    ok(at(420) === String(RL) && at(490) === i.toFixed(2) && at(560) === v.toFixed(2) && at(630) === P.toFixed(2), 'slide 6 row ' + RL + ' Ω by hand: ' + [i, v, P].map(function (q) { return q.toFixed(2); }) + ' on the page ' + [at(420), at(490), at(560), at(630)]);
    const b = rows6.bars[k];
    ok(!!b && Math.abs(b[1] - P * BARS.pxW) <= 0.05 && Math.abs(b[0] + b[1] - BARS.base) <= 0.05 && (b[2] === 'bar-g') === (RL === 8), 'slide 6 bar ' + RL + ' Ω: ' + (P * BARS.pxW).toFixed(1) + ' px on y = ' + BARS.base + ', the peak bar marked ' + JSON.stringify(b));
  });
  let best = 1;
  for (let k = 100; k <= 4000; k++) { const R = k / 100; if (16 * 16 * R / Math.pow(8 + R, 2) > 16 * 16 * best / Math.pow(8 + best, 2)) best = R; }
  ok(near(best, 8) && near(16 * 16 / (4 * 8), 8), 'slide 6 by hand: the power peaks at R_L = 8 Ω, 8 W (search 1 to 40 Ω)');
  allOn(await tx('loads'), ['one division per load: iL = VTh/(RTh + RL)', 'then vL = iL RL', 'peaks at RL = RTh = 8 Ω: 8 W, the matched load'], 'slide 6');
  /* Lab: defaults, the page's experiments, random sweep. */
  await labSet(page, 36, 2, 8);
  const L0 = await labRead(page);
  ok(L0.eq.join(' | ') === 'VTh = (36/6 + 2) × (6 ∥ 3) = 16.0 V | RTh = 2 + 6 = 8 Ω | iL = 16.0/(8 + 8) = 1.00 A' && L0.li.join() === 'load: i = 1.00 A,load: i = 1.00 A' && L0.lv.join() === 'load: v = 8.00 V,load: v = 8.00 V'
    && L0.lp.join() === 'load power: 8.00 W,load power: 8.00 W' && L0.ltV === '16.0 V' && L0.ltR === '8.00 Ω', 'lab defaults ' + JSON.stringify(L0));
  ok(await page.evaluate(function () { const s = function (id) { const e = document.getElementById(id); return [e.min, e.max, e.step, e.value].join(','); }; return s('Vs') === '0,72,1,36' && s('Is') === '0,6,0.5,2' && s('RL') === '1,40,1,8'; }), 'lab sliders: V_s 0–72 V in 1 V steps, I_s 0–6 A in 0.5 A steps, R_L 1–40 Ω in 1 Ω steps');
  const e1 = await labCheck(page, 36, 2, 8, tag + ' experiment 1', true);
  ok(e1.li[0] === 'load: i = 1.00 A' && e1.li[1] === 'load: i = 1.00 A' && e1.lv[0] === 'load: v = 8.00 V', 'experiment 1 in the lab: 1 A and 8 V both ways ' + JSON.stringify([e1.li, e1.lv]));
  let peak = [0, 0];
  for (let RL = 1; RL <= 40; RL++) { const r = await labCheck(page, 36, 2, RL, tag + ' experiment 2', false); const P = +r.lp[1].replace(/^load power: | W$/g, ''); if (P > peak[1]) peak = [RL, P]; }
  ok(peak[0] === 8 && peak[1] === 8, 'experiment 2 in the lab: the printed load power peaks at 8 Ω, 8 W ' + peak);
  const e3 = await labCheck(page, 72, 2, 8, tag + ' experiment 3', true);
  ok(e3.ltV === '28.0 V' && e3.ltR === '8.00 Ω' && e3.eq[0] === 'VTh = (72/6 + 2) × (6 ∥ 3) = 28.0 V', 'experiment 3 in the lab: V_Th = 28 V, R_Th stays 8 Ω ' + JSON.stringify(e3.eq));
  const e4 = await labCheck(page, 24, 1, 4, tag + ' experiment 4', true);
  ok(e4.ltV === '10.0 V' && e4.eq[2] === 'iL = 10.0/(8 + 4) = 0.83 A' && e4.li[0] === 'load: i = 0.83 A', 'experiment 4 in the lab: V_Th = 10 V, i_L = 0.83 A ' + JSON.stringify(e4.eq));
  allOn(await tx('experiments'), ['Both give 1 A and 8 V.', 'At RL = 8 Ω = RTh, with 8 W.', 'VTh = (72/6 + 2) × 2 = 28 V; RTh stays 8 Ω, because the resistance is found with the sources off.', 'VTh = (24/6 + 1) × 2 = 10 V; iL = 10/(8 + 4) = 0.83 A.'], 'experiments\' answers');
  let seed = 29;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP_N; n++) {
    const V = Math.floor(rnd() * 73), I = Math.floor(rnd() * 13) / 2, RL = 1 + Math.floor(rnd() * 40);
    await labSweep(page, V, I, RL, tag + ' sweep', n % 20 === 0);
  }
  await labSet(page, 36, 2, 8);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; }), Array.prototype.map.call(ins, function (i) { return i.dataset.ans; })]; };
    return [set(['5', '0.5', '3', '4.4']), set(['5.05', '0.52', '−3', '4.4']), set(['abc', '', 'x', '1e']), set(['1', '2', '4', '6'])];
  });
  ok(near(10 / 2, 5) && near(16 / (8 + 24), 0.5) && near(12 / 4, 3) && near(par(6, 4) + 2, 4.4), 'exit answers by hand: 5 Ω, 0.5 A, 3 A, 4.4 Ω');
  ok(ex[0][2].join(',') === '5,0.5,3,4.4' && ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit answers 5, 0.5, 3, 4.4 all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '2 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][1] === ' ✗ try again (slide 6)' && ex[1][1][2] === ' ✗ try again (slide 1)' && ex[1][1][3] === ' ✓', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1].every(function (m) { return m === ' ✗ enter a number'; }), 'exit refusals ' + JSON.stringify(ex[2]));
  ok(ex[3][1].join('|') === ' ✗ try again (slide 1)| ✗ try again (slide 6)| ✗ try again (slide 1)| ✗ try again (slide 4)', 'exit slide references ' + JSON.stringify(ex[3]));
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
  }, { host: "yt", right: {"vth": 12, "rth": 5, "il": 1}, wrongs: [["vth", 10], ["vth", 2], ["rth", 11], ["rth", 2], ["rth", 7], ["il", 2.4], ["il", 1.71]], n: 2 });
  ok(ytr.btns.length === 2 && ytr.btns[0] === 'Check' && /^Hint/.test(ytr.btns[1]) && !ytr.btns.some(function (b) { return /solution/i.test(b); }), 'Your turn: Check and Hint only, no Show solution ' + JSON.stringify(ytr.btns));
  ok(/count as right/.test(ytr.tol), 'Your turn: tolerance stated ' + ytr.tol);
  ok(ytr.right[0].split('|').every(function (m) { return m === '✓ right'; }), 'Your turn: right answers accepted ' + JSON.stringify(ytr.right));
  ["1 A source also", "1 A source alone", "adds all three", "leaves out the 3", "short, not an open", "short-circuit current", "through R"].forEach(function (re, n) { ok(new RegExp(re).test(ytr.wrong[n][1]) && /✗ not yet/.test(ytr.wrong[n][0]), 'Your turn: mistake ' + (n + 1) + ' named ' + JSON.stringify(ytr.wrong[n])); });
  ok(ytr.hints === '2#true', 'Your turn: 2 hints, then the button stops ' + ytr.hints);
  ok(Object.keys({"vth": 12, "rth": 5, "il": 1}).every(function (k) { return !new RegExp('= ' + {"vth": 12, "rth": 5, "il": 1}[k] + ' ').test(ytr.hintText); }), 'Your turn: no hint gives an answer');
  /* Worksheet: store, restore, export, bad stores. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '03'); await page.fill('#wsd', '2026-12-23');
  await page.fill('[data-k="e1"]', 'i = 1 A and v = 8 V both ways');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C15-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"i = 1 A and v = 8 V both ways"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C15-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C15_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Thévenin and Norton Equivalent Circuits v1\.1\.0 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Both ways\ni = 1 A and v = 8 V both ways/.test(txt) && /Experiment 4: Predict, then check\n/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 220)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C15_worksheet.txt.', 'export status');
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C15-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|i = 1 A and v = 8 V both ways|2026-12-23|03', 'worksheet restored in a fresh context ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C15-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, repaired shell): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays; slide 3's chip 2 prints V with subscript oc. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 4' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
  const c2 = await page.evaluate(function () { const b = document.querySelectorAll('#s3-chips button')[1]; return [b.textContent, b.querySelector('sub') && b.querySelector('sub').textContent, b.getAttribute('aria-label')]; });
  ok(c2.join('|') === '2 Step 1: Voc|oc|Play stage 2: Step 1: V oc', 'slide 3 chip 2: V with subscript oc ' + JSON.stringify(c2));
}

/** Set the lab by its sliders. */
async function labSet(page, V, I, RL) {
  await page.evaluate(function (o) {
    [['Vs', o[0]], ['Is', o[1]], ['RL', o[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, I, RL]);
}
/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const g = function (id) { return document.getElementById(id); }, t = function (id) { return g(id).textContent; };
    return { eq: Array.prototype.map.call(g('liveeq').children, function (e) { return e.textContent; }), blocks: Array.prototype.map.call(g('liveeq').children, function (e) { return getComputedStyle(e).display; }),
      li: [t('li1'), t('li2')], lv: [t('lv1'), t('lv2')], lp: [t('lp1'), t('lp2')],
      loV: t('loV'), loI: t('loI'), ltV: t('ltV'), ltR: t('ltR'),
      out: ['vVs', 'vIs', 'vRL'].map(t), vt: ['Vs', 'Is', 'RL'].map(function (id) { return g(id).getAttribute('aria-valuetext'); }),
      val: ['Vs', 'Is', 'RL'].map(function (id) { return +g(id).value; }),
      label: g('lslab').getAttribute('aria-label'), subs: Array.prototype.map.call(g('liveeq').querySelectorAll('sub'), function (s) { return s.textContent; }).join('|') };
  });
}
/** The printed number of a readout ("label: 1.23 A"). */
function pv(s) { return +s.replace(/^[^:=]*[:=] /, '').replace(/^.*= /, '').replace(/ [VAWΩ]$/, '').replace('−', '-'); }
/** Half a unit in the last printed place of x (the lab's fx). */
function hp(x) { return Math.abs(x) >= 10 ? 0.05 : 0.005; }
/** Check one lab setting against the hand solution: readouts, live line, both circuits' values, slider readouts. */
async function labCheck(page, V, I, RL, tag, audits) {
  await labSet(page, V, I, RL);
  const L = await labRead(page), h = labHand(V, I, RL), where = tag + ' lab ' + V + ' V ' + I + ' A ' + RL + ' Ω';
  ok(L.eq.length === 3 && L.blocks.every(function (d) { return d === 'block'; }), where + ': live line, three equations one per line ' + JSON.stringify(L.blocks));
  const fits = L.eq.length === 3 && shows(L.eq[0].replace(/^.* = /, '').replace(' V', ''), h.VT) && L.eq[1] === h.eq[1] && shows(L.eq[2].replace(/^.* = /, '').replace(' A', ''), h.e.i)
    && L.eq[0].indexOf('VTh = (' + V + '/6 + ' + I + ') × (6 ∥ 3) = ') === 0 && L.eq[2].indexOf('iL = ') === 0;
  ok(L.eq.join('|') === h.eq.join('|') || fits, where + ': live line ' + JSON.stringify(L.eq) + ' vs ' + JSON.stringify(h.eq));
  ok(L.subs === 'Th|Th|L', where + ': live line subscripts ' + L.subs);
  const same = function (s, want, x) { return s === want || shows(s.replace(/^[^:]*: (v = |i = )?/, '').replace(/ [VAW]$/, ''), x); };
  ok(same(L.li[0], h.li[0], h.o.i) && same(L.li[1], h.li[1], h.e.i) && same(L.lv[0], h.lv[0], h.o.v) && same(L.lv[1], h.lv[1], h.e.v) && same(L.lp[0], h.lp[0], h.o.P) && same(L.lp[1], h.lp[1], h.e.P), where + ': the load, both ways ' + JSON.stringify([L.li, L.lv, L.lp]) + ' vs ' + [h.li, h.lv, h.lp]);
  ok(L.li[0] === L.li[1] && L.lv[0] === L.lv[1] && L.lp[0] === L.lp[1], where + ': the original circuit and its equivalent print the same load values ' + JSON.stringify([L.li, L.lv, L.lp]));
  ok(L.loV === V + ' V' && L.loI === I + ' A' && (L.ltV === fx(h.VT) + ' V' || shows(L.ltV.replace(' V', ''), h.VT)) && L.ltR === '8.00 Ω', where + ': the circuits\' values ' + [L.loV, L.loI, L.ltV, L.ltR]);
  ok(L.out.join('|') === [V + ' V', I + ' A', RL + ' Ω'].join('|') && L.vt.join('|') === [V + ' volts', I + ' amperes', RL + ' ohms'].join('|'), where + ': slider readouts ' + L.out + ' / ' + L.vt);
  ok(L.val.join('|') === [V, I, RL].join('|'), where + ': slider values ' + L.val);
  ok(L.label === 'Thévenin lab: the original circuit and its equivalent with the same load. ' + L.eq.join('; ') + '.', where + ': figure label ' + L.label);
  if (audits) {
    const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
    f.onLine.forEach(function (x) { ok(false, where + ': ' + x); });
    (await page.evaluate(svgBounds, '#lab')).forEach(function (x) { ok(false, where + ': ' + x); });
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    a.overlap.concat(a.contrast, a.clipped).forEach(function (x) { ok(false, where + ': ' + x); });
  }
  return L;
}
/** One random lab setting checked against the hand solution and the theorem's identities (by hand and on the printed
    numbers within their rounding). */
async function labSweep(page, V, I, RL, tag, audits) {
  const where = tag + ' ' + V + ' V ' + I + ' A ' + RL + ' Ω';
  const L = await labCheck(page, V, I, RL, tag, audits), h = labHand(V, I, RL), x = type1(V, I, RL);
  /* by hand */
  ok(near(h.o.i, h.e.i) && near(h.o.v, h.e.v), where + ': the original circuit and its equivalent give the same load current and voltage');
  ok(Math.abs((x[0] - V) / 6 + x[0] / 3 - I + (x[0] - x[1]) / 6) <= 1e-9 * Math.max(1, V, I) && Math.abs((x[0] - x[1]) / 6 - x[1] / RL) <= 1e-9 * Math.max(1, V, I), where + ': KCL at node 1 and at a hold in the original circuit');
  ok(Math.abs(h.VT - h.RT * h.e.i - h.e.v) <= 1e-9 * Math.max(1, h.VT), where + ': the load point lies on the terminal line v = V_Th − R_Th i');
  ok(near(h.e.P, h.e.i * h.e.i * RL) && h.e.P <= h.VT * h.VT / (4 * h.RT) + 1e-9, where + ': P = i²R_L, never above V_Th²/(4R_Th)');
  /* on the page's printed numbers */
  const v = pv(L.lv[1]), i = pv(L.li[1]), P = pv(L.lp[1]), VT = pv(L.eq[0]);
  ok(Math.abs(i * RL - v) <= hp(i) * RL + hp(v) + 1e-9, where + ': printed v = printed i × R_L within rounding ' + [v, i, RL]);
  ok(Math.abs(i * v - P) <= hp(i) * (v + hp(v)) + hp(v) * (i + hp(i)) + hp(P) + 1e-9, where + ': printed P = printed i × printed v within rounding ' + [P, i, v]);
  ok(Math.abs(VT - 8 * i - v) <= 8 * hp(i) + hp(v) + hp(VT) + 1e-9, where + ': printed load point on the terminal line v = V_Th − 8i ' + [VT, i, v]);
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
  ok(/\n {2}Version: v1\.1\.0\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /C15 · Thévenin and Norton Equivalent Circuits/.test(html) && /v1\.1\.0 — /.test(html), 'header comment version, owner line and the v1.1.0 changelog line');
  ok(/C15_Thevenin_and_Norton_v1\.1\.0\.html$/.test(FILE) && /\/Week_05\/[^/]+$/.test(FILE), 'file name version and week folder');
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/fonts\.googleapis|https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, 'thirty-three embedded clips');
  ok(/en-GB-LibbyNeural, rate -4 %/.test(html), 'header names the voice en-GB-LibbyNeural at −4 %');
  NOTES.forEach(function (seg, s) { seg.forEach(function (t, k) { ok(/[.!?]$/.test(t.trim()), 'note s' + (s + 1) + '_' + (k + 1) + ' ends on a full stop, not "' + t.slice(-1) + '"'); }); });
  ok(NOTES.map(function (n) { return n.length; }).join(',') === PLAYERS.map(function (p) { return p[2]; }).join(','), 'one note per stage');
  /* The spoken text of every clip (render_clips.py's rules): no subscripted symbol voiced; quantities said in words. */
  const said = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json, render_clips as r; print(json.dumps(r.clip_list("C15_TheveninNorton")))'], { cwd: SRC, encoding: 'utf8' }));
  const sv = Object.keys(said).map(function (k) { return said[k]; }).join(' ');
  ok(Object.keys(said).length === N_CLIPS && !/\b[VIR] ?(oc|sc|Th|th)\b|\b[VIR] (N|L)\b|\b[vi] ?(ab|test)\b|\b[vi] (x|L)\b|\bsub\b|[ₓₐ]/.test(sv) && /the open-circuit voltidge/.test(sv) && /the short-circuit current/.test(sv) && /the voltidge at node (?:1|one)/.test(sv) && /the controlling current/.test(sv), 'narration says the quantities in words, never a subscripted symbol');
  ok(/terminals, ay and b/.test(said.s2_1) && /terminals ay and b/.test(said.s4_1) && /terminal ay\b/.test(said.s5_1) && /mohs/.test(said.s6_1) && !/\bmhos\b/.test(sv), 'spoken respellings: "terminals, ay and b", "terminal ay", "mohs" ' + [said.s2_1.slice(0, 60), said.s6_1.slice(0, 40)]);
  ok(/Hans Mayer at Siemens/.test(said.s1_3), 'Siemens named as the company in the opening');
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
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').classList.add('away'); }); for (const id of ['summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').classList.remove('away'); }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' page clipped: ' + c); });
      const f = await page.evaluate(figAudit, ['#lab', LABEL_INSET]);
      f.onLine.forEach(function (c) { ok(false, tag + ' lab: ' + c); });
      judgeLines(f.lines, theme, tag + ' lab').forEach(function (x) { if (vw.w === 1366) lineTable[theme + ' lab ' + x] = 1; });
      ok(!/mockup|your call|approve|Hear:/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      /* Lab at the slider ends and a sweep of each slider over its range, in every view. */
      const ends = [[0, 0, 1], [72, 6, 40], [72, 0, 1], [0, 6, 1], [72, 6, 1], [0, 0, 40], [1, 0.5, 39], [71, 5.5, 2], [36, 2, 8]];
      for (const c of ends) await labCheck(page, c[0], c[1], c[2], tag + ' ends', true);
      const RANGES = [[0, 72, 1, 6], [0, 6, 0.5, 2], [1, 40, 1, 3]];
      for (let k = 0; k < 3; k++) for (let r = RANGES[k][0]; r <= RANGES[k][1] + 1e-9; r += RANGES[k][2] * RANGES[k][3]) { const S = [36, 2, 8]; S[k] = r; await labCheck(page, S[0], S[1], S[2], tag + ' slider ' + k + ' sweep', vw.w === 1366); }
      await labSet(page, 36, 2, 8);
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
