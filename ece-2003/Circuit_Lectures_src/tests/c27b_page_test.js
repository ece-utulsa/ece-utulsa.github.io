/* Developer test of C27b Completing the Square v1.0.0 (own page layout, Doug's page "Completing the square", version
   1798632970-298d, 30 Dec 2026). Not acceptance.
   Usage: node tests/c27b_page_test.js <absolute path to the built C27b html>; PAGE_URL runs it over http; NO_REAL_CLIPS
   leaves out the real-time voice run.
   Checks: the shipped file (version in four places plus footer and badge, CSP with hashes only, no innerHTML, eval, new
   Function, speechSynthesis, window.__ or the page's cts1 key outside the embedded data, 97 clips, footer links); no console
   or page errors and no network request in any run; every sentence (97) with the voice off on a fake clock, played straight
   through by one Play ("Play again" only after sentence 97), each caption word for word against narration_lines.tsv, each
   next sentence only after the hold (1.4 s plus the sentence's h) and after the picture has stopped; the same 97 with the
   voice on and the real clips in real time (each picture starts with its own clip, the next clip only after the clip has
   ended plus the hold, one voice); Back, Next, the nine part buttons (they only jump), the step chips, the arrow keys, Pause
   and Play, Voice; Sliders: every b and c the sliders reach (33 × 41) against this test's own completed square (the
   equation, the sentence under the pictures, the outputs), the five presets, Watch c run out, a drag of the vertex; Your
   turn: every feedback branch of Check, Hint, Show solution, Clear my answers, the picture finishing itself; work kept and
   restored, bad stored data refused; the dark switch and its kept choice; only this page's storage keys; Back to the lecture
   from Sliders and Your turn at 1130×880, 1366×640 and 390×844 (lands at the top, the lecture on the sentence it was left
   on, Play stopped on leaving and going on from the same sentence; the bar stays on screen; no section heading under it; no
   sideways scroll). */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v1.0.10';
const TITLE = 'Completing the Square';
const SRC = path.join(__dirname, '..', 'C27b_CompletingSquare');
const ROWS = fs.readFileSync(path.join(SRC, 'narration_lines.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const SHOWN = ROWS.map(r => r[2]), HOLD = ROWS.map(r => +r[4]), N = ROWS.length;
const PARTS = ['History', 'Two jobs', 'The square', 'Example 1', 'Example 2', 'Example 3', 'Example 4', 'Formula', 'Summary'];
const STEPS = ROWS.map(r => (r[3].match(/^(?:.*\. )?Step (\d)\./) || [])[1] || '');
const PART_FIRST = PARTS.map(p => ROWS.findIndex(r => r[1] === p));
const WORK = 'ece2003-c27b-work', KEYS = [WORK, 'ece2003-theme'];
const STILL_MS = 200, STEP_MS = 100;
const fails = [], notes = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Clip signature (length and a hash of the whole data URI, since clips 21 and 51 speak the same words): the same in Node and in the page. */
function sig(uri) { let h = 0; for (let i = 0; i < uri.length; i++) h = (h * 31 + uri.charCodeAt(i)) | 0; return uri.length + ':' + h; }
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
  const sg = function (u) { let h = 0; for (let i = 0; i < u.length; i++) h = (h * 31 + u.charCodeAt(i)) | 0; return u.length + ':' + h; };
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
  ok(/Week_13[\\/]C27b_Completing_the_Square_v1\.0\.10\.html$/.test(FILE), 'file name version and week folder');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(html.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(/\n {2}Version: v1\.0\.10\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /en-GB-LibbyNeural, rate -15 %/.test(html), 'header comment: version, owner line, voice and rate');
  ok(html.includes('<span class="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'; style-src 'sha256-[^']+'/.test(csp) && !/unsafe|https?:/.test(csp), 'CSP: hashes only, no unsafe source, no host');
  for (const bad of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'fonts.googleapis', 'cts1', ' style="'])
    ok(!bare.includes(bad), 'shipped file has no ' + bad);
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N, N + ' embedded clips');
  const links = [...html.matchAll(/<footer>.*?<\/footer>/gs)][0][0].match(/href="([^"]+)"/g).map(h => h.slice(6, -1));
  ok(links.length === 3 && /^C27_The_Laplace_Transform_and_Its_Table_v[\d.]+\.html$/.test(links[1]) && /^C28_Inverse_Laplace_by_Partial_Fractions_v[\d.]+\.html$/.test(links[2]) && links[0] === '../../index.html', 'footer: home, previous and next links (' + links + ')');
  for (const f of links) ok(fs.existsSync(path.resolve(path.dirname(FILE), f)), 'footer link resolves: ' + f);
}

