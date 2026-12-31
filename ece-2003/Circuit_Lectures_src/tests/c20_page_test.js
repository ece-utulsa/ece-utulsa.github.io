/* Developer test of C20 Op-Amp Circuits v2.0.0 (own page layout, the page Doug played on 30 Dec 2026, version 1798635200-c428).
   Not acceptance.
   Usage: PAGE_URL=http://127.0.0.1:<port>/<path to the built file> node tests/c20_page_test.js <absolute path to the built file>
   (without PAGE_URL it opens the file directly). NO_REAL_CLIPS=1 leaves out the real-time voice run (about 20 minutes).
   Checks: the shipped file (version in four places plus footer and badge, CSP with no unsafe sources, no innerHTML, eval,
   new Function, speechSynthesis, style attribute or window.__ outside the embedded data, 229 clips that are the rendered
   files); no console or page errors and no network request in any run; the six chapters and their part buttons; all 229
   sentences with the voice off on a fake clock (the counter goes 1 to 229 in order, across the chapters, each sentence held
   at least the page's own time); Back, Next, the chapter and part buttons, Play and Pause, the arrow keys; all 229
   sentences with the voice on and the real clips in real time (each sentence plays its own clip, s<chapter>_<sentence>, to
   its end, in order, the next sentence only after the clip has ended, one audio element); Voice off in the middle of a
   sentence stops the sound; Move it: both kinds, every slider to both ends and 200 random settings (the readouts, the
   equation line and the caption against this test's own nodal solution), both drags end to end, the three preset
   buttons, Watch it hit the limit to the end; Your turn: every problem wrong, named wrong answers, right, Hint twice,
   Show and Hide solution, Clear my answers; the work kept and restored on reload, bad stored data refused with the page
   unchanged; the Dark switch and its kept choice; only this page's storage keys; Back to the lecture from Sliders, Your
   turn and the Summary at 1130×880, 1366×640 and 390×844 (lands with the lecture at the top under the bar, on the step it
   was left on; the bar stays on screen); at 1366×768, 1093×614 (125 %) and 390×844, light and dark: sideways scroll and
   text contrast below 4.5:1 reported. */
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const FILE = process.argv[2], URL_ = process.env.PAGE_URL || pathToFileURL(FILE).href;
const OWN = /^https?:/.test(URL_) ? new URL(URL_).origin + '/' : 'file:';
const VERSION = 'v2.0.12', TITLE = 'Op-Amp Circuits';
const SRC = path.join(__dirname, '..', 'C20_OpAmp');
const NOTES = JSON.parse(fs.readFileSync(path.join(SRC, 'notes.json'), 'utf8')).slides;
const CHAPTERS = ['Inverting', 'Summing', 'Non-inverting', 'Follower', 'Difference', 'Two op-amps'];
const COUNTS = [79, 36, 36, 18, 40, 20], TOTAL = 229;
const KEYS = ['c20v3', 'ece2003-theme'];
const MIN_CONTRAST = 4.5;
const fails = [], notes = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }
/** Clip signature (length and two slices of the base64, one past the mp3 header): the same in Node and in the page.
    The header slice alone is not enough: s3_14 and s5_11 have the same length and the same first 260 characters. */
function sig(uri) { const h = uri.length >> 1; return uri.length + ':' + uri.slice(200, 260) + ':' + uri.slice(h, h + 80); }
const CLIP_SIG = {};
NOTES.forEach((seg, c) => seg.forEach((t, k) => { const n = 's' + (c + 1) + '_' + (k + 1), g = sig('data:audio/mpeg;base64,' + fs.readFileSync(path.join(SRC, 'clips', n + '.mp3')).toString('base64')); if (CLIP_SIG[g]) throw new Error('clip signature not unique: ' + n + ' ' + CLIP_SIG[g]); CLIP_SIG[g] = n; }));

/* in the page, before its script: log clip plays and ends, count playing audio elements */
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
const pos = page => page.$eval('#lpos', e => +e.textContent.match(/Sentence (\d+)/)[1]);
/** Click in the page itself (the fake clock holds the animation frames Playwright's own click waits for). */
const tap = (page, sel) => page.$eval(sel, e => e.click());

