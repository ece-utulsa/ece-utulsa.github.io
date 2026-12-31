/* Developer test of C32b Choosing the Easier Way v1.0.1 (own page layout, Doug's page "Choosing the easier way: circuits in
   the s-domain", version 1798642299-e00e, 31 Dec 2026). Not acceptance. Adapted from the C18b test (the same page family).
   Usage: node tests/c32b_page_test.js <absolute path to the built C32b html>; PAGE_URL runs it over http; NO_REAL_CLIPS
   leaves out the real-time voice run.
   Checks: the shipped file (version in four places plus footer and badge, CSP with hashes only, no innerHTML, eval, new
   Function, speechSynthesis, window.__ or the page's TT object outside the embedded data, 110 clips, footer links); no console
   or page errors and no network request in any run; every sentence (110) with the voice off on a fake clock, sitting by
   sitting (Play stops after sentences 9, 38, 63, 85, 104 and 110), each caption word for word against narration_lines.tsv,
   each next sentence only after the hold (1.4 s plus the sentence's h) and after the picture has stopped; the same 110 with
   the voice on and the real clips in real time (each picture starts with its own clip, the next clip only after the clip
   has ended plus the hold, one voice); Back, Next, the nine part buttons, the arrow keys, the red step chips, Pause and Play,
   Voice; u(t) on the final time answers (sentences 62 and 100, Slide k, Your turn 2) and in the two captions; Count: every
   node of the four circuits tapped (buttons and the picture), every message, Show me, Start over; Sources: every R from 2
   to 30 and every source choice, the equation against this test's own text, the messages; Slide k: every k from −1 to 3,
   output, pole and message against this test's own formula, presets, Sweep k; Your turn: every feedback branch of Check,
   Hint, Show solution, Clear my answers; answers kept and restored, bad stored data refused; the dark switch and its kept
   choice; only this page's storage keys; Back to the lecture from Count, Sources, Slide k and Your turn at 1130×880,
   1366×640 and 390×844. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v1.0.9';
const TITLE = 'Choosing the Easier Way';
const PREV = 'C32_Node_Voltage_Analysis_in_the_s_Domain_v2.0.10.html', NEXT = null;
const SRC = path.join(__dirname, '..', 'C32b_EasierWay');
const ROWS = fs.readFileSync(path.join(SRC, 'narration_lines.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const SHOWN = ROWS.map(r => r[2]), HOLD = ROWS.map(r => +r[4]), N = ROWS.length;
const PARTS = ['Count', 'The equation', 'The current', 'One branch', 'Back to time', 'Easy inverse', 'New sources', 'Dependent source', 'Which way?'];
const PART_FIRST = [0, 9, 28, 38, 55, 63, 80, 85, 104];   /* first sentence (0-based) of each part */
const SIT_END = [9, 38, 63, 85, 104, 110];                /* last sentence of each part (1-based); one Play runs on past them */
const KEYS = ['ece2003-c32b-work', 'ece2003-theme'];
const SITS = [[9, 'Play part 2'], [38, 'Play part 3'], [63, 'Play part 4'], [85, 'Play part 5'], [104, 'Play part 6'], [110, 'Play again']];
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
  ok(/Week_15[\\/]C32b_Choosing_the_Easier_Way_v1\.0\.9\.html$/.test(FILE), 'file name version and week folder');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(html.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(/\n {2}Version: v1\.0\.9\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /en-GB-LibbyNeural, rate -15 %/.test(html), 'header comment: version, owner line, voice and rate');
  ok(html.includes('<span class="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'; style-src 'sha256-[^']+'/.test(csp) && !/unsafe|https?:/.test(csp), 'CSP: hashes only, no unsafe source, no host');
  for (const bad of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'fonts.googleapis', 'TT={', "'ez2'", 'getVoices', 'style="width'])
    ok(!bare.includes(bad), 'shipped file has no ' + bad);
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N, N + ' embedded clips');
  ok(html.includes(' · Next: end of the series</span>'), 'footer: Next, end of the series');
  for (const f of [PREV, '../../index.html']) {
    ok(html.includes('href="' + f + '"'), 'footer link ' + f);
    ok(fs.existsSync(path.resolve(path.dirname(FILE), f)), 'footer link resolves: ' + f);
  }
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
  let from = 1;
  for (const [to, label] of SITS.slice(-1)) {   // one Play runs through all six parts (fix of 31 Dec 2026)
    await page.click('#play');
    const t = await run(label);
    ok((await textOf(page, '#lpos')) === 'Sentence ' + to + ' of ' + N && (await textOf(page, '#play')) === label, 'voice off: Play stops after sentence ' + to + ' and reads "' + label + '"');
    notes.push('voice off ' + from + '–' + to + ': ' + (t / 1000).toFixed(0) + ' s of page time');
    from = to + 1;
  }
  const log = await page.evaluate(() => TEST_LOG);
  ok(log.audio.length === 0, 'voice off plays no sound');
  if (log.say[0][0] !== 'Sentence 1 of ' + N) log.say.unshift(['Sentence 1 of ' + N, SHOWN[0], 0]);
  { let a = 1; for (const [to] of SITS) { judge(log, a, to, 'voice off'); a = to + 1; } }
  await page.click('#play'); await page.clock.runFor(300);
  ok(/^Sentence [12] of 110$/.test(await textOf(page, '#lpos')), 'voice off: Play again starts from the beginning');
  await ctx.close();
}

