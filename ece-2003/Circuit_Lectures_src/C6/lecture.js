/* ═══ LECTURE C6 · COMPLEX ALGEBRA AND PHASORS ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 02/C6_Complex_Algebra_and_Phasors_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Complex arithmetic by the circuit core (cAdd, cMul, cDiv) and the AC module (cPolar, cArgDeg). Phasors are peak values on
   the cosine reference: v(t) = Vm·cos(ωt + θ) ↔ V = Vm∠θ, v(t) = Re{V·e^{jωt}}. */
/* ═══ CONSTANTS ═══ */
const C6 = {
  A0: 3, B0: 4,                        /* slide 2 start: z = 3 + j4 */
  A_DEMO: -3,                          /* slide 2 Show me: z = −3 + j4 */
  AB_MAX: 10, AB_STEP: 0.5,            /* slide 2 slider limits and step */
  PX_PER_UNIT: 15,                     /* slide 2 plane: px per unit (10 → 150 px) */
  MA0: 4, PA0: 30, MB0: 2, PB0: 45,    /* slide 3 start: A = 4∠30°, B = 2∠45° */
  M_MAX: 5, M_STEP: 0.5, DEG_STEP: 15, /* slide 3 magnitude limit and steps; angle step (°) */
  MB_DEMO: 1, PB_DEMO: 90,             /* slide 3 Show me: B = 1∠90° = j, operation × */
  ARROW_MAX_PX: 150,                   /* slide 3: the longest arrow on screen is drawn this long (px) */
  MIN_SCALE: 2,                        /* slide 3: below this magnitude the scale stops growing */
  VM0: 8, TH0: 30,                     /* slide 4 start: v(t) = 8 cos(ωt + 30°) V */
  VM_MAX: 10, TH_DEMO: -90,            /* slide 4 limit (V) and Show me angle (°) */
  PX_PER_V4: 9,                        /* slide 4: px per volt (10 V → 90 px) */
  TURN_S: 4,                           /* slide 4: one display turn takes this long (s); the real ω is far faster */
  V1_0: 6, V2_0: 4, P2_0: 90,          /* slide 5 start: 6 cos ωt + 4 cos(ωt + 90°) V */
  V2_DEMO: 6, P2_DEMO: 120,            /* slide 5 Show me: 6 cos ωt + 6 cos(ωt + 120°) */
  PX_PER_V5: 7,                        /* slide 5: px per volt on the plane and the waveforms (20 V → 140 px) */
  WAVE_CYCLES: 1.5,                    /* slide 5: periods shown */
  ARC_R: 30                            /* angle arc radius (px) */
};

/* ═══ FIGURE HELPERS ═══ */
/** Arrow for z from (x0, y0) with dashed a and jb components and the angle arc; g is cleared first. Returns the tip. */
function rectPolar(g, x0, y0, z, px) {
  clear(g);
  if (Math.abs(z.re) * px > 2) symArrow(g, x0, y0, x0 + z.re * px, y0, 'comp');
  if (Math.abs(z.im) * px > 2) symArrow(g, x0 + z.re * px, y0, x0 + z.re * px, y0 - z.im * px, 'comp');
  const tip = phasorArrow(g, x0, y0, z, px, 'zarrow');
  if (cAbs(z) * px > C6.ARC_R + 8) {
    const half = cArgDeg(z) / 2 * RAD_PER_DEG, rl = C6.ARC_R + 12;          /* θ label at the middle of the arc */
    angleArc(g, x0, y0, C6.ARC_R, cArgDeg(z), 'arc'); svgText(g, x0 + rl * Math.cos(half), y0 - rl * Math.sin(half) + 5, 'θ', 'small');
  }
  return tip;
}

