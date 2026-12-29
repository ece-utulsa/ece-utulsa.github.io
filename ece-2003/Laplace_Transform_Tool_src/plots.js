/* ═══ PLOTS ═══ f(t) against time, and the s-plane. Drawn once per change; nothing runs in between.
   TOC: AXES · TIME PLOT · S-PLANE */
const Plots = (() => {
  const { s, sText } = Draw, E = LaplaceEngine;
  const SAMPLES = 420, PER_SWING = 26, SAMPLES_MAX = 7000;   /* points along a curve; more when it swings fast */
  const FONT = 15;                                           /* tick numbers, px in the drawing */
  const SUPS = { '-': '⁻', '−': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).replace(/./g, c => SUPS[c]);

  /* ═══ AXES ═══ */
  const nice = x => { const p = 10 ** Math.floor(Math.log10(x) + 1e-9), k = x / p; return (k <= 1.001 ? 1 : k <= 2.001 ? 2 : k <= 5.001 ? 5 : 10) * p; };
  const label = (v, step) => { const d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9)); return (+v.toFixed(d)).toFixed(d).replace('-', '−').replace(/^−?0(\.0*)?$/, '0').replace(/^(−?)(\d{5,})$/, (_, a, b) => a + b.replace(/\B(?=(\d{3})+$)/g, ',')); };
  /** Time unit that keeps the tick numbers short. */
  const unit = T => T >= .5 ? [1, 's'] : T >= .5e-3 ? [1e-3, 'ms'] : T >= .5e-6 ? [1e-6, 'µs'] : [1e-9, 'ns'];
  /** Power of ten taken out of the vertical numbers when they are tiny or huge. */
  const scale = m => { if (!m || (m >= .05 && m < 1e5)) return 0; return Math.floor(Math.log10(m) / 3 + 1e-9) * 3; };
  /** Room for every value, with 0 in view. */
  function limits(fns, T, wmax, impulses) {
    let lo = 0, hi = 0; const n = count(T, wmax);
    for (const f of fns) for (let i = 0; i <= n; i++) { const v = f(T * i / n); if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    if (hi - lo === 0) hi = 1;
    if (impulses && impulses.some(x => x.c < 0)) lo = Math.min(lo, -(hi - lo) * .5);
    if (impulses && impulses.some(x => x.c > 0)) hi = Math.max(hi, (hi - lo) * .5);
    const pad = (hi - lo) * .1; return [lo < 0 ? lo - pad : 0, hi > 0 ? hi + pad : 0];
  }
  const count = (T, w) => Math.min(SAMPLES_MAX, Math.max(SAMPLES, Math.ceil(PER_SWING * T * (w || 0) / (2 * Math.PI))));

  /* ═══ TIME PLOT ═══ */
  /** o: {T, y:[lo,hi], wmax, curves:[{f, cls, dash, thin}], jumps:[t], impulses:[{t,c,text}], start, end, name, unit, cls} */
  function time(svg, o) {
    const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number), L = 66, R = W - 22, Tp = 30, B = H - 34;
    const [lo, hi] = o.y, X = t => L + (R - L) * t / o.T, Y = v => B - (B - Tp) * (v - lo) / (hi - lo), zeroY = Y(0);
    svg.replaceChildren();
    const clip = svg.id + 'Clip', defs = s('defs', {}, svg), cp = s('clipPath', { id: clip }, defs); s('rect', { x: L, y: Tp - 8, width: R - L + 6, height: B - Tp + 16 }, cp);
    /* axes and numbers */
    s('path', { d: `M${L} ${B + 6}V8M${L - 6} ${zeroY}H${R + 14}`, class: 'axis' }, svg);
    s('path', { d: `M${L - 7} 18L${L} 3L${L + 7} 18ZM${R + 6} ${zeroY - 7}L${R + 20} ${zeroY}L${R + 6} ${zeroY + 7}Z`, class: 'f-ink' }, svg);
    const [u, un] = unit(o.T), st = nice(o.T / u / 6.5);
    for (let n = 1; n * st * u <= o.T * 1.0001; n++) { const x = X(n * st * u); s('path', { d: `M${x} ${zeroY - 6}v12`, class: 'tick' }, svg); s('text', { x, y: B + 22, 'text-anchor': 'middle', 'font-size': FONT }, svg, label(n * st, st)); }
    const m = Math.max(Math.abs(lo), Math.abs(hi)), e = scale(m), k = 10 ** e, sy = nice((hi - lo) / k / 5.6);
    for (let n = Math.ceil(lo / k / sy - 1e-9); n * sy <= hi / k * 1.0001; n++) { const y = Y(n * sy * k); if (y < Tp - 2) continue; s('path', { d: `M${L - 6} ${y}h12`, class: 'tick' }, svg); s('text', { x: L - 11, y: y + 5, 'text-anchor': 'end', 'font-size': FONT }, svg, label(n * sy, sy)); }
    const nm = s('text', { x: L + 14, y: 18, 'font-size': 18, 'font-weight': 700, class: 'f-' + o.cls }, svg); const it = 'font-style:italic;font-family:Cambria Math,Cambria,Georgia,serif';
    s('tspan', { style: it }, nm, o.name[0]); if (o.name[1]) { s('tspan', { dy: 5, 'font-size': 13 }, nm, o.name[1]); s('tspan', { dy: -5 }, nm, '(t)'); } else s('tspan', {}, nm, '(t)');
    if (o.unit) s('tspan', { 'font-size': 15 }, nm, ', ' + (e ? `×10${sup(e)} ` : '') + o.unit); else if (e) s('tspan', { 'font-size': 15 }, nm, `, ×10${sup(e)}`);
    s('text', { x: R + 12, y: zeroY > B - 20 ? zeroY - 13 : zeroY + (B + 22 - zeroY < 40 ? -13 : 24), 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700 }, svg, 't, ' + un);
    /* where it ends up */
    if (o.end != null && o.end >= lo && o.end <= hi) { const y = Y(o.end); if (Math.abs(y - zeroY) > 3) { s('path', { d: `M${L} ${y}H${R}`, class: 's-ink', 'stroke-width': 4, 'stroke-dasharray': '9 6', fill: 'none' }, svg); } o.endY = y; }
    /* curves */
    const n = count(o.T, o.wmax), jumps = (o.jumps || []).filter(t => t > 0 && t < o.T), g = s('g', { 'clip-path': `url(#${clip})` }, svg);
    for (const c of o.curves) {
      const ts = []; for (let i = 0; i <= n; i++) ts.push(o.T * i / n); for (const j of jumps) ts.push(j - o.T * 1e-9, j); ts.sort((a, b) => a - b);
      let d = ''; const far = 4 * H; for (const t of ts) { const v = c.f(t); if (!Number.isFinite(v)) continue; const y = Math.max(-far, Math.min(far, Y(v))); d += (d ? 'L' : 'M') + X(t).toFixed(1) + ' ' + y.toFixed(1); }
      s('path', { d, class: 's-' + c.cls, fill: 'none', 'stroke-width': c.dash ? 4 : 5, 'stroke-linejoin': 'round', ...(c.dash ? { 'stroke-dasharray': '10 7' } : {}) }, g);
    }
    for (const i of o.impulses || []) if (i.t <= o.T) {
      const top = Y(i.c > 0 ? hi * .78 : lo * .78), x = X(i.t), dir = i.c > 0 ? 1 : -1;
      s('path', { d: `M${x} ${zeroY}V${top + dir * 12}`, class: 's-' + o.cls, 'stroke-width': 6 }, svg); s('path', { d: `M${x} ${top - dir * 4}L${x - 9} ${top + dir * 14}H${x + 9}Z`, class: 'f-' + o.cls }, svg);
      s('text', { x: x + 14, y: top + 8, 'font-size': 16, 'font-weight': 700, class: 'f-' + o.cls }, svg, i.text);
    }
    /* labels of the start and the end go where no curve, axis or number is */
    const pts = o.curves.flatMap(c => Array.from({ length: 240 }, (_, i) => { const t = o.T * i / 239; return [X(t), Y(c.f(t))]; }));
    const put = (text, places, anchor) => {
      const w = 9.6 * text.length; let best = null;
      places.forEach(([x, y], i) => { const x0 = anchor === 'end' ? x - w : x, x1 = x0 + w, y0 = y - 15, y1 = y + 5; let bad = i * .4 + pts.filter(p => p[0] > x0 - 4 && p[0] < x1 + 4 && p[1] > y0 - 3 && p[1] < y1 + 3).length * 3; if (y0 < zeroY + 3 && y1 > zeroY - 3) bad += 20; if (y1 > B + 6 || y0 < 24) bad += 30; if (x1 > R - 34 && Math.abs(y - (zeroY > B - 20 ? zeroY - 13 : zeroY + 24)) < 22) bad += 12; if (!best || bad < best.bad) best = { bad, x, y }; });
      if (best.bad > 8) return;   /* no clear spot: the line under the answer says it anyway */
      s('text', { x: best.x, y: best.y, 'text-anchor': anchor, 'font-size': 16, 'font-weight': 700, class: 'f-ink' }, svg, text);
    };
    if (o.end != null && o.endY != null) put(`ends at ${o.endText}`, [0, 70, 140, 220].flatMap(d => [-12, 24, -32, 42].map(k => [R - 4 - d, o.endY + k])), 'end');
    if (o.start != null) { const y = Y(o.start); s('circle', { cx: L, cy: y, r: 7, class: 'f-ink' }, svg); put(`starts at ${o.startText}`, [14, 50].flatMap(d => [-12, 24, -30, 42].map(k => [L + d, y + k])), 'start'); }
  }

  /* ═══ S-PLANE ═══ */
  /** Picture range that shows every pole with room to move. */
  function planeRange(poles, W, H) {
    const re = Math.max(0, ...poles.map(p => Math.abs(p.re))), im = Math.max(0, ...poles.map(p => Math.abs(p.im)));
    const kx = re ? W * .5 / (re * 1.35) : Infinity, ky = im ? (H / 2 - 16) / (im * 1.3) : Infinity;
    let k = Math.min(kx, ky); if (!Number.isFinite(k)) k = W * .5 / 3;
    const right = poles.some(p => p.re > 0), left = poles.some(p => p.re < 0);
    return { k, ox: W * (right && !left ? .36 : right ? .5 : .62), oy: H / 2, W, H };
  }
  /** poles: [{re, im, m, gone, drag, i}] with im ≥ 0; draws a pair as two crosses. Returns the handles. */
  function plane(svg, poles, G) {
    const { k, ox, oy, W, H } = G; svg.replaceChildren();
    s('rect', { x: 4, y: 4, width: ox - 4, height: H - 8, class: 'lhp' }, svg); s('rect', { x: ox, y: 4, width: W - ox - 4, height: H - 8, class: 'rhp' }, svg);
    s('text', { x: 14, y: H - 14, 'font-size': 16, 'font-weight': 700, class: 'f-green' }, svg, 'stable: dies out'); s('text', { x: W - 14, y: H - 14, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700, class: 'f-red' }, svg, 'unstable: grows');
    s('path', { d: `M8 ${oy}H${W - 10}M${ox} ${H - 6}V10`, class: 'axis' }, svg);
    s('path', { d: `M${W - 22} ${oy - 7}L${W - 7} ${oy}L${W - 22} ${oy + 7}ZM${ox - 7} 20L${ox} 5L${ox + 7} 20Z`, class: 'f-ink' }, svg);
    const st = nice(72 / k), stY = nice(44 / k), e = scale(Math.max(ox, W - ox) / k), p10 = 10 ** e, near = (x, y) => poles.some(p => Math.abs(ox + k * p.re - x) < 26 && (Math.abs(oy - k * p.im - y) < 18 || Math.abs(oy + k * p.im - y) < 18));
    for (let n = Math.ceil((22 - ox) / (k * st)); ox + n * st * k < W - 74; n++) if (n) { const x = ox + n * st * k; s('path', { d: `M${x} ${oy - 6}v12`, class: 'tick' }, svg); s('text', { x, y: oy + (near(x, oy + 16) || near(x, oy) ? 37 : 22), 'text-anchor': 'middle', 'font-size': FONT }, svg, label(n * st / p10, st / p10)); }
    for (let n = Math.ceil(-(H / 2 - 22) / (k * stY)); oy - n * stY * k > 34; n++) if (n) { const y = oy - n * stY * k, t = label(Math.abs(n * stY / p10), stY / p10); s('path', { d: `M${ox - 6} ${y}h12`, class: 'tick' }, svg); s('text', { x: ox + 12, y: y + 5, 'font-size': FONT }, svg, (n < 0 ? '−j' : 'j') + t); }
    const f10 = e ? `×10${sup(e)} ` : ''; s('text', { x: W - 12, y: oy - 13, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700 }, svg, `σ, ${f10}Np/s`); const crowd = poles.some(p => p.im > 0 && oy - k * p.im < 48 && p.re <= 0 && k * p.re > -150); s('text', { x: ox + (crowd ? 14 : -14), y: 20, 'text-anchor': crowd ? 'start' : 'end', 'font-size': 16, 'font-weight': 700 }, svg, `jω, ${f10}rad/s`);
    const out = [];
    poles.forEach((p, i) => { for (const sg of p.im > 0 ? [1, -1] : [1]) {
      const x = ox + k * p.re, y = oy - k * p.im * sg, z = 9;
      const g = s('g', { class: p.drag ? 'pole drag' : 'pole', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, ...(p.drag ? { tabindex: sg > 0 ? 0 : -1, role: 'slider', 'aria-label': p.im > 0 ? 'Pole pair' : 'Pole', 'aria-valuenow': +p.re.toPrecision(4), 'aria-valuetext': p.text } : {}) }, svg);
      s('circle', { r: 21, class: 'halo' }, g); if (p.gone) s('circle', { r: 15, class: 'ring' }, g);
      s('path', { d: `M${-z} ${-z}L${z} ${z}M${-z} ${z}L${z} ${-z}`, class: 'cross' }, g);
      if (p.m > 1) s('text', { x: 14, y: -12, 'font-size': 17, 'font-weight': 700 }, g, '×' + p.m);
      out.push({ g, i, sign: sg });
    } });
    return out;
  }
  return { time, plane, planeRange, limits, nice, label };
})();
if (typeof module !== 'undefined') module.exports = Plots;
