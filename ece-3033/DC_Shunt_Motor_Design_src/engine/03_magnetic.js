/* TOC (this file): MAGNETIC CIRCUIT AND SHUNT FIELD
 *   CONSTANTS — stacking, Carter, tooth width, field-coil fill, Simpson weights, solver tolerances
 *   FUNCTIONS — magneticGeometry, fGapTeeth, phiOfF, simpsonFlux, fIronReturn, armatureReactionX,
 *               solveFlux, fieldCoil
 * [Brief §Magnetic circuit; §Shunt field; §Armature reaction; §Solution order]
 * Sign convention: Φ and F positive in the main-pole direction; Φ(F) is odd, Φ(−F) = −Φ(F).
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const STACKING_FACTOR = 0.95;               // L_i = 0.95 L; pole body area 0.95 w_p L [Brief]
const CARTER_GAP_MULT = 5;                  // k_c = λ_s / (λ_s − w_s²/(w_s + 5g)) [Brief]
const TOOTH_WIDTH_DEPTH_FRACTION = 4 / 3;   // w_t = π(D − 4d_s/3)/S − w_s [Brief]
const FIELD_COIL_FILL = 0.5;                // d_f = N_F A_fw / (0.5 h_f), 50 % fill [Brief]
const FIELD_TURN_END_ALLOWANCE_M = 0.02;    // L_f = 2(L + w_p) + π d_f + 0.02 (m) [Brief]
const PHI_REL_TOL = 1e-12;                  // Φ(F) bisection stops when the bracket is below this fraction of Φ
const F_GT_TOL_AT = 1e-9;                   // F_gt bisection stops when the bracket is below this, A-t
const MAX_BISECTION_ITER = 200;             // safety cap on any bisection
const SIMPSON_MID_WEIGHT = 4;               // Simpson's rule over the pole face: [1, 4, 1] / 6
const SIMPSON_DIVISOR = 6;
const POLE_FACE_FLAG = '; teeth under the pole face, with armature reaction';  // suffix on a flag raised at a Simpson point
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Fixed geometry of the magnetic circuit (all m or m²). */
function magneticGeometry(d) {
  const tau = polePitch(d);
  const lambda_s = Math.PI * d.D / d.S;                                   // slot pitch
  const k_c = lambda_s / (lambda_s - d.w_s * d.w_s / (d.w_s + CARTER_GAP_MULT * d.g));
  const L_i = STACKING_FACTOR * d.L;
  const w_t = Math.PI * (d.D - TOOTH_WIDTH_DEPTH_FRACTION * d.d_s) / d.S - d.w_s;
  const w_root = Math.PI * (d.D - 2 * d.d_s) / d.S - d.w_s;               // tooth width at the slot bottom (the narrowest)
  const h_c = (d.D - 2 * d.d_s - d.D_bore) / 2;
  const l_c = Math.PI * (d.D - 2 * d.d_s - h_c) / (2 * d.P);
  const D_o = d.D + 2 * d.g + 2 * d.h_p + 2 * d.t_y;                      // frame outside diameter
  const l_y = Math.PI * (D_o - d.t_y) / (2 * d.P);
  return {
    tau, lambda_s, k_c, L_i, w_t, w_root, h_c, l_c, D_o, l_y,
    A_gap: d.psi * tau * d.L,                                             // B_g = Φ/(ψ τ L)
    A_teeth: (d.S / d.P) * d.psi * w_t * L_i,                             // B_t = Φ/[(S/P) ψ w_t L_i]
    A_core: 2 * h_c * L_i,                                                // B_c = Φ/(2 h_c L_i)
    A_pole: STACKING_FACTOR * d.w_p * d.L,                                // B_p = σΦ/(0.95 w_p L)
    A_frame: 2 * d.t_y * d.L_fr                                           // B_y = σΦ/(2 t_y L_fr)
  };
}

/** Gap-plus-teeth ampere-turns per pole for flux Φ (odd in Φ). */
function fGapTeeth(d, gm, phi, flags) {
  const B_g = phi / gm.A_gap;
  const B_t = phi / gm.A_teeth;
  return B_g / MU0 * gm.k_c * d.g + hFromB(d.armatureSteel, B_t, flags) * d.d_s;
}

