/* ═══════════════════════════════════════════════════════════════════════════════════════════════
   Op-Amp Circuit Lab v4.0.3 — application script
   TABLE OF CONTENTS
     §0  Constants (numerical, control lists, presets)
     §1  Formatting (3 significant figures, SI prefixes, U+2212 minus)
     §2  Circuit models (affine v_p, v_n in v_o; capacitor ODE; node voltages, currents and powers)
     §3  State, defaults and the simulation engine (ideal and one-pole Real op-amp)
     §4  Measurements over the scope window (after the start-up)
     §5  Display: schematic readouts, status line, equation lines, scope, transfer plot, readout boxes
     §6  Controls (built from the static markup)
     §7  Experiments and worksheet
     §8  Save, export and validated import / restore (keys opamp-lab-v4, opamp-lab-v4-worksheet)
     §9  Init and frame loop
   Conventions (C20): every voltage from ground; v_n at the − input, v_p at the + input; each current is
   along its drawn reference arrow and is shown with its sign, so a negative value flows against the arrow;
   i_o is the current out of the op-amp's output pin; source power is the power the source delivers, element
   power the power it absorbs; voltages blue, currents red, power green, warnings orange.
   ═══════════════════════════════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
/* ═══ §0 CONSTANTS ═══ */
const TEST_BUILD = false;              // build flag: true only in the separate test build (Testing v2.0 §8)
const SCOPE_SAMPLES = 1200;            // samples across the scope window
const VSAT_HEADROOM = 1.2;             // V, Real model: |v_o| ≤ V_CC − VSAT_HEADROOM (the generator reads this line for the page text)
const STATUS_FRACTION = 0.02;          // fraction of the window at a limit before the status says so
const MAX_STEPS_PER_FRAME = 20000;     // engine steps per animation frame; beyond this the scroll slows (dt is kept)
const REAL_DT_DIV = 20 * Math.PI;      // Real model: dt ≤ 1/(20π·GBW)
const CAP_DT_DIV = 20;                 // capacitor circuits: dt ≤ τ/20
const MAX_FRAME_DT = 0.05;             // s, wall-clock frame time is clamped to this
const SCROLL_DIV = 3;                  // one window scrolls past in 3 s at 1× speed
const DC_WINDOW_T = 2e-3;              // s, window when every source is DC
const CYCLES = 3;                      // periods of the slowest source in the window
const NUM_REFRESH_MS = 250;            // ms between number refreshes while running
const SETTLE_TAUS = 10;                // start-up excluded from the window measures: 10 closed-loop time constants …
const SETTLE_RC = 7;                   // … or 7 R_sC for the differentiator
const EPS_BETA = 1e-12;                // feedback factor below which the loop is open
const EPS_D = 1e-9;                    // implicit-solve denominator guard
const EPS_ZERO = 1e-15;                // absolute floor: |x| below this prints as 0
const ZERO_REL = 1e-10;                // relative floor: |x| below 1e-10 × the circuit's scale prints as 0 (≈ 1.5 nV at 15 V)
const EPS_SAT = 1e-9;                  // V, |v_o| ≥ V_sat − EPS_SAT counts as at the rail
const GAIN_MIN_VS = 1e-6;              // a DC measured gain needs |v_s| ≥ 1e-6 × V_CC
const SUB_FS = '90%';                  // subscript size in the schematic (≥ 11 px at the 125 % layout)
const SUB_DY = 4;                      // SVG user units: subscript drop (as the generator's SUB_DY)
const TAU = 2 * Math.PI;               // rad per turn
const GAIN_DECIMALS = 1;               // ruling PD-07: gain shown to one decimal
const SIG_FIGS = 3;                    // C20: readouts to three significant figures
const FULL_FIGS = 6;                   // significant figures for a refused value in an import message
const PERCENT = 100;
const DEC = 10;                        // decimal base for significant figures and powers of ten
const MS_PER_S = 1000;                 // ms per s (frame timestamps are in ms)
const LOG_EPS = 1e-9;                  // guard so log10 of an exact power of ten does not round down
const REL_TOL = 1e-9;                  // relative tolerance: two values this close are the same stop or ratio
const STEP_TOL = 1e-6;                 // a value is on a slider step when value/step is within this of a whole number
const SERIES_X = 1e-6;                 // dt/τ below this: the capacitor step uses the series ph2 ≈ x/2 (no cancellation)
const RECOMPUTE_SLICE_MS = 12;         // ms of engine work per animation frame for a paused recompute (keeps each task < 50 ms)
const RECOMPUTE_CHECK = 250;           // engine steps between clock reads during a paused recompute
const RECOMPUTE_STEPS_PER_SAMPLE = 1000;   // a paused recompute's step is at least 1/1000 of the scope's sample interval (bounds its cost)
const RECOMPUTE_SETTLE_MS = 150;       // ms a control must be still before a recompute that did not finish at once starts again
const HALF_PERIOD = 0.5;               // phase (in turns) at which a square wave flips and a triangle peaks
const TRI_SLOPE = 4;                   // triangle 1 − 4·|phase − ½|: unit peak, slope 4 per turn
const SMALL_UNIT_FLOOR = 0.1;          // V, A, W are shown down to 0.1 of a unit before the next prefix (C20 style)
const V_PER_US = 1e6;                  // (V/s) per (V/µs)
const V_PER_MS = 1e3;                  // (V/s) per (V/ms)
const RATE_US_MIN = 1e5;               // V/s: rates from here up are shown in V/µs
const RATE_MS_MIN = 100;               // V/s: rates from here up (below RATE_US_MIN) are shown in V/ms
const RAIL_DIGITS = 6;                 // decimals kept when testing whether a rail is a whole number of volts
const GAIN_ZERO = 0.5 * Math.pow(DEC, -GAIN_DECIMALS);   // |gain| below this rounds to 0.0 and gets no minus sign
const WS_BAD_SHOWN = 3;                // refused worksheet fields named in the message
const VSAT_TXT = 'V_CC − ' + VSAT_HEADROOM + ' V';        // the Real swing limit in words, built from VSAT_HEADROOM
const vsatWhy = ideal => (ideal ? ' (= V_CC, ideal)' : ' (= ' + VSAT_TXT + ', Real)');   // what V_sat equals in this model, in words
const LS_KEY = 'opamp-lab-v4';         // localStorage key for the settings (this tool's own)
const WS_KEY = 'opamp-lab-v4-worksheet';   // localStorage key for the worksheet answers (this tool's own)
const FILE_KIND = 'opamp-lab-settings';// "kind" field of an exported settings file
const FILE_VERSION = 5;                // settings-file format version (5: adds speed, running and V/div)
const WS_FILE = 'opamp-lab-worksheet.txt';
const SETTINGS_FILE = 'opamp-lab-settings.json';
const MAX_IMPORT_BYTES = 20000;        // bytes; larger files are refused
const WS_MAX_CHARS = 4000;             // characters per worksheet box
const URL_HOLD_MS = 1000;              // ms before a download URL is revoked
const SAVE_DEBOUNCE_MS = 200;
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
/* Control ranges (shared by the sliders and the validated import: CTL_RANGE below sets every slider's
   min, max and step at start-up, so the markup carries none) */
const VCC_MIN = 3, VCC_MAX = 18, VCC_STEP = 0.5;        // V
const LEVEL_MAX = 10;                  // V, ruling PD-02: amplitude / level ceiling
const OFF_MAX = 5;                     // V, offset range ±5 V
const V_STEP = 0.05;                   // V, level / amplitude / offset step
const V_STEP_DECIMALS = 2;             // decimals of a value on the V_STEP grid
/* Value lists for the index sliders (every stop is a value a student can name, and neighbours differ) */
const E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
const R_MIN = 100;                     // Ω, lowest resistor stop (the generator reads this line for the page text)
const R_MAX = 1e8;                     // Ω, highest resistor stop (likewise)
const R_LIST = (() => {                // Ω: E24 from 100 Ω, every whole kΩ from 1 to 100 kΩ, E24 to 1 MΩ, then 2.2–100 MΩ
  const s = new Set();
  for (const m of E24) s.add(Math.round(m * R_MIN));
  for (let k = 1; k <= 100; k++) s.add(k * 1000);
  for (const m of E24) s.add(Math.round(m * 1e5));
  for (const v of [1e6, 2.2e6, 4.7e6, 1e7, 2.2e7, 4.7e7, R_MAX]) s.add(v);
  return [...s].sort((a, b) => a - b);
})();
const C_LIST = (() => {                // F: 1, 1.5, 2.2, 3.3, 4.7, 6.8 per decade, 1 nF to 10 µF
  const out = [];
  for (let d = -9; d <= -6; d++) for (const m of [1, 1.5, 2.2, 3.3, 4.7, 6.8]) out.push(+(m * Math.pow(10, d)).toPrecision(2));
  out.push(1e-5);
  return out;
})();
const F_LIST = (() => {                // Hz: 1, 1.5, 2, 2.5, 3, 4 … 9 per decade, 1 Hz to 1 MHz
  const out = [];
  for (let d = 0; d < 6; d++) for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9]) out.push(+(m * Math.pow(10, d)).toPrecision(3));
  out.push(1e6);
  return out;
})();
const A_LIST = [1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6, 5e6];          // open-loop gain A (V/V)
const GBW_LIST = [1e5, 2e5, 5e5, 1e6, 2e6, 3e6, 5e6, 8e6, 1e7, 2e7, 5e7];              // Hz
const SR_LIST = [0.1, 0.2, 0.3, 0.5, 1, 2, 5, 10, 13, 20, 50, 100].map(v => v * 1e6); // V/s
const ILIM_LIST = [1, 2, 5, 10, 20, 25, 40, 50, 100, 200].map(v => v * 1e-3);          // A
const VDIV_LIST = [1e-3, 2e-3, 5e-3, 1e-2, 2e-2, 5e-2, 0.1, 0.2, 0.5, 1, 2, 5];        // scope V/div
const VD_STEPS = [1e-6, 2e-6, 5e-6, 1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4].concat(VDIV_LIST);   // V/div for the v_p − v_n axis
/* Op-amp presets: representative datasheet values; ilim = typical short-circuit current, except the 741's
   25 mA, the datasheet minimum (carried from v3.1.1). */
const PRESETS = {
  '741':     { aol: 2e5, gbw: 1e6, sr: 0.5e6, ilim: 0.025 },
  'LM358':   { aol: 1e5, gbw: 1e6, sr: 0.3e6, ilim: 0.040 },
  'TL071':   { aol: 2e5, gbw: 3e6, sr: 13e6,  ilim: 0.040 },
  'OPA2134': { aol: 1e6, gbw: 8e6, sr: 20e6,  ilim: 0.040 },
};
/* slider [min, max, step] for the value sliders, by data-role; index sliders (data-kind in LISTS) run 0 … list length − 1 */
const CTL_RANGE = {
  level: [-LEVEL_MAX, LEVEL_MAX, V_STEP],   // V, DC level
  peak: [0, LEVEL_MAX, V_STEP],             // V, AC peak
  offset: [-OFF_MAX, OFF_MAX, V_STEP],      // V, AC offset
  vcc: [VCC_MIN, VCC_MAX, VCC_STEP],        // V, supply magnitude
};
const PRESET_CUSTOM = 'custom';
const DEF_PART = '741';                // part restored by Reset (and the first part offered)
const WAVES = ['dc', 'sine', 'square', 'tri'];
const SPEEDS = [0.25, 0.5, 1, 2];
/* per-sample engine flags, one bit per limit that acted in the step (several can act at once) */
const FLAG_LIN = 0;                    // no limit acted
const FLAG_SAT = 1;                    // v_o at a rail
const FLAG_SLEW = 2;                   // |dv_o/dt| held at SR
const FLAG_ILIM = 4;                   // |i_o| held at I_lim
const FLAG_OVER = 8;                   // a rail or SR holds v_o where the network forces |i_o| > I_lim (outside the model)

/* ═══ §1 FORMATTING ═══ */
const PREFIX = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
const SMALL_UNITS = new Set(['V', 'A', 'W']);   // shown down to 0.1 of a unit before the next prefix (C20 style)
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/* round to n significant figures, ties away from zero (symmetric in sign) */
function sig(v, n) { if (v === 0 || !isFinite(v)) return v; const d = Math.ceil(Math.log10(Math.abs(v))); const f = Math.pow(DEC, n - d); return Math.sign(v) * Math.round(Math.abs(v) * f) / f; }
/* a plain number with U+2212 for minus */
const num = v => (v < 0 ? '−' : '') + String(Math.abs(v));
/* value with SI prefix, 3 significant figures, trailing zeros dropped; minus sign is U+2212 */
function fmt(v, unit, n) {
  n = n || SIG_FIGS;
  if (!isFinite(v)) return '∞ ' + unit;
  if (Math.abs(v) < EPS_ZERO) return '0 ' + unit;
  const r = sig(v, n), a = Math.abs(r);
  const p = (SMALL_UNITS.has(unit) ? PREFIX.find(q => q[0] <= 1 && a >= SMALL_UNIT_FLOOR * q[0])   // V, A, W as C20: 0.8 V, 0.2 mA
    : PREFIX.find(q => a >= q[0])) || PREFIX[PREFIX.length - 1];
  const m = +(r / p[0]).toPrecision(n);
  return num(m) + ' ' + p[1] + unit;
}
/* fV, fA, fW, fHz, fs, fR, fC: a value in volts, amperes, watts, hertz, seconds, ohms or farads, formatted by fmt */
const fV = (v, n) => fmt(v, 'V', n), fA = (v, n) => fmt(v, 'A', n), fW = v => fmt(v, 'W'), fHz = (v, n) => fmt(v, 'Hz', n), fs = v => fmt(v, 's');
const fR = (v, n) => fmt(v, 'Ω', n), fC = (v, n) => fmt(v, 'F', n);   // ohms, farads
const WJ = '\u2060';                  // word joiner: keeps 'V/µs' on one line
/* slew rate (V/s in) in V/µs, as datasheets and C20 write it */
const fSR = (v, n) => num(sig(v / V_PER_US, n || SIG_FIGS)) + ' V/' + WJ + 'µs';
/* a rate of change in V/µs, V/ms or V/s, whichever gives 0.1 … 1000 */
function fRate(v) { const a = Math.abs(v); if (a < EPS_ZERO) return '0 V/' + WJ + 's'; if (a >= RATE_US_MIN) return num(sig(v / V_PER_US, SIG_FIGS)) + ' V/' + WJ + 'µs'; if (a >= RATE_MS_MIN) return num(sig(v / V_PER_MS, SIG_FIGS)) + ' V/' + WJ + 'ms'; return fmt(v, 'V/' + WJ + 's'); }
/* open-loop gain as C20 writes it: 2 × 10⁵ */
function fAol(v, n) { const e = Math.floor(Math.log10(v) + LOG_EPS), m = sig(v / Math.pow(DEC, e), n || SIG_FIGS); return (m === 1 ? '' : m + ' × ') + '10' + String(e).split('').map(ch => SUP[ch]).join(''); }
/* gain to one decimal (PD-07), with U+2212 */
const fG = g => (g < 0 && Math.abs(g) >= GAIN_ZERO ? '−' : '') + Math.abs(g).toFixed(GAIN_DECIMALS);
/* rail magnitude: whole volts, or one decimal for half volts */
const fRail = v => (Number.isInteger(+v.toFixed(RAIL_DIGITS)) ? String(Math.round(v)) : v.toFixed(1)) + ' V';
/* v limited to the interval [a, b] */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/* two resistances in parallel, Ω */
const par = (a, b) => a * b / (a + b);
/* the element with this id */
const $ = id => document.getElementById(id);
/* remove every child of an element */
function clearChildren(el) { while (el.firstChild) el.removeChild(el.firstChild); }
/* offer a Blob as a download named name, and release its URL afterwards */
function download(blob, name) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), URL_HOLD_MS);
}

/* ═══ §2 CIRCUIT MODELS ═══
   lin(p, x, vc) gives v_p = vp0 + dvp·v_o and v_n = vm0 + dvm·v_o (affine in the output). Capacitor
   circuits also give g = ∂(vp0 − vm0)/∂v_C and the ODE dv_C/dt = (u0 + u1·v_o − v_C)/τ for the loop as it is
   (cap), with the loop closed and v_n = v_p (capIdeal), used by the ideal model inside the rails.
   post(p, x, vo, vc) returns node voltages n and branch currents i, each along its drawn arrow, and
   pw(p, n, i): the power each source delivers (src) and each element absorbs (abs), in W.
   kind: 'neg' negative feedback, 'none' no feedback, 'pos' positive feedback. */
