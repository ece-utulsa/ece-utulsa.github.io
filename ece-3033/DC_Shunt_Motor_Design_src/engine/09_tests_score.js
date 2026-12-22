/* TOC (this file): TEST PROGRAM AND SCORE
 *   CONSTANTS — heat run, shaft (provisional), critical speed and frame size (provisional, shown, not judged),
 *               test program loads, overload limits, material prices, score gates and categories
 *   FUNCTIONS — materialCost, referenceCost, classCheck, thermalTimeConstants, shaftValues, poleBolts, frameSize, lin,
 *               speedFallsSteadily, scoreDesign, overloadSteps, tryPoint, testProgramSteps
 * The simulated test stages, overload to failure, material cost, shaft values and the trial score.
 * Pure functions; no display code. The test program is a generator so the page can run it in short
 * steps (one operating point per step) without holding the page.
 * [Brief §Test program; §From tests to score; §Overall score; §Weight, inertia and cost;
 *  §Key, deflection, critical speed, bearings; §Shaft; §NEMA mounting dimensions]
 * Doug's rulings, 16 Dec 2026: heat run with copper 385 and steel 460 J/(kg·°C); overload to
 * failure with the limits already in the tool (loss of field left out); shaft values shown, not
 * gated; rotor-speed gate at 125 % overspeed. 17 Dec 2026 (J5, J7, J8): the hotter winding sets the
 * temperature score; critical speed and frame size shown, not judged; every red check is a gate.
 * 21 Dec 2026: "amber should not score as well as green": each amber (practice) check costs points.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const C_COPPER = 385;                       // J/(kg·°C), handbook value (Doug, 16 Dec 2026)
const C_STEEL = 460;                        // J/(kg·°C), lamination steel, handbook value (same ruling)
const G0 = 9.81;                            // m/s², gravity
const E_SHAFT_PA = 200e9;                   // shaft steel modulus [Brief §Conductors… E = 200 GPa]
const SHAFT_KB = 1.5, SHAFT_KT = 1.0;       // shaft-code factors (starting values) [Brief §Shaft]
const SHAFT_TAU_ALLOW_PA = 41e6;            // allowable shear with a keyway (starting value) [Brief §Shaft]
const BELT_MOMENT_FACTOR = 1.5;             // M = 1.5 (belt pull) × overhang [Brief §Shaft]
const SHAFT_I_DIVISOR = 64;                 // I = π d⁴ / 64, round shaft
const SHAFT_I_EXPONENT = 4;
const BEAM_CENTRE_LOAD_DIVISOR = 48;        // δ = W ℓ³ / (48 E I), load at mid-span
const BEAM_SPAN_EXPONENT = 3;
const SHAFT_STRESS_COEFF = 16;              // d = [16/(π τ) √((K_b M)² + (K_t T)²)]^(1/3) [Brief §Shaft]
const DEFLECTION_GAP_FRACTION = 0.10;       // deflection under 10 % of the gap (starting value)
const CRIT_SPEED_MARGIN = 1.3;              // critical speed at least 1.3 × the overspeed test speed (starting value) [Brief]
const NEMA_HEIGHT_DIVISOR = 4;              // NEMA shaft height (in) = first two frame digits / 4 [Brief §Fit check]
const NEMA_FRAMES = ['186', '215T', '254T', '256T', '288AT']; // 186: commercial 5 hp frame named in the brief; T-frames from its AC table (provisional); 288AT: DC frame of the 25 hp catalog motor [research rev1, S3]
const INSULATION_TEST_BASE_V = 1000;        // test voltage 1,000 V + 2 × rated [Brief §Test program]
const LOAD_RUN_PERCENTS = [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100, 112.5, 125, 137.5, 150];
const RATED_PERCENT = 100;                  // rated load, % of the rating
const STABILITY_TOP_PERCENT = 125;          // speed must fall steadily up to 125 % load [Brief §Overall score]
const COMMUTATION_PERCENTS = [100, 150];    // commutation test loads [Brief §Test program, Stage 3]
const LIGHT_SPARKING_E_R = LIMITS.e_r_max;  // V, "no more than light sparking" (ruling, Doug 16 Dec 2026)
const VOLTAGE_TEST_FACTORS = [0.9, 1.1];    // voltage 10 % low and high, at rated torque
const FIELD_WEAKENING_OHMS = [100, 200, 400]; // Ω added to the field [Brief §Stage 4]
const MAG_CURVE_IF = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]; // A, magnetization points at 1,750 rpm
const HEAT_RUN_MINUTES = 90;                // length of the simulated heat run
const OVERLOAD_STEP_PERCENT = 25;           // overload to failure: load raised in these steps (ruling, Doug 16 Dec 2026)
const OVERLOAD_MAX_PERCENT = 400;           // highest load tried (ruling, Doug 16 Dec 2026)
const FAIL_SPARKING_E_R = 1.5;              // V, heavy sparking: the score's zero end and an overload failure (ruling, Doug 16 Dec 2026)
const MATERIAL_PRICE = { laminations: 2.5, poles: 2.5, frame: 1.2, shaft: 1.2, copper: 11 }; // relative price per kg (placeholders) [Brief]
const RATED_SPEED_TARGET_RPM = REFERENCE_DESIGN.n_rated_rpm; // base speed 1750 rpm, fixed [Brief §Defaults]
const SCORE_TABLE = [                       // weights and ends: proposals [Brief §Overall score]
  { id: 'eff', name: 'Efficiency at rated load', pts: 25, full: 91, zero: 80, unit: '%', dp: 1 },
  { id: 'speed', name: 'Speed at rated load', pts: 15, full: 1, zero: 10, unit: '% off ' + RATED_SPEED_TARGET_RPM + ' rpm', dp: 2 },
  { id: 'temp', name: 'Temperature rise / class limit', pts: 15, full: 0.70, zero: 1.00, unit: '', dp: 3 },
  { id: 'tpk', name: 'Torque per kilogram', pts: 15, full: 0.45, zero: 0.15, unit: 'N·m/kg', dp: 3 },
  { id: 'er', name: 'Commutation voltage e_r', pts: 10, full: 0.5, zero: FAIL_SPARKING_E_R, unit: 'V', dp: 2 },
  { id: 'stab', name: 'Speed stability', pts: 10, full: null, zero: null, unit: '', dp: 0 },
  { id: 'cost', name: 'Material cost / reference cost', pts: 10, full: 0.70, zero: 1.50, unit: '', dp: 3 }
];
const STABILITY_HALF = 0.5;                 // half credit if speed rises with load [Brief]
const AMBER_CHECK_POINTS = 2;               // points taken off the total for each amber (practice) check: course choice (Doug, 21 Dec 2026: "amber should not score as well as green"); the value of 2 confirmed by Doug, 22 Dec 2026 ("confirm for the Motor")
/* Score gates [Brief §Overall score]. Every physical (red) check is a gate (ruling 17 Dec 2026, J8): a check
 * that matches none of the named groups lands in the last one, so no red check can be scored past. */
