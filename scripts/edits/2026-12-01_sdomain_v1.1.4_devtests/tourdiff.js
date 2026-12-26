// Developer test (not acceptance): every tour beat (37, stepped with next line) renders the same text in v1.1.3 and v1.1.4,
// apart from the version string. usage: node tourdiff.js <dir-with-both-builds>
const { chromium } = require('playwright');
const dir = process.argv[2];
async function walk(file) {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
  await p.route('**/*', r => /^(file|blob|data):/.test(r.request().url()) ? r.continue() : r.abort());
  await p.goto('file://' + dir + '/' + file); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /Start/ }).click(); await p.waitForTimeout(100); await p.getByRole('button', { name: 'Pause' }).click();
  const out = [];
  for (let k = 0; k < 38; k++) { await p.getByRole('button', { name: 'next line' }).click(); await p.waitForTimeout(60);
    out.push((await p.evaluate(() => document.body.innerText + ' || ' + [...document.querySelectorAll('.sr-only')].map(e => e.textContent).join('|'))).replace(/v1\.1\.[34]/g, 'vX')); }
  await b.close(); return { out, errs };
}
(async () => {
  const a = await walk('S-Domain_Circuit_Analysis_v1.1.3.html'), c = await walk('S-Domain_Circuit_Analysis_v1.1.4.html');
  const diff = a.out.map((t, i) => t === c.out[i] ? null : i).filter(x => x !== null);
  console.log(JSON.stringify({ beats: a.out.length, differing: diff, errs: [a.errs, c.errs], sample: diff.length ? [a.out[diff[0]].slice(0, 300), c.out[diff[0]].slice(0, 300)] : null }));
})();
