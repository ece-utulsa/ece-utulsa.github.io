/* Headless part of scripts/lecture_check.py (Interactive Lecture Standard v1.0 §11).
   Usage: node scripts/lecture_check_browser.js <lecture.html>   → prints one JSON report on stdout.
   Two page models, found from the markup:
   - slide deck (#nav carries data-slides; shell v0.1–v0.3): every slide is audited as first shown and again after its
     check buttons have been pressed;
   - scrolling page (no #nav[data-slides]; shell v0.4 on): the whole page is audited as loaded, each staged player
     ([data-p]) is stepped through every stage with its Next button and audited at each stage, then the page's check
     controls are pressed (predict answer, Your-turn Check, Show solution and Hint, exit-ticket choices, the checked exit
     ticket filled and its #exitchk pressed, every stage chip pressed and the players then paused, experiment results)
     and the whole page is audited again.
   Each audit, in the light and the dark view at 1366×768: console and page errors and network requests (whole run),
   sideways scroll (and, for a slide deck, any page scroll), clipped or overflowing boxes, and the contrast of every
   rendered text run (WCAG ratio ≥ 4.5:1). Text colour is composited with the opacity of the element and its ancestors
   and its fill-opacity; the background is the first opaque HTML background behind it and, for SVG text, every painted
   shape (fill or stroke) under the text's centre that comes before it in paint order (CQ-C3A-018, CQ-C3B-014).
   One kind of SVG text is not measured: a halo copy (aria-hidden, painted in the background colour behind it, with a
   visible twin label of the same text in the same place); see isHalo. Its label is measured.
   The report never claims a check it did not run: on any failure it prints {"fatal": …} and exits 2. */

/* ==============================================================================================
   TABLE OF CONTENTS
   1. CONSTANTS
   2. IN-PAGE AUDIT
   3. IN-PAGE ACTIONS
   4. SLIDE DECK WALK
   5. SCROLLING PAGE WALK
   6. MAIN
   ============================================================================================== */
'use strict';

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const path = require('path');
const { chromium } = require('playwright');

const VIEW = { width: 1366, height: 768 };   /* px, the standard's check viewport */
const MIN_CONTRAST = 4.5;                    /* WCAG 2.2 SC 1.4.3 ratio for body text */
const THEMES = ['light', 'dark'];            /* views audited; stored under THEME_KEY before the page runs */
const THEME_KEY = 'ece2003-theme';           /* localStorage key the ECE 2003 lectures read */
const LOAD_SETTLE_MS = 300;                  /* ms after load (and fonts ready) before the first audit */
const SLIDE_SETTLE_MS = 150;                 /* ms for a slide deck's slide to finish drawing */
const NEXT_SETTLE_MS = 100;                  /* ms after pressing a slide deck's Next */
const STAGE_SETTLE_MS = 60;                  /* ms after a player stage change (reduced motion: no transitions) */
const ACTION_SETTLE_MS = 200;                /* ms after pressing the page's check controls */
const YT_PROBE = '1';                        /* value typed into every Your-turn box so feedback appears */
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── IN-PAGE AUDIT ────────────────────────────────────────────────────────────────────────────────
/** In-page audit of root (a selector; whole page if null): scroll, clipped boxes and text contrast. args = [minContrast,
    root, pageScrollAllowed]. Runs inside the page, so it must not use anything from this file. */