const SCORE_GATES = [
  { label: 'Parts fit (field coils, core depth, conductors in the slot, shaft and bearings, commutator and brushes)', ids: ['coilFit', 'coilNeighbour', 'coilAxial', 'coreDepth', 'slotFill', 'shaftBore', 'bearingShoulder', 'bearingSpanFit', 'brushOnComm', 'commUnderCoils', 'commBore'] },
  { label: 'Winding closes and the brushes cover m bars', prefix: 'wind-', ids: ['brushBars'] },
  { label: 'Insulation within its class', ids: ['armRise', 'fieldRise'] },
  { label: 'Commutator: volts per bar and bar pitch', ids: ['voltsPerBar', 'barPitchReject'] },
  { label: 'Rotor speed at 125 % overspeed', ids: ['rotorSpeed'] },
  { label: 'Reaches rated output', ids: ['ratedOutput'] }
];
const BOLT_AREA_MM2 = Object.freeze({ M8: 36.6, M10: 58.0, M12: 84.3 }); // tensile stress area of ISO metric coarse bolts, mm² [ISO 898-1]
const OTHER_GATE_LABEL = 'Every other check that must pass';
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Relative material cost index of a motor from its part masses [Brief §Weight, inertia and cost]. */
function materialCost(m) {
  return m.laminations * MATERIAL_PRICE.laminations + m.poles * MATERIAL_PRICE.poles + m.frame * MATERIAL_PRICE.frame +
    m.shaft * MATERIAL_PRICE.shaft + (m.commutator + m.armatureCopper + m.fieldCopper) * MATERIAL_PRICE.copper;
}

