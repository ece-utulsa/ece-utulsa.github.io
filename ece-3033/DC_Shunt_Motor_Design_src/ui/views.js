/*
 * Machine views (v0.5.0): canvas drawings of the design on screen, driven by the engine.
 * Contents:
 *   CONSTANTS            colours, canvas sizes, assumed sizes not in the design data
 *   SECTION VIEW
 *   AIR-GAP FLUX
 *   COMMUTATION CLOSE-UP
 *   ISOMETRIC
 *   LONGITUDINAL SECTION
 *   SHAFT, BEARINGS, FAN AND HOUSING
 *   TRY THIS             the "Try this" prompts
 *   MOUNT                the tab: sub-views, shared controls, animation loop
 * Everything is inside one function so its names do not clash with the page script; it returns mount, stop and show.
 * PART_COLOR and partLegend sit outside it: the page script's cross section and slot detail use the same colours (v0.8.0).
 */
// ── PART COLOURS ─────────────────────────────────────────────────────────────────────────────────
// One colour per part, the same in every view (Doug, 20 Dec 2026: "more colours"). Light fills under dark text and outlines;
// every part is also named by a label or a legend, so colour is never the only clue.
const PART_COLOR = Object.freeze({
  copper: '#e07b2a',      // copper windings: armature and field coils (orange)
  copperEdge: '#6b3510',  // outline of copper
  armature: '#93aecb',    // armature iron, teeth and core (blue-grey laminations)
  pole: '#a3c4a0',        // pole iron, body and shoe (green-grey laminations)
  frame: '#6f7b88',       // frame / yoke (darker slate)
  comm: '#b5894a',        // commutator bars (bronze)
  brush: '#3a3a3a',       // brushes (charcoal)
  shaft: '#c9d1d8',       // shaft (light steel)
  bearing: '#8a8fb8',     // bearings, schematic (grey-violet)
  gap: '#ffd23f'          // air gap, highlighted (yellow)
});
const GAP_MARK_PX = 3;                  // the air gap is marked by a line at least this wide (px), wider than the gap where it is thinner
const PART_WORDS = Object.freeze({      // legend text by part
  copper: 'Copper windings (armature and field)', armature: 'Armature iron (laminations)', pole: 'Pole iron (body and shoe)', frame: 'Frame (yoke)',
  comm: 'Commutator (bronze bars)', brush: 'Brushes (carbon)', shaft: 'Shaft (steel)', bearing: 'Bearings (schematic)', gap: 'Air gap (marked; the mark may be wider than the gap)'
});
const LEGEND_SW_PX = 14;                // legend swatch size, px

/** A colour swatch for a part (SVG, so no inline style is needed under the page's CSP). */
function partSwatch(key) {
  return sv('svg', { width: LEGEND_SW_PX, height: LEGEND_SW_PX, viewBox: '0 0 ' + LEGEND_SW_PX + ' ' + LEGEND_SW_PX, 'aria-hidden': 'true', class: 'sw' },
    sv('rect', { x: 0.5, y: 0.5, width: LEGEND_SW_PX - 1, height: LEGEND_SW_PX - 1, fill: PART_COLOR[key], stroke: '#333333' }));
}

/** The colour legend for the parts a drawing shows. */
function partLegend(keys) {
  return el('ul', { class: 'partlegend', 'aria-label': 'Colour key' }, keys.map(k => el('li', null, partSwatch(k), ' ', PART_WORDS[k])));
}
// ── END PART COLOURS ─────────────────────────────────────────────────────────────────────────────

const MachineViews = (function () {
// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const C = Object.freeze({                 // parts take PART_COLOR; comm is the amber of a coil being commutated, not the commutator
  ink: '#15202b', muted: '#4a5866', accent: '#1f5fa8', copper: PART_COLOR.copper, copperEdge: PART_COLOR.copperEdge,
  teeth: PART_COLOR.armature, core: PART_COLOR.armature, pole: PART_COLOR.pole, frame: PART_COLOR.frame, shaft: PART_COLOR.shaft, white: '#ffffff',
  outC: '#b3261e', inC: '#1f5fa8', comm: '#e6a700', flux: '#2e8b57', torque: '#7a2e8c', brush: PART_COLOR.brush,
  bearing: PART_COLOR.bearing, commBar: PART_COLOR.comm, mica: '#5a3d22', gap: PART_COLOR.gap, hub: '#e8edf1'
});
const FONT_PX = 13;                       // label text, CSS px
const TWO_PI = 2 * Math.PI;
const DEG = Math.PI / 180;
const MM = 1000;                          // m → mm
const SLOW_CHOICES = [20, 50, 100, 400];  // slow-motion factors offered (display speed = real speed / factor)
const SLOW_DEFAULT = 100;
const SECTION_PX = 560;                   // section canvas size, CSS px
const ISO_W = 900, ISO_H = 520;           // isometric canvas size, CSS px
const LAYER_GAP_FRAC = 0.5;               // the two layers split the slot depth in half (top layer at the slot mouth)
const SYMBOL_R_FRAC = 0.32;               // conductor-symbol radius as a fraction of the slot width
const FLUX_LOOPS_LW = 2;                  // px
const ARROW_PX = 9;
const GAP_W = 560, GAP_H = 230, GAP_STEPS = 720; // air-gap chart, CSS px; points round the gap
const GAP_MIN_T = 0.2;                     // smallest full-scale B on the gap chart, T
const COMM_W = 560, COMM_H = 300, COMM_SPAN_BARS = 9; // commutation close-up canvas, px; bars each side of the brush
const COMM_SLOW = 5000;                    // close-up slow-motion factor (display time = real time × 5000)
const STEP_CLOCK_S = 0.25;                 // close-up display time advanced by one Step press, s

// Isometric: axial positions not in the design data (shown on screen as assumptions)
const ASSUMED = Object.freeze({          // drawn sizes not in the data, besides the engine's axial layout (layoutOf, also used by the decision 13 fit checks):
  brushHeight_m: 0.025,                   // brush height above the commutator at 5 hp, m (× k with the rating)
  bearingOD_factor: 2.0                   // bearing outside diameter = 2 × bore
});
const EXPLODE = Object.freeze({ rotorClear_m: 0.06, brushLift_m: 0.035, bearingSlide_m: 0.07 }); // exploded-view travel at 100 %, m (display only)
const AX_W = 900, AX_H = 640;             // longitudinal section canvas, CSS px
const AX_LEFT = 40, AX_LABEL_X = 690;      // drawing's left margin and the label column, px
const AX_CY = 300;                         // shaft axis height on the canvas, px
const AX_LABEL_STEP_MAX = 30;              // largest spacing of the leader labels, px
const AX_DIM_ROW = 26;                     // spacing of stacked dimension rows, px
const HATCH_PX = 7;                        // section-hatching pitch, px
const ISO_SEGMENTS = 48;                  // facets round a cylinder
const AXIAL_SPLIT = 4;                    // long faces split along the axis for depth sorting
const LIGHT = [0.45, 0.75, 0.5];          // light direction for flat shading (view space)
const SHADE_MIN = 0.55;                   // darkest face shade
const CUT_HALF = 60 * DEG;                // half-angle of the frame sector removed for the cutaway, centred on the viewer
// Decisions 13 and 14: views of the shaft, bearings, fan and housing
const BOLT_DIA_M = Object.freeze({ M8: 0.008, M10: 0.010, M12: 0.012 });  // nominal bolt diameter, m
const PULLEY_DRAW = Object.freeze({ d_m: 0.10, w_m: 0.03 });              // pulley drawn dashed: size not in the data (display only)
const FAN_DRAW = Object.freeze({ r_frac: 0.4, w_m: 0.015, gap_m: 0.015 }); // fan drawn dashed: radius × D, width, gap past the end winding (not in the data)
const BEAM_STEPS = 400;                   // integration steps along the shaft for the deflected shape
const SH_W = 900, SH_H = 770;             // shaft-diagram canvas, CSS px
const CRIT_W = 560, CRIT_H = 170;         // critical-speed chart, CSS px
const BRG_W = 320, BRG_H = 260;           // bearing close-up, CSS px
const FAN_W = 560, FAN_H = 220;           // fan-loss chart, CSS px
const END_W = 900, END_H = 520;           // end view, CSS px
const MPA = 1e6, UM = 1e6;                // Pa → MPa, m → µm
const DEFL_DRAW_PX = 45;                  // largest drawn deflection, px (the drawing states its exaggeration)
const FAN_CHART_SPEED_FACTOR = 1.5, FAN_CHART_HEADROOM = 1.1, FAN_CHART_TICKS = 4; // fan chart: speed axis to 1.5 × rated (or past the running speed), tick count
const ISO_POLE_OFFSET = Math.PI / 4;      // rad, first pole's angle in the isometric, so the cutaway shows one pole
const MS_PER_S = 1000;                    // ms in a second
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── SECTION VIEW ─────────────────────────────────────────────────────────────────────────────────
/** Coil current (per unit) for a coil whose centre is at electrical angle φ from a N-pole axis; linear commutation over ±zone/2. */
function coilCurrent(phi, zoneE) {
  const p = Math.atan2(Math.sin(phi), Math.cos(phi));          // wrap to (−π, π]
  const nearest = Math.abs(p) < Math.PI / 2 ? p : (p > 0 ? p - Math.PI : p + Math.PI); // distance from the nearest commutation point (0 or π)
  const sgn = Math.sin(phi) >= 0 ? 1 : -1;
  if (Math.abs(nearest) < zoneE / 2) {                          // shorted under a brush: current reverses linearly
    const sideBefore = Math.abs(p) < Math.PI / 2 ? 1 : -1;      // which commutation point (0: from − to +; π: from + to −)
    return sideBefore * nearest / (zoneE / 2);
  }
  return sgn;
}

/** Draw the rotating transverse section at rotor angle θ (rad, clockwise). */
function drawSection(ctx, D, theta, show) {
  const { d, gm, w, fc, op } = D;
  const W = SECTION_PX, s = (W - 40) / (gm.D_o * MM), cx = W / 2, cy = W / 2;
  ctx.clearRect(0, 0, W, W);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); // drawing in mm, y down, angle α clockwise from top
  const Ro = gm.D_o / 2 * MM, Rfi = Ro - d.t_y * MM, Ra = d.D / 2 * MM, Rs = Ra - d.d_s * MM, Rb = d.D_bore / 2 * MM;
  const r1 = Ra + d.g * MM, r2 = r1 + d.t_shoe * MM, wp = d.w_p * MM / 2, df = fc.d_f * MM, hf = d.h_f * MM;
  const half = d.psi * Math.PI / d.P;
  const lw = 1 / s;
  // frame
  ctx.beginPath(); ctx.arc(0, 0, Ro, 0, TWO_PI); ctx.arc(0, 0, Rfi, 0, TWO_PI, true);
  ctx.fillStyle = C.frame; ctx.fill('evenodd'); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
  // poles, shoes and field coils (stator, does not turn)
  for (let p = 0; p < d.P; p++) {
    const a = p * TWO_PI / d.P, north = p % 2 === 0;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = C.pole; ctx.strokeStyle = C.ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.rect(-wp, -Rfi, 2 * wp, Rfi - r2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r2, -Math.PI / 2 - half, -Math.PI / 2 + half); ctx.arc(0, 0, r1, -Math.PI / 2 + half, -Math.PI / 2 - half, true); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const sg of [-1, 1]) {
      const x = sg > 0 ? wp : -wp - df;
      ctx.fillStyle = C.copper; ctx.globalAlpha = 0.85; ctx.fillRect(x, -(r2 + hf), df, hf); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.strokeRect(x, -(r2 + hf), df, hf);
      // field current: N pole (flux inward) → +t side out of page; S pole reversed
      const out = (sg > 0) === north;
      if (show.currents) symbol(ctx, x + df / 2, -(r2 + hf / 2), Math.min(df, hf) * 0.28, out ? 1 : -1, lw);
    }
    ctx.restore();
    // air gap under the pole face, marked (at least GAP_MARK_PX wide)
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.arc(0, 0, (Ra + r1) / 2, -Math.PI / 2 - half, -Math.PI / 2 + half);
    ctx.strokeStyle = C.gap; ctx.lineWidth = Math.max(r1 - Ra, GAP_MARK_PX / s); ctx.stroke(); ctx.restore();
    // pole letter inside the pole body
    const rl = (Rfi + r2) / 2, ax = Math.sin(a) * rl, ay = -Math.cos(a) * rl;
    text(ctx, north ? 'N' : 'S', ax, ay, 16 / s, 'center', C.ink, true);
  }
  // armature (turns with θ)
  ctx.save(); ctx.rotate(theta);
  ctx.beginPath(); ctx.arc(0, 0, Ra, 0, TWO_PI); ctx.fillStyle = C.teeth; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, Rs, 0, TWO_PI); ctx.fillStyle = C.core; ctx.fill(); ctx.stroke();
  const ws = d.w_s * MM, ds = d.d_s * MM;
  const yPitch = coilSpan(d);                                   // coil span in slots, the engine's rule [Brief]
  const slotAng = TWO_PI / d.S;
  const zoneMech = d.t_brush / (d.D_comm / 2);                  // rotation while a coil is shorted under the brush, rad
  const zoneE = zoneMech * d.P / 2;
  let nComm = 0;
  for (let k = 0; k < d.S; k++) {
    const a = k * slotAng;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = '#f3e3d3'; ctx.fillRect(-ws / 2, -Ra, ws, ds); ctx.strokeStyle = C.copperEdge; ctx.strokeRect(-ws / 2, -Ra, ws, ds);
    // absolute slot angle (clockwise from the first N-pole axis)
    const abs = a + theta;
    const cTop = abs + yPitch * slotAng / 2, cBot = abs - yPitch * slotAng / 2;   // centres of the coils whose top / bottom side lies here
    const iTop = coilCurrent(cTop * d.P / 2, zoneE), iBot = -coilCurrent(cBot * d.P / 2, zoneE);
    const rTop = -Ra + ds * LAYER_GAP_FRAC / 2, rBot = -Ra + ds * (1 - LAYER_GAP_FRAC / 2);
    if (show.currents && d.N_layer === 2) {
      symbol(ctx, 0, rTop, ws * SYMBOL_R_FRAC * 1.25, iTop, lw);
      symbol(ctx, 0, rBot, ws * SYMBOL_R_FRAC * 1.25, iBot, lw);
    } else if (show.currents) symbol(ctx, 0, -Ra + ds / 2, ws * SYMBOL_R_FRAC * 1.25, iTop, lw);   // single layer: one coil side fills the slot
    if (Math.abs(iTop) < 1 - 1e-9) nComm++;
    ctx.restore();
  }
  const Rshaft = d.d_shaft / 2 * MM;                                  // shaft (38 mm) inside the core bore (40 mm): the data leaves 1 mm radial clearance
  ctx.beginPath(); ctx.arc(0, 0, Rshaft, 0, TWO_PI); ctx.fillStyle = C.shaft; ctx.fill(); ctx.stroke();
  // key mark on the shaft so rotation is visible
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -Rshaft); ctx.strokeStyle = C.ink; ctx.lineWidth = 3 * lw; ctx.stroke();
  ctx.restore();
  // flux paths over the armature (main field only; armature reaction not drawn)
  if (show.flux) fluxLoops(ctx, d, { Ro, Rfi, Ra, Rs, Rb, r2 }, lw);
  // brush (commutation) axes, on the interpolar axes; the commutator itself lies behind this section
  if (show.brushes) for (let p = 0; p < d.P; p++) {
    const a = (p + 0.5) * TWO_PI / d.P;
    ctx.save(); ctx.rotate(a); ctx.setLineDash([6 / s, 4 / s]); ctx.strokeStyle = C.comm; ctx.lineWidth = 2 * lw;
    ctx.beginPath(); ctx.moveTo(0, -Rb * 1.2); ctx.lineTo(0, -Rfi * 0.98); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // torque direction (clockwise: F = I L × B on conductors under the poles)
  if (show.torque) {
    const rr = Ra * 0.62;
    ctx.strokeStyle = C.torque; ctx.lineWidth = 3 * lw;
    ctx.beginPath(); ctx.arc(0, 0, rr, -Math.PI * 0.85, -Math.PI * 0.35); ctx.stroke();
    const ea = -Math.PI * 0.35, ex = rr * Math.cos(ea), ey = rr * Math.sin(ea);
    arrowHead(ctx, ex, ey, ea + Math.PI / 2, ARROW_PX / s, C.torque);
  }
  ctx.restore();
  return { nComm, zoneMech };
}

