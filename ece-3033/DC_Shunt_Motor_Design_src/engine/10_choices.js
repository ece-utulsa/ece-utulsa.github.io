/* TOC (this file): GUIDED CHOICES
 *   CONSTANTS — ratings offered, the reference motor's choices, the choice ranges at 5 hp, dependent-geometry rules
 *   FUNCTIONS — snapTo, rangesFor, designOf
 * The guided level stores a design as choices (lengths in mm, so every choice is an exact menu value); designOf turns
 * them into an engine design object. For a rating other than 5 hp the ranges and the held sizes scale by
 * k from Rule S (ratingScale, 07_reference_motor.js). Every range here is a placeholder (data page).
 */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MM_PER_M = 1000;                 // m → mm for the choices kept in mm
const RATINGS_HP = CATALOG_RATINGS.map(c => c.hp);  // ratings offered in decision 1
const REFERENCE_HP = REFERENCE_DESIGN.P_rated_W / W_PER_HP; // 5 hp, the brief's reference motor
const CONTROL_RANGES = Object.freeze({  // [lo, hi, step] at 5 hp; proposed ranges, marked as placeholders on the data page
  T_c: [1, 6], armAWG: [12, 20], N_F: [1000, 4000, 100], fieldAWG: [22, 28],       // Doug's ruling 16 Dec 2026
  g_mm: [0.8, 4.0, 0.1],               // mm; above 2.0 mm is amber (Doug, 17 Dec 2026: "maybe even allow larger than nominal air gaps")
  D_mm: [130, 190, 1], L_mm: [70, 125, 1], // mm; from the engine sweep (ruling 17 Dec 2026, open decisions 2 and 3); not from a source
  S: [18, 72],                         // slots; wide enough for 9 slots per pole at 2 to 6 poles (proposal)
  w_s_mm: [4.0, 8.0, 0.1], d_s_mm: [12, 30, 0.5], // mm, slot width and depth (proposal; the checks judge them)
  u: [1, 4],                           // coil sides per layer in each slot (proposal)
  d_shaft_mm: [30, 40, 2], d_b_mm: [25, 35, 5],     // mm, shaft Ø between the bearings and bearing bore (proposal)
  span_mm: [260, 380, 20], overhang_mm: [40, 80, 10], // mm, bearing span and belt overhang (proposal)
  D_comm_mm: [70, 130, 5], L_comm_mm: [20, 60, 5],   // mm, commutator diameter and length (proposal). The low end reaches the smallest
                                       // slot-bottom diameter offered (130 − 2 × 30 mm), so decision 10 always has a commutator that fits under the coil ends
  t_brush_mm: [6, 16, 1], w_brush_mm: [10, 25, 2.5], // mm, brush thickness along the commutator and length along the axis (proposal)
  t_y_mm: [10, 30, 1]                  // mm, frame thickness (proposal)
});
/* Ranges that scale with the rating: lengths by k; wire gauges by the change in current (AWG area halves every
 * AWG_STEPS_PER_HALVING gauges): armature current goes with the rating ratio, field wire area with k (mean turn).
 * The rest (poles, slots, u, turns, N_F, the gap) keep their 5 hp ranges. */
const RANGE_LENGTH_KEYS = ['D_mm', 'L_mm', 'w_s_mm', 'd_s_mm', 'd_shaft_mm', 'd_b_mm', 'span_mm', 'overhang_mm', 'D_comm_mm', 'L_comm_mm', 't_brush_mm', 'w_brush_mm', 't_y_mm'];
const AWG_STEPS_PER_HALVING = 3;       // AWG: the area halves every 3 gauges (diameter ratio 92^(1/39) per gauge, so area 92^(6/39) ≈ 2.0 over 3)
const FRAME_STEELS = ['Steel1020', 'SteelCastingAsCast', 'GrayCastIronAsCast']; // frame materials offered: the three frame curves in the B–H library
const BOLT_COUNTS = [1, 2];            // pole bolts per pole offered (proposal)
const BOLT_SIZES = ['M8', 'M10', 'M12']; // ISO metric coarse sizes offered (proposal)
const POLE_CHOICES = [2, 4, 6];        // P offered (Doug, 17 Dec 2026: "picks the number of poles too")
const SHAFT_END_ALLOW_M = REFERENCE_DESIGN.L_shaft - REFERENCE_DESIGN.bearingSpan; // m at 5 hp, shaft length = bearing span + this (480 − 320 mm); × k
const FRAME_END_ALLOW_M = REFERENCE_DESIGN.L_fr - REFERENCE_DESIGN.L;  // m at 5 hp, frame length = L + this (157 − 97 = 60 mm), rule; × k
const POLE_BODY_TO_PITCH = REFERENCE_DESIGN.w_p / (Math.PI * REFERENCE_DESIGN.D / REFERENCE_DESIGN.P); // pole body width / pole pitch, held at the reference's value
const REFERENCE_CHOICE = Object.freeze({ hp: REFERENCE_HP, P: 4, g_mm: 1.2, D_mm: 160, L_mm: 97, S: 39, w_s_mm: 5.4, d_s_mm: 20, N_layer: 2, u: 3,
  windingType: 'wave', plex: 1, T_c: 3, armAWG: 14, N_F: 2200, fieldAWG: 25,
  d_shaft_mm: 38, d_b_mm: 35, span_mm: 320, overhang_mm: 60, boltsPerPole: 2, boltSize: 'M10', // pole bolts: not in the data, starting picks
  D_comm_mm: 120, L_comm_mm: 45, t_brush_mm: 8, w_brush_mm: 12.5, t_y_mm: 18, frameSteel: 'Steel1020' });
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── FUNCTIONS ────────────────────────────────────────────────────────────────────────────────────