/** Cost index of the reference motor. */
function referenceCost() {
  const d = REFERENCE_DESIGN;
  return materialCost(partMasses(d, windingLayout(d), magneticGeometry(d), fieldCoil(d, T_RATED_WINDING_C)));
}

/** Rise limit and hot-spot result for a winding rise (°C) under the design's insulation class. */
function classCheck(d, rise) {
  const ins = INSULATION_CLASSES[d.insulationClass];
  const hot = AMBIENT_C + rise + HOT_SPOT_ADD_C;
  return { rise, hot, riseLimit: ins.riseC, hotLimit: ins.totalC, ok: rise <= ins.riseC && hot <= ins.totalC };
}

/** Thermal time constants (s) of the armature and one field coil: one thermal mass per winding. */
function thermalTimeConstants(d, op) {
  const m = op.masses;
  const C_A = m.armatureCopper * C_COPPER + m.laminations * C_STEEL;      // armature copper + laminations, J/°C
  const C_F = m.fieldCopper / d.P * C_COPPER;                              // one field coil, J/°C
  const G_A = (op.losses.P_cu + op.losses.P_core) / op.dT_A;               // W/°C, from the steady-state rise
  const G_F = (op.I_F * op.I_F * op.R_F / d.P) / op.dT_F;                  // W/°C, per coil
  return { C_A, C_F, tauA_s: C_A / G_A, tauF_s: C_F / G_F };
}

/** Shaft values, provisional (shown, not gated): deflection under rotor weight, critical speed and required diameter. */
function shaftValues(d, op) {
  const m = op.masses;
  const W = (m.laminations + m.armatureCopper + m.commutator + m.shaft) * G0; // rotor weight, N (Doug: shown, rule not confirmed)
  const I = Math.PI * Math.pow(d.d_shaft, SHAFT_I_EXPONENT) / SHAFT_I_DIVISOR;
  const delta = W * Math.pow(d.bearingSpan, BEAM_SPAN_EXPONENT) / (BEAM_CENTRE_LOAD_DIVISOR * E_SHAFT_PA * I); // δ = W ℓ³ / (48 E I)
  const nCrit = SECONDS_PER_MINUTE / (2 * Math.PI) * Math.sqrt(G0 / delta);                 // n_crit = (60/2π) √(g0/δ), rpm
  const nCritRequired = CRIT_SPEED_MARGIN * OVERSPEED_FACTOR * op.n;                       // 1.3 × the overspeed test speed
  const M = BELT_MOMENT_FACTOR * d.F_belt * d.beltOverhang;              // N·m
  const T = op.torque;
  const d_req = Math.cbrt(SHAFT_STRESS_COEFF / (Math.PI * SHAFT_TAU_ALLOW_PA) * Math.hypot(SHAFT_KB * M, SHAFT_KT * T));
  return { W, delta, deltaLimit: DEFLECTION_GAP_FRACTION * d.g, nCrit, nCritRequired, M, d_req, d_journal: d.d_b };
}

/**
 * Pole bolts, overview level (shown, not judged; ruling 17 Dec 2026): magnetic pull on one pole face B_g² A_gap / (2 μ0)
 * (uniform gap, no armature reaction) plus the pole's weight, shared by its bolts; tensile stress in one bolt, Pa.
 */
