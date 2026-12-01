// Developer text scan for Lecture 8 · S-Domain Circuit Analysis v1.1.3 (developer test, not acceptance).
// Adapted from the v1.1.2 scan: SR units/articles (DEFECT-SD-002), B = 0 pole check and tag (PPR-SD-001), no "1s"
// (PPR-SD-003), AC phasor and FVT limit (PPR-SD-002), checks row inside the out panel (S8).
// Drives the shipped page (no test hooks): Start, End on the seek bar, then sets the four Explore sliders through the
// native value setter and an input event (the path a drag reaches) for every one of the 23 × 17 × 20 × 16 = 125,120
// states, and reads the rendered text of the page (#root textContent, including the screen-reader summary).
// Checks per state:
//   S1 every "i(t) = …" carries ", for t > 0" and every "i of t = …" carries "for t greater than 0" (PPR-AT-031-1)
//   S2 no "NaN", "Infinity", "undefined", "null" (S14)
//   S3 no zero term and no zero-valued IC source: "/s + 0", "(0s", "+ 0/(", "− 0/(", "+ 0e", "− 0e" (PPR-AT-031-8);
//      with I₀ = 0 the s-domain IC source (data-tape=tIC) is absent; otherwise it shows the value without " V" (-2)
//   S4 no superscript-digit exponent and no middle dot inside an exponent (PPR-AT-031-8)
//   S5 the pole in the checks row, the exponent and the (s + p) term print the same magnitude (AT-031-1)
//   S6 the rendered values equal the reference built independently here (A = V_S/R, B = I₀ − V_S/R, p = R/L)
//   S7 i(0⁺) is written, not i(0) (PPR-AT-031-4)
//   S8 layout: unification rows inside the band, the i(t) text inside the out panel, solve rows inside their panel
// Usage: [SCAN_VP=1024x768] node scan.js <page.html> <out.json>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [file, out] = process.argv.slice(2);
  const br = await chromium.launch();
  const vp = (process.env.SCAN_VP || '1366x768').split('x').map(Number); // L by default; T 1024x768, Z 1093x614
  const ctx = await br.newContext({ viewport: { width: vp[0], height: vp[1] } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.route('**/*', (r) => { const u = r.request().url(); return (u.startsWith('file:') || u.startsWith('blob:') || u.startsWith('data:')) ? r.continue() : r.abort(); });
  await p.addInitScript(() => { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; });
  await p.goto('file://' + path.resolve(file));
  await p.waitForSelector('[data-card=opening] button');
  await p.click('[data-card=opening] button');
  await p.waitForTimeout(150);
  await p.evaluate(() => document.querySelector('button[aria-label=Pause]').click());
  await p.evaluate(() => document.querySelector('[role=slider]').focus());
  await p.keyboard.press('End');
  await p.waitForSelector('input[type=range]');
  await p.waitForTimeout(300);
  const t0 = Date.now();
  const R = await p.evaluate(async () => {
    const MINUS = '−';
    // reference number format: two decimals, halves away from zero for either sign, trailing zeros dropped
    const num = (x) => { const r = Math.sign(x) * Math.round(Math.abs(x) * 100) / 100; return (r < 0 ? MINUS : '') + String(Math.abs(r)); };
    const range = (a, b, st) => { const o = []; for (let k = 0; a + k * st <= b + 1e-9; k++) o.push(+(a + k * st).toFixed(4)); return o; };
    const VS = range(2, 24, 1), I0 = range(0, 8, 0.5), RR = range(0.5, 10, 0.5), LL = range(0.25, 4, 0.25);
    const ins = [...document.querySelectorAll('input[type=range]')];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    const set = (el, v) => { setter.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const root = document.getElementById('root');
    const sr = () => document.querySelector('.sr-only').textContent;
    const unit = (x, one, many) => num(x) + ' ' + (num(x) === '1' ? one : many);
    const art = (n) => (['8', '11', '18'].indexOf(n) >= 0 || n[0] === '8' ? 'an' : 'a');
    const fails = {}, samples = {};
    const fail = (k, st, msg) => { fails[k] = (fails[k] || 0) + 1; if (!samples[k]) samples[k] = [st, msg]; };
    let states = 0, slow = 0, itCount = 0;
    const cur = [null, null, null, null];
    for (const vs of VS) for (const i0 of I0) for (const r of RR) for (const l of LL) {
      const want = [vs, i0, r, l];
      for (let k = 0; k < 4; k++) if (cur[k] !== want[k]) { set(ins[k], want[k]); cur[k] = want[k]; }
      await Promise.resolve(); await Promise.resolve();
      const expSr = 'Series RL with R = ' + unit(r, 'ohm', 'ohms') + ', L = ' + unit(l, 'henry', 'henries') + ', ' + art(num(vs)) + ' ' + num(vs) + ' volt step and initial current ' + unit(i0, 'amp', 'amps') + '.';
      let tries = 0;
      while (sr().indexOf(expSr) < 0 && tries < 50) { await new Promise((res) => setTimeout(res, 0)); tries++; }
      if (tries) slow++;
      const st = 'VS ' + vs + ' I0 ' + i0 + ' R ' + r + ' L ' + l;
      if (sr().indexOf(expSr) < 0) { fail('render', st, sr()); continue; }
      states++;
      const txt = root.textContent;
      // S1
      const parts = txt.split('i(t) = ');
      for (let k = 1; k < parts.length; k++) { itCount++; const seg = parts[k].slice(0, 70); if (seg.indexOf(', for t > 0') < 0) fail('S1 i(t) domain', st, seg); }
      const sp = txt.split('i of t = ');
      for (let k = 1; k < sp.length; k++) if (sp[k].slice(0, 90).indexOf('for t greater than 0') < 0) fail('S1 sr domain', st, sp[k].slice(0, 90));
      // S2
      for (const bad of ['NaN', 'Infinity', 'undefined', 'null']) if (txt.indexOf(bad) >= 0) fail('S2 ' + bad, st, txt.slice(Math.max(0, txt.indexOf(bad) - 40), txt.indexOf(bad) + 20));
      // S3
      for (const z of ['/s + 0', '(0s', '+ 0/(', MINUS + ' 0/(', '+ 0e', MINUS + ' 0e']) {
        const at = txt.indexOf(z);
        if (at >= 0 && !/[.\d]/.test(txt[at + z.length] || '') ) fail('S3 zero term ' + z, st, txt.slice(at - 30, at + 20));
      }
      const ic = document.querySelector('[data-tape=tIC]');
      if (i0 === 0) { if (ic) fail('S3 zero IC source drawn', st, ic.textContent); }
      else if (!ic) fail('S3 IC source missing', st, '');
      else if (ic.textContent !== num(l * i0)) fail('S3 IC label', st, ic.textContent);
      // S4
      if (/[⁰¹²³⁴-⁹ᵗ]/.test(txt)) fail('S4 superscript exponent', st, txt.match(/.{0,20}[⁰¹²³⁴-⁹ᵗ].{0,10}/)[0]);
      if (txt.indexOf('e^{') >= 0) fail('S4 raw marker', st, '');
      // S5, S6
      const A = vs / r, B = i0 - vs / r, pp = r / l, bZero = Math.abs(B) < 1e-12;
      const ft = document.querySelector('[data-focus=live]').textContent;
      const wantFt = 'i(t) = ' + num(A) + (bZero ? '' : ' ' + (B < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(B)) + 'e' + MINUS + (num(pp) === '1' ? '' : num(pp)) + 't') + ' A, for t > 0';
      if (ft !== wantFt) fail('S6 i(t)', st, ft + ' | want ' + wantFt);
      const checks = document.querySelector('[data-checks]').textContent;
      const wantChecks = 'i(0⁺) = ' + num(i0) + ' A = I₀' + 'i(∞) = ' + num(A) + ' A = V_S/R' + 'pole s = ' + num(-pp) + (bZero ? ' cancels' : '');
      if (checks !== wantChecks) fail('S5/S6 checks', st, checks + ' | want ' + wantChecks);
      if (!bZero) {
        const m1 = ft.match(/e−([\d.]*)t/), m2 = txt.match(/\/\(s \+ ([\d.]+)\)/), m3 = checks.match(/pole s = −([\d.]+)/);
        if (!m1 || !m2 || !m3 || (m1[1] || '1') !== m2[1] || m2[1] !== m3[1]) fail('S5 pole magnitude', st, [m1 && m1[1], m2 && m2[1], m3 && m3[1]].join(' / '));
      }
      // S9 no unit coefficient "1s" (PPR-SD-003); S10 AC phasor and FVT limit (PPR-SD-002); S11 B = 0 tag (PPR-SD-001)
      if (/[^\d.]1s|e−1t/.test(txt)) fail('S9 1s', st, txt.match(/.{0,20}[^\d.]1s.{0,10}/)[0]);
      const ac = (document.querySelector('[data-uni=ac]') || {}).textContent || '', dc = (document.querySelector('[data-uni=dc]') || {}).textContent || '', full = (document.querySelector('[data-uni=full]') || {}).textContent || '';
      const zm = Math.hypot(r, 10 * l), wantAc = 'I = ' + (vs / zm).toFixed(2) + '∠' + (function (x) { const q = Math.sign(x) * Math.round(Math.abs(x) * 10) / 10; return (q < 0 ? MINUS : '') + String(Math.abs(q)); })(-Math.atan2(10 * l, r) * 180 / Math.PI) + '° A';
      if (ac.indexOf(wantAc) < 0 || ac.indexOf('|I|') >= 0) fail('S10 AC phasor', st, ac + ' | want ' + wantAc);
      if (dc.indexOf('lim s→0 sI(s)') < 0) fail('S10 FVT limit', st, dc);
      if (bZero !== (full.indexOf('no transient: the pole s = ' + num(-pp) + ' cancels') >= 0) || bZero === (full.indexOf('(transient + steady state)') >= 0)) fail('S11 full row tag', st, full);
      // S7
      if (txt.indexOf('i(0)') >= 0) fail('S7 i(0)', st, '');
      // S8 layout: unification rows inside the band; i(t) text inside the out panel; solve rows inside the solve panel
      const inside = (el, pnl, k) => { const a = el.getBoundingClientRect(), b = pnl.getBoundingClientRect(); if (a.right > b.right - 1 || a.bottom > b.bottom - 1) fail('S8 ' + k, st, el.textContent.slice(0, 60)); };
      const band = document.querySelector('[data-gate=band]');
      for (const el of document.querySelectorAll('[data-uni]')) inside(el, band, 'uni row');
      const ftEl = document.querySelector('[data-ft-text]');
      inside(ftEl, document.querySelector('[data-gate=out]'), 'out i(t)');
      const work = document.querySelector('[data-focus]').closest('[data-gate=work]');
      for (const el of document.querySelectorAll('[data-done-row] > span, [data-focus] > span')) inside(el, work, 'solve row');
      for (const el of document.querySelectorAll('[data-checks] > span')) inside(el, document.querySelector('[data-gate=out]'), 'checks');
    }
    return { states, itCount, slow, fails, samples };
  });
  R.seconds = Math.round((Date.now() - t0) / 1000);
  R.errors = errs;
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  await br.close();
})();
