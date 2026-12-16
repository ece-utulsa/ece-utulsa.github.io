/* TOC (this file): PAGE — guided design, test bench, lessons and homework for the 5 hp, 240 V, 1750 rpm rating.
 *  CONSTANTS · DOM HELPERS · FORMATTING · DESIGN STATE AND SOLVE · DECISIONS · DECISION CARD ·
 *  RESULTS STRIP · CHECKS TABLE · VIEW: CROSS SECTION · VIEW: SLOT DETAIL · VIEW: WINDING ·
 *  VIEW: B–H CHART · CHARTS · TESTS · VIEW: TEST BENCH · VIEW: POWER FLOW · VIEW: TESTS AND SCORE ·
 *  TEST CERTIFICATE · LESSON LAYER (what this changes, prediction log, lessons, homework) · DATA PAGE · START
 * Uses the engine functions (engine/*.js), which the build puts in the same scope.
 * Units: SI inside; mm with inches beside on screen; speed in rpm. Motor convention for currents.
 */

/* ═══ CONSTANTS ═══ */
const SVG_NS = 'http://www.w3.org/2000/svg';
const M_TO_MM = 1000;
const MM_PER_IN = 25.4;
const PREDICT_SAME_BAND = 0.01;        // "about the same" = speed within ±1 % (placeholder threshold)
const RATED_SPEED_RPM = 1750;          // base speed, fixed [Brief §Defaults]
const CATALOG_I_L = [{ who: 'GE', amps: 17.2 }, { who: 'Baldor', amps: 17.7 }]; // A, catalog 5 hp 240 V motors [Brief §Step 1]
const WIND_STEP_MS = 220;              // winding animation: one coil per this many ms
const B_COLOR_MAX_T = 2.0;             // colour scale for flux density runs 0 to this, T
const RESULT_CACHE_MAX = 60;           // designs kept in the result cache
const CONTROL_RANGES = {               // Doug's ruling 16 Dec 2026: proposed ranges, marked as placeholders
  T_c: [1, 6], armAWG: [12, 20], N_F: [1000, 4000, 100], fieldAWG: [22, 28]
};
const OPEN_DECISIONS = [1, 5, 6, 7, 8, 9, 11]; // Guided level [Brief §Defaults]
const REFERENCE_CHOICE = Object.freeze({ N_layer: 2, S: 39, windingType: 'wave', plex: 1, T_c: 3, armAWG: 14, N_F: 2200, fieldAWG: 25 });
const CURVE_STYLE = {
  M19_29ga: { color: '#1f5fa8', dash: '', name: 'M-19, 29 ga (armature, poles)' },
  Steel1020: { color: '#b8692e', dash: '8 4', name: '1020 steel (frame)' },
  SteelCastingAsCast: { color: '#3d7a1f', dash: '3 3', name: 'Steel casting, as cast' },
  GrayCastIronAsCast: { color: '#6b3fa0', dash: '10 3 2 3', name: 'Gray cast iron, as cast' }
};
const PATH_COLORS = ['#1f5fa8', '#c0392b', '#2e8b57', '#8e44ad', '#d4880f', '#16a2b8', '#7f5539', '#5d6d7e'];
const BH_LOG_H = [10, 3e5];            // A/m, log axis range
const BH_LIN_H_MIN = 20000;            // A/m, smallest linear axis range
const BH_B_MAX = 2.3;                  // T, chart top

const DECISIONS = [
  { no: 1, title: 'Motor size and terminal voltage', trade: 'Sets every later target', live: 'Rated torque and estimated current' },
  { no: 2, title: 'Poles and air gap', trade: 'Small gap saves field copper but is harder to build', live: 'Field ampere-turns' },
  { no: 3, title: 'Rotor diameter and length', trade: 'Wide and short, or narrow and long', live: 'D²L, surface speed' },
  { no: 4, title: 'Slots', trade: 'More slots run smoother but leave thin teeth', live: 'Tooth flux density on the B–H curve' },
  { no: 5, title: 'Single or double layer', trade: 'Coil count against simplicity', live: 'Volts per commutator bar' },
  { no: 6, title: 'Lap or wave', trade: 'Parallel paths against wire size', live: 'Paths a, brush arms' },
  { no: 7, title: 'Simplex, duplex or triplex', trade: 'More paths and more complicated connections', live: 'Does the winding close?' },
  { no: 8, title: 'Turns per coil', trade: 'Turns set speed', live: 'E_{A} and no-load speed' },
  { no: 9, title: 'Armature wire gauge', trade: 'Copper loss against slot space', live: 'R_{A}, slot fill, current density' },
  { no: 10, title: 'Commutator and brushes', trade: 'Low drop against good commutation', live: 'Commutation voltage, friction loss' },
  { no: 11, title: 'Poles, field coil and field wire', trade: 'Gauge sets ampere-turns; turns set loss', live: 'Flux, coil fit' },
  { no: 12, title: 'Frame steel and thickness', trade: 'Weight against saturation', live: 'Frame flux density on the B–H curve' },
  { no: 13, title: 'Shaft, bearings and fan', trade: 'Stiffness and cooling against friction and windage', live: 'Deflection, bearing life, loss' },
  { no: 14, title: 'Housing and fasteners', trade: 'Mounting, guarding, access', live: 'Fit and bolt loads' }
];

/* ═══ DOM HELPERS ═══ */

/** Create an HTML element; attrs may hold on<event> handlers; children are nodes or strings. */
function el(tag, attrs, ...children) {
  const e = document.createElement(tag);
  setAttrs(e, attrs);
  for (const c of children.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}

/** Create an SVG element with attributes and children. */
function sv(tag, attrs, ...children) {
  const e = document.createElementNS(SVG_NS, tag);
  setAttrs(e, attrs);
  for (const c of children.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}

/** Apply attributes and event handlers to an element. */
function setAttrs(e, attrs) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
}

/** Text with subscripts written as X_{sub}, returned as a span. */
function mt(str) {
  const span = el('span');
  const parts = String(str).replace(/_([A-Za-z]\w*)/g, '_{$1}').split(/_\{([^}]*)\}/);
  parts.forEach((p, i) => { if (p) span.append(i % 2 ? el('sub', null, p) : p); });
  return span;
}

/** Replace the children of a node. */
function fill(node, ...children) { node.replaceChildren(); for (const c of children.flat(Infinity)) if (c) node.append(c); }

/* ═══ FORMATTING ═══ */

/** Number with fixed decimals and thousands separators. */
function fx(v, dp) { return Number(v).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }); }

/** Length in metres shown as mm with inches beside. */
function mmIn(m, dp) { const mm = m * M_TO_MM; return fx(mm, dp === undefined ? 1 : dp) + ' mm (' + fx(mm / MM_PER_IN, 3) + ' in)'; }

/** Plain-words version of an engine flag. */
function flagText(f) {
  const m = /^B above data on (\w+) \(([\d.]+) T > ([\d.]+) T\)/.exec(f);
  if (m) return 'Flux density ' + m[2] + ' T is above the measured B–H data for ' + (BH_CURVES[m[1]] ? BH_CURVES[m[1]].label : m[1]) +
    ' (top point ' + m[3] + ' T). H is extended with the slope of air above the last data point (ruling 16 Dec 2026); the result is less certain there.';
  return f;
}

/* ═══ DESIGN STATE AND SOLVE ═══ */
const state = {
  committed: Object.assign({}, REFERENCE_CHOICE),  // the design as locked so far
  trial: Object.assign({}, REFERENCE_CHOICE),      // the current decision's trial
  current: 1, phase: 'ask', prediction: null,
  locked: new Set(), history: [],
  view: 'section', colorByB: false, selPart: 'frame', bhLog: true, bhSel: 'teeth',
  wind: { step: null, playing: false, last: 0, raf: 0 },
  dataOpen: false
};
const cache = new Map();

/** Engine design object for a set of guided choices; everything else at the reference. */
function designOf(ch) {
  return withChanges({ N_layer: ch.N_layer, S: ch.S, windingType: ch.windingType, plex: ch.plex, T_c: ch.T_c,
    A_w: awgArea(ch.armAWG), N_F: ch.N_F, A_fw: awgArea(ch.fieldAWG) });
}

/** Solve a design at rated output (5 hp) and run its checks; cached by choice. */
function evaluate(ch) {
  const key = JSON.stringify(ch);
  if (cache.has(key)) return cache.get(key);
  const d = designOf(ch);
  let op = null, err = null;
  try { op = atShaftPower(d, d.P_rated_W, {}); } catch (e) { err = e.message; }
  let chk;
  try { chk = designChecks(d, op, err); } catch (e) { chk = { checks: [], error: e.message }; }
  const r = { ch, d, op, err, chk, w: windingLayout(d), gm: magneticGeometry(d), fc: fieldCoil(d, T_RATED_WINDING_C) };
  r.status = worstStatus(chk.checks);
  if (cache.size >= RESULT_CACHE_MAX) cache.delete(cache.keys().next().value);
  cache.set(key, r);
  return r;
}

/** Worst status over a list of checks: 'fail' > 'warn' > 'ok'. */
function worstStatus(checks) {
  if (checks.some(c => c.status === 'fail')) return 'fail';
  if (checks.some(c => c.status === 'warn')) return 'warn';
  return 'ok';
}

/** The design on screen: the trial once shown, else the locked design. */
function shown() { return evaluate(state.phase === 'shown' ? state.trial : state.committed); }

/** Whether the trial differs from the locked design. */
function trialChanged() { return JSON.stringify(state.trial) !== JSON.stringify(state.committed); }

/** Decision record by number. */
function decision(no) { return DECISIONS.find(x => x.no === no); }

/** Redraw everything once (one redraw per interaction). */
function render() {
  if (state.dataOpen) return;
  renderPath(); renderDecision(); renderResults(); renderView(); renderChecks();
  const done = OPEN_DECISIONS.filter(n => state.locked.has(n)).length;
  document.getElementById('progress').textContent = 'Locked ' + done + ' of ' + OPEN_DECISIONS.length + ' open decisions';
}

/** Start a new trial from the locked design (used when a control changes or on revise). */
function setTrial(changes) {
  Object.assign(state.trial, changes);
  state.phase = 'ask'; state.prediction = null;
  render();
}

/** Go to a decision. */
function goTo(no) {
  state.current = no;
  state.trial = Object.assign({}, state.committed);
  state.phase = 'ask'; state.prediction = null;
  render();
  document.getElementById('decision').focus();
}

/** Record a prediction and show the trial. */
function predict(p) { logPrediction(state.current, p); state.prediction = p; state.phase = 'shown'; resetWinding(); render(); }

/** Lock the current decision with the trial (not when red). */
function lockDecision() {
  const r = evaluate(state.trial);
  if (r.status === 'fail' && state.current !== 1) return;
  state.history.push({ committed: Object.assign({}, state.committed), locked: new Set(state.locked), current: state.current });
  state.committed = Object.assign({}, state.trial);
  state.locked.add(state.current);
  const next = OPEN_DECISIONS.find(n => !state.locked.has(n));
  goTo(next === undefined ? state.current : next);
}

/** Keep a red trial, unlocked, and go to another decision to fix it. */
function keepAndGo(no) {
  state.history.push({ committed: Object.assign({}, state.committed), locked: new Set(state.locked), current: state.current });
  state.committed = Object.assign({}, state.trial);
  state.locked.delete(state.current);
  goTo(no);
}

/** Undo the last lock. */
function undoLock() {
  const h = state.history.pop();
  if (!h) return;
  state.committed = h.committed; state.locked = h.locked;
  goTo(h.current);
}

/** Start again from the reference motor; undo brings the design back. */
function restart() {
  state.history.push({ committed: Object.assign({}, state.committed), locked: new Set(state.locked), current: state.current });
  state.committed = Object.assign({}, REFERENCE_CHOICE);
  state.locked = new Set();
  goTo(1);
}

/* ═══ DECISIONS ═══ */

/** Radio group control. */
function radios(name, legend, options, value, onPick) {
  return el('fieldset', null, el('legend', null, mt(legend)),
    options.map(o => el('label', null,
      el('input', { type: 'radio', name, value: String(o.value), checked: o.value === value, disabled: o.disabled,
        onchange: () => onPick(o.value) }), ' ', o.label)));
}

/** Labelled select over a whole-number range. */
function rangeSelect(id, label, range, value, fmt, onPick) {
  const [lo, hi, step] = range;
  const opts = [];
  for (let v = lo; v <= hi; v += (step || 1)) opts.push(el('option', { value: v, selected: v === value }, fmt(v)));
  return el('p', null, el('label', { for: id }, mt(label), ' '),
    el('select', { id, onchange: e => onPick(Number(e.target.value)) }, opts));
}

/** Controls for an open decision. */
function controlsFor(no) {
  const t = state.trial;
  switch (no) {
    case 5: return [
      radios('layers', 'Layers', [{ value: 2, label: 'Double layer (normal)' }, { value: 1, label: 'Single layer' }], t.N_layer, v => setTrial({ N_layer: v })),
      radios('slots', 'Slots S (decision 4 offers 38 or 39 here)', [{ value: 39, label: 'S = 39' }, { value: 38, label: 'S = 38' }], t.S, v => setTrial({ S: v })),
      el('p', { class: 'note' }, 'Coil sides per layer u = 3 stays at the reference value.')];
    case 6: return [radios('lapwave', 'Winding type', [{ value: 'wave', label: 'Wave' }, { value: 'lap', label: 'Lap' }], t.windingType, v => setTrial({ windingType: v }))];
    case 7: return [radios('plex', 'Plex m', [{ value: 1, label: 'Simplex (m = 1)' }, { value: 2, label: 'Duplex (m = 2)' },
      { value: 3, label: 'Triplex (m = 3), uncommon' }], t.plex, v => setTrial({ plex: v }))];
    case 8: return [rangeSelect('tc', 'Turns per coil T_c', CONTROL_RANGES.T_c, t.T_c, v => String(v), v => setTrial({ T_c: v })),
      el('p', { class: 'note' }, 'Range 1 to 6 is a placeholder (see the data page).')];
    case 9: return [rangeSelect('awgA', 'Armature wire', CONTROL_RANGES.armAWG, t.armAWG,
      v => 'AWG ' + v + ' — ' + fx(awgArea(v) * 1e6, 3) + ' mm²', v => setTrial({ armAWG: v })),
      el('p', { class: 'note' }, 'Range AWG 12 to 20 is a placeholder (see the data page). Copper only in this release.')];
    case 11: return [rangeSelect('nf', 'Field turns per pole N_F', CONTROL_RANGES.N_F, t.N_F, v => fx(v, 0), v => setTrial({ N_F: v })),
      rangeSelect('awgF', 'Field wire', CONTROL_RANGES.fieldAWG, t.fieldAWG,
        v => 'AWG ' + v + ' — ' + fx(awgArea(v) * 1e6, 4) + ' mm²', v => setTrial({ fieldAWG: v })),
      el('p', { class: 'note' }, 'Ranges are placeholders (see the data page). Pole body, pole height and coil height stay at the reference values.')];
    default: return [];
  }
}

/** One or two sentences and the equation with live values for an open decision. */
function explainFor(no, r) {
  const d = r.d, w = r.w, op = r.op;
  const eq = s => el('div', { class: 'eq' }, mt(s));
  const nLine = op ? 'n = 60 a E_{A} / (P Z Φ) = 60 × ' + w.a + ' × ' + fx(op.E_A, 1) + ' / (' + d.P + ' × ' + w.Z + ' × ' + fx(op.phi * 1e3, 3) + ' mWb) = ' + fx(op.n, 0) + ' rpm'
    : 'n = 60 a E_{A} / (P Z Φ): this design does not run at 5 hp';
  switch (no) {
    case 5: return [el('p', null, 'The layers and the slot count set the number of coils, which is also the number of commutator bars. Fewer bars means more volts between neighbouring bars.'),
      eq('C = (N_{layer}/2) S u = (' + d.N_layer + '/2) × ' + d.S + ' × ' + d.u + ' = ' + fx(w.C, 1)),
      eq('Volts per bar = V_{T} P / C = 240 × ' + d.P + ' / ' + fx(w.C, 1) + ' = ' + fx(voltsPerBar(d, w, d.V_T), 1) + ' V')];
    case 6: return [el('p', null, mt('Lap gives a = mP parallel paths; wave gives a = 2m. With the same turns, more paths means less E_A for the same flux and speed, so the motor runs faster.')),
      eq('a = ' + (d.windingType === 'lap' ? 'm P = ' + d.plex + ' × ' + d.P : '2 m = 2 × ' + d.plex) + ' = ' + w.a), eq(nLine)];
    case 7: return [el('p', null, 'Each step in plex adds parallel paths. The winding must still close: the commutator pitch must be a whole number of bars. It may close as more than one separate circuit.'),
      eq(d.windingType === 'wave' ? 'y_{c} = (C ± m)/(P/2) = (' + fx(w.C, 0) + ' ± ' + d.plex + ')/' + (d.P / 2) + ' = ' + w.pitches.map(y => fx(y, 1)).join(' or ')
        : 'y_{c} = ± m = ± ' + d.plex),
      eq(w.closes ? 'Separate closed circuits = gcd(C, y_{c}) = gcd(' + w.C + ', ' + Math.abs(w.wholePitches[0]) + ') = ' + w.circuits : 'No whole pitch: the winding does not close')];
    case 8: return [el('p', null, 'Turns per coil set the number of conductors Z. The flux hardly moves, so speed falls almost in proportion as Z rises.'),
      eq('Z = 2 C T_{c} = 2 × ' + fx(w.C, 0) + ' × ' + d.T_c + ' = ' + w.Z), eq(nLine)];
    case 9: return [el('p', null, mt('Thinner wire raises R_A, so the I_A R_A drop and the copper loss rise; thicker wire needs more of the slot.')),
      eq('R_{A} = ρ (Z/2) L_{mt} / (A_{w} a²) = ' + fx(rhoCopper(T_RATED_WINDING_C) * 1e8, 3) + '×10⁻⁸ × ' + (w.Z / 2) + ' × ' + fx(meanTurnLength(d), 3) + ' m / (' + fx(d.A_w * 1e6, 3) + ' mm² × ' + w.a + '²) = ' + fx(armatureResistance(d, w, T_RATED_WINDING_C), 3) + ' Ω'),
      eq('Slot fill = (Z/S) A_{w} / (w_{s} d_{s}) = (' + w.Z + '/' + d.S + ') × ' + fx(d.A_w * 1e6, 3) + ' / (' + fx(d.w_s * 1e3, 1) + ' × ' + fx(d.d_s * 1e3, 1) + ') = ' + fx(slotFill(d, w), 2))];
    case 11: {
      const NI = d.V_T * d.A_fw / (rhoCopper(T_RATED_WINDING_C) * d.P * r.fc.L_f);
      return [el('p', null, 'Wire gauge sets the field ampere-turns; the number of turns hardly changes them. More turns lower the field current and the field loss, but make the coil deeper.'),
        eq('N_{F} I_{F} = V_{T} A_{fw} / (ρ P L_{f}) = 240 × ' + fx(d.A_fw * 1e6, 4) + ' mm² / (' + fx(rhoCopper(T_RATED_WINDING_C) * 1e8, 3) + '×10⁻⁸ × ' + d.P + ' × ' + fx(r.fc.L_f, 3) + ' m) = ' + fx(NI, 0) + ' A-t'),
        eq('Coil depth d_{f} = N_{F} A_{fw} / (0.5 h_{f}) = ' + mmIn(r.fc.d_f) + '; spare to the frame bore = ' + (Number.isFinite(r.chk.fit.spare) ? mmIn(r.chk.fit.spare) : 'none'))];
    }
    default: return [];
  }
}

