/* Developer test of the Week 2 lectures v2.1.1 (Weeks 1–4 fix pass, 29 Dec 2026): C5 Complex Algebra and Phasors,
   C6 Resistors, Capacitors and Inductors, C7 Impedance and Admittance. Not acceptance.
   Usage: node tests/wk2_page_test.js <absolute path to the built html> <C5|C6|C7> [screenshot folder]
   Common checks, at 1366×768 and 1093×614 (125 %), light and dark: no console errors, no network requests, no sideways
   scroll; the version in four places and the owner line; every player stepped through every stage (row ringed, chip
   pressed, no clipped box); text contrast ≥ 4.5:1 for HTML text and SVG labels against the page; SVG figure strokes
   (arrows, waves, axes) ≥ 3:1 against the page; no visible text under 13 CSS px at 1366; no long task ≥ 50 ms in the
   3 s after load with the page idle; the summary's Previous/Next links (the D2 name table); the "What we determined"
   list; the Your-turn problem (right answers accepted, each listed wrong answer named, no Show solution); the exit
   ticket's right answers. Per lecture: C5 Doug's two steps (d/dt → jω), the lab's arrow labels and key and B not
   covered, slide 3 not redrawn while off screen; C6 the signed reactance (D3), the field arrows not in current red,
   the lab drawn only on change; C7 DEFECT-C6-001 (a sweep of the lab's sliders across −5 m℧ < B < 0 and a random
   sweep, the printed sign against a hand solution), DEFECT-C6-002 (Z = 0, angle undefined), DEFECT-C6-003 wording,
   and the D2 worksheet move between the C6 and C7 keys. With a screenshot folder, saves every section at its last
   stage in each view. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], LEC = process.argv[3], SHOTS = process.argv[4] || null;
const VERSION = 'v2.1.2';
const MIN_TEXT = 4.5, MIN_STROKE = 3, MIN_PX = 13, LONG_MS = 50, IDLE_MS = 3000, STAGE_WAIT = 550;
const SWEEP_N = 400;                         /* random lab settings (C7) */
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
const NAMES = {
  C4: '../Week_01/C4_Passive_Sign_Convention_and_Power_Balance_v2.1.10.html',
  C5: 'C5_Complex_Algebra_and_Phasors_v2.1.10.html',
  C6: 'C6_Resistors_Capacitors_and_Inductors_v2.1.10.html',
  C7: 'C7_Impedance_and_Admittance_v2.1.10.html',
  C8: '../Week_03/C8_Circuit_Elements_in_Series_v2.1.10.html'
};
const LECS = {
  C5: { title: 'Complex Algebra and Phasors', prev: NAMES.C4, next: NAMES.C6, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 7], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
    yt: { id: 'yt5', right: ['10', '−30'], wrong: [['20', '−30', /adds the peaks/i], ['10', '−60', /adds the angles/i]] }, exit: ['5', '45', '−20', '8.72'] },
  C6: { title: 'Resistors, Capacitors and Inductors', prev: NAMES.C5, next: NAMES.C7, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
    yt: { id: 'yt6', right: ['−50', '100'], wrong: [['50', '100', /sign/i], ['−50', '0.04', /ωC/]] }, exit: ['2', '40', '5', '−10'] },
  C7: { title: 'Impedance and Admittance', prev: NAMES.C6, next: NAMES.C8, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
    yt: { id: 'yt7', right: ['24', '5'], wrong: [['70', '5', /series/i], ['24', '7', /peaks/i]] }, exit: ['−53.13', '100', '120', '12'] }
};
const L = LECS[LEC];
const fails = [];
let checks = 0;
/** Record one check. */
function ok(cond, what) { checks++; if (!cond) fails.push(what); }

