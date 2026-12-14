/* ═══ LECTURE C3a · KIRCHHOFF'S CURRENT LAW ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.2.0_slide_spec.md (Doug's review of
   2026-12-14, briefing 2026-12-14_Main_briefing_ECE2003-C3a_next-version.md).
   TOC: CONSTANTS · SLIDE 1 NODE · SHARED STAGE · SLIDES · LAB · EXPERIMENTS · LECTURE
   Five slides: 1 KCL and why it holds (history, definitions, charge balance, what-if, the law); 2 the circuit; 3 KCL at
   every node and n − 1; 4 signs and closed surfaces; 5 summary and exit ticket. Slides 2–4, the Lab and the
   Experiments use one circuit from the KCL kit (core/kcl_kit.js): 12 V, R1 = 2 Ω, R2 = 3 Ω ∥ (R3 = 4 Ω + R4 = 2 Ω).
   Signs: KCL entering +, leaving −. Every circuit value on screen comes from solveLadder; nothing is typed in by hand. */
/* ═══ CONSTANTS ═══ */
const C3A = {
  X1: [3, 2, 4, 6],          /* A, exit 1: 3 and 2 enter, 4 leaves, 6 enters, i_x leaves */
  X2_N: 6,                   /* exit 2: nodes */
  YT2_I2: 2.5,               /* A, slide 2 Your turn: i2 if it were 2.5 A (i1 stays 3 A) */
  R_STEP: 0.1, R_MIN: 0.5, R_MAX: 10,   /* Ω, Lab resistor sliders */
  V_STEP: 0.5, V_MIN: 0, V_MAX: 24,     /* V, Lab source slider */
  E1_R2: 6,                  /* Ω, Experiment 1: R2 raised to this */
  E2_TOL: 0.005,             /* A, Experiment 2: |i2 − i3| below this counts as equal */
  SURF_DRAW: 1.4             /* s, a closed surface fades in over this time when no clip times it */
};

/* ═══ SLIDE 1 NODE ═══ one node drawn as a stretch of wire with four branches on it: charge enters on branches 1 and 2
   (green dots), leaves on 3 and 4 (orange dots). Five stages, one per watch cue: ① history; ② branch and node;
   ③ the charge balance; ④ a slowed thought experiment (what if charge piled up); ⑤ dq/dt = 0, the law, every instant.
   Currents are illustrative (A, positive along their arrows). */
const NODE_BRANCHES = [
  { name: '1', dir: 'in', el: 'resistor', box: [84, 170], stub: [[122, 170], [170, 170]], flow: [[122, 170], [262, 170]], arrow: [128, 154, 160, 154], lbl: [146, 140, 'middle'] },
  { name: '2', dir: 'in', el: 'source', box: [228, 284], stub: [[228, 272], [228, 170]], flow: [[228, 272], [228, 170], [262, 170]], arrow: [212, 254, 212, 214], lbl: [204, 238, 'end'] },
  { name: '3', dir: 'out', el: 'capacitor', box: [296, 62], stub: [[296, 170], [296, 74]], flow: [[262, 170], [296, 170], [296, 74]], arrow: [312, 132, 312, 92], lbl: [320, 116, 'start'] },
  { name: '4', dir: 'out', el: 'resistor', box: [410, 170], stub: [[350, 170], [372, 170]], flow: [[262, 170], [372, 170]], arrow: [336, 154, 366, 154], lbl: [352, 140, 'middle'] }
];
const S1 = {
  BUS: [[170, 170], [350, 170]],   /* px, the node's own wire between the branches */
  I_STEADY: [2, 1.5, 2.5, 1],      /* A, stage ③: in 2 + 1.5 = 3.5, out 2.5 + 1 = 3.5 */
  I_IMBAL: [2, 1.5, 2, 0.5],       /* A, stage ④ (thought experiment): out 2.5, so 1 A more enters than leaves */
  IMBAL_A: 1,                      /* A, the imbalance of stage ④ */
  IMBAL_T: 1e-6,                   /* s, how long the imbalance lasts in the thought experiment */
  R_SPHERE: 0.01,                  /* m, junction modelled as a conducting sphere of radius 1 cm */
  EPS0: 8.854e-12,                 /* F/m, permittivity of free space */
  BAR: { x: [486, 592], base: 252, w: 58, pxPerA: 28 },   /* px, bars of Σ i_in and Σ i_out (28 px per A) */
  PANEL_X: 440,                    /* px, left edge of the right-hand panel's text */
  CLOUD_R: [12, 40],               /* px, excess-charge cloud radius: start and full */
  CLOUD_AT: [262, 170],            /* px, where the excess charge is drawn */
  KEY: [24, 30],                   /* px, the dot-colour key (top left) */
  DUR: [6, 6, 5, 8, 5],            /* s, stage animation lengths when no clip times them (Step mode) */
  UPDATE: 0.25,                    /* s between value refreshes */
  YEAR_X: [190, 500]               /* px, the 1827 and 1845 marks on the history timeline */
};
S1.C_NODE = 4 * Math.PI * S1.EPS0 * S1.R_SPHERE;          /* F: C = 4π ε0 r ≈ 1.11 pF */
S1.Q_EXCESS = S1.IMBAL_A * S1.IMBAL_T;                    /* C: 1 A for 1 µs = 1 µC */
S1.V_EXCESS = S1.Q_EXCESS / S1.C_NODE;                    /* V: q/C ≈ 0.90 MV */

/** Stage ⑤ currents (A) at time t (s): they vary, but i1 + i2 = i3 + i4 exactly. */
function nodeCurrents(t) {
  const i1 = 2 + 0.6 * Math.sin(1.3 * t), i2 = 1.5 + 0.5 * Math.sin(0.9 * t + 1);
  const i3 = 0.6 * (i1 + i2) + 0.25 * Math.sin(1.1 * t);
  return [i1, i2, i3, i1 + i2 - i3];
}
/** Σ entering and Σ leaving of a current list (A). */
function inOut(I) { return [I[0] + I[1], I[2] + I[3]]; }
/** Engineering notation for the thought experiment (µC, pF, MV). */
function eng(x, unit) {
  const P = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  const p = P.find(function (q) { return Math.abs(x) >= q[0] * 0.999; }) || P[P.length - 1];
  return num(x / p[0], 2) + ' ' + p[1] + unit;
}

