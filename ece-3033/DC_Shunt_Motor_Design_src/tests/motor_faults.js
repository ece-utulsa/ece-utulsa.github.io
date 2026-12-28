#!/usr/bin/env node
/* Developer test (not acceptance), v0.9.0 stage 1: the 3D motor is true for every design.
 * Builds the 3D motor (ui/motor3d.js) from motorSizes (ui/motor_sizes.js) for the 643 designs of the v0.9.0 briefing
 * (the 7 starting designs, every single change from them, 300 random designs that solve: the same generator, seed and
 * order as the briefing's probe), then measures the BUILT shapes for the 13 faults of briefing §4 and a few more.
 * Usage: node tests/motor_faults.js [--list [--choices]] [--only start|one|rand] [--designs path/to/designs_tried.json]
 *   --designs  also check that the generated list equals the briefing's designs_tried.json (choices, in order).
 * Exit code 1 if any fault is found. Author: Claude Code.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');

/* ═══ LOAD ═══ the engine, views.js (ASSUMED), motor_sizes.js, three.js r160 and the 3D motor in one context */
const canvasStub = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) });
const ctx = { console, Math, Number, JSON, Array, Object, Float32Array, Uint16Array, Uint32Array, Int32Array, Uint8Array, Map, Set, Proxy,
  document: { createElement: canvasStub, createElementNS: canvasStub }, self: {}, window: {} };
ctx.globalThis = ctx; vm.createContext(ctx);
const engine = fs.readdirSync(path.join(SRC, 'engine')).filter(f => f.endsWith('.js')).sort().map(f => read('engine/' + f)).join('\n');
const views = read('ui/views.js');
const three = 'const THREE = (function () { const exports = {}, module = { exports }; ' + read('vendor/three.min.js') + '\nreturn module.exports; }).call({});';
const motor = 'const Motor3D = (function () {\n' + read('ui/motor3d.js') + '\nreturn { Motor, PART }; })();';
vm.runInContext([engine, views, read('ui/motor_sizes.js'), three, motor,
  'this.X = { THREE, Motor3D, motorSizes, designOf, windingLayout, magneticGeometry, fieldCoil, designChecks, atShaftPower, rangesFor, startingPoint, snapTo, RATINGS_HP, T_RATED_WINDING_C, layoutOf };'].join('\n;\n'), ctx);
const X = ctx.X, T = X.THREE;

/* ═══ DESIGNS ═══ the briefing probe's generator (dev_notes/probe.mjs), same seed and order */
function designs() {
  let s = 7; const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  const pick = a => a[Math.floor(rnd() * a.length)], inR = ([a, b, st = 1]) => X.snapTo(a + Math.floor(rnd() * ((b - a) / st + 1)) * st, st);
  const rndDesign = hp => {
    const R = X.rangesFor(hp), k = X.startingPoint(hp);
    const o = { hp, P: pick([2, 4, 6]), S: inR(R.S), u: inR(R.u), N_layer: pick([1, 2]), windingType: pick(['lap', 'wave']), plex: pick([1, 2, 3]), T_c: inR(R.T_c), armAWG: inR(R.armAWG), fieldAWG: inR(R.fieldAWG) };
    for (const q in R) if (/_mm$|N_F/.test(q)) o[q] = inR(R[q]);
    o.boltsPerPole = pick([1, 2]); o.boltSize = pick(['M8', 'M10', 'M12']); return { ...k, ...o };
  };
  const list = [];
  for (const hp of X.RATINGS_HP) list.push(['start', X.startingPoint(hp)]);
  for (const hp of X.RATINGS_HP) {
    const R = X.rangesFor(hp), k = X.startingPoint(hp);
    const alt = { P: [2, 4, 6], N_layer: [1, 2], windingType: ['lap', 'wave'], plex: [1, 2, 3], boltsPerPole: [1, 2], boltSize: ['M8', 'M12'], S: R.S, u: R.u, T_c: R.T_c, armAWG: R.armAWG, fieldAWG: R.fieldAWG };
    for (const q in R) if (!alt[q]) alt[q] = [R[q][0], R[q][1]];
    for (const q in alt) for (const v of alt[q]) if (v !== k[q]) list.push(['one', { ...k, [q]: v }, q]);
  }
  let tries = 0;
  while (list.filter(x => x[0] === 'rand').length < 300 && tries < 200000) {
    tries++; const ch = rndDesign(pick(X.RATINGS_HP)), d = X.designOf(ch);
    if (!X.windingLayout(d).closes) continue;
    try { X.atShaftPower(d, d.P_rated_W, {}); } catch (e) { continue; }
    list.push(['rand', ch]);
  }
  return list;
}

