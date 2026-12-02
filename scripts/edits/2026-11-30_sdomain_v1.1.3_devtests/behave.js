// Developer behaviour checks for Lecture 8 · S-Domain Circuit Analysis v1.1.3 (developer test, not acceptance).
// Usage: node behave.js <page.html> <outdir>
// Viewports: L 1366×768, T 1024×768, Z 1093×614 (1366×768 at 125 %). Network blocked, media play stubbed, CSP active.
// Records:
//   B1 step mode from the start (Start, Pause at once, ▶ × 37): every beat shows its caption, its own note, the header,
//      no title card; the playhead sits in the stepped beat (DEFECT-SD-004, PPR-SD-005, VIS-SD-001, -002)
//   B2 seek while paused after stepping shows the beat at the seek time; Play continues from the stepped beat (SD-004)
//   B3 screen-reader text: tour i(t) beat spoken form (SD-001), Your-turn single full stops (SD-003), Explore units (SD-002)
//   B4 Explore B = 0 and L·I₀ = 1 states (PPR-SD-001, -003); a seek back into the tour leaves Explore
//   B5 SC 2.5.8 spacing of the Explore rows; "Z = R + jωL", the AC phasor and the line counter on one line; band rows
//      inside the band (VIS-SD-003, -005)
//   B6 end links (PPR-SD-006); console / CSP errors
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const clickLabel = (p, l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l);
const setSlider = (p, i, v) => p.evaluate(([i, v]) => { const el = document.querySelectorAll('input[type=range]')[i]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [i, v]);
const state = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(s);
  return {
    step: (q('[data-step]') || {}).textContent, now: +q('[role=slider]').getAttribute('aria-valuenow'),
    caption: (q('[data-gate=caption]') || {}).textContent || '', note: (q('[data-note]') || {}).textContent,
    title: !!q('[data-gate=title]'), header: !!q('[data-gate=header]'), sr: q('.sr-only').textContent,
    focus: (q('[data-focus]') || {}).textContent, mode: (q('[data-mode]') || {}).textContent,
  };
});

async function open(browser, vp, file) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.route('**/*', (r) => { const u = r.request().url(); return (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) ? r.continue() : r.abort(); });
  await p.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
    document.addEventListener('securitypolicyviolation', (e) => console.error('CSP violation ' + e.violatedDirective + ' ' + e.blockedURI));
  });
  await p.goto('file://' + path.resolve(file));
  await p.waitForSelector('[data-card=opening] button');
  return { p, errs };
}

async function toEnd(p) {
  await p.evaluate(() => document.querySelector('[role=slider]').focus());
  await p.keyboard.press('End');
  await p.waitForSelector('input[type=range]');
  await p.waitForTimeout(150);
}

