/*
 * Machine views: canvas drawings of the design on screen, driven by the engine.
 * Contents:
 *   PART COLOURS         one colour per part (PART_COLOR), the colour key; outside MachineViews because the page script's
 *                        cross section and slot detail use the same colours
 *   CONSTANTS            colours, canvas sizes, per-view drawing tables, assumed sizes not in the design data
 *   SECTION VIEW         the turning transverse section
 *   AIR-GAP FLUX         flux density round the gap, with and without armature reaction
 *   COMMUTATION CLOSE-UP the commutator strip under one brush and the commutated coil's current
 *   ISOMETRIC            the parts in 3-D, cut away and taken apart, with leaders
 *   LONGITUDINAL SECTION the fit drawing, dimension helpers and the scale bar
 *   SHAFT, BEARINGS, FAN AND HOUSING
 *   TRY THIS             the "Try this" prompts
 *   MOUNT                the tab: sub-views, shared controls, animation loop
 * Everything after PART COLOURS is inside one function so its names do not clash with the page script; it returns mount, stop, show and MIN_DRAWN_PX.
 */
// ── PART COLOURS ─────────────────────────────────────────────────────────────────────────────────
// One colour per part, the same in every view. Light fills under dark text and outlines;
// every part is also named by a label or a legend, so colour is never the only clue.
const PART_COLOR = Object.freeze({
  copper: '#e07b2a',      // copper windings: armature and field coils (orange)
  copperEdge: '#6b3510',  // outline of copper
  armature: '#93aecb',    // armature iron, teeth and core (blue-grey laminations)
  pole: '#a3c4a0',        // pole iron, body and shoe (green-grey laminations)
  frame: '#6f7b88',       // frame / yoke (darker slate)
  comm: '#b5894a',        // commutator bars (copper, drawn in a bronze tone to tell them from the winding)
  brush: '#3a3a3a',       // brushes (charcoal)
  shaft: '#c9d1d8',       // shaft (light steel)
  bearing: '#8a8fb8',     // bearings, schematic (grey-violet)
  gap: '#ffd23f'          // air gap, highlighted (yellow, drawn with a dark outline)
});
const GAP_MARK_PX = 3;                  // the air gap is marked by a line at least this wide (px), wider than the gap where it is thinner
const PART_WORDS = Object.freeze({      // legend text by part
  copper: 'Copper windings (armature and field)', armature: 'Armature iron (laminations)', pole: 'Pole iron (body and shoe)', frame: 'Frame (yoke)',
  comm: 'Commutator (copper bars)', brush: 'Brushes (carbon)', shaft: 'Shaft (steel)', bearing: 'Bearings (schematic)', gap: 'Air gap (marked; the mark may be wider than the gap)'
});
const LEGEND_SW_PX = 14;                // legend swatch size, px
const LEGEND_SW_INSET_PX = 0.5;         // swatch rectangle inset, px, so its 1 px outline falls on whole pixels
const LEGEND_SW_EDGE = '#333333';       // swatch outline colour

/** A colour swatch (SVG, so no inline style is needed under the page's CSP). */
function colorSwatch(color) {
  return sv('svg', { width: LEGEND_SW_PX, height: LEGEND_SW_PX, viewBox: '0 0 ' + LEGEND_SW_PX + ' ' + LEGEND_SW_PX, 'aria-hidden': 'true', class: 'sw' },
    sv('rect', { x: LEGEND_SW_INSET_PX, y: LEGEND_SW_INSET_PX, width: LEGEND_SW_PX - 1, height: LEGEND_SW_PX - 1, fill: color, stroke: LEGEND_SW_EDGE }));
}

/** A colour swatch for a part. */
function partSwatch(key) { return colorSwatch(PART_COLOR[key]); }

/** The colour legend for the parts a drawing shows. */
function partLegend(keys) {
  return el('ul', { class: 'partlegend', 'aria-label': 'Colour key' }, keys.map(k => el('li', null, partSwatch(k), ' ', PART_WORDS[k])));
}
// ── END PART COLOURS ─────────────────────────────────────────────────────────────────────────────

const MachineViews = (function () {
// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const C = Object.freeze({                 // drawing colours; parts take PART_COLOR. Marks needed to read a drawing are at least 3:1 against white
  ink: '#15202b', warnInk: '#7a4a00', muted: '#4a5866',   // warnInk: dark amber text for a value said in words (8:1 on white)
  accent: '#1f5fa8', copper: PART_COLOR.copper, copperEdge: PART_COLOR.copperEdge,
  teeth: PART_COLOR.armature, core: PART_COLOR.armature, pole: PART_COLOR.pole, frame: PART_COLOR.frame, shaft: PART_COLOR.shaft, white: '#ffffff',
  outC: '#b3261e', inC: '#1f5fa8', flux: '#2e8b57', torque: '#7a2e8c', brush: PART_COLOR.brush,
  comm: '#a86a00',                        // a coil being commutated (dark amber, 4.4:1 against white); not the commutator
  commFill: '#fff4cc',                    // inside of the symbol of a coil being commutated
  bearing: PART_COLOR.bearing, commBar: PART_COLOR.comm, mica: '#5a3d22', gap: PART_COLOR.gap, hub: '#e8edf1',
  gapEdge: '#7a5c00',                     // outline of the air-gap mark (6.2:1 against white)
  grid: '#7d8a97',                        // chart grid lines (3.5:1 against white)
  leader: '#4a5866',                      // leader lines (7.3:1 against white)
  extLine: '#1f5fa8',                     // dimension extension lines (6.3:1 against white)
  hatch: 'rgba(21,32,43,0.6)',            // section hatching
  mesh: 'rgba(20,30,40,0.35)',            // facet edges of the isometric (decorative)
  slotBg: '#f3e3d3',                      // slot background in the section
  backing: 'rgba(255,255,255,0.92)',      // white backing behind labels that sit over lines
  ok: '#1d6b3a', okBand: 'rgba(29,107,58,0.14)', failBand: 'rgba(179,38,30,0.14)', // critical-speed margin band
  momentFill: 'rgba(122,46,140,0.18)',    // bending-moment area
  ball: '#e7ebef'                         // bearing ball
});
const FONT_PX = 13;                       // label text, CSS px at the canvas's own size
const SMALL_FONT_PX = 12;                 // smallest canvas text, CSS px at the canvas's own size
const TITLE_FONT_PX = 14;                 // band titles, CSS px
const MIN_TEXT_CSS_PX = 11;               // canvas text is never shown smaller than this, CSS px
const CANVAS_MIN_SCALE = MIN_TEXT_CSS_PX / SMALL_FONT_PX; // a canvas is not shrunk below this fraction of its own size (it scrolls sideways instead)
const FONT_FACE = 'px Arial, sans-serif'; // appended to a size in px
const BOLD = '600 ';                      // weight prefix for bold canvas text
const TWO_PI = 2 * Math.PI;
const DEG = Math.PI / 180;
const DEG_PER_TURN = 360;                 // degrees in one turn
const MM = 1000;                          // m → mm
const EPS = 1e-9;                         // rounding allowance in comparisons (per unit)
const SLOW_CHOICES = [20, 50, 100, 400];  // slow-motion factors offered (display speed = real speed / factor)
const SLOW_DEFAULT = 100;
const STEPS_PER_SLOT = 4;                 // one Step press turns the rotor a quarter of a slot pitch
const SECTION_PX = 560;                   // section canvas size, CSS px
const ISO_W = 900, ISO_H = 520;           // isometric canvas size, CSS px
const LAYER_GAP_FRAC = 0.5;               // the two layers split the slot depth in half (top layer at the slot mouth)
const FLUX_LOOPS_LW = 2;                  // px
const ARROW_PX = 9;                       // arrow head length, px
const ARROW_BACK_FRAC = 0.6;              // arrow head half-width and back, × its length
const GAP_W = 560, GAP_H = 250, GAP_STEPS = 720; // air-gap chart, CSS px; points round the gap
const GAP_MIN_T = 0.2;                     // smallest full-scale B on the gap chart, T
const COMM_W = 560, COMM_H = 300, COMM_SPAN_BARS = 9; // commutation close-up canvas, px; bars each side of the brush
const COMM_SLOW = 5000;                    // close-up slow-motion factor (display time = real time × 5000)
const STEP_CLOCK_S = 0.25;                 // close-up display time advanced by one Step press, s
const SUB_FRAC = 0.9;                      // subscript size, × the text size (13 px text → 12 px subscript)
const SUB_DROP_FRAC = 0.3;                 // subscript drop below the text centre, × the text size
const DP_MS = 3;                           // decimals of a commutation time in ms
const HEX_RADIX = 16, BYTE_MAX = 255, RED_SHIFT = 16, GREEN_SHIFT = 8; // #rrggbb colour parsing

// Section view (drawing in mm, so sizes in px are divided by the drawing scale)
const SECTION_DRAW = Object.freeze({
  margin_px: 40,                           // frame diameter = canvas size − 40 px (20 px each side)
  poleLetter_px: 16,                       // N/S letter size, px
  fieldSymbol_frac: 0.28,                  // field-current symbol radius, × the smaller side of the field coil
  slotSymbol_frac: 0.4,                    // conductor-symbol radius, × the slot width
  keyLine_px: 3,                           // key mark on the shaft, px
  brushDash_px: [6, 4],                    // brush-axis dash and gap, px
  brushAxisIn_frac: 1.2,                   // brush axis drawn from 1.2 × the core-bore radius
  brushAxisOut_frac: 0.98,                 // … to 0.98 × the frame-bore radius
  brushLine_px: 2,                         // brush-axis line width, px
  torqueR_frac: 0.62,                      // torque arrow radius, × armature radius
  torqueFrom_pi: -0.85, torqueTo_pi: -0.35, // torque arc ends, × π rad (canvas angles, clockwise from +x)
  torqueLine_px: 3,                        // torque arrow line width, px
  gapEdge_px: 1                            // dark outline each side of the air-gap mark, px
});
const SYMBOL = Object.freeze({             // current symbol in a slot or field coil
  full: 0.999,                             // |i| at or above this (per unit) is the full coil current; below, the coil is being commutated
  blank: 0.05,                             // |i| below this (per unit): ring only, no dot or cross
  minMark: 0.35,                           // smallest dot or cross, × full size
  dot_frac: 0.38,                          // dot radius, × ring radius
  cross_frac: 0.6,                         // cross half-size, × ring radius
  ring_lw: 1.2, cross_lw: 1.6              // line widths, × the drawing's 1 px
});
const FLUX_DRAW = Object.freeze({          // main-flux loops (schematic)
  coreBias_frac: 0.1,                      // the core path runs 0.1 of the core depth above mid-core
  alpha: 0.9,                              // opacity of the flux lines
  offset_rad: 0.08,                        // paths start this far either side of a pole axis, rad
  arcSteps: 24,                            // points along each arc (even, so a mid point exists)
  teethR_frac: 0.98                        // the path turns at 0.98 × armature radius
});
const FLUX_ARC_START = 2;                  // index of the first arc point in a flux loop (after the pole and teeth points)

// Air-gap chart
const GAP_DRAW = Object.freeze({
  left_px: 70, right_px: 16, top_px: 34, bottom_px: 46, // plot margins, px (the top leaves room for the pole letters)
  headroom: 1.1,                           // full scale = 1.1 × the largest |B|
  stepDeg: 45,                             // vertical grid every 45°
  stepT: 0.5,                              // horizontal grid every 0.5 T
  tickGap_px: 4, yTickGap_px: 6,           // tick labels clear of the frame, px
  dash_px: [6, 4],                         // dashed curve (no armature reaction), px
  noXLw_px: 1.5, withXLw_px: 2.2,          // curve line widths, px
  titleBase_px: 6,                         // x-axis title baseline above the bottom edge, px
  yTitleX_px: 16,                          // y-axis title centre from the left edge, px
  poleLetterUp_px: 10                      // pole letters sit this far above the plot frame, px
});

// Commutation close-up
const COMM_DRAW = Object.freeze({
  stripY_px: 190, barH_px: 34,             // top of the bar strip and bar height, px
  coilRise_px: 70,                         // height of the coil arcs' control points above the strip, px
  coilLw_px: 3,                            // coil line width, px
  barFrac: 0.9,                            // copper share of one bar pitch; the mica takes the rest
  brushH_px: 46,                           // brush height, px
  textRow_px: 62,                          // text row below the strip, px
  textInset_px: 8,                         // text inset from the canvas edges, px
  graphX_px: 70, graphY_px: 14, graphRight_px: 16, graphH_px: 78, graphPad_px: 6, // current graph frame, px
  graphSteps: 100,                         // points on the current graph
  nowDot_px: 5,                            // radius of the "now" dot, px
  tickGap_px: 6,                           // tick labels left of the graph, px
  captionGap_px: 14,                       // caption below the graph, px
  lw_px: 2                                 // graph line width, px
});

// Isometric: axial positions not in the design data (shown on screen as assumptions)
const ASSUMED = Object.freeze({          // drawn sizes not in the data, besides the engine's axial layout (layoutOf, also used by the decision 13 fit checks):
  brushHeight_m: 0.025,                   // brush height above the commutator at 5 hp, m (× k with the rating)
  bearingOD_factor: 2.0                   // bearing outside diameter = 2 × bore
});
const EXPLODE = Object.freeze({ rotorClear_m: 0.06, brushLift_m: 0.035, bearingSlide_m: 0.07 }); // exploded-view travel at 100 %, m (display only)
const ISO_SEGMENTS = 48;                  // facets round a cylinder
const AXIAL_SPLIT = 4;                    // long faces split along the axis for depth sorting
const LIGHT = [0.45, 0.75, 0.5];          // light direction for flat shading (view space)
const LIGHT_LEN = Math.hypot(...LIGHT);
const SHADE_MIN = 0.55;                   // darkest face shade
const CUT_HALF = 60 * DEG;                // half-angle of the frame sector removed for the cutaway, centred on the viewer
const ISO_POLE_OFFSET = Math.PI / 4;      // rad, first pole's angle in the isometric, so the cutaway shows one pole
const ISO_DRAW = Object.freeze({
  spanPad: 1.05,                          // drawn length = 1.05 × the shaft length (plus the exploded travel)
  fitW_frac: 0.72, fitH_frac: 0.8,        // the drawing fills 72 % of the canvas width or 80 % of its height
  heightPad: 1.25,                        // height allowance, × the frame diameter
  originX_frac: 0.40, originY_frac: 0.52, // drawing origin, fraction of the canvas width and height
  explodeShift_frac: 0.12,                // the origin moves right by 12 % of the width when fully apart
  meshLw_px: 0.4,                         // facet edge width, px
  shoeFacets: 6,                          // facets across a pole shoe
  endWindingFacets: 36, commFacets: 36, shaftFacets: 24, bearingFacets: 36, // facets round these cylinders
  maxBars: 120,                           // most commutator bars drawn
  barFrac: 0.85,                          // copper share of a bar pitch in the isometric
  micaInset_m: 0.0005,                    // slot copper and mica drawn 0.5 mm below the surface, m
  commInset_m: 0.0008,                    // commutator body 0.8 mm below the bar surface, m
  ewInner_frac: 0.1,                      // end winding starts 0.1 of the slot depth above the slot bottom
  ewInset_m: 0.001                        // end winding 1 mm below the armature surface, m
});
const ISO_LABEL = Object.freeze({         // leader labels of the isometric
  colW_px: 190,                           // label column starts this far from the right edge, px
  top_px: 40, step_px: 26,                // first label row and row spacing, px
  gap_px: 6,                              // leader ends this far left of its label, px
  lw_px: 1,                               // leader width, px
  dot_px: 2.5,                            // leader end dot radius, px
  margins_px: [14, 10, 6, 3],             // clear margin round a leader end, tried largest first, px (a deeper point wins)
  probes: 8,                              // probe points round the margin circle
  candMax: 60,                            // most candidate points tested per part
  coreAt: [-0.75, -0.5, -0.25],           // armature-core leader: axial positions tried, × L/2 from the core centre
  windAt: [0.25, 0.5, 0.75],              // armature-winding leader: axial positions tried, × L/2
  grid_px: 20                             // cell size of the face lookup grid, px
});
const ISO_PARTS = Object.freeze(['Frame', 'Pole', 'Field coil', 'Armature core', 'Armature winding', 'End winding (schematic)', 'Commutator', 'Brush', 'Shaft', 'Bearing (schematic)']);
const ROTOR_SURFACE = Object.freeze(['Armature core', 'Armature winding']); // parts that alternate round the rotor surface
const BOX_FACES = Object.freeze([[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]]); // corner indices of the six faces of a box

