// Developer tests for Maxwell D v1.1.0 (QUICK FIX AT-041). Not acceptance.
// Usage: node md.js <path/to/maxwell_D_consequence_en.html> <outdir>
// Adapted from 2026-12-05_maxwell_C_devtests/mc.js (S9 stage viewBox 0 0 660 300; label boxes and stroke
// sampling in screen space, so labels inside transformed groups are compared correctly).
// Chromium via Playwright, file://, every non-file/data/blob request aborted and logged.
// Viewports L 1366x768 @1 and Z 1093x614 @1.25. Per state: readout-card and S10 card overflow, caption overlap,
// stage text/text and text/stroke overlap (isPointInStroke), smallest rendered text, contrast, E/H trace
// correlation (PPR-AT-041-1), the screen-reader live sentence; Tab walk with focus outline in S9 and S10 explore.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const FILE = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3] || 'out');
fs.mkdirSync(OUT, { recursive: true });

// schedule = player LEAD 0.8, GAP 1.1, pack durations (D pack, rev E)
const D8 = [5.976, 19.92, 9.024, 13.68, 15.864, 9.936, 14.88, 6.24];
const D9 = [6.456, 13.68, 6.672, 8.544, 15.12, 16.776, 15.864, 10.896, 12.624, 9.48, 15.624, 5.592];
const starts = (d) => { const s = []; let t = 0.8; d.forEach((x) => { s.push(t); t += x + 1.1; }); return s; };
const S8 = starts(D8), S9 = starts(D9);
const at = (S, D, line, frac) => S[line - 1] + frac * D[line - 1];

const STATES = [
  { id: 'd8-L2', hash: '#S8/explain', t: at(S8, D8, 2, 0.6) },
  { id: 'd8-L6', hash: '#S8/explain', t: at(S8, D8, 6, 0.5) },
  { id: 'd8-L7', hash: '#S8/explain', t: at(S8, D8, 7, 0.5) },
  { id: 'd9-L1', hash: '#S9/explain', t: at(S9, D9, 1, 0.5) },
  { id: 'd9-L3', hash: '#S9/explain', t: at(S9, D9, 3, 0.5) },
  { id: 'd9-L5', hash: '#S9/explain', t: at(S9, D9, 5, 0.5) },
  { id: 'd9-L6', hash: '#S9/explain', t: at(S9, D9, 6, 0.5) },
  { id: 'd9-L7', hash: '#S9/explain', t: at(S9, D9, 7, 0.5) },
  { id: 'd9-L8', hash: '#S9/explain', t: at(S9, D9, 8, 0.5) },
  { id: 'd9-L10', hash: '#S9/explain', t: at(S9, D9, 10, 0.5) },
  { id: 'd9-L11', hash: '#S9/explain', t: at(S9, D9, 11, 0.5) },
  { id: 'd9-L12', hash: '#S9/explain', t: at(S9, D9, 12, 0.5) },
  { id: 'd9-ex', hash: '#S9/explore' },
  { id: 'd9-ex-scrub0', hash: '#S9/explore', act: [['range', 'SCRUB THE HANDOFF', 0]] },
  { id: 'd9-ex-scrub100', hash: '#S9/explore', act: [['range', 'SCRUB THE HANDOFF', 1]] },
  { id: 'd9-ex-1GHz', hash: '#S9/explore', act: [['range', 'FREQUENCY', 9]] },
  { id: 'd9-ex-fmax', hash: '#S9/explore', act: [['range', 'FREQUENCY', 10]] },
  { id: 'd9-ex-allmax', hash: '#S9/explore', act: [['range', 'FREQUENCY', 10], ['range', 'MEDIUM \u03b5r', 10], ['range', 'MEDIUM \u03bcr', 10]] },
  { id: 'd9-ex-allmin', hash: '#S9/explore', act: [['range', 'FREQUENCY', 6], ['range', 'SCRUB THE HANDOFF', 0]] },
  { id: 'd9-ex-hertz', hash: '#S9/explore', act: [['btn', 'Hertz, 1887']] },
  { id: 'd10-ex', hash: '#S10/explore' },
];
const VIEWS = [{ id: 'L', w: 1366, h: 768, dpr: 1 }, { id: 'Z', w: 1093, h: 614, dpr: 1.25 }];

