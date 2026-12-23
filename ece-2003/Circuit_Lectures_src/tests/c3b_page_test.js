/* Developer test of C3b v3.5.11 (shell 0.5.0, circuit core 0.2.0, one scrolling page). Not acceptance.
   Usage: node tests/c3b_page_test.js <absolute path to the built C3b html>
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage with no clipped box, no overlapping SVG labels, and text contrast
   ≥ 4.5:1 in both views. Then the lab (random slider sweep against a hand solution, loop sums, trace rules), experiments,
   exit ticket, theme memory, Freeze dots, Voice on and Restart. v3.4.0 adds: title, no "C3a"/"C3b" in anything a student
   sees or hears, the conservation-of-energy wording, filled shapes, the slide 3 loop arrows clear of the labels, and the
   v_{R2} subscripts. v3.5.0 adds: loops KVL1–KVL3, the Your-turn problem and its feedback, the checked exit ticket, the
   colour key, shown loop rows that balance, no "−0", the test charge kept walking through a slider move, R2's marks kept
   on slide 4, one player at a time, Voice off stopping the clip, Play at the last stage, and a failed clip's message.
   Prints one line per failure and a summary. */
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
    const disc = isSvg && el.previousElementSibling && el.previousElementSibling.tagName === 'circle' ? el.previousElementSibling : null;   /* text on a filled disc (the test charge q) */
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

/** Hand solution of the C3a circuit: node voltages (V). */
function hand(V, R1, R2, R3, R4) { const rp = R2 * (R3 + R4) / (R2 + R3 + R4), i1 = V / (R1 + rp), vA = i1 * rp; return { 1: V, A: vA, B: vA / (R3 + R4) * R4 }; }

/** Slide 3 stage 1: the inked pixels of the loop arrows (arcs and heads) against the inked pixels of the v_R2, v_R3, v_R4
    and R2 labels, from two screenshots of the figure (arrows alone, labels alone), decoded on a blank page. Records the
    closest approach in viewBox units, and the arrow paths and loop numbers. */