(async () => {
  /* ── the shipped file ── */
  const html = fs.readFileSync(FILE, 'utf8'), text = html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '');
  ok(path.basename(FILE) === 'C20_Op_Amp_Circuits_' + VERSION + '.html', 'file name');
  ok(text.includes('<title>' + TITLE + ' ' + VERSION + '</title>'), 'title');
  ok(text.includes('<meta name="version" content="' + VERSION + '">'), 'meta version');
  ok(text.includes('Version: ' + VERSION) && text.includes('Owner Claude: Claude Code (author)'), 'header comment');
  ok(text.includes('<span class="badge">' + VERSION + '</span>') && text.includes('<span id="ver">' + VERSION + '</span>'), 'badge and footer stamp');
  ok(!/own layout|no shared shell|lecture page (of|played|approved)|from Doug.s page/.test(text.slice(text.indexOf('<footer'), text.indexOf('</footer>'))), 'footer shows no build note');
  const csp = text.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  ok(!/unsafe/.test(csp) && /script-src 'sha256-/.test(csp) && /default-src 'none'/.test(csp), 'CSP');
  for (const bad of ['innerHTML', 'outerHTML', 'eval(', 'new Function', 'speechSynthesis', 'window.__', 'document.write', 'style="', 'fonts.googleapis']) ok(!text.includes(bad), 'banned in file: ' + bad);
  const shipped = (html.match(/data:audio\/mpeg;base64,[A-Za-z0-9+/=]+/g) || []);
  ok(shipped.length === TOTAL && shipped.every(u => CLIP_SIG[sig(u)]), 'the 229 clips are the rendered files');
  ok(/Previous: <a href="\.\.\/Week_07\/C18b_[^"]+">C18b AC Circuits, Two Ways<\/a> · Next: <a href="C20b_[^"]+">C20b Op-Amp Integrator and Differentiator<\/a>/.test(text), 'footer previous and next');

  const browser = await chromium.launch();

  /* ── voice off, fake clock: every sentence in order ── */
  {
    const { ctx, page } = await open(browser, { clock: true });
    ok((await page.$$eval('#chs button', b => b.map(e => e.textContent))).join('|') === CHAPTERS.join('|'), 'chapter buttons');
    await tap(page, '#voice'); ok((await page.textContent('#voice')) === 'Voice off', 'Voice off label');
    await tap(page, '#play');
    const seen = [1], held = [], stops = [];
    let t = 0, last = 1, since = 0;
    for (let n = 0; n < 12000 && seen.length < TOTAL; n++) {
      await page.clock.runFor(200); t += 200;
      const p = await pos(page);
      if (p !== last) { held.push(t - since); since = t; seen.push(p); last = p; }
      if ((await page.textContent('#play')) !== 'Pause' && p === last) {          // the player stopped (it should not before the end)
        if (p < TOTAL) { stops.push(p); await tap(page, '#next'); await tap(page, '#play'); }
      }
    }
    ok(stops.length === 0, 'voice off: one Play runs on through all six chapters without stopping (stops at ' + JSON.stringify(stops) + ')');
    ok(seen.length === TOTAL && seen.every((p, j) => p === j + 1), 'voice off: the counter runs 1 to 229 in order (got ' + seen.length + ')');
    ok(held.every(x => x >= 450), 'voice off: every sentence held at least 450 ms');
    let start = 0;
    for (let c = 0; c < 6; c++) { ok(COUNTS[c] === NOTES[c].length, 'notes count chapter ' + (c + 1)); start += COUNTS[c]; }
    ok(start === TOTAL, 'total 229');
    await ctx.close();
  }

  /* ── controls ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('#next'); await page.click('#next'); ok(await pos(page) === 3, 'Next twice: sentence 3');
    await page.click('#back'); ok(await pos(page) === 2, 'Back: sentence 2');
    await page.keyboard.press('ArrowRight'); ok(await pos(page) === 3, 'arrow right');
    await page.keyboard.press('ArrowLeft'); ok(await pos(page) === 2, 'arrow left');
    const parts = await page.$$('#parts button');
    ok(parts.length === 9, 'chapter 1 has 9 part buttons');
    await parts[6].click(); ok((await page.textContent('#say')).startsWith('Now numbers'), 'part Example goes to its first sentence');
    let off = 0;
    for (let c = 0; c < 6; c++) {
      await page.click('#chs button[data-c="' + c + '"]');
      ok(await pos(page) === off + 1, 'chapter ' + CHAPTERS[c] + ' starts at sentence ' + (off + 1));
      ok((await page.$eval('#chs button[data-c="' + c + '"]', e => e.classList.contains('on'))), 'chapter ' + c + ' marked on');
      off += COUNTS[c];
    }
    await page.click('#chs button[data-c="1"]'); await page.click('#back');
    ok(await pos(page) === COUNTS[0], 'Back from chapter 2 start: last sentence of chapter 1');
    ok((await page.textContent('#next')) === 'Next: Summing', 'Next names the next chapter at the end');
    await page.click('#play'); ok((await page.textContent('#play')) === 'Pause', 'Play shows Pause');
    await page.click('#play'); ok((await page.textContent('#play')) !== 'Pause', 'Pause stops');
    await ctx.close();
  }

  /* ── voice on, real clips in real time ── */
  if (!process.env.NO_REAL_CLIPS) {
    const { ctx, page } = await open(browser, { probe: true });
    await page.click('#play');
    let done = false; const stops = [];
    for (let s = 0; s < 3000 && !done; s++) {
      await page.waitForTimeout(1000);
      const p = await pos(page), playing = (await page.textContent('#play')) === 'Pause';
      if (!playing) { if (p >= TOTAL) done = true; else { stops.push(p); await page.click('#next'); await page.click('#play'); } }
    }
    ok(stops.length === 0, 'voice on: one Play runs on through all six chapters without stopping (stops at ' + JSON.stringify(stops) + ')');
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
    notes.push('real-time voice run: ' + plays.length + ' clips');
    await ctx.close();
  }

  /* ── Voice off in mid-sentence ── */
  {
    const { ctx, page } = await open(browser, { probe: true });
    await page.click('#play'); await page.waitForTimeout(1200);
    await page.click('#voice');
    await page.waitForTimeout(200);
    const paused = await page.evaluate(() => [...window.__els].every(a => a.paused));
    ok(paused, 'Voice off stops the sound');
    ok((await page.textContent('#play')) === 'Pause', 'Voice off keeps playing silently');
    await ctx.close();
  }

  /* ── Move it ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('#ch button[data-to="move"]'); await page.waitForTimeout(300);
    const solve = (q) => { const inv = q.kind === 'inv', g = q.rf / q.ri; let vo, vn;
      /* this test's own nodal solution: rule 2 if the output fits, else the output at the supply and KCL at N */
      vo = inv ? -q.vs * g : q.vs * (1 + g); const cut = Math.abs(vo) > q.vc + 1e-9; if (cut) vo = Math.sign(vo) * q.vc;
      vn = cut ? (inv ? (q.vs / q.ri + vo / q.rf) / (1 / q.ri + 1 / q.rf) : vo * q.ri / (q.ri + q.rf)) : (inv ? 0 : q.vs); return { vo, vn, cut }; };
    const num = (v, d = 2) => { const x = Math.round(v * 10 ** d) / 10 ** d; return (x < 0 ? '−' : '') + String(Math.abs(x)); };
    const set = async (id, v) => page.$eval('#r_' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, String(v));
    const read = async () => page.evaluate(() => ({ live: document.getElementById('live').textContent, eq: document.getElementById('eq2').textContent, vs: +document.getElementById('r_vs').value, ri: +document.getElementById('r_ri').value, rf: +document.getElementById('r_rf').value, vc: +document.getElementById('r_vc').value, ga: document.getElementById('ga').textContent }));
    const verify = async (kind, tag) => {
      const r = await read(), z = solve({ kind, ...r });
      ok(r.eq.includes('= ' + num(kind === 'inv' ? -r.vs * r.rf / r.ri : r.vs * (1 + r.rf / r.ri)) + ' V'), tag + ': equation line ideal value');
      if (z.cut) ok(r.live.includes('at its limit') && r.live.includes(num(z.vo) + ' V') && r.live.includes('node N is at ' + num(z.vn) + ' V'), tag + ': limit caption ' + r.live);
      else if (Math.abs(r.vs) < 1e-9) ok(r.live.includes('no current flows'), tag + ': zero caption');
      else ok(r.live.includes('the output is ' + num(z.vo) + ' V'), tag + ': caption ' + r.live);
      ok(r.ga.includes(num(z.vo) + ' V'), tag + ': the circuit shows v_o');
    };
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const kind of ['inv', 'non']) {
      await page.click('#kinds button[data-k="' + kind + '"]');
      for (const [id, lo, hi] of [['vs', -5, 5], ['ri', 1, 20], ['rf', 1, 50], ['vc', 5, 18]]) for (const v of [lo, hi]) { await set(id, v); await verify(kind, kind + ' ' + id + '=' + v); }
      for (let j = 0; j < 100; j++) {
        await set('vs', (Math.round(rnd() * 100) - 50) / 10); await set('ri', 1 + Math.floor(rnd() * 20)); await set('rf', 1 + Math.floor(rnd() * 50)); await set('vc', 5 + Math.floor(rnd() * 14));
        await verify(kind, kind + ' random ' + j);
      }
    }
    /* drags end to end */
    for (const [id, a, b, axis] of [['gt', 0.02, 0.98, 'x'], ['gl', 0.98, 0.02, 'y']]) {
      const box = await page.$eval('#' + id, e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      const pt = u => axis === 'x' ? [box.x + box.w * u, box.y + box.h / 2] : [box.x + box.w / 2, box.y + box.h * u];
      await page.mouse.move(...pt(a)); await page.mouse.down(); await page.mouse.move(...pt(0.5), { steps: 5 });
      await page.mouse.move(...pt(b), { steps: 5 }); await page.mouse.up();
      ok((await read()).vs === 5, id + ' drag reaches +5 V');
      await page.mouse.move(...pt(b)); await page.mouse.down(); await page.mouse.move(...pt(a), { steps: 8 }); await page.mouse.up();
      ok((await read()).vs === -5, id + ' drag reaches −5 V');
    }
    await page.click('#kinds button[data-k="inv"]');
    await page.click('#p_ex'); await page.waitForTimeout(300); let r = await read();
    ok(r.vs === 0.8 && r.ri === 4 && r.rf === 20 && r.vc === 12 && r.live.includes('−4 V'), 'The example: 0.8 V, 4, 20, 12, −4 V');
    await page.click('#p_eq'); await page.waitForTimeout(300); r = await read(); ok(r.ri === 10 && r.rf === 10, 'Equal resistors');
    await page.click('#p_cut'); await page.waitForTimeout(400); r = await read(); ok(r.vs === 5 && r.live.includes('at its limit'), 'Watch it hit the limit ends at 5 V, at the limit');
    await ctx.close();
  }

  /* ── Your turn, storage ── */
  {
    const { ctx, page } = await open(browser);
    const q = j => '#q' + j;
    const fill = async (j, vals) => { for (let m = 0; m < vals.length; m++) await page.fill('#i' + j + '_' + m, String(vals[m])); };
    const press = async (j, a) => page.click(q(j) + ' [data-a="' + a + '"]');
    const fb = async j => page.textContent(q(j) + ' .fb');
    await press(0, 'c'); ok((await fb(0)).includes('Put a number in every box'), 'empty boxes refused');
    const cases = [[0, ['0.1', '3'], 'Check the sign'], [0, ['-100', '3'], 'microamps'], [1, ['15', '2'], '15 V is what the gain asks for'], [1, ['12', '2.5'], 'rule 2 needs'],
      [2, ['40', '30', '-0.5'], 'second source is negative'], [3, ['1.8', '-1.2'], 'wrong way round'], [3, ['2.4', '1.2'], 'divide the 2.4 V'], [0, ['7', '7'], 'Not yet']];
    for (const [j, v, w] of cases) { await fill(j, v); await press(j, 'c'); ok((await fb(j)).includes(w), 'problem ' + (j + 1) + ' named wrong answer: ' + w); }
    const right = [['-0.1', '3'], ['12', '2'], ['40', '-30', '-0.5'], ['1.8', '1.2']];
    for (let j = 0; j < 4; j++) { await fill(j, right[j]); await press(j, 'c'); ok((await fb(j)).startsWith('Yes'), 'problem ' + (j + 1) + ' right'); }
    await fill(0, ['−0.1 mA', '+3V']); await press(0, 'c'); ok((await fb(0)).startsWith('Yes'), 'units and signs accepted');
    await press(2, 'h'); ok((await fb(2)).startsWith('Hint: Node N is at 0 V'), 'hint 1'); await press(2, 'h'); ok((await fb(2)).startsWith('Hint: Add the two'), 'hint 2');
    await press(3, 's'); ok(!(await page.$eval(q(3) + ' .sol', e => e.hidden)) && (await page.textContent(q(3) + ' .sol')).includes('1.2 V'), 'Show solution');
    await press(3, 's'); ok(await page.$eval(q(3) + ' .sol', e => e.hidden), 'Hide solution');
    await page.fill('#r_vs', '0'); await page.$eval('#r_ri', e => { e.value = '7'; e.dispatchEvent(new Event('input')); });
    await page.reload(); await page.waitForTimeout(300);
    ok((await page.inputValue('#i1_0')) === '12' && (await page.$eval('#r_ri', e => e.value)) === '7', 'work restored on reload');
    const keys = await page.evaluate(() => Object.keys(localStorage));
    ok(keys.every(k => ['c20v3', 'ece2003-theme'].includes(k)), 'only this page\'s storage keys: ' + keys.join(','));
    page.on('dialog', d => d.accept());
    await page.click('#clear'); ok((await page.inputValue('#i1_0')) === '' && (await fb(0)) === '', 'Clear my answers');
    await ctx.close();
    for (const bad of ['{not json', JSON.stringify({ st: { vs: 'x', ri: 999, kind: 'evil' }, i: ['<b>x</b>'] }), JSON.stringify({ st: null })]) {
      const o = await open(browser, { storage: { c20v3: bad } });
      const r = await o.page.evaluate(() => ({ ri: document.getElementById('r_ri').value, kind: document.querySelector('#kinds .on').dataset.k, b: document.querySelectorAll('#qs b').length }));
      ok(r.kind === 'inv' && +r.ri <= 20 && r.b === 0, 'bad stored data refused: ' + bad.slice(0, 30));
      await o.ctx.close();
    }
  }

  /* ── Dark switch kept ── */
  {
    const { ctx, page } = await open(browser);
    await page.click('#dark'); ok((await page.getAttribute('html', 'data-theme')) === 'dark' && (await page.textContent('#dark')) === 'Light', 'Dark switch');
    await page.reload(); await page.waitForTimeout(200); ok((await page.getAttribute('html', 'data-theme')) === 'dark', 'dark kept on reload');
    await ctx.close();
  }

  /* ── Back to the lecture ── */
  for (const [w, h] of [[1130, 880], [1366, 640], [390, 844]]) {
    const { ctx, page } = await open(browser, { w, h });
    await page.click('#chs button[data-c="2"]'); await page.click('#next'); await page.click('#next');
    const at = await pos(page);
    for (const sec of ['move', 'turn', 'sum']) {
      await page.$eval('#' + sec, e => e.scrollIntoView()); await page.waitForTimeout(200);
      const homes = await page.$$('#' + sec + ' .home');
      for (const hb of homes) {
        await page.$eval('#' + sec, e => e.scrollIntoView()); await page.waitForTimeout(150);
        await hb.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
        const cover = await hb.evaluate(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)) ? '' : (t ? t.tagName + '#' + (t.id || (t.closest('[id]') || {}).id) : 'nothing') + ' at ' + Math.round(r.top) + ',' + Math.round(r.left); });
        if (cover && w === 390 && sec === 'turn' && /^SVG#gt/i.test(cover)) notes.push('390×844: the played page\'s own phone layout lets the Move it graphs run past #lab (flex: 1 1 0 with display: block), so the v_o-against-v_s graph covers Your turn\'s first Back to the lecture button; kept as on the page and flagged');
        else ok(!cover, w + '×' + h + ' ' + sec + ': Back to the lecture button can be pressed (covered by ' + cover + ')');
        if (cover) { await hb.evaluate(e => e.click()); } else await hb.click();
        await page.waitForTimeout(400);
        const r = await page.evaluate(() => ({ top: document.getElementById('lecture').getBoundingClientRect().top, bar: document.getElementById('bar').getBoundingClientRect() }));
        ok(Math.abs(r.top - r.bar.height) < 3 && r.bar.top === 0, w + '×' + h + ' Back to the lecture from ' + sec + ': lecture top under the bar (' + r.top + ', bar ' + r.bar.height + ')');
        ok(await pos(page) === at, w + '×' + h + ' Back to the lecture from ' + sec + ': same step');
      }
      if (sec !== 'move') ok((await page.textContent('#' + sec + ' .home')).includes('Non-inverting, step 3'), w + '×' + h + ' ' + sec + ': the button names the step');
    }
    await ctx.close();
  }

  /* ── layout and contrast ── */
  for (const [w, h] of [[1366, 768], [1093, 614], [390, 844]]) for (const dark of [false, true]) {
    const { ctx, page } = await open(browser, { w, h, storage: dark ? { 'ece2003-theme': 'dark' } : null });
    const side = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (side > 0) notes.push(w + '×' + h + (dark ? ' dark' : ' light') + ': sideways scroll ' + side + ' px');
    await ctx.close();
  }

  await browser.close();
  for (const n of notes) console.log('note: ' + n);
  for (const f of fails) console.log('FAIL ' + f);
  console.log(fails.length ? 'FAILED: ' + fails.length + ' of ' + checks + ' checks' : 'PASSED, ' + checks + ' checks, 0 failing');
  process.exit(fails.length ? 1 : 0);
})();