/** Draw the slide-1 stage; returns its parts and setters. */
function drawNodeStage(st) {
  const hist = st.part(true), nodeG = st.part(true), glow = st.part(true), flowG = st.part(true), brG = st.part(true), panel = st.part(true), eqG = st.part(true);
  /* ① history timeline */
  symWire(hist, [[80, 160], [620, 160]]);
  const years = [
    { x: S1.YEAR_X[0], y: '1827', who: 'Georg Ohm', what: ['current in a single circuit:', 'V = IR'] },
    { x: S1.YEAR_X[1], y: '1845', who: 'Gustav Kirchhoff, a student at Königsberg', what: ['networks with many branches:', 'the current and voltage laws'] }
  ].map(function (Y, k) {
    const g = svgEl('g', {}, hist);
    svgEl('circle', { cx: Y.x, cy: 160, r: 7, 'class': 'yearDot' }, g);
    svgText(g, Y.x, 136, Y.y, 'yearT');
    svgText(g, Y.x, 196, Y.who, 'lbl bold');
    svgText(g, Y.x, 220, Y.what[0], 'lbl');
    svgText(g, Y.x, 242, Y.what[1], 'lbl');
    /* small sketches: one loop (1827), a network of branches (1845) */
    const sx = Y.x - 40, sy = 52;
    svgEl('rect', { x: sx, y: sy, width: 80, height: 50, rx: 3, 'class': 'sketch' }, g);
    if (k === 1) { symWire(g, [[sx + 27, sy], [sx + 27, sy + 50]], 'sketch'); symWire(g, [[sx + 54, sy], [sx + 54, sy + 50]], 'sketch'); symWire(g, [[sx + 54, sy + 25], [sx + 80, sy + 25]], 'sketch'); }
    return g;
  });
  /* ② the node: one stretch of wire, four branches on it */
  const nodeWires = [S1.BUS].concat(NODE_BRANCHES.map(function (b) { return b.stub; }));
  NODE_BRANCHES.forEach(function (b) {
    symWire(nodeG, b.stub);
    svgEl('rect', { x: b.box[0] - 38, y: b.box[1] - 12, width: 76, height: 24, rx: 4, 'class': 'box' }, nodeG);
    svgText(nodeG, b.box[0], b.box[1] + 5, b.el, 'small');
  });
  symWire(nodeG, S1.BUS);
  [[228, 170], [296, 170]].forEach(function (p) { symDot(nodeG, p[0], p[1]); });
  const nodeNote = svgText(nodeG, 262, 204, 'one node: all of this wire', 'lbl bold nodeNoteT');
  nodeWires.forEach(function (w) { symWire(glow, w, 'nodeGlow'); });
  /* branch arrows and labels (green = entering, orange = leaving) */
  const labels = NODE_BRANCHES.map(function (b) {
    symArrow(brG, b.arrow[0], b.arrow[1], b.arrow[2], b.arrow[3], 'iarrow ' + (b.dir === 'in' ? 'enterA' : 'leaveA'));
    return svgText(brG, b.lbl[0], b.lbl[1], '', 'lbl bold ' + (b.dir === 'in' ? 't-enter' : 't-leave'), b.lbl[2]);
  });
  const cloud = svgEl('circle', { cx: S1.CLOUD_AT[0], cy: S1.CLOUD_AT[1], r: 0, 'class': 'cloud' }, nodeG);
  const flow = flowLayer(flowG);
  /* right-hand panel: bars, thought-experiment text */
  const B = S1.BAR, rects = [], vals = [], bars = svgEl('g', {}, panel);
  ['in', 'out'].forEach(function (w, k) {
    rects.push(svgEl('rect', { x: B.x[k], y: B.base, width: B.w, height: 0, 'class': k ? 'barOut' : 'barIn' }, bars));
    vals.push(svgText(bars, B.x[k] + B.w / 2, B.base - 6, '', 'lbl bold'));
    setSvgText(svgText(bars, B.x[k] + B.w / 2, B.base + 20, '', 'lbl ' + (k ? 't-leave' : 't-enter')), 'Σ i_{' + w + '}');
  });
  symWire(bars, [[B.x[0] - 10, B.base], [B.x[1] + B.w + 10, B.base]]);
  /* key: green dots enter, orange dots leave */
  [[KCL_DOT.enter, 'charge entering the node', 't-enter'], [KCL_DOT.leave, 'charge leaving the node', 't-leave']].forEach(function (k, j) {
    svgEl('circle', { cx: S1.KEY[0], cy: S1.KEY[1] + 24 * j, r: FLOW_DOT_R + 1, fill: k[0] }, bars);
    svgText(bars, S1.KEY[0] + 14, S1.KEY[1] + 24 * j + 5, k[1], 'lbl ' + k[2], 'start');
  });
  const qT = svgText(bars, (B.x[0] + B.x[1] + B.w) / 2, B.base + 46, '', 'lbl');
  const warn = [0, 1, 2].map(function (k) { return svgText(panel, S1.PANEL_X, 28 + 22 * k, '', 'lbl warnT' + (k ? '' : ' bold'), 'start'); });
  const eqX = (B.x[0] + B.x[1] + B.w) / 2, stageEq = [svgText(eqG, eqX, 34, '', 'stageEq'), svgText(eqG, eqX, 62, '', 'stageEq')];
  /** Show the currents I on the labels and the dots (null = no flow). */
  function setI(I) {
    labels.forEach(function (t, k) { setSvgText(t, I ? 'i_{' + NODE_BRANCHES[k].name + '} = ' + fmtA(I[k]) : 'i_{' + NODE_BRANCHES[k].name + '}'); });
    flow.set(I ? NODE_BRANCHES.map(function (b, k) { return { key: b.name, pts: b.flow, colors: b.dir === 'in' ? KCL_DOT.enter : KCL_DOT.leave, i: I[k] }; }) : []);
  }
  /** Bars for Σ in and Σ out (A). */
  function setBars(a, b) {
    [a, b].forEach(function (v, k) { const ht = v * B.pxPerA; rects[k].setAttribute('y', (B.base - ht).toFixed(1)); rects[k].setAttribute('height', ht.toFixed(1)); setSvgText(vals[k], fmtA(v)); vals[k].setAttribute('y', (B.base - ht - 6).toFixed(1)); });
  }
  return { hist: hist, years: years, nodeG: nodeG, glow: glow, nodeNote: nodeNote, brG: brG, panel: panel, bars: bars, qT: qT, warn: warn, cloud: cloud, eqG: eqG, stageEq: stageEq, setI: setI, setBars: setBars };
}

