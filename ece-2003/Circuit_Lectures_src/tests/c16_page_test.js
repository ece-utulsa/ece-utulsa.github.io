/* Developer test of C16 Thévenin and Norton: Harder Cases v2.0.3 (own page layout, the page Doug played and approved on
   30 Dec 2026, artifact version 1798636791-b5b0). Not acceptance.
   Usage: PAGE_URL=http://127.0.0.1:<port>/ece-2003/Circuit_Lectures/Week_05/<file> node tests/c16_page_test.js <absolute path
   to the built html>   (the page is loaded over http, one origin as on the site; NO_REAL_CLIPS=1 leaves out the real-time run)
   Checks: the shipped file (version in four places, CSP with hashes and no unsafe source, no innerHTML, eval, new Function,
   speechSynthesis, window.__ or document.write in the script, 169 clips grouped 4, 5, 8, 9, 6, 6, 6); no console or page
   error and no request off the page's origin in any run; every stage of the seven players with the voice off on a fake
   clock (caption word for word the stage's sentences from notes.json, "Stage k of N", the stage's chip pressed, staged
   parts shown from data-s to data-to, the next stage only after the stage time, no clip started); Back, Next, Restart, a
   chip, the arrow keys; Voice off while playing stops the clip at once; one voice at a time when a second player starts;
   every stage again with the voice on and the real clips in real time (each stage's clips in order, each to its end,
   one at a time, the stage changing only after its last clip has ended and its 7.5 s have passed); the lab (each slider
   to both ends, 200 random settings against this test's own nodal solve: the type, V_oc, R_Th and both load readouts);
   Your turn (right answers, a listed wrong answer, Hint); the exit ticket (4 of 4, and a wrong answer named); the
   worksheet (kept and restored after a reload, Export writes a file with the answers and v2.0.2); the predict and model
   buttons; the dark view kept across a reload; only this page's storage keys; Back to the lecture from Your turn, the
   summary, the lab and the experiments, and the Lecture tab, at 1130×880, 1366×640 and 390×844 (the slide last played
   comes back with its heading below the sticky nav, on the same stage, and Play goes on from there); no sideways scroll
   at 1366×768, 1093×614 (125 %) and 390×844, light and dark. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL;
if (!FILE || !URL_ || !/^http:/.test(URL_)) { console.error('usage: PAGE_URL=http://… node tests/c16_page_test.js <file>'); process.exit(2); }
const ORIGIN = new URL(URL_).origin;
const VERSION = 'v2.0.17';
const TITLE = 'Thévenin and Norton: Harder Cases';
const SRC = path.join(__dirname, '..', 'C16_TheveninNortonHarder');
const META = JSON.parse(fs.readFileSync(path.join(SRC, 'meta.json'), 'utf8'));
const SENT = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const GROUPS = META.players;
const PLAYERS = ['op', 's1', 's2', 's3', 's4', 's5', 's6'];
const STAGE_MS = 7500;                      /* ms: the shell's stage time */
const SWEEP_N = 200;
let fails = 0, passes = 0;
function ok(c, what) { if (c) passes++; else { fails++; console.log('FAIL ' + what); } }
/** Each player's stages, each a list of sentences. */
const STAGES = GROUPS.map(function (n, g) { const a = GROUPS.slice(0, g).reduce(function (x, y) { return x + y; }, 0); return SENT.slice(a, a + n); });

