#!/usr/bin/env node
/* Developer tests V1–V12 (engine part) and a random sweep for the PID Feedback Control Simulator.
   Developer pre-check, not acceptance. Usage: node tests/engine_tests.js [results.json]
   The engine source is loaded here, in the test process only; the shipped file exposes nothing on window.
   Reference solutions use an independent code path: closed forms, or partial fractions with roots found by
   this file's own Durand–Kerner iteration (not the engine's Aberth root finder). */
'use strict';
const fs = require('fs');
const path = require('path');

// ── LOAD ENGINE ──────────────────────────────────────────────────────────────────────────────────
const SRC = fs.readFileSync(path.join(__dirname, '..', 'engine', 'pid_engine.js'), 'utf8');
const E = (new Function(SRC + '\nreturn { simulate, stepMetrics, closedLoopPoles, closedLoopTF, closedLoopDC, decimate, effectiveGains };'))();

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const TOL_TRAJ = 1e-3;        // V1, V2, V4: max |y_sim − y_ref| / |A|
const TOL_REL_PCT = 0.005;    // 0.5 %
const TOL_PHASE_DEG = 1;      // V5, V10
const TOL_SHIFT = 1e-6;       // V6
const TOL_CONV = 1e-4;        // V8
const TOL_POLE = 1e-6;        // V12 relative
const TOL_LAW = 1e-9;         // V12 e = r − y and u = law
const TOL_RISE_SETTLE = 0.01; // V11 1 %
const DK_ITER = 2000;         // Durand–Kerner iterations
const SWEEP_CASES = 300;
const SWEEP_SEED = 20261219;

// ── HELPERS ──────────────────────────────────────────────────────────────────────────────────────
const results = [];
/** Record one check. */
function check(id, name, pass, detail) { results.push({ id: id, name: name, pass: !!pass, detail: detail }); }

/** Default configuration with overrides. */
function cfgOf(o) {
  const c = {
    plant: { order: 1, K: 1, tau: 1, zeta: 0.5, wn: 2 },
    ctrl: { mode: 'P', Kp: 2, Ki: 2, Kd: 0.2, N: 100 },
    input: { type: 'step', A: 1, td: 1, w: 1, phiDeg: 0 },
    Tend: 10
  };
  ['plant', 'ctrl', 'input'].forEach(function (k) { Object.assign(c[k], (o || {})[k] || {}); });
  if (o && o.Tend) c.Tend = o.Tend;
  return c;
}

/** Max |y_sim(t_i) − f(t_i)| over the grid. */
function maxErr(sim, f) {
  let m = 0;
  for (let i = 0; i < sim.y.length; i++) m = Math.max(m, Math.abs(sim.y[i] - f(i * sim.dt)));
  return m;
}