/** Current symbol: dot (out of the page), cross (into), grey ring when the coil is being commutated; size scaled by |i|. */
function symbol(ctx, x, y, r, i, lw) {
  const a = Math.abs(i);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TWO_PI);
  ctx.fillStyle = a < 0.999 ? '#fff4cc' : C.white; ctx.fill();
  ctx.lineWidth = lw * 1.2; ctx.strokeStyle = a < 0.999 ? C.comm : (i > 0 ? C.outC : C.inC); ctx.stroke();
  if (a < 0.05) return;
  const k = Math.max(0.35, a);
  if (i > 0) { ctx.beginPath(); ctx.arc(x, y, r * 0.38 * k, 0, TWO_PI); ctx.fillStyle = a < 0.999 ? C.comm : C.outC; ctx.fill(); }
  else {
    const q = r * 0.6 * k; ctx.strokeStyle = a < 0.999 ? C.comm : C.inC; ctx.lineWidth = lw * 1.6;
    ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke();
  }
}

/** Main-flux loops (schematic): N pole → gap → teeth → core → next S pole → frame → back. */
function fluxLoops(ctx, d, R, lw) {
  const rp = (R.Rfi + R.r2) / 2, rc = (R.Rs + R.Rb) / 2 + (R.Rs - R.Rb) * 0.1, ry = (R.Ro + R.Rfi) / 2;
  const pt = (rad, a) => [Math.sin(a) * rad, -Math.cos(a) * rad];
  ctx.strokeStyle = C.flux; ctx.lineWidth = FLUX_LOOPS_LW * lw; ctx.globalAlpha = 0.9;
  for (let p = 0; p < d.P; p++) {
    const a0 = p * TWO_PI / d.P, north = p % 2 === 0;
    for (const side of [-1, 1]) {
      const a1 = a0 + side * TWO_PI / d.P, off = side * 0.08;
      // half of each pole's flux goes each way; draw once per pole pair from the N pole
      if (!north) continue;
      ctx.beginPath();
      const steps = 24;
      const pts = [];
      pts.push(pt(rp, a0 + off)); pts.push(pt(R.Ra * 0.98, a0 + off));
      for (let i = 0; i <= steps; i++) pts.push(pt(rc, a0 + off + (a1 - a0 - 2 * off) * i / steps));
      pts.push(pt(R.Ra * 0.98, a1 - off)); pts.push(pt(rp, a1 - off));
      for (let i = 0; i <= steps; i++) pts.push(pt(ry, a1 - off - (a1 - a0 - 2 * off) * i / steps));
      pts.push(pt(rp, a0 + off));
      ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]);
      ctx.stroke();
      // arrows: down the N pole, along the core, up the S pole
      const mid = pts[2 + steps / 2];
      const tang = Math.atan2(pts[3 + steps / 2][1] - mid[1], pts[3 + steps / 2][0] - mid[0]);
      arrowHead(ctx, mid[0], mid[1], tang, ARROW_PX * lw, C.flux);
      const pn = pt((rp + R.Ra) / 2, a0 + off); arrowHead(ctx, pn[0], pn[1], Math.atan2(-pn[1], -pn[0]), ARROW_PX * lw, C.flux);
    }
  }
  ctx.globalAlpha = 1;
}

/** Filled arrow head at (x, y) pointing along angle ang (canvas units). */
function arrowHead(ctx, x, y, ang, sz, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath();
  ctx.moveTo(sz, 0); ctx.lineTo(-sz * 0.6, sz * 0.6); ctx.lineTo(-sz * 0.6, -sz * 0.6); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}

/** Text helper (canvas units). */
function text(ctx, t, x, y, size, align, color, bold) {
  ctx.font = (bold ? '600 ' : '') + size + 'px Arial, sans-serif'; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(t, x, y);
}

/** e_r at the operating point as the engine reports it (V). */
function op_e_r(D) { return D.op.e_r; }
// ── END SECTION VIEW ─────────────────────────────────────────────────────────────────────────────

// ── AIR-GAP FLUX ─────────────────────────────────────────────────────────────────────────────────
/** Air-gap flux density round the gap (T) at the operating point: under each pole face F = F_gt ∓ X ξ (ξ = −1 at the tip the conductors enter), B = Φ(F)/A_gap; 0 between the pole faces (no fringing in the model). */
function gapCurve(D, withX) {
  const { d, gm, op } = D, half = d.psi * Math.PI / d.P, out = [];
  const F_gt = op.mag.F_gt, X = withX ? op.X : 0;
  for (let i = 0; i <= GAP_STEPS; i++) {
    const th = i * TWO_PI / GAP_STEPS;
    let B = 0;
    for (let p = 0; p < d.P; p++) {
      let dlt = th - p * TWO_PI / d.P; dlt = Math.atan2(Math.sin(dlt), Math.cos(dlt));
      if (Math.abs(dlt) <= half) { const xi = dlt / half; B = (p % 2 ? -1 : 1) * phiOfF(d, gm, F_gt - X * xi, null) / gm.A_gap; }
    }
    out.push([th / DEG, B]);
  }
  return out;
}

/** Draw the developed air-gap flux density with and without armature reaction. */
function drawGap(ctx, D) {
  const L = 70, R = 16, T = 14, Bm = 46, w = GAP_W - L - R, h = GAP_H - T - Bm;
  ctx.clearRect(0, 0, GAP_W, GAP_H);
  const a = gapCurve(D, true), b = gapCurve(D, false);
  const yMax = Math.max(GAP_MIN_T, ...a.map(q => Math.abs(q[1])), ...b.map(q => Math.abs(q[1]))) * 1.1;
  const X = deg => L + w * deg / 360, Y = B => T + h / 2 - B / yMax * h / 2;
  ctx.strokeStyle = '#c9d2db'; ctx.lineWidth = 1; ctx.font = '12px Arial, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let dgr = 0; dgr <= 360; dgr += 45) { ctx.beginPath(); ctx.moveTo(X(dgr), T); ctx.lineTo(X(dgr), T + h); ctx.stroke(); ctx.fillText(String(dgr), X(dgr), T + h + 4); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  const tk = Math.ceil(yMax * 2) / 2;
  for (let v = -tk; v <= tk + 1e-9; v += 0.5) { if (Math.abs(v) > yMax) continue; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(L + w, Y(v)); ctx.stroke(); ctx.fillText(v.toFixed(1), L - 6, Y(v)); }
  ctx.strokeStyle = C.ink; ctx.strokeRect(L, T, w, h);
  const line = (pts, color, dash, lwid) => { ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = lwid; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); ctx.setLineDash([]); };
  line(b, C.muted, [6, 4], 1.5); line(a, C.accent, [], 2.2);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '13px Arial, sans-serif';
  ctx.fillText('Position round the air gap, clockwise from the top N-pole axis (°)', L + w / 2, GAP_H - 6);
  ctx.save(); ctx.translate(16, T + h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('B in the air gap (T)', 0, 0); ctx.restore();
  for (let p = 0; p < D.d.P; p++) { ctx.fillStyle = C.muted; ctx.font = '600 13px Arial, sans-serif'; ctx.fillText(p % 2 ? 'S' : 'N', X(p * 360 / D.d.P) + (p ? 0 : 10), T + 14); }
}
// ── END AIR-GAP FLUX ─────────────────────────────────────────────────────────────────────────────

// ── COMMUTATION CLOSE-UP ─────────────────────────────────────────────────────────────────────────
/** Coil current (A) for a coil whose bar junction is at m (m, + before the brush): +I_c, linear reversal while under the brush, −I_c after. */
function junctionCurrent(m, tb, Ic) {
  if (m > tb / 2) return Ic;
  if (m < -tb / 2) return -Ic;
  return Ic * m / (tb / 2);
}

/** Draw the developed commutator strip under one brush and the current of the coil being commutated, at real time tr (s). */
function drawComm(ctx, D, tr) {
  const { d, w, op } = D;
  const cv = commutationVoltage(d, w, D.gm, op.I_A, op.n);
  const v = commutatorSpeed(d, op.n), pb = Math.PI * d.D_comm / w.C, tb = d.t_brush, Ic = cv.I_c;
  const x0 = (v * tr) % pb;                                           // strip travel within one bar pitch, m
  ctx.clearRect(0, 0, COMM_W, COMM_H);
  const sc = COMM_W / (COMM_SPAN_BARS * pb), mid = COMM_W / 2, yb = 190, hb = 34;   // px per m; strip baseline
  // coils (arcs between neighbouring bars), coloured by their current
  for (let j = -COMM_SPAN_BARS; j <= COMM_SPAN_BARS; j++) {
    const m = (j + 1) * pb - x0;                                       // mica junction between bar j and j+1 (where the coil's ends meet), m from the brush centre
    const xa = mid + (j * pb - x0) * sc, xb = xa + pb * sc;
    if (xb < -pb * sc || xa > COMM_W + pb * sc) continue;
    const i = junctionCurrent(m, tb, Ic), a = Math.abs(i) / Ic;
    ctx.strokeStyle = a < 0.999 ? C.comm : (i > 0 ? C.outC : C.inC); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xa + pb * sc * 0.5, yb); ctx.bezierCurveTo(xa + pb * sc * 0.5, yb - 70, xb + pb * sc * 0.5, yb - 70, xb + pb * sc * 0.5, yb); ctx.stroke();
  }
  // bars and mica
  for (let j = -COMM_SPAN_BARS; j <= COMM_SPAN_BARS; j++) {
    const xa = mid + (j * pb - x0) * sc;
    ctx.fillStyle = C.commBar; ctx.fillRect(xa, yb, pb * sc * 0.9, hb); ctx.fillStyle = C.mica; ctx.fillRect(xa + pb * sc * 0.9, yb, pb * sc * 0.1, hb);
  }
  // brush (fixed)
  ctx.fillStyle = 'rgba(40,40,40,0.85)'; ctx.fillRect(mid - tb / 2 * sc, yb + hb, tb * sc, 46);
  ctx.fillStyle = C.white; ctx.font = '600 13px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('brush', mid, yb + hb + 23);
  // motion arrow and labels
  ctx.fillStyle = C.ink; ctx.font = '13px Arial, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('bars move ←  at v = ' + v.toFixed(1) + ' m/s (real)', 8, yb + hb + 62);
  ctx.textAlign = 'right';
  ctx.fillText('bar pitch ' + (pb * MM).toFixed(2) + ' mm, brush ' + (tb * MM).toFixed(1) + ' mm = ' + (tb / pb).toFixed(2) + ' bars', COMM_W - 8, yb + hb + 62);
  // coil being commutated: current against time over ±T_comm
  const gx = 70, gy = 14, gw = COMM_W - gx - 16, gh = 78;
  const tC = cv.T_comm, mNow = ((1.5 * pb - x0) % pb + pb) % pb - 0.5 * pb;   // mica junction nearest the brush centre
  ctx.strokeStyle = '#c9d2db'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
  ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
  const tx = t => gx + gw * (t / (2 * tC) + 0.5), iy = i => gy + gh / 2 - i / Ic * (gh / 2 - 6);
  ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath();
  for (let k = 0; k <= 100; k++) { const t = -tC + 2 * tC * k / 100, i = junctionCurrent(-v * t, tb, Ic); k ? ctx.lineTo(tx(t), iy(i)) : ctx.moveTo(tx(t), iy(i)); }
  ctx.stroke();
  const tNow = -mNow / v; if (Math.abs(tNow) <= tC) { ctx.beginPath(); ctx.arc(tx(tNow), iy(junctionCurrent(mNow, tb, Ic)), 5, 0, TWO_PI); ctx.fillStyle = C.comm; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.fillStyle = C.ink; ctx.font = '12px Arial, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('+' + Ic.toFixed(2) + ' A', gx - 6, iy(Ic)); ctx.fillText('0', gx - 6, iy(0)); ctx.fillText('−' + Ic.toFixed(2) + ' A', gx - 6, iy(-Ic));
  ctx.textAlign = 'center';
  canvasSub(ctx, [['T', ''], ['comm', 'sub'], [' = ' + (tC * MM).toFixed(3) + ' ms (real): the coil current reverses while the brush shorts it', '']], gx + gw / 2, gy + gh + 14, 12);
  return cv;
}