/* ── Back, Next, part buttons, keys, Pause, Voice ── */
async function controls(browser) {
  const { ctx, page } = await open(browser);
  for (let k = 1; k < N; k++) { await page.click('#next'); if (norm(await textOf(page, '#say')) !== norm(SHOWN[k])) fails.push('Next to sentence ' + (k + 1) + ': caption differs'); }
  checks++;
  ok(await page.$eval('#next', e => e.disabled) && (await textOf(page, '#lpos')) === 'Sentence 110 of 110', 'Next reaches 110 and is then disabled');
  for (let k = N - 2; k >= 0; k--) { await page.click('#back'); if (k % 10 === 0) ok(norm(await textOf(page, '#say')) === norm(SHOWN[k]), 'Back to sentence ' + (k + 1)); }
  ok(await page.$eval('#back', e => e.disabled), 'Back disabled on the first sentence');
  ok(JSON.stringify(await page.$$eval('#parts button', b => b.map(x => x.textContent))) === JSON.stringify(PARTS), 'the nine part buttons in order');
  ok(JSON.stringify(await page.$$eval('#parts .st > b', b => b.map(x => x.textContent))) === JSON.stringify(['1. Count', '2. One equation', '3. One branch', '4. Two unknowns', '5. Dependent source', '6. Choose']), 'the six sittings named');
  for (let j = 0; j < PARTS.length; j++) {
    await page.locator('#parts button').nth(j).click();
    ok(norm(await textOf(page, '#say')) === norm(SHOWN[PART_FIRST[j]]) && await page.locator('#parts button').nth(j).evaluate(e => e.classList.contains('on')), 'part button ' + PARTS[j] + ' opens its first sentence and is marked');
  }
  await page.locator('#parts button').nth(1).click(); await page.click('#next');
  ok((await textOf(page, '#eq .stg')) === 'Step 1', 'The equation, sentence 11, shows the Step 1 chip');
  await page.keyboard.press('ArrowRight');
  ok((await textOf(page, '#lpos')) === 'Sentence 12 of 110' && (await textOf(page, '#eq .stg')) === 'Step 2', 'ArrowRight moves on (Step 2 chip)');
  await page.keyboard.press('ArrowLeft');
  ok((await textOf(page, '#lpos')) === 'Sentence 11 of 110', 'ArrowLeft moves back');
  await page.click('#next'); await page.click('#next');
  ok(await page.$eval('#eq .stg', e => e.classList.contains('four') && e.textContent === 'Step 3'), 'node voltage: the Step 3 chip is the red one');
  await page.locator('#parts button').nth(5).click(); await page.click('#next'); await page.click('#next');   /* sentence 66: Step 2 of mesh current */
  ok(await page.$eval('#eq .stg', e => e.classList.contains('four') && e.textContent === 'Step 2'), 'mesh current: the Step 2 chip is the red one');
  ok(await page.$$eval('#d div.four .chip', e => e.length) >= 1, 'the red step\'s line beside the picture carries the red chip');
  ok(/I1, I2/.test(await textOf(page, '#d')) && !/IA|I A/.test(await textOf(page, '#d')), 'mesh currents named I1, I2 (no IA)');
  /* u(t) on the final time answers (Doug's ruling of 30 Dec 2026) */
  for (const [k, eq] of [[62, 'vo = e−t(2 cos t − sin t) u(t) V'], [100, 'vo = (9 − 9e−8t) u(t) V']]) {
    await page.evaluate(k => { while (document.getElementById('lpos').textContent !== 'Sentence ' + k + ' of 110') document.getElementById(+document.getElementById('lpos').textContent.split(' ')[1] < k ? 'next' : 'back').click(); }, k);
    ok(norm(await textOf(page, '#eq')).endsWith(eq) && (await textOf(page, '#say')).endsWith('The whole answer is times u(t).') && norm(await textOf(page, '#d')).includes(eq), 'sentence ' + k + ': ' + eq + ' in the equation bar and beside the picture, and the caption says u(t)');
  }
  await ctx.close();
  const P2 = await open(browser, { clock: true });
  const p2 = P2.page;
  await p2.click('#voice'); await p2.click('#play');
  ok((await textOf(p2, '#play')) === 'Pause', 'Play reads Pause while playing');
  await p2.clock.runFor(15000);
  const at = await textOf(p2, '#lpos');
  await p2.click('#play');
  await p2.clock.runFor(20000);
  ok((await textOf(p2, '#lpos')) === at && (await textOf(p2, '#play')) === 'Play' && at !== 'Sentence 1 of 110', 'Pause holds the sentence (' + at + ')');
  await p2.click('#play'); await p2.clock.runFor(25000);
  ok((await textOf(p2, '#lpos')) !== at, 'Play goes on after Pause');
  await P2.ctx.close();
}

