/* ============================================================
   TABLE OF CONTENTS — page (app.js)
   1. Page constants — control ranges and defaults, layout, colours, text
   2. State — the settings the student has chosen
   3. Formatting helpers — numbers, polynomials, DOM and SVG builders
   4. Sidebar — segmented choices and slider / number-box rows, validation
   5. Schematic — block diagram with the live transfer functions
   6. Plots — r(t), y(t) and u(t), e(t) on one time axis
   7. Readouts — step metrics, closed-loop poles, numerics line
   8. Render cycle — one redraw per interaction (requestAnimationFrame)
   9. Start-up
   ============================================================ */

// ── PAGE CONSTANTS ───────────────────────────────────────────────────────────────────────────────
const LOG_POSITIONS = 1000;            // slider positions on a log scale (position 0 = exact 0 where allowed)
const SIG_DIGITS = 4;                  // significant digits for readouts
const SIG_DIGITS_BLOCK = 3;            // significant digits inside the block diagram
const SIG_DIGITS_BOX = 6;              // significant digits written back into a number box
const ZERO_SNAP = 1e-12;               // |x| below this prints as 0 (no "−0")
const VIEW_KEY = 'pid-feedback-control-simulator.view';   // sessionStorage key this tool writes
const DEG_PER_RAD_UI = 180 / Math.PI;
const HZ_PER_RAD_S = 1 / (2 * Math.PI);
const TD_MAX_FRACTION = 0.5;           // step delay at most half the run length
const SIG_DIGITS_DELAY = 6;            // digits when the applied step time is shown
const MS_PER_S = 1000;
const PERCENT = 100;
const HALF = 0.5;
const POINTS_PER_BUCKET = 2;          // decimation keeps the minimum and maximum of each interval
const QUARTER_TURN = Math.PI / 2;      // rad, rotation of the vertical axis title
const NICE_STEPS = [1, 2, 2.5, 5, 10]; // tick spacings × a power of ten
const TICK_EPS = 1e-9;                 // tick loop slack, as a fraction of the spacing
const SCI_ABOVE = 1e4;                 // tick labels at or above this magnitude use the e-notation
const SCI_DIGITS = 3;                  // significant digits of an e-notation tick label
const EMPTY_HALF_RANGE = 1;            // ± range of a plot whose traces are all zero
const LEGEND = { w: 34, h: 12, inset: 1, width: 2.5 };   // legend line sample (px)

/* Control rows: label parts (strings, or {sub} for a subscript), unit, range, slider scale and default. */
const SPECS = {
  K1:    { label: ['Plant gain K'], unit: '', min: 0.1, max: 10, step: 0.01, scale: 'lin', def: 1 },
  tau:   { label: ['Time constant τ'], unit: 's', min: 0.05, max: 10, step: 0.01, scale: 'lin', def: 1 },
  K2:    { label: ['Plant gain K'], unit: '', min: 0.1, max: 10, step: 0.01, scale: 'lin', def: 1 },
  zeta:  { label: ['Damping ratio ζ'], unit: '', min: 0, max: 2, step: 0.01, scale: 'lin', def: 0.5 },
  wn:    { label: ['Natural frequency ω', { sub: 'n' }], unit: 'rad/s', min: 0.5, max: 20, step: 0.1, scale: 'lin', def: 2 },
  Kp:    { label: ['Proportional gain K', { sub: 'p' }], unit: '', min: 0, max: 100, logMin: 0.01, scale: 'log0', def: 2 },
  Ki:    { label: ['Integral gain K', { sub: 'i' }], unit: '1/s', min: 0, max: 100, logMin: 0.01, scale: 'log0', def: 2 },
  Kd:    { label: ['Derivative gain K', { sub: 'd' }], unit: 's', min: 0, max: 20, logMin: 0.001, scale: 'log0', def: 0.2 },
  stepA: { label: ['Step magnitude A'], unit: '', min: -10, max: 10, step: 0.1, scale: 'lin', def: 1 },
  td:    { label: ['Step delay t', { sub: 'd' }], unit: 's', min: 0, max: 5, step: 0.01, scale: 'lin', def: 1 },
  sineA: { label: ['Amplitude A'], unit: '', min: 0, max: 10, step: 0.1, scale: 'lin', def: 1 },
  w:     { label: ['Frequency ω'], unit: 'rad/s', min: 0.05, max: 50, scale: 'log', def: 1 },
  phi:   { label: ['Phase delay φ'], unit: '°', min: 0, max: 360, step: 1, scale: 'lin', def: 0 },
  Tend:  { label: ['Run length T', { sub: 'end' }], unit: 's', min: 1, max: 100, step: 0.5, scale: 'lin', def: 10 },
  N:     { label: ['Derivative filter N'], unit: 'rad/s', min: 10, max: 1000, scale: 'log', def: 100 }
};
const ROWS = {
  system1: ['K1', 'tau'], system2: ['K2', 'zeta', 'wn'], ctrl: ['Kp', 'Ki', 'Kd'],
  step: ['stepA', 'td'], sine: ['sineA', 'w', 'phi'], sim: ['Tend'], adv: ['N']
};

