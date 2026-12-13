/* ═══ C3 CAR VIEW ═══
   ECE 2003 Circuit Analysis Lectures — the car's 12 V system drawn from the C3a spec geometry (viewBox 700 × 320; the spec's "about 680 × 320" widened by 20 px so the ECU labels fit),
   with its charge-flow streams, node glows and reference arrows. Used by C3a and C3b (one model, rule 27).
   TOC: CONSTANTS · DRAWING HELPERS · CAR DRAWING · FLOW STREAMS · CAR STAGE
   Every value written on the drawing comes from solveCar (core/c3_models.js). Reference arrows show the assumed
   directions (i_r up out of +, I_alt up, i_c from A to B, loads down); the dots show the solved direction.
*/
/* ═══ CONSTANTS ═══ */
const CARVIEW_VERSION = '0.1.0';
const CARG = {                              /* geometry, px in the 700 × 320 viewBox (C3a spec "Drawing geometry") */
  XB: 70, XALT: 170, YTOP: 60, YCH: 270,    /* battery and alternator verticals; top rail and chassis rail */
  BOX: [38, 92, 64, 154],                   /* battery box x, y, w, h */
  RB: [110, 160], N1: 169, EMF_Y: 200,      /* r_b zigzag ends, internal node n1, EMF centre */
  ALT_Y: 165,                               /* alternator centre */
  CABLE: [250, 330],                        /* cable zigzag ends on the top rail */
  LOADS: { H: 400, F: 500, E: 600 },        /* load verticals */
  ZIG: [120, 210],                          /* load zigzag ends */
  GND: 300,                                 /* ground symbol on the chassis rail */
  NODE_AT: { n1: [70, 169], A: [170, 60], B: [400, 60], g: [300, 270] },
  ZIG_N: 8, ZIG_AMP: 7                      /* zigzag teeth and amplitude (px) */
};
const DOT_COLOURS = { H: '#f59e0b', F: '#06b6d4', E: '#a855f7', bat: '#22c55e' };   /* dot fills (non-text, ≥ 3:1 with the white stroke on white) */
const BATTERY_IDLE = 0.05;                  /* A: |i_r| below this is shown as "neither" (battery idle) */
const LOAD_NAMES = { H: 'headlamps', F: 'blower', E: 'ECU' };
const LOAD_TEXT = { H: 't-hl', F: 't-bl', E: 't-ecu' };
const LOAD_R = function (k) { return k === 'H' ? CAR.RH : k === 'F' ? CAR.RF : CAR.RE; };

/* ═══ DRAWING HELPERS ═══ */
/** Vertical zigzag resistor from (x, y1) to (x, y2) with straight leads to the zigzag ends z1–z2. */
function zigV(parent, x, y1, z1, z2, y2) {
  const pts = [[x, y1], [x, z1]];
  for (let k = 0; k < CARG.ZIG_N; k++) pts.push([x + (k % 2 ? -1 : 1) * CARG.ZIG_AMP, z1 + (z2 - z1) * (k + 0.5) / CARG.ZIG_N]);
  pts.push([x, z2], [x, y2]);
  return symWire(parent, pts);
}
/** Horizontal zigzag resistor between x1 and x2 at height y. */
function zigH(parent, x1, x2, y) {
  const pts = [[x1, y]];
  for (let k = 0; k < CARG.ZIG_N; k++) pts.push([x1 + (x2 - x1) * (k + 0.5) / CARG.ZIG_N, y + (k % 2 ? -1 : 1) * CARG.ZIG_AMP]);
  pts.push([x2, y]);
  return symWire(parent, pts);
}
/** Current or reference arrow with a colour class (a-ir, a-ic, …). */
function refArrow(parent, x1, y1, x2, y2, cls) { return symArrow(parent, x1, y1, x2, y2, 'iarrow ' + (cls || '')); }
/** Signed current as text with one decimal (S-8). */
function amps(x) { return num(x, 1) + ' A'; }
/** Signed voltage as text with one decimal (S-8). */
function volts(x) { return num(x, 1) + ' V'; }

