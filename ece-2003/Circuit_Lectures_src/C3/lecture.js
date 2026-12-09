/* ═══ LECTURE C3 · KIRCHHOFF'S CURRENT AND VOLTAGE LAWS ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C3_Kirchhoffs_Current_and_Voltage_Laws_v1.0.0_slide_spec.md
   TOC: CONSTANTS · FIGURE HELPERS · SLIDES · LECTURE
   Signs follow the course decks: KCL — entering +, leaving −; KVL — moving with the loop arrow, a voltage whose + is met
   first enters with +, one whose − is met first enters with −. Every value comes from solveDC. */
/* ═══ CONSTANTS ═══ */
const C3 = {
  VS0: 9, R1: 150, R2: 300, R3: 100, R4: 200,   /* slide 2 ladder (V, Ω) */
  I1: 4, I2: 1, I3: 2,                         /* slide 3 start currents (A) */
  KVL_R1: 150, KVL_R2: 300,                    /* slide 5 loop (Ω) */
  LOOP: { x: 280, y: 190, r: 46 }              /* slide 5 loop-arrow circle (px) */
};

/* ═══ FIGURE HELPERS ═══ */
/** Wire routes of each node of the slide-2 ladder, with the place its name is written. */
const LADDER_NODES = {
  n1: { name: 'node 1', at: [112, 52], pts: [[[80, 110], [80, 70], [150, 70]]] },
  n2: { name: 'node 2', at: [390, 52], pts: [[[270, 70], [430, 70]], [[350, 70], [350, 110]]] },
  n3: { name: 'node 3', at: [575, 52], pts: [[[530, 70], [580, 70], [580, 110]]] },
  g: { name: 'reference node', at: [465, 332], pts: [[[80, 250], [80, 300], [580, 300], [580, 250]], [[350, 250], [350, 300]]] }
};

/** Draw the slide-2 ladder: source, R1–R4 and the node wiring; returns the parts. */
function drawLadder(st) {
  const hi = st.part(true), base = st.part(true), els = st.part(), probes = st.part(true), names = st.part(true);
  symVSource(els, 80, 110, 80, 250); svgText(els, 50, 185, 'v_{s}', 'lbl t-volt', 'end');
  symResistor(els, 150, 70, 270, 70); svgText(els, 210, 100, 'R_{1}', 'lbl');
  symResistor(els, 350, 110, 350, 250); svgText(els, 372, 185, 'R_{2}', 'lbl', 'start');
  symResistor(els, 430, 70, 530, 70); svgText(els, 480, 100, 'R_{3}', 'lbl');
  symResistor(els, 580, 110, 580, 250); svgText(els, 558, 185, 'R_{4}', 'lbl', 'end');
  Object.keys(LADDER_NODES).forEach(function (k) { LADDER_NODES[k].pts.forEach(function (p) { symWire(base, p); }); });
  [[350, 70], [350, 300], [220, 300]].forEach(function (p) { symDot(base, p[0], p[1]); });
  symGround(base, 220, 300);
  return { hi: hi, base: base, els: els, probes: probes, names: names };
}

/** Draw the four-branch node of slides 3–4; returns the parts and the three current labels. */
function kclNode(st) {
  const node = st.part(true), b1 = st.part(), b2 = st.part(), b3 = st.part(), b4 = st.part(), a4 = st.part();
  const X = 320, Y = 190;
  symWire(node, [[X - 14, Y], [X + 14, Y]], 'nodeLine');
  symWire(node, [[230, Y], [410, Y]]); symWire(node, [[X, 150], [X, Y]]); symDot(node, X, Y); svgText(node, X - 10, Y - 12, 'node', 'small', 'end');
  symISource(b1, 90, Y, 230, Y); symWire(b1, [[90, Y], [90, Y + 30]]); symGround(b1, 90, Y + 30);
  symISource(b2, X, 40, X, 150); symWire(b2, [[X, 40], [420, 40]]); symGround(b2, 420, 40);
  symISource(b3, 410, Y, 550, Y); symWire(b3, [[550, Y], [590, Y]]); symGround(b3, 590, Y);
  symBox(b4, X, Y, X, 330, 30, 64); svgText(b4, X - 24, 268, 'branch 4', 'small', 'end'); symGround(b4, X, 330);
  return { node: node, b1: b1, b2: b2, b3: b3, b4: b4, a4: a4,
    t1: svgText(b1, 160, 160, '', 'lbl t-curr'), t2: svgText(b2, 348, 100, '', 'lbl t-curr', 'start'), t3: svgText(b3, 480, 160, '', 'lbl t-curr') };
}

