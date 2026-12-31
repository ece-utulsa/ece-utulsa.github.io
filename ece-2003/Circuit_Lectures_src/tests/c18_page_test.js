/* Developer test of C18 Mesh-Current Analysis v2.0.0 (own page layout, the page Doug played on 30 Dec 2026, artifact
   version 1798642748-66ba). Not acceptance. Adapted from tests/c17_page_test.js of C17 v2.0.0 (PR 296); replaces the v1 test.
   Usage: PAGE_URL=http://host/…/C18_Mesh_Current_Analysis_v2.0.14.html node tests/c18_page_test.js <absolute path to the built
   file>; NO_REAL_CLIPS=1 leaves out the real-time run with the voice on.
   Checks: the shipped file (version in title, meta, header comment, badge and footer; CSP without unsafe sources; no
   innerHTML, eval, new Function, speechSynthesis, document.write or window.__ outside the data; 224 clips; captions equal
   notes.json); no console or page error and no request outside the page in any run; every stage of the ten players
   with the voice off on a fake clock (caption word for word, "Stage k of N", the next stage only after 7.5 s); Restart,
   Back, Next, Pause and Play, the stage chips, the arrow keys; Voice off during a stage stops the clip and the stage runs
   on; one voice at a time across players; every stage with the voice on and the real clips in real time (each stage
   plays its own clips, one per sentence, in order and each to its end, one audio element at a time, the next stage only
   after its last clip and its 7.5 s); the predict answer, the Model panel, Freeze motion, the dark switch and its kept
   choice; the exit ticket (right, wrong, not a number); Your turn (each of the three problems right, a named wrong answer,
   not a number, every hint); the lab, every slider to both ends and 200 random settings against this test's own nodal
   solution; experiment 4 (Check right and wrong, Hint, Show solution); the
   worksheet (answers kept and restored, markup stays text, a bad stored record named and the rest loaded, Export writes
   the file with the answers, Clear my answers asks first); only this page's storage keys; a record saved by C18 v1.0.x
   (name, section, date, e1–e3, the table boxes, y1–y3) loads; Back to the lecture (four buttons and the Lecture tab) at 1130×880, 1366×640 and 390×844: back on the slide last played, at the stage it was
   left on; at 1366×768, 1093×614 (125 %) and 390×844, light and dark: no sideways scroll. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL;
const OWN = new URL(URL_).origin + '/';
const VERSION = 'v2.0.14', TITLE = 'Mesh-Current Analysis';
const SRC = path.join(__dirname, '..', 'C18_MeshCurrent');
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
const NOTE_SLIDES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const PLAYERS = [['op', 'opening'], ['s1', 'slide-1'], ['s2', 'slide-2'], ['s3', 'types'], ['s4', 'type-1'], ['s5', 'three'], ['s6', 'type-2'], ['s7', 'type-3'], ['s8', 'type-4'], ['s9', 'planar']];
const COUNTS = META.players;
const STAGE_MS = 7500, GAP_MS = 120;
const KEYS = ['ece2003-C18-worksheet', 'ece2003-theme'];
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Captions and clip names per player from notes.json, as the build groups them. */
const CAPS = [], CLIPN = [];
let at = 0;
/** A caption as the page shows it: x_{ab} or x_ab drawn as x with subscript ab (the shell's SYM_RE), so its text is xab. */
const SYM_RE = /([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g;
const shown = t => t.replace(SYM_RE, (m, x, a, b) => x + (a || b));
COUNTS.forEach((n, p) => { CAPS.push(NOTE_SLIDES.slice(at, at + n).map(s => shown(s.join(' ')))); CLIPN.push(NOTE_SLIDES.slice(at, at + n).map((s, k) => s.map((_, j) => 's' + (at + k + 1) + '_' + (j + 1)))); at += n; });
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
  ok(/\n {2}Version: v2\.0\.14\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(html.includes('<span class="badge" id="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  ok(!/unsafe-/.test(html.match(/Content-Security-Policy" content="([^"]*)"/)[1]), 'CSP without unsafe sources');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(code), 'forbidden script calls');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === 224, '224 clips embedded');
  ok(/href="\.\.\/Week_06\/C17_Node_Voltage_Analysis_v2\.0\.\d+\.html">C17 Node-Voltage Analysis</.test(html) && /href="C18b_AC_Circuits_Two_Ways_v1\.0\.\d+\.html">C18b AC Circuits, Two Ways</.test(html) && html.includes('href="../../index.html"'), 'footer links');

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
    for (let k = 0; k < 9; k++) await press(page, id, 'n');
    ok((await state(page, id)).pos === 'Stage 9 of 9', 'Next at the last stage stays');
    await press(page, id, 'rs'); await page.clock.runFor(100);
    let s = await state(page, id); ok(s.pos === 'Stage 1 of 9' && s.pl === '❚❚ Pause', 'Restart plays from stage 1');
    await press(page, id, 'pl'); s = await state(page, id); ok(s.pl === '▶ Play', 'Pause');
    await press(page, id, 'n'); await press(page, id, 'n'); ok((await state(page, id)).pos === 'Stage 3 of 9', 'Next, Next');
    await press(page, id, 'b'); ok((await state(page, id)).pos === 'Stage 2 of 9', 'Back');
    await page.focus('[data-p="s4"] .ctl .n'); await page.keyboard.press('ArrowRight'); ok((await state(page, id)).pos === 'Stage 3 of 9', 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok((await state(page, id)).pos === 'Stage 2 of 9', 'arrow left');
    await page.click('#s4-chips button[data-k="5"]');
    s = await state(page, id); ok(s.pos === 'Stage 6 of 9' && s.pl === '❚❚ Pause', 'chip 6 plays stage 6');
    ok(await page.evaluate(() => document.querySelector('#s4-chips button[data-k="5"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#type-1 .row.now').length === 1), 'chip pressed and one row ringed');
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
    ok((await state(page, 's3')).pos === 'Stage 2 of 6', 'with the voice off the stage moves on on its timer');
    await press(page, 's3', 'pl');
    /* header and predict */
    await page.click('#preBtn'); ok(await page.isVisible('#preAns') && (await page.textContent('#preAns')).startsWith('Three. One circulating current for each window pane'), 'predict answer');
    await page.click('#modelbtn'); ok(await page.isVisible('#model') && (await page.getAttribute('#modelbtn', 'aria-expanded')) === 'true', 'Model panel opens');
    await page.click('#modelbtn'); ok(!(await page.isVisible('#model')), 'Model panel closes');
    await page.click('#motion'); ok((await page.getAttribute('#motion', 'aria-pressed')) === 'true' && await page.evaluate(() => document.body.classList.contains('frozen') || document.documentElement.classList.contains('frozen')), 'Freeze motion');
    await page.click('#motion');
    await page.click('#theme'); ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'Dark view');
    /* exit ticket */
    const boxes = await page.$$('.exit [data-ans]');
    for (const [k, v] of ['-2', '-4', '2', '3'].entries()) await boxes[k].fill(v);
    await page.click('#exitchk'); ok((await page.textContent('#exitres')) === '4 of 4 right.', 'exit: all right');
    await boxes[0].fill('-2.03'); await boxes[1].fill('-4.05'); await boxes[2].fill('x'); await boxes[3].fill('4');
    await page.click('#exitchk');
    const marks = await page.$$eval('.exit .mark', m => m.map(e => e.textContent));
    ok((await page.textContent('#exitres')) === '2 of 4 right.' && marks[2] === ' ✗ enter a number' && marks[3] === ' ✗ try again (slide 7)', 'exit: within 2 %, not a number, wrong names the slide');
    /* Your turn: three problems */
    const YT = [['yt1', { r: '12', i1: '3', i2: '2' }, ['r', '4', 'Count the shared 8 Ω as well'], 3],
      ['yt2', { i1: '1', i2: '4', vx: '28' }, ['i1', '5.666667', 'the source the wrong way round'], 3],
      ['yt3', { i1: '5', i2: '2', ix: '3' }, ['ix', '-3', 'Right size, wrong direction'], 3]];
    for (const [pid, right, wrong, nh] of YT) {
      for (const k in right) await page.fill('#' + pid + '-' + k, right[k]);
      await page.click('#' + pid + ' .pri'); ok((await page.textContent('#' + pid + ' .fb')).startsWith('All three right'), pid + ': all right');
      await page.fill('#' + pid + '-' + wrong[0], wrong[1]); await page.click('#' + pid + ' .pri');
      const fb = await page.textContent('#' + pid + ' .fb');
      ok(!fb.startsWith('All three right') && fb.includes(wrong[2]), pid + ': a named wrong answer: ' + fb.slice(0, 120));
      await page.fill('#' + pid + '-' + wrong[0], 'abc'); await page.click('#' + pid + ' .pri'); ok((await page.textContent('#' + pid + ' .fb')).startsWith('Enter a number'), pid + ': not a number');
      await page.fill('#' + pid + '-' + wrong[0], wrong[1]);
      for (let k = 0; k < nh; k++) await page.click('#' + pid + ' button:not(.pri)');
      ok((await page.$$eval('#' + pid + ' .yt-hints li', l => l.length)) === nh && await page.isDisabled('#' + pid + ' button:not(.pri)'), pid + ': ' + nh + ' hints, then no more');
    }
    /* lab: slide 8's circuit, this test's own nodal solution (Cramer on V_Q, V_S; V_P = V_s) */
    const solve = (V, k, R) => {
      /* KCL at Q: (V - Q)/4 + (S - Q)/2 - Q/R = 0; at S: k(V - Q)/4 + (V - S)/10 - (S - Q)/2 = 0 */
      const a11 = 1 / 4 + 1 / 2 + 1 / R, a12 = -1 / 2, b1 = V / 4, a21 = -1 / 2 + k / 4, a22 = 1 / 10 + 1 / 2, b2 = k * V / 4 + V / 10;
      const d = a11 * a22 - a12 * a21, Q = (b1 * a22 - a12 * b2) / d, S_ = (a11 * b2 - a21 * b1) / d;
      const i1 = (V - Q) / 4, i2 = i1 + (V - S_) / 10, i3 = Q / R;
      const pv = V * i2, pd = S_ * k * i1, res = 4 * i1 * i1 + 10 * (i2 - i1) ** 2 + 2 * (i3 - i1) ** 2 + R * i3 * i3;
      return { i1, i2, i3, del: Math.max(pv, 0) + Math.max(pd, 0), abs: res + Math.max(-pv, 0) + Math.max(-pd, 0) };
    };
    const fx = (x, dp, z) => { if (Math.abs(x) < z) x = 0; let s = x.toFixed(dp); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); };
    const fa = x => fx(x, 3, 0.0005);
    const setS = (id, v) => page.evaluate(([i, x]) => { const e = document.getElementById(i); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
    const cases = [[0, 0, 1], [60, 4, 20], [0, 4, 1], [60, 0, 20], [35, 3, 8], [0, 4, 20], [60, 4, 1], [35, 2, 8]];
    for (let r = 0; r < 200; r++) cases.push([Math.floor(Math.random() * 61), Math.floor(Math.random() * 17) / 4, 1 + Math.floor(Math.random() * 20)]);
    let labBad = 0;
    for (const [V, k, R] of cases) {
      await setS('Vs', V); await setS('kk', k); await setS('RR', R);
      const t = await page.evaluate(() => ['vVs', 'vk', 'vR', 'lv', 'li', 'oab', 'opd', 'opa'].map(i => document.getElementById(i).textContent.replace(/\u200b/g, '')));
      const s = solve(V, k, R);
      const want = [V + ' V', String(k), R + ' Ω', 'I1 = ' + fa(s.i1) + ' A,  I2 = ' + fa(s.i2) + ' A,  I3 = ' + fa(s.i3) + ' A',
        'in the 10 Ω: ' + fa(s.i2 - s.i1) + ' A to the right;  in the 2 Ω: ' + fa(s.i3 - s.i1) + ' A up', fa(k * s.i1) + ' A', fx(s.del, 2, 0) + ' W', fx(s.abs, 2, 0) + ' W'];
      /* a value that lies on a rounding tie (x.xxx5) may round either way in two exact computations: compare numbers within one unit of the last decimal */
      const nums = s0 => (s0.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number);
      const close = (a, b) => { const x = nums(a), y = nums(b), d = (b.replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(s => (s.split('.')[1] || '').length); return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= 1.01 * Math.pow(10, -d[i])); };
      if (!t.every((s0, i) => s0 === want[i] || close(s0, want[i]))) { labBad++; if (labBad < 3) fails.push('lab ' + [V, k, R] + ': ' + t + ' / ' + want); }
    }
    ok(labBad === 0, 'lab: both ends of every slider and 200 random settings');
    ok(await page.evaluate(() => document.querySelectorAll('#liveeq .eq').length === 3), 'lab: the three live lines');
    /* experiment 4 */
    await page.fill('#y1', '6'); await page.fill('#y2', '7'); await page.fill('#y3', '13'); await page.click('#ychk');
    ok((await page.textContent('#yres')) === '✓ All three right.', 'experiment 4: right');
    await page.fill('#y2', '8'); await page.click('#ychk'); ok((await page.textContent('#yres')).replace(/\s/g, '') === 'CheckI2again.', 'experiment 4: names the wrong current: ' + await page.textContent('#yres'));
    await page.fill('#y1', 'x'); await page.click('#ychk'); ok((await page.textContent('#yres')).startsWith('Enter a number'), 'experiment 4: not a number');
    await page.click('#yhint'); await page.click('#ysol'); ok(await page.isVisible('#yh') && await page.isVisible('#ys'), 'experiment 4: Hint and Show solution');
    await page.fill('#y1', '6'); await page.fill('#y2', '7');
    /* worksheet */
    await page.fill('#wsn', 'Ada <b>x</b>'); await page.fill('[data-k="e1-3-1"]', '1.010'); await page.fill('[data-k="e1"]', '2.861 A up'); await page.fill('#wsd', '2026-12-30');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'C18_worksheet.txt' && txt.startsWith('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments') && txt.includes('Name: Ada <b>x</b>') && txt.includes('Experiment 1: From mesh to element\n') && txt.includes('\t1.010') && txt.includes('2.861 A up') && txt.includes(': 7'), 'Export writes the worksheet: ' + JSON.stringify(txt.slice(0, 300)));
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.length && keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Ada <b>x</b>' && (await page.inputValue('[data-k="e1"]')) === '2.861 A up' && (await page.inputValue('[data-k="e1-3-1"]')) === '1.010' && (await page.inputValue('#y2')) === '7' && (await page.inputValue('#yt1-r')) === '4', 'answers restored, markup stays text');
    ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'dark choice kept');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Bo', e2: 7, evil: 'x', date: 'soon' })), KEYS[0]);
    await page.reload();
    const note = await page.textContent('#wsnote');
    ok((await page.inputValue('#wsn')) === 'Bo' && /not text/.test(note) && /not a box on this page/.test(note) && /not a date/.test(note), 'bad stored fields named, the rest loaded');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Old', section: '2', date: '2026-12-01', e1: 'a', e2: 'b', e3: 'c', 'e1-3-1': '1.01', 'e2-0-2': '3.182', y1: '6', y2: '7', y3: '13' })), KEYS[0]);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Old' && (await page.inputValue('[data-k="e3"]')) === 'c' && (await page.inputValue('[data-k="e2-0-2"]')) === '3.182' && (await page.inputValue('#y3')) === '13' && (await page.textContent('#wsnote')).startsWith('Saves in this browser'), 'a C18 v1.0.x record loads in full');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Bo' })), KEYS[0]); await page.reload();
    await page.click('#wsclr'); ok((await page.textContent('#wsclr')) === 'Press again to clear' && (await page.inputValue('#wsn')) === 'Bo', 'Clear asks first');
    await page.click('#wsclr');
    ok((await page.inputValue('#wsn')) === '' && await page.evaluate(k => localStorage.getItem(k) === null, KEYS[0]), 'Clear my answers');
    await ctx.close();
  }

  /* ── Back to the lecture ── */
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    const targets = ['#your-turn .bk', '#summary .bk', '#lab .bk', '#experiments .bk', '#backnav'];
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
    /* at 390 wide the played page itself scrolls 65 px sideways (the Summary's key-equation table, .keq); the build keeps it */
    ok(sx <= (w === 390 ? 65 : 0), w + '×' + h + (dark ? ' dark' : ' light') + ': no sideways scroll beyond the page\'s own (' + sx + ')');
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
