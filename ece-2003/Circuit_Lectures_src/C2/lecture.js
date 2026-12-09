/* ═══ LECTURE C2 · THE LUMPED CIRCUIT MODEL ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C2_Lumped_Circuit_Model_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Wavelengths come from the core (wavelength, SPEED_OF_LIGHT, LUMPED_FRACTION); circuit values from solveDC. */
/* ═══ CONSTANTS ═══ */
const C2 = {
  LOG_MIN: -3, LOG_MAX: 6,         /* slide 2 axis: 10^-3 m (1 mm) to 10^6 m (1000 km) */
  AX_X0: 50, AX_PX: 60, AX_Y: 210, /* axis origin (px), px per decade, axis height (px) */
  F_EXP0: 6,                       /* slide 2 start: f = 10^6 Hz */
  F_EXP_DC: -1,                    /* slider position that means DC (f = 0) */
  SIZES: [{ d: 0.01, label: '1 cm chip' }, { d: 0.1, label: '10 cm board' }, { d: 10, label: '10 m wiring' }, { d: 1e5, label: '100 km line' }],
  VS0: 6, R: 300, RL: 600          /* slides 3–4: source (V), series resistor (Ω), load (Ω) */
};

/* ═══ FIGURE HELPERS ═══ */
/** x position (px) of a length d (m) on the log axis of slide 2. */
function axisX(d) { return C2.AX_X0 + (Math.log10(d) - C2.LOG_MIN) * C2.AX_PX; }

/** Source, series resistor R and terminals a, b; returns the parts for cues. */
function sourceAndR(st) {
  const base = st.part(true), src = st.part(), res = st.part(), term = st.part();
  symVSource(src, 110, 120, 110, 260); svgText(src, 70, 196, 'v_{s}', 'lbl t-volt');
  symWire(base, [[110, 120], [110, 80], [170, 80]]);
  symResistor(res, 170, 80, 330, 80); svgText(res, 250, 60, 'R = ' + fmt(C2.R, 'Ω'), 'lbl');
  symWire(base, [[330, 80], [420, 80]]);
  symWire(base, [[420, 300], [110, 300], [110, 260]]);
  svgEl('circle', { cx: 420, cy: 80, r: 5, 'class': 'src' }, term); svgText(term, 420, 64, 'a', 'lbl');
  svgEl('circle', { cx: 420, cy: 300, r: 5, 'class': 'src' }, term); svgText(term, 420, 330, 'b', 'lbl');
  return { src: src, res: res, term: term, base: base };
}