/* ═══ CAR DRAWING ═══ */
/** Draw the car in stage st; o = {arrows: true} (false hides the reference arrows and the i_r and i_c labels). Returns handles and update(sol, loads). */
function carView(st, o) {
  o = Object.assign({ arrows: true }, o || {});
  const G = CARG;
  const glowL = st.part(true), wires = st.part(true), flowL = st.part(true);
  const bat = st.part(), alt = st.part(), cable = st.part(), loads = { H: st.part(), F: st.part(), E: st.part() };
  const chassis = st.part(), arrows = st.part(true), extra = st.part(true);
  /* wires: battery vertical, alternator vertical, top rail, chassis rail */
  symWire(wires, [[G.XB, G.RB[0]], [G.XB, G.YTOP], [G.CABLE[0], G.YTOP]]);
  symWire(wires, [[G.CABLE[1], G.YTOP], [G.LOADS.E, G.YTOP]]);
  symWire(wires, [[G.XB, G.EMF_Y + SYM.srcR], [G.XB, G.YCH], [G.LOADS.E, G.YCH]]);
  symWire(wires, [[G.XB, G.RB[1]], [G.XB, G.EMF_Y - SYM.srcR]]);
  [[G.XALT, G.YTOP], [G.XALT, G.YCH], [G.LOADS.H, G.YTOP], [G.LOADS.F, G.YTOP], [G.LOADS.H, G.YCH], [G.LOADS.F, G.YCH], [G.GND, G.YCH]].forEach(function (p) { symDot(wires, p[0], p[1]); });
  symDot(wires, G.NODE_AT.n1[0], G.NODE_AT.n1[1]);
  /* battery: dashed box, r_b, n1, EMF */
  svgEl('rect', { x: G.BOX[0], y: G.BOX[1], width: G.BOX[2], height: G.BOX[3], rx: 6, 'class': 'battbox' }, bat);
  zigV(bat, G.XB, G.RB[0], G.RB[0] + 4, G.RB[1] - 4, G.RB[1]);
  svgText(bat, 58, 140, 'r_{b}', 'lbl', 'end');
  svgText(bat, 80, 174, 'n_{1}', 'small', 'start');
  symVSource(bat, G.XB, G.EMF_Y - SYM.srcR - 1, G.XB, G.EMF_Y + SYM.srcR + 1);
  svgText(bat, 36, 205, '12 V', 'lbl', 'end');
  svgText(bat, 108, 240, 'battery', 'small', 'start');
  /* alternator: current source pointing up */
  symISource(alt, G.XALT, G.YCH, G.XALT, G.YTOP);
  svgText(alt, 194, 152, 'alternator', 'small', 'start');
  const altVal = svgText(alt, 194, 172, '', 'lbl t-alt', 'start');
  /* cable */
  zigH(cable, G.CABLE[0], G.CABLE[1], G.YTOP);
  svgText(cable, 290, 88, 'cable', 'small');
  /* loads */
  const loadVal = {};
  Object.keys(G.LOADS).forEach(function (k) {
    const x = G.LOADS[k];
    zigV(loads[k], x, G.YTOP, G.ZIG[0], G.ZIG[1], G.YCH);
    svgText(loads[k], x + 14, 146, LOAD_NAMES[k], 'small', 'start');
    svgText(loads[k], x + 14, 164, num(LOAD_R(k), k === 'H' ? 1 : 0) + ' Ω', 'small', 'start');
    loadVal[k] = svgText(loads[k], x + 14, 184, '', 'lbl ' + LOAD_TEXT[k], 'start');
  });
  /* chassis */
  symGround(chassis, G.GND, G.YCH);
  svgText(chassis, G.GND - 16, 296, 'chassis (0 V)', 'small', 'end');
  /* node names */
  const names = st.part(true);
  svgText(names, 214, 50, 'A', 'lbl bold'); svgText(names, 366, 50, 'B', 'lbl bold');
  /* reference arrows and their values */
  const irLbl = svgText(arrows, 22, 102, 'i_{r}', 'lbl t-ir');
  const irVal = svgText(arrows, 4, 166, '', 'lbl t-ir', 'start');
  const icLbl = svgText(arrows, 290, 28, '', 'lbl t-ic');
  if (o.arrows) {
    refArrow(arrows, 22, 150, 22, 110, 'a-ir');
    refArrow(arrows, 266, 38, 316, 38, 'a-ic');
    Object.keys(G.LOADS).forEach(function (k) { refArrow(arrows, G.LOADS[k] - 14, 140, G.LOADS[k] - 14, 186, 'a-' + LOAD_TEXT[k].slice(2)); });
  }
  if (!o.arrows) arrows.setAttribute('hidden', '');
  const flow = flowLayer(flowL);   /* the flow layer sits under the symbol layers, so the white-filled sources cover passing dots */
  let glows = [];

  return {
    parts: { bat: bat, alt: alt, cable: cable, loads: loads, chassis: chassis, wires: wires, arrows: arrows, names: names, extra: extra },
    labels: { irLbl: irLbl, irVal: irVal, icLbl: icLbl, altVal: altVal, loadVal: loadVal },
    flow: flow,
    extra: extra,
    /** Refresh every value written on the drawing and the flow streams from a solution. */
    update: function (s, on) {
      on = on || { H: true, F: true, E: true };
      svgTextSet(altVal, 'I_{alt} = ' + amps(s.ialt));
      irVal.textContent = amps(s.ir);
      svgTextSet(icLbl, 'i_{c} = ' + amps(s.ic));
      Object.keys(G.LOADS).forEach(function (k) {
        svgTextSet(loadVal[k], 'i_{' + k + '} = ' + amps(s['i' + k]));
        loads[k].classList.toggle('faded', !on[k]);
      });
      flow.set(carStreams(s, on));
    },
    /** Pulse the named nodes (n1, A, B, g); none clears. */
    glow: function (list) {
      glows.forEach(function (c) { c.remove(); }); glows = [];
      (list || []).forEach(function (n) { const p = G.NODE_AT[n]; glows.push(svgEl('circle', { cx: p[0], cy: p[1], r: 13, 'class': 'glow' }, glowL)); });
      syncLoop();
    }
  };
}

