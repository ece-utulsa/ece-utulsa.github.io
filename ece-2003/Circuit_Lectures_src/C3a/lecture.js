/* ═══ C3a LECTURE ═══
   C3a · Kirchhoff's Current Law v3.0.0 (spec C3a_Kirchhoffs_Current_Law_v3.0.0_slide_spec.md, mockup approved 2026-12-13).
   Running circuit: the car's 12 V system (core/car12v.js); every value on screen comes from the circuit core solving that
   netlist (rule 14). KCL sign rule: entering +, leaving −. i_r positive up through the battery, out of + (discharging).
   TOC: CONSTANTS · TERMS · CAR STAGE · SLIDE 1 NODE · SLIDES · LAB · EXPERIMENTS · LECTURE
*/
/* ═══ CONSTANTS ═══ */
const K = {
  NODE_C: [340, 168],      /* slide 1: node centre in the 680 × 320 viewBox */
  NODE_R: 150,             /* slide 1: branch length, px */
  NODE_EL: [62, 122],      /* slide 1: element span along each branch, px from the node */
  FLICKER_HZ: 0.25,        /* slide 1: rate of the changing branch currents (cue ③), Hz */
  GOAL_TOL: 0.05,          /* goal mode: |i_r| below this counts as zero, A */
  NEAR_12: 0.3,            /* goal mode: I_alt within this of 12 A gets the "12 A load" branch clip, A */
  YT_ALT: 25, YT_LOAD: 14  /* slide 6 Your turn: alternator and load currents, A */
};
const TABLE_I = [0, 6, 80 / 7, 18, 30];    /* slide 5 table: alternator currents, A (80/7 A: i_r = 0) */
const ZERO_ROW = 2;                        /* index of the 80/7 A row */
let PRED = null;                           /* the slide 2 prediction (text), returned to on slides 3 and 5 */

/* ═══ TERMS ═══ coloured symbols, the same colours as the drawing */
const T = {
  ir: function () { return M.c('cIr', M.s('i', 'r')); },
  Ialt: function () { return M.c('cAlt', M.s('I', 'alt')); },
  ic: function () { return M.c('cIc', M.s('i', 'c')); },
  iH: function () { return M.c('cH', M.s('i', 'H')); },
  iF: function () { return M.c('cF', M.s('i', 'F')); },
  iE: function () { return M.c('cE', M.s('i', 'E')); },
  iEMF: function () { return M.s('i', 'EMF'); }
};
/** MathML number with a true minus, one decimal. */
function num(x) { return M.n(f1(x)); }
/** Inline equation from a list of nodes and operator strings ('+', '−', '=', ...). */
function eqn(parts) { return M.inl.apply(null, parts.map(function (p) { return typeof p === 'string' ? M.o(p) : p; })); }

/* ═══ CAR STAGE ═══ the car, its readout strip and an optional control in front of the readouts */
/** Draw the car on stage S at alternator current ialt; control(car) may add a strip control first; mask() true hides
    i_r on the strip while a question asks for it (L-5). */
function carStage(S, ialt, control, onChange, mask) {
  const car = drawCar(S);
  if (control) control(car);
  const ch = { I: S.chip('I_{alt}', 'cAlt'), r: S.chip('i_{r}', 'cIr'), c: S.chip('i_{c}', 'cIc'), A: S.chip('v_{A}'), B: S.chip('v_{B}') };
  car.onChange = function (s) {
    ch.I.set(f1(s.ialt, 'A')); ch.r.set(mask && mask() ? '?' : f1(s.ir, 'A')); ch.c.set(f1(s.ic, 'A')); ch.A.set(f1(s.vA, 'V')); ch.B.set(f1(s.vB, 'V'));
    if (onChange) onChange(s);
  };
  car.set({ ialt: ialt });
  S.caption('Lumped DC model. Alternator modelled as a current source; battery as 12 V EMF with 0.1 Ω internal resistance.');
  return car;
}

/** Alternator slider (0–30 A) for the strip, driving the car. */
function altSlider(car, value) {
  return slider({ label: 'Alternator I_{alt}', aria: 'Alternator current I alt in amperes', min: 0, max: CAR.IALT_MAX, step: CAR.IALT_STEP, value: value,
    show: function (v) { return f1(v, 'A'); }, onInput: function (v) { car.set({ ialt: v }); } });
}

/** Battery state in words from i_r. */
function batState(ir) { return Math.abs(ir) < ZERO_SHOW ? 'neither' : ir > 0 ? 'discharging' : 'charging'; }

/* ═══ SLIDE 1 NODE ═══ a generic node with five branches (not the car) */
const NODE_BR = [            /* angle (deg, counter-clockwise from +x), in (+1) or out (−1), base current (A), element, colour */
  { ang: 180, dir: 1, i0: 2.0, el: 'R', cls: 'H', fd: 'fdH', ph: 0, lab: [196, 150, 'start'] },
  { ang: 90, dir: 1, i0: 1.5, el: 'V', cls: 'F', fd: 'fdF', ph: 1.3, lab: [354, 44, 'start'] },
  { ang: 38, dir: -1, i0: 2.5, el: 'C', cls: 'E', fd: 'fdE', ph: 2.1, lab: [474, 74, 'start'] },
  { ang: -8, dir: -1, i0: 4.0, el: 'R', cls: 'ic', fd: 'fdS', ph: 0, lab: [436, 218, 'start'] },
  { ang: -100, dir: 1, i0: 3.0, el: 'X', cls: 'ir', fd: 'fdB', ph: 3.4, lab: [300, 300, 'end'] }
];                           /* lab: label x, y, anchor (beside the far end of each branch) */
const FLICKER_AMP = [0.6, 0.5, 0.4, 0, 0.7];   /* swing of each branch current at cue ③, A (i4 follows from KCL) */

