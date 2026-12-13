/* ═══ C3b LECTURE ═══
   C3b · Kirchhoff's Voltage Law v3.0.0 (spec C3b_Kirchhoffs_Voltage_Law_v3.0.0_slide_spec.md, mockup approved 2026-12-13).
   Same car, model and colours as C3a (core/car12v.js); plus a quarter-bridge strain-gauge model and the R–L waveforms.
   KVL sign rule, walking with the loop arrow: meets − first (a rise) → −v; meets + first (a drop) → +v.
   TOC: CONSTANTS · MODELS · TERMS · CAR STAGE · POTENTIAL PROFILES · BRIDGE STAGE · R–L STAGE · DIVIDER STAGE · SLIDES ·
        LAB · EXPERIMENTS · LECTURE
*/
/* ═══ CONSTANTS ═══ */
const WALK_S = 8;                          /* one walk around the slide 1 loop, s */
const MAP = { x0: 60, x1: 660, y0: 428, yBrk: 400, vLo: 1, vHi: 11.6, pxLo: 10, pxHi: 58.3 };   /* slide 1 potential map: broken axis */
const BR = { VS: 10, R: 350, GF: 2, EPS_MAX: 2000, EPS_STEP: 10, EPS_KEY: 1000, FS_MV: 10, NEEDLE_DEG: 60 };   /* quarter bridge; µε; meter full scale ±10 mV over ±60° */
const RL = { VR: 6, VL: 8, DEG_MAX: 720, RATE: 60 };   /* R–L: peaks (V), cursor range (deg of ωt) and speed (deg/s) */
const DIV = { VS: 12, R1: 2, R2: 4, IS: 6, G: [0.5, 1, 1.5] };   /* slide 3 example dividers (V, Ω, A, S) */
const YT_IB = 10;                          /* slide 6 Your turn: current entering node B with the blower off, A */
const DEG = Math.PI / 180;

/* ═══ MODELS ═══ */
/** Quarter bridge at strain eps (µε): gauge R2 (Ω), node voltages v_a, v_b (V), output v_o (V) and the small-strain estimate (V). */
function bridge(eps) {
  const R2 = BR.R * (1 + BR.GF * eps * 1e-6), va = BR.VS * R2 / (BR.R + R2), vb = BR.VS * BR.R / (BR.R + BR.R);
  return { eps: eps, R2: R2, va: va, vb: vb, vo: va - vb, approx: BR.VS * BR.GF * eps * 1e-6 / 4 };
}
/** R–L voltages at θ = ωt (degrees): v_R = 6 sin θ, v_L = 8 cos θ, v_s = v_R + v_L = 10 sin(θ + 53.13°). */
function rl(theta) {
  const t = theta * DEG, vR = RL.VR * Math.sin(t), vL = RL.VL * Math.cos(t);
  return { theta: theta, vR: vR, vL: vL, vs: Math.hypot(RL.VR, RL.VL) * Math.sin(t + Math.atan2(RL.VL, RL.VR)) };
}
const RL_PEAK = Math.hypot(RL.VR, RL.VL);              /* 10 V */
const RL_PHASE = Math.atan2(RL.VL, RL.VR) / DEG;       /* 53.13° */

/* ═══ TERMS ═══ */
const T = {
  ir: function () { return M.c('cIr', M.s('i', 'r')); },
  ic: function () { return M.c('cIc', M.s('i', 'c')); },
  v: function (s) { return M.c('cIc', M.s('v', s)); }
};
/** MathML number with a true minus, one decimal. */
function num(x) { return M.n(f1(x)); }
/** Inline equation from nodes and operator strings. */
function eqn(parts) { return M.inl.apply(null, parts.map(function (p) { return typeof p === 'string' ? M.o(p) : p; })); }

/* ═══ CAR STAGE ═══ */
/** The car at alternator current ialt with its readout strip; control(car) adds a strip control first. */
function carStage(S, ialt, control, opts) {
  const car = drawCar(S, opts);
  if (control) control(car);
  const ch = { I: S.chip('I_{alt}', 'cAlt'), r: S.chip('i_{r}', 'cIr'), c: S.chip('i_{c}', 'cIc'), A: S.chip('v_{A}', 'cIc'), B: S.chip('v_{B}', 'cIc') };
  car.onChange = function (s) { ch.I.set(f1(s.ialt, 'A')); ch.r.set(f1(s.ir, 'A')); ch.c.set(f1(s.ic, 'A')); ch.A.set(f1(s.vA, 'V')); ch.B.set(f1(s.vB, 'V')); if (car.more) car.more(s); };
  car.set({ ialt: ialt });
  S.caption('Lumped DC model. Alternator modelled as a current source; battery as 12 V EMF with 0.1 Ω internal resistance.');
  return car;
}

/* ═══ POTENTIAL PROFILES ═══ potential (V) against distance (px) along a walked path, from the solved model (rule 14) */
const LOOP1 = [[70, 270], [70, 60], [400, 60], [400, 270], [70, 270]];   /* chassis → EMF → r_b → cable → headlamps → chassis */
const ROUTE_BAT = [[70, 270], [70, 60], [210, 60]];                      /* chassis to node A through the battery */
const ROUTE_LOAD = [[400, 270], [400, 60], [210, 60]];                   /* chassis to node A through the headlamps and cable */
const SPAN = { emf: [52, 88], rb: [115, 161], cab1: [404, 456], hl1: [615, 675], hl2: [75, 135], cab2: [294, 346] };   /* element spans along the paths, px */
/** Piecewise-linear profile through [d, v] points; returns v(d). */
function profile(pts) {
  return function (d) {
    if (d <= pts[0][0]) return pts[0][1];
    for (let k = 1; k < pts.length; k++) if (d <= pts[k][0]) return pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * (d - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]);
    return pts[pts.length - 1][1];
  };
}
/** Potential along the slide 1 loop for car solution s. */
function loopProfile(s) {
  return profile([[0, 0], [SPAN.emf[0], 0], [SPAN.emf[1], CAR.EMF], [SPAN.rb[0], CAR.EMF], [SPAN.rb[1], s.vA], [SPAN.cab1[0], s.vA], [SPAN.cab1[1], s.vB], [SPAN.hl1[0], s.vB], [SPAN.hl1[1], 0], [1080, 0]]);
}
/** Potentials along the two routes to node A. */
function routeProfiles(s) {
  return [profile([[0, 0], [SPAN.emf[0], 0], [SPAN.emf[1], CAR.EMF], [SPAN.rb[0], CAR.EMF], [SPAN.rb[1], s.vA], [350, s.vA]]),
    profile([[0, 0], [SPAN.hl2[0], 0], [SPAN.hl2[1], s.vB], [SPAN.cab2[0], s.vB], [SPAN.cab2[1], s.vA], [400, s.vA]])];
}
/** Map y for a potential (broken axis: 0–1 V at the foot, 11.6–12.8 V stretched above). */
function mapY(v) {
  const yLo = MAP.y0 - MAP.vLo * MAP.pxLo;
  if (v <= MAP.vLo) return MAP.y0 - v * MAP.pxLo;
  if (v >= MAP.vHi) return MAP.yBrk - (v - MAP.vHi) * MAP.pxHi;
  return yLo + (MAP.yBrk - yLo) * (v - MAP.vLo) / (MAP.vHi - MAP.vLo);   /* inside the break: only crossed by the vertical jumps */
}

