/* ═══ LECTURE C1 · CHARGE, CURRENT, VOLTAGE AND POWER ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C1_Charge_Current_Voltage_Power_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Every number on screen comes from the circuit core (chargeMoved, electrons, solveDC); none is typed in by hand. */
/* ═══ CONSTANTS ═══ */
const C1 = {
  I0: 1.5, DT0: 4,                 /* slide 2 start: current (A), counting time (s) */
  Q0: 2, V0: 3,                    /* slide 3 start: charge packet (C), source voltage (V) */
  VS0: 6, RL0: 24,                 /* slide 4 start: source (V), lamp resistance (Ω) */
  T0: 10, T_MAX: 30,               /* slide 5: start time and longest time on the plot (s) */
  DRIFT_PX: 28,                    /* animation: px/s of drift per ampere (schematic, not to scale) */
  LADDER_PX_PER_V: 20,             /* slide 3: px of ladder height per volt */
  LOOP_PX_PER_A: 140,              /* slide 4: px/s of dot speed per ampere */
  RISE_PX: 40                      /* slide 3: px/s the charge packet climbs (schematic) */
};

/* ═══ FIGURE HELPERS ═══ */
/** The source-and-lamp loop used across the series (opening figure); returns its parts for cues. */
function lampLoop(st, withMeters) {
  const base = st.part(true), src = st.part(), lamp = st.part(), m1 = st.part(), m2 = st.part();
  symVSource(src, 110, 120, 110, 260);
  svgText(src, 70, 196, 'v_{s}', 'lbl t-volt');
  symWire(base, [[110, 120], [110, 80], [190, 80]]);
  if (withMeters) { symAmmeter(m1, 190, 80, 270, 80); svgText(m1, 230, 116, 'A1', 'lbl'); }
  else symWire(base, [[190, 80], [270, 80]]);
  symWire(base, [[270, 80], [430, 80]]);
  symResistor(lamp, 430, 80, 430, 300);
  svgText(lamp, 452, 196, 'lamp', 'lbl', 'start');
  symWire(base, [[430, 300], [310, 300]]);
  if (withMeters) { symAmmeter(m2, 310, 300, 230, 300); svgText(m2, 270, 278, 'A2', 'lbl'); }
  else symWire(base, [[310, 300], [230, 300]]);
  symWire(base, [[230, 300], [110, 300], [110, 260]]);
  return { src: src, lamp: lamp, m1: m1, m2: m2, base: base };
}

/** Solve the source-and-lamp loop with ammeters A1 (into the lamp) and A2 (out of the lamp). */
function solveLamp(V, R) {
  return solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: V }, { id: 'A1', type: 'SHORT', a: 'p', b: 'm' },
    { id: 'Rl', type: 'R', a: 'm', b: 'k', value: R }, { id: 'A2', type: 'SHORT', a: 'k', b: '0' }] });
}

/** Smallest of 1, 2, 2.5 or 5 × 10^n at or above x (plot axis limit). */
function niceCeil(x) {
  const e = Math.pow(10, Math.floor(Math.log10(x)));
  return [1, 2, 2.5, 5, 10].map(function (m) { return m * e; }).find(function (v) { return v >= x * 0.9999; });
}

/** Point at distance s along the closed loop path of the lamp circuit (clockwise from the source + terminal). */
function loopPoint(s) {
  const pts = [[110, 120], [110, 80], [430, 80], [430, 300], [110, 300], [110, 120]];
  let len = 0; const seg = [];
  for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(d); len += d; }
  s = ((s % len) + len) % len;
  for (let k = 0; k < seg.length; k++) {
    if (s <= seg[k]) { const f = s / seg[k]; return [pts[k][0] + f * (pts[k + 1][0] - pts[k][0]), pts[k][1] + f * (pts[k + 1][1] - pts[k][1]), len]; }
    s -= seg[k];
  }
  return [pts[0][0], pts[0][1], len];
}

