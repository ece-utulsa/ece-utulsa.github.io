/* RF Cascade Analyzer — View 3, Cascade (v1.7.0): a source (V_s and Z_s), reference Z0, load Z_L, a chain of two-ports,
   and a power divider, with the settings and results in the side panel and the circuit drawn large. A power divider can
   be inserted at any junction of the chain: it splits the chain into two parallel branches, A and B, each with its own
   blocks and its own load. A frequency band (centre ± span, or start to stop) is sent through the circuit: the drawing
   shows the band's power spectrum at every junction (a "block" of frequencies being shaped as it passes each device)
   and the response across the band, with a marker frequency whose values the panel reads out. The engine's solvers
   (E5–E14) solve the circuit; the frequency-dependent device models are here.
   v1.8.1: a power ≤ 0 is never given a dB value (stated in words with its direction; an active circuit is named once,
   PPR-RFC-001); the input account closes (P_avs − P_in, PPR-RFC-005); every % names its basis; the marker
   box follows the current band and names the cause of a refusal; the drawing is built as nodes; the band sweep is cached
   until the circuit or the band changes; traces beyond a plot's axis are drawn dotted on its edge (clipped).
   v1.8.2: no NaN on screen: Z = −Z0 at the source or a load is refused (the wave model cannot represent it), a loop
   whose reflections reinforce without limit is stated in words with its values undefined, typed magnitudes and the
   band's width have named limits (DEFECT-RFC-012..014); G_T is undefined with P_avs (PPR-RFC-013); the power not
   accepted is named as a power (PPR-RFC-015); refusals name the value in use (CQ-RFC-020); named dash patterns.
   v1.8.3: an angle at −180° to rounding reads +180° (DEFECT-RFC-017); a Z0 entry is checked only against the loads in
   the circuit (DEFECT-RFC-018); one "Z = −Z0" test; limits worded as the tool's input range and built from their
   constants; a plot with nothing drawn says why on itself, and its legend stays inside the stage (VIS-RFC-010, -011);
   shorter notes; true subscripts in the panel's text (VIS-RFC-013). */
/* ============================================================
   TABLE OF CONTENTS
   1. Constants        — presets and their parameters, divider names, limits, example circuit, layout, symbol geometry
   2. State            — source, reference, chain, divider, loads, band, selection
   3. Formatting       — angles in the chosen unit, impedances, power (no dB for P ≤ 0), frequency
   4. Solution         — S of each block at f, the circuit solved at f, the band sweep and its cache, active circuits
   5. Drawing          — the circuit, the spectrum at each junction, the response across the band, the power along the chain
   6. Interaction      — select, add, remove, insert or remove the divider, set the marker
   7. Panel            — editors (block, source, load, divider), band, results
   ============================================================ */

// ── CONSTANTS ─────────────────────────────────────────────────
const MAX_MAIN = 4;              // blocks in a single cascade
const MAX_COLS = 4;              // with a divider: the blocks before it plus the longer branch
const NPTS = 201;                // frequency points across the band
const PRESETS = ['thru', 'atten', 'amp', 'phase', 'lpf', 'hpf', 'bpf', 'isolator', 'custom'];
const PRESET_NAME = { thru: 'Through line', atten: 'Attenuator', amp: 'Amplifier', phase: 'Phase shift', lpf: 'Low-pass filter', hpf: 'High-pass filter',
                      bpf: 'Band-pass filter', isolator: 'Isolator', custom: 'Custom' };
const SHORT_NAME = { thru: 'Line', atten: 'Attenuator', amp: 'Amplifier', phase: 'Phase', lpf: 'Low-pass', hpf: 'High-pass', bpf: 'Band-pass', isolator: 'Isolator', custom: 'Custom' };
const ABBR = { thru: 'Line', atten: 'Atten', amp: 'Amp', phase: 'Phase', lpf: 'LPF', hpf: 'HPF', bpf: 'BPF', isolator: 'Isolator', custom: 'Custom' };
/* Each preset's parameters: [key, label, unit, default, min, max]. Unit 'f' is a frequency (stored in Hz, the default
   given in multiples of f0, shown in the band's unit); 'λ' is a length in wavelengths at f0. */
const PARAMS = {
  thru: [['l', 'Length ℓ at f0', 'λ', 0.25, 0, 20]],
  atten: [['A', 'Attenuation', 'dB', 3, 0, 100]],
  amp: [['G', 'Gain', 'dB', 10, 0, AMP_G_MAX_DB]],
  phase: [['ph', 'Phase lag φ', '°', 45, -360, 360]],
  lpf: [['fc', 'Cut-off fc', 'f', 1.2], ['n', 'Order n', '', 3, 1, 9]],
  hpf: [['fc', 'Cut-off fc', 'f', 0.8], ['n', 'Order n', '', 3, 1, 9]],
  bpf: [['fc', 'Centre fc', 'f', 1], ['bw', 'Bandwidth (−3 dB)', 'f', 0.2], ['n', 'Order n', '', 3, 1, 9]],
  isolator: [['IL', 'Insertion loss', 'dB', 0.5, 0, 20]],
};
const PRESET_NOTE = {
  thru: 'A matched line: S21 = 1∠−βℓ, and βℓ = 2πℓ·f/f0 grows with frequency.',
  atten: 'Matched and flat with frequency.',
  amp: 'Matched, unilateral (S12 = 0) and flat with frequency. Linear, small-signal model: the output is not limited (no compression).',
  phase: 'Phase lag φ, the same at every frequency: an ideal phase shifter, not a time delay.',
  lpf: 'Butterworth magnitude |S21|² = 1/(1 + (f/fc)^2n); lossless, the rest is reflected.',
  hpf: 'Butterworth magnitude |S21|² = 1/(1 + (fc/f)^2n); lossless, the rest is reflected.',
  bpf: 'Butterworth band-pass |S21|² = 1/(1 + x^2n), x = (f/fc − fc/f)·fc/BW; lossless, the rest is reflected.',
  isolator: 'Matched; passes forward with this loss, blocks the reverse wave (S12 = 0). Flat with frequency.',
  custom: 'Fixed S entries, the same at every frequency.' };
const FILTER_REFL_DEG = 90;      // filter blocks: reflection angle of S11 and S22 (°); the filter phase model is held (OD-3)
const DIV_NAME = { ideal: 'Ideal equal-split (lossless)', wilkinson: 'Wilkinson (matched, isolated)', resistive: 'Resistive (lossy)', tee: 'T-junction (reactive node)' };
const DIV_SHORT = { ideal: 'Ideal', wilkinson: 'Wilkinson', resistive: 'Resistive', tee: 'T-junction' };
const DIV_NOTE = {
  ideal: 'Input matched, lossless. Outputs are not isolated and not individually matched.',
  // true at every split (PPR-RFC-023): the power it absorbs is α(1 − α)·|Γ_A − Γ_B|² of the incident power, α the split
  wilkinson: 'Matched, outputs isolated. The resistor absorbs nothing when both branches reflect with the same Γ, and power when their Γ differ.',
  resistive: 'Matched at all ports but lossy: each output is 6 dB below the input. Equal split only.',
  tee: 'Reactive junction of three Z_0 lines: lossless and reciprocal but not matched (S11 = −1/3). Equal split only.' };
const EQUAL_SPLIT = 50, SPLIT_MIN = 1, SPLIT_MAX = 99;   // divider split into branch A (%)
const FU = { MHz: 1e6, GHz: 1e9 };   // band units
const F_MAX = 1e15;              // highest frequency a block parameter accepts (Hz)
const P_UNITS = [[1, 'W'], [1e-3, 'mW'], [1e-6, 'µW'], [1e-9, 'nW']];
const DEC_P = 4, DEC_DBM = 2, DEC_RAD = 3, DEC_GT = 4, MW = 1e-3;
const F_SIG = 3, F_DEC = 3;      // frequency text: 3 significant figures (labels, axis), 3 decimals (marker)
const FIELD_SIG = 6, FIELD_DEC_DEG = 3, FIELD_DEC_RAD = 5;   // field text: magnitudes to 6 significant figures, angles to 3 (°) or 5 (rad) decimals
const LOAD_SIG = 3;              // a load as drawn in its box: 3 significant figures
const PLOT_SPAN = 50, MINI_SPAN = 40;   // dB shown by the response plot and by each junction spectrum
const PLOT_FLOOR = -40;          // the response plot's top is at least this (dB), so a weak response still shows
const CHAIN_SPAN = [30, 80];     // the power-along-the-chain plot spans 30 to 80 dB
const N_FREQ = 5;                // frequencies drawn as lines along the chain: evenly across the band, ends included
// The example circuit (one definition used at start-up and by "Reset to example", CQ-RFC-001): 1 V source, 50 Ω
// everywhere, band 0.5–1.5 GHz with f0 and the marker at 1 GHz; Amplifier 12 dB → Band-pass filter → Attenuator 3 dB.
const EXAMPLE = { vsMag: 1, vsAng: 0, z: 50, f1: 0.5e9, f2: 1.5e9, f0: 1e9, fm: 1e9, fu: 'GHz', ampG: 12, attA: 3 };
/* Layout (design units = px at 1280×720). The drawing is as wide as the drawing area (at least 900): the circuit spreads
   to fill it. Cascade: one row; divider: branch A above, the chain and the divider in the middle, branch B below.
   Blocks: width between min and max, gaps at least gap (one: single cascade, div: with a divider); wideBlk: a block at
   least this wide shows its short name. Text offsets: block name/value nameDy (one, div) from the wire; load name/value
   loadDy; source label srcLab below the circle; the sine in the source starts srcWaveX left of its centre (path srcWave). Remove buttons xR (radius), xArm (✕ half-size); "+" arms plusArm. */
const LY_C = { edge: 16, srcR: 26, srcGap: 4, loadW: 90, divW: 110, plusR: 14, plusArm: 7, plusSw: 3, rowC: 84, rowsD: { A: 118, M: 198, B: 278 }, bhC: 88, bhD: 80,
               miniC: { top: 150, h: 80 }, miniD: { top: 22, h: 44, topB: 330 }, plotC: 272, plotD: 412,
               blk: { one: { min: 110, max: 150, gap: 70 }, div: { min: 86, max: 130, gap: 64 } }, wideBlk: 110,
               symS: { one: 13, div: 11 }, nameDy: { one: 24, div: 22 }, loadDy: 13, srcLab: 18, srcWaveX: 14, rx: 8,
               sw: 2, selSw: 5, srcSw: 2.5, srcWave: 'c5 -12 9 -12 14 0s9 12 14 0', xR: 12, xArm: 5, xSw: 1.5, divLab: 16, menuDx: 60, menuW: 250, menuDy: 20 };
// Junction spectra: largest width, gap between neighbours, label offsets above / below the frame, fill opacity, line width.
const MINI = { wMax: 180, gap: 12, labUp: 11, labDn: 14, fillOp: 0.3, sw: 2, frameSw: 1.5 };
// Plots: margins (left, right, top, bottom; bottom with a divider for the chain plot), smallest height, the heading line,
// legend swatch length / gap / pad, curve widths, x tick fractions and label offset, the chain plot's x inset, symbol
// size and rows, dot radius, the marker line.
const PLOT = { mL: 58, mR: 4, mT: 38, mB: 28, mBc: [50, 56], minH: 60, head: 14, leg: [24, 8, 40], legC: [18, 6, 28], curveSw: 2.5, chainSw: [3, 2],
               xFr: [0, 0.25, 0.5, 0.75, 1], xLab: 16, inset: 30, symS: 9, symRow: [18, 42], symLab: 40, abIn: 30, dotR: 4.5, dotSw: 1.5, markSw: 2, mkDash: '6 4' };
// Divider symbol in the chain plot's axis: box half-size, split point, arm offsets.
const DIV_SYM = { hw: 12, hh: 9, rx: 2, xs: 5, xb: 2, dy: 5, sw: 1.5 };
// Splitter inside the divider box: split point, bend end and label x (fractions of its width); head size; label offset.
const SPLIT = { xs: 0.25, xb: 0.5, xl: 0.68, headIn: 6, headLen: 10, headHalf: 5, sw: 2.5, labDy: 14, eqTol: 1e-9 };
// Schematic symbols (× the half-height s): amplifier triangle, boxes, line, waves, strikes, isolator arrow; symbol half-widths.
const SYM = { boxW: 1.2, rx: 2, sw: 2, ampL: 0.85, ampR: 0.95, attL: 0.8, attStep: 0.27, attAmp: 0.45, lineW: 1.6, lineH: 0.35, waveW: 0.8, waveRow: 0.5,
              waveAmp: 0.3, strikeX: 0.35, strikeY: 0.28, isoL: 0.75, isoR: 0.35, isoHead: 0.5, isoHalf: 0.35, half: { amp: 0.9, thru: 1.6, other: 1.2 } };
