#!/usr/bin/env node
/* Developer tests on the built page (Chromium via Playwright): V7, V9 and V12 as shown on screen, input validation,
   view switch, step-delay limit, no globals, no console errors, update time. Developer pre-check, not acceptance.
   Usage: node tests/ui_tests.js <built html> [results.json] [screenshot folder] */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const FILE = path.resolve(process.argv[2]);
const OUT = process.argv[3];
const SHOTS = process.argv[4];
const LONG_TASK_MS = 50;      // W3C Long Tasks threshold (Code Quality §2.8a)
const VIEWPORTS = { L: [1366, 768, 1], W: [1920, 1080, 1], T: [1024, 768, 1], Z: [1093, 614, 1.25] };

const results = [];
/** Record one check. */
function check(id, name, pass, detail) { results.push({ id: id, name: name, pass: !!pass, detail: detail }); }

/** Type a value into a row's number box and commit it (change event). */
async function enter(p, key, v) {
  await p.fill('#num-' + key, String(v));
  await p.press('#num-' + key, 'Enter');
  await p.waitForTimeout(60);
}
/** Click a segmented button by its group and label. */
async function pick(p, group, label) { await p.click('#' + group + ' >> text="' + label + '"'); await p.waitForTimeout(60); }
/** Text of an element. */
async function text(p, sel) { return (await p.textContent(sel)) || ''; }