async function newPage(browser, opts) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1366, height: 768 }, acceptDownloads: true }, opts || {}));
  const page = await ctx.newPage();
  page.errs = [];
  page.on('console', function (m) { if (m.type() === 'error') page.errs.push(m.text()); });
  page.on('pageerror', function (e) { page.errs.push(String(e)); });
  page.on('request', function (r) { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) page.errs.push('request ' + u); });
  /* Count clips: every Audio made, its play, end and pause, with its source. */
  await page.addInitScript(function () {
    const A = window.Audio;
    window.TEST_AUDIO = [];
    window.Audio = function (src) {
      const a = new A(src), rec = { src: src.length + ':' + src.slice(-40), ev: [] };
      window.TEST_AUDIO.push(rec);
      ['play', 'playing', 'ended', 'pause'].forEach(function (e) { a.addEventListener(e, function () { rec.ev.push([e, performance.now()]); }); });
      return a;
    };
  });
  return { ctx, page };
}
function done(page, tag) { ok(page.errs.length === 0, tag + ': no console/page error or outside request ' + JSON.stringify(page.errs.slice(0, 3))); }
const box = (p) => '[data-p="' + p + '"]';

/** The state of player p: caption, pos text, pressed chip, Play text. */
async function state(page, p) {
  return page.evaluate(function (p) {
    const b = document.querySelector('[data-p="' + p + '"]');
    const chip = Array.prototype.findIndex.call(document.querySelectorAll('#' + p + '-chips button'), function (c) { return c.getAttribute('aria-pressed') === 'true'; });
    const sec = b.closest('section');
    const parts = Array.prototype.map.call(sec.querySelectorAll('.st[data-s]'), function (e) { return [+e.dataset.s, e.dataset.to === undefined ? null : +e.dataset.to, e.classList.contains('off')]; });
    return { txt: b.querySelector('.nar-live .txt').textContent, pos: b.querySelector('.ctl .pos').textContent, chip: chip, pl: b.querySelector('.ctl .pl').textContent, parts: parts };
  }, p);
}
function partsRight(parts, st) { return parts.every(function (q) { const want = q[0] > st || (q[1] !== null && st > q[1]); return q[2] === want; }); }

/* ── shipped file ── */
function staticChecks() {
  const html = fs.readFileSync(FILE, 'utf8');
  ok(path.basename(FILE) === 'C16_Thevenin_and_Norton_Harder_Cases_' + VERSION + '.html' && /Week_05$/.test(path.dirname(FILE)), 'file name and week folder');
  ok(html.indexOf('<title>' + TITLE + ' ' + VERSION + '</title>') > 0 && html.indexOf('<meta name="version" content="' + VERSION + '">') > 0, 'title and meta version');
  ok(/\n {2}Version: v2\.0\.17\n/.test(html) && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(html.indexOf('<span class="badge" id="badge">' + VERSION + '</span>') > 0 && html.indexOf('<span id="ver">' + VERSION + '</span>') > 0, 'badge and version line');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))), 'footer shows no build note');
  const csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  ok(/script-src 'sha256-[^']+'/.test(csp) && /style-src 'sha256-[^']+'/.test(csp) && !/unsafe/.test(csp) && /default-src 'none'/.test(csp), 'CSP ' + csp);
  const js = html.slice(html.indexOf('<script>')).replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function|speechSynthesis/.test(js), 'forbidden script calls');
  ok(!/ style="/.test(html), 'no inline style attribute');
  const clips = JSON.parse(html.match(/const CLIPS = (\[.*?\]);\n/)[1]);
  ok(JSON.stringify(clips.map(function (p) { return p.length; })) === JSON.stringify(GROUPS) && clips.flat(2).length === 169, '169 clips grouped ' + GROUPS);
  ok(html.includes('href="../../index.html"') && html.includes('href="C15_Thevenin_and_Norton_v2.0.18.html"') && html.includes('href="../Week_06/C16b_Two_Equations_at_Once_v2.0.9.html"'), 'footer links');
  ['C15_Thevenin_and_Norton_v2.0.18.html', '../Week_06/C16b_Two_Equations_at_Once_v2.0.9.html'].forEach(function (h) { ok(fs.existsSync(path.resolve(path.dirname(FILE), h)), 'link resolves ' + h); });
  return clips;
}

