/* ═══ LECTURE C3b · KIRCHHOFF'S VOLTAGE LAW ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.0.0_slide_spec.md (approved mockup v3.0.0),
   with the C3a spec for layout, colours, motion and voice.
   TOC: CONSTANTS · LOOP WALKS · BRIDGE VIEW · R–L VIEW · DIVIDER VIEW · SLIDES · LAB AND EXPERIMENTS · LECTURE
   KVL sign rule: walking with the loop arrow, an element whose + is met first (a drop) enters with +v; one whose − is met
   first (a rise) with −v. So each term is V(entry node) − V(exit node). Every value comes from solveCar, solveBridge or
   rlAt (rule 14). */
/* ═══ CONSTANTS ═══ */
const C3B = {
  IALT: 18,                  /* A, engine running (the C3a operating point) */
  WALK_T: 8,                 /* s, one walk around a loop (spec) */
  RACE_T: 6,                 /* s, the two racing arrows of slide 2 */
  WINDOW_T: 1.2,             /* s per window when no clip times the lighting */
  STAIR: { x0: 60, x1: 660, y0: 410, y1: 330, vmax: 14 },   /* px and V: slide-1 potential map under the car */
  EPS_STEP: 10,              /* µε, strain slider step */
  EPS_SHOW: 1000,            /* µε, the slide-4 worked strain */
  METER_FS: 10e-3,           /* V, meter full scale (needle at ±60°) */
  METER_DEG: 60,             /* degrees of needle swing at full scale */
  BAR_BEND: 9000,            /* px of bar tip drop per unit strain (exaggerated, not to scale) */
  RL_X: [70, 670], RL_Y0: 166, RL_PX_PER_V: 10, RL_DEG: 720,  /* R–L plot geometry (px, degrees on the axis) */
  RL_SWEEP: 12,              /* s for the cursor to cross the plot */
  GOAL_SUM_ATOL: 0.06,       /* V, slide 5: the typed sum may differ from v_s by this (readings to one decimal) */
  YT_IN: 10,                 /* A, slide 6 Your turn: current into node B with the blower off */
  X1_N: 5, X1_B: 8,          /* exit 1: nodes, branches */
  X2_I: 3, X2_R: [2, 6],     /* exit 2: source current (A) and the two resistors (Ω) */
  X3: { vs: 5, GF: 2.1, eps: 500e-6 },   /* exit 3: quarter bridge */
  E2_VO: 2e-3                /* V, Experiment 2 target output */
};
const BRIDGE_PT = { top: [300, 40], a: [190, 160], b: [410, 160], bot: [300, 280], srcX: 80 };   /* px (spec geometry) */

/* ═══ LOOP WALKS ═══ a loop is a list of [element, from node, to node] steps through the car; its drawing path is a
   polyline through the car geometry. Terms are V(from) − V(to) (sign rule above). */
const CAR_NODE_V = { '0': function () { return 0; }, n1: function (s) { return s.vn1; }, A: function (s) { return s.vA; }, B: function (s) { return s.vB; } };
const ELEMENT_NAME = { EMF: 'EMF', rb: 'r_{b}', alt: 'alternator', cable: 'cable', H: 'headlamps', F: 'blower', E: 'ECU' };
const LOOPS = {
  outerH: { name: 'battery → cable → headlamps', steps: [['EMF', '0', 'n1'], ['rb', 'n1', 'A'], ['cable', 'A', 'B'], ['H', 'B', '0']], pts: [[70, 270], [70, 60], [400, 60], [400, 270], [70, 270]] },
  w1: { name: 'window 1: battery | alternator', steps: [['EMF', '0', 'n1'], ['rb', 'n1', 'A'], ['alt', 'A', '0']], pts: [[70, 270], [70, 60], [170, 60], [170, 270], [70, 270]] },
  w2: { name: 'window 2: alternator | cable | headlamps', steps: [['alt', '0', 'A'], ['cable', 'A', 'B'], ['H', 'B', '0']], pts: [[170, 270], [170, 60], [400, 60], [400, 270], [170, 270]] },
  w3: { name: 'window 3: headlamps | blower', steps: [['H', '0', 'B'], ['F', 'B', '0']], pts: [[400, 270], [400, 60], [500, 60], [500, 270], [400, 270]] },
  w4: { name: 'window 4: blower | ECU', steps: [['F', '0', 'B'], ['E', 'B', '0']], pts: [[500, 270], [500, 60], [600, 60], [600, 270], [500, 270]] },
  outerE: { name: 'battery → cable → ECU (outer loop)', steps: [['EMF', '0', 'n1'], ['rb', 'n1', 'A'], ['cable', 'A', 'B'], ['E', 'B', '0']], pts: [[70, 270], [70, 60], [600, 60], [600, 270], [70, 270]] }
};
/** KVL terms of a loop for car solution s: [{name, v}] with v = V(from) − V(to). */
function loopTerms(loop, s) { return loop.steps.map(function (st) { return { id: st[0], name: ELEMENT_NAME[st[0]], v: CAR_NODE_V[st[1]](s) - CAR_NODE_V[st[2]](s) }; }); }
/** Equation markup of a loop's KVL sum with live values: "(−12.0) + (−0.6) + … = 0.0 V". */
function loopSum(terms) {
  const sum = terms.reduce(function (a, t) { return a + t.v; }, 0);
  return terms.map(function (t, k) { const v = num(t.v, 1); return (k ? (t.v < 0 ? ' − ' : ' + ') : (t.v < 0 ? '−' : '')) + v.replace('−', ''); }).join('') + ' = ' + num(sum, 1) + '~V';
}
/** Polarity marks (+ and −) beside a car element for the solved current direction (+ where the current enters). */
function polarity(parent, s) {
  const mk = function (x, y, t) { svgText(parent, x, y, t, 'pm t-volt'); };
  const down = s.ir < 0;                                   /* charging: current runs down through r_b, top is + */
  mk(86, down ? 120 : 160, '+'); mk(86, down ? 160 : 120, '−');
  mk(258, 84, '+'); mk(322, 84, '−');                      /* cable: current A → B */
  mk(388, 130, '+'); mk(388, 212, '−');                    /* headlamps: current down */
}

