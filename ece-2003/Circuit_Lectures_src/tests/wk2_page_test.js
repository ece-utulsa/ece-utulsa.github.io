/* Developer test of the Week 2 lectures (Weeks 1–4 fix pass, 29 Dec 2026; Week 2 order of 31 Dec 2026: C5 v2.1.13,
   C6 Impedance and Admittance v2.2.1, C7 Resistors, Capacitors and Inductors v2.2.1). Not acceptance.
   Usage: node tests/wk2_page_test.js <absolute path to the built html> <C5|C6|C7> [screenshot folder]
   Common checks, at 1366×768 and 1093×614 (125 %), light and dark: no console errors, no network requests, no sideways
   scroll; the version in four places and the owner line; every player stepped through every stage (row ringed, chip
   pressed, no clipped box); text contrast ≥ 4.5:1 for HTML text and SVG labels against the page; SVG figure strokes
   (arrows, waves, axes) ≥ 3:1 against the page; no visible text under 13 CSS px at 1366; no long task ≥ 50 ms in the
   3 s after load with the page idle; the summary's Previous/Next links (the D2 name table); the "What we determined"
   list; the Your-turn problem (right answers accepted, each listed wrong answer named, no Show solution); the exit
   ticket's right answers. Per lecture: C5 Doug's two steps (d/dt → jω), the lab's arrow labels and key and B not
   covered, slide 3 not redrawn while off screen; C7 (R, L and C) the signed reactance (D3), the field arrows not in
   current red, the lab drawn only on change; C6 (impedance) DEFECT-C6-001 (a sweep of the lab's sliders across
   −5 m℧ < B < 0 and a random sweep, the printed sign against a hand solution), DEFECT-C6-002 (Z = 0, angle
   undefined), DEFECT-C6-003 wording, the coil and capacitor sentence of slide 1, and the worksheet move between the C6
   and C7 keys (records a v2.1.x page saved go back by their Your-turn mark). With a screenshot folder, saves every section at its last
   stage in each view. Prints one line per failure and a summary. */
'use strict';
const { chromium } = require('playwright');
const { pageUrl, isPageUrl } = require('./_http');   /* pages are loaded over http, not file:// (one origin, as on the site) */
const fs = require('fs');

const FILE = process.argv[2], LEC = process.argv[3], SHOTS = process.argv[4] || null;
const VERSION = { C5: 'v2.1.13', C6: 'v2.2.1', C7: 'v2.2.1' }[LEC];
const MIN_TEXT = 4.5, MIN_STROKE = 3, MIN_PX = 13, LONG_MS = 50, IDLE_MS = 3000, STAGE_WAIT = 550;
const SWEEP_N = 400;                         /* random lab settings (C6) */
const VIEWS = [{ w: 1366, h: 768, z: '1366' }, { w: 1093, h: 614, z: '125 %' }];
const NAMES = {
  C4: '../Week_01/C4_Passive_Sign_Convention_and_Power_Balance_v2.1.15.html',
  C5: 'C5_Complex_Algebra_and_Phasors_v2.1.15.html',
  C6: 'C6_Impedance_and_Admittance_v2.2.3.html',
  C7: 'C7_Resistors_Capacitors_and_Inductors_v2.2.3.html',
  C8: '../Week_03/C8_Circuit_Elements_in_Series_v2.1.15.html'
};
const LECS = {
  C5: { title: 'Complex Algebra and Phasors', prev: NAMES.C4, next: NAMES.C6, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 7], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
    yt: { id: 'yt5', right: ['10', '−30'], wrong: [['20', '−30', /adds the peaks/i], ['10', '−60', /adds the angles/i]] }, exit: ['5', '45', '−20', '8.72'] },
  C7: { title: 'Resistors, Capacitors and Inductors', prev: NAMES.C6, next: NAMES.C8, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
    yt: { id: 'yt6', right: ['−50', '100'], wrong: [['50', '100', /sign/i], ['−50', '0.04', /ωC/]] }, exit: ['2', '40', '5', '−10'] },
  C6: { title: 'Impedance and Admittance', prev: NAMES.C5, next: NAMES.C7, players: [['op', 'opening', 4], ['s1', 'slide-1', 6], ['s2', 'slide-2', 6], ['s3', 'slide-3', 6], ['s4', 'slide-4', 6], ['s5', 'worked', 6]],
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
  if (LEC === 'C6') await deepZ(page, tag);
  if (LEC === 'C7') await deepRLC(page, tag);
  if (LEC === 'C5') await deepC5(page, tag);
}