// Longitudinal section (fit drawing)
const AX_W = 900, AX_H = 700;             // longitudinal section canvas, CSS px
const AX_LEFT = 40, AX_LABEL_X = 690;      // drawing's left margin and the label column, px
const AX_CY = 300;                         // shaft axis height on the canvas, px
const AX_LABEL_STEP_MAX = 30;              // largest spacing of the leader labels, px
const LABEL_CROSS_WEIGHT = 10;             // a crossing counts as this many near-dot passes when label rows are ordered: a crossing is worse
const AX_DOT_CLEAR_PX = 6;                 // a leader passes no nearer than this to another part's anchor dot, px (VIS-DSM-048)
const AX_DIM_ROW = 28;                     // spacing of stacked dimension rows, px
const LENGTH_ROWS = 5;                     // length dimension rows under the fit drawing (core, frame, commutator, bearing span, shaft)
const HATCH_PX = 7;                        // section-hatching pitch, px
const AXIAL_DRAW = Object.freeze({
  rightPad_px: 60,                         // space between the drawing and the label column, px
  topPad_px: 40,                           // space above the frame, px
  bottomPad_px: 44,                        // space below the last dimension row (scale bar), px
  centreOver_px: 10,                       // centre line runs past the shaft ends, px
  centreDash_px: [14, 4, 3, 4],            // long-dash-dot centre line, px
  thinLw_px: 0.8,                          // centre line width, px
  shaftLabel_m: 0.03,                      // shaft leader end, 30 mm past bearing A, m
  ewInner_frac: 0.1,                       // end winding from 0.1 of the slot depth above the slot bottom
  riserFrom_frac: 0.3,                     // riser leaves the end winding 0.3 slot depth above the slot bottom
  riserIn_m: 0.004, riserDown_m: 0.002,    // riser meets the commutator 4 mm in and 2 mm below its surface, m
  riserLw_px: 2,                           // riser line width, px
  labelTop_px: 24, labelAboveAxis_px: 8,   // leader labels from 24 px down to 8 px above the axis, px: no row below the shaft, where
                                           // every leader would cross the length extension lines (DSM-029)
  frameAt_frac: 0.4, poleAt_frac: 0.2, coilUp_frac: 0.6, coreAt_frac: 0.3, slotAt_frac: 0.6, // leader-end positions, fractions of the part
  coreAlt_frac: [0.6, -0.3, -0.6],         // other core leader ends, × L/2 from the core centre
  ewAlt_frac: [[0.5, 0.4], [0.25, 0.75], [0.75, 0.75]], // other end-winding leader ends: [× overhang from the core end, × slot depth below the surface]
  brushAlt_frac: [0.4, 0.9],               // other brush leader ends, × brush height above the commutator
  commAlt_frac: [0.2, 0.5],                // other commutator-bar leader ends, × commutator length from its inner end
  ewUp_frac: 0.75, commAt_frac: 0.3, hubIn_m: 0.004, hubUp_frac: 0.8, brushUp_frac: 0.7, gapAt_frac: 0.7,
  doX_px: 18,                              // frame-diameter dimension line from the left margin, px
  extGap_px: 6,                            // extension lines stop this far short of the dimension line, px
  dIn_m: 0.02,                             // armature dimension 20 mm before the end winding, m
  textGap_px: 8, dText_px: 22, sideText_px: 14, // dimension text offsets, px
  rowTop_px: 22,                           // first length row below the drawing, px
  extFromAxis_px: 2, extPast_px: 5,        // length extension lines from just below the shaft to 5 px past their row, px
  rowLabelUp_px: 12,                       // length labels sit this far above their dimension line, px
  scaleBarUp_px: 20                        // scale bar above the bottom edge, px
});
const DIM = Object.freeze({                // dimension lines and labels
  arrow_px: 7,                             // dimension arrow length, px
  lw_px: 1,                                // dimension line width, px
  extLw_px: 0.8,                           // extension line width, px
  pad_px: 3,                               // label backing padding, px
  boxH_px: 16,                             // label backing height, px
  lineGap_px: 3                            // extra space between label lines, px
});
const SCALE_BAR = Object.freeze({
  choices_mm: [10, 20, 50, 100, 200, 500], // bar lengths offered, mm (the shortest that is at least minLen_px long)
  minLen_px: 50,                           // shortest bar, px
  tick_px: 5,                              // end tick half-height, px
  lw_px: 2,                                // bar width, px
  gap_px: 8                                // space between the words, the bar and its length, px
});
const HATCH_DASH_PX = [5, 4];              // dashed outline of a part the section plane does not cut, px
const HATCH_LW_PX = 0.7;                   // hatch line width, px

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
const MS_PER_S = 1000;                    // ms in a second
const SHAFT_DRAW = Object.freeze({
  side_px: 60,                            // drawing margin left and right, px
  axisY_px: 150,                          // shaft axis of the profile, px
  halfH_px: 120,                          // largest half-height of the profile (armature radius), px
  titleX_px: 12, titleY_px: 16,           // band titles, px
  scaleX_px: SH_W,                        // scale bar on the title row, pushed against the right edge (scaleBar keeps it on the canvas), px
  dash_px: [5, 3],                        // outlines of parts carried by the shaft, px
  aboveText_px: 8,                        // part names above their outlines, px
  bearingText_px: 16,                     // bearing names below the bearings, px
  loadsY_px: 345, loadsTitle_px: 50,      // loads band: beam line and title above it, px
  beamLw_px: 3,                           // beam line width, px
  supportW_px: 9, supportH_px: 16, supportGap_px: 2, // bearing support triangles, px
  loadTop_px: 42, loadEnd_px: 3,          // load arrows from 42 px above the beam to 3 px above it, px
  loadText_px: 30, textGap_px: 8,         // load labels, px
  reactFar_px: 62, reactNear_px: 20, reactText_px: 46, reactGap_px: 10, // reaction arrows and labels below the beam, px
  momentY_px: 500, momentTitle_px: 85, momentH_px: 60, // bending-moment band: base line, title above it, largest drawn moment, px
  lw_px: 0.8, curveLw_px: 2,              // base line and curve widths, px
  designDash_px: [6, 4], designLw_px: 1.2, // the tool's design moment line, px
  designFrom_frac: 0.6,                   // design moment line starts at 0.6 of the bearing span
  designText_px: 14, momentGap_px: 6, momentUp_px: 4, momentAbove_px: 10, // moment labels, px
  deflY_px: 700, deflTitle_px: 75, deflLw_px: 2.5, // deflected-shape band, px
  deflSupportW_px: 8, deflSupportH_px: 14, // support triangles in the deflection band, px
  deflText_px: 32, endBelow_px: 18, endAbove_px: 10 // deflection labels, px
});
const CRIT_DRAW = Object.freeze({
  headroom: 1.12,                         // speed axis to 1.12 × the larger of the critical and required speeds
  side_px: 30,                            // axis inset from the canvas edges, px
  axisY_px: 95,                           // speed axis height, px
  band_px: 14,                            // margin band half-height, px
  lw_px: 1.5, boldLw_px: 3,               // axis and tick widths, px
  rowAbove_px: 22, rowBelow_px: 30, rowStep_px: 20, // label rows above and below the axis, px
  tickUp_px: 4, tickDown_px: 12,          // ticks reach to their label row, px
  rows: { running: -3, overspeed: -2, required: -1, critical: 1 }, // label row of each marked speed (negative: above the axis)
  rightZone_px: 140,                      // labels within this of the right end are right-aligned, px
  textGap_px: 4,                          // label gap from its tick, px
  titleUp_px: 10                          // axis title above the bottom edge, px
});
const BRG_DRAW = Object.freeze({
  ringFrac: 0.22,                         // ring thickness, × (outside radius − bore radius)
  ballFrac: 0.3,                          // ball radius, × (outside radius − bore radius)
  outer_px: 140,                          // outside radius drawn this size, px
  axisX_px: 110,                          // bearing centre from the left edge, px
  axisUp_px: 40,                          // shaft axis above the bottom edge, px
  ballLw_px: 1.2, lw_px: 0.8,             // ball outline and centre-line widths, px
  linePad_px: 10,                         // centre line inset, px
  titleY_px: 18,                          // title row, px
  textGap_px: 8, textDown_px: 4, row2_px: 20, widthUp_px: 12, axisText_px: 16, axisTextIn_px: 12 // label offsets, px
});
const BEARING_CODE = Object.freeze({ series: '62', minBore_mm: 20, borePerCode_mm: 5, digits: 2 }); // 62xx: bore = 5 × xx mm from 20 mm up
const FAN_CHART = Object.freeze({
  headroom: 1.05,                         // power axis to 1.05 × the largest loss shown
  left_px: 60, right_px: 20, bottom_px: 40, top_px: 20, // plot frame, px
  steps: 60,                              // points on the fan-law curve
  lw_px: 2, dot_px: 5,                    // curve width and design-point dot radius, px
  dotText_px: 10, tickText_px: 16, titleText_px: 32, yTickGap_px: 8, yTickDown_px: 4, yTitleIn_px: 6 // label offsets, px
});
const END_DRAW = Object.freeze({
  maxR_px: 200,                           // largest frame radius drawn, px
  bottomRoom_px: 110,                     // room below the frame for the feet and caption, px
  cx_px: 340, top_px: 50,                 // frame centre x and top margin, px
  footAt_frac: 0.62,                      // feet under the frame at ± 0.62 × frame radius (schematic)
  footW_m: 0.05,                          // foot width, m (schematic)
  footUp_px: 4, footMin_px: 4,            // foot top tucked 4 px into the frame; least foot height, px
  baseOver_px: 40,                        // base line runs past the frame, px
  hatchStep_px: 10, hatch_px: 8, hatchLw_px: 0.8, baseLw_px: 2, // ground hatching, px
  boltSink_frac: 0.6,                     // pole bolt reaches 0.6 of the pole body below the frame bore
  boltOut_m: 0.004,                       // pole-bolt head stands 4 mm proud of the frame, m
  shieldBolts: 4, shieldBolt_px: 4,       // end-shield bolts drawn and their radius, px (not in the data)
  shieldBoltAt_rad: Math.PI / 4,          // first end-shield bolt, rad from the +x axis
  ventAt_rad: 1.0,                        // air openings ±1.0 rad from the bottom
  ventFrom_m: 0.03, ventTo_m: 0.004,      // air arrows from 30 mm to 4 mm outside the frame, m
  ventLw_px: 2,                           // air arrow width, px
  pullX_m: 0.07,                          // pull arrow 70 mm right of the top pole axis, m
  pullFrom_m: 0.01, pullTo_m: 0.005,      // pull arrow from 10 mm inside the frame bore to 5 mm above the shoe face, m
  pullLw_px: 2.5,                         // pull arrow width, px
  pullAt_frac: 0.4,                       // pull label point 0.4 of the pole body above the shoe
  labelX_px: 650, labelTop_px: 60, labelStep_px: 34, labelDown_px: 4, // label column, px
  frameAt_rad: Math.PI / 5,               // frame label point, rad from the +x axis
  boltIn_m: 0.002,                        // pole-bolt label point 2 mm inside the frame surface, m
  ventLabel_m: 0.02,                      // air-opening label point 20 mm outside the frame, m
  footLabel_m: 0.025, footLabelUp_px: 10, // foot label point, m and px
  heightDim_px: 24, extGap_px: 6, textGap_px: 8, // shaft-height dimension, px
  topDim_px: 22,                          // frame-diameter dimension row, px
  captionUp_px: 14,                       // caption above the bottom edge, px
  warnUp1_px: 64, warnUp2_px: 46          // "no listed frame" lines above the bottom edge, px
});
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
  const { d, gm, fc } = D;
  const W = SECTION_PX, s = (W - SECTION_DRAW.margin_px) / (gm.D_o * MM), cx = W / 2, cy = W / 2;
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
      ctx.fillStyle = C.copper; ctx.fillRect(x, -(r2 + hf), df, hf);
      ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.strokeRect(x, -(r2 + hf), df, hf);
      // field current: N pole (flux inward) → +t side out of page; S pole reversed
      const out = (sg > 0) === north;
      if (show.currents) symbol(ctx, x + df / 2, -(r2 + hf / 2), Math.min(df, hf) * SECTION_DRAW.fieldSymbol_frac, out ? 1 : -1, lw);
    }
    ctx.restore();
    // air gap under the pole face, marked (at least GAP_MARK_PX wide) with a dark outline
    const markW = Math.max(r1 - Ra, GAP_MARK_PX / s);
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.arc(0, 0, (Ra + r1) / 2, -Math.PI / 2 - half, -Math.PI / 2 + half);
    ctx.strokeStyle = C.gapEdge; ctx.lineWidth = markW + 2 * SECTION_DRAW.gapEdge_px / s; ctx.stroke();
    ctx.strokeStyle = C.gap; ctx.lineWidth = markW; ctx.stroke(); ctx.restore();
    // pole letter inside the pole body
    const rl = (Rfi + r2) / 2, ax = Math.sin(a) * rl, ay = -Math.cos(a) * rl;
    text(ctx, north ? 'N' : 'S', ax, ay, SECTION_DRAW.poleLetter_px / s, 'center', C.ink, true);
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
  const rSym = ws * SECTION_DRAW.slotSymbol_frac;
  let nComm = 0;
  for (let k = 0; k < d.S; k++) {
    const a = k * slotAng;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = C.slotBg; ctx.fillRect(-ws / 2, -Ra, ws, ds); ctx.strokeStyle = C.copperEdge; ctx.strokeRect(-ws / 2, -Ra, ws, ds);
    // absolute slot angle (clockwise from the first N-pole axis)
    const abs = a + theta;
    const cTop = abs + yPitch * slotAng / 2, cBot = abs - yPitch * slotAng / 2;   // centres of the coils whose top / bottom side lies here
    const iTop = coilCurrent(cTop * d.P / 2, zoneE), iBot = -coilCurrent(cBot * d.P / 2, zoneE);
    const rTop = -Ra + ds * LAYER_GAP_FRAC / 2, rBot = -Ra + ds * (1 - LAYER_GAP_FRAC / 2);
    if (show.currents && d.N_layer === 2) {
      symbol(ctx, 0, rTop, rSym, iTop, lw);
      symbol(ctx, 0, rBot, rSym, iBot, lw);
    } else if (show.currents) symbol(ctx, 0, -Ra + ds / 2, rSym, iTop, lw);   // single layer: one coil side fills the slot
    if (Math.abs(iTop) < 1 - EPS) nComm++;
    ctx.restore();
  }
  const Rshaft = d.d_shaft / 2 * MM;                                  // shaft inside the core bore: the data leaves a radial clearance
  ctx.beginPath(); ctx.arc(0, 0, Rshaft, 0, TWO_PI); ctx.fillStyle = C.shaft; ctx.fill(); ctx.stroke();
  // key mark on the shaft so rotation is visible
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -Rshaft); ctx.strokeStyle = C.ink; ctx.lineWidth = SECTION_DRAW.keyLine_px * lw; ctx.stroke();
  ctx.restore();
  // flux paths over the armature (main field only; armature reaction not drawn)
  if (show.flux) fluxLoops(ctx, d, { Ro, Rfi, Ra, Rs, Rb, r2 }, lw);
  // brush (commutation) axes, drawn on the interpolar axes; the commutator itself lies behind this section
  if (show.brushes) for (let p = 0; p < d.P; p++) {
    const a = (p + 1 / 2) * TWO_PI / d.P;
    ctx.save(); ctx.rotate(a); ctx.setLineDash(SECTION_DRAW.brushDash_px.map(v => v / s)); ctx.strokeStyle = C.comm; ctx.lineWidth = SECTION_DRAW.brushLine_px * lw;
    ctx.beginPath(); ctx.moveTo(0, -Rb * SECTION_DRAW.brushAxisIn_frac); ctx.lineTo(0, -Rfi * SECTION_DRAW.brushAxisOut_frac); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // torque direction (clockwise: F = I L × B on conductors under the poles)
  if (show.torque) {
    const rr = Ra * SECTION_DRAW.torqueR_frac, a0 = Math.PI * SECTION_DRAW.torqueFrom_pi, ea = Math.PI * SECTION_DRAW.torqueTo_pi;
    ctx.strokeStyle = C.torque; ctx.lineWidth = SECTION_DRAW.torqueLine_px * lw;
    ctx.beginPath(); ctx.arc(0, 0, rr, a0, ea); ctx.stroke();
    arrowHead(ctx, rr * Math.cos(ea), rr * Math.sin(ea), ea + Math.PI / 2, ARROW_PX / s, C.torque);
  }
  ctx.restore();
  return { nComm, zoneMech };
}

/** Current symbol: dot (out of the page), cross (into), amber ring when the coil is being commutated; size scaled by |i|. */
function symbol(ctx, x, y, r, i, lw) {
  const a = Math.abs(i), commutating = a < SYMBOL.full;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TWO_PI);
  ctx.fillStyle = commutating ? C.commFill : C.white; ctx.fill();
  ctx.lineWidth = lw * SYMBOL.ring_lw; ctx.strokeStyle = commutating ? C.comm : (i > 0 ? C.outC : C.inC); ctx.stroke();
  if (a < SYMBOL.blank) return;
  const k = Math.max(SYMBOL.minMark, a);
  if (i > 0) { ctx.beginPath(); ctx.arc(x, y, r * SYMBOL.dot_frac * k, 0, TWO_PI); ctx.fillStyle = commutating ? C.comm : C.outC; ctx.fill(); }
  else {
    const q = r * SYMBOL.cross_frac * k; ctx.strokeStyle = commutating ? C.comm : C.inC; ctx.lineWidth = lw * SYMBOL.cross_lw;
    ctx.beginPath(); ctx.moveTo(x - q, y - q); ctx.lineTo(x + q, y + q); ctx.moveTo(x + q, y - q); ctx.lineTo(x - q, y + q); ctx.stroke();
  }
}

