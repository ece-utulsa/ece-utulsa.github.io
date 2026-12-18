/* TOC (this file): ARMATURE WINDING
 *   CONSTANTS — mean-turn length terms, whole-pitch tolerance
 *   FUNCTIONS — polePitch, windingLayout, gcd, meanTurnLength, armatureResistance,
 *               armatureCurrentDensity, slotFill, barPitch, voltsPerBar
 * [Brief §Winding and induced voltage; §Armature winding decisions]
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const L_MT_TURN_FACTOR = 2.8;               // L_mt = 2L + 2.8 τ + 2 d_s + 0.051 (m) [Brief]
const L_MT_END_ALLOWANCE_M = 0.051;         // m, same equation
const WHOLE_PITCH_TOL = 1e-9;               // a pitch this close to a whole number counts as whole (bars)
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** Pole pitch τ = πD/P (m). */
function polePitch(d) { return Math.PI * d.D / d.P; }

/** Coils C, conductors Z, parallel paths a and commutator pitch / closure for a design. */
function windingLayout(d) {
  const C = d.N_layer / 2 * d.S * d.u;                    // C = (N_layer/2) S u
  const Z = 2 * C * d.T_c;                                // Z = 2 C T_c
  const m = d.plex;
  let a, pitches;
  if (d.windingType === 'lap') {
    a = m * d.P;                                          // lap: a = m P
    pitches = [m, -m];                                    // y_c = ± m
  } else if (d.windingType === 'wave') {
    a = 2 * m;                                            // wave: a = 2 m
    pitches = [(C + m) / (d.P / 2), (C - m) / (d.P / 2)]; // y_c = (C ± m)/(P/2), must be whole
  } else {
    throw new Error('windingType must be "lap" or "wave"');
  }
  const wholePitches = pitches.filter(y => Number.isInteger(y) || Math.abs(y - Math.round(y)) < WHOLE_PITCH_TOL).map(Math.round);
  const closes = Number.isInteger(C) && wholePitches.length > 0;
  const circuits = closes ? gcd(C, Math.abs(wholePitches[0])) : null; // separate closed circuits = gcd(C, y_c)
  return { C, Z, a, m, pitches, wholePitches, closes, circuits };
}

/** Greatest common divisor of two non-negative integers. */
function gcd(x, y) { while (y) { const t = y; y = x % y; x = t; } return x; }

/** Mean length of one armature turn L_mt (m). */
function meanTurnLength(d) {
  return 2 * d.L + L_MT_TURN_FACTOR * polePitch(d) + 2 * d.d_s + L_MT_END_ALLOWANCE_M;
}

/** Armature resistance R_A (Ω) at T_C: ρ (Z/2) L_mt / (A_w a²). */
function armatureResistance(d, w, T_C) {
  return rhoCopper(T_C) * (w.Z / 2) * meanTurnLength(d) / (d.A_w * w.a * w.a);
}

/** Armature conductor current density (A/m²) = (I_A/a)/A_w. */
function armatureCurrentDensity(d, w, I_A) { return I_A / w.a / d.A_w; }

/** Slot fill, bare copper / slot area, with slot area w_s d_s (rectangular slot). */
function slotFill(d, w) { return (w.Z / d.S) * d.A_w / (d.w_s * d.d_s); }

/** Commutator bar pitch (m) = π D_comm / C. */
function barPitch(d, w) { return Math.PI * d.D_comm / w.C; }

/** Average volts per commutator bar = V_T P / C. Rule confirmed by Doug, 16 Dec 2026 (not written in the brief). */
function voltsPerBar(d, w, V_T) { return V_T * d.P / w.C; }
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