/** Draw the five-branch node; returns {glow(on), flicker(on), values()}. */
function drawNode(S) {
  const c = K.NODE_C, g = S.g('keep'), glowL = S.g(''), tagL = S.g(''), dotL = S.g('');
  const glow = svgEl('circle', { cx: c[0], cy: c[1], r: 13, 'class': 'glowDot' }, glowL);
  const pt = function (b, r) { const a = b.ang * Math.PI / 180; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; };
  NODE_BR.forEach(function (b, k) {
    const p0 = pt(b, 0), p1 = pt(b, K.NODE_EL[0]), p2 = pt(b, K.NODE_EL[1]), p3 = pt(b, K.NODE_R);
    symWire(g, [p0, p1]); symWire(g, [p2, p3]);
    if (b.el === 'R') symResistor(g, p1[0], p1[1], p2[0], p2[1]);
    else if (b.el === 'V') symVSource(g, p1[0], p1[1], p2[0], p2[1]);
    else if (b.el === 'C') {
      const m1 = pt(b, 88), m2 = pt(b, 96), a = b.ang * Math.PI / 180, nx = Math.sin(a) * 14, ny = Math.cos(a) * 14;
      symWire(g, [p1, m1]); symWire(g, [m2, p2]);
      symWire(g, [[m1[0] - nx, m1[1] - ny], [m1[0] + nx, m1[1] + ny]]); symWire(g, [[m2[0] - nx, m2[1] - ny], [m2[0] + nx, m2[1] + ny]]);
    } else { symWire(g, [p1, p2]); svgEl('rect', { x: (p1[0] + p2[0]) / 2 - 15, y: (p1[1] + p2[1]) / 2 - 22, width: 30, height: 44, rx: 4, 'class': 'src' }, g); svgText(g, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 5, '?', 'lbl'); }
    svgEl('circle', { cx: p3[0], cy: p3[1], r: 4, fill: '#fff', stroke: '#1f2933', 'stroke-width': 1.5 }, g);
    b.p = [p0, p3]; b.k = k;
  });
  symDot(g, c[0], c[1]);
  svgText(g, c[0] + 14, c[1] + 26, 'node', 'small', 'start');
  svgText(g, 668, 312, 'each open end leads to the rest of the circuit', 'small', 'end');
  const st = { flick: false, t: 0, glow: false, vals: NODE_BR.map(function (b) { return b.i0; }) };
  const tags = NODE_BR.map(function (b, k) {
    const tg = svgEl('g', {}, tagL);
    const a1 = pt(b, b.dir > 0 ? 50 : 22), a2 = pt(b, b.dir > 0 ? 22 : 50);
    symArrow(tg, a1[0], a1[1], a2[0], a2[1], 'a-' + b.cls);
    return { g: tg, t: svgText(tg, b.lab[0], b.lab[1], 'i_{' + (k + 1) + '}', 'lbl t-bold t-' + b.cls, b.lab[2]) };
  });
  const dots = NODE_BR.map(function () { return []; });
  let u = 0;
  /** Current values at time t (cue ③ makes them change; i4 always follows from KCL). */
  const values = function () {
    const v = NODE_BR.map(function (b, k) { return b.i0 + (st.flick ? FLICKER_AMP[k] * Math.sin(2 * Math.PI * K.FLICKER_HZ * st.t + b.ph) : 0); });
    v[3] = v[0] + v[1] + v[4] - v[2];
    return v;
  };
  /** Redraw the labels with or without values. */
  const label = function (withVal) {
    const v = values();
    tags.forEach(function (tg, k) {
      clear(tg.t);
      const sub = svgEl('tspan', { 'baseline-shift': 'sub', 'class': 'subsup' }, tg.t); sub.textContent = String(k + 1);
      tg.t.insertBefore(document.createTextNode('i'), sub);
      if (withVal) tg.t.appendChild(document.createTextNode(' = ' + f1(v[k], 'A')));
    });
    return v;
  };
  const api = { onValues: null, showVal: false };
  S.animate(function (dt) {
    st.t += dt; u += dt * FLOW_SPEED;
    const v = label(api.showVal);
    glow.style.display = st.glow ? '' : 'none';
    glow.setAttribute('r', motionOK() ? 12 + 3 * Math.sin(2 * Math.PI * GLOW_HZ * st.t) : 13);
    NODE_BR.forEach(function (b, k) {
      const L = K.NODE_R, n = motionOK() ? Math.ceil(L / (FLOW_K / v[k])) : 0, gap = n ? L / n : 0;
      while (dots[k].length < n) dots[k].push(svgEl('circle', { r: DOT_R, 'class': 'fd ' + b.fd }, dotL));
      dots[k].forEach(function (d, j) {
        if (j >= n) { d.style.display = 'none'; return; }
        d.style.display = '';
        const s = (((u + j * gap + k * 11) % L) + L) % L, r = b.dir > 0 ? L - s : s, p = pt(b, r);
        d.setAttribute('cx', p[0].toFixed(1)); d.setAttribute('cy', p[1].toFixed(1));
      });
    });
    if (api.onValues) api.onValues(v);
  });
  api.glow = function (on) { st.glow = on; glow.style.display = on ? '' : 'none'; };
  api.flicker = function (on) { st.flick = on; api.showVal = true; };
  api.values = values;
  return api;
}

