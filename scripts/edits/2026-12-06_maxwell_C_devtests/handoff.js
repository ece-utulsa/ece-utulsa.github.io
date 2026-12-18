// Developer test for DEFECT-MXC-002 / MXC-B06 and the page side of DEFECT-MXC-001 (not acceptance).
// Usage: node handoff.js <path/to/maxwell_C_gap_en.html>
// Chromium via Playwright, file://, every non-file/data/blob request aborted. Viewports L 1366x768 @1, Z 1093x614 @1.25.
// 1) S6 and S7 explain, seeked from 0.4 s before the last line ends to 0.6 s after the last caption has gone,
//    in 0.05 s steps: no element of the tool panel (text, slider, button) intersects the caption strip, nothing in
//    the panel extends past its bottom edge, and the controls go live at the unchanged rule (lastEnd − 0.05 s).
// 2) S6/S7 explore at 13 FREQUENCY positions: stage label "1 V pk · f" = slider readout = slider aria-valuetext.
const { chromium } = require('playwright');
const path = require('path');
const FILE = path.resolve(process.argv[2]);
// player schedule: LEAD 0.8, GAP 1.1 (rf-segment-player.jsx), pack clip durations (C pack, rev E)
const D6 = [10.44, 8.568, 9.696, 10.2, 11.904, 8.28, 18.192, 6.384];
const D7 = [5.016, 8.664, 9.36, 13.224, 8.856, 16.704, 6.72];
const lastEnd = (d) => 0.8 + d.reduce((a, x) => a + x, 0) + 1.1 * (d.length - 1);
const CAP_GONE = 0.5 + 0.8;
const VIEWS = [{ id: 'L', w: 1366, h: 768, dpr: 1 }, { id: 'Z', w: 1093, h: 614, dpr: 1.25 }];

function probe() {
  const knob = [...document.querySelectorAll('span')].find((s) => s.textContent === 'FREQUENCY');
  let panel = knob; while (panel && !(getComputedStyle(panel).position === 'absolute' && getComputedStyle(panel).borderRadius === '10px')) panel = panel.parentElement;
  const pr = panel.getBoundingClientRect();
  const cap = document.querySelector('[data-gate="caption"]');
  let cr = null;
  if (cap) { let o = 1; for (let e = cap; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); if (o > 0.01) cr = cap.getBoundingClientRect(); }
  const items = [...panel.querySelectorAll('span,div,input,text,button,[role]')].filter((e) => {
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false;
    return e.tagName === 'INPUT' || e.getAttribute('role') || [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()); });
  const hits = [], over = [];
  for (const e of items) {
    const r = e.getBoundingClientRect();
    if (cr) { const ix = Math.min(r.right, cr.right) - Math.max(r.left, cr.left), iy = Math.min(r.bottom, cr.bottom) - Math.max(r.top, cr.top);
      if (ix > 0 && iy > 0) hits.push((e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30) + ' ' + iy.toFixed(1) + 'px'); }
    if (r.bottom > pr.bottom + 0.5) over.push((e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30) + ' +' + (r.bottom - pr.bottom).toFixed(1) + 'px');
  }
  const f = document.querySelector('input[type=range][aria-label="FREQUENCY"]');
  return { panelBottom: Math.round(pr.bottom), capTop: cr ? Math.round(cr.top) : null, hits, over, live: f ? !f.disabled : null };
}

(async () => {
  const browser = await chromium.launch();
  const net = [], cons = []; let fails = 0, states = 0;
  for (const v of VIEWS) {
    for (const [seg, d] of [['S6', D6], ['S7', D7]]) {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr });
      const page = await ctx.newPage();
      await page.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); net.push(u); return r.abort(); });
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') cons.push(m.text().slice(0, 160)); });
      page.on('pageerror', (e) => cons.push('PAGEERROR ' + e.message.slice(0, 160)));
      await page.goto('file://' + FILE + '#' + seg + '/explain');
      await page.waitForFunction(() => [...document.querySelectorAll('span')].some((s) => s.textContent === 'FREQUENCY'), null, { timeout: 30000 });
      await page.waitForTimeout(400);
      const le = lastEnd(d); let firstLive = null, grownAt = null, worst = [], b0 = null;
      for (let t = le - 0.4; t <= le + CAP_GONE + 0.6 + 1e-9; t += 0.05) {
        await page.evaluate((tt) => { const s = document.querySelector('svg[data-om-exportable-video-with-duration-secs]');
          s.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame', { detail: { time: tt } })); }, t);
        await page.waitForTimeout(60);
        const p = await page.evaluate(probe); states++;
        if (p.live && firstLive == null) firstLive = t - le;
        if (b0 == null) b0 = p.panelBottom;
        if (p.panelBottom > b0 + 20 && grownAt == null) grownAt = t - le;
        if (p.hits.length || p.over.length) { fails++; if (worst.length < 3) worst.push('t=lastEnd' + (t - le >= 0 ? '+' : '') + (t - le).toFixed(2) + ' caption ' + JSON.stringify(p.hits) + ' overflow ' + JSON.stringify(p.over)); }
      }
      console.log(v.id + ' ' + seg + ' explain hand-off: controls live from lastEnd' + (firstLive >= 0 ? '+' : '') + (firstLive == null ? 'never' : firstLive.toFixed(2)) +
        ' s; panel grows at lastEnd+' + (grownAt == null ? 'never' : grownAt.toFixed(2)) + ' s; ' + (worst.length ? 'FAIL\n   ' + worst.join('\n   ') : 'no caption overlap, no overflow'));
      await ctx.close();
    }
    // explore: label = readout = aria-valuetext
    for (const seg of ['S6', 'S7']) {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr });
      const page = await ctx.newPage();
      await page.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); net.push(u); return r.abort(); });
      await page.goto('file://' + FILE + '#' + seg + '/explore');
      await page.waitForFunction(() => [...document.querySelectorAll('span')].some((s) => s.textContent === 'FREQUENCY'), null, { timeout: 30000 });
      await page.waitForTimeout(300);
      const out = [];
      for (const x of [3, 3.17, 3.3, 3.5, 4, 4.5, 4.99, 5.2, 6, 7.5, 7.77, 8.5, 9]) {
        const r = await page.evaluate((xx) => {
          const el = document.querySelector('input[type=range][aria-label="FREQUENCY"]');
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(xx));
          el.dispatchEvent(new Event('input', { bubbles: true }));
          return null;
        }, x);
        await page.waitForTimeout(80);
        const s = await page.evaluate(() => {
          const el = document.querySelector('input[type=range][aria-label="FREQUENCY"]');
          const lab = /1 V pk · (\S+ \S*Hz)/.exec(document.body.innerText);
          const ro = [...document.querySelectorAll('span')].find((s) => s.textContent === 'FREQUENCY').nextSibling.textContent;
          return [lab ? lab[1] : null, ro, el.getAttribute('aria-valuetext')];
        });
        states++;
        if (!(s[0] === s[1] && s[1] === s[2])) { fails++; out.push('MISMATCH x=' + x + ' ' + JSON.stringify(s)); } else out.push(s[0]);
      }
      console.log(v.id + ' ' + seg + ' explore label/readout/aria-valuetext: ' + out.join(' | '));
      await ctx.close();
    }
  }
  await browser.close();
  console.log('network requests blocked: ' + net.length + '; console errors/warnings: ' + cons.length + (cons.length ? ' ' + cons.slice(0, 5).join(' / ') : ''));
  console.log('states: ' + states + ', failing: ' + fails);
  process.exitCode = fails ? 1 : 0;
})();