/* ── hand solutions (written for this test) ── */
/** The page's two-decimal number: true minus, a size below 0.005 is 0.00. */
function f2(x) { return (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−'); }
/** Complex helpers. */
function cdiv(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
/** C7 lab live line by hand: con 's' or 'p', branches R1 + jX1, R2 + jX2 (Ω). */
function c7Line(con, R1, X1, R2, X2) {
  const z1 = [R1, X1], z2 = [R2, X2], zero = function (z) { return z[0] === 0 && z[1] === 0; };
  let Z = null, Y = null;
  if (con === 's') { Z = [R1 + R2, X1 + X2]; Y = zero(Z) ? null : cdiv([1, 0], Z); }
  else if (zero(z1) || zero(z2)) { Z = [0, 0]; Y = null; }
  else { const y1 = cdiv([1, 0], z1), y2 = cdiv([1, 0], z2); Y = [y1[0] + y2[0], y1[1] + y2[1]]; Z = zero(Y) ? null : cdiv([1, 0], Y); }
  const sg = function (b) { const t = f2(b); return t.charAt(0) === '−' ? '− ' : '+ '; };
  const m = Z ? Math.hypot(Z[0], Z[1]) : Infinity;
  const zs = !Z || m > 1e6 ? 'an open circuit' : m === 0 ? 'Z = 0 Ω, angle undefined (a short circuit)'
    : 'Z = ' + f2(Z[0]) + ' ' + sg(Z[1]) + 'j' + f2(Math.abs(Z[1])) + ' = ' + f2(m) + ' ∠ ' + f2(Math.atan2(Z[1], Z[0]) * 180 / Math.PI) + '° Ω';
  const ys = Y ? 'Y = ' + f2(Y[0] * 1000) + ' ' + sg(Y[1] * 1000) + 'j' + f2(Math.abs(Y[1]) * 1000) + ' m℧' : 'Y: infinite, a short circuit';
  return { line: (con === 's' ? 'Series: ' : 'Parallel: ') + zs + ';  ' + ys, B: Y ? Y[1] * 1000 : null };
}

/* ── in-page audits ── */
/** Contrast, clipping and size of visible text, and figure stroke contrast. Runs in the page. */
function audit(a) {
  const minText = a[0], minStroke = a[1], minPx = a[2], out = { text: [], stroke: [], small: [], clipped: [] };
  const rgb = function (s) { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 1]; };
  const lum = function (c) { const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = function (p, q) { const x = lum(p), y = lum(q); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bgOf = function (el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { if (e.namespaceURI === 'http://www.w3.org/2000/svg' && e.tagName !== 'svg') continue; const c = rgb(getComputedStyle(e).backgroundColor); if (c.length < 4 || c[3] > 0.5) return c; } return [255, 255, 255]; };
  const shown = function (e) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; } return true; };
  document.querySelectorAll('main *, header *, nav *').forEach(function (e) {
    const own = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!own || !shown(e) || e.closest('math') || e.tagName === 'OPTION') return;
    const s = getComputedStyle(e), svg = e.namespaceURI === 'http://www.w3.org/2000/svg';
    if (svg && e.closest('[mask],[filter]')) return;
    const fg = rgb(svg ? s.fill : s.color), bg = bgOf(e), name = (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' "' + e.textContent.trim().slice(0, 30) + '"';
    if (!/^rgb/.test(svg ? s.fill : s.color)) return;
    const pill = svg && e.previousElementSibling && /\bpill\b/.test(e.previousElementSibling.getAttribute('class') || '');
    const under = pill ? rgb(getComputedStyle(e.previousElementSibling).fill) : bg;
    if (ratio(fg, under) < minText) out.text.push(name + ' ' + ratio(fg, under).toFixed(2));
    const px = svg ? parseFloat(s.fontSize) * (e.getScreenCTM() ? e.getScreenCTM().a : 1) : parseFloat(s.fontSize);
    if (px < minPx - 0.05) out.small.push(name + ' ' + px.toFixed(1) + ' px');
  });
  document.querySelectorAll('main svg line, main svg path, main svg polyline').forEach(function (e) {
    if (!shown(e)) return;
    const s = getComputedStyle(e);
    if (s.stroke === 'none' || !/^rgb/.test(s.stroke) || e.closest('marker') || /\b(gl|cgrid|bgf|ring2|pill)\b/.test(e.getAttribute('class') || '')) return;
    const r = ratio(rgb(s.stroke), bgOf(e.ownerSVGElement));
    if (r < minStroke) out.stroke.push((e.id || e.getAttribute('class') || e.tagName) + ' ' + s.stroke + ' ' + r.toFixed(2));
  });
  document.querySelectorAll('.side, .fig, .box, .key, .chips').forEach(function (b) { if (shown(b) && b.scrollWidth > b.clientWidth + 2 && getComputedStyle(b).overflowX === 'visible') out.clipped.push((b.id || b.className) + ' ' + b.scrollWidth + '>' + b.clientWidth); });
  return out;
}

/** Step player p through n stages with the arrows; returns problems found. */
async function stepPlayer(page, p, n) {
  return page.evaluate(async function (a) {
    const box = document.querySelector('[data-p="' + a[0] + '"]'), bad = [];
    const wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    for (let j = 0; j < 8; j++) box.querySelector('.ctl .b').click();
    for (let k = 0; k < a[1]; k++) {
      if (k) box.querySelector('.ctl .n').click();
      await wait(a[2]);
      const chips = box.querySelectorAll('.chips button');
      if (chips.length !== a[1]) bad.push(a[0] + ': ' + chips.length + ' chips, not ' + a[1]);
      if (chips[k] && chips[k].getAttribute('aria-pressed') !== 'true') bad.push(a[0] + ' stage ' + (k + 1) + ': chip not pressed');
    }
    return bad;
  }, [p, n, STAGE_WAIT]);
}

(async function main() {
  ok(!!L, 'lecture argument ' + LEC);
  const browser = await chromium.launch();
  const html = fs.readFileSync(FILE, 'utf8');
  ok((html.match(/<meta name="version" content="([^"]+)">/) || [])[1] === VERSION, 'meta version');
  ok(html.indexOf('<title>' + L.title + ' ' + VERSION + '</title>') >= 0, 'title');
  ok(html.indexOf('\n  Version: ' + VERSION + '\n') >= 0 && /Owner Claude: Claude Code \(author\)/.test(html), 'header comment version and owner line');
  ok(FILE.endsWith(NAMES[LEC]), 'file name ' + FILE);
  const script = html.slice(html.indexOf('<script>'));
  ok(!/innerHTML|window\.__|eval\(|document\.write|new Function/.test(script), 'forbidden script calls');
  ok(!/ style="/.test(html), 'inline style attribute');
  ok(!/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '')), 'no external URL');
  for (const theme of ['light', 'dark']) {
    for (const vw of VIEWS) {
      const tag = LEC + ' ' + theme + ' ' + vw.z;
      const ctx = await browser.newContext({ viewport: { width: vw.w, height: vw.h } });
      await ctx.addInitScript(function (t) {
        try { localStorage.setItem('ece2003-theme', t); } catch (e) { /* none */ }
        window.addEventListener('DOMContentLoaded', function () {
          try { new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) { document.documentElement.dataset.lt = (document.documentElement.dataset.lt || '') + Math.round(e.startTime) + ':' + Math.round(e.duration) + ' '; }); }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* none */ }
        });
      }, theme);
      const page = await ctx.newPage();
      const errs = [], net = [];
      page.on('console', function (m) { if (m.type() === 'error') errs.push(m.text()); });
      page.on('pageerror', function (e) { errs.push(String(e)); });
      page.on('request', function (r) { if (!/^(file|data|blob):/.test(r.url()) && !isPageUrl(r.url())) net.push(r.url()); });
      await page.goto(await pageUrl(FILE));
      await page.waitForLoadState('load');
      const t0 = await page.evaluate(function () { return performance.now(); });
      await page.waitForTimeout(IDLE_MS);
      const lt = await page.evaluate(function (t) { return (document.documentElement.dataset.lt || '').trim().split(' ').filter(function (x) { return x && +x.split(':')[0] > t; }); }, t0);
      ok(!lt.length, tag + ': long tasks after load (start:ms) ' + lt.join(' '));
      ok(await page.evaluate(function () { return document.documentElement.dataset.theme; }) === theme, tag + ': theme');
      ok(await page.evaluate(function (v) { return document.getElementById('badge').textContent === v; }, VERSION), tag + ': badge');
      ok(await page.evaluate(function () { return document.documentElement.scrollWidth <= window.innerWidth + 1; }), tag + ': no sideways scroll');
      for (const pl of L.players) {
        (await stepPlayer(page, pl[0], pl[2])).forEach(function (b) { ok(false, tag + ': ' + b); });
        if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); const el = await page.$('#' + pl[1]); await el.screenshot({ path: SHOTS + '/' + LEC + '_' + theme + '_' + vw.w + '_' + pl[1] + '.png' }); await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      }
      if (SHOTS) { await page.evaluate(function () { document.querySelector('nav').style.position = 'static'; }); for (const id of ['your-turn', 'summary', 'lab', 'experiments']) { const el = await page.$('#' + id); if (el) await el.screenshot({ path: SHOTS + '/' + LEC + '_' + theme + '_' + vw.w + '_' + id + '.png' }); } await page.evaluate(function () { document.querySelector('nav').style.position = ''; }); }
      const a = await page.evaluate(audit, [MIN_TEXT, MIN_STROKE, MIN_PX]);
      a.text.forEach(function (c) { ok(false, tag + ' text contrast: ' + c); });
      a.stroke.forEach(function (c) { ok(false, tag + ' stroke contrast: ' + c); });
      a.clipped.forEach(function (c) { ok(false, tag + ' clipped: ' + c); });
      if (vw.w === 1366) a.small.forEach(function (c) { ok(false, tag + ' text under 13 px: ' + c); });
      if (theme === 'light' && vw.w === 1366) await deep(page, ctx, tag);
      ok(!errs.length, tag + ': console errors ' + errs.join(' | '));
      ok(!net.length, tag + ': network requests ' + net.join(' '));
      await ctx.close();
    }
  }
  if (LEC === 'C7' || LEC === 'C6') await migration(browser);
  await browser.close();
  fails.forEach(function (f) { console.log('FAIL ' + f); });
  console.log((fails.length ? 'FAILED ' : 'PASSED ') + (checks - fails.length) + '/' + checks + ' checks, ' + fails.length + ' failures');
  process.exit(fails.length ? 1 : 0);
})();

