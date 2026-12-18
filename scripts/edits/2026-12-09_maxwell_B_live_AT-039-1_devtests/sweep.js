// S3–S5 console-error sweep: every explain (seek 0→end, 4 s steps) and explore (click every in-tool button/option).
const { chromium } = require('playwright');
const path = require('path');
const FILE = path.resolve(process.argv[2]), LABEL = process.argv[3];
(async () => {
  const b = await chromium.launch(); let total = 0, states = 0;
  for (const n of [3, 4, 5]) {
    for (const mode of ['explain', 'explore']) {
      const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
      await ctx.route(/^(?!file:|data:|blob:)/, (r) => r.abort());
      const p = await ctx.newPage(); const errs = [];
      p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
      p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
      await p.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
      await p.goto('file://' + FILE + '#S' + n + '/' + mode); await p.waitForTimeout(4000);
      let k = 0;
      if (mode === 'explain') {
        for (let t = 0; t <= 400; t += 4) {
          await p.evaluate((t) => document.querySelectorAll('*').forEach((el) =>
            el.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame', { detail: { time: t } }))), t);
          await p.waitForTimeout(120); k++;
        }
      } else {
        const skip = /^(Continue|Replay explain)/;
        const n0 = await p.locator('[role=button]').count();
        for (let pass = 0; pass < 2; pass++) {
          const cnt = await p.locator('[role=button]').count();
          for (let i = 0; i < cnt; i++) {
            const el = p.locator('[role=button]').nth(i);
            const txt = ((await el.innerText().catch(() => '')) || '').trim();
            const bb = await el.boundingBox().catch(() => null); if (skip.test(txt) || !bb || bb.x < 230) continue;
            await el.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(200); k++;
          }
        }
        // nudge every slider
        const sl = p.locator('[role=slider], input[type=range]'); const ns = await sl.count();
        for (let i = 0; i < ns; i++) { await sl.nth(i).focus().catch(() => {}); for (const key of ['End', 'Home', 'ArrowRight']) { await p.keyboard.press(key).catch(() => {}); await p.waitForTimeout(80); } k++; }
      }
      states += k; total += errs.length;
      console.log(LABEL, 'S' + n, mode, 'states visited:', k, 'console errors:', errs.length, errs.slice(0, 3).join(' | '));
      await ctx.close();
    }
  }
  console.log(LABEL, 'TOTAL states', states, 'console errors', total);
  await b.close();
})();
