// Developer test, S10 in the page (not acceptance). Usage: node s10.js <path/to/maxwell_D_consequence_en.html>
// 40 problem sets via "New numbers": P2 parameters read from the card are inside the model (side < λ/100 by S9's
// rule, d ≤ 0.2·side); an independently computed P2 answer (CODATA ε₀) is accepted and the ✓ note carries
// ≤ 4 significant figures; P1 prompt names the normal. Then the cross-file review link: no request at load,
// and clicking it from file:// navigates to the sibling file. Console errors and non-file requests counted.
const { chromium } = require('playwright'); const path = require('path');
const FILE = path.resolve(process.argv[2]);
const C = 299792458, EPS0 = 8.8541878128e-12;
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const net = [], cons = [], reqs = [];
  await page.route('**/*', (r) => { const u = r.request().url(); reqs.push(u); if (/^(file|data|blob):/.test(u)) return r.continue(); net.push(u); return r.abort(); });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') cons.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => cons.push('PAGEERROR ' + e.message.slice(0, 160)));
  await page.goto('file://' + FILE + '#S10/explore');
  await page.waitForFunction(() => document.body.innerText.includes('Displacement vs conduction'), null, { timeout: 30000 });
  await page.waitForTimeout(800);
  const sibReqAtLoad = reqs.filter((u) => /maxwell_(A2|C)_/.test(u)).length;
  let ok = 0, fails = []; const PF = { k: 1e3, M: 1e6, G: 1e9, '': 1 };
  for (let k = 0; k < 40; k++) {
    const t = await page.evaluate(() => document.body.innerText);
    const m = /plates of ([\d.]+) cm², spacing ([\d.]+) mm,\s*driven at ([\d.]+) V peak, ([\d.]+) (k|M|G)?Hz/.exec(t);
    if (!m) { fails.push('parse ' + k); break; }
    const A = parseFloat(m[1]), d = parseFloat(m[2]), V = parseFloat(m[3]), f = parseFloat(m[4]) * PF[m[5] || ''];
    const side = Math.sqrt(A * 1e-4);
    if (!(side < 0.01 * C / f && d * 1e-3 <= 0.2 * side + 1e-12)) fails.push('out of model ' + [A, d, V, f]);
    if (!/the angle θ between its normal n̂ and D is \d+°/.test(t)) fails.push('P1 prompt');
    if (!/ideal parallel plates, quasi-static: plate size ≪ λ, d ≪ plate side/.test(t)) fails.push('P2 model line');
    const i_uA = 2 * Math.PI * f * EPS0 * A * 1e-4 / (d * 1e-3) * V * 1e6;
    await page.fill('input[aria-label="PEAK CURRENT"]', String(i_uA.toPrecision(6)));
    await page.locator('[role=button]', { hasText: 'Check' }).nth(1).click(); await page.waitForTimeout(60);
    const note = await page.evaluate(() => (document.body.innerText.match(/✓ ([\d.]+) ([GMkmµnpf]?A) through BOTH surfaces/) || [])[0] || '');
    const q = /✓ ([\d.]+) /.exec(note);
    if (!q) fails.push('P2 not accepted ' + [A, d, V, f] + ' ' + i_uA);
    else { const sf = q[1].replace('.', '').replace(/^0+/, '').length, dp = (q[1].split('.')[1] || '').length; if (sf > 4 || dp > 2) fails.push('note precision ' + note); else ok++; }
    await page.locator('[role=button]', { hasText: 'New numbers' }).click(); await page.waitForTimeout(60);
  }
  // review link: click from file:// → navigates to the sibling (exists in ece-4123/)
  await page.locator('[role=button]', { hasText: 'Review segment 7' }).click();
  await page.waitForTimeout(1500);
  const url = page.url();
  console.log('P2 sets accepted with ≤ 4 sf note: ' + ok + ' / 40; failures: ' + fails.length + (fails.length ? ' ' + fails.slice(0, 5).join(' | ') : ''));
  console.log('sibling requests at load: ' + sibReqAtLoad + '; after "Review segment 7" click: ' + url.slice(url.lastIndexOf('/') + 1));
  console.log('non-file requests: ' + net.length + '; console errors/warnings: ' + cons.length + (cons.length ? ' ' + cons.slice(0, 3).join(' / ') : ''));
  await b.close();
  process.exitCode = (fails.length || cons.length || net.length || sibReqAtLoad) ? 1 : 0;
})();