/* ── every stage, voice off, fake clock ── */
async function voiceOff(browser) {
  const { ctx, page } = await newPage(browser);
  await page.clock.install();
  await page.goto(URL_);
  for (let g = 0; g < PLAYERS.length; g++) {
    const p = PLAYERS[g], N = STAGES[g].length;
    await page.locator(box(p)).scrollIntoViewIfNeeded();
    await page.locator(box(p) + ' .ctl .spk').uncheck();
    await page.locator(box(p) + ' .ctl .pl').click();
    for (let k = 0; k < N; k++) {
      const s = await state(page, p);
      ok(s.txt === STAGES[g][k].join(' '), p + ' stage ' + (k + 1) + ' caption ' + JSON.stringify(s.txt.slice(0, 60)));
      ok(s.pos === 'Stage ' + (k + 1) + ' of ' + N && s.chip === k, p + ' stage ' + (k + 1) + ' counter and chip ' + s.pos + ' ' + s.chip);
      ok(partsRight(s.parts, k + 1), p + ' stage ' + (k + 1) + ' staged parts');
      await page.clock.runFor(STAGE_MS - 300);
      ok((await state(page, p)).pos === 'Stage ' + (k + 1) + ' of ' + N, p + ' stage ' + (k + 1) + ' still up before its time');
      await page.clock.runFor(300);
    }
    ok((await state(page, p)).pl.indexOf('Play') >= 0, p + ': stops after the last stage');
  }
  ok((await page.evaluate(function () { return TEST_AUDIO.length; })) === 0, 'voice off: no clip started');
  /* controls on slide 2 */
  const p = 's2', q = box(p) + ' .ctl ';
  await page.locator(q + '.rs').click(); await page.locator(q + '.pl').click();   /* restart plays; pause it */
  ok((await state(page, p)).pos === 'Stage 1 of 8', 'Restart goes to stage 1');
  await page.locator(q + '.n').click(); await page.locator(q + '.n').click();
  ok((await state(page, p)).pos === 'Stage 3 of 8', 'Next twice');
  await page.locator(q + '.b').click();
  ok((await state(page, p)).pos === 'Stage 2 of 8', 'Back');
  await page.locator(box(p)).press('ArrowRight');
  ok((await state(page, p)).pos === 'Stage 3 of 8', 'ArrowRight');
  await page.locator(box(p)).press('ArrowLeft');
  ok((await state(page, p)).pos === 'Stage 2 of 8', 'ArrowLeft');
  await page.locator('#s2-chips button[data-k="6"]').click();
  const sc = await state(page, p);
  ok(sc.pos === 'Stage 7 of 8' && sc.pl.indexOf('Pause') >= 0 && sc.txt === STAGES[2][6].join(' '), 'chip 7 plays stage 7');
  await page.locator(q + '.pl').click();
  done(page, 'voice off'); await ctx.close();
}

/* ── voice switch and one voice at a time (real clips, short) ── */
async function oneVoice(browser) {
  const { ctx, page } = await newPage(browser);
  await page.goto(URL_);
  await page.locator(box('s1') + ' .ctl .pl').click();
  await page.waitForTimeout(1500);
  let a = await page.evaluate(function () { return TEST_AUDIO.map(function (r) { return r.ev.map(function (e) { return e[0]; }).join(','); }); });
  ok(a.length === 1 && /playing/.test(a[0]), 's1 Play starts one clip ' + JSON.stringify(a));
  await page.locator(box('s2') + ' .ctl .pl').click();
  await page.waitForTimeout(1500);
  a = await page.evaluate(function () { return TEST_AUDIO.map(function (r) { return r.ev.map(function (e) { return e[0]; }).join(','); }); });
  ok(a.length === 2 && /pause/.test(a[0]) && /playing/.test(a[1]) && !/pause/.test(a[1]), 'second player stops the first ' + JSON.stringify(a));
  ok((await state(page, 's1')).pl.indexOf('Play') >= 0 && (await state(page, 's2')).pl.indexOf('Pause') >= 0, 'only s2 playing');
  await page.locator(box('s2') + ' .ctl .spk').uncheck();
  await page.waitForTimeout(300);
  a = await page.evaluate(function () { return TEST_AUDIO.map(function (r) { return r.ev.map(function (e) { return e[0]; }).join(','); }); });
  ok(/pause/.test(a[1]) && (await state(page, 's2')).pl.indexOf('Pause') >= 0, 'Voice off stops the clip, the stage runs on');
  await page.locator(box('s2') + ' .ctl .pl').click();
  done(page, 'one voice'); await ctx.close();
}

