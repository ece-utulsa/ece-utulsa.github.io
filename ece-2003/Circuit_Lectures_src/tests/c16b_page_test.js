/* Developer test of C16b Two Equations at Once v1.0.2 (own page layout, Doug's page "Two equations at once", version
   1798632978-7ecb, 30 Dec 2026). Not acceptance.
   Usage: node tests/c16b_page_test.js <absolute path to the built C16b html>; PAGE_URL runs it over http; NO_REAL_CLIPS
   leaves out the real-time voice run.
   Checks: the shipped file (version in four places plus footer and badge, CSP with hashes only, no innerHTML, eval, new
   Function, speechSynthesis or window.__ outside the embedded data, 148 clips, footer links); no console or page errors and
   no network request in any run; every sentence (148) with the voice off on a fake clock, sitting by sitting (Play stops
   after sentences 32, 99 and 135; the extra part runs to 148), each caption word for word against narration_lines.tsv, each
   next sentence only after the hold (1.4 s plus the sentence's h) and after the picture has stopped; the same 148 with the
   voice on and the real clips in real time (each picture starts with its own clip, the next clip only after the clip has
   ended plus the hold, one voice); Back, Next, the eleven part buttons, the arrow keys, Pause and Play, Voice; Slide it:
   every slider to both ends, 300 random settings (X = A⁻¹K, the determinant line and the crossing label against this test's
   own solution), the four presets, Turn them parallel, a drag of the crossing and of each line; Aim it: the lecture pair
   aimed by hand by dragging both arrows, Pair 2 and Pair 3 by Use the inverse, Start over; Your turn: every feedback branch
   of Check, Hint, Show solution, Clear my answers, complex answers in the usual forms; answers kept and restored, bad stored
   data refused; the dark switch and its kept choice; only this page's storage keys; Back to the lecture from Slide, Aim and
   Your turn at 1130×880, 1366×640 and 390×844 (lands at the top, the lecture on the sentence it was left on, Play stopped
   on leaving and going on from the same sentence; the bar stays on screen; no section heading under it; no sideways
   scroll). */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v1.0.2';
const TITLE = 'Two Equations at Once: Simultaneous Equations and Matrices';
const SRC = path.join(__dirname, '..', 'C16b_SimultaneousEquations');
const ROWS = fs.readFileSync(path.join(SRC, 'narration_lines.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const SHOWN = ROWS.map(r => r[2]), HOLD = ROWS.map(r => +r[4]), N = ROWS.length;
const PARTS = ['History', 'Lines', 'Elimination', 'Matrix', 'Inverse', 'Example 1', 'Example 2', 'Example 3', 'Example 4', 'Summary', 'Why it works'];
const PART_FIRST = PARTS.map(p => ROWS.findIndex(r => r[1] === p));
const SIT_END = [32, 99, 135, 148];                /* Play stops after these sentences (1-based) */
const KEYS = ['ece2003-c16b-work', 'ece2003-theme'];
const STILL_MS = 200, STEP_MS = 100;
const fails = [], notes = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Clip signature (length and a slice of the base64): the same in Node and in the page. */
function sig(uri) { return uri.length + ':' + uri.slice(200, 260); }
const CLIP_OF = {};
for (let k = 0; k < N; k++) CLIP_OF[sig('data:audio/mpeg;base64,' + fs.readFileSync(path.join(SRC, 'clips', 's1_' + (k + 1) + '.mp3')).toString('base64'))] = k + 1;
const errors = [], requests = [];
/** The page's own rounding for display (two decimals, true minus). */
function nf(v, d = 2) { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? '−' : '') + Math.abs(r); }

/* ── in-page instruments (test only, added before the page's scripts run) ── */
/** Log every sentence change, repaint of the lecture picture and clip event on the page's clock. */
function instrument() {
  const L = window.TEST_LOG = { say: [], paint: [], audio: [], maxPlaying: 0 };
  const playing = new Set(), seen = new WeakSet(), P = HTMLMediaElement.prototype, play = P.play;
  const sg = function (u) { return u.length + ':' + u.slice(200, 260); };
  P.play = function () {
    const a = this;
    if (!seen.has(a)) {
      seen.add(a);
      a.addEventListener('playing', function () { playing.add(a); L.maxPlaying = Math.max(L.maxPlaying, playing.size); L.audio.push(['playing', sg(a.src), performance.now()]); });
      a.addEventListener('pause', function () { playing.delete(a); L.audio.push(['pause', sg(a.src), performance.now()]); });
      a.addEventListener('ended', function () { playing.delete(a); L.audio.push(['ended', sg(a.src), performance.now()]); });
    }
    L.audio.push(['play', sg(a.src), performance.now()]);
    return play.call(this);
  };
  document.addEventListener('DOMContentLoaded', function () {
    const pos = document.getElementById('lpos');
    new MutationObserver(function () {
      const last = L.say[L.say.length - 1];
      if (!last || last[0] !== pos.textContent) L.say.push([pos.textContent, document.getElementById('say').textContent, performance.now()]);
    }).observe(pos, { childList: true, characterData: true, subtree: true });
    new MutationObserver(function () { L.paint.push(performance.now()); }).observe(document.getElementById('g'), { childList: true, subtree: true });
  });
}

/** A fresh page; clock: a paused fake clock; motion: allow movement. */
async function open(browser, { w = 1366, h = 768, clock = false, motion = false, storage = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url()) && !r.url().startsWith(OWN)) requests.push(r.url()); });
  await page.addInitScript(instrument);
  if (storage) await page.addInitScript(kv => { for (const [k, v] of kv) localStorage.setItem(k, v); }, Object.entries(storage));
  if (clock) await page.clock.install({ time: 0 });
  await page.goto(URL_);
  await page.evaluate(() => document.fonts.ready);
  if (clock) { await page.clock.pauseAt(100000); await page.clock.runFor(500); } else await page.waitForTimeout(250);
  return { ctx, page };
}
const textOf = (page, sel) => page.$eval(sel, e => e.textContent);
const norm = s => s.replace(/\s+/g, ' ').trim();

