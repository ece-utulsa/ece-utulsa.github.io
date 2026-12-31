/* Developer test of C26b Solving the Second-Order Differential Equation v2.0.1 (own page layout, the page Doug approved on
   30 Dec 2026, r2). Not acceptance.
   Usage: node tests/c26b_page_test.js <absolute path to the built C26b html> [screenshot folder]; PAGE_URL runs it over http.
   Checks: the shipped file (version in four places plus footer and badge, CSP with no unsafe sources, no innerHTML, eval,
   new Function, speechSynthesis or window.__ outside the embedded data, 109 clips); no console or page errors and no network
   request in any run; the six parts in order; every sentence of the Lecture (62), Example 2 (20), Example 3 (20) and the
   Summary (7) in order with the voice off on a fake clock (each caption word for word against narration_lines.tsv, the
   next sentence only after the timers and after the picture has stopped moving); Back, Next, the seven lecture part
   buttons, the six header buttons, Pause and Play, the arrow keys; the same 109 sentences with the voice on and the real
   clips in real time (each picture starts with its own clip, the next sentence only after the clip has ended and the
   picture has stopped, one voice at a time; left out when NO_REAL_CLIPS is set); one voice when another part's Play or a
   header button is used; Your graph: every slider to both ends, 300 random settings (readouts, case, roots and the
   written solution against this test's own stepping of the equation), and Sweep alpha (alpha passes through omega zero
   exactly, "α = ω0" and one repeated root shown there); Practice (Check, hints, Show solution, Clear my answers); the
   worksheet (answers kept and restored, bad stored answers left out with the page unchanged, Save writes a real file whose
   text and opened page hold the answers, typed markup stays text); the dark switch and its kept choice; only this page's
   storage keys; Back to the lecture from every lower part at 1130×880, 1366×640 and 390×844 (lands at the top, the
   lecture on the step it was left on, Play goes on from there; the bar stays on screen; no part's first line under it;
   Your graph's yellow bar on one screen); at 1366×768, 1093×614 (125 %) and 390×844, light and dark: no sideways
   scroll, text contrast ≥ 4.5:1 and text ≥ 13 px, reported for every state. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], SHOTS = process.argv[3] || null, URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;   /* PAGE_URL: the same file over http */
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v2.1.7';
const TITLE = 'Solving the Second-Order Differential Equation';
const SRC = path.join(__dirname, '..', 'C26b_SecondOrderDE');
const ROWS = fs.readFileSync(path.join(SRC, 'narration_lines.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const SHOWN = { lecture: ROWS.filter(r => r[0][0] === 'L').map(r => r[2]), two: ROWS.filter(r => r[0].startsWith('E2')).map(r => r[2]), three: ROWS.filter(r => r[0].startsWith('E3')).map(r => r[2]), sum: ROWS.filter(r => r[0][0] === 'S').map(r => r[2]) };
const PARTS = [['lecture', 0, '#play', '#next', '#back', '#say', '#g'], ['two', 1, '#two .play', '#two .next', '#two .back', '#two .say', '#two .g'], ['three', 2, '#three .play', '#three .next', '#three .back', '#three .say', '#three .g'], ['sum', 5, '#sum .play', '#sum .next', '#sum .back', '#facts', null]];   /* id, header button, play, next, back, caption, graph */
const LECTURE_PARTS = ['History', 'The question', 'Homogeneous', 'Three cases', 'Particular', 'The starts', 'Example'];
const NAV = ['Lecture', 'Example 2', 'Example 3', 'Your graph', 'Practice', 'Summary'];
const PART_FIRST = LECTURE_PARTS.map(n => ROWS.findIndex(r => r[0][0] === 'L' && r[1] === n));   /* first sentence of each lecture part */
const KEYS = ['c26b-second-order-worksheet', 'ece2003-theme'];
const HOME_PARTS = [['two', 1, '#two .play'], ['three', 2, '#three .play'], ['you', 3, null], ['work', 4, null], ['sum', 5, '#sum .play']];   /* parts with Back to the lecture: id, header button, its Play */
const HOME_STEP = 4;                              /* lecture sentences stepped before leaving it */
const MIN_CONTRAST = 4.5, MIN_PX = 13;
const STILL_MS = 200;                             /* ms with no repaint of the graph before the next sentence: it had stopped */
const STEP_MS = 50;                               /* ms per fake-clock step */
const fails = [], notes = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Clip signature (length and a slice of the base64): the same in Node and in the page. */
function sig(uri) { return uri.length + ':' + uri.slice(200, 260); }
const CLIP_SIG = {};
['lecture', 'two', 'three', 'sum'].forEach((p, s) => SHOWN[p].forEach((t, k) => {
  const b = fs.readFileSync(path.join(SRC, 'clips', 's' + (s + 1) + '_' + (k + 1) + '.mp3'));
  CLIP_SIG[sig('data:audio/mpeg;base64,' + b.toString('base64'))] = p + ' ' + (k + 1);
}));
const errors = [], requests = [];

/* ── in-page instruments (test only: added to the page by this test before its scripts run) ── */
/** Log every sentence change (the part's counter), graph repaint and clip event on the page's clock. */
function instrument() {
  const L = window.TEST_LOG = { say: [], paint: [], audio: [], maxPlaying: 0, audios: 0 };
  const playing = new Set(), seen = new WeakSet();
  const P = HTMLMediaElement.prototype, play = P.play;
  const sg = function (u) { return u.length + ':' + u.slice(200, 260); };
  P.play = function () {
    const a = this;
    if (!seen.has(a)) {
      seen.add(a); L.audios++;
      a.addEventListener('playing', function () { playing.add(a); L.maxPlaying = Math.max(L.maxPlaying, playing.size); L.audio.push(['playing', sg(a.src), performance.now()]); });
      a.addEventListener('pause', function () { playing.delete(a); L.audio.push(['pause', sg(a.src), performance.now()]); });
      a.addEventListener('ended', function () { playing.delete(a); L.audio.push(['ended', sg(a.src), performance.now()]); });
    }
    L.audio.push(['play', sg(a.src), performance.now()]);
    return play.call(this);
  };
  document.addEventListener('DOMContentLoaded', function () {
    [['lecture', '#say', '#g'], ['two', '#two .say', '#two .g'], ['three', '#three .say', '#three .g'], ['sum', null, null]].forEach(function (p) {
      const sec = document.getElementById(p[0]), pos = sec.querySelector('.pos');
      new MutationObserver(function () {
        const t = p[1] ? document.querySelector(p[1]).textContent : ((sec.querySelector('[data-f].lit') || {}).dataset || {}).f || '';
        const last = L.say.filter(function (s) { return s[0] === p[0]; }).pop();
        if (!last || last[1] !== pos.textContent) L.say.push([p[0], pos.textContent, t, performance.now()]);
      }).observe(pos, { childList: true, characterData: true, subtree: true });
      if (p[2]) new MutationObserver(function () { L.paint.push([p[0], performance.now()]); }).observe(document.querySelector(p[2]), { childList: true, subtree: true });
    });
  });
}

/** A fresh page; clock: install a paused fake clock; motion: allow movement. */
async function open(browser, { w = 1366, h = 768, clock = false, motion = false, storage = null, dark = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion ? 'no-preference' : 'reduce', acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url()) && !r.url().startsWith(OWN)) requests.push(r.url()); });
  await page.addInitScript(instrument);
  if (storage || dark) await page.addInitScript(kv => { for (const [k, v] of kv) localStorage.setItem(k, v); }, Object.entries(Object.assign({}, storage, dark ? { 'ece2003-theme': 'dark' } : {})));
  if (clock) await page.clock.install({ time: 0 });
  await page.goto(URL_);
  await page.evaluate(() => document.fonts.ready);
  if (clock) { await page.clock.pauseAt(100000); await page.clock.runFor(500); } else await page.waitForTimeout(250);
  return { ctx, page };
}
const textOf = (page, sel) => page.$eval(sel, e => e.textContent);