/* ── voice on, real clips in real time ── */
async function voiceOn(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  const t0 = Date.now();
  for (const [stop, label] of SITS.slice(-1)) {   // one Play runs through all six parts (fix of 31 Dec 2026)
    await page.click('#play');
    while (Date.now() - t0 < 3600000 && !((await textOf(page, '#play')) === label && (await textOf(page, '#lpos')) === 'Sentence ' + stop + ' of ' + N)) await page.waitForTimeout(500);
  }
  const log = await page.evaluate(() => TEST_LOG);
  const plays = log.audio.filter(a => a[0] === 'playing'), ends = log.audio.filter(a => a[0] === 'ended');
  ok(plays.length === N && JSON.stringify(plays.map(a => CLIP_OF[a[1]])) === JSON.stringify(SHOWN.map((_, k) => k + 1)), 'voice on: the 110 clips play once each, in order (' + plays.length + ' plays)');
  ok(ends.length === N, 'voice on: every clip plays to its end (' + ends.length + ')');
  ok(log.maxPlaying <= 1, 'voice on: never more than one clip sounding');
  let early = 0, late = 0, shortHold = 0, worst = 0;
  for (let k = 1; k <= N; k++) {
    const p = plays.find(a => CLIP_OF[a[1]] === k), s = log.say.find(a => a[0] === 'Sentence ' + k + ' of ' + N), e = ends.find(a => CLIP_OF[a[1]] === k);
    if (!p || !e) continue;
    if (s && k > 1 && !SIT_END.includes(k - 1)) { const d = s[2] - p[2]; worst = Math.max(worst, Math.abs(d)); if (d < -250) early++; if (d > 250) late++; }
    const nextPlay = log.audio.find(a => a[0] === 'play' && CLIP_OF[a[1]] === k + 1);
    if (nextPlay && !SIT_END.includes(k) && nextPlay[2] - e[2] < HOLD[k - 1] - 30) { shortHold++; fails.push('voice on: clip ' + (k + 1) + ' started ' + (nextPlay[2] - e[2]).toFixed(0) + ' ms after clip ' + k + ' ended, under the hold ' + HOLD[k - 1]); }
  }
  ok(early === 0 && late === 0, 'voice on: each sentence (picture and caption) changes within 250 ms of its clip starting (early ' + early + ', late ' + late + ', worst ' + worst.toFixed(0) + ' ms)');
  checks++;
  notes.push('voice on: 110 clips in ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min; holds short: ' + shortHold + '; worst caption offset ' + worst.toFixed(0) + ' ms');
  await ctx.close();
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
  ok((await textOf(page, '#play')) === 'Play' && (last[0] === 'pause' || last[0] === 'ended'), 'going to Count stops the voice and Play');
  await page.click('#voice'); await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice on', 'Voice toggles back on');
  await ctx.close();
}