const SCALE_MAX = 2;               // the circuit grows up to 2× when the drawing area has room for it
const PLOT_H = [200, 320, 0.34];   // the plot under the circuit: 34 % of the drawing's height, kept between 200 and 320 units
const REF_NONE = 1;                // ratio reference (W) when the source delivers no power at all (every ratio is then 0)
const REFL_NAME = 'reflected wave (re Z_0)';   // the input's reflected wave ½|b₁|², one name in Results and the band plot (PPR-RFC-016)
const NOT_ACCEPTED = 'not accepted, P_avs − P_in';   // the power the source could deliver but the circuit does not accept (PPR-RFC-015)
// that row when P_avs − P_in is not a power between 0 and P_avs (PPR-RFC-021): P_in < 0, or P_in above P_avs
const NOT_ACCEPTED_NONE = { back: 'none defined: the circuit returns power to the source (P_in < 0)', over: 'none defined: P_in exceeds P_avs' };
const P_ZERO_REL = 1e-12;          // a power within this fraction of its reference is zero: float residue of a lossless network (PPR-RFC-022)
const UNDEF_TEXT = 'undefined';   // a readout with no finite value (no finite steady state, or P_avs undefined)
const REFUSED = 'refused';         // key of a parse result that refuses a well-formed entry, with the cause (see tfield)
const MEGA = 1e6;                  // Ω per MΩ
const Z_MAX_TEXT = Z_MAX / MEGA + ' MΩ';   // Z_MAX in words, built from it (CQ-RFC-024)
const BAND_REL_MIN = 1e-9;         // narrowest band, as a fraction of its centre: a narrower one cannot be swept at NPTS distinct frequencies (DEFECT-RFC-014)
const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';  // superscript digits, for a power of ten in words
// BAND_REL_MIN in words ("one part in 10⁹"), built from it (CQ-RFC-024)
const BAND_REL_TEXT = 'one part in 10' + String(Math.round(-Math.log10(BAND_REL_MIN))).replace(/\d/g, d => SUP_DIGITS[d]);
// said on a plot, in its frame, when the circuit has no finite steady state at every frequency drawn, or at some (VIS-RFC-010, -011)
const NO_TRACE = { all: 'No finite steady state: nothing drawn', some: 'No finite steady state at some frequencies: not drawn there' };
// that notice's place and background (CQ-RFC-028, VIS-RFC-014): its centre fr of the frame's height below the frame's top;
// it is drawn on a clear box (the page colour) padX, padY design units larger than its text, over the marker and traces.
// With some values drawn (VIS-RFC-018) the box must cover no trace: further heights alt (fractions of the frame's height)
// and places xs across the free width (0.5 centred, 0 left, 1 right) are tried in order, inset design units inside the
// frame, keeping clear design units (besides half the trace's stroke) from every trace
const NOTICE = { fr: 0.25, padX: 8, padY: 4, alt: [0.1, 0.4, 0.55, 0.7, 0.85], xs: [0.5, 0, 1], inset: 4, clear: 2 };
// stroke-dasharray patterns (CQ-RFC-019): a spectrum's leader to the wire, the marker line in a spectrum, series B in the
// response plot and its legend swatch, branch B in the chain plot and its legend swatch, the chain plot's stage gridlines
const DASH_C = { leader: '3 4', miniMark: '4 3', seriesB: '9 6', seriesBLeg: '6 4', branchB: '2 5', branchBLeg: '2 4', grid: '2 4' };
const STATE_KEYS = ['vsMag', 'vsAng', 'zs', 'z0', 'main', 'A', 'B', 'div', 'zl', 'zlA', 'zlB', 'f1', 'f2', 'f0'];   // what the sweep depends on
/* The circuit's layout at scale k (vertical: sizes and positions) and kh (horizontal sizes: source, load, divider, blocks;
   kept at 1 while the drawing is only 900 wide). The edge clearance and the "+" buttons do not scale. */
function scaledLayout(k, kh){
  const L = LY_C, m = v => v * k, mh = v => v * kh;   // scale a vertical / horizontal size
  return { srcR: mh(L.srcR), loadW: mh(L.loadW), divW: mh(L.divW), rowC: m(L.rowC), bhC: m(L.bhC), bhD: m(L.bhD), plotC: m(L.plotC), plotD: m(L.plotD),
           rowsD: { A: m(L.rowsD.A), M: m(L.rowsD.M), B: m(L.rowsD.B) }, miniC: { top: m(L.miniC.top), h: m(L.miniC.h) },
           miniD: { top: m(L.miniD.top), h: m(L.miniD.h), topB: m(L.miniD.topB) } };
}
// ── END CONSTANTS ─────────────────────────────────────────────

// ── STATE ─────────────────────────────────────────────────────
// Display and mode settings kept across "Reset to example"; resetExample() sets the circuit, band and selection.
// plotMode: the power along the chain, the response across the band, or off; cache: the band sweep (see sweepCached).
const K = { unit: 'deg', bandMode: 'cs', plotMode: 'chain', menu: false, geo: null, plot: null, cache: null };
// A new block of a preset with its default parameters (custom: S, here a matched through).
function newBlock(type, p){
  if(type === 'custom') return { type, p: {}, S: labPresetS('thru', 0) };
  const q = {}; PARAMS[type].forEach(([k, , u, v]) => { q[k] = u === 'f' ? v * K.f0 : v; });
  return { type, p: Object.assign(q, p || {}) };
}
// A matched load of the example's impedance.
const exampleLoad = () => zLoad(C(EXAMPLE.z, 0));
// The example circuit: Amplifier 12 dB → Band-pass filter (1 GHz, 200 MHz, n = 3) → Attenuator 3 dB → 50 Ω.
function resetExample(){
  const E = EXAMPLE;
  Object.assign(K, { vsMag: E.vsMag, vsAng: E.vsAng, zs: C(E.z, 0), z0: E.z, div: null, A: [], B: [], zl: exampleLoad(), zlA: exampleLoad(), zlB: exampleLoad(),
    f1: E.f1, f2: E.f2, fu: E.fu, f0: E.f0, fm: E.fm, sel: { k: 'main', i: 0 }, menu: false });
  K.main = [newBlock('amp', { G: E.ampG }), newBlock('bpf'), newBlock('atten', { A: E.attA })];
}
resetExample();
// The block list of chain k (main, A or B).
const listOf = k => K[k];
// Load impedance of a chain end: L (single cascade), A or B.
const loadKey = b => (b === 'A' ? 'zlA' : b === 'B' ? 'zlB' : 'zl');
// ── END STATE ─────────────────────────────────────────────────

// ── FORMATTING ────────────────────────────────────────────────
/* An angle (degrees) wrapped to (−180°, 180°] as shown at dec decimals, in degrees or (rad) radians: a value that would
   read −180° (−π) reads +180° (+π), the rule of the S field (DEFECT-RFC-004, -017). */
function angShown(deg, dec, rad){
  const per = rad ? DEG : 1, a = wrapDeg(deg) / per;
  return fx(a, dec) === fx(-HALF_TURN / per, dec) ? HALF_TURN / per : a;
}
// An angle (degrees) in the current unit, as text.
const angText = deg => (K.unit === 'rad' ? fx(angShown(deg, DEC_RAD, true), DEC_RAD) + ' rad' : fx(angShown(deg, DEC_ANG), DEC_ANG) + '°');
// Magnitude∠angle in the current unit; "undefined" for a value with no finite steady state (DEFECT-RFC-012).
const polarU = (c, unit) => (!cfinite(c) ? UNDEF_TEXT : fmtMag(cabs(c)) + ANGLE_SIGN + angText(cabs(c) <= EPS_ZERO ? 0 : carg(c) * DEG) + (unit ? ' ' + unit : ''));
// A number as field text with the true minus sign (the parser reads it back).
const fieldNum = v => String(v).replace('-', MINUS);
/* Field text for a complex value as magnitude∠angle in the current unit (S entries): the angle in (−180°, 180°], so
   −180° is written +180° (DEFECT-RFC-004), with the true minus sign. */
function polarField(c){
  const m = cabs(c), a = m <= EPS_ZERO ? 0 : angShown(carg(c) * DEG, FIELD_DEC_DEG);
  return fieldNum(+m.toPrecision(FIELD_SIG)) + '∠' + fieldNum(K.unit === 'rad' ? +(a / DEG).toFixed(FIELD_DEC_RAD) : +a.toFixed(FIELD_DEC_DEG));
}
// Field text for an impedance (rectangular), and for a load ("open" for Z_L = ∞).
const zField = z => fieldNum(+z.re.toPrecision(FIELD_SIG)) + (z.im < 0 ? MINUS + 'j' : '+j') + +Math.abs(z.im).toPrecision(FIELD_SIG);
// a load as field text
const loadField = zl => (zl.inf ? 'open' : zField(zl.z));
// A load as drawn in its box: ∞, 0 Ω, 50 Ω, 25+j10 Ω.
function loadShort(zl){
  if(zl.inf) return INF;
  const r = +zl.z.re.toPrecision(LOAD_SIG), x = +Math.abs(zl.z.im).toPrecision(LOAD_SIG);
  return (x === 0 ? fieldNum(r) : (r === 0 ? '' : fieldNum(r)) + (zl.z.im < 0 ? MINUS : r === 0 ? '' : '+') + 'j' + x) + ' Ω';
}
// Power magnitude in W, mW, µW or nW.
function fmtW(P){
  if(!isFinite(P)) return '—';
  const a = Math.abs(P); if(a === 0) return '0 W';
  const u = P_UNITS.find(([s]) => a >= s) || P_UNITS[P_UNITS.length - 1];
  return fx(P / u[0], DEC_P) + ' ' + u[1];
}
// A positive power in dBm.
const dbm = P => fx(DB_POWER * Math.log10(P / MW), DEC_DBM) + ' dBm';
/* A net power with its dBm, never giving a power ≤ 0 a dB value (PPR-RFC-001): zero is "0 W (no power)"; a negative
   power is written as its size with the direction it flows in words (out: e.g. "flows out of the load"). */
function fmtPow(P, out){
  if(!isFinite(P)) return UNDEF_TEXT;
  if(P > 0) return fmtW(P) + ' (' + dbm(P) + ')';
  if(P === 0) return '0 W (no power)';
  return fmtW(-P) + ' ' + (out || 'flows back toward the source') + ' (P < 0: no dB value)';
}
// x, or 0 when it is within P_ZERO_REL of the reference power ref (float residue, PPR-RFC-022).
const nearZero = (x, ref) => (Math.abs(x) <= P_ZERO_REL * Math.abs(ref) ? 0 : x);
// A power ratio in dB as label text ("+6.1 dB", "−3.0 dB", "−∞ dB" for zero), or the words for a ratio ≤ 0 or undefined.
const ratioText = r => { if(Number.isNaN(r)) return UNDEF_TEXT; const d = dbPow(r); return d === null ? 'P < 0 (no dB)' : fmtDbVal(d, { plus: true }); };
// A frequency in the band's unit: short (3 significant figures, block labels and axis) and full (3 decimals, marker).
const fText = f => +(f / FU[K.fu]).toPrecision(F_SIG) + ' ' + K.fu;
// A frequency as full text (3 decimals).
const fFull = f => fx(f / FU[K.fu], F_DEC) + ' ' + K.fu;
// A block's key value as drawn in its box.
function keyText(d){
  const p = d.p;
  switch(d.type){
    case 'thru': return 'ℓ = ' + lenText(p.l);
    case 'atten': return dbText(-p.A);
    case 'amp': return dbText(p.G);
    case 'isolator': return dbText(-p.IL);
    case 'phase': return fx(-p.ph, 0) + '°';
    case 'lpf': case 'hpf': case 'bpf': return fText(p.fc);
  }
  const m = cabs(d.S.s21); return dbText(m < S_ZERO ? -Infinity : dbOf(m));   // −∞ dB written by fmtDbVal (CQ-RFC-021)
}
// A block's name for the panel and screen readers: "Block 2" or "Branch A, block 1".
const blockName = (k, i) => (k === 'main' ? 'Block ' + (i + 1) : 'Branch ' + k + ', block ' + (i + 1));
// ── END FORMATTING ────────────────────────────────────────────

// ── SOLUTION ──────────────────────────────────────────────────
// S of block d at frequency f (Hz).
function devS(d, f){
  const p = d.p;
  switch(d.type){
    case 'thru': { const th = FULL_TURN * p.l * f / K.f0; return devPolar([0, 0], [1, -th], [1, -th], [0, 0]); }
    case 'atten': return labPresetS('atten', p.A);
    case 'amp': return labPresetS('amp', p.G);
    case 'phase': return labPresetS('phase', p.ph);
    case 'isolator': return labPresetS('isolator', p.IL);
    case 'lpf': case 'hpf': case 'bpf': {
      const x = d.type === 'lpf' ? f / p.fc : d.type === 'hpf' ? p.fc / f : (f / p.fc - p.fc / f) * p.fc / p.bw;
      const t2 = 1 / (1 + Math.pow(Math.abs(x), 2 * p.n)), t = Math.sqrt(t2), r = Math.sqrt(1 - t2);   // lossless reflective
      return devPolar([r, FILTER_REFL_DEG], [t, 0], [t, 0], [r, FILTER_REFL_DEG]); }
  }
  return d.S;
}
/* The divider's waves for a unit wave into port 1, with branch A and B presenting reflections GA and GB at ports 2
   and 3 (a2 = GA·b2, a3 = GB·b3): { b1, b2, b3, singular }. A singular system (no unique solution) is reported, not
   replaced by zero waves silently (CQ-RFC-015). */
