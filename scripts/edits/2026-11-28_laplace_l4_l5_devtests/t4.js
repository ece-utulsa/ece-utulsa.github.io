// developer test for Lecture 4 v1.1.2 (not acceptance)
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
    // tab order: first Tab stop is Start
    const first = await page.evaluate(() => document.activeElement && document.activeElement.textContent);
    await page.keyboard.press('Tab');
    const t1 = await page.evaluate(() => document.activeElement && document.activeElement.textContent);
    ok(P + 'AT-027-2 Start focused/first tab stop', /Start/.test(first) || /Start/.test(t1), [first, t1]);
    const behindFocusable = await page.evaluate(() => { const w = document.querySelector('[data-behind-card]'); return w && w.hasAttribute('inert'); });
    ok(P + 'AT-027-2 lecture layer inert under card', behindFocusable);
    // series label
    const card = await page.evaluate(() => document.querySelector('[data-card=opening]').innerText);
    ok(P + 'AT-027-6 card series label', card.includes('ECE 2003 · Laplace & the s-Domain · Lecture 4'));
    ok(P + 'version on card', card.includes('v1.1.2'));
    // Start, then pause quickly (before step 1)
    await page.click('text=▶ Start');
    await page.waitForTimeout(600);
    await page.click('[aria-label=Pause]');
    const c0 = await page.evaluate(() => document.querySelector('[data-step]').textContent);
    ok(P + 'T158-1 counter before step 1', c0 === 'step 0 of 29', c0);
    await page.click('[aria-label="next step"]');
    await page.waitForTimeout(300);
    const st = await page.evaluate(() => ({ step: document.querySelector('[data-step]').textContent, focus: document.querySelector('[data-focus]') && document.querySelector('[data-focus]').getAttribute('data-focus') }));
    ok(P + 'T158-1 first ▶ shows step 1', st.step === 'step 1 of 29' && st.focus === 'intro', st);
    // step 16 times more
    for (let i = 0; i < 15; i++) await page.click('[aria-label="next step"]');
    await page.waitForTimeout(400);
    const s16 = await page.evaluate(() => {
      const cap = document.querySelector('[data-gate=caption]');
      const hdr = document.querySelector('[data-gate=header]');
      const title = document.querySelector('[data-gate=title]');
      const slider = document.querySelector('[role=slider]');
      return { step: document.querySelector('[data-step]').textContent, header: !!hdr && getComputedStyle(hdr.parentElement).opacity, title: !!title,
        capOp: cap && getComputedStyle(cap).opacity, now: slider.getAttribute('aria-valuenow'), focus: document.querySelector('[data-focus]').getAttribute('data-focus'),
        slots: [...document.querySelectorAll('[data-slot]')].map((e) => e.getAttribute('data-slot')) };
    });
    ok(P + 'AT-027-3 header shown, no title, caption opaque while stepping', s16.header === '1' && !s16.title && s16.capOp === '1', s16);
    ok(P + 'AT-027-5 counter step 16 of 29 and readout follows', s16.step === 'step 16 of 29' && +s16.now > 30, s16);
    ok(P + 'PPR-AT-028-1 pole slots are s₁ (no p)', s16.slots.includes('s₁') && !s16.slots.some((k) => /^p/.test(k)), s16.slots);
    // rail upcoming colour
    const railCols = await page.evaluate(() => [...document.querySelectorAll('[data-gate=rail] span')].map((e) => getComputedStyle(e).color));
    ok(P + 'AT-027-1 upcoming rail colour #6B707A', railCols.includes('rgb(107, 112, 122)') && !railCols.includes('rgb(133, 138, 148)'));
    // monic line
    const monic = await page.evaluate(() => document.querySelector('[data-monic]') && document.querySelector('[data-monic]').textContent);
    ok(P + 'PPR-AT-027-2 monic line', monic && monic.includes('if a ≠ 1, divide D(s) by a first'), monic);
    // explore states
    const setRange = async (label, v) => page.evaluate(([label, v]) => {
      const el = document.querySelector('input[aria-label="quadratic coefficient ' + label + '"]');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(el, String(v));
      el.dispatchEvent(new Event('input', { bubbles: true })); }, [label, v]);
    const readState = () => page.evaluate(() => {
      const ro = document.querySelector('[data-readout]');
      const panel = document.querySelector('[data-gate=ft]');
      const work = document.querySelector('[data-gate=work]');
      return { readout: ro && ro.innerText.replace(/\n/g, ' | '), rhyme: (document.querySelector('[data-rhyme]') || {}).innerText,
        scope: (document.querySelector('[data-rhyme-scope]') || {}).innerText, nop: (document.querySelector('[data-no-passive]') || {}).innerText,
        underl: [...document.querySelectorAll('[data-rhyme] span')].filter((e) => getComputedStyle(e).textDecorationLine === 'underline').map((e) => e.innerText),
        slotsubs: [...document.querySelectorAll('[data-slot]')].map((e) => e.innerText.replace(/\n/g, '/')),
        ds: document.querySelector('[data-ds]').textContent, work: work.innerText.replace(/\n/g, ' | '), step: document.querySelector('[data-step]').textContent,
        ovf: panel.scrollHeight - panel.clientHeight, workOvf: work.scrollHeight - work.clientHeight,
        bandOvf: (() => { const b = document.querySelector('[data-gate=band]'); return b.scrollHeight - b.clientHeight; })(),
        roOvf: (() => { const b = document.querySelector('[data-readout]'); if (!b) return 0; const p = document.querySelector('[data-gate=band]').getBoundingClientRect(); return Math.max(...[...b.querySelectorAll('span')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().right - (p.right - 16 * p.width / 1240)); })); })(),
        cap: (document.querySelector('[data-gate=caption]') || {}).innerText, capOp: (() => { const c = document.querySelector('[data-gate=caption]'); return c && getComputedStyle(c).opacity; })(),
        header: !!document.querySelector('[data-gate=header]') };
    });
    await setRange('b', -2); await setRange('c', 5); await page.waitForTimeout(200);
    let e = await readState();
    await page.screenshot({ path: './shot4_' + vp.n + '_explore_nopassive.png' });
    ok(P + 'PPR-AT-027-1 b=-2 c=5: no passive RLC in readout', /passive RLC \| none/.test(e.readout) && !/underdamped/.test(e.readout), e.readout);
    ok(P + 'PPR-AT-027-1 b=-2 c=5: rhyme panel no case marked, no-passive line', e.underl.length === 0 && /no passive RLC \(b ≤ 0 or c ≤ 0\)/.test(e.nop || ''), [e.underl, e.nop]);
    ok(P + 'PPR-AT-027-1 b=-2: α not called decay', !e.slotsubs.some((t) => /decay/.test(t)), e.slotsubs);
    ok(P + 'AT-027-5 counter reads Explore', e.step === 'Explore', e.step);
    ok(P + 'route panel no overflow (b=-2,c=5)', e.ovf <= 0, e.ovf);
    ok(P + 'band/readout fit (b=-2,c=5)', e.bandOvf <= 0 && e.roOvf <= 0, [e.bandOvf, e.roOvf]);
    ok(P + 'AT-027-3 caption held in Explore', e.capOp === '1' && e.header, [e.capOp, e.header]);
    await setRange('b', 3); await setRange('c', -4); await page.waitForTimeout(200);
    e = await readState();
    ok(P + 'PPR-AT-027-1 b=3 c=-4: no overdamped label', /passive RLC \| none/.test(e.readout) && e.underl.length === 0, [e.readout, e.underl]);
    await setRange('b', 0); await setRange('c', 4); await page.waitForTimeout(200);
    e = await readState();
    ok(P + 'AT-027-7 b=0: D(s) = s² + 4, no 0s', e.ds === 's² + 4' && !/ 0s| \+ 0\b/.test(e.work), [e.ds, e.work]);
    ok(P + 'AT-027-7 b=0: perfect-square row', /already a perfect square plus a constant/.test(e.work), e.work);
    await setRange('b', 3); await setRange('c', 0); await page.waitForTimeout(200);
    e = await readState();
    ok(P + 'AT-027-7 c=0: D(s) = s² + 3s', e.ds === 's² + 3s', e.ds);
    await setRange('b', 0); await setRange('c', 0); await page.waitForTimeout(200);
    e = await readState(); ok(P + 'AT-027-7 b=c=0: D(s) = s²', e.ds === 's²', e.ds);
    await setRange('b', 4); await setRange('c', 13); await page.waitForTimeout(200);
    e = await readState();
    ok(P + 'passive b=4 c=13: underdamped marked, scope shown', /underdamped/.test(e.readout) && e.underl.length === 1 && /underdamped/.test(e.underl[0]) && /characteristic polynomial/.test(e.scope || '') && !e.nop, [e.readout, e.underl, e.scope]);
    ok(P + 'PPR-AT-027-3 "two distinct real roots ↔ overdamped"', /two distinct real roots ↔ overdamped/.test(e.rhyme || ''), e.rhyme);
    ok(P + 'route panel no overflow (b=4,c=13)', e.ovf <= 0, e.ovf);
    await page.screenshot({ path: './shot4_' + vp.n + '_explore_passive.png' });
    for (const [b, c] of [[12, 40], [-8, -12], [12, -12], [-8, 40], [11.5, 33.5], [-7.5, -11.5], [11.5, 0.5], [-7.5, 0.5], [7.5, -11.5], [-7.5, 40], [5.5, 7.5]]) {
      await setRange('b', b); await setRange('c', c); await page.waitForTimeout(120);
      e = await readState();
      ok(P + 'fit at b=' + b + ' c=' + c, e.ovf <= 0 && e.workOvf <= 0 && e.bandOvf <= 0 && e.roOvf <= 0, [e.ovf, e.workOvf, e.bandOvf, e.roOvf]);
    }
    // route links size at this viewport (CSS px)
    const links = await page.evaluate(() => [...document.querySelectorAll('[data-route] a')].map((a) => { const r = a.getBoundingClientRect(); return [Math.round(r.height * 10) / 10, Math.round((r.top + r.height / 2) * 10) / 10]; }));
    const pitch = links.length === 3 ? Math.min(links[1][1] - links[0][1], links[2][1] - links[1][1]) : 0;
    ok(P + 'AT-027-4 route links 24 px circles do not meet', links.length === 3 && pitch >= 24, { links, pitch });
    // jump to the end: series links and rhyme beat caption
    await page.focus('[role=slider]'); await page.keyboard.press('End'); await page.waitForTimeout(800);
    await page.screenshot({ path: './shot4_' + vp.n + '_end.png' });
    const fin = await page.evaluate(() => [...document.querySelectorAll('[data-series]')].map((a) => { const r = a.getBoundingClientRect(); return { t: a.innerText.replace(/\n/g, ' / '), h: Math.round(r.height), href: a.getAttribute('href') }; }));
    ok(P + 'AT-027-8 end links show names', fin.length === 2 && /From Derivatives to Circuit Models/.test(fin[0].t) && /Inverse Laplace — Simple Poles/.test(fin[1].t) && /v1\.2\.2/.test(fin[1].href), fin);
    const finBox = await page.evaluate(() => { const f = document.querySelector('[data-gate=finish]').getBoundingClientRect(), b = document.querySelector('[data-gate=band]').getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(); return { finTop: f.top, bandBottom: b.bottom, finL: f.left - st.left, finR: st.right - f.right }; });
    ok(P + 'finish strip clear of band and inside stage', finBox.finTop >= finBox.bandBottom && finBox.finL >= 0 && finBox.finR >= 0, finBox);
    // go to the rhyme beat by hand (step 29)
    for (let i = 0; i < 30; i++) { const t = await page.evaluate(() => document.querySelector('[data-step]').textContent); if (t === 'step 29 of 29') break; await page.click('[aria-label="next step"]'); }
    await page.waitForTimeout(300);
    const rh = await page.evaluate(() => ({ cap: document.querySelector('[data-gate=caption]').innerText, step: document.querySelector('[data-step]').textContent, rh: (document.querySelector('[data-rhyme]') || {}).innerText, ovf: (() => { const p = document.querySelector('[data-gate=ft]'); return p.scrollHeight - p.clientHeight; })() }));
    ok(P + 'PPR-AT-027-3 rhyme caption scoped', /characteristic polynomial: two distinct real roots ↔ overdamped/.test(rh.cap), rh);
    ok(P + 'rhyme beat route panel no overflow', rh.ovf <= 0, rh.ovf);
    await page.screenshot({ path: './shot4_' + vp.n + '_rhyme.png' });
    ok(P + 'no console errors / page errors', errs.length === 0, errs);
    ok(P + 'only the file requested', reqs <= 1, reqs);
    await ctx.close();
  }
  await browser.close();
  console.log(out.map((l)=>l.slice(0,400)).join('\n'));
  console.log(out.filter((l) => l.startsWith('FAIL')).length + ' FAIL of ' + out.length);
})();
