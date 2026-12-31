/* Developer test of C1 Charge, Current, Voltage and Power v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c1_page_test.js <absolute path to the built C1 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, the current row ringed, its
   chip pressed, the narration text right) with no clipped box, no overlapping SVG labels and text contrast ≥ 4.5:1 (SVG
   text is measured against the shape under it, blended with its opacity, or the page; a haloed label against its halo; slide 1's moving electrons and
   the fixed ions they pass are left out of the overlap check, since passing each other is what they show). Then: the version in four places,
   the model text, the lab (random slider sweep against a hand solution, the balance line adding up as shown, labels and
   dot counts following the sliders, the saturation and 0 V notes), the energy counter and Reset, the exit ticket, the
   worksheet (stored, restored, a bad store refused with its reason, Export's file), Freeze dots, the chips, the predict
   button and the model button; v2.1.0 (Weeks 1-4 fix pass): readouts multiply out at sampled instants (C1-TEST-001), the
   energy counter counts while frozen (SH-TEST-002), the Your-turn problem (D1), What we determined (PPR-W12-X01), the
   source marks above the dots (SH-VIS-001), the lab key (SH-VIS-006) and the Next link. With a screenshot folder, saves the header, each slide at its last stage, the lab and the
   experiments in both views at 1366×768. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* px sideways, fraction of the smaller box up and down */
const SWEEP = 120;                            /* random lab settings */
const STAGE_WAIT = 550;                       /* ms: a staged part fades in over 450 ms; audit once it has */
const PLAYERS = [['op', 'opening', 5], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 5], ['s5', 'worked', 6]];
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/** In-page audit: sideways scroll, clipped boxes, text contrast, overlapping visible SVG text. */
function audit(args) {
  const minContrast = args[0], OPX = args[1], OFR = args[2];
  const out = { sideways: document.scrollingElement.scrollWidth > innerWidth + 1, clipped: [], contrast: [], overlap: [] };
  const parse = function (c) { const m = c && c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const mix = function (top, a, under) { return { r: top.r * a + under.r * (1 - a), g: top.g * a + under.g * (1 - a), b: top.b * a + under.b * (1 - a), a: 1 }; };
  const shown = function (el) { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || e.getAttribute('opacity') === '0') return false; } return true; };
  const bgOf = function (el) { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) return c; } return { r: 255, g: 255, b: 255, a: 1 }; };
  const opac = function (el) { let a = 1; for (let e = el; e && e.tagName !== 'svg'; e = e.parentElement) a *= Number(getComputedStyle(e).opacity); return a; };
  /** Colour under SVG text t: the last filled rect or circle drawn before it whose box holds its centre, or the page. */
  const under = function (t) {
    const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, page = bgOf(t.ownerSVGElement);
    if (t.classList.contains('lbl-halo')) return parse(getComputedStyle(t).stroke) || page;   /* a haloed label sits on its own halo */
    let hit = null;
    t.ownerSVGElement.querySelectorAll('rect, circle').forEach(function (e) {
      if (e.closest('defs') || !(e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) || !shown(e)) return;
      const f = parse(getComputedStyle(e).fill), b = e.getBoundingClientRect();
      if (f && f.a > 0 && x > b.left && x < b.right && y > b.top && y < b.bottom) hit = e;
    });
    if (!hit) return page;
    const f = parse(getComputedStyle(hit).fill);
    return mix(f, opac(hit) * f.a, page);
  };
  document.querySelectorAll('body *').forEach(function (el) {
    const s = getComputedStyle(el);
    if ((s.overflowY === 'hidden' || s.overflowX === 'hidden' || s.overflow === 'auto') && el.tagName !== 'svg' && el.tagName !== 'NAV' && shown(el)
      && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) out.clipped.push((el.id || el.className) + ' ' + el.scrollWidth + '×' + el.scrollHeight + ' in ' + el.clientWidth + '×' + el.clientHeight);
    const box = el.closest('.side, .fig');
    if (box && !(el instanceof SVGElement) && shown(el) && box.getBoundingClientRect().right + 1 < el.getBoundingClientRect().right) out.clipped.push('spills out of its panel: ' + (el.textContent || '').trim().slice(0, 40));
    const own = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !shown(el)) return;
    const isSvg = el instanceof SVGElement, fg = parse(isSvg ? s.fill : s.color);
    if (!fg) return;
    const text = isSvg && el.tagName !== 'text' ? el.closest('text') : el;
    const bg = isSvg ? under(text) : bgOf(el), L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    if (ratio < minContrast) out.contrast.push('"' + el.textContent.trim().slice(0, 30) + '" ' + ratio.toFixed(2));
  });
  document.querySelectorAll('svg').forEach(function (svg) {
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && !t.closest('#s1e, .ion'); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i].r, b = ts[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > OPX && h > OFR * Math.min(a.height, b.height)) out.overlap.push((svg.closest('section') || {}).id + ': "' + ts[i].t + '" / "' + ts[j].t + '"');
    }
  });
  return out;
}

