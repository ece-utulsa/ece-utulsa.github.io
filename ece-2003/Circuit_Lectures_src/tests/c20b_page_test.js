/* Developer test of C20b Op-Amp Integrator and Differentiator v1.0.0 (own page layout, the page Doug played on 30 Dec 2026,
   version 1798636255-a134). Not acceptance.
   Usage: PAGE_URL=http://127.0.0.1:<port>/<path to the built file> node tests/c20b_page_test.js <absolute path to the built file>
   (without PAGE_URL it opens the file directly). NO_REAL_CLIPS=1 leaves out the real-time voice run (about 15 minutes).
   Checks: the shipped file (version in four places plus footer and badge, CSP with no unsafe sources, no innerHTML, eval,
   new Function, speechSynthesis, style attribute or window.__ outside the embedded data, 93 clips that are the rendered files,
   footer Previous C20 and Next C21); no console or page errors and no network request in any run; the six sittings and ten
   part buttons; all 93 sentences with the voice off on a fake clock (the counter goes 1 to 93 in order, one Play runs on
   through every sitting without stopping, each sentence held at least the page's own minimum); Back, Next, the part buttons,
   Play and Pause, the arrow keys; all 93 sentences with the voice on and the real clips in real time (each sentence plays its
   own clip, s<part>_<sentence>, to its end, in order, the next only after it has ended, one audio element); Voice off in the
   middle of a sentence stops the sound; Draw: both circuits with all five inputs (caption and equation line), the R C slider
   to both ends, Run it to the end, a drawing made with the mouse end to end; Frequency: the three circuits at every slider
   position (gain and phase in the equation line against this test's own formula, caption), Sweep to the end; Your turn:
   empty boxes, every box wrong in turn, right (the picture of the output appears), Hint twice, Show and Hide solution, Clear
   my answers, the work kept on reload, bad stored data refused with the page unchanged; the Dark switch and its kept
   choice; only this page's storage keys; Back to the lecture from Draw, Frequency and Your turn at 1130×880, 1366×640 and
   390×844 (the lecture back at the top, on the sentence it was left on, the bar on screen); sideways scroll at 1366×768,
   1093×614 (125 %) and 390×844, light and dark. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v1.0.10', TITLE = 'Op-Amp Integrator and Differentiator';
const SRC = path.join(__dirname, '..', 'C20b_IntDiff');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const COUNTS = [6, 14, 9, 8, 6, 13, 11, 9, 11, 6], TOTAL = 93;
const SITTINGS = [[0, 1], [2, 3], [4, 5], [6, 6], [7, 8], [9, 9]];        /* parts in each sitting (the page's SIT) */
const KEYS = ['ig1', 'ece2003-theme'];
const fails = [], notes = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Clip signature (length and two slices of the base64): the same in Node and in the page. */
function sig(uri) { const h = uri.length >> 1; return uri.length + ':' + uri.slice(200, 260) + ':' + uri.slice(h, h + 80); }
const CLIP_SIG = {};
NOTES.forEach((seg, c) => seg.forEach((t, k) => { const n = 's' + (c + 1) + '_' + (k + 1), g = sig('data:audio/mpeg;base64,' + fs.readFileSync(path.join(SRC, 'clips', n + '.mp3')).toString('base64')); if (CLIP_SIG[g]) throw new Error('clip signature not unique: ' + n + ' ' + CLIP_SIG[g]); CLIP_SIG[g] = n; }));

/* in the page, before its script: log clip plays and ends, count audio elements */
const PROBE = `(() => { window.__log = []; const P = HTMLMediaElement.prototype, play = P.play;
  P.play = function () { const s = this.src; const h = s.length >> 1; window.__log.push(['play', s.length + ':' + s.slice(200, 260) + ':' + s.slice(h, h + 80), performance.now()]);
    if (!this.__h) { this.__h = 1; this.addEventListener('ended', () => { const u = this.src, h = u.length >> 1; window.__log.push(['ended', u.length + ':' + u.slice(200, 260) + ':' + u.slice(h, h + 80), performance.now()]); }); }
    window.__els = window.__els || new Set(); window.__els.add(this); return play.call(this); }; })();`;