/* Schematic geometry (SVG user units, viewBox 960 × 172 starting at y = 30). */
const SC = {
  wireY: 90, rStartX: 14, sumX: 140, sumR: 16,
  ctrlX: 206, ctrlW: 344, blkTop: 46, blkH: 88,
  plantX: 616, plantW: 244, outEndX: 952, tapX: 906, fbY: 190,
  arrow: 9, arrowHalf: 5, dotR: 4,
  sigDy: -10, titleDy: 21, lawDy: 58, numDy: 44, barDy: 52, denDy: 74, symDy: 21,
  barHalf: 100, plusDx: -30, plusDy: -8, minusDx: 10, minusDy: 38, subDy: 5, subUp: -5
};

/* Plot geometry (CSS px) and styles. */
const PL = {
  left: 84, right: 18, top: 12, bottom: 44, tickLen: 5, ticksX: 10, ticksY: 6,
  pad: 0.08, font: '13px Arial, Helvetica, sans-serif', fontBold: 'bold 15px Arial, Helvetica, sans-serif',
  labelGap: 4, axisTitleDy: 34, tickLabelDy: 18, yLabelDx: 8, msgPadX: 14, msgPadY: 10, msgLine: 20,
  gridAlpha: 0.18, markerAlpha: 0.7, markerDash: [2, 4], traceWidth: 2.2, axisWidth: 1, msgBorder: 1.5
};
const TRACE_STYLES = {
  light: { r: '#1d4ed8', y: '#b91c1c', u: '#6b21a8', e: '#a14800', axis: '#14202c', grid: '#14202c', bg: '#ffffff', msgBg: '#fde7e5', msgInk: '#8f1d16' },
  dark:  { r: '#8fb8ff', y: '#ff8a80', u: '#d6b0ff', e: '#ffc061', axis: '#e7ebf0', grid: '#e7ebf0', bg: '#1b2129', msgBg: '#3d1b18', msgInk: '#ffb3ab' }
};
const DASH = { r: [8, 5], y: [], u: [], e: [3, 3] };

const TEXT = {
  offP: 'Not used in P mode. The value is kept for PI and PID.',
  offPI: 'Not used in PI mode. The value is kept for PID.',
  unstable: 'Closed loop is unstable for these settings',
  numerical: 'Numerical step too coarse for these settings: run stopped',
  filterHint: ['Derivative term K', { sub: 'd' }, 'N s/(s + N): a larger N is closer to an ideal derivative.']
};

// ── STATE ────────────────────────────────────────────────────────────────────────────────────────
const state = {
  order: 1, mode: 'P', input: 'step', view: 'light',
  values: {}            // current value of every control row, keyed as in SPECS
};
Object.keys(SPECS).forEach(function (k) { state.values[k] = SPECS[k].def; });
const rowEls = {};      // DOM handles of every control row
const notes = {};       // persistent warning text per row (clamped or refused entries)
let frameRequested = false;

/** Settings in the engine's form. */
function buildConfig() {
  const v = state.values;
  return {
    plant: state.order === 1 ? { order: 1, K: v.K1, tau: v.tau } : { order: 2, K: v.K2, zeta: v.zeta, wn: v.wn },
    ctrl: { mode: state.mode, Kp: v.Kp, Ki: v.Ki, Kd: v.Kd, N: v.N },
    input: state.input === 'step' ? { type: 'step', A: v.stepA, td: v.td } : { type: 'sine', A: v.sineA, w: v.w, phiDeg: v.phi },
    Tend: v.Tend
  };
}

// ── FORMATTING HELPERS ───────────────────────────────────────────────────────────────────────────
/** Number with a set count of significant digits, no exponent in the usual range, no "−0", true minus sign. */
function fmt(x, digits) {
  if (!isFinite(x)) return String(x);
  if (Math.abs(x) < ZERO_SNAP) return '0';
  let s = String(parseFloat(x.toPrecision(digits || SIG_DIGITS)));
  if (s.indexOf('e') >= 0) s = x.toPrecision(digits || SIG_DIGITS);
  return s.replace('-', '\u2212');
}

/** Coefficient text in a polynomial: "" for 1 (unless it is the constant term). */
function coefText(c, isConst, digits) {
  if (!isConst && Math.abs(c - 1) < ZERO_SNAP) return '';
  return fmt(c, digits);
}

/** Polynomial in s as text, e.g. "s² + 2s + 4"; zero terms left out. */
function polyText(coeffs, digits) {
  const n = coeffs.length - 1, sup = ['', '', '\u00b2', '\u00b3', '\u2074', '\u2075'];
  const parts = [];
  coeffs.forEach(function (c, i) {
    const p = n - i;
    if (Math.abs(c) < ZERO_SNAP) return;
    const mag = coefText(Math.abs(c), p === 0, digits) + (p === 0 ? '' : 's' + sup[p]);
    parts.push({ neg: c < 0, text: mag });
  });
  if (!parts.length) return '0';
  return parts.map(function (t, i) {
    if (i === 0) return (t.neg ? '\u2212' : '') + t.text;
    return (t.neg ? ' \u2212 ' : ' + ') + t.text;
  }).join('');
}

/** New element with a class and optional text. */
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Append label parts (strings and {sub}) to a DOM node. */
function appendParts(node, parts) {
  parts.forEach(function (p) {
    if (typeof p === 'string') node.appendChild(document.createTextNode(p));
    else node.appendChild(el('sub', null, p.sub));
  });
}

/** Plain-text form of label parts (for aria-label). */
function partsText(parts) {
  return parts.map(function (p) { return typeof p === 'string' ? p : p.sub; }).join('');
}