/** Main-flux loops (schematic): N pole → gap → teeth → core → next S pole → frame → back. */
function fluxLoops(ctx, d, R, lw) {
  const rp = (R.Rfi + R.r2) / 2, rc = (R.Rs + R.Rb) / 2 + (R.Rs - R.Rb) * FLUX_DRAW.coreBias_frac, ry = (R.Ro + R.Rfi) / 2;
  const pt = (rad, a) => [Math.sin(a) * rad, -Math.cos(a) * rad];
  const steps = FLUX_DRAW.arcSteps, rt = R.Ra * FLUX_DRAW.teethR_frac, iMid = FLUX_ARC_START + steps / 2;
  ctx.strokeStyle = C.flux; ctx.lineWidth = FLUX_LOOPS_LW * lw; ctx.globalAlpha = FLUX_DRAW.alpha;
  for (let p = 0; p < d.P; p++) {
    const a0 = p * TWO_PI / d.P, north = p % 2 === 0;
    if (!north) continue;                                          // half of each pole's flux goes each way; drawn once per pole pair from the N pole
    for (const side of [-1, 1]) {
      const a1 = a0 + side * TWO_PI / d.P, off = side * FLUX_DRAW.offset_rad;
      ctx.beginPath();
      const pts = [pt(rp, a0 + off), pt(rt, a0 + off)];
      for (let i = 0; i <= steps; i++) pts.push(pt(rc, a0 + off + (a1 - a0 - 2 * off) * i / steps));
      pts.push(pt(rt, a1 - off)); pts.push(pt(rp, a1 - off));
      for (let i = 0; i <= steps; i++) pts.push(pt(ry, a1 - off - (a1 - a0 - 2 * off) * i / steps));
      pts.push(pt(rp, a0 + off));
      ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) ctx.lineTo(q[0], q[1]);
      ctx.stroke();
      // arrows: along the core, and down the N pole
      const mid = pts[iMid];
      const tang = Math.atan2(pts[iMid + 1][1] - mid[1], pts[iMid + 1][0] - mid[0]);
      arrowHead(ctx, mid[0], mid[1], tang, ARROW_PX * lw, C.flux);
      const pn = pt((rp + R.Ra) / 2, a0 + off); arrowHead(ctx, pn[0], pn[1], Math.atan2(-pn[1], -pn[0]), ARROW_PX * lw, C.flux);
    }
  }
  ctx.globalAlpha = 1;
}

/** Filled arrow head at (x, y) pointing along angle ang (canvas units). */
function arrowHead(ctx, x, y, ang, sz, color) {
  const b = sz * ARROW_BACK_FRAC;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath();
  ctx.moveTo(sz, 0); ctx.lineTo(-b, b); ctx.lineTo(-b, -b); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.restore();
}

/** Text helper (canvas units). */
function text(ctx, t, x, y, size, align, color, bold) {
  ctx.font = (bold ? BOLD : '') + size + FONT_FACE; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(t, x, y);
}

/** A length in metres as a drawing label: mm only (drawing labels carry no inches, ruling 21 Dec 2026). */
function mmLabel(m, dp) { return fx(m * MM, dp === undefined ? DP.mm : dp) + ' mm'; }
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
  const G = GAP_DRAW, L = G.left_px, T = G.top_px, w = GAP_W - L - G.right_px, h = GAP_H - T - G.bottom_px;
  ctx.clearRect(0, 0, GAP_W, GAP_H);
  const a = gapCurve(D, true), b = gapCurve(D, false);
  const yMax = Math.max(GAP_MIN_T, ...a.map(q => Math.abs(q[1])), ...b.map(q => Math.abs(q[1]))) * G.headroom;
  const X = deg => L + w * deg / DEG_PER_TURN, Y = B => T + h / 2 - B / yMax * h / 2;
  ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.font = SMALL_FONT_PX + FONT_FACE; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let dgr = 0; dgr <= DEG_PER_TURN; dgr += G.stepDeg) { ctx.beginPath(); ctx.moveTo(X(dgr), T); ctx.lineTo(X(dgr), T + h); ctx.stroke(); ctx.fillText(String(dgr), X(dgr), T + h + G.tickGap_px); }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  const tk = Math.ceil(yMax / G.stepT) * G.stepT;
  for (let v = -tk; v <= tk + EPS; v += G.stepT) { if (Math.abs(v) > yMax) continue; ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(L + w, Y(v)); ctx.stroke(); ctx.fillText(v.toFixed(1), L - G.yTickGap_px, Y(v)); }
  ctx.strokeStyle = C.ink; ctx.strokeRect(L, T, w, h);
  /** One curve of B against position. */
  const line = (pts, color, dash, lwid) => { ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = lwid; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); ctx.setLineDash([]); };
  line(b, C.muted, G.dash_px, G.noXLw_px); line(a, C.accent, [], G.withXLw_px);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = FONT_PX + FONT_FACE;
  ctx.fillText('Position round the air gap, clockwise from the top N-pole axis (°)', L + w / 2, GAP_H - G.titleBase_px);
  ctx.save(); ctx.translate(G.yTitleX_px, T + h / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('B in the air gap (T)', 0, 0); ctx.restore();
  // pole letters above the plot frame, at each pole axis, clear of the curves and the grid
  ctx.fillStyle = C.ink; ctx.font = BOLD + FONT_PX + FONT_FACE;
  for (let p = 0; p < D.d.P; p++) ctx.fillText(p % 2 ? 'S' : 'N', X(p * DEG_PER_TURN / D.d.P), T - G.poleLetterUp_px);
}
// ── END AIR-GAP FLUX ─────────────────────────────────────────────────────────────────────────────

// ── COMMUTATION CLOSE-UP ─────────────────────────────────────────────────────────────────────────
/** Coil current (A) for a coil whose bar junction is at m (m, + before the brush): +I_c, linear reversal while under the brush, −I_c after. */
function junctionCurrent(m, tb, Ic) {
  if (m > tb / 2) return Ic;
  if (m < -tb / 2) return -Ic;
  return Ic * m / (tb / 2);
}

/** Commutation values at the design's operating point (I_c, T_comm, L_c), computed once per design and load. */
function commOf(D) {
  if (!D.cache.cv) D.cache.cv = commutationVoltage(D.d, D.w, D.gm, D.op.I_A, D.op.n);
  return D.cache.cv;
}

/** Draw the developed commutator strip under one brush and the current of the coil being commutated, at real time tr (s). */
function drawComm(ctx, D, tr) {
  const { d, w, op } = D, K = COMM_DRAW;
  const cv = commOf(D);
  const v = commutatorSpeed(d, op.n), pb = Math.PI * d.D_comm / w.C, tb = d.t_brush, Ic = cv.I_c;
  const x0 = (v * tr) % pb;                                           // strip travel within one bar pitch, m
  ctx.clearRect(0, 0, COMM_W, COMM_H);
  const sc = COMM_W / (COMM_SPAN_BARS * pb), mid = COMM_W / 2, yb = K.stripY_px, hb = K.barH_px, pw = pb * sc;   // px per m; strip top; bar pitch in px
  // coils (arcs between the middles of neighbouring bars), coloured by their current
  for (let j = -COMM_SPAN_BARS; j <= COMM_SPAN_BARS; j++) {
    const m = (j + 1) * pb - x0;                                       // mica junction between bar j and j+1 (where the coil's ends meet), m from the brush centre
    const xa = mid + (j * pb - x0) * sc, xb = xa + pw;
    if (xb < -pw || xa > COMM_W + pw) continue;
    const i = junctionCurrent(m, tb, Ic), a = Math.abs(i) / Ic;
    ctx.strokeStyle = a < SYMBOL.full ? C.comm : (i > 0 ? C.outC : C.inC); ctx.lineWidth = K.coilLw_px;
    ctx.beginPath(); ctx.moveTo(xa + pw / 2, yb); ctx.bezierCurveTo(xa + pw / 2, yb - K.coilRise_px, xb + pw / 2, yb - K.coilRise_px, xb + pw / 2, yb); ctx.stroke();
  }
  // bars and mica
  for (let j = -COMM_SPAN_BARS; j <= COMM_SPAN_BARS; j++) {
    const xa = mid + (j * pb - x0) * sc;
    ctx.fillStyle = C.commBar; ctx.fillRect(xa, yb, pw * K.barFrac, hb); ctx.fillStyle = C.mica; ctx.fillRect(xa + pw * K.barFrac, yb, pw * (1 - K.barFrac), hb);
  }
  // brush (fixed), in the brushes' part colour
  ctx.fillStyle = C.brush; ctx.fillRect(mid - tb / 2 * sc, yb + hb, tb * sc, K.brushH_px);
  text(ctx, 'brush', mid, yb + hb + K.brushH_px / 2, FONT_PX, 'center', C.white, true);
  // motion and sizes
  const yt = yb + hb + K.textRow_px;
  const lab = commLabels(ctx, D, v, pb, tb, cv.T_comm);                // strings and caption widths: built once per design and load (CQ-DSM-018)
  text(ctx, lab.motion, K.textInset_px, yt, FONT_PX, 'left', C.ink);
  text(ctx, lab.sizes, COMM_W - K.textInset_px, yt, FONT_PX, 'right', C.ink);
  // coil being commutated: current against time over ±T_comm
  const gx = K.graphX_px, gy = K.graphY_px, gw = COMM_W - gx - K.graphRight_px, gh = K.graphH_px;
  const tC = cv.T_comm, halfP = pb / 2, mNow = ((pb + halfP - x0) % pb + pb) % pb - halfP;   // mica junction nearest the brush centre
  ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
  ctx.beginPath(); ctx.moveTo(gx, gy + gh / 2); ctx.lineTo(gx + gw, gy + gh / 2); ctx.stroke();
  const tx = t => gx + gw * (t / (2 * tC) + 1 / 2), iy = i => gy + gh / 2 - i / Ic * (gh / 2 - K.graphPad_px);
  ctx.strokeStyle = C.accent; ctx.lineWidth = K.lw_px; ctx.beginPath();
  for (let k = 0; k <= K.graphSteps; k++) { const t = -tC + 2 * tC * k / K.graphSteps, i = junctionCurrent(-v * t, tb, Ic); k ? ctx.lineTo(tx(t), iy(i)) : ctx.moveTo(tx(t), iy(i)); }
  ctx.stroke();
  const tNow = -mNow / v; if (Math.abs(tNow) <= tC) { ctx.beginPath(); ctx.arc(tx(tNow), iy(junctionCurrent(mNow, tb, Ic)), K.nowDot_px, 0, TWO_PI); ctx.fillStyle = C.comm; ctx.fill(); ctx.strokeStyle = C.ink; ctx.stroke(); }
  for (const [val, t] of [[Ic, lab.iPlus], [0, '0'], [-Ic, lab.iMinus]]) text(ctx, t, gx - K.tickGap_px, iy(val), SMALL_FONT_PX, 'right', C.ink);
  canvasSub(ctx, lab.caption, gx + gw / 2, gy + gh + K.captionGap_px, FONT_PX, lab.captionW);
  return cv;
}

/** Labels of the commutation close-up for one design and load, with the caption's run widths measured once; kept in D.cache. */
function commLabels(ctx, D, v, pb, tb, tC) {
  if (D.cache.commLab) return D.cache.commLab;
  const Ic = commOf(D).I_c;
  const caption = [['T', ''], ['comm', 'sub'], [' = ' + (tC * MM).toFixed(DP_MS) + ' ms (real): the coil current reverses while the brush shorts it', '']];
  D.cache.commLab = { motion: 'bars move ←  at v = ' + v.toFixed(1) + ' m/s (real)',
    sizes: 'bar pitch ' + (pb * MM).toFixed(2) + ' mm, brush ' + (tb * MM).toFixed(1) + ' mm = ' + (tb / pb).toFixed(2) + ' bars',
    iPlus: '+' + Ic.toFixed(2) + ' A', iMinus: '−' + Ic.toFixed(2) + ' A', caption, captionW: canvasSubWidths(ctx, caption, FONT_PX) };
  return D.cache.commLab;
}

/** Canvas font for a text run of canvasSub: subscripts are at least SMALL_FONT_PX. */
function subFont(k, size) { return (k === 'sub' ? Math.max(SMALL_FONT_PX, Math.round(size * SUB_FRAC)) : size) + FONT_FACE; }

/** Measured width (px) of each run of a canvasSub text. */
function canvasSubWidths(ctx, parts, size) { return parts.map(([t, k]) => { ctx.font = subFont(k, size); return ctx.measureText(t).width; }); }

/** Centred canvas text with subscript runs: parts = [[text, '' | 'sub'], ...]; widths may be given when measured before. */
function canvasSub(ctx, parts, cx, y, size, widthsKnown) {
  const font = k => subFont(k, size);
  const widths = widthsKnown || canvasSubWidths(ctx, parts, size);
  let x = cx - widths.reduce((a, b) => a + b, 0) / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
  parts.forEach(([t, k], i) => { ctx.font = font(k); ctx.fillText(t, x, k === 'sub' ? y + size * SUB_DROP_FRAC : y); x += widths[i]; });
}

/** The key to the coil colours of the commutation close-up (HTML, under the canvas). */
function commKey() {
  const items = [[C.outC, 'coil before the brush: current +I_{c}'], [C.comm, 'coil shorted by the brush: its current is reversing'], [C.inC, 'coil after the brush: current −I_{c}']];
  return el('ul', { class: 'partlegend', 'aria-label': 'Coil colour key' }, items.map(([c, words]) => el('li', null, colorSwatch(c), ' ', mt(words))));
}
// ── END COMMUTATION CLOSE-UP ─────────────────────────────────────────────────────────────────────

// ── ISOMETRIC ────────────────────────────────────────────────────────────────────────────────────
/** Cylindrical → world point: axial x, radius r, angle a from +y toward +z (m, rad); x along the shaft, y up, z toward the viewer. */
function cyl(x, r, a) { return [x, r * Math.cos(a), r * Math.sin(a)]; }

/** True when angle a (rad) lies in the frame sector cut away toward the viewer, centred on cutAt. */
function inCut(a, cutAt) { const t = Math.atan2(Math.sin(a - cutAt), Math.cos(a - cutAt)); return Math.abs(t) < CUT_HALF; }

/** A function that adds a face (points in m, colour, part) to F, moved by the part's exploded-view move. */
function faceSink(F, move) { return (pts, color, part) => { const m = move[part]; F.push({ pts: m ? pts.map(m) : pts, color, part }); }; }

/** Faces of a cylinder shell between radii rIn and rOut from x0 to x1 (rIn = 0: solid), without the viewer's sector when cutAt is a number,
 *  and without its outer surface when hideOuter (a surface always covered by another part, never drawn under it to fight for depth). */
function shellFaces(quad, x0, x1, rIn, rOut, color, part, nSeg, cutAt, hideOuter) {
  const cuttable = cutAt !== null && cutAt !== undefined;
  for (let i = 0; i < nSeg; i++) {
    const a0 = i * TWO_PI / nSeg, a1 = (i + 1) * TWO_PI / nSeg;
    if (cuttable && inCut((a0 + a1) / 2, cutAt)) continue;
    for (let j = 0; j < AXIAL_SPLIT; j++) {
      const xa = x0 + (x1 - x0) * j / AXIAL_SPLIT, xb = x0 + (x1 - x0) * (j + 1) / AXIAL_SPLIT;
      if (!hideOuter) quad([cyl(xa, rOut, a0), cyl(xb, rOut, a0), cyl(xb, rOut, a1), cyl(xa, rOut, a1)], color, part);
      if (rIn > 0) quad([cyl(xa, rIn, a1), cyl(xb, rIn, a1), cyl(xb, rIn, a0), cyl(xa, rIn, a0)], color, part);
    }
    for (const x of [x0, x1]) quad(rIn > 0 ? [cyl(x, rIn, a0), cyl(x, rOut, a0), cyl(x, rOut, a1), cyl(x, rIn, a1)] : [cyl(x, 0, 0), cyl(x, rOut, a0), cyl(x, rOut, a1)], color, part);
  }
  if (cuttable) for (const a of [cutAt - CUT_HALF, cutAt + CUT_HALF]) quad([cyl(x0, rIn, a), cyl(x1, rIn, a), cyl(x1, rOut, a), cyl(x0, rOut, a)], color, part);
}

