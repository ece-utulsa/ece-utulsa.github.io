/* ═══ LECTURE C7 · RESISTORS, CAPACITORS AND INDUCTORS ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 02/C7_Resistors_Capacitors_and_Inductors_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Element impedances from the AC module (elementZ: Z_R = R, Z_C = 1/(jωC), Z_L = jωL), ω = 2πf; I = V/Z with the
   source phasor V = VM∠0° (peak, cosine reference); v and i on the passive sign convention of the element. */
/* ═══ CONSTANTS ═══ */
const C7 = {
  R: 100, C: 2e-6, L: 20e-3, VM: 10, F0: 1000,   /* slide 2: element values (Ω, F, H), source peak (V), start frequency (Hz) */
  F_MIN: 100, F_MAX: 2000, F_STEP: 50,           /* slide 2 frequency slider (Hz) */
  C3: 1e-6, L3: 10e-3,                           /* slide 3 (and 5): C (F) and L (H); R as slide 2 */
  LOGF_MIN: 1, LOGF_MAX: 5, LOGF_STEP: 0.1,      /* slide 3: log10 of f (10 Hz to 100 kHz, 0.1-decade steps) */
  LOGF0: 3, LOGF_DEMO: 4,                        /* slide 3 start 1 kHz; Show me 10 kHz */
  LOGZ_MIN: -1, LOGZ_MAX: 5,                     /* slide 3 plot: |Z| from 0.1 Ω to 100 kΩ */
  MU: 5, G_M: 10e-3, R_M: 2000, BETA: 20,        /* slide 4 dependent-source gains: V/V, S, Ω, A/A */
  R1: 1000, RL: 1000,                            /* slide 4 resistors (Ω) */
  VS0: 1, VS_MAX: 2, VS_STEP: 0.1,               /* slide 4 independent source (V) */
  F5_MAX: 5000,                                  /* slide 5 frequency slider top (Hz) */
  V_PX: 6.5,                                     /* waveforms: px per volt (10 V → 65 px) */
  I_PEAK_PX: 50,                                 /* waveforms: the current is drawn to its own scale, peak this tall (px) */
  CYCLES: 2,                                     /* waveforms: periods shown */
  PH_V_PX: 70, PH_I_PX: 50                       /* phasor diagram: arrow lengths for V and I (px, not to a common scale) */
};

/* ═══ FIGURE HELPERS ═══ */
/** Source and one element (R, C or L) in a loop at the left of the figure; g is cleared first. */
function elementLoop(g, type, label) {
  clear(g);
  symACSource(g, 60, 130, 60, 250);
  symWire(g, [[60, 130], [60, 80], [180, 80], [180, 130]]);
  symWire(g, [[60, 250], [60, 300], [180, 300], [180, 250]]);
  if (type === 'R') symResistor(g, 180, 130, 180, 250);
  else if (type === 'C') symCapacitor(g, 180, 130, 180, 250);
  else symInductor(g, 180, 130, 180, 250);
  svgText(g, 206, 196, label, 'lbl', 'start');
  symArrow(g, 100, 66, 140, 66, 'iarrow'); svgText(g, 120, 56, 'i', 'lbl t-curr');
  svgText(g, 22, 196, 'v', 'lbl t-volt');
}