/* ═══ SLIDES ═══ */
/** Slide 0: objectives, misconception, pre-questions. */
function slideOpen(S) {
  buildOpening(S, {
    objectives: ['derive KCL from conservation of charge and write it at any node or closed surface with consistent signs;',
      'count the n − 1 independent KCL equations of a network;',
      'read a negative current as a direction, not an error.'],
    misconception: 'with the engine running, the battery supplies the car’s current.',
    how: ['Press ▶ Listen on any slide. The narration stops at questions and waits for your answer on the board.',
      'Watch cues ①②③ replay one part; ↻ Show me again repeats the part you are on. Voice off gives timed captions.',
      'Every number comes from one live model of the circuit. Lab and Experiments (top right) let you drive it yourself.'],
    pre: LECTURE.preQuestions
  });
  return { segs: [] };
}

/** Slide 1: where KCL comes from. */
function slide1(S) {
  const node = drawNode(S);
  const q = S.chip('charge stored at node q_{node}'), sum = S.chip('Σ i (entering +)');
  q.set('0 C');
  node.onValues = function (v) { sum.set(f1(v[0] + v[1] - v[2] - v[3] + v[4], 'A')); };
  S.caption('Lumped node: an ideal junction with no size and no capacitance. Arrows are the assumed directions.');
  S.add(h('h3', { text: 'Derivation' }));
  const step = S.stepper([
    ['A lumped node is an ideal junction: no volume, no capacitance, so it stores no charge.'],
    [eqn([M.frac(M.row(M.i('d'), M.s('q', 'node')), M.row(M.i('d'), M.i('t'))), '=', M.row(M.sum(M.row(M.i('k')), M.row()), M.s('i', 'k')), M.sp(0.4), M.t('(entering +)')])],
    [eqn([M.s('q', 'node'), M.t(' constant '), '⇒', M.row(M.sum(M.row(M.i('k'), M.o('='), M.n('1')), M.i('N')), M.s('i', 'k'), M.o('('), M.i('t'), M.o(')')), '=', M.n('0')]), ' — ', h('b', { text: 'Kirchhoff’s current law' }), ', at every instant.'],
    ['Equivalent form: ', eqn([M.row(M.sum(M.t('in'), M.row()), M.i('i')), '=', M.row(M.sum(M.t('out'), M.row()), M.i('i'))])],
    ['For the drawing: ', eqn([M.c('cH', M.s('i', '1')), '+', M.c('cF', M.s('i', '2')), '−', M.c('cE', M.s('i', '3')), '−', M.c('cIc', M.s('i', '4')), '+', M.c('cIr', M.s('i', '5')), '=', M.n('0')])]
  ]);
  const note = S.line(['The charge on the node stays 0 C while every current changes: KCL holds at every instant, whatever the branches contain.'], true);
  S.step('Write the KCL equation for this node from the arrows, entering + and leaving −.');
  S.handoff('a circuit that matters: does your car’s battery charge or discharge with the engine running?');
  return { segs: [
    { enter: function () { node.glow(true); } },
    { enter: function () { node.glow(true); }, beats: [[0.04, function () { step.show(1); }], [0.3, function () { step.show(2); }], [0.55, function () { step.show(3); }], [0.75, function () { step.show(4); }], [0.88, function () { step.show(5); }]] },
    { enter: function () { node.glow(true); step.show(5); node.flicker(true); S.show(note); } }
  ] };
}

/** Slide 2: the car's 12 V system; the misconception opener. */
function slide2(S) {
  let engineSeg = null, car = null;
  car = carStage(S, CAR.IALT, function (c) {
    engineSeg = S.control(segmented({ label: 'Engine', options: [{ value: 'run', label: 'running' }, { value: 'off', label: 'off' }], value: 'run',
      onChange: function (v) { c.set({ ialt: v === 'run' ? CAR.IALT : 0 }); hideIfNeeded(); } }));
  }, null, function () { return PRED === null && car && car.st.ialt > 0; });
  const note = svgText(car.top, 10, 24, 'Battery and alternator dots are hidden until you predict.', 'small', 'start');
  const count = svgText(car.top, 670, 26, 'n = 4 nodes · b = 7 branches', 'lbl t-bold', 'end');
  count.style.display = 'none';
  /** Hide the battery and alternator streams until the prediction is made (they would give the answer away, L-5). */
  function hideIfNeeded() {
    const hide = PRED === null && car.st.ialt > 0;
    car.flows(true, hide ? { bat: true, alt: true } : {});
    note.style.display = hide ? '' : 'none';
    car.set({});
  }
  S.add(S.question('pred', { type: 'choice', title: 'Predict', label: 'Slide 2 prediction', wait: true, commit: true,
    q: 'Engine running: does current flow into the battery or out of it? Tap one.',
    options: [{ label: 'Into the battery (charging)', good: true, msg: 'Recorded. KCL at node A on the next slide will settle it.' },
      { label: 'Out of the battery (discharging)', branch: 'c3a_s2_dis' }],
    onDone: function () { PRED = S.store.pred.pick === 0 ? 'charging' : 'discharging'; hideIfNeeded(); } }));
  const tb = h('table', { 'class': 'tb' }, [
    h('tr', {}, [h('th', { text: 'Count' }), h('th', { text: 'Value' }), h('th', { text: 'Which' })]),
    h('tr', {}, [h('td', { text: 'Nodes' }), h('td', {}, ['n = 4']), h('td', { 'class': 'l' }, ['n_{1}, A, B, chassis'])]),
    h('tr', {}, [h('td', { text: 'Branches' }), h('td', {}, ['b = 7']), h('td', { 'class': 'l' }, ['EMF, r_{b}, alternator, cable, 3 loads'])]),
    h('tr', {}, [h('td', { text: 'Unknowns' }), h('td', { text: '7' }), h('td', { 'class': 'l', text: 'branch currents' })])
  ]);
  S.add(tb);
  S.add(h('div', { 'class': 'key' }, [h('span', { 'class': 'kB' }, ['battery i_{r}']), h('span', { 'class': 'kH', text: 'headlamps' }), h('span', { 'class': 'kF', text: 'blower' }), h('span', { 'class': 'kE', text: 'ECU' })]));
  S.add(h('p', { 'class': 'cMute' }, ['Dot density is proportional to the branch current; every dot moves at the same speed. On the alternator, each dot has the colour of the branch its charge goes to.']));
  S.step('Predict charging or discharging, then count the nodes and branches on the drawing.');
  S.handoff('KCL at node A will settle the question.');
  hideIfNeeded();
  return { segs: [
    { enter: function () { engineSeg.set('run'); car.glow([]); count.style.display = 'none'; } },
    { enter: function () { count.style.display = ''; }, beats: [[0.02, function () { car.glow(['n1']); }], [0.12, function () { car.glow(['A']); }], [0.22, function () { car.glow(['B']); }], [0.32, function () { car.glow(['0']); }], [0.45, function () { car.glow([]); }]], wait: 'pred' },
    { enter: function () { engineSeg.set('off'); car.glow([]); count.style.display = ''; } }
  ] };
}

