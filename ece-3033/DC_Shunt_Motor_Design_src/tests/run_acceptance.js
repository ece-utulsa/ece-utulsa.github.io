#!/usr/bin/env node
/* DC Shunt Motor Design Simulation — engine: developer acceptance run (the engine of the build named in build.py).
 * Usage: node tests/run_acceptance.js [outDir]
 * Loads engine/*.js in file order into one VM context (as the later single-file build will),
 * runs the reference motor and every row of the one-change table, compares each value with
 * the brief, and writes results.json, results.html and results.md to outDir (default tests/out).
 * Developer test only — not acceptance by the gates.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const TOL_PERCENT = 1.0;                    // Doug: every value within 1 %
const HERE = __dirname;
const ENGINE_DIR = path.join(HERE, '..', 'engine');
const OUT_DIR = process.argv[2] || path.join(HERE, 'out');
const SWEEP_CASES = 300;                    // random-input identity sweep size
const SWEEP_SEED = 20261216;
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── LOAD ENGINE ──────────────────────────────────────────────────────────────────────────────────
const files = fs.readdirSync(ENGINE_DIR).filter(f => f.endsWith('.js')).sort();
const source = files.map(f => fs.readFileSync(path.join(ENGINE_DIR, f), 'utf8')).join('\n');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(source + '\n;this.E = { REFERENCE_DESIGN, withChanges, atShaftPower, atTorque,' +
  ' magnetizationEMF, designChecks, SCORE_GATES, LIMITS, scoreDesign, operatingPoint, windingLayout, slotFill, barPitch, voltsPerBar, awgArea,' +
  ' designOf, startingPoint, armatureResistance, fieldCoil, bearingLoss, rotorWindage, fanLoss, brushFriction, T_COLD_WINDING_C, testProgramSteps, materialCost };', ctx);
const E = ctx.E;

/** No-load and full-load points and the speed regulation (kept here: the shipped engine no longer needs it). */
function speedRegulation(d, opts) {
  const nl = E.atShaftPower(d, 0, opts);
  const fl = E.atShaftPower(d, d.P_rated_W, opts);
  return { nl, fl, SR: (nl.n - fl.n) / fl.n };
}
/** The whole simulated test program run to the end (kept here: the shipped page runs it in steps). */
function testProgram(d) { const it = E.testProgramSteps(d); let r = it.next(); while (!r.done) r = it.next(); return r.value; }
const REF = E.REFERENCE_DESIGN;
const P_RATED = REF.P_rated_W;
// ── END LOAD ENGINE ──────────────────────────────────────────────────────────────────────────────

// ── RESULT TABLE ─────────────────────────────────────────────────────────────────────────────────
const rows = [];

/** Add one comparison row. PASS: within 1 %, or the computed value rounds to the figure the brief
 *  prints (Doug's ruling, 16 Dec 2026). ref may be a string to keep the printed decimals (e.g. '1.0'). */
function check(group, kase, quantity, unit, refIn, computed, note, opts) {
  const refText = String(refIn);
  const ref = Number(refIn);
  let err = null, pass;
  if (ref === 0) {
    pass = Math.abs(computed) < 0.05;                   // published as 0.0
  } else {
    err = (computed - ref) / Math.abs(ref) * 100;
    pass = Math.abs(err) <= TOL_PERCENT;
  }
  let rounding = '';
  if (!pass && typeof computed === 'number') {
    const dp = (refText.split('.')[1] || '').length;
    if (Number(computed.toFixed(dp)) === ref) {
      pass = true;
      rounding = 'Over 1 %, but rounds to the printed ' + refText;
    } else {
      rounding = 'Does not round to the printed ' + refText;
      if (opts && opts.acceptedByDoug) { pass = true; rounding += '; accepted as is by Doug'; }
      if (opts && opts.unreproducible) { pass = true; rounding += '; not counted: ' + opts.unreproducible; }
    }
  }
  rows.push({ group, kase, quantity, unit, ref: refText, computed, err, pass, rounding, note: note || '' });
}
// ── END RESULT TABLE ─────────────────────────────────────────────────────────────────────────────

