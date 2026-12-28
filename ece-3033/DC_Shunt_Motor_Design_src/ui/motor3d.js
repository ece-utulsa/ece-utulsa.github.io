/* TOC: 3D MOTOR (v0.9.0)
 *   CONSTANTS   part colours (approved page values), ink colours, drawing clearances
 *   SOLIDS      closed solids (every solid is closed, so a cut face can be capped)
 *   SLICER      clip plane plus stencil caps
 *   BUILD       the motor, part by part, from motorSizes(r) (ui/motor_sizes.js): every size is the engine's
 *   OVERLAYS    flux loops, current colours and symbols, force arrows, one marked coil
 * Axes: x along the shaft (commutator end at +x), angle a clockwise from the top seen from the drive end (-x),
 * the same as the design tool's cross section. Sizes from motorSizes are mm; the scene uses 1 unit = 100 mm.
 * build.py wraps this file in its own function, so THREE and these names stay inside it. Author: Claude Code.
 */
'use strict';
const T = THREE, U = 0.01, TAU = Math.PI * 2, DEG = Math.PI / 180;

/* ═══ CONSTANTS ═══ */
const PART = {   // same hue family as the design tool's PART_COLOR, deeper because 3D lighting washes colour out (approved page values)
  frame:   { name: 'Frame (yoke)',        color: 0x2f4d70, metal: 0.35, rough: 0.5 },
  pole:    { name: 'Pole and shoe',       color: 0x7ba878, metal: 0.25, rough: 0.55 },
  coil:    { name: 'Shunt field coil',    color: 0xcf5410, metal: 0.45, rough: 0.42 },
  gap:     { name: 'Air gap',             color: 0xffc400, metal: 0.0,  rough: 0.6 },
  core:    { name: 'Armature core',       color: 0x3d7cc0, metal: 0.4,  rough: 0.42 },
  slot:    { name: 'Slot insulation',     color: 0xf1dcc0, metal: 0.0,  rough: 0.9 },
  wind:    { name: 'Armature winding',    color: 0xe07014, metal: 0.55, rough: 0.34 },
  comm:    { name: 'Commutator',          color: 0xb87a2a, metal: 0.75, rough: 0.28 },
  mica:    { name: 'Mica insulation',     color: 0x4a2f18, metal: 0.0,  rough: 0.9 },
  brush:   { name: 'Brush',               color: 0x2b2b2e, metal: 0.1,  rough: 0.7 },
  holder:  { name: 'Brush holder',        color: 0xb9a04a, metal: 0.7,  rough: 0.35 },
  shaft:   { name: 'Shaft',               color: 0xb9c3cc, metal: 0.85, rough: 0.25 },
  bearing: { name: 'Bearing',             color: 0x5f61bd, metal: 0.7,  rough: 0.28 },
  shield:  { name: 'End shield',          color: 0x4c6784, metal: 0.3,  rough: 0.55 },
  fan:     { name: 'Cooling fan',         color: 0x128a92, metal: 0.2,  rough: 0.5 },
  bolt:    { name: 'Pole bolts',          color: 0x9aa4ad, metal: 0.8,  rough: 0.35 },
  foot:    { name: 'Mounting feet',       color: 0x2f4d70, metal: 0.35, rough: 0.5 }
};
const INK = { red: 0xe3170a, blue: 0x0b5cff, amber: 0xffb000, flux: 0x006b26, force: 0x8a1fd1, outline: 0x0b1118 };
const DRAW3D = Object.freeze({     // drawing clearances of the 3D model, mm at 5 hp (× k where they follow the rating)
  chamfer: 2, coilBevel: 1.5, slotEnd: 1.5, slotWall: 0.06, slotTop: 0.9, slotBottom: 0.05, condExtra: 6,
  endRise: 0.8, endDip: 0.4, endTube: 1.35, leadTube: 0.9, heroTube: 2.3, heroEnd: 2.2, heroLead: 1.7,
  barGap: 0.42, micaInset: 1, barEdge: 1, gapMarker: 0.4, heroBarHalf: 1.35, holderWall: 2, holderLift: 5,
  ringIn: 9, ringOut: 6, ringX: [5, 11], holderTube: 4, fluxTube: 1.05, fluxHead: [4.1, 10], arrow: [10, 1.5, 4.2, 19],
  outline: 1.9, symbol: 6.6, coilSymbol: 13, faceGap: 0.8, fluxFace: 2.6, forceFace: 4, forceIn: 6
});
const BRUSH_AXIS = Object.freeze({ in: 1.2, out: 0.98, dash: 6, gap: 4, front: 0.5 });   // × core-bore / frame-bore radius; dash, gap and lift off the cut, mm × k
const WIRE_SIDES_MANY = 5, WIRE_SIDES = 8, MANY_WIRES = 1000;   // simpler round wires above 1,000 conductors (triangle budget, briefing §6)
const END_SIDES_MANY = 4, END_SIDES = 6, MANY_COILS = 150;     // simpler end-winding tubes above 150 coils (same budget)

/* ═══ SOLIDS ═══ */
/** Builds a flat-shaded or smooth triangle soup; each triangle is wound to face its normal. */
class Soup {
  constructor() { this.p = []; this.n = []; }
  tri(a, b, c, na, nb, nc) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const d = (uy * vz - uz * vy) * na[0] + (uz * vx - ux * vz) * na[1] + (ux * vy - uy * vx) * na[2];
    if (d < 0) { const t = b; b = c; c = t; const s = nb; nb = nc; nc = s; }
    this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc);
  }
  quad(a, b, c, d, na, nb, nc, nd) { this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    return g;
  }
}
const pol = (x, r, a) => [x * U, r * U * Math.cos(a), r * U * Math.sin(a)];

/** Closed solid made by turning a polygon [[x, r], ...] about the shaft from a0 to a1. */
function revolve(poly, a0 = 0, a1 = TAU, seg = 96) {
  const s = new Soup(), full = Math.abs(a1 - a0 - TAU) < 1e-6;
  let area = 0; poly.forEach((q, i) => { const w = poly[(i + 1) % poly.length]; area += q[0] * w[1] - w[0] * q[1]; });
  const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < poly.length; i++) {
    const A = poly[i], B = poly[(i + 1) % poly.length], dx = B[0] - A[0], dr = B[1] - A[1], l = Math.hypot(dx, dr);
    if (l < 1e-9 || (A[1] < 1e-9 && B[1] < 1e-9)) continue;
    const nx = sg * dr / l, nr = -sg * dx / l, N = a => [nx, nr * Math.cos(a), nr * Math.sin(a)];
    for (let k = 0; k < seg; k++) {
      const u = a0 + (a1 - a0) * k / seg, v = a0 + (a1 - a0) * (k + 1) / seg, nu = N(u), nv = N(v);
      if (B[1] < 1e-9) s.tri(pol(...A, u), pol(...A, v), pol(...B, u), nu, nv, nu);
      else if (A[1] < 1e-9) s.tri(pol(...A, u), pol(...B, u), pol(...B, v), nu, nu, nv);
      else s.quad(pol(...A, u), pol(...B, u), pol(...B, v), pol(...A, v), nu, nu, nv, nv);
    }
  }
  if (!full) {
    const tri = T.ShapeUtils.triangulateShape(poly.map(q => new T.Vector2(q[0], q[1])), []);
    for (const [a, sgn] of [[a0, -1], [a1, 1]]) {
      const n = [0, -Math.sin(a) * sgn, Math.cos(a) * sgn];
      for (const t of tri) s.tri(pol(...poly[t[0]], a), pol(...poly[t[1]], a), pol(...poly[t[2]], a), n, n, n);
    }
  }
  return s.geo();
}