/** Element slide (2 and 5): v(t), i(t) and the phasors V and I for the chosen element. Returns parts and update(). */
function elementFigure(st, values) {
  const sch = st.part(), waves = st.part(), ph = st.part(), base = st.part(true);
  const wx = 260, wy = 30, ww = 360, wh = 150, px0 = 330, py0 = 298;
  waveAxes(base, wx, wy, ww, wh, '');
  [['wave-v', 'v (6.5 px per V)'], ['wave-i', 'i (own scale)']].forEach(function (k, n) {   /* legend: line swatch and name */
    const lx = wx + 20 + n * 170, ly = wy + wh + 22;
    svgEl('line', { x1: lx, y1: ly, x2: lx + 28, y2: ly, 'class': k[0] }, base); svgText(base, lx + 34, ly + 5, k[1], 'small', 'start');
  });
  phasorAxes(base, px0, py0, 90, 68, 'Re', 'Im');
  svgText(base, 440, 250, 'phasors V and I', 'small', 'start');
  svgText(base, 440, 268, '(directions only; lengths', 'small', 'start');
  svgText(base, 440, 284, 'not to a common scale)', 'small', 'start');
  return { sch: sch, waves: waves, ph: ph,
    /** Redraw for element type and frequency f (Hz); returns {z, I} (Ω and A, phasors). */
    update: function (type, f) {
      const w = 2 * Math.PI * f, z = elementZ(type, values[type], w), V = cx(C7.VM), I = cDiv(V, z);
      elementLoop(sch, type, type === 'R' ? 'R = ' + fmt(values.R, 'Ω') : type === 'C' ? 'C = ' + fmt(values.C, 'F') : 'L = ' + fmt(values.L, 'H'));
      clear(waves); clear(ph);
      const thI = cArgDeg(I);
      waveTrace(waves, wx, wy, ww, wh, C7.VM, 0, C7.CYCLES, C7.V_PX, 'wave-v');
      waveTrace(waves, wx, wy, ww, wh, 1, thI, C7.CYCLES, C7.I_PEAK_PX, 'wave-i');
      /* peak markers in the second period: v peaks at u = 1/CYCLES; i peaks where 2π·CYCLES·u + θ_I = 2π */
      const uV = 1 / C7.CYCLES, uI = (1 - thI / 360) / C7.CYCLES;
      svgEl('line', { x1: wx + uV * ww, y1: wy, x2: wx + uV * ww, y2: wy + wh, 'class': 'tmark' }, waves);
      svgText(waves, wx + uV * ww + 4, wy + wh - 4, 'v peak', 'small t-volt', 'start');
      svgEl('circle', { cx: wx + uI * ww, cy: wy + wh / 2 - C7.I_PEAK_PX, r: 4.5, 'class': 'ptdot' }, waves);
      svgText(waves, wx + uI * ww + 8, wy + wh / 2 - C7.I_PEAK_PX - 8, 'i peak', 'small t-curr', 'start');
      phasorArrow(ph, px0, py0, cx(C7.PH_V_PX), 1, 'varrow'); svgText(ph, px0 + C7.PH_V_PX - 6, py0 - 8, 'V', 'lbl t-volt');
      const ti = phasorArrow(ph, px0, py0, cPolar(C7.PH_I_PX, thI), 1, 'iarrow');
      svgText(ph, ti[0] + (Math.abs(thI) > 45 ? 14 : -6), ti[1] + (Math.abs(thI) > 45 ? 12 : 20), 'I', 'lbl t-curr');
      return { z: z, I: I };
    } };
}

/** Phase relation in words for the current's angle thI (°) relative to the voltage. */
function phaseWords(thI) {
  if (Math.abs(thI) < 1e-6) return 'in phase';
  return thI > 0 ? 'i leads v by ' + fmt1(thI) + '°' : 'i lags v by ' + fmt1(-thI) + '°';
}

/** Log–log axes with decade ticks for the impedance plot; returns the mapping functions. */
function logAxes(g, x0, y0, w, hgt) {
  const fx = function (lf) { return x0 + (lf - C7.LOGF_MIN) / (C7.LOGF_MAX - C7.LOGF_MIN) * w; };
  const zy = function (lz) { return y0 + hgt - (lz - C7.LOGZ_MIN) / (C7.LOGZ_MAX - C7.LOGZ_MIN) * hgt; };
  const fNames = ['10 Hz', '100 Hz', '1 kHz', '10 kHz', '100 kHz'], zNames = ['0.1 Ω', '1 Ω', '10 Ω', '100 Ω', '1 kΩ', '10 kΩ', '100 kΩ'];
  for (let d = C7.LOGF_MIN; d <= C7.LOGF_MAX; d++) {
    svgEl('line', { x1: fx(d), y1: y0, x2: fx(d), y2: y0 + hgt, 'class': 'grid' }, g);
    svgText(g, fx(d), y0 + hgt + 16, fNames[d - C7.LOGF_MIN], 'small');
  }
  for (let d = C7.LOGZ_MIN; d <= C7.LOGZ_MAX; d++) {
    svgEl('line', { x1: x0, y1: zy(d), x2: x0 + w, y2: zy(d), 'class': 'grid' }, g);
    svgText(g, x0 - 6, zy(d) + 4, zNames[d - C7.LOGZ_MIN], 'small', 'end');
  }
  svgEl('rect', { x: x0, y: y0, width: w, height: hgt, 'class': 'axis' }, g);
  svgText(g, x0 + w, y0 + hgt + 34, 'frequency f (log scale)', 'small', 'end');
  svgText(g, x0, y0 - 8, '|Z| (log scale)', 'small', 'start');
  return { fx: fx, zy: zy };
}

