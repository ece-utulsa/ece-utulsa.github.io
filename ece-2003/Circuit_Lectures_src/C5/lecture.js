/* ═══ LECTURE C5 · IMPEDANCE AND ADMITTANCE ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 02/C5_Impedance_and_Admittance_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Z = V/I (Ω) and Y = 1/Z (S) are complex numbers at one frequency; arithmetic by the circuit core (cDiv, cAdd, cMul)
   and the AC module (cArgDeg, fmtComplex, fmtPhasor). */
/* ═══ CONSTANTS ═══ */
const C5 = {
  R0: 40, X0: 30,                      /* slides 2–3 start: Z = 40 + j30 Ω */
  X_DEMO: -30,                         /* slide 2 Show me: X = −30 Ω (capacitive) */
  R_MAX: 100, X_MAX: 100, STEP: 5,     /* slider limits and step (Ω) */
  PX_PER_OHM: 1.5,                     /* slide 2 plane: px per Ω (100 Ω → 150 px) */
  PX_PER_OHM_Z3: 1.0,                  /* slide 3 Z plane: px per Ω */
  PX_PER_MS: 4,                        /* slide 3 Y plane: px per mS (25 mS → 100 px) */
  Y_EDGE_PX: 150,                      /* slide 3 Y plane: arrows longer than this are cut at the plot edge */
  R1_0: 30, X1_0: 50, X2_0: -40,       /* slide 4 start: Z1 = 30 + j50 Ω, Z2 = −j40 Ω */
  R1_DEMO: 0,                          /* slide 4 Show me: R1 = 0, parallel → Z = −j200 Ω */
  PLANE4_PX: 150,                      /* slide 4: the longest arrow on screen is drawn this long (px) */
  MIN_SCALE_OHM: 20,                   /* slide 4: below this |Z| the scale stops growing (Ω) */
  ARC_R: 36                            /* angle arc radius (px) */
};

/* ═══ FIGURE HELPERS ═══ */
/** Impedance-plane arrow with its R and jX components and the angle arc; g is cleared first. */
function zArrow(g, x0, y0, z, pxPer, name) {
  clear(g);
  const tipR = [x0 + z.re * pxPer, y0];
  if (Math.abs(z.re) * pxPer > 2) symArrow(g, x0, y0, tipR[0], y0, 'comp');
  if (Math.abs(z.im) * pxPer > 2) symArrow(g, tipR[0], y0, tipR[0], y0 - z.im * pxPer, 'comp');
  const tip = phasorArrow(g, x0, y0, z, pxPer, 'zarrow');
  if (cAbs(z) * pxPer > C5.ARC_R + 8) angleArc(g, x0, y0, C5.ARC_R, cArgDeg(z), 'arc');
  if (cAbs(z) > 0) svgText(g, tip[0] + 8, tip[1] + (z.im >= 0 ? -6 : 16), name, 'lbl', 'start');
  return tip;
}

/** Schematic of Z1 and Z2 in series (horizontal) or in parallel (two vertical boxes between rails); g is cleared first. */
function pairSchematic(g, parallel) {
  clear(g);
  svgEl('circle', { cx: 40, cy: 110, r: 5, 'class': 'src' }, g); svgEl('circle', { cx: 40, cy: 290, r: 5, 'class': 'src' }, g);
  if (!parallel) {
    symWire(g, [[45, 110], [70, 110]]);
    symBox(g, 70, 110, 170, 110, 70, 30); svgText(g, 120, 90, 'Z_{1}', 'lbl');
    symBox(g, 170, 110, 270, 110, 70, 30); svgText(g, 220, 90, 'Z_{2}', 'lbl');
    symWire(g, [[270, 110], [290, 110], [290, 290], [45, 290]]);
  } else {
    symWire(g, [[45, 110], [260, 110]]); symWire(g, [[45, 290], [260, 290]]);
    symDot(g, 150, 110); symDot(g, 150, 290);
    symBox(g, 150, 110, 150, 290, 30, 70); svgText(g, 128, 205, 'Z_{1}', 'lbl', 'end');
    symBox(g, 260, 110, 260, 290, 30, 70); svgText(g, 238, 205, 'Z_{2}', 'lbl', 'end');
  }
  svgText(g, 30, 200, 'Z_{eq}', 'lbl', 'middle');
}

