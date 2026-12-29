/* ═══ EXAMPLES ═══ circuits first; then every example and standard function of today's tool, with doubles joined.
   curves: [name, function, unit]. params: name:[value, min, max, unit]. x: [from, to] */
const EXAMPLES = (() => {
  const t = (label, x, curves, params, extra) => ({ label, x, curves, params, ...extra });
  const one = (label, f, params = {}, x = [-10, 10], extra) => t(label, x, [['f_1', f, '']], params, extra);
  return [
    ['Circuits', [
      t('RC charging: capacitor voltage and current', [0, .05], [['v_C', 'V*(1 - exp(-t/(R*C)))', 'V'], ['i', 'V/R*exp(-t/(R*C))', 'A']], { V: [5, 1, 12, 'V'], R: [1000, 100, 10000, 'Ω'], C: [1e-5, 1e-6, 1e-4, 'F'] }),
      t('RL current rise: current and inductor voltage', [0, .005], [['i', 'V/R*(1 - exp(-R*t/L))', 'A'], ['v_L', 'V*exp(-R*t/L)', 'V']], { V: [10, 1, 24, 'V'], R: [100, 10, 1000, 'Ω'], L: [.1, .01, 1, 'H'] }),
      t('RLC, underdamped response', [0, .02], [['v', 'exp(-alpha*t)*(B_1*cos(omega_d*t) + B_2*sin(omega_d*t))', 'V']], { alpha: [200, 10, 1000, '1/s'], B_1: [10, -20, 20, 'V'], omega_d: [2000, 200, 10000, 'rad/s'], B_2: [0, -20, 20, 'V'] }, { note: 'α sets how fast it dies out and ω with subscript d how fast it rings. The two B values come from the starting voltage and current.' }),
      t('RLC: the three kinds of damping', [0, .02], [['v_over', '10.77*exp(-268*t) - 0.77*exp(-3732*t)', 'V'], ['v_crit', '10*(1 + 1000*t)*exp(-1000*t)', 'V'], ['v_under', '10*exp(-200*t)*(cos(980*t) + 0.204*sin(980*t))', 'V']], {}, { note: 'Capacitor voltage of a series RLC with no source, starting at 10 V: L = 100 mH, C = 10 µF, and R = 400\u00a0Ω, 200\u00a0Ω, then 40\u00a0Ω.' }),
      t('AC voltage, current and power', [0, .05], [['v', 'V_m*cos(omega*t)', 'V'], ['i', 'I_m*cos(omega*t - theta°)', 'A'], ['p', 'v*i', 'W']], { V_m: [170, 10, 340, 'V'], omega: [377, 100, 1000, 'rad/s'], I_m: [10, 1, 20, 'A'], theta: [30, -90, 90, '°'] }),
      t('House voltage, 60 Hz', [0, .05], [['v', '170*cos(377*t)', 'V']], {}),
      t('RC switched on at 2 ms', [0, .02], [['v_s', 'V*u(t - 2m)', 'V'], ['v_C', 'V*(1 - exp(-(t - 2m)/(R*C)))*u(t - 2m)', 'V']], { V: [5, 1, 12, 'V'], R: [1000, 100, 10000, 'Ω'], C: [3e-6, 1e-7, 1e-5, 'F'] }, { note: 'The source steps to V at 2 ms, so the capacitor’s curve uses t − 2 ms.' }),
      t('A 2 ms pulse from two steps', [0, .005], [['v', '5*(u(t - 1m) - u(t - 3m))', 'V']], {})]],
    ['Waves', [
      one('Sine: sin(x)', 'sin(x)'), one('Cosine: cos(x)', 'cos(x)'), one('Tangent: tan(x)', 'tan(x)'), one('Sine with π: sin(πx)', 'sin(pi*x)', {}, [-3, 3]),
      one('Sine wave: A sin(ωx + φ)', 'A*sin(omega*x + phi)', { A: [1, 0, 5], omega: [1, 0, 5], phi: [0, -3.1416, 3.1416] }), one('Cosine wave: A cos(ωx + φ)', 'A*cos(omega*x + phi)', { A: [1, 0, 5], omega: [1, 0, 5], phi: [0, -3.1416, 3.1416] }),
      one('Sine wave with 2π: a sin(2πx + b)', 'a*sin(2*pi*x + b)', { a: [1, 0, 5], b: [0, -3.1416, 3.1416] }, [-3, 3]), one('Tangent: A tan(ωx)', 'A*tan(omega*x)', { A: [1, 0, 5], omega: [1, 0, 5] }),
      one('Damped oscillation: A e^(−kx) cos(ωx)', 'A*exp(-k*x)*cos(omega*x)', { A: [1, 0, 5], k: [.3, 0, 2], omega: [4, 0, 10] }, [0, 10])]],
    ['Growth, decay and logs', [
      one('Exponential: A e^(kx)', 'A*exp(k*x)', { A: [1, 0, 5], k: [.5, -2, 2] }, [-5, 5]), one('Exponential decay: exp(−kx)', 'exp(-k*x)', { k: [1, 0, 10] }, [0, 5]),
      one('Natural log: ln(x)', 'ln(x)', {}, [0, 10]), one('Log base 10: log(x)', 'log(x)', {}, [0, 100]), one('Shifted log: A ln(x + b)', 'A*ln(x + b)', { A: [1, 0, 5], b: [1, 0, 5] }), one('Sigmoid: 1/(1 + e^(−kx))', '1/(1 + exp(-k*x))', { k: [1, .1, 5] })]],
    ['Curves', [
      one('Quadratic: ax² + bx + c', 'a*x^2 + b*x + c', { a: [1, -5, 5], b: [0, -5, 5], c: [0, -5, 5] }), one('Cubic: ax³ + bx² + cx + d', 'a*x^3 + b*x^2 + c*x + d', { a: [1, -5, 5], b: [0, -5, 5], c: [-4, -5, 5], d: [0, -5, 5] }, [-4, 4]),
      one('Gaussian: A e^(−(x−μ)²/(2σ²))', 'A*exp(-(x - mu)^2/(2*sigma^2))', { A: [1, 0, 5], mu: [0, -5, 5], sigma: [1, .1, 5] }), one('Lorentzian: a/(1 + (x/b)²)', 'a/(1 + (x/b)^2)', { a: [1, 0, 5], b: [1, .1, 5] }),
      one('Square root: √x', 'sqrt(x)', {}, [0, 10]), one('Absolute value: |x|', 'abs(x)')]]
  ];
})();
/* 21 readings of a resistor, invented as sample data, with lines above the headings as an instrument writes them */
const SAMPLE_CSV = 'Bench supply sweep\nDate,2026-12-28\nPart,470 ohm resistor\n\nV (V),I (A)\n' + Array.from({ length: 21 }, (_, i) => { const v = i * .5, e = [3, -5, 8, -2, 6, -9, 4, 1, -7, 5, -3, 9, -4, 2, -8, 7, -1, 3, -6, 5, -2][i] * 1e-5; return v + ',' + Math.max(0, v / 470 + e).toFixed(5); }).join('\n');