const SVG_NS = 'http://www.w3.org/2000/svg';
/** New SVG element with attributes. */
function svgEl(tag, attrs, parent) {
  const e = document.createElementNS(SVG_NS, tag);
  Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
  if (parent) parent.appendChild(e);
  return e;
}

/** Set an SVG text node's content from parts; {sub} parts become lowered, smaller tspans. */
function setSvgText(node, parts) {
  while (node.firstChild) node.removeChild(node.firstChild);
  parts.forEach(function (p) {
    if (typeof p === 'string') { svgEl('tspan', {}, node).textContent = p; return; }
    svgEl('tspan', { class: 'sub', dy: SC.subDy }, node).textContent = p.sub;
    svgEl('tspan', { dy: SC.subUp }, node).textContent = '\u200a';
  });
}

// ── SIDEBAR ──────────────────────────────────────────────────────────────────────────────────────
/** Segmented button group; onPick(value) is called on a click. */
function buildSegmented(id, options, current, onPick) {
  const host = document.getElementById(id);
  const buttons = options.map(function (o) {
    const b = el('button', null, o.label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(o.value === current));
    b.addEventListener('click', function () {
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      onPick(o.value);
    });
    host.appendChild(b);
    return b;
  });
}

/** Slider position (0 … LOG_POSITIONS or the value itself) for a value on a row's scale. */
function toPosition(spec, v) {
  if (spec.scale === 'lin') return v;
  const lo = spec.scale === 'log0' ? spec.logMin : spec.min;
  if (spec.scale === 'log0' && v <= 0) return 0;
  const first = spec.scale === 'log0' ? 1 : 0;
  const span = LOG_POSITIONS - first;
  const f = Math.log(Math.max(v, lo) / lo) / Math.log(spec.max / lo);
  return Math.round(first + f * span);
}

/** Value for a slider position on a row's scale. */
function fromPosition(spec, pos) {
  if (spec.scale === 'lin') return pos;
  if (spec.scale === 'log0' && pos <= 0) return 0;
  const lo = spec.scale === 'log0' ? spec.logMin : spec.min;
  const first = spec.scale === 'log0' ? 1 : 0;
  const f = (pos - first) / (LOG_POSITIONS - first);
  return parseFloat((lo * Math.pow(spec.max / lo, f)).toPrecision(SIG_DIGITS_BLOCK));
}

/** Current upper limit of a row (the step delay follows the run length). */
function maxOf(key) {
  return key === 'td' ? TD_MAX_FRACTION * state.values.Tend : SPECS[key].max;
}

/** One control row: label, slider, number box, unit and a note line. */
function buildRow(key, host) {
  const spec = SPECS[key];
  const row = el('div', 'ctl');
  const label = el('label');
  label.htmlFor = 'num-' + key;
  appendParts(label, spec.label);
  const line = el('div', 'ctl-line');
  const range = el('input');
  range.type = 'range'; range.id = 'rng-' + key;
  range.setAttribute('aria-label', partsText(spec.label) + (spec.unit ? ' (' + spec.unit + ')' : '') + ', slider');
  if (spec.scale === 'lin') { range.min = spec.min; range.max = spec.max; range.step = spec.step; }
  else { range.min = 0; range.max = LOG_POSITIONS; range.step = 1; }
  const num = el('input');
  num.type = 'number'; num.id = 'num-' + key; num.step = 'any';
  num.min = spec.min; num.max = spec.max;
  const unit = el('span', 'unit', spec.unit);
  const note = el('div', 'note');
  note.id = 'note-' + key;
  note.setAttribute('aria-live', 'polite');
  range.setAttribute('aria-describedby', note.id);
  num.setAttribute('aria-describedby', note.id);
  line.appendChild(range); line.appendChild(num); line.appendChild(unit);
  row.appendChild(label); row.appendChild(line); row.appendChild(note);
  host.appendChild(row);
  rowEls[key] = { row: row, range: range, num: num, note: note };
  range.addEventListener('input', function () {
    notes[key] = '';
    setValue(key, fromPosition(spec, Number(range.value)), 'slider');
  });
  num.addEventListener('change', function () { onNumberEntry(key); });
  showValue(key);
}

/** Validate a typed entry: refuse non-numbers, clamp to the range and say so. */
function onNumberEntry(key) {
  const spec = SPECS[key], box = rowEls[key].num;
  const v = box.value === '' ? NaN : Number(box.value);
  const lo = spec.min, hi = maxOf(key);
  if (!isFinite(v)) {
    notes[key] = 'Not a number. Enter a value from ' + fmt(lo) + ' to ' + fmt(hi) + '; kept ' + fmt(state.values[key]) + '.';
    showValue(key); scheduleRender(); return;
  }
  let use = v;
  if (v < lo) { use = lo; notes[key] = 'Entered ' + fmt(v) + ' is below the minimum; using ' + fmt(lo) + '.'; }
  else if (v > hi) {
    use = hi;
    notes[key] = 'Entered ' + fmt(v) + ' is above the maximum' + (key === 'td' ? ' (half the run length)' : '') + '; using ' + fmt(hi) + '.';
  } else notes[key] = '';
  setValue(key, use, 'box');
}

/** Store a value, keep dependent limits consistent, refresh the row and schedule a redraw. */
function setValue(key, v, source) {
  state.values[key] = v;
  if (key === 'Tend') limitDelay();
  showValue(key, source);
  scheduleRender();
}

