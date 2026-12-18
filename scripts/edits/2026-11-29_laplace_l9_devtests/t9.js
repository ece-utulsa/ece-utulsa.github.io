const { chromium } = require('playwright');
(async () => {
  const f = process.argv[2], tag = process.argv[3];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('console', m => { if (m.type() === 'error' || /Content Security/.test(m.text())) errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + f); await p.waitForTimeout(1500);
  // tab order while the card is up
  const tabs = [];
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); tabs.push(await p.evaluate(() => (document.activeElement && (document.activeElement.textContent || document.activeElement.getAttribute('aria-label') || document.activeElement.tagName)).slice(0, 20))); }
  const inertOn = await p.evaluate(() => { const d = document.querySelector('[data-behind-card]'); return d ? [d.hasAttribute('inert'), d.getAttribute('aria-hidden')] : null; });
  const card = await p.evaluate(() => document.querySelector('[data-card="opening"]').innerText.split('\n')[0]);
  console.log('tabs', JSON.stringify(tabs), 'inert', JSON.stringify(inertOn), 'series', card);
  await p.screenshot({ path: `/tmp/claude-0/shots/${tag}_card.png` });
  await p.click('text=▶ Start'); await p.waitForTimeout(800);
  await p.keyboard.press('Space'); await p.waitForTimeout(300);
  console.log('inert after start', await p.evaluate(() => document.querySelector('[data-behind-card]') ? document.querySelector('[data-behind-card]').hasAttribute('inert') : 'n/a'));
  const next = p.locator('button[aria-label="next line"]');
  const want = { cr: 1, crX: 1, t1: 1, c11: 1, t2: 1, c24: 1, fin: 1, key: 1 };
  for (let i = 0; i < 80; i++) {
    const id = await p.evaluate(() => { const e = document.querySelector('[data-focus]'); return e && e.getAttribute('data-focus'); });
    if (want[id]) {
      await p.waitForTimeout(250);
      const info = await p.evaluate(() => { const w = document.querySelector('[data-gate="work"]'), f = document.querySelector('[data-focus]'); const wr = w.getBoundingClientRect();
        let over = []; w.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > wr.right + 0.5 || r.bottom > wr.bottom + 0.5)) over.push(e.tagName + ':' + (e.textContent||'').slice(0,30)); });
        const rows = [...document.querySelectorAll('[data-done-row]')].map(r => r.scrollWidth > r.clientWidth + 1 ? 'CLIP:' + r.textContent : 'ok');
        return { text: f.innerText.replace(/\n/g, ' | '), over: over.slice(0, 4), rows, board: (document.querySelector('[data-gate="board"]') || {}).innerText }; });
      console.log(id, JSON.stringify(info).slice(0, 700));
      await p.screenshot({ path: `/tmp/claude-0/shots/${tag}_${id}.png` });
      delete want[id];
    }
    if (!Object.keys(want).length) break;
    await next.click(); await p.waitForTimeout(120);
  }
  console.log('missing', Object.keys(want), 'errors', JSON.stringify(errs));
  await b.close();
})();