/* ── the shipped file ── */
function fileChecks() {
  const html = fs.readFileSync(FILE, 'utf8'), bare = html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, 'data:');
  ok(new RegExp('Week_12[\\\\/]C26b_Solving_the_Second_Order_Differential_Equation_' + VERSION.replace(/\./g, '\\.') + '\\.html$').test(FILE), 'file name version and week folder');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(html.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(/\n {2}Version: v2\.1\.7\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(new RegExp('<span class="badge">' + VERSION + '</span>').test(html) && new RegExp('<span id="ver">' + VERSION + '</span>').test(html), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'; style-src 'sha256-[^']+'/.test(csp) && !/unsafe|https?:/.test(csp), 'CSP: hashes only, no unsafe source, no host');
  for (const bad of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'fonts.googleapis', 'claude.use'])
    ok(!bare.includes(bad), 'shipped file has no ' + bad);
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 109, '109 embedded clips');
  ok(html.includes('href="C26_Second_Order_RLC_Circuits_v1.1.6.html"') && html.includes('href="../Week_13/C27_The_Laplace_Transform_and_Its_Table_v1.0.19.html"') && html.includes('href="../../index.html"'), 'footer: previous, next and home links');
}

/* ── voice off, fake clock: every sentence in order, timers and stillness ── */
/** Check one played run of a part: counter 1..N in order, captions word for word, each change after the picture stopped. */
function judge(part, says, paint, graph, how) {
  const want = SHOWN[part], seq = says.filter(s => s[0] === part);
  ok(JSON.stringify(seq.map(s => s[1])) === JSON.stringify(want.map((_, k) => 'Sentence ' + (k + 1) + ' of ' + want.length)), part + ': ' + how + ', sentences 1 to ' + want.length + ' each once, in order (' + seq.map(s => s[1].replace(/Sentence | of \d+/g, '')).join(',') + ')');
  if (part !== 'sum') ok(JSON.stringify(seq.map(s => s[2].replace(/\s+/g, ' ').trim())) === JSON.stringify(want), part + ': ' + how + ', every caption word for word against narration_lines.tsv');
  else ok(JSON.stringify(seq.map(s => s[2])) === JSON.stringify(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7']), 'sum: ' + how + ', the seven key facts light one by one (' + seq.map(s => s[2]).join(',') + ')');
  if (!graph) return;
  let still = 0;
  for (let k = 0; k + 1 < seq.length; k++) {
    const a = seq[k][3], b = seq[k + 1][3], last = paint.filter(p => p[0] === part && p[1] >= a && p[1] < b).map(p => p[1]).pop();
    if (last === undefined || b - last >= STILL_MS) still++;
    else fails.push(part + ' (' + how + ') sentence ' + (k + 2) + ' began ' + (b - last).toFixed(0) + ' ms after the last repaint');
  }
  checks++;
  notes.push(part + ': ' + how + ', ' + still + ' of ' + (seq.length - 1) + ' sentence changes came after the picture had stopped (≥ ' + STILL_MS + ' ms with no repaint)');
}
async function voiceOff(browser) {
  const { ctx, page } = await open(browser, { clock: true, motion: true });
  await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice off' && (await textOf(page, '#two .voice')) === 'Voice off' && (await textOf(page, '#three .voice')) === 'Voice off' && (await textOf(page, '#sum .voice')) === 'Voice off' && (await page.getAttribute('#voice', 'aria-pressed')) === 'false', 'Voice off reads Voice off in every part');
  for (const [part, nav, play, , , , graph] of PARTS) {
    await page.locator('nav button').nth(nav).click();
    await page.clock.runFor(1500);
    const start = await page.evaluate(() => TEST_LOG.say.length);
    await page.click(play);
    let t = 0;
    while (t < 900000 && !/Play again/.test(await textOf(page, play))) { await page.clock.runFor(STEP_MS * 10); t += STEP_MS * 10; }
    const log = await page.evaluate(() => TEST_LOG);
    ok(log.audio.length === 0, part + ': voice off plays no sound');
    notes.push(part + ': voice off, played to the end in ' + (t / 1000).toFixed(1) + ' s of page time');
    /* Play starts on the sentence showing (1), so its first counter change is sentence 2 when it was already on 1 */
    const says = log.say.slice(start);
    if (says.length && says[0][1] !== 'Sentence 1 of ' + SHOWN[part].length) says.unshift([part, 'Sentence 1 of ' + SHOWN[part].length, part === 'sum' ? 'f1' : SHOWN[part][0], 0]);
    judge(part, says, log.paint, graph, 'voice off');
  }
  await ctx.close();
}

/* ── Back, Next, part buttons, keys, Pause ── */
async function controls(browser) {
  const { ctx, page } = await open(browser);
  const NL = SHOWN.lecture.length;
  for (let k = 1; k < NL; k++) { await page.click('#next'); ok((await textOf(page, '#say')) === SHOWN.lecture[k], 'Next to lecture sentence ' + (k + 1)); }
  ok(await page.$eval('#next', e => e.disabled), 'Next disabled on the last sentence');
  for (let k = NL - 2; k >= 0; k--) { await page.click('#back'); if (k % 9 === 0) ok((await textOf(page, '#say')) === SHOWN.lecture[k], 'Back to lecture sentence ' + (k + 1)); }
  ok(await page.$eval('#back', e => e.disabled), 'Back disabled on the first sentence');
  const pb = await page.$$('#parts button');
  ok(pb.length === 7 && JSON.stringify(await page.$$eval('#parts button', b => b.map(x => x.textContent))) === JSON.stringify(LECTURE_PARTS), 'seven lecture part buttons');
  for (let j = 0; j < 7; j++) {
    await pb[j].click();
    ok((await textOf(page, '#say')) === SHOWN.lecture[PART_FIRST[j]] && await pb[j].evaluate(e => e.classList.contains('on')), 'part button ' + LECTURE_PARTS[j] + ' opens its first sentence');
  }
  await page.locator('nav button').nth(0).click();
  await page.keyboard.press('ArrowRight');
  ok((await textOf(page, '#say')) === SHOWN.lecture[PART_FIRST[6] + 1], 'ArrowRight moves the lecture on');
  await page.keyboard.press('ArrowLeft');
  ok((await textOf(page, '#say')) === SHOWN.lecture[PART_FIRST[6]], 'ArrowLeft moves the lecture back');
  ok(JSON.stringify(await page.$$eval('nav button', b => b.map(x => x.textContent))) === JSON.stringify(NAV), 'the six parts in order');
  for (let j = 0; j < 6; j++) {
    await page.locator('nav button').nth(j).click(); await page.waitForTimeout(150);
    ok(await page.locator('nav button').nth(j).evaluate(e => e.classList.contains('on') && e.getAttribute('aria-current') === 'true'), 'header button ' + (j + 1) + ' scrolls to its part and marks it');
  }
  for (const [part, nav, , next, back, say] of PARTS.slice(1)) {
    await page.locator('nav button').nth(nav).click();
    const n = SHOWN[part].length;
    for (let k = 1; k < n; k++) await page.click(next);
    ok(await page.$eval(next, e => e.disabled), part + ': Next disabled at the end');
    if (part !== 'sum') ok((await textOf(page, say)) === SHOWN[part][n - 1], part + ': Next reaches its last sentence');
    else ok((await textOf(page, '#sum .pos')) === 'Sentence 7 of 7', 'Summary: Next reaches its last line');
    await page.click(back);
    if (part !== 'sum') ok((await textOf(page, say)) === SHOWN[part][n - 2], part + ': Back');
  }
  await ctx.close();
  /* Pause and Play, voice off, fake clock */
  const P2 = await open(browser, { clock: true });
  const p2 = P2.page;
  await p2.click('#voice'); await p2.click('#play');
  await p2.clock.runFor(9000);
  const at = await textOf(p2, '#say');
  ok((await textOf(p2, '#play')) === 'Pause', 'Play becomes Pause while playing');
  await p2.click('#play');
  ok((await textOf(p2, '#play')) === 'Play', 'Pause becomes Play');
  await p2.clock.runFor(60000);
  ok((await textOf(p2, '#say')) === at, 'paused: the sentence stays for 60 s');
  await p2.click('#play'); await p2.clock.runFor(100);
  ok((await textOf(p2, '#say')) === at, 'Play resumes at the same sentence');
  await p2.clock.runFor(30000);
  ok(SHOWN.lecture.indexOf(await textOf(p2, '#say')) > SHOWN.lecture.indexOf(at), 'and then goes on');
  await P2.ctx.close();
}

/* ── one voice at a time ── */
async function oneVoice(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#play'); await page.waitForTimeout(1500);
  await page.locator('nav button').nth(1).click(); await page.waitForTimeout(200);
  await page.click('#two .play'); await page.waitForTimeout(1500);
  ok((await textOf(page, '#play')) !== 'Pause', 'Example 2 Play stops the Lecture');
  await page.locator('nav button').nth(2).click(); await page.waitForTimeout(200);
  await page.click('#three .play'); await page.waitForTimeout(1500);
  ok((await textOf(page, '#two .play')) !== 'Pause', 'Example 3 Play stops Example 2');
  await page.locator('nav button').nth(3).click(); await page.waitForTimeout(200);
  await page.click('#sweep'); await page.waitForTimeout(500);
  ok((await textOf(page, '#three .play')) !== 'Pause', 'Sweep alpha stops Example 3');
  await page.locator('nav button').nth(5).click(); await page.waitForTimeout(200);
  ok((await textOf(page, '#sweep')) === 'Sweep alpha', 'a header button stops the sweep');
  await page.click('#sum .play'); await page.waitForTimeout(1500);
  await page.locator('nav button').nth(0).click(); await page.waitForTimeout(300);
  ok((await textOf(page, '#sum .play')) !== 'Pause', 'a header button stops the Summary');
  const L = await page.evaluate(() => TEST_LOG);
  ok(L.maxPlaying <= 1, 'never more than one clip playing (max ' + L.maxPlaying + ')');
  await ctx.close();
}

/* ── back to the lecture (30 Dec 2026 addendum): from every lower part, at 1130×880, 1366×640 and 390×844 ── */
async function backHome(browser) {
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const vw = w + '×' + h;
    for (const [part, navIx, play] of HOME_PARTS) {
      const { ctx, page } = await open(browser, { w, h, clock: true });
      await page.click('#voice');
      for (let k = 0; k < HOME_STEP; k++) await page.click('#next');
      const want = 'Sentence ' + (HOME_STEP + 1) + ' of ' + SHOWN.lecture.length;
      await page.locator('nav button').nth(navIx).click(); await page.clock.runFor(400);
      if (play) { await page.click(play); await page.clock.runFor(1500); ok((await textOf(page, play)) === 'Pause', vw + ' ' + part + ': playing before the button'); }
      const btn = page.locator('#' + part + ' .home');
      ok(await btn.count() === 1 && (await btn.textContent()) === 'Back to the lecture', vw + ' ' + part + ': one Back to the lecture button');
      await btn.click(); await page.clock.runFor(600);
      ok(await page.evaluate(() => scrollY) <= 1, vw + ' ' + part + ': the button lands at the top (scrollY ' + await page.evaluate(() => scrollY) + ')');
      ok((await textOf(page, '#lpos')) === want, vw + ' ' + part + ': the lecture is on the step it was left on (' + await textOf(page, '#lpos') + ')');
      if (play) ok((await textOf(page, play)) !== 'Pause', vw + ' ' + part + ': its playback stopped');
      ok((await textOf(page, '#play')) === 'Play', vw + ' ' + part + ': the lecture waits on Play');
      await page.click('#play'); await page.clock.runFor(200);
      ok((await textOf(page, '#lpos')) === want, vw + ' ' + part + ': Play starts from that sentence');
      await page.clock.runFor(20000);
      const n = +(await textOf(page, '#lpos')).match(/Sentence (\d+)/)[1];
      ok(n > HOME_STEP + 1, vw + ' ' + part + ': and goes on from there (now ' + n + ')');
      await ctx.close();
    }
    /* the bar stays on screen all the way down; no part's first line hides under it; Your graph fits */
    const { ctx, page } = await open(browser, { w, h });
    const navs = await page.$$eval('nav button', b => b.length);
    for (let j = 0; j < navs; j++) {
      await page.locator('nav button').nth(j).click(); await page.waitForTimeout(300);
      const r = await page.evaluate(ix => {
        const nv = document.querySelector('nav').getBoundingClientRect(), sec = document.querySelectorAll('main')[ix], first = sec.firstElementChild.getBoundingClientRect();
        const lect = document.querySelector('nav button').getBoundingClientRect();
        return { navTop: nv.top, navBottom: nv.bottom, firstTop: first.top, lectLeft: lect.left, lectRight: lect.right, ih: innerHeight, secBottom: sec.getBoundingClientRect().bottom, say: (sec.querySelector('.say') || sec).getBoundingClientRect().bottom, id: sec.id };
      }, j);
      ok(r.navTop >= -1 && r.navBottom <= r.ih, vw + ' part ' + (j + 1) + ': the part buttons are on screen');
      ok(r.lectLeft >= -1 && r.lectRight <= w + 1, vw + ' part ' + (j + 1) + ': Lecture is visible in the bar');
      if (j) ok(r.firstTop >= r.navBottom - 1, vw + ' ' + r.id + ': its first line is not under the bar (' + r.firstTop.toFixed(0) + ' vs ' + r.navBottom.toFixed(0) + ')');
      if (r.id === 'you' && w > 820) ok(r.say <= r.ih + 1, vw + ': under Your graph the yellow bar is on the same screen (bottom ' + r.say.toFixed(0) + ' of ' + r.ih + ')');
    }
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(200);
    const bot = await page.evaluate(() => { const nv = document.querySelector('nav').getBoundingClientRect(); return nv.top >= -1 && nv.bottom <= innerHeight; });
    ok(bot, vw + ': the part buttons stay on screen at the bottom of the page');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'bottom_' + w + 'x' + h + '.png') });
    await ctx.close();
  }
}

