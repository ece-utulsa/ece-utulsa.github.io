/* ═══ AC MODULE ═══
   ECE 2003 Circuit Analysis Lectures — sinusoidal steady-state helpers, for Week 2 on (C5–C7 and later).
   Included after the circuit core only by lectures that name it in meta.json "modules", so the Week 1 files rebuild unchanged.
   TOC: CONSTANTS · POLAR FORM · NUMBER FORMAT · ELEMENT IMPEDANCE · SCHEMATIC SYMBOLS · PHASOR PLANE · WAVEFORMS
   Conventions: angles are shown in degrees and kept in (−180°, 180°]; phasors are peak-value phasors,
   v(t) = Vm·cos(ωt + θ) ↔ V = Vm∠θ (cosine reference). Impedance Z = V/I (Ω), admittance Y = 1/Z = I/V (S),
   with V and I on the passive sign convention of the circuit core.
*/
/* ═══ CONSTANTS ═══ */
const AC_VERSION = '0.1.0';
const RAD_PER_DEG = Math.PI / 180;        /* rad per degree */
const ANGLE_FLOOR = 1e-9;                 /* a magnitude below this has no defined angle: shown as 0° */
const ACSYM = { plateGap: 10, plateW: 30, coilBumps: 4, coilR: 8 };   /* px in the 640-wide viewBox */
const WAVE_SAMPLES = 160;                 /* points per waveform trace */

/* ═══ POLAR FORM ═══ */
/** Complex number from magnitude and angle in degrees: m∠θ = m·cos θ + j·m·sin θ. */
function cPolar(m, deg) { return cx(m * Math.cos(deg * RAD_PER_DEG), m * Math.sin(deg * RAD_PER_DEG)); }
/** Angle of p in degrees, in (−180°, 180°]; 0° when |p| is zero. */
function cArgDeg(p) {
  if (cAbs(p) < ANGLE_FLOOR) return 0;
  const a = Math.atan2(p.im, p.re) / RAD_PER_DEG;
  return a <= -180 ? a + 360 : a;
}
/** Wrap an angle in degrees into (−180°, 180°]. */
function wrapDeg(a) { let x = ((a + 180) % 360 + 360) % 360 - 180; if (x === -180) x = 180; return x; }

/* ═══ NUMBER FORMAT ═══ one decimal, SI prefix chosen from the magnitude, minus sign U+2212 */
/** Signed number to one decimal with U+2212 for minus ("−3.0"); residue below ZERO_FLOOR shows as 0.0. */
function fmt1(x) { let s = (Math.abs(x) < ZERO_FLOOR ? 0 : x).toFixed(1); if (s === '-0.0') s = '0.0'; return s.replace('-', '−'); }
/** SI prefix [factor, letter] for a magnitude (the same table as fmt). */
function prefixFor(ax) {
  if (!(ax > 0) || !isFinite(ax)) return SI_PREFIX[3];
  return SI_PREFIX.find(function (p) { return ax >= p[0] * 0.99995; }) || SI_PREFIX[SI_PREFIX.length - 1];
}
/** Angle to one decimal with the degree sign ("−53.1°"). */
function fmtDeg(a) { return fmt1(wrapDeg(a)) + '°'; }
/** Rectangular form "30.0 − j40.0 Ω": one SI prefix for both parts, taken from |z|. */
function fmtComplex(z, unit) {
  const pre = prefixFor(cAbs(z)), re = z.re / pre[0], im = z.im / pre[0];
  const imS = fmt1(Math.abs(im));
  const sign = (Math.abs(z.im) < ZERO_FLOOR || im >= 0 || imS === '0.0') ? ' + ' : ' − ';
  return fmt1(re) + sign + 'j' + imS + ' ' + pre[1] + unit;
}
/** Polar (phasor) form "50.0∠−53.1° V". */
function fmtPhasor(z, unit) {
  const m = cAbs(z), pre = prefixFor(m);
  return fmt1(m / pre[0]) + '∠' + fmtDeg(cArgDeg(z)) + ' ' + pre[1] + unit;
}