function poleBolts(d, op, gm, boltsPerPole, boltSize) {
  const pull = op.mag.B_g * op.mag.B_g * gm.A_gap / (2 * MU0);            // N per pole
  const poleWeight = op.masses.poles / d.P * G0;                         // N, one pole hanging at the top (worst case)
  const boltLoad = (pull + poleWeight) / boltsPerPole;                   // N per bolt
  return { pull, poleWeight, boltLoad, boltStress: boltLoad / (BOLT_AREA_MM2[boltSize] / M2_TO_MM2), area_mm2: BOLT_AREA_MM2[boltSize] };
}

/** NEMA frame size, provisional (shown, not judged): the smallest listed frame whose shaft height covers the frame radius. */
function frameSize(d, gm) {
  const radius_m = gm.D_o / 2;
  const frames = NEMA_FRAMES.map(name => ({ name, height_m: Number(name.slice(0, 2)) / NEMA_HEIGHT_DIVISOR * MM_PER_IN / M_TO_MM }));
  const fit = frames.find(f => f.height_m >= radius_m) || null;
  const cat = catalogRating(d);
  return { radius_m, frame: fit, largest: frames[frames.length - 1], commercial: { name: cat.frame, height_m: cat.frameHeight_in * MM_PER_IN / M_TO_MM } };
}

/** Linear fraction of a score category between its zero and full ends, clamped to 0…1. */
function lin(v, full, zero) { return Math.min(1, Math.max(0, (v - zero) / (full - zero))); }

/** Whether speed falls steadily (never rises) over the load run up to 125 %. */
function speedFallsSteadily(run) {
  const pts = run.filter(r => r.percent <= STABILITY_TOP_PERCENT && r.op);
  for (let i = 1; i < pts.length; i++) if (pts[i].op.n > pts[i - 1].op.n) return false;
  return pts.length > 1;
}

/** Trial score: gates first, then up to 100 points [Brief §Overall score]. */
function scoreDesign(d, op, checks, run) {
  const inGate = (g, c) => g.ids.includes(c.id) || (g.prefix && c.id.startsWith(g.prefix));
  const gates = SCORE_GATES.map(g => {
    const mine = checks.filter(c => inGate(g, c));
    const bad = mine.filter(c => c.status === 'fail');
    return { label: g.label, ok: mine.length > 0 && bad.length === 0, notRun: mine.length === 0, failed: bad, decisions: [...new Set(bad.map(c => c.decision))] };
  });
  const other = checks.filter(c => c.kind === 'physical' && !SCORE_GATES.some(g => inGate(g, c)));
  if (other.length) {
    const bad = other.filter(c => c.status === 'fail');
    gates.push({ label: OTHER_GATE_LABEL, ok: bad.length === 0, failed: bad, decisions: [...new Set(bad.map(c => c.decision))] });
  }
  gates.push({ label: 'Shaft stress', ok: true, notJudged: true, failed: [], decisions: [] });
  const gatesPass = gates.every(g => g.ok);
  if (!op || !gatesPass) return { gates, gatesPass, cats: [], total: null };
  const ins = INSULATION_CLASSES[d.insulationClass];
  const tpk = op.torque / op.masses.total;
  const costRatio = materialCost(op.masses) / referenceCost();
  const speedOff = Math.abs(op.n - RATED_SPEED_TARGET_RPM) / RATED_SPEED_TARGET_RPM * PER_CENT;
  const fieldHotter = op.dT_F >= op.dT_A;
  const tempRatio = Math.max(op.dT_A, op.dT_F) / ins.riseC;              // the hotter winding sets it (ruling 17 Dec 2026, J5)
  const steady = speedFallsSteadily(run);
  const metric = { eff: op.eta * PER_CENT, speed: speedOff, temp: tempRatio, tpk, er: op.e_r, cost: costRatio };
  const cats = SCORE_TABLE.map(s => {
    const value = s.id === 'stab' ? (steady ? 1 : 0) : metric[s.id];
    const frac = s.id === 'stab' ? (steady ? 1 : STABILITY_HALF) : lin(value, s.full, s.zero);
    return { ...s, value, frac, earned: s.pts * frac };
  });
  const temp = { winding: fieldHotter ? 'field coil' : 'armature', riseA: op.dT_A, riseF: op.dT_F, limit: ins.riseC };
  const ambers = checks.filter(c => c.status === 'warn');
  const amber = { count: ambers.length, checks: ambers, pts: ambers.length * AMBER_CHECK_POINTS, each: AMBER_CHECK_POINTS };
  const earned = cats.reduce((a, c) => a + c.earned, 0);
  return { gates, gatesPass, cats, amber, earned, total: Math.max(0, earned - amber.pts), tpk, costRatio, tempRatio, temp, steady };
}