/** Centred canvas text with subscript runs: parts = [[text, '' | 'sub'], ...]. */
function canvasSub(ctx, parts, cx, y, size) {
  const font = k => (k === 'sub' ? Math.round(size * 0.75) : size) + 'px Arial, sans-serif';
  const widths = parts.map(([t, k]) => { ctx.font = font(k); return ctx.measureText(t).width; });
  let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
  parts.forEach(([t, k], i) => { ctx.font = font(k); ctx.fillText(t, x, k === 'sub' ? y + size * 0.3 : y); x += widths[i]; });
}
// ── END COMMUTATION CLOSE-UP ─────────────────────────────────────────────────────────────────────

// ── ISOMETRIC ────────────────────────────────────────────────────────────────────────────────────
/** Build the faces of the machine in metres: x along the shaft, y up, z toward the viewer. Rotor faces turn with θ. */
function buildModel(D, theta, cut, cutAt, ex) {
  const { d, gm, fc } = D;
  const F = [];
  const Ro = gm.D_o / 2, Rfi = Ro - d.t_y, Ra = d.D / 2, Rs = Ra - d.d_s, Rsh = d.d_shaft / 2;
  const r1 = Ra + d.g, r2 = r1 + d.t_shoe, hw = d.w_p / 2, df = fc.d_f, hf = d.h_f;
  const L2 = d.L / 2, Lf2 = d.L_fr / 2;
  const ow = layoutOf(d).endWindingOverhang_m;
  const cx0 = L2 + ow + layoutOf(d).commGap_m, cx1 = cx0 + d.L_comm;     // commutator axial extent (schematic position)
  const bx = d.bearingSpan / 2;
  const sh0 = -d.L_shaft / 2, sh1 = d.L_shaft / 2;
  const P = (x, r, a) => [x, r * Math.cos(a), r * Math.sin(a)];       // cylindrical → xyz (a from +y toward +z)
  const move = EXPLODE_MOVES(d, ex || 0);
  const quad = (pts, color, part) => { const m = move[part]; F.push({ pts: m ? pts.map(m) : pts, color, part }); };
  const cutOut = a => { if (!cut) return false; const t = Math.atan2(Math.sin(a - cutAt), Math.cos(a - cutAt)); return Math.abs(t) < CUT_HALF; };
  // cylinder shell between radii rIn and rOut from x0 to x1, angles optionally cut
  const shell = (x0, x1, rIn, rOut, color, part, cuttable, nSeg) => {
    const n = nSeg || ISO_SEGMENTS;
    for (let i = 0; i < n; i++) {
      const a0 = i * TWO_PI / n, a1 = (i + 1) * TWO_PI / n;
      if (cuttable && cutOut((a0 + a1) / 2)) continue;
      for (let j = 0; j < AXIAL_SPLIT; j++) {
        const xa = x0 + (x1 - x0) * j / AXIAL_SPLIT, xb = x0 + (x1 - x0) * (j + 1) / AXIAL_SPLIT;
        quad([P(xa, rOut, a0), P(xb, rOut, a0), P(xb, rOut, a1), P(xa, rOut, a1)], color, part);
        if (rIn > 0) quad([P(xa, rIn, a1), P(xb, rIn, a1), P(xb, rIn, a0), P(xa, rIn, a0)], color, part);
      }
      for (const x of [x0, x1]) quad(rIn > 0 ? [P(x, rIn, a0), P(x, rOut, a0), P(x, rOut, a1), P(x, rIn, a1)] : [P(x, 0, 0), P(x, rOut, a0), P(x, rOut, a1)], color, part);
    }
    if (cuttable && cut) for (const a of [cutAt - CUT_HALF, cutAt + CUT_HALF]) quad([P(x0, rIn, a), P(x1, rIn, a), P(x1, rOut, a), P(x0, rOut, a)], color, part);
  };
  // box in local pole coordinates (radial r, tangential t, axial x) rotated to angle a
  const box = (x0, x1, rA, rB, t0, t1, a, color, part) => {
    const L = (x, r, t) => [x, r * Math.cos(a) - t * Math.sin(a), r * Math.sin(a) + t * Math.cos(a)];
    const v = [[x0, rA, t0], [x1, rA, t0], [x1, rB, t0], [x0, rB, t0], [x0, rA, t1], [x1, rA, t1], [x1, rB, t1], [x0, rB, t1]].map(q => L(...q));
    [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]].forEach(f => quad(f.map(i => v[i]), color, part));
  };
  // frame (cut away toward the viewer)
  shell(-Lf2, Lf2, Rfi, Ro, C.frame, 'Frame', true);
  // poles with shoes and field coils (pole axial length taken as the core length L; not stated in the data)
  for (let p = 0; p < d.P; p++) {
    const a = p * TWO_PI / d.P + ISO_POLE_OFFSET;                      // first pole turned so the cutaway shows one
    if (cut && cutOut(a)) continue;
    box(-L2, L2, r2, Rfi, -hw, hw, a, C.pole, 'Pole');
    const half = d.psi * Math.PI / d.P;
    for (let i = 0; i < 6; i++) {                                     // shoe as a curved segment
      const b0 = a - half + 2 * half * i / 6, b1 = a - half + 2 * half * (i + 1) / 6;
      quad([P(-L2, r1, b0), P(L2, r1, b0), P(L2, r1, b1), P(-L2, r1, b1)], C.pole, 'Pole');
      quad([P(-L2, r2, b1), P(L2, r2, b1), P(L2, r2, b0), P(-L2, r2, b0)], C.pole, 'Pole');
    }
    for (const x of [-L2, L2]) {
      const pts = []; for (let i = 0; i <= 6; i++) pts.push(P(x, r1, a - half + 2 * half * i / 6)); for (let i = 6; i >= 0; i--) pts.push(P(x, r2, a - half + 2 * half * i / 6));
      quad(pts, C.pole, 'Pole');
    }
    // field coil: rectangular ring round the pole body, height h_f above the shoe
    box(-L2 - df, L2 + df, r2, r2 + hf, hw, hw + df, a, C.copper, 'Field coil');
    box(-L2 - df, L2 + df, r2, r2 + hf, -hw - df, -hw, a, C.copper, 'Field coil');
    box(-L2 - df, -L2, r2, r2 + hf, -hw, hw, a, C.copper, 'Field coil');
    box(L2, L2 + df, r2, r2 + hf, -hw, hw, a, C.copper, 'Field coil');
  }
  // armature core with slots (rotates)
  const S = d.S, ws = d.w_s;
  for (let k = 0; k < S; k++) {
    const a0 = theta + k * TWO_PI / S, half = Math.asin(ws / 2 / Ra), a1 = a0 + TWO_PI / S;
    // tooth top surface between slots
    quad([P(-L2, Ra, a0 + half), P(L2, Ra, a0 + half), P(L2, Ra, a1 - half), P(-L2, Ra, a1 - half)], C.teeth, 'Armature core');
    // slot copper at the slot mouth
    quad([P(-L2, Ra - 0.0005, a0 - half), P(L2, Ra - 0.0005, a0 - half), P(L2, Ra - 0.0005, a0 + half), P(-L2, Ra - 0.0005, a0 + half)], C.copper, 'Armature winding');
    for (const x of [-L2, L2]) {
      quad([P(x, Rs, a0 + half), P(x, Ra, a0 + half), P(x, Ra, a1 - half), P(x, Rs, a1 - half)], C.teeth, 'Armature core');
      quad([P(x, Rs, a0 - half), P(x, Ra, a0 - half), P(x, Ra, a0 + half), P(x, Rs, a0 + half)], C.copper, 'Armature winding');
    }
  }
  for (const x of [-L2, L2]) for (let i = 0; i < ISO_SEGMENTS; i++) {
    const a0 = theta + i * TWO_PI / ISO_SEGMENTS, a1 = theta + (i + 1) * TWO_PI / ISO_SEGMENTS;
    quad([P(x, d.D_bore / 2, a0), P(x, Rs, a0), P(x, Rs, a1), P(x, d.D_bore / 2, a1)], C.core, 'Armature core');
  }
  // end windings (schematic copper bands; overhang assumed)
  shell(-L2 - ow, -L2, Rs + d.d_s * 0.1, Ra - 0.001, C.copper, 'End winding (schematic)', false, 36);
  shell(L2, L2 + ow, Rs + d.d_s * 0.1, Ra - 0.001, C.copper, 'End winding (schematic)', false, 36);
  // commutator: bars (rotate) on a riser
  const nb = Math.min(D.w.C, 120), barAng = TWO_PI / D.w.C;
  for (let b = 0; b < nb; b++) {
    const a0 = theta + b * barAng, a1 = a0 + barAng * 0.85;
    quad([P(cx0, d.D_comm / 2, a0), P(cx1, d.D_comm / 2, a0), P(cx1, d.D_comm / 2, a1), P(cx0, d.D_comm / 2, a1)], C.commBar, 'Commutator');
    quad([P(cx0, d.D_comm / 2 - 0.0005, a1), P(cx1, d.D_comm / 2 - 0.0005, a1), P(cx1, d.D_comm / 2 - 0.0005, a0 + barAng), P(cx0, d.D_comm / 2 - 0.0005, a0 + barAng)], C.mica, 'Commutator');
  }
  shell(cx0, cx1, d.D_comm_bore / 2, d.D_comm / 2 - 0.0008, C.commBar, 'Commutator', false, 36);
  shell(cx0, cx1, Rsh, d.D_comm_bore / 2, C.hub, 'Commutator', false, 36);   // hub filling the bore (not in the data)
  // brushes on the interpolar axes, 8 mm along the circumference × 12.5 mm along the axis
  for (let p = 0; p < d.brushArms; p++) {
    const a = p * TWO_PI / d.brushArms + ISO_POLE_OFFSET + Math.PI / d.P; // midway between neighbouring poles
    const xm = (cx0 + cx1) / 2;
    box(xm - d.w_brush / 2, xm + d.w_brush / 2, d.D_comm / 2, d.D_comm / 2 + ASSUMED.brushHeight_m * d.scale, -d.t_brush / 2, d.t_brush / 2, a, C.brush, 'Brush');
  }
  // shaft and bearings
  const Rj = d.d_b / 2;                                               // journal = bearing bore; step at the bearing face (assumed)
  shell(-bx + layoutOf(d).bearingWidth_m / 2, bx - layoutOf(d).bearingWidth_m / 2, 0, Rsh, C.shaft, 'Shaft', false, 24);
  shell(sh0, -bx + layoutOf(d).bearingWidth_m / 2, 0, Rj, C.shaft, 'Shaft', false, 24);
  shell(bx - layoutOf(d).bearingWidth_m / 2, sh1, 0, Rj, C.shaft, 'Shaft', false, 24);
  for (const x of [-bx, bx]) shell(x - layoutOf(d).bearingWidth_m / 2, x + layoutOf(d).bearingWidth_m / 2, Rj, d.d_b / 2 * ASSUMED.bearingOD_factor, C.bearing, 'Bearing (schematic)', false, 36);
  return F;
}

/** Part movements for the exploded view (e = 0 assembled … 1 fully apart): the rotor slides out of the frame, bearings slide off the shaft ends, brushes lift. */
function EXPLODE_MOVES(d, e) {
  if (!e) return {};
  const rotorOut = -e * (d.L_fr + EXPLODE.rotorClear_m), brushUp = e * EXPLODE.brushLift_m, brgOff = e * EXPLODE.bearingSlide_m;
  const shiftX = dx => q => [q[0] + dx, q[1], q[2]];
  const radial = dr => q => { const r = Math.hypot(q[1], q[2]) || 1; return [q[0], q[1] * (r + dr) / r, q[2] * (r + dr) / r]; };
  const rotor = shiftX(rotorOut);
  return { 'Armature core': rotor, 'Armature winding': rotor, 'End winding (schematic)': rotor, 'Commutator': rotor, 'Shaft': rotor,
    'Brush': q => radial(brushUp)(q),
    'Bearing (schematic)': q => [q[0] + rotorOut + Math.sign(q[0]) * brgOff, q[1], q[2]] };
}

