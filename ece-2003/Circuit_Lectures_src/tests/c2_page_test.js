/* Developer test of C2 The Lumped Circuit Model v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c2_page_test.js <absolute path to the built C2 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed) with no clipped box, no overlapping SVG labels and text
   contrast ≥ 4.5:1 (SVG text is measured against the shape under it, blended with its opacity, or the page; a haloed
   label against its halo; text hidden
   under an opaque box drawn over it, as R4's label under slide 3's "open", is left out of the overlap check); slide 2's
   readouts at each stage's preset; slides 3 and 4's dots following each stage's case. Then: the version in four places,
   the model text, slide 2's slider and size buttons, the lab (a random sweep of source and toggles against a hand
   solution, "not set" with S and R4 both open, the balance line adding up as shown, overlays, toggles' pressed state,
   dots), the energy counter and Reset, the experiments' numbers, the exit ticket, the worksheet (stored, restored, a bad
   store refused with its reason, Export's file), Freeze dots, the chips, the predict button and the model button; v2.1.0
   (Weeks 1-4 fix pass): λ on the size scale (PPR-C2-002), the energy counter while frozen (SH-TEST-002), the Your-turn
   problem (D1), What we determined (PPR-W12-X01), no 1969 (PPR-C2-001), pill places (PPR-C2-003, VIS-C2-001), the
   element box (VIS-C2-002), the source marks above the dots (SH-VIS-001), the lab key (SH-VIS-006) and the links. With a
   screenshot folder, saves the header, each slide at its last stage, the summary, the lab and the experiments in both
   views at 1366×768. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* px sideways, fraction of the smaller box up and down */
const SWEEP = 120;                            /* random lab settings (source and the three toggles) */
const STAGE_WAIT = 550;                       /* ms: a staged part fades in over 450 ms; audit once it has */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 5], ['s5', 'worked', 6]];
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
  /** Whether SVG text t is hidden under an opaque filled rect drawn after it (R4's label under slide 3's "open"). */
  const covered = function (t) {
    const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    return Array.prototype.some.call(t.ownerSVGElement.querySelectorAll('rect'), function (e) {
      if (!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) || !shown(e) || opac(e) < 1) return false;
      const f = parse(getComputedStyle(e).fill), b = e.getBoundingClientRect();
      return f && f.a === 1 && x > b.left && x < b.right && y > b.top && y < b.bottom;
    });
  };
  document.querySelectorAll('svg').forEach(function (svg) {
    const ts = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return t.textContent.trim() && shown(t) && !covered(t); }).map(function (t) { return { t: t.textContent.trim(), r: t.getBoundingClientRect() }; });
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      const a = ts[i].r, b = ts[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > OPX && h > OFR * Math.min(a.height, b.height)) out.overlap.push((svg.closest('section') || {}).id + ': "' + ts[i].t + '" / "' + ts[j].t + '"');
    }
  });
  return out;
}

/** Hand solution of the lab circuit by series and parallel reduction: rows [v, i, p] for source, R1, R2, R3, R4, switch S and
    (if shorted) the short; v null where nothing sets it (S and R4 both open). sw: S closed; sh: R2 shorted; op: R4 open. */
