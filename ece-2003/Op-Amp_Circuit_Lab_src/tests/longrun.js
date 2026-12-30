// TEST-OA410-001 long-run check on the test build (developer test, not acceptance).
// The integrator (R_f = 1 MΩ, v_s 1 V 1 kHz; a 25 % pulse at R_f = 100 kΩ) is run for a long simulated time in page-sized pieces, the way the frame
// loop calls the engine, under three frame timings: "random" (16.6 or 16.7 ms frames at 2× speed, as Test's N-10
// driver), "even" (exactly 1/60 s frames: the timing that gave Test its one-sided offset) and "aligned" (pieces of a
// whole number of engine steps, so every jump of the source falls exactly on a step end). The window that follows is
// compared, sample by sample and by the v_o window box (max, min), with
//   (1) the exact periodic solution of C dv_C/dt = v_s/R_in − v_C/R_f, v_o = −v_C, found here from one period of fine
//       RK4 split at every jump and corner of the source (independent of lab.js), and
//   (2) Test's reference oracle ref.js (ref_oracle_v410.js, unchanged), run from t = 0 to past 7 R_f C and compared at
//       the same phase of the source,
// and the R_f → ∞ figures Test quotes (sawtooth +1/(12 R_in C f), −1/(6 R_in C f); square ±1/(4 R_in C f)) are printed
// beside them. Pass: every sample and both box values within BAND of the peak of the exact solution, and every sample
// within BAND of ref.js where ref.js can be held to it: ref.js takes the source at the middle of each of its steps,
// so a step that holds a jump gets the wrong value for part of it, and its step grid (t += dt, rounded) drifts across
// the jumps over a long run; a shape with one jump per period (sawtooth, a pulse other than 50 %) then leaves ref.js
// with an offset of up to (R_f/R_in)·f·A·dt/2 (0.25 V at 100 Ω), while a square's two opposite jumps cancel. For
// those cases ref.js is reported, not required (refjsDt.js shows its offset scaling with its step).
// Usage: node longrun.js <test build> <out.json> [seconds simulated, default 600] [cases: all | square | quick | real] [shard k/n, default 0/1]
//   all: 100 Ω/1 µF and the defaults with every shape (random timing) and sawtooth, square, pulse also "even" and "aligned";
//   1 kΩ/100 nF every shape (random); square: square only at the three part sets, all timings; quick: the defaults only;
//   real: the Real model (default part) at the defaults and 1 kΩ/100 nF, sawtooth, square and pulse, random timing, compared
//   with ref.js's Real model at the same times from t = 0 (give about 0.6 s: the Real step is 1/(20π·GBW)).
const { chromium } = require('playwright');
const fs = require('fs');
const ref = require('./ref_oracle_v410.js');
const BAND = 0.005;                 // fraction of the exact peak allowed between the lab and each reference
const F = 1e3, AMP = 1, RF = 1e6;   // Hz, V, Ω
const FINE = 20000;                 // RK4 steps per smooth piece of a period (exact reference)
const REF_DT = 1 / (20000 * F);     // s, ref.js step (as Test's sweep)
const REF_TAUS = 7;                 // ref.js runs past 7 R_f C before the compared window
const frac = x => x - Math.floor(x);
/* unit source at phase ph (from the page caption: sawtooth 2ph − 1, pulse +1 for the duty, triangle 1 − 4|ph − ½|) */
function unit(w, duty, ph) {
  return w === 'sine' ? Math.sin(2 * Math.PI * ph) : w === 'square' ? (ph < 0.5 ? 1 : -1) : w === 'sawtooth' ? 2 * ph - 1
    : w === 'pulse' ? (ph < duty / 100 ? 1 : -1) : 1 - 4 * Math.abs(ph - 0.5);
}
/* exact periodic v_o of the leaky integrator: a fine grid over one period, phases split at every breakpoint */
function exactPeriodic(w, duty, Rin, C, RF) {
  const T = 1 / F, br = [0, w === 'square' || w === 'tri' ? 0.5 : w === 'pulse' ? duty / 100 : null, 1].filter(b => b !== null).sort((a, b) => a - b);
  const deriv = (vc, ph, piece) => (AMP * unitIn(w, duty, ph, piece) / Rin - vc / RF) / C;
  // value of the source inside piece [br[i], br[i+1]] (the piece decides which side of a jump)
  function unitIn(w, duty, ph, i) { const lo = br[i], hi = br[i + 1]; return unit(w, duty, Math.min(Math.max(ph, lo + 1e-15), hi - 1e-15)); }
  function period(vc0, grid) {
    let vc = vc0; if (grid) grid.push([0, vc]);
    for (let i = 0; i + 1 < br.length; i++) {
      const n = FINE, h = (br[i + 1] - br[i]) * T / n;
      for (let k = 0; k < n; k++) {
        const ph = br[i] + (br[i + 1] - br[i]) * k / n, dph = h / T;
        const k1 = deriv(vc, ph, i), k2 = deriv(vc + h / 2 * k1, ph + dph / 2, i), k3 = deriv(vc + h / 2 * k2, ph + dph / 2, i), k4 = deriv(vc + h * k3, ph + dph, i);
        vc += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
        if (grid) grid.push([br[i] + (br[i + 1] - br[i]) * (k + 1) / n, vc]);
      }
    }
    return vc;
  }
  const b = period(0), a = Math.exp(-T / (RF * C)), vc0 = b / (1 - a), grid = [];
  period(vc0, grid);
  const at = ph => {   // linear interpolation on the grid
    let lo = 0, hi = grid.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (grid[m][0] <= ph) lo = m; else hi = m; }
    const [p0, v0] = grid[lo], [p1, v1] = grid[hi]; return -(v0 + (v1 - v0) * (p1 > p0 ? (ph - p0) / (p1 - p0) : 0));
  };
  let mx = -Infinity, mn = Infinity; for (const [, v] of grid) { mx = Math.max(mx, -v); mn = Math.min(mn, -v); }
  return { at, max: mx, min: mn };
}
/* R_f for a case: a pulse of duty D ≠ 50 % averages (2D − 1) × peak, which the integrator multiplies by R_f/R_in (it
   has no offset control), so that case uses R_f = 100 kΩ and runs at 10 kΩ only: its level −5 V stays off the rails */
