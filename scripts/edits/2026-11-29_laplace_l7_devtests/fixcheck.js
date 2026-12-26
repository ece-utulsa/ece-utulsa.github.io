// Developer checks of the v1.3.1 fix list for Lecture 7 · Inverse Laplace — Complex Poles (developer test, not acceptance).
// Usage: node fixcheck.js <page.html> [outdir]
// L 1366×768, W 1920×1080, T 1024×768, Z 1093×614 @1.25 (125 % zoom). Network blocked, media play stubbed.
// Items: DEFECT-L7-T-001, T-002 + PPR-AT-030-12, PPR-AT-030-13, PPR-AT-030-14, VIS-L7-001, VIS-L7-002, VIS-L7-004.
const { chromium } = require('playwright');
const path = require('path');

const VPS = { L: [1366, 768, 1], W: [1920, 1080, 1], T: [1024, 768, 1], Z: [1093, 614, 1.25] };
const click = (p, l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l).then(() => p.waitForTimeout(40));
const setSlider = (p, i, v) => p.evaluate(([i, v]) => { const el = document.querySelectorAll('input[type=range]')[i];
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); }, [i, v]).then(() => p.waitForTimeout(60));
const step = (p) => p.evaluate(() => document.querySelector('[data-step]').textContent);
const tape = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-tape]')].map((e) => [e.getAttribute('data-tape'), e.textContent])));
const txt = (p, sel) => p.evaluate((sel) => { const e = document.querySelector(sel); return e ? e.textContent : null; }, sel);
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) pass++; else fail++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok ? '' : '  — ' + JSON.stringify(info))); }

async function open(br, tag, file) {
  const [w, h, dsf] = VPS[tag];
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
  const p = await ctx.newPage(), errs = [], reqs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); reqs.push(u); return r.abort(); });
  await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
  await p.goto('file://' + path.resolve(file));
  await p.waitForSelector('[data-card=opening] button');
  await p.click('[data-card=opening] button'); await p.waitForTimeout(300);
  await click(p, 'Pause');
  return { ctx, p, errs, reqs };
}
// to step n (1-based) by ◀ / ▶ one click at a time
async function goStep(p, n) {
  for (let k = 0; k < 40; k++) { const s = +(await step(p)).match(/step (\d+)/)[1]; if (s === n) return; await click(p, s < n ? 'next step' : 'previous step'); }
}