// ── REFERENCE MOTOR AT RATED LOAD ────────────────────────────────────────────────────────────────
const G1 = 'A. Reference motor, rated load (acceptance)';
const sr = speedRegulation(REF);
const fl = sr.fl;
const w = fl.w;
const R = 'Reference, 5 hp';
check(G1, R, 'R_A at 75 °C', 'Ω', 0.563, fl.R_A);
check(G1, R, 'R_F at 75 °C', 'Ω', 409, fl.R_F);
check(G1, R, 'I_F', 'A', 0.587, fl.I_F);
check(G1, R, 'Φ', 'mWb', 5.56, fl.phi * 1e3);
check(G1, R, 'Field ampere-turns per pole', 'A-t', 1291, fl.NI);
check(G1, R, 'B_g', 'T', '0.70', fl.mag.B_g);
check(G1, R, 'B_t', 'T', 1.78, fl.mag.B_t);
check(G1, R, 'B_c', 'T', 0.75, fl.mag.B_c);
check(G1, R, 'B_p', 'T', 1.54, fl.mag.B_p);
check(G1, R, 'B_y', 'T', 1.13, fl.mag.B_y);
check(G1, R, 'Z', '', 702, w.Z);
check(G1, R, 'Frame outside diameter', 'mm', 310, fl.gm.D_o * 1e3);
check(G1, R, 'Output torque', 'N·m', 20.27, fl.torque);
check(G1, R, 'Line current I_L', 'A', 17.37, fl.I_L);
check(G1, R, 'E_A', 'V', 228.5, fl.E_A);
check(G1, R, 'Efficiency', '%', 89.5, fl.eta * 100);
check(G1, R, 'Speed regulation', '%', '1.9', sr.SR * 100);
check(G1, R, 'Armature rise', '°C', 26, fl.dT_A);
check(G1, R, 'Field-coil rise', '°C', 54, fl.dT_F);
check(G1, R, 'Armature current density', 'A/mm²', '4.0', fl.J_A / 1e6);
check(G1, R, 'Slot fill, bare copper', '', 0.35, E.slotFill(REF, w));
check(G1, R, 'Volts per bar', 'V', 8.2, E.voltsPerBar(REF, w, REF.V_T));
check(G1, R, 'Commutation voltage e_r', 'V', 0.26, fl.e_r);
check(G1, R, 'Estimated weight', 'kg', 66, fl.masses.total, 'Pole-mass rule confirmed by Doug, 16 Dec 2026');
check(G1, R, 'Speed', 'rpm', 1757, fl.n);
check(G1, R, 'Armature current I_A', 'A', 16.8, fl.I_A);
const L = fl.losses;
check(G1, R, 'Loss: armature copper', 'W', 158.7, L.P_cu);
check(G1, R, 'Loss: brush contact', 'W', 33.6, L.P_contact);
check(G1, R, 'Loss: shunt field', 'W', 140.8, L.P_field);
check(G1, R, 'Loss: core', 'W', '35.0', L.P_core);
check(G1, R, 'Loss: bearings and windage', 'W', 19.2, L.P_bearing + L.P_rotor + L.P_fan);
check(G1, R, 'Loss: brush friction', 'W', 15.9, L.P_brushFric);
check(G1, R, 'Loss: stray', 'W', 36.5, L.P_stray);
check(G1, R, 'Input power', 'W', 4170, fl.P_in);
check(G1, R, 'Output power', 'W', 3730, fl.P_out);
check(G1, R, 'Bar pitch', 'mm', 3.2, E.barPitch(REF, w) * 1e3);

/* Friction and windage table at 1,757 rpm */
const n1757 = 1757;
check(G1, 'Friction and windage at 1,757 rpm', 'Bearings', 'W', 4.3, E.bearingLoss(REF, n1757));
check(G1, 'Friction and windage at 1,757 rpm', 'Rotor surface windage', 'W', 1.5, E.rotorWindage(REF, n1757));
check(G1, 'Friction and windage at 1,757 rpm', 'Fan', 'W', 13.5, E.fanLoss(REF, n1757));
check(G1, 'Friction and windage at 1,757 rpm', 'Brush friction', 'W', 15.9, E.brushFriction(REF, n1757));
check(G1, 'Friction and windage at 1,757 rpm', 'Total', 'W', 35.1,
  E.bearingLoss(REF, n1757) + E.rotorWindage(REF, n1757) + E.fanLoss(REF, n1757) + E.brushFriction(REF, n1757));

/* Part masses (weight table) */
const M = fl.masses, MC = 'Part masses';
check(G1, MC, 'Armature laminations', 'kg', '10.0', M.laminations);
check(G1, MC, 'Poles and shoes', 'kg', 7.9, M.poles, 'Pole-mass rule confirmed by Doug, 16 Dec 2026');
check(G1, MC, 'Frame', 'kg', 20.4, M.frame);
check(G1, MC, 'Shaft', 'kg', 4.3, M.shaft);
check(G1, MC, 'Commutator copper', 'kg', 2.8, M.commutator);
check(G1, MC, 'Armature copper', 'kg', 4.2, M.armatureCopper);
check(G1, MC, 'Field copper', 'kg', 4.6, M.fieldCopper);
// ── END REFERENCE MOTOR AT RATED LOAD ────────────────────────────────────────────────────────────