/** A fresh page (reduced motion unless motion), with errors and requests recorded. */
async function open(browser, { w = 1366, h = 768, clock = false, storage = null, motion = false, probe = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion ? 'no-preference' : 'reduce' });
  const page = await ctx.newPage();
  page.on('pageerror', e => fails.push('page error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') fails.push('console error: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!u.startsWith('data:') && !u.startsWith(OWN)) fails.push('network request: ' + u); });
  if (probe) await page.addInitScript(PROBE);
  if (storage) await page.addInitScript(s => { for (const k in s) localStorage.setItem(k, s[k]); }, storage);
  if (clock) await page.clock.install({ time: 0 });
  await page.goto(URL_);
  if (clock) await page.clock.runFor(500); else await page.waitForTimeout(300);
  return { ctx, page };
}
const pos = page => page.$eval('#lpos', e => +e.textContent.match(/Sentence (\d+) of 93/)[1]);
/** Click in the page itself (the fake clock holds the animation frames Playwright's own click waits for). */
const tap = (page, sel) => page.$eval(sel, e => e.click());
const nf = (v, d = 2) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (r < 0 ? '−' : '') + Math.abs(r); };
const FIRST = COUNTS.map((c, j) => COUNTS.slice(0, j).reduce((a, b) => a + b, 0) + 1);       /* first sentence of each part */