/** Project and paint the model; returns label anchors in px. */
function drawIso(ctx, D, theta, view, cut) {
  const az = view.az * DEG, el = view.el * DEG;
  const cutAt = Math.atan2(Math.cos(az) * Math.cos(el), Math.sin(el));  // world angle (from +y toward +z) facing the viewer
  const F = buildModel(D, theta, cut, cutAt, view.explode);
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  // world (x along shaft, y up, z toward viewer) → view: rotate about y by az, then about x by el
  const V = ([x, y, z]) => { const x1 = ca * x + sa * z, z1 = -sa * x + ca * z; return [x1, ce * y - se * z1, se * y + ce * z1]; };
  const span = D.d.L_shaft * 1.05 + (view.explode || 0) * (D.d.L_fr + EXPLODE.rotorClear_m + EXPLODE.bearingSlide_m);
  const scale = Math.min(ISO_W * 0.72 / span, ISO_H * 0.8 / (D.gm.D_o * 1.25));
  const ox = ISO_W * 0.40 + (view.explode || 0) * ISO_W * 0.12, oy = ISO_H * 0.52;
  const prj = ([x, y]) => [ox + x * scale, oy - y * scale];
  const items = F.map(f => {
    const v = f.pts.map(V);
    const cz = v.reduce((s, q) => s + q[2], 0) / v.length;
    const e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], e2 = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const nl = Math.hypot(...n) || 1; n = n.map(c => c / nl);
    return { v, cz, n, f };
  }).sort((a, b) => a.cz - b.cz);
  ctx.clearRect(0, 0, ISO_W, ISO_H);
  const ll = Math.hypot(...LIGHT);
  const anchors = {};
  for (const it of items) {
    const lit = Math.abs((it.n[0] * LIGHT[0] + it.n[1] * LIGHT[1] + it.n[2] * LIGHT[2]) / ll);
    const k = SHADE_MIN + (1 - SHADE_MIN) * lit;
    ctx.beginPath();
    it.v.forEach((q, i) => { const [px, py] = prj(q); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
    ctx.closePath();
    ctx.fillStyle = shade(it.f.color, k); ctx.fill();
    ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(20,30,40,0.35)'; ctx.stroke();
    const cen = it.v.reduce((a, q) => [a[0] + q[0] / it.v.length, a[1] + q[1] / it.v.length], [0, 0]);
    const [px, py] = prj(cen);
    if (!anchors[it.f.part] || it.cz > anchors[it.f.part].z) anchors[it.f.part] = { x: px, y: py, z: it.cz };
  }
  return anchors;
}

/** Multiply a #rrggbb colour by k. */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

/** Leader labels in a right-hand column for the isometric parts. */
function isoLabels(ctx, anchors) {
  const order = ['Frame', 'Pole', 'Field coil', 'Armature core', 'Armature winding', 'End winding (schematic)', 'Commutator', 'Brush', 'Shaft', 'Bearing (schematic)'];
  const x = ISO_W - 190; let y = 40;
  ctx.font = FONT_PX + 'px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const names = order.filter(n => anchors[n]).sort((p, q) => anchors[p].y - anchors[q].y);   // top to bottom, so leaders do not cross
  for (const name of names) {
    const a = anchors[name];
    ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(x - 6, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(a.x, a.y, 2.2, 0, TWO_PI); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.ink; ctx.fillText(name, x, y); y += 26;
  }
}
// ── END ISOMETRIC ────────────────────────────────────────────────────────────────────────────────

// ── LONGITUDINAL SECTION ─────────────────────────────────────────────────────────────────────────
/** Filled, hatched rectangle in canvas px (section convention: cut material is hatched). */
function hatchRect(ctx, x0, y0, x1, y1, fill, dir, dashed) {
  const xa = Math.min(x0, x1), ya = Math.min(y0, y1), w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(xa, ya, w, h);
  if (dashed) { ctx.setLineDash([5, 4]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); return; }
  ctx.fillStyle = fill; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(21,32,43,0.45)'; ctx.lineWidth = 0.7; ctx.beginPath();
  for (let k = -h; k < w + h; k += HATCH_PX) { ctx.moveTo(xa + k, ya + (dir > 0 ? h : 0)); ctx.lineTo(xa + k + h, ya + (dir > 0 ? 0 : h)); }
  ctx.stroke(); ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(xa, ya, w, h);
}

/** Dimension line with arrows at both ends; the label is drawn separately with dimText. */
function dimLine(ctx, x0, y0, x1, y1) {
  ctx.strokeStyle = C.accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const ang = Math.atan2(y1 - y0, x1 - x0);
  arrowHead(ctx, x1, y1, ang, 7, C.accent); arrowHead(ctx, x0, y0, ang + Math.PI, 7, C.accent);
}

/** Dimension text on a white backing; align 'left', 'right' or 'center' about x, one line per array entry. */
function dimText(ctx, lines, x, y, align) {
  ctx.font = FONT_PX + 'px Arial, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((t, i) => {
    const tw = ctx.measureText(t).width, tx = align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x, ty = y + i * (FONT_PX + 3);
    ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(tx - 3, ty - 8, tw + 6, 16);
    ctx.fillStyle = C.accent; ctx.fillText(t, tx, ty);
  });
}

/** Thin extension line from a feature to its dimension line. */
function extLine(ctx, x0, y0, x1, y1) { ctx.strokeStyle = 'rgba(31,95,168,0.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }

/** Longitudinal section through the shaft axis and the axes of two opposite poles, to scale, from the design's own sizes. */
function drawAxial(ctx, D) {
  const { d, gm, fc } = D;
  const H = AX_H, CY = AX_CY;
  const Ro = gm.D_o / 2, Rfi = Ro - d.t_y, Ra = d.D / 2, Rs = Ra - d.d_s, Rsh = d.d_shaft / 2, Rcb = d.D_bore / 2;
  const r1 = Ra + d.g, r2 = r1 + d.t_shoe, L2 = d.L / 2, Lf2 = d.L_fr / 2, df = fc.d_f, hf = d.h_f, ow = layoutOf(d).endWindingOverhang_m;
  const cx0 = L2 + ow + layoutOf(d).commGap_m, cx1 = cx0 + d.L_comm, bx = d.bearingSpan / 2, bw = layoutOf(d).bearingWidth_m / 2;
  const Rb = d.d_b / 2, RbO = Rb * ASSUMED.bearingOD_factor, Rc = d.D_comm / 2, Rcbore = d.D_comm_bore / 2;
  const rTop = Math.max(Ro, r2 + hf);
  const s = Math.min((AX_LABEL_X - 60 - AX_LEFT) / d.L_shaft, (CY - 40) / rTop);       // px per metre, one scale for both axes
  const X = x => AX_LEFT + (x + d.L_shaft / 2) * s, Y = r => CY - r * s;
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, AX_W, H);
  const both = (fnc) => { fnc(1); fnc(-1); };                                           // upper and lower halves (mirror about the axis)
  const anchors = {};
  // shaft: d_shaft between the bearings, stepped to the bearing bore d_b at the journals (step position assumed at the bearing face)
  hatchRect(ctx, X(-bx + bw), Y(Rsh), X(bx - bw), Y(-Rsh), C.shaft, 1);
  hatchRect(ctx, X(-d.L_shaft / 2), Y(Rb), X(-bx + bw), Y(-Rb), C.shaft, 1);
  hatchRect(ctx, X(bx - bw), Y(Rb), X(d.L_shaft / 2), Y(-Rb), C.shaft, 1);
  anchors['Shaft'] = [X(bx + 0.03), Y(Rb * 0.5)];
  both(k => {
    // frame
    hatchRect(ctx, X(-Lf2), Y(k * Rfi), X(Lf2), Y(k * Ro), C.frame, 1);
    // pole body and shoe (pole axial length taken as the core length L)
    hatchRect(ctx, X(-L2), Y(k * r2), X(L2), Y(k * Rfi), C.pole, -1);
    hatchRect(ctx, X(-L2), Y(k * r1), X(L2), Y(k * r2), C.pole, -1);
    // field coil sides beyond each pole end
    hatchRect(ctx, X(-L2 - df), Y(k * r2), X(-L2), Y(k * (r2 + hf)), C.copper, 1);
    hatchRect(ctx, X(L2), Y(k * r2), X(L2 + df), Y(k * (r2 + hf)), C.copper, 1);
    // armature core (laminations) from the core bore to the slot bottom, winding in the slot
    hatchRect(ctx, X(-L2), Y(k * Rcb), X(L2), Y(k * Rs), C.core, -1);
    const slotCut = k > 0 || d.S % 2 === 0;                               // odd S: a slot at the top faces a tooth at the bottom
    hatchRect(ctx, X(-L2), Y(k * Rs), X(L2), Y(k * Ra), slotCut ? C.copper : C.teeth, -1);
    // end windings (overhang assumed) and the riser link to the commutator, schematic
    hatchRect(ctx, X(-L2 - ow), Y(k * (Rs + d.d_s * 0.1)), X(-L2), Y(k * Ra), C.copper, 1);
    hatchRect(ctx, X(L2), Y(k * (Rs + d.d_s * 0.1)), X(L2 + ow), Y(k * Ra), C.copper, 1);
    ctx.strokeStyle = C.copperEdge; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(L2 + ow), Y(k * (Rs + d.d_s * 0.3))); ctx.lineTo(X(cx0 + 0.004), Y(k * (Rc - 0.002))); ctx.stroke();
    // commutator bars on a hub (hub not in the data: drawn schematic, light)
    hatchRect(ctx, X(cx0), Y(k * Rcbore), X(cx1), Y(k * Rc), C.commBar, 1);
    hatchRect(ctx, X(cx0), Y(k * Rsh), X(cx1), Y(k * Rcbore), C.hub, -1);
    // bearings (schematic)
    for (const x of [-bx, bx]) hatchRect(ctx, X(x - bw), Y(k * Rb), X(x + bw), Y(k * RbO), C.bearing, -1);
    // air gap along the pole face, marked (at least GAP_MARK_PX wide)
    ctx.fillStyle = C.gap; ctx.fillRect(X(-L2), Y(k * (Ra + d.g / 2)) - Math.max(d.g * s, GAP_MARK_PX) / 2, X(L2) - X(-L2), Math.max(d.g * s, GAP_MARK_PX));
  });
  // brush: the brushes sit midway between the poles, behind this section plane, so drawn dashed
  hatchRect(ctx, X((cx0 + cx1) / 2 - d.w_brush / 2), Y(Rc), X((cx0 + cx1) / 2 + d.w_brush / 2), Y(Rc + ASSUMED.brushHeight_m * d.scale), null, 0, true);
  // centre line
  ctx.save(); ctx.setLineDash([14, 4, 3, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(X(-d.L_shaft / 2) - 10, CY); ctx.lineTo(X(d.L_shaft / 2) + 10, CY); ctx.stroke(); ctx.restore();
  Object.assign(anchors, {
    'Frame': [X(-Lf2 * 0.4), Y(Ro - d.t_y / 2)], 'Pole and shoe': [X(-L2 * 0.2), Y(r2 + (Rfi - r2) / 2)], 'Field coil': [X(L2 + df / 2), Y(r2 + hf * 0.6)],
    'Armature core (laminated)': [X(L2 * 0.3), Y(Rcb + (Rs - Rcb) / 2)], 'Armature winding in a slot': [X(L2 * 0.6), Y(Rs + d.d_s / 2)],
    'End winding (schematic)': [X(L2 + ow / 2), Y(Ra - d.d_s * 0.3)], 'Commutator bars': [X((cx0 + cx1) / 2 + d.L_comm * 0.3), Y(Rcbore + (Rc - Rcbore) / 2)],
    'Commutator hub (schematic)': [X(cx1 - 0.004), Y(Rsh + (Rcbore - Rsh) * 0.8)], 'Brush (behind the section, dashed)': [X((cx0 + cx1) / 2), Y(Rc + ASSUMED.brushHeight_m * d.scale * 0.7)],
    'Bearing (schematic)': [X(bx), Y(Rb + (RbO - Rb) / 2)], 'Air gap': [X(L2 * 0.7), Y(Ra + d.g / 2)]
  });
  // leader labels, sorted top to bottom so leaders do not cross
  ctx.font = FONT_PX + 'px Arial, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const names = Object.keys(anchors).sort((p, q) => anchors[p][1] - anchors[q][1]);
  const y0 = 30, step = Math.min(AX_LABEL_STEP_MAX, (CY + 40 - y0) / (names.length - 1));
  names.forEach((n, i) => {
    const [ax, ay] = anchors[n], ly = y0 + i * step;
    ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(AX_LABEL_X - 6, ly); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay, 2.2, 0, TWO_PI); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillText(n === 'Air gap' ? 'Air gap g = ' + mmIn(d.g, 1) : n, AX_LABEL_X, ly);
  });
  // diameters: frame outside diameter near the shaft end, armature D left of the end winding, commutator right of it
  const xDo = AX_LEFT + 18, xD = X(-L2 - ow) - 0.02 * s, xC = X(cx1) + 0.012 * s;
  extLine(ctx, X(-Lf2), Y(Ro), xDo - 6, Y(Ro)); extLine(ctx, X(-Lf2), Y(-Ro), xDo - 6, Y(-Ro));
  dimLine(ctx, xDo, Y(Ro), xDo, Y(-Ro));
  dimText(ctx, ['frame Ø ' + mmIn(gm.D_o)], xDo - 8, Y(Ro) - 14, 'left');
  extLine(ctx, X(-L2 - ow), Y(Ra), xD - 6, Y(Ra)); extLine(ctx, X(-L2 - ow), Y(-Ra), xD - 6, Y(-Ra));
  dimLine(ctx, xD, Y(Ra), xD, Y(-Ra));
  dimText(ctx, ['armature Ø D', mmIn(d.D)], Math.min(xD, X(-L2 - df)) - 6, Y(Ra) - 22, 'right');
  extLine(ctx, X(cx1), Y(Rc), xC + 6, Y(Rc)); extLine(ctx, X(cx1), Y(-Rc), xC + 6, Y(-Rc));
  dimLine(ctx, xC, Y(Rc), xC, Y(-Rc));
  dimText(ctx, ['commutator Ø ' + mmIn(d.D_comm)], X(cx0) + 4, Y(-Rc) + 14, 'left');
  // lengths (stacked rows under the drawing)
  const rows = [['core L = ' + mmIn(d.L), -L2, L2], ['frame ' + mmIn(d.L_fr), -Lf2, Lf2], ['commutator ' + mmIn(d.L_comm), cx0, cx1],
    ['bearing span ' + mmIn(d.bearingSpan), -bx, bx], ['shaft ' + mmIn(d.L_shaft), -d.L_shaft / 2, d.L_shaft / 2]];
  rows.forEach(([lab, a, b], i) => {
    const yy = Y(-rTop) + 22 + i * AX_DIM_ROW;
    extLine(ctx, X(a), Y(-Rsh) + 2, X(a), yy + 5); extLine(ctx, X(b), Y(-Rsh) + 2, X(b), yy + 5);
    dimLine(ctx, X(a), yy, X(b), yy); dimText(ctx, [lab], (X(a) + X(b)) / 2, yy, 'center');
  });
  text(ctx, 'Scale ' + fx(s / MM, 2) + ' px per mm, both axes', AX_LABEL_X, AX_H - 20, FONT_PX, 'left', C.muted);
  return { s, D_mm: d.D * MM, Do_mm: gm.D_o * MM };
}
// ── END LONGITUDINAL SECTION ─────────────────────────────────────────────────────────────────────

