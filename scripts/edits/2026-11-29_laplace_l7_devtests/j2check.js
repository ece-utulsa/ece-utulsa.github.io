// Developer checks of PPR-AT-030-11 (J2 = B) for Lecture 7 · Inverse Laplace — Complex Poles v1.3.1 (developer test, not acceptance).
// Usage: node j2check.js <page.html> [outdir]
// L 1366×768, W 1920×1080, T 1024×768, Z 1093×614 @1.25 (125 % zoom). Network blocked, media play stubbed.
// Checks: Start-card able line, l13 caption, through-line read the scoped text; "passive" appears in no page or
// screen-reader text at any step 0–33; the new strings are not cut or overlapped; 0 console errors, 0 requests.
const { chromium } = require('playwright');
const path = require('path');

const VPS = { L: [1366, 768, 1], W: [1920, 1080, 1], T: [1024, 768, 1], Z: [1093, 614, 1.25] };
const ABLE = 'Expand any F(s) with a complex pole pair and write f(t) as e⁻ᵅᵗ(cos βt, sin βt): a decaying sinusoid when α > 0 (resistance damps the circuit), a steady one when α = 0 (a lossless LC or a sinusoidal source). Then try one yourself.';
const CAP = 'α > 0 when resistance damps the circuit: e⁻ᵅᵗ(cos βt, sin βt) decays — the underdamped response · α = 0 (a lossless LC or a sinusoidal source): a steady sinusoid';
const THROUGH = 'α > 0 (resistance damps): e⁻ᵅᵗ(cos βt, sin βt) decays';
const THROUGH_SUB = 'α = 0 (lossless LC, sinusoidal source): steady · α sets decay, β ringing';
const click = (p, l) => p.evaluate((l) => document.querySelector('button[aria-label="' + l + '"]').click(), l).then(() => p.waitForTimeout(40));
const step = (p) => p.evaluate(() => document.querySelector('[data-step]').textContent);
let pass = 0, fail = 0;
function check(name, ok, info) { if (ok) pass++; else fail++; console.log((ok ? '  ok   ' : '  FAIL ') + name + (ok ? '' : '  — ' + JSON.stringify(info))); }

// every text leaf under `sel` that is cut by an ancestor with hidden overflow or overflows its own box
const cut = (p, sel) => p.evaluate((sel) => {
  const root = document.querySelector(sel); if (!root) return ['missing ' + sel];
  const bad = [];
  for (const el of [root, ...root.querySelectorAll('*')]) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const r = el.getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') bad.push(['own', el.textContent.slice(0, 40)]);
    for (let a = el.parentElement; a; a = a.parentElement) {
      const cs = getComputedStyle(a); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const q = a.getBoundingClientRect();
      if (r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 1 || r.bottom > q.bottom + 1) bad.push(['cut', el.textContent.slice(0, 40)]);
      break;
    }
    if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1) bad.push(['viewport', el.textContent.slice(0, 40), Math.round(r.right), Math.round(r.bottom)]);
  }
  return bad;
}, sel);

(async () => {
  const [file, outdir] = process.argv.slice(2);
  const br = await chromium.launch();
  for (const tag of Object.keys(VPS)) {
    const [w, h, dsf] = VPS[tag];
    const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf });
    const p = await ctx.newPage(), errs = [], reqs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    await p.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); reqs.push(u); return r.abort(); });
    await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
    await p.goto('file://' + path.resolve(file));
    await p.waitForSelector('[data-card=opening] button');
    // Start card
    const card = await p.evaluate(() => document.querySelector('[data-card=opening]').textContent);
    check('Start card (' + tag + '): able line reads the scoped text', card.includes(ABLE), card.slice(-260));
    check('Start card (' + tag + '): no text cut, nothing past the viewport', (await cut(p, '[data-card=opening]')).length === 0, await cut(p, '[data-card=opening]'));
    if (outdir) await p.screenshot({ path: path.join(outdir, 'j2_card_' + tag + '.png') });
    await p.click('[data-card=opening] button'); await p.waitForTimeout(300);
    await click(p, 'Pause');
    // every step 0–33: no "passive"; find the l13 beat by its caption
    let at = -1; const passive = [];
    for (let k = 0; k <= 33; k++) {
      const t = await p.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[aria-live], .sr-only, [role=status]')].map((e) => e.textContent).join(' '));
      if (/passive/i.test(t)) passive.push(k);
      const cap = await p.evaluate(() => { const e = document.querySelector('[data-gate=caption]'); return e ? e.textContent : ''; });
      if (cap.includes(CAP) && at < 0) at = +(await step(p)).match(/step (\d+)/)[1];
      if (k < 33) await click(p, 'next step');
    }
    check('no "passive" in page or SR text at steps 0–33 (' + tag + ')', passive.length === 0, passive);
    check('l13 caption reads the scoped text at step 32 of 33 (' + tag + ')', at === 32, at);
    for (let k = 33; k > 32; k--) await click(p, 'previous step');
    const th = await p.evaluate(() => { const e = document.querySelector('[data-through]'); return [e.textContent, e.nextElementSibling.textContent]; });
    check('through-line at step 32 (' + tag + '): "' + THROUGH + '" / "' + THROUGH_SUB + '"', th[0] === THROUGH && th[1] === THROUGH_SUB, th);
    // through-line lines do not overlap each other or the next block; caption and through-line not cut
    const ov = await p.evaluate(() => { const a = document.querySelector('[data-through]'), b = a.nextElementSibling;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return [ra.bottom <= rb.top + 1, Math.round(ra.height), Math.round(rb.height)]; });
    check('through-line two rows do not overlap (' + tag + ')', ov[0], ov);
    const cc = (await cut(p, '[data-gate=caption]')).concat(await cut(p, '[data-through]'), await cut(p, '[data-through] + div'));
    check('caption and both through-line rows: no text cut (' + tag + ')', cc.length === 0, cc);
    if (outdir) await p.screenshot({ path: path.join(outdir, 'j2_step32_' + tag + '.png') });
    check('no console errors, no network (' + tag + ')', errs.length === 0 && reqs.length === 0, [errs, reqs]);
    await ctx.close();
  }
  await br.close();
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