/* ═══ ELEMENT IMPEDANCE ═══ Z_R = R, Z_L = jωL, Z_C = 1/(jωC) = −j/(ωC) */
/** Impedance (Ω) of an R, L or C of value x at ω (rad/s); null for L or C at ω = 0 (short or open: no finite Z or Y). */
function elementZ(type, x, w) {
  if (type === 'R') return cx(x);
  if (w === 0) return null;
  if (type === 'L') return cx(0, w * x);
  if (type === 'C') return cx(0, -1 / (w * x));
  throw new CircuitError(type + ': no impedance rule for this element type');
}

/* ═══ SCHEMATIC SYMBOLS ═══ */
/** Capacitor (two parallel plates) between two points on a horizontal or vertical line, with leads. */
function symCapacitor(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const d = ACSYM.plateGap / 2, w = ACSYM.plateW / 2;
  symWire(g, [[x1, y1], [cx0 - ux * d, cy0 - uy * d]]);
  symWire(g, [[cx0 + ux * d, cy0 + uy * d], [x2, y2]]);
  [-d, d].forEach(function (s) {
    svgEl('line', { x1: cx0 + ux * s - uy * w, y1: cy0 + uy * s + ux * w, x2: cx0 + ux * s + uy * w, y2: cy0 + uy * s - ux * w, 'class': 'plate' }, g);
  });
  return g;
}

/** Inductor (a row of half-circle bumps) between two points on a horizontal or vertical line, with leads. */
function symInductor(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const r = ACSYM.coilR, body = 2 * r * ACSYM.coilBumps, start = (len - body) / 2;
  const sx = x1 + ux * start, sy = y1 + uy * start;
  symWire(g, [[x1, y1], [sx, sy]]);
  symWire(g, [[x1 + ux * (start + body), y1 + uy * (start + body)], [x2, y2]]);
  let d = 'M ' + sx + ' ' + sy;
  for (let k = 1; k <= ACSYM.coilBumps; k++) {
    const ex = sx + ux * 2 * r * k, ey = sy + uy * 2 * r * k;
    d += ' A ' + r + ' ' + r + ' 0 0 1 ' + ex + ' ' + ey;   /* bumps bulge to the left of travel: up when drawn left to right */
  }
  svgEl('path', { d: d, 'class': 'wire' }, g);
  return g;
}

/** Sinusoidal source (circle with a ~) between two points; the (x1, y1) end is the + terminal. */
function symACSource(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  symWire(g, [[x1, y1], [cx0 - ux * SYM.srcR, cy0 - uy * SYM.srcR]]);
  symWire(g, [[cx0 + ux * SYM.srcR, cy0 + uy * SYM.srcR], [x2, y2]]);
  svgEl('circle', { cx: cx0, cy: cy0, r: SYM.srcR, 'class': 'src' }, g);
  svgEl('path', { d: 'M ' + (cx0 - 9) + ' ' + cy0 + ' q 4.5 -9 9 0 t 9 0', 'class': 'wire' }, g);
  const ox = uy !== 0 ? 12 : 0, oy = uy !== 0 ? 5 : -10;          /* marks beside the leads, clear of the wire */
  svgText(g, cx0 - ux * 26 + ox, cy0 - uy * 26 + oy, '+', 'pm');
  svgText(g, cx0 + ux * 26 + ox, cy0 + uy * 26 + oy, '−', 'pm');
  return g;
}

