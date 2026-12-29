/* ═══ DRAW ═══ shared drawing parts for the course tools: page elements, complex plane, circuit symbols.
   TOC: CONSTANTS · ELEMENTS · MOTION · COMPLEX PLANE · CIRCUIT SYMBOLS
   Nothing is drawn while nothing moves: plane() and the symbols draw once; motion() stops when it ends. */
const Draw = (() => {
  /* ═══ CONSTANTS ═══ */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const HEAD = 17;            /* arrow head length, px in the drawing */
  const HEAD_HALF = 9;        /* arrow head half width, px */
  const SHORT = 12;           /* an arrow shorter than this is drawn as a dot, px */
  const LABEL_GAP = 19;       /* label centre beyond the arrow tip, px */
  const FONT = 20;            /* label size, px */

  /* ═══ ELEMENTS ═══ */
  /** Page element: h('p', {class:'x'}, 'text', child…). Text is always text, never markup. A style goes through element.style (CSP allows no style attribute). */
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else if (k === 'style') e.style.cssText = attrs[k]; else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    e.append(...kids.flat(9).filter(x => x != null && x !== false));
    return e;
  }
  /** Drawing element inside parent. A style goes through element.style, as in h(). */
  function s(tag, attrs, parent, text) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, typeof attrs[k] === 'number' ? +attrs[k].toFixed(2) : attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.append(e);
    return e;
  }
  /** Italic letter with a subscript in a drawing: V₁. */
  function sText(parent, attrs, letter, subText, after = '') {
    const t = s('text', attrs, parent), it = 'font-style:italic;font-family:Cambria Math,Cambria,Georgia,serif';
    s('tspan', { style: it }, t, letter);
    if (subText !== '') s('tspan', { dy: 5, 'font-size': Math.round(attrs['font-size'] * .72) }, t, subText);
    if (after) s('tspan', { dy: subText !== '' ? -5 : 0 }, t, after);
    return t;
  }

  /* ═══ MOTION ═══ */
  let running = 0;
  /** Calls frame(0…1) until `ms` has passed, then stops. A new call stops the one before. */
  function motion(frame, ms) {
    const id = ++running;
    if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { frame(1); return; }
    let start = null;
    const go = now => {
      if (id !== running) return;
      if (start === null) start = now;
      const t = Math.min(1, (now - start) / ms);
      frame(t);
      if (t < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  const stop = () => { running++; };

  /* ═══ COMPLEX PLANE ═══ */
  const niceStep = x => { const p = 10 ** Math.floor(Math.log10(x)), m = x / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
  /** Range that holds every point of every frame, with the origin always in view. */
  function range(points, W, H, pad) {
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    for (const p of points) { x0 = Math.min(x0, p.re); x1 = Math.max(x1, p.re); y0 = Math.min(y0, p.im); y1 = Math.max(y1, p.im); }
    const big = Math.max(x1 - x0, y1 - y0) || 1;
    x0 = Math.min(x0, -big * .14); y0 = Math.min(y0, -big * .14); x1 = Math.max(x1, big * .14); y1 = Math.max(y1, big * .14);
    const k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = W / 2 - k * (x0 + x1) / 2, oy = H / 2 + k * (y0 + y1) / 2;
    return { k, ox, oy, W, H, big: Math.max(x1, -x0, y1, -y0) };
  }
  /** Draws one frame. items: {to, from, cls:'blue', label, dash, arc:[a0,a1,radius], ring:radius}. fmt writes tick numbers. */
  function plane(svg, items, R, fmt) {
    svg.replaceChildren();
    const { k, ox, oy, W, H } = R, X = x => ox + k * x, Y = y => oy - k * y;
    const step = niceStep(70 / k), placed = [];
    s('path', { d: `M8 ${oy}H${W - 8}M${ox} ${H - 8}V8`, class: 'axis' }, svg);
    s('path', { d: `M${W - 22} ${oy - 8}L${W - 6} ${oy}L${W - 22} ${oy + 8}ZM${ox - 8} 22L${ox} 6L${ox + 8} 22Z`, class: 'f-ink' }, svg);
    /* a tick number moves to the other side of its axis when an arrow of the end picture would cross it */
    const lines = (R.final || items).filter(i => i.to).map(i => { const f = i.from || { re: 0, im: 0 }; return [X(f.re), Y(f.im), X(i.to.re), Y(i.to.im)]; });
    const crosses = (b, g) => { for (let i = 0; i <= 40; i++) { const x = g[0] + (g[2] - g[0]) * i / 40, y = g[1] + (g[3] - g[1]) * i / 40; if (x > b[0] - 3 && x < b[2] + 3 && y > b[1] - 3 && y < b[3] + 3) return true; } return false; };
    const clear = (x, y, w, hh) => !lines.some(g => crosses([x - w / 2, y - hh / 2, x + w / 2, y + hh / 2], g));
    const box = (x, y, w, hh) => placed.push([x - w / 2, y - hh / 2, x + w / 2, y + hh / 2]);
    for (let n = Math.ceil((14 - ox) / (k * step)); n * step * k + ox < W - 62; n++) if (n) {
      const x = X(n * step), low = oy + 24 < H - 4, below = low && (clear(x, oy + 15, 30, 14) || !clear(x, oy - 15, 30, 14)) ? 20 : -10;
      s('path', { d: `M${x} ${oy - 6}v12`, class: 'tick' }, svg);
      s('text', { x, y: oy + below, 'text-anchor': 'middle', 'font-size': 15 }, svg, fmt(n * step)); box(x, oy + below - 5, 34, 17);
    }
    for (let n = Math.ceil((oy - H + 14) / (k * step)); oy - n * step * k > 34; n++) if (n) {
      const y = Y(n * step), left = ox > 60 && (clear(ox - 30, y, 38, 14) || !clear(ox + 30, y, 38, 14));
      s('path', { d: `M${ox - 6} ${y}h12`, class: 'tick' }, svg);
      s('text', { x: ox + (left ? -12 : 12), y: y + 5, 'text-anchor': left ? 'end' : 'start', 'font-size': 15 }, svg, (n < 0 ? '−j' : 'j') + fmt(Math.abs(n * step))); box(ox + (left ? -32 : 32), y, 42, 17);
    }
    s('text', { x: W - 10, y: oy - 14, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 700 }, svg, 'real'); box(W - 28, oy - 19, 40, 18);
    s('text', { x: ox + 14, y: 20, 'font-size': 16, 'font-weight': 700 }, svg, 'imaginary'); box(ox + 52, 15, 82, 18);
    /* arrows */
    const tips = [];
    for (const it of items) {
      if (it.ring) { s('circle', { cx: ox, cy: oy, r: it.ring * k, class: 's-ink', fill: 'none', 'stroke-width': 2.4, 'stroke-dasharray': '7 6' }, svg); continue; }
      if (it.arc) {
        const [a0, a1, r] = it.arc, q = r * k, big = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
        if (Math.abs(a1 - a0) < .02) continue;
        const ex = ox + q * Math.cos(a1), ey = oy - q * Math.sin(a1), dir = a1 > a0 ? 1 : -1;
        s('path', { d: `M${ox + q * Math.cos(a0)} ${oy - q * Math.sin(a0)}A${q} ${q} 0 ${big} ${dir > 0 ? 0 : 1} ${ex} ${ey}`, class: 'arr s-' + it.cls }, svg);
        const tx = -Math.sin(a1) * dir, ty = -Math.cos(a1) * dir;
        s('path', { d: `M${ex + tx * 13} ${ey + ty * 13}L${ex - ty * 9} ${ey + tx * 9}L${ex + ty * 9} ${ey - tx * 9}Z`, class: 'f-' + it.cls }, svg);
        if (it.label) tips.push({ it, x: ox + q * Math.cos((a0 + a1) / 2), y: oy - q * Math.sin((a0 + a1) / 2), ux: Math.cos((a0 + a1) / 2), uy: -Math.sin((a0 + a1) / 2) });
        continue;
      }
      const f = it.from || { re: 0, im: 0 }, x0 = X(f.re), y0 = Y(f.im), x1 = X(it.to.re), y1 = Y(it.to.im), L = Math.hypot(x1 - x0, y1 - y0);
      const ux = L ? (x1 - x0) / L : 1, uy = L ? (y1 - y0) / L : 0;
      if (L < SHORT) s('circle', { cx: x1, cy: y1, r: 7, class: 'f-' + it.cls }, svg);
      else {
        const hl = Math.min(HEAD, L * .6), hw = HEAD_HALF * hl / HEAD * (it.dash ? .85 : 1), bx = x1 - ux * hl, by = y1 - uy * hl;
        s('path', { d: `M${x0} ${y0}L${bx + ux * 2} ${by + uy * 2}`, class: 'arr s-' + it.cls + (it.dash ? ' dsh' : '') }, svg);
        s('path', { d: `M${x1} ${y1}L${bx - uy * hw} ${by + ux * hw}L${bx + uy * hw} ${by - ux * hw}Z`, class: 'f-' + it.cls }, svg);
      }
      if (it.label) tips.push({ it, x: x1, y: y1, ux, uy });
      it.seg = [x0, y0, x1, y1];
    }
    /* labels: beyond the tip, then turned round the tip until clear of the other labels and arrows */
    const segs = items.filter(i => i.seg).map(i => i.seg);
    for (const t of tips) {
      const text = t.it.label, sub = t.it.sub || '', w = 11.5 * (text.length + .6 * sub.length) + 6, hh = 24;
      let best = null;
      for (let g = 0; g < 4; g++) for (const turn of [0, .6, -.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5]) {
        const c = Math.cos(turn), z = Math.sin(turn), dx = t.ux * c - t.uy * z, dy = t.ux * z + t.uy * c, r = LABEL_GAP + g * 13;
        const x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, t.x + dx * (r + (w / 2 - 8) * Math.abs(dx)))), y = Math.max(hh / 2 + 2, Math.min(H - hh / 2 - 2, t.y + dy * r));
        const b = [x - w / 2, y - hh / 2, x + w / 2, y + hh / 2];
        const hits = placed.filter(p => p[0] < b[2] && p[2] > b[0] && p[1] < b[3] && p[3] > b[1]).length * 3 + segs.filter(q => crosses(b, q)).length * 2
          + (b[1] < oy && b[3] > oy ? 1.5 : 0) + (b[0] < ox && b[2] > ox ? 1.5 : 0) + g * .3 + Math.abs(turn) * .1;
        if (!best || hits < best.hits) best = { hits, x, y, b };
      }
      placed.push(best.b);
      const at = { x: best.x, y: best.y + 7, 'text-anchor': 'middle', 'font-size': FONT, 'font-weight': 700, class: 'f-' + t.it.cls };
      if (sub) sText(svg, at, text, sub); else s('text', at, svg, text);
    }
  }

  /* ═══ CIRCUIT SYMBOLS ═══ each is centred at (x, y); vert turns it upright; IEEE 315 shapes */
  /** The part as a pressable group: halo, wire leads, symbol. len is lead to lead. */
  function part(svg, kind, x, y, len, vert, o) {
    const g = s('g', { class: 'el', tabindex: 0, role: 'button', 'data-k': o.k, 'aria-label': o.name }, svg);
    const r = s('g', { transform: `translate(${x} ${y})` + (vert ? ' rotate(90)' : '') }, g), a = len / 2;
    s('path', { d: `M${-a + 8} 0H${a - 8}`, class: 'halo' }, r);
    if (kind === 'R') s('path', { d: `M${-a} 0H-24l4 -9l8 18l8 -18l8 18l8 -18l8 18l4 -9H${a}`, class: 'wire' }, r);
    if (kind === 'L') s('path', { d: `M${-a} 0H-26a6.5 8 0 0 1 13 0a6.5 8 0 0 1 13 0a6.5 8 0 0 1 13 0a6.5 8 0 0 1 13 0H${a}`, class: 'wire' }, r);
    if (kind === 'C') s('path', { d: `M${-a} 0H-5M-5 -15V15M5 -15V15M5 0H${a}`, class: 'wire' }, r);
    if (kind === 'I' || kind === 'V') { s('path', { d: `M${-a} 0H-18M18 0H${a}`, class: 'wire' }, r); s('circle', { r: 18, class: 'wire body' }, r); }
    if (kind === 'I') { s('path', { d: 'M11 0H-3', class: 's-red', 'stroke-width': 4 }, r); s('path', { d: 'M-13 0L-2 -7V7Z', class: 'f-red' }, r); }
    if (kind === 'V') { const p = o.plus === 'end' ? 1 : -1; s('path', { d: `M${p * 9 - 4.5} 0h9M${p * 9} -4.5v9M${-p * 9} -4.5v9`, class: 's-blue', 'stroke-width': 3 }, r); }
    s('text', { x: x + (vert ? (o.lx || 23) : 0), y: vert ? y + 6 : y - (o.up || 18), 'text-anchor': vert ? 'start' : 'middle', 'font-size': 16, class: kind === 'I' ? 'f-red' : kind === 'V' ? 'f-blue' : '' }, g, o.label);
    return g;
  }
  return { h, s, sText, motion, stop, plane, range, part };
})();
if (typeof module !== 'undefined') module.exports = Draw;
