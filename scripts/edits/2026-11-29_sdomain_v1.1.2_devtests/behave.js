// Developer behaviour checks and screenshots for Lecture 8 · S-Domain Circuit Analysis v1.1.2 (developer test, not acceptance).
// Usage: node behave.js <page.html> <outdir>
// L = 1366×768; Z = 1093×614 (1366×768 at 125 % zoom). Network blocked, media play stubbed, page CSP active.
// Records: Start-card focus walk (AT-031-4); all 37 beats stepped with ▶ (focus, finished rows, caption; PPR items);
// rail colours and contrast (AT-031-3); Explore states incl. I₀ = 0 and B = 0 (PPR-AT-031-8); SC 2.5.8 spacing of the
// Explore sliders and buttons at Z (AT-031-5); end links' accessible names (AT-031-6); Your turn; console / CSP errors.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const clickLabel = (p, l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l);
const setSlider = (p, i, v) => p.evaluate(([i, v]) => { const el = document.querySelectorAll('input[type=range]')[i]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [i, v]);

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

// WCAG relative-luminance contrast of two "rgb(r, g, b)" strings
function contrast(a, b) {
  const lum = (s) => { const v = s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return +((x + 0.05) / (y + 0.05)).toFixed(2);
}

(async () => {
  const [file, outdir] = process.argv.slice(2);
  fs.mkdirSync(outdir, { recursive: true });
  const br = await chromium.launch();
  const R = {};
  for (const [tag, vp] of [['L', { width: 1366, height: 768 }], ['Z', { width: 1093, height: 614 }]]) {
    const { p, errs } = await open(br, vp, file);
    // Start card: focus walk (Tab ×10): every focused element must be inside the card
    R[tag + '_firstFocus'] = await p.evaluate(() => document.activeElement.textContent);
    const walk = [];
    for (let k = 0; k < 10; k++) {
      await p.keyboard.press('Tab');
      walk.push(await p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'BODY (focus left the page)' : (a.closest('[data-card=opening]') ? 'card:' : 'OUT:') + (a.getAttribute('aria-label') || a.textContent.slice(0, 12) || a.tagName); }));
    }
    R[tag + '_startFocus'] = [...new Set(walk)];
    R[tag + '_startCard'] = await p.evaluate(() => document.querySelector('[data-card=opening]').innerText);
    await p.screenshot({ path: outdir + '/' + tag + '_start.png' });
    await p.click('[data-card=opening] button');
    await p.waitForTimeout(150);
    await clickLabel(p, 'Pause');
    // into line 1 so the caption line shows, then step through every beat
    await p.evaluate(() => document.querySelector('[role=slider]').focus());
    for (let k = 0; k < 4; k++) await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(100);
    const beats = [];
    // click k shows beat k + 1 (0-based beat index; the playhead is before beat 0)
    const SHOTS = { 10: 'icC', 19: 'tIC', 21: 'kvl', 23: 'form', 26: 'it', 27: 'chk0', 29: 'one', 32: 'ac', 33: 'full' };
    for (let k = 0; k < 37; k++) {
      await clickLabel(p, 'next line');
      await p.waitForTimeout(60);
      const b = await p.evaluate(() => ({ step: document.querySelector('[data-step]').textContent, focus: document.querySelector('[data-focus]').textContent,
        rows: [...document.querySelectorAll('[data-done-row]')].map((e) => e.textContent), caption: (document.querySelector('[data-gate=caption]') || {}).textContent || '',
        out: (document.querySelector('[data-ft-text]') || {}).textContent || '', checks: (document.querySelector('[data-checks]') || {}).textContent || '',
        uni: [...document.querySelectorAll('[data-uni]')].map((e) => e.textContent), ic: (document.querySelector('[data-tape=tIC]') || {}).textContent || '',
        icref: (document.querySelector('[data-icref]') || {}).textContent || '', note: document.querySelector('[data-note]').textContent,
        sr: document.querySelector('.sr-only').textContent }));
      beats.push(b);
      if (SHOTS[k]) await p.screenshot({ path: outdir + '/' + tag + '_beat' + String(k + 1).padStart(2, '0') + '_' + SHOTS[k] + '.png' });
      if (k === 3) R[tag + '_railColours'] = await p.evaluate(() => [...document.querySelectorAll('[data-gate=rail] span')].map((e) => getComputedStyle(e).color + ' | ' + e.textContent.slice(0, 22)));
    }
    R[tag + '_beats'] = beats;
    // tour text: every i(t) = … carries ", for t > 0"; no "i(0)" without ⁺; no "dual", "capstone", "summit"; no "3 V" label
    const tourTxt = beats.map((b) => [b.focus, b.rows.join(' '), b.caption, b.out, b.checks, b.uni.join(' '), b.note, b.sr].join(' ')).join(' ');
    R[tag + '_tourChecks'] = {
      itTotal: tourTxt.split('i(t) = ').length - 1,
      itWithoutDomain: tourTxt.split('i(t) = ').slice(1).filter((x) => x.slice(0, 50).indexOf(', for t > 0') < 0).length,
      i0Plain: (tourTxt.match(/i\(0\)/g) || []).length, dual: (tourTxt.match(/dual/g) || []).length,
      capstone: (tourTxt.match(/capstone|summit/gi) || []).length, icLabelV: beats.filter((b) => / V$/.test(b.ic)).length,
      nonFinite: (tourTxt.match(/NaN|Infinity|undefined/g) || []).length,
    };
    // rail contrast on the card colour
    R[tag + '_railContrast'] = (R[tag + '_railColours'] || []).map((c) => contrast(c.split(' | ')[0], 'rgb(255, 255, 255)') + ' ' + c.split(' | ')[1]);
    // to the end: sliders, end links, SC 2.5.8 geometry
    await p.evaluate(() => document.querySelector('[role=slider]').focus());
    await p.keyboard.press('End');
    await p.waitForSelector('input[type=range]');
    await p.waitForTimeout(300);
    R[tag + '_end'] = await p.evaluate(() => ({ links: [...document.querySelectorAll('[data-series]')].map((a) => ({ text: a.textContent, aria: a.getAttribute('aria-label'), href: a.getAttribute('href'), title: a.getAttribute('title') })),
      finish: document.querySelector('[data-gate=finish]').textContent, yt: !!document.querySelector('[data-card=yourturn]') }));
    const ytb = await p.$('button:text-is("Your turn")'); if (ytb) { await ytb.click(); await p.waitForTimeout(100); }
    await p.screenshot({ path: outdir + '/' + tag + '_end_yourturn.png' });
    const sol = await p.$('text=Show solution'); if (sol) { await sol.click(); await p.waitForTimeout(100); }
    R[tag + '_yourturn'] = await p.evaluate(() => ({ steps: [...document.querySelectorAll('[data-yt-step]')].map((e) => e.textContent), answer: (document.querySelector('[data-yt-answer]') || {}).textContent,
      out: (document.querySelector('[data-ft-text]') || {}).textContent, checks: (document.querySelector('[data-checks]') || {}).textContent, sr: document.querySelector('.sr-only').textContent }));
    await p.screenshot({ path: outdir + '/' + tag + '_yourturn_solution.png' });
    const back = await p.$('text=← back to the worked example'); if (back) { await back.click(); await p.waitForTimeout(100); }
    // SC 2.5.8 (spacing): undersized targets' 24 CSS px circles must not meet another target or another such circle
    R[tag + '_sc258'] = await p.evaluate(() => {
      const els = [...document.querySelectorAll('[data-gate=band] input, [data-gate=band] button, [data-gate=band] a')];
      const box = els.map((e) => { const r = e.getBoundingClientRect(); return { n: e.getAttribute('aria-label') || e.textContent, x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
      const small = (b) => b.w < 24 || b.h < 24;
      const distRect = (c, b) => { const dx = Math.max(b.x - c.cx, 0, c.cx - (b.x + b.w)), dy = Math.max(b.y - c.cy, 0, c.cy - (b.y + b.h)); return Math.hypot(dx, dy); };
      const bad = [];
      for (const a of box) if (small(a)) for (const b of box) if (a !== b) {
        if (distRect(a, b) < 12 - 1e-6) bad.push(a.n + ' circle meets ' + b.n);
        if (small(b) && Math.hypot(a.cx - b.cx, a.cy - b.cy) < 24 - 1e-6) bad.push(a.n + ' circle meets circle of ' + b.n);
      }
      return { targets: box.map((b) => [b.n, +b.w.toFixed(1), +b.h.toFixed(1), +b.cx.toFixed(1), +b.cy.toFixed(1)]), fails: [...new Set(bad)] };
    });
    // Explore states
    for (const [vs, i0, r, l, name] of [[10, 3, 2, 1, 'tour'], [10, 0, 2, 1, 'I0zero'], [10, 5, 2, 1, 'Bzero'], [24, 8, 0.5, 4, 'max_p0125'], [3, 0.5, 8, 0.25, 'AT0312'], [2, 8, 10, 0.25, 'fast']]) {
      await setSlider(p, 0, vs); await setSlider(p, 1, i0); await setSlider(p, 2, r); await setSlider(p, 3, l);
      await p.waitForTimeout(80);
      R[tag + '_explore_' + name] = await p.evaluate(() => ({ rows: [...document.querySelectorAll('[data-done-row]')].map((e) => e.textContent), focus: document.querySelector('[data-focus]').textContent,
        out: document.querySelector('[data-ft-text]').textContent, checks: document.querySelector('[data-checks]').textContent, ic: (document.querySelector('[data-tape=tIC]') || {}).textContent || '(no IC source)',
        uni: [...document.querySelectorAll('[data-uni]')].map((e) => e.textContent), sr: document.querySelector('.sr-only').textContent }));
      await p.screenshot({ path: outdir + '/' + tag + '_explore_' + name + '.png' });
    }
    R[tag + '_errors'] = errs;
  }
  fs.writeFileSync(outdir + '/behave.json', JSON.stringify(R, null, 1));
  const brief = {};
  for (const k of Object.keys(R)) if (!/_beats$|_explore_/.test(k)) brief[k] = R[k];
  console.log(JSON.stringify(brief, null, 1));
  await br.close();
})();