function audit(args) {
  const minContrast = args[0], root = args[1] ? document.querySelector(args[1]) : document.body, pageScrolls = args[2];
  const out = { scroll: null, clipped: [], contrast: [] };
  const HALO_TOL = 1;     /* colour levels (0–255): a halo's fill may differ from the background behind it by this much */
  const HALO_PX = 1;      /* px: a halo's box lies within this of its label's box on every side */
  const se = document.scrollingElement;
  if (se.scrollWidth > window.innerWidth + 1 || (!pageScrolls && se.scrollHeight > window.innerHeight + 1)) out.scroll = se.scrollWidth + '×' + se.scrollHeight;
  /** Colour string → {r, g, b, a}, or null (none, gradients, url()). */
  const parse = function (c) { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  /** WCAG relative luminance. */
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  /** Colour c with opacity a painted over opaque colour under. */
  const over = function (c, a, under) { return { r: c.r * a + under.r * (1 - a), g: c.g * a + under.g * (1 - a), b: c.b * a + under.b * (1 - a), a: 1 }; };
  /** Product of the opacities of el and its ancestors, up to (not including) stop. */
  const opacityChain = function (el, stop) { let a = 1; for (let e = el; e && e.nodeType === 1 && e !== stop; e = e.parentElement) a *= Number(getComputedStyle(e).opacity); return a; };
  /** Whether el is rendered (has a box, nothing hides it). */
  const visible = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  /** First opaque HTML background behind el (white if none). */
  const bgOf = function (el) {
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  /** Background under SVG text t: the page behind its svg, then every earlier painted shape under the text's centre. */
  const svgBg = function (t) {
    const svg = t.ownerSVGElement; let bg = bgOf(svg);
    const tr = t.getBoundingClientRect(), pt = new DOMPoint(tr.left + tr.width / 2, tr.top + tr.height / 2);
    svg.querySelectorAll('rect, circle, ellipse, path, polygon, polyline, line').forEach(function (sh) {
      if (!(t.compareDocumentPosition(sh) & Node.DOCUMENT_POSITION_PRECEDING) || sh.closest('defs, marker, clipPath, mask, pattern, symbol')) return;
      if (!visible(sh) || !sh.getScreenCTM()) return;
      const s = getComputedStyle(sh), local = pt.matrixTransform(sh.getScreenCTM().inverse()), a = opacityChain(sh, svg);
      const fill = parse(s.fill), stroke = parse(s.stroke);
      if (fill && fill.a > 0 && sh.isPointInFill(local)) bg = over(fill, fill.a * Number(s.fillOpacity) * a, bg);
      if (stroke && stroke.a > 0 && Number(s.strokeWidth.replace('px', '')) > 0 && sh.isPointInStroke(local)) bg = over(stroke, stroke.a * Number(s.strokeOpacity) * a, bg);
    });
    return bg;
  };
  /** Whether SVG text run el belongs to a halo copy, the only text this audit leaves out. A halo is a copy of a label
      painted in the background colour under the label (a wide stroke keeps lines from crossing the label). All three
      must hold: (1) its <text> element itself carries aria-hidden="true"; (2) its fill equals, within HALO_TOL per
      channel, the background computed behind it, so it is not readable text at all; (3) the same svg holds a visible
      <text> without aria-hidden, with the same text, whose box is within HALO_PX of its box on every side (the label
      it is the halo of). That twin is measured as usual. Any text failing one of the three is measured. */
  const isHalo = function (el, fill, bg) {
    const t = el.tagName === 'text' ? el : el.closest('text');
    if (!t || !t.ownerSVGElement || t.getAttribute('aria-hidden') !== 'true') return false;
    if (!fill || Math.abs(fill.r - bg.r) > HALO_TOL || Math.abs(fill.g - bg.g) > HALO_TOL || Math.abs(fill.b - bg.b) > HALO_TOL) return false;
    const r = t.getBoundingClientRect(), txt = t.textContent;
    return Array.prototype.some.call(t.ownerSVGElement.querySelectorAll('text'), function (o) {
      if (o === t || o.closest('[aria-hidden="true"]') || o.textContent !== txt || !visible(o)) return false;
      const q = o.getBoundingClientRect();
      return Math.abs(q.left - r.left) <= HALO_PX && Math.abs(q.top - r.top) <= HALO_PX && Math.abs(q.right - r.right) <= HALO_PX && Math.abs(q.bottom - r.bottom) <= HALO_PX;
    });
  };
  root.querySelectorAll('*').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto' || s.overflow === 'scroll' || s.overflowX === 'auto') && el.tagName !== 'svg' && visible(el)) {
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.clipped.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
    }
    const own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !visible(el)) return;
    const isSvg = el instanceof SVGElement;
    const fg0 = parse(isSvg ? s.fill : s.color);
    if (!fg0) return;
    const bg = isSvg && el.ownerSVGElement ? svgBg(el) : bgOf(el);
    if (isSvg && isHalo(el, fg0, bg)) return;     /* a halo copy, not text: its label is measured instead */
    const fg = over(fg0, fg0.a * (isSvg ? Number(s.fillOpacity) : 1) * opacityChain(el, null), bg);
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minContrast) out.contrast.push('"' + el.textContent.trim().slice(0, 40) + '" ' + ratio.toFixed(2) + ':1');
  });
  return out;
}
// ── END IN-PAGE AUDIT ────────────────────────────────────────────────────────────────────────────