/** Slide 3: KCL at nodes A and B. */
function slide3(S) {
  let revealed = false;
  const car = carStage(S, CAR.IALT, null, null, function () { return !revealed && !(S.store.ir && S.store.ir.done); });
  const s = car.s;
  car.tags({ r: 'sym', alt: 'val', c: 'sym' });
  S.add(h('h3', { text: 'KCL at A and B (entering +, leaving −)' }));
  S.line(['Assume ', M.inl(T.ir()), ' flows up through the battery, out of + (discharging).']);
  const lA = S.line([h('b', { text: 'A: ' }), eqn([T.ir(), '+', T.Ialt(), '−', T.ic(), '=', M.n('0')])], true);
  const lB = S.line([h('b', { text: 'B: ' }), eqn([T.ic(), '−', T.iH(), '−', T.iF(), '−', T.iE(), '=', M.n('0')])], true);
  const lL = S.line(['Loads draw ', eqn([M.c('cH', num(s.iH)), '+', M.c('cF', num(s.iF)), '+', M.c('cE', num(s.iE)), '=', M.c('cIc', num(s.ic)), M.unit('A')]),
    ' (solved model, v_{B} = ' + f1(s.vB, 'V') + '; node voltages come later).'], true);
  S.add(S.question('ir', { type: 'num', title: 'Solve for the battery current', label: 'Slide 3 i_{r}', wait: true, unit: 'A',
    q: 'Use KCL at A with the values on the drawing. i_{r} (up, out of +) = ?',
    answer: -6, errors: [{ value: 6, branch: 'c3a_s3_p6' }, { value: 30, branch: 'c3a_s3_30' }, { value: 12, branch: 'c3a_s3_12' }],
    right: 'Right: i_{r} = 12 − 18 = −6 A.', wrong: 'Not yet. Put the three currents at A into i_{r} + I_{alt} − i_{c} = 0.',
    solution: 'i_{r} = i_{c} − I_{alt} = 12 − 18 = −6 A.', onDone: function () { car.set({}); } }));
  const lR = S.line([eqn([T.ir(), '=', M.c('cIc', num(s.ic)), '−', M.c('cAlt', num(s.ialt)), '=', M.c('cIr', M.row(M.n(f1(s.ir)), M.unit('A')))]), ' → ', h('b', { 'class': 'cIr', text: 'charging' })], true);
  const lP = S.line([PRED ? 'Your prediction on slide 2: ' + PRED + '. ' + (PRED === 'charging' ? 'It holds.' : 'KCL says otherwise: 6 A flow into the + terminal.') : 'You made no prediction on slide 2; KCL decides anyway: the battery is charging.'], true);
  S.step('Write both node equations, then solve for the battery current.');
  S.handoff('seven unknowns, four nodes. How many KCL equations can we actually use?');
  return { segs: [
    { enter: function () { car.glow(['A']); car.tags({ r: 'q', alt: 'val', c: 'sym' }); }, beats: [[0.55, function () { S.show(lA); lA.classList.add('now'); }]] },
    { enter: function () { car.glow(['B']); lA.classList.remove('now'); S.show(lA); car.tags({ c: 'val', H: 'val', F: 'val', E: 'val' }); }, beats: [[0.1, function () { S.show(lB); }], [0.6, function () { S.show(lL); }]], wait: 'ir' },
    { enter: function () { revealed = true; car.glow(['A']); S.show([lA, lB, lL]); car.tags({ r: 'val' }); }, beats: [[0.05, function () { S.show(lR); lR.classList.add('now'); }], [0.7, function () { S.show(lP); }]] }
  ] };
}