/* ── voice on, real clips, real time ── */
async function voiceOn(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  for (const [part, nav, play, , , , graph] of PARTS) {
    await page.locator('nav button').nth(nav).click(); await page.waitForTimeout(1200);
    const s0 = await page.evaluate(() => [TEST_LOG.say.length, TEST_LOG.audio.length]);
    const t0 = Date.now();
    await page.click(play);
    await page.waitForFunction(sel => /Play again/.test(document.querySelector(sel).textContent), play, { timeout: 900000, polling: 500 });
    const L = await page.evaluate(() => TEST_LOG);
    const audio = L.audio.slice(s0[1]), says = L.say.slice(s0[0]);
    const plays = audio.filter(a => a[0] === 'playing'), ends = audio.filter(a => a[0] === 'ended');
    const order = plays.map(a => CLIP_SIG[a[1]]);
    const want = SHOWN[part].map((_, k) => part + ' ' + (k + 1));
    ok(JSON.stringify(order) === JSON.stringify(want), part + ': voice on, the ' + want.length + ' clips in order (' + order.length + ' played)');
    ok(ends.length === want.length, part + ': every clip played to its end (' + ends.length + ')');
    if (says.length && says[0][1] !== 'Sentence 1 of ' + want.length) says.unshift([part, 'Sentence 1 of ' + want.length, part === 'sum' ? 'f1' : SHOWN[part][0], plays.length ? plays[0][2] : 0]);
    judge(part, says, L.paint, graph, 'voice on');
    const seq = says.filter(s => s[0] === part);
    let lag = 0, early = 0;
    for (let k = 0; k < Math.min(seq.length, plays.length); k++) {
      if (k) lag = Math.max(lag, Math.abs(seq[k][3] - plays[k][2]));
      if (k + 1 < seq.length && k < ends.length && seq[k + 1][3] < ends[k][2]) early++;
    }
    ok(lag < 250, part + ': each sentence appears with its clip (largest gap ' + lag.toFixed(0) + ' ms)');
    ok(early === 0, part + ': no sentence starts before the previous clip ended (' + early + ')');
    ok(L.maxPlaying <= 1 && L.audios <= 1, part + ': one audio element, one clip at a time');
    notes.push(part + ': voice on, ' + order.length + ' clips heard by the page (not by a person) in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s real time');
  }
  await ctx.close();
}