/** Schematic of slide 4: independent v_s across R1 (v_x, i_x), dependent source of the given kind driving R_L (v_o). */
function sourcesSchematic(g, kind, gainText) {
  clear(g);
  symVSource(g, 70, 130, 70, 250); svgText(g, 40, 196, 'v_{s}', 'lbl t-volt', 'end');
  symWire(g, [[70, 130], [70, 80], [200, 80], [200, 130]]);
  symWire(g, [[70, 250], [70, 300], [200, 300], [200, 250]]);
  symResistor(g, 200, 130, 200, 250); svgText(g, 220, 176, 'R_{1}', 'lbl', 'start'); svgText(g, 220, 196, fmt(C7.R1, 'Ω'), 'small', 'start');
  symPolarity(g, 186, 150, 186, 236); svgText(g, 172, 200, 'v_{x}', 'lbl t-volt', 'end');
  symArrow(g, 200, 96, 200, 124, 'iarrow'); svgText(g, 212, 112, 'i_{x}', 'lbl t-curr', 'start');
  symWire(g, [[380, 130], [380, 80], [520, 80], [520, 130]]);
  symWire(g, [[380, 250], [380, 300], [520, 300], [520, 250]]);
  symDepSource(g, 380, 130, 380, 250, kind === 'VCVS' || kind === 'CCVS' ? 'V' : 'I');
  svgText(g, 350, 196, gainText, 'lbl', 'end');
  symResistor(g, 520, 130, 520, 250); svgText(g, 504, 176, 'R_{L}', 'lbl', 'end'); svgText(g, 504, 196, fmt(C7.RL, 'Ω'), 'small', 'end');
  symPolarity(g, 546, 150, 546, 236); svgText(g, 560, 200, 'v_{o}', 'lbl t-volt', 'start');
  svgText(g, 135, 340, 'independent', 'small'); svgText(g, 450, 340, 'dependent (' + kind + ')', 'small');
}

