/* ═══ LECTURE C3a · KIRCHHOFF'S CURRENT LAW ═══
   Spec: 10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.1.0_slide_spec.md (revision of v3.0.0)
   TOC: CONSTANTS · SHARED PIECES · SLIDE 1 BUILD-UP · SLIDES · LAB · EXPERIMENTS · LECTURE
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
  X4: [0.8, 0.1],            /* A, exit 4: supply lead in, signal lead out (ground lead i_g out) */
  SURF: { x: 364, y: 30, w: 306, h: 256 },   /* px, slide 6 closed surface (spec: from x 364, width 306) */
  SURF_BAT: { x: 12, y: 74, w: 108, h: 220 },/* px, Experiment 3 surface around the battery */
  SURF_DRAW: 1.6,            /* s, time for the surface to draw itself when no clip times it */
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

/* ═══ SLIDE 1 BUILD-UP ═══ KCL built in four stages, one per watch cue (the style of a step-by-step process animation):
   ① current is charge crossing a plane; ② charge in and charge out of a node, tallied; ③ thought experiment: what an
   imbalance would do to a node that has almost no capacitance; ④ the balance at every instant, and the law.
   Currents are illustrative (A, positive along their arrows: branches 1, 2, 5 enter, 3 and 4 leave). */
const NODE_BRANCHES = [
  { name: '1', ang: 180, dir: 'in', el: 'resistor', col: '#2563eb', txt: '#1e40af' },
  { name: '2', ang: 138, dir: 'in', el: 'source', col: '#0d9488', txt: '#0f5f58' },
  { name: '3', ang: 36, dir: 'out', el: 'capacitor', col: '#db2777', txt: '#9d174d' },
  { name: '4', ang: -36, dir: 'out', el: 'transistor', col: '#65a30d', txt: '#3f6212' },
  { name: '5', ang: 222, dir: 'in', el: 'resistor', col: '#ea580c', txt: '#9a3412' }
];
const S1 = {
  N: { x: 208, y: 168 },     /* px, the node */
  R_WIRE: 134, R_EL: 158,    /* px, wire end and element box centre, from the node */
  R_LBL: 84, LBL_OFF: 14,
  LBL_SIDE: 0.3,             /* |x-component| of the label direction above which the label text runs sideways */    /* px, current label: distance along the branch and to its side */
  PLANE_X: 180,              /* px, stage ① counting plane across branch 1 */
  I1_ONLY: 2,                /* A, stage ①: the one current shown */
  I_STEADY: [2, 1.5, 2, 2.5, 1],      /* A, stage ②: in 2 + 1.5 + 1 = 4.5, out 2 + 2.5 = 4.5 */
  I_IMBAL: [2, 1.5, 1.6, 1.9, 1],     /* A, stage ③ (thought experiment): out 3.5, so 1 A more enters than leaves */
  IMBAL_A: 1,                /* A, the imbalance of stage ③ */
  IMBAL_T: 1e-6,             /* s, how long the imbalance lasts in the thought experiment */
  R_SPHERE: 0.01,            /* m, junction modelled as a conducting sphere of radius 1 cm */
  EPS0: 8.854e-12,           /* F/m, permittivity of free space */
  BAR: { x: [474, 580], base: 250, w: 58, pxPerA: 24 },   /* px, stage ②–④ bars of Σ i_in and Σ i_out (24 px per A) */
  PANEL_X: 414,              /* px, left edge of the right-hand panel's text */
  CLOUD_R: [14, 46],         /* px, stage ③ excess-charge cloud radius: start and full */
  DUR: [4, 4, 7, 4],         /* s, stage animation lengths when no clip times them (Step mode) */
  UPDATE: 0.25               /* s between value refreshes */
};
S1.C_NODE = 4 * Math.PI * S1.EPS0 * S1.R_SPHERE;          /* F: C = 4π ε0 r ≈ 1.11 pF */
S1.Q_EXCESS = S1.IMBAL_A * S1.IMBAL_T;                    /* C: 1 A for 1 µs = 1 µC */
S1.V_EXCESS = S1.Q_EXCESS / S1.C_NODE;                    /* V: q/C ≈ 0.90 MV */