/** Rotating-phasor figure: plane on top, v(t) below with time running down, one period. Returns parts and draw(vm, th, t). */
function phasorWave(st) {
  const base = st.part(true), arm = st.part(), wave = st.part(), now = st.part();
  const x0 = 200, y0 = 110, top = 220, len = 140, px = C6.PX_PER_V4;
  phasorAxes(base, x0, y0, 110, 100, 'Re', 'Im');
  svgEl('line', { x1: x0, y1: top, x2: x0, y2: top + len + 4, 'class': 'axis' }, base);
  svgText(base, x0 + 6, top + len + 2, 't ↓ (one period)', 'small', 'start');
  svgText(base, 420, 60, 'The arrow V·e^{jωt} turns at ω.', 'small', 'start');
  svgText(base, 420, 80, 'Its shadow on the real axis is v(t).', 'small', 'start');
  svgText(base, 420, 260, 'v(t) = Re{V·e^{jωt}}', 'lbl', 'start');
  svgText(base, 420, 282, 'Turning slowed for the screen:', 'small', 'start');
  svgText(base, 420, 300, 'one turn in ' + C6.TURN_S + ' s.', 'small', 'start');
  return { base: base, arm: arm, wave: wave, now: now,
    /** Redraw for amplitude vm (V), phase th (°) and display time t (s). */
    draw: function (vm, th, t) {
      clear(wave); clear(arm); clear(now);
      const pts = [];
      for (let k = 0; k <= WAVE_SAMPLES; k++) { const u = k / WAVE_SAMPLES; pts.push((x0 + px * vm * Math.cos(2 * Math.PI * u + th * RAD_PER_DEG)).toFixed(1) + ',' + (top + u * len).toFixed(1)); }
      svgEl('polyline', { points: pts.join(' '), 'class': 'wave-v' }, wave);
      const V = cPolar(vm, th);
      const tp = phasorArrow(wave, x0, y0, V, px, 'comp');                     /* the phasor itself: the arrow at t = 0 */
      svgText(wave, tp[0] + 6, tp[1] - 6, 'V at t = 0', 'small', 'start');
      const u = (t / C6.TURN_S) % 1, ang = th + 360 * u, rot = cPolar(vm, ang);
      const tip = phasorArrow(arm, x0, y0, rot, px, 'varrow');
      const yd = top + u * len, xd = x0 + px * rot.re;
      svgEl('line', { x1: tip[0], y1: tip[1], x2: xd, y2: yd, 'class': 'tmark' }, now);
      svgEl('circle', { cx: xd, cy: yd, r: 4.5, 'class': 'ptdot' }, now);
      svgEl('circle', { cx: xd, cy: y0, r: 3.5, 'class': 'ptdot' }, now);
    } };
}

/** Phasor sum V1 + V2 (tip to tail) on a plane and the three waveforms; returns parts and draw(v1, v2, th2). */
function sumFigure(st) {
  const base = st.part(true), plane = st.part(), waves = st.part();
  const x0 = 160, y0 = 186, px = C6.PX_PER_V5, wx = 340, wy = 40, ww = 280, wh = 290;
  phasorAxes(base, x0, y0, 150, 150, 'Re', 'Im');
  waveAxes(base, wx, wy, ww, wh, 'v (V)');
  [['wave', 'v₁'], ['wave-2', 'v₂'], ['wave-v', 'v₁ + v₂']].forEach(function (k, n) {      /* legend: line swatch and name */
    const lx = wx + 10 + n * 95, ly = wy + wh + 26;
    svgEl('line', { x1: lx, y1: ly, x2: lx + 28, y2: ly, 'class': k[0] }, base); svgText(base, lx + 34, ly + 5, k[1], 'small', 'start');
  });
  return { base: base, plane: plane, waves: waves,
    /** Redraw for V1 = v1∠0°, V2 = v2∠th2. */
    draw: function (v1, v2, th2) {
      clear(plane); clear(waves);
      const P1 = cx(v1), P2 = cPolar(v2, th2), S = cAdd(P1, P2);
      const t1 = phasorArrow(plane, x0, y0, P1, px, 'comp');
      if (v1 > 0) svgText(plane, t1[0], y0 + 18, 'V₁', 'small');
      const t2 = phasorArrow(plane, t1[0], t1[1], P2, px, 'comp');
      if (v2 > 0) svgText(plane, t2[0] + 6, t2[1] - 4, 'V₂', 'small', 'start');
      const ts = phasorArrow(plane, x0, y0, S, px, 'varrow');
      const ls = Math.hypot(ts[0] - x0, ts[1] - y0);
      if (ls > 1) { const nx = (ts[1] - y0) / ls, ny = -(ts[0] - x0) / ls;      /* label beside the middle of the sum arrow, on its left */
        svgText(plane, (x0 + ts[0]) / 2 + nx * 16, (y0 + ts[1]) / 2 + ny * 16 + 5, 'V₁ + V₂', 'lbl t-volt', nx < 0 ? 'end' : 'start'); }
      waveTrace(waves, wx, wy, ww, wh, v1, 0, C6.WAVE_CYCLES, px, 'wave');
      waveTrace(waves, wx, wy, ww, wh, v2, th2, C6.WAVE_CYCLES, px, 'wave-2');
      waveTrace(waves, wx, wy, ww, wh, cAbs(S), cArgDeg(S), C6.WAVE_CYCLES, px, 'wave-v');
      return S;
    } };
}

