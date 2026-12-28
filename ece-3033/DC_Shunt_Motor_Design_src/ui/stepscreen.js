/* TOC: STEPS, the fourteen-decision screen (v0.9.0 stage 4: briefing §3 and §5, steps.json, the approved Slots sample)
 *   CONSTANTS   colours (lab.js C), zones, sizes of the screen
 *   KIT         small SVG and HTML helpers for the pictures (lab.js text, tag, poly, ring, arrow, ramp, scale)
 *   READINGS    the three readings of each step: value, bar end, zones (limits from LIMITS)
 *   VIEWS       the main view and the impact views of each step, fitted to the student's design (steps.json is for 5 hp)
 *   WORDS       the explanation line, the captions and the status box: every number from evaluate(), true for this design
 *   PICTURES    the flat drawings (paths, reversing, B–H, bending) and the marks over the 3D views
 *   PANELS      choice, status, main view, impact cards, readings, one press away, menu
 *   SCREEN      open, leave, render (the word and number caps of briefing §3 are checked by the developer tests)
 * Before = the locked design, after = the trial (state.committed, state.trial in app.js). Nothing here is calculated
 * outside the engine: each value is read from evaluate()'s record or an engine function of it.
 */
const Steps = (function () {
/* ═══ CONSTANTS ═══ */
const C = Object.freeze({                 // lab.js colours (dev_notes/storyboard_scene)
  cu: '#e8722c', arm: '#4f94d4', pole: '#8fc08c', frame: '#2f5f96', comm: '#b87a2a', gap: '#ffd23f', flux: '#006b26',
  red: '#e3170a', blue: '#0b5cff', amb: '#ffb000', force: '#8a1fd1', ink: '#10202e', ok: '#1a7f37', fail: '#c4161c',
  lay2: '#0b9c9c', soft: '#40546a', heat: '#e85a0a', grey: '#76838f', mass: '#2f5f96', brush: '#2b2b2e', bearing: '#5f61bd'
});
const ZONE = Object.freeze({ red: '#ffc9c4', amber: '#ffe0a0', band: '#c9efd0', track: '#e3eaf0', shown: '#d6dde4' });
const TRIPLEX = Object.freeze(['#ff7a1a', '#10b3b3', '#33475b']);   // lab.js tint(): the windings of a duplex or triplex, in turn
const RAMP = Object.freeze([[0, [255, 226, 64]], [0.35, [255, 170, 20]], [0.65, [240, 90, 10]], [1, [196, 10, 20]]]); // yellow cool, red the limit
const SCALE_END_C = 140;                  // °C, end of the temperature scale (lab.js scale)
const QUEUE_MS = 60;                      // ms, a control settles this long before the screen is redrawn (Slots sample)
const SNAP_MS = 160;                      // ms, the impact pictures are drawn this long after the last change
const SAME_PCT = 0.5;                     // %, a change smaller than this reads "about the same"
const PCT = 100;                          // per cent
const MM = 1000;                          // m → mm
const UM = 1e6;                           // m → µm
const MWB = 1000;                         // Wb → mWb
const MPA = 1e6;                          // Pa per MPa
const A_MM2 = 1e6;                        // A/m² per A/mm²
const BAR_W = 300, BAR_H = 32;            // reading bar, viewBox units
const PATHS_MAX_DRAWN = 8;                // most paths drawn one line each (more are said in words)
const BEND_K = 16;                        // px per µm of bending in the drawing (lab.js 13s: about 16,000 times too deep)
const HP_REF = 5;                         // hp, the rating steps.json's sizes are given for
const STEP_TURNS_SHOWN = 1;               // which coil side's turn numbers are written in the slot (lab.js 8m)
const PAIR_GAP_MM = 15;                   // mm between the two motors at decision 1 (the same as Stage3D)
const FIX_SLOT_TRIES = [-2, -1, 1, 2];    // slot counts tried either side when a winding does not close
const OPEN_THIN = Object.freeze({ 13: true });   // steps whose outline opens thin parts first (steps.json open 1)
const SCENE_PER_MM = 0.01;                // 3D scene units per mm (motor3d.js U)

/* ═══ KIT ═══ */
const SVGNS = 'http://www.w3.org/2000/svg';
/** SVG element with attributes (no inline style: CSP). */
function s(t, a, txt) { const e = document.createElementNS(SVGNS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; }
/** An SVG drawing w × h px, with a text alternative. */
function svg(w, h, label) { return s('svg', { viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, role: 'img', 'aria-label': label, class: 'st-svg' }); }
/** A value kept between a and b. */
const cl = (v, a, b) => Math.min(b, Math.max(a, v));
/** Text on a drawing with a white halo (lab.js text). o: s size, w weight, c colour, a anchor, halo false. */
function text(g, x, y, t, o = {}) {
  return g.appendChild(s('text', Object.assign({ x, y, 'font-size': o.s || 14, 'font-weight': o.w || 700, fill: o.c || C.ink, 'text-anchor': o.a || 'start' },
    o.halo === false ? {} : { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }), t));
}
/** A polyline with a white halo (lab.js poly). */
function poly(g, pts, o = {}) {
  const p = pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  if (o.halo !== false) g.appendChild(s('polyline', { points: p, fill: 'none', stroke: '#fff', 'stroke-width': (o.w || 3) + 3, 'stroke-linejoin': 'round' }));
  return g.appendChild(s('polyline', { points: p, fill: o.fill || 'none', stroke: o.c || C.ink, 'stroke-width': o.w || 3, 'stroke-dasharray': o.d || null, 'stroke-linejoin': 'round' }));
}
/** An arrow from (x1, y1) to (x2, y2) (lab.js arrow). */
function arrow(g, x1, y1, x2, y2, c, w = 5) {
  const an = Math.atan2(y2 - y1, x2 - x1), L = w * 2.6;
  g.appendChild(s('line', { x1, y1, x2: x2 - Math.cos(an) * L * 0.8, y2: y2 - Math.sin(an) * L * 0.8, stroke: c, 'stroke-width': w }));
  g.appendChild(s('path', { d: 'M0 0L' + (-L) + ' ' + (L * 0.55) + 'L' + (-L) + ' ' + (-L * 0.55) + 'Z', fill: c, transform: 'translate(' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ') rotate(' + (an * 180 / Math.PI).toFixed(1) + ')' }));
}
/** Temperature colour: yellow is cool, red is the limit (lab.js ramp); f = rise / limit. */
function ramp(f) {
  f = cl(f, 0, 1); let i = 0; while (i < RAMP.length - 2 && f > RAMP[i + 1][0]) i++;
  const k = (f - RAMP[i][0]) / (RAMP[i + 1][0] - RAMP[i][0]);
  return 'rgb(' + RAMP[i][1].map((v, j) => Math.round(v + (RAMP[i + 1][1][j] - v) * k)).join(',') + ')';
}
/** Temperature scale under a picture (lab.js scale): the rise, the rise before (white mark) and the limit. */
function heatScale(g, W, y, rise, was, lim) {
  const x0 = 16, x1 = W - 16, X = v => x0 + (x1 - x0) * cl(v, 0, SCALE_END_C) / SCALE_END_C, n = 40;
  for (let i = 0; i < n; i++) g.appendChild(s('rect', { x: X(i * SCALE_END_C / n), y, width: (x1 - x0) / n + 0.6, height: 12, fill: ramp(i * SCALE_END_C / n / lim) }));
  g.appendChild(s('rect', { x: x0, y, width: x1 - x0, height: 12, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }));
  g.appendChild(s('line', { x1: X(lim), x2: X(lim), y1: y - 4, y2: y + 16, stroke: C.fail, 'stroke-width': 3 }));
  text(g, X(lim), y + 28, 'limit ' + lim + ' °C', { a: 'middle', s: 12, c: C.fail });
  if (was != null) g.appendChild(s('path', { d: 'M' + X(was).toFixed(1) + ' ' + (y - 1) + 'l-6 -10h12z', fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }));
  if (rise != null) g.appendChild(s('path', { d: 'M' + X(rise).toFixed(1) + ' ' + (y - 1) + 'l-7 -12h14z', fill: C.ink }));
  text(g, x0, y + 28, '0', { s: 12 });
}
/** Round pixel pair. */
const f1 = v => v.toFixed(1);
/** "+12 %" or "−5 %" or "about the same" for a change from a to b. */
function pctWords(a, b) { const p = PCT * (b - a) / a; return Math.abs(p) < SAME_PCT ? 'about the same' : (p > 0 ? '+' : '−') + fx(Math.abs(p), 0) + ' %'; }
/** The size of a change from a to b in words: "12 %". */
function pctAbs(a, b) { return fx(Math.abs(PCT * (b - a) / a), 0) + ' %'; }
/** Whether a and b differ by SAME_PCT or more. */
function moved(a, b) { return a != null && b != null && Math.abs(PCT * (b - a) / a) >= SAME_PCT; }
/** "a → b" when the two read differently, else b. */
function arrowed(a, b) { return a === b ? b : a + ' \u2192 ' + b; }
/** First letter in capitals. */
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
/** A check's text without the engine's markup: subscripts flattened, inches and asides dropped (build.mjs plain). */
const plain = t => String(t).replace(/_\{?([^}\s]*)\}?/g, '$1').replace(/ \([\d.,]+ (to [\d.,]+ )?in\)/g, '').replace(/ \((the lower end|given only|starting|no lead).*$/, '');

/* ═══ READINGS ═══ */
/** Shaft values of a result (engine shaftValues), or null when it does not run. */
function shaftOf(r) { return r.op ? shaftValues(r.d, r.op) : null; }
/** Pole-bolt values of a result (engine poleBolts), or null when it does not run. */
function boltsOf(r) { return r.op ? poleBolts(r.d, r.op, r.gm, r.ch.boltsPerPole, r.ch.boltSize) : null; }
/** The rise limit of the design's insulation class, °C. */
function riseLimit(r) { return INSULATION_CLASSES[r.d.insulationClass].riseC; }
/** The checks' extra values (fill, bar pitch, volts per bar, …), or none when the design does not run (designChecks). */
function ex(r) { return r.chk.extra || {}; }
/** Whether the winding cannot be built: it does not close, or one of its rules is red (the engine's wind- checks). */
function windOpen(r) { return !r.w.closes || r.chk.checks.some(c => /^wind-/.test(c.id) && c.status === 'fail'); }
/** Whether a result's design runs (an operating point at the rated output). */
const runs = r => !!r.op;
/** Value of f(r), or null when it cannot be had for this design. */
function val(f, r) { try { const v = f(r); return Number.isFinite(v) ? v : null; } catch (e) { return null; } }

// Each reading: name (or a function of the result), unit, decimals, bar end (5 hp), colour, value, zone, words under.
// zone(r) → { max | min | band, beyond: 'red' | 'amber' | 'shown', red: a second, red limit below min }; a reading with
// neither zone nor target is a size: its bar end scales with the rating's starting design (briefing §3).
const READ = {
  T: { name: 'Torque at full load', unit: 'N·m', dp: 1, end: 60, col: C.force, f: r => r.d.P_rated_W / (r.op.n * RPM_TO_RAD_S) },
  IL: { name: 'Line current', unit: 'A', dp: 1, end: 50, col: C.red, f: r => r.op.I_L },
  rw: { name: 'Rotor weight', unit: 'kg', dp: 0, end: 60, col: C.arm, f: r => shaftOf(r).W / G0 },
  By: { name: 'Flux density in the frame', unit: 'T', dp: 2, end: 2, col: C.flux, f: r => r.op.mag.B_y, zone: () => ({ band: LIMITS.frameB, beyond: 'amber' }), words: () => 'usual ' + fx(LIMITS.frameB[0], 1) + ' to ' + fx(LIMITS.frameB[1], 1) + ' T' },
  dTF: { name: 'Field coil temperature rise', unit: '°C', dp: 0, end: 140, col: C.heat, f: r => r.op.dT_F, zone: r => ({ max: riseLimit(r), beyond: 'red' }), words: r => 'limit ' + riseLimit(r) + ' °C' },
  n: { name: r => 'Speed at ' + r.ch.hp + ' hp', unit: 'rpm', dp: 0, end: 3500, col: C.ink, f: r => r.op.n, target: () => RATED_SPEED_TARGET_RPM, words: () => 'target ' + fx(RATED_SPEED_TARGET_RPM, 0) },
  phi: { name: 'Flux from each pole', unit: 'mWb', dp: 2, end: 8, col: C.flux, f: r => r.op.phi * MWB },
  ac: { name: 'Electric loading', unit: 'A/m', dp: 0, end: 20000, col: C.cu, f: r => ex(r).ac, zone: () => ({ min: LIMITS.ac[0], beyond: 'amber' }), words: () => 'current around the rotor, ' + fx(LIMITS.ac[0], 0) + ' at least', needsOp: true },
  a: { name: 'Parallel paths', unit: '', dp: 0, end: 8, col: C.cu, f: r => r.w.a, fixedEnd: true },
  er: { name: 'Commutation voltage', unit: 'V', dp: 2, end: 1.25, col: C.amb, f: r => r.op.e_r, zone: () => ({ max: LIMITS.e_r_max, beyond: 'amber' }), words: () => 'limit ' + fx(LIMITS.e_r_max, 1) + ' V: higher makes sparks' },
  bars: { name: 'Bars under a brush', unit: 'bars', dp: 1, end: 5, col: C.comm, f: r => r.d.t_brush / ex(r).barPitch, zone: r => ({ min: r.w.m, beyond: 'red' }), words: r => 'needs at least ' + r.w.m },
  Bt: { name: 'Flux density in the teeth', unit: 'T', dp: 2, end: 2.4, col: C.flux, f: r => r.op.mag.B_t, zone: () => ({ max: LIMITS.toothB_max, beyond: 'amber' }), words: () => 'limit ' + fx(LIMITS.toothB_max, 1) + ' T' },
  fill: { name: 'Copper in the slot', unit: '%', dp: 0, end: 80, col: C.cu, f: r => PCT * ex(r).fill, zone: () => ({ max: PCT * LIMITS.slotFillMax, beyond: 'red' }), words: () => 'limit ' + fx(PCT * LIMITS.slotFillMax, 0) + ' % of the slot area' },
  vpb: { name: 'Volts between bars', unit: 'V', dp: 1, end: 30, col: C.comm, f: r => ex(r).voltsPerBar, zone: () => ({ max: LIMITS.voltsPerBarMax, beyond: 'red' }), words: () => 'limit ' + LIMITS.voltsPerBarMax + ' V' },
  Z: { name: 'Conductors on the rotor', unit: '', dp: 0, end: 900, col: C.cu, f: r => r.w.Z },
  dTA: { name: 'Armature temperature rise', unit: '°C', dp: 0, end: 140, col: C.heat, f: r => r.op.dT_A, zone: r => ({ max: riseLimit(r), beyond: 'red' }), words: r => 'limit ' + riseLimit(r) + ' °C' },
  JA: { name: 'Current density in the wire', unit: 'A/mm²', dp: 1, end: 9, col: C.red, f: r => r.op.J_A / A_MM2, zone: () => ({ band: LIMITS.armJ.map(x => x / A_MM2), beyond: 'amber' }), words: () => 'usual ' + fx(LIMITS.armJ[0] / A_MM2, 1) + ' to ' + fx(LIMITS.armJ[1] / A_MM2, 1) },
  fr: { name: 'Brush and bearing friction', unit: 'W', dp: 0, end: 40, col: C.grey, f: r => r.op.losses.P_bearing + r.op.losses.P_brushFric },
  bp: { name: 'Bar and its insulation', unit: 'mm', dp: 1, end: 6, col: C.comm, f: r => MM * ex(r).barPitch, zone: () => ({ min: MM * LIMITS.barPitchWarn_m, red: MM * LIMITS.barPitchReject_m, beyond: 'amber' }), words: () => fx(MM * LIMITS.barPitchWarn_m, 1) + ' mm or more is usual, ' + fx(MM * LIMITS.barPitchReject_m, 1) + ' mm at least' },
  mass: { name: 'Weight of the motor', unit: 'kg', dp: 1, end: 90, col: C.mass, f: r => r.op.masses.total },
  delta: { name: 'Bending at the middle', unit: 'µm', dp: 1, end: 140, col: C.force, f: r => UM * shaftOf(r).delta, zone: r => ({ max: UM * shaftOf(r).deltaLimit, beyond: 'shown' }), words: r => 'limit ' + fx(UM * shaftOf(r).deltaLimit, 0) + ' µm; shown, not graded' },
  nc: { name: 'Critical speed', unit: 'rpm', dp: 0, end: 14000, col: C.ink, f: r => shaftOf(r).nCrit, zone: r => ({ min: shaftOf(r).nCritRequired, beyond: 'shown' }), words: r => 'where it would shake; keep above ' + fx(shaftOf(r).nCritRequired, 0) },
  M: { name: 'Bending moment at bearing', unit: 'N·m', dp: 1, end: 60, col: C.force, f: r => shaftOf(r).M, words: () => 'set by the belt\u2019s pull on the shaft end' },
  bolt: { name: 'Stress in each bolt', unit: 'MPa', dp: 1, end: 40, col: C.force, f: r => boltsOf(r).boltStress / MPA, words: () => 'shown, not graded' },
  bl: { name: 'Load on each bolt', unit: 'N', dp: 0, end: 2000, col: C.force, f: r => boltsOf(r).boltLoad },
  pull: { name: 'Magnetic pull on the pole', unit: 'N', dp: 0, end: 2000, col: C.flux, f: r => boltsOf(r).pull, words: () => 'the flux sets it, not the bolts' }
};
READ.nW = Object.assign({}, READ.n, { end: 6000 });
/** The readings of each step, in steps.json's order. */
const STEP_READS = { 1: ['T', 'IL', 'rw'], 2: ['By', 'dTF', 'n'], 3: ['n', 'phi', 'ac'], 4: ['a', 'nW', 'er'], 5: ['a', 'nW', 'bars'], 6: ['n', 'Bt', 'fill'],
  7: ['vpb', 'Z', 'fill'], 8: ['n', 'dTA', 'fill'], 9: ['dTA', 'JA', 'fill'], 10: ['er', 'fr', 'bp'], 11: ['phi', 'n', 'dTF'], 12: ['By', 'mass', 'n'],
  13: ['delta', 'nc', 'M'], 14: ['bolt', 'bl', 'pull'] };
/** The reading's name for result r. */
function readName(q, r) { return typeof q.name === 'function' ? q.name(r) : q.name; }
/** Whether a reading is a plain size (no zone, no target): its bar end follows the rating. */
function sizeLike(q) { return !q.zone && !q.target && !q.fixedEnd; }
const endMemo = new Map();
/** Bar end of reading q for rating hp: steps.json's 5 hp end, times the rating's starting value over the 5 hp one for a size. */
function barEnd(q, hp) {
  if (!sizeLike(q) || hp === HP_REF) return q.end;
  const key = q.name + '@' + hp; if (endMemo.has(key)) return endMemo.get(key);
  const a = val(q.f, evaluate(startingPoint(HP_REF))), b = val(q.f, evaluate(startingPoint(hp))), e = a && b ? q.end * b / a : q.end;
  endMemo.set(key, e); return e;
}
/** Whether a value lies in the zone's bad part, and which: 'red', 'amber', 'shown' or ''. */
function zoneOf(q, r, v) {
  if (!q.zone || v == null) return '';
  const z = q.zone(r);
  if (z.red != null && v < z.red) return 'red';
  if (z.max != null && v > z.max) return z.beyond;
  if (z.min != null && v < z.min) return z.beyond;
  if (z.band && (v < z.band[0] || v > z.band[1])) return z.beyond;
  return '';
}

/* ═══ VIEWS ═══ */
const STEP = {};                          // steps.json by step number (embedded by build.py as STEP_DATA)
/** Copy of a steps.json view with fit and at scaled by k (sizes given for the 5 hp motor). */
function scaled(v, k) { return Object.assign({}, v, { fit: v.fit.map(x => x * k), at: v.at.map(x => x * k), story: true }); }
/** The design's rotor radius and slot depth, mm (for close views anchored on the slot). */
function slotAnchor(g) { const Ra = g.D / 2; return { Ra, mid: Ra - g.ds / 2 }; }
/**
 * The camera of one view of step no for the trial design's sizes g (motorSizes) and, at step 1, the locked design's gl.
 * place: 'main', 'v1' or 'v2'; key: the last control touched (picks the second view). Returns a Stage3D view, or a flat
 * picture's name in .flat, or a drawing of the tool's own in .tool.
 */
function viewOf(no, place, g, gl, key) {
  const d = STEP[no], k = g.k, sv0 = place === 'main' ? d.main_view.after : place === 'v1' ? d.first_impact_view.after : d.second_impact_view && d.second_impact_view.after;
  if (!sv0) return null;
  if (no + place === '6v2' && (key === 'd_s_mm' || key === 'S')) return key === 'S' ? barsView(g) : commRoomView(g);   // the Slots sample's other two
  if (sv0.kind === 'flat') return { flat: no + (place === 'main' ? 'm' : place === 'v1' ? 's' : 't') };
  const v = scaled(sv0.view, k), A = slotAnchor(g);
  switch (no + place) {
    case '1main': {                                     // the whole motor; beside the locked one when the rating changes
      if (!gl) return Object.assign(scaled(sv0.view, k), wholeFit(g));
      return Object.assign({}, sv0.view, pairFit(g, gl), { pair: 'side', story: true });
    }
    case '1v1': return Object.assign(v, gl ? { pair: 'stack', fit: [Math.max(g.Lshaft, gl.Lshaft) * 0.5, (g.D + gl.D + PAIR_GAP_MM) * 0.62], at: [g.Lshaft * 0.04, 0, 0] } : { fit: [g.Lshaft * 0.45, g.D * 0.75], at: [g.Lshaft * 0.04, 0, 0] });
    case '2main': return Object.assign(v, { fit: [g.Do / 2 * 1.03, g.Do / 2 * 1.03], at: [0, 0, 0], lit: ['pole', 'coil'] });
    case '2v1': case '12main': return Object.assign(v, { fit: [g.Do / 2 * 0.97, g.Do / 2 * 0.97], at: [0, 0, 0] });
    case '2v2': return key === 'g_mm' ? { tool: 'gap' } : coilRoomView(g);
    case '11v2': return key === 'N_F' ? coilRoomView(g) : Object.assign(v, { paint: heatPaint(['coil']) });
    case '3v1': case '6v1': case '11v1': return Object.assign(scaled({ az: -90, el: 0, fit: [164, 164], at: [0, 0, 0], cut: ['across', 0], flux: 1 }, 1), { fit: [g.Do / 2 * 0.98, g.Do / 2 * 0.98] });
    case '3v2': return key === 'L_mm' ? { tool: 'ax' } : commRoomView(g);
    case '6main': return Object.assign(v, { fit: [g.ds * 1.15, g.ds * 0.975], at: [0, A.mid + 0.5 * k, 0] });
    case '7main': case '8main': case '9main': return Object.assign(v, { fit: [g.ds * 0.8, g.ds * 0.65], at: [0, A.mid, 0], lit: [] });
    case '5v2': case '10v2': return key === 'w_brush_mm' || key === 'L_comm_mm' ? { tool: 'ax' } : key === 'D_comm_mm' ? commRoomView(g) : underView(g);
    case '8v1': case '9v1': return Object.assign(v, { paint: heatPaint(['wind', 'core', 'slot']) });
    case '13main': return Object.assign(v, { fit: [g.Lshaft * 0.573, g.Do / 2 * 1.06], at: [0, -6 * k, 0] });
    case '14main': return Object.assign(v, wholeFit(g, 0.94));
    case '14v1': return Object.assign(v, { fit: [g.wp * 1.4, (g.hp + g.ty + g.shoe) * 1.6], at: [0, g.D / 2 + g.g + (g.hp + g.ty) * 0.5, 0] });
    default: return v;
  }
}
/** The whole motor filling the view (k-scaled steps.json fits suit the reference proportions only). */
function wholeFit(g, f) { const top = g.Do / 2 + g.bolts.headH, bot = g.feet.h, z = f || 1; return { fit: [g.Lshaft * 0.47 * z, (top + bot) / 2 * 1.18 * z], at: [0, (top - bot) / 2, 0] }; }
/** Both motors side by side at one scale (decision 1 with a new rating; lab.js '1m'). */
function pairFit(g, gl) {
  const wa = Math.max(gl.Do / 2, gl.feet.halfW || 0), wb = Math.max(g.Do / 2, g.feet.halfW || 0), width = 2 * wa + 2 * wb + PAIR_GAP_MM;
  const top = Math.max(gl.feet.h + gl.Do / 2, g.feet.h + g.Do / 2) + Math.max(gl.bolts.headH, g.bolts.headH), len = Math.max(g.Lshaft, gl.Lshaft);
  const zc = (-(wa + PAIR_GAP_MM / 2) + (wb + PAIR_GAP_MM / 2)) / 2;
  return { fit: [width * 0.52 + len * 0.16, top * 0.62], at: [0, top / 2, zc] };
}
/** Coil corner against the frame bore (lab.js coilRoom). */
function coilRoomView(g) { const r2 = g.D / 2 + g.g + g.shoe, yy = r2 + g.hf; return { az: -90, el: 0, story: true, cut: ['across', 0], fit: [g.df * 2.6 + 10 * g.k, g.df * 1.3 + 6 * g.k], at: [0, yy - 3 * g.k, g.wp / 2 + g.df * 0.6], lit: ['coil'], mark: 'coilRoom' }; }
/** The commutator end, cut across, with the slot-bottom circle (lab.js 3t). */
function commRoomView(g) { const x = commX(g); return { az: -90, el: 0, story: true, fit: [g.D * 0.52, g.D * 0.25], at: [x, g.D * 0.24, 0], cut: ['across', x], mark: 'commRoom' }; }
/** Bars under one brush, the brush turned to the top (lab.js under). */
function underView(g) { const x = commX(g), r = g.Dcomm / 2; return { az: -90, el: 0, story: true, fit: [30 * g.k, 13.5 * g.k], at: [x, r + 4 * g.k, 0], cut: ['across', x], roll: -180 / g.arms, hide: ['shieldD', 'frame'], mark: 'under', tint: g.plex > 1 ? TRIPLEX.slice(0, g.plex) : null }; }
/** Commutator bars close up, cut across (Slots sample 'bars'). */
function barsView(g) { const x = commX(g), r = g.Dcomm / 2; return { az: -90, el: 0, story: true, fit: [15 * g.k, 10 * g.k], at: [x, r - 3 * g.k, 0], cut: ['across', x], mark: 'bars' }; }
/** x of the middle of the commutator, mm (the 3D model's layout). */
function commX(g) { const M = Stage3D.motor(); return M ? M.R.xm : g.L / 2 + g.overhang + g.commGap + g.Lcomm / 2; }
/** Paint map that colours the given parts by the armature's temperature (lab.js hot()). */
function heatPaint(keys) { return { heatKeys: keys }; }

/* ═══ WORDS ═══ */
// Arrival lines are steps.json's. After a change, one or two sentences built from this design's numbers (briefing §3:
// "every sentence must hold for the student's design"); each names what moved and why, in the storyboard's words.
/** The explanation line of step no for before a, after b, last control touched key. */
function story(no, a, b, key) {
  const arrive = STEP[no].choice.line_on_arrival;
  if (!trialChanged()) return arrive;
  if (windOpen(b) && no >= DEC.LAP_WAVE) return 'With these choices the winding cannot be built, so the speed is not worked out. ' + fixWords(b) + ' can close it.';
  if (!runs(b)) return 'The motor cannot reach ' + b.ch.hp + ' hp like this: ' + (b.err || 'no operating point') + '.';
  if (!runs(a)) return 'The motor runs again: ' + fx(b.op.n, 0) + ' rpm at ' + b.ch.hp + ' hp.';
  const n = pctAbs(a.op.n, b.op.n), up = b.op.n > a.op.n, spd = moved(a.op.n, b.op.n) ? 'the speed ' + (up ? 'rises ' : 'falls ') + n + '.' : 'the speed hardly changes.';
  const phi = moved(a.op.phi, b.op.phi) ? 'The flux ' + (b.op.phi > a.op.phi ? 'rises ' : 'falls ') + pctAbs(a.op.phi, b.op.phi) + '. ' : 'The flux hardly changes, and ';
  const flux = moved(a.op.phi, b.op.phi) ? phi + (b.op.phi > a.op.phi ? 'With more flux the motor turns slower: ' : 'With less flux the motor must turn faster: ') + spd : phi + spd;
  const paths = 'Each path has ' + (b.w.Z / b.w.a > a.w.Z / a.w.a ? 'more' : 'fewer') + ' conductors in series (' + fx(a.w.Z / a.w.a, 0) + ' \u2192 ' + fx(b.w.Z / b.w.a, 0) + '), so ' + spd;
  switch (no) {
    case 1: return 'A ' + b.ch.hp + ' hp motor needs ' + fx(READ.T.f(b) / READ.T.f(a), 1) + ' times the torque at the same speed. So the rotor ' + (b.d.D > a.d.D ? 'grows' : 'shrinks') + ', and the line current goes from ' + fx(a.op.I_L, 0) + ' to ' + fx(b.op.I_L, 0) + ' A.';
    case 2: {
      if (key === 'P' && a.d.P !== b.d.P) { const pa = a.d.P * a.op.phi, pb = b.d.P * b.op.phi;
        return 'Each of the ' + b.d.P + ' poles carries ' + fx(b.op.phi * MWB, 2) + ' mWb, ' + (b.op.phi > a.op.phi ? 'more' : 'less') + ' than with ' + a.d.P + ', so the frame works ' + (b.op.mag.B_y > a.op.mag.B_y ? 'harder' : 'less') + ' (' + fx(a.op.mag.B_y, 2) + ' \u2192 ' + fx(b.op.mag.B_y, 2) + ' T). All the poles together give ' + (moved(pa, pb) ? (pb > pa ? 'more' : 'less') + ' flux, so ' : 'about the same flux, so ') + spd; }
      return (b.d.g > a.d.g ? 'A wider gap takes more of the field\u2019s ampere-turns. ' : 'A narrower gap takes less of the field\u2019s ampere-turns. ') + flux;
    }
    case 3: return (key === 'L_mm' ? (b.d.L > a.d.L ? 'A longer rotor gives each pole a longer face. ' : 'A shorter rotor gives each pole a shorter face. ') : (b.d.D > a.d.D ? 'A wider rotor gives each pole more face. ' : 'A narrower rotor gives each pole less face. ')) + flux;
    case 4: case 5: {
      const kind = no === 4 ? (b.ch.windingType === 'lap' ? 'Lap' : 'Wave') : cap(PLEX_NAMES[b.d.plex]);
      return kind + ' gives ' + b.w.a + ' paths where ' + (no === 4 ? (a.ch.windingType === 'lap' ? 'lap' : 'wave') : PLEX_NAMES[a.d.plex]) + ' gives ' + a.w.a + '. ' + paths;
    }
    case 6: {
      if (a.w.Z !== b.w.Z) return (b.w.Z > a.w.Z ? 'More' : 'Fewer') + ' conductors (' + fx(a.w.Z, 0) + ' \u2192 ' + fx(b.w.Z, 0) + ') ' + (b.w.Z > a.w.Z ? 'slow the motor. ' : 'make it faster. ') + flux;
      return (b.gm.w_t < a.gm.w_t ? 'Narrower' : 'Wider') + ' teeth (' + fx(MM * a.gm.w_t, 1) + ' \u2192 ' + fx(MM * b.gm.w_t, 1) + ' mm). ' + flux;
    }
    case 7: return 'Now there are ' + b.w.C + ' coils, not ' + a.w.C + ', so ' + b.w.C + ' bars share the voltage: ' + fx(ex(b).voltsPerBar, 1) + ' V between neighbors. ' + paths;
    case 8: return (b.d.T_c > a.d.T_c ? 'More' : 'Fewer') + ' turns mean ' + (b.w.Z > a.w.Z ? 'more' : 'fewer') + ' conductors, so the motor makes its voltage at a ' + (b.op.n < a.op.n ? 'lower' : 'higher') + ' speed: ' + pctWords(a.op.n, b.op.n) + '. The armature runs ' + fx(Math.abs(b.op.dT_A - a.op.dT_A), 0) + ' °C ' + (b.op.dT_A > a.op.dT_A ? 'hotter.' : 'cooler.');
    case 9: return 'AWG ' + b.ch.armAWG + ' has ' + pctAbs(awgArea(a.ch.armAWG), awgArea(b.ch.armAWG)) + (b.ch.armAWG > a.ch.armAWG ? ' less' : ' more') + ' copper than AWG ' + a.ch.armAWG + '. The armature runs ' + fx(Math.abs(b.op.dT_A - a.op.dT_A), 0) + ' °C ' + (b.op.dT_A > a.op.dT_A ? 'hotter.' : 'cooler.');
    case 10: {
      const ta = commTime(a), tb = commTime(b);
      return 'Each coil now has ' + fx(tb * MM, 2) + ' ms to reverse, not ' + fx(ta * MM, 2) + ' ms, so the commutation voltage ' + (b.op.e_r > a.op.e_r ? 'rises ' : 'falls ') + pctAbs(a.op.e_r, b.op.e_r) + '. Friction ' + (READ.fr.f(b) > READ.fr.f(a) ? 'rises' : 'falls') + ' to ' + fx(READ.fr.f(b), 0) + ' W.';
    }
    case 11: return (key === 'fieldAWG' ? 'The field coils sit across a fixed ' + fx(b.d.V_T, 0) + ' V, so ' + (b.ch.fieldAWG > a.ch.fieldAWG ? 'thinner' : 'thicker') + ' wire lets ' + (b.op.I_F < a.op.I_F ? 'less' : 'more') + ' current flow. ' : (b.ch.N_F > a.ch.N_F ? 'More turns make a longer, higher-resistance coil. ' : 'Fewer turns make a shorter, lower-resistance coil. ')) + flux;
    case 12: return 'The frame now carries the flux at ' + fx(a.op.mag.B_y, 2) + ' \u2192 ' + fx(b.op.mag.B_y, 2) + ' T. ' + flux;
    case 13: { const sa = shaftOf(a), sb = shaftOf(b); return 'The shaft bends ' + fx(UM * sa.delta, 1) + ' \u2192 ' + fx(UM * sb.delta, 1) + ' µm under the rotor\u2019s weight' + (sb.delta <= sb.deltaLimit ? ', inside the limit of ' + fx(UM * sb.deltaLimit, 0) + ' µm.' : ', past the limit of ' + fx(UM * sb.deltaLimit, 0) + ' µm.'); }
    case 14: { const ba = boltsOf(a), bb = boltsOf(b); return (b.ch.boltsPerPole === 1 ? 'One bolt carries' : b.ch.boltsPerPole + ' bolts share') + ' the pull and the pole\u2019s weight, so the stress in each goes from ' + fx(ba.boltStress / MPA, 1) + ' to ' + fx(bb.boltStress / MPA, 1) + ' MPa.'; }
    default: return arrive;
  }
}
/** Time a coil has to reverse under a brush, s (engine commutationVoltage). */
function commTime(r) { return commutationVoltage(r.d, r.w, r.gm, r.op.I_A, r.op.n).T_comm; }
/** Current in each parallel path, A. */
function pathAmps(r) { return r.op.I_A / r.w.a; }

/** The caption under impact view place of step no (one or two sentences, this design's numbers). */
function caption(no, place, a, b, key, ch) {
  const d = STEP[no], one = place === 'v1' ? d.first_impact_view : d.second_impact_view, base = ch ? one.caption_after : one.caption_before;
  const need = r => runs(r);
  const mwb = r => fx(r.op.phi * MWB, 2);
  switch (no + place) {
    case '1v1': return ch ? 'A ' + b.ch.hp + ' hp rotor is ' + fx(b.ch.D_mm, 0) + ' mm across and ' + fx(b.ch.L_mm, 0) + ' mm long.' : fx(b.ch.D_mm, 0) + ' mm across and ' + fx(b.ch.L_mm, 0) + ' mm long.';
    case '2v1': return need(b) ? (ch && need(a) ? mwb(a) + ' \u2192 ' + mwb(b) : mwb(b)) + ' mWb from each pole. Half goes each way around the frame.' : 'Not calculated: the motor does not run.';
    case '3v1': case '6v1': case '11v1': return need(b) ? (ch && need(a) && mwb(a) !== mwb(b) ? mwb(a) + ' \u2192 ' + mwb(b) : mwb(b)) + ' mWb from each pole.' : 'Not calculated: the motor does not run.';
    case '2v2': case '11v2': {
      if (key === 'g_mm' && no === 2) return 'The field across the gap at no load, ' + fx(b.ch.g_mm, 1) + ' mm wide.';
      const sp = b.fc ? fieldSpare(b) : null; return sp == null ? base : sp >= 0 ? 'Coil corner to the frame\u2019s inside: ' + fx(sp, 1) + ' mm to spare (green line).' : 'The coils no longer fit inside the frame: ' + fx(-sp, 1) + ' mm too big (red line).';
    }
    case '3v2': case '6v2': case '10v2': {
      if (key === 'L_mm' || key === 'w_brush_mm' || key === 'L_comm_mm') return 'The tool\u2019s side view, to scale: core ' + fx(b.ch.L_mm, 0) + ' mm, commutator ' + fx(b.ch.L_comm_mm, 0) + ' mm, brush ' + fx(b.ch.w_brush_mm, 1) + ' mm long.';
      if (no === 6 && key === 'S') return arrowed(String(a.w.C), String(b.w.C)) + ' bars, ' + arrowed(fx(MM * ex(a).barPitch, 1), fx(MM * ex(b).barPitch, 1)) + ' mm each.';
      if (no === 6 && key !== 'd_s_mm') return toothCaption(a, b, ch);
      if (no === 10 && key !== 'D_comm_mm') return 'The amber line is where the brush touches: ' + fx(READ.bars.f(b), 1) + ' bars.';
      const bot = MM * (b.d.D - 2 * b.d.d_s), com = MM * b.d.D_comm; return 'Dashed: the bottom of the slots, ' + fx(bot, 0) + ' mm across. The ' + fx(com, 0) + ' mm commutator ' + (com <= bot + 1e-6 ? (bot - com < 1 ? 'just fits.' : 'fits.') : 'no longer fits.');
    }
    case '4v1': case '5v1': if (windOpen(b)) return 'This winding cannot be built, so it has no paths to draw. ' + fixWords(b) + ' can close it.';
      return b.w.a + ' paths' + (b.d.plex > 1 ? ' (' + b.d.plex + ' windings side by side)' : '') + (need(b) ? ', ' + fx(pathAmps(b), 1) + ' A in each.' : '.');
    case '4v2': case '10v1': return need(b) ? 'The coil current reverses in ' + fx(commTime(b) * MM, 2) + ' ms' + (ch && need(a) ? ' (was ' + fx(commTime(a) * MM, 2) + ' ms)' : '') + '. Faster reversal makes a higher voltage, and sparks.' : 'Not calculated: the motor does not run.';
    case '5v2': return b.d.plex > 1 ? 'The ' + b.d.plex + ' windings take turns around the commutator, so a brush must reach all ' + b.d.plex + '.' : 'Simplex: the brush must cover at least 1 bar.';
    case '7v1': if (!Number.isInteger(b.w.C)) return b.d.S + ' slots \u00d7 ' + b.d.u + ' coil sides \u00f7 2 is not a whole number of coils, so this winding cannot be built.';
      return b.d.S + ' slots \u00d7 ' + b.d.u + ' coil side' + (b.d.u > 1 ? 's' : '') + (b.d.N_layer === 1 ? ' \u00f7 2 (single layer)' : '') + ' = ' + b.w.C + ' coils and ' + b.w.C + ' bars.';
    case '8v1': case '9v1': return need(b) ? 'Yellow is cool. Red is the limit. ' + (ch && need(a) ? 'Copper loss ' + fx(a.op.losses.P_cu, 0) + ' \u2192 ' + fx(b.op.losses.P_cu, 0) + ' W.' : '') : 'Not calculated: the motor does not run.';
    case '12v1': return need(b) ? (ch && need(a) ? 'The white dot is before. ' : '') + 'Near the top the curve flattens, and more flux takes much more field.' : 'Not calculated: the motor does not run.';
    case '13v1': return ch ? 'Dashed: before. Real bending is far too small to see.' : 'Real bending is far too small to see.';
    case '14v1': return need(b) ? 'The pull, plus the pole\u2019s weight, shared by ' + (b.ch.boltsPerPole === 1 ? 'one bolt.' : b.ch.boltsPerPole + ' bolts.') : 'Not calculated: the motor does not run.';
    default: return base;
  }
}
/** Spare between the field coil's corner and the frame bore, mm (engine fieldCoilFit via the checks). */
function fieldSpare(r) { return r.chk.fit && Number.isFinite(r.chk.fit.spare) ? MM * r.chk.fit.spare : null; }
/** Caption of the teeth's B–H view (Slots sample second()). */
function toothCaption(a, b, ch) {
  if (!runs(b)) return 'Not calculated for this motor.';
  const Bt = b.op.mag.B_t, A = ch && runs(a) ? fx(a.op.mag.B_t, 2) : null;
  return (A ? arrowed(A, fx(Bt, 2)) : fx(Bt, 2)) + ' T in the teeth. ' + (Bt >= 1.7 ? 'More flux would take far more field.' : Bt >= 1.5 ? 'More flux takes more and more field.' : 'The air gap takes most of the field.');
}
/** "Decision 6" or "Decisions 4, 6 and 7": the decisions that can close the winding of r. */
function fixWords(r) { const l = fixWinding(r); return l.length === 1 ? 'Decision ' + l[0] : 'Decisions ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
/** The decisions that can close the winding of result r: those of 4, 5, 6 and 7 with a choice that closes it (windingLayout). */
function fixWinding(r) {
  const ch = r.ch, ok = c => { try { return windingLayout(designOf(Object.assign({}, ch, c))).closes; } catch (e) { return false; } }, out = [];
  if (ok({ windingType: ch.windingType === 'lap' ? 'wave' : 'lap' })) out.push(DEC.LAP_WAVE);
  if ([1, 2, 3].some(m => m !== ch.plex && ok({ plex: m }))) out.push(DEC.PLEX);
  if (FIX_SLOT_TRIES.some(k => ok({ S: ch.S + k }))) out.push(DEC.SLOTS);
  if ([1, 2].some(n => [1, 2, 3, 4].some(u => (n !== ch.N_layer || u !== ch.u) && ok({ N_layer: n, u })))) out.push(DEC.LAYERS);
  return out.length ? out : [DEC.LAP_WAVE, DEC.PLEX, DEC.SLOTS];
}

// Status box, in the approved sample's words (dev_notes/storyboard_scene/build.mjs status(); briefing §3).
const FIRST = { [DEC.POLES_GAP]: 'tipReversed', [DEC.PLEX]: 'brushBars' };   // shown first at these steps
/** A check of this or an earlier decision, in plain words, true for this design. */
function ownWords(c, r) {
  const W = {
    slotDepth: () => 'slot depth is ' + c.value + ' times the width (' + fx(LIMITS.slotDepthToWidthMax, 1) + ' at most)',
    slotWidth: () => 'slot width is ' + c.value + ' of the slot pitch (usual ' + LIMITS.slotWidthToPitch.join(' to ') + ')',
    Bav: () => 'average gap flux density is ' + c.value + ' (usual ' + LIMITS.Bav.join(' to ') + ' T)',
    tipReversed: () => 'the armature reaction is outside the model, so speed and flux are rough',
    ac: () => 'electric loading is ' + c.value + ' (' + fx(LIMITS.ac[0], 0) + ' at least)',
    voltsPerBar: () => plain(c.value) + ' between bars (' + LIMITS.voltsPerBarMax + ' V at most)',
    barPitchWarn: () => 'bar and insulation take ' + fx(MM * ex(r).barPitch, 1) + ' mm (' + fx(MM * LIMITS.barPitchWarn_m, 1) + ' mm is usual)',
    barPitchReject: () => 'bar and insulation take only ' + fx(MM * ex(r).barPitch, 1) + ' mm (' + fx(MM * LIMITS.barPitchReject_m, 1) + ' mm at least)',
    fieldJ: () => 'field current density is ' + plain(c.value) + ' (' + fx(LIMITS.fieldJ_max / A_MM2, 1) + ' at most)',
    armJ: () => 'current density is ' + plain(c.value) + ' (usual ' + fx(LIMITS.armJ[0] / A_MM2, 1) + ' to ' + fx(LIMITS.armJ[1] / A_MM2, 1) + ')',
    frameB: () => 'frame flux density is ' + plain(c.value) + ' (usual ' + LIMITS.frameB.join(' to ') + ' T)',
    toothRoot: () => 'the tooth is too narrow at its root: ' + plain(c.value) + ' (' + fx(MM * LIMITS.toothRootMin_m, 1) + ' mm at least)',
    commUnderCoils: () => 'the ' + fx(MM * r.d.D_comm, 0) + ' mm commutator is wider than the slot bottoms, ' + fx(MM * (r.d.D - 2 * r.d.d_s), 0) + ' mm across',
    brushOnComm: () => 'the brush is longer than the commutator',
    'wind-closes': () => 'the winding does not close'
  };
  if (/^wind-/.test(c.id) && !W[c.id]) return 'the winding cannot be built: ' + plain(c.label.replace(/^Winding: /, '')).replace(/^./, x => x.toLowerCase());
  return W[c.id] ? W[c.id]() : plain(c.label) + ': ' + plain(c.value || '') ;
}
/** A check of a later decision, in plain words, true for this design. */
function laterWords(c, r) {
  const W = { coilFit: 'the field coils do not fit inside the frame', fieldRise: 'the field coils are too hot', armRise: 'the armature is too hot', poleB: 'the pole flux density is out of its usual range',
    frameB: 'the frame flux density is out of its usual range', rotorSpeed: 'the rotor surface is too fast', armJ: 'the armature current density is out of its usual range',
    ATratio: 'the field is ' + (ex(r).ratio > LIMITS.fieldToArmAT[1] ? 'strong' : 'weak') + ' for this armature', brushBars: 'the brush covers too few bars', fieldJ: 'the field current density is high',
    slotFill: 'copper fills ' + fx(PCT * ex(r).fill, 0) + ' % of the slot, over the ' + fx(PCT * LIMITS.slotFillMax, 0) + ' % limit. It needs thinner wire',
    e_r: 'the brushes may spark', voltsPerBar: 'too many volts between bars', commUnderCoils: 'the commutator no longer fits under the coil ends',
    barPitchReject: 'the commutator bars are too narrow to build', barPitchWarn: 'the commutator bars are narrow', 'wind-closes': 'the winding does not close', ratedOutput: 'the motor does not run' };
  if (/^wind-/.test(c.id) && !W[c.id]) return 'the winding cannot be built with these choices';
  return W[c.id] || plain(c.label).replace(/^./, x => x.toLowerCase());
}
/** The checks of a result with the bar-pitch pair counted once and "does not run" left out while the winding is open (briefing §3). */
function counted(r) {
  const cs = r.chk.checks, bad = id => { const c = cs.find(x => x.id === id); return c && c.status !== 'ok'; }, rejFail = cs.some(c => c.id === 'barPitchReject' && c.status === 'fail');
  return cs.filter(c => !(c.id === 'barPitchReject' && !rejFail) && !(c.id === 'barPitchWarn' && rejFail) && !(c.id === 'ratedOutput' && bad('wind-closes')));
}
/** Status box rows of step no for before a and after b: [[light, lead, words]], the step's status and its lock words (build.mjs status()). */
function statusRows(no, a, b) {
  const lead = c => c.id === FIRST[no] ? 0 : 1, sev = c => c.status === 'fail' ? 0 : 1, more = (l, w) => l.length > 1 ? ', and ' + (l.length - 1) + ' more' + w + '.' : '.';
  const cs = counted(b), all = cs.filter(c => c.decision <= no && c.status !== 'ok');
  const st = all.some(c => c.status === 'fail') ? 'fail' : all.length ? 'warn' : 'ok';
  const mine = all.filter(c => c.decision === no).sort((x, y) => sev(x) - sev(y) || lead(x) - lead(y));
  const old = all.filter(c => c.decision !== no).sort((x, y) => sev(x) - sev(y) || x.decision - y.decision);
  const was = new Map(a.chk.checks.map(c => [c.id, c.status])), rows = [];
  if (windOpen(b) && no < DEC.LAYERS && !(mine[0] && /^wind-/.test(mine[0].id))) rows.push(['none', 'Not judged yet:', 'the winding cannot be built with these choices. ' + fixWords(b) + ' can close it.']);
  if (mine[0]) rows.push([mine[0].status, mine[0].status === 'fail' ? 'Red, it blocks the design.' : 'Amber, you may lock.', cap(ownWords(mine[0], b)) + more(mine, '')]);
  else if (!rows.length) rows.push(['ok', 'Green for this step.', '']);
  if (old[0]) rows.push([old[0].status, 'From decision ' + old[0].decision + ':', ownWords(old[0], b) + more(old, '')]);
  const said = rows.length && rows[0][0] === 'none';                   // "Not judged yet" already speaks for the winding
  const la = cs.filter(c => c.decision > no && !(said && (/^wind-/.test(c.id) || c.id === 'ratedOutput')) && (c.status === 'fail' || (trialChanged() && c.status === 'warn' && was.get(c.id) !== 'warn')));
  const f = la.filter(c => c.status === 'fail').sort((x, y) => lead(x) - lead(y) || x.decision - y.decision), l = f.length ? f : la.sort((x, y) => x.decision - y.decision);
  if (l[0] && rows.length < 3) rows.push(['none', (f.length ? 'To fix at decision ' : 'For decision ') + l[0].decision + ':', laterWords(l[0], b) + more(l, f.length ? ' to fix' : '')]);
  return { st, rows: rows.slice(0, 3), fails: all.filter(c => c.status === 'fail') };
}
/** Decisions that can fix the red checks of the trial: their own decisions, or 4 to 7 for the winding (windingLayout). */
function waysOut(fails, b, no) {
  const out = new Set();
  for (const c of fails) {
    if (/^wind-/.test(c.id)) fixWinding(b).forEach(n => out.add(n));
    else if (c.decision !== no) out.add(c.decision);
  }
  out.delete(no);
  return [...out].filter(n => OPEN_DECISIONS.includes(n)).sort((x, y) => x - y);
}

/* ═══ PICTURES ═══ */
// Flat pictures (steps.json kind "flat"; lab.js draws them by name). Each takes before a, after b, whether the trial
// changed, and the box size; returns an SVG element.
const FLAT = {
  /** The parallel paths between the brushes, one line each (lab.js paths). */
  paths(a, b, ch, W, H) {
    const g = svg(W, H, 'The ' + b.w.a + ' parallel paths between the brushes'), n = b.w.a, shown = Math.min(n, PATHS_MAX_DRAWN), y0 = 30, y1 = H - 30, gap = (y1 - y0) / Math.max(1, shown - 1), xl = 30, xr = W - 30, cy = (y0 + y1) / 2;
    for (const x of [xl, xr]) g.appendChild(s('line', { x1: x, y1: y0 - 10, x2: x, y2: y1 + 8, stroke: C.brush, 'stroke-width': 10 }));
    text(g, xl - 18, cy + 6, '+', { a: 'middle', s: 20 }); text(g, xr + 18, cy + 6, '\u2212', { a: 'middle', s: 20 });
    for (let i = 0; i < shown; i++) {
      const y = shown === 1 ? cy : y0 + gap * i, nc = Math.max(3, Math.round(12 * 2 / n)), X0 = xl + 30, X1 = xr - 30, p = (X1 - X0) / nc, rr = Math.min(p / 2, 10, gap * 0.6);
      let d = 'M' + xl + ' ' + f1(y) + 'H' + X0; for (let k = 0; k < nc; k++) d += 'a' + f1(p / 2) + ' ' + f1(rr * 1.25) + ' 0 0 1 ' + f1(p) + ' 0'; d += 'H' + xr;
      const col = b.d.plex > 1 ? TRIPLEX[i % b.d.plex] : C.cu;
      g.appendChild(s('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 7 })); g.appendChild(s('path', { d, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
      g.appendChild(s('path', { d: 'M0 0l-9 6v-12z', fill: C.ink, transform: 'translate(' + (xl + 24) + ' ' + f1(y) + ')' }));
    }
    text(g, W / 2, 16, n + ' paths' + (n > shown ? ' (' + shown + ' drawn)' : ''), { a: 'middle', s: 15 });
    if (runs(b)) text(g, W / 2, H - 6, 'about ' + fx(b.w.C / n, 0) + ' coils in each \u00b7 ' + fx(pathAmps(b), 1) + ' A in each', { a: 'middle', s: 13 });
    return g;
  },
  /** Coil current while the brush reverses it, on one time scale for before and after (lab.js reversing). */
  reversing(a, b, ch, W, H) {
    const g = svg(W, H, 'Current in one coil while a brush reverses it');
    if (!runs(b)) { text(g, W / 2, H / 2, 'Not calculated: the motor does not run.', { a: 'middle', s: 14 }); return g; }
    const t = commTime(b) * MM, ta = ch && runs(a) ? commTime(a) * MM : null, I = pathAmps(b), Ia = ta != null ? pathAmps(a) : null;
    const Tmax = Math.max(t, ta || 0) * 1.6, Imax = Math.max(I, Ia || 0) * 1.15, x0 = 58, x1 = W - 12, y0 = 18, y1 = H - 36, ym = (y0 + y1) / 2;
    const X = q => x0 + (x1 - x0) * q / Tmax, Y = i => ym - (y1 - y0) / 2 * i / Imax, sp = (Tmax - t) / 2;
    g.appendChild(s('rect', { x: X(sp), y: y0, width: X(sp + t) - X(sp), height: y1 - y0, fill: '#ffe7ae' }));
    g.appendChild(s('path', { d: 'M' + x0 + ' ' + y0 + 'V' + y1 + 'H' + x1, fill: 'none', stroke: C.ink, 'stroke-width': 2 }));
    g.appendChild(s('line', { x1: x0, x2: x1, y1: ym, y2: ym, stroke: C.ink, 'stroke-width': 1 }));
    if (ta != null) { const sa = (Tmax - ta) / 2; poly(g, [[X(0), Y(Ia)], [X(sa), Y(Ia)], [X(sa + ta), Y(-Ia)], [X(Tmax), Y(-Ia)]], { w: 2.5, d: '8 6', halo: false }); }
    poly(g, [[X(0), Y(I)], [X(sp), Y(I)]], { c: C.red, w: 4.5 }); poly(g, [[X(sp + t), Y(-I)], [X(Tmax), Y(-I)]], { c: C.blue, w: 4.5 }); poly(g, [[X(sp), Y(I)], [X(sp + t), Y(-I)]], { c: C.amb, w: 4.5 });
    text(g, x0 - 5, Y(I) + 5, '+' + fx(I, 1) + ' A', { a: 'end', s: 12 }); text(g, x0 - 5, Y(-I) + 5, '\u2212' + fx(I, 1) + ' A', { a: 'end', s: 12 }); text(g, x0 - 5, ym + 4, '0', { a: 'end', s: 12 });
    const yb = y1 + 9; g.appendChild(s('line', { x1: X(sp), x2: X(sp + t), y1: yb, y2: yb, stroke: C.ink, 'stroke-width': 2 }));
    text(g, (X(sp) + X(sp + t)) / 2, H - 6, fx(t, 2) + ' ms to reverse' + (ta != null ? ' (dashed: ' + fx(ta, 2) + ' ms)' : ''), { a: 'middle', s: 13 });
    return g;
  },
  /** The teeth's steel curve with the working point, before (white) and after (lab.js curve; Slots sample bh). */
  teeth(a, b, ch, W, H) { return bhCurve(b.d.armatureSteel, ch && runs(a) ? [a.op.mag.H_t, a.op.mag.B_t] : null, runs(b) ? [b.op.mag.H_t, b.op.mag.B_t] : null, { Hm: 32000, Bm: 2.2, max: LIMITS.toothB_max, soft: true, yt: [1, 2], xt: [10000, 20000, 30000], dot: C.arm, words: 'amber: over ' + fx(LIMITS.toothB_max, 1) + ' T' }, W, H, 'B–H curve of the tooth steel with the teeth marked'); },
  /** The frame's steel curve with the working point and the usual band (lab.js 12s). */
  frame(a, b, ch, W, H) { return bhCurve(b.d.frameSteel, ch && runs(a) ? [a.op.mag.H_y, a.op.mag.B_y] : null, runs(b) ? [b.op.mag.H_y, b.op.mag.B_y] : null, { Hm: 3200, Bm: 1.9, band: LIMITS.frameB, yt: [0.5, 1, 1.5], xt: [1000, 2000, 3000], dot: C.frame }, W, H, 'B–H curve of the frame steel with the frame marked'); },
  /** The shaft's bending under the rotor's weight, drawn much deeper (lab.js 13s). */
  bending(a, b, ch, W, H) {
    const g = svg(W, H, 'The shaft bending under the rotor\u2019s weight, drawn much deeper');
    if (!runs(b)) { text(g, W / 2, H / 2, 'Not calculated: the motor does not run.', { a: 'middle', s: 14 }); return g; }
    const sb = shaftOf(b), sa = ch && runs(a) ? shaftOf(a) : null, l = b.ch.span_mm, la = a.ch.span_mm, span = Math.max(l, la), X = x => W / 2 + x * (W - 40) / span, y0 = 44, k = Math.min(BEND_K, (H - 110) / Math.max(1, UM * Math.max(sb.delta, sa ? sa.delta : 0)));
    const Y = u => y0 + u * k, sag = (L, de) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, q = Math.min(t, 1 - t); return [X((t - 0.5) * L), Y(de * (3 * q - 4 * q * q * q))]; });
    text(g, W / 2, 16, 'Drawn about ' + fx(k * 1000 / ((W - 40) / span), 0) + ' times too deep', { a: 'middle', s: 12, w: 600 });
    g.appendChild(s('line', { x1: X(-l / 2) - 8, x2: X(l / 2) + 8, y1: y0, y2: y0, stroke: C.ink, 'stroke-width': 1, 'stroke-dasharray': '5 4' }));
    if (sa) poly(g, sag(la, UM * sa.delta), { d: '9 6', w: 2.5 });
    poly(g, sag(l, UM * sb.delta), { w: 7, c: C.grey });
    for (const x of [-l / 2, l / 2]) g.appendChild(s('path', { d: 'M' + f1(X(x)) + ' ' + (y0 + 5) + 'l-11 19h22z', fill: C.bearing, stroke: C.ink, 'stroke-width': 1.5 }));
    arrow(g, W / 2, y0 - 26, W / 2, Y(UM * sb.delta) - 6, C.force, 4);
    text(g, W / 2 + 10, y0 - 10, fx(sb.W, 0) + ' N', { s: 13, c: C.force });
    text(g, W / 2, Math.min(H - 8, Y(UM * sb.delta) + 30), fx(UM * sb.delta, 1) + ' µm', { a: 'middle', s: 18 });
    return g;
  }
};
/** The flat picture of a step's place: name (steps.json) → drawing. */
const FLAT_OF = { '4s': 'paths', '5s': 'paths', '4t': 'reversing', '10s': 'reversing', '6t': 'teeth', '12s': 'frame', '13s': 'bending' };
/** A B–H curve with the working points (lab.js curve). */
function bhCurve(steel, A, B, o, W, H, label) {
  const g = svg(W, H, label), c = BH_CURVES[steel], x0 = 40, y0 = H - 36, x1 = W - 10, y1 = 10, X = h => x0 + (x1 - x0) * Math.min(1, h / o.Hm), Y = q => y0 - (y0 - y1) * q / o.Bm;
  if (o.band) g.appendChild(s('rect', { x: x0, y: Y(o.band[1]), width: x1 - x0, height: Y(o.band[0]) - Y(o.band[1]), fill: ZONE.band }));
  if (o.max) g.appendChild(s('rect', { x: x0, y: y1, width: x1 - x0, height: Y(o.max) - y1, fill: o.soft ? ZONE.amber : ZONE.red }));
  g.appendChild(s('path', { d: 'M' + x0 + ' ' + y1 + 'V' + y0 + 'H' + x1, fill: 'none', stroke: C.ink, 'stroke-width': 2 }));
  for (const q of o.yt) text(g, x0 - 5, Y(q) + 4, q + ' T', { a: 'end', s: 12, halo: false });
  for (const h of o.xt) text(g, X(h), y0 + 15, String(h / 1000), { a: 'middle', s: 12, halo: false });
  text(g, (x0 + x1) / 2, H - 4, 'field the steel needs, kA/m', { a: 'middle', s: 12, halo: false });
  let d = ''; for (let i = 0; i < c.B.length; i++) { let h = c.H[i], q = c.B[i]; if (h > o.Hm) { const h0 = c.H[i - 1], q0 = c.B[i - 1], f = (o.Hm - h0) / (h - h0); h = o.Hm; q = q0 + (q - q0) * f; } d += (i ? 'L' : 'M') + f1(X(h)) + ' ' + f1(Y(q)); if (h >= o.Hm) break; }
  g.appendChild(s('path', { d, fill: 'none', stroke: C.flux, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
  if (o.band) text(g, x1 - 4, Y(o.band[0]) - 5, 'usual ' + o.band.join(' to ') + ' T', { a: 'end', s: 12, c: C.ok });
  if (o.words) text(g, x1 - 4, (y1 + Y(o.max)) / 2 + 4, o.words, { a: 'end', s: 12, c: '#7a4a00' });
  if (A) g.appendChild(s('circle', { cx: X(A[0]), cy: Y(A[1]), r: 6, fill: '#fff', stroke: C.ink, 'stroke-width': 2.5 }));
  if (B) g.appendChild(s('circle', { cx: X(B[0]), cy: Y(B[1]), r: 7, fill: o.dot, stroke: C.ink, 'stroke-width': 2.5 }));
  return g;
}

/** Marks drawn over a 3D impact picture, with px(x, y, z) from motor mm to the picture's px. */
const OVER = {
  /** The slot-bottom circle against the commutator (lab.js 3t; Slots sample 'under'). */
  commRoom(g, px, r) { const bot = MM * (r.d.D - 2 * r.d.d_s), ok = MM * r.d.D_comm <= bot + 1e-6, x = commX(motorSizes(r)), pts = []; for (let i = 0; i <= 60; i++) { const t = (i - 30) * 3 * Math.PI / 180; pts.push(px(x, bot / 2 * Math.cos(t), bot / 2 * Math.sin(t))); } poly(g, pts, { c: ok ? C.ok : C.fail, w: 3, d: '9 6' }); },
  /** The amber line where the brush touches, and the bars it covers (lab.js brushMark). */
  under(g, px, r) { const m = motorSizes(r), x = commX(m), rr = m.Dcomm / 2, h = m.tb / 2, p = px(x, rr + 0.6 * m.k, -h), q = px(x, rr + 0.6 * m.k, h); poly(g, [p, q], { c: C.amb, w: 6 }); text(g, (p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 12, 'Covers ' + fx(READ.bars.f(r), 1) + ' bars' + (r.w.m > 1 ? ', needs ' + r.w.m : ''), { a: 'middle', s: 14, c: READ.bars.f(r) < r.w.m ? C.fail : C.ink }); },
  /** The 4.0 mm usual bar pitch against the bars (Slots sample second()). */
  bars(g, px, r) { const m = motorSizes(r), x = commX(m), R0 = m.Dcomm / 2, hh = MM * LIMITS.barPitchWarn_m / 2 / R0, P1 = px(x, (R0 + 1.6 * m.k) * Math.cos(hh), -(R0 + 1.6 * m.k) * Math.sin(hh)), P2 = px(x, (R0 + 1.6 * m.k) * Math.cos(hh), (R0 + 1.6 * m.k) * Math.sin(hh)); poly(g, [P1, P2], { c: C.fail, w: 3 }); text(g, Math.max(P1[0], P2[0]) + 8, P1[1] + 5, fx(MM * LIMITS.barPitchWarn_m, 1) + ' mm', { s: 13, c: C.fail }); },
  /** The coil's corner against the frame bore: green with room, red when it hits (lab.js coilRoom). */
  coilRoom(g, px, r) { const m = motorSizes(r), Rfi = m.Do / 2 - m.ty, sp = fieldSpare(r), bad = sp != null && sp < 0, pts = []; for (let i = 0; i <= 50; i++) { const t = (-70 + 140 * i / 50) * Math.PI / 180; pts.push(px(-0.5, Rfi * Math.cos(t), Rfi * Math.sin(t))); } poly(g, pts, { c: bad ? C.fail : C.ok, w: 3.5 }); },
  /** The temperature scale under the armature or field coil picture. */
  heat(g, px, r, a, W, H, key) { const rise = runs(r) ? (key === 'F' ? r.op.dT_F : r.op.dT_A) : null, was = trialChanged() && runs(a) ? (key === 'F' ? a.op.dT_F : a.op.dT_A) : null; if (rise != null) text(g, W / 2, 20, fx(rise, 0) + ' °C above the room', { a: 'middle', s: 16 }); heatScale(g, W, H - 40, rise, was, riseLimit(r)); }
};

/* ═══ PANELS ═══ */
let root = null, on = false, last = '', queued = 0, snapT = 0, before = null, after = null, focusNext = false;
const $ = id => document.getElementById(id);
/** Build the screen's fixed frame once (header, three places, readings, one press away, menu and sheet dialogs). */
function build() {
  if (root) return;
  root = $('st-root');
  const head = el('header', { class: 'st-head' }, el('h2', { id: 'st-title', tabindex: '-1' }), el('span', { class: 'st-badge' }, 'ECE 3033 \u00b7 v0.9.0'),
    el('button', { type: 'button', id: 'st-bmenu', 'aria-haspopup': 'dialog', onclick: openMenu }, 'Menu'));
  const choose = el('section', { class: 'st-choose', 'aria-label': 'Your choice' }, el('p', { id: 'st-line', class: 'st-line', 'aria-live': 'polite' }), el('div', { id: 'st-ctl', class: 'st-ctl' }),
    el('div', { id: 'st-status', class: 'st-status', role: 'status' }), el('div', { id: 'st-out', class: 'st-row' }), el('div', { class: 'st-row' }, el('button', { type: 'button', id: 'st-lock', class: 'go', onclick: lock }), el('button', { type: 'button', id: 'st-undo', onclick: undo }, 'Undo')));
  const main = el('section', { class: 'st-main', 'aria-label': 'The motor' }, el('div', { id: 'st-stage', class: 'st-view' }, el('h3', { id: 'st-mh', class: 'st-mh' }), el('div', { id: 'st-flat', class: 'st-flat' }), el('div', { id: 'st-marks', class: 'st-marks' }), el('p', { id: 'st-none', class: 'st-none' })));
  const side = el('section', { id: 'st-side', class: 'st-side', 'aria-label': 'What it changes' }, card('v1'), card('v2'));
  const read = el('section', { id: 'st-read', class: 'st-read', 'aria-label': 'What the motor does' });
  const press = el('nav', { class: 'st-more', 'aria-label': 'One press away' }, el('span', null, 'One press away:'),
    ...[['checks', 'All checks'], ['results', 'All results'], ['equations', 'Equations'], ['notes', 'Notes'], ['drawings', 'Drawings']].map(([k, t]) => el('button', { type: 'button', 'data-sheet': k, onclick: () => sheet(k) }, t)));
  const dlg = el('dialog', { id: 'st-sheet', class: 'st-sheet', 'aria-labelledby': 'st-sh' }, el('button', { type: 'button', class: 'st-shut', onclick: () => $('st-sheet').close() }, 'Close'), el('div', { id: 'st-tabs', class: 'st-tabs', role: 'tablist' }), el('h3', { id: 'st-sh' }), el('div', { id: 'st-body' }));
  const menu = el('dialog', { id: 'st-menu', class: 'st-sheet st-menu', 'aria-label': 'Menu' }, el('button', { type: 'button', class: 'st-shut', onclick: () => $('st-menu').close() }, 'Close'), el('div', { id: 'st-mbody' }));
  root.append(head, el('div', { class: 'st-grid' }, choose, main, side, read, press), dlg, menu);
  addEventListener('resize', () => { if (on) later(); });
}
/** An impact card: heading, picture box, caption. */
function card(id) { return el('div', { class: 'st-card', id: 'st-' + id }, el('h3', { id: 'st-' + id + 'h' }), el('div', { class: 'st-view st-pic', id: 'st-' + id + 'b' }), el('p', { id: 'st-' + id + 'c', class: 'st-cap' })); }

/** One control of the step: a slider with − and + (numbers) or a row of buttons (choices). */
function control(c, no) {
  const t = state.trial, l = state.committed, R = rangesFor(t.hp), k = c.key;
  if (!k) return el('div', { class: 'st-c' }, el('div', { class: 'st-t' }, c.name), el('div', { class: 'st-opts', role: 'group', 'aria-label': c.name }, el('button', { type: 'button', 'aria-pressed': 'true', disabled: true }, fx(t.V_T || REFERENCE_DESIGN.V_T, 0) + ' V')));
  const opts = optionsFor(k, R);
  if (opts) {
    const was = no === DEC.RATING ? l.hp : l[k], now = t[k];
    return el('div', { class: 'st-c' + (now !== was ? ' on' : '') }, el('div', { class: 'st-t', id: 'st-l-' + k }, c.name, el('s', null, now !== was ? 'was ' + optLabel(k, was) : '')),
      el('div', { class: 'st-opts', role: 'group', 'aria-labelledby': 'st-l-' + k }, opts.map(o => el('button', { type: 'button', 'aria-pressed': String(o === now), class: o === was && o !== now ? 'was' : null,
        onclick: () => pick(k, o, no) }, optLabel(k, o)))));
  }
  const [lo, hi, st = 1] = R[k], dp = c.decimals, id = 'st-i-' + k, unit = c.unit ? ' ' + c.unit : '', words = v => (k.endsWith('AWG') ? 'AWG ' : '') + fx(v, dp) + unit;
  const set = v => { v = Number((Math.round(cl(v, lo, hi) / st) * st).toFixed(4)); if (v !== state.trial[k]) pick(k, v, no); };
  return el('div', { class: 'st-c' + (t[k] !== l[k] ? ' on' : '') }, el('label', { class: 'st-t', for: id }, c.name, el('s', null, t[k] !== l[k] ? 'was ' + words(l[k]) : ''), el('b', null, words(t[k]))),
    el('div', { class: 'st-r' }, el('button', { type: 'button', 'aria-label': c.name + ', less', onclick: () => set(state.trial[k] - st) }, '\u2212'),
      el('input', { type: 'range', id, min: lo, max: hi, step: st, value: t[k], 'aria-valuetext': words(t[k]), oninput: e => set(Number(e.target.value)) }),
      el('button', { type: 'button', 'aria-label': c.name + ', more', onclick: () => set(state.trial[k] + st) }, '+')));
}
/** The choices offered for a key, or null for a number on a slider. */
function optionsFor(k, R) {
  return { hp: RATINGS_HP, P: POLE_CHOICES, windingType: ['wave', 'lap'], plex: [1, 2, 3], N_layer: [1, 2], u: [1, 2, 3, 4].filter(u => u >= R.u[0] && u <= R.u[1]),
    frameSteel: FRAME_STEELS, boltsPerPole: BOLT_COUNTS, boltSize: BOLT_SIZES }[k] || null;
}
/** Words for a choice. */
function optLabel(k, v) {
  return { hp: v + ' hp', P: String(v), windingType: v === 'lap' ? 'Lap' : 'Wave', plex: cap(PLEX_NAMES[v]), N_layer: v === 1 ? 'Single' : 'Double', frameSteel: BH_CURVES[v] ? BH_CURVES[v].label.replace(/ \(.*\)$/, '') : v }[k] || String(v);
}
/** A control was moved: the trial takes the new value (decision 1: the rating's starting design) and the screen follows. */
function pick(k, v, no) {
  last = k;
  if (k === 'hp') state.trial = startingPoint(v); else state.trial[k] = v;
  if (!queued) queued = setTimeout(() => { queued = 0; setTrial({}); }, QUEUE_MS);
}
/** Lock the step (app.js lockDecision: never while red). */
function lock() { last = ''; focusNext = true; lockDecision(); }
/** Undo the change: the trial goes back to the locked design. */
function undo() { last = ''; state.trial = Object.assign({}, state.committed); setTrial({}); }

/** Draw the reading row: name, before → after, % change, a bar with zones (Slots sample tiles). */
function readings(no, a, b) {
  const box = $('st-read'); box.replaceChildren();
  for (const key of STEP_READS[no]) {
    const q = READ[key], needs = q.needsOp !== false, p = runs(a) || !needs ? val(q.f, a) : null, v = runs(b) || !needs ? val(q.f, b) : null;
    const ch = trialChanged() && p != null && v != null && fx(p, q.dp) !== fx(v, q.dp), end = barEnd(q, b.ch.hp), X = x => BAR_W * cl(x / end, 0, 1), bad = zoneOf(q, b, v);
    const h = el('h3', null, readName(q, b)); if (ch && q.unit !== '%' && Math.abs(PCT * (v - p) / p) >= SAME_PCT) h.append(el('b', null, pctWords(p, v)));
    const n = el('div', { class: 'st-n' + (bad ? ' z-' + bad : '') }, v == null ? (b.w.closes ? 'does not run' : 'winding open') : [ch ? el('s', null, fx(p, q.dp) + ' \u2192 ') : '', fx(v, q.dp) + (q.unit ? ' ' + q.unit : '')]);
    const g = s('svg', { viewBox: '0 0 ' + BAR_W + ' ' + BAR_H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    g.appendChild(s('rect', { x: 0, y: 6, width: BAR_W, height: 14, fill: ZONE.track }));
    if (q.zone) { const z = q.zone(b), col = z.beyond === 'red' ? ZONE.red : z.beyond === 'amber' ? ZONE.amber : ZONE.shown;
      if (z.max != null) g.appendChild(s('rect', { x: X(z.max), y: 6, width: BAR_W - X(z.max), height: 14, fill: col }));
      if (z.min != null) g.appendChild(s('rect', { x: 0, y: 6, width: X(z.min), height: 14, fill: col }));
      if (z.red != null) g.appendChild(s('rect', { x: 0, y: 6, width: X(z.red), height: 14, fill: ZONE.red }));
      if (z.band) { g.appendChild(s('rect', { x: 0, y: 6, width: X(z.band[0]), height: 14, fill: col })); g.appendChild(s('rect', { x: X(z.band[1]), y: 6, width: BAR_W - X(z.band[1]), height: 14, fill: col })); }
      for (const m of [z.max, z.min, z.red].concat(z.band || []).filter(x => x != null)) g.appendChild(s('rect', { x: X(m) - 1, y: 2, width: 2.5, height: 24, fill: z.beyond === 'shown' ? C.soft : C.fail })); }
    if (q.target) g.appendChild(s('rect', { x: X(q.target(b)) - 1, y: 2, width: 2.5, height: 24, fill: C.ok }));
    if (v != null) g.appendChild(s('rect', { x: 0, y: 6, width: X(v), height: 14, fill: q.col }));
    if (v != null && v > end) g.appendChild(s('path', { d: 'M' + (BAR_W - 14) + ' 6l12 7l-12 7z', fill: '#fff' }));   // past the end: filled, with an arrow
    if (ch) g.appendChild(s('rect', { x: X(p) - 1.5, y: 1, width: 3, height: 24, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 }));
    const words = q.words ? q.words(b) : '';
    box.append(el('div', { class: 'st-tile' }, h, n, g, words ? el('p', null, key === 'bars' && b.w.m > 1 && trialChanged() && a.w.m !== b.w.m ? 'now needs at least ' + b.w.m : words) : null));
  }
}

/** The status box, the lock button's words and the ways out (briefing §3). */
function statusBox(no, a, b) {
  const S = statusRows(no, a, b), box = $('st-status'); box.replaceChildren();
  for (const [lt, lead, words] of S.rows) box.append(el('p', null, light(lt), el('b', null, lead + ' '), words));
  if (no === DEC.RATING && state.trial.hp !== state.committed.hp && state.locked.size > 1) box.append(el('p', null, light('warn'), el('b', null, 'Locking a new rating '), 'starts its own design and unlocks the others. Undo last lock, in the menu, brings yours back.'));
  const held = state.locked.has(no) && !trialChanged(), btn = $('st-lock');
  btn.disabled = S.st === 'fail'; btn.textContent = S.st === 'fail' ? 'Cannot lock' : held ? 'Locked: go on' : S.st === 'warn' ? 'Lock with warning' : 'Lock and go on';
  $('st-undo').disabled = !trialChanged();
  const out = $('st-out'); out.replaceChildren();
  if (S.st === 'fail') for (const n of waysOut(S.fails, b, no)) out.append(el('button', { type: 'button', onclick: () => { last = ''; focusNext = true; keepAndGo(n); } }, 'Go to decision ' + n));
  return S;
}

/** The explanation line, with Hear it when a voice is there (Voice: say() only after a press). */
function line(no, a, b) {
  const t = story(no, a, b, last), p = $('st-line'); p.replaceChildren(t);
  if (Voice.available()) p.append(el('button', { type: 'button', class: 'st-hear', onclick: () => Voice.say('st-' + no, t) }, 'Hear it'));
}

/** Main view: the motor on the shared 3D surface, with this step's view; the flat cross section when there is no 3D. */
function mainView(no, a, b) {
  const st = STEP[no], g = Stage3D.ok() ? Stage3D.setDesign(b) : motorSizes(b), gl = no === DEC.RATING && b.ch.hp !== a.ch.hp ? motorSizes(a) : null;
  $('st-mh').textContent = trialChanged() ? st.main_view.heading_after : st.main_view.heading_before;
  const flat = $('st-flat'), none = $('st-none'); none.textContent = '';
  if (!Stage3D.ok()) {                                  // no 3D: the tool's flat cross section (briefing §5)
    flat.replaceChildren(sectionSvg(b, Math.max(240, $('st-stage').clientWidth - 8), {})); $('st-marks').replaceChildren();
    none.textContent = Stage3D.failed() || 'This browser cannot draw 3D, so the cross section is drawn flat.'; return;
  }
  flat.replaceChildren();
  Stage3D.attach($('st-stage'));
  Stage3D.pair(gl ? a : null);
  const v = viewOf(no, 'main', g, gl, last); Object.assign(v, { spin: 0, labels: [], lit: v.lit || [], open: !!OPEN_THIN[no] });
  if (g.missing.length) none.textContent = g.missing.map(m => m.words).join(' ');
  Stage3D.view(v);
}
/** Marks over the main view, placed when the view rests (Stage3D.onRest): names, sizes, the locked design dashed. */
function marks() {
  if (!on) return;
  const box = $('st-marks'), no = state.current, a = before, b = after, W = box.clientWidth, H = box.clientHeight; box.replaceChildren();
  if (!Stage3D.ok() || !Stage3D.motor() || !W || !H) return;
  const g = svg(W, H, ''), P = (x, y, z) => { const q = Stage3D.point(x, Math.hypot(y, z), Math.atan2(z, y), 'frame'); return q ? [q[0], q[1]] : [0, 0]; };
  g.setAttribute('aria-hidden', 'true'); g.removeAttribute('role'); box.append(g);
  const m = Stage3D.sizes(), ch = trialChanged(), tags = [];
  const tag = (lines, corner, to, warn) => tags.push({ lines, corner, to, warn });
  switch (no) {
    case 1: { tag([b.ch.hp + ' hp' + (ch && a.ch.hp !== b.ch.hp ? ' (right), ' + a.ch.hp + ' hp (left)' : '')], 'tl'); break; }
    case 2: { const r = m.D / 2 + m.g / 2; tag(['Air gap ' + fx(b.ch.g_mm, 1) + ' mm'], 'tl', P(-0.5, r * Math.cos(0.35), r * Math.sin(0.35))); tag([b.d.P + ' poles'], 'tr'); break; }
    case 3: { if (ch) { const lm = motorSizes(a), x = Stage3D.motor().g.rotor.position.x / SCENE_PER_MM + (-lm.L / 2 - 6 * lm.k), pts = []; for (let i = 0; i <= 72; i++) { const t = i * 5 * Math.PI / 180; pts.push(P(x, lm.D / 2 * Math.cos(t), lm.D / 2 * Math.sin(t))); } poly(g, pts, { d: '10 7', w: 3 }); }
      tag(['Diameter ' + fx(b.ch.D_mm, 0) + ' mm'].concat(ch && a.ch.D_mm !== b.ch.D_mm ? ['was ' + fx(a.ch.D_mm, 0) + ' mm'] : []), 'bl'); tag(['Length ' + fx(b.ch.L_mm, 0) + ' mm'].concat(ch && a.ch.L_mm !== b.ch.L_mm ? ['was ' + fx(a.ch.L_mm, 0) + ' mm'] : []), 'br'); break; }
    case 4: case 5: { tag([(b.ch.windingType === 'lap' ? 'Lap' : 'Wave') + ', ' + PLEX_NAMES[b.d.plex], b.d.plex > 1 ? b.d.plex + ' windings, in turn' : 'one coil marked'], 'tl'); if (m.yc) tag(['Its ends: bars 1 and ' + (1 + m.yc)], 'br'); else tag(['The winding does not close'], 'br', null, true); break; }
    case 6: slotMarks(g, P, m, a, b, ch, tag); break;
    case 7: case 8: case 9: flatSlot(g, P, m, no, a, b, ch, tag); break;
    case 10: tag(['Brush ' + fx(b.ch.t_brush_mm, 0) + ' mm thick'].concat(ch && a.ch.t_brush_mm !== b.ch.t_brush_mm ? ['was ' + fx(a.ch.t_brush_mm, 0) + ' mm'] : []), 'tr'); tag([b.w.C + ' bars, ' + fx(MM * ex(b).barPitch, 1) + ' mm apart'], 'br'); break;
    case 11: { const sp = fieldSpare(b); tag(['Coil ' + fx(m.df, 1) + ' mm thick'].concat(ch ? ['was ' + fx(motorSizes(a).df, 1) + ' mm'] : []), 'bl'); if (sp != null) tag([sp >= 0 ? fx(sp, 1) + ' mm to spare' : fx(-sp, 1) + ' mm too big'], 'tr', null, sp < 0); break; }
    case 12: { if (ch && a.ch.t_y_mm !== b.ch.t_y_mm) { const lm = motorSizes(a), pts = []; for (let i = 0; i <= 90; i++) { const t = i * 4 * Math.PI / 180; pts.push(P(-0.5, lm.Do / 2 * Math.cos(t), lm.Do / 2 * Math.sin(t))); } poly(g, pts, { d: '11 7', w: 3 }); }
      tag(['Frame ' + fx(b.ch.t_y_mm, 0) + ' mm thick'].concat(ch && a.ch.t_y_mm !== b.ch.t_y_mm ? ['dashed: before'] : []), 'bl'); break; }
    case 13: tag([fx(b.ch.span_mm, 0) + ' mm between bearings'], 'bl'); tag(['Shaft ' + fx(b.ch.d_shaft_mm, 0) + ' mm'], 'tr'); break;
    case 14: tag([b.ch.boltsPerPole + (b.ch.boltsPerPole === 1 ? ' bolt' : ' bolts') + ' on each pole', b.ch.boltSize], 'tl'); break;
    default: break;
  }
  placeTags(box, g, tags, W, H);
}
/** The slot close-up's marks: tooth and slot sizes, the old slot dashed (Slots sample marks()). */
function slotMarks(g, P, m, a, b, ch, tag) {
  const Ra = m.D / 2, rect = (ws, ds, t) => [[Math.sqrt(Ra * Ra - ws * ws / 4), -ws / 2], [Ra - ds, -ws / 2], [Ra - ds, ws / 2], [Math.sqrt(Ra * Ra - ws * ws / 4), ws / 2]].map(([y, z]) => P(-0.5, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)));
  if (ch) for (const k of a.ch.S === b.ch.S ? [0] : [-1, 0, 1]) poly(g, rect(a.ch.w_s_mm, a.ch.d_s_mm, k * 2 * Math.PI / a.ch.S), { d: '7 5', w: 2.5 });
  const half = Math.PI / m.S, rT = Ra - m.ds * 2 / 3, tw = r => fx(MM * r.gm.w_t, 1) + ' mm', root = fx(MM * b.gm.w_root, 1);
  tag(['Tooth ' + tw(b)].concat(ch && tw(a) !== tw(b) ? ['was ' + tw(a)] : []).concat(['root ' + root + ' (' + fx(MM * LIMITS.toothRootMin_m, 1) + ' at least)']), 'bl', P(-0.5, rT * Math.cos(half), rT * Math.sin(half)), b.chk.checks.some(c => c.id === 'toothRoot' && c.status === 'fail'));
  tag(['Slot ' + fx(b.ch.w_s_mm, 1) + ' \u00d7 ' + fx(b.ch.d_s_mm, 1) + ' mm'].concat(ch ? ['dashed: before'] : []), 'br', P(-0.5, Ra - m.ds * 0.55, 0));
  const q = P(-0.5, Ra + m.g / 2, 0); tag(['Air gap'], 'tl', [q[0], q[1]], false, C.gap);
}
/** One slot drawn flat over the 3D cut, every wire at its true size (lab.js slot(); steps 7, 8 and 9). */
function flatSlot(g, P, m, no, a, b, ch, tag) {
  const Ra = m.D / 2, Rs = Ra - m.ds, A = P(-0.5, Rs, -m.ws / 2), B = P(-0.5, Math.sqrt(Ra * Ra - m.ws * m.ws / 4), m.ws / 2), x0 = Math.min(A[0], B[0]), y0 = Math.min(A[1], B[1]), w = Math.abs(A[0] - B[0]), h = Math.abs(A[1] - B[1]);
  const sc = Math.hypot(P(-0.5, Ra, 1)[0] - P(-0.5, Ra, 0)[0], P(-0.5, Ra, 1)[1] - P(-0.5, Ra, 0)[1]);   // px per mm
  g.appendChild(s('rect', { x: f1(x0), y: f1(y0), width: f1(w), height: f1(h), fill: '#fbeedd', stroke: C.ink, 'stroke-width': 4 }));
  const wires = m.slot.wires, up = P(-0.5, Ra, 0)[1] < P(-0.5, Rs, 0)[1];
  for (const q of wires) { const [x, y] = P(-0.5, q.r, q.z); const top = q.layer === 0; g.appendChild(s('circle', { cx: f1(x), cy: f1(y), r: f1(Math.max(1, m.wire / 2 * sc - 1)), fill: no === 7 && !top ? C.lay2 : C.cu, stroke: '#5b2607', 'stroke-width': 1.5 }));
    if (no === 8 && top && q.side === STEP_TURNS_SHOWN - 1 && m.wire * sc > 14) text(g, x, y + 5, String(q.turn + 1), { a: 'middle', s: 12, c: '#fff', halo: false }); }
  const ty = up ? y0 + h * 0.25 : y0 + h * 0.75, by = up ? y0 + h * 0.75 : y0 + h * 0.25;
  if (no === 7) { tag(['Top layer', m.u + ' coil side' + (m.u > 1 ? 's' : '')], 'tr', [x0 + w - 4, ty]); if (m.NL === 2) tag(['Bottom layer', m.u + ' coil side' + (m.u > 1 ? 's' : '')], 'br', [x0 + w - 4, by], false, null, C.lay2); tag([fx(m.slot.total, 0) + ' wires in the slot'], 'bl'); }
  if (no === 8) { tag(['One coil side:', b.ch.T_c + ' turns'], 'tl', [x0 + 2, ty]); tag(['Copper fills ' + fx(PCT * ex(b).fill, 0) + ' %', 'limit ' + fx(PCT * LIMITS.slotFillMax, 0) + ' %'], 'br', null, ex(b).fill > LIMITS.slotFillMax); }
  if (no === 9) { tag(['Wire ' + fx(m.wire, 2) + ' mm across', 'AWG ' + b.ch.armAWG].concat(ch && a.ch.armAWG !== b.ch.armAWG ? ['was AWG ' + a.ch.armAWG] : []), 'tl', wires.length ? P(-0.5, wires[0].r, wires[0].z) : null); tag(['Copper fills ' + fx(PCT * ex(b).fill, 0) + ' %', 'limit ' + fx(PCT * LIMITS.slotFillMax, 0) + ' %'], 'br', null, ex(b).fill > LIMITS.slotFillMax); }
  if (!m.slot.fits) tag([m.slot.words], 'tr', null, true);
}
/** Place HTML tags in the view's corners with leaders to their points (labels are HTML, briefing §5). */
function placeTags(box, g, tags, W, H) {
  const used = { tl: 0, tr: 0, bl: 0, br: 0 };
  for (const t of tags) {
    const d = el('div', { class: 'st-tag' + (t.warn ? ' warn' : '') }, t.lines[0], t.lines.slice(1).map(x => el('small', null, x)));
    box.append(d);
    const w = d.offsetWidth, h = d.offsetHeight, right = t.corner[1] === 'r', bottom = t.corner[0] === 'b', top = 40;
    const x = right ? W - w - 10 : 10, y = bottom ? H - h - 10 - used[t.corner] : top + used[t.corner];
    used[t.corner] += h + 8; d.style.left = x + 'px'; d.style.top = y + 'px';
    if (t.to && t.to[0] > 0 && t.to[0] < W && t.to[1] > 0 && t.to[1] < H) {
      const sx = cl(t.to[0], x + 12, x + w - 12), sy = t.to[1] < y ? y : t.to[1] > y + h ? y + h : y + h / 2, qx = sy === y + h / 2 ? (t.to[0] < x ? x : x + w) : sx;
      for (const [c, k] of [['#fff', 5], [C.ink, 2.5]]) g.appendChild(s('line', { x1: f1(t.to[0]), y1: f1(t.to[1]), x2: f1(qx), y2: f1(sy), stroke: c, 'stroke-width': k }));
      g.appendChild(s('circle', { cx: f1(t.to[0]), cy: f1(t.to[1]), r: 4.5, fill: C.ink, stroke: '#fff', 'stroke-width': 1.5 }));
    }
  }
}

/** The impact cards: heading, picture (a 3D still, a flat drawing or the tool's own drawing) and caption. */
function impact(no, a, b) {
  const st = STEP[no], ch = trialChanged(), two = !!st.second_impact_view, g = motorSizes(b), gl = no === DEC.RATING && b.ch.hp !== a.ch.hp ? motorSizes(a) : null;
  $('st-side').classList.toggle('one', !two); $('st-v2').hidden = !two;
  for (const place of two ? ['v1', 'v2'] : ['v1']) {
    const one = place === 'v1' ? st.first_impact_view : st.second_impact_view, v = viewOf(no, place, g, gl, last);
    $('st-' + place + 'h').textContent = headingOf(no, place, one, b, v);
    $('st-' + place + 'c').textContent = caption(no, place, a, b, last, ch);
    const box = $('st-' + place + 'b'), W = Math.max(120, box.clientWidth - 4), H = Math.max(90, box.clientHeight - 4);
    box.replaceChildren();
    if (!v) continue;
    if (v.flat) { const f = FLAT[FLAT_OF[v.flat]]; if (f) box.append(f(a, b, ch, W, H)); continue; }
    if (v.tool) { const c = MachineViews.still(v.tool, b, v.tool === 'gap' ? 0 : PCT); if (c) { c.classList.add('st-toolpic'); box.append(c); } else box.append(el('p', { class: 'st-cap' }, 'Not drawn: the motor does not run.')); continue; }
    if (!Stage3D.ok()) { box.append(el('p', { class: 'st-cap' }, 'The 3D picture needs a browser that can draw 3D.')); continue; }
    const paint = v.paint && v.paint.heatKeys ? heatMap(v.paint.heatKeys, b, no === DEC.FIELD ? 'F' : 'A') : null;
    const snap = Stage3D.snapshot(Object.assign({}, v, { paint, labels: [] }), W, H);
    if (!snap) continue;
    snap.classList.add('st-snap'); box.append(snap);
    const over = svg(W, H, ''); over.setAttribute('aria-hidden', 'true'); over.removeAttribute('role'); over.classList.add('st-over'); box.append(over);
    if (v.mark && OVER[v.mark]) OVER[v.mark](over, snap.project, b, a, W, H);
    if (no === 8 || no === 9) OVER.heat(over, snap.project, b, a, W, H, 'A');
    if (no === DEC.FIELD && place === 'v2' && !v.mark) OVER.heat(over, snap.project, b, a, W, H, 'F');
  }
}
/** Heading of an impact view: steps.json's, or the one of the view the last control picks (briefing §3 table). */
function headingOf(no, place, one, b, v) {
  if (place === 'v2' && one.by_last_choice_touched) { const t = one.by_last_choice_touched.find(x => x.key === last); if (t) return t.view.replace(/ \(.*\)$/, ''); }
  if (no === 6 && place === 'v2') { const Bt = runs(b) ? b.op.mag.B_t : 0; return Bt >= 1.7 ? 'The teeth are saturated' : Bt >= 1.5 ? 'The teeth start to saturate' : 'How hard the teeth work'; }
  return one.heading;
}
/** Paint map for a temperature picture: the heated parts in the colour of their rise (lab.js heat, hot). */
function heatMap(keys, r, which) { if (!runs(r)) return null; const c = ramp((which === 'F' ? r.op.dT_F : r.op.dT_A) / riseLimit(r)), m = {}; for (const k of keys) m[k] = c; return m; }

/* ═══ SHEET ═══ */
/** One press away: checks, results, equations, notes and drawings, in one dialog with tabs. */
function sheet(k) {
  const tabs = { checks: 'All checks', results: 'All results', equations: 'Equations', notes: 'Notes', drawings: 'Drawings' }, t = $('st-tabs'), body = $('st-body');
  t.replaceChildren(...Object.entries(tabs).map(([q, w]) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(q === k), onclick: () => sheet(q) }, w)));
  $('st-sh').textContent = tabs[k] + ', decision ' + state.current;
  body.replaceChildren(...[].concat(SHEET[k]()).filter(Boolean));
  const d = $('st-sheet'); if (!d.open) d.showModal(); d.scrollTop = 0;
}
const SHEET = {
  /** Every check, red first (Slots sample TABS.checks). */
  checks() {
    const b = after, word = { ok: 'OK', warn: 'warning', fail: 'blocks' };
    const rows = [...b.chk.checks].sort((p, q) => 'fail warn ok'.indexOf(p.status) - 'fail warn ok'.indexOf(q.status))
      .map(c => el('tr', null, el('td', null, light(c.status), word[c.status]), el('td', null, mt(c.label)), el('td', null, mt(c.value || '')), el('td', null, mt(String(c.limit))), el('td', null, String(c.decision))));
    const head = el('thead', null, el('tr', null, ['', 'Check', 'Value', 'Limit', 'Decision'].map(x => el('th', { scope: 'col' }, x))));
    return [el('p', null, 'Red blocks. Amber is allowed, and each amber check takes ' + AMBER_CHECK_POINTS + ' points off the trial score.'), el('div', { class: 'st-scroll' }, el('table', null, head, el('tbody', null, rows)))];
  },
  /** The tool's results, before and after (Slots sample TABS.results). */
  results() {
    const a = before, b = after, R = [['Speed n', o => o.n, 0, 'rpm'], ['Armature current I_{A}', o => o.I_A, 2, 'A'], ['Line current I_{L}', o => o.I_L, 2, 'A'], ['Field current I_{F}', o => o.I_F, 3, 'A'],
      ['Flux per pole Φ', o => o.phi * MWB, 3, 'mWb'], ['Torque at rated output', o => o.torque, 2, 'N·m'], ['Generated voltage E_{A}', o => o.E_A, 1, 'V'], ['Commutation voltage e_{r}', o => o.e_r, 2, 'V'],
      ['Efficiency η', o => o.eta * PCT, 1, '%'], ['Armature rise', o => o.dT_A, 0, '°C'], ['Field-coil rise', o => o.dT_F, 0, '°C'], ['Estimated weight', o => o.masses.total, 1, 'kg'],
      ['Total losses', o => o.P_in - o.P_out, 1, 'W']];
    return el('div', { class: 'st-scroll' }, el('table', null, el('thead', null, el('tr', null, ['At ' + b.ch.hp + ' hp', 'Before', 'After', 'Unit'].map(x => el('th', { scope: 'col' }, x)))),
      el('tbody', null, R.map(([n, f, dp, u]) => el('tr', null, el('td', null, mt(n)), el('td', { class: 'v' }, a.op ? fx(f(a.op), dp) : '\u2013'), el('td', { class: 'v' }, b.op ? fx(f(b.op), dp) : '\u2013'), el('td', null, u))))));
  },
  /** The step's equations with this design's values (app.js explainFor, as v0.8.16 has them). */
  equations() { return state.current === DEC.RATING ? [el('p', null, 'Decision 1 picks the rating; the output equation with values is on the Design guide.')] : [].concat(explainFor(state.current, after)); },
  /** The step's notes (the old screen's notes under the choices, from app.js controlsFor). */
  notes() { const n = [].concat(controlsFor(state.current)).flat(Infinity).filter(x => x && x.classList && (x.classList.contains('note') || x.classList.contains('status'))); return n.length ? n : [el('p', null, 'No notes for this decision.')]; },
  /** The tool's flat drawings of this step, a "before the change" switch and the flux-density colouring (briefing §3). */
  drawings() {
    const holder = el('div', { class: 'st-draw' }), which = el('div', { class: 'st-opts', role: 'group', 'aria-label': 'Which design' }), col = el('label', null, el('input', { type: 'checkbox', checked: state.colorByB || null, onchange: e => { state.colorByB = e.target.checked; draw(); } }), ' Color by flux density');
    let show = 'after';
    /** Draw the chosen design's drawing (the decision's own drawing and the cross section). */
    const draw = () => {
      which.replaceChildren(...['after', 'before'].map(w => el('button', { type: 'button', 'aria-pressed': String(show === w), disabled: w === 'before' && !trialChanged(), onclick: () => { show = w; draw(); } }, w === 'after' ? 'Your change' : 'Before the change')));
      const r = show === 'before' ? before : after, pic = decisionDrawing(state.current, show === 'before' ? before : before, r), wpx = Math.max(300, ($('st-body').clientWidth || 700) - 20);
      holder.replaceChildren(pic ? pic.node : null, el('h4', null, 'Cross section'), sectionSvg(r, Math.min(560, wpx), {}));
      if (pic) pic.draw();
    };
    requestAnimationFrame(draw);
    return [el('div', { class: 'st-row' }, which, col), holder];
  }
};

/* ═══ MENU ═══ */
/** The one menu: the 14 decisions with lights and locked or open, then everything else (briefing §3). */
function openMenu() {
  const cur = evaluate(state.committed), body = $('st-mbody');
  const dec = el('ol', { class: 'st-mdec' }, DECISIONS.map(x => { const mine = cur.chk.checks.filter(c => c.decision === x.no), st = mine.length ? worstStatus(mine) : 'none', tag = state.locked.has(x.no) ? 'locked' : 'open';
    return el('li', null, el('button', { type: 'button', 'aria-current': state.current === x.no ? 'step' : null, onclick: () => { $('st-menu').close(); last = ''; focusNext = true; goTo(x.no); } }, el('span', { class: 'num' }, x.no), light(st), el('span', null, STEP[x.no].title), el('small', null, tag))); }));
  const go = (label, fn) => el('button', { type: 'button', onclick: () => { $('st-menu').close(); fn(); } }, label);
  const old = (label, view, page) => go(label, () => leave(view, page));
  body.replaceChildren(el('h3', null, 'The fourteen decisions'), dec, el('h3', null, 'Also'),
    el('div', { class: 'st-mall' }, go('Opening screen', () => Intro.show('opening')), go('Meet the motor', () => Intro.show('tour')), old('Test bench', 'bench'), old('Power flow', 'flow'), old('Tests and score', 'tests'),
      old('Certificate', null, 'cert'), old('Lessons', 'lessons'), old('Homework', 'homework'), old('Design guide', null, 'tut'), old('Data page', null, 'data'),
      el('button', { type: 'button', disabled: !state.history.length, onclick: () => { $('st-menu').close(); last = ''; undoLock(); } }, 'Undo last lock'),
      go('Start again', () => { last = ''; restart(); })));
  $('st-menu').showModal();
}

/* ═══ SCREEN ═══ */
/** Whether the step screen is shown. */
function shown() { return on; }
/** Show the step screen at the current decision (from the introduction, or back from the old screen). */
function open() {
  build(); on = true; root.hidden = false; document.body.classList.add('steps-on');
  Stage3D.onRest(marks, () => { const b = $('st-marks'); if (b) b.replaceChildren(); });
  focusNext = true; render();
}
/** Leave for the old screen at a view or a page; its header gets "Back to decision N". */
function leave(view, page) {
  on = false; root.hidden = true; document.body.classList.remove('steps-on'); Stage3D.onRest(null, null); Stage3D.pair(null);
  const back = $('btnSteps'); back.hidden = false; back.textContent = 'Back to decision ' + state.current;
  if (page === 'cert') openCertificate(); else if (page) togglePage(page, true);
  else { state.view = view; render(); }
  scrollTo(0, 0);
}
/** Redraw the screen once (one redraw per interaction); the impact pictures follow after the controls settle. */
function render() {
  if (!on) return;
  const no = state.current, a = evaluate(state.committed), b = evaluate(state.trial), st = STEP[no];
  before = a; after = b;
  $('st-title').textContent = 'Decision ' + no + ' of ' + DECISIONS.length + ': ' + st.title;
  $('st-ctl').replaceChildren(...st.choice.controls.map(c => control(c, no)));
  line(no, a, b); statusBox(no, a, b); readings(no, a, b); mainView(no, a, b);
  later();
  if (focusNext) { focusNext = false; $('st-title').focus({ preventScroll: true }); }
}
/** Draw the impact pictures a moment after the last change (each still costs a render and an outline). */
function later() { clearTimeout(snapT); snapT = setTimeout(() => { if (on) impact(state.current, before, after); }, SNAP_MS); }

/** Read steps.json (embedded) once. */
function init() { for (const d of STEP_DATA) STEP[d.step] = d; }
init();

return { open, leave, render, shown };
})();
