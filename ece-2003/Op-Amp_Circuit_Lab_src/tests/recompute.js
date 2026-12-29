// Playwright driver for check_recompute.py: for each job, set up the circuit (test hook), run it, make one paused
// change, then complete the paused recompute twice from the same state: with the page's own step rule (the least
// step 1/RECOMPUTE_STEPS_PER_SAMPLE of a sample interval) and with the full running step. argv: html, jobs.json, out.json.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [html, jf, of] = process.argv.slice(2), jobs = JSON.parse(fs.readFileSync(jf, 'utf8')), res = [];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + html); await p.waitForTimeout(300);
  let done = 0;
  for (const job of jobs) {
    if (done >= job.limit) break;
    const r = await p.evaluate(job => {
      const T = window.OPAMP_TEST, d = T.snapshot(), c = d.c[job.circ];
      d.circ = job.circ; d.mode = job.mode; d.running = false; d.oa = Object.assign({ preset: job.part }, T.PRESETS[job.part]);
      for (const k in job.s) if (c.s[k]) Object.assign(c.s[k], job.s[k]);
      const why = T.load(d); if (why) return { skip: 'refused: ' + why };
      const full = T.fullSteps(); if (full > job.maxFull || full < job.minFull) return { skip: 'full step ' + full + ' steps per window' };
      T.run(job.windows);
      const inp = document.getElementById(job.ctl); if (!inp) return { skip: 'no control ' + job.ctl };
      const v = Math.min(+inp.max, Math.max(+inp.min, +inp.value + job.delta)); inp.value = String(v);
      inp.dispatchEvent(new Event('input', { bubbles: true }));   // a paused change; the recomputes below run in this same task
      const k = T.recompute(1 / job.perSample, true), f = T.recompute(0, false);
      return { k, f, full };
    }, job);
    if (!r.skip) done++;
    res.push(Object.assign({ job }, r));
  }
  fs.writeFileSync(of, JSON.stringify({ res, errs })); await b.close();
})();