/** Faces of a box in local pole coordinates (axial x, radial r, tangential t) turned to angle a. */
function boxFaces(quad, x0, x1, rA, rB, t0, t1, a, color, part) {
  const L = (x, r, t) => [x, r * Math.cos(a) - t * Math.sin(a), r * Math.sin(a) + t * Math.cos(a)];
  const v = [[x0, rA, t0], [x1, rA, t0], [x1, rB, t0], [x0, rB, t0], [x0, rA, t1], [x1, rA, t1], [x1, rB, t1], [x0, rB, t1]].map(q => L(...q));
  BOX_FACES.forEach(f => quad(f.map(i => v[i]), color, part));
}

/** Radii and axial positions of the isometric model, m (pole axial length taken as the core length L; not in the data). */
function isoGeom(D) {
  const { d, gm, fc } = D, lay = layoutOf(d);
  const Ro = gm.D_o / 2, Ra = d.D / 2, Rs = Ra - d.d_s, r1 = Ra + d.g, L2 = d.L / 2, ow = lay.endWindingOverhang_m;
  const cx0 = L2 + ow + lay.commGap_m;                                  // commutator axial extent (schematic position)
  return { Ro, Rfi: Ro - d.t_y, Ra, Rs, Rsh: d.d_shaft / 2, Rbore: d.D_bore / 2, r1, r2: r1 + d.t_shoe, hw: d.w_p / 2, df: fc.d_f, hf: d.h_f,
    L2, Lf2: d.L_fr / 2, ow, cx0, cx1: cx0 + d.L_comm, Rc: d.D_comm / 2, Rcb: d.D_comm_bore / 2, bx: d.bearingSpan / 2, bw: lay.bearingWidth_m / 2,
    Rj: d.d_b / 2, sh0: -d.L_shaft / 2, sh1: d.L_shaft / 2, half: d.psi * Math.PI / d.P, slotHalf: Math.asin(d.w_s / 2 / Ra),
    ewIn: Rs + d.d_s * ISO_DRAW.ewInner_frac, ewOut: Ra - ISO_DRAW.ewInset_m, brushH: ASSUMED.brushHeight_m * d.scale,
    nBars: Math.min(D.w.C, ISO_DRAW.maxBars), barAng: TWO_PI / D.w.C, pitch: TWO_PI / d.S };
}

/** Faces that do not depend on the rotor angle: stator, field coils, core end rings, end windings, commutator body, brushes, shaft, bearings (m). */
function isoStaticFaces(D, g, cutAt, move) {
  const { d } = D, F = [], quad = faceSink(F, move), n = ISO_DRAW.shoeFacets;
  shellFaces(quad, -g.Lf2, g.Lf2, g.Rfi, g.Ro, C.frame, 'Frame', ISO_SEGMENTS, cutAt);   // frame, cut away toward the viewer
  for (let p = 0; p < d.P; p++) {
    const a = p * TWO_PI / d.P + ISO_POLE_OFFSET;                      // first pole turned so the cutaway shows one
    if (cutAt !== null && inCut(a, cutAt)) continue;
    boxFaces(quad, -g.L2, g.L2, g.r2, g.Rfi, -g.hw, g.hw, a, C.pole, 'Pole');
    const b = i => a - g.half + 2 * g.half * i / n;                    // shoe as a curved segment of n facets
    for (let i = 0; i < n; i++) {
      quad([cyl(-g.L2, g.r1, b(i)), cyl(g.L2, g.r1, b(i)), cyl(g.L2, g.r1, b(i + 1)), cyl(-g.L2, g.r1, b(i + 1))], C.pole, 'Pole');
      quad([cyl(-g.L2, g.r2, b(i + 1)), cyl(g.L2, g.r2, b(i + 1)), cyl(g.L2, g.r2, b(i)), cyl(-g.L2, g.r2, b(i))], C.pole, 'Pole');
    }
    for (const x of [-g.L2, g.L2]) {
      const pts = []; for (let i = 0; i <= n; i++) pts.push(cyl(x, g.r1, b(i))); for (let i = n; i >= 0; i--) pts.push(cyl(x, g.r2, b(i)));
      quad(pts, C.pole, 'Pole');
    }
    // field coil: rectangular ring round the pole body, height h_f above the shoe
    boxFaces(quad, -g.L2 - g.df, g.L2 + g.df, g.r2, g.r2 + g.hf, g.hw, g.hw + g.df, a, C.copper, 'Field coil');
    boxFaces(quad, -g.L2 - g.df, g.L2 + g.df, g.r2, g.r2 + g.hf, -g.hw - g.df, -g.hw, a, C.copper, 'Field coil');
    boxFaces(quad, -g.L2 - g.df, -g.L2, g.r2, g.r2 + g.hf, -g.hw, g.hw, a, C.copper, 'Field coil');
    boxFaces(quad, g.L2, g.L2 + g.df, g.r2, g.r2 + g.hf, -g.hw, g.hw, a, C.copper, 'Field coil');
  }
  // core end rings from the bore to the slot bottom (the same at every rotor angle)
  for (const x of [-g.L2, g.L2]) for (let i = 0; i < ISO_SEGMENTS; i++) {
    const a0 = i * TWO_PI / ISO_SEGMENTS, a1 = (i + 1) * TWO_PI / ISO_SEGMENTS;
    quad([cyl(x, g.Rbore, a0), cyl(x, g.Rs, a0), cyl(x, g.Rs, a1), cyl(x, g.Rbore, a1)], C.core, 'Armature core');
  }
  // end windings (schematic copper bands; overhang assumed)
  shellFaces(quad, -g.L2 - g.ow, -g.L2, g.ewIn, g.ewOut, C.copper, 'End winding (schematic)', ISO_DRAW.endWindingFacets, null);
  shellFaces(quad, g.L2, g.L2 + g.ow, g.ewIn, g.ewOut, C.copper, 'End winding (schematic)', ISO_DRAW.endWindingFacets, null);
  // commutator body under the bars (none when the bars are shallower than its inset), and the hub filling its bore (hub not in
  // the data); the hub's outer surface lies under the bars, so it is not drawn: a thin ring never shows the hub through it (VIS-DSM-043)
  const rBody = g.Rc - ISO_DRAW.commInset_m;
  if (rBody > g.Rcb) shellFaces(quad, g.cx0, g.cx1, g.Rcb, rBody, C.commBar, 'Commutator', ISO_DRAW.commFacets, null);
  shellFaces(quad, g.cx0, g.cx1, g.Rsh, g.Rcb, C.hub, 'Commutator', ISO_DRAW.commFacets, null, true);
  // brushes, drawn on the interpolar axes: t_brush along the circumference × w_brush along the axis
  const xm = (g.cx0 + g.cx1) / 2;
  for (let p = 0; p < d.brushArms; p++) {
    const a = p * TWO_PI / d.brushArms + ISO_POLE_OFFSET + Math.PI / d.P;
    boxFaces(quad, xm - d.w_brush / 2, xm + d.w_brush / 2, g.Rc, g.Rc + g.brushH, -d.t_brush / 2, d.t_brush / 2, a, C.brush, 'Brush');
  }
  // shaft (d_shaft between the bearings, journals at the bearing bore; step at the bearing face, assumed) and bearings
  shellFaces(quad, -g.bx + g.bw, g.bx - g.bw, 0, g.Rsh, C.shaft, 'Shaft', ISO_DRAW.shaftFacets, null);
  shellFaces(quad, g.sh0, -g.bx + g.bw, 0, g.Rj, C.shaft, 'Shaft', ISO_DRAW.shaftFacets, null);
  shellFaces(quad, g.bx - g.bw, g.sh1, 0, g.Rj, C.shaft, 'Shaft', ISO_DRAW.shaftFacets, null);
  for (const x of [-g.bx, g.bx]) shellFaces(quad, x - g.bw, x + g.bw, g.Rj, g.Rj * ASSUMED.bearingOD_factor, C.bearing, 'Bearing (schematic)', ISO_DRAW.bearingFacets, null);
  return F;
}

/** Faces that turn with the rotor at angle θ: tooth tops, slot copper and their end faces, commutator bars and mica (m). */
function isoRotorFaces(D, g, theta, move) {
  const { d } = D, F = [], quad = faceSink(F, move), h = g.slotHalf, rCu = g.Ra - ISO_DRAW.micaInset_m;
  for (let k = 0; k < d.S; k++) {
    const a0 = theta + k * g.pitch, a1 = a0 + g.pitch;
    quad([cyl(-g.L2, g.Ra, a0 + h), cyl(g.L2, g.Ra, a0 + h), cyl(g.L2, g.Ra, a1 - h), cyl(-g.L2, g.Ra, a1 - h)], C.teeth, 'Armature core');      // tooth top
    quad([cyl(-g.L2, rCu, a0 - h), cyl(g.L2, rCu, a0 - h), cyl(g.L2, rCu, a0 + h), cyl(-g.L2, rCu, a0 + h)], C.copper, 'Armature winding');      // slot copper at the slot mouth
    for (const x of [-g.L2, g.L2]) {
      quad([cyl(x, g.Rs, a0 + h), cyl(x, g.Ra, a0 + h), cyl(x, g.Ra, a1 - h), cyl(x, g.Rs, a1 - h)], C.teeth, 'Armature core');
      quad([cyl(x, g.Rs, a0 - h), cyl(x, g.Ra, a0 - h), cyl(x, g.Ra, a0 + h), cyl(x, g.Rs, a0 + h)], C.copper, 'Armature winding');
    }
  }
  const rMica = Math.max(g.Rcb, g.Rc - ISO_DRAW.micaInset_m);           // never below the hub bore
  for (let b = 0; b < g.nBars; b++) {
    const a0 = theta + b * g.barAng, a1 = a0 + g.barAng * ISO_DRAW.barFrac, a2 = a0 + g.barAng;
    quad([cyl(g.cx0, g.Rc, a0), cyl(g.cx1, g.Rc, a0), cyl(g.cx1, g.Rc, a1), cyl(g.cx0, g.Rc, a1)], C.commBar, 'Commutator');
    quad([cyl(g.cx0, rMica, a1), cyl(g.cx1, rMica, a1), cyl(g.cx1, rMica, a2), cyl(g.cx0, rMica, a2)], C.mica, 'Commutator');
  }
  return F;
}

/** Part movements for the exploded view (e = 0 assembled … 1 fully apart): the rotor slides out of the frame, bearings slide off the shaft ends, brushes lift. */
function explodeMoves(d, e) {
  if (!e) return {};
  const rotorOut = -e * (d.L_fr + EXPLODE.rotorClear_m), brushUp = e * EXPLODE.brushLift_m, brgOff = e * EXPLODE.bearingSlide_m;
  const rotor = q => [q[0] + rotorOut, q[1], q[2]];
  /** Radial lift by brushUp (m). */
  const lift = q => { const r = Math.hypot(q[1], q[2]) || 1; return [q[0], q[1] * (r + brushUp) / r, q[2] * (r + brushUp) / r]; };
  return { 'Armature core': rotor, 'Armature winding': rotor, 'End winding (schematic)': rotor, 'Commutator': rotor, 'Shaft': rotor,
    'Brush': lift, 'Bearing (schematic)': q => [q[0] + rotorOut + Math.sign(q[0]) * brgOff, q[1], q[2]] };
}

/** Camera for a view (az, el in degrees, explode fraction): world → view rotation, screen projection and the angle facing the viewer. */
function isoCamera(D, view) {
  const az = view.az * DEG, elv = view.el * DEG, ex = view.explode || 0;
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(elv), se = Math.sin(elv);
  const span = D.d.L_shaft * ISO_DRAW.spanPad + ex * (D.d.L_fr + EXPLODE.rotorClear_m + EXPLODE.bearingSlide_m);
  const scale = Math.min(ISO_W * ISO_DRAW.fitW_frac / span, ISO_H * ISO_DRAW.fitH_frac / (D.gm.D_o * ISO_DRAW.heightPad));   // px per m
  const ox = ISO_W * (ISO_DRAW.originX_frac + ex * ISO_DRAW.explodeShift_frac), oy = ISO_H * ISO_DRAW.originY_frac;
  /** World → view: rotate about y by az, then about x by el. */
  const V = ([x, y, z]) => { const x1 = ca * x + sa * z, z1 = -sa * x + ca * z; return [x1, ce * y - se * z1, se * y + ce * z1]; };
  return { V, prj: ([x, y]) => [ox + x * scale, oy - y * scale], cutAt: Math.atan2(ca * ce, se) };
}

/** A face ready to paint: screen points, depth, shaded fill, bounding box and path. */
function projectFace(f, cam) {
  const v = f.pts.map(cam.V);
  const cz = v.reduce((s, q) => s + q[2], 0) / v.length;
  const e1 = [v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], e2 = [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]];
  const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const nl = Math.hypot(...n) || 1;
  const lit = Math.abs((n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / nl / LIGHT_LEN);
  const px = v.map(cam.prj), path = new Path2D();
  px.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
  const xs = px.map(q => q[0]), ys = px.map(q => q[1]);
  return { px, cz, fill: shade(f.color, SHADE_MIN + (1 - SHADE_MIN) * lit), part: f.part, path, bb: { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) } };
}

/** Painter's order: far faces first. */
function byDepth(a, b) { return a.cz - b.cz; }

/** Multiply a #rrggbb colour by k. */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), HEX_RADIX);
  const r = Math.round(((n >> RED_SHIFT) & BYTE_MAX) * k), g = Math.round(((n >> GREEN_SHIFT) & BYTE_MAX) * k), b = Math.round((n & BYTE_MAX) * k);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

/** Two depth-sorted face lists merged into one in painter's order. */
function mergeByDepth(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) out.push(j >= b.length || (i < a.length && a[i].cz <= b[j].cz) ? a[i++] : b[j++]);
  return out;
}

/** A lookup grid of face indices by screen cell, in painter's order, for finding the face on top at a point. */
function faceGrid(faces) {
  const gp = ISO_LABEL.grid_px, cols = Math.ceil(ISO_W / gp), rows = Math.ceil(ISO_H / gp), cells = Array.from({ length: cols * rows }, () => []);
  const clampCol = x => Math.min(cols - 1, Math.max(0, Math.floor(x / gp))), clampRow = y => Math.min(rows - 1, Math.max(0, Math.floor(y / gp)));
  faces.forEach((f, i) => { for (let r = clampRow(f.bb.y0); r <= clampRow(f.bb.y1); r++) for (let c = clampCol(f.bb.x0); c <= clampCol(f.bb.x1); c++) cells[r * cols + c].push(i); });
  return { cols, rows, cells, faces };
}

/** Even-odd test: is (x, y) inside the polygon pts? */
function inPolygon(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The part painted on top at screen point (x, y): the last face in painter's order that contains it, or '' (background). */
function partAt(grid, x, y) {
  if (x < 0 || y < 0 || x >= ISO_W || y >= ISO_H) return '';
  const gp = ISO_LABEL.grid_px, list = grid.cells[Math.floor(y / gp) * grid.cols + Math.floor(x / gp)];
  for (let k = list.length - 1; k >= 0; k--) {
    const f = grid.faces[list[k]], b = f.bb;
    if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1 && inPolygon(f.px, x, y)) return f.part;
  }
  return '';
}

/** The largest margin in ISO_LABEL.margins_px at which (x, y) and every probe round it show one of the parts in want; 0 when none. */
function clearMargin(grid, x, y, want) {
  if (!want.includes(partAt(grid, x, y))) return 0;
  for (const r of ISO_LABEL.margins_px) {
    let ok = true;
    for (let k = 0; k < ISO_LABEL.probes && ok; k++) { const a = k * TWO_PI / ISO_LABEL.probes; ok = want.includes(partAt(grid, x + r * Math.cos(a), y + r * Math.sin(a))); }
    if (ok) return r;
  }
  return 0;
}

/** Screen point of a world point on a part, after the part's exploded-view move. */
function onScreen(scene, part, p) { const m = scene.move[part]; return scene.cam.prj(scene.cam.V(m ? m(p) : p)); }

/** Screen point of a rotor-surface leader end at rotor angle θ: the tooth (core) or slot (winding) centre nearest the chosen angle. */
function rotorAnchor(scene, a, theta) {
  const g = scene.g, core = a.part === 'Armature core', off = core ? g.pitch / 2 : 0;
  const ang = theta + off + Math.round((a.alpha - theta - off) / g.pitch) * g.pitch;
  return onScreen(scene, a.part, cyl(a.x, core ? g.Ra : g.Ra - ISO_DRAW.micaInset_m, ang));
}

/** True when segments p1–p2 and q1–q2 cross. */
function segmentsCross(p1, p2, q1, q2) {
  const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  return o(p1, p2, q1) * o(p1, p2, q2) < 0 && o(q1, q2, p1) * o(q1, q2, p2) < 0;
}

/** Distance in px from point q to segment a–b. */
function pointSegDist(q, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / len2)) : 0;
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
}

/** Label rows top to bottom for both leader drawings (the isometric and the fit drawing): start in anchor height order, then
 *  swap pairs or move one row while that lowers the faults. Each leader runs from item.at to end(i), its row i. Faults: two
 *  leaders crossing or a leader crossing one of avoid.segs (dimension and extension lines), each LABEL_CROSS_WEIGHT; a leader
 *  passing within avoid.dotR_px of another part's anchor dot, 1. An item may offer item.alts, other points on its own part:
 *  the search also tries moving its anchor to one. Every kept change lowers the total, so the loop ends. */
