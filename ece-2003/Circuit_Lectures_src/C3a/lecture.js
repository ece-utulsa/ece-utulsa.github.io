/* ═══ LECTURE C3a · KIRCHHOFF'S CURRENT LAW ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.0.0_slide_spec.md (approved mockup v3.0.0)
   TOC: CONSTANTS · SHARED PIECES · SLIDE 1 NODE · SLIDES · LAB · EXPERIMENTS · LECTURE
   Signs: KCL entering +, leaving −; i_r positive up through the battery, out of + (discharging). Every car value comes
   from solveCar (circuit core); nothing on screen is typed in by hand (rule 14). */
/* ═══ CONSTANTS ═══ */
const C3A = {
  IALT_RUN: 18,              /* A, engine running (slides 2–4, 6) */
  IALT_OFF: 0,               /* A, engine off (slide 2, second frame) */
  SLIDER_STEP: 0.01,         /* A, alternator slider step (fine enough to reach i_r = 0) */
  GOAL_TOL: 0.05,            /* A, goal mode: |i_r| below this counts as zero (spec slide 5) */
  NEAR12: [11.9, 12.1],      /* A, slider window for the "12 A" wrong answer on slide 5 */
  YT_ALT: 25, YT_LOAD: 14,   /* A, slide 6 Your turn: alternator and load currents */
  X1: [3, 2, 4, 6],          /* A, exit 1: 3 and 2 enter, 4 leaves, 6 enters, i_x leaves */
  X2_N: 6, X2_B: 9,          /* exit 2: nodes and branches */
  SURF: { x: 364, y: 30, w: 306, h: 256 },   /* px, slide 6 closed surface (spec: from x 364, width 306) */
  SURF_BAT: { x: 12, y: 74, w: 108, h: 220 },/* px, Experiment 3 surface around the battery */
  SURF_DRAW: 1.6,            /* s, time for the surface to draw itself when no clip times it */
  NODE1: { x: 350, y: 166, rEl: 128, rIn: 12, rOut: 100 },   /* px, slide 1 node and branch radii */
  NODE1_UPDATE: 0.25,        /* s between slide-1 value refreshes (the values "flicker") */
  CROSS_A: [[364, 60], [364, 270]]   /* px, where the cable and the chassis rail cross the slide-6 surface */
};

