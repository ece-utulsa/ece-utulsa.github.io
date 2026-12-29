/* ═══ PLOT ═══ graphs with heavy axes and the numbers outside; each call draws once.
   A frame holds the scales: X(value) and Y(value) give pixels. The curve and the axis numbers use the same scale. */
const Plot = (() => {
  const { s } = Draw, FS = 15;
  /** Round tick values covering a to b, about `want` of them. */
  function ticks(a, b, want) {
    const raw = (b - a) / want || 1, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p, st = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p, out = [];
    for (let v = Math.ceil(a / st - 1e-9) * st; v <= b + st * 1e-9; v += st) out.push(Math.abs(v) < st * 1e-9 ? 0 : v);
    return out;
  }
  /** Short tick text with a true minus. */
  function num(v, d = 4) {
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a)); return num(v / 10 ** e, 3) + '×10' + String(e).replace(/./g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); }
    return String(Number(v.toPrecision(d))).replace('-', '−');
  }
  /** Prepares svg at its own pixel width. o: {H, x:[a,b], y:[a,b], top, bottom, xl, yl, xt, yt, xf, yf, clear, base, W} */
  function frame(svg, o) {
    const W = o.W || Math.max(260, svg.clientWidth || 700), H = o.H, L = o.L || 62, R = W - 16, T = o.top ?? 30, B = o.bottom ?? H - 46;
    if (o.clear !== false) { svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); }
    const X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (R - L), Y = v => B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (B - T);
    const base = o.y[0] < 0 && o.y[1] > 0 ? Y(0) : B, xs = o.xt || ticks(o.x[0], o.x[1], W < 480 ? 4 : 8), ys = o.yt || ticks(o.y[0], o.y[1], 4);
    const g = s('g', {}, svg);
    s('path', { d: `M${L} ${T}V${B}M${L} ${base}H${R}`, class: 'axis' }, g);
    for (const v of ys) { s('path', { d: `M${L - 7} ${Y(v)}H${L}`, class: 'tick' }, g); s('text', { x: L - 11, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': FS }, g, (o.yf || num)(v)); }
    if (o.xnum !== false) for (const v of xs) { s('path', { d: `M${X(v)} ${B}v7`, class: 'tick' }, g); s('text', { x: X(v), y: B + 22, 'text-anchor': 'middle', 'font-size': FS }, g, (o.xf || num)(v)); }
    if (base !== B && o.xnum !== false) s('path', { d: `M${L} ${B}H${R}`, class: 'tick' }, g);
    if (o.xl) s('text', { x: (L + R) / 2, y: B + 41, 'text-anchor': 'middle', 'font-size': FS, 'font-weight': 700 }, g, o.xl);
    if (o.yl) s('text', { x: 4, y: T - 13, 'font-size': FS, 'font-weight': 700 }, g, o.yl);
    return { svg, W, H, L, R, T, B, X, Y, base, xv: p => o.x[0] + (p - L) / (R - L) * (o.x[1] - o.x[0]) };
  }
  /** Curve through [x, y] pairs; NaN lifts the pen. */
  function curve(F, xs, ys, cls, w = 4, dash) {
    let d = '', up = true;
    for (let i = 0; i < xs.length; i++) { const y = ys[i]; if (!Number.isFinite(y)) { up = true; continue; } d += (up ? 'M' : 'L') + F.X(xs[i]).toFixed(1) + ' ' + F.Y(y).toFixed(1); up = false; }
    return s('path', { d, class: 'trace s-' + cls, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': '9 6' } : {}) }, F.svg);
  }
  /** Many points drawn as one curve: each pixel column keeps its lowest and highest value. */
  function dense(F, n, x, y, cls, w) {
    const cols = Math.max(2, Math.floor(F.R - F.L)); if (n <= 2 * cols) return curve(F, Array.from({ length: n }, (_, i) => x(i)), Array.from({ length: n }, (_, i) => y(i)), cls, w);
    const px = [], py = [];
    for (let c = 0; c < cols; c++) { const a = Math.floor(c * n / cols), b = Math.max(a + 1, Math.floor((c + 1) * n / cols)); let lo = a, hi = a; for (let i = a; i < b; i++) { if (y(i) < y(lo)) lo = i; if (y(i) > y(hi)) hi = i; } for (const i of lo < hi ? [lo, hi] : [hi, lo]) { px.push(x(i)); py.push(y(i)); } }
    return curve(F, px, py, cls, w);
  }
  /** One spectrum line with a round head. */
  function stem(F, x, y, cls, w = 5, dx = 0) {
    const px = F.X(x) + dx, py = F.Y(y), g = s('g', {}, F.svg);
    s('path', { d: `M${px} ${F.base}V${py}`, class: 's-' + cls, 'stroke-width': w }, g); s('circle', { cx: px, cy: py, r: w * .95 + 1, class: 'f-' + cls }, g);
    return g;
  }
  return { ticks, num, frame, curve, dense, stem };
})();