/** Slide 4: four nodes, three independent equations. */
function slide4(S) {
  const car = carStage(S, CAR.IALT);
  S.add(h('h3', { text: 'KCL at every node (entering +)' }));
  const term = function (cls, sym, sign) { return h('span', { 'class': 'tm ' + cls }, [' ' + sign + ' ', M.inl(sym())]); };
  const rows = [
    ['n_{1}', [term('', T.iEMF, '+'), term('cIr', T.ir, '−')]],
    ['A', [term('cIr', T.ir, '+'), term('cAlt', T.Ialt, '+'), term('cIc', T.ic, '−')]],
    ['B', [term('cIc', T.ic, '+'), term('cH', T.iH, '−'), term('cF', T.iF, '−'), term('cE', T.iE, '−')]],
    ['0', [term('', T.iEMF, '−'), term('cAlt', T.Ialt, '−'), term('cH', T.iH, '+'), term('cF', T.iF, '+'), term('cE', T.iE, '+')]]
  ].map(function (r) { return S.line([h('b', {}, [r[0] + ': ']), h('span', {}, r[1]), ' = 0'], true); });
  const terms = rows.map(function (r) { return Array.prototype.slice.call(r.querySelectorAll('.tm')); });
  const sumL = S.line([h('b', { text: 'Sum: ' }), '0 = 0, at every slider setting.'], true);
  const rule = S.line([h('b', { text: 'n nodes give n − 1 independent KCL equations.' }), ' Drop the reference (chassis).'], true);
  const ser = S.line(['Row n_{1}: series elements (EMF and r_{b}) carry one current.'], true);
  const PAIRS = [[[0, 0], [3, 0]], [[0, 1], [1, 0]], [[1, 1], [3, 1]], [[1, 2], [2, 0]], [[2, 1], [3, 2]], [[2, 2], [3, 3]], [[2, 3], [3, 4]]];
  /** Strike out the first k cancelling pairs. */
  const cancel = function (k) { PAIRS.forEach(function (p, j) { p.forEach(function (rc) { terms[rc[0]][rc[1]].classList.toggle('gone', j < k); }); }); };
  /** Light row k and glow its node. */
  const light = function (k) { const nodes = ['n1', 'A', 'B', '0']; car.glow([nodes[k]]); rows.forEach(function (r, j) { if (j <= k) S.show(r); r.classList.toggle('now', j === k); }); };
  S.step('Pick which three equations to keep, and show the fourth is their sum.');
  S.handoff('what does the minus sign on the battery current really tell us?');
  return { segs: [
    { beats: [[0.03, function () { light(0); }], [0.3, function () { light(1); S.show(ser); }], [0.55, function () { light(2); }], [0.78, function () { light(3); }]] },
    { enter: function () { rows.forEach(function (r) { S.show(r); r.classList.remove('now'); }); car.glow(['n1', 'A', 'B', '0']); },
      beats: PAIRS.map(function (p, j) { return [0.3 + 0.07 * j, function () { cancel(j + 1); }]; }).concat([[0.85, function () { S.show(sumL); sumL.classList.add('now'); }]]) },
    { enter: function () { car.glow(['n1', 'A', 'B']); rows[3].classList.add('gone'); cancel(0); S.show([sumL, ser]); sumL.classList.remove('now'); }, beats: [[0.2, function () { S.show(rule); rule.classList.add('now'); }]] }
  ] };
}

const SWEEP = { up: 0.2, hold: 0.35, end: 0.85, zero: 11.4 };   /* slide 5 cue ②: reach 11.4 A by 20 % of the clip, hold, reach 18 A by 85 % */
/** Alternator current (A, on the 0.1 A grid) at fraction f of the slide 5 cue ② clip. */
function sweepI(f) {
  const I = f < SWEEP.up ? SWEEP.zero * f / SWEEP.up : f < SWEEP.hold ? SWEEP.zero : SWEEP.zero + (CAR.IALT - SWEEP.zero) * Math.min(1, (f - SWEEP.hold) / (SWEEP.end - SWEEP.hold));
  return Math.round(I / CAR.IALT_STEP) * CAR.IALT_STEP;
}