/* ═══ SHARED PIECES ═══ */
/** Closed surface (dashed rounded rectangle) that draws itself over dur seconds. */
function drawSurface(parent, r, dur) {
  const p = svgEl('rect', { x: r.x, y: r.y, width: r.w, height: r.h, rx: 18, 'class': 'surface' }, parent);
  const L = 2 * (r.w + r.h);
  p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
  tween(dur, function (f) { p.style.strokeDashoffset = (L * (1 - f)).toFixed(1); }, function () { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
  return p;
}

/** The prediction made on slide 2, in words (or a note that none was made). */
function predictionWords() {
  const k = solved['c3a_pred:pick'];
  return k === 0 ? 'charging' : k === 1 ? 'discharging' : 'no prediction yet';
}

/* ═══ SLIDE 1 NODE ═══ a generic node with five branches; currents vary in time, their sum is zero by construction */
const NODE_BRANCHES = [
  { name: '1', ang: 180, dir: 'in', el: 'resistor', col: '#2563eb', txt: '#1e40af' },
  { name: '2', ang: 122, dir: 'in', el: 'source', col: '#0d9488', txt: '#0f5f58' },
  { name: '3', ang: 58, dir: 'out', el: 'capacitor', col: '#db2777', txt: '#9d174d' },
  { name: '4', ang: -4, dir: 'out', el: 'transistor', col: '#65a30d', txt: '#3f6212' },
  { name: '5', ang: 238, dir: 'in', el: 'resistor', col: '#ea580c', txt: '#9a3412' }
];
/** Branch currents (A, all positive along their arrows) at time t (s): i1 + i2 + i5 = i3 + i4 exactly. */
function nodeCurrents(t) {
  const i1 = 2 + 0.6 * Math.sin(1.3 * t), i2 = 1.5 + 0.5 * Math.sin(0.9 * t + 1), i5 = 1 + 0.4 * Math.sin(1.7 * t + 2);
  const i3 = 0.45 * (i1 + i2 + i5) + 0.3 * Math.sin(1.1 * t);
  return [i1, i2, i3, i1 + i2 + i5 - i3, i5];
}
/** Point at radius r and angle a (degrees, counter-clockwise from +x) around the slide-1 node. */
function nodePt(r, a) { const t = a * Math.PI / 180; return [C3A.NODE1.x + r * Math.cos(t), C3A.NODE1.y - r * Math.sin(t)]; }

/** Draw the five-branch node; returns {parts, update(t)}. */
function drawNode(st) {
  const N = C3A.NODE1, base = st.part(true), flowG = st.part(true), els = st.part(), arrows = st.part(), q = st.part();
  const flow = flowLayer(flowG);
  const vals = [];
  NODE_BRANCHES.forEach(function (b) {
    const pe = nodePt(N.rEl, b.ang);
    symWire(base, [[N.x, N.y], nodePt(N.rEl - 26, b.ang)]);
    svgEl('rect', { x: pe[0] - 38, y: pe[1] - 12, width: 76, height: 24, rx: 4, 'class': 'box' }, els);
    svgText(els, pe[0], pe[1] + 5, b.el, 'small');
    const perp = b.ang + 90, a1 = nodePt(N.rOut - 12, b.ang), a2 = nodePt(N.rIn + 26, b.ang);
    const off = nodePt(11, perp), dx = off[0] - N.x, dy = off[1] - N.y;
    const from = b.dir === 'in' ? a1 : a2, to = b.dir === 'in' ? a2 : a1;
    symArrow(arrows, from[0] + dx, from[1] + dy, to[0] + dx, to[1] + dy, 'iarrow');
    const lp = nodePt(64, b.ang), lo = nodePt(30, perp);
    vals.push(svgText(arrows, lp[0] + lo[0] - N.x, lp[1] + lo[1] - N.y + 5, '', 'lbl bold'));
    vals[vals.length - 1].style.fill = b.txt;
  });
  symDot(base, N.x, N.y);
  svgText(base, N.x + 16, N.y + 30, 'node', 'small', 'start');
  const glow = svgEl('circle', { cx: N.x, cy: N.y, r: 14, 'class': 'glow' }, base);
  const qT = svgText(q, 690, 304, '', 'lbl', 'end');
  /** Refresh labels and dot streams for the currents at time t. */
  function update(t) {
    const I = nodeCurrents(t);
    vals.forEach(function (v, k) { svgTextSet(v, 'i_{' + NODE_BRANCHES[k].name + '} = ' + amps(I[k])); });
    flow.set(NODE_BRANCHES.map(function (b, k) {
      const outer = nodePt(N.rEl - 26, b.ang), inner = nodePt(4, b.ang);
      return { key: b.name, pts: b.dir === 'in' ? [outer, inner] : [inner, outer], colors: b.col, i: I[k] };
    }));
    return I;
  }
  return { base: base, els: els, arrows: arrows, q: q, qT: qT, glow: glow, update: update };
}

/* ═══ SLIDES ═══ */
const C3A_SLIDES = [
  /* ─── Slide 1 ─── */
  { title: 'Where KCL comes from: charge cannot pile up at a node',
    from: 'This lecture starts from charge: current is the rate at which charge flows.',
    step: 'Write the KCL equation for the five-branch node from the arrows, with the sign rule (entering +, leaving −).',
    handoff: 'Now a circuit that matters: does your car’s battery charge or discharge with the engine running?',
    build: function (st, B) {
      const d = drawNode(st);
      const ro = NODE_BRANCHES.map(function (b) { const r = readout('', ''); r.el.querySelector('.k').appendChild(rich('i_{' + b.name + '}')); st.strip(r); return r; });
      const rs = readout('Σ i (entering +)'), rq = readout('charge stored at the node');
      st.strip(rs); st.strip(rq);
      let t = 0, since = C3A.NODE1_UPDATE, q = 0;
      /** Advance the illustrative currents, integrate the node charge and refresh every value. */
      function tick(dt) {
        t += dt; since += dt;
        const I = nodeCurrents(t), sum = I[0] + I[1] - I[2] - I[3] + I[4];
        q += sum * dt;
        if (since < C3A.NODE1_UPDATE && dt > 0) return;
        since = 0;
        d.update(t);
        ro.forEach(function (r, k) { r.set(amps(I[k])); });
        rs.set(amps(sum)); rq.set(num(Math.abs(q) < 1e-9 ? 0 : q, 1) + ' C');
        svgTextSet(d.qT, 'charge stored at the node: ' + num(Math.abs(q) < 1e-9 ? 0 : q, 1) + ' C');
      }
      animate(tick);
      st.caption('A lumped node: an ideal junction with no volume and no capacitance. The currents are illustrative and change with time.');
      B.steps([
        'A lumped node is an ideal junction: no volume, no capacitance, so it stores no charge.',
        { m: '\\frac{dq_{node}}{dt} = Σ_{k} i_{k}   "(entering +)"' },
        [{ m: 'q_{node} "constant" ⇒ Σ_{k=1}^{N} i_{k}(t) = 0' }, ' — Kirchhoff’s current law, at every instant.'],
        ['Equivalent form: ', { m: 'Σ_{in} i = Σ_{out} i' }],
        ['For the drawing: ', { m: 'i_{1} + i_{2} − i_{3} − i_{4} + i_{5} = 0' }]
      ], { plan: [[1, 0.55], [1, 0.75], [2, 0.6], [2, 0.92], [3, 0.3]] });
      B.law(['Kirchhoff’s current law: ', { m: 'Σ_{k=1}^{N} i_{k}(t) = 0' }, ' at every node, at every instant.'], { cue: 2, at: 0.85 });
      B.line('It follows from conservation of charge and holds whatever the branches contain.', { cue: 3, at: 0.5 });
      return { cues: { 1: [d.base, d.arrows], 2: [d.base], 3: [d.q, d.els] } };
    } },

  /* ─── Slide 2 ─── */
  { title: 'A real network: a car’s 12 V system',
    from: 'Does your car’s battery charge or discharge with the engine running?',
    waits: { 2: 'c3a_pred' },
    step: 'Predict charging or discharging, then count the nodes and branches on the drawing.',
    handoff: 'KCL at node A will settle the question.',
    build: function (st, B) {
      const c = carStage(st, C3A.IALT_RUN, { mask: true });
      const cnt = st.part(true);
      const counters = svgText(cnt, 670, 22, '', 'lbl bold', 'end');
      const frame = h('span', { 'class': 'rv' }, ['']);
      const run = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'true', onclick: function () { setEngine(true); } }, ['Engine running']);
      const off = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'false', onclick: function () { setEngine(false); } }, ['Engine off']);
      st.strip(h('span', { 'class': 'sw', role: 'group', 'aria-label': 'Frame' }, [run, off]));
      /** Show the engine-running or engine-off frame. */
      function setEngine(on) {
        run.setAttribute('aria-pressed', String(on)); off.setAttribute('aria-pressed', String(!on));
        c.state.mask = on && !solved.c3a_pred;
        c.set(on ? C3A.IALT_RUN : C3A.IALT_OFF);
        frame.textContent = on ? 'engine running' : 'engine off';
      }
      B.item(predictBox({ id: 'c3a_pred', title: 'Predict (the narration waits for you)', q: 'Engine running: does current flow into the battery or out of it? Tap one.',
        options: ['Into it (charging)', 'Out of it (discharging)'], correct: 0, branch: { 1: 's2_dis' },
        explain: 'You chose charging. Hold that thought: KCL at node A, on the next slide, decides.',
        onPick: function () { c.state.mask = false; c.refresh(); } }));
      B.table(['Count', 'Value', 'Which'], [['Nodes', 'n = 4', 'n_{1}, A, B, chassis'], ['Branches', 'b = 7', 'EMF, r_{b}, alternator, cable, 3 loads'], ['Unknowns', '7', 'branch currents']], { cue: 2 });
      B.item(dotKey(), { cue: 1, at: 0.4 });
      return {
        cues: { 1: [c.view.parts.bat, c.view.parts.alt, c.view.parts.cable, c.view.parts.loads.H, c.view.parts.loads.F, c.view.parts.loads.E], 2: [c.view.parts.bat] },
        beat: function (k, info) {
          c.view.glow([]); svgTextSet(counters, '');
          if (k <= 2) setEngine(true);
          if (k === 2) {
            svgTextSet(counters, 'n = 4 nodes · b = 7 branches');
            const order = ['n1', 'A', 'B', 'g'];
            let j = 0; c.view.glow([order[0]]);
            tween(info.dur ? info.dur * 0.6 : 2.4, function (f) { const n = Math.min(3, Math.floor(f * 4)); if (n !== j) { j = n; c.view.glow([order[n]]); } }, function () { c.view.glow(order); });
          }
          if (k >= 3) { setEngine(false); svgTextSet(counters, 'n = 4 nodes · b = 7 branches'); }
        }
      };
    } },

  /* ─── Slide 3 ─── */
  { title: 'KCL at nodes A and B',
    from: 'KCL at node A will settle the question.',
    waits: { 2: 'c3a_ir' },
    step: 'Write both node equations, then solve for the battery current.',
    handoff: 'Seven unknowns, four nodes. How many KCL equations can we actually use?',
    build: function (st, B) {
      const c = carStage(st, C3A.IALT_RUN, { mask: !solved.c3a_ir });
      const s = c.state.sol;
      B.line(['Assume ', { m: '[ir:i_{r}]' }, ' up, out of + (discharging). Entering +, leaving −.'], { cue: 1 });
      B.line(['A: ', { m: '[ir:i_{r}] + [alt:I_{alt}] − [ic:i_{c}] = 0' }], { cue: 1, at: 0.6 });
      B.line(['B: ', { m: '[ic:i_{c}] − [hl:i_{H}] − [bl:i_{F}] − [ecu:i_{E}] = 0' }], { cue: 2 });
      B.line(['The loads draw ', { m: num(s.iH, 0) + ' + ' + num(s.iF, 0) + ' + ' + num(s.iE, 0) + ' = ' + num(s.ic, 0) + '~A' }, ' (from the solved model, ', { m: 'v_{B} = ' + num(s.vB, 1) + '~V' }, '; node voltages are taught later).'], { cue: 2, at: 0.55 });
      B.item(numberBox({ id: 'c3a_ir', title: 'Solve (the narration waits for you)', q: 'Use KCL at A to find i_{r}, along its arrow.', unit: 'A', answer: s.ir,
        errors: [{ value: -s.ir, branch: 's3_p6' }, { value: s.ialt + s.ic, branch: 's3_30' }, { value: s.ic, branch: 's3_12' }], otherBranch: 's3_other',
        right: 'Right: i_{r} = 12 − 18 = −6 A. Six amperes flow into the + terminal.', solution: 'i_{r} + 18 − 12 = 0, so i_{r} = −6 A.',
        onRight: function () { c.state.mask = false; c.refresh(); } }).el);
      B.line([{ m: '[ir:i_{r}] = ' + num(s.ic, 0) + ' − ' + num(s.ialt, 0) + ' = [ir:' + num(s.ir, 0) + '~A]' }, ' → the battery is charging.'], { cue: 3 });
      B.line('Your prediction on slide 2: ' + predictionWords() + '. KCL says: charging.', { cue: 3, at: 0.6, cls: 'law' });
      return {
        cues: { 1: [c.view.parts.bat, c.view.parts.alt, c.view.parts.cable], 2: [c.view.parts.loads.H, c.view.parts.loads.F, c.view.parts.loads.E, c.view.parts.cable], 3: [c.view.parts.bat] },
        beat: function (k) {
          c.view.glow(k === 1 || k === 3 ? ['A'] : k === 2 ? ['B'] : []);
          if (k >= 3 && c.state.mask) { c.state.mask = false; c.refresh(); }
        }
      };
    } },

  /* ─── Slide 4 ─── */
  { title: 'Four nodes, but only three independent equations',
    from: 'Seven unknowns, four nodes. How many KCL equations can we actually use?',
    step: 'Pick which three equations to keep and show that the fourth is their sum.',
    handoff: 'What does the minus sign on the battery current really tell us?',
    build: function (st, B) {
      const c = carStage(st, C3A.IALT_RUN);
      const rows = [
        ['n_{1}', '[ir:i_{EMF}] − [ir:i_{r}] = 0', 'n1'],
        ['A', '[ir:i_{r}] + [alt:I_{alt}] − [ic:i_{c}] = 0', 'A'],
        ['B', '[ic:i_{c}] − [hl:i_{H}] − [bl:i_{F}] − [ecu:i_{E}] = 0', 'B'],
        ['0', '−[ir:i_{EMF}] − [alt:I_{alt}] + [hl:i_{H}] + [bl:i_{F}] + [ecu:i_{E}] = 0', 'g']
      ];
      const tb = B.table(['Node', 'KCL (entering +)'], rows.map(function (r) { return [r[0], eq(r[1])]; }), { cue: 0 });
      tb.rows.forEach(function (tr) { tr.classList.add('hide'); });
      /** Light table row k (and its node on the drawing). */
      function light(k) { tb.rows.forEach(function (tr, j) { tr.classList.toggle('lit', j === k); if (j <= k) tr.classList.remove('hide'); }); c.view.glow([rows[k][2]]); }
      rows.forEach(function (r, k) { B.item(h('span'), { cue: 1, at: 0.08 + 0.2 * k, onShow: function () { light(k); } }); });
      B.line('Every branch current enters one node and leaves another, so in the sum each appears once with + and once with −:', { cue: 2 });
      const pairs = [['[ir:i_{EMF}]', 'n_{1}', '0'], ['[ir:i_{r}]', 'A', 'n_{1}'], ['[alt:I_{alt}]', 'A', '0'], ['[ic:i_{c}]', 'B', 'A'], ['[hl:i_{H}]', '0', 'B'], ['[bl:i_{F}]', '0', 'B'], ['[ecu:i_{E}]', '0', 'B']];
      B.line(pairs.map(function (p) { return { m: '+' + p[0] + ' − ' + p[0] + '   ' }; }), { cue: 2, at: 0.45 });
      B.law(['Sum of the four rows: ', { m: '0 = 0' }], { cue: 2, at: 0.8 });
      B.law(['n nodes give ', { m: 'n − 1' }, ' independent KCL equations. Drop the reference (chassis).'], { cue: 3, at: 0.3 });
      B.line(['Row ', { m: 'n_{1}' }, ' says ', { m: '[ir:i_{EMF}] = [ir:i_{r}]' }, ': series elements carry one current.'], { cue: 3, at: 0.6 });
      const res = ['n1', 'A', 'B', 'g'].map(function (n, k) { const r = readout('KCL ' + rows[k][0].replace('_{1}', '1')); st.strip(r); return r; });
      res.forEach(function (r, k) { r.set(amps(c.state.sol.kcl[['n1', 'A', 'B', 'g'][k]])); });
      return {
        cues: { 1: [c.view.parts.bat, tb.el], 2: [tb.el], 3: [c.view.parts.chassis] },
        beat: function (k) {
          if (k === 0) { c.view.glow([]); tb.rows.forEach(function (tr) { tr.classList.add('hide'); tr.classList.remove('lit'); }); }
          if (k >= 1) { tb.rows.forEach(function (tr) { tr.classList.remove('hide'); }); }
          if (k === 2) { tb.rows.forEach(function (tr) { tr.classList.add('lit'); }); c.view.glow(['n1', 'A', 'B', 'g']); }
          if (k === 3) { tb.rows.forEach(function (tr, j) { tr.classList.toggle('lit', j < 3); }); c.view.glow(['g']); }
        }
      };
    } },

  /* ─── Slide 5 ─── */
  { title: 'Signs: the battery current changes direction',
    from: 'What does the minus sign on the battery current really tell us?',
    waits: { 1: 'c3a_goal' },
    step: 'Find the alternator current at which the battery current is zero.',
    handoff: 'Can we write KCL around a whole region instead of one node?',
    build: function (st, B) {
      let goal = null, kclLine = null;
      const c = carStage(st, C3A.IALT_RUN, { onChange: function (s) { if (goal) goal.update(); if (kclLine) setKcl(s); } });
      const sl = slider({ label: 'I_alt', aria: 'Alternator current in amperes', min: CAR.IALT_MIN, max: CAR.IALT_MAX, step: C3A.SLIDER_STEP, value: C3A.IALT_RUN,
        show: function (v) { return num(v, 2) + ' A'; }, onInput: function (v) { c.set(v); } });
      sl.el.querySelector('label').textContent = ''; sl.el.querySelector('label').appendChild(rich('I_{alt}'));
      st.strip(sl);
      const zero = carZeroCrossing();
      const T = [0, 6, zero, 18, 30].map(function (I) { const s = solveCar(I); return [I === zero ? '80/7 ≈ ' + num(I, 2) : num(I, 0), amps(s.ir), amps(s.ic), batteryState(s.ir)]; });
      T[2][1] = '0.0 A';
      B.table(['I_{alt} (A)', 'i_{r}', 'i_{c}', 'battery'], T, { cue: 1, at: 0.4 });
      B.line('A negative current means the flow is opposite to the assumed arrow; the equation is unchanged.', { cue: 3 });
      kclLine = B.line('', {});
      /** Write KCL at A with the live values. */
      function setKcl(s) { clear(kclLine); kclLine.appendChild(rich('KCL at A, live: ')); kclLine.appendChild(eq('[ir:' + num(s.ir, 1) + '] + [alt:' + num(s.ialt, 1) + '] − [ic:' + num(s.ic, 1) + '] = ' + num(s.kcl.A, 1) + '~A')); }
      setKcl(c.state.sol);
      goal = goalBox({ id: 'c3a_goal', title: 'Goal (the narration waits for you)', text: 'Make the battery current zero: drag I_{alt} until i_{r} reads 0.',
        test: function () { return Math.abs(c.state.sol.ir) < C3A.GOAL_TOL; },
        status: function () { return 'Battery current now: ' + amps(c.state.sol.ir) + ' (' + batteryState(c.state.sol.ir) + ')'; },
        near: [{ test: function () { return c.state.ialt >= C3A.NEAR12[0] && c.state.ialt <= C3A.NEAR12[1]; }, branch: 's5_12' }], otherBranch: 's5_other',
        right: 'Done: at I_{alt} ≈ 11.43 A (80/7 A) the alternator carries the whole load and i_{r} = 0.',
        show: function () { sl.set(Math.round(zero / C3A.SLIDER_STEP) * C3A.SLIDER_STEP); } });
      B.item(goal.el);
      goal.update();
      B.line('Slide 2 asked whether the battery charges with the engine running. It charges whenever I_{alt} is above 11.43 A, and discharges below it.', { cue: 3, at: 0.6, cls: 'law' });
      return {
        cues: { 1: [c.view.parts.bat, sl.el], 2: [c.view.parts.bat], 3: [c.view.parts.bat] },
        beat: function (k, info) {
          if (k === 1) sl.set(0);
          if (k === 2) { const from = sl.get(); tween(info.dur ? info.dur * 0.85 : 3, function (f) { sl.set(from + (CAR.IALT_MAX - from) * f); }); }
        }
      };
    } },

  /* ─── Slide 6 ─── */
  { title: 'KCL for a closed surface',
    from: 'Can we write KCL around a whole region instead of one node?',
    step: 'Use a closed surface around the battery for the Your turn problem, then go on to the exit ticket.',
    handoff: '(to C3b) Currents are settled. What fixes the voltages, and where does that law come from?',
    build: function (st, B) {
      const c = carStage(st, C3A.IALT_RUN);
      const surf = st.part(true), lab = st.part(true);
      B.line('Add the KCL equations of all the nodes inside a closed surface: the currents inside cancel.', { cue: 1, at: 0.4 });
      B.law('The net current crossing any closed surface is zero.', { cue: 2, at: 0.2 });
      B.line([{ m: '[ic:i_{c}] − i_{return} = 0 ⇒ i_{return} = ' + num(c.state.sol.ic, 0) + '~A' }, '. This is the supernode of nodal analysis.'], { cue: 2, at: 0.6 });
      B.item(numberBox({ title: 'Your turn', q: 'The alternator supplies 25 A and the loads draw 14 A. Draw a surface around the battery and node A; find i_{r} (along its arrow). Does the battery charge?', unit: 'A', answer: C3A.YT_LOAD - C3A.YT_ALT,
        errors: [{ value: C3A.YT_ALT - C3A.YT_LOAD, branch: 's6_yt_p11' }, { value: C3A.YT_ALT + C3A.YT_LOAD, branch: 's6_yt_39' }], otherBranch: 's6_yt_other',
        right: 'Right: i_{r} + 25 − 14 = 0, so i_{r} = −11 A. The battery is charging.', solution: 'Three wires cross that surface: the battery’s chassis wire (i_{r} in), the alternator (25 A in) and the cable (14 A out). i_{r} + 25 − 14 = 0, so i_{r} = −11 A: charging.' }).el);
      B.line('When you are done, press Next ▶ for the exit ticket.', {});
      return {
        cues: { 1: [c.view.parts.loads.H, c.view.parts.loads.F, c.view.parts.loads.E], 2: [c.view.parts.cable, c.view.parts.chassis] },
        beat: function (k, info) {
          clear(surf); clear(lab); c.view.flow.flash([]);
          if (k >= 1) drawSurface(surf, C3A.SURF, k === 1 && info.dur ? info.dur * 0.5 : (k === 1 ? C3A.SURF_DRAW : 0));
          if (k >= 2) {
            c.view.flow.flash(C3A.CROSS_A);
            refArrow(lab, 340, 22, 380, 22, 'a-ic'); svgText(lab, 384, 26, amps(c.state.sol.ic) + ' in', 'lbl t-ic', 'start');
            refArrow(lab, 420, 306, 380, 306, 'a-ic'); svgText(lab, 424, 310, amps(c.state.sol.iLoads) + ' out along the chassis', 'lbl t-ic', 'start');
          }
        }
      };
    } }
];