/** Keep the step delay within half the run length; say so when it is reduced. */
function limitDelay() {
  const hi = maxOf('td');
  const r = rowEls.td;
  if (r) r.range.max = hi;
  if (state.values.td > hi) {
    state.values.td = hi;
    notes.td = 'Delay reduced to ' + fmt(hi) + ' s: it may be at most half the run length.';
    showValue('td');
  }
}

/** Write a row's value into its slider and number box (the box keeps what the student typed when valid). */
function showValue(key, source) {
  const r = rowEls[key];
  if (!r) return;
  const spec = SPECS[key], v = state.values[key];
  if (source !== 'slider') r.range.value = toPosition(spec, v);
  if (source !== 'box' || notes[key]) r.num.value = String(parseFloat(v.toPrecision(SIG_DIGITS_BOX)));
}

/** Notes under each row: refusals and clamps (warning colour), mode reasons, equivalents (Hz, time delay). */
function updateNotes(cfg, sim) {
  const v = state.values;
  const info = {};
  info.w = '= ' + fmt(v.w * HZ_PER_RAD_S) + ' Hz';
  info.phi = 'equivalent time delay φ/ω = ' + fmt(v.phi / DEG_PER_RAD_UI / v.w) + ' s';
  if (cfg.input.type === 'step' && Math.abs(sim.tdEff - v.td) > ZERO_SNAP) {
    info.td = 'Step applied at t = ' + fmt(sim.tdEff, SIG_DIGITS_DELAY) + ' s (nearest time step).';
  }
  const off = {};
  if (state.mode === 'P') { off.Ki = TEXT.offP; off.Kd = TEXT.offP; }
  if (state.mode === 'PI') off.Kd = TEXT.offPI;
  Object.keys(rowEls).forEach(function (k) {
    const r = rowEls[k];
    const isOff = !!off[k];
    r.row.classList.toggle('off', isOff);
    r.range.disabled = isOff; r.num.disabled = isOff;
    const warn = notes[k];
    r.note.textContent = warn || off[k] || info[k] || '';
    r.note.classList.toggle('warn', !!warn);
  });
  const f = document.getElementById('input-formula');
  while (f.firstChild) f.removeChild(f.firstChild);
  if (cfg.input.type === 'step') {
    appendParts(f, ['r(t) = A·u', { sub: 's' }, '(t − t', { sub: 'd' }, ') = ' + fmt(v.stepA) + '·u', { sub: 's' },
      '(t − ' + fmt(v.td) + ' s)']);
  } else {
    appendParts(f, ['r(t) = A·sin(ωt − φ) = ' + fmt(v.sineA) + '·sin(' + fmt(v.w) + 't − ' + fmt(v.phi) + '°)']);
  }
}

/** Show the rows of the selected plant and input only. */
function showRowSets() {
  ROWS.system1.forEach(function (k) { rowEls[k].row.hidden = state.order !== 1; });
  ROWS.system2.forEach(function (k) { rowEls[k].row.hidden = state.order !== 2; });
  ROWS.step.forEach(function (k) { rowEls[k].row.hidden = state.input !== 'step'; });
  ROWS.sine.forEach(function (k) { rowEls[k].row.hidden = state.input !== 'sine'; });
}

/** Apply the light or dark view and remember it for this session. */
function applyView(view) {
  state.view = view;
  document.documentElement.setAttribute('data-theme', view);
  try { window.sessionStorage.setItem(VIEW_KEY, view); } catch (err) { /* storage blocked: the view still applies */ }
}

/** Build the whole sidebar. */
function buildSidebar() {
  buildSegmented('seg-order', [{ label: 'First order', value: 1 }, { label: 'Second order', value: 2 }], state.order,
    function (v) { state.order = v; showRowSets(); scheduleRender(); });
  buildSegmented('seg-mode', [{ label: 'P', value: 'P' }, { label: 'PI', value: 'PI' }, { label: 'PID', value: 'PID' }], state.mode,
    function (v) { state.mode = v; scheduleRender(); });
  buildSegmented('seg-input', [{ label: 'Step', value: 'step' }, { label: 'Sinusoid', value: 'sine' }], state.input,
    function (v) { state.input = v; showRowSets(); scheduleRender(); });
  buildSegmented('seg-view', [{ label: 'Light view', value: 'light' }, { label: 'Dark view', value: 'dark' }], state.view,
    function (v) { applyView(v); scheduleRender(); });
  const sys = document.getElementById('ctl-system');
  ROWS.system1.concat(ROWS.system2).forEach(function (k) { buildRow(k, sys); });
  ROWS.ctrl.forEach(function (k) { buildRow(k, document.getElementById('ctl-ctrl')); });
  ROWS.step.concat(ROWS.sine).forEach(function (k) { buildRow(k, document.getElementById('ctl-input')); });
  ROWS.sim.forEach(function (k) { buildRow(k, document.getElementById('ctl-sim')); });
  ROWS.adv.forEach(function (k) { buildRow(k, document.getElementById('ctl-adv')); });
  appendParts(document.getElementById('filter-hint'), TEXT.filterHint);
  limitDelay();
  showRowSets();
}

// ── SCHEMATIC ────────────────────────────────────────────────────────────────────────────────────
const schem = {};       // SVG text nodes updated on every render