/* ── every stage with the real clips in real time ── */
async function voiceReal(browser, clips) {
  const { ctx, page } = await newPage(browser);
  await page.goto(URL_);
  const key = clips.map(function (pl) { return pl.map(function (st) { return st.map(function (s) { return s.length + ':' + s.slice(-40); }); }); });
  await page.evaluate(function () {
    window.TEST_POS = [];
    document.querySelectorAll('[data-p]').forEach(function (b) {
      const pos = b.querySelector('.ctl .pos');
      if (pos) new MutationObserver(function () { TEST_POS.push([b.dataset.p, pos.textContent, performance.now()]); }).observe(pos, { childList: true, characterData: true, subtree: true });
    });
  });
  for (let g = 0; g < PLAYERS.length; g++) {
    const p = PLAYERS[g], N = STAGES[g].length;
    await page.evaluate(function () { TEST_AUDIO.length = 0; TEST_POS.length = 0; });
    await page.locator(box(p)).scrollIntoViewIfNeeded();
    const t0 = await page.evaluate(function () { return performance.now(); });
    await page.locator(box(p) + ' .ctl .pl').click();
    await page.waitForFunction(function (p) { return document.querySelector('[data-p="' + p + '"] .ctl .pl').textContent.indexOf('Play') >= 0; }, p, { timeout: 15 * 60 * 1000, polling: 500 });
    const log = await page.evaluate(function () { return { a: TEST_AUDIO, pos: TEST_POS.slice() }; });
    const want = key[g].flat();
    ok(JSON.stringify(log.a.map(function (r) { return r.src; })) === JSON.stringify(want), p + ': clips in order (' + log.a.length + ' of ' + want.length + ')');
    ok(log.a.every(function (r) { return r.ev.some(function (e) { return e[0] === 'ended'; }); }), p + ': every clip played to its end');
    let overlap = false;
    for (let i = 1; i < log.a.length; i++) {
      const st = (log.a[i].ev.find(function (e) { return e[0] === 'playing'; }) || [0, 0])[1];
      const prevEnd = (log.a[i - 1].ev.find(function (e) { return e[0] === 'ended' || e[0] === 'pause'; }) || [0, Infinity])[1];
      if (st < prevEnd - 1) overlap = true;
    }
    ok(!overlap, p + ': one clip at a time');
    /* each stage change after its own last clip ended and at least STAGE_MS after the stage began */
    const changes = log.pos.filter(function (x) { return x[0] === p; });
    let idx = 0, start = t0, bad = [];
    for (let k = 0; k < N - 1; k++) {
      idx += STAGES[g][k].length;
      const lastEnd = (log.a[idx - 1].ev.find(function (e) { return e[0] === 'ended'; }) || [0, Infinity])[1];
      const ch = changes.find(function (x) { return x[1] === 'Stage ' + (k + 2) + ' of ' + N; });
      if (!ch || ch[2] < lastEnd - 1 || ch[2] < start + STAGE_MS - 50) bad.push(k + 1);
      if (ch) start = ch[2];
    }
    ok(bad.length === 0, p + ': stages move on only after their clips and time ' + JSON.stringify(bad));
    console.log('  real clips ' + p + ': ' + log.a.length + ' clips, ' + Math.round((log.pos.length ? log.pos[log.pos.length - 1][2] - t0 : 0) / 1000) + ' s');
  }
  done(page, 'real clips'); await ctx.close();
}

