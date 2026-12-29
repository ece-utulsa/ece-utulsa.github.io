/* ═══ PLOT ═══ draws the 2D figure once per change. Each unit gets its own pane, so volts and amps never share a scale.
   TOC: NUMBERS · THIN · FIGURE · EXPORT */
const Plot = (() => {
  const { s, h } = Draw;
  const PRE = { '-12': 'p', '-9': 'n', '-6': 'µ', '-3': 'm', 0: '', 3: 'k', 6: 'M', 9: 'G' };
  const UNIT = { V: 'V', A: 'A', W: 'W', s: 's' };
  /* ═══ NUMBERS ═══ */
  const nice = x => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
  /** Scale for an axis: {k, suffix}. 0.005 A becomes 5 with "mA"; a plain axis gets ×10ⁿ only when it must. */
  function scale(lo, hi, unit) {
    const big = Math.max(Math.abs(lo), Math.abs(hi)) || 1, e = Math.floor(Math.log10(big * 1.0001) / 3) * 3;
    if (unit) { const q = Math.max(-12, Math.min(9, e)); return { k: 10 ** q, unit: PRE[q] + unit }; }
    if (big >= 1e5 || big < 1e-2) return { k: 10 ** e, unit: '×10' + [...String(e)].map(c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('') };
    return { k: 1, unit: '' };
  }
  const num = v => String(Number(v.toPrecision(5)) + 0).replace('-', '−');
  /** Tick positions and labels for an axis from lo to hi, about gap pixels apart. */
  function ticks(lo, hi, px, gap, k) {
    const st = nice((hi - lo) / k * gap / px), out = [];
    for (let n = Math.ceil(lo / k / st - 1e-9); n * st <= hi / k + st * 1e-9 && out.length < 60; n++) out.push([n * st * k, num(n * st)]);
    return { list: out, step: st * k };
  }
  /* ═══ THIN ═══ at most four points for each pixel column, so 60,000 samples draw as fast as 2,000 */
  function thin(x, y, X, Y, top, bot) {
    const clamp = v => Math.max(top - 4000, Math.min(bot + 4000, v));
    let d = '', pen = false, col = null, a = null;
    const put = (px, py) => { d += (pen ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1); pen = true; };
    const flush = () => { if (!a) return; const P = [a.first, a.lo, a.hi, a.last].sort((p, q) => p[2] - q[2]); let was = -1; for (const p of P) if (p[2] !== was) { put(p[0], p[1]); was = p[2]; } a = null; };
    for (let i = 0; i < x.length; i++) {
      if (y[i] !== y[i]) { flush(); pen = false; col = null; continue; }
      const px = X(x[i]), py = clamp(Y(y[i])), c = Math.floor(px), p = [px, py, i];
      if (c !== col) { flush(); col = c; a = { first: p, last: p, lo: p, hi: p }; }
      else { a.last = p; if (py < a.lo[1]) a.lo = p; if (py > a.hi[1]) a.hi = p; }
    }
    flush();
    return d;
  }
  /* ═══ FIGURE ═══ */
  /** Text where v_C or omega_d carries a real subscript. */
  function rich(attrs, parent, label) {
    const t = s('text', attrs, parent), parts = String(label).split(/_([A-Za-z0-9]+)/), f = attrs['font-size'];
    parts.forEach((q, i) => { if (q === '') return; const down = i % 2 === 1, after = i > 1 && !down; s('tspan', { ...(down ? { dy: f * .22, 'font-size': f * .74 } : after ? { dy: -f * .22 } : {}) }, t, q); });
    return t;
  }
  let count = 0;
  /** m = {x:{lo,hi,name,unit,label}, panes:[{unit,lo,hi,label,items}], title, st}. item = {x,y,cls|hex,label,dash,points} */
  function draw(svg, m) {
    count++;
    const W = Math.max(300, Math.round(svg.clientWidth || svg.parentNode.clientWidth - 16)), st = m.st, F = st.font, all = m.panes.flatMap(p => p.items), LF = st.legendFont, wide = t => t.length * LF * .56 + 44, rows = st.legend && st.legendPos === 'above' ? Math.ceil(all.reduce((q, i) => q + wide(i.label) + 10, 0) / (W - 20)) : 0;
    const H = Math.round(Math.max(330, Math.min(560, W * .62), 95 + rows * (LF + 8) + m.panes.length * 126));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
    if (st.bg) s('rect', { x: 0, y: 0, width: W, height: H, fill: st.bg }, svg);
    if (st.border > 0) s('rect', { x: st.border / 2, y: st.border / 2, width: W - st.border, height: H - st.border, fill: 'none', class: 's-ink', 'stroke-width': st.border }, svg);
    let top = 12;
    if (m.title) { top += st.titleFont; s('text', { x: W / 2, y: top, 'text-anchor': 'middle', 'font-size': st.titleFont, 'font-weight': 700 }, svg, m.title); top += st.legend && st.legendPos === 'above' ? 6 : 20; }
    const entry = (it, x, y, g) => { if (it.points) s('circle', { cx: x + 14, cy: y - LF * .35, r: 5.5, ...paint(it, 'f') }, g); else s('path', { d: `M${x} ${y - LF * .35}h28`, ...paint(it, 's'), 'stroke-width': 4, fill: 'none', ...dash(it) }, g); rich({ x: x + 35, y, 'font-size': LF, 'font-weight': 600 }, g, it.label); };
    if (st.legend && all.length && st.legendPos === 'above') {
      let x = 14, y = top + LF + 2; for (const it of all) { const w = wide(it.label); if (x + w > W - 6 && x > 14) { x = 14; y += LF + 8; } entry(it, x, y, svg); x += w + 10; } top = y + 20;
    }
    const L = 78, R = 20, B = 16 + F * 2.5, gap = 16, n = m.panes.length, PH = (H - top - B - gap * (n - 1)) / n, PW = W - L - R;
    const X = v => L + (v - m.x.lo) / (m.x.hi - m.x.lo) * PW, sx = scale(m.x.lo, m.x.hi, m.x.unit), tx = ticks(m.x.lo, m.x.hi, PW, 92, sx.k), geo = [];
    const line = st.gridColor ? { stroke: st.gridColor } : { style: 'stroke:var(--line)' };
    m.panes.forEach((p, i) => {
      const y0 = top + i * (PH + gap), y1 = y0 + PH, Y = v => y1 - (v - p.lo) / (p.hi - p.lo) * PH, sy = scale(p.lo, p.hi, UNIT[p.unit]), ty = ticks(p.lo, p.hi, PH, PH < 170 ? 27 : 46, sy.k), id = `clip${count}_${i}`;
      const cp = s('clipPath', { id }, s('defs', {}, svg)); s('rect', { x: L, y: y0, width: PW, height: PH }, cp);
      const minor = (T, lo, hi, f) => { if (st.minor) for (let v = Math.ceil(lo / (T.step / 5)) * T.step / 5; v <= hi; v += T.step / 5) f(v); };
      const G = s('g', { ...line, 'stroke-width': st.gridW }, svg);
      minor(tx, m.x.lo, m.x.hi, v => s('path', { d: `M${X(v)} ${y0}V${y1}`, 'stroke-width': st.gridW / 2 }, G)); minor(ty, p.lo, p.hi, v => s('path', { d: `M${L} ${Y(v)}H${W - R}`, 'stroke-width': st.gridW / 2 }, G));
      if (st.grid) { for (const [v] of tx.list) s('path', { d: `M${X(v)} ${y0}V${y1}` }, G); for (const [v] of ty.list) s('path', { d: `M${L} ${Y(v)}H${W - R}` }, G); }
      const ax = Math.max(L, Math.min(W - R, X(0))), ay = Math.max(y0, Math.min(y1, Y(0))), aw = st.axisW;
      if (aw > 0) { /* heavy with an arrow only where it really is zero; otherwise a thin edge */
        const hz = p.lo <= 0 && p.hi >= 0, vz = m.x.lo <= 0 && m.x.hi >= 0;
        s('path', { d: `M${L} ${hz ? ay : y1}H${W - R + (hz ? 4 : 0)}`, class: 's-ink', 'stroke-width': hz ? aw : 1.5, fill: 'none' }, svg); s('path', { d: `M${vz ? ax : L} ${y1}V${y0 - (vz ? 2 : 0)}`, class: 's-ink', 'stroke-width': vz ? aw : 1.5, fill: 'none' }, svg);
        if (hz) s('path', { d: `M${W - R + 16} ${ay}l-13 -7v14Z`, class: 'f-ink' }, svg); if (vz) s('path', { d: `M${ax} ${y0 - 12}l-7 13h14Z`, class: 'f-ink' }, svg); }
      if (st.nums) for (const [v, t] of ty.list) if (Y(v) > y0 + 4 || i === 0) s('text', { x: L - 9, y: Y(v) + F * .35, 'text-anchor': 'end', 'font-size': F }, svg, t);
      const yl = m.panes.length === 1 && m.ylabel ? m.ylabel : p.label, un = sy.unit ? ` (${sy.unit})` : '';
      rich({ x: 0, y: 0, transform: `translate(${F + 4} ${(y0 + y1) / 2}) rotate(-90)`, 'text-anchor': 'middle', 'font-size': F + 1, 'font-weight': 700 }, svg, yl + (m.panes.length === 1 && m.ylabel ? (sy.unit.startsWith('×') ? un : '') : un));
      const g = s('g', { 'clip-path': `url(#${id})` }, svg);
      for (const it of p.items) {
        if (it.points) for (let k = 0; k < it.x.length; k++) { const cx = X(it.x[k]), cy = Y(it.y[k]); if (cx > L - 9 && cx < W && it.x.length < 4000 || k % Math.ceil(it.x.length / 4000) === 0) s('circle', { cx, cy, r: st.marker, ...paint(it, 'f'), style: 'stroke:var(--bg)', 'stroke-width': 1.5 }, g); }
        else s('path', { d: thin(it.x, it.y, X, Y, y0, y1) || 'M0 0', ...paint(it, 's'), 'stroke-width': st.lineW, fill: 'none', 'stroke-linejoin': 'round', ...dash(it, st.dash) }, g);
      }
      geo.push({ y0, y1, Y, inv: q => p.lo + (y1 - q) / PH * (p.hi - p.lo), pane: p, sy });
    });
    if (st.nums) for (const [v, t] of tx.list) s('text', { x: X(v), y: H - B + F + 8, 'text-anchor': 'middle', 'font-size': F }, svg, t);
    s('text', { x: L + PW / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': F + 1, 'font-weight': 700 }, svg, (m.xlabel || m.x.name) + (sx.unit ? ` (${sx.unit})` : ''));
    if (st.legend && all.length && st.legendPos !== 'above') {
      const w = Math.max(...all.map(i => wide(i.label))) + 12, hh = all.length * (LF + 8) + 8, rt = st.legendPos.includes('right'), up = st.legendPos.includes('top'), x = rt ? W - R - w - 6 : L + 10, y = up ? top + 6 : H - B - hh - 8;
      s('rect', { x, y, width: w, height: hh, rx: 6, style: 'fill:var(--bg);stroke:var(--ink)', 'stroke-width': 1.5 }, svg); all.forEach((it, k) => entry(it, x + 8, y + (k + 1) * (LF + 8) - 4, svg));
    }
    const over = s('g', { class: 'over' }, svg);
    return { W, H, L, R, X, inv: q => m.x.lo + (q - L) / PW * (m.x.hi - m.x.lo), geo, over, top, sx };
  }
  const paint = (it, k) => it.hex ? { [k === 's' ? 'stroke' : 'fill']: it.hex } : { class: `${k}-${it.cls}` };
  const DASH = { solid: '', dashed: '14 8', dotted: '2 8', dashdot: '14 7 2 7' };
  const dash = (it, whole) => { const d = DASH[whole] || (it.dash ? DASH.dashed : ''); return d ? { 'stroke-dasharray': d, ...(whole === 'dotted' ? { 'stroke-linecap': 'round' } : {}) } : {}; };
  /* ═══ EXPORT ═══ a copy with every colour written in, so it looks the same in Word */
  function standalone(svg) {
    const c = svg.cloneNode(true), a = svg.querySelectorAll('*'), b = c.querySelectorAll('*'), vb = svg.viewBox.baseVal;
    a.forEach((e, i) => { const q = getComputedStyle(e), t = b[i]; for (const p of ['fill', 'stroke']) if (q[p] && !/^(clippath|defs)$/i.test(e.tagName)) t.setAttribute(p, q[p]); t.removeAttribute('class'); t.removeAttribute('style'); if (e.tagName === 'text') t.setAttribute('font-family', 'Arial, sans-serif'); });
    c.querySelector('.over')?.remove(); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', vb.width); c.setAttribute('height', vb.height); c.removeAttribute('id');
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('width', '100%'); r.setAttribute('height', '100%'); r.setAttribute('fill', getComputedStyle(document.documentElement).getPropertyValue('--x') || getComputedStyle(svg.closest('section')).backgroundColor); c.prepend(r);
    return new XMLSerializer().serializeToString(c);
  }
  /** The plot as an SVG, PNG or JPEG blob. */
  async function picture(svg, type) {
    const text = standalone(svg); if (type === 'svg') return new Blob([text], { type: 'image/svg+xml' });
    const vb = svg.viewBox.baseVal, k = 1800 / vb.width, img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text); await img.decode();
    const c = h('canvas', { width: 1800, height: Math.round(vb.height * k) }); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return new Promise(r => c.toBlob(r, 'image/' + type, .95));
  }
  return { draw, picture, scale, num, get count() { return count; } };
})();