// ═══ in-page measurement ═══
function measure() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const parseAlpha = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; }
    const o = /oklch\([^/]*\/\s*([\d.]+)/.exec(c); return o ? parseFloat(o[1]) : (c === 'transparent' ? 0 : 1); };
  const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (fg, a, bg) => [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a));
  const bgOf = (el) => { // composite backgrounds from the root down
    const chain = []; for (let e = el; e && e.nodeType === 1; e = e.parentElement) chain.push(e);
    let bg = [255, 255, 255];
    for (let i = chain.length - 1; i >= 0; i--) {
      const cs = getComputedStyle(chain[i]); const c = cs.backgroundColor; const a = parseAlpha(c);
      if (a > 0) { const v = rgba(c.replace(/\/\s*[\d.]+\s*\)/, ')').replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, 'rgb($1,$2,$3)')); bg = blend(v, a, bg); }
    }
    return bg;
  };
  const opOf = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); return o; };
  const R = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
  const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const res = { overflow: [], captionHits: [], textOverlap: [], strokeHits: [], small: [], lowContrast: [], readout: {} };

  // readout card
  const zone = [...document.querySelectorAll('div')].find((d) => d.textContent === 'READOUT' && !d.children.length);
  if (zone) {
    const side = zone.parentElement; let card = side;
    while (card && !(getComputedStyle(card).position === 'absolute' && getComputedStyle(card).borderRadius === '10px')) card = card.parentElement;
    const cr = card.getBoundingClientRect();
    [...side.children].forEach((ch) => { const r = ch.getBoundingClientRect();
      if (r.bottom > cr.bottom - 1 || r.right > cr.right + 0.5) res.overflow.push({ text: ch.textContent.slice(0, 50), by: Math.round(r.bottom - cr.bottom), r: R(r) }); });
    res.readout.text = side.innerText.replace(/\n+/g, ' | ');
    const cap = document.querySelector('[data-gate="caption"]');
    if (cap && parseFloat(getComputedStyle(cap).opacity) > 0) {
      const c = cap.getBoundingClientRect();
      [...side.children].forEach((ch) => { const r = ch.getBoundingClientRect(); const a = inter(r, c);
        if (a > 0) res.captionHits.push({ text: ch.textContent.slice(0, 40), frac: +(a / (r.width * r.height)).toFixed(3) }); });
      if (inter(cr, c) > 0) res.captionHits.push({ text: 'TOOL PANEL vs caption', gapPx: Math.round(c.top - cr.bottom) });
      res.readout.captionGap = Math.round(c.top - cr.bottom);
    }
  }
  // S9 stage svg (viewBox 0 0 660 300)
  const svg = document.querySelector('svg[viewBox="0 0 660 300"]');
  if (svg) {
    const texts = [...svg.querySelectorAll('text')];
    // screen-space boxes (labels may sit in transformed groups)
    const boxes = texts.map((t) => { const r = t.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = boxes[i], b = boxes[j];
      const ov = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
      if (ov > 0) res.textOverlap.push([texts[i].textContent, texts[j].textContent, +(ov / Math.min(a.width * a.height, b.width * b.height)).toFixed(3)]);
    }
    const geo = [...svg.querySelectorAll('path,line,ellipse,circle,polygon')];
    texts.forEach((t, i) => {
      const b = boxes[i], hits = new Set();
      // sample the glyph box, inset 1 px (descender/ascender slack)
      for (let gx = 0; gx <= 10; gx++) for (let gy = 1; gy <= 3; gy++) {
        const ps = new DOMPoint(b.x + 1 + (b.width - 2) * gx / 10, b.y + 1 + (b.height - 2) * gy / 4);   // screen px
        geo.forEach((g) => { const st = getComputedStyle(g).stroke; if (!st || st === 'none' || !g.isPointInStroke) return;
          const p = ps.matrixTransform(g.getScreenCTM().inverse());                                          // into g's user space
          if (g.isPointInStroke(p)) hits.add(g.tagName + (g.getAttribute('stroke-dasharray') ? '(dashed)' : '')); });
      }
      if (hits.size) res.strokeHits.push([t.textContent, [...hits]]);
    });
    res.stage = R(svg.getBoundingClientRect());
  }
  // rendered size and contrast of every visible text
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set(); let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement; if (!el || seen.has(el) || !n.textContent.trim()) continue; seen.add(el);
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    if (el.closest('[aria-live]') || el.closest('#__bundler_thumbnail') || el.closest('noscript') || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
    const op = opOf(el); if (op < 0.05) continue;
    let px;
    if (el instanceof SVGElement) { const bb = el.getBBox(); px = parseFloat(el.getAttribute('font-size') || cs.fontSize) * (bb.height ? r.height / bb.height : 1); }
    else { const sc = el.offsetWidth ? r.width / el.offsetWidth : 1; px = parseFloat(cs.fontSize) * sc; }
    if (px < 9) res.small.push([n.textContent.trim().slice(0, 40), +px.toFixed(2)]);
    const fgc = el instanceof SVGElement ? (el.getAttribute('fill') || cs.fill) : cs.color;
    const fg = rgba(fgc); const bg = bgOf(el);
    const f = blend(fg, fg[3] * op, bg);
    const L1 = lum(...f), L2 = lum(...bg); const c = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (c < 4.5) res.lowContrast.push([n.textContent.trim().slice(0, 40), +c.toFixed(2), fgc, op.toFixed(2)]);
  }
  // PPR-AT-041-1: correlation of the E and H trace displacements (up = positive about each baseline)
  if (svg) {
    const paths = [...svg.querySelectorAll('path')].filter((p) => (p.getAttribute('d') || '').split('L').length > 150);
    if (paths.length >= 2) {
      const pts = (p, y0) => p.getAttribute('d').replace('M', '').split('L').map((s) => y0 - parseFloat(s.trim().split(/\s+/)[1]));
      const a = pts(paths[0], 84), b = pts(paths[1], 172);
      const ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length;
      let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
      res.traceCorr = +(sab / Math.sqrt(saa * sbb)).toFixed(4);
    }
    res.labels = [...svg.querySelectorAll('text')].map((t) => t.textContent);
  }
  res.sr = [...document.querySelectorAll('[aria-live]')].map((e) => e.textContent).join(' | ');
  // S10: every problem card's children inside the card
  document.querySelectorAll('div').forEach((card) => {
    const cs = getComputedStyle(card);
    if (cs.borderRadius !== '10px' || cs.position === 'absolute') return;
    const cr = card.getBoundingClientRect();
    [...card.querySelectorAll('span,div,input')].forEach((e) => { const r = e.getBoundingClientRect();
      if (r.width && r.height && (r.bottom > cr.bottom + 0.5 || r.right > cr.right + 0.5)) res.overflow.push({ text: 'card: ' + (e.textContent || e.getAttribute('aria-label') || '').slice(0, 40), by: Math.round(r.bottom - cr.bottom) }); });
  });
  return res;
}