/** Y plane (G right, B up) beside the Z plane of slide 3; returns the parts and an update(z) that redraws both arrows. */
function zyPlanes(st) {
  const base = st.part(true), zp = st.part(), yp = st.part();
  phasorAxes(base, 70, 186, 200, 150, 'R (Ω)', 'X', 20);
  phasorAxes(base, 400, 186, 210, 150, 'G (mS)', 'B', 20);
  svgText(base, 170, 30, 'impedance Z = R + jX', 'small');
  svgText(base, 500, 30, 'admittance Y = 1/Z = G + jB', 'small');
  return { base: base, zp: zp, yp: yp, update: function (z) {
    zArrow(zp, 70, 186, z, C5.PX_PER_OHM_Z3, 'Z');
    clear(yp);
    if (cAbs(z) === 0) { svgText(yp, 500, 120, 'Z = 0 is a short circuit:', 'lbl t-err'); svgText(yp, 500, 142, 'no finite Y', 'lbl t-err'); return null; }
    const y = cDiv(cx(1), z), yMs = cx(y.re * 1e3, y.im * 1e3), len = cAbs(yMs) * C5.PX_PER_MS;
    const shown = len > C5.Y_EDGE_PX ? cx(yMs.re * C5.Y_EDGE_PX / len, yMs.im * C5.Y_EDGE_PX / len) : yMs;
    zArrow(yp, 400, 186, shown, C5.PX_PER_MS, 'Y');
    if (len > C5.Y_EDGE_PX) svgText(yp, 500, 352, 'Y arrow cut at the plot edge; value in the readout', 'small t-err');
    return y;
  } };
}

/** Readout text for an admittance, or the short-circuit warning. */
function yText(y) { return y ? fmtComplex(y, 'S') : '∞ (short circuit)'; }