const CIRC = {
  inv: { name: 'Inverting amplifier', kind: 'neg', srcs: ['vs'], params: ['Rin', 'Rf'], gainName: '−R_f/R_in',
    gain: p => -p.Rf / p.Rin,                    // ideal closed-loop gain v_o/v_s
    beta: p => p.Rin / (p.Rin + p.Rf),           // feedback factor ∂v_n/∂v_o
    /* v_p and v_n affine in v_o */
    lin(p, x) { const k = p.Rf / (p.Rin + p.Rf); return { vp0: 0, dvp: 0, vm0: x.vs * k, dvm: 1 - k }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) {
      const vn = (x.vs * p.Rf + vo * p.Rin) / (p.Rin + p.Rf), i = (x.vs - vn) / p.Rin;   // i: v_s → R_in → n → R_f → output
      return { n: { vs: x.vs, vn, vp: 0, vo }, i: { i, iL: vo / this.RL, io: vo / this.RL - i } };
    },
    /* power delivered by each source and absorbed by each element, W */
    pw(p, n, i) { return { src: [['v_s', n.vs * i.i, 'v_s i']], abs: [['R_in', i.i * i.i * p.Rin, 'i² R_in'], ['R_f', i.i * i.i * p.Rf, 'i² R_f']] }; } },
  ninv: { name: 'Non-inverting amplifier', kind: 'neg', srcs: ['vs'], params: ['R1', 'R2', 'Rin', 'Rf'], gainName: '(R_2/(R_1 + R_2))(1 + R_f/R_in)',
    gain: p => p.R2 / (p.R1 + p.R2) * (1 + p.Rf / p.Rin),   // ideal closed-loop gain v_o/v_s
    beta: p => p.Rin / (p.Rin + p.Rf),           // feedback factor ∂v_n/∂v_o
    /* C20 slide 4: v_s feeds + through the R_1–R_2 divider; R_in from n to ground, R_f from the output to n */
    lin(p, x) { return { vp0: x.vs * p.R2 / (p.R1 + p.R2), dvp: 0, vm0: 0, dvm: p.Rin / (p.Rin + p.Rf) }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) {
      const i1 = x.vs / (p.R1 + p.R2), vp = i1 * p.R2;                                     // i_1: v_s → R_1 → p → R_2 → ground (i_p = 0)
      const vn = vo * p.Rin / (p.Rin + p.Rf), i = vn / p.Rin;                              // i: output → R_f → n → R_in → ground
      return { n: { vs: x.vs, vn, vp, vo }, i: { i1, i, iL: vo / this.RL, io: vo / this.RL + i } };
    },
    /* power delivered by each source and absorbed by each element, W */
    pw(p, n, i) { return { src: [['v_s', n.vs * i.i1, 'v_s i_1']], abs: [['R_1', i.i1 * i.i1 * p.R1, 'i_1² R_1'], ['R_2', i.i1 * i.i1 * p.R2, 'i_1² R_2'], ['R_in', i.i * i.i * p.Rin, 'i² R_in'], ['R_f', i.i * i.i * p.Rf, 'i² R_f']] }; } },
  buf: { name: 'Voltage follower', kind: 'neg', srcs: ['vs'], params: [], gainName: '1',
    gain: () => 1,                               // ideal closed-loop gain v_o/v_s
    beta: () => 1,                               // feedback factor: v_n = v_o
    /* v_p and v_n affine in v_o */
    lin(p, x) { return { vp0: x.vs, dvp: 0, vm0: 0, dvm: 1 }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) { return { n: { vs: x.vs, vn: vo, vp: x.vs, vo }, i: { iL: vo / this.RL, io: vo / this.RL } }; },
    /* power delivered by the source (none: i_p = 0); no resistor absorbs any */
    pw() { return { src: [['v_s', 0, '0 (i_p = 0)']], abs: [] }; } },
  sum: { name: 'Summing amplifier', kind: 'neg', srcs: ['va', 'vb', 'vc'], params: ['Ra', 'Rb', 'Rc', 'Rf'], gain: null,
    beta: p => 1 / (1 + p.Rf / par(par(p.Ra, p.Rb), p.Rc)),   // feedback factor ∂v_n/∂v_o
    /* v_p and v_n affine in v_o */
    lin(p, x) {
      const G = 1 / p.Ra + 1 / p.Rb + 1 / p.Rc + 1 / p.Rf;
      return { vp0: 0, dvp: 0, vm0: (x.va / p.Ra + x.vb / p.Rb + x.vc / p.Rc) / G, dvm: (1 / p.Rf) / G };
    },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) {
      const G = 1 / p.Ra + 1 / p.Rb + 1 / p.Rc + 1 / p.Rf, vn = (x.va / p.Ra + x.vb / p.Rb + x.vc / p.Rc + vo / p.Rf) / G;
      const ia = (x.va - vn) / p.Ra, ib = (x.vb - vn) / p.Rb, ic = (x.vc - vn) / p.Rc, ifb = (vn - vo) / p.Rf;   // into n; i_f: n → output
      return { n: { va: x.va, vb: x.vb, vc: x.vc, vn, vp: 0, vo }, i: { ia, ib, ic, if: ifb, iL: vo / this.RL, io: vo / this.RL - ifb } };
    },
    /* power delivered by each source and absorbed by each element, W */
    pw(p, n, i) { return { src: [['v_a', n.va * i.ia, 'v_a i_a'], ['v_b', n.vb * i.ib, 'v_b i_b'], ['v_c', n.vc * i.ic, 'v_c i_c']],
      abs: [['R_a', i.ia * i.ia * p.Ra, 'i_a² R_a'], ['R_b', i.ib * i.ib * p.Rb, 'i_b² R_b'], ['R_c', i.ic * i.ic * p.Rc, 'i_c² R_c'], ['R_f', i.if * i.if * p.Rf, 'i_f² R_f']] }; } },
  diff: { name: 'Difference amplifier', kind: 'neg', srcs: ['va', 'vb'], params: ['R1', 'R2', 'R3', 'R4'], gain: null,
    beta: p => p.R1 / (p.R1 + p.R2),             // feedback factor ∂v_n/∂v_o
    /* v_p and v_n affine in v_o */
    lin(p, x) { const G = 1 / p.R1 + 1 / p.R2; return { vp0: x.vb * p.R4 / (p.R3 + p.R4), dvp: 0, vm0: (x.va / p.R1) / G, dvm: (1 / p.R2) / G }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) {
      const vp = x.vb * p.R4 / (p.R3 + p.R4), vn = (x.va / p.R1 + vo / p.R2) / (1 / p.R1 + 1 / p.R2);
      const i1 = (x.va - vn) / p.R1, i2 = (vn - vo) / p.R2, i3 = (x.vb - vp) / p.R3;      // i_1: v_a → R_1 → n; i_2: n → R_2 → output; i_3: v_b → R_3 → p → R_4 → ground
      return { n: { va: x.va, vb: x.vb, vn, vp, vo }, i: { i1, i2, i3, iL: vo / this.RL, io: vo / this.RL - i2 } };
    },
    /* power delivered by each source and absorbed by each element, W */
    pw(p, n, i) { return { src: [['v_a', n.va * i.i1, 'v_a i_1'], ['v_b', n.vb * i.i3, 'v_b i_3']],
      abs: [['R_1', i.i1 * i.i1 * p.R1, 'i_1² R_1'], ['R_2', i.i2 * i.i2 * p.R2, 'i_2² R_2'], ['R_3', i.i3 * i.i3 * p.R3, 'i_3² R_3'], ['R_4', i.i3 * i.i3 * p.R4, 'i_3² R_4']] }; } },
  int: { name: 'Integrator', kind: 'neg', srcs: ['vs'], params: ['Rin', 'C', 'Rf'], gain: null, noDC: true, cap: true,
    beta: p => p.Rin / (p.Rin + p.Rf),           // at DC (C open); the bandwidth readout is not shown for this circuit
    /* v_p, v_n affine in v_o, and the capacitor ODE of the loop as it is; v_C = v_n − v_o (+ plate at n) */
    lin(p, x, vc) { const k = p.Rf / (p.Rin + p.Rf); return { vp0: 0, dvp: 0, vm0: vc, dvm: 1, g: -1, cap: { tau: par(p.Rin, p.Rf) * p.C, u0: x.vs * k, u1: -k } }; },
    /* the capacitor ODE with the loop closed and v_n = v_p = 0 (ideal, inside the rails) */
    capIdeal(p, x) { return { tau: p.Rf * p.C, u0: x.vs * p.Rf / p.Rin, u1: 0 }; },
    /* node voltages and branch currents for a given v_o and v_C */
    post(p, x, vo, vc) {
      const vn = vo + vc, i = (x.vs - vn) / p.Rin, ifb = vc / p.Rf;                          // i: v_s → R_in → n; i_f, i_C: n → output
      return { n: { vs: x.vs, vn, vp: 0, vo, vc }, i: { i, if: ifb, iC: i - ifb, iL: vo / this.RL, io: vo / this.RL - i } };
    },
    /* power delivered by each source and absorbed by each element (C: the rate it stores energy), W */
    pw(p, n, i) { return { src: [['v_s', n.vs * i.i, 'v_s i']], abs: [['R_in', i.i * i.i * p.Rin, 'i² R_in'], ['R_f', i.if * i.if * p.Rf, 'i_f² R_f'], ['C', n.vc * i.iC, 'v_C i_C']] }; } },
  dif: { name: 'Differentiator', kind: 'neg', srcs: ['vs'], params: ['Rs', 'C', 'Rf'], gain: null, cap: true,
    beta: p => p.Rs / (p.Rs + p.Rf),             // at high frequency (C short), sets the closed-loop bandwidth
    /* v_p, v_n affine in v_o, and the capacitor ODE of the loop as it is; v_C = v_x − v_n (+ plate at x, between R_s and C) */
    lin(p, x, vc) { const k = p.Rf / (p.Rs + p.Rf); return { vp0: 0, dvp: 0, vm0: (x.vs - vc) * k, dvm: 1 - k, g: k, cap: { tau: (p.Rs + p.Rf) * p.C, u0: x.vs, u1: -1 } }; },
    /* the capacitor ODE with the loop closed and v_n = v_p = 0 (ideal, inside the rails) */
    capIdeal(p, x) { return { tau: p.Rs * p.C, u0: x.vs, u1: 0 }; },
    /* node voltages and branch currents for a given v_o and v_C */
    post(p, x, vo, vc) {
      const vn = ((x.vs - vc) / p.Rs + vo / p.Rf) / (1 / p.Rs + 1 / p.Rf), i = (x.vs - vc - vn) / p.Rs;   // i: v_s → R_s → C → n → R_f → output
      return { n: { vs: x.vs, vn, vp: 0, vo, vc, vx: vn + vc }, i: { i, iL: vo / this.RL, io: vo / this.RL - i } };
    },
    /* power delivered by each source and absorbed by each element (C: the rate it stores energy), W */
    pw(p, n, i) { return { src: [['v_s', n.vs * i.i, 'v_s i']], abs: [['R_s', i.i * i.i * p.Rs, 'i² R_s'], ['C', n.vc * i.i, 'v_C i'], ['R_f', i.i * i.i * p.Rf, 'i² R_f']] }; } },
  cmp: { name: 'Comparator', kind: 'none', srcs: ['vs', 'vr'], params: [], gain: null,
    beta: () => 0,                               // no feedback
    /* v_p = v_s, v_n = V_ref, neither depends on v_o */
    lin(p, x) { return { vp0: x.vs, dvp: 0, vm0: x.vr, dvm: 0 }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) { return { n: { vs: x.vs, vr: x.vr, vn: x.vr, vp: x.vs, vo }, i: { iL: vo / this.RL, io: vo / this.RL } }; },
    /* power delivered by the sources (none: i_p = i_n = 0) */
    pw() { return { src: [['v_s', 0, '0 (i_p = 0)'], ['V_ref', 0, '0 (i_n = 0)']], abs: [] }; } },
  sch: { name: 'Schmitt trigger (inverting)', kind: 'pos', srcs: ['vs', 'vr'], params: ['R1', 'R2'], gain: null,
    beta: () => 0,                               // no negative feedback (the positive feedback is in lin)
    /* R_1 from p to the output, R_2 from p to V_ref: v_p = (R_2·v_o + R_1·V_ref)/(R_1 + R_2) */
    lin(p, x) { const k = p.R2 / (p.R1 + p.R2); return { vp0: x.vr * (1 - k), dvp: k, vm0: x.vs, dvm: 0 }; },
    /* node voltages and branch currents for a given v_o */
    post(p, x, vo) {
      const vp = (p.R2 * vo + p.R1 * x.vr) / (p.R1 + p.R2), i = (vo - vp) / p.R1;          // i: output → R_1 → p → R_2 → V_ref
      return { n: { vs: x.vs, vr: x.vr, vn: x.vs, vp, vo }, i: { i, iL: vo / this.RL, io: vo / this.RL + i } };
    },
    /* power delivered by each source and absorbed by each element, W */
    pw(p, n, i) { return { src: [['v_s', 0, '0 (i_n = 0)'], ['V_ref', -n.vr * i.i, '−V_ref i (i enters its + terminal)']], abs: [['R_1', i.i * i.i * p.R1, 'i² R_1'], ['R_2', i.i * i.i * p.R2, 'i² R_2']] }; },
    /* switching thresholds [V_T+, V_T−] for output swing ±vsat */
    thresholds(p, vsat, vr) { const k = p.R2 / (p.R1 + p.R2); return [vr * (1 - k) + vsat * k, vr * (1 - k) - vsat * k]; } },
};
const ORDER = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
/* parameter names as drawn, and kinds (index-slider list) */
const PNAME = { Rin: 'R_in', Rf: 'R_f', Ra: 'R_a', Rb: 'R_b', Rc: 'R_c', R1: 'R_1', R2: 'R_2', R3: 'R_3', R4: 'R_4', Rs: 'R_s', C: 'C' };
const PKIND = { Rin: 'R', Rf: 'R', Ra: 'R', Rb: 'R', Rc: 'R', R1: 'R', R2: 'R', R3: 'R', R4: 'R', Rs: 'R', C: 'C' };
/* circuit defaults: C20's values where C20 has the circuit (inverting = slide 2, non-inverting = slide 4, difference = slide 5) */
const DEF = {
  inv:  { vcc: 12, RL: 10e3, p: { Rin: 4e3, Rf: 20e3 }, s: { vs: { wave: 'dc', amp: 0.8, f: 1e3, off: 0 } } },
  ninv: { vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 20e3, Rin: 5e3, Rf: 10e3 }, s: { vs: { wave: 'dc', amp: 3, f: 1e3, off: 0 } } },
  buf:  { vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 1e3, off: 0 } } },
  sum:  { vcc: 15, RL: 10e3, p: { Ra: 30e3, Rb: 20e3, Rc: 12e3, Rf: 60e3 },
    s: { va: { wave: 'dc', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'dc', amp: 0.5, f: 1e3, off: 0 }, vc: { wave: 'dc', amp: -0.2, f: 1e3, off: 0 } } },
  diff: { vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 40e3, R3: 10e3, R4: 40e3 },
    s: { va: { wave: 'dc', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'dc', amp: 1.5, f: 1e3, off: 0 } } },
  int:  { vcc: 15, RL: 10e3, p: { Rin: 10e3, C: 100e-9, Rf: 1e6 }, s: { vs: { wave: 'square', amp: 1, f: 1e3, off: 0 } } },
  dif:  { vcc: 15, RL: 10e3, p: { Rs: 1e3, C: 100e-9, Rf: 10e3 }, s: { vs: { wave: 'tri', amp: 1, f: 1e3, off: 0 } } },
  cmp:  { vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 1e3, off: 0 }, vr: { wave: 'dc', amp: 0.5, f: 1e3, off: 0 } } },
  sch:  { vcc: 15, RL: 10e3, p: { R1: 20e3, R2: 10e3 }, s: { vs: { wave: 'sine', amp: 8, f: 1e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } },
};
const DEF_NOTE = { inv: ' (C20 slide 2: 0.8 V, 4 kΩ, 20 kΩ, ±12 V)', ninv: ' (C20 slide 4: 3 V, 10 kΩ, 20 kΩ, 5 kΩ, 10 kΩ)', diff: ' (C20 slide 5: 1 V, 1.5 V, 10 kΩ, 40 kΩ)' };

/* ═══ §3 STATE AND ENGINE ═══ */
const copy = o => JSON.parse(JSON.stringify(o));
const S = { circ: 'inv', mode: 'ideal', oa: Object.assign({ preset: DEF_PART }, PRESETS[DEF_PART]), running: true, speed: 1, vdiv: 'auto', c: copy(DEF) };
let CUR = CIRC.inv;
/* an empty engine state: time t (s), output v_o and capacitor v_C (V), the scope ring (head, count n, sample-clock
   remainder acc, traces buf, sample times tb, flags, and the exact v_o and v_C of each sample, svo and svc, from which
   a paused change restarts), the last sample, the start t0 of this stretch of the run (0, or where a paused change
   took effect), the start of the window measures tMeas, and the frame-cap state (capped, slowF) */
const newSim = () => ({ t: 0, t0: 0, vo: 0, vc: 0, head: 0, n: 0, acc: 0, buf: {}, tb: new Float64Array(SCOPE_SAMPLES), flag: new Uint8Array(SCOPE_SAMPLES),
  svo: new Float64Array(SCOPE_SAMPLES), svc: new Float64Array(SCOPE_SAMPLES), last: null, flagNow: FLAG_LIN, tMeas: 0, capped: false, slowF: 1 });
