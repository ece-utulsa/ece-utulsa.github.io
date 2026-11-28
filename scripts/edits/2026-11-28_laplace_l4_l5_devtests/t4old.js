// pre-existing check: readout clipping in v1.1.1 at b = 11.5, c = 0.5
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  await page.goto('file://' + path.resolve(process.argv[2]));
  await page.waitForTimeout(1200);
  await page.click('text=▶ Start'); await page.waitForTimeout(300); await page.click('[aria-label=Pause]');
  await page.evaluate(() => { for (const [l, v] of [['b', 11.5], ['c', 0.5]]) { const el = document.querySelector('input[aria-label="quadratic coefficient ' + l + '"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); } });
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => { const b = document.querySelector('[data-readout]'); const p = document.querySelector('[data-gate=band]').getBoundingClientRect();
    return Math.max(...[...b.querySelectorAll('span')].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().right - (p.right - 16 * p.width / 1240)); })); });
  console.log('overhang past band padding, px:', r);
  await browser.close();
})();