/* ═══ LAB ═══ the car with the alternator slider and a switch per load; KCL at A and B as live sums (one model, rule 27) */
const labState = { ialt: C3A.IALT_RUN, loads: { H: true, F: true, E: true }, surf: false };
/** Car with the lab controls in the strip; returns the stage handle. */
function labCar(st, B, extra) {
  const c = carStage(st, labState.ialt, { loads: labState.loads, onChange: function (s) { labState.ialt = s.ialt; if (extra) extra(s); } });
  const sl = slider({ label: 'I_alt', aria: 'Alternator current in amperes', min: CAR.IALT_MIN, max: CAR.IALT_MAX, step: C3A.SLIDER_STEP, value: labState.ialt,
    show: function (v) { return num(v, 2) + ' A'; }, onInput: function (v) { c.set(v); } });
  sl.el.querySelector('label').textContent = ''; sl.el.querySelector('label').appendChild(rich('I_{alt}'));
  st.strip(sl);
  st.strip(h('span', { 'class': 'sw' }, ['H', 'F', 'E'].map(function (k) { return toggle({ label: LOAD_NAMES[k], on: labState.loads[k], onChange: function (on) { labState.loads[k] = on; c.refresh(); } }).el; })));
  return { c: c, sl: sl };
}
/** Lab tab. */
function c3aLab(st, B) {
  const H = B.host();
  H.appendChild(h('h2', {}, ['Lab: the car’s 12 V system']));
  H.appendChild(h('p', {}, ['Drag the alternator current and switch the loads on and off. The dots, the readouts and the sums below all come from one solved model.']));
  const live = B.line('', {}), liveB = B.line('', {}), liveV = B.line('', {});
  /** Write the live KCL sums. */
  function sums(s) {
    clear(live); live.appendChild(rich('A: ')); live.appendChild(eq('[ir:i_{r}] + [alt:I_{alt}] − [ic:i_{c}] = [ir:' + num(s.ir, 1) + '] + [alt:' + num(s.ialt, 1) + '] − [ic:' + num(s.ic, 1) + '] = ' + num(s.kcl.A, 1) + '~A'));
    clear(liveB); liveB.appendChild(rich('B: ')); liveB.appendChild(eq('[ic:' + num(s.ic, 1) + '] − [hl:' + num(s.iH, 1) + '] − [bl:' + num(s.iF, 1) + '] − [ecu:' + num(s.iE, 1) + '] = ' + num(s.kcl.B, 1) + '~A'));
    clear(liveV); liveV.appendChild(rich('Battery: ' + batteryState(s.ir) + '. Both sums stay at zero whatever you change.'));
  }
  const L = labCar(st, B, sums);
  sums(L.c.state.sol);
  H.appendChild(dotKey());
  return {};
}