const INK_DIFF = 60;                      /* summed |ΔRGB| from the empty figure that counts as ink */
const MIN_GAP = 1;                        /* viewBox units: the arrows must stay at least this far from the labels' ink */
async function arrowsClear(page, tag) {
  const svgEl = page.locator('#s3-svg svg');
  const solo = function (which) {         /* show only the arrows ('cw'), only the four labels ('lab') or nothing ('none'); null restores */
    return page.evaluate(function (w) {
      const svg = document.getElementById('s3-svg').querySelector('svg'), g = document.getElementById('s3-cw');
      const isLab = function (t) { return t.tagName === 'text' && /^(v ?R[234]|R2 = )/.test(t.textContent.replace(/\s+/g, ' ').trim()); };
      svg.querySelectorAll('*').forEach(function (e) {
        if (!w) { e.style.removeProperty('visibility'); return; }
        const keep = w === 'none' ? false : w === 'cw' ? (e === g || g.contains(e)) && e.tagName !== 'text' : isLab(e) || (e.closest('text') && isLab(e.closest('text')));
        e.style.setProperty('visibility', keep ? 'visible' : 'hidden');
      });
    }, which);
  };
  await solo('none'); const shot0 = (await svgEl.screenshot()).toString('base64');   /* the same crop with the figure empty: anything else in it (the sticky tabs) is not ink */
  await solo('cw'); const shotA = (await svgEl.screenshot()).toString('base64');
  await solo('lab'); const shotL = (await svgEl.screenshot()).toString('base64');
  await solo(null);
  const geo = await page.evaluate(function () {
    const svg = document.getElementById('s3-svg').querySelector('svg'), g = document.getElementById('s3-cw');
    return { scale: svg.viewBox.baseVal.width / svg.getBoundingClientRect().width, bg: getComputedStyle(document.body).backgroundColor, op: g.getAttribute('opacity'),
      d: Array.prototype.map.call(g.querySelectorAll('path'), function (p) { return p.getAttribute('d') + ' ' + p.getAttribute('stroke-width'); }),
      nums: Array.prototype.map.call(g.querySelectorAll('text'), function (t) { return t.textContent + '@' + t.getAttribute('x') + ',' + t.getAttribute('y') + ' ' + t.getAttribute('class'); }) };
  });
  const blank = await page.context().newPage();
  const gap = await blank.evaluate(async function (a) {
    const load = function (b64) { return new Promise(function (res) { const im = new Image(); im.onload = function () { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); res(x.getImageData(0, 0, im.width, im.height)); }; im.src = 'data:image/png;base64,' + b64; }); };
    const Z = await load(a.Z), A = await load(a.A), L = await load(a.L);
    const ink = function (D) { const pts = []; for (let y = 0; y < D.height; y++) for (let x = 0; x < D.width; x++) { const k = 4 * (y * D.width + x); if (Math.abs(D.data[k] - Z.data[k]) + Math.abs(D.data[k + 1] - Z.data[k + 1]) + Math.abs(D.data[k + 2] - Z.data[k + 2]) > a.th) pts.push([x, y]); } return pts; };
    const pa = ink(A), pl = ink(L);
    let best = Infinity;
    pa.forEach(function (p) { pl.forEach(function (q) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) best = d; }); });
    return { best: best, na: pa.length, nl: pl.length, dpr: devicePixelRatio };
  }, { Z: shot0, A: shotA, L: shotL, th: INK_DIFF });
  await blank.close();
  if (process.env.SHOTS) require('fs').writeFileSync(process.env.SHOTS + '/arrows_' + tag.replace(/[^a-z0-9]+/gi, '_') + '.png', await svgEl.screenshot());
  const dpr = await page.evaluate(function () { return devicePixelRatio; });
  const units = gap.best / dpr * geo.scale;
  ok(gap.na > 100 && gap.nl > 100, tag + ': ink found, arrows ' + gap.na + ' px, labels ' + gap.nl + ' px');
  ok(units >= MIN_GAP, tag + ': loop arrows come within ' + units.toFixed(1) + ' viewBox units of a label');
  ok(geo.op === '1', tag + ': slide 3 stage 1 shows the loop arrows');
  ok(geo.d.join('|') === 'M231.0,212.0 A24,24 0 1,1 243.0,232.8 2.8|M471.0,188.0 A17,17 0 1,1 479.5,202.7 2.8', tag + ': loop arrow paths ' + geo.d.join('|'));
  ok(geo.nums.join('|') === 'KVL1@255,182 tl f-blue|KVL2@488,169 tl f-blue', tag + ': loop labels ' + geo.nums.join('|'));
  console.log(tag + ': loop arrows, closest ink to a label ' + units.toFixed(1) + ' viewBox units (' + (gap.best / dpr).toFixed(1) + ' CSS px)');
}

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
      await check(page, tag0 + ' ' + p + ' stage ' + (k + 1), true);
      if (p === 's3' && k === 0) await arrowsClear(page, tag0);
      if (k < n - 1) await box.locator('.ctl .n').click();
    }
  }
  for (const b of await page.$$('#s5-ticket button')) await b.click();
  for (const b of await page.$$('#exps button[data-ans]')) await b.click();
  await page.click('#preBtn');
  await page.waitForTimeout(300);
  await check(page, tag0 + ' answers shown', true);
  for (let i = 0; i < 4; i++) { await page.click('#exps button[data-set="' + i + '"]'); await page.waitForTimeout(300); await check(page, tag0 + ' experiment ' + (i + 1) + ' set up', true); }
  /* filled shapes: every .bgf shape is filled with the page colour, so no wire shows through */
  const fills = await page.evaluate(function () { const bg = getComputedStyle(document.body).backgroundColor; return Array.prototype.map.call(document.querySelectorAll('svg .bgf, svg .bgf > *'), function (e) { return getComputedStyle(e).fill === bg; }); });
  ok(fills.length >= 14 && fills.every(Boolean), tag0 + ': filled shapes ' + fills.length + ' ' + fills.filter(function (f) { return !f; }).length + ' not page colour');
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
  ok((await txt('lab-n1')) === 'node 1 · 12 V' && (await txt('lab-nA')) === 'node A · 6 V' && (await txt('lab-nB')) === 'node B2 V', 'lab default node voltages');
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
    const shownV = function (t) { return Number(t.match(/(−?[0-9.]+) V$/)[1].replace('−', '-')); };   /* V as displayed */
    ok(Math.abs(shownV(got.n1) - h[1]) <= SHOWN_TOL && Math.abs(shownV(got.nA) - h.A) <= SHOWN_TOL && Math.abs(shownV(got.nB) - h.B) <= SHOWN_TOL,
      'sweep ' + JSON.stringify([V, R]) + ' node voltages ' + JSON.stringify(got));
    ok(got.sums.length === 3 && got.sums.every(function (s) { return s === '0'; }), 'sweep ' + JSON.stringify([V, R]) + ' loop sums ' + got.sums);
    const rows = await page.$$eval('#lab-kvl .kcl .eq2', function (es) { return es.map(function (e) { return e.textContent; }); });
    rows.forEach(function (r) {           /* the shown terms add to the shown sum (PPR-C3B-006), and no term reads −0 (DEFECT-C3B-005) */
      const parts = r.split('=').filter(Boolean), terms = parts[0].replace(/\(−/g, '(-').replace(/−/g, ' -').replace(/\+/g, ' +').replace(/[()]/g, '').split(/\s+/).filter(Boolean).map(Number);
      ok(Math.abs(terms.reduce(function (a, c) { return a + c; }, 0) - Number(parts[1])) < 1e-9 && !/[−-]0(?![.0-9])/.test(r), 'sweep ' + JSON.stringify([V, R]) + ' shown row balances: ' + r);
    });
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
  ok((await txt('lab-Vo')) === '24 V' && (await txt('lab-vt1')) === ' = 12 V' && (await txt('lab-vt3')) === ' = 8 V' && (await txt('lab-nB')) === 'node B4 V', 'Experiment 1 sets 24 V');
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
  ok((await txt('s4-vt2')) === ' = ?' && (await txt('s4-vp2')) === '−' && (await page.getAttribute('#s4-vl2', 'class')) === 'tl f-ink', 'slide 4 stage 1: R2 flipped, v_R2 unknown in neutral ink');
  await page.click('[data-p="s4"] .ctl .n');
  ok((await txt('s4-vt2')) === ' = −6 V' && (await txt('s4-vp2')) === '−', 'slide 4 stage 2: v_R2 = −6 V with R2 flipped');
  for (let k = 0; k < 2; k++) { await page.click('[data-p="s4"] .ctl .n'); ok((await txt('s4-vp2')) === '−', 'slide 4 stage ' + (k + 3) + ': R2 marks kept'); }
  for (let k = 0; k < 3; k++) await page.click('[data-p="s4"] .ctl .b');
  /* Pause motion: dots stand still */
  const dotPos = function () { return page.$eval('#lab-dots', function (g) { return Array.prototype.map.call(g.children, function (c) { return c.getAttribute('cx'); }).join(); }); };
  await page.click('#motion');
  const a = await dotPos(); await page.waitForTimeout(300); const b = await dotPos();
  ok(a === b && (await page.getAttribute('#motion', 'aria-pressed')) === 'true', 'Freeze dots stops the dots');
  await page.click('#motion'); await page.waitForTimeout(300);
  ok((await dotPos()) !== b, 'Resume dots moves the dots again');
  /* Voice on starts ticked; Play speaks on every player, from its first stage; Restart goes back to stage 1 and plays */
  let heard = 0;
  for (const p of ['op', 's1', 's2', 's3', 's4', 's5']) {
    const box = '[data-p="' + p + '"]';
    ok(await page.isChecked(box + ' .spk'), p + ': Voice on starts ticked');
    ok((await page.textContent(box + ' label.vo')) === ' Voice on' && (await page.getAttribute(box + ' .spk', 'role')) === 'switch', p + ': Voice on switch');
    await page.click(box + ' .rs'); await page.waitForTimeout(30);
    ok((await page.textContent(box + ' .pos')).indexOf('Stage 1 of') === 0 && (await page.textContent(box + ' .pl')) === '❚❚ Pause', p + ': Restart plays from stage 1');
    await page.waitForTimeout(250);
    const c = +(await page.getAttribute('html', 'data-clips'));
    ok(c > heard, p + ': Play speaks (clips ' + c + ')'); heard = c;
    await page.click(box + ' .pl');
  }
  /* narration subscripts: slide 3 stage 3 shows v_R2 as italic v with subscript R2 */
  await page.click('[data-p="s3"] .rs'); await page.click('[data-p="s3"] .pl');
  await page.click('[data-p="s3"] .ctl .n'); await page.click('[data-p="s3"] .ctl .n');
  const subs = await page.$eval('[data-p="s3"] .txt', function (t) { return { i: Array.prototype.map.call(t.querySelectorAll('i'), function (e) { return e.textContent; }).join(), sub: Array.prototype.map.call(t.querySelectorAll('sub'), function (e) { return e.textContent; }).join(), raw: t.textContent }; });
  ok(subs.i === 'v,v,v' && subs.sub === 'R2,R3,R4' && subs.raw.indexOf('_{') < 0 && subs.raw.indexOf('vR2 = vR3 + vR4 = 6 volts') > 0, 'slide 3 stage 3 subscripts ' + JSON.stringify(subs));
  await page.click('[data-p="s4"] .rs'); await page.click('[data-p="s4"] .pl');
  for (let k = 0; k < 2; k++) await page.click('[data-p="s4"] .ctl .n');
  ok((await page.$eval('[data-p="s4"] .txt', function (t) { return Array.prototype.map.call(t.querySelectorAll('sub'), function (e) { return e.textContent; }).join(); })) === 'R3,A,B', 'slide 4 stage 3 subscripts R3, A, B');
  /* v3.4.0 wording: title, no lecture codes, conservation of energy */
  const seen = await page.evaluate(function () { return document.body.innerText; });
  ok((await page.title()) === "Kirchhoff's Voltage Law (KVL) v3.5.11" && (await page.textContent('h1')) === "Kirchhoff's Voltage Law (KVL)" && (await page.textContent('#badge')) === 'v3.5.11', 'title, heading and badge');
  ok(JSON.stringify(await page.$$eval('#slide-5 .navline a', function (a) { return a.map(function (x) { return x.getAttribute('href'); }); })) === '["C3a_Kirchhoffs_Current_Law_v3.5.11.html","C4_Passive_Sign_Convention_and_Power_Balance_v2.0.10.html"]', 'v3.5.11: Previous and Next links in order C1 → C2 → C3a → C3b → C4');
  ok(!/C3[ab]/.test(seen), 'no C3a/C3b on screen: ' + (seen.match(/.{0,30}C3[ab].{0,30}/) || [''])[0]);
  const notesAll = await page.evaluate(function () { const m = document.querySelector('script').textContent.match(/const NOTES = (\[.*?\]);\n/); return m ? m[1] : ''; });
  ok(notesAll.length > 1000, 'narration text found');
  ok(!/C3[ab]/.test(notesAll) && !/v R\d|v [AB]\b/.test(notesAll), 'narration names no lecture code and writes no "v R2"');
  ['Why KVL holds: energy is conserved around a loop', 'energy is conserved around the loop, as charge is conserved at a node (KCL)', 'Why it holds: conservation of energy (slide 1).', 'KVL1 + KVL2 = KVL3', 'Colour key', 'potential rise', 'an error',
   '1845, current law (the KCL lecture)', '1845, voltage law (this lecture)', 'charge is conserved', 'energy is conserved',
   'Grey dots show the currents found in the KCL lecture: 3 A, 2 A, 1 A.'].forEach(function (w) { ok(seen.indexOf(w) >= 0, 'on screen: ' + w); });
  ['the current law from the KCL lecture', 'The current law comes from conservation of charge. The voltage law comes from conservation of energy.',
   'It is conservation of energy, in the same way that KCL is conservation of charge.', 'Here is the circuit from the KCL lecture:',
   'With the 3 KCL equations from the KCL lecture,', 'Just as with currents in the KCL lecture,'].forEach(function (w) { ok(notesAll.indexOf(w) >= 0, 'narration: ' + w); });
  ok((await page.textContent('#op-n text')) === 'KCL: currents where branches meet' && (await page.textContent('#op-l text')) === 'KVL: voltages around closed paths'
    && (await page.getAttribute('#op-l text', 'class')) === 'tl', 'opening stage 2 and 3 labels (KVL label neutral, v3.5.0)');
  ok((await page.textContent('#opening svg')).indexOf('Kirchhoff, age 21, Königsberg') >= 0 && (await page.$$('#opening img')).length === 0, 'opening keeps the Kirchhoff label, no portrait');
  ok((await page.textContent('#motion')) === 'Freeze dots', 'Freeze dots button');
  /* v3.5.0: lab loop names, Your turn, exit ticket, slider keeps the walk */
  ok((await txt('lab-kvl')).indexOf('KVL1, left window') >= 0 && (await txt('lab-kvl')).indexOf('KVL3, outer loop') >= 0, 'lab rows named KVL1–KVL3');
  await page.fill('#yt-2', 'x'); await page.click('#yt button.pri');
  ok((await txt('yt')).indexOf('Enter a number in every box first') >= 0, 'Your turn refuses a non-number');
  await page.fill('#yt-2', '26'); await page.fill('#yt-3', '13'); await page.click('#yt button.pri');
  const yw = (await page.textContent('#yt .fb')).replace(/\s+/g, ' ');
  ok(yw.indexOf('You added vR1 to the source') >= 0 && yw.indexOf('You added vR4 instead of subtracting it') >= 0, 'Your turn names the two errors: ' + yw);
  await page.fill('#yt-2', '10.04'); await page.fill('#yt-3', '6.96'); await page.click('#yt button.pri');
  ok((await page.textContent('#yt .fb')).indexOf('Both right') === 0, 'Your turn accepts within 0.05 V');
  await page.fill('#yt-2', '10.06'); await page.click('#yt button.pri');
  ok((await page.textContent('#yt .fb')).indexOf('Both right') < 0, 'Your turn refuses 0.06 V off');
  await page.click('#yt-lab');
  ok((await txt('lab-Vo')) === '18 V' && (await txt('lab-vt2')) === ' = 10 V' && (await txt('lab-vt3')) === ' = 7 V', 'Your turn set up in the lab');
  const tq = await page.$$('#s5-ticket .q');
  ok(tq.length === 4, 'four exit questions');
  for (const q of tq) {
    await (await q.$('.opts button:not([data-ok])')).click(); const no = await q.$eval('.fb', function (e) { return e.textContent; });
    await (await q.$('.opts button[data-ok]')).click(); const yes = await q.$eval('.fb', function (e) { return e.textContent; });
    ok(no.indexOf('✗ Not this one. Slide ') === 0 && yes.indexOf('✓ Right. Slide ') === 0, 'exit ticket feedback names the slide: ' + yes.slice(0, 40));
  }
  await page.click('#lab-reset');
  const walkAt = function () { return page.$eval('#lab-walk g', function (g) { return g.getAttribute('transform'); }); };
  await page.waitForTimeout(900);
  const w0 = await walkAt();
  await set('lab-R4', 2.5); await page.waitForTimeout(40);
  const w1 = await walkAt();
  const yOf = function (t) { return Number(t.match(/,([0-9.]+)\)/)[1]); };   /* KVL1 starts at (100, 260) and climbs the source branch */
  ok(yOf(w0) < 200 && yOf(w1) <= yOf(w0), 'a slider move keeps the test charge where it was (DEFECT-C3B-010): ' + w0 + ' → ' + w1);
  await page.click('#lab-reset');
  /* theme memory */
  await page.click('#theme');
  ok((await page.evaluate(function () { return localStorage.getItem('ece2003-theme'); })) === 'dark', 'theme stored as ece2003-theme');
  await page.reload();
  ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.getAttribute('#theme', 'aria-pressed')) === 'true' && (await page.textContent('#theme')) === 'Dark view', 'theme remembered after reload, one button name');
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
  console.log(checks + ' checks; ' + other.length + ' distinct failures; ' + con.length + ' distinct text runs below ' + MIN_CONTRAST + ':1 (both views)');
  process.exit(fails.length ? 1 : 0);
}
main().catch(function (e) { console.log('FATAL ' + e); process.exit(2); });
