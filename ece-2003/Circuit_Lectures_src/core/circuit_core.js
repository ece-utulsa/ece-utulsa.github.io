/* ═══ CIRCUIT CORE ═══
   ECE 2003 Circuit Analysis Lectures — shared circuit core (schematic symbols + linear MNA solver).
   TOC: CONSTANTS · COMPLEX ARITHMETIC · NETLIST VALIDATION · MNA SOLVER · QUANTITIES · NUMBER FORMAT · SCHEMATIC SYMBOLS
   Sign conventions (used by every lecture in the series):
     - Every two-terminal element has terminals a and b. Its voltage is v = V(a) − V(b) (a is the + terminal).
     - Its current i is the current entering terminal a, through the element, out of terminal b.
     - So v and i always follow the passive sign convention, and p = v·i is the power the element ABSORBS
       (negative p means the element delivers power).
     - Voltage source 'V': a is the + terminal. Current source 'I': value J flows through the source from a to b
       (it leaves node a and is pushed into node b).
   Units: volts, amperes, ohms, siemens, henries, farads, watts, rad/s. Phasors are peak-value phasors; the complex
   power absorbed is S = ½·V·I* (W, var).
*/
/* ═══ CONSTANTS ═══ */
const CORE_VERSION = '0.1.0';
const GROUND = '0';                       /* name of the reference node (0 V) */
const PIVOT_TOL = 1e-12;                  /* relative pivot size below which the MNA matrix is called singular */
const ELEMENTARY_CHARGE = 1.602176634e-19;/* C, exact SI value */
const SPEED_OF_LIGHT = 299792458;         /* m/s in free space, exact SI value */
const LUMPED_FRACTION = 0.1;              /* rule of thumb: lumped while size < λ/10 */
const ZERO_FLOOR = 1e-12;                 /* |x| below this is floating-point residue and shows as 0.0 */

/* ═══ COMPLEX ARITHMETIC ═══ */
/** Make a complex number {re, im}. */
function cx(re, im) { return { re: re, im: im || 0 }; }
/** Sum of two complex numbers. */
function cAdd(p, q) { return cx(p.re + q.re, p.im + q.im); }
/** Difference p − q. */
function cSub(p, q) { return cx(p.re - q.re, p.im - q.im); }
/** Product p·q. */
function cMul(p, q) { return cx(p.re * q.re - p.im * q.im, p.re * q.im + p.im * q.re); }
/** Quotient p/q (q must not be zero). */
function cDiv(p, q) { const d = q.re * q.re + q.im * q.im; return cx((p.re * q.re + p.im * q.im) / d, (p.im * q.re - p.re * q.im) / d); }
/** Magnitude |p|. */
function cAbs(p) { return Math.hypot(p.re, p.im); }
/** Complex conjugate p*. */
function cConj(p) { return cx(p.re, -p.im); }

/* ═══ NETLIST VALIDATION ═══ */
/** Error raised for a netlist the solver refuses; the message names the cause in plain words. */
class CircuitError extends Error {}

/** Check one element record; throws CircuitError naming the element and the cause. */
function checkElement(e) {
  const kinds = ['R', 'G', 'Z', 'L', 'C', 'V', 'I', 'SHORT', 'OPEN', 'SW'];
  if (!e || typeof e.id !== 'string' || !e.id) throw new CircuitError('an element has no name');
  if (kinds.indexOf(e.type) < 0) throw new CircuitError(e.id + ': unknown element type "' + e.type + '"');
  if (typeof e.a !== 'string' || typeof e.b !== 'string' || !e.a || !e.b) throw new CircuitError(e.id + ': both terminals need a node name');
  if (e.a === e.b) throw new CircuitError(e.id + ': both terminals are on the same node');
  const needsValue = ['R', 'G', 'L', 'C', 'V', 'I'];
  if (needsValue.indexOf(e.type) >= 0) {
    const v = e.value;
    const ok = typeof v === 'number' ? isFinite(v) : (v && isFinite(v.re) && isFinite(v.im));
    if (!ok) throw new CircuitError(e.id + ': the value is not a finite number');
    if ((e.type === 'R' || e.type === 'L' || e.type === 'C' || e.type === 'G') && !(v > 0)) throw new CircuitError(e.id + ': the value must be greater than zero (use SHORT or OPEN for 0 or ∞)');
  }
  if (e.type === 'Z') {
    if (!e.value || !isFinite(e.value.re) || !isFinite(e.value.im) || cAbs(e.value) === 0) throw new CircuitError(e.id + ': the impedance must be finite and not zero');
  }
}