let sim = newSim();                    // the displayed run (a paused recompute works on its own state until it is complete)
/* the settings of the present circuit */
const cs = () => S.c[S.circ];
/* output swing: ±V_CC ideal (C20), ±(V_CC − VSAT_HEADROOM) Real */
const vsat = () => (S.mode === 'ideal' ? cs().vcc : cs().vcc - VSAT_HEADROOM);
/* v_o at a rail: |v| ≥ V_sat − EPS_SAT */
const atRail = (v, vs) => Math.abs(v) >= vs - EPS_SAT;
/* source value at time t: DC level, or offset + amplitude × unit waveform */
function wave(s, t) {
  if (s.wave === 'dc') return s.amp;
  const ph = ((s.f * t) % 1 + 1) % 1;
  const u = s.wave === 'sine' ? Math.sin(TAU * ph) : s.wave === 'square' ? (ph < HALF_PERIOD ? 1 : -1) : 1 - TRI_SLOPE * Math.abs(ph - HALF_PERIOD);
  return s.off + s.amp * u;
}
/* all source values at t */
function inputs(t) { const x = {}, c = cs(); for (const k of CUR.srcs) x[k] = wave(c.s[k], t); return x; }
/* scope window: CYCLES periods of the slowest AC source, or 2 ms when all are DC */
function windowT() {
  let fmin = Infinity; const c = cs();
  for (const k of CUR.srcs) if (c.s[k].wave !== 'dc') fmin = Math.min(fmin, c.s[k].f);
  return isFinite(fmin) ? CYCLES / fmin : DC_WINDOW_T;
}
/* capacitor step with the input varying linearly over the step (exact for a ramp): v_C' = c0 + c1·v_o' */
function capStep(capS, capE, vc, dt) {
  const x = dt / capE.tau, ph1 = -Math.expm1(-x), ph2 = x < SERIES_X ? x / 2 : 1 - ph1 / x;
  return { c0: vc + ph1 * (capS.u0 - vc) + ph2 * (capE.u0 - capS.u0), c1: ph1 * capE.u1 };
}
/* total current out of the op-amp output for a candidate v_o (affine in v_o) */
function outCurrent(p, x, vo, vc) { return CUR.post(p, x, vo, vc).i.io; }
/* one step of dt: inputs at the start and end of the step, ideal or one-pole Real op-amp, capacitor state */
function step(dt, p) {
  const x0 = inputs(sim.t), x1 = inputs(sim.t + dt), vs = vsat(), vc = sim.vc;
  const L = CUR.lin(p, x1, vc), a = L.vp0 - L.vm0, beta = L.dvm - L.dvp, g = L.g || 0;
  let vo, io = 0, flag = FLAG_LIN, cc = null;
  if (S.mode === 'ideal') {
    if (CUR.cap) {
      cc = capStep(CUR.capIdeal(p, x0), CUR.capIdeal(p, x1), vc, dt);
      vo = (a + g * (cc.c0 - vc)) / (beta - g * cc.c1);
      if (Math.abs(vo) >= vs) {                  // pinned at a rail: the loop is open, C follows the network
        vo = Math.sign(vo) * vs;
        cc = capStep(CUR.lin(p, x0, vc).cap, L.cap, vc, dt);
      }
    } else if (beta > EPS_BETA) vo = clamp(a / beta, -vs, vs);
    else {                                       // no negative feedback: comparator, Schmitt (β < 0)
      const d = a - beta * sim.vo;
      vo = d > 0 ? vs : d < 0 ? -vs : sim.vo;
    }
  } else {
    const A = S.oa.aol, wp = TAU * S.oa.gbw / A;   // dominant pole ω_p = 2π·GBW/A, rad/s
    if (CUR.cap) cc = capStep(CUR.lin(p, x0, vc).cap, L.cap, vc, dt);
    const c0 = cc ? cc.c0 : vc, c1 = cc ? cc.c1 : 0;
    const D = 1 + dt * wp * (1 + A * beta) - dt * wp * A * g * c1;   // backward Euler, solved for v_o'
    const voNext = D > EPS_D ? (sim.vo + dt * wp * A * (a + g * (c0 - vc))) / D : sim.vo + dt * wp * (A * (a - beta * sim.vo) - sim.vo);
    /* the output current is affine in v_o: i_o = i0 + i1·v_o (C at its end-of-step value) */
    const i0 = outCurrent(p, x1, 0, c0), i1 = outCurrent(p, x1, 1, c0 + c1) - i0;
    vo = voNext;
    /* 1. current limit: the v_o interval where |i_o| ≤ I_lim */
    if (Math.abs(i0 + i1 * vo) > S.oa.ilim && i1 !== 0) {
      const ea = (-S.oa.ilim - i0) / i1, eb = (S.oa.ilim - i0) / i1;
      vo = clamp(vo, Math.min(ea, eb), Math.max(ea, eb)); flag |= FLAG_ILIM;
    }
    /* 2. slew rate: |Δv_o| ≤ SR·dt, applied to the current-limited value as well */
    const dm = S.oa.sr * dt, dv = vo - sim.vo;
    if (Math.abs(dv) > dm) { vo = sim.vo + Math.sign(dv) * dm; flag |= FLAG_SLEW; }
    /* 3. rails, last: |v_o| ≤ V_sat whatever the other limits ask */
    vo = clamp(vo, -vs, vs);
    io = i0 + i1 * vo;
    /* a rail or SR now holds v_o where the network forces more than I_lim: the model cannot meet both, says so */
    if (Math.abs(io) > S.oa.ilim * (1 + REL_TOL)) flag |= FLAG_OVER;
    if (flag & FLAG_OVER || Math.abs(io) < S.oa.ilim * (1 - REL_TOL)) flag &= ~FLAG_ILIM;   // I_lim is not what sets v_o
  }
  if (atRail(vo, vs)) flag |= FLAG_SAT;
  if (cc) sim.vc = cc.c0 + cc.c1 * vo;
  sim.vo = vo; sim.t += dt; sim.flagNow = flag;
}
/* node voltages and currents of the present state */
function postNow() { CUR.RL = cs().RL; const p = cs().p, x = inputs(sim.t); return Object.assign({ x }, CUR.post(p, x, sim.vo, sim.vc)); }
/* store one scope sample */
function record() {
  const P = postNow();
  P.vo = sim.vo; P.vc = sim.vc; P.t = sim.t; P.flag = sim.flagNow;   // the state this sample (and every displayed value) comes from
  P.n.vd = P.n.vp - P.n.vn;
  sim.last = P;
  for (const k in sim.buf) sim.buf[k][sim.head] = P.n[k] == null ? 0 : P.n[k];
  sim.tb[sim.head] = sim.t; sim.svo[sim.head] = sim.vo; sim.svc[sim.head] = sim.vc;
  sim.flag[sim.head] = sim.flagNow;
  sim.head = (sim.head + 1) % SCOPE_SAMPLES;
  sim.n = Math.min(sim.n + 1, SCOPE_SAMPLES);
}
/* the step size for the present circuit and model: half a sample interval, at most 1/(20π·GBW) in Real mode and
   τ/20 with a capacitor; with minDt, never less than minDt (a paused recompute: see startRecompute) */
function stepSize(minDt = 0) {
  const Tw = windowT(), p = cs().p;
  let dt = Tw / SCOPE_SAMPLES / 2;
  if (S.mode === 'real') dt = Math.min(dt, 1 / (REAL_DT_DIV * S.oa.gbw));
  if (CUR.cap) { const x = inputs(sim.t); dt = Math.min(dt, CUR.lin(p, x, 0).cap.tau / CAP_DT_DIV, CUR.capIdeal(p, x).tau / CAP_DT_DIV); }
  return Math.max(dt, Math.min(minDt, Tw / SCOPE_SAMPLES / 2));
}
/* advance simulated time by simT seconds, recording samples at the scope rate; returns the step used. With
   maxSteps set and more steps needed, the step size is KEPT and less simulated time is covered: the scroll
   slows, the values do not change. */
function advance(simT, maxSteps) {
  if (simT <= 0) return;
  CUR.RL = cs().RL;
  const p = cs().p, Ts = windowT() / SCOPE_SAMPLES, dt0 = stepSize();
  let n = Math.ceil(simT / dt0), dt;
  sim.capped = !!(maxSteps && n > maxSteps);
  if (sim.capped) { sim.slowF = n / maxSteps; n = maxSteps; dt = dt0; } else { sim.slowF = 1; dt = simT / n; }
  steps(n, dt, p, Ts);
  if (!sim.n) record();
  return dt;
}
/* n engine steps of dt, recording a scope sample every Ts of simulated time */
function steps(n, dt, p, Ts) {
  for (let k = 0; k < n; k++) {
    step(dt, p);
    sim.acc += dt;
    while (sim.acc >= Ts) { record(); sim.acc -= Ts; }
  }
}
/* start-up time left out of the window measures: closed-loop settling, slewing to the rails, R_sC */
function settleTime() {
  const p = cs().p, vs = vsat();
  let t = 0;
  if (S.mode === 'real') {
    t += vs / S.oa.sr;                                                    // slew from 0 to a rail
    if (CUR.kind === 'neg') t += SETTLE_TAUS / (TAU * fc3(CUR.beta(p)));  // 10 closed-loop time constants
  }
  if (S.circ === 'dif') t += SETTLE_RC * p.Rs * p.C;
  return t;
}
/* the state at the instant t, solved without a time step, with the capacitor at vc and the output last at voPrev:
   ideal: v_o from the network (or, without negative feedback, by the sign of v_p − v_n, voPrev on a tie); Real:
   v_o = voPrev held inside the rails (the output cannot jump), with the limits that act at that instant (SR when
   |dv_o/dt| = ω_p|A(v_p − v_n) − v_o| would exceed it; the current limit when |i_o| already exceeds I_lim, which
   only SR then holds). At t = 0: C uncharged (vc = 0) and voPrev = 0. */
function solveAt(p, t, vc, voPrev) {
  sim.t = t; sim.vc = vc;
  const x = inputs(t), vs = vsat(), L = CUR.lin(p, x, vc), a = L.vp0 - L.vm0, beta = L.dvm - L.dvp;
  let flag = FLAG_LIN, vo;
  if (S.mode === 'ideal') {
    if (beta > EPS_BETA) vo = clamp(a / beta, -vs, vs);
    else { const d = a - beta * voPrev; vo = d > 0 ? vs : d < 0 ? -vs : voPrev; }
  } else {
    const A = S.oa.aol, wp = TAU * S.oa.gbw / A;   // dominant pole ω_p, rad/s
    vo = clamp(voPrev, -vs, vs);
    if (Math.abs(wp * (A * (a - beta * vo) - vo)) > S.oa.sr) flag |= FLAG_SLEW;
    if (Math.abs(outCurrent(p, x, vo, vc)) > S.oa.ilim) flag |= FLAG_OVER | FLAG_SLEW;
  }
  sim.vo = vo;
  if (atRail(vo, vs)) flag |= FLAG_SAT;
  sim.flagNow = flag;
}
/* an empty trace buffer for every source and node the scope can show */
function traceBufs() { const b = {}; for (const k of new Set(CUR.srcs.concat(['vn', 'vp', 'vo', 'vd']))) b[k] = new Float32Array(SCOPE_SAMPLES); return b; }
/* clear time, output, capacitor and scope; start from the network's own state at t = 0 (a new run: any paused
   recompute is dropped and the control note, which described the old run, ends) */
function resetSim() {
  cancelRecompute(); endNote();
  sim = newSim(); sim.buf = traceBufs();
  CUR.RL = cs().RL;
  sim.tMeas = settleTime();
  solveAt(cs().p, 0, 0, 0);
  record();
  numsDirty = true; drawDirty = true;
}
/* ── a change while paused ──
   The present state is recomputed with the new value, over at most one scope window: from t = 0 while the window
   is not yet full (exact: as if the value had always been set), otherwise from the oldest sample on the scope,
   whose exact v_o and v_C were kept (as if the change had been made at the left edge of the scope).
   Cost: its step is the running step, or 1/RECOMPUTE_STEPS_PER_SAMPLE of a sample interval where that is longer
   (when the op-amp's own response, 1/(20π·GBW), or a capacitor's τ/20 would ask for less). The backward-Euler engine
   is stable at any step, and a response that much faster than one sample settles within the step: the scope and
   readouts sample nothing in between (tests/check_recompute.py compares it with the full-step run). So a recompute
   is at most 1000 steps per sample, about 1.2 million in all, whatever the run's length or the part.
   Lifetime: the work is split across animation frames (RECOMPUTE_SLICE_MS each) and nothing is drawn from it until it
   is complete, so a part of a window is never shown as the whole window; the frame that completes it draws it. A
   change tries its recompute at once (most finish within the first frame, so a drag updates frame by frame); if
   the value moves on while one is still running, that one is dropped and the next starts once the control has
   been still for RECOMPUTE_SETTLE_MS, so a drag never restarts a long recompute every frame. Each state has its
   note; "recomputed" is said only in the frame that draws the result. */
let job = null;                        // the recompute in progress (see startRecompute), or null
let pausedEdit = false;                // a control changed while paused since the last frame
let editAt = 0;                        // ms (frame clock): time of the latest paused change
let waitStill = false;                 // a recompute is due once the control has been still for RECOMPUTE_SETTLE_MS
/* drop any paused recompute, due or running (its run is replaced, or Run goes on from the run shown) */
function cancelRecompute() { job = null; pausedEdit = false; waitStill = false; }
/* start (or restart) the recompute of the present state from the displayed run. Its step divides the sample interval
   exactly (m steps per sample, at most 1/minDtPerTs), so every recomputed sample lies on the scope's time grid; the
   part of a sample interval after the last sample is stepped without a sample, to the paused moment. */
function startRecompute(minDtPerTs = 1 / RECOMPUTE_STEPS_PER_SAMPLE) {
  const shown = sim, j0 = (shown.head - shown.n + SCOPE_SAMPLES) % SCOPE_SAMPLES, t0 = shown.tb[j0], tEnd = shown.t;
  sim = newSim(); sim.buf = traceBufs();
  CUR.RL = cs().RL;
  const p = cs().p;
  if (t0 > 0) solveAt(p, t0, shown.svc[j0], shown.svo[j0]); else solveAt(p, 0, 0, 0);
  sim.t0 = sim.t; sim.tMeas = sim.t0 + settleTime();
  record();
  const Ts = windowT() / SCOPE_SAMPLES, m = Math.ceil(Ts / stepSize(Ts * minDtPerTs) - REL_TOL), dt = Ts / m;
  const span = Math.max(0, tEnd - sim.t), q = Math.floor(span / Ts + REL_TOL), rest = Math.max(0, span - q * Ts);
  const rn = rest > dt * REL_TOL ? Math.ceil(rest / dt) : 0;   // steps after the last sample
  /* m steps of dt per sample for q samples, then rn steps of rdt; j: steps into the present sample; k of n done */
  job = { sim, p, Ts, m, dt, q, rn, rdt: rn ? rest / rn : 0, j: 0, k: 0, n: q * m + rn };
  sim = shown;
}
/* run the recompute for up to budgetMs; true when it is complete (its state is then the displayed run) */
function runRecompute(budgetMs) {
  const tStart = performance.now(), shown = sim;
  sim = job.sim; CUR.RL = cs().RL;
  const qm = job.q * job.m;
  while (job.k < job.n) {
    for (const end = Math.min(job.n, job.k + RECOMPUTE_CHECK); job.k < end; job.k++) {
      if (job.k < qm) { step(job.dt, job.p); if (++job.j === job.m) { job.j = 0; record(); } }
      else step(job.rdt, job.p);
    }
    if (performance.now() - tStart > budgetMs) break;
  }
  if (job.k < job.n) { sim = shown; return false; }
  sim.acc = job.rn * job.rdt;            // time since the last sample, as the running engine counts it
  job = null;
  return true;
}
/* the note after a completed paused recompute: where the new value took effect */
const pausedDoneNote = () => (sim.t0 > 0
  ? 'Paused: the new value applies from the left edge of the scope, t = ' + fs(sim.t0) + ': the window was recomputed from the circuit’s state at that moment, as if the change had been made then.'
  : 'Paused: every value shown was recomputed with the new value, from t = 0.');

/* ═══ §4 MEASUREMENTS ═══ */
let M = {};
/* max / min of each trace, average load power, limit fractions and the v_s–v_o correlation, over the samples
   in the window recorded after the start-up (sim.tMeas) */