async function act(page, a) {
  if (a[0] === 'btn') {
    const el = page.locator('[role="button"]', { hasText: a[1] }).first();
    await el.click();
  } else if (a[0] === 'range') {
    await page.evaluate(([label, v]) => {
      const el = document.querySelector('input[type=range][aria-label="' + label + '"]');
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true }));
    }, [a[1], a[2]]);
  }
  await page.waitForTimeout(150);
}

(async () => {
  const browser = await chromium.launch();
  const report = { file: FILE, net: [], console: [], states: {}, focus: {} };
  for (const v of VIEWS) {
    for (const st of STATES) {
      const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr });
      const page = await ctx.newPage();
      await page.route('**/*', (r) => { const u = r.request().url(); if (/^(file|data|blob):/.test(u)) return r.continue(); report.net.push(u); return r.abort(); });
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') report.console.push(v.id + ' ' + st.id + ' ' + m.text().slice(0, 200)); });
      page.on('pageerror', (e) => report.console.push(v.id + ' ' + st.id + ' PAGEERROR ' + e.message.slice(0, 200)));
      await page.goto('file://' + FILE + st.hash);
      await page.waitForFunction(() => !!document.querySelector('svg[data-om-exportable-video-with-duration-secs]') && document.body.innerText.length > 200, null, { timeout: 30000 });
      await page.waitForTimeout(1500);
      await page.waitForTimeout(400);
      if (st.t != null) {
        await page.evaluate((t) => { const s = document.querySelector('svg[data-om-exportable-video-with-duration-secs]');
          s.dispatchEvent(new CustomEvent('data-om-seek-to-time-frame', { detail: { time: t } })); }, st.t);
        await page.waitForTimeout(500);
      }
      for (const a of st.act || []) await act(page, a);
      await page.mouse.move(2, 2);
      await page.waitForTimeout(250);
      const m = await page.evaluate(measure);
      report.states[v.id + ' ' + st.id] = m;
      await page.screenshot({ path: path.join(OUT, v.id + '_' + st.id + '.png') });
      if (st.id === 'd9-ex' || st.id === 'd10-ex') {
        const walk = [];
        await page.locator('body').click({ position: { x: 3, y: 3 } });
        for (let i = 0; i < 22; i++) {
          await page.keyboard.press('Tab'); await page.waitForTimeout(60);
          walk.push(await page.evaluate(() => {
            const a = document.activeElement; if (!a || a === document.body) return null;
            const tgt = (a.matches('input[type=range]') && a.closest('.rfp-knob')) || a;
            const cs = getComputedStyle(tgt);
            return { el: a.tagName + (a.getAttribute('role') ? '[' + a.getAttribute('role') + ']' : ''),
              name: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 30),
              outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor };
          }));
        }
        report.focus[v.id + ' ' + st.id] = walk;
        await page.screenshot({ path: path.join(OUT, v.id + '_' + st.id + '_focus.png') });
      }
      await ctx.close();
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  // summary
  let fails = 0;
  for (const [k, m] of Object.entries(report.states)) {
    const bad = [];
    if (m.overflow.length) bad.push('OVERFLOW ' + JSON.stringify(m.overflow));
    if (m.captionHits.length) bad.push('CAPTION ' + JSON.stringify(m.captionHits));
    if (m.textOverlap.length) bad.push('TEXT/TEXT ' + JSON.stringify(m.textOverlap));
    if (m.strokeHits.length) bad.push('STROKE ' + JSON.stringify(m.strokeHits));
    if (m.small.length) bad.push('SMALL ' + JSON.stringify(m.small));
    if (m.lowContrast.length) bad.push('CONTRAST ' + JSON.stringify(m.lowContrast));
    if (m.traceCorr != null && m.traceCorr < 0.999) bad.push('E/H CORRELATION ' + m.traceCorr);
    if (bad.length) fails++;
    console.log((bad.length ? 'FAIL ' : 'ok   ') + k + (m.traceCorr != null ? ' corr=' + m.traceCorr : '') + (bad.length ? '\n   ' + bad.join('\n   ') : ''));
    console.log('      sr: ' + m.sr.slice(0, 170));
  }
  for (const [k, w] of Object.entries(report.focus)) {
    console.log('focus ' + k); w.filter(Boolean).forEach((x) => console.log('   ' + x.el + ' "' + x.name + '" ' + x.outline));
  }
  console.log('network requests blocked: ' + report.net.length + (report.net.length ? ' ' + [...new Set(report.net)].join(' ') : ''));
  console.log('console errors/warnings: ' + report.console.length); report.console.slice(0, 10).forEach((c) => console.log('   ' + c));
  console.log('states failing: ' + fails + ' of ' + Object.keys(report.states).length);
})();
