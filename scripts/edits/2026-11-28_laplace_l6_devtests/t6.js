// developer test for Lecture 6 v1.2.2 (not acceptance). Usage: node t6.js <path to html> [shot dir]
const { chromium } = require('playwright');
const path = require('path');
const FILE = process.argv[2], SHOTS = process.argv[3] || '.';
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
    ok(P + 'AT-029-2 Start focused / Tab stays on Start', /Start/.test(first) && /Start/.test(t1), [first, t1]);
    ok(P + 'AT-029-2 lecture layer inert under card', await page.evaluate(() => document.querySelector('[data-behind-card]').hasAttribute('inert')));
    const card = await page.evaluate(() => document.querySelector('[data-card=opening]').innerText);
    ok(P + 'AT-029-5 card series label', card.includes('ECE 2003 · Laplace & the s-Domain · Lecture 6'));
    ok(P + 'PPR-AT-029-1 card step 3 pole', card.includes('where the pole is at s = −p') && card.includes('p = 1 for the repeated pole at s = −1, p = 3 for s = −3'));
    ok(P + 'version on card', card.includes('v1.2.2'));
    await page.click('text=▶ Start');
    await page.waitForTimeout(700);
    ok(P + 'layer not inert after Start', !(await page.evaluate(() => document.querySelector('[data-behind-card]').hasAttribute('inert'))));
    const title = await page.evaluate(() => (document.querySelector('[data-gate=title]') || {}).innerText);
    ok(P + 'PPR-AT-029-7 title-card brackets; kicker', (title || '').includes('F(s) = (s³+2s+6) / [s(s+1)²(s+3)]') && /ECE 2003 · LAPLACE · LECTURE 6/.test(title || ''), title);
    await page.click('[aria-label=Pause]');
    const c0 = await page.evaluate(() => document.querySelector('[data-step]').textContent);
    ok(P + 'T158-1 counter before step 1', c0 === 'step 0 of 36', c0);
    await page.click('[aria-label="next step"]'); await page.waitForTimeout(300);
    const read = () => page.evaluate(() => {
      const cap = document.querySelector('[data-gate=caption]'), hdr = document.querySelector('[data-gate=header]');
      const panels = [...document.querySelectorAll('[data-gate]')].filter((e) => getComputedStyle(e).overflow === 'hidden').map((e) => [e.getAttribute('data-gate'), e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]).filter((x) => x[1] > 0 || x[2] > 0);
      const work = document.querySelector('[data-gate=work]');
      const wide = [];
      if (work) { const wr = work.getBoundingClientRect(); [...work.querySelectorAll('[data-done-row], [data-focus] > span')].forEach((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const rr = rg.getBoundingClientRect(); if (rr.right > wr.right - 2 || rr.bottom > wr.bottom - 2) wide.push([e.getAttribute('data-done-row') || 'focus', Math.round(rr.right - wr.right), Math.round(rr.bottom - wr.bottom)]); }); }
      const bandLine = [...document.querySelectorAll('[data-gate=band] div')].find((d) => /residue: d\/ds/.test(d.textContent) && d.children.length === 0);
      let bandOver = null; if (bandLine) { const rg = document.createRange(); rg.selectNodeContents(bandLine); bandOver = Math.round(rg.getBoundingClientRect().right - bandLine.parentElement.getBoundingClientRect().right); }
      const rail = document.querySelector('[data-gate=rail]');
      const fc = document.querySelector('[data-focus]');
      return { step: document.querySelector('[data-step]').textContent, focusId: fc ? fc.getAttribute('data-focus') : '', focus: fc ? fc.innerText : '',
        rows: [...document.querySelectorAll('[data-done-row]')].map((e) => e.getAttribute('data-done-row') + ': ' + e.innerText),
        header: !!hdr && getComputedStyle(hdr.parentElement).opacity, kp: hdr && hdr.innerText, title: !!document.querySelector('[data-gate=title]'),
        rail: !!rail && getComputedStyle(rail).opacity, railText: (rail || {}).innerText || '', railOver: rail ? rail.scrollHeight - rail.clientHeight : 0,
        capOp: cap && getComputedStyle(cap).opacity, cap: cap && cap.innerText, now: document.querySelector('[role=slider]').getAttribute('aria-valuenow'),
        badge: (document.querySelector('[data-gate=work] span[style*="border"]') || {}).innerText, note: document.querySelector('[data-note]').innerText,
        btns: [...document.querySelectorAll('[data-gate=band] button[aria-pressed]')].map((b) => b.innerText), overflow: panels, wide, bandOver,
        band: document.querySelector('[data-gate=band]').innerText, tape: (document.querySelector('[data-gate=tape]') || {}).innerText || '',
        through: (document.querySelector('[data-through]') || {}).innerText || '' };
    });
    const seen = [await read()];
    ok(P + 'T158-1 first ▶ shows step 1', seen[0].step === 'step 1 of 36' && seen[0].focusId === 'intro', [seen[0].step, seen[0].focusId]);
    for (let i = 2; i <= 36; i++) {
      await page.click('[aria-label="next step"]'); await page.waitForTimeout(80);
      const r = await read(); seen.push(r);
      if (r.overflow.length) ok(P + 'panel overflow at ' + r.step, false, r.overflow);
      if (r.wide.length) ok(P + 'work text past panel at ' + r.step, false, r.wide);
      if (r.railOver > 0) ok(P + 'rail overflow at ' + r.step, false, r.railOver);
      if (r.bandOver !== null && r.bandOver > 0) ok(P + 'band method line past column at ' + r.step, false, r.bandOver);
    }
    await page.waitForTimeout(300);
    const at = (k) => seen[k - 1];
    ok(P + 'counter step 36 of 36 at the end', at(36).step === 'step 36 of 36', at(36).step);
    const s5 = at(5);
    ok(P + 'AT-029-3 header + rail shown, no title, caption opaque at step 5', s5.header === '1' && s5.rail === '1' && !s5.title && s5.capOp === '1', [s5.header, s5.rail, s5.title, s5.capOp]);
    ok(P + 'AT-029-4 readout follows the stepper', +s5.now > 30, s5.now);
    ok(P + 'PPR-AT-029-6 badge / buttons / rail / band without letters', s5.badge === 'METHOD 1 · RESIDUE + DERIVATIVE' && JSON.stringify(s5.btns) === '["residue","algebra"]' && !/2·A|2·B/.test(s5.railText) && /residue: d\/ds · algebra: a 4×4 matrix/.test(s5.band) && !/A: one derivative/.test(s5.band), [s5.badge, s5.btns, s5.band]);
    ok(P + 'PPR-AT-029-1 tape sub-labels all by factor', /\(s\+1\)²/.test(s5.tape) && /\(s\+3\)/.test(s5.tape) && !/pole/.test(s5.tape), s5.tape);
    ok(P + 'PPR-AT-029-1/-5 key point', /A pole at s = −p repeated N times needs N terms; K\/\(s\+p\)² ⟷ K·t·e⁻ᵖᵗu\(t\)/.test(s5.kp), s5.kp);
    const rt = s5.railText.replace(/\n/g, ' ');
    ok(P + 'PPR-AT-029-1/-3 rail footer', /K\/\(s\+p\)ᵏ ⟺ \(K\/\(k−1\)!\) tᵏ⁻¹e⁻ᵖᵗ/.test(rt) && /k = the power on this term; the pole is at s = −p: p = 1 for s = −1, p = 3 for s = −3/.test(rt), s5.railText);
    const s9 = at(9);
    ok(P + 'PPR-AT-029-4 catch focus + caption', s9.focusId === 'catch' && /×\(s\+1\) leaves B\/\(s\+1\): ∞ at s = −1/.test(s9.focus) && /isolates B, not C/.test(s9.focus) && /alone leaves B\/\(s\+1\), infinite at s = −1/.test(s9.cap), [s9.focus, s9.cap]);
    ok(P + 'PPR-AT-029-4 catch done row', at(12).rows.some((r) => /×\(s\+1\) leaves B\/\(s\+1\)/.test(r)), at(12).rows);
    const ruleRe = /^rule: general rule: the coefficient over \(s\+p\)ᴺ⁻ᴹ is \(1\/M!\)·dᴹ\/dsᴹ\[\(s\+p\)ᴺF\(s\)\] \|s=−p — here N = 2, M = 1 gives C/;
    const ruleOn = [11, 12, 13, 14, 15, 16].every((k) => at(k).rows.some((r) => ruleRe.test(r.replace(/\n/g, ' '))));
    const ruleOff = [10, 17, 29, 36].every((k) => !at(k).rows.some((r) => /^rule:/.test(r)));
    ok(P + 'PPR-AT-029-2 general rule on the derivative beats (11-16) only', ruleOn && ruleOff, at(16).rows);
    const s29 = at(29);
    ok(P + 'PPR-AT-029-1 pair step', s29.focusId === 'pair1' && /pole at s = −p/.test(s29.focus) && /pole at s = −p \(p = 3 for s = −3\)/.test(s29.cap), [s29.focus, s29.cap]);
    const s35 = at(35);
    ok(P + 'PPR-AT-029-8 through-line scope', /when the repeated pole is the circuit’s own \(characteristic-equation\) root/.test(s35.through) && /when the pole is the circuit’s own root/.test(s35.cap), [s35.through, s35.cap]);
    const bad = seen.slice(2).filter((r) => !(r.header === '1' && r.rail === '1' && !r.title && r.capOp === '1')).map((r) => [r.step, r.header, r.rail, r.title, r.capOp]);
    ok(P + 'AT-029-3 header/rail/caption at every step 3..36, no title', bad.length === 0, bad);
    ok(P + 'AT-029-3 step 1-2 (line 1): header, no title, caption', [1, 2].every((k) => at(k).header === '1' && !at(k).title && at(k).capOp === '1'), [at(1), at(2)].map((r) => [r.header, r.title, r.capOp]));
    await page.screenshot({ path: path.join(SHOTS, 'shot6_' + vp.n + '_step36.png') });
    for (let i = 0; i < 33; i++) await page.click('[aria-label="previous step"]');
    await page.waitForTimeout(300);
    const railCols = await page.evaluate(() => [...document.querySelectorAll('[data-gate=rail] span')].map((e) => getComputedStyle(e).color));
    ok(P + 'AT-029-1 upcoming rail colour #6B707A', railCols.includes('rgb(107, 112, 122)') && !railCols.includes('rgb(133, 138, 148)'), [...new Set(railCols)]);
    await page.screenshot({ path: path.join(SHOTS, 'shot6_' + vp.n + '_step3.png') });
    for (let i = 0; i < 6; i++) await page.click('[aria-label="next step"]');
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(SHOTS, 'shot6_' + vp.n + '_step9.png') });
    for (let i = 0; i < 7; i++) await page.click('[aria-label="next step"]');
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(SHOTS, 'shot6_' + vp.n + '_step16.png') });
    await page.focus('[role=slider]');
    await page.keyboard.press('End'); await page.waitForTimeout(900);
    const fin = await page.evaluate(() => [...document.querySelectorAll('[data-series]')].map((a) => ({ t: a.innerText.replace(/\n/g, ' / '), aria: a.getAttribute('aria-label'), href: a.getAttribute('href') })));
    ok(P + 'AT-029-6 end links show names', fin.length === 2 && /Inverse Laplace — Simple Poles/.test(fin[0].t) && /Inverse Laplace — Complex Poles/.test(fin[1].t) && fin.every((f) => f.aria), fin);
    const finBox = await page.evaluate(() => { const f = document.querySelector('[data-gate=finish]').getBoundingClientRect(), b = document.querySelector('[data-gate=band]').getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(); return { finTop: f.top, bandBottom: b.bottom, finL: f.left - st.left, finR: st.right - f.right }; });
    ok(P + 'finish strip clear of band and inside stage', finBox.finTop >= finBox.bandBottom && finBox.finL >= 0 && finBox.finR >= 0, finBox);
    await page.screenshot({ path: path.join(SHOTS, 'shot6_' + vp.n + '_end.png') });
    const txt = await page.evaluate(() => document.body.innerText);
    ok(P + 'no method letters in page text', !/A · residue|METHOD A|METHOD B|B · algebra/.test(txt));
    ok(P + 'no console errors / page errors', errs.length === 0, errs);
    ok(P + 'only the file requested', reqs <= 1, reqs);
    await ctx.close();
  }
  await browser.close();
  console.log(out.map((l) => l.slice(0, 500)).join('\n'));
  console.log(out.filter((l) => l.startsWith('FAIL')).length + ' FAIL of ' + out.length);
})();