/** Dependent source (diamond) between two points on a vertical line; kind 'V' shows + and − ((x1, y1) end is +), 'I' an arrow toward (x2, y2). */
function symDepSource(parent, x1, y1, x2, y2, kind) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, r = SYM.srcR + 4;
  symWire(g, [[x1, y1], [cx0 - ux * r, cy0 - uy * r]]);
  symWire(g, [[cx0 + ux * r, cy0 + uy * r], [x2, y2]]);
  svgEl('polygon', { points: [[cx0 - ux * r, cy0 - uy * r], [cx0 + uy * r, cy0 - ux * r], [cx0 + ux * r, cy0 + uy * r], [cx0 - uy * r, cy0 + ux * r]].map(function (p) { return p.join(','); }).join(' '), 'class': 'src' }, g);
  if (kind === 'V') { svgText(g, cx0 - ux * 9, cy0 - uy * 9 + 5, '+', 'pm'); svgText(g, cx0 + ux * 9, cy0 + uy * 9 + 5, '−', 'pm'); }
  else symArrow(g, cx0 - ux * 11, cy0 - uy * 11, cx0 + ux * 11, cy0 + uy * 11, 'wire');
  return g;
}

/* ═══ PHASOR PLANE ═══ */
/** Real and imaginary axes through (x0, y0): rx px to the right (rxLeft to the left, default rx), ry px up and down. */
function phasorAxes(parent, x0, y0, rx, ry, reName, imName, rxLeft) {
  const g = svgEl('g', {}, parent);
  svgEl('line', { x1: x0 - (rxLeft === undefined ? rx : rxLeft), y1: y0, x2: x0 + rx, y2: y0, 'class': 'axis' }, g);
  svgEl('line', { x1: x0, y1: y0 + ry, x2: x0, y2: y0 - ry, 'class': 'axis' }, g);
  svgText(g, x0 + rx - 2, y0 + 18, reName || 'Re', 'small', 'end');
  svgText(g, x0 + 6, y0 - ry + 12, imName || 'Im', 'small', 'start');
  return g;
}

/** Arrow from the origin (x0, y0) to the complex value z drawn at pxPer px per unit (imaginary up); returns the tip. */
function phasorArrow(parent, x0, y0, z, pxPer, cls) {
  const tx = x0 + z.re * pxPer, ty = y0 - z.im * pxPer;
  if (Math.hypot(tx - x0, ty - y0) > 2) symArrow(parent, x0, y0, tx, ty, cls);
  return [tx, ty];
}

/** Angle arc of radius r from the +Re axis to angle deg (degrees, counter-clockwise positive). */
function angleArc(parent, x0, y0, r, deg, cls) {
  const a = wrapDeg(deg) * RAD_PER_DEG;
  if (Math.abs(a) < 1e-3) return null;
  const ex = x0 + r * Math.cos(a), ey = y0 - r * Math.sin(a);
  return svgEl('path', { d: 'M ' + (x0 + r) + ' ' + y0 + ' A ' + r + ' ' + r + ' 0 0 ' + (a > 0 ? 0 : 1) + ' ' + ex + ' ' + ey, 'class': cls || 'arc' }, parent);
}

/* ═══ WAVEFORMS ═══ */
/** Time axis and amplitude axis for a waveform box at (x, y) of width w and height hgt; labels name t and the unit. */
function waveAxes(parent, x, y, w, hgt, yName) {
  const g = svgEl('g', {}, parent);
  svgEl('line', { x1: x, y1: y + hgt / 2, x2: x + w, y2: y + hgt / 2, 'class': 'axis' }, g);
  svgEl('line', { x1: x, y1: y, x2: x, y2: y + hgt, 'class': 'axis' }, g);
  svgText(g, x + w, y + hgt / 2 + 16, 't', 'small', 'end');
  if (yName) svgText(g, x + 6, y + 12, yName, 'small', 'start');
  return g;
}

/** Polyline of m·cos(2π·c·u + θ) for u from 0 to 1 across the box: c cycles, θ in degrees, pxPer px per unit, centred vertically. */
function waveTrace(parent, x, y, w, hgt, m, deg, cycles, pxPer, cls) {
  const pts = [];
  for (let k = 0; k <= WAVE_SAMPLES; k++) {
    const u = k / WAVE_SAMPLES;
    pts.push([x + u * w, y + hgt / 2 - pxPer * m * Math.cos(2 * Math.PI * cycles * u + deg * RAD_PER_DEG)]);
  }
  return svgEl('polyline', { points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), 'class': cls || 'wave' }, parent);
}