/* ── voice off, fake clock: every sentence, straight through ── */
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
  await page.click('#play');
  let t = 0, stops = 0, prev = '';
  while (t < 2000000 && (await textOf(page, '#play')) !== 'Play again') {
    await page.clock.runFor(STEP_MS * 10); t += STEP_MS * 10;
    const lb = await textOf(page, '#play'); if (lb !== 'Pause' && lb !== 'Play again') stops++;
  }
  ok(stops === 0, 'voice off: one Play runs without stopping (' + stops + ' stops)');
  ok((await textOf(page, '#lpos')) === 'Sentence ' + N + ' of ' + N && (await textOf(page, '#play')) === 'Play again', 'voice off: Play stops only after sentence ' + N + ' and reads "Play again"');
  notes.push('voice off 1–' + N + ': ' + (t / 1000).toFixed(0) + ' s of page time');
  const log = await page.evaluate(() => TEST_LOG);
  ok(log.audio.length === 0, 'voice off plays no sound');
  if (log.say[0][0] !== 'Sentence 1 of ' + N) log.say.unshift(['Sentence 1 of ' + N, SHOWN[0], 0]);
  judge(log, 1, N, 'voice off');
  await page.click('#play'); await page.clock.runFor(500);
  ok(['Sentence 1 of ' + N, 'Sentence 2 of ' + N].includes(await textOf(page, '#lpos')) && (await textOf(page, '#play')) === 'Pause', 'voice off: Play again starts from sentence 1');
  await ctx.close();
}

/* ── voice on, real clips in real time ── */
async function voiceOn(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  const t0 = Date.now();
  await page.click('#play');
  while (Date.now() - t0 < 3600000 && !((await textOf(page, '#play')) === 'Play again' && (await textOf(page, '#lpos')) === 'Sentence ' + N + ' of ' + N)) await page.waitForTimeout(500);
  const log = await page.evaluate(() => TEST_LOG);
  const plays = log.audio.filter(a => a[0] === 'playing'), ends = log.audio.filter(a => a[0] === 'ended');
  ok(plays.length === N && JSON.stringify(plays.map(a => CLIP_OF[a[1]])) === JSON.stringify(SHOWN.map((_, k) => k + 1)), 'voice on: the ' + N + ' clips play once each, in order, from one Play (' + plays.length + ' plays)');
  ok(ends.length === N, 'voice on: every clip plays to its end (' + ends.length + ')');
  ok(log.maxPlaying <= 1, 'voice on: never more than one clip sounding');
  let early = 0, late = 0, shortHold = 0, worst = 0;
  for (let k = 1; k <= N; k++) {
    const p = plays.find(a => CLIP_OF[a[1]] === k), s = log.say.find(a => a[0] === 'Sentence ' + k + ' of ' + N), e = ends.find(a => CLIP_OF[a[1]] === k);
    if (!p || !e) continue;
    if (s && k > 1) { const d = s[2] - p[2]; worst = Math.max(worst, Math.abs(d)); if (d < -250) early++; if (d > 250) late++; }
    const nextPlay = log.audio.find(a => a[0] === 'play' && CLIP_OF[a[1]] === k + 1);
    if (nextPlay && nextPlay[2] - e[2] < HOLD[k - 1] - 30) { shortHold++; fails.push('voice on: clip ' + (k + 1) + ' started ' + (nextPlay[2] - e[2]).toFixed(0) + ' ms after clip ' + k + ' ended, under the hold ' + HOLD[k - 1]); }
  }
  ok(early === 0 && late === 0, 'voice on: each sentence (picture and caption) changes within 250 ms of its clip starting (early ' + early + ', late ' + late + ', worst ' + worst.toFixed(0) + ' ms)');
  checks++;
  notes.push('voice on: ' + N + ' clips in ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min; holds short: ' + shortHold + '; worst caption offset ' + worst.toFixed(0) + ' ms');
  await ctx.close();
}


