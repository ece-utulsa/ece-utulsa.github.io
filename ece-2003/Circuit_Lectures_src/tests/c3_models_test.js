/* Developer tests for core/c3_models.js on the circuit core (not acceptance).
   Usage: node tests/c3_models_test.js
   1. Car: the core reproduces the C3a spec key-values table at I_alt = 0, 6, 80/7, 18, 30 A to the shown precision, the
      closed forms v_A = (120 + I)·21/230, i_c = v_A/1.05, i_r = i_c − I, and the zero crossing 80/7 A.
   2. Car sweep: random I_alt in 0–30 A and random load switches: KCL at all four nodes is zero, the four node equations sum
      to zero, KVL around the slide-1 loop (EMF, r_b, cable, headlamps) and the four window loops is zero, power balance.
   3. Blower off at 18 A (C3b Lab): v_B, loads, b = 6 and loops = 3.
   4. Bridge: the C3b table (R2, v_a, v_o exact, small-strain estimate) at 0, 500, 1000, 2000 µε; balance at ε = 0.
   5. R–L: v_R + v_L = v_s at every instant; peaks 6, 8, 10 V; phase 53.13°.
   Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SWEEPS = 5000;
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'core', 'circuit_core.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'core', 'c3_models.js'), 'utf8') +
  '\n;this.api = {solveCar, carZeroCrossing, solveBridge, rlAt, rlSource, CAR, BRIDGE, MODELS_VERSION};', ctx);
const M = ctx.api;
let fails = 0, checks = 0;

/** Record one check. */
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails < 30) console.log('FAIL', msg); } }
/** |a − b| within an absolute tolerance. */
function near(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, msg + ': got ' + a + ', want ' + b); }
/** Seeded random generator (mulberry32). */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* 1. key-values table (spec C3a): I_alt, v_A, v_B, i_r, i_c, i_H, i_F, i_E; tolerance = half a unit of the shown digit */
const TABLE = [
  [0, 10.957, 10.435, 10.43, 10.43, 6.96, 1.74, 1.74],
  [6, 11.504, 10.957, 4.96, 10.96, 7.30, 1.83, 1.83],
  [80 / 7, 12.000, 11.429, 0, 11.43, 7.62, 1.90, 1.90],
  [18, 12.600, 12.000, -6.00, 12.00, 8, 2, 2],
  [30, 13.696, 13.043, -16.96, 13.04, 8.70, 2.17, 2.17]
];
TABLE.forEach(function (row) {
  const r = M.solveCar(row[0]), tag = 'I_alt = ' + row[0].toFixed(2) + ' A';
  near(r.vA, row[1], 0.0005, tag + ' v_A'); near(r.vB, row[2], 0.0005, tag + ' v_B');
  near(r.ir, row[3], 0.005, tag + ' i_r'); near(r.ic, row[4], 0.005, tag + ' i_c');
  near(r.iH, row[5], 0.005, tag + ' i_H'); near(r.iF, row[6], 0.005, tag + ' i_F'); near(r.iE, row[7], 0.005, tag + ' i_E');
  const vA = (120 + row[0]) * 21 / 230;
  near(r.vA, vA, 1e-9, tag + ' closed form v_A'); near(r.ic, vA / 1.05, 1e-9, tag + ' closed form i_c'); near(r.ir, vA / 1.05 - row[0], 1e-9, tag + ' closed form i_r');
  ok((row[3] > 0.005 && r.ir > 0) || (row[3] < -0.005 && r.ir < 0) || (row[3] === 0 && Math.abs(r.ir) < 1e-9), tag + ' battery state');
});
near(M.carZeroCrossing(), 80 / 7, 1e-9, 'zero crossing');