function measure() {
  const out = { max: {}, min: {}, sat: 0, slew: 0, ilim: 0, over: 0, pLavg: 0, n: 0, settling: false, corr: 0 }, RL = cs().RL, k0 = CUR.srcs[0];
  for (const k in sim.buf) { out.max[k] = -Infinity; out.min[k] = Infinity; }
  let ps = 0, sx = 0, sy = 0, sxy = 0;
  eachSample(j => {
    if (sim.tb[j] < sim.tMeas) return;
    out.n++;
    for (const k in sim.buf) { const v = sim.buf[k][j]; if (v > out.max[k]) out.max[k] = v; if (v < out.min[k]) out.min[k] = v; }
    const f = sim.flag[j]; if (f & FLAG_SAT) out.sat++; if (f & FLAG_SLEW) out.slew++; if (f & FLAG_ILIM) out.ilim++; if (f & FLAG_OVER) out.over++;
    const vo = sim.buf.vo[j], vi = sim.buf[k0][j]; ps += vo * vo / RL; sx += vi; sy += vo; sxy += vi * vo;
  });
  if (!out.n) { out.settling = true; for (const k in sim.buf) { out.max[k] = sim.last.n[k] || 0; out.min[k] = sim.last.n[k] || 0; } }
  const n = out.n || 1;
  out.sat /= n; out.slew /= n; out.ilim /= n; out.over /= n; out.pLavg = out.n ? ps / n : sim.last.vo * sim.last.vo / RL;
  out.corr = sxy / n - (sx / n) * (sy / n);
  M = out;
}
/* closed-loop −3 dB frequency of the one-pole model: (1 + Aβ)·GBW/A */
const fc3 = beta => (1 + S.oa.aol * beta) * S.oa.gbw / S.oa.aol;
/* measured gain v_o/v_s: the ratio now for DC, else ± (v_o peak-to-peak)/(v_s peak-to-peak), the sign from the correlation */
function measuredGain() {
  if (!CUR.gain || CUR.srcs.length !== 1 || M.settling) return null;
  const k = CUR.srcs[0], c = cs();
  if (c.s[k].wave === 'dc') { const v = sim.last.n[k]; return Math.abs(v) < GAIN_MIN_VS * c.vcc ? null : sim.last.vo / v; }
  const ppS = M.max[k] - M.min[k], ppO = M.max.vo - M.min.vo;
  return ppS > GAIN_MIN_VS * c.vcc ? (M.corr < 0 ? -1 : 1) * ppO / ppS : null;
}
/* why the measured gain differs from the ideal one, or '' when they agree at the shown decimal */
function gainNote() {
  const G = CUR.gain ? CUR.gain(cs().p) : null, g = measuredGain();
  if (G == null || g == null || fG(g) === fG(G)) return '';
  const now = sim.last.flag;
  if (now & FLAG_OVER || M.over > STATUS_FRACTION) return 'outside the model';
  if (now & FLAG_ILIM || M.ilim > STATUS_FRACTION) return 'current-limited';
  if (now & FLAG_SAT || M.sat > STATUS_FRACTION) return 'clipped';
  if (now & FLAG_SLEW || M.slew > STATUS_FRACTION) return 'slew-limited';
  return S.mode === 'real' ? 'Real op-amp: finite A and GBW' : 'differs';
}
/* the current-limit status, in words, or null when no current limit acts now or for part of the window */
function ilimStatus(P, vs, pct) {
  const f = P.flag, lim = fA(S.oa.ilim), rail = atRail(P.n.vo, vs);
  if (f & FLAG_OVER) return ['outside the model now: ' + (rail ? 'the rail holds v_o at ' + fV(P.n.vo) + ' (|v_o| ≤ ' + VSAT_TXT + ' = ' + fRail(vs) + ')'
    : 'SR holds v_o at ' + fV(P.n.vo)) + ', where the network forces |i_o| = ' + fA(Math.abs(P.i.io)) + ', more than I_lim = ' + lim
    + '. The model cannot meet both limits: it keeps ' + (rail ? 'the rail' : 'SR') + ', and i_o is more than the part can deliver', 'warn'];
  if (f & FLAG_ILIM) return ['current-limited now: |i_o| = I_lim = ' + lim + ', so the current limit sets v_o = ' + fV(P.n.vo) + ', not the '
    + (CUR.kind === 'neg' ? 'gain formula' : 'rail') + (f & FLAG_SLEW ? '; v_o is also slewing at SR = ' + fSR(S.oa.sr) : ''), 'warn'];
  if (M.over > STATUS_FRACTION) return ['outside the model for ' + pct(M.over) + ': a rail or SR held v_o where the network forced |i_o| above I_lim = ' + lim, 'warn'];
  if (M.ilim > STATUS_FRACTION) return ['current-limited for ' + pct(M.ilim) + ': |i_o| reached I_lim = ' + lim, 'warn'];
  return null;
}
/* the status in words and its class: 'ok' (green), 'warn' (orange) or 'info' (ink); follows the state now */
function status() {
  const P = sim.last, vs = vsat(), vo = P.n.vo, f = P.flag, rail = atRail(vo, vs);
  const pct = q => Math.round(q * PERCENT) + ' % of the window';   // a fraction of the window, in words
  const il = S.mode === 'real' ? ilimStatus(P, vs, pct) : null;
  if (CUR.kind !== 'neg') {
    if (S.mode === 'ideal' && vo === 0) return ['v_p = v_n: the ideal output is undefined (shown as 0 V)', 'warn'];
    if (il && f & (FLAG_ILIM | FLAG_OVER)) return il;
    const side = vo > 0 ? '+' : '−';
    if (rail) {
      if (CUR.kind === 'pos') {
        const [hi, lo] = CUR.thresholds(cs().p, vs, P.x.vr);
        return [vo > 0 ? 'v_o at the + rail, ' + fV(vo) + ': it flips to − when v_s rises above V_T+ = ' + fV(hi)
          : 'v_o at the − rail, ' + fV(vo) + ': it flips to + when v_s falls below V_T− = ' + fV(lo), 'info'];
      }
      return ['v_o at the ' + side + ' rail, ' + fV(vo) + ': v_p ' + (vo > 0 ? '>' : '<') + ' v_n', 'info'];
    }
    const head = P.n.vp > P.n.vn ? '+' : '−';
    if (f & FLAG_SLEW) return ['slewing at SR = ' + fSR(S.oa.sr) + ': v_o = ' + fV(vo) + ', heading for the ' + head + ' rail', 'info'];
    return ['between the rails: v_o = ' + fV(vo) + ', v_p − v_n = ' + fV(P.n.vp - P.n.vn) + ' (in transition)', 'info'];
  }
  if (il) return il;
  if (rail) return ['clipped at ±' + fRail(vs) + ' now: v_n = v_p no longer holds; v_n comes from the resistors', 'warn'];
  if (M.sat > STATUS_FRACTION) return ['clipped at ±' + fRail(vs) + ' for ' + pct(M.sat) + ': v_n = v_p fails while clipped', 'warn'];
  if (f & FLAG_SLEW || M.slew > STATUS_FRACTION) return [(Math.round(M.slew * PERCENT) >= 1 ? 'slew-limited for ' + pct(M.slew) : 'slew-limited now') + ': |dv_o/dt| = SR = ' + fSR(S.oa.sr), 'warn'];   // no '0 %' while the window has not yet caught a slewing sample
  return [S.mode === 'ideal' ? 'linear: v_n = v_p, |v_o| < ' + fRail(vs) : 'linear: |v_o| < ' + fRail(vs) + ' (Real: v_p − v_n is small but not 0)', 'ok'];
}

/* ═══ §5 DISPLAY ═══
   A display line is a list of parts: a string ('v_n' becomes v with subscript n), or a value part
   {q, s, c, w} where q names the quantity (data-q), s is the text, c the colour class (v voltage blue,
   i current red, p power green, g status ok green, w warning orange) and w = true puts a negative value in
   parentheses (a value substituted into a formula, as C20 writes it). Lines are built with createElement /
   createElementNS and textContent only. */
