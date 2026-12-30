/* Developer tests for core/v2/circuit_core.js and core/v2/ladder.js, or with "v3" core/v3 (not acceptance).
   Usage: node tests/ladder_test.js [v3]
   1. The lecture circuit (12 V, 2, 3, 4, 2 Ω): i_s = i1 = 3 A, i2 = 2 A, i3 = i4 = 1 A; node 1 12 V, A 6 V, B 2 V.
   2. Random sweep over the lab ranges (0–24 V, 0.5–10 Ω): solveLadder matches series–parallel reduction; KCL at every
      node and KVL around KVL1, KVL2, KVL3 hold to 1e-9.
   3. Number format (v2, which has fmtV and fmtA): they never print "−0", and use the true minus sign.
   Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SWEEPS = 2000;                       /* random circuits */
const TOL = 1e-9;                          /* V or A */
const ctx = {};
vm.createContext(ctx);
const VER = process.argv[2] === 'v3' ? 'v3' : 'v2';   /* core folder under test */
for (const f of ['core/' + VER + '/circuit_core.js', 'core/' + VER + '/ladder.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const L = vm.runInContext("({ solveLadder, fmtV: typeof fmtV === 'function' ? fmtV : null, fmtA: typeof fmtA === 'function' ? fmtA : null, CORE_VERSION, LADDER_VERSION })", ctx);

let checks = 0, fails = 0;
/** Record one check. */
function ok(c, what) { checks++; if (!c) { fails++; console.log('FAIL ' + what); } }
/** a ≈ b within TOL. */
function near(a, b) { return Math.abs(a - b) <= TOL * Math.max(1, Math.abs(b)); }

const d = L.solveLadder({ V: 12, R1: 2, R2: 3, R3: 4, R4: 2 });
[['s', 3], ['1', 3], ['2', 2], ['3', 1], ['4', 1]].forEach(([k, w]) => ok(near(d.i[k], w), 'default i_' + k + ' = ' + d.i[k]));
[['1', 12], ['A', 6], ['B', 2], ['R', 0]].forEach(([k, w]) => ok(near(d.V[k], w), 'default v_' + k + ' = ' + d.V[k]));

let seed = 20261221;
/** Deterministic random number in [0, 1). */
function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
for (let n = 0; n < SWEEPS; n++) {
  const p = { V: 24 * rnd(), R1: 0.5 + 9.5 * rnd(), R2: 0.5 + 9.5 * rnd(), R3: 0.5 + 9.5 * rnd(), R4: 0.5 + 9.5 * rnd() };
  const s = L.solveLadder(p), r34 = p.R3 + p.R4, rp = p.R2 * r34 / (p.R2 + r34), i1 = p.V / (p.R1 + rp), va = i1 * rp;
  const tag = ' at ' + JSON.stringify(p);
  ok(near(s.i[1], i1) && near(s.i.s, i1) && near(s.i[2], va / p.R2) && near(s.i[3], va / r34) && near(s.i[4], va / r34), 'currents vs hand' + tag);
  ok(near(s.V.A, va) && near(s.V.B, va * p.R4 / r34) && near(s.V[1], p.V), 'node voltages vs hand' + tag);
  ok(near(s.i.s - s.i[1], 0) && near(s.i[1] - s.i[2] - s.i[3], 0) && near(s.i[3] - s.i[4], 0) && near(s.i[2] + s.i[4] - s.i.s, 0), 'KCL' + tag);
  const v1 = s.i[1] * p.R1, v2 = s.i[2] * p.R2, v3 = s.i[3] * p.R3, v4 = s.i[4] * p.R4;
  ok(near(-p.V + v1 + v2, 0) && near(-v2 + v3 + v4, 0) && near(-p.V + v1 + v3 + v4, 0), 'KVL1, KVL2, KVL3' + tag);
}
if (L.fmtV) [-0.001, -0.004, 0, 0.004].forEach(x => ok(L.fmtV(x) === '0' && L.fmtA(x) === '0.00', 'no −0 at ' + x));
if (L.fmtV) ok(L.fmtV(-6) === '−6' && L.fmtA(-2) === '−2.00', 'true minus sign');
console.log((fails ? 'FAIL' : 'PASS') + ': ' + (checks - fails) + ' of ' + checks + ' checks (core ' + L.CORE_VERSION + ', ladder ' + L.LADDER_VERSION + ', ' + SWEEPS + ' random circuits)');
process.exit(fails ? 1 : 0);
