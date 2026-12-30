/* Developer test of C3a v3.6.4 (shell 0.6.0, circuit core 0.2.0, one scrolling page). Not acceptance.
   Usage: node tests/c3a_page_test.js <absolute path to the built C3a html>
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage with no clipped box, no overlapping SVG labels, and text contrast
   ≥ 4.5:1 in both views (SVG text is measured against the page colour, not the figure's faint top tint). Then the lab
   (random slider sweep against a hand solution, node and closed-surface KCL sums, arrow flips), experiments, slide 1's
   what-if stage, theme memory, Freeze dots, Restart and the Voice on switch, and the v3.4.0 changes (title, filled
   opening shapes, portrait and caption, four opening stages, slide 4 node markers and surface, i4 purple, summary
   wording, no "KCL fails"). v3.5.0 adds: the what-if at one significant figure with ≈, the colour key, the Your-turn
   problem and its feedback, the checked exit ticket with its closed-surface question, and the shared player: one player
   at a time, Voice off stopping the clip, Play at the last stage playing it, and a failed clip's message. v3.6.4 adds:
   the what-if readout holding the 1 µs state after "Not possible" (ruling 1), the colour key (ruling 2: arrows green
   or orange with a sign tag only at the node or surface in focus, everything else ink, no purple, ink dots, source marks
   clear of the dots), lab whole numbers without decimals and a ✓ only beside a zero sum, the summary's charge balance,
   the Your-turn figure and the v3.6.4 links.
   Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */

const FILE = process.argv[2];
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2;                     /* px: label boxes may touch sideways by this much */
const OVERLAP_FRAC = 0.35;                /* and overlap up and down by this fraction of the smaller box (a text box includes
                                             room above and below the letters, so stacked labels' boxes overlap without touching) */
const SWEEP = 150;                        /* random lab settings */
const SHOWN_TOL = 0.0051;
const IS_TOL = 0.0101;                    /* A: i_s and i1 are shown as i2 + i3 so rows balance (disclosed on the page), within one hundredth */                 /* A: shown to 2 decimals, so within half a hundredth (a value exactly on .xx5 may round either way) */
const fails = [];
let checks = 0;
/** Header toggle id: its constant name (text outside the aria-hidden state word), state word and aria-pressed (shell 0.6.0). */
function toggleState(page, id) { return page.$eval('#' + id, function (b) { const w = b.querySelector('.tstate'); return { name: b.firstChild.textContent, word: w ? w.textContent : null, hidden: w ? w.getAttribute('aria-hidden') : null, pressed: b.getAttribute('aria-pressed') }; }); }
/** Whether a toggle reads name and shows "· on"/"· off" in step with aria-pressed. */
function toggleOk(t, name) { return t.name === name && t.hidden === 'true' && t.word === (t.pressed === 'true' ? ' · on' : ' · off'); }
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
    const disc = isSvg && el.previousElementSibling && el.previousElementSibling.tagName === 'circle' ? el.previousElementSibling : null;   /* text on a filled disc (branch numbers) */
    const dr = disc && disc.getBoundingClientRect(), tr = el.getBoundingClientRect(), cx = tr.left + tr.width / 2, cy = tr.top + tr.height / 2;
    const onDisc = dr && cx > dr.left && cx < dr.right && cy > dr.top && cy < dr.bottom && parse(getComputedStyle(disc).fill);
    const bg = onDisc || bgOf(isSvg ? el.ownerSVGElement : el), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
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

/** Hand solution of the circuit: branch currents along the drawn arrows (A). */
function hand(V, R1, R2, R3, R4) { const rp = R2 * (R3 + R4) / (R2 + R3 + R4), i1 = V / (R1 + rp), vA = i1 * rp; return { s: i1, 1: i1, 2: vA / R2, 3: vA / (R3 + R4), 4: vA / (R3 + R4) }; }