const RF_UNEVEN = 100e3;
const rfOf = (w, duty) => (w === 'pulse' && duty !== 50 ? RF_UNEVEN : RF);
/* Test's R_f → ∞ figures for 1 V */
function testFigure(w, Rin, C) {
  if (w === 'sawtooth') return { max: 1 / (12 * Rin * C * F), min: -1 / (6 * Rin * C * F) };
  if (w === 'square') return { max: 1 / (4 * Rin * C * F), min: -1 / (4 * Rin * C * F) };
  return null;
}
(async () => {
  const [build, outFile] = [process.argv[2], process.argv[3]];
  const TSIM = +(process.argv[4] || 600), which = process.argv[5] || 'all';
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + build); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const base = await p.evaluate(() => window.OPAMP_TEST.snapshot());
  const [shard, nShards] = (process.argv[6] || '0/1').split('/').map(Number);
  const parts = [{ name: '100 Ω, 1 µF', Rin: 100, C: 1e-6 }, { name: 'defaults 10 kΩ, 100 nF', Rin: 10e3, C: 100e-9 }, { name: '1 kΩ, 100 nF', Rin: 1e3, C: 100e-9 }];
  const shapes = which === 'square' ? [['square', 50]] : which === 'real' ? [['sawtooth', 50], ['square', 50], ['pulse', 50]] : [['sawtooth', 50], ['pulse', 50], ['pulse', 25], ['square', 50], ['tri', 50], ['sine', 50]];
  const timings = ['random', 'even', 'aligned'];
  const cases = [];
  for (const pt of parts) for (const [w, duty] of shapes) for (const timing of timings) {
    if ((which === 'quick' && pt.Rin !== 10e3) || (which === 'real' && (pt.Rin === 100 || timing !== 'random'))) continue;
    if (which !== 'square' && timing !== 'random' && !(w === 'sawtooth' || w === 'square' || (w === 'pulse' && duty === 50))) continue;   // the jump shapes get all three timings
    if (which !== 'square' && pt.Rin === 1e3 && timing !== 'random') continue;
    if (rfOf(w, duty) !== RF && pt.Rin !== 10e3) continue;
    cases.push([pt, w, duty, timing]);
  }
  const res = []; let fails = 0;
  const refCache = {};
  for (const [pt, w, duty, timing] of cases.filter((c, i) => i % nShards === shard)) {
    const real = which === 'real', d = JSON.parse(JSON.stringify(base)); d.circ = 'int'; d.mode = real ? 'real' : 'ideal'; d.running = false;
    const Rf = rfOf(w, duty);
    d.c.int.p = { Rin: pt.Rin, C: pt.C, Rf }; d.c.int.s.vs = Object.assign({}, d.c.int.s.vs, { wave: w, amp: AMP, f: F, off: 0 });
    if ('duty' in d.c.int.s.vs || w === 'pulse') d.c.int.s.vs.duty = duty;
    const why = await p.evaluate(dd => window.OPAMP_TEST.load(dd), d);
    if (why) { res.push({ case: [pt.name, w, duty, timing], refused: why }); fails++; continue; }
    const t0 = Date.now();
    const r = await p.evaluate(([TSIM, timing]) => {
      const T = window.OPAMP_TEST; T.reset();
      const Tw = T.now().Tw, dt0 = T.frames(0, 0).dt0;   // window and engine step
      let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      let t = 0, pieces = 0;
      while (t < TSIM) {
        const chunk = timing === 'random' ? (rnd() < 0.5 ? 0.0166 : 0.0167) * 2 * Tw / 3 : timing === 'even' ? (1 / 60) * 2 * Tw / 3 : 7 * dt0;
        t = T.runTo(t + chunk).t; pieces++;
      }
      const a = T.run(0);
      return { t: a.t, M: { max: a.M.max.vo, min: a.M.min.vo }, vo: T.trace('vo'), tb: T.times(), dt0, pieces, status: a.status };
    }, [TSIM, timing]);
    const ms = Date.now() - t0;
    const ex = exactPeriodic(w, duty, pt.Rin, pt.C, Rf), peak = Math.max(Math.abs(ex.max), Math.abs(ex.min));
    let eMax = 0; if (!real) r.vo.forEach((v, i) => { eMax = Math.max(eMax, Math.abs(v - ex.at(frac(F * r.tb[i])))); });   // Real: ref.js only
    // ref.js from t = 0 over the same phases, its window shifted by whole periods to after REF_TAUS·R_f C
    const key = pt.name + w + duty + timing;   // ref.js is run at this case's own sample times
    if (!refCache[key]) {
      const shift = real ? 0 : Math.ceil(REF_TAUS * Rf * pt.C * F) / F - Math.floor(F * r.tb[0]) / F;   // whole periods (Real: the same times)
      const sampT = r.tb.map(t => t + shift);
      const q = { vcc: 15, RL: 10e3, p: { Rin: pt.Rin, C: pt.C, Rf }, s: { vs: { wave: w, amp: AMP, f: F, off: 0, duty } } };
      refCache[key] = ref.simulate('int', q, real ? 'real' : 'ideal', base.oa, 0, REF_DT, sampT).map(o => o.vo);
    }
    const rv = refCache[key]; let eRef = 0; r.vo.forEach((v, i) => { eRef = Math.max(eRef, Math.abs(v - rv[i])); });
    const rMax = Math.max(...rv), rMin = Math.min(...rv);
    const fig = Rf === RF ? testFigure(w, pt.Rin, pt.C) : null;
    const refReq = !(w === 'sawtooth' || (w === 'pulse' && duty !== 50));   // see the header
    const ok = real ? (eRef <= BAND * peak && Math.abs(r.M.max - rMax) <= BAND * peak && Math.abs(r.M.min - rMin) <= BAND * peak) || !refReq
      : eMax <= BAND * peak && (eRef <= BAND * peak || !refReq) && Math.abs(r.M.max - ex.max) <= BAND * peak && Math.abs(r.M.min - ex.min) <= BAND * peak;
    if (!ok) fails++;
    const row = { case: [real ? 'Real ' + base.oa.preset : 'Ideal', pt.name, 'R_f ' + Rf / 1e3 + ' kΩ', w, w === 'pulse' ? duty + ' %' : '', timing], ok, tEnd: +r.t.toFixed(3), pieces: r.pieces, dt0: r.dt0, wallMs: ms,
      box: [+r.M.max.toPrecision(5), +r.M.min.toPrecision(5)], exact: [+ex.max.toPrecision(5), +ex.min.toPrecision(5)], refjs: [+rMax.toPrecision(5), +rMin.toPrecision(5)],
      testFigure: fig ? [+fig.max.toPrecision(5), +fig.min.toPrecision(5)] : null, maxErrExactPctPeak: +(100 * eMax / peak).toFixed(4), maxErrRefPctPeak: +(100 * eRef / peak).toFixed(4), refRequired: refReq, status: r.status[0] };
    res.push(row);
    console.log(JSON.stringify(row));
  }
  await b.close();
  const out = { build, TSIM, BAND, fails, pageErrors: errs, res };
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log('cases ' + res.length + ', failed ' + fails + ', page errors ' + errs.length);
  process.exit(fails || errs.length ? 1 : 0);
})();
