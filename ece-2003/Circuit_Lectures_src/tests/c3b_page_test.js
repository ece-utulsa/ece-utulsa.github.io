/* Developer test of C3b v3.3.0 (shell v0.4, one scrolling page). Not acceptance.
   Usage: node tests/c3b_page_test.js <absolute path to the built C3b html>
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage with no clipped box, no overlapping SVG labels, and (light) text
   contrast ≥ 4.5:1. Then the lab (random slider sweep against a hand solution, loop sums, trace rules), experiments,
   exit ticket, theme memory, Pause motion and the Read aloud wiring. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');

const FILE = process.argv[2];
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2;                     /* px: label boxes may touch sideways by this much */
const OVERLAP_FRAC = 0.35;                /* and overlap up and down by this fraction of the smaller box (a text box includes
                                             room above and below the letters, so stacked labels' boxes overlap without touching) */
const SWEEP = 150;                        /* random lab settings */
const SHOWN_TOL = 0.0051;                 /* V: shown to 2 decimals, so within half a hundredth (a value exactly on .xx5 may round either way) */
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/** In-page audit: sideways scroll, clipped boxes, text contrast, overlapping visible SVG text in each svg. */
function audit(args) {
  const minContrast = args[0], OVERLAP_PX = args[1], OVERLAP_FRAC = args[2];
  const out = { sideways: document.scrollingElement.scrollWidth > innerWidth + 1, clipped: [], contrast: [], overlap: [] };
  const parse = function (c) { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const shown = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || e.getAttribute('opacity') === '0') return false; } return true; };
  const bgOf = function (el) { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  document.querySelectorAll('body *').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto' || s.overflow === 'scroll') && el.tagName !== 'svg' && el.tagName !== 'NAV' && shown(el)
      && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) out.clipped.push((el.id || el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
    const r = el.getBoundingClientRect();
    if (el.closest('.side, .card, .kcl, .trace') && !(el instanceof SVGElement) && shown(el) && el.closest('.side, .card, .kcl, .trace').getBoundingClientRect().right + 1 < r.right) out.clipped.push('spills out of its panel: ' + (el.textContent || '').trim().slice(0, 40));
    const own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !shown(el)) return;
    const isSvg = el instanceof SVGElement, fg = parse(isSvg ? s.fill : s.color);
    if (!fg) return;
    const bg = bgOf(isSvg ? el.ownerSVGElement : el), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minContrast) out.contrast.push('"' + el.textContent.trim().slice(0, 30) + '" ' + ratio.toFixed(2));
  });
  document.querySelectorAll('svg').forEach(function (svg) {
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i].r, b = ts[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > OVERLAP_PX && h > OVERLAP_FRAC * Math.min(a.height, b.height)) out.overlap.push((svg.closest('section') || {}).id + ': "' + ts[i].t + '" / "' + ts[j].t + '"');
    }
  });
  return out;
}

/** Audit with a tag, and record its findings. */
async function check(page, tag, contrast) {
  const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
  ok(!a.sideways, tag + ': page scrolls sideways');
  a.clipped.forEach(function (c) { ok(false, tag + ': clipped ' + c); });
  a.overlap.forEach(function (c) { ok(false, tag + ': overlapping labels ' + c); });
  if (contrast) a.contrast.forEach(function (c) { ok(false, tag + ': contrast ' + c); });
  if (!a.clipped.length && !a.overlap.length) ok(true, '');
}

/** Hand solution of the C3a circuit: node voltages (V). */
function hand(V, R1, R2, R3, R4) { const rp = R2 * (R3 + R4) / (R2 + R3 + R4), i1 = V / (R1 + rp), vA = i1 * rp; return { 1: V, A: vA, B: vA / (R3 + R4) * R4 }; }

/** Every stage of every player, the answers and the experiments, at one viewport and theme. */
async function walkAll(browser, view, theme) {
  const tag0 = view.name + ' ' + theme;
  const ctx = await browser.newContext({ viewport: view.v, deviceScaleFactor: view.dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url())) errors.push('network ' + r.url()); });
  await page.goto('file://' + FILE);
  if (theme === 'dark') await page.click('#theme');
  await page.click('#motion');            /* stand still so label positions are stable */
  for (const p of ['op', 's1', 's2', 's3', 's4', 's5']) {
    const box = page.locator('[data-p="' + p + '"]');
    const n = Number((await box.locator('.pos').textContent()).match(/of (\d+)/)[1]);
    for (let k = 0; k < n; k++) {
      await box.scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);     /* fades are 0.5–0.6 s */
      await check(page, tag0 + ' ' + p + ' stage ' + (k + 1), theme === 'light');
      if (k < n - 1) await box.locator('.ctl .n').click();
    }
  }
  for (const b of await page.$$('#s5-ticket button')) await b.click();
  for (const b of await page.$$('#exps button[data-ans]')) await b.click();
  await page.click('#preBtn');
  await page.waitForTimeout(300);
  await check(page, tag0 + ' answers shown', theme === 'light');
  for (let i = 0; i < 4; i++) { await page.click('#exps button[data-set="' + i + '"]'); await page.waitForTimeout(300); await check(page, tag0 + ' experiment ' + (i + 1) + ' set up', theme === 'light'); }
  ok(errors.length === 0, tag0 + ': errors ' + errors.join(' | '));
  await ctx.close();
}

