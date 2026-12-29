// CQ-OA4-001 developer test: pause, then move EVERY slider and select of EVERY circuit, in Ideal and in Real mode
// (each Real preset once), through the real controls (input/change events as a student's drag fires them).
// After each change, record the settings, the displayed state (hook now()), every visible data-q value, the
// schematic part labels against the slider outputs, and the vo trace; each record waits until the paused recompute is
// complete (hook busy()). argv: html, out.json, seed.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(400);
  let seed = +(process.argv[4] || 1);
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const circs = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
  const presets = ['741', 'LM358', 'TL071', 'OPA2134'];
  const res = [];
  const frames = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const record = async (circ, mode, ctl, before) => {
    await frames(2);
    for (let k = 0; k < 2000 && await p.evaluate(() => window.OPAMP_TEST.busy()); k++) await frames(1);   // until the recompute is complete
    await frames(2);   // the frame after the recompute draws its result
    const d = await p.evaluate(() => {
      const T = window.OPAMP_TEST, S = T.S, id = S.circ;
      const labels = [];
      document.querySelectorAll('#ctls [data-for]:not([hidden]) input[data-path]').forEach(inp => {
        const path = inp.dataset.path; if (!path.startsWith('p.') && path !== 'c.RL') return;
        const k = path === 'c.RL' ? 'RL' : path.slice(2), lab = document.getElementById('lv-' + id + '-' + k), out = document.getElementById(inp.id + '-o');
        if (lab && out) labels.push([k, lab.textContent, out.textContent]);
      });
      return { state: JSON.parse(JSON.stringify(T.snapshot())), r: JSON.parse(JSON.stringify(T.now())), shown: T.shown(), vo: T.trace('vo'), labels,
        note: document.getElementById('ctlnote').textContent, run: document.getElementById('runbtn').textContent };
    });
    d.circ = circ; d.mode = mode; d.ctl = ctl; Object.assign(d, before || {}); res.push(d);
  };
  for (const circ of circs) {
    await p.click('#circs button[data-c="' + circ + '"]');
    for (const mode of ['ideal', 'real']) {
      await p.click('input[name=mode][value=' + mode + ']');
      if (mode === 'real') await p.selectOption('#preset', presets[circs.indexOf(circ) % presets.length]);
      // let it run a little so the paused moment is t > 0, then pause
      if ((await p.textContent('#runbtn')).includes('Run')) await p.click('#runbtn');
      await p.waitForTimeout(250); await p.click('#runbtn'); await frames(2);
      await record(circ, mode, 'paused');
      // every visible waveform select: try each waveform in turn (resets the run), then every slider
      const sels = await p.$$eval('#ctls [data-for]:not([hidden]) select[data-src]', es => es.map(e => [e.dataset.src, [...e.options].map(o => o.value)]));
      for (const [src, opts] of sels) for (const o of opts) {
        await p.selectOption('#ctls [data-for="' + circ + '"] select[data-src="' + src + '"]', o); await record(circ, mode, 'wave ' + src + '=' + o);
        // after a reset the run is at t = 0; run a little and pause again so the sliders act on a t > 0 state
        await p.click('#runbtn'); await p.waitForTimeout(120); await p.click('#runbtn');
        const ids = await p.$$eval('#ctls input[data-path]', es => es.filter(e => !e.closest('[hidden]')).map(e => e.id));
        for (const id of ids) {
          const pick = await p.$eval('#' + id, (e, u) => { const lo = +e.min, hi = +e.max, st = +e.step, n = Math.round((hi - lo) / st); let k = Math.round(u * n); if (lo + k * st === +e.value) k = (k + 1) % (n + 1); return String(+(lo + k * st).toFixed(6)); }, rnd());
          const before = await p.evaluate(id => { const r = window.OPAMP_TEST.now(); return { tBefore: r.t, nBefore: r.n, reset: document.getElementById(id).dataset.reset === '1' }; }, id);
          await p.$eval('#' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, pick);
          await record(circ, mode, id + '=' + pick, before);
        }
      }
      if (mode === 'real') { await p.selectOption('#preset', presets[(circs.indexOf(circ) + 1) % presets.length]); await record(circ, mode, 'preset'); }
    }
  }
  // a burst of input events during one paused drag: one recompute, final value shown
  await p.click('#circs button[data-c="inv"]'); await p.click('input[name=mode][value=ideal]');
  if ((await p.textContent('#runbtn')).includes('Pause')) await p.click('#runbtn');
  await p.$eval('#ctl-inv-Rf', e => { for (let k = 100; k < 140; k++) { e.value = String(k); e.dispatchEvent(new Event('input', { bubbles: true })); } });
  await record('inv', 'ideal', 'burst Rf');
  fs.writeFileSync(process.argv[3], JSON.stringify({ errs, res }));
  await b.close();
})();
