/* Developer tests for core/kcl_kit.js on the circuit core (not acceptance).
   Usage: node tests/kcl_kit_test.js
   1. The lecture circuit (12 V, 2, 3, 4, 2 Ω): i_s = i1 = 3 A, i2 = 2 A, i3 = i4 = 1 A, v_A = 6 V, v_B = 2 V.
   2. Random sweep: random v_s (0–24 V) and resistors (0.5–10 Ω, the Lab ranges) and random arrow flips:
      the kit's currents match series–parallel reduction; KCL at every node sums to zero; the four node equations sum to
      zero; every one of the 15 non-empty node sets (closed surfaces) sums to zero; a flipped arrow negates its current;
      KVL around both meshes holds (a physics identity the kit does not itself use).
   3. Layout: every branch has an element, an arrow and route segments; every node has wires and a label.
   Exits non-zero on any failure. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SWEEPS = 5000;
const TOL = 1e-9;                                    /* A or V, absolute agreement */
const ctx = {};
vm.createContext(ctx);
/* num() comes from the shell at run time; the same definition is supplied here for the text helpers */
vm.runInContext("function num(x, dec) { let s = x.toFixed(dec); if (/^-0\\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }\n" +
  fs.readFileSync(path.join(ROOT, 'core', 'circuit_core.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(ROOT, 'core', 'kcl_kit.js'), 'utf8') +
  '\n;this.api = {LADDER, LADDER_NODES, ladderBranches, solveLadder, branchI, kclAt, kclSumAll, surfaceAt, kclSymbols, kclNumbers, ladderLayout, KCLKIT_VERSION};', ctx);
const K = ctx.api;
let fails = 0, checks = 0;

/** Record one check. */
function ok(cond, msg) { checks++; if (!cond) { fails++; if (fails < 30) console.log('FAIL', msg); } }
/** |a − b| within TOL (scaled for large values). */
function near(a, b, msg) { ok(Math.abs(a - b) <= TOL * Math.max(1, Math.abs(b)), msg + ': got ' + a + ', want ' + b); }
/** Seeded random generator (mulberry32). */
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Series–parallel reduction by hand. */
function hand(p) {
  const r34 = p.R3 + p.R4, rp = p.R2 * r34 / (p.R2 + r34), i1 = p.VS / (p.R1 + rp), va = i1 * rp;
  return { i: { s: i1, '1': i1, '2': va / p.R2, '3': va / r34, '4': va / r34 }, vA: va, vB: va / r34 * p.R4 };
}

/* 1. lecture values */
const s0 = K.solveLadder(K.LADDER);
[['s', 3], ['1', 3], ['2', 2], ['3', 1], ['4', 1]].forEach(function (c) { near(s0.i[c[0]], c[1], 'lecture i_' + c[0]); });
near(s0.V.A, 6, 'lecture v_A'); near(s0.V.B, 2, 'lecture v_B');
ok(K.kclNumbers(K.kclAt('A', K.ladderBranches(), s0.i), 0) === '3 − 2 − 1 = 0', 'kclNumbers at A');
ok(K.kclSymbols(K.kclAt('0', K.ladderBranches(), s0.i)) === '−i_{s} + i_{2} + i_{4} = 0', 'kclSymbols at the reference');

/* 2. random sweep */
const R = rng(20261214);
const SETS = [];
for (let m = 1; m < 16; m++) SETS.push(K.LADDER_NODES.filter(function (n, k) { return m & (1 << k); }));
for (let n = 0; n < SWEEPS; n++) {
  const p = { VS: 24 * R(), R1: 0.5 + 9.5 * R(), R2: 0.5 + 9.5 * R(), R3: 0.5 + 9.5 * R(), R4: 0.5 + 9.5 * R() };
  const s = K.solveLadder(p), hd = hand(p);
  Object.keys(hd.i).forEach(function (id) { near(s.i[id], hd.i[id], 'sweep ' + n + ' i_' + id); });
  near(s.V.A, hd.vA, 'sweep ' + n + ' v_A'); near(s.V.B, hd.vB, 'sweep ' + n + ' v_B');
  const brs = K.ladderBranches().map(function (b) { b.flip = R() < 0.5; return b; });
  brs.forEach(function (b) { near(K.branchI(b, s.i), b.flip ? -s.i[b.id] : s.i[b.id], 'sweep ' + n + ' flip ' + b.id); });
  K.LADDER_NODES.forEach(function (node) { near(K.kclAt(node, brs, s.i).sum, 0, 'sweep ' + n + ' KCL at ' + node); });
  near(K.kclSumAll(K.LADDER_NODES, brs, s.i).total, 0, 'sweep ' + n + ' sum of all node equations');
  SETS.forEach(function (set) { near(K.surfaceAt(set, brs, s.i).sum, 0, 'sweep ' + n + ' surface ' + set.join('')); });
  /* KVL, left mesh: v_s − i1 R1 − i2 R2 = 0; right mesh: i2 R2 − i3 R3 − i4 R4 = 0 */
  near(p.VS - s.i['1'] * p.R1 - s.i['2'] * p.R2, 0, 'sweep ' + n + ' KVL left mesh');
  near(s.i['2'] * p.R2 - s.i['3'] * p.R3 - s.i['4'] * p.R4, 0, 'sweep ' + n + ' KVL right mesh');
}

/* 3. layout */
const L = K.ladderLayout();
K.ladderBranches().forEach(function (b) {
  ok(L.elements.some(function (e) { return e.id === b.id; }), 'element for ' + b.id);
  ok(!!L.arrows[b.id], 'arrow for ' + b.id);
  ok(L.routes.some(function (r) { return r.segs.indexOf(b.id) >= 0; }), 'dots route through ' + b.id);
});
L.routes.forEach(function (r) { ok(r.segs.length === r.pts.length - 1, 'route ' + r.key + ': one branch per segment'); });
K.LADDER_NODES.forEach(function (n) { ok(L.nodes[n] && L.nodes[n].wires.length > 0 && L.nodes[n].label.length === 3, 'node ' + n + ' wires and label'); });

console.log((fails ? 'FAIL' : 'PASS') + ': ' + (checks - fails) + ' of ' + checks + ' checks (kcl_kit v' + K.KCLKIT_VERSION + ', ' + SWEEPS + ' random circuits)');
process.exit(fails ? 1 : 0);