/* ── Your graph: slider ends, random settings, Sweep alpha ── */
const FINAL = 3;                                  /* the final value Your graph keeps */
const RK_H = 1e-3;                                /* s, this test's Runge-Kutta step */
/** x(t) at each time in ts for x'' + 2a x' + w0² x = w0² FINAL from x(0) = A, x'(0) = V (this test's own RK4). */
function stepped(a, w0, A, V, ts) {
  const f = (x, v) => -2 * a * v - w0 * w0 * (x - FINAL), out = [];
  let x = A, v = V, t = 0;
  for (const T of ts) {
    while (t < T - 1e-9) {
      const k1x = v, k1v = f(x, v), k2x = v + RK_H / 2 * k1v, k2v = f(x + RK_H / 2 * k1x, v + RK_H / 2 * k1v);
      const k3x = v + RK_H / 2 * k2v, k3v = f(x + RK_H / 2 * k2x, v + RK_H / 2 * k2v), k4x = v + RK_H * k3v, k4v = f(x + RK_H * k3x, v + RK_H * k3v);
      x += RK_H / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += RK_H / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); t += RK_H;
    }
    out.push(x);
  }
  return out;
}
/** The written solution "x = ..." as shown (text of the equation box) turned into a function of t. */
function solutionFn(txt) {
  let e = txt.replace(/−/g, '-').replace(/\s+/g, ' ').split('=').slice(1).join('=');
  e = e.replace(/\s*u\(t\)\s*$/, '').replace(/\[/g, '(').replace(/\]/g, ')');   /* v2.1.0: one-sided, [ … ] u(t) (u(t) ruling 31 Dec 2026); read for t > 0 */
  e = e.replace(/e(-[0-9.]*)t/g, (m, k) => ' E(' + (k === '-' ? '-1' : k) + '*t)');
  e = e.replace(/(cos|sin) ([0-9.]*)t/g, (m, f, k) => ' ' + f[0].toUpperCase() + '(' + (k || '1') + '*t)');
  e = e.replace(/([0-9.t)])\s*(?=[(tECS])/g, '$1*');
  if (/[^-+*(). 0-9tECS]/.test(e)) return null;
  return t => evalExpr(e, t);
}
/** Value of an expression of numbers, t, + − * ( ) and E( ) C( ) S( ) (exp, cos, sin) at t: a small recursive parser. */
function evalExpr(src, t) {
  const tk = src.match(/[0-9.]+|[-+*()tECS]/g) || [];
  let k = 0;
  const FN = { E: Math.exp, C: Math.cos, S: Math.sin };
  const atom = () => {
    const x = tk[k++];
    if (x === '-') return -atom();
    if (x === '+') return atom();
    if (x === '(') { const v = sum(); k++; return v; }
    if (x === 't') return t;
    if (FN[x]) { k++; const v = sum(); k++; return FN[x](v); }
    return parseFloat(x);
  };
  const prod = () => { let v = atom(); while (tk[k] === '*') { k++; v *= atom(); } return v; };
  const sum = () => { let v = prod(); while (tk[k] === '+' || tk[k] === '-') { const o = tk[k++]; v = o === '+' ? v + prod() : v - prod(); } return v; };
  const v = sum();
  return k === tk.length ? v : NaN;
}
async function yourGraph(browser) {
  const { ctx, page } = await open(browser, { motion: true, clock: true });
  await page.locator('nav button').nth(3).click(); await page.clock.runFor(500);
  const num = (v, d = 2) => { const a = Math.abs(v).toFixed(d).replace(/\.?0+$/, ''); return (v < 0 && +a ? '−' : '') + a; };
  const cf = v => num(v) === '1' ? '' : num(v);
  const set = (vals) => page.evaluate(vs => { for (const [id, v] of vs) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input')); } }, vals);
  const TS = [0.5, 1, 2, 4];
  let bad = 0;
  /** Check what Your graph shows for one setting against this test's arithmetic and stepping. */
  const judgeSetting = async (a, w0, A, V, tag) => {
    const got = await page.evaluate(() => ({ o: ['oL', 'oW', 'oA', 'oV'].map(i => document.getElementById(i).textContent), ys: document.getElementById('ys').textContent.replace(/\s+/g, ' ').trim(), eq: [...document.querySelectorAll('#you .eq > span')].map(s => s.textContent.replace(/\s+/g, ' ').trim()), svg: !!document.querySelector('#you .g svg') && !!document.querySelector('#pl svg') }));
    const d = a * a - w0 * w0, c = Math.abs(d) < 1e-9 ? 'kc' : d > 0 ? 'ko' : 'ku';
    const rel = c === 'ko' ? 'α > ω0' : c === 'kc' ? 'α = ω0' : 'α < ω0';
    const roots = c === 'ko' ? 's1 = ' + num(-a + Math.sqrt(d)) + ', s2 = ' + num(-a - Math.sqrt(d)) : c === 'kc' ? 's = ' + num(-a) + ', twice' : 's = ' + num(-a) + ' ± j' + cf(Math.sqrt(-d));
    const why = [];
    if (JSON.stringify(got.o) !== JSON.stringify([num(a), num(w0), num(A), num(V)])) why.push('readouts ' + got.o);
    if (got.ys !== rel + ' ' + roots) why.push('case and roots "' + got.ys + '" ≠ "' + rel + ' ' + roots + '"');
    const fn = solutionFn(got.eq[1] || ''), want = stepped(a, w0, A, V, TS);
    const err = fn ? Math.max(...TS.map((t, k) => Math.abs(fn(t) - want[k]))) : 99;
    if (err > 0.05) why.push('written solution "' + got.eq[1] + '" off the stepped curve by ' + err.toFixed(3));
    if (!got.svg) why.push('no graph or root drawing');
    if (why.length) { bad++; if (bad < 5) fails.push('Your graph ' + tag + ' α ' + a + ', ω0 ' + w0 + ', x(0) ' + A + ', x′(0) ' + V + ': ' + why.join('; ')); }
  };
  /* every slider to both ends, the others at their starting values */
  const START = { rL: 1, rW: 3, rA: 1, rV: 0 }, ENDS = { rL: [0.2, 5], rW: [2, 4], rA: [-1, 5], rV: [-3, 3] };
  for (const [id, ends] of Object.entries(ENDS)) for (const v of ends) {
    const p = Object.assign({}, START, { [id]: v });
    await set(Object.entries(p)); await judgeSetting(p.rL, p.rW, p.rA, p.rV, id + ' at ' + v);
  }
  ok(bad === 0, 'Your graph: every slider to both ends, readouts, case, roots and the written solution agree with this test (' + bad + ' differ)');
  /* 300 random settings, alpha = omega zero among them */
  let seed = 2612, nEq = 0; bad = 0;
  const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let j = 0; j < 300; j++) {
    const w0 = 2 + 0.5 * rnd(5), a = j % 10 === 0 ? w0 : +(0.2 + 0.05 * rnd(97)).toFixed(2), A = -1 + 0.5 * rnd(13), V = -3 + 0.5 * rnd(13);
    if (a === w0) nEq++;
    await set([['rL', a], ['rW', w0], ['rA', A], ['rV', V]]); await judgeSetting(a, w0, A, V, 'random');
  }
  ok(bad === 0, 'Your graph: 300 random settings (' + nEq + ' with α = ω0), readouts, case, roots and the written solution against this test\'s stepping (' + bad + ' differ)');
  /* Sweep alpha: alpha runs 0.2 to 5 and stops exactly on omega zero on the way */
  bad = 0;
  for (const w0 of [2, 3, 4]) {
    await set([['rL', 1], ['rW', w0], ['rA', 1], ['rV', 0]]);
    await page.evaluate(() => { window.TEST_SWEEP = []; new MutationObserver(() => TEST_SWEEP.push([document.getElementById('oL').textContent, document.getElementById('ys').textContent.replace(/\s+/g, ' ').trim()])).observe(document.getElementById('ys'), { childList: true, subtree: true, characterData: true }); });
    await page.click('#sweep');
    ok((await textOf(page, '#sweep')) === 'Stop', 'Sweep alpha (ω0 ' + w0 + '): the button reads Stop while it runs');
    for (let t = 0; t < 12000; t += 16) await page.clock.runFor(16);
    const sw = await page.evaluate(() => TEST_SWEEP);
    const as = sw.map(r => +r[0].replace('−', '-'));
    const atEq = sw.filter(r => r[0] === num(w0));
    ok((await textOf(page, '#sweep')) === 'Sweep alpha' && as.length > 40 && Math.min(...as) <= 0.25 && as[as.length - 1] === 5 && as.every((v, k) => !k || v >= as[k - 1]), 'Sweep alpha (ω0 ' + w0 + '): α rises from ' + as[0] + ' to ' + as[as.length - 1] + ' in ' + as.length + ' steps, then the button reads Sweep alpha again');
    ok(atEq.length >= 1 && atEq.every(r => r[1] === 'α = ω0 s = ' + num(-w0) + ', twice'), 'Sweep alpha (ω0 ' + w0 + '): passes α = ω0 exactly, shown as "' + (atEq[0] || ['', 'never'])[1] + '"');
    const cases = sw.map(r => r[1].slice(0, 6)), firstOver = cases.indexOf('α > ω0'), lastUnder = cases.lastIndexOf('α < ω0');
    ok(lastUnder < firstOver && cases.slice(lastUnder + 1, firstOver).length > 0 && cases.slice(lastUnder + 1, firstOver).every(c => c === 'α = ω0'), 'Sweep alpha (ω0 ' + w0 + '): underdamped, then critically damped, then overdamped, in that order');
    await judgeSetting(5, w0, 1, 0, 'after Sweep');
  }
  ok(bad === 0, 'Your graph after each sweep agrees with this test (' + bad + ' differ)');
  await ctx.close();
}

/* ── Practice and the worksheet ── */
async function practice(browser, dir) {
  const KEY = KEYS[0];
  let { ctx, page } = await open(browser);
  await page.locator('nav button').nth(4).click();
  /* problem 1 all right (minus signs typed both ways), problem 2 one wrong (K2), problem 3 one blank (B1) */
  const vals = { wn: 'Ada <b>Lovelace</b> & "co"', ws: '2', wd: '30 Dec',
    a00: '3', a01: '8', a02: '3', a04: '-2', a05: '−4', a06: '-4', a07: '2', a08: '1.80', a0x: '3 − 4e^(−2t) + 2e^(−4t)',
    a10: '3', a11: '9', a12: '1', a14: '−3', a15: '3', a16: '8', a17: '2.67', a1x: '1 + (3 + 9t)e^(−3t)',
    a20: '2', a21: '20', a22: '2', a24: '4', a25: '', a26: '1', a27: '2.64', a2x: '2 + e^(−2t)(−2 cos 4t + sin 4t)',
    wx: '2√20 = 8.94, so alpha equals omega zero.\nThe roots meet.' };
  const CASE = { a03: 'overdamped', a13: 'critically damped', a23: 'underdamped' };
  for (const [id, v] of Object.entries(vals)) await page.fill('#' + id, v);
  for (const [id, v] of Object.entries(CASE)) await page.selectOption('#' + id, v);
  for (const b of await page.$$('[data-c]')) await b.click();
  const marks = await page.$$eval('em[id^=r]', e => e.map(x => x.textContent));
  const want = [...Array(9).fill('Right'), ...Array(6).fill('Right'), 'Look again', 'Right', ...Array(5).fill('Right'), '', 'Right', 'Right'];   /* 9 + 8 + 8 boxes */
  ok(JSON.stringify(marks) === JSON.stringify(want), 'Check marks each answer (Right, Look again, blank left blank): ' + marks.join(','));
  const h = await page.$$eval('.hint', e => e.map(x => x.textContent));
  ok(h[0] === 'All of them are right.' && h[1].length > 10 && !h[1].startsWith('Next: ') && h[2].startsWith('Next: '), 'hints after Check: ' + h.map(x => x.slice(0, 40)).join(' | '));
  ok(await page.$eval('#wn', e => e.value.includes('<b>Lovelace</b>') && !e.children.length && ![...document.querySelectorAll('#work b')].some(b => b.textContent === 'Lovelace')), 'typed markup stays text in the box');
  const sb = await page.$$('[data-s]');
  await sb[2].click();
  ok(!(await page.$eval('#s2', e => e.hidden)) && (await sb[2].textContent()) === 'Hide solution' && (await sb[2].getAttribute('aria-expanded')) === 'true' && (await textOf(page, '#s2')).includes('2.64'), 'Show solution opens the solution');
  await sb[2].click();
  ok(await page.$eval('#s2', e => e.hidden), 'Hide solution closes it');
  const stored = JSON.parse(await page.evaluate(k => localStorage.getItem(k), KEY));
  ok(Object.entries(Object.assign({}, vals, CASE)).every(([k, v]) => stored[k] === v), 'answers kept in the browser (the case choices too)');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  const out = path.join(dir, dl.suggestedFilename());
  await dl.saveAs(out);
  ok(dl.suggestedFilename() === 'second-order-worksheet.html', 'saved file name second-order-worksheet.html');
  ok((await textOf(page, '#note')) === 'Look in your downloads for second-order-worksheet.html. Upload it in Harvey.', 'message after saving');
  const saved = fs.readFileSync(out, 'utf8');
  ok(saved.length > 500 && !/<script/i.test(saved) && saved.includes('Ada &#60;b&#62;Lovelace&#60;/b&#62; &#38; &#34;co&#34;'), 'saved file: name escaped, no script');
  ok(['1.80', '2.67', '2.64', 'critically damped', '2√20 = 8.94, so alpha equals omega zero.<br>The roots meet.', '2 + e^(−2t)(−2 cos 4t + sin 4t)'].every(v => saved.includes(v)) && (saved.match(/>right</g) || []).length === 23 && (saved.match(/>not right</g) || []).length === 1 && (saved.match(/>blank</g) || []).length === 1, 'saved file holds every answer and its check (23 right, 1 not right, 1 blank)');
  notes.push('saved worksheet: ' + saved.length + ' bytes at ' + out);
  const view = await ctx.newPage();
  view.on('pageerror', e => errors.push('saved worksheet: ' + e));
  await view.goto(pathToFileURL(out).href);
  const vt = await view.evaluate(() => document.body.innerText);
  ok(vt.includes('Name: Ada <b>Lovelace</b> & "co"') && vt.includes('Section: 2') && vt.includes('The roots meet.') && vt.includes('In problem 3'), 'saved file opens in a browser and shows the answers');
  await ctx.close();
  /* restored on a new visit */
  ({ ctx, page } = await open(browser, { storage: { [KEY]: JSON.stringify(stored) } }));
  ok((await page.$eval('#a08', e => e.value)) === '1.80' && (await page.$eval('#a13', e => e.value)) === 'critically damped' && (await page.$eval('#wx', e => e.value)) === vals.wx && (await page.$eval('#wn', e => e.value)) === vals.wn, 'answers restored on the next visit');
  /* Clear my answers asks once, then clears the boxes and the kept copy */
  await page.locator('nav button').nth(4).click();
  await page.click('#clear');
  ok((await textOf(page, '#clear')) === 'Press again to clear' && (await page.$eval('#a08', e => e.value)) === '1.80', 'Clear my answers asks first and clears nothing yet');
  await page.click('#clear');
  const left = await page.$$eval('#work input, #work textarea, #work select', f => f.map(x => x.value).join(''));
  const kept = JSON.parse(await page.evaluate(k => localStorage.getItem(k), KEY) || '{}');
  ok(left === '' && Object.values(kept).every(v => v === '') && (await textOf(page, '#note')) === 'Your answers are cleared.', 'the second press clears every box and the kept copy');
  await ctx.close();
  /* bad stored answers: left out, the page as new */
  for (const bad of ['{not json', '[1,2,3]', JSON.stringify({ wn: 5, a00: { x: 1 }, a01: null, zz: 'injected', a03: ['x'] }), '"a string"']) {
    const e0 = errors.length;
    ({ ctx, page } = await open(browser, { storage: { [KEY]: bad } }));
    const v = await page.$$eval('#work input, #work textarea, #work select', f => f.map(x => x.value).join(''));
    ok(v === '' && errors.length === e0 && !(await page.$('#zz')), 'bad stored worksheet ' + bad.slice(0, 30) + ': refused, boxes empty, no error');
    await ctx.close();
  }
  notes.push('the approved page has no worksheet import control, so there is no import to refuse; stored answers that are not text for a known box are left out without a message (as approved)');
}

/* ── theme and storage keys ── */
async function themeAndKeys(browser) {
  let { ctx, page } = await open(browser);
  ok((await page.evaluate(() => document.documentElement.dataset.theme || 'light')) === 'light', 'opens in the light view');
  await page.click('#dark');
  ok((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark' && (await textOf(page, '#dark')) === 'Light view' && (await page.getAttribute('#dark', 'aria-pressed')) === 'true', 'Dark view switch');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.every(k => KEYS_OK.includes(k)), 'only this page\'s keys: ' + keys.join(', '));
  ok((await page.evaluate(() => localStorage.getItem('ece2003-theme'))) === 'dark', 'the dark choice is kept');
  await ctx.close();
  ({ ctx, page } = await open(browser, { dark: true }));
  ok((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark' && (await textOf(page, '#dark')) === 'Light view', 'a kept dark choice opens dark');
  await ctx.close();
}
const KEYS_OK = KEYS;

/* ── layout, contrast and text size ── */
/** In-page audit: sideways scroll, text contrast (halo copies skipped: SVG text drawn in the background colour under a
    label), text under MIN_PX. */
function audit(args) {
  const minC = args[0], minPx = args[1], out = { sideways: document.scrollingElement.scrollWidth > innerWidth + 1, contrast: [], small: [], halos: 0 };
  const parse = c => { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const shown = el => { const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.02) return false; } return true; };
  const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const op = el => { let a = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) a *= Number(getComputedStyle(e).opacity); return a; };
  document.querySelectorAll('body *').forEach(el => {
    const own = Array.prototype.some.call(el.childNodes, n => n.nodeType === 3 && n.textContent.replace(/\u200b/g, '').trim());
    if (!own || !shown(el)) return;
    const s = getComputedStyle(el), isSvg = el instanceof SVGElement;
    const txt = isSvg ? el.closest('text') : null;
    if (txt && txt.getAttribute('stroke') && txt.getAttribute('stroke') === txt.getAttribute('fill')) { out.halos++; return; }
    const fg = parse(isSvg ? s.fill : s.color), bg = bgOf(isSvg ? el.ownerSVGElement : el);
    if (!fg) return;
    const a = fg.a * op(el), c = { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) };
    const L1 = lum(c), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minC) out.contrast.push('"' + el.textContent.trim().slice(0, 30) + '" ' + ratio.toFixed(2));
    const px = parseFloat(s.fontSize);
    if (px < minPx - 0.05) out.small.push('"' + el.textContent.trim().slice(0, 30) + '" ' + px.toFixed(1) + ' px');
  });
  return out;
}
async function layout(browser) {
  const tally = {};
  for (const [w, h, name] of [[1366, 768, '1366×768'], [1093, 614, '125 %'], [390, 844, 'phone']]) for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, { w, h, dark });
    const view = name + (dark ? ' dark' : ' light');
    const states = [];
    const take = async (label) => { const a = await page.evaluate(audit, [MIN_CONTRAST, MIN_PX]); states.push([label, a]); if (SHOTS && /^(L01|L35|L62|E2_20|E3_20|Y|P|S1|S7|footer)$/.test(label)) await page.screenshot({ path: path.join(SHOTS, view.replace(/[ %×]/g, '_') + '_' + label + '.png') }); };
    for (let k = 0; k < SHOWN.lecture.length; k++) { if (k) await page.click('#next'); await take('L' + String(k + 1).padStart(2, '0')); }
    for (const [part, nav, tag] of [['two', 1, 'E2_'], ['three', 2, 'E3_']]) {
      await page.locator('nav button').nth(nav).click(); await page.waitForTimeout(100);
      for (let k = 0; k < SHOWN[part].length; k++) { if (k) { await page.click('#' + part + ' .next'); await page.locator('nav button').nth(nav).click(); } await take(tag + (k + 1)); }
    }
    await page.locator('nav button').nth(3).click(); await page.waitForTimeout(100); await take('Y');
    await page.locator('nav button').nth(4).click(); await page.waitForTimeout(100);
    for (const b of await page.$$('[data-s]')) await b.click();
    await page.locator('nav button').nth(4).click(); await page.waitForTimeout(100); await take('P');
    await page.locator('nav button').nth(5).click(); await page.waitForTimeout(100);
    for (let k = 0; k < 7; k++) { if (k) { await page.click('#sum .next'); await page.locator('nav button').nth(5).click(); } await take('S' + (k + 1)); }
    await page.evaluate(() => scrollTo(0, document.scrollingElement.scrollHeight)); await page.waitForTimeout(100); await take('footer');
    const side = states.filter(s => s[1].sideways).map(s => s[0]);
    ok(!side.length, view + ': no sideways scroll (' + (side.join(' ') || 'none') + ')');
    const con = {}, small = {};
    states.forEach(([l, a]) => { a.contrast.forEach(c => { con[c] = (con[c] || 0) + 1; }); a.small.forEach(c => { small[c] = (small[c] || 0) + 1; }); });
    tally[view] = { states: states.length, contrast: con, small, halos: states.reduce((n, s) => n + s[1].halos, 0) };
    await ctx.close();
  }
  return tally;
}