/** C6 (impedance): DEFECT-C6-001 sweep, DEFECT-C6-002, DEFECT-C6-003; the coil and capacitor sentence (31 Dec 2026). */
async function deepZ(page, tag) {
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
  ok(txt.replace(/\s+/g, ' ').indexOf("A coil's impedance is jωL, and a capacitor's is −j/(ωC). The next lecture shows why.") >= 0, tag + ': slide 1 coil and capacitor sentence');
  ok(txt.indexOf('the one before this') < 0 && txt.indexOf('the R, L and C lecture, next') >= 0, tag + ': model text names the R, L and C lecture as next');
}

/** C7 (R, L and C): D3 signed reactance; field arrows not current red; slide 4 names Week 3 as next. */
async function deepRLC(page, tag) {
  const txt = await page.evaluate(function () { return document.body.textContent; });
  ok(txt.indexOf('X_C = 1/(ωC)') < 0 && /X\s*C?\s*= −1\/\(ωC\)|−1\/\(ω\s*C\)/.test(txt.replace(/\s+/g, ' ')), tag + ': D3 signed X_C on the page');
  const fl = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('#slide-2 .fl'), function (e) { return getComputedStyle(e).stroke; }); });
  ok(fl.length > 0 && fl.every(function (c) { return c !== 'rgb(224, 0, 18)'; }), tag + ': slide 2 field arrows not current red ' + fl.join(','));
  ok(await page.evaluate(function () { return /field E/.test(document.querySelector('#slide-2 .key').textContent); }), tag + ': field arrows in the key');
  ok(txt.indexOf('Week 3, next, puts them together in circuits') >= 0 && txt.indexOf('impedance lecture, next') < 0, tag + ': slide 4 names Week 3 as next');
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

/** C6 and C7: records a v2.1.x page saved (each marked with its lecture's Your-turn key) go back to their lecture's key,
    never mixed; v2.0.x records (no mark) already sit under their lecture's key and stay there. */
