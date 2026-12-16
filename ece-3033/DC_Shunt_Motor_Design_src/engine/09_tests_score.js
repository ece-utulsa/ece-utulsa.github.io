/* TOC (this file): TEST PROGRAM AND SCORE — the simulated test stages, overload to failure,
 * material cost, shaft values (provisional) and the trial score. Pure functions; no display code.
 * [Brief §Test program; §From tests to score; §Overall score; §Weight, inertia and cost;
 *  §Key, deflection, critical speed, bearings; §Shaft]
 * Doug's rulings, 16 Dec 2026: heat run with copper 385 and steel 460 J/(kg·°C); overload to
 * failure with the limits already in the tool (loss of field left out); shaft values shown, not
 * gated; rotor-speed gate at 125 % overspeed.
 */

/* ═══ CONSTANTS ═══ */
const C_COPPER = 385;                       // J/(kg·°C), handbook value (Doug, 16 Dec 2026)
const C_STEEL = 460;                        // J/(kg·°C), lamination steel, handbook value (same ruling)
const G0 = 9.81;                            // m/s², gravity
const E_SHAFT_PA = 200e9;                   // shaft steel modulus [Brief §Conductors… E = 200 GPa]
const SHAFT_KB = 1.5, SHAFT_KT = 1.0;       // shaft-code factors (starting values) [Brief §Shaft]
const SHAFT_TAU_ALLOW_PA = 41e6;            // allowable shear with a keyway (starting value) [Brief §Shaft]
const BELT_MOMENT_FACTOR = 1.5;             // M = 1.5 (belt pull) × overhang [Brief §Shaft]
const DEFLECTION_GAP_FRACTION = 0.10;       // deflection under 10 % of the gap (starting value)
const INSULATION_TEST_BASE_V = 1000;        // test voltage 1,000 V + 2 × rated [Brief §Test program]
const LOAD_RUN_PERCENTS = [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100, 112.5, 125, 137.5, 150];
const STABILITY_TOP_PERCENT = 125;          // speed must fall steadily up to 125 % load [Brief §Overall score]
const COMMUTATION_PERCENTS = [100, 150];    // commutation test loads [Brief §Test program, Stage 3]
const LIGHT_SPARKING_E_R = 1.0;             // V, "no more than light sparking" (ruling, Doug 16 Dec 2026)
const VOLTAGE_TEST_FACTORS = [0.9, 1.1];    // voltage 10 % low and high, at rated torque
const FIELD_WEAKENING_OHMS = [100, 200, 400]; // Ω added to the field [Brief §Stage 4]
const MAG_CURVE_IF = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]; // A, magnetization points at 1,750 rpm
const HEAT_RUN_MINUTES = 90;                // length of the simulated heat run
const OVERLOAD_STEP_PERCENT = 25;           // overload to failure: load raised in these steps (ruling, Doug 16 Dec 2026)
const OVERLOAD_MAX_PERCENT = 400;           // highest load tried (ruling, Doug 16 Dec 2026)
const FAIL_SPARKING_E_R = 1.5;              // V, heavy sparking: the score's zero end and an overload failure (ruling, Doug 16 Dec 2026)
const MATERIAL_PRICE = { laminations: 2.5, poles: 2.5, frame: 1.2, shaft: 1.2, copper: 11 }; // relative price per kg (placeholders) [Brief]
const SCORE_TABLE = [                       // weights and ends: proposals [Brief §Overall score]
  { id: 'eff', name: 'Efficiency at rated load', pts: 25, full: 91, zero: 80, unit: '%' },
  { id: 'speed', name: 'Speed at rated load', pts: 15, full: 1, zero: 10, unit: '% off 1750 rpm' },
  { id: 'temp', name: 'Temperature rise / class limit', pts: 15, full: 0.70, zero: 1.00, unit: '' },
  { id: 'tpk', name: 'Torque per kilogram', pts: 15, full: 0.45, zero: 0.15, unit: 'N·m/kg' },
  { id: 'er', name: 'Commutation voltage e_r', pts: 10, full: 0.5, zero: 1.5, unit: 'V' },
  { id: 'stab', name: 'Speed stability', pts: 10, full: null, zero: null, unit: '' },
  { id: 'cost', name: 'Material cost / reference cost', pts: 10, full: 0.70, zero: 1.50, unit: '' }
];
const STABILITY_HALF = 0.5;                 // half credit if speed rises with load [Brief]

/* ═══ FUNCTIONS ═══ */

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