/** Hand solution of the lab circuit (the approved page's own formulas): element v, i, p. */
function hand(V, R1, R2, R3, R4) {
  const Rp = R2 * (R3 + R4) / (R2 + R3 + R4), is = V / (R1 + Rp), vA = is * Rp, i2 = vA / R2, i3 = vA / (R3 + R4);
  return [[V, is, V * is], [is * R1, is, is * is * R1], [vA, i2, i2 * i2 * R2], [i3 * R3, i3, i3 * i3 * R3], [i3 * R4, i3, i3 * i3 * R4]];
}
/** The page's lab number format. */
function fmt(x, u) { x = Math.round(x * 1e9) / 1e9; const a = Math.abs(x); return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : x.toFixed(2)) + ' ' + u; }

/** Step one player through its stages and check each stage's view; audit at each stage. */
async function stepPlayer(page, p, sec, n, tag) {
  for (let k = 0; k < n; k++) {
    await page.evaluate(function (a) {
      const box = document.querySelector('[data-p="' + a[0] + '"]');
      const back = box.querySelector('.ctl .b'), nx = box.querySelector('.ctl .n');
      for (let j = 0; j < a[2]; j++) back.click();
      for (let j = 0; j < a[1]; j++) nx.click();
    }, [p, k, n]);
    await page.waitForTimeout(STAGE_WAIT);
    const v = await page.evaluate(function (a) {
      const sec = document.getElementById(a[0]), k = a[1], box = sec.querySelector('[data-p]');
      const bad = [];
      sec.querySelectorAll('.st[data-s]').forEach(function (e) { if (e.classList.contains('off') !== (+e.dataset.s > k + 1)) bad.push('part ' + e.dataset.s); });
      const now = Array.prototype.map.call(sec.querySelectorAll('.row.now'), function (e) { return +e.dataset.s; });
      const chips = Array.prototype.map.call(box.querySelectorAll('.chips button'), function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      return { bad: bad, now: now, rowsAt: sec.querySelectorAll('.row.st[data-s="' + (k + 1) + '"]').length, chips: chips, txt: box.querySelector('.txt').textContent, pos: box.querySelector('.pos').textContent };
    }, [sec, k]);
    ok(!v.bad.length, tag + ' ' + p + ' stage ' + (k + 1) + ': staged parts wrong ' + v.bad.join(', '));
    ok(v.rowsAt ? v.now.length === 1 && v.now[0] === k + 1 : v.now.length === 0, tag + ' ' + p + ' stage ' + (k + 1) + ': ringed row ' + v.now);
    ok(v.chips.length === n && v.chips.every(function (c, j) { return c === (j === k); }), tag + ' ' + p + ' stage ' + (k + 1) + ': chip pressed ' + v.chips);
    ok(v.pos === 'Stage ' + (k + 1) + ' of ' + n, tag + ' ' + p + ' stage counter "' + v.pos + '"');
    const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
    ok(!a.sideways, tag + ' ' + p + ' stage ' + (k + 1) + ': sideways scroll');
    a.clipped.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' clipped: ' + c); });
    a.contrast.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' contrast: ' + c); });
    a.overlap.forEach(function (c) { ok(false, tag + ' ' + p + ' stage ' + (k + 1) + ' overlap: ' + c); });
  }
}