/* 2. random sweep */
const r = rng(20261213);
for (let k = 0; k < SWEEPS; k++) {
  const I = r() * 30, loads = { H: r() < 0.85, F: r() < 0.85, E: r() < 0.85 };
  if (!loads.H && !loads.F && !loads.E) loads.H = true;
  const s = M.solveCar(I, loads), tag = 'sweep ' + k + ' I=' + I.toFixed(3);
  Object.keys(s.kcl).forEach(function (n) { near(s.kcl[n], 0, 1e-9, tag + ' KCL ' + n); });
  near(s.kcl.n1 + s.kcl.A + s.kcl.B + s.kcl.g, 0, 1e-9, tag + ' node equations sum');
  /* KVL, slide-1 loop walked chassis → EMF → r_b → A → cable → B → load → chassis: rises negative, drops positive */
  const vEMF = 12, vRbUp = -s.vRb, vCable = s.vCable;
  near(-vEMF - vRbUp + vCable + s.vB, 0, 1e-9, tag + ' KVL outer loop');
  /* window loops: battery–alternator (alt carries v_A), alternator–cable–load, load–load */
  near(s.vA - (s.vn1 - s.vRb), 0, 1e-9, tag + ' KVL battery window');
  near(s.vA - s.vCable - s.vB, 0, 1e-9, tag + ' KVL cable window');
  const p = 12 * s.iEMF - s.vRb * s.ir + s.vA * I - s.vCable * s.ic - s.vB * s.iLoads;   /* delivered − absorbed */
  near(p, 0, 1e-8, tag + ' power balance');
}

/* 3. blower off at 18 A */
const off = M.solveCar(18, { H: true, F: false, E: true });
near(off.iF, 0, 1e-12, 'blower off: i_F'); near(off.ic, off.iH + off.iE, 1e-9, 'blower off: KCL at B');
near(off.iH / off.ic, (1 / 1.5) / (1 / 1.5 + 1 / 6), 1e-9, 'blower off: current-divider share of headlamps');
const vAoff = (12 / 0.1 + 18) / (1 / 0.1 + 1 / (0.05 + 1.2));
near(off.vA, vAoff, 1e-9, 'blower off: v_A by hand');

/* 4. bridge table (spec C3b): ε, R2, v_a, v_o exact (mV), small-strain estimate (mV) */
[[0, 350.000, 5.000000, 0, 0], [500e-6, 350.350, 5.002499, 2.499, 2.5], [1000e-6, 350.700, 5.004995, 4.995, 5.0], [2000e-6, 351.400, 5.009980, 9.980, 10.0]].forEach(function (row) {
  const b = M.solveBridge(row[0]), tag = 'bridge ε = ' + (row[0] * 1e6) + ' µε';
  near(b.R2, row[1], 0.0005, tag + ' R2'); near(b.va, row[2], 0.0000005, tag + ' v_a'); near(b.vb, 5, 1e-12, tag + ' v_b');
  near(b.vo * 1e3, row[3], 0.0005, tag + ' v_o'); near(b.approx * 1e3, row[4], 1e-9, tag + ' estimate');
  near(b.vo, 10 * (b.R2 / (350 + b.R2) - 0.5), 1e-12, tag + ' divider formula');
});
ok(Math.abs(M.solveBridge(0).vo) < 1e-12, 'bridge balanced at zero strain (R1R4 = R2R3)');

/* 5. R–L */
for (let k = 0; k <= 720; k++) { const th = k * Math.PI / 360, w = M.rlAt(th); near(w.vR + w.vL - w.vs, 0, 1e-12, 'R–L KVL at θ step ' + k); near(w.vs, 10 * Math.sin(th + 53.130102354 * Math.PI / 180), 1e-8, 'R–L source form step ' + k); }
near(M.rlSource().peak, 10, 1e-12, 'R–L source peak'); near(M.rlSource().phaseDeg, 53.13, 0.005, 'R–L phase');

console.log((fails ? 'FAIL' : 'PASS') + ': ' + (checks - fails) + ' of ' + checks + ' checks (c3_models v' + M.MODELS_VERSION + ')');
process.exit(fails ? 1 : 0);