function hand(V, sw, sh, op) {
  const R1 = 2, R2 = 3, R3 = 4, R4 = 2, branch = sw && !op;   /* the R3 branch carries current only if S is closed and R4 there */
  let is, vA, i2, i3;
  if (sh) { is = V / R1; vA = 0; i2 = 0; i3 = 0; }
  else { const Rp = branch ? R2 * (R3 + R4) / (R2 + R3 + R4) : R2; is = V / (R1 + Rp); vA = is * Rp; i2 = vA / R2; i3 = branch ? vA / (R3 + R4) : 0; }
  const floating = !sw && op;
  const vB = branch ? i3 * R4 : op && sw ? vA : 0;          /* R4 open with S closed: B sits at node A (no drop in R3) */
  const vC = sw ? vA : 0;                                   /* far side of S: A when closed; 0 through R3 and R4 when open */
  const rows = [[V, is, V * is], [is * R1, is, is * is * R1], [vA, i2, vA * i2], [floating ? 0 : vC - vB, i3, i3 * i3 * R3],
    [floating ? null : vB, i3, op ? 0 : i3 * i3 * R4], [floating ? null : vA - vC, i3, 0]];
  if (sh) rows.push([0, is, 0]);
  return rows;
}
/** The page's lab number format. */
function fmt(x, u) { if (x === null) return 'not set'; x = Math.round(x * 1e9) / 1e9; const a = Math.abs(x); return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : x.toFixed(2)) + ' ' + u; }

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
      sec.querySelectorAll('.st[data-s]').forEach(function (e) { if (e.classList.contains('off') !== (+e.dataset.s > k + 1 || (e.dataset.to !== undefined && k + 1 > +e.dataset.to))) bad.push('part ' + e.dataset.s); });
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
    if (p === 's2') {
      const r = await page.evaluate(function () { return ['ftxt', 'lamtxt', 'lam10t', 'verdict'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; '); });
      ok(r === S2_WANT[k], tag + ' s2 stage ' + (k + 1) + ' readouts: ' + r);
    }
    if (p === 's3' || p === 's4') dotCounts[p].push(await page.evaluate(function (q) { return document.querySelectorAll('#' + q + 'c-dots circle').length; }, p));
  }
}
const S2_60 = '60 Hz ; λ = 5000 km at 60 Hz ; λ/10 = 500 km ; board 10 cm: lumped. KCL and KVL hold.';
const S2_1G = '1 GHz ; λ = 30 cm at 1 GHz ; λ/10 = 3 cm ; board 10 cm: NOT lumped at this frequency.';
const S2_WANT = [S2_60, S2_60, S2_60, S2_1G, 'DC ; λ = infinite at DC ; λ/10: off the scale ; board 10 cm: lumped. KCL and KVL hold.', S2_1G];
let dotCounts = { s3: [], s4: [] };

/** Set the lab: source V and the toggles (sw: S closed, sh: R2 shorted, op: R4 open), by clicking the buttons. */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    const s = document.getElementById('Vs'); s.value = o.V; s.dispatchEvent(new Event('input', { bubbles: true }));
    const pick = function (t, first) { document.querySelectorAll('.tog button[data-t="' + t + '"]')[first ? 0 : 1].click(); };
    pick('sw', o.sw); pick('r2', !o.sh); pick('r4', !o.op);
  }, o);
}

/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const rows = Array.prototype.slice.call(document.querySelectorAll('#labtab tr')).slice(1).map(function (tr) { return Array.prototype.map.call(tr.cells, function (c) { return c.textContent; }); });
    return { rows: rows, eq: document.getElementById('liveeq').textContent, note: document.getElementById('labnote').textContent,
      vl: document.getElementById('labc-vl').textContent, over: document.getElementById('labover').children.length,
      lever: document.querySelector('#labover .lever').getAttribute('y2'), shortOn: !!document.querySelector('#labover .short'),
      pressed: Array.prototype.map.call(document.querySelectorAll('.tog button'), function (b) { return b.getAttribute('aria-pressed') === 'true' && b.classList.contains('on'); }),
      dots: document.querySelectorAll('#labc-dots circle').length };
  });
}