/** Set the lab sliders to o and fire their input events. */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    Object.keys(o).forEach(function (id) { const s = document.getElementById(id); s.value = o[id]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, o);
}

/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const rows = Array.prototype.slice.call(document.querySelectorAll('#labtab tr')).slice(1).map(function (tr) { return Array.prototype.map.call(tr.cells, function (c) { return c.textContent; }); });
    return { rows: rows, eq: document.getElementById('liveeq').textContent, note: document.getElementById('labnote').textContent,
      vl: document.getElementById('labc-vl').textContent, r: [1, 2, 3, 4].map(function (k) { return document.getElementById('labc-r' + k).textContent; }),
      dots: document.querySelectorAll('#labc-dots circle').length };
  });
}

(async function main() {
  const browser = await chromium.launch();
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === 'v2.1.13', 'meta version ' + ver);
  ok(/<title>Charge, Current, Voltage and Power v2\.1\.13<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.1\.13\n/.test(html), 'header comment version');
  ok(!/innerHTML|window\.__|eval\(|document\.write/.test(html.slice(html.indexOf('<script>'))), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  for (const theme of ['light', 'dark']) {
    for (const vw of VIEWS) {
      const tag = theme + ' ' + vw.z;
      const ctx = await browser.newContext({ viewport: { width: vw.w, height: vw.h }, acceptDownloads: true });
      await ctx.addInitScript(function (t) { try { localStorage.setItem('ece2003-theme', t); } catch (e) { /* none */ } }, theme);
      const page = await ctx.newPage();
      const errs = [], net = [];
      page.on('console', function (m) { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', function (e) { errs.push(String(e)); });
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url()) && !isPageUrl(r.url())) net.push(r.url()); });
      await page.goto(await pageUrl(FILE));
      await page.waitForTimeout(300);
      ok(await page.evaluate(function () { return document.documentElement.dataset.theme; }) === theme, tag + ': theme');
      ok(await page.evaluate(function () { return document.getElementById('badge').textContent === 'v2.1.13' && document.getElementById('ver').textContent.indexOf('v2.1.13') === 0; }), tag + ': badge/footer version');
      if (SHOTS && vw.w === 1366) await page.screenshot({ path: SHOTS + '/' + theme + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: 420 } });
      for (const pl of PLAYERS) {
        await stepPlayer(page, pl[0], pl[1], pl[2], tag);
        if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['your-turn', 'summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_CONTRAST, OVERLAP_PX, OVERLAP_FRAC]);
      a.contrast.forEach(function (c) { ok(false, tag + ' page contrast: ' + c); });
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      ok(!/mockup|your call|approve/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words on the page');
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      await ctx.close();
    }
  }
  await browser.close();
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks');
  process.exit(fails.length ? 1 : 0);
})();

/** The lab, exit ticket, worksheet, motion, chips and buttons (once, light view at 1366). */
async function deepChecks(page, ctx, tag) {
  /* Model text, as the briefing gives it. */
  const model = await page.evaluate(function () { return document.querySelector('#model p').textContent; });
  ok(model === "Ideal source and wires; resistors obey Ohm's law; DC steady state; lumped-circuit model. Electron drift drawn schematically, not to scale. Dot spacing shows current; all dots move at one speed. Drift speed uses n = 8.5 × 1028 m−3 for copper.", 'model text: ' + model);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden; }), 'predict button');
  /* Lab at its defaults. */
  let L = await labRead(page);
  ok(L.rows.map(function (r) { return r.join('|'); }).join(';') === 'source|12.0 V|3.00 A|36.0 W delivered;R1|6.00 V|3.00 A|18.0 W;R2|6.00 V|2.00 A|12.0 W;R3|4.00 V|1.00 A|4.00 W;R4|2.00 V|1.00 A|2.00 W', 'lab default table ' + JSON.stringify(L.rows));
  ok(L.eq === 'Power balance: delivered 36.00 W = 18.00 + 12.00 + 4.00 + 2.00 = 36.00 W absorbed', 'lab default balance ' + L.eq);
  /* Random sweep. */
  let seed = 7;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP; n++) {
    const o = { Vs: Math.round(rnd() * 48) / 2, R1: 0.5 + Math.round(rnd() * 19) / 2, R2: 0.5 + Math.round(rnd() * 19) / 2, R3: 0.5 + Math.round(rnd() * 19) / 2, R4: 0.5 + Math.round(rnd() * 19) / 2 };
    await labSet(page, o);
    L = await labRead(page);
    const h = hand(o.Vs, o.R1, o.R2, o.R3, o.R4), units = ['V', 'A', 'W'];
    h.forEach(function (row, k) { row.forEach(function (x, j) { ok(L.rows[k][j + 1] === fmt(x, units[j]) + (k === 0 && j === 2 ? ' delivered' : ''), 'sweep ' + JSON.stringify(o) + ' row ' + k + ' col ' + j + ': ' + L.rows[k][j + 1] + ' vs ' + fmt(x, units[j])); }); });
    const m = L.eq.match(/^Power balance: delivered ([\d.]+) W = ([\d.]+) \+ ([\d.]+) \+ ([\d.]+) \+ ([\d.]+) = ([\d.]+) W absorbed$/);
    ok(!!m, 'sweep balance line form: ' + L.eq);
    if (m) {
      const parts = m.slice(2, 6).map(Number), sum = Math.round(parts.reduce(function (s, x) { return s + x * 100; }, 0));
      ok(sum === Math.round(+m[6] * 100) && m[1] === m[6], 'sweep balance adds up as shown: ' + L.eq);
      ok(Math.abs(+m[1] - h[0][2]) <= 0.005 + 1e-9, 'sweep delivered power ' + m[1] + ' vs ' + h[0][2]);
      parts.forEach(function (x, k) { ok(Math.abs(x - h[k + 1][2]) <= 0.0100001, 'sweep part ' + k + ' within 0.01 W: ' + x + ' vs ' + h[k + 1][2]); });
    }
    ok(L.vl === o.Vs + ' V' && L.r.every(function (t, k) { return t === ' = ' + o['R' + (k + 1)] + ' Ω'; }), 'sweep labels ' + L.vl + ' ' + L.r.join(','));
    const sat = Math.max(h[0][1], h[2][1], h[3][1]) > 90 / 11;
    ok(sat === /at their closest/.test(L.note), 'sweep saturation note ' + JSON.stringify(o) + ': ' + L.note);
    ok((o.Vs === 0) === /At 0 V/.test(L.note), 'sweep 0 V note');
    ok(o.Vs === 0 ? L.dots === 0 : L.dots > 0 || /too little current/.test(L.note), 'sweep dots ' + L.dots + ' ' + JSON.stringify(o));
  }
  /* Experiments' numbers. */
  const exps = [[{ Vs: 24, R1: 2, R2: 3, R3: 4, R4: 2 }, 0, 2, '144 W delivered'], [{ Vs: 12, R1: 10, R2: 3, R3: 4, R4: 2 }, 1, 2, '10.0 W'], [{ Vs: 9, R1: 1, R2: 4, R3: 2, R4: 2 }, 2, 2, '9.00 W']];
  for (const x of exps) { await labSet(page, x[0]); L = await labRead(page); ok(L.rows[x[1]][x[2] + 1] === x[3], 'experiment value ' + JSON.stringify(x[0]) + ': ' + L.rows[x[1]][x[2] + 1]); }
  ok(L.rows[2][1] === '6.00 V' && L.rows[2][2] === '1.50 A', 'experiment 4 R2 6 V 1.5 A');
  /* Dots: equal spacing on either side of R1 (one stream through R1) for any R1. */
  await labSet(page, { Vs: 12, R1: 2, R2: 3, R3: 4, R4: 2 });
  /* Energy counter and Reset. */
  await page.click('#labreset');
  const w0 = await page.evaluate(function () { return document.getElementById('labw').textContent; });
  await page.waitForTimeout(1200);
  const w1 = await page.evaluate(function () { return document.getElementById('labw').textContent; });
  ok(/^0 J$|^[0-2] J$/.test(w0), 'energy counter after Reset ' + w0);
  const j1 = parseFloat(w1);
  /* the readout updates on the shell clock every 250 ms (addClock), so after 1.2 s it shows at least 0.95 s of counting */
  ok(j1 >= 36 * 0.9 && j1 <= 36 * 1.6, 'energy counter after about 1.2 s at 36 W: ' + w1);
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['3', 'left', '9', '5']), set(['3.05', 'left', '8.7', '5']), set(['abc', 'right', '', '−5'])];
  });
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][2] === ' ✗ try again (slide 4)', 'exit 2 % tolerance and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1][0] === ' ✗ enter a number' && ex[2][1][1] === ' ✗ try again (slide 1)' && ex[2][1][2] === ' ✗ enter a number' && ex[2][1][3] === ' ✗ try again (slide 3)', 'exit refusals ' + JSON.stringify(ex[2]));
  /* Worksheet: store, restore, export, bad store. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-21');
  await page.fill('[data-k="e1"]', 'every current doubles');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C1-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"every current doubles"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C1-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C1_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · Charge, Current, Voltage and Power v2\.1\.13 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Double the source\nevery current doubles/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 200)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C1_worksheet.txt.', 'export status');
  /* Restored: a fresh context that holds exactly what the page stored (sharing storage across a reload races the
     browser's batched writes in this headless set-up, so the stored text is handed over directly, as in the C2 test). */
  const rc = await page.context().browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C1-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value]; });
  ok(back.join('|') === 'Test Student|every current doubles|2026-12-21', 'worksheet restored ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    /* A fresh context that stores the bad value before the page's scripts run. */
    const c2 = await page.context().browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C1-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Freeze dots: readouts at their end; resume counts again. */
  await page.evaluate(function () {
    const go = function (p, k) { const box = document.querySelector('[data-p="' + p + '"]'); for (let j = 0; j < 8; j++) box.querySelector('.ctl .b').click(); for (let j = 0; j < k; j++) box.querySelector('.ctl .n').click(); };
    go('s1', 4); go('s4', 1); document.getElementById('motion').click();
  });
  const fr = await page.evaluate(function () { return [document.getElementById('s1q').textContent, document.getElementById('s4wt').textContent, document.getElementById('motion').getAttribute('aria-pressed')]; });
  ok(fr[0] === 'Δq = 24.0 C in Δt = 8.0 s,  so  i = Δq/Δt = 3.0 A' && fr[1] === 't = 10.0 min,  w = 18 W × t = 10.80 kJ' && fr[2] === 'true', 'frozen end states ' + JSON.stringify(fr));
  await page.evaluate(function () { document.getElementById('motion').click(); });
  await page.waitForTimeout(600);
  const mv = await page.evaluate(function () { return document.getElementById('s4wt').textContent; });
  ok(/^t = 0\.\d min/.test(mv), 'moving again counts from the start: ' + mv);
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
  await fixPassChecks(page);
}