/** Slide 5: signs; the battery current changes direction; goal mode. */
function slide5(S) {
  let sl = null;
  const live = {};
  const car = carStage(S, CAR.IALT, function (c) { sl = S.control(altSlider(c, CAR.IALT)); }, function (s) {
    if (!live.kcl) return;
    clear(live.kcl);
    live.kcl.appendChild(eqn([M.c('cIr', num(s.ir)), '+', M.c('cAlt', num(s.ialt)), '−', M.c('cIc', num(s.ic)), '=', M.n(f1(s.ir + s.ialt - s.ic)), M.unit('A')]));
    live.state.textContent = 'battery ' + batState(s.ir);
  });
  car.tags({ r: 'val', alt: 'val' });
  S.add(h('h3', { text: 'One arrow, any sign' }));
  const rows = TABLE_I.map(function (I, k) {
    const s = carSolve(I);
    const hide = k === ZERO_ROW && !(S.store.goal && S.store.goal.done);
    const tr = h('tr', {}, [h('td', {}, [hide ? '?' : k === ZERO_ROW ? '≈ 11.43' : f1(I)]), h('td', { 'class': 'cIr' }, [f1(s.ir)]), h('td', { 'class': 'cIc' }, [hide ? '?' : f1(s.ic)]), h('td', { 'class': 'l', text: batState(s.ir) })]);
    tr.reveal = function () { tr.cells[0].textContent = '≈ 11.43'; tr.cells[2].textContent = f1(s.ic); tr.classList.add('now'); };
    return tr;
  });
  S.add(h('table', { 'class': 'tb' }, [h('tr', {}, [h('th', {}, ['I_{alt} (A)']), h('th', {}, ['i_{r} (A)']), h('th', {}, ['i_{c} (A)']), h('th', { text: 'battery' })])].concat(rows)));
  live.kcl = h('span');
  live.state = h('b');
  S.line(['KCL at A, live: ', live.kcl, ' · ', live.state]);
  car.set({});
  S.add(S.question('goal', { type: 'goal', title: 'Goal: make the battery current zero', label: 'Slide 5 goal (I_{alt} for i_{r} = 0)', wait: true,
    q: 'Drag the alternator slider until i_{r} reads 0.0 A, then press Check.',
    check: function () {
      const s = car.s;
      if (Math.abs(s.ir) < K.GOAL_TOL) { rows[ZERO_ROW].reveal(); return { ok: true, msg: 'Done: at I_{alt} = ' + f1(s.ialt, 'A') + ' the alternator carries the whole load and i_{r} = 0.0 A.' }; }
      if (Math.abs(s.ialt - 12) <= K.NEAR_12) return { ok: false, branch: 'c3a_s5_12' };
      return { ok: false, msg: 'i_{r} = ' + f1(s.ir, 'A') + ': the battery is ' + batState(s.ir) + '. Move the slider ' + (s.ir > 0 ? 'up.' : 'down.') };
    } }));
  const neg = S.line(['A negative current means the flow is opposite to the assumed arrow; the equation is unchanged.'], true);
  S.step('Find the alternator current at which the battery current is zero.');
  S.handoff('can we write KCL around a whole region instead of one node?');
  return { segs: [
    { enter: function () { car.glow([]); }, beats: [[0.08, function () { sl.set(0); }]], wait: 'goal' },
    { enter: function () { sl.set(0); }, sweep: function (f) { sl.set(sweepI(f)); }, beats: [[0.2, function () { rows[ZERO_ROW].reveal(); }]] },
    { enter: function () { rows[ZERO_ROW].reveal(); rows[ZERO_ROW].classList.remove('now'); sl.set(CAR.IALT); S.show(neg); neg.classList.add('now'); } }
  ] };
}

/** Slide 6: KCL for a closed surface; Your turn; exit ticket. */
function slide6(S) {
  const car = carStage(S, CAR.IALT);
  const inT = svgText(car.top, 348, 88, '', 'lbl t-ic t-bold', 'end'), outT = svgText(car.top, 348, 258, '', 'lbl t-ic t-bold', 'end');
  /** Show the currents crossing the surface. */
  const crossing = function (on) { inT.textContent = on ? f1(car.s.ic, 'A') + ' in' : ''; outT.textContent = on ? f1(car.s.iH + car.s.iF + car.s.iE, 'A') + ' out' : ''; };
  let lines = [];
  S.subtabs([
    { name: 'Closed surface', render: function (el) {
      lines = [
        h('div', { 'class': 'bline' }, ['Add the KCL equations of all nodes inside a closed surface: the currents inside cancel.']),
        h('div', { 'class': 'bline later' }, [h('b', { text: 'The net current crossing any closed surface is zero.' })]),
        h('div', { 'class': 'bline later' }, [eqn([T.ic(), '−', M.s('i', 'return'), '=', M.n('0')]), ' ⇒ ', M.inl(M.s('i', 'return')), ' = ' + f1(car.s.ic, 'A') + '.']),
        h('div', { 'class': 'bline later' }, ['This is the supernode of nodal analysis.'])
      ];
      lines.forEach(function (l) { el.appendChild(l); });
      el.appendChild(h('p', { 'class': 'cMute' }, ['Then try the Your turn and the Exit ticket pages above.']));
    } },
    { name: 'Your turn', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'yt', { type: 'num', title: 'Your turn', label: 'Slide 6 Your turn i_{r}', unit: 'A',
        q: 'Engine running: the alternator delivers ' + K.YT_ALT + ' A and the loads draw ' + K.YT_LOAD + ' A. Draw a closed surface around the battery and node A (it cuts the battery’s lower lead, the alternator lead and the cable). Find i_{r} (up, out of +). Is the battery charging?',
        answer: -11, errors: [{ value: 11, branch: 'c3a_s6_p11' }, { value: 39, branch: 'c3a_s6_39' }],
        right: 'Right: i_{r} + 25 − 14 = 0, so i_{r} = −11 A: charging.', wrong: 'Not yet. Currents into the surface +, out of it −.',
        solution: 'i_{r} + 25 − 14 = 0 ⇒ i_{r} = −11 A; negative, so 11 A flow into the + terminal: charging.' }));
    } },
    { name: 'Exit ticket', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'x1', { type: 'num', title: '1', label: 'Exit 1 i_{x}', unit: 'A',
        q: 'Five branches meet at a node: 3 A and 2 A enter, 4 A leaves, 6 A enters, i_{x} leaves. Find i_{x}.',
        answer: 7, errors: [{ value: 15, branch: 'c3a_x1_15' }, { value: -7, branch: 'c3a_x1_m7' }], right: 'Right: 3 + 2 − 4 + 6 − i_{x} = 0, i_{x} = 7 A.', wrong: 'Not yet. Entering +, leaving −, sum to zero.', solution: '3 + 2 − 4 + 6 − i_{x} = 0 ⇒ i_{x} = 7 A.' }));
      el.appendChild(makeQuestion(S.store, 'x2', { type: 'num', title: '2', label: 'Exit 2 independent KCL equations', unit: 'equations',
        q: 'A network has 6 nodes and 9 branches. How many independent KCL equations?', tol: 0.001,
        answer: 5, errors: [{ value: 6, branch: 'c3a_x2_6', tol: 0.001 }, { value: 4, branch: 'c3a_x2_4', tol: 0.001 }], right: 'Right: n − 1 = 5.', wrong: 'Not yet. Count the nodes, then drop the reference.', solution: 'n − 1 = 6 − 1 = 5.' }));
      el.appendChild(makeQuestion(S.store, 'x3', { type: 'choice', title: '3', label: 'Exit 3 basis of KCL',
        q: 'KCL follows from which law, with which modelling assumption?',
        options: [{ label: 'Conservation of energy; wires have no resistance', msg: 'Energy gives KVL (next lecture). KCL is about charge.' },
          { label: 'Conservation of charge; nodes store no charge', good: true, msg: 'Right: charge is conserved and a lumped node holds none.' },
          { label: 'Ohm’s law; all branches are resistors', msg: 'KCL holds whatever the branches contain, sources and capacitors included.' }] }));
      el.appendChild(exportBox());
    } }
  ], 's6');
  S.step('Use a closed surface around the battery and node A for the Your turn, then do the exit ticket.');
  S.handoff('(C3b) currents are settled. What fixes the voltages, and where does that law come from?');
  return { segs: [
    { enter: function () { car.flash(null); crossing(false); }, sweep: function (f) { car.surface('B', Math.min(1, f / 0.6)); }, beats: [[0.65, function () { S.show(lines[1]); }]] },
    { enter: function () { car.surface('B', 1); car.flash('B'); crossing(true); S.show(lines); } }
  ] };
}

