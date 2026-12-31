/* Developer test of the start-up and first-Play fix (31 Dec 2026, Doug: "Yes, fix all six") in C16b, C18b, C20, C20b, C25b and
   C26b (page_start/start.js, start.css, ready.js). Not acceptance.
   Usage: node tests/start_fix_test.js <base URL of the repository over http> <built html path relative to the repository> ...
   For each page:
   1. Loading: the page with its script held back (served without it) shows every Play button disabled and reading
      "Loading the lecture", every controls row inert and every player section aria-busy; the real page frees them all
      (Play enabled and reading "Play", no inert row, nothing aria-busy).
   2. First Play (voice on, real clips): the figure changes from the complete sentence-1 picture within 300 ms of Play and keeps
      changing during the first 1.2 s (built in from empty), and the progress bar moves (wider at 1 s than at 0.3 s, above 0).
   3. A clip that starts 3 s late (the first play() held 3 s): "Starting the voice…" shows after about 1.5 s and before the clip
      starts; the note goes when it starts; the clip plays whole (its ended event, no pause before it), the second clip is asked
      for only after the first has ended, and one voice at a time.
   4. A clip the browser cannot decode: the start-up failure line (role alert) with a Reload button, and the player stops with
      its note.
   5. A clip whose play() never settles: after 30 s the player stops, with "The voice did not start" in its note, and does not
      move on to sentence 2.
   6. A script error during start-up (served copy with a throw before startReady and no CSP): the failure line with a Reload
      button; Play reads "Not started".
   No console errors in runs 1 to 3. */
'use strict';
const { chromium } = require('playwright');

const BASE = process.argv[2], FILES = process.argv.slice(3);
const LATE_MS = 3000;                               /* ms the first clip is held back in run 3 */
const GIVE_UP_WAIT_MS = 31500;                      /* ms waited in run 5 (the page gives up at 30 s) */
let fails = 0;
const ok = (c, msg) => { console.log((c ? 'pass ' : 'FAIL ') + msg); if (!c) fails++; };

/* Init script: log every play() call, and the playing / pause / ended events of every media element, with times in ms. */
const LOGGER = (mode) => {
  window.__log = [];
  const t0 = performance.now(), seen = new WeakSet(), orig = HTMLMediaElement.prototype.play;
  let calls = 0;
  HTMLMediaElement.prototype.play = function () {
    const el = this, n = ++calls, at = () => Math.round(performance.now() - t0);
    if (!seen.has(el)) {
      seen.add(el);
      ['playing', 'pause', 'ended', 'error'].forEach(ev => el.addEventListener(ev, () => window.__log.push({ ev, t: at(), src: el.src.length, ct: el.currentTime, d: el.duration })));
    }
    window.__log.push({ ev: 'play', t: at(), n, src: el.src.length });
    if (mode === 'late' && n === 1) return new Promise((res, rej) => setTimeout(() => orig.call(el).then(res, rej), 3000));
    if (mode === 'never' && n === 1) return new Promise(() => {});
    if (mode === 'bad' && n === 1) { el.src = 'data:audio/mpeg;base64,AAAAAAAA'; return orig.call(el); }
    return orig.call(el);
  };
};