/* ═══ BRIDGE VIEW ═══ quarter bridge (spec geometry): diamond, source on the left, meter between a and b */
/** Draw the bridge; returns {update(eps), parts, walkPath}. */
function bridgeView(st) {
  const P = BRIDGE_PT;
  const wires = st.part(true), arms = st.part(), lit = st.part(true), meter = st.part(), src = st.part(), bar = st.part(), box = st.part(true);
  const armL = svgEl('g', {}, lit), armR = svgEl('g', {}, lit), gaugeLit = svgEl('g', {}, lit);
  symWire(wires, [P.top, [P.srcX, P.top[1]], [P.srcX, 110]]);
  symWire(wires, [[P.srcX, 210], [P.srcX, P.bot[1]], P.bot]);
  symVSource(src, P.srcX, 110, P.srcX, 210);
  svgText(src, P.srcX - 26, 165, 'v_{s}', 'lbl', 'end'); svgText(src, P.srcX - 26, 184, '10 V', 'small', 'end');
  symResistor(arms, P.top[0], P.top[1], P.a[0], P.a[1]); svgText(arms, 228, 92, 'R_{1}', 'lbl', 'end');
  symResistor(arms, P.top[0], P.top[1], P.b[0], P.b[1]); svgText(arms, 372, 92, 'R_{3}', 'lbl', 'start');
  symResistor(arms, P.a[0], P.a[1], P.bot[0], P.bot[1]); svgText(arms, 226, 242, 'R_{2} (gauge)', 'lbl', 'end');
  symResistor(arms, P.b[0], P.b[1], P.bot[0], P.bot[1]); svgText(arms, 374, 242, 'R_{4}', 'lbl', 'start');
  svgText(arms, 300, 30, 'all 350 Ω unstrained', 'small');
  [P.top, P.a, P.b, P.bot].forEach(function (p) { symDot(wires, p[0], p[1]); });
  svgText(wires, P.a[0] - 10, P.a[1] - 8, 'a', 'lbl bold', 'end'); svgText(wires, P.b[0] + 10, P.b[1] - 8, 'b', 'lbl bold', 'start');
  symWire(meter, [P.a, [272, 160]]); symWire(meter, [[328, 160], P.b]);
  svgEl('circle', { cx: 300, cy: 160, r: 28, 'class': 'meter' }, meter);
  svgText(meter, 300, 182, 'mV', 'small');
  const needle = svgEl('line', { x1: 300, y1: 168, x2: 300, y2: 140, 'class': 'needle' }, meter);
  svgText(meter, 300, 210, 'meter', 'small');
  /* steel bar with the gauge (bend exaggerated) */
  const barPath = svgEl('path', { 'class': 'bar' }, bar);
  svgEl('rect', { x: 96, y: 286, width: 14, height: 30, 'class': 'src' }, bar);
  const gaugeMark = svgEl('path', { 'class': 'lit-arm' }, bar);
  /* readout box (spec: x 426, width 130) */
  svgEl('rect', { x: 426, y: 214, width: 260, height: 86, rx: 6, 'class': 'readbox' }, box);
  const tA = svgText(box, 436, 236, '', 'lbl', 'start'), tB = svgText(box, 436, 258, '', 'lbl', 'start'), tO = svgText(box, 436, 284, '', 'lbl bold t-volt', 'start');
  /** Refresh the drawing for strain eps (dimensionless). */
  function update(eps) {
    const s = solveBridge(eps);
    const ang = Math.max(-1, Math.min(1, s.vo / C3B.METER_FS)) * C3B.METER_DEG * Math.PI / 180;
    needle.setAttribute('x2', (300 + 30 * Math.sin(ang)).toFixed(1)); needle.setAttribute('y2', (168 - 30 * Math.cos(ang)).toFixed(1));
    const drop = eps * C3B.BAR_BEND;
    barPath.setAttribute('d', 'M110,292 Q190,' + (292 + drop * 0.4).toFixed(1) + ' 270,' + (292 + drop).toFixed(1) + ' L270,' + (300 + drop).toFixed(1) + ' Q190,' + (300 + drop * 0.4).toFixed(1) + ' 110,300 Z');
    gaugeMark.setAttribute('d', 'M126,' + (294 + drop * 0.05).toFixed(1) + ' L160,' + (294 + drop * 0.14).toFixed(1));
    clear(gaugeLit);
    if (eps > 0) symWire(gaugeLit, [P.a, P.bot], 'lit-arm');
    svgTextSet(tA, 'v_{a} = ' + num(s.va, 6) + ' V'); svgTextSet(tB, 'v_{b} = ' + num(s.vb, 6) + ' V');
    svgTextSet(tO, 'v_{o} = v_{a} − v_{b} = ' + num(s.vo * 1e3, 3) + ' mV');
    return s;
  }
  return { update: update, parts: { arms: arms, meter: meter, src: src, bar: bar, box: box },
    lightSides: function (which) { clear(armL); clear(armR); if (which === 'L' || which === 'both') symWire(armL, [P.top, P.a, P.bot], 'lit-arm'); if (which === 'R' || which === 'both') symWire(armR, [P.top, P.b, P.bot], 'lit-arm'); },
    walkPath: [P.a, [300, 160], P.b, P.bot, P.a] };
}
/** Readout strip and strain slider for the bridge; returns {slider, set(epsMicro)}. */
function bridgeStrip(st, view, onChange) {
  const rE = readout('R_{2}'), rA = readout('v_{a}', 'c-volt'), rO = readout('v_{o}', 'c-volt'), rX = readout('estimate v_{s}·GF·ε/4');
  const sl = slider({ label: 'strain ε', aria: 'Strain in microstrain', min: 0, max: BRIDGE.EPS_MAX * 1e6, step: C3B.EPS_STEP, value: 0, show: function (v) { return num(v, 0) + ' µε'; },
    onInput: function (v) { paint(v); } });
  /** Solve and show strain v (µε). */
  function paint(v) {
    const s = view.update(v * 1e-6);
    rE.set(num(s.R2, 3) + ' Ω'); rA.set(num(s.va, 6) + ' V'); rO.set(num(s.vo * 1e3, 3) + ' mV'); rX.set(num(s.approx * 1e3, 3) + ' mV');
    if (onChange) onChange(s);
  }
  [sl, rE, rA, rO, rX].forEach(function (x) { st.strip(x); });
  paint(0);
  return { slider: sl, set: function (v) { sl.set(v); } };
}