function divWaves(S, GA, GB){
  const M = [[csub(ONE, cmul(GA, S[1][1])), cscale(cmul(GA, S[1][2]), -1)], [cscale(cmul(GB, S[2][1]), -1), csub(ONE, cmul(GB, S[2][2]))]];
  const x = csolve(M, [cmul(GA, S[1][0]), cmul(GB, S[2][0])]), [a2, a3] = x || [ZERO, ZERO];
  // the outgoing wave at port r
  const b = r => cadd(S[r][0], cadd(cmul(S[r][1], a2), cmul(S[r][2], a3)));
  return { b1: b(0), b2: b(1), b3: b(2), singular: !x };
}
// The divider's split into branch A (%): fixed at 50 for the equal-split types.
const splitOf = () => (DIV_EQUAL_ONLY[K.div.type] ? EQUAL_SPLIT : K.div.split);
/* The circuit solved at f: source, input, the chain's interfaces (nodesM) and, with a divider, the power into it, the
   branches' interfaces (nodesA, nodesB) and the divider's dissipation. Peak phasors (E5, E12). pole: null, or the
   interface where the reflections reinforce without limit ({ chain: 'M' | 'A' | 'B', node }); the waves, voltages,
   currents and powers are then undefined, stated in words in Results (DEFECT-RFC-012). */
function solveAt(f){
  // the S of each block of a list at f
  const Ss = l => l.map(d => devS(d, f)), Vs = polar(K.vsMag, K.vsAng), src = source(Vs, K.zs, K.z0), m = Ss(K.main);
  if(!K.div){ const r = solveCascade(m, Vs, K.zs, K.zl, K.z0); return finiteCheck(Object.assign(r, { nodesM: r.nodes })); }
  const A = Ss(K.A), B = Ss(K.B), GLA = gammaLoad(K.zlA, K.z0), GLB = gammaLoad(K.zlB, K.z0), setA = branchSetup(A, GLA), setB = branchSetup(B, GLB);
  const pA = chainPole(A, setA), pB = chainPole(B, setB);
  let pole = pA >= 0 ? { chain: 'A', node: pA } : pB >= 0 ? { chain: 'B', node: pB } : null;
  const w = pole ? null : divWaves(dividerS(K.div.type, splitOf() / PCT), setA.Gin, setB.Gin);
  const setM = branchSetup(m, w ? w.b1 : UNDEF_C), pM = w ? chainPole(m, setM) : -1;
  if(!pole && pM >= 0) pole = { chain: 'M', node: pM };
  if(!pole && loopPole(src.Gs, setM.Gin)) pole = { chain: 'M', node: 'src' };
  const Gin = pole && pole.node !== 'src' ? UNDEF_C : setM.Gin, base = { Gs: src.Gs, Pavs: src.Pavs, Gin, Zin: cfinite(Gin) ? zFromGamma(Gin, K.z0) : UNDEF_C, GLA, GLB };
  if(pole) return Object.assign(base, { nodesM: undefNodes(m.length + 1), nodesA: undefNodes(A.length + 1), nodesB: undefNodes(B.length + 1), singular: false, pole,
    Pin: NaN, reflIn: NaN, PD: NaN, PA: NaN, PB: NaN, Pdiss: NaN });
  const a1 = cdiv(src.bs, csub(ONE, cmul(src.Gs, setM.Gin)));
  const nodesM = propagate(m, setM, a1, K.z0), aD = nodesM[m.length].a;
  const nodesA = propagate(A, setA, cmul(aD, w.b2), K.z0), nodesB = propagate(B, setB, cmul(aD, w.b3), K.z0);
  const PD = nodesM[m.length].P, PA = nodesA[0].P, PB = nodesB[0].P;
  return finiteCheck(Object.assign(base, { nodesM, nodesA, nodesB, singular: w.singular, pole: null,
           Pin: nodesM[0].P, reflIn: PEAK * cabs(nodesM[0].b) ** 2, PD, PA, PB, Pdiss: PD - PA - PB }));
}
/* The last guard against NaN on screen (DEFECT-RFC-012): a solved circuit whose waves are not all finite, with no pole
   found at a named interface, is reported as having no finite steady state, its waves and powers undefined. */
function finiteCheck(r){
  const lists = [r.nodesM, r.nodesA, r.nodesB].filter(Boolean);
  if(r.pole || lists.every(l => l.every(n => cfinite(n.a) && cfinite(n.b)))) return r;
  return Object.assign(r, { pole: { chain: null, node: null }, nodesM: undefNodes(r.nodesM.length), nodesA: r.nodesA && undefNodes(r.nodesA.length),
    nodesB: r.nodesB && undefNodes(r.nodesB.length), nodes: r.nodes && undefNodes(r.nodes.length), Pin: NaN, PL: NaN, reflIn: NaN, GT: NaN, PD: NaN, PA: NaN, PB: NaN, Pdiss: NaN });
}
// The reference power for ratios: P_avs, or (a source with |Γs| ≥ 1) the power incident at the input.
const refOf = r => (r.Pavs > 0 ? r.Pavs : (r.Pin + r.reflIn) || REF_NONE);
// Why P_avs is undefined for a source with |Γs| ≥ 1 (a lossless or negative-resistance source; CQ-RFC-014).
const gsReason = r => '|Γ_s| ' + (Math.abs(cabs(r.Gs) - 1) <= EPS_UNIT ? '= 1 (lossless source)' : '> 1 (Re Z_s < 0)');
// The footnote naming every ratio's reference: G_T is of P_avs, and is undefined with it (PPR-RFC-013).
const refNote = r => (isFinite(r.Pavs) ? 'G_T and the plots\' ratios are of P_avs.' : 'G_T is undefined (P_avs is undefined); the plots\' ratios are of the incident power P⁺.');
/* Where a circuit has no finite steady state (DEFECT-RFC-012), in the Interfaces table's names: between the source and
   the input, at junction "j|j+1", at the load (or the divider's input), in branch A or B. */
function poleWhere(p){
  if(p.chain === null) return 'in the circuit';
  if(p.node === 'src') return 'the input, between source and circuit';
  const n = listOf(p.chain === 'M' ? 'main' : p.chain).length, k = p.node;
  if(p.chain === 'M') return k === n ? (K.div ? 'the divider input' : 'the load') : 'the junction ' + k + '|' + (k + 1);
  return k === n ? 'load ' + p.chain : 'the junction ' + p.chain + k + '|' + (k + 1) + ' of branch ' + p.chain;
}
// The statement shown in Results when the circuit has no finite steady state at the marker frequency.
// At most 25 words wherever the pole is (VIS-RFC-015).
const poleNote = p => 'No finite steady state at ' + poleWhere(p) + ': the reflections reinforce without limit (Γ·Γ′ = 1); '
  + 'voltages, currents and powers are undefined.';
/* The power shown at each junction of a chain (spectra and the chain plot): the forward wave's power ½|a|², the power
   arriving at the next stage, and at a load the power delivered to it. (Net power would show a filter's reflection
   already at the junction before it, as if the stage ahead had removed it.) The junction quantity is held (OD-8). */
const flowP = (nodes, toLoad) => nodes.map((n, j) => (toLoad && j === nodes.length - 1 ? n.P : PEAK * cabs(n.a) ** 2));
// Power ratios (to the reference) at every junction of the solved circuit r: { M, A, B }.
function ratiosOf(r){
  const ref = refOf(r), m = (l, end) => flowP(l, end).map(p => p / ref);   // one chain's ratios
  return { M: m(r.nodesM, !K.div), A: K.div ? m(r.nodesA, true) : [], B: K.div ? m(r.nodesB, true) : [] };
}
// The frequency of point i of n evenly spaced across the band (ends included).
const bandF = (i, n) => K.f1 + (K.f2 - K.f1) * i / (n - 1);
/* The band swept at NPTS frequencies (ratios at every junction of each chain and reflected at the input) and the
   N_FREQ chain-plot frequencies, kept until the circuit or the band changes (CQ-RFC-016: moving the marker reads the
   cache). */
function sweepCached(){
  const key = JSON.stringify(STATE_KEYS.map(k => K[k]));
  if(K.cache && K.cache.key === key) return K.cache;
  const sw = { f: [], refl: [], M: K.main.map(() => []).concat([[]]), A: K.A.map(() => []).concat([[]]), B: K.B.map(() => []).concat([[]]) };
  for(let i = 0; i < NPTS; i++){
    const f = bandF(i, NPTS), r = solveAt(f), q = ratiosOf(r);
    sw.f.push(f); sw.refl.push(r.reflIn / refOf(r));
    ['M', 'A', 'B'].forEach(k => q[k].forEach((v, j) => sw[k][j].push(v)));
  }
  const chain = Array.from({ length: N_FREQ }, (_, i) => { const f = bandF(i, N_FREQ); return Object.assign(ratiosOf(solveAt(f)), { f }); });
  K.cache = { key, sw, chain };
  return K.cache;
}
/* Whether the circuit is active (PPR-RFC-001): a load with negative resistance, a Custom block with σmax > 1, a source
   with Re Zs < 0, or a net power at the input or a load below zero at the marker. */
function isActive(r){
  const loads = K.div ? [K.zlA, K.zlB] : [K.zl], blocks = K.main.concat(K.A, K.B);
  return loads.some(z => !z.inf && z.z.re < 0) || K.zs.re < 0 || blocks.some(d => d.type === 'custom' && sigmaMax(d.S) > 1 + EPS_BADGE)
    || r.Pin < 0 || [r.nodesM, r.nodesA, r.nodesB].some(n => n && n.length && n[n.length - 1].P < 0);
}
const ACTIVE_NOTE = 'Active circuit (negative-resistance load or source, or Custom block with σmax > 1) delivers power, outside the passive model. The steady state shown assumes stability.';
// ── END SOLUTION ──────────────────────────────────────────────

// ── DRAWING ───────────────────────────────────────────────────
/* x positions: blocks, junctions (each between two neighbours: source, block, divider or load), the divider and the
   loads. Blocks widen and gaps grow with the drawing's width; a gap always leaves room for its "+". */
function geoC(H, W){
  // the circuit (blocks, symbols, spacing, spectra) grows with a tall drawing area; text keeps its size
  // (v1.8.0: the plot below is compact or off, and the circuit takes the rest of the height)
  const plotH = K.plotMode === 'off' ? 0 : Math.max(PLOT_H[0], Math.min(PLOT_H[1], PLOT_H[2] * H)), region = K.div ? LY_C.plotD : LY_C.plotC;
  const k = Math.min(SCALE_MAX, Math.max(1, (H - plotH) / region)), kh = Math.min(k, Math.max(1, W / DESIGN_W)), Lk = scaledLayout(k, kh);
  const div = !!K.div, e = LY_C.edge, srcX = e + Lk.srcR + LY_C.srcGap, x0 = srcX + Lk.srcR, loadX = W - e - Lk.loadW;
  const nM = K.main.length, nBr = div ? Math.max(K.A.length, K.B.length) : 0, cols = Math.max(1, nM + nBr), gaps = div ? nM + nBr + 2 : nM + 1;
  const free = loadX - x0 - (div ? Lk.divW : 0), B = div ? LY_C.blk.div : LY_C.blk.one;
  const bw = Math.min(B.max * kh, Math.max(B.min, (free - gaps * B.gap) / cols)), g = (free - (nM + nBr) * bw) / gaps;
  const rows = div ? Lk.rowsD : { M: Lk.rowC }, bh = div ? Lk.bhD : Lk.bhC;
  const bxM = K.main.map((_, i) => x0 + g + i * (bw + g)), divX = div ? x0 + g + nM * (bw + g) : null, after = div ? divX + Lk.divW : null;
  const jM = K.main.map((_, j) => (j === 0 ? x0 + g / 2 : bxM[j - 1] + bw + g / 2)).concat([nM ? bxM[nM - 1] + bw + ((div ? divX : loadX) - bxM[nM - 1] - bw) / 2 : (x0 + (div ? divX : loadX)) / 2]);
  const br = {};
  if(div) ['A', 'B'].forEach(key => { const n = K[key].length, bx = K[key].map((_, i) => after + g + i * (bw + g));
    br[key] = { bx, jx: bx.map((x, j) => (j === 0 ? after + g / 2 : bx[j - 1] + bw + g / 2)).concat([n ? (bx[n - 1] + bw + loadX) / 2 : (after + loadX) / 2]) }; });
  return { W, H, k, Lk, dy: K.plotMode === 'off' ? Math.max(0, (H - region * k) / 2) : 0, div, srcX, x0, loadX, bw, bh, g, rows, bxM, jM, divX, after, br, pitch: bw + g };
}
// A drawn button: a focusable group with its accessible name, its shapes and its focus ring (VIS-RFC-002).
const btnG = (attrs, label, ring, ...kids) => el('g', Object.assign({ role: 'button', tabindex: 0, 'aria-label': label, class: 'hit' }, attrs), kids, focusRing(ring));
// Whether item k (and block i) is the selection.
const isSel = (k, i) => K.sel.k === k && (i === undefined || K.sel.i === i);
// Can a block be added to chain k (main, A or B)?
function canAdd(k){
  if(!K.div) return K.main.length < MAX_MAIN;
  const nA = K.A.length + (k === 'A' ? 1 : 0), nB = K.B.length + (k === 'B' ? 1 : 0);
  return K.main.length + (k === 'main' ? 1 : 0) + Math.max(nA, nB) <= MAX_COLS;
}
// A "+" on the wire at junction j of chain k: insert a block there.
function plusBtn(k, j, x, y, where){
  const key = k + ':' + j, L = LY_C, a = L.plusArm;
  return btnG({ 'data-add': key, 'aria-expanded': K.menu === key ? 'true' : 'false' }, 'Add a block ' + where, { cx: x, cy: y, r: L.plusR },
    el('title', {}, 'Add a block here'), hitCircle(x, y, L.plusR), el('circle', { cx: x, cy: y, r: L.plusR, fill: 'var(--panel)', stroke: 'var(--txt)', 'stroke-width': L.sw, class: 'plus' }),
    el('path', { d: 'M' + n2(x - a) + ' ' + y + 'h' + 2 * a + 'M' + n2(x) + ' ' + (y - a) + 'v' + 2 * a, stroke: 'var(--txt)', 'stroke-width': L.plusSw }));
}
// A remove (✕) button at (x, y) with key (data-del) and accessible name label; its hit area is at least TARGET_MIN_PX.
function removeBtn(key, label, x, y){
  const L = LY_C;
  return btnG({ 'data-del': key }, label, { cx: x, cy: y, r: L.xR }, hitCircle(x, y, L.xR),
    el('circle', { cx: x, cy: y, r: L.xR, fill: 'var(--bg)', stroke: 'var(--mut)', 'stroke-width': L.xSw, class: 'xbtn' }), crossMark(x, y, L.xArm, 'var(--mut)'));
}
/* An RF schematic symbol for a block type, centred at (cx, cy), s units half-high, drawn in col: amplifier triangle,
   attenuator (resistor in a box), transmission line, phase shifter (φ), filters (three waves, the stopped bands struck
   through: low-pass the upper two, high-pass the lower two, band-pass the outer two), isolator (one-way arrow), Custom (S). */