/** Replace an SVG text's content with _{sub} markup. */
function svgTextSet(t, text) {
  while (t.firstChild) t.removeChild(t.firstChild);
  const re = /_\{([^}]*)\}|\^\{([^}]*)\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) t.appendChild(document.createTextNode(text.slice(last, m.index)));
    const s = svgEl('tspan', { 'baseline-shift': m[1] !== undefined ? 'sub' : 'super', 'class': 'subsup' }, t);
    s.textContent = m[1] !== undefined ? m[1] : m[2];
    last = re.lastIndex;
  }
  if (last < text.length) t.appendChild(document.createTextNode(text.slice(last)));
}

/* ═══ FLOW STREAMS ═══ decomposition of the solved currents into closed routes (density ∝ current on every wire):
   - each load's current returns to the source(s) that supply it: from the alternator, and from the battery while it
     discharges (shares I_alt/i_c and i_r/i_c); a dot is green on the battery's own wire, the load's colour elsewhere;
   - while the battery charges, a green route runs up the alternator, into the battery's + terminal and back. */
/** Closed routes for a car solution s with load switches on. */
function carStreams(s, on) {
  const G = CARG, out = [];
  const T = G.YTOP, C = G.YCH, XB = G.XB, XA = G.XALT;
  const fBat = s.ir > 0 ? s.ir / s.ic : 0, fAlt = s.ir > 0 ? s.ialt / s.ic : 1;
  const keys = Object.keys(G.LOADS);
  keys.forEach(function (k, n) {
    const x = G.LOADS[k], i = s['i' + k], col = DOT_COLOURS[k];
    if (!on[k] || i <= 0) return;
    out.push({ key: k + 'alt', pts: [[XA, C], [XA, T], [x, T], [x, C], [XA, C]], colors: col, i: i * fAlt, offset: n / 7 });
    out.push({ key: k + 'bat', pts: [[XB, C], [XB, T], [XA, T], [x, T], [x, C], [XA, C], [XB, C]],
      colors: [DOT_COLOURS.bat, DOT_COLOURS.bat, col, col, col, DOT_COLOURS.bat], i: i * fBat, offset: (n + 3.5) / 7 });
  });
  if (s.ir < 0) out.push({ key: 'charge', pts: [[XA, C], [XA, T], [XB, T], [XB, C], [XA, C]], colors: DOT_COLOURS.bat, i: -s.ir, offset: 0.5 });
  return out;
}

/* ═══ CAR STAGE ═══ the car with its readout strip, as both lectures use it */
/** Battery state in words from i_r (A). */
function batteryState(ir) { return Math.abs(ir) < BATTERY_IDLE ? 'neither (zero current)' : ir > 0 ? 'discharging' : 'charging'; }

/** Readout strip for the car: returns update(sol, maskIr). */
function carStrip(st) {
  const r = { alt: readout('I_{alt}', 'c-alt'), ir: readout('i_{r}', 'c-ir'), ic: readout('i_{c}', 'c-ic'), vA: readout('v_{A}', 'c-volt'), vB: readout('v_{B}', 'c-volt'), bat: readout('battery') };
  [r.alt, r.ir, r.ic, r.vA, r.vB, r.bat].forEach(function (x) { st.strip(x); });
  return function (s, mask) {
    r.alt.set(amps(s.ialt)); r.ir.set(mask ? '?' : amps(s.ir)); r.ic.set(amps(s.ic));
    r.vA.set(volts(s.vA)); r.vB.set(volts(s.vB)); r.bat.set(mask ? '?' : batteryState(s.ir));
  };
}

/** Car stage at alternator current ialt: drawing, strip and a setter. o = {mask, loads, arrows, onChange(sol)}. */
function carStage(st, ialt, o) {
  o = o || {};
  const view = carView(st, { arrows: o.arrows !== false });
  const strip = carStrip(st);
  const state = { ialt: ialt, loads: o.loads || { H: true, F: true, E: true }, mask: !!o.mask, sol: null };
  /** Solve and redraw. */
  function refresh() {
    state.sol = solveCar(state.ialt, state.loads);
    view.update(state.sol, state.loads);
    if (state.mask) view.labels.irVal.textContent = '?';
    strip(state.sol, state.mask);
    if (o.onChange) o.onChange(state.sol);
  }
  refresh();
  st.caption('Lumped DC model. Alternator modelled as a current source; battery as 12 V EMF with 0.1 Ω internal resistance. Dot spacing ∝ 1/current.');
  return { view: view, state: state, refresh: refresh, set: function (v) { state.ialt = v; refresh(); } };
}

/** Dot-colour key for the board. */
function dotKey() {
  return h('p', { 'class': 'keyrow' }, [['bat', 'through the battery'], ['H', 'to the headlamps'], ['F', 'to the blower'], ['E', 'to the ECU']].map(function (k) {
    const sw = h('span', { 'class': 'swatch' }); sw.style.background = DOT_COLOURS[k[0]];
    return h('span', {}, [sw, k[1]]);
  }));
}