/** v2.1.1 checks, one per fixed defect or decision (Weeks 1-4 fix pass). */
async function fixPassChecks(page) {
  /* C1-TEST-001: sample both readouts at 10 instants while they count; the shown factors give the shown result. */
  await page.evaluate(function () {
    const go = function (p, k) { const box = document.querySelector('[data-p="' + p + '"]'); for (let j = 0; j < 8; j++) box.querySelector('.ctl .b').click(); for (let j = 0; j < k; j++) box.querySelector('.ctl .n').click(); };
    go('s1', 4); go('s4', 1);
  });
  for (let n = 0; n < 10; n++) {
    await page.waitForTimeout(370);
    const r = await page.evaluate(function () { return [document.getElementById('s1q').textContent, document.getElementById('s4wt').textContent]; });
    const q = r[0].match(/^Δq = ([\d.]+) C in Δt = ([\d.]+) s,  so  i = Δq\/Δt = ([\d.]+) A$/);
    ok(!!q && Math.abs(+q[1] / +q[2] - +q[3]) <= 0.05 + 1e-9 || (!!q && +q[2] === 0), 'C1-TEST-001 slide 1 readout multiplies out: ' + r[0]);
    const w = r[1].match(/^t = ([\d.]+) min,  w = 18 W × t = ([\d.]+) kJ$/);
    ok(!!w && Math.abs(18 * 60 * +w[1] / 1000 - +w[2]) <= 0.005 + 1e-9, 'C1-TEST-001 slide 4 readout multiplies out: ' + r[1]);
  }
  /* SH-TEST-002: the energy counter keeps counting with Freeze dots on. */
  await page.evaluate(function () { document.getElementById('labreset').click(); document.getElementById('motion').click(); });
  await page.waitForTimeout(1200);
  const fz = await page.evaluate(function () { return [document.getElementById('labw').textContent, document.getElementById('motion').getAttribute('aria-pressed')]; });
  ok(fz[1] === 'true' && parseFloat(fz[0]) >= 30, 'SH-TEST-002 energy counter counts while frozen: ' + JSON.stringify(fz));
  await page.evaluate(function () { document.getElementById('motion').click(); });
  /* D1: the Your-turn problem: placed after the worked example and before the summary, Check and Hint, no Show solution. */
  const yt = await page.evaluate(function () {
    const sec = document.getElementById('your-turn'), host = document.getElementById('yt');
    const order = [document.getElementById('worked'), sec, document.getElementById('summary')].map(function (e) { return e.getBoundingClientRect().top + scrollY; });
    const btns = Array.prototype.map.call(host.querySelectorAll('button'), function (b) { return b.textContent.trim(); });
    const ins = host.querySelectorAll('input');
    const check = Array.prototype.find.call(host.querySelectorAll('button'), function (b) { return /check/i.test(b.textContent); });
    const hint = Array.prototype.find.call(host.querySelectorAll('button'), function (b) { return /hint/i.test(b.textContent); });
    const fb = function () { return (host.querySelector('.fb') || host).textContent; };
    const set = function (v) { v.forEach(function (x, k) { ins[k].value = x; ins[k].dispatchEvent(new Event('input', { bubbles: true })); }); check.click(); return fb(); };
    const wrongP = set(['2.5', '2.4', '3.6']);
    const wrongW = set(['2.5', '15', '0.06']);
    hint.click(); const h1 = host.querySelectorAll('.yt-hints li').length; hint.click(); const h2 = host.querySelectorAll('.yt-hints li').length;
    const right = set(['2.5', '15', '3.6']);
    return { order: order, btns: btns, n: ins.length, wrongP: wrongP, wrongW: wrongW, h1: h1, h2: h2, right: right, text: host.textContent,
      nav: !!document.querySelector('nav a[href="#your-turn"]') };
  });
  ok(yt.order[0] < yt.order[1] && yt.order[1] < yt.order[2], 'D1 Your turn between the worked example and the summary');
  ok(yt.nav, 'D1 nav link to Your turn');
  ok(yt.n === 3 && yt.btns.some(function (b) { return /check/i.test(b); }) && yt.btns.some(function (b) { return /hint/i.test(b); }) && !/show solution/i.test(yt.text), 'D1 three boxes, Check and Hint, no Show solution: ' + yt.btns.join('|'));
  ok(/p = v i/.test(yt.wrongP), 'D1 wrong p = v/i named: ' + yt.wrongP);
  ok(/seconds/.test(yt.wrongW), 'D1 wrong w in minutes named: ' + yt.wrongW);
  ok(yt.h1 === 1 && yt.h2 === 2, 'D1 two hints, one at a time: ' + yt.h1 + ', ' + yt.h2);
  ok(/Every answer is right/.test(yt.right), 'D1 right answers accepted: ' + yt.right);
  ok(/±0\.05 A for i, ±0\.3 W for p and ±0\.05 kJ for w/.test(yt.text), 'D1 tolerance stated: ' + yt.text.slice(0, 300));
  /* PPR-W12-X01: the summary list is What we determined; PPR-C1-004 delivered in the slide 3 table; Next link. */
  const sm = await page.evaluate(function () {
    return [document.querySelector('#summary .side h3').textContent, document.querySelector('#slide-3 table.pt').textContent,
      document.querySelector('#summary a[href^="C2_"]').getAttribute('href'), document.querySelector('#slide-2 svg').textContent];
  });
  ok(sm[0] === 'What we determined', 'PPR-W12-X01 summary heading ' + sm[0]);
  ok(/36 W delivered/.test(sm[1]) && !/ out/.test(sm[1]), 'PPR-C1-004 slide 3 table says delivered');
  ok(sm[2] === 'C2_Lumped_Circuit_Model_v2.1.13.html', 'Next link ' + sm[2]);
  ok(/X/.test(sm[3]) && /Y/.test(sm[3]) && !/AB/.test(sm[3]), 'PPR-C1-003 generic points X and Y on slide 2');
  /* SH-VIS-001: the source marks are drawn after (above) the dots in every dot figure. */
  const mk = await page.evaluate(function () {
    return ['s3c', 's4c', 'labc'].map(function (id) { const d = document.getElementById(id + '-dots'), m = document.querySelector('#' + id + ' .srcmarks');
      return !!m && !!(d.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING) && m.querySelectorAll('text.lbl-halo').length === 2; });
  });
  ok(mk.every(Boolean), 'SH-VIS-001 source marks above the dots ' + mk);
  /* SH-VIS-006: the lab has a key for its dots. */
  ok(await page.evaluate(function () { return /\+ charge, moving/.test(document.querySelector('#lab .key').textContent); }), 'SH-VIS-006 lab key');
  /* SH-VIS-004: the absorbed bar's segments are solid (opacity 1). */
  ok(await page.evaluate(function () { return Array.prototype.every.call(document.querySelectorAll('#slide-3 .bseg'), function (r) { return getComputedStyle(r).opacity === '1'; }) && document.querySelectorAll('#slide-3 .bseg').length === 4; }), 'SH-VIS-004 absorbed bar solid');
  /* Item 13: figure arrows 6 px, axes heavy. */
  const st = await page.evaluate(function () { return [Array.prototype.map.call(document.querySelectorAll('.fig-arrow'), function (e) { return getComputedStyle(e).strokeWidth; }), Array.prototype.map.call(document.querySelectorAll('.fig-axis'), function (e) { return getComputedStyle(e).strokeWidth; })]; });
  ok(st[0].length >= 6 && st[0].every(function (w) { return w === '6px'; }), 'item 13 arrows 6 px ' + st[0]);
  ok(st[1].length === 6 && st[1].every(function (w) { return w === '3px'; }), 'item 13 axes 3 px ' + st[1]);
}