/** Tweens started by one cue, stopped when the next cue starts (so an old animation cannot redraw a later stage). */
function cueTweens() {
  let list = [];
  return { add: function (hd) { list.push(hd); return hd; }, stop: function () { list.forEach(function (hd) { hd.stop(); }); list = []; } };
}
const SUB_DIGITS = { s: 'ₛ', '1': '₁', '2': '₂', '3': '₃', '4': '₄' };
/** Plain-text name of a branch current for button text (Unicode subscript, e.g. i₂). */
function iName(id) { return 'i' + SUB_DIGITS[id]; }

/* ═══ SHARED STAGE ═══ the circuit of slides 2–4, the Lab and the Experiments */
/** Live circuit state shared by the Lab and the Experiments (one model, rule 27). */
const labState = { p: Object.assign({}, LADDER), flips: {}, surf: [] };
/** Branches with the flips in fl applied. */
function branchesWith(fl) { return ladderBranches().map(function (b) { b.flip = !!(fl && fl[b.id]); return b; }); }
/** Strip readouts of the five branch currents (along their arrows as drawn); returns set(branches, iDefault, hide). */
function currentStrip(st) {
  const r = ladderBranches().map(function (b) { const x = readout('', ''); x.el.querySelector('.k').appendChild(rich(b.label)); st.strip(x); return x; });
  return function (brs, I, hide) { brs.forEach(function (b, k) { r[k].set(hide && hide.indexOf(b.id) >= 0 ? '?' : fmtA(branchI(b, I))); }); };
}
/** The circuit on a stage: view, solution and a redraw helper. o = {arrows, values, flips, colourNode, nodes, hide}. */
function circuitStage(st, p) {
  const view = schematicView(st, ladderLayout());
  const sol = solveLadder(p);
  view.setValues(p);
  view.setFlow(sol.i);
  st.caption('Lumped DC model. Dot spacing shows the current (closer dots, larger current). Arrows are the assumed reference directions.');
  return { view: view, sol: sol };
}