// ── SHAFT, BEARINGS, FAN AND HOUSING ─────────────────────────────────────────────────────────────
/** Shaft as a beam on two bearings: statics, bending moment, deflected shape (both loads), engine shaft values; pole-bolt load. */
function mechNow(D) {
  const { d, op, gm, ch } = D;
  const sv = shaftValues(d, op);
  const l = d.bearingSpan, a = d.beltOverhang, W = sv.W, F = d.F_belt;   // u measured from the commutator-end bearing A (u = 0) to the drive-end bearing B (u = l); belt at u = l + a
  const R_B = (W * l / 2 + F * (l + a)) / l, R_A = W + F - R_B;          // N, upward positive; loads act downward (belt pull taken downward, worst case, assumed)
  /** Bending moment (N·m) at u, sagging positive. */
  const Mof = u => u <= l / 2 ? R_A * u : (u <= l ? R_A * u - W * (u - l / 2) : -F * (l + a - u));
  const EI = E_SHAFT_PA * Math.PI * Math.pow(d.d_shaft, SHAFT_I_EXPONENT) / SHAFT_I_DIVISOR; // uniform shaft at d_shaft (steps ignored, as in the tool)
  const n = BEAM_STEPS, h = (l + a) / n, u = [], M = [], Y = [0], S = [0];
  for (let i = 0; i <= n; i++) { u.push(i * h); M.push(Mof(i * h)); }
  for (let i = 1; i <= n; i++) { S.push(S[i - 1] + (M[i - 1] + M[i]) / 2 * h / EI); Y.push(Y[i - 1] + (S[i - 1] + S[i]) / 2 * h); } // y'' = M/EI, y up
  const iB = Math.round(l / h), c = -Y[iB] / l;                           // slope that puts y = 0 at bearing B
  const y = Y.map((v, i) => v + c * u[i]);
  const yMid = y[Math.round(l / 2 / h)];
  const { pull, poleWeight, boltLoad, boltStress } = poleBolts(d, op, gm, ch.boltsPerPole, ch.boltSize); // engine: pull + weight shared by the bolts
  return { sv, l, a, W, F, R_A, R_B, M_B: -F * a, M_mid: R_A * l / 2, M_design: sv.M, u, M, y, yMid, EI, pull, poleWeight, boltLoad, boltStress,
    frame: frameSize(d, gm), P_bearing: op.losses.P_bearing, P_fan: op.losses.P_fan };
}

/** Arrow from (x0,y0) to (x1,y1) with a head at the end. */
function arrow(ctx, x0, y0, x1, y1, color, lw) {
  ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  arrowHead(ctx, x1, y1, Math.atan2(y1 - y0, x1 - x0), ARROW_PX, color);
}

/** Shaft diagram: profile to scale, loads and reactions, bending moment, deflected shape (exaggerated, stated). */
function drawShaft(ctx, D, m) {
  const { d } = D, bx = d.bearingSpan / 2, Ls = d.L_shaft, bw = layoutOf(d).bearingWidth_m / 2, ow = layoutOf(d).endWindingOverhang_m;
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, SH_W, SH_H);
  const left = 60, right = SH_W - 60, y1 = 150, half = 120;
  const s = Math.min((right - left) / Ls, half / (d.D / 2));           // px per metre, same on both axes in the profile
  const X = z => (left + right) / 2 + z * s, Y = r => y1 - r * s;       // z: 0 at mid-span, + toward the commutator end
  const Xu = u => X(bx - u);                                            // beam coordinate u from bearing A (commutator end)
  const title = (t, y) => text(ctx, t, 12, y, FONT_PX + 1, 'left', C.ink, true);
  title('Shaft and what it carries (to scale: ' + fx(s / MM, 2) + ' px per mm)', 16);
  // core, end windings and commutator in outline; shaft hatched; bearings; fan and pulley dashed (not in the data)
  ctx.save(); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([5, 3]);
  ctx.strokeRect(X(-d.L / 2), Y(d.D / 2), d.L * s, d.D * s);
  const cx0 = d.L / 2 + ow + layoutOf(d).commGap_m; ctx.strokeRect(X(cx0), Y(d.D_comm / 2), d.L_comm * s, d.D_comm * s);
  const fz = -(d.L / 2 + ow + FAN_DRAW.gap_m), fr = FAN_DRAW.r_frac * d.D; ctx.strokeRect(X(fz - FAN_DRAW.w_m), Y(fr), FAN_DRAW.w_m * s, 2 * fr * s);
  const pz = -bx - m.a; ctx.strokeRect(X(pz - PULLEY_DRAW.w_m / 2), Y(PULLEY_DRAW.d_m / 2), PULLEY_DRAW.w_m * s, PULLEY_DRAW.d_m * s);
  ctx.restore();
  hatchRect(ctx, X(-bx + bw), Y(d.d_shaft / 2), X(bx - bw), Y(-d.d_shaft / 2), C.shaft, 1);
  hatchRect(ctx, X(-Ls / 2), Y(d.d_b / 2), X(-bx + bw), Y(-d.d_b / 2), C.shaft, 1);
  hatchRect(ctx, X(bx - bw), Y(d.d_b / 2), X(Ls / 2), Y(-d.d_b / 2), C.shaft, 1);
  const RbO = d.d_b / 2 * ASSUMED.bearingOD_factor;
  for (const z of [-bx, bx]) for (const k of [1, -1]) hatchRect(ctx, X(z - bw), Y(k * d.d_b / 2), X(z + bw), Y(k * RbO), C.bearing, -1);
  ctx.font = FONT_PX + 'px Arial, sans-serif';
  text(ctx, 'armature core', X(0), Y(d.D / 2) - 8, FONT_PX, 'center', C.muted);
  text(ctx, 'commutator', X(cx0 + d.L_comm / 2), Y(d.D_comm / 2) - 8, FONT_PX, 'center', C.muted);
  text(ctx, 'fan', X(fz - FAN_DRAW.w_m / 2), Y(fr) - 8, FONT_PX, 'center', C.muted);
  text(ctx, 'pulley', X(pz), Y(PULLEY_DRAW.d_m / 2) - 8, FONT_PX, 'center', C.muted);
  text(ctx, 'B: drive-end bearing', X(-bx), Y(-RbO) + 16, FONT_PX, 'center', C.ink);
  text(ctx, 'A: commutator-end bearing', X(bx), Y(-RbO) + 16, FONT_PX, 'center', C.ink);
  // loads band
  const yb = 345;
  title('Loads on the shaft (N)', yb - 50);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Xu(0), yb); ctx.lineTo(Xu(m.l + m.a), yb); ctx.stroke();
  for (const u of [0, m.l]) { ctx.fillStyle = C.bearing; ctx.beginPath(); ctx.moveTo(Xu(u), yb + 2); ctx.lineTo(Xu(u) - 9, yb + 16); ctx.lineTo(Xu(u) + 9, yb + 16); ctx.closePath(); ctx.fill(); }
  arrow(ctx, Xu(m.l / 2), yb - 42, Xu(m.l / 2), yb - 3, C.outC);
  text(ctx, 'rotor weight W = ' + fx(m.W, 0) + ' N', Xu(m.l / 2) + 8, yb - 30, FONT_PX, 'left', C.outC);
  arrow(ctx, Xu(m.l + m.a), yb - 42, Xu(m.l + m.a), yb - 3, C.outC);
  text(ctx, 'belt pull ' + fx(m.F, 0) + ' N', Xu(m.l + m.a) + 8, yb - 30, FONT_PX, 'left', C.outC);
  for (const [u, R, nm] of [[0, m.R_A, 'R_A'], [m.l, m.R_B, 'R_B']]) {
    const up = R >= 0; arrow(ctx, Xu(u), up ? yb + 62 : yb + 20, Xu(u), up ? yb + 20 : yb + 62, C.inC);
    text(ctx, nm.replace('_', ' ') + ' = ' + fx(R, 0) + ' N' + (up ? ' (up)' : ' (down)'), Xu(u) + (u === 0 ? -10 : 10), yb + 46, FONT_PX, u === 0 ? 'right' : 'left', C.inC);
  }
  // bending-moment band
  const ym = 500, mMax = Math.max(Math.abs(m.M_design), ...m.M.map(Math.abs)), ks = 60 / mMax;
  title('Bending moment M (N·m), sagging drawn up', ym - 85);
  ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(Xu(0), ym); ctx.lineTo(Xu(m.l + m.a), ym); ctx.stroke();
  ctx.fillStyle = 'rgba(122,46,140,0.18)'; ctx.strokeStyle = C.torque; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Xu(0), ym);
  m.u.forEach((u, i) => ctx.lineTo(Xu(u), ym - m.M[i] * ks)); ctx.lineTo(Xu(m.l + m.a), ym); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = C.outC; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Xu(m.l * 0.6), ym + m.M_design * ks); ctx.lineTo(Xu(m.l + m.a), ym + m.M_design * ks); ctx.stroke(); ctx.restore();
  text(ctx, 'the tool\u2019s shaft-size moment 1.5 × belt pull × overhang = ' + fx(m.M_design, 1) + ' N·m', Xu(m.l * 0.6) + 6, ym + m.M_design * ks + 14, FONT_PX, 'left', C.outC);
  text(ctx, 'M = ' + fx(m.M_B, 1) + ' N·m at B', Xu(m.l) - 8, ym - m.M_B * ks + 4, FONT_PX, 'right', C.torque);
  text(ctx, 'M = ' + fx(m.M_mid, 1) + ' N·m at mid-span', Xu(m.l / 2), ym - Math.max(0, m.M_mid) * ks - 10, FONT_PX, 'center', C.torque);
  // deflected-shape band (exaggerated, stated)
  const yd = 700, yAbs = Math.max(...m.y.map(Math.abs)), kd = DEFL_DRAW_PX / yAbs;
  title('Deflected shape, drawn ' + fx(kd / s, 0) + ' times larger than real', yd - 75);
  ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(Xu(0), yd); ctx.lineTo(Xu(m.l + m.a), yd); ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.lineWidth = 2.5; ctx.beginPath(); m.u.forEach((u, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, Xu(u), yd - m.y[i] * kd)); ctx.stroke();
  for (const u of [0, m.l]) { ctx.fillStyle = C.bearing; ctx.beginPath(); ctx.moveTo(Xu(u), yd + 2); ctx.lineTo(Xu(u) - 8, yd + 14); ctx.lineTo(Xu(u) + 8, yd + 14); ctx.closePath(); ctx.fill(); }
  const mid = Math.round(m.u.length / (1 + m.a / m.l) / 2);
  text(ctx, 'at the core: ' + fx(Math.abs(m.yMid) * UM, 1) + ' µm ' + (m.yMid >= 0 ? 'up' : 'down') + ' (limit ' + fx(m.sv.deltaLimit * UM, 0) + ' µm = 10 % of the gap, starting value)', Xu(m.u[mid]), yd + 32, FONT_PX, 'center', C.accent);
  text(ctx, 'at the pulley: ' + fx(Math.abs(m.y[m.y.length - 1]) * UM, 1) + ' µm ' + (m.y[m.y.length - 1] >= 0 ? 'up' : 'down'), Xu(m.l + m.a), yd - m.y[m.y.length - 1] * kd + (m.y[m.y.length - 1] < 0 ? 18 : -10), FONT_PX, 'center', C.accent);
}

/** Critical-speed line: rated, overspeed and required speeds against the first critical speed. */
function drawCrit(ctx, D, m) {
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, CRIT_W, CRIT_H);
  const n = D.op.n, over = OVERSPEED_FACTOR * n, req = m.sv.nCritRequired, nc = m.sv.nCrit;
  const top = Math.max(nc, req) * 1.12, x0 = 30, x1 = CRIT_W - 30, yA = 95, X = v => x0 + v / top * (x1 - x0);
  const ok = nc >= req;
  ctx.fillStyle = ok ? 'rgba(29,107,58,0.14)' : 'rgba(179,38,30,0.14)'; ctx.fillRect(X(Math.min(req, nc)), yA - 14, Math.abs(X(nc) - X(req)), 28);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, yA); ctx.lineTo(x1, yA); ctx.stroke();
  /** One marked speed: tick on the line, label on its own row (rows above and below keep labels apart). */
  const tick = (v, lab, col, row, bold) => { const yl = row < 0 ? yA - 22 + (row + 1) * 20 : yA + 30 + (row - 1) * 20;
    ctx.strokeStyle = col; ctx.lineWidth = bold ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(X(v), Math.min(yA - 14, yl + 4)); ctx.lineTo(X(v), Math.max(yA + 14, yl - 12)); ctx.stroke();
    const right = X(v) > x1 - 140; text(ctx, lab, X(v) + (right ? -4 : 4), yl, FONT_PX, right ? 'right' : 'left', col, bold); };
  tick(n, 'running ' + fx(n, 0), C.ink, -3); tick(over, 'overspeed test ' + fx(over, 0), C.muted, -2);
  tick(req, 'required for the critical speed ' + fx(req, 0), C.outC, -1); tick(nc, 'critical ' + fx(nc, 0), ok ? '#1d6b3a' : C.outC, 1, true);
  text(ctx, 'speed, rpm (0 at the left)', x0, CRIT_H - 10, FONT_PX, 'left', C.muted);
}