// ── IN-PAGE ACTIONS ──────────────────────────────────────────────────────────────────────────────
/** Press every check control of a scrolling page in the page itself (no scrolling or pointer needed). Returns counts. */
function pressChecks(probe) {
  const n = { predict: 0, yourTurn: 0, hint: 0, ticket: 0, results: 0, exit: 0, chips: 0 };
  /** Click every element matching sel; count them under key. */
  const press = function (sel, key) { document.querySelectorAll(sel).forEach(function (b) { b.click(); n[key]++; }); };
  press('#preBtn', 'predict');
  document.querySelectorAll('.yt input').forEach(function (i) { i.value = probe; });
  document.querySelectorAll('.yt button').forEach(function (b) { if (/^(Check|Show solution)$/.test(b.textContent.trim())) { b.click(); n.yourTurn++; } });
  document.querySelectorAll('.yt button').forEach(function (b) { if (/^Hint/.test(b.textContent.trim()) && !b.disabled) { b.click(); n.hint++; } });
  /* Exit ticket of a scrolling page: every box filled (a number box with the probe, a choice with its first option), then Check. */
  document.querySelectorAll('.exit input[data-ans]').forEach(function (i) { i.value = probe; i.dispatchEvent(new Event('input', { bubbles: true })); });
  document.querySelectorAll('.exit select[data-ans]').forEach(function (s) { const o = Array.prototype.find.call(s.options, function (x) { return x.value; }); if (o) { s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); } });
  press('#exitchk', 'exit');
  /* Stage chips: each one pressed (it plays its stage), then every player paused so no clip runs on. */
  press('.chips button', 'chips');
  document.querySelectorAll('[data-p] .ctl button.pl').forEach(function (b) { if (/Pause/.test(b.textContent)) b.click(); });
  press('.q .opts button:first-child', 'ticket');
  press('button[data-ans]', 'results');
  return n;
}
/** Players of a scrolling page: [data-p] values with their stage counts (from the "Stage n of N" line). */
function players() {
  return Array.prototype.map.call(document.querySelectorAll('[data-p]'), function (b) {
    const m = (b.querySelector('.pos') || {}).textContent; const k = m && m.match(/of (\d+)/);
    return { p: b.dataset.p, n: k ? Number(k[1]) : 0 };
  });
}
/** Press Next in player p (in the page). */
function nextIn(p) { document.querySelector('[data-p="' + p + '"] .ctl button.n').click(); }
// ── END IN-PAGE ACTIONS ──────────────────────────────────────────────────────────────────────────