/* ═══ SLIDES ═══ */
const C3A_SLIDES = [
  /* ─── Slide 1 ─── */
  { title: 'Kirchhoff’s current law: what it says and why it holds',
    from: 'This lecture starts from charge: current is the rate at which charge flows, i = dq/dt.',
    step: 'Write the KCL equation for the drawing with the sign rule (entering +, leaving −), then put in the numbers.',
    handoff: 'A real circuit, its nodes and branches, and KCL at one node.',
    build: function (st, B) {
      const d = drawNodeStage(st);
      const ro = NODE_BRANCHES.map(function (b) { const r = readout('', ''); r.el.querySelector('.k').appendChild(rich('i_{' + b.name + '}')); st.strip(r); return r; });
      const rs = readout('dq/dt = Σ i_{in} − Σ i_{out}'), rq = readout('charge on the node');
      st.strip(rs); st.strip(rq);
      /* stage state: k = beat, t = time in the stage (s) */
      const S = { k: 0, t: 0, dur: S1.DUR[0], since: S1.UPDATE }, TW = cueTweens();
      /** Currents shown in the current stage at stage time t (null = no flow yet). */
      function currents() {
        if (S.k <= 2) return null;
        if (S.k === 3) return S1.I_STEADY;
        if (S.k === 4) return S.t < S.dur * 0.72 ? S1.I_IMBAL : S1.I_STEADY;
        return nodeCurrents(S.t);
      }
      /** Advance the stage by dt seconds and refresh the drawing and the readouts. */
      function tick(dt) {
        S.t += dt; S.since += dt;
        if (S.since < S1.UPDATE && dt > 0) return;
        S.since = 0;
        const I = currents();
        d.setI(I);
        ro.forEach(function (r, k) { r.set(I ? fmtA(I[k]) : '—'); });
        if (!I) { rs.set('—'); rq.set('—'); return; }
        const io = inOut(I);
        rs.set(fmtA(io[0] - io[1]));
        d.setBars(io[0], io[1]);
        if (S.k === 4) {
          const f = Math.min(1, S.t / (S.dur * 0.72)), back = S.t >= S.dur * 0.72, q = back ? 0 : S1.Q_EXCESS * f;
          d.cloud.setAttribute('r', back ? 0 : (S1.CLOUD_R[0] + (S1.CLOUD_R[1] - S1.CLOUD_R[0]) * f).toFixed(1));
          setSvgText(d.warn[0], back ? 'Not possible: the excess is driven off.' : 'What if? Slowed down:');
          setSvgText(d.warn[1], back ? 'The node stays neutral: q_{node} = 0.' : 'after ' + num(f, 2) + ' µs: q = ' + eng(q, 'C'));
          setSvgText(d.warn[2], back ? '' : 'v = q/C = ' + eng(q / S1.C_NODE, 'V') + ' (C = ' + eng(S1.C_NODE, 'F') + ')');
          rq.set(eng(q, 'C'));
          setSvgText(d.qT, 'q_{node} = ' + eng(q, 'C'));
        } else {
          rq.set('0 C');
          setSvgText(d.qT, S.k === 3 ? 'dq/dt = ' + fmtA(io[0] - io[1]) : 'q_{node} stays 0');
        }
      }
      animate(tick);
      st.caption('Schematic, not to scale. Green dots: charge entering the node; orange dots: charge leaving. The currents are illustrative. Cue ④ is a thought experiment, slowed down.');
      B.steps([
        ['1845: Kirchhoff, a student at Königsberg, extends Ohm’s law (1827) from one circuit to networks with many branches.'],
        ['A ', h('b', {}, ['branch']), ' is a single two-terminal element, such as a resistor or a source. A ', h('b', {}, ['node']), ' is an electrical connection between two or more branches. All the wire that joins them belongs to the same node, and the node stores no charge.'],
        ['Charge balance on the node: ', { m: '\\frac{dq}{dt} = i_{1} + i_{2} − i_{3} − i_{4}' }],
        ['What if it were not zero? The node has almost no capacitance, about ', { m: 'C ≈ ' + num(S1.C_NODE * 1e12, 2) + '~pF' }, ': 1 µC on it would mean ', { m: 'v = q/C ≈ ' + num(S1.V_EXCESS / 1e6, 2) + '~MV' }, '. The excess is driven off at once.'],
        ['The node stores no charge, so ', { m: '\\frac{dq}{dt} = 0 ⇒ i_{1} + i_{2} − i_{3} − i_{4} = 0' }, '. With numbers: ', { m: num(S1.I_STEADY[0], 1) + ' + ' + num(S1.I_STEADY[1], 1) + ' − ' + num(S1.I_STEADY[2], 1) + ' − ' + num(S1.I_STEADY[3], 1) + ' = 0' }, '.']
      ], { plan: [[1, 0.5], [2, 0.3], [3, 0.7], [4, 0.6], [5, 0.45]] });
      B.law(['Kirchhoff’s current law: the currents entering a node sum to zero, at every instant: ', { m: 'Σ_{k=1}^{N} i_{k}(t) = 0' }, ' (entering +, leaving −).'], { cue: 5, at: 0.6 });
      B.line('It holds instant by instant: DC, transients and AC. It rests on the lumped assumption: each node is small enough to store no charge.', { cue: 5, at: 0.85 });
      /** Show what stage k needs. */
      function show(k) {
        d.hist.style.display = k <= 1 ? '' : 'none';
        [d.nodeG, d.brG].forEach(function (g) { g.style.display = k >= 2 ? '' : 'none'; });
        d.glow.style.display = k === 2 ? '' : 'none';
        d.nodeNote.style.display = k === 2 ? '' : 'none';
        d.bars.style.display = k >= 3 ? '' : 'none';
        d.warn.forEach(function (w) { setSvgText(w, ''); });
        d.cloud.setAttribute('r', 0);
        setSvgText(d.stageEq[0], k >= 5 ? 'i_{1} + i_{2} − i_{3} − i_{4} = 0' : '');
        setSvgText(d.stageEq[1], k >= 5 ? 'Σ i_{k} = 0' : '');
        /* cue ①: 1827 appears first, then 1845 */
        d.years.forEach(function (g, j) {
          if (k !== 1 || !st.motionOK()) { g.style.opacity = ''; return; }
          g.style.opacity = 0;
          TW.add(tween(S.dur * (0.3 + 0.3 * j), function (f) { g.style.opacity = Math.max(0, (f - 0.7) / 0.3).toFixed(2); }, function () { g.style.opacity = ''; }));
        });
      }
      return {
        cues: { 1: [d.hist], 2: [d.nodeG], 3: [d.nodeG, d.bars], 4: [d.panel], 5: [d.eqG, d.bars] },
        beat: function (k, info) {
          TW.stop(); S.k = k; S.t = 0; S.since = S1.UPDATE; S.dur = info && info.dur ? info.dur : S1.DUR[Math.max(0, k - 1)];
          if (!st.motionOK() && k === 4) S.t = S.dur * 0.71;   /* motion off: show the thought experiment at its height */
          show(k); tick(0);
        }
      };
    } },

  /* ─── Slide 2 ─── */
  { title: 'A circuit: its nodes, its branches, and KCL at node A',
    from: 'A node is a connection between branches; it stores no charge, so the currents into it sum to zero.',
    step: 'Name the four nodes and the five branches, then write KCL at node A in symbols and in numbers.',
    handoff: 'KCL at every node, with one sign rule, and how many of the equations are independent.',
    build: function (st, B) {
      const c = circuitStage(st, LADDER), v = c.view, I = c.sol.i, brs = branchesWith({});
      const strip = currentStrip(st);
      const kA = kclAt('A', brs, I), TW = cueTweens();
      B.table(['Count', 'Value', 'Which'], [['Nodes', 'n = 4', 'node 1, A, B, reference'], ['Branches', 'b = 5', 'source, R_{1}, R_{2}, R_{3}, R_{4}']], { cue: 2 });
      B.line('Each branch gets an assumed direction (the arrow). Solving the circuit, which also needs the voltage law, gives:', { cue: 4 });
      B.line([{ m: 'i_{s} = i_{1} = ' + num(I['1'], 0) + '~A, i_{2} = ' + num(I['2'], 0) + '~A, i_{3} = i_{4} = ' + num(I['3'], 0) + '~A' }], { cue: 4, at: 0.5 });
      B.line(['KCL at node A, in = out: ', { m: 'i_{1} = i_{2} + i_{3}' }], { cue: 5, at: 0.3 });
      B.law([{ m: num(I['1'], 0) + ' = ' + num(I['2'], 0) + ' + ' + num(I['3'], 0) }, '   (entering +: ', { m: kclSymbols(kA) }, ')'], { cue: 5, at: 0.7 });
      B.item(numberBox({ title: 'Your turn (try it once the cues have played)', q: 'Suppose R_{2} carried ' + num(C3A.YT2_I2, 1) + ' A while i_{1} stayed ' + num(I['1'], 0) + ' A. What would i_{3} be?', unit: 'A', answer: I['1'] - C3A.YT2_I2,
        errors: [{ value: I['1'] + C3A.YT2_I2, msg: 'That adds them. At node A what comes in goes out: i_{1} = i_{2} + i_{3}.' }],
        right: 'Right: i_{3} = 3 − 2.5 = 0.5 A.', solution: 'i_{1} = i_{2} + i_{3}: 3 = 2.5 + i_{3}, so i_{3} = 0.5 A.' }).el);
      /** Draw stage k. */
      function stage(k) {
        v.litNodes([]); v.litBranches([]);
        v.setArrows(brs, I, k >= 4 ? 'values' : '', k === 5 ? 'A' : null);
        v.setFlow(k >= 4 ? I : { s: 0, '1': 0, '2': 0, '3': 0, '4': 0 }, k === 5 ? 'A' : null, brs);
        strip(brs, I, k >= 4 ? null : ['s', '1', '2', '3', '4']);
        Object.keys(v.nodeT).forEach(function (n) { v.nodeT[n].style.display = k >= 2 ? '' : 'none'; });
        if (k === 5) v.litNodes(['A']);
      }
      return {
        cues: { 1: [v.parts.els.s, v.parts.els['1'], v.parts.els['2'], v.parts.els['3'], v.parts.els['4']], 2: [v.parts.glow, v.parts.nodeLbl], 3: [v.parts.els.s, v.parts.els['1'], v.parts.els['2'], v.parts.els['3'], v.parts.els['4']], 4: [v.parts.arrows, v.parts.flow], 5: [v.parts.glow, v.parts.arrows] },
        beat: function (k, info) {
          TW.stop(); stage(k);
          const dur = info && info.dur ? info.dur : 4;
          if (k === 2) { const order = LADDER_NODES; let j = -1; TW.add(tween(dur * 0.8, function (f) { const n = Math.min(order.length - 1, Math.floor(f * order.length)); if (n !== j) { j = n; v.litNodes(order.slice(0, n + 1)); } }, function () { v.litNodes(order); })); }
          if (k === 3) { const order = ['s', '1', '2', '3', '4']; let j = -1; TW.add(tween(dur * 0.8, function (f) { const n = Math.min(order.length - 1, Math.floor(f * order.length)); if (n !== j) { j = n; v.litBranches([order[n]]); } }, function () { v.litBranches(order); })); }
        }
      };
    } },

  /* ─── Slide 3 ─── */
  { title: 'KCL at every node, and how many equations are independent',
    from: 'KCL at node A: 3 = 2 + 1. Now every node, with one sign rule.',
    step: 'Write KCL at all four nodes (entering +), add them, and explain why only three are independent.',
    handoff: 'What a wrong guess of direction does, and KCL around a closed surface.',
    build: function (st, B) {
      const c = circuitStage(st, LADDER), v = c.view, I = c.sol.i, brs = branchesWith({});
      const strip = currentStrip(st);
      strip(brs, I);
      B.law('Sign rule: an arrow pointing into the node counts +, an arrow pointing out counts −.', { cue: 1, at: 0.3 });
      const rows = LADDER_NODES.map(function (n) { const k = kclAt(n, brs, I); return [LADDER_NODE_NAMES[n], eq(kclSymbols(k)), eq(kclNumbers(k, 0))]; });
      const tb = B.table(['Node', 'KCL (entering +)', 'Numbers'], rows, { cue: 2 });
      const sum = kclSumAll(LADDER_NODES, brs, I);
      B.line('Node B: compare the dots in R_{3} and R_{4}.', { cue: 4, at: 0.6 });
      B.line(['Add the four rows. Each current leaves one node and enters another, so it appears once with + and once with −: ', { m: 'i_{s} − i_{s} + i_{1} − i_{1} + i_{2} − i_{2} + i_{3} − i_{3} + i_{4} − i_{4} = ' + num(sum.total, 0) }], { cue: 6, at: 0.3 });
      B.law(['0 = 0: the fourth equation adds nothing new. 4 nodes give 3 independent KCL equations; in general ', { m: 'n − 1' }, '. Drop the reference node.'], { cue: 6, at: 0.7 });
      B.item(numberBox({ title: 'Your turn (try it once the cues have played)', q: 'KCL at the reference node reads −i_{s} + i_{2} + i_{4} = 0. If i_{2} = 2 A and i_{4} = 1 A, what is i_{s}?', unit: 'A', answer: I['2'] + I['4'],
        errors: [{ value: -(I['2'] + I['4']), msg: 'Right size, wrong sign: −i_{s} + 2 + 1 = 0 gives i_{s} = +3 A.' }],
        right: 'Right: i_{s} = 2 + 1 = 3 A, the same as KCL at node 1 says.', solution: '−i_{s} + 2 + 1 = 0, so i_{s} = 3 A.' }).el);
      const order = [null, null, '1', 'A', 'B', '0'];
      /** Light table row k (0-based) and its node; all = every row. */
      function light(k, all) { tb.rows.forEach(function (tr, j) { tr.classList.toggle('lit', all ? true : j === k); }); }
      return {
        cues: { 1: [v.parts.arrows], 2: [v.parts.glow, tb.el], 3: [v.parts.glow, tb.el], 4: [v.parts.glow, v.parts.els['3'], v.parts.els['4']], 5: [v.parts.glow, tb.el], 6: [tb.el] },
        beat: function (k) {
          const n = order[k] || null;
          v.litNodes(k === 6 ? LADDER_NODES : n ? [n] : []);
          v.setArrows(brs, I, 'values', n);
          v.setFlow(I, n, brs);
          tb.rows.forEach(function (tr, j) { tr.classList.toggle('hide', k < j + 2); });
          if (k >= 2 && k <= 5) light(k - 2); else if (k === 6) light(0, true); else light(-1);
        }
      };
    } },

  /* ─── Slide 4 ─── */
  { title: 'Signs and closed surfaces',
    from: 'n nodes give n − 1 independent KCL equations.',
    step: 'Redo KCL at node A with i_{2} drawn up; then write KCL for the surface around nodes A and B.',
    handoff: 'The summary and the exit ticket.',
    build: function (st, B) {
      const c = circuitStage(st, LADDER), v = c.view, I = c.sol.i;
      const up = branchesWith({ '2': true }), brs = branchesWith({});
      const strip = currentStrip(st);
      const kA = kclAt('A', up, I), sf = surfaceAt(['A', 'B'], brs, I), TW = cueTweens();
      B.line(['i_{2} drawn pointing up, on purpose. KCL at node A as usual (entering +): ', { m: kclSymbols(kA) }], { cue: 1, at: 0.6 });
      B.line([{ m: num(I['1'], 0) + ' + i_{2} − ' + num(I['3'], 0) + ' = 0 ⇒ i_{2} = ' + num(branchI(up[2], I), 0) + '~A' }], { cue: 2, at: 0.35 });
      B.law('Keep the arrow and the equation as they are. The minus sign means the current flows the other way: down through R_{2}, as the dots show.', { cue: 2, at: 0.75 });
      B.line(['Closed surface around nodes A and B: ', { m: kclSymbols(sf) }, ', ', { m: kclNumbers(sf, 0) }], { cue: 3, at: 0.45 });
      B.law(['i_{3} stays inside the surface: it leaves A and enters B, so it cancels. ', { m: 'Σ_{crossing} i = 0' }, ': the supernode idea.'], { cue: 3, at: 0.8 });
      B.item(numberBox({ title: 'Your turn (try it once the cues have played)', q: 'Now draw i_{3} pointing up, from B to A, with i_{2} down again. KCL at node A: what is i_{3}?', unit: 'A', answer: -I['3'],
        errors: [{ value: I['3'], msg: 'Right size, wrong sign: with i_{3} pointing into A, i_{1} + i_{3} − i_{2} = 0, so i_{3} = 2 − 3.' }],
        right: 'Right: i_{1} + i_{3} − i_{2} = 0 gives i_{3} = −1 A: 1 A flows from A down to B.', solution: '3 + i_{3} − 2 = 0, so i_{3} = −1 A.' }).el);
      return {
        cues: { 1: [v.parts.arrows, v.parts.els['2']], 2: [v.parts.arrows, v.parts.flow], 3: [v.parts.surf] },
        beat: function (k, info) {
          TW.stop();
          const b = k >= 1 && k <= 2 ? up : brs;
          v.litNodes(k >= 1 && k <= 2 ? ['A'] : []);
          v.setArrows(b, I, k === 1 ? 'symbols' : 'values', k >= 1 && k <= 2 ? 'A' : null);
          v.setFlow(I, null, b);
          strip(b, I, k === 1 ? ['2'] : null);
          v.setSurface(k >= 3 ? ['A', 'B'] : [], brs);
          if (k >= 3) { const g = v.parts.surf; g.style.opacity = 0; TW.add(tween(info && info.dur ? info.dur * 0.3 : C3A.SURF_DRAW, function (f) { g.style.opacity = f.toFixed(2); }, function () { g.style.opacity = ''; })); }
        }
      };
    } }
];