const AXIAL = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0));  // shape (y, z), depth x
const RADIAL = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)); // shape (tangent, x), depth y

/** Prism along the shaft from x0 to x1 (mm); pts are [[y, z], ...] in mm; holes likewise. */
function prism(pts, x0, x1, holes) {
  const sh = new T.Shape(pts.map(q => new T.Vector2(q[0] * U, q[1] * U)));
  for (const h of holes || []) sh.holes.push(new T.Path(h.map(q => new T.Vector2(q[0] * U, q[1] * U))));
  const g = new T.ExtrudeGeometry(sh, { depth: (x1 - x0) * U, bevelEnabled: false, curveSegments: 1 });
  g.applyMatrix4(AXIAL); g.translate(x0 * U, 0, 0);
  return g;
}
const arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r * Math.cos(a), r * Math.sin(a)]; });

/** Closed round tube through points (mm). */
function tube(points, r, sides = 7) {
  const s = new Soup(), P = points.map(q => new T.Vector3(...q).multiplyScalar(U)), rings = [];
  let side = null;
  P.forEach((p, i) => {
    const t = new T.Vector3().subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]).normalize();
    if (!side) side = Math.abs(t.x) < 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
    side = side.clone().addScaledVector(t, -side.dot(t)).normalize();
    const up = new T.Vector3().crossVectors(t, side);
    rings.push({ p, t, v: Array.from({ length: sides }, (_, k) => { const a = k / sides * TAU; return side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)); }) });
  });
  const at = (R, k) => R.p.clone().addScaledVector(R.v[k], r * U).toArray();
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) {
    const A = rings[i], B = rings[i + 1], m = (k + 1) % sides;
    s.quad(at(A, k), at(B, k), at(B, m), at(A, m), A.v[k].toArray(), B.v[k].toArray(), B.v[m].toArray(), A.v[m].toArray());
  }
  for (const [R, sg] of [[rings[0], -1], [rings[rings.length - 1], 1]]) {
    const n = R.t.clone().multiplyScalar(sg).toArray();
    for (let k = 0; k < sides; k++) s.tri(R.p.toArray(), at(R, k), at(R, (k + 1) % sides), n, n, n);
  }
  return s.geo();
}
const box = (x0, x1, y0, y1, z0, z1) => { const g = new T.BoxGeometry((x1 - x0) * U, (y1 - y0) * U, (z1 - z0) * U); g.translate((x0 + x1) / 2 * U, (y0 + y1) / 2 * U, (z0 + z1) / 2 * U); return g; };

/* ═══ SLICER ═══ */
/** Cuts solids with one plane and closes the cut faces (stencil method). */
class Slicer {
  constructor(scene) {
    this.scene = scene; this.plane = new T.Plane(new T.Vector3(1, 0, 0), 0); this.on = false; this.groups = []; this.capGeo = new T.PlaneGeometry(14, 14);
  }
  /** One cap colour group; order fixes which face is painted last where two faces share a plane. */
  group(key, order) {
    const g = { key, meshes: [], sten: [], order, on: true };
    const P = PART[key];
    g.cap = new T.Mesh(this.capGeo, new T.MeshStandardMaterial({ color: P.color, metalness: 0, roughness: 0.85, side: T.DoubleSide, stencilWrite: true, stencilRef: 0,
      stencilFunc: T.NotEqualStencilFunc, stencilFail: T.ReplaceStencilOp, stencilZFail: T.ReplaceStencilOp, stencilZPass: T.ReplaceStencilOp }));
    g.cap.renderOrder = order + 0.5; g.cap.visible = false; g.cap.onAfterRender = r => r.clearStencil(); g.cap.receiveShadow = false; g.cap.raycast = () => {};
    this.scene.add(g.cap); this.groups.push(g);
    const st = (side, op) => new T.MeshBasicMaterial({ depthWrite: false, depthTest: false, colorWrite: false, stencilWrite: true, stencilFunc: T.AlwaysStencilFunc, side, stencilFail: op, stencilZFail: op, stencilZPass: op });
    g.back = st(T.BackSide, T.IncrementWrapStencilOp); g.front = st(T.FrontSide, T.DecrementWrapStencilOp);
    return g;
  }
  add(g, mesh) {
    g.meshes.push(mesh);
    for (const m of [g.back, g.front]) {
      let s;
      if (mesh.isInstancedMesh) { s = new T.InstancedMesh(mesh.geometry, m, mesh.count); s.instanceMatrix = mesh.instanceMatrix; s.frustumCulled = false; }
      else s = new T.Mesh(mesh.geometry, m);
      s.position.copy(mesh.position); s.quaternion.copy(mesh.quaternion); s.scale.copy(mesh.scale);
      s.renderOrder = g.order; s.visible = false; s.raycast = () => {};
      mesh.parent.add(s); g.sten.push(s); (mesh.userData.sten = mesh.userData.sten || []).push(s);
    }
  }
  /** Extent of a part along the shaft and front to back, in the assembled motor. Turning the rotor does not change the first; only the stator uses the second. */
  span(m) {
    m.updateWorldMatrix(true, false); const g = m.geometry, b = new T.Box3(), M = new T.Matrix4(); if (!g.boundingBox) g.computeBoundingBox();
    if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); b.union(g.boundingBox.clone().applyMatrix4(M.premultiply(m.matrixWorld))); } else b.copy(g.boundingBox).applyMatrix4(m.matrixWorld);
    return { across: [b.min.x, b.max.x], along: [b.min.z, b.max.z] };
  }
  /** Call once, with the motor assembled. Only parts the plane passes through need their cut face worked out. */
  measure() { for (const g of this.groups) g.span = g.meshes.map(m => this.span(m)); }
  /** mode: '' | 'across' (cut at x, drive end removed) | 'along' (near half of the stator removed at z). */
  set(mode, at, rotorKeys, together) {
    this.mode = mode; this.on = !!mode;
    if (mode === 'across') this.plane.set(new T.Vector3(1, 0, 0), -at * U);
    if (mode === 'along') this.plane.set(new T.Vector3(0, 0, -1), at * U);
    for (const g of this.groups) {
      const cut = this.on && !(mode === 'along' && rotorKeys.has(g.key)), cp = cut ? [this.plane] : null;
      for (const m of g.meshes) if (m.material.clippingPlanes !== cp) { const had = !!m.material.clippingPlanes; m.material.clippingPlanes = cp; m.material.clipShadows = false; if (had !== !!cp) m.material.needsUpdate = true; }
      for (const m of [g.back, g.front]) { const had = !!m.clippingPlanes; m.clippingPlanes = cp; if (had !== !!cp) m.needsUpdate = true; }
      let any = false; const E = 0.002;
      g.sten.forEach((s, i) => { const q = cut && g.span && g.span[i >> 1][mode], hit = cut && (!together || !q || q[0] - E < at * U && q[1] + E > at * U); s.visible = hit && g.on && !s.userData.off; any = any || s.visible; });
      g.cap.visible = any;
      if (cut) {
        const p = this.plane.normal.clone().multiplyScalar(-this.plane.constant);
        g.cap.position.copy(p); g.cap.lookAt(p.clone().sub(this.plane.normal));
      }
    }
  }
}

