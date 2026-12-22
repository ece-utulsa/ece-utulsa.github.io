/* TOC (this file): CHECKS
 *   CONSTANTS — decision numbers, design limits (each with its source), display decimals
 *   FORMAT — fx, dpApart, roundApart, hpText, mmIn, rangeText, mmInRange (shared with the page so every limit is written from one value)
 *   FUNCTIONS — commWall, commWallMin, commWallShallow, layoutOf, shaftLayout, fieldCoilFit, coilSpan, windingRules, armatureFrequency, designChecks
 * Fit check, winding rules and design limits for one design and its rated operating point.
 * [Brief §Fit check; §Armature winding decisions; §Design limits the tool should check;
 *  §Room for creative designs: three kinds of limit; §Overall score, gates]
 * Each check: { id, label, decision, kind, status, value, limit, source }.
 *   kind 'physical'  — blocks (red) when it fails: the motor cannot be built or does not run.
 *                      Every physical check is also a score gate (ruling 17 Dec 2026, J8).
 *   kind 'practice'  — outside the usual range (amber): allowed, with the reason shown.
 *   status 'ok' | 'warn' | 'fail'.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
// Decision numbers [Brief §Guided decisions], in the order the student takes them (Doug, 20 Dec 2026, "Build v0.8.3
// with item 1 and the reorder"): lap or wave and plex come before slots and coil sides, so the winding type is chosen
// before the slot count that must suit it. Each check belongs to the last decision whose choice it depends on and that
// fixes it, because a decision is judged only on its own checks and those of earlier decisions.
const DEC = Object.freeze({
  RATING: 1, POLES_GAP: 2, ROTOR: 3, LAP_WAVE: 4, PLEX: 5, SLOTS: 6, LAYERS: 7, TURNS: 8,
  ARM_WIRE: 9, BRUSHES: 10, FIELD: 11, FRAME: 12, SHAFT: 13, HOUSING: 14
});
const LIMITS = {
  voltsPerBarMax: 15,          // V, without interpoles [Still Art. 27; AAIEC] — a gate in the score
  barPitchWarn_m: 4e-3,        // warn below 4 mm (starting value) [Brief]
  barPitchReject_m: 2.5e-3,    // reject below 2.5 mm (starting value) [Brief]
  rotorSpeedMax: 30,           // m/s [Sathyabama] — a gate in the score
  slotFillMax: 0.40,           // bare copper / slot area, round wire (starting value) [Brief]
  toothB_max: 2.0,             // T, upper limit at 40 Hz [Still Art. 32]
  coreB_max: 1.2,              // T, upper limit at 40 Hz [Still Art. 32]
  limitFreqHz: 40,             // Hz, highest frequency the tooth and core limits are given for [Still Art. 32]
  poleB: [1.2, 1.7],           // T [AAIEC]
  frameB: [1.1, 1.4],          // T (starting value) [Brief]
  armJ: [2.3e6, 4.7e6],        // A/m² [Still Art. 29]
  fieldJ_max: 3.5e6,           // A/m² [AAIEC]
  e_r_max: 1.0,                // V, light sparking at most, without interpoles (ruling 16 Dec 2026)
  Bav: [0.4, 0.8],             // T [AAIEC]
  ac: [11000, 50000],          // A/m. Upper end [AAIEC; Still Art. 19]. Lower end: the course's choice, not from a source
                               // (ruling 21 Dec 2026, J13); the sources give 15,000 A/m, which the small starting designs miss
  armATmax: 5000,              // armature ampere-turns per pole, up to 100 kW [Sathyabama]
  fieldToArmAT: [1.1, 2.5],    // field / armature ampere-turns [AAIEC]
  psi: [0.60, 0.80],           // pole-arc ratio [Still Art. 19, 32]
  slotsPerPoleMin: 9,          // [Sathyabama]
  slotsPerPoleStill: 10,       // Still's figure, shown beside the check [Still]
  slotWidthToPitch: [0.4, 0.6],// [Still Art. 25–27]
  toothRootMin_m: 2e-3,        // m, narrowest tooth (at the slot bottom) a punched lamination keeps: the course's choice
                               // of a manufacturing minimum (ruling 21 Dec 2026, J11), not from a source
  commWallMin_m: 10e-3,        // m, least radial depth of the commutator bars above the hub bore, the same at every rating:
                               // the course's choice, not from a source (amber below, ruling 21 Dec 2026; one fixed value,
                               // Doug 22 Dec 2026, chosen by the author: the 5 hp value already in use, which every starting
                               // design clears; it is not scaled with k)
  slotDepthToWidthUsual: 3,    // usual slot depth / width [Still Art. 25–27]
  slotDepthToWidthMax: 3.5,    // at most [Still Art. 25–27]
  airGap: [0.8e-3, 2e-3]       // m, 1 to 25 hp (starting value) [Brief]
};
const LAYOUT_ASSUMED = Object.freeze({   // axial layout sizes not in the design data (drawn schematically and named on screen)
  endWindingOverhang_m: 0.025,            // end-winding projection beyond the core, each end, m (not in the data)
  commGap_m: 0.012,                       // gap from the end winding to the commutator riser, m (not in the data)
  bearingWidth_m: 0.017,                  // bearing width, m (not in the data)
  journalShoulder_m: 0.002                // bearing bore at least this much under the shaft seat, so the bearing has a shoulder, m (drawing rule, assumed)
});
const SLOT_WIDTH_TO_PITCH_MAX = 1; // a slot as wide as the slot pitch leaves no tooth (the tooth-root check blocks it)
const SOLVE_REFUSAL_IDS = ['toothRoot', 'coreDepth', 'commBore']; // red checks of the geometry whose part the solve refuses (no tooth, no core, no commutator copper)
const DECIMAL_BASE = 10;        // rounding to dp decimals uses 10^dp
const COMM_FIT_TOL_M = 1e-9;    // m, rounding allowance so a commutator equal to the slot-bottom diameter passes (menu values in mm)
const AC_NOTE = 'the lower end is the course\u2019s choice, not from a source: the sources give 15,000 A/m, taken from larger machines, and small motors run lower (about 12,600 A/m at 10 kW)'; // [Still Art. 19; Brief cautions; ruling 21 Dec 2026, J13]
const OVERSPEED_FACTOR = 1.25;  // overspeed test, 125 % of the rated-load speed [Brief §Test program, Stage 2] (starting value)
const DP = Object.freeze({      // display decimals
  mm: 1, in: 3, T: 2, V: 2, ratio: 2, J: 2, speed_mps: 1, hp: 2, temp: 0, Hz: 1, bars: 2, vpb: 1
});
const DP_APART_MAX = 3;         // most decimals dpApart adds so a value near a limit reads apart from it
const HP_WHOLE_TOL = 1e-9;      // hp, a rating this close to a whole number is written without decimals
const HP_DP_PART = 1;           // decimals of a rating that is not a whole number (7.5 hp)
const MM2_PER_M2_J = 1e6;       // A/m² to A/mm² (display)
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FORMAT ───────────────────────────────────────────────────────────────────────────────────────

/** Number with fixed decimals and thousands separators; a value that rounds to zero at these decimals is shown as 0, never −0 (solver noise). */
function fx(v, dp) {
  const n = Number(v);
  const shown = Number(n.toFixed(dp)) === 0 ? 0 : n;
  return shown.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

/** Decimals (from dp up to DP_APART_MAX) at which x reads apart from limit and a non-zero x does not read as zero. */
function dpApart(x, limit, dp) {
  let n = dp;
  while (n < DP_APART_MAX && (fx(x, n) === fx(limit, n) || (x !== 0 && Number(fx(x, n).replace(/[^0-9.\-]/g, '')) === 0))) n++;
  return n;
}

/** x rounded to dp decimals, but never onto or across limit: a value just under a limit is cut down, one just over is
 *  raised, so the number shown stays on the side of the limit the check judged (DSM-025). */
function roundApart(x, limit, dp) {
  const p = Math.pow(DECIMAL_BASE, dp), r = Math.round(x * p) / p;
  if (x < limit && r >= limit) return Math.floor(x * p) / p;
  if (x > limit && r <= limit) return Math.ceil(x * p) / p;
  return r;
}

/** A rating in watts as "N hp": whole ratings without decimals, 7.5 hp with one. */
function hpText(W) {
  const hp = W / W_PER_HP;
  return fx(hp, Math.abs(hp - Math.round(hp)) < HP_WHOLE_TOL ? 0 : HP_DP_PART) + ' hp';
}

/** Length in metres shown as mm with inches beside (dp, dpIn: optional decimals for mm and in). */
function mmIn(m, dp, dpIn) { const mm = m * M_TO_MM; return fx(mm, dp === undefined ? DP.mm : dp) + ' mm (' + fx(mm / MM_PER_IN, dpIn === undefined ? DP.in : dpIn) + ' in)'; }

/** "lo to hi unit" from a two-value range, scaled for display. */
function rangeText(r, unit, scale, dp) {
  const k = scale || 1;
  return fx(r[0] * k, dp || 0) + ' to ' + fx(r[1] * k, dp || 0) + (unit ? ' ' + unit : '');
}

/** Length range in metres as "lo to hi mm (lo to hi in)". */
function mmInRange(r, dp) {
  return rangeText(r, 'mm', M_TO_MM, dp) + ' (' + rangeText(r, 'in', M_TO_MM / MM_PER_IN, DP.in) + ')';
}
// ── END FORMAT ───────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Radial depth of the commutator bars above the hub bore, m: (D_comm − D_comm,bore)/2. */
function commWall(d) { return (d.D_comm - d.D_comm_bore) / 2; }

/** Least bar depth, m: one fixed course value at every rating (Doug, 22 Dec 2026). */
function commWallMin() { return LIMITS.commWallMin_m; }

/** Whether the commutator bars stand less than their least depth above the hub bore (the commWall check is amber). */
function commWallShallow(d) { return commWall(d) < commWallMin() - COMM_FIT_TOL_M; }

/** The assumed axial sizes for a design, scaled with its rating (k = d.scale; 1 for the reference). */
function layoutOf(d) {
  return { endWindingOverhang_m: LAYOUT_ASSUMED.endWindingOverhang_m * d.scale, commGap_m: LAYOUT_ASSUMED.commGap_m * d.scale,
    bearingWidth_m: LAYOUT_ASSUMED.bearingWidth_m * d.scale, journalShoulder_m: LAYOUT_ASSUMED.journalShoulder_m * d.scale };
}

/** Axial layout of decision 13: the span the core, end windings and commutator need between the bearing centres, m. */
function shaftLayout(d) {
  const A = layoutOf(d);
  const commEnd = d.L / 2 + A.endWindingOverhang_m + A.commGap_m + d.L_comm;   // m, core centre to the commutator's outer end
  return { commEnd, spanNeeded: 2 * (commEnd + A.bearingWidth_m / 2) };
}

/** Field-coil fit [Brief §Fit check]: spare (m) between the coil's outer corner and the frame bore, the neighbour check, and the coil's axial length (m). */
function fieldCoilFit(d, gm, fc) {
  const R_fi = gm.D_o / 2 - d.t_y;                                        // frame inside radius
  const x = d.w_p / 2 + fc.d_f;
  const base = d.D / 2 + d.g + d.t_shoe;                                  // coil inner face, along the pole axis
  const spare = (x < R_fi ? Math.sqrt(R_fi * R_fi - x * x) : -Infinity) - base - d.h_f;
  const neighbourLimit = base * Math.tan(Math.PI / d.P);
  const axialLength = d.L + 2 * fc.d_f;                                   // the coil wraps the pole body, which is as long as the core
  return { R_fi, x, base, spare, neighbourLimit, neighboursClear: x < neighbourLimit, axialLength };
}

/** Coil span in slots: the whole number nearest S/P; on a tie a single-layer winding takes the odd one. */
function coilSpan(d) {
  const q = d.S / d.P;
  const lo = Math.floor(q), hi = Math.ceil(q);
  if (lo === hi) return lo;
  if (q - lo < hi - q) return lo;
  if (hi - q < q - lo) return hi;
  return d.N_layer === 1 ? (lo % 2 ? lo : hi) : lo;
}

/** Winding rules that decide whether the armature can be built [Brief §Armature winding decisions]. */
function windingRules(d, w) {
  const rules = [];
  rules.push({ id: 'closes', decision: DEC.LAYERS, ok: w.closes, text: w.closes
    ? 'Commutator pitch y_c = ' + w.wholePitches.join(' or ') + ' bars, a whole number'
    : 'Commutator pitch y_c = ' + w.pitches.map(y => fx(y, DP.bars)).join(' or ') + ' bars is not a whole number, so the winding does not close (decisions ' + [DEC.LAP_WAVE, DEC.PLEX, DEC.SLOTS].join(', ') + ' or ' + DEC.LAYERS + ')' });
  if (d.windingType === 'lap') {
    const ok = d.S % (d.P / 2) === 0;
    rules.push({ id: 'lapSlots', decision: DEC.SLOTS, ok, text: 'Lap: S must be a multiple of P/2 = ' + (d.P / 2) + (ok ? '' : '; S = ' + d.S + ' is not') });
  }
  if (d.N_layer === 1) {
    const even = d.S % 2 === 0;
    const span = coilSpan(d);
    rules.push({ id: 'singleEven', decision: DEC.LAYERS, ok: even, text: 'Single layer: S must be even' + (even ? '' : '; S = ' + d.S + ' is odd') });
    rules.push({ id: 'singleSpan', decision: DEC.LAYERS, ok: span % 2 === 1, text: 'Single layer: the coil must span an odd number of slots; span = ' + span });
  }
  return rules;
}

/** Electrical frequency of the armature (Hz) at speed n (rpm). */
function armatureFrequency(d, n) { return d.P * n / RPM_TO_HZ_PER_POLE_PAIR; }

/** All checks for a design; op is the rated-load operating point, or null with solveError set. */
function designChecks(d, op, solveError) {
  const w = windingLayout(d);
  const gm = magneticGeometry(d);
  const fc = fieldCoil(d, T_RATED_WINDING_C);
  const fit = fieldCoilFit(d, gm, fc);
  const out = [];
  /** Add one check; gauge (optional) is the value and its range in display units, drawn as a bar in the decision panel. */
  const add = (id, label, decision, kind, pass, value, limit, source, gauge) =>
    out.push({ id, label, decision, kind, status: pass ? 'ok' : (kind === 'physical' ? 'fail' : 'warn'), value, limit, source, gauge: gauge || null });
  /** Gauge spec: x in display units; ok = [lo, hi] usual or allowed band (null = open end); red = [lo, hi] beyond which it blocks (physical checks: red = ok). */
  const G = (x, unit, dp, ok, red) => (Number.isFinite(x) ? { x, unit, dp, ok, red: red || null } : null);

  for (const r of windingRules(d, w)) add('wind-' + r.id, 'Winding: ' + r.text, r.decision, 'physical', r.ok, '', '', 'Brief, armature winding decisions (gate)');
  const bp = barPitch(d, w);
  const barsUnderBrush = d.t_brush / bp;
  add('brushBars', 'Brush (' + mmIn(d.t_brush) + ' along the commutator) covers at least m bars', DEC.BRUSHES, 'physical', barsUnderBrush >= w.m,
    fx(barsUnderBrush, DP.bars) + ' bars', '≥ m = ' + w.m, 'Brief, checks on any winding (gate, ruling 17 Dec 2026)', G(barsUnderBrush, 'bars', DP.bars, [w.m, null], [w.m, null]));
  add('brushOnComm', 'Brush sits on the commutator (w_{brush} ≤ L_{comm})', DEC.BRUSHES, 'physical', d.w_brush <= d.L_comm, mmIn(d.w_brush), '≤ commutator length ' + mmIn(d.L_comm), 'fit (gate, v0.7.2)', G(d.w_brush * M_TO_MM, 'mm', DP.mm, [null, d.L_comm * M_TO_MM], [null, d.L_comm * M_TO_MM]));
  const vpb = voltsPerBar(d, w, d.V_T);
  add('voltsPerBar', 'Average volts per commutator bar', DEC.LAYERS, 'physical', vpb <= LIMITS.voltsPerBarMax, fx(vpb, DP.vpb) + ' V', '≤ ' + LIMITS.voltsPerBarMax + ' V', 'Still Art. 27; AAIEC notes (gate)', G(vpb, 'V', DP.vpb, [null, LIMITS.voltsPerBarMax], [null, LIMITS.voltsPerBarMax]));
  add('barPitchReject', 'Commutator bar pitch', DEC.BRUSHES, 'physical', bp >= LIMITS.barPitchReject_m, mmIn(bp), '≥ ' + mmIn(LIMITS.barPitchReject_m) + ' (reject below)', 'starting value (gate)');
  add('barPitchWarn', 'Commutator bar pitch', DEC.BRUSHES, 'practice', bp >= LIMITS.barPitchWarn_m, mmIn(bp), '≥ ' + mmIn(LIMITS.barPitchWarn_m) + ' (warn below)', 'starting value',
    G(bp * M_TO_MM, 'mm', DP.mm, [LIMITS.barPitchWarn_m * M_TO_MM, null], [LIMITS.barPitchReject_m * M_TO_MM, null]));  // one gauge for both bar-pitch checks
  const fill = slotFill(d, w);
  add('slotFill', 'Conductors fit the slot (bare copper / slot area)', DEC.ARM_WIRE, 'physical', fill <= LIMITS.slotFillMax, fx(fill, DP.ratio), '≤ ' + fx(LIMITS.slotFillMax, DP.ratio), 'starting value (gate, ruling 17 Dec 2026)', G(fill, '', DP.ratio, [null, LIMITS.slotFillMax], [null, LIMITS.slotFillMax]));
  add('coilFit', 'Field coil clears the frame bore', DEC.FIELD, 'physical', fit.spare >= 0, !Number.isFinite(fit.spare) ? 'coil wider than the frame' : (fit.spare >= 0 ? mmIn(fit.spare) + ' to spare' : 'overlaps the frame by ' + mmIn(-fit.spare)), 'not negative', 'Brief, fit check (gate)', G(fit.spare * M_TO_MM, 'mm to spare', DP.mm, [0, null], [0, null]));
  add('coilNeighbour', 'Neighbouring field coils clear', DEC.FIELD, 'physical', fit.neighboursClear, mmIn(fit.x), '< ' + mmIn(fit.neighbourLimit), 'Brief, fit check (gate)', G(fit.x * M_TO_MM, 'mm', DP.mm, [null, fit.neighbourLimit * M_TO_MM], [null, fit.neighbourLimit * M_TO_MM]));
  add('coilAxial', 'Field coil fits the frame length (L + 2 d_{f})', DEC.FIELD, 'physical', fit.axialLength <= d.L_fr, mmIn(fit.axialLength), '≤ frame length ' + mmIn(d.L_fr),
    'axial fit check added in v0.5.0 (briefing V5-09; gate)', G(fit.axialLength * M_TO_MM, 'mm', DP.mm, [null, d.L_fr * M_TO_MM], [null, d.L_fr * M_TO_MM]));
  const lay = shaftLayout(d);
  add('shaftBore', 'Shaft passes through the core bore', DEC.SHAFT, 'physical', d.d_shaft <= d.D_bore, mmIn(d.d_shaft), '≤ core bore ' + mmIn(d.D_bore), 'fit (gate, v0.7.0)', G(d.d_shaft * M_TO_MM, 'mm', DP.mm, [null, d.D_bore * M_TO_MM], [null, d.D_bore * M_TO_MM]));
  add('bearingShoulder', 'Bearing bore leaves a shoulder on the shaft', DEC.SHAFT, 'physical', d.d_b <= d.d_shaft - layoutOf(d).journalShoulder_m, mmIn(d.d_b),
    '≤ shaft − ' + mmIn(layoutOf(d).journalShoulder_m, 1) + ' = ' + mmIn(d.d_shaft - layoutOf(d).journalShoulder_m), 'drawing rule, assumed (gate, v0.7.0)',
    G(d.d_b * M_TO_MM, 'mm', DP.mm, [null, (d.d_shaft - layoutOf(d).journalShoulder_m) * M_TO_MM], [null, (d.d_shaft - layoutOf(d).journalShoulder_m) * M_TO_MM]));
  add('bearingSpanFit', 'Bearings clear the core, end windings and commutator', DEC.SHAFT, 'physical', d.bearingSpan >= lay.spanNeeded, mmIn(d.bearingSpan, 0),
    '≥ ' + mmIn(lay.spanNeeded, 0) + ' (end-winding and commutator positions assumed)', 'fit (gate, v0.7.0)', G(d.bearingSpan * M_TO_MM, 'mm', 0, [lay.spanNeeded * M_TO_MM, null], [lay.spanNeeded * M_TO_MM, null]));
  const rootDp = dpApart(gm.w_root * M_TO_MM, LIMITS.toothRootMin_m * M_TO_MM, DP.mm);   // a red value never reads as the limit (DSM-023)
  const rootShown = roundApart(gm.w_root * M_TO_MM, LIMITS.toothRootMin_m * M_TO_MM, rootDp);   // mm; stays on its side of the limit (DSM-025)
  add('toothRoot', 'Tooth width at the slot bottom', DEC.SLOTS, 'physical', gm.w_root >= LIMITS.toothRootMin_m, mmIn(rootShown / M_TO_MM, rootDp),
    '≥ ' + mmIn(LIMITS.toothRootMin_m) + ' (narrowest tooth a punched lamination keeps; course choice)', 'course choice, ruling 21 Dec 2026 (gate)',
    G(rootShown, 'mm', rootDp, [LIMITS.toothRootMin_m * M_TO_MM, null], [LIMITS.toothRootMin_m * M_TO_MM, null]));
  const D_slotBottom = d.D - 2 * d.d_s;                                   // m, diameter at the slot bottom
  add('commUnderCoils', 'Commutator fits under the coil ends (D_{comm} ≤ D − 2d_{s})', DEC.BRUSHES, 'physical', d.D_comm <= D_slotBottom + COMM_FIT_TOL_M,
    mmIn(d.D_comm), '≤ slot-bottom diameter ' + mmIn(D_slotBottom) + ' (no lead allowance)', 'Brief, fit check; ruling 21 Dec 2026, J10 (gate)',
    G(d.D_comm * M_TO_MM, 'mm', DP.mm, [null, D_slotBottom * M_TO_MM], [null, D_slotBottom * M_TO_MM]));
  add('commBore', 'Commutator is larger than its hub bore (D_{comm} > D_{comm,bore})', DEC.BRUSHES, 'physical', d.D_comm - d.D_comm_bore > COMM_FIT_TOL_M,
    mmIn(d.D_comm), '> hub bore ' + mmIn(d.D_comm_bore) + ' (the bars need copper above the bore)', 'Brief, commutator bore (held size × k); ruling 21 Dec 2026, DSM-021 (gate)',
    G(d.D_comm * M_TO_MM, 'mm', DP.mm, [d.D_comm_bore * M_TO_MM, null], [d.D_comm_bore * M_TO_MM, null]));
  const wall = commWall(d), wallMin = commWallMin();                    // m, radial bar depth and its course minimum
  const wallDp = dpApart(wall * M_TO_MM, wallMin * M_TO_MM, DP.mm), wallShown = roundApart(wall * M_TO_MM, wallMin * M_TO_MM, wallDp);
  if (wall > COMM_FIT_TOL_M) add('commWall', 'Commutator bar depth above the hub bore, (D_{comm} − D_{comm,bore})/2', DEC.BRUSHES, 'practice', !commWallShallow(d),
    mmIn(wallShown / M_TO_MM, wallDp), '≥ ' + mmIn(wallMin) + ': room to clamp the bars and to wear; a course choice, the same at every rating', 'course choice, rulings 21 and 22 Dec 2026',
    G(wallShown, 'mm', wallDp, [wallMin * M_TO_MM, null], [0, null]));            // red below zero is the commBore check
  add('coreDepth', 'Core depth h_c is positive', DEC.SLOTS, 'physical', gm.h_c > 0, mmIn(gm.h_c), 'greater than zero', 'Brief, fit check (gate)', G(gm.h_c * M_TO_MM, 'mm', DP.mm, [0, null], [0, null]));
  const refused = !op && [NO_TOOTH_MESSAGE, NO_CORE_MESSAGE, NO_MASS_MESSAGE].some(m => String(solveError || '').includes(m));  // the solve refused the geometry
  const refusedBy = refused ? out.find(c => c.status === 'fail' && SOLVE_REFUSAL_IDS.includes(c.id)) : null;  // the decision that owns that part (PPR-DSM-031)
  add('ratedOutput', 'Motor reaches rated output (' + hpText(d.P_rated_W) + ')', refusedBy ? refusedBy.decision : w.closes ? DEC.TURNS : DEC.LAYERS, 'physical', !!op,
    op ? fx(op.P_out / W_PER_HP, DP.hp) + ' hp' : String(solveError || 'not solved'), hpText(d.P_rated_W), 'Brief, gates');
  if (!op) return { checks: out, fit, w, gm, fc };

  const v = OVERSPEED_FACTOR * op.v_rotor;                                // gate at the 125 % overspeed test (Doug, 16 Dec 2026)
  add('rotorSpeed', 'Rotor surface speed at ' + fx(OVERSPEED_FACTOR * PER_CENT, 0) + ' % overspeed', DEC.TURNS, 'physical', v <= LIMITS.rotorSpeedMax,
    fx(v, DP.speed_mps) + ' m/s', '≤ ' + LIMITS.rotorSpeedMax + ' m/s', 'Sathyabama notes (gate)', G(v, 'm/s', DP.speed_mps, [null, LIMITS.rotorSpeedMax], [null, LIMITS.rotorSpeedMax]));
  const m = op.mag;
  const f = armatureFrequency(d, op.n);
  const atF = ' at f = ' + fx(f, DP.Hz) + ' Hz';
  const fNote = ' (given only up to ' + LIMITS.limitFreqHz + ' Hz; lower at higher f)';
  add('toothB', 'Tooth flux density B_t', DEC.SLOTS, 'practice', m.B_t > 0 && m.B_t <= LIMITS.toothB_max, fx(m.B_t, DP.T) + ' T' + atF, '≤ ' + fx(LIMITS.toothB_max, 1) + ' T' + fNote, 'Still Art. 32', G(m.B_t, 'T', DP.T, [null, LIMITS.toothB_max]));
  add('coreB', 'Core flux density B_c', DEC.SLOTS, 'practice', m.B_c > 0 && m.B_c <= LIMITS.coreB_max, fx(m.B_c, DP.T) + ' T' + atF, '≤ ' + fx(LIMITS.coreB_max, 1) + ' T' + fNote, 'Still Art. 32', G(m.B_c, 'T', DP.T, [null, LIMITS.coreB_max]));
  add('poleB', 'Pole-body flux density B_p', DEC.FIELD, 'practice', m.B_p >= LIMITS.poleB[0] && m.B_p <= LIMITS.poleB[1], fx(m.B_p, DP.T) + ' T', rangeText(LIMITS.poleB, 'T', 1, 1), 'AAIEC notes', G(m.B_p, 'T', DP.T, LIMITS.poleB));
  add('frameB', 'Frame flux density B_y', DEC.FRAME, 'practice', m.B_y >= LIMITS.frameB[0] && m.B_y <= LIMITS.frameB[1], fx(m.B_y, DP.T) + ' T', rangeText(LIMITS.frameB, 'T', 1, 1), 'starting value', G(m.B_y, 'T', DP.T, LIMITS.frameB));
  const J = op.J_A;
  add('armJ', 'Armature current density', DEC.ARM_WIRE, 'practice', J >= LIMITS.armJ[0] && J <= LIMITS.armJ[1], fx(J / MM2_PER_M2_J, DP.J) + ' A/mm²',
    rangeText(LIMITS.armJ, 'A/mm²', 1 / MM2_PER_M2_J, 1), 'Still Art. 29', G(J / MM2_PER_M2_J, 'A/mm²', DP.J, LIMITS.armJ.map(x => x / MM2_PER_M2_J)));
  const Jf = op.I_F / d.A_fw;
  add('fieldJ', 'Field current density', DEC.FIELD, 'practice', Jf <= LIMITS.fieldJ_max, fx(Jf / MM2_PER_M2_J, DP.J) + ' A/mm²', '≤ ' + fx(LIMITS.fieldJ_max / MM2_PER_M2_J, 1) + ' A/mm²', 'AAIEC notes', G(Jf / MM2_PER_M2_J, 'A/mm²', DP.J, [null, LIMITS.fieldJ_max / MM2_PER_M2_J]));
  const light = op.e_r <= LIMITS.e_r_max;
  add('e_r', 'Commutation voltage e_r', DEC.BRUSHES, 'practice', light, fx(op.e_r, DP.V) + ' V: ' + (light ? 'light sparking at most, not a failure' : 'more than light sparking'),
    '≤ ' + fx(LIMITS.e_r_max, 1) + ' V, light sparking (no interpoles)', 'ruling 16 Dec 2026', G(op.e_r, 'V', DP.V, [null, LIMITS.e_r_max]));
  const Bav = d.psi * m.B_g;
  add('Bav', 'Average gap density B_av = ψ B_g', DEC.POLES_GAP, 'practice', Bav >= LIMITS.Bav[0] && Bav <= LIMITS.Bav[1], fx(Bav, DP.T) + ' T', rangeText(LIMITS.Bav, 'T', 1, 1), 'AAIEC notes', G(Bav, 'T', DP.T, LIMITS.Bav));
  const ac = (op.I_A / w.a) * w.Z / (Math.PI * d.D);
  add('ac', 'Electric loading ac', DEC.ROTOR,  /* decision 3 (Doug, 20 Dec 2026: "Move ac to decision 3"): a low ac means the rotor is large for the rating */
     'practice', ac >= LIMITS.ac[0] && ac <= LIMITS.ac[1], fx(ac, 0) + ' A/m', rangeText(LIMITS.ac, 'A/m') + ' (' + AC_NOTE + ')', 'AAIEC notes; Still Art. 19 (upper end); course choice (lower end)', G(ac, 'A/m', 0, LIMITS.ac));
  const armAT = op.I_A * w.Z / (2 * w.a * d.P);
  add('armAT', 'Armature ampere-turns per pole', DEC.TURNS, 'practice', armAT <= LIMITS.armATmax, fx(armAT, 0) + ' A-t', '≤ ' + fx(LIMITS.armATmax, 0) + ' A-t', 'Sathyabama notes', G(armAT, 'A-t', 0, [null, LIMITS.armATmax]));
  const ratio = op.NI / armAT;
  add('ATratio', 'Field / armature ampere-turns', DEC.FIELD, 'practice', ratio >= LIMITS.fieldToArmAT[0] && ratio <= LIMITS.fieldToArmAT[1], fx(ratio, DP.ratio), rangeText(LIMITS.fieldToArmAT, '', 1, 1), 'AAIEC notes', G(ratio, '', DP.ratio, LIMITS.fieldToArmAT));
  add('psi', 'Pole-arc ratio ψ', DEC.POLES_GAP, 'practice', d.psi >= LIMITS.psi[0] && d.psi <= LIMITS.psi[1], fx(d.psi, DP.ratio), rangeText(LIMITS.psi, '', 1, DP.ratio), 'Still Art. 19, 32', G(d.psi, '', DP.ratio, LIMITS.psi));
  add('slotsPerPole', 'Slots per pole', DEC.SLOTS, 'practice', d.S / d.P >= LIMITS.slotsPerPoleMin, fx(d.S / d.P, DP.ratio), '≥ ' + LIMITS.slotsPerPoleMin + ' (some designers use ' + LIMITS.slotsPerPoleStill + ')', 'Sathyabama notes; Still', G(d.S / d.P, '', DP.ratio, [LIMITS.slotsPerPoleMin, null]));
  const swr = d.w_s / gm.lambda_s;
  add('slotWidth', 'Slot width / slot pitch', DEC.SLOTS, 'practice', swr >= LIMITS.slotWidthToPitch[0] && swr <= LIMITS.slotWidthToPitch[1], fx(swr, DP.ratio), rangeText(LIMITS.slotWidthToPitch, '', 1, 1), 'Still Art. 25–27', G(swr, '', DP.ratio, LIMITS.slotWidthToPitch, [null, SLOT_WIDTH_TO_PITCH_MAX]));
  const sdr = d.d_s / d.w_s;
  add('slotDepth', 'Slot depth / slot width', DEC.SLOTS, 'practice', sdr <= LIMITS.slotDepthToWidthMax, fx(sdr, DP.ratio), 'about ' + LIMITS.slotDepthToWidthUsual + ', ' + fx(LIMITS.slotDepthToWidthMax, 1) + ' at most', 'Still Art. 25–27', G(sdr, '', DP.ratio, [null, LIMITS.slotDepthToWidthMax]));
  const ins = INSULATION_CLASSES[d.insulationClass];
  for (const [id, label, dec, rise] of [['armRise', 'Armature temperature rise', DEC.ARM_WIRE, op.dT_A], ['fieldRise', 'Field-coil temperature rise', DEC.FIELD, op.dT_F]]) {
    const hot = AMBIENT_C + rise + HOT_SPOT_ADD_C;                       // hot-spot temperature, °C
    const riseMax = Math.min(ins.riseC, ins.totalC - AMBIENT_C - HOT_SPOT_ADD_C); // °C, the rise both limits allow (gauge)
    add(id, label + ' (Class ' + d.insulationClass + ')', dec, 'physical', rise <= ins.riseC && hot <= ins.totalC,
      fx(rise, DP.temp) + ' °C rise; hot spot ' + fx(hot, DP.temp) + ' °C', '≤ ' + ins.riseC + ' °C rise; hot spot ≤ ' + ins.totalC + ' °C',
      'Brief, insulation class (gate)', G(rise, '°C rise', DP.temp, [null, riseMax], [null, riseMax]));
  }
  add('tipReversed', 'Armature reaction within the model: X below F_{gt}', DEC.POLES_GAP, 'practice', !m.tipReversed,
    'X ' + fx(m.X, 0) + ' A-t, F_{gt} ' + fx(m.F_gt, 0) + ' A-t' + (m.tipReversed ? ': the flux at one pole tip reverses, outside the linear armature-reaction model; treat speed and flux as rough' : ''),
    'X < F_{gt}', 'model validity: Brief, armature reaction');   // a model-validity flag, not a usual range (PPR-DSM-038)
  add('airGap', 'Air gap g', DEC.POLES_GAP, 'practice', d.g >= LIMITS.airGap[0] && d.g <= LIMITS.airGap[1], mmIn(d.g), mmInRange(LIMITS.airGap, 1), 'starting value', G(d.g * M_TO_MM, 'mm', DP.mm, LIMITS.airGap.map(x => x * M_TO_MM)));
  return { checks: out, fit, w, gm, fc, extra: { Bav, ac, armAT, ratio, Jf, barPitch: bp, voltsPerBar: vpb, fill, f } };
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