/* ── lab, Your turn, exit ticket, worksheet, buttons, theme ── */
function f3(x) {
  if (Math.abs(x) < 5e-4) return '0';
  const y = +x.toPrecision(12), a = Math.abs(y), dp = a >= 100 ? 1 : a >= 10 ? 2 : 3;
  return String(+y.toFixed(dp)).replace('-', '−');
}
/** The lab by nodal analysis written here: v_1, v_2 with load RL (Infinity open); R_Th by a 1 A test current with V_s = 0. */
function labHand(V, g, RL) {
  const sol = function (Vs, GL, J) {
    const a11 = 1 / 5 + 1 / 20 + 1 / 2, a12 = -1 / 2, a21 = -1 / 2 + g, a22 = 1 / 2 + GL;   /* node 2 includes the path to a */
    const det = a11 * a22 - a12 * a21, b1 = Vs / 5, b2 = J;
    return [(b1 * a22 - a12 * b2) / det, (a11 * b2 - a21 * b1) / det];
  };
  const G = function (R) { return isFinite(R) ? 1 / (3 + R) : 0; };
  const Voc = sol(V, 0, 0)[1];
  /* test: 1 A into a through 3 Ω: v_a = v_2 + 3 · 1 with node 2 fed 1 A */
  const RTh = sol(0, 0, 1)[1] + 3;
  const iL = sol(V, G(RL), 0)[1] / (3 + RL);
  const type = V === 0 ? (g === 0 ? 'no sources: resistors only' : 'Type 3: dependent source only') : (g === 0 ? 'Type 1: independent source only' : 'Type 2: independent and dependent');
  return { Voc, RTh, iL, type };
}
async function setLab(page, V, g, RL) {
  await page.evaluate(function (v) {
    [['Vs', v[0]], ['g', v[1]], ['RL', v[2]]].forEach(function (q) { const s = document.getElementById(q[0]); s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, [V, g, RL]);
  return page.evaluate(function () { const t = function (id) { return document.getElementById(id).textContent; }; return { V: t('vVs'), g: t('vg'), RL: t('vRL'), ltV: t('ltV'), ltR: t('ltR'), type: t('ltype'), o: [t('o1'), t('o2'), t('o3')], e: [t('e1'), t('e2'), t('e3')], live: document.getElementById('liveeq').textContent }; });
}
async function parts(browser) {
  const { ctx, page } = await newPage(browser);
  await page.goto(URL_);
  /* lab */
  const lims = await page.evaluate(function () { return ['Vs', 'g', 'RL'].map(function (id) { const s = document.getElementById(id); return [+s.min, +s.max, +s.step, +s.value]; }); });
  ok(JSON.stringify(lims) === JSON.stringify([[0, 60, 1, 30], [0, 1, 0.05, 0.25], [1, 40, 1, 6]]), 'lab sliders ' + JSON.stringify(lims));
  const cases = [[0, 0.25, 6], [60, 0.25, 6], [30, 0, 6], [30, 1, 6], [30, 0.25, 1], [30, 0.25, 40], [0, 0, 1], [60, 1, 40]];
  let seed = 16;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < SWEEP_N; i++) cases.push([Math.floor(rnd() * 61), Math.round(rnd() * 20) * 0.05, 1 + Math.floor(rnd() * 40)]);
  let bad = 0;
  for (const c of cases) {
    const r = await setLab(page, c[0], +c[1].toFixed(2), c[2]), h = labHand(c[0], +c[1].toFixed(2), c[2]);
    const iE = h.Voc / (h.RTh + c[2]);
    const good = r.ltV === f3(h.Voc) + ' V' && r.ltR === f3(h.RTh) + ' Ω' && r.type === h.type && r.o[0] === f3(h.iL) && r.e[0] === f3(iE)
      && r.o[1] === f3(h.iL * c[2]) && r.e[2] === f3(iE * iE * c[2]) && Math.abs(h.iL - iE) < 1e-9;
    if (!good) { bad++; if (bad < 4) console.log('  lab ' + JSON.stringify(c) + ' ' + JSON.stringify(r) + ' ' + JSON.stringify(h)); }
  }
  ok(bad === 0, 'lab: ' + cases.length + ' settings against the hand solution (' + bad + ' differ)');
  const w0 = await setLab(page, 0, 0.25, 6);
  ok(/test source/.test(await page.locator('#lwarn').textContent()) && /R_?Th = v_?test\/i_?test|RTh = vtest\/itest/.test(w0.live.replace(/\s/g, ' ')), 'V_s = 0: R_Th from a test source, said so');
  /* Your turn */
  const yt = page.locator('#yt input');
  ok((await yt.count()) === 3, 'Your turn: three boxes');
  await yt.nth(0).fill('8'); await yt.nth(1).fill('3'); await yt.nth(2).fill('4');
  await page.locator('#yt button', { hasText: 'Check' }).click();
  ok(/voltage across the middle 4 Ω/.test(await page.locator('#yt .fb').textContent()), 'Your turn: wrong V_oc 8 gets its message');
  await yt.nth(0).fill('12');
  await page.locator('#yt button', { hasText: 'Check' }).click();
  ok(/^All three right/.test((await page.locator('#yt .fb').textContent()).trim()), 'Your turn: all right');
  await page.locator('#yt button', { hasText: 'Hint' }).click();
  ok(/Type 2/.test(await page.locator('#yt .yt-hints').textContent()), 'Your turn: Hint');
  /* exit ticket */
  const ex = page.locator('.exit [data-ans]');
  await ex.nth(0).fill('-5'); await ex.nth(1).fill('9'); await ex.nth(2).fill('2'); await ex.nth(3).fill('−53.13');
  await page.locator('#exitchk').click();
  ok((await page.locator('#exitres').textContent()) === '4 of 4 right.', 'exit ticket 4 of 4');
  await ex.nth(1).fill('6');
  await page.locator('#exitchk').click();
  ok((await page.locator('#exitres').textContent()) === '3 of 4 right.' && /slide 3/.test(await ex.nth(1).locator('xpath=..').textContent()), 'exit ticket wrong answer names slide 3');
  /* predict and model */
  await page.locator('#preBtn').click();
  ok(await page.locator('#preAns').isVisible() && /5∠30° Ω = 4\.33 \+ j2\.5 Ω/.test(await page.locator('#preAns').textContent()), 'predict answer');
  await page.locator('#modelbtn').click();
  ok((await page.locator('#modelbtn').getAttribute('aria-expanded')) === 'true' && await page.locator('#model').isVisible(), 'model panel opens');
  /* worksheet */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '2'); await page.fill('#wsd', '2026-12-30');
  await page.locator('textarea[data-k="e1"]').fill('<b>0.5 A</b> both ways');
  await page.locator('textarea[data-k="e4"]').fill('12 V, 6 Ω, 1.2 A');
  await page.reload();
  ok((await page.inputValue('#wsn')) === 'Test Student' && (await page.locator('textarea[data-k="e1"]').inputValue()) === '<b>0.5 A</b> both ways', 'worksheet restored after reload');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#wsexp').click()]);
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === 'C16_worksheet.txt' && /^ECE 2003 · Thévenin and Norton: Harder Cases v2\.0\.17 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /<b>0\.5 A<\/b> both ways/.test(txt) && /12 V, 6 Ω, 1\.2 A/.test(txt), 'Export file ' + JSON.stringify(txt.slice(0, 120)));
  /* theme and storage */
  await page.locator('#theme').click();
  await page.reload();
  ok((await page.evaluate(function () { return document.documentElement.dataset.theme; })) === 'dark', 'dark view kept across a reload');
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort(); });
  ok(JSON.stringify(keys) === JSON.stringify(['ece2003-C16-worksheet', 'ece2003-theme']), 'storage keys ' + JSON.stringify(keys));
  done(page, 'parts'); await ctx.close();
}