/** The figure's state: its markup and the portrait's inline style, if any. */
const figure = page => page.evaluate(() => { const g = document.getElementById('g'); return g.innerHTML.length + ':' + g.innerHTML.replace(/\s+/g, ' ').slice(0, 4000).split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0) + ':' + [...g.querySelectorAll('img')].map(i => i.getAttribute('style')).join('|'); });
const barWidth = page => page.evaluate(() => { const i = document.querySelector('#play').parentElement.querySelector('.vbar i'); return i ? i.getBoundingClientRect().width : -1; });
const note = page => page.evaluate(() => { const n = document.querySelector('#play').parentElement.nextElementSibling; return n && n.classList.contains('vnote') && !n.hidden ? n.textContent : ''; });

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const rel of FILES) {
    const url = BASE.replace(/\/$/, '') + '/' + rel, name = rel.split('/').pop();
    console.log('### ' + name);
    const html = await (await fetch(url)).text();
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    let page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });

    /* 1. loading */
    await page.route(url, r => r.fulfill({ contentType: 'text/html', body: html.replace(/<script>[\s\S]*?<\/script>/, '') }));
    await page.goto(url);
    const held = await page.evaluate(() => ({
      plays: [...document.querySelectorAll('#play, .play')].map(b => [b.disabled, b.textContent]),
      rows: [...document.querySelectorAll('.ctl')].map(c => c.hasAttribute('inert')),
      busy: [...document.querySelectorAll('.ctl')].map(c => c.closest('main').getAttribute('aria-busy')) }));
    ok(held.plays.length > 0 && held.plays.every(p => p[0] && p[1] === 'Loading the lecture'), '1 loading: ' + held.plays.length + ' Play buttons disabled, "Loading the lecture"');
    ok(held.rows.every(Boolean) && held.busy.every(b => b === 'true'), '1 loading: every controls row inert, every player section aria-busy');
    await page.unroute(url);
    await page.goto(url);
    const free = await page.evaluate(() => ({
      plays: [...document.querySelectorAll('#play, .play')].map(b => [b.disabled, b.textContent]),
      inert: document.querySelectorAll('[inert]').length, busy: document.querySelectorAll('[aria-busy="true"]').length,
      bars: document.querySelectorAll('.ctl .vbar').length, notes: document.querySelectorAll('.vnote[role="status"][aria-live="polite"]').length }));
    ok(free.plays.every(p => !p[0] && /^Play/.test(p[1])) && !free.inert && !free.busy, '1 ready: Play enabled (' + free.plays.map(p => p[1]).join(', ') + '), nothing inert or busy');
    ok(free.bars === free.plays.length && free.notes === free.plays.length, '1 ready: a progress bar and a polite status note per player (' + free.bars + ')');

    /* 2. first Play */
    const before = await figure(page);
    await page.click('#play');
    const t0 = Date.now(), states = new Set(); let w03 = 0, first = null;
    while (Date.now() - t0 < 1200) {
      const f = await figure(page); states.add(f); if (first === null && Date.now() - t0 > 100) first = f;
      if (!w03 && Date.now() - t0 >= 300) w03 = await barWidth(page);
      await page.waitForTimeout(40);
    }
    const w10 = await barWidth(page);
    ok(first !== before && states.size >= 3, '2 first Play: the picture is built in (' + states.size + ' figure states in 1.2 s, the first differs from the complete picture)');
    ok(w10 > 0 && w10 > w03, '2 first Play: the progress bar moves (' + w03.toFixed(1) + ' px at 0.3 s, ' + w10.toFixed(1) + ' px at 1 s)');
    ok(!errs.length, '1-2 no console or page errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
    await page.close();

    /* 3. a clip 3 s late */
    page = await ctx.newPage();
    const errs3 = [];
    page.on('pageerror', e => errs3.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs3.push(m.text()); });
    await page.addInitScript(LOGGER, 'late');
    await page.goto(url);
    await page.click('#play');
    const c0 = Date.now(); let noteAt = 0, noteText = '';
    while (Date.now() - c0 < LATE_MS + 500) { const n = await note(page); if (n && !noteAt) { noteAt = Date.now() - c0; noteText = n; } await page.waitForTimeout(50); }
    ok(noteAt >= 1300 && noteAt < LATE_MS && noteText === 'Starting the voice…', '3 late clip: "' + noteText + '" shown at ' + noteAt + ' ms');
    await page.waitForFunction(() => window.__log.some(e => e.ev === 'play' && e.n === 2), null, { timeout: 60000 });
    await page.waitForTimeout(300);
    const log = await page.evaluate(() => window.__log), p1 = log.find(e => e.ev === 'playing'), e1 = log.find(e => e.ev === 'ended'), q2 = log.find(e => e.ev === 'play' && e.n === 2);
    const pauseBefore = log.filter(e => e.ev === 'pause' && e.t < (e1 ? e1.t : 1e9) && !(e.d - e.ct < 0.05));   /* the browser's own pause at the clip's end is not a cut */
    ok(p1 && p1.t >= LATE_MS - 100, '3 late clip: clip 1 started at ' + (p1 && p1.t) + ' ms');
    ok(e1 && Math.abs(e1.ct - e1.d) < 0.05 && !pauseBefore.length, '3 late clip: clip 1 played whole (ended at ' + (e1 && e1.ct.toFixed(2)) + ' of ' + (e1 && e1.d.toFixed(2)) + ' s, no pause before)');
    ok(e1 && q2 && q2.t >= e1.t, '3 late clip: clip 2 asked for at ' + (q2 && q2.t) + ' ms, after clip 1 ended at ' + (e1 && e1.t) + ' ms (no overlap)');
    ok((await note(page)) === '', '3 late clip: the note is gone once the voice plays');
    ok(!errs3.length, '3 no console or page errors' + (errs3.length ? ': ' + errs3.join(' | ') : ''));
    await page.close();

    /* 4. a clip that cannot be decoded */
    page = await ctx.newPage();
    await page.addInitScript(LOGGER, 'bad');
    await page.goto(url);
    await page.click('#play');
    await page.waitForTimeout(2500);
    const bad = await page.evaluate(() => { const f = document.getElementById('startfail'); return { line: f ? f.getAttribute('role') + ':' + f.textContent : '', reload: !!(f && [...f.querySelectorAll('button')].some(b => b.textContent === 'Reload')), play: document.getElementById('play').textContent }; });
    ok(/^alert:The recorded voice could not be played/.test(bad.line) && bad.reload, '4 bad clip: failure line with Reload (' + bad.line.slice(0, 70) + '…)');
    ok(bad.play === 'Play' && /could not be played/.test(await note(page)), '4 bad clip: the player stopped (Play reads "' + bad.play + '") and its note says why');
    await page.close();

    /* 5. a clip that never starts */
    page = await ctx.newPage();
    await page.addInitScript(LOGGER, 'never');
    await page.goto(url);
    const pos0 = await page.evaluate(() => (document.getElementById('lpos') || {}).textContent || '');
    await page.click('#play');
    await page.waitForTimeout(GIVE_UP_WAIT_MS);
    const nv = await page.evaluate(() => ({ play: document.getElementById('play').textContent, pos: (document.getElementById('lpos') || {}).textContent || '', plays: window.__log.filter(e => e.ev === 'play').length }));
    ok(/^The voice did not start/.test(await note(page)) && nv.play === 'Play' && nv.plays === 1 && nv.pos === pos0, '5 never-starting clip: player stopped with the note, still on "' + nv.pos + '", one play() asked');
    await page.close();

    /* 6. a script error during start-up */
    page = await ctx.newPage();
    await page.route(url, r => r.fulfill({ contentType: 'text/html', body: html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('\nstartReady();', "\nthrow new Error('start-up test');\nstartReady();") }));
    await page.goto(url);
    const se = await page.evaluate(() => { const f = document.getElementById('startfail'); return { line: f ? f.textContent : '', reload: !!(f && f.querySelector('button')), play: document.getElementById('play').textContent, dis: document.getElementById('play').disabled }; });
    ok(/^The lecture did not start/.test(se.line) && se.reload && se.play === 'Not started' && se.dis, '6 script error: failure line with Reload; Play disabled, "Not started"');
    await page.close();
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? 'RESULT: ' + fails + ' FAILED' : 'RESULT: ALL PASS');
  process.exit(fails ? 1 : 0);
})();