/* ═══ LAB ═══ the circuit live: sliders for v_s and each resistor, arrows the student flips, a closed surface around any
   set of nodes, and KCL at every node as live sums */
/** Lab stage with the sliders; onChange runs after each redraw. Returns {view, refresh, sl}. */
function labCircuit(st, onChange) {
  const view = schematicView(st, ladderLayout());
  st.caption('Lumped DC model. Dot spacing shows the current. Arrows are reference directions: flip them on the board.');
  const sl = {};
  [['VS', 'v_{s}'], ['R1', 'R_{1}'], ['R2', 'R_{2}'], ['R3', 'R_{3}'], ['R4', 'R_{4}']].forEach(function (s) {
    const isV = s[0] === 'VS';
    const x = slider({ label: '', aria: isV ? 'Source voltage in volts' : 'Resistance ' + s[0] + ' in ohms', min: isV ? C3A.V_MIN : C3A.R_MIN, max: isV ? C3A.V_MAX : C3A.R_MAX, step: isV ? C3A.V_STEP : C3A.R_STEP,
      value: labState.p[s[0]], show: function (val) { return num(val, 1) + (isV ? ' V' : ' Ω'); }, onInput: function (val) { labState.p[s[0]] = val; refresh(); } });
    x.el.querySelector('label').appendChild(rich(s[1]));
    x.el.classList.add('labCtl');
    st.strip(x); sl[s[0]] = x;
  });
  /** Solve, redraw and report. */
  function refresh() {
    const sol = solveLadder(labState.p), brs = branchesWith(labState.flips);
    view.setValues(labState.p);
    view.setFlow(sol.i);
    view.setArrows(brs, sol.i, 'values');
    view.setSurface(labState.surf, brs);
    view.litNodes(labState.surf);
    if (onChange) onChange(sol, brs);
  }
  return { view: view, refresh: refresh, sl: sl };
}
/** Lab tab. */
function c3aLab(st, B) {
  const H = B.host();
  H.appendChild(h('h2', {}, ['Lab: KCL in a live circuit']));
  H.appendChild(h('p', {}, ['Change the source and the resistors. Flip any arrow, and put a closed surface around any set of nodes. Every sum below stays at zero.']));
  const kcl = h('div', { 'class': 'box' }, []), surf = h('p', { 'class': 'bline' });
  H.appendChild(kcl);
  H.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Flip an arrow' }), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Flip a reference arrow' }, ladderBranches().map(function (b) {
    const t = toggle({ label: iName(b.id) + ' flipped', on: !!labState.flips[b.id], onChange: function (on) { labState.flips[b.id] = on; L.refresh(); } });
    return t.el;
  }))]));
  H.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Closed surface around' }), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Nodes inside the closed surface' }, LADDER_NODES.map(function (n) {
    const t = toggle({ label: LADDER_NODE_NAMES[n], on: labState.surf.indexOf(n) >= 0, onChange: function (on) { labState.surf = LADDER_NODES.filter(function (m) { return m === n ? on : labState.surf.indexOf(m) >= 0; }); L.refresh(); } });
    return t.el;
  })), surf]));
  /** Write the live KCL sums at every node and over the surface. */
  function sums(sol, brs) {
    clear(kcl); kcl.appendChild(h('h4', { text: 'KCL at every node (entering +)' }));
    LADDER_NODES.forEach(function (n) { const k = kclAt(n, brs, sol.i); kcl.appendChild(h('p', { 'class': 'bline' }, [LADDER_NODE_NAMES[n] + ': ', eq(kclSymbols(k)), ' → ', eq(kclNumbers(k))])); });
    clear(surf);
    if (!labState.surf.length) { surf.appendChild(rich('No surface yet: pick one or more nodes.')); return; }
    const sf = surfaceAt(labState.surf, brs, sol.i);
    if (!sf.terms.length) { surf.appendChild(rich('No branch crosses this surface (it holds every node), so there is nothing to sum.')); return; }
    surf.appendChild(rich('Crossing (entering +): ')); surf.appendChild(eq(kclNumbers(sf)));
    if (sf.inside.length) surf.appendChild(rich('. Inside, cancelling: ' + sf.inside.map(function (b) { return iName(b.id); }).join(', ') + '.'));
  }
  const L = labCircuit(st, sums);
  L.refresh();
  return {};
}

