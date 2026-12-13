/* ═══ C3 MODELS ═══
   ECE 2003 Circuit Analysis Lectures — the running models of C3a (KCL) and C3b (KVL), one live model per stage (rule 27).
   TOC: CONSTANTS · CAR 12 V SYSTEM · QUARTER BRIDGE · R–L WAVEFORMS
   Every number on screen comes from these functions; the car and the bridge are solved by the circuit core (solveDC),
   the R–L waveforms by their governing time functions.
   Sign conventions:
     - Car (spec C3a): i_r is positive flowing up through the battery, out of its + terminal (discharging);
       I_alt flows up through the alternator from the chassis into node A; i_c flows from A to B along the cable;
       each load current flows down from B to the chassis. Node voltages are measured from the chassis (0 V).
     - Bridge (spec C3b slide 4): v_a is the gauge-side midpoint, v_b the fixed-side midpoint, both from the bottom
       node; v_o = v_a − v_b.
*/
/* ═══ CONSTANTS ═══ */
const MODELS_VERSION = '0.1.0';
const CAR = {
  EMF: 12,          /* V, battery EMF */
  RB: 0.1,          /* Ω, battery internal resistance */
  RCABLE: 0.05,     /* Ω, cable from node A to the fuse box (node B) */
  RH: 1.5,          /* Ω, headlamps */
  RF: 6,            /* Ω, blower */
  RE: 6,            /* Ω, ECU */
  IALT_DEFAULT: 18, /* A, alternator current with the engine running */
  IALT_MIN: 0,      /* A, slider minimum (engine off or no alternator output) */
  IALT_MAX: 30      /* A, slider maximum */
};
const BRIDGE = {
  VS: 10,           /* V, excitation */
  R: 350,           /* Ω, R1 = R3 = R4 = unstrained gauge */
  GF: 2,            /* gauge factor (dimensionless) */
  EPS_MAX: 2000e-6  /* strain slider maximum (2000 µε) */
};
const RL = {
  VR: 6,            /* V, peak of v_R = 6 sin ωt */
  VL: 8             /* V, peak of v_L = 8 cos ωt */
};

/* ═══ CAR 12 V SYSTEM ═══ */
/** Car netlist for alternator current ialt (A); loads = {H, F, E} switches (true = on). */
function carNet(ialt, loads) {
  const on = loads || { H: true, F: true, E: true };
  const els = [
    { id: 'EMF', type: 'V', a: 'n1', b: '0', value: CAR.EMF },
    { id: 'rb', type: 'R', a: 'n1', b: 'A', value: CAR.RB },
    { id: 'alt', type: 'I', a: '0', b: 'A', value: ialt },
    { id: 'cable', type: 'R', a: 'A', b: 'B', value: CAR.RCABLE }
  ];
  [['H', CAR.RH], ['F', CAR.RF], ['E', CAR.RE]].forEach(function (p) {
    els.push(on[p[0]] ? { id: p[0], type: 'R', a: 'B', b: '0', value: p[1] } : { id: p[0], type: 'OPEN', a: 'B', b: '0' });
  });
  return { elements: els };
}

/** Solve the car: node voltages (V) and branch currents (A) in the lecture's sign convention. */
function solveCar(ialt, loads) {
  const s = solveDC(carNet(ialt, loads));
  const r = { ialt: ialt, vA: s.V('A'), vB: s.V('B'), vn1: s.V('n1'), ir: s.i('rb'), ic: s.i('cable'),
    iH: s.i('H'), iF: s.i('F'), iE: s.i('E'), iEMF: -s.i('EMF') };   /* iEMF: up through the EMF into n1 */
  r.iLoads = r.iH + r.iF + r.iE;
  r.vRb = s.v('rb');          /* V(n1) − V(A): positive when the battery discharges */
  r.vCable = s.v('cable');    /* V(A) − V(B) */
  /* KCL residuals, entering + (each should be 0 to rounding) */
  r.kcl = {
    n1: r.iEMF - r.ir,
    A: r.ir + ialt - r.ic,
    B: r.ic - r.iH - r.iF - r.iE,
    g: -r.iEMF - ialt + r.iH + r.iF + r.iE
  };
  return r;
}

/** Alternator current at which the battery current is zero (A), from the model: i_r(I) is linear in I. */
function carZeroCrossing(loads) {
  const a = solveCar(0, loads).ir, b = solveCar(1, loads).ir;
  return a / (a - b);
}

/* ═══ QUARTER BRIDGE ═══ */
/** Bridge netlist at strain eps (dimensionless): gauge R2 = R(1 + GF·ε) between node a and the bottom. */
function bridgeNet(eps) {
  return { elements: [
    { id: 'Vs', type: 'V', a: 'top', b: '0', value: BRIDGE.VS },
    { id: 'R1', type: 'R', a: 'top', b: 'a', value: BRIDGE.R },
    { id: 'R2', type: 'R', a: 'a', b: '0', value: BRIDGE.R * (1 + BRIDGE.GF * eps) },
    { id: 'R3', type: 'R', a: 'top', b: 'b', value: BRIDGE.R },
    { id: 'R4', type: 'R', a: 'b', b: '0', value: BRIDGE.R }
  ] };
}

/** Solve the bridge at strain eps: R2 (Ω), v_a, v_b, v_o (V) and the small-strain estimate v_s·GF·ε/4 (V). */
function solveBridge(eps) {
  const s = solveDC(bridgeNet(eps));
  const va = s.V('a'), vb = s.V('b');
  return { eps: eps, R2: BRIDGE.R * (1 + BRIDGE.GF * eps), va: va, vb: vb, vo: va - vb, approx: BRIDGE.VS * BRIDGE.GF * eps / 4 };
}

/* ═══ R–L WAVEFORMS ═══ */
/** Instantaneous voltages (V) at phase θ = ωt (rad): v_R = 6 sin θ, v_L = 8 cos θ, v_s = v_R + v_L (KVL). */
function rlAt(theta) {
  const vR = RL.VR * Math.sin(theta), vL = RL.VL * Math.cos(theta);
  return { vR: vR, vL: vL, vs: vR + vL };
}

/** Source peak (V) and phase (degrees) of v_s = V_m sin(ωt + φ). */
function rlSource() {
  return { peak: Math.hypot(RL.VR, RL.VL), phaseDeg: Math.atan2(RL.VL, RL.VR) * 180 / Math.PI };
}