function orderLabels(items, end, avoid) {
  const segs = (avoid && avoid.segs) || [], dotR = (avoid && avoid.dotR_px) || 0;
  items.sort((p, q) => p.at[1] - q.at[1]);
  /** Faults of the current order. */
  const faults = () => {
    let c = 0;
    for (let i = 0; i < items.length; i++) {
      const a = items[i].at, b = end(i);
      for (let j = i + 1; j < items.length; j++) if (segmentsCross(a, b, items[j].at, end(j))) c += LABEL_CROSS_WEIGHT;
      for (const sg of segs) if (segmentsCross(a, b, sg[0], sg[1])) c += LABEL_CROSS_WEIGHT;
      if (dotR) for (let j = 0; j < items.length; j++) if (j !== i && pointSegDist(items[j].at, a, b) < dotR) c++;
    }
    return c;
  };
  let best = faults();
  /** Keep a rearrangement when it has fewer faults, else undo it; true when kept. */
  const tryMove = (apply, undo) => { apply(); const c = faults(); if (c < best) { best = c; return true; } undo(); return false; };
  /** Swap pairs or move one row while that lowers the faults. */
  const arrange = () => {
    let improved = best > 0;
    while (improved) {
      improved = false;
      for (let i = 0; i < items.length && best > 0; i++) for (let j = 0; j < items.length && best > 0; j++) {
        if (i === j) continue;
        const swap = () => { [items[i], items[j]] = [items[j], items[i]]; };
        const move = () => items.splice(j, 0, items.splice(i, 1)[0]), back = () => items.splice(i, 0, items.splice(j, 1)[0]);
        if (tryMove(swap, swap) || tryMove(move, back)) improved = true;
      }
    }
  };
  arrange();
  // then each other anchor point: move it there, rearrange the rows, and keep it only when the faults fall
  let moved = best > 0;
  while (moved) {
    moved = false;
    for (const it of items.slice()) for (const alt of it.alts || []) {
      if (best === 0) break;
      const was = it.at, rows = items.slice(), before = best;
      it.at = alt; best = faults(); arrange();
      if (best < before) moved = true; else { it.at = was; items.splice(0, items.length, ...rows); best = before; }
    }
  }
  return items;
}

/** Leader ends for the parts drawn: for each part a point on its own visible surface, as clear of other parts as possible and nearest the label column. */
function isoLeaders(D, scene, theta) {
  const g = scene.g, faces = mergeByDepth(scene.fixed, isoRotorFaces(D, g, theta, scene.move).map(f => projectFace(f, scene.cam)).sort(byDepth));
  const grid = faceGrid(faces), xMax = ISO_W - ISO_LABEL.colW_px - ISO_LABEL.gap_px - ISO_LABEL.margins_px[0];
  /** Best of a list of candidates { x, y, m (margin), at (rotor position) }: largest margin, then furthest right. */
  const best = cands => cands.filter(c => c.m > 0 && c.x < xMax).sort((p, q) => q.m - p.m || q.x - p.x)[0];
  const items = [];
  for (const part of ISO_PARTS) {
    if (ROTOR_SURFACE.includes(part)) {
      // tooth tops and slot copper alternate as the rotor turns: test the rotor surface as one, over ± half a slot pitch round each angle
      const fr = part === 'Armature core' ? ISO_LABEL.coreAt : ISO_LABEL.windAt, cands = [];
      for (const f of fr) for (let i = 0; i < ISO_SEGMENTS; i++) {
        const alpha = i * TWO_PI / ISO_SEGMENTS, x = f * g.L2;
        const pts = [-1, 0, 1].map(k => onScreen(scene, part, cyl(x, g.Ra, alpha + k * g.pitch / 2)));
        const m = Math.min(...pts.map(p => clearMargin(grid, p[0], p[1], ROTOR_SURFACE)));
        cands.push({ x: pts[1][0], y: pts[1][1], m, at: { x, alpha } });
      }
      // the leader end itself snaps to the nearest tooth or slot centre: keep only angles where that point shows this part (a recessed slot can hide behind its teeth)
      const c = best(cands.filter(k => { const [sx, sy] = rotorAnchor(scene, { part, x: k.at.x, alpha: k.at.alpha }, theta); return partAt(grid, sx, sy) === part; }));
      if (c) { const rotor = { part, x: c.at.x, alpha: c.at.alpha }; items.push({ name: part, rotor, at: rotorAnchor(scene, rotor, theta) }); }
      continue;
    }
    const own = faces.filter(f => f.part === part);
    if (!own.length) continue;
    const stride = Math.max(1, Math.ceil(own.length / ISO_LABEL.candMax)), cands = [];
    for (let i = 0; i < own.length; i += stride) {
      const p = own[i].px, x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length;
      cands.push({ x, y, m: clearMargin(grid, x, y, [part]) });
    }
    const c = best(cands);
    if (c) items.push({ name: part, at: [c.x, c.y] });
  }
  const colX = ISO_W - ISO_LABEL.colW_px - ISO_LABEL.gap_px;            // px, where each leader meets its label row
  return orderLabels(items, i => [colX, ISO_LABEL.top_px + i * ISO_LABEL.step_px]);
}

/** The isometric scene for a design, view and cutaway: camera, part moves, stationary faces projected and sorted, and the leaders. Built once per change, not per frame. */
function isoScene(D, view, cut, theta) {
  const g = isoGeom(D), cam = isoCamera(D, view), move = explodeMoves(D.d, view.explode || 0);
  const fixed = isoStaticFaces(D, g, cut ? cam.cutAt : null, move).map(f => projectFace(f, cam)).sort(byDepth);
  const scene = { g, cam, move, fixed, commShallow: commWallShallow(D.d) };   // commutator label in amber when its bar-depth check is amber
  scene.labels = isoLeaders(D, scene, theta);
  return scene;
}

/** Paint the isometric view at rotor angle θ from its scene: only the rotor faces are rebuilt each frame. */
function drawIso(ctx, D, scene, theta) {
  const moving = isoRotorFaces(D, scene.g, theta, scene.move).map(f => projectFace(f, scene.cam)).sort(byDepth);
  ctx.clearRect(0, 0, ISO_W, ISO_H);
  ctx.lineWidth = ISO_DRAW.meshLw_px; ctx.strokeStyle = C.mesh;
  for (const f of mergeByDepth(scene.fixed, moving)) { ctx.fillStyle = f.fill; ctx.fill(f.path); ctx.stroke(f.path); }
  isoLabels(ctx, scene, theta);
}

/** Leader labels in a right-hand column for the isometric parts; rotor-surface leaders follow the turning tooth or slot. */
function isoLabels(ctx, scene, theta) {
  const x = ISO_W - ISO_LABEL.colW_px;
  ctx.font = FONT_PX + FONT_FACE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  scene.labels.forEach((it, i) => {
    const [ax, ay] = it.rotor ? rotorAnchor(scene, it.rotor, theta) : it.at, y = ISO_LABEL.top_px + i * ISO_LABEL.step_px;
    ctx.strokeStyle = C.leader; ctx.lineWidth = ISO_LABEL.lw_px; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(x - ISO_LABEL.gap_px, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay, ISO_LABEL.dot_px, 0, TWO_PI); ctx.fillStyle = C.ink; ctx.fill();
    const amber = it.name === 'Commutator' && scene.commShallow;
    ctx.fillStyle = amber ? C.warnInk : C.ink;
    ctx.fillText(amber ? 'Commutator (bars shallow)' : it.name, x, y);
  });
}
// ── END ISOMETRIC ────────────────────────────────────────────────────────────────────────────────

// ── LONGITUDINAL SECTION ─────────────────────────────────────────────────────────────────────────
/** Filled, hatched rectangle in canvas px (section convention: cut material is hatched); dashed outline only for a part the plane does not cut. */
function hatchRect(ctx, x0, y0, x1, y1, fill, dir, dashed) {
  const xa = Math.min(x0, x1), ya = Math.min(y0, y1), w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
  ctx.save(); ctx.beginPath(); ctx.rect(xa, ya, w, h);
  if (dashed) { ctx.setLineDash(HATCH_DASH_PX); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); return; }
  ctx.fillStyle = fill; ctx.fill(); ctx.clip();
  ctx.strokeStyle = C.hatch; ctx.lineWidth = HATCH_LW_PX; ctx.beginPath();
  for (let k = -h; k < w + h; k += HATCH_PX) { ctx.moveTo(xa + k, ya + (dir > 0 ? h : 0)); ctx.lineTo(xa + k + h, ya + (dir > 0 ? 0 : h)); }
  ctx.stroke(); ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(xa, ya, w, h);
}

/** Dimension line with arrows at both ends; the label is drawn separately with dimText. */
function dimLine(ctx, x0, y0, x1, y1) {
  ctx.strokeStyle = C.accent; ctx.lineWidth = DIM.lw_px; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const ang = Math.atan2(y1 - y0, x1 - x0);
  arrowHead(ctx, x1, y1, ang, DIM.arrow_px, C.accent); arrowHead(ctx, x0, y0, ang + Math.PI, DIM.arrow_px, C.accent);
}

/** Text lines on a white backing, so lines under them do not cross the digits; align 'left', 'right' or 'center' about x. */
function boxText(ctx, lines, x, y, align, color) {
  ctx.font = FONT_PX + FONT_FACE; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((t, i) => {
    const tw = ctx.measureText(t).width, tx = align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x, ty = y + i * (FONT_PX + DIM.lineGap_px);
    ctx.fillStyle = C.backing; ctx.fillRect(tx - DIM.pad_px, ty - DIM.boxH_px / 2, tw + 2 * DIM.pad_px, DIM.boxH_px);
    ctx.fillStyle = color; ctx.fillText(t, tx, ty);
  });
}

/** Dimension text (accent colour) on a white backing. */
function dimText(ctx, lines, x, y, align) { boxText(ctx, lines, x, y, align, C.accent); }

/** Thin extension line from a feature to its dimension line. */
function extLine(ctx, x0, y0, x1, y1) { ctx.strokeStyle = C.extLine; ctx.lineWidth = DIM.extLw_px; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }

/** A scale bar in mm: the words, a bar of a round length with end ticks, and its length; starts at (x, y); s in px per m. */
function scaleBar(ctx, x, y, s, words) {
  const K = SCALE_BAR, mm = K.choices_mm.find(v => v / MM * s >= K.minLen_px) || K.choices_mm[K.choices_mm.length - 1];
  const len = fx(mm, 0) + ' mm', barW = mm / MM * s;
  ctx.font = FONT_PX + FONT_FACE;
  const total = ctx.measureText(words).width + barW + ctx.measureText(len).width + 2 * K.gap_px;
  const right = ctx.canvas.width / ctx.getTransform().a - K.gap_px; // canvas width in drawing px, less a margin
  x = Math.max(0, Math.min(x, right - total));                      // keep the whole bar and its length on the canvas
  text(ctx, words, x, y, FONT_PX, 'left', C.ink);
  const x0 = x + ctx.measureText(words).width + K.gap_px, x1 = x0 + barW;
  ctx.strokeStyle = C.ink; ctx.lineWidth = K.lw_px; ctx.beginPath();
  ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - K.tick_px); ctx.lineTo(x0, y + K.tick_px); ctx.moveTo(x1, y - K.tick_px); ctx.lineTo(x1, y + K.tick_px); ctx.stroke();
  text(ctx, len, x1 + K.gap_px, y, FONT_PX, 'left', C.ink);
}