/* ── the shipped file ── */
function fileChecks() {
  const html = fs.readFileSync(FILE, 'utf8'), bare = html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, 'data:');
  ok(/Week_06[\\/]C16b_Two_Equations_at_Once_v1\.0\.2\.html$/.test(FILE), 'file name version and week folder');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(html.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(/\n {2}Version: v1\.0\.2\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /en-GB-LibbyNeural, rate -15 %/.test(html), 'header comment: version, owner line, voice and rate');
  ok(html.includes('<span class="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + ' '), 'badge and footer stamp');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'; style-src 'sha256-[^']+'/.test(csp) && !/unsafe|https?:/.test(csp), 'CSP: hashes only, no unsafe source, no host');
  for (const bad of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'fonts.googleapis', 'TT={'])
    ok(!bare.includes(bad), 'shipped file has no ' + bad);
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N, N + ' embedded clips');
  ok(html.includes('href="../Week_05/C16_Thevenin_and_Norton_Harder_Cases_v2.0.4.html"') && html.includes('href="C17_Node_Voltage_Analysis_v2.0.3.html"') && html.includes('href="../../index.html"'), 'footer: previous, next and home links');
  for (const f of ['../Week_05/C16_Thevenin_and_Norton_Harder_Cases_v2.0.4.html', 'C17_Node_Voltage_Analysis_v2.0.3.html', '../../index.html'])
    ok(fs.existsSync(path.resolve(path.dirname(FILE), f)), 'footer link resolves: ' + f);
}

/* ── voice off, fake clock: every sentence, sitting by sitting ── */
/** Check one played stretch [from, to] (1-based): order, captions, holds and stillness. */
function judge(log, from, to, how) {
  const seq = log.say.filter(s => { const k = +s[0].replace(/Sentence (\d+) of \d+/, '$1'); return k >= from && k <= to; });
  const want = []; for (let k = from; k <= to; k++) want.push('Sentence ' + k + ' of ' + N);
  ok(JSON.stringify(seq.map(s => s[0])) === JSON.stringify(want), how + ': sentences ' + from + ' to ' + to + ' each once, in order (' + seq.map(s => s[0].replace(/Sentence | of \d+/g, '')).join(',') + ')');
  ok(JSON.stringify(seq.map(s => norm(s[1]))) === JSON.stringify(SHOWN.slice(from - 1, to).map(norm)), how + ': every caption word for word, ' + from + ' to ' + to);
  let still = 0, held = 0;
  for (let j = 0; j + 1 < seq.length; j++) {
    const a = seq[j][2], b = seq[j + 1][2], k = from + j, last = log.paint.filter(p => p >= a && p < b).pop();
    if (last === undefined || b - last >= STILL_MS) still++; else fails.push(how + ': sentence ' + (k + 1) + ' began ' + (b - last).toFixed(0) + ' ms after the last repaint');
    if (b - a >= HOLD[k - 1]) held++; else fails.push(how + ': sentence ' + (k + 1) + ' began ' + (b - a).toFixed(0) + ' ms after sentence ' + k + ', under its hold ' + HOLD[k - 1]);
  }
  checks += 2;
  notes.push(how + ' ' + from + '–' + to + ': ' + still + ' of ' + (seq.length - 1) + ' changes after the picture had stopped; ' + held + ' after at least the hold');
}
async function voiceOff(browser) {
  const { ctx, page } = await open(browser, { clock: true, motion: true });
  await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice off' && (await page.getAttribute('#voice', 'aria-pressed')) === 'false', 'Voice off button reads Voice off');
  const run = async (label) => { let t = 0; while (t < 2000000 && (await textOf(page, '#play')) !== label) { await page.clock.runFor(STEP_MS * 10); t += STEP_MS * 10; } return t; };
  const stretches = [[1, 32, 'Play part 2'], [33, 99, 'Play part 3'], [100, 135, 'Play again']];
  for (const [from, to, label] of stretches) {
    await page.click('#play');
    const t = await run(label);
    ok((await textOf(page, '#lpos')) === 'Sentence ' + to + ' of ' + N && (await textOf(page, '#play')) === label, 'voice off: Play stops after sentence ' + to + ' and reads "' + label + '"');
    notes.push('voice off ' + from + '–' + to + ': ' + (t / 1000).toFixed(0) + ' s of page time');
  }
  await page.locator('#parts button').nth(10).click();
  await page.click('#play');
  await run('Play again');
  ok((await textOf(page, '#lpos')) === 'Sentence 148 of 148', 'voice off: the extra part plays to sentence 148');
  const log = await page.evaluate(() => TEST_LOG);
  ok(log.audio.length === 0, 'voice off plays no sound');
  /* the first sentence was already showing when Play began */
  if (log.say[0][0] !== 'Sentence 1 of ' + N) log.say.unshift(['Sentence 1 of ' + N, SHOWN[0], 0]);
  judge(log, 1, 32, 'voice off'); judge(log, 33, 99, 'voice off'); judge(log, 100, 135, 'voice off'); judge(log, 136, 148, 'voice off');
  await page.click('#play');
  ok((await textOf(page, '#lpos')) === 'Sentence 137 of 148' || (await textOf(page, '#lpos')) === 'Sentence 136 of 148', 'voice off: Play again after the extra part starts the extra part again');
  await ctx.close();
}