/** Shaft values, provisional (shown, not gated): deflection under rotor weight and required diameter. */
function shaftValues(d, op) {
  const m = op.masses;
  const W = (m.laminations + m.armatureCopper + m.commutator + m.shaft) * G0; // rotor weight, N (Doug: shown, rule not confirmed)
  const I = Math.PI * Math.pow(d.d_shaft, 4) / 64;
  const delta = W * Math.pow(d.bearingSpan, 3) / (48 * E_SHAFT_PA * I);   // δ = W ℓ³ / (48 E I)
  const M = BELT_MOMENT_FACTOR * d.F_belt * d.beltOverhang;              // N·m
  const T = op.torque;
  const d_req = Math.cbrt(16 / (Math.PI * SHAFT_TAU_ALLOW_PA) * Math.hypot(SHAFT_KB * M, SHAFT_KT * T));
  return { W, delta, deltaLimit: DEFLECTION_GAP_FRACTION * d.g, M, d_req, d_journal: d.d_b };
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
  const has = id => checks.find(c => c.id === id);
  const gateIds = [
    ['Parts fit', c => /^(coilFit|coilNeighbour|coreDepth)$/.test(c.id)],
    ['Winding closes', c => c.id.startsWith('wind-')],
    ['Insulation within its class', c => /^(armRise|fieldRise)$/.test(c.id)],
    ['Volts per bar', c => c.id === 'voltsPerBar'],
    ['Rotor speed at 125 % overspeed', c => c.id === 'rotorSpeed'],
    ['Reaches rated output', c => c.id === 'ratedOutput']
  ];
  const gates = gateIds.map(([label, f]) => {
    const mine = checks.filter(f);
    const bad = mine.filter(c => c.status === 'fail');
    return { label, ok: mine.length > 0 && bad.length === 0, failed: bad, decisions: [...new Set(bad.map(c => c.decision))] };
  });
  gates.push({ label: 'Shaft stress', ok: true, notJudged: true, failed: [], decisions: [] });
  const gatesPass = gates.every(g => g.ok);
  if (!op || !gatesPass) return { gates, gatesPass, cats: [], total: null };
  const ins = INSULATION_CLASSES[d.insulationClass];
  const tpk = op.torque / op.masses.total;
  const costRatio = materialCost(op.masses) / referenceCost();
  const speedOff = Math.abs(op.n - RATED_SPEED_TARGET_RPM) / RATED_SPEED_TARGET_RPM * 100;
  const tempRatio = Math.max(op.dT_A, op.dT_F) / ins.riseC;
  const steady = speedFallsSteadily(run);
  const val = {
    eff: [op.eta * 100, lin(op.eta * 100, 91, 80)],
    speed: [speedOff, lin(speedOff, 1, 10)],
    temp: [tempRatio, lin(tempRatio, 0.70, 1.00)],
    tpk: [tpk, lin(tpk, 0.45, 0.15)],
    er: [op.e_r, lin(op.e_r, 0.5, 1.5)],
    stab: [steady ? 1 : 0, steady ? 1 : STABILITY_HALF],
    cost: [costRatio, lin(costRatio, 0.70, 1.50)]
  };
  const cats = SCORE_TABLE.map(s => ({ ...s, value: val[s.id][0], frac: val[s.id][1], earned: s.pts * val[s.id][1] }));
  return { gates, gatesPass, cats, total: cats.reduce((a, c) => a + c.earned, 0), tpk, costRatio, tempRatio, steady };
}
const RATED_SPEED_TARGET_RPM = 1750;        // base speed, fixed [Brief §Defaults]

/** Overload to failure: raise the load until a part crosses a limit; steady-state temperatures. */
function overloadToFailure(d) {
  const steps = [];
  for (let p = 100; p <= OVERLOAD_MAX_PERCENT; p += OVERLOAD_STEP_PERCENT) {
    let op = null;
    try { op = atShaftPower(d, d.P_rated_W * p / 100, {}); } catch (e) {
      steps.push({ percent: p, op: null, fails: [{ part: 'armature', what: 'The motor cannot carry this load: shaft power peaks below it (it stalls)', decision: 8 }] });
      break;
    }
    const a = classCheck(d, op.dT_A), f = classCheck(d, op.dT_F);
    const fails = [];
    if (!a.ok) fails.push({ part: 'armature', what: 'Armature winding burns: hot spot ' + a.hot.toFixed(0) + ' °C over ' + a.hotLimit + ' °C', decision: 9 });
    if (!f.ok) fails.push({ part: 'field', what: 'Field coil burns: hot spot ' + f.hot.toFixed(0) + ' °C over ' + f.hotLimit + ' °C', decision: 11 });
    if (op.e_r > FAIL_SPARKING_E_R) fails.push({ part: 'commutator', what: 'Heavy sparking at the brushes: e_r ' + op.e_r.toFixed(2) + ' V over ' + FAIL_SPARKING_E_R + ' V', decision: 10 });
    if (op.v_rotor > LIMITS.rotorSpeedMax) fails.push({ part: 'rotor', what: 'Rotor surface speed ' + op.v_rotor.toFixed(1) + ' m/s over ' + LIMITS.rotorSpeedMax + ' m/s', decision: 3 });
    steps.push({ percent: p, op, fails });
    if (fails.length) break;
  }
  const last = steps[steps.length - 1];
  return { steps, failedAt: last && last.fails.length ? last.percent : null, fails: last ? last.fails : [] };
}

