/* TOC (this file): MECHANICAL PARTS
 *   CONSTANTS — housing and hardware allowance
 *   FUNCTIONS — toothMass, coreBackMass, poleMass, frameMass, shaftMass, commutatorMass,
 *               armatureCopperMass, fieldCopperMass, partMasses
 * Part masses from the drawing dimensions.
 * [Brief §Weight, inertia and cost: "Calculate each part's volume from the drawing dimensions,
 * then multiply by density"]. Rules not written in the brief are marked with Doug's confirmation (16 Dec 2026).
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const HOUSING_HARDWARE_ALLOWANCE_KG = 12.0;  // "Housing and hardware allowance 12.0 kg" [Brief], at 5 hp
const VOLUME_SCALE_EXPONENT = 3;            // a mass scales as k³ with the linear size
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Tooth iron mass (kg) = S w_t d_s L_i × 7650. Confirmed by Doug, 16 Dec 2026. */
function toothMass(d, gm) { return d.S * gm.w_t * d.d_s * gm.L_i * DENSITY_LAMINATION; }

/** Armature core-back mass (kg): annulus from slot bottom to shaft bore × L_i × 7650. Confirmed by Doug, 16 Dec 2026. */
function coreBackMass(d, gm) {
  const Dr = d.D - 2 * d.d_s;
  return (circleArea(Dr) - circleArea(d.D_bore)) * gm.L_i * DENSITY_LAMINATION;
}

/** Pole body + shoe mass (kg), all P poles. Rule confirmed by Doug, 16 Dec 2026 (not in the brief): laminated at 7650 kg/m³,
 *  stacking 0.95, body w_p × (h_p − t_shoe), shoe arc ψτ × t_shoe. */
function poleMass(d, gm) {
  const body = d.w_p * (d.h_p - d.t_shoe);
  const shoe = d.psi * gm.tau * d.t_shoe;
  return d.P * (body + shoe) * gm.L_i * DENSITY_LAMINATION;
}

/** Frame mass (kg): ring D_o by t_y, length L_fr, 7850 kg/m³. */
function frameMass(d, gm) {
  const Di = gm.D_o - 2 * d.t_y;
  return (circleArea(gm.D_o) - circleArea(Di)) * d.L_fr * DENSITY_FRAME_SHAFT;
}

/** Shaft mass (kg): mean diameter × length, 7850 kg/m³. */
function shaftMass(d) { return circleArea(d.d_shaft) * d.L_shaft * DENSITY_FRAME_SHAFT; }

/** Commutator copper mass (kg): ring D_comm by bore, length L_comm, 8933 kg/m³ (mica not deducted). */
function commutatorMass(d) {
  return (circleArea(d.D_comm) - circleArea(d.D_comm_bore)) * d.L_comm * DENSITY_COPPER;
}

/** Armature copper mass (kg): (Z/2) turns × L_mt × A_w × 8933. */
function armatureCopperMass(d, w) { return (w.Z / 2) * meanTurnLength(d) * d.A_w * DENSITY_COPPER; }

/** Field copper mass (kg): P N_F L_f A_fw × 8933. */
function fieldCopperMass(d, fc) { return d.P * d.N_F * fc.L_f * d.A_fw * DENSITY_COPPER; }

/** All part masses and the total (kg). */
function partMasses(d, w, gm, fc) {
  const m = {
    teeth: toothMass(d, gm),
    coreBack: coreBackMass(d, gm),
    poles: poleMass(d, gm),
    frame: frameMass(d, gm),
    shaft: shaftMass(d),
    commutator: commutatorMass(d),
    armatureCopper: armatureCopperMass(d, w),
    fieldCopper: fieldCopperMass(d, fc),
    allowance: HOUSING_HARDWARE_ALLOWANCE_KG * Math.pow(d.scale, VOLUME_SCALE_EXPONENT)   // × k³ for another rating (v0.7.3, assumed)
  };
  m.laminations = m.teeth + m.coreBack;
  m.total = m.laminations + m.poles + m.frame + m.shaft + m.commutator + m.armatureCopper + m.fieldCopper + m.allowance;
  return m;
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
