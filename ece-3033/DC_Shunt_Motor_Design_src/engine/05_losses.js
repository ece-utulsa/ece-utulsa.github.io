/* TOC (this file): LOSSES AND TEMPERATURE
 *   CONSTANTS — frequency, windage, fan law, commutation inductance, cooling coefficients, units
 *   FUNCTIONS — coreLoss, bearingLoss, rotorDragCoeff, rotorWindage, fanLoss, commutatorSpeed,
 *               brushFriction, strayLoss, commutationVoltage, armatureCooling, armatureRise, fieldRise
 * [Brief §Losses; §Friction and windage; §Commutation check; §Temperature rise]
 * Power in W, speed n in rpm, ω in rad/s.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const RPM_TO_RAD_S = 2 * Math.PI / SECONDS_PER_MINUTE;
const RPM_TO_HZ_PER_POLE_PAIR = SECONDS_PER_MINUTE * 2; // f = P n / 120 (Hz, n in rpm, P poles)
const BEARING_HALF = 0.5;                   // P = ½ μ_b F_b d_b ω [Brief]
const TAYLOR_C_EXPONENT = 1.5;              // Ta = Re c^1.5 [Brief]
const WINDAGE_OMEGA_EXP = 3;                // P = k_r C_f π ρ ω³ r⁴ L [Brief]
const WINDAGE_RADIUS_EXP = 4;
const FAN_LAW_EXP = 3;                      // fan power ∝ n³ [Brief]
const LC_SLOT_DEPTH_DIV = 3;                // d_s/(3 w_s) in L_c [Brief]
const TAYLOR_LAMINAR_LIMIT = 67;            // Ta ≤ 67 uses the laminar C_f expression [Brief]
const CF_TURBULENT_EXPONENT = 0.2;          // C_f = C_f,67 (67/Ta)^0.2 [Brief]
const CF_LAMINAR_COEFF = 4;                 // C_f = (4/Re)(1+c)²/((1+c)²−1) [Brief]
const LC_SLOT_FACTOR_ADD = 0.6;             // L_c ≈ 2T_c²μ0[L(d_s/(3w_s) + 0.6) + 1.4 τ (0.4)] [Brief]
const LC_END_FACTOR = 1.4 * 0.4;            // the 1.4 τ (0.4) end-connection term [Brief]
const M_PER_S_TO_FT_PER_MIN = 60 / 0.3048;  // unit conversion
const M2_PER_IN2 = 0.0254 * 0.0254;         // unit conversion
const ARM_COOL_BASE = 1500;                 // w_c = (1500 + v)/100,000 W/(in²·°C), v in ft/min [Brief]
const ARM_COOL_DIV = 100000;
const ARM_SURFACE_LENGTH_ADD_M = 0.08;      // m: A_s = πD(L + 0.08 m) + πD²/4 (m²) [Brief]; metres by ruling 17 Dec 2026 (J1)
const FIELD_COOL_COEFF = 0.15;              // ΔT_F = (V_T I_F / P)(0.15/(1 + 0.1 v_a))/A_f [Brief]
const FIELD_COOL_SPEED_COEFF = 0.1;         // per m/s
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Core loss (W), teeth and core-back separately: build × 1.36 W/kg × B² × (f/60)^1.5 × mass; f = P n/120. */
function coreLoss(d, masses, B_t, B_c, n) {
  const f = d.P * n / RPM_TO_HZ_PER_POLE_PAIR;
  const k = CORE_LOSS_BUILD_FACTOR * CORE_LOSS_M19_1T_60HZ * Math.pow(f / CORE_LOSS_REF_FREQ_HZ, CORE_LOSS_FREQ_EXPONENT);
  const teeth = k * B_t * B_t * masses.teeth;
  const core = k * B_c * B_c * masses.coreBack;
  return { f, teeth, core, total: teeth + core };
}

/** Bearing friction (W) = ½ μ_b F_b d_b ω. */
function bearingLoss(d, n) { return BEARING_HALF * d.mu_b * d.F_b * d.d_b * n * RPM_TO_RAD_S; }

