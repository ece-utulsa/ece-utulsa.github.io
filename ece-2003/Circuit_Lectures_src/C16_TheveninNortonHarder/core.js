/* C16 v2.0.0 source: the circuit core (v0.2.0) of the page Doug played (artifact version 1798636791-b5b0, SHA-256 3caf62a9…c76cd02a),
   copied as the page has it. */
/* CIRCUIT CORE v0.2 (core/v2/circuit_core.js)
   ECE 2003 Circuit Analysis Lectures, shared core for shell v05 lectures (C3a and C3b from v3.5.0). Copied from
   core/circuit_core.js v0.1.0, which stays as it is so that the released C1-C7 pages rebuild byte for byte. Kept: the
   complex arithmetic, netlist validation and MNA solver. Added: the DOM builders and number format (one copy, moved
   here from the shell and the KCL kit) and the schematic symbol helpers the lectures draw with.
   Sign conventions (used by every lecture in the series):
     - Every two-terminal element has terminals a and b. Its voltage is v = V(a) - V(b) (a is the + terminal).
     - Its current i is the current entering terminal a, through the element, out of terminal b.
     - So v and i follow the passive sign convention, and p = v*i is the power the element ABSORBS.
     - Voltage source 'V': a is the + terminal. Current source 'I': value J flows through the source from a to b.
   Units: volts, amperes, ohms, siemens, henries, farads, rad/s; drawing in viewBox px.
   Contents: CONSTANTS · COMPLEX ARITHMETIC · NETLIST VALIDATION · MNA SOLVER · NUMBER FORMAT · DOM BUILDERS · SCHEMATIC SYMBOLS */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const CORE_VERSION = '0.2.0';
const GROUND = '0';                       /* name of the reference node (0 V) */
const PIVOT_TOL = 1e-12;                  /* relative pivot size below which the MNA matrix is called singular */
const ZERO_V = 0.005;                     /* V: smaller magnitudes show as 0 (half the last shown digit at 2 decimals) */
const ZERO_I = 0.005;                     /* A: smaller magnitudes show as 0.00 */
const SVG_NS = 'http://www.w3.org/2000/svg';
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const SYM_ZIG_STEP = 15;                  /* px along the resistor between zigzag peaks (long resistor) */
const SYM_ZIG_AMP = 11;                   /* px: zigzag peak offset from the wire (long resistor) */
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────
// ── COMPLEX ARITHMETIC ───────────────────────────────────────────────────────────────────────────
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
// ── END COMPLEX ARITHMETIC ───────────────────────────────────────────────────────────────────────
// ── NETLIST VALIDATION ───────────────────────────────────────────────────────────────────────────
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
// ── END NETLIST VALIDATION ───────────────────────────────────────────────────────────────────────
// ── MNA SOLVER ───────────────────────────────────────────────────────────────────────────────────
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
// ── END MNA SOLVER ───────────────────────────────────────────────────────────────────────────────
// ── NUMBER FORMAT ────────────────────────────────────────────────────────────────────────────────
/** Number with dec decimals, true minus sign, no "−0". */
function num(x, dec) { let s = x.toFixed(dec); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** Volts: whole numbers bare, anything else to 2 decimals; below ZERO_V shows as 0 (no "−0"). */
function fmtV(x) { const v = Math.abs(x) < ZERO_V ? 0 : x; return num(v, Number.isInteger(+v.toFixed(2)) ? 0 : 2); }
/** Amperes to 2 decimals; below ZERO_I shows as 0.00 (no "−0.00"). */
function fmtA(x) { return num(Math.abs(x) < ZERO_I ? 0 : x, 2); }
// ── END NUMBER FORMAT ────────────────────────────────────────────────────────────────────────────
// ── DOM BUILDERS ─────────────────────────────────────────────────────────────────────────────────
/** Element by id. */
const $ = function (id) { return document.getElementById(id); };
/** Build an element in a namespace (null = HTML) with attributes and children (strings become text nodes). */
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); });
  append(e, kids);
  return e;
}
/** Append children (nested arrays flattened; strings and numbers as text; null, undefined and false skipped). */
function append(e, kids) {
  (kids || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) append(e, c);
    else e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  });
  return e;
}
/** HTML element. */
function H(tag, attrs, kids) { return mk(null, tag, attrs, kids); }
/** SVG element. */
function S(tag, attrs, kids) { return mk(SVG_NS, tag, attrs, kids); }
/** MathML element. */
function M(tag, attrs, kids) { return mk(MATHML_NS, tag, attrs, kids); }
/** Replace every child of e. */
function setKids(e, kids) { while (e.firstChild) e.removeChild(e.firstChild); return append(e, kids); }
// ── END DOM BUILDERS ─────────────────────────────────────────────────────────────────────────────
// ── SCHEMATIC SYMBOLS ────────────────────────────────────────────────────────────────────────────
/** Points of a resistor zigzag from (x1, y1) to (x2, y2) along x or y: the last o.lead px of straight wire at the far end,
    o.peaks peaks o.step px apart alternating o.amp px either side of the wire (first to the left or up), the first peak
    o.half0 px from the start (default: centred in the body). */
function zigzagPts(x1, y1, x2, y2, o) {
  const step = o.step || SYM_ZIG_STEP, amp = o.amp || SYM_ZIG_AMP, horiz = y1 === y2, dir = Math.sign(horiz ? x2 - x1 : y2 - y1);
  const len = Math.abs(horiz ? x2 - x1 : y2 - y1), body = len - o.lead, half0 = o.half0 === undefined ? (body - (o.peaks - 1) * step) / 2 : o.half0;
  const at = function (d, off) { return horiz ? [x1 + dir * d, y1 + off] : [x1 + off, y1 + dir * d]; };
  const pts = [at(0, 0)];
  for (let k = 0; k < o.peaks; k++) pts.push(at(half0 + k * step, (k % 2 ? 1 : -1) * amp));
  pts.push(at(body, 0), at(len, 0));
  return pts.map(function (q) { return q[0] + ',' + q[1]; }).join(' ');
}
/** SVG text at (x, y) with children, class (default "tl"), anchor and optional id. */
function svgT(x, y, kids, cls, anchor, id) { return S('text', { x: x, y: y, 'class': cls || 'tl', 'text-anchor': anchor || 'start', id: id || null }, kids); }
const SUB_DY = 5, SUB_SIZE = 13;          /* px: subscript drop and size in SVG labels */
/** SVG subscript (drops SUB_DY px; follow it with svgUp to return to the baseline). */
function svgSub(s) { return S('tspan', { dy: SUB_DY, 'font-size': SUB_SIZE }, [s]); }
/** SVG text back on the baseline after a subscript. */
function svgUp(s, id) { return S('tspan', { dy: -SUB_DY, id: id || null }, [s]); }
/** SVG symbol x with subscript k, then optional text on the baseline: italic x unless upright is set. */
function svgSym(x, k, after, id, upright) { return [upright ? x : S('tspan', { 'font-style': 'italic' }, [x]), svgSub(k), svgUp(after || '', id)]; }
/** HTML italic x with subscript k. */
function hSym(x, k) { return [H('i', {}, [x]), H('sub', {}, [String(k)])]; }
/** HTML upright R with subscript k. */
function hR(k) { return ['R', H('sub', {}, [String(k)])]; }
// ── END SCHEMATIC SYMBOLS ────────────────────────────────────────────────────────────────────────
