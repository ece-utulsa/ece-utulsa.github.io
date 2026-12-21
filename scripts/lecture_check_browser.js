/* Headless part of scripts/lecture_check.py (Interactive Lecture Standard v1.0 §11).
   Usage: node scripts/lecture_check_browser.js <lecture.html>   → prints one JSON report on stdout.
   For every slide at 1366×768: console errors and page errors, page scrollbars, clipped panels, and the contrast of
   every rendered text run (WCAG ratio ≥ 4.5:1). Each slide is checked as first shown and again after its prediction,
   Show me, Your-turn and exit-check buttons have been pressed (feedback text must fit too). */
'use strict';
const path = require('path');
const { chromium } = require('playwright');

const VIEW = { width: 1366, height: 768 };
const MIN_CONTRAST = 4.5;

/** In-page audit of the current slide: scrollbars, clipping and text contrast (text colour composited with the opacity of
    the element and every ancestor, and its fill-opacity, over the first opaque background behind it). */
function audit(minContrast) {
  const out = { scroll: null, clipped: [], contrast: [] };
  const se = document.scrollingElement;
  if (se.scrollHeight > window.innerHeight + 1 || se.scrollWidth > window.innerWidth + 1) out.scroll = se.scrollWidth + '×' + se.scrollHeight;
  const parse = function (c) { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const visible = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  const bgOf = function (el) {
    for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; }
    return { r: 255, g: 255, b: 255, a: 1 };
  };
  document.querySelectorAll('body *').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto' || s.overflow === 'scroll') && el.tagName !== 'svg' && visible(el)) {
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) out.clipped.push((el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
    }
    const own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !visible(el)) return;
    const isSvg = el instanceof SVGElement;
    let fg = parse(isSvg ? s.fill : s.color);
    if (!fg) return;
    const bg = bgOf(isSvg ? el.ownerSVGElement : el);
    let alpha = fg.a * (isSvg ? Number(s.fillOpacity) : 1);                 /* composite the text over its background */
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) alpha *= Number(getComputedStyle(e).opacity);
    fg = { r: fg.r * alpha + bg.r * (1 - alpha), g: fg.g * alpha + bg.g * (1 - alpha), b: fg.b * alpha + bg.b * (1 - alpha), a: 1 };
    const L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minContrast) out.contrast.push('"' + el.textContent.trim().slice(0, 40) + '" ' + ratio.toFixed(2) + ':1');
  });
  return out;
}

/** Press the slide's check buttons so feedback text is on screen. */
async function exercise(page) {
  for (const sel of ['.choices button:first-child']) for (const b of await page.$$(sel)) await b.click();
  for (const inp of await page.$$('.answerRow input')) await inp.fill('1');
  for (const name of ['Show me', 'Check', 'Check my answers']) for (const b of await page.$$('button:text-is("' + name + '")')) if (await b.isEnabled() && await b.isVisible()) await b.click();
}

/** Load the lecture, walk every slide, print the report. */
async function main() {
  const file = path.resolve(process.argv[2]);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEW });
  const errors = [];
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) errors.push('network request: ' + r.url()); });
  await page.goto('file://' + file);
  await page.waitForTimeout(300);
  const n = Number(await page.getAttribute('#nav', 'data-slides'));
  const slides = [];
  for (let k = 0; k < n; k++) {
    const pos = await page.textContent('#pos');
    await page.waitForTimeout(150);
    const before = await page.evaluate(audit, MIN_CONTRAST);
    await exercise(page);
    await page.waitForTimeout(150);
    const after = await page.evaluate(audit, MIN_CONTRAST);
    slides.push({ slide: k + 1, pos: pos, before: before, after: after });
    if (k < n - 1) { await page.click('#next'); await page.waitForTimeout(100); }
  }
  console.log(JSON.stringify({ slides: slides, errors: errors, n: n }));
  await browser.close();
}

main().catch(function (e) { console.log(JSON.stringify({ fatal: String(e) })); process.exit(2); });