/* ═══ MNA SOLVER ═══ */
/** Solve a complex linear system A·x = z in place by Gaussian elimination with partial pivoting. */
function solveLinear(A, z) {
  const n = z.length;
  let scale = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) scale = Math.max(scale, cAbs(A[r][c]));
  for (let k = 0; k < n; k++) {
    let best = k;
    for (let r = k + 1; r < n; r++) if (cAbs(A[r][k]) > cAbs(A[best][k])) best = r;
    if (cAbs(A[best][k]) <= PIVOT_TOL * Math.max(scale, 1)) throw new CircuitError('the circuit has no unique solution: look for a node with no path to the reference, or a loop of voltage sources and shorts');
    if (best !== k) { const t = A[k]; A[k] = A[best]; A[best] = t; const u = z[k]; z[k] = z[best]; z[best] = u; }
    for (let r = k + 1; r < n; r++) {
      const f = cDiv(A[r][k], A[k][k]);
      if (f.re === 0 && f.im === 0) continue;
      for (let c = k; c < n; c++) A[r][c] = cSub(A[r][c], cMul(f, A[k][c]));
      z[r] = cSub(z[r], cMul(f, z[k]));
    }
  }
  const x = new Array(n);
  for (let r = n - 1; r >= 0; r--) {
    let s = z[r];
    for (let c = r + 1; c < n; c++) s = cSub(s, cMul(A[r][c], x[c]));
    x[r] = cDiv(s, A[r][r]);
  }
  return x;
}

/** Admittance of a passive element at angular frequency w (rad/s); null for elements that MNA treats as a source row. */
function admittance(e, w) {
  switch (e.type) {
    case 'R': return cx(1 / e.value);
    case 'G': return cx(e.value);
    case 'Z': return cDiv(cx(1), e.value);
    case 'C': return w === 0 ? cx(0) : cx(0, w * e.value);           /* open at DC */
    case 'L': return w === 0 ? null : cDiv(cx(1), cx(0, w * e.value)); /* short at DC → source row */
    default: return null;
  }
}

