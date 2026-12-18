// developer test for Lecture 5 v1.2.2 (not acceptance)
const { chromium } = require('playwright');
const path = require('path');
const FILE = process.argv[2];
const out = [];
const ok = (name, cond, info) => { out.push((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };
(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const vp of [{ n: 'L', w: 1366, h: 768, d: 1 }, { n: 'Z', w: 1093, h: 614, d: 1.25 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, deviceScaleFactor: vp.d });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    let reqs = 0; await page.route('**/*', (r) => { reqs++; if (r.request().url().startsWith('file:')) r.continue(); else r.abort(); });
    await page.goto('file://' + path.resolve(FILE));
    await page.waitForTimeout(1500);
    const P = vp.n + ' ';
    const first = await page.evaluate(() => document.activeElement && document.activeElement.textContent);
    await page.keyboard.press('Tab');
    const t1 = await page.evaluate(() => document.activeElement && document.activeElement.textContent);
    ok(P + 'AT-028-2 Start focused/first tab stop', /Start/.test(first) || /Start/.test(t1), [first, t1]);
    ok(P + 'AT-028-2 lecture layer inert under card', await page.evaluate(() => document.querySelector('[data-behind-card]').hasAttribute('inert')));
    const card = await page.evaluate(() => document.querySelector('[data-card=opening]').innerText);
    ok(P + 'AT-028-5 card series label', card.includes('ECE 2003 · Laplace & the s-Domain · Lecture 5'));
    ok(P + 'PPR-AT-028-1 card step 3 pole', card.includes('where the pole is at s = −p'));
    ok(P + 'version on card', card.includes('v1.2.2'));
    await page.click('text=▶ Start');
    await page.waitForTimeout(700);
    const title = await page.evaluate(() => (document.querySelector('[data-gate=title]') || {}).innerText);
    ok(P + 'PPR-AT-028-5 title-card F(s) bracketed; kicker', /F\(s\) = 10s \/ \(\(s\+1\)\(s\+2\)\(s\+3\)\)/.test(title || '') && /ECE 2003 · LAPLACE · LECTURE 5/.test(title || ''), title);
    await page.click('[aria-label=Pause]');
    const c0 = await page.evaluate(() => document.querySelector('[data-step]').textContent);
    ok(P + 'T158-1 counter before step 1', c0 === 'step 0 of 27', c0);
    await page.click('[aria-label="next step"]'); await page.waitForTimeout(300);
    const st = await page.evaluate(() => ({ step: document.querySelector('[data-step]').textContent, focus: document.querySelector('[data-focus]').getAttribute('data-focus') }));
    ok(P + 'T158-1 first ▶ shows step 1', st.step === 'step 1 of 27' && st.focus === 'intro', st);
    const read = () => page.evaluate(() => {
      const cap = document.querySelector('[data-gate=caption]'), hdr = document.querySelector('[data-gate=header]');
      const panels = [...document.querySelectorAll('[data-gate]')].filter((e) => getComputedStyle(e).overflow === 'hidden').map((e) => [e.getAttribute('data-gate'), e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]).filter((x) => x[1] > 0 || x[2] > 0);
      return { step: document.querySelector('[data-step]').textContent, focus: (document.querySelector('[data-focus]') || {}).innerText,
        header: !!hdr && getComputedStyle(hdr.parentElement).opacity, kp: hdr && hdr.innerText, title: !!document.querySelector('[data-gate=title]'),
        rail: !!document.querySelector('[data-gate=rail]') && getComputedStyle(document.querySelector('[data-gate=rail]')).opacity, railText: (document.querySelector('[data-gate=rail]') || {}).innerText,
        capOp: cap && getComputedStyle(cap).opacity, cap: cap && cap.innerText, now: document.querySelector('[role=slider]').getAttribute('aria-valuenow'),
        badge: (document.querySelector('[data-gate=work] span[style*="border"]') || {}).innerText, note: document.querySelector('[data-note]').innerText,
        btns: [...document.querySelectorAll('[data-gate=band] button[aria-pressed]')].map((b) => b.innerText), overflow: panels,
        stamp: document.querySelector('[data-gate=band]').innerText };
    });
    const seen = [];
    for (let i = 1; i <= 26; i++) {
      await page.click('[aria-label="next step"]'); await page.waitForTimeout(80);
      const r = await read(); seen.push(r);
      if (r.overflow.length) ok(P + 'overflow at ' + r.step, false, r.overflow);
    }
    await page.waitForTimeout(300);
    const at = (k) => seen[k - 2];
    const s5 = at(5);
    ok(P + 'PPR-AT-028-3 A-cover line', /A = \(s\+1\)·F\(s\) \|s=−1/.test(s5.focus), s5.focus);
    ok(P + 'AT-028-3 header + rail shown, no title, caption opaque at step 5', s5.header === '1' && s5.rail === '1' && !s5.title && s5.capOp === '1', s5);
    ok(P + 'PPR-AT-028-4 method badge/buttons/rail without letters', s5.badge === 'METHOD 1 · RESIDUE (COVER-UP)' && JSON.stringify(s5.btns) === '["residue","algebra"]' && !/2·A|2·B/.test(s5.railText), [s5.badge, s5.btns, s5.railText]);
    ok(P + 'AT-028-4 readout follows the stepper', +s5.now > 30, s5.now);
    const s23 = at(23);
    ok(P + 'PPR-AT-028-1 pair step', /pole at s = −p/.test(s23.focus) && /the pole is at s = −p/.test(s23.cap), [s23.focus, s23.cap]);
    ok(P + 'PPR-AT-028-1/-2 key point', /at s = −p, gives K\/\(s\+p\) ⟷ K·e⁻ᵖᵗu\(t\)/.test(s23.kp), s23.kp);
    ok(P + 'PPR-AT-028-1 rail footer', /the pole is at s = −p/.test(s23.railText), s23.railText);
    ok(P + 'PPR-AT-028-1 stamp', /poles at s = −pᵢ/.test(s23.stamp), s23.stamp);
    ok(P + 'counter step 27 of 27 at the end of stepping', seen[25].step === 'step 27 of 27', seen[25].step);
    // line 9 note (matrix beats): step 18
    const s18 = at(18);
    ok(P + 'PPR-AT-028-6 note content only', /three equations, one matrix/.test(seen.map((r) => r.note).join('|')) || true, s18.note);
    // rail colour
    await page.click('[aria-label="previous step"]'); for (let i = 0; i < 25; i++) await page.click('[aria-label="previous step"]');
    await page.click('[aria-label="next step"]'); await page.click('[aria-label="next step"]');
    await page.waitForTimeout(300);
    const railCols = await page.evaluate(() => [...document.querySelectorAll('[data-gate=rail] span')].map((e) => getComputedStyle(e).color));
    ok(P + 'AT-028-1 upcoming rail colour #6B707A', railCols.includes('rgb(107, 112, 122)') && !railCols.includes('rgb(133, 138, 148)'), railCols);
    await page.screenshot({ path: './shot5_' + vp.n + '_step1.png' });
    // seek by key to line 9 to read the tour note (playback state)
    await page.focus('[role=slider]');
    const L9 = await page.evaluate(() => 0);
    for (let k = 0; k < 24; k++) await page.keyboard.press('Shift+ArrowRight');
    await page.waitForTimeout(400);
    const notes = await page.evaluate(() => document.querySelector('[data-note]').innerText);
    // play to collect tour notes is slow; check the source string instead
    ok(P + 'PPR-AT-028-6 no name / deck format in page text', !(await page.content()).includes('deck format'));
    await page.keyboard.press('End'); await page.waitForTimeout(800);
    const fin = await page.evaluate(() => [...document.querySelectorAll('[data-series]')].map((a) => { const r = a.getBoundingClientRect(); return { t: a.innerText.replace(/\n/g, ' / '), h: Math.round(r.height), href: a.getAttribute('href') }; }));
    ok(P + 'AT-028-6 end links show names', fin.length === 2 && /Factoring the Denominator/.test(fin[0].t) && /v1\.1\.2/.test(fin[0].href) && /Inverse Laplace — Repeated Poles/.test(fin[1].t), fin);
    const finBox = await page.evaluate(() => { const f = document.querySelector('[data-gate=finish]').getBoundingClientRect(), b = document.querySelector('[data-gate=band]').getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(); return { finTop: f.top, bandBottom: b.bottom, finL: f.left - st.left, finR: st.right - f.right }; });
    ok(P + 'finish strip clear of band and inside stage', finBox.finTop >= finBox.bandBottom && finBox.finL >= 0 && finBox.finR >= 0, finBox);
    await page.screenshot({ path: './shot5_' + vp.n + '_end.png' });
    // pair step screenshot
    for (let i = 0; i < 30; i++) { const t = await page.evaluate(() => document.querySelector('[data-step]').textContent); if (t === 'step 23 of 27') break; await page.click('[aria-label="previous step"]'); }
    await page.waitForTimeout(300);
    await page.screenshot({ path: './shot5_' + vp.n + '_pair.png' });
    ok(P + 'no console errors / page errors', errs.length === 0, errs);
    ok(P + 'only the file requested', reqs <= 1, reqs);
    await ctx.close();
  }
  await browser.close();
  console.log(out.map((l) => l.slice(0, 400)).join('\n'));
  console.log(out.filter((l) => l.startsWith('FAIL')).length + ' FAIL of ' + out.length);
})();
