/* Developer tests for core/car12v.js through core/circuit_core.js (not acceptance).
   Usage: node tests/car_test.js
   1. The spec key-values table (C3a v3.0.0) at I_alt = 0, 6, 80/7, 18 and 30 A: v_A, v_B, i_r, i_c and the load currents.
   2. The closed forms v_A = (120 + I_alt)·21/230, i_c = v_A/1.05, i_r = i_c − I_alt.
   3. Random sweep of I_alt (0–30 A) and load switches: KCL at n1, A, B and chassis; the four node equations sum to 0;
      KVL around the slide 1 loop of C3b; power balance.
   Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const TOL = 1e-9;             /* identities, relative */
const SWEEPS = 5000;          /* random operating points */
const ctx = {};
vm.createContext(ctx);
const src = ['circuit_core.js', 'car12v.js'].map(function (f) { return fs.readFileSync(path.join(__dirname, '..', 'core', f), 'utf8'); }).join('\n');
vm.runInContext(src + '\n;this.api = {carSolve, carNet, solveDC, CAR, CAR_VERSION, f1};', ctx);
const C = ctx.api;
let fails = 0, checks = 0;
/** Record one check. */
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails < 25) console.log('FAIL', msg); } }
/** Equal to the shown precision: |a − b| ≤ half a unit in the last shown place (plus float slack). */
function shown(a, b, dec) { return Math.abs(a - b) <= 0.5 * Math.pow(10, -dec) + 1e-9; }

/* 1. key values (spec table: v to 3 decimals, currents to 2) */
const KEY = [
  [0, 10.957, 10.435, 10.43, 10.43, [6.96, 1.74, 1.74]],
  [6, 11.504, 10.957, 4.96, 10.96, [7.30, 1.83, 1.83]],
  [80 / 7, 12.000, 11.429, 0, 11.43, [7.62, 1.90, 1.90]],
  [18, 12.600, 12.000, -6.00, 12.00, [8, 2, 2]],
  [30, 13.696, 13.043, -16.96, 13.04, [8.70, 2.17, 2.17]]
];
KEY.forEach(function (r) {
  const s = C.carSolve(r[0]);
  ok(shown(s.vA, r[1], 3), 'v_A at ' + r[0] + ': ' + s.vA);
  ok(shown(s.vB, r[2], 3), 'v_B at ' + r[0] + ': ' + s.vB);
  ok(shown(s.ir, r[3], 2), 'i_r at ' + r[0] + ': ' + s.ir);
  ok(shown(s.ic, r[4], 2), 'i_c at ' + r[0] + ': ' + s.ic);
  ok(shown(s.iH, r[5][0], 2) && shown(s.iF, r[5][1], 2) && shown(s.iE, r[5][2], 2), 'loads at ' + r[0] + ': ' + [s.iH, s.iF, s.iE]);
});
ok(Math.abs(C.carSolve(80 / 7).ir) < 1e-9, 'i_r = 0 exactly at 80/7 A');
ok(C.f1(C.carSolve(11.4).ir, 'A') === '0.0 A', 'slider step 11.4 A shows i_r 0.0 A (goal |i_r| < 0.05 A)');
ok(Math.abs(C.carSolve(11.4).ir) < 0.05 && Math.abs(C.carSolve(11.5).ir) >= 0.05 && Math.abs(C.carSolve(11.3).ir) >= 0.05, 'goal window holds 11.4 A only on the 0.1 A grid');

/* 2. closed forms */
for (let I = 0; I <= 30; I += 0.5) {
  const s = C.carSolve(I), vA = (120 + I) * 21 / 230;
  ok(Math.abs(s.vA - vA) < 1e-9 && Math.abs(s.ic - vA / 1.05) < 1e-9 && Math.abs(s.ir - (s.ic - I)) < 1e-9, 'closed form at ' + I);
}

/* 3. random sweep of identities */
let seed = 20261213;
/** Seeded uniform in [0, 1). */
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
for (let k = 0; k < SWEEPS; k++) {
  const I = rnd() * C.CAR.IALT_MAX, on = { H: rnd() > 0.2, F: rnd() > 0.2, E: rnd() > 0.2 };
  const s = C.carSolve(I, on), sc = Math.max(1, Math.abs(s.ic), I);
  ok(Math.abs(-s.iEMF - s.ir) <= TOL * sc, 'n1: EMF and r_b carry one current at ' + I);
  ok(Math.abs(s.ir + I - s.ic) <= TOL * sc, 'KCL at A at ' + I);
  ok(Math.abs(s.ic - s.iH - s.iF - s.iE) <= TOL * sc, 'KCL at B at ' + I);
  const n1 = (-s.iEMF) - s.ir, A = s.ir + I - s.ic, B = s.ic - s.iH - s.iF - s.iE, Z = s.iEMF - I + s.iH + s.iF + s.iE;
  ok(Math.abs(n1 + A + B + Z) <= TOL * sc && Math.abs(Z) <= TOL * sc, 'four node equations sum to 0 at ' + I);
  /* KVL around EMF → r_b → cable → headlamps (headlamps on): −12 − v(r_b, rise up) + v_cable + v_H = 0 */
  if (on.H) {
    const vRbUp = -s.ir * C.CAR.RB;                           /* walking up through r_b: rise of −i_r·r_b when charging */
    const sum = -C.CAR.EMF - vRbUp + s.ic * C.CAR.RC + s.iH * C.CAR.RH;
    ok(Math.abs(sum) <= TOL * 20, 'KVL loop sum at ' + I + ': ' + sum);
  }
  const pAbs = s.ir * s.ir * C.CAR.RB + s.ic * s.ic * C.CAR.RC + s.vB * s.vB * ((on.H ? 1 / C.CAR.RH : 0) + (on.F ? 1 / C.CAR.RF : 0) + (on.E ? 1 / C.CAR.RE : 0));
  const pDel = C.CAR.EMF * s.ir + s.vA * I;
  ok(Math.abs(pAbs - pDel) <= 1e-9 * Math.max(1, pDel), 'power balance at ' + I);
}
/* blower off at 18 A (C3b Lab): loads 1.5 ‖ 6 = 1.2 Ω */
const off = C.carSolve(18, { F: false });
ok(Math.abs(off.vB / (off.iH + off.iE) - 1.2) < 1e-9 && off.b === 6, 'blower off: 1.2 Ω load group, 6 branches');

console.log('car_test (car module v' + C.CAR_VERSION + '): ' + (checks - fails) + ' of ' + checks + ' checks passed');
process.exit(fails ? 1 : 0);