/** Inverse of the gap-and-teeth curve: Φ(F) by bisection; odd function. Flags only the result. */
function phiOfF(d, gm, F, flags) {
  if (F === 0) return 0;
  const s = F < 0 ? -1 : 1;
  const Fa = Math.abs(F);
  let lo = 0, hi = Fa * MU0 * gm.A_gap / (gm.k_c * d.g);                 // gap-only flux bounds Φ from above
  for (let i = 0; i < MAX_BISECTION_ITER && hi - lo > PHI_REL_TOL * hi; i++) {
    const mid = BISECT_MID * (lo + hi);
    if (fGapTeeth(d, gm, mid, null) < Fa) lo = mid; else hi = mid;        // trial values: never flagged
  }
  const phi = BISECT_MID * (lo + hi);
  if (flags) fGapTeeth(d, gm, phi, { add: f => flags.add(f + POLE_FACE_FLAG) });  // flag only the converged tooth density
  return s * phi;
}

/** Simpson average over the pole face: Φ = [Φ(F−X) + 4Φ(F) + Φ(F+X)]/6. */
function simpsonFlux(d, gm, F_gt, X, flags) {
  return (phiOfF(d, gm, F_gt - X, flags) + SIMPSON_MID_WEIGHT * phiOfF(d, gm, F_gt, flags) + phiOfF(d, gm, F_gt + X, flags)) / SIMPSON_DIVISOR;
}

/** Core, pole and frame ampere-turns per pole for flux Φ, with leakage σ on pole and frame. */
function fIronReturn(d, gm, phi, flags) {
  const B_c = phi / gm.A_core;
  const B_p = d.sigma * phi / gm.A_pole;
  const B_y = d.sigma * phi / gm.A_frame;
  const H_c = hFromB(d.armatureSteel, B_c, flags);
  const H_p = hFromB(d.poleSteel, B_p, flags);
  const H_y = hFromB(d.frameSteel, B_y, flags);
  return { B_c, B_p, B_y, H_c, H_p, H_y, F_c: H_c * gm.l_c, F_p: H_p * d.h_p, F_y: H_y * gm.l_y };
}

/** Armature cross-magnetizing ampere-turns at the pole tip: X = ψ I_A Z / (2 a P). */
function armatureReactionX(d, w, I_A) { return d.psi * I_A * w.Z / (2 * w.a * d.P); }

/**
 * Solve the field loop [Brief §Solution order, step 3]: find F_gt with
 * F_gt + F_core + F_pole + F_frame = N_F I_F, the three iron terms at the Simpson-averaged Φ.
 */
function solveFlux(d, gm, NI, X, flags) {
  if (!(NI > 0)) throw new Error('Field ampere-turns must be positive');
  /** Residual ampere-turns for a trial gap-and-teeth drop F, A: F plus the iron drops at that flux, less N_F I_F (zero at the answer). */
  const resid = F => {
    const r = fIronReturn(d, gm, simpsonFlux(d, gm, F, X, null), null);   // trial values: never flagged
    return F + r.F_c + r.F_p + r.F_y - NI;
  };
  let lo = 0, hi = NI;                                                    // residual is −(iron AT) at 0 and ≥ 0 at NI
  for (let i = 0; i < MAX_BISECTION_ITER && hi - lo > F_GT_TOL_AT; i++) {
    const mid = BISECT_MID * (lo + hi);
    if (resid(mid) < 0) lo = mid; else hi = mid;
  }
  const F_gt = BISECT_MID * (lo + hi);
  const phi = simpsonFlux(d, gm, F_gt, X, flags);
  const iron = fIronReturn(d, gm, phi, flags);
  const B_g = phi / gm.A_gap;
  const B_t = phi / gm.A_teeth;
  return {
    F_gt, X, phi, B_g, B_t, H_t: hFromB(d.armatureSteel, B_t, flags),
    F_gap: B_g / MU0 * gm.k_c * d.g, ...iron, tipReversed: X > F_gt
  };
}

/** Shunt field coil geometry and resistance at T_C. */
function fieldCoil(d, T_C) {
  const d_f = d.N_F * d.A_fw / (FIELD_COIL_FILL * d.h_f);                 // coil depth, m
  const L_f = 2 * (d.L + d.w_p) + Math.PI * d_f + FIELD_TURN_END_ALLOWANCE_M; // mean turn, m
  const R_F = rhoCopper(T_C) * d.P * d.N_F * L_f / d.A_fw;                // all P coils in series, Ω
  return { d_f, L_f, R_F };
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