/** v rounded to the nearest multiple of step, without floating-point tails. */
function snapTo(v, step) {
  const dec = (String(step).split('.')[1] || '').length;
  return Number((Math.round(v / step) * step).toFixed(dec));
}

/** Choice ranges for a rating of hp: the 5 hp ranges, lengths × k and wire gauges shifted (see RANGE_LENGTH_KEYS). */
function rangesFor(hp) {
  const ratio = hp / REFERENCE_HP, k = ratingScale(hp);
  const out = Object.assign({}, CONTROL_RANGES);
  for (const key of RANGE_LENGTH_KEYS) {
    const [lo, hi, step] = CONTROL_RANGES[key];
    out[key] = [snapTo(lo * k, step), snapTo(hi * k, step), step];
  }
  const armShift = Math.round(AWG_STEPS_PER_HALVING * Math.log2(ratio)), fieldShift = Math.round(AWG_STEPS_PER_HALVING * Math.log2(k));
  out.armAWG = [CONTROL_RANGES.armAWG[0] - armShift, CONTROL_RANGES.armAWG[1] - armShift];
  out.fieldAWG = [CONTROL_RANGES.fieldAWG[0] - fieldShift, CONTROL_RANGES.fieldAWG[1] - fieldShift];
  return Object.freeze(out);
}

/**
 * Engine design object for a set of guided choices: the base design of the rating (ratedBase) with the choices, and
 * the dependent-geometry rules (shown on the data page): brush arms = P; frame length = L + 60 mm × k; shaft length =
 * bearing span + 160 mm × k; pole body width = the reference's share of the pole pitch, so ψ and the pole shape keep
 * their proportions when P or D change.
 */
function designOf(ch) {
  const base = ratedBase(ch.hp), D = ch.D_mm / MM_PER_M, L = ch.L_mm / MM_PER_M;
  return Object.assign(base, { P: ch.P, g: ch.g_mm / MM_PER_M, D, L, S: ch.S, w_s: ch.w_s_mm / MM_PER_M, d_s: ch.d_s_mm / MM_PER_M,
    N_layer: ch.N_layer, u: ch.u, windingType: ch.windingType, plex: ch.plex, T_c: ch.T_c,
    A_w: awgArea(ch.armAWG), N_F: ch.N_F, A_fw: awgArea(ch.fieldAWG),
    brushArms: ch.P, L_fr: L + FRAME_END_ALLOW_M * base.scale, w_p: POLE_BODY_TO_PITCH * Math.PI * D / ch.P,
    d_shaft: ch.d_shaft_mm / MM_PER_M, d_b: ch.d_b_mm / MM_PER_M, bearingSpan: ch.span_mm / MM_PER_M, beltOverhang: ch.overhang_mm / MM_PER_M,
    L_shaft: ch.span_mm / MM_PER_M + SHAFT_END_ALLOW_M * base.scale,
    D_comm: ch.D_comm_mm / MM_PER_M, L_comm: ch.L_comm_mm / MM_PER_M, t_brush: ch.t_brush_mm / MM_PER_M, w_brush: ch.w_brush_mm / MM_PER_M,
    t_y: ch.t_y_mm / MM_PER_M, frameSteel: ch.frameSteel });
}
// ── END FUNCTIONS ────────────────────────────────────────────────────────────────────────────────