/* ═══ EXPERIMENTS ═══ */
/** A small choice question with feedback: onPick(k) returns [good, text]. */
function expChoice(title, q, options, onPick) {
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  return h('div', { 'class': 'box' }, [h('h4', { text: title }), h('p', {}, [rich(q)]), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Your prediction' }, options.map(function (o, k) {
    return h('button', { type: 'button', 'class': 'btn small', onclick: function () { const r = onPick(k); clear(fb); fb.className = 'fb ' + (r[0] ? 'good' : 'bad'); fb.appendChild(rich(r[1])); } }, [rich(o)]);
  })), fb]);
}
/** Experiments tab (same live model as the Lab). */
function c3aExperiments(st, B) {
  const H = B.host();
  H.appendChild(h('h2', {}, ['Experiments']));
  H.appendChild(h('p', {}, ['Each experiment uses the circuit in the Lab; the controls are under the drawing.']));
  let last = null;
  const e2s = h('p', { 'class': 'goal', 'aria-live': 'polite' }), e2fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  /** Keep the Experiment 2 status line live. */
  function onSol(sol) {
    last = sol;
    e2s.textContent = 'i₂ = ' + fmtA(sol.i['2']) + ', i₃ = ' + fmtA(sol.i['3']) + ', R₃ + R₄ = ' + num(labState.p.R3 + labState.p.R4, 1) + ' Ω';
    /* Experiment 2 asks for R3 and R4 to be changed with R2 at its lecture value (Experiment 1 changes R2 instead) */
    if (Math.abs(sol.i['2'] - sol.i['3']) < C3A.E2_TOL && labState.p.R2 === LADDER.R2) {
      clear(e2fb); e2fb.className = 'fb good';
      e2fb.appendChild(rich('Done: i_{2} = i_{3} when R_{3} + R_{4} = R_{2} = ' + num(labState.p.R2, 1) + ' Ω. Equal resistances in parallel split the current equally.'));
    }
  }
  const L = labCircuit(st, onSol);
  /** Reset the circuit to the lecture's values. */
  function reset() { labState.p = Object.assign({}, LADDER); labState.flips = {}; labState.surf = []; Object.keys(L.sl).forEach(function (k) { L.sl[k].set(labState.p[k], true); }); }
  H.appendChild(expChoice('Experiment 1', 'Raise R_{2} from 3 Ω to 6 Ω. Which currents change?', ['only i_{2}', 'i_{1} and i_{2}', 'all of them'], function (k) {
    reset(); const before = solveLadder(labState.p).i; L.sl.R2.set(C3A.E1_R2);
    const a = last.i, k0 = LADDER_NODES.map(function (n) { return num(kclAt(n, branchesWith({}), a).sum, 1); }).join(', ');
    return [k === 2, 'i_{1}: ' + fmtA(before['1']) + ' → ' + fmtA(a['1']) + ', i_{2}: ' + fmtA(before['2']) + ' → ' + fmtA(a['2']) + ', i_{3} = i_{4}: ' + fmtA(before['3']) + ' → ' + fmtA(a['3']) + '. All of them change, and KCL still holds at every node (sums ' + k0 + ' A).'];
  }));
  H.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Experiment 2' }), h('p', {}, [rich('Use the R_{3} and R_{4} sliders so that i_{2} = i_{3}.')]), e2s,
    h('div', { 'class': 'answerRow' }, [h('button', { type: 'button', 'class': 'btn small', onclick: function () { reset(); L.sl.R3.set(1); L.sl.R4.set(2); } }, ['Show me'])]), e2fb]));
  H.appendChild(expChoice('Experiment 3', 'Flip the arrows of i_{2} and i_{4}. What signs will they show?', ['both negative', 'both positive', 'one of each'], function (k) {
    reset(); labState.flips = { '2': true, '4': true }; L.refresh();
    return [k === 0, 'Both flipped arrows now point up, against the flow, so i_{2} = ' + fmtA(-last.i['2']) + ' and i_{4} = ' + fmtA(-last.i['4']) + '. KCL at every node still sums to 0.'];
  }));
  H.appendChild(expChoice('Experiment 4', 'A closed surface around nodes A, B and the reference. Which currents cross it?', ['i_{s} and i_{1}', 'i_{2}, i_{3} and i_{4}', 'none'], function (k) {
    reset(); labState.surf = ['A', 'B', '0']; L.refresh();
    const sf = surfaceAt(labState.surf, branchesWith({}), last.i);
    return [k === 0, 'Only i_{s} and i_{1} cross: ' + kclNumbers(sf, 0) + '. R_{2}, R_{3} and R_{4} are inside, so their currents cancel.'];
  }));
  L.refresh();
  return {};
}