/* ═══ SLIDES ═══ */
const C7_SLIDES = [
  { kind: 'opening', title: 'Resistors, Capacitors and Inductors',
    objectives: ['use the element laws v = Ri, i = C dv/dt and v = L di/dt and the impedances Z_{R} = R, Z_{C} = 1/(jωC) and Z_{L} = jωL;',
      'state the phase between v and i (in phase for R, i leads by 90° for C, v leads by 90° for L) and how |Z_{C}| and |Z_{L}| change with frequency, including DC (C open, L short);',
      'tell independent sources from dependent sources (VCVS, VCCS, CCVS, CCCS), and know a dependent source cannot be turned off.'],
    misconception: 'a capacitor blocks current.',
    build: function (st) {
      const base = st.part(true), r = st.part(), c = st.part(), l = st.part();
      symACSource(base, 80, 130, 80, 250);
      symWire(base, [[80, 130], [80, 80], [480, 80]]); symWire(base, [[80, 250], [80, 300], [480, 300]]);
      [[r, 240, 'R'], [c, 360, 'C'], [l, 480, 'L']].forEach(function (b) {
        symDot(base, b[1], 80); symDot(base, b[1], 300);
        if (b[2] === 'R') symResistor(b[0], b[1], 80, b[1], 300); else if (b[2] === 'C') symCapacitor(b[0], b[1], 80, b[1], 300); else symInductor(b[0], b[1], 80, b[1], 300);
        svgText(b[0], b[1] + 24, 196, b[2], 'lbl', 'start');
      });
      st.caption('One sinusoidal source and the three passive elements. Does the capacitor branch carry current?');
      return { cues: { 1: [c] } };
    } },

  { kind: 'teach', title: 'v and i in R, C and L',
    text: ['Resistor: v = Ri, so V = RI and Z_{R} = R. Capacitor: i = C dv/dt; for a sinusoid d/dt becomes jω, so I = jωC·V and Z_{C} = 1/(jωC) = −j/(ωC). Inductor: v = L di/dt, so V = jωL·I and Z_{L} = jωL.',
      'Since j = 1∠90°: in a resistor v and i are in phase; in a capacitor i leads v by 90°; in an inductor v leads i by 90°. An ideal C or L stores energy (½Cv², ½Li²) and gives it back; it does not dissipate it.'],
    predict: { q: 'Switch the element to the capacitor. Compared with the voltage, the current peaks…',
      options: ['a quarter period earlier', 'at the same time', 'a quarter period later'], correct: 0,
      explain: 'I = jωC·V: the j turns I 90° ahead of V. The current peaks a quarter period before the voltage: i leads v by 90°.' },
    build: function (st) {
      const f = elementFigure(st, { R: C7.R, C: C7.C, L: C7.L });
      let type = 'R', fr = C7.F0;
      const rz = readout('Impedance Z'), ri = readout('Peak current |I|', 'v-curr'), rp = readout('Phase');
      const eq = st.eq();
      /** Recompute the element's current and refresh. */
      function update() {
        const o = f.update(type, fr);
        rz.set(fmtComplex(o.z, 'Ω')); ri.set(fmt(cAbs(o.I), 'A')); rp.set(phaseWords(cArgDeg(o.I)));
        clear(eq);
        eq.appendChild(M.math(M.i('I'), M.o('='), M.frac(M.i('V'), M.i('Z')), M.o('='), M.frac(M.n(fmtPhasor(cx(C7.VM), 'V')), M.n(fmtPhasor(o.z, 'Ω')))));
        eq.appendChild(M.math(M.o('='), M.c('v-curr', M.n(fmtPhasor(o.I, 'A')))));
        eq.appendChild(M.math(M.i('ω'), M.o('='), M.n('2π'), M.i('f'), M.o('='), M.n(fmt(2 * Math.PI * fr, 'rad/s'))));
      }
      const se = st.add(segmented({ label: 'Element', options: [{ value: 'R', label: 'R' }, { value: 'C', label: 'C' }, { value: 'L', label: 'L' }], value: type, onChange: function (x) { type = x; update(); } }));
      st.add(slider({ label: 'Frequency f', aria: 'Source frequency in hertz', min: C7.F_MIN, max: C7.F_MAX, step: C7.F_STEP, value: fr, show: function (x) { return fmt(x, 'Hz'); }, onInput: function (x) { fr = x; update(); } }));
      [rz, ri, rp].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Source 10 V peak (V = 10∠0° V). R = 100 Ω, C = 2 µF, L = 20 mH. Top: two periods of v and i; i has its own scale. Bottom: phasor directions.');
      return { cues: { 1: [f.sch, rz.el], 2: [f.waves, rp.el], 3: [f.ph] }, demo: function () { se.set('C'); } };
    } },

  { kind: 'teach', title: 'Impedance against frequency',
    text: ['|Z_{R}| = R does not depend on f. |Z_{C}| = 1/(ωC) falls as f rises; |Z_{L}| = ωL rises. On log scales both are straight lines, one decade per decade.',
      'At DC (f = 0, in steady state) a capacitor is an open circuit and an inductor a short circuit. At high frequency it is the other way round: the capacitor passes current more and more easily.'],
    predict: { q: 'Raise f from 1 kHz to 10 kHz. The capacitor’s |Z_{C}|…',
      options: ['rises ten times', 'falls to a tenth', 'stays the same'], correct: 1,
      explain: '|Z_{C}| = 1/(2πfC): ten times the frequency gives a tenth of the impedance, 159.2 Ω → 15.9 Ω. Far from blocking current, the capacitor passes it more easily.' },
    build: function (st) {
      const base = st.part(true), lines = st.part(), mark = st.part();
      const ax = logAxes(base, 90, 30, 500, 290);
      /** |Z| of each element at log10 f = lf (Ω). */
      const mag = function (type, lf) { return cAbs(elementZ(type, type === 'R' ? C7.R : type === 'C' ? C7.C3 : C7.L3, 2 * Math.PI * Math.pow(10, lf))); };
      [['R', 'wave'], ['C', 'wave-2'], ['L', 'wave-3']].forEach(function (k) {
        const pts = [];
        for (let lf = C7.LOGF_MIN; lf <= C7.LOGF_MAX + 1e-9; lf += 0.05) pts.push(ax.fx(lf).toFixed(1) + ',' + ax.zy(Math.log10(mag(k[0], lf))).toFixed(1));
        svgEl('polyline', { points: pts.join(' '), 'class': k[1] }, lines);
      });
      svgText(lines, ax.fx(4.6), ax.zy(2) - 8, 'R', 'lbl');
      svgText(lines, ax.fx(1.3), ax.zy(Math.log10(mag('C', 1.3))) - 10, 'C', 'lbl', 'start');
      svgText(lines, ax.fx(4.7), ax.zy(Math.log10(mag('L', 4.7))) - 10, 'L', 'lbl', 'end');
      let lf = C7.LOGF0;
      const rC = readout('|Z_{C}| = 1/(ωC)'), rL = readout('|Z_{L}| = ωL'), rR = readout('|Z_{R}| = R');
      const eq = st.eq();
      /** Move the frequency marker and refresh the three magnitudes. */
      function update() {
        clear(mark);
        svgEl('line', { x1: ax.fx(lf), y1: 30, x2: ax.fx(lf), y2: 320, 'class': 'tmark' }, mark);
        ['R', 'C', 'L'].forEach(function (t) { svgEl('circle', { cx: ax.fx(lf), cy: ax.zy(Math.log10(mag(t, lf))), r: 5, 'class': 'ptdot' }, mark); });
        rC.set(fmt(mag('C', lf), 'Ω')); rL.set(fmt(mag('L', lf), 'Ω')); rR.set(fmt(mag('R', lf), 'Ω'));
        clear(eq);
        eq.appendChild(M.math(M.row(M.o('|'), M.s('Z', 'C'), M.o('|')), M.o('='), M.frac(M.n('1'), M.row(M.n('2π'), M.i('f'), M.i('C'))), M.o('='), M.n(fmt(mag('C', lf), 'Ω'))));
        eq.appendChild(M.math(M.row(M.o('|'), M.s('Z', 'L'), M.o('|')), M.o('='), M.n('2π'), M.i('f'), M.i('L'), M.o('='), M.n(fmt(mag('L', lf), 'Ω'))));
      }
      const sf = st.add(slider({ label: 'Frequency f', aria: 'Frequency, logarithmic, 10 hertz to 100 kilohertz', min: C7.LOGF_MIN, max: C7.LOGF_MAX, step: C7.LOGF_STEP, value: lf, show: function (x) { return fmt(Math.pow(10, x), 'Hz'); }, onInput: function (x) { lf = x; update(); } }));
      [rC, rL, rR].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('R = 100 Ω (solid), C = 1 µF (dashed), L = 10 mH (dotted); log–log axes. f = 0 (DC) is off the left edge: there |Z_{C}| → ∞ (open) and |Z_{L}| = 0 (short).');
      return { cues: { 1: [lines, rR.el], 2: [lines, mark, rC.el, rL.el] }, demo: function () { sf.set(C7.LOGF_DEMO); } };
    } },

  { kind: 'teach', title: 'Independent and dependent sources',
    text: ['An independent source sets its own voltage or current; the circuit sets the other quantity. A dependent source is a constant times a voltage or current elsewhere in the circuit: VCVS μv_{x}, VCCS g·v_{x}, CCVS r·i_{x}, CCCS β·i_{x}. Transistors and amplifiers are modelled this way.',
      'A dependent source cannot be turned off. Its output is zero only when its controlling voltage or current is zero.'],
    predict: { q: 'Set v_{s} = 0. The dependent source…',
      options: ['still gives its usual output', 'gives zero, because its control is zero', 'must be removed from the circuit'], correct: 1,
      explain: 'With v_{s} = 0, v_{x} = 0 and i_{x} = 0, so every type outputs zero. Nothing turned it off: it still follows its control, which is now zero.' },
    build: function (st) {
      const sch = st.part();
      let vs = C7.VS0, kind = 'VCVS';
      const rx = readout('v_{x} (across R_{1})', 'v-volt'), ri = readout('i_{x} (through R_{1})', 'v-curr'), rd = readout('Dependent source gives'), ro = readout('v_{o} (across R_{L})', 'v-volt');
      const eq = st.eq();
      /** Solve the two loops by hand and refresh. */
      function update() {
        const vx = vs, ix = vs / C7.R1;                                     /* v_s is directly across R1 */
        let out, vo, gain;
        if (kind === 'VCVS') { out = fmt(C7.MU * vx, 'V'); vo = C7.MU * vx; gain = C7.MU + 'v_{x}'; }
        else if (kind === 'VCCS') { out = fmt(C7.G_M * vx, 'A'); vo = C7.G_M * vx * C7.RL; gain = '(' + fmt(C7.G_M, 'S') + ')·v_{x}'; }
        else if (kind === 'CCVS') { out = fmt(C7.R_M * ix, 'V'); vo = C7.R_M * ix; gain = '(' + fmt(C7.R_M, 'Ω') + ')·i_{x}'; }
        else { out = fmt(C7.BETA * ix, 'A'); vo = C7.BETA * ix * C7.RL; gain = C7.BETA + 'i_{x}'; }
        sourcesSchematic(sch, kind, gain);
        rx.set(fmt(vx, 'V')); ri.set(fmt(ix, 'A')); rd.set(out); ro.set(fmt(vo, 'V'));
        clear(eq);
        eq.appendChild(M.math(M.s('v', 'o'), M.o('='), M.n(kind === 'VCVS' ? String(C7.MU) : kind === 'VCCS' ? '(' + fmt(C7.G_M, 'S') + ')(' + fmt(C7.RL, 'Ω') + ')' :
          kind === 'CCVS' ? '(' + fmt(C7.R_M, 'Ω') + ')' : C7.BETA + '(' + fmt(C7.RL, 'Ω') + ')'), kind === 'VCVS' || kind === 'VCCS' ? M.s('v', 'x') : M.s('i', 'x'), M.o('='), M.c('v-volt', M.n(fmt(vo, 'V')))));
      }
      const sv = st.add(slider({ label: 'Independent source v_{s}', aria: 'Independent source voltage in volts', min: 0, max: C7.VS_MAX, step: C7.VS_STEP, value: vs, show: function (x) { return fmt(x, 'V'); }, onInput: function (x) { vs = x; update(); } }));
      st.add(segmented({ label: 'Dependent source', options: ['VCVS', 'VCCS', 'CCVS', 'CCCS'].map(function (k) { return { value: k, label: k }; }), value: kind, onChange: function (x) { kind = x; update(); } }));
      [rx, ri, rd, ro].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Circle: independent source. Diamond: dependent source (+ − for a voltage, arrow for a current). DC values, solved by hand: the circuit core has no dependent sources.');
      return { cues: { 1: [sch, rx.el, ri.el], 2: [sch, rd.el, ro.el] }, demo: function () { sv.set(0); } };
    } },

  { kind: 'teach', title: 'Your turn: inductor current',
    text: ['Explore a 1 µF capacitor and a 10 mH inductor driven at 10 V peak. Then work the question by hand: the peak current is |I| = |V|/|Z|.'],
    yourTurn: { q: 'A 50 mH inductor is driven by 10 cos(ωt) V at f = 200 Hz. What is the peak current, in mA?', unit: 'mA',
      answer: 159.15, errors: [
        { value: 1000, msg: 'That uses f for ω. The impedance is ωL with ω = 2πf.' },
        { value: 0.159, msg: 'The number is right in amperes; the answer is asked in mA.' },
        { value: 62.8, msg: 'That is |Z_{L}| = ωL in ohms. Divide the voltage by it.' },
        { value: 628.3, msg: 'That multiplies V by ωL. The current is V divided by ωL.' }],
      right: 'Right: ωL = 2π × 200 × 0.05 = 62.83 Ω, so |I| = 10 V ÷ 62.83 Ω = 0.159 A = 159.2 mA (lagging v by 90°).',
      wrong: 'Find ω = 2πf, then |Z_{L}| = ωL, then |I| = |V|/|Z_{L}|.',
      solution: 'ω = 2π·200 = 1256.6 rad/s; Z_{L} = jωL = j62.83 Ω; I = 10∠0° / 62.83∠90° = 0.159∠−90° A, so the peak is 159.2 mA.' },
    build: function (st) {
      const f = elementFigure(st, { R: C7.R, C: C7.C3, L: C7.L3 });
      let type = 'L', fr = C7.F0;
      const rz = readout('Impedance Z'), ri = readout('Peak current |I|', 'v-curr');
      /** Recompute and refresh. */
      function update() { const o = f.update(type, fr); rz.set(fmtComplex(o.z, 'Ω')); ri.set(fmt(cAbs(o.I), 'A')); }
      st.add(segmented({ label: 'Element', options: [{ value: 'C', label: 'C = 1 µF' }, { value: 'L', label: 'L = 10 mH' }], value: type, onChange: function (x) { type = x; update(); } }));
      st.add(slider({ label: 'Frequency f', aria: 'Source frequency in hertz', min: C7.F_MIN, max: C7.F5_MAX, step: C7.F_STEP, value: fr, show: function (x) { return fmt(x, 'Hz'); }, onInput: function (x) { fr = x; update(); } }));
      [rz, ri].forEach(function (r) { st.add(r); });
      update();
      st.caption('Source 10 V peak. Top: two periods of v and i; i has its own scale. Bottom: phasor directions.');
      return { cues: { 1: [f.sch, rz.el, ri.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'num', q: 'What is |Z_{L}| of a 5 mH inductor at f = 2 kHz, in Ω?', unit: 'Ω', answer: 62.83,
        errors: [{ value: 10, msg: 'That uses f for ω. |Z_{L}| = ωL with ω = 2πf (slide 2).' }],
        right: 'Right: ωL = 2π × 2000 × 0.005 = 62.8 Ω.', wrong: 'Use |Z_{L}| = ωL = 2πfL (slide 2).' },
      { type: 'mc', q: 'In a capacitor driven by a sinusoid, the current…', options: ['is in phase with the voltage', 'leads the voltage by 90°', 'lags the voltage by 90°'], correct: 1,
        right: 'Right: I = jωC·V, and j turns I 90° ahead (slide 2).', wrong: 'Look at I = jωC·V: j = 1∠90° (slide 2).' },
      { type: 'mc', q: 'A CCCS has gain β = 20. Its controlling current i_{x} is zero. The source…', options: ['gives zero current, and stays in the circuit', 'is turned off and replaced by a short', 'still gives 20 A'], correct: 0,
        right: 'Right: its output is 20·i_{x} = 0. A dependent source is never turned off; it follows its control (slide 4).', wrong: 'A dependent source’s output is its gain times its control (slide 4).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['Each element has a time law and an impedance. The capacitor and the inductor turn the current 90° from the voltage, in opposite directions, and their impedances move in opposite directions with frequency.'],
    equations: [
      { label: 'Resistor', slide: 2, math: function () { return M.math(M.i('v'), M.o('='), M.i('R'), M.i('i'), M.o(','), M.s('Z', 'R'), M.o('='), M.i('R')); } },
      { label: 'Capacitor', slide: 2, math: function () { return M.math(M.i('i'), M.o('='), M.i('C'), M.frac(M.row(M.i('d'), M.i('v')), M.row(M.i('d'), M.i('t'))), M.o(','), M.s('Z', 'C'), M.o('='), M.frac(M.n('1'), M.row(M.i('j'), M.i('ω'), M.i('C')))); } },
      { label: 'Inductor', slide: 2, math: function () { return M.math(M.i('v'), M.o('='), M.i('L'), M.frac(M.row(M.i('d'), M.i('i')), M.row(M.i('d'), M.i('t'))), M.o(','), M.s('Z', 'L'), M.o('='), M.i('j'), M.i('ω'), M.i('L')); } },
      { label: 'Frequency', slide: 3, math: function () { return M.math(M.i('ω'), M.o('='), M.n('2π'), M.i('f')); } },
      { label: 'Stored energy', slide: 2, math: function () { return M.math(M.s('w', 'C'), M.o('='), M.frac(M.n('1'), M.n('2')), M.i('C'), M.sup(M.i('v'), M.n('2')), M.o(','), M.s('w', 'L'), M.o('='), M.frac(M.n('1'), M.n('2')), M.i('L'), M.sup(M.i('i'), M.n('2'))); } },
      { label: 'Dependent source', slide: 4, math: function () { return M.math(M.i('v'), M.o('='), M.i('μ'), M.s('v', 'x'), M.o(','), M.i('i'), M.o('='), M.i('β'), M.s('i', 'x'), M.t(' …')); } }
    ],
    nextNote: 'C8 · Series, Parallel and Division is coming in Week 3.',
    seeAlso: [{ title: 'Capacitor Simulation', file: '../../Capacitor Simulation.html' }, { title: 'Inductor Simulation', file: '../../Inductor Simulation.html' }] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C7', title: 'Resistors, Capacitors and Inductors', slides: C7_SLIDES };