/** Walker on the slide 1 loop with the potential map below; returns {walk(on), dotOn(on)}. */
function drawLoopWalk(S, car) {
  const g = S.g(''), mapG = S.g('keep');
  const wk = walker(g, LOOP1, 'walk');
  const prof = loopProfile(car.s), L = 1080, X = function (d) { return MAP.x0 + (MAP.x1 - MAP.x0) * d / L; };
  svgText(mapG, MAP.x0, 318, 'Potential along the loop (axis broken between 1 V and 11.6 V; distances along the wire)', 'small', 'start');
  symWire(mapG, [[MAP.x0, MAP.y0], [MAP.x1, MAP.y0]], 'axis');
  symWire(mapG, [[MAP.x0, MAP.y0], [MAP.x0, 330]], 'axis');
  symWire(mapG, [[MAP.x0 - 5, 413], [MAP.x0 + 5, 409]], 'axis'); symWire(mapG, [[MAP.x0 - 5, 419], [MAP.x0 + 5, 415]], 'axis');
  [[0, '0 V'], [car.s.vB, f1(car.s.vB, 'V')], [car.s.vA, f1(car.s.vA, 'V')]].forEach(function (t) { symWire(mapG, [[MAP.x0 - 4, mapY(t[0])], [MAP.x0, mapY(t[0])]], 'axis'); svgText(mapG, MAP.x0 - 7, mapY(t[0]) + 4, t[1], 'small', 'end'); });
  const pts = [];
  for (let d = 0; d <= L; d += 4) pts.push([X(d), mapY(prof(d))]);
  svgEl('polyline', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: 'none', stroke: '#cbd5e1', 'stroke-width': 3 }, mapG);
  svgText(mapG, X(SPAN.emf[1]) + 8, 396, 'EMF +12', 'small t-alt', 'start');
  svgText(mapG, X(SPAN.rb[0]) + 4, 334, 'r_{b} +0.6', 'small t-alt', 'start');
  svgText(mapG, X(SPAN.cab1[0]) + 10, 334, 'cable −0.6', 'small t-alt', 'start');
  svgText(mapG, X(SPAN.hl1[1]) + 8, 404, 'headlamps −12', 'small t-alt', 'start');
  const trace = svgEl('polyline', { points: '', fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }, mapG);
  const dot = svgEl('circle', { r: 6, fill: '#c2410c', stroke: '#7c2d12', 'stroke-width': 1.5 }, mapG);
  const st = { d: 0, walk: false, trace: false };
  /** Place the arrowhead and the map dot at distance d. */
  const place = function (d) {
    st.d = d; wk.place(d);
    dot.setAttribute('cx', X(d).toFixed(1)); dot.setAttribute('cy', mapY(prof(d)).toFixed(1));
    const n = Math.floor(d / 4);
    trace.setAttribute('points', st.trace ? pts.slice(0, n + 1).map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') : '');
    if (car.potChip) car.potChip.set(f1(prof(d), 'V'));
  };
  S.animate(function (dt) { if (st.walk && motionOK()) place((st.d + dt * L / WALK_S) % L); });
  place(0);
  return { walk: function (on) { st.walk = on; if (!motionOK() && on) place(L * 0.999); }, trace: function (on) { st.trace = on; place(st.d); }, place: place, L: L };
}