/* ── Back, Next, part buttons, step chips, keys ── */
async function controls(browser) {
  const { ctx, page } = await open(browser);
  for (let k = 1; k < N; k++) {
    await page.click('#next');
    if (norm(await textOf(page, '#say')) !== norm(SHOWN[k])) fails.push('Next to sentence ' + (k + 1) + ': caption differs');
    const chip = await page.$eval('#eq', e => { const s = e.querySelector('.stg'); return s ? s.textContent : ''; });
    if (chip !== (STEPS[k] ? 'Step ' + STEPS[k] : '') && !(chip && !STEPS[k])) fails.push('sentence ' + (k + 1) + ': step chip "' + chip + '", spoken step ' + STEPS[k]);
  }
  checks += 2;
  ok(await page.$eval('#next', e => e.disabled) && (await textOf(page, '#lpos')) === 'Sentence ' + N + ' of ' + N && (await textOf(page, '#play')) === 'Play again', 'Next reaches ' + N + ', is then disabled, and Play reads Play again');
  for (let k = N - 2; k >= 0; k--) { await page.click('#back'); if (k % 10 === 0) ok(norm(await textOf(page, '#say')) === norm(SHOWN[k]), 'Back to sentence ' + (k + 1)); }
  ok(await page.$eval('#back', e => e.disabled), 'Back disabled on the first sentence');
  ok(JSON.stringify(await page.$$eval('#parts button', b => b.map(x => x.textContent))) === JSON.stringify(PARTS), 'the nine part buttons in order');
  for (let j = 0; j < PARTS.length; j++) {
    await page.locator('#parts button').nth(j).click();
    ok(norm(await textOf(page, '#say')) === norm(SHOWN[PART_FIRST[j]]) && await page.locator('#parts button').nth(j).evaluate(e => e.classList.contains('on')) && (await textOf(page, '#play')) === 'Play', 'part button ' + PARTS[j] + ' jumps to its first sentence, is marked, and does not play');
  }
  await page.locator('#parts button').nth(3).click();
  ok((await textOf(page, '#d h2')) === 'Example 1: not zero', 'Example 1 heading beside the picture');
  for (let k = 0; k < 6; k++) await page.click('#next');
  ok((await page.$$eval('#d div .chip', c => c.map(e => e.textContent))).join() === ',1,2,3,4', 'six sentences on, the lines earned so far stay with their chips (' + (await page.$$eval('#d div .chip', c => c.map(e => e.textContent))).join() + ')');
  ok(await page.$eval('#d div.four .chip', e => getComputedStyle(e).backgroundColor) === 'rgb(217, 0, 18)', 'the Step 4 chip is red');
  await page.keyboard.press('ArrowRight');
  ok((await textOf(page, '#lpos')) === 'Sentence ' + (PART_FIRST[3] + 8) + ' of ' + N, 'ArrowRight moves on');
  await page.keyboard.press('ArrowLeft');
  ok((await textOf(page, '#lpos')) === 'Sentence ' + (PART_FIRST[3] + 7) + ' of ' + N, 'ArrowLeft moves back');
  ok((await page.$$eval('#g svg rect', r => r.length)) > 10, 'the area picture is drawn');
  await page.click('#play'); await page.waitForTimeout(300);
  ok((await textOf(page, '#play')) === 'Pause', 'Play reads Pause while playing');
  await page.click('#play');
  ok((await textOf(page, '#play')) === 'Play', 'Pause stops');
  await ctx.close();
}

