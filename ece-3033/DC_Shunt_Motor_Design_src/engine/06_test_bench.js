/* TOC (this file): TEST BENCH (calculation only)
 *   CONSTANTS — hp to W, I_A search range and tolerance, solve-refusal messages, part names
 *   FUNCTIONS — operatingPoint, solveIA, atShaftPower, atTorque, magnetizationEMF
 * One operating point for a trial I_A; I_A solved for a shaft power or a torque.
 * [Brief §Solution order for one operating point; §Operating point]
 * Motor convention: I_A, I_F, I_L positive into the motor; P_out is shaft output.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const W_PER_HP = 746;                       // 1 hp = 746 W [Brief §Step 1]
const I_A_SEARCH_MAX = 400;                 // A, highest armature current the search tries
const I_A_SCAN_STEP_A = 5;                  // A, scan step before bisection (finds the rising branch)
const I_A_TOL_A = 1e-9;                     // I_A bisection stops when the bracket is below this, A
const STALL_MESSAGE = 'This motor cannot deliver the load: the shaft power peaks below the target'; // also recognised by the overload test
const NO_TOOTH_MESSAGE = 'The slots leave no tooth two thirds of the way down the slot (the slot is wider than the slot pitch there, where the pitch has narrowed), so the magnetic circuit cannot be solved';
const NO_MASS_MESSAGE = 'These parts come out with no material (mass zero or less), so the motor cannot be built or solved: ';
const PART_MASS_NAMES = [['teeth', 'the teeth'], ['coreBack', 'the armature core'], ['poles', 'the poles'], ['frame', 'the frame'], ['shaft', 'the shaft'],
  ['commutator', 'the commutator (its diameter is not larger than its hub bore)'], ['armatureCopper', 'the armature copper'], ['fieldCopper', 'the field copper']];
const NO_CORE_MESSAGE = 'The slots reach the shaft bore (no core depth), so the magnetic circuit cannot be solved';
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/**
 * One operating point at armature current I_A.
 * opts: { V_T, T_C (winding temperature, °C), R_add (Ω in series with the field) }.
 */
function operatingPoint(d, I_A, opts) {
  const o = Object.assign({ V_T: d.V_T, T_C: T_RATED_WINDING_C, R_add: 0 }, opts || {});
  const flags = new Set();
  const w = windingLayout(d);
  if (!w.closes) throw new Error('Winding does not close: commutator pitch is not a whole number');
  const gm = magneticGeometry(d);
  if (!(gm.w_t > 0)) throw new Error(NO_TOOTH_MESSAGE);                    // a negative tooth gives a negative iron mass, loss and B_t
  if (!(gm.h_c > 0)) throw new Error(NO_CORE_MESSAGE);
  const fc = fieldCoil(d, o.T_C);
  const R_A = armatureResistance(d, w, o.T_C);
  const I_F = o.V_T / (fc.R_F + o.R_add);
  const NI = d.N_F * I_F;
  const X = armatureReactionX(d, w, I_A);
  const mag = solveFlux(d, gm, NI, X, flags);
  const E_A = o.V_T - I_A * R_A - d.V_BD;                                 // E_A = V_T − I_A R_A − V_BD
  const n = SECONDS_PER_MINUTE * w.a * E_A / (d.P * w.Z * mag.phi);                       // n = 60 a E_A /(P Z Φ)
  const masses = partMasses(d, w, gm, fc);
  const empty = PART_MASS_NAMES.filter(([key]) => !(masses[key] > 0));   // a part with no material: the model has left its validity
  if (empty.length) throw new Error(NO_MASS_MESSAGE + empty.map(([, words]) => words).join(', ') + '; fix the sizes that set it');
  const core = coreLoss(d, masses, mag.B_t, mag.B_c, n);
  const P_bearing = bearingLoss(d, n);
  const P_rotor = rotorWindage(d, n);
  const P_fan = fanLoss(d, n);
  const P_brushFric = brushFriction(d, n);
  const P_stray = strayLoss(d, I_A, n);
  const P_cu = I_A * I_A * R_A;
  const P_contact = d.V_BD * I_A;
  const P_field = o.V_T * I_F;                                            // includes any added field resistance
  const P_out = E_A * I_A - core.total - P_bearing - (P_rotor + P_fan) - P_brushFric - P_stray;
  const I_L = I_A + I_F;
  const P_in = o.V_T * I_L;
  const omega = n * RPM_TO_RAD_S;
  const comm = commutationVoltage(d, w, gm, I_A, n);
  const balance = P_in - (P_out + P_cu + P_contact + P_field + core.total + P_bearing + P_rotor + P_fan + P_brushFric + P_stray);
  return {
    I_A, I_F, I_L, NI, R_A, R_F: fc.R_F, E_A, n, phi: mag.phi, X, mag, w, gm, fc, masses,
    torque: P_out / omega, P_out, P_in, eta: P_out / P_in,
    losses: { P_cu, P_contact, P_field, P_core: core.total, P_coreTeeth: core.teeth, P_coreBack: core.core,
              P_bearing, P_rotor, P_fan, P_brushFric, P_stray },
    e_r: comm.e_r,
    J_A: armatureCurrentDensity(d, w, I_A),
    dT_A: armatureRise(d, P_cu, core.total, n),
    dT_F: fieldRise(d, fc, I_F * I_F * fc.R_F, n),
    v_rotor: Math.PI * d.D * n / SECONDS_PER_MINUTE,
    balance, flags: [...flags], V_T: o.V_T
  };
}

/**
 * Solve target(op) = 0 for I_A on the rising branch: scan up from no load in steps of
 * I_A_SCAN_STEP_A to the first sign change, then bisect inside that step. Throws, in plain
 * words, if the motor cannot reach the target before I_A_SEARCH_MAX (never fails silently).
 */
function solveIA(d, opts, target) {
  if (target(operatingPoint(d, 0, opts)) > 0) throw new Error('The target is below the no-load point');
  let lo = 0, hi = null;
  for (let I = I_A_SCAN_STEP_A; I <= I_A_SEARCH_MAX; I += I_A_SCAN_STEP_A) {
    const op = operatingPoint(d, I, opts);
    if (!(op.n > 0)) break;                                               // E_A has fallen to zero
    if (target(op) >= 0) { hi = I; break; }
    lo = I;
  }
  if (hi === null) throw new Error(STALL_MESSAGE);
  for (let i = 0; i < MAX_BISECTION_ITER && hi - lo > I_A_TOL_A; i++) {
    const mid = BISECT_MID * (lo + hi);
    if (target(operatingPoint(d, mid, opts)) < 0) lo = mid; else hi = mid;
  }
  return operatingPoint(d, BISECT_MID * (lo + hi), opts);
}

/** Operating point delivering shaft power P_W (W). */
function atShaftPower(d, P_W, opts) { return solveIA(d, opts, op => op.P_out - P_W); }

/** Operating point delivering shaft torque T_Nm (N·m). */
function atTorque(d, T_Nm, opts) { return solveIA(d, opts, op => op.torque - T_Nm); }

/** Magnetization curve: E_A at speed n_rpm and field current I_F, with I_A = 0 (no armature reaction). */
function magnetizationEMF(d, I_F, n_rpm) {
  const w = windingLayout(d);
  const gm = magneticGeometry(d);
  const mag = solveFlux(d, gm, d.N_F * I_F, 0, new Set());
  return d.P * mag.phi * w.Z * n_rpm / (SECONDS_PER_MINUTE * w.a);
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
