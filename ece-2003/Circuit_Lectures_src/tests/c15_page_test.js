/* Developer test of C15 Thévenin and Norton Equivalent Circuits v2.0.4 (own page layout, the page Doug played on
   30 Dec 2026, artifact version 1798636468-95d7). Not acceptance.
   Usage: PAGE_URL=http://host/…/C15_Thevenin_and_Norton_v2.0.18.html node tests/c15_page_test.js <absolute path to the built
   file>; NO_REAL_CLIPS=1 leaves out the real-time run with the voice on.
   Checks: the shipped file (version in title, meta, header comment, badge and footer; CSP without unsafe sources; no
   innerHTML, eval, new Function, speechSynthesis, document.write or window.__ outside the data; 113 clips; captions equal
   notes.json); no console or page error and no request outside the page in any run; every stage of the seven players
   with the voice off on a fake clock (caption word for word, "Stage k of N", the next stage only after 7.5 s); Restart,
   Back, Next, Pause and Play, the stage chips, the arrow keys; Voice off during a stage stops the clip and the stage runs
   on; one voice at a time across players; every stage with the voice on and the real clips in real time (each stage
   plays its own clips, one per sentence, in order and each to its end, one audio element at a time, the next stage only
   after its last clip and its 7.5 s); the predict answer, the Model panel, Freeze motion, the dark switch and its kept
   choice; the exit ticket (right, wrong, not a number); Your turn (right, a named wrong answer, not a number, both
   hints); the lab, every slider to both ends and 200 random settings against this test's own nodal solution; the
   worksheet (answers kept and restored, markup stays text, a bad stored record named and the rest loaded, Export writes
   the file with the answers, Clear my answers asks first); only this page's storage keys; Back to the lecture (three
   buttons and the Lecture tab) at 1130×880, 1366×640 and 390×844: back on the slide last played, at the stage it was
   left on; at 1366×768, 1093×614 (125 %) and 390×844, light and dark: no sideways scroll. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL;
const OWN = new URL(URL_).origin + '/';
const VERSION = 'v2.0.18', TITLE = 'Thévenin and Norton Equivalent Circuits';
const SRC = path.join(__dirname, '..', 'C15_TheveninNorton');
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
const NOTE_SLIDES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const PLAYERS = [['op', 'opening'], ['s1', 'slide-1'], ['s2', 'types'], ['s3', 'type-1'], ['s4', 'type-2'], ['s5', 'type-3'], ['s6', 'loads']];
const COUNTS = META.players;
const STAGE_MS = 7500, GAP_MS = 120;
const KEYS = ['ece2003-C15-worksheet', 'ece2003-theme'];
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Captions and clip names per player from notes.json, as the build groups them. */
const CAPS = [], CLIPN = [];
let at = 0;
COUNTS.forEach((n, p) => { CAPS.push(NOTE_SLIDES.slice(at, at + n).map(s => s.join(' '))); CLIPN.push(NOTE_SLIDES.slice(at, at + n).map((s, k) => s.map((_, j) => 's' + (at + k + 1) + '_' + (j + 1)))); at += n; });
/** Clip signature (length and an FNV-1a hash of the whole data URI): the same in Node and in the page. */
function sig(uri) { let h = 2166136261; for (let i = 0; i < uri.length; i++) h = Math.imul(h ^ uri.charCodeAt(i), 16777619) >>> 0; return uri.length + ':' + h; }
const SIG = {}, SIG_OF = {};   /* a clip's signature; the names by signature (a sentence said twice has a recording each time) */
CLIPN.flat(2).forEach(n => { const g = sig('data:audio/mpeg;base64,' + fs.readFileSync(path.join(SRC, 'clips', n + '.mp3')).toString('base64')); SIG_OF[n] = g; SIG[g] = (SIG[g] ? SIG[g] + '=' : '') + n; });
const errors = [], requests = [];