/* ═══ BRIDGE STAGE ═══ quarter bridge: diamond, source, meter, readout box, steel bar with the gauge */
const BRG = { top: [300, 40], a: [190, 160], b: [410, 160], bot: [300, 280], src: 100, meter: [300, 160], box: [440, 112, 130, 100] };
/** Draw the bridge; returns {set(eps), arm(side), s}. */
function drawBridge(S) {
  const g = S.g('keep'), glowL = S.g(''), live = S.g('');
  const T0 = BRG.top, A = BRG.a, B = BRG.b, Bt = BRG.bot, m = BRG.meter;
  const armL = svgEl('path', { d: 'M' + T0 + ' L' + A + ' L' + Bt, 'class': 'glow' }, glowL), armR = svgEl('path', { d: 'M' + T0 + ' L' + B + ' L' + Bt, 'class': 'glow' }, glowL);
  const gaugeGlow = svgEl('path', { d: 'M' + A + ' L' + Bt, fill: 'none', stroke: '#fb923c', 'stroke-width': 10, 'stroke-linecap': 'round', opacity: 0.45 }, glowL);
  symWire(g, [T0, [BRG.src, T0[1]], [BRG.src, 130]]); symVSource(g, BRG.src, 130, BRG.src, 190); symWire(g, [[BRG.src, 190], [BRG.src, Bt[1]], Bt]);
  symResistor(g, T0[0], T0[1], A[0], A[1]); symResistor(g, T0[0], T0[1], B[0], B[1]);
  symResistor(g, A[0], A[1], Bt[0], Bt[1]); symResistor(g, B[0], B[1], Bt[0], Bt[1]);
  symWire(g, [A, [m[0] - 28, m[1]]]); symWire(g, [[m[0] + 28, m[1]], B]);
  svgEl('circle', { cx: m[0], cy: m[1], r: 28, 'class': 'meter' }, g);
  [-1, -0.5, 0, 0.5, 1].forEach(function (f) { const a = (f * BR.NEEDLE_DEG - 90) * DEG; symWire(g, [[m[0] + 22 * Math.cos(a), m[1] + 22 * Math.sin(a)], [m[0] + 26 * Math.cos(a), m[1] + 26 * Math.sin(a)]]); });
  svgText(g, m[0], m[1] + 19, 'mV', 'meterTxt');
  [T0, A, B, Bt].forEach(function (p) { symDot(g, p[0], p[1]); });
  svgText(g, 76, 165, 'v_{s} = 10 V', 'lbl', 'end');
  svgText(g, 228, 88, 'R_{1} 350 Ω', 'lbl', 'end'); svgText(g, 372, 88, 'R_{3} 350 Ω', 'lbl', 'start'); svgText(g, 372, 240, 'R_{4} 350 Ω', 'lbl', 'start');
  svgText(g, A[0] - 10, A[1] + 5, 'a', 'lbl t-bold', 'end'); svgText(g, B[0] + 9, B[1] - 8, 'b', 'lbl t-bold', 'start');
  const box = BRG.box;
  svgEl('rect', { x: box[0], y: box[1], width: box[2], height: box[3], rx: 6, 'class': 'tagBox' }, g);
  /* steel bar with the gauge (bend exaggerated) */
  svgText(g, 112, 304, 'steel bar with the strain gauge (bend exaggerated)', 'small', 'start');
  const needle = svgEl('line', { x1: m[0], y1: m[1], x2: m[0], y2: m[1] - 22, stroke: '#c2410c', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, live);
  const bar = svgEl('path', { fill: '#cbd5e1', stroke: '#334155', 'stroke-width': 1.5 }, live);
  const gauge = svgEl('polyline', { fill: 'none', stroke: '#c2410c', 'stroke-width': 2 }, live);
  svgEl('line', { x1: 196, y1: 256, x2: 268, y2: 246, stroke: '#4b5563', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, live);
  const r2L = svgText(live, 226, 230, '', 'lbl t-alt t-bold', 'end');
  const boxL = svgEl('g', {}, live);
  const api = { s: bridge(0), onChange: null };
  /** Set the strain (µε) and redraw everything that depends on it. */
  api.set = function (eps) {
    const s = api.s = bridge(eps);
    const a = (Math.max(-1, Math.min(1, s.vo * 1e3 / BR.FS_MV)) * BR.NEEDLE_DEG - 90) * DEG;
    needle.setAttribute('x2', (m[0] + 22 * Math.cos(a)).toFixed(1)); needle.setAttribute('y2', (m[1] + 22 * Math.sin(a)).toFixed(1));
    const sag = 9 * eps / BR.EPS_MAX, x0 = 116, x1 = 206, y = 258;
    bar.setAttribute('d', 'M' + x0 + ',' + (y - 5) + ' Q' + (x0 + x1) / 2 + ',' + (y - 5 + 2 * sag) + ' ' + x1 + ',' + (y - 5) + ' L' + x1 + ',' + (y + 5) + ' Q' + (x0 + x1) / 2 + ',' + (y + 5 + 2 * sag) + ' ' + x0 + ',' + (y + 5) + ' Z');
    const gp = []; for (let k = 0; k <= 8; k++) { const x = 148 + k * 3.5, yy = y + sag * (1 - Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2)) + (k % 2 ? -3 : 3); gp.push(x.toFixed(1) + ',' + yy.toFixed(1)); }
    gauge.setAttribute('points', gp.join(' '));
    gaugeGlow.style.display = eps > 0 ? '' : 'none';
    clear(r2L); r2L.appendChild(document.createTextNode('R')); const sb = svgEl('tspan', { 'baseline-shift': 'sub', 'class': 'subsup' }, r2L); sb.textContent = '2'; r2L.appendChild(document.createTextNode(' ' + fN(s.R2, 1, 'Ω')));
    clear(boxL);
    ['v_{a} = ' + fN(s.va, 6, 'V'), 'v_{b} = ' + fN(s.vb, 6, 'V'), 'v_{o} = ' + fN(s.vo * 1e3, 3, 'mV')].forEach(function (t, k) { svgText(boxL, box[0] + 8, box[1] + 26 + k * 28, t, 'lbl' + (k === 2 ? ' t-alt t-bold' : ''), 'start'); });
    if (api.onChange) api.onChange(s);
  };
  /** Light one arm ('left' = R1 and R2, 'right' = R3 and R4) or none. */
  api.arm = function (side) { armL.style.display = side === 'left' || side === 'both' ? '' : 'none'; armR.style.display = side === 'right' || side === 'both' ? '' : 'none'; };
  api.arm(null);
  api.set(0);
  return api;
}
/** Strain slider for the strip. */
function strainSlider(br) {
  return slider({ label: 'Strain ε', aria: 'Strain in microstrain', min: 0, max: BR.EPS_MAX, step: BR.EPS_STEP, value: br.s.eps,
    show: function (v) { return v + ' µε'; }, onInput: function (v) { br.set(v); } });
}
/** Bridge readout chips. */
function bridgeChips(S, br) {
  const c = { R2: S.chip('R_{2}', 'cAlt'), vo: S.chip('v_{o}', 'cAlt'), ap: S.chip('v_{s}·GF·ε/4') };
  br.onChange = function (s) { c.R2.set(fN(s.R2, 3, 'Ω')); c.vo.set(fN(s.vo * 1e3, 3, 'mV')); c.ap.set(fN(s.approx * 1e3, 3, 'mV')); };
  br.set(br.s.eps);
}

/* ═══ R–L STAGE ═══ three waveforms, a cursor and its live readout */
const PLOT = { x0: 60, x1: 650, yc: 165, k: 11 };      /* plot area; px per volt */
/** Draw the R–L waveforms; returns {set(theta), play(on), s}. */
function drawRL(S) {
  const g = S.g('keep'), live = S.g('');
  const X = function (th) { return PLOT.x0 + (PLOT.x1 - PLOT.x0) * th / RL.DEG_MAX; }, Y = function (v) { return PLOT.yc - v * PLOT.k; };
  [-10, -5, 5, 10].forEach(function (v) { symWire(g, [[PLOT.x0, Y(v)], [PLOT.x1, Y(v)]], 'grid'); svgText(g, PLOT.x0 - 6, Y(v) + 4, (v > 0 ? '' : '−') + Math.abs(v), 'small', 'end'); });
  for (let th = 90; th <= RL.DEG_MAX; th += 90) symWire(g, [[X(th), Y(11)], [X(th), Y(-11)]], 'grid');
  symWire(g, [[PLOT.x0, PLOT.yc], [PLOT.x1, PLOT.yc]], 'axis'); symWire(g, [[PLOT.x0, Y(11.5)], [PLOT.x0, Y(-11.5)]], 'axis');
  svgText(g, PLOT.x0 - 6, PLOT.yc + 4, '0 V', 'small', 'end');
  [180, 360, 540, 720].forEach(function (th) { svgText(g, X(th), Y(-11.5) + 16, th + '°', 'small'); });
  svgText(g, PLOT.x1 + 4, PLOT.yc + 4, 'ωt', 'small', 'start');
  const curve = function (fn, color) { const p = []; for (let th = 0; th <= RL.DEG_MAX; th += 4) p.push(X(th).toFixed(1) + ',' + Y(fn(rl(th))).toFixed(1)); svgEl('polyline', { points: p.join(' '), fill: 'none', stroke: color, 'stroke-width': 2.5 }, g); };
  curve(function (s) { return s.vR; }, '#1d4ed8'); curve(function (s) { return s.vL; }, '#c2410c'); curve(function (s) { return s.vs; }, '#15803d');
  svgText(g, 64, 22, 'v_{R} = 6 sin ωt', 'lbl t-ic t-bold', 'start');
  svgText(g, 250, 22, 'v_{L} = 8 cos ωt', 'lbl t-alt t-bold', 'start');
  svgText(g, 436, 22, 'v_{s} = 10 sin(ωt + 53.13°)', 'lbl t-ir t-bold', 'start');
  const cur = svgEl('line', { y1: Y(11.5), y2: Y(-11.5), stroke: '#1f2933', 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }, live);
  const marks = ['#1d4ed8', '#c2410c', '#15803d'].map(function (c) { return svgEl('circle', { r: 5, fill: c, stroke: '#fff', 'stroke-width': 1.5 }, live); });
  const api = { s: rl(0), playing: false, onChange: null };
  /** Move the cursor to θ (degrees). */
  api.set = function (th) {
    const s = api.s = rl(th);
    cur.setAttribute('x1', X(th).toFixed(1)); cur.setAttribute('x2', X(th).toFixed(1));
    [s.vR, s.vL, s.vs].forEach(function (v, k) { marks[k].setAttribute('cx', X(th).toFixed(1)); marks[k].setAttribute('cy', Y(v).toFixed(1)); });
    if (api.onChange) api.onChange(s);
  };
  /** Start or stop the moving cursor. */
  api.play = function (on) { api.playing = on; if (api.onPlay) api.onPlay(on); };
  S.animate(function (dt) { if (api.playing && motionOK() && dt) { const th = (api.s.theta + RL.RATE * dt) % RL.DEG_MAX; api.set(th); if (api.slider) api.slider.mirror(Math.round(th)); } });
  api.set(0);
  return api;
}
/** Cursor controls (play/pause and θ slider) and readout chips for the R–L stage. */
function rlControls(S, w) {
  const pp = S.control(segmented({ label: 'Cursor', options: [{ value: true, label: '▶ move' }, { value: false, label: '❚❚ pause' }], value: false, onChange: function (v) { w.play(v); } }));
  w.onPlay = function (on) { if (pp.get() !== on) pp.set(on); };
  w.slider = S.control(slider({ label: 'ωt', aria: 'Cursor angle omega t in degrees', min: 0, max: RL.DEG_MAX, step: 1, value: 0, show: function (v) { return v + '°'; }, onInput: function (v) { w.set(v); } }));
  const c = { R: S.chip('v_{R}', 'cIc'), L: S.chip('v_{L}', 'cAlt'), s: S.chip('v_{s}', 'cIr'), sum: S.chip('v_{R} + v_{L}') };
  w.onChange = function (s) { c.R.set(f1(s.vR, 'V')); c.L.set(f1(s.vL, 'V')); c.s.set(f1(s.vs, 'V')); c.sum.set(f1(s.vR + s.vL, 'V')); };
  w.set(w.s.theta);
}

/* ═══ DIVIDER STAGE ═══ series and parallel frames with dot streams (density ∝ current) */
/** Draw both dividers; returns {series, parallel} groups. */
function drawDividers(S) {
  const gs = S.g('keep'), gp = S.g('keep'), dots = S.g('');
  const i = DIV.VS / (DIV.R1 + DIV.R2), v1 = i * DIV.R1, v2 = i * DIV.R2;
  /* series: source left x 50, R1 top, R2 right x 290; loop y 70–230 */
  symWire(gs, [[50, 130], [50, 70], [110, 70]]); symResistor(gs, 110, 70, 230, 70); symWire(gs, [[230, 70], [290, 70], [290, 100]]);
  symResistor(gs, 290, 100, 290, 200); symWire(gs, [[290, 200], [290, 230], [50, 230], [50, 170]]); symVSource(gs, 50, 130, 50, 170);
  svgText(gs, 26, 155, '12 V', 'small', 'end'); svgText(gs, 170, 52, 'R_{1} = 2 Ω', 'lbl'); svgText(gs, 302, 145, 'R_{2} = 4 Ω', 'lbl', 'start');
  svgEl('rect', { x: 130, y: 84, width: 80 * v1 / DIV.VS * 2, height: 8, fill: '#93c5fd' }, gs); svgText(gs, 130, 108, 'v_{1} = ' + f1(v1, 'V'), 'small t-ic', 'start');
  svgEl('rect', { x: 262, y: 105, width: 8, height: 90 * v2 / DIV.VS * 1.25, fill: '#93c5fd' }, gs); svgText(gs, 302, 165, 'v_{2} = ' + f1(v2, 'V'), 'small t-ic', 'start');
  svgText(gs, 170, 258, 'series: one current, i = ' + f1(i, 'A'), 'small');
  /* parallel: current source left x 400, branches G1–G3 at x 480, 560, 640; rails y 70 and 230 */
  const xs = [480, 560, 640], Gs = DIV.G.reduce(function (a, b) { return a + b; }, 0), v = DIV.IS / Gs;
  symWire(gp, [[400, 125], [400, 70], [640, 70]]); symWire(gp, [[400, 175], [400, 230], [640, 230]]); symISource(gp, 400, 175, 400, 125);
  svgText(gp, 412, 112, '6 A', 'small', 'start');
  xs.forEach(function (x, k) { symResistor(gp, x, 70, x, 230); svgText(gp, x - 10, 138, 'G_{' + (k + 1) + '}', 'lbl', 'end'); svgText(gp, x - 10, 166, DIV.G[k] + ' S', 'small', 'end'); svgText(gp, x - 10, 200, f1(v * DIV.G[k], 'A'), 'small t-' + ['H', 'F', 'E'][k], 'end'); symDot(gp, x, 70); symDot(gp, x, 230); });
  svgText(gp, 520, 258, 'parallel: one voltage, v = ' + f1(v, 'V'), 'small');
  /* streams */
  const paths = [{ pts: [[50, 230], [50, 70], [290, 70], [290, 230], [50, 230]], I: i, cls: 'fdS' }].concat(xs.map(function (x, k) {
    return { pts: [[400, 230], [400, 70], [x, 70], [x, 230], [400, 230]], I: v * DIV.G[k], cls: ['fdH', 'fdF', 'fdE'][k] };
  }));
  const cum = function (p) { const c = [0]; for (let k = 1; k < p.length; k++) c.push(c[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); return c; };
  const pos = function (p, c, d) { let k = 1; while (k < p.length - 1 && c[k] < d) k++; const f = (d - c[k - 1]) / (c[k] - c[k - 1]); return [p[k - 1][0] + f * (p[k][0] - p[k - 1][0]), p[k - 1][1] + f * (p[k][1] - p[k - 1][1])]; };
  paths.forEach(function (p, k) { p.c = cum(p.pts); p.L = p.c[p.c.length - 1]; p.n = Math.ceil(p.L / (FLOW_K / p.I)); p.d = []; for (let j = 0; j < p.n; j++) p.d.push(svgEl('circle', { r: DOT_R, 'class': 'fd ' + p.cls }, dots)); p.u = k * 9; });
  const st = { on: { s: false, p: false } };
  S.animate(function (dt) {
    paths.forEach(function (p, k) {
      const show = motionOK() && (k === 0 ? st.on.s : st.on.p);
      p.u += dt * FLOW_SPEED;
      p.d.forEach(function (d, j) { d.style.display = show ? '' : 'none'; if (!show) return; const q = pos(p.pts, p.c, (p.u + j * p.L / p.n) % p.L); d.setAttribute('cx', q[0].toFixed(1)); d.setAttribute('cy', q[1].toFixed(1)); });
    });
  });
  return { gs: gs, gp: gp, dots: dots, flow: function (which, on) { st.on[which] = on; }, i: i, v1: v1, v2: v2, v: v, Gs: Gs };
}

/* ═══ SLIDES ═══ */
/** Slide 0: objectives, misconception, pre-questions. */
function slideOpen(S) {
  buildOpening(S, {
    objectives: ['derive KVL from conservation of energy, write it around any loop with the rise/drop sign rule, and count the b − n + 1 independent loops;',
      'derive the voltage and current dividers from KCL, KVL and Ohm’s law;',
      'apply them to a strain-gauge bridge, and use KVL at every instant.'],
    misconception: 'the voltage between two points depends on the route you take.',
    how: ['Press ▶ Listen on any slide. The narration stops at questions and waits for your answer on the board.',
      'Watch cues ①②③ replay one part; ↻ Show me again repeats the part you are on. Voice off gives timed captions.',
      'The car is the same live model as in C3a. Lab and Experiments (top right) let you walk any loop, strain the bridge and move the R–L cursor.'],
    pre: LECTURE.preQuestions
  });
  return { segs: [] };
}

/** Slide 1: where KVL comes from. */
function slide1(S) {
  const car = carStage(S, CAR.IALT, null);
  car.flows(false);
  car.potChip = S.chip('potential at the arrowhead', 'cAlt');
  const sumC = S.chip('Σ v around the loop');
  const s = car.s, rbRise = -s.ir * CAR.RB, cab = s.ic * CAR.RC;
  sumC.set(f1(-CAR.EMF - rbRise + cab + s.vB, 'V'));
  const w = drawLoopWalk(S, car);
  S.caption('Lumped DC model, I_{alt} = 18 A (battery charging, from C3a). The orange arrowhead walks the loop chassis → battery → cable → headlamps → chassis.');
  S.add(h('h3', { text: 'Derivation' }));
  const step = S.stepper([
    ['Voltage is energy per unit charge: moving charge q through voltage v exchanges energy qv.'],
    ['A charge carried around a closed path returns to the same potential: ', eqn([M.s('W', 'loop'), '=', M.i('q'), M.row(M.sum(M.i('m'), M.row()), M.s('v', 'm')), '=', M.n('0')])],
    [eqn([M.row(M.sum(M.row(M.i('m'), M.o('='), M.n('1')), M.i('M')), M.s('v', 'm'), M.o('('), M.i('t'), M.o(')')), '=', M.n('0')]), ' — ', h('b', { text: 'Kirchhoff’s voltage law' }), ', at every instant; from conservation of energy.'],
    ['Sign rule: arrow meets − first (a rise) → −v; meets + first (a drop) → +v.'],
    ['For the loop: ', eqn([M.n('−' + f1(CAR.EMF)), '−', M.n(f1(rbRise)), '+', M.n(f1(cab)), '+', M.n(f1(s.vB)), '=', M.n('0')]), ' ✓']
  ]);
  S.add(S.question('sign', { type: 'choice', title: 'Sign of the r_{b} term', label: 'Slide 1 r_{b} term', wait: true,
    q: 'Walking up through r_{b} with the battery charging (i_{r} = −6 A, so current runs down through r_{b}): which term does r_{b} add to the loop equation?',
    options: [{ label: '−0.6 V (a rise)', good: true, msg: 'Right: the arrow meets the − end first, a rise, so −0.6 V.' }, { label: '+0.6 V (a drop)', branch: 'c3b_s1_p06' }] }));
  S.step('Write the loop equation term by term from the potential walk.');
  S.handoff('if every loop sums to zero, what does that say about the voltage between two nodes?');
  return { segs: [
    { enter: function () { w.walk(true); w.trace(false); }, beats: [[0.1, function () { step.show(1); }], [0.5, function () { step.show(2); }]], wait: 'sign' },
    { enter: function () { step.show(2); w.walk(false); w.trace(true); }, sweep: function (f) { w.place(w.L * Math.min(0.999, f / 0.92)); } },
    { enter: function () { w.walk(true); w.trace(true); }, beats: [[0.15, function () { step.show(3); }], [0.45, function () { step.show(4); }], [0.7, function () { step.show(5); }]] }
  ] };
}

/** Slide 2: path independence and the number of loops. */
function slide2(S) {
  const car = carStage(S, CAR.IALT, null);
  const s = car.s;
  const wl = S.g('');
  const W = [[70, 170], [170, 400], [400, 500], [500, 600]].map(function (x) { const r = svgEl('rect', { x: x[0] + 4, y: 64, width: x[1] - x[0] - 8, height: 202, rx: 6, 'class': 'window' }, wl); r.style.display = 'none'; return r; });
  const outer = svgEl('rect', { x: 62, y: 52, width: 546, height: 226, rx: 10, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3, 'stroke-dasharray': '10 6' }, wl);
  outer.style.display = 'none';
  const rg = S.g('');
  const w1 = walker(rg, ROUTE_BAT, 'walk'), w2 = walker(rg, ROUTE_LOAD, 'walk');
  const prof = routeProfiles(s);
  const c1 = svgText(car.top, 10, 24, '', 'lbl t-alt t-bold', 'start'), c2 = svgText(car.top, 670, 24, '', 'lbl t-alt t-bold', 'end');
  /** Move both arrows to fraction f of their routes and update the counters. */
  const race = function (f) {
    const d1 = w1.len * f, d2 = w2.len * f;
    w1.place(d1); w2.place(d2);
    c1.textContent = 'via the battery: ' + f1(prof[0](d1), 'V'); c2.textContent = 'via the headlamps and cable: ' + f1(prof[1](d2), 'V');
  };
  race(0);
  /** Light window k (0–3), or all four plus the outer loop (k = 4). */
  const win = function (k) { W.forEach(function (r, j) { r.style.display = (k === 4 || j === k) ? '' : 'none'; }); outer.style.display = k === 4 ? '' : 'none'; };
  S.add(S.question('pred', { type: 'choice', title: 'Predict', label: 'Slide 2 prediction', wait: true, commit: true,
    q: 'Is v_{A} the same by both routes from the chassis, through the battery and through the headlamps and cable?',
    options: [{ label: 'Yes, the same', good: true, msg: 'Recorded. Watch the two counters.' }, { label: 'No, it depends on the route', branch: 'c3b_s2_no' }] }));
  const l1 = S.line([h('b', { text: 'KVL ⇔ path independence: ' }), 'the voltage between two nodes does not depend on the path.'], true);
  const l2 = S.line(['Battery path: ', eqn([T.v('A'), '=', M.n('12'), '−', M.row(M.o('('), M.n('0.1'), M.o(')'), M.o('('), M.c('cIr', num(s.ir)), M.o(')')), '=', M.n(f1(s.vA)), M.unit('V')])], true);
  const l3 = S.line(['Load path: ', eqn([T.v('A'), '=', M.n(f1(s.vB)), '+', M.row(M.o('('), M.n('0.05'), M.o(')'), M.o('('), M.c('cIc', num(s.ic)), M.o(')')), '=', M.n(f1(s.vA)), M.unit('V')])], true);
  S.add(S.question('loops', { type: 'num', title: 'Count the independent loops', label: 'Slide 2 independent loops', wait: true, unit: 'loops', tol: 0.001,
    q: 'The car has b = 7 branches and n = 4 nodes. How many independent loop equations?',
    answer: 4, errors: [{ value: 3, branch: 'c3b_s2_3' }, { value: 7, branch: 'c3b_s2_7' }], right: 'Right: b − n + 1 = 7 − 4 + 1 = 4.', wrong: 'Not yet. Use b − n + 1.', solution: 'b − n + 1 = 7 − 4 + 1 = 4.' }));
  const l4 = S.line([h('b', { text: 'Independent loops = b − n + 1' }), ' = 7 − 4 + 1 = 4 (the four windows). Any other loop is a sum of these.'], true);
  const l5 = S.line(['b = 7 = (n − 1) + (b − n + 1) = 3 KCL + 4 KVL equations: every branch current can be found.'], true);
  S.step('Count b − n + 1 for the car and mark four independent loops on the drawing.');
  S.handoff('two arrangements appear everywhere: elements in series and in parallel. KCL and KVL give their rules.');
  return { segs: [
    { waitBefore: 'pred', enter: function () { win(-1); race(0); }, sweep: function (f) { race(Math.min(1, f / 0.75)); }, beats: [[0.5, function () { S.show([l2, l3]); }], [0.82, function () { S.show(l1); l1.classList.add('now'); }]], wait: 'loops' },
    { enter: function () { race(1); S.show([l1, l2, l3]); l1.classList.remove('now'); }, beats: [[0.1, function () { win(0); }], [0.25, function () { win(1); }], [0.4, function () { win(2); }], [0.55, function () { win(3); }], [0.75, function () { win(4); S.show(l4); }]] },
    { enter: function () { race(1); win(4); S.show([l1, l2, l3, l4]); }, beats: [[0.1, function () { S.show(l5); l5.classList.add('now'); }]] }
  ] };
}

/** Slide 3: both dividers, derived. */
function slide3(S) {
  const dv = drawDividers(S);
  let car = null;
  /** Cut to the car's loads (cue ③). */
  const toCar = function () {
    dv.gs.style.display = 'none'; dv.gp.style.display = 'none'; dv.dots.style.display = 'none';
    if (!car) { car = carStage(S, CAR.IALT, null); car.tags({ c: 'val', H: 'val', F: 'val', E: 'val' }); car.glow(['B']); }
  };
  S.caption('Example dividers (values chosen for this slide), then the car’s three loads. Dot density ∝ current.');
  S.add(h('h3', { text: 'Voltage divider (series)' }));
  const vd = S.stepper([
    ['KCL: series elements share one current ', M.inl(M.i('i')), '.'],
    ['KVL: ', eqn([M.s('v', 's'), '=', M.i('i'), M.row(M.o('('), M.s('R', '1'), M.o('+'), M.o('⋯'), M.o('+'), M.s('R', 'N'), M.o(')'))])],
    ['Ohm: ', eqn([M.s('v', 'k'), '=', M.i('i'), M.s('R', 'k'), '⇒', M.s('v', 'k'), '=', M.s('v', 's'), M.frac(M.s('R', 'k'), M.row(M.s('R', '1'), M.o('+'), M.o('⋯'), M.o('+'), M.s('R', 'N')))])]
  ]);
  S.add(h('h3', { text: 'Current divider (parallel)' }));
  const cd = S.stepper([
    ['KVL: parallel elements share one voltage ', M.inl(M.i('v')), '.'],
    ['KCL: ', eqn([M.s('i', 's'), '=', M.i('v'), M.row(M.o('('), M.s('G', '1'), M.o('+'), M.o('⋯'), M.o('+'), M.s('G', 'N'), M.o(')'))])],
    ['Ohm: ', eqn([M.s('i', 'k'), '=', M.i('v'), M.s('G', 'k'), '⇒', M.s('i', 'k'), '=', M.s('i', 's'), M.frac(M.s('G', 'k'), M.row(M.s('G', '1'), M.o('+'), M.o('⋯'), M.o('+'), M.s('G', 'N')))])]
  ]);
  const s = carSolve(CAR.IALT), Gt = 1 / CAR.RH + 1 / CAR.RF + 1 / CAR.RE;
  const lc = S.line([h('b', { text: 'Car loads: ' }), f1(s.ic, 'A') + ' into G = 2/3, 1/6, 1/6 S gives ', h('span', { 'class': 'cH', text: f1(s.ic * (1 / CAR.RH) / Gt) }), ', ', h('span', { 'class': 'cF', text: f1(s.ic * (1 / CAR.RF) / Gt) }), ', ', h('span', { 'class': 'cE', text: f1(s.ic * (1 / CAR.RE) / Gt, 'A') }), '.'], true);
  S.step('Derive both dividers in three lines each, then check the car’s 8, 2, 2 split.');
  S.handoff('two voltage dividers side by side make one of the most useful circuits in measurement.');
  return { segs: [
    { enter: function () { dv.flow('s', true); dv.gp.classList.add('faded'); }, beats: [[0.15, function () { vd.show(1); }], [0.35, function () { vd.show(2); }], [0.55, function () { vd.show(3); }]] },
    { enter: function () { vd.show(3); dv.flow('s', false); dv.flow('p', true); dv.gp.classList.remove('faded'); dv.gs.classList.add('faded'); }, beats: [[0.15, function () { cd.show(1); }], [0.35, function () { cd.show(2); }], [0.6, function () { cd.show(3); }]] },
    { enter: function () { vd.show(3); cd.show(3); toCar(); S.show(lc); lc.classList.add('now'); } }
  ] };
}

/** Slide 4: a strain-gauge Wheatstone bridge. */
function slide4(S) {
  const br = drawBridge(S);
  let sl = null;
  sl = S.control(strainSlider(br));
  bridgeChips(S, br);
  S.caption('Quarter bridge: v_{s} = 10 V, R_{1} = R_{3} = R_{4} = 350 Ω, gauge R_{2} = R(1 + GF·ε), GF = 2. Ideal meter (draws no current).');
  S.line(['Gauge: ', eqn([M.s('R', '2'), '=', M.i('R'), M.row(M.o('('), M.n('1'), M.o('+'), M.t('GF'), M.o('·'), M.i('ε'), M.o(')')), M.sp(0.5), M.t('GF = 2')])]);
  const l1 = S.line(['Each side is a voltage divider; KVL around a → meter → b gives ', eqn([M.s('v', 'o'), '=', M.s('v', 'a'), '−', M.s('v', 'b')])], true);
  const l2 = S.line([eqn([M.s('v', 'o'), '=', M.s('v', 's'), M.row(M.o('('), M.frac(M.s('R', '2'), M.row(M.s('R', '1'), M.o('+'), M.s('R', '2'))), M.o('−'), M.frac(M.s('R', '4'), M.row(M.s('R', '3'), M.o('+'), M.s('R', '4'))), M.o(')'))]), ' ; ', eqn([M.s('v', 'o'), '=', M.n('0'), '⇔', M.s('R', '1'), M.s('R', '4'), '=', M.s('R', '2'), M.s('R', '3')]), ' (balance)'], true);
  S.add(S.question('vo', { type: 'num', title: 'Output at 1000 µε', label: 'Slide 4 v_{o} at 1000 µε', wait: true, unit: 'mV',
    q: 'With the divider formula, find v_{o} at ε = 1000 µε (in mV).',
    answer: 4.995, errors: [{ value: 0.7, branch: 'c3b_s4_07' }, { value: 20, branch: 'c3b_s4_20' }, { value: 10, branch: 'c3b_s4_10' }],
    right: 'Right: R_{2} = 350.7 Ω, v_{a} = 5.004995 V, v_{o} = 4.995 mV (≈ 5 mV).', wrong: 'Not yet. Find v_{a} with R_{2} = 350.7 Ω, then subtract v_{b} = 5 V.',
    solution: 'R_{2} = 350.7 Ω; v_{a} = 10 × 350.7/700.7 = 5.004995 V; v_{o} = 5.004995 − 5 = 4.995 mV.' }));
  const k = bridge(BR.EPS_KEY);
  const l3 = S.line(['At 1000 µε: R_{2} = ' + fN(k.R2, 1, 'Ω') + ', v_{a} = ' + fN(k.va, 6, 'V') + ', ', h('b', { 'class': 'cAlt' }, ['v_{o} = ' + fN(k.vo * 1e3, 3, 'mV')]), '. Small strain: v_{o} ≈ v_{s}·GF·ε/4 = ' + fN(k.approx * 1e3, 1, 'mV') + '.'], true);
  const rows = [0, 500, 1000, 2000].map(function (e) { const b = bridge(e); return h('tr', {}, [h('td', { text: String(e) }), h('td', { text: fN(b.R2, 3) }), h('td', { text: fN(b.vo * 1e3, 3) }), h('td', { text: fN(b.approx * 1e3, 1) })]); });
  const tb = h('table', { 'class': 'tb later' }, [h('tr', {}, [h('th', { text: 'ε (µε)' }), h('th', {}, ['R_{2} (Ω)']), h('th', {}, ['v_{o} (mV)']), h('th', {}, ['v_{s}·GF·ε/4 (mV)'])])].concat(rows));
  S.add(tb);
  S.step('Drag the strain slider and check the 5 mV result with the divider formula.');
  S.handoff('every value here is steady. Does KVL still hold when the voltages change all the time?');
  return { segs: [
    { enter: function () { br.arm(null); sl.set(0); }, sweep: function (f) { sl.set(Math.round(BR.EPS_KEY * Math.min(1, f / 0.8) / BR.EPS_STEP) * BR.EPS_STEP); } },
    { enter: function () { sl.set(0); }, beats: [[0.05, function () { br.arm('left'); }], [0.28, function () { br.arm('right'); S.show(l1); }], [0.55, function () { br.arm('both'); S.show(l2); }]], wait: 'vo' },
    { enter: function () { br.arm(null); S.show([l1, l2]); }, sweep: function (f) { sl.set(Math.round(BR.EPS_KEY * Math.min(1, f / 0.6) / BR.EPS_STEP) * BR.EPS_STEP); }, beats: [[0.65, function () { S.show([l3, tb]); l3.classList.add('now'); }]] }
  ] };
}

/** Slide 5: KVL at every instant (R–L). */
function slide5(S) {
  const w = drawRL(S);
  rlControls(S, w);
  S.caption('Series R–L with a sinusoidal source; the three voltages over two periods. Values are instantaneous (V).');
  S.line(['Peaks: ', h('span', { 'class': 'cIc' }, ['v_{R} 6 V']), ', ', h('span', { 'class': 'cAlt' }, ['v_{L} 8 V']), ', ', h('span', { 'class': 'cIr' }, ['v_{s} 10 V']), '. 6 + 8 ≠ 10: the peaks occur at different times.']);
  S.add(S.question('sum', { type: 'num', title: 'Check one instant', label: 'Slide 5 v_{R} + v_{L} at the paused cursor', wait: true, unit: 'V', abs: 0.15,
    q: 'Pause the cursor anywhere (or leave it where it stopped). Read v_{R} and v_{L} on the strip and add them: v_{R} + v_{L} = ?',
    answer: function () { return w.s.vR + w.s.vL; }, errors: [{ value: 14, branch: 'c3b_s5_14' }],
    right: function () { return 'Right: ' + f1(w.s.vR) + ' + ' + f1(w.s.vL) + ' = ' + f1(w.s.vs, 'V') + ', which is v_{s} at this instant.'; },
    wrong: function () { return 'Not yet. At ωt = ' + Math.round(w.s.theta) + '° add the two strip values v_{R} and v_{L}.'; },
    solution: function () { return 'v_{R} + v_{L} = ' + f1(w.s.vR) + ' + ' + f1(w.s.vL) + ' = ' + f1(w.s.vs, 'V') + ' = v_{s}.'; } }));
  const l2 = S.line([h('b', { text: 'At every instant: ' }), eqn([M.s('v', 's'), M.row(M.o('('), M.i('t'), M.o(')')), '=', M.c('cIc', M.s('v', 'R')), M.row(M.o('('), M.i('t'), M.o(')')), '+', M.c('cAlt', M.s('v', 'L')), M.row(M.o('('), M.i('t'), M.o(')'))]), '. KVL is a statement about instantaneous voltages, so it holds for time-varying circuits.'], true);
  const l3 = S.line(['Phasors later turn this into ', eqn([M.n('10'), '=', M.row(M.o('|'), M.n('6'), M.o('+'), M.i('j'), M.n('8'), M.o('|'))]), '.'], true);
  S.step('Pause the cursor anywhere and check the sum by hand.');
  S.handoff('time to use both laws together.');
  return { segs: [
    { enter: function () { w.play(true); }, beats: [[0.97, function () { w.play(false); }]], wait: 'sum' },
    { enter: function () { w.play(true); }, beats: [[0.2, function () { S.show(l2); l2.classList.add('now'); }], [0.75, function () { S.show(l3); }]] }
  ] };
}

/** Slide 6: blower switch; Your turn; exit ticket. */
function slide6(S) {
  let sw = null;
  const car = carStage(S, CAR.IALT, function (c) {
    sw = S.control(segmented({ label: 'Blower', options: [{ value: true, label: 'on' }, { value: false, label: 'off' }], value: true, onChange: function (v) { c.set({ on: { F: v } }); } }));
  }, { blowerSwitch: true });
  const cnt = svgText(car.top, 670, 24, '', 'lbl t-ic t-bold', 'end');
  car.more = function (s) { cnt.textContent = 'independent loops: b − n + 1 = ' + s.b + ' − ' + s.n + ' + 1 = ' + (s.b - s.n + 1); };
  car.set({});
  S.subtabs([
    { name: 'Your turn', render: function (el) {
      el.appendChild(h('p', {}, ['The blower is switched off (open), I_{alt} = 18 A.']));
      el.appendChild(makeQuestion(S.store, 'y1', { type: 'num', title: 'a. Loops', label: 'Your turn a: independent loops, blower off', unit: 'loops', tol: 0.001,
        q: 'Use b − n + 1 to count the independent loops now.', answer: 3, errors: [{ value: 4, msg: 'Four is the count with the blower on. One branch is gone: b = 6.', tol: 0.001 }],
        right: 'Right: 6 − 4 + 1 = 3.', wrong: 'Not yet. Count the branches that remain, then b − n + 1.', solution: 'b − n + 1 = 6 − 4 + 1 = 3.' }));
      el.appendChild(makeQuestion(S.store, 'y2', { type: 'num', title: 'b. Headlamps', label: 'Your turn b: headlamp current', unit: 'A',
        q: 'Suppose ' + YT_IB + ' A enters node B. Current divider between the headlamps (1.5 Ω) and the ECU (6 Ω): headlamp current?',
        answer: 8, errors: [{ value: 2, branch: 'c3b_s6_rev' }], right: 'Right: 10 × (2/3)/(2/3 + 1/6) = 8 A.', wrong: 'Not yet. i_{k} = i_{s}·G_{k}/(G_{1} + G_{2}).', solution: 'G = 2/3 S and 1/6 S; i_{H} = 10 × (2/3)/(5/6) = 8 A.' }));
      el.appendChild(makeQuestion(S.store, 'y3', { type: 'num', title: 'c. ECU', label: 'Your turn c: ECU current', unit: 'A',
        q: 'And the ECU current?', answer: 2, errors: [{ value: 8, branch: 'c3b_s6_rev' }], right: 'Right: 10 × (1/6)/(5/6) = 2 A; 8 + 2 = 10 A (KCL).', wrong: 'Not yet. Same divider, the ECU’s conductance.', solution: 'i_{E} = 10 × (1/6)/(5/6) = 2 A.' }));
    } },
    { name: 'Exit ticket 1–2', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'x1', { type: 'num', title: '1', label: 'Exit 1 independent KVL equations', unit: 'equations', tol: 0.001,
        q: 'A network has 5 nodes and 8 branches. How many independent KVL equations?', answer: 4, errors: [{ value: 5, msg: 'Five is b − n + 2. Use b − n + 1.', tol: 0.001 }],
        right: 'Right: 8 − 5 + 1 = 4.', wrong: 'Not yet. Use b − n + 1.', solution: 'b − n + 1 = 8 − 5 + 1 = 4.' }));
      el.appendChild(makeQuestion(S.store, 'x2a', { type: 'num', title: '2a', label: 'Exit 2 current in 2 Ω', unit: 'A',
        q: '3 A divides between 2 Ω and 6 Ω in parallel. Current in the 2 Ω resistor?', answer: 2.25, errors: [{ value: 0.75, branch: 'c3b_x2_rev' }],
        right: 'Right: 3 × (1/2)/(1/2 + 1/6) = 2.25 A.', wrong: 'Not yet. Divide in proportion to conductance.', solution: 'i = 3 × 0.5/0.6667 = 2.25 A.' }));
      el.appendChild(makeQuestion(S.store, 'x2b', { type: 'num', title: '2b', label: 'Exit 2 current in 6 Ω', unit: 'A',
        q: 'Current in the 6 Ω resistor?', answer: 0.75, errors: [{ value: 2.25, branch: 'c3b_x2_rev' }],
        right: 'Right: 0.75 A; 2.25 + 0.75 = 3 A.', wrong: 'Not yet. The two currents must add to 3 A.', solution: 'i = 3 × (1/6)/0.6667 = 0.75 A.' }));
    } },
    { name: 'Exit ticket 3–4', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'x3', { type: 'num', title: '3', label: 'Exit 3 quarter-bridge output', unit: 'mV',
        q: 'A quarter bridge: 5 V excitation, 120 Ω gauge, GF = 2.1, 500 µε. Estimate v_{o} (in mV).', answer: 1.3125, errors: [{ value: 5.25, branch: 'c3b_x3_525' }, { value: 2.625, branch: 'c3b_x3_263' }],
        right: 'Right: 5 × 2.1 × 500 × 10⁻⁶ / 4 ≈ 1.31 mV.', wrong: 'Not yet. v_{o} ≈ v_{s}·GF·ε/4.', solution: 'v_{o} ≈ 5 × 2.1 × 0.0005 / 4 = 1.31 mV.' }));
      el.appendChild(makeQuestion(S.store, 'x4', { type: 'choice', title: '4', label: 'Exit 4 basis of KVL',
        q: 'KVL follows from which physical law?',
        options: [{ label: 'Conservation of charge', msg: 'Charge gives KCL. KVL comes from energy.' }, { label: 'Conservation of energy', good: true, msg: 'Right: a charge carried round a closed path gains no net energy.' }, { label: 'Ohm’s law', msg: 'KVL holds for every element, not only resistors.' }] }));
      el.appendChild(exportBox());
    } }
  ], 's6');
  S.step('Solve the Your turn, then the exit ticket (two pages).');
  S.handoff('(C4) every element here gives or takes power. Which ones, and does it all balance?');
  return { segs: [
    { enter: function () { car.glow([]); sw.set(true); }, beats: [[0.12, function () { sw.set(false); }]] },
    { enter: function () { sw.set(false); car.glow(['B']); } }
  ] };
}