/** Summary: equations beside the slides that showed them; next lecture; survey. */
function slideSummary(S) {
  buildSummary(S, {
    equations: [
      { label: 'KCL, from conservation of charge', slide: 1, math: function () { return eqn([M.row(M.sum(M.row(M.i('k'), M.o('='), M.n('1')), M.i('N')), M.s('i', 'k'), M.o('('), M.i('t'), M.o(')')), '=', M.n('0')]); } },
      { label: 'Same law: in = out', slide: 1, math: function () { return eqn([M.row(M.sum(M.t('in'), M.row()), M.i('i')), '=', M.row(M.sum(M.t('out'), M.row()), M.i('i'))]); } },
      { label: 'KCL at node A of the car', slide: 3, math: function () { return eqn([T.ir(), '+', T.Ialt(), '−', T.ic(), '=', M.n('0')]); } },
      { label: 'Independent KCL equations', slide: 4, math: function () { return eqn([M.i('n'), '−', M.n('1')]); } },
      { label: 'A negative current flows against its arrow', slide: 5, math: function () { return eqn([T.ir(), '=', M.n('−6'), M.unit('A'), M.sp(0.5), M.o('→'), M.sp(0.3), M.t('charging')]); } },
      { label: 'Closed surface: net crossing current', slide: 6, math: function () { return eqn([M.row(M.sum(M.t('surface'), M.row()), M.i('i')), '=', M.n('0')]); } }
    ],
    next: { file: 'C3b_Kirchhoffs_Voltage_Law_v3.0.0.html', title: 'C3b · Kirchhoff’s Voltage Law' }
  });
  return { segs: [] };
}

/* ═══ LAB ═══ the car with the alternator slider and a switch per load; KCL at A and B live */
const LIVE = { ialt: CAR.IALT, on: { H: true, F: true, E: true } };   /* shared by Lab and Experiments (one model) */
/** Lab or Experiments stage: car, slider, load switches; onChange(s) after every change. */
function liveCar(S, onChange) {
  let car = null;
  car = carStage(S, LIVE.ialt, function (c) {
    S.control(slider({ label: 'I_{alt}', aria: 'Alternator current I alt in amperes', min: 0, max: CAR.IALT_MAX, step: CAR.IALT_STEP, value: LIVE.ialt,
      show: function (v) { return f1(v, 'A'); }, onInput: function (v) { LIVE.ialt = v; c.set({ ialt: v }); } }));
    ['H', 'F', 'E'].forEach(function (k) {
      S.control(segmented({ label: LOAD_NAME[k], options: [{ value: true, label: 'on' }, { value: false, label: 'off' }], value: LIVE.on[k],
        onChange: function (v) { LIVE.on[k] = v; const o = {}; o[k] = v; c.set({ on: o }); } }));
    });
  }, onChange);
  car.set({ ialt: LIVE.ialt, on: LIVE.on });
  return car;
}
const LAB = { title: 'The car’s 12 V system, live', build: function (S) {
  const out = {};
  const car = liveCar(S, function (s) {
    if (!out.A) return;
    clear(out.A); clear(out.B);
    out.A.appendChild(eqn([M.c('cIr', num(s.ir)), '+', M.c('cAlt', num(s.ialt)), '−', M.c('cIc', num(s.ic)), '=', M.n(f1(s.ir + s.ialt - s.ic)), M.unit('A')]));
    out.B.appendChild(eqn([M.c('cIc', num(s.ic)), '−', M.c('cH', num(s.iH)), '−', M.c('cF', num(s.iF)), '−', M.c('cE', num(s.iE)), '=', M.n(f1(s.ic - s.iH - s.iF - s.iE)), M.unit('A')]));
    out.st.textContent = 'Battery ' + batState(s.ir) + '.';
  });
  car.tags({ r: 'val', alt: 'val', c: 'val', H: 'val', F: 'val', E: 'val' });
  S.add(h('h3', { text: 'KCL, live (entering +)' }));
  S.line([h('b', { text: 'A: ' }), eqn([T.ir(), '+', T.Ialt(), '−', T.ic(), '=', M.n('0')])]);
  out.A = S.line([]);
  S.line([h('b', { text: 'B: ' }), eqn([T.ic(), '−', T.iH(), '−', T.iF(), '−', T.iE(), '=', M.n('0')])]);
  out.B = S.line([]);
  out.st = h('p', { 'class': 'cIr' });
  S.add(out.st);
  S.add(h('p', { 'class': 'cMute' }, ['Drag the alternator current and switch loads off. Both sums stay at 0.0 A for every setting: KCL holds whatever the circuit is doing.']));
  car.set({});
  S.step('Find two settings where the battery changes from charging to discharging. Which loads matter most?');
} };