/* ── Back to the lecture ── */
async function wayBack(browser) {
  for (const vp of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await newPage(browser, { viewport: { width: vp[0], height: vp[1] } });
    const tag = vp.join('×');
    await page.goto(URL_);
    const q = box('s3') + ' .ctl ';
    await page.locator(box('s3')).scrollIntoViewIfNeeded();
    await page.locator(q + '.spk').uncheck();
    await page.locator(q + '.n').click(); await page.locator(q + '.n').click();
    for (const sec of ['your-turn', 'summary', 'lab', 'experiments', 'NAV']) {
      if (sec === 'NAV') { await page.locator('#experiments').scrollIntoViewIfNeeded(); await page.locator('#backnav').click(); }
      else { await page.locator('#' + sec + ' .bk').scrollIntoViewIfNeeded(); await page.locator('#' + sec + ' .bk').click(); }
      await page.waitForTimeout(300);
      for (let y0 = -1, i = 0; i < 50; i++) { const y = await page.evaluate(function () { return scrollY; }); if (Math.abs(y - y0) < 0.5) break; y0 = y; await page.waitForTimeout(300); }   /* until the smooth scroll has stopped */
      const g = await page.evaluate(function () {
        const nav = document.querySelector('nav').getBoundingClientRect(), s = document.getElementById('type-2b'), k = s.querySelector('.kicker').getBoundingClientRect(), h = s.querySelector('h2').getBoundingClientRect();
        return { navTop: nav.top, navBottom: nav.bottom, kTop: k.top, hBottom: h.bottom, vh: innerHeight };
      });
      ok(g.navTop <= 0.5 && g.kTop >= g.navBottom - 1 && g.hBottom <= g.vh, tag + ' ' + sec + ': back on slide 3, heading below the nav ' + JSON.stringify(g));
      ok((await state(page, 's3')).pos === 'Stage 3 of 9', tag + ' ' + sec + ': same stage');
    }
    await page.locator(q + '.pl').click();
    const s = await state(page, 's3');
    ok(s.pos === 'Stage 3 of 9' && s.pl.indexOf('Pause') >= 0 && s.txt === STAGES[3][2].join(' '), tag + ': Play goes on from stage 3');
    await page.locator(q + '.pl').click();
    const bk = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.bk'), function (b) { return b.closest('section').id; }); });
    ok(JSON.stringify(bk) === JSON.stringify(['your-turn', 'summary', 'lab', 'experiments']), tag + ': Back to the lecture in every lower part ' + JSON.stringify(bk));
    done(page, tag + ' way back'); await ctx.close();
  }
}

/* ── no sideways scroll ── */
async function layout(browser) {
  for (const vp of [[1366, 768], [1093, 614], [390, 844]]) {
    for (const theme of ['light', 'dark']) {
      const { ctx, page } = await newPage(browser, { viewport: { width: vp[0], height: vp[1] } });
      await page.addInitScript(function (t) { try { localStorage.setItem('ece2003-theme', t); } catch (e) { /* storage blocked */ } }, theme);
      await page.goto(URL_);
      const w = await page.evaluate(function () { return [document.documentElement.scrollWidth, innerWidth, document.documentElement.dataset.theme]; });
      ok(w[0] <= w[1] && w[2] === theme, vp.join('×') + ' ' + theme + ': no sideways scroll ' + JSON.stringify(w));
      done(page, vp.join('×') + ' ' + theme); await ctx.close();
    }
  }
}

(async function () {
  const clips = staticChecks();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  await voiceOff(browser);
  await oneVoice(browser);
  await parts(browser);
  await wayBack(browser);
  await layout(browser);
  if (!process.env.NO_REAL_CLIPS) await voiceReal(browser, clips);
  await browser.close();
  console.log((fails ? 'FAILED' : 'PASSED') + ': ' + passes + ' checks passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