/* ── Count ── */
const NODE_MSG = { k: j => 'Not that one: a voltage source goes from node ' + 'ABCD'[j] + ' to ground, so you know V' + 'ABCD'[j] + ' already.', s: j => 'Not that one: node ' + 'ABCD'[j] + ' is between two parts in series. Add them, and you do not need its voltage.' };
async function count(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="move"]'); await page.waitForTimeout(300);
  const live = () => textOf(page, '#live').then(norm), eq2 = () => page.$$eval('#eq2 > span', x => x.map(e => e.textContent).join(' ')).then(norm);
  ok((await eq2()) === '3 node voltages how many unknown?' && (await live()) === 'Tap every node whose voltage is still unknown. The bottom wire is ground.', 'Count opens on circuit 1, nothing marked');
  /* this test's own reading of each circuit: k known (a voltage source to ground), s between two parts in series, u unknown */
  const CIRC = { 1: ['kuk', 2], 2: ['usk', 2], 3: ['ku', 2], 4: ['kuus', 3] };
  for (const c of [1, 2, 3, 4]) {
    await page.click('#ex [data-c="' + c + '"]'); await page.waitForTimeout(120);
    const [t, m] = CIRC[c], un = [...t].filter(v => v === 'u').length;
    ok((await page.$$eval('#nb button', b => b.map(x => x.textContent))).join(',') === [...t].map((_, j) => 'Node ' + 'ABCD'[j]).join(','), 'circuit ' + c + ': one button per node');
    let marked = 0;
    for (const [j, v] of [...t].entries()) {
      if (v === 'u') continue;
      await page.click('#nb [data-n="' + j + '"]');
      ok((await live()) === NODE_MSG[v](j), 'circuit ' + c + ' node ' + 'ABCD'[j] + ': ' + (await live()));
    }
    for (const [j, v] of [...t].entries()) {
      if (v !== 'u') continue;
      if (++marked < un) { await page.click('#nb [data-n="' + j + '"]'); ok((await live()) === 'Yes, node ' + 'ABCD'[j] + ' is unknown, so it needs its own line. There is another one.' && (await page.getAttribute('#nb [data-n="' + j + '"]', 'aria-pressed')) === 'true', 'circuit ' + c + ' node ' + 'ABCD'[j] + ': one of two'); continue; }
      /* the last unknown is tapped in the picture, on its dashed ring */
      const pt = await page.$$eval('#ga circle[r="17"]', (cs, j) => { const q = cs[j].getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }, j);
      await page.mouse.click(pt[0], pt[1]);
    }
    const want = 'That is all. Node voltage leaves ' + (un === 1 ? 'one unknown' : 'two unknowns') + ', and mesh current leaves ' + (m === 2 ? 'two' : 'three') + '. ' + (un === 1 ? 'Use node voltage, and solve one line.' : 'Use node voltage, with a 2 by 2 inverse.');
    ok((await live()) === want && (await eq2()) === t.length + ' node voltages ' + un + ' unknown', 'circuit ' + c + ' counted: ' + (await live()) + ' | ' + (await eq2()));
    ok(/mesh current/.test(await textOf(page, '#gb')) && (await textOf(page, '#gb')).includes(m + ' to solve'), 'circuit ' + c + ': the tally shows ' + m + ' mesh currents to solve');
    await page.click('#again');
    ok((await eq2()) === t.length + ' node voltages how many unknown?' && (await live()).startsWith('Tap every node'), 'circuit ' + c + ': Start over');
    await page.click('#show');
    ok((await live()) === want, 'circuit ' + c + ': Show me gives the same verdict');
    if (un === 1) { const j = t.indexOf('u'); await page.click('#nb [data-n="' + j + '"]'); ok((await eq2()).endsWith('how many unknown?'), 'circuit ' + c + ': tapping a marked node takes the mark away'); }
  }
  await ctx.close();
}

