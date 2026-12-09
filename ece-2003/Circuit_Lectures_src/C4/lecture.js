/* ═══ LECTURE C4 · THE PASSIVE SIGN CONVENTION AND POWER BALANCE ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C4_Passive_Sign_Convention_and_Power_Balance_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Every power on screen comes from the circuit core (pscPower, solveDC); p is the power ABSORBED (passive sign convention). */
/* ═══ CONSTANTS ═══ */
const C4 = {
  V0: 6, I0: 2,                        /* slide 2 start: element voltage (V), current along its arrow (A) */
  V_MAX: 10, I_MAX: 3,                 /* slide 2 slider limits: ±10 V, ±3 A */
  PX_PER_W_EL: 3,                      /* slide 2 bar: px per watt (|p| ≤ 30 W → 90 px) */
  V1_0: 10, V2_0: 12, R0: 400,         /* slide 3 start: sources (V) and resistor (Ω) */
  V2_DEMO: 6,                          /* slide 3 Show me: v2 lowered to 6 V */
  BAR_FULL_PX: 90,                     /* slide 3 bars: the largest |p| on screen is drawn this tall (px) */
  VC0: 13, VC_MIN: 10, VC_MAX: 14,     /* slide 4 charger output (V) */
  R_INT: 0.5, V_BAT: 12,               /* slide 4 charger internal resistance (Ω), battery (V) */
  PX_PER_W_CHG: 1.5,                   /* slide 4 bars: px per watt (|p| ≤ 56 W → 84 px) */
  BAR_Y: 190, BAR_W: 34                /* bar baseline (px) and bar width (px) */
};

/* ═══ FIGURE HELPERS ═══ */
/** Two sources joined + to + through a resistor (one loop); labels name the parts. Returns the parts for cues. */
function twoSourceLoop(st, lab) {
  const base = st.part(true), s1 = st.part(), r = st.part(), s2 = st.part(), arrow = st.part();
  symVSource(s1, 90, 130, 90, 250); svgText(s1, 56, 196, lab.s1, 'lbl t-volt', 'end');
  symWire(base, [[90, 130], [90, 80], [160, 80]]);
  symResistor(r, 160, 80, 300, 80); svgText(r, 230, 58, lab.r, 'lbl');
  symWire(base, [[300, 80], [370, 80], [370, 130]]);
  symVSource(s2, 370, 130, 370, 250); svgText(s2, 404, 196, lab.s2, 'lbl t-volt', 'start');
  symWire(base, [[370, 250], [370, 300], [90, 300], [90, 250]]);
  symArrow(arrow, 200, 104, 260, 104, 'iarrow'); svgText(arrow, 230, 126, 'i', 'lbl t-curr');
  return { base: base, s1: s1, r: r, s2: s2, arrow: arrow };
}

/** Signed power bars: absorbed up (purple), delivered down (brown); items = [{name, p}], scale in px per watt. */
function powerBars(g, items, x0, pxPerW) {
  clear(g);
  const y0 = C4.BAR_Y;
  svgText(g, x0 - 24, 70, '▲ absorbed', 'small t-pabs', 'start');
  svgText(g, x0 - 24, 330, '▼ delivered', 'small t-pdel', 'start');
  svgEl('line', { x1: x0 - 24, y1: y0, x2: x0 + items.length * 60, y2: y0, 'class': 'axis' }, g);
  items.forEach(function (it, k) {
    const x = x0 + k * 60, hgt = Math.abs(it.p) * pxPerW, abs = it.p >= 0;
    svgEl('rect', { x: x - C4.BAR_W / 2 + 12, y: abs ? y0 - hgt : y0, width: C4.BAR_W, height: Math.max(hgt, 0.5), 'class': abs ? 'bar-abs' : 'bar-del' }, g);
    svgText(g, x + 12, abs ? y0 + 20 : y0 - 8, it.name, 'small');
  });
}