/** Wire with an arrowhead at its end (horizontal or vertical segments). */
function arrowWire(svg, x1, y1, x2, y2) {
  svgEl('line', { class: 'wire', x1: x1, y1: y1, x2: x2, y2: y2 }, svg);
  const dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
  const bx = x2 - dx * SC.arrow, by = y2 - dy * SC.arrow;
  const px = dy * SC.arrowHalf, py = dx * SC.arrowHalf;
  svgEl('polygon', { class: 'arrowhead', points: [x2, y2, bx + px, by + py, bx - px, by - py].join(' ') }, svg);
}

/** Text node at a position with a class. */
function svgText(svg, x, y, cls, anchor) {
  return svgEl('text', { x: x, y: y, class: cls || '', 'text-anchor': anchor || 'middle' }, svg);
}

/** Draw the fixed parts of the block diagram once and keep handles to the live text. */
function buildSchematic() {
  const svg = document.getElementById('schem');
  const y = SC.wireY, top = SC.blkTop;
  const ctrlR = SC.ctrlX + SC.ctrlW, plantR = SC.plantX + SC.plantW;
  arrowWire(svg, SC.rStartX, y, SC.sumX - SC.sumR, y);
  svgEl('circle', { class: 'blk', cx: SC.sumX, cy: y, r: SC.sumR }, svg);
  svgText(svg, SC.sumX + SC.plusDx, y + SC.plusDy, 'sgn').textContent = '+';
  svgText(svg, SC.sumX + SC.minusDx, y + SC.minusDy, 'sgn', 'start').textContent = '\u2212';
  arrowWire(svg, SC.sumX + SC.sumR, y, SC.ctrlX, y);
  svgEl('rect', { class: 'blk', x: SC.ctrlX, y: top, width: SC.ctrlW, height: SC.blkH }, svg);
  arrowWire(svg, ctrlR, y, SC.plantX, y);
  svgEl('rect', { class: 'blk', x: SC.plantX, y: top, width: SC.plantW, height: SC.blkH }, svg);
  arrowWire(svg, plantR, y, SC.outEndX, y);
  svgEl('circle', { class: 'dot', cx: SC.tapX, cy: y, r: SC.dotR }, svg);
  svgEl('polyline', { class: 'wire', points: [SC.tapX, y, SC.tapX, SC.fbY, SC.sumX, SC.fbY].join(' ') }, svg);
  arrowWire(svg, SC.sumX, SC.fbY, SC.sumX, y + SC.sumR);
  setSvgText(svgText(svg, (SC.rStartX + SC.sumX - SC.sumR) * HALF, y + SC.sigDy, 'sig'), ['R(s)']);
  setSvgText(svgText(svg, (SC.sumX + SC.sumR + SC.ctrlX) * HALF, y + SC.sigDy, 'sig'), ['E(s)']);
  setSvgText(svgText(svg, (ctrlR + SC.plantX) * HALF, y + SC.sigDy, 'sig'), ['U(s)']);
  setSvgText(svgText(svg, (SC.tapX + SC.outEndX) * HALF, y + SC.sigDy, 'sig'), ['Y(s)']);
  const cx = SC.ctrlX + SC.ctrlW * HALF, px = SC.plantX + SC.plantW * HALF;
  schem.ctrlTitle = svgText(svg, cx, top + SC.titleDy, 'title');
  schem.ctrlLaw = svgText(svg, cx, top + SC.lawDy, 'law');
  schem.ctrlSym = svgText(svg, cx, top + SC.blkH + SC.symDy, 'sym');
  schem.plantTitle = svgText(svg, px, top + SC.titleDy, 'title');
  schem.plantNum = svgText(svg, px, top + SC.numDy, 'law');
  svgEl('line', { class: 'wire', x1: px - SC.barHalf, y1: top + SC.barDy, x2: px + SC.barHalf, y2: top + SC.barDy }, svg);
  schem.plantDen = svgText(svg, px, top + SC.denDy, 'law');
  schem.plantSym = svgText(svg, px, top + SC.blkH + SC.symDy, 'sym');
}

/** Controller law with the acting terms and current values, e.g. "2 + 2/s". */
function controllerLawText(g) {
  const terms = [];
  if (g.Kp !== 0) terms.push(fmt(g.Kp, SIG_DIGITS_BLOCK));
  if (g.Ki !== 0) terms.push(fmt(g.Ki, SIG_DIGITS_BLOCK) + '/s');
  if (g.Kd !== 0) terms.push(fmt(g.Kd, SIG_DIGITS_BLOCK) + '·' + fmt(g.N, SIG_DIGITS_BLOCK) + 's/(s + ' + fmt(g.N, SIG_DIGITS_BLOCK) + ')');
  return terms.length ? terms.join(' + ') : '0';
}