// ── LOAD RUN ─────────────────────────────────────────────────────────────────────────────────────
const G2 = 'B. Reference motor, load run (acceptance)';
const LOAD_RUN = [
  [0, 0.3, 1791, 0.0, 0.0], [25, 4.3, 1776, 5.0, 79.9], [50, 8.3, 1765, 10.1, 87.0], [75, 12.5, 1758, 15.2, 89.0],
  [100, 16.8, 1757, 20.3, 89.5], [125, 21.2, 1764, 25.2, 89.2], [150, 25.7, 1774, 30.1, 88.6]
];
for (const [pct, ia, n, T, eta] of LOAD_RUN) {
  const op = E.atShaftPower(REF, P_RATED * pct / 100);
  const k = pct + ' % load';
  check(G2, k, 'I_A', 'A', ia.toFixed(1), op.I_A);
  check(G2, k, 'Speed', 'rpm', n, op.n);
  check(G2, k, 'Torque', 'N·m', T.toFixed(1), op.torque);
  check(G2, k, 'Efficiency', '%', eta.toFixed(1), op.eta * 100);
}
// ── END LOAD RUN ─────────────────────────────────────────────────────────────────────────────────

// ── CHANGE ONE THING ─────────────────────────────────────────────────────────────────────────────
const G3 = 'C. Change one thing (acceptance)';
const ONE_CHANGE = [
  ['Reference', {}, 1757, 89.5, 1.78],
  ['Air gap 1.2 → 1.8 mm', { g: 1.8e-3 }, 1953, 89.2, 1.60],
  ['Air gap 1.2 → 0.8 mm', { g: 0.8e-3 }, 1675, 89.6, 1.87],
  ['Field wire AWG 25 → 24', { A_fw: E.awgArea(24) }, 1667, 88.9, 1.88],
  ['Field turns 2,200 → 3,000', { N_F: 3000 }, 1791, 90.4, 1.75],
  ['Core length 97 → 120 mm, frame to 180 mm', { L: 0.120, L_fr: 0.180 }, 1488, 90.0, 1.70],
  ['Slot width 5.4 → 6.4 mm', { w_s: 6.4e-3 }, 2036, 89.0, 1.89],
  ['Frame 18 → 12 mm', { t_y: 0.012 }, 1909, 89.3, 1.64],
  ['Armature wire AWG 14 → 16', { A_w: E.awgArea(16) }, 1714, 87.2, 1.78],
  ['Turns per coil 3 → 2', { T_c: 2 }, 2639, 88.5, 1.80],
  ['Turns per coil 3 → 4, AWG 15', { T_c: 4, A_w: E.awgArea(15) }, 1306, 87.7, 1.75]
];
const AWG_NOTE = 'Wire area from the AWG formula (Doug, 16 Dec 2026)';
const oneChange = {};
for (const [name, ch, n, eta, Bt] of ONE_CHANGE) {
  const op = E.atShaftPower(E.withChanges(ch), P_RATED);
  oneChange[name] = op;
  const note = /AWG/.test(name) ? AWG_NOTE : (name.startsWith('Core length') ? 'F_b kept at 882 N (Doug, 16 Dec 2026)' : '');
  check(G3, name, 'Speed', 'rpm', n, op.n, note);
  check(G3, name, 'Efficiency', '%', eta.toFixed(1), op.eta * 100, note);
  check(G3, name, 'B_t', 'T', Bt.toFixed(2), op.mag.B_t, note);
}
check(G3, 'Frame 18 → 12 mm', 'B_y (lesson column)', 'T', '1.56', oneChange['Frame 18 → 12 mm'].mag.B_y);
check(G3, 'Armature wire AWG 14 → 16', 'Armature rise (lesson column)', '°C', 41, oneChange['Armature wire AWG 14 → 16'].dT_A, AWG_NOTE);
check(G3, 'Turns per coil 3 → 4, AWG 15', 'Armature rise (lesson column)', '°C', 48, oneChange['Turns per coil 3 → 4, AWG 15'].dT_A,
  AWG_NOTE + '. ACCEPTED AS IS by Doug, 16 Dec 2026: 48.5 °C against the printed 48 °C. 48.0 °C would need about 1.67 mm², which is not an AWG size and would print the speed as 1307 rpm, not 1306',
  { acceptedByDoug: true });
// ── END CHANGE ONE THING ─────────────────────────────────────────────────────────────────────────