/* ── voice on, real clips in real time ── */
async function voiceOn(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  const t0 = Date.now();
  for (const [stop, label, first] of [[32, 'Play part 2', null], [99, 'Play part 3', null], [135, 'Play again', null], [148, 'Play again', 10]]) {
    if (first !== null) await page.locator('#parts button').nth(first).click();
    await page.click('#play');
    while (Date.now() - t0 < 3600000 && !((await textOf(page, '#play')) === label && (await textOf(page, '#lpos')) === 'Sentence ' + stop + ' of ' + N)) await page.waitForTimeout(500);
  }
  const log = await page.evaluate(() => TEST_LOG);
  const plays = log.audio.filter(a => a[0] === 'playing'), ends = log.audio.filter(a => a[0] === 'ended');
  ok(plays.length === N && JSON.stringify(plays.map(a => CLIP_OF[a[1]])) === JSON.stringify(SHOWN.map((_, k) => k + 1)), 'voice on: the 148 clips play once each, in order (' + plays.length + ' plays)');
  ok(ends.length === N, 'voice on: every clip plays to its end (' + ends.length + ')');
  ok(log.maxPlaying <= 1, 'voice on: never more than one clip sounding');
  let early = 0, late = 0, shortHold = 0, worst = 0;
  for (let k = 1; k <= N; k++) {
    const p = plays.find(a => CLIP_OF[a[1]] === k), s = log.say.find(a => a[0] === 'Sentence ' + k + ' of ' + N), e = ends.find(a => CLIP_OF[a[1]] === k);
    if (!p || !e) continue;
    if (s && k > 1 && k !== 33 && k !== 100 && k !== 136) { const d = s[2] - p[2]; worst = Math.max(worst, Math.abs(d)); if (d < -250) early++; if (d > 250) late++; }
    const nextPlay = log.audio.find(a => a[0] === 'play' && CLIP_OF[a[1]] === k + 1);
    if (nextPlay && !SIT_END.includes(k) && nextPlay[2] - e[2] < HOLD[k - 1] - 30) { shortHold++; fails.push('voice on: clip ' + (k + 1) + ' started ' + (nextPlay[2] - e[2]).toFixed(0) + ' ms after clip ' + k + ' ended, under the hold ' + HOLD[k - 1]); }
  }
  ok(early === 0 && late === 0, 'voice on: each sentence (picture and caption) changes within 250 ms of its clip starting (early ' + early + ', late ' + late + ', worst ' + worst.toFixed(0) + ' ms)');
  checks++;
  notes.push('voice on: 148 clips in ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min; holds short: ' + shortHold + '; worst caption offset ' + worst.toFixed(0) + ' ms');
  await ctx.close();
}