/** Bearing close-up: half-section of a deep-groove ball bearing on the journal (bore from the design; other sizes assumed). */
function drawBearing(ctx, D) {
  const { d } = D; ctx.fillStyle = C.white; ctx.fillRect(0, 0, BRG_W, BRG_H);
  const Rb = d.d_b / 2, Ro = Rb * ASSUMED.bearingOD_factor, w = layoutOf(d).bearingWidth_m, t = (Ro - Rb) * 0.22, rb = (Ro - Rb) * 0.3;
  const s = 140 / Ro, cx = 110, ya = BRG_H - 40, X = z => cx + z * s, Y = r => ya - r * s;
  hatchRect(ctx, X(-w), Y(Rb), X(w), Y(0), C.shaft, 1);
  for (const [r0, r1] of [[Rb, Rb + t], [Ro - t, Ro]]) hatchRect(ctx, X(-w / 2), Y(r0), X(w / 2), Y(r1), C.bearing, -1);
  ctx.fillStyle = '#e7ebef'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(0), Y((Rb + Ro) / 2), rb * s, 0, TWO_PI); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.setLineDash([14, 4, 3, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(10, ya); ctx.lineTo(BRG_W - 10, ya); ctx.stroke(); ctx.restore();
  const code = d.d_b * MM >= 20 ? '62' + String(Math.round(d.d_b * MM / 5)).padStart(2, '0') : '62xx';
  text(ctx, 'Deep-groove ball bearing, size ' + code, BRG_W / 2, 18, FONT_PX, 'center', C.ink, true);
  text(ctx, 'bore ' + fx(d.d_b * MM, 0) + ' mm', X(w) + 8, Y(Rb) + 4, FONT_PX, 'left', C.ink);
  text(ctx, '(design)', X(w) + 8, Y(Rb) + 20, FONT_PX, 'left', C.ink);
  text(ctx, 'outside Ø ' + fx(2 * Ro * MM, 0) + ' mm', X(w / 2) + 8, Y(Ro) + 4, FONT_PX, 'left', C.muted);
  text(ctx, '(assumed)', X(w / 2) + 8, Y(Ro) + 20, FONT_PX, 'left', C.muted);
  text(ctx, 'width ' + fx(w * MM, 0) + ' mm (assumed)', cx, Y(Ro) - 12, FONT_PX, 'center', C.muted);
  text(ctx, 'shaft axis', BRG_W - 12, ya + 16, FONT_PX, 'right', C.muted);
}

/** Fan loss against speed (fan law, n³), with this design's running point; the fan is locked (ruling 17 Dec 2026). */
function drawFan(ctx, D) {
  const { d, op } = D; ctx.fillStyle = C.white; ctx.fillRect(0, 0, FAN_W, FAN_H);
  const nTop = FAN_CHART_HEADROOM * Math.max(FAN_CHART_SPEED_FACTOR * d.n_rated_rpm, op.n), pTop = fanLoss(d, nTop) * 1.05, x0 = 60, x1 = FAN_W - 20, y0 = FAN_H - 40, y1 = 20;
  const X = n => x0 + n / nTop * (x1 - x0), Y = p => y0 - p / pTop * (y0 - y1);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const n = nTop * i / 60; (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(n), Y(fanLoss(d, n))); } ctx.stroke();
  ctx.fillStyle = C.outC; ctx.beginPath(); ctx.arc(X(op.n), Y(op.losses.P_fan), 5, 0, TWO_PI); ctx.fill();
  text(ctx, fx(op.losses.P_fan, 1) + ' W at ' + fx(op.n, 0) + ' rpm (this design)', X(op.n) - 10, Y(op.losses.P_fan) - 10, FONT_PX, 'right', C.outC);
  for (const n of ticks(0, nTop, FAN_CHART_TICKS)) if (n <= nTop) text(ctx, fx(n, 0), X(n), y0 + 16, FONT_PX, 'center', C.muted);
  text(ctx, 'speed n, rpm', x1, y0 + 32, FONT_PX, 'right', C.muted);
  for (const p of ticks(0, pTop, FAN_CHART_TICKS)) if (p <= pTop) text(ctx, String(p), x0 - 8, Y(p) + 4, FONT_PX, 'right', C.muted);
  text(ctx, 'fan loss, W', x0 + 6, y1, FONT_PX, 'left', C.muted);
}

/** End view from the drive end: frame on its feet, poles bolted through the frame, end-shield bolts and drip-proof openings (schematic where not in the data). */
function drawEnd(ctx, D, m) {
  const { d, gm } = D; ctx.fillStyle = C.white; ctx.fillRect(0, 0, END_W, END_H);
  const Ro = gm.D_o / 2, Rfi = Ro - d.t_y, Ra = d.D / 2, r1 = Ra + d.g, r2 = r1 + d.t_shoe;
  const fr = m.frame.frame || m.frame.largest, H = fr.height_m;
  const s = Math.min(200 / Ro, (END_H - 110) / (Ro + H)), cx = 340, cy = 50 + Ro * s;
  const P = (r, a) => [cx + r * s * Math.cos(a), cy - r * s * Math.sin(a)];
  const base = cy + H * s;
  // feet and base (foot size and spacing not in the data: drawn schematic)
  ctx.fillStyle = C.frame + '88'; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
  for (const k of [-1, 1]) { const xf = cx + k * Ro * 0.62 * s, yt = cy + Math.sqrt(Ro * Ro - (Ro * 0.62) ** 2) * s - 4; ctx.beginPath(); ctx.rect(Math.min(xf, xf + k * 0.05 * s), yt, 0.05 * s, Math.max(4, base - yt)); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - Ro * s - 40, base); ctx.lineTo(cx + Ro * s + 40, base); ctx.stroke();
  for (let x = cx - Ro * s - 40; x < cx + Ro * s + 40; x += 10) { ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x - 8, base + 8); ctx.stroke(); }
  // frame ring
  ctx.fillStyle = C.frame; ctx.beginPath(); ctx.arc(cx, cy, Ro * s, 0, TWO_PI); ctx.arc(cx, cy, Rfi * s, 0, TWO_PI, true); ctx.fill('evenodd'); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
  // armature, shaft
  ctx.fillStyle = C.core; ctx.beginPath(); ctx.arc(cx, cy, Ra * s, 0, TWO_PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.shaft; ctx.beginPath(); ctx.arc(cx, cy, d.d_shaft / 2 * s, 0, TWO_PI); ctx.fill();
  // poles with their bolts (one bolt seen per pole; the others lie behind it along the axis)
  const bd = BOLT_DIA_M[D.ch.boltSize];
  for (let k = 0; k < d.P; k++) {
    const a = Math.PI / 2 + k * TWO_PI / d.P, ca = Math.cos(a), sa = Math.sin(a), tx = -sa, ty = -ca;
    const quad = (rA, rB, half) => { const pts = [[rA, -half], [rB, -half], [rB, half], [rA, half]].map(([r, h]) => [cx + r * s * ca + h * s * tx, cy - r * s * sa + h * s * ty]);
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, p[0], p[1])); ctx.closePath(); };
    ctx.fillStyle = C.pole; quad(r2, Rfi, d.w_p / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.pole; quad(r1, r2, d.w_p / 2 + d.t_shoe); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.copper + 'aa'; quad(r2, r2 + d.h_f, d.w_p / 2 + D.fc.d_f); ctx.fill(); ctx.fillStyle = C.pole; quad(r2, Rfi, d.w_p / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; quad(Rfi - 0.6 * (Rfi - r2), Ro + 0.004, bd / 2); ctx.fill();
  }
  // end-shield bolts and drip-proof openings (schematic: number, size and shape not in the data)
  ctx.fillStyle = C.white; ctx.strokeStyle = C.ink;
  for (let k = 0; k < 4; k++) { const [x, y] = P((Ro + Rfi) / 2, Math.PI / 4 + k * Math.PI / 2); ctx.beginPath(); ctx.arc(x, y, 4, 0, TWO_PI); ctx.fill(); ctx.stroke(); }
  for (const a of [-Math.PI / 2 - 1.0, -Math.PI / 2 + 1.0]) arrow(ctx, ...P(Ro + 0.03, a), ...P(Ro + 0.004, a), C.accent, 2);
  // magnetic pull on the top pole
  arrow(ctx, cx + 0.07 * s, cy - (Rfi - 0.01) * s, cx + 0.07 * s, cy - (r1 + 0.005) * s, C.outC, 2.5);
  // labels (right column, leaders)
  const lx = 650; ctx.font = FONT_PX + 'px Arial, sans-serif';
  const lab = [['Frame, ' + fx(d.t_y * MM, 0) + ' mm thick', P((Ro + Rfi) / 2, Math.PI / 5)],
    ['Pole bolt: ' + D.ch.boltsPerPole + ' × ' + D.ch.boltSize + ' per pole', P(Ro - 0.002, Math.PI / 2)],
    ['Magnetic pull ' + fx(m.pull, 0) + ' N per pole', [cx + 0.07 * s, cy - (r2 + (Rfi - r2) * 0.4) * s]],
    ['End-shield bolt (not in the data)', P((Ro + Rfi) / 2, Math.PI / 4)],
    ['Air in at the lower sides (drip-proof, locked)', P(Ro + 0.02, -Math.PI / 2 + 1.0)],
    ['Foot (not in the data)', [cx + Ro * 0.62 * s + 0.025 * s, base - 10]]];
  lab.sort((p, q) => p[1][1] - q[1][1]).forEach(([t, [ax, ay]], i) => {
    const ly = 60 + i * 34; ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lx - 6, ly); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ax, ay, 2.2, 0, TWO_PI); ctx.fill(); text(ctx, t, lx, ly + 4, FONT_PX, 'left', C.ink);
  });
  // shaft height and frame diameter
  const xh = cx - Ro * s - 24; extLine(ctx, cx, cy, xh - 6, cy); dimLine(ctx, xh, cy, xh, base);
  dimText(ctx, ['shaft height', mmIn(H, 0), 'frame ' + fr.name + (m.frame.frame ? '' : ' (largest listed)')], xh - 8, (cy + base) / 2, 'right');
  const yo = 22; extLine(ctx, cx - Ro * s, cy, cx - Ro * s, yo - 6); extLine(ctx, cx + Ro * s, cy, cx + Ro * s, yo - 6); dimLine(ctx, cx - Ro * s, yo, cx + Ro * s, yo);
  dimText(ctx, ['frame Ø ' + mmIn(gm.D_o, 0)], cx, yo, 'center');
  text(ctx, 'Seen from the drive end, end shield removed. Scale ' + fx(s / MM, 2) + ' px per mm.', 20, END_H - 14, FONT_PX, 'left', C.muted);
  if (!m.frame.frame) { text(ctx, 'No listed frame is tall enough:', lx, END_H - 64, FONT_PX, 'left', C.outC); text(ctx, 'frame radius ' + mmIn(Ro, 0) + ' > shaft height.', lx, END_H - 46, FONT_PX, 'left', C.outC); }
}
// ── END SHAFT, BEARINGS, FAN AND HOUSING ─────────────────────────────────────────────────────────

// ── TRY THIS ─────────────────────────────────────────────────────────────────────────────────────
const TRY = Object.freeze({            // "Try this" prompts: task, choices, right choice, reason (numbers are the reference motor's, from the engine)
  run: { q: 'Press Pause and look at the top N pole. Which way does the force push the conductors under it?',
    opts: ['Clockwise', 'Counter-clockwise', 'Straight in toward the shaft'], right: 0,
    why: 'Clockwise. Under the N pole the current comes out of the page and the flux goes into the armature, so F = B I L acts along the rotation. Under each S pole both the current and the flux reverse, so the force there is clockwise too.' },
  gap: { q: 'Set Load to 150 % and look under the N pole centred at 180° (on a 4-pole motor). Which side has the stronger field?',
    opts: ['The left side (the tip where the conductors arrive under the pole)', 'The right side (the tip where they leave)', 'Neither: the curve stays flat'], right: 0,
    why: 'The tip where the conductors arrive. The armature current makes its own MMF X, which adds to the field at that tip and subtracts at the other (F = F_{gt} ∓ X). This is armature reaction, and the score uses the same model.' },
  comm: { q: 'On the reference motor, go to decision 8 and try T_{c} = 6. Does the reactance voltage e_{r} rise or fall?',
    opts: ['It rises', 'It falls', 'It stays the same'], right: 0,
    why: 'It rises, from 0.26 V to about 0.55 V. The coil inductance L_{c} grows as T_{c}², about 4 times, while the motor slows to about 900 rpm so T_{comm} roughly doubles: net about 2 times. Still under the 1.0 V limit for light sparking.' },
  iso: { q: 'Slide Take apart to 100 %. Which part sits on the shaft between the armature and the bearing at the brush end?',
    opts: ['The commutator', 'A field coil', 'The frame'], right: 0,
    why: 'The commutator. The coil ends are joined to its bars, and the brushes ride on it to carry current in and out of the turning armature.' },
  fit: { q: 'On the reference motor, go to decision 11 and try N_{F} = 4,000 turns of AWG 22. Does the field coil still fit?',
    opts: ['No', 'Yes'], right: 0,
    why: 'No. The coil depth d_{f} = N_{F} A_{fw} / (0.5 h_{f}) grows to about 65 mm, so the coil corner reaches past the frame bore and the coil is longer than the frame: both fit checks fail.' },
  shaft: { q: 'Look at the bending-moment band for the reference motor. Where is the bending moment in the shaft largest?',
    opts: ['At the drive-end bearing B, under the belt overhang', 'In the middle, under the armature', 'At the commutator-end bearing A'], right: 0,
    why: 'At bearing B. The belt pull (490 N) acts 60 mm beyond it, so M = 490 × 0.060 = 29.4 N·m there. The belt pull levers the far end down over bearing B and lifts the middle, which is also why the core moves slightly up, not down.' }
});
// ── END TRY THIS ─────────────────────────────────────────────────────────────────────────────────