/** Summary. */
function slideSummary(S) {
  buildSummary(S, {
    equations: [
      { label: 'KVL, from conservation of energy', slide: 1, math: function () { return eqn([M.row(M.sum(M.row(M.i('m'), M.o('='), M.n('1')), M.i('M')), M.s('v', 'm'), M.o('('), M.i('t'), M.o(')')), '=', M.n('0')]); } },
      { label: 'Path independence (car)', slide: 2, math: function () { return eqn([M.s('v', 'A'), '=', M.n('12.6'), M.unit('V'), M.t(' by both routes')]); } },
      { label: 'Independent loops', slide: 2, math: function () { return eqn([M.i('b'), '−', M.i('n'), '+', M.n('1')]); } },
      { label: 'Voltage divider', slide: 3, math: function () { return eqn([M.s('v', 'k'), '=', M.s('v', 's'), M.frac(M.s('R', 'k'), M.row(M.o('∑'), M.i('R')))]); } },
      { label: 'Current divider', slide: 3, math: function () { return eqn([M.s('i', 'k'), '=', M.s('i', 's'), M.frac(M.s('G', 'k'), M.row(M.o('∑'), M.i('G')))]); } },
      { label: 'Quarter bridge, small strain', slide: 4, math: function () { return eqn([M.s('v', 'o'), '≈', M.frac(M.row(M.s('v', 's'), M.t('GF'), M.i('ε')), M.n('4'))]); } },
      { label: 'At every instant', slide: 5, math: function () { return eqn([M.s('v', 's'), M.row(M.o('('), M.i('t'), M.o(')')), '=', M.s('v', 'R'), M.row(M.o('('), M.i('t'), M.o(')')), '+', M.s('v', 'L'), M.row(M.o('('), M.i('t'), M.o(')'))]); } }
    ],
    nextNote: 'C4 · power and the passive sign convention: every element here gives or takes power. Which ones, and does it all balance?'
  });
  return { segs: [] };
}

