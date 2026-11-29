// Developer sweep for Lecture 7 · Inverse Laplace — Complex Poles v1.3.0 (developer test, not acceptance).
// Usage: node sweep.js <page.html> <out.json> [--singular-beats]
// Loads the page (file://, network blocked, speech stubbed), presses Start, pauses, steps ▶ to step 33 of 33, then sets
// every reachable (b, c) through the native input setter and an input event (one state per evaluate), and records:
// page text (visible + screen-reader), tape values, the f(t) path, overflow of the term rows / work zone / f(t) text.
// With --singular-beats it also steps the 15 states b = c + 1, and 14 extreme states, through all 33 steps (one click per evaluate).
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const B = [], C = [];
for (let v = 0.5; v <= 9 + 1e-9; v += 0.5) B.push(+v.toFixed(1));
for (let v = 1; v <= 30 + 1e-9; v += 0.5) C.push(+v.toFixed(1));
const BAD = /Infinity|NaN|undefined/;

async function setSlider(page, idx, v) {
  await page.evaluate(([idx, v]) => {
    const el = document.querySelectorAll('input[type=range]')[idx];
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, String(v));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [idx, v]);
}
const click = (page, label) => page.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), label);
const stepText = (page) => page.evaluate(() => document.querySelector('[data-step]').textContent);

async function read(page) {
  return page.evaluate(() => {
    const stage = document.getElementById('stage');
    const sr = document.querySelector('.sr-only').textContent;
    const tape = {};
    document.querySelectorAll('[data-tape]').forEach((e) => { tape[e.getAttribute('data-tape')] = e.textContent; });
    const plot = document.querySelector('[data-plot=ft]');
    const paths = plot ? [...plot.querySelectorAll('path')].map((p) => p.getAttribute('d')) : [];
    const over = [];
    const box = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
    const ft = box('[data-gate=ft]');
    if (ft) {
      document.querySelectorAll('[data-term] > span').forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > ft.right - 1 || r.left < ft.left) over.push('term:' + e.textContent); });
      const t = box('[data-ft-text]'); if (t && t.bottom > ft.bottom - 1) over.push('fttext');
      const p = box('[data-plot=ft]'); if (p && p.bottom > ft.bottom + 0.5) over.push('plot:' + (p.bottom - ft.bottom).toFixed(1));
    }
    const wk = document.querySelector('[data-gate=work]');
    if (wk) {
      const w = wk.getBoundingClientRect();
      wk.querySelectorAll('[data-done-row], [data-focus]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.bottom > w.bottom - 1 || r.right > w.right + 0.5) over.push('work:' + (e.getAttribute('data-done-row') || 'focus')); });
    }
    const band = document.querySelector('[data-gate=band]').getBoundingClientRect();
    document.querySelectorAll('[data-gate=band] *').forEach((e) => { if (!e.children.length && e.textContent) { const r = e.getBoundingClientRect(); if (r.bottom > band.bottom + 0.5) over.push('band:' + e.textContent.slice(0, 30)); } });
    return { text: stage.innerText, sr, tape, paths, over, step: document.querySelector('[data-step]').textContent,
      limit: !!document.querySelector('[data-model-limit]') };
  });
}

(async () => {
  const [file, out] = process.argv.slice(2, 4);
  const singularBeats = process.argv.includes('--singular-beats');
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); requests.push(u); return r.abort(); });
  await page.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
  await page.goto('file://' + path.resolve(file));
  await page.waitForSelector('[data-card=opening] button');
  await page.click('[data-card=opening] button');
  await page.waitForTimeout(300);
  await click(page, 'Pause');
  // step to the last derivation step
  for (let k = 0; k < 40; k++) { const t = await stepText(page); if (/^(step|line) 33 of 33$/.test(t)) break; await click(page, await page.evaluate(() => document.querySelector('button[aria-label="next step"]') ? 'next step' : 'next line')); }
  const res = { file, step: await stepText(page), states: {}, errors, requests };
  for (const b of B) for (const c of C) {
    await setSlider(page, 0, b); await setSlider(page, 1, c);
    const r = await read(page);
    res.states[b + ',' + c] = { tape: r.tape, path: r.paths[r.paths.length - 1] || '', npaths: r.paths.length, bad: BAD.test(r.text) || BAD.test(r.sr), over: r.over, step: r.step, limit: r.limit, srBad: BAD.test(r.sr), sr: r.sr, text: r.text };
  }
  if (singularBeats) {
    res.singular = {};
    const list = [];
    for (let b = 2; b <= 9; b += 0.5) list.push([b, b - 1]); // the 15 states b = c + 1
    // extreme and special states, also stepped through all 33 steps (work-zone and panel overflow at every beat)
    [[0.5, 1], [0.5, 30], [9, 30], [9, 1], [4, 13], [8.5, 18.5], [1, 3], [2, 5], [4, 4], [9, 21], [0.5, 29.5], [1, 1], [6, 9], [0.5, 4.5]].forEach((x) => list.push(x));
    for (const [b, c] of list) {
      const key = b + ',' + c;
      await setSlider(page, 0, b); await setSlider(page, 1, c);
      // back to step 1, one click per evaluate, then forward through all 33
      for (let k = 0; k < 40; k++) await click(page, 'previous step');
      const beats = [];
      for (let k = 1; k <= 33; k++) {
        const r = await read(page);
        beats.push({ step: r.step, bad: BAD.test(r.text) || BAD.test(r.sr), limit: r.limit, over: r.over });
        if (k < 33) await click(page, 'next step');
      }
      res.singular[key] = beats;
    }
  }
  fs.writeFileSync(out, JSON.stringify(res));
  console.log('done', file, 'states', Object.keys(res.states).length, 'errors', errors.length, 'requests', requests.length);
  await browser.close();
})();