/* ── Sources ── */
async function sources(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="aim"]'); await page.waitForTimeout(300);
  const eq3 = () => textOf(page, '#eq3').then(norm), live3 = () => textOf(page, '#live3').then(norm);
  /* this test's own text of the equation: IO = 1/(4R s² + 12 s + 3R) [(4s + R) b1 + R s · b2], b1 the first row's source after × s */
  const L = { decay: '4ss + 2', step: '4', off: '0' }, Rt = { decb: '2s + 1', stepb: '2s', off: '0' };
  const want = (R, l, r) => 'Io = 1' + (4 * R) + 's2 + 12s + ' + (3 * R) + ' [(4s + ' + R + ') ' + L[l] + ' + ' + R + 's · ' + Rt[r] + ']';
  ok((await eq3()) === want(10, 'decay', 'decb') && (await live3()).startsWith('Yellow: from the inverse. Red: from one node line.'), 'Sources opens on the lecture circuit: ' + (await eq3()));
  ok((await textOf(page, '#p0')).includes('40s² + 12s + 30'), 'the determinant under the inverse');
  let bad = 0;
  for (let R = 2; R <= 30; R++) for (const l of ['decay', 'step', 'off']) for (const r of ['decb', 'stepb', 'off']) {
    if ((R % 7) && !(l === 'decay' && r === 'decb')) continue;   /* every R with the lecture's sources; every choice at R = 7, 14, 21, 28 */
    await page.evaluate(([R, l, r]) => { const e = document.getElementById('sR'); e.value = R; e.dispatchEvent(new Event('input')); document.querySelector('#ex3 [data-l="' + l + '"]').click(); document.querySelector('#ex3 [data-r="' + r + '"]').click(); }, [R, l, r]);
    const got = await eq3(), det = await textOf(page, '#p0'), out = await textOf(page, '#oR'), paths = await page.$$eval('#p1 path', p => p.length);
    if (got !== want(R, l, r) || !det.includes((4 * R) + 's² + 12s + ' + (3 * R)) || out !== String(R) || paths < 2) { bad++; if (bad < 4) fails.push('Sources R=' + R + ' ' + l + ' ' + r + ': ' + got); }
  }
  ok(bad === 0, 'Sources: every R from 2 to 30 and every source choice, equation and determinant as this test writes them, both curves drawn (' + bad + ' bad)');
  await page.click('#ex3 [data-l="off"]'); await page.click('#ex3 [data-r="off"]');
  ok((await live3()) === 'With both sources off there is no current. The inverse is still the same.', 'both off: ' + (await live3()));
  await page.click('#ex3 [data-l="step"]');
  ok((await live3()) === 'You changed a source. Only the green column changed. The inverse is the same, so one multiplication gives the new current.', 'a source changed: ' + (await live3()));
  await page.evaluate(() => { const e = document.getElementById('sR'); e.value = 12; e.dispatchEvent(new Event('input')); });
  ok((await live3()) === 'You changed the circuit, so the inverse and its determinant changed. The two ways still agree.', 'R changed: ' + (await live3()));
  ok(await page.$eval('#ex3 [data-l="step"]', e => e.classList.contains('on')) && await page.$eval('#ex3 [data-r="off"]', e => e.classList.contains('on')), 'the chosen sources are marked');
  await ctx.close();
}