/** evaluate() as the tool does it (ui/app.js), without the cache. */
function evaluate(ch) {
  const d = X.designOf(ch); let op = null, err = null;
  try { op = X.atShaftPower(d, d.P_rated_W, {}); } catch (e) { err = e.message; }
  let chk; try { chk = X.designChecks(d, op, err); } catch (e) { chk = { checks: [], error: e.message }; }
  return { ch, d, op, err, chk, w: X.windingLayout(d), gm: X.magneticGeometry(d), fc: X.fieldCoil(d, X.T_RATED_WINDING_C) };
}

/* ═══ MEASURE ═══ on the built shapes */
const TRI_BUDGET = 300000;                           // triangles in the assembled motor, every design (briefing §6)
let oneLoop = 0;                                     // designs drawn with one flux loop each side (few slots per pole)
const EPS = 1e-4, TOL_MM = 0.1, HANG_MAX_MM = 40;   // mm: touching allowed to float32 precision (instance matrices); size tolerance (briefing §11 check 1); feet more than 40 mm × k below the frame "hang far below" (briefing probe)
const mmOf = v => v / 0.01;                          // scene units (1 = 100 mm) → mm
function partMeshes(m, key) { return m.pick.filter(o => o.userData.part === key); }
function instancePositions(mesh) {
  const M = new T.Matrix4(), p = new T.Vector3(), out = [];
  for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, M); p.setFromMatrixPosition(M); out.push([mmOf(p.x), mmOf(p.y), mmOf(p.z)]); }
  return out;
}
function segCross(a, b, c, d) {   // proper crossing of 2D segments ab and cd
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(a, b, c), d2 = o(a, b, d), d3 = o(c, d, a), d4 = o(c, d, b);
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS));
}
function angDiff(a, b) { return Math.abs(((a - b) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); }

function faultsOf(r) {
  const g = X.motorSizes(r), scene = new T.Scene(), m = new X.Motor3D.Motor(scene, g), f = [];
  const Ra = g.D / 2, Rs = Ra - g.ds, Ro = g.Do / 2, top = Math.sqrt(Ra * Ra - g.ws * g.ws / 4), w2 = g.wire / 2, sa = 2 * Math.PI / g.S;
  /* 1 shaft fills the core bore: the shaft solid's radius under the core */
  const shaft = partMeshes(m, 'shaft')[0].geometry.attributes.position.array; let seat = 0;   // the seat's corners lie at x = ±L/2
  for (let i = 0; i < shaft.length; i += 3) if (Math.abs(Math.abs(mmOf(shaft[i])) - g.L / 2) < 1e-3) seat = Math.max(seat, Math.hypot(mmOf(shaft[i + 1]), mmOf(shaft[i + 2])));
  if (Math.abs(seat - Math.max(g.bore, g.dshaft) / 2) > TOL_MM || g.seat !== g.bore / 2) f.push('shaft seat does not fill the bore');
  /* conductors of slot 0, from the built instances, turned back to the slot frame */
  let wires = [];
  if (m.wires) wires = instancePositions(m.wires).filter((p, i) => m.cond[i].k === 0).map((p, i) => ({ r: p[1], z: p[2], layer: m.cond[i].layer }));   // slot 0 is not turned: y is the radius, z is across
  let overlap = false, outside = false;
  for (let i = 0; i < wires.length; i++) {
    const q = wires[i];
    if (Math.abs(q.z) + w2 > g.ws / 2 + EPS || q.r - w2 < Rs - EPS || q.r + w2 > (g.slot.mode === 'sides' ? top : Ra) + EPS) outside = true;   // packed rows follow Slot detail's depth d_s
    for (let j = i + 1; j < wires.length; j++) if (Math.hypot(q.r - wires[j].r, q.z - wires[j].z) < g.wire - EPS) overlap = true;
  }
  if (overlap) f.push('conductors overlap');
  if (outside) f.push('conductors outside the slot');
  if (wires.length !== g.slot.drawn) f.push('conductor count differs from the slot layout');
  if (g.slot.fits && wires.length !== g.NL * g.u * g.Tc) f.push('a conductor is missing from a slot that holds them all');
  if (g.slot.mode === 'sides' && g.NL === 2 && wires.some(q => q.layer === 0 ? q.r - w2 < (top + Rs) / 2 - EPS : q.r + w2 > (top + Rs) / 2 + EPS)) f.push('a layer passes the middle of its slot');
  /* feet: below the frame, not far below */
  const foot = partMeshes(m, 'foot')[0]; foot.geometry.computeBoundingBox(); const fb = -mmOf(foot.geometry.boundingBox.min.y);
  if (Math.abs(fb - g.feet.h) > TOL_MM) f.push('foot height differs from motorSizes');
  if (fb < Ro + EPS) f.push('feet drawn inside the frame');
  if (fb - Ro > HANG_MAX_MM * g.k) f.push('feet hang far below the frame');
  /* bearings: balls inside the rings and the width */
  const B = g.bearing;
  if (B.pitchR - B.ball < B.Rj + B.ring - 0.5 * B.ring - EPS || B.pitchR + B.ball > B.oR - B.ring + 0.5 * B.ring + EPS || 2 * B.ball > g.bearW + EPS) f.push('bearing balls outside the ring');
  if (Math.abs(B.oR - g.db) > TOL_MM) f.push('bearing outside diameter is not 2 × bore');
  /* commutator bars, centred on (u − 1)/2, and the marked coil's two bars */
  if (m.bars) {
    const ang = instancePositions(m.bars).map((_, b) => g.barAngle(b));
    const M = new T.Matrix4(), e = new T.Euler(), barAt = b => { m.bars.getMatrixAt(b, M); e.setFromRotationMatrix(M); return e.x; };
    let mean = 0; for (let j = 0; j < g.u; j++) mean += barAt(j); mean /= g.u;
    if (g.NL === 2 && Math.abs(mean) > 1e-6) f.push('bars and coils not centred');
    if (ang.length !== g.C) f.push('bar count differs from C');
    if (m.heroBars) {
      const want = [g.heroSide, ((g.heroSide + g.yc) % g.C + g.C) % g.C].map(b => barAt(b));
      if (angDiff(m.heroBars[0], want[0]) > 1e-6 || angDiff(m.heroBars[1], want[1]) > 1e-6) f.push('marked coil lead ends on the wrong bar');
      if (m.heroTurns !== g.Tc && g.slot.fits) f.push('marked coil does not show T_c turns');
    }
  }
  if (g.closes && m.bars && !m.heroBars) f.push('closed winding has no marked coil');
  if (!g.closes && m.heroBars) f.push('marked coil drawn on a winding that does not close');
  /* coil sides centred in their slot */
  let cs = 0; for (let j = 0; j < g.u; j++) cs += g.sideAngle(j);
  if (Math.abs(cs) > 1e-9) f.push('bars and coils not centred');
  /* layers and coils */
  const layers = new Set(wires.map(q => q.layer)).size;
  if (wires.length && g.slot.fits && layers !== g.NL) f.push('single layer drawn as double');
  if (Number.isInteger(g.C) && m.ends[0].count !== g.C) f.push('end-winding coil count differs from C');
  /* bolts: count, size and position along the pole */
  const bolt = partMeshes(m, 'bolt')[0], bp = instancePositions(bolt);
  if (bolt.count !== g.P * r.ch.boltsPerPole) f.push('bolt count differs from decision 14');
  if (bp.some(p => Math.abs(p[0]) + g.bolts.headR > g.L / 2 + EPS)) f.push('bolts past the end of the pole');
  if (Math.abs(g.bolts.headR - 0.82 * Number(r.ch.boltSize.slice(1))) > TOL_MM) f.push('bolt head not sized from the bolt');
  /* flux loops: 2 per pole, entering through a tooth under the shoe, in the core, no two crossing */
  const half = g.psi * Math.PI / g.P;
  // 2 loops each side of each pole; 1 where the shoe has too few teeth for two loops that do not share a tooth
  const sides = {}; for (const L of g.flux) { const key = L.pole + ',' + L.side; sides[key] = (sides[key] || 0) + 1; }
  if (m.loops.length && (Object.keys(sides).length !== g.P || Object.values(sides).some(n => n < 1 || n > 2))) f.push('flux loop count is not 1 or 2 per pole side');
  if (Object.values(sides).some(n => n === 1)) oneLoop++;
  const poly = m.loops.map(c => c.getPoints(240).map(v => [mmOf(v.y), mmOf(v.z)]));
  if (g.flux.some(L => L.open <= 0 || L.open > half + sa / 2 + EPS || 2 * Math.PI / g.P - L.shut > half + sa / 2 + EPS || L.rCore <= g.bore / 2 || L.rCore >= Rs)) f.push('flux loop aim set for another pole count');
  let cross = false;
  for (let i = 0; i < poly.length && !cross; i++) for (let j = i + 1; j < poly.length && !cross; j++)
    for (let a = 0; a < poly[i].length - 1 && !cross; a++) for (let b = 0; b < poly[j].length - 1; b++) if (segCross(poly[i][a], poly[i][a + 1], poly[j][b], poly[j][b + 1])) { cross = true; break; }
  if (cross) f.push('flux loops cross');
  /* fan and key clear of the bearing; no part goes NaN; triangle count */
  if (g.fan.x0 > g.span_b / 2 - g.bearW / 2 - EPS) f.push('fan runs into the bearing');
  let bad = 0, tri = 0;
  m.root.traverse(o => {   // triangles of the parts drawn in the assembled view (not the stencil copies, which draw only where a cut crosses a part)
    if (!o.geometry) return; const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) { bad++; break; }
    let vis = true; for (let p = o; p; p = p.parent) vis = vis && p.visible;
    if (vis) tri += (o.geometry.index ? o.geometry.index.count : a.length / 3) / 3 * (o.isInstancedMesh ? o.count : 1);
  });
  if (bad) f.push('a part has NaN geometry');
  if (tri > TRI_BUDGET) f.push('over the triangle budget');
  m.dispose();
  return { f, tri, g };
}

