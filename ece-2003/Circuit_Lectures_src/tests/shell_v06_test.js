/* Developer test of the shell 0.6.0 changes on a built C3a or C3b page. Not acceptance.
   Usage: node tests/shell_v06_test.js <absolute path to the built C3a or C3b html>
   Checks, at 1366×768: the fixed caption zone (one hidden copy per caption, box as tall as the tallest, control row
   still from stage to stage); the failed-clip line cleared by Next, Back, another player's control and Voice off
   (ruling 13); Your-turn: an entry exactly ± the stated tolerance is right and 1.5 × the tolerance is not
   (DEFECT-C3A-011, C3B-014), a refused Check clears every mark (C3A-012, C3B-012), no raw "x_ab" field name in any
   message (C3A-013, C3B-013), entries bounded in length (SEC-C3A-006, SEC-C3B-013), boxes in one column (VIS-C3A-021);
   header toggles say their state; no console errors. Prints one line per failure and a summary. */
'use strict';
const path = require('path');
const { chromium } = require('playwright');
const { pageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */

const FILE = process.argv[2];
const VIEW = { width: 1366, height: 768 };
const MAX_LEN = 12;                       /* characters, YT_MAX_LEN in shell 0.6.0 */
const OVER_TOL = 1.5;                     /* × tolerance: an entry this far off must be marked wrong */
const SETTLE_MS = 150;
/* Your-turn answers and tolerance as stated on each page (C3a: A, C3b: V). */
const YT = { C3a: { tol: 0.01, ans: { s: 2, 1: 2, 4: 0.5, surf: 0 } }, C3b: { tol: 0.05, ans: { 2: 10, 3: 7 } } };
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/** Fill the Your-turn boxes from vals {k: text}, press Check, and read marks, feedback text and raw-name hits. */
async function ytCheck(page, vals) {
  return page.evaluate(function (v) {
    Object.keys(v).forEach(function (k) { document.getElementById('yt-' + k).value = v[k]; });
    Array.prototype.find.call(document.querySelectorAll('#yt button'), function (b) { return b.textContent === 'Check'; }).click();
    const fb = document.querySelector('#yt .fb');
    const byKey = {};
    Object.keys(v).forEach(function (k) { byKey[k] = document.getElementById('yt-' + k).parentElement.querySelector('.mark').textContent.trim(); });
    return { marks: Array.prototype.map.call(document.querySelectorAll('#yt .mark'), function (m) { return m.textContent.trim(); }), byKey: byKey,
      fb: fb.textContent, raw: /[A-Za-z]_[A-Za-z0-9{]/.test(fb.textContent), subs: fb.querySelectorAll('sub').length };
  }, vals);
}

/** Run every check. */
async function main() {
  const lec = /C3a_/.test(path.basename(FILE)) ? 'C3a' : 'C3b', Y = YT[lec];
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: VIEW });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', function (m) { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', function (e) { errors.push(String(e)); });
  /* every clip refuses to play, so the failed-clip line can be provoked (test instrumentation, not a page switch) */
  await page.addInitScript(function () { HTMLMediaElement.prototype.play = function () { return Promise.reject(new Error('blocked by test')); }; });
  await page.goto(await pageUrl(FILE));
  await page.evaluate(function () { return document.fonts.ready.then(function () { return true; }); });
  await page.waitForTimeout(SETTLE_MS);

  /* caption zone */
  const cz = await page.evaluate(function () {
    return Array.prototype.map.call(document.querySelectorAll('[data-p]'), function (b) {
      const nar = b.querySelector('.nar'), sz = nar.querySelectorAll('.nar-size'), n = Number(b.querySelector('.pos').textContent.match(/of (\d+)/)[1]);
      const tallest = Math.max.apply(null, Array.prototype.map.call(sz, function (e) { return e.getBoundingClientRect().height; }));
      const tops = [];
      for (let k = 0; k < n; k++) { tops.push(Math.round(b.querySelector('.ctl').getBoundingClientRect().top + scrollY)); b.querySelector('.ctl .n').click(); }
      const hidden = Array.prototype.every.call(sz, function (e) { return getComputedStyle(e).visibility === 'hidden' && e.getAttribute('aria-hidden') === 'true'; });
      return { p: b.dataset.p, n: n, copies: sz.length, hidden: hidden, fits: nar.getBoundingClientRect().height + 0.5 >= tallest, still: tops.every(function (t) { return t === tops[0]; }), tops: tops.join(',') };
    });
  });
  cz.forEach(function (c) {
    ok(c.copies === c.n && c.hidden, c.p + ': one hidden caption copy per stage (' + c.copies + ' of ' + c.n + ')');
    ok(c.fits, c.p + ': narration box as tall as its tallest caption');
    ok(c.still, c.p + ': control row still from stage to stage (' + c.tops + ')');
  });

  /* failed-clip line, ruling 13 */
  const errHidden = function (p) { return page.$eval('[data-p="' + p + '"] .clip-err', function (e) { return e.hidden; }); };
  /** Play s2 (its clip fails) and confirm the line shows. */
  const provoke = async function () { await page.click('[data-p="s2"] .pl'); await page.waitForTimeout(SETTLE_MS); return !(await errHidden('s2')); };
  ok(await provoke(), 'a failed clip shows its line');
  await page.click('[data-p="s2"] .ctl .n'); ok(await errHidden('s2'), 'Next clears the failed-clip line');
  await provoke(); await page.click('[data-p="s2"] .ctl .b'); ok(await errHidden('s2'), 'Back clears the failed-clip line');
  await provoke(); await page.click('[data-p="s3"] .ctl .n'); ok(await errHidden('s2'), "another player's Next clears the failed-clip line");
  await provoke(); await page.click('[data-p="s3"] .pl'); await page.waitForTimeout(SETTLE_MS);
  ok(await errHidden('s2'), "another player's Play clears this player's failed-clip line");
  await provoke(); await page.uncheck('[data-p="s2"] .spk'); ok(await errHidden('s2'), 'Voice off clears the failed-clip line');

  /* Your turn */
  const keys = Object.keys(Y.ans);
  const exact = {}; keys.forEach(function (k) { exact[k] = String(Y.ans[k]); });
  for (const k of keys) for (const sgn of [-1, 1]) {
    const v = Object.assign({}, exact); v[k] = (Y.ans[k] + sgn * Y.tol).toFixed(2);
    let r = await ytCheck(page, v);
    ok(r.marks.every(function (m) { return m === '✓ right'; }), 'Your turn: ' + k + ' = ' + v[k] + ' (edge of ±' + Y.tol + ') is right: ' + r.marks.join(' | '));
    v[k] = (Y.ans[k] + sgn * OVER_TOL * Y.tol).toFixed(3);
    r = await ytCheck(page, v);
    ok(r.byKey[k] === '✗ not yet' && !r.raw, 'Your turn: ' + k + ' = ' + v[k] + ' is wrong, message without raw names: ' + r.fb.slice(0, 80));
  }
  await ytCheck(page, exact);
  const ref = Object.assign({}, exact); ref[keys[0]] = 'abc';
  let r = await ytCheck(page, ref);
  ok(r.marks.every(function (m) { return m === ''; }) && /Enter a number/.test(r.fb), 'a refused Check clears every mark: ' + r.marks.join(' | '));
  ok(!r.raw && (lec === 'C3b' ? r.subs === 1 : true), 'refusal names the field as a symbol, not raw text: ' + r.fb);
  ref[keys[0]] = '1'.repeat(MAX_LEN + 1);
  r = await ytCheck(page, ref);
  ok(/Enter a number/.test(r.fb) && r.marks.every(function (m) { return m === ''; }), 'an entry longer than ' + MAX_LEN + ' characters is refused');
  const lay = await page.evaluate(function () {
    const ins = document.querySelectorAll('#yt input');
    return { max: Array.prototype.every.call(ins, function (i) { return i.getAttribute('maxlength') === '12'; }),
      lefts: Array.prototype.map.call(ins, function (i) { return Math.round(i.getBoundingClientRect().left); }) };
  });
  ok(lay.max, 'every Your-turn box has maxlength 12');
  ok(lay.lefts.every(function (x) { return x === lay.lefts[0]; }), 'Your-turn boxes in one column: ' + lay.lefts.join(','));

  /* header toggles */
  const tg = await page.evaluate(function () { return ['motion', 'theme'].map(function (id) { const b = document.getElementById(id); return b.querySelector('.tstate').textContent + '|' + b.getAttribute('aria-pressed'); }); });
  ok(tg.every(function (t) { return t === ' · off|false'; }), 'header toggles say off when not pressed: ' + tg.join(', '));
  await page.click('#theme');
  ok((await page.textContent('#theme .tstate')) === ' · on', 'Dark view says on when dark');

  ok(errors.length === 0, 'console errors: ' + errors.join(' | '));
  await browser.close();
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log(checks + ' checks; ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
}

main().catch(function (e) { console.log('FATAL ' + e); process.exit(2); });
