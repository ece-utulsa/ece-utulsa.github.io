// Developer check: the re-rendered line 13 plays in real time (no stubs) and the schedule re-times around it.
// Usage: node realtime.js <page.html>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await br.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.route('**/*', (r) => { const u = r.request().url(); return (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) ? r.continue() : r.abort(); });
  await p.goto('file://' + path.resolve(process.argv[2]));
  await p.waitForTimeout(1500); // clip metadata
  const durs = await p.evaluate(() => [...document.querySelectorAll('audio[data-clip]')].map((a) => [a.getAttribute('data-clip'), a.duration]));
  const total = await p.evaluate(() => document.querySelector('[role=slider]').getAttribute('aria-valuemax'));
  await p.click('[data-card=opening] button');
  // seek to 1 s before line 13: step to step 32 (the line-13 beat), then back 1 s on the seek slider and play
  await p.evaluate(() => document.querySelector('button[aria-label=Pause]').click());
  for (let k = 0; k < 32; k++) await p.evaluate(() => document.querySelector('button[aria-label="next step"]').click());
  await p.evaluate(() => { const s = document.querySelector('[role=slider]'); s.focus(); s.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); });
  await p.evaluate(() => document.querySelector('button[aria-label=Play]').click());
  const samples = [];
  for (let k = 0; k < 6; k++) {
    await p.waitForTimeout(2000);
    samples.push(await p.evaluate(() => { const a = document.querySelector('audio[data-clip="pfe3_line13.mp3"]'); return [+a.currentTime.toFixed(2), a.paused, document.querySelector('[data-gate=caption]') ? document.querySelector('[data-gate=caption]').textContent.slice(0, 40) : '']; }));
  }
  console.log(JSON.stringify({ durs, total, samples, errs }, null, 0));
  await br.close();
})();