(async () => {
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'c26b-'));
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  fileChecks();
  const browser = await chromium.launch();
  try {
    await voiceOff(browser);
    await controls(browser);
    await oneVoice(browser);
    await yourGraph(browser);
    await practice(browser, dir);
    await themeAndKeys(browser);
    await backHome(browser);
    const t = await layout(browser);
    for (const [v, r] of Object.entries(t)) {
      notes.push(v + ': ' + r.states + ' states; contrast below 4.5:1: ' + (Object.keys(r.contrast).length ? Object.entries(r.contrast).map(([k, n]) => k + ' ×' + n).join('; ') : 'none') + '; text under 13 px: ' + (Object.keys(r.small).length ? Object.entries(r.small).map(([k, n]) => k + ' ×' + n).join('; ') : 'none') + '; halo copies skipped ' + r.halos);
    }
    if (!process.env.NO_REAL_CLIPS) await voiceOn(browser); else notes.push('voice on with the real clips: left out (NO_REAL_CLIPS)');
  } finally { await browser.close(); }
  ok(!errors.length, 'no console or page errors (' + errors.slice(0, 5).join(' | ') + ')');
  ok(!requests.length, 'no network requests (' + requests.slice(0, 5).join(' | ') + ')');
  notes.forEach(n => console.log('note: ' + n));
  fails.forEach(f => console.log('FAIL ' + f));
  console.log((fails.length ? 'FAILED' : 'PASSED') + ': ' + checks + ' checks, ' + fails.length + ' failing (developer test, not acceptance)');
  process.exit(fails.length ? 1 : 0);
})();