/** Lecture checks in the light 1366 view. */
async function deep(page, ctx, tag) {
  const links = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#summary a'), function (a) { return [a.getAttribute('href'), a.parentNode.textContent]; }); });
  ok(links.length === 2 && links[0][0] === L.prev && links[1][0] === L.next && /^Previous: /.test(links[0][1]), tag + ': summary links ' + JSON.stringify(links));
  ok(await page.evaluate(function () { return Array.prototype.some.call(document.querySelectorAll('#summary h3'), function (h) { return h.textContent === 'What we determined'; }) && document.querySelector('#summary h3 + ul.sum li') !== null && Array.prototype.every.call(document.querySelectorAll('#summary h3 + ul.sum li'), function (li) { return +getComputedStyle(li).opacity === 1; }); }), tag + ': What we determined list, every item visible');
  ok(await page.evaluate(function () { return !!document.querySelector('nav a[href="#your-turn"]'); }), tag + ': nav link to Your turn');
  /* Your turn */
  const yt = L.yt;
  const tryYt = async function (vals) {
    return page.evaluate(function (a) {
      const host = document.getElementById(a[0]), ins = host.querySelectorAll('input');
      a[1].forEach(function (v, k) { ins[k].value = v; ins[k].dispatchEvent(new Event('input')); });
      host.querySelector('button.pri').click();
      return host.querySelector('.fb').textContent;
    }, [yt.id, vals]);
  };
  ok(/right|done|well/i.test(await tryYt(yt.right)) && !(await page.evaluate(function (id) { return /Show solution/i.test(document.getElementById(id).textContent); }, yt.id)), tag + ': Your turn accepts ' + yt.right);
  for (const w of yt.wrong) { const fb = await tryYt(w.slice(0, 2)); ok(w[2].test(fb), tag + ': Your turn names the mistake for ' + w.slice(0, 2) + ': ' + fb); }
  ok(await page.evaluate(function (id) { const h = document.getElementById(id); h.querySelectorAll('button')[1].click(); h.querySelectorAll('button')[1].click(); return h.querySelectorAll('.yt-hints li').length === 2; }, yt.id), tag + ': two hints');
  /* exit ticket */
  const ex = await page.evaluate(function (v) { const ins = document.querySelectorAll('.exit input'); v.forEach(function (x, k) { ins[k].value = x; }); document.getElementById('exitchk').click(); return document.getElementById('exitres').textContent; }, L.exit);
  ok(/4 of 4|all four|4\/4/i.test(ex), tag + ': exit ticket right answers ' + ex);
  if (LEC === 'C7') await deepC7(page, tag);
  if (LEC === 'C6') await deepC6(page, tag);
  if (LEC === 'C5') await deepC5(page, tag);
}

