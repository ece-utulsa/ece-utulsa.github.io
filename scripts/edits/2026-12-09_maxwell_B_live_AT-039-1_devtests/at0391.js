// Developer test for AT-039-1 (Maxwell B live, S3 "his lines of force").
// Usage: node at0391.js <file.html> [label]
const { chromium } = require('playwright');
const path = require('path');
const FILE = path.resolve(process.argv[2]);
const LABEL = process.argv[3] || path.basename(FILE);
const MAG = '#2c6c86';
const SIZES = { L: { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 },
                Z: { viewport: { width: 1093, height: 614 }, deviceScaleFactor: 1.25 } };   // 1366×768 at 125 %

async function open(browser, size, hash, presetT) {
  const ctx = await browser.newContext(SIZES[size]);
  await ctx.route(/^(?!file:|data:|blob:)/, (r) => r.abort());   // network blocked
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  if (presetT != null) {
    await page.addInitScript(([k, t]) => { try { localStorage.setItem(k, String(t)); } catch (e) {} }, presetT);
  } else {
    await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  }
  await page.goto('file://' + FILE + hash);
  await page.waitForFunction(() => !document.getElementById('__bundler_loading'), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return { ctx, page, errs };
}

// Inspect the lines-of-force SVG; returns geometry facts.
async function inspect(page) {
  return page.evaluate((MAG) => {
    const svg = [...document.querySelectorAll('svg')].find((s) => /Faraday, 1852/.test(s.textContent));
    if (!svg) return null;
    const norm = (c) => (c || '').toLowerCase();
    const rects = [...svg.querySelectorAll('rect')].map((r) => ({ x: +r.getAttribute('x'), w: +r.getAttribute('width'),
      y: +r.getAttribute('y'), h: +r.getAttribute('height') }));
    const texts = [...svg.querySelectorAll('text')];
    const tN = texts.find((t) => t.textContent === 'N'), tS = texts.find((t) => t.textContent === 'S');
    const nx = +tN.getAttribute('x'), sx = +tS.getAttribute('x');
    const body = { x0: Math.min(...rects.slice(-2).map((r) => r.x)), x1: Math.max(...rects.slice(-2).map((r) => r.x + r.w)),
      y0: rects[rects.length - 1].y, y1: rects[rects.length - 1].y + rects[rects.length - 1].h };
    const paths = [...svg.querySelectorAll('path')].filter((p) => norm(p.getAttribute('stroke')) === MAG);
    const lines = paths.map((p) => {
      const d = p.getAttribute('d');
      const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
      return { d, start: [nums[0], nums[1]], closed: /Z\s*$/.test(d.trim()),
        ends: [nums[6], nums[7]], back: nums.length >= 10 ? [nums[8], nums[9]] : null };
    });
    // Arrow = <g><line/><polygon/></g>; direction = line start → polygon tip (first point)
    const arrows = [...svg.querySelectorAll('polygon')].filter((pg) => pg.previousElementSibling && pg.previousElementSibling.tagName === 'line').map((pg) => {
      const ln = pg.previousElementSibling;
      const tip = pg.getAttribute('points').split(' ')[0].split(',').map(Number);
      return { color: norm(pg.getAttribute('fill')), x1: +ln.getAttribute('x1'), y1: +ln.getAttribute('y1'), tip };
    });
    const outside = arrows.filter((a) => a.color === MAG && (a.tip[1] < body.y0 || a.tip[1] > body.y1 || a.tip[0] < body.x0 || a.tip[0] > body.x1));
    const inside = arrows.filter((a) => !(a.tip[1] < body.y0 || a.tip[1] > body.y1 || a.tip[0] < body.x0 || a.tip[0] > body.x1));
    const whiteIn = [...svg.querySelectorAll('line')].filter((l) => norm(l.getAttribute('stroke')) === '#fff'
      && +l.getAttribute('y1') > body.y0 && +l.getAttribute('y1') < body.y1 && Math.abs(+l.getAttribute('x1') - +l.getAttribute('x2')) > 50)
      .map((l) => ({ x1: +l.getAttribute('x1'), x2: +l.getAttribute('x2'), y: +l.getAttribute('y1') }));
    return { nx, sx, body, lines, outside, inside, whiteIn };
  }, MAG);
}

function judge(g) {
  const out = [];
  const nLeft = g.nx < g.sx;                         // N on the left
  const dirNS = nLeft ? 1 : -1;                      // +x is N→S when N is on the left
  const xN = nLeft ? g.body.x0 : g.body.x1, xS = nLeft ? g.body.x1 : g.body.x0;
  out.push(['10 field lines', g.lines.length === 10, g.lines.length]);
  out.push(['10 outside arrowheads', g.outside.length === 10, g.outside.length]);
  const ok = g.outside.filter((a) => Math.sign(a.tip[0] - a.x1) === dirNS).length;
  out.push(['outside arrowheads point N→S', ok === 10, ok + '/10']);
  const startN = g.lines.filter((l) => Math.abs(l.start[0] - xN) < 0.01).length;
  out.push(['every line leaves the N face', startN === 10, startN + '/10']);
  const endS = g.lines.filter((l) => Math.abs(l.ends[0] - xS) < 0.01).length;
  out.push(['every outside arc enters the S face', endS === 10, endS + '/10']);
  const closed = g.lines.filter((l) => l.closed && l.back && Math.abs(l.back[0] - l.start[0]) < 0.01
    && Math.abs(l.back[1] - l.start[1]) < 0.01 && Math.abs(l.ends[1] - l.start[1]) < 0.01).length;
  out.push(['every line continuous & closed through the body (S face → N face)', closed === 10, closed + '/10']);
  const inOk = g.whiteIn.filter((l) => Math.sign(l.x2 - l.x1) === -dirNS).length;
  out.push(['10 visible in-body segments drawn S→N', g.whiteIn.length === 10 && inOk === 10, inOk + '/' + g.whiteIn.length]);
  const inArr = g.inside.filter((a) => Math.sign(a.tip[0] - a.x1) === -dirNS).length;
  out.push(['in-body arrow points S→N', g.inside.length >= 1 && inArr === g.inside.length, inArr + '/' + g.inside.length]);
  return out;
}

async function clickText(page, t) {
  await page.getByText(t, { exact: true }).first().click();
  await page.waitForTimeout(400);
}

(async () => {
  const browser = await chromium.launch();
  let fails = 0;
  for (const size of ['L', 'Z']) {
    // explore: S3 → Faraday card → "his lines of force"
    const { ctx, page, errs } = await open(browser, size, '#S3/explore');
    await page.locator('[role=button]', { hasText: 'a moving magnet makes a voltage' }).first().click(); await page.waitForTimeout(400);
    await clickText(page, 'his lines of force');
    const g = await inspect(page);
    await page.screenshot({ path: path.join(path.dirname(FILE), LABEL + '_' + size + '_explore.png') });
    if (!g) { console.log(LABEL, size, 'explore: lines view not found'); fails++; }
    else for (const [n, ok, v] of judge(g)) { console.log(LABEL, size, 'explore', ok ? 'PASS' : 'FAIL', n, '(' + v + ')'); if (!ok) fails++; }
    console.log(LABEL, size, 'explore console errors:', errs.length, errs.slice(0, 3).join(' | '));
    await ctx.close();
    // explain: seek the S3 explain playhead (Stage seek event) to ~2:01, the 'his lines of force' beat
    let found = null;
    const r = await open(browser, size, '#S3/explain');
    for (const t of [121, 119, 123, 117, 125, 115, 127, 112, 130, 108]) {
      await r.page.evaluate((t) => document.querySelectorAll('*').forEach((el) =>
        el.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame', { detail: { time: t } }))), t);
      await r.page.waitForTimeout(500);
      const gg = await inspect(r.page);
      if (gg) {
        found = t;
        await r.page.screenshot({ path: path.join(path.dirname(FILE), LABEL + '_' + size + '_explain.png') });
        for (const [n, ok, v] of judge(gg)) { console.log(LABEL, size, 'explain t=' + t + 's', ok ? 'PASS' : 'FAIL', n, '(' + v + ')'); if (!ok) fails++; }
        break;
      }
    }
    console.log(LABEL, size, 'explain console errors:', r.errs.length, r.errs.slice(0, 3).join(' | '));
    await r.ctx.close();
    if (found == null) { console.log(LABEL, size, 'explain: lines view not reached near 2:01'); fails++; }
  }
  await browser.close();
  console.log(LABEL, 'AT-039-1 checks failed:', fails);
  process.exit(0);
})();
