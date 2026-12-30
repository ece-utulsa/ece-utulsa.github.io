/* Developer test of PAGE SHELL v0.7 (shell/v07/shell.js), Weeks 1–4 fix pass (29 Dec 2026). Not an acceptance test.
   Usage: NODE_PATH=<playwright> node tests/shell_v07_test.js
   It writes a TEST-ONLY page (never shipped: it lives in the system temp folder) from core/v3/circuit_core.js, shell/v07
   and a small test lecture with one staged player, stage chips, a checked exit ticket, one Your-turn problem and the
   worksheet, then checks in Chrome: worksheet bound on write and per-field load (item 1), Clear my answers (D7), exit
   tolerance edge, stated tolerance and clear-on-edit (item 6), one render per chip press (item 4), the failed-clip line
   cleared by Next, Back, Restart, Voice off and a chip (item 7), clocks running while frozen and the frame loop idle when
   nothing moves and moving once a ticker is added (item 8, CQ-C10-001), subscripts in chips and captions (item 12), Your turn Check and Hint, no Show
   solution (D1), and Export. The test page alone exposes window.testHooks; the shipped shell has no global. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const { pageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */

/* ═══ CONSTANTS ═══ */
const SRC = path.resolve(__dirname, '..');
const PAGE = path.join(os.tmpdir(), 'shell_v07_testpage.html');
const KEY = 'ece2003-T7-worksheet';             /* the test lecture's worksheet key (LECTURE_ID T7) */
const BAD_CLIP = 'data:audio/mpeg;base64,AAAA'; /* a clip that cannot play, so the failed-clip line shows */
const CLOCK_WAIT_MS = 1200;                     /* ms to let clocks run (CLOCK_MS is 250) */
const IDLE_WAIT_MS = 600;                       /* ms to count frame requests while nothing moves */