/** One-element figure of slide 2: box, polarity marks and a group for the voltage label; returns the parts. */
function pscElement(st) {
  const base = st.part(true), pol = st.part(), arr = st.part(), bar = st.part();
  symBox(base, 250, 60, 250, 340, 34, 100);
  symPolarity(pol, 214, 168, 214, 242);
  const vg = svgEl('g', {}, pol);
  return { base: base, pol: pol, arr: arr, bar: bar, vg: vg };
}

/* ═══ SLIDES ═══ */
const C4_SLIDES = [
  { kind: 'opening', title: 'The Passive Sign Convention and Power Balance',
    objectives: ['apply the passive sign convention to any element and write its power as p = v·i or p = −v·i;',
      'read the sign of p: positive means the element absorbs power, negative means it delivers power;',
      'check a solved circuit with the power balance: the powers absorbed by all the elements add to zero.'],
    misconception: 'a source always delivers power.',
    build: function (st) {
      const f = twoSourceLoop(st, { s1: 'charger', r: 'R_{int}', s2: 'battery' });
      st.caption('A battery charger connected to a car battery. Both are sources. Which one delivers power?');
      return { cues: { 1: [f.s2] } };
    } },

  { kind: 'teach', title: 'The passive sign convention',
    text: ['Mark a + and a − for the voltage v and draw an arrow for the current i. If the arrow enters the + terminal, the element absorbs p = v·i. If it enters the − terminal, it absorbs p = −v·i.',
      'A positive p means the element absorbs power. A negative p means it delivers power.'],
    predict: { q: 'Reverse the current arrow and change the sign of i, so the same current flows. The power p…',
      options: ['stays the same', 'changes sign', 'becomes zero'], correct: 0,
      explain: 'Nothing in the element has changed, only how it is described. Two sign changes (the formula and the value of i) cancel, so p is the same.' },
    build: function (st) {
      const f = pscElement(st);
      let v = C4.V0, i = C4.I0, intoPlus = true;
      const rp = readout('Power absorbed, p', 'v-pabs'), rs = readout('The element');
      const eq = st.eq();
      /** Redraw the arrow and bar and recompute p from the passive sign convention. */
      function update() {
        const p = pscPower(v, i, intoPlus);
        clear(f.vg); svgText(f.vg, 196, 210, 'v = ' + fmt(v, 'V'), 'lbl t-volt', 'end');
        clear(f.arr);
        if (intoPlus) { symArrow(f.arr, 284, 76, 284, 128, 'iarrow'); svgText(f.arr, 298, 108, 'i = ' + fmt(i, 'A'), 'lbl t-curr', 'start'); svgText(f.arr, 298, 128, 'arrow enters +', 'small', 'start'); }
        else { symArrow(f.arr, 284, 324, 284, 272, 'iarrow'); svgText(f.arr, 298, 300, 'i = ' + fmt(i, 'A'), 'lbl t-curr', 'start'); svgText(f.arr, 298, 320, 'arrow enters −', 'small', 'start'); }
        powerBars(f.bar, [{ name: 'p', p: p }], 500, C4.PX_PER_W_EL);
        rp.set(fmt(p, 'W'));
        rs.set(Math.abs(p) < ZERO_FLOOR ? 'neither (p = 0)' : p > 0 ? 'absorbs power' : 'delivers power');
        clear(eq);
        eq.appendChild(M.math(M.c('v-pabs', M.i('p')), M.o('='), intoPlus ? M.row() : M.o('−'), M.c('v-volt', M.i('v')), M.o('·'), M.c('v-curr', M.i('i'))));
        eq.appendChild(M.math(M.c('v-pabs', M.i('p')), M.o('='), intoPlus ? M.row() : M.o('−'), M.c('v-volt', M.n(fmt(v, 'V'))), M.o('×'),
          M.c('v-curr', M.n(i < 0 ? '(' + fmt(i, 'A') + ')' : fmt(i, 'A'))), M.o('='), M.c('v-pabs', M.n(fmt(p, 'W')))));
      }
      st.add(slider({ label: 'Voltage v', aria: 'Element voltage in volts, plus at the top', min: -C4.V_MAX, max: C4.V_MAX, step: 0.5, value: v, show: function (x) { return fmt(x, 'V'); }, onInput: function (x) { v = x; update(); } }));
      const sI = st.add(slider({ label: 'Current i', aria: 'Element current in amperes along its arrow', min: -C4.I_MAX, max: C4.I_MAX, step: 0.25, value: i, show: function (x) { return fmt(x, 'A'); }, onInput: function (x) { i = x; update(); } }));
      const sA = st.add(segmented({ label: 'Current arrow', options: [{ value: true, label: 'enters +' }, { value: false, label: 'enters −' }], value: intoPlus, onChange: function (x) { intoPlus = x; update(); } }));
      [rp, rs].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('A general circuit element. The + and − marks and the arrow are references, chosen before solving; bar height is proportional to p.');
      return { cues: { 1: [f.pol], 2: [f.arr], 3: [f.bar, rp.el, rs.el] },
        demo: function () { const iNow = i; sA.set(!intoPlus); sI.set(-iNow); } };
    } },

  { kind: 'teach', title: 'Power balance: the powers add to zero',
    text: ['Apply the sign convention to every element, sources included. With the arrow i, the current leaves the + of v_{1}, so p_{1} = −v_{1}·i; it enters the + of v_{2}, so p_{2} = v_{2}·i; the resistor absorbs p_{R} = i²R.',
      'In every circuit the powers absorbed add to zero: Σp = 0. What some elements deliver, the others absorb.'],
    predict: { q: 'Now v_{2} = 12 V is above v_{1} = 10 V. Lower v_{2} to 6 V. Source v_{2} then…',
      options: ['still delivers power', 'absorbs power', 'has zero power'], correct: 1,
      explain: 'With v_{2} below v_{1}, the loop current reverses to +10 mA. It enters the + of v_{2}, so p_{2} = 6 V × 10 mA = +60 mW: v_{2} absorbs.' },
    build: function (st) {
      const f = twoSourceLoop(st, { s1: 'v_{1}', r: 'R', s2: 'v_{2}' }), bars = st.part();
      let V1 = C4.V1_0, V2 = C4.V2_0, R = C4.R0;
      const ri = readout('Loop current, i', 'v-curr'), r1 = readout('v_{1} absorbs, p_{1}', 'v-pabs'), rR = readout('R absorbs, p_{R}', 'v-pabs'),
        r2 = readout('v_{2} absorbs, p_{2}', 'v-pabs');
      const eq = st.eq();
      /** Solve the loop, redraw the bars and refresh the balance. */
      function update() {
        const s = solveDC({ elements: [{ id: 'V1', type: 'V', a: 'n1', b: '0', value: V1 }, { id: 'R', type: 'R', a: 'n1', b: 'n2', value: R },
          { id: 'V2', type: 'V', a: 'n2', b: '0', value: V2 }] });
        const i = s.i('R'), p1 = s.p('V1'), pR = s.p('R'), p2 = s.p('V2'), sum = s.sumP();
        const pMax = Math.max(Math.abs(p1), Math.abs(pR), Math.abs(p2));
        powerBars(bars, [{ name: 'v_{1}', p: p1 }, { name: 'R', p: pR }, { name: 'v_{2}', p: p2 }], 480, pMax > ZERO_FLOOR ? C4.BAR_FULL_PX / pMax : 0);
        ri.set(fmt(i, 'A')); r1.set(fmt(p1, 'W')); rR.set(fmt(pR, 'W')); r2.set(fmt(p2, 'W'));
        clear(eq);
        eq.appendChild(M.math(M.o('∑'), M.i('p'), M.o('='), M.s('p', '1'), M.o('+'), M.s('p', 'R'), M.o('+'), M.s('p', '2')));
        eq.appendChild(M.math(M.o('='), M.c('v-pabs', M.n(fmt(p1, 'W'))), M.o('+'), M.c('v-pabs', M.n(fmt(pR, 'W'))), M.o('+'),
          M.c('v-pabs', M.n(p2 < 0 ? '(' + fmt(p2, 'W') + ')' : fmt(p2, 'W')))));
        eq.appendChild(M.math(M.o('='), M.c('v-pabs', M.n(fmt(sum, 'W')))));
      }
      st.add(slider({ label: 'Source v_{1}', aria: 'Source v1 in volts', min: 1, max: 12, step: 0.5, value: V1, show: function (x) { return fmt(x, 'V'); }, onInput: function (x) { V1 = x; update(); } }));
      const s2 = st.add(slider({ label: 'Source v_{2}', aria: 'Source v2 in volts', min: 0, max: 12, step: 0.5, value: V2, show: function (x) { return fmt(x, 'V'); }, onInput: function (x) { V2 = x; update(); } }));
      st.add(slider({ label: 'Resistor R', aria: 'Resistance in ohms', min: 100, max: 1000, step: 100, value: R, show: function (x) { return fmt(x, 'Ω'); }, onInput: function (x) { R = x; update(); } }));
      [ri, r1, rR, r2].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Ideal sources and resistor, solved by the circuit core. Bars: absorbed (up), delivered (down); the largest |p| on screen sets the bar scale.');
      return { cues: { 1: [f.arrow, ri.el], 2: [f.s1, f.s2, r1.el, r2.el], 3: [bars, eq] }, demo: function () { s2.set(C4.V2_DEMO); } };
    } },

  { kind: 'teach', title: 'Your turn: can a source absorb power?',
    text: ['A battery charger is a source with a small internal resistance. Move its output v_{c} above and below the 12 V battery and watch the sign of the battery’s power.'],
    yourTurn: { q: 'A 9 V source and a 6 V source are joined + to + through a 50 Ω resistor, as in the figure. What power does the 6 V source absorb?', unit: 'W',
      answer: 0.36, errors: [
        { value: -0.36, msg: 'The size is right; check the sign. The current enters the + of the 6 V source, so p = +v·i.' },
        { value: 0.54, msg: 'That is the power the 9 V source delivers. The 6 V source absorbs v·i with its own voltage.' },
        { value: 0.18, msg: 'That is the power in the 50 Ω resistor, i²R. Use the 6 V source’s own voltage and current.' },
        { value: 0.06, msg: 'That is the current i, in amperes. Multiply it by the 6 V source’s voltage.' },
        { value: 360, msg: 'Check the unit: the answer is asked in watts, not milliwatts.' }],
      right: 'Right: i = (9 − 6) V ÷ 50 Ω = 60 mA enters the + of the 6 V source, so it absorbs p = 6 V × 60 mA = 0.36 W.',
      wrong: 'Find the loop current first, then apply the sign convention to the 6 V source.',
      solution: 'KVL: −9 + 50·i + 6 = 0, so i = 3 ÷ 50 = 0.06 A. The 6 V source: p = +6 × 0.06 = 0.36 W (absorbs). Check: 9 V source −0.54 W, resistor +0.18 W, 6 V source +0.36 W; the sum is 0.' },
    build: function (st) {
      const f = twoSourceLoop(st, { s1: 'v_{c}', r: 'R_{int} = ' + fmt(C4.R_INT, 'Ω'), s2: fmt(C4.V_BAT, 'V') }), bars = st.part();
      svgText(f.s1, 56, 222, 'charger', 'small', 'end'); svgText(f.s2, 404, 222, 'battery', 'small', 'start');
      let VC = C4.VC0;
      const ri = readout('Current, i', 'v-curr'), rc = readout('Charger absorbs', 'v-pabs'), rR = readout('R_{int} absorbs', 'v-pabs'),
        rb = readout('Battery absorbs', 'v-pabs'), rst = readout('Battery is');
      /** Solve charger and battery and refresh the bars. */
      function update() {
        const s = solveDC({ elements: [{ id: 'VC', type: 'V', a: 'n1', b: '0', value: VC }, { id: 'R', type: 'R', a: 'n1', b: 'n2', value: C4.R_INT },
          { id: 'VB', type: 'V', a: 'n2', b: '0', value: C4.V_BAT }] });
        const pb = s.p('VB');
        powerBars(bars, [{ name: 'v_{c}', p: s.p('VC') }, { name: 'R_{int}', p: s.p('R') }, { name: 'battery', p: pb }], 480, C4.PX_PER_W_CHG);
        ri.set(fmt(s.i('R'), 'A')); rc.set(fmt(s.p('VC'), 'W')); rR.set(fmt(s.p('R'), 'W')); rb.set(fmt(pb, 'W'));
        rst.set(Math.abs(pb) < ZERO_FLOOR ? 'idle (p = 0)' : pb > 0 ? 'charging: absorbs' : 'discharging: delivers');
      }
      st.add(slider({ label: 'Charger v_{c}', aria: 'Charger output in volts', min: C4.VC_MIN, max: C4.VC_MAX, step: 0.1, value: VC, show: function (x) { return fmt(x, 'V'); }, onInput: function (x) { VC = x; update(); } }));
      [ri, rc, rR, rb, rst].forEach(function (r) { st.add(r); });
      update();
      st.caption('Ideal 12 V battery model and a charger with 0.5 Ω internal resistance. Bars: absorbed (up), delivered (down).');
      return { cues: { 1: [f.s1, f.r], 2: [f.s2, rb.el, rst.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'num', q: 'An element has v = 4 V (+ at the top) and i = 2 A, with the current arrow leaving the + terminal. What power does it absorb?', unit: 'W', answer: -8,
        errors: [{ value: 8, msg: 'The arrow leaves the + terminal (it enters −), so p = −v·i (slide 2).' }, { value: 2, msg: 'Multiply v and i; do not divide (slide 2).' }],
        right: 'Right: the arrow enters the − terminal, so p = −v·i = −4 V × 2 A = −8 W: the element delivers 8 W.', wrong: 'Check which terminal the arrow enters, then use p = v·i or p = −v·i (slide 2).' },
      { type: 'mc', q: 'With every element on the passive sign convention, the powers absorbed by all the elements of a circuit add to…',
        options: ['the power of the largest source', 'zero', 'the power in the resistors'], correct: 1,
        right: 'Right: Σp = 0. What some elements deliver, the others absorb (slide 3).', wrong: 'Each delivered watt is absorbed somewhere, so the signed sum is zero (slide 3).' },
      { type: 'mc', q: 'A source in a circuit…', options: ['always delivers power', 'can absorb power, as a battery does while it charges', 'absorbs power only if it is a current source'], correct: 1,
        right: 'Right: when the current enters its + terminal, a source absorbs power (slide 4).', wrong: 'A source absorbs power whenever its current enters its + terminal, as a charging battery does (slide 4).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['Every element follows the same sign rule, sources included. A positive p is power absorbed, a negative p is power delivered, and the signed powers of a circuit add to zero.'],
    equations: [
      { label: 'Arrow enters +', slide: 2, math: function () { return M.math(M.i('p'), M.o('='), M.i('v'), M.o('·'), M.i('i')); } },
      { label: 'Arrow enters −', slide: 2, math: function () { return M.math(M.i('p'), M.o('='), M.o('−'), M.i('v'), M.o('·'), M.i('i')); } },
      { label: 'Absorbs when', slide: 2, math: function () { return M.math(M.i('p'), M.o('>'), M.n('0')); } },
      { label: 'Power balance', slide: 3, math: function () { return M.math(M.o('∑'), M.i('p'), M.o('='), M.n('0')); } }
    ],
    nextNote: 'C5 · Impedance and Admittance is coming in Week 2.',
    seeAlso: [] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C4', title: 'The Passive Sign Convention and Power Balance', slides: C4_SLIDES };