// ── MOUNT ────────────────────────────────────────────────────────────────────────────────────────
// The machine views as one tab of the tool: a row of sub-views (one open at a time), shared Play, Step,
// speed and load controls, the before-and-after switch while a trial is shown, and the instructor toggle.

const SUBVIEWS = Object.freeze([           // id, button label, question title, "Look for" line
  ['fit', 'Fit and size', 'Does my design fit, and how big is it?', 'the field coils must fit inside the frame, in the bore and along its length.'],
  ['run', 'Running motor', 'Why does the rotor turn this way?', 'every conductor under a N pole carries current out of the page, every one under a S pole into it.'],
  ['gap', 'Field under load', 'What happens to the field under load?', 'under load the field piles up at one tip of each pole and thins at the other.'],
  ['comm', 'Commutation', 'Why do brushes spark?', 'a coil\u2019s current must reverse in the short time the brush shorts it; the faster it must reverse, the bigger the voltage e_{r} that causes sparking.'],
  ['iso', 'Parts (isometric)', 'How do the parts fit together?', 'the commutator at one end of the armature, the brushes riding on it, the field coils wrapped round the poles.'],
  ['shaft', 'Shaft and bearings', 'What does the shaft carry, and how much does it bend?', 'the largest bending moment is at the drive-end bearing, under the belt overhang.'],
  ['end', 'Housing and fasteners', 'What holds the poles in, and what size frame is it?', 'the magnetic pull on each pole, carried by its bolts.']
]);
const ANIMATED = new Set(['run', 'comm', 'iso']);  // sub-views that move while playing
const LEGEND_PARTS = Object.freeze({      // the parts each sub-view draws, for its colour key (v0.8.0)
  fit: ['frame', 'pole', 'copper', 'armature', 'gap', 'comm', 'bearing', 'shaft'], run: ['frame', 'pole', 'copper', 'armature', 'gap', 'shaft'],
  comm: ['comm', 'brush'], iso: ['frame', 'pole', 'copper', 'armature', 'comm', 'brush', 'bearing', 'shaft'], shaft: ['shaft', 'bearing'], end: ['frame', 'pole', 'copper', 'armature', 'shaft']
});
const LOAD_RANGE = [10, 150, 5];          // %, load slider for the views
const VIEW_ANGLE_RANGE = { az: [-80, 80], el: [0, 60] }; // degrees, isometric view sliders
const MAX_FRAME_DT_S = 0.1;               // longest animation step taken from one frame, s

const mv = {                               // view state kept across redraws of the page
  sub: 'fit', playing: false, slow: SLOW_DEFAULT, theta: 0, clock: 0, last: 0, raf: 0, load: PER_CENT,
  show: { currents: true, flux: true, brushes: true, torque: true }, view: { az: -35, el: 22, explode: 0 }, cut: true,
  which: 'after', instructor: false, cv: {}, D: null, started: false
};

/** Size a canvas for crisp drawing at the device pixel ratio; it is shown at most w px wide and keeps its proportions. */
function hiDpi(cv, w, h) {
  const r = window.devicePixelRatio || 1;
  cv.width = Math.round(w * r); cv.height = Math.round(h * r);
  cv.style.maxWidth = w + 'px'; cv.style.width = '100%'; cv.style.aspectRatio = w + ' / ' + h;
  const ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); return ctx;
}

/** A canvas element with a text alternative, registered under a key for redraws. */
function canvas(key, w, h, label) {
  const cv = el('canvas', { role: 'img', 'aria-label': label });
  mv.cv[key] = { ctx: hiDpi(cv, w, h), el: cv };
  return cv;
}

/** The design the views draw: a tool result at the views' load, or with op null and a reason when it does not run there. */
function viewDesign(r) {
  const D = { d: r.d, gm: r.gm, w: r.w, fc: r.fc, op: null, ch: r.ch, err: '' };
  if (!r.w.closes) { D.err = 'The winding does not close, so it has no currents to show.'; return D; }
  try { D.op = atShaftPower(r.d, r.d.P_rated_W * mv.load / PER_CENT, {}); }
  catch (e) { D.err = 'No operating point at ' + mv.load + ' % load: ' + e.message; }
  return D;
}

/** A "More" fold with a summary line and its text. */
function more(summary, ...body) { return el('details', { open: mv.instructor || null }, el('summary', null, summary), ...body); }

/** One "Try this" box: task, choices, a Check button and the answer in words. */
function tryBox(key) {
  const t = TRY[key], fb = el('p', { role: 'status' });
  const opts = t.opts.map((o, k) => el('label', { class: 'radio' }, el('input', { type: 'radio', name: 'try-' + key, value: String(k) }), ' ' + o));
  const check = () => {
    const sel = document.querySelector('input[name="try-' + key + '"]:checked');
    if (!sel) { fill(fb, 'Pick an answer first.'); fb.className = ''; return; }
    const ok = Number(sel.value) === t.right;
    fb.className = ok ? 'tryok' : 'tryno';
    fill(fb, ok ? 'Right. ' : 'Not quite. ', mt(t.why));
  };
  return el('div', { class: 'trybox' }, el('p', null, el('b', null, 'Try this: '), mt(t.q)),
    el('div', { role: 'radiogroup', 'aria-label': 'Your answer' }, opts), el('button', { type: 'button', onclick: check }, 'Check'), fb);
}

/** The shared controls row: play, step and speed for the moving views (when the design runs), and load. */
function controlsRow(moving) {
  const playBtn = el('button', { type: 'button', id: 'mvPlay', 'aria-pressed': String(mv.playing), onclick: () => setPlay(!mv.playing) }, mv.playing ? 'Pause' : 'Play');
  const stepBtn = el('button', { type: 'button', id: 'mvStep', onclick: () => { setPlay(false); if (mv.D) mv.theta += TWO_PI / mv.D.d.S / 4; mv.clock += STEP_CLOCK_S; drawNow(); } }, 'Step ¼ slot');
  const speed = el('select', { id: 'mvSlow', 'aria-label': 'Slow motion', onchange: e => { mv.slow = Number(e.target.value); drawNow(); } },
    SLOW_CHOICES.map(v => el('option', { value: v, selected: v === mv.slow }, v + '× slower')));
  const out = el('output', { id: 'mvLoadOut', for: 'mvLoad' }, mv.load + ' %');
  const load = el('input', { type: 'range', id: 'mvLoad', min: LOAD_RANGE[0], max: LOAD_RANGE[1], step: LOAD_RANGE[2], value: mv.load, 'aria-valuetext': mv.load + ' % of rated load',
    oninput: e => { mv.load = Number(e.target.value); out.textContent = mv.load + ' %'; e.target.setAttribute('aria-valuetext', mv.load + ' % of rated load'); renderView(); } });
  return el('div', { class: 'mvbar' }, moving ? [playBtn, stepBtn, el('label', null, 'Speed ', speed)] : null, el('label', { for: 'mvLoad' }, 'Load '), load, out);
}

/** Start or stop the animation (requestAnimationFrame only). */
function setPlay(on) {
  mv.playing = on;
  const b = document.getElementById('mvPlay');
  if (b) { b.textContent = on ? 'Pause' : 'Play'; b.setAttribute('aria-pressed', String(on)); }
  if (on && !mv.raf) { mv.last = 0; mv.raf = requestAnimationFrame(loop); }
}

/** One animation frame: advance the rotor and the close-up clock, redraw the open moving view. */
function loop(t) {
  mv.raf = 0;
  const open = Object.values(mv.cv).some(c => c.el.isConnected);
  if (!mv.playing || !open || !mv.D || !mv.D.op) return;
  const dt = mv.last ? Math.min(MAX_FRAME_DT_S, (t - mv.last) / MS_PER_S) : 0;
  mv.clock += dt; mv.theta += mv.D.op.n * TWO_PI / SECONDS_PER_MINUTE / mv.slow * dt; mv.last = t;
  drawNow();
  mv.raf = requestAnimationFrame(loop);
}

/** Stop the animation (when the tab is left). */
function stop() { mv.playing = false; if (mv.raf) cancelAnimationFrame(mv.raf); mv.raf = 0; }

/** Redraw the canvases of the open sub-view once. */
function drawNow() {
  const D = mv.D, c = mv.cv;
  if (!D) return;
  const show = D.op ? mv.show : Object.assign({}, mv.show, { currents: false, torque: false });
  if (c.sec && c.sec.el.isConnected) {
    const r = drawSection(c.sec.ctx, D, mv.theta, show);
    const live = document.getElementById('mvSecLive');
    if (live) live.textContent = 'Rotor angle ' + fx(((mv.theta / DEG) % 360 + 360) % 360, 1) + '°. Slots with a coil being commutated now: ' + (D.op ? r.nComm : 0) +
      (D.op ? '. Display speed ' + fx(D.op.n / mv.slow, 1) + ' rpm (real ' + fx(D.op.n, 0) + ' rpm, ' + mv.slow + '× slower).' : '.');
  }
  if (c.gap && c.gap.el.isConnected && D.op) drawGap(c.gap.ctx, D);
  if (c.comm && c.comm.el.isConnected && D.op) drawComm(c.comm.ctx, D, mv.clock / COMM_SLOW);
  if (c.iso && c.iso.el.isConnected) isoLabels(c.iso.ctx, drawIso(c.iso.ctx, D, mv.theta, mv.view, mv.cut));
  if (c.ax && c.ax.el.isConnected) drawAxial(c.ax.ctx, D);
  if (c.sh && c.sh.el.isConnected && D.op) { const m = mechNow(D); drawShaft(c.sh.ctx, D, m); drawCrit(c.crit.ctx, D, m); drawBearing(c.brg.ctx, D); drawFan(c.fan.ctx, D); }
  if (c.end && c.end.el.isConnected && D.op) drawEnd(c.end.ctx, D, mechNow(D));
}

/** A check line in words: within, outside or shown (not judged). */
function checkLine(label, value, limit, ok, note) {
  const word = ok === null ? 'shown: ' : ok ? 'within: ' : 'outside: ';
  return el('li', null, el('span', { class: ok === null ? '' : ok ? 'okw' : 'warnw' }, word), mt(label + ' ' + value + ' (' + limit + ')' + (note ? '. ' + note : '')));
}

