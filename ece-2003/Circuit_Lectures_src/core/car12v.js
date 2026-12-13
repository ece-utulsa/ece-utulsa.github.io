/* ═══ CAR 12 V MODULE ═══
   ECE 2003 Circuit Analysis Lectures — the car's 12 V system shared by C3a (KCL) and C3b (KVL): netlist, solve through
   the circuit core, schematic, node glows, current tags, charge-flow dots and closed surfaces.
   TOC: CONSTANTS · MODEL · FORMAT · GEOMETRY · DRAWING · FLOW · SURFACES · WALKER
   Netlist (single source of truth, circuits rule 14): EMF 0 → n1 12 V; r_b n1 → A 0.1 Ω; alternator current source
   0 → A (I_alt, 0–30 A); cable A → B 0.05 Ω; headlamps, blower, ECU B → 0 (1.5, 6, 6 Ω). Reference: chassis (node 0).
   Signs: i_r is positive flowing up through the battery, out of its + terminal (discharging); load currents positive
   downward through the loads; i_c positive from A to B. Units: V, A, Ω.
*/
/* ═══ CONSTANTS ═══ */
const CAR_VERSION = '1.0.0';
const CAR = {
  EMF: 12,          /* battery EMF, V */
  RB: 0.1,          /* battery internal resistance, Ω */
  RC: 0.05,         /* cable resistance, Ω */
  RH: 1.5,          /* headlamps, Ω */
  RF: 6,            /* blower, Ω */
  RE: 6,            /* ECU, Ω */
  IALT: 18,         /* default alternator current, A (engine running) */
  IALT_MAX: 30,     /* alternator slider range 0 to 30 A */
  IALT_STEP: 0.1    /* slider step, A */
};
const FLOW_SPEED = 50;        /* charge-dot speed along a wire, px/s (constant; density carries the current) */
const FLOW_K = 150;           /* dot spacing = FLOW_K / |I| px, so dot density ∝ current (A) */
const FLOW_MIN_I = 0.05;      /* below this current (A) a stream shows no dots */
const DOT_R = 4;              /* charge-dot radius, px */
const GLOW_HZ = 0.8;          /* node-glow pulse rate, Hz (well under the 2 Hz flashing limit) */
const ZERO_SHOW = 0.05;       /* |x| below this shows as 0.0 at one decimal */

/* ═══ MODEL ═══ */
/** The car netlist for alternator current ialt (A); on = {H, F, E} load switches (missing = on). */
function carNet(ialt, on) {
  on = on || {};
  const els = [
    { id: 'EMF', type: 'V', a: 'n1', b: '0', value: CAR.EMF },
    { id: 'rb', type: 'R', a: 'n1', b: 'A', value: CAR.RB },
    { id: 'alt', type: 'I', a: '0', b: 'A', value: ialt },
    { id: 'cable', type: 'R', a: 'A', b: 'B', value: CAR.RC }
  ];
  if (on.H !== false) els.push({ id: 'H', type: 'R', a: 'B', b: '0', value: CAR.RH });
  if (on.F !== false) els.push({ id: 'F', type: 'R', a: 'B', b: '0', value: CAR.RF });
  if (on.E !== false) els.push({ id: 'E', type: 'R', a: 'B', b: '0', value: CAR.RE });
  if (els.length === 4) els.push({ id: 'Hoff', type: 'OPEN', a: 'B', b: '0' });   /* every load off: B still exists */
  return { elements: els };
}

/** Solve the car: node voltages (V) and branch currents (A), with n nodes and b branches of the drawn network. */
function carSolve(ialt, on) {
  on = on || {};
  const r = solveDC(carNet(ialt, on));
  const cur = function (id) { return (on[id] === false) ? 0 : r.i(id); };
  const loads = ['H', 'F', 'E'].filter(function (k) { return on[k] !== false; }).length;
  return { ialt: ialt, vA: r.V('A'), vB: r.V('B'), vn1: r.V('n1'), ir: r.i('rb'), ic: r.i('cable'),
    iH: cur('H'), iF: cur('F'), iE: cur('E'), iEMF: r.i('EMF'), n: 4, b: 4 + loads };
}

/* ═══ FORMAT ═══ */
/** One decimal with a true minus sign and unit (S-8); a value that rounds to zero shows as 0.0. */
function f1(x, unit) {
  if (Math.abs(x) < ZERO_SHOW) x = 0;
  return x.toFixed(1).replace('-', '−') + (unit ? ' ' + unit : '');
}
/** A fixed number of decimals with a true minus sign and unit. */
function fN(x, dec, unit) {
  let s = x.toFixed(dec);
  if (Number(s) === 0) s = (0).toFixed(dec);
  return s.replace('-', '−') + (unit ? ' ' + unit : '');
}