/* ═══ EXPERIMENTS ═══ */
/** Experiments tab (same live model as the Lab). */
function c3aExperiments(st, B) {
  let surfG = null;
  const L = labCar(st, B, function () { if (labState.surf) drawBatSurface(); });
  /** Draw (or clear) the Experiment 3 surface around the battery with its crossing currents. */
  function drawBatSurface() {
    clear(surfG); L.c.view.flow.flash([]);
    if (!labState.surf) return;
    svgEl('rect', { x: C3A.SURF_BAT.x, y: C3A.SURF_BAT.y, width: C3A.SURF_BAT.w, height: C3A.SURF_BAT.h, rx: 14, 'class': 'surface' }, surfG);
    L.c.view.flow.flash([[120, 60], [120, 270]]);
    const s = L.c.state.sol;
    svgText(surfG, 126, 304, 'crossing: ' + amps(s.ir) + ' out at the top, ' + amps(s.ir) + ' in at the bottom', 'lbl t-ir', 'start');
  }
  surfG = st.part(true);
  const H = B.host();
  H.appendChild(h('h2', {}, ['Experiments']));
  H.appendChild(h('p', {}, ['Each experiment uses the car in the Lab. The controls are under the drawing.']));
  const e1 = numberBox({ title: 'Experiment 1', q: 'Find the alternator current that makes the battery current zero.', unit: 'A', answer: carZeroCrossing(), tol: 0.005,
    right: 'Right: 80/7 ≈ 11.43 A. The alternator then carries the whole load.', wrong: 'Not yet. Drag I_{alt} until i_{r} reads 0.0 A, then type that value.' });
  H.appendChild(e1.el);
  const pick = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const e2 = h('div', { 'class': 'box' }, [h('h4', { text: 'Experiment 2' }), h('p', {}, ['Headlamps off at I_{alt} = 18 A. Predict the sign of i_{r}, then check.']),
    h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Your prediction' }, ['positive (discharging)', 'negative (charging)'].map(function (t, k) {
      return h('button', { type: 'button', 'class': 'btn small', onclick: function () {
        labState.loads.H = false; L.sl.set(C3A.IALT_RUN);
        const s = L.c.state.sol;
        clear(pick); pick.className = 'fb ' + ((s.ir < 0) === (k === 1) ? 'good' : 'bad');
        pick.appendChild(rich('The model gives i_{r} = ' + amps(s.ir) + ': ' + batteryState(s.ir) + '. With the headlamps off the loads draw only ' + amps(s.iLoads) + ', so more of the alternator’s 18 A goes into the battery.'));
        L.c.refresh(); stageToggles();
      } }, [t]);
    })), pick]);
  H.appendChild(e2);
  const surfBtn = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': String(labState.surf), onclick: function () { labState.surf = !labState.surf; surfBtn.setAttribute('aria-pressed', String(labState.surf)); drawBatSurface(); } }, ['Surface around the battery']);
  H.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Experiment 3' }), h('p', {}, ['Draw the closed surface around the battery and check that the current going in equals the current coming out, at any alternator setting.']), surfBtn]));
  /** Re-sync the load toggles in the strip after an experiment changed them. */
  function stageToggles() { document.querySelectorAll('#strip .sw .btn').forEach(function (b, j) { const k = ['H', 'F', 'E'][j]; b.setAttribute('aria-pressed', String(labState.loads[k])); b.textContent = LOAD_NAMES[k] + (labState.loads[k] ? ': on' : ': off'); }); }
  drawBatSurface();
  return {};
}