/** Reference values of a locked decision, for display. */
function lockedValues(no) {
  const d = REFERENCE_DESIGN;
  const rows = {
    2: [['Poles P', String(d.P)], ['Pole-arc ratio ψ', fx(d.psi, 2)], ['Air gap g', mmIn(d.g, 1)]],
    3: [['Diameter D', mmIn(d.D)], ['Core length L', mmIn(d.L)], ['Shaft bore', mmIn(d.D_bore)], ['Lamination steel', 'M-19, 29 gauge']],
    4: [['Slot width w_s', mmIn(d.w_s)], ['Slot depth d_s', mmIn(d.d_s)], ['Slots S', 'chosen in decision 5 (38 or 39)']],
    10: [['Commutator diameter', mmIn(d.D_comm)], ['Commutator length', mmIn(d.L_comm)], ['Brush arms', String(d.brushArms)],
      ['Brush thickness × width', fx(d.t_brush * 1e3, 1) + ' × ' + fx(d.w_brush * 1e3, 1) + ' mm'], ['Brush friction μ', fx(d.mu_brush, 2)],
      ['Spring pressure', fx(d.p_spring / 1e3, 0) + ' kPa'], ['Total brush drop V_BD', fx(d.V_BD, 1) + ' V']],
    12: [['Frame thickness t_y', mmIn(d.t_y)], ['Frame length', mmIn(d.L_fr)], ['Frame steel', '1020 steel']],
    13: [['Bearing bore', mmIn(d.d_b)], ['Total bearing load F_b', fx(d.F_b, 0) + ' N'], ['Shaft mean diameter', mmIn(d.d_shaft)],
      ['Shaft length', mmIn(d.L_shaft)], ['Fan airflow', fx(d.Q_fan, 4) + ' m³/s'], ['Fan pressure, efficiency', fx(d.dp_fan, 0) + ' Pa, ' + fx(d.eta_fan * 100, 0) + ' %']],
    14: [['Housing', 'Drip-proof only; fit check only (data gap)'], ['Fasteners', 'Not modelled in this release']]
  };
  return rows[no] || [];
}

/* ═══ DECISION CARD ═══ */

/** The decision path list. */
function renderPath() {
  const nav = document.getElementById('path');
  const cur = evaluate(state.committed);
  const list = el('ol', null, DECISIONS.map(x => {
    const open = OPEN_DECISIONS.includes(x.no);
    const mine = cur.chk.checks.filter(c => c.decision === x.no);
    const st = mine.length ? worstStatus(mine) : 'none';
    const tag = open ? (state.locked.has(x.no) ? 'locked in' : 'open') : 'reference';
    return el('li', null, el('button', { type: 'button', 'aria-current': state.current === x.no ? 'step' : null,
      'aria-label': 'Decision ' + x.no + ': ' + x.title + ', ' + tag + (st !== 'none' ? ', checks ' + statusWord(st) : ''),
      onclick: () => goTo(x.no) },
    el('span', { class: 'num' }, x.no), el('span', { class: 'light ' + st, 'aria-hidden': 'true' }),
    el('span', { class: 'ttl' }, x.title), el('span', { class: 'tag' }, tag)));
  }));
  fill(nav, el('h2', null, 'Decision path (Guided)'), list);
}

/** Word for a status. */
function statusWord(s) { return { ok: 'OK', warn: 'warning', fail: 'blocks', none: 'no checks' }[s]; }

/** The current decision: ask, predict, show, explain, lock or revise. */
function renderDecision() {
  const box = document.getElementById('decision');
  box.setAttribute('tabindex', '-1');
  const x = decision(state.current);
  const head = [el('h2', null, mt('Decision ' + x.no + ': ' + x.title)), el('p', { class: 'trade' }, mt('Trade-off: ' + x.trade + '. Live check: ' + x.live + '.'))];
  if (x.no === 1) { fill(box, head, whatChanges(1), decisionOne()); return; }
  if (!OPEN_DECISIONS.includes(x.no)) {
    const cur = evaluate(state.committed);
    const mine = cur.chk.checks.filter(c => c.decision === x.no);
    fill(box, head, el('p', null, 'Locked at the reference values in the Guided level.'), whatChanges(x.no),
      el('dl', { class: 'kv' }, lockedValues(x.no).map(([k, v]) => [el('dt', null, mt(k.replace(/_(\w+)/g, '_{$1}'))), el('dd', null, v)])),
      mine.length ? el('div', { class: 'step' }, el('h3', null, 'Live checks for this decision'), checkList(mine)) : null);
    return;
  }
  const before = evaluate(state.committed);
  const after = evaluate(state.trial);
  const ask = el('div', { class: 'step' }, el('h3', null, '1 · Ask'), controlsFor(x.no));
  let rest;
  if (state.phase === 'ask') {
    rest = el('div', { class: 'step predict' }, el('h3', null, '2 · Predict'),
      el('p', null, trialChanged() ? 'With this change, what will the speed at 5 hp do?' : 'No change yet. Change the choice above, or predict for the design as it stands.'),
      el('div', { class: 'btns' },
        el('button', { type: 'button', onclick: () => predict('up') }, 'Speed goes up'),
        el('button', { type: 'button', onclick: () => predict('down') }, 'Speed goes down'),
        el('button', { type: 'button', onclick: () => predict('same') }, 'About the same (within 1 %)')),
      el('p', { class: 'note' }, 'Your prediction is not graded. The 1 % band is a placeholder.'));
  } else {
    rest = [showStep(before, after), el('div', { class: 'step' }, el('h3', null, '4 · Explain'), explainFor(x.no, after)), lockStep(after)];
  }
  fill(box, head, whatChanges(x.no), ask, rest);
}

/** Speed movement class for two results. */
function movement(before, after) {
  if (!after.op) return 'cannot';
  if (!before.op) return 'up';
  const rel = (after.op.n - before.op.n) / before.op.n;
  return rel > PREDICT_SAME_BAND ? 'up' : rel < -PREDICT_SAME_BAND ? 'down' : 'same';
}

/** Step 3: what happened, against the prediction. */
function showStep(before, after) {
  const mv = movement(before, after);
  const words = { up: 'went up', down: 'went down', same: 'stayed about the same', cannot: 'cannot be found: the motor does not run at 5 hp' };
  const pw = { up: 'up', down: 'down', same: 'about the same' }[state.prediction];
  const right = mv === state.prediction;
  const line = after.op && before.op
    ? 'Speed at 5 hp: ' + fx(before.op.n, 0) + ' → ' + fx(after.op.n, 0) + ' rpm (' + (after.op.n >= before.op.n ? '+' : '') + fx(100 * (after.op.n - before.op.n) / before.op.n, 1) + ' %).'
    : after.op ? 'Speed at 5 hp: ' + fx(after.op.n, 0) + ' rpm.' : 'Reason: ' + (after.err || 'not solved') + '.';
  return el('div', { class: 'step' }, el('h3', null, '3 · Show'),
    el('div', { class: 'outcome ' + (mv === 'cannot' ? 'cannot' : right ? 'right' : 'wrong') },
      el('p', null, 'You predicted ' + pw + '. The speed ' + words[mv] + '.'), el('p', null, line)),
    el('p', { class: 'note' }, 'The views on the right and the checks below now show this trial.'));
}

/** Step 5: lock or revise. */
function lockStep(r) {
  const fails = r.chk.checks.filter(c => c.status === 'fail');
  const warns = r.chk.checks.filter(c => c.status === 'warn');
  const st = r.status;
  const msg = st === 'fail'
    ? 'Red: this design cannot be built or does not run. Revisit ' + [...new Set(fails.map(c => 'decision ' + c.decision))].join(', ') + ': ' + fails.map(c => c.label + (c.value ? ' ' + c.value : '')).join('; ') + '.' +
      (fails.some(c => !OPEN_DECISIONS.includes(c.decision)) ? ' A decision that is locked at the Guided level cannot be changed: fix this through the open decisions.' : '')
    : st === 'warn' ? 'Amber: allowed, with ' + warns.length + ' value' + (warns.length > 1 ? 's' : '') + ' outside the usual range (see the checks).'
      : 'Green: every check passes.';
  return el('div', { class: 'step' }, el('h3', null, '5 · Lock or revise'),
    el('div', { class: 'status ' + st, role: 'status' }, el('span', { class: 'light ' + st, 'aria-hidden': 'true' }), el('span', null, msg)),
    el('div', { class: 'row' },
      el('button', { type: 'button', class: 'primary', disabled: st === 'fail', onclick: lockDecision },
        st === 'warn' ? 'Lock with warning and go on' : 'Lock and go on'),
      el('button', { type: 'button', onclick: () => { state.trial = Object.assign({}, state.committed); setTrial({}); } }, 'Revise: undo this change'),
      el('button', { type: 'button', disabled: !state.history.length, onclick: undoLock }, 'Undo last lock')),
    st === 'fail' && trialChanged() ? el('div', { class: 'row' },
      [...new Set(fails.map(c => c.decision))].filter(n => n !== state.current && OPEN_DECISIONS.includes(n))
        .map(n => el('button', { type: 'button', onclick: () => keepAndGo(n) }, 'Keep this change and go to decision ' + n)),
      el('button', { type: 'button', onclick: () => keepAndGo(state.current) }, 'Keep this change and fix it in another decision')) : null,
    st === 'fail' && trialChanged() ? el('p', { class: 'note' }, 'A kept change stays unlocked (red) until the design is fixed; then come back and lock this decision. Pick any decision in the path.') : null);
}

/** Decision 1: rating, fixed in this release. */
function decisionOne() {
  const r = evaluate(state.committed);
  const d = r.d;
  const T_rated = d.P_rated_W / (RATED_SPEED_RPM * RPM_TO_RAD_S);
  const D2L = d.D * d.D * d.L;
  const hp = [1, 2, 3, 5, 7.5, 10, 15, 20, 25].map(h => ({ value: h, label: h + ' hp', disabled: h !== 5 }));
  const vt = [120, 240, 500].map(v => ({ value: v, label: v + ' V', disabled: v !== 240 }));
  const parts = [
    radios('hp', 'Motor size (shaft output)', hp, 5, () => {}),
    radios('vt', 'Terminal voltage V_T', vt, 240, () => {}),
    el('p', { class: 'note' }, 'Only 5 hp at 240 V is offered until a reference motor exists for the other ratings (data gap). Base speed is fixed at 1750 rpm.'),
    el('div', { class: 'step' }, el('h3', null, 'Targets'),
      el('dl', { class: 'kv' },
        el('dt', null, 'Rated output'), el('dd', null, '5 hp = ' + fx(d.P_rated_W, 0) + ' W'),
        el('dt', null, 'Rated torque at 1750 rpm'), el('dd', null, fx(T_rated, 2) + ' N·m'),
        el('dt', null, mt('Line current I_{L}, this design')), el('dd', null, r.op ? fx(r.op.I_L, 2) + ' A' : 'does not run'),
        el('dt', null, 'Catalog motors, 5 hp 240 V'), el('dd', null, CATALOG_I_L.map(c => c.who + ' ' + fx(c.amps, 1) + ' A').join(', ')),
        el('dt', null, 'Rotor size D²L, this design'), el('dd', null, fx(D2L * 1e3, 3) + ' ×10⁻³ m³'))),
    r.op ? el('div', { class: 'step' }, el('h3', null, 'Output equation'),
      el('p', null, 'Rotor volume ties the air-gap flux density and the electric loading to the power converted.'),
      el('div', { class: 'eq' }, mt('P_{a} = π² B_{av} (ac) D² L n/60 = π² × ' + fx(r.chk.extra.Bav, 3) + ' T × ' + fx(r.chk.extra.ac, 0) + ' A/m × ' + fx(D2L * 1e3, 3) + '×10⁻³ m³ × ' + fx(r.op.n, 0) + '/60 = ' + fx(Math.PI * Math.PI * r.chk.extra.Bav * r.chk.extra.ac * D2L * r.op.n / 60, 0) + ' W')),
      el('div', { class: 'eq' }, mt('E_{A} I_{A} = ' + fx(r.op.E_A, 1) + ' V × ' + fx(r.op.I_A, 2) + ' A = ' + fx(r.op.E_A * r.op.I_A, 0) + ' W'))) : null,
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: lockDecision }, 'Lock and go on'),
      el('button', { type: 'button', disabled: !state.history.length, onclick: undoLock }, 'Undo last lock'))
  ];
  return parts;
}

/** Short list of checks with lights. */
function checkList(checks) {
  return el('ul', { class: 'note' }, checks.map(c => el('li', null, el('span', { class: 'light ' + c.status, 'aria-hidden': 'true' }), ' ',
    mt(c.label), c.value ? ': ' + c.value : '', c.limit ? ' (' + c.limit + ')' : '')));
}

/* ═══ RESULTS STRIP ═══ */

/** Key results of the design on screen, with the reference motor beside each. */
function renderResults() {
  const r = shown(), ref = evaluate(REFERENCE_CHOICE);
  const op = r.op, ro = ref.op;
  const item = (lbl, f, unit) => el('div', { class: 'item' },
    el('div', { class: 'lbl' }, mt(lbl)),
    el('div', { class: 'val' }, op ? f(op, r) + ' ' + unit : '—'),
    el('div', { class: 'ref' }, 'reference ' + f(ro, ref) + ' ' + unit));
  const title = state.phase === 'shown' && trialChanged() ? 'Results at 5 hp: your trial (not locked)' : 'Results at 5 hp: your locked design';
  const flags = op ? op.flags : [];
  fill(document.getElementById('results'), el('h2', null, title),
    op ? null : el('p', { class: 'status fail' }, 'This design does not run at 5 hp: ' + (r.err || 'not solved') + '.'),
    el('div', { class: 'grid' },
      item('Speed n (target 1750)', o => fx(o.n, 0), 'rpm'),
      item('Line current I_{L}', o => fx(o.I_L, 2), 'A'),
      item('Efficiency', o => fx(o.eta * 100, 1), '%'),
      item('E_{A}', o => fx(o.E_A, 1), 'V'),
      item('Flux per pole Φ', o => fx(o.phi * 1e3, 3), 'mWb'),
      item('I_{F}', o => fx(o.I_F, 3), 'A'),
      item('R_{A} at 75 °C', o => fx(o.R_A, 3), 'Ω'),
      item('R_{F} at 75 °C', o => fx(o.R_F, 0), 'Ω'),
      item('Torque', o => fx(o.torque, 2), 'N·m'),
      item('Commutation e_{r}', o => fx(o.e_r, 2), 'V'),
      item('Armature rise (limit 105)', o => fx(o.dT_A, 0), '°C'),
      item('Field-coil rise (limit 105)', o => fx(o.dT_F, 0), '°C'),
      item('Estimated weight', o => fx(o.masses.total, 1), 'kg'),
      item('Volts per bar', (o, x) => fx(voltsPerBar(x.d, x.w, x.d.V_T), 1), 'V')),
    el('p', { class: 'caption' }, 'Class F insulation: rise by resistance at most ' + INSULATION_CLASSES.F.riseC + ' °C over a ' + AMBIENT_C + ' °C ambient; with ' + HOT_SPOT_ADD_C + ' °C added for the hot spot, the winding stays at or below ' + INSULATION_CLASSES.F.totalC + ' °C.'),
    flags.length ? el('div', { class: 'status warn', role: 'status' }, el('span', null, flags.map(flagText).join(' '))) : null);
}

/* ═══ CHECKS TABLE ═══ */

/** Plain-words source of a check (no textbook names on screen). */
function sourceWord(c) {
  const gate = /gate/.test(c.source) ? '; a gate in the score' : '';
  if (/starting value/.test(c.source)) return 'starting value (placeholder)' + gate;
  return (c.kind === 'physical' ? 'must pass' : 'usual design range') + gate;
}