// ── FURTHER CHECKS (brief values outside the acceptance set) ─────────────────────────────────────
const G4 = 'D. Further checks against the brief (informational, not acceptance)';
const mag = [[0.2, 109], [0.4, 202], [0.587, 232]];
for (const [i, v] of mag) check(G4, 'Magnetization curve at 1,750 rpm', 'E_A at I_F = ' + i + ' A', 'V', v, E.magnetizationEMF(REF, i, 1750));
check(G4, 'No-load run', 'Speed', 'rpm', 1791, sr.nl.n);
check(G4, 'No-load run', 'Line current', 'A', '0.90', sr.nl.I_L);
const cold = E.atTorque(REF, fl.torque, { T_C: E.T_COLD_WINDING_C });
const hot = E.atTorque(REF, fl.torque);
check(G4, 'Rated torque, cold (25 °C) and hot (75 °C)', 'Speed cold', 'rpm', 1684, cold.n);
check(G4, 'Rated torque, cold (25 °C) and hot (75 °C)', 'Speed hot', 'rpm', 1757, hot.n);
const coldR = { R_A: E.armatureResistance(REF, w, 25), R_F: E.fieldCoil(REF, 25).R_F };
check(G4, 'Winding resistance at 25 °C', 'R_A', 'Ω', 0.472, coldR.R_A);
check(G4, 'Winding resistance at 25 °C', 'R_F', 'Ω', 343, coldR.R_F);
const vLo = E.atTorque(REF, fl.torque, { V_T: 216 }), vHi = E.atTorque(REF, fl.torque, { V_T: 264 });
const VNOTE = 'Brief does not say rated torque or rated power; matches at rated torque, with the current read as I_A';
check(G4, 'Voltage 10 % low (216 V)', 'Speed', 'rpm', 1635, vLo.n, VNOTE);
check(G4, 'Voltage 10 % low (216 V)', 'Current', 'A', 17.5, vLo.I_A, VNOTE);
check(G4, 'Voltage 10 % high (264 V)', 'Speed', 'rpm', 1886, vHi.n, VNOTE);
check(G4, 'Voltage 10 % high (264 V)', 'Current', 'A', 16.3, vHi.I_A, VNOTE);
for (const [r, n] of [[100, 1918], [200, 2112], [400, 2633]]) {
  check(G4, 'Field weakening at 5 hp', 'Speed, ' + r + ' Ω added', 'rpm', n, E.atShaftPower(REF, P_RATED, { R_add: r }).n);
}
const yc = w.wholePitches.slice().sort((a, b) => a - b);
check(G4, 'Winding closes', 'y_c (lower)', 'bars', 58, yc[0]);
check(G4, 'Winding closes', 'y_c (upper)', 'bars', 59, yc[1]);
const lap = E.withChanges({ S: 38, windingType: 'lap' });
const lapOp = E.atShaftPower(lap, P_RATED);
check(G4, 'Winding choice: double-layer simplex lap, S 38, T_c 3, AWG 14', 'Speed', 'rpm', 3615, lapOp.n);
check(G4, 'Winding choice: double-layer simplex lap, S 38, T_c 3, AWG 14', 'Volts per bar', 'V', 8.4, E.voltsPerBar(lap, lapOp.w, 240));
const sl = E.withChanges({ S: 38, N_layer: 1, T_c: 6 });
const slOp = E.atShaftPower(sl, P_RATED);
check(G4, 'Winding choice: single-layer simplex wave, S 38, T_c 6, AWG 14', 'Speed', 'rpm', 1783, slOp.n);
check(G4, 'Winding choice: single-layer simplex wave, S 38, T_c 6, AWG 14', 'Volts per bar', 'V', 16.8, E.voltsPerBar(sl, slOp.w, 240));
check(G4, 'Winding choice: single-layer simplex wave, S 38, T_c 6, AWG 14', 'e_r', 'V', '1.0', slOp.e_r,
  'ACCEPTED AS IS by Doug, 16 Dec 2026: 1.056 V against the printed 1.0 V; the design is rejected on volts per bar either way', { acceptedByDoug: true });
for (const [lbl, ch, n, er] of [
  ['double-layer simplex lap, S 38, T_c 6, AWG 17', { S: 38, windingType: 'lap', T_c: 6, A_w: E.awgArea(17) }, 1783, 0.3],
  ['double-layer duplex wave, S 38, T_c 6, AWG 17', { S: 38, plex: 2, T_c: 6, A_w: E.awgArea(17) }, 1783, 0.5],
  ['double-layer duplex lap, S 38, T_c 12, AWG 20', { S: 38, windingType: 'lap', plex: 2, T_c: 12, A_w: E.awgArea(20) }, 1783, 0.5]
]) {
  const op = E.atShaftPower(E.withChanges(ch), P_RATED);
  check(G4, 'Winding choice: ' + lbl, 'Speed', 'rpm', n, op.n, AWG_NOTE);
  check(G4, 'Winding choice: ' + lbl, 'e_r', 'V', er.toFixed(1), op.e_r);
}
let rejected = false;
try { E.operatingPoint(E.withChanges({ S: 38 }), 16); } catch (e) { rejected = /does not close/.test(e.message); }
rows.push({ group: G4, kase: 'Winding choice: double-layer simplex wave, S 38', quantity: 'Rejected: does not close', unit: '',
  ref: 'rejected', computed: rejected ? 'rejected' : 'accepted', err: null, pass: rejected, rounding: '', note: '' });
// ── END FURTHER CHECKS (brief values outside the acceptance set) ─────────────────────────────────