const NS = 'http://www.w3.org/2000/svg';
/* a value part of a display line: quantity name, text, colour class, parentheses when negative */
const val = (q, s, c, w) => ({ q, s, c, w });
/* append text with "_x" subscripts to an HTML or SVG parent */
function appendSubText(parent, str, svg) {
  const re = /([A-Za-zα-ω])_(\{[^}]*\}|[A-Za-z0-9+−]+)/g;
  let last = 0, m;
  /* append one run of text, as a subscript when sub is set */
  const add = (t, sub) => {
    if (!t) return;
    if (svg) {
      const e = parent.appendChild(document.createElementNS(NS, 'tspan'));
      e.textContent = t;
      if (sub) { e.setAttribute('dy', String(SUB_DY)); e.setAttribute('font-size', SUB_FS); const z = parent.appendChild(document.createElementNS(NS, 'tspan')); z.setAttribute('dy', String(-SUB_DY)); z.textContent = '\u200b'; }
    } else if (sub) parent.appendChild(document.createElement('sub')).textContent = t;
    else parent.appendChild(document.createTextNode(t));
  };
  while ((m = re.exec(str))) { add(str.slice(last, m.index) + m[1]); add(m[2].replace(/[{}]/g, ''), true); last = re.lastIndex; }
  add(str.slice(last));
}
/* render one line of parts into an element */
function renderLine(el, parts, svg) {
  clearChildren(el);
  for (const pt of parts) {
    if (typeof pt === 'string') { appendSubText(el, pt, svg); continue; }
    const neg = pt.w && pt.s.charAt(0) === '−';
    if (neg) appendSubText(el, '(', svg);
    const e = el.appendChild(svg ? document.createElementNS(NS, 'tspan') : document.createElement('span'));
    e.setAttribute('data-q', pt.q);
    if (pt.c) e.setAttribute('class', (svg ? 'f-' : 'q-') + pt.c);
    appendSubText(e, pt.s, svg);
    if (neg) appendSubText(el, ')', svg);
  }
}
/* display floors: values below ZERO_REL × the circuit's scale print as 0 (round-off, not a measurement) */
const Z = { v: 0, i: 0, p: 0 };
/* set the floors from the largest voltage, current and power of the present state */
function setFloors(P) {
  const c = cs(); let sv = c.vcc, si = c.vcc / c.RL;
  for (const k in P.n) sv = Math.max(sv, Math.abs(P.n[k]));
  for (const k in P.i) si = Math.max(si, Math.abs(P.i[k]));
  Z.v = ZERO_REL * sv; Z.i = ZERO_REL * si; Z.p = ZERO_REL * sv * si;
}
/* v, or 0 when |v| is below the display floor z */
const zf = (v, z) => (Math.abs(v) < z ? 0 : v);
/* the power lines: each source delivered, the op-amp output delivered, each element absorbed, and the balance */
function powerLines(P, eq, Wp) {
  const c = cs(), n = P.n, i = P.i, pw = CUR.pw(c.p, n, i), po = n.vo * i.io, pL = n.vo * n.vo / c.RL;
  let del = po, ab = pL;
  for (const [nm, v, f] of pw.src) {
    del += v;
    if (f.charAt(0) === '0') { eq.push(['p delivered by ' + nm + ' = ', Wp('p_' + nm, v), f.slice(1)]); continue; }
    eq.push(['p delivered by ' + nm + ' = ' + f + ' = ', Wp('p_' + nm, v), zf(v, Z.p) < 0 ? ': negative, so ' + nm + ' is absorbing power' : '']);
  }
  eq.push(['p delivered by the op-amp output = v_o i_o = ', Wp('po', po), zf(po, Z.p) < 0 ? ': negative, so power flows into the output pin and out through the supply pins' : '']);
  for (const [nm, v, f] of pw.abs) {
    ab += v;
    eq.push(['p absorbed by ' + nm + ' = ' + f + ' = ', Wp('p_' + nm, v), nm === 'C' && zf(v, Z.p) < 0 ? ': negative, so C is giving back stored energy' : '']);
  }
  eq.push(['p absorbed by R_L = v_o²/R_L = ', Wp('pL', pL)]);
  eq.push(['delivered = absorbed: ', Wp('pdel', del), ' = ', Wp('pabs', ab)]);
}
/* readouts (schematic column), status, gain note and equation lines for the present circuit and state */
function lines(P) {
  const c = cs(), p = c.p, n = P.n, i = P.i, ideal = S.mode === 'ideal', vs = vsat();
  /* V, I, Wp, R: value parts for a voltage, a current, a power and a part value (with the display floors) */
  const V = (q, v, w) => val(q, fV(zf(v, Z.v)), 'v', w), I = (q, v, w) => val(q, fA(zf(v, Z.i)), 'i', w), Wp = (q, v) => val(q, fW(zf(v, Z.p)), 'p');
  const R = k => val(k, fR(p[k])), clipped = atRail(n.vo, vs);   // R: a part value; clipped: v_o at a rail
  const ro = [], eq = [];
  /* the load-current line */
  const iL = () => eq.push(['i_L = v_o/R_L = ', V('vo', n.vo, true), '/', val('RL', fR(c.RL)), ' = ', I('iL', i.iL)]);
  /* the ideal and measured gain readouts (circuits with one gain) */
  const gainRo = () => {
    if (!CUR.gain) return;
    const G = CUR.gain(p), g = measuredGain(), why = gainNote();
    ro.push(['ideal gain ' + (S.circ === 'ninv' ? 'v_o/v_s = ' : S.circ === 'buf' ? '= ' : CUR.gainName + ' = '), val('gain', fG(G))]);
    ro.push(['measured v_o/v_s = ', val('gmeas', g == null ? '—' : fG(g), why ? 'w' : '')]);
  };
  switch (S.circ) {
    case 'inv':
      ro.push(['v_n = ', V('vn', n.vn)], ['i = ', I('i', i.i)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]); gainRo();
      eq.push(['KCL at n, with i_n = 0: the same i flows through R_in and R_f']);
      eq.push(['i = (v_s − v_n)/R_in = (', V('vs', n.vs), ' − ', V('vn', n.vn, true), ')/', R('Rin'), ' = ', I('i', i.i)]);
      eq.push(['v_o = v_n − i R_f = ', V('vn', n.vn), ' − ', I('i', i.i, true), ' × ', R('Rf'), ' = ', V('vo', n.vo)]);
      if (clipped) eq.push(['clipped: v_n = (R_f v_s + R_in v_o)/(R_in + R_f) = ', V('vn', n.vn)]);
      iL(); eq.push(['KCL at the output: i_o = i_L − i = ', I('io', i.io)]); break;
    case 'ninv':
      ro.push(['v_p = ', V('vp', n.vp)], ['v_n = ', V('vn', n.vn)], ['i = ', I('i', i.i)], ['v_o = ', V('vo', n.vo)]); gainRo();
      eq.push(['i_1 = v_s/(R_1 + R_2) = ', V('vs', n.vs, true), '/(', R('R1'), ' + ', R('R2'), ') = ', I('i1', i.i1), ' (i_p = 0)']);
      eq.push(['v_p = i_1 R_2 = ', V('vp', n.vp)]);
      eq.push([ideal && !clipped ? 'v_n = v_p = ' : 'v_n = v_o R_in/(R_in + R_f) = ', V('vn', n.vn)]);
      eq.push(['KCL at n, with i_n = 0: the same i flows through R_f and R_in']);
      eq.push(['i = v_n/R_in = ', V('vn', n.vn, true), '/', R('Rin'), ' = ', I('i', i.i)]);
      eq.push(['v_o = v_n + i R_f = ', V('vn', n.vn), ' + ', I('i', i.i, true), ' × ', R('Rf'), ' = ', V('vo', n.vo)]);
      eq.push(['v_o/v_p = 1 + R_f/R_in = ', val('gp', fG(1 + p.Rf / p.Rin)), '; the divider gives v_p/v_s = ', val('kdiv', num(sig(p.R2 / (p.R1 + p.R2), SIG_FIGS)))]);
      iL(); eq.push(['KCL at the output: i_o = i_L + i = ', I('io', i.io)]); break;
    case 'buf':
      ro.push(['v_p = ', V('vp', n.vp)], ['v_n = ', V('vn', n.vn)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]); gainRo();
      eq.push(['v_p = v_s = ', V('vp', n.vp), ' (i_p = 0)']);
      eq.push(['v_n = v_o (a wire) = ', V('vn', n.vn)]);
      eq.push([ideal && !clipped ? 'v_o = v_p = ' : 'v_o = ', V('vo', n.vo)]);
      iL(); eq.push(['i_o = i_L = ', I('io', i.io)]); break;
    case 'sum':
      ro.push(['i_a = ', I('ia', i.ia)], ['i_b = ', I('ib', i.ib)], ['i_c = ', I('ic', i.ic)], ['i_f = ', I('if', i.if)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]);
      eq.push(['i_a = (v_a − v_n)/R_a = (', V('va', n.va), ' − ', V('vn', n.vn, true), ')/', R('Ra'), ' = ', I('ia', i.ia)]);
      eq.push(['i_b = (v_b − v_n)/R_b = (', V('vb', n.vb), ' − ', V('vn', n.vn, true), ')/', R('Rb'), ' = ', I('ib', i.ib)]);
      eq.push(['i_c = (v_c − v_n)/R_c = (', V('vc', n.vc), ' − ', V('vn', n.vn, true), ')/', R('Rc'), ' = ', I('ic', i.ic)]);
      eq.push(['KCL at n: i_f = i_a + i_b + i_c = ', I('if', i.if)]);
      eq.push(['v_o = v_n − i_f R_f = ', V('vn', n.vn), ' − ', I('if', i.if, true), ' × ', R('Rf'), ' = ', V('vo', n.vo)]);
      iL(); eq.push(['KCL at the output: i_o = i_L − i_f = ', I('io', i.io)]); break;
    case 'diff': {
      ro.push(['v_p = ', V('vp', n.vp)], ['v_n = ', V('vn', n.vn)], ['i_1 = ', I('i1', i.i1)], ['i_3 = ', I('i3', i.i3)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]);
      eq.push(['i_3 = v_b/(R_3 + R_4) = ', V('vb', n.vb, true), '/(', R('R3'), ' + ', R('R4'), ') = ', I('i3', i.i3), ' (i_p = 0)']);
      eq.push(['v_p = i_3 R_4 = ', V('vp', n.vp)]);
      eq.push([ideal && !clipped ? 'v_n = v_p = ' : 'v_n = ', V('vn', n.vn)]);
      eq.push(['i_1 = (v_a − v_n)/R_1 = (', V('va', n.va), ' − ', V('vn', n.vn, true), ')/', R('R1'), ' = ', I('i1', i.i1)]);
      eq.push(['KCL at n, with i_n = 0: i_2 = i_1 = ', I('i2', i.i2), ', along n → output']);
      eq.push(['v_o = v_n − i_2 R_2 = ', V('vn', n.vn), ' − ', I('i2', i.i2, true), ' × ', R('R2'), ' = ', V('vo', n.vo)]);
      const bal = Math.abs(p.R2 / p.R1 - p.R4 / p.R3) < REL_TOL * (p.R2 / p.R1);
      eq.push([bal ? 'balanced, R_2/R_1 = R_4/R_3 = ' : 'not balanced: R_2/R_1 = ', val('r21', num(sig(p.R2 / p.R1, SIG_FIGS))),
        bal ? '' : ', R_4/R_3 = ', bal ? '' : val('r43', num(sig(p.R4 / p.R3, SIG_FIGS)))]);
      iL(); eq.push(['KCL at the output: i_o = i_L − i_2 = ', I('io', i.io)]); break; }
    case 'int': {
      ro.push(['v_n = ', V('vn', n.vn)], ['i = ', I('i', i.i)], ['i_C = ', I('iC', i.iC)], ['v_C = ', V('vc', n.vc)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]);
      eq.push(['i = (v_s − v_n)/R_in = (', V('vs', n.vs), ' − ', V('vn', n.vn, true), ')/', R('Rin'), ' = ', I('i', i.i)]);
      eq.push(['v_C = v_n − v_o = ', V('vc', n.vc)]);
      eq.push(['i_f = v_C/R_f = ', I('if', i.if)]);
      eq.push(['KCL at n: i_C = i − i_f = ', I('iC', i.iC)]);
      if (clipped) eq.push(['dv_o/dt = ', val('dvo', '0 V/' + WJ + 's', 'v'), ': v_o is pinned at the rail, so v_n moves and C charges through R_in and R_f']);
      else eq.push([ideal ? 'dv_o/dt = −i_C/C = ' : 'dv_o/dt ≈ −i_C/C = ', val('dvo', fRate(-i.iC / p.C), 'v'), ideal ? ' (v_n held at 0 V)' : ' (v_n stays near 0 V)']);
      eq.push(['R_in C = ', val('tauin', fs(p.Rin * p.C))]);
      eq.push(['R_f C = ', val('tauf', fs(p.Rf * p.C)), ' (the leak: how long C takes to forget a DC offset)']);
      iL(); eq.push(['KCL at the output: i_o = i_L − i = ', I('io', i.io)]); break; }
    case 'dif':
      ro.push(['v_x = ', V('vx', n.vx)], ['v_n = ', V('vn', n.vn)], ['i = ', I('i', i.i)], ['v_C = ', V('vc', n.vc)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]);
      eq.push(['i = (v_s − v_x)/R_s = (', V('vs', n.vs), ' − ', V('vx', n.vx, true), ')/', R('Rs'), ' = ', I('i', i.i)]);
      eq.push(['v_C = v_x − v_n = ', V('vc', n.vc), ' (v_x: the node between R_s and C)']);
      eq.push(['KCL at n, with i_n = 0: the same i flows on through R_f']);
      eq.push(['v_o = v_n − i R_f = ', V('vn', n.vn), ' − ', I('i', i.i, true), ' × ', R('Rf'), ' = ', V('vo', n.vo)]);
      eq.push(['R_f C = ', val('tauf', fs(p.Rf * p.C)), ' (sets the gain: v_o = −R_f C dv_s/dt)']);
      eq.push(['R_s C = ', val('taus', fs(p.Rs * p.C)), ' (rounds each corner of the input)']);
      iL(); eq.push(['KCL at the output: i_o = i_L − i = ', I('io', i.io)]); break;
    case 'cmp':
      ro.push(['v_p = ', V('vp', n.vp)], ['v_n = ', V('vn', n.vn)], ['v_p − v_n = ', V('vd', n.vd)], ['v_o = ', V('vo', n.vo)], ['i_L = ', I('iL', i.iL)]);
      eq.push(['v_p = v_s = ', V('vp', n.vp)]);
      eq.push(['v_n = V_ref = ', V('vn', n.vn)]);
      eq.push(['v_p − v_n = ', V('vd', n.vd)]);
      eq.push(['no feedback: v_o heads for +V_sat when v_p > v_n and −V_sat when v_p < v_n; V_sat = ', val('vsat', fRail(vs)), vsatWhy(ideal)]);
      eq.push(['v_o = ', V('vo', n.vo)]);
      iL(); eq.push(['i_o = i_L = ', I('io', i.io)]); break;
    case 'sch': {
      const [hi, lo] = CUR.thresholds(p, vs, P.x.vr);
      ro.push(['v_n = v_s = ', V('vn', n.vn)], ['v_p = ', V('vp', n.vp)], ['V_T+ = ', V('VTp', hi)], ['V_T− = ', V('VTm', lo)], ['v_o = ', V('vo', n.vo)], ['i = ', I('i', i.i)]);
      eq.push(['positive feedback: v_o sits at ±V_sat, V_sat = ', val('vsat', fRail(vs)), vsatWhy(ideal)]);
      eq.push(['v_p = (R_2 v_o + R_1 V_ref)/(R_1 + R_2) = ', V('vp', n.vp)]);
      eq.push(['V_T+ = (R_2 V_sat + R_1 V_ref)/(R_1 + R_2) = ', V('VTp', hi)]);
      eq.push(['V_T− = (−R_2 V_sat + R_1 V_ref)/(R_1 + R_2) = ', V('VTm', lo)]);
      eq.push(['hysteresis V_T+ − V_T− = ', V('VH', hi - lo)]);
      eq.push(['i = (v_o − v_p)/R_1 = ', I('i', i.i)]);
      iL(); eq.push(['KCL at the output: i_o = i_L + i = ', I('io', i.io)]); break; }
  }
  powerLines(P, eq, Wp);
  if (CUR.kind === 'neg') eq.push(['v_p − v_n = ', V('vd', n.vd), vdWhy(ideal, clipped)]);
  return { ro, eq };
}
/* why v_p − v_n has the value it has now (negative-feedback circuits) */
function vdWhy(ideal, clipped) {
  if (clipped) return ideal ? ' (clipped: not 0)' : ' (clipped: not small)';
  if (ideal) return ' (ideal, inside the rails)';
  const f = sim.last.flag;
  if (f & (FLAG_ILIM | FLAG_OVER)) return ' (current-limited: the output cannot follow, so v_p − v_n is not small)';
  if (f & FLAG_SLEW) return ' (slew-limited: v_o cannot change faster than SR, so v_p − v_n grows)';
  return ' (Real: about v_o/A at low frequency, more as A falls with frequency)';
}
/* refresh the schematic labels, the readout column, the status line, the equation lines and the readout boxes */
function renderNumbers() {
  measure();
  const P = sim.last, c = cs(), p = c.p, id = S.circ, svgRoot = $('sch-' + id);
  setFloors(P);
  /* live part values and source labels in the schematic */
  for (const k of CUR.params) { const e = $('lv-' + id + '-' + k); if (e) e.textContent = PKIND[k] === 'C' ? fC(p[k]) : fR(p[k]); }
  const rl = $('lv-' + id + '-RL'); if (rl) rl.textContent = fR(c.RL);
  for (const k of CUR.srcs) { const e = $('lv-' + id + '-' + k); if (e) renderLine(e, [val('src_' + k, fV(zf(P.n[k], Z.v)), 'v')], true); }
  const rp = $('lv-' + id + '-vccp'), rn = $('lv-' + id + '-vccn');
  if (rp) rp.textContent = '+' + fRail(c.vcc); if (rn) rn.textContent = '−' + fRail(c.vcc);
  const { ro, eq } = lines(P);
  svgRoot.querySelectorAll('.ro').forEach((e, k) => renderLine(e, ro[k] || [], true));
  const st = status(), why = gainNote(), g = measuredGain();
  const stParts = [statusPart(st)];
  if (why) stParts.push(' · ', val('gnote', why + ': measured gain ' + fG(g) + ', ideal ' + fG(CUR.gain(p)), 'w'));
  renderLine($('stline'), stParts, false);
  const key = st[0].split(/[\d−]/)[0] + '|' + why;   // the state without its changing numbers
  if (key !== lastStateKey) { lastStateKey = key; $('stlive').textContent = $('stline').textContent.replace(/\u200b/g, ''); }
  $('stline').classList.toggle('warn', st[1] === 'warn' || !!why);
  $('stline').classList.toggle('info', st[1] === 'info' && !why);
  const host = $('liveeq');
  clearChildren(host);
  for (const l of eq) renderLine(host.appendChild(document.createElement('div')), l, false);
  host.classList.toggle('clip', st[1] === 'warn');
  renderBoxes(st, why, g);
}
/* the status as a value part, coloured by its class */
const statusPart = st => val('status', st[0], st[1] === 'warn' ? 'w' : st[1] === 'ok' ? 'g' : '');
/* replace an element's text with subscripted text */
function setSub(id, str) { const e = $(id); e.textContent = ''; appendSubText(e, str, false); }
/* a note line: subscripted text, in warning colour when warn */
function noteIn(id, msg, warn) { setSub(id, msg); $(id).classList.toggle('q-w', !!warn); }
/* the readout boxes under the scope (window measures, after the start-up) */
function renderBoxes(st, why, g) {
  const c = cs(), p = c.p, vs = vsat(), srcK = CUR.srcs[0];
  const set = (idq, parts) => renderLine($(idq), parts, false), zv = v => fV(zf(v, Z.v));   // set: one box's line; zv: a voltage with its floor
  const lead = sim.tMeas - sim.t0, what = sim.t0 > 0 ? 'the paused change' : 'the start-up';   // time left out of the measures, and after what
  const after = lead > 0 ? (M.settling ? 'still settling: the first ' + fs(lead) + ' after ' + what + ' are left out' : 'after ' + what + ' (first ' + fs(lead) + ' left out)')
    : sim.t0 > 0 ? 'max to min since the paused change' : 'max to min';
  set('bx-vs', [val('smax', zv(M.max[srcK]), 'v'), ' to ', val('smin', zv(M.min[srcK]), 'v')]);
  setSub('bxl-vs', TRACE_NAME[srcK] + ' range in the window'); setSub('bxs-vs', after);
  set('bx-vo', [val('vomax', zv(M.max.vo), 'v'), ' to ', val('vomin', zv(M.min.vo), 'v')]);
  const pp = M.max.vo - M.min.vo, noRail = !atRail(M.max.vo, vs) && !atRail(M.min.vo, vs);
  if (CUR.kind !== 'neg' && S.mode === 'real' && noRail && !M.settling && pp > EPS_SAT)
    renderLine($('bxs-vo'), [val('swing', 'swing ' + zv(pp) + ' peak to peak; it never reaches a rail, so its level is left over from where v_o started', 'w')], false);
  else setSub('bxs-vo', 'rails ±' + fRail(vs) + (S.mode === 'ideal' ? ' (ideal: ±V_CC)' : ' (Real: ±(' + VSAT_TXT + '))'));
  const gb = $('bx-g').closest('.bx'); gb.hidden = CUR.kind !== 'neg';
  if (CUR.gain && CUR.srcs.length === 1) {
    const G = CUR.gain(p);
    set('bx-g', ['ideal ', val('gainb', fG(G)), ' · measured ', val('gmeasb', g == null ? '—' : fG(g), why ? 'w' : '')]);
    if (why) renderLine($('bxs-g'), [val('gnoteb', why + ': measured ' + fG(g) + ' ≠ ideal ' + fG(G), 'w')], false);
    else setSub('bxs-g', 'ideal: ' + CUR.gainName + (g == null ? '; measured needs v_s ≠ 0' : '; measured: v_o/v_s ' + (c.s[srcK].wave === 'dc' ? 'now' : 'peak to peak')));
  } else { set('bx-g', ['—']); setSub('bxs-g', 'no single gain: ' + (CUR.cap ? 'v_o depends on the rate of change' : 'one gain per input')); }
  if (S.mode === 'real' && CUR.kind === 'neg' && !CUR.cap) {
    const b = CUR.beta(p);
    set('bx-fc', [val('fc', fHz(fc3(b)))]); setSub('bxs-fc', '(1 + Aβ)·GBW/A, β = ' + num(sig(b, SIG_FIGS)) + ', noise gain 1/β = ' + num(sig(1 / b, SIG_FIGS)));
  } else {
    set('bx-fc', ['—']);
    setSub('bxs-fc', S.mode === 'ideal' ? 'ideal op-amp: no limit' : CUR.kind === 'neg' ? 'not a flat-gain circuit' : CUR.kind === 'pos' ? 'positive feedback: switches between the rails' : 'no feedback (open loop)');
  }
  set('bx-pl', [val('pLavg', fW(zf(M.pLavg, Z.p)), 'p')]);
  set('bx-st', [statusPart(st)]);
}
/* model line under the controls: the model in force for this circuit, with live values */
function renderModel() {
  const e = $('modeltxt'), vs = vsat(), k = CUR.kind;
  if (S.mode === 'ideal') {
    const body = k === 'neg' ? 'negative feedback holds v_n = v_p while the output is inside the rails; the output clips at exactly ±V_CC = ±'
      : k === 'none' ? 'no feedback (comparator): v_o = +V_CC when v_p > v_n and −V_CC when v_p < v_n, V_CC = '
      : 'positive feedback (Schmitt trigger): v_o sits at +V_CC or −V_CC and flips when v_s crosses V_T+ or V_T−, V_CC = ';
    renderLine(e, ['Model: ideal op-amp. i_n = i_p = 0; ' + body, val('vcc', fRail(cs().vcc)), '. Schematic, not to scale.'], false);
    return;
  }
  const tail = k === 'neg' ? ' Negative feedback keeps v_p − v_n small, but not 0.' : k === 'none' ? ' No feedback: v_o runs to a rail at up to SR.' : ' Positive feedback drives v_o to a rail at up to SR.';
  renderLine(e, ['Model: one-pole op-amp (', S.oa.preset === PRESET_CUSTOM ? 'custom values' : S.oa.preset, '): dv_o/dt = ω_p(A(v_p − v_n) − v_o), A = ', val('aol', fAol(S.oa.aol)),
    ', ω_p = 2π × ', val('fp', fHz(S.oa.gbw / S.oa.aol)), '; |dv_o/dt| ≤ SR = ', val('sr', fSR(S.oa.sr)), '; |v_o| ≤ ' + VSAT_TXT + ' = ', val('vsat', fV(vs)),
    '; |i_o| ≤ I_lim = ', val('ilim', fA(S.oa.ilim)), '; i_n = i_p = 0.' + tail + ' Schematic, not to scale.'], false);
}
/* ── scope and transfer plot (canvas) ── */
/* scope layout, px: halo around a dashed trace, padding of a rail label box, left/right/top/bottom margins,
   divisions, auto-range margin, rail dash pattern, tick length, axis and rail line widths, label inset and gap, and
   the inset of the corner texts (scale, rails off scale) from the plot's top and right edges */
const SC = { HALO: 2.5, LABPAD: 3, LM: 62, RM: 66, TM: 18, BM: 30, XDIV: 10, YDIV: 8, MARGIN: 1.1, DASH: [6, 5], TICK: 6,
  AXIS_W: 1.5, RAIL_W: 1.5, LABX: 4, LABGAP: 4, INSET: 2 };
const CLIP_PAD = 10;                   // px: a plotted line is cut this far outside its plot (more than the widest stroke, 6 px + halo), so its ends look as before; the canvas clip trims the rest
const HALF_DIV = SC.YDIV / 2;          // divisions from the centre line to the top of the scope (full scale = HALF_DIV × V/div)
const FONT_PX = 13;                    // px, canvas label size (≥ 13 px)
const FONT_FAMILY = 'Figtree, system-ui, sans-serif';
const FONT_TICK = '600 ' + FONT_PX + 'px ' + FONT_FAMILY, FONT_RAIL = '700 ' + FONT_PX + 'px ' + FONT_FAMILY;
/* transfer-plot layout, px: outer pad, divisions, dot radius, extra plot width and height, lift of the plot above
   the pad, tick-label gap, axis-title offset below the plot and from the left edge, axis width, model-curve dash and width */
const XY = { PAD: 58, DIV: 8, DOT: 5, WIDEN: 20, TALLEN: 16, LIFT: 22, TICKGAP: 4, XTITLE_DY: 22, YTITLE_X: 12, AXIS_W: 1.5, DASH: [5, 5], CURVE_W: 1.6 };
const TRACE_COLS = { vs: '--c-blue', va: '--c-blue', vb: '--tr2', vc: '--tr3', vr: '--tr3', vo: '--c-vo', vn: '--tr4', vp: '--tr2', vd: '--tr3' };   // orange is kept for rails and warnings
const TRACE_W = { vs: 6, va: 6, vb: 4.5, vc: 3.5, vr: 3.5, vp: 3.2, vn: 2, vo: 2.6, vd: 2 };   // px: wider traces drawn first, so overlaps show as nested stripes
const TRACE_DASH = { vn: [5, 4], vd: [2, 3] };
const TRACE_NAME = { vs: 'v_s', va: 'v_a', vb: 'v_b', vc: 'v_c', vr: 'V_ref', vo: 'v_o', vn: 'v_n', vp: 'v_p', vd: 'v_p − v_n' };
/* per-frame constants, cached: theme colours (refreshed on a theme change), canvas sizes (on a resize),
   and values memoised on their inputs (tick labels, the model transfer curve, the trace list, the legend) */