(async function main() {
  const browser = await chromium.launch();
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === 'v2.1.11', 'meta version ' + ver);
  ok(/<title>The Lumped Circuit Model v2\.1\.11<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.1\.11\n/.test(html), 'header comment version');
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
      ok(await page.evaluate(function () { return document.getElementById('badge').textContent === 'v2.1.11' && document.getElementById('ver').textContent.indexOf('v2.1.11') === 0; }), tag + ': badge/footer version');
      if (SHOTS && vw.w === 1366) await page.screenshot({ path: SHOTS + '/' + theme + '_header.png', clip: { x: 0, y: 0, width: vw.w, height: 420 } });
      dotCounts = { s3: [], s4: [] };
      for (const pl of PLAYERS) {
        await stepPlayer(page, pl[0], pl[1], pl[2], tag);
        if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + theme + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS && vw.w === 1366) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['your-turn', 'summary', 'lab', 'experiments']) { const el = await page.$('#' + id); await el.screenshot({ path: SHOTS + '/' + theme + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const d3 = dotCounts.s3, d4 = dotCounts.s4;
      ok(d3[0] === d3[3] && d3[1] === d3[2] && d3[4] === d3[5] && d3[0] !== d3[1] && d3[1] !== d3[4], tag + ' slide 3 dots follow the stage cases ' + d3);
      ok(d4[0] === d4[1] && d4[2] === d4[3] && d4[3] === d4[4] && d4[1] !== d4[2] && d4[2] === d3[1], tag + ' slide 4 dots follow the stage cases ' + d4);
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

/** The lab, slide 2's controls, exit ticket, worksheet, motion, chips and buttons (once, light view at 1366). */
async function deepChecks(page, ctx, tag) {
  /* Model text, as the briefing gives it. */
  const model = await page.evaluate(function () { return document.querySelector('#model p').textContent; });
  ok(model === "Ideal source, wires, opens, shorts and switches; resistors obey Ohm's law; DC steady state. c = 299 792 458 m/s in free space; signals on real wiring travel somewhat slower. The λ/10 boundary is a rule of thumb. Dot spacing shows current; all dots move at one speed.", 'model text: ' + model);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden; }), 'predict button');
  /* Slide 2: the slider and the size buttons. */
  const s2 = await page.evaluate(function () {
    const lf = document.getElementById('logf'), read = function () { return ['ftxt', 'lamtxt', 'lam10t', 'verdict'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; ') + ' ; ' + lf.getAttribute('aria-valuetext'); };
    const set = function (v) { lf.value = v; lf.dispatchEvent(new Event('input', { bubbles: true })); return read(); };
    const out = [set(6), set(0)];
    document.querySelector('.sizeb button[data-d="100000"]').click(); out.push(set(3));
    out.push(Array.prototype.map.call(document.querySelectorAll('.sizeb button'), function (b) { return b.getAttribute('aria-pressed'); }).join(','));
    document.querySelector('.sizeb button[data-d="0.01"]').click(); out.push(set(10));
    out.push(set(1.75));
    return out;
  });
  ok(s2[0] === '1 MHz ; λ = 300 m at 1 MHz ; λ/10 = 30 m ; board 10 cm: lumped. KCL and KVL hold. ; 1 megahertz', 'slide 2 at 1 MHz: ' + s2[0]);
  ok(s2[1] === 'DC ; λ = infinite at DC ; λ/10: off the scale ; board 10 cm: lumped. KCL and KVL hold. ; DC, zero hertz', 'slide 2 at DC: ' + s2[1]);
  ok(s2[2] === '1 kHz ; λ = 300 km at 1 kHz ; λ/10 = 30 km ; line 100 km: NOT lumped at this frequency. ; 1 kilohertz', 'slide 2 100 km line at 1 kHz: ' + s2[2]);
  ok(s2[3] === 'false,false,false,true', 'size buttons pressed ' + s2[3]);
  ok(s2[4] === '10 GHz ; λ = 3 cm at 10 GHz ; λ/10 = 3 mm ; chip 1 cm: NOT lumped at this frequency. ; 10 gigahertz', 'slide 2 chip at 10 GHz: ' + s2[4]);
  ok(s2[5] === '56.2 Hz ; λ = 5330 km at 56.2 Hz ; λ/10 = 533 km ; chip 1 cm: lumped. KCL and KVL hold. ; 56.2 hertz', 'slide 2 at 10^1.75 Hz: ' + s2[5]);
  /* Lab at its defaults. */
  let L = await labRead(page);
  ok(L.rows.map(function (r) { return r.join('|'); }).join(';') === 'source|12.0 V|3.00 A|36.0 W delivered;R1|6.00 V|3.00 A|18.0 W;R2|6.00 V|2.00 A|12.0 W;R3|4.00 V|1.00 A|4.00 W;R4|2.00 V|1.00 A|2.00 W;switch S|0.00 V|1.00 A|0.00 W', 'lab default table ' + JSON.stringify(L.rows));
  ok(L.eq === 'Power balance: delivered 36.00 W = 18.00 + 12.00 + 4.00 + 2.00 = 36.00 W absorbed by R1 to R4 (switch and short: 0 W)', 'lab default balance ' + L.eq);
  /* Random sweep: source and the three toggles. */
  let seed = 7;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP; n++) {
    const o = { V: Math.round(rnd() * 48) / 2, sw: rnd() < 0.5, sh: rnd() < 0.5, op: rnd() < 0.5 };
    await labSet(page, o);
    L = await labRead(page);
    const h = hand(o.V, o.sw, o.sh, o.op), units = ['V', 'A', 'W'];
    ok(L.rows.length === h.length, 'sweep rows ' + JSON.stringify(o) + ': ' + L.rows.length);
    h.forEach(function (row, k) { row.forEach(function (x, j) { const got = (L.rows[k] || [])[j + 1]; ok(got === fmt(x, units[j]) + (k === 0 && j === 2 ? ' delivered' : ''), 'sweep ' + JSON.stringify(o) + ' row ' + k + ' col ' + j + ': ' + got + ' vs ' + fmt(x, units[j])); }); });
    const m = L.eq.match(/^Power balance: delivered ([\d.]+) W = ([\d.]+) \+ ([\d.]+) \+ ([\d.]+) \+ ([\d.]+) = ([\d.]+) W absorbed by R1 to R4 \(switch and short: 0 W\)$/);
    ok(!!m, 'sweep balance line form: ' + L.eq);
    if (m) {
      const parts = m.slice(2, 6).map(Number), sum = Math.round(parts.reduce(function (s, x) { return s + x * 100; }, 0));
      ok(sum === Math.round(+m[6] * 100) && m[1] === m[6], 'sweep balance adds up as shown: ' + L.eq);
      ok(Math.abs(+m[1] - h[0][2]) <= 0.005 + 1e-9, 'sweep delivered power ' + m[1] + ' vs ' + h[0][2]);
      parts.forEach(function (x, k) { ok(Math.abs(x - h[k + 1][2]) <= 0.0100001, 'sweep part ' + k + ' within 0.01 W: ' + x + ' vs ' + h[k + 1][2]); });
    }
    ok(L.vl === o.V + ' V', 'sweep source label ' + L.vl);
    ok(L.over === 1 + (o.sh ? 1 : 0) + (o.op ? 1 : 0) && L.lever === (o.sw ? '60' : '34') && L.shortOn === o.sh, 'sweep overlays ' + JSON.stringify(o) + ' ' + L.over + ' ' + L.lever);
    ok(L.pressed.join(',') === [o.sw, !o.sw, !o.sh, o.sh, !o.op, o.op].join(','), 'sweep toggles pressed ' + L.pressed);
    ok((!o.sw && o.op) === /nothing in the circuit sets the voltage across S or across R4/.test(L.note), 'sweep not-set note ' + JSON.stringify(o) + ': ' + L.note);
    const sat = Math.max(h[0][1], h[2][1], h[3][1]) > 90 / 11;
    ok(sat === /at their closest/.test(L.note), 'sweep saturation note ' + JSON.stringify(o) + ': ' + L.note);
    ok((o.V === 0) === /At 0 V/.test(L.note), 'sweep 0 V note');
    ok(o.V === 0 ? L.dots === 0 : L.dots > 0 || /too little current/.test(L.note), 'sweep dots ' + L.dots + ' ' + JSON.stringify(o));
  }
  /* Experiments' numbers. */
  await labSet(page, { V: 12, sw: false, sh: false, op: false }); L = await labRead(page);
  ok(L.rows[0][2] === '2.40 A' && L.rows[2][2] === '2.40 A' && L.rows[3][2] === '0.00 A' && L.rows[5][1] === '7.20 V', 'experiments 1 and 2: S open ' + JSON.stringify(L.rows));
  await labSet(page, { V: 12, sw: false, sh: false, op: true }); L = await labRead(page);
  ok(L.rows[5][1] === 'not set' && L.rows[4][1] === 'not set', 'experiment 2: S and R4 open, not set ' + JSON.stringify(L.rows));
  await labSet(page, { V: 12, sw: true, sh: true, op: false }); L = await labRead(page);
  ok(L.rows[0][2] === '6.00 A' && L.rows[1][3] === '72.0 W' && L.rows[6][2] === '6.00 A', 'experiment 3: short ' + JSON.stringify(L.rows));
  await labSet(page, { V: 18, sw: false, sh: false, op: false }); L = await labRead(page);
  ok(L.rows[0][2] === '3.60 A' && L.rows[5][1] === '10.8 V' && L.rows[0][3] === '64.8 W delivered', 'experiment 4: 18 V, S open ' + JSON.stringify(L.rows));
  await labSet(page, { V: 12, sw: true, sh: false, op: true }); L = await labRead(page);
  ok(L.rows[4][1] === '7.20 V' && L.rows[0][2] === '2.40 A', 'R4 open, S closed: 7.2 V across the open ' + JSON.stringify(L.rows));
  await labSet(page, { V: 12, sw: true, sh: false, op: false });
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
    return [set(['6', 'true', '6', 'no']), set(['5.9', 'true', '6.2', 'no']), set(['abc', 'false', '', 'yes'])];
  });
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][2] === ' ✗ try again (slide 3)', 'exit 2 % tolerance and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1][0] === ' ✗ enter a number' && ex[2][1][1] === ' ✗ try again (slide 3)' && ex[2][1][2] === ' ✗ enter a number' && ex[2][1][3] === ' ✗ try again (slide 2)', 'exit refusals ' + JSON.stringify(ex[2]));
  /* Worksheet: store, restore, export, bad store. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-21');
  await page.fill('[data-k="e1"]', 'source falls to 2.4 A');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C2-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"source falls to 2.4 A"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C2-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C2_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · The Lumped Circuit Model v2\.1\.11 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: Open the switch\nsource falls to 2\.4 A/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 200)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C2_worksheet.txt.', 'export status');
  /* Restored: a fresh context that holds exactly what the page stored (sharing storage between tabs or across a reload
     races the browser's batched writes in this headless set-up, so the stored text is handed over directly). */
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C2-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|source falls to 2.4 A|2026-12-21|02', 'worksheet restored ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    /* A fresh context that stores the bad value before the page's scripts run (a reload right after setItem can read the old value). */
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C2-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Freeze dots: the wave and the dots stand still; resumed, they move. Shell 0.7.1 moves only figures on screen
     (SH-CQ-008), so slide 3's dots are brought into view first. */
  await page.evaluate(function () { document.getElementById('s3c-dots').scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(150);
  /* every dot's cx and cy (CQ3-T-01: the first dot alone can sit on a vertical wire, where its cx does not change; the
     wave's figure is off screen here, so it is rightly still and is not used as a sign of motion) */
  const look = function () { return page.evaluate(function () { return document.getElementById('wave').getAttribute('d') + '|' + Array.prototype.map.call(document.querySelectorAll('#s3c-dots circle'), function (c) { return c.getAttribute('cx') + ',' + c.getAttribute('cy'); }).join(' '); }); };
  const dotsOf = function (x) { return x.split('|')[1]; };
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const f0 = await look(); await page.waitForTimeout(400); const f1 = await look();
  ok(f0 === f1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed'); }) === 'true', 'frozen: wave and dots still');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const m0 = await look(); await page.waitForTimeout(400); const m1 = await look();
  ok(dotsOf(m0) !== dotsOf(m1), 'moving again: the dots move');
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
  await fixPassChecks(page);
}

/** v2.1.1 checks, one per fixed defect or decision (Weeks 1-4 fix pass). */
async function fixPassChecks(page) {
  /* PPR-C2-002: λ is marked on the size scale where λ = c/f puts it (1 GHz: 0.3 m), and says when it is off the scale. */
  const lm = await page.evaluate(function () {
    const lf = document.getElementById('logf'), set = function (v) { lf.value = v; lf.dispatchEvent(new Event('input', { bubbles: true })); return [+document.getElementById('lamline').getAttribute('x1'), document.getElementById('lamlab').textContent]; };
    return [set(9), set(0), set(1.8)];
  });
  const xAt = function (m) { return 60 + 56 * (Math.log10(m) + 3); };
  ok(Math.abs(lm[0][0] - xAt(299792458 / 1e9)) < 0.01 && lm[0][1] === 'λ', 'PPR-C2-002 λ at 1 GHz on the scale: ' + JSON.stringify(lm[0]));
  ok(lm[1][1] === 'λ: off the scale', 'PPR-C2-002 λ at DC off the scale: ' + JSON.stringify(lm[1]));
  ok(Math.abs(lm[2][0] - xAt(299792458 / Math.pow(10, 1.8))) < 0.01, 'PPR-C2-002 λ at 63.1 Hz on the scale: ' + JSON.stringify(lm[2]));
  /* SH-TEST-002: the energy counter keeps counting with Freeze dots on. */
  await page.evaluate(function () { document.getElementById('labreset').click(); document.getElementById('motion').click(); });
  await page.waitForTimeout(1200);
  const fz = await page.evaluate(function () { return [document.getElementById('labw').textContent, document.getElementById('motion').getAttribute('aria-pressed')]; });
  ok(fz[1] === 'true' && parseFloat(fz[0]) >= 1, 'SH-TEST-002 energy counter counts while frozen: ' + JSON.stringify(fz));
  await page.evaluate(function () { document.getElementById('motion').click(); });
  /* D1: the Your-turn problem. */
  const yt = await page.evaluate(function () {
    const sec = document.getElementById('your-turn'), host = document.getElementById('yt');
    const order = [document.getElementById('worked'), sec, document.getElementById('summary')].map(function (e) { return e.getBoundingClientRect().top + scrollY; });
    const btns = Array.prototype.map.call(host.querySelectorAll('button'), function (b) { return b.textContent.trim(); });
    const ins = host.querySelectorAll('input');
    const check = Array.prototype.find.call(host.querySelectorAll('button'), function (b) { return /check/i.test(b.textContent); });
    const hint = Array.prototype.find.call(host.querySelectorAll('button'), function (b) { return /hint/i.test(b.textContent); });
    const fb = function () { return host.querySelector('.fb').textContent; };
    const set = function (v) { v.forEach(function (x, k) { ins[k].value = x; ins[k].dispatchEvent(new Event('input', { bubbles: true })); }); check.click(); return fb(); };
    const w1 = set(['0', '2', '2']);
    hint.click(); const h1 = host.querySelectorAll('.yt-hints li').length; hint.click(); const h2 = host.querySelectorAll('.yt-hints li').length;
    const right = set(['10', '5', '2.0']), right2 = set(['10', '5', '1.9986']);
    return { order: order, btns: btns, n: ins.length, w1: w1, h1: h1, h2: h2, right: right, right2: right2, text: host.textContent, nav: !!document.querySelector('nav a[href="#your-turn"]') };
  });
  ok(yt.order[0] < yt.order[1] && yt.order[1] < yt.order[2] && yt.nav, 'D1 Your turn between the worked example and the summary, with a nav link');
  ok(yt.n === 3 && yt.btns.some(function (b) { return /check/i.test(b); }) && yt.btns.some(function (b) { return /hint/i.test(b); }) && !/show solution/i.test(yt.text), 'D1 three boxes, Check and Hint, no Show solution: ' + yt.btns.join('|'));
  ok(/No current does not mean no voltage/.test(yt.w1) && /only the 2 Ω resistor/.test(yt.w1), 'D1 wrong answers named: ' + yt.w1);
  ok(yt.h1 === 1 && yt.h2 === 2, 'D1 two hints, one at a time');
  ok(/Every answer is right/.test(yt.right) && /Every answer is right/.test(yt.right2), 'D1 right answers accepted: ' + yt.right + ' / ' + yt.right2);
  ok(/±0\.2 V for vS, ±0\.1 A for i and ±0\.04 m for λ/.test(yt.text), 'D1 tolerance stated: ' + yt.text.slice(0, 400));
  /* Summary, links, opening, pills, element box, source marks, lab key. */
  const sm = await page.evaluate(function () {
    const q = function (s) { return document.querySelector(s); };
    const box = function (e) { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
    const pill72 = Array.prototype.find.call(document.querySelectorAll('#s3c text'), function (t) { return t.textContent === '72 W'; });
    const els = Array.prototype.find.call(document.querySelectorAll('#slide-1 text'), function (t) { return t.textContent === 'element'; });
    return { h3: q('#summary .side h3').textContent, prev: q('#summary a[href^="C1_"]').getAttribute('href'), next: q('#summary a[href^="C3a_"]').getAttribute('href'),
      op: q('#opening').textContent, p72: pill72.parentNode.querySelector('rect').getAttribute('x'),
      el: [box(els), box(els.previousElementSibling.previousElementSibling)],
      s4: Array.prototype.map.call(document.querySelectorAll('#s4c rect.pill.p-out, #s5c rect.pill.p-out'), function (r) { return +r.getAttribute('x') + +r.getAttribute('width') / 2; }),
      marks: ['s1c', 's3c', 's4c', 's5c', 'labc'].map(function (id) { const m = q('#' + id + ' .srcmarks'), d = q('#' + id + '-dots'); return !!m && (!d || !!(d.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)); }),
      key: q('#lab .key') ? q('#lab .key').textContent : '' };
  });
  ok(sm.h3 === 'What we determined', 'PPR-W12-X01 summary heading ' + sm.h3);
  ok(sm.prev === 'C1_Charge_Current_Voltage_Power_v2.1.11.html' && sm.next === 'C3a_Kirchhoffs_Current_Law_v3.6.19.html', 'links ' + sm.prev + ' ' + sm.next);
  ok(!/1969/.test(sm.op), 'PPR-C2-001 no 1969 in the opening');
  ok(+sm.p72 >= 170 && +sm.p72 + 84 <= 330, 'PPR-C2-003 72 W pill under R1 (x ' + sm.p72 + ')');
  ok(sm.el[0].l > sm.el[1].l + 3 && sm.el[0].r < sm.el[1].r - 3, 'VIS-C2-002 element label inside its box with clearance ' + JSON.stringify(sm.el));
  ok(sm.s4.length === 2 && sm.s4.every(function (x) { return x === 490; }), 'VIS-C2-001 7.2 V pill centred under S (x 470 to 510) ' + sm.s4);
  ok(sm.marks.every(Boolean), 'SH-VIS-001 source marks above the dots ' + sm.marks);
  ok(/\+ charge, moving/.test(sm.key), 'SH-VIS-006 lab key');
}