(async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  await p.addInitScript(() => {
    window.addEventListener('DOMContentLoaded', () => {
      const lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => lt.push(e.duration))).observe({ type: 'longtask', buffered: true }); } catch (e) { /* unsupported */ }
      Object.defineProperty(window, '__lt', { value: lt });   // test page only, added by this harness
    });
  });
  await p.goto('file://' + FILE);
  await p.waitForTimeout(300);

  // Identity and defaults.
  const title = await p.title(), badge = await text(p, '#badge');
  const meta = await p.getAttribute('meta[name="version"]', 'content');
  check('ID', 'Title, meta and badge carry v1.0.0', title.includes('v1.0.0') && badge.includes('v1.0.0') && meta === 'v1.0.0', title + ' | ' + badge + ' | ' + meta);
  const metrics0 = await text(p, '#metrics');
  check('DEF', 'Defaults: first order, P, Kp 2, step 1 at 1 s; final value 2/3, error 1/3', metrics0.includes('0.6667') && metrics0.includes('0.3333'), metrics0.slice(0, 160));
  const theme0 = await p.getAttribute('html', 'data-theme');
  check('PID-08', 'Light view is the default', theme0 === 'light', 'data-theme = ' + theme0);
  const globals = await p.evaluate(() => {
    const f = document.createElement('iframe'); document.body.appendChild(f);
    const base = new Set(Object.getOwnPropertyNames(f.contentWindow)); f.remove();
    return Object.getOwnPropertyNames(window).filter(k => !base.has(k) && k !== '__lt');
  });
  check('SEC', 'No globals added to window by the page script', globals.length === 0, globals.join(', ') || 'none');

  // V9: mode switching keeps slider values; inactive rows say why on screen.
  await pick(p, 'seg-mode', 'PI');
  await enter(p, 'Ki', 7);
  await pick(p, 'seg-mode', 'PID');
  await enter(p, 'Kd', 0.7);
  await pick(p, 'seg-mode', 'P');
  const kiOff = await p.isDisabled('#num-Ki'), noteKi = await text(p, '#note-Ki');
  const law = await p.evaluate(() => Array.from(document.querySelectorAll('#schem text')).map(t => t.textContent).join(' | '));
  check('V9', 'P mode: Ki and Kd rows disabled with the reason shown beside them', kiOff && noteKi.includes('Not used in P mode'), noteKi);
  check('V9', 'P mode: controller block shows only the P term', law.includes('Controller C(s), P') && !law.includes('/s +') && !/\b7\/s/.test(law), law.slice(0, 120));
  await pick(p, 'seg-mode', 'PID');
  const ki = await p.inputValue('#num-Ki'), kd = await p.inputValue('#num-Kd');
  check('V9', 'Ki = 7 and Kd = 0.7 survive P → PID', ki === '7' && kd === '0.7', 'Ki ' + ki + ', Kd ' + kd);
  const law2 = await p.evaluate(() => Array.from(document.querySelectorAll('#schem text')).map(t => t.textContent).join(' | '));
  check('PID-05', 'PID block shows 2 + 7/s + 0.7·100s/(s + 100)', law2.includes('2 + 7/s + 0.7·100s/(s + 100)'), law2.slice(0, 160));

  // V7 and V12 on screen.
  await pick(p, 'seg-order', 'Second order');
  await pick(p, 'seg-mode', 'PI');
  await enter(p, 'K2', 1); await enter(p, 'zeta', 0.5); await enter(p, 'wn', 2); await enter(p, 'Kp', 1); await enter(p, 'Tend', 100);
  await enter(p, 'Ki', 3.6);
  const poles36 = await text(p, '#poles'), met36 = await text(p, '#metrics');
  check('V7', 'Ki = 3.6: poles stable, metrics shown, settled', !poles36.includes('unstable') && met36.includes('Settling time') && !met36.includes('not settled'), poles36.replace(/\s+/g, ' ').slice(0, 160));
  await enter(p, 'Ki', 4.4);
  const poles44 = await text(p, '#poles'), met44 = await text(p, '#metrics');
  const flagged = await p.evaluate(() => Array.from(document.querySelectorAll('#poles td.bad')).map(t => t.textContent));
  check('V12', 'Ki = 4.4: the complex pair is flagged in words and colour ("unstable")', flagged.length >= 1 && flagged.every(t => t.includes('unstable')), flagged.join('; '));
  check('V7', 'Ki = 4.4: unstable message, no metrics', met44.includes('unstable') && poles44.includes('Unstable'), met44);
  const px = await p.evaluate(() => { const c = document.getElementById('plot1'); const d = c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data; return Array.from(d); });
  check('V7', 'Ki = 4.4: message box drawn at the plot centre', px[0] > 240 && px[1] < 240, 'centre pixel rgba ' + px.join(','));
  await enter(p, 'Ki', 40);
  const met40 = await text(p, '#metrics');
  check('V7', 'Ki = 40 (run stops): no metrics, page still responsive', met40.includes('unstable'), met40);
  await enter(p, 'Ki', 2); await enter(p, 'Tend', 10);

  // Input validation (Testing v2.0 §6 Layer 4 spirit for typed entries).
  await enter(p, 'Kp', 150);
  const nKp = await text(p, '#note-Kp'), vKp = await p.inputValue('#num-Kp');
  check('VAL', 'Kp = 150 is clamped to 100 and the note says so', vKp === '100' && nKp.includes('above the maximum'), vKp + ' | ' + nKp);
  await enter(p, 'Kp', '');
  const nKp2 = await text(p, '#note-Kp'), vKp2 = await p.inputValue('#num-Kp');
  check('VAL', 'Empty entry is refused, value kept, reason shown', vKp2 === '100' && nKp2.includes('Not a number'), vKp2 + ' | ' + nKp2);
  await enter(p, 'Kp', 2);
  check('VAL', 'A valid entry clears the warning', (await text(p, '#note-Kp')) === '', await text(p, '#note-Kp'));
  await pick(p, 'seg-input', 'Step');
  await enter(p, 'td', 4); await enter(p, 'Tend', 6);
  const tdv = await p.inputValue('#num-td'), tdn = await text(p, '#note-td');
  check('VAL', 'Lowering T_end to 6 s reduces t_d from 4 s to 3 s and says so', tdv === '3' && tdn.includes('half the run length'), tdv + ' | ' + tdn);
  await enter(p, 'td', 1); await enter(p, 'Tend', 10);

  // Sinusoid: Hz and time-delay equivalents shown; formula.
  await pick(p, 'seg-input', 'Sinusoid');
  await enter(p, 'w', 6.283); await enter(p, 'phi', 90);
  const nw = await text(p, '#note-w'), nphi = await text(p, '#note-phi'), fx = await text(p, '#input-formula');
  check('PID-03', 'ω = 6.283 rad/s shows 1 Hz; φ = 90° shows φ/ω = 0.25 s; formula shown', nw.includes('1 Hz') && nphi.includes('0.25 s') && fx.includes('sin(6.283t − 90°)'), nw + ' | ' + nphi + ' | ' + fx);
  const metS = await text(p, '#metrics');
  check('PID-10', 'Sinusoid input: metrics say they apply to the step only', metS.includes('step input only'), metS);

  // View switch: dark, kept for the session (reload), back to light.
  await pick(p, 'seg-view', 'Dark view');
  await p.reload(); await p.waitForTimeout(300);
  const themeR = await p.getAttribute('html', 'data-theme');
  check('PID-08', 'Dark view kept after reload in the same session', themeR === 'dark', 'data-theme = ' + themeR);
  await pick(p, 'seg-view', 'Light view');

  // Worst-case update time: PID, N = 1000, T_end = 100 s (step cap binds).
  await pick(p, 'seg-order', 'Second order'); await pick(p, 'seg-mode', 'PID');
  await p.click('#advanced summary');
  await enter(p, 'N', 1000); await enter(p, 'Tend', 100);
  const capMsg = await text(p, '#numerics-warn');
  const times = await p.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 5; i++) {
      const box = document.getElementById('rng-Kp');
      const t0 = performance.now();
      box.value = String(400 + 50 * i); box.dispatchEvent(new Event('input'));
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      out.push(performance.now() - t0);
    }
    return out;
  });
  const lt = await p.evaluate(() => (window.__lt || []).slice());
  check('PERF', 'Worst case (200,000 steps): cap message shown', capMsg.includes('200,000'), capMsg);
  check('PERF', 'Worst-case update, slider to repaint (info; long tasks over 50 ms listed)', true,
    'update ' + times.map(t => t.toFixed(0)).join(', ') + ' ms; long tasks: ' + (lt.length ? lt.map(t => t.toFixed(0)).join(', ') + ' ms' : 'none'));

  // Screenshots at the four viewports, light (default) and dark.
  if (SHOTS) {
    for (const [id, vp] of Object.entries(VIEWPORTS)) {
      for (const view of ['light', 'dark']) {
        const c2 = await browser.newContext({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: vp[2] });
        const q = await c2.newPage();
        q.on('pageerror', e => errors.push('pageerror: ' + e.message));
        await q.goto('file://' + FILE); await q.waitForTimeout(200);
        if (view === 'dark') await q.click('#seg-view >> text="Dark view"');
        await q.click('#seg-mode >> text="PID"'); await q.waitForTimeout(150);
        await q.screenshot({ path: path.join(SHOTS, 'PID_v1.0.0_' + id + '_' + view + '_top.png') });
        await q.evaluate(() => { document.getElementById('main').scrollTop = 1e6; document.getElementById('sidebar').scrollTop = 1e6; });
        await q.waitForTimeout(100);
        await q.screenshot({ path: path.join(SHOTS, 'PID_v1.0.0_' + id + '_' + view + '_bottom.png') });
        await c2.close();
      }
    }
  }

  check('V-M1', 'No console errors, warnings or CSP violations through all steps above', errors.length === 0, errors.join(' || ') || 'none');
  await browser.close();
  let fails = 0;
  results.forEach(r => { if (!r.pass) fails++; console.log((r.pass ? 'PASS ' : 'FAIL ') + r.id.padEnd(7) + r.name + '  [' + r.detail + ']'); });
  console.log('\n' + (results.length - fails) + ' of ' + results.length + ' page checks pass.');
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
  process.exit(fails ? 1 : 0);
})();
