/* Developer test of C4 The Passive Sign Convention and Power Balance v2.1.1 (shell 0.7.0, circuit core 0.2.0). Not acceptance.
   Usage: node tests/c4_page_test.js <absolute path to the built C4 html> [screenshot folder]
   At 1366×768 and at 125 % zoom (1093×614 CSS px), light and dark: no console errors, no network requests, no sideways
   scroll; every player stepped through every stage (staged parts shown from their stage on, and gone again after their
   data-to stage, the current row ringed, its chip pressed) with no clipped box, no overlapping SVG labels and text
   contrast ≥ 4.5:1 (SVG text is measured against the shape under it, blended with its opacity, or the page; a haloed
   label against its halo; text hidden
   under an opaque box drawn over it, as R4's label under the battery, is left out of the overlap check); slide 1's
   readouts and arrow at each stage's preset; the dots of slides 2, 3 and 4 at each stage (slide 4 following its battery).
   Then: the version in four places, the model text, source power stated as delivered (Doug, 25 Dec 2026: no negative
   delivered or absorbed power of a delivering source on the slides, exit ticket or experiments), slide 1's sliders and
   arrow flip, the lab (a random sweep of source, R4 position and battery against a hand solution, each power shown as
   delivered or absorbed, the balance line "power delivered = power absorbed" agreeing as shown, the
   battery drawn and its slider active only with the battery, toggles' pressed state, notes, dots running backwards for a
   negative current), the energy counter and Reset (falling while the source absorbs), the experiments' numbers, the
   exit ticket, the worksheet (stored, restored, a bad store refused with its reason, Export's file), Freeze dots, the
   chips, the predict button, the model button and the summary's Previous link; v2.1.0 (Weeks 1-4 fix pass): every
   + and − reference mark clear of every pill (VIS-C4-001), keys (VIS-C4-002, PPR-W12-X02), slide 1 narration without
   slider values (PPR-C4-001), the energy counter while frozen (SH-TEST-002), the Your-turn problem (D1), What we
   determined (PPR-W12-X01), the solid balance bar (SH-VIS-004), 6 px arrows and heavy axes (item 13), the source marks
   above the dots (SH-VIS-001), the lab key (SH-VIS-006) and the links. With a
   screenshot folder, saves the header, each slide at its last stage, the summary, the lab and the experiments in both
   views at 1366×768. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], SHOTS = process.argv[3] || null;
const MIN_CONTRAST = 4.5;
const OVERLAP_PX = 2, OVERLAP_FRAC = 0.35;   /* px sideways, fraction of the smaller box up and down */
const SWEEP = 120;                            /* random lab settings (source, R4 position, battery) */
const STAGE_WAIT = 550;                       /* ms: a staged part fades in over 450 ms; audit once it has */
const PLAYERS = [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 4], ['s4', 'slide-4', 5], ['s5', 'worked', 6]];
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

/* Slide 1's rule, p, verb and arrow at each stage's preset. */
const S1_IN = 'arrow enters +: p = v i ; p = (6)(2) = 12 W ; absorbs 12 W ; in';
const S1_WANT = [S1_IN, S1_IN, 'arrow enters −: p = −v i ; p = −(6)(2) = −12 W ; delivers 12 W ; out+out', S1_IN,
  'arrow enters −: p = −v i ; p = −(6)(−2) = 12 W ; absorbs 12 W ; out+out', S1_IN];
/* Dots: one per max(11, 90/|i|) px of a path (i_s and i2 paths 520 px, the R3 branch 800 px), rounded. */
const PATH_L = [520, 520, 800];
/** Dots the page should draw for currents c (A) on the three paths. */
function dotsFor(c) { return c.reduce(function (s, i, k) { return s + (Math.abs(i) > 1e-6 ? Math.round(PATH_L[k] / Math.max(11, 90 / Math.abs(i))) : 0); }, 0); }

/** Hand solution of the lab circuit: rows [v, i, p absorbed] for source, R1, R2, R3 and R4 or the battery, on the page's
    references (i_s up through the source entering −; i1, i2, i3 entering each + end; i3 entering the battery's +). */