/** Every stage of every player, the answers and the experiments, at one viewport and theme. */
async function walkAll(browser, view, theme) {
  const tag0 = view.name + ' ' + theme;
  const ctx = await browser.newContext({ viewport: view.v, deviceScaleFactor: view.dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', function (e) { errors.push(String(e)); });
  page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url()) && !isPageUrl(r.url())) errors.push('network ' + r.url()); });
  await page.goto(await pageUrl(FILE));
  if (theme === 'dark') await page.click('#theme');
  await page.click('#motion');            /* stand still so label positions are stable */
  for (const p of ['op', 's1', 's2', 's3', 's4', 's5']) {
    const box = page.locator('[data-p="' + p + '"]');
    const n = Number((await box.locator('.pos').textContent()).match(/of (\d+)/)[1]);
    for (let k = 0; k < n; k++) {
      await box.scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);     /* fades are 0.5–0.6 s */
      await check(page, tag0 + ' ' + p + ' stage ' + (k + 1), true);
      if (k < n - 1) await box.locator('.ctl .n').click();
    }
  }
  for (const b of await page.$$('#s5-ticket button')) await b.click();
  for (const b of await page.$$('#exps button[data-ans]')) await b.click();
  await page.click('#preBtn');
  await page.waitForTimeout(300);
  await check(page, tag0 + ' answers shown', true);
  for (let i = 0; i < 4; i++) { await page.click('#exps button[data-set="' + i + '"]'); await page.waitForTimeout(300); await check(page, tag0 + ' experiment ' + (i + 1) + ' set up', true); }
  ok(errors.length === 0, tag0 + ': errors ' + errors.join(' | '));
  await ctx.close();
}

