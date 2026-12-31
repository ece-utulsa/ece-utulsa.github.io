/* Developer test of C31 Mesh-Current Analysis in the s-Domain v2.0.2 (own page layout, the page Doug played on 30 Dec 2026,
   artifact version 1798643287-2b27). Not acceptance. Adapted from tests/c18_page_test.js of C18 v2.0.0 (PR 298); replaces
   the v1 test.
   Usage: PAGE_URL=http://host/…/C31_Mesh_Analysis_in_the_s_Domain_v2.1.6.html node tests/c31_page_test.js <absolute path to
   the built file>; NO_REAL_CLIPS=1 leaves out the real-time run with the voice on.
   Checks: the shipped file (version in title, meta, header comment, badge and footer; CSP without unsafe sources; no
   innerHTML, eval, new Function, speechSynthesis, document.write or window.__ outside the data; 149 clips; footer links);
   no console or page error and no request outside the page in any run; every stage of the eight players with the voice
   off on a fake clock (caption word for word, "Stage k of N", the next stage only after 7.5 s); Restart, Back, Next, Pause
   and Play, the stage chips, the arrow keys; Voice off during a stage stops the clip and the stage runs on; one voice at a
   time across players; every stage with the voice on and the real clips in real time (each stage plays its own clips, one
   per sentence, in order and each to its end, one audio element at a time, the next stage only after its last clip and
   its 7.5 s); the predict answer, the Model panel, Freeze motion, the dark switch and its kept choice; the exit ticket
   (right, wrong, not a number); Your turn (both problems right, a named wrong answer, not a number, every hint); the lab:
   every slider to both ends and 150 random settings, the page's own checks all ✓ and its i_1(0⁺), i_2(0⁺) against this
   test's own (the circuit at 0⁺: C a source v_C(0⁻), L a source i_L(0⁻)), its final values against this test's (C open,
   L short, only a step source left); the worksheet (answers kept and restored, markup stays text, a bad stored record named
   and the rest loaded, Export writes the file with the answers, Clear my answers asks first); only this page's storage
   keys; a record saved by C31 v1.0.x (name, section, date, e1–e4) loads; Back to the lecture (four buttons and the Lecture
   tab) at 1130×880, 1366×640 and 390×844: back on the slide last played, at the stage it was left on; at 1366×768,
   1093×614 (125 %) and 390×844, light and dark: no sideways scroll beyond the played page's own. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL;
const OWN = new URL(URL_).origin + '/';
const VERSION = 'v2.1.6', TITLE = 'Mesh-Current Analysis in the s-Domain';
const SRC = path.join(__dirname, '..', 'C31_SMesh');
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
const NOTE_SLIDES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const PLAYERS = [['op', 'opening'], ['s1', 'transform'], ['s2', 'mesh-eqs'], ['s3', 'solve'], ['s4', 'poles'], ['s5', 'time'], ['s6', 'stored'], ['s7', 'stored-solve']];
const COUNTS = META.players;
const N_CLIPS = 149;
const STAGE_MS = 7500, GAP_MS = 120;
const KEYS = ['ece2003-C31-worksheet', 'ece2003-theme'];
const PAGE_SX_390 = +(process.env.PAGE_SX_390 || 0);   /* px the played page itself scrolls sideways at 390 wide (measured on the page) */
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
  ok(/\n {2}Version: v2\.1\.6\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(html.includes('<span class="badge" id="badge">' + VERSION + '</span>') && html.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  ok(!/unsafe-/.test(html.match(/Content-Security-Policy" content="([^"]*)"/)[1]), 'CSP without unsafe sources');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(code), 'forbidden script calls');
  ok((html.match(/data:audio\/mpeg;base64,/g) || []).length === N_CLIPS, N_CLIPS + ' clips embedded');
  ok(/href="\.\.\/Week_14\/C30_s_Domain_Circuit_Analysis_v1\.1\.\d+\.html">C30 s-Domain Circuit Analysis</.test(html) && /href="C32_Node_Voltage_Analysis_in_the_s_Domain_v2\.0\.\d+\.html">C32 Node-Voltage Analysis in the s-Domain</.test(html) && html.includes('href="../../index.html"'), 'footer links');
  const linked = [...html.matchAll(/href="([^"#]+\.html)"/g)].map(m => m[1]);
  ok(linked.every(h => fs.existsSync(path.join(path.dirname(FILE), h))), 'every linked file exists: ' + linked.join(', '));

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
    /* controls on slide 3 (10 stages) */
    const id = 's3';
    for (let k = 0; k < 12; k++) await press(page, id, 'n');
    ok((await state(page, id)).pos === 'Stage 10 of 10', 'Next at the last stage stays');
    await press(page, id, 'rs'); await page.clock.runFor(100);
    let s = await state(page, id); ok(s.pos === 'Stage 1 of 10' && s.pl === '❚❚ Pause', 'Restart plays from stage 1');
    await press(page, id, 'pl'); s = await state(page, id); ok(s.pl === '▶ Play', 'Pause');
    await press(page, id, 'n'); await press(page, id, 'n'); ok((await state(page, id)).pos === 'Stage 3 of 10', 'Next, Next');
    await press(page, id, 'b'); ok((await state(page, id)).pos === 'Stage 2 of 10', 'Back');
    await page.focus('[data-p="s3"] .ctl .n'); await page.keyboard.press('ArrowRight'); ok((await state(page, id)).pos === 'Stage 3 of 10', 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok((await state(page, id)).pos === 'Stage 2 of 10', 'arrow left');
    await page.click('#s3-chips button[data-k="4"]');   /* stage 5 has its own side-panel row (stage 6 has none on the page) */
    s = await state(page, id); ok(s.pos === 'Stage 5 of 10' && s.pl === '❚❚ Pause', 'chip 5 plays stage 5');
    ok(await page.evaluate(() => document.querySelector('#s3-chips button[data-k="4"]').getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#solve .row.now').length === 1), 'chip pressed and one row ringed');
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
    ok((await state(page, 's3')).pos === 'Stage 2 of 10', 'with the voice off the stage moves on on its timer');
    await press(page, 's3', 'pl');
    /* header and predict */
    await page.click('#preBtn'); ok(await page.isVisible('#preAns') && (await page.textContent('#preAns')).startsWith('0.4 A. The capacitor has no voltage yet'), 'predict answer');
    await page.click('#modelbtn'); ok(await page.isVisible('#model') && (await page.getAttribute('#modelbtn', 'aria-expanded')) === 'true', 'Model panel opens');
    await page.click('#modelbtn'); ok(!(await page.isVisible('#model')), 'Model panel closes');
    await page.click('#motion'); ok((await page.getAttribute('#motion', 'aria-pressed')) === 'true' && await page.evaluate(() => document.body.classList.contains('frozen') || document.documentElement.classList.contains('frozen')), 'Freeze motion');
    await page.click('#motion');
    await page.click('#theme'); ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'Dark view');
    /* exit ticket */
    const boxes = await page.$$('.exit [data-ans]');
    for (const [k, v] of ['1.5', '0.223', '3', '0.8'].entries()) await boxes[k].fill(v);
    await page.click('#exitchk'); ok((await page.textContent('#exitres')) === '4 of 4 right.', 'exit: all right');
    await boxes[0].fill('1.52'); await boxes[1].fill('0.2'); await boxes[2].fill('x'); await boxes[3].fill('0.4');
    await page.click('#exitchk');
    const marks = await page.$$eval('.exit .mark', m => m.map(e => e.textContent));
    ok((await page.textContent('#exitres')) === '1 of 4 right.' && marks[0] === ' ✓' && marks[1] === ' ✗ try again (slide 7)' && marks[2] === ' ✗ enter a number' && marks[3] === ' ✗ try again (slide 5)', 'exit: within 2 %, not a number, wrong names the slide: ' + marks.join('|'));
    /* Your turn: two problems */
    const YT = [['yt1', { a: '4', b: '-2', c: '1' }, ['c', '-1', 'The form already has the minus sign'], 4],
      ['yt2', { a: '2.5', b: '-1.5', c: '2' }, ['b', '-3.5', 'The stored-voltage source is the wrong way round'], 4]];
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
    /* lab: the circuit of slides 1 to 5. This test's own values: at 0⁺ C is a source v_C(0⁻) and L a source i_L(0⁻), so
       i_2(0⁺) = i_L(0⁻) and the shared R carries (V_1 − v_C(0⁻))/R; as t → ∞ C is open (i_1 → 0) and L a short, and only a
       source with a = 0 (a step) is left: i_2 → V_2/R when a_2 = 0, else 0. */
    const C_LIST = [0.05, 0.1, 0.2, 0.25, 1 / 3, 0.5, 1];
    const setS = (id, v) => page.evaluate(([i, x]) => { const e = document.getElementById(i); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, [id, v]);
    const SL = { V1: [0, 10, 0.5], a1: [0, 5, 0.5], V2: [0, 10, 0.5], a2: [0, 5, 0.5], R: [1, 20, 1], Ci: [0, 6, 1], L: [0.5, 8, 0.5], v0: [-5, 5, 0.5], i0: [-1, 1, 0.1] };
    const DEF = { V1: 4, a1: 2, V2: 2, a2: 1, R: 10, Ci: 4, L: 4, v0: 0, i0: 0 };
    const cases = [Object.assign({}, DEF)];
    for (const k in SL) for (const end of [0, 1]) cases.push(Object.assign({}, DEF, { [k]: SL[k][end] }));
    const pick = ([a, b, st]) => +(a + st * Math.floor(Math.random() * (Math.round((b - a) / st) + 1))).toFixed(2);
    for (let r = 0; r < 150; r++) { const c = {}; for (const k in SL) c[k] = pick(SL[k]); cases.push(c); }
    const num = s0 => Number(s0.replace(/−/g, '-'));
    const near = (x, y) => Math.abs(x - y) <= 0.006 * Math.max(Math.abs(y), 1e-3) + 1e-9;
    let labBad = 0, warned = 0;
    for (const c of cases) {
      for (const k in SL) await setS(k, c[k]);
      const t = await page.evaluate(() => document.getElementById('liveeq').textContent.replace(/\u200b/g, ''));
      const i10 = (c.V1 - c.v0) / c.R + c.i0, i20 = c.i0;
      const i1f = 0, i2f = c.a2 === 0 ? c.V2 / c.R : 0;
      const m1 = t.match(/t = 0⁺: i1 = (−?[\d.]+(?:e[−+]?\d+)?) A from large s/), m2 = t.match(/t = 0⁺: i2 = (−?[\d.]+(?:e[−+]?\d+)?) A from large s/);
      const mf = t.match(/t → ∞: i1 → (−?[\d.]+) A, i2 → (−?[\d.]+) A/);
      const good = m1 && m2 && near(num(m1[1]), i10) && near(num(m2[1]), i20) && !t.includes('✗') && (t.match(/✓/g) || []).length === 2
        && (!mf || (near(num(mf[1]), i1f) && near(num(mf[2]), i2f)));
      if (t.includes('Two poles coincide')) warned++;
      if (!good) { labBad++; if (labBad < 4) fails.push('lab ' + JSON.stringify(c) + ': ' + t.slice(0, 400) + ' / want i(0⁺) ' + i10 + ', ' + i20 + ', ∞ ' + i1f + ', ' + i2f); }
    }
    ok(labBad === 0, 'lab: both ends of every slider and 150 random settings (' + cases.length + ' settings, ' + warned + ' with a repeated pole)');
    await setS('V1', 0); await setS('V2', 0); await setS('v0', 0); await setS('i0', 0);
    ok((await page.textContent('#liveeq')).includes('Nothing drives the circuit'), 'lab: the warning when nothing drives the circuit');
    await setS('V1', 4); await setS('i0', 0.5);
    ok((await page.textContent('#liveeq')).includes('the circuit as drawn cannot store this'), 'lab: the warning for a start value the circuit cannot hold');
    for (const k in DEF) await setS(k, DEF[k]);
    /* worksheet */
    await page.fill('#wsn', 'Ada <b>x</b>'); await page.fill('[data-k="e1"]', 'i2(0+) = 0.5 A'); await page.fill('#wsd', '2026-12-30');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    ok(dl.suggestedFilename() === 'C31_worksheet.txt' && txt.startsWith('ECE 2003 · ' + TITLE + ' ' + VERSION + ' · Experiments') && txt.includes('Name: Ada <b>x</b>') && txt.includes('Experiment 1: A current already flowing\ni2(0+) = 0.5 A') && txt.includes('Your turn'), 'Export writes the answers: ' + txt.slice(0, 200));
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.length && keys.every(k => KEYS.includes(k)), 'only this page\'s storage keys: ' + keys);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Ada <b>x</b>' && (await page.inputValue('[data-k="e1"]')) === 'i2(0+) = 0.5 A' && (await page.inputValue('#yt1-a')) === '4', 'answers restored, markup kept as text');
    ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'dark choice kept');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Bo', e2: 7, evil: 'x', date: 'soon' })), KEYS[0]);
    await page.reload();
    const note = await page.textContent('#wsnote');
    ok((await page.inputValue('#wsn')) === 'Bo' && /not text/.test(note) && /not a box on this page/.test(note) && /not a date/.test(note), 'bad stored fields named, the rest loaded');
    await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ name: 'Old', section: '2', date: '2026-12-01', e1: 'a', e2: 'b', e3: 'c', e4: 'd' })), KEYS[0]);
    await page.reload();
    ok((await page.inputValue('#wsn')) === 'Old' && (await page.inputValue('#wss')) === '2' && (await page.inputValue('#wsd')) === '2026-12-01' && (await page.inputValue('[data-k="e4"]')) === 'd' && (await page.textContent('#wsnote')).startsWith('Saves'), 'a C31 v1.0.x record loads in full');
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
    ok(sx <= (w === 390 ? PAGE_SX_390 : 0), w + '×' + h + (dark ? ' dark' : ' light') + ': no sideways scroll beyond the page\'s own (' + sx + ')');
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