/* ═══ R–L VIEW ═══ three waveforms against ωt with a sweeping cursor */
/** x (px) of angle θ (degrees) on the plot. */
function rlX(deg) { return C3B.RL_X[0] + (C3B.RL_X[1] - C3B.RL_X[0]) * deg / C3B.RL_DEG; }
/** y (px) of voltage v (V) on the plot. */
function rlY(v) { return C3B.RL_Y0 - v * C3B.RL_PX_PER_V; }
/** Draw the R–L plot; returns {set(deg), parts}. */
function rlView(st) {
  const ax = st.part(true), waves = st.part(), cur = st.part(true);
  [-10, -5, 5, 10].forEach(function (v) { svgEl('line', { x1: C3B.RL_X[0], y1: rlY(v), x2: C3B.RL_X[1], y2: rlY(v), 'class': 'grid' }, ax); svgText(ax, C3B.RL_X[0] - 6, rlY(v) + 4, num(v, 0), 'small', 'end'); });
  for (let d = 90; d <= C3B.RL_DEG; d += 90) { svgEl('line', { x1: rlX(d), y1: rlY(11), x2: rlX(d), y2: rlY(-11), 'class': 'grid' }, ax); svgText(ax, rlX(d), rlY(-11) + 16, d + '°', 'small'); }
  svgEl('line', { x1: C3B.RL_X[0], y1: rlY(0), x2: C3B.RL_X[1] + 6, y2: rlY(0), 'class': 'axis' }, ax);
  svgEl('line', { x1: C3B.RL_X[0], y1: rlY(12), x2: C3B.RL_X[0], y2: rlY(-12), 'class': 'axis' }, ax);
  svgText(ax, C3B.RL_X[0] - 6, rlY(0) + 4, '0', 'small', 'end');
  svgText(ax, 26, 40, 'v (V)', 'small', 'start'); svgText(ax, C3B.RL_X[1], rlY(-11) + 36, 'ωt (degrees)', 'small', 'end');
  const mk = function (f, cls) { const pts = []; for (let d = 0; d <= C3B.RL_DEG; d += 4) pts.push([rlX(d), rlY(f(rlAt(d * Math.PI / 180)))]); return symWire(waves, pts, 'wave ' + cls); };
  const wR = mk(function (w) { return w.vR; }, 'w-r'), wL = mk(function (w) { return w.vL; }, 'w-l'), wS = mk(function (w) { return w.vs; }, 'w-s');
  svgText(waves, 120, 24, 'v_{R} = 6 sin ωt', 'lbl t-ic', 'start'); svgText(waves, 300, 24, 'v_{L} = 8 cos ωt', 'lbl t-alt', 'start'); svgText(waves, 480, 24, 'v_{s} = v_{R} + v_{L}', 'lbl t-ir', 'start');
  const line = svgEl('line', { y1: rlY(11.5), y2: rlY(-11.5), 'class': 'cursor' }, cur);
  const dots = ['#2563eb', '#ea580c', '#16a34a'].map(function (c) { return svgEl('circle', { r: 5, fill: c, 'class': 'mdot' }, cur); });
  /** Put the cursor at θ (degrees). */
  function set(deg) {
    const w = rlAt(deg * Math.PI / 180), x = rlX(deg);
    line.setAttribute('x1', x); line.setAttribute('x2', x);
    [w.vR, w.vL, w.vs].forEach(function (v, k) { dots[k].setAttribute('cx', x); dots[k].setAttribute('cy', rlY(v)); });
    return w;
  }
  return { set: set, parts: { waves: waves, wR: wR, wL: wL, wS: wS, cur: cur } };
}
/** Strip for the R–L plot: cursor slider, play/pause, readouts; the cursor sweeps while playing. Returns {deg(), playing(), pause()}. */
function rlStrip(st, view) {
  let deg = 30, playing = true;
  const rR = readout('v_{R}', 'c-ic'), rL = readout('v_{L}', 'c-alt'), rS = readout('v_{s}', 'c-ir'), rSum = readout('v_{R} + v_{L}');
  const sl = slider({ label: 'cursor ωt', aria: 'Cursor angle omega t in degrees', min: 0, max: C3B.RL_DEG, step: 1, value: deg, show: function (v) { return num(v, 0) + '°'; },
    onInput: function (v) { deg = v; setPlay(false); paint(); } });
  const pb = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'false', onclick: function () { setPlay(!playing); } }, ['Pause cursor']);
  /** Start or stop the sweep. */
  function setPlay(on) { playing = on; pb.textContent = on ? 'Pause cursor' : 'Play cursor'; pb.setAttribute('aria-pressed', String(!on)); }
  /** Move the cursor and refresh the readouts (one decimal, S-8). */
  function paint() {
    const w = view.set(deg);
    rR.set(volts(w.vR)); rL.set(volts(w.vL)); rS.set(volts(w.vs)); rSum.set(volts(Number(w.vR.toFixed(1)) + Number(w.vL.toFixed(1))));
    sl.set(Math.round(deg), true);
  }
  [sl, pb, rR, rL, rS, rSum].forEach(function (x) { st.strip(x); });
  animate(function (dt) { if (playing && dt) { deg = (deg + C3B.RL_DEG * dt / C3B.RL_SWEEP) % C3B.RL_DEG; paint(); } });
  if (!motionOK()) setPlay(false);
  paint();
  return { deg: function () { return deg; }, playing: function () { return playing; }, pause: function () { setPlay(false); }, set: function (d) { deg = d; setPlay(false); paint(); } };
}

/* ═══ DIVIDER VIEW ═══ slide 3: a series divider and a parallel divider, both from the car's own values */
/** Draw both dividers into stage st; returns {update(), parts}. */
function dividerView(st) {
  const ser = st.part(), par = st.part(), flowG = st.part(true);
  const flow = flowLayer(flowG);
  const s = solveCar(C3B.IALT);
  const RL = 1 / (1 / CAR.RH + 1 / CAR.RF + 1 / CAR.RE);     /* Ω, load group (1 Ω) */
  /* series frame: v_s = v_A across the cable (R1) and the load group (R2) */
  svgText(ser, 175, 30, 'Series: voltage divider', 'lbl bold');
  symVSource(ser, 50, 110, 50, 230); svgText(ser, 76, 160, 'v_{s}', 'lbl', 'start'); svgText(ser, 76, 180, volts(s.vA), 'small', 'start');
  symWire(ser, [[50, 110], [50, 70], [110, 70]]); zigH(ser, 110, 210, 70); symWire(ser, [[210, 70], [290, 70], [290, 100]]);
  zigV(ser, 290, 100, 110, 210, 230); symWire(ser, [[290, 230], [290, 260], [50, 260], [50, 230]]);
  svgText(ser, 160, 50, 'R_{1} = ' + num(CAR.RCABLE, 2) + ' Ω (cable)', 'small');
  svgText(ser, 278, 140, 'R_{2} = ' + num(RL, 0) + ' Ω', 'small', 'end'); svgText(ser, 278, 158, '(the loads)', 'small', 'end');
  const v1 = svgText(ser, 160, 100, '', 'lbl t-volt'), v2 = svgText(ser, 278, 196, '', 'lbl t-volt', 'end'), iS = svgText(ser, 170, 286, '', 'lbl t-ic');
  /* parallel frame: 12 A into G1, G2, G3 (the car loads) */
  svgText(par, 525, 30, 'Parallel: current divider', 'lbl bold');
  symISource(par, 390, 260, 390, 70); svgText(par, 414, 204, 'i_{s}', 'lbl', 'start'); svgText(par, 414, 222, amps(s.ic), 'small', 'start');
  symWire(par, [[390, 70], [660, 70]]); symWire(par, [[390, 260], [660, 260]]);
  const gx = { H: 480, F: 570, E: 660 }, gTxt = {}, G = { H: 1 / CAR.RH, F: 1 / CAR.RF, E: 1 / CAR.RE };
  Object.keys(gx).forEach(function (k) {
    zigV(par, gx[k], 70, 120, 210, 260);
    svgText(par, gx[k] - 14, 146, k === 'H' ? 'G_{1}' : k === 'F' ? 'G_{2}' : 'G_{3}', 'lbl', 'end');
    svgText(par, gx[k] - 14, 164, k === 'H' ? '2/3 S' : '1/6 S', 'small', 'end');
    gTxt[k] = svgText(par, gx[k] - 14, 244, '', 'lbl ' + LOAD_TEXT[k], 'end');
  });
  symDot(par, 480, 70); symDot(par, 570, 70); symDot(par, 480, 260); symDot(par, 570, 260);
  /** Write the solved divider values and set the dot streams. */
  function update() {
    const i = s.vA / (CAR.RCABLE + RL);
    svgTextSet(v1, 'v_{1} = ' + volts(i * CAR.RCABLE)); svgTextSet(v2, 'v_{2} = ' + volts(i * RL)); svgTextSet(iS, 'one current: i = ' + amps(i));
    const Gt = G.H + G.F + G.E;
    Object.keys(gx).forEach(function (k) { svgTextSet(gTxt[k], amps(s.ic * G[k] / Gt)); });
    flow.set([{ key: 'ser', pts: [[50, 260], [50, 70], [290, 70], [290, 260], [50, 260]], colors: '#3b82f6', i: i }].concat(Object.keys(gx).map(function (k, n) {
      return { key: k, pts: [[390, 260], [390, 70], [gx[k], 70], [gx[k], 260], [390, 260]], colors: DOT_COLOURS[k], i: s.ic * G[k] / Gt, offset: n / 3 };
    })));
    return { i: i, v1: i * CAR.RCABLE, v2: i * RL, iG: { H: s.ic * G.H / Gt, F: s.ic * G.F / Gt, E: s.ic * G.E / Gt } };
  }
  return { update: update, parts: { ser: ser, par: par, flow: flowG } };
}