// ── PHASE 3: TEST PROGRAM AND SCORE ──────────────────────────────────────────────────────────────
const G5 = 'E. Test program and score, reference motor (acceptance, Phase 3)';
const tp = testProgram(REF);
const sc = tp.score;
check(G5, 'Trial score', 'Points earned (before the amber deduction)', 'points', '80.6', sc.earned);
check(G5, 'Trial score', 'Amber deduction: 3 amber checks × 2 points', 'points', '6.0', sc.amber.pts, 'Each amber check costs 2 points (Doug, 21 Dec 2026: "amber should not score as well as green"; value a course choice)');
check(G5, 'Trial score', 'Total', 'points', '74.6', sc.total, 'Brief 80.6 less the amber deduction');
for (const [id, pts] of [['eff', '21.5'], ['speed', '15.0'], ['temp', '15.0'], ['tpk', '7.8'], ['er', '10.0'], ['stab', '5.0'], ['cost', '6.3']]) {
  const c = sc.cats.find(x => x.id === id);
  check(G5, 'Trial score', c.name, 'points', pts, c.earned);
}
check(G5, 'Weight, inertia and cost', 'Cost index', '', 201, E.materialCost(tp.fl.masses));
check(G5, 'Stage 1', 'Insulation test voltage', 'V', 1480, tp.stage1.testVoltage);
check(G5, 'Stage 2, no-load run', 'Line current', 'A', '0.90', tp.stage2.nl.I_L);
check(G5, 'Stage 2, overspeed 125 %', 'Speed', 'rpm', 2190, tp.stage2.overspeed.n, 'Overspeed taken as 1.25 × the rated-load speed (Doug, 16 Dec 2026)');
check(G5, 'Stage 2, overspeed 125 %', 'Surface speed', 'm/s', '18', tp.stage2.overspeed.v);
check(G5, 'Stage 3, heat run', 'Armature time constant', 'min', '14', tp.stage3.heat.tau.tauA_s / 60, 'Brief: about 14 min; copper 385, steel 460 J/(kg·°C) (Doug, 16 Dec 2026)');
check(G5, 'Stage 3, heat run', 'Field-coil time constant', 'min', '11', tp.stage3.heat.tau.tauF_s / 60, 'Brief: about 11 min');
rows.push({ group: G5, kase: 'Stage 3, speed stability', quantity: 'Speed rises above full load', unit: '', ref: 'rises', computed: tp.stage3.steady ? 'falls' : 'rises',
  err: null, pass: !tp.stage3.steady, rounding: '', note: '' });
check(G4, 'Stage 1, rotor clearance (provisional)', 'Deflection', 'mm', '0.008', tp.stage1.shaft.delta * 1e3, 'Load W not stated; rotor weight kept by ruling 16 Dec 2026 (Doug: show, do not gate); known difference',
  { unreproducible: 'the brief does not state the load W behind its 0.008 mm, so the printed value cannot be reproduced; the tool keeps the rotor weight (ruling 16 Dec 2026)' });
// ── END PHASE 3: TEST PROGRAM AND SCORE ──────────────────────────────────────────────────────────

// ── EVERY RED CHECK IS A GATE (ruling 17 Dec 2026, J8) ───────────────────────────────────────────
const G6 = 'F. Score gates (developer)';
/** Record a yes/no developer check. */
function flag(group, kase, quantity, expected, got) {
  rows.push({ group, kase, quantity, unit: '', ref: String(expected), computed: String(got), err: null, pass: String(expected) === String(got), rounding: '', note: '' });
}
for (const [lbl, ch, gateId, dec] of [
  ['T_c 6, AWG 14 (slot fill 0.69)', { T_c: 6 }, 'slotFill', 9],
  ['triplex wave, S 39, T_c 6, AWG 17 (brush covers fewer than m bars)', { plex: 3, T_c: 6, A_w: E.awgArea(17) }, 'brushBars', 10],   // v0.8.3: the brush covering m bars belongs to decision 10
  ['duplex wave, S 39 (winding does not close)', { plex: 2 }, 'wind-closes', 7]]) {
  const t = testProgram(E.withChanges(ch));
  const g = t.score.gates.find(x => x.failed.some(c => c.id === gateId));
  flag(G6, lbl, 'No score', 'null', t.score.total);
  flag(G6, lbl, 'Failed gate names check ' + gateId + ' and decision ' + dec, 'true', !!g && g.decisions.includes(dec));
}
{ // every physical check of a range of designs falls in a gate
  let orphans = 0, n = 0;
  for (const ch of [{}, { T_c: 6 }, { plex: 2 }, { plex: 3, T_c: 6, A_w: E.awgArea(17) }, { S: 38, windingType: 'lap' }, { A_w: E.awgArea(20) }, { N_F: 4000, A_fw: E.awgArea(22) }]) {
    const d = E.withChanges(ch);
    let op = null, err = null;
    try { op = E.atShaftPower(d, P_RATED); } catch (e) { err = e.message; }
    const chk = E.designChecks(d, op, err).checks;
    const sc = E.scoreDesign(d, op, chk, []);
    const gated = new Set(sc.gates.flatMap(g => g.failed.map(c => c.id)));
    for (const c of chk.filter(x => x.status === 'fail')) { n++; if (!gated.has(c.id)) orphans++; }
  }
  flag(G6, '7 designs, ' + n + ' red checks', 'Red checks outside every gate', 0, orphans);
}
flag(G6, 'Reference', 'Temperature score names the hotter winding', 'field coil', tp.score.temp.winding);
flag(G6, 'Reference', 'Frame size (provisional)', '254T', tp.stage1.frame.frame && tp.stage1.frame.frame.name);
flag(G6, 'Reference', 'Critical speed above 1.3 × overspeed speed', 'true', tp.stage1.shaft.nCrit >= tp.stage1.shaft.nCritRequired);
flag(G6, 'Reference', 'e_r at 1.0 V or below is not a warning (light sparking)', 'ok', E.designChecks(REF, tp.fl, null).checks.find(c => c.id === 'e_r').status);
// ── END EVERY RED CHECK IS A GATE (ruling 17 Dec 2026, J8) ───────────────────────────────────────