const COL = {};
const COL_VARS = ['--bg', '--ink', '--ink2', '--line', '--c-out', '--c-vo', '--c-blue', '--tr2', '--tr3', '--tr4'];
const CV = {};                         // canvas id → { g, w, h } in CSS px, cleared when the canvas is resized
const MEMO = {};
const VIEW = { showNP: false, showVD: false, xyShown: true };   // display options, read from their controls on change
/* read the theme colours once (CSS custom properties of the body) */
function refreshColours() { const st = getComputedStyle(document.body); for (const v of COL_VARS) COL[v] = st.getPropertyValue(v).trim(); }
/* the value make() returns, recomputed only when key differs from the last call for this slot */
function memo(slot, key, make) { const m = MEMO[slot]; if (m && m.key === key) return m.val; const v = make(); MEMO[slot] = { key, val: v }; return v; }
/* a canvas's 2D context and CSS size, with the backing store fitted to it; measured only after a resize */
function canvasCtx(cv) {
  let m = CV[cv.id];
  if (!m) {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1, w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    m = CV[cv.id] = { g: cv.getContext('2d'), w: r.width, h: r.height, d };
  }
  m.g.setTransform(m.d, 0, 0, m.d, 0, 0);
  return m;
}
/* call fn(j, q) for each sample in the window, oldest first (j: ring-buffer index, q = 0 … sim.n − 1) */
function eachSample(fn) { const W = SCOPE_SAMPLES; for (let q = 0; q < sim.n; q++) fn((sim.head - sim.n + q + W) % W, q); }
/* largest |value| in the window over the named traces */
function absMax(keys) { let m = 0; for (const k of keys) { const b = sim.buf[k]; if (b) eachSample(j => { const v = Math.abs(b[j]); if (v > m) m = v; }); } return m; }
/* full scale (HALF_DIV divisions) for the smallest step in steps whose full scale holds ±m with the margin */
const fullScale = (m, steps) => HALF_DIV * (steps.find(d => HALF_DIV * d >= m * SC.MARGIN) || steps[steps.length - 1]);
/* the grid lines of a plot area: nx × ny divisions */
function drawGrid(g, x0, y0, pw, ph, nx, ny) {
  g.strokeStyle = COL['--line']; g.lineWidth = 1; g.beginPath();
  for (let k = 0; k <= nx; k++) { const x = x0 + pw * k / nx; g.moveTo(x, y0); g.lineTo(x, y0 + ph); }
  for (let k = 0; k <= ny; k++) { const y = y0 + ph * k / ny; g.moveTo(x0, y); g.lineTo(x0 + pw, y); }
  g.stroke();
}
/* ── lines cut to the plot ── every plotted polyline (scope traces, transfer curve, transfer run) is cut at its plot's
   edge (plus CLIP_PAD) before it is stroked, so a trace or curve far off a small scale is never stroked or dashed
   there: drawing costs the same at any V/div */
const CLIP = new Float64Array(4);      // px: the cut segment x1, y1, x2, y2 written by clipSeg
/* cut the segment (x1, y1)–(x2, y2) to the box [xa, xb] × [ya, yb] (Liang–Barsky) into CLIP; false when none of it is inside */
function clipSeg(x1, y1, x2, y2, xa, xb, ya, yb) {
  const dx = x2 - x1, dy = y2 - y1; let t0 = 0, t1 = 1;
  for (const [pk, qk] of [[-dx, x1 - xa], [dx, xb - x1], [-dy, y1 - ya], [dy, yb - y1]]) {
    if (pk === 0) { if (qk < 0) return false; continue; }   // parallel to this edge: wholly outside it, or no limit from it
    const r = qk / pk;
    if (pk < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  CLIP[0] = x1 + t0 * dx; CLIP[1] = y1 + t0 * dy; CLIP[2] = x1 + t1 * dx; CLIP[3] = y1 + t1 * dy;
  return true;
}
/* a path builder on g that keeps only what lies in the plot box (x, y, width, height, px) widened by CLIP_PAD:
   start() begins a polyline, point(x, y) adds its next vertex; a segment leaving the box is cut at the edge, one
   wholly outside is left out. Inside the box the path is the plain polyline, vertex for vertex. */
function clippedPath(g, bx, by, bw, bh) {
  const xa = bx - CLIP_PAD, xb = bx + bw + CLIP_PAD, ya = by - CLIP_PAD, yb = by + bh + CLIP_PAD;
  let has = false, joined = false, xp = 0, yp = 0;   // a previous vertex exists; the path already ends at it; that vertex
  return {
    start() { has = false; joined = false; },
    point(x, y) {
      if (has) {
        if (clipSeg(xp, yp, x, y, xa, xb, ya, yb)) {
          if (!joined || CLIP[0] !== xp || CLIP[1] !== yp) g.moveTo(CLIP[0], CLIP[1]);
          g.lineTo(CLIP[2], CLIP[3]); joined = CLIP[2] === x && CLIP[3] === y;
        } else joined = false;
      }
      xp = x; yp = y; has = true;
    },
  };
}
/* traces on the left axis, widest first */
function traces() {
  return memo('traces', S.circ + '|' + VIEW.showNP, () => {
    const t = CUR.srcs.slice(); if (S.circ === 'sch') t.push('vp');
    if (VIEW.showNP) { if (S.circ !== 'sch') t.push('vp'); t.push('vn'); }
    t.push('vo');
    return [...new Set(t)].sort((a, b) => TRACE_W[b] - TRACE_W[a]);
  });
}
/* left-axis full scale: HALF_DIV × the V/div setting, or auto-fit to the shown traces (rails not included) */
const yRange = () => (S.vdiv !== 'auto' ? HALF_DIV * S.vdiv : fullScale(absMax(traces()), VDIV_LIST));
/* right-axis full scale for v_p − v_n: auto-fit */
const vdRange = () => fullScale(absMax(['vd']), VD_STEPS);
/* rolling scope with the rails dashed and labelled (or noted when off scale) */
function drawScope() {
  const { g, w, h } = canvasCtx($('scopecv')), W = SCOPE_SAMPLES, L = SC.LM, T = SC.TM, pw = w - L - SC.RM, ph = h - T - SC.BM, Y = yRange(), Tw = windowT();
  const ink = COL['--ink'], out = COL['--c-out'], Yd = VIEW.showVD && CUR.kind === 'neg' ? vdRange() : 0, vs = vsat();
  const X = q => L + pw * (W - sim.n + q) / (W - 1), Yp = (v, F) => T + ph / 2 - v / F * ph / 2;   // sample index → x; value at full scale F → y
  const tk = memo('scopeTicks', Y + '|' + Yd + '|' + Tw, () => ({
    y: Array.from({ length: SC.YDIV / 2 + 1 }, (_, k) => fV(Y - 2 * Y * 2 * k / SC.YDIV)),
    yd: Yd ? Array.from({ length: SC.YDIV / HALF_DIV + 1 }, (_, k) => fV(Yd - 2 * Yd * HALF_DIV * k / SC.YDIV)) : [],
    x: Array.from({ length: SC.XDIV / 2 + 1 }, (_, k) => (2 * k === SC.XDIV ? 'now' : fs(-Tw * (1 - 2 * k / SC.XDIV)))),
    scale: fs(Tw / SC.XDIV) + '/div · ' + fV(Y / HALF_DIV) + '/div' + (S.vdiv === 'auto' ? ' (auto)' : ''),
  }));
  g.fillStyle = COL['--bg']; g.fillRect(0, 0, w, h);
  drawGrid(g, L, T, pw, ph, SC.XDIV, SC.YDIV);
  g.strokeStyle = COL['--ink2']; g.lineWidth = SC.AXIS_W; g.beginPath(); g.moveTo(L, T + ph / 2); g.lineTo(L + pw, T + ph / 2); g.stroke();
  g.font = FONT_TICK; g.fillStyle = ink; g.textAlign = 'right'; g.textBaseline = 'middle';
  tk.y.forEach((s, k) => g.fillText(s, L - SC.TICK, T + ph * 2 * k / SC.YDIV));
  if (Yd) { g.fillStyle = COL['--tr3']; g.textAlign = 'left'; tk.yd.forEach((s, k) => g.fillText(s, L + pw + SC.TICK, T + ph * HALF_DIV * k / SC.YDIV)); g.fillStyle = ink; }
  g.textBaseline = 'top';
  tk.x.forEach((s, k) => { g.textAlign = k === 0 ? 'left' : 'center'; g.fillText(s, L + pw * 2 * k / SC.XDIV, T + ph + SC.TICK); });   // the first label starts at the axis, clear of the bottom y label
  g.save(); g.beginPath(); g.rect(L, T, pw, ph); g.clip();
  if (vs <= Y) {
    g.setLineDash(SC.DASH); g.strokeStyle = out; g.lineWidth = SC.RAIL_W; g.beginPath();
    for (const sg of [1, -1]) { const y = Yp(sg * vs, Y); g.moveTo(L, y); g.lineTo(L + pw, y); }
    g.stroke(); g.setLineDash([]);
  }
  /* one trace k at full scale F */
  const drawTrace = (k, F) => {
    const b = sim.buf[k]; if (!b) return;
    /* the trace's path, oldest sample first */
    const tracePath = () => { g.beginPath(); const cp = clippedPath(g, L, T, pw, ph); eachSample((j, q) => cp.point(X(q), Yp(b[j], F))); };
    g.setLineDash(TRACE_DASH[k] || []);
    if (TRACE_DASH[k]) { tracePath(); g.strokeStyle = COL['--bg']; g.lineWidth = TRACE_W[k] + SC.HALO; g.stroke(); }   // a background-coloured edge keeps a dashed trace visible on a wider one
    tracePath(); g.strokeStyle = COL[TRACE_COLS[k]]; g.lineWidth = TRACE_W[k]; g.stroke(); g.setLineDash([]);
  };
  for (const k of traces()) drawTrace(k, Y);
  if (Yd) drawTrace('vd', Yd);
  g.restore();
  g.fillStyle = out; g.textAlign = 'left'; g.font = FONT_RAIL;
  if (vs <= Y) {   // rail labels on a background box, so a trace sitting on the rail stays readable around them
    /* one rail label with its top at yTop */
    const railLabel = (str, yTop) => { const tw = g.measureText(str).width, pad = SC.LABPAD; g.fillStyle = COL['--bg']; g.fillRect(L + SC.LABX - pad, yTop - pad, tw + 2 * pad, FONT_PX + 2 * pad); g.fillStyle = out; g.textBaseline = 'top'; g.fillText(str, L + SC.LABX, yTop); };
    railLabel('rail +' + fRail(vs), Yp(vs, Y) - FONT_PX - SC.LABGAP); railLabel('rail −' + fRail(vs), Yp(-vs, Y) + SC.LABGAP);
  } else { g.textBaseline = 'top'; g.fillText('rails ±' + fRail(vs) + ': off this scale', L + SC.LABX, T + SC.INSET); }
  g.fillStyle = ink; g.textAlign = 'right'; g.textBaseline = 'top';
  g.fillText(tk.scale, L + pw - SC.INSET, T + SC.INSET);
  renderLegend(Yd);
}
/* legend chips under the scope (text and a class per trace colour and pattern); rebuilt only when they change */
function renderLegend(Yd) {
  const tr = traces(), vdTxt = Yd ? fV(Yd / HALF_DIV) : '', key = tr.join(',') + '|' + vdTxt;
  if (MEMO.legend === key) return;
  MEMO.legend = key;
  const host = $('legend'); clearChildren(host);
  /* one chip with class lg-k and its text */
  const chip = (k, txt) => { const s = host.appendChild(document.createElement('span')); s.className = 'lg lg-' + k; appendSubText(s, txt, false); };
  for (const k of tr) chip(k, TRACE_NAME[k] + (k === 'vn' ? ' (dashed)' : ''));
  if (Yd) chip('vd', 'v_p − v_n (dotted, right axis: ' + vdTxt + '/div)');
  chip('rail', 'rails, as the model sets them (dashed)');
}
/* the model's DC transfer curve as polylines [[v_s, v_o], …] over −Y … Y: the gain line clipped at the rails, or the switching steps */
function transferCurve(Y, vs) {
  const p = cs().p, vr = sim.last.x.vr;
  return memo('curve', [S.circ, S.mode, Y, vs, vr, CUR.gain ? CUR.gain(p) : '', S.circ === 'sch' ? p.R1 + ',' + p.R2 : ''].join('|'), () => {
    if (CUR.gain) {   // exact corners: the line G·v_s meets the rails at v_s = ±V_sat/|G|
      const G = CUR.gain(p), xs = [-Y, Y].concat(G ? [vs / G, -vs / G].filter(x => x > -Y && x < Y) : []).sort((a, b) => a - b);
      return [xs.map(x => [x, clamp(G * x, -vs, vs)])];
    }
    if (S.circ === 'cmp') return [[[-Y, -vs], [vr, -vs], [vr, vs], [Y, vs]]];
    if (S.circ === 'sch') { const [hi, lo] = CUR.thresholds(p, vs, vr); return [[[-Y, vs], [hi, vs], [hi, -vs], [Y, -vs]], [[lo, -vs], [lo, vs]]]; }
    return [];
  });
}
/* transfer plot v_o against the first source, with tick values and the model's DC transfer curve dashed */
function drawXY() {
  const { g, w, h } = canvasCtx($('xy')), P = XY.PAD, pw = w - 2 * P + XY.WIDEN, ph = h - 2 * P + XY.TALLEN, k0 = CUR.srcs[0], vs = vsat();
  const x0 = P, y0 = P - XY.LIFT;
  const Y = fullScale(absMax([k0, 'vo']), VDIV_LIST), cx = x0 + pw / 2, cy = y0 + ph / 2;
  const X2 = v => cx + v / Y * pw / 2, Y2 = v => cy - v / Y * ph / 2;   // v_s → x and v_o → y on the plot
  const tk = memo('xyTicks', Y, () => Array.from({ length: XY.DIV / 2 + 1 }, (_, k) => fV(-Y + 2 * Y * 2 * k / XY.DIV)));
  g.fillStyle = COL['--bg']; g.fillRect(0, 0, w, h);
  drawGrid(g, x0, y0, pw, ph, XY.DIV, XY.DIV);
  g.strokeStyle = COL['--ink2']; g.lineWidth = XY.AXIS_W; g.beginPath(); g.moveTo(x0, cy); g.lineTo(x0 + pw, cy); g.moveTo(cx, y0); g.lineTo(cx, y0 + ph); g.stroke();
  g.font = FONT_TICK; g.fillStyle = COL['--ink'];
  g.textAlign = 'center'; g.textBaseline = 'top';
  tk.forEach((s, k) => g.fillText(s, x0 + pw * 2 * k / XY.DIV, y0 + ph + XY.TICKGAP));
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let m = 0; m < tk.length - 1; m++) g.fillText(tk[tk.length - 1 - m], x0 - XY.TICKGAP, y0 + ph * 2 * m / XY.DIV);   // top down; the bottom-left corner keeps only the x-axis label
  g.textAlign = 'center'; g.textBaseline = 'top';
  g.fillText('vₛ (V)', cx, y0 + ph + XY.XTITLE_DY);   // the plot is shown only for one-input circuits, whose input is v_s
  g.save(); g.translate(XY.YTITLE_X, cy); g.rotate(-Math.PI / 2); g.textBaseline = 'middle'; g.fillText('vₒ (V)', 0, 0); g.restore();
  g.save(); g.beginPath(); g.rect(x0, y0, pw, ph); g.clip();
  g.setLineDash(XY.DASH); g.strokeStyle = COL['--ink2']; g.lineWidth = XY.CURVE_W; g.beginPath();
  const cp = clippedPath(g, x0, y0, pw, ph);
  for (const seg of transferCurve(Y, vs)) { cp.start(); for (const [x, y] of seg) cp.point(X2(x), Y2(y)); }
  g.stroke(); g.setLineDash([]);
  g.strokeStyle = COL['--c-vo']; g.lineWidth = TRACE_W.vo; g.beginPath();
  const bi = sim.buf[k0], bo = sim.buf.vo;
  cp.start(); eachSample(j => cp.point(X2(bi[j]), Y2(bo[j])));
  g.stroke();
  if (sim.n) { const j = (sim.head - 1 + SCOPE_SAMPLES) % SCOPE_SAMPLES; g.fillStyle = COL['--c-vo']; g.beginPath(); g.arc(X2(bi[j]), Y2(bo[j]), XY.DOT, 0, 2 * Math.PI); g.fill(); }   // the point now
  g.restore();
}

/* ═══ §6 CONTROLS ═══ */
let numsDirty = true, drawDirty = true, lastNum = 0, lastStateKey = '';
/* index slider bound to a value list: value → nearest stop */
const nearest = (list, v) => { let b = 0; for (let k = 1; k < list.length; k++) if (Math.abs(Math.log(list[k] / v)) < Math.abs(Math.log(list[b] / v))) b = k; return b; };
const LISTS = { R: R_LIST, C: C_LIST, F: F_LIST, A: A_LIST, GBW: GBW_LIST, SR: SR_LIST, ILIM: ILIM_LIST };
/* the formatter of each control kind (as data-kind); VCC: a supply shown as ±V */
const FMTS = { R: fR, C: fC, F: fHz, A: fAol, GBW: fHz, SR: fSR, ILIM: fA, V: fV, VCC: v => '±' + fRail(v) };
/* the value a control edits, as [object, key] for the present circuit */
function target(path) {
  const [scope, a, b] = path.split('.'), c = cs();
  if (scope === 'p') return [c.p, a];
  if (scope === 's') return [c.s[a], b];
  if (scope === 'c') return [c, a];
  if (scope === 'oa') return [S.oa, a];
  return [null, null];
}
/* show a control's value in its output element and aria-valuetext */
function showCtl(inp) {
  const [o, k] = target(inp.dataset.path); if (!o || o[k] == null) return;
  const kind = inp.dataset.kind, v = o[k];
  if (LISTS[kind]) inp.value = nearest(LISTS[kind], v); else inp.value = v;
  const s = FMTS[kind](v), out = $(inp.id + '-o');
  if (out) out.textContent = s;
  inp.setAttribute('aria-valuetext', s.replace('−', 'minus '));
}
/* read a control into the state (V-steps rounded to the V_STEP grid) */
function readCtl(inp) {
  const [o, k] = target(inp.dataset.path); if (!o) return;
  const kind = inp.dataset.kind;
  if (LISTS[kind]) o[k] = LISTS[kind][+inp.value];
  else if (kind === 'V') o[k] = +(Math.round(+inp.value / V_STEP) * V_STEP).toFixed(V_STEP_DECIMALS);
  else o[k] = +inp.value;
  if (inp.dataset.path.startsWith('oa.')) { S.oa.preset = PRESET_CUSTOM; $('preset').value = PRESET_CUSTOM; }
}
/* give every slider its min, max and step from the same constants the import validator uses (CTL_RANGE, LISTS) */
function setRanges() {
  document.querySelectorAll('input[data-path]').forEach(inp => {
    const list = LISTS[inp.dataset.kind], r = list ? [0, list.length - 1, 1] : CTL_RANGE[inp.dataset.role];
    inp.min = String(r[0]); inp.max = String(r[1]); inp.step = String(r[2]);
  });
}
/* ── the note under the run buttons (role=status) ──
   One owner for its lifetime: ctlNote() writes it and endNote() ends it. It describes the run shown and the last
   action on it, so it ends whenever that run is replaced (resetSim: Reset, a reset-type change, circuit, model or
   part, experiment load, import, restore), when Run resumes the run, and when a value changes while running; a
   paused change replaces it with its recompute's own note (waiting, % done, done). A message about a new run is
   written after the reset that starts it. */
function ctlNote(msg, warn) { noteIn('ctlnote', msg, warn); }
/* end the control note */
function endNote() { ctlNote(''); }
/* the Run / Pause labels say what a press does (no aria-pressed) */
function showRun() { for (const id of ['runbtn', 'runbtn2']) $(id).textContent = S.running ? '❚❚ Pause' : '▶ Run'; }
/* show the controls that belong to the present circuit and model */
function syncControls() {
  document.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(S.circ); });
  document.querySelectorAll('[data-wave]').forEach(e => {
    const s = cs().s[e.dataset.src]; if (!s) return;
    e.hidden = !e.dataset.wave.split(' ').includes(s.wave === 'dc' ? 'dc' : 'ac');
  });
  document.querySelectorAll('select[data-src]').forEach(e => { const s = cs().s[e.dataset.src]; if (s) e.value = s.wave; });
  $('realbox').hidden = S.mode !== 'real';
  document.querySelectorAll('input[name=mode]').forEach(r => { r.checked = r.value === S.mode; });
  $('preset').value = S.oa.preset;
  document.querySelectorAll('input[data-path]').forEach(showCtl);
  document.querySelectorAll('#circs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === S.circ)));
  document.querySelectorAll('svg.sch').forEach(s => s.toggleAttribute('hidden', s.id !== 'sch-' + S.circ));   // SVG elements have no .hidden property
  showRun();
  $('speed').value = String(S.speed);
  $('vdiv').value = String(S.vdiv);
  $('vdwrap').hidden = CUR.kind !== 'neg';
  const xyShown = !CUR.cap && !(CUR.kind === 'neg' && CUR.srcs.length > 1);   // a transfer curve needs one input and no capacitor
  if (xyShown !== VIEW.xyShown) { VIEW.xyShown = xyShown; delete CV.xy; }      // its size is measured again once it shows
  $('xywrap').hidden = !xyShown;
  renderModel();
}
/* one action's consequences, once each: reset the run (a change while paused that keeps the run goes through
   onSlider and the recompute instead), sync the controls (or only the model line), mark the numbers and plots for
   redraw, save; the control note ends (resetSim ends it on a reset) */