/* ═══ EXPERIMENTS ═══ three short experiments on the same live model */
const EXP = { title: 'Experiments on the car', build: function (S) {
  const car = liveCar(S);
  car.tags({ r: 'val', alt: 'val' });
  S.subtabs([
    { name: '1 · zero current', render: function (el) {
      car.surface(null); car.flash(null);
      el.appendChild(makeQuestion(S.store, 'e1', { type: 'goal', title: 'Experiment 1', label: 'Experiment 1 I_{alt} for i_{r} = 0',
        q: 'With all three loads on, find the alternator current that makes the battery current zero. Press Check when i_{r} reads 0.0 A.',
        check: function () {
          const s = car.s;
          if (!LIVE.on.H || !LIVE.on.F || !LIVE.on.E) return { ok: false, msg: 'Switch all three loads on first.' };
          return Math.abs(s.ir) < K.GOAL_TOL ? { ok: true, msg: 'Found: I_{alt} = ' + f1(s.ialt, 'A') + '. The exact value is 80/7 ≈ 11.43 A.' } : { ok: false, msg: 'i_{r} = ' + f1(s.ir, 'A') + '. Move the slider ' + (s.ir > 0 ? 'up.' : 'down.') };
        } }));
    } },
    { name: '2 · headlamps off', render: function (el) {
      car.surface(null); car.flash(null);
      el.appendChild(makeQuestion(S.store, 'e2', { type: 'choice', title: 'Experiment 2', label: 'Experiment 2 prediction', commit: true,
        q: 'Set I_{alt} = 18.0 A with all loads on. Predict: if you switch the headlamps off, what sign will i_{r} have?',
        options: [{ label: 'Negative (charging harder)', good: true, msg: 'Recorded. Now switch the headlamps off and read i_{r}.' },
          { label: 'Positive (discharging)', msg: 'Recorded. Now switch the headlamps off and read i_{r}.' },
          { label: 'Zero', msg: 'Recorded. Now switch the headlamps off and read i_{r}.' }] }));
      const res = carSolve(CAR.IALT, { H: false });
      el.appendChild(h('p', { 'class': 'cMute' }, ['Check: at 18.0 A with the headlamps off the model gives i_{r} = ' + f1(res.ir, 'A') + ' (' + batState(res.ir) + '). Less load, so more of the alternator current goes into the battery.']));
    } },
    { name: '3 · battery surface', render: function (el) {
      car.surface('bat', 1); car.flash('bat');
      el.appendChild(makeQuestion(S.store, 'e3', { type: 'choice', title: 'Experiment 3', label: 'Experiment 3 surface around the battery',
        q: 'The orange surface encloses the battery. Move the slider and watch the dots crossing it. Does the current in through one lead always equal the current out through the other?',
        options: [{ label: 'Yes, at every setting', good: true, msg: 'Right: KCL on the surface, and the reason the EMF and r_{b} carry one current (slide 4, row n_{1}).' },
          { label: 'Only when the battery is charging', msg: 'Try a discharging setting (I_{alt} below 11.4 A): the two leads still match.' }] }));
    } }
  ], 'exp');
  S.step('Work the three experiments in order; each uses the slider and switches in the strip.');
} };

/* ═══ LECTURE ═══ */
const LECTURE = {
  id: 'C3a', title: 'Kirchhoff’s Current Law',
  preQuestions: ['Can charge pile up at a wire junction? Why or why not?', 'With a car’s engine running, does the battery supply current or take it?', 'A circuit has 4 nodes. How many independent KCL equations does it give?'],
  slides: [
    { kind: 'open', title: 'Kirchhoff’s current law, derived and used on a real car', build: slideOpen },
    { kind: 'teach', title: 'Where KCL comes from: charge cannot pile up at a node', build: slide1 },
    { kind: 'teach', title: 'A real network: a car’s 12 V system', build: slide2 },
    { kind: 'teach', title: 'KCL at nodes A and B', build: slide3 },
    { kind: 'teach', title: 'Four nodes, but only three independent equations', build: slide4 },
    { kind: 'teach', title: 'Signs: the battery current changes direction', build: slide5 },
    { kind: 'teach', title: 'KCL for a closed surface', build: slide6 },
    { kind: 'summary', title: 'Summary: Kirchhoff’s current law', build: slideSummary }
  ],
  lab: LAB, exp: EXP
};