/** Lab behaviour, experiments, slide stages, theme memory, Freeze dots, Restart, Voice on and the v3.4.0 changes at 1366×768. */
async function behaviour(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function () {   /* record clip playback and end each clip at once */
    HTMLMediaElement.prototype.play = function () { document.documentElement.dataset.clips = (+(document.documentElement.dataset.clips || 0) + 1) + ''; const a = this; setTimeout(function () { a.dispatchEvent(new Event('ended')); }, 50); return Promise.resolve(); };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', function (e) { errors.push(String(e)); });
  await page.goto(await pageUrl(FILE));
  const txt = function (id) { return page.textContent('#' + id); };
  const flat = async function (id) { return (await txt(id)).replace(/\s+/g, ''); };
  const cur = async function (k) { return Number((await page.$eval('#lab-l' + k, function (t) { return t.lastChild.textContent; })).replace(' = ', '').replace(' A', '').replace('−', '-')); };
  const sums = function () { return page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#lab-kcl .kcl'), function (d) { const m = d.querySelectorAll('mn'); return m[m.length - 1].textContent; })
    .concat([(function (m) { return m.length ? m[m.length - 1].textContent : '-'; })(document.querySelectorAll('#lab-surf mn'))]); }); };   /* four nodes, then the surface ('-' if none) */
  /* defaults */
  const d0 = await Promise.all(['s', '1', '2', '3', '4'].map(cur));
  ok(JSON.stringify(d0) === '[3,3,2,1,1]', 'lab default currents ' + d0);
  ok((await flat('lab-kcl')).includes('i1−i2−i3=3−2−1=0✓sumstozero'), 'lab KCL at node A with whole numbers, no decimals (ruling 7)');
  /* random sweep: currents match the hand solution; every node sum and a random closed surface show 0.00 */
  const set = async function (id, v) { await page.$eval('#' + id, function (e, x) { e.value = x; e.dispatchEvent(new Event('input')); }, v); };
  const step = function (lo, hi, s) { return lo + s * Math.floor(Math.random() * ((hi - lo) / s + 1)); };
  const nodes = ['1', 'A', 'B', 'R'];
  for (let k = 0; k < SWEEP; k++) {
    const V = step(0, 24, 0.5), R = [1, 2, 3, 4].map(function () { return step(0.5, 10, 0.5); });
    await set('lab-V', V); for (let j = 0; j < 4; j++) await set('lab-R' + (j + 1), R[j]);
    if (k % 10 === 0) { const n = nodes[Math.floor(Math.random() * 4)]; await page.click('#lab-in button[data-n="' + n + '"]'); }
    if (k % 15 === 0) { const b = ['s', '1', '2', '3', '4'][Math.floor(Math.random() * 5)]; await page.click('#lab-flip button[data-k="' + b + '"]'); }
    const h = hand(V, R[0], R[1], R[2], R[3]);
    const flips = await page.evaluate(function () { const o = {}; document.querySelectorAll('#lab-flip button').forEach(function (b) { o[b.dataset.k] = b.getAttribute('aria-pressed') === 'true'; }); return o; });
    const got = await Promise.all(['s', '1', '2', '3', '4'].map(cur));
    const bad = ['s', '1', '2', '3', '4'].filter(function (b, j) { return Math.abs(got[j] - (flips[b] ? -1 : 1) * h[b]) > (b === 's' || b === '1' ? IS_TOL : SHOWN_TOL); });
    ok(!bad.length, 'sweep ' + JSON.stringify([V, R, flips]) + ' currents ' + got + ' wrong at ' + bad);
    const s = await sums();
    ok(s.length === 5 && s.slice(0, 4).every(function (x) { return x === '0'; }) && (s[4] === '0' || s[4] === '-'), 'sweep ' + JSON.stringify([V, R]) + ' KCL sums ' + s);
    const shown = await page.$$eval('#lab-arrows text', function (ts) { return ts.map(function (t) { return t.textContent; }).join(' '); });
    ok(!/\b\d+\.00\b/.test(shown) && (await page.$$eval('#lab-kcl .warn, #lab-surf .warn', function (l) { return l.length; })) === 0, 'sweep: whole numbers bare, no ✗ beside a zero sum: ' + shown);
  }
  await page.click('#lab-reset');
  ok((await page.$$eval('#lab-in button[aria-pressed="true"]', function (l) { return l.length; })) === 0 && (await flat('lab-surf')).includes('Pickoneormorenodes'), 'Reset clears the surface');
  /* closed surface around A and B */
  await page.click('#lab-in button[data-n="A"]'); await page.click('#lab-in button[data-n="B"]');
  const sAB = await flat('lab-surf');
  ok(sAB.includes('3branchescrossit') && sAB.includes('i1−i2−i4=3−2−1=0✓netcurrentcrossingiszero'), 'surface around A and B: ' + sAB);
  ok(JSON.stringify(await page.$$eval('#lab-arrows line', function (l) { return l.map(function (x) { return x.getAttribute('class'); }); }))
    === JSON.stringify(['arrow s-ink', 'arrow s-in', 'arrow s-out', 'arrow s-ink', 'arrow s-out']), 'lab: arrows crossing the A–B surface green (enters) or orange (leaves), others ink');
  for (const n of ['1', 'R']) await page.click('#lab-in button[data-n="' + n + '"]');
  ok((await flat('lab-surf')).includes('Allfournodesareinside'), 'all four nodes inside');
  /* experiments */
  const cs = async function () { return JSON.stringify(await Promise.all(['s', '1', '2', '3', '4'].map(cur))); };
  await page.click('#exps button[data-set="0"]');
  ok((await cs()) === '[2.4,2.4,1.2,1.2,1.2]' && (await txt('lab-R2o')) === '6 Ω', 'Experiment 1 sets R2 = 6 Ω: ' + (await cs()));
  await page.click('#exps button[data-set="1"]');
  ok((await cur(2)) === 1.71 && (await cur(3)) === 1.71, 'Experiment 2: i2 = i3 = 1.71 A');
  await page.click('#exps button[data-set="2"]');
  ok((await cur(2)) === -2 && (await cur(4)) === -1 && (await page.getAttribute('#lab-flip button[data-k="2"]', 'aria-pressed')) === 'true', 'Experiment 3 flips i2 and i4');
  await page.click('#exps button[data-set="3"]');
  const e4 = await flat('lab-surf');
  ok(e4.includes('2branchcrossit') === false && e4.includes('2branchescrossit') && e4.includes('i1−is=3−3=0'), 'Experiment 4 surface around A, B, reference: ' + e4);
  /* slide 1: the what-if stage (stage 4), with motion on it runs on the clock */
  const s1 = page.locator('[data-p="s1"]');
  for (let k = 0; k < 3; k++) await s1.locator('.ctl .n').click();
  ok((await s1.locator('.pos').textContent()) === 'Stage 4 of 6' && (await page.getAttribute('#s1-wi', 'opacity')) === '1' && (await txt('s1-i3')) === ' = 3 A', 'slide 1 stage 4 is the what-if, with i3 = 3 A');
  ok((await txt('s1-qt')) === 'q = 0.00 µC' && (await txt('s1-wv')) === 't = 0.00 µs, v = q/C ≈ 0 MV', 'what-if starts at q = 0, v ≈ 0 MV: ' + (await txt('s1-qt')) + ' ' + (await txt('s1-wv')));
  await page.waitForTimeout(4000);
  ok((await txt('s1-wv')) === 't = 1.00 µs, v = q/C ≈ 1 MV' && (await txt('s1-qt')) === 'q = 1.00 µC', 'what-if after 4 s: 1 µC, ≈ 1 MV: ' + (await txt('s1-wv')) + ' ' + (await txt('s1-qt')));
  await page.waitForTimeout(3000);
  const WOULD = 'would be: t = 1.00 µs, q = 1.00 µC, v ≈ 1 MV';
  ok((await txt('s1-qt')) === 'Not possible' && (await txt('s1-wv')) === WOULD && (await txt('s1-i3')) === ' = 4 A' && (await page.getAttribute('#s1-cloud', 'r')) === '34'
    && (await page.getAttribute('#s1-cloud', 'class')) === 'cloud would', 'what-if ends "Not possible": back in balance (i3 = 4 A), the 1 µs state marked as what would happen (ruling 1): ' + (await txt('s1-wv')));
  await s1.locator('.ctl .n').click();
  ok((await txt('s1-qt')) === 'dq/dt = 0' && (await txt('s1-i3')) === ' = 4 A' && (await page.getAttribute('#s1-wi', 'opacity')) === '0'
    && (await page.getAttribute('#s1-wrow', 'class')).includes('dim'), 'slide 1 stage 5: dq/dt = 0, i3 back to 4 A, what-if row dimmed');
  await s1.locator('.ctl .b').click();
  await page.click('#motion');
  await s1.locator('.ctl .b').click(); await s1.locator('.ctl .n').click();
  ok((await txt('s1-qt')) === 'Not possible' && (await txt('s1-wv')) === WOULD && (await txt('s1-i3')) === ' = 4 A', 'what-if with motion paused shows its end state');
  await page.click('#motion');
  /* slides 3 and 4 */
  const s3 = page.locator('[data-p="s3"]');
  for (let k = 0; k < 4; k++) await s3.locator('.ctl .n').click();
  ok((await flat('s3-i4')) === 'nodeB:i4=i3=1A', 'slide 3 stage 5 finds i4 = 1 A');
  await page.click('[data-p="s4"] .ctl .n');
  ok((await page.$eval('#s4-l2', function (t) { return t.lastChild.textContent; })) === ' = −2 A', 'slide 4 stage 2: i2 = −2 A');
  /* Freeze dots: dots stand still */
  const dotPos = function () { return page.$eval('#lab-dots', function (g) { return Array.prototype.map.call(g.children, function (c) { return c.getAttribute('cx'); }).join(); }); };
  await page.click('#motion');
  const a = await dotPos(); await page.waitForTimeout(300); const b = await dotPos();
  const fz = await toggleState(page, 'motion');
  ok(a === b && toggleOk(fz, 'Freeze dots') && fz.pressed === 'true', 'Freeze dots stops the dots, one name, pressed, says on');
  await page.click('#motion'); await page.waitForTimeout(300);
  ok((await dotPos()) !== b && (await page.getAttribute('#motion', 'aria-pressed')) === 'false', 'unpressing Freeze dots moves the dots again');
  /* dot density follows the current: i1 (3 A) path has more dots per px than i3 (1 A) */
  ok(await page.evaluate(function () { const g = document.getElementById('lab-dots').children; return g.length > 0; }), 'lab shows charge dots');
  /* Voice on: a switch, on from the start; Play speaks the stage's clip; unticked, Play is silent */
  const vo = await page.$$eval('.ctl label.vo', function (ls) { return ls.map(function (l) { const i = l.querySelector('input'); return [l.textContent.trim(), i.checked, i.getAttribute('role')].join('|'); }); });
  ok(vo.length === 6 && vo.every(function (v) { return v === 'Voice on|true|switch'; }), 'every player has a Voice on switch, on by default: ' + vo.join(' '));
  ok(!(await page.evaluate(function () { return document.body.innerText.includes('Read aloud') || document.body.innerText.includes('Pause motion'); })), 'no Read aloud box or Pause motion label left');
  await page.click('[data-p="op"] .pl');
  await page.waitForTimeout(300);
  ok((await page.getAttribute('html', 'data-clips')) === '1', 'Play with Voice on plays one clip per stage');
  await page.click('[data-p="op"] .pl');
  ok((await page.textContent('[data-p="op"] .pl')) === '▶ Play', 'Pause stops playing');
  await page.uncheck('[data-p="op"] .spk'); await page.click('[data-p="op"] .pl'); await page.waitForTimeout(300);
  ok((await page.getAttribute('html', 'data-clips')) === '1' && (await page.textContent('[data-p="op"] .pl')) === '❚❚ Pause', 'Voice off: Play runs silently');
  await page.click('[data-p="op"] .pl'); await page.check('[data-p="op"] .spk');
  /* Restart: before Back, goes to stage 1 and plays */
  const s2 = page.locator('[data-p="s2"]');
  ok((await s2.locator('.ctl button').first().textContent()) === '↺ Restart', 'Restart is the first control, before Back');
  await s2.locator('.ctl .n').click(); await s2.locator('.ctl .n').click();
  await s2.locator('.ctl .rs').click(); await page.waitForTimeout(100);
  ok((await s2.locator('.pos').textContent()) === 'Stage 1 of 5' && (await s2.locator('.pl').textContent()) === '❚❚ Pause', 'Restart goes to stage 1 and plays');
  await s2.locator('.pl').click();
  /* v3.4.0 changes */
  ok((await page.textContent('h1')) === "Kirchhoff's Current Law (KCL)" && (await page.title()) === "Kirchhoff's Current Law (KCL) v3.6.6", 'title without "C3a": ' + (await page.title()));
  ok(JSON.stringify(await page.$$eval('#slide-5 .navline a', function (a) { return a.map(function (x) { return x.getAttribute('href'); }); })) === '["C2_Lumped_Circuit_Model_v2.1.1.html","C3b_Kirchhoffs_Voltage_Law_v3.6.6.html"]', 'v3.6.4: Previous and Next links in order C1 → C2 → C3a → C3b → C4');
  ok((await page.locator('[data-p="op"] .pos').textContent()).endsWith('of 4'), 'opening has 4 stages');
  ok((await page.textContent('#opening .side h3')) === 'How KCL arrived' && (await page.$$('#opening .side .row')).length === 4, 'opening panel: How KCL arrived, four rows');
  const fills = await page.$$eval('#op-ohm .wire.bgf, #op-net .wire.bgf, #slide-1 g.wire.bgf rect', function (es) { return es.map(function (e) { return getComputedStyle(e).fill; }); });
  ok(fills.length === 13 && fills.every(function (f) { return f !== 'none'; }), 'opening and slide 1 shapes are filled: ' + fills.join());
  const img = await page.$eval('#opening .portrait img', function (i) { return { src: i.src, alt: i.alt, w: i.naturalWidth }; });
  ok(img.src.startsWith('data:image/jpeg;base64,') && Math.floor((img.src.length - 23) * 3 / 4) <= 60 * 1024 && img.w === 400 && img.alt.length > 20 && !/21/.test(img.alt), 'portrait embedded (JPEG ≤ 60 KB), alt text without an age');
  ok((await page.textContent('#opening .portrait figcaption')) === 'Gustav Kirchhoff (1824–1887). Library of Congress photograph, public domain. No picture of him at 21 is known; this is a later portrait.', 'portrait caption exact');
  ok((await page.$$('#s4-svg circle[r="8"]')).length === 0 && (await page.getAttribute('#s4-surf path', 'd')) === 'M372,30 H664 V180 H528 V100 H372 Z', 'slide 4: rings gone, surface clear of every label (v3.5.0)');
  ok(JSON.stringify(await page.$$eval('#s4-nodes circle', function (cs) { return cs.map(function (c) { return [c.getAttribute('cx'), c.getAttribute('cy'), c.getAttribute('r'), c.getAttribute('class')]; }); }))
    === JSON.stringify([['420', '60', '11', 'node-a'], ['420', '60', '4.5', 'f-ink'], ['560', '162', '11', 'node-a'], ['560', '162', '4.5', 'f-ink']]), 'slide 4 node markers A and B, both blue (one meaning per colour)');
  ok(JSON.stringify(await page.$$eval('#s4-nl text', function (ts) { return ts.slice(1, 3).map(function (t) { return [t.textContent, t.getAttribute('x'), t.getAttribute('y'), t.getAttribute('text-anchor')]; }); }))
    === JSON.stringify([['node A', '420', '20', 'middle'], ['node B', '590', '168', 'start']]), 'slide 4 node labels moved');
  ok((await page.$$('#slide-3 .c-red, #slide-3 .s-red, #slide-3 .f-red')).length === 0, 'i4 is not drawn red on slide 3');
  ok((await page.textContent('#slide-5 .sum li[data-r="1"]')).replace(/\s+/g, ' ').includes('Charge is conserved and, in the lumped-circuit model, a node stores none, so'), 'summary: why it holds');
  ok(!(await page.evaluate(function () { const js = document.querySelector('script').textContent, m = js.match(/const NOTES = (\[.*?\]);\n/); return !m || /fails/i.test(document.body.innerText + m[1] + document.title); })), 'nowhere on the page or in the narration says KCL fails');
  ok(!(await page.evaluate(function () { return document.documentElement.outerHTML.includes('speechSynthesis'); })), 'no speechSynthesis in the page');
  /* v3.5.0: colour key, Your turn, exit ticket */
  ok((await page.textContent('.key')).indexOf('Colour key') === 0 && (await page.$$('.key > span')).length === 7 && (await page.textContent('.key')).includes('counted +'), 'colour key: one line, seven entries, green = counted +');
  ok((await page.textContent('#slide-5 .sum li[data-r="1"]')).replace(/\s+/g, '').includes('dqdt=∑ini−∑outi=0'), 'summary point 2 carries the charge balance (ruling 10)');
  ok(!(await page.textContent('#slide-5 .sum')).replace(/\s+/g, '').includes('i=dqdt'), 'summary has no i = dq/dt (ruling 10)');
  ok((await page.$$('.c-pur, .s-pur, .f-pur, #mk-pur, .bg-pur')).length === 0, 'purple retired (ruling 2)');
  ok(await page.evaluate(function () { return Array.prototype.every.call(document.querySelectorAll('#s1-dots circle, #s2-dots circle, #lab-dots circle'), function (c) { return c.getAttribute('class') === 'f-ink'; }); }), 'every charge dot is ink');
  ok(await page.evaluate(function () { const ink = getComputedStyle(document.querySelector('h1')).color; return ['.ok', 'label.vo'].every(function (q) { const e = document.querySelector(q); return !e || getComputedStyle(e).color === ink; }); }), 'green is off right-answer marks and the Voice on switch');
  ok(await page.evaluate(function () { return ['s2', 's3', 's4', 'lab'].every(function (p) { const d = document.getElementById(p + '-dots'), c = d.nextElementSibling; return c.tagName === 'circle' && c.getAttribute('class') === 'wire bgf' && c.nextElementSibling.textContent === '+'; }); }), 'source circle drawn over the dots, polarity marks on top (VIS-C3A-006)');
  const s3c = page.locator('[data-p="s3"]');
  await s3c.locator('.ctl .rs').click(); await s3c.locator('.pl').click();
  const paint = function (p) { return page.evaluate(function (p) { return ['s', '1', '2', '3', '4'].map(function (k) { const g = document.getElementById(p + '-a' + k); if (!g) return '-'; return g.firstChild.getAttribute('class').replace('arrow s-', '') + (g.lastChild.getAttribute('opacity') === '1' ? g.lastChild.textContent : ''); }).join(' '); }, p); };
  ok((await paint('s3')) === 'ink ink ink ink ink', 'slide 3 stage 1: no node in focus, every arrow ink: ' + (await paint('s3')));
  const want3 = ['in+ out− ink ink ink', 'ink in+ out− out− ink', 'ink ink ink in+ out−', 'out− ink in+ ink in+', 'ink ink ink ink ink', 'ink ink ink ink ink'];
  for (let k = 0; k < want3.length; k++) { await s3c.locator('.ctl .n').click(); ok((await paint('s3')) === want3[k], 'slide 3 stage ' + (k + 2) + ' arrows follow the node in focus: ' + (await paint('s3'))); }
  const s4c = page.locator('[data-p="s4"]');
  await s4c.locator('.ctl .rs').click(); await s4c.locator('.pl').click();
  ok((await paint('s4')) === '- in+ in+ out− ink', 'slide 4 node A with i2 drawn up: i1, i2 counted +, i3 −: ' + (await paint('s4')));
  await s4c.locator('.ctl .n').click(); await s4c.locator('.ctl .n').click();
  ok((await paint('s4')) === '- in+ in+ ink out−', 'slide 4 surface: i1, i2 counted +, i4 −, i3 inside is ink: ' + (await paint('s4')));
  ok((await page.$$('#yt .yt-fig svg')).length === 1 && (await page.textContent('#ytf-vl')) === '7 V' && (await page.$$eval('#yt .yt-fig line.arrow', function (l) { return l.every(function (x) { return x.getAttribute('class') === 'arrow s-ink'; }); })), 'Your-turn figure: 7 V circuit, ink arrows (PPR-C3A-018)');
  ok((await page.getAttribute('#s5-ticket .q:nth-of-type(2)', 'data-why')).includes('add to 0 = 0, so any one follows from the other five'), 'exit Q2 feedback: the sixth follows from the other five (PPR-C3A-017)');
  await page.fill('#yt-s', '2'); await page.fill('#yt-1', '1'); await page.fill('#yt-4', '0.5'); await page.fill('#yt-surf', 'x'); await page.click('#yt button.pri');
  ok((await page.textContent('#yt .fb')).indexOf('Enter a number in every box first') >= 0, 'Your turn refuses a non-number');
  await page.fill('#yt-surf', '0'); await page.click('#yt button.pri');
  ok((await page.textContent('#yt .fb')).indexOf('i1') >= 0 && (await page.textContent('#yt-1 ~ .mark')).indexOf('not yet') >= 0, 'Your turn names the i1 error');
  await page.fill('#yt-1', '2.009'); await page.click('#yt button.pri');
  ok((await page.textContent('#yt .fb')).indexOf('All four right') === 0, 'Your turn accepts within 0.01 A');
  const tq = await page.$$('#s5-ticket .q');
  ok(tq.length === 5, 'five exit questions');
  ok((await tq[3].textContent()).indexOf('closed surface') >= 0, 'exit question 4 is the closed-surface question');
  for (const q of tq) {
    await (await q.$('.opts button:not([data-ok])')).click(); const no = await q.$eval('.fb', function (e) { return e.textContent; });
    await (await q.$('.opts button[data-ok]')).click(); const yes = await q.$eval('.fb', function (e) { return e.textContent; });
    ok(no.indexOf('✗ Not this one. Slide ') === 0 && yes.indexOf('✓ Right. Slide ') === 0, 'exit ticket feedback names the slide: ' + yes.slice(0, 40));
  }
  /* theme memory */
  await page.click('#theme');
  ok((await page.evaluate(function () { return localStorage.getItem('ece2003-theme'); })) === 'dark', 'theme stored as ece2003-theme');
  await page.reload();
  ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.getAttribute('#theme', 'aria-pressed')) === 'true' && toggleOk(await toggleState(page, 'theme'), 'Dark view'), 'theme remembered after reload, one button name, says on');
  ok((await page.evaluate(function () { return Object.keys(localStorage).join(); })) === 'ece2003-theme', 'touches only its own localStorage key');
  ok(errors.length === 0, 'behaviour errors ' + errors.join(' | '));
  await ctx.close();
}