/** Branch currents (A, along their arrows) at time t (s) for stage ④: they vary, but i1 + i2 + i5 = i3 + i4 exactly. */
function nodeCurrents(t) {
  const i1 = 2 + 0.6 * Math.sin(1.3 * t), i2 = 1.5 + 0.5 * Math.sin(0.9 * t + 1), i5 = 1 + 0.4 * Math.sin(1.7 * t + 2);
  const i3 = 0.45 * (i1 + i2 + i5) + 0.3 * Math.sin(1.1 * t);
  return [i1, i2, i3, i1 + i2 + i5 - i3, i5];
}
/** Point at radius r and angle a (degrees, counter-clockwise from +x) around the slide-1 node. */
function nodePt(r, a) { const t = a * Math.PI / 180; return [S1.N.x + r * Math.cos(t), S1.N.y - r * Math.sin(t)]; }
/** Σ entering and Σ leaving of a current list (A). */
function inOut(I) {
  let a = 0, b = 0;
  NODE_BRANCHES.forEach(function (br, k) { if (br.dir === 'in') a += I[k]; else b += I[k]; });
  return [a, b];
}
/** Engineering notation for the thought experiment (µC, pF, MV). */
function eng(x, unit) {
  const P = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
  const p = P.find(function (q) { return Math.abs(x) >= q[0] * 0.999; }) || P[P.length - 1];
  return num(x / p[0], 2) + ' ' + p[1] + unit;
}

/** Draw the slide-1 stage; returns its parts and setters. */
function drawBuildUp(st) {
  const N = S1.N, base = st.part(true), flowG = st.part(true), branchG = [], panel = st.part(true), eqG = st.part(true);
  const flow = flowLayer(flowG);
  const labels = [];
  NODE_BRANCHES.forEach(function (b) {
    const g = st.part(true); branchG.push(g);
    symWire(g, [[N.x, N.y], nodePt(S1.R_WIRE, b.ang)]);
    const pe = nodePt(S1.R_EL, b.ang);
    svgEl('rect', { x: pe[0] - 38, y: pe[1] - 12, width: 76, height: 24, rx: 4, 'class': 'box' }, g);
    svgText(g, pe[0], pe[1] + 5, b.el, 'small');
    const perp = b.ang + 90, a1 = nodePt(S1.R_WIRE - 40, b.ang), a2 = nodePt(48, b.ang);
    const off = nodePt(11, perp), dx = off[0] - N.x, dy = off[1] - N.y;
    const from = b.dir === 'in' ? a1 : a2, to = b.dir === 'in' ? a2 : a1;
    symArrow(g, from[0] + dx, from[1] + dy, to[0] + dx, to[1] + dy, 'iarrow');
    /* label on the side away from the arrow, its text running away from the wire */
    const lp = nodePt(S1.R_LBL, b.ang), ux = Math.cos((b.ang - 90) * Math.PI / 180), uy = -Math.sin((b.ang - 90) * Math.PI / 180);
    const anchor = ux > S1.LBL_SIDE ? 'start' : ux < -S1.LBL_SIDE ? 'end' : 'middle';
    const t = svgText(g, lp[0] + S1.LBL_OFF * ux, lp[1] + S1.LBL_OFF * uy + 5 + (uy > 0.3 ? 8 : 0), '', 'lbl bold', anchor);
    t.style.fill = b.txt; labels.push(t);
  });
  const cloud = svgEl('circle', { cx: N.x, cy: N.y, r: 0, 'class': 'cloud' }, base);
  symDot(base, N.x, N.y);
  svgText(base, N.x, N.y - 16, 'node', 'small');
  /* stage ① counting plane */
  const plane = st.part(true);
  svgEl('line', { x1: S1.PLANE_X, y1: N.y - 34, x2: S1.PLANE_X, y2: N.y + 34, 'class': 'plane' }, plane);
  svgText(plane, S1.PLANE_X, N.y - 42, 'counting plane', 'small');
  /* right-hand panel: stage ① counter, stages ②–④ bars */
  const counter = svgEl('g', {}, panel), bars = svgEl('g', {}, panel);
  const cT = [0, 1, 2, 3].map(function (k) { return svgText(counter, S1.PANEL_X + 20, 110 + 30 * k, '', k === 3 ? 'lbl bold' : 'lbl', 'start'); });
  const B = S1.BAR, rects = [], vals = [];
  ['in', 'out'].forEach(function (w, k) {
    rects.push(svgEl('rect', { x: B.x[k], y: B.base, width: B.w, height: 0, 'class': k ? 'barOut' : 'barIn' }, bars));
    vals.push(svgText(bars, B.x[k] + B.w / 2, B.base - 6, '', 'lbl bold'));
    svgTextSet(svgText(bars, B.x[k] + B.w / 2, B.base + 20, '', 'lbl'), 'Σ i_{' + w + '}');
  });
  symWire(bars, [[B.x[0] - 10, B.base], [B.x[1] + B.w + 10, B.base]]);
  const qT = svgText(bars, (B.x[0] + B.x[1] + B.w) / 2, B.base + 46, '', 'lbl', 'middle');
  const warn = [svgText(panel, S1.PANEL_X, 28, '', 'lbl bold warnT', 'start'), svgText(panel, S1.PANEL_X, 50, '', 'lbl warnT', 'start'), svgText(panel, S1.PANEL_X, 72, '', 'lbl warnT', 'start')];
  const eqX = (B.x[0] + B.x[1] + B.w) / 2, stageEq = [svgText(eqG, eqX, 34, '', 'stageEq'), svgText(eqG, eqX, 62, '', 'stageEq')];
  /** Show the currents I (null = branch hidden) on the labels and the dot streams. */
  function setI(I) {
    labels.forEach(function (t, k) { svgTextSet(t, I[k] === null ? '' : 'i_{' + NODE_BRANCHES[k].name + '} = ' + amps(I[k])); });
    flow.set(NODE_BRANCHES.map(function (b, k) {
      const outer = nodePt(S1.R_WIRE, b.ang), inner = nodePt(4, b.ang);
      return { key: b.name, pts: b.dir === 'in' ? [outer, inner] : [inner, outer], colors: b.col, i: I[k] || 0 };
    }));
  }
  /** Bars for Σ in and Σ out (A). */
  function setBars(a, b) {
    [a, b].forEach(function (v, k) { const ht = v * B.pxPerA; rects[k].setAttribute('y', (B.base - ht).toFixed(1)); rects[k].setAttribute('height', ht.toFixed(1)); svgTextSet(vals[k], amps(v)); vals[k].setAttribute('y', (B.base - ht - 6).toFixed(1)); });
  }
  return { base: base, branchG: branchG, plane: plane, panel: panel, counter: counter, cT: cT, bars: bars, qT: qT, warn: warn, cloud: cloud, eqG: eqG, stageEq: stageEq, setI: setI, setBars: setBars };
}