/** The live checks table, worst first. */
function renderChecks() {
  const r = shown();
  const order = { fail: 0, warn: 1, ok: 2 };
  const rows = r.chk.checks.slice().sort((a, b) => order[a.status] - order[b.status] || a.decision - b.decision);
  const counts = ['fail', 'warn', 'ok'].map(s => rows.filter(c => c.status === s).length);
  fill(document.getElementById('checks'), el('h2', null, 'Limit checks'),
    el('p', { class: 'note' }, counts[0] + ' block (red), ' + counts[1] + ' outside the usual range (amber), ' + counts[2] + ' OK (green). Red means it cannot be built or does not run; amber is allowed with the reason shown.'),
    el('table', null, el('thead', null, el('tr', null, ['Status', 'Check', 'Value', 'Limit', 'Decision', 'Kind'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', null, rows.map(c => el('tr', { class: c.status },
        el('td', null, el('span', { class: 'light ' + c.status, 'aria-hidden': 'true' }), ' ', statusWord(c.status)),
        el('td', null, mt(c.label)), el('td', { class: 'n' }, c.value), el('td', null, c.limit),
        el('td', null, c.decision + ' ' + decision(c.decision).title), el('td', null, sourceWord(c)))))));
}

/* ═══ VIEW: CROSS SECTION ═══ */

/** Tabs and the selected view. */
function renderView() {
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', String(b.dataset.view === state.view));
  const body = document.getElementById('viewBody');
  body.setAttribute('aria-labelledby', 'tab-' + state.view);
  if (state.view !== 'winding') stopWinding();
  const r = shown();
  const f = { section: viewSection, slot: viewSlot, winding: viewWinding, bh: viewBH, bench: viewBench, flow: viewFlow, tests: viewTests, lessons: viewLessons, homework: viewHomework }[state.view];
  fill(body, f(r));
}

/** Colour for a flux density on the light scale (pale to dark blue). */
function bColor(B) {
  const t = Math.min(Math.abs(B) / B_COLOR_MAX_T, 1);
  const stops = [[238, 244, 251], [111, 163, 216], [18, 63, 115]];   // light to dark blue; copper stays orange
  const k = t < 0.5 ? 0 : 1, u = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
  const c = stops[k].map((v, i) => Math.round(v + (stops[k + 1][i] - v) * u));
  return 'rgb(' + c.join(',') + ')';
}

/** Point at radius r (mm), angle a (rad) clockwise from up. */
function pt(r, a) { return [r * Math.sin(a), -r * Math.cos(a)]; }

/** Annular sector path (mm), angles clockwise from up. */
function sectorPath(r1, r2, a0, a1) {
  const [x1, y1] = pt(r2, a0), [x2, y2] = pt(r2, a1), [x3, y3] = pt(r1, a1), [x4, y4] = pt(r1, a0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return 'M' + x1 + ' ' + y1 + ' A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + x2 + ' ' + y2 + ' L' + x3 + ' ' + y3 + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + x4 + ' ' + y4 + ' Z';
}

/** Part descriptions for the cross section readout. */
function partInfo(r) {
  const d = r.d, gm = r.gm, fc = r.fc, m = r.op ? r.op.mag : null, fit = r.chk.fit;
  const B = v => m ? fx(v, 2) + ' T' : '—';
  return {
    frame: { name: 'Frame', rows: [['Outside diameter D_o', mmIn(gm.D_o)], ['Thickness t_y', mmIn(d.t_y)], ['Length', mmIn(d.L_fr)], ['Material', '1020 steel'], ['Flux density B_y', B(m && m.B_y)]] },
    pole: { name: 'Pole', rows: [['Body width w_p', mmIn(d.w_p)], ['Total height h_p', mmIn(d.h_p)], ['Shoe thickness', mmIn(d.t_shoe)], ['Pole arc ψτ', mmIn(d.psi * gm.tau)], ['Steel', 'M-19 laminations'], ['Body flux density B_p', B(m && m.B_p)]] },
    coil: { name: 'Field coil', rows: [['Turns per pole N_F', fx(d.N_F, 0)], ['Wire', 'AWG ' + r.ch.fieldAWG + ', ' + fx(d.A_fw * 1e6, 4) + ' mm²'], ['Coil height h_f', mmIn(d.h_f)], ['Coil depth d_f', mmIn(fc.d_f)],
      ['Spare to frame bore', Number.isFinite(fit.spare) ? mmIn(fit.spare) : 'coil wider than the frame'], ['Half-width x vs neighbour limit', mmIn(fit.x) + ' vs ' + mmIn(fit.neighbourLimit)]] },
    gap: { name: 'Air gap', rows: [['Gap g', mmIn(d.g, 2)], ['Carter factor k_c', fx(gm.k_c, 3)], ['Gap flux density B_g', B(m && m.B_g)]] },
    teeth: { name: 'Teeth and slots', rows: [['Slots S', String(d.S)], ['Slot width w_s', mmIn(d.w_s)], ['Slot depth d_s', mmIn(d.d_s)], ['Tooth width w_t (one third down)', mmIn(gm.w_t)], ['Tooth flux density B_t', B(m && m.B_t)]] },
    core: { name: 'Armature core', rows: [['Diameter D', mmIn(d.D)], ['Core length L', mmIn(d.L)], ['Core depth h_c', mmIn(gm.h_c)], ['Core flux density B_c', B(m && m.B_c)]] },
    shaft: { name: 'Shaft', rows: [['Bore in the core', mmIn(d.D_bore)], ['Shaft mean diameter', mmIn(d.d_shaft)], ['Shaft length', mmIn(d.L_shaft)]] }
  };
}

/** Readout box for a part. */
function readout(info) {
  return el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, info.name),
    el('dl', { class: 'kv' }, info.rows.map(([k, v]) => [el('dt', null, mt(k.replace(/_(\w+)/g, '_{$1}'))), el('dd', null, v)])));
}

/** Transverse section drawn to scale from the design; opts.hot marks failed parts, opts.compact gives the drawing only. */
function viewSection(r, opts) {
  const hot = (opts && opts.hot) || new Set();
  const HOT = '#d0362c';
  const d = r.d, gm = r.gm, fc = r.fc, m = r.op ? r.op.mag : null;
  const k = M_TO_MM;
  const Ro = gm.D_o / 2 * k, Rfi = Ro - d.t_y * k, Ra = d.D / 2 * k, Rs = (d.D / 2 - d.d_s) * k, Rb = d.D_bore / 2 * k;
  const r1 = Ra + d.g * k, r2 = r1 + d.t_shoe * k, base = r2;
  const wp = d.w_p * k / 2, df = fc.d_f * k, hf = d.h_f * k, half = d.psi * Math.PI / d.P;
  const sel = state.selPart;
  const col = (part, B, plain) => state.colorByB && m && !(opts && opts.compact) ? bColor(B) : plain;
  const pick = part => ({ onclick: () => { state.selPart = part; renderView(); }, class: 'part', 'data-part': part });
  const outline = part => sel === part ? { stroke: '#1f5fa8', 'stroke-width': 2.2 } : { stroke: '#333', 'stroke-width': 0.6 };
  const g = sv('g');
  // armature: teeth ring, core, slots, shaft
  g.append(sv('circle', Object.assign({ r: Ra, fill: col('teeth', m && m.B_t, '#aeb9c4') }, outline('teeth'), pick('teeth'))));
  g.append(sv('circle', Object.assign({ r: Rs, fill: col('core', m && m.B_c, '#d3dae1') }, outline('core'), pick('core'))));
  for (let i = 0; i < d.S; i++) {
    const a = 360 * i / d.S;
    g.append(sv('rect', Object.assign({ x: -d.w_s * k / 2, y: -Ra, width: d.w_s * k, height: d.d_s * k, fill: hot.has('armature') ? HOT : '#b8692e', transform: 'rotate(' + a + ')' },
      { stroke: '#5a3416', 'stroke-width': 0.3 }, pick('teeth'))));
  }
  g.append(sv('circle', Object.assign({ r: Rb, fill: '#5f6b77' }, outline('shaft'), pick('shaft'))));
  if (hot.has('rotor')) g.append(sv('circle', { r: Ra + 1.5, fill: 'none', stroke: HOT, 'stroke-width': 3, 'stroke-dasharray': '6 4' }));
  // gap ring (outline only, clickable)
  g.append(sv('circle', Object.assign({ r: (Ra + r1) / 2, fill: 'none', 'stroke-opacity': sel === 'gap' ? 1 : 0, stroke: '#1f5fa8', 'stroke-width': Math.max(d.g * k, 1.5) }, pick('gap'))));
  // poles
  for (let p = 0; p < d.P; p++) {
    const a = 360 * p / d.P;
    const pg = sv('g', { transform: 'rotate(' + a + ')' });
    pg.append(sv('rect', Object.assign({ x: -wp, y: -Rfi, width: 2 * wp, height: Rfi - base, fill: col('pole', m && m.B_p, '#c3ccd5') }, outline('pole'), pick('pole'))));
    pg.append(sv('path', Object.assign({ d: sectorPath(r1, r2 + 0.01, -half, half), fill: col('pole', m && m.B_p, '#c3ccd5') }, outline('pole'), pick('pole'))));
    g.append(pg);
  }
  // frame annulus (drawn over the pole corners)
  g.append(sv('path', Object.assign({ d: 'M' + Ro + ' 0 A' + Ro + ' ' + Ro + ' 0 1 1 ' + (-Ro) + ' 0 A' + Ro + ' ' + Ro + ' 0 1 1 ' + Ro + ' 0 Z M' + Rfi + ' 0 A' + Rfi + ' ' + Rfi + ' 0 1 0 ' + (-Rfi) + ' 0 A' + Rfi + ' ' + Rfi + ' 0 1 0 ' + Rfi + ' 0 Z',
    'fill-rule': 'evenodd', fill: col('frame', m && m.B_y, '#9aa7b4') }, outline('frame'), pick('frame'))));
  // field coils over the frame, so a coil that does not fit is seen crossing it
  const bad = !(r.chk.fit.spare >= 0) || !r.chk.fit.neighboursClear;
  for (let p = 0; p < d.P; p++) {
    const pg = sv('g', { transform: 'rotate(' + 360 * p / d.P + ')' });
    for (const s of [-1, 1]) {
      pg.append(sv('rect', Object.assign({ x: s > 0 ? wp : -wp - df, y: -(base + hf), width: df, height: hf, fill: hot.has('field') ? HOT : '#b8692e', 'fill-opacity': 0.85 },
        bad || hot.has('field') ? { stroke: '#b3261e', 'stroke-width': 1.6 } : outline('coil'), pick('coil'))));
    }
    g.append(pg);
  }
  // direct labels with leaders (top-right quadrant), outside the frame
  const lx = Ro + 14;
  const labels = [['Frame', pt((Ro + Rfi) / 2, Math.PI / 5)], ['Pole', [0, -(base + Rfi) / 2]], ['Field coil', [wp + df / 2, -(base + hf * 0.6)]],
    ['Air gap', pt(r1 - d.g * k / 2, 0.3)], ['Teeth and slots', pt((Ra + Rs) / 2, Math.PI / 3)], ['Armature core', pt((Rs + Rb) / 2, Math.PI / 2.4)], ['Shaft', [Rb * 0.4, -Rb * 0.4]]];
  labels.forEach(([t, [x, y]], i) => {
    const ly = -Ro + 14 + i * ((2 * Ro - 28) / (labels.length - 1)) * 0.62;
    g.append(sv('polyline', { points: x + ',' + y + ' ' + (lx - 4) + ',' + ly, fill: 'none', stroke: '#15202b', 'stroke-width': 0.5 }));
    g.append(sv('circle', { cx: x, cy: y, r: 1.4, fill: '#15202b' }));
    g.append(sv('text', { x: lx, y: ly + 5, 'font-size': 15 }, t));
  });
  // scale bar 50 mm
  g.append(sv('line', { x1: -Ro, y1: Ro + 14, x2: -Ro + 50, y2: Ro + 14, stroke: '#15202b', 'stroke-width': 1.2 }));
  g.append(sv('text', { x: -Ro, y: Ro + 31, 'font-size': 13 }, '50 mm (1.97 in)'));
  g.append(sv('text', { x: -Ro, y: -Ro - 10, 'font-size': 13 }, 'Frame outside diameter ' + mmIn(gm.D_o, 0)));
  const vb = [-Ro - 6, -Ro - 26, 2 * Ro + 130, 2 * Ro + 66];
  const svg = sv('svg', { class: 'fig', viewBox: vb.join(' '), role: 'img', 'aria-label': 'Transverse section through the poles, to scale. Frame outside diameter ' + mmIn(gm.D_o, 0) }, g);
  if (opts && opts.compact) return svg;
  const parts = ['frame', 'pole', 'coil', 'gap', 'teeth', 'core', 'shaft'];
  const info = partInfo(r);
  const legend = el('div', { class: 'legend' }, el('strong', null, 'Click a part'),
    parts.map(p => el('button', { type: 'button', 'aria-pressed': String(sel === p), onclick: () => { state.selPart = p; renderView(); } },
      el('span', { class: 'sw ' + p, 'aria-hidden': 'true' }), info[p].name)),
    el('label', null, el('input', { type: 'checkbox', checked: state.colorByB, onchange: e => { state.colorByB = e.target.checked; renderView(); } }), ' Colour by flux density'),
    state.colorByB ? colorScale() : null,
    readout(info[sel]));
  return [el('div', { class: 'figwrap' }, el('div', null, svg,
    el('p', { class: 'caption' }, 'Transverse section through the poles, drawn to scale from your dimensions. Slots are drawn filled with copper; the number of conductors is in the slot detail.' +
      (bad ? ' A field coil does not fit (red outline): it crosses the frame or its neighbour.' : ''))), legend)];
}

/** Small legend for the flux-density colours. */
function colorScale() {
  const g = sv('svg', { viewBox: '0 0 200 34', width: '100%', role: 'img', 'aria-label': 'Colour scale, 0 to 2.0 tesla' });
  for (let i = 0; i < 20; i++) g.append(sv('rect', { x: i * 10, y: 0, width: 10, height: 14, fill: bColor(B_COLOR_MAX_T * (i + 0.5) / 20) }));
  [0, 1, 2].forEach(t => g.append(sv('text', { x: Math.min(t * 100, 186), y: 28, 'font-size': 11 }, t + ' T')));
  return g;
}

/* ═══ VIEW: SLOT DETAIL ═══ */

/** One slot and its neighbours, with the bare conductors, to scale. */
function viewSlot(r) {
  const d = r.d, w = r.w, gm = r.gm;
  const k = M_TO_MM;
  const Ra = d.D / 2 * k, Rs = Ra - d.d_s * k, ws = d.w_s * k, ds = d.d_s * k;
  const perSlot = w.Z / d.S;                                   // conductors per slot = N_layer u T_c
  const dw = Math.sqrt(4 * d.A_w / Math.PI) * k;               // bare diameter, mm
  const cols = Math.max(1, Math.floor(ws / dw + 1e-9));
  const rows = Math.ceil(perSlot / cols);
  const used = rows * dw;
  const over = used > ds + 1e-9;
  const pitch = 2 * Math.PI / d.S;
  const span = 1.6 * pitch;
  const g = sv('g');
  // teeth region: sector from below the slot bottom to the surface, around the centre slot
  g.append(sv('path', { d: sectorPath(Rs - 6, Ra, -span, span), fill: '#c9d2db', stroke: '#333', 'stroke-width': 0.08 }));
  for (const j of [-1, 0, 1]) g.append(sv('rect', { x: -ws / 2, y: -Ra, width: ws, height: ds, fill: '#fff', stroke: '#333', 'stroke-width': 0.08, transform: 'rotate(' + (j * 360 / d.S) + ')' }));
  // conductors from the slot bottom up; each layer a shade
  const perLayer = d.u * d.T_c;
  for (let i = 0; i < perSlot; i++) {
    const row = Math.floor(i / cols), c = i % cols;
    const layer = Math.floor(i / perLayer);
    g.append(sv('circle', { cx: -ws / 2 + dw / 2 + c * dw, cy: -Rs - dw / 2 - row * dw, r: dw / 2 * 0.98, fill: layer % 2 ? '#d48a4f' : '#a85a22', stroke: '#5a3416', 'stroke-width': 0.05 }));
  }
  // dimension labels
  const fs = Math.max(ds / 14, 0.9);
  g.append(sv('line', { x1: -ws / 2, y1: -Ra - 1.2, x2: ws / 2, y2: -Ra - 1.2, stroke: '#15202b', 'stroke-width': 0.08 }));
  g.append(sv('text', { x: -ws / 2, y: -Ra - 1.8, 'font-size': fs }, 'width ' + fx(ws, 1) + ' mm'));
  g.append(sv('line', { x1: ws / 2 + 0.6, y1: -Ra, x2: ws / 2 + 0.6, y2: -Rs, stroke: '#15202b', 'stroke-width': 0.08 }));
  g.append(sv('text', { x: ws / 2 + 1, y: -Rs - fs * 0.5, 'font-size': fs }, 'depth ' + fx(ds, 1) + ' mm'));
  const yt = -(Ra - ds / 3);
  const xt0 = ws / 2, xt1 = Math.sin(pitch) * (Ra - ds / 3) - ws / 2;
  g.append(sv('line', { x1: xt0, y1: yt, x2: xt1, y2: yt, stroke: '#1f5fa8', 'stroke-width': 0.12 }));
  g.append(sv('text', { x: xt0 + 0.2, y: yt - fs * 0.4, 'font-size': fs * 0.9, fill: '#1f5fa8' }, 'tooth ' + fx(gm.w_t * k, 2) + ' mm'));
  const half = Math.sin(span) * Ra;
  const svg = sv('svg', { class: 'fig', viewBox: [-half, -Ra - 4, 2 * half, ds + 10].join(' '), role: 'img', 'aria-label': 'Slot detail with ' + perSlot + ' bare conductors' }, g);
  const fillV = slotFill(d, w);
  const side = el('div', { class: 'readout' }, el('strong', null, 'Slot contents'),
    el('dl', { class: 'kv' },
      el('dt', null, 'Conductors per slot Z/S'), el('dd', null, mt(fx(perSlot, 0) + ' = ' + d.N_layer + ' layer' + (d.N_layer > 1 ? 's' : '') + ' × u ' + d.u + ' × T_c ' + d.T_c)),
      el('dt', null, 'Wire'), el('dd', null, 'AWG ' + r.ch.armAWG + ', bare ' + mmIn(dw / k, 3)),
      el('dt', null, 'Bare-copper fill'), el('dd', null, fx(fillV, 2) + ' (limit 0.40)'),
      el('dt', null, mt('Tooth width w_t')), el('dd', null, mmIn(gm.w_t, 2)),
      el('dt', null, 'Slot pitch at the surface'), el('dd', null, mmIn(gm.lambda_s, 2))));
  return [el('div', { class: 'figwrap' }, el('div', null, svg,
    el('p', { class: 'caption' }, 'One slot and its neighbours, to scale. Bare round conductors, packed in rows from the slot bottom (dark: bottom layer, light: top layer). ' +
      'The slot liner, wedge and wire insulation are not drawn: their thicknesses are not yet in the data (data gap); the 0.40 fill limit stands in for them.' +
      (over ? ' These conductors do not fit in the slot even as bare copper.' : ''))), side)];
}