/** Complex helpers for the independent reference. */
const C = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  exp: (a) => { const m = Math.exp(a[0]); return [m * Math.cos(a[1]), m * Math.sin(a[1])]; },
  abs: (a) => Math.hypot(a[0], a[1])
};
/** Polynomial value at complex z. */
function pval(p, z) { let v = [0, 0]; for (const c of p) v = C.add(C.mul(v, z), [c, 0]); return v; }
/** Derivative coefficients. */
function pder(p) { const n = p.length - 1; return p.slice(0, n).map((c, i) => c * (n - i)); }
/** Durand–Kerner roots (independent of the engine). */
function dkRoots(p) {
  const a = p.map(c => c / p[0]); const n = a.length - 1;
  let z = []; for (let k = 0; k < n; k++) z.push(C.exp([0, 0.9 + 2 * Math.PI * k / n]).map(v => v * (1 + Math.abs(a[n]) ** (1 / n))));
  for (let it = 0; it < DK_ITER; it++) {
    z = z.map((zk, k) => { let den = [1, 0]; z.forEach((zj, j) => { if (j !== k) den = C.mul(den, C.sub(zk, zj)); }); return C.sub(zk, C.div(pval(a, zk), den)); });
  }
  return z;
}
/** Closed loop num/den built here from the textbook transfer functions (independent of the engine). */
function refTF(cfg) {
  const p = cfg.plant, c = cfg.ctrl;
  const Ki = c.mode === 'P' ? 0 : c.Ki, Kd = c.mode === 'PID' ? c.Kd : 0, N = c.N, Kp = c.Kp;
  const Gn = p.order === 1 ? [p.K] : [p.K * p.wn * p.wn];
  const Gd = p.order === 1 ? [p.tau, 1] : [1, 2 * p.zeta * p.wn, p.wn * p.wn];
  // C(s) = (Kp s(s+N) + Ki (s+N) + Kd N s²) / (s (s+N)) — full form, then reduced when a gain is zero.
  let Cn, Cd;
  if (Ki > 0 && Kd > 0) { Cn = [Kp + Kd * N, Kp * N + Ki, Ki * N]; Cd = [1, N, 0]; }
  else if (Ki > 0) { Cn = [Kp, Ki]; Cd = [1, 0]; }
  else if (Kd > 0) { Cn = [Kp + Kd * N, Kp * N]; Cd = [1, N]; }
  else { Cn = [Kp]; Cd = [1]; }
  const mul = (a, b) => { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };
  const add = (a, b) => { const n = Math.max(a.length, b.length); const o = new Array(n).fill(0); a.forEach((x, i) => { o[n - a.length + i] += x; }); b.forEach((x, i) => { o[n - b.length + i] += x; }); return o; };
  const num = mul(Cn, Gn); let den = add(mul(Cd, Gd), num);
  while (Math.abs(den[0]) < 1e-300) den = den.slice(1);
  return { num: num, den: den };
}
/** Step response A·T(s)/s by partial fractions (distinct poles), delayed by td. */
function refStep(cfg, tdEff) {
  const tf = refTF(cfg), roots = dkRoots(tf.den), dden = pder(tf.den);
  const T0 = tf.num[tf.num.length - 1] / tf.den[tf.den.length - 1];
  const res = roots.map(pk => C.div(pval(tf.num, pk), C.mul(pval(dden, pk), pk)));
  const A = cfg.input.A;
  return function (t) {
    const tau = t - tdEff; if (tau < 0) return 0;
    let v = [T0, 0]; roots.forEach((pk, k) => { v = C.add(v, C.mul(res[k], C.exp([pk[0] * tau, pk[1] * tau]))); });
    return A * v[0];
  };
}
/** Amplitude and phase (deg) of x at ω over the last two periods (projection on sin and cos). */
function fitSine(sim, x, w) {
  const P = 2 * Math.PI / w, n = sim.y.length - 1, T = n * sim.dt;
  const i0 = Math.ceil((T - 2 * P) / sim.dt);
  let a = 0, b = 0, cnt = 0;
  for (let i = i0; i <= n; i++) {
    const t = i * sim.dt, wt = (i === i0 || i === n) ? 0.5 : 1;
    a += wt * x[i] * Math.sin(w * t); b += wt * x[i] * Math.cos(w * t); cnt += wt;
  }
  const span = (n - i0) * sim.dt, k = 2 * sim.dt / span;
  a *= k; b *= k;
  return { amp: Math.hypot(a, b), ph: Math.atan2(b, a) * 180 / Math.PI };
}
/** Wrap an angle to (−180, 180]. */
function wrap(d) { while (d > 180) d -= 360; while (d <= -180) d += 360; return d; }

// ── V1 FIRST ORDER, P, STEP ──────────────────────────────────────────────────────────────────────
[[{}, 'defaults'], [{ ctrl: { Kp: 0.5 } }, 'Kp = 0.5'], [{ ctrl: { Kp: 10 } }, 'Kp = 10'],
 [{ plant: { tau: 0.1 } }, 'τ = 0.1 s'], [{ plant: { tau: 5 } }, 'τ = 5 s', 40]].forEach(function (c) {
  const cfg = cfgOf(c[0]); if (c[2]) cfg.Tend = c[2];
  const sim = E.simulate(cfg);
  const K = cfg.plant.K, tau = cfg.plant.tau, Kc = cfg.ctrl.Kp * K, A = cfg.input.A, td = sim.tdEff;
  const err = maxErr(sim, t => t < td ? 0 : A * Kc / (1 + Kc) * (1 - Math.exp(-(1 + Kc) * (t - td) / tau)));
  check('V1', 'First order, P, step: ' + c[1], err < TOL_TRAJ * Math.abs(A), 'max error ' + err.toExponential(2));
});

