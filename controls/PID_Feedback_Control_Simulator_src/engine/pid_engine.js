/* ============================================================
   TABLE OF CONTENTS — engine (pid_engine.js)
   1. Engine constants
   2. Polynomial and complex helpers — products, sums, evaluation, roots
   3. Loop model — effective gains, controller and plant polynomials, closed loop
   4. Time step — the step-size rule and its binding term
   5. Simulation — fixed-step RK4 on the loop states
   6. Plot decimation — min/max buckets on the full grid
   7. Step metrics — rise, peak, overshoot, settling, steady-state error
   ============================================================
   Model. Unity negative feedback: e = r − y, u = C(s)·e, y = G(s)·u.
   Plant, first order:  G(s) = K/(τs + 1);  τ·dy/dt = −y + K·u.
   Plant, second order: G(s) = K·ωn²/(s² + 2ζωn·s + ωn²);  d²y/dt² + 2ζωn·dy/dt + ωn²·y = K·ωn²·u.
   Controller, parallel form on the error: u = Kp·e + Ki·x_i + Kd·N·(e − x_f),
   with dx_i/dt = e (integrator) and dx_f/dt = N·(e − x_f) (derivative filter, D(s) = Kd·N·s/(s + N)).
   Units: time in s, frequencies in rad/s, angles in degrees at the interface; signals in arbitrary
   consistent units (y, r and e in output units, u in actuator units, K converts u to y).
   Linear model: no actuator saturation, no anti-windup (out of scope for v1.0.0). All states start at zero. */

// ── ENGINE CONSTANTS ─────────────────────────────────────────────────────────────────────────────
const STEPS_PER_RUN = 4000;           // dt ≤ T_end/4000
const STEPS_PER_TIME_CONSTANT = 50;   // dt ≤ τ_min/50, τ_min = τ (first order) or 1/ωn (second order)
const STEPS_PER_FILTER = 50;          // dt ≤ 1/(50·N)
const STEPS_PER_PERIOD = 200;         // dt ≤ T_period/200 (sinusoid only)
const STEPS_PER_FASTEST_POLE = 50;    // dt ≤ 1/(50·|p|max), fastest closed-loop pole (flagged addition)
const MAX_STEPS = 200000;             // step cap; when it binds the screen says so
const PLOT_BUCKETS = 1000;            // min/max buckets → about 2,000 plotted points per trace
const BLOWUP_FACTOR = 1e6;            // stop when |y| > 1e6·max(|A|, 1)
const RK4_REAL_AXIS_LIMIT = 2.785;    // classical RK4 is stable for real λ·dt in (−2.785, 0)
const RK4_IMAG_AXIS_LIMIT = 2.828;    // and for imaginary λ·dt up to 2√2
const RISE_LOW = 0.1;                 // rise time from 10 % ...
const RISE_HIGH = 0.9;                // ... to 90 % of the final value
const SETTLE_BAND = 0.02;             // 2 % settling band
const POLE_AXIS_REL_TOL = 1e-7;       // |Re p| ≤ tol·|p|max counts as on the jω axis
const REAL_POLE_REL_TOL = 1e-9;       // |Im p| ≤ tol·|p| counts as a real pole
const ROOT_MAX_ITER = 500;            // Aberth iterations
const ROOT_REL_TOL = 1e-15;           // Aberth stop: every correction below tol·|z|
const ROOT_POLISH_ITER = 3;           // Newton polishing passes on the full polynomial
const ROOT_START_ANGLE = 0.4;         // rad, offset of the Aberth starting circle (avoids symmetric stalls)
const LEADING_ZERO_REL = 1e-300;
const GRID_FIT_SLACK = 1e-9;         // whole-step counts: 4.000000001 steps count as 4      // a leading coefficient this small relative to the rest is dropped
const TWO_PI = 2 * Math.PI;
const DEG_PER_RAD = 180 / Math.PI;
const STATE_SIZE = 4;                 // [y, dy/dt, x_i, x_f]; dy/dt unused for the first-order plant
const IDX_Y = 0, IDX_V = 1, IDX_I = 2, IDX_F = 3;

