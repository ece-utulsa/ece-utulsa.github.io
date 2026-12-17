/* TOC (this file): REFERENCE MOTOR
 *   CONSTANTS — values confirmed by Doug, the reference design (5 hp, 240 V, 1750 rpm), each traced to the brief
 *   FUNCTIONS — withChanges
 * [Brief §Reference motor and check values, Inputs; §Friction and windage; §Losses]
 * SI units. CONFIRMED_BY_DOUG marks a value the brief does not state that Doug confirmed on 16 Dec 2026.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/** Values the brief does not state, confirmed by Doug on 16 Dec 2026 (to be written into the brief). */
const CONFIRMED_BY_DOUG = {
  Q1_poleSteel: 'M19_29ga',                 // pole steel: M-19 laminations
  Q2_massRules: 'teeth S·w_t·d_s·L_i; core back annulus (D−2d_s, D_bore)·L_i; both × 7650 kg/m³',
  Q3_voltsPerBar: 'V_T·P/C'
};

const REFERENCE_DESIGN = Object.freeze({
  // Rating [Brief §Step 1; §Change one thing "reloads the motor to 5 hp"]
  P_rated_W: 5 * W_PER_HP,                  // 3730 W shaft output
  V_T: 240,                                 // V
  n_rated_rpm: 1750,                        // fan law n_rated [Brief §Friction and windage]
  // Layout
  P: 4, psi: 0.65, g: 1.2e-3,
  // Armature core
  D: 0.160, L: 0.097, D_bore: 0.040, armatureSteel: 'M19_29ga',
  // Slots
  S: 39, w_s: 5.4e-3, d_s: 20e-3,
  // Armature winding: double layer, simplex wave, u = 3, T_c = 3, AWG 14
  N_layer: 2, windingType: 'wave', plex: 1, u: 3, T_c: 3, A_w: awgArea(14),
  // Commutator: 120 mm diameter, 45 mm long, 75 mm bore
  D_comm: 0.120, L_comm: 0.045, D_comm_bore: 0.075,
  // Brushes: 4 arms; 8 mm thick along the commutator circumference by 12.5 mm along the axis (ruling 17 Dec 2026, J4);
  // μ = 0.18, 20 kPa, 2.0 V drop
  brushArms: 4, t_brush: 8e-3, w_brush: 12.5e-3, mu_brush: 0.18, p_spring: 20e3, V_BD: 2.0,
  // Poles: body 45 mm wide, total height 56 mm including an 8 mm shoe; leakage σ = 1.15
  // h_p = 56 mm total height, used as the pole path length and in D_o (confirmed by Doug, 16 Dec 2026)
  w_p: 0.045, h_p: 0.056, t_shoe: 0.008, sigma: 1.15,
  poleSteel: CONFIRMED_BY_DOUG.Q1_poleSteel,
  // Field coil: N_F = 2200 per pole, AWG 25, coil height 40 mm
  N_F: 2200, A_fw: awgArea(25), h_f: 0.040,
  // Frame: 18 mm thick, 157 mm long, 1020 steel
  t_y: 0.018, L_fr: 0.157, frameSteel: 'Steel1020',
  insulationClass: 'F',                     // Doug, 16 Dec 2026: Class F
  // Shaft and bearings: 35 mm bore, total bearing load 882 N (with 490 N belt pull), μ_b = 0.0015.
  // F_b stays 882 N for every design (Doug, 16 Dec 2026)
  d_b: 0.035, F_b: 882, mu_b: 0.0015, d_shaft: 0.038, L_shaft: 0.480,
  // Bearing span 320 mm; belt pull 490 N at 60 mm overhang [Brief §Inputs]
  bearingSpan: 0.320, F_belt: 490, beltOverhang: 0.060,
  // Windage: k_r = 5, air 1.2 kg/m³ and 1.8e-5 Pa·s
  k_r: 5, rho_air: 1.2, mu_air: 1.8e-5,
  // Fan: Q = 0.0222 m³/s, 150 Pa, 25 %
  Q_fan: 0.0222, dp_fan: 150, eta_fan: 0.25,
  // Stray load: 1 % of rated output × (I_A/17 A)² × (n/1750)
  stray_frac: 0.01, stray_I_ref: 17, stray_n_ref: 1750
});
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Copy of the reference design with some inputs changed. */
function withChanges(changes) { return Object.assign({}, REFERENCE_DESIGN, changes); }
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