// ── V2 SECOND ORDER, P, STEP ─────────────────────────────────────────────────────────────────────
[0.2, 1, 2].forEach(function (zc) {
  const K = 1, wn = 2, Kp = 3, Kc = K * Kp, wc = wn * Math.sqrt(1 + Kc), zeta = zc * Math.sqrt(1 + Kc);
  const cfg = cfgOf({ plant: { order: 2, K: K, wn: wn, zeta: zeta }, ctrl: { Kp: Kp }, Tend: 20 });
  const sim = E.simulate(cfg), A = 1, td = sim.tdEff, g = Kc / (1 + Kc);
  let f;
  if (zc < 1) { const wd = wc * Math.sqrt(1 - zc * zc), ph = Math.acos(zc); f = t => g * (1 - Math.exp(-zc * wc * t) / Math.sqrt(1 - zc * zc) * Math.sin(wd * t + ph)); }
  else if (zc === 1) f = t => g * (1 - Math.exp(-wc * t) * (1 + wc * t));
  else { const s1 = -wc * (zc - Math.sqrt(zc * zc - 1)), s2 = -wc * (zc + Math.sqrt(zc * zc - 1)); f = t => g * (1 + (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s1 - s2)); }
  const err = maxErr(sim, t => t < td ? 0 : A * f(t - td));
  check('V2', 'Second order, P, step, ζc = ' + zc, err < TOL_TRAJ, 'max error ' + err.toExponential(2));
  if (zc === 0.2) {
    const met = E.stepMetrics(sim, cfg);
    const os = 100 * Math.exp(-Math.PI * zc / Math.sqrt(1 - zc * zc)), tp = Math.PI / (wc * Math.sqrt(1 - zc * zc));
    // the closed-loop zero-free second order: overshoot of y relative to its final value
    check('V2', 'Peak overshoot ζc = 0.2 (closed form ' + os.toFixed(3) + ' %)', Math.abs(met.overshoot - os) / os < TOL_REL_PCT, 'readout ' + met.overshoot.toFixed(4) + ' %');
    check('V2', 'Peak time ζc = 0.2 (closed form ' + tp.toFixed(4) + ' s)', Math.abs(met.peakTime - tp) / tp < TOL_REL_PCT, 'readout ' + met.peakTime.toFixed(5) + ' s');
  }
});

// ── V3 STEADY-STATE ERROR ────────────────────────────────────────────────────────────────────────
[[{}, 'first order P'], [{ plant: { order: 2 }, ctrl: { Kp: 1 }, Tend: 30 }, 'second order P'], [{ input: { A: -3 } }, 'first order P, A = −3']].forEach(function (c) {
  const cfg = cfgOf(c[0]); const sim = E.simulate(cfg); const A = cfg.input.A, Kc = cfg.ctrl.Kp * cfg.plant.K;
  const eEnd = sim.e[sim.e.length - 1], want = A / (1 + Kc);
  check('V3', 'P steady-state error A/(1 + Kc), ' + c[1], Math.abs(eEnd - want) / Math.abs(want) < TOL_REL_PCT, 'e(T_end) = ' + eEnd.toPrecision(6) + ', A/(1+Kc) = ' + want.toPrecision(6));
});
[[{ ctrl: { mode: 'PI' }, Tend: 20 }, 'first order PI'], [{ ctrl: { mode: 'PID' }, Tend: 20 }, 'first order PID'],
 [{ plant: { order: 2 }, ctrl: { mode: 'PI', Kp: 1, Ki: 1 }, Tend: 60 }, 'second order PI'], [{ plant: { order: 2 }, ctrl: { mode: 'PID', Kp: 2, Ki: 1, Kd: 0.5 }, Tend: 60 }, 'second order PID']].forEach(function (c) {
  const cfg = cfgOf(c[0]); const sim = E.simulate(cfg); const eEnd = sim.e[sim.e.length - 1];
  check('V3', 'Integral action |e(T_end)| < 1e−3·|A|, ' + c[1], Math.abs(eEnd) < 1e-3 * Math.abs(cfg.input.A), '|e| = ' + Math.abs(eEnd).toExponential(2));
});

// ── V4 PI AND PID AGAINST PARTIAL FRACTIONS ──────────────────────────────────────────────────────
[[{ ctrl: { mode: 'PI' } }, 'first order PI, defaults'], [{ ctrl: { mode: 'PI', Kp: 0.5, Ki: 5 }, plant: { tau: 0.5 } }, 'first order PI, Kp 0.5, Ki 5, τ 0.5'],
 [{ ctrl: { mode: 'PID' } }, 'first order PID (filtered, third order)'], [{ ctrl: { mode: 'PID', Kp: 5, Ki: 3, Kd: 1, N: 50 }, input: { A: -2 } }, 'first order PID, Kp 5, Ki 3, Kd 1, N 50, A −2'],
 [{ plant: { order: 2 }, ctrl: { mode: 'PID', Kp: 2, Ki: 1, Kd: 0.5 }, Tend: 20 }, 'second order PID']].forEach(function (c) {
  const cfg = cfgOf(c[0]); const sim = E.simulate(cfg);
  const err = maxErr(sim, refStep(cfg, sim.tdEff));
  check('V4', c[1], err < TOL_TRAJ * Math.abs(cfg.input.A), 'max error ' + err.toExponential(2));
});