function hand(V, bat, VB) {
  const R1 = 2, R2 = 3, R3 = 4, R4 = 2;
  let vA, i3, v4;
  if (bat) { vA = (6 * V + 3 * VB) / 13; i3 = (vA - VB) / R3; v4 = VB; }
  else { const Rp = R2 * (R3 + R4) / (R2 + R3 + R4); vA = V * Rp / (R1 + Rp); i3 = vA / (R3 + R4); v4 = i3 * R4; }
  const is = (V - vA) / R1, i2 = vA / R2;
  return [[V, is, -V * is], [is * R1, is, is * is * R1], [vA, i2, vA * i2], [vA - v4, i3, (vA - v4) * i3], [v4, i3, v4 * i3]];
}
const DOTS_NORMAL = dotsFor([3, 2, 1]);
const S4_DOTS = [2, 2, 2, 8, 7.2].map(function (VB) { const h = hand(12, true, VB); return dotsFor([h[0][1], h[2][1], h[3][1]]); });
/** The page's lab number format (true minus; below 0.005 shows as 0). */
function fmt(x, u) { x = Math.round(x * 1e9) / 1e9; const a = Math.abs(x); if (a < 0.005) return '0 ' + u; return (a >= 100 ? x.toFixed(0) : a >= 10 ? x.toFixed(1) : a >= 1 ? x.toFixed(2) : x.toFixed(3)).replace('-', '−') + ' ' + u; }
/** The power column's text for a power p absorbed (W): a delivering element shows −p delivered, an absorbing one p absorbed. */
function powerTxt(p) { return p >= 0.005 ? fmt(p, 'W') + ' absorbed' : p <= -0.005 ? fmt(-p, 'W') + ' delivered' : fmt(p, 'W'); }
const NAMES = ['source', 'R1', 'R2', 'R3'];
/** Parse the balance line: {del: {name: W}, abs: {name: W}, tot: W} or null. */
function parseBalance(eq) {
  if (/^(No current flows|Every power is below 0\.005 W): nothing delivers or absorbs power \(0\.00 W\)$/.test(eq)) return { del: {}, abs: {}, tot: 0 };
  const m = eq.match(/^Power delivered = power absorbed: (.+) = (.+) = (\d+\.\d\d) W$/);
  if (!m || m[1] === '0' || m[2] === '0') return null;
  const side = function (t) { const o = {}; if (t === '0') return o; t.split(' + ').forEach(function (x) { const q = x.match(/^(source|R1|R2|R3|R4|battery) (\d+\.\d\d)$/); o[q ? q[1] : '?' + x] = q ? +q[2] : NaN; }); return o; };
  return { del: side(m[1]), abs: side(m[2]), tot: +m[3] };
}

/** Step one player through its stages and check each stage's view; audit at each stage. */
/** Scroll figure id to the middle of the screen and let the page see it: a figure moves only while it is on screen (shell
    0.7.1, SH-CQ-008), as a student sees it. */
async function seen(page, id) { await page.evaluate(function (x) { document.getElementById(x).scrollIntoView({ block: 'center' }); }, id); await page.waitForTimeout(150); }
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
    if (p === 's1') {
      const r = await page.evaluate(function () { return ['prule', 'pval', 'pverb'].map(function (id) { return document.getElementById(id).textContent; }).join(' ; ')
        + ' ; ' + (document.getElementById('arrIn').classList.contains('away') ? 'out' : 'in') + (document.getElementById('arrOut').classList.contains('away') ? '' : '+out'); });
      ok(r === S1_WANT[k], tag + ' s1 stage ' + (k + 1) + ' readouts: ' + r);
    }
    if (p === 's2' || p === 's3' || p === 's4') {
      const d = await page.evaluate(function (q) { return document.querySelectorAll('#' + q + 'c-dots circle').length; }, p);
      ok(d === (p === 's4' ? S4_DOTS[k] : DOTS_NORMAL), tag + ' ' + p + ' stage ' + (k + 1) + ' dots ' + d);
    }
  }
}
/** Set the lab: R4 position (bat), then source V and battery VB, by the buttons and sliders. */
async function labSet(page, o) {
  await page.evaluate(function (o) {
    document.querySelectorAll('.tog button[data-t="r4"]')[o.bat ? 1 : 0].click();
    [['Vs', o.V], ['VB', o.VB]].forEach(function (q) { const s = document.getElementById(q[0]); if (s.disabled) return; s.value = q[1]; s.dispatchEvent(new Event('input', { bubbles: true })); });
  }, o);
}

/** Read what the lab shows. */
async function labRead(page) {
  return page.evaluate(function () {
    const rows = Array.prototype.slice.call(document.querySelectorAll('#labtab tr')).slice(1).map(function (tr) { return Array.prototype.map.call(tr.cells, function (c) { return c.textContent; }); });
    const bt = document.querySelector('#labover text');
    return { rows: rows, eq: document.getElementById('liveeq').textContent, note: document.getElementById('labnote').textContent,
      vl: document.getElementById('labc-vl').textContent, over: document.getElementById('labover').children.length, bat: bt ? bt.textContent : null,
      vbOff: document.getElementById('VB').disabled, vbTxt: document.getElementById('vVB').textContent,
      delivers: Array.prototype.map.call(document.querySelectorAll('#labtab tr td:last-child'), function (c) { return c.classList.contains('f-in'); }),
      pressed: Array.prototype.map.call(document.querySelectorAll('.tog button'), function (b) { return b.getAttribute('aria-pressed') === 'true' && b.classList.contains('on'); }),
      dots: document.querySelectorAll('#labc-dots circle').length };
  });
}

(async function main() {
  const browser = await chromium.launch();
  const html = fs.readFileSync(FILE, 'utf8');
  const ver = (html.match(/<meta name="version" content="([^"]+)">/) || [])[1];
  ok(ver === 'v2.1.14', 'meta version ' + ver);
  ok(/<title>The Passive Sign Convention and Power Balance v2\.1\.14<\/title>/.test(html), 'title');
  ok(/\n  Version: v2\.1\.14\n/.test(html), 'header comment version');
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
      ok(await page.evaluate(function () { return document.getElementById('badge').textContent === 'v2.1.14' && document.getElementById('ver').textContent.indexOf('v2.1.14') === 0; }), tag + ': badge/footer version');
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
      ok(!/mockup|your call|approve|Desoer|Kuh/i.test(await page.evaluate(function () { return document.body.innerText; })), tag + ': mockup words or author names on the page');
      if (theme === 'light' && vw.w === 1366) await deepChecks(page, ctx, tag);
      await ctx.close();
    }
  }
  await browser.close();
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks');
  process.exit(fails.length ? 1 : 0);
})();