/* ═══ SLIDES ═══ */
const C3B_SLIDES = [
  /* ─── Slide 1 ─── */
  { title: 'Where KVL comes from: energy around a closed path',
    from: 'Currents are settled. What fixes the voltages, and where does that law come from?',
    waits: { 1: 'c3b_rb' },
    step: 'Write the loop equation term by term from the potential walk.',
    handoff: 'If every loop sums to zero, what does that say about the voltage between two nodes?',
    build: function (st, B) {
      st.viewBox(700, 440);
      const c = carStage(st, C3B.IALT, { arrows: false });
      const s = c.state.sol, pol = st.part(true), stair = st.part(true), walkG = st.part(true);
      polarity(pol, s);
      /* potential at each corner of the walk (V from the chassis) */
      const P = [[70, 270, 0], [70, 218, 0], [70, 182, CAR.EMF], [70, 160, CAR.EMF], [70, 110, s.vA], [70, 60, s.vA], [250, 60, s.vA], [330, 60, s.vB], [400, 60, s.vB], [400, 120, s.vB], [400, 210, 0], [400, 270, 0], [70, 270, 0]];
      const pts = P.map(function (p) { return [p[0], p[1]]; }), cum = polyLengths(pts), L = cum[cum.length - 1];
      const S = C3B.STAIR, sx = function (d) { return S.x0 + (S.x1 - S.x0) * d / L; }, sy = function (v) { return S.y0 - (S.y0 - S.y1) * v / S.vmax; };
      svgEl('line', { x1: S.x0, y1: sy(0), x2: S.x1, y2: sy(0), 'class': 'axis' }, stair);
      svgEl('line', { x1: S.x0, y1: sy(0), x2: S.x0, y2: sy(S.vmax), 'class': 'axis' }, stair);
      svgText(stair, S.x0 - 6, sy(0) + 4, '0 V', 'small', 'end'); svgText(stair, S.x0 - 6, sy(12) + 4, '12 V', 'small', 'end');
      svgText(stair, S.x1, sy(0) + 16, 'distance walked around the loop', 'small', 'end');
      symWire(stair, P.map(function (p, k) { return [sx(cum[k]), sy(p[2])]; }), 'wave w-s');
      /* step labels: [corner index, text, dx, level (V), anchor] placed beside each rise or drop so none overlap */
      const stepLbl = [[2, '+12 (EMF)', -6, CAR.EMF / 2, 'end'], [4, '+0.6 (r_{b})', 6, s.vA + 0.9, 'start'], [7, '−0.6 (cable)', 0, s.vA + 0.9, 'middle'], [10, '−12 (headlamps)', 8, CAR.EMF / 2, 'start']];
      stepLbl.forEach(function (q) { const k = q[0], x = q[4] === 'middle' ? (sx(cum[k]) + sx(cum[k - 1])) / 2 : sx(cum[k]) + q[2]; svgText(stair, x, sy(q[3]), q[1], 'small t-volt', q[4]); });
      const dot = svgEl('circle', { r: 6, fill: '#ea580c', 'class': 'mdot' }, stair);
      const vNow = svgText(stair, S.x1, S.y1 - 4, '', 'lbl t-volt', 'end');
      let walk = null;
      /** Start the walking arrowhead with the potential dot in step. */
      function startWalk() {
        if (walk) walk.stop(); clear(walkG);
        walk = walker(walkG, pts, C3B.WALK_T, 'walk', function (p, d) {
          let k = 1; while (k < cum.length - 1 && cum[k] < d) k++;
          const f = (d - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1), v = P[k - 1][2] + (P[k][2] - P[k - 1][2]) * f;
          dot.setAttribute('cx', sx(d).toFixed(1)); dot.setAttribute('cy', sy(v).toFixed(1));
          svgTextSet(vNow, 'potential: ' + volts(v));
        });
        walk.el.setAttribute('fill', '#ea580c');
      }
      startWalk();
      st.caption('Lumped DC model at I_{alt} = 18 A (battery charging). Polarity marks follow the solved currents. The orange arrowhead walks the loop; the dot below traces the potential.');
      const terms = loopTerms(LOOPS.outerH, s);
      B.steps([
        ['Voltage is energy per unit charge: moving charge ', { m: 'q' }, ' through voltage ', { m: 'v' }, ' exchanges energy ', { m: 'qv' }, '.'],
        ['A charge carried around a closed path returns to the same potential: ', { m: 'W_{loop} = q · Σ_{m} v_{m} = 0' }],
        [{ m: 'Σ_{m=1}^{M} v_{m}(t) = 0' }, ' — Kirchhoff’s voltage law, at every instant; it follows from conservation of energy.'],
        'Sign rule: arrow meets − first (a rise) → −v; meets + first (a drop) → +v.',
        ['For the loop: ', { m: loopSum(terms).replace('~V', '') + ' ✓' }]
      ], { plan: [[1, 0.3], [1, 0.75], [3, 0.5], [2, 0.05], [2, 0.92]] });
      B.item(numberBox({ id: 'c3b_rb', title: 'Your sign (the narration waits for you)', q: 'Walking up through r_{b} (the battery is charging), what term does r_{b} add to the KVL sum, in volts with its sign?', unit: 'V',
        answer: terms[1].v, atol: 0.05, errors: [{ value: -terms[1].v, branch: 's1_p06' }], otherBranch: 's1_other',
        right: 'Right: −0.6 V. Its − end is met first, a rise of 0.6 V.', solution: 'Current runs down through r_{b}, so its top is +. Walking up you meet − first: a rise, −(0.1 Ω)(6 A) = −0.6 V.' }).el);
      B.law(['Kirchhoff’s voltage law: ', { m: 'Σ_{m=1}^{M} v_{m}(t) = 0' }, ' around every closed path.'], { cue: 3, at: 0.6 });
      return {
        cues: { 1: [c.view.parts.bat, c.view.parts.cable, c.view.parts.loads.H], 2: [stair], 3: [stair] },
        beat: function (k) { if (k >= 1) startWalk(); }
      };
    } },

  /* ─── Slide 2 ─── */
  { title: 'Path independence and how many loops you need',
    from: 'If every loop sums to zero, what does that say about the voltage between two nodes?',
    waits: { 0: 'c3b_pred', 1: 'c3b_loops' },
    step: 'Count b − n + 1 for the car and mark four independent loops.',
    handoff: 'Two arrangements appear everywhere: elements in series and in parallel. KCL and KVL give their rules.',
    build: function (st, B) {
      const c = carStage(st, C3B.IALT, { arrows: false });
      const s = c.state.sol, win = st.part(true), race = st.part(true);
      win.parentNode.insertBefore(win, win.parentNode.firstChild);
      const r1 = [[300, 270], [70, 270], [70, 60], [200, 60]], r2 = [[300, 270], [400, 270], [400, 60], [200, 60]];
      /** Potential (V from the chassis) after distance d along a race route. */
      function potAlong(route, d, which) {
        const cum = polyLengths(route), seg = function (k) { return d >= cum[k] ? 1 : d <= cum[k - 1] ? 0 : (d - cum[k - 1]) / (cum[k] - cum[k - 1]); };
        if (which === 1) return seg(2) * s.vA;                                   /* up the battery: EMF and r_b raise it to v_A */
        return seg(2) * s.vB + seg(3) * (s.vA - s.vB);                           /* up the headlamps to v_B, then the cable to v_A */
      }
      const c1 = svgText(race, 12, 22, '', 'lbl bold t-volt', 'start'), c2 = svgText(race, 690, 22, '', 'lbl bold t-volt', 'end');
      let races = [];
      /** Run the two racing arrowheads; both counters stop at v_A. */
      function startRace(dur) {
        races.forEach(function (w) { w.stop(); w.el.remove(); }); races = [];
        [[r1, 1, c1, 'via the battery: '], [r2, 2, c2, 'via headlamps and cable: ']].forEach(function (R) {
          const cum = polyLengths(R[0]), L = cum[cum.length - 1];
          let t = 0;
          const head = svgEl('polygon', { points: '0,-8 15,0 0,8', fill: '#ea580c' }, race);
          const hd = animate(function (dt) {
            t = Math.min(t + dt, dur); const d = L * t / dur, p = polyAt(R[0], cum, d), q = polyAt(R[0], cum, Math.min(L, d + 1));
            if (d >= L) { q.x = p.x - 1; q.y = p.y; }
            head.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') rotate(' + (Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(1) + ')');
            svgTextSet(R[2], R[3] + volts(potAlong(R[0], d, R[1])));
          });
          if (!motionOK()) { t = dur; }
          races.push({ stop: hd.stop, el: head });
        });
      }
      /** Light the windows one at a time, then the outer loop. */
      function lightWindows(dur) {
        clear(win);
        const rects = [[70, 170], [170, 400], [400, 500], [500, 600]].map(function (w) { const r = svgEl('rect', { x: w[0] + 4, y: 64, width: w[1] - w[0] - 8, height: 202, rx: 6, 'class': 'window' }, win); r.setAttribute('opacity', '0'); return r; });
        const outer = svgEl('rect', { x: 62, y: 52, width: 546, height: 226, rx: 10, 'class': 'surface' }, win); outer.setAttribute('opacity', '0');
        tween(dur, function (f) { const n = Math.floor(f * 5); rects.forEach(function (r, k) { r.setAttribute('opacity', k <= n ? '0.55' : '0'); }); outer.setAttribute('opacity', f >= 0.8 ? '1' : '0'); });
      }
      B.item(predictBox({ id: 'c3b_pred', title: 'Predict (the narration waits for you)', q: 'Is v_{A}, measured from the chassis, the same by both routes?', options: ['Yes, the same', 'No, it depends on the route'], correct: 0, branch: { 1: 's2_no' },
        explain: 'You chose yes. Watch the two counters to check.' }));
      B.line(['Battery path: ', { m: 'v_{A} = 12 − (0.1)(' + num(s.ir, 0) + ') = ' + num(CAR.EMF - CAR.RB * s.ir, 1) + '~V' }], { cue: 1, at: 0.3 });
      B.line(['Load path: ', { m: 'v_{A} = ' + num(s.vB, 1) + ' + (0.05)(' + num(s.ic, 0) + ') = ' + num(s.vB + CAR.RCABLE * s.ic, 1) + '~V' }], { cue: 1, at: 0.55 });
      B.law('KVL ⇔ the voltage between two nodes does not depend on the path.', { cue: 1, at: 0.85 });
      B.item(numberBox({ id: 'c3b_loops', title: 'Count (the narration waits for you)', q: 'How many independent loops does the car have?', unit: 'loops', answer: 4,
        errors: [{ value: 3, branch: 's2_l3' }, { value: 7, branch: 's2_l7' }], otherBranch: 's2_lother', right: 'Right: b − n + 1 = 7 − 4 + 1 = 4.', solution: 'b − n + 1 = 7 − 4 + 1 = 4: the four windows.' }).el);
      B.law(['Independent loops ', { m: '= b − n + 1' }, '. Car: ', { m: '7 − 4 + 1 = 4' }, ' (the four windows). Any other loop is a sum of these.'], { cue: 2, at: 0.5 });
      B.line([{ m: 'b = 7 = (n − 1) + (b − n + 1) = 3 + 4' }, ': three KCL and four KVL equations find every branch current.'], { cue: 3 });
      return {
        cues: { 1: [c.view.parts.bat, c.view.parts.loads.H, c.view.parts.cable], 2: [win], 3: [] },
        beat: function (k, info) {
          if (k === 1) startRace(info.dur ? Math.min(C3B.RACE_T, info.dur * 0.8) : C3B.RACE_T);
          if (k === 2) lightWindows(info.dur ? info.dur * 0.9 : C3B.WINDOW_T * 5);
        }
      };
    } },

  /* ─── Slide 3 ─── */
  { title: 'Both dividers, derived',
    from: 'Two arrangements appear everywhere: elements in series and in parallel.',
    step: 'Derive both dividers in three lines each, then check the car’s 8, 2, 2 split.',
    handoff: 'Two voltage dividers side by side make one of the most useful circuits in measurement.',
    build: function (st, B) {
      const gDiv = st.part(true), gCar = st.part(true);
      const d = dividerView(subStage(st, gDiv)), vals = d.update();
      const c = carStage(subStage(st, gCar), C3B.IALT);
      gCar.setAttribute('hidden', '');
      st.caption('Both frames use the car’s own values: v_{s} = v_{A} across the cable and the load group; 12 A into the three loads. Dot spacing ∝ 1/current.');
      B.steps([
        ['KCL: series elements share one current ', { m: 'i' }, '.'],
        ['KVL: ', { m: 'v_{s} = i(R_{1} + ⋯ + R_{N})' }],
        ['Ohm: ', { m: 'v_{k} = iR_{k} ⇒ v_{k} = v_{s} \\frac{R_{k}}{R_{1} + ⋯ + R_{N}}' }]
      ], { plan: [[1, 0.2], [1, 0.45], [1, 0.75]] });
      B.steps([
        ['KVL: parallel elements share one voltage ', { m: 'v' }, '.'],
        ['KCL: ', { m: 'i_{s} = v(G_{1} + ⋯ + G_{N})' }],
        ['Ohm: ', { m: 'i_{k} = vG_{k} ⇒ i_{k} = i_{s} \\frac{G_{k}}{G_{1} + ⋯ + G_{N}}' }]
      ], { plan: [[2, 0.2], [2, 0.45], [2, 0.8]] });
      B.line(['Car loads: ', { m: num(c.state.sol.ic, 0) + '~A' }, ' into ', { m: 'G = \\frac{2}{3}, \\frac{1}{6}, \\frac{1}{6}~S' }, ' gives ', { m: '[hl:' + num(vals.iG.H, 0) + '], [bl:' + num(vals.iG.F, 0) + '], [ecu:' + num(vals.iG.E, 0) + ']~A' }, '.'], { cue: 3 });
      const rI = readout('series i', 'c-ic'), r1 = readout('v_{1}', 'c-volt'), r2 = readout('v_{2}', 'c-volt');
      [rI, r1, r2].forEach(function (r) { st.strip(r); });
      rI.set(amps(vals.i)); r1.set(volts(vals.v1)); r2.set(volts(vals.v2));
      document.querySelectorAll('#strip .rv').forEach(function (e, k) { if (k < 6) e.hidden = true; });   /* the car's own readouts wait for the cut to the car */
      return {
        cues: { 1: [d.parts.ser], 2: [d.parts.par], 3: [] },
        beat: function (k) {
          const car = k >= 3;
          if (car) gCar.removeAttribute('hidden'); else gCar.setAttribute('hidden', '');
          if (car) gDiv.setAttribute('hidden', ''); else gDiv.removeAttribute('hidden');
          if (car) c.view.glow(['B']);
          document.querySelectorAll('#strip .rv').forEach(function (e, j) { e.hidden = car ? j >= 6 : j < 6; });
        }
      };
    } },

  /* ─── Slide 4 ─── */
  { title: 'A strain-gauge Wheatstone bridge',
    from: 'Two voltage dividers side by side make one of the most useful circuits in measurement.',
    waits: { 2: 'c3b_vo' },
    step: 'Drag the strain slider and check the 5 mV result with the divider formula.',
    handoff: 'Every value here is steady. Does KVL still hold when the voltages change all the time?',
    build: function (st, B) {
      const v = bridgeView(st), walkG = st.part(true);
      const strip = bridgeStrip(st, v);
      let walk = null;
      st.caption('Quarter bridge: v_{s} = 10 V, R_{1} = R_{3} = R_{4} = 350 Ω, gauge R_{2} = 350 Ω × (1 + 2ε). Ideal meter (draws no current). The steel bar under the bridge carries the gauge; its bend is exaggerated, not to scale.');
      const s1 = solveBridge(C3B.EPS_SHOW * 1e-6);
      B.line(['Gauge: ', { m: 'R_{2} = R(1 + GF · ε)' }, ', ', { m: 'GF = 2' }, '.'], { cue: 1, at: 0.4 });
      B.line(['Each side is a voltage divider; KVL around the loop a → meter → b gives ', { m: 'v_{o} = v_{a} − v_{b}' }, '.'], { cue: 2, at: 0.3 });
      B.line([{ m: 'v_{o} = v_{s}(\\frac{R_{2}}{R_{1} + R_{2}} − \\frac{R_{4}}{R_{3} + R_{4}})' }, '; ', { m: 'v_{o} = 0 ⇔ R_{1}R_{4} = R_{2}R_{3}' }, ' (balance).'], { cue: 2, at: 0.7 });
      B.item(numberBox({ id: 'c3b_vo', title: 'Solve (the narration waits for you)', q: 'At 1000 µε, what does the meter read, in millivolts?', unit: 'mV', answer: s1.vo * 1e3,
        errors: [{ value: 0.7, branch: 's4_07' }, { value: 4 * s1.approx * 1e3, branch: 's4_20' }, { value: 2 * s1.approx * 1e3, branch: 's4_10' }], otherBranch: 's4_other',
        right: 'Right: about 5 mV (4.995 mV exactly).', solution: 'R_{2} = 350.7 Ω; v_{a} = 10 × 350.7/700.7 = 5.004995 V; v_{b} = 5 V; v_{o} = 4.995 mV.' }).el);
      B.line(['At 1000 µε: ', { m: 'R_{2} = ' + num(s1.R2, 1) + '~Ω' }, ', ', { m: 'v_{a} = ' + num(s1.va, 6) + '~V' }, ', ', { m: 'v_{b} = 5~V' }, ', ', { m: 'v_{o} = ' + num(s1.vo * 1e3, 3) + '~mV' }, '. Small strain: ', { m: 'v_{o} ≈ v_{s} · GF · ε/4' }], { cue: 3, at: 0.3 });
      B.table(['ε (µε)', 'v_{o} exact (mV)', 'v_{s}·GF·ε/4 (mV)'], [0, 500, 1000, 2000].map(function (e) { const b = solveBridge(e * 1e-6); return [num(e, 0), num(b.vo * 1e3, 3), num(b.approx * 1e3, 1)]; }), { cue: 3, at: 0.6 });
      return {
        cues: { 1: [v.parts.bar, v.parts.arms], 2: [v.parts.arms, v.parts.meter], 3: [v.parts.meter, v.parts.box] },
        beat: function (k, info) {
          if (walk) { walk.stop(); walk.el.remove(); walk = null; }
          v.lightSides(null);
          if (k === 1) strip.set(C3B.EPS_SHOW);
          if (k === 2) {
            strip.set(0); v.lightSides('L');
            tween(info.dur ? info.dur * 0.5 : 2, function () {}, function () { if (beat === 2) v.lightSides('R'); });
            walk = walker(walkG, v.walkPath, C3B.WALK_T, 'walk'); walk.el.setAttribute('fill', '#ea580c');
          }
          if (k === 3) tween(info.dur ? info.dur * 0.7 : 3, function (f) { strip.set(Math.round(C3B.EPS_SHOW * f / C3B.EPS_STEP) * C3B.EPS_STEP); });
        }
      };
    } },

  /* ─── Slide 5 ─── */
  { title: 'At every instant',
    from: 'Every value here is steady. Does KVL still hold when the voltages change all the time?',
    waits: { 1: 'c3b_sum' },
    step: 'Pause the cursor anywhere and check the sum by hand.',
    handoff: 'Time to use both laws together.',
    build: function (st, B) {
      const v = rlView(st), cur = rlStrip(st, v);
      const src = rlSource();
      st.caption('v_{R} = 6 sin ωt V and v_{L} = 8 cos ωt V in series; v_{s} = ' + num(src.peak, 0) + ' sin(ωt + ' + num(src.phaseDeg, 2) + '°) V. Readouts to one decimal.');
      B.line(['Peaks: ', { m: '[ic:v_{R}] 6~V, [alt:v_{L}] 8~V, [ir:v_{s}] 10~V' }, '.'], { cue: 1, at: 0.4 });
      B.line([{ m: '6 + 8 ≠ 10' }, ': the peaks occur at different times.'], { cue: 1, at: 0.8 });
      B.item(numberBox({ id: 'c3b_sum', title: 'Check (the narration waits for you)', q: 'Pause the cursor anywhere. Read v_{R} and v_{L} below the drawing; what is v_{R} + v_{L} at that instant?', unit: 'V',
        answer: function () { const w = rlAt(cur.deg() * Math.PI / 180); return Number(w.vR.toFixed(1)) + Number(w.vL.toFixed(1)); }, atol: C3B.GOAL_SUM_ATOL,
        errors: [{ value: RL.VR + RL.VL, branch: 's5_14' }], otherBranch: 's5_other',
        right: 'Right, and it equals the v_{s} readout: KVL at that instant.', solution: 'Add the two readouts with their signs; the result matches v_{s} at the same instant.' }).el);
      B.law(['At every instant: ', { m: '[ir:v_{s}(t)] = [ic:v_{R}(t)] + [alt:v_{L}(t)]' }, '. KVL is about instantaneous voltages, so it holds for time-varying circuits.'], { cue: 2, at: 0.4 });
      B.line(['Phasors later turn this into ', { m: '10 = |6 + j8|' }, '.'], { cue: 2, at: 0.85 });
      return { cues: { 1: [v.parts.waves], 2: [] } };
    } },

  /* ─── Slide 6 ─── */
  { title: 'Your turn',
    from: 'Time to use both laws together.',
    step: 'Solve the Your turn problem, then go on to the exit ticket.',
    handoff: '(to C4) Every element here gives or takes power. Which ones, and does it all balance?',
    build: function (st, B) {
      const c = carStage(st, C3B.IALT);
      const sw = st.part(true), cnt = st.part(true);
      const counter = svgText(cnt, 690, 22, '', 'lbl bold', 'end');
      let closed = true;
      /** Draw the blower switch and update the loop count. */
      function setSwitch(on) {
        closed = on;
        c.state.loads.F = on; c.refresh();
        clear(sw);
        svgEl('rect', { x: 490, y: 70, width: 20, height: 42, fill: '#fff' }, sw);
        symSwitch(sw, 500, 72, 500, 110, on);
        svgText(sw, 486, 94, 'switch', 'small', 'end');
        const b = on ? 7 : 6;
        svgTextSet(counter, 'loops = b − n + 1 = ' + b + ' − 4 + 1 = ' + (b - 3));
        btn.setAttribute('aria-pressed', String(!on)); btn.textContent = on ? 'Blower switch: closed' : 'Blower switch: open';
      }
      const btn = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'false', onclick: function () { setSwitch(!closed); } }, ['Blower switch: closed']);
      st.strip(btn);
      setSwitch(true);
      const G = { H: 1 / CAR.RH, E: 1 / CAR.RE };
      B.item(numberBox({ title: 'Your turn', q: 'The blower is switched off (open). With I_{alt} = 18 A, use b − n + 1 to count the independent loops now. Then, supposing 10 A enters node B, find the current-divider split between the headlamps and the ECU.',
        fields: [{ label: 'loops', unit: '', answer: 3 }, { label: 'i_{H}', unit: 'A', answer: C3B.YT_IN * G.H / (G.H + G.E) }, { label: 'i_{E}', unit: 'A', answer: C3B.YT_IN * G.E / (G.H + G.E) }],
        errors: [{ value: [3, C3B.YT_IN * G.E / (G.H + G.E), C3B.YT_IN * G.H / (G.H + G.E)], branch: 's6_rev' }], otherBranch: 's6_other',
        right: 'Right: 6 − 4 + 1 = 3 loops; i_{H} = 10 × (2/3)/(5/6) = 8 A and i_{E} = 10 × (1/6)/(5/6) = 2 A.', solution: 'b = 6, n = 4: 3 loops. G_{H} = 2/3 S, G_{E} = 1/6 S: i_{H} = 10 × 0.8 = 8 A, i_{E} = 10 × 0.2 = 2 A.' }).el);
      B.line('When you are done, press Next ▶ for the exit ticket.', {});
      return {
        cues: { 1: [c.view.parts.loads.F], 2: [c.view.parts.loads.H, c.view.parts.loads.E] },
        beat: function (k) { if (k === 1) setSwitch(false); c.view.glow(k >= 2 ? ['B'] : []); }
      };
    } }
];

