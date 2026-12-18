// Developer test for Maxwell D v1.1.2 (not acceptance): PPR-AT-041-6 remainder, VIS-MXD-003, VIS-MXD-006.
// Usage: node mdx112.js <path/to/maxwell_D_consequence_en.html>
// Chromium via Playwright, file://, every non-file/data/blob request aborted. Viewports L 1366x768 @1, Z 1093x614 @1.25.
// 1) VIS-MXD-003: S9 explore, SCRUB THE HANDOFF 0 → 1 in 0.01 steps at εr = 1, 4, 10 (μr = 1): the "v = … m/s" label's
//    bounding box (SVG units) lies inside the 0..S7W stage, its on-screen rect lies inside the SVG's rect, and it does
//    not intersect any other stage text. Font size stays 13.
// 2) PPR-AT-041-6: at FREQUENCY 10 (10 GHz, distributed) the verdict note names "a 1 cm wire" and no longer says
//    "the part is no longer"; at FREQUENCY 6 (lumped) there is no note.
// 3) VIS-MXD-006: no "Export video" control on the page opened directly; inside a hosting iframe it is still offered
//    (when the browser has VideoEncoder), as Maxwell C v1.1.2.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const FILE = path.resolve(process.argv[2]);
const S7W = 660;                 // S9 stage width, SVG units (maxwell-scene.jsx)
const STEP = 0.01;               // scrub step
const ERS = [1, 4, 10];          // relative permittivities tried (μr = 1)
const VIEWS = [{ id: 'L', w: 1366, h: 768, dpr: 1 }, { id: 'Z', w: 1093, h: 614, dpr: 1.25 }];