// ── V5 SINUSOID STEADY STATE ─────────────────────────────────────────────────────────────────────
[[{}, 'first order P'], [{ ctrl: { mode: 'PI' } }, 'first order PI'], [{ plant: { order: 2 }, ctrl: { mode: 'PID', Kp: 2, Ki: 1, Kd: 0.5 } }, 'second order PID'],
 [{ plant: { order: 2 }, ctrl: { Kp: 1 } }, 'second order P']].forEach(function (c) {
  [0.5, 2, 10].forEach(function (w) {
    const cfg = cfgOf(c[0]); cfg.input = { type: 'sine', A: 1.5, w: w, phiDeg: 30 }; cfg.Tend = 60;
    const sim = E.simulate(cfg);
    const fy = fitSine(sim, sim.y, w), fr = fitSine(sim, sim.r, w);
    const tf = refTF(cfg), Tj = C.div(pval(tf.num, [0, w]), pval(tf.den, [0, w]));
    const mag = C.abs(Tj), ph = Math.atan2(Tj[1], Tj[0]) * 180 / Math.PI;
    const ratio = fy.amp / fr.amp, dph = wrap(fy.ph - fr.ph);
    check('V5', c[1] + ', ω = ' + w + ' rad/s', Math.abs(ratio - mag) / mag < TOL_REL_PCT && Math.abs(wrap(dph - ph)) < TOL_PHASE_DEG,
      'ratio ' + ratio.toFixed(5) + ' vs |T| ' + mag.toFixed(5) + '; phase ' + dph.toFixed(3) + '° vs ' + ph.toFixed(3) + '°');
  });
});

// ── V6 STEP DELAY ────────────────────────────────────────────────────────────────────────────────
[[{ ctrl: { mode: 'PID' } }, 'first order PID'], [{ plant: { order: 2 }, ctrl: { mode: 'PI', Kp: 1, Ki: 1 } }, 'second order PI']].forEach(function (c) {
  const b = cfgOf(c[0]); b.input.td = 2; const s1 = E.simulate(b);
  const a = cfgOf(c[0]); a.input.td = 0; const s0 = E.simulate(a, { dtFixed: s1.dt });
  let pre = 0; for (let i = 0; i < s1.kd; i++) pre = Math.max(pre, Math.abs(s1.y[i]));
  let shift = 0; for (let i = s1.kd; i < s1.y.length; i++) shift = Math.max(shift, Math.abs(s1.y[i] - s0.y[i - s1.kd]));
  check('V6', c[1] + ': y = 0 exactly before t_d', pre === 0 && s0.dt === s1.dt, 'max |y| before t_d = ' + pre);
  check('V6', c[1] + ': y(t; t_d) = y(t − t_d; 0)', shift < TOL_SHIFT, 'max difference ' + shift.toExponential(2));
});

// ── V7 STABILITY BOUNDARY (ROUTH) ────────────────────────────────────────────────────────────────
(function () {
  const base = { plant: { order: 2, K: 1, zeta: 0.5, wn: 2 }, ctrl: { mode: 'PI', Kp: 1 }, Tend: 100 };
  const lim = 2 * 0.5 * 2 * (1 + 1) / 1;
  check('V7', 'Routh limit Ki = 2ζωn(1 + K·Kp)/K = 4', Math.abs(lim - 4) < 1e-12, 'limit ' + lim);
  const a = cfgOf(Object.assign({}, base, { ctrl: { mode: 'PI', Kp: 1, Ki: 3.6 } }));
  const sa = E.simulate(a), ma = E.stepMetrics(sa, a);
  check('V7', 'Ki = 3.6 settles', sa.stopped === null && sa.poles.verdict === 'stable' && ma.settled, 'verdict ' + sa.poles.verdict + ', settled ' + ma.settled + ', |e(T_end)| ' + Math.abs(sa.e[sa.e.length - 1]).toExponential(2));
  const b = cfgOf(Object.assign({}, base, { ctrl: { mode: 'PI', Kp: 1, Ki: 4.4 } }));
  const sb = E.simulate(b), mb = E.stepMetrics(sb, b);
  let finite = true; for (let i = 0; i < sb.y.length; i++) if (!isFinite(sb.y[i]) || !isFinite(sb.u[i])) finite = false;
  check('V7', 'Ki = 4.4 gives the unstable verdict, no metrics, no NaN', sb.poles.verdict === 'unstable' && mb.status === 'unstable' && finite, 'verdict ' + sb.poles.verdict + ', metrics ' + mb.status + ', stopped ' + sb.stopped);
  const c = cfgOf({ plant: { order: 2, K: 1, zeta: 0.5, wn: 2 }, ctrl: { mode: 'PI', Kp: 1, Ki: 40 }, Tend: 100 });
  const sc = E.simulate(c); let fin = true; for (let i = 0; i < sc.y.length; i++) if (!isFinite(sc.y[i])) fin = false;
  check('V7', 'Strongly unstable (Ki = 40): run stops at |y| > 1e6·max(|A|,1), no NaN', sc.stopped === 'unstable' && fin, 'stopped at t = ' + sc.tStop.toFixed(3) + ' s');
})();