/** The lab, slide 1's controls, exit ticket, worksheet, motion, chips and buttons (once, light view at 1366). */
async function deepChecks(page, ctx, tag) {
  /* Model text, as the briefing gives it. */
  const model = await page.evaluate(function () { return document.querySelector('#model p').textContent; });
  ok(model === "Ideal source, ideal battery (a constant voltage, no internal resistance or state of charge), resistors obeying Ohm's law, DC steady state, lumped-circuit model. Dot spacing shows current; all dots move at one speed; dots run backwards where a current is negative against its arrow.", 'model text: ' + model);
  /* Source power stated as delivered (Doug, 25 Dec 2026): the passive-sign line −36 W absorbed appears once, then 36 W
     delivered; no delivering source is given a negative power anywhere else (slides, summary, exit ticket, experiments). */
  const sp = await page.evaluate(function () {
    const txt = function (sel) { return Array.prototype.map.call(document.querySelectorAll(sel), function (e) { return e.textContent.replace(/\s+/g, ' '); }).join(' | '); };
    return { pill: txt('#s2c .p-in + text'), row: txt('#slide-2 .row[data-s="2"]'), bar: txt('#slide-2 svg[data-s="5"] text'), s4: txt('#slide-4 .p-in + text'),
      worked: txt('#worked .check li'), all: txt('#opening, #slide-2, #slide-4, #worked, #summary, #experiments'), nav: txt('nav a') };
  });
  ok(sp.pill === '36 W delivered', 'slide 2 source pill: ' + sp.pill);
  ok(sp.row.indexOf('p=−(12)(3)=−36 W absorbed: that is 36 W delivered.') >= 0, 'slide 2 source row: ' + sp.row);
  ok(/delivered 36 W = absorbed 18 \+ 12 \+ 4 \+ 2 = 36 W/.test(sp.bar) && /^source 36 \|/.test(sp.bar), 'slide 2 balance bars: ' + sp.bar);
  ok(sp.s4 === '1.23 W delivered', 'slide 4 8 V battery pill: ' + sp.s4);
  ok(/it delivers \(12\)\(1\.5\) = 18 W/.test(sp.worked) && /it delivers \(15\)\(1\.5\) = 22\.5 W/.test(sp.worked) && /Delivered 18 \+ 22\.5 = 40\.5 W = absorbed 4\.5 \+ 27 \+ 9/.test(sp.worked), 'worked example delivered: ' + sp.worked);
  const neg = sp.all.match(/−\s*(36|18|22\.5|1\.23)\s*W(?! absorbed: that is)/g);
  ok(!neg, 'no negative source power stated outside the one passive-sign line: ' + JSON.stringify(neg));
  ok(!/Σp = 0|Σp=0/.test(sp.nav) && !/−36 \+ 18|−18 \+ 4\.5/.test(sp.all), 'no signed-sum balance as the main statement: ' + sp.nav);
  ok(await page.evaluate(function () { const m = document.getElementById('model'), b = document.getElementById('modelbtn'); const h = getComputedStyle(m).display === 'none'; b.click(); const s = getComputedStyle(m).display !== 'none' && b.getAttribute('aria-expanded') === 'true'; b.click(); return h && s; }), 'model button');
  ok(await page.evaluate(function () { const a = document.getElementById('preAns'); const h = a.hidden; document.getElementById('preBtn').click(); return h && !a.hidden; }), 'predict button');
  ok(await page.evaluate(function () { return document.querySelector('#summary a').getAttribute('href'); }) === 'C3b_Kirchhoffs_Voltage_Law_v3.6.22.html', 'summary Previous link to C3b v3.6.5');
  ok(await page.evaluate(function () { const a = document.querySelectorAll('#summary a'); return a.length === 2 && a[1].getAttribute('href') === '../Week_02/C5_Complex_Algebra_and_Phasors_v2.1.14.html'; }), 'summary Next link to Week 2 Complex Algebra and Phasors v2.1.1');
  /* Slide 1: the sliders and the arrow flip. */
  const s1 = await page.evaluate(function () {
    const pv = document.getElementById('pvs'), pi = document.getElementById('pis'), fl = document.getElementById('pflip');
    const read = function () { const b = document.getElementById('pbar'); return [document.getElementById('pval').textContent, document.getElementById('pverb').textContent, b.getAttribute('class'), b.getAttribute('x'), b.getAttribute('width'), fl.getAttribute('aria-pressed'), pv.getAttribute('aria-valuetext'), pi.getAttribute('aria-valuetext')].join(' ; '); };
    const set = function (v, i) { pv.value = v; pv.dispatchEvent(new Event('input', { bubbles: true })); pi.value = i; pi.dispatchEvent(new Event('input', { bubbles: true })); return read(); };
    const out = [set(-4, 1.5)]; fl.click(); out.push(read()); out.push(set(0, 3)); out.push(set(10, -3)); fl.click(); out.push(read());
    return out;
  });
  ok(s1[0] === 'p = (−4)(1.5) = −6 W ; delivers 6 W ; f-in ; 440 ; 30 ; false ; −4 volts ; 1.5 amperes', 'slide 1 v −4, i 1.5: ' + s1[0]);
  ok(s1[1] === 'p = −(−4)(1.5) = 6 W ; absorbs 6 W ; f-out ; 470 ; 30 ; true ; −4 volts ; 1.5 amperes', 'slide 1 flipped: ' + s1[1]);
  ok(s1[2] === 'p = −(0)(3) = 0 W ; neither ; f-out ; 470 ; 2 ; true ; 0 volts ; 3 amperes', 'slide 1 at v 0: ' + s1[2]);
  ok(s1[3] === 'p = −(10)(−3) = 30 W ; absorbs 30 W ; f-out ; 470 ; 150 ; true ; 10 volts ; −3 amperes', 'slide 1 at 10 V, −3 A: ' + s1[3]);
  ok(s1[4] === 'p = (10)(−3) = −30 W ; delivers 30 W ; f-in ; 320 ; 150 ; false ; 10 volts ; −3 amperes', 'slide 1 flipped back: ' + s1[4]);
  /* Lab at its defaults. */
  let L = await labRead(page);
  ok(L.rows.map(function (r) { return r.join('|'); }).join(';') === 'source|12.0 V|3.00 A|36.0 W delivered;R1|6.00 V|3.00 A|18.0 W absorbed;R2|6.00 V|2.00 A|12.0 W absorbed;R3|4.00 V|1.00 A|4.00 W absorbed;R4|2.00 V|1.00 A|2.00 W absorbed', 'lab default table ' + JSON.stringify(L.rows));
  ok(L.eq === 'Power delivered = power absorbed: source 36.00 = R1 18.00 + R2 12.00 + R3 4.00 + R4 2.00 = 36.00 W', 'lab default balance ' + L.eq);
  ok(L.vbOff && L.over === 0 && /battery slider works when/.test(L.note), 'battery slider off with R4 in place');
  /* Random sweep: source, R4 position and battery. */
  let seed = 11;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let n = 0; n < SWEEP; n++) {
    const o = { V: Math.round(rnd() * 48) / 2, bat: rnd() < 0.7, VB: Math.round(rnd() * 40) / 2 };
    await labSet(page, o);
    L = await labRead(page);
    const h = hand(o.V, o.bat, o.VB), units = ['V', 'A', 'W'], tag2 = 'sweep ' + JSON.stringify(o);
    ok(L.rows.length === 5 && L.rows[4][0] === (o.bat ? 'battery' : 'R4'), tag2 + ' rows ' + L.rows.length);
    h.forEach(function (row, k) { row.forEach(function (x, j) { const got = (L.rows[k] || [])[j + 1], want = j === 2 ? powerTxt(x) : fmt(x, units[j]); ok(got === want, tag2 + ' row ' + k + ' col ' + j + ': ' + got + ' vs ' + want); }); });
    ok(L.delivers.join(',') === h.map(function (r) { return r[2] <= -0.005; }).join(','), tag2 + ' delivered powers in green ' + L.delivers);
    const B = parseBalance(L.eq);
    ok(!!B, tag2 + ' balance line form: ' + L.eq);
    if (B) {
      const cents = function (o) { return Math.round(Object.keys(o).reduce(function (s, k) { return s + o[k] * 100; }, 0)); };
      ok(cents(B.del) === cents(B.abs) && cents(B.abs) === Math.round(B.tot * 100), tag2 + ' delivered = absorbed as shown: ' + L.eq);
      NAMES.concat([o.bat ? 'battery' : 'R4']).forEach(function (nm, k) {
        const pk = h[k][2], onDel = nm in B.del, onAbs = nm in B.abs, x = onDel ? -B.del[nm] : onAbs ? B.abs[nm] : 0;
        ok(!(onDel && onAbs) && Math.abs(x - pk) <= 0.0100001, tag2 + ' balance part ' + nm + ' within 0.01 W: ' + x + ' vs ' + pk);
        ok(!(pk >= 0.0100001 && !onAbs) && !(pk <= -0.0100001 && !onDel), tag2 + ' balance side of ' + nm + ': ' + L.eq);
      });
      ok(Object.keys(B.del).concat(Object.keys(B.abs)).every(function (k) { return k[0] !== '?'; }), tag2 + ' balance names: ' + L.eq);
    }
    ok(L.vl === o.V + ' V', tag2 + ' source label ' + L.vl);
    ok(L.over === (o.bat ? 1 : 0) && (o.bat ? L.bat === o.VB + ' V' : L.bat === null) && L.vbOff === !o.bat, tag2 + ' battery drawn ' + L.over + ' ' + L.bat);
    ok(L.pressed.join(',') === [!o.bat, o.bat].join(','), tag2 + ' toggle pressed ' + L.pressed);
    const cur = [h[0][1], h[2][1], h[3][1]];
    ok((h[0][2] >= 0.005) === /source is absorbing power now/.test(L.note), tag2 + ' source-absorbing note: ' + L.note);
    ok(cur.some(function (x) { return x < -1e-6; }) === /run against an arrow/.test(L.note), tag2 + ' negative-current note: ' + L.note);
    ok((Math.max.apply(null, cur.map(Math.abs)) > 90 / 11) === /at their closest/.test(L.note), tag2 + ' saturation note: ' + L.note);
    ok(L.dots === dotsFor(cur), tag2 + ' dots ' + L.dots + ' vs ' + dotsFor(cur));
  }
  /* Dots run backwards for a negative current: on R3's wire (x = 560) they move up with a 20 V battery, down with R4. */
  const drift = async function () {
    const at = function () { return page.evaluate(function () { return Array.prototype.filter.call(document.querySelectorAll('#labc-dots circle'), function (c) { return Math.abs(+c.getAttribute('cx') - 560) < 0.5 && +c.getAttribute('cy') > 70 && +c.getAttribute('cy') < 250; }).map(function (c) { return +c.getAttribute('cy'); }).sort(function (a, b) { return a - b; }); }); };
    /* Each dot moves 60 px/s; at the closest spacing (11 px) a 200 ms gap aliases, so compare each dot of the second
       sample with the nearest dot of the first, over five short gaps (about 3 px each). */
    await seen(page, 'labc');
    await page.waitForTimeout(300);
    let up = 0, down = 0;
    for (let r = 0; r < 5; r++) {
      const a = await at(); await page.waitForTimeout(50); const b = await at();
      b.forEach(function (y) { let d = null; a.forEach(function (x) { if (d === null || Math.abs(y - x) < Math.abs(d)) d = y - x; }); if (d !== null && Math.abs(d) < 5) { if (d < 0) up++; else if (d > 0) down++; } });
    }
    return up > 2 * down ? 'up' : down > 2 * up ? 'down' : 'still';
  };
  await labSet(page, { V: 12, bat: true, VB: 20 });
  const dUp = await drift(); ok(dUp === 'up', 'lab: dots run up R3\'s wire (against i3) with a 20 V battery: ' + dUp);
  await labSet(page, { V: 12, bat: false, VB: 20 });
  const dDown = await drift(); ok(dDown === 'down', 'lab: dots run down R3\'s wire (with i3) with R4 in place: ' + dDown);
  /* Experiments' numbers. */
  await labSet(page, { V: 12, bat: true, VB: 2 }); L = await labRead(page);
  ok(L.rows[4].join('|') === 'battery|2.00 V|1.00 A|2.00 W absorbed' && L.rows[0][2] === '3.00 A' && /battery absorbs power: current enters its \+ terminal, so it is being charged/.test(L.note), 'experiment 1: 2 V battery ' + JSON.stringify(L.rows) + ' ' + L.note);
  await labSet(page, { V: 12, bat: true, VB: 7.2 }); L = await labRead(page);
  ok(L.rows[4].join('|') === 'battery|7.20 V|0 A|0 W', 'experiment 2: changeover at 7.2 V ' + JSON.stringify(L.rows[4]));
  await labSet(page, { V: 12, bat: true, VB: 15 }); L = await labRead(page);
  ok(L.rows[0][3] === '18.0 W delivered' && L.rows[4][3] === '22.5 W delivered' && L.rows[3].join('|') === 'R3|−6.00 V|−1.50 A|9.00 W absorbed' && L.eq === 'Power delivered = power absorbed: source 18.00 + battery 22.50 = R1 4.50 + R2 27.00 + R3 9.00 = 40.50 W' && !/battery absorbs power/.test(L.note), 'experiment 3: 15 V ' + JSON.stringify(L.rows) + ' ' + L.eq);
  await labSet(page, { V: 11, bat: true, VB: 4 }); L = await labRead(page);
  ok(L.rows[2][1] === '6.00 V' && L.rows[4].join('|') === 'battery|4.00 V|0.500 A|2.00 W absorbed', 'experiment 4: 11 V and 4 V ' + JSON.stringify(L.rows));
  await labSet(page, { V: 12, bat: true, VB: 8 }); L = await labRead(page);
  ok(L.rows[4].join('|') === 'battery|8.00 V|−0.154 A|1.23 W delivered' && L.rows[0][2] === '2.31 A' && L.rows[2][2] === '2.46 A', 'slide 4 numbers at 8 V ' + JSON.stringify(L.rows));
  /* Nothing flowing: the balance line says so in words. */
  await labSet(page, { V: 0, bat: false, VB: 2 }); L = await labRead(page);
  ok(L.eq === 'No current flows: nothing delivers or absorbs power (0.00 W)', 'lab with no current: ' + L.eq);
  await labSet(page, { V: 0, bat: true, VB: 0 }); L = await labRead(page);
  ok(L.eq === 'No current flows: nothing delivers or absorbs power (0.00 W)', 'lab with no current, 0 V battery: ' + L.eq);
  /* Slide 4 at 8 V: the current to three figures, so (8)(0.154) multiplies out to 1.23 W. */
  const s4t = await page.evaluate(function () { return [document.querySelector('#slide-4 .row[data-s="4"] small').textContent, Array.prototype.map.call(document.querySelectorAll('#slide-4 .p-blue + text'), function (t) { return t.textContent; }).join('|')]; });
  ok(s4t[0] === "the branch current reverses: −0.154 A, so 0.154 A flows up out of the battery's + terminal. It delivers (8)(0.154) = 1.23 W" && /−0\.154 A/.test(s4t[1]) && !/0\.15 A/.test(s4t[1]) && Math.abs(8 * 0.154 - 1.23) < 0.005, 'slide 4 at 8 V: ' + JSON.stringify(s4t));
  /* Exit ticket Q1 asks for the power absorbed (key −8 W). */
  ok(await page.evaluate(function () { const li = document.querySelector('.exit li'); return li.textContent.indexOf('What is p, the power the element absorbs?') > 0 && li.querySelector('input').dataset.ans === '-8'; }), 'exit Q1 asks for p absorbed');
  /* Energy counter and Reset: rises at 36 W; falls while the source absorbs (2 V source against a 20 V battery). */
  await labSet(page, { V: 12, bat: false, VB: 2 });
  await page.click('#labreset');
  const w0 = await page.evaluate(function () { return document.getElementById('labw').textContent; });
  await page.waitForTimeout(1200);
  const w1 = await page.evaluate(function () { return document.getElementById('labw').textContent; });
  ok(/^[0-2] J$/.test(w0), 'energy counter after Reset ' + w0);
  const j1 = parseFloat(w1);
  /* the readout updates on the shell clock every 250 ms (addClock), so after 1.2 s it shows at least 0.95 s of counting */
  ok(j1 >= 36 * 0.9 && j1 <= 36 * 1.6, 'energy counter after about 1.2 s at 36 W: ' + w1);
  await labSet(page, { V: 2, bat: true, VB: 20 }); L = await labRead(page);
  await page.click('#labreset'); await page.waitForTimeout(1200);
  const w2 = await page.evaluate(function () { return document.getElementById('labw').textContent; });
  ok(/source is absorbing power now: current enters its \+ terminal, so it acts as a load/.test(L.note) && /absorbed$/.test(L.rows[0][3]) && /^−\d+ J$/.test(w2), 'energy counter falls while the source absorbs: ' + w2 + ' ' + L.rows[0][3]);
  await labSet(page, { V: 12, bat: false, VB: 2 });
  /* Exit ticket. */
  const ex = await page.evaluate(function () {
    const ins = document.querySelectorAll('.exit [data-ans]');
    const set = function (vals) { vals.forEach(function (v, k) { ins[k].value = v; }); document.getElementById('exitchk').click();
      return [document.getElementById('exitres').textContent, Array.prototype.map.call(document.querySelectorAll('.exit .mark'), function (m) { return m.textContent; })]; };
    return [set(['-8', 'true', 'yes', '2']), set(['−8.1', 'true', 'yes', '2.1']), set(['abc', 'false', '', 'no'])];
  });
  ok(ex[0][0] === '4 of 4 right.' && ex[0][1].every(function (m) { return m === ' ✓'; }), 'exit all right ' + JSON.stringify(ex[0]));
  ok(ex[1][0] === '3 of 4 right.' && ex[1][1][0] === ' ✓' && ex[1][1][3] === ' ✗ try again (slide 4)', 'exit 2 % tolerance, true minus and slide reference ' + JSON.stringify(ex[1]));
  ok(ex[2][0] === '0 of 4 right.' && ex[2][1][0] === ' ✗ enter a number' && ex[2][1][1] === ' ✗ try again (slide 2)' && ex[2][1][2] === ' ✗ choose an answer' && ex[2][1][3] === ' ✗ enter a number', 'exit refusals (shell v0.7: an unanswered choice is asked for) ' + JSON.stringify(ex[2]));
  /* Worksheet: store, restore, export, bad store. */
  await page.fill('#wsn', 'Test Student'); await page.fill('#wss', '02'); await page.fill('#wsd', '2026-12-21');
  await page.fill('[data-k="e1"]', '+2 W, it absorbs');
  const stored = await page.evaluate(function () { return localStorage.getItem('ece2003-C4-worksheet'); });
  ok(/"name":"Test Student"/.test(stored) && /"e1":"\+2 W, it absorbs"/.test(stored), 'worksheet stored ' + stored);
  const keys = await page.evaluate(function () { return Object.keys(localStorage).sort().join(','); });
  ok(keys === 'ece2003-C4-worksheet,ece2003-theme', 'only own storage keys ' + keys);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#wsexp')]);
  ok(dl.suggestedFilename() === 'C4_worksheet.txt', 'export file name ' + dl.suggestedFilename());
  const txt = fs.readFileSync(await dl.path(), 'utf8');
  ok(/^ECE 2003 · The Passive Sign Convention and Power Balance v2\.1\.14 · Experiments\n/.test(txt) && /Name: Test Student/.test(txt) && /Experiment 1: A battery being charged\n\+2 W, it absorbs/.test(txt), 'export contents ' + JSON.stringify(txt.slice(0, 200)));
  ok(await page.evaluate(function () { return document.getElementById('wsnote').textContent; }) === 'Exported to C4_worksheet.txt.', 'export status');
  /* Restored: a fresh context that holds exactly what the page stored (as in the C1 and C2 tests). */
  const rc = await ctx.browser().newContext();
  await rc.addInitScript(function (v) { localStorage.setItem('ece2003-C4-worksheet', v); }, stored);
  const tab = await rc.newPage();
  await tab.goto(await pageUrl(FILE)); await tab.waitForTimeout(300);
  const back = await tab.evaluate(function () { return [document.getElementById('wsn').value, document.querySelector('[data-k="e1"]').value, document.getElementById('wsd').value, document.getElementById('wss').value]; });
  ok(back.join('|') === 'Test Student|+2 W, it absorbs|2026-12-21|02', 'worksheet restored ' + back.join('|'));
  await rc.close();
  for (const bad of ['{not json', '[1,2]', '{"name":5}', '{"hack":"x"}', '{"date":"yesterday"}']) {
    const c2 = await ctx.browser().newContext();
    await c2.addInitScript(function (b) { localStorage.setItem('ece2003-C4-worksheet', b); }, bad);
    const p2 = await c2.newPage();
    await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
    const r = await p2.evaluate(function () { return [document.getElementById('wsnote').textContent, document.getElementById('wsn').value]; });
    await c2.close();
    /* shell v0.7 (item 1, Weeks 1–4 fix pass): an unreadable record is refused whole; otherwise each bad field is left out
       and named with its cause, and the valid fields load (none here, so the name box stays empty). */
    const wsWhole = bad === '{not json' || bad === '[1,2]';
    ok((wsWhole ? /were not loaded: .+\. The worksheet starts empty\.$/ : /were not loaded: .+ \((not text|not a box on this page|not a date)\)\. Everything else was loaded\.$/).test(r[0]) && r[1] === '', 'bad store refused ' + bad + ': ' + r[0]);
  }
  /* Freeze dots: the dots stand still; resumed, they move. */
  const look = function () { return page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#s2c-dots circle'), function (c) { return c.getAttribute('cx') + ',' + c.getAttribute('cy'); }).join(' '); }); };
  await seen(page, 's2c');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const f0 = await look(); await page.waitForTimeout(400); const f1 = await look();
  ok(f0 === f1 && await page.evaluate(function () { return document.getElementById('motion').getAttribute('aria-pressed'); }) === 'true', 'frozen: dots still');
  await page.evaluate(function () { document.getElementById('motion').click(); });
  const m0 = await look(); await page.waitForTimeout(400); const m1 = await look();
  ok(m0 !== m1, 'moving again: dots move');
  /* Chips: chip 3 of slide 2 goes to stage 3 and plays. */
  const ch = await page.evaluate(function () { document.querySelectorAll('#s2-chips button')[2].click(); const b = document.querySelector('[data-p="s2"]'); return [b.querySelector('.pos').textContent, b.querySelector('.pl').textContent]; });
  ok(ch[0] === 'Stage 3 of 6' && ch[1] === '❚❚ Pause', 'chip plays its stage ' + JSON.stringify(ch));
  await page.evaluate(function () { document.querySelector('[data-p="s2"] .pl').click(); });
  await fixPassChecks(page);
}