/* ═══ SLIDES ═══ */
const C1_SLIDES = [
  { kind: 'opening', title: 'Charge, Current, Voltage and Power',
    objectives: ['find a current from the charge that passes a point in a given time;',
      'explain voltage as the energy each coulomb gains or loses between two points;',
      'find the power and the energy an element converts from its voltage and current.'],
    misconception: 'a lamp “uses up” current, so less current comes out of it than goes in.',
    build: function (st) {
      const f = lampLoop(st, false);
      const arr = st.part();
      symArrow(arr, 220, 62, 320, 62, 'iarrow'); svgText(arr, 270, 50, 'i', 'lbl t-curr');
      st.caption('The source-and-lamp circuit used throughout this series.');
      return { cues: { 1: [f.src, f.lamp, arr] } };
    } },

  { kind: 'teach', title: 'Current is charge in motion',
    text: ['Current is the rate at which charge passes a point. It is measured in amperes: 1 A is one coulomb per second.',
      'The arrow is the reference direction: the way positive charge would move. In a metal wire the electrons (negative) drift the opposite way.'],
    predict: { q: 'Keep Δt the same and double the current. The charge through the window in Δt…',
      options: ['halves', 'stays the same', 'doubles'], correct: 2,
      explain: 'Δq = i·Δt, so twice the current carries twice the charge through the window in the same time.' },
    build: function (st) {
      const tube = st.part(true), arr = st.part(), carriers = st.part(), win = st.part();
      svgEl('rect', { x: 60, y: 130, width: 520, height: 56, rx: 28, 'class': 'box' }, tube);
      svgText(tube, 70, 116, 'copper wire', 'small', 'start');
      symArrow(arr, 250, 96, 390, 96, 'iarrow'); svgText(arr, 320, 84, 'i (reference direction)', 'lbl t-curr');
      svgEl('rect', { x: 312, y: 120, width: 16, height: 76, 'class': 'axis', 'stroke-dasharray': '5 4' }, win);
      svgText(win, 320, 222, 'counting window', 'small');
      symArrow(carriers, 240, 262, 150, 262, 'iarrow'); svgText(carriers, 250, 267, 'electrons (−) drift this way', 'small', 'start');
      const dots = [];
      for (let k = 0; k < 18; k++) dots.push(svgEl('circle', { cx: 70 + k * 29, cy: k % 2 ? 150 : 166, r: 6, 'class': 'electron' }, carriers));
      let I = C1.I0, dt = C1.DT0;
      const rq = readout('Charge through window, Δq', 'v-curr'), rn = readout('Electrons, Δq/e', 'v-curr');
      const eq = st.eq();
      /** Recompute the readouts and the live equation from the controls. */
      function update() {
        const q = chargeMoved(I, dt);
        rq.set(fmt(q, 'C')); rn.set(fmtSci(electrons(q)));
        clear(eq); eq.appendChild(M.math(M.i('i'), M.o('='), M.frac(M.i('Δq'), M.i('Δt')), M.t('  (steady current)')));
        eq.appendChild(M.math(M.c('v-curr', M.row(M.i('Δq'), M.o('='), M.i('i'), M.o('·'), M.i('Δt'))), M.o('='),
          M.n(fmt(I, 'A')), M.o('×'), M.n(fmt(dt, 's')), M.o('='), M.c('v-curr', M.n(fmt(q, 'C')))));
      }
      const sI = st.add(slider({ label: 'Current i', aria: 'Current i in amperes', min: 0.5, max: 5, step: 0.5, value: I, show: function (v) { return fmt(v, 'A'); }, onInput: function (v) { I = v; update(); } }));
      st.add(slider({ label: 'Time Δt', aria: 'Counting time delta t in seconds', min: 1, max: 10, step: 1, value: dt, show: function (v) { return fmt(v, 's'); }, onInput: function (v) { dt = v; update(); } }));
      st.add(rq); st.add(rn);
      st.side.appendChild(eq);
      update();
      st.animate(function (s) { dots.forEach(function (d) { let x = Number(d.getAttribute('cx')) - C1.DRIFT_PX * I * s; if (x < 66) x += 522; d.setAttribute('cx', x); }); });
      st.caption('Schematic: each circle stands for a huge number of electrons; size and speed are not to scale. e = 1.602 × 10^{−19} C.');
      return { cues: { 1: [arr], 2: [carriers], 3: [win, rq.el, rn.el] }, demo: function () { sI.set(Math.min(5, I * 2)); } };
    } },

  { kind: 'teach', title: 'Voltage is energy per unit charge',
    text: ['Voltage is the energy each coulomb gains or loses between two points. It is measured in volts: 1 V is one joule per coulomb.',
      'Voltage is always between two points. We call one node the reference, or ground, and give it 0 V.'],
    predict: { q: 'Keep the charge q the same and raise the source voltage from 3 V to 9 V. The energy q gains…',
      options: ['stays the same', 'triples', 'falls to one third'], correct: 1,
      explain: 'w = q·v: three times the voltage gives each coulomb three times the energy.' },
    build: function (st) {
      const base = st.part(true), src = st.part(), ladder = st.part(), gnd = st.part();
      symVSource(src, 120, 110, 120, 290); svgText(src, 80, 205, 'v_{s}', 'lbl t-volt');
      symWire(base, [[120, 110], [120, 70], [260, 70]]); symResistor(base, 260, 70, 260, 330); symWire(base, [[260, 330], [120, 330], [120, 290]]);
      svgText(base, 282, 205, 'lamp', 'lbl', 'start');
      symGround(gnd, 120, 330); svgText(gnd, 140, 362, 'reference node (ground)', 'small', 'start');
      const yBase = 330;
      svgEl('line', { x1: 380, y1: yBase, x2: 600, y2: yBase, 'class': 'axis' }, ladder);
      svgText(ladder, 600, yBase - 8, '0 V', 'small', 'end');
      const top = svgEl('line', { x1: 380, y1: 0, x2: 600, y2: 0, 'class': 'axis', 'stroke-dasharray': '6 4' }, ladder);
      const topTxt = svgText(ladder, 600, 0, '+ terminal', 'small', 'end');
      const vArrow = svgEl('g', {}, ladder);
      const packet = svgEl('circle', { cx: 500, cy: yBase - 12, r: 11, 'class': 'charge' }, ladder);
      const pTxt = svgText(ladder, 520, yBase - 8, 'q', 'lbl t-curr', 'start');
      svgText(ladder, 490, 44, 'energy level of the charge', 'small');
      let q = C1.Q0, V = C1.V0, rise = 0;
      const rw = readout('Energy gained, w', 'v-volt');
      const eq = st.eq();
      /** Redraw the ladder height and the readouts for the present v and q. */
      function update() {
        const yTop = yBase - V * C1.LADDER_PX_PER_V;
        top.setAttribute('y1', yTop); top.setAttribute('y2', yTop); topTxt.setAttribute('y', yTop - 8);
        clear(vArrow); symArrow(vArrow, 410, yBase, 410, yTop, 'varrow');
        svgText(vArrow, 422, (yBase + yTop) / 2 + 5, 'v_{s} = ' + fmt(V, 'V'), 'lbl t-volt', 'start');
        const w = q * V;
        rw.set(fmt(w, 'J'));
        clear(eq); eq.appendChild(M.math(M.c('v-volt', M.i('v')), M.o('='), M.frac(M.row(M.i('d'), M.i('w')), M.row(M.i('d'), M.i('q')))));
        eq.appendChild(M.math(M.i('w'), M.o('='), M.i('q'), M.o('·'), M.c('v-volt', M.i('v')), M.o('='),
          M.n(fmt(q, 'C')), M.o('×'), M.c('v-volt', M.n(fmt(V, 'V'))), M.o('='), M.n(fmt(w, 'J'))));
      }
      const sV = st.add(slider({ label: 'Source voltage v_{s}', aria: 'Source voltage in volts', min: 1.5, max: 12, step: 1.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      st.add(slider({ label: 'Charge q', aria: 'Charge q in coulombs', min: 1, max: 10, step: 1, value: q, show: function (v) { return fmt(v, 'C'); }, onInput: function (v) { q = v; update(); } }));
      st.add(rw); st.side.appendChild(eq);
      update();
      st.animate(function (s) {
        const span = V * C1.LADDER_PX_PER_V; rise = (rise + C1.RISE_PX * s) % (span + 30);
        const y = yBase - 12 - Math.min(rise, span - 12);
        packet.setAttribute('cy', y); pTxt.setAttribute('y', y + 5);
      });
      st.caption('The ladder shows energy per coulomb above the reference node; drawn to scale in volts.');
      return { cues: { 1: [src], 2: [ladder], 3: [gnd] }, demo: function () { sV.set(9); } };
    } },

  { kind: 'teach', title: 'Power: the rate energy is converted',
    text: ['The lamp converts electrical energy into light and heat. The rate at which it converts energy is its power, measured in watts: 1 W is one joule per second, or one volt times one ampere.'],
    predict: { q: 'Ammeter A2 measures the current coming out of the lamp. Compared with A1, it reads…',
      options: ['less than A1', 'the same as A1', 'more than A1'], correct: 1,
      explain: 'Charge passes straight through the lamp; none is used up. The lamp converts energy, not charge, so A1 and A2 always agree.' },
    build: function (st) {
      const f = lampLoop(st, true);
      const arrows = st.part(), flow = st.part();
      symArrow(arrows, 205, 58, 255, 58, 'iarrow'); svgText(arrows, 262, 63, 'i_{1}', 'lbl t-curr', 'start');
      symArrow(arrows, 295, 328, 245, 328, 'iarrow'); svgText(arrows, 238, 333, 'i_{2}', 'lbl t-curr', 'end');
      const dots = []; for (let k = 0; k < 16; k++) dots.push(svgEl('circle', { cx: 0, cy: 0, r: 4.5, 'class': 'charge' }, flow));
      let V = C1.VS0, R = C1.RL0, sol = null, s0 = 0;
      const r1 = readout('A1 reads, i_{1}', 'v-curr'), r2 = readout('A2 reads, i_{2}', 'v-curr');
      const rp = readout('Lamp absorbs, p', 'v-pabs'), rd = readout('Source delivers', 'v-pdel');
      const eq = st.eq();
      /** Solve the circuit and refresh every readout. */
      function update() {
        sol = solveLamp(V, R);
        r1.set(fmt(sol.i('A1'), 'A')); r2.set(fmt(sol.i('A2'), 'A'));
        rp.set(fmt(sol.p('Rl'), 'W')); rd.set(fmt(-sol.p('Vs'), 'W'));
        clear(eq); eq.appendChild(M.math(M.c('v-pabs', M.i('p')), M.o('='), M.frac(M.row(M.i('d'), M.i('w')), M.row(M.i('d'), M.i('t'))), M.o('='), M.c('v-volt', M.i('v')), M.o('·'), M.c('v-curr', M.i('i'))));
        eq.appendChild(M.math(M.c('v-pabs', M.i('p')), M.o('='), M.c('v-volt', M.n(fmt(sol.v('Rl'), 'V'))), M.o('×'), M.c('v-curr', M.n(fmt(sol.i('Rl'), 'A'))), M.o('='), M.c('v-pabs', M.n(fmt(sol.p('Rl'), 'W')))));
      }
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      st.add(slider({ label: 'Lamp resistance R', aria: 'Lamp resistance in ohms', min: 10, max: 60, step: 2, value: R, show: function (v) { return fmt(v, 'Ω'); }, onInput: function (v) { R = v; update(); } }));
      [r1, r2, rp, rd].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.animate(function (s) {
        s0 += C1.LOOP_PX_PER_A * sol.i('A1') * s;
        const len = loopPoint(0)[2];
        dots.forEach(function (d, k) { const p = loopPoint(s0 + k * len / dots.length); d.setAttribute('cx', p[0]); d.setAttribute('cy', p[1]); });
      });
      st.caption('Ideal source and ideal ammeters (zero resistance). Green dots show conventional current; their speed is not to scale.');
      return { cues: { 1: [f.src, f.m1], 2: [f.m1, f.m2, r1.el, r2.el], 3: [f.lamp, rp.el] }, demo: function () { ringCue(2); } };
    } },

  { kind: 'teach', title: 'Energy is power multiplied by time',
    text: ['When the power is steady, the energy the lamp converts grows in a straight line with time. The slope of that line is the power.'],
    yourTurn: { q: 'A 9 V source drives 0.25 A through a lamp for 2 minutes. How much energy does the lamp convert?', unit: 'J',
      answer: 270, errors: [
        { value: 2.25, msg: '2.25 is the power in watts. Energy is power × time, with the time in seconds.' },
        { value: 4.5, msg: 'That uses 2 s. Convert 2 minutes to 120 s first.' },
        { value: 36, msg: '36 is v/i, the lamp’s resistance in ohms, not an energy.' }],
      right: 'Right: p = 9 V × 0.25 A = 2.25 W, and w = p·t = 2.25 W × 120 s = 270 J.',
      wrong: 'Find the power first (p = v·i), then multiply by the time in seconds.',
      solution: 'p = v·i = 9 V × 0.25 A = 2.25 W; t = 2 min = 120 s; w = p·t = 2.25 W × 120 s = 270 J.' },
    build: function (st) {
      const axes = st.part(true), line = st.part(), mark = st.part();
      const X0 = 90, Y0 = 320, XW = 500, YH = 260;
      symWire(axes, [[X0, Y0 - YH - 10], [X0, Y0], [X0 + XW + 10, Y0]], 'axis');
      svgText(axes, X0 + XW, Y0 + 40, 'time t (s)', 'small', 'end');
      svgText(axes, X0 - 10, Y0 - YH - 18, 'energy w (J)', 'small', 'start');
      for (let k = 0; k <= C1.T_MAX; k += 5) svgText(axes, X0 + XW * k / C1.T_MAX, Y0 + 20, String(k), 'small');
      const yTicks = svgEl('g', {}, axes);
      const ln = svgEl('line', { x1: X0, y1: Y0, x2: X0, y2: Y0, 'class': 'pline' }, line);
      const dot = svgEl('circle', { r: 6, 'class': 'charge' }, mark);
      const guide = svgEl('polyline', { 'class': 'axis', 'stroke-dasharray': '5 4' }, mark);
      const wTxt = svgEl('g', {}, mark);
      let V = C1.VS0, R = C1.RL0, t = C1.T0;
      const rp = readout('Lamp absorbs, p', 'v-pabs'), rt = readout('Time, t'), rw = readout('Energy, w', 'v-pabs');
      const eq = st.eq();
      /** Solve the circuit, rescale the plot and refresh the readouts. */
      function update() {
        const p = solveLamp(V, R).p('Rl'), w = p * t;
        const wMax = niceCeil(p * C1.T_MAX), sy = YH / wMax;
        clear(yTicks);
        for (let k = 0; k <= 4; k++) svgText(yTicks, X0 - 8, Y0 - YH * k / 4 + 5, String(Math.round(wMax * k / 4 * 10) / 10), 'small', 'end');
        ln.setAttribute('x2', X0 + XW); ln.setAttribute('y2', Y0 - p * C1.T_MAX * sy);
        const x = X0 + XW * t / C1.T_MAX, y = Y0 - w * sy;
        dot.setAttribute('cx', x); dot.setAttribute('cy', y);
        guide.setAttribute('points', [[x, Y0], [x, y], [X0, y]].map(function (q) { return q.join(','); }).join(' '));
        clear(wTxt);
        if (x > X0 + 130) svgText(wTxt, x - 12, y - 12, 'w = ' + fmt(w, 'J'), 'lbl t-pabs', 'end');   /* above the rising line */
        else svgText(wTxt, x + 12, y + 22, 'w = ' + fmt(w, 'J'), 'lbl t-pabs', 'start');               /* below it */
        rp.set(fmt(p, 'W')); rt.set(fmt(t, 's')); rw.set(fmt(w, 'J'));
        clear(eq); eq.appendChild(M.math(M.c('v-pabs', M.i('w')), M.o('='), M.c('v-pabs', M.i('p')), M.o('·'), M.i('t'), M.o('='),
          M.c('v-pabs', M.n(fmt(p, 'W'))), M.o('×'), M.n(fmt(t, 's')), M.o('='), M.c('v-pabs', M.n(fmt(w, 'J')))));
      }
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      st.add(slider({ label: 'Lamp resistance R', aria: 'Lamp resistance in ohms', min: 10, max: 60, step: 2, value: R, show: function (v) { return fmt(v, 'Ω'); }, onInput: function (v) { R = v; update(); } }));
      st.add(slider({ label: 'Time t', aria: 'Time in seconds', min: 1, max: C1.T_MAX, step: 1, value: t, show: function (v) { return fmt(v, 's'); }, onInput: function (v) { t = v; update(); } }));
      [rp, rt, rw].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Energy converted by the lamp of the previous slide, for steady power. The vertical scale follows the power.');
      return { cues: { 1: [line], 2: [mark, rw.el] } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'num', q: 'A steady current carries 0.6 C past a point in 0.2 s. What is the current?', unit: 'A', answer: 3,
        errors: [{ value: 0.12, msg: '0.12 is Δq × Δt. Current is charge divided by time (slide 2).' }, { value: 1 / 3, msg: 'That is Δt/Δq. Current is Δq/Δt (slide 2).' }],
        right: 'Right: i = Δq/Δt = 0.6 C / 0.2 s = 3 A.', wrong: 'Current is charge per second: i = Δq/Δt (slide 2).' },
      { type: 'mc', q: '0.5 A flows into a lamp. How much current flows out of it?', options: ['less than 0.5 A', '0.5 A', '0 A'], correct: 1,
        right: 'Right: the lamp converts energy, not charge; what goes in comes out (slide 4).', wrong: 'Charge is not used up in the lamp: the current out equals the current in (slide 4).' },
      { type: 'num', q: 'A 15 V source delivers 0.4 A. What power does it deliver?', unit: 'W', answer: 6,
        errors: [{ value: 37.5, msg: '37.5 is v/i. Power is the product v·i (slide 4).' }, { value: 0.4 / 15, msg: 'That is i/v. Power is the product v·i (slide 4).' }],
        right: 'Right: p = v·i = 15 V × 0.4 A = 6 W.', wrong: 'Power is voltage times current: p = v·i (slide 4).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['1 A = 1 C/s · 1 V = 1 J/C · 1 W = 1 J/s = 1 V·A.', 'One electron carries 1.602 × 10^{−19} C, so 1 C is about 6.24 × 10^{18} electrons.'],
    equations: [
      { label: 'Current', slide: 2, math: function () { return M.math(M.i('i'), M.o('='), M.frac(M.row(M.i('d'), M.i('q')), M.row(M.i('d'), M.i('t')))); } },
      { label: 'Voltage', slide: 3, math: function () { return M.math(M.i('v'), M.o('='), M.frac(M.row(M.i('d'), M.i('w')), M.row(M.i('d'), M.i('q')))); } },
      { label: 'Power', slide: 4, math: function () { return M.math(M.i('p'), M.o('='), M.frac(M.row(M.i('d'), M.i('w')), M.row(M.i('d'), M.i('t'))), M.o('='), M.i('v'), M.o('·'), M.i('i')); } },
      { label: 'Energy (steady power)', slide: 5, math: function () { return M.math(M.i('w'), M.o('='), M.i('p'), M.o('·'), M.i('t')); } }
    ],
    next: { title: 'C2 · The Lumped Circuit Model', file: 'C2_Lumped_Circuit_Model_v1.0.0.html' },
    seeAlso: [{ title: 'Circuits Roadmap (animation)', file: '../../Circuits Roadmap Fall2026.html' }] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C1', title: 'Charge, Current, Voltage and Power', slides: C1_SLIDES };