/* ═══ GEOMETRY ═══ the approved mockup, viewBox 680 × 320 */
const G = {
  rail: 60, chassis: 270,                 /* top rail and chassis rail, y */
  bx: 70, box: [30, 102, 80, 134],        /* battery branch x; dashed battery box x, y, w, h */
  rbTop: 95, n1: 169, emf: 200,           /* r_b from y 95 to the internal node n1; EMF centre */
  ax: 170, ay: 165,                       /* alternator centre */
  c1: 250, c2: 330,                       /* cable from x 250 to x 330 on the top rail */
  loads: { H: 400, F: 500, E: 600 },      /* load branch x */
  zTop: 120, zBot: 210,                   /* load resistor span, y */
  gnd: 300,                               /* ground symbol x on the chassis rail */
  aRef: 210, bRef: 380                    /* label positions of nodes A and B on the top rail, x */
};
const LOAD_NAME = { H: 'headlamps', F: 'blower', E: 'ECU' };
const LOAD_R = { H: CAR.RH, F: CAR.RF, E: CAR.RE };
const NODE_PATH = {                       /* the wiring of each node, for its glow */
  A: 'M70,98 V60 H250 M170,60 V140',
  B: 'M330,60 H600 M400,60 V120 M500,60 V120 M600,60 V120',
  '0': 'M70,231 V270 H600 M170,190 V270 M400,210 V270 M500,210 V270 M600,210 V270'
};
const SURFACE = {                         /* closed surfaces: rounded rectangles x, y, w, h, corner */
  B: [356, 38, 314, 266, 14],             /* around node B and the three loads (C3a slide 6) */
  bat: [22, 90, 96, 156, 12]              /* around the battery (C3a experiment 3) */
};

