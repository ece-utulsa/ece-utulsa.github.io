// Engine-step words (CQ-OA45-001): every step the page states is the step the engine uses, and the bound it names
// is the one that sets it. For each case: load the state (test build), run frames as the page does, then read the
// warning above the scope (#alias) and the slow-scroll note (#slowwhy). The expected step and its bound are worked
// out here from the state alone: min(Tw/2400, history-dependent source bound (1/200 of the fastest period, not below
// Tw/2.4e7), Real 1/(20π·GBW), τ/20).
// Usage: node steptext.js <test build> <out.json>     (NODE_PATH must hold playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const SCOPE_SAMPLES = 1200, SRC_STEPS = 200, MAX_STEPS = 2.4e7, REAL_DIV = 20 * Math.PI, CAP_DIV = 20;
const UNIT = { 's': 1, 'ms': 1e-3, 'µs': 1e-6, 'ns': 1e-9, 'ps': 1e-12 };
/* a time as the page writes it ('15.9 ns', with − and no-break spaces) in seconds */
const parseT = t => { const m = t.replace(/\u2212/g, '-').replace(/[\u00a0\u2060]/g, ' ').match(/(-?[0-9.]+)\s*(ps|ns|µs|ms|s)\b/); return m ? +m[1] * UNIT[m[2]] : NaN; };
const C = (circ, mode, oa, cfg) => ({ circ, mode, oa, cfg });
const cases = [
  ['Schmitt, CQ evidence: 9.05 V at 3 kHz (fine step)', C('sch', 'ideal', null, { vcc: 18, RL: 1e4, p: { R1: 90e3, R2: 91e3 }, s: { vs: { wave: 'sine', amp: 9.05, f: 3e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } })],
  ['Schmitt 1 Hz V_ref + 100 kHz v_s (per-window cap binds)', C('sch', 'ideal', null, { vcc: 15, RL: 1e4, p: { R1: 20e3, R2: 10e3 }, s: { vs: { wave: 'sine', amp: 8, f: 1e5, off: 0 }, vr: { wave: 'sine', amp: 1, f: 1, off: 0 } } })],
  ['Real summing 741, 1 Hz + 1 MHz (GBW bound, still too long)', C('sum', 'real', { preset: '741', aol: 2e5, gbw: 1e6, sr: 0.5e6, ilim: 0.025 }, { vcc: 15, RL: 1e4, p: { Ra: 1e4, Rb: 1e4, Rc: 1e4, Rf: 1e4 }, s: { va: { wave: 'sine', amp: 1, f: 1, off: 0 }, vb: { wave: 'sine', amp: 0.1, f: 1e6, off: 0 }, vc: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } })],
  ['Real inverting 741, 20 Hz (GBW bound, no warning)', C('inv', 'real', { preset: '741', aol: 2e5, gbw: 1e6, sr: 0.5e6, ilim: 0.025 }, { vcc: 15, RL: 1e4, p: { Rin: 1e4, Rf: 1e5 }, s: { vs: { wave: 'sine', amp: 0.5, f: 20, off: 0 } } })],
  ['integrator 100 Ω, 1 nF, 10 Hz (τ bound)', C('int', 'ideal', null, { vcc: 15, RL: 1e4, p: { Rin: 100, C: 1e-9, Rf: 1e6 }, s: { vs: { wave: 'sine', amp: 1, f: 10, off: 0 } } })],
  ['comparator Real 741, 5 kHz (fine step)', C('cmp', 'real', { preset: '741', aol: 2e5, gbw: 1e6, sr: 0.5e6, ilim: 0.025 }, { vcc: 15, RL: 1e4, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 5e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } })],
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(300);
  const res = [];
  for (const [name, c] of cases) {
    const r = await p.evaluate(c => {
      const T = window.OPAMP_TEST, d = T.snapshot(); d.circ = c.circ; d.mode = c.mode; if (c.oa) d.oa = c.oa; d.c[c.circ] = c.cfg;
      const why = T.load(d); const f = T.frames(30, 1 / 60);
      const A = document.getElementById('alias'), lead = A.querySelector('p'), items = [...A.querySelectorAll('li')].map(e => e.textContent);
      return { why, dt0: f.dt0, capped: f.capped, Tw: T.now().Tw, hidden: A.hidden, lead: lead ? lead.textContent : '', items,
        slowwhy: document.getElementById('slowwhy').textContent, steplab: document.getElementById('steplab').hidden ? '' : document.getElementById('steplab').textContent };
    }, c);
    if (r.capped) {   // the slow-scroll note is written by the running page: run it briefly, read the note, pause
      if ((await p.textContent('#runbtn')).includes('Run')) await p.click('#runbtn');
      await p.waitForTimeout(800);
      r.slowwhy = await p.evaluate(() => document.getElementById('slow').hidden ? '' : document.getElementById('slowwhy').textContent);
      if ((await p.textContent('#runbtn')).includes('Pause')) await p.click('#runbtn');
    }
    // the expected step and the bound that sets it
    const fs_ = Object.values(c.cfg.s).filter(s => s.wave !== 'dc').map(s => s.f), fmax = fs_.length ? Math.max(...fs_) : 0;
    const hist = c.mode === 'real' || c.circ === 'int' || c.circ === 'dif' || c.circ === 'sch';
    const b_ = [[r.Tw / SCOPE_SAMPLES / 2, 'half a scope sample']];
    if (fmax && hist) { const fine = 1 / (fmax * SRC_STEPS), cap = r.Tw / MAX_STEPS; b_.push(fine >= cap ? [fine, '1/200 of'] : [cap, 'the cap of 24 million steps']); }
    if (c.mode === 'real') b_.push([1 / (REAL_DIV * c.oa.gbw), 'GBW']);
    if (c.circ === 'int') b_.push([c.cfg.p.Rin * c.cfg.p.Rf / (c.cfg.p.Rin + c.cfg.p.Rf) * c.cfg.p.C / CAP_DIV, 'time constant']);
    let m = b_[0]; for (const q of b_) if (q[0] < m[0]) m = q;
    const warn = !!fmax && hist && m[0] * fmax * SRC_STEPS > 1 + 1e-9;
    const checks = [];
    const ok = (cond, what) => checks.push([!!cond, what]);
    ok(!r.why, 'state loads: ' + r.why);
    ok(Math.abs(r.dt0 - m[0]) <= 1e-9 * m[0], 'engine step ' + r.dt0 + ' = expected ' + m[0]);
    ok(r.hidden === !warn && (r.steplab !== '') === warn, 'warning shown exactly when the step is longer than 1/200 of the fastest period (' + warn + ')');
    if (warn) {
      const it = r.items[0] || '', stated = parseT(it.split('step here is ')[1] || '');
      ok(Math.abs(stated - m[0]) <= 0.006 * m[0], 'warning states the step ' + stated + ' (engine ' + m[0] + ')');
      ok(it.includes('set by') && it.split('set by')[1].includes(m[1]), 'warning names the bound in force (' + m[1] + '): ' + it);
      ok(!/million steps per window\)/.test(r.lead), 'the lead does not give the step count as the cause');
      ok(r.lead.split(/\s+/).length <= 60, 'lead under 60 words (' + r.lead.split(/\s+/).length + ')');
    }
    if (r.capped) {
      const stated = parseT(r.slowwhy);
      ok(Math.abs(stated - m[0]) <= 0.006 * m[0] && r.slowwhy.includes(m[1]), 'slow note states the step and its bound: ' + r.slowwhy);
    }
    res.push({ name, dt0: r.dt0, expect: m, warn, capped: r.capped, lead: r.lead, items: r.items, slowwhy: r.slowwhy, checks });
  }
  fs.writeFileSync(process.argv[3], JSON.stringify({ errs, res }, null, 1));
  let pass = 0, fail = 0;
  for (const x of res) for (const [g, w] of x.checks) { if (g) pass++; else { fail++; console.log('FAIL ' + x.name + ': ' + w); } }
  if (errs.length) { fail++; console.log('FAIL page errors: ' + errs.join('; ')); }
  for (const x of res) console.log((x.warn ? 'warn ' : 'ok   ') + x.name + ' | step ' + x.dt0.toExponential(3) + ' s by ' + x.expect[1] + (x.capped ? ' | slow: ' + x.slowwhy : ''));
  console.log('step text: passed ' + pass + ' checks, failed ' + fail);
  await b.close();
  process.exitCode = fail ? 1 : 0;
})();