/* ═══ VIEW: WINDING ═══ */

/** Commutator sequence: bars visited coil by coil, with circuit and path for each coil. */
function windingSequence(r) {
  const w = r.w;
  if (!w.closes) return null;
  const C = w.C, y = w.wholePitches[0];
  const g = w.circuits, Lc = C / g;
  const pathsPerCircuit = w.a / g;
  const seq = [];
  for (let c = 0; c < g; c++) {
    let b = c;
    for (let i = 0; i < Lc; i++) {
      const nb = ((b + y) % C + C) % C;
      seq.push({ from: b, to: nb, circuit: c, path: Number.isInteger(pathsPerCircuit) ? c * pathsPerCircuit + Math.floor(i * pathsPerCircuit / Lc) : c });
      b = nb;
    }
  }
  return { seq, y, g, Lc, pathsPerCircuit };
}

/** Reset the winding stepper to the full winding. */
function resetWinding() { stopWinding(); state.wind.step = null; }

/** Stop the winding animation. */
function stopWinding() { state.wind.playing = false; if (state.wind.raf) cancelAnimationFrame(state.wind.raf); state.wind.raf = 0; }

/** Animation frame: advance one coil every WIND_STEP_MS. */
function windTick(t) {
  const W = state.wind;
  if (!W.playing) return;
  const r = shown(), s = windingSequence(r);
  if (!s) { stopWinding(); return; }
  if (t - W.last >= WIND_STEP_MS) {
    W.last = t;
    W.step = Math.min((W.step || 0) + 1, s.seq.length);
    if (W.step >= s.seq.length) W.playing = false;
    renderView();
  }
  if (W.playing) W.raf = requestAnimationFrame(windTick);
}

/** Commutator bars on a circle; coils traced bar to bar, coloured by parallel path. */
function viewWinding(r) {
  const w = r.w, d = r.d;
  const s = windingSequence(r);
  if (!s) {
    return [el('div', { class: 'status fail' }, el('span', null, mt('This winding does not close: the commutator pitch y_c = ' + w.pitches.map(y => fx(y, 2)).join(' or ') +
      ' bars is not a whole number, so it cannot be drawn or built. Change the slots (decision 5), lap or wave (6) or the plex (7).')))];
  }
  const W = state.wind;
  const n = W.step === null ? s.seq.length : W.step;
  const R = 100, C = w.C;
  const ang = b => 2 * Math.PI * b / C;
  const g = sv('g');
  g.append(sv('circle', { r: R, fill: 'none', stroke: '#9aa7b4', 'stroke-width': 0.6 }));
  for (let b = 0; b < C; b++) {
    const [x1, y1] = pt(R, ang(b)), [x2, y2] = pt(R + 6, ang(b));
    g.append(sv('line', { x1, y1, x2, y2, stroke: '#15202b', 'stroke-width': 0.6 }));
    if (b % 10 === 0 && C - b > 5) { const [tx, ty] = pt(R + 13, ang(b)); g.append(sv('text', { x: tx - 4, y: ty + 3, 'font-size': 7 }, String(b + 1))); }
  }
  for (let i = 0; i < n; i++) {
    const c = s.seq[i];
    const [x1, y1] = pt(R, ang(c.from)), [x2, y2] = pt(R, ang(c.to));
    const curr = i === n - 1 && n < s.seq.length;
    g.append(sv('line', { x1, y1, x2, y2, stroke: PATH_COLORS[c.path % PATH_COLORS.length], 'stroke-width': curr ? 2.2 : 0.55, 'stroke-opacity': curr ? 1 : 0.8 }));
  }
  if (n > 0) { const c = s.seq[n - 1]; const [x, y] = pt(R, ang(c.to)); g.append(sv('circle', { cx: x, cy: y, r: 2.6, fill: '#b3261e' })); }
  const svg = sv('svg', { class: 'fig', viewBox: '-125 -125 250 250', role: 'img', 'aria-label': 'Winding diagram: ' + C + ' commutator bars, ' + n + ' coils drawn' }, g);
  const cur = n > 0 ? s.seq[n - 1] : null;
  const closedNow = cur && ((n % s.Lc) === 0);
  const stepText = n === 0 ? 'Press Step to trace the first coil from bar 1.'
    : 'Coil ' + n + ' of ' + C + ': bar ' + (cur.from + 1) + ' → bar ' + (cur.to + 1) + ' (circuit ' + (cur.circuit + 1) + ', path ' + (cur.path + 1) + ').' +
      (closedNow ? ' Back at the starting bar: circuit ' + (cur.circuit + 1) + ' closes after ' + s.Lc + ' coils.' : '');
  const controls = el('div', { class: 'toolbar' },
    el('button', { type: 'button', onclick: () => { stopWinding(); W.step = W.step === null ? 1 : Math.min(W.step + 1, C); renderView(); }, disabled: W.step !== null && W.step >= C }, 'Step one coil'),
    el('button', { type: 'button', 'aria-pressed': String(W.playing), onclick: () => {
      if (W.playing) { stopWinding(); renderView(); return; }
      if (W.step === null || W.step >= C) W.step = 0;
      W.playing = true; W.last = 0; W.raf = requestAnimationFrame(windTick); renderView();
    } }, W.playing ? 'Pause' : 'Play'),
    el('button', { type: 'button', onclick: () => { stopWinding(); W.step = 0; renderView(); } }, 'Reset'),
    el('button', { type: 'button', onclick: () => { resetWinding(); renderView(); } }, 'Show all'));
  const pathKey = el('div', { class: 'legend' }, el('strong', null, 'Parallel paths a = ' + w.a),
    Array.from({ length: Number.isInteger(s.pathsPerCircuit) ? w.a : s.g }, (_, i) => el('span', null,
      el('span', { class: 'sw', 'aria-hidden': 'true', 'data-c': i }), ' Path ' + (i + 1))));
  // colour the swatches through the DOM (no inline style attribute in the markup string)
  pathKey.querySelectorAll('[data-c]').forEach(e => { e.style.background = PATH_COLORS[Number(e.dataset.c) % PATH_COLORS.length]; e.style.display = 'inline-block'; });
  const facts = el('div', { class: 'readout' }, el('dl', { class: 'kv' },
    el('dt', null, 'Coils = bars C'), el('dd', null, String(C)),
    el('dt', null, mt('Commutator pitch y_c')), el('dd', null, s.y + ' bars'),
    el('dt', null, 'Separate closed circuits'), el('dd', null, String(s.g)),
    el('dt', null, 'Brush arms'), el('dd', null, d.windingType === 'lap' ? d.P + ' (lap needs P)' : '2 are enough; the reference uses ' + d.brushArms),
    el('dt', null, 'Equalizers'), el('dd', null, d.windingType === 'lap' && d.P >= 4 ? 'needed (lap, 4 poles)' : d.windingType === 'wave' && d.plex === 1 ? 'not needed (simplex wave)' : 'see the lesson text')));
  return [controls, el('p', { 'aria-live': 'polite' }, stepText),
    el('div', { class: 'figwrap' }, el('div', null, svg,
      el('p', { class: 'caption' }, mt('Schematic, not to angle: each coil is drawn as a chord from the bar where it starts to the bar where it ends, y_c bars on. ' +
        'Each colour is one parallel path, a run of C/a coils between brushes of opposite polarity; where each run starts depends on the brush position, which is not drawn.' +
        (d.plex === 3 ? ' Windings beyond duplex are uncommon.' : '')))), el('div', null, pathKey, facts))];
}

/* ═══ VIEW: B–H CHART ═══ */

/** Operating points of the iron parts. */
function bhPoints(r) {
  if (!r.op) return [];
  const m = r.op.mag, d = r.d, gm = r.gm;
  return [
    { id: 'teeth', name: 'Teeth', curve: d.armatureSteel, B: m.B_t, H: m.H_t, len: d.d_s, F: m.H_t * d.d_s },
    { id: 'core', name: 'Armature core', curve: d.armatureSteel, B: m.B_c, H: m.H_c, len: gm.l_c, F: m.F_c },
    { id: 'pole', name: 'Pole body', curve: d.poleSteel, B: m.B_p, H: m.H_p, len: d.h_p, F: m.F_p },
    { id: 'frame', name: 'Frame', curve: d.frameSteel, B: m.B_y, H: m.H_y, len: gm.l_y, F: m.F_y }
  ];
}

/** B–H chart with all four curves and the operating point of each part. */
function viewBH(r) {
  const pts = bhPoints(r);
  const W = 560, H = 340, L = 58, T = 12, Rm = 14, Bm = 44;
  const pw = W - L - Rm, ph = H - T - Bm;
  const log = state.bhLog;
  const hMax = log ? BH_LOG_H[1] : Math.max(BH_LIN_H_MIN, ...pts.map(p => p.H * 1.25));
  const xOf = h => log ? L + pw * (Math.log10(Math.max(h, BH_LOG_H[0])) - Math.log10(BH_LOG_H[0])) / (Math.log10(BH_LOG_H[1]) - Math.log10(BH_LOG_H[0]))
    : L + pw * h / hMax;
  const yOf = b => T + ph * (1 - b / BH_B_MAX);
  const g = sv('g');
  // grid and axes
  const xt = log ? [10, 100, 1e3, 1e4, 1e5] : Array.from({ length: 5 }, (_, i) => hMax * i / 4);
  xt.forEach(h => { const x = xOf(h); g.append(sv('line', { x1: x, y1: T, x2: x, y2: T + ph, stroke: '#e1e6eb' }));
    g.append(sv('text', { x: x - 14, y: T + ph + 16, 'font-size': 11 }, log ? (h >= 1e3 ? fx(h / 1e3, 0) + 'k' : fx(h, 0)) : fx(h / 1e3, 0) + 'k')); });
  for (let b = 0; b <= 2.2001; b += 0.4) { const y = yOf(b); g.append(sv('line', { x1: L, y1: y, x2: L + pw, y2: y, stroke: '#e1e6eb' }));
    g.append(sv('text', { x: L - 30, y: y + 4, 'font-size': 11 }, fx(b, 1))); }
  g.append(sv('rect', { x: L, y: T, width: pw, height: ph, fill: 'none', stroke: '#15202b', 'stroke-width': 0.8 }));
  g.append(sv('text', { x: L + pw / 2 - 90, y: H - 6, 'font-size': 12 }, 'Field intensity H (A/m), ' + (log ? 'log scale' : 'linear scale')));
  g.append(sv('text', { x: 14, y: T + ph / 2 + 40, 'font-size': 12, transform: 'rotate(-90 14 ' + (T + ph / 2 + 40) + ')' }, 'Flux density B (T)'));
  // curves (M-19 continues above its data with the slope of air, as stated for it)
  const clip = sv('clipPath', { id: 'bhclip' }, sv('rect', { x: L, y: T, width: pw, height: ph }));
  g.append(sv('defs', null, clip));
  for (const [name, c] of Object.entries(BH_CURVES)) {
    const st = CURVE_STYLE[name];
    const bs = c.B.slice(1);
    if (c.aboveTop === 'airSlope') bs.push(BH_B_MAX);
    const ptsS = bs.map(b => xOf(hFromB(name, b)) + ',' + yOf(b)).join(' ');
    g.append(sv('polyline', { points: ptsS, fill: 'none', stroke: st.color, 'stroke-width': 1.8, 'stroke-dasharray': st.dash || null, 'clip-path': 'url(#bhclip)' }));
  }
  // operating points
  for (const p of pts) {
    const x = xOf(p.H), y = yOf(p.B), on = state.bhSel === p.id;
    const c = CURVE_STYLE[p.curve].color;
    g.append(sv('circle', { cx: x, cy: y, r: on ? 7 : 5.5, fill: on ? c : '#fff', stroke: c, 'stroke-width': 2.2, tabindex: 0, role: 'button',
      'aria-label': p.name + ': ' + fx(p.B, 2) + ' T',
      onclick: () => { state.bhSel = p.id; renderView(); }, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); state.bhSel = p.id; renderView(); } } }));
    g.append(sv('text', { x: x + 8, y: y - 7, 'font-size': 11 }, p.name));
  }
  const svg = sv('svg', { class: 'fig', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'B–H curves with the operating point of each iron part' }, g);
  const legend = el('div', { class: 'legend' }, el('strong', null, 'Curves'),
    Object.keys(BH_CURVES).map(n => el('span', null, sv('svg', { width: 28, height: 10, 'aria-hidden': 'true' }), ' ', CURVE_STYLE[n].name)));
  legend.querySelectorAll('svg').forEach((s, i) => { const st = CURVE_STYLE[Object.keys(BH_CURVES)[i]]; s.append(sv('line', { x1: 0, y1: 5, x2: 28, y2: 5, stroke: st.color, 'stroke-width': 2, 'stroke-dasharray': st.dash || null })); });
  const sel = pts.find(p => p.id === state.bhSel);
  const m = r.op ? r.op.mag : null;
  const atTable = m ? el('table', null, el('thead', null, el('tr', null, el('th', { scope: 'col' }, 'Part'), el('th', { scope: 'col' }, 'A-t per pole'))),
    el('tbody', null,
      el('tr', null, el('td', null, mt('Gap and teeth F_gt')), el('td', { class: 'n' }, fx(m.F_gt, 0))),
      el('tr', null, el('td', null, 'Armature core'), el('td', { class: 'n' }, fx(m.F_c, 0))),
      el('tr', null, el('td', null, 'Pole body'), el('td', { class: 'n' }, fx(m.F_p, 0))),
      el('tr', null, el('td', null, 'Frame'), el('td', { class: 'n' }, fx(m.F_y, 0))),
      el('tr', null, el('td', null, mt('Sum = N_{F} I_{F}')), el('td', { class: 'n' }, fx(m.F_gt + m.F_c + m.F_p + m.F_y, 0) + ' = ' + fx(r.op.NI, 0))))) : null;
  const side = el('div', null, legend,
    el('div', { class: 'toolbar' }, el('button', { type: 'button', 'aria-pressed': String(log), onclick: () => { state.bhLog = !state.bhLog; renderView(); } },
      log ? 'Switch to linear H' : 'Switch to log H')),
    el('div', { class: 'legend' }, el('strong', null, 'Click a point'), pts.map(p => el('button', { type: 'button', 'aria-pressed': String(state.bhSel === p.id),
      onclick: () => { state.bhSel = p.id; renderView(); } }, p.name))),
    sel ? el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, sel.name),
      el('dl', { class: 'kv' }, el('dt', null, 'B'), el('dd', null, fx(sel.B, 3) + ' T'), el('dt', null, 'H'), el('dd', null, fx(sel.H, 0) + ' A/m'),
        el('dt', null, 'Path length per pole'), el('dd', null, mmIn(sel.len)), el('dt', null, 'Ampere-turns'), el('dd', null, fx(sel.F, 0) + ' A-t'),
        el('dt', null, 'Material'), el('dd', null, BH_CURVES[sel.curve].label))) : null,
    atTable);
  return [el('div', { class: 'figwrap' }, el('div', null, svg,
    el('p', { class: 'caption' }, r.op ? 'Operating points at 5 hp, from the magnetic-circuit model (first order, with armature reaction by Simpson\'s rule). The teeth point uses the average tooth flux density. ' +
      'M-19 is continued above 2.1 T with the slope of air; the other curves stop at the end of their data.' : 'This design does not run at 5 hp, so there are no operating points.')), side)];
}

/* ═══ CHARTS ═══ */

/** About n round tick values from lo to hi. */
function ticks(lo, hi, n) {
  const span = hi - lo || 1, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(f => f * mag).find(s => s >= raw);
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(+v.toFixed(10));
  return out;
}