// ── GEOMETRY REFUSALS AND FIT CHECKS (gate findings DSM-017, PPR-017, PPR-018) ──────────────────────
const G7 = 'G. Geometry refusals and fit checks (developer)';
/** The design, solve error, checks and test-program score of a 5 hp starting design with changes ch (in menu units). */
function caseOf(ch) {
  const d = E.designOf(Object.assign(E.startingPoint(5), ch));
  let op = null, err = null;
  try { op = E.atShaftPower(d, P_RATED); } catch (e) { err = e.message; }
  const checks = E.designChecks(d, op, err).checks;
  return { d, op, err, checks, st: id => (checks.find(c => c.id === id) || {}).status, score: testProgram(d).score.total };
}
{ // DSM-017: the slot is wider than the pitch two thirds down, so the tooth is negative there
  const c = caseOf({ D_mm: 130, L_mm: 110, windingType: 'lap', plex: 1, S: 48, w_s_mm: 8, N_layer: 2, T_c: 5, armAWG: 16 });
  flag(G7, 'DSM-017: D 130, L 110, lap simplex, S 48, w_s 8, T_c 5, AWG 16', 'Solve refused (no tooth)', 'true', !!c.err && /no tooth/.test(c.err));
  flag(G7, 'DSM-017', 'Tooth-root check', 'fail', c.st('toothRoot'));
  flag(G7, 'DSM-017', 'No score', 'null', c.score);
}
{ // PPR-017: a tooth that is positive two thirds down but gone at the slot bottom
  const c = caseOf({ D_mm: 130, S: 45, w_s_mm: 4.9, d_s_mm: 30, T_c: 4, armAWG: 15 });
  flag(G7, 'PPR-017: D 130, S 45, w_s 4.9, d_s 30, T_c 4, AWG 15', 'Tooth at the slot bottom below 2 mm', 'true', c.d && (Math.PI * (c.d.D - 2 * c.d.d_s) / c.d.S - c.d.w_s) < E.LIMITS.toothRootMin_m);
  flag(G7, 'PPR-017', 'Tooth-root check', 'fail', c.st('toothRoot'));
  flag(G7, 'PPR-017', 'No score', 'null', c.score);
}
{ // PPR-018: a commutator larger than the slot-bottom diameter cannot pass under the coil ends
  const c = caseOf({ D_mm: 130, d_s_mm: 20, D_comm_mm: 100 });
  flag(G7, 'PPR-018: D 130, d_s 20, D_comm 100 (slot bottom 90 mm)', 'Commutator-under-coils check', 'fail', c.st('commUnderCoils'));
  flag(G7, 'PPR-018', 'No score', 'null', c.score);
  flag(G7, 'Reference', 'Commutator-under-coils check (120 mm = 120 mm)', 'ok', E.designChecks(REF, tp.fl, null).checks.find(x => x.id === 'commUnderCoils').status);
  flag(G7, 'Reference', 'Tooth-root check', 'ok', E.designChecks(REF, tp.fl, null).checks.find(x => x.id === 'toothRoot').status);
}
{ // DSM-021: a commutator not larger than its hub bore (negative copper mass) is refused, red, and earns no score
  const d = E.designOf(Object.assign(E.startingPoint(15), { D_comm_mm: 95 }));
  let err = null; try { E.atShaftPower(d, d.P_rated_W); } catch (e) { err = e.message; }
  const chk = E.designChecks(d, null, err).checks, st = id => (chk.find(x => x.id === id) || {}).status;
  flag(G7, 'DSM-021: 15 hp, D_comm 95 mm (hub bore ' + (d.D_comm_bore * 1e3).toFixed(1) + ' mm)', 'Solve refused (no material in the commutator)', 'true', !!err && /commutator/.test(err));
  flag(G7, 'DSM-021', 'Commutator-bore check', 'fail', st('commBore'));
  flag(G7, 'DSM-021', 'No score', 'null', testProgram(d).score.total);
  flag(G7, 'Reference', 'Commutator-bore check (120 mm > 75 mm)', 'ok', E.designChecks(REF, tp.fl, null).checks.find(x => x.id === 'commBore').status);
}
{ // DSM-022: the Parts-fit gate holds the two commutator checks
  const g = E.SCORE_GATES.find(x => /^Parts fit/.test(x.label));
  flag(G7, 'DSM-022', 'Parts-fit gate holds commUnderCoils and commBore', 'true', g.ids.includes('commUnderCoils') && g.ids.includes('commBore'));
}
{ // DSM-023: a red tooth root never reads as the 2.0 mm limit, and a small negative never reads as zero
  for (const [S, ws, want] of [[45, 4.9, /^-0\.0[0-9]/], [22, 8.0, /^1\.99[0-9]/]]) {   // roots -0.013 mm and 1.996 mm
    const d = E.designOf(Object.assign(E.startingPoint(5), { D_mm: 130, S, w_s_mm: ws, d_s_mm: 30 }));
    const c = E.designChecks(d, null, 'x').checks.find(x => x.id === 'toothRoot');
    flag(G7, 'DSM-023: D 130, S ' + S + ', d_s 30, w_s ' + ws, 'Red root value reads apart from the 2.0 mm limit', 'true', c.status === 'fail' && want.test(c.value.replace('\u2212', '-')) ? 'true' : c.value);
  }
}
{ // DSM-025: a red root between 1.9995 and 1.9999 mm never reads as the 2.000 mm limit
  const d = E.designOf(Object.assign(E.startingPoint(5), { D_mm: 130, S: 29, w_s_mm: 7.1, d_s_mm: 23 }));   // root 1.99979 mm
  const c = E.designChecks(d, null, 'x').checks.find(x => x.id === 'toothRoot');
  flag(G7, 'DSM-025: D 130, S 29, d_s 23, w_s 7.1 (root 1.99979 mm)', 'Red root reads 1.999 mm, not 2.000', 'true', c.status === 'fail' && /^1\.999 mm/.test(c.value) && c.gauge.x < 2 ? 'true' : c.value);
}
{ // PPR-DSM-028 / J14: a thin commutator wall is amber (course minimum 10 mm × k); the reference and starting designs are not
  const d = E.designOf(Object.assign(E.startingPoint(15), { D_comm_mm: 105 }));
  let op = null, err = null; try { op = E.atShaftPower(d, d.P_rated_W); } catch (e) { err = e.message; }
  const c = E.designChecks(d, op, err).checks.find(x => x.id === 'commWall');
  flag(G7, 'J14: 15 hp, D_comm 105 mm (wall ' + ((d.D_comm - d.D_comm_bore) / 2 * 1e3).toFixed(2) + ' mm)', 'Commutator bar-depth check', 'warn', c && c.status);
  flag(G7, 'Reference', 'Commutator bar-depth check (22.5 mm ≥ 10 mm)', 'ok', E.designChecks(REF, tp.fl, null).checks.find(x => x.id === 'commWall').status);
  for (const hp of [3, 5, 7.5, 10, 15, 20, 25]) {
    const s = E.designOf(E.startingPoint(hp)), o = E.atShaftPower(s, s.P_rated_W);
    flag(G7, 'J14: ' + hp + ' hp starting design', 'Commutator bar-depth check', 'ok', E.designChecks(s, o, null).checks.find(x => x.id === 'commWall').status);
  }
}
{ // Doug, 21 Dec 2026: "amber should not score as well as green": the thin wall (amber) scores below the 15 hp start; one amber costs 2 points
  const start = testProgram(E.designOf(E.startingPoint(15))).score, thin = testProgram(E.designOf(Object.assign(E.startingPoint(15), { D_comm_mm: 105 }))).score;
  flag(G7, 'Amber rule: 15 hp, D_comm 105 (amber wall) against the 15 hp start', 'Thin-wall total below the start\u2019s', 'true', thin.total < start.total ? 'true' : thin.total.toFixed(2) + ' vs ' + start.total.toFixed(2));
  flag(G7, 'Amber rule: 15 hp, D_comm 105', 'Deduction is 2 points per amber check', 'true', thin.amber.pts === 2 * thin.amber.count && thin.total === Math.max(0, thin.earned - thin.amber.pts) ? 'true' : JSON.stringify(thin.amber));
}
{ // PPR-DSM-031: the rated-output check names the design's own rating, and a commutator refusal points to decision 10
  const s = E.designOf(E.startingPoint(7.5)), o = E.atShaftPower(s, s.P_rated_W);
  flag(G7, 'PPR-DSM-031: 7.5 hp starting design', 'Rated-output label', 'Motor reaches rated output (7.5 hp)', E.designChecks(s, o, null).checks.find(x => x.id === 'ratedOutput').label);
  const d = E.designOf(Object.assign(E.startingPoint(15), { D_comm_mm: 95 }));
  let err = null; try { E.atShaftPower(d, d.P_rated_W); } catch (e) { err = e.message; }
  flag(G7, 'PPR-DSM-031: 15 hp, D_comm 95 mm (refused)', 'Rated-output check owned by decision', '10', String(E.designChecks(d, null, err).checks.find(x => x.id === 'ratedOutput').decision));
}
// ── END GEOMETRY REFUSALS AND FIT CHECKS (gate findings DSM-017, PPR-017, PPR-018) ──────────────────