/* ═══ LECTURE ═══ */
const LECTURE = {
  id: 'C3a', title: 'Kirchhoff’s Current Law',
  modelNote: 'Lumped DC model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω, R4 = 2 Ω.',
  endSlide: true,
  start: {
    objectives: [
      { t: 'define a branch and a node, and find the nodes and branches of a circuit;', slides: 'slides 1, 2' },
      { t: 'derive KCL from conservation of charge, and explain with q = Cv why a node stores no charge;', slides: 'slide 1' },
      { t: 'state where KCL holds: instant by instant (DC, transients, AC), under the lumped assumption;', slides: 'slide 1' },
      { t: 'write KCL at every node with one sign rule (entering +) and use it to find an unknown current;', slides: 'slides 2, 3' },
      { t: 'show that n nodes give n − 1 independent KCL equations, and drop the reference node;', slides: 'slide 3' },
      { t: 'read a negative current as flow against its arrow, keeping the arrow and the equation;', slides: 'slide 4' },
      { t: 'apply KCL to a closed surface around several nodes (the supernode idea).', slides: 'slide 4' }],
    misconception: 'current is used up in a resistor, so less leaves a node than enters it. (And: a negative answer means I made a mistake.)',
    how: {
      listen: 'Press ▶ Listen for the narration, or Step ▶ to go cue by cue without sound. Each cue ①②③ builds the picture one stage further; the board fills in step with it. Show me replays a cue.',
      wait: 'Your turn boxes check your answer here in the page. A wrong answer gets a short explanation.',
      dots: 'The dots are moving charge: the closer they are, the larger the current. Pause motion stops them.',
      tabs: 'The Lab and Experiments tabs use the same live circuit, to explore on your own.'
    },
    pre: [{ q: 'Can charge pile up at a wire junction? Why or why not?', where: 'You will meet this on slide 1.' },
      { q: '3 A flows into a junction on one wire and leaves on two others. One of them carries 2 A. What does the other carry?', where: 'Slide 2.' },
      { q: 'A circuit has 4 nodes. How many independent KCL equations does it give?', where: 'Slide 3.' }],
    model: 'Lumped DC model throughout.',
    handoff: 'Press Next ▶ for slide 1: what KCL says and why it holds.'
  },
  slides: C3A_SLIDES,
  exit: {
    text: 'Exit ticket: four short questions, checked here in the page.',
    questions: [
      { type: 'num', q: 'Five branches meet at a node: 3 A and 2 A enter, 4 A leaves, 6 A enters, and the fifth carries i_{x} out. Find i_{x}.', unit: 'A', answer: C3A.X1[0] + C3A.X1[1] - C3A.X1[2] + C3A.X1[3],
        errors: [{ value: C3A.X1[0] + C3A.X1[1] + C3A.X1[2] + C3A.X1[3], msg: 'That adds all four. The 4 A leaves, so it counts −: 3 + 2 − 4 + 6 − i_{x} = 0.' }, { value: -(C3A.X1[0] + C3A.X1[1] - C3A.X1[2] + C3A.X1[3]), msg: 'Right size, wrong sign: i_{x} leaves, so 3 + 2 − 4 + 6 − i_{x} = 0.' }],
        wrong: 'Not yet. Entering +, leaving −: 3 + 2 − 4 + 6 − i_{x} = 0. Look again at slide 1.' },
      { type: 'num', q: 'A circuit has 6 nodes. How many independent KCL equations does it give?', unit: 'equations', answer: C3A.X2_N - 1,
        errors: [{ value: C3A.X2_N, msg: 'Not 6: the sum of all six equations is 0 = 0, so one of them adds nothing. Look again at slide 3.' }],
        wrong: 'Not yet. n nodes give n − 1 independent KCL equations. Look again at slide 3.' },
      { type: 'choice', q: 'You draw i_{4} pointing up, solve, and get i_{4} = −1 A. Which way does the current in R_{4} flow?', options: ['Down, against the arrow', 'Up, along the arrow', 'A negative answer means a mistake'], correct: 0,
        right: 'Right: the minus sign says the current flows against the arrow, so down.', wrong: 'Not this one. Look again at slide 4: keep the arrow; the minus sign gives the direction.' },
      { type: 'choice', q: 'Which physical law does KCL rest on, and which assumption does it need?', options: ['Conservation of charge; nodes store no charge', 'Conservation of energy; wires have no resistance', 'Ohm’s law; currents are steady'], correct: 0,
        right: 'Right: charge is conserved and a lumped node stores none, so the currents into it sum to zero.', wrong: 'Not this one. Look again at slide 1.' }
    ]
  },
  summary: {
    title: 'Summary',
    points: [
      { t: 'KCL: the currents entering a node sum to zero, at every instant:', m: 'Σ_{k} i_{k}(t) = 0', slide: 1 },
      { t: 'Why: charge is conserved and a node stores none:', m: '\\frac{dq}{dt} = Σ i_{in} − Σ i_{out} = 0', slide: 1 },
      { t: 'n nodes give n − 1 independent KCL equations; drop the reference node.', slide: 3 },
      { t: 'A negative current flows against its arrow; keep the arrow and the equation.', slide: 4 },
      { t: 'KCL holds over any closed surface; currents inside cancel:', m: 'Σ_{crossing} i = 0', slide: 4 }
    ],
    next: 'Next lecture: C3b · Kirchhoff’s Voltage Law.'
  },
  lab: c3aLab,
  experiments: c3aExperiments
};