/** Line chart: series [{pts:[[x,y]], color, dash, label, width}], marks [{x,y,label,color}], hlines [{y,label}]. */
function lineChart(o) {
  const W = o.W || 560, H = o.H || 280, L = 62, T = 12, R = 16, B = 46;
  const pw = W - L - R, ph = H - T - B;
  const all = o.series.flatMap(s => s.pts).concat((o.marks || []).map(m => [m.x, m.y]));
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]).concat((o.hlines || []).map(h => h.y));
  let [x0, x1] = o.xRange || [Math.min(...xs), Math.max(...xs)];
  let [y0, y1] = o.yRange || [Math.min(...ys), Math.max(...ys)];
  if (!o.yRange) { const pad = (y1 - y0) * 0.08 || Math.abs(y1) * 0.05 || 1; y0 -= pad; y1 += pad; if (o.yZero) y0 = Math.min(0, y0); }
  const X = x => L + pw * (x - x0) / (x1 - x0), Y = y => T + ph * (1 - (y - y0) / (y1 - y0));
  const g = sv('g');
  ticks(x0, x1, 6).forEach(t => { g.append(sv('line', { x1: X(t), y1: T, x2: X(t), y2: T + ph, stroke: '#e1e6eb' }));
    g.append(sv('text', { x: X(t), y: T + ph + 16, 'font-size': 11, 'text-anchor': 'middle' }, fx(t, o.xdp || 0))); });
  ticks(y0, y1, 5).forEach(t => { g.append(sv('line', { x1: L, y1: Y(t), x2: L + pw, y2: Y(t), stroke: '#e1e6eb' }));
    g.append(sv('text', { x: L - 6, y: Y(t) + 4, 'font-size': 11, 'text-anchor': 'end' }, fx(t, o.ydp || 0))); });
  g.append(sv('rect', { x: L, y: T, width: pw, height: ph, fill: 'none', stroke: '#15202b', 'stroke-width': 0.8 }));
  g.append(svText({ x: L + pw / 2, y: H - 8, 'font-size': 12, 'text-anchor': 'middle' }, o.xLabel));
  g.append(svText({ x: 14, y: T + ph / 2, 'font-size': 12, 'text-anchor': 'middle', transform: 'rotate(-90 14 ' + (T + ph / 2) + ')' }, o.yLabel));
  for (const h of o.hlines || []) {
    g.append(sv('line', { x1: L, y1: Y(h.y), x2: L + pw, y2: Y(h.y), stroke: '#b3261e', 'stroke-dasharray': '6 3', 'stroke-width': 1.2 }));
    g.append(sv('text', { x: L + pw - 4, y: Y(h.y) - 4, 'font-size': 11, 'text-anchor': 'end', fill: '#b3261e' }, h.label));
  }
  for (const s of o.series) {
    if (s.pts.length < 2) continue;
    g.append(sv('polyline', { points: s.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' '), fill: 'none', stroke: s.color, 'stroke-width': s.width || 2, 'stroke-dasharray': s.dash || null }));
  }
  for (const m of o.marks || []) {
    g.append(sv('circle', { cx: X(m.x), cy: Y(m.y), r: 5, fill: m.color || '#b3261e' }));
    const right = X(m.x) > L + pw * 0.8;
    if (m.label) g.append(svText({ x: X(m.x) + (right ? -8 : 8), y: Y(m.y) - 8, 'font-size': 11, 'text-anchor': right ? 'end' : 'start' }, m.label));
  }
  const key = o.series.filter(s => s.label);
  const svg = sv('svg', { class: 'fig chart', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': o.aria || (o.yLabel + ' against ' + o.xLabel) }, g);
  if (!key.length) return svg;
  const legend = el('div', { class: 'chartkey' }, key.map(s => el('span', null, keyLine(s), ' ', s.label)));
  return el('div', null, svg, legend);
}

/** SVG text with subscripts written X_{s} or X_s, as tspans. */
function svText(attrs, str) {
  const t = sv('text', attrs);
  const parts = String(str).replace(/_([A-Za-z]\w*)/g, '_{$1}').split(/_\{([^}]*)\}/);
  parts.forEach((p, i) => { if (!p) return; if (i % 2) { t.append(sv('tspan', { 'baseline-shift': 'sub', 'font-size': '75%' }, p)); } else t.append(sv('tspan', null, p)); });
  return t;
}

/** Small legend swatch for a series. */
function keyLine(s) {
  return sv('svg', { width: 26, height: 10, 'aria-hidden': 'true' }, sv('line', { x1: 0, y1: 5, x2: 26, y2: 5, stroke: s.color, 'stroke-width': 2.4, 'stroke-dasharray': s.dash || null }));
}

/* ═══ TESTS: STATE AND RUN ═══ */
const BENCH_RANGES = { load: [0, 150, 5], vt: [216, 264, 2], radd: [0, 400, 10] }; // %, V, Ω (V_T ±10 %; field resistance as in Stage 4)
const CURVE_QTY = {
  n: { label: 'Speed n (rpm)', f: o => o.n, dp: 0 },
  I_L: { label: 'Line current I_L (A)', f: o => o.I_L, dp: 1 },
  torque: { label: 'Torque (N·m)', f: o => o.torque, dp: 1 },
  eta: { label: 'Efficiency (%)', f: o => o.eta * 100, dp: 1 }
};
const OVERLOAD_PARTS = [
  { part: 'armature', label: 'Armature winding overheats' }, { part: 'field', label: 'Field coil overheats' },
  { part: 'commutator', label: 'Brushes spark heavily' }, { part: 'rotor', label: 'Rotor too fast' }
];
const tests = { key: null, res: null, prev: null, running: false, prediction: null };
const bench = { load: 100, vt: 240, radd: 0, qty: 'n', key: null, op: null, err: null, curveKey: null, curve: null, raf: 0, flow: 'P_out' };

/** Key of the design on screen (for stale results). */
function designKey() { return JSON.stringify(shown().ch); }

/** Run the full test program on the design on screen (about a second), then redraw. */
function runTests() {
  if (tests.running) return;
  tests.running = true;
  renderView();
  setTimeout(() => {
    const r = shown();
    if (tests.res && tests.key !== designKey()) tests.prev = tests.res;
    try { tests.res = testProgram(r.d); tests.res.ch = r.ch; } catch (e) { tests.res = { error: e.message }; }
    tests.key = designKey(); tests.running = false; tests.prediction = null;
    renderView();
  }, 30);
}

/** Run the tests if needed, then call next. */
function runTestsThen(next) {
  const r = shown();
  try { if (tests.res && tests.key !== designKey()) tests.prev = tests.res; tests.res = testProgram(r.d); tests.res.ch = r.ch; tests.key = designKey(); tests.prediction = null; }
  catch (e) { tests.res = { error: e.message }; }
  next();
}

/** Bench operating point at the knob settings (one solve). */
function benchSolve() {
  const r = shown();
  const key = designKey() + '|' + bench.load + '|' + bench.vt + '|' + bench.radd;
  if (bench.key === key) return;
  bench.key = key;
  try { bench.op = atShaftPower(r.d, r.d.P_rated_W * bench.load / 100, { V_T: bench.vt, R_add: bench.radd }); bench.err = null; }
  catch (e) { bench.op = null; bench.err = e.message; }
}

/** Load run at the knob voltage and field resistance (13 solves); cached. */
function benchCurve() {
  const r = shown();
  const key = designKey() + '|' + bench.vt + '|' + bench.radd;
  if (bench.curveKey === key) return bench.curve;
  bench.curveKey = key;
  bench.curve = LOAD_RUN_PERCENTS.map(p => { try { return { p, op: atShaftPower(r.d, r.d.P_rated_W * p / 100, { V_T: bench.vt, R_add: bench.radd }) }; } catch (e) { return { p, op: null }; } });
  return bench.curve;
}

/** Problems at a bench point, in plain words (never silent). */
function benchWarnings(d, op) {
  const out = [];
  const a = classCheck(d, op.dT_A), f = classCheck(d, op.dT_F);
  if (!a.ok) out.push('Armature winding too hot if held here: hot spot ' + fx(a.hot, 0) + ' °C (Class F limit ' + a.hotLimit + ' °C).');
  if (!f.ok) out.push('Field coil too hot if held here: hot spot ' + fx(f.hot, 0) + ' °C (limit ' + f.hotLimit + ' °C).');
  if (op.e_r > LIGHT_SPARKING_E_R) out.push('Sparking at the brushes: e_r = ' + fx(op.e_r, 2) + ' V (light sparking up to ' + LIGHT_SPARKING_E_R + ' V).');
  if (op.v_rotor > LIMITS.rotorSpeedMax) out.push('Rotor surface speed ' + fx(op.v_rotor, 1) + ' m/s is over ' + LIMITS.rotorSpeedMax + ' m/s.');
  if (op.mag.tipReversed) out.push('Heavy overload: the armature reaction X exceeds F_gt, so the flux at one pole tip reverses (the model treats Φ(F) as odd).');
  return out;
}

/* ═══ VIEW: TEST BENCH ═══ */

/** Slider with label and live value. */
function knob(id, label, range, value, unit, onInput, onChange) {
  const out = el('output', { for: id }, fx(value, 0) + ' ' + unit);
  return el('div', { class: 'knob' }, el('label', { for: id }, mt(label)),
    el('input', { type: 'range', id, min: range[0], max: range[1], step: range[2], value, 'aria-valuetext': fx(value, 0) + ' ' + unit,
      oninput: e => { out.textContent = fx(Number(e.target.value), 0) + ' ' + unit; e.target.setAttribute('aria-valuetext', out.textContent); onInput(Number(e.target.value)); },
      onchange: e => onChange(Number(e.target.value)) }), out);
}

/** Schedule one bench redraw on the next frame (knob drags). */
function benchLater() {
  if (bench.raf) return;
  bench.raf = requestAnimationFrame(() => { bench.raf = 0; renderView(); });
}

