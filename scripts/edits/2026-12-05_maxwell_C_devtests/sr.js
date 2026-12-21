// Screen-reader live sentences and page identity (developer test). Usage: node sr.js <html>
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const FILE = path.resolve(process.argv[2]);
  for (const [hash, acts] of [['#S6/explore', []], ['#S7/explore', []], ['#S7/explore', ['term OFF']]]) {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await p.goto('file://' + FILE + hash);
    await p.waitForFunction(() => [...document.querySelectorAll('div')].some((d) => d.textContent === 'READOUT'), null, { timeout: 30000 });
    for (const a of acts) await p.locator('[role="button"]', { hasText: a }).first().click();
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ title: document.title, meta: (document.querySelector('meta[name=version]') || {}).content,
      badge: [...document.querySelectorAll('div')].filter((d) => /^v\d+\.\d+\.\d+$/.test(d.textContent)).map((d) => d.textContent),
      sr: [...document.querySelectorAll('[aria-live]')].map((e) => e.textContent).filter(Boolean),
      names: [...document.querySelectorAll('button')].map((x) => x.getAttribute('aria-label')) }));
    console.log(hash, acts.join(' '), JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