function sym(type, cx, cy, s, col){
  const Y = SYM, st = { fill: 'none', stroke: col, 'stroke-width': Y.sw, 'stroke-linejoin': 'round' }, P = d => el('path', Object.assign({ d }, st));   // a stroked path
  // a box w either side of the centre
  const box = w => el('rect', Object.assign({ x: cx - w, y: cy - s, width: 2 * w, height: 2 * s, rx: Y.rx }, st, { fill: 'var(--bg)' }));
  // two periods of a wave at height y, w either side of the centre
  const wave = (y, w) => { let d = 'M' + n2(cx - w) + ' ' + n2(y); for(let i = 0; i < 2; i++){ d += 'q' + n2(w / WAVE_HALF) + ' ' + n2(-s * Y.waveAmp) + ' ' + n2(w / 2) + ' 0t' + n2(w / 2) + ' 0'; } return P(d); };
  // a stroke through the wave at height y (a stopped band)
  const strike = y => P('M' + n2(cx - s * Y.strikeX) + ' ' + n2(y + s * Y.strikeY) + 'L' + n2(cx + s * Y.strikeX) + ' ' + n2(y - s * Y.strikeY));
  let g;
  switch(type){
    case 'amp': g = P('M' + n2(cx - s * Y.ampL) + ' ' + n2(cy - s) + 'L' + n2(cx + s * Y.ampR) + ' ' + n2(cy) + 'L' + n2(cx - s * Y.ampL) + ' ' + n2(cy + s) + 'Z'); break;
    case 'atten': g = [box(s * Y.boxW), P('M' + n2(cx - s * Y.attL) + ' ' + cy + 'l' + [1, -1, 1, -1, 1, -1].map((v, i) => n2(s * Y.attStep) + ' ' + n2(v * s * Y.attAmp * (i ? 2 : 1))).join('l') + 'l' + n2(s * Y.attStep) + ' ' + n2(s * Y.attAmp))]; break;
    case 'thru': g = el('rect', Object.assign({ x: cx - s * Y.lineW, y: cy - s * Y.lineH, width: 2 * s * Y.lineW, height: 2 * s * Y.lineH }, st, { fill: 'var(--bg)' })); break;
    case 'phase': g = [box(s * Y.boxW), txt(cx, cy, 'φ', { anchor: 'middle', size: FS.small, fill: col })]; break;
    case 'lpf': case 'hpf': case 'bpf': { const w = s * Y.waveW, ys = [cy - s * Y.waveRow, cy, cy + s * Y.waveRow];
      g = [box(s * Y.boxW), ys.map(y => wave(y, w)), (type === 'lpf' ? [0, 1] : type === 'hpf' ? [1, 2] : [0, 2]).map(i => strike(ys[i]))]; break; }
    case 'isolator': g = [box(s * Y.boxW), P('M' + n2(cx - s * Y.isoL) + ' ' + cy + 'H' + n2(cx + s * Y.isoR)), arrowHead(cx + s * Y.isoL, cy, 1, 0, s * Y.isoHead, s * Y.isoHalf, { fill: col, stroke: 'none' })]; break;
    default: g = [box(s * Y.boxW), txt(cx, cy, 'S', { anchor: 'middle', size: FS.small, fill: col })];
  }
  return el('g', { class: 'sym', 'data-sym': type }, g);
}
// Half-width of a symbol of half-height s (its leads run from the block's edges to here).
const symHalf = (type, s) => s * (SYM.half[type] || SYM.half.other);
/* One block: its RF symbol on the wire (leads from the block's edges), short name above, key value below, × to remove;
   the block's area masks the wire behind it and is outlined only when selected (the focus ring is separate). */
function blockBox(G, k, i, x, y){
  const L = LY_C, d = K[k][i], on = isSel(k, i), top = y - G.bh / 2, cx = x + G.bw / 2, big = G.bw >= L.wideBlk, fs = FS.small, mode = G.div ? 'div' : 'one';
  const ss = L.symS[mode] * G.k, dy = L.nameDy[mode] * G.k, hw = symHalf(d.type, ss), col = d.type === 'amp' ? 'var(--s21)' : 'var(--txt)';
  const s = [btnG({ 'data-blk': k + ':' + i, 'aria-pressed': on ? 'true' : 'false' }, blockName(k, i) + ': ' + PRESET_NAME[d.type] + ' ' + keyText(d) + (on ? ' (selected)' : ''), { x, y: top, w: G.bw, h: G.bh, rx: L.rx },
    el('rect', { x, y: top, width: G.bw, height: G.bh, rx: L.rx, fill: 'var(--bg)', stroke: on ? 'var(--focus)' : 'none', 'stroke-width': on ? L.selSw : L.sw, class: 'block' + (on ? ' sel' : '') }),
    el('path', { d: 'M' + n2(x) + ' ' + y + 'H' + n2(cx - hw) + 'M' + n2(cx + hw) + ' ' + y + 'H' + n2(x + G.bw), stroke: 'var(--mut)', 'stroke-width': L.sw, class: 'lead' }),
    sym(d.type, cx, y, ss, col),
    txt(cx, y - dy, (big ? SHORT_NAME : ABBR)[d.type], { anchor: 'middle', size: fs }),
    txt(cx, y + dy, keyText(d), { anchor: 'middle', size: fs, fill: col, cls: 'keyv' }))];
  if(K.div || K.main.length > 1) s.push(removeBtn(k + ':' + i, 'Remove ' + blockName(k, i).toLowerCase(), x + G.bw, top));
  return s;
}
// A load box (L, A or B) at the end of a row.
function loadBox(G, b, y){
  const L = LY_C, zl = K[loadKey(b)], top = y - G.bh / 2, cx = G.loadX + G.Lk.loadW / 2, on = isSel('load') && K.sel.b === b;
  return btnG({ 'data-load': b, 'aria-pressed': on ? 'true' : 'false' }, 'Load' + (b === 'L' ? '' : ' ' + b) + ': ' + loadShort(zl).replace(INF, 'open'), { x: G.loadX, y: top, w: G.Lk.loadW, h: G.bh, rx: L.rx },
    el('rect', { x: G.loadX, y: top, width: G.Lk.loadW, height: G.bh, rx: L.rx, fill: 'var(--bg2)', stroke: on ? 'var(--focus)' : 'var(--txt)', 'stroke-width': on ? L.selSw : L.sw, class: 'load' }),
    txt(cx, y - L.loadDy, 'Load' + (b === 'L' ? '' : ' ' + b), { anchor: 'middle', size: G.div ? FS.small : FS.label }),
    txt(cx, y + L.loadDy, loadShort(zl), { anchor: 'middle', size: FS.small, id: 'loadVal' + (b === 'L' ? '' : b) }));
}
/* The splitter symbol inside the divider box (Douglas, 2026-10-23): the input line from port 1 splits at a point into two
   lines that run out to ports 2 (branch A) and 3 (branch B), arrows on the outputs, and each output's level in dB
   (|S21|², |S31|²): one "−3.0 dB" when the split is equal. */
function splitter(G, yM){
  const P = SPLIT, w = G.Lk.divW, x0 = G.divX, xs = x0 + P.xs * w, xb = x0 + P.xb * w, x1 = x0 + w, yA = G.rows.A, yB = G.rows.B, xl = x0 + P.xl * w;
  const Sd = dividerS(K.div.type, splitOf() / PCT), pa = cabs(Sd[1][0]) ** 2, pb = cabs(Sd[2][0]) ** 2, t = p => fmtDbVal(DB_POWER * Math.log10(p));   // an output's level in dB
  const head = y => arrowHead(x1 - P.headIn, y, 1, 0, P.headLen, P.headHalf, { fill: 'var(--txt)', class: 'shead' });   // the arrow on one output
  return [el('path', { d: 'M' + n2(x0) + ' ' + yM + 'H' + n2(xs) + 'L' + n2(xb) + ' ' + yA + 'H' + n2(x1) + 'M' + n2(xs) + ' ' + yM + 'L' + n2(xb) + ' ' + yB + 'H' + n2(x1),
    fill: 'none', stroke: 'var(--txt)', 'stroke-width': P.sw, 'stroke-linejoin': 'round', class: 'split' }), head(yA), head(yB),
    Math.abs(pa - pb) < P.eqTol ? txt(xl, yM, t(pa), { anchor: 'middle', size: FS.small, id: 'divDb' })
      : [txt(xl, yM - P.labDy, t(pa), { anchor: 'middle', size: FS.small, fill: 'var(--s21)', id: 'divDbA' }), txt(xl, yM + P.labDy, t(pb), { anchor: 'middle', size: FS.small, fill: 'var(--s12)', id: 'divDbB' })]];
}
// The circuit: source, wires, blocks, the divider and its branches, loads, and a "+" at every junction with room.
function drawCircuit(G){
  const L = LY_C, yM = G.rows.M, on = isSel('src'), s = [];
  // wires first, so the boxes sit on them
  s.push(el('line', { x1: G.x0, y1: yM, x2: G.div ? G.divX : G.loadX, y2: yM, stroke: 'var(--mut)', 'stroke-width': L.sw, class: 'wire' }));
  if(G.div) ['A', 'B'].forEach(k => { s.push(el('line', { x1: G.after, y1: G.rows[k], x2: G.loadX, y2: G.rows[k], stroke: 'var(--mut)', 'stroke-width': L.sw, class: 'wire' })); });
  s.push(btnG({ 'data-src': 1, 'aria-pressed': on ? 'true' : 'false' }, 'Source: ' + fmtMag(K.vsMag) + ' V, Zs ' + zField(K.zs) + ' Ω' + (on ? ' (selected)' : ''), { cx: G.srcX, cy: yM, r: G.Lk.srcR },
    el('circle', { cx: G.srcX, cy: yM, r: G.Lk.srcR, fill: 'var(--panel)', stroke: on ? 'var(--focus)' : 'var(--txt)', 'stroke-width': on ? L.selSw : L.srcSw, class: 'src' }),
    el('path', { d: 'M' + n2(G.srcX - L.srcWaveX) + ' ' + n2(yM) + L.srcWave, fill: 'none', stroke: 'var(--txt)', 'stroke-width': L.srcSw })));
  s.push(txt(G.srcX, yM + G.Lk.srcR + L.srcLab, 'Source', { anchor: 'middle', fill: 'var(--mut)' }));
  K.main.forEach((_, i) => { s.push(blockBox(G, 'main', i, G.bxM[i], yM)); });
  if(G.div){
    const top = G.rows.A - G.bh / 2, bot = G.rows.B + G.bh / 2, cx = G.divX + G.Lk.divW / 2, on2 = isSel('div');
    s.push(btnG({ 'data-div': 1, 'aria-pressed': on2 ? 'true' : 'false' }, 'Power divider: ' + DIV_NAME[K.div.type] + ', ' + splitOf() + ' / ' + (PCT - splitOf()) + ' %' + (on2 ? ' (selected)' : ''),
      { x: G.divX, y: top, w: G.Lk.divW, h: bot - top, rx: L.rx },
      el('rect', { x: G.divX, y: top, width: G.Lk.divW, height: bot - top, rx: L.rx, fill: 'var(--panel)', stroke: on2 ? 'var(--focus)' : 'var(--txt)', 'stroke-width': on2 ? L.selSw : L.sw, class: 'divbox' }),
      splitter(G, yM), txt(cx, top + L.divLab, DIV_SHORT[K.div.type], { anchor: 'middle', size: FS.small, id: 'divType_t' }),
      txt(cx, bot - L.divLab, splitOf() + ' / ' + (PCT - splitOf()) + ' %', { anchor: 'middle', size: FS.small, id: 'divSplit_t' })));
    s.push(removeBtn('div', 'Remove the divider (branch A joins the chain)', G.divX + G.Lk.divW, top));
    ['A', 'B'].forEach(k => { K[k].forEach((_, i) => { s.push(blockBox(G, k, i, G.br[k].bx[i], G.rows[k])); }); s.push(loadBox(G, k, G.rows[k])); });
  } else s.push(loadBox(G, 'L', yM));
  // a "+" at every junction where a block can still go (on the chain before a divider also when only the divider can)
  const nM = K.main.length;
  if(canAdd('main') || !K.div) G.jM.forEach((x, j) => { s.push(plusBtn('main', j, x, yM, j === 0 ? 'before block 1' : j === nM ? 'after block ' + nM : 'between blocks ' + j + ' and ' + (j + 1))); });
  if(G.div) ['A', 'B'].forEach(k => { if(canAdd(k)) G.br[k].jx.forEach((x, j) => { s.push(plusBtn(k, j, x, G.rows[k], 'in branch ' + k + (j === 0 ? ' after the divider' : ' after its block ' + j))); }); });
  return s;
}
// The x of the marker frequency on a plot from x0 to x1.
const markerX = (x0, x1) => x0 + (x1 - x0) * (K.fm - K.f1) / (K.f2 - K.f1);
// dB values of a ratio series (null where the power is ≤ 0: no dB value).
const dbList = v => v.map(dbPow);
// The highest finite dB in lists of ratios (or lo when none).
const dbMax = (lists, lo) => Math.max(lo, ...[].concat(...lists).map(dbPow).filter(d => d !== null && isFinite(d)));
/* The power spectrum at one junction: P/ref in dB across the band (MINI_SPAN dB tall, one scale for every junction),
   filled, with the marker frequency; its label (where and the value at the marker) above or below the frame, and a
   dashed leader to the wire. Values beyond the scale run dotted along the frame's edge (clipped). */