/* ═══ LECTURE ═══ */
const LECTURE = {
  id: 'C3a', title: 'Kirchhoff’s Current Law',
  modelNote: 'Lumped DC model; alternator as a current source; battery 12 V EMF with 0.1 Ω internal resistance.',
  start: {
    objectives: ['derive Kirchhoff’s current law from conservation of charge;',
      'write KCL at any node or closed surface of a real network with consistent signs, and count the n − 1 independent equations;',
      'read a negative current as a direction, not an error.'],
    misconception: 'the battery always supplies the car’s current. (And: a negative answer means I made a mistake.)',
    how: ['Press ▶ Listen for the narration, or Step ▶ to go cue by cue without sound. The cue buttons ①②③ jump to a cue; Show me replays it.',
      'At a question the narration waits for your answer. The Lab and Experiments tabs use the same live model.',
      'The dots move with the current: the closer they are, the larger the current. Pause motion stops them.'],
    pre: [{ q: 'Can charge pile up at a wire junction? Why or why not?', where: 'You will meet this on slide 1.' },
      { q: 'With a car’s engine running, does the battery supply current or take it?', where: 'Slides 2, 3 and 5.' },
      { q: 'A circuit has 4 nodes. How many independent KCL equations does it give?', where: 'Slide 4.' }],
    model: 'Lumped DC model throughout.',
    handoff: 'Press Next ▶ for slide 1: where KCL comes from.'
  },
  slides: C3A_SLIDES,
  exit: {
    text: 'Three short questions on this lecture’s objectives. They are checked here in the page.',
    handoff: 'The summary comes next, then C3b (Kirchhoff’s voltage law).',
    questions: [
      { type: 'num', q: 'Five branches meet at a node: 3 A and 2 A enter, 4 A leaves, 6 A enters, and i_{x} leaves. Find i_{x}.', unit: 'A', answer: 3 + 2 - 4 + 6,
        errors: [{ value: 3 + 2 + 4 + 6, branch: 'x1_15' }, { value: -(3 + 2 - 4 + 6), branch: 'x1_m7' }], wrong: 'Not yet. Entering +, leaving −: 3 + 2 − 4 + 6 − i_{x} = 0. Look again at slide 1.' },
      { type: 'num', q: 'A network has 6 nodes and 9 branches. How many independent KCL equations does it give?', unit: 'equations', answer: C3A.X2_N - 1,
        errors: [{ value: C3A.X2_N, branch: 'x2_6' }, { value: C3A.X2_B - C3A.X2_N + 1, branch: 'x2_4' }], wrong: 'Not yet. n nodes give n − 1 independent KCL equations. Look again at slide 4.' },
      { type: 'choice', q: 'Which physical law does KCL follow from, and which modelling assumption does it need?', options: ['Conservation of charge; nodes store no charge', 'Conservation of energy; wires have no resistance', 'Ohm’s law; currents are steady'], correct: 0,
        right: 'Right: charge is conserved, and a lumped node stores none, so the currents into it sum to zero.', wrong: 'Not this one. Look again at slide 1: the node stores no charge, and charge is conserved.' }
    ]
  },
  summary: {
    text: 'KCL comes from conservation of charge at a node that stores none. It holds at every node and around every closed surface; n nodes give n − 1 independent equations; a negative answer is a direction.',
    equations: [
      { label: 'KCL', m: 'Σ_{k=1}^{N} i_{k}(t) = 0', slide: 1 },
      { label: 'Equivalent form', m: 'Σ_{in} i = Σ_{out} i', slide: 1 },
      { label: 'Node A of the car', m: '[ir:i_{r}] + [alt:I_{alt}] − [ic:i_{c}] = 0', slide: 3 },
      { label: 'Independent KCL equations', m: 'n − 1', slide: 4 },
      { label: 'Closed surface', m: 'Σ_{crossing} i = 0', slide: 6 }
    ],
    next: 'C3b · Kirchhoff’s Voltage Law: what fixes the voltages, and where that law comes from.'
  },
  lab: c3aLab,
  experiments: c3aExperiments
};