/* ── Sliders ── */
/** The completed square of s² + bs + c, worked here. */
function cs(b, c) { const p = b / 2, lo = c - p * p, q = Math.sqrt(Math.abs(lo)); return { p, lo, q }; }
async function setSlider(page, id, v) { await page.$eval('#' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v)); }
async function sliders(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="move"]');
  ok((await page.$eval('#rb', e => e.value)) === '6' && (await page.$eval('#rc', e => e.value)) === '13', 'Sliders start at b = 6, c = 13');
  let bad = 0, n = 0;
  for (let bi = -16; bi <= 16; bi++) {
    await setSlider(page, 'rb', bi / 2);
    for (let ci = 0; ci <= 40; ci++) {
      await setSlider(page, 'rc', ci / 2);
      const b = bi / 2, c = ci / 2, { p, lo, q } = cs(b, c), r = await page.evaluate(() => [document.getElementById('eq2').textContent, document.getElementById('live').textContent, document.getElementById('ob').textContent, document.getElementById('oc').textContent]);
      const eq = norm(r[0]).replace(/ *= */, ' = '), live = norm(r[1]);
      const right = (p === 0 ? 's2' : '(s ' + (p < 0 ? '− ' : '+ ') + nf(Math.abs(p)) + ')2') + (Math.abs(lo) < 1e-6 ? '' : lo > 0 ? ' + ' + nf(lo) : ' − ' + nf(-lo));
      let good = eq.endsWith('= ' + right) && r[2] === nf(b) && r[3] === nf(c);
      if (lo > 1e-6) good = good && live.includes(nf(lo) + ' is left over') && live.includes('j' + nf(q) + '.') && live.includes(nf(lo) + ' above zero');
      else if (Math.abs(lo) < 1e-6) good = good && live.includes('nothing left over') && live.includes('meet at ' + nf(-p) + '.');
      else good = good && live.includes(nf(-lo) + ' short') && live.includes('at ' + nf(-p - q) + ' and ' + nf(-p + q) + '.');
      n++; if (!good) { bad++; if (bad < 5) fails.push('Sliders b = ' + b + ', c = ' + c + ': "' + eq + '" / "' + live + '"'); }
    }
  }
  ok(bad === 0, 'Sliders: ' + n + ' settings, the equation, the sentence and the outputs match this test (' + bad + ' differ)');
  for (const [b, c] of [[6, 13], [6, 5], [8, 16], [-6, 5], [3, 6]]) {
    await page.click('#ex button[data-b="' + b + '"][data-c="' + c + '"]'); await page.waitForTimeout(50);
    ok((await page.$eval('#rb', e => e.value)) === String(b) && (await page.$eval('#rc', e => e.value)) === String(c), 'preset s² ' + (b < 0 ? '− ' : '+ ') + Math.abs(b) + 's + ' + c);
  }
  await page.click('#drain'); await page.waitForTimeout(100);
  const top = await page.$eval('#rc', e => e.value); await page.waitForTimeout(900);
  ok(top === '20' && (await page.$eval('#rc', e => e.value)) === '0' && (await page.$eval('#rb', e => e.value)) === '3', 'Watch c run out: c to 20, then down to 0, b kept (reduced motion: jumps)');
  await page.click('#ex button[data-b="6"][data-c="13"]');
  const box = await page.$eval('#gp', e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
  const X = v => box.l + 10 + (box.w - 20) * (v + 9) / 18, Y = v => box.t + box.h - 6 - (box.h - 12) * (v + 17) / 41;
  await page.mouse.move(X(-3), Y(4)); await page.mouse.down(); await page.mouse.move(X(2), Y(-4), { steps: 8 }); await page.mouse.up();
  const b1 = +(await page.$eval('#rb', e => e.value)), c1 = +(await page.$eval('#rc', e => e.value));
  ok(Math.abs(b1 + 4) < 0.51 && Math.abs((c1 - b1 * b1 / 4) + 4) < 0.6, 'drag the vertex to (2, −4): b = ' + b1 + ', c = ' + c1 + ' (vertex (' + (-b1 / 2) + ', ' + (c1 - b1 * b1 / 4) + '))');
  await page.mouse.move(X(-8), Y(20)); await page.mouse.down(); await page.mouse.move(X(-7), Y(18)); await page.mouse.up();
  ok(+(await page.$eval('#rb', e => e.value)) === b1, 'a press away from the vertex does not move it');
  await ctx.close();
}