/* ═══ LAB ═══ car loops · bridge · R–L, on the same models */
const LOOPS = {                            /* node walk (clockwise) and the element between each pair of nodes */
  W1: { name: 'battery · alternator', path: [[70, 270], [70, 60], [170, 60], [170, 270], [70, 270]], walk: [['0', 'n1', 'EMF'], ['n1', 'A', 'r_{b}'], ['A', '0', 'alternator']] },
  W2: { name: 'alternator · cable · headlamps', path: [[170, 270], [170, 60], [400, 60], [400, 270], [170, 270]], walk: [['0', 'A', 'alternator'], ['A', 'B', 'cable'], ['B', '0', 'headlamps']] },
  W3: { name: 'headlamps · blower', path: [[400, 270], [400, 60], [500, 60], [500, 270], [400, 270]], walk: [['0', 'B', 'headlamps'], ['B', '0', 'blower']] },
  W4: { name: 'blower · ECU', path: [[500, 270], [500, 60], [600, 60], [600, 270], [500, 270]], walk: [['0', 'B', 'blower'], ['B', '0', 'ECU']] },
  outer: { name: 'outer loop', path: [[70, 270], [70, 60], [600, 60], [600, 270], [70, 270]], walk: [['0', 'n1', 'EMF'], ['n1', 'A', 'r_{b}'], ['A', 'B', 'cable'], ['B', '0', 'ECU']] }
};
const LIVE = { ialt: CAR.IALT, on: { H: true, F: true, E: true }, loop: 'W1', eps: 0, theta: 0, seen: {} };   /* Lab and Experiments share one state */
/** Node potential of the car solution s. */
function nodeV(s, n) { return n === '0' ? 0 : n === 'n1' ? s.vn1 : n === 'A' ? s.vA : s.vB; }
/** Clear the figure, strip and animations for a new Lab view (shell state). */
function freshStage(S) { clear(S.svg); clear(S.strip); S.strip.hidden = false; anim.fns = []; syncLoop(); S.svg.setAttribute('viewBox', '0 0 680 320'); }
/** The car with alternator slider, load switches, loop choice, walking arrow and live KVL sum in the given board element. */
function labCar(S, el, onChange) {
  freshStage(S);
  let wk = null;
  const wg = S.g('');
  const car = carStage(S, LIVE.ialt, function (c) {
    S.control(slider({ label: 'I_{alt}', aria: 'Alternator current I alt in amperes', min: 0, max: CAR.IALT_MAX, step: CAR.IALT_STEP, value: LIVE.ialt, show: function (v) { return f1(v, 'A'); }, onInput: function (v) { LIVE.ialt = v; c.set({ ialt: v }); } }));
    ['H', 'F', 'E'].forEach(function (k) { S.control(segmented({ label: LOAD_NAME[k], options: [{ value: true, label: 'on' }, { value: false, label: 'off' }], value: LIVE.on[k], onChange: function (v) { LIVE.on[k] = v; const o = {}; o[k] = v; c.set({ on: o }); } })); });
  });
  car.flows(false);
  [['W1', 135, 250], ['W2', 300, 112], ['W3', 452, 104], ['W4', 552, 104]].forEach(function (w) { svgText(car.top, w[1], w[2], w[0], 'lbl t-ic t-bold'); });
  const out = h('div', { 'class': 'col' });
  /** Show the KVL terms of the chosen loop and their sum. */
  const sum = function (s) {
    clear(out);
    const L = LOOPS[LIVE.loop];
    let tot = 0;
    const tr = L.walk.map(function (w) { const v = nodeV(s, w[0]) - nodeV(s, w[1]); tot += v; return h('tr', {}, [h('td', { 'class': 'l' }, [w[2]]), h('td', { text: v >= 0 ? 'drop' : 'rise' }), h('td', { text: (v >= 0 ? '+' : '') + f1(v, 'V') })]); });
    out.appendChild(h('table', { 'class': 'tb' }, [h('tr', {}, [h('th', { text: 'element (walk order)' }), h('th', { text: 'arrow meets' }), h('th', { text: 'term' })])].concat(tr)));
    out.appendChild(h('div', { 'class': 'bline' }, [h('b', { text: 'Σ v around the ' + L.name + ' = ' + f1(tot, 'V') })]));
    if (onChange) onChange(s, tot);
  };
  car.more = sum;
  el.appendChild(segmented({ label: 'Loop', options: Object.keys(LOOPS).map(function (k) { return { value: k, label: k === 'outer' ? 'outer' : k }; }), value: LIVE.loop,
    onChange: function (v) { LIVE.loop = v; clear(wg); wk = walker(wg, LOOPS[v].path, 'walk'); car.set({}); } }).el);
  el.appendChild(out);
  wk = walker(wg, LOOPS[LIVE.loop].path, 'walk');
  let d = 0;
  S.animate(function (dt) { d += dt * 1080 / WALK_S; if (wk) wk.place(motionOK() ? d % wk.len : wk.len * 0.4); });
  car.set({ ialt: LIVE.ialt, on: LIVE.on });
  return car;
}
/** The bridge with its strain slider; board element shows exact against the estimate. */
function labBridge(S, el) {
  freshStage(S);
  const br = drawBridge(S);
  const sl = S.control(slider({ label: 'Strain ε', aria: 'Strain in microstrain', min: 0, max: BR.EPS_MAX, step: BR.EPS_STEP, value: LIVE.eps, show: function (v) { return v + ' µε'; }, onInput: function (v) { LIVE.eps = v; br.set(v); } }));
  bridgeChips(S, br);
  const p = h('p');
  const old = br.onChange;
  br.onChange = function (s) { old(s); clear(p); p.appendChild(rich('Exact v_{o} = ' + fN(s.vo * 1e3, 3, 'mV') + '; estimate v_{s}·GF·ε/4 = ' + fN(s.approx * 1e3, 3, 'mV') + (s.eps ? ' (estimate high by ' + fN((s.approx - s.vo) / s.vo * 100, 2, '%') + ')' : '') + '.')); };
  el.appendChild(p);
  sl.set(LIVE.eps);
  return br;
}
/** The R–L waveforms with the cursor controls. */
function labRL(S, el) {
  freshStage(S);
  const w = drawRL(S);
  rlControls(S, w);
  w.slider.set(LIVE.theta);
  const old = w.onChange;
  w.onChange = function (s) { old(s); LIVE.theta = s.theta; };
  el.appendChild(h('p', {}, ['Move or pause the cursor. The strip shows v_{R}, v_{L}, v_{s} and v_{R} + v_{L} at the cursor: the last two always agree.']));
  return w;
}
const LAB = { title: 'Car loops, the bridge and the R–L waveforms, live', build: function (S) {
  S.subtabs([
    { name: 'Car loops', render: function (el) { labCar(S, el); } },
    { name: 'Bridge', render: function (el) { labBridge(S, el); } },
    { name: 'R–L', render: function (el) { labRL(S, el); } }
  ], 'lab');
  S.step('Pick any loop and change the alternator current or the loads: the KVL sum stays at 0.0 V.');
} };

