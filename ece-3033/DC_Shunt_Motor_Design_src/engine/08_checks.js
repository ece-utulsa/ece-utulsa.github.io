/* TOC (this file): CHECKS — fit check, winding rules and design limits for one design and its
 * rated operating point. Pure functions; no display code.
 * [Brief §Fit check; §Armature winding decisions; §Design limits the tool should check;
 *  §Room for creative designs: three kinds of limit; §Overall score, gates]
 * Each check: { id, label, decision, kind, status, value, limit, source }.
 *   kind 'physical'  — blocks (red) when it fails: the motor cannot be built or does not run.
 *   kind 'practice'  — outside the usual range (amber): allowed, with the reason shown.
 *   status 'ok' | 'warn' | 'fail'.
 */

/* ═══ CONSTANTS ═══ */
const LIMITS = {
  voltsPerBarMax: 15,          // V, without interpoles [Still Art. 27; AAIEC] — a gate in the score
  barPitchWarn_m: 4e-3,        // warn below 4 mm (starting value) [Brief]
  barPitchReject_m: 2.5e-3,    // reject below 2.5 mm (starting value) [Brief]
  rotorSpeedMax: 30,           // m/s [Sathyabama] — a gate in the score
  slotFillMax: 0.40,           // bare copper / slot area, round wire (starting value) [Brief]
  toothB_max: 2.0,             // T, upper limit at 40 Hz [Still Art. 32]
  coreB_max: 1.2,              // T, upper limit at 40 Hz [Still Art. 32]
  poleB: [1.2, 1.7],           // T [AAIEC]
  frameB: [1.1, 1.4],          // T (starting value) [Brief]
  armJ: [2.3e6, 4.7e6],        // A/m² [Still Art. 29]
  fieldJ_max: 3.5e6,           // A/m² [AAIEC]
  e_r_max: 1.0,                // V, without interpoles (starting value) [Brief]
  Bav: [0.4, 0.8],             // T [AAIEC]
  ac: [15000, 50000],          // A/m [AAIEC; Still Art. 19]
  armATmax: 5000,              // armature ampere-turns per pole, up to 100 kW [Sathyabama]
  fieldToArmAT: [1.1, 2.5],    // field / armature ampere-turns [AAIEC]
  psi: [0.60, 0.80],           // pole-arc ratio [Still Art. 19, 32]
  slotsPerPoleMin: 9,          // [Sathyabama] (Still: 10)
  slotWidthToPitch: [0.4, 0.6],// [Still Art. 25–27]
  slotDepthToWidthMax: 3.5,    // about 3, 3.5 at most [Still Art. 25–27]
  airGap: [0.8e-3, 2e-3]       // m, 1 to 25 hp (starting value) [Brief]
};
const OVERSPEED_FACTOR = 1.25;  // overspeed test, 125 % of the rated-load speed [Brief §Test program, Stage 2] (starting value)

/* ═══ FUNCTIONS ═══ */

/** Field-coil fit [Brief §Fit check]: spare (m) between the coil's outer corner and the frame bore, and the neighbour check. */
function fieldCoilFit(d, gm, fc) {
  const R_fi = gm.D_o / 2 - d.t_y;                                        // frame inside radius
  const x = d.w_p / 2 + fc.d_f;
  const base = d.D / 2 + d.g + d.t_shoe;                                  // coil inner face, along the pole axis
  const spare = (x < R_fi ? Math.sqrt(R_fi * R_fi - x * x) : -Infinity) - base - d.h_f;
  const neighbourLimit = base * Math.tan(Math.PI / d.P);
  return { R_fi, x, base, spare, neighbourLimit, neighboursClear: x < neighbourLimit };
}

/** Coil span in slots: the whole number nearest S/P; on a tie a single-layer winding takes the odd one. */
function coilSpan(d) {
  const q = d.S / d.P;
  const lo = Math.floor(q), hi = Math.ceil(q);
  if (lo === hi) return lo;
  if (q - lo < hi - q) return lo;
  if (hi - q < q - lo) return hi;
  return d.N_layer === 1 ? (lo % 2 ? lo : hi) : lo;
}

/** Winding rules that decide whether the armature can be built [Brief §Armature winding decisions]. */
function windingRules(d, w) {
  const rules = [];
  rules.push({ id: 'closes', ok: w.closes, text: w.closes
    ? 'Commutator pitch y_c = ' + w.wholePitches.join(' or ') + ' bars, a whole number'
    : 'Commutator pitch y_c = ' + w.pitches.map(y => +y.toFixed(2)).join(' or ') + ' bars is not a whole number, so the winding does not close' });
  if (d.windingType === 'lap') {
    const ok = d.S % (d.P / 2) === 0;
    rules.push({ id: 'lapSlots', ok, text: 'Lap: S must be a multiple of P/2 = ' + (d.P / 2) + (ok ? '' : '; S = ' + d.S + ' is not') });
  }
  if (d.N_layer === 1) {
    const even = d.S % 2 === 0;
    const span = coilSpan(d);
    rules.push({ id: 'singleEven', ok: even, text: 'Single layer: S must be even' + (even ? '' : '; S = ' + d.S + ' is odd') });
    rules.push({ id: 'singleSpan', ok: span % 2 === 1, text: 'Single layer: the coil must span an odd number of slots; span = ' + span });
  }
  return rules;
}

