/* TOC: MOTOR SIZES (v0.9.0, stage 1)
 *   CONSTANTS     drawing rules and sizes "not in the design data" (named, shown on screen in words)
 *   SLOT LAYOUT   where each round conductor sits in its slot (the approved look, closed up for other designs)
 *   FLUX PATHS    the main-field loops, aimed by pole pitch and shoe width
 *   MOTOR SIZES   motorSizes(r): every size of the 3D motor in mm, from the engine's design
 * Axes as the 3D motor uses them: x along the shaft (commutator end +x), radius r from the shaft axis, z across a slot
 * (tangential, mm). All lengths here are mm; angles are radians. Author: Claude Code.
 */

/* ═══ CONSTANTS ═══ */
const BOLT_NOMINAL_MM = size => Number(size.slice(1));   // ISO metric coarse: M10 → 10 mm nominal diameter
const SLOT_COLS_TOL = 1e-9;          // a wire row that fits within this (wire diameters) counts as fitting (Slot detail's rule)
const MS_MM = 1e3;                   // mm per m

// The approved 5 hp picture: spacing between round wires, as a multiple of the bare diameter (1.72 mm and 1.95 mm
// at the 1.627 mm wire of the reference motor). Other designs close the spaces up as far as touching (briefing §4).
const WIRE_PITCH_ACROSS = 1.72 / 1.627;   // centre to centre across the slot / bare diameter
const WIRE_PITCH_DEEP = 1.95 / 1.627;     // centre to centre down the slot / bare diameter
const LAYER_CENTRE = [0.25, 0.75];        // centre of the top and bottom layer, fraction of the slot depth from the rotor surface
const SINGLE_LAYER_CENTRE = 0.5;          // a single layer sits in the middle of the slot
const SLOT_LINER_GAP = 0.06;              // mm, wire kept this far inside the slot walls (drawing clearance, not insulation)

// Sizes not in the design data. The 5 hp values come from the approved 3D page; each scales with k (the rating's
// linear scale, d.scale) unless it is tied to a design size, as stated. They are named on screen as schematic.
const NOT_IN_DATA = Object.freeze({
  footPlate_mm: 12,          // foot plate thickness at 5 hp (× k)
  footClear_mm: 4,           // foot below the frame when no listed frame fits (× k), briefing §4
  footSpread: 127 / 155.2,   // foot centre off the vertical, fraction of the frame radius (approved picture)
  footHalfW: 26 / 155.2,     // half width of a foot, fraction of the frame radius
  footArmAngles: [Math.atan2(127.5, 88), Math.atan2(112, 104)],   // rad from the bottom, where the foot web meets the frame
  footWebInset_mm: [0.3, 2.4],  // the web meets the frame this far inside its surface (× k)
  boltHeadR: 0.82,           // hex head corner radius / bolt nominal diameter (8.2 mm at M10, approved picture)
  boltHeadH: 0.7,            // hex head height / nominal diameter
  bearingRing: 4.5 / 17.5,   // ring thickness / (outside radius − bore radius)
  bearingBall: 4.6 / 17.5,   // ball radius / (outside radius − bore radius)
  bearingBalls: 10,          // balls drawn in each bearing
  fanR: 64 / 80,             // fan blade tip radius / armature radius
  fanW_mm: 15, fanGap_mm: 15, fanHub_mm: 11,    // fan width, gap from the end winding, hub ring (× k)
  fanBlades: 11,
  keyL_mm: 40, keyEnd_mm: 6, // key length and its distance from the shaft end (× k)
  keyHalfW: 4.75 / 17.5, keyIn: 4 / 17.5, keyOut: 3.3 / 17.5,   // key, fractions of the shaft-end radius
  shieldFlange_mm: 24, shieldLip_mm: 10, shieldRim_mm: 2, shieldIn_mm: 5, shieldStep_mm: 7,   // end-shield flange (× k)
  shieldArm: [0.818, 0.409, 0.486, 0.972],   // arm corner radii between the bearing housing and the frame bore (approved picture)
  shieldArmX_mm: [23, 24, 11, 1, 30],        // arm corner offsets along the shaft (× k)
  housing_mm: [11, 13, 17, 1],               // bearing housing: half length, wall, flange, step (× k)
  shieldArms: 6,
  leadAbove_mm: 2.5,         // marked-coil lead runs this far above the commutator surface (× k)
  plates: 24                 // laminations drawn as 24 packs
});

