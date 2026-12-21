/* Starting-point generator (developer tool, not acceptance) for decision 1, v0.7.5.
 * Usage: node tests/starting_points.js            (writes engine/11_starting_points.js)
 *        node tests/starting_points.js --check    (exit 1 if the committed file differs from a fresh run)
 * For each rating other than 5 hp: every length choice of the reference motor × k (Rule S, ratingScale), snapped to its
 * menu step (the bearing bore snapped down if it would leave no shaft shoulder); P, S, u, wave simplex and the materials kept. If that rotor would pass the surface-speed gate at
 * 125 % overspeed when running 2 % above 1750 rpm, the diameter is cut to the largest that passes (and one 5 mm step
 * below) and the length raised to keep D²L (v0.7.4: the 25 hp rotor). Then a search with the engine over the gap (1.2 mm and
 * 1.2 mm × k), turns per coil (3/k² ± 1), armature wire (the reference gauge shifted with the current ± 1), field
 * wire (whole range) and field turns (every 500 turns, then every menu value next to the best of those). Kept: designs that run at the rating with no red check.
 * Chosen: the fewest amber checks plus the speed error in per cent of 1750 rpm (one amber = 1 %). Ties: first found.
 * The commutator is cut, where needed, to fit under the coil ends (fitComm, v0.8.11).
 * Then a local polish: the gap, slot width, slot depth and N_F moved one menu step at a time while the score falls (v0.7.5).
 * At 5 hp the starting point is the reference motor itself.
 */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.resolve(__dirname, '..');
const OUT = path.join(SRC, 'engine', '11_starting_points.js');
const engineFiles = fs.readdirSync(path.join(SRC, 'engine')).filter(f => /^\d\d_.*\.js$/.test(f) && f !== '11_starting_points.js').sort();
const ctx = {}; vm.createContext(ctx);
vm.runInContext(engineFiles.map(f => fs.readFileSync(path.join(SRC, 'engine', f), 'utf8')).join('\n') +
  '\nthis.E = { LAYOUT_ASSUMED, ratingScale, LIMITS, OVERSPEED_FACTOR, REFERENCE_CHOICE, CONTROL_RANGES, RANGE_LENGTH_KEYS, RATINGS_HP, REFERENCE_HP, rangesFor, snapTo, designOf, atShaftPower, designChecks };', ctx);
const E = ctx.E;
const MM_PER_M = 1000;                 // mm per m
const NF_COARSE_STEP = 500;
const POLISH_KEYS = ['g_mm', 'w_s_mm', 'd_s_mm', 'N_F']; // choices the local polish moves one menu step at a time
const POLISH_ROUNDS_MAX = 40;          // rounds of the local polish (each tries every key up and down once)            // turns, coarse pass over N_F before the fine pass
const SPEED_ALLOWANCE = 1.02;          // the rotor-size cap allows the start to run up to 2 % above 1750 rpm
const D_STEP_DOWN_MM = 5;              // mm, a second capped diameter one step below the cap
const TARGET_RPM = 1750, PCT = 100, GAP_REF_MM = E.REFERENCE_CHOICE.g_mm, GAP_STEP = E.CONTROL_RANGES.g_mm[2];

/** Status, speed and amber count of a choice set, or null if it does not run or has a red check. */
function judge(ch) {
  const d = E.designOf(ch);
  let op = null, err = null;
  try { op = E.atShaftPower(d, d.P_rated_W, {}); } catch (e) { err = e.message; }
  if (!op) return null;
  const checks = E.designChecks(d, op, err).checks;
  if (checks.some(c => c.status === 'fail')) return null;
  const warns = checks.filter(c => c.status === 'warn').map(c => c.id);
  return { n: op.n, warns, score: warns.length + Math.abs(op.n - TARGET_RPM) / TARGET_RPM * PCT };
}

/** The choice set with the commutator diameter cut, if needed, to the largest menu step that fits under the coil ends
 *  (D_comm ≤ D − 2d_s, the decision 10 gate, ruling 21 Dec 2026 J10); scaling D, d_s and D_comm separately can break it. */