// ── V8 CONVERGENCE ───────────────────────────────────────────────────────────────────────────────
[[{}, 'defaults'], [{ ctrl: { mode: 'PID' } }, 'first order PID'], [{ plant: { order: 2, zeta: 0.1 }, ctrl: { mode: 'PID', Kp: 2, Ki: 1, Kd: 0.5 }, Tend: 20 }, 'second order PID, ζ 0.1'],
 [{ ctrl: { Kp: 20 }, plant: { K: 5, tau: 0.5 } }, 'fast loop Kp 20, K 5, τ 0.5 s (pole −202 1/s)']].forEach(function (c) {
  const cfg = cfgOf(c[0]); const s1 = E.simulate(cfg), s2 = E.simulate(cfg, { dtFixed: s1.dt / 2 });
  let d = 0; const ratio = Math.round(s1.dt / s2.dt);
  for (let i = 0; i < s1.y.length && i * ratio < s2.y.length; i++) d = Math.max(d, Math.abs(s1.y[i] - s2.y[i * ratio]));
  check('V8', 'Halving dt: ' + c[1], ratio === 2 && d < TOL_CONV * Math.abs(cfg.input.A), 'max change ' + d.toExponential(2));
});

// ── V9 MODE SWITCHING (engine part) ──────────────────────────────────────────────────────────────
(function () {
  const a = cfgOf({ ctrl: { mode: 'P', Ki: 37, Kd: 9 } }), b = cfgOf({ ctrl: { mode: 'P', Ki: 0, Kd: 0 } });
  const sa = E.simulate(a), sb = E.simulate(b); let d = 0; for (let i = 0; i < sa.y.length; i++) d = Math.max(d, Math.abs(sa.y[i] - sb.y[i]));
  check('V9', 'P mode with Ki = 37, Kd = 9 equals Ki = Kd = 0', d === 0, 'max difference ' + d);
  const c = cfgOf({ ctrl: { mode: 'PI', Kd: 9 } }), e = cfgOf({ ctrl: { mode: 'PI', Kd: 0 } });
  const sc = E.simulate(c), se = E.simulate(e); let d2 = 0; for (let i = 0; i < sc.y.length; i++) d2 = Math.max(d2, Math.abs(sc.y[i] - se.y[i]));
  check('V9', 'PI mode with Kd = 9 equals Kd = 0', d2 === 0, 'max difference ' + d2);
})();

// ── V10 SINUSOID PHASE DELAY ─────────────────────────────────────────────────────────────────────
(function () {
  const A = 2;
  [0, 45, 90, 200].forEach(function (phi) {
    const cfg = cfgOf({}); cfg.input = { type: 'sine', A: A, w: 1, phiDeg: phi }; cfg.Tend = 40;
    const sim = E.simulate(cfg);
    const r0 = sim.r[0], want = -A * Math.sin(phi * Math.PI / 180);
    check('V10', 'r(0) = −A·sin φ, φ = ' + phi + '°', Math.abs(r0 - want) < 1e-12, 'r(0) = ' + r0.toPrecision(8));
    if (phi === 90) {
      let d = 0; for (let i = 0; i < sim.r.length; i++) d = Math.max(d, Math.abs(sim.r[i] + A * Math.cos(i * sim.dt)));
      check('V10', 'φ = 90°: r(t) = −A·cos(ωt)', d < 1e-12, 'max difference ' + d.toExponential(2));
    }
    const fy = fitSine(sim, sim.y, 1), fr = fitSine(sim, sim.r, 1);
    results.push({ id: 'V10-data', phi: phi, dph: wrap(fy.ph - fr.ph) });
  });
  const ph = results.filter(r => r.id === 'V10-data').map(r => r.dph);
  const spread = Math.max.apply(null, ph) - Math.min.apply(null, ph);
  check('V10', 'Steady-state phase of y against r unchanged by φ (0°, 45°, 90°, 200°)', spread < TOL_PHASE_DEG, 'phases ' + ph.map(v => v.toFixed(3)).join(', ') + '°; spread ' + spread.toExponential(2) + '°');
})();