/** All checks for a design; op is the rated-load operating point, or null with solveError set. */
function designChecks(d, op, solveError) {
  const w = windingLayout(d);
  const gm = magneticGeometry(d);
  const fc = fieldCoil(d, T_RATED_WINDING_C);
  const fit = fieldCoilFit(d, gm, fc);
  const out = [];
  /** Add one check. */
  const add = (id, label, decision, kind, pass, value, limit, source) =>
    out.push({ id, label, decision, kind, status: pass ? 'ok' : (kind === 'physical' ? 'fail' : 'warn'), value, limit, source });
  const mm = v => (v * 1e3).toFixed(1) + ' mm';

  for (const r of windingRules(d, w)) add('wind-' + r.id, 'Winding: ' + r.text, r.ok ? 5 : (r.id === 'closes' ? 7 : 5), 'physical', r.ok, '', '', 'Brief, armature winding decisions');
  const bp = barPitch(d, w);
  const barsUnderBrush = d.t_brush / bp;
  add('brushBars', 'Brush covers at least m bars', 7, 'physical', barsUnderBrush >= w.m, barsUnderBrush.toFixed(2) + ' bars', '≥ m = ' + w.m, 'Brief, checks on any winding');
  const vpb = voltsPerBar(d, w, d.V_T);
  add('voltsPerBar', 'Average volts per commutator bar', 5, 'physical', vpb <= LIMITS.voltsPerBarMax, vpb.toFixed(1) + ' V', '≤ 15 V', 'Still Art. 27; AAIEC notes (gate)');
  add('barPitchReject', 'Commutator bar pitch', 5, 'physical', bp >= LIMITS.barPitchReject_m, mm(bp), '≥ 2.5 mm (reject below)', 'starting value');
  add('barPitchWarn', 'Commutator bar pitch', 5, 'practice', bp >= LIMITS.barPitchWarn_m, mm(bp), '≥ 4 mm (warn below)', 'starting value');
  const fill = slotFill(d, w);
  add('slotFill', 'Conductors fit the slot (bare copper / slot area)', 9, 'physical', fill <= LIMITS.slotFillMax, fill.toFixed(2), '≤ 0.40', 'starting value');
  add('coilFit', 'Field coil clears the frame bore', 11, 'physical', fit.spare >= 0, Number.isFinite(fit.spare) ? mm(fit.spare) + ' to spare' : 'coil wider than the frame', '≥ 0 mm', 'Brief, fit check');
  add('coilNeighbour', 'Neighbouring field coils clear', 11, 'physical', fit.neighboursClear, mm(fit.x), '< ' + mm(fit.neighbourLimit), 'Brief, fit check');
  add('coreDepth', 'Core depth h_c is positive', 3, 'physical', gm.h_c > 0, mm(gm.h_c), '> 0', 'Brief, fit check');
  add('ratedOutput', 'Motor reaches rated output (5 hp)', 8, 'physical', !!op, op ? (op.P_out / W_PER_HP).toFixed(2) + ' hp' : String(solveError || 'not solved'), '5 hp', 'Brief, gates');
  if (!op) return { checks: out, fit, w, gm, fc };

  const v = OVERSPEED_FACTOR * op.v_rotor;                                // gate at the 125 % overspeed test (Doug, 16 Dec 2026)
  add('rotorSpeed', 'Rotor surface speed at 125 % overspeed', 3, 'physical', v <= LIMITS.rotorSpeedMax, v.toFixed(1) + ' m/s', '≤ 30 m/s', 'Sathyabama notes (gate)');
  const m = op.mag;
  add('toothB', 'Tooth flux density B_t', 4, 'practice', m.B_t <= LIMITS.toothB_max, m.B_t.toFixed(2) + ' T', '≤ 2.0 T (upper limit at 40 Hz)', 'Still Art. 32');
  add('coreB', 'Core flux density B_c', 3, 'practice', m.B_c <= LIMITS.coreB_max, m.B_c.toFixed(2) + ' T', '≤ 1.2 T (at 40 Hz)', 'Still Art. 32');
  add('poleB', 'Pole-body flux density B_p', 11, 'practice', m.B_p >= LIMITS.poleB[0] && m.B_p <= LIMITS.poleB[1], m.B_p.toFixed(2) + ' T', '1.2 to 1.7 T', 'AAIEC notes');
  add('frameB', 'Frame flux density B_y', 12, 'practice', m.B_y >= LIMITS.frameB[0] && m.B_y <= LIMITS.frameB[1], m.B_y.toFixed(2) + ' T', '1.1 to 1.4 T', 'starting value');
  const J = op.J_A;
  add('armJ', 'Armature current density', 9, 'practice', J >= LIMITS.armJ[0] && J <= LIMITS.armJ[1], (J / 1e6).toFixed(2) + ' A/mm²', '2.3 to 4.7 A/mm²', 'Still Art. 29');
  const Jf = op.I_F / d.A_fw;
  add('fieldJ', 'Field current density', 11, 'practice', Jf <= LIMITS.fieldJ_max, (Jf / 1e6).toFixed(2) + ' A/mm²', '≤ 3.5 A/mm²', 'AAIEC notes');
  add('e_r', 'Commutation voltage e_r', 10, 'practice', op.e_r < LIMITS.e_r_max, op.e_r.toFixed(2) + ' V', '< 1 V without interpoles', 'starting value');
  const Bav = d.psi * m.B_g;
  add('Bav', 'Average gap density B_av = ψ B_g', 2, 'practice', Bav >= LIMITS.Bav[0] && Bav <= LIMITS.Bav[1], Bav.toFixed(2) + ' T', '0.4 to 0.8 T', 'AAIEC notes');
  const ac = (op.I_A / w.a) * w.Z / (Math.PI * d.D);
  add('ac', 'Electric loading ac', 8, 'practice', ac >= LIMITS.ac[0] && ac <= LIMITS.ac[1], Math.round(ac).toLocaleString('en-US') + ' A/m', '15,000 to 50,000 A/m (about 12,600 at 10 kW)', 'AAIEC notes; Still Art. 19');
  const armAT = op.I_A * w.Z / (2 * w.a * d.P);
  add('armAT', 'Armature ampere-turns per pole', 8, 'practice', armAT <= LIMITS.armATmax, Math.round(armAT).toLocaleString('en-US') + ' A-t', '≤ 5,000 A-t', 'Sathyabama notes');
  const ratio = op.NI / armAT;
  add('ATratio', 'Field / armature ampere-turns', 11, 'practice', ratio >= LIMITS.fieldToArmAT[0] && ratio <= LIMITS.fieldToArmAT[1], ratio.toFixed(2), '1.1 to 2.5', 'AAIEC notes');
  add('psi', 'Pole-arc ratio ψ', 2, 'practice', d.psi >= LIMITS.psi[0] && d.psi <= LIMITS.psi[1], d.psi.toFixed(2), '0.60 to 0.80', 'Still Art. 19, 32');
  add('slotsPerPole', 'Slots per pole', 4, 'practice', d.S / d.P >= LIMITS.slotsPerPoleMin, (d.S / d.P).toFixed(2), '≥ 9 (some designers use 10)', 'Sathyabama notes; Still');
  const swr = d.w_s / gm.lambda_s;
  add('slotWidth', 'Slot width / slot pitch', 4, 'practice', swr >= LIMITS.slotWidthToPitch[0] && swr <= LIMITS.slotWidthToPitch[1], swr.toFixed(2), '0.4 to 0.6', 'Still Art. 25–27');
  const sdr = d.d_s / d.w_s;
  add('slotDepth', 'Slot depth / slot width', 4, 'practice', sdr <= LIMITS.slotDepthToWidthMax, sdr.toFixed(2), 'about 3, 3.5 at most', 'Still Art. 25–27');
  const ins = INSULATION_CLASSES[d.insulationClass];
  for (const [id, label, dec, rise] of [['armRise', 'Armature temperature rise', 9, op.dT_A], ['fieldRise', 'Field-coil temperature rise', 11, op.dT_F]]) {
    const hot = AMBIENT_C + rise + HOT_SPOT_ADD_C;                       // hot-spot temperature, °C
    add(id, label + ' (Class ' + d.insulationClass + ')', dec, 'physical', rise <= ins.riseC && hot <= ins.totalC,
      rise.toFixed(0) + ' °C rise; hot spot ' + hot.toFixed(0) + ' °C', '≤ ' + ins.riseC + ' °C rise; hot spot ≤ ' + ins.totalC + ' °C',
      'Brief, insulation class (gate)');
  }
  add('airGap', 'Air gap g', 2, 'practice', d.g >= LIMITS.airGap[0] && d.g <= LIMITS.airGap[1], mm(d.g), '0.8 to 2 mm', 'starting value');
  return { checks: out, fit, w, gm, fc, extra: { Bav, ac, armAT, ratio, Jf, barPitch: bp, voltsPerBar: vpb, fill } };
}
