/* Developer tests for core/circuit_core.js, or another core named on the command line (not acceptance).
   Usage: node tests/core_test.js [core/v3/circuit_core.js]
   Random sweeps: random connected networks of R (or R, L, C at AC) with voltage and current sources, solved by the
   core; checks KCL at every node, KVL around every element (v = V(a) − V(b)), Ohm's law per element and power
   balance Σ p = 0 (Σ S = 0 at AC), then known hand cases and refusal cases. Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SWEEPS = 2000;               /* random networks per mode */
const TOL = 1e-9;                  /* relative tolerance on identities */
const ctx = {};
vm.createContext(ctx);
const CORE = process.argv[2] || 'core/circuit_core.js';   /* the core under test, from the source folder */
const OPT = ['fmt', 'fmtSci', 'pscPower', 'wavelength', 'electrons'];   /* helpers core/v3 leaves to the lectures */
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', CORE), 'utf8') +
  '\n;this.api = {solveMNA, solveDC, CircuitError, cAbs, cSub, cAdd, cMul, cx, CORE_VERSION};' +
  OPT.map(function (n) { return '\nif (typeof ' + n + " === 'function') this.api." + n + ' = ' + n + ';'; }).join(''), ctx);
const C = ctx.api;
let fails = 0, checks = 0;

/** Record one check. */
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails < 20) console.log('FAIL', msg); } }

/** Seeded random generator (mulberry32) so a failure can be reproduced. */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** A random connected network: a spanning tree of resistors plus extra elements. */
function randomNet(r, ac) {
  const nN = 2 + Math.floor(r() * 5), names = ['0']; for (let k = 1; k <= nN; k++) names.push('n' + k);
  const els = []; let id = 0;
  const pick = function () { return names[Math.floor(r() * names.length)]; };
  const passive = function (a, b) {
    const t = ac ? ['R', 'L', 'C'][Math.floor(r() * 3)] : 'R';
    const val = t === 'R' ? 1 + r() * 999 : t === 'L' ? 1e-3 + r() * 0.1 : 1e-7 + r() * 1e-4;
    els.push({ id: t + (id++), type: t, a: a, b: b, value: val });
  };
  for (let k = 1; k < names.length; k++) passive(names[k], names[Math.floor(r() * k)]);   /* tree: always connected */
  const extra = Math.floor(r() * 5);
  for (let k = 0; k < extra; k++) { const a = pick(), b = pick(); if (a !== b) passive(a, b); }
  let a = names[1], b = names[0];
  els.push({ id: 'V' + (id++), type: 'V', a: a, b: b, value: ac ? C.cx(r() * 20 - 10, r() * 20 - 10) : r() * 24 - 12 });
  for (let k = 0; k < 2; k++) { a = pick(); b = pick(); if (a !== b) els.push({ id: 'I' + (id++), type: 'I', a: a, b: b, value: ac ? C.cx(r() - 0.5, r() - 0.5) : r() * 0.2 - 0.1 }); }
  return { elements: els, names: names };
}

/** Check KCL, element voltages, element laws and power balance on one solved network. */
function checkIdentities(net, res, w, tag) {
  let scaleI = 1e-12, scaleP = 1e-12;
  net.elements.forEach(function (e) { scaleI = Math.max(scaleI, C.cAbs(res.el[e.id].i)); scaleP = Math.max(scaleP, C.cAbs(res.el[e.id].S)); });
  net.names.forEach(function (n) {
    let s = C.cx(0);
    net.elements.forEach(function (e) { if (e.a === n) s = C.cSub(s, res.el[e.id].i); if (e.b === n) s = C.cAdd(s, res.el[e.id].i); });
    ok(C.cAbs(s) <= TOL * scaleI * 10, tag + ' KCL at ' + n + ' residual ' + C.cAbs(s));
  });
  let S = C.cx(0);
  net.elements.forEach(function (e) {
    const r = res.el[e.id];
    ok(C.cAbs(C.cSub(r.v, C.cSub(res.nodes[e.a], res.nodes[e.b]))) <= 1e-12 * (1 + C.cAbs(r.v)), tag + ' v of ' + e.id);
    if (e.type === 'R') ok(C.cAbs(C.cSub(r.v, C.cMul(C.cx(e.value), r.i))) <= TOL * (1 + C.cAbs(r.v)) * 10, tag + ' Ohm ' + e.id);
    if (e.type === 'L' && w > 0) ok(C.cAbs(C.cSub(r.v, C.cMul(C.cx(0, w * e.value), r.i))) <= TOL * (1 + C.cAbs(r.v)) * 10, tag + ' L law ' + e.id);
    S = C.cAdd(S, r.S);
  });
  ok(C.cAbs(S) <= TOL * scaleP * 50, tag + ' power balance residual ' + C.cAbs(S));
}

const r = rng(20261209);
let solved = 0, refused = 0;
[0, 2 * Math.PI * 60, 2 * Math.PI * 1e4].forEach(function (w) {
  for (let s = 0; s < SWEEPS; s++) {
    const net = randomNet(r, w > 0);
    let res;
    try { res = C.solveMNA(net, w); } catch (e) { if (e instanceof C.CircuitError) { refused++; continue; } throw e; }
    solved++;
    checkIdentities(net, res, w, 'w=' + w.toFixed(1) + ' sweep ' + s);
  }
});

