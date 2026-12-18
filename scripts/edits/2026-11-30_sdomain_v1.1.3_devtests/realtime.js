// Developer check: real-time load and 20 s of play with the page CSP active, audio not stubbed, network blocked
// (developer test, not acceptance). Usage: node realtime.js <page.html>
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const vp of [{ width: 1366, height: 768 }, { width: 1093, height: 614 }]) {
    const p = await (await br.newContext({ viewport: vp })).newPage();
    const errs = [], reqs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    p.on('request', (r) => reqs.push(r.url().slice(0, 30)));
    await p.route('**/*', (r) => { const u = r.request().url(); return (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) ? r.continue() : r.abort(); });
    await p.addInitScript(() => document.addEventListener('securitypolicyviolation', (e) => console.error('CSP violation ' + e.violatedDirective)));
    await p.goto('file://' + path.resolve(process.argv[2]));
    await p.click('[data-card=opening] button');
    await p.waitForTimeout(20000);
    const st = await p.evaluate(() => ({ clock: document.querySelector('[role=slider]').getAttribute('aria-valuenow'),
      playingClips: [...document.querySelectorAll('audio')].filter((a) => !a.paused).map((a) => a.dataset.clip + '@' + a.currentTime.toFixed(1)),
      audios: document.querySelectorAll('audio').length, speech: typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking }));
    console.log(JSON.stringify({ vp: vp.width + 'x' + vp.height, ...st, nonLocalRequests: reqs.filter((u) => !/^(file|blob|data):/.test(u)).length, errors: errs }));
  }
  await br.close();
})();