// ── POLYNOMIAL AND COMPLEX HELPERS ───────────────────────────────────────────────────────────────
/* Polynomials are arrays of real coefficients in descending powers of s: [a_n, …, a_1, a_0]. */

/** Product of two polynomials. */
function polyMul(a, b) {
  const out = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) out[i + j] += a[i] * b[j];
  return out;
}

/** Sum of two polynomials (aligned at the constant term). */
function polyAdd(a, b) {
  const n = Math.max(a.length, b.length);
  const out = new Array(n).fill(0);
  for (let i = 0; i < a.length; i++) out[n - a.length + i] += a[i];
  for (let i = 0; i < b.length; i++) out[n - b.length + i] += b[i];
  return out;
}

/** Polynomial times a scalar. */
function polyScale(a, k) { return a.map(function (c) { return c * k; }); }

/** Real polynomial value at real s. */
function polyEvalReal(a, s) { let v = 0; for (let i = 0; i < a.length; i++) v = v * s + a[i]; return v; }

/** Complex polynomial value at z = (re, im), returned as [re, im] (Horner). */
function polyEvalComplex(a, re, im) {
  let vr = 0, vi = 0;
  for (let i = 0; i < a.length; i++) {
    const nr = vr * re - vi * im + a[i];
    vi = vr * im + vi * re;
    vr = nr;
  }
  return [vr, vi];
}

/** Derivative of a polynomial. */
function polyDeriv(a) {
  const n = a.length - 1;
  const out = [];
  for (let i = 0; i < n; i++) out.push(a[i] * (n - i));
  return out.length ? out : [0];
}

/** Complex division (ar + j·ai)/(br + j·bi) as [re, im]. */
function cdiv(ar, ai, br, bi) {
  const d = br * br + bi * bi;
  return [(ar * br + ai * bi) / d, (ai * br - ar * bi) / d];
}

/** Leading coefficients that are zero (relative to the largest) removed. */
function polyTrim(a) {
  const big = a.reduce(function (m, c) { return Math.max(m, Math.abs(c)); }, 0);
  let k = 0;
  while (k < a.length - 1 && Math.abs(a[k]) <= big * LEADING_ZERO_REL) k++;
  return a.slice(k);
}

/** All complex roots of a real polynomial (Aberth–Ehrlich, then Newton polish); [{re, im}]. */
function polyRoots(coeffs) {
  let a = polyTrim(coeffs);
  const roots = [];
  while (a.length > 1 && a[a.length - 1] === 0) { roots.push({ re: 0, im: 0 }); a = a.slice(0, -1); }
  const n = a.length - 1;
  if (n < 1) return roots;
  const monic = polyScale(a, 1 / a[0]);
  if (n === 1) { roots.push({ re: -monic[1], im: 0 }); return roots; }
  const d = polyDeriv(monic);
  // Starting circle: radius from the Cauchy bound scaled to the geometric mean of the roots.
  const radius = Math.pow(Math.abs(monic[n]), 1 / n) || 1;
  const zr = [], zi = [];
  for (let k = 0; k < n; k++) {
    const ang = TWO_PI * k / n + ROOT_START_ANGLE;
    zr.push(radius * Math.cos(ang)); zi.push(radius * Math.sin(ang));
  }
  for (let it = 0; it < ROOT_MAX_ITER; it++) {
    let worst = 0;
    for (let k = 0; k < n; k++) {
      const p = polyEvalComplex(monic, zr[k], zi[k]);
      const dp = polyEvalComplex(d, zr[k], zi[k]);
      if (p[0] === 0 && p[1] === 0) continue;
      const ratio = cdiv(p[0], p[1], dp[0], dp[1]);
      let sr = 0, si = 0;
      for (let j = 0; j < n; j++) {
        if (j === k) continue;
        const inv = cdiv(1, 0, zr[k] - zr[j], zi[k] - zi[j]);
        sr += inv[0]; si += inv[1];
      }
      // w = ratio / (1 − ratio·Σ)
      const denR = 1 - (ratio[0] * sr - ratio[1] * si);
      const denI = -(ratio[0] * si + ratio[1] * sr);
      const w = cdiv(ratio[0], ratio[1], denR, denI);
      zr[k] -= w[0]; zi[k] -= w[1];
      const mag = Math.hypot(zr[k], zi[k]) || 1;
      worst = Math.max(worst, Math.hypot(w[0], w[1]) / mag);
    }
    if (worst < ROOT_REL_TOL) break;
  }
  for (let k = 0; k < n; k++) {
    for (let it = 0; it < ROOT_POLISH_ITER; it++) {
      const p = polyEvalComplex(monic, zr[k], zi[k]);
      const dp = polyEvalComplex(d, zr[k], zi[k]);
      if (dp[0] === 0 && dp[1] === 0) break;
      const w = cdiv(p[0], p[1], dp[0], dp[1]);
      if (!isFinite(w[0]) || !isFinite(w[1])) break;
      zr[k] -= w[0]; zi[k] -= w[1];
    }
    const mag = Math.hypot(zr[k], zi[k]);
    roots.push({ re: zr[k], im: Math.abs(zi[k]) <= REAL_POLE_REL_TOL * mag ? 0 : zi[k] });
  }
  return roots;
}

