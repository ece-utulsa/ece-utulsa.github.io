// Developer behaviour checks and screenshots for Lecture 7 v1.3.0 (developer test, not acceptance).
// Usage: node behave.js <page.html> <outdir>
// L = 1366×768; Z = 1093×614 (1366×768 at 125 % zoom). Network blocked, media play stubbed.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const click = (p, l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l);
const setSlider = (p, i, v) => p.evaluate(([i, v]) => { const el = document.querySelectorAll('input[type=range]')[i]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [i, v]);

async function open(browser, vp, file) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.route('**/*', (r) => { const u = r.request().url(); return (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) ? r.continue() : r.abort(); });
  await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
  await p.goto('file://' + path.resolve(file));
  await p.waitForSelector('[data-card=opening] button');
  return { p, errs };
}

(async () => {
  const [file, outdir] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const br = await chromium.launch();
  const R = {};
  for (const [tag, vp] of [['L', { width: 1366, height: 768 }], ['Z', { width: 1093, height: 614 }]]) {
    const { p, errs } = await open(br, vp, file);
    // Start card: focus walk (Tab ×12): every focused element must be inside the card
    const walk = [];
    for (let k = 0; k < 12; k++) {
      await p.keyboard.press('Tab');
      walk.push(await p.evaluate(() => { const a = document.activeElement; return (a.closest('[data-card=opening]') ? 'card:' : 'OUT:') + (a.getAttribute('aria-label') || a.textContent.slice(0, 12) || a.tagName); }));
    }
    R[tag + '_startFocus'] = [...new Set(walk)];
    R[tag + '_firstFocus'] = await p.evaluate(() => { const a = document.activeElement; return a.textContent; });
    await p.screenshot({ path: outdir + '/' + tag + '_start.png' });
    await p.click('[data-card=opening] button');
    await p.waitForTimeout(200);
    await click(p, 'Pause');
    R[tag + '_beforeStep'] = await p.evaluate(() => document.querySelector('[data-step]').textContent);
    await click(p, 'next step');
    await p.waitForTimeout(100);
    R[tag + '_afterFirstNext'] = await p.evaluate(() => document.querySelector('[data-step]').textContent);
    // step 5 (cover-up line), check header, rail, caption and no title card
    for (let k = 0; k < 4; k++) await click(p, 'next step');
    await p.waitForTimeout(100);
    R[tag + '_step5'] = await p.evaluate(() => ({ step: document.querySelector('[data-step]').textContent, header: !!document.querySelector('[data-gate=header]'), rail: !!document.querySelector('[data-gate=rail]'),
      railOpacity: (document.querySelector('[data-gate=rail]') || {}).style ? document.querySelector('[data-gate=rail]').style.opacity : null,
      title: !!document.querySelector('[data-gate=title]'), caption: (document.querySelector('[data-gate=caption]') || {}).textContent, capOpacity: document.querySelector('[data-gate=caption]') ? document.querySelector('[data-gate=caption]').style.opacity : null,
      focus: document.querySelector('[data-focus]').textContent, seek: document.querySelector('[role=slider]').getAttribute('aria-valuenow') }));
    await p.screenshot({ path: outdir + '/' + tag + '_step05.png' });
    // rail colours
    R[tag + '_railColours'] = await p.evaluate(() => [...document.querySelectorAll('[data-gate=rail] span')].map((e) => getComputedStyle(e).color + ' ' + e.textContent.slice(0, 18)));
    // step 20 (β) and 26 (A₁ = B), 32 (through), 33
    for (const target of [20, 25, 32, 33]) {
      for (let k = 0; k < 40; k++) { const t = await p.evaluate(() => document.querySelector('[data-step]').textContent); if (t === 'step ' + target + ' of 33') break; await click(p, 'next step'); }
      await p.waitForTimeout(100);
      R[tag + '_step' + target] = await p.evaluate(() => ({ focus: document.querySelector('[data-focus]').textContent, rows: [...document.querySelectorAll('[data-done-row]')].map((e) => e.textContent), caption: (document.querySelector('[data-gate=caption]') || {}).textContent,
        through: (document.querySelector('[data-through]') || {}).textContent, tapeA1: (document.querySelector('[data-slot="A₁"]') || {}).textContent }));
      await p.screenshot({ path: outdir + '/' + tag + '_step' + target + '.png' });
    }
    // sliders: size at this viewport (CSS px)
    R[tag + '_sliders'] = await p.evaluate(() => [...document.querySelectorAll('input[type=range]')].map((e) => { const r = e.getBoundingClientRect(); return [+r.width.toFixed(1), +r.height.toFixed(1), +r.top.toFixed(1)]; }));
    // Explore states
    for (const [b, c] of [[2, 1], [4, 4], [9, 30], [0.5, 1], [1, 3], [2, 5], [5, 2], [0.5, 30]]) {
      await setSlider(p, 0, b); await setSlider(p, 1, c);
      await p.waitForTimeout(80);
      R[tag + '_explore_' + b + '_' + c] = await p.evaluate(() => ({ focus: document.querySelector('[data-focus]').textContent, ft: document.querySelector('[data-ft-text]').textContent,
        terms: [...document.querySelectorAll('[data-term]')].map((e) => e.textContent), real: (document.querySelector('[data-real-note]') || {}).textContent, sr: document.querySelector('.sr-only').textContent,
        tape: [...document.querySelectorAll('[data-tape]')].map((e) => e.textContent).join(' ') }));
      await p.screenshot({ path: outdir + '/' + tag + '_explore_b' + b + '_c' + c + '.png' });
    }
    // end of the tour: play from the start of line 15 to the end, then the Your-turn card and the end links
    await setSlider(p, 0, 4); await setSlider(p, 1, 13);
    await p.evaluate(() => { const s = document.querySelector('[role=slider]'); s.focus(); });
    await p.keyboard.press('End');
    await p.waitForTimeout(300);
    R[tag + '_end'] = await p.evaluate(() => ({ links: [...document.querySelectorAll('[data-series]')].map((a) => a.textContent + ' -> ' + a.getAttribute('href')), yt: !!document.querySelector('[data-card=yourturn]'),
      ytBtn: [...document.querySelectorAll('button')].some((b) => b.textContent === 'Your turn') }));
    await p.screenshot({ path: outdir + '/' + tag + '_end.png' });
    // Your turn with the solution
    const ytb = await p.$('text=Your turn'); if (ytb) await ytb.click();
    const sol = await p.$('text=Show solution'); if (sol) { await sol.click(); await p.waitForTimeout(100); }
    R[tag + '_yourturn'] = await p.evaluate(() => ({ steps: [...document.querySelectorAll('[data-solution] span')].map((e) => e.textContent).join(' | '), ft: (document.querySelector('[data-ft-text]') || {}).textContent }));
    await p.screenshot({ path: outdir + '/' + tag + '_yourturn.png' });
    // stepping back after the end keeps the Your-turn button
    await click(p, 'previous step'); await p.waitForTimeout(80);
    R[tag + '_afterBackYtButton'] = await p.evaluate(() => [...document.querySelectorAll('button')].some((b) => b.textContent === 'Your turn'));
    R[tag + '_errors'] = errs;
  }
  fs.writeFileSync(outdir + '/behave.json', JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  await br.close();
})();
