/* ═══════════════════════════════════════════════════════════════════════════════════════════════
   Op-Amp Circuit Lab v4.1.1 — application script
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
const MILLION = 1e6;
const DEC = 10;                        // decimal base for significant figures and powers of ten
const MS_PER_S = 1000;                 // ms per s (frame timestamps are in ms)
const LOG_EPS = 1e-9;                  // guard so log10 of an exact power of ten does not round down
const REL_TOL = 1e-9;                  // relative tolerance: two values this close are the same stop or ratio
const STEP_TOL = 1e-6;                 // a value is on a slider step when value/step is within this of a whole number
const SERIES_X = 1e-6;                 // dt/τ below this: the capacitor step uses the series ph2 ≈ x/2 (no cancellation)
const MIN_SAMPLES_PER_PERIOD = 100;    // scope samples per period a source needs: a sine's peak then falls at most 1 − cos(π/100) = 0.05 % between samples (the window boxes also take every jump and corner of a square, pulse, sawtooth or triangle, so those extremes are exact)
const ALIAS_SAMPLES = 4;               // at 4 samples per period or fewer a source cannot be drawn: at 2 a sine can be sampled at its zeros and vanish, and near 2 to 4 it shows as a false wave (aliasing)
const SRC_STEPS_PER_PERIOD = 200;      // where the output depends on its past (Real model, a capacitor, the Schmitt trigger): dt ≤ 1/200 of the fastest source's period; a sine peak that passes a threshold by less than (π/200)²/2 ≈ 0.01 % of the peak can still fall between two steps (a square, pulse, sawtooth or triangle peaks at a jump or corner, where a step always ends)
const SNAP_REL = 1e-13;                // a source phase f·t (turns) within 1e-13 × max(1, |f·t|) of a jump or corner is on it: about 450 times the rounding of f·t, far below any engine step (f·dt ≥ 1e-10 turns)
const MAX_SRC_STEPS_PER_WINDOW = 2.4e7;   // ... that bound is capped at 24 million steps per scope window (20 000 per sample; the scroll then runs up to about 7 times slower at 1×); past the cap the page says the results can be wrong
const HALF_PERIOD = 0.5;               // phase (in turns) at which a square wave flips and a triangle peaks
const SAW_SLOPE = 2;                   // sawtooth 2·phase − 1: −1 at the start of each period rising to +1, then a jump back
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
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;   // a worksheet date as the date box writes it (YYYY-MM-DD, four-digit year)
const DATE_MIN = '1900-01-01', DATE_MAX = '2099-12-31';   // the date box's limits (min/max attributes; the generator reads this line)
const FOCUS_MARGIN_PX = 8;              // px kept between a focused control and the window edge (or the sticky section bar)
const NOTE_NAMES_MAX = 8;            // a reset block's values are named in the restore note up to this many, else only counted
/* the names of single stored values in the restore note, by settings key: a source's fields, the op-amp part's, the top-level ones */
const SRC_FIELD = { wave: 'waveform', f: 'frequency', off: 'offset', duty: 'duty cycle' }, OA_FIELD = { preset: 'part name', aol: 'A', gbw: 'GBW', sr: 'SR', ilim: 'I_lim' };
const SINGLE_NAME = { circ: 'circuit', mode: 'model', speed: 'speed', running: 'Run or Pause', vdiv: 'scope V/div' };
/* DEF-410 migration: the sources v4.0.x opened as DC, with their stored levels, frequency and offset */
const OLD_DC_DEF = { inv: { vs: 0.8 }, ninv: { vs: 3 }, sum: { va: 1, vb: 0.5 }, diff: { va: 1, vb: 1.5 } };   // V, the v4.0.x DC levels
const OLD_DC_F = 1e3, OLD_DC_OFF = 0;                                                                             // Hz, V: those sources' stored f and offset
const SHOWN_TEXT_MAX = 24;             // characters of a received text value quoted in a refusal message
const PLAIN = '\u2063';                // invisible separator: text between two of these is shown as typed (no subscripts)
/* pulse duty cycle (DEF-411): the share of each period at +peak, in %; the rest of the period is at −peak */
const DUTY_MIN = 5, DUTY_MAX = 95, DUTY_STEP = 5, DUTY_DEF = 50;   // %; 50 % is the square wave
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
  duty: [DUTY_MIN, DUTY_MAX, DUTY_STEP],    // %, pulse duty cycle (DEF-411)
};
const PRESET_CUSTOM = 'custom';
const DEF_PART = '741';                // part restored by Reset (and the first part offered)
const WAVES = ['dc', 'sine', 'square', 'tri', 'sawtooth', 'pulse'];
const WAVE_WORDS = { dc: 'DC', sine: 'sine', square: 'square', tri: 'triangle', sawtooth: 'sawtooth', pulse: 'pulse' };   // as the page writes them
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
const NBSP = '\u00a0';                // no-break space: keeps a number with its unit
/* slew rate (V/s in) in V/µs, as datasheets and C20 write it */
const fSR = (v, n) => num(sig(v / V_PER_US, n || SIG_FIGS)) + NBSP + 'V/' + WJ + 'µs';
/* a rate of change in V/µs, V/ms or V/s, whichever gives 0.1 … 1000 */
function fRate(v) { const a = Math.abs(v); if (a < EPS_ZERO) return '0' + NBSP + 'V/' + WJ + 's'; if (a >= RATE_US_MIN) return num(sig(v / V_PER_US, SIG_FIGS)) + NBSP + 'V/' + WJ + 'µs'; if (a >= RATE_MS_MIN) return num(sig(v / V_PER_MS, SIG_FIGS)) + NBSP + 'V/' + WJ + 'ms'; return fmt(v, 'V/' + WJ + 's'); }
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
  inv:  { vcc: 12, RL: 10e3, p: { Rin: 4e3, Rf: 20e3 }, s: { vs: { wave: 'sine', amp: 0.8, f: 1e3, off: 0 } } },
  ninv: { vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 20e3, Rin: 5e3, Rf: 10e3 }, s: { vs: { wave: 'sine', amp: 3, f: 1e3, off: 0 } } },
  buf:  { vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 1e3, off: 0 } } },
  sum:  { vcc: 15, RL: 10e3, p: { Ra: 30e3, Rb: 20e3, Rc: 12e3, Rf: 60e3 },
    s: { va: { wave: 'sine', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'sine', amp: 0.5, f: 1e3, off: 0 }, vc: { wave: 'dc', amp: -0.2, f: 1e3, off: 0 } } },
  diff: { vcc: 15, RL: 10e3, p: { R1: 10e3, R2: 40e3, R3: 10e3, R4: 40e3 },
    s: { va: { wave: 'sine', amp: 1, f: 1e3, off: 0 }, vb: { wave: 'sine', amp: 1.5, f: 1e3, off: 0 } } },
  int:  { vcc: 15, RL: 10e3, p: { Rin: 10e3, C: 100e-9, Rf: 1e6 }, s: { vs: { wave: 'square', amp: 1, f: 1e3, off: 0 } } },
  dif:  { vcc: 15, RL: 10e3, p: { Rs: 1e3, C: 100e-9, Rf: 10e3 }, s: { vs: { wave: 'tri', amp: 1, f: 1e3, off: 0 } } },
  cmp:  { vcc: 15, RL: 10e3, p: {}, s: { vs: { wave: 'sine', amp: 2, f: 1e3, off: 0 }, vr: { wave: 'dc', amp: 0.5, f: 1e3, off: 0 } } },
  sch:  { vcc: 15, RL: 10e3, p: { R1: 20e3, R2: 10e3 }, s: { vs: { wave: 'sine', amp: 8, f: 1e3, off: 0 }, vr: { wave: 'dc', amp: 0, f: 1e3, off: 0 } } },
};
for (const id in DEF) for (const k in DEF[id].s) DEF[id].s[k].duty = DUTY_DEF;   // every source carries a duty cycle, used by the pulse
/* DEF-410: the four C20 circuits open with 1 kHz sines whose peaks are C20's values, so the scope moves; the summing
   amplifier keeps v_c = −0.2 V DC, since a peak has no sign: with v_a and v_b at their peaks, v_o is C20's −2.5 V */
const DEF_NOTE = { inv: ' (C20 slide 2’s values: v_s a 1 kHz sine of peak 0.8 V, 4 kΩ, 20 kΩ, ±12 V)', ninv: ' (C20 slide 4’s values: v_s a 1 kHz sine of peak 3 V, 10 kΩ, 20 kΩ, 5 kΩ, 10 kΩ)',
  sum: ' (C20’s values: v_a and v_b 1 kHz sines of peak 1 V and 0.5 V, v_c = −0.2 V DC)', diff: ' (C20 slide 5’s values: v_a and v_b 1 kHz sines of peak 1 V and 1.5 V, 10 kΩ, 40 kΩ)' };

/* ═══ §3 STATE AND ENGINE ═══ */
const copy = o => JSON.parse(JSON.stringify(o));
const S = { circ: 'inv', mode: 'ideal', oa: Object.assign({ preset: DEF_PART }, PRESETS[DEF_PART]), running: true, speed: 1, vdiv: 'auto', c: copy(DEF) };
let CUR = CIRC.inv;
/* an empty engine state: time t (s), output v_o and capacitor v_C (V), the scope ring (head, count n, sample-clock
   remainder acc, traces buf, sample times tb, flags; per sample, the largest and smallest value of each trace at the
   jumps and corners since the sample before, xmax and xmin (NaN: none), gathered in pmax, pmin while pany), the last sample, the start t0 of this stretch of the run (0, or
   where values held while paused took effect), the start of the window measures tMeas, and the frame-cap state
   (capped, slowF) */
const newSim = () => ({ t: 0, t0: 0, vo: 0, vc: 0, head: 0, n: 0, acc: 0, buf: {}, tb: new Float64Array(SCOPE_SAMPLES), flag: new Uint8Array(SCOPE_SAMPLES),
  last: null, flagNow: FLAG_LIN, tMeas: 0, capped: false, slowF: 1, xmax: {}, xmin: {}, pmax: {}, pmin: {}, pany: false });
let sim = newSim();                    // the run
/* the settings of the present circuit */
const cs = () => S.c[S.circ];
/* output swing: ±V_CC ideal (C20), ±(V_CC − VSAT_HEADROOM) Real */
const vsat = () => (S.mode === 'ideal' ? cs().vcc : cs().vcc - VSAT_HEADROOM);
/* v_o at a rail: |v| ≥ V_sat − EPS_SAT */
const atRail = (v, vs) => Math.abs(v) >= vs - EPS_SAT;
/* source value at time t: DC level, or offset + amplitude × unit waveform. side −1 or +1: the value just before or
   just after t, a phase within SNAP_REL of a jump or corner being taken as on it (the engine ends a step at every
   jump, so each step sees one smooth piece of the source); side 0 or absent: the value at t (display) */
function wave(s, t, side) {
  if (s.wave === 'dc') return s.amp;
  const ft = s.f * t, d = innerBreak(s);
  let ph = ft - Math.floor(ft);
  if (side) {
    const tol = snapTol(ft);
    if (ph < tol || ph > 1 - tol) ph = side < 0 ? 1 : 0;   // at the start of a period: the end of the last one, or the start of this one
    else if (d > 0 && Math.abs(ph - d) < tol) ph = d;
  }
  const high = side < 0 ? ph <= d : ph < d;   // square, pulse: in the +peak part (before d, or up to it from the left)
  const u = s.wave === 'sine' ? Math.sin(TAU * ph) : s.wave === 'square' || s.wave === 'pulse' ? (high ? 1 : -1)
    : s.wave === 'sawtooth' ? SAW_SLOPE * ph - 1 : 1 - TRI_SLOPE * Math.abs(ph - HALF_PERIOD);
  return s.off + s.amp * u;
}
/* the phase tolerance (turns) of SNAP_REL at the phase f·t = ft */
const snapTol = ft => SNAP_REL * Math.max(1, Math.abs(ft));
/* a source's breakpoint inside each period (turns): the flip of a square or pulse, the top corner of a triangle; −1
   when there is none (DC, sine, sawtooth). Square, pulse, sawtooth and triangle also break at the start of each period. */