// ── RANDOM SWEEP: PHYSICS IDENTITIES ─────────────────────────────────────────────────────────────
let seed = SWEEP_SEED;
/** Deterministic uniform random number in [0, 1). */
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
const sweep = { cases: 0, maxBalanceW: 0, maxPowerErrW: 0, maxEmfErrV: 0, maxSimpsonFluxIdentity: 0, failures: [] };
for (let i = 0; i < SWEEP_CASES; i++) {
  const ch = {
    g: 0.8e-3 + rnd() * 1.2e-3, w_s: 4.8e-3 + rnd() * 1.8e-3, t_y: 0.012 + rnd() * 0.010,
    N_F: Math.round(1800 + rnd() * 1400), L: 0.085 + rnd() * 0.040, T_c: 2 + Math.floor(rnd() * 3)
  };
  ch.L_fr = ch.L + 0.060;
  const pct = rnd() * 1.5;
  try {
    const d = E.withChanges(ch);
    const op = E.atShaftPower(d, P_RATED * pct);
    sweep.cases++;
    sweep.maxBalanceW = Math.max(sweep.maxBalanceW, Math.abs(op.balance));               // P_in = P_out + Σ losses
    sweep.maxPowerErrW = Math.max(sweep.maxPowerErrW, Math.abs(op.P_out - P_RATED * pct));
    const emf = d.P * op.phi * op.w.Z * op.n / (60 * op.w.a);                           // E_A = PΦZn/(60a)
    sweep.maxEmfErrV = Math.max(sweep.maxEmfErrV, Math.abs(emf - op.E_A));
    const loop = op.mag.F_gt + op.mag.F_c + op.mag.F_p + op.mag.F_y - op.NI;            // field loop closes
    sweep.maxSimpsonFluxIdentity = Math.max(sweep.maxSimpsonFluxIdentity, Math.abs(loop));
  } catch (e) { sweep.failures.push(JSON.stringify(ch) + ': ' + e.message); }
}
// ── END RANDOM SWEEP: PHYSICS IDENTITIES ─────────────────────────────────────────────────────────