/** Longitudinal section through the shaft axis and the axes of two opposite poles, to scale, from the design's own sizes. */
function drawAxial(ctx, D) {
  const { d, gm, fc } = D, A = AXIAL_DRAW, lay = layoutOf(d);
  const H = AX_H, CY = AX_CY;
  const Ro = gm.D_o / 2, Rfi = Ro - d.t_y, Ra = d.D / 2, Rs = Ra - d.d_s, Rsh = d.d_shaft / 2, Rcb = d.D_bore / 2;
  const r1 = Ra + d.g, r2 = r1 + d.t_shoe, L2 = d.L / 2, Lf2 = d.L_fr / 2, df = fc.d_f, hf = d.h_f, ow = lay.endWindingOverhang_m;
  const cx0 = L2 + ow + lay.commGap_m, cx1 = cx0 + d.L_comm, bx = d.bearingSpan / 2, bw = lay.bearingWidth_m / 2;
  const Rb = d.d_b / 2, RbO = Rb * ASSUMED.bearingOD_factor, Rc = d.D_comm / 2, Rcbore = d.D_comm_bore / 2;
  const rTop = Math.max(Ro, r2 + hf), rowsH = A.rowTop_px + (LENGTH_ROWS - 1) * AX_DIM_ROW + A.bottomPad_px;
  const s = Math.min((AX_LABEL_X - A.rightPad_px - AX_LEFT) / d.L_shaft, (CY - A.topPad_px) / rTop, (H - CY - rowsH) / rTop); // px per metre, one scale for both axes
  const X = x => AX_LEFT + (x + d.L_shaft / 2) * s, Y = r => CY - r * s;
  const ewIn = Rs + d.d_s * A.ewInner_frac, brushTop = Rc + ASSUMED.brushHeight_m * d.scale;
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, AX_W, H);
  const both = (fnc) => { fnc(1); fnc(-1); };                                           // upper and lower halves (mirror about the axis)
  // shaft: d_shaft between the bearings, stepped to the bearing bore d_b at the journals (step position assumed at the bearing face)
  hatchRect(ctx, X(-bx + bw), Y(Rsh), X(bx - bw), Y(-Rsh), C.shaft, 1);
  hatchRect(ctx, X(-d.L_shaft / 2), Y(Rb), X(-bx + bw), Y(-Rb), C.shaft, 1);
  hatchRect(ctx, X(bx - bw), Y(Rb), X(d.L_shaft / 2), Y(-Rb), C.shaft, 1);
  const gapW = Math.max(d.g * s, GAP_MARK_PX);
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
    hatchRect(ctx, X(-L2 - ow), Y(k * ewIn), X(-L2), Y(k * Ra), C.copper, 1);
    hatchRect(ctx, X(L2), Y(k * ewIn), X(L2 + ow), Y(k * Ra), C.copper, 1);
    ctx.strokeStyle = C.copperEdge; ctx.lineWidth = A.riserLw_px; ctx.beginPath();
    ctx.moveTo(X(L2 + ow), Y(k * (Rs + d.d_s * A.riserFrom_frac))); ctx.lineTo(X(cx0 + A.riserIn_m), Y(k * (Rc - A.riserDown_m))); ctx.stroke();
    // commutator bars on a hub (hub not in the data: drawn schematic, light)
    hatchRect(ctx, X(cx0), Y(k * Rcbore), X(cx1), Y(k * Rc), C.commBar, 1);
    hatchRect(ctx, X(cx0), Y(k * Rsh), X(cx1), Y(k * Rcbore), C.hub, -1);
    // bearings (schematic)
    for (const x of [-bx, bx]) hatchRect(ctx, X(x - bw), Y(k * Rb), X(x + bw), Y(k * RbO), C.bearing, -1);
    // air gap along the pole face, marked (at least GAP_MARK_PX wide) with a dark outline
    const yg = Y(k * (Ra + d.g / 2)) - gapW / 2;
    ctx.fillStyle = C.gap; ctx.fillRect(X(-L2), yg, X(L2) - X(-L2), gapW);
    ctx.strokeStyle = C.gapEdge; ctx.lineWidth = 1; ctx.strokeRect(X(-L2), yg, X(L2) - X(-L2), gapW);
  });
  // brush: the section plane does not cut it, so it is drawn dashed
  hatchRect(ctx, X((cx0 + cx1) / 2 - d.w_brush / 2), Y(Rc), X((cx0 + cx1) / 2 + d.w_brush / 2), Y(brushTop), null, 0, true);
  // centre line
  ctx.save(); ctx.setLineDash(A.centreDash_px); ctx.strokeStyle = C.muted; ctx.lineWidth = A.thinLw_px; ctx.beginPath();
  ctx.moveTo(X(-d.L_shaft / 2) - A.centreOver_px, CY); ctx.lineTo(X(d.L_shaft / 2) + A.centreOver_px, CY); ctx.stroke(); ctx.restore();
  const anchors = {                                                 // leader end on each part: the usual point first, then others on the same part
    'Shaft': [X(bx + A.shaftLabel_m), Y(Rb / 2)],
    'Frame': [X(-Lf2 * A.frameAt_frac), Y(Ro - d.t_y / 2)], 'Pole and shoe': [X(-L2 * A.poleAt_frac), Y(r2 + (Rfi - r2) / 2)], 'Field coil': [X(L2 + df / 2), Y(r2 + hf * A.coilUp_frac)],
    'Armature core (laminated)': [X(L2 * A.coreAt_frac), Y(Rcb + (Rs - Rcb) / 2)], 'Armature winding in a slot': [X(L2 * A.slotAt_frac), Y(Rs + d.d_s / 2)],
    'End winding (schematic)': [X(L2 + ow / 2), Y(Ra - d.d_s * A.ewUp_frac)], 'Commutator bars': [X((cx0 + cx1) / 2 + d.L_comm * A.commAt_frac), Y(Rcbore + (Rc - Rcbore) / 2)],
    'Commutator hub (schematic)': [X(cx1 - A.hubIn_m), Y(Rsh + (Rcbore - Rsh) * A.hubUp_frac)], 'Brush (drawn dashed)': [X((cx0 + cx1) / 2), Y(Rc + (brushTop - Rc) * A.brushUp_frac)],
    'Bearing (schematic)': [X(bx), Y(Rb + (RbO - Rb) / 2)], 'Air gap': [X(L2 * A.gapAt_frac), Y(Ra + d.g / 2)]
  };
  // length dimension rows (stacked under the drawing; each label above its own dimension line), laid out before the leaders
  const rows = [['core L = ' + mmLabel(d.L), -L2, L2], ['frame ' + mmLabel(d.L_fr), -Lf2, Lf2], ['commutator ' + mmLabel(d.L_comm) + ', Ø ' + mmLabel(d.D_comm), cx0, cx1],
    ['bearing span ' + mmLabel(d.bearingSpan), -bx, bx], ['shaft ' + mmLabel(d.L_shaft), -d.L_shaft / 2, d.L_shaft / 2]].map(([lab, a, b], i) => {
    const yy = Y(-rTop) + A.rowTop_px + i * AX_DIM_ROW, y0 = Y(-Rsh) + A.extFromAxis_px, y1 = yy + A.extPast_px;   // px
    return { lab, xa: X(a), xb: X(b), yy, ext: [[[X(a), y0], [X(a), y1]], [[X(b), y0], [X(b), y1]]] };
  });
  const dimSegs = rows.flatMap(r => r.ext.concat([[[r.xa, r.yy], [r.xb, r.yy]]]));   // the lines a leader must not cross (DSM-029)
  // leader labels: top to bottom, rearranged so no leader crosses another leader, a dimension or extension line, or passes
  // over another part's anchor dot (VIS-DSM-044, DSM-029, VIS-DSM-048)
  const step = Math.min(AX_LABEL_STEP_MAX, (CY - A.labelAboveAxis_px - A.labelTop_px) / (Object.keys(anchors).length - 1));
  const lx = AX_LABEL_X - A.extGap_px, rowY = i => A.labelTop_px + i * step;
  const alts = {                                                    // other points on the same part, tried when the usual one is crowded (VIS-DSM-048)
    'Armature core (laminated)': A.coreAlt_frac.map(f => [X(L2 * f), Y(Rcb + (Rs - Rcb) / 2)]),
    'End winding (schematic)': A.ewAlt_frac.map(([fx_, fy]) => [X(L2 + ow * fx_), Y(Ra - d.d_s * fy)]),
    'Brush (drawn dashed)': A.brushAlt_frac.map(f => [X((cx0 + cx1) / 2), Y(Rc + (brushTop - Rc) * f)]),
    'Commutator bars': A.commAlt_frac.map(f => [X(cx0 + d.L_comm * f), Y(Rcbore + (Rc - Rcbore) / 2)])
  };
  const order = orderLabels(Object.keys(anchors).map(n => ({ name: n, at: anchors[n], alts: alts[n] })), i => [lx, rowY(i)], { segs: dimSegs, dotR_px: AX_DOT_CLEAR_PX });
  order.forEach(({ name: n, at }, i) => {
    const [ax, ay] = at, ly = rowY(i);
    ctx.strokeStyle = C.leader; ctx.lineWidth = ISO_LABEL.lw_px; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.beginPath(); ctx.arc(ax, ay, ISO_LABEL.dot_px, 0, TWO_PI); ctx.fillStyle = C.ink; ctx.fill();
    const bars = n === 'Commutator bars', wall = commWall(d);                          // m, radial bar depth above the hub bore
    const thinBars = bars && wall * s < MIN_DRAWN_PX;                                   // VIS-DSM-039: the bar ring is below drawing resolution
    const shallow = bars && commWallShallow(d);                                         // VIS-DSM-041: amber whenever its own check is amber
    const label = n === 'Air gap' ? 'Air gap g = ' + mmLabel(d.g, 1) : thinBars ? 'Bars ' + mmLabel(wall, 2) + ' deep, under ' + MIN_DRAWN_PX + ' px'
      : shallow ? 'Bars ' + mmLabel(wall, 1) + ' deep (amber)' : n;
    text(ctx, label, AX_LABEL_X, ly, FONT_PX, 'left', thinBars || shallow ? C.warnInk : C.ink);
  });
  // dimensions: lines first, all labels last (on a white backing) so no line runs through a label
  const notes = [];
  // diameters: frame outside diameter near the shaft end and armature D left of the end winding. The commutator diameter is
  // given in its length row below: a vertical dimension beside it would stand across the leaders to the labels (VIS-DSM-044).
  const xDo = AX_LEFT + A.doX_px, xD = X(-L2 - ow) - A.dIn_m * s;
  extLine(ctx, X(-Lf2), Y(Ro), xDo - A.extGap_px, Y(Ro)); extLine(ctx, X(-Lf2), Y(-Ro), xDo - A.extGap_px, Y(-Ro));
  dimLine(ctx, xDo, Y(Ro), xDo, Y(-Ro));
  notes.push([['frame Ø ' + mmLabel(gm.D_o)], xDo - A.textGap_px, Y(Ro) - A.sideText_px, 'left']);
  extLine(ctx, X(-L2 - ow), Y(Ra), xD - A.extGap_px, Y(Ra)); extLine(ctx, X(-L2 - ow), Y(-Ra), xD - A.extGap_px, Y(-Ra));
  dimLine(ctx, xD, Y(Ra), xD, Y(-Ra));
  notes.push([['armature Ø D', mmLabel(d.D)], Math.min(xD, X(-L2 - df)) - A.extGap_px, Y(Ra) - A.dText_px, 'right']);
  // lengths: the rows laid out above
  rows.forEach(r => {
    r.ext.forEach(([[x0, y0], [x1, y1]]) => extLine(ctx, x0, y0, x1, y1));
    dimLine(ctx, r.xa, r.yy, r.xb, r.yy);
    notes.push([[r.lab], (r.xa + r.xb) / 2, r.yy - A.rowLabelUp_px, 'center']);
  });
  notes.forEach(([lines, x, y, align]) => dimText(ctx, lines, x, y, align));
  scaleBar(ctx, AX_LABEL_X, H - A.scaleBarUp_px, s, 'To scale, both axes:');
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

/** The shaft and housing values for the design on screen, computed once per design and load. */
function mechOf(D) {
  if (!D.cache.mech) D.cache.mech = mechNow(D);
  return D.cache.mech;
}

/** Arrow from (x0,y0) to (x1,y1) with a head at the end. */
function arrow(ctx, x0, y0, x1, y1, color, lw) {
  ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  arrowHead(ctx, x1, y1, Math.atan2(y1 - y0, x1 - x0), ARROW_PX, color);
}

/** Filled triangle standing for a bearing support, apex at (x, y), half-width w and height h (px). */
function support(ctx, x, y, w, h) {
  ctx.fillStyle = C.bearing; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - w, y + h); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
}

/** Shaft diagram: profile to scale with a scale bar, loads and reactions, bending moment, deflected shape (exaggerated, stated). */
function drawShaft(ctx, D, m) {
  const { d } = D, K = SHAFT_DRAW, lay = layoutOf(d), bx = d.bearingSpan / 2, Ls = d.L_shaft, bw = lay.bearingWidth_m / 2, ow = lay.endWindingOverhang_m;
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, SH_W, SH_H);
  const left = K.side_px, right = SH_W - K.side_px, y1 = K.axisY_px;
  const s = Math.min((right - left) / Ls, K.halfH_px / (d.D / 2));     // px per metre, same on both axes in the profile
  const X = z => (left + right) / 2 + z * s, Y = r => y1 - r * s;       // z: 0 at mid-span, + toward the commutator end
  const Xu = u => X(bx - u);                                            // beam coordinate u from bearing A (commutator end)
  const title = (t, y) => text(ctx, t, K.titleX_px, y, TITLE_FONT_PX, 'left', C.ink, true);
  title('Shaft and what it carries, to scale', K.titleY_px);
  scaleBar(ctx, K.scaleX_px, K.titleY_px, s, 'Scale:');
  // core, end windings and commutator in outline; shaft hatched; bearings; fan and pulley dashed (not in the data)
  ctx.save(); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash(K.dash_px);
  ctx.strokeRect(X(-d.L / 2), Y(d.D / 2), d.L * s, d.D * s);
  const cx0 = d.L / 2 + ow + lay.commGap_m; ctx.strokeRect(X(cx0), Y(d.D_comm / 2), d.L_comm * s, d.D_comm * s);
  const fz = -(d.L / 2 + ow + FAN_DRAW.gap_m), fr = FAN_DRAW.r_frac * d.D; ctx.strokeRect(X(fz - FAN_DRAW.w_m), Y(fr), FAN_DRAW.w_m * s, 2 * fr * s);
  const pz = -bx - m.a; ctx.strokeRect(X(pz - PULLEY_DRAW.w_m / 2), Y(PULLEY_DRAW.d_m / 2), PULLEY_DRAW.w_m * s, PULLEY_DRAW.d_m * s);
  ctx.restore();
  hatchRect(ctx, X(-bx + bw), Y(d.d_shaft / 2), X(bx - bw), Y(-d.d_shaft / 2), C.shaft, 1);
  hatchRect(ctx, X(-Ls / 2), Y(d.d_b / 2), X(-bx + bw), Y(-d.d_b / 2), C.shaft, 1);
  hatchRect(ctx, X(bx - bw), Y(d.d_b / 2), X(Ls / 2), Y(-d.d_b / 2), C.shaft, 1);
  const RbO = d.d_b / 2 * ASSUMED.bearingOD_factor;
  for (const z of [-bx, bx]) for (const k of [1, -1]) hatchRect(ctx, X(z - bw), Y(k * d.d_b / 2), X(z + bw), Y(k * RbO), C.bearing, -1);
  text(ctx, 'armature core', X(0), Y(d.D / 2) - K.aboveText_px, FONT_PX, 'center', C.muted);
  text(ctx, 'commutator', X(cx0 + d.L_comm / 2), Y(d.D_comm / 2) - K.aboveText_px, FONT_PX, 'center', C.muted);
  text(ctx, 'fan', X(fz - FAN_DRAW.w_m / 2), Y(fr) - K.aboveText_px, FONT_PX, 'center', C.muted);
  text(ctx, 'pulley', X(pz), Y(PULLEY_DRAW.d_m / 2) - K.aboveText_px, FONT_PX, 'center', C.muted);
  // bearing names on a white backing: the dashed outlines of the core and commutator pass behind them
  boxText(ctx, ['B: drive-end bearing'], X(-bx), Y(-RbO) + K.bearingText_px, 'center', C.ink);
  boxText(ctx, ['A: commutator-end bearing'], X(bx), Y(-RbO) + K.bearingText_px, 'center', C.ink);
  // loads band
  const yb = K.loadsY_px;
  title('Loads on the shaft (N)', yb - K.loadsTitle_px);
  ctx.strokeStyle = C.ink; ctx.lineWidth = K.beamLw_px; ctx.beginPath(); ctx.moveTo(Xu(0), yb); ctx.lineTo(Xu(m.l + m.a), yb); ctx.stroke();
  for (const u of [0, m.l]) support(ctx, Xu(u), yb + K.supportGap_px, K.supportW_px, K.supportH_px - K.supportGap_px);
  arrow(ctx, Xu(m.l / 2), yb - K.loadTop_px, Xu(m.l / 2), yb - K.loadEnd_px, C.outC);
  text(ctx, 'rotor weight W = ' + fx(m.W, 0) + ' N', Xu(m.l / 2) + K.textGap_px, yb - K.loadText_px, FONT_PX, 'left', C.outC);
  arrow(ctx, Xu(m.l + m.a), yb - K.loadTop_px, Xu(m.l + m.a), yb - K.loadEnd_px, C.outC);
  text(ctx, 'belt pull ' + fx(m.F, 0) + ' N', Xu(m.l + m.a) + K.textGap_px, yb - K.loadText_px, FONT_PX, 'left', C.outC);
  for (const [u, R, nm] of [[0, m.R_A, 'R A'], [m.l, m.R_B, 'R B']]) {
    const up = R >= 0; arrow(ctx, Xu(u), up ? yb + K.reactFar_px : yb + K.reactNear_px, Xu(u), up ? yb + K.reactNear_px : yb + K.reactFar_px, C.inC);
    text(ctx, nm + ' = ' + fx(R, 0) + ' N' + (up ? ' (up)' : ' (down)'), Xu(u) + (u === 0 ? -K.reactGap_px : K.reactGap_px), yb + K.reactText_px, FONT_PX, u === 0 ? 'right' : 'left', C.inC);
  }
  // bending-moment band
  const ym = K.momentY_px, mMax = Math.max(Math.abs(m.M_design), ...m.M.map(Math.abs)), ks = K.momentH_px / mMax;
  title('Bending moment M (N·m), sagging drawn up', ym - K.momentTitle_px);
  ctx.strokeStyle = C.muted; ctx.lineWidth = K.lw_px; ctx.beginPath(); ctx.moveTo(Xu(0), ym); ctx.lineTo(Xu(m.l + m.a), ym); ctx.stroke();
  ctx.fillStyle = C.momentFill; ctx.strokeStyle = C.torque; ctx.lineWidth = K.curveLw_px; ctx.beginPath(); ctx.moveTo(Xu(0), ym);
  m.u.forEach((u, i) => ctx.lineTo(Xu(u), ym - m.M[i] * ks)); ctx.lineTo(Xu(m.l + m.a), ym); ctx.closePath(); ctx.fill(); ctx.stroke();
  const xDesign = Xu(m.l * K.designFrom_frac);
  ctx.save(); ctx.setLineDash(K.designDash_px); ctx.strokeStyle = C.outC; ctx.lineWidth = K.designLw_px; ctx.beginPath(); ctx.moveTo(xDesign, ym + m.M_design * ks); ctx.lineTo(Xu(m.l + m.a), ym + m.M_design * ks); ctx.stroke(); ctx.restore();
  text(ctx, 'the tool\u2019s shaft-size moment 1.5 × belt pull × overhang = ' + fx(m.M_design, 1) + ' N·m', xDesign + K.momentGap_px, ym + m.M_design * ks + K.designText_px, FONT_PX, 'left', C.outC);
  text(ctx, 'M = ' + fx(m.M_B, 1) + ' N·m at B', Xu(m.l) - K.textGap_px, ym - m.M_B * ks + K.momentUp_px, FONT_PX, 'right', C.torque);
  text(ctx, 'M = ' + fx(m.M_mid, 1) + ' N·m at mid-span', Xu(m.l / 2), ym - Math.max(0, m.M_mid) * ks - K.momentAbove_px, FONT_PX, 'center', C.torque);
  // deflected-shape band (exaggerated, stated)
  const yd = K.deflY_px, yAbs = Math.max(...m.y.map(Math.abs)), kd = DEFL_DRAW_PX / yAbs;
  title('Deflected shape, drawn ' + fx(kd / s, 0) + ' times larger than real', yd - K.deflTitle_px);
  ctx.strokeStyle = C.muted; ctx.lineWidth = K.lw_px; ctx.beginPath(); ctx.moveTo(Xu(0), yd); ctx.lineTo(Xu(m.l + m.a), yd); ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.lineWidth = K.deflLw_px; ctx.beginPath(); m.u.forEach((u, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, Xu(u), yd - m.y[i] * kd)); ctx.stroke();
  for (const u of [0, m.l]) support(ctx, Xu(u), yd + K.supportGap_px, K.deflSupportW_px, K.deflSupportH_px - K.supportGap_px);
  const mid = Math.round(m.u.length / (1 + m.a / m.l) / 2), yEnd = m.y[m.y.length - 1];
  text(ctx, 'at the core: ' + fx(Math.abs(m.yMid) * UM, 1) + ' µm ' + (m.yMid >= 0 ? 'up' : 'down') + ' (limit ' + fx(m.sv.deltaLimit * UM, 0) + ' µm = 10 % of the gap, starting value)', Xu(m.u[mid]), yd + K.deflText_px, FONT_PX, 'center', C.accent);
  text(ctx, 'at the pulley: ' + fx(Math.abs(yEnd) * UM, 1) + ' µm ' + (yEnd >= 0 ? 'up' : 'down'), Xu(m.l + m.a), yd - yEnd * kd + (yEnd < 0 ? K.endBelow_px : -K.endAbove_px), FONT_PX, 'center', C.accent);
}