function mini(o){
  // x of sweep point i
  const { x, w, y, h: mh, v, rng, name, id, above, wireY } = o, ax = dbAxis(rng[0], rng[1], y, y + mh), xs = i => x + w * i / (NPTS - 1);
  const db = dbList(v), pts = db.map((d, i) => [xs(i), d]), sp = seriesPaths(pts, ax);
  const fill = 'M' + n2(x) + ' ' + n2(y + mh) + pts.map(([px, d]) => 'L' + n2(px) + ' ' + n2(d === null ? y + mh : ax.yDb(d))).join('') + 'L' + n2(x + w) + ' ' + n2(y + mh) + 'Z';
  const atV = o.at !== undefined ? o.at : v[Math.round((K.fm - K.f1) / (K.f2 - K.f1) * (NPTS - 1))], atDb = dbPow(atV), xm = markerX(x, x + w);
  return [el('line', { x1: x + w / 2, y1: above ? y + mh : wireY, x2: x + w / 2, y2: above ? wireY : y, stroke: 'var(--line)', 'stroke-width': MINI.frameSw, 'stroke-dasharray': DASH_C.leader, class: 'leader', 'pointer-events': 'none' }),
    el('rect', { x, y, width: w, height: mh, fill: 'var(--bg2)', stroke: 'var(--line)', 'stroke-width': MINI.frameSw, class: 'mini' }),
    el('path', { d: fill, fill: 'var(--s21)', 'fill-opacity': MINI.fillOp, stroke: 'none', class: 'spec' }),
    el('path', { d: sp.d || 'M0 0', fill: 'none', stroke: 'var(--s21)', 'stroke-width': MINI.sw, class: 'specline', 'data-q': id, 'data-v': atDb === null ? null : dataV(atDb) }),
    sp.c ? el('path', { d: sp.c, fill: 'none', stroke: 'var(--s21)', 'stroke-width': MINI.sw, 'stroke-dasharray': CLIP_DASH, class: 'clipped' }) : null,
    el('line', { x1: xm, y1: y, x2: xm, y2: y + mh, stroke: 'var(--txt)', 'stroke-width': MINI.frameSw, 'stroke-dasharray': DASH_C.miniMark, class: 'mmark' }),
    txt(x + w / 2, above ? y - MINI.labUp : y + mh + MINI.labDn, name + ' ' + ratioText(atV), { anchor: 'middle', size: FS.small, id, cls: 'minil' })];
}
// The spectra at every junction (minis), placed under the cascade, or above the chain and branch A and under branch B.
function drawMinis(G, sw, atM){
  const top = DECADE * Math.ceil((dbMax(G.div ? sw.M.concat(sw.A, sw.B) : sw.M, 0) + 1) / DECADE), rng = [top - MINI_SPAN, top];
  const w = Math.min(MINI.wMax, G.pitch - MINI.gap), lo = LY_C.edge, hi = G.W - LY_C.edge, nM = K.main.length;
  const cl = cx => Math.min(hi - w / 2, Math.max(lo + w / 2, cx)) - w / 2;   // a spectrum's left edge, kept inside the drawing
  // a junction's name: "in", "1|2", "load", "div in", "A in", "A1|2", "load A"
  const name = (k, j, n) => (k === 'main' ? (j === 0 ? 'in' : j === n ? (G.div ? 'div in' : 'load') : j + '|' + (j + 1)) : (j === n ? 'load ' + k : j === 0 ? k + ' in' : k + j + '|' + (j + 1)));
  if(!G.div){ const m = G.Lk.miniC;
    return G.jM.map((jx, j) => mini({ x: cl(jx), w, y: m.top, h: m.h, v: sw.M[j], rng, name: name('main', j, nM), id: 'specM' + j, above: false, wireY: G.rows.M, at: atM.M[j] })); }
  const m = G.Lk.miniD;
  return [G.jM.map((jx, j) => mini({ x: cl(jx), w, y: m.top, h: m.h, v: sw.M[j], rng, name: name('main', j, nM), id: 'specM' + j, above: true, wireY: G.rows.M, at: atM.M[j] })),
    ['A', 'B'].map(k => G.br[k].jx.map((jx, j) => mini({ x: cl(jx), w, y: k === 'A' ? m.top : m.topB, h: m.h, v: sw[k][j], rng, name: name(k, j, K[k].length),
      id: 'spec' + k + j, above: k === 'A', wireY: G.rows[k], at: atM[k][j] })))];
}
// A plot series as its drawn line and its clipped part (dotted on the frame edge): pts [x, dB]; attrs for both.
function seriesEls(pts, ax, attrs){
  const sp = seriesPaths(pts, ax);
  return [el('path', Object.assign({ d: sp.d || 'M0 0', fill: 'none', class: 'curve' }, attrs)),
    sp.c ? el('path', Object.assign({}, attrs, { d: sp.c, fill: 'none', 'stroke-dasharray': CLIP_DASH, class: 'clipped', 'data-q': null, 'data-v': null })) : null];
}
/* The response across the band: power delivered to each load and reflected at the input, in dB of the reference
   (PLOT_SPAN dB tall), the marker frequency, frequency and dB ticks, the legend on the heading line. Clicking the plot
   moves the marker. */
function drawPlot(G, sw, y0){
  const P = PLOT, e = LY_C.edge, x0 = e + P.mL, x1 = G.W - e - P.mR, yt = y0 + P.mT, yb = G.H - e - P.mB, yh = y0 + P.head;
  if(yb - yt < P.minH) return null;
  const series = G.div ? [['load A', 'var(--s21)', sw.A[sw.A.length - 1], 'plotA'], ['load B', 'var(--s12)', sw.B[sw.B.length - 1], 'plotB', true], [REFL_NAME, 'var(--s11)', sw.refl, 'plotR']]
    : [['load', 'var(--s21)', sw.M[sw.M.length - 1], 'plotL'], [REFL_NAME, 'var(--s11)', sw.refl, 'plotR']];
  const top = DECADE * Math.ceil((dbMax(series.map(x => x[2]), PLOT_FLOOR) + 1) / DECADE), ax = dbAxis(top - PLOT_SPAN, top, yt, yb);
  // x of sweep point i; the marker's x
  const xs = i => x0 + (x1 - x0) * i / (NPTS - 1), xm = markerX(x0, x1);
  // a series with no dB value somewhere (a power ≤ 0, PPR-RFC-001) says so in its legend; those points are not drawn.
  // A frequency with no finite steady state is not drawn either (DEFECT-RFC-012): said once in the plot's frame, not in
  // each legend entry, so the legend keeps its width and stays inside the stage (VIS-RFC-010)
  const leg = series.map(([t, col, v, , dash]) => [t + (v.some(r => r < 0) ? ' (P < 0 not drawn)' : ''), col, AXIS.legendSw, dash ? DASH_C.seriesBLeg : null]);
  K.plot = { x0, x1 };
  return [headingIf(e, yh, 'Across the band · marker ' + fFull(K.fm), G.W - e - legendW(leg, P.leg[0], P.leg[1], P.leg[2]), P.leg[0]),
    legendRow(G.W - e, yh, leg, P.leg[0], P.leg[1], P.leg[2]),
    dbTicks(ax, x0, x1), plotFrame(x0, yt, x1, yb),
    P.xFr.map(t => mutedTxt(x0 + (x1 - x0) * t, yb + P.xLab, fText(K.f1 + (K.f2 - K.f1) * t), { anchor: t === 0 ? 'start' : t === 1 ? 'end' : 'middle' })),
    series.map(([, col, v, q, dash]) => seriesEls(dbList(v).map((d, i) => [xs(i), d]), ax, { stroke: col, 'stroke-width': P.curveSw, 'stroke-dasharray': dash ? DASH_C.seriesB : null, 'data-q': q })),
    el('line', { x1: xm, y1: yt, x2: xm, y2: yb, stroke: 'var(--txt)', 'stroke-width': P.markSw, 'stroke-dasharray': P.mkDash, class: 'marker', 'data-q': 'marker', 'data-v': K.fm }),
    noTrace([].concat(...series.map(x => x[2])), x0, x1, yt, yb, series.map(x => tracePts(dbList(x[2]).map((d, i) => [xs(i), d]), ax)), P.curveSw),
    el('rect', { x: x0, y: yt, width: x1 - x0, height: yb - yt, fill: 'none', 'pointer-events': 'all', 'data-plot': 1, class: 'plothit', 'aria-hidden': 'true' })];
}
// A drawn trace's points: [x, dB] pairs on axis ax → [x, y] (design units), null where the trace breaks (no value).
const tracePts = (pts, ax) => pts.map(([x, d]) => (d === null || d === undefined || Number.isNaN(d) ? null : [x, ax.yDb(d)]));
// Whether the segment (ax, ay)–(bx, by) meets the rectangle [l, r] × [t, b] (Liang–Barsky clipping of the segment).
function segHitsRect(ax, ay, bx, by, l, r, t, b){
  const dx = bx - ax, dy = by - ay; let u0 = 0, u1 = 1;
  for(const [p, q] of [[-dx, ax - l], [dx, r - ax], [-dy, ay - t], [dy, b - ay]]){
    if(p === 0){ if(q < 0) return false; continue; }
    const u = q / p;
    if(p < 0){ if(u > u1) return false; u0 = Math.max(u0, u); } else { if(u < u0) return false; u1 = Math.min(u1, u); }
  }
  return true;
}
// How many drawn segments of traces (lists of [x, y] points, null at a break) meet the rectangle { l, r, t, b }.
function traceHits(traces, q){
  let n = 0;
  for(const p of traces) for(let i = 1; i < p.length; i++) if(p[i - 1] && p[i] && segHitsRect(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], q.l, q.r, q.t, q.b)) n++;
  return n;
}
/* The words in a plot's frame when some or all of its values vals have no finite steady state (NaN, DEFECT-RFC-012): a
   plot that draws nothing says why on itself (VIS-RFC-011), on a clear box drawn after the marker and the traces so no
   stroke crosses the words (VIS-RFC-014); null when every value is defined. Nothing drawn: centred, NOTICE.fr of the way
   down. Some values drawn: the first place of NOTICE (fr, then alt; centred, left, right) where the box, widened by half
   the stroke sw and NOTICE.clear, meets no segment of traces (lists of [x, y], null at a break), so it hides no data
   (VIS-RFC-018); if no place is free, the one meeting the fewest segments. */
function noTrace(vals, x0, x1, yt, yb, traces, sw){
  const nan = vals.filter(v => Number.isNaN(v)).length;
  if(!nan) return null;
  const all = nan === vals.length, s = all ? NO_TRACE.all : NO_TRACE.some;
  const w = textW(s, FS.small) + 2 * NOTICE.padX, ht = fsz(FS.small) + 2 * NOTICE.padY;   // the clear box's size
  // the box's centre at place fx across the free width and height fy down the frame
  const at = (fx, fy) => ({ x: x0 + NOTICE.inset + w / 2 + (x1 - x0 - 2 * NOTICE.inset - w) * fx, y: yt + (yb - yt) * fy });
  let best = at(NOTICE.xs[0], NOTICE.fr);
  if(!all){ const m = sw / 2 + NOTICE.clear; let fewest = Infinity;
    for(const c of [NOTICE.fr, ...NOTICE.alt].flatMap(fy => NOTICE.xs.map(fx => at(fx, fy)))){
      const n = traceHits(traces, { l: c.x - w / 2 - m, r: c.x + w / 2 + m, t: c.y - ht / 2 - m, b: c.y + ht / 2 + m });
      if(n < fewest){ fewest = n; best = c; }
      if(!n) break; } }
  return el('g', { class: 'notice' }, el('rect', { x: best.x - w / 2, y: best.y - ht / 2, width: w, height: ht, fill: 'var(--bg)', class: 'noticebg' }),
    txt(best.x, best.y, s, { anchor: 'middle', size: FS.small, cls: 'notrace', fill: 'var(--txt)' }));
}
// The divider's symbol on the chain plot's axis at (xd, y).
function divSym(xd, y){
  const Q = DIV_SYM;
  return el('g', { class: 'sym', 'data-sym': 'div' }, el('rect', { x: xd - Q.hw, y: y - Q.hh, width: 2 * Q.hw, height: 2 * Q.hh, rx: Q.rx, fill: 'var(--bg)', stroke: 'var(--txt)', 'stroke-width': SYM.sw }),
    el('path', { d: 'M' + n2(xd - Q.hw) + ' ' + y + 'H' + n2(xd - Q.xs) + 'L' + n2(xd + Q.xb) + ' ' + (y - Q.dy) + 'H' + n2(xd + Q.hw) + 'M' + n2(xd - Q.xs) + ' ' + y + 'L' + n2(xd + Q.xb) + ' ' + (y + Q.dy) + 'H' + n2(xd + Q.hw),
      fill: 'none', stroke: 'var(--txt)', 'stroke-width': Q.sw }));
}
/* The power along the chain (dB of the reference) after each stage, as in a cascade-analysis chart, one line per
   frequency: N_FREQ frequencies evenly across the band (coloured from the band's start to its stop) and the marker
   frequency (bold, with dots), so the frequencies are seen to separate as they pass the stages. The stages' symbols run
   along the axis; with a divider each line splits into branch A (solid) and branch B (dotted). */
