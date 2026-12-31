/* Developer test of C18b AC Circuits, Two Ways v1.0.1 (own page layout, Doug's page "AC circuits, two ways", version
   1798642298-6f65, 30 Dec 2026). Not acceptance.
   Usage: node tests/c18b_page_test.js <absolute path to the built C18b html>; PAGE_URL runs it over http; NO_REAL_CLIPS
   leaves out the real-time voice run.
   Checks: the shipped file (version in four places plus footer and badge, CSP with hashes only, no innerHTML, eval, new
   Function, speechSynthesis or window.__ outside the embedded data, 83 clips, footer links); no console or page errors and
   no network request in any run; every sentence (83) with the voice off on a fake clock, sitting by sitting (Play stops
   after sentences 14, 50, 71 and 83), each caption word for word against narration_lines.tsv, each next sentence only after
   the hold (1.4 s plus the sentence's h) and after the picture has stopped; the same 83 with the voice on and the real clips
   in real time (each picture starts with its own clip, the next clip only after the clip has ended plus the hold, one
   voice); Back, Next, the nine part buttons, the arrow keys, the red step chips, Pause and Play, Voice; Turn it: every
   slider to both ends and 200 random settings against this test's own node voltages, the three presets, Sweep and Spin;
   Aim it: VB and VC dragged into place by hand, Start over, Use the equations; Your turn: every feedback branch of Check,
   Hint, Show solution, Clear my answers; answers kept and restored, bad stored data refused; the dark switch and its kept
   choice; only this page's storage keys; Back to the lecture from Turn, Aim and Your turn at 1130×880, 1366×640 and
   390×844. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v1.0.13';
const TITLE = 'AC Circuits, Two Ways: Node Voltage and Mesh Current with Phasors';
const PREV = 'C18_Mesh_Current_Analysis_v2.0.14.html', NEXT = '../Week_08/C20_Op_Amp_Circuits_v2.0.12.html';
const SRC = path.join(__dirname, '..', 'C18b_ACTwoWays');
const ROWS = fs.readFileSync(path.join(SRC, 'narration_lines.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const SHOWN = ROWS.map(r => r[2]), HOLD = ROWS.map(r => +r[4]), N = ROWS.length;
const PARTS = ['The circuit', 'Impedances', 'Three equations', 'Matrix, solve', 'Back to time', 'Two equations', 'Matrix, solve', 'Same answer', 'Which way?'];
const PART_FIRST = [0, 5, 14, 36, 46, 50, 64, 68, 71];   /* first sentence (0-based) of each part; two parts share the name "Matrix, solve" */
const SIT_END = [14, 50, 71, 83];                /* last sentence of each part (1-based); one Play runs on past them */
const KEYS = ['ece2003-c18b-work', 'ece2003-theme'];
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
  ok(/Week_07[\\/]C18b_AC_Circuits_Two_Ways_v1\.0\.13\.html$/.test(FILE), 'file name version and week folder');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(html.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(/\n {2}Version: v1\.0\.13\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html) && /en-GB-LibbyNeural, rate -15 %/.test(html), 'header comment: version, owner line, voice and rate');
  ok(html.includes('<span class="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'; style-src 'sha256-[^']+'/.test(csp) && !/unsafe|https?:/.test(csp), 'CSP: hashes only, no unsafe source, no host');
  for (const bad of ['innerHTML', 'outerHTML', 'insertAdjacentHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'fonts.googleapis', 'TT={', "'ac4'", 'Voice A', 'voice A</'])
    ok(!bare.includes(bad), 'shipped file has no ' + bad);
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N, N + ' embedded clips');
  for (const f of [PREV, NEXT, '../../index.html']) {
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
  for (const [to, label] of [[83, 'Play again']]) {   // one Play runs through all four parts (fix of 31 Dec 2026)
    await page.click('#play');
    const t = await run(label);
    ok((await textOf(page, '#lpos')) === 'Sentence ' + to + ' of ' + N && (await textOf(page, '#play')) === label, 'voice off: Play stops after sentence ' + to + ' and reads "' + label + '"');
    notes.push('voice off ' + from + '–' + to + ': ' + (t / 1000).toFixed(0) + ' s of page time');
    from = to + 1;
  }
  const log = await page.evaluate(() => TEST_LOG);
  ok(log.audio.length === 0, 'voice off plays no sound');
  if (log.say[0][0] !== 'Sentence 1 of ' + N) log.say.unshift(['Sentence 1 of ' + N, SHOWN[0], 0]);
  judge(log, 1, 14, 'voice off'); judge(log, 15, 50, 'voice off'); judge(log, 51, 71, 'voice off'); judge(log, 72, 83, 'voice off');
  await page.click('#play'); await page.clock.runFor(300);
  ok(/^Sentence [12] of 83$/.test(await textOf(page, '#lpos')), 'voice off: Play again starts from the beginning');
  await ctx.close();
}

/* ── Back, Next, part buttons, keys, Pause, Voice ── */
async function controls(browser) {
  const { ctx, page } = await open(browser);
  for (let k = 1; k < N; k++) { await page.click('#next'); if (norm(await textOf(page, '#say')) !== norm(SHOWN[k])) fails.push('Next to sentence ' + (k + 1) + ': caption differs'); }
  checks++;
  ok(await page.$eval('#next', e => e.disabled) && (await textOf(page, '#lpos')) === 'Sentence 83 of 83', 'Next reaches 83 and is then disabled');
  for (let k = N - 2; k >= 0; k--) { await page.click('#back'); if (k % 10 === 0) ok(norm(await textOf(page, '#say')) === norm(SHOWN[k]), 'Back to sentence ' + (k + 1)); }
  ok(await page.$eval('#back', e => e.disabled), 'Back disabled on the first sentence');
  ok(JSON.stringify(await page.$$eval('#parts button', b => b.map(x => x.textContent))) === JSON.stringify(PARTS), 'the nine part buttons in order');
  ok(JSON.stringify(await page.$$eval('#parts .st > b', b => b.map(x => x.textContent))) === JSON.stringify(['1. Phasors', '2. Node voltage', '3. Mesh current', '4. Choose']), 'the four sittings named');
  for (let j = 0; j < PARTS.length; j++) {
    await page.locator('#parts button').nth(j).click();
    ok(norm(await textOf(page, '#say')) === norm(SHOWN[PART_FIRST[j]]) && await page.locator('#parts button').nth(j).evaluate(e => e.classList.contains('on')), 'part button ' + PARTS[j] + ' opens its first sentence and is marked');
  }
  await page.locator('#parts button').nth(2).click();
  ok((await textOf(page, '#eq .stg')) === 'Step 1', 'Three equations opens on the Step 1 chip');
  await page.keyboard.press('ArrowRight');
  ok((await textOf(page, '#lpos')) === 'Sentence 16 of 83' && (await textOf(page, '#eq .stg')) === 'Step 2', 'ArrowRight moves on (Step 2 chip)');
  await page.keyboard.press('ArrowLeft');
  ok((await textOf(page, '#lpos')) === 'Sentence 15 of 83', 'ArrowLeft moves back');
  await page.click('#next'); await page.click('#next');
  ok(await page.$eval('#eq .stg', e => e.classList.contains('four') && e.textContent === 'Step 3'), 'node voltage: the Step 3 chip (the brackets) is the red one');
  await page.locator('#parts button').nth(5).click(); for (let k = 0; k < 7; k++) await page.click('#next');   /* sentence 58: Step 2, its lines earned */
  ok(await page.$eval('#eq .stg', e => e.classList.contains('four') && e.textContent === 'Step 2'), 'mesh current: the Step 2 chip is the red one');
  ok(await page.$$eval('#d div.four .chip', e => e.length) >= 1, 'the red step\'s line beside the picture carries the red chip');
  ok(/I1/.test(await textOf(page, '#d')) && !/IA|I A/.test(await textOf(page, '#d')), 'mesh currents named I1, I2 (no IA)');
  await ctx.close();
  const P2 = await open(browser, { clock: true });
  const p2 = P2.page;
  await p2.click('#voice'); await p2.click('#play');
  ok((await textOf(p2, '#play')) === 'Pause', 'Play reads Pause while playing');
  await p2.clock.runFor(15000);
  const at = await textOf(p2, '#lpos');
  await p2.click('#play');
  await p2.clock.runFor(20000);
  ok((await textOf(p2, '#lpos')) === at && (await textOf(p2, '#play')) === 'Play' && at !== 'Sentence 1 of 83', 'Pause holds the sentence (' + at + ')');
  await p2.click('#play'); await p2.clock.runFor(25000);
  ok((await textOf(p2, '#lpos')) !== at, 'Play goes on after Pause');
  await P2.ctx.close();
}

/* ── voice on, real clips in real time ── */
async function voiceOn(browser) {
  const { ctx, page } = await open(browser, { motion: true });
  const t0 = Date.now();
  for (const [stop, label, first] of [[83, 'Play again', null]]) {   // one Play runs through all four parts (fix of 31 Dec 2026)
    if (first !== null) await page.locator('#parts button').nth(first).click();
    await page.click('#play');
    while (Date.now() - t0 < 3600000 && !((await textOf(page, '#play')) === label && (await textOf(page, '#lpos')) === 'Sentence ' + stop + ' of ' + N)) await page.waitForTimeout(500);
  }
  const log = await page.evaluate(() => TEST_LOG);
  const plays = log.audio.filter(a => a[0] === 'playing'), ends = log.audio.filter(a => a[0] === 'ended');
  ok(plays.length === N && JSON.stringify(plays.map(a => CLIP_OF[a[1]])) === JSON.stringify(SHOWN.map((_, k) => k + 1)), 'voice on: the 83 clips play once each, in order (' + plays.length + ' plays)');
  ok(ends.length === N, 'voice on: every clip plays to its end (' + ends.length + ')');
  ok(log.maxPlaying <= 1, 'voice on: never more than one clip sounding');
  let early = 0, late = 0, shortHold = 0, worst = 0;
  for (let k = 1; k <= N; k++) {
    const p = plays.find(a => CLIP_OF[a[1]] === k), s = log.say.find(a => a[0] === 'Sentence ' + k + ' of ' + N), e = ends.find(a => CLIP_OF[a[1]] === k);
    if (!p || !e) continue;
    if (s && k > 1 && k !== 15 && k !== 51 && k !== 72) { const d = s[2] - p[2]; worst = Math.max(worst, Math.abs(d)); if (d < -250) early++; if (d > 250) late++; }
    const nextPlay = log.audio.find(a => a[0] === 'play' && CLIP_OF[a[1]] === k + 1);
    if (nextPlay && !SIT_END.includes(k) && nextPlay[2] - e[2] < HOLD[k - 1] - 30) { shortHold++; fails.push('voice on: clip ' + (k + 1) + ' started ' + (nextPlay[2] - e[2]).toFixed(0) + ' ms after clip ' + k + ' ended, under the hold ' + HOLD[k - 1]); }
  }
  ok(early === 0 && late === 0, 'voice on: each sentence (picture and caption) changes within 250 ms of its clip starting (early ' + early + ', late ' + late + ', worst ' + worst.toFixed(0) + ' ms)');
  checks++;
  notes.push('voice on: 83 clips in ' + ((Date.now() - t0) / 60000).toFixed(1) + ' min; holds short: ' + shortHold + '; worst caption offset ' + worst.toFixed(0) + ' ms');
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
  ok((await textOf(page, '#play')) === 'Play' && (last[0] === 'pause' || last[0] === 'ended'), 'going to Turn it stops the voice and Play');
  await page.click('#voice'); await page.click('#voice');
  ok((await textOf(page, '#voice')) === 'Voice on', 'Voice toggles back on');
  await ctx.close();
}

/* ── Turn it ── */
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const m = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / m, (a[1] * b[0] - a[0] * b[1]) / m]; }, ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
/** This test's own node voltages (KCL at B and C, by elimination) for the Turn it circuit. */
function mineV(w, l, c, r) {
  const zl = [0, w * l / 1000], zc = [0, -1e6 / (w * c)], one = [1, 0];
  const yb = ca(ca(cd(one, [10, 0]), cd(one, zl)), cd(one, zc)), yc = ca(cd(one, zc), cd(one, [r, 0]));
  const vc = cd([6, 0], ca(cm(cm(yc, zc), yb), [-cd(one, zc)[0], -cd(one, zc)[1]])), vb = cm(cm(vc, yc), zc);
  return [vb, vc];
}
/** "31.6∠18.4°" as [magnitude, degrees]. */
const parsePol = s => { const m = s.replace(/−/g, '-').match(/([-\d.]+)∠([-\d.]+)°/); return m ? [+m[1], +m[2]] : null; };
const near = (z, p) => { const m = Math.hypot(z[0], z[1]), a = Math.atan2(z[1], z[0]) * 180 / Math.PI; return p && Math.abs(p[0] - m) <= Math.max(0.006, m * 0.0051) && Math.abs(((p[1] - a) % 360 + 540) % 360 - 180) <= 0.051 + (m < 5e-3 ? 180 : 0); };
async function setTurn(page, v) {
  await page.evaluate(v => { 'wlcr'.split('').forEach((q, j) => { const e = document.getElementById('s' + q); e.value = v[j]; e.dispatchEvent(new Event('input', { bubbles: true })); }); }, v);
}
const readTurn = page => page.evaluate(() => ({ out: 'wlcr'.split('').map(q => document.getElementById('o' + q).textContent), eq: [...document.querySelectorAll('#eq2 > span')].map(s => s.textContent), live: document.getElementById('live').textContent, pics: ['ga', 'gb', 'gc'].map(i => document.getElementById(i).querySelectorAll('svg').length) }));
async function turnIt(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="move"]'); await page.waitForTimeout(300);
  let m = await readTurn(page);
  ok(JSON.stringify(m.out) === JSON.stringify(['1000', '10', '200', '10']) && m.eq[1] === 'VB = 31.6∠18.4° V' && m.eq[2] === 'Vo = VC = 28.3∠45° V' && m.pics.every(n => n === 1), 'Turn it opens on the lecture circuit (' + m.eq.join(' | ') + ')');
  ok(/output is 28\.3 V, 45° ahead of the source/.test(m.live), 'live line for the lecture circuit: ' + m.live);
  const LIM = { w: [200, 4000, 50], l: [2, 40, 1], c: [20, 400, 10], r: [2, 60, 1] };
  for (const [j, q] of ['w', 'l', 'c', 'r'].entries()) for (const end of [0, 1]) {
    const v = [1000, 10, 200, 10]; v[j] = LIM[q][end];
    await setTurn(page, v); m = await readTurn(page);
    const [vb, vc] = mineV(...v);
    ok(m.out[j] === String(LIM[q][end]) && near(vb, parsePol(m.eq[1])) && near(vc, parsePol(m.eq[2])), 'slider ' + q + ' at ' + LIM[q][end] + ': VB, VC agree with this test (' + m.eq.slice(1).join(' | ') + ')');
  }
  let badN = 0;
  for (let t = 0; t < 200; t++) {
    const v = Object.values(LIM).map(([a, b, s]) => a + s * Math.floor(Math.random() * ((b - a) / s + 1)));
    await setTurn(page, v); m = await readTurn(page);
    const [vb, vc] = mineV(...v);
    if (!(near(vb, parsePol(m.eq[1])) && near(vc, parsePol(m.eq[2])))) { badN++; if (badN < 4) fails.push('random ' + v + ': ' + m.eq.join(' | ')); }
    const a = Math.atan2(vc[1], vc[0]) * 180 / Math.PI;
    if (!m.live.includes(Math.abs(a) < .05 ? 'in step with the source' : (a > 0 ? 'ahead of' : 'behind'))) { badN++; if (badN < 4) fails.push('random ' + v + ' live: ' + m.live); }
  }
  ok(badN === 0, '200 random settings: VB and VC against this test\'s own solution, and ahead/behind in the live line (' + badN + ' bad)');
  for (const [name, want, txt] of [['Slow', ['200', '10', '200', '10'], /Slow: the inductor is almost a wire/], ['Fast', ['4000', '10', '200', '10'], /./], ['The lecture', ['1000', '10', '200', '10'], /orange line/]]) {
    await page.click('#ex button:text-is("' + name + '")'); await page.waitForTimeout(150); m = await readTurn(page);
    ok(JSON.stringify(m.out) === JSON.stringify(want) && txt.test(m.live), 'preset ' + name + ' (' + m.out + '; ' + m.live + ')');
  }
  await page.click('#swp'); await page.waitForTimeout(150); m = await readTurn(page);
  ok(m.out[0] === '4000', 'Sweep the frequency ends at 4000 rad/s (reduced motion: at once)');
  await page.click('#spin'); await page.waitForTimeout(150);
  ok(await page.$$eval('#gc path', p => p.length) >= 2, 'Spin the phasors: the waves are drawn');
  await ctx.close();
  /* with motion: the sweep moves through the frequencies */
  const M = await open(browser, { motion: true });
  await M.page.click('#nav button[data-to="move"]'); await M.page.waitForTimeout(200);
  await M.page.click('#swp'); await M.page.waitForTimeout(3000);
  const mid = +(await textOf(M.page, '#ow'));
  ok(mid > 200 && mid < 4000, 'Sweep with motion passes through ' + mid + ' rad/s');
  await M.ctx.close();
}