/** The whole simulated test program for one design (Stages 1 to 4). Throws nothing: errors are reported. */
function testProgram(d) {
  const w = windingLayout(d), gm = magneticGeometry(d), fc = fieldCoil(d, T_RATED_WINDING_C);
  let fl = null, err = null;
  try { fl = atShaftPower(d, d.P_rated_W, {}); } catch (e) { err = e.message; }
  const chk = designChecks(d, fl, err);
  const out = { d, w, gm, fc, fl, err, chk };
  // Stage 1: build check
  out.stage1 = {
    closes: w.closes, pitches: w.wholePitches, spare: chk.fit.spare, fitOk: chk.checks.filter(c => /^(coilFit|coilNeighbour|coreDepth)$/.test(c.id)).every(c => c.status !== 'fail'),
    testVoltage: INSULATION_TEST_BASE_V + 2 * d.V_T,
    R_A25: armatureResistance(d, w, T_COLD_WINDING_C), R_F25: fieldCoil(d, T_COLD_WINDING_C).R_F,
    shaft: fl ? shaftValues(d, fl) : null
  };
  // Stage 2: no load
  out.stage2 = { mag: MAG_CURVE_IF.map(I_F => ({ I_F, E: I_F > 0 ? magnetizationEMF(d, I_F, RATED_SPEED_TARGET_RPM) : 0 })) }; // no residual flux in the model
  if (fl) {
    out.stage2.magRated = { I_F: fl.I_F, E: magnetizationEMF(d, fl.I_F, RATED_SPEED_TARGET_RPM) };
    try { out.stage2.nl = atShaftPower(d, 0, {}); } catch (e) { out.stage2.nlErr = e.message; }
    out.stage2.overspeed = { n: OVERSPEED_FACTOR * fl.n, v: OVERSPEED_FACTOR * fl.v_rotor, ok: OVERSPEED_FACTOR * fl.v_rotor <= LIMITS.rotorSpeedMax };
  }
  if (!fl) return out;
  // Stage 3: load
  out.run = LOAD_RUN_PERCENTS.map(percent => {
    try { return { percent, op: atShaftPower(d, d.P_rated_W * percent / 100, {}) }; } catch (e) { return { percent, op: null, err: e.message }; }
  });
  const nl = out.stage2.nl;
  out.stage3 = {
    SR: nl ? (nl.n - fl.n) / fl.n : null,
    steady: speedFallsSteadily(out.run),
    commutation: COMMUTATION_PERCENTS.map(p => { const r = out.run.find(x => x.percent === p); return { percent: p, e_r: r && r.op ? r.op.e_r : null, ok: !!(r && r.op && r.op.e_r <= LIGHT_SPARKING_E_R) }; }),
    heat: { arm: classCheck(d, fl.dT_A), field: classCheck(d, fl.dT_F), tau: thermalTimeConstants(d, fl), minutes: HEAT_RUN_MINUTES },
    cold: (() => { try { return atTorque(d, fl.torque, { T_C: T_COLD_WINDING_C }); } catch (e) { return null; } })(),
    voltage: VOLTAGE_TEST_FACTORS.map(k => {
      try { const op = atTorque(d, fl.torque, { V_T: k * d.V_T }); return { k, op, ok: classCheck(d, op.dT_A).ok && classCheck(d, op.dT_F).ok }; }
      catch (e) { return { k, op: null, ok: false, err: e.message }; }
    })
  };
  // Stage 4: limits
  out.stage4 = {
    weakening: FIELD_WEAKENING_OHMS.map(R => {
      try {
        const op = atShaftPower(d, d.P_rated_W, { R_add: R });
        const over = atShaftPower(d, d.P_rated_W * STABILITY_TOP_PERCENT / 100, { R_add: R });
        return { R, op, stable: over.n <= op.n, commutates: op.e_r <= LIGHT_SPARKING_E_R };
      } catch (e) { return { R, op: null, err: e.message }; }
    }),
    overload: overloadToFailure(d)
  };
  out.score = scoreDesign(d, fl, chk.checks, out.run);
  return out;
}