// ── V11 STEP METRICS ─────────────────────────────────────────────────────────────────────────────
/** Rise (10–90 %) and 2 % settling time measured here on a run, from t_d (independent measurement code). */
function measure(sim, yss) {
  let t10 = null, t90 = null, ts = 0;
  for (let i = sim.kd + 1; i < sim.y.length; i++) {
    const z0 = sim.y[i - 1] / yss, z1 = sim.y[i] / yss, t = (i - 1 - sim.kd) * sim.dt;
    if (t10 === null && z1 >= 0.1) t10 = t + sim.dt * (0.1 - z0) / (z1 - z0);
    if (t90 === null && z1 >= 0.9) t90 = t + sim.dt * (0.9 - z0) / (z1 - z0);
    if (Math.abs(z0 - 1) > 0.02 && Math.abs(z1 - 1) <= 0.02) ts = t + sim.dt * (Math.abs(z0 - 1) - 0.02) / (Math.abs(z0 - 1) - Math.abs(z1 - 1));
  }
  return { rise: t90 - t10, settle: ts };
}
[0.2, 0.5].forEach(function (zc) {
  const K = 1, wn = 2, Kp = 3, Kc = 3, wc = wn * Math.sqrt(1 + Kc), zeta = zc * Math.sqrt(1 + Kc);
  const cfg = cfgOf({ plant: { order: 2, K: K, wn: wn, zeta: zeta }, ctrl: { Kp: Kp }, Tend: 20 });
  const sim = E.simulate(cfg), met = E.stepMetrics(sim, cfg);
  const os = 100 * Math.exp(-Math.PI * zc / Math.sqrt(1 - zc * zc)), tp = Math.PI / (wc * Math.sqrt(1 - zc * zc));
  check('V11', 'ζc = ' + zc + ' overshoot vs closed form', Math.abs(met.overshoot - os) / os < TOL_REL_PCT, met.overshoot.toFixed(4) + ' % vs ' + os.toFixed(4) + ' %');
  check('V11', 'ζc = ' + zc + ' peak time vs closed form', Math.abs(met.peakTime - tp) / tp < TOL_REL_PCT, met.peakTime.toFixed(5) + ' s vs ' + tp.toFixed(5) + ' s');
  const fine = E.simulate(cfg, { dtFixed: sim.dt / 10 }), ref = measure(fine, met.yss);
  check('V11', 'ζc = ' + zc + ' rise time vs dt/10 run', Math.abs(met.rise - ref.rise) / ref.rise < TOL_RISE_SETTLE, met.rise.toFixed(5) + ' s vs ' + ref.rise.toFixed(5) + ' s');
  check('V11', 'ζc = ' + zc + ' settling time vs dt/10 run', met.settled && Math.abs(met.settling - ref.settle) / ref.settle < TOL_RISE_SETTLE, met.settling.toFixed(5) + ' s vs ' + ref.settle.toFixed(5) + ' s');
  const want = 1 / (1 + Kc);
  check('V11', 'ζc = ' + zc + ' steady-state error vs V3', Math.abs(met.ess - want) / want < TOL_REL_PCT, met.ess.toPrecision(6) + ' vs ' + want.toPrecision(6));
});