/** Overload to failure, one load step per yield: raise the load until a part crosses a limit; steady-state temperatures. */
function* overloadSteps(d) {
  const steps = [];
  for (let p = RATED_PERCENT; p <= OVERLOAD_MAX_PERCENT; p += OVERLOAD_STEP_PERCENT) {
    let op = null;
    try { op = atShaftPower(d, d.P_rated_W * p / PER_CENT, {}); } catch (e) {
      const what = e.message === STALL_MESSAGE ? 'The motor cannot carry this load: shaft power peaks below it (it stalls)' : 'No operating point at this load: ' + e.message;
      steps.push({ percent: p, op: null, fails: [{ part: 'armature', what, decision: DEC.TURNS }] });
      break;
    }
    yield;
    const a = classCheck(d, op.dT_A), f = classCheck(d, op.dT_F);
    const fails = [];
    if (!a.ok) fails.push({ part: 'armature', what: 'Armature winding burns: hot spot ' + fx(a.hot, 0) + ' °C over ' + a.hotLimit + ' °C', decision: DEC.ARM_WIRE });
    if (!f.ok) fails.push({ part: 'field', what: 'Field coil burns: hot spot ' + fx(f.hot, 0) + ' °C over ' + f.hotLimit + ' °C', decision: DEC.FIELD });
    if (op.e_r > FAIL_SPARKING_E_R) fails.push({ part: 'commutator', what: 'Heavy sparking at the brushes: e_r ' + fx(op.e_r, DP.V) + ' V over ' + FAIL_SPARKING_E_R + ' V', decision: DEC.BRUSHES });
    if (op.v_rotor > LIMITS.rotorSpeedMax) fails.push({ part: 'rotor', what: 'Rotor surface speed ' + fx(op.v_rotor, DP.speed_mps) + ' m/s over ' + LIMITS.rotorSpeedMax + ' m/s', decision: DEC.ROTOR });
    steps.push({ percent: p, op, fails });
    if (fails.length) break;
  }
  const last = steps[steps.length - 1];
  return { steps, failedAt: last && last.fails.length ? last.percent : null, fails: last ? last.fails : [] };
}

/** One operating point, or null with the reason kept (never silent). */
function tryPoint(f) { try { return { op: f(), err: null }; } catch (e) { return { op: null, err: e.message }; } }