/** Critical-speed line: rated, overspeed and required speeds against the first critical speed. */
function drawCrit(ctx, D, m) {
  const K = CRIT_DRAW;
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, CRIT_W, CRIT_H);
  const n = D.op.n, over = OVERSPEED_FACTOR * n, req = m.sv.nCritRequired, nc = m.sv.nCrit;
  const top = Math.max(nc, req) * K.headroom, x0 = K.side_px, x1 = CRIT_W - K.side_px, yA = K.axisY_px, X = v => x0 + v / top * (x1 - x0);
  const ok = nc >= req;
  ctx.fillStyle = ok ? C.okBand : C.failBand; ctx.fillRect(X(Math.min(req, nc)), yA - K.band_px, Math.abs(X(nc) - X(req)), 2 * K.band_px);
  ctx.strokeStyle = C.ink; ctx.lineWidth = K.lw_px; ctx.beginPath(); ctx.moveTo(x0, yA); ctx.lineTo(x1, yA); ctx.stroke();
  /** One marked speed: tick on the line, label on its own row (rows above and below keep labels apart). */
  const tick = (v, lab, col, row, bold) => {
    const yl = row < 0 ? yA - K.rowAbove_px + (row + 1) * K.rowStep_px : yA + K.rowBelow_px + (row - 1) * K.rowStep_px;
    ctx.strokeStyle = col; ctx.lineWidth = bold ? K.boldLw_px : K.lw_px; ctx.beginPath();
    ctx.moveTo(X(v), Math.min(yA - K.band_px, yl + K.tickUp_px)); ctx.lineTo(X(v), Math.max(yA + K.band_px, yl - K.tickDown_px)); ctx.stroke();
    const right = X(v) > x1 - K.rightZone_px; text(ctx, lab, X(v) + (right ? -K.textGap_px : K.textGap_px), yl, FONT_PX, right ? 'right' : 'left', col, bold);
  };
  tick(n, 'running ' + fx(n, 0), C.ink, K.rows.running); tick(over, 'overspeed test ' + fx(over, 0), C.muted, K.rows.overspeed);
  tick(req, 'required for the critical speed ' + fx(req, 0), C.outC, K.rows.required); tick(nc, 'critical ' + fx(nc, 0), ok ? C.ok : C.outC, K.rows.critical, true);
  text(ctx, 'speed, rpm (0 at the left)', x0, CRIT_H - K.titleUp_px, FONT_PX, 'left', C.muted);
}

/** Bearing close-up: half-section of a deep-groove ball bearing on the journal (bore from the design; other sizes assumed). */
function drawBearing(ctx, D) {
  const { d } = D, K = BRG_DRAW; ctx.fillStyle = C.white; ctx.fillRect(0, 0, BRG_W, BRG_H);
  const Rb = d.d_b / 2, Ro = Rb * ASSUMED.bearingOD_factor, w = layoutOf(d).bearingWidth_m, t = (Ro - Rb) * K.ringFrac, rb = (Ro - Rb) * K.ballFrac;
  const s = K.outer_px / Ro, cx = K.axisX_px, ya = BRG_H - K.axisUp_px, X = z => cx + z * s, Y = r => ya - r * s;
  hatchRect(ctx, X(-w), Y(Rb), X(w), Y(0), C.shaft, 1);
  for (const [r0, r1] of [[Rb, Rb + t], [Ro - t, Ro]]) hatchRect(ctx, X(-w / 2), Y(r0), X(w / 2), Y(r1), C.bearing, -1);
  ctx.fillStyle = C.ball; ctx.strokeStyle = C.ink; ctx.lineWidth = K.ballLw_px; ctx.beginPath(); ctx.arc(X(0), Y((Rb + Ro) / 2), rb * s, 0, TWO_PI); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.setLineDash(AXIAL_DRAW.centreDash_px); ctx.strokeStyle = C.muted; ctx.lineWidth = K.lw_px; ctx.beginPath(); ctx.moveTo(K.linePad_px, ya); ctx.lineTo(BRG_W - K.linePad_px, ya); ctx.stroke(); ctx.restore();
  const bore = d.d_b * MM, B = BEARING_CODE;
  const code = bore >= B.minBore_mm ? B.series + String(Math.round(bore / B.borePerCode_mm)).padStart(B.digits, '0') : B.series + 'xx';
  text(ctx, 'Deep-groove ball bearing, size ' + code, BRG_W / 2, K.titleY_px, FONT_PX, 'center', C.ink, true);
  text(ctx, 'bore ' + fx(bore, 0) + ' mm', X(w) + K.textGap_px, Y(Rb) + K.textDown_px, FONT_PX, 'left', C.ink);
  text(ctx, '(design)', X(w) + K.textGap_px, Y(Rb) + K.row2_px, FONT_PX, 'left', C.ink);
  text(ctx, 'outside Ø ' + fx(2 * Ro * MM, 0) + ' mm', X(w / 2) + K.textGap_px, Y(Ro) + K.textDown_px, FONT_PX, 'left', C.muted);
  text(ctx, '(assumed)', X(w / 2) + K.textGap_px, Y(Ro) + K.row2_px, FONT_PX, 'left', C.muted);
  text(ctx, 'width ' + fx(w * MM, 0) + ' mm (assumed)', cx, Y(Ro) - K.widthUp_px, FONT_PX, 'center', C.muted);
  text(ctx, 'shaft axis', BRG_W - K.axisTextIn_px, ya + K.axisText_px, FONT_PX, 'right', C.muted);
}

/** Fan loss against speed (fan law, n³), with this design's running point; the fan is locked (ruling 17 Dec 2026). */
function drawFan(ctx, D) {
  const { d, op } = D, K = FAN_CHART; ctx.fillStyle = C.white; ctx.fillRect(0, 0, FAN_W, FAN_H);
  const nTop = FAN_CHART_HEADROOM * Math.max(FAN_CHART_SPEED_FACTOR * d.n_rated_rpm, op.n), pTop = fanLoss(d, nTop) * K.headroom;
  const x0 = K.left_px, x1 = FAN_W - K.right_px, y0 = FAN_H - K.bottom_px, y1 = K.top_px;
  const X = n => x0 + n / nTop * (x1 - x0), Y = p => y0 - p / pTop * (y0 - y1);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
  ctx.strokeStyle = C.accent; ctx.lineWidth = K.lw_px; ctx.beginPath();
  for (let i = 0; i <= K.steps; i++) { const n = nTop * i / K.steps; (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(n), Y(fanLoss(d, n))); } ctx.stroke();
  ctx.fillStyle = C.outC; ctx.beginPath(); ctx.arc(X(op.n), Y(op.losses.P_fan), K.dot_px, 0, TWO_PI); ctx.fill();
  text(ctx, fx(op.losses.P_fan, 1) + ' W at ' + fx(op.n, 0) + ' rpm (this design)', X(op.n) - K.dotText_px, Y(op.losses.P_fan) - K.dotText_px, FONT_PX, 'right', C.outC);
  for (const n of ticks(0, nTop, FAN_CHART_TICKS)) if (n <= nTop) text(ctx, fx(n, 0), X(n), y0 + K.tickText_px, FONT_PX, 'center', C.muted);
  text(ctx, 'speed n, rpm', x1, y0 + K.titleText_px, FONT_PX, 'right', C.muted);
  for (const p of ticks(0, pTop, FAN_CHART_TICKS)) if (p <= pTop) text(ctx, String(p), x0 - K.yTickGap_px, Y(p) + K.yTickDown_px, FONT_PX, 'right', C.muted);
  text(ctx, 'fan loss, W', x0 + K.yTitleIn_px, y1, FONT_PX, 'left', C.muted);
}

/** End view from the drive end: frame on its feet, poles bolted through the frame, end-shield bolts and drip-proof openings (schematic where not in the data). */
function drawEnd(ctx, D, m) {
  const { d, gm } = D, K = END_DRAW; ctx.fillStyle = C.white; ctx.fillRect(0, 0, END_W, END_H);
  const Ro = gm.D_o / 2, Rfi = Ro - d.t_y, Ra = d.D / 2, r1 = Ra + d.g, r2 = r1 + d.t_shoe;
  const fr = m.frame.frame || m.frame.largest, H = fr.height_m;
  const s = Math.min(K.maxR_px / Ro, (END_H - K.bottomRoom_px) / (Ro + H)), cx = K.cx_px, cy = K.top_px + Ro * s;   // px per m; frame centre
  const P = (r, a) => [cx + r * s * Math.cos(a), cy - r * s * Math.sin(a)];
  const base = cy + H * s;
  // feet and base (foot size and spacing not in the data: drawn schematic), in the frame's colour
  ctx.fillStyle = C.frame; ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
  for (const k of [-1, 1]) {
    const xf = cx + k * Ro * K.footAt_frac * s, yt = cy + Math.sqrt(Ro * Ro - (Ro * K.footAt_frac) ** 2) * s - K.footUp_px;
    ctx.beginPath(); ctx.rect(Math.min(xf, xf + k * K.footW_m * s), yt, K.footW_m * s, Math.max(K.footMin_px, base - yt)); ctx.fill(); ctx.stroke();
  }
  const bx0 = cx - Ro * s - K.baseOver_px, bx1 = cx + Ro * s + K.baseOver_px;
  ctx.strokeStyle = C.ink; ctx.lineWidth = K.baseLw_px; ctx.beginPath(); ctx.moveTo(bx0, base); ctx.lineTo(bx1, base); ctx.stroke();
  ctx.lineWidth = K.hatchLw_px; for (let x = bx0; x < bx1; x += K.hatchStep_px) { ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x - K.hatch_px, base + K.hatch_px); ctx.stroke(); }
  // frame ring
  ctx.fillStyle = C.frame; ctx.beginPath(); ctx.arc(cx, cy, Ro * s, 0, TWO_PI); ctx.arc(cx, cy, Rfi * s, 0, TWO_PI, true); ctx.fill('evenodd'); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke();
  // armature, shaft
  ctx.fillStyle = C.core; ctx.beginPath(); ctx.arc(cx, cy, Ra * s, 0, TWO_PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.shaft; ctx.beginPath(); ctx.arc(cx, cy, d.d_shaft / 2 * s, 0, TWO_PI); ctx.fill();
  // poles with their field coils and bolts (one bolt seen per pole; the others lie behind it along the axis)
  const bd = BOLT_DIA_M[D.ch.boltSize];
  for (let k = 0; k < d.P; k++) {
    const a = Math.PI / 2 + k * TWO_PI / d.P, ca = Math.cos(a), sa = Math.sin(a), tx = -sa, ty = -ca;
    /** Path of a block from radius rA to rB, half-width half, on this pole's axis. */
    const block = (rA, rB, half) => {
      const pts = [[rA, -half], [rB, -half], [rB, half], [rA, half]].map(([r, h]) => [cx + r * s * ca + h * s * tx, cy - r * s * sa + h * s * ty]);
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, p[0], p[1])); ctx.closePath();
    };
    ctx.fillStyle = C.pole; block(r2, Rfi, d.w_p / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.pole; block(r1, r2, d.w_p / 2 + d.t_shoe); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.copper; block(r2, r2 + d.h_f, d.w_p / 2 + D.fc.d_f); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.pole; block(r2, Rfi, d.w_p / 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; block(Rfi - K.boltSink_frac * (Rfi - r2), Ro + K.boltOut_m, bd / 2); ctx.fill();
  }
  // end-shield bolts and drip-proof openings (schematic: number, size and shape not in the data)
  ctx.fillStyle = C.white; ctx.strokeStyle = C.ink;
  for (let k = 0; k < K.shieldBolts; k++) { const [x, y] = P((Ro + Rfi) / 2, K.shieldBoltAt_rad + k * TWO_PI / K.shieldBolts); ctx.beginPath(); ctx.arc(x, y, K.shieldBolt_px, 0, TWO_PI); ctx.fill(); ctx.stroke(); }
  for (const a of [-Math.PI / 2 - K.ventAt_rad, -Math.PI / 2 + K.ventAt_rad]) arrow(ctx, ...P(Ro + K.ventFrom_m, a), ...P(Ro + K.ventTo_m, a), C.accent, K.ventLw_px);
  // magnetic pull on the top pole
  arrow(ctx, cx + K.pullX_m * s, cy - (Rfi - K.pullFrom_m) * s, cx + K.pullX_m * s, cy - (r1 + K.pullTo_m) * s, C.outC, K.pullLw_px);
  // labels (right column, leaders)
  const lx = K.labelX_px;
  const lab = [['Frame, ' + fx(d.t_y * MM, 0) + ' mm thick', P((Ro + Rfi) / 2, K.frameAt_rad)],
    ['Pole bolt: ' + D.ch.boltsPerPole + ' × ' + D.ch.boltSize + ' per pole', P(Ro - K.boltIn_m, Math.PI / 2)],
    ['Magnetic pull ' + fx(m.pull, 0) + ' N per pole', [cx + K.pullX_m * s, cy - (r2 + (Rfi - r2) * K.pullAt_frac) * s]],
    ['End-shield bolt (not in the data)', P((Ro + Rfi) / 2, K.shieldBoltAt_rad)],
    ['Air in at the lower sides (drip-proof, locked)', P(Ro + K.ventLabel_m, -Math.PI / 2 + K.ventAt_rad)],
    ['Foot (not in the data)', [cx + Ro * K.footAt_frac * s + K.footLabel_m * s, base - K.footLabelUp_px]]];
  lab.sort((p, q) => p[1][1] - q[1][1]).forEach(([t, [ax, ay]], i) => {
    const ly = K.labelTop_px + i * K.labelStep_px;
    ctx.strokeStyle = C.leader; ctx.lineWidth = ISO_LABEL.lw_px; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lx - K.extGap_px, ly); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ax, ay, ISO_LABEL.dot_px, 0, TWO_PI); ctx.fill(); text(ctx, t, lx, ly + K.labelDown_px, FONT_PX, 'left', C.ink);
  });
  // shaft height and frame diameter (labels last, on a white backing)
  const xh = cx - Ro * s - K.heightDim_px; extLine(ctx, cx, cy, xh - K.extGap_px, cy); dimLine(ctx, xh, cy, xh, base);
  const yo = K.topDim_px; extLine(ctx, cx - Ro * s, cy, cx - Ro * s, yo - K.extGap_px); extLine(ctx, cx + Ro * s, cy, cx + Ro * s, yo - K.extGap_px); dimLine(ctx, cx - Ro * s, yo, cx + Ro * s, yo);
  dimText(ctx, ['shaft height', mmLabel(H, 0), 'frame ' + fr.name + (m.frame.frame ? '' : ' (largest listed)')], xh - K.textGap_px, (cy + base) / 2, 'right');
  dimText(ctx, ['frame Ø ' + mmLabel(gm.D_o, 0)], cx, yo, 'center');
  scaleBar(ctx, K.textGap_px, END_H - K.captionUp_px, s, 'Seen from the drive end, end shield removed. To scale:');
  if (!m.frame.frame) { text(ctx, 'No listed frame is tall enough:', lx, END_H - K.warnUp1_px, FONT_PX, 'left', C.outC); text(ctx, 'frame radius ' + mmLabel(Ro, 0) + ' > shaft height.', lx, END_H - K.warnUp2_px, FONT_PX, 'left', C.outC); }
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
  comm: { q: 'On the reference motor, go to decision 8 and try T_{c} = 6. Does the commutation voltage e_{r} rise or fall?',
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
  ['comm', 'Commutation', 'Why do brushes spark?', 'a coil\u2019s current must reverse in the short time the brush shorts it; the faster it must reverse, the bigger the commutation voltage e_{r} that causes sparking.'],
  ['iso', 'Parts (isometric)', 'How do the parts fit together?', 'the commutator at one end of the armature, the brushes riding on it, the field coils wrapped round the poles.'],
  ['shaft', 'Shaft and bearings', 'What does the shaft carry, and how much does it bend?', 'the largest bending moment is at the drive-end bearing, under the belt overhang.'],
  ['end', 'Housing and fasteners', 'What holds the poles in, and what size frame is it?', 'the magnetic pull on each pole, carried by its bolts.']
]);
const ANIMATED = new Set(['run', 'comm', 'iso']);  // sub-views that move while playing
const LEGEND_PARTS = Object.freeze({      // the parts each sub-view draws, for its colour key
  fit: ['frame', 'pole', 'copper', 'armature', 'gap', 'comm', 'bearing', 'shaft'], run: ['frame', 'pole', 'copper', 'armature', 'gap', 'shaft'],
  comm: ['comm', 'brush'], iso: ['frame', 'pole', 'copper', 'armature', 'comm', 'brush', 'bearing', 'shaft'], shaft: ['shaft', 'bearing'], end: ['frame', 'pole', 'copper', 'armature', 'shaft']
});
const LOAD_RANGE = [10, 150, 5];          // %, load slider for the views
const VIEW_ANGLE_RANGE = { az: [-80, 80], el: [0, 60] }; // degrees, isometric view sliders
const MAX_FRAME_DT_S = 0.1;               // longest animation step taken from one frame, s
const CANVAS_CLASS = 'mvcanvas';          // wrapper round each canvas; scrolls sideways when the view is narrower than the canvas's least width
const SCROLL_CUE_TEXT = 'This drawing is wider than the panel: scroll it sideways (drag, swipe, or Tab to it and use the arrow keys) to see the rest and its labels \u2192';
const MIN_DRAWN_PX = 1;                    // px, a part thinner than this at the drawing's scale is said in words beside its label
const SCROLL_SLACK_PX = 1;                 // px, a drawing wider than its panel by more than this counts as cut off