/** Body of one sub-view for the drawn design. */
function subBody(id, D, fitBlock) {
  const d = D.d, cant = el('p', { class: 'note' }, 'This view needs an operating point, so it is not drawn.');
  switch (id) {
    case 'fit': {
      const fit = fieldCoilFit(d, D.gm, D.fc), over = (d.L + 2 * D.fc.d_f - d.L_fr) / 2;
      return [fitBlock, canvas('ax', AX_W, AX_H, 'Longitudinal section of this design, to scale'),
        fit.spare < 0 || over > 0 ? el('p', { class: 'warnline' }, mt((fit.spare < 0 ? 'This field coil does not fit: its corner reaches past the frame bore. ' : '') +
          (over > 0 ? 'It is also longer than the frame: L + 2 d_{f} = ' + mmIn(d.L + 2 * D.fc.d_f) + ' against a frame ' + mmIn(d.L_fr) + ' long. Drawn as it would be.' : ''))) : null,
        more('More: this design\u2019s sizes and the drawing\u2019s assumptions', el('p', null, mt('This design: armature D = ' + mmIn(d.D) + ', core L = ' + mmIn(d.L) + ', gap g = ' + mmIn(d.g, DP_SHOWN.mmHundredth) +
          ', slot depth d_{s} = ' + mmIn(d.d_s) + ', field coil ' + mmIn(D.fc.d_f, 1) + ' deep × ' + mmIn(d.h_f) + ' high (N_{F} = ' + fx(d.N_F, 0) + ' turns), frame ' + mmIn(d.t_y) + ' thick and ' + mmIn(d.L_fr) + ' long (L + ' + mmIn(d.L_fr - d.L, 0) + ').')),
          el('p', null, 'The section plane contains the shaft axis and the axes of two opposite poles; cut material is hatched. The brushes sit midway between the poles, behind this plane, so one is drawn dashed. Same scale on both axes. ' +
            'Not in the design data, drawn schematically: ' + assumedWords(d) + ' End shields not drawn.'))];
    }
    case 'run': {
      const boxes = [['currents', 'Conductor and field currents'], ['flux', 'Main flux paths'], ['brushes', 'Brush (commutation) axes'], ['torque', 'Direction of rotation and torque']]
        .map(([k, lab]) => el('label', { class: 'radio' }, el('input', { type: 'checkbox', checked: mv.show[k], onchange: e => { mv.show[k] = e.target.checked; drawNow(); } }), ' ' + lab));
      return [canvas('sec', SECTION_PX, SECTION_PX, 'Transverse section of this design, turning'), el('p', { id: 'mvSecLive', class: 'note', 'aria-live': 'off' }),
        el('fieldset', null, el('legend', null, 'Show'), boxes),
        el('p', { class: 'note' }, '● current out of the page (red ring, dot) · ✕ into the page (blue ring, cross) · ◌ coil being commutated (amber) · ↻ rotation and torque · — main flux, N pole → gap → teeth → core → S pole → frame'),
        more('More: how this view is drawn', el('p', null, mt('Under a N pole the armature currents come out of the page and under a S pole they go in, so every force F = B I L pushes the same way. Each symbol stands for the u coil sides side by side in that layer (u T_{c} conductors); they commutate one after another, drawn as one reversal (simplified). Flux paths are the main field only. Drawn to scale from the design; the commutator and brushes lie behind this section, so only their axes are marked.')))];
    }
    case 'gap': return D.op ? [canvas('gap', GAP_W, GAP_H, 'Air-gap flux density round the machine'),
      el('p', { class: 'note' }, mt('Solid: with armature reaction at this load (the model the score uses: F = F_{gt} ∓ X across each pole face, B = Φ(F)/A_{gap}). Dashed: the same field without armature reaction.')),
      D.op.mag.tipReversed ? el('p', { class: 'warnline' }, mt('At this load X = ' + fx(D.op.mag.X, 0) + ' A-t exceeds F_{gt} = ' + fx(D.op.mag.F_gt, 0) + ' A-t: the model predicts reversed flux at one pole tip. That is outside the linear armature-reaction model, so treat the speed and flux as rough.')) : null,
      more('More: the model behind the curve', el('p', null, 'Under each pole the flux crowds toward the tip where the conductors enter and thins where they leave (the field shifts against the rotation, as in any motor); saturation of the teeth limits the rise. Between the pole faces the model has no flux (fringing is not modelled), so the curve drops to zero there. Move the load slider to see the shift grow.'))] : [cant];
    case 'comm': {
      if (!D.op) return [cant];
      const cv = commutationVoltage(d, D.w, D.gm, D.op.I_A, D.op.n);
      return [el('p', { class: 'keynum' }, mt('e_{r} = ' + fx(D.op.e_r, DP.V) + ' V for this design at this load (light sparking up to ' + fx(LIMITS.e_r_max, 1) + ' V).')),
        canvas('comm', COMM_W, COMM_H, 'Commutator bars passing under one brush, and the current of the coil being commutated'),
        more('More: the numbers and the model', el('p', null, mt('I_{c} = I_{A}/a = ' + fx(cv.I_c, 2) + ' A, T_{comm} = t_{brush}/v = ' + fx(cv.T_comm * MM, 3) + ' ms, coil inductance L_{c} = ' + fx(cv.L_c * UM, 1) + ' µH, e_{r} = k · 2 I_{c} L_{c} / T_{comm} with k = ' +
          (d.windingType === 'wave' ? 'P/2 = ' + d.P / 2 + ' for a wave winding' : '1 for a lap winding') + '. Each arc is a coil between neighbouring bars, red before the brush (+I_{c}), blue after (−I_{c}), amber while the brush shorts it. Linear commutation is assumed, as in the e_{r} formula. Shown ' + COMM_SLOW + '× slower than real.')))];
    }
    case 'iso': {
      const slider = (key, label, range, unit, scale) => {
        const id = 'mv-' + key, v = key === 'explode' ? Math.round(mv.view.explode * PER_CENT) : mv.view[key];
        const out = el('output', { for: id }, v + unit);
        return [el('label', { for: id }, label + ' '), el('input', { type: 'range', id, min: range[0], max: range[1], value: v, 'aria-valuetext': v + unit,
          oninput: e => { const x = Number(e.target.value); mv.view[key] = x / scale; out.textContent = x + unit; e.target.setAttribute('aria-valuetext', x + unit); drawNow(); } }), out];
      };
      return [canvas('iso', ISO_W, ISO_H, 'Isometric cutaway of this design'),
        el('div', { class: 'mvbar' }, slider('az', 'View angle', VIEW_ANGLE_RANGE.az, '°', 1), slider('el', 'Look down', VIEW_ANGLE_RANGE.el, '°', 1), slider('explode', 'Take apart', [0, PER_CENT], ' %', PER_CENT),
          el('label', { class: 'radio' }, el('input', { type: 'checkbox', checked: mv.cut, onchange: e => { mv.cut = e.target.checked; drawNow(); } }), ' Cut away the frame')),
        more('More: what is drawn from the data and what is assumed', el('p', null, 'Not in the design data, drawn schematically: ' + assumedWords(d) + ' Every other size is the design\u2019s own: frame ' + mmIn(D.gm.D_o, 0) + ' × ' + mmIn(d.L_fr, 0) +
          ', core D ' + mmIn(d.D, 0) + ' × L ' + mmIn(d.L, 0) + ', commutator ' + mmIn(d.D_comm, 0) + ' × ' + mmIn(d.L_comm, 0) + ', shaft ' + mmIn(d.d_shaft, 0) + ' × ' + mmIn(d.L_shaft, 0) + '.'))];
    }
    case 'shaft': {
      if (!D.op) return [cant];
      const m = mechNow(D);
      return [el('p', { class: 'keynum' }, mt('Largest bending moment ' + fx(Math.max(Math.abs(m.M_B), ...m.M.map(Math.abs)), 1) + ' N·m. The core moves ' + fx(Math.abs(m.yMid) * UM, 1) + ' µm ' + (m.yMid >= 0 ? 'up' : 'down') +
          ' (the gap is ' + fx(d.g * UM, 0) + ' µm). First critical speed ' + fx(m.sv.nCrit, 0) + ' rpm.')),
        canvas('sh', SH_W, SH_H, 'Shaft to scale, loads, bending moment and deflected shape'),
        el('div', { class: 'mvrow' }, canvas('crit', CRIT_W, CRIT_H, 'Critical speed against the running and overspeed speeds'), canvas('brg', BRG_W, BRG_H, 'Bearing half-section')),
        canvas('fan', FAN_W, FAN_H, 'Fan loss against speed, with this design\u2019s running point'),
        el('ul', { class: 'checklines' },
          checkLine('Deflection at the core', fx(Math.abs(m.yMid) * UM, 1) + ' µm', 'limit ' + fx(m.sv.deltaLimit * UM, 0) + ' µm, 10 % of the gap g, starting value', Math.abs(m.yMid) <= m.sv.deltaLimit),
          checkLine('First critical speed', fx(m.sv.nCrit, 0) + ' rpm', 'at least ' + fx(m.sv.nCritRequired, 0) + ' rpm = 1.3 × the overspeed test speed, starting value', m.sv.nCrit >= m.sv.nCritRequired),
          checkLine('Shaft diameter the stress rule needs', mmIn(m.sv.d_req, 1), 'journal ' + mmIn(d.d_b, 0), m.sv.d_req <= d.d_b),
          checkLine('Bearing friction loss', fx(m.P_bearing, 2) + ' W', 'F_{b} = ' + fx(d.F_b, 0) + ' N for every design (ruling 16 Dec 2026)', null)),
        el('p', { class: 'note' }, 'Overview level (ruling 17 Dec 2026): these numbers are shown, not graded; the fit checks (shaft through the bore, bearing shoulder, bearings clear of the commutator) are gates. The fan is locked at the reference (ruling 17 Dec 2026).')];
    }
    case 'end': {
      if (!D.op) return [cant];
      const m = mechNow(D);
      return [canvas('end', END_W, END_H, 'End view: frame, poles and their bolts'),
        el('ul', { class: 'checklines' },
          checkLine('Magnetic pull on each pole face, B_{g}² A_{gap} / (2 μ_{0})', fx(m.pull, 0) + ' N', 'uniform gap, no armature reaction', null),
          checkLine('Tensile stress in each pole bolt', fx(m.boltStress / MPA, 1) + ' MPa', D.ch.boltsPerPole + ' × ' + D.ch.boltSize + ' per pole; allowable stress: data gap', null),
          checkLine('Frame size', m.frame.frame ? m.frame.frame.name + ', shaft height ' + mmIn(m.frame.frame.height_m, 0) : 'none of the listed frames', 'AC T-frame table, provisional', null)),
        el('p', { class: 'note' }, 'Pole bolts are chosen in decision 14; their stress is shown, not graded (overview level). The enclosure is locked, drip-proof (ruling 17 Dec 2026).')];
    }
    default: return [];
  }
}

const SYMBOLS = Object.freeze([          // one symbols panel for every view (symbol, meaning, unit)
  ['P', 'number of poles', '–'], ['S', 'number of slots', '–'], ['C', 'number of coils (= commutator bars)', '–'], ['a', 'parallel paths through the armature', '–'],
  ['u', 'coil sides side by side in one layer of a slot', '–'], ['T_{c}', 'turns per coil', '–'], ['D', 'armature diameter', 'm'], ['L', 'armature core length', 'm'],
  ['g', 'air gap', 'm'], ['d_{s}', 'slot depth', 'm'], ['d_{f}', 'field coil depth', 'm'], ['N_{F}', 'field turns per pole', '–'], ['n', 'speed', 'rpm'],
  ['I_{A}', 'armature current', 'A'], ['Φ', 'flux per pole', 'Wb'], ['B', 'flux density', 'T'], ['F_{gt}', 'field MMF across gap and teeth', 'A-t'],
  ['X', 'armature-reaction MMF at a pole tip', 'A-t'], ['e_{r}', 'reactance voltage of the coil being commutated', 'V'], ['I_{c}', 'current in one coil, I_{A}/a', 'A'],
  ['L_{c}', 'inductance of one coil', 'H'], ['T_{comm}', 'time a brush shorts one coil', 's'], ['M', 'bending moment in the shaft', 'N·m']
]);

/** The symbols panel, folded (shown in the Design guide since v0.8.8). */
function symbolsPanel() {
  return more('Symbols used in these views', el('dl', { class: 'kv' }, SYMBOLS.map(([s, m, u]) => [el('dt', null, mt(s)), el('dd', null, m + (u === '–' ? '' : ', ' + u))])));
}

/** Assumed sizes in words (shown on screen wherever they are drawn). */
function assumedWords(d) {
  const A = layoutOf(d);
  return 'end-winding overhang ' + fx(A.endWindingOverhang_m * MM, 0) + ' mm, commutator ' + fx(A.commGap_m * MM, 0) + ' mm beyond the end winding, brush height ' + fx(ASSUMED.brushHeight_m * d.scale * MM, 0) +
    ' mm, bearing outside diameter ' + ASSUMED.bearingOD_factor + ' × bore and width ' + fx(A.bearingWidth_m * MM, 0) + ' mm (each × k = ' + fx(d.scale, 2) + ' for this rating), pole axial length = core length L, commutator hub, shaft step at the bearing face.';
}

/**
 * The machine-views panel for the result on screen (after) and, while the trial differs from it, the locked design (before);
 * fitFn(result) gives the page's fit-check list for the Fit and size view. Returns the elements to put in the view body and draws once they are in the page.
 */
function mount(after, before, fitFn) {
  if (!mv.started) { mv.started = true; mv.playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  const r = before && mv.which === 'before' ? before : after;
  mv.D = viewDesign(r); mv.cv = {};
  const sv = SUBVIEWS.find(s => s[0] === mv.sub) || SUBVIEWS[0];
  const nav = el('div', { class: 'subtabs', role: 'group', 'aria-label': 'Machine views' },
    SUBVIEWS.map(([id, label]) => el('button', { type: 'button', 'aria-pressed': String(id === mv.sub), onclick: () => { mv.sub = id; renderView(); } }, label)));
  const which = before ? el('div', { class: 'mvbar' }, el('span', null, 'Draw: '),
    ['after', 'before'].map(w => el('button', { type: 'button', 'aria-pressed': String(mv.which === w), onclick: () => { mv.which = w; renderView(); } }, w === 'after' ? 'Your change (after)' : 'Before the change'))) : null;
  const who = (r === after && before ? 'Your change' : r === before ? 'Before the change' : 'Your design') + ' at ' + mv.load + ' % of rated load' +
    (mv.D.op ? ': n = ' + fx(mv.D.op.n, 0) + ' rpm, I_{A} = ' + fx(mv.D.op.I_A, 2) + ' A, Φ = ' + fx(mv.D.op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb) + ' mWb, torque ' + fx(mv.D.op.torque, 2) + ' N·m. ' : '. ') +
    'P = ' + mv.D.d.P + ' poles, S = ' + mv.D.d.S + ' slots, C = ' + mv.D.w.C + ' coils, a = ' + mv.D.w.a + ' paths.';
  const parts = [nav, which, el('h3', { class: 'mvq' }, sv[2]), el('p', { class: 'lookfor' }, el('b', null, 'Look for: '), mt(sv[3])), mt(who),
    sv[0] === 'fit' ? null : controlsRow(ANIMATED.has(sv[0]) && !!mv.D.op),
    mv.D.op ? null : el('p', { class: 'warnline' }, mv.D.err), LEGEND_PARTS[sv[0]] ? partLegend(LEGEND_PARTS[sv[0]]) : null, subBody(sv[0], mv.D, sv[0] === 'fit' && fitFn ? fitFn(r) : null)];  // v0.8.8: Try this → Lessons, symbols → Design guide, all-details toggle → Data page (Doug, 20 Dec 2026)
  requestAnimationFrame(() => { drawNow(); if (mv.playing && ANIMATED.has(mv.sub) && mv.D.op) setPlay(true); });
  return el('div', { class: 'mviews' }, parts);
}

/** Open the machine views at one sub-view (the "See it" links of the decisions). */
function show(sub) { mv.sub = sub; mv.which = 'after'; }

/** The "Try this" prompts with the sub-view each belongs to, for the Lessons view (v0.8.8): [sub-view id, its button label, the box]. */
function tryAll() { return SUBVIEWS.filter(([id]) => TRY[id]).map(([id, label]) => [id, label, tryBox(id)]); }

/** The all-details (instructor) toggle, for the Data page (v0.8.8): opens every "More" fold in the machine views. */
function instructorToggle(after) {
  return el('button', { type: 'button', 'aria-pressed': String(mv.instructor), onclick: () => { mv.instructor = !mv.instructor; after(); } },
    mv.instructor ? 'Close all details in the machine views' : 'Open all details in the machine views (instructor view)');
}

return { mount, stop, show, tryAll, symbolsPanel, instructorToggle };
// ── END MOUNT ────────────────────────────────────────────────────────────────────────────────────
})();
