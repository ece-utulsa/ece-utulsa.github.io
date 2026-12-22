/* TOC (this file): REFERENCE MOTOR
 *   CONSTANTS — values confirmed by Doug, the reference design (5 hp, 240 V, 1750 rpm), each traced to the brief
 *   CATALOG RATINGS — Baldor 240 V, 1750 rpm straight-shunt motors offered as ratings (research rev1)
 *   FUNCTIONS — withChanges, catalogRating, ruleSGapDensity, ratingScale, ratedBase
 * [Brief §Reference motor and check values, Inputs; §Friction and windage; §Losses]
 * SI units. CONFIRMED_BY_DOUG marks a value the brief does not state that Doug confirmed on 16 Dec 2026.
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
/** Values the brief does not state, confirmed by Doug on 16 Dec 2026 (to be written into the brief). The other two answers
 *  of that day are rules, not values, and live where they are used: Q2 the tooth and core-back mass (04_mechanical.js)
 *  and Q3 volts per bar = V_T·P/C (02_winding.js); the Data page lists all three under "Rulings that fixed values". */
const CONFIRMED_BY_DOUG = {
  Q1_poleSteel: 'M19_29ga'                  // pole steel: M-19 laminations
};

const REFERENCE_DESIGN = Object.freeze({
  // Rating [Brief §Step 1; §Change one thing "reloads the motor to 5 hp"]
  P_rated_W: 5 * W_PER_HP,                  // 3730 W shaft output
  scale: 1,                                 // linear scale against this motor (ratedBase); 1 for the reference itself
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

// ── CATALOG RATINGS ──────────────────────────────────────────────────────────────────────────────
/* The ratings offered in decision 1 (v0.7.3), each with Baldor's round-frame drip-proof straight-shunt motor at
 * 240 V armature, 1750 rpm base, read by Research on 17 Dec 2026 (research rev1, Table 1 and Table 3):
 * product pages [S2] and dimension sheets 879, 880-1, 876-1 and the 287AT–2813AT sheet [S3]. These motors have
 * commutating poles and are rated on rectified (NEMA Type C) supply; they are a comparison, not a target.
 * frameHeight_in is the NEMA shaft height D of that frame [S3]. 1 and 2 hp are not offered: no 240 V current was found. */
const CATALOG_RATINGS = Object.freeze([
  { hp: 3, cat: 'CD2003P-2', I_A: 10.60, frame: 'L186ATC', frameHeight_in: 4.50, shaft_in: 1.125, bearings: '6205 / 6206' },
  { hp: 5, cat: 'CD2005P-2', I_A: 17.70, frame: 'L186ATC', frameHeight_in: 4.50, shaft_in: 1.125, bearings: '6205 / 6206' },
  { hp: 7.5, cat: 'CD2007P-2', I_A: 27.80, frame: '1810ATC', frameHeight_in: 4.50, shaft_in: 1.125, bearings: '6205 / 6206' },
  { hp: 10, cat: 'CD2010P-2', I_A: 36.60, frame: '219ATC', frameHeight_in: 5.25, shaft_in: 1.375, bearings: '6207 / 6207' },
  { hp: 15, cat: 'CD2015P-2', I_A: 55.00, frame: '258ATC', frameHeight_in: 6.25, shaft_in: 1.624, bearings: '6207 / 6209' },
  { hp: 20, cat: 'D2020P', I_A: 70.50, frame: '259AT', frameHeight_in: 6.25, shaft_in: 1.624, bearings: '6207 / 6209' },
  { hp: 25, cat: 'D2025P', I_A: 89.20, frame: '288AT', frameHeight_in: 7.00, shaft_in: 1.875, bearings: '6209 / 6210' }
]);
/* RULE S (Doug, 18 Dec 2026: "Adopt Rule S"; research report "scaling rule" rev0_r1 §3.1 and §3.7).
 * Output equation D²L = P / (π² ψ B_g ac n/60) [Still 1921 p. 74 eq. 43; Still and Siskind 1954 pp. 9–10 eq. 7;
 * Gray 1913 p. 114 eq. 19], with design power P = armature input = V_T × catalog I_A [Still and Siskind p. 154].
 * Anchored at the Brief's 5 hp motor, with n, ψ and ac (350 A-cond/in, the S&S p. 12 non-interpole floor) held, so
 *   D²L(hp) / D²L(5 hp) = [P(hp) / P(5 hp)] × [B_g(5 hp) / B_g(hp)],
 * and every length scales by k = that ratio^(1/3) (same shape: L/τ held at the reference's 0.77).
 * B_g from Still and Siskind 1954 p. 11, by output, linear in kW between entries; below the first entry (5 kW) the
 * first entry is held — Research's choice, not the source's, flagged on the data page (3 and 5 hp). */
const RULE_S_BG_LINES = Object.freeze([          // [output W, B_g lines/in²]  [Still and Siskind 1954 p. 11]
  [5000, 37000], [10000, 42000], [20000, 45000], [30000, 47000]
]);
const WB_PER_LINE = 1e-8;                        // 1 line (maxwell) = 1e-8 Wb
/* Sizes held at the reference motor that a design of another rating scales by k (Rule S, ratingScale). */
const RATING_SCALED_LENGTHS = ['D_bore', 'h_p', 't_shoe', 'h_f', 'D_comm_bore'];
/* Loads held at the reference that scale with the rating ratio P_rated / 3730 W: belt pull and bearing load (shaft
 * torque at the same speed and pulley ratio; rotor weight goes as k³, also the ratio) and the stray-load reference
 * current (armature current at the same voltage). Assumed in v0.7.3. */
const RATING_SCALED_LOADS = ['F_b', 'F_belt', 'stray_I_ref'];
// ── END CATALOG RATINGS ──────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Copy of the reference design with some inputs changed. */
function withChanges(changes) { return Object.assign({}, REFERENCE_DESIGN, changes); }

/** The catalog motor of a design's rating (CATALOG_RATINGS); throws for a rating not offered. */
function catalogRating(d) {
  const c = CATALOG_RATINGS.find(x => x.hp * W_PER_HP === d.P_rated_W);
  if (!c) throw new Error('No catalog motor for ' + d.P_rated_W / W_PER_HP + ' hp');
  return c;
}

/** Gap flux density (T) the Rule S table gives at an output of P watts (held at the first entry below it). */
function ruleSGapDensity(P) {
  const t = RULE_S_BG_LINES, toT = WB_PER_LINE / M2_PER_IN2;
  if (P <= t[0][0]) return t[0][1] * toT;
  for (let i = 1; i < t.length; i++) if (P <= t[i][0]) return (t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (P - t[i - 1][0]) / (t[i][0] - t[i - 1][0])) * toT;
  throw new Error('Rule S table ends at ' + t[t.length - 1][0] + ' W');
}

/** Rule S linear scale k for a rating of hp against the 5 hp reference: (D²L ratio)^(1/3); throws for a rating not offered. */
function ratingScale(hp) {
  const P = REFERENCE_DESIGN.V_T * catalogRating({ P_rated_W: hp * W_PER_HP }).I_A;
  const P5 = REFERENCE_DESIGN.V_T * catalogRating(REFERENCE_DESIGN).I_A;
  return Math.cbrt((P / P5) * (ruleSGapDensity(P5) / ruleSGapDensity(P)));
}

/** Base design for a rating of hp (shaft output at 240 V, 1750 rpm): the reference with its held sizes and loads scaled. */
function ratedBase(hp) {
  const ratio = hp * W_PER_HP / REFERENCE_DESIGN.P_rated_W, k = ratingScale(hp);
  const out = { P_rated_W: hp * W_PER_HP, scale: k };
  for (const f of RATING_SCALED_LENGTHS) out[f] = REFERENCE_DESIGN[f] * k;
  for (const f of RATING_SCALED_LOADS) out[f] = REFERENCE_DESIGN[f] * ratio;
  return Object.assign({}, REFERENCE_DESIGN, out);
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