/* ═══ SLIDES ═══ */
const C3A_SLIDES = [
  /* ─── Slide 1 ─── */
  { title: 'Kirchhoff’s current law: what it says and why it holds',
    from: 'This lecture starts from charge: current is the rate at which charge flows.',
    step: 'Write the KCL equation for the five-branch node from the arrows, with the sign rule (entering +, leaving −).',
    handoff: 'Now a circuit that matters: does your car’s battery charge or discharge with the engine running?',
    build: function (st, B) {
      const d = drawBuildUp(st);
      const ro = NODE_BRANCHES.map(function (b) { const r = readout('', ''); r.el.querySelector('.k').appendChild(rich('i_{' + b.name + '}')); st.strip(r); return r; });
      const rs = readout('Σ i (entering +)'), rq = readout('charge on the node');
      st.strip(rs); st.strip(rq);
      /* stage state: k = beat, t = time in the stage (s), Q = charge counted through the plane (C),
         qin/qout = charge in and out of the node since stage ② began (C) */
      const S = { k: 0, t: 0, dur: S1.DUR[0], Q: 0, qin: 0, qout: 0, since: S1.UPDATE };
      /** The branch currents (A) shown in the current stage at stage time t; null = branch not yet in the picture. */
      function currents() {
        if (S.k <= 1) return [S.k ? S1.I1_ONLY : null, null, null, null, null];
        if (S.k === 2) return S1.I_STEADY;
        if (S.k === 3) return S.t < S.dur * 0.72 ? S1.I_IMBAL : S1.I_STEADY;
        return nodeCurrents(S.t);
      }
      /** Advance the stage by dt seconds and refresh the drawing and the readouts. */
      function tick(dt) {
        S.t += dt; S.since += dt;
        const I = currents(), io = inOut(I.map(function (x) { return x || 0; }));
        if (S.k === 1) S.Q += S1.I1_ONLY * dt;
        if (S.k >= 2) { S.qin += io[0] * dt; S.qout += io[1] * dt; }
        if (S.since < S1.UPDATE && dt > 0) return;
        S.since = 0;
        d.setI(I);
        ro.forEach(function (r, k) { r.set(I[k] === null ? '—' : amps(I[k])); });
        rs.set(amps(io[0] - io[1]));
        if (S.k === 1) {
          svgTextSet(d.cT[0], 'time: ' + num(S.t, 1) + ' s');
          svgTextSet(d.cT[1], 'charge through the plane:');
          svgTextSet(d.cT[2], 'Q = ' + num(S.Q, 1) + ' C');
          svgTextSet(d.cT[3], 'i = dQ/dt = ' + amps(S1.I1_ONLY));
        }
        if (S.k >= 2) d.setBars(io[0], io[1]);
        if (S.k === 3) {
          const f = Math.min(1, S.t / (S.dur * 0.72)), back = S.t >= S.dur * 0.72;
          const q = back ? 0 : S1.Q_EXCESS * f;
          d.cloud.setAttribute('r', back ? 0 : (S1.CLOUD_R[0] + (S1.CLOUD_R[1] - S1.CLOUD_R[0]) * f).toFixed(1));
          svgTextSet(d.warn[0], back ? 'Not possible: the excess is driven off.' : 'Thought experiment (slowed down)');
          svgTextSet(d.warn[1], back ? 'The node stays neutral: q_{node} = 0.' : 'after ' + num(f, 2) + ' µs: q = ' + eng(q, 'C'));
          svgTextSet(d.warn[2], back ? '' : 'v = q/C = ' + eng(q / S1.C_NODE, 'V') + ' (C = ' + eng(S1.C_NODE, 'F') + ')');
          rq.set(eng(q, 'C'));
          svgTextSet(d.qT, 'q_{node} = ' + eng(q, 'C'));
        } else {
          rq.set(S.k >= 2 ? '0 C' : '—');
          svgTextSet(d.qT, S.k >= 2 ? 'q_{node} = q_{in} − q_{out} = 0' : '');
        }
      }
      animate(tick);
      st.caption('Schematic, not to scale. A lumped node: an ideal junction with no volume. Dot spacing shows the current; the currents are illustrative. Cue ③ is a thought experiment, slowed down.');
      B.steps([
        ['Current is charge in motion: ', { m: 'i = \\frac{dq}{dt}' }, ' (1 A = 1 C/s).'],
        ['Charge on the node: ', { m: '\\frac{dq_{node}}{dt} = Σ i_{in} − Σ i_{out}' }],
        ['A lumped node has almost no capacitance, about ', { m: 'C ≈ ' + num(S1.C_NODE * 1e12, 2) + '~pF' }, '. 1 µC on it would mean ', { m: 'v = q/C ≈ ' + num(S1.V_EXCESS / 1e6, 2) + '~MV' }, ', so the excess is driven off at once: ', { m: 'q_{node} = 0' }, '.'],
        [{ m: '\\frac{dq_{node}}{dt} = 0 ⇒ Σ i_{in} = Σ i_{out}' }, ', at every instant.'],
        ['For the drawing: ', { m: 'i_{1} + i_{2} − i_{3} − i_{4} + i_{5} = 0' }]
      ], { plan: [[1, 0.45], [2, 0.6], [3, 0.75], [4, 0.35], [4, 0.75]] });
      B.law(['Kirchhoff’s current law: the currents entering any node sum to zero, at every instant: ', { m: 'Σ_{k=1}^{N} i_{k}(t) = 0' }, ' (entering +, leaving −).'], { cue: 4, at: 0.55 });
      B.line('Why it holds: charge is conserved, and a node stores none. It does not matter what the branches contain. If a node’s own capacitance matters, the model draws it as a capacitor branch, and KCL still holds.', { cue: 4, at: 0.85 });
      /** Show what stage k needs (parts appear as the narration reaches them). */
      function show(k) {
        d.branchG.forEach(function (g, j) { g.classList.toggle('ghost', k <= 1 && j !== 0); g.style.display = k === 0 && j !== 0 ? 'none' : ''; });
        d.plane.style.display = k === 1 ? '' : 'none';
        d.counter.style.display = k === 1 ? '' : 'none';
        d.bars.style.display = k >= 2 ? '' : 'none';
        d.warn.forEach(function (w) { svgTextSet(w, ''); });
        d.cloud.setAttribute('r', 0);
        svgTextSet(d.stageEq[0], k >= 4 ? 'Σ i_{in} = Σ i_{out}' : '');
        svgTextSet(d.stageEq[1], k >= 4 ? '⇔  Σ i_{k} = 0' : '');
      }
      return {
        cues: { 1: [d.branchG[0], d.counter], 2: [d.bars], 3: [d.cloud, d.panel], 4: [d.eqG, d.bars] },
        beat: function (k, info) {
          S.k = k; S.t = 0; S.since = S1.UPDATE; S.dur = info && info.dur ? info.dur : S1.DUR[Math.max(0, k - 1)];
          if (k === 1) S.Q = 0;
          if (k === 2) { S.qin = 0; S.qout = 0; }
          if (!st.motionOK() && k === 3) S.t = S.dur * 0.71;   /* motion off: show the thought experiment at its height */
          show(k); tick(0);
        }
      };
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
      B.line(['Unknowns: ', { m: 'b = 7' }, ' branch currents, but only ', { m: 'n − 1 = 3' }, ' KCL equations. KVL supplies the other ', { m: 'b − n + 1 = 4' }, ' once the element laws (Ohm’s law) turn voltages into currents: C3b.'], { cue: 3, at: 0.85 });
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
    objectives: [
      { t: 'define current as the rate of charge flow, i = dq/dt, and tell a reference arrow from the actual direction of flow;', slides: 'slides 1, 5' },
      { t: 'derive Kirchhoff’s current law from conservation of charge and state it in both forms, Σ i_{k} = 0 (entering +) and Σ i_{in} = Σ i_{out};', slides: 'slide 1' },
      { t: 'explain, with q = Cv, why a lumped node stores no charge, and how a model shows a node capacitance that matters;', slides: 'slide 1' },
      { t: 'identify the nodes and branches of a real schematic and count the unknown branch currents;', slides: 'slide 2' },
      { t: 'write KCL at every node with one sign convention and solve it for an unknown current;', slides: 'slide 3' },
      { t: 'show that n nodes give only n − 1 independent KCL equations, choose a reference node, and show that series elements carry one current;', slides: 'slide 4' },
      { t: 'explain why KCL alone cannot solve a circuit: b unknown currents, n − 1 KCL equations, and the rest from KVL and the element laws;', slides: 'slide 4' },
      { t: 'read a negative answer as flow against the reference arrow, and find where a current reverses;', slides: 'slide 5' },
      { t: 'apply KCL to a closed surface (a supernode) to find a current without solving the inside.', slides: 'slide 6' }],
    misconception: 'the battery always supplies the car’s current. (And: a negative answer means I made a mistake.)',
    how: {
      listen: 'Press ▶ Listen for the narration, or Step ▶ to go cue by cue without sound. Each cue ①②③ builds the picture one stage further; the board fills in step with it. Show me replays a cue.',
      wait: 'At a question the narration stops and waits for your answer. A wrong answer gets its own short explanation.',
      dots: 'The dots are moving charge: the closer they are, the larger the current. Pause motion stops them.',
      tabs: 'The Lab and Experiments tabs use the same live model, to explore on your own.'
    },
    pre: [{ q: 'Can charge pile up at a wire junction? Why or why not?', where: 'You will meet this on slide 1.' },
      { q: 'With a car’s engine running, does the battery supply current or take it?', where: 'Slides 2, 3 and 5.' },
      { q: 'A circuit has 4 nodes. How many independent KCL equations does it give?', where: 'Slide 4.' }],
    model: 'Lumped DC model throughout.',
    handoff: 'Press Next ▶ for slide 1: what KCL says and why it holds.'
  },
  slides: C3A_SLIDES,
  exit: {
    text: 'Five short questions on this lecture’s objectives. They are checked here in the page.',
    handoff: 'The summary comes next, then C3b (Kirchhoff’s voltage law).',
    questions: [
      { type: 'num', q: 'Five branches meet at a node: 3 A and 2 A enter, 4 A leaves, 6 A enters, and i_{x} leaves. Find i_{x}.', unit: 'A', answer: 3 + 2 - 4 + 6,
        errors: [{ value: 3 + 2 + 4 + 6, branch: 'x1_15' }, { value: -(3 + 2 - 4 + 6), branch: 'x1_m7' }], wrong: 'Not yet. Entering +, leaving −: 3 + 2 − 4 + 6 − i_{x} = 0. Look again at slide 1.', checks: 'writing KCL at a node with signs (objectives 2, 5)' },
      { type: 'num', q: 'A network has 6 nodes and 9 branches. How many independent KCL equations does it give?', unit: 'equations', answer: C3A.X2_N - 1,
        errors: [{ value: C3A.X2_N, branch: 'x2_6' }, { value: C3A.X2_B - C3A.X2_N + 1, branch: 'x2_4' }], wrong: 'Not yet. n nodes give n − 1 independent KCL equations. Look again at slide 4.', checks: 'counting independent equations (objective 6)' },
      { type: 'choice', q: 'Which physical law does KCL follow from, and which modelling assumption does it need?', options: ['Conservation of charge; nodes store no charge', 'Conservation of energy; wires have no resistance', 'Ohm’s law; currents are steady'], correct: 0,
        right: 'Right: charge is conserved, and a lumped node stores none, so the currents into it sum to zero.', wrong: 'Not this one. Look again at slide 1: the node stores no charge, and charge is conserved.', checks: 'why KCL holds (objectives 2, 3)' },
      { type: 'num', q: 'A closed surface around a circuit board cuts three wires: the supply lead carries 0.8 A in, a signal lead carries 0.1 A out, and the ground lead carries i_{g} out. Find i_{g}.', unit: 'A', answer: C3A.X4[0] - C3A.X4[1],
        wrong: 'Not yet. The net current crossing a closed surface is zero: 0.8 − 0.1 − i_{g} = 0. Look again at slide 6.', checks: 'KCL for a closed surface (objective 9)' },
      { type: 'choice', q: 'You assume i_{y} leaves a node, write KCL and get i_{y} = −3 A. What does that mean?', options: ['3 A enters the node along that branch', 'A sign mistake: the answer must be positive', 'The branch carries no current'], correct: 0,
        right: 'Right: the minus sign says the flow is opposite to the reference arrow.', wrong: 'Not this one. Look again at slide 5: a negative current is a direction, not an error.', checks: 'reading a negative current (objectives 1, 8)' }
    ]
  },
  summary: {
    text: 'KCL comes from conservation of charge at a node that stores none. It holds at every node and around every closed surface; n nodes give n − 1 independent equations; a negative answer is a direction.',
    equations: [
      { label: 'Current', m: 'i = \\frac{dq}{dt}', slide: 1 },
      { label: 'Charge on a node', m: '\\frac{dq_{node}}{dt} = Σ i_{in} − Σ i_{out}', slide: 1 },
      { label: 'KCL', m: 'Σ_{k=1}^{N} i_{k}(t) = 0', slide: 1 },
      { label: 'Equivalent form', m: 'Σ_{in} i = Σ_{out} i', slide: 1 },
      { label: 'Node A of the car', m: '[ir:i_{r}] + [alt:I_{alt}] − [ic:i_{c}] = 0', slide: 3 },
      { label: 'Independent KCL equations', m: 'n − 1', slide: 4 },
      { label: 'Equations still needed (from KVL)', m: 'b − n + 1', slide: 4 },
      { label: 'Closed surface', m: 'Σ_{crossing} i = 0', slide: 6 }
    ],
    next: 'C3b · Kirchhoff’s Voltage Law: what fixes the voltages, and where that law comes from.'
  },
  lab: c3aLab,
  experiments: c3aExperiments
};