/** Solve the netlist at angular frequency w (0 for DC). Returns node voltages and v, i, p (or S) for every element. */
function solveMNA(net, w) {
  if (!net || !Array.isArray(net.elements) || !net.elements.length) throw new CircuitError('the circuit has no elements');
  const ids = {};
  net.elements.forEach(function (e) { checkElement(e); if (ids[e.id]) throw new CircuitError(e.id + ': two elements share this name'); ids[e.id] = 1; });
  const nodes = [];
  net.elements.forEach(function (e) { [e.a, e.b].forEach(function (n) { if (n !== GROUND && nodes.indexOf(n) < 0) nodes.push(n); }); });
  if (!net.elements.some(function (e) { return e.a === GROUND || e.b === GROUND; })) throw new CircuitError('no element touches the reference node "0"');
  /* elements that need a branch-current row: voltage sources, shorts, closed switches, inductors at DC */
  const rows = net.elements.filter(function (e) {
    return e.type === 'V' || e.type === 'SHORT' || (e.type === 'SW' && e.closed) || (e.type === 'L' && w === 0);
  });
  const N = nodes.length, M = rows.length, n = N + M;
  const A = [], z = [];
  for (let r = 0; r < n; r++) { A.push([]); for (let c = 0; c < n; c++) A[r].push(cx(0)); z.push(cx(0)); }
  const idx = function (node) { return node === GROUND ? -1 : nodes.indexOf(node); };
  const stamp = function (r, c, val) { if (r >= 0 && c >= 0) A[r][c] = cAdd(A[r][c], val); };
  net.elements.forEach(function (e) {
    const a = idx(e.a), b = idx(e.b);
    const y = admittance(e, w);
    if (y && rows.indexOf(e) < 0) {
      stamp(a, a, y); stamp(b, b, y); stamp(a, b, cx(-y.re, -y.im)); stamp(b, a, cx(-y.re, -y.im));
    } else if (e.type === 'I') {
      const J = typeof e.value === 'number' ? cx(e.value) : e.value;
      if (a >= 0) z[a] = cSub(z[a], J);
      if (b >= 0) z[b] = cAdd(z[b], J);
    }
  });
  rows.forEach(function (e, k) {
    const a = idx(e.a), b = idx(e.b), r = N + k;
    stamp(a, r, cx(1)); stamp(b, r, cx(-1)); stamp(r, a, cx(1)); stamp(r, b, cx(-1));
    if (e.type === 'V') z[r] = typeof e.value === 'number' ? cx(e.value) : e.value;
  });
  const x = solveLinear(A, z);
  const V = {}; V[GROUND] = cx(0);
  nodes.forEach(function (nd, k) { V[nd] = x[k]; });
  const out = { w: w, nodes: V, el: {} };
  net.elements.forEach(function (e) {
    const v = cSub(V[e.a], V[e.b]);
    let i;
    const k = rows.indexOf(e);
    if (k >= 0) i = x[N + k];
    else if (e.type === 'I') i = typeof e.value === 'number' ? cx(e.value) : e.value;
    else if (e.type === 'OPEN' || (e.type === 'SW' && !e.closed)) i = cx(0);
    else i = cMul(admittance(e, w), v);
    out.el[e.id] = { v: v, i: i, S: w === 0 ? cx(v.re * i.re) : cx(0.5 * cMul(v, cConj(i)).re, 0.5 * cMul(v, cConj(i)).im) };
  });
  return out;
}

/** DC solve with plain numbers: {V(node), v(id), i(id), p(id)}; p is the power absorbed (W). */
function solveDC(net) {
  const r = solveMNA(net, 0);
  return {
    V: function (node) { return r.nodes[node].re; },
    v: function (id) { return r.el[id].v.re; },
    i: function (id) { return r.el[id].i.re; },
    p: function (id) { return r.el[id].S.re; },
    sumP: function () { return Object.keys(r.el).reduce(function (s, id) { return s + r.el[id].S.re; }, 0); }
  };
}

/* ═══ QUANTITIES ═══ */
/** Power absorbed by an element from its voltage v (+ at the marked terminal) and current i along its arrow. */
function pscPower(v, i, arrowIntoPlus) { return arrowIntoPlus ? v * i : -v * i; }
/** Charge (C) moved by a constant current I (A) in dt (s). */
function chargeMoved(I, dt) { return I * dt; }
/** Number of electrons in a charge q (C). */
function electrons(q) { return q / ELEMENTARY_CHARGE; }
/** Free-space wavelength (m) at frequency f (Hz); Infinity at DC. */
function wavelength(f) { return f === 0 ? Infinity : SPEED_OF_LIGHT / f; }

/* ═══ NUMBER FORMAT ═══ */
const SI_PREFIX = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n']];
const SUPERSCRIPT = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

/** Value with an SI prefix, one decimal and its unit (standard S-8); exact zero shows as 0.0. */
function fmt(x, unit) {
  if (!isFinite(x)) return '∞ ' + unit;
  if (Math.abs(x) < ZERO_FLOOR) x = 0;
  const ax = Math.abs(x);
  let pre = SI_PREFIX[3];
  if (ax > 0) pre = SI_PREFIX.find(function (p) { return ax >= p[0] * 0.99995; }) || SI_PREFIX[SI_PREFIX.length - 1];
  let s = (x / pre[0]).toFixed(1);
  if (s === '-0.0') s = '0.0';
  return s.replace('-', '−') + ' ' + pre[1] + unit;
}