(async () => {
  const [file, outdir] = process.argv.slice(2);
  const br = await chromium.launch();
  { const { ctx, p, errs, reqs } = await open(br, 'L', file);
    // DEFECT-L7-T-001: ◀ at step 0 stays at step 0
    const s0 = await step(p); await click(p, 'previous step'); const s1 = await step(p); await click(p, 'previous step'); const s2 = await step(p);
    check('T-001: ◀ at "step 0 of 33" stays at step 0 (twice)', s0 === 'step 0 of 33' && s1 === s0 && s2 === s0, [s0, s1, s2]);
    await click(p, 'next step'); check('T-001: ▶ from step 0 still gives step 1', (await step(p)) === 'step 1 of 33', await step(p));
    // DEFECT-L7-T-002: singular states, every slot "–" at every step from 4 (no "?")
    for (const [b, c] of [[2, 1], [5, 4], [9, 8]]) {
      await setSlider(p, 0, b); await setSlider(p, 1, c); await goStep(p, 4);
      const bad = [];
      for (let k = 4; k <= 33; k++) { const t = await tape(p); if (Object.values(t).some((v) => v !== '–')) bad.push([k, t]); if (k < 33) await click(p, 'next step'); }
      check('T-002: b = ' + b + ', c = ' + c + ' (singular): all seven tape slots "–" at steps 4–33', bad.length === 0, bad.slice(0, 2)); }
    // PPR-AT-030-12: real non-singular states, α β A₁ B₁ read "–" from step 4; A B C "?" until spoken, then values
    for (const [b, c] of [[4, 2], [4, 4], [6, 9], [9, 15]]) {
      await setSlider(p, 0, b); await setSlider(p, 1, c); await goStep(p, 4);
      const bad = [];
      for (let k = 4; k <= 33; k++) { const t = await tape(p);
        if (['α', 'β', 'A₁', 'B₁'].some((q) => t[q] !== '–') || ['A', 'B', 'C'].some((q) => t[q] === '–')) bad.push([k, t]);
        if (k < 33) await click(p, 'next step'); }
      const t33 = await tape(p);
      check('PPR-AT-030-12: b = ' + b + ', c = ' + c + ' (Δ ≥ 0): α, β, A₁, B₁ "–" at steps 4–33; A, B, C never "–" and valued at 33', bad.length === 0 && ['A', 'B', 'C'].every((q) => /^[−-]?\d/.test(t33[q])), [bad.slice(0, 2), t33]); }
    // complex state: the tape is unchanged in kind (slots "?" before their landing step, values at 33)
    await setSlider(p, 0, 4); await setSlider(p, 1, 13); await goStep(p, 4);
    const t4 = await tape(p); await goStep(p, 33); const t33 = await tape(p);
    check('R4 kept: (4, 13) complex: all slots "?" at step 4, values at 33 (A 6, B −6, C −18, α 2, β 3, A₁ −6, B₁ −2)',
      Object.values(t4).every((v) => v === '?') && JSON.stringify(Object.values(t33).map((v) => v.replace('-', '−'))) === JSON.stringify(['6', '−6', '−18', '2', '3', '−6', '−2']), [t4, t33]);
    // PPR-AT-030-13: Δ ≥ 0 at step 3: the focus line is the Lecture 4 fork; Explore caption names no α, β
    for (const [b, c, want] of [[2, 1, 'Δ = 0'], [9, 8, '> 0'], [4, 2, '> 0'], [4, 4, 'Δ = 0']]) {
      await setSlider(p, 0, b); await setSlider(p, 1, c); await goStep(p, 3);
      const f = await txt(p, '[data-focus]'), cap = await txt(p, '[data-gate=caption]');
      check('PPR-AT-030-13: b = ' + b + ', c = ' + c + ' step 3: focus states the Lecture 4 fork (' + want + '); caption promises no α, β',
        /Lecture 4/.test(f) && f.includes(want) && !/keep the quadratic whole|complete the square/.test(f) && !/α and β follow/.test(cap) && /real roots/.test(cap), [f, cap]); }
    await setSlider(p, 0, 4); await setSlider(p, 1, 13); await goStep(p, 3);
    check('PPR-AT-030-13: complex (4, 13) step 3 unchanged: "keep the quadratic whole → complete the square"', /keep the quadratic whole → complete the square/.test(await txt(p, '[data-focus]')), await txt(p, '[data-focus]'));
    await setSlider(p, 0, 5); await setSlider(p, 1, 13);
    check('PPR-AT-030-13: complex Explore caption still "α and β follow the completed square"', /α and β follow the completed square/.test(await txt(p, '[data-gate=caption]')), await txt(p, '[data-gate=caption]'));
    // PPR-AT-030-14 + VIS-L7-004 + VIS-L7-002: singular wording
    await setSlider(p, 0, 2); await setSlider(p, 1, 1); await goStep(p, 33);
    const ft = await txt(p, '[data-ft-text]'), sr = await txt(p, '.sr-only'), real = await txt(p, '[data-real-note]'), lim = await txt(p, '[data-model-limit]');
    const words = (s) => s.trim().split(/\s+/).length;
    check('PPR-AT-030-14: singular f(t) panel and SR text say "no A, B, C of this form"', /no A, B, C of this form/.test(ft) && /no A, B and C of this form/.test(sr), [ft, sr]);
    check('VIS-L7-004: the warning in full once (work zone); f(t) panel and through-line short pointers (≤ 12 words each)', words(ft) <= 12 && words(real) <= 12 && /Lecture\s6/.test(ft) && /Lecture\s6/.test(real) && /does not exist/.test(lim), [words(ft), words(real), ft, real]);
    check('VIS-L7-002: "s = −1" joined by no-break spaces in the flag head', lim.includes('s\u00a0=\u00a0−1'), lim);
    check('no console errors, no network (L)', errs.length === 0 && reqs.length === 0, [errs, reqs]);
    await ctx.close(); }
  // VIS-L7-001 and VIS-L7-002 (Your turn) at four viewports
  for (const tag of ['L', 'W', 'T', 'Z']) {
    const { ctx, p, errs } = await open(br, tag, file);
    // Seek End (the student path): the Your-turn card opens; Show solution
    await p.focus('[role=slider][aria-label="Seek, seconds"]'); await p.keyboard.press('End'); await p.waitForTimeout(250);
    await p.evaluate(() => { const b = [...document.querySelectorAll('[data-card=yourturn] button')].find((x) => x.textContent === 'Show solution'); if (b) b.click(); }); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const card = document.querySelector('[data-card=yourturn]'); if (!card) return null;
      const cr = card.getBoundingClientRect(), sol = card.querySelector('[data-solution]'), ans = card.querySelector('[data-yt-answer]');
      const cut = [...card.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.trim()).map((e) => e.getBoundingClientRect()).filter((b) => b.bottom > cr.bottom - 2 + 0.5 || b.right > cr.right + 0.5);
      const lh = parseFloat(getComputedStyle(ans).lineHeight) || parseFloat(getComputedStyle(ans).fontSize) * 1.3;
      const sq = [...sol.querySelectorAll('span')].find((e) => /poles at/.test(e.textContent));
      // the equation "s = −1 ± j3" as a text range: one line box
      let sqLines = null;
      if (sq) { const w = document.createTreeWalker(sq, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf('s = −1'); if (i >= 0) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, n.textContent.length); sqLines = new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size; break; } } }
      return { cut: cut.length, ansLines: Math.round(ans.getBoundingClientRect().height / lh), ansFit: ans.getBoundingClientRect().right <= cr.right, sqLines };
    });
    check('VIS-L7-001 / -002 (' + tag + '): Your-turn solution: no text cut by the card; answer on one line inside the card; "s = −1 ± j3" on one line',
      r && r.cut === 0 && r.ansLines === 1 && r.ansFit && r.sqLines === 1, r);
    if (outdir) await p.screenshot({ path: outdir + '/yt-solution_' + tag + '.png' });
    // singular flag head: "s = −1" on one line
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /back to the worked example/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(100);
    await setSlider(p, 0, 2); await setSlider(p, 1, 1); await goStep(p, 12);
    const one = await p.evaluate(() => { const e = document.querySelector('[data-model-limit] span'); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const i = n.textContent.indexOf('s = −1'); if (i >= 0) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 6); return new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size; } } return null; });
    check('VIS-L7-002 (' + tag + '): singular flag head keeps "s = −1" on one line', one === 1, one);
    if (outdir) await p.screenshot({ path: outdir + '/singular-step12_' + tag + '.png' });
    check('no console errors (' + tag + ')', errs.length === 0, errs);
    await ctx.close(); }
  await br.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