(async () => {
  /* ── the shipped file ── */
  const html = fs.readFileSync(FILE, 'utf8'), text = html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
  ok(path.basename(FILE) === 'C20b_Op_Amp_Integrator_and_Differentiator_' + VERSION + '.html', 'file name');
  ok(text.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(text.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(text.includes('Version: ' + VERSION) && text.includes('Owner Claude: Claude Code (author)'), 'header comment');
  ok(text.includes('<span class="badge">' + VERSION + '</span>') && text.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(text.slice(text.indexOf('<footer'), text.indexOf('</footer>'))), 'footer shows no build note');
  const csp = text.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  ok(!/unsafe/.test(csp) && /script-src 'sha256-/.test(csp) && /default-src 'none'/.test(csp), 'CSP');
  for (const bad of ['innerHTML', 'outerHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', ' style="', 'fonts.googleapis', 'insertAdjacentHTML']) ok(!text.includes(bad), 'banned in file: ' + bad);
  const shipped = (html.match(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/g) || []);
  ok(shipped.length === TOTAL && shipped.every(u => CLIP_SIG[sig(u)]), 'the 93 clips are the rendered files');
  ok(/Previous: <a href="\.\.\/Week_08\/C20_Op_Amp_Circuits_v[0-9.]+\.html">C20 Op-Amp Circuits<\/a> · Next: <a href="\.\.\/Week_10\/C21_[^"]+">C21 Effective Values and Complex Power<\/a>/.test(text), 'footer previous and next');
  for (const href of text.match(/href="\.\.\/[^"]+"/g) || []) { const f = path.join(path.dirname(FILE), href.slice(6, -1)); ok(fs.existsSync(f), 'footer link exists: ' + href); }
  ok(COUNTS.every((c, j) => NOTES[j].length === c) && COUNTS.reduce((a, b) => a + b) === TOTAL, 'notes: 10 parts, 93 sentences');

  const browser = await chromium.launch();

  /* ── voice off, fake clock: every sentence in order, the sittings ── */
  {
    const { ctx, page } = await open(browser, { clock: true });
    ok((await page.$$eval('#parts button', b => b.map(e => e.textContent))).join('|') === 'Swap one part|The equation|Constant input|Square wave|Sine wave|With phasors|Real integrator|Differentiator|Triangle wave|Which one?', 'part buttons');
    ok((await page.$$eval('#parts .st > b', b => b.map(e => e.textContent))).join('|') === '1. Integrator|2. Two inputs|3. A sine wave|4. Real one|5. Differentiator|6. Choose', 'sittings');
    await tap(page, '#voice'); ok((await page.textContent('#voice')) === 'Voice off', 'Voice off label');
    await tap(page, '#play');
    const seen = [1], held = [], stops = [];
    let t = 0, last = 1, since = 0;
    for (let n = 0; n < 6000 && seen.length < TOTAL; n++) {
      await page.clock.runFor(200); t += 200;
      const p = await pos(page);
      if (p !== last) { held.push(t - since); since = t; seen.push(p); last = p; }
      const lab = await page.textContent('#play');
      if (lab !== 'Pause') { stops.push([p, lab]); if (p < TOTAL) await tap(page, '#play'); }
    }
    ok(seen.length === TOTAL && seen.every((p, j) => p === j + 1), 'voice off: the counter runs 1 to 93 in order (got ' + seen.length + ')');
    ok(held.every(x => x >= 1400), 'voice off: every sentence held at least the page\'s 1.4 s (shortest ' + Math.min(...held) + ' ms)');
    ok(stops.filter(s => s[0] < TOTAL).length === 0, 'voice off: one Play runs on through all six sittings without stopping (fix of 31 Dec 2026; stops: ' + JSON.stringify(stops) + ')');
    await page.clock.runFor(20000);
    ok((await page.textContent('#play')) === 'Play again' && await pos(page) === TOTAL, 'the end: Play again');
    await ctx.close();
  }

  /* ── controls ── */
  {
    const { ctx, page } = await open(browser);
    ok(await page.$eval('#back', e => e.disabled), 'Back disabled at the first sentence');
    await page.click('#next'); await page.click('#next'); ok(await pos(page) === 3, 'Next twice: sentence 3');
    await page.click('#back'); ok(await pos(page) === 2, 'Back: sentence 2');
    await page.keyboard.press('ArrowRight'); ok(await pos(page) === 3, 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok(await pos(page) === 2, 'arrow left');
    const parts = await page.$$('#parts button');
    for (let j = 0; j < parts.length; j++) {
      await parts[j].click();
      ok(await pos(page) === FIRST[j] && await parts[j].evaluate(e => e.classList.contains('on')), 'part ' + (j + 1) + ' goes to sentence ' + FIRST[j]);
    }
    await parts[9].click(); for (let j = 0; j < 5; j++) await page.click('#next');
    ok(await page.$eval('#next', e => e.disabled) && await pos(page) === TOTAL, 'Next disabled at the last sentence');
    await parts[2].click(); await page.click('#play'); ok((await page.textContent('#play')) === 'Pause', 'Play shows Pause');
    await page.click('#play'); ok((await page.textContent('#play')) === 'Play', 'Pause stops');
    ok((await page.textContent('#say')).length > 10 && (await page.$$('#eq span')).length > 0 && (await page.$$('#g svg')).length === 1, 'caption, equation and picture drawn');
    await ctx.close();
  }

  /* ── voice on, real clips in real time ── */
  if (!process.env.NO_REAL_CLIPS) {
    const { ctx, page } = await open(browser, { probe: true });
    await page.click('#play');
    let done = false; const stops = [];
    for (let s = 0; s < 2400 && !done; s++) {
      await page.waitForTimeout(1000);
      const p = await pos(page), lab = await page.textContent('#play');
      if (lab !== 'Pause') { if (p >= TOTAL) done = true; else { stops.push(p); await page.click('#play'); } }
    }
    ok(stops.length === 0, 'voice on: one Play runs on through all six sittings without stopping (stops at ' + JSON.stringify(stops) + ')');
    const log = await page.evaluate(() => window.__log), els = await page.evaluate(() => window.__els.size);
    const plays = log.filter(e => e[0] === 'play').map(e => CLIP_SIG[e[1]]);
    const want = []; NOTES.forEach((seg, c) => seg.forEach((t, k) => want.push('s' + (c + 1) + '_' + (k + 1))));
    ok(plays.join(' ') === want.join(' '), 'voice on: every clip once, in order (' + plays.length + ' plays)');
    const ends = log.filter(e => e[0] === 'ended').map(e => CLIP_SIG[e[1]]);
    ok(ends.join(' ') === want.join(' '), 'voice on: every clip played to its end (' + ends.length + ')');
    let early = 0;
    for (let j = 1; j < log.length; j++) if (log[j][0] === 'play') { const prevEnd = log.slice(0, j).reverse().find(e => e[0] === 'ended'), prevPlay = log.slice(0, j).reverse().find(e => e[0] === 'play'); if (prevPlay && (!prevEnd || prevEnd[2] < prevPlay[2])) early++; }
    ok(early === 0, 'voice on: no clip starts before the one before it ended (' + early + ')');
    ok(els === 1, 'voice on: one audio element');
    notes.push('real-time voice run: ' + plays.length + ' clips, ' + ends.length + ' ended');
    await ctx.close();
  } else notes.push('real-time voice run left out (NO_REAL_CLIPS)');

  /* ── Voice off in mid-sentence ── */
  {
    const { ctx, page } = await open(browser, { probe: true });
    await page.click('#play'); await page.waitForTimeout(1500);
    const playing = await page.evaluate(() => [...(window.__els || [])].some(a => !a.paused));
    await page.click('#voice'); await page.waitForTimeout(200);
    const paused = await page.evaluate(() => [...window.__els].every(a => a.paused));
    ok(playing && paused, 'Voice off stops the sound');
    ok((await page.textContent('#play')) === 'Pause', 'Voice off keeps playing silently');
    await page.click('#voice'); await page.waitForTimeout(800);
    ok(await page.evaluate(() => [...window.__els].filter(a => !a.paused).length === 1), 'Voice on again: one clip sounds');
    await ctx.close();
  }

  /* ── Draw a signal ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('nav button[data-to="move"]'); await page.waitForTimeout(300);
    const T0 = { i: { const: 'A constant input: the output is a ramp.', square: 'Square in, triangle out.', tri: 'Each half of the triangle adds up to a curve, a parabola.', sine: 'Sine in, minus the integral of sine out', zero: 'Nothing in, so the output stays where it is.' },
      d: { const: 'A constant input has no slope, so the output is 0.', square: 'A square wave is flat, with jumps.', tri: 'Triangle in, square out.', sine: 'Sine in, minus cosine out.', zero: 'No slope, no output.' } };
    for (const c of ['i', 'd']) {
      await page.click('#ex button[data-c="' + c + '"]');
      for (const s of ['const', 'square', 'tri', 'sine', 'zero']) {
        await page.click('#ex button[data-s="' + s + '"]');
        const r = await page.evaluate(() => ({ live: document.getElementById('live').textContent, eq: document.getElementById('eq2').textContent, on: [...document.querySelectorAll('#ex .on')].map(e => e.textContent).join('|'), a: document.querySelectorAll('#ga svg path').length, b: document.querySelectorAll('#gb svg path').length }));
        ok(r.live.startsWith(T0[c][s]), 'Draw ' + c + ' ' + s + ': caption ' + r.live);
        ok(c === 'i' ? r.eq.includes('∫') && r.eq.includes('= 1 ms') : r.eq.includes('d') && r.eq.includes('= 1 ms'), 'Draw ' + c + ' ' + s + ': equation line ' + r.eq);
        ok(r.on.split('|').length === 2 && r.a > 0 && r.b > 0, 'Draw ' + c + ' ' + s + ': buttons lit and both plots drawn');
        if (c === 'i' && s === 'const') ok(r.live.includes('It stops at the supply.'), 'Draw: constant input reaches the supply at RC = 1 ms');
      }
    }
    const setT = v => page.$eval('#sT', (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, String(v));
    for (const v of [0.2, 4]) { await setT(v); ok((await page.textContent('#oT')) === nf(v, 1) && (await page.textContent('#eq2')).includes('= ' + nf(v, 1) + ' ms'), 'R C slider to ' + v + ' ms'); }
    await page.click('#ex button[data-c="i"]'); await page.click('#ex button[data-s="square"]'); await setT(1);
    await page.click('#run'); await page.waitForTimeout(300);
    ok((await page.$$('#gb svg circle')).length === 0, 'Run it (reduced motion): drawn to the end at once');
    /* a drawing with the mouse, left to right */
    const box = await page.$eval('#ga', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
    await page.mouse.move(box.x + box.w * 0.1, box.y + box.h * 0.3); await page.mouse.down();
    await page.mouse.move(box.x + box.w * 0.5, box.y + box.h * 0.7, { steps: 12 }); await page.mouse.move(box.x + box.w * 0.97, box.y + box.h * 0.35, { steps: 12 }); await page.mouse.up();
    let live = await page.textContent('#live');
    ok(live.startsWith('The output goes down while your input is positive'), 'drawing: integrator caption ' + live);
    ok(await page.$$eval('#ex [data-s].on', e => e.length) === 0, 'drawing: no input button lit');
    await page.click('#ex button[data-c="d"]'); live = await page.textContent('#live');
    ok(live.startsWith('The output shows how steep your drawing is'), 'drawing: differentiator caption ' + live);
    await ctx.close();
  }

  /* ── Turn the frequency ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('nav button[data-to="aim"]'); await page.waitForTimeout(300);
    const GN = { i: w => [1000 / w, 90], d: w => [w / 1000, -90], r: w => { const h = { re: -5 / (1 + (w / 200) ** 2), im: 5 * (w / 200) / (1 + (w / 200) ** 2) }; return [Math.hypot(h.re, h.im), Math.atan2(h.im, h.re) * 180 / Math.PI]; } };
    const rnd = w => { const p0 = 10 ** Math.floor(Math.log10(w) - 1); return Math.round(w / p0) * p0; };
    for (const c of ['i', 'r', 'd']) {
      await page.click('#ex3 button[data-c="' + c + '"]');
      for (let s = 0; s <= 100; s++) {
        await page.$eval('#sw', (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, String(s));
        const w = rnd(100 * 10 ** (s / 50)), [G, ph] = GN[c](w), g3 = G >= 10 ? nf(G, 0) : nf(G, 2);
        const r = await page.evaluate(() => ({ eq: document.getElementById('eq3').textContent, live: document.getElementById('live3').textContent, ow: document.getElementById('ow').textContent }));
        ok(r.eq.includes('= ' + g3) && r.eq.includes(g3 + '∠' + nf(Math.round(ph * 10) / 10) + '° V'), 'Frequency ' + c + ' ω=' + w + ': ' + r.eq);
        ok(r.live.includes('At ' + w.toLocaleString('en-US') + ' radians per second') && r.ow === w.toLocaleString('en-US').replace(',', ' '), 'Frequency ' + c + ' ω=' + w + ': caption and readout');
      }
    }
    await page.click('#swp'); await page.waitForTimeout(300);
    ok((await page.textContent('#ow')) === '10 000', 'Sweep (reduced motion) ends at 10 000 rad/s');
    await ctx.close();
  }

  /* ── Your turn, storage ── */
  {
    const { ctx, page } = await open(browser);
    const q = j => '#q' + j, press = (j, a) => page.click(q(j) + ' [data-a="' + a + '"]'), fb = j => page.textContent(q(j) + ' .fb');
    const ID = [['i0a', 'i0b', 'i0c'], ['i1a', 'i1b', 'i1c'], ['i2a', 'i2b', 'i2c']];
    const RIGHT = [['-1.5', '-6', '10'], ['5', '-2.5', '1.25'], ['3+j4', '6', '126.87']];
    const WRONG = [['Look at the slope', 'Look at the output at 4 ms', 'Look at the time'], ['Look at R', 'Look at the rise', 'Look at the fall'], ['Look at the bracket', 'Look at the magnitude', 'Look at the phase']];
    const fill = async (j, v) => { for (let m = 0; m < 3; m++) await page.fill('#' + ID[j][m], v[m]); };
    for (let j = 0; j < 3; j++) {
      await press(j, 'c'); ok((await fb(j)) === 'Fill in every box first.', 'problem ' + (j + 1) + ': empty boxes refused');
      for (let m = 0; m < 3; m++) { const v = RIGHT[j].slice(); v[m] = j === 2 && m === 0 ? '9+j9' : '777'; await fill(j, v); await press(j, 'c'); ok((await fb(j)).startsWith(WRONG[j][m]), 'problem ' + (j + 1) + ' box ' + (m + 1) + ' wrong: ' + (await fb(j))); }
      const before = await page.$$eval(q(j) + ' .pg path', e => e.length);
      await fill(j, RIGHT[j]); await press(j, 'c'); ok((await fb(j)).startsWith('Yes.'), 'problem ' + (j + 1) + ' right');
      ok(await page.$eval(q(j) + ' .pg', e => !!e.querySelector('svg')) && (await page.$$eval(q(j) + ' .pg text', e => e.map(x => x.textContent).join(' '))) !== '', 'problem ' + (j + 1) + ': the picture of the output appears (' + before + ' paths before)');
    }
    await page.fill('#i2a', '3 - j4'); await page.dispatchEvent('#i2a', 'input'); await press(2, 'c'); ok((await fb(2)).startsWith('Look at the bracket'), 'complex box: 3 − j4 refused');
    await page.fill('#i2a', '3+4j'); await press(2, 'c'); ok((await fb(2)).startsWith('Yes.'), 'complex box: 3+4j accepted');
    await page.fill('#i0a', '−1.5 V'); await press(0, 'c'); ok((await fb(0)).startsWith('Yes.'), 'minus sign and unit accepted');
    await press(1, 'h'); ok((await fb(1)).startsWith('Hint: ') && (await fb(1)).includes('Kilohms times microfarads'), 'hint 1');
    await press(1, 'h'); ok((await fb(1)).includes('The slopes are 1 volt over 2 ms'), 'hint 2');
    await press(2, 's'); ok(!(await page.$eval(q(2) + ' .sol', e => e.hidden)) && (await page.textContent(q(2) + ' .sol')).includes('6∠126.9° V'), 'Show solution');
    ok((await page.textContent(q(2) + ' [data-a="s"]')) === 'Hide solution', 'the button reads Hide solution');
    await press(2, 's'); ok(await page.$eval(q(2) + ' .sol', e => e.hidden), 'Hide solution');
    await page.reload(); await page.waitForTimeout(300);
    ok((await page.inputValue('#i1b')) === '-2.5' && (await page.inputValue('#i2a')) === '3+4j', 'work restored on reload');
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys.join(','));
    await page.click('#clear'); ok((await page.inputValue('#i1b')) === '' && (await fb(0)) === '', 'Clear my answers');
    ok(JSON.parse(await page.evaluate(() => localStorage.getItem('ig1'))).every(v => v === ''), 'Clear empties the kept work');
    await ctx.close();
    for (const bad of ['{not json', JSON.stringify({ a: 1 }), JSON.stringify(['<b>x</b>', 5, null]), 'null']) {
      const o = await open(browser, { storage: { ig1: bad } });
      const r = await o.page.evaluate(() => ({ b: document.querySelectorAll('#qs b').length, n: document.querySelectorAll('#qs input').length, v: document.getElementById('i0a').value }));
      ok(r.b === 0 && r.n === 9 && (r.v === '' || r.v === '<b>x</b>'), 'bad stored data: no markup, nine boxes (' + bad.slice(0, 20) + ')');
      await o.ctx.close();
    }
  }

  /* ── Dark switch kept ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('#dark'); ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.textContent('#dark')) === 'Light view', 'Dark switch');
    await page.reload(); await page.waitForTimeout(200); ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.textContent('#dark')) === 'Light view', 'dark kept on reload');
    await ctx.close();
  }

  /* ── Back to the lecture ── */
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, { w, h });
    await page.click('#parts button:nth-of-type(1)');
    const parts = await page.$$('#parts button'); await parts[5].click(); await page.click('#next'); await page.click('#next');
    const at = await pos(page);
    for (const sec of ['move', 'aim', 'turn']) {
      await page.$eval('#' + sec, e => e.scrollIntoView()); await page.waitForTimeout(250);
      const hb = await page.$('#' + sec + ' .sh button[data-to="lecture"]');
      const cover = await hb.evaluate(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)) ? '' : (t ? t.tagName + '#' + (t.id || (t.closest('[id]') || {}).id) : 'nothing') + ' at ' + Math.round(r.top) + ',' + Math.round(r.left); });
      ok(!cover, w + '×' + h + ' ' + sec + ': Back to the lecture can be pressed (covered by ' + cover + ')');
      await hb.click(); await page.waitForTimeout(500);
      const r = await page.evaluate(() => ({ y: scrollY, eq: document.getElementById('eq').getBoundingClientRect().top, bar: document.querySelector('header').getBoundingClientRect() }));
      ok(r.y < 2 && r.bar.top === 0 && r.eq >= r.bar.bottom - 1, w + '×' + h + ' Back to the lecture from ' + sec + ': lecture at the top under the bar (' + JSON.stringify(r) + ')');
      ok(await pos(page) === at, w + '×' + h + ' Back to the lecture from ' + sec + ': same sentence');
    }
    await ctx.close();
  }

  /* ── sideways scroll ── */
  for (const [w, h] of [[1366, 768], [1093, 614], [390, 844]]) for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, { w, h, storage: dark ? { 'ece2003-theme': 'dark' } : null });
    const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(side <= 0, w + '×' + h + (dark ? ' dark' : ' light') + ': no sideways scroll (' + side + ' px)');
    await ctx.close();
  }

  await browser.close();
  for (const n of notes) console.log('note: ' + n);
  for (const f of fails) console.log('FAIL ' + f);
  console.log(fails.length ? 'FAILED: ' + fails.length + ' of ' + checks + ' checks' : 'PASSED, ' + checks + ' checks, 0 failing');
  process.exit(fails.length ? 1 : 0);
})();