/* ═══ EXPERIMENTS ═══ */
const EXP = { title: 'Experiments on the three models', build: function (S) {
  S.subtabs([
    { name: '1 · any loop', render: function (el) {
      const note = h('p', { 'class': 'cMute' });
      el.appendChild(makeQuestion(S.store, 'e1', { type: 'goal', title: 'Experiment 1', label: 'Experiment 1 KVL at three settings',
        q: 'Pick any loop. Set three different alternator currents and look at the sum each time. Press Check after the third.',
        check: function () { const n = Object.keys(LIVE.seen).length; return n >= 3 ? { ok: true, msg: 'Seen at ' + n + ' settings: the sum was 0.0 V every time.' } : { ok: false, msg: 'So far ' + n + ' setting' + (n === 1 ? '' : 's') + '. Move the slider to a new value.' }; } }));
      el.appendChild(note);
      labCar(S, el, function (s, tot) { if (Math.abs(tot) < ZERO_SHOW) LIVE.seen[f1(s.ialt) + LIVE.loop] = true; note.textContent = 'Settings seen with a zero sum: ' + Object.keys(LIVE.seen).length + '.'; });
    } },
    { name: '2 · 2 mV', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'e2', { type: 'goal', title: 'Experiment 2', label: 'Experiment 2 strain for 2 mV',
        q: 'Find the strain that gives v_{o} = 2 mV. Press Check, then compare the exact v_{o} with v_{s}·GF·ε/4.',
        check: function () { const b = bridge(LIVE.eps); return Math.abs(b.vo * 1e3 - 2) < 0.02 ? { ok: true, msg: 'ε = ' + LIVE.eps + ' µε gives ' + fN(b.vo * 1e3, 3, 'mV') + '; the estimate says ' + fN(b.approx * 1e3, 3, 'mV') + '.' } : { ok: false, msg: 'v_{o} = ' + fN(b.vo * 1e3, 3, 'mV') + '. Move the strain ' + (b.vo * 1e3 < 2 ? 'up.' : 'down.') }; } }));
      labBridge(S, el);
    } },
    { name: '3 · peak of v_{R}', render: function (el) {
      el.appendChild(makeQuestion(S.store, 'e3', { type: 'goal', title: 'Experiment 3', label: 'Experiment 3 v_{R} at its peak',
        q: 'Pause the cursor where v_{R} is at its peak. Read v_{L} and v_{s} and check KVL. Press Check.',
        check: function () { const s = rl(LIVE.theta); return Math.abs(s.vR - RL.VR) < 0.02 ? { ok: true, msg: 'At ωt = ' + LIVE.theta + '°: v_{R} = ' + f1(s.vR, 'V') + ', v_{L} = ' + f1(s.vL, 'V') + ', v_{s} = ' + f1(s.vs, 'V') + '. 6 + 0 = 6: KVL holds, and v_{s} is not at its peak.' } : { ok: false, msg: 'v_{R} = ' + f1(s.vR, 'V') + ' at ωt = ' + LIVE.theta + '°. Its peak is 6.0 V.' }; } }));
      labRL(S, el);
    } }
  ], 'exp');
  S.step('Work the three experiments; each switches the stage to its model.');
} };

/* ═══ LECTURE ═══ */
const LECTURE = {
  id: 'C3b', title: 'Kirchhoff’s Voltage Law',
  preQuestions: ['Why must the voltages around a closed loop add to zero?', 'Two 6 V and 8 V sinusoids are in series. Is the total peak always 14 V?', 'A circuit has 4 nodes and 7 branches. How many independent loop equations does it give?'],
  slides: [
    { kind: 'open', title: 'Kirchhoff’s voltage law, derived and used: the car, two dividers and a strain gauge', build: slideOpen },
    { kind: 'teach', title: 'Where KVL comes from: energy around a closed path', build: slide1, viewBox: '0 0 680 440' },
    { kind: 'teach', title: 'Path independence and how many loops you need', build: slide2 },
    { kind: 'teach', title: 'Both dividers, derived', build: slide3 },
    { kind: 'teach', title: 'A strain-gauge Wheatstone bridge', build: slide4 },
    { kind: 'teach', title: 'KVL at every instant', build: slide5 },
    { kind: 'teach', title: 'Your turn and exit ticket', build: slide6 },
    { kind: 'summary', title: 'Summary: Kirchhoff’s voltage law', build: slideSummary }
  ],
  lab: LAB, exp: EXP
};
