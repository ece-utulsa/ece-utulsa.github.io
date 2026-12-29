/* ═══ SPACE ═══ small 3D helper for the Build tab: turn a point, draw a box. Seen from a little above; no perspective. */
const Space = (() => {
  const PITCH = 24 * Math.PI / 180;
  /** x right, y up, z toward the viewer (cm); returns screen x, y and depth. */
  function view(turnDeg, cx, cy, k) {
    const a = turnDeg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(PITCH), sb = Math.sin(PITCH);
    return ([x, y, z]) => { const X = x * ca + z * sa, Z = -x * sa + z * ca; return [cx + k * X, cy - k * (y * cb - Z * sb), y * sb + Z * cb]; };
  }
  const poly = (V, pts) => 'M' + pts.map(p => { const q = V(p); return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L');
  /** Box centred on the y axis: half sizes a (x and z), from y0 to y1. Returns its visible side faces. */
  function box(s, g, V, a, y0, y1, cls, extra = {}) {
    const C = [[-a, -a], [a, -a], [a, a], [-a, a]], seen = [];
    for (let n = 0; n < 4; n++) { const p = C[n], q = C[(n + 1) % 4], out = [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2]; if (V(out)[2] - V([0, 0, 0])[2] > 1e-6) { s('path', { d: poly(V, [[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]]) + 'Z', class: cls, stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...extra }, g); seen.push([p, q]); } }
    s('path', { d: poly(V, C.map(c => [c[0], y1, c[1]])) + 'Z', class: cls, stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-linejoin': 'round', ...extra }, g);
    return seen;
  }
  /** Length mark, so the size stays readable when the picture zooms to fit. k = px per cm. */
  function ruler(s, g, k) { const L = [20, 10, 5, 2, 1, .5].find(q => q * k <= 130) || .5; s('path', { d: `M20 414v-12M20 408h${L * k}M${20 + L * k} 414v-12`, class: 's-ink', 'stroke-width': 3, fill: 'none' }, g); s('text', { x: 28 + L * k, y: 413, 'font-size': 14 }, g, L + ' cm'); }
  return { view, poly, box, ruler };
})();
