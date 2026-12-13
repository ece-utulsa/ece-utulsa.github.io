/* Developer overlap gate for shell v0.2 lectures (circuits animation rule 26, IL-14; developer check, not acceptance).
   Usage: node tests/overlap_gate.js <lecture.html> [--shots <dir>]
   At 1366×768 with the voice off and a fake clock: every slide as first shown, the settled end of every watch cue,
   every board sub-tab, every strip slider at both ends, and the Lab and Experiments pages (each sub-tab, sliders at
   both ends). Each state is checked for: page scroll, clipped panels (content taller or wider than its box), and
   overlapping SVG labels (rendered bounding boxes of every pair of visible <text> elements in the figure, and text over
   a source or meter symbol). Exits non-zero on any finding. */
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const VIEW = { width: 1366, height: 768 };
const OVERLAP_PX = 1.5;          /* two label boxes overlapping by more than this in both x and y count as an overlap */
const SETTLE_MS = 60000;         /* fake-clock time run after a cue starts: longer than any segment */

/** In-page audit: scroll, clipping, SVG text overlaps. */
function audit(overlapPx) {
  const out = [];
  const se = document.scrollingElement;
  if (se.scrollHeight > innerHeight + 1 || se.scrollWidth > innerWidth + 1) out.push('page scrolls ' + se.scrollWidth + '×' + se.scrollHeight);
  const vis = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false; } return true; };
  document.querySelectorAll('body *').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto') && el.tagName !== 'svg' && vis(el) && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1))
      out.push('clipped ' + (el.id ? '#' + el.id : el.tagName.toLowerCase() + '.' + el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
  });
  const fig = document.getElementById('fig');
  if (fig && !fig.hasAttribute('hidden')) {
    const texts = Array.prototype.filter.call(fig.querySelectorAll('text'), function (t) { return t.textContent.trim() && vis(t); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
    const syms = Array.prototype.filter.call(fig.querySelectorAll('.src, .meter'), vis).map(function (e) { return e.getBoundingClientRect(); });
    const ov = function (a, b) { return Math.min(a.right, b.right) - Math.max(a.left, b.left) > overlapPx && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > overlapPx; };
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) if (ov(texts[i].r, texts[j].r)) out.push('labels overlap: "' + texts[i].t + '" / "' + texts[j].t + '"');
      syms.forEach(function (r) {
        const inside = texts[i].r.left >= r.left - 1 && texts[i].r.right <= r.right + 1 && texts[i].r.top >= r.top - 1 && texts[i].r.bottom <= r.bottom + 1;
        if (!inside && ov(texts[i].r, r)) out.push('label "' + texts[i].t + '" overlaps a symbol');
      });
    }
  }
  return out;
}

/** Run the gate over the whole lecture. */
async function main() {
  const file = path.resolve(process.argv[2]);
  const shotDir = process.argv.indexOf('--shots') > 0 ? process.argv[process.argv.indexOf('--shots') + 1] : null;
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: VIEW });
  const errors = [], findings = [];
  let states = 0, shotN = 0;
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  await page.clock.install();
  await page.goto('file://' + file);
  await page.clock.runFor(500);
  /** Audit the current state under a name. */
  const check = async function (name) {
    states++;
    const r = await page.evaluate(audit, OVERLAP_PX);
    r.forEach(function (x) { findings.push(name + ': ' + x); });
    if (shotDir) await page.screenshot({ path: path.join(shotDir, String(++shotN).padStart(3, '0') + '_' + name.replace(/[^A-Za-z0-9]+/g, '_') + '.png') });
  };
  /** Sliders in the strip at both ends. */
  const sliderEnds = async function (name) {
    const n = await page.$$eval('#strip input[type=range]', function (a) { return a.length; });
    for (let k = 0; k < n; k++) for (const end of ['min', 'max']) {
      await page.$$eval('#strip input[type=range]', function (a, o) { const i = a[o.k]; i.value = i.getAttribute(o.end); i.dispatchEvent(new Event('input')); }, { k: k, end: end });
      await page.clock.runFor(200);
      await check(name + ' slider' + (k + 1) + ' ' + end);
    }
  };
  /** Every board sub-tab. */
  const subtabs = async function (name) {
    const n = await page.$$eval('.subtabs button', function (a) { return a.length; });
    for (let k = 0; k < n; k++) {
      await page.$$eval('.subtabs button', function (a, i) { a[i].click(); }, k);
      await page.clock.runFor(200);
      await check(name + ' tab' + (k + 1));
    }
  };
  await page.$eval('#voice', function (b) { if (b.textContent.trim() === 'voice on') b.click(); });
  const n = Number(await page.getAttribute('#nav', 'data-slides'));
  for (let s = 0; s < n; s++) {
    await check('page' + (s + 1) + ' first');
    const cues = await page.$$eval('.cueBtn', function (a) { return a.length; });
    for (let c = 0; c < cues; c++) {
      await page.$$eval('.cueBtn', function (a, i) { a[i].click(); }, c);
      for (let k = 0; k < 4; k++) { await page.clock.fastForward(SETTLE_MS); await page.clock.runFor(50); }
      await check('page' + (s + 1) + ' cue' + (c + 1));
    }
    await subtabs('page' + (s + 1));
    await sliderEnds('page' + (s + 1));
    if (s < n - 1) { await page.click('#next'); await page.clock.runFor(300); }
  }
  for (const p of ['lab', 'exp']) {
    await page.click('#tabs button[data-page=' + p + ']');
    await page.clock.runFor(300);
    await check(p);
    await sliderEnds(p);
    await subtabs(p);
  }
  await browser.close();
  errors.forEach(function (e) { findings.push('console: ' + e); });
  console.log('overlap_gate: ' + path.basename(file) + ': ' + states + ' states, ' + findings.length + ' finding(s)');
  findings.slice(0, 60).forEach(function (f) { console.log('  - ' + f); });
  process.exit(findings.length ? 1 : 0);
}

main().catch(function (e) { console.log('overlap_gate failed: ' + e); process.exit(2); });
