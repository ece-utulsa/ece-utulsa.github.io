// Overlap gate for shell v0.2 lectures (C3a, C3b): on every screen, after every beat, at both ends of every slider in the
// readout strip, and in every Lab / Experiments drawing, no two visible SVG labels may overlap and none may fall outside
// the drawing, and no zone (board, panel, narration) may cut off its content. At 1366×768 the page must not scroll; at 125 % zoom (CSS 1093×614) the shell's narrow layout stacks the
// zones and may scroll vertically (same rule as shell v0.1) but never sideways.
// Label boxes are ink boxes: each run's em box narrowed to the glyphs' measured ascent and descent (canvas measureText),
// so two lines of text set close together do not count as overlapping unless their glyphs do.
// Usage: node tests/overlap_gate.js <lecture.html> [...]   Exit code 1 on any failure.
const { chromium } = require('playwright');
const { pageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const VIEWPORTS = [{ name: '1366x768', width: 1366, height: 768, scale: 1, noScroll: true }, { name: '125%', width: 1093, height: 614, scale: 1.25, noScroll: false }];
const MIN_OVERLAP_PX2 = 6;        /* px², smaller intersections are anti-aliasing contact, not overlap */
const EDGE_TOL = 1;               /* px, a label may touch the drawing edge */
const MAX_BEATS = 6;              /* beats per screen walked (no slide has more than three cues; waits add retries) */

/** In-page check: returns a list of problems for the current state. */
function inPage(c) {
  const EDGE_TOL = c.edge, MIN_OVERLAP_PX2 = c.min, ctx = document.createElement('canvas').getContext('2d');
  const out = [], svg = document.getElementById('fig');
  /* zones that hide overflow must not cut off their content (board, panel, narration) */
  ['board', 'panel', 'narr'].forEach(id => { const z = document.getElementById(id); if (z && z.offsetParent && z.scrollHeight > z.clientHeight + 1) out.push('clipped: #' + id + ' (' + z.scrollHeight + ' > ' + z.clientHeight + ')'); });
  if (!svg || svg.hasAttribute('hidden')) return out;
  const el = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, m = svg.getScreenCTM();
  /* the drawing is the viewBox mapped to the screen, cut to the element (the element may be letterboxed wider) */
  const box = { left: Math.max(el.left, m.e + vb.x * m.a), right: Math.min(el.right, m.e + (vb.x + vb.width) * m.a), top: Math.max(el.top, m.f + vb.y * m.d), bottom: Math.min(el.bottom, m.f + (vb.y + vb.height) * m.d) };
  /** Is the element actually drawn (no hidden ancestor, non-zero opacity)? */
  function drawn(el) {
    for (let e = el; e && e !== svg; e = e.parentNode) {
      if (e.hasAttribute && e.hasAttribute('hidden')) return false;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      if (e.getAttribute && e.getAttribute('opacity') === '0') return false;
    }
    return true;
  }
  /** Ink box of one run (a text node or tspan) from its em box and the glyph metrics of its font. */
  function ink(node, el) {
    const str = node.textContent; if (!str.trim()) return null;
    let r; if (node.nodeType === 3) { const rg = document.createRange(); rg.selectNodeContents(node); r = rg.getBoundingClientRect(); } else r = node.getBoundingClientRect();
    if (!r.width) return null;
    const cs = getComputedStyle(el);
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const m = ctx.measureText(str), em = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent, k = r.height / em, base = r.top + m.fontBoundingBoxAscent * k;
    return { left: r.left, right: r.right, top: base - m.actualBoundingBoxAscent * k, bottom: base + m.actualBoundingBoxDescent * k };
  }
  /** Union of the ink boxes of a text element's runs. */
  function inkBox(t) {
    const runs = [...t.childNodes].map(n => ink(n, n.nodeType === 3 ? t : n)).filter(Boolean);
    if (!runs.length) return t.getBoundingClientRect();
    return runs.reduce((a, b) => ({ left: Math.min(a.left, b.left), right: Math.max(a.right, b.right), top: Math.min(a.top, b.top), bottom: Math.max(a.bottom, b.bottom) }));
  }
  const texts = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && drawn(t)).map(t => ({ t: t.textContent.trim(), r: inkBox(t) }));
  texts.forEach(a => {
    if (a.r.left < box.left - EDGE_TOL || a.r.right > box.right + EDGE_TOL || a.r.top < box.top - EDGE_TOL || a.r.bottom > box.bottom + EDGE_TOL) out.push('outside drawing: "' + a.t + '"');
  });
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i].r, b = texts[j].r;
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 0 && h > 0 && w * h > MIN_OVERLAP_PX2) out.push('overlap: "' + texts[i].t + '" × "' + texts[j].t + '" ' + w.toFixed(1) + 'x' + h.toFixed(1));
  }
  const se = document.scrollingElement;
  if ((c.noScroll && se.scrollHeight > innerHeight + 1) || se.scrollWidth > innerWidth + 1) out.push('page scrolls (' + se.scrollWidth + '×' + se.scrollHeight + ')');
  return out;
}

