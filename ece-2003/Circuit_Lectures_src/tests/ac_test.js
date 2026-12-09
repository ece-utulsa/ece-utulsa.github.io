/* Developer tests for core/ac_core.js (not acceptance).
   Usage: node tests/ac_test.js
   Random sweeps of the identities the Week 2 lectures (C5–C7) rely on: polar ↔ rectangular round trips, angle range,
   the number formats read back, element impedances against the circuit core's admittances and MNA solution,
   Y = 1/Z = G + jB, the parallel rule, phasor sums against sampled waveforms, and the 90° phase of C and L.
   Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SWEEPS = 4000;               /* random cases per identity */
const TOL = 1e-9;                  /* relative tolerance on identities */
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'core', 'circuit_core.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(__dirname, '..', 'core', 'ac_core.js'), 'utf8') +
  '\n;this.api = {cx, cAdd, cMul, cDiv, cAbs, cConj, admittance, solveMNA, cPolar, cArgDeg, wrapDeg, fmtComplex, fmtPhasor, elementZ, AC_VERSION};', ctx);
const A = ctx.api;
let fails = 0, checks = 0;

/** Record one check. */
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails < 20) console.log('FAIL', msg); } }
/** Relative closeness of two reals. */
function near(x, y, tol) { return Math.abs(x - y) <= (tol || TOL) * Math.max(1, Math.abs(y)); }
/** Closeness of two complex numbers relative to the larger magnitude. */
function cnear(p, q, tol) { return A.cAbs({ re: p.re - q.re, im: p.im - q.im }) <= (tol || TOL) * Math.max(1, A.cAbs(q)); }
/** Seeded random generator (mulberry32) so a failure can be reproduced. */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const r = rng(20261210);
const PREFIX = { G: 1e9, M: 1e6, k: 1e3, '': 1, m: 1e-3, 'µ': 1e-6, n: 1e-9 };
for (let s = 0; s < SWEEPS; s++) {
  /* polar ↔ rectangular */
  const m = Math.pow(10, r() * 6 - 3), th = r() * 360 - 180, z = A.cPolar(m, th);
  ok(near(A.cAbs(z), m), 'polar magnitude ' + m);
  ok(Math.abs(A.wrapDeg(A.cArgDeg(z) - th)) < 1e-7, 'polar angle ' + th + ' got ' + A.cArgDeg(z));
  const a = A.cArgDeg(A.cx(r() * 20 - 10, r() * 20 - 10));
  ok(a > -180 && a <= 180, 'angle range ' + a);
  const wd = A.wrapDeg(r() * 2000 - 1000);
  ok(wd > -180 && wd <= 180, 'wrapDeg range ' + wd);

  /* formats read back within the shown rounding (one decimal of the prefixed value) */
  const fp = A.fmtPhasor(z, 'V'), mt = fp.match(/^([0-9.]+)∠(−?[0-9.]+)° (G|M|k|m|µ|n)?V$/);
  ok(!!mt, 'phasor format ' + fp);
  if (mt) {
    const shown = Number(mt[1]) * PREFIX[mt[3] || ''];
    ok(Math.abs(shown - m) <= 0.05 * PREFIX[mt[3] || ''] * 1.0001, 'phasor magnitude read back ' + fp + ' vs ' + m);
    ok(Math.abs(A.wrapDeg(Number(mt[2].replace('−', '-')) - th)) <= 0.05 + 1e-9, 'phasor angle read back ' + fp + ' vs ' + th);
  }
  const fc = A.fmtComplex(z, 'Ω'), mc = fc.match(/^(−?[0-9.]+) ([+−]) j([0-9.]+) (G|M|k|m|µ|n)?Ω$/);
  ok(!!mc, 'rectangular format ' + fc);
  if (mc) {
    const k = PREFIX[mc[4] || ''], re = Number(mc[1].replace('−', '-')) * k, im = (mc[2] === '−' ? -1 : 1) * Number(mc[3]) * k;
    ok(Math.abs(re - z.re) <= 0.05 * k * 1.0001 && Math.abs(im - z.im) <= 0.05 * k * 1.0001, 'rectangular read back ' + fc + ' vs ' + z.re + ', ' + z.im);
  }

  /* element impedances: Z·Y = 1 against the circuit core, and the 90° phase of C and L */
  const w = 2 * Math.PI * Math.pow(10, r() * 5 + 1);
  const R = 1 + r() * 1e4, L = 1e-4 + r() * 0.1, Cv = 1e-9 + r() * 1e-4;
  [['R', R], ['L', L], ['C', Cv]].forEach(function (e) {
    const Z = A.elementZ(e[0], e[1], w), Y = A.admittance({ type: e[0], value: e[1] }, w);
    ok(cnear(A.cMul(Z, Y), A.cx(1)), e[0] + ' Z·Y = 1 at ω = ' + w);
    const I = A.cDiv(A.cx(10), Z), ph = A.cArgDeg(I);
    ok(Math.abs(ph - (e[0] === 'R' ? 0 : e[0] === 'C' ? 90 : -90)) < 1e-7, e[0] + ' phase of I ' + ph);
  });
  ok(A.elementZ('L', L, 0) === null && A.elementZ('C', Cv, 0) === null, 'L and C have no finite Z at DC');

  /* one element across a source, solved by MNA, matches I = V/Z */
  const t = ['R', 'L', 'C'][Math.floor(r() * 3)], val = t === 'R' ? R : t === 'L' ? L : Cv, V = A.cPolar(1 + r() * 20, r() * 360 - 180);
  const res = A.solveMNA({ elements: [{ id: 'V', type: 'V', a: 'n', b: '0', value: V }, { id: 'X', type: t, a: 'n', b: '0', value: val }] }, w);
  ok(cnear(res.el.X.i, A.cDiv(V, A.elementZ(t, val, w)), 1e-8), 'MNA current of ' + t);

  /* admittance parts: G = R/(R² + X²), B = −X/(R² + X²) */
  const Rz = r() * 100, Xz = r() * 200 - 100, Yz = A.cDiv(A.cx(1), A.cx(Rz, Xz)), D = Rz * Rz + Xz * Xz;
  if (D > 0) ok(near(Yz.re, Rz / D) && near(Yz.im, -Xz / D), 'G and B of ' + Rz + ' + j' + Xz);

  /* parallel rule used on C5 slide 4: Z1Z2/(Z1 + Z2) = 1/(Y1 + Y2) */
  const Z1 = A.cx(r() * 100, r() * 200 - 100), Z2 = A.cx(0, r() * 200 - 100), S12 = A.cAdd(Z1, Z2);
  if (A.cAbs(S12) > 1e-6 && A.cAbs(Z1) > 1e-6 && A.cAbs(Z2) > 1e-6) {
    const p1 = A.cDiv(A.cMul(Z1, Z2), S12), p2 = A.cDiv(A.cx(1), A.cAdd(A.cDiv(A.cx(1), Z1), A.cDiv(A.cx(1), Z2)));
    ok(cnear(p1, p2, 1e-8), 'parallel rule');
  }

  /* phasor sum used on C6 slide 5: sampled v1 + v2 equals |S| cos(ωt + ∠S) */
  const v1 = r() * 10, v2 = r() * 10, p2 = r() * 360 - 180, S = A.cAdd(A.cx(v1), A.cPolar(v2, p2));
  for (let k = 0; k < 8; k++) {
    const x = r() * 2 * Math.PI, lhs = v1 * Math.cos(x) + v2 * Math.cos(x + p2 * Math.PI / 180), rhs = A.cAbs(S) * Math.cos(x + A.cArgDeg(S) * Math.PI / 180);
    ok(Math.abs(lhs - rhs) <= 1e-9 * 20, 'phasor sum at sample ' + k);
  }
}
ok(A.fmtComplex(A.cx(0, -40), 'Ω') === '0.0 − j40.0 Ω', 'format −j40 Ω');
ok(A.fmtComplex(A.cx(0.016, -0.012), 'S') === '16.0 − j12.0 mS', 'format Y in mS');
ok(A.fmtPhasor(A.cx(-3, 4), '') === '5.0∠126.9° ', 'format 5∠126.9°');
ok(A.cArgDeg(A.cx(-1, 0)) === 180, 'angle of −1 is 180°');
console.log('ac module v' + A.AC_VERSION + ': ' + SWEEPS + ' random sweeps; ' + checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