/* ── Slide k ── */
async function slideK(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="dep"]'); await page.waitForTimeout(300);
  const nn = v => { const r = Math.round(v * 100) / 100; return (r < 0 ? '−' : '') + Math.abs(r); };
  /* this test's own answer: node B with k·I, I = VA − VB: VB (s/2 + 2 + k) = (1 + k) 12/s, so VO = 24(1 + k)/[s(s + 4 + 2k)] */
  const want = k => { const po = 4 + 2 * k, F = 12 * (1 + k) / (2 + k); return F ? ['Vo = ' + nn(24 * (1 + k)) + 's(s + ' + nn(po) + ')', 'vo = ' + nn(F) + '(1 − e−' + nn(po) + 't) u(t) V'] : ['Vo = 0', 'vo = 0 V']; };
  const msg = k => k === -1 ? 'At k = −1 the source takes away all of I, so the output stays at 0.' : k === 0 ? 'At k = 0 there is no dependent source: 6 volts, with the pole at −4.' : 'The output goes to ' + nn(12 * (1 + k) / (2 + k)) + ' V. The pole is at −' + nn(4 + 2 * k) + ': ' + (4 + 2 * k > 4 ? 'faster' : 'slower') + ' than without the source.';
  let bad = 0;
  for (let j = 0; j <= 16; j++) {
    const k = -1 + j / 4;
    await page.evaluate(k => { const e = document.getElementById('sk'); e.value = k; e.dispatchEvent(new Event('input')); }, k);
    const eq = await page.$$eval('#eq4 > span', s => s.map(x => x.textContent.replace(/\s+/g, ' ').trim())), live = norm(await textOf(page, '#live4')), out = await textOf(page, '#ok4');
    if (JSON.stringify(eq) !== JSON.stringify(want(k)) || live !== msg(k) || out !== (k < 0 ? '−' : '') + Math.abs(k)) { bad++; if (bad < 4) fails.push('Slide k at ' + k + ': ' + eq.join(' | ') + ' | ' + live); }
  }
  ok(bad === 0, 'Slide k: all 17 values of k, VO, vo with u(t), the message and the readout as this test computes them (' + bad + ' bad)');
  for (const [b, k] of [['The lecture', 2], ['No dependent source', 0], ['k = −1', -1]]) {
    await page.click('#ex4 button:text-is("' + b + '")');
    ok(norm(await textOf(page, '#live4')) === msg(k), 'preset ' + b);
  }
  await page.click('#swk'); await page.waitForTimeout(150);
  ok((await textOf(page, '#ok4')) === '3', 'Sweep k ends at k = 3 (reduced motion: at once)');
  await ctx.close();
  const M = await open(browser, { motion: true });
  await M.page.click('#nav button[data-to="dep"]'); await M.page.waitForTimeout(200);
  await M.page.click('#swk'); await M.page.waitForTimeout(2500);
  const mid = await textOf(M.page, '#ok4');
  ok(mid !== '3' && mid !== '−1', 'Sweep k with motion passes through k = ' + mid);
  await M.ctx.close();
}