// ── V12 CLOSED-LOOP POLES AND SIGNAL IDENTITIES ──────────────────────────────────────────────────
/** Pole lists match (each wanted pole has an engine pole within relative tolerance). */
function polesMatch(got, want) {
  if (got.length !== want.length) return false;
  return want.every(w => got.some(g => Math.hypot(g.re - w[0], g.im - w[1]) <= TOL_POLE * Math.max(1, Math.hypot(w[0], w[1]))));
}
(function () {
  let cfg = cfgOf({ ctrl: { Kp: 4 }, plant: { K: 2, tau: 0.5 } });
  let got = E.closedLoopPoles(cfg).poles;
  check('V12', 'First order P: one pole at −(1 + Kc)/τ = −18', polesMatch(got, [[-18, 0]]), JSON.stringify(got.map(p => [p.re, p.im])));
  const zc = 0.3, Kc = 3, wc = 2 * Math.sqrt(4);
  cfg = cfgOf({ plant: { order: 2, K: 1, wn: 2, zeta: zc * 2 }, ctrl: { Kp: 3 } });
  got = E.closedLoopPoles(cfg).poles;
  const wdc = wc * Math.sqrt(1 - zc * zc);
  check('V12', 'Second order P: −ζc·ωc ± jωc·√(1 − ζc²)', polesMatch(got, [[-zc * wc, wdc], [-zc * wc, -wdc]]), JSON.stringify(got.map(p => [p.re, p.im])));
  cfg = cfgOf({ ctrl: { mode: 'PI', Kp: 2, Ki: 3 }, plant: { K: 1.5, tau: 0.8 } });
  got = E.closedLoopPoles(cfg).poles;
  const a = 0.8, b = 1 + 1.5 * 2, c = 1.5 * 3, disc = b * b - 4 * a * c;
  const want = disc >= 0 ? [[(-b + Math.sqrt(disc)) / (2 * a), 0], [(-b - Math.sqrt(disc)) / (2 * a), 0]] : [[-b / (2 * a), Math.sqrt(-disc) / (2 * a)], [-b / (2 * a), -Math.sqrt(-disc) / (2 * a)]];
  check('V12', 'First order PI: roots of τs² + (1 + K·Kp)s + K·Ki', polesMatch(got, want), JSON.stringify(got.map(p => [p.re, p.im])));
  cfg = cfgOf({ plant: { order: 2, K: 1, zeta: 0.5, wn: 2 }, ctrl: { mode: 'PI', Kp: 1, Ki: 3.6 } });
  const p36 = E.closedLoopPoles(cfg);
  cfg.ctrl.Ki = 4.4; const p44 = E.closedLoopPoles(cfg);
  const cpx = l => l.poles.filter(p => p.im !== 0);
  check('V12', 'V7 boundary: complex pair Re < 0 at Ki = 3.6, Re > 0 and flagged at Ki = 4.4',
    cpx(p36).every(p => p.re < 0 && p.status === 'stable') && cpx(p44).every(p => p.re > 0 && p.status === 'unstable') && p44.verdict === 'unstable',
    'Re at 3.6: ' + cpx(p36)[0].re.toFixed(5) + '; Re at 4.4: ' + cpx(p44)[0].re.toFixed(5) + ' (' + cpx(p44)[0].status + ')');
  cfg = cfgOf({ ctrl: { mode: 'PID', Kp: 3, Ki: 2, Kd: 0.4, N: 200 }, plant: { order: 2, zeta: 0.3 } });
  got = E.closedLoopPoles(cfg).poles;
  const ref = dkRoots(refTF(cfg).den).map(z => [z[0], z[1]]);
  check('V12', 'Second order PID (with filter pole): engine poles vs independent Durand–Kerner', polesMatch(got, ref), got.length + ' poles');
  // Signal identities at every plotted point.
  let worst = 0;
  [cfgOf({ ctrl: { mode: 'PID' } }), (() => { const k = cfgOf({ plant: { order: 2 }, ctrl: { mode: 'PI' } }); k.input = { type: 'sine', A: 3, w: 4, phiDeg: 60 }; return k; })()].forEach(function (cf) {
    const s = E.simulate(cf), g = E.effectiveGains(cf.ctrl), A = Math.abs(cf.input.A);
    const extra = s.kd > 0 ? [s.kd - 1, s.kd] : [];
    [E.decimate(s.y, extra), E.decimate(s.u, extra), E.decimate(s.e, extra)].forEach(function (idx) {
      idx.forEach(function (i) {
        const e = s.r[i] - s.y[i];
        const u = g.Kp * e + g.Ki * s.xi[i] + (g.Kd > 0 ? g.Kd * g.N * (e - s.xf[i]) : 0);
        worst = Math.max(worst, Math.abs(s.e[i] - e) / A, Math.abs(s.u[i] - u) / A);
      });
    });
  });
  check('V12', 'e = r − y and u = controller law at every plotted point', worst <= TOL_LAW, 'max deviation ' + worst.toExponential(2) + '·|A|');
})();