function fitComm(ch, R) {
  const step = R.D_comm_mm[2], bottom = ch.D_mm - 2 * ch.d_s_mm;
  return ch.D_comm_mm <= bottom ? ch : Object.assign({}, ch, { D_comm_mm: Math.max(R.D_comm_mm[0], Math.floor(bottom / step) * step) });
}

/** Whole numbers from lo to hi, inclusive. */
const span = (lo, hi, step = 1) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => Number((lo + i * step).toFixed(3)));

/** Rotor sizes to try: the scaled reference, and, when its surface speed at overspeed would pass the limit,
 *  the largest diameter that stays within it (and one step smaller) with the length raised to keep D²L. */
function rotorSizes(base, R) {
  const Dcap = Math.floor(E.LIMITS.rotorSpeedMax * 60 / (Math.PI * E.OVERSPEED_FACTOR * TARGET_RPM * SPEED_ALLOWANCE) * 1000); // mm
  if (base.D_mm <= Dcap) return [{ D_mm: base.D_mm, L_mm: base.L_mm }];
  const D2L = base.D_mm * base.D_mm * base.L_mm;
  return [Dcap, Dcap - D_STEP_DOWN_MM].filter(D => D >= R.D_mm[0]).map(D => ({ D_mm: D, L_mm: Math.min(R.L_mm[1], Math.ceil(D2L / (D * D))) }));
}

/** The starting point for one rating (see the header). */
function startFor(hp) {
  if (hp === E.REFERENCE_HP) return { ch: Object.assign({}, E.REFERENCE_CHOICE), best: judge(E.REFERENCE_CHOICE) };
  const R = E.rangesFor(hp), k = E.ratingScale(hp);
  const base = Object.assign({}, E.REFERENCE_CHOICE, { hp });
  for (const key of E.RANGE_LENGTH_KEYS) base[key] = E.snapTo(E.REFERENCE_CHOICE[key] * k, E.CONTROL_RANGES[key][2]);
  // Bearing bore: the scaled bore snapped down, if needed, to the largest menu step that leaves the journal shoulder
  // (the decision 13 gate); snapping shaft and bore separately can otherwise leave no shoulder (v0.7.5).
  const boreStep = E.CONTROL_RANGES.d_b_mm[2], shoulder_mm = E.LAYOUT_ASSUMED.journalShoulder_m * MM_PER_M * k;
  base.d_b_mm = Math.max(R.d_b_mm[0], Math.min(base.d_b_mm, Math.floor((base.d_shaft_mm - shoulder_mm) / boreStep) * boreStep));
  const armMid = E.REFERENCE_CHOICE.armAWG - (E.CONTROL_RANGES.armAWG[0] - R.armAWG[0]);
  const tcMid = Math.round(E.REFERENCE_CHOICE.T_c / (k * k));
  let best = null, bestCh = null;
  for (const size of rotorSizes(base, R))
  for (const g_mm of [...new Set([GAP_REF_MM, E.snapTo(GAP_REF_MM * k, GAP_STEP)])])
    for (const T_c of span(Math.max(R.T_c[0], tcMid - 1), Math.min(R.T_c[1], tcMid + 1)))
      for (const armAWG of span(Math.max(R.armAWG[0], armMid - 1), Math.min(R.armAWG[1], armMid + 1)))
        for (const fieldAWG of span(R.fieldAWG[0], R.fieldAWG[1])) {
          // N_F: a coarse pass, then every menu value within one coarse step of the best coarse value
          let local = null, localNF = null;
          const tryNF = N_F => {
            const ch = fitComm(Object.assign({}, base, size, { g_mm, T_c, armAWG, fieldAWG, N_F }), R);
            const j = judge(ch);
            if (j && (!local || j.score < local.score)) { local = j; localNF = N_F; }
            if (j && (!best || j.score < best.score)) { best = j; bestCh = ch; }
          };
          span(R.N_F[0], R.N_F[1], NF_COARSE_STEP).forEach(tryNF);
          if (localNF !== null) span(Math.max(R.N_F[0], localNF - NF_COARSE_STEP), Math.min(R.N_F[1], localNF + NF_COARSE_STEP), R.N_F[2]).filter(v => (v - R.N_F[0]) % NF_COARSE_STEP).forEach(tryNF);
        }
  if (!best) throw new Error('No starting point found for ' + hp + ' hp');
  return polish(bestCh, best, R);
}