/** Test bench: knobs, meters and live curves. */
function viewBench(r) {
  if (!r.op) return [el('div', { class: 'status fail' }, el('span', null, 'This design does not run at 5 hp (' + (r.err || 'not solved') + '), so it cannot go on the bench. Fix the red checks first.'))];
  benchSolve();
  const op = bench.op;
  const knobs = el('div', { class: 'knobs' },
    knob('kLoad', 'Load (% of 5 hp)', BENCH_RANGES.load, bench.load, '%', v => { bench.load = v; benchLater(); }, v => { bench.load = v; renderView(); }),
    knob('kVt', 'Supply voltage V_T', BENCH_RANGES.vt, bench.vt, 'V', v => { bench.vt = v; benchLater(); }, v => { bench.vt = v; renderView(); }),
    knob('kRadd', 'Field rheostat (added to R_F)', BENCH_RANGES.radd, bench.radd, 'Ω', v => { bench.radd = v; benchLater(); }, v => { bench.radd = v; renderView(); }));
  const meter = (lbl, v, unit, bad) => el('div', { class: 'meter' + (bad ? ' bad' : '') }, el('div', { class: 'lbl' }, mt(lbl)), el('div', { class: 'val' }, v + ' ' + unit));
  const warns = op ? benchWarnings(r.d, op) : [];
  const meters = op ? el('div', { class: 'meters', 'aria-live': 'polite' },
    meter('V_T', fx(op.V_T, 0), 'V'), meter('I_A', fx(op.I_A, 2), 'A'), meter('I_F', fx(op.I_F, 3), 'A'), meter('I_L', fx(op.I_L, 2), 'A'),
    meter('Speed n', fx(op.n, 0), 'rpm', op.v_rotor > LIMITS.rotorSpeedMax), meter('Torque', fx(op.torque, 2), 'N·m'),
    meter('P_out', fx(op.P_out, 0), 'W'), meter('Efficiency', fx(op.eta * 100, 1), '%'),
    meter('e_r', fx(op.e_r, 2), 'V', op.e_r > LIGHT_SPARKING_E_R), meter('Armature rise', fx(op.dT_A, 0), '°C', !classCheck(r.d, op.dT_A).ok),
    meter('Field-coil rise', fx(op.dT_F, 0), '°C', !classCheck(r.d, op.dT_F).ok))
    : el('div', { class: 'status fail' }, el('span', null, 'No operating point: ' + bench.err + '.'));
  const curve = benchCurve().filter(x => x.op);
  const q = CURVE_QTY[bench.qty];
  const series = [{ pts: curve.map(x => [x.p, q.f(x.op)]), color: '#1f5fa8', label: 'This design at ' + bench.vt + ' V, ' + bench.radd + ' Ω added' }];
  if (tests.prev && tests.prev.run) series.push({ pts: tests.prev.run.filter(x => x.op).map(x => [x.percent, q.f(x.op)]), color: '#7b8691', dash: '6 4', label: 'Previous tested design (240 V, no added resistance)' });
  const chart = lineChart({ series, xRange: [0, 150], xLabel: 'Load (% of rated 5 hp shaft power)', yLabel: q.label, ydp: q.dp, yZero: bench.qty !== 'n',
    marks: op ? [{ x: bench.load, y: q.f(op), label: fx(q.f(op), q.dp) }] : [] });
  const qbtns = el('div', { class: 'toolbar', role: 'group', 'aria-label': 'Curve to show' }, Object.entries(CURVE_QTY).map(([k, v]) =>
    el('button', { type: 'button', 'aria-pressed': String(bench.qty === k), onclick: () => { bench.qty = k; renderView(); } }, mt(v.label.replace(/ \(.*/, '')))));
  return [el('div', { class: 'benchgrid' }, el('div', null, knobs, meters), el('div', null, qbtns, chart,
    el('p', { class: 'caption' }, 'Live curve: the load run from 0 to 150 % at the knob voltage and field resistance; the dot is the knob point. Temperatures are steady-state values, as if the motor were held at that point. ' +
      'The supply range is ±10 % of 240 V; the rheostat range follows the field-weakening test.'))),
  warns.length ? el('div', { class: 'status warn', role: 'status' }, el('span', null, warns.join(' '))) : null];
}


/* ═══ VIEW: POWER FLOW ═══ */

/** Loss bands of an operating point, each with its equation and live values. */
function flowBands(d, op) {
  const L = op.losses, w = op.w, n = op.n, om = n * RPM_TO_RAD_S;
  return [
    { id: 'P_field', name: 'Shunt field', W: L.P_field, eq: 'P = V_{T} I_{F} = ' + fx(op.V_T, 0) + ' V × ' + fx(op.I_F, 3) + ' A = ' + fx(L.P_field, 1) + ' W' },
    { id: 'P_cu', name: 'Armature copper', W: L.P_cu, eq: 'P = I_{A}² R_{A} = ' + fx(op.I_A, 2) + '² × ' + fx(op.R_A, 3) + ' Ω = ' + fx(L.P_cu, 1) + ' W' },
    { id: 'P_contact', name: 'Brush contact', W: L.P_contact, eq: 'P = V_{BD} I_{A} = ' + fx(d.V_BD, 1) + ' V × ' + fx(op.I_A, 2) + ' A = ' + fx(L.P_contact, 1) + ' W' },
    { id: 'P_core', name: 'Core', W: L.P_core, eq: 'P = 2.0 × 1.36 W/kg × B² × (f/60)^{1.5} × mass, f = Pn/120 = ' + fx(d.P * n / 120, 1) + ' Hz: teeth ' + fx(L.P_coreTeeth, 1) + ' W (B_{t} ' + fx(op.mag.B_t, 2) + ' T) + core ' + fx(L.P_coreBack, 1) + ' W (B_{c} ' + fx(op.mag.B_c, 2) + ' T) = ' + fx(L.P_core, 1) + ' W' },
    { id: 'P_bearing', name: 'Bearings', W: L.P_bearing, eq: 'P = ½ μ_{b} F_{b} d_{b} ω = 0.5 × ' + d.mu_b + ' × ' + d.F_b + ' N × ' + fx(d.d_b, 3) + ' m × ' + fx(om, 1) + ' rad/s = ' + fx(L.P_bearing, 1) + ' W' },
    { id: 'P_wind', name: 'Windage, rotor and fan', W: L.P_rotor + L.P_fan, eq: 'Rotor k_{r} C_{f} π ρ ω³ r⁴ L = ' + fx(L.P_rotor, 1) + ' W; fan Q Δp/η_{fan} (n/1750)³ = ' + fx(d.Q_fan, 4) + ' × ' + d.dp_fan + ' / ' + d.eta_fan + ' × (' + fx(n, 0) + '/1750)³ = ' + fx(L.P_fan, 1) + ' W' },
    { id: 'P_brushFric', name: 'Brush friction', W: L.P_brushFric, eq: 'P = μ p A v × ' + d.brushArms + ' brushes = ' + d.mu_brush + ' × ' + fx(d.p_spring / 1e3, 0) + ' kPa × ' + fx(d.t_brush * d.w_brush * 1e6, 0) + ' mm² × ' + fx(commutatorSpeed(d, n), 2) + ' m/s × ' + d.brushArms + ' = ' + fx(L.P_brushFric, 1) + ' W' },
    { id: 'P_stray', name: 'Stray load', W: L.P_stray, eq: 'P = 1 % × 3,730 W × (I_{A}/17 A)² × (n/1750) = 37.3 × (' + fx(op.I_A, 2) + '/17)² × (' + fx(n, 0) + '/1750) = ' + fx(L.P_stray, 1) + ' W' },
    { id: 'P_out', name: 'Shaft output', W: op.P_out, out: true, eq: 'P_{out} = E_{A} I_{A} − core − friction − windage − stray = ' + fx(op.E_A, 1) + ' V × ' + fx(op.I_A, 2) + ' A − … = ' + fx(op.P_out, 0) + ' W; torque = P_{out}/ω = ' + fx(op.torque, 2) + ' N·m' }
  ];
}

/** Power-flow diagram: input splits into each loss and the output, band widths to scale. */
function viewFlow(r) {
  if (!r.op) return [el('div', { class: 'status fail' }, el('span', null, 'This design does not run at 5 hp, so there is no power flow to draw.'))];
  benchSolve();
  const op = bench.op || r.op;
  const bands = flowBands(r.d, op);
  const W = 640, H = 420, x0 = 20, y0 = 40, thick = 150, k = thick / op.P_in, xEnd = W - 120, colW = 46;
  const g = sv('g');
  let th = thick, x = x0 + 60;
  g.append(svText({ x: x0, y: y0 - 10, 'font-size': 12 }, 'Input V_T I_L = ' + fx(op.V_T, 0) + ' V × ' + fx(op.I_L, 2) + ' A = ' + fx(op.P_in, 0) + ' W'));
  g.append(sv('rect', { x: x0, y: y0, width: 60, height: thick, fill: '#7ea6d6' }));
  const losses = bands.filter(b => !b.out);
  losses.forEach((b, i) => {
    const t = Math.max(b.W * k, 0);
    g.append(sv('rect', { x, y: y0, width: colW, height: th, fill: '#7ea6d6' }));            // main band up to this branch
    const on = bench.flow === b.id;
    g.append(sv('rect', { x: x + colW - t, y: y0 + th - t, width: Math.max(t, 0.0001), height: H - 150 - (y0 + th - t), fill: on ? '#b3261e' : '#e6a24a', class: 'part',
      onclick: () => { bench.flow = b.id; renderView(); } }));
    g.append(sv('line', { x1: x + colW - t / 2, y1: y0 + th, x2: x + colW - t / 2, y2: H - 150, stroke: on ? '#b3261e' : '#9a5b12', 'stroke-width': 0.6 }));
    g.append(sv('text', { x: x + colW - t / 2, y: H - 140, 'font-size': 11, transform: 'rotate(40 ' + (x + colW - t / 2) + ' ' + (H - 140) + ')' }, b.name + ' ' + fx(b.W, 1) + ' W'));
    th -= t; x += colW;
  });
  const outB = bands.find(b => b.out);
  g.append(sv('path', { d: 'M' + x + ' ' + y0 + ' L' + (xEnd) + ' ' + y0 + ' L' + (xEnd + 24) + ' ' + (y0 + th / 2) + ' L' + xEnd + ' ' + (y0 + th) + ' L' + x + ' ' + (y0 + th) + ' Z',
    fill: bench.flow === 'P_out' ? '#1f5fa8' : '#3f7fc4', class: 'part', onclick: () => { bench.flow = 'P_out'; renderView(); } }));
  g.append(sv('text', { x: xEnd - 70, y: y0 + th + 18, 'font-size': 12 }, 'Output ' + fx(op.P_out, 0) + ' W'));
  const svg = sv('svg', { class: 'fig', viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Power flow at ' + bench.load + ' % load: input ' + fx(op.P_in, 0) + ' W, output ' + fx(op.P_out, 0) + ' W' }, g);
  const sel = bands.find(b => b.id === bench.flow) || outB;
  const sum = losses.reduce((a, b) => a + b.W, 0);
  const side = el('div', null, el('div', { class: 'legend' }, el('strong', null, 'Click a band'),
    bands.map(b => el('button', { type: 'button', 'aria-pressed': String(sel.id === b.id), onclick: () => { bench.flow = b.id; renderView(); } }, b.name + ': ' + fx(b.W, 1) + ' W'))),
  el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, sel.name), el('div', { class: 'eq' }, mt(sel.eq))),
  el('p', { class: 'note' }, 'Losses ' + fx(sum, 1) + ' W + output ' + fx(op.P_out, 1) + ' W = ' + fx(sum + op.P_out, 1) + ' W; input ' + fx(op.P_in, 1) + ' W. Efficiency ' + fx(op.eta * 100, 1) + ' %.'));
  return [el('p', null, 'Operating point from the test bench knobs: ' + bench.load + ' % load, ' + fx(op.V_T, 0) + ' V, ' + bench.radd + ' Ω added to the field.'),
    el('div', { class: 'figwrap' }, el('div', null, svg, el('p', { class: 'caption' }, 'Band widths are to scale with power. Losses of a few watts are thinner than a line; their values are in the labels and the list.')), side)];
}

/* ═══ VIEW: TESTS AND SCORE ═══ */

/** Row of a test table. */
function trow(test, result, pass, ref) {
  return el('tr', { class: pass === false ? 'fail' : pass === 'warn' ? 'warn' : '' }, el('td', null, mt(test)), el('td', null, mt(result)),
    el('td', null, pass === null ? 'shown, not judged' : pass === 'warn' ? 'see note' : pass ? 'pass' : 'fail'), el('td', { class: 'note' }, mt(ref)));
}

/** Test table with a heading. */
function ttable(title, rows) {
  return [el('h3', null, title), el('table', null, el('thead', null, el('tr', null, ['Test', 'Result', 'Pass', 'Reference motor'].map(h => el('th', { scope: 'col' }, h)))), el('tbody', null, rows))];
}

/** Tests and score view. */
function viewTests(r) {
  const stale = tests.res && tests.key !== designKey();
  const head = el('div', { class: 'toolbar' },
    el('button', { type: 'button', class: 'primary', disabled: tests.running, onclick: runTests }, tests.running ? 'Running the tests…' : tests.res ? 'Run the tests again' : 'Run the tests'),
    el('button', { type: 'button', disabled: !tests.res || stale || !!tests.res.error, onclick: () => togglePage('cert', true) }, 'Test certificate'),
    el('span', { class: 'note', 'aria-live': 'polite' }, tests.running ? 'Running about 40 operating points…' : stale ? 'The design has changed since these results: run the tests again.' : ''));
  if (!tests.res) return [head, el('p', null, 'Runs the simulated test program on the design shown: build check, no-load tests, load tests and limits, then the trial score.')];
  if (tests.res.error) return [head, el('div', { class: 'status fail' }, el('span', null, 'The tests stopped: ' + tests.res.error))];
  const t = tests.res, d = t.d, fl = t.fl;
  const parts = [head];
  if (stale) parts.push(el('div', { class: 'status warn' }, el('span', null, 'These results are for an earlier design.')));
  parts.push(scoreBlock(t));
  parts.push(failureBlock(t));
  const s1 = t.stage1;
  parts.push(ttable('Stage 1: build check', [
    trow('Winding closes', s1.closes ? 'y_c = ' + s1.pitches.join(' or ') : 'commutator pitch is not a whole number', s1.closes, 'y_c = 58 or 59'),
    trow('Parts fit', Number.isFinite(s1.spare) ? mmIn(s1.spare) + ' to spare at the field coil' : 'field coil wider than the frame', s1.fitOk, '1.9 mm to spare at the field coil'),
    trow('Insulation strength', 'test voltage 1,000 V + 2 × ' + d.V_T + ' V = ' + fx(s1.testVoltage, 0) + ' V; slot liner not yet in the data, so not judged', null, '1,480 V'),
    trow('Winding resistance at 25 °C', 'R_A ' + fx(s1.R_A25, 3) + ' Ω, R_F ' + fx(s1.R_F25, 0) + ' Ω', null, 'R_A 0.472 Ω, R_F 343 Ω'),
    trow('Rotor clearance (provisional)', s1.shaft ? 'deflection ' + fx(s1.shaft.delta * 1e3, 4) + ' mm under ' + fx(s1.shaft.W, 0) + ' N rotor weight; 10 % of the gap is ' + fx(s1.shaft.deltaLimit * 1e3, 2) + ' mm' : '—', null, '0.008 mm in a 1.2 mm gap'),
    trow('Shaft stress (provisional)', s1.shaft ? 'required diameter ' + fx(s1.shaft.d_req * 1e3, 1) + ' mm against the ' + fx(s1.shaft.d_journal * 1e3, 0) + ' mm journal' : '—', null, 'not given')]));
  const s2 = t.stage2;
  parts.push(ttable('Stage 2: no load', [
    trow('Magnetization curve at 1,750 rpm', s2.mag.filter(m => m.I_F === 0.2 || m.I_F === 0.4).map(m => fx(m.E, 0) + ' V at ' + m.I_F + ' A').join(', ') + (s2.magRated ? ', ' + fx(s2.magRated.E, 0) + ' V at ' + fx(s2.magRated.I_F, 3) + ' A' : ''), null, '109 V at 0.2 A, 202 V at 0.4 A, 232 V at 0.587 A'),
    trow('No-load run', s2.nl ? fx(s2.nl.n, 0) + ' rpm, line current ' + fx(s2.nl.I_L, 2) + ' A' : s2.nlErr, null, '1,791 rpm, 0.90 A'),
    trow('Overspeed, 125 % for 1 minute', s2.overspeed ? fx(s2.overspeed.n, 0) + ' rpm, ' + fx(s2.overspeed.v, 1) + ' m/s (limit 30 m/s)' : '—', s2.overspeed ? s2.overspeed.ok : false, '2,190 rpm, 18 m/s')]));
  parts.push(el('div', { class: 'twocharts' }, lineChart({ W: 420, H: 250, series: [{ pts: s2.mag.map(m => [m.I_F, m.E]), color: '#1f5fa8' }], marks: s2.magRated ? [{ x: s2.magRated.I_F, y: s2.magRated.E, label: 'rated I_F' }] : [],
    xLabel: 'Field current I_F (A)', yLabel: 'E_A at 1,750 rpm (V)', xdp: 1, yZero: true, aria: 'Magnetization curve' }), heatChart(t)));
  if (fl) {
    const s3 = t.stage3;
    const at = p => t.run.find(x => x.percent === p);
    const steadyTxt = s3.steady ? 'speed falls steadily to 125 %' : 'speed rises somewhere below 125 % load (armature reaction)';
    parts.push(ttable('Stage 3: load', [
      trow('Load run, 0 to 150 %', 'rated: ' + fx(fl.n, 0) + ' rpm, ' + fx(fl.eta * 100, 1) + ' %' + (at(150) && at(150).op ? '; 150 %: ' + fx(at(150).op.n, 0) + ' rpm' : '; does not reach 150 %'), true, '1,757 rpm, 89.5 %'),
      trow('Speed regulation and stability', (s3.SR === null ? '—' : fx(s3.SR * 100, 1) + ' %') + '; ' + steadyTxt, s3.steady ? true : 'warn', '1.9 %; speed rises above full load'),
      trow('Commutation, 100 % and 150 %', s3.commutation.map(c => c.percent + ' %: ' + (c.e_r === null ? 'not reached' : 'e_r ' + fx(c.e_r, 2) + ' V')).join('; '), s3.commutation.every(c => c.ok), 'e_r 0.26 V at full load'),
      trow('Heat run', 'armature ' + fx(s3.heat.arm.rise, 0) + ' °C rise (hot spot ' + fx(s3.heat.arm.hot, 0) + ' °C), field ' + fx(s3.heat.field.rise, 0) + ' °C rise (hot spot ' + fx(s3.heat.field.hot, 0) + ' °C); Class F', s3.heat.arm.ok && s3.heat.field.ok, 'armature 26 °C, field 54 °C rise'),
      trow('Cold and hot, rated torque', s3.cold ? fx(s3.cold.n, 0) + ' rpm cold (25 °C), ' + fx(fl.n, 0) + ' rpm hot (75 °C)' : '—', null, '1,684 rpm cold, 1,757 rpm hot'),
      trow('Voltage 10 % low and high, rated torque', s3.voltage.map(v => fx(v.k * d.V_T, 0) + ' V: ' + (v.op ? fx(v.op.n, 0) + ' rpm, ' + fx(v.op.I_A, 1) + ' A' : 'does not run')).join('; '), s3.voltage.every(v => v.ok), '1,635 rpm at 17.5 A; 1,886 rpm at 16.3 A')]));
    const s4 = t.stage4;
    parts.push(ttable('Stage 4: limits', [
      trow('Field weakening at 5 hp', s4.weakening.map(x => x.R + ' Ω: ' + (x.op ? fx(x.op.n, 0) + ' rpm, e_r ' + fx(x.op.e_r, 2) + ' V' + (x.stable ? '' : ', speed rises 100→125 %') : 'does not run')).join('; '),
        s4.weakening.every(x => x.op && x.commutates) ? (s4.weakening.every(x => x.stable) ? true : 'warn') : false, '100 Ω: 1,918 rpm; 200 Ω: 2,112 rpm; 400 Ω: 2,633 rpm')]));
    parts.push(overloadBlock(t));
  }
  return parts;
}

/** Heat-run chart: one thermal mass per winding, rise against time with the Class F limit. */
function heatChart(t) {
  if (!t.fl) return null;
  const h = t.stage3.heat, pts = (rise, tau) => Array.from({ length: 61 }, (_, i) => { const m = i * h.minutes / 60; return [m, rise * (1 - Math.exp(-m * 60 / tau))]; });
  return el('div', null, lineChart({ W: 420, H: 250, xRange: [0, h.minutes], yZero: true,
    series: [{ pts: pts(h.arm.rise, h.tau.tauA_s), color: '#1f5fa8', label: 'Armature, τ = ' + fx(h.tau.tauA_s / 60, 1) + ' min' },
      { pts: pts(h.field.rise, h.tau.tauF_s), color: '#b8692e', dash: '7 3', label: 'Field coil, τ = ' + fx(h.tau.tauF_s / 60, 1) + ' min' }],
    hlines: [{ y: h.arm.riseLimit, label: 'Class F rise limit ' + h.arm.riseLimit + ' °C' }],
    xLabel: 'Time at rated load (min)', yLabel: 'Temperature rise (°C)', aria: 'Heat run' }),
  el('p', { class: 'caption' }, 'One thermal mass per winding (armature copper + laminations; one field coil\'s copper), copper 385 and steel 460 J/(kg·°C). Real motors heat more slowly because the poles and frame heat too.'));
}

/** Score card: gates, then categories and the trial total. */
function scoreBlock(t) {
  const s = t.score;
  if (!s) return el('div', { class: 'status fail' }, el('span', null, 'No score: the motor does not reach rated output.'));
  const gates = el('ul', { class: 'gates' }, s.gates.map(g => el('li', null, el('span', { class: 'light ' + (g.notJudged ? 'none' : g.ok ? 'ok' : 'fail'), 'aria-hidden': 'true' }), ' ',
    g.label + (g.notJudged ? ': shown, not judged yet' : g.ok ? '' : ': fails (decision ' + g.decisions.join(', ') + ')'))));
  if (!s.gatesPass) return el('section', { class: 'scorecard' }, el('h3', null, 'Trial score: no score'), el('p', null, 'A design must pass every gate before it earns points.'), gates);
  const rows = s.cats.map(c => el('tr', null, el('td', null, mt(c.name)), el('td', { class: 'n' }, c.id === 'stab' ? (c.value ? 'falls steadily' : 'rises') : fx(c.value, c.id === 'eff' ? 1 : c.id === 'speed' ? 2 : c.id === 'tpk' || c.id === 'temp' || c.id === 'cost' ? 3 : 2) + (c.unit ? ' ' + c.unit : '')),
    el('td', null, c.id === 'stab' ? 'full if it falls steadily to 125 %; half if it rises' : 'full at ' + c.full + ', zero at ' + c.zero),
    el('td', { class: 'n' }, fx(c.earned, 1) + ' / ' + c.pts), el('td', null, el('span', { class: 'bar' }, el('span', { class: 'barfill', 'data-w': c.frac })))));
  const card = el('section', { class: 'scorecard' }, el('h3', null, 'Trial score: ' + fx(s.total, 1) + ' of 100'),
    el('p', { class: 'note' }, 'Weights and end points are proposals for the 5 hp, 240 V rating; the reference motor scores 80.6. Material prices are placeholders. Scored linearly between the ends.'),
    gates, el('table', null, el('thead', null, el('tr', null, ['Category', 'Your motor', 'Ends', 'Points', ''].map(h => el('th', { scope: 'col' }, h)))), el('tbody', null, rows)));
  card.querySelectorAll('.barfill').forEach(b => { b.style.width = (100 * Number(b.dataset.w)).toFixed(0) + '%'; });
  return card;
}

/** Failure view: what failed, where, and which decision fixes it. */
function failureBlock(t) {
  const fails = [];
  if (t.score) for (const g of t.score.gates) for (const c of g.failed) fails.push({ text: c.label + (c.value ? ': ' + c.value : ''), decision: c.decision, part: partOfCheck(c.id) });
  if (!t.fl) fails.push({ text: 'Does not reach 5 hp: ' + (t.err || ''), decision: 8, part: null });
  if (!fails.length) return null;
  return failView('What failed', fails);
}

/** Part of the cross section a check belongs to. */
function partOfCheck(id) {
  return { armRise: 'armature', fieldRise: 'field', coilFit: 'field', coilNeighbour: 'field', rotorSpeed: 'rotor', coreDepth: 'rotor' }[id] || null;
}

/** Failure list with jump buttons and the cross section showing the failed parts. */
function failView(title, fails) {
  const hot = new Set(fails.map(f => f.part).filter(Boolean));
  return el('section', { class: 'failview' }, el('h3', null, title),
    el('div', { class: 'figwrap' }, el('div', null, el('ul', null, fails.map(f => el('li', null, mt(f.text), ' ',
      OPEN_DECISIONS.includes(f.decision) ? el('button', { type: 'button', onclick: () => goTo(f.decision) }, 'Go to decision ' + f.decision + ': ' + decision(f.decision).title)
        : el('span', { class: 'note' }, '(decision ' + f.decision + ', locked at the Guided level: fix it through the open decisions)'))))),
      hot.size ? el('div', null, viewSection(shown(), { hot, compact: true })) : null));
}

/** Overload to failure: predict the weakest part, then see what failed first. */
function overloadBlock(t) {
  const o = t.stage4.overload;
  const box = el('section', { class: 'step' }, el('h3', null, 'Stage 4: overload to failure'));
  if (!tests.prediction) {
    box.append(el('div', { class: 'predict' }, el('p', null, 'The load rises from 100 % in steps of 25 % until a part fails. Which part fails first?'),
      el('div', { class: 'btns' }, OVERLOAD_PARTS.map(p => el('button', { type: 'button', onclick: () => { tests.prediction = p.part; logOverload(p.part, t); renderView(); } }, p.label)))));
    return box;
  }
  const first = o.fails[0];
  const right = first && first.part === tests.prediction;
  box.append(el('div', { class: 'outcome ' + (!first ? 'wrong' : right ? 'right' : 'wrong') }, el('p', null,
    'You predicted: ' + OVERLOAD_PARTS.find(p => p.part === tests.prediction).label.toLowerCase() + '. ' +
    (first ? 'Failed first at ' + o.failedAt + ' % load: ' + o.fails.map(f => f.what).join('; ') + '.' : 'Nothing failed up to ' + OVERLOAD_MAX_PERCENT + ' % load.'))));
  box.append(el('table', null, el('thead', null, el('tr', null, ['Load', 'I_A', 'Speed', 'Armature rise', 'Field rise', 'e_r'].map(h => el('th', { scope: 'col' }, mt(h))))),
    el('tbody', null, o.steps.filter(s => s.op).map(s => el('tr', { class: s.fails.length ? 'fail' : '' }, el('td', null, s.percent + ' %'), el('td', { class: 'n' }, fx(s.op.I_A, 1) + ' A'),
      el('td', { class: 'n' }, fx(s.op.n, 0) + ' rpm'), el('td', { class: 'n' }, fx(s.op.dT_A, 0) + ' °C'), el('td', { class: 'n' }, fx(s.op.dT_F, 0) + ' °C'), el('td', { class: 'n' }, fx(s.op.e_r, 2) + ' V'))))));
  box.append(el('p', { class: 'caption' }, 'Failure limits (ruling 16 Dec 2026): winding hot spot above 155 °C (Class F, steady-state temperature at that load), e_r above 1.5 V, rotor surface speed above 30 m/s. Loss of field is left out until a residual flux is given.'));
  if (first) box.append(failView('Where it failed', o.fails.map(f => ({ text: f.what, decision: f.decision, part: f.part }))));
  return box;
}

/* ═══ TEST CERTIFICATE ═══ */

/** One-page certificate: nameplate, measured results, score. */
function renderCertificate() {
  const page = document.getElementById('certPage');
  const t = tests.res;
  if (!t || !t.fl) { fill(page, el('p', null, 'Run the tests first.'), el('button', { type: 'button', onclick: () => togglePage('cert', false) }, 'Back to the design')); return; }
  const fl = t.fl, s = t.score, d = t.d;
  const kv = rows => el('dl', { class: 'kv' }, rows.map(([k, v]) => [el('dt', null, mt(k)), el('dd', null, mt(v))]));
  const w = t.w;
  fill(page,
    el('div', { class: 'row noprint' }, el('button', { type: 'button', class: 'primary', onclick: () => window.print() }, 'Print or save as PDF'),
      el('button', { type: 'button', onclick: () => togglePage('cert', false) }, 'Back to the design')),
    el('h2', null, 'Test certificate — DC shunt motor, simulated'),
    el('p', { class: 'note' }, 'DC Shunt Motor Design Simulation ' + document.querySelector('meta[name="version"]').content + ' · ECE 3033 · simulated tests from the first-order design model, not a measured motor.'),
    el('h3', null, 'Nameplate'),
    el('div', { class: 'nameplate' }, kv([['Output', '5 hp (3,730 W)'], ['Volts', fx(d.V_T, 0) + ' V'], ['Amps (line, rated load)', fx(fl.I_L, 1) + ' A'],
      ['Speed', fx(fl.n, 0) + ' rpm'], ['Insulation class', d.insulationClass], ['Efficiency', fx(fl.eta * 100, 1) + ' %'], ['Winding', (d.N_layer === 2 ? 'double' : 'single') + ' layer, ' + ['', 'simplex', 'duplex', 'triplex'][d.plex] + ' ' + d.windingType + ', S ' + d.S + ', T_c ' + d.T_c + ', AWG ' + t.ch.armAWG],
      ['Field', 'N_F ' + fx(d.N_F, 0) + ' per pole, AWG ' + t.ch.fieldAWG]])),
    el('h3', null, 'Measured results'),
    kv([['R_A, R_F at 25 °C', fx(t.stage1.R_A25, 3) + ' Ω, ' + fx(t.stage1.R_F25, 0) + ' Ω'], ['No load', t.stage2.nl ? fx(t.stage2.nl.n, 0) + ' rpm, ' + fx(t.stage2.nl.I_L, 2) + ' A' : '—'],
      ['Rated load', fx(fl.n, 0) + ' rpm, ' + fx(fl.torque, 2) + ' N·m, I_A ' + fx(fl.I_A, 2) + ' A, E_A ' + fx(fl.E_A, 1) + ' V'],
      ['Speed regulation', fx(t.stage3.SR * 100, 1) + ' %' + (t.stage3.steady ? '' : ' (speed rises with load)')], ['Commutation e_r', t.stage3.commutation.map(c => c.percent + ' %: ' + (c.e_r === null ? '—' : fx(c.e_r, 2) + ' V')).join(', ')],
      ['Temperature rise', 'armature ' + fx(fl.dT_A, 0) + ' °C, field ' + fx(fl.dT_F, 0) + ' °C (Class F limit 105 °C)'], ['Overspeed 125 %', fx(t.stage2.overspeed.n, 0) + ' rpm, ' + fx(t.stage2.overspeed.v, 1) + ' m/s'],
      ['Weight', fx(fl.masses.total, 1) + ' kg'], ['Volts per bar', fx(voltsPerBar(d, w, d.V_T), 1) + ' V'], ['Overload', t.stage4.overload.failedAt ? 'first failure at ' + t.stage4.overload.failedAt + ' %: ' + t.stage4.overload.fails[0].what : 'no failure up to 400 %']]),
    el('h3', null, s && s.total !== null ? 'Trial score ' + fx(s.total, 1) + ' of 100' : 'Trial score: no score (a gate failed)'),
    s && s.cats.length ? el('table', null, el('tbody', null, s.cats.map(c => el('tr', null, el('td', null, mt(c.name)), el('td', { class: 'n' }, fx(c.earned, 1) + ' / ' + c.pts))))) : null,
    el('p', { class: 'note' }, 'Weights, end points and material prices are proposals and placeholders (see the data page).'),
    certificateLessonPart());
}

/** Show or hide the data page or the certificate. */
function togglePage(which, open) {
  state.dataOpen = open ? which : false;
  document.getElementById('app').hidden = !!open;
  document.getElementById('dataPage').hidden = !(open && which === 'data');
  document.getElementById('certPage').hidden = !(open && which === 'cert');
  if (open) {
    stopWinding();
    if (which === 'data') renderDataPage(); else renderCertificate();
    document.getElementById(which === 'data' ? 'dataPage' : 'certPage').querySelector('button').focus();
  } else { render(); }
}

/* ═══ LESSON LAYER: WHAT THIS CHANGES ═══ */
// Notes drawn from the brief's decision table, winding, shunt-field and one-change sections (approved with Phase 4, Doug 16 Dec 2026).
const WHAT_CHANGES = {
  1: ['Sets every later target: the rated torque T = P/ω and the current the design must carry.', 'Only 5 hp at 240 V is offered until reference motors for other ratings are given.'],
  2: ['A bigger air gap takes more of the field ampere-turns, so there is less flux and the speed rises.', 'A smaller gap saves field copper but is harder to build, and the gain is limited: the teeth saturate.'],
  3: ['D²L sets how much torque the rotor can make (output equation).', 'A longer core gives more flux, less speed and more torque. A larger diameter raises the rotor surface speed.'],
  4: ['More slots run smoother but leave thinner teeth.', 'Wider slots hold more copper but choke the flux in the teeth (B_t rises), so the speed rises.'],
  5: ['Layers and slots set the number of coils C, which is also the number of commutator bars.', 'Fewer bars means more volts between neighbouring bars (15 V at most without interpoles).', 'The winding must close: with 38 slots a simplex wave winding does not close.'],
  6: ['Lap gives a = mP parallel paths; wave gives a = 2m.', 'Keep the turns and change only lap or wave, and the speed of this 4-pole motor doubles.', 'With the same copper in the slots, lap and wave give the same motor: the choice decides wire size, brush arms, equalizers and commutation.'],
  7: ['Plex m multiplies the parallel paths. Windings beyond duplex are uncommon.', 'The winding may split into separate closed circuits: gcd(C, y_c) of them.', 'The brush must cover at least m bars.'],
  8: ['Turns per coil set the number of conductors Z.', 'The flux hardly moves, so the speed falls almost in proportion as the turns rise. More turns also mean a hotter armature at the same wire size.'],
  9: ['Thinner wire raises R_A: more copper loss, lower efficiency and a hotter armature.', 'Thicker wire needs more of the slot: bare copper may fill at most 0.40 of it (starting value).'],
  10: ['Brushes trade a low contact drop against good commutation.', 'Without interpoles, keep the commutation voltage e_r below about 1 V (starting value).'],
  11: ['Wire gauge sets the field ampere-turns; the number of turns hardly changes them.', 'More turns lower the field current and the field loss, but make the coil deeper.', 'A weaker field lets armature reaction take a larger share of the flux, and the speed can rise with load (see Lessons).'],
  12: ['The frame is part of the magnetic circuit.', 'A thinner frame saves weight but saturates: the flux falls and the speed rises.'],
  13: ['Shaft stiffness and fan cooling against friction and windage.', 'Bearing life stays hidden until bearing load ratings are given.'],
  14: ['Housing is a fit check only in this release (drip-proof). Fasteners are not modelled yet.']
};

/** "What this changes" box for a decision. */
function whatChanges(no) {
  const notes = WHAT_CHANGES[no] || [];
  return notes.length ? el('div', { class: 'whatchanges' }, el('h3', null, 'What this changes'), el('ul', null, notes.map(s => el('li', null, mt(s))))) : null;
}

/* ═══ LESSON LAYER: PREDICTION LOG ═══ */
const CHOICE_LABEL = { N_layer: 'layers', S: 'S', windingType: 'winding', plex: 'plex m', T_c: 'T_c', armAWG: 'armature AWG', N_F: 'N_F', fieldAWG: 'field AWG' };
const NO_CHANGE = 'no change';
const MOVE_WORD = { up: 'up', down: 'down', same: 'about the same', cannot: 'did not run at 5 hp' };
const predLog = [];          // every decision prediction: {no, change, predicted, actual}
const overloadLog = [];      // every overload prediction: {predicted, actual}

/** Words for the difference between two choice sets, e.g. "T_c 3 → 2". */
function describeChange(from, to) {
  const parts = Object.keys(CHOICE_LABEL).filter(k => from[k] !== to[k]).map(k => CHOICE_LABEL[k] + ' ' + from[k] + ' → ' + to[k]);
  return parts.length ? parts.join(', ') : NO_CHANGE;
}

/** Add a decision prediction to the log. */
function logPrediction(no, predicted) {
  predLog.push({ no, change: describeChange(state.committed, state.trial), predicted,
    actual: movement(evaluate(state.committed), evaluate(state.trial)) });
}

/** Add an overload prediction to the log. */
function logOverload(predicted, t) {
  const first = t.stage4.overload.fails[0];
  overloadLog.push({ predicted, actual: first ? first.part : 'none', at: t.stage4.overload.failedAt, key: JSON.stringify(t.ch) });
}

/* ═══ LESSON LAYER: LESSONS VIEW ═══ */
// The one-change table [Brief §Change one thing]: label, engine changes, printed speed (rpm), efficiency (%), B_t (T), lesson,
// and where a Guided student can try it (decision, choice changes) or null when the input is locked at the Guided level.
const LESSON_ROWS = [
  ['Air gap 1.2 → 1.8 mm', { g: 1.8e-3 }, 1953, 89.2, 1.60, 'Bigger gap, less flux, more speed', null],
  ['Air gap 1.2 → 0.8 mm', { g: 0.8e-3 }, 1675, 89.6, 1.87, 'Saturation limits the gain', null],
  ['Field wire AWG 25 → 24', { A_fw: awgArea(24) }, 1667, 88.9, 1.88, 'Wire gauge sets ampere-turns', { no: 11, ch: { fieldAWG: 24 } }],
  ['Field turns 2,200 → 3,000', { N_F: 3000 }, 1791, 90.4, 1.75, 'Turns cut field loss, barely move speed', { no: 11, ch: { N_F: 3000 } }],
  ['Core length 97 → 120 mm, frame to 180 mm', { L: 0.120, L_fr: 0.180 }, 1488, 90.0, 1.70, 'More flux, less speed, more torque', null],
  ['Slot width 5.4 → 6.4 mm', { w_s: 6.4e-3 }, 2036, 89.0, 1.89, 'Thin teeth choke the flux', null],
  ['Frame 18 → 12 mm', { t_y: 0.012 }, 1909, 89.3, 1.64, 'The frame is part of the magnetic circuit', null],
  ['Armature wire AWG 14 → 16', { A_w: awgArea(16) }, 1714, 87.2, 1.78, 'R_A rises; the armature runs hotter', { no: 9, ch: { armAWG: 16 } }],
  ['Turns per coil 3 → 2', { T_c: 2 }, 2639, 88.5, 1.80, 'Fewer conductors, much higher speed', { no: 8, ch: { T_c: 2 } }],
  ['Turns per coil 3 → 4, AWG 15', { T_c: 4, A_w: awgArea(15) }, 1306, 87.7, 1.75, 'More conductors, lower speed, hotter armature', { no: 8, ch: { T_c: 4, armAWG: 15 } }]
];
const WEAK_FIELD_AWG = 26;   // field wire for the armature-reaction lesson [Brief §The hidden lesson]
const lesson = { rows: null, ar: null };

/** Engine results for the one-change rows (computed once). */
function lessonRows() {
  if (lesson.rows) return lesson.rows;
  lesson.rows = LESSON_ROWS.map(row => { try { return atShaftPower(withChanges(row[1]), REFERENCE_DESIGN.P_rated_W, {}); } catch (e) { return null; } });
  return lesson.rows;
}

/** Speed against load for the reference field and the weak field (computed once). */
function armatureReactionRuns() {
  if (lesson.ar) return lesson.ar;
  const run = ch => LOAD_RUN_PERCENTS.map(p => { try { return [p, atShaftPower(designOf(ch), REFERENCE_DESIGN.P_rated_W * p / 100, {}).n]; } catch (e) { return null; } }).filter(Boolean);
  lesson.ar = { ref: run(REFERENCE_CHOICE), weak: run(Object.assign({}, REFERENCE_CHOICE, { fieldAWG: WEAK_FIELD_AWG })) };
  return lesson.ar;
}

/** Try a one-change row in its Guided decision: the student predicts first. */
function tryLesson(t) {
  state.current = t.no;
  state.trial = Object.assign({}, state.committed, t.ch);
  state.phase = 'ask'; state.prediction = null;
  render();
  document.getElementById('decision').focus();
}

/** Lessons view: one-change table, the shunt-field equation, lap or wave, armature reaction and the series winding. */
function viewLessons(r) {
  const rows = lessonRows();
  const ar = armatureReactionRuns();
  const d = r.d;
  const NI = d.V_T * d.A_fw / (rhoCopper(T_RATED_WINDING_C) * d.P * r.fc.L_f);
  return el('div', { class: 'lessons' },
    el('h3', null, 'Change one thing'),
    el('p', null, 'Each row changes one input of the reference motor and reloads it to 5 hp. "This model" is calculated now; "printed" is the value in the design reference. Rows you can change at the Guided level have a Try button: it takes you to that decision, sets the change, and asks you to predict first.'),
    el('table', null, el('thead', null, el('tr', null, ['Change', 'Speed (rpm)', 'Efficiency (%)', 'B_t (T)', 'Lesson', ''].map(h => el('th', { scope: 'col' }, mt(h))))),
      el('tbody', null, el('tr', null, el('td', null, 'Reference'), el('td', { class: 'n' }, '1,757'), el('td', { class: 'n' }, '89.5'), el('td', { class: 'n' }, '1.78'), el('td', null, 'Starting point'), el('td', null, '')),
        LESSON_ROWS.map((row, i) => {
          const op = rows[i];
          const v = (calc, printed, dp) => op ? fx(calc, dp) + ' (printed ' + fx(printed, dp) + ')' : 'does not run';
          return el('tr', null, el('td', null, row[0]), el('td', { class: 'n' }, v(op && op.n, row[2], 0)), el('td', { class: 'n' }, v(op && op.eta * 100, row[3], 1)),
            el('td', { class: 'n' }, v(op && op.mag.B_t, row[4], 2)), el('td', null, mt(row[5])),
            el('td', null, row[6] ? el('button', { type: 'button', onclick: () => tryLesson(row[6]) }, 'Try in decision ' + row[6].no) : el('span', { class: 'note' }, 'locked in Guided')));
        }))),
    el('p', { class: 'note' }, 'Try applies the change to your locked design, which may differ from the reference, so your numbers can differ from the row.'),
    el('h3', null, 'Wire gauge sets the field ampere-turns'),
    el('p', null, mt('With the field across V_T, the turns cancel out of the ampere-turns: R_F grows with N_F, so I_F falls in step. Only the wire area A_fw and the mean turn length L_f remain.')),
    el('div', { class: 'eq' }, mt('N_{F} I_{F} = V_{T} A_{fw} / (ρ P L_{f}) = 240 × ' + fx(d.A_fw * 1e6, 4) + ' mm² / (' + fx(rhoCopper(T_RATED_WINDING_C) * 1e8, 3) + '×10⁻⁸ Ω·m × ' + d.P + ' × ' + fx(r.fc.L_f, 3) + ' m) = ' + fx(NI, 0) + ' A-t')),
    el('p', null, 'More turns lower the field current and the field loss, so efficiency rises a little; the speed barely moves.'),
    el('h3', null, 'Lap or wave'),
    el('p', null, 'With the same copper in the slots, lap and wave give the same motor. The choice decides the wire size, the brush arms, the equalizers and the commutation. If only lap or wave is changed and the turns are kept, the speed doubles, because a lap winding of this 4-pole motor has twice the parallel paths.'),
    el('div', { class: 'eq' }, mt('n = 60 a E_{A} / (P Z Φ): lap a = m P = 4, wave a = 2 m = 2 (simplex)')),
    el('h3', null, 'The hidden lesson: armature reaction'),
    lineChart({ series: [{ pts: ar.ref, color: '#1f5fa8', label: 'Reference field, AWG 25' }, { pts: ar.weak, color: '#b3261e', dash: '6 3', label: 'Thinner field wire, AWG ' + WEAK_FIELD_AWG }],
      xLabel: 'Load (% of rated 5 hp shaft power)', yLabel: 'Speed n (rpm)', aria: 'Speed against load for field wire AWG 25 and AWG ' + WEAK_FIELD_AWG }),
    el('p', { class: 'caption' }, 'Calculated with this model (first-order, Simpson armature reaction); field wire gauge is the only change. Everything else is the reference motor.'),
    el('p', null, 'The armature weakens one pole tip and strengthens the other. Saturated teeth lose more than they gain, so the total flux falls as the load rises. A thinner field wire gives a weaker field, so armature reaction takes a larger share of the flux. The speed then climbs with load, and that can be unstable. The reference motor does the same, mildly, above full load.'),
    el('div', { class: 'eq' }, mt('Φ = ⅙ [Φ(F_{gt} − X) + 4 Φ(F_{gt}) + Φ(F_{gt} + X)],  X = ψ I_{A} Z / (2 a P)')),
    el('h3', null, 'The stabilizing series winding'),
    el('p', null, 'Manufacturers offer stabilized shunt motors, which add a small series winding to prevent the rise. A few turns on each pole carry the armature current, so their ampere-turns grow with the load and make up for the flux that armature reaction takes away; the speed then falls with load again.'),
    el('p', { class: 'note' }, 'This tool does not include a series winding. To keep the speed from rising here, work with the shunt field (decision 11) and the armature winding.'));
}

/* ═══ LESSON LAYER: HOMEWORK ═══ */
// First homework, Guided level, drawn from the brief (Guided level, prediction flow, Stage 4, lessons). Wording approved by Doug, 16 Dec 2026.
const HW_REFERENCE_SCORE = 80.6;     // reference motor trial score (engine, Phase 3)
const HW_MIN_CHANGED = 2;            // open decisions locked at a value different from the reference
const HW_TEXT_MAX = 1500;            // characters per written answer
const HW_NAME_MAX = 80;              // characters for the name or team
const HW_QUESTIONS = [
  { id: 'q1', text: 'Your trial score against the reference motor (' + HW_REFERENCE_SCORE + '): which score categories moved, and which of your decisions moved them?' },
  { id: 'q2', text: 'Field wire gauge or field turns: which moves the speed more, and why? Use N_F I_F = V_T A_fw / (ρ P L_f).' },
  { id: 'q3', text: 'Does your motor\'s speed rise or fall between 100 % and 125 % load? What makes the speed of a shunt motor rise with load, and how do manufacturers prevent it?' }
];
const hw = { name: '', answers: { q1: '', q2: '', q3: '' } };

/** Choice keys an open decision sets. */
const DECISION_KEYS = { 5: ['N_layer', 'S'], 6: ['windingType'], 7: ['plex'], 8: ['T_c'], 9: ['armAWG'], 11: ['N_F', 'fieldAWG'] };

/** Status of each homework task for the locked design. */
function homeworkStatus() {
  const ch = state.committed;
  const r = evaluate(ch);
  const key = JSON.stringify(ch);
  const tested = tests.res && !tests.res.error && JSON.stringify(tests.res.ch) === key;
  const s = tested ? tests.res.score : null;
  const allLocked = OPEN_DECISIONS.filter(n => n !== 1).every(n => state.locked.has(n));
  const changed = Object.keys(DECISION_KEYS).filter(n => state.locked.has(Number(n)) && DECISION_KEYS[n].some(k => ch[k] !== REFERENCE_CHOICE[k]));
  const predicted = OPEN_DECISIONS.filter(n => n !== 1 && predLog.some(p => p.no === n && p.change !== NO_CHANGE)); // only predictions on a real change count (ruling 16 Dec 2026)
  const overloadDone = tested && overloadLog.some(o => o.key === key);
  const answered = HW_QUESTIONS.filter(q => hw.answers[q.id].trim()).length;
  return [
    { id: 'h1', title: 'Lock every open decision', text: 'Decisions 5 to 9 and 11, each locked (green or amber).', done: allLocked,
      now: 'Locked ' + OPEN_DECISIONS.filter(n => n !== 1 && state.locked.has(n)).length + ' of 6.' },
    { id: 'h2', title: 'Predict before you look', text: 'Make at least one speed prediction in each open decision before seeing the result. Only a prediction made on a change counts. Predictions are not graded.', done: predicted.length === 6,
      now: 'Predicted in ' + predicted.length + ' of 6' + (predicted.length ? ' (decisions ' + predicted.join(', ') + ').' : '.') },
    { id: 'h3', title: 'Make the design your own', text: 'Lock at least ' + HW_MIN_CHANGED + ' open decisions at a value different from the reference motor.', done: changed.length >= HW_MIN_CHANGED,
      now: changed.length ? 'Changed: decisions ' + changed.join(', ') + '.' : 'No locked decision differs from the reference yet.' },
    { id: 'h4', title: 'Meet the rating and pass every gate', text: 'Run the tests on the locked design: it must reach 5 hp with every score gate passed.', done: !!(s && s.gatesPass && r.op),
      now: !tested ? 'Tests not run on the locked design yet.' : s && s.gatesPass ? 'Gates pass; trial score ' + fx(s.total, 1) + '.' : 'A gate fails: ' + (s ? s.gates.filter(g => !g.ok).map(g => g.label).join(', ') : 'no score') + '.' },
    { id: 'h5', title: 'Predict the weakest part', text: 'In Tests and score, predict which part fails first in Stage 4, then see the result.', done: !!overloadDone,
      now: overloadDone ? 'Predicted and run.' : 'Not yet, for the locked design.' },
    { id: 'h6', title: 'Explain', text: 'Answer the three questions below in your own words.', done: answered === HW_QUESTIONS.length, now: answered + ' of ' + HW_QUESTIONS.length + ' answered.' }
  ];
}

/** Homework view: tasks with live ticks, written answers and the hand-in route. */
function viewHomework() {
  const st = homeworkStatus();
  const nameId = 'hwName';
  return el('div', { class: 'homework' },
    el('h3', null, 'First homework: a 5 hp, 240 V shunt motor of your own (Guided)'),
    el('p', null, 'Start from the reference motor. Work through the open decisions, predict before each result, and hand in the test certificate.'),
    el('ol', { class: 'tasks' }, st.map(t => el('li', { class: t.done ? 'done' : '' },
      el('span', { class: 'tick', 'aria-hidden': 'true' }, t.done ? '✓' : '○'),
      el('div', null, el('strong', null, t.title + (t.done ? ' — done' : '')), el('p', null, mt(t.text)), el('p', { class: 'note' }, mt(t.now)))))),
    el('h3', null, 'Questions'),
    el('p', null, el('label', { for: nameId }, 'Name or team '),
      el('input', { id: nameId, type: 'text', maxlength: HW_NAME_MAX, value: hw.name, oninput: e => { hw.name = e.target.value; } })),
    HW_QUESTIONS.map((q, i) => el('div', { class: 'question' },
      el('label', { for: 'hw-' + q.id }, mt((i + 1) + '. ' + q.text)),
      el('textarea', { id: 'hw-' + q.id, rows: 4, maxlength: HW_TEXT_MAX, oninput: e => { hw.answers[q.id] = e.target.value; } }, hw.answers[q.id]))),
    el('p', { class: 'note warnnote' }, 'Answers are kept only while this page is open; nothing is saved. Print the test certificate (it includes your answers and predictions) before you close the page.'),
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: () => document.getElementById('btnCert').click() }, 'Open the test certificate')));
}