// ── RANDOM SWEEP (CLAUDE.md §6) ──────────────────────────────────────────────────────────────────
(function () {
  let seed = SWEEP_SEED;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const logU = (lo, hi) => lo * Math.pow(hi / lo, rnd());
  let worstTraj = 0, worstLaw = 0, worstFinal = 0, ran = 0, skipped = 0, verdictMismatch = 0, nanSeen = 0;
  for (let k = 0; k < SWEEP_CASES; k++) {
    const order = rnd() < 0.5 ? 1 : 2, mode = ['P', 'PI', 'PID'][Math.floor(rnd() * 3)];
    const cfg = cfgOf({
      plant: { order: order, K: logU(0.1, 10), tau: logU(0.05, 10), zeta: 2 * rnd(), wn: logU(0.5, 20) },
      ctrl: { mode: mode, Kp: logU(0.01, 100), Ki: logU(0.01, 100), Kd: logU(0.001, 20), N: logU(10, 1000) },
      input: { type: 'step', A: (rnd() < 0.5 ? -1 : 1) * logU(0.1, 10), td: 0 }, Tend: logU(1, 100)
    });
    cfg.input.td = rnd() * cfg.Tend / 2;
    const sim = E.simulate(cfg);
    for (let i = 0; i < sim.y.length; i++) if (!isFinite(sim.y[i]) || !isFinite(sim.u[i])) { nanSeen++; break; }
    const roots = dkRoots(refTF(cfg).den);
    const refUnstable = roots.some(z => z[0] > 1e-7 * Math.max(...roots.map(C.abs)));
    if (refUnstable !== (sim.poles.verdict === 'unstable')) verdictMismatch++;
    if (sim.capped || sim.coarse || sim.stopped || refUnstable) { skipped++; continue; }
    // repeated roots make partial fractions ill-conditioned; skip near-coincident pole pairs
    let minGap = Infinity; roots.forEach((a, i) => roots.forEach((b, j) => { if (i < j) minGap = Math.min(minGap, C.abs(C.sub(a, b)) / Math.max(1, C.abs(a))); }));
    if (minGap < 1e-3) { skipped++; continue; }
    ran++;
    const A = Math.abs(cfg.input.A);
    worstTraj = Math.max(worstTraj, maxErr(sim, refStep(cfg, sim.tdEff)) / A);
    const g = E.effectiveGains(cfg.ctrl);
    for (let i = 0; i < sim.y.length; i++) {
      const e = sim.r[i] - sim.y[i], u = g.Kp * e + g.Ki * sim.xi[i] + (g.Kd > 0 ? g.Kd * g.N * (e - sim.xf[i]) : 0);
      worstLaw = Math.max(worstLaw, Math.abs(sim.e[i] - e) / A, Math.abs(sim.u[i] - u) / Math.max(A, Math.abs(u)));
    }
    const tf = refTF(cfg); const T0 = tf.num[tf.num.length - 1] / tf.den[tf.den.length - 1];
    worstFinal = Math.max(worstFinal, Math.abs(E.closedLoopDC(cfg) - T0));
  }
  check('SWEEP', SWEEP_CASES + ' random step cases: no NaN or Infinity on any trace', nanSeen === 0, nanSeen + ' cases with non-finite values');
  check('SWEEP', 'Engine stability verdict agrees with independent roots', verdictMismatch === 0, verdictMismatch + ' mismatches');
  check('SWEEP', 'Trajectory vs partial fractions (' + ran + ' stable cases, ' + skipped + ' skipped: unstable, capped or repeated poles)', worstTraj < TOL_TRAJ, 'worst ' + worstTraj.toExponential(2) + '·|A|');
  check('SWEEP', 'e = r − y and u = law on the full grid', worstLaw < TOL_LAW, 'worst ' + worstLaw.toExponential(2));
  check('SWEEP', 'Final value T(0) matches the textbook DC gain', worstFinal < 1e-12, 'worst ' + worstFinal.toExponential(2));
})();

// ── REPORT ───────────────────────────────────────────────────────────────────────────────────────
const out = results.filter(r => r.id !== 'V10-data');
let fails = 0;
out.forEach(r => { if (!r.pass) fails++; console.log((r.pass ? 'PASS ' : 'FAIL ') + r.id.padEnd(6) + r.name + '  [' + r.detail + ']'); });
console.log('\n' + (out.length - fails) + ' of ' + out.length + ' engine checks pass.');
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
process.exit(fails ? 1 : 0);