function commit(reset, sync) {
  if (reset) resetSim(); else endNote();
  if (sync) syncControls(); else renderModel();
  numsDirty = true; drawDirty = true;
  save();
}
/* switch circuit */
function setCircuit(id) { S.circ = id; CUR = CIRC[id]; commit(true, true); }
/* run / pause (both buttons) */
function toggleRun() {
  S.running = !S.running; showRun();
  if (S.running) { cancelRecompute(); endNote(); }   // Run goes on from the run shown, with the new values
  numsDirty = true; drawDirty = true; save();
}
/* DC ↔ AC switch of one source, said in words (a negative DC level has no sign as a peak) */
function setWave(sel) {
  const s = cs().s[sel.dataset.src], k = sel.dataset.src, nm = TRACE_NAME[k];
  if (!WAVES.includes(sel.value) || (CUR.noDC && sel.value === 'dc')) { sel.value = s.wave; return; }
  let msg = '', warn = false;
  if (s.wave === 'dc' && sel.value !== 'dc') {
    const lvl = s.amp; s.amp = Math.abs(lvl); s.off = 0; warn = lvl < 0;
    msg = lvl < 0 ? nm + ' was ' + fV(lvl) + ' DC. A peak has no sign, so the ' + (sel.value === 'tri' ? 'triangle' : sel.value) + ' has peak ' + fV(s.amp) + '; use the offset slider for a negative level under it.'
      : nm + ': the old DC level ' + fV(lvl) + ' is now the peak.';
  } else if (s.wave !== 'dc' && sel.value === 'dc') {
    msg = nm + ': the DC level is set to the old peak, ' + fV(s.amp) + (s.off ? '; the offset ' + fV(s.off) + ' is not used for DC.' : '.'); warn = !!s.off;
  }
  s.wave = sel.value; commit(true, true);
  if (msg) ctlNote(msg, warn);   // after the reset, which ends the old note
}
/* Reset: the present circuit back to its defaults, said in words */
function resetCircuit() {
  S.c[S.circ] = copy(DEF[S.circ]); S.mode = 'ideal'; S.oa = Object.assign({ preset: DEF_PART }, PRESETS[DEF_PART]);
  commit(true, true);
  ctlNote(CUR.name + ' reset to its default values' + (DEF_NOTE[S.circ] || '') + ', the ideal model and the ' + DEF_PART + ' part; the run restarted.');
}
/* a slider moved: while paused (and the run kept), frame() recomputes the run shown with the new value */
function onSlider(inp) {
  readCtl(inp); showCtl(inp);
  if (inp.dataset.reset === '1' || S.running) { commit(inp.dataset.reset === '1', false); return; }
  pausedEdit = true; editAt = performance.now(); save();
}
/* wire the static controls */
function bindControls() {
  setRanges();
  document.querySelectorAll('#circs button').forEach(b => b.addEventListener('click', () => setCircuit(b.dataset.c)));
  document.querySelectorAll('input[data-path]').forEach(inp => inp.addEventListener('input', () => onSlider(inp)));
  document.querySelectorAll('select[data-src]').forEach(sel => sel.addEventListener('change', () => setWave(sel)));
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => { S.mode = r.value; commit(true, true); }));
  $('preset').addEventListener('change', () => { const v = $('preset').value; if (PRESETS[v]) { Object.assign(S.oa, PRESETS[v], { preset: v }); } commit(true, true); });
  $('runbtn').addEventListener('click', toggleRun); $('runbtn2').addEventListener('click', toggleRun);
  $('resetbtn').addEventListener('click', resetCircuit);
  $('speed').addEventListener('change', () => { const v = +$('speed').value; if (SPEEDS.includes(v)) S.speed = v; save(); });
  $('vdiv').addEventListener('change', () => { const v = $('vdiv').value; S.vdiv = v === 'auto' ? 'auto' : (VDIV_LIST.includes(+v) ? +v : 'auto'); drawDirty = true; save(); });
  $('shownp').addEventListener('change', () => { VIEW.showNP = $('shownp').checked; drawDirty = true; });
  $('showvd').addEventListener('change', () => { VIEW.showVD = $('showvd').checked; drawDirty = true; });
  $('theme').addEventListener('click', () => {   // fixed label 'Dark view'; the pressed state says whether it is on
    const d = document.body.classList.toggle('D'); document.body.classList.toggle('L', !d); $('theme').setAttribute('aria-pressed', String(d));
    refreshColours(); drawDirty = true;
  });
  $('modelbtn').addEventListener('click', () => { const m = $('model'); m.classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', String(m.classList.contains('open'))); });
  $('expbtn').addEventListener('click', exportFile);
  $('impfile').addEventListener('change', importFile);
  $('xsclose').addEventListener('click', () => { $('expstrip').hidden = true; });
  document.querySelectorAll('button[data-exp]').forEach(b => b.addEventListener('click', () => loadExp(+b.dataset.exp)));
}

/* ═══ §7 EXPERIMENTS AND WORKSHEET ═══ */
const EXPS = {
  1: { circ: 'inv', mode: 'ideal', vcc: 15, RL: 10e3, p: { Rin: 10e3, Rf: 20e3 }, s: { vs: { wave: 'sine', amp: 1, f: 1e3, off: 0 } } },
  2: { circ: 'inv', mode: 'real', oa: '741', vcc: 15, RL: 10e3, p: { Rin: 10e3, Rf: 100e3 }, s: { vs: { wave: 'sine', amp: 0.05, f: 50e3, off: 0 } } },
  3: { circ: 'buf', mode: 'real', oa: '741', vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'square', amp: 10, f: 5e3, off: 0 } } },
  4: { circ: 'ninv', mode: 'ideal', oa: '741', vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 20e3, Rin: 5e3, Rf: 10e3 }, s: { vs: { wave: 'sine', amp: 3, f: 1e3, off: 0 } } },
  5: { circ: 'sum', mode: 'ideal', vcc: 15, RL: 10e3, p: { Ra: 10e3, Rb: 10e3, Rc: 10e3, Rf: 10e3 },
    s: { va: { wave: 'sine', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'sine', amp: 0.5, f: 2e3, off: 0 }, vc: { wave: 'dc', amp: 0.5, f: 1e3, off: 0 } } },
  6: { circ: 'diff', mode: 'ideal', vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 20e3, R3: 10e3, R4: 20e3 },
    s: { va: { wave: 'sine', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'sine', amp: 1, f: 1e3, off: 0.5 } } },
  7: { circ: 'int', mode: 'ideal', vcc: 15, RL: 10e3, p: { Rin: 10e3, C: 100e-9, Rf: 1e6 }, s: { vs: { wave: 'square', amp: 1, f: 1e3, off: 0 } } },
  8: { circ: 'dif', mode: 'ideal', vcc: 15, RL: 10e3, p: { Rs: 1e3, C: 100e-9, Rf: 10e3 }, s: { vs: { wave: 'tri', amp: 1, f: 1e3, off: 0 } } },
  9: { circ: 'sch', mode: 'ideal', vcc: 15, RL: 10e3, p: { R1: 20e3, R2: 10e3 }, s: { vs: { wave: 'sine', amp: 8, f: 1e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } },
  10: { circ: 'cmp', mode: 'real', oa: '741', vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 5e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } },
};
/* load one experiment's setup through validate() (as an import), run at 1×, show its card above the lab */
function loadExp(n) {
  const e = EXPS[n]; if (!e) return;
  const d = snapshot(), c = copy(DEF[e.circ]);
  c.vcc = e.vcc; c.RL = e.RL; Object.assign(c.p, e.p); for (const k in e.s) c.s[k] = Object.assign({}, e.s[k]);
  d.c[e.circ] = c; d.circ = e.circ; d.mode = e.mode; d.speed = 1; d.running = true;
  if (e.oa) d.oa = Object.assign({ preset: e.oa }, PRESETS[e.oa]);
  const [st, why] = validate(d);
  if (!st) { ctlNote('Experiment ' + n + ' could not be loaded: ' + why + '.', true); return; }
  applyState(st); save();
  showStrip(n);
}
/* the strip's prediction box and the card box it mirrors (null while no experiment is shown) */
const strip = { card: null, box: null };
/* keep the other one of the pair in step after the student types in one */
function mirrorPrediction(from) {
  if (!strip.box) return;
  if (from === strip.box) strip.card.value = strip.box.value;
  else if (from === strip.card) strip.box.value = strip.card.value;
}
/* the loaded experiment's card, copied into the strip above the lab (cloneNode of static markup); its
   prediction box and the card's are kept in step both ways (mirrorPrediction) */