/* ═══ TEST PAGE ═══ */
const BODY = `
<div class="hbtns"><button id="motion" aria-pressed="false">Freeze dots</button><button id="theme" aria-pressed="false">Dark view</button></div>
<main>
<section id="s1"><div class="grid" data-p="s1"><div>
<div class="fig"><svg viewBox="0 0 200 60" id="fig1"><g id="dots"></g><g class="st" data-s="2"><text id="p2" x="10" y="20">two</text></g><g class="st" data-s="1" data-to="1"><text id="p1" x="10" y="40">one</text></g></svg></div>
<div class="ctl"></div><div class="chips" id="s1-chips"><span class="w">Watch:</span></div>
<div class="nar"><span class="cue">1</span><span class="txt" aria-live="polite"></span></div></div>
<div class="side"><div class="row st" data-s="1">r1</div><div class="row st" data-s="2">r2</div><div class="row st" data-s="3">r3</div></div></div></section>
<section id="sum"><div class="side exit"><h3>Exit ticket</h3><ol>
<li>q1 <input data-ans="10" data-slide="1" aria-label="answer 1"></li>
<li>q2 <input data-ans="-0.5" data-slide="2" aria-label="answer 2"></li>
<li>q3 <select data-ans="left" data-slide="3" aria-label="answer 3"><option value="">choose</option><option value="left">left</option><option value="right">right</option></select></li></ol>
<button class="pri" id="exitchk">Check my answers</button> <span id="exitres" class="ts2" aria-live="polite"></span></div></section>
<section id="your-turn"><div class="box yt" id="yt1"></div></section>
<section id="experiments"><div>
<label>Name <input data-k="name"></label><label>Section <input data-k="section"></label><label>Date <input data-k="date" type="date"></label></div>
<div class="xp"><b>Experiment 1: One</b><textarea data-k="e1" rows="2" aria-label="your answer to experiment 1"></textarea></div>
<div class="xp"><b>Experiment 2: Two</b><textarea data-k="e2" rows="2" aria-label="your answer to experiment 2"></textarea></div>
<div class="xp"><b>Experiment 3: Three</b><textarea data-k="e3" rows="2" aria-label="your answer to experiment 3"></textarea></div>
<div class="xp"><b>Experiment 4: Four</b><textarea data-k="e4" rows="2" aria-label="your answer to experiment 4"></textarea></div>
<button class="pri" id="wsexp">Export worksheet</button> <span class="ts2" id="wsnote" aria-live="polite">Saves in this browser.</span></section></main>`;
const LECTURE = `
const NOTES = [['Stage one shows R_eq.', 'Stage two shows v_{R2}.', 'Stage three.']];
const CLIPS = [['${BAD_CLIP}', '${BAD_CLIP}', '${BAD_CLIP}']];
const LECTURE_ID = 'T7', LECTURE_TITLE = 'Shell test', LECTURE_VERSION = 'v0.0.0', WORKSHEET_KEY = 'ece2003-T7-worksheet';
const CHIPS = { s1: ['R_eq', 'v_{R2}', ['i', 'L']] };
const YOUR_TURN = [{ id: 'yt1', problem: ['Find i_1 and v_2.', 'Second paragraph with R_1.'], tol: 0.01,
  fields: [{ k: 'a', name: 'i_1', ans: 2.5, unit: 'A' }, { k: 'b', name: 'v_2', ans: -1.2, unit: 'V', tol: 0.05 }],
  wrong: [{ k: 'a', val: 5, msg: 'You doubled R_1.' }], hints: ['Use Ohm with R_1.', 'Add the drops.'], done: 'Both right.' }];
const renders = [];
let flow = null;
function startLecture() {
  initTheme(); initMotion();
  flow = Flow($('dots'), [[0, 10], [200, 10]], 1, DOT_STYLE.colour, 'f-blue');
  staged('s1', 0, function (s) { renders.push(s); });
  exitCheck(); yourTurns(YOUR_TURN); worksheet();
  window.testHooks = { renders: renders, addClock: addClock, stageOf: stageOf, yourTurn: yourTurn, tickers: tickers };
}
startLecture();`;
/** Write the test-only page. */
function writePage() {
  const read = function (p) { return fs.readFileSync(path.join(SRC, p), 'utf8'); };
  const js = "(function () {\n'use strict';\n" + read('core/v3/circuit_core.js') + '\n' + read('shell/v07/shell.js') + '\n' + LECTURE + '\n})();\n';
  fs.writeFileSync(PAGE, '<!DOCTYPE html><html lang="en" data-theme="light"><head><meta charset="utf-8"><title>shell v07 test page</title><style>'
    + read('shell/v07/shell.css') + '</style></head><body>' + BODY + '<script>' + js + '</script></body></html>');
}