/* ── Back, Next, part buttons, keys, Pause, Voice ── */
async function controls(browser) {
  const { ctx, page } = await open(browser);
  for (let k = 1; k < N; k++) { await page.click('#next'); if ((await textOf(page, '#say')) !== SHOWN[k]) fails.push('Next to sentence ' + (k + 1) + ': caption differs'); }
  checks++;
  ok(await page.$eval('#next', e => e.disabled) && (await textOf(page, '#lpos')) === 'Sentence 148 of 148', 'Next reaches 148 and is then disabled');
  for (let k = N - 2; k >= 0; k--) { await page.click('#back'); if (k % 10 === 0) ok(norm(await textOf(page, '#say')) === norm(SHOWN[k]), 'Back to sentence ' + (k + 1)); }
  ok(await page.$eval('#back', e => e.disabled), 'Back disabled on the first sentence');
  ok(JSON.stringify(await page.$$eval('#parts button', b => b.map(x => x.textContent))) === JSON.stringify(PARTS), 'the eleven part buttons in order');
  ok(JSON.stringify(await page.$$eval('#parts .st > b', b => b.map(x => x.textContent))) === JSON.stringify(['1. Two lines', '2. The matrix', '3. Complex numbers', 'Extra']), 'the three sittings and the extra part named');
  for (let j = 0; j < PARTS.length; j++) {
    await page.locator('#parts button').nth(j).click();
    ok(norm(await textOf(page, '#say')) === norm(SHOWN[PART_FIRST[j]]) && await page.locator('#parts button').nth(j).evaluate(e => e.classList.contains('on')), 'part button ' + PARTS[j] + ' opens its first sentence and is marked');
  }
  await page.locator('#parts button').nth(4).click();
  for (let k = 0; k < 4; k++) await page.click('#next');                      /* the Inverse part's Step 1 is its fifth sentence */
  ok((await textOf(page, '#eq .stg')) === 'Step 1', 'Inverse, fifth sentence: Step 1 chip');
  await page.keyboard.press('ArrowRight');
  ok((await textOf(page, '#lpos')) === 'Sentence ' + (PART_FIRST[4] + 6) + ' of ' + N && (await textOf(page, '#eq .stg')) === 'Step 2', 'ArrowRight moves on (Step 2 chip)');
  await page.keyboard.press('ArrowLeft');
  ok((await textOf(page, '#lpos')) === 'Sentence ' + (PART_FIRST[4] + 5) + ' of ' + N, 'ArrowLeft moves back');
  for (let k = 0; k < 3; k++) await page.click('#next');
  ok(await page.$eval('#eq .stg', e => e.classList.contains('four') && e.textContent === 'Step 4'), 'Step 4 chip is the red one');
  ok(await page.$$eval('#d div.four .chip', e => e.length) === 1, 'the step 4 line beside the picture carries the red chip');
  await ctx.close();
  /* Pause and Play, Voice, fake clock */
  const P2 = await open(browser, { clock: true });
  const p2 = P2.page;
  await p2.click('#voice'); await p2.click('#play');
  ok((await textOf(p2, '#play')) === 'Pause', 'Play reads Pause while playing');
  await p2.clock.runFor(12000);
  const at = await textOf(p2, '#lpos');
  await p2.click('#play');
  await p2.clock.runFor(20000);
  ok((await textOf(p2, '#lpos')) === at && (await textOf(p2, '#play')) === 'Play' && at !== 'Sentence 1 of 148', 'Pause holds the sentence (' + at + ')');
  await p2.click('#play'); await p2.clock.runFor(25000);
  ok((await textOf(p2, '#lpos')) !== at, 'Play goes on after Pause');
  await P2.ctx.close();
}

/* ── one voice: Next while a clip plays, a lower section while playing ── */
async function oneVoice(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  await page.click('#play'); await page.waitForTimeout(1500);
  await page.click('#next'); await page.waitForTimeout(1200);
  await page.click('#next'); await page.waitForTimeout(1200);
  let log = await page.evaluate(() => TEST_LOG);
  ok(log.maxPlaying <= 1, 'Next during a clip: still one voice');
  ok(log.audio.filter(a => a[0] === 'play').map(a => CLIP_OF[a[1]]).join(',').startsWith('1,2,3'), 'Next during a clip starts the clip of the new sentence (' + log.audio.filter(a => a[0] === 'play').map(a => CLIP_OF[a[1]]).join(',') + ')');
  await page.click('#nav button[data-to="move"]'); await page.waitForTimeout(600);
  log = await page.evaluate(() => TEST_LOG);
  const last = log.audio[log.audio.length - 1];
  ok((await textOf(page, '#play')) === 'Play' && (last[0] === 'pause' || last[0] === 'ended'), 'going to Slide it stops the voice and Play');
  await page.click('#voice'); await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice on', 'Voice toggles back on');
  await ctx.close();
}