/* known hand cases (values used by C1–C4) */
const near = function (x, y, msg) { ok(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)), msg + ': got ' + x + ', want ' + y); };
let d = C.solveDC({ elements: [
  { id: 'Vs', type: 'V', a: 'n1', b: '0', value: 9 }, { id: 'R1', type: 'R', a: 'n1', b: 'n2', value: 150 },
  { id: 'R2', type: 'R', a: 'n2', b: '0', value: 300 }, { id: 'R3', type: 'R', a: 'n2', b: 'n3', value: 100 },
  { id: 'R4', type: 'R', a: 'n3', b: '0', value: 200 }] });
near(d.V('n2'), 4.5, 'C3 ladder V(n2)'); near(d.V('n3'), 3.0, 'C3 ladder V(n3)'); near(d.i('R1'), 0.03, 'C3 ladder i(R1)');
near(d.i('Vs'), -0.03, 'source current enters + terminal (PSC) so it is negative when delivering'); near(d.sumP(), 0, 'ladder power balance');
d = C.solveDC({ elements: [{ id: 'V1', type: 'V', a: 'p', b: '0', value: 9 }, { id: 'R', type: 'R', a: 'p', b: 'q', value: 50 }, { id: 'V2', type: 'V', a: 'q', b: '0', value: 6 }] });
near(d.p('V2'), 0.36, 'C4 your-turn: V2 absorbs 0.36 W'); near(d.p('V1'), -0.54, 'C4 V1 delivers 0.54 W'); near(d.p('R'), 0.18, 'C4 R absorbs 0.18 W');
d = C.solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: 9 }, { id: 'R', type: 'R', a: 'p', b: 'a', value: 450 }, { id: 'S', type: 'SHORT', a: 'a', b: '0' }] });
near(d.i('S'), 0.02, 'C2 your-turn: short-circuit current 20 mA');
d = C.solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: 9 }, { id: 'R', type: 'R', a: 'p', b: 'a', value: 300 }, { id: 'O', type: 'OPEN', a: 'a', b: '0' }] });
near(d.v('O'), 9, 'C2 open-circuit voltage equals the source'); near(d.i('R'), 0, 'C2 open: no current');
d = C.solveDC({ elements: [{ id: 'Vs', type: 'V', a: 'p', b: '0', value: 9 }, { id: 'R', type: 'R', a: 'p', b: 'a', value: 300 }, { id: 'S', type: 'SW', a: 'a', b: 'c', closed: false }, { id: 'RL', type: 'R', a: 'c', b: '0', value: 600 }] });
near(d.v('S'), 9, 'C2 open switch holds the full source voltage');
d = C.solveDC({ elements: [{ id: 'I1', type: 'I', a: '0', b: 'n', value: 0.035 }, { id: 'I2', type: 'I', a: '0', b: 'n', value: 0.012 }, { id: 'I3', type: 'I', a: 'n', b: '0', value: 0.05 }, { id: 'R4', type: 'R', a: 'n', b: '0', value: 1 }] });
near(d.i('R4'), -0.003, 'C3 your-turn: i4 (leaving) = −3 mA');
if (C.pscPower) near(C.pscPower(4, 2, false), -8, 'C4 exit: arrow into − terminal → −8 W absorbed');
if (C.wavelength) near(C.wavelength(50e6), 5.99584916, 'C2 exit: λ at 50 MHz');
if (C.wavelength) ok(C.wavelength(0) === Infinity, 'DC wavelength is infinite');
if (C.fmt) ok(C.fmt(0.02, 'A') === '20.0 mA', 'fmt 20 mA: ' + C.fmt(0.02, 'A'));
if (C.fmt) ok(C.fmt(-0.54, 'W') === '−540.0 mW', 'fmt negative: ' + C.fmt(-0.54, 'W'));
if (C.fmt) ok(C.fmt(0, 'V') === '0.0 V', 'fmt zero');
if (C.fmtSci) ok(C.fmtSci(C.electrons(6)) === '≈ 3.7 × 10¹⁹', 'fmtSci electrons in 6 C: ' + C.fmtSci(C.electrons(6)));

/* refusals: the solver names the cause and never returns numbers for a bad circuit */
const refuses = function (net, why) { let threw = false; try { C.solveMNA(net, 0); } catch (e) { threw = e instanceof C.CircuitError; } ok(threw, 'refuses ' + why); };
refuses({ elements: [{ id: 'V1', type: 'V', a: 'a', b: '0', value: 1 }, { id: 'V2', type: 'V', a: 'a', b: '0', value: 2 }] }, 'parallel voltage sources');
refuses({ elements: [{ id: 'R1', type: 'R', a: 'a', b: '0', value: 1 }, { id: 'R2', type: 'R', a: 'x', b: 'y', value: 1 }] }, 'floating pair');
refuses({ elements: [{ id: 'R1', type: 'R', a: 'a', b: '0', value: 0 }] }, 'zero resistance');
refuses({ elements: [{ id: 'R1', type: 'R', a: 'a', b: '0', value: NaN }] }, 'NaN value');
refuses({ elements: [{ id: 'R1', type: 'R', a: 'a', b: 'a', value: 1 }] }, 'same-node element');
refuses({ elements: [{ id: 'I1', type: 'I', a: 'a', b: '0', value: 1 }, { id: 'O', type: 'OPEN', a: 'a', b: '0' }] }, 'current source into an open');

console.log('core v' + C.CORE_VERSION + ': ' + solved + ' random networks solved, ' + refused + ' refused as singular; ' + checks + ' checks, ' + fails + ' failures');
process.exit(fails ? 1 : 0);
