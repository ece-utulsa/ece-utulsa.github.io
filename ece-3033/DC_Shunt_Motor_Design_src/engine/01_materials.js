/* DC Shunt Motor Design Simulation — calculation engine v0.1.0 (Phase 1)
 * Owner: Douglas Jussaume, University of Tulsa ECE. Author: Claude Code.
 * Source of every equation and value: "DC Shunt Motor Design Simulation: Design Reference
 * and Build Brief" (.md, 16 Dec 2026), cited below as [Brief §section].
 *
 * TOC (this file): MATERIAL DATA — physical constants, B–H curves, copper, densities, core-loss law.
 * Units: SI throughout (m, m², T, Wb, A/m, A, V, W, kg, °C). Speeds in rpm where named *_rpm.
 */

/* ═══ CONSTANTS ═══ */
const MU0 = 4e-7 * Math.PI;                 // permeability of free space, H/m

const RHO_CU_20C = 1.724e-8;                // copper resistivity at 20 °C, Ω·m [Brief §Winding and induced voltage]
const CU_TEMP_CONST_C = 234.5;              // copper inferred-zero constant, °C: ρ(T) = ρ20 (234.5 + T)/254.5
const CU_TEMP_REF_C = 20;                   // reference temperature for RHO_CU_20C, °C
const T_RATED_WINDING_C = 75;               // winding temperature for the rated calculation, °C
const T_COLD_WINDING_C = 25;                // "at 25 °C" resistance in Stage 1 [Brief §Test program]

const DENSITY_LAMINATION = 7650;            // kg/m³ [Brief §Weight, inertia and cost]
const DENSITY_FRAME_SHAFT = 7850;           // kg/m³, frame and shaft [same]
const DENSITY_COPPER = 8933;                // kg/m³ [same; Conductors table]

const CORE_LOSS_M19_1T_60HZ = 1.36;         // W/kg, M-19 at 1.0 T and 60 Hz [Brief §Losses]
const CORE_LOSS_BUILD_FACTOR = 2.0;         // build factor (starting value) [Brief §Losses]
const CORE_LOSS_REF_FREQ_HZ = 60;           // reference frequency of the loss law, Hz
const CORE_LOSS_FREQ_EXPONENT = 1.5;        // (f/60)^1.5 [Brief §Losses]

/* Conductor bare areas stated in the brief; other gauges from the AWG definition
 * d = 0.127 mm × 92^((36 − n)/39) (Doug's ruling, 16 Dec 2026), which reproduces both stated areas. */
const AWG_AREA_M2 = {
  14: 2.08e-6,                              // "AWG 14 copper (2.08 mm²)" [Brief §Reference motor, Inputs]
  25: 0.1624e-6                             // "AWG 25 (0.1624 mm²)" [same]
};
const AWG_D36_M = 0.127e-3;                 // AWG 36 diameter, m (AWG definition)
const AWG_RATIO = 92;                       // diameter ratio from AWG 36 to AWG 0000 over 39 steps
const AWG_STEPS = 39;
const AWG_MIN = 0, AWG_MAX = 40;            // gauges accepted

/* ═══ INSULATION CLASSES ═══ */
/* [Brief §Conductors, insulation and structural materials]: total temperature, and winding rise by
 * resistance at 40 °C ambient (the brief uses the AC motor table as a stand-in). Hot spot +10 °C is a
 * starting value [Brief §Temperature rise]. */
const INSULATION_CLASSES = {
  A: { totalC: 105, riseC: 60 }, B: { totalC: 130, riseC: 80 }, F: { totalC: 155, riseC: 105 }, H: { totalC: 180, riseC: 125 }
};
const AMBIENT_C = 40;                       // ambient for the rise limits, °C
const HOT_SPOT_ADD_C = 10;                  // hot-spot allowance added to the calculated rise, °C (starting value)