/** v2.1.1 checks, one per fixed defect or decision (Weeks 1-4 fix pass). */
async function fixPassChecks(page) {
  /* VIS-C4-001: no + or − reference mark lies under a pill, in any figure, at the stage it shows. */
  const cov = await page.evaluate(function () {
    const out = [];
    ['s2c', 's3c', 's4c', 's5c', 'labc'].forEach(function (id) {
      const svg = document.getElementById(id), box = document.querySelector('[data-p="' + id.slice(0, 2) + '"]');
      const marks = Array.prototype.filter.call(svg.querySelectorAll('text'), function (t) { return /^[+−]$/.test(t.textContent); });
      const pills = svg.querySelectorAll('rect.pill');
      const n = box ? box.querySelectorAll('.chips button').length : 1;
      for (let st = 1; st <= n; st++) {
        if (box) box.querySelectorAll('.chips button')[st - 1].click();
        if (box) box.querySelector('.pl').textContent.indexOf('Pause') >= 0 && box.querySelector('.pl').click();
        marks.forEach(function (m) {
          if (m.closest('.st.off')) return;
          const a = m.getBBox(), am = m.getCTM();
          pills.forEach(function (r) {
            if (r.closest('.st.off')) return;
            const b = r.getBBox(), gap = 2;
            if (a.x < b.x + b.width + gap && a.x + a.width > b.x - gap && a.y < b.y + b.height + gap && a.y + a.height > b.y - gap) out.push(id + ' stage ' + st + ': "' + m.textContent + '" at ' + m.getAttribute('x') + ',' + m.getAttribute('y') + ' under pill ' + r.getAttribute('x') + ',' + r.getAttribute('y'));
          });
        });
      }
    });
    return out;
  });
  ok(cov.length === 0, 'VIS-C4-001 every + and − reference mark clear of every pill: ' + JSON.stringify(cov));
  const flip = await page.evaluate(function () {
    const b = document.querySelector('[data-p="s3"]'); b.querySelectorAll('.chips button')[2].click(); b.querySelector('.pl').click();
    const plus = Array.prototype.find.call(document.querySelectorAll('#s3c text'), function (t) { return t.textContent === '+' && t.getAttribute('y') === '214'; });
    return !!plus && !plus.closest('.st.off');
  });
  ok(flip, 'VIS-C4-001 R2\'s flipped + shows at slide 3 stage 3');
  /* VIS-C4-002, PPR-W12-X02: keys. Blue means current only, and slides 2-4 key the dots. */
  const keys = await page.evaluate(function () {
    return ['slide-1', 'slide-2', 'slide-3', 'slide-4', 'worked', 'lab'].map(function (id) {
      return Array.prototype.map.call(document.querySelectorAll('#' + id + ' .key .k'), function (k) { return k.className.replace('k ', '') + '=' + k.textContent; });
    });
  });
  const blue = [].concat.apply([], keys).filter(function (k) { return /^k-blue=/.test(k); });
  ok(blue.length === 6 && blue.every(function (k) { return /current/.test(k); }), 'PPR-W12-X02 every blue key entry means current: ' + JSON.stringify(blue));
  ok([1, 2, 3].every(function (n) { return keys[n].some(function (k) { return /^k-blue=.*\+ charge moving/.test(k); }); }), 'VIS-C4-002 slides 2-4 key the dots: ' + JSON.stringify(keys.slice(1, 4)));
  ok(!keys.some(function (ks) { return ks.some(function (k) { return /;/.test(k.split('=')[1]) && /delivered|absorbed/.test(k) && /reference/.test(k); }); }), 'PPR-W12-X02 no key entry mixes a reference with a power: ' + JSON.stringify(keys));
  ok(/\+ charge, moving/.test(keys[5].join('|')), 'SH-VIS-006 lab key: ' + keys[5].join('|'));
  /* PPR-C4-001: slide 1's narration names no value the sliders can change. */
  const nar = await page.evaluate(function () {
    const b = document.querySelector('[data-p="s1"]'), out = [];
    for (let k = 0; k < 6; k++) { b.querySelectorAll('.chips button')[k].click(); out.push(b.querySelector('.nar .txt').textContent); b.querySelector('.pl').click(); }
    return out;
  });
  ok([1, 2, 4].every(function (k) { return !/\d/.test(nar[k]); }), 'PPR-C4-001 slide 1 stages 2, 3 and 5 name no number: ' + JSON.stringify([nar[1], nar[2], nar[4]]));
  /* SH-TEST-002: the energy counter keeps counting with Freeze dots on. */
  await page.evaluate(function () { document.getElementById('labreset').click(); document.getElementById('motion').click(); });
  await page.waitForTimeout(1200);
  const fz = await page.evaluate(function () { return [document.getElementById('labw').textContent, document.getElementById('motion').getAttribute('aria-pressed')]; });
  ok(fz[1] === 'true' && parseFloat(fz[0]) >= 36, 'SH-TEST-002 energy counter counts while frozen: ' + JSON.stringify(fz));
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
    const w1 = set(['20', '8', '-12']);
    hint.click(); const h1 = host.querySelectorAll('.yt-hints li').length; hint.click(); const h2 = host.querySelectorAll('.yt-hints li').length;
    const right = set(['-20', '8', '12']), right2 = set(['−20.05', '8.09', '11.95']), off = set(['-20', '8', '12.2']);
    return { order: order, btns: btns, n: ins.length, w1: w1, h1: h1, h2: h2, right: right, right2: right2, off: off, text: host.textContent, nav: !!document.querySelector('nav a[href="#your-turn"]'), sub: host.querySelectorAll('sub').length };
  });
  ok(yt.order[0] < yt.order[1] && yt.order[1] < yt.order[2] && yt.nav, 'D1 Your turn between the worked example and the summary, with a nav link');
  ok(yt.n === 3 && yt.btns.some(function (b) { return /check/i.test(b); }) && yt.btns.some(function (b) { return /hint/i.test(b); }) && !/show solution/i.test(yt.text), 'D1 three boxes, Check and Hint, no Show solution: ' + yt.btns.join('|'));
  ok(/A's arrow enters its − terminal, so p = −v i/.test(yt.w1) && /minus times minus is plus/.test(yt.w1), 'D1 wrong answers named: ' + yt.w1);
  ok(yt.h1 === 1 && yt.h2 === 2, 'D1 two hints, one at a time');
  ok(/Every answer is right/.test(yt.right) && /Every answer is right/.test(yt.right2) && !/Every answer is right/.test(yt.off), 'D1 right answers accepted within ±0.1 W, 0.2 W off refused: ' + yt.right + ' / ' + yt.right2 + ' / ' + yt.off);
  ok(/±0\.1 W/.test(yt.text) && yt.sub >= 6, 'D1 tolerance stated and subscripts shown: ' + yt.text.slice(0, 500));
  /* PPR-W12-X01, SH-VIS-004, item 13, SH-VIS-001. */
  const sm = await page.evaluate(function () {
    const q = function (s) { return document.querySelector(s); };
    return { h3: q('#summary .side h3').textContent,
      bar: Array.prototype.map.call(document.querySelectorAll('#slide-2 svg + svg rect'), function (r) { return r.getAttribute('class') + ':' + getComputedStyle(r).opacity; }),
      arrows: Array.prototype.map.call(document.querySelectorAll('svg line[marker-end]'), function (l) { return parseFloat(getComputedStyle(l).strokeWidth); }),
      axes: Array.prototype.map.call(document.querySelectorAll('svg .fig-axis'), function (l) { return parseFloat(getComputedStyle(l).strokeWidth); }),
      marks: ['s2c', 's3c', 's4c', 's5c', 'labc'].map(function (id) { const m = q('#' + id + ' .srcmarks'), d = q('#' + id + '-dots'); return !!m && (!d || !!(d.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)); }) };
  });
  ok(sm.h3 === 'What we determined', 'PPR-W12-X01 summary heading ' + sm.h3);
  ok(sm.bar.filter(function (b) { return /^bseg:1$/.test(b); }).length === 4, 'SH-VIS-004 absorbed bar in four solid segments ' + sm.bar);
  ok(sm.arrows.length >= 15 && sm.arrows.every(function (w) { return w >= 6; }), 'item 13 every arrow 6 px: ' + sm.arrows);
  ok(sm.axes.length === 2 && sm.axes.every(function (w) { return w >= 3; }), 'item 13 heavy axes: ' + sm.axes);
  ok(sm.marks.every(Boolean), 'SH-VIS-001 source marks above the dots ' + sm.marks);
}