// ── LOOP MODEL ───────────────────────────────────────────────────────────────────────────────────
/** Gains that act in the selected mode: P zeroes Ki and Kd, PI zeroes Kd; slider values are kept elsewhere. */
function effectiveGains(ctrl) {
  return {
    Kp: ctrl.Kp,
    Ki: ctrl.mode === 'P' ? 0 : ctrl.Ki,
    Kd: ctrl.mode === 'PID' ? ctrl.Kd : 0,
    N: ctrl.N
  };
}

/** Controller C(s) = num/den in minimal form for the acting gains (a zero gain drops its pole). */
function controllerTF(ctrl) {
  const g = effectiveGains(ctrl);
  const hasI = g.Ki > 0, hasD = g.Kd > 0;
  const sPoly = [1, 0], filt = [1, g.N];
  let den = [1];
  if (hasI) den = polyMul(den, sPoly);
  if (hasD) den = polyMul(den, filt);
  let num = polyScale(den, g.Kp);
  if (hasI) num = polyAdd(num, polyScale(hasD ? filt : [1], g.Ki));
  if (hasD) num = polyAdd(num, polyScale(hasI ? [1, 0, 0] : sPoly, g.Kd * g.N));
  return { num: num, den: den };
}

/** Plant G(s) = num/den for the selected order. */
function plantTF(plant) {
  if (plant.order === 1) return { num: [plant.K], den: [plant.tau, 1] };
  const wn2 = plant.wn * plant.wn;
  return { num: [plant.K * wn2], den: [1, 2 * plant.zeta * plant.wn, wn2] };
}

/** Closed loop T(s) = C·G/(1 + C·G) as {num, den}; den is the characteristic polynomial. */
function closedLoopTF(cfg) {
  const c = controllerTF(cfg.ctrl), p = plantTF(cfg.plant);
  const num = polyMul(c.num, p.num);
  const den = polyTrim(polyAdd(polyMul(c.den, p.den), num));
  return { num: num, den: den };
}

/** DC gain T(0) of the closed loop (1 whenever the integrator acts). */
function closedLoopDC(cfg) {
  const t = closedLoopTF(cfg);
  return polyEvalReal(t.num, 0) / polyEvalReal(t.den, 0);
}

/** Closed-loop poles with classification: [{re, im, status}] and the loop verdict. */
function closedLoopPoles(cfg) {
  const roots = polyRoots(closedLoopTF(cfg).den);
  const rho = roots.reduce(function (m, r) { return Math.max(m, Math.hypot(r.re, r.im)); }, 0);
  const tol = POLE_AXIS_REL_TOL * Math.max(rho, Number.MIN_VALUE);
  let verdict = 'stable';
  roots.forEach(function (r) {
    if (r.re > tol) { r.status = 'unstable'; verdict = 'unstable'; }
    else if (r.re >= -tol) { r.status = 'marginal'; if (verdict === 'stable') verdict = 'marginal'; }
    else r.status = 'stable';
  });
  roots.sort(function (a, b) { return b.re - a.re || Math.abs(b.im) - Math.abs(a.im); });
  return { poles: roots, verdict: verdict, rho: rho };
}