(async () => {
  const files = process.argv.slice(2);
  const browser = await chromium.launch();
  let failures = 0, checks = 0;
  for (const file of files) {
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.scale, reducedMotion: 'reduce' });
      const errs = []; page.on('pageerror', e => errs.push(String(e)));
      await page.goto(await pageUrl(file)); await page.waitForTimeout(200);
      const seen = new Set();
      /** Check the current state and record problems under label. */
      async function check(label) {
        checks++;
        const probs = await page.evaluate(inPage, { edge: EDGE_TOL, min: MIN_OVERLAP_PX2, noScroll: vp.noScroll });
        probs.forEach(p => { const k = label + ' ' + p; if (!seen.has(p + label.split(' ')[0])) { seen.add(p + label.split(' ')[0]); console.log('FAIL [' + vp.name + '] ' + k); failures++; } });
      }
      /** Push every slider in the strip to its minimum and maximum, checking at each end, then restore it. */
      async function sliderEnds(label) {
        const n = await page.$$eval('#strip input[type=range]', l => l.length);
        for (let k = 0; k < n; k++) {
          for (const end of ['min', 'max']) {
            await page.$$eval('#strip input[type=range]', (l, a) => { const s = l[a.k]; s.value = s[a.end]; s.dispatchEvent(new Event('input', { bubbles: true })); }, { k, end });
            await page.waitForTimeout(60); await check(label + ' slider' + k + '=' + end);
          }
        }
      }
      /** Answer whatever the narration waits for (Show the answer, or the first option). */
      async function answer() {
        await page.evaluate(() => { const b = [...document.querySelectorAll('#board button')].filter(x => x.offsetParent && /Show the answer/.test(x.textContent))[0] || [...document.querySelectorAll('#board .box:not(.done) .choices button')].filter(x => x.offsetParent)[0]; if (b) b.click(); });
        await page.waitForTimeout(80);
      }
      const n = Number(await page.getAttribute('#nav', 'data-slides'));
      for (let k = 0; k < n; k++) {
        const pos = await page.textContent('#pos');
        await check(pos + ' beat 0');
        for (let s = 1, tries = 0; s <= MAX_BEATS && tries < MAX_BEATS * 2; tries++) {
          if (!(await page.isVisible('#step'))) break;
          await page.click('#step'); await page.waitForTimeout(80);
          const st = await page.textContent('#narrStatus');
          if (/Answer the question/.test(st)) { await answer(); continue; }
          await check(pos + ' beat ' + s);
          if (/last cue/.test(st)) break;
          s++;
        }
        await sliderEnds(pos);
        if (k < n - 1) { await page.click('#next'); await page.waitForTimeout(80); }
      }
      for (const tab of ['lab', 'exp']) {
        await page.click('.tab[data-page=' + tab + ']'); await page.waitForTimeout(120);
        const views = await page.$$eval('#board .choices[aria-label=Drawing] button', l => l.length);
        for (let v = 0; v < Math.max(1, views); v++) {
          if (views) { await page.$$eval('#board .choices[aria-label=Drawing] button', (l, i) => l[i].click(), v); await page.waitForTimeout(120); }
          const loops = await page.$$eval('#board .choices[aria-label="Loop to walk"] button', l => l.length);
          for (let q = 0; q < Math.max(1, loops); q++) {
            if (loops) { await page.$$eval('#board .choices[aria-label="Loop to walk"] button', (l, i) => l[i].click(), q); await page.waitForTimeout(60); }
            await check(tab + ' view' + v + ' loop' + q);
          }
          await sliderEnds(tab + ' view' + v);
        }
      }
      if (errs.length) { console.log('FAIL [' + vp.name + '] page errors: ' + errs.join(' | ')); failures++; }
      await page.close();
    }
    console.log((failures ? 'so far ' + failures + ' failure(s)' : 'clean') + ' after ' + file.split('/').pop());
  }
  await browser.close();
  console.log(failures ? 'OVERLAP GATE: FAIL (' + failures + ' problems, ' + checks + ' states checked)' : 'OVERLAP GATE: PASS (' + checks + ' states checked)');
  process.exit(failures ? 1 : 0);
})();