/** C7: DEFECT-C6-001 sweep, DEFECT-C6-002, DEFECT-C6-003. */
async function deepC7(page, tag) {
  const set = function (o) { return page.evaluate(function (q) { document.querySelector('.tog button[data-c="' + q[0] + '"]').click(); ['R1', 'X1', 'R2', 'X2'].forEach(function (k, n) { const e = document.getElementById(k); e.value = q[n + 1]; e.dispatchEvent(new Event('input')); }); return document.getElementById('liveeq').textContent; }, o); };
  const cases = [];
  for (let X1 = -50; X1 <= 50; X1++) for (const R1 of [40, 45, 50]) cases.push(['s', R1, X1, 0, 0]);   /* |B| under 5 m℧ for small X1 */
  for (let X2 = -50; X2 <= 50; X2 += 1) cases.push(['p', 50, 0, 50, X2]);
  let seed = 20261229;
  const rnd = function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let k = 0; k < SWEEP_N; k++) cases.push([rnd() < 0.5 ? 's' : 'p', Math.floor(rnd() * 51), Math.floor(rnd() * 101) - 50, Math.floor(rnd() * 51), Math.floor(rnd() * 101) - 50]);
  cases.push(['s', 0, 0, 0, 0], ['p', 0, 0, 12, 16], ['p', 0, 50, 0, -50]);
  let small = 0;
  for (const c of cases) {
    const got = await set(c), want = c7Line.apply(null, c);
    if (want.B !== null && want.B < 0 && want.B > -5) small++;
    ok(got === want.line, tag + ': lab line ' + c + ': ' + got + ' | want ' + want.line);
  }
  ok(small >= 20, tag + ': sweep reached −5 m℧ < B < 0 (' + small + ' settings)');
  ok(/angle undefined/.test(await set(['s', 0, 0, 0, 0])), tag + ': lab Z = 0 angle undefined');
  const z0 = await page.evaluate(function () { const r = document.getElementById('zR'), x = document.getElementById('zX'); r.value = 0; x.value = 0; r.dispatchEvent(new Event('input')); return document.getElementById('fp').textContent + '|' + document.getElementById('fk').textContent; });
  ok(/angle undefined/.test(z0) && !/∠ 0\.00°/.test(z0), tag + ': slide 1 Z = 0 angle undefined ' + z0);
  const txt = await page.evaluate(function () { return document.body.textContent; });
  ok(txt.indexOf('1/(4 Ω) = 250 m℧') >= 0 && txt.indexOf('1/4 Ω') < 0 && txt.indexOf('1/4 ℧') < 0, tag + ': 1/(4 Ω) wording');
  ok(/Freeze motion/.test(await page.evaluate(function () { return document.getElementById('motion').textContent; })), tag + ': Freeze motion');
}