/* ── Slide it ── */
/** Set the six sliders (a, b, c, d, e, f) as a student would, through input events. */
async function setSliders(page, v) {
  await page.evaluate(v => { 'abcdef'.split('').forEach((q, j) => { const e = document.getElementById('s' + q); e.value = v[j]; e.dispatchEvent(new Event('input', { bubbles: true })); }); }, v);
}
/** What Slide it shows: the slider outputs, the answer column, the determinant line, the picture's text. */
async function readMove(page) {
  return page.evaluate(() => {
    const eq = document.getElementById('eq2'), mx = eq.querySelectorAll('.mx'), last = mx[mx.length - 1];
    return { out: 'abcdef'.split('').map(q => document.getElementById('o' + q).textContent), eq: eq.textContent, col: last ? [...last.querySelectorAll('b')].map(b => b.textContent) : null,
      det: (eq.querySelector('.fr b+b') || {}).textContent, live: document.getElementById('live').textContent, pic: document.getElementById('ga').textContent };
  });
}
/** This test's own answer for a x + b y = e, c x + d y = f. */
function mine(a, b, c, d, e, f) { const D = a * d - b * c; return D === 0 ? { D } : { D, x: (d * e - b * f) / D, y: (a * f - c * e) / D }; }
async function slideIt(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="move"]'); await page.waitForTimeout(300);
  let m = await readMove(page);
  ok(JSON.stringify(m.out) === JSON.stringify(['3', '1', '1', '2', '9', '8']) && JSON.stringify(m.col) === JSON.stringify(['2', '3']), 'Slide it opens on the lecture pair, crossing (2, 3)');
  for (const [q, lo, hi] of [['a', -5, 5], ['b', -5, 5], ['c', -5, 5], ['d', -5, 5], ['e', -20, 20], ['f', -20, 20]]) {
    for (const v of [lo, hi]) {
      await page.evaluate(([q, v]) => { const e = document.getElementById('s' + q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, [q, v]);
      const r = await readMove(page);
      ok(r.out['abcdef'.indexOf(q)] === nf(v), 'slider ' + q + ' to ' + v + ' reads ' + nf(v));
    }
    await setSliders(page, [3, 1, 1, 2, 9, 8]);
  }
  let bad = 0, zero = 0, far = 0;
  const rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  for (let t = 0; t < 300; t++) {
    const v = [rnd(-5, 5), rnd(-5, 5), rnd(-5, 5), rnd(-5, 5), rnd(-20, 20), rnd(-20, 20)];
    if (t % 25 === 0) { v[2] = v[0] * (t % 2 ? 1 : -1); v[3] = v[1] * (t % 2 ? 1 : -1); }   /* some zero determinants */
    await setSliders(page, v);
    const r = await readMove(page), s = mine(...v), none = (v[0] === 0 && v[1] === 0) || (v[2] === 0 && v[3] === 0);
    if (s.D === 0) { zero++; if (!/no inverse/.test(r.eq) || !/0/.test(r.eq) || (!none && !/Zero determinant/.test(r.live))) { bad++; fails.push('Slide it ' + v + ': zero determinant not shown: ' + r.eq + ' | ' + r.live); } continue; }
    const want = [nf(s.x), nf(s.y)];
    if (JSON.stringify(r.col) !== JSON.stringify(want) || r.det !== nf(s.D)) { bad++; fails.push('Slide it ' + v + ': shows ' + r.col + ' over ' + r.det + ', want ' + want + ' over ' + nf(s.D)); continue; }
    if (!none && !r.live.includes('= ' + nf(s.D) + '.')) { bad++; fails.push('Slide it ' + v + ': determinant line ' + r.live); continue; }
    const inside = s.x > -10.4 && s.x < 10.4 && s.y > -6.4 && s.y < 6.4;
    if (!inside) far++;
    const lab = inside ? '(' + nf(s.x) + ', ' + nf(s.y) + ')' : 'crossing at (' + nf(s.x, 1) + ', ' + nf(s.y, 1) + ')';
    if (!r.pic.includes(lab)) { bad++; fails.push('Slide it ' + v + ': the picture does not label ' + lab); }
  }
  ok(bad === 0, 'Slide it: 300 random settings agree with this test\'s own solution (' + zero + ' with zero determinant, ' + far + ' with the crossing off the axes, ' + bad + ' disagree)');
  for (const [name, v, col] of [['The lecture', [3, 1, 1, 2, 9, 8], ['2', '3']], ['Minus signs', [4, -1, -2, 3, 10, 0], ['3', '2']], ['New pair', [2, 1, -1, 1, 3, 0], ['1', '1']], ['Zero determinant', [1, 2, 2, 4, 8, 10], null]]) {
    await page.click('#ex button:text-is("' + name + '")'); await page.waitForTimeout(200);
    const r = await readMove(page);
    ok(JSON.stringify(r.out) === JSON.stringify(v.map(x => nf(x))) && (col ? JSON.stringify(r.col) === JSON.stringify(col) : /no inverse/.test(r.eq) && /parallel/.test(r.live)), 'preset ' + name);
  }
  await page.click('#ex button:text-is("The lecture")'); await page.click('#par'); await page.waitForTimeout(800);
  m = await readMove(page);
  ok(JSON.stringify(m.out.slice(0, 4)) === JSON.stringify(['3', '1', '3', '1']) && /no inverse/.test(m.eq) && /parallel, so they never cross/.test(m.live), 'Turn them parallel: line 2 takes line 1\'s direction, determinant 0, never cross');
  /* drags */
  await page.click('#ex button:text-is("The lecture")'); await page.waitForTimeout(200);
  const box = await page.$eval('#ga', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const RM = box.w < 460 ? { x0: -6.4, x1: 9.4 } : { x0: -10.4, x1: 10.4 };
  const px = (x, y) => [box.x + 4 + (x - RM.x0) / (RM.x1 - RM.x0) * (box.w - 8), box.y + 4 + (6.4 - y) / 12.8 * (box.h - 8)];
  let [sx, sy] = px(2, 3), [tx, ty] = px(-3, -2);
  await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move((sx + tx) / 2, (sy + ty) / 2, { steps: 4 }); await page.mouse.move(tx, ty, { steps: 4 }); await page.mouse.up();
  m = await readMove(page);
  ok(JSON.stringify(m.out.slice(0, 4)) === JSON.stringify(['3', '1', '1', '2']) && JSON.stringify(m.col) === JSON.stringify(['−3', '−2']) && m.out[4] === '−11' && m.out[5] === '−7', 'drag the crossing to (−3, −2): coefficients kept, e = −11, f = −7, crossing (−3, −2) (' + m.out + ' ' + m.col + ')');
  await page.click('#ex button:text-is("The lecture")'); await page.waitForTimeout(200);
  [sx, sy] = px(4, -3); [tx, ty] = px(5, -3);                       /* on 3x + y = 9, away from the crossing */
  await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 5 }); await page.mouse.up();
  m = await readMove(page);
  ok(JSON.stringify(m.out.slice(0, 4)) === JSON.stringify(['3', '1', '1', '2']) && m.out[4] === '12' && m.out[5] === '8', 'drag line 1 one unit right: e becomes 12, the rest kept (' + m.out + ')');
  await page.click('#ex button:text-is("The lecture")'); await page.waitForTimeout(200);
  [sx, sy] = px(8, 0); [tx, ty] = px(8, 1);                         /* on x + 2y = 8 */
  await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 5 }); await page.mouse.up();
  m = await readMove(page);
  ok(JSON.stringify(m.out.slice(0, 5)) === JSON.stringify(['3', '1', '1', '2', '9']) && m.out[5] === '10', 'drag line 2 one unit up: f becomes 10, the rest kept (' + m.out + ')');
  await ctx.close();
}