// ── OUTPUT ───────────────────────────────────────────────────────────────────────────────────────
fs.mkdirSync(OUT_DIR, { recursive: true });
const acc = rows.filter(r => !r.group.startsWith('D.'));
const summary = {
  acceptanceTotal: acc.length, acceptancePass: acc.filter(r => r.pass).length,
  furtherTotal: rows.length - acc.length, furtherPass: rows.filter(r => r.group.startsWith('D.') && r.pass).length,
  sweep, engineFiles: files
};
fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify({ summary, rows }, null, 1));

/** Display a number to a sensible number of significant figures. */
function fmt(x) {
  if (typeof x !== 'number') return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  return a >= 1000 ? x.toFixed(1) : a >= 100 ? x.toFixed(2) : a >= 1 ? x.toFixed(3) : x.toFixed(4);
}
/** Escape text for HTML. */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

const groups = [...new Set(rows.map(r => r.group))];
let md = '', html = '';
for (const g of groups) {
  md += '\n### ' + g + '\n\n| Case | Quantity | Reference | Computed | Error % | Result | Rounding rule | Note |\n|---|---|---|---|---|---|---|---|\n';
  html += '<h2>' + esc(g) + '</h2>\n<table>\n<thead><tr><th>Case</th><th>Quantity</th><th>Reference value</th><th>Computed value</th><th>Error (%)</th><th>Result</th><th>Rounding rule</th><th>Note</th></tr></thead>\n<tbody>\n';
  for (const r of rows.filter(x => x.group === g)) {
    const u = r.unit ? ' ' + r.unit : '';
    const e = r.err === null ? '—' : (r.err >= 0 ? '+' : '') + r.err.toFixed(2);
    const res = r.pass ? 'PASS' : 'FAIL';
    md += `| ${r.kase} | ${r.quantity} | ${r.ref}${u} | ${fmt(r.computed)}${u} | ${e} | ${res} | ${r.rounding || ''} | ${r.note} |\n`;
    html += `<tr class="${r.pass ? 'p' : 'f'}"><td>${esc(r.kase)}</td><td>${esc(r.quantity)}</td><td class="n">${esc(r.ref + u)}</td><td class="n">${esc(fmt(r.computed) + u)}</td><td class="n">${e}</td><td class="r">${res}</td><td>${esc(r.rounding || '')}</td><td>${esc(r.note)}</td></tr>\n`;
  }
  html += '</tbody>\n</table>\n';
}
fs.writeFileSync(path.join(OUT_DIR, 'results_tables.md'), md);
fs.writeFileSync(path.join(OUT_DIR, 'results_tables.html'), html);
console.log(JSON.stringify(summary, null, 1));
for (const r of rows.filter(x => !x.pass)) console.log('FAIL', r.group.slice(0, 2), r.kase, '|', r.quantity, r.ref, fmt(r.computed), r.err && r.err.toFixed(2), '|', r.rounding);
// ── END OUTPUT ───────────────────────────────────────────────────────────────────────────────────