/* ═══ CHECKS ═══ */
let pass = 0, fail = 0;
/** Record one check. */
function ok(cond, what) { if (cond) pass++; else { fail++; console.log('FAIL', what); } }
/** Open the test page with localStorage preset to kv (object) and a requestAnimationFrame counter. */
async function open(browser, kv) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
  await ctx.addInitScript(function (kv) {
    if (kv) Object.keys(kv).forEach(function (k) { localStorage.setItem(k, kv[k]); });
    const raf = window.requestAnimationFrame.bind(window);
    window.rafCount = 0;
    window.requestAnimationFrame = function (f) { window.rafCount++; return raf(f); };
  }, kv || null);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', function (e) { errs.push(String(e)); });
  page.on('console', function (m) { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(await pageUrl(PAGE));
  return { ctx: ctx, page: page, errs: errs };
}

/** Run every check. */
async function main() {
  writePage();
  const browser = await chromium.launch();
  try {
    /* — clean load — */
    let { ctx, page, errs } = await open(browser, { 'ece2003-theme': 'light', 'other-tool-key': 'keep' });
    ok(errs.length === 0, 'no page errors on load: ' + errs.join(' | '));

    /* frame loop: dots made after initMotion() move (the loop starts when a ticker is added) */
    const cx = function () { return page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#dots circle'), function (c) { return c.getAttribute('cx'); }).join(','); }); };
    const cx0 = await cx();
    await page.waitForTimeout(300);
    ok(cx0 !== '' && cx0 !== (await cx()), 'dots added after initMotion() move');

    /* item 12: subscripts in chips and captions */
    const sub = await page.evaluate(function () {
      const c = document.querySelectorAll('#s1-chips button');
      return { c0: c[0].innerHTML, a0: c[0].getAttribute('aria-label'), c1: c[1].innerHTML, c2: c[2].innerHTML,
        cap: document.querySelector('.nar-live .txt').innerHTML, size: document.querySelectorAll('.nar-size').length };
    });
    ok(sub.c0 === '1 <i>R</i><sub>eq</sub>', 'chip R_eq as italic R, subscript eq: ' + sub.c0);
    ok(sub.a0 === 'Play stage 1: R eq', 'chip aria-label in words: ' + sub.a0);
    ok(sub.c1 === '2 <i>v</i><sub>R2</sub>', 'chip v_{R2}: ' + sub.c1);
    ok(sub.c2 === '3 i<sub>L</sub>', 'chip [i, L] kept: ' + sub.c2);
    ok(sub.cap === 'Stage one shows <i>R</i><sub>eq</sub>.', 'caption subscript: ' + sub.cap);
    ok(sub.size === 3, 'one hidden caption copy per stage (box sized by the font on screen)');

    /* item 4: one render per chip press, stage reached, parts and rows follow */
    const chip = await page.evaluate(function () {
      const r = window.testHooks.renders, n0 = r.length;
      document.querySelectorAll('#s1-chips button')[2].click();
      const n1 = r.length, last = r[r.length - 1];
      return { renders: n1 - n0, last: last, stageOf: window.testHooks.stageOf.s1,
        pos: document.querySelector('[data-p="s1"] .pos').textContent,
        p1off: document.querySelector('#p1').parentNode.classList.contains('off'), p2off: document.querySelector('#p2').parentNode.classList.contains('off'),
        now: document.querySelector('.row.now').textContent, pressed: document.querySelectorAll('#s1-chips button')[2].getAttribute('aria-pressed') };
    });
    ok(chip.renders === 1, 'one chip press, one render (got ' + chip.renders + ')');
    ok(chip.last === 3 && chip.stageOf === 3 && chip.pos === 'Stage 3 of 3', 'chip 3 reaches stage 3 (extra gets the stage from 1)');
    ok(chip.p1off && !chip.p2off, 'data-to part hidden after its stage, data-s part shown');
    ok(chip.now === 'r3' && chip.pressed === 'true', 'row ringed and chip pressed');

    /* item 7: the failed-clip line, cleared by Next, Back, Restart, Voice off and a chip */
    const errVisible = function () { return page.evaluate(function () { return !document.querySelector('[data-p="s1"] .clip-err').hidden; }); };
    await page.waitForFunction(function () { return !document.querySelector('[data-p="s1"] .clip-err').hidden; });
    ok(await errVisible(), 'failed clip shows the line');
    for (const [name, sel] of [['Back', '.ctl .b'], ['Next', '.ctl .n']]) {
      await page.click('[data-p="s1"] .ctl .pl');
      await page.waitForFunction(function () { return !document.querySelector('[data-p="s1"] .clip-err').hidden; });
      await page.click('[data-p="s1"] ' + sel);
      ok(!(await errVisible()), name + ' clears the failed-clip line');
    }
    for (const [name, sel] of [['Restart', '[data-p="s1"] .ctl .rs'], ['a chip', '#s1-chips button']]) {
      await page.click('[data-p="s1"] .ctl .pl');
      await page.waitForFunction(function () { return !document.querySelector('[data-p="s1"] .clip-err').hidden; });
      /* read the line in the same task as the press: Restart and a chip play again, and that clip fails a moment later */
      const hiddenNow = await page.evaluate(function (q) { document.querySelector(q).click(); return document.querySelector('[data-p="s1"] .clip-err').hidden; }, sel);
      ok(hiddenNow, name + ' clears the failed-clip line');
    }
    await page.click('[data-p="s1"] .ctl .pl');
    await page.waitForFunction(function () { return !document.querySelector('[data-p="s1"] .clip-err').hidden; });
    await page.uncheck('[data-p="s1"] .spk');
    ok(!(await errVisible()), 'Voice off clears the failed-clip line');

    /* item 6: exit ticket */
    const ex = await page.evaluate(function () {
      const ins = document.querySelectorAll('.exit [data-ans]'), out = {};
      const marks = function () { return Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent.trim(); }); };
      out.tol = (document.querySelector('.exit-tol') || {}).textContent;
      out.max = ins[0].getAttribute('maxlength');
      const run = function (a, b, c) { ins[0].value = a; ins[1].value = b; ins[2].value = c; document.querySelector('#exitchk').click(); return marks().concat([document.querySelector('#exitres').textContent]); };
      out.edge = run('10.2', '−0.51', 'left');
      out.edge2 = run('9.8', '-0.49', 'right');
      out.over = run('10.21', '−0.52', '');
      out.nan = run('abc', '1234567890123', 'left');
      ins[0].value = '10'; ins[0].dispatchEvent(new Event('input'));
      out.afterEdit = marks()[0] + '|' + document.querySelector('#exitres').textContent;
      return out;
    });
    ok(/±2 %/.test(ex.tol || ''), 'exit tolerance stated on the page: ' + ex.tol);
    ok(ex.max === '12', 'exit box maxlength 12');
    ok(ex.edge.join('|') === '✓|✓|✓|3 of 3 right.', 'answers exactly at ±2 % accepted (10.2 for 10, −0.51 for −0.5): ' + ex.edge.join('|'));
    ok(ex.edge2.slice(0, 2).join('|') === '✓|✓' && /try again \(slide 3\)/.test(ex.edge2[2]), 'lower edge accepted, wrong choice names its slide: ' + ex.edge2.join('|'));
    ok(/try again \(slide 1\)/.test(ex.over[0]) && /try again \(slide 2\)/.test(ex.over[1]) && /choose an answer/.test(ex.over[2]) && ex.over[3] === '0 of 3 right.', 'just past the edge refused, empty choice asks for one: ' + ex.over.join('|'));
    ok(/enter a number/.test(ex.nan[0]) && /enter a number/.test(ex.nan[1]), 'non-number and over-long entry refused with the reason');
    ok(ex.afterEdit === '|', 'editing an answer clears its mark and the score: ' + ex.afterEdit);

    /* D1: Your turn */
    const yt = await page.evaluate(function () {
      const h = document.querySelector('#yt1'), btn = function (t) { return Array.prototype.find.call(h.querySelectorAll('button'), function (b) { return b.textContent.indexOf(t) === 0; }); };
      const a = h.querySelector('#yt1-a'), b = h.querySelector('#yt1-b'), fb = h.querySelector('.fb'), out = {};
      const marks = function () { return Array.prototype.map.call(h.querySelectorAll('.mark'), function (m) { return m.textContent.trim(); }).join('|'); };
      out.paras = h.querySelectorAll('p').length; out.prob = h.querySelector('p').innerHTML;
      out.tol = h.querySelector('.yt-tol').textContent;
      out.solution = !!btn('Show solution'); out.max = a.getAttribute('maxlength');
      btn('Check').click(); out.blank = fb.textContent + '#' + marks();
      a.value = '2.51'; b.value = '−1.25'; btn('Check').click(); out.edge = marks() + '#' + fb.textContent;
      a.value = '5'; b.value = '-1.3'; btn('Check').click(); out.wrong = marks() + '#' + fb.innerHTML;
      a.value = '2.6'; a.dispatchEvent(new Event('input')); out.cleared = marks();
      btn('Check').click(); out.retry = fb.textContent;
      btn('Hint').click(); out.h1 = h.querySelectorAll('.yt-hints li').length + '#' + btn('Hint').textContent + '#' + h.querySelector('.yt-hints li').innerHTML;
      btn('Hint').click(); const hb = Array.prototype.find.call(h.querySelectorAll('button'), function (x) { return /hints/.test(x.textContent); });
      out.h2 = h.querySelectorAll('.yt-hints li').length + '#' + hb.textContent + '#' + hb.disabled;
      let threw = false; try { window.testHooks.yourTurn({ id: 'nope', fields: [] }); } catch (e) { threw = true; } out.threw = threw;
      return out;
    });
    ok(yt.prob === 'Find <i>i</i><sub>1</sub> and <i>v</i><sub>2</sub>.', 'Your-turn problem with subscripts: ' + yt.prob);
    ok(/±0\.01 A for i/.test(yt.tol) && /±0\.05 V for v/.test(yt.tol), 'per-answer tolerance stated: ' + yt.tol);
    ok(!yt.solution, 'no Show solution button (D1)');
    ok(yt.max === '12', 'Your-turn maxlength 12');
    ok(/Enter a number/.test(yt.blank) && /#\|$/.test(yt.blank), 'blank answers refused with the reason, nothing marked: ' + yt.blank);
    ok(yt.edge === '✓ right|✓ right#Both right.', 'answers exactly at their tolerance accepted, done message: ' + yt.edge);
    ok(/✗ not yet\|✗ not yet/.test(yt.wrong) && /You doubled <i>R<\/i><sub>1<\/sub>\./.test(yt.wrong), 'known wrong answer named (with subscript): ' + yt.wrong);
    ok(yt.cleared === '|✗ not yet', 'editing an answer clears its mark: ' + yt.cleared);
    ok(/Not yet\. Check your working, or press Hint\./.test(yt.retry), 'unknown wrong value gets the retry text: ' + yt.retry);
    ok(/^1#Hint \(1 of 2 shown\)#Use Ohm with <i>R<\/i><sub>1<\/sub>\.$/.test(yt.h1), 'Hint shows hint 1: ' + yt.h1);
    ok(yt.h2 === '2#No more hints#true', 'second Hint shows hint 2 and the button stops: ' + yt.h2);
    ok(yt.threw, 'a malformed Your-turn spec throws at load');

    /* item 1: worksheet bound on write */
    const st0 = await page.evaluate(function (k) { return localStorage.getItem(k); }, KEY);
    ok(st0 && JSON.parse(st0)['yt-yt1-a'] === '2.6', 'Your-turn answers kept in the worksheet record');
    const w = await page.evaluate(function (k) {
      const e1 = document.querySelector('[data-k="e1"]'), out = {};
      out.max = Array.prototype.map.call(document.querySelectorAll('#experiments [data-k]'), function (e) { return e.getAttribute('maxlength'); }).join(',');
      e1.value = 'first'; e1.dispatchEvent(new Event('input'));
      e1.value = 'x'.repeat(5001); e1.dispatchEvent(new Event('input'));
      out.stored = JSON.parse(localStorage.getItem(k)).e1; out.note = document.querySelector('#wsnote').textContent;
      e1.value = 'x'.repeat(5000); e1.dispatchEvent(new Event('input'));
      out.atMax = JSON.parse(localStorage.getItem(k)).e1.length;
      return out;
    }, KEY);
    ok(w.max === '5000,5000,5000,5000,5000,5000,5000', 'maxlength 5000 on every worksheet box: ' + w.max);
    ok(w.stored === 'first' && /Not saved, longer than the limit: your answer to experiment 1/.test(w.note), 'over-long answer refused on write, last value kept, cause named: ' + w.note);
    ok(w.atMax === 5000, 'an answer of exactly 5,000 characters is stored');

    /* Export */
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'T7_worksheet.txt', 'export file name from LECTURE_ID');
    ok(txt.indexOf('ECE 2003 · Shell test v0.0.0 · Experiments') === 0 && /Experiment 1: One\n/.test(txt) && /Your turn\ni 1 = 2\.6 A\nv 2 = -1\.3 V/.test(txt), 'export heading, experiments and Your-turn section');

    /* D7: Clear my answers */
    page.once('dialog', function (d) { d.dismiss(); });
    await page.click('#wsclr');
    ok((await page.evaluate(function (k) { return localStorage.getItem(k); }, KEY)) !== null, 'Clear cancelled: nothing removed');
    let msg = '';
    page.once('dialog', function (d) { msg = d.message(); d.accept(); });
    await page.click('#wsclr');
    const cl = await page.evaluate(function (k) {
      return { key: localStorage.getItem(k), theme: localStorage.getItem('ece2003-theme'), other: localStorage.getItem('other-tool-key'),
        boxes: Array.prototype.map.call(document.querySelectorAll('#experiments [data-k], .yt input'), function (e) { return e.value; }).join(''),
        marks: Array.prototype.map.call(document.querySelectorAll('.yt .mark'), function (m) { return m.textContent; }).join(''), note: document.querySelector('#wsnote').textContent };
    }, KEY);
    ok(/Remove your answers/.test(msg), 'Clear asks first');
    ok(cl.key === null && cl.theme === 'light' && cl.other === 'keep', 'Clear removes only this lecture\'s key');
    ok(cl.boxes === '' && cl.marks === '' && /removed/.test(cl.note), 'Clear empties the boxes and marks and says so');
    await page.fill('[data-k="name"]', 'Ann');
    ok(JSON.parse(await page.evaluate(function (k) { return localStorage.getItem(k); }, KEY)).name === 'Ann', 'page still saves after Clear');

    /* item 8: clocks run while frozen; frame loop idle when nothing moves */
    await page.click('#motion');
    await page.waitForTimeout(100);
    const r0 = await page.evaluate(function () { return window.rafCount; });
    await page.waitForTimeout(IDLE_WAIT_MS);
    const r1 = await page.evaluate(function () { return window.rafCount; });
    ok(r1 - r0 <= 1, 'frozen with no clock: frame loop stops (' + (r1 - r0) + ' requests in ' + IDLE_WAIT_MS + ' ms)');
    await page.evaluate(function () { window.clockRuns = 0; window.testHooks.addClock(function () { window.clockRuns++; }); });
    await page.waitForTimeout(CLOCK_WAIT_MS);
    const runs = await page.evaluate(function () { return window.clockRuns; });
    ok(runs >= 3, 'clock runs while frozen (' + runs + ' runs in ' + CLOCK_WAIT_MS + ' ms)');
    ok(errs.length === 0, 'no page errors during the run: ' + errs.join(' | '));
    await ctx.close();

    /* item 1: per-field load */
    ({ ctx, page, errs } = await open(browser, { [KEY]: JSON.stringify({ name: 'Ann', e1: 'kept', e2: 123, e3: 'y'.repeat(5001), date: 'bad', zzz: '1', 'yt-yt1-a': '2.5', 'yt-yt1-b': '1234567890123' }) }));
    const pl = await page.evaluate(function () {
      const v = function (s) { return document.querySelector(s).value; };
      return { name: v('[data-k="name"]'), e1: v('[data-k="e1"]'), e2: v('[data-k="e2"]'), e3: v('[data-k="e3"]'), date: v('[data-k="date"]'), a: v('#yt1-a'), b: v('#yt1-b'), note: document.querySelector('#wsnote').textContent };
    });
    ok(pl.name === 'Ann' && pl.e1 === 'kept' && pl.a === '2.5', 'valid fields load when others fail');
    ok(pl.e2 === '' && pl.e3 === '' && pl.date === '' && pl.b === '', 'bad fields left out');
    ok(/your answer to experiment 2 \(not text\)/.test(pl.note) && /your answer to experiment 3 \(longer than 5,000 characters\)/.test(pl.note)
      && /Date \(not a date\)/.test(pl.note) && /"zzz" \(not a box on this page\)/.test(pl.note) && /Your turn: v 2 \(longer than 12 characters\)/.test(pl.note)
      && /Everything else was loaded/.test(pl.note), 'each bad field named with its cause: ' + pl.note);
    ok(errs.length === 0, 'no page errors on partial load');
    await ctx.close();
    ({ ctx, page, errs } = await open(browser, { [KEY]: '{not json' }));
    const bj = await page.evaluate(function () { return document.querySelector('#wsnote').textContent + '#' + document.querySelector('[data-k="name"]').value; });
    ok(/not loaded: they are not in the worksheet format\. The worksheet starts empty\.#$/.test(bj), 'unreadable record refused whole with the cause: ' + bj);
    await ctx.close();
  } finally {
    await browser.close();
    fs.unlinkSync(PAGE);
  }
  console.log((fail ? 'FAILED' : 'PASSED') + ' ' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
}
main().catch(function (e) { console.error(e); process.exit(2); });
