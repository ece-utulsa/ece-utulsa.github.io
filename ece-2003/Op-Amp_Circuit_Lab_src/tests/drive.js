// Drive the TEST build: read jobs (JSON) from argv[3], write results to argv[4].
// job: {exp: n} or {set: {circ, mode, oa?, cfg?}, w: windows, edit?: [[path, value]...]}
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(300);
  const out = await p.evaluate((jobs) => {
    const T = window.OPAMP_TEST, res = [];
    for (const j of jobs) {
      let why = null;
      if (j.exp) T.loadExp(j.exp);
      else {
        const d = T.snapshot(); d.circ = j.set.circ; d.mode = j.set.mode;
        if (j.set.oa) Object.assign(d.oa, j.set.oa);
        if (j.set.cfg) d.c[j.set.circ] = j.set.cfg;
        why = T.load(d);
      }
      if (j.edit) { const d = T.snapshot(); for (const [path, v] of j.edit) { const ks = path.split('.'); let o = d; for (const k of ks.slice(0, -1)) o = o[k]; o[ks[ks.length - 1]] = v; } why = T.load(d); }
      if (j.frames) { const f = why ? null : T.frames(j.frames, j.rdt); let ref = null; if (f) { T.reset(); ref = T.runTo(f.t); } res.push({ why, frames: f, ref, r: null, state: JSON.parse(JSON.stringify(T.snapshot())), shown: [] }); continue; }
      const r = T.run(j.w || 4);
      res.push({ why, state: JSON.parse(JSON.stringify(T.snapshot())), r: JSON.parse(JSON.stringify(r)), shown: T.shown(), alias: document.getElementById('alias').hidden ? '' : document.getElementById('alias').textContent, voWarn: !!document.querySelector('#bx-vo .q-w'), stWarn: !!document.querySelector('#bx-st .q-w') && document.getElementById('bxs-st').classList.contains('q-w'), stFast: !!document.querySelector('#stline [data-q=stfast]'), stepWarn: !!document.getElementById('steplab') && !document.getElementById('steplab').hidden, vo: j.trace ? T.trace('vo') : null, vsT: j.trace ? T.trace(j.trace) : null, tb: j.trace ? T.times() : null });
    }
    return res;
  }, jobs);
  fs.writeFileSync(process.argv[4], JSON.stringify({ errs, out }));
  await b.close();
})();