function showStrip(n) {
  const card = document.querySelector('.xp[data-n="' + n + '"]'), body = $('xsbody'); if (!card) return;
  clearChildren(body);
  for (const el of card.querySelectorAll('.xtext, details')) body.appendChild(el.cloneNode(true));
  const ta = card.querySelector('textarea'), lab = body.appendChild(document.createElement('label')), t2 = document.createElement('textarea');
  lab.className = 'pred'; lab.textContent = 'Your prediction (the same box as in the Experiments section)'; lab.appendChild(t2);
  t2.rows = 2; t2.maxLength = WS_MAX_CHARS; t2.value = ta.value; t2.setAttribute('aria-label', 'your prediction for experiment ' + n);
  strip.card = ta; strip.box = t2;
  t2.addEventListener('input', () => { mirrorPrediction(t2); wsSave(); });
  const title = $('xstitle'); clearChildren(title);
  title.appendChild(document.createTextNode(card.querySelector('.kicker').textContent + ': '));
  for (const nd of card.querySelector('b').childNodes) title.appendChild(nd.cloneNode(true));   // keeps the subscripts
  $('expstrip').hidden = false;
  $('expstrip').scrollIntoView({ behavior: 'auto', block: 'start' });   // an instant jump, never an animated scroll
}
/* worksheet boxes: name, section, date and one prediction per experiment */
const WS_FIELDS = ['name', 'section', 'date'].concat(Object.keys(EXPS).map(k => 'e' + k));
/* the worksheet's boxes by field name (the card boxes; the strip's copy is not one of them) */
const wsBoxes = () => { const B = {}; document.querySelectorAll('[data-k]').forEach(e => { if (!e.closest('#xsbody')) B[e.dataset.k] = e; }); return B; };
/* check saved worksheet text: only known fields, text, not too long, a date or empty */
function wsParse(raw) {
  let d; try { d = parseSafe(raw); } catch (e) { return { why: 'they are not valid JSON' }; }
  if (!isObj(d)) return { why: 'they are not a worksheet' };
  const bad = Object.keys(d).filter(k => !WS_FIELDS.includes(k) || typeof d[k] !== 'string' || d[k].length > WS_MAX_CHARS);
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, WS_BAD_SHOWN).join(', ') + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/* store every worksheet box under this tool's worksheet key */
function wsSave() {
  const B = wsBoxes(), d = {}; for (const k of WS_FIELDS) if (B[k]) d[k] = B[k].value;
  try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { $('wsnote').textContent = 'This browser would not save the answers; export them before you leave the page.'; }
}
/* restore the worksheet (validated) and wire its boxes and Export */
function worksheet() {
  const B = wsBoxes(); let raw = null;
  try { raw = localStorage.getItem(WS_KEY); } catch (e) { raw = null; }
  if (raw !== null) {
    const r = wsParse(raw);
    if (r.data) { for (const k of WS_FIELDS) if (r.data[k] !== undefined && B[k]) B[k].value = r.data[k]; }
    else $('wsnote').textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  for (const k of WS_FIELDS) if (B[k]) B[k].addEventListener('input', () => { mirrorPrediction(B[k]); wsSave(); });
  $('wsexp').addEventListener('click', () => {
    const txt = ['ECE 2003 · Op-Amp Circuit Lab ' + $('badge').textContent + ' · Experiments', '', 'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
    document.querySelectorAll('#experiments .xp').forEach(card => { txt.push(card.querySelector('.kicker').textContent + ': ' + card.querySelector('b').textContent); txt.push(card.querySelector('textarea').value, ''); });
    download(new Blob([txt.join('\n')], { type: 'text/plain' }), WS_FILE);
    $('wsnote').textContent = 'Exported to ' + WS_FILE + '.';
  });
}

/* ═══ §8 SAVE, EXPORT, VALIDATED IMPORT / RESTORE ═══
   validate() never trusts its input: unsafe keys are dropped at parse time, only known fields are read, and
   every value must be the right type and one of its control's stops. Any failure refuses the WHOLE file with a
   message naming the first cause, with units; the lab is left exactly as it was (CLAUDE.md §5). */
/* a plain object (not null, not an array) */
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
/* o is an object with its own key k */
const own = (o, k) => isObj(o) && Object.prototype.hasOwnProperty.call(o, k);
/* parse JSON into null-prototype objects without unsafe keys */
function parseSafe(raw) {
  return JSON.parse(raw, (k, v) => {
    if (UNSAFE_KEYS.has(k)) return undefined;
    if (!isObj(v)) return v;
    const o = Object.create(null); for (const kk of Object.keys(v)) if (!UNSAFE_KEYS.has(kk)) o[kk] = v[kk]; return o;
  });
}
/* a finite number */
const isNum = v => typeof v === 'number' && isFinite(v);
/* v is a whole number of steps st */
const onStep = (v, st) => Math.abs(v / st - Math.round(v / st)) < STEP_TOL;
/* check a settings object; returns [state, null] or [null, cause] */
function validate(d) {
  const fail = s => [null, s];   // a refusal with its cause
  /* missing or not a number, else null */
  const miss = (v, name) => (v === undefined ? name + ' is missing' : !isNum(v) ? name + ' is not a number' : null);
  /* the offending value is printed at full precision (FULL_FIGS), so a near-miss such as 1001 Hz is not shown as a valid 1 kHz */
  const range = (v, lo, hi, name, f) => miss(v, name) || (v >= lo && v <= hi ? null : name + ' = ' + f(v, FULL_FIGS) + ' is outside ' + f(lo) + ' to ' + f(hi));
  /* not one of a slider's listed values, else null */
  const inList = (v, list, name, f) => miss(v, name) || (list.some(x => Math.abs(x - v) <= REL_TOL * x) ? null : name + ' = ' + f(v, FULL_FIGS) + ' is not one of the slider values (' + f(list[0]) + ' to ' + f(list[list.length - 1]) + ')');
  /* not on the V_STEP grid, else null */
  const vstep = (v, name) => (onStep(v, V_STEP) ? null : name + ' = ' + fmt(v, 'V', FULL_FIGS) + ' is not on the ' + V_STEP + ' V steps of its slider');
  if (!isObj(d)) return fail('the file is not a settings object');
  if (d.kind !== FILE_KIND) return fail('"kind" is not "' + FILE_KIND + '"');
  if (d.version !== FILE_VERSION) return fail('settings version ' + String(d.version) + ' is not ' + FILE_VERSION);
  if (!ORDER.includes(d.circ)) return fail('unknown circuit "' + String(d.circ) + '"');
  if (d.mode !== 'ideal' && d.mode !== 'real') return fail('the model must be "ideal" or "real"');
  if (!SPEEDS.includes(d.speed)) return fail('the speed ' + (d.speed === undefined ? 'is missing' : String(d.speed) + ' is not one of ' + SPEEDS.join(', ')));
  if (typeof d.running !== 'boolean') return fail('"running" must be true or false');
  if (d.vdiv !== 'auto' && !VDIV_LIST.includes(d.vdiv)) return fail('the scope V/div ' + (d.vdiv === undefined ? 'is missing' : String(d.vdiv) + ' is not "auto" or one of its stops'));
  if (!isObj(d.oa)) return fail('the op-amp part ("oa") is missing');
  const oa = d.oa;
  if (!own(PRESETS, oa.preset) && oa.preset !== PRESET_CUSTOM) return fail('unknown op-amp part "' + String(oa.preset) + '"');
  const e0 = inList(oa.aol, A_LIST, 'A', fAol) || inList(oa.gbw, GBW_LIST, 'GBW', fHz) || inList(oa.sr, SR_LIST, 'SR', fSR) || inList(oa.ilim, ILIM_LIST, 'I_lim', fA);
  if (e0) return fail(e0);
  if (oa.preset !== PRESET_CUSTOM) {
    const P = PRESETS[oa.preset], F = { aol: ['A', fAol], gbw: ['GBW', fHz], sr: ['SR', fSR], ilim: ['I_lim', fA] };
    for (const k in F) if (Math.abs(oa[k] - P[k]) > REL_TOL * P[k]) return fail('the part is named ' + oa.preset + ' but its ' + F[k][0] + ' is ' + F[k][1](oa[k]) + ' (the ' + oa.preset + ' has ' + F[k][1](P[k]) + '); name it “custom” or use the part’s values');
  }
  if (!isObj(d.c)) return fail('the circuit settings ("c") are missing');
  const out = { circ: d.circ, mode: d.mode, speed: d.speed, running: d.running, vdiv: d.vdiv, oa: { preset: oa.preset, aol: oa.aol, gbw: oa.gbw, sr: oa.sr, ilim: oa.ilim }, c: {} };
  for (const id of ORDER) {
    const c = d.c[id], C = CIRC[id];
    if (!isObj(c)) return fail('the ' + C.name + ' settings are missing');
    const e1 = range(c.vcc, VCC_MIN, VCC_MAX, C.name + ' V_CC', fV) || (onStep(c.vcc, VCC_STEP) ? null : C.name + ' V_CC = ' + fmt(c.vcc, 'V', FULL_FIGS) + ' is not on a 0.5 V step') || inList(c.RL, R_LIST, C.name + ' R_L', fR);
    if (e1) return fail(e1);
    const o = { vcc: c.vcc, RL: c.RL, p: {}, s: {} };
    if (!isObj(c.p)) return fail('the ' + C.name + ' part values are missing');
    for (const k of C.params) { const nm = C.name + ' ' + PNAME[k]; const e2 = PKIND[k] === 'C' ? inList(c.p[k], C_LIST, nm, fC) : inList(c.p[k], R_LIST, nm, fR); if (e2) return fail(e2); o.p[k] = c.p[k]; }
    if (!isObj(c.s)) return fail('the ' + C.name + ' sources are missing');
    for (const k of C.srcs) {
      const s = c.s[k], nm = C.name + ' ' + TRACE_NAME[k]; if (!isObj(s)) return fail(nm + ' is missing');
      if (!WAVES.includes(s.wave)) return fail(nm + ': waveform "' + String(s.wave) + '" is unknown');
      if (C.noDC && s.wave === 'dc') return fail('the integrator takes no DC input');
      if (C.noDC && s.off !== 0) return fail('the integrator has no offset: its offset must be 0 V' + (isNum(s.off) ? ', not ' + fV(s.off) : ''));
      const e3 = (s.wave === 'dc' ? range(s.amp, -LEVEL_MAX, LEVEL_MAX, nm + ' level', fV) : range(s.amp, 0, LEVEL_MAX, nm + ' peak', fV)) || vstep(s.amp, nm + (s.wave === 'dc' ? ' level' : ' peak')) ||
        inList(s.f, F_LIST, nm + ' frequency', fHz) || (C.noDC ? null : range(s.off, -OFF_MAX, OFF_MAX, nm + ' offset', fV) || vstep(s.off, nm + ' offset'));
      if (e3) return fail(e3);
      o.s[k] = { wave: s.wave, amp: s.amp, f: s.f, off: s.off };
    }
    out.c[id] = o;
  }
  return [out, null];
}
/* the state as a settings object */
const snapshot = () => ({ kind: FILE_KIND, version: FILE_VERSION, circ: S.circ, mode: S.mode, speed: S.speed, running: S.running, vdiv: S.vdiv, oa: copy(S.oa), c: copy(S.c) });
/* apply a validated state: one reset and one sync */
function applyState(st) {
  S.circ = st.circ; S.mode = st.mode; S.speed = st.speed; S.running = st.running; S.vdiv = st.vdiv; S.oa = st.oa; S.c = st.c; CUR = CIRC[S.circ];
  resetSim(); syncControls(); holdForReducedMotion();
}
/* the browser asks for reduced motion */
const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* under reduced motion the scope does not start scrolling by itself (start-up, restore, import, experiment load): it
   starts paused, and the note says so */
function holdForReducedMotion() {
  if (!reducedMotion() || !S.running) return;
  S.running = false; showRun();
  ctlNote('This browser asks for reduced motion, so the scope starts paused; press Run to start it.');
}
/* say what happened to a restore or import, in words */
function note(msg, warn) { noteIn('ionote', msg, warn); }
let saveT = 0;
/* debounced save to this tool's own key */
function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(LS_KEY, JSON.stringify(snapshot())); } catch (e) { note('Could not save in this browser: ' + e.name + '.', true); } }, SAVE_DEBOUNCE_MS); }
/* the validated saved settings from this tool's key, or null with the reason said in words */
function restored() {
  let raw = null;
  try { raw = localStorage.getItem(LS_KEY); } catch (e) { note('This browser blocks saved settings (' + e.name + '); the lab starts from its defaults.', true); return null; }
  if (raw == null) { note('No saved settings: the lab starts from its defaults (C20 slide 2).'); return null; }
  let d; try { d = parseSafe(raw); } catch (e) { note('Saved settings refused: they are not valid JSON. The lab starts from its defaults.', true); return null; }
  const [st, why] = validate(d);
  if (!st) { note('Saved settings refused: ' + why + '. The lab starts from its defaults.', true); return null; }
  note('Saved settings restored.');
  return st;
}
/* write the settings file */
function exportFile() {
  download(new Blob([JSON.stringify(snapshot(), null, 1)], { type: 'application/json' }), SETTINGS_FILE);
  note('Settings exported as ' + SETTINGS_FILE + '.');
}
/* read a settings file: validated before it touches the state; a refusal names the cause */
function importFile(ev) {
  const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
  if (!f) return;
  if (f.size > MAX_IMPORT_BYTES) { note('Import refused: the file is ' + f.size + ' bytes, more than ' + MAX_IMPORT_BYTES + '. Nothing changed.', true); return; }
  f.text().then(raw => {
    let d; try { d = parseSafe(raw); } catch (e) { note('Import refused: the file is not valid JSON. Nothing changed.', true); return; }
    const [st, why] = validate(d);
    if (!st) { note('Import refused: ' + why + '. Nothing changed.', true); return; }
    applyState(st); save(); note('Settings imported from ' + f.name + '.');
  }, () => note('Import refused: the file could not be read. Nothing changed.', true));
}

/* ═══ §9 INIT AND FRAME LOOP ═══ */
/* what sets the small time step when the scroll has to slow down */
function slowCause() {
  const p = cs().p, x = inputs(sim.t), dReal = S.mode === 'real' ? 1 / (REAL_DT_DIV * S.oa.gbw) : Infinity;
  const tau = CUR.cap ? Math.min(CUR.lin(p, x, 0).cap.tau, CUR.capIdeal(p, x).tau) : Infinity;
  if (tau / CAP_DT_DIV < dReal) return 'the short time constant ' + (S.circ === 'int' ? '(R_in‖R_f)C' : 'R_{s}C') + ' = ' + fs(tau) + ', against a ' + fs(windowT()) + ' window';
  return 'the Real op-amp’s GBW = ' + fHz(S.oa.gbw) + ', which needs steps of about ' + fs(dReal);
}
/* the note under the scope when the scroll runs slower than set (shown and hidden only on a change) */
function renderSlow() {
  const slow = S.running && sim.capped;
  if ($('slow').hidden === slow) $('slow').hidden = !slow;
  if (slow) { $('slowf').textContent = String(Math.round(sim.slowF)); setSub('slowwhy', slowCause()); }
}
let lastT = 0;
/* one animation frame: a paused change (try its recompute at once; if the value moves on while one runs, wait until
   the control is still), continue a recompute and draw it in the frame it completes, advance the engine, redraw the
   plots that show, refresh numbers at most every NUM_REFRESH_MS (nothing is redrawn while a recompute is due or
   incomplete: the shown run then belongs to the old value, and the note says so) */
function frame(now) {
  const rdt = Math.min(MAX_FRAME_DT, (now - lastT) / MS_PER_S || 0); lastT = now;
  if (pausedEdit) {
    pausedEdit = false;
    if (job || waitStill) { job = null; waitStill = true; } else startRecompute();
  }
  if (waitStill && performance.now() - editAt >= RECOMPUTE_SETTLE_MS) { waitStill = false; startRecompute(); }
  if (job) {
    if (runRecompute(RECOMPUTE_SLICE_MS)) { ctlNote(pausedDoneNote()); renderModel(); numsDirty = true; drawDirty = true; }
    else ctlNote('Recomputing with the new value: ' + Math.floor(job.k / job.n * PERCENT) + ' % done. The values and plots shown are from before the change until it is complete.', true);
  }
  if (waitStill) ctlNote('Paused: the new value is worked out once the control is still. The values and plots shown are from before the change.', true);
  if (S.running) { advance(windowT() / SCROLL_DIV * rdt * S.speed, MAX_STEPS_PER_FRAME); drawDirty = true; if (now - lastNum > NUM_REFRESH_MS) numsDirty = true; }
  const held = !!job || waitStill;      // the run shown is for the old value: draw nothing from the new one yet
  if (numsDirty && !held) { renderNumbers(); renderSlow(); numsDirty = false; lastNum = now; }
  if (drawDirty && !held) { drawScope(); if (VIEW.xyShown) drawXY(); drawDirty = false; }
  requestAnimationFrame(frame);
}
/* start: colours, bind, restore (validated) or defaults, one reset and one sync, draw */
function init() {
  refreshColours();
  bindControls();
  worksheet();
  VIEW.showNP = $('shownp').checked; VIEW.showVD = $('showvd').checked;   // a browser may restore checkboxes on reload
  const st = restored();
  if (st) applyState(st); else { CUR = CIRC[S.circ]; resetSim(); syncControls(); holdForReducedMotion(); }
  /* a canvas is measured again after any change of its size */
  const resized = () => { for (const k in CV) delete CV[k]; drawDirty = true; };
  window.addEventListener('resize', resized);
  if (window.ResizeObserver) { const ro = new ResizeObserver(resized); ro.observe($('scopecv')); ro.observe($('xy')); }
  requestAnimationFrame(frame);
  if (TEST_BUILD) window.OPAMP_TEST = {
    S, CIRC, EXPS, PRESETS, validate, snapshot, loadExp,
    /* apply a settings object through the same validation as an import; returns the refusal cause or null */
    load(d) { const [st, why] = validate(parseSafe(JSON.stringify(d))); if (st) applyState(st); return why; },
    /* run `w` scope windows of simulated time synchronously, then render every number */
    run(w) { S.running = false; cancelRecompute(); advance(windowT() * w, 0); renderNumbers(); drawScope(); if (VIEW.xyShown) drawXY(); return this.now(); },
    /* the displayed state as it is now, without advancing (what every shown number comes from) */
    now() { return { t0: sim.t0, n: sim.n, t: sim.last.t, vo: sim.last.vo, vc: sim.last.vc, x: sim.last.x, vsat: vsat(), M, last: sim.last, status: status(), Tw: windowT(), flag: sim.last.flag, tMeas: sim.tMeas, gmeas: measuredGain(), gnote: gainNote(), running: S.running }; },
    /* run nf animation frames of rdt seconds with the per-frame step cap, as the page does */
    frames(nf, rdt) { S.running = false; cancelRecompute(); const dt0 = stepSize(); let capped = false, maxDt = 0; for (let k = 0; k < nf; k++) { const dt = advance(windowT() / SCROLL_DIV * rdt * S.speed, MAX_STEPS_PER_FRAME); capped = capped || sim.capped; maxDt = Math.max(maxDt, dt || 0); } renderNumbers(); return { capped, dt0, maxDt, t: sim.t, vo: sim.vo, vc: sim.vc, slowF: sim.slowF }; },
    /* advance to simulated time t with no cap */
    runTo(t) { cancelRecompute(); advance(t - sim.t, 0); return { t: sim.t, vo: sim.vo, vc: sim.vc }; },
    /* true while a paused change waits for, or is in, its recompute */
    busy() { return pausedEdit || waitStill || !!job; },
    /* complete the paused recompute of the present values synchronously with the step rule given (minDtPerTs: the
       least step as a fraction of a sample interval; 0 = the running step, divided to fit the sample interval); returns the recomputed window */
    recompute(minDtPerTs, restore) {
      const shown = sim; cancelRecompute(); startRecompute(minDtPerTs);
      const nSteps = job.n, t0 = performance.now(); while (!runRecompute(Infinity)); const ms = performance.now() - t0;
      renderModel(); renderNumbers();
      const out = { steps: nSteps, ms, vo: this.trace('vo'), times: this.times(), shown: this.shown(), t0: sim.t0, t: sim.t };
      if (restore) sim = shown;   // back to the run shown before, for a second recompute from the same state
      return out;
    },
    /* engine steps one scope window takes at the running step */
    fullSteps() { return Math.ceil(windowT() / stepSize()); },
    /* restart the run from t = 0 */
    reset() { resetSim(); },
    /* the trace k in the window, oldest first */
    trace(k) { if (!sim.buf[k]) k = CUR.srcs[0]; const out = []; eachSample(j => out.push(sim.buf[k][j])); return out; },
    /* the sample times in the window, oldest first */
    times() { const out = []; eachSample(j => out.push(sim.tb[j])); return out; },
    /* every displayed quantity: [q, text] */
    shown() { return [...document.querySelectorAll('[data-q]')].filter(e => !e.closest('[hidden]')).map(e => [e.dataset.q, e.textContent.replace(/\u200b/g, '')]); },
    lists: { R_LIST, C_LIST, F_LIST, A_LIST, GBW_LIST, SR_LIST, ILIM_LIST },
  };
}
document.addEventListener('DOMContentLoaded', init);
})();
