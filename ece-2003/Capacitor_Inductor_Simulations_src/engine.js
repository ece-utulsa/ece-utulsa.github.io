/* ═══ ENGINE ═══ exact answers for one capacitor or one inductor. No page code, no stepping, no drift.
   TOC: NAMES · SWITCHED DC SOURCE · SHAPED SOURCE · LOOK-UP · BUILD
   One element, two laws with the same form:
     x = the quantity that cannot jump (v_C, or i_L)      y = K dx/dt (i, or v_L)      K = C or L
     s = K x (charge q, or flux linkage ψ)                p = x y                      w = ½ K x²
   Every value is a function of the settings and the time t, so any control can change at any t. */
const Engine = (() => {
  /* ═══ SWITCHED DC SOURCE ═══ source V_S and R in series; at A the source is in the loop, at B the loop closes without it.
     kind 'C' or 'L'; rb = extra resistance in path B (inductor only); events = [{t, pos}] in time order, first at t = 0. */
  function switched({ kind, vs, r, k, rb = 0, x0 = 0, events, tEnd }) {
    const pieces = []; let x = x0, q = 0, src = 0;
    const w = v => k * v * v / 2;
    events.forEach((ev, n) => {
      const t1 = n + 1 < events.length ? events[n + 1].t : tEnd, on = ev.pos === 'A';
      const rr = r + (on ? 0 : rb), tc = kind === 'C' ? rr * k : k / rr, xf = on ? (kind === 'C' ? vs : vs / r) : 0;
      const a = x, q0 = q, s0 = src;
      const X = d => xf + (a - xf) * Math.exp(-d / tc);
      const charge = d => kind === 'C' ? k * (X(d) - a) : xf * d + (a - xf) * tc * -Math.expm1(-d / tc);   /* ∫ i dt in this piece */
      pieces.push({ t0: ev.t, t1, pos: ev.pos, tc, xf, a, x: X, y: d => k * (xf - X(d)) / tc,
        q: d => q0 + charge(d), src: d => s0 + (on ? vs * charge(d) : 0) });
      const d = t1 - ev.t; x = X(d); q = q0 + charge(d); src = s0 + (on ? vs * charge(d) : 0);
    });
    return finish(pieces, k, tEnd, { w0: w(x0) });
  }

  /* ═══ SHAPED SOURCE ═══ an ideal source right across the element, shape repeating with period T.
     drive 'x': the source sets x and y = K × slope.  drive 'y': the source sets y and x = (area under y)/K, from 0.
     edge = time a jump takes (drive 'x' only; 0 leaves a true jump). duty = fraction of T the pulse is on. */
  function pattern(shape, e, d) {
    if (shape === 'triangle') return [[0, .25, 0, 1], [.25, .75, 1, -1], [.75, 1, -1, 0]];
    if (shape === 'ramp') return [[0, .25, 0, 1], [.25, .5, 1, 1], [.5, .75, 1, 0], [.75, 1, 0, 0]];
    if (shape === 'square') return e ? [[0, e, -1, 1], [e, .5, 1, 1], [.5, .5 + e, 1, -1], [.5 + e, 1, -1, -1]] : [[0, .5, 1, 1], [.5, 1, -1, -1]];
    if (shape === 'pulse') return [[0, e, 0, 1], [e, d, 1, 1], [d, d + e, 1, 0], [d + e, 1, 0, 0]];
    if (shape === 'sawtooth') return [[0, 1 - e, -1, 1], [1 - e, 1, 1, -1]];
    return null;
  }
  function shaped({ shape, peak, T, k, drive, edge = 0, duty = .5, tEnd }) {
    const pieces = [], om = 2 * Math.PI / T, e = drive === 'x' ? edge / T : 0; let x = 0;
    const pat = shape === 'sine' ? [[0, .5, 0, 0], [.5, 1, 0, 0]] : pattern(shape, e, duty).filter(g => g[1] - g[0] > 1e-9);
    for (let n = 0; n * T < tEnd - 1e-12; n++) for (const [a, b, ua, ub] of pat) {
      const t0 = (n + a) * T, t1 = Math.min(tEnd, (n + b) * T), full = (b - a) * T, x0 = x;
      if (t0 >= tEnd - 1e-12) break;
      let u, slope, area;
      if (shape === 'sine') {
        u = d => peak * Math.sin(om * (t0 + d)); slope = d => peak * om * Math.cos(om * (t0 + d));
        area = d => peak / om * (Math.cos(om * t0) - Math.cos(om * (t0 + d)));
      } else {
        const m = peak * (ub - ua) / full;
        u = d => peak * ua + m * d; slope = () => m; area = d => peak * ua * d + m * d * d / 2;
      }
      pieces.push(drive === 'x' ? { t0, t1, x: u, y: d => k * slope(d), slope } : { t0, t1, x: d => x0 + area(d) / k, y: u });
      x = x0 + area(t1 - t0) / k;
    }
    const run = finish(pieces, k, tEnd, { w0: k * pieces[0].x(0) ** 2 / 2 });
    /* places where the driving shape jumps with no edge time: the other quantity would have to be infinite there */
    run.jumps = drive === 'x' ? pieces.slice(1).map((p, n) => ({ t: p.t0, up: Math.sign(p.x(0) - pieces[n].x(pieces[n].t1 - pieces[n].t0)), size: Math.abs(p.x(0) - pieces[n].x(pieces[n].t1 - pieces[n].t0)) })).filter(j => j.size > peak * 1e-6) : [];
    return run;
  }

  /* ═══ LOOK-UP ═══ */
  function finish(pieces, k, tEnd, more) {
    /** Everything at time t. Just after a switch or a jump, the new value counts. */
    const at = t => {
      t = Math.max(0, Math.min(tEnd, t));
      let p = pieces[0]; for (const c of pieces) if (c.t0 <= t + 1e-12) p = c;
      return inside(p, t - p.t0, t);
    };
    const inside = (p, d, t) => {
      const x = p.x(d), y = p.y(d), w = k * x * x / 2, o = { t, x, y, s: k * x, p: x * y, w, piece: p, since: d };
      if (p.q) { o.q = p.q(d); o.src = p.src(d); o.heat = Math.max(0, more.w0 + o.src - w); }
      return o;
    };
    /** Sample points of every piece, both ends included, so a jump is drawn as a jump. */
    const samples = pieces.map(p => { const n = p.t1 - p.t0 > tEnd / 400 ? 60 : 8, L = [];
      for (let j = 0; j <= n; j++) { const f = j / n, d = (p.t1 - p.t0) * (p.tc ? f * f : f); L.push(inside(p, d, p.t0 + d)); } return L; });
    const max = {}, min = {};
    for (const key of ['x', 'y', 's', 'p', 'w']) { max[key] = 0; min[key] = 0; for (const L of samples) for (const o of L) { if (o[key] > max[key]) max[key] = o[key]; if (o[key] < min[key]) min[key] = o[key]; } }
    const big = key => Math.max(max[key], -min[key]);
    return { pieces, at, samples, max, min, big, k, tEnd, jumps: [], ...more };
  }

  /* ═══ BUILD ═══ value from size and material, SI units */
  const EPS0 = 8.8541878128e-12, MU0 = 4e-7 * Math.PI;
  const capacitance = ({ er, area, gap }) => er * EPS0 * area / gap;
  const inductance = ({ mr, n, area, len }) => mr * MU0 * n * n * area / len;
  const flux = ({ mr, n, len }, i) => mr * MU0 * n * i / len;      /* B in the core, tesla */

  return { switched, shaped, capacitance, inductance, flux, EPS0, MU0 };
})();
if (typeof module !== 'undefined') module.exports = Engine;