/** C6: D3 signed reactance; field arrows not current red. */
async function deepC6(page, tag) {
  const txt = await page.evaluate(function () { return document.body.textContent; });
  ok(txt.indexOf('X_C = 1/(ωC)') < 0 && /X\s*C?\s*= −1\/\(ωC\)|−1\/\(ω\s*C\)/.test(txt.replace(/\s+/g, ' ')), tag + ': D3 signed X_C on the page');
  const fl = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#slide-2 .fl'), function (e) { return getComputedStyle(e).stroke; }); });
  ok(fl.length > 0 && fl.every(function (c) { return c !== 'rgb(224, 0, 18)'; }), tag + ': slide 2 field arrows not current red ' + fl.join(','));
  ok(await page.evaluate(function () { return /field E/.test(document.querySelector('#slide-2 .key').textContent); }), tag + ': field arrows in the key');
}

/** C5: Doug's two steps; lab labels and key. */
async function deepC5(page, tag) {
  const st = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#slide-3 .row'), function (r) { return r.textContent; }); });
  ok(st.length === 7 && /step 1/i.test(st[5]) && /step 2/i.test(st[6]), tag + ': slide 3 has the two steps ' + st.slice(5).join(' | '));
  const lab = await page.evaluate(function () { return ['labA', 'labB', 'labR'].map(function (id) { const e = document.getElementById(id); return e ? e.textContent : ''; }).join('|') + '#' + document.querySelector('#lab .key').textContent; });
  ok(/^A\|B\|A \+ B/.test(lab) && /A/.test(lab.split('#')[1]), tag + ': lab arrow labels and key ' + lab);
  ok(await page.evaluate(function () { const s = document.getElementById('labsvg'), r = document.getElementById('lR2'), b = document.getElementById('lB2'); return s.lastElementChild !== r && Array.prototype.indexOf.call(r.parentNode.children, r) < Array.prototype.indexOf.call(b.parentNode.children, b); }), tag + ': lab result drawn under B');
  ok(!/polar form is the one we will call a phasor/.test(await page.evaluate(function () { return document.body.textContent; })), tag + ': no "polar = phasor" line');
}