function drawChainPlot(G, chain, atM, y0){
  const P = PLOT, e = LY_C.edge, nM = K.main.length, nBr = G.div ? Math.max(K.A.length, K.B.length) : 0, steps = G.div ? nM + 1 + nBr : nM;
  const x0 = e + P.mL, x1 = G.W - e - P.mR, yt = y0 + P.mT, yb = G.H - e - P.mBc[G.div ? 1 : 0], yh = y0 + P.head;
  if(yb - yt < P.minH) return null;
  const xs = i => x0 + P.inset + (x1 - x0 - 2 * P.inset) * i / Math.max(1, steps);   // x of stage boundary i
  const fl = chain.map((a, i) => Object.assign({}, a, { col: 'var(--f' + i + ')', q: 'F' + i }));
  fl.push(Object.assign({}, atM, { f: K.fm, col: 'var(--txt)', q: '', marker: true }));
  // one frequency's points [x, ratio, dot id] along the chain and (with a divider) its two branches
  const paths = a => { const p = { M: a.M.map((v, j) => [xs(j), v, 'chainM' + j]) };
    if(G.div) ['A', 'B'].forEach(k => { p[k] = [[xs(nM), a.M[nM]]].concat(a[k].map((v, j) => [xs(nM + 1 + j), v, 'chain' + k + j])); });
    return p; };
  const all = [].concat(...fl.map(a => [].concat(a.M, a.A, a.B))).map(dbPow).filter(d => d !== null && isFinite(d));
  const top = DECADE * Math.ceil((Math.max(0, ...all) + 1) / DECADE), bot = Math.max(top - CHAIN_SPAN[1], Math.min(top - CHAIN_SPAN[0], DECADE * Math.floor((Math.min(...all, 0) - 1) / DECADE)));
  const ax = dbAxis(bot, top, yt, yb);
  // legend: each frequency in its colour (the unit on the last), the marker, and (with a divider) B dotted
  const leg = fl.map((a, i) => [a.marker ? 'marker ' + fFull(K.fm) : i === N_FREQ - 1 ? fText(a.f) : String(+(a.f / FU[K.fu]).toPrecision(F_SIG)), a.col, a.marker ? P.chainSw[1] : P.chainSw[0], null]);
  if(G.div) leg.push(['B dotted', 'var(--mut)', P.chainSw[1], DASH_C.branchBLeg]);
  const s = [headingIf(e, yh, 'Along the chain', G.W - e - legendW(leg, P.legC[0], P.legC[1], P.legC[2]), P.legC[0]),
    legendRow(G.W - e, yh, leg, P.legC[0], P.legC[1], P.legC[2]), dbTicks(ax, x0, x1)];
  for(let i = 0; i <= steps; i++) s.push(el('line', { x1: xs(i), y1: yt, x2: xs(i), y2: yb, stroke: 'var(--line)', 'stroke-width': AXIS.gridSw, 'stroke-dasharray': DASH_C.grid, class: 'grid' }));
  s.push(plotFrame(x0, yt, x1, yb));
  // one line through points p (dB), colour col, width w, dotted (branch B), data-q q; data-v its last value in dB
  const line = (p, col, w, dot, q) => { const db = p.map(([x, v]) => [x, dbPow(v)]), last = db[db.length - 1][1];
    return seriesEls(db, ax, { stroke: col, 'stroke-width': w, 'stroke-dasharray': dot ? DASH_C.branchB : null, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-q': q, 'data-v': last === null || !isFinite(last) ? null : dataV(last) }); };
  // the marker line's dots, each with its dB value (none where the power is ≤ 0)
  const dots = p => p.filter(x => x[2]).map(([x, v, q]) => { const d = dbPow(v);
    return d === null ? null : el('circle', { cx: x, cy: ax.yDb(d), r: P.dotR, fill: 'var(--txt)', stroke: 'var(--bg)', 'stroke-width': P.dotSw, class: 'cdot', 'data-q': q, 'data-v': dataV(d) }); });
  fl.forEach(a => { const p = paths(a), w = a.marker ? P.chainSw[1] : P.chainSw[0], q = 'chainLine' + a.q;
    s.push(line(p.M, a.col, w, false, q + 'M'));
    if(G.div) s.push(line(p.A, a.col, w, false, q + 'A'), line(p.B, a.col, w, true, q + 'B'));
    if(a.marker) s.push(dots(p.M), G.div ? [dots(p.A), dots(p.B)] : null); });
  // the drawn lines as points (dB), for the notice to keep clear of them; the marker line's dots sit on its points, so
  // the clearance is the dot's radius and outline
  const traces = [].concat(...fl.map(a => { const p = paths(a); return [p.M, p.A, p.B].filter(Boolean).map(q => tracePts(q.map(([x, v]) => [x, dbPow(v)]), ax)); }));
  s.push(noTrace([].concat(...fl.map(a => [].concat(a.M, a.A || [], a.B || []))), x0, x1, yt, yb, traces, 2 * P.dotR + P.dotSw));
  // the stages' symbols under the axis, between their two points (names under them when there is no divider)
  const mid = i => (xs(i) + xs(i + 1)) / 2, yS = yb + P.symRow[0], yS2 = yb + P.symRow[1];
  K.main.forEach((d, i) => { s.push(sym(d.type, mid(i), yS, P.symS, 'var(--txt)')); if(!G.div) s.push(mutedTxt(mid(i), yb + P.symLab, ABBR[d.type], { anchor: 'middle' })); });
  if(G.div){
    s.push(divSym(mid(nM), yS));
    K.A.forEach((d, i) => { s.push(sym(d.type, mid(nM + 1 + i), yS, P.symS, 'var(--txt)')); });
    K.B.forEach((d, i) => { s.push(sym(d.type, mid(nM + 1 + i), yS2, P.symS, 'var(--txt)')); });
    if(K.A.length || K.B.length) s.push(mutedTxt(mid(nM + 1) - P.abIn, yS, 'A', { anchor: 'end' }), mutedTxt(mid(nM + 1) - P.abIn, yS2, 'B', { anchor: 'end' })); }
  return s;
}
// The whole Cascade drawing (W: the drawing's width in design units).
function drawCascade(H, W){
  W = Math.max(DESIGN_W, W || DESIGN_W);
  const G = geoC(H, W), c = sweepCached(), atM = ratiosOf(solveAt(K.fm)), y0 = G.div ? G.Lk.plotD : G.Lk.plotC;
  K.geo = G; K.plot = null;
  return svgRoot(H, 'Cascade: the circuit, the band\'s spectrum at each junction and the response across the band', [
    el('g', { transform: G.dy ? 'translate(0 ' + n2(G.dy) + ')' : null, class: 'circuit' }, drawMinis(G, c.sw, atM), drawCircuit(G)),
    K.plotMode === 'chain' ? drawChainPlot(G, c.chain, atM, y0) : K.plotMode === 'band' ? drawPlot(G, c.sw, y0) : null], W, 'group');
}
// ── END DRAWING ───────────────────────────────────────────────

// ── INTERACTION ───────────────────────────────────────────────
// Select a block, the source, a load or the divider (its editor opens in the panel).
function select(s){ K.sel = s; K.menu = false; redraw(true); }
// Keep the selection on something that exists.
function fixSel(){
  const s = K.sel;
  if(s.k === 'div' && !K.div) K.sel = { k: 'src' };
  else if(s.k === 'load' && (s.b === 'L') === !!K.div) K.sel = { k: 'load', b: K.div ? 'A' : 'L' };
  else if(['main', 'A', 'B'].includes(s.k)){ const l = listOf(s.k); if(!l || !l.length || (s.k !== 'main' && !K.div)) K.sel = { k: 'src' }; else K.sel = { k: s.k, i: Math.min(s.i, l.length - 1) }; }
}
// Remove block "k:i" (a single cascade keeps one block), or the divider ("div": branch A joins the chain, B goes).
function removeAt(key){
  if(key === 'div'){ K.main = K.main.concat(K.A); if(!K.main.length) K.main.push(newBlock('thru'));
    K.zl = K.zlA; K.div = null; K.A = []; K.B = []; }
  else { const [k, i] = key.split(':'); if(!K.div && K.main.length <= 1) return; listOf(k).splice(+i, 1); }
  K.menu = false; fixSel(); redraw(true);
}
/* Insert at the open "+": a block of the type, or a power divider at junction j of the chain: the blocks after j become
   branch A, branch B starts as a copy of them, and the load is copied to both branches. */
function addBlock(type){
  if(K.menu === false) return;
  const [k, js] = K.menu.split(':'), j = +js;
  if(type === 'div'){ if(K.div || k !== 'main') return;
    const tail = K.main.splice(j);
    K.A = tail; K.B = tail.map(d => JSON.parse(JSON.stringify(d))); K.zlA = K.zl; K.zlB = { z: C(K.zl.z.re, K.zl.z.im), inf: K.zl.inf };
    K.div = { type: 'wilkinson', split: EQUAL_SPLIT }; K.sel = { k: 'div' }; }
  else { if(!canAdd(k)) return; listOf(k).splice(j, 0, newBlock(type)); K.sel = { k, i: j }; }
  K.menu = false; redraw(true);
}
/* A click on the response plot: the marker moves to the nearest swept frequency (DEFECT-RFC-011: the Results then
   read exactly the frequency drawn, not a pixel-quantised one). */
function plotClick(g, ev){
  const sv = g.ownerSVGElement, p = sv.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(sv.getScreenCTM().inverse()), fr = Math.min(1, Math.max(0, (q.x - K.plot.x0) / (K.plot.x1 - K.plot.x0)));
  K.fm = bandF(Math.round(fr * (NPTS - 1)), NPTS); redraw(false);
}
// A click or Enter/Space on the drawing: select, remove, "+", or (a click) move the marker. Returns true when handled.
function cascadeActivate(t, ev){
  const g = t.closest && t.closest('[data-blk],[data-del],[data-add],[data-src],[data-load],[data-div],[data-plot]'); if(!g) return false;
  const ds = g.dataset;
  if(ds.del !== undefined) removeAt(ds.del);
  else if(ds.blk !== undefined){ const [k, i] = ds.blk.split(':'); select({ k, i: +i }); }
  else if(ds.add !== undefined){ K.menu = K.menu === ds.add ? false : ds.add; redraw(true); }
  else if(ds.src !== undefined) select({ k: 'src' });
  else if(ds.load !== undefined) select({ k: 'load', b: ds.load });
  else if(ds.div !== undefined) select({ k: 'div' });
  else { if(!ev || ev.type !== 'click' || !K.plot) return false; plotClick(g, ev); }
  return true;
}
/* The "+" menu: an HTML list of block types (and the power divider, on the chain) under the "+" it was opened from.
   Positioned through the CSSOM (no inline style attribute, so a hash-only style-src CSP can apply; CQ-RFC-002). */
function addMenu(){
  if(K.menu === false || !K.geo) return null;
  const L = LY_C, [k, j] = K.menu.split(':'), G = K.geo, px = k === 'main' ? G.jM[+j] : G.br[k] && G.br[k].jx[+j], py = G.rows[k === 'main' ? 'M' : k];
  if(px === undefined) return null;
  const b = drawBox(), items = (canAdd(k) ? PRESETS.map(t => [t, PRESET_NAME[t]]) : []).concat(k === 'main' && !K.div ? [['div', 'Power divider (split here)']] : []);
  const m = h('div', { cls: 'addmenu', attrs: { role: 'menu', 'aria-label': 'Add a block' } },
    items.map(([t, name]) => h('button', { type: 'button', id: 'add_' + t, text: name, attrs: { role: 'menuitem' }, onclick: () => addBlock(t) })));
  m.style.left = n2(b.off + b.s * Math.min(Math.max(px - L.menuDx, L.edge), G.W - L.menuW)) + 'px';
  m.style.top = n2(b.s * (py + G.dy + L.menuDy)) + 'px';
  return m;
}
// ── END INTERACTION ───────────────────────────────────────────

// ── PANEL ─────────────────────────────────────────────────────
/* A validated text field (v1.1.0). parse(text) returns the value, null (not a value of the field's kind: the message
   says what is expected, o.err) or refuse(cause) (a value the model cannot take: the message names the cause,
   DEFECT-RFC-012, -013); ok(v) stores it. Invalid text flags the field (red outline, aria-invalid and a message naming
   the cause) and the last valid value is kept. Text is bounded: the field takes at most INPUT_MAXLEN + 1 characters,
   and anything over INPUT_MAXLEN is refused (SEC-RFC-001). */
function tfield(o){
  const msg = errSpan(o.id);
  const inp = h('input', { type: 'text', id: o.id, value: o.text, spellcheck: false, autocomplete: 'off', maxLength: INPUT_MAXLEN + 1, attrs: { 'aria-describedby': o.id + 'Err' } });
  inp.addEventListener('input', () => {
    const long = inp.value.length > INPUT_MAXLEN, v = long ? null : o.parse(inp.value), bad = v === null || v === undefined || (typeof v === 'object' && REFUSED in v);
    const why = long ? 'too long (over ' + INPUT_MAXLEN + ' characters)' : bad && v ? v[REFUSED] : 'not ' + (o.err || 'a valid value');
    markInput(inp, msg, bad ? 'Refused: ' + why + '; keeping the last valid value' : '');
    if(!bad){ o.ok(v); redraw(!!o.full); }
  });
  return h('label', { cls: 'f', htmlFor: o.id }, h('span', {}, ...o.label), inp, msg);
}
/* A validated number box with its label and unit on one row and its refusal message under it. lim() gives the current
   { min, max, integer }; kept() the value in use (for the message). */
function numField(id, label, value, unit, lim, ok, kept){
  const b = numBox({ id, label: label + (unit ? ' (' + unit + ')' : ''), value, limits: () => Object.assign({ unit }, lim()), kept, onok: v => { ok(v); redraw(false); } });
  return h('div', {}, h('div', { cls: 'nrow' }, h('label', { htmlFor: id, text: label }), b.inp, h('span', { cls: 'unit', text: unit })), b.msg);
}
// A real number (true minus sign accepted), or null.
function parseReal(text){ const c = parseComplex(text, 'deg'); return c && c.im === 0 ? c.re : null; }
// A parse result refusing a well-formed entry the model cannot take, with the cause in words (see tfield).
const refuse = cause => ({ [REFUSED]: cause });
// Whether impedance z (a load object; an open never is) equals −z0 for the real reference z0 (CQ-RFC-026: one test).
const isMinusZ0 = (z, z0) => !!z && !z.inf && cabs(cadd(z.z, C(z0, 0))) <= EPS_ZERO;
/* Why Z = −Z0 is refused, for the impedance named name ("Z_s", "Z_L", "Z_LA"; its reflection Γ_s, Γ_L, Γ_LA): the wave
   model referenced to Z0 cannot represent it (PPR-RFC-J5 A; not a claim about the circuit, and no advice to change Z0,
   which would re-reference the blocks: a different circuit, PPR-RFC-018). One wording for every box (CQ-RFC-026). */
const minusZ0 = name => 'Γ' + name.slice(1) + ' would be infinite (' + name + ' = −Z_0), which the wave model referenced to Z_0 cannot represent';
/* An impedance entry for the source or a load (DEFECT-RFC-012, -013, -016): refused when |Z| is over Z_MAX (the tool's
   input range, PPR-RFC-019) or Z = −Z0 (the reflection referenced to Z0 is infinite). name: "Z_s", "Z_L", "Z_LA" … */
function checkZ(z, name){
  if(!z || z.inf) return z;
  if(cabs(z.z) > Z_MAX) return refuse('|' + name + '| above ' + Z_MAX_TEXT + ' (the largest impedance this tool accepts' + (name === 'Z_s' ? ')' : '; type open for an open circuit)'));
  if(isMinusZ0(z, K.z0)) return refuse(minusZ0(name));
  return z;
}
// A Cascade S entry: refused above S_ENTRY_MAX, the amplifier block's largest gain as a magnitude (DEFECT-RFC-013, CQ-RFC-024).
const checkS = c => (c && cabs(c) > S_ENTRY_MAX ? refuse('|S| above ' + S_ENTRY_MAX + ' (' + AMP_G_MAX_DB + ' dB, the largest gain a Cascade block takes)') : c);
/* A reference impedance Z0, refused when it would make the reflection of a typed impedance in the circuit infinite
   (Z = −Z0, DEFECT-RFC-012): Z_s, and Z_L without a divider or Z_LA and Z_LB with one (the single load is not in the
   circuit while a divider is, DEFECT-RFC-018 = CQ-RFC-025). */
function checkZ0(text){
  const z0 = parseZ0(text); if(z0 === null) return null;
  // the typed impedances in the circuit, [load object, name]
  const used = [[zLoad(K.zs), 'Z_s']].concat(K.div ? [[K.zlA, 'Z_LA'], [K.zlB, 'Z_LB']] : [[K.zl, 'Z_L']]);
  const hit = used.find(([z]) => isMinusZ0(z, z0));
  return hit ? refuse(minusZ0(hit[1])) : z0;
}
// Label pieces: "Z" with subscript "s" and so on.
const sb = (base, sub, rest) => [base, h('sub', { text: sub }), rest || ''];
// A segmented button group.
function segGroup(label, items, cur, onpick){
  return h('div', { cls: 'seg', attrs: { role: 'group', 'aria-label': label } }, items.map(([v, t]) => pbtn('seg_' + v, t, v === cur, () => onpick(v))));
}
// A key/value table.
function kv(rows){ return h('table', { cls: 'res' }, rows.map(([k, v]) => h('tr', {}, h('td', {}, [].concat(k).flatMap(x => (typeof x === 'string' ? subNodes(x) : [x]))), h('td', { cls: 'v' }, subNodes(v))))); }
// The S entry fields of the selected block, at the marker frequency.
const S_FIELDS = ['s11', 's12', 's21', 's22'];
/* The selected block's editor: type, its parameters, and its four S entries at the marker frequency (editing one turns
   the block into Custom with those values, as in v1.1.0). */
function blockEditor(){
  const { k, i } = K.sel, d = K[k][i];
  const typeSel = h('select', { id: 'kType', attrs: { 'aria-label': blockName(k, i) + ' type' }, onchange: e => {
    const t = e.target.value; K[k][i] = t === 'custom' ? { type: t, p: {}, S: devS(d, K.fm) } : newBlock(t); redraw(true); } },
    PRESETS.map(t => h('option', { value: t, text: PRESET_NAME[t], selected: t === d.type })));
  const prm = d.type === 'custom' ? [] : PARAMS[d.type].map(([key, label, u, , mn, mx]) => {
    const isF = u === 'f', unit = isF ? K.fu : u, val = isF ? d.p[key] / FU[K.fu] : d.p[key];
    // the parameter's limits now: a frequency above 0 and below F_MAX, the order a whole number, others their range
    const lim = () => (isF ? { min: 0, minOpen: true, max: F_MAX / FU[K.fu] } : { min: mn, max: mx, integer: key === 'n' });
    return numField('kp_' + key, label, val, unit, lim, v => { d.p[key] = isF ? v * FU[K.fu] : v; }, () => boxNum(isF ? d.p[key] / FU[K.fu] : d.p[key])); });
  const S = devS(d, K.fm);
  const grid = h('div', { cls: 'sg' }, S_FIELDS.map(key => tfield({ id: 'k' + key, label: [h('span', { cls: key, text: S_NAME[key] })], text: polarField(S[key]), parse: t => checkS(parseComplex(t, K.unit)), err: 'a complex number',
    full: d.type !== 'custom', ok: v => { const cur = K[k][i]; if(cur.type !== 'custom'){ K[k][i] = { type: 'custom', p: {}, S: Object.assign(devS(cur, K.fm), { [key]: v }) }; } else cur.S[key] = v; } })));
  return [h('div', { cls: 'sec', id: 'kTitle', text: blockName(k, i) + ' · ' + PRESET_NAME[d.type] }),
    h('div', { cls: 'nrow' }, h('label', { htmlFor: 'kType', text: 'Type' }), typeSel), ...prm,
    h('div', { cls: 'cap', id: 'kAt', text: 'S at ' + fFull(K.fm) + (d.type === 'custom' ? '' : ' (editing one makes the block Custom)') }), grid, note(PRESET_NOTE[d.type])];
}
// The source and reference editor: V_s, Z_s and Z0.
function srcEditor(){
  return [h('div', { cls: 'sec', id: 'kTitle', text: 'Source and reference' }),
    tfield({ id: 'vsMag', label: sb('V', 's', ' magnitude (peak, V)'), text: String(K.vsMag), parse: t => { const v = parseReal(t); return v === null || v < 0 ? null : v > VS_MAX ? refuse('above ' + VS_MAX + ' V peak (the largest source this tool accepts)') : v; },
      err: 'a real number ≥ 0', ok: v => { K.vsMag = v; } }),
    tfield({ id: 'vsAng', label: sb('V', 's', ' angle (' + (K.unit === 'rad' ? 'rad' : '°') + ')'), text: fieldNum(K.unit === 'rad' ? +(K.vsAng / DEG).toFixed(FIELD_DEC_RAD) : K.vsAng),
      parse: parseReal, err: 'a real number', ok: v => { K.vsAng = K.unit === 'rad' ? v * DEG : v; } }),
    tfield({ id: 'zs', label: sb('Z', 's', ' source impedance (Ω)'), text: zField(K.zs), parse: t => { const c = parseComplex(t, K.unit), z = c && checkZ(zLoad(c), 'Z_s'); return z && z.z ? z.z : z; },
      err: 'a complex impedance, e.g. 50 or 25+j10', ok: v => { K.zs = v; } }),
    tfield({ id: 'z0', label: subNodes('Z_0 reference impedance (Ω, real ' + Z0_MIN + '–' + Z0_MAX + ')'), text: String(K.z0), parse: checkZ0, err: 'a real value from ' + Z0_MIN + ' to ' + Z0_MAX + ' Ω', ok: v => { K.z0 = v; } }),
    note('Impedances: 50, 75+j30. S entries: 0.5∠−90 or 0.2+j0.1. Load: open, short.')];
}
// A load editor: Z_L text field plus Matched, Short and Open.
function loadEditor(){
  const b = K.sel.b, key = loadKey(b), cur = K[key];
  const set = zl => { K[key] = zl; redraw(true); };   // set this load and rebuild the panel (the pressed button changes)
  const pressed = { lMatch: !cur.inf && cur.z.re === K.z0 && cur.z.im === 0, lShort: !cur.inf && cur.z.re === 0 && cur.z.im === 0, lOpen: cur.inf };
  return [h('div', { cls: 'sec', id: 'kTitle', text: b === 'L' ? 'Load' : 'Load ' + b }),
    tfield({ id: 'zl', label: sb('Z', b === 'L' ? 'L' : 'L' + b, ' load impedance (Ω)'), text: loadField(cur), parse: t => checkZ(parseLoad(t, K.unit), b === 'L' ? 'Z_L' : 'Z_L' + b), err: 'an impedance, open or short', ok: v => { K[key] = v; } }),
    h('div', { cls: 'btnrow' }, pbtn('lMatch', 'Matched', pressed.lMatch, () => set(zLoad(C(K.z0, 0)))), pbtn('lShort', 'Short', pressed.lShort, () => set(zLoad(ZERO))),
      pbtn('lOpen', 'Open', pressed.lOpen, () => set(OPEN_LOAD)))];
}
// The divider editor: type, split (fixed 50 % for resistive and T-junction), the type's note, and Remove.
function divEditor(){
  const fixed = !!DIV_EQUAL_ONLY[K.div.type];
  const sel = h('select', { id: 'divType', onchange: e => { K.div.type = e.target.value; redraw(true); } },
    Object.keys(DIV_NAME).map(t => h('option', { value: t, text: DIV_NAME[t], selected: t === K.div.type })));
  const sl = slider({ id: 'split', label: 'Power split into branch A' + (fixed ? ' (fixed)' : ''), min: SPLIT_MIN, max: SPLIT_MAX, step: 1, value: fixed ? EQUAL_SPLIT : K.div.split, unit: '%',
    fmt: x => 'A ' + x + ' percent, B ' + (PCT - x) + ' percent', onset: x => { K.div.split = x; redraw(false); } });
  if(fixed) sl.querySelectorAll('input').forEach(x => { x.disabled = true; });
  return [h('div', { cls: 'sec', id: 'kTitle', text: 'Power divider' }), h('div', { cls: 'nrow' }, h('label', { htmlFor: 'divType', text: 'Type' }), sel), sl,
    note(DIV_NOTE[K.div.type] + ' Frequency-independent here.'), h('div', { cls: 'btnrow' }, h('button', { type: 'button', id: 'divRemove', text: 'Remove divider', onclick: () => removeAt('div') }))];
}
/* The band: centre ± span or start–stop (both kept: they describe the same band), the unit, the design frequency f0
   (line lengths and new filters), and the marker. Every limit is read when an entry is made (CQ-RFC-007): the marker
   box accepts any frequency inside the current band and refuses one outside it, naming the band. */
function bandEditor(){
  // half the band and its centre (Hz), read when used
  const u = FU[K.fu], cs = K.bandMode === 'cs', half = () => (K.f2 - K.f1) / 2, mid = () => (K.f1 + K.f2) / 2;
  // set the band to a..b (Hz) and keep the marker inside it
  const setBand = (a, b) => { K.f1 = a; K.f2 = b; K.fm = Math.min(K.f2, Math.max(K.f1, K.fm)); };
  /* a frequency box: cur() its value in use (Hz, read at entry: the refusal names it, CQ-RFC-020), limits [min, max,
     minOpen, maxOpen] (Hz) read at entry, store (Hz), and band(v) the band [a, b] (Hz) an entry v (Hz) would give, which
     must be wide enough to resolve (DEFECT-RFC-014) */
  const fld = (id, label, cur, lim, ok, band) => numField(id, label, cur() / u, K.fu, () => { const [mn, mx, minOpen, maxOpen] = lim();
    return { min: mn / u, max: mx / u, minOpen, maxOpen, also: v => narrow(band(v * u)) }; }, v => ok(v * u), () => boxNum(cur() / u));
  // why a band a..b (Hz) is refused: narrower than BAND_REL_MIN of its centre; null when it can be swept
  const narrow = ([a, b]) => (b - a >= BAND_REL_MIN * (a + b) / 2 ? null
    : 'span below ' + BAND_REL_TEXT + ' of the centre (' + fieldNum(boxNum(BAND_REL_MIN * (a + b) / 2 / u)) + ' ' + K.fu + ' here), too narrow to resolve');   // true minus in an exponent (D18.EQ4)
  const a = cs ? fld('bandC', 'Centre', mid, () => [half(), F_MAX, true, false], v => setBand(v - half(), v + half()), v => [v - half(), v + half()])
    : fld('bandS', 'Start', () => K.f1, () => [0, K.f2, true, true], v => setBand(v, K.f2), v => [v, K.f2]);
  const b = cs ? fld('bandW', 'Span', () => K.f2 - K.f1, () => [0, 2 * mid(), true, true], v => setBand(mid() - v / 2, mid() + v / 2), v => [mid() - v / 2, mid() + v / 2])
    : fld('bandE', 'Stop', () => K.f2, () => [K.f1, F_MAX, true, false], v => setBand(K.f1, v), v => [K.f1, v]);
  const unitSel = h('select', { id: 'fUnit', attrs: { 'aria-label': 'Frequency unit' }, onchange: e => { K.fu = e.target.value; redraw(true); } },
    Object.keys(FU).map(t => h('option', { value: t, text: t, selected: t === K.fu })));
  const mk = slider({ id: 'fm', label: 'Marker frequency', limits: () => ({ min: K.f1 / u, max: K.f2 / u }), step: 'any', value: K.fm / u, unit: K.fu, fmt: v => v + ' ' + K.fu,
    onset: v => { K.fm = v * u; redraw(false); } });
  return [h('div', { cls: 'sec', text: 'Frequency band sent through the circuit' }),
    h('div', { cls: 'nrow' }, h('span', { text: 'Plot' }), segGroup('Plot', [['chain', 'Along the chain'], ['band', 'Across the band'], ['off', 'Off']], K.plotMode, v => { K.plotMode = v; redraw(true); })),
    h('div', { cls: 'btnrow' }, segGroup('Band entry', [['cs', 'Centre ± span'], ['ss', 'Start – stop']], K.bandMode, v => { K.bandMode = v; redraw(true); }), unitSel),
    a, b, numField('f0', 'Design f0', K.f0 / u, K.fu, () => ({ min: 0, minOpen: true, max: F_MAX / u }), v => { K.f0 = v * u; }, () => boxNum(K.f0 / u)), mk,
    note('f0 sets line lengths (ℓ in λ at f0) and new filters.')];
}
// P_avs as text: undefined, with the reason, when |Γs| ≥ 1 (a lossless or negative-resistance source; CQ-RFC-014).
const pavsText = r => (isFinite(r.Pavs) ? fmtPow(r.Pavs) : UNDEF_TEXT + ': ' + gsReason(r) + ', no finite available power');
/* The power not accepted, P_avs − P_in, as text: a power (with its share of P_avs) only where it is one, 0 ≤ P_avs − P_in
   ≤ P_avs; with P_in < 0 the circuit returns power to the source and none is defined, no dB and no percentage
   (PPR-RFC-021). P_in above P_avs cannot occur for Re Z_s > 0 and is said, not hidden. */
function notAccepted(r){
  if(!isFinite(r.Pin)) return UNDEF_TEXT;
  if(r.Pin < 0) return NOT_ACCEPTED_NONE.back;
  const d = nearZero(r.Pavs - r.Pin, r.Pavs);
  if(d < 0) return NOT_ACCEPTED_NONE.over;
  return fmtPow(d) + (r.Pavs > 0 ? ', ' + fmtPct(d / r.Pavs) + ' of P_avs' : '');
}
/* Source and input-port rows. The input account closes (PPR-RFC-005): with a source not matched to Z0 the power the
   source could deliver but the circuit does not accept, P_avs − P_in, is shown and named as a power (PPR-RFC-015: the
   words "mismatch loss" mean the dB ratio of the slides); "reflected wave" is the Z0-referenced wave ½|b₁|², named as
   such (its definition is held, OD-10). */
function inputRows(r){
  const n0 = r.nodesM[0], mis = isFinite(r.Pavs) && cabs(r.Gs) > EPS_UNIT, gin = cfinite(r.Gin);
  return [[sb('Γ', 's'), polarU(r.Gs)], [sb('Γ', 'in'), polarU(r.Gin)], [sb('Z', 'in'), !gin ? UNDEF_TEXT : r.Zin ? fmtRect(r.Zin, DEC_MAG) + ' Ω' : INF + ' (open)'],
    ['input VSWR', gin ? fmtVswr(cabs(r.Gin)) : UNDEF_TEXT], [sb('V', '1'), polarU(n0.V, 'V')], [sb('I', 's'), polarU(n0.I, 'A')],
    [sb('P', 'in', ' into the circuit'), fmtPow(r.Pin, 'flows out of the circuit into the source')], [sb('P', 'avs', ' available'), pavsText(r)],
    ...(mis ? [[NOT_ACCEPTED, notAccepted(r)]] : []),
    ['reflected wave ½|b₁|² (re Z_0)', fmtPow(r.reflIn)]];
}
/* Load rows for a chain end: G_T ≤ 0 is never given a dB value (PPR-RFC-001); G_T = P_L/P_avs is undefined when P_avs is
   (|Γs| ≥ 1), and the ratio to the incident power is then shown under its own name (PPR-RFC-013, Pozar §12.1); with
   no finite steady state it is undefined (DEFECT-RFC-012). */
function loadRows(nodes, GL, r, tag){
  const n = nodes[nodes.length - 1], gt = n.P / refOf(r), pavsOk = isFinite(r.Pavs);
  // a power ratio as text: 4 decimals and its dB; none for a ratio ≤ 0
  const ratio = (x, neg) => (Number.isNaN(x) ? UNDEF_TEXT : x > 0 ? fx(x, DEC_GT) + ' (' + fmtDbVal(dbPow(x)) + ')' : x === 0 ? '0 (no power)' : fx(x, DEC_GT) + ' (' + neg + ': power flows out of the load; no dB value)');
  const gtText = pavsOk ? ratio(gt, 'G_T < 0') : UNDEF_TEXT + ': P_avs is undefined, ' + gsReason(r);
  return [[sb('Γ', 'L' + tag), polarU(GL)], ['load VSWR', cfinite(GL) ? fmtVswr(cabs(GL)) : UNDEF_TEXT], [sb('V', 'L' + tag), polarU(n.V, 'V')], [sb('I', 'L' + tag), polarU(n.I, 'A')],
    [sb('P', 'L' + tag, ' to the load'), fmtPow(n.P, 'flows out of the load: an active load')], [sb('G', 'T', tag ? ' (P_L' + tag + ' / P_avs)' : ' transducer gain'), gtText],
    ...(pavsOk ? [] : [[sb('P', 'L' + tag, ' / P⁺ (to the incident power)'), ratio(gt, 'ratio < 0')]])];
}
// Interface rows: power, and V and I, at each junction of a chain.
function nodeRows(nodes, names){
  return h('table', { cls: 'res nodes' }, nodes.map((n, j) => h('tr', {}, h('td', { text: names(j, nodes.length - 1) }),
    h('td', { cls: 'v' }, fmtPow(n.P, 'flows backward (toward the source)'), h('br'), 'V ' + polarU(n.V) + ' · I ' + polarU(n.I)))));
}
// The results at the marker frequency.
function resultsBox(){
  const r = solveAt(K.fm), out = [];
  if(r.pole) out.push(h('p', { cls: 'warn', id: 'poleNote', text: poleNote(r.pole) }));
  if(isActive(r) && !r.pole) out.push(h('p', { cls: 'warn', id: 'activeNote', text: ACTIVE_NOTE }));   // it speaks of the steady state shown
  if(r.singular) out.push(h('p', { cls: 'warn', id: 'singularNote', text: 'The divider\'s equations have no unique solution at this frequency: the divider and branch values shown are not defined.' }));
  if(!K.div){
    const S = r.St, db = dbOf(cabs(S.s21));
    out.push(h('h3', { text: 'Whole chain as one two-port' }), h('div', { cls: 'slines', id: 'chainS' }, ['s21', 's11', 's22', 's12'].map(key => h('div', { cls: 'sline' }, h('span', { cls: 'sname ' + key, text: S_NAME[key] }),
      h('span', { cls: 'sv', text: polarU(S[key]) + (key === 's21' && cfinite(S.s21) ? ' (' + dbText(db) + ')' : '') })))));
    out.push(h('h3', { text: 'Source and input' }), kv(inputRows(r)), h('h3', { text: 'Load' }), kv(loadRows(r.nodesM, r.GL, r, '')),
      h('h3', { text: 'Interfaces' }), nodeRows(r.nodesM, (j, N) => (j === 0 ? 'in' : j === N ? 'load' : j + '|' + (j + 1))));
  } else {
    // a branch's or the dissipation's share of the power into the divider, named as such (PPR-RFC-006)
    const pc = x => (r.PD > 0 ? ' (' + fmtPct(x / r.PD) + ' of the divider input)' : '');
    // a branch power: its size, share, or the words when it flows back out of the branch
    const brP = (x, k) => (x >= 0 ? fmtW(x) + pc(x) : fmtPow(x, 'flows back out of branch ' + k));
    const pdz = Math.max(0, nearZero(r.Pdiss, r.PD));   // the dissipation shown: float residue of a lossless divider reads 0 (PPR-RFC-022)
    out.push(h('h3', { text: 'Source and input' }), kv(inputRows(r)),
      h('h3', { text: 'Divider' }), kv([['type', DIV_NAME[K.div.type]], ['set split (A / B)', splitOf() + ' % / ' + (PCT - splitOf()) + ' %'], ['into the divider', fmtPow(r.PD, 'flows back out of the divider')],
        ['into branch A', brP(r.PA, 'A')], ['into branch B', brP(r.PB, 'B')], ['dissipated', isFinite(r.Pdiss) ? fmtW(pdz) + pc(pdz) : UNDEF_TEXT]]),
      h('h3', { text: 'Load A' }), kv(loadRows(r.nodesA, r.GLA, r, 'A')), h('h3', { text: 'Load B' }), kv(loadRows(r.nodesB, r.GLB, r, 'B')),
      h('h3', { text: 'Interfaces' }), nodeRows(r.nodesM, (j, N) => (j === 0 ? 'in' : j === N ? 'div in' : j + '|' + (j + 1))),
      nodeRows(r.nodesA, (j, N) => (j === N ? 'load A' : j === 0 ? 'A in' : 'A' + j + '|' + (j + 1))), nodeRows(r.nodesB, (j, N) => (j === N ? 'load B' : j === 0 ? 'B in' : 'B' + j + '|' + (j + 1))));
  }
  out.push(note((K.div ? 'Divider % are of the power into the divider. ' : '') + refNote(r) + ' Peak phasors.'));
  return out;
}
// Side panel of the Cascade view: the selected item's editor, the band, the results at the marker, and Reset.
function panelCascade(){
  fixSel();
  const ed = ['main', 'A', 'B'].includes(K.sel.k) ? blockEditor() : K.sel.k === 'load' ? loadEditor() : K.sel.k === 'div' ? divEditor() : srcEditor();
  return [...ed, ...bandEditor(),
    h('div', { cls: 'sec row2' }, h('span', { id: 'resTitle', text: 'Results at ' + fFull(K.fm), attrs: { 'aria-live': 'polite' } }),
      segGroup('Angle unit (display only)', [['deg', 'Degrees'], ['rad', 'Radians']], K.unit, v => { K.unit = v; redraw(true); })),
    h('div', { id: 'cres' }, ...resultsBox()),
    note('Click any part to edit it; "+" adds a block or divider; click the plot to move the marker. Up to ' + MAX_MAIN + ' blocks across.'),
    h('div', { cls: 'btnrow' }, h('button', { type: 'button', id: 'cReset', text: 'Reset to example', onclick: () => { resetExample(); redraw(true); } }))];
}
// Refresh the panel's readouts after a value changed (the edited field keeps focus).
function syncCascade(){
  const blk = ['main', 'A', 'B'].includes(K.sel.k) && K[K.sel.k] && K[K.sel.k][K.sel.i];
  if(blk){ const S = devS(blk, K.fm); S_FIELDS.forEach(key => setUnlessFocused('k' + key, polarField(S[key])));
    const at = document.getElementById('kAt'); if(at) at.textContent = 'S at ' + fFull(K.fm) + (blk.type === 'custom' ? '' : ' (editing one makes the block Custom)'); }
  const u = FU[K.fu], fm = document.getElementById('fm'), fmN = document.getElementById('fmN');
  if(fm){ fm.min = K.f1 / u; fm.max = K.f2 / u; if(fm !== document.activeElement) fm.value = K.fm / u; }
  if(fmN){ fmN.min = K.f1 / u; fmN.max = K.f2 / u; if(fmN.getAttribute('aria-invalid') !== 'true') setUnlessFocused('fmN', String(boxNum(K.fm / u))); }
  const rt = document.getElementById('resTitle'); if(rt) rt.textContent = 'Results at ' + fFull(K.fm);
  const box = document.getElementById('cres'); if(box) box.replaceChildren(...resultsBox());
}
// ── END PANEL ─────────────────────────────────────────────────