/* ═══ SLOT LAYOUT ═══ */
/** Columns of bare wires of diameter dw (mm) that a slot ws (mm) wide takes: Slot detail's own rule. */
function slotColumns(ws, dw) { return Math.max(1, Math.floor(ws / dw + SLOT_COLS_TOL)); }

/**
 * Conductor positions in one slot, mm. Each wire: { r (radius from the shaft axis), z (across the slot), layer (0 top,
 * 1 bottom), side (coil side 0…u−1 within its layer), turn }. Mode 'sides': the approved look, u coil sides side by side
 * and T_c deep, each layer centred in its half (or the whole slot for one layer). Mode 'packed': Slot detail's column
 * count and rows from the slot bottom, used when u wires do not fit across or a layer will not fit its half.
 */
function slotLayout(g) {
  const dw = g.wire, ws = g.ws, ds = g.ds, Ra = g.D / 2, Rs = Ra - ds, NL = g.NL, u = g.u, Tc = g.Tc;
  const top = Math.sqrt(Ra * Ra - ws * ws / 4), inner = ws - 2 * SLOT_LINER_GAP;          // slot corner radius; usable width
  const de = top - Rs, band = de / NL;                                                     // depth below the slot corners, which the wires must stay under
  const pz = u > 1 ? Math.min(WIRE_PITCH_ACROSS * dw, (inner - dw) / (u - 1)) : 0;
  const py = Tc > 1 ? Math.min(WIRE_PITCH_DEEP * dw, (band - dw) / (Tc - 1)) : 0;
  const sidesFit = u * dw <= inner && (u === 1 || pz >= dw) && Tc * dw <= band && (Tc === 1 || py >= dw);
  const wires = [];
  if (sidesFit) {
    for (let layer = 0; layer < NL; layer++) {
      const c = top - de * (NL === 1 ? SINGLE_LAYER_CENTRE : LAYER_CENTRE[layer]);
      for (let side = 0; side < u; side++) for (let turn = 0; turn < Tc; turn++)
        wires.push({ r: c - (turn - (Tc - 1) / 2) * py, z: (side - (u - 1) / 2) * pz, layer: NL === 1 ? 0 : layer, side, turn });
    }
    return { mode: 'sides', wires, total: wires.length, drawn: wires.length, fits: true, pz, py, cols: u, rows: Tc * NL };
  }
  const perLayer = u * Tc, per = NL * perLayer, cols = slotColumns(ws, dw), rows = Math.ceil(per / cols);
  for (let i = 0; i < per; i++) {
    const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, per - row * cols);
    const r = Rs + dw / 2 + row * dw;
    if (r + dw / 2 > Ra + SLOT_COLS_TOL) continue;                                           // draw only the wires that fit (Slot detail's depth)
    const j = i % perLayer, layerFromBottom = Math.floor(i / perLayer);
    wires.push({ r, z: (col - (inRow - 1) / 2) * dw, layer: NL === 1 ? 0 : 1 - layerFromBottom, side: Math.floor(j / Tc), turn: j % Tc });
  }
  return { mode: 'packed', wires, total: per, drawn: wires.length, fits: rows * dw <= ds + SLOT_COLS_TOL, pz: dw, py: dw, cols, rows };
}

/* ═══ FLUX PATHS ═══ */
// Each loop leaves a north pole, crosses the gap through the tooth nearest its aim, runs through the core to the next
// pole and back round the frame. Two loops each side of each pole, nested so they never cross. Fractions from the
// approved 5 hp picture: aims 12.5° and 22.5° from the pole axis with a 29.25° shoe half-angle; pole-body offsets 0.055
// and 0.155 rad of a 0.254 rad body half-angle; core offsets −9 and +6 mm of a 40 mm core; frame offsets +4 and −4.5 mm of 18 mm.
const FLUX_LOOPS = Object.freeze([
  { aim: 12.5 / 29.25, body: 0.055 / 0.254, core: -9 / 40, frame: 4 / 18 },
  { aim: 22.5 / 29.25, body: 0.155 / 0.254, core: 6 / 40, frame: -4.5 / 18 }
]);
const FLUX_INSET_MM = 6;     // loops turn this far inside the frame bore and the shoe, mm × k
const FLUX_CORE_STEPS = 6;   // points along the core run
const FLUX_FRAME_STEPS = 6;  // points along the frame run