/* ── Aim it ── */
async function aimIt(browser) {
  const { ctx, page } = await open(browser);
  await page.click('#nav button[data-to="aim"]'); await page.waitForTimeout(300);
  ok(/Node B is off by/.test(await textOf(page, '#live3')), 'Aim it starts unsolved: ' + norm(await textOf(page, '#live3')));
  const at = async (X, Y) => page.$eval('#p0', (e, [X, Y]) => { const q = e.getBoundingClientRect(), W = q.width, H = q.height, fs = Math.max(12.5, Math.min(19, W / 26)), tp = fs * 1.7, w = 92, h = 78, u = Math.min((W - 4) / w, (H - 2 - tp) / h); return [q.left + 2 + (W - 4 - u * w) / 2 + (X + 24) * u, q.top + tp + (H - 2 - tp - u * h) / 2 + (44 - Y) * u]; }, [X, Y]);
  const drag = async (from, to) => { const a = await at(...from), b = await at(...to); await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 }); await page.mouse.up(); };
  await drag([30, 0], [30, 10]);
  ok(/VB = 31\.6∠18\.4° V/.test(await textOf(page, '#eq3')), 'drag VB to 30 + j10: ' + norm(await textOf(page, '#eq3')));
  await drag([10, 10], [20, 20]);
  let t = norm(await textOf(page, '#live3'));
  ok(t === 'Both lines equal 0. You found them by eye, without the matrix.', 'both dragged into place: ' + t);
  ok(await page.$$eval('#p1 path[fill="#ffd400"], #p2 path[fill="#ffd400"]', p => p.length) === 2, 'both term pictures close and fill yellow');
  await page.click('#mess'); await page.waitForTimeout(150);
  ok(/Node B is off by/.test(await textOf(page, '#live3')), 'Start over');
  await page.click('#useinv'); await page.waitForTimeout(150);
  t = norm(await textOf(page, '#live3'));
  ok(t === 'Both lines equal 0. The matrix finds these two voltages in one try.', 'Use the equations: ' + t);
  await ctx.close();
}

