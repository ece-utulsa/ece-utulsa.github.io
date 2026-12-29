/* ═══ APP ═══ the page: state, drawing, controls.
   TOC: NAMES · TEXT · STATE · EQUATION BOX · SERIES PICTURES · SERIES LINES · SERIES TEXT · BUILDING · PULSE PAGE · DATA PAGE · COPY, SAVE, LISTEN · GALLERY · CONTROLS · START
   Every change draws once. Only Draw.motion moves, and it stops by itself. */
{
  const { h, s } = Draw, { PI, TAU, NMAX } = Engine, { num, frame, curve, dense, stem } = Plot, el = id => document.getElementById(id);
  const CAP = 1e-6;            /* F: the filter's capacitor, 1 µF */
  const GUARD = .9, GUARD_SHARE = .01;   /* warn when more than 1% of the energy lies in the top tenth of the band */
  const UNEVEN = .01;          /* time steps that differ by more than 1% are reported */
  const SPEEDUP = 20, TONE = 220, PLAY_S = 2;   /* sound: pulses 20 times faster; periodic waves at 220 Hz; 2 s long */

  /* ═══ NAMES ═══ key, button, caption, formula lines (rich text: *x* italic, _{…} below, ^{…} above) */
  const WAVES = [
    ['square', 'Square', 'Odd harmonics only, because the second half of each period is the first half upside down. The jumps make them fall as 1/n, and leave a peak of about 9% of the jump however many you add.', ['*a*_0 = 0 and *a*_n = 0', '*b*_n = 4/(nπ) for odd n, 0 for even n']],
    ['triangle', 'Triangle', 'Odd harmonics only, because the second half of each period is the first half upside down. With no jump to build they fall as 1/n², so a few are enough.', ['*a*_0 = 0 and *a*_n = 0', '*b*_n = ±8/(nπ)² for odd n, signs alternating from +; 0 for even n']],
    ['sawtooth', 'Sawtooth', 'Every harmonic is present. They fall as 1/n, as in any wave with a jump.', ['*a*_0 = 0 and *a*_n = 0', '*b*_n = ±2/(nπ), signs alternating from +']],
    ['halfRectified', 'Half-wave rectified', 'What a single diode leaves of a 5 Hz sine: a dc level of 1/π, the 5 Hz itself, and even harmonics.', ['*a*_0 = 1/π', '*b*_1 = 1/2, all other *b*_n = 0', '*a*_n = −2/(π(n² − 1)) for even n ≥ 2']],
    ['fullRectified', 'Full-wave rectified', 'What a diode bridge leaves of a 5 Hz sine. The wave now repeats at 10 Hz, and the dc level is 2/π.', ['*a*_0 = 2/π', '*a*_n = −4/(π(4n² − 1)), with the fundamental at 10 Hz', '*b*_n = 0']],
    ['pulseTrain', 'Pulse train, 25%', '1 V for a quarter of each period, then 0. Every fourth harmonic is missing.', ['*a*_0 = 1/4', '*a*_n = sin(nπ/2)/(nπ)', '*b*_n = (1 − cos(nπ/2))/(nπ)']],
    ['sine', 'Sine', 'One line. A pure sine is its own Fourier series.', ['*b*_1 = 1, everything else 0']],
    ['cosine', 'Cosine', 'The same single line as the sine. Only the phase is different.', ['*a*_1 = 1, everything else 0']],
    ['am', 'AM signal', 'A 20 Hz sine, the carrier, whose size goes from 0.5 V to 1.5 V and back twice a second. Three lines: the carrier at 20 Hz and a sideband on each side, at 18 and 22 Hz. They are harmonics 9, 10 and 11 of 2 Hz.', ['*b*_{10} = 1 (the carrier)', '*a*_9 = 1/4 and *a*_{11} = −1/4 (the sidebands)']],
    ['pwm', 'PWM signal', 'A switch between 1 V and −1 V, five times a second, whose on time swings between 10% and 50% once a second. A low-pass filter would keep the slow 1 Hz wave and take out the switching, as a motor does. The pattern repeats every 1 s, so the lines are 1 Hz apart.', ['No short formula: found from samples over one period.']],
    ['impulseTrain', 'Narrow pulses', '5 ms pulses every 0.1 s. The narrower the pulse, the more nearly equal the harmonics.', ['*a*_0 = 1/20', '*a*_n = sin(nπ/10)/(nπ)', '*b*_n = (1 − cos(nπ/10))/(nπ)']],
    ['equation', 'Your own equation', 'Type one period. The tool repeats it.', ['Found from samples over one period.']]
  ];
  const PULSES = [
    ['rect', 'Rectangular pulse', '1 V for 0.2 s, centered at 0.5 s. Its spectrum has the shape sin(u)/u with u = 0.2πf, called a sinc. It is tallest at 0 Hz and zero at 5 Hz, 10 Hz and every 1/0.2 s = 5 Hz after that.'],
    ['trianglePulse', 'Triangle pulse', '0.2 s wide at the base. With no jumps, the spectrum dies out faster than the rectangle’s.'],
    ['gaussian', 'Gaussian pulse', 'A smooth pulse with a smooth spectrum: the transform of a Gaussian is a Gaussian.'],
    ['exponential', 'RC discharge', 'A jump at 0.2 s, then a decay with a time constant of 0.1 s. |X(f)|² is down to half at 1/(2π × 0.1 s) = 1.6 Hz.'],
    ['damped', 'Ringing decay', 'A 10 Hz oscillation dying with a time constant of 0.2 s. The hump at 10 Hz is wide because the ringing is short.'],
    ['step', 'Step', '0 until 0.5 s, then 1 V. The record ends at 1 s, so this is the spectrum of a 0.5 s pulse. An ideal step goes on for ever.'],
    ['sinc', 'Sinc', 'The shape sin(u)/u again, this time in time. Its spectrum is nearly flat up to 10 Hz and nearly zero above. The ripple comes from cutting it off at 0 and 1 s.'],
    ['twoTone', 'Two tones', 'A 1 V tone at 10 Hz and a 0.8 V tone at 15 Hz, together for 0.6 s. Each gives a hump about 1/0.6 s = 1.7 Hz wide. Keeping up to 12 Hz leaves mostly the first.'],
    ['chirp', 'Chirp', 'A sine whose frequency climbs from 5 to 65 Hz in one second, so its energy is spread over that range.'],
    ['fmChirp', 'FM signal', 'A 20 Hz sine whose frequency swings between 10 and 30 Hz, three times a second.'],
    ['noiseBurst', 'Noise burst', 'Random values for 0.4 s. The energy is spread over every frequency the samples can hold.'],
    ['equation', 'Your own equation', 'Your equation, over the time span you set.']
  ];
  const SAMPLES = [
    ['Sine', i => Math.sin(TAU * 5 * i * .01), '1 V at 5 Hz for 5 s. That is 25 whole cycles, so it is one line of height 1.'],
    ['Chirp', i => { const t = i * .01; return Math.sin(TAU * (5 * t + 4 * t * t)); }, 'The frequency climbs from 5 to 45 Hz. It never stays at one, so no line is tall.'],
    ['Noisy sine', (i, r) => Math.sin(TAU * 10 * i * .01) + .4 * r(), 'A 1 V, 10 Hz sine with noise of up to 0.4 V on it. The line at 10 Hz still stands far above the rest.'],
    ['White noise', (i, r) => r(), 'Random values. No frequency stands out.'], ['Damped', i => Math.exp(-2 * i * .01) * Math.sin(TAU * 10 * i * .01), 'A 10 Hz ringing that dies with a time constant of 0.5 s. The line widens into a hump. Its height is far below the starting 1 V, because the ringing lasts for only part of the record.']
  ];
  const WIN = [['rectangular', 'None (rectangular)'], ['hamming', 'Hamming'], ['hanning', 'Hann'], ['blackman', 'Blackman']];

  const WINTEXT = { rectangular: 'Leave it at None if the signal starts and ends at zero, or fits whole cycles into the record. Otherwise try Hann first.', hamming: 'Much like Hann, but the spread close to a peak is lower.', hanning: 'For a signal cut off at the ends. Less of it spreads to other frequencies, but every peak gets wider.', blackman: 'Spreads even less than Hann, with peaks wider still.' };

  /* ═══ TEXT ═══ */
  /** Rich text to page elements: *v* italic, _x or _{xx} below the line, ^{x} above it. */
  const rich = t => [...t.matchAll(/\*(.+?)\*|_\{(.+?)\}|_(\w)|\^\{(.+?)\}|([^*_^]+)/g)].map(m => m[1] ? h('i', { class: 'v' }, m[1]) : m[2] || m[3] ? h('sub', {}, m[2] || m[3]) : m[4] ? h('sup', {}, m[4]) : m[5]);
  const deg = p => { let d = Math.round(p * 1800 / PI) / 10; if (d === -180) d = 180; return num(d === 0 ? 0 : d, 5) + '°'; };
  const pct = x => x > .9995 && x < 1 ? 'over 99.9%' : num(100 * x, 3) + '%';
  const fillTable = (t, head, rows) => t.replaceChildren(h('thead', {}, h('tr', {}, head.map(x => h('th', {}, rich(x))))), h('tbody', {}, rows.map(r => h('tr', {}, r.map(x => h('td', {}, x))))));
  const press = (box, v, key = 'v') => { for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset[key] === v)); };

  /* ═══ STATE ═══ */
  const st = { tab: 'series', wave: 'square', N: 10, form: 'one', pow: false, periods: 2, pic: 'wave', r: 50, turn: 0, at: null,
    sig: 'rect', B: 15, fs: 2000, win: 'rectangular', zoom: 50, pForm: 'one', pPow: false, pAt: null, dWin: 'rectangular', dAt: null, dark: false };
  let S = null, OUT = null, X = null, rec = null, D = null, files = [], cur = null, specF = null, pF = null, dF = null, moving = false;
  const ohms = () => Number((1e3 * 10 ** (st.r / 50)).toPrecision(2));

  /* ═══ EQUATION BOX ═══ one for each page; calls change() with {f, ok} after every edit */
  function equationBox(host, o) {
    const val = {}, lim = {}; let eq = null;
    const inp = h('input', { id: o.id, value: o.start, autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', 'aria-describedby': o.id + 'r', oninput: () => read() });
    const say = h('div', { id: o.id + 'r', class: 'read', 'aria-live': 'polite' }), pars = h('div');
    const put = t => { const a = inp.selectionStart, b = inp.selectionEnd; inp.value = inp.value.slice(0, a) + t + inp.value.slice(b); const p = a + t.length - (t.endsWith('()') ? 1 : 0); inp.focus(); inp.setSelectionRange(p, p); read(); };
    const spans = o.spans.map(([k, label, v]) => h('div', {}, h('label', { class: 'lab', for: o.id + k }, rich(label)), h('input', { id: o.id + k, value: String(v), inputmode: 'decimal', oninput: () => read() })));
    host.append(h('div', { class: 'eqbox' }, h('label', { class: 'lab', for: o.id, style: 'display:block;margin-top:0' }, rich(o.label)), inp, say,
      h('div', { class: 'pick' }, ['sin()', 'cos()', 'exp()', 'sqrt()', 'abs()', 'ln()', 'u()', 'pi', 't', '^', '(', ')'].map(t => h('button', { onclick: () => put(t), 'aria-label': 'Insert ' + t }, t))),
      h('div', { class: 'lab' }, 'Start from'), h('div', { class: 'pick' }, o.templates.map(([n, t]) => h('button', { onclick: () => { inp.value = t; read(); } }, n))),
      h('div', { class: 'cols' }, spans), pars));
    const guess = p => /^f/.test(p) ? 5 : /^phi/.test(p) ? 0 : p === 'a' || p === 'k' ? 10 : 1;
    const range = p => /^phi/.test(p) ? [-3.1416, 3.1416] : /^f/.test(p) || p === 'a' || p === 'k' ? [0, 50] : [0, 10];
    function sliders() {
      pars.replaceChildren(...eq.params.map(p => {
        const out = h('span', {}, num(val[p])), sl = h('input', { type: 'range', min: lim[p][0], max: lim[p][1], step: 'any', 'aria-label': p, oninput: e => { val[p] = Number(e.target.value); out.textContent = num(val[p]); send(); } });
        sl.value = val[p];
        const edge = (i, name) => h('input', { value: String(lim[p][i]), 'aria-label': name + ' ' + p, inputmode: 'decimal', onchange: e => { const v = Number(e.target.value.replace('−', '-')); if (e.target.value.trim() !== '' && Number.isFinite(v) && (i ? v > lim[p][0] : v < lim[p][1])) { lim[p][i] = v; sl[i ? 'max' : 'min'] = v; val[p] = Math.min(lim[p][1], Math.max(lim[p][0], val[p])); sl.value = val[p]; out.textContent = num(val[p]); send(); } else e.target.value = String(lim[p][i]); } });
        return h('div', { class: 'par' }, h('b', {}, p + ' = ', out), edge(0, 'Smallest'), sl, edge(1, 'Largest'));
      }));
    }
    function send() {
      const span = {}; let bad = eq.ok ? '' : eq.why;
      for (const [k] of o.spans) { const f = el(o.id + k), v = Number(f.value.replace('−', '-')); span[k] = f.value.trim() === '' ? NaN : v; }
      if (!bad) bad = o.check(span);
      let f = null;
      if (!bad) { f = Engine.toFunction(eq, { ...val, ...span }); const lo = span.T ? 0 : span.t0, hi = span.T || span.t1; for (let i = 0; i <= 800; i++) if (!Number.isFinite(f(lo + i * (hi - lo) / 800))) { bad = 'The equation has no finite value near t = ' + num(lo + i * (hi - lo) / 800, 3) + ' s.'; break; } }
      inp.setAttribute('aria-invalid', String(!!bad)); say.className = 'read' + (bad ? ' bad' : '');
      say.textContent = bad || (eq.params.length ? 'Sliders: ' + eq.params.join(', ') : 'Read. No sliders in this one.');
      o.change(bad ? null : { f, ...span });
    }
    function read() { eq = Engine.equation(inp.value, ['t', 'T']); for (const p of eq.params) if (!(p in val)) { val[p] = guess(p); lim[p] = range(p); } sliders(); send(); }
    return { read };
  }
  let sOwn = null, pOwn = null;
  const sEq = equationBox(el('sEq'), { id: 'seqn', label: '*v*(*t*) for one period, in volts', start: 'A*exp(-k*t)', spans: [['T', 'Period *T* (s)', 0.2]],
    templates: [['Decay', 'A*exp(-k*t)'], ['Ramp', 'A*t/T'], ['Sine', 'A*sin(2*pi*f*t + phi)'], ['Two sines', 'A*sin(2*pi*f1*t) + B*sin(2*pi*f2*t)'], ['Damped', 'A*exp(-a*t)*sin(2*pi*f*t)'], ['Pulse', 'A*(t < 0.05 ? 1 : 0)']],
    check: q => q.T > 0 ? '' : 'The period must be more than 0.', change: r => { sOwn = r; if (st.wave === 'equation') loadWave(); } });
  const pEq = equationBox(el('pEq'), { id: 'peqn', label: '*x*(*t*) in volts', start: 'A*exp(-a*t)*sin(2*pi*f*t)', spans: [['t0', 'From *t* = (s)', 0], ['t1', 'to *t* = (s)', 1]],
    templates: [['Damped', 'A*exp(-a*t)*sin(2*pi*f*t)'], ['Decay', 'A*u(t)*exp(-a*t)'], ['Pulse', 'A*(u(t - 0.2) - u(t - 0.5))'], ['Two sines', 'A*sin(2*pi*f1*t) + B*sin(2*pi*f2*t)'], ['Sine', 'A*sin(2*pi*f*t + phi)']],
    check: q => !(q.t1 > q.t0) ? 'The end must come after the start.' : q.t1 - q.t0 > 10 ? 'Keep the span to 10 s or less.' : '', change: r => { pOwn = r; if (st.sig === 'equation') loadPulse(); } });

  /* ═══ SERIES PICTURES ═══ */
  /** Loads the chosen wave and works out its coefficients. */
  function loadWave() {
    let w = Engine.PERIODIC[st.wave];
    if (st.wave === 'equation') w = sOwn ? { T: sOwn.T, v: t => { const r = t / sOwn.T; return sOwn.f((r - Math.floor(r)) * sOwn.T); }, eq: true } : null;
    S = w ? Engine.series(w) : null; st.at = null; drawSeries();
  }
  const yRange = (lo, hi) => { const m = (hi - lo || 1) * .06; return [lo < 0 ? lo - m : 0, hi > 0 ? hi + m : 0]; };
  let span = null;     /* fixed vertical range while harmonics are added, so the axis holds still */
  /** Range that fits the wave and every partial sum on the way to N. */
  function sumRange(Q, N) {
    let lo = 0, hi = 0;
    for (let i = 0; i <= 400; i++) { const t = i / 400 * S.T, y = S.v(t + S.T * 1e-7); lo = Math.min(lo, y); hi = Math.max(hi, y); let q = Q.A[0]; const w = TAU * Q.f0 * t; for (let n = 1; n <= N; n++) { if (Q.phi[n] !== null) q += Q.A[n] * Math.cos(n * w + Q.phi[n]); lo = Math.min(lo, q); hi = Math.max(hi, q); } }
    return yRange(lo, hi);
  }
  function drawTime(N) {
    const svg = el('sTime'), W = svg.clientWidth || 700;
    if (!S) { svg.replaceChildren(); return; }
    if (st.pic === 'arrows') return drawArrows(N);
    const Q = st.pic === 'rc' ? OUT : S, len = st.periods * S.T, n = Math.min(4000, Math.max(800, Math.round(st.periods * 400)));
    const F = frame(svg, { H: 270, W, x: [0, len], y: span, xl: 'Time, s', yl: st.pic === 'rc' ? 'Voltage, V' : 'v(t), V' }), i = Array.from({ length: n + 1 }, (_, k) => k / n * len);
    curve(F, i, i.map(S.v), 'blue', 5); curve(F, i, i.map(t => Engine.sum(Q, N, t)), 'orange', 4);
  }
  /** Arrows tip to tail at one instant, real axis up, with the trace they draw. */
  let chain = null;
  function drawArrows(N) {
    const svg = el('sTime'), W = Math.max(260, svg.clientWidth || 700), pw = Math.min(W * .46, 340), whole = Math.floor(N), t = st.turn * S.T;
    if (!chain || chain.S !== S || chain.N !== whole) {
      let up = .001, side = .001;
      for (let i = 0; i < 240; i++) { let x = 0, y = S.A[0]; up = Math.max(up, Math.abs(y)); for (let n = 1; n <= whole; n++) if (S.phi[n] !== null) { const a = n * TAU * i / 240 + S.phi[n]; y += S.A[n] * Math.cos(a); x += S.A[n] * Math.sin(a); up = Math.max(up, Math.abs(y)); side = Math.max(side, Math.abs(x)); } }
      chain = { S, N: whole, up, side };
    }
    const T = 34, k = Math.min(130 / (chain.up * 1.08), (pw - 20) / 2 / (chain.side * 1.05)), half = Math.max(60, k * chain.up * 1.08), H = 2 * half + T + 46, B = H - 46, ym = half / k;
    const F = frame(svg, { H, W, L: pw + 66, x: [0, S.T], y: [-ym, ym], xl: 'Time, s', yl: '', xt: Plot.ticks(0, S.T, W < 560 ? 2 : 5) }), cx = pw / 2 + 4, cy = F.Y(0);
    s('path', { d: `M8 ${cy}H${pw}M${cx} ${B + 8}V${T - 14}`, class: 'axis' }, svg); s('path', { d: `M${cx - 8} ${T - 12}L${cx} ${T - 28}L${cx + 8} ${T - 12}Z`, class: 'f-ink' }, svg);
    s('text', { x: cx + 12, y: T - 14, 'font-size': 15, 'font-weight': 700 }, svg, 'real axis'); s('text', { x: F.L + 8, y: T - 14, 'font-size': 15, 'font-weight': 700 }, svg, 'v(t), V');
    let x = cx, y = cy;
    const arrow = (dx, dy, w) => { const L = Math.hypot(dx, dy); if (L < .6) return; const ux = dx / L, uy = dy / L, hl = Math.min(3 * w, L * .6), hw = hl * .55, ex = x + dx, ey = y + dy; s('path', { d: `M${x.toFixed(1)} ${y.toFixed(1)}L${(ex - ux * hl).toFixed(1)} ${(ey - uy * hl).toFixed(1)}`, class: 's-blue', 'stroke-width': w }, svg); s('path', { d: `M${ex} ${ey}L${ex - ux * hl - uy * hw} ${ey - uy * hl + ux * hw}L${ex - ux * hl + uy * hw} ${ey - uy * hl - ux * hw}Z`, class: 'f-blue' }, svg); x = ex; y = ey; };
    const big = Math.max(...S.A.slice(1, whole + 1).map(Math.abs), 0);
    arrow(0, -S.A[0] * k, 6);
    for (let n = 1; n <= whole; n++) if (S.phi[n] !== null) { const a = n * TAU * st.turn + S.phi[n]; arrow(-S.A[n] * k * Math.sin(a), -S.A[n] * k * Math.cos(a), 2.6 + 3.4 * S.A[n] / big); }
    const m = 500, i = Array.from({ length: m + 1 }, (_, q) => q / m * S.T).filter(q => q <= t + 1e-12); if (i[i.length - 1] < t) i.push(t);
    svg.prepend(s('path', { d: `M${x} ${y}H${F.X(t)}`, class: 's-orange', 'stroke-width': 4, 'stroke-dasharray': '9 6' }));
    if (i.length > 1) curve(F, i, i.map(q => Engine.sum(S, whole, q)), 'orange', 5);
    s('circle', { cx: F.X(t), cy: y, r: 7, class: 'f-orange' }, svg); s('circle', { cx: x, cy: y, r: 6, class: 'f-orange' }, svg);
  }
  function drawRC() {
    const g = el('rcSvg'); g.setAttribute('viewBox', '0 0 250 120'); g.replaceChildren();
    s('path', { d: 'M20 26H75l5 -10l10 20l10 -20l10 20l10 -20l10 20l5 -10H225M180 26V58M160 58H200M160 68H200M180 68V104M20 104H225', class: 'wire' }, g);
    for (const [x, y] of [[20, 26], [20, 104], [225, 26], [225, 104]]) s('circle', { cx: x, cy: y, r: 4, class: 'wire', style: 'fill:var(--bg)' }, g);
    for (const y of [26, 104]) s('circle', { cx: 180, cy: y, r: 3.5, class: 'f-ink' }, g);
    const T = (x, y, a, b, c = '') => Draw.sText(g, { x, y, 'font-size': 17, 'text-anchor': 'middle', class: c }, a, b);
    T(105, 56, 'R', ''); T(146, 69, 'C', ''); T(20, 70, 'v', 'in', 'f-blue'); T(224, 70, 'v', 'out', 'f-orange');
    s('text', { x: 20, y: 48, 'font-size': 15, 'text-anchor': 'middle', class: 'f-blue' }, g, '+'); s('text', { x: 20, y: 94, 'font-size': 15, 'text-anchor': 'middle', class: 'f-blue' }, g, '−'); s('text', { x: 225, y: 48, 'font-size': 15, 'text-anchor': 'middle', class: 'f-orange' }, g, '+'); s('text', { x: 225, y: 94, 'font-size': 15, 'text-anchor': 'middle', class: 'f-orange' }, g, '−');
  }

  /* ═══ SERIES LINES ═══ */
  const height = (Q, n) => { const two = st.form === 'two', a = Math.abs(Q.A[Math.abs(n)]) * (two && n ? .5 : 1); return st.pow ? (two || !n ? a * a : a * a / 2) : a; };
  const phase = (Q, n) => { const m = Math.abs(n); if (!m) return Q.A[0] < 0 ? PI : Q.A[0] > 0 ? 0 : null; const p = Q.phi[m]; return p === null ? null : n < 0 ? (p === PI ? -PI : -p) : p; };
  function drawLines(N) {
    const svg = el('sSpec'); if (!S) { svg.replaceChildren(); specF = null; return; }
    const two = st.form === 'two', rc = st.pic === 'rc', ph = true, show = Math.min(NMAX, Math.max(12, N + 2)), list = []; for (let n = two ? -show : 0; n <= show; n++) list.push(n);
    const top = Math.max(...list.map(n => height(S, n)), 1e-12), H = ph ? 366 : 236, xr = [two ? -show - .8 : -.8, show + .8], W = Math.max(260, svg.clientWidth || 700), lw = Math.max(2.5, Math.min(6, W / list.length / 4));
    const step = Plot.ticks(xr[0], xr[1], W < 480 ? 4 : 9)[1] - Plot.ticks(xr[0], xr[1], W < 480 ? 4 : 9)[0], st1 = Math.max(1, Math.round(step)), xt = list.filter(n => n % st1 === 0);
    const hz = n => num(n * S.f0, 3), yl = st.pow ? (two ? '|cₙ|², W' : 'Power, W') : two ? '|cₙ|, V' : 'Aₙ, V';
    const F = frame(svg, { H, W, x: xr, y: [0, top * 1.1], bottom: ph ? 190 : H - 46, xt, xf: hz, xnum: !ph, xl: ph ? '' : 'Frequency, Hz', yl });
    const G = ph ? frame(svg, { H, W, clear: false, x: xr, y: [-200, 200], top: 226, bottom: H - 46, xt, xf: hz, yt: [-180, -90, 0, 90, 180], xl: 'Frequency, Hz', yl: 'Phase, degrees' }) : null, floor = top * 1e-6;
    const tone = st.pow ? 'green' : 'orange';
    for (const n of list) {
      const inside = Math.abs(n) <= N;
      if (rc) { if (!inside) continue; if (height(S, n) > floor) stem(F, n, height(S, n), 'blue', lw, -lw * .8); if (height(OUT, n) > floor) stem(F, n, height(OUT, n), 'orange', lw, lw * .8); }
      else if (height(S, n) > floor) stem(F, n, height(S, n), inside ? tone : 'blue', lw);
      if (G) for (const [Q, c, dx] of rc ? [[S, 'blue', -lw * .8], [OUT, 'orange', lw * .8]] : [[S, inside ? tone : 'blue', 0]]) { const p = phase(Q, n); if (p !== null && height(S, n) > floor) stem(G, n, p * 180 / PI, c, lw * .8, dx); }
    }
    specF = { F, G, list, ring: s('circle', { r: 11, fill: 'none', class: 's-ink', 'stroke-width': 3, visibility: 'hidden' }, svg) }; ringAt();
  }
  /** Marks and reads the chosen line. */
  function ringAt() {
    const n = st.at, cap = el('lCap');
    if (!S || !specF) { cap.textContent = ''; return; }
    const two = st.form === 'two';
    if (n === null || !specF.list.includes(n) || (st.pic === 'rc' && Math.abs(n) > st.N)) { specF.ring.setAttribute('visibility', 'hidden'); cap.textContent = (two ? 'Each cosine is split into two halves, one at +f and one at −f. ' : '') + 'Point at a line, or press the picture and use the arrow keys, to read it.'; return; }
    specF.ring.setAttribute('visibility', 'visible'); specF.ring.setAttribute('cx', specF.F.X(n)); specF.ring.setAttribute('cy', specF.F.Y(height(S, n)));
    const p = phase(S, n), q = phase(OUT, n), name = n === 0 ? 'Dc term' : 'Harmonic ' + num(n) + ', ' + num(n * S.f0) + ' Hz', val = (Q, a) => (st.pow ? num(height(Q, n)) + ' W' : num(height(Q, n)) + ' V') + (a === null || (n === 0 && a === 0) ? '' : '∠' + deg(a));
    cap.textContent = name + ': ' + (height(S, n) < 1e-9 ? 'zero.' : val(S, p) + (st.pic === 'rc' ? ' in, ' + val(OUT, q) + ' out.' : '.') + (two && n ? ' Its partner at ' + num(-n * S.f0) + ' Hz is the same size.' : ''));
  }

  /* ═══ SERIES TEXT ═══ */
  function drawSeries() {
    const N = st.N; chain = null;
    el('N').value = N; el('Nout').textContent = N; el('perOut').textContent = st.periods;
    if (S) { OUT = Engine.filtered(S, ohms(), CAP); span = sumRange(st.pic === 'rc' ? OUT : S, N); }
    drawTime(N); drawLines(N); seriesText(N);
  }
  function seriesText(N) {
    const w = WAVES.find(q => q[0] === st.wave), rc = st.pic === 'rc';
    el('sCap').textContent = !S ? 'Fix the equation to see its harmonics.' : st.pic === 'arrows' ? 'Each harmonic is an arrow turning at its own speed. Placed tip to tail, their tip rises and falls as the sum. The real axis points up here, so height is voltage.' : rc ? 'Each harmonic goes through the circuit by itself, as a phasor. Add the results and you have the output. High harmonics lose the most, so the corners go first.' : w[2];
    el('sKey').replaceChildren(...(st.pic === 'arrows' ? [['blue', 'harmonics'], ['orange', 'their sum']] : rc ? [['blue', 'input, all harmonics'], ['orange', 'output, from ' + N + ' harmonics']] : [['blue', 'the wave'], ['orange', N === 1 ? 'dc term + 1 harmonic' : 'dc term + ' + N + ' harmonics']]).map(([c, t]) => h('span', { class: 'k-' + c }, t)));
    el('lKey').replaceChildren(...(rc ? [['blue', 'input'], ['orange', 'output']] : [[st.pow ? 'green' : 'orange', 'in the sum'], ['blue', 'left out']]).map(([c, t]) => h('span', { class: 'k-' + c }, t)));
    el('rcRow').hidden = !rc; el('phRow').hidden = st.pic !== 'arrows';
    const R = ohms(); el('Rout').textContent = num(R / 1e3) + ' kΩ, with C = 1 µF';
    el('fcText').textContent = 'Corner frequency 1/(2πRC) = ' + num(1 / (TAU * R * CAP), 3) + ' Hz';
    el('sumName').replaceChildren(...rich(rc ? 'The output so far, *v*_{out}(*t*) in volts' : 'The sum so far, *v*(*t*) in volts')); el('rmsName').textContent = rc ? 'RMS value after the filter' : 'RMS value carried by the sum';
    if (!S) { el('sumText').textContent = '–'; el('rmsText').textContent = ''; el('rmsFill').style.width = '0'; el('formulas').replaceChildren(); el('coef').replaceChildren(); return; }
    /* the sum written out */
    const Q = rc ? OUT : S, parts = [], live = []; for (let n = 1; n <= N; n++) if (Q.phi[n] !== null) live.push(n);
    if (Q.A[0] || !live.length) parts.push(num(Q.A[0]));
    for (const n of live.slice(0, 4)) { const d = Math.round(Q.phi[n] * 1800 / PI) / 10; parts.push((parts.length ? ' + ' : '') + num(Q.A[n]) + ' cos(' + (n > 1 ? n : ''), ...rich('*ω*_0*t*'), (d === 0 ? '' : d < 0 ? ' − ' + num(-d) + '°' : ' + ' + num(d) + '°') + ')'); }
    if (live.length > 4) parts.push(' + … up to n = ' + live[live.length - 1]);
    el('sumText').replaceChildren(...parts, h('div', { class: 'small' }, ...rich('*ω*_0 = 2π × ' + num(S.f0) + ' rad/s, *T* = ' + num(S.T) + ' s')));
    const got = Engine.rmsOf(Q, N), whole = rc ? Engine.rmsOf(S, N) : S.rms, share = whole ? Math.min(1, got / whole) : 1;
    el('rmsFill').style.width = 100 * share + '%';
    el('rmsText').textContent = rc ? 'These ' + N + ' harmonics: ' + num(whole) + ' V RMS in, ' + num(got) + ' V RMS out.' : num(got) + ' V of ' + num(S.rms) + ' V. The sum carries ' + pct(share * share) + ' of the power.';
    /* formulas and table */
    el('formulas').replaceChildren(
      h('div', { class: 'step' }, h('b', {}, 'For any wave'), ...['*a*_0 = (1/*T*) ∫ *v*(*t*) d*t*', '*a*_n = (2/*T*) ∫ *v*(*t*) cos(n*ω*_0*t*) d*t*', '*b*_n = (2/*T*) ∫ *v*(*t*) sin(n*ω*_0*t*) d*t*', '*A*_n∠*φ*_n = *a*_n − j*b*_n for n ≥ 1', '*v*(*t*) = *a*_0 + Σ *A*_n cos(n*ω*_0*t* + *φ*_n)'].map(x => h('div', {}, rich(x))), h('div', { class: 'small' }, 'Each integral runs over one period.')),
      h('div', { class: 'step' }, h('b', {}, 'Power'), h('div', {}, rich('*V*_{rms}² = *a*_0² + Σ *A*_n²/2')), h('div', { class: 'small' }, 'The powers add because two different harmonics, multiplied together, average to zero over a period.')),
      ...(st.form === 'two' ? [h('div', { class: 'step' }, h('b', {}, 'Two-sided form'), ...['*v*(*t*) = Σ *c*_n e^{jnω₀t}, n from −∞ to ∞', '*c*_0 = *a*_0, and *c*_n = (*a*_n − j*b*_n)/2 for n ≥ 1', '*c*_{−n} is as large as *c*_n, with the opposite angle'].map(x => h('div', {}, rich(x))), h('div', { class: 'small' }, 'A cosine is the average of two exponentials, one turning each way. The one turning backward is the line at −f.'))] : []),
      h('div', { class: 'step' }, h('b', {}, 'For this wave'), ...w[3].map(x => h('div', {}, rich(x)))),
      ...(rc ? [h('div', { class: 'step' }, h('b', {}, 'Through the filter'), h('div', {}, rich('*V*_{out,n} = *V*_{in,n} × 1/(1 + jn*ω*_0*RC*)')), h('div', { class: 'small' }, 'A voltage divider, one frequency at a time.'))] : []));
    const head = ['n', 'Hz', '*a*_n', '*b*_n', '*A*_n', '*φ*_n', '|*c*_n|'], rows = []; if (rc) head.push('|*H*|', 'out', 'out *φ*_n');
    for (let n = 0; n <= Math.max(N, 5); n++) { const p = S.phi[n], r = [n, num(n * S.f0), num(S.a[n]), n ? num(S.b[n]) : '–', num(S.A[n]), p === null ? '–' : deg(p), num(Math.abs(S.A[n]) / (n ? 2 : 1))]; if (rc) r.push(num(OUT.H[n].m), num(OUT.A[n]), OUT.phi[n] === null ? '–' : deg(OUT.phi[n])); rows.push(r); }
    fillTable(el('coef'), head, rows);
  }

  /* ═══ BUILDING ═══ */
  /** Stops any motion and settles on a whole number of harmonics. */
  function halt() { if (!moving) return; Draw.stop(); moving = false; el('build').textContent = 'Add them one at a time'; el('spin').textContent = 'Turn once'; }
  function build() {
    if (moving) { halt(); drawSeries(); return; }
    if (!S) return;
    const goal = st.N || 10; if (st.pic === 'arrows') st.pic = 'wave', press(el('sPic'), 'wave');
    st.N = goal; drawSeries(); const keep = span; let last = -1; moving = true; el('build').textContent = 'Stop';
    Draw.motion(q => { const x = q * goal, whole = Math.floor(x + 1e-9); span = keep; st.N = whole; drawTime(x); if (whole !== last) { last = whole; el('N').value = whole; el('Nout').textContent = whole; drawLines(whole); seriesText(whole); } if (q === 1) { moving = false; el('build').textContent = 'Add them one at a time'; drawSeries(); } }, goal * Number(el('speed').value));
  }
  function spin() {
    if (moving) { halt(); return; }
    if (!S) return;
    moving = true; el('spin').textContent = 'Stop';
    Draw.motion(q => { st.turn = q; el('phT').value = q * 1000; drawTime(st.N); if (q === 1) { moving = false; el('spin').textContent = 'Turn once'; } }, 8000);
  }

  /* ═══ PULSE PAGE ═══ */
  function loadPulse() {
    const own = st.sig === 'equation';
    if (own && !pOwn) { rec = X = null; drawPulse(); return; }
    const f = own ? pOwn.f : Engine.SINGLE[st.sig], t0 = own ? pOwn.t0 : 0, len = own ? pOwn.t1 - pOwn.t0 : 1;
    rec = { x: Engine.sample(f, t0, len, st.fs, st.win), t0, len }; X = Engine.transform(rec.x, st.fs, t0); X.E = Engine.energy(f, rec.x, t0, st.fs, st.win); X.top = Engine.peaks(X.mag, 10).map(q => Engine.peakAt(X, rec.x, q.k, t0)); st.pAt = null; drawPulse();
  }
  const top2 = () => Math.min(st.zoom, st.fs / 2);
  function drawPulse() {
    const fmax = top2(); el('B').max = fmax; if (st.B > fmax) st.B = fmax; el('B').value = st.B; el('Bout').textContent = num(st.B) + ' Hz'; el('fsOut').textContent = num(st.fs, 5) + ' Hz';
    el('zoom').replaceChildren(...[25, 50, 100, 250, st.fs / 2].filter((v, i, a) => i === 4 || v < st.fs / 2).map((v, i, a) => h('button', { 'aria-pressed': String(fmax === v), onclick: () => { st.zoom = i === a.length - 1 ? 1e9 : v; drawPulse(); } }, i === a.length - 1 ? 'All, to ' + num(v, 5) + ' Hz' : num(v) + ' Hz')));
    const w = PULSES.find(q => q[0] === st.sig), T = el('pTime'), P = el('pSpec');
    if (!X) { T.replaceChildren(); P.replaceChildren(); pF = null; el('pCap').textContent = 'Fix the equation to see its spectrum.'; el('pText').textContent = '–'; el('pNote').replaceChildren(); el('pPeaks').replaceChildren(); el('qCap').textContent = ''; return; }
    const y = Engine.bandLimit(X, st.B), n = rec.x.length; let lo = 0, hi = 0; for (let i = 0; i < n; i++) { lo = Math.min(lo, rec.x[i], y[i]); hi = Math.max(hi, rec.x[i], y[i]); }
    const F = frame(T, { H: 270, x: [rec.t0, rec.t0 + rec.len], y: yRange(lo, hi), xl: 'Time, s', yl: 'x(t), V' }), at = i => rec.t0 + i / st.fs;
    dense(F, n, at, i => rec.x[i], 'blue', 5); dense(F, n, at, i => y[i], 'orange', 4);
    /* spectrum */
    const two = st.pForm === 'two', K = Math.floor(fmax / X.df + 1e-9), val = k => { const m = X.mag[Math.abs(k)]; return st.pPow ? m * m : m; }; let top = 1e-12; for (let k = 0; k <= K; k++) top = Math.max(top, val(k));
    const ph = true, H = ph ? 366 : 236, xr = [two ? -fmax : 0, fmax], G0 = frame(P, { H, x: xr, y: [0, top * 1.08], bottom: ph ? 190 : H - 46, xnum: !ph, xl: ph ? '' : 'Frequency, Hz', yl: st.pPow ? '|X(f)|², V²·s/Hz' : '|X(f)|, V/Hz' });
    const a = G0.X(two ? -st.B : 0), b = G0.X(st.B); P.prepend(s('rect', { x: a, y: G0.T, width: Math.max(0, b - a), height: G0.B - G0.T, class: 'shade' }));
    const from = two ? -K : 0, cnt = K - from + 1; dense(G0, cnt, i => (from + i) * X.df, i => val(from + i), st.pPow ? 'green' : 'blue', 4);
    for (const x of two ? [a, b] : [b]) s('path', { d: `M${x} ${G0.T}V${G0.B}`, class: 's-orange', 'stroke-width': 4, 'stroke-dasharray': '9 6' }, P);
    let G1 = null;
    if (ph) {
      G1 = frame(P, { H, clear: false, x: xr, y: [-200, 200], top: 226, bottom: H - 46, yt: [-180, -90, 0, 90, 180], xl: 'Frequency, Hz', yl: 'Phase, degrees' }); const xs = [], ys = [], every = Math.max(1, Math.floor(cnt / 3000)), least = Math.sqrt(st.pPow ? top : top * top) * .004; let prev = null;
      for (let i = 0; i < cnt; i += every) { const k = from + i, p = X.mag[Math.abs(k)] < least ? NaN : (k < 0 ? -1 : 1) * X.ph[Math.abs(k)] * 180 / PI; if (prev !== null && Math.abs(p - prev) > 100) { xs.push(k * X.df); ys.push(NaN); } xs.push(k * X.df); ys.push(p); prev = p; }
      curve(G1, xs, ys, 'blue', 3);
    }
    pF = { F: G0, val, K, from, dot: s('circle', { r: 8, class: 'f-ink', visibility: 'hidden' }, P) };
    el('qKey').replaceChildren(h('span', { class: st.pPow ? 'k-green' : 'k-blue' }, 'spectrum'), h('span', { class: 'k-orange' }, 'kept, up to ' + num(st.B) + ' Hz'));
    /* words */
    let all = 0, high = 0; const kH = GUARD * X.mag.length; for (let k = 0; k < X.mag.length; k++) { const e = X.mag[k] ** 2 * (k ? 2 : 1); all += e; if (k > kH) high += e; }
    el('pText').textContent = st.B === 0 ? 'Only the average is left. Raise the slider to add frequencies.' : 'Up to ' + num(st.B) + ' Hz: ' + pct(X.E ? Math.min(1, Engine.energyTo(X, st.B) / X.E) : 0) + ' of the energy.';
    el('pCap').textContent = w[2] + (st.win !== 'rectangular' ? ' The blue curve is the signal after the window.' : '');
    el('pNote').replaceChildren(...(all && high / all > GUARD_SHARE && st.sig !== 'noiseBurst' ? [h('div', { class: 'note' }, 'This signal still has content near half the sampling rate, ' + num(st.fs / 2, 5) + ' Hz. Anything above that folds back and shows at a wrong frequency. Raise the sampling rate.')] : []));
    fillTable(el('pPeaks'), ['Hz', '|*X*|, V/Hz', 'Phase'], X.top.map(q => [num(q.f, 4), num(q.m), deg(q.p)]));
    readPulse();
  }
  function readPulse() {
    if (!pF) return; const k = st.pAt;
    if (k === null || Math.abs(k) > pF.K) { pF.dot.setAttribute('visibility', 'hidden'); el('qCap').textContent = 'Point at the curve, or press it and use the arrow keys, to read it.'; return; }
    pF.dot.setAttribute('visibility', 'visible'); pF.dot.setAttribute('cx', pF.F.X(k * X.df)); pF.dot.setAttribute('cy', pF.F.Y(pF.val(k)));
    el('qCap').textContent = num(k * X.df, 4) + ' Hz: ' + (st.pPow ? num(pF.val(k)) + ' V²·s/Hz' : num(pF.val(k)) + ' V/Hz') + (X.mag[Math.abs(k)] > 1e-9 * Math.max(...X.mag) ? ', phase ' + deg((k < 0 ? -1 : 1) * X.ph[Math.abs(k)]) + '.' : '. A zero has no phase.');
  }

  /* ═══ DATA PAGE ═══ */
  function addTable(name, tb, sample) { files.push({ name, tb, sample, ti: 0, vi: Math.min(1, Math.max(0, tb.cols.length - 1)) }); cur = files.length - 1; showFiles(); }
  function showFiles() {
    el('files').replaceChildren(...files.map((f, i) => f.sample ? null : h('button', { 'aria-pressed': String(i === cur), onclick: () => { cur = i; showFiles(); } }, f.name)).filter(Boolean));
    for (const b of el('samples').children) b.setAttribute('aria-pressed', String(files[cur].sample === true && b.textContent === files[cur].name));
    const f = files[cur]; for (const [id, k] of [['tCol', 'ti'], ['xCol', 'vi']]) { el(id).replaceChildren(...f.tb.cols.map((c, i) => h('option', { value: i }, c))); el(id).value = f[k]; }
    fillTable(el('dRows'), f.tb.cols.map(c => c.replace(/[*_^{}]/g, ' ')), f.tb.rows.slice(0, 5)); loadData();
  }
  function loadData() {
    const f = files[cur], c = Engine.columns(f.tb, f.ti, f.vi), notes = [];
    if (c.skipped) notes.push(c.skipped + (c.skipped === 1 ? ' row was' : ' rows were') + ' left out, because a number is missing.');
    if (c.t.length < 8 || !(c.dt > 0)) { D = null; notes.push(c.t.length < 8 ? 'This needs at least 8 rows of numbers.' : 'The time column must increase.'); }
    else {
      if (c.uneven > UNEVEN) notes.push('The time steps are not equal; they differ by up to ' + num(100 * c.uneven, 2) + '%. The spectrum assumes equal steps, so read it with care.');
      const mean = c.x.reduce((a, b) => a + b, 0) / c.x.length, W = Engine.WINDOWS[st.dWin], x = c.x.map((v, i) => (v - (el('detrend').checked ? mean : 0)) * W(i / (c.x.length - 1))), gain = c.x.reduce((a, _, i) => a + W(i / (c.x.length - 1)), 0) / c.x.length;
      D = { ...c, x, ...Engine.lines(x, c.dt) }; D.mag = D.mag.map(m => m / gain);   /* a window must not change the height of a sine */
    }
    st.dAt = null; el('dNote').replaceChildren(...notes.map(n => h('div', { class: 'note' }, n))); drawData();
  }
  function drawData() {
    const T = el('dTime'), P = el('dSpec');
    if (!D) { T.replaceChildren(); P.replaceChildren(); dF = null; el('dCap').textContent = el('eCap').textContent = ''; el('dPeaks').replaceChildren(); return; }
    const n = D.x.length; let lo = 0, hi = 0, top = 1e-12; for (const v of D.x) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (const v of D.mag) top = Math.max(top, v);
    dense(frame(T, { H: 270, x: [D.t[0], D.t[n - 1]], y: yRange(lo, hi), xl: 'Time, s', yl: 'Value' }), n, i => D.t[i], i => D.x[i], 'blue', 3.5);
    const F = frame(P, { H: 270, x: [0, D.df * (D.mag.length - 1)], y: [0, top * 1.08], xl: 'Frequency, Hz', yl: 'Amplitude' }), K = D.mag.length;
    if (K < 160) for (let k = 0; k < K; k++) stem(F, k * D.df, D.mag[k], 'orange', 3); else dense(F, K, i => i * D.df, i => D.mag[i], 'orange', 3.5);
    dF = { F, df: D.df, dot: s('circle', { r: 8, class: 'f-ink', visibility: 'hidden' }, P) };
    const own = files[cur].sample ? SAMPLES.find(q => q[0] === files[cur].name)[2] + ' ' : '';
    el('dCap').textContent = own + n + ' readings, ' + num(D.dt, 4) + ' s apart, or ' + num(1 / D.dt, 4) + ' a second. Half of that, ' + num(1 / (2 * D.dt), 4) + ' Hz, is the highest frequency it can show.' + (st.dWin !== 'rectangular' ? ' The graph shows the data after the window. The lines below allow for it.' : '');
    fillTable(el('dPeaks'), ['Hz', 'Amplitude', 'Phase'], Engine.peaks(D.mag, 10).map(q => [num(q.k * D.df, 4), num(q.m), deg(D.ph[q.k])])); readData();
  }
  function readData() {
    if (!dF) return; const k = st.dAt;
    if (k === null) { dF.dot.setAttribute('visibility', 'hidden'); el('eCap').textContent = 'The record is treated as one period of a repeating wave, so it has lines, ' + num(dF.df, 3) + ' Hz apart. A 1 V sine with whole cycles in the record reads 1. Cut off in mid-cycle, it spreads over several lines and reads lower. Point at a line to read it.'; return; }
    dF.dot.setAttribute('visibility', 'visible'); dF.dot.setAttribute('cx', dF.F.X(k * D.df)); dF.dot.setAttribute('cy', dF.F.Y(D.mag[k]));
    el('eCap').textContent = num(k * D.df, 4) + ' Hz: ' + num(D.mag[k]) + ', phase ' + deg(D.ph[k]) + '.';
  }
  function openFiles(list) {
    const say = t => el('dNote').replaceChildren(h('div', { class: 'note' }, t));
    const take = (name, text, note) => { const tb = Engine.table(text); if (tb.cols.length < 2) { say('“' + name + '” needs two columns: time and value.'); return; } addTable(name, tb); if (note) el('dNote').append(h('div', { class: 'note' }, note)); };
    for (const f of list) {
      if (/\.xlsx$/i.test(f.name)) f.arrayBuffer().then(b => Excel.read(b)).then(q => take(f.name, q.text, [q.sheets > 1 ? 'Read the first of ' + q.sheets + ' sheets, “' + q.sheet + '”.' : '', q.clock ? 'Clock times and dates were turned into seconds.' : ''].filter(Boolean).join(' '))).catch(e => say('“' + f.name + '”: ' + (e.why || 'it could not be read.')));
      else if (/\.xls$/i.test(f.name)) say('“' + f.name + '” is in the old Excel format. In Excel, save it as .xlsx or CSV.');
      else if (/\.(csv|txt|tsv)$/i.test(f.name)) f.text().then(t => take(f.name, t)).catch(() => say('“' + f.name + '” could not be read.'));
      else say('I can’t open “' + f.name + '”. Use a CSV, Excel (.xlsx) or text file.');
    }
  }

  /* ═══ COPY, SAVE, LISTEN ═══ */
  const csv = rows => rows.map(r => r.join(',')).join('\n') + '\n';
  const table = {
    s: () => csv([['n', 'frequency_Hz', 'a_n', 'b_n', 'A_n', 'phase_deg', 'c_n'], ...Array.from({ length: st.N + 1 }, (_, n) => [n, n * S.f0, S.a[n], S.b[n], S.A[n], S.phi[n] === null ? '' : S.phi[n] * 180 / PI, Math.abs(S.A[n]) / (n ? 2 : 1)])]),
    sTime: () => csv([['time_s', 'wave_V', 'sum_V'], ...Array.from({ length: 1001 }, (_, i) => { const t = i / 1000 * st.periods * S.T; return [t, S.v(t), Engine.sum(st.pic === 'rc' ? OUT : S, st.N, t)]; })]),
    p: () => csv([['frequency_Hz', 'X_V_per_Hz', 'phase_deg', 'X_squared'], ...Array.from({ length: Math.floor(top2() / X.df) + 1 }, (_, k) => [k * X.df, X.mag[k], X.ph[k] * 180 / PI, X.mag[k] ** 2])]),
    pTime: () => { const y = Engine.bandLimit(X, st.B); return csv([['time_s', 'signal_V', 'rebuilt_V'], ...Array.from(rec.x, (v, i) => [rec.t0 + i / st.fs, v, y[i]])]); },
    d: () => csv([['frequency_Hz', 'amplitude', 'phase_deg'], ...Array.from(D.mag, (m, k) => [k * D.df, m, D.ph[k] * 180 / PI])]),
    dTime: () => csv([['time_s', 'value'], ...D.t.map((t, i) => [t, D.x[i]])])
  };
  /** The drawing as a PNG blob, in the colors now on screen. */
  function picture(svg) {
    const c = svg.cloneNode(true), a = [svg, ...svg.querySelectorAll('*')], b = [c, ...c.querySelectorAll('*')], [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
    a.forEach((e, i) => { const q = getComputedStyle(e); for (const k of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-family', 'font-size', 'font-weight', 'font-style', 'visibility', 'stroke-linejoin', 'stroke-linecap', 'paint-order']) b[i].style.setProperty(k, q.getPropertyValue(k)); });
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', 2 * W); c.setAttribute('height', 2 * H);
    const back = getComputedStyle(document.querySelector('section')).backgroundColor, img = new Image(), src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
    return new Promise((ok, no) => { img.onload = () => { const v = document.createElement('canvas'); v.width = 2 * W; v.height = 2 * H; const g = v.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, v.width, v.height); g.drawImage(img, 0, 0); v.toBlob(z => z ? ok(z) : no(new Error('no picture')), 'image/png'); }; img.onerror = no; img.src = src; });
  }
  const save = (blob, name) => { const u = URL.createObjectURL(blob), a = h('a', { href: u, download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
  let audio = null;
  const silence = () => { if (audio) { audio.close(); audio = null; } };
  /** Plays f(seconds of sound) for 2 s, scaled to a steady loudness, with soft ends. */
  function play(f, done) {
    silence(); const A = new AudioContext(); audio = A; const n = Math.floor(A.sampleRate * PLAY_S), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0); let top = 1e-9;
    for (let i = 0; i < n; i++) { d[i] = f(i / A.sampleRate); top = Math.max(top, Math.abs(d[i])); }
    const soft = Math.floor(A.sampleRate * .02); for (let i = 0; i < n; i++) d[i] *= .35 / top * Math.min(1, i / soft, (n - 1 - i) / soft);
    const q = A.createBufferSource(); q.buffer = buf; q.connect(A.destination); q.onended = () => { if (audio === A) silence(); done(); }; q.start();
  }
  function tools(id, msg, o) {
    const say = t => { el(msg).textContent = t; }, need = f => () => { if (!o.ready()) return say('There is nothing to use yet.'); f(); };
    const copy = make => need(() => navigator.clipboard.writeText(make()).then(() => say('Copied. Paste it into a spreadsheet.'), () => say('This browser did not allow copying.')));
    const pic = (name, k, file) => [h('button', { onclick: need(() => { Promise.resolve().then(() => navigator.clipboard.write([new ClipboardItem({ 'image/png': picture(el(k)) })])).then(() => say('Picture copied.'), () => say('This browser did not allow copying. Use Save instead.')); }) }, 'Copy ' + name), h('button', { onclick: need(() => { picture(el(k)).then(b => { save(b, file + '.png'); say('Sent to your downloads.'); }); }) }, 'Save ' + name)];
    if (o.sound) { const b = h('button', { onclick: need(() => { if (audio) { silence(); b.textContent = 'Play the sound'; return; } b.textContent = 'Stop the sound'; try { play(o.sound(), () => { b.textContent = 'Play the sound'; }); say(o.about); } catch { say('This browser cannot play sound.'); b.textContent = 'Play the sound'; } }) }, 'Play the sound'); el(id).append(b); }
    el(id).append(h('button', { onclick: copy(table[o.t]) }, 'Copy the spectrum table'), h('button', { onclick: copy(table[o.t + 'Time']) }, 'Copy the time table'), ...pic('the top graph', o.up, o.file + '_time'), ...pic('the bottom graph', o.down, o.file + '_spectrum'));
  }
  tools('sOut', 'sMsg', { t: 's', ready: () => S, up: 'sTime', down: 'sSpec', file: 'fourier_series', about: 'You hear the sum, played at 220 Hz. 5 Hz itself is too low to hear.', sound: () => { const N = st.N, Q = st.pic === 'rc' ? OUT : S; const one = Array.from({ length: 2048 }, (_, i) => Engine.sum(Q, N, i / 2048 * S.T) - Q.A[0]); return t => one[Math.floor((t * TONE % 1) * 2048)]; } });
  tools('pOut', 'pMsg', { t: 'p', ready: () => X, up: 'pTime', down: 'pSpec', file: 'fourier_transform', about: 'You hear the rebuilt signal, 20 times faster than real time and repeated.', sound: () => { const y = Engine.bandLimit(X, st.B); return t => y[Math.floor(t * SPEEDUP * st.fs) % y.length]; } });
  tools('dOut', 'dMsg', { t: 'd', ready: () => D, up: 'dTime', down: 'dSpec', file: 'data' });

  /* ═══ GALLERY ═══ drawn the first time it is opened */
  let gallery = false;
  function openGallery() {
    if (gallery) return; gallery = true;
    const mini = (xs, ys, cls, x1, label, lines) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('viewBox', '0 0 200 78'); let lo = 0, hi = 1e-12; for (const y of ys) { lo = Math.min(lo, y); hi = Math.max(hi, y); } const Xx = v => 6 + v / x1 * 188, Yy = v => 54 - (v - lo) / (hi - lo) * 48; s('path', { d: `M6 ${Yy(0)}H194M6 4V56`, class: 'axis', style: 'stroke-width:2' }, g); if (lines) xs.forEach((x, i) => { if (ys[i] > hi * 1e-6) s('path', { d: `M${Xx(x)} ${Yy(0)}V${Yy(ys[i])}`, class: 's-' + cls, 'stroke-width': 3.5 }, g); }); else s('path', { d: xs.map((x, i) => (i ? 'L' : 'M') + Xx(x).toFixed(1) + ' ' + Yy(ys[i]).toFixed(1)).join(''), class: 'trace s-' + cls, 'stroke-width': 3 }, g); s('text', { x: 6, y: 74, 'font-size': 14 }, g, '0'); s('text', { x: 194, y: 74, 'font-size': 14, 'text-anchor': 'end' }, g, label); return g; };
    const go = (tab, k) => () => { el('gallery').hidden = true; el('galBtn').setAttribute('aria-expanded', 'false'); if (tab === 'series') pickWave(k); else pickPulse(k); show(tab); el('tab-' + tab).focus(); };
    el('cards').append(h('h3', {}, 'Periodic waves'), ...WAVES.slice(0, -1).map(([k, n]) => { const q = Engine.series(Engine.PERIODIC[k]), m = 300, i = Array.from({ length: m + 1 }, (_, j) => j / m * 2 * q.T), c = k === 'pwm' ? 24 : 12; return h('button', { class: 'card', onclick: go('series', k) }, n, mini(i, i.map(t => q.v(t + 1e-7)), 'blue', 2 * q.T, num(2 * q.T) + ' s'), mini(q.A.slice(0, c + 1).map((_, j) => j), q.A.slice(0, c + 1).map(Math.abs), 'orange', c, num(c * q.f0) + ' Hz', true)); }),
      h('h3', {}, 'Single signals'), ...PULSES.slice(0, -1).map(([k, n]) => { const x = Engine.sample(Engine.SINGLE[k], 0, 1, 600), q = Engine.transform(x, 600), f = k === 'chirp' ? 100 : 50, c = Math.floor(f / q.df); return h('button', { class: 'card', onclick: go('pulse', k) }, n, mini(Array.from(x, (_, j) => j / 600), x, 'blue', 1, '1 s'), mini(Array.from({ length: c }, (_, j) => j * q.df), q.mag.slice(0, c), 'orange', f, f + ' Hz')); }));
  }

  /* ═══ CONTROLS ═══ */
  function show(tab) {
    halt(); silence(); st.tab = tab;
    for (const t of ['series', 'pulse', 'data']) { const on = t === tab; el('view-' + t).hidden = !on; el('tab-' + t).setAttribute('aria-selected', String(on)); el('tab-' + t).tabIndex = on ? 0 : -1; }
    redraw();
  }
  const redraw = () => { if (st.tab === 'series') drawSeries(); else if (st.tab === 'pulse') { if (X || st.sig === 'equation') drawPulse(); else loadPulse(); } else if (cur === null) sampleData(0); else drawData(); };
  /* AM and PWM need more harmonics than 10 to show what they are */
  const LEAST = { am: 12, pwm: 25 }; let raised = null;
  const pickWave = k => { halt(); if (raised && st.N === raised.to) st.N = raised.from; raised = null; if (st.N < (LEAST[k] || 0)) { raised = { from: st.N, to: LEAST[k] }; st.N = LEAST[k]; } st.wave = k; press(el('waves'), k); el('sEq').hidden = k !== 'equation'; if (k === 'equation') sEq.read(); else loadWave(); };
  const pickPulse = k => { if (st.sig === 'twoTone' && st.B === 12) st.B = 15; else if (k === 'twoTone' && st.B === 15) st.B = 12; st.sig = k; press(el('pulses'), k); el('pEq').hidden = k !== 'equation'; if (k === 'equation') pEq.read(); else loadPulse(); };
  const setN = n => { halt(); st.N = Math.max(0, Math.min(NMAX, n)); drawSeries(); };
  function sampleData(i) { const [name, f] = SAMPLES[i], r = Engine.noise(11 + i), had = files.findIndex(q => q.sample && q.name === name); if (had >= 0) { cur = had; showFiles(); return; } addTable(name, { cols: ['time', 'value'], rows: Array.from({ length: 500 }, (_, k) => [(k * .01).toFixed(2), f(k, r).toFixed(6)]) }, true); }
  const pickSeg = (id, f) => el(id).querySelectorAll('button').forEach(b => b.addEventListener('click', () => { press(el(id), b.dataset.v); f(b.dataset.v); }));

  el('waves').append(...WAVES.map(w => h('button', { 'data-v': w[0], onclick: () => pickWave(w[0]) }, w[1])));
  el('pulses').append(...PULSES.map(w => h('button', { 'data-v': w[0], onclick: () => pickPulse(w[0]) }, w[1])));
  el('samples').append(...SAMPLES.map((q, i) => h('button', { onclick: () => sampleData(i) }, q[0])));
  for (const id of ['pWin', 'dWin']) { const q = el(id), about = q.parentElement.querySelector('.win'), say = () => { about.textContent = WINTEXT[q.value]; }; q.append(...WIN.map(([v, n]) => h('option', { value: v }, n))); q.addEventListener('change', say); say(); }
  el('N').addEventListener('input', e => setN(Number(e.target.value))); el('Ndec').addEventListener('click', () => setN(st.N - 1)); el('Ninc').addEventListener('click', () => setN(st.N + 1));
  el('build').addEventListener('click', build); el('spin').addEventListener('click', spin);
  el('phT').addEventListener('input', e => { halt(); st.turn = e.target.value / 1000; drawTime(st.N); });
  el('periods').addEventListener('input', e => { halt(); st.periods = Number(e.target.value); drawSeries(); });
  el('R').addEventListener('input', e => { halt(); st.r = Number(e.target.value); drawSeries(); });
  pickSeg('form', v => { halt(); st.form = v; st.at = null; drawSeries(); }); pickSeg('sPow', v => { halt(); st.pow = v === 'pow'; drawSeries(); }); pickSeg('sPic', v => { halt(); st.pic = v; st.turn = .3; el('phT').value = 300; drawSeries(); if (v === 'arrows') spin(); });
  pickSeg('pForm', v => { st.pForm = v; st.pAt = null; drawPulse(); }); pickSeg('pPow', v => { st.pPow = v === 'pow'; drawPulse(); });
  el('B').addEventListener('input', e => { st.B = Number(e.target.value); drawPulse(); }); el('fs').addEventListener('input', e => { st.fs = Number(e.target.value); loadPulse(); }); el('pWin').addEventListener('change', e => { st.win = e.target.value; loadPulse(); });
  el('tCol').addEventListener('change', e => { files[cur].ti = Number(e.target.value); loadData(); }); el('xCol').addEventListener('change', e => { files[cur].vi = Number(e.target.value); loadData(); }); el('detrend').addEventListener('change', loadData); el('dWin').addEventListener('change', e => { st.dWin = e.target.value; loadData(); });
  el('file').addEventListener('change', e => { openFiles([...e.target.files]); e.target.value = ''; });
  el('drop').addEventListener('dragover', e => e.preventDefault()); el('drop').addEventListener('drop', e => { e.preventDefault(); openFiles([...e.dataTransfer.files]); });
  /* reading a graph: the pointer or the arrow keys move one marker; nothing else is redrawn */
  const reader = (id, F, get, set, lo, hi) => { const svg = el(id), to = v => { v = Math.max(lo(), Math.min(hi(), v)); if (v !== get()) set(v); }; svg.addEventListener('pointermove', e => { if (F() && !moving) to(Math.round(F().xv((e.clientX - svg.getBoundingClientRect().left) * F().W / svg.getBoundingClientRect().width))); }); svg.addEventListener('pointerdown', e => svg.dispatchEvent(new PointerEvent('pointermove', e))); svg.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && F()) { e.preventDefault(); to((get() ?? 0) + d); } }); };
  reader('sSpec', () => specF && specF.F, () => st.at, v => { st.at = v; ringAt(); }, () => specF.list[0], () => specF.list[specF.list.length - 1]);
  const scaled = (F, df) => F && { W: F.W, xv: p => F.xv(p) / df };
  reader('pSpec', () => pF && scaled(pF.F, X.df), () => st.pAt, v => { st.pAt = v; readPulse(); }, () => pF.from, () => pF.K);
  reader('dSpec', () => dF && scaled(dF.F, D.df), () => st.dAt, v => { st.dAt = v; readData(); }, () => 0, () => D.mag.length - 1);
  for (const t of ['series', 'pulse', 'data']) { el('tab-' + t).addEventListener('click', () => show(t)); el('tab-' + t).addEventListener('keydown', e => { const o = ['series', 'pulse', 'data'], d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = o[(o.indexOf(t) + d + 3) % 3]; show(n); el('tab-' + n).focus(); } }); }
  const fold = (b, p, f) => el(b).addEventListener('click', () => { const on = el(p).hidden; el(p).hidden = !on; el(b).setAttribute('aria-expanded', String(on)); if (on && f) f(); });
  fold('helpBtn', 'help'); fold('galBtn', 'gallery', openGallery);
  el('darkBtn').addEventListener('click', () => { st.dark = !st.dark; document.documentElement.dataset.view = st.dark ? 'dark' : 'light'; el('darkBtn').setAttribute('aria-pressed', String(st.dark)); el('darkBtn').textContent = st.dark ? 'Light view' : 'Dark view'; });
  let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; halt(); redraw(); } });

  /* ═══ START ═══ */
  press(el('form'), 'one'); press(el('sPow'), 'mag'); press(el('sPic'), 'wave'); press(el('pForm'), 'one'); press(el('pPow'), 'mag'); press(el('pulses'), 'rect');
  el('R').value = st.r; el('fs').value = st.fs; el('periods').value = st.periods;
  drawRC(); pickWave('square'); build();
}
