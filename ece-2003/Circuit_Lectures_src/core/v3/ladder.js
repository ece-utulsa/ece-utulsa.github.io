/* LADDER CIRCUIT v0.3 (core/v3/ladder.js)
   The one circuit of the KCL and KVL lectures, also drawn by C1, C2 and C4: source v_s with R1 in series, then R2 in
   parallel with (R3 in series with R4). Its model (solved with the circuit core) and its drawing, in one copy. Copied for
   the shell v07 lectures from core/v2/ladder.js v0.2.0 (which stays as it is so that C3a and C3b rebuild byte for byte),
   with the resistor numbers named once (LADDER_R_KEYS, SH-CQ-004) and the view, dot paths, description and mount helper,
   used by none of these lectures, left out (SH-CQ-007).
   Nodes: '1' (source + and R1), 'A' (R1, R2, R3), 'B' (R3, R4), 'R' (reference, the core's GROUND '0').
   Sign conventions: the source current i_s is taken up through the source (out of its + terminal); i1 from node 1 to
   node A; i2 from A down to the reference; i3 from A to B; i4 from B down to the reference. Units: V, A, Ω; drawing in
   px of the 680 × 310 circuit viewBox.
   Contents: CONSTANTS · MODEL · DRAWING */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const LADDER_VERSION = '0.3.0';
const LADDER = { VS: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: currents i_s = i1 = 3 A, i2 = 2 A, i3 = i4 = 1 A */
const LADDER_R_KEYS = [1, 2, 3, 4];                       /* the resistors' numbers: R1 to R4 */
/* Wires (one path), the resistor zigzags [x1, y1, x2, y2, zigzag options] and the source circle [cx, cy, r]. */
const LADDER_WIRE = 'M100,60 V134 M100,186 V260 M100,60 H170 M290,60 H560 M420,60 V100 M420,220 V260 M560,60 V80 M560,140 V185 M560,245 V260 M100,260 H560';
const ZIG_LONG = { peaks: 7, lead: 10 }, ZIG_SHORT = { peaks: 5, lead: 6, step: 10, amp: 9, half0: 6 };   /* px, see zigzagPts */
const LADDER_RES = { 1: [170, 60, 290, 60, ZIG_LONG], 2: [420, 100, 420, 220, ZIG_LONG], 3: [560, 80, 560, 140, ZIG_SHORT], 4: [560, 185, 560, 245, ZIG_SHORT] };
const LADDER_SRC = [100, 160, 26];
const LADDER_RLAB = { 1: [230, 34, 'middle'], 2: [442, 150, 'start'], 3: [580, 114, 'start'], 4: [580, 222, 'start'] };   /* R labels [x, y, anchor] */
const LADDER_JUNCTIONS = [[420, 60], [420, 260]];
const JUNCTION_R = 4.5;                                   /* px, junction dot radius */
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── MODEL ────────────────────────────────────────────────────────────────────────────────────────
/** Netlist for the circuit core (element a → b is the reference arrow, except the source: a = +). */
function ladderNet(p) {
  return { elements: [
    { id: 's', type: 'V', a: '1', b: GROUND, value: p.VS },
    { id: '1', type: 'R', a: '1', b: 'A', value: p.R1 },
    { id: '2', type: 'R', a: 'A', b: GROUND, value: p.R2 },
    { id: '3', type: 'R', a: 'A', b: 'B', value: p.R3 },
    { id: '4', type: 'R', a: 'B', b: GROUND, value: p.R4 }
  ] };
}
/** Solve for source V (V) and R1..R4 (Ω): node voltages V (R, 1, A, B) and branch currents i along the arrows above (A). */
function solveLadder(o) {
  const p = { VS: o.V };
  LADDER_R_KEYS.forEach(function (k) { p['R' + k] = o['R' + k]; });
  const s = solveDC(ladderNet(p));
  return { V: { R: 0, 1: s.V('1'), A: s.V('A'), B: s.V('B') },
    i: { s: -s.i('s'), 1: s.i('1'), 2: s.i('2'), 3: s.i('3'), 4: s.i('4') } };   /* source: the core gives + → − inside */
}
// ── END MODEL ────────────────────────────────────────────────────────────────────────────────────

// ── DRAWING ──────────────────────────────────────────────────────────────────────────────────────
/** The parts both lectures share, ids prefixed p: wires, resistors, source circle (filled, so wires do not show through),
    junction dots, and the R labels with their values R.R1..R.R4 (Ω) in tspans p-r1..p-r4. */
function ladderBody(p, R) {
  return [S('g', { 'class': 'wire' }, [S('path', { d: LADDER_WIRE }),
    LADDER_R_KEYS.map(function (k) { const r = LADDER_RES[k]; return S('polyline', { points: zigzagPts(r[0], r[1], r[2], r[3], r[4]) }); }),
    S('circle', { cx: LADDER_SRC[0], cy: LADDER_SRC[1], r: LADDER_SRC[2], 'class': 'bgf' })]),
    LADDER_JUNCTIONS.map(function (q) { return S('circle', { cx: q[0], cy: q[1], r: JUNCTION_R, 'class': 'f-ink' }); }),
    LADDER_R_KEYS.map(function (k) { const l = LADDER_RLAB[k]; return svgT(l[0], l[1], svgSym('R', String(k), ' = ' + R['R' + k] + ' Ω', p + '-r' + k, true), 'tl', l[2]); })];
}
// ── END DRAWING ──────────────────────────────────────────────────────────────────────────────────