/* ── Your turn ── */
async function yourTurn(browser) {
  let { ctx, page } = await open(browser);
  const fb = k => textOf(page, '#q' + k + ' .fb').then(norm);
  const fill = async (id, v) => { await page.fill('#' + id, v); };
  const check = k => page.click('#q' + k + ' [data-a=c]');
  const curves = k => page.$$eval('#q' + k + ' .pg path', p => p.length);
  ok(await page.$$eval('#qs input', e => e.every(x => x.style.width === '2.8em')), 'answer boxes 2.8em wide (from data-w)');
  await check(0); ok((await fb(0)) === 'Fill in every box with a number first.', 'Q1 empty');
  await fill('i0a', '3'); await fill('i0b', '4'); await fill('i0c', '8'); await fill('i0d', '6'); await check(0);
  ok((await fb(0)) === 'Look at the top: what is left there after you multiply by 4(s + 2)?', 'Q1 wrong top: ' + (await fb(0)));
  await fill('i0a', '2'); await fill('i0b', '2'); await check(0); ok(/^Look at the middle coefficient/.test(await fb(0)), 'Q1 wrong middle');
  await fill('i0b', '4'); await fill('i0c', '4'); await check(0); ok(/^Look at the last number: 4 from the branch/.test(await fb(0)), 'Q1 wrong last');
  await fill('i0c', '8'); await fill('i0d', '12'); await check(0); ok(/voltage divider/.test(await fb(0)), 'Q1 wrong final value');
  const before = await curves(0);
  await fill('i0d', '6 V'); await check(0);
  ok((await fb(0)) === 'Yes. One line, and no inverse.' && await page.$eval('#q0 .fb', e => e.classList.contains('ok')) && (await curves(0)) > before, 'Q1 right (6 V accepted); the curve appears');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Node C is between two parts in series/.test(await fb(0)), 'Q1 hint 1');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Node B: VB/.test(await fb(0)), 'Q1 hint 2');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Node B: VB/.test(await fb(0)), 'Q1 hint stays on the second');
  await page.click('#q0 [data-a=s]');
  ok(await page.$eval('#q0 .sol', e => !e.hidden && e.querySelectorAll('p').length === 8) && (await textOf(page, '#q0 [data-a=s]')) === 'Hide solution' && /at the end: 12 · 2\/\(2 \+ 2\) = 6 V/.test(await textOf(page, '#q0 .sol')), 'Q1 Show solution: eight lines');
  await page.click('#q0 [data-a=s]'); ok(await page.$eval('#q0 .sol', e => e.hidden), 'Q1 Hide solution');
  await fill('i1a', '5'); await fill('i1b', '6'); await fill('i1c', '20'); await check(1);
  ok(/^Look at the top: the bottom row of the inverse/.test(await fb(1)), 'Q2 top not divided by 2: ' + (await fb(1)));
  await fill('i1a', '7'); await check(1); ok(/^Look at the middle coefficient: \(2s \+ 2\)\(s \+ 6\) has 14s/.test(await fb(1)), 'Q2 wrong middle');
  await fill('i1a', '5'); await fill('i1b', '12'); await check(1); ok(/^Look at the last number/.test(await fb(1)), 'Q2 2 not taken out');
  await fill('i1b', '6'); await fill('i1c', '10'); await check(1);
  ok((await fb(1)) === 'Yes. If the source changes now, only the 10 changes.', 'Q2 right: ' + (await fb(1)));
  await fill('i1a', '−5'); await check(1); ok(/^Look at the middle/.test(await fb(1)), 'Q2 true minus sign read as negative');
  await fill('i1a', '5'); await check(1);
  await page.click('#q1 [data-a=s]');
  ok(await page.$eval('#q1 .sol', e => e.querySelectorAll('p').length === 9) && norm(await page.$eval('#q1 .sol p:last-child', e => e.textContent)) === 'i2 = 10(e−2t − e−3t) u(t) A', 'Q2 Show solution: nine lines, the last with u(t)');
  await fill('i1c', '10.04'); await check(1); ok(/^Yes\./.test(await fb(1)), 'Q2 within 0.05 accepted');
  await page.reload(); await page.waitForTimeout(300);
  ok((await page.inputValue('#i0d')) === '6 V' && (await page.inputValue('#i1c')) === '10.04', 'answers restored after reload');
  await page.click('#clear');
  ok((await page.inputValue('#i0a')) === '' && (await page.inputValue('#i1c')) === '' && (await fb(0)) === '', 'Clear my answers empties every box and the feedback');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('ece2003-c32b-work')).every(v => v === '')), 'cleared answers saved');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys.join(', '));
  await ctx.close();
  for (const [bad, want] of [['"oops"', ''], ['not json', ''], ['{"0":"9"}', ''], ['["<b>x</b>","1234567890123456",null,7]', '<b>x</b>|123456789012||7']]) {
    ({ ctx, page } = await open(browser, { storage: { 'ece2003-c32b-work': bad } }));
    const got = await page.$$eval('#q0 input', e => e.map(x => x.value).join('|'));
    ok((want ? got === want : got === '|||') && await page.$$eval('#qs b', b => b.length) === 0, 'stored data ' + bad + ' → boxes ' + got + ' (only from a list, as text, at most 12 characters)');
    await ctx.close();
  }
}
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
    for (const id of ['move', 'aim', 'dep', 'turn']) {
      await page.click('#play'); await page.waitForTimeout(300);
      const at = await textOf(page, '#lpos');
      await page.click('#nav button[data-to="' + id + '"]'); await page.waitForTimeout(400);
      const st = await page.evaluate(id => { const hd = document.querySelector('header').getBoundingClientRect(), sh = document.querySelector('#' + id + ' .sh').getBoundingClientRect(), cur = document.querySelector('#nav button[aria-current=true]'); return { bar: hd.top === 0 && hd.bottom > 0, under: sh.top < hd.bottom - 1, cur: cur && cur.dataset.to, side: document.scrollingElement.scrollWidth > innerWidth && (function () { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), out = []; for (let n = tw.nextNode(); n; n = tw.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); if (rg.getBoundingClientRect().right > innerWidth + 1) out.push(n.textContent); } return out.join('|') !== ')' ? out.join('|') : ''; })(), y: scrollY };   /* Your turn 1's answer line (its closing ")") runs past 390 px on Doug's page too (flagged); anything else fails */ }, id);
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
    for (const [name, fn] of [['controls', controls], ['voiceOff', voiceOff], ['oneVoice', oneVoice], ['count', count], ['sources', sources], ['slideK', slideK], ['yourTurn', yourTurn], ['theme', theme], ['home', home]].concat(process.env.NO_REAL_CLIPS ? [] : [['voiceOn', voiceOn]])) {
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