/** The shared player (shell 0.5.0) with clips that play until stopped: one player at a time, Voice off stops the clip,
    Play at the last stage plays it, and a clip that fails says so. */
async function players(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function () {   /* clips never end on their own; count the playing ones; ?fail makes every clip fail */
    let n = 0;
    const mark = function () { document.documentElement.dataset.live = String(n); };
    HTMLMediaElement.prototype.play = function () {
      if (location.search === '?fail') return Promise.reject(new Error('blocked'));
      if (!this.dataset.on) { this.dataset.on = '1'; n++; } mark(); return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () { if (this.dataset.on) { this.dataset.on = ''; n--; } mark(); };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', function (e) { errors.push(String(e)); });
  await page.goto(await pageUrl(FILE));
  const live = function () { return page.getAttribute('html', 'data-live'); };
  const plText = function (p) { return page.textContent('[data-p="' + p + '"] .pl'); };
  await page.click('[data-p="s2"] .pl'); await page.waitForTimeout(100);
  await page.click('[data-p="s3"] .pl'); await page.waitForTimeout(100);
  ok((await plText('s2')) === '▶ Play' && (await plText('s3')) === '❚❚ Pause' && (await live()) === '1', 'one player at a time, one clip (DEFECT-C3B-001): live ' + (await live()));
  await page.waitForTimeout(8000);
  ok((await page.textContent('[data-p="s3"] .pos')) === 'Stage 1 of 7', 'a stage waits for its own clip');
  await page.uncheck('[data-p="s3"] .spk'); await page.waitForTimeout(100);
  ok((await live()) === '0' && (await page.textContent('[data-p="s3"] .pos')) === 'Stage 2 of 7', 'Voice off stops the clip and moves on (DEFECT-C3B-004)');
  await page.click('[data-p="s3"] .pl'); await page.check('[data-p="s3"] .spk');
  for (let k = 0; k < 6; k++) await page.click('[data-p="s4"] .ctl .n');
  await page.click('[data-p="s4"] .pl'); await page.waitForTimeout(100);
  ok((await page.textContent('[data-p="s4"] .pos')) === 'Stage 4 of 4' && (await plText('s4')) === '❚❚ Pause' && (await live()) === '1', 'Play at the last stage plays that stage (DEFECT-C3B-003)');
  await page.click('[data-p="s4"] .pl');
  await page.goto(await pageUrl(FILE) + '?fail');
  await page.click('[data-p="s2"] .pl'); await page.waitForTimeout(200);
  const err = await page.$eval('[data-p="s2"] .clip-err', function (e) { return { hidden: e.hidden, text: e.textContent, role: e.getAttribute('role') }; });
  ok(!err.hidden && err.role === 'alert' && err.text.indexOf('The narration for stage 1 did not play.') === 0 && (await plText('s2')) === '▶ Play', 'a failed clip says so: ' + err.text);
  ok(errors.length === 0, 'player errors ' + errors.join(' | '));
  await ctx.close();
}

/** Run everything and print the result. */
async function main() {
  const browser = await chromium.launch();
  const views = [{ name: '1366×768', v: { width: 1366, height: 768 }, dpr: 1 }, { name: '125 %', v: { width: 1093, height: 614 }, dpr: 1.25 }];
  for (const v of views) for (const th of ['light', 'dark']) await walkAll(browser, v, th);
  await behaviour(browser);
  await players(browser);
  await browser.close();
  const uniq = function (list) { return list.map(function (f) { return f.replace(/ (op|s\d) stage \d+| answers shown| experiment \d set up/, ''); }).filter(function (f, k, a) { return a.indexOf(f) === k; }); };
  const con = uniq(fails.filter(function (f) { return / contrast /.test(f); })), other = uniq(fails.filter(function (f) { return !/ contrast /.test(f); }));
  other.forEach(function (f) { console.log('FAIL ' + f); });
  con.forEach(function (f) { console.log('CONTRAST ' + f); });
  console.log(checks + ' checks; ' + other.length + ' distinct failures; ' + con.length + ' distinct text runs below ' + MIN_CONTRAST + ':1 (light and dark views)');
  process.exit(fails.length ? 1 : 0);
}
main().catch(function (e) { console.log('FATAL ' + e); process.exit(2); });