/* ── Aim it ── */
async function aimIt(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="aim"]'); await page.waitForTimeout(300);
  ok(/Drag x and y until both sums land/.test(await textOf(page, '#live3')), 'Aim it opens with the instruction and the misses');
  const b = await page.$eval('#p0', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const fs_ = Math.max(13, Math.min(19, b.w / 24)), u = Math.min((b.w - 6) / 9.2, (b.h - fs_ * 2 - 6) / 9.2), w0 = u * 9.2;
  const P = (x, y) => [b.x + (b.w - w0) / 2 + (x + 4.6) * u, b.y + fs_ * 1.8 + (b.h - fs_ * 1.8 - w0) / 2 + (4.6 - y) * u];
  const drag = async (from, to) => { const [a1, a2] = P(...from), [c1, c2] = P(...to); await page.mouse.move(a1, a2); await page.mouse.down(); await page.mouse.move(c1, c2, { steps: 6 }); await page.mouse.up(); };
  await drag([2, 0], [2, -2]);
  await drag([0, 2], [2, 0]);
  let t = await textOf(page, '#live3');
  ok(/^Both land\. You found it by hand\. x = 2 − j2, y = 2\.$/.test(norm(t)), 'Aim it: x dragged to 2 − j2 and y to 2 by hand: both land (' + norm(t) + ')');
  ok(await page.$$eval('#p1 circle, #p2 circle', c => c.some(e => e.getAttribute('fill') !== 'none' && /^#(00803c|3cc87d)$/.test(e.getAttribute('fill')))), 'the green rings fill when the sums land');
  for (const [n, x, y, inv] of [[1, '2 + j', '2 − j', '1/'], [2, '1 − j', '1 + j', '']]) {
    await page.click('#ex3 button[data-n="' + n + '"]'); await page.waitForTimeout(100);
    ok(!/Both land/.test(await textOf(page, '#live3')), 'Pair ' + (n + 1) + ' starts unsolved');
    await page.click('#useinv'); await page.waitForTimeout(300);
    t = norm(await textOf(page, '#live3'));
    ok(/^Both land\. The inverse, .* gave it in one step\./.test(t), 'Pair ' + (n + 1) + ': Use the inverse lands both (' + t + ')');
    notes.push('Aim it pair ' + (n + 1) + ' by the inverse: ' + t);
  }
  await page.click('#mess'); await page.waitForTimeout(100);
  ok(/Drag x and y/.test(await textOf(page, '#live3')), 'Start over');
  await ctx.close();
}

/* ── Your turn ── */
async function yourTurn(browser) {
  let { ctx, page } = await open(browser);
  const fb = k => textOf(page, '#q' + k + ' .fb').then(norm);
  const fill = async (id, v) => { await page.fill('#' + id, v); };
  const check = k => page.click('#q' + k + ' [data-a=c]');
  await check(0); ok((await fb(0)) === 'Fill in the determinant first.', 'Q1 empty: fill in the determinant first');
  await fill('i0d', '24'); await check(0); ok(/You added the other diagonal: subtract it\./.test(await fb(0)), 'Q1 determinant 24: you added the other diagonal');
  await fill('i0d', '10'); await check(0); ok(/Multiply the main diagonal, then subtract/.test(await fb(0)), 'Q1 determinant 10: multiply, then subtract');
  await fill('i0d', '16'); await check(0); ok(/The determinant is right\. Now fill in x and y\./.test(await fb(0)), 'Q1 right determinant: now x and y');
  await fill('i0x', '2'); await fill('i0y', '4'); await check(0); ok((await fb(0)) === 'You have the two answers the wrong way round.', 'Q1 swapped answers');
  await fill('i0x', '4'); await fill('i0y', '3'); await check(0); ok(/^Put them back: the first equation gives 14, not 16, and the second gives 4, not 0\.$/.test(await fb(0)), 'Q1 wrong y: put them back (' + (await fb(0)) + ')');
  ok(await page.$$eval('#q0 .pg circle', c => c.length) === 0, 'Q1 picture hidden before the right answer');
  await fill('i0y', '2'); await check(0);
  ok(/^Yes\. Both equations are true/.test(await fb(0)) && await page.$eval('#q0 .fb', e => e.classList.contains('ok')), 'Q1 right: Yes');
  ok(/\(4, 2\)/.test(await textOf(page, '#q0 .pg')), 'Q1 picture appears with the crossing (4, 2)');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Main diagonal minus the other one/.test(await fb(0)), 'Q1 hint 1');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Swap the 5 and the 4/.test(await fb(0)), 'Q1 hint 2');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Swap the 5 and the 4/.test(await fb(0)), 'Q1 hint stays on the second');
  await page.click('#q0 [data-a=s]');
  ok(await page.$eval('#q0 .sol', e => !e.hidden && e.querySelectorAll('p').length === 4) && (await textOf(page, '#q0 [data-a=s]')) === 'Hide solution' && /determinant = 20 − 4 = 16/.test(await textOf(page, '#q0 .sol')), 'Q1 Show solution: four lines, button reads Hide solution');
  await page.click('#q0 [data-a=s]'); ok(await page.$eval('#q0 .sol', e => e.hidden), 'Q1 Hide solution');
  await fill('i1d', '0'); await check(1); ok(/Now pick what the lines do/.test(await fb(1)), 'Q2 determinant right, nothing picked');
  await page.click('#q1 [data-q="0"]'); await check(1); ok(/Can they still cross at one point\?/.test(await fb(1)), 'Q2 picked cross at one point');
  await page.click('#q1 [data-q="2"]'); await check(1); ok(/Multiply the first equation by −2 and compare/.test(await fb(1)), 'Q2 picked the same line');
  ok(await page.$eval('#q1 [data-q="2"]', e => e.classList.contains('on')), 'Q2 the picked button is marked');
  await page.click('#q1 [data-q="1"]'); await check(1); ok(/^Yes\. Same direction, but 9 is not −2 times 6/.test(await fb(1)), 'Q2 never cross: Yes');
  ok(await page.$$eval('#q1 .pg line', l => l.length) > 2, 'Q2 picture appears');
  await fill('i2d', '5'); await check(2); ok(/The determinant is not 5\./.test(await fb(2)), 'Q3 determinant 5 refused');
  await fill('i2d', '6'); await fill('i2x', 'abc'); await fill('i2y', '3+2j'); await check(2); ok(/Now fill in x and y/.test(await fb(2)), 'Q3 unreadable x treated as missing');
  for (const [x, y] of [['1+j', '3+j2'], ['1 + i', '3 + 2i'], ['j+1', '2j+3'], ['1+1j', '3+2J']]) {
    await fill('i2x', x); await fill('i2y', y); await check(2);
    ok(/^Yes\./.test(await fb(2)), 'Q3 accepts x = ' + x + ', y = ' + y);
  }
  await fill('i2x', '1−j'); await check(2); ok(/^Put them back/.test(await fb(2)), 'Q3 wrong sign refused');
  await fill('i2x', '1+j');
  ok(await page.$$eval('#q2 .pg circle', c => c.length) >= 2 && await page.$$eval('#q2 .pg path', c => c.length) >= 4, 'Q3 picture: both planes with their rings and arrows');
  /* kept in this browser */
  await page.reload(); await page.waitForTimeout(300);
  ok((await page.inputValue('#i0x')) === '4' && (await page.inputValue('#i2x')) === '1+j' && await page.$eval('#q1 [data-q="1"]', e => e.classList.contains('on')), 'answers and the pick restored after reload');
  page.once('dialog', d => d.accept());
  await page.click('#clear');
  ok((await page.inputValue('#i0x')) === '' && (await page.inputValue('#i2d')) === '' && !(await page.$eval('#q1 [data-q="1"]', e => e.classList.contains('on'))) && (await fb(0)) === '', 'Clear my answers empties every box, the pick and the feedback');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('ece2003-c16b-work')).i.every(v => v === '')), 'cleared answers saved');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.every(k => KEYS_.includes(k)), 'only this page\'s storage keys: ' + keys.join(', '));
  await ctx.close();
  /* bad stored data */
  for (const bad of ['{"s":["x",1e9,-1e9,3,4,5],"p":7,"i":"oops"}', 'not json', '{"s":null}']) {
    ({ ctx, page } = await open(browser, { storage: { 'ece2003-c16b-work': bad } }));
    const out = await page.evaluate(() => 'abcdef'.split('').map(q => document.getElementById('s' + q).value));
    ok(out.every(v => Math.abs(+v) <= 20) && !(await page.$$eval('#q1 [data-q].on', e => e.length)), 'bad stored data refused, page usable (' + bad + ' → ' + out + ')');
    await ctx.close();
  }
}
const KEYS_ = KEYS;