const mv = {                               // view state kept across redraws of the page
  sub: 'fit', playing: false, slow: SLOW_DEFAULT, theta: 0, clock: 0, last: 0, raf: 0, load: PER_CENT,
  show: { currents: true, flux: true, brushes: true, torque: true }, view: { az: -35, el: 22, explode: 0 }, cut: true,
  which: 'after', instructor: false, cv: {}, D: null, started: false, isoKey: null, isoScene: null
};

/** Size a canvas for crisp drawing at the device pixel ratio; shown at most w px wide, never below the width that keeps its text at MIN_TEXT_CSS_PX, in proportion. */
function hiDpi(cv, w, h) {
  const r = window.devicePixelRatio || 1;
  cv.width = Math.round(w * r); cv.height = Math.round(h * r);
  cv.style.maxWidth = w + 'px'; cv.style.minWidth = Math.ceil(w * CANVAS_MIN_SCALE) + 'px'; cv.style.width = '100%'; cv.style.aspectRatio = w + ' / ' + h;
  const ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); return ctx;
}

/** A canvas element with a text alternative, registered under a key for redraws, inside a wrapper that scrolls sideways when needed. */
function canvas(key, w, h, label) {
  const cv = el('canvas', { role: 'img', 'aria-label': label });
  mv.cv[key] = { ctx: hiDpi(cv, w, h), el: cv };
  const cue = el('p', { class: 'scrollcue' }, SCROLL_CUE_TEXT);          // VIS-DSM-038: say when the drawing continues past the panel
  const wrap = el('div', { class: CANVAS_CLASS, role: 'region', 'aria-label': 'Drawing: ' + label }, cue, cv);
  wrap.style.flex = '1 1 ' + Math.ceil(w * CANVAS_MIN_SCALE) + 'px';   // in a row of canvases, wrap to the next line before shrinking below the least width
  /** Show the cue, and take keyboard focus for scrolling, only while the drawing is wider than its panel. */
  const sync = () => {
    const over = wrap.scrollWidth > wrap.clientWidth + SCROLL_SLACK_PX;
    cue.hidden = !over;
    if (over) wrap.setAttribute('tabindex', '0'); else wrap.removeAttribute('tabindex');
  };
  new ResizeObserver(sync).observe(wrap);
  return wrap;
}

/** The design the views draw: a tool result at the views' load, or with op null and a reason when it does not run there. */
function viewDesign(r) {
  const D = { d: r.d, gm: r.gm, w: r.w, fc: r.fc, op: null, ch: r.ch, err: '', cache: {} };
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
  /** Mark the chosen answer right or not and show the reason. */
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
  const stepBtn = el('button', { type: 'button', id: 'mvStep', onclick: () => { setPlay(false); if (mv.D) mv.theta += TWO_PI / mv.D.d.S / STEPS_PER_SLOT; mv.clock += STEP_CLOCK_S; drawNow(); } }, 'Step ¼ slot');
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

/** One animation frame: advance the rotor and the close-up clock, redraw the open moving view; stops when no moving view is open. */
function loop(t) {
  mv.raf = 0;
  const open = Object.values(mv.cv).some(c => c.el.isConnected);
  if (!mv.playing || !open || !ANIMATED.has(mv.sub) || !mv.D || !mv.D.op) return;
  const dt = mv.last ? Math.min(MAX_FRAME_DT_S, (t - mv.last) / MS_PER_S) : 0;
  mv.clock += dt; mv.theta += mv.D.op.n * TWO_PI / SECONDS_PER_MINUTE / mv.slow * dt; mv.last = t;
  drawNow();
  mv.raf = requestAnimationFrame(loop);
}

/** Stop the animation (when the tab is left). */
function stop() { mv.playing = false; if (mv.raf) cancelAnimationFrame(mv.raf); mv.raf = 0; }

/** The isometric scene for the design and view on screen, rebuilt only when the design, the load, a view slider or the cutaway changes. */
function isoSceneNow(D) {
  const k = mv.isoKey, v = mv.view;
  if (!k || k.D !== D || k.az !== v.az || k.el !== v.el || k.explode !== v.explode || k.cut !== mv.cut) {
    mv.isoKey = { D, az: v.az, el: v.el, explode: v.explode, cut: mv.cut };
    mv.isoScene = isoScene(D, v, mv.cut, mv.theta);
  }
  return mv.isoScene;
}

/** Redraw the canvases of the open sub-view once. */
function drawNow() {
  const D = mv.D, c = mv.cv;
  if (!D) return;
  const show = D.op ? mv.show : Object.assign({}, mv.show, { currents: false, torque: false });
  if (c.sec && c.sec.el.isConnected) {
    const r = drawSection(c.sec.ctx, D, mv.theta, show);
    const live = document.getElementById('mvSecLive');
    if (live) live.textContent = 'Rotor angle ' + fx(((mv.theta / DEG) % DEG_PER_TURN + DEG_PER_TURN) % DEG_PER_TURN, 1) + '°. Slots with a coil being commutated now: ' + (D.op ? r.nComm : 0) +
      (D.op ? '. Display speed ' + fx(D.op.n / mv.slow, 1) + ' rpm (real ' + fx(D.op.n, 0) + ' rpm, ' + mv.slow + '× slower).' : '.');
  }
  if (c.gap && c.gap.el.isConnected && D.op) drawGap(c.gap.ctx, D);
  if (c.comm && c.comm.el.isConnected && D.op) drawComm(c.comm.ctx, D, mv.clock / COMM_SLOW);
  if (c.iso && c.iso.el.isConnected) drawIso(c.iso.ctx, D, isoSceneNow(D), mv.theta);
  if (c.ax && c.ax.el.isConnected) drawAxial(c.ax.ctx, D);
  if (c.sh && c.sh.el.isConnected && D.op) { const m = mechOf(D); drawShaft(c.sh.ctx, D, m); drawCrit(c.crit.ctx, D, m); drawBearing(c.brg.ctx, D); drawFan(c.fan.ctx, D); }
  if (c.end && c.end.el.isConnected && D.op) drawEnd(c.end.ctx, D, mechOf(D));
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
          el('p', null, 'The section plane contains the shaft axis and the axes of two opposite poles; cut material is hatched. The brushes short the coils whose sides lie in the neutral zone, midway between the poles. ' +
            'The brush is drawn dashed because the section plane does not cut it. Same scale on both axes; the scale bar gives it in mm. ' +
            'Not in the design data, drawn schematically: ' + assumedWords(d) + ' End shields not drawn.')), tryBox('fit')];
    }
    case 'run': {
      const boxes = [['currents', 'Conductor and field currents'], ['flux', 'Main flux paths'], ['brushes', 'Brush (commutation) axes'], ['torque', 'Direction of rotation and torque']]
        .map(([k, lab]) => el('label', { class: 'radio' }, el('input', { type: 'checkbox', checked: mv.show[k], onchange: e => { mv.show[k] = e.target.checked; drawNow(); } }), ' ' + lab));
      return [canvas('sec', SECTION_PX, SECTION_PX, 'Transverse section of this design, turning'), el('p', { id: 'mvSecLive', class: 'note', 'aria-live': 'off' }),
        el('fieldset', null, el('legend', null, 'Show'), boxes),
        el('p', { class: 'note' }, '● current out of the page (red ring, dot) · ✕ into the page (blue ring, cross) · ◌ coil being commutated (amber) · ↻ rotation and torque · — main flux, N pole → gap → teeth → core → S pole → frame'),
        more('More: how this view is drawn', el('p', null, mt('Under a N pole the armature currents come out of the page and under a S pole they go in, so every force F = B I L pushes the same way. Each symbol stands for the u coil sides side by side in that layer (u T_{c} conductors); they commutate one after another, drawn as one reversal (simplified). Flux paths are the main field only. Drawn to scale from the design; the commutator and brushes lie behind this section, so only the brush (commutation) axes are marked.'))),
        tryBox('run')];
    }
    case 'gap': return D.op ? [canvas('gap', GAP_W, GAP_H, 'Air-gap flux density round the machine'),
      el('p', { class: 'note' }, mt('Solid: with armature reaction at this load (the model the score uses: F = F_{gt} ∓ X across each pole face, B = Φ(F)/A_{gap}). Dashed: the same field without armature reaction. N and S above the chart mark the pole axes.')),
      D.op.mag.tipReversed ? el('p', { class: 'warnline' }, mt('At this load X = ' + fx(D.op.mag.X, 0) + ' A-t exceeds F_{gt} = ' + fx(D.op.mag.F_gt, 0) + ' A-t: the model predicts reversed flux at one pole tip. That is outside the linear armature-reaction model, so treat the speed and flux as rough.')) : null,
      more('More: the model behind the curve', el('p', null, 'Under each pole the flux crowds toward the tip where the conductors enter and thins where they leave (the field shifts against the rotation, as in any motor); saturation of the teeth limits the rise. Between the pole faces the model has no flux (fringing is not modelled), so the curve drops to zero there. Move the load slider to see the shift grow.')),
      tryBox('gap')] : [cant];
    case 'comm': {
      if (!D.op) return [cant];
      const cv = commOf(D);
      return [el('p', { class: 'keynum' }, mt('Commutation voltage e_{r} = ' + fx(D.op.e_r, DP.V) + ' V for this design at this load (light sparking up to ' + fx(LIMITS.e_r_max, 1) + ' V).')),
        canvas('comm', COMM_W, COMM_H, 'Commutator bars passing under one brush, and the current of the coil being commutated'), commKey(),
        more('More: the numbers and the model', el('p', null, mt('I_{c} = I_{A}/a = ' + fx(cv.I_c, 2) + ' A, T_{comm} = t_{brush}/v = ' + fx(cv.T_comm * MM, DP_MS) + ' ms, coil inductance L_{c} = ' + fx(cv.L_c * UM, 1) + ' µH, e_{r} = k · 2 I_{c} L_{c} / T_{comm} with k = ' +
          (d.windingType === 'wave' ? 'P/2 = ' + d.P / 2 + ' for a wave winding' : '1 for a lap winding') + '. Each arc is a coil between neighbouring bars, red before the brush (+I_{c}), blue after (−I_{c}), amber while the brush shorts it. Linear commutation is assumed, as in the e_{r} formula. Shown ' + COMM_SLOW + '× slower than real.'))),
        tryBox('comm')];
    }
    case 'iso': {
      /** One labelled view slider (key in mv.view; the value shown is the stored value × scale). */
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
          ', core D ' + mmIn(d.D, 0) + ' × L ' + mmIn(d.L, 0) + ', commutator ' + mmIn(d.D_comm, 0) + ' × ' + mmIn(d.L_comm, 0) + ', shaft ' + mmIn(d.d_shaft, 0) + ' × ' + mmIn(d.L_shaft, 0) + '.')),
        tryBox('iso')];
    }
    case 'shaft': {
      if (!D.op) return [cant];
      const m = mechOf(D);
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
        el('p', { class: 'note' }, 'Overview level (ruling 17 Dec 2026): these numbers are shown, not graded; the fit checks (shaft through the bore, bearing shoulder, bearings clear of the commutator) are gates. The fan is locked at the reference (ruling 17 Dec 2026).'), tryBox('shaft')];
    }
    case 'end': {
      if (!D.op) return [cant];
      const m = mechOf(D);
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

const SYMBOLS = Object.freeze([          // one symbols panel for every view (symbol, meaning, unit); meanings go through the math formatter
  ['P', 'number of poles', '–'], ['S', 'number of slots', '–'], ['C', 'number of coils (= commutator bars)', '–'], ['a', 'parallel paths through the armature', '–'],
  ['u', 'coil sides side by side in one layer of a slot', '–'], ['T_{c}', 'turns per coil', '–'], ['D', 'armature diameter', 'm'], ['L', 'armature core length', 'm'],
  ['g', 'air gap', 'm'], ['d_{s}', 'slot depth', 'm'], ['d_{f}', 'field coil depth', 'm'], ['N_{F}', 'field turns per pole', '–'], ['n', 'speed', 'rpm'],
  ['I_{A}', 'armature current', 'A'], ['Φ', 'flux per pole', 'Wb'], ['B', 'flux density', 'T'], ['F_{gt}', 'field MMF across gap and teeth', 'A-t'],
  ['X', 'armature-reaction MMF at a pole tip', 'A-t'], ['e_{r}', 'commutation voltage (also called the reactance voltage) of the coil being commutated', 'V'], ['I_{c}', 'current in one coil, I_{A}/a', 'A'],
  ['L_{c}', 'inductance of one coil', 'H'], ['T_{comm}', 'time a brush shorts one coil', 's'], ['M', 'bending moment in the shaft', 'N·m']
]);

/** The symbols panel, folded. */
function symbolsPanel() {
  return more('Symbols used in these views', el('dl', { class: 'kv' }, SYMBOLS.map(([s, m, u]) => [el('dt', null, mt(s)), el('dd', null, mt(m + (u === '–' ? '' : ', ' + u)))])));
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
  const [svId, , svQuestion, svLook] = SUBVIEWS.find(s => s[0] === mv.sub) || SUBVIEWS[0];
  const nav = el('div', { class: 'subtabs', role: 'group', 'aria-label': 'Machine views' },
    SUBVIEWS.map(([id, label]) => el('button', { type: 'button', 'aria-pressed': String(id === mv.sub), onclick: () => { mv.sub = id; renderView(); } }, label)));
  const which = before ? el('div', { class: 'mvbar' }, el('span', null, 'Draw: '),
    ['after', 'before'].map(w => el('button', { type: 'button', 'aria-pressed': String(mv.which === w), onclick: () => { mv.which = w; renderView(); } }, w === 'after' ? 'Your change (after)' : 'Before the change'))) : null;
  const instr = el('button', { type: 'button', 'aria-pressed': String(mv.instructor), onclick: () => { mv.instructor = !mv.instructor; renderView(); } },
    mv.instructor ? 'Close all details' : 'Open all details (instructor view)');
  const who = (r === after && before ? 'Your change' : r === before ? 'Before the change' : 'Your design') + ' at ' + mv.load + ' % of rated load' +
    (mv.D.op ? ': n = ' + fx(mv.D.op.n, 0) + ' rpm, I_{A} = ' + fx(mv.D.op.I_A, 2) + ' A, Φ = ' + fx(mv.D.op.phi * PHI_TO_MWB, DP_SHOWN.flux_mWb) + ' mWb, torque ' + fx(mv.D.op.torque, 2) + ' N·m. ' : '. ') +
    'P = ' + mv.D.d.P + ' poles, S = ' + mv.D.d.S + ' slots, C = ' + mv.D.w.C + ' coils, a = ' + mv.D.w.a + ' paths.';
  const parts = [nav, which, el('h3', { class: 'mvq' }, svQuestion), el('p', { class: 'lookfor' }, el('b', null, 'Look for: '), mt(svLook)), mt(who),
    svId === 'fit' ? null : controlsRow(ANIMATED.has(svId) && !!mv.D.op),
    mv.D.op ? null : el('p', { class: 'warnline' }, mv.D.err), LEGEND_PARTS[svId] ? partLegend(LEGEND_PARTS[svId]) : null, subBody(svId, mv.D, svId === 'fit' && fitFn ? fitFn(r) : null), symbolsPanel(), el('p', null, instr)];
  requestAnimationFrame(() => { drawNow(); if (mv.playing && ANIMATED.has(mv.sub) && mv.D.op) setPlay(true); });
  return el('div', { class: 'mviews' }, parts);
}

/** One of the tool's drawings, drawn once for result r at load % of rated load, as a plain canvas: 'gap' (the field under load)
 *  or 'ax' (fit and size, side view). Null when it needs an operating point the design does not have (v0.9.0 step screen). */
function still(id, r, load) {
  const keep = mv.load; mv.load = load; const D = viewDesign(r); mv.load = keep;
  const size = { gap: [GAP_W, GAP_H, 'Air-gap flux density round the machine'], ax: [AX_W, AX_H, 'Longitudinal section of this design, to scale'] }[id];
  if (!size || (id === 'gap' && !D.op)) return null;
  const cv = el('canvas', { role: 'img', 'aria-label': size[2] }), ctx = hiDpi(cv, size[0], size[1]);
  cv.style.minWidth = '0';
  if (id === 'gap') drawGap(ctx, D); else drawAxial(ctx, D);
  return cv;
}

/** Open the machine views at one sub-view (the "See it" links of the decisions). */
function show(sub) { mv.sub = sub; mv.which = 'after'; }

return { mount, stop, show, still, MIN_DRAWN_PX, ASSUMED };   // MIN_DRAWN_PX shared with the decision drawings (one threshold, CQ-DSM-015); ASSUMED with the 3D motor (motorSizes)
// ── END MOUNT ────────────────────────────────────────────────────────────────────────────────────
})();