/** Reference r at time t; the step is evaluated per interval by the caller so RK4 stages agree. */
function sineInput(input, t) {
  return input.A * Math.sin(input.w * t - input.phiDeg / DEG_PER_RAD);
}

// ── TIME STEP ────────────────────────────────────────────────────────────────────────────────────
/** Step-size rule: dt = min of the terms below, shortened so t_d falls on the grid, then capped; dtFixed (> 0) overrides. */
function chooseStep(cfg, rho, dtFixed) {
  const p = cfg.plant;
  const tauMin = p.order === 1 ? p.tau : 1 / p.wn;
  const terms = [
    { name: 'run length T_end/4000', dt: cfg.Tend / STEPS_PER_RUN },
    { name: 'plant time constant τ_min/50', dt: tauMin / STEPS_PER_TIME_CONSTANT },
    { name: 'derivative filter 1/(50·N)', dt: 1 / (STEPS_PER_FILTER * cfg.ctrl.N) }
  ];
  if (cfg.input.type === 'sine') terms.push({ name: 'sinusoid period T/200', dt: TWO_PI / cfg.input.w / STEPS_PER_PERIOD });
  if (rho > 0) terms.push({ name: 'fastest closed-loop pole 1/(50·|p|)', dt: 1 / (STEPS_PER_FASTEST_POLE * rho) });
  let bind = terms[0];
  terms.forEach(function (t) { if (t.dt < bind.dt) bind = t; });
  const fixed = dtFixed > 0;
  let dt = fixed ? dtFixed : bind.dt;
  const td = cfg.input.type === 'step' ? cfg.input.td : 0;
  // Put the step delay on a grid point: dt = t_d/k for the smallest whole k that keeps dt within the rule.
  if (!fixed && td > 0) dt = td / Math.ceil(td / dt - GRID_FIT_SLACK);
  let n = Math.ceil(cfg.Tend / dt - GRID_FIT_SLACK);
  if (!fixed && td === 0) dt = cfg.Tend / n;       // no delay to place: end the grid exactly at T_end
  const capped = !fixed && n > MAX_STEPS;     // a forced dt (reference runs) is not capped
  if (capped) { n = MAX_STEPS; dt = cfg.Tend / n; }
  // RK4 can only follow the fastest pole when |λ|·dt stays inside its stability region.
  const coarse = rho * dt > Math.min(RK4_REAL_AXIS_LIMIT, RK4_IMAG_AXIS_LIMIT);
  return { dt: dt, n: n, capped: capped, binding: bind.name, coarse: coarse };
}

// ── SIMULATION ───────────────────────────────────────────────────────────────────────────────────
/** State derivatives into out[] for the state (y, v, x_i, x_f) and reference value r (fixed over one RK4 stage). */
function derivatives(m, y, v, xi, xf, r, out) {
  const e = r - y;
  const u = m.Kp * e + m.Ki * xi + m.KdN * (e - xf);
  if (m.order === 1) {
    out[IDX_Y] = (m.K * u - y) / m.tau;
    out[IDX_V] = 0;
  } else {
    out[IDX_Y] = v;
    out[IDX_V] = m.Kwn2 * u - m.twoZetaWn * v - m.wn2 * y;
  }
  out[IDX_I] = e;
  out[IDX_F] = m.filterRate * (e - xf);
}

/** Controller output u from the stored states at one grid point. */
function controlLaw(m, e, xi, xf) {
  return m.Kp * e + m.Ki * xi + m.KdN * (e - xf);
}

