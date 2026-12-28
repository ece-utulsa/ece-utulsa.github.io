/* TOC (this file): PAGE — guided design, test bench, lessons and homework for a 3 to 25 hp, 240 V, 1750 rpm shunt motor.
 *  CONSTANTS · DOM HELPERS · BACKGROUND JOBS · FIGURES · DESIGN STATE AND SOLVE · DECISIONS · DECISION CARD ·
 *  DECISION DRAWINGS · DECISION FEEDBACK · RESULTS STRIP · CHECKS TABLE · VIEW: CROSS SECTION · VIEW: SLOT DETAIL ·
 *  VIEW: WINDING · CHARTS · VIEW: B–H CHART · TESTS: STATE AND RUN · VIEW: TEST BENCH · VIEW: POWER FLOW ·
 *  VIEW: TESTS AND SCORE · TEST CERTIFICATE · DESIGN GUIDE · LESSON LAYER: WHAT THIS CHANGES · LESSON LAYER: LESSONS VIEW ·
 *  LESSON LAYER: HOMEWORK · DATA PAGE · START
 * Uses the engine functions and constants (engine/*.js), which the build puts in the same scope.
 * Units: SI inside; mm with inches beside on screen; speed in rpm. Motor convention for currents.
 * Drawings are laid out in CSS pixels at the width they are shown, so text keeps its size at any zoom.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SVG_NS = 'http://www.w3.org/2000/svg';
const MATH_SPLIT_GROUP = 3;              // mathParts: each split group is text, the _ or ^ marker, the script
const CATALOG_I_L = [{ who: 'GE', amps: 17.2 }, { who: 'Baldor', amps: 17.7 }]; // A, catalog 5 hp 240 V motors [Brief §Step 1]
const RATING_HP_LIST = [1, 2, 3, 5, 7.5, 10, 15, 20, 25];                // hp sizes named in decision 1; RATINGS_HP (engine) are offered
const RATING_V_LIST = [120, 240, 500];                                   // V, terminal voltages named in decision 1 (only 240 V offered)
const WIND_STEP_MS = 220;              // winding animation: one coil per this many ms
const B_COLOR_MAX_T = 2.0;             // colour scale for flux density runs 0 to this, T
const B_COLOR_STOPS = [[238, 244, 251], [111, 163, 216], [18, 63, 115]]; // light to dark blue (RGB); copper stays orange
const B_SCALE_STEPS = 20;              // blocks in the flux-density colour key
const B_COLOR_HALF = 0.5;              // the colour scale's middle stop sits at half of B_COLOR_MAX_T
const B_SCALE_CELL_MID = 0.5;          // each key block shows the colour at its own centre
const B_SCALE_LABELS_T = [0, 1, 2];    // T, labels on the colour key
const RESULT_CACHE_MAX = 60;           // designs kept in the result cache
const LOG_MAX = 200;                   // locks kept in the undo history
const OPEN_DECISIONS = [DEC.RATING, DEC.POLES_GAP, DEC.ROTOR, DEC.LAP_WAVE, DEC.PLEX, DEC.SLOTS, DEC.LAYERS, DEC.TURNS, DEC.ARM_WIRE, DEC.BRUSHES, DEC.FIELD, DEC.FRAME, DEC.SHAFT, DEC.HOUSING]; // Guided level, v0.7.2: all open
const UM_PER_M = 1e6;                  // m → µm (shaft deflection)
const PA_PER_MPA = 1e6;                // Pa in a MPa (bolt stress)
const M2_TO_CM2 = 1e4;                 // cm² per m² (brush area and current density)
const MS_PER_S = 1e3;                  // ms per s (commutation time)
const W_PER_KW = 1e3;                  // W per kW (Rule S table on the data page)
const BRUSH_POLARITIES = 2;            // the arms split into + and − sets; each set carries the whole I_A
const PLEX_NAMES = ['', 'simplex', 'duplex', 'triplex'];
const PLEX_TRIPLEX = 3;                // m for a triplex winding
const AWG_AREA_DP = { arm: 3, field: 4 }; // mm² decimals shown for armature and field wire
const RHO_DISPLAY_SCALE = 1e8;         // ρ shown as ×10⁻⁸ Ω·m
const PHI_TO_MWB = 1e3;                // Wb to mWb
const D2L_SCALE = 1e3;                 // D²L shown as ×10⁻³ m³
const THIN_WALL_MM = 1;                 // mm, commutator bars shallower than this are shown to 0.01 mm
const DP_SHOWN = Object.freeze({        // display decimals, by quantity
  m: 3,                                  // a length written in metres inside an equation
  rho: 3,            // ρ, ×10⁻⁸ Ω·m
  length_m: 3,       // lengths shown in metres (mean turn, coil, bearing bore)
  flux_mWb: 3,       // flux per pole, mWb
  ohm: 3,            // armature resistance, Ω
  fieldCurrent: 3,   // field current I_F, A
  current: 2,        // armature and line current, A
  torque: 2,         // N·m
  kT: 3,             // torque per ampere k_T, N·m/A
  D2L: 3,            // D²L, ×10⁻³ m³
  B: 3,              // flux density, T
  factor: 3,         // dimensionless factors such as Carter's k_c
  wire_mm: 3,        // bare wire diameter, mm
  flow: 4,           // fan airflow, m³/s
  coolCoef: 4,       // cooling coefficient w_c, W/(in²·°C)
  area_m2: 3,        // cooling surface, m²
  deflection_mm: 5,  // shaft deflection, mm (a few µm)
  deflection_in: 6,  // the same in inches (DEFECT-DSM-013)
  mmFine: 1,         // lesson-table lengths shown to 0.1 mm (gap, slot width)
  mmWhole: 0,        // lesson-table lengths shown to 1 mm (core, frame)
  inFine: 3,         // inches beside lengths under about 25 mm
  inWhole: 2,        // inches beside lengths of about 100 mm and more
  mmHundredth: 2,    // lengths shown to 0.01 mm (air gap, tooth width, slot pitch, path lengths, deflection limit)
  inAlone: 2,        // inches shown on their own (scale bar, NEMA shaft heights)
  commSpeed: 2,      // commutator surface speed, m/s
  ms: 2              // commutation time, ms
});
const SCRIPT_FONT_SCALE = '75%';      // subscript and superscript size in drawings
const STATUS_GLYPH = { ok: '✓', warn: '!', fail: '✕', none: '–' }; // shape beside the colour of every status light

const COLOR = Object.freeze({          // named colours (light theme: dark text on light); parts take PART_COLOR (views.js), the same in every view
  ink: '#15202b', grid: '#e1e6eb', accent: '#1f5fa8', fail: '#b3261e', hot: '#d0362c', prev: '#5d6d7e',
  outline: '#333333', white: '#ffffff', copper: PART_COLOR.copper, copperDark: '#c8641a', copperLight: '#f0a35e', copperEdge: PART_COLOR.copperEdge,
  teeth: PART_COLOR.armature, core: PART_COLOR.armature, pole: PART_COLOR.pole, frame: PART_COLOR.frame, shaft: PART_COLOR.shaft, gap: PART_COLOR.gap, toothRegion: PART_COLOR.armature,
  flowMain: '#7ea6d6', flowLoss: '#e6a24a', flowLossEdge: '#9a5b12', flowOut: '#3f7fc4', air: '#5d6d7e',
  red: '#c0392b', green: '#2e8b57', purple: '#8e44ad', amber: '#b06f00', teal: '#13808f', brown: '#7f5539',
  castSteel: '#3d7a1f', castIron: '#6b3fa0', muted: '#4a5866', rule: '#d5dbe1', bar: '#2c5f8a'
});
const CURVE_STYLE = {
  M19_29ga: { color: COLOR.accent, dash: '', name: 'M-19, 29 ga (armature, poles)' },
  Steel1020: { color: COLOR.frame, dash: '8 4', name: '1020 steel (frame)' },
  SteelCastingAsCast: { color: COLOR.castSteel, dash: '3 3', name: 'Steel casting, as cast' },
  GrayCastIronAsCast: { color: COLOR.castIron, dash: '10 3 2 3', name: 'Gray cast iron, as cast' }
};
const AIR_STYLE = { color: COLOR.air, dash: '2 4', name: 'Air, B = μ₀H (air gap)' };
const PATH_COLORS = [COLOR.accent, COLOR.red, COLOR.green, COLOR.purple, COLOR.amber, COLOR.teal, COLOR.brown, COLOR.prev]; // one per parallel path

const FONT = Object.freeze({ label: 13, tick: 12 });  // px, text in every drawing (≥ 11 px at 125 % zoom)
const FIG = Object.freeze({                            // layout of drawings, px
  fallbackW: 520, minW: 260, pad: 8, labelCol: 132, labelGap: 12, leaderDot: 2, scaleBarMm: 50,
  sectionMaxPx: 460, compactPx: 260, selStroke: 2.4, stroke: 0.8, thinStroke: 0.5, hotStroke: 2.4, hotDash: '6 4', hotRing: 4,
  slotMaxH: 330, slotMarginMm: 6, slotSpanPitches: 1.6, slotRowsGap: 1e-9, conductorFill: 0.98, dimGap: 8, dimTick: 4,
  windMaxPx: 380, windMargin: 30, windTick: 7, windNumEvery: 10, windNumGap: 16, windCurW: 2.4, windW: 0.8, windOpacity: 0.8, windDot: 3.5,
  charW: 0.58
});
const CHART = Object.freeze({                          // line charts, px
  H: 280, Hsmall: 250, L: 66, T: 14, R: 18, B: 50, xTicks: 6, yTicks: 5, tickDrop: 18, tickGap: 6, yTitleX: 16, yTitleDeg: -90, xTitleUp: 10,   // yTitleDeg: y-axis title turned a quarter turn, reading upward
  pad: 0.08, padRel: 0.05, markR: 5, lineW: 2, hlineDash: '6 3', hlineW: 1.4, frameW: 0.8, keyW: 28, keyH: 10, rightLabels: 140,
  nice: [1, 2, 2.5, 5, 10], heatPts: 61
});
const BH = Object.freeze({                             // B–H chart
  logH: [10, 1e6], linHMin: 20000, bMax: 2.3, bStep: 0.4, linSteps: 4, linHead: 1.25, H: 340, ptR: 5.5, ptRSel: 7, ptStroke: 2.2,
  curveW: 1.8, airW: 1.6
});
const FLOW = Object.freeze({ top: 44, thick: 150, inputW: 60, minCol: 24, arrow: 24, drop: 40, tinyW: 0.0001 });
const BENCH_RANGES = {                                 // %, V, Ω
  load: [0, 150, 5],
  vt: [VOLTAGE_TEST_FACTORS[0] * REFERENCE_DESIGN.V_T, VOLTAGE_TEST_FACTORS[1] * REFERENCE_DESIGN.V_T, 2], // V_T ±10 %
  radd: [0, FIELD_WEAKENING_OHMS[FIELD_WEAKENING_OHMS.length - 1], 10]                                      // as in Stage 4
};
const JOB_BUDGET_MS = 30;              // a background job works this long, then lets the page respond
const JOB_GAP_MS = 0;                  // pause between job slices
const DATE_OF_RULING_J = '17 Dec 2026';
const DEG_PER_TURN = 360;               // degrees in a full turn (SVG rotate)
const TEXT_MID = 1 / 3;                 // baseline offset that centres text on a point, × font size
const DECADE = 10;                      // log-axis base
const H_KILO = 1e3, H_MEGA = 1e6;       // A/m, tick-label prefixes k and M
const SECTION_LABEL_ANGLE = { frame: Math.PI / 5, gap: Math.PI / 6, teeth: Math.PI / 3, core: Math.PI / 2 }; // rad, where each label's leader meets its part
const TOOTH_DIM_DEPTH = 2 / 3;          // tooth-width dimension drawn this far down the slot, where w_t = π(D − 4d_s/3)/S − w_s is taken (PPR-DSM-012)
const HW_ROWS = 4;                      // textarea rows per homework answer
const TORQUE_MOVED_MIN_FRAC = 0.01;     // the "What moved" line names the torque per ampere once it moves by 1 % or more
const GUIDE_L_STEP = 1.25;             // design guide: core length × 1.25 for the "longer rotor" row
const GUIDE_D_STEP = 1.10;             // design guide: diameter × 1.10 for the "larger diameter" row

const DECISIONS = [  // in the order the student takes them (lap or wave and plex before slots and layers; numbers match DEC)
  { no: 1, title: 'Motor size and terminal voltage', trade: 'Sets every later target', live: 'Rated torque and estimated current' },
  { no: 2, title: 'Poles and air gap', trade: 'Small gap saves field copper but is harder to build', live: 'Field ampere-turns' },
  { no: 3, title: 'Rotor diameter and length', trade: 'Wide and short, or narrow and long', live: 'D²L, surface speed, electric loading ac' },
  { no: 4, title: 'Lap or wave', trade: 'Parallel paths against wire size', live: 'Paths a, brush arms' },
  { no: 5, title: 'Simplex, duplex or triplex', trade: 'More paths and more complicated connections', live: 'Paths a; the m bars each brush must cover (decision 10)' },
  { no: 6, title: 'Slots', trade: 'More slots run smoother but leave thin teeth', live: 'Tooth flux density on the B–H curve' },
  { no: 7, title: 'Single or double layer', trade: 'Coil count against simplicity', live: 'Does the winding close? Volts per commutator bar' },
  { no: 8, title: 'Turns per coil', trade: 'Turns set speed', live: 'E_{A} and no-load speed' },
  { no: 9, title: 'Armature wire gauge', trade: 'Copper loss against slot space', live: 'R_{A}, slot fill, current density' },
  { no: 10, title: 'Commutator and brushes', trade: 'Wide bars against fast commutation and friction', live: 'Commutation voltage, bar pitch, brush covers m bars, friction loss' },
  { no: 11, title: 'Poles, field coil and field wire', trade: 'Gauge sets ampere-turns; turns set loss', live: 'Flux, coil fit' },
  { no: 12, title: 'Frame steel and thickness', trade: 'Weight against saturation', live: 'Frame flux density on the B–H curve' },
  { no: 13, title: 'Shaft, bearings and fan', trade: 'Stiffness and cooling against friction and windage', live: 'Deflection, critical speed, loss' },
  { no: 14, title: 'Housing and fasteners', trade: 'Mounting, guarding, access', live: 'Fit and frame size' }
];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── DOM HELPERS ──────────────────────────────────────────────────────────────────────────────────

/** Create an HTML element; attrs may hold on<event> handlers; children are nodes or strings. */
function el(tag, attrs, ...children) {
  const e = document.createElement(tag);
  setAttrs(e, attrs);
  appendAll(e, children);
  return e;
}

/** Create an SVG element with attributes and children. */
function sv(tag, attrs, ...children) {
  const e = document.createElementNS(SVG_NS, tag);
  setAttrs(e, attrs);
  appendAll(e, children);
  return e;
}

/** Append children (nodes, strings, nested arrays); skip null, undefined and false. */
function appendAll(e, children) {
  for (const c of children.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : String(c));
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

/** Split "X_{sub}", "X_sub" or "X^{sup}" into parts {text, kind}, kind '' (plain), 'sub' or 'sup'. */
function mathParts(str) {
  const bits = String(str).replace(/_([A-Za-z]\w*)/g, '_{$1}').split(/([_^])\{([^}]*)\}/);
  const out = [];
  for (let i = 0; i < bits.length; i += MATH_SPLIT_GROUP) {           // split() returns [text, marker, script] groups
    if (bits[i]) out.push({ text: bits[i], kind: '' });
    if (i + 2 < bits.length && bits[i + 2]) out.push({ text: bits[i + 2], kind: bits[i + 1] === '_' ? 'sub' : 'sup' });
  }
  return out;
}

/** Text with subscripts and superscripts, returned as an HTML span. */
function mt(str) {
  const span = el('span');
  mathParts(str).forEach(p => span.append(p.kind ? el(p.kind, null, p.text) : p.text));
  return span;
}

/** SVG text with subscripts and superscripts, as tspans. */
function svText(attrs, str) {
  const t = sv('text', attrs);
  mathParts(str).forEach(p => t.append(p.kind ? sv('tspan', { 'baseline-shift': p.kind === 'sub' ? 'sub' : 'super', 'font-size': SCRIPT_FONT_SCALE }, p.text) : sv('tspan', null, p.text)));
  return t;
}

/** Replace the children of a node. */
function fill(node, ...children) { node.replaceChildren(); appendAll(node, children); }

/** Status light: colour plus a shape, never colour alone. */
function light(st) { return el('span', { class: 'light ' + st, 'aria-hidden': 'true' }, STATUS_GLYPH[st]); }

/** Table header row from a list of titles (subscripts allowed). */
function headRow(titles) { return el('thead', null, el('tr', null, titles.map(h => el('th', { scope: 'col' }, mt(h))))); }

/** Simple table from a header and rows of strings. */
function table(head, rows) {
  return el('table', null, headRow(head), el('tbody', null, rows.map(r => el('tr', null, r.map(c => el('td', null, mt(c)))))));
}

/** Definition list from [term, value] pairs (subscripts allowed in both). */
function kvList(rows) { return el('dl', { class: 'kv' }, rows.map(([k, v]) => [el('dt', null, mt(k)), el('dd', null, mt(v))])); }

/** Push onto a log, dropping the oldest entry past LOG_MAX; returns whether one was dropped. */
function pushCapped(list, item) {
  list.push(item);
  if (list.length <= LOG_MAX) return false;
  list.shift();
  return true;
}

/** Plain-words version of an engine flag. */
function flagText(f) {
  const m = /^B above data on (\w+) \(([\d.]+) T > ([\d.]+) T\)/.exec(f);
  if (!m) return f;
  const [, curve, b, top] = m;
  const what = f.endsWith(POLE_FACE_FLAG)
    ? 'Tooth flux density under one side of the pole face (armature reaction crowds the flux there) reaches ' + b + ' T. That is above'
    : 'Flux density ' + b + ' T is above';
  return what + ' the measured B–H data for ' + (BH_CURVES[curve] ? BH_CURVES[curve].label : curve) +
    ' (top point ' + top + ' T). H is extended with the slope of air above the last data point (ruling 16 Dec 2026); the result is less certain there.';
}
// ── END DOM HELPERS ──────────────────────────────────────────────────────────────────────────────

// ── BACKGROUND JOBS ──────────────────────────────────────────────────────────────────────────────

/** Run a generator in short slices so the page stays responsive; onDone(value, error). Returns a handle with cancel(). */
function startJob(gen, onDone) {
  const job = { cancelled: false, cancel() { this.cancelled = true; } };
  const slice = () => {                 // one slice: step the generator until the time budget is spent
    if (job.cancelled) return;
    const t0 = performance.now();
    let r;
    try {
      do { r = gen.next(); } while (!r.done && performance.now() - t0 < JOB_BUDGET_MS);
    } catch (e) { onDone(null, e); return; }
    if (r.done) onDone(r.value, null); else setTimeout(slice, JOB_GAP_MS);
  };
  setTimeout(slice, JOB_GAP_MS);
  return job;
}
// ── END BACKGROUND JOBS ──────────────────────────────────────────────────────────────────────────

// ── FIGURES ──────────────────────────────────────────────────────────────────────────────────────
// A figure is drawn after its holder is in the page, at the holder's width in CSS pixels.
const pendingFigs = [];

/** Holder for a drawing built by build(widthPx); drawn by drawFigures(). */
function figHolder(build, id) {
  const h = el('div', { class: 'fighold', id });
  pendingFigs.push({ h, build });
  return h;
}

/** Draw every pending figure at its holder's width. */
function drawFigures() {
  while (pendingFigs.length) {
    const { h, build } = pendingFigs.shift();
    if (!h.isConnected) continue;
    fill(h, build(Math.max(h.clientWidth || FIG.fallbackW, FIG.minW)));
  }
}

/** Redraw one figure holder in place. */
function redrawFig(h, build) { if (h && h.isConnected) fill(h, build(Math.max(h.clientWidth || FIG.fallbackW, FIG.minW))); }

/** SVG drawing sized in CSS pixels. */
function pxSvg(w, h, aria, ...children) {
  return sv('svg', { class: 'fig', width: w, height: h, viewBox: '0 0 ' + w + ' ' + h, role: 'img', 'aria-label': aria }, children);
}

/** Width in px a column needs for these label texts (estimated from the character count). */
function labelColFor(texts) { return Math.max(...texts.map(t => t.length)) * FONT.label * FIG.charW + FIG.labelGap; }

/** Labels in a column at x between yTop and yBottom, kept apart and near their anchors; each with a leader line. */
function leaderLabels(g, items, x, yTop, yBottom) {
  const gap = FONT.label + FIG.dimTick;
  const s = items.slice().sort((a, b) => a.y - b.y);
  const ys = [];
  s.forEach((it, i) => ys.push(Math.max(i ? ys[i - 1] + gap : yTop, it.y)));
  for (let i = s.length - 1; i >= 0; i--) ys[i] = Math.max(yTop, Math.min(ys[i], i === s.length - 1 ? yBottom : ys[i + 1] - gap));
  s.forEach((it, i) => {
    g.append(sv('polyline', { points: it.x + ',' + it.y + ' ' + (x - FIG.dimTick) + ',' + ys[i], fill: 'none', stroke: COLOR.ink, 'stroke-width': FIG.thinStroke }));
    g.append(sv('circle', { cx: it.x, cy: it.y, r: FIG.leaderDot, fill: COLOR.ink }));
    g.append(svText({ x, y: ys[i] + FONT.label * TEXT_MID, 'font-size': FONT.label, fill: it.color || COLOR.ink }, it.text));
  });
}
// ── END FIGURES ──────────────────────────────────────────────────────────────────────────────────

// ── DESIGN STATE AND SOLVE ───────────────────────────────────────────────────────────────────────
let shownPic = null;                 // the decision drawing on screen ({draw, width, drawnW}), redrawn on resize
const state = {
  committed: Object.assign({}, REFERENCE_CHOICE),  // the design as locked so far
  trial: Object.assign({}, REFERENCE_CHOICE),      // the current decision's trial
  current: DEC.RATING,
  locked: new Set(), history: [], historyDropped: false,
  view: 'machine', colorByB: false, selPart: 'frame', bhLog: true, bhSel: 'teeth',
  wind: { step: null, playing: false, last: 0, raf: 0, seq: null }, // seq: the winding sequence taken when Play starts
  dataOpen: false, viewWidth: 0
};
const cache = new Map();

/** Solve a design at its rated output and run its checks; cached by choice. */
function evaluate(ch) {
  const key = JSON.stringify(ch);
  if (cache.has(key)) return cache.get(key);
  const r = solveDesign(ch, designOf(ch));
  if (cache.size >= RESULT_CACHE_MAX) cache.delete(cache.keys().next().value);
  cache.set(key, r);
  return r;
}

/** Solve design d (made from choice ch) at its rated output and run its checks; the result record every view reads. */
function solveDesign(ch, d) {
  let op = null, err = null;
  try { op = atShaftPower(d, d.P_rated_W, {}); } catch (e) { err = e.message; }
  let chk;
  try { chk = designChecks(d, op, err); } catch (e) { chk = { checks: [], error: e.message }; }
  const r = { ch, d, op, err, chk, w: windingLayout(d), gm: magneticGeometry(d), fc: fieldCoil(d, T_RATED_WINDING_C) };
  r.status = worstStatus(chk.checks);
  return r;
}

/** Checks a decision is judged on: its own and those of earlier decisions (Doug 20 Dec 2026: an early decision is not judged on later ones). */
function judgedChecks(r, no) { return r.chk.checks.filter(c => c.decision <= no); }

/** Status of the design as decision no sees it: the worst of its own checks and those of earlier decisions. */
function decisionStatus(r, no) { return worstStatus(judgedChecks(r, no)); }

/** Checks owned by later decisions that are not green: shown as still to settle, not as this decision's warning. */
function laterChecks(r, no) { return r.chk.checks.filter(c => c.decision > no && c.status !== 'ok'); }

/** Worst status over a list of checks: 'fail' > 'warn' > 'ok'. */
function worstStatus(checks) {
  if (checks.some(c => c.status === 'fail')) return 'fail';
  if (checks.some(c => c.status === 'warn')) return 'warn';
  return 'ok';
}

/** The design on screen: the trial (equal to the locked design until a choice changes); a change shows at once. */
function shown() { return evaluate(state.trial); }

/** The rating on screen, hp (the trial's; it differs from the locked design's only while decision 1 is being changed). */
function hpNow() { return state.trial.hp; }

/** Whether the trial differs from the locked design. */
function trialChanged() { return JSON.stringify(state.trial) !== JSON.stringify(state.committed); }

/** Decision record by number. */
function decision(no) { return DECISIONS.find(x => x.no === no); }

/** "decision N: title" for a decision number. */
function decisionName(no) { return 'decision ' + no + ': ' + decision(no).title; }

/** Redraw everything once (one redraw per interaction). */
function render() {
  if (Steps.shown()) { Steps.render(); return; }                       // the fourteen-decision screen (v0.9.0) draws itself
  if (state.dataOpen) return;
  renderFitLine(); renderPath(); renderDecision(); renderResults(); renderView(); renderChecks();
  const done = OPEN_DECISIONS.filter(n => state.locked.has(n)).length;
  document.getElementById('ratingChip').textContent = state.committed.hp + ' hp · ' + REFERENCE_DESIGN.V_T + ' V · ' + RATED_SPEED_TARGET_RPM + ' rpm';
  document.getElementById('progress').textContent = 'Locked ' + done + ' of ' + OPEN_DECISIONS.length + ' open decisions';
}

/** Apply a change to the trial and show it at once (used when a control changes or on revise). */
function setTrial(changes) {
  Object.assign(state.trial, changes);
  resetWinding();
  render();
}

/** Go to a decision. */
function goTo(no) {
  state.current = no;
  state.trial = Object.assign({}, state.committed);
  render();
  if (!Steps.shown()) document.getElementById('decision').focus();
}

/** Save the design state for "Undo last lock" (capped). */
function pushHistory() {
  if (pushCapped(state.history, { committed: Object.assign({}, state.committed), locked: new Set(state.locked), current: state.current })) state.historyDropped = true;
}

/** Lock the current decision with the trial (never while a check of this or an earlier decision is red). */
function lockDecision() {
  const r = evaluate(state.trial);
  if (decisionStatus(r, state.current) === 'fail') return;
  pushHistory();
  if (state.current === DEC.RATING && state.trial.hp !== state.committed.hp) state.locked = new Set(); // a new rating starts a new design
  state.committed = Object.assign({}, state.trial);
  state.locked.add(state.current);
  const next = OPEN_DECISIONS.find(n => !state.locked.has(n));
  goTo(next === undefined ? state.current : next);
}

/** Keep a red trial, unlocked, and go to another decision to fix it. */
function keepAndGo(no) {
  pushHistory();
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
  pushHistory();
  state.committed = Object.assign({}, REFERENCE_CHOICE);
  state.locked = new Set();
  goTo(DEC.RATING);
}
// ── END DESIGN STATE AND SOLVE ───────────────────────────────────────────────────────────────────

// ── DECISIONS ────────────────────────────────────────────────────────────────────────────────────

/** Radio group control. */
function radios(name, legend, options, value, onPick) {
  return el('fieldset', null, el('legend', null, mt(legend)),
    options.map(o => el('label', { class: 'radio' },
      el('input', { type: 'radio', name, value: String(o.value), checked: o.value === value, disabled: o.disabled,
        onchange: () => onPick(o.value) }), ' ', o.label)));
}

/** Labelled select over a range [lo, hi, step]; values are rounded to the step's decimals so 0.1 mm steps stay exact. */
function rangeSelect(id, label, range, value, fmt, onPick) {
  const [lo, hi, step] = range;
  const st = step || 1, dec = (String(st).split('.')[1] || '').length, n = Math.round((hi - lo) / st);
  const opts = [];
  for (let i = 0; i <= n; i++) { const v = Number((lo + i * st).toFixed(dec)); opts.push(el('option', { value: v, selected: v === value }, fmt(v))); }
  return el('p', { class: 'sel' }, el('label', { for: id }, mt(label), ' '),
    el('select', { id, onchange: e => onPick(Number(e.target.value)) }, opts));
}

/** Wire size in words: "AWG n — area mm² (in²)". */
function awgWords(g, dp) {
  const a = awgArea(g);
  return 'AWG ' + g + ' — ' + fx(a * M2_TO_MM2, dp) + ' mm² (' + fx(a * M2_TO_MM2 / (MM_PER_IN * MM_PER_IN), dp + 2) + ' in²)';
}

/** Slot pitch λ_s = πD/S of the trial design, mm. */
function slotPitchMm(t) { return Math.PI * t.D_mm / t.S; }

/** Live slot proportions under the decision-6 choices (Doug 20 Dec 2026: the checks give a ratio but the decision did not);
 *  amber, in words, when a ratio is outside the usual range. Same limits and ratios as the checks (engine/08_checks.js). */
function slotRatioLine(t) {
  const lam = slotPitchMm(t), swr = t.w_s_mm / lam, sdr = t.d_s_mm / t.w_s_mm;
  const swOk = swr >= LIMITS.slotWidthToPitch[0] && swr <= LIMITS.slotWidthToPitch[1], sdOk = sdr <= LIMITS.slotDepthToWidthMax;
  return el('p', { class: 'note ratios ' + (swOk && sdOk ? 'ok' : 'warn') }, mt('Slot pitch λ_{s} = πD/S = π × ' + fx(t.D_mm, 0) + ' mm / ' + t.S + ' = ' + fx(lam, 1) + ' mm. ' +
    'Slot width / slot pitch = ' + fx(swr, DP.ratio) + ' (usual ' + rangeText(LIMITS.slotWidthToPitch, '', 1, 1) + (swOk ? '' : ': outside the usual range') + '). ' +
    'Slot depth / slot width = ' + fx(sdr, DP.ratio) + ' (about ' + LIMITS.slotDepthToWidthUsual + ', ' + fx(LIMITS.slotDepthToWidthMax, 1) + ' at most' + (sdOk ? '' : ': deeper than usual') + '). Source: Still 1921, Arts. 25–27.'));
}

/** Live electric loading under the decision-3 choices (Doug 20 Dec 2026: "Move ac to decision 3"); amber, in words, outside the usual range.
 *  ac = (I_A/a) Z / (πD), A/m, at the full-load point of the design on screen (later decisions at their current values). */
function acLine() {
  const r = shown();
  if (!r.op) return el('p', { class: 'note' }, 'Electric loading ac: the design does not run yet, so it has no full-load current.');
  const ac = r.chk.extra.ac, lo = ac < LIMITS.ac[0], hi = ac > LIMITS.ac[1];
  return el('p', { class: 'note ratios ' + (lo || hi ? 'warn' : 'ok') }, mt('Electric loading ac = (I_{A}/a) Z / (πD) = (' + fx(r.op.I_A, 2) + ' A / ' + r.chk.w.a + ') × ' + fx(r.chk.w.Z, 0) + ' / (π × ' + fx(r.d.D * MM_PER_M, 0) + ' mm) = ' + fx(ac, 0) + ' A/m (usual ' + rangeText(LIMITS.ac, 'A/m') + '; ' + AC_NOTE + '; AAIEC notes, Still Art. 19)' +
    (lo ? ': below the usual range. The same ampere-conductors are spread round a large circumference: a smaller diameter D raises ac (the core length L hardly changes it), and so do more conductors (decision ' + DEC.TURNS + ').' : hi ? ': above the usual range. The armature copper runs hot; a larger diameter D lowers ac.' : '.')));
}

/** Red note when no commutator on the menu is both larger than its hub bore and no wider than the slot bottom (DSM-021):
 *  decision 10 cannot be settled until the rotor (decision 3) or the slots (decision 6) change. Null when one fits. */
function commutatorRoomNote(t, range) {
  const d = designOf(t), bore = d.D_comm_bore * MM_PER_M, bottom = (d.D - 2 * d.d_s) * MM_PER_M;
  const [lo, hi, step] = range, n = Math.round((hi - lo) / step);
  for (let i = 0; i <= n; i++) { const v = lo + i * step; if (v > bore + COMM_FIT_TOL_M * MM_PER_M && v <= bottom + COMM_FIT_TOL_M * MM_PER_M) return null; }
  return statusBox('fail', mt('No commutator on the menu fits: it must be larger than its hub bore (' + fx(bore, DP.mm) + ' mm) and no wider than the slot bottom, D − 2d_{s} = ' +
    fx(bottom, DP.mm) + ' mm. Make the rotor diameter larger (decision ' + DEC.ROTOR + ') or the slots shallower (decision ' + DEC.SLOTS + ').'));
}

/** Controls for an open decision. */
function controlsFor(no) {
  const t = state.trial;
  const R = rangesFor(t.hp), k = ratingScale(t.hp);
  switch (no) {
    case DEC.POLES_GAP: return [
      radios('poles', 'Poles P', POLE_CHOICES.map(p => ({ value: p, label: p + ' poles' + (p === REFERENCE_DESIGN.P ? ' (reference)' : '') })), t.P, v => setTrial({ P: v })),
      rangeSelect('gap', 'Air gap g', R.g_mm, t.g_mm, v => mmIn(v / MM_PER_M, 1, DP.in), v => setTrial({ g_mm: v })),
      el('p', { class: 'note' }, 'Brush arms follow the poles (one arm per pole). The pole body keeps the reference share of the pole pitch, so it widens at fewer poles. ' +
        'Gaps above ' + mmIn(LIMITS.airGap[1], 1) + ' are allowed and shown amber: more field ampere-turns go into the gap, so the flux falls and the speed rises. Range ' +
        fx(R.g_mm[0], 1) + ' to ' + fx(R.g_mm[1], 1) + ' mm is a placeholder (see the data page).')];
    case DEC.ROTOR: return [
      rangeSelect('dia', 'Rotor diameter D', R.D_mm, t.D_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ D_mm: v })),
      rangeSelect('len', 'Core length L', R.L_mm, t.L_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ L_mm: v })),
      el('p', { class: 'note' }, 'The stator bore is D + 2g. The frame is ' + mmIn(FRAME_END_ALLOW_M * k, 0) + ' longer than the core, as on the reference motor (× k for other ratings); the shaft bore is ' + mmIn(REFERENCE_DESIGN.D_bore * k, 0) + '; the commutator is chosen in decision 10, the frame in 12 and the shaft and bearings in 13. ' +
        'Ranges D ' + rangeText([R.D_mm[0], R.D_mm[1]], 'mm') + ' and L ' + rangeText([R.L_mm[0], R.L_mm[1]], 'mm') + ' are placeholders from a sweep of the model (see the data page).'),
      acLine()];
    case DEC.SLOTS: return [
      rangeSelect('slots', 'Slots S', R.S, t.S, v => 'S = ' + v + ' (' + fx(v / t.P, 2) + ' per pole)', v => setTrial({ S: v })),
      rangeSelect('ws', 'Slot width w_s', R.w_s_mm, t.w_s_mm, v => mmIn(v / MM_PER_M, 1, DP.in) + ' — ' + fx(v / slotPitchMm(t), DP.ratio) + ' of the slot pitch', v => setTrial({ w_s_mm: v })),
      rangeSelect('ds', 'Slot depth d_s', R.d_s_mm, t.d_s_mm, v => mmIn(v / MM_PER_M, 1, DP.in) + ' — ' + fx(v / t.w_s_mm, DP.ratio) + ' × the slot width', v => setTrial({ d_s_mm: v })),
      slotRatioLine(t),
      el('p', { class: 'note' }, 'The winding type (decision ' + DEC.LAP_WAVE + ') and plex (decision ' + DEC.PLEX + ') are already chosen; S must suit them (a lap winding needs S a multiple of P/2). Whether the winding closes is settled with the coil sides in decision ' + DEC.LAYERS + '; the checks say so in words. Ranges are placeholders (see the data page).')];
    case DEC.LAYERS: return [
      radios('layers', 'Layers', [{ value: 2, label: 'Double layer (normal)' }, { value: 1, label: 'Single layer' }], t.N_layer, v => setTrial({ N_layer: v })),
      rangeSelect('u', 'Coil sides per layer in each slot u', R.u, t.u, v => String(v), v => setTrial({ u: v })),
      el('p', { class: 'note' }, 'Slots S are chosen in decision ' + DEC.SLOTS + '. With u a multiple of 3, a simplex or duplex wave winding on 6 poles cannot close: (C ± m) must divide by P/2 = 3.')];
    case DEC.LAP_WAVE: return [radios('lapwave', 'Winding type', [{ value: 'wave', label: 'Wave' }, { value: 'lap', label: 'Lap' }], t.windingType, v => setTrial({ windingType: v }))];
    case DEC.PLEX: return [radios('plex', 'Plex m', [{ value: 1, label: 'Simplex (m = 1)' }, { value: 2, label: 'Duplex (m = 2)' },
      { value: PLEX_TRIPLEX, label: 'Triplex (m = ' + PLEX_TRIPLEX + '), uncommon' }], t.plex, v => setTrial({ plex: v }))];
    case DEC.TURNS: return [rangeSelect('tc', 'Turns per coil T_c', R.T_c, t.T_c, v => String(v), v => setTrial({ T_c: v })),
      el('p', { class: 'note' }, 'Range ' + rangeText(R.T_c) + ' is a placeholder (see the data page).')];
    case DEC.ARM_WIRE: return [rangeSelect('awgA', 'Armature wire', R.armAWG, t.armAWG, v => awgWords(v, AWG_AREA_DP.arm), v => setTrial({ armAWG: v })),
      el('p', { class: 'note' }, 'Range AWG ' + rangeText(R.armAWG) + ' is a placeholder (see the data page). Copper only in this release.')];
    case DEC.BRUSHES: return [
      rangeSelect('dcomm', 'Commutator diameter D_comm', R.D_comm_mm, t.D_comm_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ D_comm_mm: v })),
      commutatorRoomNote(t, R.D_comm_mm),
      rangeSelect('lcomm', 'Commutator length L_comm', R.L_comm_mm, t.L_comm_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ L_comm_mm: v })),
      rangeSelect('tb', 'Brush thickness along the commutator t_brush', R.t_brush_mm, t.t_brush_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ t_brush_mm: v })),
      rangeSelect('wb', 'Brush length along the axis w_brush', R.w_brush_mm, t.w_brush_mm, v => mmIn(v / MM_PER_M, 1, DP_SHOWN.inFine), v => setTrial({ w_brush_mm: v })),
      el('p', { class: 'note' }, 'Overview level: the brush grade stays at the reference (μ ' + fx(REFERENCE_DESIGN.mu_brush, DP.ratio) + ', spring ' + fx(REFERENCE_DESIGN.p_spring / PA_PER_KPA, 0) + ' kPa, total drop ' +
        fx(REFERENCE_DESIGN.V_BD, 1) + ' V) until brush-grade data are given. Brush current density and commutator surface speed are shown, not graded: their limits depend on the grade. ' +
        'The brush must sit on the commutator, the bar pitch must not fall below ' + mmIn(LIMITS.barPitchReject_m) + ', and the brush must cover at least m bars (m is the plex, decision ' + DEC.PLEX + '): those are gates. ' +
        'A longer commutator pushes the bearings apart (decision 13). One brush per arm, one arm per pole. Ranges are placeholders.')];
    case DEC.FIELD: return [rangeSelect('nf', 'Field turns per pole N_F', R.N_F, t.N_F, v => fx(v, 0), v => setTrial({ N_F: v })),
      rangeSelect('awgF', 'Field wire', R.fieldAWG, t.fieldAWG, v => awgWords(v, AWG_AREA_DP.field), v => setTrial({ fieldAWG: v })),
      el('p', { class: 'note' }, 'Ranges are placeholders (see the data page). Pole body, pole height and coil height stay at the reference values.')];
    case DEC.FRAME: return [
      rangeSelect('ty', 'Frame thickness t_y', R.t_y_mm, t.t_y_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ t_y_mm: v })),
      radios('steel', 'Frame material', FRAME_STEELS.map(k => ({ value: k, label: BH_CURVES[k].label + (k === REFERENCE_DESIGN.frameSteel ? ' (reference)' : '') })), t.frameSteel, v => setTrial({ frameSteel: v })),
      el('p', { class: 'note' }, 'Overview level: the frame flux density is judged against the usual range (amber outside it). There is no minimum wall-thickness check yet (data gap). ' +
        'The frame mass uses ' + fx(DENSITY_FRAME_SHAFT, 0) + ' kg/m³ and one price for all three materials; the density and price of cast iron and cast steel are not in the data yet. The frame is L + ' + mmIn(FRAME_END_ALLOW_M * k, 0) + ' long. Range is a placeholder.')];
    case DEC.SHAFT: return [
      rangeSelect('dsh', 'Shaft Ø between the bearings', R.d_shaft_mm, t.d_shaft_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ d_shaft_mm: v })),
      rangeSelect('db', 'Bearing bore (journal)', R.d_b_mm, t.d_b_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ d_b_mm: v })),
      rangeSelect('span', 'Bearing span (centre to centre)', R.span_mm, t.span_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ span_mm: v })),
      rangeSelect('ovh', 'Belt overhang past the drive-end bearing', R.overhang_mm, t.overhang_mm, v => mmIn(v / MM_PER_M, 0, DP_SHOWN.inFine), v => setTrial({ overhang_mm: v })),
      el('p', { class: 'note' }, 'Overview level (ruling 17 Dec 2026): deflection, critical speed and shaft stress are shown, not graded. The shaft must pass through the ' + mmIn(REFERENCE_DESIGN.D_bore * k, 0) +
        ' core bore, the bearing needs a shoulder, and the bearings must clear the commutator: those are gates. The shaft is span + ' + mmIn(SHAFT_END_ALLOW_M * k, 0) + ' long. The fan is locked. Ranges are placeholders.')];
    case DEC.HOUSING: return [
      radios('bolts', 'Pole bolts per pole', BOLT_COUNTS.map(n => ({ value: n, label: String(n) })), t.boltsPerPole, v => setTrial({ boltsPerPole: v })),
      radios('boltsize', 'Pole bolt size', BOLT_SIZES.map(s => ({ value: s, label: s })), t.boltSize, v => setTrial({ boltSize: v })),
      el('p', { class: 'note' }, 'Overview level: the bolt stress is shown, not graded. The enclosure stays drip-proof (locked, ruling 17 Dec 2026); the frame size follows from the frame diameter.')];
    default: return [];
  }
}

/** Field ampere-turns N_F I_F = V_T A_fw / (ρ P L_f) of a result, A-t. */
function fieldAT(r) { return r.d.V_T * r.d.A_fw / (rhoCopper(T_RATED_WINDING_C) * r.d.P * r.fc.L_f); }

/** The N_F I_F equation with live values. */
function fieldATEq(r) {
  const d = r.d;
  return 'N_{F} I_{F} = V_{T} A_{fw} / (ρ P L_{f}) = ' + fx(d.V_T, 0) + ' V × ' + fx(d.A_fw * M2_TO_MM2, AWG_AREA_DP.field) + ' mm² / (' +
    fx(rhoCopper(T_RATED_WINDING_C) * RHO_DISPLAY_SCALE, DP_SHOWN.rho) + '×10⁻⁸ Ω·m × ' + d.P + ' × ' + fx(r.fc.L_f, DP_SHOWN.length_m) + ' m) = ' + fx(fieldAT(r), 0) + ' A-t';
}

/** One or two sentences and the equation with live values for an open decision. */
function explainFor(no, r) {
  const d = r.d, w = r.w, op = r.op;
  const eq = s => el('div', { class: 'eq' }, mt(s));
  const nLine = op ? 'n = 60 a E_{A} / (P Z Φ) = 60 × ' + w.a + ' × ' + fx(op.E_A, 1) + ' V / (' + d.P + ' × ' + w.Z + ' × ' + fx(op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb) + ' mWb) = ' + fx(op.n, 0) + ' rpm'
    : 'n = 60 a E_{A} / (P Z Φ): this design does not run at ' + hpNow() + ' hp';
  switch (no) {
    case DEC.POLES_GAP: {
      const m = op && op.mag;
      return [el('p', null, 'More poles shorten the pole pitch and the flux path, but raise the frequency in the iron. A bigger gap needs more ampere-turns for the same flux: ' +
        'with the same field coil on the same supply, the field current and the field copper loss do not change with the gap; the flux does, and the speed follows. ' +
        'Field copper is saved only when you then use fewer turns or thinner field wire (decision 11).'),
        eq('τ = π D / P = π × ' + mmIn(d.D, 0) + ' / ' + d.P + ' = ' + mmIn(r.gm.tau, 1)),
        m ? eq('F_{gap} = B_{g} k_{c} g / μ_{0} = ' + fx(m.B_g, DP.T) + ' T × ' + fx(r.gm.k_c, DP.ratio) + ' × ' + mmIn(d.g, DP_SHOWN.mmHundredth, DP.in) + ' / μ_{0} = ' + fx(m.F_gap, 0) + ' A-t of ' + fx(op.NI, 0) + ' A-t per pole') : eq('F_{gap}: this design does not run at ' + hpNow() + ' hp'),
        op ? eq('f = P n / ' + RPM_TO_HZ_PER_POLE_PAIR + ' = ' + d.P + ' × ' + fx(op.n, 0) + ' / ' + RPM_TO_HZ_PER_POLE_PAIR + ' = ' + fx(armatureFrequency(d, op.n), DP.Hz) + ' Hz') : null, eq(nLine)];
    }
    case DEC.ROTOR: return [el('p', null, 'D²L sets how much torque the rotor can make at a given loading: a longer core or a larger diameter gives more flux per pole, so more torque per ampere. At a fixed rating the extra flux shows as a lower speed. A wide, short rotor runs faster at its surface; a narrow, long one needs a longer frame.'),
      eq('D²L = ' + fx(d.D, DP_SHOWN.m) + '² × ' + fx(d.L, DP_SHOWN.m) + ' = ' + fx(d.D * d.D * d.L * D2L_SCALE, DP_SHOWN.D2L) + '×10⁻³ m³'),
      eq('T = P_{a} / ω = (π/2) B_{av} (ac) D² L   (torque goes with D² L at the same loadings)'),
      op ? eq('k_{T} = P Z Φ / (2π a) = ' + d.P + ' × ' + w.Z + ' × ' + fx(op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb) + ' mWb / (2π × ' + w.a + ') = ' + fx(torquePerAmp(op), DP_SHOWN.kT) + ' N·m/A') : null,
      op ? eq('Surface speed v = π D n / ' + SECONDS_PER_MINUTE + ' = π × ' + fx(d.D, DP_SHOWN.m) + ' m × ' + fx(op.n, 0) + ' rpm / ' + SECONDS_PER_MINUTE + ' = ' + fx(op.v_rotor, DP.speed_mps) + ' m/s (' + fx(OVERSPEED_FACTOR * op.v_rotor, DP.speed_mps) + ' m/s at the overspeed test)') : null,
      eq('Frame length = L + ' + mmIn(d.L_fr - d.L, 0) + ' = ' + mmIn(d.L_fr, 0)), eq(nLine)];
    case DEC.SLOTS: return [el('p', null, 'More slots give more, thinner teeth; a wider or deeper slot holds more copper but leaves less iron for the flux.'),
      eq('Slot pitch λ_{s} = π D / S = ' + mmIn(r.gm.lambda_s, DP_SHOWN.mmHundredth, DP.in)),
      eq('Tooth width w_{t} = π(D − 4d_{s}/3)/S − w_{s} = ' + mmIn(r.gm.w_t, DP_SHOWN.mmHundredth, DP.in)),
      eq('Slots per pole S/P = ' + d.S + '/' + d.P + ' = ' + fx(d.S / d.P, DP.ratio) + ' (at least ' + LIMITS.slotsPerPoleMin + ')'),
      op ? eq('B_{t} = Φ / [(S/P) ψ w_{t} L_{i}] = ' + fx(op.mag.B_t, DP.T) + ' T') : null];
    case DEC.LAYERS: return [el('p', null, 'The layers and the slot count set the number of coils, which is also the number of commutator bars. Fewer bars means more volts between neighbouring bars.'),
      eq('C = (N_{layer}/2) S u = (' + d.N_layer + '/2) × ' + d.S + ' × ' + d.u + ' = ' + fx(w.C, 1)),
      eq('Volts per bar = V_{T} P / C = ' + fx(d.V_T, 0) + ' × ' + d.P + ' / ' + fx(w.C, 1) + ' = ' + fx(voltsPerBar(d, w, d.V_T), DP.vpb) + ' V')];
    case DEC.LAP_WAVE: return [el('p', null, mt('Lap gives a = mP parallel paths; wave gives a = 2m. With the same turns, more paths means less E_A for the same flux and speed, so the motor runs faster.')),
      eq('a = ' + (d.windingType === 'lap' ? 'm P = ' + d.plex + ' × ' + d.P : '2 m = 2 × ' + d.plex) + ' = ' + w.a), eq(nLine)];
    case DEC.PLEX: return [el('p', null, 'Each step in plex adds parallel paths. The winding must still close: the commutator pitch must be a whole number of bars. It may close as more than one separate circuit. The brush, ' +
      mmIn(d.t_brush) + ' along the commutator, must cover at least m bars.'),
      eq(d.windingType === 'wave' ? 'y_{c} = (C ± m)/(P/2) = (' + fx(w.C, 0) + ' ± ' + d.plex + ')/' + (d.P / 2) + ' = ' + w.pitches.map(y => fx(y, 1)).join(' or ')
        : 'y_{c} = ± m = ± ' + d.plex),
      eq(w.closes ? 'Separate closed circuits = gcd(C, y_{c}) = gcd(' + w.C + ', ' + Math.abs(w.wholePitches[0]) + ') = ' + w.circuits : 'No whole pitch: the winding does not close'),
      eq('Bars under a brush = t_{brush} / bar pitch = ' + fx(d.t_brush * M_TO_MM, DP.mm) + ' mm / ' + fx(barPitch(d, w) * M_TO_MM, DP.bars) + ' mm = ' + fx(d.t_brush / barPitch(d, w), DP.bars) + ' (at least m = ' + d.plex + ')')];
    case DEC.TURNS: return [el('p', null, 'Turns per coil set the number of conductors Z. The flux hardly moves, so speed falls almost in proportion as Z rises.'),
      eq('Z = 2 C T_{c} = 2 × ' + fx(w.C, 0) + ' × ' + d.T_c + ' = ' + w.Z), eq(nLine)];
    case DEC.ARM_WIRE: return [el('p', null, mt('Thinner wire raises R_A, so the I_A R_A drop and the copper loss rise; thicker wire needs more of the slot.')),
      eq('R_{A} = ρ (Z/2) L_{mt} / (A_{w} a²) = ' + fx(rhoCopper(T_RATED_WINDING_C) * RHO_DISPLAY_SCALE, DP_SHOWN.rho) + '×10⁻⁸ Ω·m × ' + (w.Z / 2) + ' × ' + fx(meanTurnLength(d), DP_SHOWN.length_m) + ' m / (' +
        fx(d.A_w * M2_TO_MM2, AWG_AREA_DP.arm) + ' mm² × ' + w.a + '²) = ' + (w.closes ? fx(armatureResistance(d, w, T_RATED_WINDING_C), DP_SHOWN.ohm) + ' Ω' : 'not defined (the winding does not close)')),
      eq('Slot fill = (Z/S) A_{w} / (w_{s} d_{s}) = (' + w.Z + '/' + d.S + ') × ' + fx(d.A_w * M2_TO_MM2, AWG_AREA_DP.arm) + ' mm² / (' + fx(d.w_s * M_TO_MM, DP.mm) + ' mm × ' + fx(d.d_s * M_TO_MM, DP.mm) + ' mm) = ' +
        fx(slotFill(d, w), DP.ratio) + ' (at most ' + fx(LIMITS.slotFillMax, DP.ratio) + ')')];
    case DEC.BRUSHES: {
      const bp = barPitch(d, w);
      const base = [el('p', null, mt('A thicker brush shorts each coil for longer, so the current reverses more slowly and e_r falls; but it covers more bars. A larger commutator gives wider bars, but its surface runs faster under the brush: the commutation time t_{brush}/v_{comm} shortens, so e_r rises, and brush friction rises. Its diameter is bounded both ways: above the hub bore, with bars at least ' + mmIn(commWallMin(), DP.mm) + ' deep (the course\u2019s choice, the same at every rating), and no wider than the slot bottom. A longer commutator pushes the bearings apart.')),
        eq('Bar pitch = π D_{comm} / C = π × ' + mmIn(d.D_comm, 0) + ' / ' + fx(w.C, 0) + ' = ' + mmIn(bp, DP_SHOWN.mmHundredth, DP.in) + '; bars under a brush = ' + fx(d.t_brush * M_TO_MM, DP.mm) + ' / ' + fx(bp * M_TO_MM, DP.bars) + ' = ' + fx(d.t_brush / bp, DP.bars) + ' (at least m = ' + d.plex + ')'),
        eq('Brush on the commutator: w_{brush} = ' + mmIn(d.w_brush, 1) + ' ≤ L_{comm} = ' + mmIn(d.L_comm, 0))];
      if (!op) return base.concat(el('p', null, 'This design does not run at ' + hpNow() + ' hp, so the brush current and e_r are not worked out.'));
      const v = commutatorSpeed(d, op.n), Jb = BRUSH_POLARITIES * op.I_A / (d.brushArms * d.t_brush * d.w_brush);
      return base.concat(
        eq('T_{comm} = t_{brush} / v_{comm} = ' + fx(d.t_brush * M_TO_MM, DP.mm) + ' mm / ' + fx(v, DP_SHOWN.commSpeed) + ' m/s = ' + fx(d.t_brush / v * MS_PER_S, DP_SHOWN.ms) + ' ms; e_{r} = ' + fx(op.e_r, DP.V) + ' V (about ' + fx(LIMITS.e_r_max, 1) + ' V at most)'),
        eq('v_{comm} = π D_{comm} n / 60 = π × ' + fx(d.D_comm, DP_SHOWN.m) + ' m × ' + fx(op.n, 0) + ' rpm / 60 = ' + fx(v, DP_SHOWN.commSpeed) + ' m/s (shown, not graded)'),
        eq('J_{brush} = 2 I_{A} / (arms × t_{brush} w_{brush}) = 2 × ' + fx(op.I_A, 1) + ' A / (' + d.brushArms + ' × ' + fx(d.t_brush * d.w_brush * M2_TO_CM2, 2) + ' cm²) = ' + fx(Jb / M2_TO_CM2, 1) + ' A/cm² (shown, not graded)'),
        eq('P_{brush friction} = ' + fx(op.losses.P_brushFric, 1) + ' W; P_{contact} = V_{BD} I_{A} = ' + fx(d.V_BD, 1) + ' V × ' + fx(op.I_A, 1) + ' A = ' + fx(d.V_BD * op.I_A, 0) + ' W'));
    }
    case DEC.FRAME: {
      const m = op && op.mag;
      return [el('p', null, 'The frame carries half the pole flux each way round. A thinner frame or a steel that saturates early needs more ampere-turns for the same flux, so the flux falls and the speed rises. A thicker frame is heavier and makes the motor larger.'),
        m ? eq('B_{y} = σ Φ / (2 t_{y} L_{fr}) = ' + fx(d.sigma, DP.ratio) + ' × ' + fx(op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb) + ' mWb / (2 × ' + mmIn(d.t_y, 0) + ' × ' + mmIn(d.L_fr, 0) + ') = ' + fx(m.B_y, DP.T) + ' T on ' + BH_CURVES[d.frameSteel].label) : eq('B_{y}: this design does not run at ' + hpNow() + ' hp'),
        m ? eq('F_{frame} = H_{y} l_{y} = ' + fx(m.H_y, 0) + ' A/m × ' + mmIn(r.gm.l_y, 0) + ' = ' + fx(m.F_y, 0) + ' A-t of ' + fx(op.NI, 0) + ' A-t per pole') : null,
        eq('Frame Ø D_{o} = D + 2g + 2h_{p} + 2t_{y} = ' + mmIn(r.gm.D_o, 0) + '; frame mass ' + fx(partMasses(d, w, r.gm, r.fc).frame, 1) + ' kg'), eq(nLine)];
    }
    case DEC.FIELD:
      return [el('p', null, 'Wire gauge sets the field ampere-turns; the number of turns hardly changes them. More turns lower the field current and the field loss, but make the coil deeper.'),
        eq(fieldATEq(r)),
        eq('Coil depth d_{f} = N_{F} A_{fw} / (' + FIELD_COIL_FILL + ' h_{f}) = ' + mmIn(r.fc.d_f) + '; spare to the frame bore = ' + (Number.isFinite(r.chk.fit.spare) ? mmIn(r.chk.fit.spare) : 'none'))];
    case DEC.SHAFT: {
      if (!op) return [el('p', null, 'This design does not run at ' + hpNow() + ' hp, so the shaft loads are not worked out.')];
      const s = shaftValues(d, op), lay = shaftLayout(d);
      return [el('p', null, 'A thicker shaft bends less and raises the critical speed; a longer span lets the shaft sag more under the rotor; a longer belt overhang raises the bending moment at the drive-end bearing. The bearing bore sets the bearing friction loss.'),
        eq('δ = W ℓ³ / (48 E I) = ' + fx(s.W, 0) + ' N × (' + fx(d.bearingSpan, DP_SHOWN.m) + ' m)³ / (48 × 200 GPa × π d⁴/64) = ' + fx(s.delta * UM_PER_M, 1) + ' µm (limit ' + fx(s.deltaLimit * UM_PER_M, 0) + ' µm, shown)'),
        eq('n_{crit} = (60/2π) √(g/δ) = ' + fx(s.nCrit, 0) + ' rpm (at least ' + fx(s.nCritRequired, 0) + ' rpm, shown)'),
        eq('M = 1.5 F_{belt} a = 1.5 × ' + fx(d.F_belt, 0) + ' N × ' + fx(d.beltOverhang, DP_SHOWN.m) + ' m = ' + fx(s.M, 1) + ' N·m; shaft needed ' + mmIn(s.d_req, 1) + ' (journal ' + mmIn(d.d_b, 0) + ', shown)'),
        eq('P_{bearing} = ½ μ_{b} F_{b} d_{b} ω = ' + fx(op.losses.P_bearing, 2) + ' W'),
        eq('Span needed to clear the commutator = 2 × (L/2 + end winding + gap + L_{comm} + half a bearing) = ' + mmIn(lay.spanNeeded, 0) + ' (positions assumed)')];
    }
    case DEC.HOUSING: {
      if (!op) return [el('p', null, 'This design does not run at ' + hpNow() + ' hp, so the pole pull is not worked out.')];
      const b = poleBolts(d, op, r.gm, r.ch.boltsPerPole, r.ch.boltSize), fr = frameSize(r.d, r.gm);
      return [el('p', null, 'The field pulls each pole toward the armature; the pole bolts carry that pull and the pole\u2019s weight. More or larger bolts lower the stress in each.'),
        eq('F_{pull} = B_{g}² A_{gap} / (2 μ_{0}) = ' + fx(op.mag.B_g, DP.T) + '² T² × ' + fx(r.gm.A_gap * M2_TO_MM2, 0) + ' mm² / (2 μ_{0}) = ' + fx(b.pull, 0) + ' N per pole'),
        eq('σ = (F_{pull} + pole weight) / (n A_{s}) = (' + fx(b.pull, 0) + ' + ' + fx(b.poleWeight, 0) + ') N / (' + r.ch.boltsPerPole + ' × ' + fx(b.area_mm2, 1) + ' mm²) = ' + fx(b.boltStress / PA_PER_MPA, 1) + ' MPa (shown, not graded)'),
        el('p', null, 'Frame size (provisional): ' + (fr.frame ? fr.frame.name : 'none of the listed frames') + '.')];
    }
    default: return [];
  }
}

// ── END DECISIONS ────────────────────────────────────────────────────────────────────────────────

// ── DECISION CARD ────────────────────────────────────────────────────────────────────────────────

/** The decision path list. */
function renderPath() {
  const nav = document.getElementById('path');
  const cur = evaluate(state.committed);
  const list = el('ol', null, DECISIONS.map(x => {
    const mine = cur.chk.checks.filter(c => c.decision === x.no);
    const st = mine.length ? worstStatus(mine) : 'none';
    const tag = state.locked.has(x.no) ? 'locked in' : 'open';
    return el('li', null, el('button', { type: 'button', 'aria-current': state.current === x.no ? 'step' : null,
      'aria-label': 'Decision ' + x.no + ': ' + x.title + ', ' + tag + (st !== 'none' ? ', checks ' + statusWord(st) : ''),
      onclick: () => goTo(x.no) },
    el('span', { class: 'num' }, x.no), light(st), el('span', { class: 'ttl' }, x.title), el('span', { class: 'tag' }, tag)));
  }));
  fill(nav, el('h2', null, 'Decision path (Guided)'), list,
    el('p', { class: 'note' }, 'Lights: ', light('ok'), ' OK, ', light('warn'), ' amber: outside a usual range, under a course minimum or outside the tool\u2019s model, ', light('fail'), ' blocks, ', light('none'), ' no checks.'));
}

/** Word for a status. */
function statusWord(s) { return { ok: 'OK', warn: 'warning', fail: 'blocks', none: 'no checks' }[s]; }

/** The current decision: choose, see what moved, explain, lock or revise (no prediction step; a change shows at once). */
function renderDecision() {
  const box = document.getElementById('decision');
  box.setAttribute('tabindex', '-1');
  const x = decision(state.current);
  const head = [el('h2', null, mt('Decision ' + x.no + ': ' + x.title)), el('p', { class: 'trade' }, mt('Trade-off: ' + x.trade + '.'))];
  shownPic = null;
  if (x.no === DEC.RATING) { fill(box, head, decisionOne(), whatChanges(x.no)); return; }
  const before = evaluate(state.committed);
  const after = evaluate(state.trial);
  const ctrls = [controlsFor(x.no)].flat(Infinity).filter(Boolean);
  const isNote = n => n.classList && n.classList.contains('note');   // the notes under the choices are folded (less text by default)
  const notes = ctrls.filter(isNote);
  const pic = decisionDrawing(x.no, before, after);
  shownPic = pic;
  fill(box, head,
    el('div', { class: 'step' }, el('h3', null, '1 · Choose'), ctrls.filter(n => !isNote(n)),
      notes.length ? el('details', { class: 'fold notes' }, el('summary', null, 'Why: notes on these choices'), notes) : null),
    pic ? pic.node : null,
    movedStep(before, after),
    lockStep(after),
    el('details', { class: 'step fold' }, el('summary', null, 'Explain: the equations with this design\u2019s values'), explainFor(x.no, after)),
    whatChanges(x.no));
  if (pic) pic.draw();
}

// ── END DECISION CARD ────────────────────────────────────────────────────────────────────────────

// ── DECISION DRAWINGS ────────────────────────────────────────────────────────────────────────────
// A drawing under the choices of decisions 2 to 14: the locked design (grey) beside or under the trial ("your change"),
// both at one scale so a change in size is seen as one. Every drawing is to scale except the winding diagram (schematic).
// Contents: decisionDrawing → rotorSide (3), slotPair (6–9), sectionPair (2, 12), windPair (4, 5), commPair (10), polePair (11),
// shaftRows (13), boltPair (14); pairCols lays out the locked design and the trial.
const DEC_DRAW = Object.freeze({
  rotorMaxH: 150,          // px, tallest rotor drawn in the side view
  slotMaxH: 190,           // px, deepest slot drawn
  colGap: 12,              // px between the two drawings of a pair
  lineH: 16,               // px per line of text under a drawing
  shaftExt: 0.18,          // shaft drawn this share of L past each end of the core, side view
  shaftDia: 0.22,          // shaft drawn at this share of D, side view (schematic; the shaft is sized in decision 13)
  dash: '5 3',             // locked design outline in the side view
  centreDash: '8 3 2 3',   // shaft centre line
  windMax: 170,            // px, largest winding circle in a pair
  commMax: 150,            // px, largest commutator end view
  brushH: 1.6,             // brush radial height drawn as this many brush thicknesses (schematic: not in the data)
  poleMarginMm: 10,        // mm of armature and frame shown round the pole in the field close-up
  shaftRowH: 120,          // px, tallest row of the shaft side view
  bearingOD: 2.2,          // bearing outside Ø drawn as this many journal Ø (schematic: not in the data)
  arrowPx: 26,             // px, belt-pull arrow
  arrowHalf: 4,            // px, half-width of an arrowhead
  arrowLen: 7,             // px, length of an arrowhead
  dimRoom: 1.5,            // dimension gaps kept free beside the D label, side view
  brushAngle: 0.5,         // brush p drawn at (p + this)/P of a turn: the brushes evenly spaced, one per pole (end view, poles not drawn)
  boltMaxH: 150            // px, longest pole drawn in the bolt plan view
});
const DRAW_SLOT = [DEC.SLOTS, DEC.LAYERS, DEC.TURNS, DEC.ARM_WIRE];
const DRAW_SECTION = [DEC.POLES_GAP, DEC.FRAME];
const DRAW_WIND = [DEC.LAP_WAVE, DEC.PLEX];

/** The drawing step of decision no: {node, draw} (draw() after the panel is in the page, at its width), or null when the decision has none yet. */
function decisionDrawing(no, before, after) {
  let build = null, caption = '';
  if (no === DEC.ROTOR) {
    build = w => rotorSide(before, after, w);
    caption = 'Side view of the armature core, to scale: diameter D up, core length L across. Grey dashed: locked; blue: your change. The shaft is schematic (sized in decision ' + DEC.SHAFT + ').';
  } else if (DRAW_SLOT.includes(no)) {
    build = w => slotPair(before, after, w);
    caption = 'One slot pitch, to scale, unrolled at each depth: the pitch narrows toward the shaft, so the teeth taper and are narrowest at the slot bottom (marked; red when under ' + mmIn(LIMITS.toothRootMin_m, 0) + '). Bare round conductors packed from the slot bottom (dark: bottom layer, light: top layer). Insulation, liner and wedge not drawn (data gap). Conductors drawn above the slot opening do not fit.';
  } else if (DRAW_SECTION.includes(no)) {
    build = w => sectionPair(before, after, w);
    caption = 'Transverse section, to scale, both at one scale. The air gap is marked wider than it is so it can be seen.';
  }
  else if (DRAW_WIND.includes(no)) {
    build = w => windPair(before, after, w);
    caption = 'The winding diagram of the Winding view, every coil drawn: commutator bars round the circle, each coil a line from the bar where it starts to the bar where it ends, coloured by parallel path. Lap: short steps to a nearby bar (a ring); wave: long steps across the commutator (a star).';
  } else if (no === DEC.BRUSHES) {
    build = w => commPair(before, after, w);
    caption = 'End view of the commutator to scale: one line per bar, one brush per pole (dark). The brush height is schematic (not in the data); its thickness along the commutator is to scale.';
  } else if (no === DEC.FIELD) {
    build = w => polePair(before, after, w);
    caption = 'Close-up of the top pole from the transverse section, to scale: pole and shoe (green-grey), the field coil either side (orange), the frame above. A coil that hits the frame bore or its neighbour is outlined in red.';
  } else if (no === DEC.SHAFT) {
    build = w => shaftRows(before, after, w);
    caption = 'Side view along the shaft, to scale in length and diameter: core, commutator, bearings and the belt end. End windings, bearing outside diameters and the shaft ends are schematic (not in the data). The arrow is the belt pull.';
  } else if (no === DEC.HOUSING) {
    build = w => boltPair(before, after, w);
    caption = 'One pole seen from outside the frame, to scale: the pole body (core length L by pole width w_p) and its bolts at their nominal diameter. The bolt stress is shown, not graded (ruling 17 Dec 2026).';
  }
  if (!build) return null;
  const hold = el('div', { class: 'fighold decdraw' });
  const kind = DRAW_WIND.includes(no) ? 'Schematic, not to angle' : 'To scale';               // the winding diagram is topological
  const node = el('div', { class: 'step' }, el('h3', null, kind + (trialChanged() ? ': locked and your change' : ': your design')), hold, el('p', { class: 'caption' }, caption));
  const pic = { node, drawnW: 0, width: () => Math.max(hold.clientWidth || FIG.minW, FIG.minW) };
  /** Draw (or redraw) the pair at the holder's present width; a design that cannot be drawn is said in words. */
  pic.draw = () => {
    let fig;
    pic.drawnW = pic.width();
    try { fig = build(pic.drawnW); }
    catch (e) { fig = statusBox('fail', 'This design cannot be drawn: ' + e.message); }   // never a blank space: say why
    fill(hold, fig);
  };
  return pic;
}

/** A dimension line from (x1, y1) to (x2, y2) with a short tick across each end, so its extent reads without arrowheads. */
function dimLineSvg(x1, y1, x2, y2, color) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len * FIG.dimTick, ny = (x2 - x1) / len * FIG.dimTick;
  const tickAt = (x, y) => sv('line', { x1: x - nx, y1: y - ny, x2: x + nx, y2: y + ny, stroke: color, 'stroke-width': FIG.selStroke });
  return sv('g', null, sv('line', { x1, y1, x2, y2, stroke: color, 'stroke-width': FIG.selStroke }), tickAt(x1, y1), tickAt(x2, y2));
}

/** A downward arrowhead with its tip at (x, yTip). */
function arrowHeadSvg(x, yTip, color) {
  const h = DEC_DRAW.arrowHalf, l = DEC_DRAW.arrowLen;
  return sv('path', { d: 'M' + (x - h) + ' ' + (yTip - l) + ' L' + x + ' ' + yTip + ' L' + (x + h) + ' ' + (yTip - l) + ' Z', fill: color });
}

/** Side view of the armature core of the locked design (dashed) and the trial (filled), one scale, with D and L marked; the numbers below in HTML. */
function rotorSide(before, after, wpx) {
  const k = M_TO_MM, a = after.d, b = before.d, both = trialChanged();
  const maxL = Math.max(a.L, b.L) * k * (1 + 2 * DEC_DRAW.shaftExt), maxD = Math.max(a.D, b.D) * k;
  const labelW = labelColFor(['D ' + fx(a.D * k, 0) + ' mm']);
  const s = Math.min((wpx - 2 * FIG.pad - FIG.dimGap * DEC_DRAW.dimRoom - labelW) / maxL, DEC_DRAW.rotorMaxH / maxD);    // px per mm
  const x0 = FIG.pad + Math.max(a.L, b.L) * k * DEC_DRAW.shaftExt * s;                        // left end of the cores, px
  const cy = FIG.pad + maxD / 2 * s;                                                          // shaft axis, px
  const yb = cy + maxD / 2 * s + FIG.dimGap;                                                  // L dimension line, px
  const svg = pxSvg(wpx, yb + DEC_DRAW.lineH + FIG.pad, 'Side view of the armature core to scale: your change D ' + mmIn(a.D, 0) + ' by L ' + mmIn(a.L, 0) + (both ? '; locked D ' + mmIn(b.D, 0) + ' by L ' + mmIn(b.L, 0) : ''));
  const sh = maxD * DEC_DRAW.shaftDia * s, shL = maxL * s;
  svg.append(sv('rect', { x: FIG.pad, y: cy - sh / 2, width: shL, height: sh, fill: COLOR.shaft, stroke: COLOR.outline, 'stroke-width': FIG.stroke }));
  const core = (d, attrs) => sv('rect', Object.assign({ x: x0, y: cy - d.D / 2 * k * s, width: d.L * k * s, height: d.D * k * s }, attrs));
  svg.append(core(a, { fill: COLOR.teeth, stroke: COLOR.accent, 'stroke-width': FIG.selStroke }));
  if (both) svg.append(core(b, { fill: 'none', stroke: COLOR.prev, 'stroke-width': FIG.selStroke, 'stroke-dasharray': DEC_DRAW.dash }));
  svg.append(sv('line', { x1: FIG.pad, y1: cy, x2: FIG.pad + shL, y2: cy, stroke: COLOR.outline, 'stroke-width': FIG.thinStroke, 'stroke-dasharray': DEC_DRAW.centreDash }));   // centre line
  const xr = FIG.pad + shL + FIG.dimGap;                                                      // D dimension, right of the shaft end
  svg.append(dimLineSvg(xr, cy - a.D / 2 * k * s, xr, cy + a.D / 2 * k * s, COLOR.accent));
  svg.append(sv('text', { x: xr + FIG.dimGap / 2, y: cy + FONT.label * TEXT_MID, 'font-size': FONT.label, fill: COLOR.accent }, 'D ' + fx(a.D * k, 0) + ' mm'));
  svg.append(dimLineSvg(x0, yb, x0 + a.L * k * s, yb, COLOR.accent));
  svg.append(sv('text', { x: x0 + a.L * k * s + FIG.dimGap / 2, y: yb + FONT.label * TEXT_MID, 'font-size': FONT.label, fill: COLOR.accent }, 'L ' + fx(a.L * k, 0) + ' mm'));
  const d2l = d => fx(d.D * d.D * d.L * D2L_SCALE, DP_SHOWN.D2L) + '×10⁻³ m³';
  return [svg, el('ul', { class: 'drawnums' },
    el('li', { class: 'now' }, mt((both ? 'Your change' : 'Your design') + ': D × L = ' + fx(a.D * k, 0) + ' × ' + fx(a.L * k, 0) + ' mm, D²L = ' + d2l(a))),
    both ? el('li', { class: 'prev' }, mt('Locked (grey dashed): ' + fx(b.D * k, 0) + ' × ' + fx(b.L * k, 0) + ' mm, D²L = ' + d2l(b))) : null)];
}

/** Bare conductor diameter of design d, mm. */
function bareDiaMm(d) { return Math.sqrt(d.A_w / CIRCLE_AREA_FACTOR) * M_TO_MM; }

/** Rows and columns of bare conductors packed in the slot of design r, from the slot bottom. */
function slotPacking(r) {
  const d = r.d, dw = bareDiaMm(d), perSlot = r.w.Z / d.S;
  const cols = Math.max(1, Math.floor(d.w_s * M_TO_MM / dw + FIG.slotRowsGap));
  return { dw, perSlot, cols, rows: Math.ceil(perSlot / cols) };
}

/** Height in mm a flat slot drawing of r needs: the slot (or the conductor stack, if taller) and the core margin. */
function flatSlotHeightMm(r) { const p = slotPacking(r); return Math.max(p.rows * p.dw, r.d.d_s * M_TO_MM) + FIG.slotMarginMm; }

/** Width in mm of one slot pitch of design d at depth y mm below the rotor surface: π(D − 2y)/S (the pitch narrows toward the shaft). */
function pitchAtMm(d, y) { return Math.PI * (d.D * M_TO_MM - 2 * y) / d.S; }

/** One slot pitch of design r at s px/mm in an svg hPx tall (bottoms aligned), unrolled at each depth so the teeth taper
 *  as they do in the rotor: half a tooth either side, the parallel-sided slot, its bare conductors. */
function flatSlotSvg(r, s, wPx, hPx, title) {
  const d = r.d, k = M_TO_MM, p = slotPacking(r);
  const ws = d.w_s * k, ds = d.d_s * k, lam = r.gm.lambda_s * k, perLayer = d.u * d.T_c, yEnd = ds + FIG.slotMarginMm;
  const top = hPx - FIG.pad - yEnd * s, ox = (wPx - lam * s) / 2;                          // px of the slot pitch's top-left (the rotor surface)
  const svg = pxSvg(wPx, hPx, title + ': one slot to scale, ' + fx(p.perSlot, 0) + ' bare conductors in a slot ' + fx(ws, 1) + ' by ' + fx(ds, 1) + ' mm; tooth ' + fx(r.gm.w_root * k, 1) + ' mm wide at the slot bottom');
  const g = sv('g', { transform: 'translate(' + ox + ' ' + top + ') scale(' + s + ')' });
  const nss = { 'vector-effect': 'non-scaling-stroke' };
  const xs = (lam - ws) / 2, cut = y => (lam - pitchAtMm(d, y)) / 2;                       // mm in from each side of the pitch at depth y
  const pts = [[0, 0], [lam, 0], [lam - cut(yEnd), yEnd], [cut(yEnd), yEnd]].map(q => q.join(',')).join(' ');
  g.append(sv('polygon', Object.assign({ points: pts, fill: COLOR.toothRegion, stroke: COLOR.outline, 'stroke-width': FIG.stroke }, nss)));
  g.append(sv('rect', Object.assign({ x: xs, y: 0, width: ws, height: ds, fill: COLOR.white, stroke: COLOR.outline, 'stroke-width': FIG.stroke }, nss)));
  const rootBad = r.gm.w_root < LIMITS.toothRootMin_m;
  for (const [x1, x2] of [[cut(ds), xs], [xs + ws, lam - cut(ds)]])                          // tooth width at the slot bottom, both half-teeth
    g.append(sv('line', Object.assign({ x1, y1: ds, x2, y2: ds, stroke: rootBad ? COLOR.fail : COLOR.outline, 'stroke-width': rootBad ? FIG.selStroke : FIG.thinStroke }, nss)));
  for (let i = 0; i < p.perSlot; i++) {
    const row = Math.floor(i / p.cols), c = i % p.cols, outside = (row + 1) * p.dw > ds + FIG.slotRowsGap;
    g.append(sv('circle', Object.assign({ cx: xs + p.dw / 2 + c * p.dw, cy: ds - p.dw / 2 - row * p.dw, r: p.dw / 2 * FIG.conductorFill,
      fill: Math.floor(i / perLayer) % 2 ? COLOR.copperLight : COLOR.copperDark, stroke: outside ? COLOR.fail : COLOR.copperEdge, 'stroke-width': outside ? FIG.selStroke : FIG.thinStroke }, nss)));
  }
  svg.append(g);
  return svg;
}

/** The locked slot and the trial slot side by side at one scale, with the numbers under each (HTML, so they wrap). */
function slotPair(before, after, wpx) {
  const list = pairList(before, after), colW = pairColW(list, wpx);
  const maxW = Math.max(...list.map(([r]) => r.gm.lambda_s * M_TO_MM)), maxH = Math.max(...list.map(([r]) => flatSlotHeightMm(r)));
  const s = Math.min((colW - 2 * FIG.pad) / maxW, DEC_DRAW.slotMaxH / maxH);              // px per mm, shared
  const hPx = Math.ceil(maxH * s + 2 * FIG.pad);
  return pairCols(list, wpx, (r, w, title) => flatSlotSvg(r, s, w, hPx, title), r => {
    const p = slotPacking(r), fillV = slotFill(r.d, r.w), over = p.rows * p.dw > r.d.d_s * M_TO_MM + FIG.slotRowsGap;
    const tooth = x => fx(x * M_TO_MM, DP.mm) + ' mm';
    return [['S ' + r.d.S + ', slot ' + fx(r.d.w_s * M_TO_MM, 1) + ' × ' + fx(r.d.d_s * M_TO_MM, 1) + ' mm', false],
      ['Tooth ' + tooth(r.gm.lambda_s - r.d.w_s) + ' at the surface, w_{t} ' + tooth(r.gm.w_t) + ' two thirds down', !(r.gm.w_t > 0)],
      ['Tooth at the slot bottom ' + tooth(r.gm.w_root) + ' (at least ' + tooth(LIMITS.toothRootMin_m) + ')', r.gm.w_root < LIMITS.toothRootMin_m],
      [fx(p.perSlot, 0) + ' conductors per slot = ' + r.d.N_layer + ' layer' + (r.d.N_layer > 1 ? 's' : '') + ' × u ' + r.d.u + ' × T_{c} ' + r.d.T_c, false],
      ['AWG ' + r.ch.armAWG + ', bare Ø ' + fx(p.dw, DP_SHOWN.wire_mm) + ' mm', false],
      ['Fill ' + fx(fillV, DP.ratio) + ' (limit ' + fx(LIMITS.slotFillMax, DP.ratio) + ')' + (over ? ': does not fit even as bare copper' : fillV > LIMITS.slotFillMax ? ': too full' : ''), fillV > LIMITS.slotFillMax || over]];
  });
}

/** Compact transverse sections of the locked design and the trial at one scale (the larger frame fills its column). */
function sectionPair(before, after, wpx) {
  const list = pairList(before, after), maxDo = Math.max(...list.map(([r]) => r.gm.D_o));
  return pairCols(list, wpx, (r, colW) => sectionSvg(r, colW, { compact: true, px: Math.max(1, (colW - 2 * FIG.pad) * r.gm.D_o / maxDo) }),
    r => [[r.d.P + ' poles, gap ' + fx(r.d.g * M_TO_MM, 1) + ' mm', false], ['Frame ' + fx(r.d.t_y * M_TO_MM, 0) + ' mm thick, outside Ø ' + fx(r.gm.D_o * M_TO_MM, 0) + ' mm', false]]);
}

/** The locked design and the trial (or the design alone before a change), each [result, title, css class]. */
function pairList(before, after) { return trialChanged() ? [[before, 'Locked', 'prev'], [after, 'Your change', 'now']] : [[after, 'Your design', 'now']]; }

/** Width in px of one column when the drawings of list share wpx side by side. */
function pairColW(list, wpx) { return Math.floor((wpx - (list.length - 1) * DEC_DRAW.colGap) / list.length); }

/** Columns (or rows, if stacked) of drawings: draw(r, colW, title) gives the drawing, nums(r) the lines under it as [text, bad]. */
function pairCols(list, wpx, draw, nums, stacked) {
  const colW = stacked ? wpx : pairColW(list, wpx);
  return el('div', { class: stacked ? 'drawstack' : 'drawpair' }, list.map(([r, title, cls]) => el('figure', { class: 'drawcol' },
    el('figcaption', null, el('b', { class: cls }, title)), draw(r, colW, title),
    el('ul', { class: 'drawnums' }, nums(r).filter(Boolean).map(([t, bad]) => el('li', { class: bad === 'warn' ? 'warn' : bad ? 'bad' : null }, mt(t)))))));
}

/** Decisions 4 and 5: the winding circle with every coil, locked and trial; a winding that does not close is said in words. */
function windPair(before, after, wpx) {
  const list = pairList(before, after);
  return pairCols(list, wpx, (r, colW) => {
    const sq = windingSequence(r);
    if (!sq) return el('p', { class: 'status fail' }, mt('Does not close: y_{c} = ' + r.w.pitches.map(y => fx(y, DP.bars)).join(' or ') + ' bars is not a whole number, so it cannot be drawn or built.'));
    return windSvg(r, sq, Math.min(colW, DEC_DRAW.windMax), true);
  }, r => [[(r.d.windingType === 'lap' ? 'Lap' : 'Wave') + ', ' + PLEX_NAMES[r.d.plex] + ' (m = ' + r.d.plex + ')', false],
    ['C = ' + r.w.C + ' bars; a = ' + r.w.a + ' parallel paths', false],
    [r.w.closes ? 'Each coil steps y_{c} = ' + Math.abs(r.w.wholePitches[0]) + ' bar' + (Math.abs(r.w.wholePitches[0]) === 1 ? '' : 's') + (r.w.circuits > 1 ? '; ' + r.w.circuits + ' separate circuits' : '') : 'y_{c} not whole: the winding does not close', !r.w.closes]]);
}

/** Decision 10: commutator end views at one scale, bars and brushes. */
function commPair(before, after, wpx) {
  const list = pairList(before, after), k = M_TO_MM;
  const colW = pairColW(list, wpx);
  const maxR = Math.max(...list.map(([r]) => r.d.D_comm / 2 + DEC_DRAW.brushH * r.d.t_brush)) * k;
  const s = Math.min((colW - 2 * FIG.pad) / (2 * maxR), DEC_DRAW.commMax / (2 * maxR));     // px per mm, shared
  return pairCols(list, wpx, r => {
    const d = r.d, C = r.w.C, Rc = d.D_comm / 2 * k, Rb = d.D_comm_bore / 2 * k, size = 2 * maxR * s + 2 * FIG.pad, c0 = size / 2;
    const svg = pxSvg(size, size, 'Commutator end view: diameter ' + mmIn(d.D_comm, 0) + ', ' + C + ' bars, ' + d.P + ' brushes ' + mmIn(d.t_brush, 0) + ' thick');
    svg.append(sv('circle', { cx: c0, cy: c0, r: Rc * s, fill: PART_COLOR.comm, stroke: COLOR.copperEdge, 'stroke-width': FIG.stroke }));
    svg.append(sv('circle', { cx: c0, cy: c0, r: Rb * s, fill: COLOR.shaft, stroke: COLOR.outline, 'stroke-width': FIG.stroke }));
    for (let b = 0; b < C; b++) {
      const t = 2 * Math.PI * b / C, cs = Math.cos(t), sn = Math.sin(t);
      svg.append(sv('line', { x1: c0 + Rb * s * cs, y1: c0 + Rb * s * sn, x2: c0 + Rc * s * cs, y2: c0 + Rc * s * sn, stroke: COLOR.copperEdge, 'stroke-width': FIG.thinStroke }));
    }
    const tb = d.t_brush * k * s, hb = DEC_DRAW.brushH * d.t_brush * k * s;
    for (let p = 0; p < d.P; p++) svg.append(sv('rect', { x: c0 - tb / 2, y: c0 - Rc * s - hb, width: tb, height: hb, fill: PART_COLOR.brush, stroke: COLOR.outline, 'stroke-width': FIG.stroke,
      transform: 'rotate(' + (DEG_PER_TURN * (p + DEC_DRAW.brushAngle) / d.P) + ' ' + c0 + ' ' + c0 + ')' }));
    return svg;
  }, r => {
    const d = r.d, bp = barPitch(d, r.w), covers = d.t_brush / bp;
    const bottom = d.D - 2 * d.d_s;                                                                              // slot-bottom diameter, m
    const wall = commWall(d), wallMin = commWallMin(), wallPx = wall * k * s;                                    // m, m, px at this drawing's scale
    return [['Ø ' + fx(d.D_comm * k, 0) + ' × ' + fx(d.L_comm * k, 0) + ' mm long; ' + r.w.C + ' bars', false],
      [wall <= COMM_FIT_TOL_M
        ? 'Hub bore Ø ' + fx(d.D_comm_bore * k, DP.mm) + ' mm: the commutator is not larger than its hub bore, so it has no bars (at least ' + fx(wallMin * k, DP.mm) + ' mm deep wanted, a course choice)'
        : 'Hub bore Ø ' + fx(d.D_comm_bore * k, DP.mm) + ' mm; bars ' + fx(wall * k, wall * k < THIN_WALL_MM ? DP_SHOWN.mmHundredth : DP.mm) + ' mm deep above it (at least ' + fx(wallMin * k, DP.mm) + ' mm, a course choice)' +
          (wallPx < MachineViews.MIN_DRAWN_PX ? ': thinner than ' + MachineViews.MIN_DRAWN_PX + ' px here, so the bars do not show' : ''),
      wall <= COMM_FIT_TOL_M ? true : commWallShallow(d) ? 'warn' : false],     // never a negative depth (PPR-DSM-034)
      ['Fits under the coil ends if Ø ≤ D − 2d_{s} = ' + fx(bottom * k, 0) + ' mm' + (d.D_comm > bottom + COMM_FIT_TOL_M ? ': it does not' : ''), d.D_comm > bottom + COMM_FIT_TOL_M],
      ['Bar pitch ' + fx(bp * k, DP.mm) + ' mm', bp < LIMITS.barPitchReject_m],
      ['Brush ' + fx(d.t_brush * k, 1) + ' mm thick covers ' + fx(covers, 1) + ' bars (needs ≥ m = ' + d.plex + ')', covers < d.plex],
      ['Brush ' + fx(d.w_brush * k, 1) + ' mm along the axis on the ' + fx(d.L_comm * k, 0) + ' mm commutator', d.w_brush > d.L_comm]];
  });
}

/** Decision 11: the top pole and its field coil, cut from the transverse section, both at one scale. */
function polePair(before, after, wpx) {
  const list = pairList(before, after), k = M_TO_MM;
  const colW = pairColW(list, wpx);
  const hw = Math.max(...list.map(([r]) => r.d.w_p / 2 + Math.max(r.fc.d_f, 0))) * k + DEC_DRAW.poleMarginMm;      // half-width of the window, mm
  const RoMax = Math.max(...list.map(([r]) => r.gm.D_o / 2)) * k, RaMin = Math.min(...list.map(([r]) => r.d.D / 2)) * k;
  const top = RoMax, bot = RaMin - DEC_DRAW.poleMarginMm;                                                       // window, mm above the centre
  const S = (colW - 2 * FIG.pad) / (2 * hw);                                                                    // px per mm, shared
  return pairCols(list, wpx, r => {
    const Ro = r.gm.D_o / 2 * k, svg = sectionSvg(r, colW, { compact: true, px: 2 * Ro * S });
    const c = FIG.pad + Ro * S;                                                                                 // section centre, px (compact layout)
    const vw = 2 * hw * S, vh = (top - bot) * S;
    svg.setAttribute('viewBox', (c - hw * S) + ' ' + (c - top * S) + ' ' + vw + ' ' + vh);
    svg.setAttribute('width', Math.round(vw)); svg.setAttribute('height', Math.round(vh));
    svg.setAttribute('aria-label', 'Close-up of one pole and its field coil to scale: coil ' + mmIn(r.fc.d_f, 1) + ' deep by ' + mmIn(r.d.h_f, 0) + ' high');
    return svg;
  }, r => {
    const fit = fieldCoilFit(r.d, r.gm, r.fc);
    return [['N_{F} ' + fx(r.d.N_F, 0) + ' turns, AWG ' + r.ch.fieldAWG, false],
      ['Coil ' + fx(r.fc.d_f * k, 1) + ' mm deep × ' + fx(r.d.h_f * k, 0) + ' mm high', false],
      [!Number.isFinite(fit.spare) ? 'Coil wider than the frame' : fit.spare >= 0 ? fx(fit.spare * k, 1) + ' mm to spare at the frame bore' : 'Overlaps the frame bore by ' + fx(-fit.spare * k, 1) + ' mm', !(fit.spare >= 0)],
      [fit.neighboursClear ? 'Clears the next coil' : 'Hits the next coil', !fit.neighboursClear]];
  });
}

/** Decision 13: side view along the shaft, one row per design, one scale: core, commutator, bearings, journals, belt end. */
function shaftRows(before, after, wpx) {
  const list = pairList(before, after), k = M_TO_MM;
  const ext = r => { const A = layoutOf(r.d); return { left: r.d.bearingSpan / 2 + r.d.beltOverhang, right: Math.max(r.d.bearingSpan / 2 + A.bearingWidth_m, shaftLayout(r.d).commEnd) }; };
  const left = Math.max(...list.map(([r]) => ext(r).left)) * k, right = Math.max(...list.map(([r]) => ext(r).right)) * k;
  const maxD = Math.max(...list.map(([r]) => r.d.D)) * k;
  const s = Math.min((wpx - 2 * FIG.pad - DEC_DRAW.arrowPx) / (left + right), DEC_DRAW.shaftRowH / maxD);         // px per mm, shared
  return pairCols(list, wpx, r => {
    const d = r.d, A = layoutOf(d), H = maxD * s + 2 * FIG.pad, cy = H / 2;
    const X = u => FIG.pad + DEC_DRAW.arrowPx + (left + u * k) * s;                                             // u in m along the axis, 0 at the core centre; + toward the commutator
    const svg = pxSvg(wpx, H, 'Shaft side view: bearing span ' + mmIn(d.bearingSpan, 0) + ', shaft ' + mmIn(d.d_shaft, 0) + ', journals ' + mmIn(d.d_b, 0) + ', belt overhang ' + mmIn(d.beltOverhang, 0));
    const bar = (u0, u1, dia, attrs) => sv('rect', Object.assign({ x: X(u0), y: cy - dia / 2 * k * s, width: (u1 - u0) * k * s, height: dia * k * s, 'stroke-width': FIG.stroke, stroke: COLOR.outline }, attrs));
    const bx = d.bearingSpan / 2, bw = A.bearingWidth_m;
    svg.append(bar(-bx - d.beltOverhang, -bx, d.d_b, { fill: COLOR.shaft }));                                    // drive-end journal and belt end
    svg.append(bar(bx, ext(r).right, d.d_b, { fill: COLOR.shaft }));                                             // commutator-end journal
    svg.append(bar(-bx, bx, d.d_shaft, { fill: COLOR.shaft }));                                                  // shaft between the bearings
    svg.append(bar(-d.L / 2, d.L / 2, d.D, { fill: COLOR.teeth }));                                              // armature core
    const c0 = d.L / 2 + A.endWindingOverhang_m + A.commGap_m;
    svg.append(bar(c0, c0 + d.L_comm, d.D_comm, { fill: PART_COLOR.comm, stroke: COLOR.copperEdge }));       // commutator
    const clash = d.bearingSpan < shaftLayout(d).spanNeeded;
    for (const u of [-bx, bx]) svg.append(bar(u - bw / 2, u + bw / 2, DEC_DRAW.bearingOD * d.d_b, { fill: PART_COLOR.bearing, stroke: clash ? COLOR.fail : COLOR.outline, 'stroke-width': clash ? FIG.hotStroke : FIG.stroke }));
    const xa = X(-bx - d.beltOverhang);                                                                          // belt pull, downward at the belt end
    svg.append(sv('line', { x1: xa, y1: cy - d.d_b / 2 * k * s - DEC_DRAW.arrowPx, x2: xa, y2: cy - d.d_b / 2 * k * s, stroke: COLOR.fail, 'stroke-width': FIG.selStroke }));
    svg.append(arrowHeadSvg(xa, cy - d.d_b / 2 * k * s, COLOR.fail));
    return svg;
  }, r => {
    const d = r.d, need = shaftLayout(d).spanNeeded, sv0 = r.op ? shaftValues(d, r.op) : null;
    return [['Span ' + fx(d.bearingSpan * k, 0) + ' mm (needs ≥ ' + fx(need * k, 0) + ' mm to clear the core and commutator)', d.bearingSpan < need],
      ['Shaft Ø ' + fx(d.d_shaft * k, 0) + ' mm, journals Ø ' + fx(d.d_b * k, 0) + ' mm, belt overhang ' + fx(d.beltOverhang * k, 0) + ' mm', false],
      sv0 ? ['Deflection ' + fx(sv0.delta * UM_PER_M, 1) + ' µm (shown, limit ' + fx(sv0.deltaLimit * UM_PER_M, 0) + ' µm)', false] : null,
      sv0 ? ['Shaft Ø needed for the belt and torque ' + fx(sv0.d_req * k, 1) + ' mm', sv0.d_req > d.d_b] : null];
  }, true);
}

/** Decision 14: one pole seen from outside the frame with its bolts, to scale, both at one scale. */
function boltPair(before, after, wpx) {
  const list = pairList(before, after), k = M_TO_MM;
  const colW = pairColW(list, wpx);
  const maxW = Math.max(...list.map(([r]) => r.d.w_p)) * k, maxL = Math.max(...list.map(([r]) => r.d.L)) * k;
  const s = Math.min((colW - 2 * FIG.pad) / maxW, DEC_DRAW.boltMaxH / maxL);                                      // px per mm, shared
  return pairCols(list, wpx, r => {
    const d = r.d, n = r.ch.boltsPerPole, db = BOLT_NOMINAL_MM(r.ch.boltSize), W = maxW * s + 2 * FIG.pad, H = maxL * s + 2 * FIG.pad;
    const svg = pxSvg(W, H, 'Pole seen from outside: ' + fx(d.w_p * k, 0) + ' by ' + fx(d.L * k, 0) + ' mm with ' + n + ' ' + r.ch.boltSize + ' bolt' + (n > 1 ? 's' : ''));
    const x0 = (W - d.w_p * k * s) / 2, y0 = (H - d.L * k * s) / 2;
    svg.append(sv('rect', { x: x0, y: y0, width: d.w_p * k * s, height: d.L * k * s, fill: COLOR.pole, stroke: COLOR.outline, 'stroke-width': FIG.stroke }));
    for (let i = 0; i < n; i++) {
      const cy = y0 + d.L * k * s * (i + 1) / (n + 1);                                                           // bolts spaced evenly along the pole
      svg.append(sv('circle', { cx: W / 2, cy, r: db / 2 * s, fill: COLOR.shaft, stroke: COLOR.ink, 'stroke-width': FIG.selStroke }));
    }
    return svg;
  }, r => {
    const b = r.op ? poleBolts(r.d, r.op, r.gm, r.ch.boltsPerPole, r.ch.boltSize) : null;
    return [[r.ch.boltsPerPole + ' × ' + r.ch.boltSize + ' per pole (stress area ' + fx(BOLT_AREA_MM2[r.ch.boltSize], 1) + ' mm²)', false],
      ['Pole ' + fx(r.d.w_p * k, 0) + ' × ' + fx(r.d.L * k, 0) + ' mm', false],
      b ? ['Load per bolt ' + fx(b.boltLoad, 0) + ' N, stress ' + fx(b.boltStress / PA_PER_MPA, 1) + ' MPa', false] : ['The motor does not run, so the pole pull is not worked out', false]];
  });
}

// ── END DECISION DRAWINGS ────────────────────────────────────────────────────────────────────────

// ── DECISION FEEDBACK ────────────────────────────────────────────────────────────────────────────
// What moved (words and bars), the before-and-after table, the gauges and the check rows under a decision.

/** Signed per cent change from a to b, one decimal. */
function pctChange(a, b) { const p = PER_CENT * (b - a) / a; return (p >= 0 ? '+' : '') + fx(p, 1) + ' %'; }

/** Torque per ampere k_{T} = E_{A}/ω = P Z Φ / (2π a), N·m/A, at the operating point (developed torque per armature ampere). */
function torquePerAmp(op) { return op.E_A / (op.n * RPM_TO_RAD_S); }

/** Developed torque (N·m) at the catalog armature current of a design's rating, with the flux of its operating point. */
function torqueAtCatalogCurrent(r) { return torquePerAmp(r.op) * catalogRating(r.d).I_A; }

/** One "what moved" line for a change: speed, efficiency, line current and the checks that changed colour. */
function whatMoved(before, after) {
  if (!trialChanged()) return 'No change yet. Change a choice above: the speed, the checks and the drawings follow at once.';
  if (!after.op) return 'With this change the motor does not run at ' + hpNow() + ' hp: ' + (after.err || 'not solved') + '.' +
    (decisionStatus(after, state.current) === 'fail' ? '' : ' That is settled in a later decision (see the note under Lock).');
  const parts = [];
  if (before.op) {
    parts.push('Speed ' + fx(before.op.n, 0) + ' → ' + fx(after.op.n, 0) + ' rpm (' + pctChange(before.op.n, after.op.n) + ')',
      'efficiency ' + fx(before.op.eta * PER_CENT, 1) + ' → ' + fx(after.op.eta * PER_CENT, 1) + ' %',
      'I_{L} ' + fx(before.op.I_L, DP_SHOWN.current) + ' → ' + fx(after.op.I_L, DP_SHOWN.current) + ' A');
    const k0 = torquePerAmp(before.op), k1 = torquePerAmp(after.op);
    if (Math.abs(k1 - k0) >= TORQUE_MOVED_MIN_FRAC * k0) parts.push('torque per ampere ' + fx(k0, DP_SHOWN.kT) + ' → ' + fx(k1, DP_SHOWN.kT) + ' N·m/A (' + pctChange(k0, k1) + ')');
  } else parts.push('Speed ' + fx(after.op.n, 0) + ' rpm (the design before did not run)');
  const was = new Map(before.chk.checks.map(c => [c.id, c.status]));
  const word = { ok: 'green', warn: 'amber', fail: 'red' };
  const moved = after.chk.checks.filter(c => was.has(c.id) && was.get(c.id) !== c.status).map(c => c.label + ' now ' + word[c.status]);
  return parts.join(' · ') + (moved.length ? ' · ' + moved.join(' · ') : '') + '.';
}

/** Rows of the "what moved" bars: label, value from an evaluated design r (r.op present), decimals, unit. The first four show
 *  for every decision; MOVED_OWN adds the quantities a decision governs, so its own effect shows too. */
const MOVED_ROWS = Object.freeze([
  ['Speed', r => r.op.n, 0, 'rpm'], ['Torque per ampere k_{T}', r => torquePerAmp(r.op), DP_SHOWN.kT, 'N·m/A'],
  ['Efficiency η', r => r.op.eta * PER_CENT, 1, '%'], ['Line current I_{L}', r => r.op.I_L, DP_SHOWN.current, 'A']
]);
const MOVED_ER = ['Commutation voltage e_{r}', r => r.op.e_r, DP.V, 'V'];
const MOVED_MASS = ['Mass of the motor', r => r.op.masses.total, 1, 'kg'];
const MOVED_OWN = Object.freeze({     // decision → its own rows (same form as MOVED_ROWS)
  [DEC.POLES_GAP]: [['Gap flux density B_{g}', r => r.op.mag.B_g, DP.T, 'T']],
  [DEC.ROTOR]: [['Electric loading ac', r => r.chk.extra.ac, 0, 'A/m'], MOVED_MASS],
  [DEC.LAP_WAVE]: [MOVED_ER], [DEC.PLEX]: [MOVED_ER],
  [DEC.SLOTS]: [['Tooth flux density B_{t}', r => r.op.mag.B_t, DP.T, 'T']],
  [DEC.LAYERS]: [['Volts per bar', r => r.chk.extra.voltsPerBar, DP.vpb, 'V']],
  [DEC.TURNS]: [['Armature rise', r => r.op.dT_A, 0, '°C'], MOVED_ER],
  [DEC.ARM_WIRE]: [['Slot fill', r => r.chk.extra.fill, DP.ratio, ''], ['Armature rise', r => r.op.dT_A, 0, '°C']],
  [DEC.BRUSHES]: [MOVED_ER, ['Bar pitch', r => r.chk.extra.barPitch * M_TO_MM, DP.mm, 'mm']],
  [DEC.FIELD]: [['Field current I_{F}', r => r.op.I_F, DP_SHOWN.current, 'A'], ['Field-coil rise', r => r.op.dT_F, 0, '°C']],
  [DEC.FRAME]: [['Frame flux density B_{y}', r => r.op.mag.B_y, DP.T, 'T'], MOVED_MASS],
  [DEC.SHAFT]: [['Shaft deflection', r => shaftValues(r.d, r.op).delta * UM_PER_M, 1, 'µm']],
  [DEC.HOUSING]: [['Bolt stress', r => poleBolts(r.d, r.op, r.gm, r.ch.boltsPerPole, r.ch.boltSize).boltStress / PA_PER_MPA, 1, 'MPa']]
});
const MOVED_AXIS_STEPS = Object.freeze([5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200]);   // % ends offered for the bar axis
const MOVED_AXIS_HEADROOM = 1.25;                                    // the longest bar fills at most 1/1.25 of its half
const MOVED = Object.freeze({        // px, layout of the "what moved" drawing (viewBox units, drawn at the sidebar width)
  W: 340, labelW: 150, rowH: 44, top: 6, rightPad: 8, axisFoot: 30, axisGap: 28, tickY: 16, captionY: 3,
  nameY: 14, valueY: 32, barY: 21, barH: 14, barMin: 1.5, overflowY: 32, edge: 2,   // name across the top; values just under it in the label column, bar beside them
                                                                                    // right of labelW: no bar covers a label (VIS-DSM-037) and each values line sits with its own name (VIS-DSM-042)
  axisStroke: 1.2, font: 13, valueFont: 12, tickFont: 12
});

/** "What moved" as bars: the change of each quantity in % of its value before, with before → after under its name. */
function movedBars(before, after, no) {
  const M0 = MOVED, list = MOVED_ROWS.concat(MOVED_OWN[no] || []);
  const rows = list.map(([name, f, dp, unit]) => { const a = f(before), b = f(after); return { name, a, b, dp, unit, pct: a ? PER_CENT * (b - a) / Math.abs(a) : 0 }; });
  const big = Math.max(...rows.map(r => Math.abs(r.pct))) * MOVED_AXIS_HEADROOM;
  const M = MOVED_AXIS_STEPS.find(v => v >= big) || MOVED_AXIS_STEPS[MOVED_AXIS_STEPS.length - 1];
  const x0 = M0.labelW, half = (M0.W - x0 - M0.rightPad) / 2, c = x0 + half, px = p => c + Math.max(-1, Math.min(1, p / M)) * half;
  const H = M0.top + rows.length * M0.rowH + M0.axisFoot, yAxis = H - M0.axisGap;
  const tick = (x, anchor, str) => svText({ x, y: H - M0.tickY, 'font-size': M0.tickFont, 'text-anchor': anchor, fill: COLOR.muted }, str);
  const g = [sv('line', { x1: c, y1: M0.top, x2: c, y2: yAxis, stroke: COLOR.ink, 'stroke-width': M0.axisStroke })];
  for (const t of [-M, M]) g.push(sv('line', { x1: px(t), y1: M0.top, x2: px(t), y2: yAxis, stroke: COLOR.rule }), tick(px(t), t > 0 ? 'end' : 'middle', (t > 0 ? '+' : '−') + M + ' %'));
  g.push(tick(c, 'middle', '0'), svText({ x: c, y: H - M0.captionY, 'font-size': M0.tickFont, 'text-anchor': 'middle', fill: COLOR.muted }, 'change, % of the value before'));
  rows.forEach((r, i) => {
    const y = M0.top + i * M0.rowH, shown1 = Number(fx(Math.abs(r.pct), 1).replace(/,/g, '')), sign = shown1 === 0 ? '' : r.pct > 0 ? '+' : '−';  // no sign on a change that rounds to 0.0
    g.push(svText({ x: M0.edge, y: y + M0.nameY, 'font-size': M0.font, 'font-weight': 'bold' }, r.name + '  ' + sign + fx(Math.abs(r.pct), 1) + ' %'),
      svText({ x: M0.edge, y: y + M0.valueY, 'font-size': M0.valueFont, fill: COLOR.muted }, fx(r.a, r.dp) + ' → ' + fx(r.b, r.dp) + (r.unit ? ' ' + r.unit : '')),
      sv('rect', { x: Math.min(c, px(r.pct)), y: y + M0.barY, width: Math.max(M0.barMin, Math.abs(px(r.pct) - c)), height: M0.barH, fill: COLOR.bar }));
    if (Math.abs(r.pct) > M) g.push(svText({ x: r.pct > 0 ? M0.W - M0.edge : x0 + M0.edge, y: y + M0.overflowY, 'font-size': M0.valueFont, 'text-anchor': r.pct > 0 ? 'end' : 'start', fill: COLOR.white }, r.pct > 0 ? '›' : '‹'));
  });
  return sv('svg', { class: 'movedbars', viewBox: '0 0 ' + M0.W + ' ' + H, width: '100%', 'aria-hidden': 'true' }, g);
}

/** Checks that changed colour with this change, each with its new light. */
function statusChanges(before, after) {
  const was = new Map(before.chk.checks.map(c => [c.id, c.status]));
  const word = { ok: 'green', warn: 'amber', fail: 'red' };
  const moved = after.chk.checks.filter(c => was.has(c.id) && was.get(c.id) !== c.status);
  return moved.length ? el('ul', { class: 'chips', 'aria-hidden': 'true' }, moved.map(c => el('li', null, light(c.status), ' ', mt(c.label + ': ' + word[was.get(c.id)] + ' → '), el('b', null, word[c.status])))) : null;
}

/** Step 2: what the change moved, at once; the full before-and-after table folded. */
function movedStep(before, after) {
  const own = decisionStatus(after, state.current);
  const st = !trialChanged() ? 'none' : own === 'fail' ? 'fail' : !after.op ? 'none' : own;
  const drawn = trialChanged() && before.op && after.op;
  return el('div', { class: 'step' }, el('h3', null, '2 · What moved'),
    el('div', { class: 'moved ' + st + (drawn ? ' drawn' : ''), role: 'status' },
      el('p', { class: drawn ? 'sr-only' : null }, mt(whatMoved(before, after))),   // the words stay for screen readers; the bars show them
      drawn ? [movedBars(before, after, state.current), statusChanges(before, after)] : null),
    trialChanged() ? el('details', { class: 'fold' }, el('summary', null, 'Every quantity, before and after'), impactTable(before, after)) : null,
    seeIt(state.current));
}

/** Rows of the before-and-after table: label, value from a result's operating point, decimals, unit. */
const IMPACT_ROWS = Object.freeze([
  ['Speed n', op => op.n, 0, 'rpm'], ['Armature current I_{A}', op => op.I_A, 2, 'A'], ['Flux per pole Φ', op => op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb, 'mWb'],
  ['Torque at rated output, P/ω', op => op.torque, 2, 'N·m'], ['Torque per ampere k_{T} = E_{A}/ω', op => torquePerAmp(op), DP_SHOWN.kT, 'N·m/A'], ['Commutation voltage e_{r}', op => op.e_r, DP.V, 'V'], ['Efficiency η', op => op.eta * PER_CENT, 1, '%'],
  ['Losses: armature copper', op => op.losses.P_cu, 1, 'W'], ['brush contact', op => op.losses.P_contact, 1, 'W'], ['field copper', op => op.losses.P_field, 1, 'W'],
  ['core (hysteresis and eddy)', op => op.losses.P_core, 1, 'W'], ['friction: bearings and brushes', op => op.losses.P_bearing + op.losses.P_brushFric, 1, 'W'],
  ['windage: rotor and fan', op => op.losses.P_rotor + op.losses.P_fan, 1, 'W'], ['stray load', op => op.losses.P_stray, 1, 'W'], ['total losses, P_{in} − P_{out}', op => op.P_in - op.P_out, 1, 'W']
]);

const IMPACT_UNIT = 3;                 // column of IMPACT_ROWS that holds the unit

/** Before-and-after table: what the change did, at rated output; losses split as the course lists them; '–' where a design does not run. */
function impactTable(before, after) {
  if (!after.op && !before.op) return null;
  const v = (op, row) => op ? fx(row[1](op), row[2]) : '–';
  return el('table', { class: 'impact' }, el('caption', null, 'What the change did at ' + hpNow() + ' hp' + (after.op ? '' : ' (after: does not run, so no values)')), headRow(['Quantity', 'Before', 'After', 'Unit']),
    el('tbody', null, IMPACT_ROWS.map(row => el('tr', null, el('th', { scope: 'row' }, mt(row[0])), el('td', { class: 'v' }, v(before.op, row)), el('td', { class: 'v' }, v(after.op, row)), el('td', null, row[IMPACT_UNIT])))));
}

/** Where each decision is seen: tab and machine sub-view (Doug, 17 Dec 2026: accepted mapping). */
const SEE_IT = Object.freeze({ [DEC.POLES_GAP]: ['machine', 'gap'], [DEC.ROTOR]: ['machine', 'fit'], [DEC.SLOTS]: ['machine', 'run'], [DEC.LAYERS]: ['machine', 'run'],
  [DEC.LAP_WAVE]: ['machine', 'comm'], [DEC.PLEX]: ['machine', 'comm'], [DEC.TURNS]: ['machine', 'comm'], [DEC.ARM_WIRE]: ['slot', null], [DEC.BRUSHES]: ['machine', 'comm'],
  [DEC.FIELD]: ['machine', 'fit'], [DEC.FRAME]: ['machine', 'fit'], [DEC.SHAFT]: ['machine', 'shaft'], [DEC.HOUSING]: ['machine', 'end'] });
const SEE_IT_WORDS = Object.freeze({ gap: 'the field under load', fit: 'the fit and size drawing', run: 'the running motor', comm: 'the commutation close-up', shaft: 'the shaft and bearings', end: 'the housing and fasteners' });

/** "See it" button: opens the view where this decision shows. */
function seeIt(no) {
  const to = SEE_IT[no];
  if (!to) return null;
  const words = to[1] ? SEE_IT_WORDS[to[1]] : 'the slot detail';
  return el('p', null, el('button', { type: 'button', id: 'seeIt', onclick: () => {
    if (to[1]) MachineViews.show(to[1]);
    state.view = to[0]; renderView();
    const tab = document.getElementById('tab-' + to[0]); if (tab) tab.focus();
  } }, 'See it: ' + words));
}

/** Plain words for the red checks of a result and the decisions that fix them. */
function redMessage(fails) {
  return 'Red: this design cannot be built or does not run. Revisit ' + [...new Set(fails.map(c => 'decision ' + c.decision))].join(', ') + ': ' +
    fails.map(c => c.label + (c.value ? ' ' + c.value : '')).join('; ') + '.';
}

/** Status line with its light; a text message has its subscripts set (DSM-026). */
function statusBox(st, msg) { return el('div', { class: 'status ' + st, role: 'status' }, light(st), el('span', null, typeof msg === 'string' ? mt(msg) : msg)); }

const GAUGE = Object.freeze({       // px, gauge layout (viewBox units, drawn at the sidebar width, about 1:1)
  W: 330, H: 52, trackY: 24, trackH: 10, tickLabelGap: 13, tickFont: 12, valueFont: 12, valueGap: 13,
  edgeLabel: 20, edgeValue: 50, boundaryOver: 3, markerOver: 3, markerUnder: 2, markerStroke: 2.5, arrowHalf: 5, arrowTop: 9, boundaryStroke: 1.5
});
const GAUGE_PAD = 0.18;                                                  // axis margin beyond the limits and the value, share of the span
const GAUGE_FILL = Object.freeze({ ok: '#a9d8b4', warn: '#f6d98a', fail: '#eea9a3', grey: '#dde2e7', greyOk: '#c4ccd4' });

/** One check drawn as a gauge: the usual (green) band, amber or red beyond it, a marker at the value; grey when it belongs to a later decision.
 *  Each band boundary also carries a dark tick, so the bands do not rest on hue alone. */
function gaugeSvg(c, grey) {
  const G0 = GAUGE, g = c.gauge, ok = g.ok, red = g.red;
  const ends = [ok[0], ok[1], red && red[0], red && red[1], g.x].filter(v => v !== null && v !== undefined && Number.isFinite(v));
  let lo = Math.min(...ends), hi = Math.max(...ends);
  const fromZero = ok[0] === null && lo >= 0;                            // only an upper limit: the axis starts at zero
  if (fromZero) lo = 0;
  const span = (hi - lo) || Math.abs(hi) || 1;
  if (!fromZero) lo -= GAUGE_PAD * span;
  hi += GAUGE_PAD * span;
  const px = v => (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * G0.W;
  const hard = red && red[0] === ok[0] && red[1] === ok[1];               // physical: outside the allowed band blocks
  const out = [sv('rect', { x: 0, y: G0.trackY, width: G0.W, height: G0.trackH, fill: grey ? GAUGE_FILL.grey : hard ? GAUGE_FILL.fail : GAUGE_FILL.warn })];
  if (red && !hard && !grey) {
    if (red[0] !== null) out.push(sv('rect', { x: 0, y: G0.trackY, width: px(red[0]), height: G0.trackH, fill: GAUGE_FILL.fail }));
    if (red[1] !== null) out.push(sv('rect', { x: px(red[1]), y: G0.trackY, width: G0.W - px(red[1]), height: G0.trackH, fill: GAUGE_FILL.fail }));
  }
  const a = ok[0] === null ? lo : ok[0], b = ok[1] === null ? hi : ok[1];
  out.push(sv('rect', { x: px(a), y: G0.trackY, width: Math.max(0, px(b) - px(a)), height: G0.trackH, fill: grey ? GAUGE_FILL.greyOk : GAUGE_FILL.ok }));
  for (const t of [ok[0], ok[1], red && !hard ? red[0] : null, red && !hard ? red[1] : null]) {
    if (t === null || t === undefined) continue;
    const x = px(t), anchor = x < G0.edgeLabel ? 'start' : x > G0.W - G0.edgeLabel ? 'end' : 'middle';
    out.push(sv('line', { x1: x, y1: G0.trackY - G0.boundaryOver, x2: x, y2: G0.trackY + G0.trackH + G0.boundaryOver, stroke: COLOR.muted, 'stroke-width': G0.boundaryStroke }),
      svText({ x, y: G0.trackY + G0.trackH + G0.tickLabelGap, 'font-size': G0.tickFont, 'text-anchor': anchor, fill: COLOR.muted }, fx(t, g.dp)));
  }
  const xm = px(g.x), anchor = xm < G0.edgeValue ? 'start' : xm > G0.W - G0.edgeValue ? 'end' : 'middle';
  const yTip = G0.trackY - G0.markerOver, yTop = G0.trackY - G0.arrowTop;
  out.push(sv('line', { x1: xm, y1: yTip, x2: xm, y2: G0.trackY + G0.trackH + G0.markerUnder, stroke: COLOR.ink, 'stroke-width': G0.markerStroke }),
    sv('path', { d: 'M' + (xm - G0.arrowHalf) + ' ' + yTop + ' L' + (xm + G0.arrowHalf) + ' ' + yTop + ' L' + xm + ' ' + yTip + ' Z', fill: COLOR.ink }),
    svText({ x: anchor === 'start' ? Math.max(0, xm - G0.arrowHalf) : anchor === 'end' ? Math.min(G0.W, xm + G0.arrowHalf) : xm, y: G0.trackY - G0.valueGap,
      'font-size': G0.valueFont, 'font-weight': 'bold', 'text-anchor': anchor }, fx(g.x, g.dp) + (g.unit ? ' ' + g.unit : '')));
  return sv('svg', { class: 'gauge' + (grey ? ' grey' : ''), viewBox: '0 0 ' + G0.W + ' ' + G0.H, width: '100%', role: 'img',
    'aria-label': c.label + ': ' + fx(g.x, g.dp) + (g.unit ? ' ' + g.unit : '') + ', ' + (c.limit || '') + ' (' + statusWord(c.status) + ')' }, out);
}

/** A check as a row: light, label (and its decision when not this one), then its gauge, or its value in words when it has no gauge. */
function checkRow(c, opts) {
  const o = opts || {}, grey = !!o.grey;
  const tag = o.showDecision ? decision(c.decision).title + ' (decision ' + c.decision + '): ' : '';
  return el('div', { class: 'chk' + (grey ? ' grey' : '') },
    el('div', { class: 'chkhead' }, light(grey ? 'none' : c.status), ' ', mt(tag + c.label)),
    c.gauge ? gaugeSvg(c, grey) : el('div', { class: 'chkval' }, mt(c.value || (c.status === 'ok' ? 'passes' : statusWord(c.status)))));
}

/** The checks shown under a decision: its own, and any check of an earlier decision that is not green (bar pitch: one gauge for both checks). */
function decisionChecks(r, no) {
  return judgedChecks(r, no).filter(c => (c.decision === no || c.status !== 'ok') && c.id !== 'barPitchReject');
}

/** Still-to-settle note: checks owned by later decisions that are not green, drawn grey; they do not hold up this decision. */
function laterNote(r, no) {
  const later = laterChecks(r, no).filter(c => c.id !== 'barPitchReject').sort((a, b) => a.decision - b.decision);
  if (!later.length) return null;
  return el('div', { class: 'status none later', role: 'status' }, el('p', { class: 'laterhead' }, light('none'), ' Still to settle in later decisions (they do not hold up this one):'),
    later.map(c => checkRow(c, { grey: true, showDecision: true })));   // title first, so 'decision 8 (turns per coil)' is not read as '8 turns'
}

/** Step 3: lock or revise. The decision is judged on its own checks and those of earlier decisions. */
function lockStep(r) {
  const own = judgedChecks(r, state.current);
  const fails = own.filter(c => c.status === 'fail');
  const warns = own.filter(c => c.status === 'warn');
  const st = worstStatus(own);
  const msg = st === 'fail' ? redMessage(fails)
    : st === 'warn' ? 'Amber: you may lock; ' + amberKindWords(warns) + ' (amber on the gauges); ' + amberCostWords() + '.'
      : 'Green: every check of this and the earlier decisions passes.';
  const shown = decisionChecks(r, state.current);
  return el('div', { class: 'step' }, el('h3', null, '3 · Check, then lock or revise'),
    shown.length ? el('div', { class: 'checks' }, shown.map(c => checkRow(c, { showDecision: c.decision !== state.current }))) : null,
    statusBox(st, msg), laterNote(r, state.current),
    el('div', { class: 'row' },
      el('button', { type: 'button', class: 'primary', disabled: st === 'fail', 'aria-describedby': st === 'fail' ? 'lockWhy' : null, onclick: lockDecision },
        st === 'warn' ? 'Lock with warning and go on' : 'Lock and go on'),
      el('button', { type: 'button', onclick: () => { state.trial = Object.assign({}, state.committed); setTrial({}); } }, 'Revise: undo this change'),
      el('button', { type: 'button', disabled: !state.history.length, onclick: undoLock }, 'Undo last lock')),
    st === 'fail' ? el('p', { class: 'note', id: 'lockWhy' }, 'Lock is off while a check of this or an earlier decision is red.') : null,
    st === 'fail' && trialChanged() ? el('div', { class: 'row' },
      [...new Set(fails.map(c => c.decision))].filter(n => n !== state.current && OPEN_DECISIONS.includes(n))
        .map(n => el('button', { type: 'button', onclick: () => keepAndGo(n) }, 'Keep this change and go to decision ' + n)),
      el('button', { type: 'button', onclick: () => keepAndGo(state.current) }, 'Keep this change and fix it in another decision')) : null,
    st === 'fail' && trialChanged() ? el('p', { class: 'note' }, 'A kept change stays unlocked (red) until the design is fixed; then come back and lock this decision. Pick any decision in the path.') : null,
    state.historyDropped ? el('p', { class: 'note' }, 'Undo keeps the last ' + LOG_MAX + ' locks; older ones were dropped.') : null);
}

/** Decision 1: the rating; the answer (the rotor size) first, the targets and the output equation with values folded (Doug, 20 Dec 2026). Later checks are not judged here. */
function decisionOne() {
  const r = evaluate(state.trial);
  const d = r.d, hp = state.trial.hp, cat = catalogRating(d);
  const T_rated = d.P_rated_W / (RATED_SPEED_TARGET_RPM * RPM_TO_RAD_S);
  const D2L = d.D * d.D * d.L;
  const red = decisionStatus(r, DEC.RATING) === 'fail';                  // decision 1 owns no check: later ones are settled later
  const changing = hp !== state.committed.hp;
  const hpNote = h => h === REFERENCE_HP ? ' (reference motor)' : RATINGS_HP.includes(h) ? '' : ' (not offered: no ' + fx(d.V_T, 0) + ' V catalog current found)';
  const hps = RATING_HP_LIST.map(h => ({ value: h, label: h + ' hp' + hpNote(h), disabled: !RATINGS_HP.includes(h) }));
  const vt = RATING_V_LIST.map(v => ({ value: v, label: v + ' V' + (v === d.V_T ? '' : ' (not offered: the catalog motors and the reference are ' + fx(d.V_T, 0) + ' V)'), disabled: v !== d.V_T }));
  const answer = el('div', { class: 'answer1', role: 'status' },
    el('p', { class: 'big' }, 'Rotor about ' + fx(d.D * M_TO_MM, 0) + ' mm × ' + fx(d.L * M_TO_MM, 0) + ' mm (diameter × length) for ' + hp + ' hp' + (r.op ? ', running at ' + fx(r.op.n, 0) + ' rpm.' : '.')),
    el('div', { class: 'eq' }, mt('D² L = P_{a} / (π² B_{av} (ac) n/60)')),
    el('p', { class: 'note' }, 'More output needs a bigger rotor. How the size is found: ',
      el('button', { type: 'button', class: 'linkish', onclick: () => togglePage('tut', true) }, 'open the Design guide'), '.'));
  return [
    el('div', { class: 'step' }, el('h3', null, '1 · Choose'),
      radios('hp', 'Motor size (shaft output)', hps, hp, h => { state.trial = startingPoint(h); setTrial({}); }),
      radios('vt', 'Terminal voltage V_T', vt, d.V_T, () => {})),
    el('div', { class: 'step' }, el('h3', null, '2 · The answer'), answer),
    el('div', { class: 'step' }, el('h3', null, '3 · Lock'),
      changing && state.locked.size > 1 ? statusBox('warn', 'Locking a new rating replaces your design with its starting design and unlocks the other decisions. Undo last lock brings your design back.') : null,
      red ? statusBox('fail', redMessage(judgedChecks(r, DEC.RATING).filter(c => c.status === 'fail'))) : null,
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', disabled: red, 'aria-describedby': red ? 'lockWhy1' : null, onclick: lockDecision }, 'Lock and go on'),
        el('button', { type: 'button', disabled: !state.history.length, onclick: undoLock }, 'Undo last lock')),
      red ? el('p', { class: 'note', id: 'lockWhy1' }, 'Lock is off while a check of this decision is red. Fix it in the decision named above.') : null),
    el('details', { class: 'step fold' }, el('summary', null, 'Targets, the catalog motor and the output equation with values'),
      el('p', { class: 'note' }, mt('Offered: ' + RATINGS_HP[0] + ' to ' + RATINGS_HP[RATINGS_HP.length - 1] + ' hp at ' + fx(d.V_T, 0) + ' V; base speed ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm. ' +
        RATING_HP_LIST.filter(h => !RATINGS_HP.includes(h)).join(' and ') + ' hp are named but not offered: no ' + fx(d.V_T, 0) + ' V catalog current was found (data gap). ' +
        'A rating loads its starting design: the ' + REFERENCE_HP + ' hp reference motor scaled to the rating (every size × k, where k³ is the D²L the output equation of Still and Siskind (1954) gives for the rating against ' + REFERENCE_HP + ' hp, with the gap flux density rising with output) and tuned with this model. Every later decision starts from it and its ranges scale with it (data page).')),
      el('h4', null, 'Targets'),
      kvList([['Rated output', hp + ' hp = ' + fx(d.P_rated_W, 0) + ' W'],
        ['Rated torque at ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm', fx(T_rated, DP_SHOWN.torque) + ' N·m'],
        ['Armature current I_{A}, this design', r.op ? fx(r.op.I_A, DP_SHOWN.current) + ' A (line current ' + fx(r.op.I_L, DP_SHOWN.current) + ' A)' : 'does not run'],
        ['Catalog motor, ' + hp + ' hp ' + fx(d.V_T, 0) + ' V (Baldor ' + cat.cat + ')', 'I_{A} ' + fx(cat.I_A, 1) + ' A; frame ' + cat.frame + ' (shaft height ' + fx(cat.frameHeight_in, 2) + ' in); shaft ' + cat.shaft_in + ' in; bearings ' + cat.bearings],
        hp === REFERENCE_HP ? ['Catalog line currents in the brief', CATALOG_I_L.map(c => c.who + ' ' + fx(c.amps, 1) + ' A').join(', ')] : null,
        ['Rotor size D²L, this design', fx(D2L * D2L_SCALE, DP_SHOWN.D2L) + ' ×10⁻³ m³']].filter(Boolean)),
      el('p', { class: 'note' }, 'The catalog motor has commutating poles and is rated on rectified (NEMA Type C) supply; this tool models a motor without them on smooth DC. Compare with it; it is not a target (research rev1).'),
      r.op ? [el('h4', null, 'Output equation with this design\u2019s values'),
        el('div', { class: 'eq' }, mt('P_{a} = π² B_{av} (ac) D² L n/60 = π² × ' + fx(r.chk.extra.Bav, DP_SHOWN.B) + ' T × ' + fx(r.chk.extra.ac, 0) + ' A/m × ' + fx(D2L * D2L_SCALE, DP_SHOWN.D2L) + '×10⁻³ m³ × ' +
          fx(r.op.n, 0) + '/60 = ' + fx(Math.PI * Math.PI * r.chk.extra.Bav * r.chk.extra.ac * D2L * r.op.n / SECONDS_PER_MINUTE, 0) + ' W')),
        el('div', { class: 'eq' }, mt('E_{A} I_{A} = ' + fx(r.op.E_A, 1) + ' V × ' + fx(r.op.I_A, DP_SHOWN.current) + ' A = ' + fx(r.op.E_A * r.op.I_A, 0) + ' W'))] : null)
  ];
}

// ── END DECISION FEEDBACK ────────────────────────────────────────────────────────────────────────

// ── RESULTS STRIP ────────────────────────────────────────────────────────────────────────────────

/** Key results of the design on screen, with the reference motor beside each. */
function renderResults() {
  const r = shown(), ref = evaluate(startingPoint(r.ch.hp)), refWord = r.ch.hp === REFERENCE_HP ? 'reference' : 'start';
  const op = r.op, ro = ref.op;
  const ins = INSULATION_CLASSES[r.d.insulationClass];
  /** One result tile: label, this design's value and the reference (or starting) value, or a dash when there is none. */
  const item = (lbl, f, unit) => el('div', { class: 'item' },
    el('div', { class: 'lbl' }, mt(lbl)),
    el('div', { class: 'val' }, op ? f(op, r) + ' ' + unit : '—'),
    el('div', { class: 'ref' }, refWord + ' ' + (ro ? f(ro, ref) + ' ' + unit : '—')));
  const title = trialChanged() ? 'Results at ' + r.ch.hp + ' hp: your trial (not locked)' : 'Results at ' + r.ch.hp + ' hp: your locked design';
  const flags = op ? op.flags : [];
  fill(document.getElementById('results'), el('h2', null, title),
    op ? null : el('p', { class: 'status fail' }, 'This design does not run at ' + r.ch.hp + ' hp: ' + (r.err || 'not solved') + '.'),
    el('div', { class: 'grid' },
      item('Speed n (target ' + fx(RATED_SPEED_TARGET_RPM, 0) + ')', o => fx(o.n, 0), 'rpm'),
      item('Line current I_{L}', o => fx(o.I_L, DP_SHOWN.current), 'A'),
      item('Efficiency', o => fx(o.eta * PER_CENT, 1), '%'),
      item('E_{A}', o => fx(o.E_A, 1), 'V'),
      item('Flux per pole Φ', o => fx(o.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb), 'mWb'),
      item('I_{F}', o => fx(o.I_F, DP_SHOWN.fieldCurrent), 'A'),
      item('R_{A} at ' + T_RATED_WINDING_C + ' °C', o => fx(o.R_A, DP_SHOWN.ohm), 'Ω'),
      item('R_{F} at ' + T_RATED_WINDING_C + ' °C', o => fx(o.R_F, 0), 'Ω'),
      item('Torque', o => fx(o.torque, DP_SHOWN.torque), 'N·m'),
      item('Torque per ampere k_{T}', o => fx(torquePerAmp(o), DP_SHOWN.kT), 'N·m/A'),
      item('Commutation e_{r}', o => fx(o.e_r, DP.V), 'V'),
      item('Armature rise (limit ' + ins.riseC + ')', o => fx(o.dT_A, 0), '°C'),
      item('Field-coil rise (limit ' + ins.riseC + ')', o => fx(o.dT_F, 0), '°C'),
      item('Estimated weight', o => fx(o.masses.total, 1), 'kg'),
      item('Volts per bar', (o, x) => fx(voltsPerBar(x.d, x.w, x.d.V_T), DP.vpb), 'V')),
    el('p', { class: 'caption' }, 'Class ' + r.d.insulationClass + ' insulation: rise by resistance at most ' + ins.riseC + ' °C over a ' + AMBIENT_C + ' °C ambient; with ' + HOT_SPOT_ADD_C +
      ' °C added for the hot spot, the winding stays at or below ' + ins.totalC + ' °C.'),
    flags.length ? el('div', { class: 'status warn', role: 'status' }, light('warn'), el('span', null, flags.map(flagText).join(' '))) : null);
}
// ── END RESULTS STRIP ────────────────────────────────────────────────────────────────────────────

// ── CHECKS TABLE ─────────────────────────────────────────────────────────────────────────────────

/** Why each reference-motor amber is there, only as the design reference gives it (PPR-DSM-014) [Brief §Reference motor, §Design limits]. */
const REFERENCE_AMBER_REASON = {
  barPitchWarn: 'left as a deliberate warning for students to improve',
  ac: 'the reference is larger and heavier than it needs to be, and the lower bound sits above Still\'s value for 10 kW'
};
const REFERENCE_AMBER_OTHER = 'outside the usual range; the design reference gives no reason'; // every other amber (field current density, slot depth / width)

/** True for a model-validity flag: amber because the state is outside the tool's model, not outside usual practice (PPR-DSM-038). */
function isModelFlag(c) { return /^model validity/.test(c.source); }

/** Which kind of amber a check is (PPR-DSM-042): 'model' (outside the tool's model), 'course' (under a course minimum) or 'usual' (outside a usual range). */
function amberKind(c) { return isModelFlag(c) ? 'model' : /^course choice/.test(c.source) ? 'course' : 'usual'; }

/** Amber checks counted by kind, in words: "2 values are outside the usual range; 1 is a model-validity flag (…)" (PPR-DSM-042). */
function amberKindWords(warns) {
  const n = k => warns.filter(c => amberKind(c) === k).length;
  const verb = k => n(k) > 1 ? ' are' : ' is';
  const parts = [];
  if (n('usual')) parts.push(n('usual') + ' value' + (n('usual') > 1 ? 's' : '') + verb('usual') + ' outside the usual range');
  if (n('course')) parts.push(n('course') + verb('course') + ' under a course minimum (a course choice, not from a source)');
  if (n('model')) parts.push(n('model') + verb('model') + ' a model-validity flag (outside the tool\u2019s model, so speed and flux are rough)');
  return parts.join('; ');
}

/** Words for what an amber check costs in the trial score (Doug, 21 Dec 2026; value a course choice). */
function amberCostWords() { return 'each amber check takes ' + AMBER_CHECK_POINTS + ' points off the trial score (a course choice, confirmed 22 Dec 2026)'; }

/** Plain-words source of a check (no textbook names on screen). */
function sourceWord(c) {
  const gate = c.kind === 'physical' ? '; a gate in the score' : '';
  if (isModelFlag(c)) return 'model validity: outside the tool\u2019s model, so speed and flux are rough';   // PPR-DSM-038
  if (/starting value/.test(c.source)) return 'starting value (placeholder)' + gate;
  if (/^course choice/.test(c.source)) return 'course choice, not from a source' + gate;              // PPR-DSM-034
  if (/course choice/.test(c.source)) return (c.kind === 'physical' ? 'must pass' : 'usual design range') + ', partly a course choice' + gate;
  return (c.kind === 'physical' ? 'must pass' : 'usual design range') + gate;
}

/** One line on why the reference motor itself has amber checks (ruling 17 Dec 2026, J3), built from its own checks. */
function referenceNote() {
  if (hpNow() !== REFERENCE_HP) return null;
  const warns = evaluate(REFERENCE_CHOICE).chk.checks.filter(c => c.status === 'warn');
  if (!warns.length) return null;
  // One sentence, then one list item per amber, so each reason reads on its own line (VIS-DSM-016).
  return el('div', { class: 'note' },
    el('p', null, 'The reference motor is itself outside ' + warns.length + ' usual range' + (warns.length > 1 ? 's' : '') + '. Amber is allowed; ' + amberCostWords() + '.'),
    el('ul', null, warns.map(c => el('li', null, mt(c.label + ' ' + c.value), ' — ' + (REFERENCE_AMBER_REASON[c.id] || REFERENCE_AMBER_OTHER)))));
}

/** The live checks table, worst first. */
function renderChecks() {
  const r = shown();
  const order = { fail: 0, warn: 1, ok: 2 };
  const rows = r.chk.checks.slice().sort((a, b) => order[a.status] - order[b.status] || a.decision - b.decision);
  const counts = ['fail', 'warn', 'ok'].map(s => rows.filter(c => c.status === s).length);
  fill(document.getElementById('checks'), el('h2', null, 'Limit checks'),
    el('p', { class: 'note' }, counts[0] + ' block (red), ' + counts[1] + ' amber' + (counts[1] ? ' (' + amberKindWords(rows.filter(c => c.status === 'warn')) + ')' : '') + ', ' + counts[2] + ' OK (green). Red means it cannot be built or does not run, and every red check is a gate in the score; amber is allowed with the reason shown, and ' + amberCostWords() + '.'),
    referenceNote(),
    el('table', null, headRow(['Status', 'Check', 'Value', 'Limit', 'Decision', 'Kind']),
      el('tbody', null, rows.map(c => el('tr', { class: c.status },
        el('td', null, light(c.status), ' ', statusWord(c.status)),
        el('td', null, mt(c.label)), el('td', { class: 'v' }, mt(c.value)), el('td', null, mt(c.limit)),
        el('td', null, c.decision + ' ' + decision(c.decision).title), el('td', null, sourceWord(c)))))));
}
// ── END CHECKS TABLE ─────────────────────────────────────────────────────────────────────────────

// ── VIEW: CROSS SECTION ──────────────────────────────────────────────────────────────────────────

/** Tabs and the selected view; focus stays on the control that was used. */
function renderView() {
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', String(b.dataset.view === state.view));
  const body = document.getElementById('viewBody');
  body.setAttribute('aria-labelledby', 'tab-' + state.view);
  const act = document.activeElement;
  const fid = act && act !== body && body.contains(act) && act.id ? act.id : null;
  if (state.view !== 'winding') stopWinding();
  if (state.view !== 'machine') { MachineViews.stop(); if (!Intro.shown()) Stage3D.attach(null); }
  const r = shown();
  const f = { machine: viewMachine, section: viewSection, slot: viewSlot, winding: viewWinding, bh: viewBH, bench: viewBench, flow: viewFlow, tests: viewTests, lessons: viewLessons, homework: viewHomework }[state.view];
  pendingFigs.length = 0;
  fill(body, f(r));
  drawFigures();
  state.viewWidth = body.clientWidth;
  if (fid) { const e = document.getElementById(fid); if (e) e.focus(); }
}

/** Colour for a flux density on the light scale (pale to dark blue). */
function bColor(B) {
  const t = Math.min(Math.abs(B) / B_COLOR_MAX_T, 1);
  const half = B_COLOR_HALF;
  const k = t < half ? 0 : 1, u = t < half ? t / half : (t - half) / half;
  const c = B_COLOR_STOPS[k].map((v, i) => Math.round(v + (B_COLOR_STOPS[k + 1][i] - v) * u));
  return 'rgb(' + c.join(',') + ')';
}

/** Point at radius r, angle a (rad) clockwise from up. */
function pt(r, a) { return [r * Math.sin(a), -r * Math.cos(a)]; }

/** Annular sector path, angles clockwise from up. */
function sectorPath(r1, r2, a0, a1) {
  const [x1, y1] = pt(r2, a0), [x2, y2] = pt(r2, a1), [x3, y3] = pt(r1, a1), [x4, y4] = pt(r1, a0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return 'M' + x1 + ' ' + y1 + ' A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + x2 + ' ' + y2 + ' L' + x3 + ' ' + y3 + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + x4 + ' ' + y4 + ' Z';
}

/** Part descriptions for the cross section readout. */
function partInfo(r) {
  const d = r.d, gm = r.gm, fc = r.fc, m = r.op ? r.op.mag : null, fit = r.chk.fit;
  const B = v => m ? fx(v, DP.T) + ' T' : '—';
  return {
    frame: { name: 'Frame', rows: [['Outside diameter D_{o}', mmIn(gm.D_o)], ['Thickness t_{y}', mmIn(d.t_y)], ['Length', mmIn(d.L_fr)], ['Material', BH_CURVES[d.frameSteel].label], ['Flux density B_{y}', B(m && m.B_y)]] },
    pole: { name: 'Pole', rows: [['Body width w_{p}', mmIn(d.w_p)], ['Total height h_{p}', mmIn(d.h_p)], ['Shoe thickness', mmIn(d.t_shoe)], ['Pole arc ψτ', mmIn(d.psi * gm.tau)], ['Steel', 'M-19 laminations'], ['Body flux density B_{p}', B(m && m.B_p)]] },
    coil: { name: 'Field coil', rows: [['Turns per pole N_{F}', fx(d.N_F, 0)], ['Wire', awgWords(r.ch.fieldAWG, AWG_AREA_DP.field)], ['Coil height h_{f}', mmIn(d.h_f)], ['Coil depth d_{f}', mmIn(fc.d_f)],
      ['Spare to frame bore', Number.isFinite(fit.spare) ? mmIn(fit.spare) : 'coil wider than the frame'], ['Half-width x vs neighbour limit', mmIn(fit.x) + ' vs ' + mmIn(fit.neighbourLimit)]] },
    gap: { name: 'Air gap', rows: [['Gap g', mmIn(d.g, DP_SHOWN.mmHundredth)], ['Carter factor k_{c}', fx(gm.k_c, DP_SHOWN.factor)], ['Gap flux density B_{g}', B(m && m.B_g)]] },
    teeth: { name: 'Teeth and slots', rows: [['Slots S', String(d.S)], ['Slot width w_{s}', mmIn(d.w_s)], ['Slot depth d_{s}', mmIn(d.d_s)], ['Tooth width w_{t} (two thirds down the slot)', mmIn(gm.w_t)], ['Tooth flux density B_{t}', B(m && m.B_t)]] },
    core: { name: 'Armature core', rows: [['Diameter D', mmIn(d.D)], ['Core length L', mmIn(d.L)], ['Core depth h_{c}', mmIn(gm.h_c)], ['Core flux density B_{c}', B(m && m.B_c)]] },
    shaft: { name: 'Shaft', rows: [['Bore in the core', mmIn(d.D_bore)], ['Shaft mean diameter', mmIn(d.d_shaft)], ['Shaft length', mmIn(d.L_shaft)]] }
  };
}

/** Readout box for a part. */
function readout(info) {
  return el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, info.name), kvList(info.rows));
}

/** Transverse section drawn to scale at width wpx; opts.hot marks failed parts, opts.compact gives a small unlabelled drawing (opts.px wide across the frame, default FIG.compactPx). */
function sectionSvg(r, wpx, opts) {
  const compact = !!(opts && opts.compact);
  const hot = (opts && opts.hot) || new Set();
  const d = r.d, gm = r.gm, fc = r.fc, m = r.op ? r.op.mag : null;
  const k = M_TO_MM;                                                    // drawing units: mm
  const Ro = gm.D_o / 2 * k, Rfi = Ro - d.t_y * k, Ra = d.D / 2 * k, Rs = (d.D / 2 - d.d_s) * k, Rb = d.D_bore / 2 * k;
  const r1 = Ra + d.g * k, r2 = r1 + d.t_shoe * k, base = r2;
  const wp = d.w_p * k / 2, df = fc.d_f * k, hf = d.h_f * k, half = d.psi * Math.PI / d.P;
  const room = compact ? ((opts && opts.px) || FIG.compactPx) : Math.min(wpx - 2 * FIG.pad - labelColFor(['Teeth and slots']) - FIG.labelGap, FIG.sectionMaxPx);
  const s = room / (2 * Ro);                                            // px per mm
  const top = compact ? FIG.pad : FIG.pad + FONT.label + FIG.dimGap;
  const cx = FIG.pad + Ro * s, cy = top + Ro * s;
  const P = (x, y) => [cx + x * s, cy + y * s];                          // drawing mm to px
  const sel = state.selPart;
  const nss = { 'vector-effect': 'non-scaling-stroke' };
  const col = (B, plain) => state.colorByB && m && !compact ? bColor(B) : plain;
  const pick = part => compact ? {} : { onclick: () => { state.selPart = part; renderView(); }, class: 'part', 'data-part': part };
  const outline = part => Object.assign({}, nss, sel === part && !compact ? { stroke: COLOR.accent, 'stroke-width': FIG.selStroke } : { stroke: COLOR.outline, 'stroke-width': FIG.stroke });
  const g = sv('g', { transform: 'translate(' + cx + ' ' + cy + ') scale(' + s + ')' });
  g.append(sv('circle', Object.assign({ r: Ra, fill: col(m && m.B_t, COLOR.teeth) }, outline('teeth'), pick('teeth'))));
  g.append(sv('circle', Object.assign({ r: Rs, fill: col(m && m.B_c, COLOR.core) }, outline('core'), pick('core'))));
  for (let i = 0; i < d.S; i++) {
    g.append(sv('rect', Object.assign({ x: -d.w_s * k / 2, y: -Ra, width: d.w_s * k, height: d.d_s * k, fill: hot.has('armature') ? COLOR.hot : COLOR.copper,
      transform: 'rotate(' + (DEG_PER_TURN * i / d.S) + ')', stroke: COLOR.copperEdge, 'stroke-width': FIG.thinStroke }, nss, pick('teeth'))));
  }
  g.append(sv('circle', Object.assign({ r: Rb, fill: COLOR.shaft }, outline('shaft'), pick('shaft'))));
  if (hot.has('rotor')) g.append(sv('circle', Object.assign({ r: Ra + FIG.hotRing / s, fill: 'none', stroke: COLOR.hot, 'stroke-width': FIG.hotStroke, 'stroke-dasharray': FIG.hotDash }, nss)));
  g.append(sv('circle', Object.assign({ r: (Ra + r1) / 2, fill: 'none', 'stroke-opacity': sel === 'gap' && !compact ? 1 : 0, stroke: COLOR.accent, 'stroke-width': FIG.selStroke }, nss, pick('gap'))));
  for (let p = 0; p < d.P; p++) {
    const pg = sv('g', { transform: 'rotate(' + DEG_PER_TURN * p / d.P + ')' });
    pg.append(sv('rect', Object.assign({ x: -wp, y: -Rfi, width: 2 * wp, height: Rfi - base, fill: col(m && m.B_p, COLOR.pole) }, outline('pole'), pick('pole'))));
    pg.append(sv('path', Object.assign({ d: sectorPath(r1, r2 + FIG.slotRowsGap, -half, half), fill: col(m && m.B_p, COLOR.pole) }, outline('pole'), pick('pole'))));
    const rg = (Ra + r1) / 2, [gx0, gy0] = pt(rg, -half), [gx1, gy1] = pt(rg, half);        // air gap under the pole face, marked at least GAP_MARK_PX wide
    pg.append(sv('path', Object.assign({ d: 'M' + gx0 + ' ' + gy0 + ' A' + rg + ' ' + rg + ' 0 0 1 ' + gx1 + ' ' + gy1, fill: 'none', stroke: COLOR.gap, 'stroke-width': Math.max(d.g * k * s, GAP_MARK_PX) }, nss, pick('gap'))));
    g.append(pg);
  }
  g.append(sv('path', Object.assign({ d: 'M' + Ro + ' 0 A' + Ro + ' ' + Ro + ' 0 1 1 ' + (-Ro) + ' 0 A' + Ro + ' ' + Ro + ' 0 1 1 ' + Ro + ' 0 Z M' + Rfi + ' 0 A' + Rfi + ' ' + Rfi + ' 0 1 0 ' + (-Rfi) + ' 0 A' + Rfi + ' ' + Rfi + ' 0 1 0 ' + Rfi + ' 0 Z',
    'fill-rule': 'evenodd', fill: col(m && m.B_y, COLOR.frame) }, outline('frame'), pick('frame'))));
  const bad = !(r.chk.fit.spare >= 0) || !r.chk.fit.neighboursClear;     // field coils drawn over the frame, so a coil that does not fit is seen crossing it
  for (let p = 0; p < d.P; p++) {
    const pg = sv('g', { transform: 'rotate(' + DEG_PER_TURN * p / d.P + ')' });
    for (const sgn of [-1, 1]) {
      pg.append(sv('rect', Object.assign({ x: sgn > 0 ? wp : -wp - df, y: -(base + hf), width: df, height: hf, fill: hot.has('field') ? COLOR.hot : COLOR.copper },
        bad || hot.has('field') ? Object.assign({ stroke: COLOR.fail, 'stroke-width': FIG.hotStroke }, nss) : outline('coil'), pick('coil'))));
    }
    g.append(pg);
  }
  const H = compact ? cy + Ro * s + FIG.pad : cy + Ro * s + FIG.dimGap * 2 + FONT.label + FIG.pad;
  const W = compact ? 2 * cx : wpx;
  const svg = pxSvg(W, H, 'Transverse section through the poles, to scale. Frame outside diameter ' + mmIn(gm.D_o, 0), g);
  if (compact) return svg;
  const lx = cx + Ro * s + FIG.labelGap;
    leaderLabels(svg, [['Frame', pt((Ro + Rfi) / 2, SECTION_LABEL_ANGLE.frame)], ['Pole', [0, -(base + Rfi) / 2]], ['Field coil', [wp + df / 2, -(base + hf / 2)]],
    ['Air gap', pt(r1 - d.g * k / 2, SECTION_LABEL_ANGLE.gap)], ['Teeth and slots', pt((Ra + Rs) / 2, SECTION_LABEL_ANGLE.teeth)], ['Armature core', pt((Rs + Rb) / 2, SECTION_LABEL_ANGLE.core)], ['Shaft', [Rb / 2, -Rb / 2]]]
    .map(([text, [x, y]]) => { const [px, py] = P(x, y); return { text, x: px, y: py }; }), lx, top, cy + Ro * s);
  const yb = cy + Ro * s + FIG.dimGap;
  svg.append(sv('line', { x1: FIG.pad, y1: yb, x2: FIG.pad + FIG.scaleBarMm * s, y2: yb, stroke: COLOR.ink, 'stroke-width': FIG.selStroke }));
  svg.append(sv('text', { x: FIG.pad, y: yb + FIG.dimGap + FONT.label, 'font-size': FONT.label }, FIG.scaleBarMm + ' mm (' + fx(FIG.scaleBarMm / MM_PER_IN, DP_SHOWN.inAlone) + ' in)'));
  svg.append(sv('text', { x: FIG.pad, y: FIG.pad + FONT.label, 'font-size': FONT.label }, 'Frame outside diameter ' + mmIn(gm.D_o, 0)));
  return svg;
}

const FIT_IDS = ['coilFit', 'coilNeighbour', 'coilAxial', 'coreDepth', 'shaftBore', 'bearingShoulder', 'bearingSpanFit', 'brushOnComm', 'commUnderCoils', 'commBore']; // the fit checks
const FIT_PART_IDS = ['commWall'];      // a part's own size judged by its own check (amber): shown with the fit, never counted as a margin (PPR-DSM-033)
const FIT_NEAR_M = 0.002;               // m: a fit check with less than this (2 mm) to its limit is listed as close to its limit
const FIT_NAMES = Object.freeze({        // short words for the fit verdict, by check
  coilFit: 'the field coil hits the frame bore', coilNeighbour: 'neighbouring field coils touch', coilAxial: 'the field coil is longer than the frame',
  coreDepth: 'no core is left under the slots', shaftBore: 'the shaft is wider than the core bore', bearingShoulder: 'the bearing bore leaves no shoulder on the shaft',
  bearingSpanFit: 'the bearings hit the end windings or commutator', brushOnComm: 'the brush is longer than the commutator',
  commUnderCoils: 'the commutator is wider than the slot bottom, so it cannot pass under the coil ends', commBore: 'the commutator is not larger than its hub bore'
});
const FIT_MEASURED = Object.freeze({     // the way each fit margin is measured (PPR-DSM-039)
  coilFit: 'on the radius', coilNeighbour: 'to the line midway between poles, so half the gap', coilAxial: 'along the axis, both ends together',
  bearingSpanFit: 'along the axis, both ends together', brushOnComm: 'along the axis, both ends together', commUnderCoils: 'on the radius',
  shaftBore: 'on the diameter', bearingShoulder: 'on the diameter', coreDepth: 'on the radius'
});
const FIT_CLOSE_PARTS = Object.freeze({   // the parts between which each fit margin lies
  coilFit: 'field coil to frame bore', coilNeighbour: 'between neighbouring field coils', coilAxial: 'field coil to frame ends', bearingSpanFit: 'bearings to end windings and commutator',
  brushOnComm: 'brush to commutator ends', commUnderCoils: 'commutator to coil ends', shaftBore: 'shaft to core bore', bearingShoulder: 'bearing bore to its shoulder limit',
  coreDepth: 'core depth under the slots'
});
/** Words for the margin of a fit check that passes but is close to its limit: the parts and the way it is measured. */
function fitCloseName(id) { return FIT_CLOSE_PARTS[id] + ' (' + FIT_MEASURED[id] + ')'; }

/** Margin (m) of each measured fit check to its limit, used to list those close to it. The commutator hub bore is not a
 *  margin: the bar depth above it is the size of one part, judged by its own check (PPR-DSM-033). */
function fitClearance(r) {
  const d = r.d, f = r.chk.fit;
  return { coilFit: f.spare, coilNeighbour: f.neighbourLimit - f.x, coilAxial: d.L_fr - f.axialLength, bearingSpanFit: d.bearingSpan - shaftLayout(d).spanNeeded,
    brushOnComm: d.L_comm - d.w_brush, commUnderCoils: (d.D - 2 * d.d_s - d.D_comm) / 2,       // radial for the commutator (VIS-DSM-036)
    shaftBore: d.D_bore - d.d_shaft, bearingShoulder: d.d_shaft - layoutOf(d).journalShoulder_m - d.d_b, coreDepth: r.gm.h_c };   // measured, not pass or fail only (DSM-027)
}

/** Fit checks of a result: all of them, the failing ones, the passing ones closer than FIT_NEAR_M to their limit, and the amber part checks. */
function fitSplit(r) {
  const all = r.chk.checks.filter(c => FIT_IDS.includes(c.id));
  const gap = fitClearance(r);
  const fail = all.filter(c => c.status === 'fail');
  const near = all.filter(c => c.status !== 'fail' && Number.isFinite(gap[c.id]) && gap[c.id] < FIT_NEAR_M).map(c => ({ c, gap: gap[c.id] }));
  const parts = r.chk.checks.filter(c => FIT_PART_IDS.includes(c.id));
  return { all, fail, near, parts, amber: parts.filter(c => c.status === 'warn') };
}

/** Words for an amber part check beside the fit (the commutator bars too shallow): depth, the least depth and its decision. */
function fitAmberText(c) { return 'commutator bars only ' + c.value + ' deep, under the ' + mmIn(commWallMin(), 1) + ' the course asks for (a course choice; decision ' + c.decision + ')'; }

/** One-line fit verdict at the top of the drawings (replaces the fit band; the section and every check are in Machine views › Fit and size). */
function renderFitLine() {
  const r = shown(), f = fitSplit(r);
  const who = trialChanged() ? 'your change' : 'your locked design';
  const st = f.fail.length ? 'fail' : f.amber.length ? 'warn' : 'ok';        // close is information: green; an amber part check makes it amber (VIS-DSM-041)
  const close = f.near.length ? ' Close to a limit: ' + f.near.map(x => fitCloseName(x.c.id) + ' ' + mmIn(x.gap, 1)).join('; ') + '.' : '';
  const amber = f.amber.length ? ' Amber: ' + f.amber.map(fitAmberText).join('; ') + '.' : '';
  const msg = f.fail.length ? 'Does not fit: ' + f.fail.map(c => FIT_NAMES[c.id] + ' (decision ' + c.decision + ')').join('; ') + '.'
    : amber ? 'Fits.' + amber + (close ? ' Passing, but' + close.replace(' Close', ' close') : '')   // the reason for the colour first, then the close list (VIS-DSM-045)
    : close ? 'Fits.' + close
      : 'Fits: every fit check has at least ' + mmIn(FIT_NEAR_M, 0) + ' to its limit.';
  fill(document.getElementById('fitline'), el('div', { class: 'status ' + st }, light(st), el('span', null, el('strong', null, 'Fit (' + who + '): '), mt(msg), ' '),
    el('button', { type: 'button', class: 'linkish', id: 'fitSee', onclick: () => { MachineViews.show('fit'); state.view = 'machine'; renderView(); document.getElementById('views').scrollIntoView({ block: 'start' }); } }, 'See the fit drawing')));
}

/** Fit checks for the Fit and size view: the failing, close and amber ones listed, every one in a fold. */
function fitChecksBlock(r) {
  const f = fitSplit(r), fr = frameSize(r.d, r.gm), gap = fitClearance(r);
  const line = c => el('li', null, light(c.status), ' ', mt(c.label + ': ' + c.value + (c.limit ? '; limit ' + c.limit : '')));   // no nested brackets (VIS-DSM-045)
  const short = f.fail.length || f.near.length || f.amber.length
    ? el('ul', { class: 'checklist' }, f.fail.map(line), f.amber.map(line), f.near.map(x => el('li', null, light('ok'), ' ', mt(x.c.label + ': passes, but only ' + mmIn(x.gap, 1) + ' to its limit, measured ' + FIT_MEASURED[x.c.id]))))
    : el('p', { class: 'okline' }, light('ok'), ' Every fit check passes with at least ' + mmIn(FIT_NEAR_M, 0) + ' to its limit.');
  return el('div', { class: 'fitchecks' }, short,
    el('details', { class: 'fold' }, el('summary', null, 'More: every fit check, the lengths and the frame size'),
      el('ul', { class: 'checklist' }, f.all.map(c => Number.isFinite(gap[c.id]) && FIT_MEASURED[c.id] && c.status !== 'fail'
        ? el('li', null, light(c.status), ' ', mt(c.label + ': ' + mmIn(gap[c.id], 1) + ' to its limit, measured ' + FIT_MEASURED[c.id])) : line(c)), f.parts.map(line),   // PPR-DSM-039
        el('li', null, mt('Core L = ' + mmIn(r.d.L, 0) + ', frame ' + mmIn(r.d.L_fr, 0) + ', bearing span ' + mmIn(r.d.bearingSpan, 0) + ', shaft ' + mmIn(r.d.L_shaft, 0) + '.')),
        el('li', null, 'Frame size (provisional, not judged): ' + (fr.frame ? fr.frame.name : 'none of the listed frames') + '.')),
      el('p', { class: 'note' }, 'Close means less than ' + mmIn(FIT_NEAR_M, 0) + ' to the limit (a placeholder). Each margin says which way it is measured: on the radius, on the diameter or along the axis. The commutator\u2019s bar depth is the size of one part, not a gap between parts: its own check (decision 10) wants at least ' + mmIn(LIMITS.commWallMin_m, 0) + ', a course choice, the same at every rating.')));
}

/** Machine views tab: the 3D motor, then the drawings of the design on screen and, while the trial differs, the locked design. */
function viewMachine(r) {
  const before = trialChanged() ? evaluate(state.committed) : null;
  return [motor3dBlock(r), MachineViews.mount(r, before, fitChecksBlock)];
}

const SECTION_PART_COLOR = Object.freeze({ frame: 'frame', pole: 'pole', coil: 'copper', gap: 'gap', teeth: 'armature', core: 'armature', shaft: 'shaft' }); // part button → PART_COLOR key

/** Cross-section view with part buttons and readout. */
function viewSection(r) {
  const parts = ['frame', 'pole', 'coil', 'gap', 'teeth', 'core', 'shaft'];
  const info = partInfo(r);
  const sel = state.selPart;
  const bad = !(r.chk.fit.spare >= 0) || !r.chk.fit.neighboursClear;
  const legend = el('div', { class: 'legend' }, el('strong', null, 'Click a part'),
    parts.map(p => el('button', { type: 'button', id: 'part-' + p, 'aria-pressed': String(sel === p), onclick: () => { state.selPart = p; renderView(); } },
      partSwatch(SECTION_PART_COLOR[p]), info[p].name)),
    el('label', null, el('input', { type: 'checkbox', id: 'colorByB', checked: state.colorByB, onchange: e => { state.colorByB = e.target.checked; renderView(); } }), ' Colour by flux density'),
    state.colorByB ? colorScale() : null,
    readout(info[sel]));
  return el('div', { class: 'figwrap' }, el('div', null, figHolder(w => sectionSvg(r, w)),
    el('p', { class: 'caption' }, 'Transverse section through the poles, drawn to scale from your dimensions. Slots are drawn filled with copper; the number of conductors is in the slot detail.' +
      (bad ? ' A field coil does not fit (red outline): it crosses the frame or its neighbour.' : ''))), legend);
}

/** Key for the flux-density colours (labels in HTML, so none is clipped). */
function colorScale() {
  const bar = el('div', { class: 'bscale', role: 'img', 'aria-label': 'Colour scale, 0 to ' + fx(B_COLOR_MAX_T, 1) + ' tesla' },
    Array.from({ length: B_SCALE_STEPS }, (_, i) => el('span', { 'data-b': B_COLOR_MAX_T * (i + B_SCALE_CELL_MID) / B_SCALE_STEPS })));
  bar.querySelectorAll('[data-b]').forEach(e => { e.style.background = bColor(Number(e.dataset.b)); });
  return el('div', null, bar, el('div', { class: 'bscalelbl', 'aria-hidden': 'true' }, B_SCALE_LABELS_T.map(t => el('span', null, t + ' T'))));
}
// ── END VIEW: CROSS SECTION ──────────────────────────────────────────────────────────────────────

// ── VIEW: 3D MOTOR (v0.9.0 stage 2) ──────────────────────────────────────────────────────────────
/* One 3D surface for the life of the page (ui/stage3d.js). renderView() rebuilds #viewBody at every change, so the
 * surface is not in it: this block holds an empty box, and the surface is laid over the box after each render. */
const MOTOR3D_HEIGHT_PX = 380;          // px, the 3D view's box in the Machine views tab
const MOTOR3D_CUT_FIT = 1.15;           // half-size of a cut view over the frame's outside radius
const MOTOR3D_OPEN_TRAVEL = 5.4;        // ×100 mm × k, how far the commutator-end shield travels when opened out (motor3d.js explode)
const MOTOR3D_OPEN_BACK = 1.7;          // ×100 mm × k, how far the drive-end shield travels the other way (motor3d.js explode)
const MOTOR3D_OPEN_FIT = 1.12;          // room round the opened-out motor
const MOTOR3D_SHAFT_TAG_OPEN = 0.4;     // × shaft length toward the drive end: the bare shaft between frame and fan when opened out
const MOTOR3D_NO_3D = 'This browser cannot draw 3D, so this is the flat cross section. Every step still works.';
const MOTOR3D_PICK = Object.freeze({ foot: 'frame', mica: 'comm', holder: 'brush', slot: 'teeth' });   // 3D part → readout part
const m3 = { view: 'whole', turn: false, flux: false, bcolor: false, part: 'frame', axes: false, names: true, load: false };
const LOAD_TICK_MS = 1000;              // ms between updates of the drawing-load line (text only; it draws nothing)

/** The views offered, built from this motor's sizes (mm): the whole motor, cut across, cut along, opened out. */
function motor3dViews(g) {
  const across = { az: -74, el: 7, fit: [g.Ro * MOTOR3D_CUT_FIT, g.Ro * MOTOR3D_CUT_FIT], at: [0, 0, 0], cut: ['across', 0] };
  const right = g.Lshaft / 2 + MOTOR3D_OPEN_TRAVEL * 100 * g.k, left = -g.Lshaft / 2 - MOTOR3D_OPEN_BACK * 100 * g.k, half = (right - left) / 2;
  return {
    whole: { label: 'Whole motor', v: {} },
    across: { label: 'Cut across', v: across },
    along: { label: 'Cut along', v: { az: -8, el: 8, cut: ['along', 0] } },
    open: { label: 'Opened out', v: { ex: 1, az: -34, el: 18, fit: [half * MOTOR3D_OPEN_FIT, (g.Ro + g.feet.h) * 0.75], at: [(right + left) / 2, 0, 0] } }
  };
}

/** Rows for a part the cross section does not describe: the sizes the tool already shows elsewhere. */
function motor3dExtraInfo(r, g) {
  const d = r.d;
  return {
    comm: { name: 'Commutator', rows: [['Diameter D_{comm}', mmIn(d.D_comm)], ['Length L_{comm}', mmIn(d.L_comm)], ['Bars', String(r.w.C)], ['Hub bore', mmIn(d.D_comm_bore)]] },
    brush: { name: 'Brushes', rows: [['Thickness t_{b}', mmIn(d.t_brush)], ['Width w_{b}', mmIn(d.w_brush)], ['Brush arms', String(d.brushArms)]] },
    bearing: { name: 'Bearings', rows: [['Bore', mmIn(d.d_b)], ['Span between bearings', mmIn(d.bearingSpan)], ['Outside diameter', mmIn(2 * g.bearing.oR / M_TO_MM) + ' (drawn as twice the bore; not in the data)']] },
    bolt: { name: 'Pole bolts', rows: [['Size', r.ch.boltSize], ['Bolts per pole', String(r.ch.boltsPerPole)], ['Bolts in all', String(r.ch.boltsPerPole * d.P)]] },
    fan: { name: 'Cooling fan', rows: [['Drawn', 'schematic: its size is not in the data'], ['Fan pressure and efficiency', fx(d.dp_fan, 0) + ' Pa, ' + fx(d.eta_fan * PER_CENT, 0) + ' %']] },
    wind: { name: 'Armature winding', rows: [['Conductors on the rotor', String(r.w.Z)], ['Turns per coil T_{c}', String(d.T_c)], ['Wire', awgWords(r.ch.armAWG, AWG_AREA_DP.arm)], ['Coil sides per layer in a slot u', String(d.u)]] },
    shield: { name: 'End shields', rows: [['Drawn', 'schematic: their size is not in the data'], ['They hold', 'the bearings, ' + mmIn(d.bearingSpan) + ' apart']] }
  };
}

/** The 3D motor block: the box the surface sits on (or the flat cross section without 3D), its buttons and a part readout. */
function motor3dBlock(r) {
  Stage3D.init();
  const has3d = Stage3D.ok(), g = Intro.shown() ? motorSizes(r) : Stage3D.setDesign(r), views = motor3dViews(g);   // the introduction keeps the reference
  const info = Object.assign(partInfo(r), motor3dExtraInfo(r, g));
  const parts = ['frame', 'pole', 'coil', 'gap', 'teeth', 'core', 'wind', 'shaft', 'comm', 'brush', 'bearing', 'bolt', 'fan', 'shield'];
  if (!info[m3.part]) m3.part = 'frame';
  if (!m3.hooked) {                                                   // once: a lost 3D view falls back; a click in the picture picks a part
    m3.hooked = true;
    Stage3D.onFail(() => queueMicrotask(() => { if (Intro.shown()) Intro.lostContext(); else if (state.view === 'machine' && !state.dataOpen) renderView(); }));
    Stage3D.onPick((k, e) => { if (Intro.shown()) { Intro.pick(k, e); return; } const p = MOTOR3D_PICK[k] || k; if (p && parts.includes(p)) { m3.part = p; renderView(); } });
  }
  const box = has3d ? el('div', { class: 'stagebox', id: 'stageBox', role: 'img', 'aria-label': '3D view of your motor, drawn to scale from your design; drag to turn it, use the part buttons for numbers' })
    : el('div', { class: 'stagebox flat' }, figHolder(w => sectionSvg(r, w)), el('p', { class: 'warnline', role: 'status' }, Stage3D.failed() || MOTOR3D_NO_3D));
  if (has3d) box.style.height = MOTOR3D_HEIGHT_PX + 'px';
  const pick = k => { m3.part = k; renderView(); };
  const tool = el('div', { class: 'stagetools', role: 'group', 'aria-label': '3D view' },
    has3d ? Object.keys(views).map(k => el('button', { type: 'button', id: 'v3-' + k, 'aria-pressed': String(m3.view === k), onclick: () => { m3.view = k; if (k !== 'across') m3.axes = false; renderView(); } }, views[k].label)) : null,
    has3d ? el('label', null, el('input', { type: 'checkbox', id: 'v3turn', checked: m3.turn, onchange: e => { m3.turn = e.target.checked; motor3dShow(r); } }), ' Turn (slowed down)') : null,
    has3d ? el('label', null, el('input', { type: 'checkbox', id: 'v3flux', checked: m3.flux, onchange: e => { m3.flux = e.target.checked; motor3dShow(r); } }), ' Flux paths') : null,
    has3d ? el('label', null, el('input', { type: 'checkbox', id: 'v3names', checked: m3.names, onchange: e => { m3.names = e.target.checked; motor3dShow(r); } }), ' Names') : null,
    has3d ? el('label', null, el('input', { type: 'checkbox', id: 'v3b', checked: m3.bcolor, onchange: e => { m3.bcolor = e.target.checked; renderView(); } }), ' Colour by flux density') : null,
    has3d && m3.view === 'across' ? el('button', { type: 'button', id: 'v3axes', 'aria-pressed': String(m3.axes), onclick: () => { m3.axes = !m3.axes; renderView(); } }, 'Brush axes') : null,
    has3d ? el('button', { type: 'button', id: 'v3saver', 'aria-pressed': String(Stage3D.saver()), onclick: () => { Stage3D.setSaver(!Stage3D.saver()); renderView(); } }, 'Save power') : null);
  const legend = el('div', { class: 'legend' }, el('strong', null, has3d ? 'Click a part in the picture, or here' : 'Parts'),
    parts.map(p => el('button', { type: 'button', id: 'p3-' + p, 'aria-pressed': String(m3.part === p), onclick: () => pick(p) }, info[p].name)),
    m3.bcolor && has3d ? colorScale() : null, readout(info[m3.part]));
  const words = 'Your motor, drawn to scale from your design. The wires, bars, bolts and bearings are counted and sized from your choices; ' +
    'the feet, fan, end shields and bearing outside diameter are drawn but not in the data (schematic). Turning is slowed down to be watched; it is not the motor\u2019s speed.' +
    (r.op ? '' : ' The motor does not run at its rated output, so no current or force is drawn.');
  queueMicrotask(() => motor3dShow(r));
  const load = m3.load && has3d ? el('p', { class: 'note', id: 'loadLine', 'aria-live': 'off' }, loadText()) : null;
  return el('section', { class: 'stage3dcard', 'aria-label': '3D motor' }, el('h3', null, '3D motor'), tool, el('div', { class: 'figwrap' }, el('div', null, box, load, el('p', { class: 'caption' }, words)), legend));
}

/** The drawing-load line (Data page checkbox): pictures in the last second, dots in a picture, triangles, pictures in all, chip. */
function loadText() {
  const i = Stage3D.info();
  return 'Drawing load: ' + (i.fps ? i.fps + ' pictures a second' : 'nothing moving, nothing drawn') + ' · ' + fx(i.dots / 1e6, 2) + ' million dots a picture · ' +
    fx(i.triangles, 0) + ' triangles' + (i.triangles > Stage3D.limits().TRI_BUDGET ? ' (over the limit)' : '') + ' · ' + i.total + ' pictures since the page opened' + (i.saver ? ' · Save power on' : '') + ' · drawn by ' + (i.chip || 'unknown chip');
}
setInterval(() => { const e = m3.load && document.getElementById('loadLine'); if (e) e.textContent = loadText(); }, LOAD_TICK_MS);

/** The drawing limits in words, from Stage3D's own constants. */
function loadLimitsNote() {
  const q = Stage3D.limits(), n = q.LOAD.normal, sv = q.LOAD.saver;
  return el('p', { class: 'note' }, 'Limits: no pictures while nothing moves, the tab is hidden or the motor is scrolled away; at most ' + n.fps + ' a second while it turns and ' +
    q.DRAG_FPS + ' while you drag; at most ' + fx(n.dots / 1e6, 1) + ' million dots a picture, ' + fx(n.ratio, 1) + ' dots per screen unit and ' + fx(q.TRI_BUDGET, 0) +
    ' triangles. Save power: ' + sv.fps + ' a second, ' + fx(sv.dots / 1e6, 1) + ' million dots, no shadows.');
}

/** Lay the surface over the box and set the view (after renderView has put the box in the page). */
function motor3dShow(r) {
  const box = document.getElementById('stageBox');
  if (Intro.shown()) return;                                          // the surface is the introduction's while it is open
  if (!Stage3D.ok() || !box) { Stage3D.attach(null); return; }
  const g = Stage3D.sizes(), v = Object.assign({}, motor3dViews(g)[m3.view].v);
  v.spin = m3.turn ? 1 : 0; v.flux = m3.flux ? 1 : 0; v.cur = m3.turn && r.op ? 1 : 0; v.axes = m3.axes ? 1 : 0;
  v.paint = m3.bcolor && r.op ? motor3dB(r) : null;
  v.labels = m3.names ? motor3dNames(r, Stage3D.sizes(), m3.view) : null;
  Stage3D.attach(box); Stage3D.view(v, { reset: m3.shownView !== m3.view });
  m3.shownView = m3.view;
}

/** Part names on the 3D view: [part, text, [x mm, r mm, angle deg], group, up/down hint, class]. The commutator says "bars shallow" in amber
 *  when its bar-depth check is amber, as the isometric does. Points are on each part's surface, from motorSizes. */
function motor3dNames(r, g, view) {
  const shallow = commWallShallow(r.d);
  const xc = g.L / 2 + g.overhang + g.commGap + g.Lcomm / 2;
  return [
    ['frame', 'Frame (yoke)', [-g.Lfr * 0.3, g.Ro, 30], 'frame'],
    ['comm', 'Commutator' + (shallow ? ', bars shallow' : ''), [xc, g.Dcomm / 2, 60], 'rotor', 0, shallow ? 'amber' : ''],
    ['shaft', 'Shaft', [view === 'open' ? -g.Lshaft * MOTOR3D_SHAFT_TAG_OPEN : -g.Lshaft / 2 + 5 * g.k, g.dshaft / 2, 90], 'rotor'],   // a part of the shaft in view
    ['foot', 'Foot', [0, g.feet.h, 180], 'frame']
  ];
}

/** Flux density by part for "Colour by flux density" (T, from the solve at the rated output), in the 2D section's colours. */
function motor3dB(r) {
  const m = r.op.mag, c = B => bColor(B);
  return { frame: c(m.B_y), pole: c(m.B_p), core: c(m.B_c), teeth: c(m.B_t), gap: c(m.B_g) };
}
// ── END VIEW: 3D MOTOR ───────────────────────────────────────────────────────────────────────────

// ── VIEW: SLOT DETAIL ────────────────────────────────────────────────────────────────────────────

/** One slot and its neighbours with the bare conductors, to scale, at width wpx; labels in a column to the right. */
function slotSvg(r, wpx) {
  const d = r.d, w = r.w, gm = r.gm;
  const k = M_TO_MM;
  const Ra = d.D / 2 * k, Rs = Ra - d.d_s * k, ws = d.w_s * k, ds = d.d_s * k;
  const perSlot = w.Z / d.S;                                   // conductors per slot = N_layer u T_c
  const dw = Math.sqrt(d.A_w / CIRCLE_AREA_FACTOR) * k;        // bare diameter, mm
  const cols = Math.max(1, Math.floor(ws / dw + FIG.slotRowsGap));
  const pitch = 2 * Math.PI / d.S;
  const span = FIG.slotSpanPitches * pitch;
  const half = Math.sin(span) * Ra;
  const depthMm = ds + FIG.slotMarginMm;
  const texts = ['slot width ' + mmIn(d.w_s), 'slot depth ' + mmIn(d.d_s), 'tooth ' + mmIn(gm.w_t, DP_SHOWN.mmHundredth)];
  const s = Math.min((wpx - 2 * FIG.pad - labelColFor(texts)) / (2 * half), FIG.slotMaxH / depthMm);
  const ox = FIG.pad + half * s, oy = FIG.pad + FONT.label + Ra * s;    // px of the rotor centre
  const P = (x, y) => [ox + x * s, oy + y * s];
  const nss = { 'vector-effect': 'non-scaling-stroke' };
  const g = sv('g', { transform: 'translate(' + ox + ' ' + oy + ') scale(' + s + ')' });
  g.append(sv('path', Object.assign({ d: sectorPath(Rs - FIG.slotMarginMm, Ra, -span, span), fill: COLOR.toothRegion, stroke: COLOR.outline, 'stroke-width': FIG.stroke }, nss)));
  for (const j of [-1, 0, 1]) g.append(sv('rect', Object.assign({ x: -ws / 2, y: -Ra, width: ws, height: ds, fill: COLOR.white, stroke: COLOR.outline, 'stroke-width': FIG.stroke, transform: 'rotate(' + (j * DEG_PER_TURN / d.S) + ')' }, nss)));
  const perLayer = d.u * d.T_c;
  for (let i = 0; i < perSlot; i++) {
    const row = Math.floor(i / cols), c = i % cols;
    g.append(sv('circle', Object.assign({ cx: -ws / 2 + dw / 2 + c * dw, cy: -Rs - dw / 2 - row * dw, r: dw / 2 * FIG.conductorFill,
      fill: Math.floor(i / perLayer) % 2 ? COLOR.copperLight : COLOR.copperDark, stroke: COLOR.copperEdge, 'stroke-width': FIG.thinStroke }, nss)));
  }
  const H = oy - (Rs - FIG.slotMarginMm) * s + FIG.pad;
  const svg = pxSvg(wpx, H, 'Slot detail with ' + perSlot + ' bare conductors', g);
  // dimension lines in px
  const [xl, yt0] = P(-ws / 2, -Ra), [xr] = P(ws / 2, -Ra), [, yb0] = P(0, -Rs);
  svg.append(dimLineSvg(xl, yt0 - FIG.dimGap, xr, yt0 - FIG.dimGap, COLOR.ink));        // every dimension has an end mark at each end
  svg.append(dimLineSvg(xr + FIG.dimGap, yt0, xr + FIG.dimGap, yb0, COLOR.ink));
  const yt = -(Ra - ds * TOOTH_DIM_DEPTH);
  const [tx0, ty] = P(ws / 2, yt), [tx1] = P(Math.sin(pitch) * (Ra - ds * TOOTH_DIM_DEPTH) - ws / 2, yt);
  svg.append(dimLineSvg(tx0, ty, tx1, ty, COLOR.accent));
  // The tooth leader leaves from the foot of the right end mark, below the dimension, so it never continues the dimension line.
  leaderLabels(svg, [{ text: texts[0], x: (xl + xr) / 2, y: yt0 - FIG.dimGap },
    { text: texts[1], x: xr + FIG.dimGap, y: (yt0 + yb0) / 2 },
    { text: texts[2], x: tx1, y: ty + FIG.dimTick, color: COLOR.accent }], ox + half * s + FIG.labelGap, FIG.pad + FONT.label, H - FIG.pad);
  return svg;
}

/** Slot-detail view. */
function viewSlot(r) {
  const d = r.d, w = r.w, gm = r.gm;
  const perSlot = w.Z / d.S;
  const dw = Math.sqrt(d.A_w / CIRCLE_AREA_FACTOR);
  const cols = Math.max(1, Math.floor(d.w_s / dw + FIG.slotRowsGap));
  const over = Math.ceil(perSlot / cols) * dw > d.d_s + FIG.slotRowsGap;
  const fillV = slotFill(d, w);
  const side = el('div', { class: 'readout' }, el('strong', null, 'Slot contents'),
    kvList([['Conductors per slot Z/S', fx(perSlot, 0) + ' = ' + d.N_layer + ' layer' + (d.N_layer > 1 ? 's' : '') + ' × u ' + d.u + ' × T_{c} ' + d.T_c],
      ['Wire', 'AWG ' + r.ch.armAWG + ', bare ' + mmIn(dw, DP_SHOWN.wire_mm)],
      ['Bare-copper fill', fx(fillV, DP.ratio) + ' (limit ' + fx(LIMITS.slotFillMax, DP.ratio) + (fillV > LIMITS.slotFillMax ? ': too full, red' : '') + ')'],
      ['Tooth width w_{t}', mmIn(gm.w_t, DP_SHOWN.mmHundredth)],
      ['Slot pitch at the surface', mmIn(gm.lambda_s, DP_SHOWN.mmHundredth)]]));
  return el('div', { class: 'figwrap' }, el('div', null, figHolder(wpx => slotSvg(r, wpx)),
    el('p', { class: 'caption' }, 'One slot and its neighbours, to scale. Bare round conductors, packed in rows from the slot bottom (dark: bottom layer, light: top layer). ' +
      'The slot liner, wedge and wire insulation are not drawn: their thicknesses are not yet in the data (data gap); the ' + fx(LIMITS.slotFillMax, DP.ratio) + ' fill limit stands in for them.' +
      (over ? ' These conductors do not fit in the slot even as bare copper.' : ''))), side);
}
// ── END VIEW: SLOT DETAIL ────────────────────────────────────────────────────────────────────────

// ── VIEW: WINDING ────────────────────────────────────────────────────────────────────────────────
const windCache = { key: null, seq: null };

/** Commutator sequence: bars visited coil by coil, with circuit and path for each coil (cached per design). */
function windingSequence(r) {
  const key = JSON.stringify(r.ch);
  if (windCache.key === key) return windCache.seq;
  const w = r.w;
  let out = null;
  if (w.closes) {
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
    out = { seq, y, g, Lc, pathsPerCircuit };
  }
  windCache.key = key; windCache.seq = out;
  return out;
}

/** Reset the winding stepper to the full winding. */
function resetWinding() { stopWinding(); state.wind.step = null; }

/** Stop the winding animation. */
function stopWinding() { state.wind.playing = false; state.wind.seq = null; if (state.wind.raf) cancelAnimationFrame(state.wind.raf); state.wind.raf = 0; }

/** Animation frame: advance one coil every WIND_STEP_MS, redrawing only the drawing and its line. */
function windTick(t) {
  const W = state.wind;
  if (!W.playing) return;
  const s = W.seq;                                                       // set at Play and by each redraw of this view, never per frame
  if (!s) { stopWinding(); renderView(); return; }
  if (t - W.last >= WIND_STEP_MS) {
    W.last = t;
    W.step = Math.min((W.step || 0) + 1, s.seq.length);
    if (W.step >= s.seq.length) { W.playing = false; renderView(); return; }
    updateWinding();
  }
  W.raf = requestAnimationFrame(windTick);
}

/** Coils drawn now. */
function windCount(s) { return state.wind.step === null ? s.seq.length : state.wind.step; }

/** Words for the current step. */
function windStepText(s) {
  const n = windCount(s);
  const cur = n > 0 ? s.seq[n - 1] : null;
  if (!cur) return 'Press Step to trace the first coil from bar 1.';
  return 'Coil ' + n + ' of ' + s.seq.length + ': bar ' + (cur.from + 1) + ' → bar ' + (cur.to + 1) + ' (circuit ' + (cur.circuit + 1) + ', path ' + (cur.path + 1) + ').' +
    (n % s.Lc === 0 ? ' Back at the starting bar: circuit ' + (cur.circuit + 1) + ' closes after ' + s.Lc + ' coils.' : '');
}

/** Redraw the winding drawing and its step line only (keeps focus on the controls). */
function updateWinding() {
  const r = shown(), s = windingSequence(r);
  if (!s) return;
  redrawFig(document.getElementById('windFig'), w => windSvg(r, s, w));
  const p = document.getElementById('windStep');
  if (p) p.textContent = windStepText(s);
  const b = document.getElementById('wStep');
  if (b) b.disabled = windCount(s) >= s.seq.length;
}

/** Commutator bars on a circle; coils traced bar to bar, coloured by parallel path (all: every coil, else up to the stepper); px layout. */
function windSvg(r, s, wpx, all) {
  const C = r.w.C;
  const size = Math.min(wpx, FIG.windMaxPx);
  const R = size / 2 - FIG.windMargin, c0 = size / 2;
  const ang = b => 2 * Math.PI * b / C;
  const P = (rr, b) => { const [x, y] = pt(rr, ang(b)); return [c0 + x, c0 + y]; };
  const n = all ? s.seq.length : windCount(s);
  const svg = pxSvg(size, size, 'Winding diagram: ' + C + ' commutator bars, ' + n + ' coils drawn');
  svg.append(sv('circle', { cx: c0, cy: c0, r: R, fill: 'none', stroke: COLOR.frame, 'stroke-width': FIG.stroke }));
  for (let b = 0; b < C; b++) {
    const [x1, y1] = P(R, b), [x2, y2] = P(R + FIG.windTick, b);
    svg.append(sv('line', { x1, y1, x2, y2, stroke: COLOR.ink, 'stroke-width': FIG.stroke }));
    if (b % FIG.windNumEvery === 0 && C - b > FIG.windNumEvery / 2) {
      const [tx, ty] = P(R + FIG.windNumGap, b);
      svg.append(sv('text', { x: tx, y: ty + FONT.tick * TEXT_MID, 'font-size': FONT.tick, 'text-anchor': 'middle' }, String(b + 1)));
    }
  }
  for (let i = 0; i < n; i++) {
    const q = s.seq[i];
    const [x1, y1] = P(R, q.from), [x2, y2] = P(R, q.to);
    const curr = i === n - 1 && n < s.seq.length;
    svg.append(sv('line', { x1, y1, x2, y2, stroke: PATH_COLORS[q.path % PATH_COLORS.length], 'stroke-width': curr ? FIG.windCurW : FIG.windW, 'stroke-opacity': curr ? 1 : FIG.windOpacity }));
  }
  if (n > 0) { const [x, y] = P(R, s.seq[n - 1].to); svg.append(sv('circle', { cx: x, cy: y, r: FIG.windDot, fill: COLOR.fail })); }
  return svg;
}

/** Winding view: stepper, drawing, path key and facts. */
function viewWinding(r) {
  const w = r.w, d = r.d;
  const s = windingSequence(r);
  if (!s) {
    stopWinding();                                                       // nothing to animate for a winding that does not close
    return statusBox('fail', mt('This winding does not close: the commutator pitch y_c = ' + w.pitches.map(y => fx(y, DP.bars)).join(' or ') +
      ' bars is not a whole number, so it cannot be drawn or built. Change the slots (decision ' + DEC.LAYERS + '), lap or wave (' + DEC.LAP_WAVE + ') or the plex (' + DEC.PLEX + ').'));
  }
  const W = state.wind;
  const C = s.seq.length;
  if (W.playing) W.seq = s;                                              // the shown design can change while playing (revise, undo): follow it
  if (W.step !== null && W.step > C) W.step = C;
  const controls = el('div', { class: 'toolbar' },
    el('button', { type: 'button', id: 'wStep', onclick: () => { const wasPlaying = W.playing; stopWinding(); W.step = W.step === null ? 1 : Math.min(W.step + 1, C); if (wasPlaying) renderView(); else updateWinding(); }, disabled: W.step !== null && W.step >= C }, 'Step one coil'),
    el('button', { type: 'button', id: 'wPlay', onclick: () => {
      if (W.playing) { stopWinding(); renderView(); return; }
      if (W.step === null || W.step >= C) W.step = 0;
      W.playing = true; W.last = 0; W.seq = s; W.raf = requestAnimationFrame(windTick); renderView();
    } }, W.playing ? 'Pause' : 'Play'),
    el('button', { type: 'button', id: 'wReset', onclick: () => { stopWinding(); W.step = 0; renderView(); } }, 'Reset'),
    el('button', { type: 'button', id: 'wAll', onclick: () => { resetWinding(); renderView(); } }, 'Show all'));
  const pathKey = el('div', { class: 'legend' }, el('strong', null, 'Parallel paths a = ' + w.a),
    Array.from({ length: Number.isInteger(s.pathsPerCircuit) ? w.a : s.g }, (_, i) => el('span', null,
      el('span', { class: 'sw', 'aria-hidden': 'true', 'data-c': i }), ' Path ' + (i + 1))));
  pathKey.querySelectorAll('[data-c]').forEach(e => { e.style.background = PATH_COLORS[Number(e.dataset.c) % PATH_COLORS.length]; });
  const facts = el('div', { class: 'readout' }, kvList([
    ['Coils = bars C', String(C)],
    ['Commutator pitch y_{c}', s.y + ' bars'],
    ['Separate closed circuits', String(s.g)],
    ['Brush arms', d.windingType === 'lap' ? d.P + ' (lap needs P)' : '2 are enough; the reference uses ' + d.brushArms],
    ['Equalizers', d.windingType === 'lap' && d.P > 2 ? 'needed (lap, ' + d.P + ' poles)' : d.windingType === 'wave' && d.plex === 1 ? 'not needed (simplex wave)' : 'see the lesson text']]));
  return [controls, el('p', { id: 'windStep', 'aria-live': 'polite' }, windStepText(s)),
    el('div', { class: 'figwrap' }, el('div', null, figHolder(wpx => windSvg(r, s, wpx), 'windFig'),
      el('p', { class: 'caption' }, mt('Schematic, not to angle: each coil is drawn as a chord from the bar where it starts to the bar where it ends, y_c bars on. ' +
        'Each colour is one parallel path, a run of C/a coils between brushes of opposite polarity; where each run starts depends on the brush position, which is not drawn.' +
        (d.plex > 2 ? ' Windings beyond duplex are uncommon.' : '')))), el('div', null, pathKey, facts))];
}
// ── END VIEW: WINDING ────────────────────────────────────────────────────────────────────────────

// ── CHARTS ───────────────────────────────────────────────────────────────────────────────────────
const TICK_EPS = 1e-9;                 // tolerance when stepping tick values
const TICK_DIGITS = 10;                // round tick values to this many decimals

/** About n round tick values from lo to hi. */
function ticks(lo, hi, n) {
  const span = hi - lo || 1, raw = span / n, mag = Math.pow(DECADE, Math.floor(Math.log10(raw)));
  const step = CHART.nice.map(f => f * mag).find(s => s >= raw);
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * TICK_EPS; v += step) out.push(+v.toFixed(TICK_DIGITS));
  return out;
}

/** Plot frame, grid, tick labels and axis titles (shared by every chart). */
function axes(g, box, xt, yt, X, Y, xFmt, yFmt, xTitle, yTitle) {
  const { L, T, pw, ph, H } = box;
  xt.forEach(t => { g.append(sv('line', { x1: X(t), y1: T, x2: X(t), y2: T + ph, stroke: COLOR.grid }));
    g.append(sv('text', { x: X(t), y: T + ph + CHART.tickDrop, 'font-size': FONT.tick, 'text-anchor': 'middle' }, xFmt(t))); });
  yt.forEach(t => { g.append(sv('line', { x1: L, y1: Y(t), x2: L + pw, y2: Y(t), stroke: COLOR.grid }));
    g.append(sv('text', { x: L - CHART.tickGap, y: Y(t) + FONT.tick * TEXT_MID, 'font-size': FONT.tick, 'text-anchor': 'end' }, yFmt(t))); });
  g.append(sv('rect', { x: L, y: T, width: pw, height: ph, fill: 'none', stroke: COLOR.ink, 'stroke-width': CHART.frameW }));
  g.append(svText({ x: L + pw / 2, y: H - CHART.xTitleUp, 'font-size': FONT.label, 'text-anchor': 'middle' }, xTitle));
  g.append(svText({ x: CHART.yTitleX, y: T + ph / 2, 'font-size': FONT.label, 'text-anchor': 'middle', transform: 'rotate(' + CHART.yTitleDeg + ' ' + CHART.yTitleX + ' ' + (T + ph / 2) + ')' }, yTitle));
}

/** Line chart SVG at width W px: series [{pts:[[x,y]], color, dash, label, width}], marks [{x,y,label,color}], hlines [{y,label}]. */
function lineChartSvg(o, W) {
  const H = o.H || CHART.H;
  const box = { L: CHART.L, T: CHART.T, pw: W - CHART.L - CHART.R, ph: H - CHART.T - CHART.B, H };
  const all = o.series.flatMap(s => s.pts).concat((o.marks || []).map(m => [m.x, m.y]));
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]).concat((o.hlines || []).map(h => h.y));
  const [x0, x1] = o.xRange || [Math.min(...xs), Math.max(...xs)];
  let [y0, y1] = o.yRange || [Math.min(...ys), Math.max(...ys)];
  if (!o.yRange) { const pad = (y1 - y0) * CHART.pad || Math.abs(y1) * CHART.padRel || 1; y0 -= pad; y1 += pad; if (o.yZero) y0 = Math.min(0, y0); }
  const X = x => box.L + box.pw * (x - x0) / (x1 - x0), Y = y => box.T + box.ph * (1 - (y - y0) / (y1 - y0));
  const g = sv('g');
  axes(g, box, ticks(x0, x1, CHART.xTicks), ticks(y0, y1, CHART.yTicks), X, Y, t => fx(t, o.xdp || 0), t => fx(t, o.ydp || 0), o.xLabel, o.yLabel);
  for (const h of o.hlines || []) g.append(sv('line', { x1: box.L, y1: Y(h.y), x2: box.L + box.pw, y2: Y(h.y), stroke: COLOR.fail, 'stroke-dasharray': CHART.hlineDash, 'stroke-width': CHART.hlineW }));
  for (const s of o.series) {
    if (s.pts.length < 2) continue;
    g.append(sv('polyline', { points: s.pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' '), fill: 'none', stroke: s.color, 'stroke-width': s.width || CHART.lineW, 'stroke-dasharray': s.dash || null }));
  }
  for (const m of o.marks || []) g.append(sv('circle', { cx: X(m.x), cy: Y(m.y), r: CHART.markR, fill: m.color || COLOR.fail }));
  return pxSvg(W, H, o.aria || (o.yLabel + ' against ' + o.xLabel), g);
}

/** Line chart drawn at the width it is shown, with its key in HTML (labels never sit on the curves). */
function lineChart(o, id) {
  const key = [];
  for (const s of o.series) if (s.label) key.push(el('span', null, keyLine(s), ' ', mt(s.label)));
  for (const m of o.marks || []) if (m.label) key.push(el('span', null, keyDot(m.color || COLOR.fail), ' ', mt(m.label)));
  for (const h of o.hlines || []) if (h.label) key.push(el('span', null, keyLine({ color: COLOR.fail, dash: CHART.hlineDash }), ' ', mt(h.label)));
  return el('div', { class: 'chartwrap' }, figHolder(w => lineChartSvg(o, w), id), key.length ? el('div', { class: 'chartkey' }, key) : null);
}

/** Small legend swatch for a series. */
function keyLine(s) {
  return sv('svg', { width: CHART.keyW, height: CHART.keyH, 'aria-hidden': 'true' }, sv('line', { x1: 0, y1: CHART.keyH / 2, x2: CHART.keyW, y2: CHART.keyH / 2, stroke: s.color, 'stroke-width': CHART.lineW, 'stroke-dasharray': s.dash || null }));
}

/** Small legend dot for a mark. */
function keyDot(color) {
  return sv('svg', { width: CHART.keyH, height: CHART.keyH, 'aria-hidden': 'true' }, sv('circle', { cx: CHART.keyH / 2, cy: CHART.keyH / 2, r: CHART.keyH / 2 - 1, fill: color }));
}
// ── END CHARTS ───────────────────────────────────────────────────────────────────────────────────

// ── VIEW: B–H CHART ──────────────────────────────────────────────────────────────────────────────

/** Operating points of the air gap and the iron parts. */
function bhPoints(r) {
  if (!r.op) return [];
  const m = r.op.mag, d = r.d, gm = r.gm;
  return [
    { id: 'gap', name: 'Air gap', curve: null, B: m.B_g, H: m.B_g / MU0, len: gm.k_c * d.g, lenWord: 'k_{c} g, gap length with the slot effect', F: m.F_gap },
    { id: 'teeth', name: 'Teeth', curve: d.armatureSteel, B: m.B_t, H: m.H_t, len: d.d_s, F: m.H_t * d.d_s },
    { id: 'core', name: 'Armature core', curve: d.armatureSteel, B: m.B_c, H: m.H_c, len: gm.l_c, F: m.F_c },
    { id: 'pole', name: 'Pole body', curve: d.poleSteel, B: m.B_p, H: m.H_p, len: d.h_p, F: m.F_p },
    { id: 'frame', name: 'Frame', curve: d.frameSteel, B: m.B_y, H: m.H_y, len: gm.l_y, F: m.F_y }
  ];
}

/** Colour of a B–H point (air for the gap). */
function bhColor(p) { return p.curve ? CURVE_STYLE[p.curve].color : AIR_STYLE.color; }

/** Label for an H tick on the log axis (10, 100, 1k, …, 1M). */
function hTickText(h) {
  return h >= H_MEGA ? fx(h / H_MEGA, 0) + 'M' : h >= H_KILO ? fx(h / H_KILO, 0) + 'k' : fx(h, 0);
}

/** B–H chart SVG at width W px, with point names in the right margin. */
function bhSvg(r, pts, W) {
  const log = state.bhLog;
  const H = BH.H;
  const box = { L: CHART.L, T: CHART.T, pw: W - CHART.L - CHART.rightLabels, ph: H - CHART.T - CHART.B, H };
  const iron = pts.filter(p => p.curve);
  const hMax = log ? BH.logH[1] : Math.max(BH.linHMin, ...iron.map(p => p.H * BH.linHead));
  const [lg0, lg1] = BH.logH.map(Math.log10);
  const X = h => log ? box.L + box.pw * (Math.log10(Math.max(h, BH.logH[0])) - lg0) / (lg1 - lg0) : box.L + box.pw * h / hMax;
  const Y = b => box.T + box.ph * (1 - b / BH.bMax);
  const g = sv('g');
  const xt = log ? Array.from({ length: lg1 - lg0 + 1 }, (_, i) => Math.pow(DECADE, lg0 + i)) : Array.from({ length: BH.linSteps + 1 }, (_, i) => hMax * i / BH.linSteps);
  const yt = ticks(0, BH.bMax, BH.bMax / BH.bStep);
  axes(g, box, xt, yt, X, Y, h => log ? hTickText(h) : hTickText(Math.round(h)), b => fx(b, 1),
    'Field intensity H (A/m), ' + (log ? 'log scale' : 'linear scale'), 'Flux density B (T)');
  const clipId = 'bhclip';
  g.append(sv('defs', null, sv('clipPath', { id: clipId }, sv('rect', { x: box.L, y: box.T, width: box.pw, height: box.ph }))));
  const clip = 'url(#' + clipId + ')';
  for (const [name, c] of Object.entries(BH_CURVES)) {               // data part, then its slope-of-air extension (thinner)
    const st = CURVE_STYLE[name];
    const top = c.B[c.B.length - 1];
    const line = (bs, wdt) => g.append(sv('polyline', { points: bs.map(b => X(hFromB(name, b)) + ',' + Y(b)).join(' '), fill: 'none', stroke: st.color, 'stroke-width': wdt, 'stroke-dasharray': st.dash || null, 'clip-path': clip }));
    line(c.B.slice(1), BH.curveW);
    line([top, BH.bMax], BH.curveW / 2);
  }
  if (log) {                                                           // air: B = μ0 H
    const hs = xt.flatMap((h, i) => i < xt.length - 1 ? CHART.nice.slice(0, -1).map(f => h * f) : [h]);
    g.append(sv('polyline', { points: hs.map(h => X(h) + ',' + Y(MU0 * h)).join(' '), fill: 'none', stroke: AIR_STYLE.color, 'stroke-width': BH.airW, 'stroke-dasharray': AIR_STYLE.dash, 'clip-path': clip }));
  }
  const showPts = log ? pts : iron;
  for (const p of showPts) {
    const on = state.bhSel === p.id, c = bhColor(p);
    g.append(sv('circle', { cx: X(p.H), cy: Y(p.B), r: on ? BH.ptRSel : BH.ptR, fill: on ? c : COLOR.white, stroke: c, 'stroke-width': BH.ptStroke, class: 'part',
      onclick: () => { state.bhSel = p.id; renderView(); } }));
  }
  const svg = pxSvg(W, H, 'B–H curves with the operating point of the air gap and each iron part', g);
  leaderLabels(svg, showPts.map(p => ({ text: p.name, x: X(p.H), y: Y(p.B), color: COLOR.ink })), box.L + box.pw + CHART.tickGap * 2, box.T + FONT.label, box.T + box.ph);
  return svg;
}

/** B–H view: chart, curve key, point buttons and readout, ampere-turn table. */
function viewBH(r) {
  const pts = bhPoints(r);
  const log = state.bhLog;
  const legend = el('div', { class: 'legend' }, el('strong', null, 'Curves'),
    Object.keys(BH_CURVES).map(n => el('span', null, keyLine(CURVE_STYLE[n]), ' ', CURVE_STYLE[n].name)),
    log ? el('span', null, keyLine(AIR_STYLE), ' ', AIR_STYLE.name) : null);
  const sel = pts.find(p => p.id === state.bhSel);
  const m = r.op ? r.op.mag : null;
  const teethAT = m ? m.H_t * r.d.d_s : 0;
  const atTable = m ? el('table', null, headRow(['Part', 'A-t per pole']),
    el('tbody', null,
      el('tr', null, el('td', null, mt('Air gap B_{g} k_{c} g / μ₀')), el('td', { class: 'n' }, fx(m.F_gap, 0))),
      el('tr', null, el('td', null, mt('Teeth H_{t} d_{s}')), el('td', { class: 'n' }, fx(teethAT, 0))),
      el('tr', null, el('td', null, mt('Extra for armature reaction (the rest of F_{gt})')), el('td', { class: 'n' }, fx(m.F_gt - m.F_gap - teethAT, 0))),
      el('tr', null, el('td', null, mt('Gap and teeth F_{gt}, sum of the three above')), el('td', { class: 'n' }, fx(m.F_gt, 0))),
      el('tr', null, el('td', null, 'Armature core'), el('td', { class: 'n' }, fx(m.F_c, 0))),
      el('tr', null, el('td', null, 'Pole body'), el('td', { class: 'n' }, fx(m.F_p, 0))),
      el('tr', null, el('td', null, 'Frame'), el('td', { class: 'n' }, fx(m.F_y, 0))),
      el('tr', null, el('td', null, mt('Sum = N_{F} I_{F}')), el('td', { class: 'n' }, fx(m.F_gt + m.F_c + m.F_p + m.F_y, 0) + ' = ' + fx(r.op.NI, 0))))) : null;
  const side = el('div', null, legend,
    el('div', { class: 'toolbar' }, el('button', { type: 'button', id: 'bhScale', onclick: () => { state.bhLog = !state.bhLog; renderView(); } },
      log ? 'Switch to linear H' : 'Switch to log H')),
    el('div', { class: 'legend' }, el('strong', null, 'Click a point'), pts.map(p => el('button', { type: 'button', id: 'bh-' + p.id, 'aria-pressed': String(state.bhSel === p.id),
      onclick: () => { state.bhSel = p.id; renderView(); } }, p.name))),
    sel ? el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, sel.name),
      kvList([['B', fx(sel.B, DP_SHOWN.B) + ' T'], ['H', fx(sel.H, 0) + ' A/m'], [sel.lenWord || 'Path length per pole', mmIn(sel.len, sel.curve ? DP.mm : DP_SHOWN.mmHundredth)],
        ['Ampere-turns', fx(sel.F, 0) + ' A-t'], ['Material', sel.curve ? BH_CURVES[sel.curve].label : 'air, B = μ₀H']])) : null,
    atTable);
  return el('div', { class: 'figwrap' }, el('div', null, r.op ? figHolder(w => bhSvg(r, pts, w)) : null,
    el('p', { class: 'caption' }, r.op ? 'Operating points at ' + hpNow() + ' hp, from the magnetic-circuit model (first order, with armature reaction by Simpson\'s rule). The teeth point uses the average tooth flux density. ' +
      'Above the end of its measured data each curve is continued with the slope of air (drawn thinner) and the result is flagged.' +
      (log ? '' : ' The air-gap point is far off this scale (H = ' + fx(pts[0].H, 0) + ' A/m): switch to log H to see it.')
      : 'This design does not run at ' + hpNow() + ' hp, so there are no operating points.')), side);
}
// ── END VIEW: B–H CHART ──────────────────────────────────────────────────────────────────────────

// ── TESTS: STATE AND RUN ─────────────────────────────────────────────────────────────────────────
const CURVE_QTY = {
  n: { label: 'Speed n (rpm)', f: o => o.n, dp: 0 },
  I_L: { label: 'Line current I_L (A)', f: o => o.I_L, dp: 1 },
  torque: { label: 'Torque (N·m)', f: o => o.torque, dp: 1 },
  eta: { label: 'Efficiency (%)', f: o => o.eta * PER_CENT, dp: 1 }
};
const tests = { key: null, res: null, prev: null, running: false, job: null, then: null };
const bench = { load: RATED_PERCENT, vt: REFERENCE_DESIGN.V_T, radd: 0, qty: 'n', key: null, op: null, err: null,
  curveKey: null, curve: null, curveJob: null, curveWant: null, raf: 0, flow: 'P_out' };
const refRun = { res: null, job: null };   // the reference motor's own test program (for its score)

/** Key of the design on screen (for stale results). */
function designKey() { return JSON.stringify(shown().ch); }

/** Run the full test program on the design on screen, a slice at a time; then redraw (and call then, if given). */
function runTests(then) {
  if (then) tests.then = then;
  if (tests.running) { renderView(); return; }
  const r = shown(), key = designKey();
  tests.running = true;
  renderView();
  tests.job = startJob(testProgramSteps(r.d), (res, err) => {
    if (tests.res && tests.key !== key) tests.prev = tests.res;
    tests.res = err ? { error: err.message } : Object.assign(res, { ch: r.ch });
    tests.key = key; tests.running = false; tests.job = null;
    if (key === JSON.stringify(REFERENCE_CHOICE) && !err) refRun.res = res;
    const next = tests.then; tests.then = null;
    if (next) next(); else if (!state.dataOpen) renderView();
  });
}

/** Run the reference motor's test program in the background once (for its trial score). */
function startReferenceRun() {
  if (refRun.res || refRun.job) return;
  refRun.job = startJob(testProgramSteps(REFERENCE_DESIGN), (res) => {
    refRun.res = res; refRun.job = null;
    if (state.dataOpen === 'data') redrawDataPage();
    else if (!state.dataOpen && (state.view === 'tests' || state.view === 'homework')) renderView();
  });
}

/** The reference motor's trial score in words (or that it is still being calculated). */
function refScoreText() { return refRun.res && refRun.res.score.total !== null ? fx(refRun.res.score.total, 1) : '(being calculated)'; }

/** Bench operating point at the knob settings (one solve). */
function benchSolve() {
  const r = shown();
  const key = designKey() + '|' + bench.load + '|' + bench.vt + '|' + bench.radd;
  if (bench.key === key) return;
  bench.key = key;
  try { bench.op = atShaftPower(r.d, r.d.P_rated_W * bench.load / PER_CENT, { V_T: bench.vt, R_add: bench.radd }); bench.err = null; }
  catch (e) { bench.op = null; bench.err = e.message; }
}

/** Generator: the load run at the knob voltage and field resistance, one solve per step. */
function* benchCurveSteps(d, vt, radd) {
  const out = [];
  for (const p of LOAD_RUN_PERCENTS) {
    const t = tryPoint(() => atShaftPower(d, d.P_rated_W * p / PER_CENT, { V_T: vt, R_add: radd }));
    out.push({ p, op: t.op, err: t.err });
    yield;
  }
  return out;
}

/** Make sure the live curve is for the knob settings; compute it in the background when not. */
function benchCurveEnsure() {
  const key = designKey() + '|' + bench.vt + '|' + bench.radd;
  if (bench.curveKey === key || bench.curveWant === key) return;
  if (bench.curveJob) bench.curveJob.cancel();
  bench.curveWant = key;
  bench.curveJob = startJob(benchCurveSteps(shown().d, bench.vt, bench.radd), res => {
    bench.curve = res; bench.curveKey = key; bench.curveWant = null; bench.curveJob = null;
    benchChartRedraw();
  });
}

/** Problems at a bench point, in plain words (never silent). */
function benchWarnings(d, op) {
  const out = [];
  const a = classCheck(d, op.dT_A), f = classCheck(d, op.dT_F);
  if (!a.ok) out.push('Armature winding too hot if held here: hot spot ' + fx(a.hot, 0) + ' °C (Class ' + d.insulationClass + ' limit ' + a.hotLimit + ' °C).');
  if (!f.ok) out.push('Field coil too hot if held here: hot spot ' + fx(f.hot, 0) + ' °C (limit ' + f.hotLimit + ' °C).');
  if (op.e_r > LIGHT_SPARKING_E_R) out.push('More than light sparking at the brushes: e_r = ' + fx(op.e_r, DP.V) + ' V (light sparking up to ' + fx(LIGHT_SPARKING_E_R, 1) + ' V).');
  if (op.v_rotor > LIMITS.rotorSpeedMax) out.push('Rotor surface speed ' + fx(op.v_rotor, DP.speed_mps) + ' m/s is over ' + LIMITS.rotorSpeedMax + ' m/s.');
  if (op.mag.tipReversed) out.push('Heavy overload: the armature reaction X exceeds F_gt, so the flux at one pole tip reverses (the model treats Φ(F) as odd).');
  return out;
}
// ── END TESTS: STATE AND RUN ─────────────────────────────────────────────────────────────────────

// ── VIEW: TEST BENCH ─────────────────────────────────────────────────────────────────────────────

/** Slider with label and live value; input and change both update the bench in place (the slider is never rebuilt). */
function knob(id, label, range, key, unit) {
  const words = v => fx(v, 0) + ' ' + unit;
  const out = el('output', { for: id, id: id + 'Out' }, words(bench[key]));
  /** Slider moved: store the new value, show it in words, and redraw the bench once (a repeat value draws nothing). */
  const act = e => {
    const v = Number(e.target.value);
    if (v === bench[key]) return;                                         // change after input: nothing new to draw
    bench[key] = v;
    out.textContent = words(v);
    e.target.setAttribute('aria-valuetext', words(v));
    benchLater();
  };
  return el('div', { class: 'knob' }, el('label', { for: id }, mt(label)),
    el('input', { type: 'range', id, min: range[0], max: range[1], step: range[2], value: bench[key], 'aria-valuetext': words(bench[key]), oninput: act, onchange: act }), out);
}

/** Schedule one bench update on the next frame (at most one per frame while a knob moves). */
function benchLater() {
  if (bench.raf) return;
  bench.raf = requestAnimationFrame(() => { bench.raf = 0; benchUpdate(); });
}

/** Update the meters, warnings and chart of the bench in place. */
function benchUpdate() {
  const box = document.getElementById('benchLive');
  if (!box) return;
  const r = shown();
  benchSolve();
  fill(box, benchMeters(r));
  benchCurveEnsure();
  benchChartRedraw();
}

/** Meters and warnings at the knob point. */
function benchMeters(r) {
  const op = bench.op;
  if (!op) return statusBox('fail', 'No operating point at these settings: ' + bench.err + '.');
  const meter = (lbl, v, unit, bad) => el('div', { class: 'meter' + (bad ? ' bad' : '') }, el('div', { class: 'lbl' }, mt(lbl)), el('div', { class: 'val' }, v + ' ' + unit + (bad ? ' !' : '')));
  const warns = benchWarnings(r.d, op);
  return [el('div', { class: 'meters' },
    meter('V_T', fx(op.V_T, 0), 'V'), meter('I_A', fx(op.I_A, DP_SHOWN.current), 'A'), meter('I_F', fx(op.I_F, DP_SHOWN.fieldCurrent), 'A'), meter('I_L', fx(op.I_L, DP_SHOWN.current), 'A'),
    meter('Speed n', fx(op.n, 0), 'rpm', op.v_rotor > LIMITS.rotorSpeedMax), meter('Torque', fx(op.torque, DP_SHOWN.torque), 'N·m'),
    meter('P_out', fx(op.P_out, 0), 'W'), meter('Efficiency', fx(op.eta * PER_CENT, 1), '%'),
    meter('e_r', fx(op.e_r, DP.V), 'V', op.e_r > LIGHT_SPARKING_E_R), meter('Armature rise', fx(op.dT_A, 0), '°C', !classCheck(r.d, op.dT_A).ok),
    meter('Field-coil rise', fx(op.dT_F, 0), '°C', !classCheck(r.d, op.dT_F).ok)),
  warns.length ? el('div', { class: 'status warn', role: 'status' }, light('warn'), el('span', null, warns.join(' '))) : null];
}

/** Redraw the bench chart and its note from the cached curve. */
function benchChartRedraw() {
  const box = document.getElementById('benchChart');
  if (!box) return;
  fill(box, benchChart());
  drawFigures();
}

/** The live chart with its key and a plain note on points that did not solve or are still being calculated. */
function benchChart() {
  const q = CURVE_QTY[bench.qty];
  const op = bench.op;
  const updating = bench.curveWant !== null;
  const curve = bench.curve || [];
  const good = curve.filter(x => x.op);
  const missing = curve.filter(x => !x.op).map(x => fx(x.p, 1) + ' %');
  const series = [{ pts: good.map(x => [x.p, q.f(x.op)]), color: COLOR.accent, label: 'This design at ' + fx(bench.vt, 0) + ' V, ' + fx(bench.radd, 0) + ' Ω added' + (updating ? ' (updating…)' : '') }];
  if (tests.prev && tests.prev.run) series.push({ pts: tests.prev.run.filter(x => x.op).map(x => [x.percent, q.f(x.op)]), color: COLOR.prev, dash: '6 4', label: 'Previous tested design (' + fx(REFERENCE_DESIGN.V_T, 0) + ' V, no added resistance)' });
  const marks = op ? [{ x: bench.load, y: q.f(op), label: 'Knob point: ' + fx(q.f(op), q.dp) + ' at ' + bench.load + ' % load' }] : [];
  return [lineChart({ series, marks, xRange: [BENCH_RANGES.load[0], BENCH_RANGES.load[1]], xLabel: 'Load (% of rated ' + hpNow() + ' hp shaft power)', yLabel: q.label, ydp: q.dp, yZero: bench.qty !== 'n' }),
    el('p', { class: 'note', 'aria-live': 'polite' }, updating ? 'Updating the curve for the new knob settings…' : '',
      missing.length ? 'The motor does not run at ' + missing.join(', ') + ' load with these settings, so the curve stops there (those points did not solve).' : '')];
}

/** Test bench: knobs, meters and live curves; knobs change only the meters and chart. */
function viewBench(r) {
  if (!r.op) return statusBox('fail', 'This design does not run at ' + hpNow() + ' hp (' + (r.err || 'not solved') + '), so it cannot go on the bench. Fix the red checks first.');
  benchSolve();
  benchCurveEnsure();
  const knobs = el('div', { class: 'knobs' },
    knob('kLoad', 'Load (% of ' + hpNow() + ' hp)', BENCH_RANGES.load, 'load', '%'),
    knob('kVt', 'Supply voltage V_T', BENCH_RANGES.vt, 'vt', 'V'),
    knob('kRadd', 'Field rheostat (added to R_F)', BENCH_RANGES.radd, 'radd', 'Ω'));
  const qbtns = el('div', { class: 'toolbar', role: 'group', 'aria-label': 'Curve to show' }, Object.entries(CURVE_QTY).map(([k, v]) =>
    el('button', { type: 'button', id: 'q-' + k, 'aria-pressed': String(bench.qty === k), onclick: () => { bench.qty = k; renderView(); } }, mt(v.label.replace(/ \(.*/, '')))));
  return el('div', { class: 'benchgrid' }, el('div', null, knobs, el('div', { id: 'benchLive', 'aria-live': 'polite' }, benchMeters(r))),
    el('div', null, qbtns, el('div', { id: 'benchChart' }, benchChart()),
      el('p', { class: 'caption' }, 'Live curve: the load run from 0 to ' + BENCH_RANGES.load[1] + ' % at the knob voltage and field resistance; the dot is the knob point. Temperatures are steady-state values, as if the motor were held at that point. ' +
        'The supply range is ±' + fx((VOLTAGE_TEST_FACTORS[1] - 1) * PER_CENT, 0) + ' % of ' + fx(REFERENCE_DESIGN.V_T, 0) + ' V; the rheostat range follows the field-weakening test.')));
}
// ── END VIEW: TEST BENCH ─────────────────────────────────────────────────────────────────────────

// ── VIEW: POWER FLOW ─────────────────────────────────────────────────────────────────────────────

/** Loss bands of an operating point, each with its equation and live values. */
function flowBands(d, op, R_add) {
  const L = op.losses, n = op.n, om = n * RPM_TO_RAD_S;
  const coil = op.I_F * op.I_F * op.R_F;
  const rheo = L.P_field - coil;                                         // V_T I_F = I_F² (R_F + R_add)
  const f = armatureFrequency(d, n);
  return [
    { id: 'P_fieldCoil', name: 'Field coil', W: coil, eq: 'P = I_{F}² R_{F} = ' + fx(op.I_F, DP_SHOWN.fieldCurrent) + '² × ' + fx(op.R_F, 1) + ' Ω = ' + fx(coil, 1) + ' W' },
    { id: 'P_rheostat', name: 'Field rheostat', W: rheo, eq: 'P = I_{F}² R_{add} = ' + fx(op.I_F, DP_SHOWN.fieldCurrent) + '² × ' + fx(R_add, 0) + ' Ω = ' + fx(rheo, 1) + ' W (the shunt-field circuit takes V_{T} I_{F} = ' + fx(L.P_field, 1) + ' W in all)' },
    { id: 'P_cu', name: 'Armature copper', W: L.P_cu, eq: 'P = I_{A}² R_{A} = ' + fx(op.I_A, DP_SHOWN.current) + '² × ' + fx(op.R_A, DP_SHOWN.ohm) + ' Ω = ' + fx(L.P_cu, 1) + ' W' },
    { id: 'P_contact', name: 'Brush contact', W: L.P_contact, eq: 'P = V_{BD} I_{A} = ' + fx(d.V_BD, 1) + ' V × ' + fx(op.I_A, DP_SHOWN.current) + ' A = ' + fx(L.P_contact, 1) + ' W' },
    { id: 'P_core', name: 'Core', W: L.P_core, eq: 'P = ' + fx(CORE_LOSS_BUILD_FACTOR, 1) + ' × ' + CORE_LOSS_M19_1T_60HZ + ' W/kg × B² × (f/' + CORE_LOSS_REF_FREQ_HZ + ')^{' + CORE_LOSS_FREQ_EXPONENT + '} × mass, f = Pn/' + RPM_TO_HZ_PER_POLE_PAIR + ' = ' + fx(f, DP.Hz) +
      ' Hz: teeth ' + fx(L.P_coreTeeth, 1) + ' W (B_{t} ' + fx(op.mag.B_t, DP.T) + ' T) + core ' + fx(L.P_coreBack, 1) + ' W (B_{c} ' + fx(op.mag.B_c, DP.T) + ' T) = ' + fx(L.P_core, 1) + ' W' },
    { id: 'P_bearing', name: 'Bearings', W: L.P_bearing, eq: 'P = ½ μ_{b} F_{b} d_{b} ω = ' + BEARING_HALF + ' × ' + d.mu_b + ' × ' + d.F_b + ' N × ' + fx(d.d_b, DP_SHOWN.length_m) + ' m × ' + fx(om, 1) + ' rad/s = ' + fx(L.P_bearing, 1) + ' W' },
    { id: 'P_wind', name: 'Windage, rotor and fan', W: L.P_rotor + L.P_fan, eq: 'Rotor k_{r} C_{f} π ρ ω³ r⁴ L = ' + fx(L.P_rotor, 1) + ' W; fan Q Δp/η_{fan} (n/' + d.n_rated_rpm + ')³ = ' + fx(d.Q_fan, DP_SHOWN.flow) + ' × ' + d.dp_fan + ' / ' + d.eta_fan +
      ' × (' + fx(n, 0) + '/' + d.n_rated_rpm + ')³ = ' + fx(L.P_fan, 1) + ' W' },
    { id: 'P_brushFric', name: 'Brush friction', W: L.P_brushFric, eq: 'P = μ p A v × ' + d.brushArms + ' brushes = ' + d.mu_brush + ' × ' + fx(d.p_spring / PA_PER_KPA, 0) + ' kPa × ' + fx(d.t_brush * d.w_brush * M2_TO_MM2, 0) + ' mm² × ' +
      fx(commutatorSpeed(d, n), DP_SHOWN.commSpeed) + ' m/s × ' + d.brushArms + ' = ' + fx(L.P_brushFric, 1) + ' W' },
    { id: 'P_stray', name: 'Stray load', W: L.P_stray, eq: 'P = ' + fx(d.stray_frac * PER_CENT, 0) + ' % × ' + fx(d.P_rated_W, 0) + ' W × (I_{A}/' + d.stray_I_ref + ' A)² × (n/' + d.stray_n_ref + ') = ' + fx(d.stray_frac * d.P_rated_W, 1) +
      ' × (' + fx(op.I_A, DP_SHOWN.current) + '/' + d.stray_I_ref + ')² × (' + fx(n, 0) + '/' + d.stray_n_ref + ') = ' + fx(L.P_stray, 1) + ' W' },
    { id: 'P_out', name: 'Shaft output', W: op.P_out, out: true, eq: 'P_{out} = E_{A} I_{A} − core − friction − windage − stray = ' + fx(op.E_A, 1) + ' V × ' + fx(op.I_A, DP_SHOWN.current) + ' A − … = ' + fx(op.P_out, 0) + ' W; torque = P_{out}/ω = ' + fx(op.torque, DP_SHOWN.torque) + ' N·m' }
  ];
}

/** Power-flow drawing at width W px: input splits into each loss (numbered) and the output; band widths to scale. */
function flowSvg(op, bands, W) {
  const losses = bands.filter(b => !b.out);
  const colW = Math.max(FLOW.minCol, (W - 2 * FIG.pad - FLOW.inputW - FLOW.arrow - FIG.labelCol) / losses.length);
  const k = FLOW.thick / op.P_in, y0 = FLOW.top, yLow = y0 + FLOW.thick + FLOW.drop;
  const g = sv('g');
  g.append(svText({ x: FIG.pad, y: y0 - FIG.dimGap, 'font-size': FONT.label }, 'Input V_T I_L = ' + fx(op.V_T, 0) + ' V × ' + fx(op.I_L, DP_SHOWN.current) + ' A = ' + fx(op.P_in, 0) + ' W'));
  g.append(sv('rect', { x: FIG.pad, y: y0, width: FLOW.inputW, height: FLOW.thick, fill: COLOR.flowMain }));
  let th = FLOW.thick, x = FIG.pad + FLOW.inputW;
  losses.forEach((b, i) => {
    const t = Math.max(b.W * k, 0);
    const on = bench.flow === b.id;
    g.append(sv('rect', { x, y: y0, width: colW, height: th, fill: COLOR.flowMain }));
    g.append(sv('rect', { x: x + colW - t, y: y0 + th - t, width: Math.max(t, FLOW.tinyW), height: yLow - (y0 + th - t), fill: on ? COLOR.fail : COLOR.flowLoss, class: 'part',
      onclick: () => { bench.flow = b.id; renderView(); } }));
    g.append(sv('line', { x1: x + colW - t / 2, y1: y0 + th, x2: x + colW - t / 2, y2: yLow, stroke: on ? COLOR.fail : COLOR.flowLossEdge, 'stroke-width': FIG.thinStroke }));
    g.append(sv('text', { x: x + colW - t / 2, y: yLow + FONT.label + FIG.dimTick, 'font-size': FONT.label, 'text-anchor': 'middle', 'font-weight': on ? 'bold' : null }, String(i + 1)));
    th -= t; x += colW;
  });
  const xEnd = x + FLOW.arrow;
  g.append(sv('path', { d: 'M' + x + ' ' + y0 + ' L' + xEnd + ' ' + y0 + ' L' + (xEnd + FLOW.arrow) + ' ' + (y0 + th / 2) + ' L' + xEnd + ' ' + (y0 + th) + ' L' + x + ' ' + (y0 + th) + ' Z',
    fill: bench.flow === 'P_out' ? COLOR.accent : COLOR.flowOut, class: 'part', onclick: () => { bench.flow = 'P_out'; renderView(); } }));
  g.append(sv('text', { x: xEnd + FLOW.arrow + FIG.dimTick, y: y0 + th / 2 + FONT.label * TEXT_MID, 'font-size': FONT.label }, 'Output ' + fx(op.P_out, 0) + ' W'));
  return pxSvg(W, yLow + FONT.label + FIG.dimTick + FIG.pad, 'Power flow at ' + bench.load + ' % load: input ' + fx(op.P_in, 0) + ' W, output ' + fx(op.P_out, 0) + ' W; losses numbered as in the list', g);
}

/** Power-flow view at the bench knob point. */
function viewFlow(r) {
  if (!r.op) return statusBox('fail', 'This design does not run at ' + hpNow() + ' hp, so there is no power flow to draw.');
  benchSolve();
  const op = bench.op || r.op;
  const radd = bench.op ? bench.radd : 0;
  const bands = flowBands(r.d, op, radd);
  const losses = bands.filter(b => !b.out);
  const sel = bands.find(b => b.id === bench.flow) || bands.find(b => b.out);
  const sum = losses.reduce((a, b) => a + b.W, 0);
  const side = el('div', null, el('div', { class: 'legend' }, el('strong', null, 'Click a band'),
    bands.map((b, i) => el('button', { type: 'button', id: 'flow-' + b.id, 'aria-pressed': String(sel.id === b.id), onclick: () => { bench.flow = b.id; renderView(); } },
      b.out ? null : el('span', { class: 'bandno', 'aria-hidden': 'true' }, String(i + 1)), b.name + ': ' + fx(b.W, 1) + ' W'))),
  el('div', { class: 'readout', 'aria-live': 'polite' }, el('strong', null, sel.name), el('div', { class: 'eq' }, mt(sel.eq))),
  el('p', { class: 'note' }, 'Losses ' + fx(sum, 1) + ' W + output ' + fx(op.P_out, 1) + ' W = ' + fx(sum + op.P_out, 1) + ' W; input ' + fx(op.P_in, 1) + ' W. Efficiency ' + fx(op.eta * PER_CENT, 1) + ' %.'));
  return [el('p', null, 'Operating point from the test bench knobs: ' + bench.load + ' % load, ' + fx(op.V_T, 0) + ' V, ' + fx(radd, 0) + ' Ω added to the field.' +
      (bench.op ? '' : ' (The knob point does not solve, so rated load is shown.)')),
    el('div', { class: 'figwrap' }, el('div', null, figHolder(w => flowSvg(op, bands, w)), el('p', { class: 'caption' }, 'Band widths are to scale with power. Losses are numbered as in the list; losses of a few watts are thinner than a line, and their values are in the list.')), side)];
}
// ── END VIEW: POWER FLOW ─────────────────────────────────────────────────────────────────────────

// ── VIEW: TESTS AND SCORE ────────────────────────────────────────────────────────────────────────
// The "Reference motor" column quotes the design reference's printed values for the reference motor.
const PRINTED_REF = {
  closes: 'y_c = 58 or 59', fit: '1.9 mm (0.075 in) to spare at the field coil', insulation: '1,480 V', resist: 'R_A 0.472 Ω, R_F 343 Ω',
  deflection: '0.008 mm (0.0003 in) in a 1.2 mm (0.047 in) gap', mag: '109 V at 0.2 A, 202 V at 0.4 A, 232 V at 0.587 A', noLoad: '1,791 rpm, 0.90 A',
  overspeed: '2,190 rpm, 18 m/s', loadRun: '1,757 rpm, 89.5 %', regulation: '1.9 %; speed rises above full load', commutation: 'e_r 0.26 V at full load',
  heat: 'armature 26 °C, field 54 °C rise', coldHot: '1,684 rpm cold, 1,757 rpm hot', voltage: '1,635 rpm at I_A 17.5 A; 1,886 rpm at I_A 16.3 A',
  weakening: '100 Ω: 1,918 rpm; 200 Ω: 2,112 rpm; 400 Ω: 2,633 rpm'
};
const MAG_TABLE_IF = [0.2, 0.4];       // A, magnetization points quoted in the table (as printed)

/** Row of a test table; pass is true, false, 'warn' or null (shown, not judged). */
function trow(test, result, pass, ref) {
  return el('tr', { class: pass === false ? 'fail' : pass === 'warn' ? 'warn' : '' }, el('td', null, mt(test)), el('td', null, mt(result)),
    el('td', null, pass === null ? 'shown, not judged' : pass === 'warn' ? 'see note' : pass ? 'pass' : 'fail'), el('td', { class: 'note' }, mt(ref)));
}

/** Test table with a heading. */
function ttable(title, rows) {
  return [el('h3', null, title), el('table', null, headRow(['Test', 'Result', 'Pass', 'Reference ' + REFERENCE_HP + ' hp motor (printed)']), el('tbody', null, rows))];
}

/** Why the certificate cannot be opened now, or null when it can. */
function certBlocked() {
  if (tests.running) return 'The tests are running.';
  if (!tests.res) return 'Run the tests first.';
  if (tests.res.error) return 'The tests stopped, so there is no certificate.';
  if (tests.key !== designKey()) return 'The design has changed since these results: run the tests again.';
  return null;
}

/** Stage 1 rows: build check, with the provisional values shown, not judged. */
function stage1Rows(t) {
  const s1 = t.stage1, d = t.d, chk = t.chk.checks;
  const byId = id => chk.find(c => c.id === id);
  const brush = byId('brushBars'), fillC = byId('slotFill'), core = byId('coreDepth');
  const sh = s1.shaft, fr = s1.frame;
  const nCritEq = sh ? 'n_{crit} = (60/2π) √(g/δ) = ' + fx(sh.nCrit, 0) + ' rpm; wanted at least ' + CRIT_SPEED_MARGIN + ' × the overspeed test speed = ' + fx(sh.nCritRequired, 0) + ' rpm' : '—';
  const frameTxt = 'frame radius ' + mmIn(fr.radius_m) + '; smallest NEMA frame whose shaft height covers it: ' +
    (fr.frame ? fr.frame.name + ' (' + mmIn(fr.frame.height_m) + ')' : 'none up to ' + fr.largest.name + ' (' + mmIn(fr.largest.height_m) + ')') +
    '; commercial ' + hpNow() + ' hp motors use the ' + fr.commercial.name + ' frame (' + mmIn(fr.commercial.height_m) + ')';
  return [
    trow('Winding closes', s1.closes ? 'y_c = ' + s1.pitches.join(' or ') : 'commutator pitch is not a whole number', s1.closes, PRINTED_REF.closes),
    trow('Brushes cover at least m bars', brush.value + ' under the ' + mmIn(d.t_brush) + ' brush (' + brush.limit + ')', brush.status !== 'fail', 'not given'),
    trow('Parts fit', (Number.isFinite(s1.spare) ? mmIn(s1.spare) + ' to spare at the field coil' : 'field coil wider than the frame') + '; slot fill ' + fillC.value + ' (' + fillC.limit + '); core depth ' + core.value,
      s1.fitOk, PRINTED_REF.fit),
    trow('Insulation strength', 'test voltage ' + fx(INSULATION_TEST_BASE_V, 0) + ' V + 2 × ' + d.V_T + ' V = ' + fx(s1.testVoltage, 0) + ' V; slot liner not yet in the data, so not judged', null, PRINTED_REF.insulation),
    trow('Winding resistance at ' + T_COLD_WINDING_C + ' °C', (s1.R_A25 === null ? 'R_A not defined (the winding does not close)' : 'R_A ' + fx(s1.R_A25, DP_SHOWN.ohm) + ' Ω') + ', R_F ' + fx(s1.R_F25, 0) + ' Ω', null, PRINTED_REF.resist),
    trow('Rotor clearance (provisional)', sh ? 'deflection ' + mmIn(sh.delta, DP_SHOWN.deflection_mm, DP_SHOWN.deflection_in) + ' under ' + fx(sh.W, 0) + ' N rotor weight; ' + fx(DEFLECTION_GAP_FRACTION * PER_CENT, 0) + ' % of the gap is ' + mmIn(sh.deltaLimit, DP_SHOWN.mmHundredth) : '—', null, PRINTED_REF.deflection),
    trow('Critical speed (provisional)', nCritEq, null, 'not given'),
    trow('Shaft stress (provisional)', sh ? 'required diameter ' + mmIn(sh.d_req) + ' against the ' + mmIn(sh.d_journal, 0) + ' journal' : '—', null, 'not given'),
    trow('Frame size (provisional, AC T-frame table)', frameTxt, null, '254 frame')];
}

/** Tests and score view. */
function viewTests() {
  const blocked = certBlocked();
  const stale = tests.res && tests.key !== designKey();
  const head = el('div', { class: 'toolbar' },
    el('button', { type: 'button', class: 'primary', id: 'btnRun', disabled: tests.running, onclick: () => runTests() }, tests.running ? 'Running the tests…' : tests.res ? 'Run the tests again' : 'Run the tests'),
    el('button', { type: 'button', id: 'btnCertView', disabled: !!blocked, 'aria-describedby': 'certWhy', onclick: () => togglePage('cert', true) }, 'Test certificate'),
    el('span', { class: 'note', id: 'certWhy', 'aria-live': 'polite' }, tests.running ? 'Running about 40 operating points…' : blocked || ''));
  if (tests.running) return [head, el('p', { role: 'status' }, 'Running the test program on the design shown…')];
  if (!tests.res) return [head, el('p', null, 'Runs the simulated test program on the design shown: build check, no-load tests, load tests and limits, then the trial score.')];
  if (tests.res.error) return [head, statusBox('fail', 'The tests stopped: ' + tests.res.error)];
  const t = tests.res, d = t.d, fl = t.fl;
  const parts = [head];
  if (stale) parts.push(statusBox('warn', 'These results are for an earlier design.'));
  parts.push(scoreBlock(t), failureBlock(t));
  parts.push(ttable('Stage 1: build check', stage1Rows(t)));
  const s2 = t.stage2;
  parts.push(ttable('Stage 2: no load', [
    trow('Magnetization curve at ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm', s2.mag.filter(m => MAG_TABLE_IF.includes(m.I_F)).map(m => fx(m.E, 0) + ' V at ' + m.I_F + ' A').join(', ') +
      (s2.magRated ? ', ' + fx(s2.magRated.E, 0) + ' V at ' + fx(s2.magRated.I_F, DP_SHOWN.fieldCurrent) + ' A' : ''), null, PRINTED_REF.mag),
    trow('No-load run', s2.nl ? fx(s2.nl.n, 0) + ' rpm, line current ' + fx(s2.nl.I_L, DP_SHOWN.current) + ' A' : fl ? s2.nlErr : 'not run: the motor does not reach rated output', null, PRINTED_REF.noLoad),
    trow('Overspeed, ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % for 1 minute', s2.overspeed ? fx(s2.overspeed.n, 0) + ' rpm, ' + fx(s2.overspeed.v, DP.speed_mps) + ' m/s (limit ' + LIMITS.rotorSpeedMax + ' m/s)' : 'not run', s2.overspeed ? s2.overspeed.ok : false, PRINTED_REF.overspeed)]));
  parts.push(el('div', { class: 'twocharts' }, el('div', null, lineChart({ H: CHART.Hsmall, series: [{ pts: s2.mag.map(m => [m.I_F, m.E]), color: COLOR.accent }],
    marks: s2.magRated ? [{ x: s2.magRated.I_F, y: s2.magRated.E, label: 'Rated I_F = ' + fx(s2.magRated.I_F, DP_SHOWN.fieldCurrent) + ' A, ' + fx(s2.magRated.E, 0) + ' V' }] : [],
    xLabel: 'Field current I_F (A)', yLabel: 'E_A at ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm (V)', xdp: 1, yZero: true, aria: 'Magnetization curve' }),
  el('p', { class: 'caption' }, 'Residual magnetism is not modelled (no residual flux in the data), so the curve starts at 0 V.')), heatChart(t)));
  if (fl) {
    const s3 = t.stage3;
    const at = p => t.run.find(x => x.percent === p);
    const top = LOAD_RUN_PERCENTS[LOAD_RUN_PERCENTS.length - 1];
    const steadyTxt = s3.steady ? 'speed falls steadily to ' + STABILITY_TOP_PERCENT + ' %' : 'speed rises somewhere below ' + STABILITY_TOP_PERCENT + ' % load (armature reaction)';
    const erWords = e => e <= LIGHT_SPARKING_E_R ? 'light sparking at most, not a failure' : 'more than light sparking';
    const hotter = t.score && t.score.temp ? t.score.temp.winding : (fl.dT_F >= fl.dT_A ? 'field coil' : 'armature');
    parts.push(ttable('Stage 3: load', [
      trow('Load run, 0 to ' + top + ' %', 'rated: ' + fx(fl.n, 0) + ' rpm, ' + fx(fl.eta * PER_CENT, 1) + ' %' + (at(top) && at(top).op ? '; ' + top + ' %: ' + fx(at(top).op.n, 0) + ' rpm' : '; does not reach ' + top + ' %'), true, PRINTED_REF.loadRun),
      trow('Speed regulation and stability', (s3.SR === null ? '—' : fx(s3.SR * PER_CENT, 1) + ' %') + '; ' + steadyTxt, s3.steady ? true : 'warn', PRINTED_REF.regulation),
      trow('Commutation, ' + COMMUTATION_PERCENTS.join(' % and ') + ' %', s3.commutation.map(c => c.percent + ' %: ' + (c.e_r === null ? 'not reached' : 'e_r ' + fx(c.e_r, DP.V) + ' V, ' + erWords(c.e_r))).join('; '),
        s3.commutation.every(c => c.ok) ? true : 'warn', PRINTED_REF.commutation),
      trow('Heat run', 'armature ' + fx(s3.heat.arm.rise, 0) + ' °C rise (hot spot ' + fx(s3.heat.arm.hot, 0) + ' °C), field coil ' + fx(s3.heat.field.rise, 0) + ' °C rise (hot spot ' + fx(s3.heat.field.hot, 0) + ' °C); Class ' + d.insulationClass +
        '; the ' + hotter + ' is hotter and sets the temperature score', s3.heat.arm.ok && s3.heat.field.ok, PRINTED_REF.heat),
      trow('Cold and hot, rated torque', s3.cold ? fx(s3.cold.n, 0) + ' rpm cold (' + T_COLD_WINDING_C + ' °C), ' + fx(fl.n, 0) + ' rpm hot (' + T_RATED_WINDING_C + ' °C)' : '—', null, PRINTED_REF.coldHot),
      trow('Voltage ' + fx((1 - VOLTAGE_TEST_FACTORS[0]) * PER_CENT, 0) + ' % low and high, rated torque', s3.voltage.map(v => fx(v.k * d.V_T, 0) + ' V: ' + (v.op ? fx(v.op.n, 0) + ' rpm, I_A ' + fx(v.op.I_A, 1) + ' A, I_L ' + fx(v.op.I_L, 1) + ' A' : 'does not run')).join('; '),
        s3.voltage.every(v => v.ok), PRINTED_REF.voltage)]));
    const s4 = t.stage4;
    parts.push(ttable('Stage 4, part 1: field weakening', [
      trow('Field weakening at ' + hpNow() + ' hp', s4.weakening.map(x => x.R + ' Ω: ' + (x.op ? fx(x.op.n, 0) + ' rpm, e_r ' + fx(x.op.e_r, DP.V) + ' V' + (x.stable ? '' : ', speed rises ' + RATED_PERCENT + '→' + STABILITY_TOP_PERCENT + ' %') : 'does not run')).join('; '),
        s4.weakening.every(x => x.op && x.commutates) ? (s4.weakening.every(x => x.stable) ? true : 'warn') : false, PRINTED_REF.weakening)]));
    parts.push(overloadBlock(t));
  }
  return parts;
}

/** Heat-run chart: one thermal mass per winding, rise against time with the class limit; caption gives the armature-rise formula with live values. */
function heatChart(t) {
  if (!t.fl) return null;
  const h = t.stage3.heat, fl = t.fl, d = t.d, c = h.cooling;
  const pts = (rise, tau) => Array.from({ length: CHART.heatPts }, (_, i) => { const m = i * h.minutes / (CHART.heatPts - 1); return [m, rise * (1 - Math.exp(-m * SECONDS_PER_MINUTE / tau))]; });
  const toMin = s => fx(s / SECONDS_PER_MINUTE, 1);
  return el('div', null, lineChart({ H: CHART.Hsmall, xRange: [0, h.minutes], yZero: true,
    series: [{ pts: pts(h.arm.rise, h.tau.tauA_s), color: COLOR.accent, label: 'Armature, τ = ' + toMin(h.tau.tauA_s) + ' min' },
      { pts: pts(h.field.rise, h.tau.tauF_s), color: COLOR.copper, dash: '7 3', label: 'Field coil, τ = ' + toMin(h.tau.tauF_s) + ' min' }],
    hlines: [{ y: h.arm.riseLimit, label: 'Class ' + d.insulationClass + ' rise limit ' + h.arm.riseLimit + ' °C' }],
    xLabel: 'Time at rated load (min)', yLabel: 'Temperature rise (°C)', aria: 'Heat run' }),
  el('p', { class: 'caption' }, 'One thermal mass per winding (armature copper + laminations; one field coil\'s copper), copper ' + C_COPPER + ' and steel ' + C_STEEL + ' J/(kg·°C). Real motors heat more slowly because the poles and frame heat too.'),
  el('div', { class: 'eq small' }, mt('ΔT_{A} = (P_{cu} + P_{core}) / (w_{c} A_{s}) = (' + fx(fl.losses.P_cu, 1) + ' W + ' + fx(fl.losses.P_core, 1) + ' W) / (' + fx(c.w_c, DP_SHOWN.coolCoef) + ' W/(in²·°C) × ' + fx(c.A_s_in2, 0) + ' in²) = ' + fx(fl.dT_A, 1) + ' °C')),
  el('div', { class: 'eq small' }, mt('w_{c} = (' + fx(ARM_COOL_BASE, 0) + ' + v)/' + fx(ARM_COOL_DIV, 0) + ', v = ' + fx(c.v_ftmin, 0) + ' ft/min; A_{s} = π D (L + ' + ARM_SURFACE_LENGTH_ADD_M + ' m) + π D²/4 = ' + fx(c.A_s_m2, DP_SHOWN.area_m2) + ' m² (' + fx(c.A_s_in2, 0) + ' in²)')));
}

/** Points earned per category with metric and ends; temperature names the hotter winding. */
function scoreRows(s) {
  return s.cats.map(c => {
    let val;
    if (c.id === 'stab') val = c.value ? 'falls steadily' : 'rises';
    else if (c.id === 'temp' && s.temp) val = fx(c.value, c.dp) + ': ' + s.temp.winding + ' (armature ' + fx(s.temp.riseA, 0) + ' °C, field coil ' + fx(s.temp.riseF, 0) + ' °C rise, limit ' + s.temp.limit + ' °C)';
    else val = fx(c.value, c.dp) + (c.unit ? ' ' + c.unit : '');
    const ends = c.id === 'stab' ? 'full if it falls steadily to ' + STABILITY_TOP_PERCENT + ' %; half if it rises' : 'full at ' + c.full + ', zero at ' + c.zero + (c.unit && c.id !== 'speed' ? ' ' + c.unit : '');
    return { c, val, ends };
  });
}

/** Text for the amber deduction: how many amber checks, which, and the points they cost (Doug, 21 Dec 2026). */
function amberText(s) {
  const a = s.amber;
  return a.count ? a.count + ' amber: ' + a.checks.map(c => c.label + (isModelFlag(c) ? ' (model-validity flag)' : '')).join('; ') : 'none: every practice check is green';
}

/** Score table rows after the categories: points earned, the amber deduction and the total, so the arithmetic shows (VIS-DSM-046). */
function scoreSumRows(s, withBar) {
  const a = s.amber;
  const pad = cells => (withBar ? cells.concat([el('td')]) : cells);
  const earned = el('tr', { class: 'sum' }, pad([el('td', null, 'Points earned'), el('td'), el('td'), el('td', { class: 'n' }, fx(s.earned, 1) + ' / ' + s.cats.reduce((t, c) => t + c.pts, 0))]));
  const amber = el('tr', a.count ? { class: 'warn' } : null, pad([el('td', null, 'Amber checks'), el('td', null, mt(amberText(s))),
    el('td', null, '−' + a.each + ' points each (course choice, confirmed 22 Dec 2026)'), el('td', { class: 'n' }, (a.pts ? '−' : '') + fx(a.pts, 1))]));
  const total = el('tr', { class: 'sum' }, pad([el('th', null, 'Total (trial score)'), el('td'), el('td'), el('th', { class: 'n' }, fx(s.total, 1))]));
  return [earned, amber, total];
}

/** Note under the score when an amber check is a model-validity flag: the score rests on numbers the tool calls rough (PPR-DSM-038). */
function modelFlagNote(s) {
  const flags = s.amber.checks.filter(isModelFlag);
  return flags.length ? el('p', { class: 'note warnnote' }, mt(flags.map(c => c.label).join('; ') + ' is a model-validity flag, not a usual range: the design is outside the tool\u2019s armature-reaction model, so the speed and flux behind this score are rough.')) : null;
}

/** Gate list: each gate passes, fails (naming the checks and the decisions) or was not tested. */
function gateList(s) {
  return el('ul', { class: 'gates' }, s.gates.map(g => {
    const st = g.notJudged || g.notRun ? 'none' : g.ok ? 'ok' : 'fail';
    const words = g.notJudged ? ': shown, not judged yet' : g.notRun ? ': not tested (the motor does not run)' : g.ok ? ': passes'
      : ': fails — ' + g.failed.map(c => c.label + (c.value ? ' ' + c.value : '')).join('; ') + ' (' + g.decisions.map(decisionName).join('; ') + ')';
    return el('li', null, light(st), ' ', mt(g.label + words));
  }));
}

/** Score card: gates, then categories and the trial total. */
function scoreBlock(t) {
  const s = t.score;
  if (!s.gatesPass) return el('section', { class: 'scorecard' }, el('h3', null, 'Trial score: no score'), el('p', null, 'A design must pass every gate, and so clear every red check, before it earns points.'), gateList(s));
  const rows = scoreRows(s).map(({ c, val, ends }) => el('tr', null, el('td', null, mt(c.name)), el('td', null, mt(val)), el('td', null, ends),
    el('td', { class: 'n' }, fx(c.earned, 1) + ' / ' + c.pts), el('td', null, el('span', { class: 'bar' }, el('span', { class: 'barfill', 'data-w': c.frac })))));
  const card = el('section', { class: 'scorecard' }, el('h3', null, 'Trial score: ' + fx(s.total, 1) + ' of 100'),
    el('p', { class: 'note' }, 'Weights and end points are proposals for the ' + hpNow() + ' hp, ' + fx(t.d.V_T, 0) + ' V rating; the reference motor scores ' + refScoreText() + '. Material prices are placeholders. Scored linearly between the ends.'),
    el('p', { class: 'note' }, 'Each amber check takes ' + s.amber.each + ' points off the total (a course choice, confirmed 22 Dec 2026). A change that adds an amber check can still raise the total if it earns more than ' + s.amber.each + ' points elsewhere: an amber check is a cost to weigh, not a bar.'),
    modelFlagNote(s),
    gateList(s), el('table', null, headRow(['Category', 'Your motor', 'Ends', 'Points', '']), el('tbody', null, rows, scoreSumRows(s, true))));
  card.querySelectorAll('.barfill').forEach(b => { b.style.width = (PER_CENT * Number(b.dataset.w)).toFixed(0) + '%'; });
  return card;
}

/** Failure view: what failed, where, and which decision fixes it (from the checks themselves). */
function failureBlock(t) {
  const fails = [];
  for (const g of t.score.gates) for (const c of g.failed) fails.push({ text: c.label + (c.value ? ': ' + c.value : ''), decision: c.decision, part: partOfCheck(c.id) });
  if (!fails.length) return null;
  return failView('What failed', fails);
}

/** Part of the cross section a check belongs to. */
function partOfCheck(id) {
  return { armRise: 'armature', fieldRise: 'field', coilFit: 'field', coilNeighbour: 'field', coilAxial: 'field', rotorSpeed: 'rotor', coreDepth: 'rotor', slotFill: 'armature' }[id] || null;
}

/** Failure list with jump buttons and the cross section showing the failed parts. */
function failView(title, fails) {
  const hot = new Set(fails.map(f => f.part).filter(Boolean));
  return el('section', { class: 'failview' }, el('h3', null, title),
    el('div', { class: 'figwrap' }, el('ul', null, fails.map(f => el('li', null, mt(f.text), ' ',
      OPEN_DECISIONS.includes(f.decision) ? el('button', { type: 'button', onclick: () => goTo(f.decision) }, 'Go to decision ' + f.decision + ': ' + decision(f.decision).title)
        : el('span', { class: 'note' }, '(decision ' + f.decision + ', locked at the Guided level: fix it through the open decisions)')))),
    hot.size ? el('div', null, sectionSvg(shown(), FIG.compactPx, { hot, compact: true })) : null));
}

/** Overload to failure: what failed first, and the load steps (no prediction asked first; Doug, 20 Dec 2026). */
function overloadBlock(t) {
  const o = t.stage4.overload;
  const box = el('section', { class: 'step' });
  const head = el('h3', null, 'Stage 4, part 2: overload to failure');   // same level as part 1 and Stages 1–3 (VIS-DSM-013)
  const first = o.fails[0];
  box.append(el('p', null, 'The load rises from ' + RATED_PERCENT + ' % in steps of ' + OVERLOAD_STEP_PERCENT + ' % until a part fails.'));
  box.append(el('div', { class: 'status ' + (first ? 'warn' : 'ok'), role: 'status' }, light(first ? 'warn' : 'ok'), el('span', null,
    (first ? 'Failed first at ' + o.failedAt + ' % load: ' + o.fails.map(f => f.what).join('; ') + '.' : 'Nothing failed up to ' + OVERLOAD_MAX_PERCENT + ' % load.'))));
  const skipped = o.steps.filter(s => !s.op).map(s => s.percent + ' %');
  box.append(el('table', null, headRow(['Load', 'I_A', 'Speed', 'Armature rise', 'Field rise', 'e_r']),
    el('tbody', null, o.steps.filter(s => s.op).map(s => el('tr', { class: s.fails.length ? 'fail' : '' }, el('td', null, s.percent + ' %'), el('td', { class: 'n' }, fx(s.op.I_A, 1) + ' A'),
      el('td', { class: 'n' }, fx(s.op.n, 0) + ' rpm'), el('td', { class: 'n' }, fx(s.op.dT_A, 0) + ' °C'), el('td', { class: 'n' }, fx(s.op.dT_F, 0) + ' °C'),
      el('td', { class: 'n' }, fx(s.op.e_r, DP.V) + ' V' + (s.op.e_r > LIGHT_SPARKING_E_R ? ' (more than light sparking)' : '')))))));
  if (skipped.length) box.append(el('p', { class: 'note' }, 'Did not solve (left out of the table): ' + skipped.join(', ') + '.'));
  box.append(el('p', { class: 'caption' }, 'Failure limits (ruling 16 Dec 2026): winding hot spot above ' + INSULATION_CLASSES[t.d.insulationClass].totalC + ' °C (Class ' + t.d.insulationClass +
    ', steady-state temperature at that load), e_r above ' + FAIL_SPARKING_E_R + ' V, rotor surface speed above ' + LIMITS.rotorSpeedMax + ' m/s. Loss of field is left out until a residual flux is given.'));
  if (first) box.append(failView('Where it failed', o.fails.map(f => ({ text: f.what, decision: f.decision, part: f.part }))));
  return [head, box];
}
// ── END VIEW: TESTS AND SCORE ────────────────────────────────────────────────────────────────────

// ── TEST CERTIFICATE ─────────────────────────────────────────────────────────────────────────────

/** One-page certificate: nameplate, measured results, score (or the failed gates) and the homework. */
function renderCertificate() {
  const page = document.getElementById('certPage');
  const back = el('button', { type: 'button', onclick: () => togglePage('cert', false) }, 'Back to the design');
  const blocked = certBlocked();
  if (blocked) { fill(page, el('p', null, blocked), back); return; }
  const t = tests.res, fl = t.fl, s = t.score, d = t.d, w = t.w;
  const ins = INSULATION_CLASSES[d.insulationClass];
  const measured = fl ? [['R_{A}, R_{F} at ' + T_COLD_WINDING_C + ' °C', (t.stage1.R_A25 === null ? 'R_A not defined' : fx(t.stage1.R_A25, DP_SHOWN.ohm) + ' Ω') + ', ' + fx(t.stage1.R_F25, 0) + ' Ω'],
    ['No load', t.stage2.nl ? fx(t.stage2.nl.n, 0) + ' rpm, I_{L} ' + fx(t.stage2.nl.I_L, DP_SHOWN.current) + ' A' : '—'],
    ['Rated load', fx(fl.n, 0) + ' rpm, ' + fx(fl.torque, DP_SHOWN.torque) + ' N·m, I_{A} ' + fx(fl.I_A, DP_SHOWN.current) + ' A, E_{A} ' + fx(fl.E_A, 1) + ' V'],
    ['Speed regulation', (t.stage3.SR === null ? '—' : fx(t.stage3.SR * PER_CENT, 1) + ' %') + (t.stage3.steady ? '' : ' (but the speed rises somewhere below ' + STABILITY_TOP_PERCENT + ' % load: armature reaction)')],
    ['Commutation e_{r}', t.stage3.commutation.map(c => c.percent + ' %: ' + (c.e_r === null ? '—' : fx(c.e_r, DP.V) + ' V')).join(', ')],
    ['Temperature rise', 'armature ' + fx(fl.dT_A, 0) + ' °C, field coil ' + fx(fl.dT_F, 0) + ' °C (Class ' + d.insulationClass + ' limit ' + ins.riseC + ' °C)'],
    ['Overspeed ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' %', fx(t.stage2.overspeed.n, 0) + ' rpm, ' + fx(t.stage2.overspeed.v, DP.speed_mps) + ' m/s'],
    ['Weight', fx(fl.masses.total, 1) + ' kg'], ['Volts per bar', fx(voltsPerBar(d, w, d.V_T), DP.vpb) + ' V'],
    ['Overload', t.stage4.overload.failedAt ? 'first failure at ' + t.stage4.overload.failedAt + ' %: ' + t.stage4.overload.fails[0].what : 'no failure up to ' + OVERLOAD_MAX_PERCENT + ' %']]
    : [['Rated load', 'not reached: ' + (t.err || 'not solved')]];
  const failedGates = s.gates.filter(g => !g.ok && !g.notJudged);
  const scorePart = s.gatesPass
    ? [el('h3', null, 'Trial score ' + fx(s.total, 1) + ' of 100'),
      el('table', { class: 'compact' }, headRow(['Category', 'Your motor', 'Ends', 'Points']), el('tbody', null, scoreRows(s).map(({ c, val, ends }) =>
        el('tr', null, el('td', null, mt(c.name)), el('td', null, mt(val)), el('td', null, ends), el('td', { class: 'n' }, fx(c.earned, 1) + ' / ' + c.pts))), scoreSumRows(s, false))), modelFlagNote(s)]
    : [el('h3', null, 'Trial score: no score'), el('p', null, 'Gates failed:'),
      el('ul', null, failedGates.map(g => el('li', null, mt(g.label + (g.notRun ? ': not tested (the motor does not run)' : ': ' + g.failed.map(c => c.label + (c.value ? ' ' + c.value : '')).join('; ') +
        ' — fix in ' + g.decisions.map(decisionName).join('; '))))))];
  fill(page,
    el('div', { class: 'row noprint' }, el('button', { type: 'button', class: 'primary', onclick: () => window.print() }, 'Print or save as PDF'), back),
    el('h2', null, 'Test certificate — DC shunt motor, simulated'),
    el('p', { class: 'note' }, 'DC Shunt Motor Design Simulation ' + document.querySelector('meta[name="version"]').content + ' · ECE 3033 · simulated tests from the first-order design model, not a measured motor.'),
    el('div', { class: 'certgrid' },
      el('div', null, el('h3', null, 'Nameplate'),
        el('div', { class: 'nameplate' }, kvList([['Output', String(d.P_rated_W / W_PER_HP) + ' hp (' + fx(d.P_rated_W, 0) + ' W)'], ['Volts', fx(d.V_T, 0) + ' V'], ['Amps (line, rated load)', fl ? fx(fl.I_L, 1) + ' A' : '—'],
          ['Speed', fl ? fx(fl.n, 0) + ' rpm' : '—'], ['Insulation class', d.insulationClass], ['Efficiency', fl ? fx(fl.eta * PER_CENT, 1) + ' %' : '—'],
          ['Winding', (d.N_layer === 2 ? 'double' : 'single') + ' layer, ' + PLEX_NAMES[d.plex] + ' ' + d.windingType + ', S ' + d.S + ', T_{c} ' + d.T_c + ', AWG ' + t.ch.armAWG],
          ['Field', 'N_{F} ' + fx(d.N_F, 0) + ' per pole, AWG ' + t.ch.fieldAWG]]))),
      el('div', null, el('h3', null, 'Measured results'), kvList(measured))),
    scorePart,
    el('p', { class: 'note' }, 'Weights, end points and material prices are proposals and placeholders (see the data page).'),
    certificateLessonPart());
}

const PAGE_IDS = Object.freeze({ data: 'dataPage', cert: 'certPage', tut: 'tutPage' }); // full pages shown in place of the design

/** Show or hide the data page, the certificate or the design guide. */
function togglePage(which, open) {
  state.dataOpen = open ? which : false;
  document.getElementById('app').hidden = !!open;
  document.getElementById('dataPage').hidden = !(open && which === 'data');
  document.getElementById('certPage').hidden = !(open && which === 'cert');
  document.getElementById('tutPage').hidden = !(open && which === 'tut');
  if (open) {
    stopWinding(); MachineViews.stop(); if (!Intro.shown()) Stage3D.attach(null);
    ({ data: renderDataPage, cert: renderCertificate, tut: renderGuide })[which]();
    document.getElementById(PAGE_IDS[which]).querySelector('button').focus();
  } else { render(); }
}

/** Header "Test certificate": open it, running the tests first (in the Tests view, with its running state) when needed. */
function openCertificate() {
  if (!certBlocked()) { togglePage('cert', true); return; }
  if (state.dataOpen) togglePage(state.dataOpen, false);
  state.view = 'tests';
  if (tests.res && tests.res.error && tests.key === designKey()) { renderView(); return; }
  runTests(() => { if (certBlocked()) renderView(); else togglePage('cert', true); });
}
// ── END TEST CERTIFICATE ─────────────────────────────────────────────────────────────────────────

// ── DESIGN GUIDE ─────────────────────────────────────────────────────────────────────────────────
// The method in the order the course teaches it (Doug 20 Dec 2026: "We might need a tutorial page"; renamed the
// Design guide, Doug 20 Dec 2026): the decisions the student makes, rating, output equation and rotor size against
// torque, Rule S, then how each decision feeds the next, and test. Live values are those of the design on screen.

/** One step of the decision chain: decision numbers, what they set, and what that feeds. */
const TUT_CHAIN = Object.freeze([
  [[DEC.RATING], 'the power P and the rated torque T = P/ω', 'the rotor volume D²L (output equation)'],
  [[DEC.POLES_GAP, DEC.ROTOR], 'the rotor size and the gap the field must drive flux across', 'the flux per pole Φ and the room for slots'],
  [[DEC.LAP_WAVE, DEC.PLEX, DEC.SLOTS, DEC.LAYERS, DEC.TURNS], 'the conductors Z and the parallel paths a', 'the speed, through E_{A} = P Z Φ n / (60 a)'],
  [[DEC.ARM_WIRE], 'the armature resistance R_{A} and the slot fill', 'the copper loss, efficiency and armature temperature'],
  [[DEC.BRUSHES], 'the commutator and the brush that shorts each coil', 'the commutation voltage e_{r} (sparking)'],
  [[DEC.FIELD, DEC.FRAME], 'the field ampere-turns and the iron path they drive', 'the flux Φ, so the speed again; the field loss; the coil fit'],
  [[DEC.SHAFT, DEC.HOUSING], 'the shaft, bearings and pole bolts', 'the mechanical fit, deflection and stresses']
]);

/** Sources of the design guide (Doug 20 Dec 2026: use the brief's references). [short name, full citation, used for].
 *  Only sources the course team read are listed as sources; those found but not read in full are further reading. */
const GUIDE_SOURCES = Object.freeze([
  ['Still 1921', 'A. Still, Principles of Electrical Design: D.C. and A.C. Generators, 2nd ed., McGraw-Hill, New York, 1921 (Internet Archive principleselect00stilrich).', 'the output equation (p. 74, eq. 43), loadings, slots, insulation, losses, cooling and commutation (Arts. 19 to 33)'],
  ['Still and Siskind 1954', 'A. Still and C. S. Siskind, Elements of Electrical Machine Design, 3rd ed., McGraw-Hill, New York, 1954 (Internet Archive dli.ernet.19374).', 'the output equation (pp. 9–10, eq. 7) and the gap flux density by output (p. 11) used in Rule S'],
  ['Gray 1913', 'A. Gray, Electrical Machine Design: The Design and Specification of Direct and Alternating Current Machinery, 1st ed., McGraw-Hill, New York, 1913 (Internet Archive electricalmachin00grayrich).', 'the output equation (p. 114, eq. 19) and the armature surface-speed limit of 6,000 ft/min, about 30 m/s (p. 142)'],
  ['AAIEC notes', 'Design of electrical machines, lecture notes (aalimec.ac.in).', 'the gap flux density and electric loading ranges, the field coil, commutator and brush rules'],
  ['Sathyabama notes', 'SEE1304 course notes, Sathyabama Institute of Science and Technology.', 'the output equation, the choice of poles and slots, the surface-speed gate'],
  ['RMD notes', 'Design of electrical machines, unit 1 notes (rmd.ac.in).', 'air-gap ampere-turns, stacking factor'],
  ['NPTEL; Altair', 'NPTEL (IIT Madras), notes on armature windings; Altair FluxMotor help, DC windings.', 'the winding rules: parallel paths, commutator pitch, brush arms; windings beyond duplex are uncommon'],
  ['MIT M-19 data; FEMM', 'M-19 steel data, MIT 6.061 (2007); FEMM library of soft magnetic materials.', 'the B–H curves of the lamination and frame steels'],
  ['Schunk', 'Schunk carbon brush grades, technical data sheet.', 'brush contact drop and friction'],
  ['Penn State shaft notes', 'ME 360 notes on shafts, Penn State.', 'shaft and key sizing'],
  ['Baldor-Reliance catalog', 'ABB/Baldor-Reliance integral-horsepower DC motor catalog 9AKK107331.', 'the catalog motor shown beside decision 1: armature current, frame, shaft and bearings'],
  ['Build brief', 'DC Shunt Motor Design Simulation: Design Reference and Build Brief, 16 Dec 2026 (course team).', 'the reference motor, the model equations and the starting values marked on the data page']
]);
/** Further reading: found by the course team, not read in full, so nothing in the tool rests on them. */
const GUIDE_FURTHER = Object.freeze([
  'A. S. Langsdorf, Principles of Direct-Current Machines (Internet Archive principlesofdire00langrich): the magnetization curve and armature reaction.',
  'MIT OpenCourseWare 6.685 Electric Machines (Fall 2013), class notes, chapter 6: DC machine theory.'
]);

/** A short source line under a guide section. */
function srcLine(text) { return el('p', { class: 'src' }, mt('Source: ' + text)); }

/** One row of the rotor-size table: a design with D and L (mm) set, clamped to the offered ranges; the clamp is named. */
function guideRotorRow(label, base, D_mm, L_mm) {
  const R = rangesFor(base.hp);
  const Dc = Math.min(Math.max(snapTo(D_mm, R.D_mm[2]), R.D_mm[0]), R.D_mm[1]), Lc = Math.min(Math.max(snapTo(L_mm, R.L_mm[2]), R.L_mm[0]), R.L_mm[1]);
  const clamp = (Dc !== snapTo(D_mm, R.D_mm[2]) || Lc !== snapTo(L_mm, R.L_mm[2])) ? ' (held at the end of the offered range)' : '';
  const r = evaluate(Object.assign({}, base, { D_mm: Dc, L_mm: Lc }));
  const dims = fx(Dc, 0) + ' × ' + fx(Lc, 0);
  const d2l = fx(Math.pow(Dc / MM_PER_M, 2) * (Lc / MM_PER_M) * D2L_SCALE, DP_SHOWN.D2L);
  const cells = r.op ? [label + clamp, dims, d2l, fx(r.op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb), fx(torquePerAmp(r.op), DP_SHOWN.kT), fx(torqueAtCatalogCurrent(r), 1), fx(r.op.n, 0)]
    : [label + clamp, dims, d2l, 'does not run', '–', '–', '–'];
  return { cells, status: guideStatusCell(r) };
}

/** Status cell of a rotor-table row (Doug 20 Dec 2026: "Add a status column to the rotor table"): the whole design's checks; red or amber ones named. */
function guideStatusCell(r) {
  const fails = r.chk.checks.filter(c => c.status === 'fail'), warns = r.chk.checks.filter(c => c.status === 'warn');
  const words = r.status === 'fail' ? 'Red: ' + fails.map(c => c.label + ' (decision ' + c.decision + ')').join('; ')
    : r.status === 'warn' ? 'Amber: ' + warns.map(c => c.label).join('; ') : 'Green: every check passes';
  return el('td', { class: 'st ' + r.status }, light(r.status), ' ', mt(words));
}

/** The rotor-size table: numbers of each row, then its status. */
function guideRotorTable(head, rows) {
  return el('table', { class: 'rotortab' }, headRow(head.concat(['Status (every check)'])),
    el('tbody', null, rows.map(x => el('tr', null, x.cells.map(c => el('td', null, mt(c))), x.status))));
}

let referenceGapB_T = null;             // T, full-load gap flux density of the reference motor (solved once, when first asked)

/** Why the reference motor's own gap flux density differs from the Rule S table (PPR-023): the table sets ratios between ratings. */
function referenceGapNote() {
  if (referenceGapB_T === null) {
    const pt = tryPoint(() => atShaftPower(REFERENCE_DESIGN, REFERENCE_DESIGN.P_rated_W, {}));
    referenceGapB_T = pt.op ? pt.op.mag.B_g : NaN;
  }
  const P_ref = REFERENCE_DESIGN.V_T * catalogRating({ P_rated_W: REFERENCE_HP * W_PER_HP }).I_A;
  const own = Number.isFinite(referenceGapB_T) ? fx(referenceGapB_T, DP_SHOWN.factor) + ' T' : 'a value the solver could not find';
  return 'The ' + REFERENCE_HP + ' hp reference motor itself runs at B_{g} = ' + own + ' at full load, not the ' + fx(ruleSGapDensity(P_ref), DP_SHOWN.factor) +
    ' T the table gives for its output: it is the build brief\u2019s design, not one drawn from the table. Rule S uses only the ratio B_{g,' + REFERENCE_HP +
    '} / B_{g} between two ratings (both read from the table), so the reference motor\u2019s own value does not enter the scaling.';
}

/** The design guide page: the decisions, and how the motor is designed, with this design's numbers. */
function renderGuide() {
  const page = document.getElementById('tutPage');
  const r = shown(), d = r.d, hp = r.ch.hp;
  const P_cat = REFERENCE_DESIGN.V_T * catalogRating({ P_rated_W: hp * W_PER_HP }).I_A, Bg = ruleSGapDensity(P_cat), k = ratingScale(hp);
  const D2L = d.D * d.D * d.L, T_rated = d.P_rated_W / (RATED_SPEED_TARGET_RPM * RPM_TO_RAD_S);
  const decWords = nos => nos.map(n => n + ' ' + decision(n).title.toLowerCase()).join(', ');
  fill(page,
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: () => togglePage('tut', false) }, 'Back to the design')),
    el('h2', null, 'Design guide: how a DC shunt motor is designed'),
    el('p', null, 'The design runs from the outside requirement inward: the rating fixes the power, the power fixes the rotor size, the rotor is filled with a winding that gives the speed, the field supplies the flux, and the parts must fit and hold together. Then the motor is tested. Numbers below are for your design on screen (' + hp + ' hp).'),
    el('h3', null, 'The decisions you make'),
    el('p', null, 'You make fourteen decisions, in this order. Each trades one thing against another; the last column is what to watch when you change it.'),
    table(['Decision', 'The trade', 'What to watch'], DECISIONS.map(x => [x.no + '. ' + x.title, x.trade, x.live])),
    el('h3', null, '1. The rating sets the targets (decision 1)'),
    el('div', { class: 'eq' }, mt('P = ' + hp + ' hp × ' + fx(W_PER_HP, 0) + ' W/hp = ' + fx(d.P_rated_W, 0) + ' W;   T = P / ω = ' + fx(d.P_rated_W, 0) + ' W / (' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm × 2π/60) = ' + fx(T_rated, DP_SHOWN.torque) + ' N·m')),
    el('p', null, mt('The motor runs at ' + fx(REFERENCE_DESIGN.V_T, 0) + ' V and should turn at ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm at full load. The armature current follows from the power: E_{A} I_{A} is the power converted.')),
    el('h3', null, '2. The output equation sizes the rotor'),
    el('p', null, mt('The power converted in the armature is the product of two loadings and the rotor volume. B_{av} is the average flux density in the air gap (the magnetic loading); ac is the number of ampere-conductors per metre round the armature (the electric loading). Both are limited: B_{av} by saturation of the teeth, ac by heating.')),
    el('div', { class: 'eq' }, mt('P_{a} = π² B_{av} (ac) D² L n/60   so   D² L = P_{a} / (π² B_{av} (ac) n/60)')),
    r.op ? el('div', { class: 'eq small' }, mt('Your design: π² × ' + fx(r.chk.extra.Bav, DP_SHOWN.B) + ' T × ' + fx(r.chk.extra.ac, 0) + ' A/m × ' + fx(D2L * D2L_SCALE, DP_SHOWN.D2L) + '×10⁻³ m³ × ' + fx(r.op.n, 0) + '/60 = ' +
      fx(Math.PI * Math.PI * r.chk.extra.Bav * r.chk.extra.ac * D2L * r.op.n / SECONDS_PER_MINUTE, 0) + ' W, against E_{A} I_{A} = ' + fx(r.op.E_A * r.op.I_A, 0) + ' W')) : el('p', { class: 'note' }, 'Your design does not run at ' + hp + ' hp, so its values are not shown.'),
    el('p', null, mt('Choose the loadings and the speed, and D²L follows. Then split it into D and L (decision 3): a larger D gives a faster rotor surface (the gate is ' + LIMITS.rotorSpeedMax + ' m/s at the ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % overspeed test); a longer L gives a longer, narrower machine.')),
    srcLine('Still 1921, p. 74, eq. 43; Still and Siskind 1954, pp. 9–10, eq. 7; Gray 1913, p. 114, eq. 19 (all in inch units; written here in SI). Surface-speed limit: Gray 1913, p. 142.'),
    el('h3', null, 'Rotor size and torque (decision 3)'),
    el('p', null, mt('Divide the output equation by ω = 2πn/60 and the speed drops out: the torque the rotor can make goes with its volume.')),
    el('div', { class: 'eq' }, mt('T = P_{a} / ω = (π/2) B_{av} (ac) D² L')),
    el('p', null, mt('At the same loadings, a longer core gives more torque in proportion (L × 1.25 gives 25 % more), and a larger diameter gives more as its square (D × 1.10 gives 21 % more). In the motor this shows as more flux per pole Φ, so more torque per ampere, k_{T} = P Z Φ / (2π a).')),
    r.op ? guideRotorTable(['Rotor', 'D × L (mm)', 'D²L (×10⁻³ m³)', 'Φ (mWb)', 'k_{T} (N·m/A)', 'T at I_{A} = ' + fx(catalogRating(d).I_A, 2) + ' A (N·m)', 'Speed (rpm)'], [
      guideRotorRow('Your rotor', r.ch, r.ch.D_mm, r.ch.L_mm),
      guideRotorRow('Longer core, L × ' + fx(GUIDE_L_STEP, 2), r.ch, r.ch.D_mm, r.ch.L_mm * GUIDE_L_STEP),
      guideRotorRow('Larger diameter, D × ' + fx(GUIDE_D_STEP, 2), r.ch, r.ch.D_mm * GUIDE_D_STEP, r.ch.L_mm)]) : null,
    el('p', { class: 'note' }, mt('Read the table with care. The flux grows less than D²L because the field coil is held: the same field ampere-turns must drive the larger flux, and the iron moves further up its B–H curve. The motor still delivers ' + hp + ' hp, so at full load the extra torque per ampere shows as a lower speed. To bring the speed back, use fewer conductors (decision 8): the bigger rotor then runs at lower loadings, cooler and further from saturation. The torque column is the developed torque at the catalog armature current with the flux of each operating point. The status column judges every check of each design, as the tests would, and names the checks that are not green.')),
    el('h3', null, '3. Rule S: the gap flux density rises with output'),
    el('p', null, mt('Larger machines are run at a higher gap flux density. With the speed and the electric loading held, the rotor volume of another rating scales from the ' + REFERENCE_HP + ' hp reference motor as')),
    el('div', { class: 'eq' }, mt('k³ = D²L / D²L_{' + REFERENCE_HP + '} = [P / P_{' + REFERENCE_HP + '}] × [B_{g,' + REFERENCE_HP + '} / B_{g}]')),
    el('p', null, mt('Every length of the starting design is the reference length × k. For ' + hp + ' hp: P = ' + fx(P_cat, 0) + ' W (' + fx(REFERENCE_DESIGN.V_T, 0) + ' V × the catalog armature current), B_{g} = ' + fx(Bg, DP_SHOWN.factor) + ' T, k = ' + fx(k, DP_SHOWN.factor) + '. The B_{g} table: ' +
      RULE_S_BG_LINES.map(x => fx(x[0] / W_PER_KW, 0) + ' kW ' + fx(ruleSGapDensity(x[0]), DP_SHOWN.factor) + ' T').join(', ') + ' (Still and Siskind 1954, p. 11; below 5 kW the first entry is held, which is the course team\u2019s choice, not the source\u2019s).')),
    el('p', { class: 'note' }, mt(referenceGapNote())),
    el('h3', null, '4. The winding gives the speed'),
    el('div', { class: 'eq' }, mt('E_{A} = V_{T} − I_{A} R_{A} − V_{BD},   n = 60 a E_{A} / (P Z Φ)')),
    el('p', null, mt('With E_{A} nearly fixed by the supply, the speed falls as the conductors Z or the flux Φ rise, and rises with the parallel paths a. Lap or wave, plex, slots, layers and turns per coil (decisions 4 to 8) set Z and a; the wire gauge (decision 9) sets R_{A}.')),
    srcLine('winding rules: NPTEL; Altair. E_{A} and the winding equations: build brief.'),
    el('h3', null, '5. The field supplies the flux'),
    el('div', { class: 'eq' }, mt('N_{F} I_{F} = V_{T} A_{fw} / (ρ P L_{f})')),
    el('p', null, mt('The field ampere-turns drive the flux round the magnetic circuit: gap, teeth, armature core, pole and frame, each read from its B–H curve. The field wire area sets the ampere-turns; more turns mainly cut the field loss. Under load, armature reaction takes some flux away (see Lessons).')),
    srcLine('build brief; field coil rules: AAIEC notes. B–H curves: MIT M-19 data; FEMM.'),
    el('h3', null, '6. Commutation, fit and mechanics'),
    el('p', null, mt('The coil being commutated must reverse its current while the brush shorts it; keep e_{r} at or below about ' + fx(LIMITS.e_r_max, 1) + ' V and the volts per bar at or below ' + LIMITS.voltsPerBarMax + ' V. Then every part must fit (field coils in the frame, shaft through the core, bearings clear of the commutator) and the shaft and bolts must carry their loads.')),
    srcLine('volts per bar: Still 1921, Art. 27; AAIEC notes. The e_{r} limit of about 1 V is a starting value, not from a source. Shafts: Penn State shaft notes.'),
    el('h3', null, 'How each decision feeds the next'),
    el('ol', { class: 'chain' }, TUT_CHAIN.map(([nos, sets, feeds]) => el('li', null, mt('Decision' + (nos.length > 1 ? 's ' : ' ') + decWords(nos) + ': set ' + sets + ', which sets ' + feeds + '.')))),
    el('h3', null, '7. Test, then the homework'),
    el('p', null, 'When every decision is locked, run the tests (Tests and score): resistance, no load, rated load, heat run, overspeed and overload. The trial score needs every gate to pass. The homework opens after the tests; hand it in on the test certificate.'),
    el('h3', null, 'Sources'),
    el('p', { class: 'note' }, 'The guide and the tool rest on these. Values the sources do not give are marked starting value or placeholder on the data page.'),
    el('ol', { class: 'srclist' }, GUIDE_SOURCES.map(([k, cite, use]) => el('li', null, el('b', null, k + '. '), cite + ' Used for ', mt(use), '.'))),
    el('h4', null, 'Further reading (found, not read in full by the course team)'),
    el('ul', { class: 'srclist' }, GUIDE_FURTHER.map(t => el('li', null, t))),
    el('p', { class: 'note' }, 'Model: first-order magnetic-circuit design equations, steady state; not a field solution. The data page lists every placeholder and source.'));
}
// ── END DESIGN GUIDE ─────────────────────────────────────────────────────────────────────────────

// ── LESSON LAYER: WHAT THIS CHANGES ──────────────────────────────────────────────────────────────
// Notes drawn from the brief's decision table, winding, shunt-field and one-change sections (approved with Phase 4, Doug 16 Dec 2026).
const WHAT_CHANGES = {
  [DEC.RATING]: ['Sets every later target: the rated torque T = P/ω and the current the design must carry.', 'A new rating loads its starting design and scales the choice ranges; the results and drawings show it at once, and locking it keeps it.'],
  [DEC.POLES_GAP]: ['A bigger air gap takes more of the field ampere-turns, so there is less flux and the speed rises.', 'A smaller gap saves field copper but is harder to build, and the gain is limited: the teeth saturate.'],
  [DEC.ROTOR]: ['D²L sets how much torque the rotor can make (output equation).', 'A longer core gives more flux, less speed and more torque. A larger diameter raises the rotor surface speed.'],
  [DEC.SLOTS]: ['More slots run smoother but leave thinner teeth. The tooth must keep at least ' + mmIn(LIMITS.toothRootMin_m, 0) + ' at the slot bottom (course choice; a red check and a gate).', 'Wider slots hold more copper but choke the flux in the teeth (B_t rises), so the speed rises.'],
  [DEC.LAYERS]: ['Layers and slots set the number of coils C, which is also the number of commutator bars.', 'Fewer bars means more volts between neighbouring bars (' + LIMITS.voltsPerBarMax + ' V at most without interpoles).', 'The winding must close: simplex wave in a 4-pole motor such as the reference needs an odd number of coils C. With two layers C = S u, so an even number of slots (38, say) never closes; with one layer C = S u/2, and it can.'],
  [DEC.LAP_WAVE]: ['Lap gives a = mP parallel paths; wave gives a = 2m.', 'Keep the turns and change only lap or wave, and the speed changes by P/2: it doubles in a 4-pole motor and stays the same in a 2-pole one.', 'With the same copper in the slots, lap and wave give the same motor: the choice decides wire size, brush arms, equalizers and commutation.'],
  [DEC.PLEX]: ['Plex m multiplies the parallel paths. Windings beyond duplex are uncommon.', 'The winding may split into separate closed circuits: gcd(C, y_c) of them.', 'The brush must cover at least m bars (a red check and a gate).'],
  [DEC.TURNS]: ['Turns per coil set the number of conductors Z.', 'The flux hardly moves, so the speed falls almost in proportion as the turns rise. More turns also mean a hotter armature at the same wire size.'],
  [DEC.ARM_WIRE]: ['Thinner wire raises R_A: more copper loss, lower efficiency and a hotter armature.', 'Thicker wire needs more of the slot: bare copper may fill at most ' + fx(LIMITS.slotFillMax, DP.ratio) + ' of it (starting value; a red check and a gate).'],
  [DEC.BRUSHES]: ['A thicker brush lengthens the commutation time, so e_r falls; it also covers more bars. Without interpoles, keep e_r at or below about ' + fx(LIMITS.e_r_max, 1) + ' V, light sparking (starting value).',
    'A larger commutator widens the bars but runs faster under the brushes: the commutation time t_{brush}/v_{comm} shortens, so e_r rises, and brush friction rises.',
    'Its diameter is bounded both ways. Above: it must fit under the coil ends, D_{comm} ≤ D − 2d_{s} (a red check and a gate). Below: it must be larger than its hub bore (red), and its bars should stand at least ' + mmIn(LIMITS.commWallMin_m, 0) + ' above the bore at every rating (amber below; the course\u2019s choice, not from a source). A longer commutator pushes the bearings apart (decision 13).',
    'Overview level: the brush grade stays at the reference; brush current density and commutator speed are shown, not graded, until brush-grade data are given.'],
  [DEC.FIELD]: ['Wire gauge sets the field ampere-turns; the number of turns hardly changes them.', 'More turns lower the field current and the field loss, but make the coil deeper.', 'A weaker field lets armature reaction take a larger share of the flux, and the speed can rise with load (see Lessons).'],
  [DEC.FRAME]: ['The frame is part of the magnetic circuit.', 'A thinner frame saves weight but saturates: the flux falls and the speed rises.',
    'At the same flux density cast steel needs somewhat more ampere-turns than 1020 steel, and gray cast iron many times more (its curve flattens early), so a cast-iron frame must be much thicker.',
    'Overview level: no wall-thickness check yet (data gap); the frame mass and price use one value for all three materials.'],
  [DEC.SHAFT]: ['Shaft stiffness against size: a thicker shaft or a shorter span bends less and raises the critical speed; a longer belt overhang raises the bending moment at the drive-end bearing. The bearing bore sets the bearing friction loss.', 'Overview level: deflection, critical speed and shaft stress are shown, not graded; the fit (shaft through the bore, bearing shoulder, bearings clear of the commutator) is a gate. The fan is locked. Bearing life stays hidden until bearing load ratings are given.'],
  [DEC.HOUSING]: ['The pole bolts carry the magnetic pull on each pole and its weight: more or larger bolts lower the stress in each.', 'Overview level: bolt stress shown, not graded. The enclosure stays drip-proof (locked). The frame size is shown against the AC T-frame table (provisional, not judged).']
};

/** "What this changes" notes for a decision, folded (everything beyond the choice and its result is one click away). */
function whatChanges(no) {
  const notes = WHAT_CHANGES[no] || [];
  return notes.length ? el('details', { class: 'whatchanges fold' }, el('summary', null, 'What this decision changes'), el('ul', null, notes.map(s => el('li', null, mt(s))))) : null;
}
// ── END LESSON LAYER: WHAT THIS CHANGES ──────────────────────────────────────────────────────────


// ── LESSON LAYER: LESSONS VIEW ───────────────────────────────────────────────────────────────────
const LESSON = Object.freeze({        // changes tried in the lesson table (m, turns, AWG)
  gWide: 1.8e-3, gNarrow: 0.8e-3, fieldAWG: 24, N_F: 3000, L: 0.120, L_fr: 0.180, w_s: 6.4e-3, t_y: 0.012, armAWG: 16, T_cFew: 2, T_cMany: 4, armAWGMany: 15
});
const LESSON_BASE = REFERENCE_DESIGN, LESSON_BASE_CHOICE = REFERENCE_CHOICE; // the lesson changes are made from the reference motor
// The one-change table [Brief §Change one thing]: label, engine changes, printed speed (rpm), efficiency (%), B_t (T), lesson,
// and where a Guided student can try it (decision, choice changes) or null when the input is locked at the Guided level.
const LESSON_ROWS = [
  [stepMm('Air gap', LESSON_BASE.g, LESSON.gWide, DP_SHOWN.mmFine, DP_SHOWN.inFine), { g: LESSON.gWide }, 1953, 89.2, 1.60, 'Bigger gap, less flux, more speed', null],
  [stepMm('Air gap', LESSON_BASE.g, LESSON.gNarrow, DP_SHOWN.mmFine, DP_SHOWN.inFine), { g: LESSON.gNarrow }, 1675, 89.6, 1.87, 'Saturation limits the gain', null],
  [step('Field wire AWG', LESSON_BASE_CHOICE.fieldAWG, LESSON.fieldAWG), { A_fw: awgArea(LESSON.fieldAWG) }, 1667, 88.9, 1.88, 'Wire gauge sets ampere-turns', { no: DEC.FIELD, ch: { fieldAWG: LESSON.fieldAWG } }],
  [step('Field turns', LESSON_BASE.N_F, LESSON.N_F), { N_F: LESSON.N_F }, 1791, 90.4, 1.75, 'Turns cut field loss, barely move speed', { no: DEC.FIELD, ch: { N_F: LESSON.N_F } }],
  [stepMm('Core length', LESSON_BASE.L, LESSON.L, DP_SHOWN.mmWhole, DP_SHOWN.inWhole) + ', frame to ' + mmIn(LESSON.L_fr, DP_SHOWN.mmWhole, DP_SHOWN.inWhole), { L: LESSON.L, L_fr: LESSON.L_fr }, 1488, 90.0, 1.70, 'More flux, less speed, more torque', null],
  [stepMm('Slot width', LESSON_BASE.w_s, LESSON.w_s, DP_SHOWN.mmFine, DP_SHOWN.inFine), { w_s: LESSON.w_s }, 2036, 89.0, 1.89, 'Thin teeth choke the flux', null],
  [stepMm('Frame', LESSON_BASE.t_y, LESSON.t_y, DP_SHOWN.mmWhole, DP_SHOWN.inFine), { t_y: LESSON.t_y }, 1909, 89.3, 1.64, 'The frame is part of the magnetic circuit', null],
  [step('Armature wire AWG', LESSON_BASE_CHOICE.armAWG, LESSON.armAWG), { A_w: awgArea(LESSON.armAWG) }, 1714, 87.2, 1.78, 'R_A rises; the armature runs hotter', { no: DEC.ARM_WIRE, ch: { armAWG: LESSON.armAWG } }],
  [step('Turns per coil', LESSON_BASE.T_c, LESSON.T_cFew), { T_c: LESSON.T_cFew }, 2639, 88.5, 1.80, 'Fewer conductors, much higher speed', { no: DEC.TURNS, ch: { T_c: LESSON.T_cFew } }],
  [step('Turns per coil', LESSON_BASE.T_c, LESSON.T_cMany) + ', AWG ' + LESSON.armAWGMany, { T_c: LESSON.T_cMany, A_w: awgArea(LESSON.armAWGMany) }, 1306, 87.7, 1.75, 'More conductors, lower speed, hotter armature', { no: DEC.TURNS, ch: { T_c: LESSON.T_cMany, armAWG: LESSON.armAWGMany } }]
];
const LESSON_REF_PRINTED = { n: 1757, eta: 89.5, B_t: 1.78 };   // reference row as printed
const WEAK_FIELD_AWG = 26;   // field wire for the armature-reaction lesson [Brief §The hidden lesson]
const lesson = { rows: null, ar: null, job: null };

/** "name a → b" for a counted change (turns, AWG). */
function step(name, a, b) { return name + ' ' + fx(a, 0) + ' → ' + fx(b, 0); }

/** "name a → b mm (a → b in)" for a length change given in metres. */
function stepMm(name, a, b, dpMm, dpIn) {
  return name + ' ' + fx(a * M_TO_MM, dpMm) + ' → ' + fx(b * M_TO_MM, dpMm) + ' mm (' + fx(a * M_TO_MM / MM_PER_IN, dpIn) + ' → ' + fx(b * M_TO_MM / MM_PER_IN, dpIn) + ' in)';
}

/** Generator: the one-change rows, then the two armature-reaction load runs, one solve per step. */
function* lessonSteps() {
  const rows = [];
  for (const [, changes] of LESSON_ROWS) { rows.push(tryPoint(() => atShaftPower(withChanges(changes), REFERENCE_DESIGN.P_rated_W, {}))); yield; }
  const run = function* (ch) {           // one armature-reaction load run for the changes ch, one solve per step
    const out = [];
    for (const p of LOAD_RUN_PERCENTS) { out.push({ p, ...tryPoint(() => atShaftPower(designOf(ch), REFERENCE_DESIGN.P_rated_W * p / PER_CENT, {})) }); yield; }
    return out;
  };
  const ref = yield* run(REFERENCE_CHOICE);
  const weak = yield* run(Object.assign({}, REFERENCE_CHOICE, { fieldAWG: WEAK_FIELD_AWG }));
  return { rows, ar: { ref, weak } };
}

/** Start the lesson calculations in the background once. */
function startLessons() {
  if (lesson.rows || lesson.job) return;
  lesson.job = startJob(lessonSteps(), res => {
    lesson.rows = res.rows; lesson.ar = res.ar; lesson.job = null;
    if (!state.dataOpen && state.view === 'lessons') renderView();
  });
}

/** Try a one-change row in its Guided decision: the change is applied and its result shows at once. */
function tryLesson(t) {
  state.current = t.no;
  state.trial = Object.assign({}, state.committed, t.ch);
  resetWinding();
  render();
  document.getElementById('decision').focus();
}

/** Lessons view: one-change table, the shunt-field equation, lap or wave, armature reaction and the series winding. */
function viewLessons(r) {
  startLessons();
  if (!lesson.rows) return el('div', { class: 'lessons' }, el('p', { role: 'status' }, 'Calculating the one-change table and the armature-reaction runs…'));
  const ar = lesson.ar;
  const missing = ['ref', 'weak'].flatMap(k => ar[k].filter(x => !x.op).map(x => (k === 'ref' ? 'reference field' : 'AWG ' + WEAK_FIELD_AWG) + ' at ' + fx(x.p, 1) + ' %'));
  const pts = run => run.filter(x => x.op).map(x => [x.p, x.op.n]);
  const PR = LESSON_REF_PRINTED;
  return el('div', { class: 'lessons' },
    el('h3', null, 'Change one thing'),
    el('p', null, 'Each row changes one input of the ' + REFERENCE_HP + ' hp reference motor and reloads it to ' + REFERENCE_HP + ' hp. "This model" is calculated now; "printed" is the value in the design reference. Rows you can change at the Guided level have a Try button: it takes you to that decision and sets the change, and the result shows at once.'),
    el('table', null, headRow(['Change', 'Speed (rpm)', 'Efficiency (%)', 'B_t (T)', 'Lesson', '']),
      el('tbody', null, el('tr', null, el('td', null, 'Reference'), el('td', { class: 'n' }, fx(PR.n, 0)), el('td', { class: 'n' }, fx(PR.eta, 1)), el('td', { class: 'n' }, fx(PR.B_t, DP.T)), el('td', null, 'Starting point'), el('td', null, '')),
        LESSON_ROWS.map(([label, , nPr, etaPr, btPr, text, tryIt], i) => {
          const op = lesson.rows[i].op;
          const v = (calc, printed, dp) => op ? fx(calc, dp) + ' (printed ' + fx(printed, dp) + ')' : 'does not run (printed ' + fx(printed, dp) + ')';
          return el('tr', null, el('td', null, label), el('td', { class: 'n' }, v(op && op.n, nPr, 0)), el('td', { class: 'n' }, v(op && op.eta * PER_CENT, etaPr, 1)),
            el('td', { class: 'n' }, v(op && op.mag.B_t, btPr, DP.T)), el('td', null, mt(text)),
            el('td', null, tryIt ? el('button', { type: 'button', onclick: () => tryLesson(tryIt) }, 'Try in decision ' + tryIt.no) : el('span', { class: 'note' }, 'locked in Guided')));
        }))),
    el('p', { class: 'note' }, 'Try applies the change to your locked design, which may differ from the reference, so your numbers can differ from the row.'),
    el('h3', null, 'Wire gauge sets the field ampere-turns'),
    el('p', null, mt('With the field across V_T, the turns hardly change the ampere-turns: R_F grows with N_F, so I_F falls almost in step. What sets them is the wire area A_fw and the mean turn length L_f; L_f grows a little as more turns make the coil deeper.')),
    el('div', { class: 'eq' }, mt(fieldATEq(r))),
    el('p', null, 'More turns lower the field current and the field loss, so efficiency rises a little; the speed barely moves.'),
    el('h3', null, 'Lap or wave'),
    el('p', null, 'With the same copper in the slots, lap and wave give the same motor. The choice decides the wire size, the brush arms, the equalizers and the commutation. If only lap or wave is changed and the turns are kept, the speed changes by P/2, the ratio of their parallel paths (mP against 2m): it doubles in a 4-pole motor and does not change in a 2-pole one.'),
    el('div', { class: 'eq' }, mt('n = 60 a E_{A} / (P Z Φ): lap a = m P = ' + REFERENCE_DESIGN.P + ', wave a = 2 m = 2 (simplex)')),
    el('h3', null, 'The hidden lesson: armature reaction'),
    lineChart({ series: [{ pts: pts(ar.ref), color: COLOR.accent, label: 'Reference field, AWG ' + REFERENCE_CHOICE.fieldAWG }, { pts: pts(ar.weak), color: COLOR.fail, dash: '6 3', label: 'Thinner field wire, AWG ' + WEAK_FIELD_AWG }],
      xLabel: 'Load (% of rated ' + REFERENCE_HP + ' hp shaft power)', yLabel: 'Speed n (rpm)', aria: 'Speed against load for field wire AWG ' + REFERENCE_CHOICE.fieldAWG + ' and AWG ' + WEAK_FIELD_AWG }),
    el('p', { class: 'caption' }, 'Calculated with this model (first-order, Simpson armature reaction); field wire gauge is the only change. Everything else is the reference motor.' +
      (missing.length ? ' Points that did not solve and are left out: ' + missing.join(', ') + '.' : '')),
    el('p', null, 'The armature weakens one pole tip and strengthens the other. Saturated teeth lose more than they gain, so the total flux falls as the load rises. A thinner field wire gives a weaker field, so armature reaction takes a larger share of the flux. The speed then climbs with load, and that can be unstable. The reference motor does the same, mildly, above full load.'),
    el('div', { class: 'eq' }, mt('Φ = ⅙ [Φ(F_{gt} − X) + 4 Φ(F_{gt}) + Φ(F_{gt} + X)],  X = ψ I_{A} Z / (2 a P)')),
    el('h3', null, 'The stabilizing series winding'),
    el('p', null, 'Manufacturers offer stabilized shunt motors, which add a small series winding to prevent the rise. A few turns on each pole carry the armature current, so their ampere-turns grow with the load and make up for the flux that armature reaction takes away; the speed then falls with load again.'),
    el('p', { class: 'note' }, 'This tool does not include a series winding. To keep the speed from rising here, work with the shunt field (decision ' + DEC.FIELD + ') and the armature winding.'));
}
// ── END LESSON LAYER: LESSONS VIEW ───────────────────────────────────────────────────────────────

// ── LESSON LAYER: HOMEWORK ───────────────────────────────────────────────────────────────────────
// First homework, Guided level, drawn from the brief (Guided level, Stage 4, lessons). Wording approved by Doug, 16 Dec 2026; opens after the design is
// locked and tested; the two prediction tasks are gone with the predictions (Doug, 20 Dec 2026).
const HW_MIN_CHANGED = 2;            // open decisions locked at a value different from the rating's starting point
const HW_TEXT_MAX = 1500;            // characters per written answer
const HW_NAME_MAX = 80;              // characters for the name or team
const HW_QUESTIONS = [
  { id: 'q1', text: () => 'Your trial score against the reference motor (' + refScoreText() + '): which score categories moved, and which of your decisions moved them?' },
  { id: 'q2', text: () => 'Field wire gauge or field turns: which moves the speed more, and why? Use N_F I_F = V_T A_fw / (ρ P L_f).' },
  { id: 'q3', text: () => 'Does your motor\'s speed rise or fall between ' + RATED_PERCENT + ' % and ' + STABILITY_TOP_PERCENT + ' % load? What makes the speed of a shunt motor rise with load, and how do manufacturers prevent it?' }
];
const hw = { name: '', answers: { q1: '', q2: '', q3: '' } };
const DECISION_KEYS = { [DEC.POLES_GAP]: ['P', 'g_mm'], [DEC.ROTOR]: ['D_mm', 'L_mm'], [DEC.SLOTS]: ['S', 'w_s_mm', 'd_s_mm'], [DEC.LAYERS]: ['N_layer', 'u'], [DEC.LAP_WAVE]: ['windingType'], [DEC.PLEX]: ['plex'], [DEC.TURNS]: ['T_c'], [DEC.ARM_WIRE]: ['armAWG'], [DEC.BRUSHES]: ['D_comm_mm', 'L_comm_mm', 't_brush_mm', 'w_brush_mm'], [DEC.FIELD]: ['N_F', 'fieldAWG'], [DEC.FRAME]: ['t_y_mm', 'frameSteel'], [DEC.SHAFT]: ['d_shaft_mm', 'd_b_mm', 'span_mm', 'overhang_mm'], [DEC.HOUSING]: ['boltsPerPole', 'boltSize'] }; // choice keys each open decision sets
const HW_DECISIONS = OPEN_DECISIONS.filter(n => n !== DEC.RATING);   // the open decisions a student can set differently from the starting design

/** Whether the homework is open: every open decision locked and the tests run on the locked design (Doug 20 Dec 2026: homework at the end). */
function homeworkGate() {
  const lockedN = OPEN_DECISIONS.filter(n => state.locked.has(n)).length;
  const tested = !!(tests.res && !tests.res.error && JSON.stringify(tests.res.ch) === JSON.stringify(state.committed));
  return { lockedN, allLocked: lockedN === OPEN_DECISIONS.length, tested, open: lockedN === OPEN_DECISIONS.length && tested };
}

/** Status of each homework task for the locked design. */
function homeworkStatus() {
  const ch = state.committed;
  const r = evaluate(ch);
  const gate = homeworkGate();
  const s = gate.tested ? tests.res.score : null;
  const changed = HW_DECISIONS.filter(n => state.locked.has(n) && DECISION_KEYS[n].some(k => ch[k] !== startingPoint(ch.hp)[k]));
  const answered = HW_QUESTIONS.filter(q => hw.answers[q.id].trim()).length;
  return [
    { id: 'h1', title: 'Lock every open decision', text: 'Decisions ' + OPEN_DECISIONS[0] + ' to ' + OPEN_DECISIONS[OPEN_DECISIONS.length - 1] + ', each locked (green or amber).', done: gate.allLocked, now: 'Locked ' + gate.lockedN + ' of ' + OPEN_DECISIONS.length + '.' },
    { id: 'h2', title: 'Make the design your own', text: 'Lock at least ' + HW_MIN_CHANGED + ' open decisions at a value different from the starting design of your rating (the reference motor at ' + REFERENCE_HP + ' hp).', done: changed.length >= HW_MIN_CHANGED,
      now: changed.length ? 'Changed: decisions ' + changed.join(', ') + '.' : 'No locked decision differs from the starting design yet.' },
    { id: 'h3', title: 'Meet the rating and pass every gate', text: 'Run the tests on the locked design: it must reach ' + ch.hp + ' hp with every score gate passed and no red check.', done: !!(s && s.gatesPass && r.op && r.status !== 'fail'),
      now: !gate.tested ? 'Tests not run on the locked design yet.' : s && s.gatesPass ? 'Gates pass; trial score ' + fx(s.total, 1) + '.' : 'A gate fails: ' + s.gates.filter(g => !g.ok && !g.notJudged).map(g => g.label).join(', ') + '.' },
    { id: 'h4', title: 'Explain', text: 'Answer the ' + HW_QUESTIONS.length + ' questions below in your own words.', done: answered === HW_QUESTIONS.length, now: answered + ' of ' + HW_QUESTIONS.length + ' answered.' }
  ];
}

/** Homework view: closed until the design is locked and tested; then the tasks with live ticks, written answers and the hand-in route. */
function viewHomework() {
  startReferenceRun();
  const gate = homeworkGate();
  const title = el('h3', null, 'First homework: a ' + state.committed.hp + ' hp, ' + fx(REFERENCE_DESIGN.V_T, 0) + ' V shunt motor of your own (Guided)');
  if (!gate.open) {
    // One step of the homework path: a tick when done, the step's name, and what to do now.
    const stepLi = (done, text, now) => el('li', { class: done ? 'done' : '' }, el('span', { class: 'tick', 'aria-hidden': 'true' }, done ? '✓' : '○'),
      el('div', null, el('strong', null, text + (done ? ' — done' : '')), el('p', { class: 'note' }, now)));
    return el('div', { class: 'homework' }, title,
      el('p', null, 'The homework comes at the end. Design your motor and test it first; the questions open here once both are done.'),
      el('ol', { class: 'tasks' },
        stepLi(gate.allLocked, 'Design: lock every open decision', 'Locked ' + gate.lockedN + ' of ' + OPEN_DECISIONS.length + '.'),
        stepLi(gate.tested, 'Test: run the tests on the locked design', gate.tested ? 'Tests run.' : gate.allLocked ? 'Open Tests and score and run the tests.' : 'Once every decision is locked, run the tests in Tests and score.')),
      gate.allLocked && !gate.tested ? el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: () => { state.view = 'tests'; renderView(); document.getElementById('tab-tests').focus(); } }, 'Go to Tests and score')) : null,
      Object.values(hw.answers).some(a => a.trim()) ? el('p', { class: 'note' }, 'Your answers so far are kept while this page is open; they show again when the homework reopens.') : null);
  }
  const st = homeworkStatus();
  const nameId = 'hwName';
  return el('div', { class: 'homework' }, title,
    el('p', null, 'Your design is locked and tested. Check the tasks, answer the questions and hand in the test certificate.'),
    el('ol', { class: 'tasks' }, st.map(t => el('li', { class: t.done ? 'done' : '' },
      el('span', { class: 'tick', 'aria-hidden': 'true' }, t.done ? '✓' : '○'),
      el('div', null, el('strong', null, t.title + (t.done ? ' — done' : '')), el('p', null, mt(t.text)), el('p', { class: 'note' }, mt(t.now)))))),
    el('h3', null, 'Questions'),
    el('p', null, el('label', { for: nameId }, 'Name or team '),
      el('input', { id: nameId, type: 'text', maxlength: HW_NAME_MAX, value: hw.name, oninput: e => { hw.name = e.target.value; } })),
    HW_QUESTIONS.map((q, i) => el('div', { class: 'question' },
      el('label', { for: 'hw-' + q.id }, mt((i + 1) + '. ' + q.text())),
      el('textarea', { id: 'hw-' + q.id, rows: HW_ROWS, maxlength: HW_TEXT_MAX, oninput: e => { hw.answers[q.id] = e.target.value; },
        onfocus: e => e.target.scrollIntoView({ block: 'nearest' }) }, hw.answers[q.id]))),
    el('p', { class: 'note warnnote' }, 'Answers are kept only while this page is open; nothing is saved. Print the test certificate (it includes your answers) before you close the page.'),
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: openCertificate }, 'Open the test certificate')));
}

/** Homework section for the certificate. */
function certificateLessonPart() {
  const st = homeworkStatus();
  return [
    el('h3', null, 'Homework' + (hw.name.trim() ? ' — ' + hw.name.trim() : '')),
    el('table', { class: 'compact' }, el('tbody', null, st.map(t => el('tr', null, el('td', null, t.done ? '✓ done' : '○ not done'), el('td', null, t.title), el('td', { class: 'note' }, mt(t.now)))))),
    HW_QUESTIONS.map((q, i) => el('div', { class: 'answer' }, el('p', null, el('strong', null, mt((i + 1) + '. ' + q.text()))), el('p', { class: 'answertext' }, hw.answers[q.id].trim() || '(no answer)')))
  ];
}
// ── END LESSON LAYER: HOMEWORK ───────────────────────────────────────────────────────────────────

// ── DATA PAGE ────────────────────────────────────────────────────────────────────────────────────

/** Redraw an open data page in place (VIS-DSM-011), keeping the scroll position and the keyboard focus on the page. */
function redrawDataPage() {
  const page = document.getElementById('dataPage'), y = window.scrollY, hadFocus = page.contains(document.activeElement);
  renderDataPage();
  window.scrollTo(0, y);
  if (hadFocus) page.querySelector('button').focus({ preventScroll: true });
}

/** The data page: placeholders, rulings and data gaps. */
function renderDataPage() {
  const page = document.getElementById('dataPage');
  const R = REFERENCE_DESIGN, ins = INSULATION_CLASSES[R.insulationClass];
  const ph = 'placeholder range (ruling 16 Dec 2026)';
  const J = ' (ruling ' + DATE_OF_RULING_J + ')';
  const RG = rangesFor(hpNow()), k = ratingScale(hpNow());
  const frames = NEMA_FRAMES.map(n => n + ' ' + fx(Number(n.slice(0, 2)) / NEMA_HEIGHT_DIVISOR, DP_SHOWN.inAlone) + ' in').join(', ');
  fill(page,
    el('div', { class: 'row' }, el('button', { type: 'button', class: 'primary', onclick: () => togglePage('data', false) }, 'Back to the design')),
    el('h2', null, 'Data page'),
    el('p', null, 'Every placeholder and starting value used in this release, the rulings that fixed values the source left open, and the data still missing. A placeholder stays listed here until it is replaced.'),
    el('h3', null, '3D drawing load'),
    el('label', null, el('input', { type: 'checkbox', id: 'showLoad', checked: m3.load, onchange: e => { m3.load = e.target.checked; } }),
      ' Show the drawing load under the 3D motor: pictures a second, dots in a picture, triangles and the chip that draws them'),
    loadLimitsNote(),
    el('h3', null, 'Placeholders and starting values'),
    table(['Item', 'Value used', 'Status'], [
      ['Pole leakage factor σ', fx(R.sigma, DP.ratio), 'starting value'],
      ['Frame flux density range', rangeText(LIMITS.frameB, 'T', 1, 1), 'starting value'],
      ['Slot fill limit (bare copper / slot area)', fx(LIMITS.slotFillMax, DP.ratio) + ', round wire', 'starting value; a gate' + J],
      ['Slot liner, up to 250 V', '0.035 in per side in 1921 practice; about 0.010 to 0.015 in today', 'starting value from the brief; not yet used (slot detail shows bare copper)'],
      ['Air-gap range', mmInRange(LIMITS.airGap, 1), 'starting value'],
      ['Commutator bar pitch', 'warn below ' + mmIn(LIMITS.barPitchWarn_m) + ', reject below ' + mmIn(LIMITS.barPitchReject_m), 'starting value; the reject is a gate'],
      ['Commutation voltage e_{r}', 'at or below ' + fx(LIMITS.e_r_max, 1) + ' V without interpoles (light sparking)', 'starting value'],
      ['Core-loss build factor', fx(CORE_LOSS_BUILD_FACTOR, 1), 'starting value'],
      ['Slot roughness factor k_{r}', String(R.k_r), 'starting value'],
      ['Fan pressure and efficiency', fx(R.dp_fan, 0) + ' Pa, ' + fx(R.eta_fan * PER_CENT, 0) + ' %', 'starting values'],
      ['Stray-load loss', fx(R.stray_frac * PER_CENT, 0) + ' % of ' + fx(R.P_rated_W, 0) + ' W × (I_{A}/' + R.stray_I_ref + ' A)² × (n/' + R.stray_n_ref + ' rpm)', 'starting value from the brief'],
      ['Turns per coil T_{c} offered', rangeText(RG.T_c), ph],
      ['Armature wire offered', 'AWG ' + rangeText(RG.armAWG), ph],
      ['Field turns per pole N_{F} offered', rangeText(RG.N_F) + ' in steps of ' + RG.N_F[2], ph],
      ['Field wire offered', 'AWG ' + rangeText(RG.fieldAWG), ph],
      ['Air gap g offered', rangeText(RG.g_mm, 'mm', 1, 1) + '; amber above ' + mmIn(LIMITS.airGap[1], 1), 'placeholder range (Doug, 17 Dec 2026: "maybe"; upper value proposed, not from a source)'],
      ['Rotor diameter D and core length L offered', 'D ' + rangeText(RG.D_mm, 'mm') + ', L ' + rangeText(RG.L_mm, 'mm'), 'placeholder ranges from a sweep of the model (ruling 17 Dec 2026)'],
      ['Slots S, slot width and depth offered', 'S ' + rangeText(RG.S) + ', w_{s} ' + rangeText(RG.w_s_mm, 'mm', 1, 1) + ', d_{s} ' + rangeText(RG.d_s_mm, 'mm', 1, 1), 'placeholder ranges (v0.5.0)'],
      ['Coil sides per layer u offered', rangeText(RG.u), 'placeholder range (v0.5.0)'],
      ['Shaft, bearing bore, span and belt overhang offered', 'shaft Ø ' + rangeText(RG.d_shaft_mm, 'mm') + ', bore ' + rangeText(RG.d_b_mm, 'mm') + ', span ' + rangeText(RG.span_mm, 'mm') + ', overhang ' + rangeText(RG.overhang_mm, 'mm'), 'placeholder ranges (v0.7.0 proposal)'],
      ['Commutator and brushes offered', 'D_{comm} ' + rangeText(RG.D_comm_mm, 'mm') + ', L_{comm} ' + rangeText(RG.L_comm_mm, 'mm') + ', t_{brush} ' + rangeText(RG.t_brush_mm, 'mm') + ', w_{brush} ' + rangeText(RG.w_brush_mm, 'mm', 1, 1), 'placeholder ranges (v0.7.2 proposal)'],
      ['Brush grade', 'reference: μ ' + fx(R.mu_brush, DP.ratio) + ', spring ' + fx(R.p_spring / PA_PER_KPA, 0) + ' kPa, total drop ' + fx(R.V_BD, 1) + ' V', 'held at the reference (data gap: a brush-grade table is needed to offer grades)'],
      ['Brush current density and commutator surface speed', 'shown in decision 10, not graded', 'data gap: the limits depend on the brush grade'],
      ['Frame thickness offered', rangeText(RG.t_y_mm, 'mm') + '; materials: ' + FRAME_STEELS.map(k => BH_CURVES[k].label).join('; '), 'placeholder range (v0.7.2 proposal); B–H curves from the FEMM library'],
      ['Frame density and price', fx(DENSITY_FRAME_SHAFT, 0) + ' kg/m³ and price ' + MATERIAL_PRICE.frame + ' for every frame material', 'placeholder (data gap: cast-iron and cast-steel density and price)'],
      ['Frame wall thickness', 'no minimum checked', 'data gap: a minimum-thickness or stiffness rule, or a ruling that none applies'],
      ['Ratings offered', RATINGS_HP.join(', ') + ' hp at 240 V, 1750 rpm; each with its Baldor catalog motor for comparison', 'catalog data read by Research, 17 Dec 2026 (research rev1, Tables 1 and 3)'],
      ['Scaling for another rating (Rule S)', 'k³ = D²L / D²L at ' + REFERENCE_HP + ' hp = [P / P_{' + REFERENCE_HP + '}] × [B_{g,' + REFERENCE_HP + '} / B_{g}], from the output equation D²L = P / (π² ψ B_{g} ac n/60) with n, ψ and ac held; P = ' + REFERENCE_DESIGN.V_T + ' V × catalog I_{A}; B_{g} by output from the table of Still and Siskind (1954, p. 11) (' + RULE_S_BG_LINES.map(r => fx(r[0] / W_PER_KW, 0) + ' kW ' + fx(ruleSGapDensity(r[0]), DP_SHOWN.factor) + ' T').join(', ') + '; held at the 5 kW value below it, so 3 and 5 hp use the same B_{g}). This rating: P = ' + fx(REFERENCE_DESIGN.V_T * catalogRating({ P_rated_W: hpNow() * W_PER_HP }).I_A, 0) + ' W, B_{g} = ' + fx(ruleSGapDensity(REFERENCE_DESIGN.V_T * catalogRating({ P_rated_W: hpNow() * W_PER_HP }).I_A), DP_SHOWN.factor) + ' T, k = ' + fx(k, DP_SHOWN.factor) +
        '. Held sizes × k: core bore, pole height, shoe, coil height, commutator bore, frame and shaft end allowances, the axial layout and the brush height. × hp/' + REFERENCE_HP + ': belt pull, bearing load, stray-load reference current. × k³: housing allowance', 'Rule S adopted by Doug, 18 Dec 2026: Still 1921 p. 74; Still and Siskind 1954 pp. 9–11, 154; Gray 1913 p. 114 (research “scaling rule” rev0_r1). B_{g} below 5 kW held at the first entry (the course team’s choice, not the source’s); the loads × hp/' + REFERENCE_HP + ' and housing × k³ remain assumed'],
      ['Choice ranges for another rating', 'the 5 hp ranges with every length × k (snapped to its step); armature wire shifted by 3 gauges per doubling of current, field wire by 3 gauges per doubling of k (the mean turn); poles, slots, u, turns, N_{F} and the gap unchanged', 'placeholder ranges (v0.7.3)'],
      ['Starting design for another rating', 'the reference motor scaled by k (Rule S); where that rotor would pass the ' + LIMITS.rotorSpeedMax + ' m/s surface-speed gate at ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % overspeed, D is cut to the largest that passes and L raised to keep D²L; the bearing bore snapped down if it would leave no shaft shoulder; then the gap, turns per coil, armature wire, field wire and N_{F} chosen with this model, and the gap, slot width, slot depth and N_{F} polished one step at a time: no red check, fewest amber checks, speed nearest ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm (tests/starting_points.js)', 'scaled by Rule S (v0.7.5); the search rule and rotor cap are assumed (v0.7.3, v0.7.4); a starting point, not an optimum'],
      ['Fan for another rating', 'held at the ' + REFERENCE_HP + ' hp reference (Q ' + REFERENCE_DESIGN.Q_fan + ' m³/s); the fan does not change the cooling in this model', 'fan locked (ruling 17 Dec 2026); a larger motor would have a larger fan'],
      ['Pole bolts offered', BOLT_COUNTS.join(' or ') + ' per pole, ' + BOLT_SIZES.join(', ') + ' (stress areas ISO 898-1)', 'placeholder choices (v0.7.0 proposal)'],
      ['Frame length', 'core length L + ' + mmIn(FRAME_END_ALLOW_M, 0) + ' × k' + ' (the reference motor\u2019s ' + mmIn(REFERENCE_DESIGN.L_fr, 0) + ' − ' + mmIn(REFERENCE_DESIGN.L, 0) + ')', 'rule assumed in v0.5.0, not in the design reference'],
      ['Pole body width w_{p}', fx(POLE_BODY_TO_PITCH * PER_CENT, 1) + ' % of the pole pitch τ (the reference motor\u2019s ' + mmIn(REFERENCE_DESIGN.w_p, 0) + ' at τ = ' + mmIn(Math.PI * REFERENCE_DESIGN.D / REFERENCE_DESIGN.P, 1) + ')', 'rule assumed in v0.5.0, not in the design reference'],
      ['Brush arms', 'one per pole (P)', 'rule assumed in v0.5.0 (lap needs P arms; wave could run with 2)'],
      ['Shaft length', 'bearing span + ' + mmIn(SHAFT_END_ALLOW_M, 0) + ' × k' + ' (the reference motor\u2019s ' + mmIn(REFERENCE_DESIGN.L_shaft, 0) + ' − ' + mmIn(REFERENCE_DESIGN.bearingSpan, 0) + ')', 'rule assumed in v0.7.0, not in the design reference'],
      ['Axial layout for the bearing fit', 'end-winding overhang ' + mmIn(LAYOUT_ASSUMED.endWindingOverhang_m, 0) + ', gap to the commutator ' + mmIn(LAYOUT_ASSUMED.commGap_m, 0) + ', bearing width ' + mmIn(LAYOUT_ASSUMED.bearingWidth_m, 0) + ', bearing shoulder ' + mmIn(LAYOUT_ASSUMED.journalShoulder_m, 0), 'assumed (not in the data); used by the decision 13 fit gates'],
      ['Score weights and end points', 'as in the brief; reference motor ' + refScoreText(), 'proposals; shown as a trial score'],
      ['Amber checks in the score', AMBER_CHECK_POINTS + ' points off the trial score for each amber check', 'course choice: Doug, 21 Dec 2026 (“amber should not score as well as green”); 2 points confirmed 22 Dec 2026'],
      ['Commutator bar depth above the hub bore', 'at least ' + mmIn(LIMITS.commWallMin_m, 0) + ' at every rating (not scaled by k); amber below, red at or below the bore', 'course choice, not from a source: amber ruled 21 Dec 2026; one fixed value, 22 Dec 2026'],
      ['Fit: close to a limit', 'a fit check with less than ' + mmIn(FIT_NEAR_M, 0) + ' to its limit is listed as close', 'placeholder'],
      ['Relative material prices per kg', 'laminations and poles ' + MATERIAL_PRICE.laminations + ', frame and shaft ' + MATERIAL_PRICE.frame + ', copper ' + MATERIAL_PRICE.copper, 'placeholders (not market data)'],
      ['Overspeed test', fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % of the rated-load speed for 1 minute', 'starting value'],
      ['Specific heat for the heat run', 'copper ' + C_COPPER + ', lamination steel ' + C_STEEL + ' J/(kg·°C)', 'handbook values (ruling 16 Dec 2026)'],
      ['Shaft deflection load', 'rotor weight (laminations, armature copper, commutator, shaft)', 'provisional, kept by ruling 16 Dec 2026; shown, not judged'],
      ['Critical speed', 'n_{crit} = (60/2π) √(g/δ) from the same deflection; wanted at least ' + CRIT_SPEED_MARGIN + ' × the overspeed test speed', 'starting value; provisional, shown in Stage 1, not judged' + J],
      ['Shaft stress', 'd = [16/(π τ_{allow}) √((K_{b} M)² + (K_{t} T)²)]^{1/3}, M = ' + BELT_MOMENT_FACTOR + ' × ' + R.F_belt + ' N × ' + mmIn(R.beltOverhang, 0) + ', K_{b} ' + SHAFT_KB + ', K_{t} ' + SHAFT_KT + ', τ_{allow} ' + fx(SHAFT_TAU_ALLOW_PA / PA_PER_KPA / PA_PER_KPA, 0) + ' MPa',
        'provisional; K_{b} kept on top of the belt factor (ruling 16 Dec 2026); shown, not judged'],
      ['Bearing life', 'at least 20,000 h', 'target from the brief; not shown until bearing load ratings are given'],
      ['Frame size', 'NEMA shaft height (in) = first two frame digits / ' + NEMA_HEIGHT_DIVISOR + '; AC T-frame table and the 288AT DC frame: ' + frames + '; the catalog motor’s frame for each rating is in decision 1',
        'provisional (AC table used for a DC motor; DC frame dimensions in research rev1 Table 3 not yet adopted); shown in Stage 1, not judged' + J],
      ['Class ' + R.insulationClass + ' winding rise limit', ins.riseC + ' °C by resistance, ' + AMBIENT_C + ' °C ambient', 'AC motor table used as a stand-in for DC'],
      ['Hot-spot allowance', HOT_SPOT_ADD_C + ' °C added to the calculated rise', 'starting value'],
      ['Wire areas not listed in the source', 'AWG definition: d = ' + fx(AWG_D36_M * M_TO_MM, DP_SHOWN.wire_mm) + ' mm × ' + AWG_RATIO + '^((' + AWG_REF_GAUGE + ' − n)/' + AWG_STEPS + ')', 'ruling 16 Dec 2026'],
      ['Homework answer length', 'up to ' + fx(HW_TEXT_MAX, 0) + ' characters each', 'placeholder'],
      ['Undo history', 'the last ' + LOG_MAX + ' locks', 'placeholder'],
      ['Armature-reaction lesson', 'field wire AWG ' + WEAK_FIELD_AWG + ' against the reference AWG ' + REFERENCE_CHOICE.fieldAWG, 'from the design reference']]),
    el('h3', null, 'Formulas used for the temperature rises'),
    table(['Winding', 'Formula'], [
      ['Armature', 'ΔT_{A} = (P_{cu} + P_{core}) / (w_{c} A_{s}); w_{c} = (' + fx(ARM_COOL_BASE, 0) + ' + v)/' + fx(ARM_COOL_DIV, 0) + ' W/(in²·°C), v = rotor surface speed in ft/min; A_{s} = π D (L + ' + ARM_SURFACE_LENGTH_ADD_M + ' m) + π D²/4, in in² (the ' + ARM_SURFACE_LENGTH_ADD_M + ' is in metres' + J + ')'],
      ['Field coil', 'ΔT_{F} = (I_{F}² R_{F} / P) × ' + FIELD_COOL_COEFF + ' / (1 + ' + FIELD_COOL_SPEED_COEFF + ' v_{a}) / A_{f}; v_{a} rotor surface speed in m/s; A_{f} = 2 [2 (L + w_{p}) + π d_{f}] (h_{f} + d_{f}), in m²'],
      ['Temperature score', 'the hotter winding sets it; the screen names it and shows both rises' + J]]),
    el('h3', null, 'Rulings that fixed values'),
    table(['Item', 'Ruling'], [
      ['Tooth width at the slot bottom', 'at least ' + mmIn(LIMITS.toothRootMin_m, 0) + ', a red check and a gate: the course\u2019s choice of a manufacturing minimum, not from a source (ruling, 21 Dec 2026)'],
      ['Armature ampere-conductors per metre ac', fx(LIMITS.ac[0], 0) + ' to ' + fx(LIMITS.ac[1], 0) + ' A/m: the upper end from the sources, the lower end the course\u2019s choice (ruling, 21 Dec 2026)'],
      ['Commutator under the coil ends', 'D_{comm} ≤ D − 2d_{s}, no lead allowance; a red check and a gate (ruling, 21 Dec 2026)'],
      ['Commutator hub bore', 'D_{comm} > D_{comm,bore} (bore held size × k); a red check and a gate (ruling, 21 Dec 2026)'],
      ['Pole steel', 'M-19 laminations'],
      ['Tooth and core mass', 'S·w_{t}·d_{s}·L_{i} plus the core-back annulus, × ' + fx(DENSITY_LAMINATION, 0) + ' kg/m³'],
      ['Pole mass', 'body w_{p}(h_{p} − t_{shoe}) plus shoe ψτ t_{shoe}, × L_{i} × ' + fx(DENSITY_LAMINATION, 0) + ' kg/m³'],
      ['Volts per bar', 'V_{T} P / C'],
      ['Pole height h_{p}', mmIn(R.h_p, 0) + ' total, including the ' + mmIn(R.t_shoe, 0) + ' shoe'],
      ['Total bearing load F_{b}', fx(R.F_b, 0) + ' N, fixed'],
      ['Insulation class', 'Class ' + R.insulationClass + ' (' + ins.totalC + ' °C total)'],
      ['Decisions open at the Guided level', OPEN_DECISIONS.join(', ') + ' (v0.5.0: poles, gap, D, L and slots; v0.7.0: shaft, bearings and pole bolts at the overview level; v0.7.2: commutator, brushes and frame at the overview level; brush grade, fan and enclosure held at the reference; Doug, 17 Dec 2026)'],
      ['Longitudinal section and isometric', 'drawn from the design; sizes not in the data are drawn schematically and named on screen (end-winding overhang, commutator position, brush height, bearing outside diameter and width, commutator hub)'],
      ['Pole bolts (housing view)', '2 × M10 per pole, starting picks until decision 14 opens; bolt stress areas ISO 898-1'],
      ['Red designs', 'may be kept unlocked and fixed in another decision; a decision is judged on its own checks and those of earlier decisions, and does not lock while one of them is red. Checks of later decisions are listed as still to settle (v0.8.3). The tests and the homework judge the whole design'],
      ['Score gates', 'every red check is a gate, slot fill, brush coverage and bar pitch included; the score, the certificate score and the homework tick wait until all pass; a failed gate is named with its decision' + J],
      ['Rotor-speed gate', 'at the ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % overspeed test'],
      ['Stage 4', 'overload to failure with the limits above; loss of field left out'],
      ['Homework', 'drawn from the design reference, inside the tool; handed in on the test certificate; wording approved (three questions, at least ' + HW_MIN_CHANGED + ' decisions changed); opens after the design is locked and tested, four tasks (v0.8.0 and v0.8.1, Doug 20 Dec 2026)'],
      ['Homework answers', 'not saved; kept only while the page is open'],
      ['Predictions', 'removed: in v0.8.0 a change shows at once with a line saying what moved; in v0.8.1 the overload test shows what failed first without a prediction (Doug, 20 Dec 2026)'],
      ['"What this changes" notes and lesson text', 'approved with Phase 4'],
      ['Overload failure limits', 'hot spot above ' + ins.totalC + ' °C; e_{r} above ' + FAIL_SPARKING_E_R + ' V; rotor surface speed above ' + LIMITS.rotorSpeedMax + ' m/s; ' + RATED_PERCENT + ' % to ' + OVERLOAD_MAX_PERCENT + ' % in steps of ' + OVERLOAD_STEP_PERCENT + ' %'],
      ['Light sparking', 'e_{r} up to ' + fx(LIGHT_SPARKING_E_R, 1) + ' V: light sparking, not a failure; above it: more than light sparking (amber)'],
      ['Voltage test', '±' + fx((VOLTAGE_TEST_FACTORS[1] - 1) * PER_CENT, 0) + ' % V_{T} at rated torque; the printed 17.5 A and 16.3 A are I_{A}, and the screen shows I_{A} and I_{L}' + J],
      ['Speed stability score', 'the brief\'s rule: any rise from 0 to ' + STABILITY_TOP_PERCENT + ' % load gives half marks'],
      ['B–H above the measured data', 'slope of air above the top data point, for every material; flagged on screen'],
      ['Brushes', 'one brush per arm, ' + mmIn(R.t_brush) + ' along the commutator circumference × ' + mmIn(R.w_brush) + ' along the axis, ' + R.brushArms + ' arms; the brush must cover at least m bars (red, a gate)' + J],
      ['Tooth and core flux-density limits', fx(LIMITS.toothB_max, 1) + ' T and ' + fx(LIMITS.coreB_max, 1) + ' T, given only up to ' + LIMITS.limitFreqHz + ' Hz; kept as amber; the motor\'s frequency is shown beside them and the limits are not extrapolated' + J],
      ['Reference motor', 'kept with its limits and its amber checks; the screen gives, for each amber, only the reason the design reference gives' + J],
      ['Critical speed and frame size', 'shown in Stage 1 as provisional, not judged' + J],
      ['Armature-rise formula', 'the ' + ARM_SURFACE_LENGTH_ADD_M + ' term in A_{s} is in metres; the formula is shown with units' + J],
      ['Single-layer e_{r}', '1.056 V against the printed 1.0 V, accepted as is (the design is rejected on volts per bar either way)'],
      ['Stabilizing series winding', 'not included; explained in the lesson text (brief default)']]),
    el('h3', null, 'Data still missing'),
    table(['Missing', 'Until then'], [
      ['1 and 2 hp at 240 V', 'named in decision 1, not offered', 'no armature current found in the catalog (research rev1, gap 1); Still and Siskind give 2 poles below 2 kW'],
      ['Commutating poles and supply of the catalog motors', 'every catalog motor read has interpoles and is rated on rectified (Type C) supply; this tool models neither', 'shown beside decision 1 as a comparison only (research rev1, escalations 2 and 3)'],
      ['Efficiency of the catalog motors', 'not listed by the maker', 'data gap (research rev1, gap 2)'],
      ['Slot liner and wedge thickness, wire insulation (confirmed values)', 'Slot detail shows bare copper; fill limit ' + fx(LIMITS.slotFillMax, DP.ratio) + ' used; insulation test shows the test voltage only'],
      ['Residual flux', 'Loss-of-field test left out; magnetization curve starts at 0 V'],
      ['Load for the rotor-deflection rule', 'Rotor weight used; shaft values and critical speed shown as provisional, not gated'],
      ['Material prices', 'Relative prices above are used for the trial cost category'],
      ['Bearing load ratings', 'Bearing life not shown'],
      ['End-shield stiffness and enclosure cooling', 'Housing locked; drip-proof only'],
      ['Fan curve', 'Fixed reference fan'],
      ['DC frame dimensions', 'AC T-frame table used for the frame size, provisional; no mounting drawing in this release'],
      ['Tooth and core limits above ' + LIMITS.limitFreqHz + ' Hz', 'The ' + LIMITS.limitFreqHz + ' Hz values are shown as amber limits; the motor\'s frequency is shown beside them']]),
    el('h3', null, 'Model'),
    el('p', null, 'Steady state, first-order magnetic-circuit design equations: gap, teeth, core, pole and frame ampere-turns with tabulated B–H curves; armature reaction by Simpson\'s rule over the pole face; copper at ' + T_RATED_WINDING_C + ' °C. Not a field solution. ' +
      'Speed is the result of the design at ' + hpNow() + ' hp; base speed ' + fx(RATED_SPEED_TARGET_RPM, 0) + ' rpm is the target.'),
    );
}
// ── END DATA PAGE ────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────

/** Redraw the decision drawing when its holder changes width (a window resize), at most once a frame. */
function watchDecisionWidth() {
  let raf = 0;
  new ResizeObserver(() => {
    if (raf || !shownPic) return;
    raf = requestAnimationFrame(() => { raf = 0; if (shownPic && shownPic.width() !== shownPic.drawnW) shownPic.draw(); });
  }).observe(document.getElementById('decision'));
}

/** Redraw the view when its width changes (drawings are laid out at their shown width). */
function watchWidth() {
  const body = document.getElementById('viewBody');
  let raf = 0;
  new ResizeObserver(() => {
    if (raf || state.dataOpen) return;
    raf = requestAnimationFrame(() => { raf = 0; if (!state.dataOpen && body.clientWidth !== state.viewWidth) renderView(); });
  }).observe(body);
}

/** Wire the fixed controls and draw the first screen. */
function start() {
  document.getElementById('btnData').addEventListener('click', () => togglePage('data', state.dataOpen !== 'data'));
  document.getElementById('btnTut').addEventListener('click', () => togglePage('tut', state.dataOpen !== 'tut'));
  document.getElementById('btnCert').addEventListener('click', openCertificate);
  document.getElementById('btnRestart').addEventListener('click', restart);
  for (const b of document.querySelectorAll('.tabs button')) {
    b.addEventListener('click', () => { state.view = b.dataset.view; renderView(); });
  }
  document.getElementById('btnOpening').addEventListener('click', () => Intro.show('opening'));
  document.getElementById('btnMeet').addEventListener('click', () => Intro.show('tour'));
  document.getElementById('btnSteps').addEventListener('click', leaveIntro);
  render();
  watchWidth();
  watchDecisionWidth();
  startReferenceRun();
  Intro.init({ solve: (ch, over) => solveDesign(ch, over ? Object.assign(designOf(ch), over) : designOf(ch)), sectionSvg, onStart: leaveIntro });
}

/** Out of the introduction ("Start designing"), or back from the old screen: the fourteen-decision screen at the current decision. */
function leaveIntro() {
  if (state.dataOpen) { state.dataOpen = false; ['dataPage', 'certPage', 'tutPage'].forEach(id => { document.getElementById(id).hidden = true; }); document.getElementById('app').hidden = false; }
  stopWinding(); MachineViews.stop();
  document.getElementById('btnSteps').hidden = true;
  Steps.open();
}

try { start(); } catch (e) {
  const f = document.getElementById('fatal');
  f.textContent = 'The tool could not start: ' + e.message;
  f.hidden = false;
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