/** Slider for an angle in degrees. */
function angleSlider(label, aria, value, onInput) {
  return slider({ label: label, aria: aria, min: -180, max: 180, step: C6.DEG_STEP, value: value, show: function (x) { return fmt1(x) + '°'; }, onInput: onInput });
}

/** Slider for a peak amplitude in volts, 0 to VM_MAX. */
function voltSlider(label, aria, value, onInput) {
  return slider({ label: label, aria: aria, min: 0, max: C6.VM_MAX, step: C6.M_STEP, value: value, show: function (x) { return fmt(x, 'V'); }, onInput: onInput });
}

/** Number to one decimal, then the unit-free polar form (for dimensionless complex numbers). */
function polarText(z) { return cAbs(z) < ZERO_FLOOR ? '0.0' : fmt1(cAbs(z)) + '∠' + fmtDeg(cArgDeg(z)); }
/** Unit-free rectangular form "3.0 + j4.0". */
function rectText(z) { return fmt1(z.re) + (z.im < 0 && fmt1(-z.im) !== '0.0' ? ' − j' : ' + j') + fmt1(Math.abs(z.im)); }

/* ═══ SLIDES ═══ */
const C6_SLIDES = [
  { kind: 'opening', title: 'Complex Algebra and Phasors',
    objectives: ['convert a complex number between rectangular form a + jb and polar form r∠θ, putting θ in the right quadrant, and add, multiply and divide complex numbers;',
      'write a sinusoid v(t) = Vm cos(ωt + θ) as the phasor V = Vm∠θ and back, using sin x = cos(x − 90°);',
      'add sinusoids of the same frequency by adding their phasors.'],
    misconception: 'two sinusoids add by adding their amplitudes.',
    build: function (st) {
      const f = phasorWave(st);
      f.draw(C6.VM0, C6.TH0, 0);
      st.caption('A turning arrow and its shadow on the real axis: the picture behind every phasor.');
      return { cues: { 1: [f.arm, f.wave] } };
    } },

  { kind: 'teach', title: 'Rectangular and polar form',
    text: ['A complex number z = a + jb is a point in the complex plane, with j = √−1. Its polar form is z = r∠θ: r = √(a² + b²) is the distance from the origin and θ the angle from the positive real axis.',
      'Back again: a = r cos θ and b = r sin θ. A calculator’s tan⁻¹(b/a) only gives angles between −90° and 90°: when a < 0, add 180°.'],
    predict: { q: 'z = 3 + j4 = 5∠53.1°. Change it to −3 + j4. The angle becomes…',
      options: ['−53.1°', '126.9°', '53.1°'], correct: 1,
      explain: 'The point moves into the second quadrant (a < 0, b > 0). tan⁻¹(4/−3) gives −53.1°, but adding 180° puts it where it really is: 126.9°.' },
    build: function (st) {
      const base = st.part(true), zg = st.part();
      const x0 = 200, y0 = 186;
      phasorAxes(base, x0, y0, 175, 165, 'Re', 'Im');
      [['II', -1, 1], ['I', 1, 1], ['III', -1, -1], ['IV', 1, -1]].forEach(function (q) { svgText(base, x0 + q[1] * 130, y0 - q[2] * 130, q[0], 'small'); });
      let a = C6.A0, b = C6.B0;
      const rr = readout('z, polar'), rc = readout('Calculator tan⁻¹(b/a)'), rq = readout('Angle θ (quadrant checked)');
      const eq = st.eq();
      /** Redraw z and refresh the readouts and equations. */
      function update() {
        const z = cx(a, b);
        const tip = rectPolar(zg, x0, y0, z, C6.PX_PER_UNIT);
        if (cAbs(z) > 0) svgText(zg, tip[0] + (a >= 0 ? 8 : -8), tip[1] - 8, 'z = ' + rectText(z), 'lbl', a >= 0 ? 'start' : 'end');
        rr.set(polarText(z));
        rc.set(a === 0 ? 'undefined (a = 0)' : fmtDeg(Math.atan(b / a) / RAD_PER_DEG), a < 0);
        rq.set(cAbs(z) === 0 ? 'undefined (z = 0)' : fmtDeg(cArgDeg(z)));
        clear(eq);
        eq.appendChild(M.math(M.i('r'), M.o('='), mm('msqrt', [M.sup(M.i('a'), M.n('2')), M.o('+'), M.sup(M.i('b'), M.n('2'))]), M.o('='), M.n(fmt1(cAbs(z)))));
        eq.appendChild(M.math(M.i('θ'), M.o('='), M.sup(M.u('tan'), M.row(M.o('−'), M.n('1'))), M.frac(M.i('b'), M.i('a')), a < 0 ? M.row(M.o('+'), M.n('180°')) : M.row(), M.o('='), M.n(cAbs(z) === 0 ? 'undefined' : fmtDeg(cArgDeg(z)))));
        eq.appendChild(M.math(M.i('z'), M.o('='), M.n(rectText(z)), M.o('='), M.n(polarText(z))));
      }
      const sa = st.add(slider({ label: 'Real part a', aria: 'Real part a', min: -C6.AB_MAX, max: C6.AB_MAX, step: C6.AB_STEP, value: a, show: fmt1, onInput: function (x) { a = x; update(); } }));
      st.add(slider({ label: 'Imaginary part b', aria: 'Imaginary part b', min: -C6.AB_MAX, max: C6.AB_MAX, step: C6.AB_STEP, value: b, show: fmt1, onInput: function (x) { b = x; update(); } }));
      [rr, rc, rq].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('The complex plane, 15 px per unit; quadrants I–IV marked. Dashed: the parts a and jb; the arc marks θ.');
      return { cues: { 1: [zg, rr.el], 2: [rc.el, rq.el] }, demo: function () { sa.set(C6.A_DEMO); } };
    } },

  { kind: 'teach', title: 'Add, multiply, divide',
    text: ['Add and subtract in rectangular form: add the real parts and the imaginary parts.',
      'Multiply and divide in polar form: (r₁∠θ₁)(r₂∠θ₂) = r₁r₂∠(θ₁ + θ₂) and (r₁∠θ₁)/(r₂∠θ₂) = (r₁/r₂)∠(θ₁ − θ₂). Since j = 1∠90°, multiplying by j turns a number by 90°.'],
    predict: { q: 'Multiply A = 4∠30° by B = 1∠90° (that is, by j). The result is…',
      options: ['4∠30°', '4∠120°', '5∠120°'], correct: 1,
      explain: 'The magnitudes multiply (4 × 1 = 4) and the angles add (30° + 90° = 120°): multiplying by j only turns the arrow by 90°.' },
    build: function (st) {
      const base = st.part(true), ar = st.part();
      const x0 = 300, y0 = 186;
      phasorAxes(base, x0, y0, 280, 170, 'Re', 'Im');
      let ma = C6.MA0, pa = C6.PA0, mb = C6.MB0, pb = C6.PB0, op = 'add';
      const rA = readout('A'), rB = readout('B'), rR = readout('Result');
      const eq = st.eq();
      /** Compute the operation, redraw the three arrows and refresh the readouts. */
      function update() {
        const A = cPolar(ma, pa), B = cPolar(mb, pb);
        const R = op === 'add' ? cAdd(A, B) : op === 'mul' ? cMul(A, B) : (cAbs(B) === 0 ? null : cDiv(A, B));
        const big = Math.max(ma, mb, R ? cAbs(R) : 0, C6.MIN_SCALE), px = C6.ARROW_MAX_PX / big;
        clear(ar);
        const ta = phasorArrow(ar, x0, y0, A, px, 'comp'); if (ma > 0) svgText(ar, ta[0] + 6, ta[1] - 4, 'A', 'lbl', 'start');
        const tb = phasorArrow(ar, x0, y0, B, px, 'comp'); if (mb > 0) svgText(ar, tb[0] + 6, tb[1] + 14, 'B', 'lbl', 'start');
        const name = op === 'add' ? 'A + B' : op === 'mul' ? 'A × B' : 'A ÷ B';
        if (R) { const tr = phasorArrow(ar, x0, y0, R, px, 'zarrow'); if (cAbs(R) > 0) svgText(ar, tr[0] + 8, tr[1] - 8, name, 'lbl', 'start'); }
        else svgText(ar, 450, 60, 'B = 0: division by zero is undefined', 'lbl t-err');
        svgText(ar, 630, 352, 'scale: ' + fmt1(big) + ' = ' + C6.ARROW_MAX_PX + ' px', 'small', 'end');
        rA.set(rectText(A) + ' = ' + polarText(A)); rB.set(rectText(B) + ' = ' + polarText(B));
        rR.set(R ? rectText(R) + ' = ' + polarText(R) : 'undefined (B = 0)', !R);
        clear(eq);
        if (op === 'add') {
          eq.appendChild(M.math(M.i('A'), M.o('+'), M.i('B'), M.o('='), M.n('(' + rectText(A) + ')'), M.o('+'), M.n('(' + rectText(B) + ')')));
          eq.appendChild(M.math(M.o('='), M.n(rectText(R))));
        }
        else if (op === 'mul') {
          eq.appendChild(M.math(M.i('A'), M.o('×'), M.i('B'), M.o('='), M.n(fmt1(ma) + ' × ' + fmt1(mb)), M.o('∠'), M.n('(' + fmt1(pa) + '° + ' + fmt1(pb) + '°)')));
          eq.appendChild(M.math(M.o('='), M.n(polarText(R))));
        } else {
          eq.appendChild(M.math(M.i('A'), M.o('÷'), M.i('B'), M.o('='), R ? M.row(M.n(fmt1(ma) + ' ÷ ' + fmt1(mb)), M.o('∠'), M.n('(' + fmt1(pa) + '° − ' + fmt1(pb) + '°)')) : M.n('undefined (B = 0)')));
          if (R) eq.appendChild(M.math(M.o('='), M.n(polarText(R))));
        }
      }
      st.add(slider({ label: '|A|', aria: 'Magnitude of A', min: 0, max: C6.M_MAX, step: C6.M_STEP, value: ma, show: fmt1, onInput: function (x) { ma = x; update(); } }));
      st.add(angleSlider('Angle of A', 'Angle of A in degrees', pa, function (x) { pa = x; update(); }));
      const sMb = st.add(slider({ label: '|B|', aria: 'Magnitude of B', min: 0, max: C6.M_MAX, step: C6.M_STEP, value: mb, show: fmt1, onInput: function (x) { mb = x; update(); } }));
      const sPb = st.add(angleSlider('Angle of B', 'Angle of B in degrees', pb, function (x) { pb = x; update(); }));
      const so = st.add(segmented({ label: 'Operation', options: [{ value: 'add', label: 'A + B' }, { value: 'mul', label: 'A × B' }, { value: 'div', label: 'A ÷ B' }], value: op, onChange: function (x) { op = x; update(); } }));
      [rA, rB, rR].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Dashed: A and B; solid: the result. The longest arrow on screen sets the scale (shown at the bottom right).');
      return { cues: { 1: [ar, rR.el], 2: [ar, rR.el, eq] }, demo: function () { sMb.set(C6.MB_DEMO); sPb.set(C6.PB_DEMO); so.set('mul'); } };
    } },

  { kind: 'teach', title: 'The phasor',
    text: ['A sinusoid v(t) = Vm cos(ωt + θ) is the shadow on the real axis of an arrow of length Vm turning at ω: v(t) = Re{V e^{jωt}}, with V = Vm∠θ.',
      'Every voltage and current in a circuit driven at one frequency turns at the same ω, so ω can be left out. The phasor V = Vm∠θ keeps only the amplitude and the phase. A sine is first written as a cosine: sin x = cos(x − 90°).'],
    predict: { q: 'Set θ = −90°. The waveform v(t) = Vm cos(ωt − 90°) is the same as…',
      options: ['Vm sin ωt', '−Vm sin ωt', 'Vm cos ωt'], correct: 0,
      explain: 'cos(x − 90°) = sin x, so Vm cos(ωt − 90°) = Vm sin ωt. Its phasor is Vm∠−90°: a sine is a cosine 90° behind.' },
    build: function (st) {
      const f = phasorWave(st);
      let vm = C6.VM0, th = C6.TH0, t = 0;
      const rp = readout('Phasor V', 'v-volt'), rt = readout('v(t)', 'v-volt');
      const eq = st.eq();
      /** Refresh the readouts and the equations for the current amplitude and phase. */
      function update() {
        f.draw(vm, th, t);
        const V = cPolar(vm, th);
        rp.set(fmtPhasor(V, 'V'));
        rt.set(fmt1(vm) + ' cos(ωt ' + (th < 0 ? '− ' : '+ ') + fmt1(Math.abs(th)) + '°) V');
        clear(eq);
        eq.appendChild(M.math(M.i('v'), M.o('('), M.i('t'), M.o(')'), M.o('='), M.s('V', 'm'), M.u('cos'), M.o('('), M.i('ω'), M.i('t'), M.o('+'), M.i('θ'), M.o(')'), M.o('↔'), M.i('V'), M.o('='), M.s('V', 'm'), M.o('∠'), M.i('θ')));
        eq.appendChild(M.math(M.i('V'), M.o('='), M.c('v-volt', M.n(fmtPhasor(V, 'V'))), M.o('='), M.c('v-volt', M.n(fmtComplex(V, 'V')))));
      }
      st.add(voltSlider('Amplitude V_{m}', 'Peak amplitude in volts', vm, function (x) { vm = x; update(); }));
      const sTh = st.add(angleSlider('Phase θ', 'Phase angle in degrees', th, function (x) { th = x; update(); }));
      [rp, rt].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.animate(function (dt) { t += dt; f.draw(vm, th, t); });
      st.caption('Top: the turning arrow (blue) and the phasor V, its position at t = 0 (dashed). Below: v(t), time running down. 9 px per volt.');
      return { cues: { 1: [f.arm, f.now], 2: [f.wave, rp.el], 3: [f.wave, rt.el] }, demo: function () { sTh.set(C6.TH_DEMO); } };
    } },

  { kind: 'teach', title: 'Adding sinusoids with phasors',
    text: ['Two sinusoids of the same frequency add to a sinusoid of that frequency. Its phasor is the sum of their phasors: add them as complex numbers, tip to tail.',
      'The peak of the sum is |V₁ + V₂|. It equals V₁ + V₂ only when the two are in phase.'],
    predict: { q: 'v₁ = 6 cos ωt V and v₂ = 6 cos(ωt + 120°) V. The peak of v₁ + v₂ is…',
      options: ['12 V', '6 V', '0 V'], correct: 1,
      explain: '6∠0° + 6∠120° = (6 − 3) + j5.2 = 6∠60° V. The peak is 6 V, not 12 V: the two are far out of phase and partly cancel.' },
    build: function (st) {
      const f = sumFigure(st);
      let v1 = C6.V1_0, v2 = C6.V2_0, p2 = C6.P2_0;
      const rs = readout('V₁ + V₂', 'v-volt'), rk = readout('Peak of v₁ + v₂', 'v-volt'), ra = readout('V₁ + V₂ amplitudes added');
      const eq = st.eq();
      /** Add the phasors, redraw and refresh. */
      function update() {
        const S = f.draw(v1, v2, p2);
        rs.set(cAbs(S) > ZERO_FLOOR ? fmtPhasor(S, 'V') : '0.0 V'); rk.set(fmt(cAbs(S), 'V')); ra.set(fmt(v1 + v2, 'V'));
        clear(eq);
        eq.appendChild(M.math(M.s('V', '1'), M.o('+'), M.s('V', '2'), M.o('='), M.n(fmtPhasor(cx(v1), 'V')), M.o('+'), M.n(fmtPhasor(cPolar(v2, p2), 'V'))));
        eq.appendChild(M.math(M.o('='), M.c('v-volt', M.n(fmtComplex(S, 'V'))), M.o('='), M.c('v-volt', M.n(cAbs(S) > ZERO_FLOOR ? fmtPhasor(S, 'V') : '0.0 V'))));
      }
      st.add(voltSlider('Amplitude V₁ (angle 0°)', 'Amplitude of v1 in volts', v1, function (x) { v1 = x; update(); }));
      const s2 = st.add(voltSlider('Amplitude V₂', 'Amplitude of v2 in volts', v2, function (x) { v2 = x; update(); }));
      const sp = st.add(angleSlider('Phase of V₂', 'Phase of v2 in degrees', p2, function (x) { p2 = x; update(); }));
      [rs, rk, ra].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Left: V₁ and V₂ tip to tail (dashed) and their sum (blue), 7 px per volt. Right: v₁, v₂ and v₁ + v₂ over 1.5 periods, same scale.');
      return { cues: { 1: [f.plane, rs.el], 2: [f.waves, rk.el, ra.el] }, demo: function () { s2.set(C6.V2_DEMO); sp.set(C6.P2_DEMO); } };
    } },

  { kind: 'teach', title: 'Your turn: add two sinusoids',
    text: ['Write each sinusoid as a cosine, turn each into a phasor, add them in rectangular form and take the magnitude. Then check your answer on the figure.'],
    yourTurn: { q: 'v₁ = 8 cos ωt V and v₂ = 6 sin ωt V. What is the peak value of v₁ + v₂, in V?', unit: 'V',
      answer: 10, errors: [
        { value: 14, msg: 'That adds the amplitudes. The two are 90° apart, so add the phasors 8∠0° and 6∠−90°.' },
        { value: 2, msg: 'That subtracts the amplitudes. Add the phasors 8∠0° and 6∠−90° as complex numbers.' }],
      right: 'Right: 6 sin ωt = 6 cos(ωt − 90°), so V₁ + V₂ = 8∠0° + 6∠−90° = 8 − j6 = 10∠−36.9° V. The peak is 10 V.',
      wrong: 'First write v₂ as a cosine: sin x = cos(x − 90°).',
      solution: 'V₁ = 8∠0° V; V₂ = 6∠−90° V. V₁ + V₂ = 8 − j6 V; |8 − j6| = √(64 + 36) = 10 V, so v₁ + v₂ = 10 cos(ωt − 36.9°) V.' },
    build: function (st) {
      const f = sumFigure(st);
      let v1 = C6.V1_0, v2 = C6.V2_0, p2 = C6.P2_0;
      const rs = readout('V₁ + V₂', 'v-volt'), rk = readout('Peak of v₁ + v₂', 'v-volt');
      /** Add the phasors, redraw and refresh. */
      function update() { const S = f.draw(v1, v2, p2); rs.set(cAbs(S) > ZERO_FLOOR ? fmtPhasor(S, 'V') : '0.0 V'); rk.set(fmt(cAbs(S), 'V')); }
      st.add(voltSlider('Amplitude V₁ (angle 0°)', 'Amplitude of v1 in volts', v1, function (x) { v1 = x; update(); }));
      st.add(voltSlider('Amplitude V₂', 'Amplitude of v2 in volts', v2, function (x) { v2 = x; update(); }));
      st.add(angleSlider('Phase of V₂', 'Phase of v2 in degrees', p2, function (x) { p2 = x; update(); }));
      [rs, rk].forEach(function (r) { st.add(r); });
      update();
      st.caption('Left: V₁ and V₂ tip to tail (dashed) and their sum (blue), 7 px per volt. Right: v₁, v₂ and v₁ + v₂, same scale.');
      return { cues: { 1: [f.plane, rk.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'num', q: 'What is the angle of −4 + j3, in degrees?', unit: '°', answer: 143.13,
        errors: [{ value: -36.87, msg: 'That is what tan⁻¹(3/−4) gives on a calculator. The point is in the second quadrant: add 180° (slide 2).' },
          { value: 36.87, msg: 'The real part is negative, so the point is in the second quadrant (slide 2).' }],
        right: 'Right: tan⁻¹(3/−4) = −36.9°, plus 180° for the second quadrant: 143.1°. So −4 + j3 = 5∠143.1°.', wrong: 'Find the quadrant first, then the angle (slide 2).' },
      { type: 'mc', q: 'v(t) = 5 sin(ωt + 30°) V. Its phasor (cosine reference) is…', options: ['5∠30° V', '5∠−60° V', '5∠120° V'], correct: 1,
        right: 'Right: sin x = cos(x − 90°), so v(t) = 5 cos(ωt − 60°) V and V = 5∠−60° V (slide 4).', wrong: 'Write the sine as a cosine first: sin x = cos(x − 90°) (slide 4).' },
      { type: 'num', q: 'What is the peak value of 5 cos ωt + 5 cos(ωt − 60°) V, in V?', unit: 'V', answer: 8.66,
        errors: [{ value: 10, msg: 'That adds the amplitudes. Add the phasors 5∠0° and 5∠−60° (slide 5).' }],
        right: 'Right: 5∠0° + 5∠−60° = 7.5 − j4.33 = 8.66∠−30° V. The peak is 8.66 V.', wrong: 'Add the two phasors as complex numbers, then take the magnitude (slide 5).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['A phasor turns a sinusoid into one complex number. Sinusoids of one frequency then add, subtract, multiply and divide as complex numbers: rectangular form for adding, polar form for multiplying.'],
    equations: [
      { label: 'Polar form', slide: 2, math: function () { return M.math(M.i('a'), M.o('+'), M.i('j'), M.i('b'), M.o('='), M.i('r'), M.o('∠'), M.i('θ'), M.o(','), M.i('r'), M.o('='), mm('msqrt', [M.sup(M.i('a'), M.n('2')), M.o('+'), M.sup(M.i('b'), M.n('2'))])); } },
      { label: 'Rectangular', slide: 2, math: function () { return M.math(M.i('a'), M.o('='), M.i('r'), M.u('cos'), M.i('θ'), M.o(','), M.i('b'), M.o('='), M.i('r'), M.u('sin'), M.i('θ')); } },
      { label: 'Multiply', slide: 3, math: function () { return M.math(M.row(M.s('r', '1'), M.o('∠'), M.s('θ', '1')), M.row(M.s('r', '2'), M.o('∠'), M.s('θ', '2')), M.o('='), M.s('r', '1'), M.s('r', '2'), M.o('∠'), M.o('('), M.s('θ', '1'), M.o('+'), M.s('θ', '2'), M.o(')')); } },
      { label: 'Phasor', slide: 4, math: function () { return M.math(M.s('V', 'm'), M.u('cos'), M.o('('), M.i('ω'), M.i('t'), M.o('+'), M.i('θ'), M.o(')'), M.o('↔'), M.s('V', 'm'), M.o('∠'), M.i('θ')); } },
      { label: 'Sine to cosine', slide: 4, math: function () { return M.math(M.u('sin'), M.i('x'), M.o('='), M.u('cos'), M.o('('), M.i('x'), M.o('−'), M.n('90°'), M.o(')')); } },
      { label: 'Adding sinusoids', slide: 5, math: function () { return M.math(M.s('v', '1'), M.o('+'), M.s('v', '2'), M.o('↔'), M.s('V', '1'), M.o('+'), M.s('V', '2')); } }
    ],
    next: { title: 'C7 · Resistors, Capacitors and Inductors', file: 'C7_Resistors_Capacitors_and_Inductors_v1.0.0.html' },
    seeAlso: [{ title: 'Phasors and Impedance (animation)', file: '../../Phasors and Impedance Fall2026.html' }] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C6', title: 'Complex Algebra and Phasors', slides: C6_SLIDES };