/** In-page instrument (test only, added before the page's scripts): log each Audio made, played, ended, paused. */
function instrument() {
  const L = window.TEST_LOG = { audio: [], playing: 0, maxPlaying: 0 };
  const A = window.Audio;
  window.Audio = function (src) {
    const a = new A(src), rec = { src: (function (u) { let h = 2166136261; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u.charCodeAt(i), 16777619) >>> 0; return u.length + ':' + h; })(src), t0: null, t1: null, paused: false };
    L.audio.push(rec);
    const play = a.play.bind(a), pause = a.pause.bind(a);
    a.play = function () { rec.t0 = performance.now(); L.playing++; L.maxPlaying = Math.max(L.maxPlaying, L.playing); return play(); };
    a.pause = function () { if (rec.t0 !== null && rec.t1 === null) { rec.paused = true; rec.t1 = performance.now(); L.playing--; } return pause(); };
    a.addEventListener('ended', function () { if (rec.t1 === null) { rec.t1 = performance.now(); rec.ended = true; L.playing--; } });
    return a;
  };
}
/** A fresh page at width w × h, logging errors and requests. */
async function open(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!r.url().startsWith(OWN) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) requests.push(r.url()); });
  if (opts.instrument) await page.addInitScript(instrument);
  if (opts.clock) await page.clock.install();
  await page.goto(URL_);
  return { ctx, page };
}
/** Player p's caption, counter and Play button text. */
async function state(page, p) {
  return page.evaluate(q => { const b = document.querySelector('[data-p="' + q + '"]'); return { cap: b.querySelector('.nar-live .txt').textContent, pos: b.querySelector('.pos').textContent, pl: b.querySelector('.pl').textContent }; }, p);
}
/** Click a control of player p by class (rs, b, pl, n). */
async function press(page, p, cls) { await page.click('[data-p="' + p + '"] .ctl .' + cls); }