(async () => {
  const [file, outdir] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const br = await chromium.launch();
  const R = { fails: [] };
  const fail = (k, v) => R.fails.push([k, v]);
  for (const [tag, vp] of [['L', { width: 1366, height: 768 }], ['T', { width: 1024, height: 768 }], ['Z', { width: 1093, height: 614 }]]) {
    const { p, errs } = await open(br, vp, file);
    await p.click('[data-card=opening] button');
    await clickLabel(p, 'Pause');
    await p.waitForTimeout(50);
    const s0 = await state(p);
    R[tag + '_pausedAt'] = s0.now;
    // B1: step every beat from the start
    const beats = [];
    for (let k = 0; k < 37; k++) {
      await clickLabel(p, 'next line');
      await p.waitForTimeout(40);
      const s = await state(p);
      beats.push(s);
      if (s.step !== 'line ' + (k + 1) + ' of 37') fail(tag + ' B1 counter', [k + 1, s.step]);
      if (!s.caption) fail(tag + ' B1 no caption', k + 1);
      if (s.title) fail(tag + ' B1 title card', k + 1);
      if (!s.header) fail(tag + ' B1 no header', k + 1);
      if (/step with/.test(s.note)) fail(tag + ' B1 generic note', k + 1);
      if (k === 11) await p.screenshot({ path: outdir + '/' + tag + '_step-l12.png' });
      if (k === 27) await p.screenshot({ path: outdir + '/' + tag + '_step-l28.png' });
    }
    R[tag + '_B1_sample'] = [beats[11], beats[27]].map((s) => ({ step: s.step, now: s.now, caption: s.caption, note: s.note, sr: s.sr }));
    // B3 tour i(t) SR
    const l28 = beats[27].sr;
    if (l28.indexOf('i of t = 5 − 2e^(−2t) A, for t greater than 0. ') < 0 || l28.indexOf('i(t)') >= 0) fail(tag + ' B3 tour SR', l28);
    // B2: step back to line 3, seek at 100 s -> beat at 100 s; then step to 10 and Play continues from it
    for (let k = 0; k < 34; k++) await clickLabel(p, 'previous line');
    await p.waitForTimeout(40);
    const s3 = await state(p);
    const box = await p.evaluate(() => { const r = document.querySelector('[role=slider]').getBoundingClientRect(); return [r.left, r.top, r.width, r.height, +document.querySelector('[role=slider]').getAttribute('aria-valuemax')]; });
    await p.mouse.click(box[0] + box[2] * 100 / box[4], box[1] + box[3] / 2);
    await p.waitForTimeout(60);
    const s100 = await state(p);
    R[tag + '_B2_seek'] = { before: s3.step, after: s100.step, now: s100.now, caption: s100.caption };
    if (s3.step !== 'line 3 of 37' || s100.step === s3.step) fail(tag + ' B2 seek', R[tag + '_B2_seek']);
    for (let k = 0; k < 40; k++) await clickLabel(p, 'previous line');
    for (let k = 0; k < 9; k++) await clickLabel(p, 'next line');
    await p.waitForTimeout(40);
    const s10 = await state(p);
    await clickLabel(p, 'Play');
    await p.waitForTimeout(300);
    await clickLabel(p, 'Pause');
    const sp = await state(p);
    R[tag + '_B2_play'] = { stepped: s10.step, afterPlay: sp.step, now0: s10.now, now1: sp.now };
    if (s10.step !== 'line 10 of 37' || sp.step !== 'line 10 of 37') fail(tag + ' B2 play continues', R[tag + '_B2_play']);
    // B3 Your-turn SR, B5 layout at the end
    await toEnd(p);
    const yt = await state(p);
    R[tag + '_B3_yt'] = yt.sr;
    if (yt.sr.indexOf('..') >= 0) fail(tag + ' B3 double stop', yt.sr);
    await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Show solution').click());
    await p.waitForTimeout(60);
    R[tag + '_B3_ytSolution'] = (await state(p)).sr;
    await p.screenshot({ path: outdir + '/' + tag + '_your-turn-solution.png' });
    await p.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.indexOf('back to the worked example') >= 0).click());
    // B4 Explore states
    const ex = async (v) => { for (let k = 0; k < 4; k++) await setSlider(p, k, v[k]); await p.waitForTimeout(60); return p.evaluate(() => ({
      checks: document.querySelector('[data-checks]').textContent, rows: [...document.querySelectorAll('[data-done-row]')].map((e) => e.textContent),
      uni: [...document.querySelectorAll('[data-uni]')].map((e) => e.textContent), sr: document.querySelector('.sr-only').textContent })); };
    R[tag + '_B4_B0'] = await ex([10, 5, 2, 1]);
    R[tag + '_B4_LI1'] = await ex([10, 1, 2, 1]);
    R[tag + '_B4_SR8111'] = (await ex([8, 1, 1, 1])).sr;
    if (R[tag + '_B4_SR8111'].indexOf('R = 1 ohm, L = 1 henry, an 8 volt step and initial current 1 amp.') < 0) fail(tag + ' B3 SR units', R[tag + '_B4_SR8111']);
    await ex([24, 8, 0.5, 4]);
    await p.screenshot({ path: outdir + '/' + tag + '_explore-24-8-0.5-4.png' });
    // B5 layout (still in the widest state, then the default)
    for (const v of [[24, 8, 0.5, 4], [10, 3, 2, 1], [10, 5, 2, 1]]) {
      await ex(v);
      const lay = await p.evaluate(() => {
        const out = {};
        const lines = (el) => { const rs = [...el.getClientRects()]; return new Set(rs.map((r) => Math.round(r.top))).size; };
        out.keep = [...document.querySelectorAll('[data-uni] span')].filter((e) => e.style.whiteSpace === 'nowrap').map((e) => [e.textContent, lines(e)]);
        out.counter = lines(document.querySelector('[data-step]'));
        const band = document.querySelector('[data-gate=band]').getBoundingClientRect();
        out.uniOut = [...document.querySelectorAll('[data-uni]')].filter((e) => e.getBoundingClientRect().bottom > band.bottom - 1 || e.getBoundingClientRect().right > band.right - 1).map((e) => e.textContent.slice(0, 30));
        const sl = document.querySelector('[data-sliders]').getBoundingClientRect();
        out.slidersOut = sl.bottom > band.bottom - 1;
        const outP = document.querySelector('[data-gate=out]').getBoundingClientRect();
        out.checksOut = [...document.querySelectorAll('[data-checks] > span')].filter((e) => e.getBoundingClientRect().right > outP.right - 1).map((e) => e.textContent);
        const nav = document.querySelector('[data-step]').parentElement.getBoundingClientRect(), navCol = document.querySelector('[data-step]').closest('[style*="flex-direction: column"]').getBoundingClientRect();
        out.navOut = nav.right > navCol.right + 1;
        // SC 2.5.8: 24 CSS px circles at the centre of each slider / view button / reset must not meet another target
        const t = [...document.querySelectorAll('[data-sliders] input, [data-sliders] button')].map((e) => { const r = e.getBoundingClientRect(); return { n: e.getAttribute('aria-label') || e.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
        out.minDist = Infinity; out.closest = '';
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
          const a = t[i], b = t[j];
          if (a.w >= 24 && a.h >= 24 && b.w >= 24 && b.h >= 24) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < out.minDist) { out.minDist = +d.toFixed(2); out.closest = a.n + ' / ' + b.n; }
        }
        return out;
      });
      R[tag + '_B5_' + v.join('-')] = lay;
      if (lay.keep.some((k) => k[1] !== 1) || lay.counter !== 1) fail(tag + ' B5 line breaks', lay);
      if (lay.uniOut.length || lay.slidersOut || lay.checksOut.length || lay.navOut) fail(tag + ' B5 overflow', lay);
      if (lay.minDist < 24) fail(tag + ' B5 SC 2.5.8', [lay.minDist, lay.closest]);
    }
    // B4: seek back into the tour leaves Explore
    await setSlider(p, 0, 12);
    await p.waitForTimeout(40);
    await p.mouse.click(box[0] + box[2] * 0.5, box[1] + box[3] / 2);
    await p.waitForTimeout(80);
    const back = await state(p);
    R[tag + '_B4_seekBack'] = { step: back.step, focus: back.focus, mode: back.mode, sliders: await p.evaluate(() => document.querySelectorAll('input[type=range]').length) };
    if (back.focus === '' || /12/.test(back.focus) || back.mode === 'EXPLORE') fail(tag + ' B4 seek leaves Explore', R[tag + '_B4_seekBack']);
    // B6
    await toEnd(p);
    R[tag + '_B6_links'] = await p.evaluate(() => [...document.querySelectorAll('[data-series]')].map((a) => [a.getAttribute('href'), a.getAttribute('aria-label'), a.textContent]));
    R[tag + '_errors'] = errs;
    if (errs.length) fail(tag + ' errors', errs);
    await p.context().close();
  }
  fs.writeFileSync(outdir + '/behave.json', JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  await br.close();
})();