/** Points of the loop-arrow arc from angle a0 to a1 (degrees, clockwise on screen when a1 > a0). */
function arcPoints(a0, a1) {
  const pts = [];
  for (let k = 0; k <= 30; k++) {
    const a = (a0 + (a1 - a0) * k / 30) * Math.PI / 180;
    pts.push([C3.LOOP.x + C3.LOOP.r * Math.cos(a), C3.LOOP.y + C3.LOOP.r * Math.sin(a)]);
  }
  return pts;
}

/* ═══ SLIDES ═══ */
const C3_SLIDES = [
  { kind: 'opening', title: 'Kirchhoff’s Current and Voltage Laws',
    objectives: ['identify the nodes of a circuit;',
      'write Kirchhoff’s current law at a node and Kirchhoff’s voltage law around a loop, with consistent signs;',
      'solve for one unknown current or voltage, and say what a negative answer means.'],
    misconception: 'a negative current or voltage means the analysis has gone wrong.',
    build: function (st) {
      const f = drawLadder(st);
      st.caption('A lumped circuit (C2): a source and four resistors. Its nodes and loops are the subject of this lecture.');
      return { cues: { 1: [f.els] } };
    } },

  { kind: 'teach', title: 'Nodes: where elements connect',
    text: ['A node is a point where two or more elements connect. All the wire that joins them is one node, however many corners and dots it has.',
      'A node has one voltage. Click any wire, or use the buttons, to see its node and that node’s voltage above the reference node.'],
    predict: { q: 'How many nodes does this circuit have, counting the reference node?', options: ['3', '4', '6'], correct: 1,
      explain: 'Four: node 1, node 2, node 3 and the reference node. The long wire with two dots on the right of R_{1} is all one node, and so is the whole bottom wire.' },
    build: function (st) {
      const f = drawLadder(st);
      let V = C3.VS0, sel = '';
      const rv = readout('Voltage of the selected node', 'v-volt');
      /** Solve the ladder, redraw the node highlight and refresh the readout. */
      function update() {
        const s = solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'n1', b: '0', value: V }, { id: 'R1', type: 'R', a: 'n1', b: 'n2', value: C3.R1 },
          { id: 'R2', type: 'R', a: 'n2', b: '0', value: C3.R2 }, { id: 'R3', type: 'R', a: 'n2', b: 'n3', value: C3.R3 }, { id: 'R4', type: 'R', a: 'n3', b: '0', value: C3.R4 }] });
        clear(f.hi); clear(f.names);
        Object.keys(LADDER_NODES).forEach(function (k) {
          if (sel !== k && sel !== 'all') return;
          const n = LADDER_NODES[k];
          n.pts.forEach(function (p) { symWire(f.hi, p, 'nodeLine'); });
          svgText(f.names, n.at[0], n.at[1], n.name, 'lbl');
        });
        if (sel === 'all' || !sel) rv.set(sel ? 'choose one node' : '—');
        else rv.set(fmt(sel === 'g' ? 0 : s.V(sel), 'V'));
      }
      Object.keys(LADDER_NODES).forEach(function (k) {
        LADDER_NODES[k].pts.forEach(function (p) {
          const w = symWire(f.probes, p, 'probe');
          w.addEventListener('click', function () { pick.set(k); });
        });
      });
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      const pick = st.add(segmented({ label: 'Show node', options: [{ value: 'n1', label: 'node 1' }, { value: 'n2', label: 'node 2' }, { value: 'n3', label: 'node 3' }, { value: 'g', label: 'reference' }, { value: 'all', label: 'all nodes' }],
        value: sel, onChange: function (v) { sel = v; update(); } }));
      st.add(rv);
      update();
      st.caption('R_{1} = ' + fmt(C3.R1, 'Ω') + ', R_{2} = ' + fmt(C3.R2, 'Ω') + ', R_{3} = ' + fmt(C3.R3, 'Ω') + ', R_{4} = ' + fmt(C3.R4, 'Ω') + '. Node voltages are measured from the reference node.');
      return { cues: { 1: [f.base], 2: [f.hi, f.names], 3: [rv.el] }, demo: function () { pick.set('all'); } };
    } },

  { kind: 'teach', title: 'Kirchhoff’s current law at a node',
    text: ['KCL: at any node, at every instant, the algebraic sum of the currents is zero. Charge cannot pile up at a node.',
      'Give each current a + sign if its arrow enters the node and a − sign if its arrow leaves, whatever the sign of its value.'],
    predict: { q: 'Flip the reference arrow of i_{4}. The value of i_{4}…', options: ['stays the same', 'changes sign', 'becomes zero'], correct: 1,
      explain: 'The current in the wire does not change; only the arrow it is measured against does. So i_{4} keeps its size and changes sign.' },
    build: function (st) {
      const k = kclNode(st), node = k.node, b1 = k.b1, b2 = k.b2, b3 = k.b3, b4 = k.b4, a4 = k.a4, t1 = k.t1, t2 = k.t2, t3 = k.t3;
      let i1 = C3.I1, i2 = C3.I2, i3 = C3.I3, leaving = true;
      const r4 = readout('i_{4} along its arrow', 'v-curr'), rio = readout('Total in | out', 'v-curr');
      const eq = st.eq();
      /** Solve, redraw the i4 arrow and refresh the KCL sum. */
      function update() {
        const s = solveDC({ elements: [{ id: 'I1', type: 'I', a: '0', b: 'n', value: i1 }, { id: 'I2', type: 'I', a: '0', b: 'n', value: i2 },
          { id: 'I3', type: 'I', a: 'n', b: '0', value: i3 }, { id: 'R4', type: 'R', a: 'n', b: '0', value: 1 }] });
        const down = s.i('R4'), i4 = leaving ? down : -down;
        t1.textContent = 'i₁ = ' + fmt(i1, 'A'); t2.textContent = 'i₂ = ' + fmt(i2, 'A'); t3.textContent = 'i₃ = ' + fmt(i3, 'A');
        clear(a4);
        if (leaving) symArrow(a4, 352, 228, 352, 282, 'iarrow'); else symArrow(a4, 352, 282, 352, 228, 'iarrow');
        svgText(a4, 364, 260, 'i₄ = ' + fmt(i4, 'A'), 'lbl t-curr', 'start');
        svgText(a4, 364, 282, Math.abs(i4) < ZERO_FLOOR ? 'no current in branch 4' : i4 > 0 ? 'flows the way its arrow points' : 'flows against its arrow', 'small', 'start');
        r4.set(fmt(i4, 'A'));
        rio.set(fmt(i1 + i2 + (leaving ? 0 : i4), 'A') + ' | ' + fmt(i3 + (leaving ? i4 : 0), 'A'));
        const sg = leaving ? '−' : '+', paren = function (x) { const t = fmt(x, 'A'); return x < 0 ? '(' + t + ')' : t; };
        clear(eq);
        eq.appendChild(M.math(M.o('+'), M.s('i', '1'), M.o('+'), M.s('i', '2'), M.o('−'), M.s('i', '3'), M.o(sg), M.s('i', '4'), M.o('='), M.n('0')));
        eq.appendChild(M.math(M.c('v-curr', M.row(M.n(fmt(i1, 'A')), M.o('+'), M.n(fmt(i2, 'A')), M.o('−'), M.n(fmt(i3, 'A')), M.o(sg), M.n(paren(i4)))), M.o('='),
          M.n(fmt(i1 + i2 - i3 + (leaving ? -i4 : i4), 'A'))));
      }
      st.add(slider({ label: 'i_{1} (enters)', aria: 'Current i1 in amperes, entering the node', min: 0, max: 6, step: 1, value: i1, show: function (v) { return fmt(v, 'A'); }, onInput: function (v) { i1 = v; update(); } }));
      st.add(slider({ label: 'i_{2} (enters)', aria: 'Current i2 in amperes, entering the node', min: 0, max: 6, step: 1, value: i2, show: function (v) { return fmt(v, 'A'); }, onInput: function (v) { i2 = v; update(); } }));
      st.add(slider({ label: 'i_{3} (leaves)', aria: 'Current i3 in amperes, leaving the node', min: 0, max: 6, step: 1, value: i3, show: function (v) { return fmt(v, 'A'); }, onInput: function (v) { i3 = v; update(); } }));
      const dir = st.add(segmented({ label: 'i_{4} arrow', options: [{ value: true, label: 'leaving' }, { value: false, label: 'entering' }], value: leaving, onChange: function (v) { leaving = v; update(); } }));
      [r4, rio].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('Branches 1–3 are ideal current sources; branch 4 carries whatever current KCL leaves for it.');
      return { cues: { 1: [node], 2: [b1, b2, b3], 3: [b4, a4, r4.el] }, demo: function () { dir.set(!leaving); } };
    } },

  { kind: 'teach', title: 'Your turn: KCL with a negative answer',
    text: ['Same law, new numbers. Write one KCL equation for the node, with + for arrows entering and − for arrows leaving, then solve it for i_{4}.'],
    yourTurn: { q: '35 mA and 12 mA enter a node and 50 mA leaves it. The fourth current, i_{4}, has its arrow leaving the node. Find i_{4}.', unit: 'mA',
      answer: -3, errors: [
        { value: 3, msg: 'The size is right; check the sign. With i_{4} leaving: 35 + 12 − 50 − i_{4} = 0.' },
        { value: 97, msg: 'You added all three. Entering currents take +, leaving currents take −.' },
        { value: -97, msg: 'Entering currents take +, leaving currents take −: 35 + 12 − 50 − i_{4} = 0.' }],
      right: 'Right: 35 + 12 − 50 − i_{4} = 0 gives i_{4} = −3 mA: 3 mA actually flows into the node, against the arrow.',
      wrong: 'Write one KCL equation with + for arrows entering and − for arrows leaving, then solve for i_{4}.',
      solution: '+35 + 12 − 50 − i_{4} = 0 (mA), so i_{4} = 47 − 50 = −3 mA. The minus sign means 3 mA flows against the i_{4} arrow, into the node.' },
    build: function (st) {
      const k = kclNode(st);
      k.t1.textContent = '35 mA'; k.t2.textContent = '12 mA'; k.t3.textContent = '50 mA';
      symArrow(k.a4, 352, 228, 352, 282, 'iarrow'); svgText(k.a4, 364, 260, 'i₄ = ?', 'lbl t-curr', 'start');
      st.add(h('p', {}, ['The figure is the problem: three known currents, and i_{4} with its arrow leaving the node.']));
      st.caption('Branch currents in milliamperes; the arrows are the reference directions.');
      return { cues: { 1: [k.b1, k.b2, k.b3], 2: [k.b4, k.a4] } };
    } },

  { kind: 'teach', title: 'Kirchhoff’s voltage law around a loop',
    text: ['KVL: around any closed loop, at every instant, the algebraic sum of the voltages is zero. A trip around the loop ends at the potential where it began.',
      'Move in the direction of the loop arrow. A voltage whose + you meet first enters with +; one whose − you meet first enters with −.'],
    predict: { q: 'Reverse the loop arrow. The voltage v_{1} across R_{1}…', options: ['changes sign', 'stays the same', 'becomes zero'], correct: 1,
      explain: 'The circuit has not changed, so neither has any voltage. Every sign in the KVL equation flips together, which gives the same equation.' },
    build: function (st) {
      const base = st.part(true), src = st.part(), res = st.part(), loop = st.part();
      symVSource(src, 120, 110, 120, 270);
      symWire(base, [[120, 110], [120, 70], [200, 70]]); symWire(base, [[360, 70], [440, 70], [440, 110]]); symWire(base, [[440, 270], [440, 310], [120, 310], [120, 270]]);
      symResistor(res, 200, 70, 360, 70); symResistor(res, 440, 110, 440, 270);
      symPolarity(res, 212, 54, 348, 54); symPolarity(res, 462, 128, 462, 262);
      svgText(res, 280, 40, 'R_{1} = ' + fmt(C3.KVL_R1, 'Ω'), 'small');
      const tv = svgText(src, 92, 195, '', 'lbl t-volt', 'end'), t1 = svgText(res, 280, 104, '', 'lbl t-volt'), t2 = svgText(res, 462, 200, '', 'lbl t-volt', 'start');
      let V = C3.VS0, R2 = C3.KVL_R2, cw = true;
      const rs = readout('Source, v_{s}', 'v-volt'), r1 = readout('Across R_{1}, v_{1}', 'v-volt'), r2 = readout('Across R_{2}, v_{2}', 'v-volt'), rsum = readout('KVL sum', 'v-volt');
      const eq = st.eq();
      /** Solve the loop, redraw the loop arrow and refresh the signed sum. */
      function update() {
        const s = solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: V }, { id: 'R1', type: 'R', a: 'p', b: 'm', value: C3.KVL_R1 }, { id: 'R2', type: 'R', a: 'm', b: '0', value: R2 }] });
        const v1 = s.v('R1'), v2 = s.v('R2');
        tv.textContent = 'vₛ = ' + fmt(V, 'V'); t1.textContent = 'v₁ = ' + fmt(v1, 'V'); t2.textContent = 'v₂ = ' + fmt(v2, 'V');
        clear(loop);
        const pts = cw ? arcPoints(-60, 230) : arcPoints(230, -60);
        symWire(loop, pts.slice(0, -2), 'loopLine');
        symArrow(loop, pts[pts.length - 3][0], pts[pts.length - 3][1], pts[pts.length - 1][0], pts[pts.length - 1][1], 'larrow');
        svgText(loop, C3.LOOP.x, C3.LOOP.y + C3.LOOP.r + 20, cw ? 'clockwise' : 'counter-clockwise', 'small');
        /* clockwise from the bottom-left corner: up through vs (− met first), R1 (+ first), R2 (+ first) */
        const terms = cw ? [['−', 'v', 's', V], ['+', 'v', '1', v1], ['+', 'v', '2', v2]] : [['−', 'v', '2', v2], ['−', 'v', '1', v1], ['+', 'v', 's', V]];
        const sum = terms.reduce(function (a, t) { return a + (t[0] === '+' ? t[3] : -t[3]); }, 0);
        rs.set(fmt(V, 'V')); r1.set(fmt(v1, 'V')); r2.set(fmt(v2, 'V')); rsum.set(fmt(sum, 'V'));
        const sym = [], num = [];
        terms.forEach(function (t) { sym.push(M.o(t[0]), M.s(t[1], t[2])); num.push(M.o(t[0]), M.n(fmt(t[3], 'V'))); });
        clear(eq);
        eq.appendChild(M.math.apply(null, sym.concat([M.o('='), M.n('0')])));
        eq.appendChild(M.math(M.c('v-volt', M.row.apply(null, num)), M.o('='), M.n(fmt(sum, 'V'))));
      }
      st.add(slider({ label: 'Source v_{s}', aria: 'Source voltage in volts', min: 1, max: 12, step: 0.5, value: V, show: function (v) { return fmt(v, 'V'); }, onInput: function (v) { V = v; update(); } }));
      st.add(slider({ label: 'R_{2}', aria: 'Resistor R2 in ohms', min: 100, max: 600, step: 50, value: R2, show: function (v) { return fmt(v, 'Ω'); }, onInput: function (v) { R2 = v; update(); } }));
      const dir = st.add(segmented({ label: 'Loop arrow', options: [{ value: true, label: 'clockwise' }, { value: false, label: 'counter-clockwise' }], value: cw, onChange: function (v) { cw = v; update(); } }));
      [rs, r1, r2, rsum].forEach(function (r) { st.add(r); });
      st.side.appendChild(eq);
      update();
      st.caption('The sum starts at the bottom-left corner and follows the loop arrow. Polarity marks show each voltage’s reference.');
      return { cues: { 1: [loop], 2: [src], 3: [res] }, demo: function () { dir.set(!cw); } };
    } },

  { kind: 'exit', title: 'Exit check',
    text: ['Three short questions on this lecture’s objectives. Answer them all, then press Check my answers.'],
    questions: [
      { type: 'mc', q: 'A source and three resistors are all connected between the same two long wires. How many nodes does the circuit have?', options: ['2', '4', '6'], correct: 0,
        right: 'Right: each long wire is one node, however many elements touch it (slide 2).', wrong: 'Count wires, not dots or elements: each long wire is a single node (slide 2).' },
      { type: 'num', q: 'Going around a loop with the arrow, you meet a 10 V source from − to +, then a 4.5 V drop across R_{1} (+ met first), then v_{x} across R_{2} (+ met first). Find v_{x}.', unit: 'V', answer: 5.5,
        errors: [{ value: 14.5, msg: 'You added the drop. KVL: −10 + 4.5 + v_{x} = 0 (slide 5).' }, { value: -5.5, msg: 'Check the signs: −10 + 4.5 + v_{x} = 0 gives a positive v_{x} (slide 5).' }],
        right: 'Right: −10 + 4.5 + v_{x} = 0, so v_{x} = 5.5 V.', wrong: 'Write the KVL sum with the sign rule, then solve for v_{x} (slide 5).' },
      { type: 'mc', q: 'Solving KCL gives i_{x} = −2 A. This means…', options: ['the analysis has an error', '2 A flows opposite to the i_{x} arrow', 'no current flows'], correct: 1,
        right: 'Right: a negative value only says the current flows against its reference arrow (slide 3).', wrong: 'A negative answer is not an error: the current flows against its reference arrow (slide 3).' }
    ] },

  { kind: 'summary', title: 'Summary',
    text: ['Both laws hold at every instant in a lumped circuit (C2): DC, AC and transients alike.', 'A negative answer is information, not an error: the quantity points against its reference arrow or polarity.'],
    equations: [
      { label: 'KCL (entering +, leaving −)', slide: 3, math: function () { return M.math(mm('munder', [M.o('∑'), M.t('node')]), M.i('i'), M.o('='), M.n('0')); } },
      { label: 'Current in = current out', slide: 3, math: function () { return M.math(M.o('∑'), M.sub(M.i('i'), M.t('in')), M.o('='), M.o('∑'), M.sub(M.i('i'), M.t('out'))); } },
      { label: 'KVL (+ met first → +)', slide: 5, math: function () { return M.math(mm('munder', [M.o('∑'), M.t('loop')]), M.i('v'), M.o('='), M.n('0')); } },
      { label: 'Rises = drops', slide: 5, math: function () { return M.math(M.o('∑'), M.sub(M.i('v'), M.t('rise')), M.o('='), M.o('∑'), M.sub(M.i('v'), M.t('drop'))); } }
    ],
    next: { title: 'C4 · The Passive Sign Convention and Power Balance', file: 'C4_Passive_Sign_Convention_and_Power_Balance_v1.0.0.html' },
    seeAlso: [{ title: 'KCL — Current Law (animation)', file: '../../KCL - Current Law Fall2026.html' }, { title: 'KVL — Voltage Law (animation)', file: '../../KVL - Voltage Law Fall2026.html' }] }
];

/* ═══ LECTURE ═══ */
const LECTURE = { id: 'C3', title: 'Kirchhoff’s Current and Voltage Laws', slides: C3_SLIDES };