/** The main-field loops as closed polylines [[r, a], ...] in the cross-section (mm, rad), for the poles of design g. */
function fluxPaths(g) {
  const q = 2 * Math.PI / g.P, half = g.psi * Math.PI / g.P, Ra = g.D / 2, Rs = Ra - g.ds, rb = g.bore / 2;
  const r1 = Ra + g.g, r2 = r1 + g.shoe, Ro = g.Do / 2, Rfi = Ro - g.ty, ry = (Ro + Rfi) / 2, rc = (Rs + rb) / 2;
  const body = Math.asin(g.wp / 2 / r2), sl = 2 * Math.PI / g.S, inset = FLUX_INSET_MM * g.k, hc = Rs - rb;
  const loops = [];
  for (let p = 0; p < g.P; p += 2) for (const side of [-1, 1]) {
    const c0 = p * q, tooth = a => side * ((Math.round((c0 + side * a) / sl - 0.5) + 0.5) * sl - c0);  // centre of the tooth nearest angle a
    // Tooth centres between this pole axis and the next (side by side); a loop enters through a tooth under this pole's
    // shoe (centre within half a slot pitch of the shoe tip) and leaves through one under the next pole's. Two loops need
    // open_inner < open_outer < shut_outer < shut_inner, or they share a tooth and cross: otherwise one loop each side.
    const teeth = [];
    for (let i = -2; i * sl < q + 2 * sl; i++) { const a = tooth(i * sl); if (a > 1e-9 && a < q - 1e-9 && !teeth.some(x => Math.abs(x - a) < 1e-9)) teeth.push(a); }
    teeth.sort((x, y) => x - y);
    const reach = half + sl / 2 + 1e-9, entry = teeth.filter(a => a <= reach), exit = teeth.filter(a => q - a <= reach);
    const near = (list, want) => list.reduce((b, a) => Math.abs(a - want) < Math.abs(b - want) ? a : b, list[0]);
    const oi = near(entry, FLUX_LOOPS[0].aim * half), si = near(exit, q - FLUX_LOOPS[0].aim * half);
    const eo = entry.filter(a => a > oi + 1e-9), xo = exit.filter(a => a < si - 1e-9);
    const oo = eo.length ? near(eo, FLUX_LOOPS[1].aim * half) : null, so = xo.length ? near(xo, q - FLUX_LOOPS[1].aim * half) : null;
    const n = oo !== null && so !== null && oo < so - 1e-9 ? FLUX_LOOPS.length : 1;
    const ends = n === 2 ? [[oi, si], [oo, so]] : [[oi, si]];
    FLUX_LOOPS.slice(0, n).forEach((L, li) => {
    const pts = [], put = (r, a) => pts.push([r, c0 + side * a]);
    const [open, shut] = ends[li], o = L.body * body, rcl = rc + L.core * hc, ryl = ry + L.frame * g.ty;
    put(ryl - inset, o * 0.8); put(Rfi - inset, o * 0.8); put((Rfi + r2) / 2, o * 0.8); put(r2 + inset, o); put(r1, open); put(Ra - 0.1 * g.ds * 2, open); put(Rs + 0.1 * hc / 2, open);
    for (let i = 0; i <= FLUX_CORE_STEPS; i++) put(rcl, open + (shut - open) * (0.12 + 0.76 * i / FLUX_CORE_STEPS));
    put(Rs + 0.1 * hc / 2, shut); put(Ra - 0.1 * g.ds * 2, shut); put(r1, shut); put(r2 + inset, q - o); put((Rfi + r2) / 2, q - o * 0.8); put(Rfi - inset, q - o * 0.8); put(ryl - inset, q - o * 0.8);
    for (let i = 1; i < FLUX_FRAME_STEPS; i++) put(ryl, q - o * 0.8 - (q - 1.6 * o) * i / FLUX_FRAME_STEPS);
    loops.push({ pts, pole: p, side, open, shut, rCore: rcl, rFrame: ryl });
    });
  }
  return loops;
}

/* ═══ MOTOR SIZES ═══ */
/** Text of a check of result r by id, or ''. */
function checkText(r, id) { const c = r.chk && r.chk.checks.find(x => x.id === id); return c ? c.label + ': ' + c.value + ' (' + c.limit + ')' : ''; }

/** Status of a check of result r by id ('ok', 'warn', 'fail' or '' when it was not made). */
function checkStatus(r, id) { const c = r.chk && r.chk.checks.find(x => x.id === id); return c ? c.status : ''; }

/**
 * Every size of the 3D motor for result r (evaluate()'s record: ch, d, w, gm, fc, chk, op), in mm. It holds no size of
 * its own except NOT_IN_DATA (schematic, named on screen). Flags say what cannot be drawn and why, in the tool's words.
 */
