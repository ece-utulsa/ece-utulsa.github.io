/* ═══ SURFACE ═══ a 3D surface on a canvas: farthest patches first. Drawn once per change or drag, never on a clock. */
const Surface = (() => {
  /* ═══ COLORS ═══ the same seven scales as today's tool */
  const MAPS = {
    'Purple, green, yellow': [[0, '#440154'], [.19, '#424086'], [.38, '#2c728e'], [.56, '#1fa088'], [.75, '#5ec962'], [1, '#fde725']],
    'Rainbow': [[0, '#000083'], [.125, '#003caa'], [.375, '#05ffff'], [.625, '#ffff00'], [.875, '#fa0000'], [1, '#800000']],
    'Blue, yellow, red': [[0, '#0c3383'], [.25, '#0a88ba'], [.5, '#f2d338'], [.75, '#f28f38'], [1, '#d91e1e']],
    'Black, red, yellow': [[0, '#000000'], [.3, '#e60000'], [.6, '#ffd200'], [1, '#ffffff']],
    'Blue to red': [[0, '#0000ff'], [1, '#ff0000']],
    'Blue, grey, red': [[0, '#050aac'], [.35, '#6a89f7'], [.5, '#bebebe'], [.6, '#dcaa84'], [.7, '#e6915a'], [1, '#b20a1c']],
    'Earth': [[0, '#000082'], [.1, '#00b4b4'], [.2, '#28d228'], [.4, '#e6e632'], [.6, '#784614'], [1, '#ffffff']]
  };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const table = name => { const M = MAPS[name].map(([p, c]) => [p, hex(c)]), T = []; for (let i = 0; i <= 255; i++) { const v = i / 255; let k = 1; while (k < M.length - 1 && M[k][0] < v) k++; const [a, A] = M[k - 1], [b, B] = M[k], f = (v - a) / (b - a); T.push(A.map((q, j) => Math.round(q + (B[j] - q) * f))); } return T; };
  const LEVELS = 10;
  /** Ring and dome follow their own shape, so the rim is smooth instead of stepped. Same surface as the formula. */
  function round(kind, p, xr, yr, n) {
    const px = [], py = [], z = [], T = 2 * Math.PI;
    for (let i = 0; i <= n; i++) { const X = [], Y = [], Z = []; for (let j = 0; j <= 2 * n; j++) {
      const a = T * j / (2 * n), b = kind === 'torus' ? T * i / n : Math.PI / 2 * i / n, r = kind === 'torus' ? p.R + p.r * Math.cos(b) : p.R * Math.cos(b), x = r * Math.cos(a), y = r * Math.sin(a), h = (kind === 'torus' ? p.r : p.R) * Math.sin(b);
      X.push(x); Y.push(y); Z.push(x >= xr[0] - 1e-9 && x <= xr[1] + 1e-9 && y >= yr[0] - 1e-9 && y <= yr[1] + 1e-9 ? h : NaN); } px.push(X); py.push(Y); z.push(Z); }
    return { x: xr, y: yr, px, py, z, equal: true, reasons: [] };
  }
  /** g = {x,y,z,mirror,equal}, view = {az,el,zoom,px,py}, o = {map,contours,wire}. Returns the projected points for the read-out. */
  function draw(cv, g, view, o) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(280, cv.clientWidth), H = Math.round(Math.max(340, Math.min(510, W * .66)));
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    const c = cv.getContext('2d'), css = getComputedStyle(cv), ink = css.color; c.scale(dpr, dpr);
    const S = getComputedStyle(document.documentElement); c.clearRect(0, 0, W, H); c.fillStyle = getComputedStyle(cv.closest('section')).backgroundColor; c.fillRect(0, 0, W, H);
    let lo = Infinity, hi = -Infinity; for (const r of g.z) for (const v of r) if (v === v) { if (v < lo) lo = v; if (v > hi) hi = v; }
    if (g.mirror) lo = -hi; if (lo === Infinity) return null; if (hi === lo) { hi += 1; lo -= 1; }
    const gx = (i, j) => g.px ? g.px[i][j] : g.x[j], gy = (i, j) => g.py ? g.py[i][j] : g.y[i];
    const xa = g.x[0], xb = g.x.at(-1), ya = g.y[0], yb = g.y.at(-1), mid = (a, b) => (a + b) / 2, big = Math.max(xb - xa, yb - ya);
    const kx = g.equal ? 2 / big : 2 / (xb - xa), ky = g.equal ? 2 / big : 2 / (yb - ya), kz = g.equal ? 2 / big : 1.5 / (hi - lo);
    const ca = Math.cos(view.az), sa = Math.sin(view.az), ce = Math.cos(view.el), se = Math.sin(view.el), k = Math.min(W * .27, H * .31) * view.zoom, cx = W * .47 + view.px, cy = H * .47 + view.py, D = 6;
    const P = (x, y, z) => { const a = (x - mid(xa, xb)) * kx, b = (y - mid(ya, yb)) * ky, q = (z - mid(lo, hi)) * kz, r = a * ca + b * sa, d = -a * sa + b * ca, dep = d * ce - q * se, up = d * se + q * ce, f = D / (D + dep); return [cx + r * k * f, cy - up * k * f, dep]; };
    /* box: floor grid and three heavy axes, placed on the edges nearest the reader */
    const seg = (a, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
    const st = (a, b, n) => { const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), m = s / p, q = (m <= 1.5 ? 1 : m <= 3.5 ? 2 : m <= 7.5 ? 5 : 10) * p, R = []; for (let i = Math.ceil(a / q - 1e-9); i * q <= b + q * 1e-9; i++) R.push(i * q); return R; };
    const grid = S.getPropertyValue('--none') || getComputedStyle(cv.parentNode.querySelector('button')).borderTopColor, floor = view.el >= 0 ? lo : hi, tx = st(xa, xb, 5), ty = st(ya, yb, 5), tz = st(lo, hi, 4);
    for (const x of tx) seg(P(x, ya, floor), P(x, yb, floor), grid, 1.2); for (const y of ty) seg(P(xa, y, floor), P(xb, y, floor), grid, 1.2);
    const nearY = P(mid(xa, xb), ya, floor)[2] < P(mid(xa, xb), yb, floor)[2] ? ya : yb, nearX = P(xa, mid(ya, yb), floor)[2] < P(xb, mid(ya, yb), floor)[2] ? xa : xb;
    const corner = [[xa, ya], [xa, yb], [xb, ya], [xb, yb]].map(q => [q, P(q[0], q[1], lo)[0]]).sort((a, b) => a[1] - b[1])[0][0];
    seg(P(xa, nearY, floor), P(xb, nearY, floor), ink, 3); seg(P(nearX, ya, floor), P(nearX, yb, floor), ink, 3); seg(P(...corner, lo), P(...corner, hi), ink, 3);
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; const cen = P(mid(xa, xb), mid(ya, yb), floor);
    const lab = (p, t, gap, big) => { const dx = p[0] - cen[0], dy = p[1] - cen[1], L = Math.hypot(dx, dy) || 1; c.font = `${big ? 'italic 700 20px Cambria Math, Cambria, Georgia, serif' : '600 14px Figtree, Segoe UI, Arial, sans-serif'}`; c.fillText(t, p[0] + dx / L * gap, p[1] + dy / L * gap); };
    for (const x of tx) lab(P(x, nearY, floor), Plot.num(x), 17); for (const y of ty) lab(P(nearX, y, floor), Plot.num(y), 17);
    lab(P(mid(xa, xb), nearY, floor), 'x', 40, true); lab(P(nearX, mid(ya, yb), floor), 'y', 40, true);
    c.textAlign = 'right'; c.font = '600 14px Figtree, Segoe UI, Arial, sans-serif'; for (const z of tz) { const p = P(...corner, z); c.fillText(Plot.num(z), p[0] - 9, p[1]); } const zt = P(...corner, hi); c.font = 'italic 700 20px Cambria Math, Cambria, Georgia, serif'; c.fillText('z', zt[0] - 6, zt[1] - 18);
    /* patches */
    const T = table(o.map), Q = [], pts = [], n = g.z[0].length, m = g.z.length, lv = Array.from({ length: LEVELS }, (_, i) => lo + (hi - lo) * (i + .5) / LEVELS);
    const col = v => { const q = T[Math.max(0, Math.min(255, Math.round((v - lo) / (hi - lo) * 255)))]; return q; };
    for (const sg of g.mirror ? [1, -1] : [1]) {
      const V = g.z.map((r, i) => r.map((z, j) => z === z ? P(gx(i, j), gy(i, j), sg * z) : null));
      for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (V[i][j]) pts.push([V[i][j][0], V[i][j][1], gx(i, j), gy(i, j), sg * g.z[i][j], V[i][j][2]]);
      for (let i = 0; i < m - 1; i++) for (let j = 0; j < n - 1; j++) { const a = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].filter(q => V[q[0]][q[1]]); if (a.length < 3) continue; const v = a.map(q => V[q[0]][q[1]]), z = a.map(q => sg * g.z[q[0]][q[1]]); Q.push({ v, z, at: a, d: v.reduce((s, q) => s + q[2], 0) / v.length, mean: z.reduce((s, q) => s + q, 0) / z.length }); }
    }
    Q.sort((a, b) => b.d - a.d); c.lineJoin = 'round';
    const cuts = q => { const R = []; for (const L of lv) { const w = []; for (let e = 0; e < q.v.length; e++) { const f = (e + 1) % q.v.length, A = q.z[e], B = q.z[f]; if ((A < L) !== (B < L)) { const t = (L - A) / (B - A); w.push([e, f, t]); } } if (w.length >= 2) R.push([L, w]); } return R; };
    if (o.contours) for (const q of Q) for (const [L, w] of cuts(q)) { const p = w.slice(0, 2).map(([e, f, t]) => P(gx(...q.at[e]) + (gx(...q.at[f]) - gx(...q.at[e])) * t, gy(...q.at[e]) + (gy(...q.at[f]) - gy(...q.at[e])) * t, floor)); seg(p[0], p[1], `rgb(${col(L)})`, 2.6); }
    for (const q of Q) {
      const a = q.v[0], b = q.v[1], e = q.v[q.v.length - 1]; c.beginPath(); q.v.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
      const rgb = col(q.mean); if (o.wire) { c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 1.3; c.stroke(); }
      else { const cr = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]), len = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, sh = .82 + .18 * Math.min(1, Math.abs(cr) / len); c.fillStyle = `rgb(${rgb.map(v => Math.round(v * sh))})`; c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = .8; c.stroke(); }
      if (o.contours) for (const [, w] of cuts(q)) { const p = w.slice(0, 2).map(([s, f, t]) => [q.v[s][0] + (q.v[f][0] - q.v[s][0]) * t, q.v[s][1] + (q.v[f][1] - q.v[s][1]) * t]); seg(p[0], p[1], ink, 1.8); }
    }
    /* colour bar */
    const bx = W - 62, by = H * .2, bh = H * .6, gr = c.createLinearGradient(0, by + bh, 0, by); for (let i = 0; i <= 20; i++) gr.addColorStop(i / 20, `rgb(${T[Math.round(i / 20 * 255)]})`);
    c.fillStyle = gr; c.fillRect(bx, by, 16, bh); c.strokeStyle = ink; c.lineWidth = 1.5; c.strokeRect(bx, by, 16, bh); c.fillStyle = ink; c.textAlign = 'left'; c.font = '600 13px Figtree, Segoe UI, Arial, sans-serif'; for (const z of tz) c.fillText(Plot.num(z), bx + 21, by + bh - (z - lo) / (hi - lo) * bh);
    return { pts, lo, hi };
  }
  return { draw, round, MAPS };
})();