/** Scientific form "≈ 6.2 × 10¹⁸" for very large or small counts (rounded further, so marked ≈). */
function fmtSci(x) {
  if (x === 0) return '0.0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / Math.pow(10, e);
  if (Math.abs(m) >= 9.95) { m /= 10; e += 1; }      /* 9.96 rounds to 10.0: carry into the exponent */
  const sup = String(e).split('').map(function (c) { return SUPERSCRIPT[c]; }).join('');
  return '≈ ' + m.toFixed(1).replace('-', '−') + ' × 10' + sup;
}

/* ═══ SCHEMATIC SYMBOLS ═══ */
const SVG_NS = 'http://www.w3.org/2000/svg';
const SYM = { lead: 14, zig: 6, zigAmp: 7, srcR: 18, dotR: 3.5, gndW: 22 };   /* px in the 640-wide viewBox */

/** Create an SVG element with attributes and append it to parent (if given). */
function svgEl(tag, attrs, parent) {
  const el = document.createElementNS(SVG_NS, tag);
  Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
  if (parent) parent.appendChild(el);
  return el;
}

/** Text with _{sub} and ^{sup} markup as SVG tspans. */
function svgText(parent, x, y, text, cls, anchor) {
  const t = svgEl('text', { x: x, y: y, 'class': cls || 'lbl', 'text-anchor': anchor || 'middle' }, parent);
  const re = /_\{([^}]*)\}|\^\{([^}]*)\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) t.appendChild(document.createTextNode(text.slice(last, m.index)));
    const s = svgEl('tspan', { 'baseline-shift': m[1] !== undefined ? 'sub' : 'super', 'class': 'subsup' }, t);
    s.textContent = m[1] !== undefined ? m[1] : m[2];
    last = re.lastIndex;
  }
  if (last < text.length) t.appendChild(document.createTextNode(text.slice(last)));
  return t;
}

/** Wire through a list of [x, y] points. */
function symWire(parent, pts, cls) {
  return svgEl('polyline', { points: pts.map(function (p) { return p.join(','); }).join(' '), 'class': cls || 'wire' }, parent);
}

/** Junction dot. */
function symDot(parent, x, y) { return svgEl('circle', { cx: x, cy: y, r: SYM.dotR, 'class': 'dot' }, parent); }

/** Resistor (zig-zag) between two points on a horizontal or vertical line, with leads. */
function symResistor(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const body = Math.min(len - 2 * SYM.lead, 60), start = (len - body) / 2;
  const pts = [[x1, y1], [x1 + ux * start, y1 + uy * start]];
  const n = SYM.zig;
  for (let k = 0; k < n; k++) {
    const d = start + body * (k + 0.5) / n, s = (k % 2 ? -1 : 1) * SYM.zigAmp;
    pts.push([x1 + ux * d - uy * s, y1 + uy * d + ux * s]);
  }
  pts.push([x1 + ux * (start + body), y1 + uy * (start + body)], [x2, y2]);
  symWire(g, pts, 'wire');
  return g;
}

/** Independent voltage source (circle, + toward the 'plus' end) on a vertical or horizontal line between two points. */
function symVSource(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  symWire(g, [[x1, y1], [cx0 - ux * SYM.srcR, cy0 - uy * SYM.srcR]]);
  symWire(g, [[cx0 + ux * SYM.srcR, cy0 + uy * SYM.srcR], [x2, y2]]);
  svgEl('circle', { cx: cx0, cy: cy0, r: SYM.srcR, 'class': 'src' }, g);
  svgText(g, cx0 - ux * 8, cy0 - uy * 8 + 5, '+', 'pm');            /* (x1, y1) end is the + terminal */
  svgText(g, cx0 + ux * 8, cy0 + uy * 8 + 5, '−', 'pm');
  return g;
}

/** Independent current source (circle with an arrow from (x1,y1) toward (x2,y2)). */
function symISource(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  symWire(g, [[x1, y1], [cx0 - ux * SYM.srcR, cy0 - uy * SYM.srcR]]);
  symWire(g, [[cx0 + ux * SYM.srcR, cy0 + uy * SYM.srcR], [x2, y2]]);
  svgEl('circle', { cx: cx0, cy: cy0, r: SYM.srcR, 'class': 'src' }, g);
  symArrow(g, cx0 - ux * 10, cy0 - uy * 10, cx0 + ux * 10, cy0 + uy * 10, 'wire');
  return g;
}