/* ═══ BUILD ═══ */
/** The motor drawn from one geometry record of data.js. */
class Motor {
  constructor(scene, geo) {
    this.scene = scene; this.d = geo; this.root = new T.Group(); scene.add(this.root);
    this.slicer = new Slicer(scene); this.mats = {}; this.theta = 0; this.focus = null; this.dim = {}; this.pick = [];
    this.g = {}; for (const k of ['frame', 'rotor', 'shieldD', 'shieldC', 'brushes']) { this.g[k] = new T.Group(); this.root.add(this.g[k]); }
    const order = ['frame', 'foot', 'bolt', 'pole', 'coil', 'shield', 'shaft', 'fan', 'bearing', 'mica', 'comm', 'core', 'slot', 'wind', 'holder', 'brush'];
    this.sg = {}; order.forEach((k, i) => { this.sg[k] = this.slicer.group(k, i + 1); });
    this.build(); this.overlays(); this.slicer.measure(); this.showPacks(false);   // one solid core until the packs are fanned apart
  }
  static rotorKeys = new Set(['shaft', 'fan', 'mica', 'comm', 'core', 'slot', 'wind', 'brush', 'holder', 'bearing']);
  mat(key) {
    if (!this.mats[key]) { const P = PART[key]; this.mats[key] = new T.MeshStandardMaterial({ color: P.color, metalness: P.metal, roughness: P.rough, envMapIntensity: 1 }); this.dim[key] = 0; }
    return this.mats[key];
  }
  /** Add one solid (or count instances with matrices) of a part to a group. */
  solid(key, parent, geo, opt = {}) {
    const mat = opt.mat || this.mat(key);
    let m;
    if (opt.at) { m = new T.InstancedMesh(geo, mat, opt.at.length); opt.at.forEach((M, i) => m.setMatrixAt(i, M)); m.frustumCulled = false; }
    else m = new T.Mesh(geo, mat);
    m.castShadow = opt.shadow !== false; m.receiveShadow = true; m.renderOrder = 50; m.userData.part = key;
    parent.add(m); this.slicer.add(this.sg[key], m); this.pick.push(m);
    return m;
  }
  stripes(period, dark) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 4, 64); x.fillStyle = dark; x.fillRect(0, 0, 4, 16);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.repeat.set(1, 1 / (period * U)); t.anisotropy = 8;
    return t;
  }
  build() {
    const d = this.d, G = this.g, rotX = a => new T.Matrix4().makeRotationX(a), K = d.k, Q = DRAW3D;
    const Ro = d.Ro, Rfi = d.Rfi, Ra = d.Ra, Rs = d.Rs, L2 = d.L / 2, Lf2 = d.Lfr / 2, r1 = Ra + d.g, r2 = r1 + d.shoe;
    const ow = d.overhang, cx0 = L2 + ow + d.commGap, cx1 = cx0 + d.Lcomm, bx = d.span_b / 2;
    this.R = { Ro, Rfi, Ra, Rs, L2, Lf2, r1, r2, cx0, cx1, bx, xm: (cx0 + cx1) / 2, r9: d.Dcomm / 2 + d.brushH };
    const ch = Q.chamfer * K;
    /* frame, feet, pole bolts */
    this.solid('frame', G.frame, revolve([[-Lf2, Rfi], [Lf2, Rfi], [Lf2, Ro - ch], [Lf2 - ch, Ro], [-Lf2 + ch, Ro], [-Lf2, Ro - ch]], 0, TAU, 128));
    const F = d.feet, fh = F.h;
    for (const sz of [-1, 1]) {
      const z = sz * F.z, w = F.halfW, [A0, A1] = F.arms, pa = (q, s) => [-q.r * Math.cos(q.a), s * q.r * Math.sin(q.a)];
      this.solid('foot', G.frame, box(-Lf2 + 4 * K, Lf2 - 4 * K, -fh, -fh + F.plate, z - w, z + w));
      this.solid('foot', G.frame, prism([[-fh + F.plate - 1 * K, z - sz * 12 * K], [-fh + F.plate - 1 * K, z + sz * 2 * K], pa(A0, sz), pa(A1, sz)], -Lf2 + 8 * K, Lf2 - 8 * K));
    }
    const B = d.bolts, hex = Array.from({ length: 6 }, (_, i) => [B.headR * Math.cos(i * TAU / 6), B.headR * Math.sin(i * TAU / 6)]);
    const hx = new T.ExtrudeGeometry(new T.Shape(hex.map(q => new T.Vector2(q[0] * U, q[1] * U))), { depth: B.headH * U, bevelEnabled: false }); hx.applyMatrix4(RADIAL);
    const bolts = []; for (let p = 0; p < d.P; p++) for (const x of B.xs) bolts.push(rotX(p * TAU / d.P).multiply(new T.Matrix4().makeTranslation(x * U, (Ro - 0.4 * K) * U, 0)));
    this.boltAt = bolts;
    this.solid('bolt', G.frame, hx, { at: bolts });
    /* poles and field coils */
    const half = d.psi * Math.PI / d.P, ab = Math.asin(d.wp / 2 / r2), at = Math.asin(d.wp / 2 / Rfi);
    const profile = [...arc(r1, half, -half, 24), ...arc(r2, -half, -ab, 8), ...arc(Rfi, -at, at, 8), ...arc(r2, ab, half, 8)];
    const poleGeo = prism(profile, -L2, L2), poleMat = this.mat('pole'); poleMat.map = this.stripes(3, '#c9d6c9');
    const b = Q.coilBevel, hw = d.wp / 2, df = d.df, rr = (w, l, r, cw) => {
      const q = [], C = [[w - r, l - r, 0], [-w + r, l - r, 1], [-w + r, -l + r, 2], [w - r, -l + r, 3]];
      for (const [cx, cy, k] of C) for (let i = 0; i <= 6; i++) { const a = (k + i / 6) * Math.PI / 2; q.push(new T.Vector2((cx + r * Math.cos(a)) * U, (cy + r * Math.sin(a)) * U)); }
      return cw ? q.reverse() : q;
    };
    const cs = new T.Shape(rr(hw + df, L2 + df, df + 1)); cs.holes.push(new T.Path(rr(hw, L2, 0.6, true)));
    const coilGeo = new T.ExtrudeGeometry(cs, { depth: (d.hf - 2 * b) * U, bevelEnabled: true, bevelThickness: b * U, bevelSize: b * U, bevelOffset: -b * U, bevelSegments: 2 });
    coilGeo.applyMatrix4(RADIAL); coilGeo.translate(0, (r2 + b) * U, 0);
    this.mat('coil').map = this.stripes(1.9, '#8a3a08');
    this.poles = [];
    for (let p = 0; p < d.P; p++) {
      const arm = new T.Group(), pg = new T.Group(), cg = new T.Group(); arm.rotation.x = p * TAU / d.P; arm.add(pg, cg); G.frame.add(arm);
      this.solid('pole', pg, poleGeo); this.solid('coil', cg, coilGeo); this.poles.push({ arm, pg, cg });
    }
    /* air gap marker (shown only when asked) */
    const gm = new T.MeshStandardMaterial({ color: PART.gap.color, emissive: 0xff9d00, emissiveIntensity: 0.4, roughness: 0.6, side: T.DoubleSide });
    this.gap = new T.Group(); G.frame.add(this.gap); this.gap.visible = false;
    for (let p = 0; p < d.P; p++) { const m = new T.Mesh(prism([...arc(r1, -half, half, 24), ...arc(Ra, half, -half, 24)], -L2 - Q.gapMarker, L2 + Q.gapMarker), gm); m.rotation.x = p * TAU / d.P; m.renderOrder = 51; m.raycast = () => {}; this.gap.add(m); }
    this.gapMat = gm;
    /* armature core: teeth and core back; a part with no material is left out (d.missing says why) */
    const S = d.S, sa = TAU / S, pr = [];
    if (!d.noTooth) {
      const hs = Math.asin(d.ws / 2 / Ra);
      for (let k = 0; k < S; k++) {
        const a = k * sa, c = Math.cos(a), s = Math.sin(a), rot = (y, z) => [y * c - z * s, y * s + z * c], yo = Math.sqrt(Ra * Ra - d.ws * d.ws / 4);
        pr.push(rot(yo, -d.ws / 2), rot(Rs, -d.ws / 2), rot(Rs, d.ws / 2), rot(yo, d.ws / 2));
        for (let i = 1; i < 4; i++) pr.push([Ra * Math.cos(a + hs + (sa - 2 * hs) * i / 4), Ra * Math.sin(a + hs + (sa - 2 * hs) * i / 4)]);
      }
    } else pr.push(...arc(Rs, 0, TAU, 96).slice(0, -1));
    this.core = this.block = null;
    if (!d.noCore) {
      const n = d.plates, t = d.L / n, holes = [arc(d.bore / 2, TAU, 0, 40).slice(0, -1)], plate = prism(pr, 0, t, holes);
      this.mat('core').map = this.stripes(2, '#7f93a8');
      this.plates = Array.from({ length: n }, (_, i) => new T.Matrix4().makeTranslation((-L2 + i * t) * U, 0, 0));
      this.core = this.solid('core', G.rotor, plate, { at: this.plates });          // the packs, shown only while they are fanned apart
      this.block = this.solid('core', G.rotor, prism(pr, -L2, L2, holes));
    }
    /* slot liners and every conductor, where motorSizes put it */
    const sl = []; for (let k = 0; k < S; k++) sl.push(rotX(k * sa));
    this.solid('slot', G.rotor, box(-L2 - Q.slotEnd * K, L2 + Q.slotEnd * K, Rs + Q.slotBottom, Math.sqrt(Ra * Ra - d.ws * d.ws / 4) - Math.min(Q.slotTop, d.ds * 0.05), -d.ws / 2 + Q.slotWall, d.ws / 2 - Q.slotWall), { at: sl });
    const W = d.slot.wires, sides = S * W.length > MANY_WIRES ? WIRE_SIDES_MANY : WIRE_SIDES;
    const cyl = new T.CylinderGeometry(d.wire / 2 * U, d.wire / 2 * U, (d.L + Q.condExtra * K) * U, sides); cyl.rotateZ(Math.PI / 2);
    this.cond = []; const cm = [];
    for (let k = 0; k < S; k++) for (const q of W) { cm.push(rotX(k * sa).multiply(new T.Matrix4().makeTranslation(0, q.r * U, q.z * U))); this.cond.push({ k, layer: q.layer, u: q.side }); }
    const wm = this.mat('wind'); this.condMat = wm.clone(); this.mats.cond = this.condMat; this.condMat.color.set(0xffffff);
    this.wires = cm.length ? this.solid('wind', G.rotor, cyl, { at: cm, mat: this.condMat, shadow: false }) : null;   // the slot liners already cast this shadow
    if (this.wires) for (let i = 0; i < cm.length; i++) this.wires.setColorAt(i, new T.Color(PART.wind.color));
    /* end windings: one tube per coil at each end; a single layer goes and returns at one radius */
    const coilAt = []; this.coils = [];
    for (const c of d.coilList) { coilAt.push(rotX(c.k * sa + d.sideAngle(c.j))); this.coils.push({ k: c.k, u: c.j }); }
    const rT = d.rTop, rB = d.rBot, spanA = d.span * sa;
    this.endPath = (sg, r = 0) => {
      const q = [], X = x => sg * (L2 + x), put = (x, rad, a) => q.push([X(x), (rad + r) * Math.cos(a), (rad + r) * Math.sin(a)]);
      put(0.5 * K, rT, 0); put(3 * K, rT, 0);
      for (let i = 0; i <= 8; i++) { const f = i / 8; put(4 * K + (ow - 6 * K) * f, rT + Q.endRise * K, spanA * (0.03 + 0.45 * f)); }
      put(ow - 0.8 * K, (rT + rB) / 2, spanA / 2);
      for (let i = 0; i <= 8; i++) { const f = 1 - i / 8; put(4 * K + (ow - 6 * K) * f, rB - Q.endDip * K, spanA * (0.97 - 0.45 * f)); }
      put(3 * K, rB, spanA); put(0.5 * K, rB, spanA); return q;
    };
    this.ends = [-1, 1].map(sg => this.solid('wind', G.rotor, tube(this.endPath(sg), Math.min(Q.endTube * K, d.wire * 0.9 + 0.5), coilAt.length > MANY_COILS ? END_SIDES_MANY : END_SIDES), { at: coilAt }));
    /* commutator: C bars, mica, hub on the shaft; one lead to each bar. No copper above the hub bore → no bars */
    this.solid('mica', G.rotor, revolve([[cx0 + Q.micaInset, d.hubR], [cx1 - Q.micaInset, d.hubR], [cx1 - Q.micaInset, Math.max(d.hubR + 1, d.Dcomm / 2 - 0.7)], [cx0 + Q.micaInset, Math.max(d.hubR + 1, d.Dcomm / 2 - 0.7)]], 0, TAU, 96));
    this.barAngle = d.barAngle; this.bars = null;
    if (!d.noComm && d.barA) {
      const barA = d.barA, bar = revolve([[cx0, d.commBore / 2], [cx1, d.commBore / 2], [cx1, d.Dcomm / 2 - Q.barEdge], [cx1 - Q.barEdge, d.Dcomm / 2], [cx0, d.Dcomm / 2]], -barA * Q.barGap, barA * Q.barGap, 2);
      const at = Array.from({ length: d.C }, (_, b) => rotX(d.barAngle(b)));
      this.bars = this.solid('comm', G.rotor, bar, { at });
      const lead = tube([[L2 + 1 * K, Rs + 1.2, 0], [L2 + 10 * K, Rs + 0.6, 0], [cx0 - 3 * K, d.Dcomm / 2 - 1, 0], [cx0 + 2 * K, d.Dcomm / 2 - 1.4, 0]], Q.leadTube, 6);
      this.solid('wind', G.rotor, lead, { at });
    }
    /* shaft (its seat fills the core bore), key, fan */
    const Bg = d.bearing, Rj = Bg.Rj, rm = d.dshaft / 2, sf = bx - d.bearW / 2, X = d.Lshaft / 2, seat = d.seat;
    this.solid('shaft', G.rotor, revolve([[-X, 0], [X, 0], [X, Rj - 1.5], [X - 1.5, Rj], [sf, Rj], [sf, rm], [L2, rm], [L2, seat], [-L2, seat], [-L2, rm], [-sf, rm], [-sf, Rj], [-X + 1.5, Rj], [-X, Rj - 1.5]], 0, TAU, 64));
    const Ky = d.key;
    this.solid('shaft', G.rotor, box(-X + Ky.x0, -X + Ky.x0 + Ky.len, Ky.rIn, Ky.rOut, -Ky.halfW, Ky.halfW), { mat: new T.MeshStandardMaterial({ color: 0x20262c, metalness: 0.6, roughness: 0.4 }) });
    const Fn = d.fan, fx1 = -Fn.x1, fx0 = -Fn.x0, blades = Array.from({ length: Fn.blades }, (_, i) => rotX(i * TAU / Fn.blades));
    this.solid('fan', G.rotor, revolve([[fx0, Fn.hubIn], [fx1, Fn.hubIn], [fx1, Fn.hubOut], [fx0, Fn.hubOut]], 0, TAU, 48));
    this.solid('fan', G.rotor, box(fx0, fx1, Fn.hubOut - 2 * K, Fn.r, -1.6 * K, 1.6 * K), { at: blades });
    this.solid('fan', G.rotor, revolve([[fx1 - 2 * K, Fn.hubOut - 2 * K], [fx1, Fn.hubOut - 2 * K], [fx1, Fn.r], [fx1 - 2 * K, Fn.r]], 0, TAU, 64));
    /* bearings: outside diameter 2 × bore, balls inside the rings */
    const wB = d.bearW / 2, oR = Bg.oR, bm = Bg.pitchR, Sh = d.shield, [hx1, hwall, hfl, hstep] = Sh.housing, [ax0, ax1, ax2, ax3, ax4] = Sh.armX, [aR0, aR1, aR2, aR3] = Sh.armR;
    for (const [side, grp] of [[-1, 'shieldD'], [1, 'shieldC']]) {
      const c = side * bx;
      this.solid('bearing', G[grp], revolve([[c - wB, Rj], [c + wB, Rj], [c + wB, Rj + Bg.ring], [c - wB, Rj + Bg.ring]], 0, TAU, 64));
      this.solid('bearing', G[grp], revolve([[c - wB, oR - Bg.ring], [c + wB, oR - Bg.ring], [c + wB, oR], [c - wB, oR]], 0, TAU, 64));
      const ball = new T.SphereGeometry(Bg.ball * U, 14, 10);
      this.solid('bearing', G[grp], ball, { at: Array.from({ length: Bg.n }, (_, i) => new T.Matrix4().makeTranslation(...pol(c, bm, i * TAU / Bg.n))), mat: new T.MeshStandardMaterial({ color: 0xe8ecf4, metalness: 0.9, roughness: 0.15 }) });
      /* end shield: flange ring, six arms, bearing housing */
      const m = q => q.map(([x, r]) => [side * x, r]);
      this.solid('shield', G[grp], revolve(m([[Lf2, Rfi - Sh.inR], [Lf2 + Sh.flange, Rfi - Sh.step], [Lf2 + Sh.flange, Ro - Sh.step], [Lf2 + Sh.lip, Ro - Sh.rim], [Lf2, Ro - Sh.rim]]), 0, TAU, 96));
      for (let i = 0; i < Sh.arms; i++) this.solid('shield', G[grp], revolve(m([[Lf2 + ax0, Rfi - Sh.step], [bx - ax1, aR0], [bx - ax2, aR1], [bx - ax2, oR + 4 * K], [bx + ax3, oR + 4 * K], [bx + ax3, aR2], [bx - ax2, aR3], [Lf2 + ax4, Ro - 9 * K], [Lf2 + ax0, Ro - Sh.step]]), (i + 0.5) * TAU / Sh.arms - 13 * DEG, (i + 0.5) * TAU / Sh.arms + 13 * DEG, 8));
      this.solid('shield', G[grp], revolve(m([[bx - hx1, oR], [bx + hx1, oR], [bx + hx1, oR + hwall], [bx + hstep, oR + hfl], [bx - hx1, oR + hfl]]), 0, TAU, 64));
    }
    /* brushes, holders and the ring that carries them */
    this.arms = []; const r9 = this.R.r9;
    for (let p = 0; p < d.arms; p++) {
      const g = new T.Group(); g.rotation.x = (p + 0.5) * TAU / d.arms; G.brushes.add(g); this.arms.push(g);
      const xm = this.R.xm, r0 = d.Dcomm / 2, w = d.wb / 2, tb = d.tb / 2, hwl = Q.holderWall * K, lift = Q.holderLift * K;
      this.solid('brush', g, box(xm - w, xm + w, r0 + 0.1, r9, -tb, tb));
      for (const s of [-1, 1]) { this.solid('holder', g, box(xm - w - hwl, xm + w + hwl, r0 + lift, r9 + lift, s > 0 ? tb + 0.2 : -tb - hwl - 0.2, s > 0 ? tb + hwl + 0.2 : -tb - 0.2)); }
      this.solid('holder', g, tube([[xm + w + 1, r9 - 2 * K, 0], [cx1 + 9 * K, r9 - 2 * K, 0]], Q.holderTube * K, 12));
    }
    const [rx0, rx1] = Q.ringX.map(x => x * K);
    this.ring = this.solid('holder', G.brushes, revolve([[cx1 + rx0, r9 - Q.ringIn * K], [cx1 + rx1, r9 - Q.ringIn * K], [cx1 + rx1, r9 + Q.ringOut * K], [cx1 + rx0, r9 + Q.ringOut * K]], 0, TAU, 72));
  }

  /* ═══ OVERLAYS ═══ */
  overlays() {
    const d = this.d, R = this.R, K = d.k, Q = DRAW3D;
    this.over = new T.Group(); this.root.add(this.over);
    /* flux: closed loops N pole, gap, tooth, core, tooth, S pole, frame (motorSizes aims them by pole pitch and shoe width) */
    this.fluxMat = new T.MeshBasicMaterial({ color: INK.flux, toneMapped: false }); this.flux = new T.Group(); this.over.add(this.flux); this.loops = [];
    for (const L of d.flux) {
      const c = new T.CatmullRomCurve3(L.pts.map(([r, a]) => new T.Vector3(...pol(0, r, a))), true, 'centripetal', 0.5); this.loops.push(c);
      const m = new T.Mesh(new T.TubeGeometry(c, 160, (d.fluxR || Q.fluxTube) * K * U, 6, true), this.fluxMat); m.renderOrder = 60; m.raycast = () => {}; this.flux.add(m);
    }
    const cone = new T.ConeGeometry(Q.fluxHead[0] * K * U, Q.fluxHead[1] * K * U, 10); this.perLoop = 9;
    this.fluxHeads = new T.InstancedMesh(cone, this.fluxMat, Math.max(1, this.loops.length * this.perLoop)); this.fluxHeads.frustumCulled = false; this.fluxHeads.renderOrder = 61; this.fluxHeads.raycast = () => {}; this.flux.add(this.fluxHeads);
    /* current symbols on the cut face: dot toward the drive end, cross away */
    const sym = (draw, col) => {
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      x.beginPath(); x.arc(32, 32, 28, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 7; x.strokeStyle = col; x.stroke(); x.fillStyle = col; draw(x);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
      return new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: T.DoubleSide });
    };
    const hexs = c => '#' + c.toString(16).padStart(6, '0');
    const dot = sym(x => { x.beginPath(); x.arc(32, 32, 12, 0, TAU); x.fill(); }, hexs(INK.red)), cross = sym(x => { x.lineWidth = 9; x.beginPath(); x.moveTo(18, 18); x.lineTo(46, 46); x.moveTo(46, 18); x.lineTo(18, 46); x.stroke(); }, hexs(INK.blue));
    const disc = new T.PlaneGeometry(1, 1); disc.rotateY(-Math.PI / 2); this.nSym = d.S * d.NL;
    this.sym = [dot, cross].map(m => { const q = new T.InstancedMesh(disc, m, this.nSym + d.P * 2); q.frustumCulled = false; q.renderOrder = 62; q.raycast = () => {}; this.over.add(q); return q; });
    /* force arrows on the rotor, one per slot, tangential */
    this.forceMat = new T.MeshBasicMaterial({ color: INK.force, toneMapped: false });
    const [a0, a1, a2, a3] = Q.arrow, Ar = [[0, -a1], [a0, -a1], [a0, -a2], [a3, 0], [a0, a2], [a0, a1], [0, a1]].map(([p, q]) => [p * K, q * K]);
    const sh = new T.Shape(Ar.map(q => new T.Vector2(q[1] * U, q[0] * U))), ag = new T.ExtrudeGeometry(sh, { depth: 2 * K * U, bevelEnabled: false }); ag.applyMatrix4(AXIAL); // tip along +z, flat in the section plane
    this.force = new T.InstancedMesh(ag, this.forceMat, d.S); this.force.frustumCulled = false; this.force.renderOrder = 63; this.force.raycast = () => {}; this.over.add(this.force);
    /* one marked coil: its T_c turns, top side, end turns, bottom side, leads to its two bars (commutator pitch y_c apart) */
    this.hero = new T.Group(); this.g.rotor.add(this.hero); this.hero.visible = false; this.heroBars = null;
    const m = c => new T.MeshBasicMaterial({ color: c, toneMapped: false }); this.heroMat = [m(INK.red), m(INK.blue), m(INK.amber)]; this.heroGhost = this.heroMat.map(q => { const g = q.clone(); g.transparent = true; g.opacity = 0.5; g.depthTest = false; g.depthWrite = false; return g; }); // the hidden side of the coil shows through
    this.show = { flux: 0, cur: 0, force: 0, hero: 0, gap: 0 };
    if (!d.closes || !d.heroBars || !this.bars) return;                                 // a winding that does not close has no marked coil
    const add = (pts, r, k) => { const q = new T.Mesh(tube(pts, r, 8), this.heroMat[k]); q.renderOrder = 55; q.raycast = () => {}; this.hero.add(q); const g = new T.Mesh(q.geometry, this.heroGhost[k]); g.renderOrder = 70; g.raycast = () => {}; this.hero.add(g); };
    const P3 = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)], L2 = R.L2, sp = d.span * TAU / d.S, a0s = d.sideAngle(d.heroSide);
    const top = d.slot.wires.filter(q => q.layer === 0 && q.side === d.heroSide), bot = d.slot.wires.filter(q => q.layer === (d.NL === 1 ? 0 : 1) && q.side === d.heroSide);
    const tr = Math.min(Q.heroTube, d.wire * 0.55 + 0.3) * 1, er = Math.min(Q.heroEnd, d.wire * 0.55 + 0.3);
    this.heroTurns = Math.min(top.length, bot.length);
    for (let i = 0; i < this.heroTurns; i++) {                                           // one loop per turn, through its own wires
      const wt = top[i], wb = bot[i], at = a0s + Math.atan2(wt.z, wt.r) - d.sideAngle(d.heroSide), ab = sp + a0s + Math.atan2(wb.z, wb.r) - d.sideAngle(d.heroSide);
      add([P3(-L2 - 2 * K, wt.r, at), P3(L2 + 2 * K, wt.r, at)], tr, 0); add([P3(-L2 - 2 * K, wb.r, ab), P3(L2 + 2 * K, wb.r, ab)], tr, 1);
      const off = (wt.r - d.rTop + wb.r - d.rBot) / 2, ca = Math.cos(a0s), sa0 = Math.sin(a0s);
      for (const sg of [-1, 1]) { const q = this.endPath(sg, off).map(([x, y, z]) => [x, y * ca - z * sa0, y * sa0 + z * ca]), h = q.length >> 1; add(q.slice(0, h + 1), er, 0); add(q.slice(h), er, 1); } // colour follows the direction along the shaft, so it changes at the apex
    }
    this.heroBars = d.heroBars.map(b => d.barAngle(b));
    const hb0 = this.heroBars[0], hb1 = this.heroBars[1], lr = d.leadR, sweep = (((hb1 - sp) % TAU) + 3 * Math.PI) % TAU - Math.PI;   // the shorter way round to the far bar
    add([P3(L2 + 2 * K, R.Rs + 2, a0s), P3(R.cx0 - 3 * K, d.Dcomm / 2 + 0.4, hb0), P3(R.cx0 + 6 * K, d.Dcomm / 2 + 0.6, hb0)], Q.heroLead, 0);
    const lead2 = []; for (let i = 0; i <= 14; i++) { const f = i / 14; lead2.push(P3(L2 + 6 * K + (R.cx0 - L2 - 6 * K) * f, d.lap ? lr + 6 * K * Math.sin(Math.PI * f) : lr, sp + a0s + sweep * f)); } lead2.push(P3(R.cx0 + 6 * K, d.Dcomm / 2 + 0.6, hb1)); add(lead2, Q.heroLead, 1);
    const ha = Math.min(Q.heroBarHalf * DEG, d.barA * Q.barGap);
    this.heroBarMesh = this.heroBars.map((a, j) => { const q = new T.Mesh(revolve([[R.cx0, d.commBore / 2], [R.cx1 + 0.4, d.commBore / 2], [R.cx1 + 0.4, d.Dcomm / 2 + 0.25], [R.cx0, d.Dcomm / 2 + 0.25]], a - ha, a + ha, 2), this.heroMat[j]); q.renderOrder = 55; q.raycast = () => {}; this.hero.add(q); return q; });
  }

  /** Current (per unit, + toward the drive end) in the top side of the coil whose bar sits at space angle a (rad). */
  coilCurrent(a) {
    const z = this.d.tb / (this.d.Dcomm / 2), q = TAU / this.d.P;                 // rotation while the brush shorts a coil; pole pitch
    const e = ((a + q / 2) % (2 * q) + 2 * q) % (2 * q);                          // 0..q: north pole zone; q..2q: south pole zone
    const near = e < q / 2 ? e : e < 1.5 * q ? e - q : e - 2 * q;                 // distance from the nearest brush axis
    const sg = e < q ? 1 : -1;
    if (Math.abs(near) < z / 2) { const rising = Math.abs(e - q) > q / 2; return (rising ? 1 : -1) * near / (z / 2); }
    return sg;
  }
  /** Flux density over the pole pitch, per unit of the value under the pole: 1 under a shoe, 0 between shoes (the tool's model). Sign + for a north pole. */
  gapField(a) {
    const q = TAU / this.d.P, p = Math.round(a / q), off = Math.abs(a - p * q), half = this.d.psi * q / 2;
    return off <= half ? (((p % 2) + 2) % 2 === 0 ? 1 : -1) : 0;
  }
  /** Bar angle (rad) of coil c (or, when the winding has no whole number of coils, of slot k0 side j): its current reverses when that bar passes a brush. */
  coilBar(c, k0, j) { const d = this.d; return d.barA ? d.barAngle(c) : k0 * TAU / d.S + d.sideAngle(j); }
  /** For each conductor: its coil and the sign of its current (+ go side, − return side), from motorSizes. */
  wireCoils() { return this.cond.map(q => Object.assign({ j: q.u }, this.d.coilOf(q.k, q.u, q.layer))); }
  /** Update colours, symbols and arrows for rotor angle theta and time t (s). */
  update(theta, t, faceX) {
    const d = this.d, R = this.R, sa = TAU / d.S, S = this.show, M = new T.Matrix4(), M2 = new T.Matrix4(), c = new T.Color(), Q = DRAW3D, K = d.k;
    this.theta = theta; this.g.rotor.rotation.x = theta;
    if (!this.wc) this.wc = this.wireCoils();
    const cur = w => this.coilCurrent(theta + this.coilBar(w.c, w.k0, w.j)), wireI = i => { const w = this.wc[i]; return w.sg * cur(w); };
    const slotI = (k, layer, j) => { const w = Object.assign({ j }, d.coilOf(k, j, layer)); return w.sg * cur(w); };
    const pm = this.paintMap && this.paintMap.wind, copper = pm ? new T.Color(pm) : new T.Color(PART.wind.color).lerp(this.ghost || c.set(0x888888), this.dim.wind || 0), colOf = i => Math.abs(i) < 0.999 ? INK.amber : i > 0 ? INK.red : INK.blue;
    const live = d.closes && !this.fieldOnly;                                         // no current colours for a winding that does not close
    if (this.wires && (S.cur > 0 || this.wasCur)) {
      for (let i = 0; i < this.cond.length; i++) { c.copy(copper); if (S.cur > 0 && live) c.lerp(new T.Color(colOf(wireI(i))), S.cur); this.wires.setColorAt(i, c); }
      this.wires.instanceColor.needsUpdate = true;
    } else if (this.wires && this.lastDim !== this.dim.wind + (pm || '')) { for (let i = 0; i < this.cond.length; i++) this.wires.setColorAt(i, copper); this.wires.instanceColor.needsUpdate = true; }
    this.wasCur = S.cur > 0; this.lastDim = this.dim.wind + (pm || '');
    /* symbols sit just in front of the cut face */
    const face = this.slicer.on && this.slicer.mode === 'across' && Math.abs(faceX) < R.L2, xf = faceX - Q.faceGap, z0 = new T.Matrix4().makeScale(0, 0, 0);
    this.sym.forEach(q => { q.visible = face && S.cur > 0.3; });
    if (face && S.cur > 0.3) {
      let j = 0; const put = (r, a, size, i) => { M.makeRotationX(a).multiply(M2.makeTranslation(xf * U, r * U, 0)); M.multiply(new T.Matrix4().makeRotationX(-a)); M.scale(new T.Vector3(size * U, size * U, size * U)); const on = Math.abs(i) > 0.35; this.sym[0].setMatrixAt(j, on && i > 0 ? M : z0); this.sym[1].setMatrixAt(j, on && i < 0 ? M : z0); j++; };
      const sz = Math.min(Q.symbol * K, d.ws * 1.2, d.ds / d.NL * 0.9);
      for (let k = 0; k < d.S; k++) for (let l = 0; l < d.NL; l++) put(l ? d.rBot : d.rTop, theta + k * sa, sz, live ? slotI(k, l, d.heroSide) : 0);
      for (let p = 0; p < d.P; p++) for (const s of [-1, 1]) { const y = R.r2 + d.hf / 2, z = s * (d.wp / 2 + d.df / 2); put(Math.hypot(y, z), p * TAU / d.P + Math.atan2(z, y), Math.min(Q.coilSymbol * K, d.df * 0.9), (s > 0) === (p % 2 === 0) ? 1 : -1); }
      this.sym.forEach(q => { q.instanceMatrix.needsUpdate = true; });
    }
    /* force on each slot: gap field × the slot's current, averaged over its u coil sides in each layer */
    this.force.visible = S.force > 0.02 && face && live;
    this.netForce = 0;
    for (let k = 0; k < d.S; k++) {
      let i = 0; for (let l = 0; l < d.NL; l++) for (let j = 0; j < d.u; j++) i += slotI(k, l, j);
      i /= d.NL * d.u; const a = theta + k * sa, f = this.gapField(a) * i; this.netForce += f;
      if (this.force.visible) { const s = Math.abs(f) * S.force; M.makeRotationX(a).multiply(M2.makeTranslation((xf - Q.forceFace * K) * U, (R.Ra - Q.forceIn * K) * U, 0)); M.scale(new T.Vector3(1, Math.max(s, 1e-4), Math.max(s, 1e-4) * Math.sign(f || 1))); this.force.setMatrixAt(k, M); }
    }
    if (this.force.visible) this.force.instanceMatrix.needsUpdate = true;
    /* flux arrows run round their loops */
    this.flux.visible = S.flux > 0.02 && this.loops.length > 0; this.flux.position.x = (this.slicer.mode === 'across' && face ? faceX - Q.fluxFace : 0) * U;
    if (this.flux.visible) {
      const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1).multiplyScalar(S.flux); let j = 0;
      for (const l of this.loops) for (let i = 0; i < this.perLoop; i++) { const f = ((i / this.perLoop + t * 0.035) % 1 + 1) % 1; q.setFromUnitVectors(up, l.getTangentAt(f)); this.fluxHeads.setMatrixAt(j++, M.compose(l.getPointAt(f), q, one)); }
      this.fluxHeads.instanceMatrix.needsUpdate = true;
    }
    this.hero.visible = S.hero > 0.02 && this.heroBars !== null;
    if (this.hero.visible) { const i = slotI(0, 0, d.heroSide); this.heroMat[0].color.set(colOf(i)); this.heroMat[1].color.set(colOf(-i)); this.heroGhost[0].color.copy(this.heroMat[0].color); this.heroGhost[1].color.copy(this.heroMat[1].color); this.heroI = i; }
    this.gap.visible = S.gap > 0.02; this.gapMat.emissiveIntensity = 0.4 + 0.25 * Math.sin(t * 3);
  }
  /** Exploded view, e = 0 assembled to 1 apart: shields slide off, the rotor slides out at the commutator end, then poles leave their coils. */
  explode(e) {
    const s = (a, b) => { const x = Math.min(1, Math.max(0, (e - a) / (b - a))); return x * x * (3 - 2 * x); };
    const K = this.d.k;                                                               // travel in scene units (100 mm) at 5 hp, × k
    this.g.shieldD.position.x = -s(0, 0.5) * 1.7 * K; this.g.shieldC.position.x = s(0, 0.6) * 5.4 * K; this.g.rotor.position.x = s(0.15, 0.85) * 3.75 * K;
    this.g.brushes.position.x = s(0.05, 0.75) * 4.75 * K; const lift = s(0, 0.25) * 0.3 * K; for (const a of this.arms) a.children.forEach(c => { c.position.y = lift; });
    this.ring.position.y = 0;
    for (const p of this.poles) { p.pg.position.y = -s(0.7, 1) * 0.42 * K; }
  }
  /** Laminations fan apart by f (0 to 1). */
  fanOut(f) {
    if (f === this.fanned || !this.core) return; this.fanned = f; this.showPacks(f > 0); const n = this.plates.length, M = new T.Matrix4();
    for (let i = 0; i < n; i++) { M.copy(this.plates[i]); M.elements[12] += (i - (n - 1) / 2) * f * 0.028 * this.d.k; this.core.setMatrixAt(i, M); }
    this.core.instanceMatrix.needsUpdate = true;
  }
  /** Fade every part that is not in the focus list toward the ghost colour; k is the step this frame. */
  setDim(focus, k, ghost) {
    this.ghost = ghost; let moving = false;
    for (const key in this.sg) {
      const goal = focus && !focus.includes(key) ? 0.5 : 0, cur = this.dim[key] || 0; if (Math.abs(goal - cur) < 1e-3 && !this.forceDim) continue;
      moving = true; const v = Math.abs(goal - cur) < 0.01 ? goal : cur + (goal - cur) * k; this.dim[key] = v;
      const m = this.mats[key]; if (m) m.color.set(PART[key].color).lerp(ghost, v);
      this.sg[key].cap.material.color.set(PART[key].color).lerp(ghost, v);
    }
    this.forceDim = false; return moving;
  }
  /** Heavy ink outline round the parts being designed: a back-facing shell pushed out along the normals. */
  outline(keys) {
    const mat = new T.MeshBasicMaterial({ color: INK.outline, side: T.BackSide });
    mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + (DRAW3D.outline * this.d.k * U).toFixed(4) + ';'); };
    for (const m of [...this.pick]) if (keys.includes(m.userData.part) && !(m.isInstancedMesh && m.count > 150)) { const q = m.isInstancedMesh ? new T.InstancedMesh(m.geometry, mat, m.count) : new T.Mesh(m.geometry, mat); if (m.isInstancedMesh) { q.instanceMatrix = m.instanceMatrix; q.frustumCulled = false; } q.renderOrder = 45; q.visible = m.visible; m.parent.add(q); (this.shells = this.shells || []).push(q); }
    this.shellMat = mat;
  }
  /** Colour parts by a quantity: map of part key → CSS colour ('teeth' colours the core beyond the slot-bottom radius), or null
   *  for the parts' own colours. Used for "Colour by flux density" and for the temperature colour. Cut faces follow. */
  paint(map) {
    const id = map ? JSON.stringify(map) : ''; if (id === this.painted) return false; this.painted = id; this.paintMap = map;
    for (const key in this.sg) {
      const c = map && map[key] ? new T.Color(map[key]) : new T.Color(PART[key].color).lerp(this.ghost || new T.Color(0xffffff), this.dim[key] || 0);
      if (this.mats[key]) this.mats[key].color.copy(c); this.sg[key].cap.material.color.copy(c);
    }
    const on = !!(map && map.teeth), tc = new T.Color(on ? map.teeth : 0xffffff);
    for (const m of [this.mats.core, this.sg.core.cap.material]) if (m) this.splitColour(m, on, tc);
    return true;
  }
  /** Teeth and core are one shape: give the part beyond the slot-bottom radius its own colour (shader, by radius from the shaft). */
  splitColour(m, on, c) {
    if (!m.userData.split) {
      const u = { uSplitOn: { value: 0 }, uSplitR: { value: this.d.Rs * U }, uSplitC: { value: new T.Color() } }; m.userData.split = u;
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = 'varying float vShaftR;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nwq = modelMatrix * wq; vShaftR = length(wq.yz);');
        sh.fragmentShader = 'varying float vShaftR; uniform float uSplitOn; uniform float uSplitR; uniform vec3 uSplitC;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (uSplitOn > 0.5 && vShaftR > uSplitR) diffuseColor.rgb = uSplitC;');
      };
      m.needsUpdate = true;
    }
    m.userData.split.uSplitOn.value = on ? 1 : 0; m.userData.split.uSplitC.value.copy(c);
  }
  /** Brush axes, dashed, in the plane of a cut across at x (mm), as the design tool's Running motor draws them:
   *  at (p + ½)·360°/P, from 1.2 × the core-bore radius to 0.98 × the frame-bore radius. */
  brushAxes(on, x) {
    if (!on) { if (this.axes) this.axes.visible = false; return; }
    const d = this.d;
    if (!this.axes) {
      const pts = [];
      for (let p = 0; p < d.arms; p++) { const a = (p + 0.5) * TAU / d.arms; pts.push(new T.Vector3(...pol(0, d.bore / 2 * BRUSH_AXIS.in, a)), new T.Vector3(...pol(0, d.Rfi * BRUSH_AXIS.out, a))); }
      const mat = new T.LineDashedMaterial({ color: PART.comm.color, dashSize: BRUSH_AXIS.dash * d.k * U, gapSize: BRUSH_AXIS.gap * d.k * U, depthTest: false, toneMapped: false });
      this.axes = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), mat); this.axes.computeLineDistances(); this.axes.renderOrder = 90; this.root.add(this.axes);
    }
    this.axes.visible = true; this.axes.position.x = (x - BRUSH_AXIS.front * d.k) * U;
  }
  /** Colour the commutator bars in turn with cols (the windings of a duplex or triplex winding, briefing §8), or back to copper (null). */
  tintBars(cols) {
    const id = cols ? cols.join() : ''; if (!this.bars || id === (this.tinted || '')) return; this.tinted = id;
    const c = new T.Color(); for (let i = 0; i < this.bars.count; i++) this.bars.setColorAt(i, c.set(cols ? cols[i % cols.length] : 0xffffff));
    this.bars.instanceColor.needsUpdate = true;
  }
  /** One solid core normally, 24 packs while fanned. */
  showPacks(on) { if (!this.core) return; this.core.visible = on; this.block.visible = !on; for (const s of this.core.userData.sten) s.userData.off = !on; for (const s of this.block.userData.sten) s.userData.off = on; }
  dispose() {
    this.scene.remove(this.root); this.slicer.groups.forEach(g => { this.scene.remove(g.cap); g.cap.material.dispose(); });
    const seen = new Set(), drop = m => { if (!m || seen.has(m)) return; seen.add(m); for (const k of ['map', 'alphaMap']) if (m[k]) m[k].dispose(); m.dispose(); };
    this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(drop); });
    Object.values(this.mats).forEach(drop);
  }
}