/** Update the live text of the block diagram. */
function drawSchematic(cfg, sim) {
  const g = sim.gains;
  setSvgText(schem.ctrlTitle, ['Controller C(s), ' + state.mode]);
  setSvgText(schem.ctrlLaw, [controllerLawText(g)]);
  const sym = { P: ['C(s) = K', { sub: 'p' }],
    PI: ['C(s) = K', { sub: 'p' }, ' + K', { sub: 'i' }, '/s'],
    PID: ['C(s) = K', { sub: 'p' }, ' + K', { sub: 'i' }, '/s + K', { sub: 'd' }, 'N s/(s + N)'] };
  setSvgText(schem.ctrlSym, sym[state.mode]);
  const p = cfg.plant;
  if (p.order === 1) {
    setSvgText(schem.plantTitle, ['Plant G(s), first order']);
    setSvgText(schem.plantNum, [fmt(p.K, SIG_DIGITS_BLOCK)]);
    setSvgText(schem.plantDen, [polyText([p.tau, 1], SIG_DIGITS_BLOCK)]);
    setSvgText(schem.plantSym, ['G(s) = K/(τs + 1)']);
  } else {
    setSvgText(schem.plantTitle, ['Plant G(s), second order']);
    setSvgText(schem.plantNum, [fmt(p.K * p.wn * p.wn, SIG_DIGITS_BLOCK)]);
    setSvgText(schem.plantDen, [polyText([1, 2 * p.zeta * p.wn, p.wn * p.wn], SIG_DIGITS_BLOCK)]);
    setSvgText(schem.plantSym, ['G(s) = Kω', { sub: 'n' }, '²/(s² + 2ζω', { sub: 'n' }, 's + ω', { sub: 'n' }, '²)']);
  }
  document.getElementById('schem').setAttribute('aria-label', 'Block diagram: R(s) to a summing junction, E(s) to C(s) = ' +
    controllerLawText(g) + ', U(s) to G(s) = ' + schem.plantNum.textContent + ' over ' + schem.plantDen.textContent +
    ', Y(s) fed back with a minus sign.');
}

// ── PLOTS ────────────────────────────────────────────────────────────────────────────────────────
/** About n "nice" tick values covering [lo, hi]. */
function niceTicks(lo, hi, n) {
  const raw = (hi - lo) / n;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let step = NICE_STEPS[NICE_STEPS.length - 1] * mag;
  for (let i = 0; i < NICE_STEPS.length; i++) { if (NICE_STEPS[i] * mag >= raw) { step = NICE_STEPS[i] * mag; break; } }
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * TICK_EPS; v += step) out.push(Math.abs(v) < step * TICK_EPS ? 0 : v);
  return out;
}

/** Tick label: plain numbers, or a short e-notation (e.g. "−1.5e6") for large values so labels stay narrow. */
function tickText(v) {
  if (Math.abs(v) < SCI_ABOVE) return fmt(v);
  const ex = Math.floor(Math.log10(Math.abs(v)));
  return fmt(v / Math.pow(10, ex), SCI_DIGITS) + 'e' + ex;
}

/** Size a canvas to its CSS box at the device pixel ratio; returns the 2-D context and CSS size. */
function prepareCanvas(cv) {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx: ctx, w: w, h: h };
}

/** Legend entries: a line sample in the trace's colour and dash, then the name and unit. */
function drawLegend(id, items, colors) {
  const host = document.getElementById(id);
  while (host.firstChild) host.removeChild(host.firstChild);
  items.forEach(function (it) {
    const span = el('span');
    const sv = svgEl('svg', { viewBox: [0, 0, LEGEND.w, LEGEND.h].join(' '), 'aria-hidden': 'true' });
    svgEl('line', { x1: LEGEND.inset, y1: LEGEND.h * HALF, x2: LEGEND.w - LEGEND.inset, y2: LEGEND.h * HALF,
      stroke: colors[it.key], 'stroke-width': LEGEND.width,
      'stroke-dasharray': DASH[it.key].length ? DASH[it.key].join(' ') : 'none' }, sv);
    span.appendChild(sv);
    span.appendChild(document.createTextNode(it.text));
    host.appendChild(span);
  });
}

/** Draw one plot: axes, grid, ticks, step-delay marker, traces and any stop message. */
function drawPlot(cv, sim, cfg, traces, yTitle, colors) {
  const c = prepareCanvas(cv), ctx = c.ctx;
  const x0 = PL.left, x1 = c.w - PL.right, y0 = PL.top, y1 = c.h - PL.bottom;
  ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, c.w, c.h);
  // Range over the plotted points of every trace, including 0.
  let lo = 0, hi = 0;
  traces.forEach(function (tr) { tr.idx.forEach(function (i) { const v = tr.data[i]; if (v < lo) lo = v; if (v > hi) hi = v; }); });
  if (hi - lo <= ZERO_SNAP) { hi = EMPTY_HALF_RANGE; lo = -EMPTY_HALF_RANGE; }
  const pad = (hi - lo) * PL.pad; lo -= pad; hi += pad;
  const T = cfg.Tend;
  const sx = function (t) { return x0 + (x1 - x0) * t / T; };
  const sy = function (v) { return y1 - (y1 - y0) * (v - lo) / (hi - lo); };
  ctx.font = PL.font; ctx.lineWidth = PL.axisWidth;
  // Grid and tick labels.
  ctx.strokeStyle = colors.grid; ctx.fillStyle = colors.axis;
  ctx.globalAlpha = PL.gridAlpha;
  const tx = niceTicks(0, T, PL.ticksX), ty = niceTicks(lo, hi, PL.ticksY);
  ctx.beginPath();
  tx.forEach(function (t) { ctx.moveTo(sx(t), y0); ctx.lineTo(sx(t), y1); });
  ty.forEach(function (v) { ctx.moveTo(x0, sy(v)); ctx.lineTo(x1, sy(v)); });
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = colors.axis;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  tx.forEach(function (t) { ctx.fillText(tickText(t), sx(t), y1 + PL.tickLabelDy); });
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ty.forEach(function (v) { ctx.fillText(tickText(v), x0 - PL.tickLen - PL.labelGap, sy(v)); });
  ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('t (s)', x1, y1 + PL.axisTitleDy);
  ctx.save();
  ctx.translate(PL.yLabelDx + PL.labelGap, (y0 + y1) * HALF); ctx.rotate(-QUARTER_TURN);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(yTitle, 0, 0);
  ctx.restore();
  // Step-delay marker on the time axis.
  if (cfg.input.type === 'step' && sim.tdEff > 0) {
    const xm = sx(sim.tdEff);
    ctx.save(); ctx.globalAlpha = PL.markerAlpha; ctx.setLineDash(PL.markerDash);
    ctx.beginPath(); ctx.moveTo(xm, y0); ctx.lineTo(xm, y1); ctx.stroke(); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText('\u25b2 step at ' + fmt(sim.tdEff) + ' s', xm - PL.tickLen, y1 + PL.axisTitleDy);
  }
  // Traces.
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
  ctx.lineWidth = PL.traceWidth; ctx.lineJoin = 'round';
  traces.forEach(function (tr) {
    ctx.strokeStyle = colors[tr.key]; ctx.setLineDash(DASH[tr.key]);
    ctx.beginPath();
    tr.idx.forEach(function (i, k) {
      const X = sx(i * sim.dt), Y = sy(tr.data[i]);
      if (k === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    });
    ctx.stroke();
  });
  ctx.restore();
  ctx.setLineDash([]);
  // Stop or instability message.
  const lines = [];
  if (sim.stopped === 'numerical') lines.push(TEXT.numerical + ' at t = ' + fmt(sim.tStop) + ' s');
  else if (sim.stopped === 'unstable' || sim.poles.verdict === 'unstable') {
    lines.push(TEXT.unstable);
    if (sim.stopped) lines.push('Run stopped at t = ' + fmt(sim.tStop) + ' s: |y| passed ' + tickText(sim.limit) + '.');
  }
  if (lines.length) drawMessage(ctx, lines, (x0 + x1) * HALF, (y0 + y1) * HALF, colors);
}