(async () => {
  /* ── the shipped file ── */
  const html = fs.readFileSync(FILE, 'utf8');
  const code = html.slice(html.indexOf('<script>')).replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, 'data:');
  ok(html.includes('<title>' + TITLE + ' ' + VERSION + '</title>') && html.includes('<meta name="version" content="' + VERSION + '">'), 'title and meta version');
  ok(/\n {2}Version: v2\.0\.18\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(html.includes('<span class="badge" id="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  ok(!/unsafe-/.test(html.match(/Content-Security-Policy" content="([^"]*)"/)[1]), 'CSP without unsafe sources');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(code), 'forbidden script calls');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 113, '113 clips embedded');
  ok(html.includes('href="../Week_04/C14_Source_Transformation_v1.1.15.html"') && html.includes('href="C16_Thevenin_and_Norton_Harder_Cases_v2.0.17.html"') && html.includes('href="../../index.html"'), 'footer links');

  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });

  /* ── voice off, every stage, fake clock ── */
  {
    const { ctx, page } = await open(browser, 1366, 768, { clock: true });
    const notes = await page.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.nar-size .stxt'), e => e.textContent));
    ok(JSON.stringify(notes) === JSON.stringify(CAPS.flat()), 'every caption on the page equals notes.json');
    for (let p = 0; p < PLAYERS.length; p++) {
      const id = PLAYERS[p][0];
      await page.uncheck('[data-p="' + id + '"] .spk');
      await press(page, id, 'rs');
      const seen = [];
      for (let k = 0; k < COUNTS[p]; k++) {
        const s = await state(page, id);
        seen.push(s.cap);
        ok(s.pos === 'Stage ' + (k + 1) + ' of ' + COUNTS[p], id + ' counter at stage ' + (k + 1));
        await page.clock.runFor(STAGE_MS - 100);
        ok((await state(page, id)).cap === s.cap, id + ' stage ' + (k + 1) + ' still up before 7.5 s');
        await page.clock.runFor(100);
      }
      ok(JSON.stringify(seen) === JSON.stringify(CAPS[p]), id + ': every caption in order, voice off');
      const s = await state(page, id);
      ok(s.pl === '▶ Play' && s.pos === 'Stage ' + COUNTS[p] + ' of ' + COUNTS[p], id + ' stops at its last stage');
    }
    /* controls on slide 4 */
    const id = 's4';
    await press(page, id, 'n'); await press(page, id, 'n');
    ok((await state(page, id)).pos === 'Stage 8 of 8', 'Next at the last stage stays');
    await press(page, id, 'rs'); await page.clock.runFor(100);
    let s = await state(page, id); ok(s.pos === 'Stage 1 of 8' && s.pl === '❚❚ Pause', 'Restart plays from stage 1');
    await press(page, id, 'pl'); s = await state(page, id); ok(s.pl === '▶ Play', 'Pause');
    await press(page, id, 'n'); await press(page, id, 'n'); ok((await state(page, id)).pos === 'Stage 3 of 8', 'Next, Next');
    await press(page, id, 'b'); ok((await state(page, id)).pos === 'Stage 2 of 8', 'Back');
    await page.focus('[data-p="s4"] .ctl .n'); await page.keyboard.press('ArrowRight'); ok((await state(page, id)).pos === 'Stage 3 of 8', 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok((await state(page, id)).pos === 'Stage 2 of 8', 'arrow left');
    await page.click('#s4-chips button[data-k="5"]');
    s = await state(page, id); ok(s.pos === 'Stage 6 of 8' && s.pl === '❚❚ Pause', 'chip 6 plays stage 6');
    ok(await page.evaluate(() => document.querySelector('#s4-chips button[data-k="5"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#type-2 .row.now').length === 1), 'chip pressed and one row ringed');
    await press(page, id, 'pl');
    await ctx.close();
  }

  /* ── page controls, one voice, Voice off mid-stage, exit, Your turn, lab, worksheet ── */
  {
    const { ctx, page } = await open(browser, 1366, 768, { instrument: true });
    await press(page, 's1', 'pl'); await page.waitForTimeout(600);
    await press(page, 's3', 'pl'); await page.waitForTimeout(600);
    let a = await state(page, 's1'), b = await state(page, 's3');
    ok(a.pl === '▶ Play' && b.pl === '❚❚ Pause', 'one player at a time');
    let L = await page.evaluate(() => window.TEST_LOG);
    ok(L.maxPlaying === 1 && L.audio.filter(r => r.t0 !== null && r.t1 === null).length === 1, 'one voice at a time');
    await page.uncheck('[data-p="s3"] .spk'); await page.waitForTimeout(200);
    L = await page.evaluate(() => window.TEST_LOG);
    ok(L.audio.filter(r => r.t0 !== null && r.t1 === null).length === 0 && (await state(page, 's3')).pl === '❚❚ Pause', 'Voice off stops the clip, the stage runs on');
    await page.waitForTimeout(STAGE_MS + 300);
    ok((await state(page, 's3')).pos === 'Stage 2 of 5', 'with the voice off the stage moves on on its timer');
    await press(page, 's3', 'pl');
    /* header and predict */
    await page.click('#preBtn'); ok(await page.isVisible('#preAns') && (await page.textContent('#preAns')).startsWith('1 A.'), 'predict answer');
    await page.click('#modelbtn'); ok(await page.isVisible('#model') && (await page.getAttribute('#modelbtn', 'aria-expanded')) === 'true', 'Model panel opens');
    await page.click('#modelbtn'); ok(!(await page.isVisible('#model')), 'Model panel closes');
    await page.click('#motion'); ok((await page.getAttribute('#motion', 'aria-pressed')) === 'true' && await page.evaluate(() => document.body.classList.contains('frozen') || document.documentElement.classList.contains('frozen')), 'Freeze motion');
    await page.click('#motion');
    await page.click('#theme'); ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'Dark view');
    /* exit ticket */
    const boxes = await page.$$('.exit [data-ans]');
    for (const [k, v] of ['5', '0.5', '3', '4.4'].entries()) await boxes[k].fill(v);
    await page.click('#exitchk'); ok((await page.textContent('#exitres')) === '4 of 4 right.', 'exit: all right');
    await boxes[0].fill('5.1'); await boxes[1].fill('0.49'); await boxes[2].fill('x'); await boxes[3].fill('6');
    await page.click('#exitchk');
    const marks = await page.$$eval('.exit .mark', m => m.map(e => e.textContent));
    ok((await page.textContent('#exitres')) === '2 of 4 right.' && marks[2] === ' ✗ enter a number' && marks[3] === ' ✗ try again (slide 4)', 'exit: within 2 %, not a number, wrong names the slide');
    /* Your turn */
    await page.fill('#yt-vth', '12'); await page.fill('#yt-rth', '5'); await page.fill('#yt-il', '1');
    await page.click('#yt .pri'); ok((await page.textContent('#yt .fb')).startsWith('All three right'), 'Your turn: all right');
    await page.fill('#yt-vth', '10'); await page.click('#yt .pri');
    ok((await page.textContent('#yt .fb')).includes('That is the 20 V source alone'), 'Your turn: a named wrong answer');
    await page.fill('#yt-rth', 'abc'); await page.click('#yt .pri'); ok((await page.textContent('#yt .fb')).startsWith('Enter a number'), 'Your turn: not a number');
    await page.fill('#yt-rth', '5');
    await page.click('#yt button:not(.pri)'); await page.click('#yt button:not(.pri)');
    ok((await page.$$eval('#yt .yt-hints li', l => l.length)) === 2 && await page.isDisabled('#yt button:not(.pri)'), 'Your turn: two hints, then no more');
    /* lab */
    const solve = (V, I, RL) => { const vn = (V / 6 + I) / (1 / 6 + 1 / 3 + 1 / (6 + RL)), i = vn / (6 + RL); return { i, v: i * RL, P: i * i * RL, VT: (V / 6 + I) * 2 }; };
    const fx = x => { const n = Math.abs(+x.toFixed(2)) >= 10 ? 1 : 2; let s = x.toFixed(n); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); };
    const setS = (id, v) => page.evaluate(([i, x]) => { const e = document.getElementById(i); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
    const cases = [[0, 0, 1], [72, 6, 40], [0, 6, 1], [72, 0, 40], [36, 2, 8]];
    for (let r = 0; r < 200; r++) cases.push([Math.floor(Math.random() * 73), Math.floor(Math.random() * 13) / 2, 1 + Math.floor(Math.random() * 40)]);
    let labBad = 0;
    for (const [V, I, RL] of cases) {
      await setS('Vs', V); await setS('Is', I); await setS('RL', RL);
      const t = await page.evaluate(() => ['vVs', 'vIs', 'vRL', 'li1', 'li2', 'lv1', 'lv2', 'lp1', 'lp2', 'ltV', 'ltR'].map(i => document.getElementById(i).textContent));
      const s = solve(V, I, RL);
      const want = [V + ' V', I + ' A', RL + ' Ω', 'load: i = ' + fx(s.i) + ' A', 'load: i = ' + fx(s.i) + ' A', 'load: v = ' + fx(s.v) + ' V', 'load: v = ' + fx(s.v) + ' V', 'load power: ' + fx(s.P) + ' W', 'load power: ' + fx(s.P) + ' W', fx(s.VT) + ' V', '8.00 Ω'];
      if (JSON.stringify(t) !== JSON.stringify(want)) { labBad++; if (labBad < 3) fails.push('lab ' + [V, I, RL] + ': ' + t + ' / ' + want); }
    }
    ok(labBad === 0, 'lab: both ends of every slider and 200 random settings');
    /* worksheet */
    await page.fill('#wsn', 'Ada <b>x</b>'); await page.fill('[data-k="e1"]', 'Both 1 A'); await page.fill('#wsd', '2026-12-30');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'C15_worksheet.txt' && txt.startsWith('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments') && txt.includes('Name: Ada <b>x</b>') && txt.includes('Both 1 A') && txt.includes('V Th = 10 V'), 'Export writes the worksheet');
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.length && keys.every(k => ['ece2003-C15-worksheet', 'ece2003-theme'].includes(k)), 'only this page\'s storage keys: ' + keys);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Ada <b>x</b>' && (await page.inputValue('[data-k="e1"]')) === 'Both 1 A' && (await page.inputValue('#yt-vth')) === '10', 'answers restored, markup stays text');
    ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'dark choice kept');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Bo', e2: 7, evil: 'x', date: 'soon' })), KEYS[0]);
    await page.reload();
    const note = await page.textContent('#wsnote');
    ok((await page.inputValue('#wsn')) === 'Bo' && /not text/.test(note) && /not a box on this page/.test(note) && /not a date/.test(note), 'bad stored fields named, the rest loaded');
    await page.click('#wsclr'); ok((await page.textContent('#wsclr')) === 'Press again to clear' && (await page.inputValue('#wsn')) === 'Bo', 'Clear asks first');
    await page.click('#wsclr');
    ok((await page.inputValue('#wsn')) === '' && await page.evaluate(k => localStorage.getItem(k) === null, KEYS[0]), 'Clear my answers');
    await ctx.close();
  }

  /* ── Back to the lecture ── */
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    const targets = ['#your-turn .bk', '#lab .bk', '#experiments .bk', '#backnav'];
    for (const [n, sel] of targets.entries()) {
      const [id, sec] = PLAYERS[1 + n];
      await page.locator('[data-p="' + id + '"] .ctl .n').scrollIntoViewIfNeeded();
      await press(page, id, 'n'); await press(page, id, 'n');
      if (sel !== '#backnav') await page.locator(sel).scrollIntoViewIfNeeded();
      else await page.locator('#experiments').scrollIntoViewIfNeeded();
      const vis = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth + 0.5; }, sel);
      ok(vis, w + '×' + h + ' ' + sel + ' fully on screen');
      await page.click(sel); await page.waitForTimeout(400);
      const top = await page.evaluate(s => document.getElementById(s).getBoundingClientRect().top, sec);
      ok(top > -2 && top < 140, w + '×' + h + ' ' + sel + ' lands on #' + sec + ' (top ' + Math.round(top) + ')');
      ok((await state(page, id)).pos === 'Stage 3 of ' + COUNTS[1 + n], w + '×' + h + ' ' + sel + ': the slide still on stage 3');
    }
    await ctx.close();
  }

  /* ── layout ── */
  for (const [w, h] of [[1366, 768], [1093, 614], [390, 844]]) for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    if (dark) await page.click('#theme');
    const sx = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(sx <= 0, w + '×' + h + (dark ? ' dark' : ' light') + ': no sideways scroll (' + sx + ')');
    await ctx.close();
  }

  /* ── voice on, real clips, real time ── */
  if (!process.env.NO_REAL_CLIPS) {
    const { ctx, page } = await open(browser, 1366, 768, { instrument: true });
    for (let p = 0; p < PLAYERS.length; p++) {
      const id = PLAYERS[p][0];
      const n0 = await page.evaluate(() => window.TEST_LOG.audio.length);
      const caps = [];
      await press(page, id, 'rs');
      const t0 = Date.now();
      let last = '';
      for (;;) {
        const s = await state(page, id);
        if (s.pos !== last) { caps.push({ pos: s.pos, t: await page.evaluate(() => performance.now()) }); last = s.pos; }
        if (s.pl === '▶ Play') break;
        if (Date.now() - t0 > 400000) { fails.push(id + ': real-time run timed out'); break; }
        await page.waitForTimeout(100);
      }
      const L = await page.evaluate(() => window.TEST_LOG);
      const recs = L.audio.slice(n0);
      const names = recs.map(r => SIG[r.src]);
      ok(JSON.stringify(recs.map(r => r.src)) === JSON.stringify(CLIPN[p].flat().map(n => SIG_OF[n])), id + ': clips in order ' + names.join(','));
      ok(recs.every(r => r.ended && !r.paused), id + ': every clip played to its end');
      for (let i = 1; i < recs.length; i++) ok(recs[i].t0 >= recs[i - 1].t1, id + ': clip ' + names[i] + ' starts after the one before ended');
      let j = 0;
      for (let k = 1; k < caps.length; k++) {
        j += CLIPN[p][k - 1].length;
        const endPrev = recs[j - 1] ? recs[j - 1].t1 : 0;
        ok(caps[k].t >= endPrev - 5 && caps[k].t - caps[k - 1].t >= STAGE_MS - 150, id + ' stage ' + (k + 1) + ' only after the last clip and 7.5 s');
      }
      ok(caps.length === COUNTS[p], id + ': ' + caps.length + ' stages seen');
      ok(L.maxPlaying === 1, id + ': one audio element at a time');
    }
    await ctx.close();
  }
  await browser.close();
  ok(errors.length === 0, 'console or page errors: ' + errors.slice(0, 3).join(' | '));
  ok(requests.length === 0, 'requests outside the page: ' + requests.slice(0, 3).join(' | '));
  console.log((fails.length ? 'FAILED' : 'PASSED') + ': ' + checks + ' checks, ' + fails.length + ' failing');
  fails.forEach(f => console.log('  FAIL ' + f));
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