/** C6 and C7: v2.0.x worksheet records are moved between the two keys (D2), never mixed. */
async function migration(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function () {
    if (localStorage.getItem('ece2003-C6-worksheet') !== null || localStorage.getItem('ece2003-C7-worksheet') !== null) return;   /* seed once */
    localStorage.setItem('ece2003-C6-worksheet', JSON.stringify({ name: 'S', e1: 'impedance answer' }));   /* v2.0.x C6 = Impedance */
    localStorage.setItem('ece2003-C7-worksheet', JSON.stringify({ name: 'S', e1: 'rlc answer' }));         /* v2.0.x C7 = R, L and C */
  });
  const page = await ctx.newPage();
  await page.goto(await pageUrl(FILE));
  await page.waitForTimeout(400);
  const own = LEC === 'C7' ? 'impedance answer' : 'rlc answer';
  const r = await page.evaluate(function () { return [document.querySelector('#experiments [data-k="e1"]').value, localStorage.getItem('ece2003-C6-worksheet'), localStorage.getItem('ece2003-C7-worksheet'), document.getElementById('wsnote').textContent]; });
  ok(r[0] === own, LEC + ' migration: own v2.0.x answers loaded (' + r[0] + ')');
  ok(/rlc answer/.test(r[1]) && /yt-yt6-a/.test(r[1]) && /impedance answer/.test(r[2]) && /yt-yt7-a/.test(r[2]), LEC + ' migration: records swapped and marked ' + r[1] + ' ' + r[2]);
  ok(!/not a box/.test(r[3]), LEC + ' migration: no refusal note ' + r[3]);
  ok(/were moved there; this lecture's older answers were moved here\./.test(r[3]), LEC + ' migration: the note names the move ' + r[3]);
  await ctx.close();
  /* A second load, seeded with the moved records in a fresh context, moves nothing and changes nothing. (A reload in the
     same context is not used, so the second load starts from exactly the records the first one wrote.) */
  const c2 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await c2.addInitScript(function (a) { localStorage.setItem('ece2003-C6-worksheet', a[0]); localStorage.setItem('ece2003-C7-worksheet', a[1]); }, [r[1], r[2]]);
  const p2 = await c2.newPage();
  await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
  const again = await p2.evaluate(function (a) { return [document.querySelector('#experiments [data-k="e1"]').value, document.getElementById('wsnote').textContent, localStorage.getItem('ece2003-C6-worksheet') === a[0] && localStorage.getItem('ece2003-C7-worksheet') === a[1]]; }, [r[1], r[2]]);
  ok(again[0] === own && !/moved/.test(again[1]) && again[2], LEC + ' migration: a second load moves nothing ' + JSON.stringify(again));
  await c2.close();
  /* Edge case: this key holds a v2.0.x record, the other key already a v2.1 record: kept aside, not loaded, named. */
  const me = LEC === 'C7' ? 'ece2003-C7-worksheet' : 'ece2003-C6-worksheet', other = LEC === 'C7' ? 'ece2003-C6-worksheet' : 'ece2003-C7-worksheet';
  const otherMark = LEC === 'C7' ? 'yt-yt6-a' : 'yt-yt7-a';
  const c3 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await c3.addInitScript(function (a) {
    localStorage.setItem(a[0], JSON.stringify({ e1: 'old answer' })); const o = { e1: 'new answer' }; o[a[2]] = ''; localStorage.setItem(a[1], JSON.stringify(o)); }, [me, other, otherMark]);
  const p3 = await c3.newPage();
  await p3.goto(await pageUrl(FILE)); await p3.waitForTimeout(400);
  const q = await p3.evaluate(function (a) { return [document.querySelector('#experiments [data-k="e1"]').value, localStorage.getItem(a[0]), localStorage.getItem(a[0] + '-v2.0'), localStorage.getItem(a[1]), document.getElementById('wsnote').textContent]; }, [me, other]);
  ok(q[0] === '' && q[1] === null && /old answer/.test(q[2]) && /new answer/.test(q[3]) && /kept aside and not loaded/.test(q[4]), LEC + ' migration edge case: kept aside, other key untouched, note ' + JSON.stringify(q));
  await c3.close();
}