/** Run the loop: full-grid arrays y, r, e, u, x_i, x_f and the run facts (step, delay, stop); opts.dtFixed forces dt. */
function simulate(cfg, opts) {
  const o = opts || {};
  const g = effectiveGains(cfg.ctrl);
  const pole = closedLoopPoles(cfg);
  const step = chooseStep(cfg, pole.rho, o.dtFixed);
  const dt = step.dt, n = step.n;
  const p = cfg.plant, inp = cfg.input;
  const m = {
    order: p.order, K: p.K, tau: p.tau,
    twoZetaWn: p.order === 2 ? 2 * p.zeta * p.wn : 0,
    wn2: p.order === 2 ? p.wn * p.wn : 0,
    Kwn2: p.order === 2 ? p.K * p.wn * p.wn : 0,
    Kp: g.Kp, Ki: g.Ki,
    KdN: g.Kd > 0 ? g.Kd * g.N : 0,        // derivative gain on (e − x_f); 0 when D does not act
    filterRate: g.Kd > 0 ? g.N : 0          // x_f is frozen at 0 when D does not act
  };
  const isStep = inp.type === 'step';
  // Delay on the grid (exact unless the cap binds): the step acts from index kd on, so all four RK4 stages agree.
  const kd = isStep ? Math.min(n, Math.round(inp.td / dt)) : 0;
  const tdEff = kd * dt;
  const limit = BLOWUP_FACTOR * Math.max(Math.abs(inp.A), 1);
  const y = new Float64Array(n + 1), xi = new Float64Array(n + 1), xf = new Float64Array(n + 1);
  const r = new Float64Array(n + 1);
  const k1 = new Float64Array(STATE_SIZE), k2 = new Float64Array(STATE_SIZE);
  const k3 = new Float64Array(STATE_SIZE), k4 = new Float64Array(STATE_SIZE);
  const half = dt / 2, sixth = dt / 6;
  let sy = 0, sv = 0, si = 0, sf = 0;     // state: y, dy/dt, x_i, x_f (all start at zero)
  let last = n, stopped = null;
  r[0] = isStep ? (kd === 0 ? inp.A : 0) : sineInput(inp, 0);
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    let r1, r2, r3;
    if (isStep) { r1 = r2 = r3 = i >= kd ? inp.A : 0; }
    else { r1 = sineInput(inp, t); r2 = sineInput(inp, t + half); r3 = sineInput(inp, t + dt); }
    derivatives(m, sy, sv, si, sf, r1, k1);
    derivatives(m, sy + half * k1[0], sv + half * k1[1], si + half * k1[2], sf + half * k1[3], r2, k2);
    derivatives(m, sy + half * k2[0], sv + half * k2[1], si + half * k2[2], sf + half * k2[3], r2, k3);
    derivatives(m, sy + dt * k3[0], sv + dt * k3[1], si + dt * k3[2], sf + dt * k3[3], r3, k4);
    sy += sixth * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    sv += sixth * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    si += sixth * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    sf += sixth * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
    y[i + 1] = sy; xi[i + 1] = si; xf[i + 1] = sf;
    r[i + 1] = isStep ? (i + 1 >= kd ? inp.A : 0) : sineInput(inp, t + dt);
    if (!(Math.abs(sy) <= limit)) {   // also catches NaN
      last = i + 1;
      stopped = pole.verdict === 'unstable' ? 'unstable' : 'numerical';
      break;
    }
  }
  const e = new Float64Array(last + 1), u = new Float64Array(last + 1);
  for (let i = 0; i <= last; i++) { e[i] = r[i] - y[i]; u[i] = controlLaw(m, e[i], xi[i], xf[i]); }
  return {
    dt: dt, n: n, last: last, capped: step.capped, coarse: step.coarse, binding: step.binding,
    kd: kd, tdEff: tdEff, stopped: stopped, tStop: last * dt, limit: limit,
    y: y.subarray(0, last + 1), r: r.subarray(0, last + 1), e: e, u: u,
    xi: xi.subarray(0, last + 1), xf: xf.subarray(0, last + 1),
    gains: g, poles: pole
  };
}