/* ═══ LAB AND EXPERIMENTS ═══ one live model per stage: the car (any loop, a KVL walk and live sum), the bridge, the R–L pair */
const lab = { view: 'car', ialt: C3B.IALT, loads: { H: true, F: true, E: true }, loop: 'outerH', records: [] };
/** Draw the chosen Lab stage; returns hooks for the experiments. */
function labStage(st, B, host) {
  const hooks = {};
  clear(document.getElementById('fig')); clear(document.getElementById('strip'));
  anim.fns = []; syncLoop();
  st.viewBox(700, 320);
  if (lab.view === 'car') {
    let walk = null, walkG = null;
    const sumLine = h('p', { 'class': 'bline' });
    /** Walk the chosen loop and write its live KVL sum. */
    function show(s) {
      lab.ialt = s.ialt;
      const L = LOOPS[lab.loop];
      const terms = loopTerms(L, s).filter(function (t) { return lab.loads[t.id] !== false; });
      clear(sumLine); sumLine.appendChild(rich(L.name + ': ')); sumLine.appendChild(eq(loopSum(terms)));
      hooks.sum = terms.reduce(function (a, t) { return a + t.v; }, 0);
    }
    const c = carStage(st, lab.ialt, { loads: lab.loads, onChange: show });
    walkG = st.part(true);                                 /* above the car so the arrowhead is never hidden */
    const sl = slider({ label: 'I_{alt}', aria: 'Alternator current in amperes', min: CAR.IALT_MIN, max: CAR.IALT_MAX, step: 0.5, value: lab.ialt, show: function (v) { return num(v, 1) + ' A'; }, onInput: function (v) { c.set(v); } });
    st.strip(sl);
    st.strip(h('span', { 'class': 'sw' }, ['H', 'F', 'E'].map(function (k) { return toggle({ label: LOAD_NAMES[k], on: lab.loads[k], onChange: function (on) { lab.loads[k] = on; c.refresh(); pickLoop(lab.loop); } }).el; })));
    const sel = h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Loop to walk' });
    /** Choose a loop to walk (loops through a switched-off load are not available). */
    function pickLoop(key) {
      const L = LOOPS[key], off = L.steps.some(function (s) { return lab.loads[s[0]] === false; });
      if (off) key = 'w2';
      lab.loop = key;
      sel.querySelectorAll('button').forEach(function (b) { const k = b.dataset.loop; b.setAttribute('aria-pressed', String(k === key)); b.disabled = LOOPS[k].steps.some(function (s) { return lab.loads[s[0]] === false; }); });
      if (walk) { walk.stop(); walk.el.remove(); }
      walk = walker(walkG, LOOPS[key].pts, C3B.WALK_T, 'walk'); walk.el.setAttribute('fill', '#ea580c');
      show(c.state.sol);
    }
    Object.keys(LOOPS).forEach(function (k) { const b = h('button', { type: 'button', 'class': 'btn small', onclick: function () { pickLoop(k); } }, [LOOPS[k].name]); b.dataset.loop = k; sel.appendChild(b); });
    host.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Loop to walk (terms: + for a drop, − for a rise)' }), sel, sumLine]));
    pickLoop(lab.loop);
    hooks.ialt = function () { return c.state.ialt; };
  } else if (lab.view === 'bridge') {
    const v = bridgeView(st);
    hooks.strip = bridgeStrip(st, v, function (s) { hooks.b = s; });
    st.caption('Quarter bridge: v_{s} = 10 V, three 350 Ω arms and a gauge of factor 2. The bar under the bridge carries the gauge; its bend is not to scale.');
  } else {
    const v = rlView(st);
    hooks.rl = rlStrip(st, v);
    st.caption('v_{R} = 6 sin ωt V, v_{L} = 8 cos ωt V; readouts to one decimal.');
  }
  return hooks;
}
/** Lab or Experiments board: a stage chooser, then the tab's own boxes. */
function c3bTab(st, B, experiments) {
  const H = B.host();
  H.appendChild(h('h2', {}, [experiments ? 'Experiments' : 'Lab']));
  H.appendChild(h('p', {}, [experiments ? 'Each experiment names the drawing it uses; choose it here. The controls are under the drawing.' : 'Choose a drawing. Every value comes from one solved model; change it with the controls under the drawing.']));
  const choose = h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Drawing' });
  const host = h('div', { 'class': 'col' });
  let hooks = {};
  /** Switch the stage and rebuild the tab's boxes. */
  function go(view) {
    lab.view = view;
    choose.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === view)); });
    clear(host);
    hooks = labStage(st, B, host);
    if (experiments) expBoxes(host, view, function () { return hooks; });
  }
  [['car', 'Car loops'], ['bridge', 'Strain bridge'], ['rl', 'R–L at every instant']].forEach(function (p) { const b = h('button', { type: 'button', 'class': 'btn small', onclick: function () { go(p[0]); } }, [p[1]]); b.dataset.v = p[0]; choose.appendChild(b); });
  H.appendChild(choose); H.appendChild(host);
  go(lab.view);
  return {};
}
/** Experiment boxes for the chosen drawing. */
function expBoxes(host, view, hooks) {
  if (view === 'car') {
    const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
    host.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Experiment 1 (car)' }), h('p', {}, ['Pick any loop. Check its KVL sum is zero at three different alternator settings: set I_{alt}, then record.']),
      h('button', { type: 'button', 'class': 'btn small', onclick: function () {
        const hk = hooks(), I = hk.ialt();
        if (!lab.records.some(function (r) { return Math.abs(r.I - I) < 0.25 && r.loop === lab.loop; })) lab.records.push({ I: I, loop: lab.loop, sum: hk.sum });
        const mine = lab.records.filter(function (r) { return r.loop === lab.loop; });
        clear(fb); fb.className = 'fb' + (mine.length >= 3 ? ' good' : '');
        fb.appendChild(rich(mine.map(function (r) { return 'I_{alt} = ' + num(r.I, 1) + ' A: sum ' + volts(r.sum); }).join('; ') + (mine.length >= 3 ? '. Three settings, every sum zero: KVL holds whatever the currents.' : '. Record ' + (3 - mine.length) + ' more.')));
      } }, ['Record this setting']), fb]));
  } else if (view === 'bridge') {
    const target = C3B.E2_VO, R2 = BRIDGE.R * (target / BRIDGE.VS + 0.5) / (0.5 - target / BRIDGE.VS), exact = (R2 / BRIDGE.R - 1) / BRIDGE.GF * 1e6, approx = 4 * target / (BRIDGE.VS * BRIDGE.GF) * 1e6;
    host.appendChild(numberBox({ title: 'Experiment 2 (bridge)', q: 'Find the strain that gives v_{o} = 2 mV. Compare the exact value with v_{s}·GF·ε/4.', unit: 'µε', answer: exact, tol: 0.01,
      right: 'Right: exactly ' + num(exact, 1) + ' µε; the estimate v_{o} = v_{s}·GF·ε/4 gives ' + num(approx, 0) + ' µε. At small strain the two agree to better than 0.1 %.', wrong: 'Not yet. Drag the strain until v_{o} reads 2.000 mV, then type the strain.' }).el);
  } else {
    host.appendChild(numberBox({ title: 'Experiment 3 (R–L)', q: 'Pause the cursor where v_{R} is at its positive peak. Read v_{L} and v_{s} there and check KVL.', unit: 'V',
      fields: [{ label: 'v_{L}', unit: 'V', answer: 0, atol: 0.3 }, { label: 'v_{s}', unit: 'V', answer: RL.VR, atol: 0.1 }],
      right: 'Right: at ωt = 90°, v_{L} = 0 and v_{s} = v_{R} = 6 V. The source peak (10 V) comes at another instant.', wrong: 'Not yet. Put the cursor at 90° (or 450°), where v_{R} = 6.0 V, and read the other two.' }).el);
  }
}