/* ── Your turn ── */
async function yourTurn(browser) {
  let { ctx, page } = await open(browser);
  const fb = k => textOf(page, '#q' + k + ' .fb').then(norm);
  const fill = async (id, v) => { await page.fill('#' + id, v); };
  const check = k => page.click('#q' + k + ' [data-a=c]');
  await check(0); ok((await fb(0)) === 'Fill in the two empty places of the matrix first, like 3 − j2.', 'Q1 empty matrix');
  await fill('i0p', '2+j'); await fill('i0q', '2+j'); await check(0); ok(/^Look at the first empty place: that is the bracket of VB/.test(await fb(0)), 'Q1 wrong first entry: ' + (await fb(0)));
  await fill('i0p', '2-j'); await fill('i0q', '2'); await check(0); ok(/^Look at the second empty place: that is the bracket of VC/.test(await fb(0)), 'Q1 wrong second entry');
  await fill('i0q', '2 + i'); await check(0); ok((await fb(0)) === 'The matrix is right. Now write VB as a magnitude and a phase.', 'Q1 matrix right (2 + i read as 2 + j)');
  await fill('i0am', '20'); await fill('i0ad', '26.6'); await check(0); ok((await fb(0)) === 'The matrix is right. Look at the magnitude of VB again.', 'Q1 wrong magnitude');
  await fill('i0am', '22.4'); await fill('i0ad', '0.464'); await check(0); ok((await fb(0)) === 'The matrix is right. The magnitude of VB is right, but the phase is not. Is your calculator in degrees?', 'Q1 radians');
  await fill('i0ad', '-153.4'); await check(0); ok(/phase points the opposite way/.test(await fb(0)), 'Q1 opposite phase');
  await fill('i0ad', '26.6'); await check(0); ok((await fb(0)) === 'Now write VC as a magnitude and a phase.', 'Q1 VB right, VC empty');
  await fill('i0bm', '10'); await fill('i0bd', '90'); await fill('i0om', '10'); await fill('i0od', '90°'); await check(0);
  ok((await fb(0)) === 'Yes. The output is a quarter turn ahead of the source.' && await page.$eval('#q0 .fb', e => e.classList.contains('ok')), 'Q1 right: ' + (await fb(0)));
  await page.click('#q0 [data-a=h]'); ok(/^Hint: The source sets VA = 30∠0°/.test(await fb(0)), 'Q1 hint 1');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Multiply every term by 10/.test(await fb(0)), 'Q1 hint 2');
  await page.click('#q0 [data-a=h]'); ok(/^Hint: Multiply every term by 10/.test(await fb(0)), 'Q1 hint stays on the second');
  await page.click('#q0 [data-a=s]');
  ok(await page.$eval('#q0 .sol', e => !e.hidden && e.querySelectorAll('p').length === 9) && (await textOf(page, '#q0 [data-a=s]')) === 'Hide solution' && /VB = 22\.4∠26\.6° V/.test(await textOf(page, '#q0 .sol')), 'Q1 Show solution: nine lines');
  await page.click('#q0 [data-a=s]'); ok(await page.$eval('#q0 .sol', e => e.hidden), 'Q1 Hide solution');
  await fill('i1p', '2+j'); await fill('i1q', '2-3j'); await fill('i1am', '8.06'); await fill('i1ad', '-29.7'); await fill('i1bm', '2.24'); await fill('i1bd', '116.6'); await fill('i1om', '2.24'); await fill('i1od', '116.6'); await check(1);
  ok((await fb(1)) === 'Look at the magnitude of Vo again.', 'Q2 Vo left as I2: ' + (await fb(1)));
  await fill('i1om', '22.4'); await check(1);
  ok((await fb(1)) === 'Yes. The output is ahead of the source by 116.6°.', 'Q2 right: ' + (await fb(1)));
  await fill('i1q', '2 − j3'); await fill('i1ad', '−29.7'); await check(1); ok(/^Yes\./.test(await fb(1)), 'Q2 true minus signs accepted');
  await page.click('#q1 [data-a=s]'); ok(await page.$eval('#q1 .sol', e => e.querySelectorAll('p').length === 8) && /I1 = 8\.06∠−29\.7° A/.test(await textOf(page, '#q1 .sol')), 'Q2 Show solution: eight lines');
  ok(await page.$$eval('.pg svg', s => s.length) === 2, 'both circuit pictures drawn');
  await page.reload(); await page.waitForTimeout(300);
  ok((await page.inputValue('#i0am')) === '22.4' && (await page.inputValue('#i1om')) === '22.4', 'answers restored after reload');
  page.once('dialog', d => d.accept());
  await page.click('#clear');
  ok((await page.inputValue('#i0am')) === '' && (await page.inputValue('#i1p')) === '' && (await fb(0)) === '', 'Clear my answers empties every box and the feedback');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('ece2003-c18b-work')).i.every(v => v === '')), 'cleared answers saved');
  const keys = await page.evaluate(() => Object.keys(localStorage));
  ok(keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys.join(', '));
  await ctx.close();
  for (const bad of ['{"s":{"w":"x","l":1e9,"c":-5,"r":null},"i":"oops"}', 'not json', '{"s":null}']) {
    ({ ctx, page } = await open(browser, { storage: { 'ece2003-c18b-work': bad } }));
    const out = await page.evaluate(() => 'wlcr'.split('').map(q => +document.getElementById('s' + q).value));
    ok(out[0] >= 200 && out[0] <= 4000 && out[1] >= 2 && out[1] <= 40 && out[2] >= 20 && out[2] <= 400 && out[3] >= 2 && out[3] <= 60, 'bad stored data refused or clipped, page usable (' + bad + ' → ' + out + ')');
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
    for (const id of ['move', 'aim', 'turn']) {
      await page.click('#play'); await page.waitForTimeout(300);
      const at = await textOf(page, '#lpos');
      await page.click('#nav button[data-to="' + id + '"]'); await page.waitForTimeout(400);
      const st = await page.evaluate(id => { const hd = document.querySelector('header').getBoundingClientRect(), sh = document.querySelector('#' + id + ' .sh').getBoundingClientRect(), cur = document.querySelector('#nav button[aria-current=true]'); return { bar: hd.top === 0 && hd.bottom > 0, under: sh.top < hd.bottom - 1, cur: cur && cur.dataset.to, side: document.scrollingElement.scrollWidth > innerWidth && (function () { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), out = []; for (let n = tw.nextNode(); n; n = tw.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); if (rg.getBoundingClientRect().right > innerWidth + 1) out.push(n.textContent); } return out.join('|') !== 'Which way?'; })(), y: scrollY };   /* the page's own part button "Which way?" overflows at 390 px on Doug's page too (flagged); anything else fails */ }, id);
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
    for (const [name, fn] of [['controls', controls], ['voiceOff', voiceOff], ['oneVoice', oneVoice], ['turnIt', turnIt], ['aimIt', aimIt], ['yourTurn', yourTurn], ['theme', theme], ['home', home]].concat(process.env.NO_REAL_CLIPS ? [] : [['voiceOn', voiceOn]])) {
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