// ── PLOT DECIMATION ──────────────────────────────────────────────────────────────────────────────
/** Indices to plot for one trace: first, last, the step edge, and each bucket's min and max in order. */
function decimate(series, extra) {
  const n = series.length - 1;
  const idx = [0];
  const width = Math.max(1, Math.ceil(n / PLOT_BUCKETS));
  for (let b = 1; b <= n; b += width) {
    const end = Math.min(n, b + width - 1);
    let lo = b, hi = b;
    for (let i = b + 1; i <= end; i++) { if (series[i] < series[lo]) lo = i; if (series[i] > series[hi]) hi = i; }
    if (lo < hi) { idx.push(lo); if (hi !== lo) idx.push(hi); } else { idx.push(hi); if (lo !== hi) idx.push(lo); }
  }
  (extra || []).forEach(function (k) { if (k >= 0 && k <= n) idx.push(k); });
  idx.push(n);
  idx.sort(function (a, b) { return a - b; });
  return idx.filter(function (v, i) { return i === 0 || v !== idx[i - 1]; });
}

// ── STEP METRICS ─────────────────────────────────────────────────────────────────────────────────
/** First time after index k0 that z reaches level (linear interpolation), as time since t_d; or null. */
function firstCrossing(z, k0, level, dt) {
  for (let i = k0 + 1; i < z.length; i++) {
    if (z[i] >= level) {
      const f = (level - z[i - 1]) / (z[i] - z[i - 1]);
      return (i - 1 - k0 + f) * dt;
    }
  }
  return null;
}

/** Step-response metrics measured from t_d on the full grid; status says when they are not defined. */
function stepMetrics(sim, cfg) {
  if (cfg.input.type !== 'step') return { status: 'not-step' };
  if (sim.stopped || sim.poles.verdict === 'unstable') return { status: 'unstable' };
  const A = cfg.input.A;
  const yss = A * closedLoopDC(cfg);
  if (A === 0) return { status: 'zero-step' };
  if (!(Math.abs(yss) > 0)) return { status: 'zero-final' };
  const k0 = sim.kd, dt = sim.dt, N = sim.y.length;
  const z = new Float64Array(N);
  for (let i = 0; i < N; i++) z[i] = sim.y[i] / yss;
  const out = { status: 'ok', yss: yss, A: A };
  const t10 = firstCrossing(z, k0, RISE_LOW, dt), t90 = firstCrossing(z, k0, RISE_HIGH, dt);
  out.rise = (t10 !== null && t90 !== null) ? t90 - t10 : null;
  // Peak: largest normalised value after t_d, refined by a parabola through its neighbours.
  let kp = k0;
  for (let i = k0; i < N; i++) if (z[i] > z[kp]) kp = i;
  if (z[kp] > 1 && kp < N - 1 && kp > k0) {
    const a = z[kp - 1], b = z[kp], c = z[kp + 1];
    const den = a - 2 * b + c;
    const off = den !== 0 ? 0.5 * (a - c) / den : 0;
    out.peakTime = (kp - k0 + off) * dt;
    out.overshoot = 100 * (b - 0.25 * (a - c) * off - 1);
    out.peakState = 'peak';
  } else if (z[kp] > 1) {
    out.peakState = 'end';         // still rising above the final value at T_end
    out.overshoot = 100 * (z[kp] - 1);
  } else {
    out.peakState = 'none';        // no overshoot
    out.overshoot = 0;
  }
  // Settling: last exit from the ±2 % band; settled only if the run ends inside the band.
  const endIn = Math.abs(z[N - 1] - 1) <= SETTLE_BAND;
  out.settled = endIn && !sim.stopped;
  if (out.settled) {
    let j = N - 1;
    while (j > k0 && Math.abs(z[j] - 1) <= SETTLE_BAND) j--;
    const dj = Math.abs(z[j] - 1), dj1 = Math.abs(z[j + 1] - 1);
    const f = dj > dj1 ? (dj - SETTLE_BAND) / (dj - dj1) : 0;
    out.settling = (j - k0 + f) * dt;
    out.ess = sim.e[N - 1];
  }
  return out;
}