async function migration(browser) {
  const IMP = 'ece2003-C6-worksheet', RLC = 'ece2003-C7-worksheet';
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(function (k) {
    if (localStorage.getItem(k[0]) !== null || localStorage.getItem(k[1]) !== null) return;   /* seed once */
    localStorage.setItem(k[0], JSON.stringify({ name: 'S', e1: 'rlc answer', 'yt-yt6-a': '' }));        /* v2.1.x C6 = R, L and C */
    localStorage.setItem(k[1], JSON.stringify({ name: 'S', e1: 'impedance answer', 'yt-yt7-a': '' })); /* v2.1.x C7 = Impedance */
  }, [IMP, RLC]);
  const page = await ctx.newPage();
  await page.goto(await pageUrl(FILE));
  await page.waitForTimeout(400);
  const own = LEC === 'C6' ? 'impedance answer' : 'rlc answer';
  const r = await page.evaluate(function (k) { return [document.querySelector('#experiments [data-k="e1"]').value, localStorage.getItem(k[0]), localStorage.getItem(k[1]), document.getElementById('wsnote').textContent]; }, [IMP, RLC]);
  ok(r[0] === own, LEC + ' migration: own v2.1.x answers loaded (' + r[0] + ')');
  ok(/impedance answer/.test(r[1]) && /yt-yt7-a/.test(r[1]) && !/yt-yt6-a/.test(r[1]) && /rlc answer/.test(r[2]) && /yt-yt6-a/.test(r[2]) && !/yt-yt7-a/.test(r[2]), LEC + ' migration: records swapped back ' + r[1] + ' ' + r[2]);
  ok(!/not a box/.test(r[3]), LEC + ' migration: no refusal note ' + r[3]);
  ok(/were moved there; this lecture's older answers were moved here\./.test(r[3]), LEC + ' migration: the note names the move ' + r[3]);
  await ctx.close();
  /* A second load, seeded with the moved records in a fresh context, moves nothing and changes nothing. */
  const c2 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await c2.addInitScript(function (a) { localStorage.setItem(a[2], a[0]); localStorage.setItem(a[3], a[1]); }, [r[1], r[2], IMP, RLC]);
  const p2 = await c2.newPage();
  await p2.goto(await pageUrl(FILE)); await p2.waitForTimeout(400);
  const again = await p2.evaluate(function (a) { return [document.querySelector('#experiments [data-k="e1"]').value, document.getElementById('wsnote').textContent, localStorage.getItem(a[2]) === a[0] && localStorage.getItem(a[3]) === a[1]]; }, [r[1], r[2], IMP, RLC]);
  ok(again[0] === own && !/moved/.test(again[1]) && again[2], LEC + ' migration: a second load moves nothing ' + JSON.stringify(again));
  await c2.close();
  /* v2.0.x records (no mark) are already under their lecture's key: nothing moves. */
  const c4 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await c4.addInitScript(function (k) { localStorage.setItem(k[0], JSON.stringify({ e1: 'impedance v2.0' })); localStorage.setItem(k[1], JSON.stringify({ e1: 'rlc v2.0' })); }, [IMP, RLC]);
  const p4 = await c4.newPage();
  await p4.goto(await pageUrl(FILE)); await p4.waitForTimeout(400);
  const w = await p4.evaluate(function (k) { return [document.querySelector('#experiments [data-k="e1"]').value, document.getElementById('wsnote').textContent, localStorage.getItem(k[0]), localStorage.getItem(k[1])]; }, [IMP, RLC]);
  ok(w[0] === (LEC === 'C6' ? 'impedance v2.0' : 'rlc v2.0') && !/moved/.test(w[1]) && /impedance v2\.0/.test(w[2]) && /rlc v2\.0/.test(w[3]), LEC + ' migration: v2.0.x records stay ' + JSON.stringify(w));
  await c4.close();
  /* Edge case: this key holds the other lecture's v2.1.x record, the other key already a newer record: kept aside, not loaded, named. */
  const me = LEC === 'C6' ? IMP : RLC, other = LEC === 'C6' ? RLC : IMP;
  const otherMark = LEC === 'C6' ? 'yt-yt6-a' : 'yt-yt7-a';
  const c3 = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await c3.addInitScript(function (a) {
    const old = { e1: 'old answer' }; old[a[2]] = ''; localStorage.setItem(a[0], JSON.stringify(old));
    const o = { e1: 'new answer' }; o[a[2]] = ''; localStorage.setItem(a[1], JSON.stringify(o)); }, [me, other, otherMark]);
  const p3 = await c3.newPage();
  await p3.goto(await pageUrl(FILE)); await p3.waitForTimeout(400);
  const q = await p3.evaluate(function (a) { return [document.querySelector('#experiments [data-k="e1"]').value, localStorage.getItem(a[0]), localStorage.getItem(a[1] + '-v2.0'), localStorage.getItem(a[1]), document.getElementById('wsnote').textContent]; }, [me, other]);
  ok(q[0] === '' && q[1] === null && /old answer/.test(q[2]) && /new answer/.test(q[3]) && /kept aside and not loaded/.test(q[4]), LEC + ' migration edge case: kept aside, other key untouched, note ' + JSON.stringify(q));
  await c3.close();
}