/* ═══ SLIDES ═══ */
const C2_SLIDES = [
  { kind: 'opening', title: 'The Lumped Circuit Model',
    objectives: ['decide whether a circuit may be treated as lumped by comparing its size with a tenth of the wavelength;',
      'model an open circuit and a short circuit, and find the voltage and current at each;',
      'treat a switch as an open circuit or a short circuit.'],
    misconception: 'an open circuit has no voltage across it, because no current flows through it.',
    build: function (st) {
      const base = st.part(true), ruler = st.part();
      symVSource(base, 110, 120, 110, 260); svgText(base, 70, 196, 'v_{s}', 'lbl t-volt');
      symWire(base, [[110, 120], [110, 80], [430, 80]]); symResistor(base, 430, 80, 430, 300); svgText(base, 452, 196, 'lamp', 'lbl', 'start');
      symWire(base, [[430, 300], [110, 300], [110, 260]]);
      symArrow(ruler, 270, 340, 110, 340, 'varrow'); symArrow(ruler, 270, 340, 430, 340, 'varrow');
      svgText(ruler, 270, 362, 'size of the circuit, d', 'small');
      st.caption('The source-and-lamp circuit from C1. Is it small enough to be “lumped”?');
      return { cues: { 1: [ruler] } };
    } },

  { kind: 'teach', title: 'Lumped or not? Compare the size with the wavelength',
    text: ['A lumped element is small compared with the wavelength of the signals in it, so the current entering one end leaves the other at the same instant.',
      'Rule of thumb: the circuit is lumped while its size d is less than a tenth of the wavelength. At DC (f = 0) the wavelength is infinite, so every circuit is lumped.'],
    predict: { q: 'A 10 cm circuit board runs at 1 MHz. Raise the frequency to 1 GHz. The board is…',
      options: ['still lumped', 'no longer lumped'], correct: 1,
      explain: 'At 1 GHz the wavelength is about 30 cm, so a tenth of it is about 3 cm: the 10 cm board is longer than that.' },
    build: function (st) {
      const axis = st.part(true), zones = st.part(), lam = st.part(), dm = st.part();
      const y = C2.AX_Y, xEnd = axisX(Math.pow(10, C2.LOG_MAX));
      const zOk = svgEl('rect', { y: y - 110, height: 110, 'class': 'zoneOk' }, zones), zNo = svgEl('rect', { y: y - 110, height: 110, 'class': 'zoneNo' }, zones);
      const okTxt = svgText(zones, 0, y - 88, 'lumped', 'lbl', 'middle'), noTxt = svgText(zones, 0, y - 88, 'distributed', 'lbl', 'middle');
      symWire(axis, [[C2.AX_X0, y], [xEnd, y]], 'axis');
      ['1 mm', '1 cm', '10 cm', '1 m', '10 m', '100 m', '1 km', '10 km', '100 km', '1000 km'].forEach(function (t, k) {
        const x = axisX(Math.pow(10, C2.LOG_MIN + k));
        svgEl('line', { x1: x, y1: y, x2: x, y2: y + 6, 'class': 'axis' }, axis); svgText(axis, x, y + 22, t, 'small');
      });
      svgText(axis, C2.AX_X0, y + 44, 'length on a logarithmic scale (each step is ten times the last)', 'small', 'start');
      const lamG = svgEl('g', {}, lam), dG = svgEl('g', {}, dm);
      let e = C2.F_EXP0, d = C2.SIZES[1].d;
      const rl = readout('Wavelength, λ = c/f', 'v-volt'), r10 = readout('A tenth of it, λ/10', 'v-volt'), rd = readout('Circuit size, d'), rv = readout('Verdict');
      const eq = st.eq();
      /** Recompute λ and redraw the markers and zones. */
      function update() {
        const f = e <= C2.F_EXP_DC ? 0 : Math.pow(10, e), lambda = wavelength(f), tenth = lambda * LUMPED_FRACTION;
        const lumped = d < tenth;
        const xT = Math.min(Math.max(isFinite(tenth) ? axisX(tenth) : xEnd, C2.AX_X0), xEnd);
        zOk.setAttribute('x', C2.AX_X0); zOk.setAttribute('width', xT - C2.AX_X0);
        zNo.setAttribute('x', xT); zNo.setAttribute('width', xEnd - xT);
        okTxt.setAttribute('x', (C2.AX_X0 + xT) / 2); noTxt.setAttribute('x', (xT + xEnd) / 2);
        okTxt.style.display = xT - C2.AX_X0 > 70 ? '' : 'none'; noTxt.style.display = xEnd - xT > 90 ? '' : 'none';
        clear(lamG);
        if (xT < xEnd) { svgEl('line', { x1: xT, y1: y - 120, x2: xT, y2: y + 4, 'class': 'axis', 'stroke-dasharray': '6 4' }, lamG); svgText(lamG, xT, y - 126, 'λ/10', 'lbl t-volt'); }
        else { symArrow(lamG, xEnd - 70, y - 126, xEnd + 10, y - 126, 'varrow'); svgText(lamG, xEnd - 76, y - 121, 'λ/10 is off the scale', 'small', 'end'); }
        clear(dG); const xd = axisX(d);
        svgEl('polygon', { points: [[xd, y - 2], [xd - 8, y - 18], [xd + 8, y - 18]].map(function (p) { return p.join(','); }).join(' '), 'class': 'dot' }, dG);
        svgText(dG, xd, y - 26, 'd', 'lbl');
        rl.set(isFinite(lambda) ? fmt(lambda, 'm') : '∞ (DC)'); r10.set(isFinite(tenth) ? fmt(tenth, 'm') : '∞ (DC)'); rd.set(fmt(d, 'm'));
        rv.set(lumped ? 'lumped: d < λ/10' : 'distributed: d ≥ λ/10');
        clear(eq);
        eq.appendChild(M.math(M.c('v-volt', M.i('λ')), M.o('='), M.frac(M.i('c'), M.i('f')), M.o('='),
          M.frac(M.n('2.998 × 10⁸ m/s'), M.n(f ? fmt(f, 'Hz') : '0.0 Hz')), M.o('='), M.c('v-volt', M.n(isFinite(lambda) ? fmt(lambda, 'm') : '∞'))));
      }
      const sF = st.add(slider({ label: 'Frequency f', aria: 'Signal frequency, logarithmic scale', min: C2.F_EXP_DC, max: 10, step: 0.1, value: e,
        show: function (v) { return v <= C2.F_EXP_DC ? '0.0 Hz (DC)' : fmt(Math.pow(10, v), 'Hz'); }, onInput: function (v) { e = v; update(); } }));
      const sD = st.add(segmented({ label: 'Circuit size d', options: C2.SIZES.map(function (s) { return { value: s.d, label: s.label }; }), value: d, onChange: function (v) { d = v; update(); } }));
      [rl, r10, rd, rv].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('c = 2.998 × 10^{8} m/s is the free-space speed. In cables and boards signals travel slower (often half to two-thirds of c), so λ is shorter there.');
      return { cues: { 1: [dm, rd.el], 2: [lam, r10.el], 3: [zones, rv.el] }, demo: function () { sD.set(C2.SIZES[1].d); sF.set(9); } };
    } },

  { kind: 'teach', title: 'Open circuit and short circuit',
    text: ['An open circuit is a break: no current can flow through it, i = 0, whatever the voltage across it.',
      'A short circuit is an ideal wire: there is no voltage across it, v = 0, whatever the current through it.'],
    predict: { q: 'Leave terminals a–b open. The voltage v_{ab} across the open is…',
      options: ['0 V', 'equal to v_{s}', 'half of v_{s}'], correct: 1,
      explain: 'No current flows, so there is no drop across R (R·i = 0) and the whole source voltage appears across the open terminals.' },
    build: function (st) {
      const f = sourceAndR(st), load = st.part(), meas = st.part();
      symArrow(meas, 345, 102, 395, 102, 'iarrow'); svgText(meas, 370, 124, 'i', 'lbl t-curr');
      symPolarity(meas, 505, 140, 505, 250); svgText(meas, 521, 200, 'v_{ab}', 'lbl t-volt', 'start');
      let V = C2.VS0, mode = 'RL';
      const ri = readout('Current, i', 'v-curr'), rr = readout('Across R, v_{R}', 'v-volt'), rab = readout('Across a–b, v_{ab}', 'v-volt');
      const eq = st.eq();
      /** Redraw the element between a and b, solve and refresh. */
      function update() {
        clear(load);
        const els = [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: V }, { id: 'R', type: 'R', a: 'p', b: 'a', value: C2.R }];
        if (mode === 'open') { els.push({ id: 'X', type: 'OPEN', a: 'a', b: '0' }); svgText(load, 440, 196, 'open', 'small', 'start'); }
        if (mode === 'short') { els.push({ id: 'X', type: 'SHORT', a: 'a', b: '0' }); symWire(load, [[420, 85], [420, 295]]); svgText(load, 440, 196, 'short', 'small', 'start'); }
        if (mode === 'RL') { els.push({ id: 'X', type: 'R', a: 'a', b: '0', value: C2.RL }); symResistor(load, 420, 85, 420, 295); svgText(load, 380, 196, 'R_{L}', 'lbl', 'end'); }
        const s = solveDC({ elements: els });
        ri.set(fmt(s.i('R'), 'A')); rr.set(fmt(s.v('R'), 'V')); rab.set(fmt(s.v('X'), 'V'));
        clear(eq);
        eq.appendChild(M.math(M.c('v-volt', M.s('v', 'ab')), M.o('='), M.c('v-volt', M.s('v', 's')), M.o('−'), M.i('R'), M.o('·'), M.c('v-curr', M.i('i'))));
        eq.appendChild(M.math(M.c('v-volt', M.n(fmt(s.v('X'), 'V'))), M.o('='), M.c('v-volt', M.n(fmt(V, 'V'))), M.o('−'), M.n(fmt(C2.R, 'Ω')), M.o('×'), M.c('v-curr', M.n(fmt(s.i('R'), 'A')))));
      }
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      const sel = st.add(segmented({ label: 'Between a and b', options: [{ value: 'open', label: 'open' }, { value: 'short', label: 'short' }, { value: 'RL', label: 'R_{L} = ' + fmt(C2.RL, 'Ω') }], value: mode, onChange: function (v) { mode = v; update(); } }));
      [ri, rr, rab].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Ideal source, ideal open (no current) and ideal short (no voltage). The voltage across R is R·i (Ohm’s law).');
      return { cues: { 1: [f.term, load, meas], 2: [f.res, ri.el, rr.el], 3: [rab.el] }, demo: function () { sel.set('open'); } };
    } },

  { kind: 'teach', title: 'A switch is an open or a short',
    text: ['An ideal switch has two states. Closed, it is a short circuit: no voltage across it. Open, it is an open circuit: no current through it.'],
    yourTurn: { q: 'A 9 V source drives a 450 Ω resistor, and the terminals after the resistor are shorted. What current flows?', unit: 'mA',
      answer: 20, errors: [
        { value: 0, msg: 'A short has no voltage across it, but current flows through it freely. All of the 9 V is across the resistor.' },
        { value: 0.02, msg: '0.02 is the answer in amperes. Give it in milliamperes.' },
        { value: 50, msg: '50 is R divided by v. The current is v divided by R.' },
        { value: 4050, msg: '4050 is v times R. The current is v divided by R.' }],
      right: 'Right: the short has v = 0, so all 9 V is across the 450 Ω resistor: i = 9 V / 450 Ω = 20 mA.',
      wrong: 'The short takes no voltage, so the whole source voltage is across the resistor. Divide v by R.',
      solution: 'v_{short} = 0, so v_{R} = 9 V; i = v_{R}/R = 9 V / 450 Ω = 0.02 A = 20 mA.' },
    build: function (st) {
      const base = st.part(true), src = st.part(), sw = st.part(), meas = st.part();
      symVSource(src, 110, 120, 110, 260); svgText(src, 70, 196, 'v_{s}', 'lbl t-volt');
      symWire(base, [[110, 120], [110, 80], [150, 80]]);
      symResistor(base, 150, 80, 290, 80); svgText(base, 220, 60, 'R = ' + fmt(C2.R, 'Ω'), 'lbl');
      symWire(base, [[440, 80], [500, 80]]);
      symResistor(base, 500, 80, 500, 300); svgText(base, 522, 196, 'R_{L} = ' + fmt(C2.RL, 'Ω'), 'lbl', 'start');
      symWire(base, [[500, 300], [110, 300], [110, 260]]);
      symArrow(meas, 175, 112, 255, 112, 'iarrow'); svgText(meas, 262, 117, 'i', 'lbl t-curr', 'start');
      symPolarity(meas, 300, 130, 430, 130); svgText(meas, 365, 160, 'v_{S}', 'lbl t-volt');
      let V = C2.VS0, closed = true;
      const ri = readout('Current, i', 'v-curr'), rs = readout('Across the switch, v_{S}', 'v-volt'), rl = readout('Across R_{L}', 'v-volt');
      /** Redraw the switch, solve and refresh. */
      function update() {
        clear(sw); symSwitch(sw, 290, 80, 440, 80, closed); svgText(sw, 365, 50, closed ? 'switch S closed' : 'switch S open', 'small');
        const s = solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: V }, { id: 'R', type: 'R', a: 'p', b: 'a', value: C2.R },
          { id: 'S', type: 'SW', a: 'a', b: 'c', closed: closed }, { id: 'RL', type: 'R', a: 'c', b: '0', value: C2.RL }] });
        ri.set(fmt(s.i('S'), 'A')); rs.set(fmt(s.v('S'), 'V')); rl.set(fmt(s.v('RL'), 'V'));
      }
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      st.add(segmented({ label: 'Switch S', options: [{ value: true, label: 'closed' }, { value: false, label: 'open' }], value: closed, onChange: function (v) { closed = v; update(); } }));
      [ri, rs, rl].forEach(function (r) { st.add(r); });
      update();
      st.caption('Ideal switch: zero resistance when closed, no current when open.');
      return { cues: { 1: [sw, rs.el], 2: [meas, ri.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'mc', q: 'An open circuit always has…', options: ['zero voltage across it', 'zero current through it', 'zero voltage and zero current'], correct: 1,
        right: 'Right: an open carries no current; the voltage across it is set by the rest of the circuit (slide 3).', wrong: 'An open carries no current, but it can have a large voltage across it (slide 3).' },
      { type: 'mc', q: 'A closed ideal switch behaves like…', options: ['an open circuit', 'a short circuit', 'a resistor that limits the current'], correct: 1,
        right: 'Right: closed, the switch has no voltage across it, like a short (slide 4).', wrong: 'A closed ideal switch has no voltage across it: it is a short (slide 4).' },
      { type: 'num', q: 'What is the free-space wavelength of a 50 MHz signal?', unit: 'm', answer: 5.996,
        errors: [{ value: 0.5996, msg: 'That is λ/10. The wavelength itself is c/f (slide 2).' }, { value: 6e-6, msg: 'Check the prefix: 50 MHz is 50 × 10^{6} Hz (slide 2).' }],
        right: 'Right: λ = c/f = 2.998 × 10^{8} m/s ÷ 50 × 10^{6} Hz ≈ 6.0 m.', wrong: 'Divide the speed of light by the frequency: λ = c/f (slide 2).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['The circuit laws in the next lecture, Kirchhoff’s current and voltage laws, hold for lumped circuits. Every circuit in this course is lumped.'],
    equations: [
      { label: 'Wavelength', slide: 2, math: function () { return M.math(M.i('λ'), M.o('='), M.frac(M.i('c'), M.i('f'))); } },
      { label: 'Lumped when', slide: 2, math: function () { return M.math(M.i('d'), M.o('<'), M.frac(M.i('λ'), M.n('10'))); } },
      { label: 'Open circuit', slide: 3, math: function () { return M.math(M.i('i'), M.o('='), M.n('0')); } },
      { label: 'Short circuit', slide: 3, math: function () { return M.math(M.i('v'), M.o('='), M.n('0')); } }
    ],
    next: { title: 'C3 · Kirchhoff’s Current and Voltage Laws', file: 'C3_Kirchhoffs_Current_and_Voltage_Laws_v1.0.0.html' },
    seeAlso: [] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C2', title: 'The Lumped Circuit Model', slides: C2_SLIDES };