/* ═══ DRAWING ═══ */
/** Draw the car into stage S. opts.blowerSwitch draws a switch in the blower branch (C3b). Returns the car API. */
function drawCar(S, opts) {
  opts = opts || {};
  const root = S.g('car');
  const glowL = S.g('', root), base = S.g('keep', root), tagL = S.g('', root), dotL = S.g('', root), topL = S.g('', root);
  const st = { ialt: CAR.IALT, on: { H: true, F: true, E: true }, flows: true, hide: {}, tags: {}, glow: [], flashOn: null };
  /* wiring */
  symWire(base, [[G.bx, G.rbTop], [G.bx, G.rail], [G.loads.E, G.rail], [G.loads.E, G.zTop]]);
  symWire(base, [[G.bx, G.emf + 31], [G.bx, G.chassis], [G.loads.E, G.chassis], [G.loads.E, G.zBot]]);
  symResistor(base, G.bx, G.rbTop, G.bx, G.n1);
  symVSource(base, G.bx, G.n1, G.bx, G.emf + 31);
  symDot(base, G.bx, G.n1);
  svgEl('rect', { x: G.box[0], y: G.box[1], width: G.box[2], height: G.box[3], rx: 8, 'class': 'bbox' }, base);
  symWire(base, [[G.ax, G.rail], [G.ax, G.ay - 25]]);
  symISource(base, G.ax, G.ay + 25, G.ax, G.ay - 25);
  symWire(base, [[G.ax, G.ay + 25], [G.ax, G.chassis]]);
  svgEl('rect', { x: G.c1 - 1, y: G.rail - 3, width: G.c2 - G.c1 + 2, height: 6, fill: '#fff' }, base);
  symResistor(base, G.c1, G.rail, G.c2, G.rail);
  const branch = {};
  ['H', 'F', 'E'].forEach(function (k) {
    const x = G.loads[k], g = S.g('keep', base);
    if (k === 'F' && opts.blowerSwitch) branch.sw = g;
    else symWire(g, [[x, G.rail], [x, G.zTop]]);
    symResistor(g, x, G.zTop, x, G.zBot);
    symWire(g, [[x, G.zBot], [x, G.chassis]]);
    svgText(g, x + 13, 150, f1(LOAD_R[k]).replace('.0', '') + ' Ω', 'small', 'start');
    branch[k] = g;
  });
  [[G.ax, G.rail], [G.ax, G.chassis], [G.loads.H, G.rail], [G.loads.F, G.rail], [G.loads.H, G.chassis], [G.loads.F, G.chassis]].forEach(function (p) { symDot(base, p[0], p[1]); });
  symGround(base, G.gnd, G.chassis);
  /* labels */
  svgText(base, 60, 125, 'r_{b}', 'lbl', 'end'); svgText(base, 60, 149, '0.1 Ω', 'small', 'end');
  svgText(base, 49, 205, '12 V', 'small', 'end');
  svgText(base, 62, 166, 'n_{1}', 'lbl', 'end');
  svgText(base, 290, 42, 'cable 0.05 Ω', 'small');
  svgText(base, G.aRef, 50, 'A', 'lbl t-bold'); svgText(base, G.bRef, 50, 'B', 'lbl t-bold');
  svgText(base, 238, 262, 'chassis (0 V)', 'small');
  svgText(base, G.bx, 292, 'battery', 'lbl'); svgText(base, G.ax, 292, 'alternator', 'lbl');
  ['H', 'F', 'E'].forEach(function (k) { svgText(base, G.loads[k], 292, LOAD_NAME[k], 'lbl'); });
  /* node glows */
  const glows = {
    n1: svgEl('circle', { cx: G.bx, cy: G.n1, r: 10, 'class': 'glowDot' }, glowL),
    A: svgEl('path', { d: NODE_PATH.A, 'class': 'glow' }, glowL),
    B: svgEl('path', { d: NODE_PATH.B, 'class': 'glow' }, glowL),
    '0': svgEl('path', { d: NODE_PATH['0'], 'class': 'glow' }, glowL)
  };
  Object.keys(glows).forEach(function (k) { glows[k].style.display = 'none'; });
  /* current tags: arrow in the assumed direction plus a live label */
  const TAG = {
    r: { arrow: [80, 92, 80, 66], at: [88, 84], anchor: 'start', cls: 'ir', sym: 'i_{r}', get: function (s) { return s.ir; } },
    alt: { arrow: null, at: [194, 158], at2: [194, 181], anchor: 'start', cls: 'alt', sym: 'I_{alt}', get: function (s) { return s.ialt; } },
    c: { arrow: [262, 74, 318, 74], at: [290, 92], anchor: 'middle', cls: 'ic', sym: 'i_{c}', get: function (s) { return s.ic; } },
    H: { arrow: [413, 166, 413, 196], at: [421, 177], at2: [421, 199], anchor: 'start', cls: 'H', sym: 'i_{H}', get: function (s) { return s.iH; } },
    F: { arrow: [513, 166, 513, 196], at: [521, 177], at2: [521, 199], anchor: 'start', cls: 'F', sym: 'i_{F}', get: function (s) { return s.iF; } },
    E: { arrow: [613, 166, 613, 196], at: [621, 177], at2: [621, 199], anchor: 'start', cls: 'E', sym: 'i_{E}', get: function (s) { return s.iE; } }
  };
  const tagEls = {};
  /** Redraw the current tags from the solution. */
  function drawTags() {
    clear(tagL);
    Object.keys(st.tags).forEach(function (id) {
      const mode = st.tags[id], T = TAG[id];
      if (!mode) return;
      const g = svgEl('g', {}, tagL);
      if (T.arrow) symArrow(g, T.arrow[0], T.arrow[1], T.arrow[2], T.arrow[3], 'a-' + T.cls);
      const v = T.get(api.s);
      const val = mode === 'q' ? '?' : f1(v, 'A');
      if (T.at2) {
        svgText(g, T.at[0], T.at[1], T.sym + (mode === 'q' ? ' = ?' : ''), 'lbl t-' + T.cls + ' t-bold', T.anchor);
        if (mode === 'val') svgText(g, T.at2[0], T.at2[1], val, 'lbl t-' + T.cls, T.anchor);
      } else svgText(g, T.at[0], T.at[1], T.sym + (mode === 'sym' ? '' : ' = ' + val), 'lbl t-' + T.cls + ' t-bold', T.anchor);
      tagEls[id] = g;
    });
  }

  /* ═══ FLOW ═══ one stream per colour along a polyline; dots at constant speed, spacing FLOW_K/|I| */
  const P = {
    bat: [[G.ax, G.chassis], [G.bx, G.chassis], [G.bx, G.rail], [G.ax, G.rail]],
    alt: [[G.ax, G.chassis], [G.ax, G.rail]],
    H: [[G.ax, G.rail], [G.loads.H, G.rail], [G.loads.H, G.chassis], [G.ax, G.chassis]],
    F: [[G.ax, G.rail], [G.loads.F, G.rail], [G.loads.F, G.chassis], [G.ax, G.chassis]],
    E: [[G.ax, G.rail], [G.loads.E, G.rail], [G.loads.E, G.chassis], [G.ax, G.chassis]]
  };
  /** Cumulative lengths of a polyline. */
  const cumOf = function (pts) { const c = [0]; for (let k = 1; k < pts.length; k++) c.push(c[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return c; };
  /** Point at distance d along a polyline (with its cumulative lengths). */
  const at = function (pts, cum, d) {
    let k = 1; while (k < pts.length - 1 && cum[k] < d) k++;
    const f = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
    return [pts[k - 1][0] + f * (pts[k][0] - pts[k - 1][0]), pts[k - 1][1] + f * (pts[k][1] - pts[k - 1][1])];
  };
  const streams = [];
  /** A stream: colour class, path key, phase (fraction of a gap). */
  const mk = function (cls, key, phase) {
    const s = { cls: cls, key: key, pts: P[key], cum: cumOf(P[key]), I: 0, u: phase * 37, dots: [] };
    s.len = s.cum[s.cum.length - 1];
    streams.push(s); return s;
  };
  const S_ = { bat: mk('fdB', 'bat', 0), H: mk('fdH', 'H', 0), F: mk('fdF', 'F', 0.33), E: mk('fdE', 'E', 0.66),
    aB: mk('fdB', 'alt', 0.1), aH: mk('fdH', 'alt', 0.4), aF: mk('fdF', 'alt', 0.7), aE: mk('fdE', 'alt', 0.9) };
  /** Set each stream's current from the solution: the alternator's stream carries the colours of where its charge goes. */
  function setStreams() {
    const s = api.s, ic = Math.max(s.ic, 1e-9);
    S_.bat.I = st.hide.bat ? 0 : s.ir;
    ['H', 'F', 'E'].forEach(function (k) { S_[k].I = st.hide.loads ? 0 : s['i' + k]; });
    const charging = s.ir < 0;
    S_.aB.I = st.hide.alt ? 0 : (charging ? -s.ir : 0);
    ['H', 'F', 'E'].forEach(function (k) { S_['a' + k].I = st.hide.alt ? 0 : (charging ? s['i' + k] : s['i' + k] * s.ialt / ic); });
  }
  /** Place every dot for the current offsets; flash dots crossing the active surface. */
  function drawDots() {
    const show = st.flows && motionOK();
    streams.forEach(function (s) {
      const aI = Math.abs(s.I), n = show && aI >= FLOW_MIN_I ? Math.ceil(s.len / (FLOW_K / aI)) : 0, gap = n ? s.len / n : 0;
      while (s.dots.length < n) s.dots.push(svgEl('circle', { r: DOT_R, 'class': 'fd ' + s.cls }, dotL));
      s.dots.forEach(function (d, j) {
        if (j >= n) { d.style.display = 'none'; return; }
        d.style.display = '';
        const dist = (((s.u + j * gap) % s.len) + s.len) % s.len, p = at(s.pts, s.cum, dist);
        d.setAttribute('cx', p[0].toFixed(1)); d.setAttribute('cy', p[1].toFixed(1));
        const fl = st.flashOn && st.flashOn(p);
        d.setAttribute('r', fl ? DOT_R + 2.5 : DOT_R);
        d.classList.toggle('flash', !!fl);
      });
    });
  }
  /** Static arrows in place of moving dots (reduced motion): every branch shows its value. */
  function staticArrows() {
    if (motionOK() || !st.flows) return;
    ['r', 'alt', 'c', 'H', 'F', 'E'].forEach(function (id) {
      if (st.tags[id] || (id === 'r' && st.hide.bat) || ((id === 'alt' || id === 'c') && st.hide.alt)) return;
      st.tags[id] = 'val';
    });
  }
  let glowT = 0;
  S.animate(function (dt) {
    streams.forEach(function (s) { s.u += Math.sign(s.I) * FLOW_SPEED * dt; });
    drawDots();
    glowT += dt;
    const op = motionOK() ? 0.45 + 0.3 * Math.sin(2 * Math.PI * GLOW_HZ * glowT) : 0.6;
    st.glow.forEach(function (k) { glows[k].style.opacity = op; });
  });

  /* ═══ SURFACES ═══ dashed closed surface that draws itself; f = fraction drawn */
  const surfL = S.g('', root);
  /** Draw surface key ('B' or 'bat') to fraction f of its perimeter (0 removes it). */
  function surface(key, f) {
    clear(surfL);
    if (!key || f <= 0) return;
    const r = SURFACE[key], x = r[0], y = r[1], w = r[2], hh = r[3];
    if (f >= 1) { svgEl('rect', { x: x, y: y, width: w, height: hh, rx: r[4], 'class': 'surface' }, surfL); return; }
    {
      const per = 2 * (w + hh), pts = [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh], [x, y]], cum = cumOf(pts);
      let d = '';
      for (let s = 0; s < per * f; s += 15) { const a = at(pts, cum, s), b = at(pts, cum, Math.min(s + 9, per * f)); d += 'M' + a[0].toFixed(1) + ',' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ',' + b[1].toFixed(1); }
      svgEl('path', { d: d, 'class': 'surface', fill: 'none' }, surfL);
    }
  }
  /** Flash the dots crossing surface key's boundary (null stops). */
  function flash(key) {
    if (!key) { st.flashOn = null; return; }
    const r = SURFACE[key];
    st.flashOn = key === 'B'
      ? function (p) { return Math.abs(p[0] - r[0]) < 7 && (p[1] === G.rail || p[1] === G.chassis); }
      : function (p) { return p[0] === G.bx && (Math.abs(p[1] - r[1]) < 7 || Math.abs(p[1] - r[1] - r[3]) < 7); };
  }

  const api = {
    root: root, base: base, top: topL, branch: branch, st: st,
    s: carSolve(st.ialt, st.on),
    /** Change the model state {ialt, on} and update everything drawn from it. */
    set: function (o) {
      if (o.ialt !== undefined) st.ialt = o.ialt;
      if (o.on) Object.keys(o.on).forEach(function (k) { st.on[k] = o.on[k]; });
      api.s = carSolve(st.ialt, st.on);
      ['H', 'F', 'E'].forEach(function (k) { branch[k].classList.toggle('faded', st.on[k] === false); });
      if (opts.blowerSwitch) drawSwitch();
      setStreams(); staticArrows(); drawTags(); drawDots();
      if (api.onChange) api.onChange(api.s);
      return api.s;
    },
    /** Glow the named nodes ('n1', 'A', 'B', '0'). */
    glow: function (names) { st.glow = names || []; Object.keys(glows).forEach(function (k) { glows[k].style.display = st.glow.indexOf(k) >= 0 ? '' : 'none'; }); },
    /** Show current tags: {id: 'sym' | 'q' | 'val' | null}; ids r, alt, c, H, F, E. */
    tags: function (o) { Object.keys(o).forEach(function (k) { st.tags[k] = o[k]; }); staticArrows(); drawTags(); },
    /** Dots on or off; hide = {bat, alt, loads} hides those streams. */
    flows: function (on, hide) { st.flows = on; st.hide = hide || {}; setStreams(); staticArrows(); drawTags(); drawDots(); },
    surface: surface, flash: flash, at: at, cumOf: cumOf
  };
  /** Draw the blower switch, open or closed with the blower state (C3b). */
  function drawSwitch() {
    const g = branch.sw;
    const old = g.querySelector('.swg'); if (old) old.remove();
    const sg = svgEl('g', { 'class': 'swg' }, g);
    symSwitch(sg, G.loads.F, G.rail, G.loads.F, G.zTop, st.on.F !== false);
  }
  api.set({});
  return api;
}

/* ═══ WALKER ═══ an arrowhead that walks a polyline (C3b loop walks and racing arrows) */
/** Arrowhead on layer g: returns {place(d), len, pts, cum, el}; place(d) moves it to distance d along pts. */
function walker(g, pts, cls) {
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const len = cum[cum.length - 1];
  const el = svgEl('polygon', { points: '0,-7 14,0 0,7', 'class': cls || 'walk' }, g);
  /** Move the arrowhead to distance d (clamped) and turn it along the wire. */
  function place(d) {
    d = Math.max(0, Math.min(len, d));
    let k = 1; while (k < pts.length - 1 && cum[k] < d) k++;
    const f = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
    const x = pts[k - 1][0] + f * (pts[k][0] - pts[k - 1][0]), y = pts[k - 1][1] + f * (pts[k][1] - pts[k - 1][1]);
    const ang = Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]) * 180 / Math.PI;
    el.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') translate(-7,0)');
    return [x, y];
  }
  place(0);
  return { place: place, len: len, pts: pts, cum: cum, el: el };
}
