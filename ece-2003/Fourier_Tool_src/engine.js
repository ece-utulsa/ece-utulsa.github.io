/* ═══ ENGINE ═══ the math of the Fourier tool; no page elements here, so it can be tested alone.
   TOC: CONSTANTS · FFT · PERIODIC WAVES · SERIES · FILTER · SINGLE SIGNALS · SPECTRUM · PEAKS · DATA · EQUATIONS
   Conventions. Series, cosine form as in Alexander & Sadiku: v(t) = a0 + Σ An cos(nω0t + φn), An = √(an² + bn²), φn = atan2(−bn, an).
   Two-sided: |cn| = An/2 for n ≠ 0. Transform: X(f) = ∫ x(t) e^(−j2πft) dt, volts in, V/Hz out. Times in s, frequencies in Hz, angles in rad. */
const Engine = (() => {
  /* ═══ CONSTANTS ═══ */
  const PI = Math.PI, TAU = 2 * PI;
  const NMAX = 50;              /* highest harmonic the tool offers */
  const FINE = 1 << 16;         /* samples per period for a wave with no closed form */
  const FINE_EQ = 1 << 12;      /* the same for an equation, light enough to follow a slider */
  const TINY = 1e-9;            /* a line below this fraction of the largest counts as zero */
  const EDGE = 1e-9;            /* s: a sample this close to a jump takes the middle value */
  const GRID = .1;              /* Hz: spacing of the transform's points on a 1 s record, by zero padding */
  const PEAK_SHARE = .05;       /* a peak must reach this share of the largest value */
  const MAX_PARAMS = 4;

  /* ═══ FFT ═══ */
  /** In-place transform of re, im. Length must be a power of 2. inv: the inverse, scaled by 1/N. */
  function fft(re, im, inv) {
    const N = re.length;
    for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= N; len <<= 1) {
      const half = len / 2, wr = new Float64Array(half), wi = new Float64Array(half);
      for (let k = 0; k < half; k++) { const a = (inv ? 1 : -1) * TAU * k / len; wr[k] = Math.cos(a); wi[k] = Math.sin(a); }
      for (let i = 0; i < N; i += len) for (let k = 0; k < half; k++) {
        const p = i + k, q = p + half, xr = re[q] * wr[k] - im[q] * wi[k], xi = re[q] * wi[k] + im[q] * wr[k];
        re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi;
      }
    }
    if (inv) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
  }
  /** Transform of samples x (+ jy) of any length N (Bluestein). Returns bins 0…N−1. */
  function dftAny(x, y) {
    const N = x.length; let M = 1; while (M < 2 * N) M <<= 1;
    const cr = new Float64Array(N), ci = new Float64Array(N), ar = new Float64Array(M), ai = new Float64Array(M), br = new Float64Array(M), bi = new Float64Array(M);
    for (let n = 0; n < N; n++) { const a = PI * ((n * n) % (2 * N)) / N; cr[n] = Math.cos(a); ci[n] = -Math.sin(a); const v = y ? y[n] : 0; ar[n] = x[n] * cr[n] - v * ci[n]; ai[n] = x[n] * ci[n] + v * cr[n]; br[n] = cr[n]; bi[n] = -ci[n]; if (n) { br[M - n] = br[n]; bi[M - n] = bi[n]; } }
    fft(ar, ai); fft(br, bi);
    for (let k = 0; k < M; k++) { const r = ar[k] * br[k] - ai[k] * bi[k]; ai[k] = ar[k] * bi[k] + ai[k] * br[k]; ar[k] = r; }
    fft(ar, ai, true);
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let k = 0; k < N; k++) { re[k] = ar[k] * cr[k] - ai[k] * ci[k]; im[k] = ar[k] * ci[k] + ai[k] * cr[k]; }
    return { re, im };
  }

  /* ═══ PERIODIC WAVES ═══ v(t) with amplitude 1 V; T in s; ab(n) gives [an, bn]; ms is the mean square */
  const frac = x => x - Math.floor(x), odd = n => n % 2 === 1, alt = k => k % 2 ? -1 : 1;
  /** 1 V pulses of duty d that start at t = 0. */
  const pulses = (T, d) => ({
    T, v: t => { const p = frac(t / T); return p < EDGE || p > 1 - EDGE || Math.abs(p - d) < EDGE ? .5 : p < d ? 1 : 0; },
    a0: d, ab: n => [Math.sin(TAU * n * d) / (PI * n), (1 - Math.cos(TAU * n * d)) / (PI * n)], ms: d
  });
  const PERIODIC = {
    square: { T: .2, v: t => { const p = frac(5 * t); return p < EDGE || p > 1 - EDGE || Math.abs(p - .5) < EDGE ? 0 : p < .5 ? 1 : -1; }, a0: 0, ab: n => [0, odd(n) ? 4 / (PI * n) : 0], ms: 1 },
    triangle: { T: .2, v: t => 2 / PI * Math.asin(Math.sin(TAU * 5 * t)), a0: 0, ab: n => [0, odd(n) ? 8 / (PI * n) ** 2 * alt((n - 1) / 2) : 0], ms: 1 / 3 },
    sawtooth: { T: .2, v: t => { const p = frac(5 * t + .5); return p < EDGE || p > 1 - EDGE ? 0 : 2 * p - 1; }, a0: 0, ab: n => [0, 2 / (PI * n) * alt(n + 1)], ms: 1 / 3 },
    pulseTrain: pulses(.2, .25),
    halfRectified: { T: .2, v: t => Math.max(0, Math.sin(TAU * 5 * t)), a0: 1 / PI, ab: n => [odd(n) ? 0 : 2 / (PI * (1 - n * n)), n === 1 ? .5 : 0], ms: .25 },
    fullRectified: { T: .1, v: t => Math.abs(Math.sin(TAU * 5 * t)), a0: 2 / PI, ab: n => [-4 / (PI * (4 * n * n - 1)), 0], ms: .5 },
    sine: { T: .2, v: t => Math.sin(TAU * 5 * t), a0: 0, ab: n => [0, n === 1 ? 1 : 0], ms: .5 },
    cosine: { T: .2, v: t => Math.cos(TAU * 5 * t), a0: 0, ab: n => [n === 1 ? 1 : 0, 0], ms: .5 },
    am: { T: .5, v: t => (1 + .5 * Math.sin(TAU * 2 * t)) * Math.sin(TAU * 20 * t), a0: 0, ab: n => [n === 9 ? .25 : n === 11 ? -.25 : 0, n === 10 ? 1 : 0], ms: .5625 },
    pwm: { T: 1, v: t => frac(5 * t) < .3 + .2 * Math.sin(TAU * t) ? 1 : -1 },
    impulseTrain: pulses(.1, .05)
  };

  /* ═══ SERIES ═══ */
  /** Coefficients of f over 0 ≤ t < T from M midpoint samples (M a power of 2). */
  function numericSeries(f, T, M) {
    const re = new Float64Array(M), im = new Float64Array(M); let ms = 0;
    for (let i = 0; i < M; i++) { const y = f((i + .5) * T / M); re[i] = y; ms += y * y; }
    fft(re, im);
    const at = n => { const a = -PI * n / M, c = Math.cos(a), s = Math.sin(a); return [(re[n] * c - im[n] * s) / M, (re[n] * s + im[n] * c) / M]; };
    return { a0: re[0] / M, ab: n => { const [r, i] = at(n); return [2 * r, -2 * i]; }, ms: ms / M };
  }
  /** Everything the page needs about one wave: {T, f0, v, a0, a[], b[], A[], phi[] (null where the line is zero), rms}. Index 0 of A is a0. */
  function series(w) {
    const src = w.ab ? w : { ...w, ...numericSeries(w.v, w.T, w.eq ? FINE_EQ : FINE) };
    const a = [src.a0], b = [0], A = [src.a0], phi = [null];
    for (let n = 1; n <= NMAX; n++) { const [x, y] = src.ab(n); a.push(x); b.push(y); A.push(Math.hypot(x, y)); }
    const top = Math.max(...A.map(Math.abs)) || 1, floor = top * (w.ab ? TINY : 1e-6);
    if (Math.abs(A[0]) < floor) A[0] = a[0] = 0;
    for (let n = 1; n <= NMAX; n++) { if (A[n] < floor) { A[n] = a[n] = b[n] = 0; phi.push(null); } else { if (Math.abs(a[n]) < floor) a[n] = 0; if (Math.abs(b[n]) < floor) b[n] = 0; let p = Math.atan2(-b[n], a[n]); if (p <= -PI + 1e-12) p = PI; phi.push(p); } }
    return { T: w.T, f0: 1 / w.T, v: w.v, a0: a[0], a, b, A, phi, rms: Math.sqrt(src.ms) };
  }
  /** Sum of the dc term and the first N harmonics at time t. N may be fractional: the last harmonic is then part grown. */
  function sum(S, N, t) {
    let y = S.A[0]; const w = TAU * S.f0 * t, whole = Math.floor(N);
    for (let n = 1; n <= whole; n++) if (S.phi[n] !== null) y += S.A[n] * Math.cos(n * w + S.phi[n]);
    if (N > whole && S.phi[whole + 1] !== null && whole < NMAX) y += (N - whole) * S.A[whole + 1] * Math.cos((whole + 1) * w + S.phi[whole + 1]);
    return y;
  }
  const rmsOf = (S, N) => { let q = S.A[0] ** 2; for (let n = 1; n <= N; n++) q += S.A[n] ** 2 / 2; return Math.sqrt(q); };

  /* ═══ FILTER ═══ RC low-pass, output across C: H = 1/(1 + jωRC) */
  /** The wave after the filter, as another set of coefficients. */
  function filtered(S, R, C) {
    const A = [S.A[0]], phi = [null], H = [{ m: 1, p: 0 }];
    for (let n = 1; n <= NMAX; n++) { const x = TAU * n * S.f0 * R * C, m = 1 / Math.hypot(1, x), p = -Math.atan(x); H.push({ m, p }); A.push(S.A[n] * m); let q = S.phi[n] === null ? null : S.phi[n] + p; if (q !== null && q <= -PI) q += TAU; phi.push(q); }
    return { ...S, A, phi, H };
  }

  /* ═══ SINGLE SIGNALS ═══ x(t) on a 1 s record */
  const box = (t, a, b) => Math.abs(t - a) < EDGE || Math.abs(t - b) < EDGE ? .5 : t > a && t < b ? 1 : 0;
  /** Repeatable noise, −1 to 1, so a redraw never changes the picture. */
  const noise = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 2147483648 - 1; }; };
  const SINGLE = {
    rect: t => box(t, .4, .6),
    trianglePulse: t => Math.max(0, 1 - Math.abs(t - .5) / .1),
    gaussian: t => Math.exp(-50 * (t - .5) ** 2),
    exponential: t => Math.abs(t - .2) < EDGE ? .5 : t > .2 ? Math.exp(-10 * (t - .2)) : 0,
    step: t => Math.abs(t - .5) < EDGE ? .5 : t > .5 ? 1 : 0,
    damped: t => t > .1 ? Math.exp(-5 * (t - .1)) * Math.sin(TAU * 10 * (t - .1)) : 0,
    sinc: t => { const x = 20 * (t - .5); return Math.abs(x) < 1e-6 ? 1 : Math.sin(PI * x) / (PI * x); },
    twoTone: t => (Math.abs(t - .2) < EDGE || Math.abs(t - .8) < EDGE ? .5 : t > .2 && t < .8 ? 1 : 0) * (Math.sin(TAU * 10 * t) + .8 * Math.sin(TAU * 15 * t)),
    chirp: t => Math.sin(TAU * (5 + 30 * t) * t),                             /* f = 5 + 60t: 5 to 65 Hz */
    fmChirp: t => Math.sin(TAU * 20 * t + 10 / 3 * (1 - Math.cos(TAU * 3 * t))),   /* f = 20 + 10 sin(2π3t) */
    noiseBurst: null                                                         /* filled sample by sample */
  };
  const WINDOWS = {
    rectangular: () => 1, hamming: u => .54 - .46 * Math.cos(TAU * u), hanning: u => .5 - .5 * Math.cos(TAU * u), blackman: u => .42 - .5 * Math.cos(TAU * u) + .08 * Math.cos(2 * TAU * u)
  };
  /** Samples of a signal from t0 for `len` s at fs, with the window already applied. */
  function sample(f, t0, len, fs, win) {
    const N = Math.max(8, Math.round(fs * len)), x = new Float64Array(N), W = WINDOWS[win || 'rectangular'];
    const rnd = f === null ? noise(7) : null;
    for (let i = 0; i < N; i++) { const t = t0 + i / fs, y = rnd ? (r => t < .3 || t > .7 ? 0 : r)(rnd()) : f(t); x[i] = (Number.isFinite(y) ? y : 0) * W(i / (N - 1)); }
    return x;
  }

  /* ═══ SPECTRUM ═══ */
  /** X(f) at closely spaced frequencies from 0 to fs/2, for a record that starts at t0. */
  function transform(x, fs, t0 = 0) {
    const M = 2 * Math.ceil(x.length * Math.max(2, Math.ceil(fs / (GRID * x.length) - 1e-9)) / 2), long = new Float64Array(M); long.set(x);
    const { re, im } = dftAny(long), K = M / 2 + 1, df = fs / M, mag = new Float64Array(K), ph = new Float64Array(K);
    for (let k = 0; k < K; k++) { mag[k] = Math.hypot(re[k], im[k]) / fs; const p = Math.atan2(im[k], re[k]) - TAU * k * df * t0; ph[k] = Math.atan2(Math.sin(p), Math.cos(p)); }
    return { df, mag, ph, re, im, M, N: x.length, fs };
  }
  /** The record rebuilt from |f| ≤ B only. */
  function bandLimit(X, B) {
    const M = X.M, re = X.re.slice(), im = X.im.map(v => -v), last = Math.floor(B / X.df + 1e-9);
    for (let k = last + 1; k < M - last; k++) re[k] = im[k] = 0;
    return dftAny(re, im).re.slice(0, X.N).map(v => v / M);      /* inverse, by the conjugate */
  }
  /** Frequency that holds `share` of the energy between 0 and fs/2. */
  function reach(X, share) { let all = 0, q = 0; for (const m of X.mag) all += m * m; for (let k = 0; k < X.mag.length; k++) { q += X.mag[k] ** 2; if (q >= share * all) return k * X.df; } return X.fs / 2; }

  /** Energy of the signal over the record, in V²·s. A jump counts half from each side, which the samples alone get slightly low. */
  function energy(f, x, t0, fs, win) {
    let q = 0; const W = WINDOWS[win || 'rectangular'], N = x.length, e = 10 * EDGE;
    if (f === null) for (const v of x) q += v * v;
    else for (let i = 0; i < N; i++) { const t = t0 + i / fs, w = W(i / (N - 1)), a = f(Math.max(t0, t - e)) * w, b = f(t + e) * w; q += Number.isFinite(a + b) ? (a * a + b * b) / 2 : x[i] * x[i]; }
    return q / fs;
  }
  /** Energy at |f| ≤ B, by the trapezoid rule on the spectrum. */
  function energyTo(X, B) { const last = Math.min(X.mag.length - 1, Math.floor(B / X.df + 1e-9)); let q = 0; for (let k = 0; k <= last; k++) q += X.mag[k] ** 2 * (k && k < last ? 2 : 1); return q * X.df; }

  /* ═══ PEAKS ═══ */
  /** The peak near bin k read between the bins: {f, m, p}, from the samples x of a record that starts at t0. */
  function peakAt(X, x, k, t0 = 0) {
    let d = 0; if (k) { const a = X.mag[k - 1], b = X.mag[k], c = X.mag[k + 1], q = a - 2 * b + c; if (q < 0) d = (a - c) / (2 * q); }
    const f = (k + d) * X.df; let re = 0, im = 0; for (let i = 0; i < x.length; i++) { const w = TAU * f * (t0 + i / X.fs); re += x[i] * Math.cos(w); im -= x[i] * Math.sin(w); }
    return { f, m: Math.hypot(re, im) / X.fs, p: Math.atan2(im, re) };
  }
  /** Up to `most` local maxima of mag, largest first, each {k, m}. The end at f = 0 counts. */
  function peaks(mag, most) {
    let top = 0; for (const m of mag) top = Math.max(top, m);
    const out = [];
    for (let k = 0; k < mag.length - 1; k++) if (mag[k] >= PEAK_SHARE * top && mag[k] > 0 && (k === 0 || mag[k] > mag[k - 1]) && mag[k] >= mag[k + 1]) out.push({ k, m: mag[k] });
    return out.sort((p, q) => q.m - p.m).slice(0, most);
  }

  /* ═══ DATA ═══ */
  /** One-sided amplitude lines of evenly spaced samples: a 1 V sine reads 1, a 1 V dc level reads 1. */
  function lines(x, dt) {
    const N = x.length, D = dftAny(x), K = Math.floor(N / 2) + 1, mag = new Float64Array(K), ph = new Float64Array(K);
    for (let k = 0; k < K; k++) { const once = k === 0 || 2 * k === N; mag[k] = Math.hypot(D.re[k], D.im[k]) / N * (once ? 1 : 2); ph[k] = Math.atan2(D.im[k], D.re[k]); }
    return { df: 1 / (N * dt), mag, ph };
  }
  /** Rows of a pasted or opened table. Splits on comma, semicolon or tab; quotes allowed. */
  function table(text) {
    const rows = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter(r => r.trim() !== '');
    if (!rows.length) return { cols: [], rows: [] };
    const sep = ['\t', ';', ','].find(c => rows[0].includes(c)) || ',';
    const cut = r => { const out = []; let cell = '', q = false; for (let i = 0; i < r.length; i++) { const c = r[i]; if (q) { if (c === '"' && r[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; } else if (c === '"') q = true; else if (c === sep) { out.push(cell.trim()); cell = ''; } else cell += c; } out.push(cell.trim()); return out; };
    const all = rows.map(cut), head = all[0].some(c => c !== '' && !Number.isFinite(Number(c)));
    return { cols: head ? all[0].map((c, i) => c || 'Column ' + (i + 1)) : all[0].map((_, i) => 'Column ' + (i + 1)), rows: head ? all.slice(1) : all };
  }
  /** Time and value columns as numbers, with what had to be left out. */
  function columns(tb, ti, vi) {
    const t = [], x = []; let skipped = 0;
    for (const r of tb.rows) { const a = r[ti] === '' || r[ti] == null ? NaN : Number(r[ti]), b = r[vi] === '' || r[vi] == null ? NaN : Number(r[vi]); if (Number.isFinite(a) && Number.isFinite(b)) { t.push(a); x.push(b); } else skipped++; }
    const n = t.length, dt = n > 1 ? (t[n - 1] - t[0]) / (n - 1) : 0; let worst = 0;
    for (let i = 1; i < n; i++) worst = Math.max(worst, Math.abs(t[i] - t[i - 1] - dt));
    return { t, x, dt, skipped, uneven: dt > 0 ? worst / dt : 0 };
  }

  /* ═══ EQUATIONS ═══ a small reader for typed equations; it never runs typed text as code */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs, sign: Math.sign, floor: Math.floor, ceil: Math.ceil, round: Math.round, u: x => x < 0 ? 0 : 1, min: Math.min, max: Math.max, mod: (a, b) => a - b * Math.floor(a / b), atan2: Math.atan2 };
  const TWO = new Set(['min', 'max', 'mod', 'atan2']), CONST = { pi: PI, 'π': PI, e: Math.E };
  /** {ok, run(scope), params[]} or {ok: false, why}. known: names that are not sliders, such as t and T. */
  function equation(text, known) {
    const src = text.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/'), tok = [];
    const re = /\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)|([A-Za-zπ][A-Za-z_0-9]*)|(<=|>=|==|[-+*/^(),<>?:]))/y;
    const fail = why => { throw { why }; };
    try {
      while (re.lastIndex < src.length) { if (/^\s*$/.test(src.slice(re.lastIndex))) break; const at = re.lastIndex, m = re.exec(src); if (!m) fail('I can’t read “' + src.slice(at).trim()[0] + '”.'); tok.push(m[1] !== undefined ? { n: Number(m[1]) } : m[2] ? { id: m[2] } : { op: m[3] }); }
      if (!tok.length) fail('Type an equation in t.');
      let i = 0; const params = new Set(), peek = o => tok[i] && tok[i].op === o, eat = o => peek(o) && ++i, need = o => { if (!eat(o)) fail(o === ')' ? 'A closing bracket is missing.' : 'I expected “' + o + '”.'); };
      const tern = () => { const c = comp(); if (!eat('?')) return c; const a = tern(); need(':'); const b = tern(); return s => c(s) ? a(s) : b(s); };
      const comp = () => { let a = add(); for (;;) { const o = tok[i] && tok[i].op; if (!['<', '>', '<=', '>=', '=='].includes(o)) return a; i++; const l = a, r = add(); a = o === '<' ? s => +(l(s) < r(s)) : o === '>' ? s => +(l(s) > r(s)) : o === '<=' ? s => +(l(s) <= r(s)) : o === '>=' ? s => +(l(s) >= r(s)) : s => +(l(s) === r(s)); } };
      const add = () => { let a = mul(); for (;;) { const l = a; if (eat('+')) { const r = mul(); a = s => l(s) + r(s); } else if (eat('-')) { const r = mul(); a = s => l(s) - r(s); } else return a; } };
      const mul = () => { let a = un(); for (;;) { const l = a, k = tok[i]; if (eat('*')) { const r = un(); a = s => l(s) * r(s); } else if (eat('/')) { const r = un(); a = s => l(s) / r(s); } else if (k && (k.id || k.n !== undefined || k.op === '(')) { const r = pow(); a = s => l(s) * r(s); } else return a; } };
      const un = () => { if (eat('-')) { const a = un(); return s => -a(s); } if (eat('+')) return un(); return pow(); };
      const pow = () => { const a = atom(); if (!eat('^')) return a; const b = un(); return s => a(s) ** b(s); };
      const atom = () => {
        const k = tok[i++]; if (!k) fail('The equation stops too soon.');
        if (k.n !== undefined) return () => k.n;
        if (k.op === '(') { const a = tern(); need(')'); return a; }
        if (!k.id) fail('“' + k.op + '” has nothing before it.');
        if (Object.hasOwn(FN, k.id) && peek('(')) { i++; const f = FN[k.id], a = tern(); if (TWO.has(k.id)) { if (!eat(',')) fail(k.id + ' needs two values, as in ' + k.id + '(t, 1).'); const b = tern(); need(')'); return s => f(a(s), b(s)); } need(')'); return s => f(a(s)); }
        if (Object.hasOwn(FN, k.id) && k.id !== 'u') fail(k.id + ' needs brackets, as in ' + k.id + '(t).');
        if (Object.hasOwn(CONST, k.id)) { const c = CONST[k.id]; return () => c; }
        if (peek('(') && !known.includes(k.id) && k.id.length > 1) fail('I don’t know the function “' + k.id + '”.');
        if (!known.includes(k.id)) params.add(k.id);
        const id = k.id; return s => s[id];
      };
      const run = tern(); if (i < tok.length) fail(peek(')') ? 'There is a closing bracket too many.' : 'I can’t read the part after the end of the equation.');
      const list = [...params]; if (list.length > MAX_PARAMS) fail('At most ' + MAX_PARAMS + ' sliders. This has ' + list.length + ': ' + list.join(', ') + '.');
      return { ok: true, params: list, run };
    } catch (x) { if (x && x.why) return { ok: false, why: x.why, params: [] }; throw x; }
  }
  /** Turns an equation into f(t). A single gap such as sin(t)/t at 0 takes the value beside it. */
  function toFunction(eq, scope) {
    const s = { ...scope }, at = t => { s.t = t; return eq.run(s); };
    return t => { const y = at(t); if (Number.isFinite(y)) return y; const d = 1e-7, l = at(t - d), u = at(t + d); return Math.abs(l) < 1e6 && Math.abs(u) < 1e6 ? (l + u) / 2 : NaN; };
  }

  return { PI, TAU, NMAX, PERIODIC, SINGLE, WINDOWS, MAX_PARAMS, fft, dftAny, series, sum, rmsOf, filtered, sample, transform, bandLimit, reach, energy, energyTo, peaks, peakAt, lines, table, columns, equation, toFunction, noise };
})();
if (typeof module !== 'undefined') module.exports = Engine;