/* ═══ B–H CURVES ═══ */
/* Each curve: B in T, H in A/m, ascending. aboveTop: rule beyond the last point. */
const BH_CURVES = {
  M19_29ga: {
    label: 'M-19, 29 gauge (DC), MIT course data',
    B: [0, 0.1, 0.2, 0.4, 0.7, 1.0, 1.2, 1.3, 1.4, 1.5, 1.55, 1.6, 1.65, 1.7, 1.8, 1.9, 2.0, 2.1],
    H: [0, 26.5, 31.9, 44.9, 67.3, 106, 164, 235, 435, 1109, 1813, 2802, 4054, 5592, 9711, 16044, 31319, 88491],
    aboveTop: 'airSlope'                    // "above 2.1 T use the slope of air" [Brief §B–H curve, M-19]
  },
  Steel1020: {
    label: '1020 steel, FEMM library',
    B: [0, 0.166, 0.209, 0.262, 0.327, 0.407, 0.505, 0.619, 0.751, 0.893, 1.038, 1.173, 1.287, 1.374,
        1.438, 1.489, 1.538, 1.591, 1.650, 1.712, 1.775, 1.835, 1.891, 1.945, 2.0],
    H: [0, 79.6, 100, 126, 159, 200, 252, 317, 399, 502, 632, 796, 1002, 1261,
        1588, 1999, 2516, 3168, 3988, 5021, 6321, 7958, 10018, 12612, 15950],
    aboveTop: 'notStated'
  },
  SteelCastingAsCast: {
    label: 'Steel casting, as cast, FEMM library',
    B: [0, 0.222, 0.344, 0.454, 0.628, 0.861, 1.075, 1.241, 1.423, 1.656, 1.814, 1.964],
    H: [0, 225, 292, 359, 484, 724, 1071, 1571, 2776, 6291, 12339, 26305],
    aboveTop: 'notStated'
  },
  GrayCastIronAsCast: {
    label: 'Gray cast iron, as cast, FEMM library',
    B: [0, 0.207, 0.295, 0.410, 0.561, 0.695, 0.870, 1.029, 1.318, 1.543],
    H: [0, 907, 1225, 1816, 3047, 4806, 8673, 14708, 34377, 66702],
    aboveTop: 'notStated'
  }
};

/* ═══ FUNCTIONS ═══ */

/** H (A/m) for flux density B (T) on a named curve; odd in B; linear interpolation. */
function hFromB(curveName, B, flags) {
  const c = BH_CURVES[curveName];
  if (!c) throw new Error('Unknown B–H curve "' + curveName + '"');
  const s = B < 0 ? -1 : 1;
  const b = Math.abs(B);
  const n = c.B.length;
  if (b <= c.B[n - 1]) {
    let i = 1;
    while (c.B[i] < b) i++;
    const t = (b - c.B[i - 1]) / (c.B[i] - c.B[i - 1]);
    return s * (c.H[i - 1] + t * (c.H[i] - c.H[i - 1]));
  }
  // Beyond the data: the brief gives the air slope for M-19 only. For other curves the
  // rule is not stated; the air slope is used and the result is flagged, never silently.
  if (c.aboveTop !== 'airSlope' && flags) flags.add('B above data on ' + curveName + ' (' + b.toFixed(3) + ' T > ' + c.B[n - 1] + ' T); air-slope extrapolation, rule not stated in brief');
  return s * (c.H[n - 1] + (b - c.B[n - 1]) / MU0);
}

/** Copper resistivity (Ω·m) at temperature T_C (°C). */
function rhoCopper(T_C) {
  return RHO_CU_20C * (CU_TEMP_CONST_C + T_C) / (CU_TEMP_CONST_C + CU_TEMP_REF_C);
}

/** Bare conductor area (m²) for AWG gauge n: the brief's value if stated, else the AWG definition. */
function awgArea(gauge) {
  if (AWG_AREA_M2[gauge] !== undefined) return AWG_AREA_M2[gauge];
  if (!Number.isInteger(gauge) || gauge < AWG_MIN || gauge > AWG_MAX) throw new Error('AWG gauge must be a whole number from 0 to 40');
  const dia = AWG_D36_M * Math.pow(AWG_RATIO, (36 - gauge) / AWG_STEPS);
  return Math.PI / 4 * dia * dia;
}