function innerBreak(s) { return s.wave === 'square' || s.wave === 'tri' ? HALF_PERIOD : s.wave === 'pulse' ? s.duty / PERCENT : -1; }
/* the source breaks at the start of each period (a jump or a corner) */
const breaksAtStart = s => s.wave === 'square' || s.wave === 'tri' || s.wave === 'pulse' || s.wave === 'sawtooth';
/* the first breakpoint of source s after t (more than its tolerance after t), s */
function nextBreak(s, t) {
  const ft = s.f * t, n = Math.floor(ft), ph = ft - n, tol = snapTol(ft), d = innerBreak(s);
  const q = d > ph + tol ? d : 1 > ph + tol ? 1 : d > 0 ? 1 + d : 2;   // phase of that breakpoint, counted from the start of this period
  return (n + q) / s.f;
}
/* all source values at t (side as in wave; with a list J, only the sources in J take the side, the others side 0) */
function inputs(t, side, J) { const x = {}, c = cs(); for (const k of CUR.srcs) { const s = c.s[k]; x[k] = wave(s, t, J && !J.includes(s) ? 0 : side); } return x; }
/* scope window: CYCLES periods of the slowest AC source, or 2 ms when all are DC */
function windowT() {
  let fmin = Infinity; const c = cs();
  for (const k of CUR.srcs) if (c.s[k].wave !== 'dc') fmin = Math.min(fmin, c.s[k].f);
  return isFinite(fmin) ? CYCLES / fmin : DC_WINDOW_T;
}
/* capacitor step with the input varying linearly over the step: v_C' = c0 + c1·v_o'. Exact for a constant or a ramp,
   so for a square, pulse, sawtooth or triangle source (a step never spans one of their jumps or corners: jumpSteps) */
function capStep(capS, capE, vc, dt) {
  const x = dt / capE.tau, ph1 = -Math.expm1(-x), ph2 = x < SERIES_X ? x / 2 : 1 - ph1 / x;
  return { c0: vc + ph1 * (capS.u0 - vc) + ph2 * (capE.u0 - capS.u0), c1: ph1 * capE.u1 };
}
/* total current out of the op-amp output for a candidate v_o (affine in v_o) */
function outCurrent(p, x, vo, vc) { return CUR.post(p, x, vo, vc).i.io; }
/* one step from ta to tb: inputs just after ta and just before tb (for the sources in J; the others at ta and tb),
   ideal or one-pole Real op-amp, capacitor state */
function step(p, ta, tb, J) {
  const dt = tb - ta, x0 = inputs(ta, 1, J), x1 = inputs(tb, -1, J), vs = vsat(), vc = sim.vc;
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
  sim.vo = vo; sim.t = tb; sim.flagNow = flag;
}
/* one engine step of dt, ended early at each jump or corner of the sources in J (jumpy): each part sees one smooth
   piece of every source, so a jump never becomes a ramp and no error builds up (TEST-OA410-001); at each such
   instant the values just before and just after it go into the window extremes (atBreak) */
function jumpSteps(p, dt, J) {
  const t1 = sim.t + dt;
  for (;;) {
    let tb = t1, brk = false;
    for (const s of J) {
      const c = nextBreak(s, sim.t);
      if (c <= t1 + snapTol(s.f * t1) / s.f) { brk = true; tb = Math.min(tb, c >= t1 - snapTol(s.f * t1) / s.f ? t1 : c); }   // a breakpoint within tolerance of t1 is at t1
    }
    step(p, sim.t, tb, J);
    if (brk) atBreak(p, J);
    if (tb === t1) return;
  }
}
/* the sources whose jumps and corners the engine steps to: square, pulse, sawtooth and triangle with at most one
   period per step (a faster one is already named as too fast for the window, and its extremes marked not exact) */
function jumpy(dt) { const c = cs(), J = []; for (const k of CUR.srcs) { const s = c.s[k]; if (breaksAtStart(s) && s.f * dt <= 1) J.push(s); } return J; }
/* at a jump or corner (sim.t): the state just before it (the step that ended there) and just after it (sources
   after the jump, v_o as the model has it at that instant: instantVo) go into the extremes of the next sample;
   v_o is then the model's value for the sources at sim.t as wave() gives them there (side 0), so a sample taken at
   this instant shows sources and v_o that belong together (postNow) */
function atBreak(p, J) {
  const t = sim.t, vol = sim.vo, xr = inputs(t, 1, J);
  foldExtremes(p, inputs(t, -1, J), vol); foldExtremes(p, xr, instantVo(p, xr, sim.vc, vol));
  sim.vo = instantVo(p, inputs(t), sim.vc, vol);
}
/* fold the node values for sources x and output vo (capacitor at sim.vc) into the extremes waiting for the next sample */
function foldExtremes(p, x, vo) {
  const P = CUR.post(p, x, vo, sim.vc), n = P.n;
  if (!sim.pany) { for (const k in sim.buf) { sim.pmax[k] = -Infinity; sim.pmin[k] = Infinity; } sim.pany = true; }
  for (const k in sim.buf) {
    const v = k === 'vd' ? n.vp - n.vn : n[k] == null ? 0 : n[k];
    if (v > sim.pmax[k]) sim.pmax[k] = v; if (v < sim.pmin[k]) sim.pmin[k] = v;
  }
}
/* node voltages and currents of the present state */
function postNow() { CUR.RL = cs().RL; const p = cs().p, x = inputs(sim.t); return Object.assign({ x }, CUR.post(p, x, sim.vo, sim.vc)); }
/* store one scope sample */
function record() {
  const P = postNow();
  P.vo = sim.vo; P.vc = sim.vc; P.t = sim.t; P.flag = sim.flagNow;   // the state this sample (and every displayed value) comes from
  P.n.vd = P.n.vp - P.n.vn;
  sim.last = P;
  for (const k in sim.buf) {
    sim.buf[k][sim.head] = P.n[k] == null ? 0 : P.n[k];
    sim.xmax[k][sim.head] = sim.pany ? sim.pmax[k] : NaN; sim.xmin[k][sim.head] = sim.pany ? sim.pmin[k] : NaN;   // jumps and corners since the last sample
  }
  sim.pany = false;
  sim.tb[sim.head] = sim.t;
  sim.flag[sim.head] = sim.flagNow;
  sim.head = (sim.head + 1) % SCOPE_SAMPLES;
  sim.n = Math.min(sim.n + 1, SCOPE_SAMPLES);
}
/* the step size for the present circuit and model: half a sample interval, at most 1/(20π·GBW) in Real mode and
   τ/20 with a capacitor, and, where the output depends on its past, at most 1/SRC_STEPS_PER_PERIOD of the fastest
   source's period but never below the per-window cap (stepBound) */
function stepSize() { return stepBound().dt; }
/* the engine step and, in words, the bound that sets it: { dt, why } */
function stepBound() {
  const Tw = windowT(), p = cs().p, fx = fastestSrc();
  const b = [[Tw / SCOPE_SAMPLES / 2, 'half a scope sample interval']];
  if (fx.f && historyDep()) {
    const fine = 1 / (fx.f * SRC_STEPS_PER_PERIOD), cap = Tw / MAX_SRC_STEPS_PER_WINDOW;
    b.push(fine >= cap ? [fine, '1/' + SRC_STEPS_PER_PERIOD + ' of ' + fx.name + '’s period'] : [cap, 'the cap of ' + MAX_SRC_STEPS_PER_WINDOW / MILLION + ' million steps per window']);
  }
  if (S.mode === 'real') b.push([1 / (REAL_DT_DIV * S.oa.gbw), 'the Real op-amp’s GBW = ' + fHz(S.oa.gbw)]);
  if (CUR.cap) {
    const x = inputs(sim.t), tau = Math.min(CUR.lin(p, x, 0).cap.tau, CUR.capIdeal(p, x).tau);
    b.push([tau / CAP_DT_DIV, 'the time constant ' + (S.circ === 'int' ? '(R_in‖R_f)C' : 'R_{s}C') + ' = ' + fs(tau) + ' (a step of τ/' + CAP_DT_DIV + ')']);
  }
  let m = b[0]; for (const q of b) if (q[0] < m[0]) m = q;
  return { dt: m[0], why: m[1] };
}
/* the fastest AC source: { name, f } (f = 0 when every source is DC) */
function fastestSrc() {
  const c = cs(); let out = { name: '', f: 0 };
  for (const k of CUR.srcs) if (c.s[k].wave !== 'dc' && c.s[k].f > out.f) out = { name: TRACE_NAME[k], f: c.s[k].f };
  return out;
}
/* the output depends on its past (the Real model's v_o, a capacitor's v_C, the Schmitt trigger's rail); elsewhere
   the ideal output is worked out at each instant from the sources, whatever the step */