/** The whole simulated test program (Stages 1 to 4), yielding after each operating point. Throws nothing: errors are reported. */
function* testProgramSteps(d) {
  const w = windingLayout(d), gm = magneticGeometry(d), fc = fieldCoil(d, T_RATED_WINDING_C);
  const first = tryPoint(() => atShaftPower(d, d.P_rated_W, {}));
  const fl = first.op, err = first.err;
  yield;
  const chk = designChecks(d, fl, err);
  const out = { d, w, gm, fc, fl, err, chk };
  // Stage 1: build check (R_A only for a winding that can be built)
  out.stage1 = {
    closes: w.closes, pitches: w.wholePitches, spare: chk.fit.spare, fitOk: chk.checks.filter(c => /^(coilFit|coilNeighbour|coilAxial|coreDepth|slotFill|shaftBore|bearingShoulder|bearingSpanFit|brushOnComm|commUnderCoils|commBore)$/.test(c.id)).every(c => c.status !== 'fail'),
    testVoltage: INSULATION_TEST_BASE_V + 2 * d.V_T,
    R_A25: w.closes ? armatureResistance(d, w, T_COLD_WINDING_C) : null, R_F25: fieldCoil(d, T_COLD_WINDING_C).R_F,
    shaft: fl ? shaftValues(d, fl) : null, frame: frameSize(d, gm)
  };
  // Stage 2: no load (no residual flux in the model, so the curve starts at 0 V)
  out.stage2 = { mag: MAG_CURVE_IF.map(I_F => ({ I_F, E: I_F > 0 ? magnetizationEMF(d, I_F, RATED_SPEED_TARGET_RPM) : 0 })) };
  if (!fl) { out.score = scoreDesign(d, null, chk.checks, []); return out; }
  out.stage2.magRated = { I_F: fl.I_F, E: magnetizationEMF(d, fl.I_F, RATED_SPEED_TARGET_RPM) };
  const nl = tryPoint(() => atShaftPower(d, 0, {}));
  out.stage2.nl = nl.op; out.stage2.nlErr = nl.err;
  out.stage2.overspeed = { n: OVERSPEED_FACTOR * fl.n, v: OVERSPEED_FACTOR * fl.v_rotor, ok: OVERSPEED_FACTOR * fl.v_rotor <= LIMITS.rotorSpeedMax };
  yield;
  // Stage 3: load
  out.run = [];
  for (const percent of LOAD_RUN_PERCENTS) {
    const r = tryPoint(() => atShaftPower(d, d.P_rated_W * percent / PER_CENT, {}));
    out.run.push({ percent, op: r.op, err: r.err });
    yield;
  }
  const cold = tryPoint(() => atTorque(d, fl.torque, { T_C: T_COLD_WINDING_C }));
  yield;
  const voltage = [];
  for (const k of VOLTAGE_TEST_FACTORS) {
    const r = tryPoint(() => atTorque(d, fl.torque, { V_T: k * d.V_T }));
    voltage.push(r.op ? { k, op: r.op, ok: classCheck(d, r.op.dT_A).ok && classCheck(d, r.op.dT_F).ok } : { k, op: null, ok: false, err: r.err });
    yield;
  }
  out.stage3 = {
    SR: out.stage2.nl ? (out.stage2.nl.n - fl.n) / fl.n : null,
    steady: speedFallsSteadily(out.run),
    commutation: COMMUTATION_PERCENTS.map(p => { const r = out.run.find(x => x.percent === p); return { percent: p, e_r: r && r.op ? r.op.e_r : null, ok: !!(r && r.op && r.op.e_r <= LIGHT_SPARKING_E_R) }; }),
    heat: { arm: classCheck(d, fl.dT_A), field: classCheck(d, fl.dT_F), tau: thermalTimeConstants(d, fl), minutes: HEAT_RUN_MINUTES, cooling: armatureCooling(d, fl.n) },
    cold: cold.op, voltage
  };
  // Stage 4: limits
  const weakening = [];
  for (const R of FIELD_WEAKENING_OHMS) {
    const a = tryPoint(() => atShaftPower(d, d.P_rated_W, { R_add: R }));
    const b = a.op ? tryPoint(() => atShaftPower(d, d.P_rated_W * STABILITY_TOP_PERCENT / PER_CENT, { R_add: R })) : { op: null, err: a.err };
    weakening.push(a.op && b.op ? { R, op: a.op, stable: b.op.n <= a.op.n, commutates: a.op.e_r <= LIGHT_SPARKING_E_R } : { R, op: null, err: a.err || b.err });
    yield;
  }
  const overload = yield* overloadSteps(d);
  out.stage4 = { weakening, overload };
  out.score = scoreDesign(d, fl, chk.checks, out.run);
  return out;
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