// ── SLIDE DECK WALK ──────────────────────────────────────────────────────────────────────────────
/** Press the slide's check buttons so feedback text is on screen (slide deck shells, and v0.5+ controls if present). */
async function exercise(page) {
  for (const sel of ['.choices button:first-child', '.q .opts button:first-child']) for (const b of await page.$$(sel)) if (await b.isVisible()) await b.click();
  for (const inp of await page.$$('.answerRow input, .yt input')) if (await inp.isVisible()) await inp.fill(YT_PROBE);
  for (const name of ['Show me', 'Check', 'Check my answers']) for (const b of await page.$$('button:text-is("' + name + '")')) if (await b.isEnabled() && await b.isVisible()) await b.click();
}
/** Walk a slide deck: every slide before and after its checks. Returns audit steps. */
async function walkDeck(page, theme) {
  const n = Number(await page.getAttribute('#nav', 'data-slides'));
  if (!(n > 0)) throw new Error('#nav data-slides is not a positive number');
  const steps = [];
  for (let k = 0; k < n; k++) {
    const pos = await page.textContent('#pos');
    await page.waitForTimeout(SLIDE_SETTLE_MS);
    steps.push({ label: theme + ', slide ' + (k + 1) + ' (' + pos.trim() + ') before checks', a: await page.evaluate(audit, [MIN_CONTRAST, null, false]) });
    await exercise(page);
    await page.waitForTimeout(SLIDE_SETTLE_MS);
    steps.push({ label: theme + ', slide ' + (k + 1) + ' after checks', a: await page.evaluate(audit, [MIN_CONTRAST, null, false]) });
    if (k < n - 1) { await page.click('#next'); await page.waitForTimeout(NEXT_SETTLE_MS); }
  }
  return { steps: steps, units: n + ' slides' };
}
// ── END SLIDE DECK WALK ──────────────────────────────────────────────────────────────────────────

// ── SCROLLING PAGE WALK ──────────────────────────────────────────────────────────────────────────
/** Walk a scrolling page: whole page, every stage of every player, then the page after its checks. Returns audit steps. */
async function walkPage(page, theme) {
  const steps = [{ label: theme + ', page as loaded', a: await page.evaluate(audit, [MIN_CONTRAST, null, true]) }];
  const ps = await page.evaluate(players);
  if (!ps.length) throw new Error('scrolling page with no staged player ([data-p]) and no #nav[data-slides]: nothing to walk');
  let stages = 0;
  for (const pl of ps) {
    if (!(pl.n > 0)) throw new Error('player ' + pl.p + ' shows no "Stage n of N" line');
    const sel = '[data-p="' + pl.p + '"]';
    for (let k = 0; k < pl.n; k++) {
      if (k) { await page.evaluate(nextIn, pl.p); await page.waitForTimeout(STAGE_SETTLE_MS); }
      steps.push({ label: theme + ', player ' + pl.p + ' stage ' + (k + 1) + ' of ' + pl.n, a: await page.evaluate(audit, [MIN_CONTRAST, sel, true]) });
      stages++;
    }
  }
  const pressed = await page.evaluate(pressChecks, YT_PROBE);
  await page.waitForTimeout(ACTION_SETTLE_MS);
  steps.push({ label: theme + ', page after checks (' + JSON.stringify(pressed) + ')', a: await page.evaluate(audit, [MIN_CONTRAST, null, true]) });
  return { steps: steps, units: ps.length + ' players, ' + stages + ' stages' };
}
// ── END SCROLLING PAGE WALK ──────────────────────────────────────────────────────────────────────

// ── MAIN ─────────────────────────────────────────────────────────────────────────────────────────
/** Load the lecture in each view, walk it, print the report. */
async function main() {
  const file = path.resolve(process.argv[2]);
  const browser = await chromium.launch();
  const errors = [], steps = [];
  let mode = null, units = '';
  try {
    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport: VIEW, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      page.on('console', function (m) { if (m.type() === 'error') errors.push(theme + ': ' + m.text()); });
      page.on('pageerror', function (e) { errors.push(theme + ': ' + String(e)); });
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) errors.push('network request: ' + r.url()); });
      await page.addInitScript(function (kv) { try { localStorage.setItem(kv[0], kv[1]); } catch (e) { /* storage blocked: default view */ } }, [THEME_KEY, theme]);
      await page.goto('file://' + file);
      await page.evaluate(function () { return document.fonts.ready.then(function () { return true; }); });
      await page.waitForTimeout(LOAD_SETTLE_MS);
      mode = (await page.$('#nav[data-slides]')) ? 'slides' : 'page';
      const w = mode === 'slides' ? await walkDeck(page, theme) : await walkPage(page, theme);
      steps.push.apply(steps, w.steps); units = w.units;
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify({ mode: mode, units: units, steps: steps, errors: errors }));
}

main().catch(function (e) { console.log(JSON.stringify({ fatal: String(e) })); process.exit(2); });
// ── END MAIN ─────────────────────────────────────────────────────────────────────────────────────