/** Boxed message centred on the plot. */
function drawMessage(ctx, lines, cx, cy, colors) {
  ctx.font = PL.fontBold;
  const w = Math.max.apply(null, lines.map(function (s) { return ctx.measureText(s).width; })) + 2 * PL.msgPadX;
  const h = lines.length * PL.msgLine + 2 * PL.msgPadY;
  ctx.fillStyle = colors.msgBg; ctx.strokeStyle = colors.msgInk; ctx.lineWidth = PL.msgBorder;
  ctx.fillRect(cx - w * HALF, cy - h * HALF, w, h); ctx.strokeRect(cx - w * HALF, cy - h * HALF, w, h);
  ctx.fillStyle = colors.msgInk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach(function (s, i) { ctx.fillText(s, cx, cy - h * HALF + PL.msgPadY + (i + HALF) * PL.msgLine); });
  ctx.font = PL.font;
}

/** Both plots and their legends. */
function drawPlots(cfg, sim) {
  const colors = TRACE_STYLES[state.view];
  const extra = sim.kd > 0 ? [sim.kd - 1, sim.kd] : [];
  const tr = function (key, data) { return { key: key, data: data, idx: decimate(data, extra) }; };
  drawLegend('legend1', [{ key: 'r', text: 'r(t), reference input (output units)' },
    { key: 'y', text: 'y(t), plant output (output units)' }], colors);
  drawLegend('legend2', [{ key: 'u', text: 'u(t), controller output (actuator units)' },
    { key: 'e', text: 'e(t) = r(t) − y(t), error (output units)' }], colors);
  drawPlot(document.getElementById('plot1'), sim, cfg, [tr('r', sim.r), tr('y', sim.y)], 'r(t), y(t)', colors);
  drawPlot(document.getElementById('plot2'), sim, cfg, [tr('u', sim.u), tr('e', sim.e)], 'u(t), e(t)', colors);
  const yEnd = sim.y[sim.y.length - 1];
  document.getElementById('plot1').setAttribute('aria-label', 'Plot of r(t) and y(t) against time from 0 to ' + fmt(cfg.Tend) +
    ' s; y at the end of the run is ' + fmt(yEnd) + '.');
  document.getElementById('plot2').setAttribute('aria-label', 'Plot of u(t) and e(t) against time; e at the end of the run is ' +
    fmt(sim.e[sim.e.length - 1]) + '.');
}

// ── READOUTS ─────────────────────────────────────────────────────────────────────────────────────
/** Table with a header row and body rows; each cell is text or {text, cls}. */
function table(head, rows) {
  const t = el('table'), thead = el('thead'), tb = el('tbody'), hr = el('tr');
  head.forEach(function (h) { hr.appendChild(el('th', null, h)); });
  thead.appendChild(hr); t.appendChild(thead);
  rows.forEach(function (r) {
    const tr = el('tr');
    r.forEach(function (c) {
      const cell = typeof c === 'string' ? { text: c } : c;
      tr.appendChild(el('td', cell.cls || '', cell.text));
    });
    tb.appendChild(tr);
  });
  t.appendChild(tb);
  return t;
}

/** Replace a container's content. */
function fill(id, nodes) {
  const host = document.getElementById(id);
  while (host.firstChild) host.removeChild(host.firstChild);
  nodes.forEach(function (n) { host.appendChild(n); });
}