/** Generic two-terminal "circuit element" box between two points. */
function symBox(parent, x1, y1, x2, y2, w, h) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, vertical = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  const bw = vertical ? w : h, bh = vertical ? h : w;
  if (vertical) { symWire(g, [[x1, y1], [cx0, cy0 - bh / 2]]); symWire(g, [[cx0, cy0 + bh / 2], [x2, y2]]); }
  else { symWire(g, [[x1, y1], [cx0 - bw / 2, cy0]]); symWire(g, [[cx0 + bw / 2, cy0], [x2, y2]]); }
  svgEl('rect', { x: cx0 - bw / 2, y: cy0 - bh / 2, width: bw, height: bh, rx: 4, 'class': 'box' }, g);
  return g;
}

/** Ammeter (circle marked A) on a line between two points; an ideal ammeter is a short in the model. */
function symAmmeter(parent, x1, y1, x2, y2) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const cx0 = (x1 + x2) / 2, cy0 = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, r = 13;
  symWire(g, [[x1, y1], [cx0 - ux * r, cy0 - uy * r]]);
  symWire(g, [[cx0 + ux * r, cy0 + uy * r], [x2, y2]]);
  svgEl('circle', { cx: cx0, cy: cy0, r: r, 'class': 'meter' }, g);
  svgText(g, cx0, cy0 + 5, 'A', 'meterTxt');
  return g;
}

/** Switch between two points: closed draws the blade on the line, open lifts it by 30°. */
function symSwitch(parent, x1, y1, x2, y2, closed) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, gap = 40;
  const p1 = [x1 + ux * (len - gap) / 2, y1 + uy * (len - gap) / 2], p2 = [x2 - ux * (len - gap) / 2, y2 - uy * (len - gap) / 2];
  symWire(g, [[x1, y1], p1]); symWire(g, [p2, [x2, y2]]);
  symDot(g, p1[0], p1[1]); symDot(g, p2[0], p2[1]);
  const ang = closed ? 0 : -Math.PI / 6;
  const bx = ux * Math.cos(ang) - uy * Math.sin(ang), by = ux * Math.sin(ang) + uy * Math.cos(ang);
  svgEl('line', { x1: p1[0], y1: p1[1], x2: p1[0] + bx * gap, y2: p1[1] + by * gap, 'class': 'wire' }, g);
  return g;
}

/** Reference (ground) symbol hanging below (x, y). */
function symGround(parent, x, y) {
  const g = svgEl('g', { 'class': 'sym' }, parent);
  symWire(g, [[x, y], [x, y + 10]]);
  [0, 1, 2].forEach(function (k) { const w = SYM.gndW - k * 7; svgEl('line', { x1: x - w / 2, y1: y + 10 + k * 5, x2: x + w / 2, y2: y + 10 + k * 5, 'class': 'wire' }, g); });
  return g;
}

/** Arrow from (x1,y1) to (x2,y2) with a filled head; cls sets the colour meaning. */
function symArrow(parent, x1, y1, x2, y2, cls) {
  const g = svgEl('g', { 'class': cls || 'iarrow' }, parent);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, h = 8;
  svgEl('line', { x1: x1, y1: y1, x2: x2 - ux * h, y2: y2 - uy * h }, g);
  svgEl('polygon', { points: [[x2, y2], [x2 - ux * h - uy * 4.5, y2 - uy * h + ux * 4.5], [x2 - ux * h + uy * 4.5, y2 - uy * h - ux * 4.5]].map(function (p) { return p.join(','); }).join(' ') }, g);
  return g;
}

/** + and − polarity marks at two points (voltage reference). */
function symPolarity(parent, xp, yp, xm, ym) {
  const g = svgEl('g', { 'class': 'vpol' }, parent);
  svgText(g, xp, yp, '+', 'vmark'); svgText(g, xm, ym, '−', 'vmark');
  return g;
}