/** Local polish (v0.7.5): move the gap, slot width, slot depth and N_F one menu step at a time, keeping any move that
 *  lowers the score, until no single step helps or POLISH_ROUNDS_MAX rounds have run. */
function polish(ch, best, R) {
  for (let round = 0; round < POLISH_ROUNDS_MAX; round++) {
    let moved = false;
    for (const key of POLISH_KEYS) for (const sign of [-1, 1]) {
      const [lo, hi, step] = R[key], v = Number((ch[key] + sign * step).toFixed(3));
      if (v < lo || v > hi) continue;
      const c = fitComm(Object.assign({}, ch, { [key]: v }), R), j = judge(c);
      if (j && j.score < best.score) { ch = c; best = j; moved = true; }
    }
    if (!moved) break;
  }
  return { ch, best };
}

const table = {};
const only = process.argv.find(a => a.startsWith('--only='));   // developer shortcut: one rating, prints only
for (const hp of only ? [Number(only.slice(7))] : E.RATINGS_HP) {
  const { ch, best } = startFor(hp);
  table[hp] = ch;
  console.log(hp + ' hp: n ' + best.n.toFixed(1) + ' rpm, amber ' + best.warns.length + ' [' + best.warns.join(', ') + '], g ' + ch.g_mm + ', T_c ' + ch.T_c + ', AWG ' + ch.armAWG + ', N_F ' + ch.N_F + ', field AWG ' + ch.fieldAWG + ', D ' + ch.D_mm + ', L ' + ch.L_mm);
}
if (only) process.exit(0);
const lines = E.RATINGS_HP.map(hp => '  ' + JSON.stringify(String(hp)) + ': Object.freeze(' + JSON.stringify(table[hp]).replace(/"([A-Za-z_]\w*)":/g, '$1: ').replace(/,(?=\w+: )/g, ', ') + ')');
const text = '/* TOC (this file): STARTING POINTS — GENERATED by tests/starting_points.js; do not edit by hand.\n' +
  ' *   CONSTANTS — STARTING_POINTS: the design each rating of decision 1 starts from (choices, lengths in mm)\n' +
  ' *   FUNCTIONS — startingPoint\n' +
  ' * Rule (v0.7.5, on the data page): the reference motor scaled by k from Rule S (ratingScale, sourced); a rotor too wide for the\n' +
  ' * overspeed surface-speed gate made narrower and longer at the same D²L; then the gap, turns, armature\n' +
  ' * wire and field coil chosen with the engine for no red check, fewest amber checks and the speed nearest 1750 rpm.\n' +
  ' * At 5 hp it is the reference motor. Rerun the generator whenever the engine changes; --check confirms the file is current.\n' +
  ' */\n\n// ── CONSTANTS ' + '─'.repeat(84) + '\nconst STARTING_POINTS = Object.freeze({\n' + lines.join(',\n') + '\n});\n// ── END CONSTANTS ' + '─'.repeat(80) +
  '\n\n// ── FUNCTIONS ' + '─'.repeat(84) + '\n\n/** A fresh copy of the starting design for a rating of hp (throws for a rating not offered). */\nfunction startingPoint(hp) {\n' +
  '  const ch = STARTING_POINTS[String(hp)];\n  if (!ch) throw new Error(\'No starting point for \' + hp + \' hp\');\n  return Object.assign({}, ch);\n}\n// ── END FUNCTIONS ' + '─'.repeat(80) + '\n';
if (process.argv.includes('--check')) {
  const same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === text;
  console.log(same ? 'starting points up to date' : 'STARTING POINTS OUT OF DATE: rerun node tests/starting_points.js');
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(OUT, text);
console.log('wrote ' + OUT);