function motorSizes(r) {
  const d = r.d, w = r.w, gm = r.gm, k = d.scale, mm = x => x * MS_MM, A = layoutOf(d);
  const g = {
    k, P: d.P, psi: d.psi, g: mm(d.g), D: mm(d.D), L: mm(d.L), bore: mm(d.D_bore), S: d.S, ws: mm(d.w_s), ds: mm(d.d_s),
    Dcomm: mm(d.D_comm), Lcomm: mm(d.L_comm), commBore: mm(d.D_comm_bore), C: w.C, span: coilSpan(d), u: d.u, Tc: d.T_c, NL: d.N_layer,
    wire: mm(Math.sqrt(d.A_w / CIRCLE_AREA_FACTOR)), tb: mm(d.t_brush), wb: mm(d.w_brush), arms: d.brushArms, wp: mm(d.w_p), hp: mm(d.h_p),
    shoe: mm(d.t_shoe), hf: mm(d.h_f), df: mm(r.fc.d_f), ty: mm(d.t_y), Lfr: mm(d.L_fr), Do: mm(gm.D_o), dshaft: mm(d.d_shaft), db: mm(d.d_b),
    Lshaft: mm(d.L_shaft), span_b: mm(d.bearingSpan), overhang: mm(A.endWindingOverhang_m), commGap: mm(A.commGap_m), bearW: mm(A.bearingWidth_m),
    lap: d.windingType === 'lap', plex: d.plex, a: w.a, closes: w.closes, circuits: w.circuits,
    yc: w.closes ? w.wholePitches[0] : null
  };
  const Ra = g.D / 2, Rs = Ra - g.ds, Ro = g.Do / 2, Rfi = Ro - g.ty, N = NOT_IN_DATA;
  /* parts with no material, and parts that cannot be built: the tool's own words */
  g.toothRoot = mm(gm.w_root);
  g.noTooth = gm.w_root <= 0 || g.ws >= mm(gm.lambda_s);
  g.toothRed = checkStatus(r, 'toothRoot') === 'fail';
  g.noCore = gm.h_c <= 0;
  g.noComm = d.D_comm - d.D_comm_bore <= COMM_FIT_TOL_M;
  g.missing = [];
  if (g.noTooth) g.missing.push({ part: 'teeth', words: NO_TOOTH_MESSAGE });
  if (g.noCore) g.missing.push({ part: 'core', words: NO_CORE_MESSAGE });
  if (g.noComm) g.missing.push({ part: 'comm', words: checkText(r, 'commBore') });
  /* slot layout and the coils it makes */
  g.slot = slotLayout(g);
  if (!g.slot.fits) g.slot.words = 'These conductors do not fit in the slot even as bare copper.';
  const layerR = l => { const ws = g.slot.wires.filter(x => x.layer === l); return ws.length ? ws.reduce((s, x) => s + x.r, 0) / ws.length : Ra - g.ds * LAYER_CENTRE[l]; };
  g.rTop = layerR(0); g.rBot = g.NL === 1 ? g.rTop : layerR(1);
  const sideSep = g.slot.mode === 'sides' ? g.slot.pz : Math.min(WIRE_PITCH_ACROSS * g.wire, g.ws / g.u);
  g.sideAngle = j => (j - (g.u - 1) / 2) * sideSep / ((g.rTop + g.rBot) / 2);           // rad, coil side j's offset from its slot centre
  // Coils: with two layers coil c has its go side in slot ⌊c/u⌋, side c mod u (top) and returns in the bottom layer span
  // slots on. With one layer the S·u side places are numbered k·u + j round the rotor; coil c goes in place 2c and returns
  // span slots on, in the same side j (the other places).
  const nC = Math.floor(g.C + 1e-9);
  g.coilList = Array.from({ length: nC }, (_, c) => { const p = g.NL === 1 ? 2 * c : c; return { k: Math.floor(p / g.u) % g.S, j: p % g.u }; });
  g.coilOf = (k, j, layer) => {                                                          // coil and current sign (+ go, − return) of the wire in slot k, side j
    const go = g.NL === 1 ? (k * g.u + j) % 2 === 0 : layer === 0, k0 = go ? k : (k - g.span + g.S) % g.S, p = k0 * g.u + j;
    return { c: g.NL === 1 ? Math.floor(p / 2) : p, k0, sg: go ? 1 : -1 };
  };
  g.coils = nC;
  g.barA = Number.isInteger(g.C) && g.C > 0 ? 2 * Math.PI / g.C : null;
  g.barAngle = b => (b - (g.NL === 1 ? (g.u - 1) / 4 : (g.u - 1) / 2)) * g.barA;          // bars centred on their coils: (u − 1)/2 places
  const mid = Math.floor((g.u - 1) / 2);
  g.heroSide = g.NL === 1 ? mid - mid % 2 : mid;                                         // middle coil side of slot 0 (a go place with one layer)
  g.heroCoil = g.coilOf(0, g.heroSide, 0).c;                                             // the coil whose go side is slot 0, side heroSide
  g.heroBars = g.closes ? [g.heroCoil, ((g.heroCoil + g.yc) % g.C + g.C) % g.C] : null;   // the marked coil's two bars, commutator pitch y_c apart
  g.leadR = g.Dcomm / 2 + N.leadAbove_mm * k;
  /* feet: the shaft height of the engine's NEMA frame; none listed fits → frame radius + 4 mm × k, schematic */
  const fr = frameSize(d, gm);
  g.feet = fr.frame ? { h: mm(fr.frame.height_m), frame: fr.frame.name, schematic: false }
    : { h: Ro + N.footClear_mm * k, frame: null, schematic: true, words: 'No listed frame fits this motor, so the feet are schematic: drawn ' + fx(N.footClear_mm * k, 1) + ' mm below the frame.' };
  g.feet.plate = N.footPlate_mm * k; g.feet.z = N.footSpread * Ro; g.feet.halfW = N.footHalfW * Ro;
  g.feet.arms = N.footArmAngles.map((a, i) => ({ a, r: Ro - N.footWebInset_mm[i] * k }));
  /* bearings: outside diameter 2 × bore (MachineViews.ASSUMED, no k); width from layoutOf (holds k) */
  const Rj = g.db / 2, oR = Rj * MachineViews.ASSUMED.bearingOD_factor, t = oR - Rj;
  g.bearing = { Rj, oR, ring: N.bearingRing * t, ball: Math.min(N.bearingBall * t, g.bearW / 2 * 0.95), n: N.bearingBalls, pitchR: (Rj + oR) / 2 };
  /* pole bolts: count and size from decision 14, spaced evenly along the pole as the decision card draws them */
  const nb = r.ch.boltsPerPole, bd = BOLT_NOMINAL_MM(r.ch.boltSize);
  g.bolts = { n: nb, size: r.ch.boltSize, headR: N.boltHeadR * bd, headH: N.boltHeadH * bd, xs: Array.from({ length: nb }, (_, i) => g.L * (i + 1) / (nb + 1) - g.L / 2), r: Ro };
  /* shaft, key, fan, commutator hub, brushes */
  g.seat = g.bore / 2;                                                                    // shaft fills the core bore
  g.key = { x0: N.keyEnd_mm * k, len: N.keyL_mm * k, halfW: N.keyHalfW * Rj, rIn: Rj - N.keyIn * Rj, rOut: Rj + N.keyOut * Rj };
  const fx1 = g.L / 2 + g.overhang + N.fanGap_mm * k;
  g.fan = { x1: fx1, x0: fx1 + N.fanW_mm * k, r: N.fanR * Ra, hubIn: g.dshaft / 2, hubOut: g.dshaft / 2 + N.fanHub_mm * k, blades: N.fanBlades };
  g.hubR = g.dshaft / 2;                                                                  // commutator hub sits on the shaft
  g.brushH = mm(MachineViews.ASSUMED.brushHeight_m) * k;
  g.plates = N.plates;
  /* end shields, from the frame and the bearing housing */
  g.shield = { flange: N.shieldFlange_mm * k, lip: N.shieldLip_mm * k, rim: N.shieldRim_mm * k, inR: N.shieldIn_mm * k, step: N.shieldStep_mm * k,
    armX: N.shieldArmX_mm.map(x => x * k), housing: N.housing_mm.map(x => x * k), arms: N.shieldArms };
  const hR = oR + g.shield.housing[2], aR = Rfi - g.shield.step;
  g.shield.armR = N.shieldArm.map(f => hR + f * (aR - hR));
  /* the flux loops and what the motor cannot show */
  g.flux = g.noCore || g.noTooth ? [] : fluxPaths(g);
  g.Ro = Ro; g.Rfi = Rfi; g.Ra = Ra; g.Rs = Rs;
  g.notInData = [
    ['Feet', g.feet.schematic ? g.feet.words : 'shaft height of the ' + g.feet.frame + ' frame (' + fx(g.feet.h, 1) + ' mm); foot shape schematic'],
    ['Bearings', 'outside diameter 2 × the bore; balls and rings schematic'],
    ['Fan, key, end shields, brush holders', 'schematic, scaled with the rating'],
    ['Laminations', N.plates + ' packs drawn, not each sheet']
  ];
  return g;
}