/* ═══ LECTURE ═══ */
const LECTURE = {
  id: 'C3b', title: 'Kirchhoff’s Voltage Law',
  modelNote: 'Lumped models: the C3a car (DC), a quarter bridge (DC), an R–L pair (sinusoids).',
  start: {
    objectives: ['derive KVL from conservation of energy and write it around any loop with the rise and drop sign rule;',
      'explain why node voltages do not depend on the path, and count the b − n + 1 independent loops;',
      'derive both dividers from KCL, KVL and Ohm’s law, and apply them to a strain-gauge bridge.'],
    misconception: 'the voltage between two points depends on the route you take. (And: series voltages add as peaks.)',
    how: ['Press ▶ Listen for the narration, or Step ▶ to go cue by cue without sound. The cue buttons ①②③ jump to a cue; Show me replays it.',
      'At a question the narration waits for your answer. The Lab and Experiments tabs use the same live models.',
      'The orange arrowhead walks a loop; on slide 1 the dot under the car traces the potential as it goes.'],
    pre: [{ q: 'Why must the voltages around a closed loop add to zero?', where: 'Slide 1.' },
      { q: 'Two 6 V and 8 V sinusoids are in series. Is the total peak always 14 V?', where: 'Slide 5.' },
      { q: 'A circuit has 4 nodes and 7 branches. How many independent loop equations does it give?', where: 'Slide 2.' }],
    model: 'The car from C3a, unchanged: I_{alt} = 18 A, battery charging.',
    handoff: 'Press Next ▶ for slide 1: where KVL comes from.'
  },
  slides: C3B_SLIDES,
  exit: {
    text: 'Four short questions on this lecture’s objectives. They are checked here in the page.',
    handoff: 'The summary comes next, then C4 (power and the passive sign convention).',
    questions: [
      { type: 'num', q: 'A network has 5 nodes and 8 branches. How many independent KVL equations does it give?', unit: 'equations', answer: C3B.X1_B - C3B.X1_N + 1,
        wrong: 'Not yet. Independent loops = b − n + 1. Look again at slide 2.' },
      { type: 'num', q: '3 A divides between 2 Ω and 6 Ω in parallel. Find each current.', fields: [{ label: 'i_{2Ω}', unit: 'A', answer: C3B.X2_I * (1 / 2) / (1 / 2 + 1 / 6) }, { label: 'i_{6Ω}', unit: 'A', answer: C3B.X2_I * (1 / 6) / (1 / 2 + 1 / 6) }],
        errors: [{ value: [C3B.X2_I * (1 / 6) / (1 / 2 + 1 / 6), C3B.X2_I * (1 / 2) / (1 / 2 + 1 / 6)], branch: 'x2_rev' }], wrong: 'Not yet. Current divides in proportion to conductance. Look again at slide 3.' },
      { type: 'num', q: 'A quarter bridge: 5 V excitation, 120 Ω gauge, GF = 2.1, 500 µε. Estimate v_{o}.', unit: 'mV', answer: C3B.X3.vs * C3B.X3.GF * C3B.X3.eps / 4 * 1e3, tol: 0.01,
        errors: [{ value: C3B.X3.vs * C3B.X3.GF * C3B.X3.eps * 1e3, branch: 'x3_525' }, { value: C3B.X3.vs * C3B.X3.GF * C3B.X3.eps / 2 * 1e3, branch: 'x3_263' }], wrong: 'Not yet. v_{o} ≈ v_{s}·GF·ε/4. Look again at slide 4.' },
      { type: 'choice', q: 'Which physical law does KVL follow from?', options: ['Conservation of energy', 'Conservation of charge', 'Ohm’s law'], correct: 0,
        right: 'Right: a charge carried around a closed path gains no net energy.', wrong: 'Not this one. Look again at slide 1: KCL comes from charge; KVL comes from energy.' }
    ]
  },
  summary: {
    text: 'KVL comes from conservation of energy: around any closed path the voltages add to zero, at every instant. So node voltages do not depend on the path; b − n + 1 loops are independent; KCL, KVL and Ohm’s law give both dividers.',
    equations: [
      { label: 'KVL', m: 'Σ_{m=1}^{M} v_{m}(t) = 0', slide: 1 },
      { label: 'Independent loops', m: 'b − n + 1', slide: 2 },
      { label: 'Voltage divider', m: 'v_{k} = v_{s} \\frac{R_{k}}{R_{1} + ⋯ + R_{N}}', slide: 3 },
      { label: 'Current divider', m: 'i_{k} = i_{s} \\frac{G_{k}}{G_{1} + ⋯ + G_{N}}', slide: 3 },
      { label: 'Bridge output', m: 'v_{o} = v_{a} − v_{b} ≈ v_{s} · GF · ε/4', slide: 4 },
      { label: 'At every instant', m: 'v_{s}(t) = v_{R}(t) + v_{L}(t)', slide: 5 }
    ],
    next: 'C4 · Power and the passive sign convention: which elements give or take power, and does it all balance?'
  },
  lab: function (st, B) { return c3bTab(st, B, false); },
  experiments: function (st, B) { return c3bTab(st, B, true); }
};