/** Homework and prediction sections for the certificate. */
function certificateLessonPart() {
  const st = homeworkStatus();
  const moveRow = p => el('tr', { class: p.predicted === p.actual ? '' : 'warn' }, el('td', null, String(p.no)), el('td', null, mt(p.change)),
    el('td', null, MOVE_WORD[p.predicted]), el('td', null, MOVE_WORD[p.actual]), el('td', null, p.predicted === p.actual ? 'yes' : 'no'));
  const partWord = id => { const p = OVERLOAD_PARTS.find(x => x.part === id); return p ? p.label : 'nothing failed'; };
  return [
    el('h3', null, 'Homework' + (hw.name.trim() ? ' — ' + hw.name.trim() : '')),
    el('table', null, el('tbody', null, st.map(t => el('tr', null, el('td', null, t.done ? '✓ done' : '○ not done'), el('td', null, t.title), el('td', { class: 'note' }, mt(t.now)))))),
    HW_QUESTIONS.map((q, i) => el('div', { class: 'answer' }, el('p', null, el('strong', null, mt((i + 1) + '. ' + q.text))), el('p', { class: 'answertext' }, hw.answers[q.id].trim() || '(no answer)'))),
    el('h3', null, 'Predictions (not graded)'),
    predLog.length ? el('table', null, el('thead', null, el('tr', null, ['Decision', 'Change', 'Predicted speed', 'Speed went', 'Right'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', null, predLog.map(moveRow))) : el('p', null, 'No decision predictions made.'),
    overloadLog.length ? el('table', null, el('thead', null, el('tr', null, ['Overload: predicted first failure', 'Failed first', 'Right'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', null, overloadLog.map(o => el('tr', null, el('td', null, partWord(o.predicted)), el('td', null, partWord(o.actual) + (o.at ? ' at ' + o.at + ' %' : '')), el('td', null, o.predicted === o.actual ? 'yes' : 'no'))))) : null
  ];
}

/* ═══ DATA PAGE ═══ */

/** Simple table from a header and rows. */
function table(head, rows) {
  return el('table', null, el('thead', null, el('tr', null, head.map(h => el('th', { scope: 'col' }, h)))),
    el('tbody', null, rows.map(r => el('tr', null, r.map(c => el('td', null, mt(c)))))));
}

/** The data page: placeholders, rulings and data gaps. */
function renderDataPage() {
  const page = document.getElementById('dataPage');
  fill(page,
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: () => toggleData(false) }, 'Back to the design')),
    el('h2', null, 'Data page'),
    el('p', null, 'Every placeholder and starting value used in this release, the rulings that fixed values the source left open, and the data still missing. A placeholder stays listed here until it is replaced.'),
    el('h3', null, 'Placeholders and starting values'),
    table(['Item', 'Value used', 'Status'], [
      ['Pole leakage factor σ', '1.15', 'starting value'],
      ['Frame flux density range', '1.1 to 1.4 T', 'starting value'],
      ['Slot fill limit (bare copper / slot area)', '0.40, round wire', 'starting value'],
      ['Air-gap range', '0.8 to 2 mm', 'starting value'],
      ['Commutator bar pitch', 'warn below 4 mm, reject below 2.5 mm', 'starting value'],
      ['Commutation voltage e_{r}', 'below about 1 V without interpoles', 'starting value'],
      ['Core-loss build factor', '2.0', 'starting value'],
      ['Slot roughness factor k_{r}', '5', 'starting value'],
      ['Fan pressure and efficiency', '150 Pa, 25 %', 'starting values'],
      ['Turns per coil T_{c} offered', '1 to 6', 'placeholder range (ruling 16 Dec 2026)'],
      ['Armature wire offered', 'AWG 12 to 20', 'placeholder range (ruling 16 Dec 2026)'],
      ['Field turns per pole N_{F} offered', '1,000 to 4,000 in steps of 100', 'placeholder range (ruling 16 Dec 2026)'],
      ['Field wire offered', 'AWG 22 to 28', 'placeholder range (ruling 16 Dec 2026)'],
      ['Prediction "about the same"', 'speed within ±1 %', 'placeholder'],
      ['Score weights and end points', 'as in the brief; reference motor 80.6', 'proposals; shown as a trial score'],
      ['Relative material prices per kg', 'laminations and poles 2.5, frame and shaft 1.2, copper 11', 'placeholders (not market data)'],
      ['Overspeed test', '125 % of the rated-load speed for 1 minute', 'starting value'],
      ['Specific heat for the heat run', 'copper 385, lamination steel 460 J/(kg·°C)', 'handbook values (ruling 16 Dec 2026)'],
      ['Shaft deflection load', 'rotor weight (laminations, armature copper, commutator, shaft); 0.0069 mm against the printed 0.008 mm', 'provisional, kept by ruling 16 Dec 2026; shown, not judged'],
      ['Shaft stress', 'd = [16/(π τ_{allow}) √((K_{b} M)² + (K_{t} T)²)]^{1/3}, M = 1.5 × 490 N × 60 mm, K_{b} 1.5, K_{t} 1.0, τ_{allow} 41 MPa', 'provisional; K_{b} kept on top of the 1.5 belt factor (ruling 16 Dec 2026); shown, not judged'],
      ['Class F winding rise limit', '105 °C by resistance, 40 °C ambient', 'AC motor table used as a stand-in for DC'],
      ['Hot-spot allowance', '10 °C added to the calculated rise', 'starting value'],
      ['Wire areas not listed in the source', 'AWG definition: d = 0.127 mm × 92^((36 − n)/39)', 'ruling 16 Dec 2026'],
      ['Homework answer length', 'up to 1,500 characters each', 'placeholder'],
      ['Armature-reaction lesson', 'field wire AWG 26 against the reference AWG 25', 'from the design reference']]),
    el('h3', null, 'Rulings that fixed values'),
    table(['Item', 'Ruling'], [
      ['Pole steel', 'M-19 laminations'],
      ['Tooth and core mass', 'S·w_{t}·d_{s}·L_{i} plus the core-back annulus, × 7,650 kg/m³'],
      ['Pole mass', 'body w_{p}(h_{p} − t_{shoe}) plus shoe ψτ t_{shoe}, × L_{i} × 7,650 kg/m³'],
      ['Volts per bar', 'V_{T} P / C'],
      ['Pole height h_{p}', '56 mm total, including the 8 mm shoe'],
      ['Total bearing load F_{b}', '882 N, fixed'],
      ['Insulation class', 'Class F (155 °C total)'],
      ['Slots in the Guided level', 'S = 38 or 39, offered in decision 5'],
      ['Longitudinal section', 'left out until its dimensions are stated'],
      ['Red designs', 'may be kept unlocked and fixed in another decision'],
      ['Rotor-speed gate', 'at the 125 % overspeed test'],
      ['Stage 4', 'overload to failure with the limits above; loss of field left out'],
      ['Homework', 'drawn from the design reference, inside the tool; handed in on the test certificate; wording approved (six tasks, three questions, at least 2 decisions changed)'],
      ['Homework answers', 'not saved; kept only while the page is open'],
      ['Prediction task', 'only a prediction made on a change counts'],
      ['"What this changes" notes and lesson text', 'approved with Phase 4'],
      ['Overload failure limits', 'hot spot above 155 °C; e_{r} above 1.5 V; rotor surface speed above 30 m/s; 100 % to 400 % in steps of 25 %'],
      ['Light sparking', 'e_{r} up to 1.0 V'],
      ['Voltage test', '±10 % V_{T} at rated torque'],
      ['Speed stability score', 'the brief\'s rule: any rise from 0 to 125 % load gives half marks'],
      ['B–H above the measured data', 'slope of air above the top data point, for every material; flagged on screen'],
      ['Brushes', 'one brush per arm, 8 × 12.5 mm, 4 arms'],
      ['Single-layer e_{r}', '1.056 V against the printed 1.0 V, accepted as is (the design is rejected on volts per bar either way)'],
      ['Predictions', 'recorded on the test certificate, not graded'],
      ['Stabilizing series winding', 'not included; explained in the lesson text (brief default)']]),
    el('h3', null, 'Data still missing'),
    table(['Missing', 'Until then'], [
      ['Reference motor and starting design for other ratings', 'Only 5 hp, 240 V, 1750 rpm is offered'],
      ['Slot liner and wedge thickness, wire insulation', 'Slot detail shows bare copper; fill limit 0.40 used; insulation test shows the test voltage only'],
      ['Residual flux', 'Loss-of-field test left out; magnetization curve starts at 0 V'],
      ['Load for the rotor-deflection rule', 'Rotor weight used; shaft values shown as provisional, not gated'],
      ['Material prices', 'Relative prices above are used for the trial cost category'],
      ['Bearing load ratings', 'Bearing life not shown'],
      ['End-shield stiffness and enclosure cooling', 'Housing locked; drip-proof only'],
      ['Fan curve', 'Fixed reference fan'],
      ['DC frame dimensions', 'No mounting drawing in this release']]),
    el('h3', null, 'Model'),
    el('p', null, 'Steady state, first-order magnetic-circuit design equations: gap, teeth, core, pole and frame ampere-turns with tabulated B–H curves; armature reaction by Simpson\'s rule over the pole face; copper at 75 °C. Not a field solution. ' +
      'Speed is the result of the design at 5 hp; base speed 1750 rpm is the target.'));
}

/** Show or hide the data page. */
function toggleData(open) { togglePage('data', open); }

/* ═══ START ═══ */

/** Wire the fixed controls and draw the first screen. */
function start() {
  document.getElementById('btnData').addEventListener('click', () => togglePage('data', state.dataOpen !== 'data'));
  document.getElementById('btnCert').addEventListener('click', () => { if (!tests.res || tests.key !== designKey()) runTestsThen(() => togglePage('cert', true)); else togglePage('cert', true); });
  document.getElementById('btnRestart').addEventListener('click', restart);
  for (const b of document.querySelectorAll('.tabs button')) {
    b.addEventListener('click', () => { state.view = b.dataset.view; renderView(); });
  }
  render();
}

try { start(); } catch (e) {
  const f = document.getElementById('fatal');
  f.textContent = 'The tool could not start: ' + e.message;
  f.hidden = false;
}
