// CQ-OA43-001 developer test (paused changes are held until Run, ruling 2026-12-29): pause, then move EVERY slider
// and select of EVERY circuit, in Ideal and in Real mode (each Real preset once), through the real controls
// (input/change events as a student's drag fires them). After a change that keeps the run, record what is shown
// while it is held, then press Run and Pause and record again (the value applied). Also: a held value then a
// reset-type change, Reset, an experiment load, an export, a slider moved back, and a burst of events. argv: html,
// out.json, seed.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(400);
  let seed = +(process.argv[4] || 1);
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const circs = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
  const presets = ['741', 'LM358', 'TL071', 'OPA2134'];
  const res = [];
  const frames = n => p.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  /* everything shown and the state behind it */
  const look = () => p.evaluate(() => {
    const T = window.OPAMP_TEST, S = T.S, id = S.circ, labels = [];
    document.querySelectorAll('#ctls [data-for]:not([hidden]) input[data-path]').forEach(inp => {
      const path = inp.dataset.path; if (!path.startsWith('p.') && path !== 'c.RL') return;
      const k = path === 'c.RL' ? 'RL' : path.slice(2), lab = document.getElementById('lv-' + id + '-' + k), out = document.getElementById(inp.id + '-o');
      if (lab && out) labels.push([k, lab.textContent, out.textContent, inp.id]);
    });
    const vis = i => !document.getElementById(i).hidden;
    return { state: JSON.parse(JSON.stringify(T.snapshot())), r: JSON.parse(JSON.stringify(T.now())), shown: T.shown(), vo: T.trace('vo'), labels, held: T.held(),
      warnOut: [...document.querySelectorAll('#ctls output.q-w')].map(e => e.id), marks: [vis('heldlab'), vis('heldbox')], markText: document.getElementById('heldlab').textContent,
      model: document.getElementById('modeltxt').textContent, io: document.getElementById('ionote').textContent,
      note: document.getElementById('ctlnote').textContent, run: document.getElementById('runbtn').textContent };
  });
  const record = async (kind, circ, mode, ctl, extra) => { await frames(2); const d = await look(); Object.assign(d, { kind, circ, mode, ctl }, extra || {}); res.push(d); return d; };
  const setSlider = (id, v) => p.$eval('#' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const pause = async () => { if ((await p.textContent('#runbtn')).includes('Pause')) await p.click('#runbtn'); await frames(2); };
  for (const circ of circs) {
    await p.click('#circs button[data-c="' + circ + '"]');
    for (const mode of ['ideal', 'real']) {
      await p.click('input[name=mode][value=' + mode + ']');
      if (mode === 'real') await p.selectOption('#preset', presets[circs.indexOf(circ) % presets.length]);
      if ((await p.textContent('#runbtn')).includes('Run')) await p.click('#runbtn');
      await p.waitForTimeout(250); await pause();
      await record('plain', circ, mode, 'paused');
      const sels = await p.$$eval('#ctls [data-for]:not([hidden]) select[data-src]', es => es.map(e => [e.dataset.src, [...e.options].map(o => o.value)]));
      for (const [src, opts] of sels) for (const o of opts) {
        await p.selectOption('#ctls [data-for="' + circ + '"] select[data-src="' + src + '"]', o); await record('plain', circ, mode, 'wave ' + src + '=' + o);
        await p.click('#runbtn'); await p.waitForTimeout(120); await pause();
        const ids = await p.$$eval('#ctls input[data-path]', es => es.filter(e => !e.closest('[hidden]')).map(e => e.id));
        for (const id of ids) {
          const pick = await p.$eval('#' + id, (e, u) => { const lo = +e.min, hi = +e.max, st = +e.step, n = Math.round((hi - lo) / st); let k = Math.round(u * n); if (lo + k * st === +e.value) k = (k + 1) % (n + 1); return String(+(lo + k * st).toFixed(6)); }, rnd());
          const reset = await p.$eval('#' + id, e => e.dataset.reset === '1');
          const before = await look(), outBefore = await p.textContent('#' + id + '-o');
          await setSlider(id, pick);
          const out = await p.textContent('#' + id + '-o');
          if (reset || out === outBefore) { await record('plain', circ, mode, id + '=' + pick); continue; }   // the same value in force (a V step): nothing to hold
          await record('held', circ, mode, id + '=' + pick, { before, id, out });
          await p.click('#runbtn'); await pause();          // Run applies it; pause again for the next control
          await record('applied', circ, mode, id + '=' + pick, { id, out });
        }
      }
      if (mode === 'real') { await p.selectOption('#preset', presets[(circs.indexOf(circ) + 1) % presets.length]); await record('plain', circ, mode, 'preset'); }
    }
  }
  /* held values and the actions that end them */
  await p.click('#circs button[data-c="inv"]'); await p.click('input[name=mode][value=ideal]'); await p.click('#runbtn'); await p.waitForTimeout(200); await pause();
  const rl = await p.$eval('#ctl-inv-RL', e => e.value);
  await setSlider('ctl-inv-RL', String(+rl + 4)); const rlOut = await p.textContent('#ctl-inv-RL-o');
  await setSlider('ctl-inv-vs-f', String(+(await p.$eval('#ctl-inv-vs-f', e => e.value)) + 1));
  await record('reset-type', 'inv', 'ideal', 'R_L held, then f', { out: rlOut });
  /* CQ-OA45-003: the note that the restart applied R_L stays through a later input event (a slider moved and back
     while paused, and another restarting change), ends with Run; after a circuit change it names the old circuit */
  const vcc0 = await p.$eval('#ctl-inv-vcc', e => e.value);
  await setSlider('ctl-inv-vcc', String(+vcc0 - 2)); await setSlider('ctl-inv-vcc', vcc0);
  await record('applied-kept', 'inv', 'ideal', 'R_L applied, then V_CC moved and back');
  await setSlider('ctl-inv-vs-f', String(+(await p.$eval('#ctl-inv-vs-f', e => e.value)) + 1));
  await record('applied-kept', 'inv', 'ideal', 'R_L applied, then f again');
  await p.click('#runbtn'); await pause(); await record('applied-ended', 'inv', 'ideal', 'R_L applied, then Run');
  await setSlider('ctl-inv-RL', String(+rl + 6)); await p.click('#circs button[data-c="ninv"]');
  await record('applied-circ', 'ninv', 'ideal', 'R_L held on inv, then circuit switched');
  await p.click('#circs button[data-c="inv"]'); await pause();
  await pause(); await setSlider('ctl-inv-RL', String(+rl + 8));
  await p.click('#resetbtn'); await record('dropped', 'inv', 'ideal', 'R_L held, then Reset');
  await pause(); await setSlider('ctl-inv-RL', String(+rl + 8));
  await p.click('button[data-exp="1"]'); await pause(); await record('dropped', 'inv', 'ideal', 'R_L held, then Load Experiment 1');
  await pause(); const v0 = await p.$eval('#ctl-inv-RL', e => e.value); await setSlider('ctl-inv-RL', String(+v0 + 3));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#expbtn')]); const file = await dl.path(); const exported = JSON.parse(fs.readFileSync(file, 'utf8'));
  await record('export', 'inv', 'ideal', 'R_L held, then Export', { exported });
  await setSlider('ctl-inv-RL', v0); await record('back', 'inv', 'ideal', 'R_L moved back to its value in force');
  await setSlider('ctl-inv-vcc', String(+(await p.$eval('#ctl-inv-vcc', e => e.value)) - 10)); await setSlider('ctl-inv-RL', String(+v0 + 2));
  const two = await record('two', 'inv', 'ideal', 'V_CC and R_L held');
  await p.click('#runbtn'); await pause(); await record('applied2', 'inv', 'ideal', 'V_CC and R_L applied', { outs: two.held });
  /* a burst of input events during one paused drag: the final value held, applied on Run */
  await pause();
  await p.$eval('#ctl-inv-Rf', e => { for (let k = 100; k < 140; k++) { e.value = String(k); e.dispatchEvent(new Event('input', { bubbles: true })); } });
  await record('burst', 'inv', 'ideal', 'burst Rf');
  await p.click('#runbtn'); await pause(); await record('burst-applied', 'inv', 'ideal', 'burst Rf applied');
  fs.writeFileSync(process.argv[3], JSON.stringify({ errs, res }));
  await b.close();
})();