const historyDep = () => S.mode === 'real' || !!CUR.cap || CUR.kind === 'pos';
/* the cap stops the step from resolving the fastest source (and no other bound does it instead): results can be wrong */
function stepTooLong() {
  const f = fastestSrc().f;
  return !!f && historyDep() && stepSize() * f * SRC_STEPS_PER_PERIOD > 1 + REL_TOL;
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
  const J = jumpy(dt);
  for (let k = 0; k < n; k++) {
    jumpSteps(p, dt, J);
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
  const x = inputs(t), vs = vsat(), vo = instantVo(p, x, vc, voPrev);
  let flag = FLAG_LIN;
  if (S.mode === 'real') {
    const L = CUR.lin(p, x, vc), a = L.vp0 - L.vm0, beta = L.dvm - L.dvp, A = S.oa.aol, wp = TAU * S.oa.gbw / A;   // dominant pole ω_p, rad/s
    if (Math.abs(wp * (A * (a - beta * vo) - vo)) > S.oa.sr) flag |= FLAG_SLEW;
    if (Math.abs(outCurrent(p, x, vo, vc)) > S.oa.ilim) flag |= FLAG_OVER | FLAG_SLEW;
  }
  sim.vo = vo;
  if (atRail(vo, vs)) flag |= FLAG_SAT;
  sim.flagNow = flag;
}
/* v_o at an instant, solved without a time step (as solveAt), for sources x, capacitor vc, output last at voPrev */
function instantVo(p, x, vc, voPrev) {
  const vs = vsat(), L = CUR.lin(p, x, vc), a = L.vp0 - L.vm0, beta = L.dvm - L.dvp;
  if (S.mode === 'real') return clamp(voPrev, -vs, vs);   // the Real output cannot jump
  if (beta > EPS_BETA) return clamp(a / beta, -vs, vs);
  const d = a - beta * voPrev; return d > 0 ? vs : d < 0 ? -vs : voPrev;   // no negative feedback: the sign of v_p − v_n, voPrev on a tie
}
/* an empty trace buffer for every source and node the scope can show */
function traceBufs() { const b = {}; for (const k of new Set(CUR.srcs.concat(['vn', 'vp', 'vo', 'vd']))) b[k] = new Float32Array(SCOPE_SAMPLES); return b; }
/* clear time, output, capacitor and scope; start from the network's own state at t = 0 (a new run: the control
   note, which described the old run, ends, and with it any value held while paused: see HELD) */
function resetSim() {
  endNote();
  sim = newSim(); sim.buf = traceBufs(); sim.xmax = traceBufs(); sim.xmin = traceBufs();
  CUR.RL = cs().RL;
  sim.tMeas = settleTime();
  solveAt(cs().p, 0, 0, 0);
  record();
  numsDirty = true; drawDirty = true;
}
/* ── a value changed while paused (ruling 2026-12-29: no paused recalculation) ──
   It is held, not applied: the run shown (schematic values, readouts, boxes, scope, model line) keeps the values it
   was computed with, so nothing on screen claims a result that was not computed. The slider shows the held value
   in warning colour and the control note and the two marks by the readouts name it (heldNote). Run applies every
   held value and the run goes on from where it paused, its window measures restarting at that moment; a change that
   restarts the run (frequency, C, op-amp values, waveform, circuit, model, part) applies them first; Reset, an
   experiment load and an import drop them (endNote). */
const HELD = new Map();                // slider id → slider, for values changed while paused and not yet applied
/* apply the held values to the state (Run, or a change that restarts the run); true if there were any */
function applyHeld() {
  if (!HELD.size) return false;
  const held = [...HELD.values()]; HELD.clear();
  for (const inp of held) {
    readCtl(inp); showCtl(inp);
    const [o, k] = target(inp.dataset.path);
    heldApplied.push(ctlName(inp) + ' = ' + FMTS[inp.dataset.kind](o[k]));
  }
  heldFrom = CUR.name;
  return true;
}
const heldApplied = [];   // the values held while paused that a restarting change has just applied, as 'name = value' (commit says so)
let heldFrom = '';        // the circuit those values belonged to
let appliedNote = '';     // the note saying so: kept through later changes until Run, Reset, a load or another note

/* ═══ §4 MEASUREMENTS ═══ */
let M = {};
/* max / min of each trace (its samples and the values at the sources' jumps and corners between them), average load
   power, limit fractions and the v_s–v_o correlation, over the samples in the window recorded after the start-up (sim.tMeas) */
function measure() {
  const out = { max: {}, min: {}, sat: 0, slew: 0, ilim: 0, over: 0, pLavg: 0, n: 0, settling: false, corr: 0 }, RL = cs().RL, k0 = CUR.srcs[0];
  for (const k in sim.buf) { out.max[k] = -Infinity; out.min[k] = Infinity; }
  let ps = 0, sx = 0, sy = 0, sxy = 0;
  eachSample(j => {
    if (sim.tb[j] < sim.tMeas) return;
    out.n++;
    for (const k in sim.buf) {
      const v = sim.buf[k][j], hi = sim.xmax[k][j], lo = sim.xmin[k][j];   // the sample, and the jumps and corners before it (NaN compares false)
      if (v > out.max[k]) out.max[k] = v; if (v < out.min[k]) out.min[k] = v;
      if (hi > out.max[k]) out.max[k] = hi; if (lo < out.min[k]) out.min[k] = lo;
    }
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
  if (str.indexOf(PLAIN) >= 0) {   // runs between PLAIN marks are text as received (a file name, a value quoted in a refusal): no subscripts
    str.split(PLAIN).forEach((t, k) => { if (k % 2) { if (t) parent.appendChild(svg ? document.createElementNS(NS, 'tspan') : document.createTextNode('')).textContent = t; } else appendSubText(parent, t, svg); });
    return;
  }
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
const EQ_HEAD = { mark: 'head' }, EQ_ITEM = { mark: 'item' };   // first part of an equation line: a group heading or an item under it (power lines)
/* v, or 0 when |v| is below the display floor z */
const zf = (v, z) => (Math.abs(v) < z ? 0 : v);
/* the power lines (PED-05): two groups, "Delivered to the circuit" and "Absorbed from the circuit", every figure
   positive. A source (or the op-amp output) whose delivered power v·i comes out negative acts as a passive element:
   it is listed in the absorbed group with −v·i; a capacitor giving back stored energy is listed in the delivered group.
   Quantity names: pd_<name> in the delivered group, pa_<name> in the absorbed group; the computed values are unchanged. */
function powerLines(P, eq, Wp) {
  const c = cs(), n = P.n, i = P.i, pw = CUR.pw(c.p, n, i), po = n.vo * i.io, pL = n.vo * n.vo / c.RL;
  const dl = [], al = [];   // the two groups' lines
  let del = 0, ab = 0;
  /* the formula of the opposite sign: −(v i) written as −v i, and −(−V i) as V i */
  const negF = f => (f.charAt(0) === '−' ? f.slice(1) : '−' + f);
  /* a source-like entry: delivered when v ≥ 0, else absorbed with −v; why says what absorbing means for it */
  const source = (nm, v, f, q, why) => {
    if (f.charAt(0) === '0') { dl.push([nm + ': ', Wp('pd_' + q, 0), f.slice(1)]); return; }
    if (zf(v, Z.p) < 0) { ab -= v; al.push([nm + ' (' + why + '): ' + negF(f) + ' = ', Wp('pa_' + q, -v)]); }
    else { del += v; dl.push([nm + ': ' + f + ' = ', Wp('pd_' + q, v)]); }
  };
  for (const [nm, v, f] of pw.src) source(nm, v, f, nm, 'the analysis shows it absorbing power');
  source('the op-amp output', po, 'v_o i_o', 'o', 'absorbing: power flows into the output pin and out through the supply pins');
  for (const [nm, v, f] of pw.abs) {
    if (nm === 'C' && zf(v, Z.p) < 0) { del -= v; dl.push(['C (giving back stored energy): ' + negF(f) + ' = ', Wp('pd_C', -v)]); }
    else { ab += v; al.push([nm + ': ' + f + ' = ', Wp('pa_' + nm, v)]); }
  }
  ab += pL; al.push(['R_L: v_o²/R_L = ', Wp('pa_R_L', pL)]);
  eq.push([EQ_HEAD, 'Delivered to the circuit:']); for (const l of dl) eq.push([EQ_ITEM].concat(l));
  eq.push([EQ_HEAD, 'Absorbed from the circuit:']); for (const l of al) eq.push([EQ_ITEM].concat(l));
  eq.push(['total delivered = total absorbed: ', Wp('pdel', del), ' = ', Wp('pabs', ab)]);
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
  markReadouts(svgRoot);
  svgRoot.querySelectorAll('.ro').forEach((e, k) => renderLine(e, ro[k] || [], true));
  const st = status(), why = gainNote(), g = measuredGain();
  const stParts = [statusPart(st)];
  if (why) stParts.push(' · ', val('gnote', why + ': measured gain ' + fG(g) + ', ideal ' + fG(CUR.gain(p)), 'w'));
  const wd = winDep(st);
  if (wd) stParts.push(' · ', val('stfast', wd, 'w'));
  renderLine($('stline'), stParts, false);
  const key = st[0].split(/[\d−]/)[0] + '|' + why;   // the state without its changing numbers
  if (key !== lastStateKey) { lastStateKey = key; $('stlive').textContent = $('stline').textContent.replace(/\u200b/g, ''); }
  $('stline').classList.toggle('warn', st[1] === 'warn' || !!why);
  $('stline').classList.toggle('info', st[1] === 'info' && !why);
  const host = $('liveeq');
  clearChildren(host);
  for (const l of eq) {   // a group heading or a group item (power lines) gets its class; the marker is not shown
    const d = host.appendChild(document.createElement('div')), marked = l[0] === EQ_HEAD || l[0] === EQ_ITEM;
    if (l[0] === EQ_HEAD) d.className = 'eqhead'; else if (l[0] === EQ_ITEM) d.className = 'eqitem';
    renderLine(d, marked ? l.slice(1) : l, false);
  }
  host.classList.toggle('clip', st[1] === 'warn');
  renderBoxes(st, why, g);
}
/* when a source is undersampled and the status rests on the window's samples (a percentage of the window, or
   "linear", which says no limit acted in the window): words naming what is shown and why it is not exact; else '' */
function winDep(st) {
  if (!fastSources().length) return '';
  if (/% of the window/.test(st[0])) return 'this percentage comes from too few samples: not exact (see the scope)';
  if (st[1] === 'ok') return '“linear” is judged from too few samples: v_o may reach a limit between them (see the scope)';
  return '';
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
  const lead = sim.tMeas - sim.t0, what = sim.t0 > 0 ? 'the values held while paused took effect' : 'the start-up';   // time left out of the measures, and after what
  const after = lead > 0 ? (M.settling ? 'still settling: the first ' + fs(lead) + ' after ' + what + ' are left out' : 'after ' + what + ' (first ' + fs(lead) + ' left out)')
    : sim.t0 > 0 ? 'max to min since the values held while paused took effect' : 'max to min';
  const fast = fastSources(), coarse = fast.length ? 'from ' + SCOPE_SAMPLES + ' samples, too few for ' + fast.map(x => x.name).join(' and ') + ': not exact (see above the scope)' : '';
  const srcFast = fast.some(x => x.k === srcK), vk = srcFast ? 'w' : 'v', ok = fast.length ? 'w' : 'v';   // classes: warning colour for values from too few samples
  set('bx-vs', [val('smax', zv(M.max[srcK]), vk), ' to ', val('smin', zv(M.min[srcK]), vk)]);
  setSub('bxl-vs', TRACE_NAME[srcK] + ' range in the window');
  noteIn('bxs-vs', srcFast ? coarse : after, srcFast);
  set('bx-vo', [val('vomax', zv(M.max.vo), ok), ' to ', val('vomin', zv(M.min.vo), ok)]);
  const pp = M.max.vo - M.min.vo, noRail = !atRail(M.max.vo, vs) && !atRail(M.min.vo, vs);
  if (coarse) noteIn('bxs-vo', coarse, true);
  else if (CUR.kind !== 'neg' && S.mode === 'real' && noRail && !M.settling && pp > EPS_SAT)
    renderLine($('bxs-vo'), [val('swing', 'swing ' + zv(pp) + ' peak to peak; it never reaches a rail, so its level is left over from where v_o started', 'w')], false);
  else noteIn('bxs-vo', 'rails ±' + fRail(vs) + (S.mode === 'ideal' ? ' (ideal: ±V_CC)' : ' (Real: ±(' + VSAT_TXT + '))'), false);
  const gb = $('bx-g').closest('.bx'); gb.hidden = CUR.kind !== 'neg';
  if (CUR.gain && CUR.srcs.length === 1) {
    const G = CUR.gain(p);
    set('bx-g', ['ideal ', val('gainb', fG(G)), ' · measured ', val('gmeasb', g == null ? '—' : fG(g), why ? 'w' : '')]);
    if (why) renderLine($('bxs-g'), [val('gnoteb', why + ': measured ' + fG(g) + ' ≠ ideal ' + fG(G), 'w')], false);
    else setSub('bxs-g', 'ideal: ' + CUR.gainName + (g == null ? '; measured needs v_s ≠ 0' : '; measured: v_o/v_s ' + (c.s[srcK].wave === 'dc' ? 'now' : 'peak to peak')));
  } else { set('bx-g', ['—']); setSub('bxs-g', 'no single gain: ' + (CUR.cap ? 'v_o depends on the rate of change' : 'one gain per input')); }
  if (S.mode === 'real' && CUR.kind === 'neg' && !CUR.cap) {
    const b = CUR.beta(p);
    const edgy = CUR.srcs.map(k => cs().s[k].wave).find(w => w !== 'sine' && w !== 'dc');   // f−3dB is a sine-wave figure (DEF-411)
    set('bx-fc', [val('fc', fHz(fc3(b)))]); setSub('bxs-fc', '(1 + Aβ)·GBW/A, β = ' + num(sig(b, SIG_FIGS)) + ', noise gain 1/β = ' + num(sig(1 / b, SIG_FIGS)) +
      (edgy ? '; a figure for sine waves: the ' + WAVE_WORDS[edgy] + '’s harmonics above it are cut down' : ''));
  } else {
    set('bx-fc', ['—']);
    setSub('bxs-fc', S.mode === 'ideal' ? 'ideal op-amp: no limit' : CUR.kind === 'neg' ? 'not a flat-gain circuit' : CUR.kind === 'pos' ? 'positive feedback: switches between the rails' : 'no feedback (open loop)');
  }
  set('bx-pl', [val('pLavg', fW(zf(M.pLavg, Z.p)), fast.length ? 'w' : 'p')]);
  noteIn('bxs-pl', coarse || 'v_o²/R_L over the window', !!coarse);
  const wd = winDep(st);
  set('bx-st', [wd ? val('status', st[0], 'w') : statusPart(st)]);   // resting on too few samples: warning colour, not green
  noteIn('bxs-st', wd ? 'now; ' + (st[1] === 'ok' ? '“linear”' : 'the percentage') + ' ' + coarse : 'now', !!wd);
  renderAlias(fast);
}
/* sources too fast for the scope's 1200 samples of this window (the window follows the slowest source): each with
   its key, name, frequency and samples per period */
function fastSources() {
  const c = cs(), Ts = windowT() / SCOPE_SAMPLES, out = [];
  for (const k of CUR.srcs) {
    const s = c.s[k], spp = 1 / (s.f * Ts);
    if (s.wave !== 'dc' && spp < MIN_SAMPLES_PER_PERIOD * (1 - REL_TOL)) out.push({ k, name: TRACE_NAME[k], f: s.f, spp });   // tolerant: a ratio of exactly 4 gives 100
  }
  return out;
}
let lastAlias = null;
/* a number of steps in words: '24 million', '1200' */
const stepsWords = n => n >= MILLION ? num(sig(n / MILLION, SIG_FIGS)) + ' million' : String(Math.round(n));
/* the warnings above the scope and under the status line: a lead sentence (what is wrong, what to do), then a short
   list of details; a source too fast for the window's samples, and the engine step longer than 1/SRC_STEPS_PER_PERIOD
   of the fastest source's period where the output depends on its past (rewritten only when they change) */
function renderAlias(fast) {
  const Tw = windowT(), fx = fastestSrc(), capped = stepTooLong(), factor = Math.floor(SCOPE_SAMPLES / CYCLES / MIN_SAMPLES_PER_PERIOD);
  const aliased = fast.filter(x => x.spp <= ALIAS_SAMPLES * (1 + REL_TOL)), names = l => l.map(x => x.name + ' (' + fHz(x.f) + ')').join(' and ');
  const bring = ' Bring the frequencies within a factor of ' + factor + ' of each other to see every source.';
  let lead = '';
  if (capped) lead = 'Not reliable: ' + fx.name + ' (' + fHz(fx.f) + ') is too fast for the engine on this ' + fs(Tw) + ' window, so v_o, the readouts, the status and the boxes can be wrong. Bring the frequencies closer together.';
  else if (aliased.length) lead = 'The scope cannot draw ' + names(aliased) + ' on this ' + fs(Tw) + ' window: what shows may be a false wave, or nothing.' + bring;
  else if (fast.length) lead = names(fast) + (fast.length > 1 ? ' are' : ' is') + ' drawn coarsely on this ' + fs(Tw) + ' window.' + bring;
  const items = [];
  if (capped) {
    const b = stepBound();
    items.push('The engine step here is ' + fs(b.dt) + ' (about ' + stepsWords(Tw / b.dt) + ' steps per window), set by ' + b.why + '. Following ' + fx.name + ' needs ' + fs(1 / (fx.f * SRC_STEPS_PER_PERIOD)) +
      ' (1/' + SRC_STEPS_PER_PERIOD + ' of its period), and this circuit’s output depends on its past, so a peak or threshold crossing can be missed.');
  }
  for (const x of fast) items.push(x.name + ' has ' + (x.spp <= ALIAS_SAMPLES * (1 + REL_TOL) ? (x.spp < ALIAS_SAMPLES * (1 - REL_TOL) ? 'fewer than ' : '') + ALIAS_SAMPLES + ' samples per period: the scope cannot draw it (aliasing).'
    : 'only ' + Math.floor(x.spp * (1 + REL_TOL)) + ' samples per period: its shape is coarse.'));
  if (fast.length) items.push('The window spans ' + CYCLES + ' periods of the slowest source and keeps ' + SCOPE_SAMPLES + ' samples. The window boxes come from those samples, so they are not exact (warning colour).' +
    (capped ? '' : ' The schematic readouts are the state at the latest sample, not read from the drawn trace.'));
  const key = lead + '|' + items.join('|');
  if (key === lastAlias) return;
  lastAlias = key;
  const host = $('alias'); clearChildren(host); host.hidden = !lead;
  if (lead) {
    appendSubText(host.appendChild(document.createElement('p')), lead, false);
    const ul = host.appendChild(document.createElement('ul'));
    for (const t of items) appendSubText(ul.appendChild(document.createElement('li')), t, false);
  }
  noteIn('steplab', capped ? 'Not reliable: ' + fx.name + ' is too fast for the engine step on this window (see the warning above the scope).' : '', true); $('steplab').hidden = !capped;
}
/* mark the schematic readouts when the engine step cannot follow the fastest source (warning colour and words) */
function markReadouts(svgRoot) {
  const bad = stepTooLong();
  document.querySelectorAll('svg.sch').forEach(e => e.classList.toggle('unrel', bad && e === svgRoot));
  const head = svgRoot.querySelector('.rohead'), txt = bad ? 'readouts (now): not reliable' : 'readouts (now)';
  if (head.textContent !== txt) head.textContent = txt;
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
const TRACE_DASH = { vn: [5, 4], vd: [2, 3], vr: [12, 5] };   // px: v_n dashed, v_p − v_n dotted, V_ref long dashes (V_ref and v_p differ by more than hue)
const TRACE_NAME = { vs: 'v_s', va: 'v_a', vb: 'v_b', vc: 'v_c', vr: 'V_ref', vo: 'v_o', vn: 'v_n', vp: 'v_p', vd: 'v_p − v_n' };
/* per-frame constants, cached: theme colours (refreshed on a theme change), canvas sizes (on a resize),
   and values memoised on their inputs (tick labels, the model transfer curve, the trace list, the legend) */
const COL = {};
const COL_VARS = ['--bg', '--ink', '--ink2', '--grid', '--c-out', '--c-vo', '--c-blue', '--tr2', '--tr3', '--tr4'];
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
  g.strokeStyle = COL['--grid']; g.lineWidth = 1; g.beginPath();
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
  /* a label on a background plate (left edge at x, or right edge at x), so no grid line or trace crosses its text
     (VIS-OA46-002): the rail labels, the off-scale rail note and the scale label */
  const plated = (str, x, yTop, colour, right) => {
    g.font = FONT_RAIL; const tw = g.measureText(str).width, pad = SC.LABPAD, x0 = right ? x - tw : x;
    g.fillStyle = COL['--bg']; g.fillRect(x0 - pad, yTop - pad, tw + 2 * pad, FONT_PX + 2 * pad);
    g.fillStyle = colour; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(str, x0, yTop);
  };
  if (vs <= Y) { plated('rail +' + fRail(vs), L + SC.LABX, Yp(vs, Y) - FONT_PX - SC.LABGAP, out); plated('rail −' + fRail(vs), L + SC.LABX, Yp(-vs, Y) + SC.LABGAP, out); }
  else plated('rails ±' + fRail(vs) + ': off this scale', L + SC.LABX, T + SC.INSET, out);
  plated(tk.scale, L + pw - SC.INSET, T + SC.INSET, ink, true);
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
  for (const k of tr) chip(k, TRACE_NAME[k] + (k === 'vn' ? ' (dashed)' : k === 'vr' ? ' (long dashes)' : ''));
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
const fPct = v => String(v) + '\u2009%';   // a duty cycle, e.g. 50 %
const FMTS = { R: fR, C: fC, F: fHz, A: fAol, GBW: fHz, SR: fSR, ILIM: fA, V: fV, VCC: v => '±' + fRail(v), D: fPct };
/* the value a control edits, as [object, key] for the present circuit */
function target(path) {
  const [scope, a, b] = path.split('.'), c = cs();
  if (scope === 'p') return [c.p, a];
  if (scope === 's') return [c.s[a], b];
  if (scope === 'c') return [c, a];
  if (scope === 'oa') return [S.oa, a];
  return [null, null];
}
/* write value v into a control's output element and aria-valuetext; a held value (changed while paused, see HELD)
   in warning colour and said as such */
function showOut(inp, v, held) {
  const s = FMTS[inp.dataset.kind](v), out = $(inp.id + '-o');
  if (out) { out.textContent = s; out.classList.toggle('q-w', held); }
  inp.classList.toggle('held', held);
  inp.setAttribute('aria-valuetext', s.replace('−', 'minus ') + (held ? ', applies when you press Run' : ''));
}
/* show a control at its value in force */
function showCtl(inp) {
  const [o, k] = target(inp.dataset.path); if (!o || o[k] == null) return;
  const kind = inp.dataset.kind, v = o[k];
  if (LISTS[kind]) inp.value = nearest(LISTS[kind], v); else inp.value = v;
  showOut(inp, v, false);
}
/* the value a control is set to (V-steps rounded to the V_STEP grid), without applying it */
function ctlValue(inp) {
  const kind = inp.dataset.kind;
  if (LISTS[kind]) return LISTS[kind][+inp.value];
  if (kind === 'V') return +(Math.round(+inp.value / V_STEP) * V_STEP).toFixed(V_STEP_DECIMALS);
  return +inp.value;
}
/* read a control into the state */
function readCtl(inp) {
  const [o, k] = target(inp.dataset.path); if (!o) return;
  o[k] = ctlValue(inp);
  if (inp.dataset.path.startsWith('oa.')) { S.oa.preset = PRESET_CUSTOM; $('preset').value = PRESET_CUSTOM; }
}
/* the Part list: a named part sets its values and restarts the run; "custom" keeps the values in force, so nothing the
   run uses changes and it does not restart (TEST-OA46-004): the part is then named custom and the note says why */
function onPreset() {
  const v = $('preset').value;
  if (PRESETS[v]) { Object.assign(S.oa, PRESETS[v], { preset: v }); commit(true, true); return; }
  const was = S.oa.preset; S.oa.preset = PRESET_CUSTOM;
  if (was !== PRESET_CUSTOM && !HELD.size) ctlNote('Part set to custom: the op-amp values stay those of the ' + was + ' until you change them with the sliders; the run did not restart, because nothing it uses changed.');
  renderModel(); save();
}
/* a control's quantity in words (subscript notation), from its path */
function ctlName(inp) {
  const p = inp.dataset.path.split('.');
  if (p[0] === 'p') return PNAME[p[1]];
  if (p[0] === 's') return TRACE_NAME[p[1]] + (p[2] === 'off' ? ' offset' : p[2] === 'duty' ? ' duty cycle' : cs().s[p[1]].wave === 'dc' ? ' level' : ' peak');
  return p[1] === 'RL' ? 'R_L' : 'V_CC';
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
   part, experiment load, import, restore), when Run resumes the run, and when a value changes while running. A
   value changed while paused writes the held-value note (heldNote) and its two marks by the readouts; endNote ends
   them with the held values. A message about a new run is written after the reset that starts it. The note that a
   restart applied held values (appliedNote) outlives those endings: it is written again after them, and ends only
   with Run, Reset, a load or import, or another note written here (the held-value note covers it while a value is
   held, and it shows again if that value is moved back). */
function ctlNote(msg, warn) { if (msg && msg !== appliedNote) appliedNote = ''; noteIn('ctlnote', msg, warn); }
/* end the control note, the held-value marks and any value still held */
function endNote() {
  HELD.clear(); ctlNote('');
  for (const id of HELD_MARKS) $(id).hidden = true;
}
const HELD_MARKS = ['heldlab', 'heldbox'];   // the marks by the schematic readouts and by the window boxes
/* the held-value note and marks: what is held, and that everything shown is the run before the change */
function heldNote() {
  if (!HELD.size) { endNote(); if (appliedNote) ctlNote(appliedNote, true); return; }
  const now = [], next = [];
  for (const inp of HELD.values()) {
    const [o, k] = target(inp.dataset.path), nm = ctlName(inp), f = FMTS[inp.dataset.kind];
    now.push(nm + ' = ' + f(o[k])); next.push(nm + ' = ' + f(ctlValue(inp)));
  }
  const one = HELD.size === 1;
  noteIn('ctlnote', 'Paused: ' + next.join(', ') + (one ? ' applies' : ' apply') + ' when you press Run; the run then goes on from where it paused. Until then the schematic, readouts, boxes and scope show the run before the change, with ' + now.join(', ') + '.', true);
  for (const id of HELD_MARKS) { noteIn(id, 'Shown: the run before the change (' + now.join(', ') + '). ' + next.join(', ') + ' from Run.', true); $(id).hidden = false; }
}
/* the Run / Pause labels say what a press does (no aria-pressed) */
function showRun() { for (const id of ['runbtn', 'runbtn2']) $(id).textContent = S.running ? '❚❚ Pause' : '▶ Run'; }
/* show the controls that belong to the present circuit and model */
function syncControls() {
  document.querySelectorAll('[data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(S.circ); });
  document.querySelectorAll('[data-wave]').forEach(e => {
    const s = cs().s[e.dataset.src]; if (!s) return;
    const tags = s.wave === 'dc' ? ['dc'] : s.wave === 'pulse' ? ['ac', 'pulse'] : ['ac'];   // the duty slider shows for a pulse only
    e.hidden = !e.dataset.wave.split(' ').some(t => tags.includes(t));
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
/* one action's consequences, once each: reset the run (applying any value held while paused first), sync the
   controls (or only the model line), mark the numbers and plots for redraw, save; the control note ends (resetSim
   ends it on a reset) */
function commit(reset, sync) {
  if (reset) { applyHeld(); resetSim(); } else endNote();
  if (sync) syncControls(); else renderModel();
  numsDirty = true; drawDirty = true;
  save();
  const n = heldApplied.length, other = heldFrom !== CUR.name;
  if (n) appliedNote = 'The ' + (n === 1 ? 'value' : 'values') + ' held while paused' + (other ? ' on the ' + heldFrom : '') + ' ' + (n === 1 ? 'was' : 'were') + ' applied when the run restarted' +
    (other ? ', before the switch to the ' + CUR.name : '') + ': ' + heldApplied.join(', ') + '.';
  heldApplied.length = 0;
  if (reset && appliedNote) ctlNote(appliedNote, true);   // after the reset, which ends the old note; kept until Run, Reset, a load or another note
  return n > 0;
}
/* switch circuit */
function setCircuit(id) { applyHeld(); S.circ = id; CUR = CIRC[id]; commit(true, true); }
/* run / pause (both buttons); Run applies the values held while paused: the run goes on from where it paused (the
   state there solved again with the new values, as at a start: v_o holds in Real mode, the network sets it in ideal
   mode), the window measures restart at that moment (after a settling time), and the model line shows the values */
function toggleRun() {
  S.running = !S.running; showRun();
  if (S.running) {
    appliedNote = '';                   // Run ends the note about values applied by a restart
    if (applyHeld()) {                  // the state now, solved again with the values in force, is the first sample of the new stretch
      heldApplied.length = 0;           // Run resumes: the held-value note already said what Run applies
      if (sim.last.t === sim.t) { sim.head = (sim.head - 1 + SCOPE_SAMPLES) % SCOPE_SAMPLES; sim.n--; }   // a sample at this very moment is replaced
      CUR.RL = cs().RL; solveAt(cs().p, sim.t, sim.vc, sim.vo); record(); sim.acc = 0;
      sim.t0 = sim.t; sim.tMeas = sim.t + settleTime(); renderModel();
    }
    endNote();
  }
  numsDirty = true; drawDirty = true; save();
}
/* DC ↔ AC switch of one source, said in words (a negative DC level has no sign as a peak) */
function setWave(sel) {
  applyHeld();                          // a waveform change restarts the run with every value the sliders show
  const s = cs().s[sel.dataset.src], k = sel.dataset.src, nm = TRACE_NAME[k];
  if (!WAVES.includes(sel.value) || (CUR.noDC && sel.value === 'dc')) { sel.value = s.wave; return; }
  let msg = '', warn = false;
  if (s.wave === 'dc' && sel.value !== 'dc') {
    const lvl = s.amp; s.amp = Math.abs(lvl); s.off = 0; warn = lvl < 0;
    msg = lvl < 0 ? nm + ' was ' + fV(lvl) + ' DC. A peak has no sign, so the ' + WAVE_WORDS[sel.value] + ' has peak ' + fV(s.amp) + '; use the offset slider for a negative level under it.'
      : nm + ': the old DC level ' + fV(lvl) + ' is now the peak.';
  } else if (s.wave !== 'dc' && sel.value === 'dc') {
    msg = nm + ': the DC level is set to the old peak, ' + fV(s.amp) + (s.off ? '; the offset ' + fV(s.off) + ' is not used for DC.' : '.'); warn = !!s.off;
  }
  s.wave = sel.value; const fresh = commit(true, true);
  if (msg) { const t = msg + (fresh ? ' ' + appliedNote : ''); ctlNote(t, warn || fresh); if (fresh) appliedNote = t; }   // after the reset, which ends the old note; this note replaces an earlier applied note, and keeps a fresh one
}
/* Reset: the present circuit back to its defaults, said in words */
function resetCircuit() {
  appliedNote = ''; endNote();          // values held while paused are dropped, not applied
  S.c[S.circ] = copy(DEF[S.circ]); S.mode = 'ideal'; S.oa = Object.assign({ preset: DEF_PART }, PRESETS[DEF_PART]);
  commit(true, true);
  ctlNote(CUR.name + ' reset to its default values' + (DEF_NOTE[S.circ] || '') + ', the ideal model and the ' + DEF_PART + ' part; the run restarted.');
}
/* a slider moved: applied at once while running or when it restarts the run; while paused otherwise, held until
   Run (back at its value in force, it is no longer held) */
function onSlider(inp) {
  if (inp.dataset.reset === '1' || S.running) { readCtl(inp); showCtl(inp); commit(inp.dataset.reset === '1', false); return; }
  const [o, k] = target(inp.dataset.path), v = ctlValue(inp);
  if (v === o[k]) { HELD.delete(inp.id); showOut(inp, v, false); } else { HELD.set(inp.id, inp); showOut(inp, v, true); }
  heldNote();
}
/* wire the static controls */
function bindControls() {
  setRanges();
  document.querySelectorAll('#circs button').forEach(b => b.addEventListener('click', () => setCircuit(b.dataset.c)));
  document.querySelectorAll('input[data-path]').forEach(inp => inp.addEventListener('input', () => onSlider(inp)));
  document.querySelectorAll('select[data-src]').forEach(sel => sel.addEventListener('change', () => setWave(sel)));
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => { S.mode = r.value; commit(true, true); }));
  $('preset').addEventListener('change', onPreset);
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
/* a date as the date box writes it: YYYY-MM-DD with a four-digit year inside DATE_MIN … DATE_MAX, and a real day */
function validDate(t) {
  const m = DATE_RE.exec(t); if (!m) return false;
  const y = +m[1], mo = +m[2], d = +m[3], dt = new Date(Date.UTC(y, mo - 1, d));
  return t >= DATE_MIN && t <= DATE_MAX && dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}
/* the cause, in words, that one stored worksheet field fails its check, or null */
function wsFieldWhy(k, v) {
  if (typeof v !== 'string') return 'it ' + isWord(v) + ', expected text';
  if (v.length > WS_MAX_CHARS) return 'it has ' + v.length + ' characters, more than ' + WS_MAX_CHARS;
  if (k === 'date' && v !== '' && !validDate(v)) return 'it is ' + described(v) + ', not a date from ' + DATE_MIN + ' to ' + DATE_MAX;
  return null;
}
/* the field's name as the worksheet shows it */
const wsName = k => (k === 'name' || k === 'section' || k === 'date' ? 'the ' + k : 'the Experiment ' + k.slice(1) + ' prediction');
/* check saved worksheet text field by field (TEST-OA46-001): every field that passes is kept; a field that fails
   is dropped alone and named; an unknown key is skipped and named. Returns { data, dropped: [words] } or { why } when
   nothing can be read (not JSON, not an object). */
function wsParse(raw) {
  let d; try { d = parseSafe(raw); } catch (e) { return { why: 'they are not valid JSON' }; }
  if (!isObj(d)) return { why: 'they are ' + described(d) + ', not a worksheet' };
  const data = {}, dropped = [];
  for (const k of Object.keys(d)) {
    if (!WS_FIELDS.includes(k)) { dropped.push('an unknown entry “' + plain(k.slice(0, SHOWN_TEXT_MAX)) + '” was skipped'); continue; }
    const why = wsFieldWhy(k, d[k]);
    if (why) dropped.push(wsName(k) + ' could not be read (' + why + ') and was left empty'); else data[k] = d[k];
  }
  return { data, dropped };
}
let wsStored = {};   // the worksheet as last read from or written to storage: a field the boxes cannot give is kept from here
let wsDateBefore;    // the date saved when the date box took focus: kept if the entry made there is not a date (TEST-OA47-001)
/* the date box holds an entry that is not a date this worksheet keeps: a full date outside the limits or not a real
   day, or an entry the browser cannot turn into a date at all (30 February, a part left blank), which it reports as an
   empty value with validity.badInput (TEST-OA47-001). An empty box with no such entry is a deliberate clear. */
const dateBoxBad = box => (box.value === '' ? !!(box.validity && box.validity.badInput) : !validDate(box.value));
/* store every worksheet box under this tool's worksheet key; a date entry that is not a valid date is not written:
   the last valid one stays stored, the box is marked, and the note under the worksheet says so (never silent) */
function wsSave() {
  const B = wsBoxes(), d = {};
  for (const k of WS_FIELDS) if (B[k]) d[k] = B[k].value;
  const badDate = !!B.date && dateBoxBad(B.date);
  if (B.date) { B.date.setAttribute('aria-invalid', String(badDate)); B.date.classList.toggle('bad', badDate); }
  if (badDate) {
    const kept = wsDateBefore !== undefined ? wsDateBefore : wsStored.date;   // not a date typed on the way to this entry
    if (kept !== undefined) d.date = kept; else delete d.date;
    const what = B.date.value === '' ? 'The entry in the date box is not a date (a day that does not exist, such as 30 February, or a part left blank)'
      : 'The date ' + plain(B.date.value) + ' is not a date this worksheet keeps (a four-digit year, ' + DATE_MIN.slice(0, 4) + ' to ' + DATE_MAX.slice(0, 4) + ')';
    noteIn('wsnote', what + ', so it is not saved' + (d.date ? '; the date saved before, ' + d.date + ', is kept' : '; no date is saved for this worksheet') + '. Your other answers are saved.', true);
  } else if ($('wsnote').dataset.date === '1') noteIn('wsnote', '', false);
  $('wsnote').dataset.date = badDate ? '1' : '';
  try { localStorage.setItem(WS_KEY, JSON.stringify(d)); wsStored = d; } catch (e) { noteIn('wsnote', 'This browser would not save the answers; export them before you leave the page.', true); }
}
/* restore the worksheet (validated field by field) and wire its boxes and Export */
function worksheet() {
  const B = wsBoxes(); let raw = null;
  if (B.date) { B.date.min = DATE_MIN; B.date.max = DATE_MAX; }
  try { raw = localStorage.getItem(WS_KEY); } catch (e) { raw = null; }
  if (raw !== null) {
    const r = wsParse(raw);
    if (r.data) {
      wsStored = r.data;
      for (const k of WS_FIELDS) if (r.data[k] !== undefined && B[k]) B[k].value = r.data[k];
      if (r.dropped.length) noteIn('wsnote', 'Answers saved earlier in this browser were restored, except: ' + r.dropped.slice(0, WS_BAD_SHOWN).join('; ') +
        (r.dropped.length > WS_BAD_SHOWN ? '; and ' + (r.dropped.length - WS_BAD_SHOWN) + ' more' : '') + '.', true);
    } else noteIn('wsnote', 'Answers saved earlier in this browser could not be read: ' + r.why + '. The worksheet starts empty.', true);
  }
  for (const k of WS_FIELDS) if (B[k]) B[k].addEventListener('input', () => { mirrorPrediction(B[k]); wsSave(); });
  if (B.date) {
    B.date.addEventListener('focus', () => { wsDateBefore = wsStored.date !== undefined ? wsStored.date : ''; });   // each part typed is an input; a bad entry falls back to this
    /* TEST-OA48-001, 002: the browser sends no input event when the box's value stays empty (the last part cleared, or
       an impossible date typed into an empty box), so the box is looked at again when the entry is finished (change,
       leaving the box): an entry it cannot turn into a date is marked and said, a box emptied of every part is a clear
       and is saved empty. A clear is also saved after the key that empties the last part. */
    const recheck = () => { if (B.date.value === '' && !dateBoxBad(B.date) && (wsStored.date || $('wsnote').dataset.date === '1')) wsSave(); };
    B.date.addEventListener('change', wsSave);
    B.date.addEventListener('blur', wsSave);
    B.date.addEventListener('keyup', recheck);
  }
  $('wsexp').addEventListener('click', () => {
    const badDate = dateBoxBad(B.date), date = badDate ? (wsStored.date || '') : B.date.value;   // the box's entry is not a date: the saved date is written
    const txt = ['ECE 2003 · Op-Amp Circuit Lab ' + $('badge').textContent + ' · Experiments', '', 'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + date, ''];
    document.querySelectorAll('#experiments .xp').forEach(card => { txt.push(card.querySelector('.kicker').textContent + ': ' + card.querySelector('b').textContent); txt.push(card.querySelector('textarea').value, ''); });
    download(new Blob([txt.join('\n')], { type: 'text/plain' }), WS_FILE);
    if (badDate) noteIn('wsnote', 'Exported to ' + WS_FILE + ', but the entry in the date box is not a date, so the file gives ' + (date ? 'the date saved before, ' + date : 'no date') + '.', true);
    else noteIn('wsnote', 'Exported to ' + WS_FILE + '.', false);
  });
}

/* ═══ §8 SAVE, EXPORT, VALIDATED IMPORT / RESTORE ═══
   validate() never trusts its input: unsafe keys are dropped at parse time, only known fields are read, and
   every value's type is checked before it is compared or used, and it must be one of its control's stops. An import
   that fails anywhere is refused WHOLE with a message naming the first cause and what was received, with units; the
   lab is left exactly as it was (CLAUDE.md §5). Stored settings at start-up: a bad head (kind, version) uses the
   defaults; any other value that fails is set to its default alone (or with the one value it depends on) and named,
   and every other value is kept (salvage, TEST-OA47-003). */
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
/* text shown as received, never read for subscripts (any PLAIN mark inside is removed first) */
const plain = t => PLAIN + String(t).split(PLAIN).join('') + PLAIN;
/* a received value in words for a refusal: its type and, for a number or short text, the value itself */
function described(v) {
  if (v === undefined) return 'missing';
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'a list';
  if (typeof v === 'object') return 'an object';
  if (typeof v === 'boolean') return String(v);
  if (typeof v === 'number') return isFinite(v) ? 'the number ' + String(v).replace('-', '−') : 'not a finite number';
  if (typeof v === 'string') return 'the text “' + plain(v.length > SHOWN_TEXT_MAX ? v.slice(0, SHOWN_TEXT_MAX) + '…' : v) + '”';
  return 'of an unknown type';
}
/* "is missing", "is an object", "is the text “1”" … */
const isWord = v => (v === undefined ? 'is missing' : 'is ' + described(v));
/* a list of allowed words or numbers, as a refusal writes it */
const quoted = l => l.map(x => '“' + x + '”').join(', ');
/* The field checks. Each reads one field of a parsed settings object d (types are checked before any value is
   compared or used), writes the accepted value into out, and returns null, or the cause of a refusal in words naming
   the field and what it received. FIELD_CHECKS lists every field after kind and version and validate() needs them
   all; salvage() (stored settings at start-up) checks the same values one by one and keeps the ones that pass. */
/* missing or not a number, else null */
const miss = (v, name) => (v === undefined ? name + ' is missing' : !isNum(v) ? name + ' ' + isWord(v) + ', expected a number' : null);
/* the offending value at full precision (FULL_FIGS), so a near-miss such as 1001 Hz is not shown as a valid 1 kHz; a
   value its formatter cannot write (e.g. a negative gain in powers of ten) is written as the plain number */
const shownAs = (f, v) => { const t = f(v, FULL_FIGS); return /NaN|undefined|Infinity/.test(t) ? String(v) : t; };
const range = (v, lo, hi, name, f) => miss(v, name) || (v >= lo && v <= hi ? null : name + ' = ' + shownAs(f, v) + ' is outside ' + f(lo) + ' to ' + f(hi));
/* not one of a slider's listed values, else null */
const inList = (v, list, name, f) => miss(v, name) || (list.some(x => Math.abs(x - v) <= REL_TOL * x) ? null : name + ' = ' + shownAs(f, v) + ' is not one of the slider values (' + f(list[0]) + ' to ' + f(list[list.length - 1]) + ')');
/* not on the V_STEP grid, else null */
const vstep = (v, name) => (onStep(v, V_STEP) ? null : name + ' = ' + fmt(v, 'V', FULL_FIGS) + ' is not on the ' + V_STEP + ' V steps of its slider');
/* the head of the file: its kind and format version (a file failing these is not read further) */
function checkHead(d) {
  if (!isObj(d)) return 'the file is ' + described(d) + ', not a settings object';
  if (d.kind !== FILE_KIND) return '“kind” ' + isWord(d.kind) + ', expected the text “' + FILE_KIND + '”';
  if (d.version !== FILE_VERSION) return 'the settings version ' + isWord(d.version) + ', expected the number ' + FILE_VERSION;
  return null;
}
/* the op-amp part's values: [name, slider list, formatter] by key */
const OA_VALS = { aol: ['A', A_LIST, fAol], gbw: ['GBW', GBW_LIST, fHz], sr: ['SR', SR_LIST, fSR], ilim: ['I_lim', ILIM_LIST, fA] };
/* the op-amp part name: a listed part or “custom”, else the cause */
const oaNameWhy = p => (typeof p === 'string' && (own(PRESETS, p) || p === PRESET_CUSTOM) ? null : 'the op-amp part name ' + isWord(p) + ', expected one of ' + quoted(Object.keys(PRESETS).concat(PRESET_CUSTOM)));
/* a named part's value k differs from the part's own value: the cause, else null */
const oaMatchWhy = (p, k, v) => { const P = PRESETS[p], F = OA_VALS[k]; return Math.abs(v - P[k]) > REL_TOL * P[k] ? 'the part is named ' + p + ' but its ' + F[0] + ' is ' + F[2](v) + ' (the ' + p + ' has ' + F[2](P[k]) + ')' : null; };
/* the op-amp part block */
function checkOa(o, out) {
  if (!isObj(o)) return 'the op-amp part (“oa”) ' + isWord(o) + ', expected a block of part values';
  const e = oaNameWhy(o.preset); if (e) return e;
  for (const k in OA_VALS) { const F = OA_VALS[k], e0 = inList(o[k], F[1], F[0], F[2]); if (e0) return e0; }
  if (o.preset !== PRESET_CUSTOM) for (const k in OA_VALS) { const e1 = oaMatchWhy(o.preset, k, o[k]); if (e1) return e1 + '; name it “custom” or use the part’s values'; }
  out.oa = { preset: o.preset, aol: o.aol, gbw: o.gbw, sr: o.sr, ilim: o.ilim };
  return null;
}
/* one circuit's field checks, each returning the cause in words or null (shared by import and start-up restore) */
function circChecks(id) {
  const C = CIRC[id], sn = k => C.name + ' ' + TRACE_NAME[k];
  return {
    vcc: v => range(v, VCC_MIN, VCC_MAX, C.name + ' V_CC', fV) || (onStep(v, VCC_STEP) ? null : C.name + ' V_CC = ' + fmt(v, 'V', FULL_FIGS) + ' is not on a 0.5 V step'),
    RL: v => inList(v, R_LIST, C.name + ' R_L', fR),
    p: (k, v) => (PKIND[k] === 'C' ? inList(v, C_LIST, C.name + ' ' + PNAME[k], fC) : inList(v, R_LIST, C.name + ' ' + PNAME[k], fR)),
    wave: (k, v) => (typeof v !== 'string' || !WAVES.includes(v) ? sn(k) + ': the waveform ' + isWord(v) + ', expected one of ' + quoted(WAVES) : C.noDC && v === 'dc' ? 'the integrator takes no DC input' : null),
    amp: (k, v, wave) => { const nm = sn(k) + (wave === 'dc' ? ' level' : ' peak'); return (wave === 'dc' ? range(v, -LEVEL_MAX, LEVEL_MAX, nm, fV) : range(v, 0, LEVEL_MAX, nm, fV)) || vstep(v, nm); },
    f: (k, v) => inList(v, F_LIST, sn(k) + ' frequency', fHz),
    /* absent in files written before v4.1.0, which then read as 50 % */
    duty: (k, v) => (v === undefined ? null : range(v, DUTY_MIN, DUTY_MAX, sn(k) + ' duty cycle', fPct) || (onStep(v, DUTY_STEP) ? null : sn(k) + ' duty cycle = ' + String(v) + ' % is not on the ' + DUTY_STEP + ' % steps of its slider')),
    off: (k, v) => (C.noDC ? (v !== 0 ? 'the integrator has no offset: its offset must be 0 V, not ' + (isNum(v) ? fV(v) : described(v)) : null) : range(v, -OFF_MAX, OFF_MAX, sn(k) + ' offset', fV) || vstep(v, sn(k) + ' offset')),
  };
}
/* one circuit's block (rails, R_L, part values, sources), all of it or the first cause */
function checkCirc(id, c, out) {
  const C = CIRC[id], K = circChecks(id);
  if (!isObj(c)) return 'the ' + C.name + ' settings ' + isWord(c) + ', expected a block of values';
  const e1 = K.vcc(c.vcc) || K.RL(c.RL);
  if (e1) return e1;
  const o = { vcc: c.vcc, RL: c.RL, p: {}, s: {} };
  if (!isObj(c.p)) return 'the ' + C.name + ' part values ' + isWord(c.p) + ', expected a block of values';
  for (const k of C.params) { const e2 = K.p(k, c.p[k]); if (e2) return e2; o.p[k] = c.p[k]; }
  if (!isObj(c.s)) return 'the ' + C.name + ' sources ' + isWord(c.s) + ', expected a block of sources';
  for (const k of C.srcs) {
    const s = c.s[k]; if (!isObj(s)) return C.name + ' ' + TRACE_NAME[k] + ' ' + isWord(s) + ', expected a block of source values';
    const e3 = K.wave(k, s.wave) || (C.noDC ? K.off(k, s.off) : null) || K.amp(k, s.amp, s.wave) || K.f(k, s.f) || (C.noDC ? null : K.off(k, s.off)) || K.duty(k, s.duty);
    if (e3) return e3;
    o.s[k] = { wave: s.wave, amp: s.amp, f: s.f, off: s.off, duty: s.duty === undefined ? DUTY_DEF : s.duty };
  }
  out.c[id] = o;
  return null;
}
/* the single-value fields: [key, check(d, out)] */
const SINGLE_CHECKS = [
  ['circ', (d, out) => (typeof d.circ === 'string' && ORDER.includes(d.circ) ? ((out.circ = d.circ), null) : 'the circuit ' + isWord(d.circ) + ', expected one of ' + quoted(ORDER))],
  ['mode', (d, out) => (d.mode === 'ideal' || d.mode === 'real' ? ((out.mode = d.mode), null) : 'the model ' + isWord(d.mode) + ', expected “ideal” or “real”')],
  ['speed', (d, out) => (typeof d.speed === 'number' && SPEEDS.includes(d.speed) ? ((out.speed = d.speed), null) : 'the speed ' + isWord(d.speed) + ', expected one of the numbers ' + SPEEDS.join(', '))],
  ['running', (d, out) => (typeof d.running === 'boolean' ? ((out.running = d.running), null) : '“running” ' + isWord(d.running) + ', expected true or false')],
  ['vdiv', (d, out) => (d.vdiv === 'auto' || (typeof d.vdiv === 'number' && VDIV_LIST.includes(d.vdiv)) ? ((out.vdiv = d.vdiv), null) : 'the scope V/div ' + isWord(d.vdiv) + ', expected “auto” or one of the numbers ' + VDIV_LIST.join(', '))],
];
/* every field after the head, in the order an import reads them: check(d, out) */
const FIELD_CHECKS = SINGLE_CHECKS.map(([, chk]) => chk).concat([(d, out) => checkOa(d.oa, out)],
  ORDER.map(id => (d, out) => (isObj(d.c) ? checkCirc(id, d.c[id], out) : 'the circuit settings (“c”) ' + isWord(d.c) + ', expected a block per circuit')));
/* check a settings object (import): every field must pass; returns [state, null] or [null, the first cause] */
function validate(d) {
  const h = checkHead(d); if (h) return [null, h];
  const out = { c: {} };
  for (const chk of FIELD_CHECKS) { const e = chk(d, out); if (e) return [null, e]; }
  return [out, null];
}
/* a default value in words for the restore note */
const defWords = v => (typeof v === 'string' ? '“' + v + '”' : String(v));
/* the value at a dotted settings path, or undefined where the path does not lead through blocks */
const atPath = (o, path) => path.split('.').reduce((t, q) => (isObj(t) ? t[q] : undefined), o);
/* the paths of every single value under path in o (path itself when o holds a single value there) */
const leafPaths = (o, path) => { const v = atPath(o, path); return isObj(v) ? Object.keys(v).flatMap(k => leafPaths(o, path + '.' + k)) : [path]; };
/* a single value's name for the restore note, from its settings path (inCirc: the note already names the circuit) */
function leafName(path, out, inCirc) {
  const k = path.split('.');
  if (k[0] === 'oa') return OA_FIELD[k[1]] || k[1];
  if (k[0] !== 'c') return SINGLE_NAME[k[0]] || k[0];
  const C = CIRC[k[1]], pre = C && !inCirc ? C.name + ' ' : '';
  if (k[2] === 'vcc') return pre + 'V_CC';
  if (k[2] === 'RL') return pre + 'R_L';
  if (k[2] === 'p') return pre + (PNAME[k[3]] || k[3]);
  const src = pre + (TRACE_NAME[k[3]] || k[3]) + ' ';
  return src + (k[4] === 'amp' ? (atPath(out, path.replace(/amp$/, 'wave')) === 'dc' ? 'level' : 'peak') : SRC_FIELD[k[4]] || k[4]);
}
/* TEST-OA48-003: a change's count is every single value under its paths that ends different from what was stored,
   companions included; a change that reset a block names them (up to NOTE_NAMES_MAX, else only the count) */
function counted(x, d, out) {
  const stored = lp => { const v = atPath(d, lp); return v === undefined && /\.duty$/.test(lp) ? DUTY_DEF : v; };   // no duty cycle stored reads as 50 % (files before v4.1.0)
  const changed = x.at.flatMap(p => leafPaths(out, p)).filter(lp => stored(lp) !== atPath(out, lp));
  x.n = changed.length;
  if (x.at.length === 1 && isObj(atPath(out, x.at[0])))
    x.t += ' — ' + (x.n === 1 ? 'one value' : x.n + ' values') + (x.n && x.n <= NOTE_NAMES_MAX ? ': ' + changed.map(lp => leafName(lp, out, /^c\./.test(x.at[0]))).join(', ') : '');
}
/* stored op-amp part, value by value (TEST-OA47-003): a bad value takes the named part's own value (for “custom”, the
   default part's); a value that does not match its named part takes the part's value; a bad name becomes “custom”
   and the values that pass are kept (when none passes, the default part is used).
   Each change is pushed to R as { t: words, at: [the settings paths it resets] }. */
function salvageOa(o, D, R) {
  if (!isObj(o)) { R.push({ t: 'the op-amp part (“oa”) ' + isWord(o) + ', expected a block of part values (the part set to its default, the ' + D.preset + ')', at: ['oa'] }); return copy(D); }
  let p = o.preset; const out = {}, e = oaNameWhy(p);
  if (e && Object.keys(OA_VALS).every(k => inList(o[k], OA_VALS[k][1], OA_VALS[k][0], OA_VALS[k][2]))) {   // no value passes either
    R.push({ t: e + ', and no part value passes its check (the part set to its default, the ' + D.preset + ')', at: ['oa'] }); return copy(D);
  }
  if (e) { R.push({ t: e + ' (set to “' + PRESET_CUSTOM + '”; each part value that passes its check is kept)', at: ['oa.preset'] }); p = PRESET_CUSTOM; }
  const P = p === PRESET_CUSTOM ? null : PRESETS[p];
  for (const k in OA_VALS) {
    const F = OA_VALS[k], e0 = inList(o[k], F[1], F[0], F[2]);
    if (!e0) { out[k] = o[k]; continue; }
    out[k] = P ? P[k] : D[k];
    R.push({ t: e0 + (P ? ' (set to the ' + p + '’s value, ' + F[2](P[k]) + ')' : ' (set to its default, ' + F[2](D[k]) + ')'), at: ['oa.' + k] });
  }
  if (P) for (const k in OA_VALS) { const e1 = oaMatchWhy(p, k, out[k]); if (e1) { R.push({ t: e1 + ' (set to the ' + p + '’s value)', at: ['oa.' + k] }); out[k] = P[k]; } }
  return { preset: p, aol: out.aol, gbw: out.gbw, sr: out.sr, ilim: out.ilim };
}
/* stored circuit block, field by field (TEST-OA47-003): each bad field takes its default alone; a source's peak or
   level is checked against its waveform, and when the default value would not suit the stored waveform both are
   reset and named together. Changes are pushed to R as { t, at }. */
function salvageCirc(id, c, D, R) {
  const C = CIRC[id], K = circChecks(id), cp = 'c.' + id;   // cp: the block's path in the settings
  if (!isObj(c)) { R.push({ t: 'the ' + C.name + ' settings ' + isWord(c) + ', expected a block of values (the whole circuit set to its defaults)', at: [cp] }); return copy(D); }
  const keep = (why, v, dv, f, path) => { if (!why) return v; R.push({ t: why + ' (set to its default, ' + f(dv) + ')', at: [path] }); return dv; };
  const o = { vcc: keep(K.vcc(c.vcc), c.vcc, D.vcc, fV, cp + '.vcc'), RL: keep(K.RL(c.RL), c.RL, D.RL, fR, cp + '.RL'), p: {}, s: {} };
  if (!isObj(c.p)) R.push({ t: 'the ' + C.name + ' part values ' + isWord(c.p) + ', expected a block of values (all set to their defaults)', at: [cp + '.p'] });
  for (const k of C.params) o.p[k] = isObj(c.p) ? keep(K.p(k, c.p[k]), c.p[k], D.p[k], PKIND[k] === 'C' ? fC : fR, cp + '.p.' + k) : D.p[k];
  if (!isObj(c.s)) R.push({ t: 'the ' + C.name + ' sources ' + isWord(c.s) + ', expected a block of sources (all set to their defaults)', at: [cp + '.s'] });
  for (const k of C.srcs) {
    const s = isObj(c.s) ? c.s[k] : null, Ds = D.s[k], nm = C.name + ' ' + TRACE_NAME[k], sp = cp + '.s.' + k;
    if (!isObj(s)) { if (isObj(c.s)) R.push({ t: nm + ' ' + isWord(s) + ', expected a block of source values (that source set to its defaults)', at: [sp] }); o.s[k] = copy(Ds); continue; }
    let wave = keep(K.wave(k, s.wave), s.wave, Ds.wave, defWords, sp + '.wave'), amp = s.amp;
    const ea = K.amp(k, s.amp, wave);
    if (ea && !K.amp(k, Ds.amp, wave)) { amp = Ds.amp; R.push({ t: ea + ' (set to its default, ' + fV(Ds.amp) + ')', at: [sp + '.amp'] }); }
    else if (ea) { R.push({ t: ea + '; its default, ' + fV(Ds.amp) + ', does not suit the waveform “' + wave + '”, so the waveform and the value were both set to their defaults (“' + Ds.wave + '”, ' + fV(Ds.amp) + ')', at: [sp + '.wave', sp + '.amp'] }); wave = Ds.wave; amp = Ds.amp; }
    o.s[k] = { wave, amp, f: keep(K.f(k, s.f), s.f, Ds.f, fHz, sp + '.f'), off: keep(K.off(k, s.off), s.off, Ds.off, fV, sp + '.off'),
      duty: keep(K.duty(k, s.duty), s.duty === undefined ? DUTY_DEF : s.duty, Ds.duty, fPct, sp + '.duty') };
  }
  return o;
}
/* stored settings at start-up: the head must pass; then every value that passes is kept and each one that fails is
   replaced by its default (def, a settings object of the defaults) alone, or with the one value it depends on.
   Returns [state, changes ({ t, at, n }, each with n ≥ 1 values reset)] or [null, cause]. */
function salvage(d, def) {
  const h = checkHead(d); if (h) return [null, h];
  const out = { c: {} }, R = [];
  for (const [k, chk] of SINGLE_CHECKS) { const e = chk(d, out); if (e) { R.push({ t: e + ' (set to its default, ' + defWords(def[k]) + ')', at: [k] }); out[k] = def[k]; } }
  out.oa = salvageOa(d.oa, def.oa, R);
  if (!isObj(d.c)) { R.push({ t: 'the circuit settings (“c”) ' + isWord(d.c) + ', expected a block per circuit (every circuit set to its defaults)', at: ['c'] }); out.c = copy(def.c); }
  else for (const id of ORDER) out.c[id] = salvageCirc(id, d.c[id], def.c[id], R);
  for (const x of R) counted(x, d, out);
  return [out, R.filter(x => x.n > 0)];   // CQ-OA410-004: a change that left every value as stored (a part block of a circuit with no parts) is not a reset
}
/* the state as a settings object */
const snapshot = () => ({ kind: FILE_KIND, version: FILE_VERSION, circ: S.circ, mode: S.mode, speed: S.speed, running: S.running, vdiv: S.vdiv, oa: copy(S.oa), c: copy(S.c) });
/* apply a validated state: one reset and one sync */
function applyState(st) {
  appliedNote = '';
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
/* DEF-410 migration, saved settings only (not import, not the worksheet): settings stored before v4.1.0 carry no duty
   cycle on any source. A source of these circuits that still holds its old untouched DC default (level, frequency and
   offset as v4.0.x opened it) is moved to the new sine default; a source the student changed keeps its saved value.
   Not counted as a reset. Returns the moved sources in words. */
function migrateDcDefaults(d, st) {
  const out = [];
  if (!isObj(d.c) || ORDER.some(id => isObj(d.c[id]) && isObj(d.c[id].s) && Object.keys(d.c[id].s).some(k => own(d.c[id].s[k], 'duty')))) return out;
  for (const id in OLD_DC_DEF) for (const k in OLD_DC_DEF[id]) {
    const s = atPath(d, 'c.' + id + '.s.' + k), now = st.c[id].s[k];
    if (!isObj(s) || s.wave !== 'dc' || s.amp !== OLD_DC_DEF[id][k] || s.f !== OLD_DC_F || s.off !== OLD_DC_OFF) continue;
    if (now.wave !== 'dc' || now.amp !== s.amp) continue;   // kept as stored by salvage, nothing reset
    st.c[id].s[k] = copy(DEF[id].s[k]);
    out.push(CIRC[id].name + ' ' + TRACE_NAME[k]);
  }
  return out;
}
/* the validated saved settings from this tool's key, or null with the reason said in words; a field that fails its
   check is replaced by its default alone (salvage), and the note names it; start-up never stops on what is stored */
function restored(def) {
  let raw = null;
  try { raw = localStorage.getItem(LS_KEY); } catch (e) { note('This browser blocks saved settings (' + e.name + '); the lab starts from its defaults.', true); return null; }
  if (raw == null) { note('No saved settings: the lab starts from its defaults (C20 slide 2).'); return null; }
  let d; try { d = parseSafe(raw); } catch (e) { note('Saved settings refused: they are not valid JSON. The lab starts from its defaults.', true); return null; }
  let st, why;
  try { [st, why] = salvage(d, def); } catch (e) { note('Saved settings refused: they could not be checked (' + e.name + '). The lab starts from its defaults.', true); return null; }
  if (!st) { note('Saved settings refused: ' + why + '. The lab starts from its defaults.', true); return null; }
  const moved = migrateDcDefaults(d, st), back = ' Choose DC in the waveform menu to go back.';
  if (why.length) {   // CQ-OA410-003: the moved sources are named before "every other saved value was kept", and excepted from it
    const n = why.reduce((a, x) => a + x.n, 0), shown = why.slice(0, WS_BAD_SHOWN).map(x => x.t).join('; ') + (why.length > WS_BAD_SHOWN ? '; and ' + (why.length - WS_BAD_SHOWN) + ' more like these' : '');
    note('Saved settings restored, except ' + (n === 1 ? 'one value, which was reset: ' : n + ' values, which were reset: ') + shown + '.' +
      (moved.length ? ' The lab also now opens these circuits with a 1 kHz sine, so these sources, which held their old DC defaults, were moved to it: ' + moved.join(', ') + '.' + back +
        ' Every other saved value was kept.' : ' Every other saved value was kept.'), true);
  } else note('Saved settings restored.' + (moved.length ? ' The lab now opens these circuits with a 1 kHz sine (' + moved.join(', ') + '); your own settings were kept.' + back : ''));
  if (moved.length) save();   // stored again with a duty cycle, so the move happens once
  return st;
}
/* write the settings file */
function exportFile() {
  download(new Blob([JSON.stringify(snapshot(), null, 1)], { type: 'application/json' }), SETTINGS_FILE);
  if (HELD.size) note('Settings exported as ' + SETTINGS_FILE + ': the values in force. The values held until Run are not in the file.', true);
  else note('Settings exported as ' + SETTINGS_FILE + '.');
}
/* read a settings file: validated before it touches the state; a refusal names the cause */
function importFile(ev) {
  const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
  if (!f) return;
  if (f.size > MAX_IMPORT_BYTES) { note('Import refused: the file is ' + f.size + ' bytes, more than ' + MAX_IMPORT_BYTES + '. Nothing changed.', true); return; }
  f.text().then(raw => {
    let d; try { d = parseSafe(raw); } catch (e) { note('Import refused: the file is not valid JSON. Nothing changed.', true); return; }
    let st, why;
    try { [st, why] = validate(d); } catch (e) { note('Import refused: the file could not be checked (' + e.name + '). Nothing changed.', true); return; }
    if (!st) { note('Import refused: ' + why + '. Nothing changed.', true); return; }
    applyState(st); save(); note('Settings imported from ' + plain(f.name) + '.');
  }, () => note('Import refused: the file could not be read. Nothing changed.', true));
}

/* ═══ §9 INIT AND FRAME LOOP ═══ */
/* what sets the small time step when the scroll has to slow down */
function slowCause() {
  const b = stepBound();
  return fs(b.dt) + ', set by ' + b.why;
}
/* the note under the scope when the scroll runs slower than set (shown and hidden only on a change) */
function renderSlow() {
  const slow = S.running && sim.capped;
  if ($('slow').hidden === slow) $('slow').hidden = !slow;
  if (slow) { $('slowf').textContent = String(Math.round(sim.slowF)); setSub('slowwhy', slowCause()); }
}
let lastT = 0;
/* one animation frame: advance the engine while running, redraw the plots that show, refresh numbers at most every
   NUM_REFRESH_MS */
function frame(now) {
  const rdt = Math.min(MAX_FRAME_DT, (now - lastT) / MS_PER_S || 0); lastT = now;
  if (S.running) { advance(windowT() / SCROLL_DIV * rdt * S.speed, MAX_STEPS_PER_FRAME); drawDirty = true; if (now - lastNum > NUM_REFRESH_MS) numsDirty = true; }
  if (numsDirty) { renderNumbers(); renderSlow(); numsDirty = false; lastNum = now; }
  if (drawDirty) { drawScope(); if (VIEW.xyShown) drawXY(); drawDirty = false; }
  requestAnimationFrame(frame);
}
/* a control that takes keyboard focus is scrolled fully into view, clear of the sticky section bar (VIS-OA46-003,
   WCAG 2.2 SC 2.4.11), instantly; nothing moves when the control is already fully visible, and the bar's own links
   are never scrolled for (TEST-OA47-002) */
function keepFocusInView(e) {
  const t = e.target;
  if (!(t instanceof Element) || !t.matches(':focus-visible')) return;
  const nav = document.querySelector('nav');
  if (nav && nav.contains(t)) return;   // the bar is always on screen
  const nb = nav ? nav.getBoundingClientRect() : null, top = nb ? Math.max(0, nb.bottom) : 0, r = t.getBoundingClientRect(), m = FOCUS_MARGIN_PX;
  const underBar = nb !== null && r.top < nb.bottom && r.bottom > nb.top;   // some of it lies behind the bar
  const hiddenTop = r.top < 0 || underBar, hiddenBottom = r.bottom > window.innerHeight;
  if (!hiddenTop && !hiddenBottom) return;
  let dy = 0;
  if (hiddenBottom) dy = r.bottom + m - window.innerHeight;
  if (hiddenTop || r.top - dy - m < top) dy = r.top - m - top;   // the top edge wins when the control is taller than the space
  if (dy) window.scrollBy({ top: dy, left: 0, behavior: 'instant' });
}
/* start: colours, bind, restore (validated) or defaults, one reset and one sync, draw */
function init() {
  refreshColours();
  bindControls();
  document.addEventListener('focusin', keepFocusInView);
  worksheet();
  VIEW.showNP = $('shownp').checked; VIEW.showVD = $('showvd').checked;   // a browser may restore checkboxes on reload
  const st = restored(snapshot());   // the defaults, as a settings object, stand in for any stored field that is refused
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
    run(w) { S.running = false; advance(windowT() * w, 0); renderNumbers(); drawScope(); if (VIEW.xyShown) drawXY(); return this.now(); },
    /* the displayed state as it is now, without advancing (what every shown number comes from) */
    now() { return { t0: sim.t0, n: sim.n, t: sim.last.t, vo: sim.last.vo, vc: sim.last.vc, x: sim.last.x, vsat: vsat(), M, last: sim.last, status: status(), Tw: windowT(), flag: sim.last.flag, tMeas: sim.tMeas, gmeas: measuredGain(), gnote: gainNote(), running: S.running }; },
    /* run nf animation frames of rdt seconds with the per-frame step cap, as the page does */
    frames(nf, rdt) { S.running = false; const dt0 = stepSize(); let capped = false, maxDt = 0; for (let k = 0; k < nf; k++) { const dt = advance(windowT() / SCROLL_DIV * rdt * S.speed, MAX_STEPS_PER_FRAME); capped = capped || sim.capped; maxDt = Math.max(maxDt, dt || 0); } renderNumbers(); return { capped, dt0, maxDt, t: sim.t, vo: sim.vo, vc: sim.vc, slowF: sim.slowF }; },
    /* advance to simulated time t with no cap */
    runTo(t) { advance(t - sim.t, 0); return { t: sim.t, vo: sim.vo, vc: sim.vc }; },
    /* the values held while paused: [slider id, held value text] */
    held() { return [...HELD.values()].map(inp => [inp.id, $(inp.id + '-o').textContent]); },
    /* restart the run from t = 0 */
    reset() { resetSim(); },
    /* the trace k in the window, oldest first */
    trace(k) { if (!sim.buf[k]) k = CUR.srcs[0]; const out = []; eachSample(j => out.push(sim.buf[k][j])); return out; },
    /* the sample times in the window, oldest first */
    times() { const out = []; eachSample(j => out.push(sim.tb[j])); return out; },
    /* every displayed quantity: [q, text] */
    shown() { return [...document.querySelectorAll('[data-q]')].filter(e => !e.closest('[hidden]')).map(e => [e.dataset.q, e.textContent.replace(/\u200b/g, '')]); },
    lists: { R_LIST, C_LIST, F_LIST, A_LIST, GBW_LIST, SR_LIST, ILIM_LIST },
    fmt: { fV, fR, fC, fRail, VCC_MIN, VCC_MAX, VCC_STEP },
  };
}
document.addEventListener('DOMContentLoaded', init);
})();