/* ═══ SLIDES ═══ */
const C5_SLIDES = [
  { kind: 'opening', title: 'Impedance and Admittance',
    objectives: ['write an impedance as Z = R + jX and as |Z|∠θ, and tell from the sign of X whether it is inductive or capacitive;',
      'find the admittance Y = 1/Z = G + jB, and know that G = 1/R only when X = 0;',
      'combine two impedances in series (add the impedances) and in parallel (add the admittances).'],
    misconception: 'the conductance is G = 1/R.',
    build: function (st) {
      const base = st.part(true), box = st.part(), lab = st.part();
      symACSource(base, 130, 130, 130, 250);
      symWire(base, [[130, 130], [130, 80], [400, 80], [400, 130]]);
      symWire(base, [[130, 250], [130, 300], [400, 300], [400, 250]]);
      symBox(box, 400, 130, 400, 250, 40, 100); svgText(box, 400, 196, 'Z', 'lbl');
      symPolarity(lab, 450, 150, 450, 240); svgText(lab, 466, 200, 'V', 'lbl t-volt', 'start');
      symArrow(lab, 250, 66, 300, 66, 'iarrow'); svgText(lab, 275, 56, 'I', 'lbl t-curr');
      svgText(base, 160, 196, 'sinusoidal source', 'small', 'start');
      st.caption('A sinusoidal source drives an element. V and I are phasors (C6); their ratio Z = V/I is the impedance.');
      return { cues: { 1: [box, lab] } };
    } },

  { kind: 'teach', title: 'Impedance: Z = R + jX',
    text: ['Impedance is the ratio Z = V/I of the voltage and current phasors of an element, in ohms. It is a complex number: Z = R + jX, where R is the resistance and X the reactance.',
      'In polar form Z = |Z|∠θ, with |Z| = √(R² + X²) and θ = tan⁻¹(X/R). An inductor has X = ωL > 0 (inductive); a capacitor has X = −1/(ωC) < 0 (capacitive). C7 derives both.'],
    predict: { q: 'Z = 40 + j30 Ω has θ = 36.9°. Make X = −30 Ω. The angle θ becomes…',
      options: ['36.9°', '−36.9°', '143.1°'], correct: 1,
      explain: 'R stays positive, so Z moves to the lower half of the plane: θ = tan⁻¹(−30/40) = −36.9°. A negative angle means a capacitive impedance.' },
    build: function (st) {
      const base = st.part(true), zg = st.part(), zones = st.part();
      const x0 = 190, y0 = 186;
      phasorAxes(base, x0, y0, 175, 165, 'R (Ω)', 'X (Ω)', 30);
      svgText(zones, 430, 60, 'X > 0: inductive', 'lbl', 'start'); svgText(zones, 430, 80, '(like an inductor, jωL)', 'small', 'start');
      svgText(zones, 430, 300, 'X < 0: capacitive', 'lbl', 'start'); svgText(zones, 430, 320, '(like a capacitor, −j/(ωC))', 'small', 'start');
      let R = C5.R0, X = C5.X0;
      const rz = readout('Z, rectangular'), rp = readout('Z, polar'), rk = readout('The element is');
      const eq = st.eq();
      /** Redraw Z and refresh the readouts and the live equation. */
      function update() {
        const z = cx(R, X);
        zArrow(zg, x0, y0, z, C5.PX_PER_OHM, 'Z');
        rz.set(fmtComplex(z, 'Ω')); rp.set(cAbs(z) === 0 ? '0.0 Ω (no angle)' : fmtPhasor(z, 'Ω'));
        rk.set(X > 0 ? 'inductive (X > 0)' : X < 0 ? 'capacitive (X < 0)' : R > 0 ? 'resistive (X = 0)' : 'a short circuit (Z = 0)');
        clear(eq);
        eq.appendChild(M.math(M.i('Z'), M.o('='), M.i('R'), M.o('+'), M.i('j'), M.i('X'), M.o('='), M.n(fmtComplex(z, 'Ω'))));
        eq.appendChild(M.math(M.row(M.o('|'), M.i('Z'), M.o('|')), M.o('='), mm('msqrt', [M.sup(M.i('R'), M.n('2')), M.o('+'), M.sup(M.i('X'), M.n('2'))]), M.o('='), M.n(fmt(cAbs(z), 'Ω'))));
        eq.appendChild(M.math(M.i('θ'), M.o('='), M.sup(M.u('tan'), M.row(M.o('−'), M.n('1'))), M.frac(M.i('X'), M.i('R')), M.o('='), M.n(cAbs(z) === 0 ? 'undefined' : fmtDeg(cArgDeg(z)))));
      }
      st.add(slider({ label: 'Resistance R', aria: 'Resistance R in ohms', min: 0, max: C5.R_MAX, step: C5.STEP, value: R, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { R = x; update(); } }));
      const sX = st.add(slider({ label: 'Reactance X', aria: 'Reactance X in ohms', min: -C5.X_MAX, max: C5.X_MAX, step: C5.STEP, value: X, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { X = x; update(); } }));
      [rz, rp, rk].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('The impedance plane: R along the real axis, X along the imaginary axis; 1.5 px per Ω. Dashed: the components R and jX.');
      return { cues: { 1: [zg, rz.el], 2: [zg, rp.el], 3: [zones, rk.el] }, demo: function () { sX.set(C5.X_DEMO); } };
    } },

  { kind: 'teach', title: 'Admittance: Y = 1/Z = G + jB',
    text: ['Admittance is Y = 1/Z = I/V, in siemens (S, once called the mho). In rectangular form Y = G + jB: G is the conductance and B the susceptance.',
      'Divide out 1/(R + jX): G = R/(R² + X²) and B = −X/(R² + X²). So G = 1/R only when X = 0. In polar form |Y| = 1/|Z| and the angle of Y is −θ.'],
    predict: { q: 'Z = 40 + j30 Ω. Its conductance G is…',
      options: ['1/R = 25.0 mS', 'less than 1/R', 'more than 1/R'], correct: 1,
      explain: 'G = R/(R² + X²) = 40/2500 = 16.0 mS, less than 1/R = 25.0 mS. Show me set X = 0: only then does G = 1/R.' },
    build: function (st) {
      const f = zyPlanes(st);
      let R = C5.R0, X = C5.X0;
      const ry = readout('Y, rectangular'), rG = readout('G = R/(R² + X²)'), rR = readout('1/R, for comparison'), rB = readout('B = −X/(R² + X²)');
      const eq = st.eq();
      /** Recompute Y and refresh both planes and the readouts. */
      function update() {
        const z = cx(R, X), y = f.update(z);
        ry.set(yText(y), !y); rG.set(y ? fmt(y.re, 'S') : '∞', !y); rB.set(y ? fmt(y.im, 'S') : '∞', !y);
        rR.set(R === 0 ? '∞ (R = 0)' : fmt(1 / R, 'S'));
        clear(eq);
        eq.appendChild(M.math(M.i('Y'), M.o('='), M.frac(M.n('1'), M.row(M.i('R'), M.o('+'), M.i('j'), M.i('X'))), M.o('='),
          M.frac(M.i('R'), M.row(M.sup(M.i('R'), M.n('2')), M.o('+'), M.sup(M.i('X'), M.n('2')))), M.o('−'), M.i('j'),
          M.frac(M.i('X'), M.row(M.sup(M.i('R'), M.n('2')), M.o('+'), M.sup(M.i('X'), M.n('2'))))));
        eq.appendChild(M.math(M.i('Y'), M.o('='), M.n(yText(y))));
      }
      st.add(slider({ label: 'Resistance R', aria: 'Resistance R in ohms', min: 0, max: C5.R_MAX, step: C5.STEP, value: R, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { R = x; update(); } }));
      const sX = st.add(slider({ label: 'Reactance X', aria: 'Reactance X in ohms', min: -C5.X_MAX, max: C5.X_MAX, step: C5.STEP, value: X, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { X = x; update(); } }));
      [ry, rG, rR, rB].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Left: Z plane, 1 px per Ω. Right: Y plane, 4 px per mS; an arrow longer than the plot is cut at the edge and marked.');
      return { cues: { 1: [f.zp, f.yp, ry.el], 2: [rG.el, rR.el], 3: [f.yp, rB.el] }, demo: function () { sX.set(0); } };
    } },

  { kind: 'teach', title: 'Series and parallel impedances',
    text: ['In series the same current flows through both, so the voltages add: Z = Z₁ + Z₂. In parallel the same voltage is across both, so the currents add: Y = Y₁ + Y₂, which gives Z = Z₁Z₂/(Z₁ + Z₂).',
      'These are the resistor rules with complex numbers. But a reactance can be negative, so the parallel rule can give a larger |Z| than either branch.'],
    predict: { q: 'Set Z₁ = j50 Ω and Z₂ = −j40 Ω, in parallel. |Z| of the pair is…',
      options: ['smaller than 40 Ω', 'between 40 Ω and 50 Ω', 'larger than 50 Ω'], correct: 2,
      explain: 'Z = (j50)(−j40)/(j50 − j40) = 2000/(j10) = −j200 Ω. The branch currents nearly cancel, so the pair passes less current than either branch alone: |Z| = 200 Ω.' },
    build: function (st) {
      const sch = st.part(), plane = st.part(true), arrows = st.part();
      const x0 = 400, y0 = 186;
      phasorAxes(plane, x0, y0, 220, 165, 'R (Ω)', 'X (Ω)', 40);
      let R1 = C5.R1_0, X1 = C5.X1_0, X2 = C5.X2_0, par = false;
      const r1 = readout('Z_{1}'), r2 = readout('Z_{2}'), re = readout('Z_{eq}'), rp = readout('Z_{eq}, polar');
      const eq = st.eq();
      /** Combine the pair, redraw schematic and arrows, refresh the readouts. */
      function update() {
        pairSchematic(sch, par);
        const z1 = cx(R1, X1), z2 = cx(0, X2), sum = cAdd(z1, z2);
        let zeq = null;
        if (!par) zeq = sum;
        else if (cAbs(z1) === 0 || cAbs(z2) === 0) zeq = cx(0);         /* a zero branch shorts the pair */
        else if (cAbs(sum) > 0) zeq = cDiv(cMul(z1, z2), sum);
        const big = Math.max(cAbs(z1), cAbs(z2), zeq ? cAbs(zeq) : 0, C5.MIN_SCALE_OHM), px = C5.PLANE4_PX / big;
        clear(arrows);
        const t1 = phasorArrow(arrows, x0, y0, z1, px, 'comp');
        if (cAbs(z1) > 0) svgText(arrows, t1[0] + 6, t1[1] - 6, 'Z_{1}', 'small', 'start');
        const o2 = par ? [x0, y0] : t1;                                  /* series: Z2 drawn tip to tail */
        const t2 = phasorArrow(arrows, o2[0], o2[1], z2, px, 'comp');
        if (cAbs(z2) > 0) svgText(arrows, t2[0] + 6, t2[1] + 4, 'Z_{2}', 'small', 'start');
        if (zeq) { const te = phasorArrow(arrows, x0, y0, zeq, px, 'zarrow'); if (cAbs(zeq) > 0) svgText(arrows, te[0] + 8, te[1] + (zeq.im >= 0 ? -8 : 18), 'Z_{eq}', 'lbl', 'start'); }
        else { svgText(arrows, 470, 60, 'Z_{1} + Z_{2} = 0: no current enters the pair,', 'lbl t-err'); svgText(arrows, 470, 80, 'it is an open circuit (|Z_{eq}| → ∞)', 'lbl t-err'); }
        svgText(arrows, 630, 352, 'scale: ' + fmt(big, 'Ω') + ' = ' + C5.PLANE4_PX + ' px', 'small', 'end');
        r1.set(fmtComplex(z1, 'Ω')); r2.set(fmtComplex(z2, 'Ω'));
        re.set(zeq ? fmtComplex(zeq, 'Ω') : '∞ (open circuit)', !zeq); rp.set(zeq ? (cAbs(zeq) > 0 ? fmtPhasor(zeq, 'Ω') : '0.0 Ω') : '∞', !zeq);
        clear(eq);
        if (!par) eq.appendChild(M.math(M.s('Z', 'eq'), M.o('='), M.s('Z', '1'), M.o('+'), M.s('Z', '2'), M.o('='), M.n(fmtComplex(zeq, 'Ω'))));
        else {
          eq.appendChild(M.math(M.s('Z', 'eq'), M.o('='), M.frac(M.row(M.s('Z', '1'), M.s('Z', '2')), M.row(M.s('Z', '1'), M.o('+'), M.s('Z', '2')))));
          eq.appendChild(M.math(M.o('='), M.n(zeq ? fmtComplex(zeq, 'Ω') : '∞ (open circuit)')));
        }
      }
      const s1 = st.add(slider({ label: 'R_{1}', aria: 'Resistance of Z1 in ohms', min: 0, max: C5.R_MAX, step: C5.STEP, value: R1, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { R1 = x; update(); } }));
      st.add(slider({ label: 'X_{1}', aria: 'Reactance of Z1 in ohms', min: -C5.X_MAX, max: C5.X_MAX, step: C5.STEP, value: X1, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { X1 = x; update(); } }));
      st.add(slider({ label: 'X_{2}', aria: 'Reactance of Z2 in ohms', min: -C5.X_MAX, max: C5.X_MAX, step: C5.STEP, value: X2, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { X2 = x; update(); } }));
      const sm = st.add(segmented({ label: 'Connection', options: [{ value: false, label: 'series' }, { value: true, label: 'parallel' }], value: par, onChange: function (x) { par = x; update(); } }));
      [r1, r2, re, rp].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Z₁ = R₁ + jX₁ and Z₂ = jX₂. Dashed: Z₁ and Z₂ (tip to tail in series); solid: Z_{eq}. The longest arrow on screen sets the scale.');
      return { cues: { 1: [sch, arrows, re.el], 2: [sch, arrows, rp.el] }, demo: function () { s1.set(C5.R1_DEMO); sm.set(true); } };
    } },

  { kind: 'teach', title: 'Your turn: conductance',
    text: ['Use the sliders to see how G changes with R and X. Then work the question by hand: the sliders move in 5 Ω steps, so they cannot show the exact case.'],
    yourTurn: { q: 'An element has Z = 12 + j16 Ω. What is its conductance G, in mS?', unit: 'mS',
      answer: 30, errors: [
        { value: 83.3, msg: 'That is 1/R. With X ≠ 0, G = R/(R² + X²).' },
        { value: 62.5, msg: 'That is 1/X. G uses both R and X: G = R/(R² + X²).' },
        { value: 50, msg: 'That is 1/|Z| = |Y|, the magnitude of the admittance. G is only its real part.' },
        { value: -40, msg: 'That is the susceptance B = −X/(R² + X²). G is the real part.' },
        { value: 0.03, msg: 'Check the unit: 0.03 S is right, but the answer is asked in mS.' }],
      right: 'Right: R² + X² = 144 + 256 = 400 Ω², so G = 12/400 = 0.030 S = 30 mS (and B = −16/400 = −40 mS).',
      wrong: 'Divide out 1/(R + jX) with the conjugate, then take the real part.',
      solution: 'Y = 1/(12 + j16) = (12 − j16)/(12² + 16²) = (12 − j16)/400 S. G = 12/400 = 0.030 S = 30 mS; B = −40 mS.' },
    build: function (st) {
      const f = zyPlanes(st);
      let R = C5.R0, X = C5.X0;
      const ry = readout('Y, rectangular'), rG = readout('G'), rR = readout('1/R, for comparison');
      /** Recompute Y and refresh both planes and the readouts. */
      function update() {
        const y = f.update(cx(R, X));
        ry.set(yText(y), !y); rG.set(y ? fmt(y.re, 'S') : '∞', !y); rR.set(R === 0 ? '∞ (R = 0)' : fmt(1 / R, 'S'));
      }
      st.add(slider({ label: 'Resistance R', aria: 'Resistance R in ohms', min: 0, max: C5.R_MAX, step: C5.STEP, value: R, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { R = x; update(); } }));
      st.add(slider({ label: 'Reactance X', aria: 'Reactance X in ohms', min: -C5.X_MAX, max: C5.X_MAX, step: C5.STEP, value: X, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { X = x; update(); } }));
      [ry, rG, rR].forEach(function (r) { st.add(r); });
      update();
      st.caption('Left: Z plane, 1 px per Ω. Right: Y plane, 4 px per mS; an arrow longer than the plot is cut at the edge and marked.');
      return { cues: { 1: [rG.el, rR.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'num', q: 'An impedance is Z = 6 − j8 Ω. What is its angle θ, in degrees?', unit: '°', answer: -53.13,
        errors: [{ value: 53.13, msg: 'The size is right, but X is negative, so Z lies below the real axis (slide 2).' },
          { value: -36.87, msg: 'That is tan⁻¹(R/X). The angle is θ = tan⁻¹(X/R) (slide 2).' }],
        right: 'Right: θ = tan⁻¹(−8/6) = −53.1°, so Z = 10∠−53.1° Ω (capacitive).', wrong: 'Use θ = tan⁻¹(X/R) and check the quadrant (slide 2).' },
      { type: 'mc', q: 'An element has Z = 0 − j25 Ω. It is…', options: ['inductive', 'capacitive', 'resistive'], correct: 1,
        right: 'Right: X = −25 Ω is negative, so the element is capacitive (slide 2).', wrong: 'Look at the sign of X: X > 0 is inductive, X < 0 capacitive (slide 2).' },
      { type: 'num', q: 'Z₁ = 10 + j20 Ω and Z₂ = 10 − j20 Ω are in series. What is |Z| of the pair, in Ω?', unit: 'Ω', answer: 20,
        errors: [{ value: 44.72, msg: 'That adds the magnitudes |Z₁| + |Z₂|. Add the complex numbers first (slide 4).' }],
        right: 'Right: Z = (10 + j20) + (10 − j20) = 20 + j0 Ω, so |Z| = 20 Ω. The reactances cancel.', wrong: 'In series, add the real parts and the imaginary parts separately (slide 4).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['Impedance and admittance are complex numbers. Resistance and conductance are their real parts, reactance and susceptance their imaginary parts, and G = 1/R only when there is no reactance.'],
    equations: [
      { label: 'Impedance', slide: 2, math: function () { return M.math(M.i('Z'), M.o('='), M.frac(M.i('V'), M.i('I')), M.o('='), M.i('R'), M.o('+'), M.i('j'), M.i('X'), M.o('='), M.row(M.o('|'), M.i('Z'), M.o('|')), M.o('∠'), M.i('θ')); } },
      { label: 'Admittance', slide: 3, math: function () { return M.math(M.i('Y'), M.o('='), M.frac(M.n('1'), M.i('Z')), M.o('='), M.i('G'), M.o('+'), M.i('j'), M.i('B')); } },
      { label: 'Conductance', slide: 3, math: function () { return M.math(M.i('G'), M.o('='), M.frac(M.i('R'), M.row(M.sup(M.i('R'), M.n('2')), M.o('+'), M.sup(M.i('X'), M.n('2'))))); } },
      { label: 'Series', slide: 4, math: function () { return M.math(M.i('Z'), M.o('='), M.s('Z', '1'), M.o('+'), M.s('Z', '2')); } },
      { label: 'Parallel', slide: 4, math: function () { return M.math(M.i('Y'), M.o('='), M.s('Y', '1'), M.o('+'), M.s('Y', '2'), M.o(','), M.i('Z'), M.o('='), M.frac(M.row(M.s('Z', '1'), M.s('Z', '2')), M.row(M.s('Z', '1'), M.o('+'), M.s('Z', '2')))); } }
    ],
    next: { title: 'C6 · Complex Algebra and Phasors', file: 'C6_Complex_Algebra_and_Phasors_v1.0.0.html' },
    seeAlso: [{ title: 'Impedance vs Resistance (animation)', file: '../../Impedance vs Resistance Fall2026.html' }] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C5', title: 'Impedance and Admittance', slides: C5_SLIDES };