/** Rotor surface drag coefficient C_f from Re, c = g/r and Ta = Re c^1.5. */
function rotorDragCoeff(d, n) {
  const r = d.D / 2;
  const omega = n * RPM_TO_RAD_S;
  const c = d.g / r;
  const geo = (1 + c) * (1 + c) / ((1 + c) * (1 + c) - 1);
  const Re = d.rho_air * omega * r * r / d.mu_air;
  const Ta = Re * Math.pow(c, TAYLOR_C_EXPONENT);
  if (Ta <= TAYLOR_LAMINAR_LIMIT) return { C_f: CF_LAMINAR_COEFF / Re * geo, Re, Ta };
  const Re67 = TAYLOR_LAMINAR_LIMIT / Math.pow(c, TAYLOR_C_EXPONENT);                   // Re at which Ta = 67
  const Cf67 = CF_LAMINAR_COEFF / Re67 * geo;
  return { C_f: Cf67 * Math.pow(TAYLOR_LAMINAR_LIMIT / Ta, CF_TURBULENT_EXPONENT), Re, Ta };
}

/** Rotor surface windage (W) = k_r C_f π ρ ω³ r⁴ L. */
function rotorWindage(d, n) {
  if (n <= 0) return 0;
  const r = d.D / 2, omega = n * RPM_TO_RAD_S;
  return d.k_r * rotorDragCoeff(d, n).C_f * Math.PI * d.rho_air * Math.pow(omega, WINDAGE_OMEGA_EXP) * Math.pow(r, WINDAGE_RADIUS_EXP) * d.L;
}

/** Fan loss (W) = Q Δp / η_fan × (n / n_rated)³. */
function fanLoss(d, n) { return d.Q_fan * d.dp_fan / d.eta_fan * Math.pow(n / d.n_rated_rpm, FAN_LAW_EXP); }

/** Commutator surface speed (m/s). */
function commutatorSpeed(d, n) { return Math.PI * d.D_comm * n / SECONDS_PER_MINUTE; }

/** Brush friction (W) = μ p_spring A_brush v_comm, summed over all brushes (one per arm). */
function brushFriction(d, n) {
  return d.mu_brush * d.p_spring * (d.t_brush * d.w_brush) * d.brushArms * commutatorSpeed(d, n);
}

/** Stray load loss (W) = 1 % of rated output × (I_A / 17 A)² × (n / 1750). */
function strayLoss(d, I_A, n) {
  return d.stray_frac * d.P_rated_W * Math.pow(I_A / d.stray_I_ref, 2) * (n / d.stray_n_ref);
}

/** Commutation voltage e_r (V) ≈ k × 2 I_c L_c / T_comm; k = P/2 for wave, 1 for lap. */
function commutationVoltage(d, w, gm, I_A, n) {
  const I_c = I_A / w.a;
  const L_c = 2 * d.T_c * d.T_c * MU0 * (d.L * (d.d_s / (LC_SLOT_DEPTH_DIV * d.w_s) + LC_SLOT_FACTOR_ADD) + LC_END_FACTOR * gm.tau);
  const T_comm = d.t_brush / commutatorSpeed(d, n);
  const k = d.windingType === 'wave' ? d.P / 2 : 1;
  return { e_r: k * 2 * I_c * L_c / T_comm, L_c, T_comm, I_c };
}

/** Armature cooling terms: surface speed v (ft/min), w_c (W/(in²·°C)) and cooling surface A_s (in²).
 *  A_s = πD(L + 0.08 m) + πD²/4, the 0.08 term in metres (ruling 17 Dec 2026, J1). */
function armatureCooling(d, n) {
  const v_ftmin = Math.PI * d.D * n / SECONDS_PER_MINUTE * M_PER_S_TO_FT_PER_MIN;
  const w_c = (ARM_COOL_BASE + v_ftmin) / ARM_COOL_DIV;                   // W/(in²·°C)
  const A_s_m2 = Math.PI * d.D * (d.L + ARM_SURFACE_LENGTH_ADD_M) + circleArea(d.D);
  return { v_ftmin, w_c, A_s_m2, A_s_in2: A_s_m2 / M2_PER_IN2 };
}

/** Armature steady temperature rise (°C), Still surface coefficient: (P_cu + P_core)/(w_c A_s). */
function armatureRise(d, P_cu, P_core, n) {
  const c = armatureCooling(d, n);
  return (P_cu + P_core) / (c.w_c * c.A_s_in2);
}

/** Field-coil steady temperature rise (°C), AAIEC cooling coefficient, per coil. */
function fieldRise(d, fc, P_field, n) {
  const v_a = Math.PI * d.D * n / SECONDS_PER_MINUTE;                                     // rotor surface speed, m/s
  const A_f = 2 * (2 * (d.L + d.w_p) + Math.PI * fc.d_f) * (d.h_f + fc.d_f);
  return (P_field / d.P) * (FIELD_COOL_COEFF / (1 + FIELD_COOL_SPEED_COEFF * v_a)) / A_f;
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