// set a Knob (range input) by aria-label
async function setKnob(page, label, x) {
  await page.evaluate(([l, xx]) => {
    const el = document.querySelector('input[type=range][aria-label="' + l + '"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(xx));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, [label, x]);
  await page.waitForTimeout(25);
}

// measure the velocity label against the stage and the other stage text
function probe(W) {
  const t = [...document.querySelectorAll('svg text')].find((e) => /^v = /.test(e.textContent));
  if (!t) return { missing: true };
  const svg = t.ownerSVGElement, b = t.getBBox(), r = t.getBoundingClientRect(), sr = svg.getBoundingClientRect();
  const others = [...svg.querySelectorAll('text')].filter((e) => e !== t && e.textContent.trim());
  const hits = [];
  for (const o of others) { const q = o.getBBox();
    if (Math.min(b.x + b.width, q.x + q.width) - Math.max(b.x, q.x) > 0 && Math.min(b.y + b.height, q.y + q.height) - Math.max(b.y, q.y) > 0) hits.push(o.textContent.slice(0, 24)); }
  return { text: t.textContent, x0: b.x, x1: b.x + b.width, inStage: b.x >= 0 && b.x + b.width <= W,
    onScreen: r.left >= sr.left - 0.5 && r.right <= sr.right + 0.5, size: t.getAttribute('font-size'), hits };
}

(async () => {
  const browser = await chromium.launch();
  const net = [], cons = []; let fails = 0, states = 0;
  const hook = (page) => {
    page.on('console', (m) => { if (m.type() === 'error') cons.push(m.text().slice(0, 160)); });
    page.on('pageerror', (e) => cons.push('PAGEERROR ' + e.message.slice(0, 160)));
  };
  for (const v of VIEWS) {
    const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr });
    await ctx.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); net.push(u); return r.abort(); });
    const page = await ctx.newPage(); hook(page);
    await page.goto('file://' + FILE + '#S9/explore');
    await page.waitForFunction(() => !!document.querySelector('input[type=range][aria-label="SCRUB THE HANDOFF"]'), null, { timeout: 30000 });
    await page.waitForTimeout(400);
    // 1) label inside the stage
    for (const er of ERS) {
      await setKnob(page, 'MEDIUM εr', er);
      let bad = [], minM = Infinity, maxR = -Infinity;
      for (let k = 0; k <= Math.round(1 / STEP); k++) {
        const s = +(k * STEP).toFixed(3);
        await setKnob(page, 'SCRUB THE HANDOFF', s);
        const p = await page.evaluate(probe, S7W); states++;
        if (p.missing) { bad.push('s=' + s + ' label missing'); continue; }
        minM = Math.min(minM, p.x0); maxR = Math.max(maxR, p.x1);
        if (!p.inStage || !p.onScreen || p.hits.length || p.size !== '13') bad.push('s=' + s + ' x ' + p.x0.toFixed(1) + '..' + p.x1.toFixed(1) + (p.hits.length ? ' hits ' + p.hits.join(',') : '') + ' size ' + p.size);
      }
      if (bad.length) fails += bad.length;
      console.log(v.id + ' VIS-MXD-003 εr=' + er + ': 101 scrub values, label x range ' + minM.toFixed(1) + '..' + maxR.toFixed(1) + ' of 0..' + S7W + ' — ' +
        (bad.length ? bad.length + ' FAIL (first: ' + bad.slice(0, 3).join(' / ') + ')' : 'all inside, no text overlap, 13 px'));
    }
    await setKnob(page, 'MEDIUM εr', 1);
    // 2) the note
    for (const [lf, want] of [[10, 'wire'], [6, 'none']]) {
      await setKnob(page, 'FREQUENCY', lf);
      const n = await page.evaluate(() => { const d = [...document.querySelectorAll('div')].find((e) => / apart — /.test(e.textContent) && e.children.length === 0); return d ? d.textContent : null; });
      states++;
      const ok = want === 'none' ? n === null : (n && /a 1 cm wire is no longer an equipotential/.test(n) && !/the part is no longer/.test(n));
      if (!ok) fails++;
      console.log(v.id + ' PPR-AT-041-6 FREQUENCY=' + lf + ': ' + (ok ? 'PASS' : 'FAIL') + ' note: ' + JSON.stringify(n));
    }
    // 3) Export video, top level
    const top = await page.evaluate(() => ({ enc: typeof VideoEncoder !== 'undefined', n: document.querySelectorAll('[title="Export video"],[aria-label="Export video"]').length }));
    states++;
    if (top.n !== 0) fails++;
    console.log(v.id + ' VIS-MXD-006 top level (VideoEncoder ' + top.enc + '): Export video controls = ' + top.n + ' — ' + (top.n === 0 ? 'PASS' : 'FAIL'));
    await ctx.close();
  }
  // 3b) inside a hosting frame the control is still offered (only meaningful where VideoEncoder exists)
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mdx112-'));
    fs.copyFileSync(FILE, path.join(dir, 'd.html'));
    fs.writeFileSync(path.join(dir, 'host.html'), '<!doctype html><title>host</title><iframe src="d.html#S9/explore" style="width:1300px;height:740px"></iframe>');
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); net.push(u); return r.abort(); });
    const page = await ctx.newPage(); hook(page);
    await page.goto('file://' + path.join(dir, 'host.html'));
    const fr = page.frames().find((f) => /d\.html/.test(f.url()));
    await fr.waitForFunction(() => !!document.querySelector('input[type=range][aria-label="SCRUB THE HANDOFF"]'), null, { timeout: 30000 });
    await page.waitForTimeout(400);
    const r = await fr.evaluate(() => ({ enc: typeof VideoEncoder !== 'undefined', n: document.querySelectorAll('[title="Export video"],[aria-label="Export video"]').length }));
    states++;
    const ok = r.enc ? r.n >= 1 : r.n === 0;
    if (!ok) fails++;
    console.log('VIS-MXD-006 inside a hosting frame (VideoEncoder ' + r.enc + '): Export video controls = ' + r.n + ' — ' + (ok ? 'PASS' : 'FAIL'));
    await ctx.close();
  }
  await browser.close();
  console.log('off-origin requests blocked: ' + net.length + '; console errors: ' + cons.length + (cons.length ? ' ' + cons.slice(0, 5).join(' / ') : ''));
  console.log('states: ' + states + ', failing: ' + fails);
  process.exitCode = fails ? 1 : 0;
})();