/* ── theme ── */
async function theme(browser) {
  const { ctx, page } = await open(browser);
  ok((await page.evaluate(() => document.documentElement.dataset.theme || 'light')) === 'light' && (await textOf(page, '#dark')) === 'Dark view', 'light view first');
  await page.click('#dark');
  ok((await page.evaluate(() => localStorage.getItem('ece2003-theme'))) === 'dark' && (await textOf(page, '#dark')) === 'Light view', 'Dark view kept under ece2003-theme');
  await page.reload(); await page.waitForTimeout(200);
  ok((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'dark view restored on the next visit');
  await page.click('#dark');
  await ctx.close();
}

/* ── Back to the lecture ── */
async function home(browser) {
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, { w, h });
    await page.click('#voice');
    for (let k = 0; k < 4; k++) await page.click('#next');
    for (const id of ['move', 'aim', 'turn']) {
      await page.click('#play'); await page.waitForTimeout(300);
      const at = await textOf(page, '#lpos');
      await page.click('#nav button[data-to="' + id + '"]'); await page.waitForTimeout(400);
      const st = await page.evaluate(id => { const hd = document.querySelector('header').getBoundingClientRect(), sh = document.querySelector('#' + id + ' .sh').getBoundingClientRect(), cur = document.querySelector('#nav button[aria-current=true]'); return { bar: hd.top === 0 && hd.bottom > 0, under: sh.top < hd.bottom - 1, cur: cur && cur.dataset.to, side: document.scrollingElement.scrollWidth > innerWidth, y: scrollY }; }, id);
      ok(st.bar && !st.under && st.cur === id && !st.side && st.y > 50, w + '×' + h + ' ' + id + ': the bar stays on screen and marks it, the heading is not under the bar, no sideways scroll (' + JSON.stringify(st) + ')');
      ok((await textOf(page, '#play')) === 'Play', w + '×' + h + ' ' + id + ': leaving the lecture stopped Play');
      const left = await textOf(page, '#lpos');
      await page.click('#' + id + ' .sh button'); await page.waitForTimeout(400);
      ok((await page.evaluate(() => scrollY)) < 2 && (await textOf(page, '#lpos')) === left, w + '×' + h + ' ' + id + ': Back to the lecture lands at the top on the same sentence (' + left + ', played from ' + at + ')');
      await page.click('#play'); await page.waitForTimeout(200);
      ok((await textOf(page, '#lpos')) === left, w + '×' + h + ' ' + id + ': Play goes on from the same sentence');
      await page.click('#play');
    }
    await ctx.close();
  }
}

(async () => {
  fileChecks();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const [name, fn] of [['controls', controls], ['voiceOff', voiceOff], ['oneVoice', oneVoice], ['slideIt', slideIt], ['aimIt', aimIt], ['yourTurn', yourTurn], ['theme', theme], ['home', home]].concat(process.env.NO_REAL_CLIPS ? [] : [['voiceOn', voiceOn]])) {
      const t = Date.now(); await fn(browser); notes.push(name + ' ran in ' + ((Date.now() - t) / 1000).toFixed(0) + ' s');
    }
  } finally { await browser.close(); }
  ok(errors.length === 0, 'no console or page errors: ' + errors.slice(0, 5).join(' | '));
  ok(requests.length === 0, 'no network requests: ' + requests.slice(0, 5).join(' | '));
  notes.forEach(n => console.log('note: ' + n));
  fails.forEach(f => console.log('FAIL: ' + f));
  console.log((fails.length ? 'FAILED' : 'PASSED') + ': ' + checks + ' checks, ' + fails.length + ' failing');
  process.exit(fails.length ? 1 : 0);
})();