/* ── Your turn ── */
async function check(page, j, a, b) { await page.fill('#i' + j + 'a', a); await page.fill('#i' + j + 'b', b); await page.click('#q' + j + ' [data-a=c]'); return norm(await textOf(page, '#q' + j + ' .fb')); }
async function yourTurn(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="turn"]');
  const svgs = async j => page.$eval('#q' + j + ' .pg', e => e.querySelectorAll('rect').length);
  ok((await check(page, 0, '', '')) === 'Fill in both boxes. Numbers, fractions like 5/2, and roots like √3 all work.', 'empty boxes: asks for both');
  ok((await check(page, 0, '3', '1')) === 'Yours multiplies out to s2 + 6s + 10. The middle is right, but the last number is not 9.', 'q1 wrong last number');
  ok((await check(page, 0, '2', '0')) === 'Yours multiplies out to s2 + 4s + 4. The middle number should be 6.', 'q1 wrong middle');
  const before = await svgs(0);
  ok((await check(page, 0, '3', '0')) === 'Yes: a perfect square, with nothing left over.' && await page.$eval('#q0 .fb', e => e.classList.contains('ok')), 'q1 right');
  ok((await svgs(0)) !== before, 'q1: the picture finishes itself');
  ok((await check(page, 1, '3.73', '3.73')) === 'Two different roots are needed: keep both signs of the square root.', 'q2 the same root twice');
  ok((await check(page, 1, '1', '0.27')) === 'Put 1 back: the left side is −2, not 0.', 'q2 a wrong root');
  ok((await check(page, 1, '2-sqrt(3)', '2+√3')) === 'Yes. Both roots give zero when you put them back.', 'q2 right with roots typed');
  ok((await check(page, 1, 'x', '1')) === 'Fill in both boxes. Numbers, fractions like 5/2, and roots like √3 all work.', 'q2 not a number');
  ok((await check(page, 2, '5/2', '7/4')) === 'Yes. It multiplies out to the same quadratic.', 'q3 right as fractions');
  ok((await check(page, 2, '2.5', '2')) === 'Yours multiplies out to s2 + 5s + 8.25. The middle is right, but the last number is not 8.', 'q3 wrong last number');
  for (const [j, h] of [[0, ['Half of 6 is the side of the corner.', 'The corner takes 9. How much of the 9 is left?']], [2, ['5 is odd, and that is fine: half of it is 2.5.', '2.5 squared is 6.25. Take that out of the 8.']]]) {
    const got = [];
    for (let k = 0; k < 3; k++) { await page.click('#q' + j + ' [data-a=h]'); got.push(norm(await textOf(page, '#q' + j + ' .fb'))); }
    ok(JSON.stringify(got) === JSON.stringify(['Hint: ' + h[0], 'Hint: ' + h[1], 'Hint: ' + h[1]]), 'hints of problem ' + (j + 1) + ', two levels');
  }
  await page.click('#q2 [data-a=s]');
  ok(!(await page.$eval('#q2 .sol', e => e.hidden)) && norm(await textOf(page, '#q2 .sol')).includes('(s + 2.5)2 + 1.75') && (await textOf(page, '#q2 [data-a=s]')) === 'Hide solution', 'Show solution');
  await page.click('#q2 [data-a=s]');
  ok(await page.$eval('#q2 .sol', e => e.hidden) && (await textOf(page, '#q2 [data-a=s]')) === 'Show solution', 'Hide solution');
  await page.fill('#i0a', '7'); await page.click('#nav button[data-to="move"]'); await setSlider(page, 'rb', -2.5); await setSlider(page, 'rc', 4);
  ok(JSON.parse(await page.evaluate(k => localStorage.getItem(k), WORK)).i[0] === '7', 'work kept under ' + WORK);
  await page.reload(); await page.waitForTimeout(200);
  ok((await page.$eval('#i0a', e => e.value)) === '7' && (await page.$eval('#rb', e => e.value)) === '-2.5' && (await page.$eval('#rc', e => e.value)) === '4', 'work and sliders restored after reload');
  await page.click('#clear');
  ok((await page.$$eval('#qs input', e => e.map(x => x.value).join(''))) === '' && (await textOf(page, '#q0 .fb')) === '', 'Clear my answers empties the boxes and the feedback');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys);
  await ctx.close();
  const o2 = await open(browser, { storage: { [WORK]: JSON.stringify({ b: 'x', c: 999, i: 'not a list' }) } });
  ok((await o2.page.$eval('#rb', e => e.value)) === '0' && (await o2.page.$eval('#rc', e => e.value)) === '20' && (await o2.page.$$eval('#qs input', e => e.map(x => x.value).join(''))) === '', 'bad stored work: b and c clamped to the slider ranges, the boxes left empty');
  await o2.ctx.close();
  const o3 = await open(browser, { storage: { [WORK]: '{not json' } });
  ok((await o3.page.$eval('#rb', e => e.value)) === '6', 'stored work that is not JSON is ignored');
  await o3.ctx.close();
}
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
  ok((await textOf(page, '#play')) === 'Play' && (last[0] === 'pause' || last[0] === 'ended'), 'going to Sliders stops the voice and Play');
  await page.click('#voice'); await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice on', 'Voice toggles back on');
  await ctx.close();
}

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
    for (const id of ['move', 'turn']) {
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
    for (const [name, fn] of [['controls', controls], ['voiceOff', voiceOff], ['oneVoice', oneVoice], ['sliders', sliders], ['yourTurn', yourTurn], ['theme', theme], ['home', home]].concat(process.env.NO_REAL_CLIPS ? [] : [['voiceOn', voiceOn]])) {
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