/* ═══ RUN ═══ */
function main() {
  const arg = process.argv, di = arg.indexOf('--designs'), oi = arg.indexOf('--only'), list = designs().filter(x => oi < 0 || x[0] === arg[oi + 1]);
  if (di > 0) {
    const ref = JSON.parse(fs.readFileSync(arg[di + 1], 'utf8'));
    const same = ref.length === list.length && ref.every((x, i) => JSON.stringify(x.choices) === JSON.stringify(list[i][1]) && x.kind === list[i][0]);
    console.log('generated list equals designs_tried.json:', same, '(' + list.length + ' designs)');
    if (!same) process.exitCode = 1;
  }
  const count = {}, kinds = {}; let worst = 0, worstAt = null, failed = 0;
  for (const [kind, ch, q] of list) {
    kinds[kind] = (kinds[kind] || 0) + 1;
    let res; try { res = faultsOf(evaluate(ch)); } catch (e) { res = { f: ['program error: ' + e.message], tri: 0 }; }
    if (res.tri > worst) { worst = res.tri; worstAt = ch; }
    if (res.f.length) failed++;
    for (const k of res.f) { count[k] = count[k] || { start: 0, one: 0, rand: 0 }; count[k][kind]++; }
    if (arg.includes('--list') && res.f.length) console.log(kind, q || '', ch.hp + ' hp', res.f.join('; '), arg.includes('--choices') ? JSON.stringify(ch) : '');
  }
  console.log('designs', kinds, 'with a fault:', failed, '| drawn with one flux loop on some pole side:', oneLoop);
  console.log(Object.keys(count).length ? count : 'no faults');
  console.log('largest scene: ' + Math.round(worst) + ' triangles (' + worstAt.hp + ' hp, S ' + worstAt.S + ', u ' + worstAt.u + ', T_c ' + worstAt.T_c + ', layers ' + worstAt.N_layer + ')');
  if (failed) process.exitCode = 1;
}
main();