/** Step metrics readout, or the reason it is not shown. */
function showMetrics(met, sim) {
  const why = {
    'not-step': 'Step metrics apply to the step input only.',
    'unstable': 'No metrics: the closed loop is unstable for these settings.',
    'zero-step': 'No metrics: the step magnitude A is 0.',
    'zero-final': 'No metrics: the final value is 0 for these settings.'
  };
  if (met.status !== 'ok') { fill('metrics', [el('p', met.status === 'unstable' ? 'msg bad' : 'msg', why[met.status])]); return; }
  const s = function (t) { return t === null || t === undefined ? 'not reached in this run' : fmt(t) + ' s'; };
  const notSettled = { text: 'not settled in this run', cls: 'edge' };
  let peakT = 'no overshoot', os = '0 % (no overshoot)';
  if (met.peakState === 'peak') { peakT = s(met.peakTime); os = fmt(met.overshoot) + ' %'; }
  if (met.peakState === 'end') { peakT = 'peak not reached in this run'; os = 'at least ' + fmt(met.overshoot) + ' %'; }
  const rows = [
    ['Final value y(∞) = A·T(0)', { text: fmt(met.yss), cls: 'num' }],
    ['Rise time, 10 % to 90 %', { text: s(met.rise), cls: 'num' }],
    ['Peak time', { text: peakT, cls: 'num' }],
    ['Percent overshoot', { text: os, cls: 'num' }],
    ['Settling time, 2 %', met.settled ? { text: s(met.settling), cls: 'num' } : notSettled],
    ['Steady-state error, e at the end of the run', met.settled ? { text: fmt(met.ess) + ' (' + fmt(PERCENT * met.ess / met.A) + ' % of A)', cls: 'num' } : notSettled]
  ];
  fill('metrics', [table(['Quantity', 'Value'], rows),
    el('p', 'caption', 'Times measured from the step at t = ' + fmt(sim.tdEff) + ' s.')]);
}

/** Closed-loop poles readout: real poles and complex pairs σ ± jω_d with ζ and ω_n; unstable poles flagged in words. */
function showPoles(cfg, sim) {
  const tf = closedLoopTF(cfg);
  document.getElementById('charpoly').textContent = 'Characteristic equation 1 + C(s)G(s) = 0: ' + polyText(tf.den, SIG_DIGITS) + ' = 0';
  const rows = [];
  const status = function (p) {
    if (p.status === 'unstable') return { text: 'unstable (Re > 0)', cls: 'bad' };
    if (p.status === 'marginal') return { text: 'on the jω axis (marginal)', cls: 'edge' };
    return { text: 'stable', cls: 'good' };
  };
  sim.poles.poles.forEach(function (p) {
    if (p.im < 0) return;    // the lower member of a pair is shown with its upper member
    const mag = Math.hypot(p.re, p.im);
    if (p.im === 0) rows.push([{ text: fmt(p.re), cls: 'num' }, '—', '—', status(p)]);
    else rows.push([{ text: fmt(p.re) + ' ± j' + fmt(p.im), cls: 'num' }, { text: fmt(-p.re / mag), cls: 'num' },
      { text: fmt(mag) + ' rad/s', cls: 'num' }, status(p)]);
  });
  const nodes = [table(['Pole s (1/s)', 'ζ', 'ω\u2099', 'Status'], rows)];
  const v = sim.poles.verdict;
  if (v === 'unstable') nodes.push(el('p', 'msg bad', 'Unstable: at least one pole has a positive real part.'));
  if (v === 'marginal') nodes.push(el('p', 'msg edge', 'Marginal: a pole lies on the jω axis; the response does not decay.'));
  fill('poles', nodes);
}

/** Numerics line: method, step size and its binding rule; warnings when the cap binds or the step is coarse. */
function showNumerics(sim) {
  document.getElementById('numerics').textContent = 'Classical RK4, fixed step dt = ' + fmt(sim.dt * MS_PER_S) + ' ms (' +
    sim.n.toLocaleString('en-US') + ' steps), set by the ' + sim.binding + ' rule. Plotted from about ' +
    (POINTS_PER_BUCKET * PLOT_BUCKETS).toLocaleString('en-US') + ' points per trace (the minimum and maximum of each interval).';
  const w = [];
  if (sim.capped) w.push('Step cap of ' + MAX_STEPS.toLocaleString('en-US') + ' steps binds: dt is longer than the step rule asks for.');
  if (sim.coarse) w.push('The fastest closed-loop pole is too fast for this dt; the plotted response may be wrong.');
  document.getElementById('numerics-warn').textContent = w.join(' ');
}

// ── RENDER CYCLE ─────────────────────────────────────────────────────────────────────────────────
/** Ask for one redraw on the next animation frame (several changes in one frame give one redraw). */
function scheduleRender() {
  if (frameRequested) return;
  frameRequested = true;
  window.requestAnimationFrame(render);
}

/** Simulate and redraw everything once. */
function render() {
  frameRequested = false;
  const cfg = buildConfig();
  const sim = simulate(cfg);
  updateNotes(cfg, sim);
  drawSchematic(cfg, sim);
  drawPlots(cfg, sim);
  showMetrics(stepMetrics(sim, cfg), sim);
  showPoles(cfg, sim);
  showNumerics(sim);
}

// ── START-UP ─────────────────────────────────────────────────────────────────────────────────────
/** Restore the session's view, build the page and draw it. */
function start() {
  let view = 'light';
  try { if (window.sessionStorage.getItem(VIEW_KEY) === 'dark') view = 'dark'; } catch (err) { /* storage blocked: light view */ }
  state.view = view;
  applyView(view);
  buildSidebar();
  buildSchematic();
  window.addEventListener('resize', scheduleRender);
  render();
}

start();