/** Lab behaviour, experiments, theme memory, Pause motion and Read aloud at 1366×768. */
async function behaviour(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function () {   /* record clip playback and end each clip at once */
    HTMLMediaElement.prototype.play = function () { document.documentElement.dataset.clips = (+(document.documentElement.dataset.clips || 0) + 1) + ''; const a = this; setTimeout(function () { a.dispatchEvent(new Event('ended')); }, 50); return Promise.resolve(); };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', function (e) { errors.push(String(e)); });
  await page.goto('file://' + FILE);
  const txt = function (id) { return page.textContent('#' + id); };
  /* defaults */
  ok((await txt('lab-n1')) === 'node 1 · 12 V' && (await txt('lab-nA')) === 'node A · 6 V' && (await txt('lab-nB')) === 'node B · 2 V', 'lab default node voltages');
  ok((await txt('lab-vt1')) === ' = 6 V' && (await txt('lab-vt2')) === ' = 6 V' && (await txt('lab-vt3')) === ' = 4 V' && (await txt('lab-vt4')) === ' = 2 V', 'lab default element voltages');
  /* random sweep: node voltages match the hand solution; every loop sum shows 0 */
  const set = async function (id, v) { await page.$eval('#' + id, function (e, x) { e.value = x; e.dispatchEvent(new Event('input')); }, v); };
  const step = function (lo, hi, s) { return lo + s * Math.floor(Math.random() * ((hi - lo) / s + 1)); };
  for (let k = 0; k < SWEEP; k++) {
    const V = step(0, 24, 0.5), R = [1, 2, 3, 4].map(function () { return step(0.5, 10, 0.5); });
    await set('lab-V', V); for (let j = 0; j < 4; j++) await set('lab-R' + (j + 1), R[j]);
    const h = hand(V, R[0], R[1], R[2], R[3]);
    const got = await page.evaluate(function () { return { n1: document.getElementById('lab-n1').textContent, nA: document.getElementById('lab-nA').textContent, nB: document.getElementById('lab-nB').textContent,
      sums: Array.prototype.map.call(document.querySelectorAll('#lab-kvl .kcl'), function (d) { const m = d.querySelectorAll('mn'); return m[m.length - 1].textContent; }) }; });
    const shownV = function (t) { return Number(t.split('· ')[1].replace(' V', '').replace('−', '-')); };   /* V as displayed */
    ok(Math.abs(shownV(got.n1) - h[1]) <= SHOWN_TOL && Math.abs(shownV(got.nA) - h.A) <= SHOWN_TOL && Math.abs(shownV(got.nB) - h.B) <= SHOWN_TOL,
      'sweep ' + JSON.stringify([V, R]) + ' node voltages ' + JSON.stringify(got));
    ok(got.sums.length === 3 && got.sums.every(function (s) { return s === '0'; }), 'sweep ' + JSON.stringify([V, R]) + ' loop sums ' + got.sums);
  }
  await page.click('#lab-reset');
  /* trace rules */
  const node = function (n) { return page.click('#lab-nodes button[data-n="' + n + '"]'); };
  await node('1'); await node('B');
  ok((await txt('lab-trace')).includes('No single branch joins node 1 and node B.'), 'trace refuses a missing branch');
  await node('A'); await node('A');
  ok((await txt('lab-trace')).includes('You are already at node A.'), 'trace refuses the same node');
  await node('1');
  ok((await txt('lab-trace')).includes('A loop here needs at least three nodes.'), 'trace needs three nodes');
  await node('R'); await node('A');
  ok((await txt('lab-trace')).includes('A loop passes through each node only once.'), 'trace refuses a repeat');
  await node('1');
  ok((await txt('lab-trace')).includes('closed path sums to zero'), 'trace closes loop 1');
  await node('clear');
  /* experiments */
  await page.click('#exps button[data-set="0"]');
  ok((await txt('lab-Vo')) === '24 V' && (await txt('lab-vt1')) === ' = 12 V' && (await txt('lab-vt3')) === ' = 8 V' && (await txt('lab-nB')) === 'node B · 4 V', 'Experiment 1 sets 24 V');
  await page.click('#exps button[data-set="1"]');
  ok((await txt('lab-vt3')) === ' = 3 V' && (await txt('lab-vt4')) === ' = 3 V' && (await txt('lab-vt2')) === ' = 6 V', 'Experiment 2 sets R3 = R4 = 3 Ω');
  await page.click('#exps button[data-set="2"]');
  ok((await txt('lab-vt2')) === ' = −6 V' && (await txt('lab-vt3')) === ' = −4 V' && (await txt('lab-vp2')) === '−', 'Experiment 3 flips R2 and R3');
  await page.click('#exps button[data-set="3"]');
  const t4 = (await txt('lab-trace')).replace(/\s+/g, '');
  ok(t4.includes('6−2−4=0') && t4.includes('closedpathsumstozero'), 'Experiment 4 traces A → reference → B → A: ' + t4);
  /* flip chip and reverse */
  await page.click('#lab-reset'); await page.click('#lab-flip button[data-k="1"]');
  ok((await txt('lab-vt1')) === ' = −6 V' && (await page.getAttribute('#lab-flip button[data-k="1"]', 'aria-pressed')) === 'true', 'flip chip R1');
  await page.click('#lab-loops button[data-l="rev"]');
  ok((await txt('lab-trace')).includes('counterclockwise'), 'reverse direction');
  /* stages */
  await page.click('[data-p="s1"] .ctl .n'); await page.click('[data-p="s1"] .ctl .n');
  ok((await page.textContent('[data-p="s1"] .pos')) === 'Stage 3 of 5' && (await page.getAttribute('#s1-cw', 'opacity')) === '1', 'slide 1 stage 3 shows the clockwise arrow');
  await page.click('[data-p="s4"] .ctl .n');
  ok((await txt('s4-vt2')) === ' = −6 V' && (await txt('s4-vp2')) === '−', 'slide 4 stage 2: v_R2 = −6 V with R2 flipped');
  /* Pause motion: dots stand still */
  const dotPos = function () { return page.$eval('#lab-dots', function (g) { return Array.prototype.map.call(g.children, function (c) { return c.getAttribute('cx'); }).join(); }); };
  await page.click('#motion');
  const a = await dotPos(); await page.waitForTimeout(300); const b = await dotPos();
  ok(a === b && (await page.textContent('#motion')) === 'Resume motion', 'Pause motion stops the dots');
  await page.click('#motion'); await page.waitForTimeout(300);
  ok((await dotPos()) !== b, 'Resume motion moves the dots again');
  /* Read aloud: Play with the box ticked plays the stage's clip, then moves on */
  await page.check('[data-p="op"] .spk'); await page.click('[data-p="op"] .pl');
  await page.waitForTimeout(300);
  ok((await page.getAttribute('html', 'data-clips')) === '1', 'Read aloud plays one clip per stage');
  await page.click('[data-p="op"] .pl');
  /* theme memory */
  await page.click('#theme');
  ok((await page.evaluate(function () { return localStorage.getItem('ece2003-theme'); })) === 'dark', 'theme stored as ece2003-theme');
  await page.reload();
  ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.textContent('#theme')) === 'Light view', 'theme remembered after reload');
  ok((await page.evaluate(function () { return Object.keys(localStorage).join(); })) === 'ece2003-theme', 'touches only its own localStorage key');
  ok(errors.length === 0, 'behaviour errors ' + errors.join(' | '));
  await ctx.close();
}

/** Run everything and print the result. */
async function main() {
  const browser = await chromium.launch();
  const views = [{ name: '1366×768', v: { width: 1366, height: 768 }, dpr: 1 }, { name: '125 %', v: { width: 1093, height: 614 }, dpr: 1.25 }];
  for (const v of views) for (const th of ['light', 'dark']) await walkAll(browser, v, th);
  await behaviour(browser);
  await browser.close();
  const uniq = function (list) { return list.map(function (f) { return f.replace(/ (op|s\d) stage \d+| answers shown| experiment \d set up/, ''); }).filter(function (f, k, a) { return a.indexOf(f) === k; }); };
  const con = uniq(fails.filter(function (f) { return / contrast /.test(f); })), other = uniq(fails.filter(function (f) { return !/ contrast /.test(f); }));
  other.forEach(function (f) { console.log('FAIL ' + f); });
  con.forEach(function (f) { console.log('CONTRAST ' + f); });
  console.log(checks + ' checks; ' + other.length + ' distinct failures; ' + con.length + ' distinct text runs below ' + MIN_CONTRAST + ':1 (light view)');
  process.exit(fails.length ? 1 : 0);
}
main().catch(function (e) { console.log('FATAL ' + e); process.exit(2); });
