/* ═══ APP ═══ one page for one element; P (cap.js or ind.js) says which element and holds its words and numbers.
   TOC: NUMBERS · STATE · CONTROLS · GRAPHS · CIRCUIT PICTURE · LIVE WORDS · RUNNING · BUILD TAB · START
   The run is worked out once per change (Engine); a frame only moves things. Nothing is drawn while nothing moves. */
{
  const { h, s } = Draw, $ = id => document.getElementById(id), cap = P.kind === 'C';

  /* ═══ NUMBERS ═══ */
  const PRE = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];
  const pre = m => PRE.find(q => m >= q[0] * .9995) || PRE[PRE.length - 1];
  const neg = t => t.replace('-', '−');
  /** Value with a prefix. big fixes the prefix and the decimals, so a running number does not jump about. */
  function num(v, unit, big) {
    const m = Math.abs(big || v); if (!m) return '0 ' + unit;
    const [f, p] = pre(m), z = m / f, d = z >= 99.95 ? 1 : z >= 1.9995 ? 2 : 3;
    let t = (v / f).toFixed(big ? d : Math.max(0, z >= 99.95 ? 0 : z >= 9.995 ? 1 : 2));
    if (!big) t = String(+t);
    if (+t === 0) t = t.replace('-', '');
    return neg(t) + ' ' + p + unit;
  }
  const plain = v => neg(String(+v.toPrecision(4)));
  /** Symbol such as v_C, for text on the page. */
  const sym = q => h('i', { class: 'v' }, q[0], q[1] ? h('sub', {}, q[1]) : null);
  const X = P.x, Y = P.y, S2 = P.s, BLUE = cap ? X : Y, RED = cap ? Y : X;

  /* ═══ STATE ═══ */
  const START = { tab: 'sw', third: 'w', speed: 1, turn: -28,
    sw: { ...P.sw, auto: false, x0: 0, events: [{ t: 0, pos: 'A' }], t: P.tc0 },
    sh: { ...P.sh, t: P.sh.t0 }, bd: { ...P.bd, held: null, base: null } };
  const copy = o => JSON.parse(JSON.stringify(o));
  let st = copy(START), run = null, playing = false;
  const TEND = { sw: 3, sh: 12e-3 }, FLIP = .5;
  const cur = () => st[st.tab];

  function compute() {
    if (st.tab === 'sw') {
      const c = st.sw, ev = c.auto ? Array.from({ length: Math.round(TEND.sw / FLIP) }, (_, n) => ({ t: n * FLIP, pos: n % 2 ? 'B' : 'A' })) : c.events;
      run = Engine.switched({ kind: P.kind, vs: c.vs, r: c.r, k: c.k, rb: c.rb || 0, x0: c.x0, events: ev, tEnd: TEND.sw });
    } else if (st.tab === 'sh') {
      const c = st.sh; run = Engine.shaped({ shape: c.shape, peak: c.drive === 'x' ? c.px : c.py, T: c.T, k: c.k, drive: c.drive, edge: c.edge, duty: c.duty, tEnd: TEND.sh });
    }
  }
  /** After any change: work out, redraw, and update every number, playing or not. */
  function changed() { if (st.tab === 'bd') { build(); return; } compute(); scales(); graphs(); picture(); show(); }

  /* ═══ CONTROLS ═══ */
  function slider(id, name, lo, hi, step, get, set, text) {
    const out = h('output', { for: id }), inp = h('input', { type: 'range', id, min: lo, max: hi, step });
    const put = () => { inp.value = get(); out.textContent = text(get()); inp.setAttribute('aria-valuetext', out.textContent); };
    inp.addEventListener('input', () => { set(+inp.value); put(); changed(); });
    put();
    return h('div', { class: 'row' }, h('label', { for: id }, h('span', {}, name), out), inp);
  }
  function seg(name, opts, get, set) {
    const g = h('div', { class: 'seg', role: 'group', 'aria-label': name });
    for (const [v, t] of opts) g.append(h('button', { 'aria-pressed': String(get() === v), onclick: e => { set(v); for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, t));
    return g;
  }
  const lab = t => h('div', { class: 'lab wide' }, t);
  function controls() {
    const c = $('ctl'); c.replaceChildren();
    if (st.tab === 'sw') {
      const q = st.sw;
      c.append(lab('Switch'),
        h('button', { class: 'main wide', id: 'flip', onclick: flip }),
        h('label', { class: 'row wide autorow' }, h('input', { type: 'checkbox', id: 'auto', checked: q.auto, onchange: e => { q.auto = e.target.checked; if (!q.auto) q.events = [{ t: 0, pos: 'A' }]; q.x0 = 0; changed(); } }), 'Flip by itself every 0.5 s'),
        lab('Circuit'),
        slider('vs', ['Source ', sym(['V', 'S'])], 2, 20, 1, () => q.vs, v => q.vs = v, v => v + ' V'),
        slider('r', ['Resistor ', sym(['R', ''])], ...P.rRange, () => q.r / P.rUnit, v => q.r = v * P.rUnit, v => num(v * P.rUnit, 'Ω')),
        slider('k', [P.name[0].toUpperCase() + P.name.slice(1) + ' ', sym([P.K, ''])], ...P.kRange, () => q.k / P.kUnit, v => q.k = v * P.kUnit, v => P.kText(v * P.kUnit)));
      if (!cap) c.append(slider('rb', 'Extra resistance in path B', 0, 200, 5, () => q.rb, v => q.rb = v, v => v + ' Ω'));
      c.append(h('p', { class: 'formula wide', id: 'tc' }));
    } else if (st.tab === 'sh') {
      const q = st.sh, dx = q.drive === 'x', D = dx ? X : Y;
      c.append(lab('The source sets the'), h('div', { class: 'wide' }, seg('What the source sets', cap ? [['x', 'voltage'], ['y', 'current']] : [['x', 'current'], ['y', 'voltage']], () => q.drive, v => { q.drive = v; controls(); changed(); })),
        lab('Shape'),
        h('div', { class: 'pick wide' }, P.shapes.map(([v, t]) => h('button', { 'aria-pressed': String(q.shape === v), id: 'sh-' + v, onclick: () => { q.shape = v; controls(); changed(); $('sh-' + v).focus(); } }, t))),
        lab('Values'),
        dx ? slider('pk', 'Peak', ...P.px, () => q.px, v => q.px = v, v => num(v, D[2])) : slider('pk', 'Peak', ...P.py, () => q.py / P.pyUnit, v => q.py = v * P.pyUnit, v => num(v * P.pyUnit, D[2])),
        slider('T', ['Period ', sym(['T', ''])], 2, 12, .5, () => q.T * 1e3, v => q.T = v / 1e3, v => v + ' ms'),
        slider('k', [P.name[0].toUpperCase() + P.name.slice(1) + ' ', sym([P.K, ''])], ...P.kRange2, () => q.k / P.kUnit2, v => q.k = v * P.kUnit2, v => num(v * P.kUnit2, P.Kunit)));
      if (q.shape === 'pulse') c.append(slider('duty', 'Pulse is on for', 25, 75, 5, () => Math.round(q.duty * 100), v => q.duty = v / 100, v => v + '% of T'));
      if (dx && ['square', 'pulse', 'sawtooth'].includes(q.shape)) c.append(slider('edge', 'Each jump takes', 0, .5, .05, () => q.edge * 1e3, v => q.edge = v / 1e3, v => v ? +v.toFixed(2) + ' ms' : '0: a true jump'));
    } else P.buildControls({ c, lab, slider, seg, sym, num, q: st.bd, changed, controls, h, reset: () => { st.bd = copy(START.bd); controls(); changed(); } });
  }

  /* ═══ GRAPHS ═══ three strips on one time axis: the driven pair, then power or stored energy */
  const G = { L: 66, R: 628, tops: [36, 192, 348], H: 96 };
  const nice = v => { if (!v) return 1; const p = 10 ** Math.floor(Math.log10(v) + 1e-9), m = v / p; return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(q => m <= q * 1.0001) * p; };
  let strips = [];
  const xT = t => G.L + (G.R - G.L) * t / run.tEnd;
  let full = {};
  function scales() { full = {}; for (const k of ['x', 'y', 's', 'p', 'w']) full[k] = nice(run.big(k)); }
  function graphs() {
    const g = $('gr'); g.replaceChildren(); strips = [];
    const third = st.third === 'w' ? ['w', ['w', '', 'J', 'green'], 'stored energy'] : ['p', ['p', '', 'W', 'green'], 'power into the ' + P.name];
    [['x', X, X[4]], ['y', Y, Y[4]], third].forEach(([key, q, words], n) => {
      const top = G.tops[n], none = !run.big(key), lo = (key === 'y' && run.jumps.length) || run.min[key] < -1e-9 * full[key] ? -full[key] : 0, yOf = v => top + G.H * (full[key] - v) / (full[key] - lo), y0 = yOf(0);
      const line = run.samples.map((L, j) => L.map((o, m) => (m || (j && Math.abs(o[key] - run.samples[j - 1].at(-1)[key]) < full[key] * 1e-6) ? 'L' : j ? 'L' : 'M') + xT(o.t).toFixed(1) + ' ' + yOf(o[key]).toFixed(1)).join('')).join('');
      const id = 'clip' + n, area = (key === 'p' || (key === 'y' && st.tab === 'sh' && st.sh.drive === 'y'));
      s('clipPath', { id }, g).append(s('rect', { x: G.L, y: top - 12, height: G.H + 24, width: 0, class: 'clip' }));
      if (area) s('path', { d: line + `L${G.R} ${y0}L${G.L} ${y0}Z`, class: 'a-' + q[3], 'clip-path': `url(#${id})` }, g);
      s('path', { d: `M${G.L} ${top - 8}V${top + G.H}M${G.L} ${y0}H${G.R}`, class: 'axis' }, g);
      if (!none) for (const v of lo ? [full[key], lo] : [full[key], full[key] / 2]) { s('path', { d: `M${G.L - 6} ${yOf(v)}h12`, class: 'tick' }, g); s('text', { x: G.L - 9, y: yOf(v) + 5, 'text-anchor': 'end', 'font-size': 14 }, g, num(v, q[2]).replace(/(-turns)$/, '')); }
      s('text', { x: G.L - 9, y: y0 + 5, 'text-anchor': 'end', 'font-size': 14 }, g, '0');
      s('path', { d: line, class: 'ahead s-' + q[3] }, g);
      s('path', { d: line, class: 'wave s-' + q[3], 'clip-path': `url(#${id})` }, g);
      s('text', { x: G.L + 10, y: top - 14, 'font-size': 15 }, g, words);
      const val = s('text', { x: G.R, y: top - 13, 'text-anchor': 'end', 'font-size': 20, 'font-weight': 700, class: 'f-' + q[3] }, g);
      if (key === 'y') for (const j of run.jumps) { const a = y0, b = j.up > 0 ? top - 8 : top + G.H + 8, x = xT(j.t); s('path', { d: `M${x} ${a}V${b + j.up * 12}`, class: 's-' + q[3], 'stroke-width': 5 }, g); s('path', { d: `M${x} ${b}l-8 ${j.up * 15}h16Z`, class: 'f-' + q[3] }, g); }
      strips.push({ key, q, val, yOf, clip: g.querySelector(`#${id} rect`) });
    });
    /* time axis under the last strip, and the time constants after the last flip */
    const bot = G.tops[2] + G.H, ms = run.tEnd < .1, n = ms ? 6 : 6;
    for (let j = 0; j <= n; j++) { const t = run.tEnd * j / n; for (const s0 of strips) s('path', { d: `M${xT(t)} ${s0.yOf(0) - 5}v10`, class: 'tick' }, g); s('text', { x: xT(t) + (j === n ? 10 : 0), y: bot + 24, 'text-anchor': j === n ? 'end' : 'middle', 'font-size': 14 }, g, plain(ms ? t * 1e3 : t) + (j === n ? (ms ? ' ms' : ' s') : '')); }
    if (st.tab === 'sw') for (const p of run.pieces) {
      if (p.t0) s('path', { d: `M${xT(p.t0)} ${G.tops[0] - 6}V${bot}`, class: 'g-line' }, g);
      if (run.pieces.length < 4) for (const m of [1, 5]) { const t = p.t0 + m * p.tc, x = xT(t); if (t > p.t1 || x > G.R - 14) continue; s('path', { d: `M${x} ${strips[0].yOf(0)}V${strips[0].yOf(p.x(m * p.tc))}`, class: 'g-line' }, g); if (m === 1 && 4 * p.tc / run.tEnd * 562 < 40) continue; const T = Draw.sText(g, { x, y: G.tops[0] + G.H + 19, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700 }, (m > 1 ? '5' : '') + 'T', 'C'); T.style.fill = 'var(--ink)'; }
    }
    if (st.tab === 'sh' && st.sh.drive === 'x') s('path', { id: 'tan', class: 's-ink', 'stroke-width': 4 }, g);
    s('path', { id: 'now', class: 'now' }, g);
    strips.forEach(z => { z.dot = s('circle', { r: 7, class: 'f-' + z.q[3], stroke: 'var(--bg)', 'stroke-width': 2 }, g); });
  }
  const setVal = (t, q, text) => { t.replaceChildren(); const it = 'font-style:italic;font-family:Cambria Math,Cambria,Georgia,serif'; s('tspan', { style: it }, t, q[0]); if (q[1]) s('tspan', { dy: 5, 'font-size': 14 }, t, q[1]); s('tspan', q[1] ? { dy: -5 } : {}, t, ' = ' + text); };

  /* ═══ CIRCUIT PICTURE ═══ the circuit, with the element drawn large enough to see inside it */
  const E = { x: 468, top: 62, bot: 392, src: 70, sy: 227, px: 278, ax: 208, bx: 219, by: 121 };
  let part = null, path = null;
  function picture() {
    const g = $('pic'); g.replaceChildren(); $('pic').classList.remove('turn');
    const sw = st.tab === 'sw', dx = st.tab === 'sh' && st.sh.drive === 'x', srcV = sw || (cap ? dx : !dx), W = (d, c = 'wire') => s('path', { d, class: c }, g);
    W(`M${E.src} ${E.sy - 30}V${E.top}H${sw ? E.ax : E.x}M${E.src} ${E.sy + 30}V${E.bot}H${E.x}`);
    if (sw) { W(`M${E.bx} ${E.by}V${E.bot}M${E.px} ${E.top}H308l6 -10l12 20l12 -20l12 20l12 -20l12 20l6 -10H${E.x}`);
      Draw.sText(g, { x: 344, y: E.top - 24, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, 'R', '', ' = ' + num(st.sw.r, 'Ω'));
      if (st.sw.rb) { s('rect', { x: E.bx - 13, y: 290, width: 26, height: 48, class: 'bg' }, g); W(`M${E.bx} 290l-10 4l20 8l-20 8l20 8l-20 8l20 8l-10 4`); s('text', { x: E.bx + 18, y: 320, 'font-size': 16, 'font-weight': 700 }, g, '+' + st.sw.rb + ' Ω'); } }
    /* source */
    s('circle', { cx: E.src, cy: E.sy, r: 30, class: 'wire bg' }, g).style.fill = 'var(--bg)';
    if (srcV) s('path', { d: `M${E.src - 9} ${E.sy - 13}h18M${E.src} ${E.sy - 22}v18M${E.src - 9} ${E.sy + 15}h18`, class: 's-blue', 'stroke-width': 4 }, g);
    else { s('path', { d: `M${E.src} ${E.sy + 19}V${E.sy - 6}`, class: 's-red', 'stroke-width': 5 }, g); s('path', { d: `M${E.src} ${E.sy - 21}l-9 16h18Z`, class: 'f-red' }, g); }
    if (sw) Draw.sText(g, { x: 108, y: E.sy + 6, 'font-size': 18, 'font-weight': 700, class: 'f-blue' }, 'V', 'S', ' = ' + st.sw.vs + ' V');
    else s('text', { x: 108, y: E.sy + 6, 'font-size': 17 }, g, srcV ? 'voltage source' : 'current source');
    /* element, its reference marks, and the energy gauge */
    part = P.element(g, { E, s, k: st[st.tab].k, range: st.tab === 'sw' ? P.kRange.slice(0, 2).map(v => v * P.kUnit) : P.kRange2.slice(0, 2).map(v => v * P.kUnit2) });
    s('text', { x: 354, y: part.plus + 6, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, class: 'f-blue' }, g, '+');
    s('text', { x: 354, y: part.minus + 6, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, class: 'f-blue' }, g, '−');
    part.v = s('text', { x: 362, y: (part.plus + part.minus) / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, class: 'f-blue' }, g);
    s('path', { d: `M${E.x + 20} ${E.top + 6}V${E.top + 36}`, class: 's-red', 'stroke-width': 6 }, g); s('path', { d: `M${E.x + 20} ${E.top + 52}l-9 -17h18Z`, class: 'f-red' }, g);
    part.i = s('text', { x: E.x + 38, y: E.top + 36, 'font-size': 18, 'font-weight': 700, class: 'f-red' }, g);
    part.stored = s('text', { x: E.x, y: E.bot + 28, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, class: 'f-orange' }, g);
    s('rect', { x: 598, y: 150, width: 26, height: 170, rx: 5, class: 'bg s-ink', 'stroke-width': 3 }, g);
    part.tank = s('rect', { x: 600, width: 22, class: 'f-green' }, g);
    part.w = s('text', { x: 632, y: 374, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 700, class: 'f-green' }, g);
    part.dots = s('g', {}, g); 
    if (sw) {
      part.lever = s('path', { class: 's-ink', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
      for (const [x, y] of [[E.px, E.top], [E.ax, E.top], [E.bx, E.by]]) s('circle', { cx: x, cy: y, r: 7, class: 'f-ink' }, g);
      s('text', { x: E.ax, y: E.top - 16, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, g, 'A');
      s('text', { x: E.bx - 22, y: E.by + 8, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, g, 'B');
      s('rect', { x: E.ax - 30, y: E.top - 40, width: 104, height: 118, id: 'swHit', fill: 'transparent', tabindex: 0, role: 'button', 'aria-label': 'Move the switch' }, g).addEventListener('click', flip);
      $('swHit').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); $('swHit').focus(); } });
    }
    part.pos = null; charge();
  }
  /* moving charge: dots sit at places set by the charge that has passed, so they are right at any t, paused or not */
  let Q = null; const gap = 32;      /* px between dots */
  function charge() {
    if (st.tab === 'sw') { Q = t => run.at(t).q; }
    else if (cap) { const s0 = run.at(0).s; Q = t => run.at(t).s - s0; }
    else { const n = 1200, a = [0], d = run.tEnd / n; for (let j = 1; j <= n; j++) a.push(a[j - 1] + run.at((j - .5) * d).x * d); Q = t => { const z = Math.min(n - 1e-6, t / d), j = Math.floor(z); return a[j] + (a[j + 1] - a[j]) * (z - j); }; }
    part.per = cap ? full.s / P.marks : run.big('x') * run.tEnd / 40 || 1;      /* charge one dot stands for */
  }
  function route(pos) {
    const top = part.inTop, bot = part.outBot, up = pos === 'B' ? [[E.x, E.top], [E.px, E.top], [E.bx, E.by], [E.bx, E.bot]] : [[E.x, E.top], [E.src, E.top], [E.src, E.sy - 30]];
    const down = pos === 'B' ? [[E.x, E.bot], [E.bx, E.bot]] : [[E.x, E.bot], [E.src, E.bot], [E.src, E.sy + 30]];
    const leg = L => { const at = [0]; for (let j = 1; j < L.length; j++) at.push(at[j - 1] + Math.hypot(L[j][0] - L[j - 1][0], L[j][1] - L[j - 1][1])); const len = at[at.length - 1];
      return { len, at: d => { let j = 1; while (j < L.length - 1 && at[j] < d) j++; const f = (d - at[j - 1]) / (at[j] - at[j - 1] || 1); return [L[j - 1][0] + (L[j][0] - L[j - 1][0]) * f, L[j - 1][1] + (L[j][1] - L[j - 1][1]) * f, L[j][2]]; } }; };
    path = [leg([top, ...up]), leg([bot, ...down])]; if (part.inside) path.push(leg(part.inside));
    const n = path.map(p => Math.ceil(p.len / gap) + 1);
    part.dots.replaceChildren(); path.forEach((p, k) => { p.c = Array.from({ length: n[k] }, () => s('circle', { r: k === 2 ? 4.5 : 6, class: 'f-red', stroke: 'var(--bg)', 'stroke-width': 1.5 }, part.dots)); });
  }
  function moveDots(t) {
    const f = ((Q(t) / part.per) % 1 + 1) % 1;
    path.forEach((p, k) => p.c.forEach((c, n) => { const d = k ? (n + f - 1 + (k === 2 ? part.shift || 0 : 0)) * gap : (n + 1 - f) * gap, q = d >= 0 && d <= p.len && !(k === 2 && n % 2) ? p.at(d) : null; c.style.display = q && !q[2] ? '' : 'none'; if (q) { c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', q[1].toFixed(1)); } }));
  }

  /* ═══ LIVE WORDS ═══ */
  function show() {
    const c = cur(), o = run.at(c.t), sw = st.tab === 'sw', x = xT(o.t);
    for (const z of strips) { const v = o[z.key]; setVal(z.val, z.q, num(v, z.q[2], full[z.key])); z.clip.setAttribute('width', Math.max(0, x - G.L)); z.dot.setAttribute('cx', x); z.dot.setAttribute('cy', z.yOf(v)); }
    $('now').setAttribute('d', `M${x} ${G.tops[0] - 4}V${G.tops[2] + G.H}`);
    const V = cap ? o.x : o.y, I = cap ? o.y : o.x, fv = cap ? full.x : full.y, fi = cap ? full.y : full.x;
    setVal(part.v, BLUE, num(V, 'V', fv)); setVal(part.i, RED, num(I, 'A', fi));
    setVal(part.stored, S2, num(o.s, S2[2], full.s)); setVal(part.w, ['w', ''], num(o.w, 'J', full.w));
    part.set(o.s / full.s, o); const th = 166 * o.w / full.w; part.tank.setAttribute('height', th); part.tank.setAttribute('y', 318 - th);
    const pos = sw ? o.piece.pos : 'A';
    if (part.pos !== pos) { part.pos = pos; route(pos); if (part.lever) part.lever.setAttribute('d', pos === 'A' ? `M${E.px} ${E.top}H${E.ax}` : `M${E.px} ${E.top}L${E.bx} ${E.by}`); }
    moveDots(o.t);
    if (sw) {
      const p = o.piece, end = o.t >= run.tEnd - 1e-9;
      $('flip').textContent = 'Move the switch to ' + (p.pos === 'A' ? 'B' : 'A'); $('swHit')?.setAttribute('aria-label', $('flip').textContent);
      $('tc').replaceChildren('Time constant ', sym(['T', 'C']), P.tcText(st.sw, p, v => v < .02 ? num(v, 's') : plain(v) + ' s'));
      $('cap').replaceChildren(...P.say(p.pos, o, p, { sym, settled: o.since > 5 * p.tc || Math.abs(p.xf - o.x) < 1e-3 * full.x, none: run.big('w') < 1e-30 || (pos === 'B' && Math.abs(p.a) < 1e-9 * full.x), rb: st.sw.rb, dir: Math.sign(o.y), num, full }), end ? ' End of the time shown.' : '');
      $('rule').replaceChildren(...P.rule(o, { sym, num, full, sw: true, c: st.sw }));
      const tot = run.w0 + o.src, J = v => num(v, 'J', Math.max(v, full.w)), pct = v => `width:${tot > 1e-9 * full.w ? (100 * v / tot).toFixed(2) : 0}%`;
      $('books').hidden = false;
      $('booksTxt').textContent = (run.w0 > 1e-6 * full.w ? `${J(run.w0)} was stored at t = 0, and the source has ${o.src < -1e-9 * full.w ? 'taken back' : 'delivered'} ${J(Math.abs(o.src))}.` : `The source has ${o.src < -1e-9 * full.w ? 'taken back' : 'delivered'} ${J(Math.abs(o.src))}.`) + ` ${o.src < -1e-9 * full.w ? 'Now' : 'Of that,'} ${J(o.w)} is stored now and ${J(o.heat)} has become heat in the resist${st.sw.rb ? 'ors' : 'or'}.`;
      $('bW').style.cssText = pct(o.w); $('bH').style.cssText = pct(o.heat);
    } else {
      $('books').hidden = true;
      const c2 = st.sh, near = run.jumps.some(j => Math.abs(j.t - o.t) < run.tEnd / 240);
      if (c2.drive === 'x') { const m = o.piece.slope(o.since), dt = 28 / (G.R - G.L) * run.tEnd, z = strips[0], a = z.yOf(o.x - m * dt), b = z.yOf(o.x + m * dt), L = Math.max(1, Math.hypot(56, b - a) / 58); $('tan').setAttribute('d', `M${x - 28 / L} ${z.yOf(o.x - m * dt / L)}L${x + 28 / L} ${z.yOf(o.x + m * dt / L)}`); }
      $('cap').replaceChildren(...P.sayShape(o, { sym, num, full, near, drive: c2.drive, steady: [.2, .5, .8].every(f => Math.abs(o.piece.y(f * (o.piece.t1 - o.piece.t0))) < 1e-9 * full.y) }));
      $('rule').replaceChildren(...P.rule(o, { sym, num, full, c: c2, near }));
    }
    $('clock').textContent = 't = ' + (sw ? o.t.toFixed(3) + ' s' : (o.t * 1e3).toFixed(2) + ' ms');
    $('scrub').value = Math.round(1000 * o.t / run.tEnd); $('scrub').setAttribute('aria-valuetext', $('clock').textContent);
  }

  /* ═══ RUNNING ═══ one frame loop, only while playing, at most about 30 pictures a second */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const SECONDS = { .4: 30, 1: 12, 2.4: 5 };
  let last = 0, timer = 0;
  function setPlay(on) {
    playing = on; $('play').textContent = on ? '❚❚ Pause' : cur().t >= (run ? run.tEnd : 1) - 1e-9 ? '▶ Play again' : '▶ Play'; clearTimeout(timer);
    if (!on) return;
    last = 0; if (still.matches) hop(); else requestAnimationFrame(frame);
  }
  function advance(dt) { const c = cur(); c.t = Math.min(run.tEnd, c.t + dt); show(); if (c.t >= run.tEnd - 1e-12) setPlay(false); }
  function frame(now) { if (!playing) return; if (!last) last = now; const d = now - last; if (d >= 30) { last = now; advance(Math.min(d, 120) / 1000 * run.tEnd / SECONDS[st.speed]); } if (playing) requestAnimationFrame(frame); }
  /* reduced motion: the run moves on in 24 still pictures */
  function hop() { if (!playing) return; advance(run.tEnd / 24); if (playing) timer = setTimeout(hop, SECONDS[st.speed] * 1000 / 24); }
  function flip() {
    const c = st.sw, o = run.at(c.t), to = o.piece.pos === 'A' ? 'B' : 'A';
    if (c.auto) { c.auto = false; $('auto').checked = false; c.events = run.pieces.map(p => ({ t: p.t0, pos: p.pos })); }
    if (c.t >= run.tEnd - 1e-9) { c.x0 = o.x; c.t = 0; c.events = [{ t: 0, pos: to }]; }        /* at the end: go on from what is stored */
    else c.events = [...c.events.filter(e => e.t < c.t - 1e-9), { t: c.t, pos: to }];
    changed(); if (!playing) setPlay(false);
  }
  function rewind() { const c = cur(); setPlay(false); c.t = 0; if (st.tab === 'sw') { c.x0 = 0; c.events = [{ t: 0, pos: 'A' }]; } changed(); setPlay(false); }

  /* ═══ BUILD TAB ═══ */
  function build() {
    const q = st.bd, r = P.build(q), base = q.base || START.bd;
    const g = $('pic'); g.replaceChildren(); g.classList.add('turn'); P.picture3d(g, q, r, st.turn, { s, num, setVal });
    $('cap').replaceChildren(...P.sayBuild(q, r, { num, sym }));
    $('facts').replaceChildren(h('p', { class: 'small', style: 'margin:0' }, 'Compared with ' + P.baseText(base) + '. ', h('button', { class: 'quiet', id: 'cmp', onclick: () => { q.base = { ...copy(q), base: null }; build(); $('cmp').focus(); } }, 'Compare from here')), ...P.facts(q, r, num, base).map(([name, formula, val, now, was, cls]) => { const f = now / was, w = Math.max(-1, Math.min(1, Math.log10(f || 1e-9) / 2)) * 50;
      return h('div', { class: 'fact' }, h('span', {}, sym(name), formula), h('span', { class: 'val t-' + cls }, val), h('div', { class: 'scale', 'aria-hidden': 'true' }, h('i', { class: 'b-' + cls, style: `left:${Math.min(50, 50 + w)}%;width:${Math.abs(w)}%;background:var(--${cls === 'ink' ? 'ink' : cls})` })), h('small', {}, Math.abs(f - 1) < 5e-4 ? 'the same' : `${plain(+f.toPrecision(3))} times as much`)); }));
  }

  /* ═══ START ═══ */
  function setTab(id) {
    setPlay(false); st.tab = id;
    for (const b of document.querySelectorAll('[role=tab]')) { const on = b.dataset.tab === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on) $('stage').setAttribute('aria-labelledby', b.id); }
    const bd = id === 'bd'; $('kI').hidden = bd && cap; $('runbar').hidden = bd; $('gr').style.display = bd ? 'none' : ''; $('facts').hidden = !bd; $('third').hidden = bd; $('rule').hidden = bd; $('turnRow').hidden = !bd; if (bd) $('books').hidden = true;
    $('pace').textContent = bd ? '' : pace(); controls(); changed(); setPlay(false);
  }
  const pace = () => { const v = TEND[st.tab] / SECONDS[st.speed]; return `1 s here is ${st.tab === 'sw' ? plain(v) + ' s' : num(v, 's')} in the circuit`; };
  const tabs = [...document.querySelectorAll('[role=tab]')];
  tabs.forEach((b, n) => { b.onclick = () => setTab(b.dataset.tab); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const z = tabs[(n + d + 3) % 3]; setTab(z.dataset.tab); z.focus(); } }; });
  $('play').onclick = () => { if (!playing && cur().t >= run.tEnd - 1e-9) cur().t = 0; setPlay(!playing); };
  $('step').onclick = () => { setPlay(false); advance(run.tEnd / 60); setPlay(false); };
  $('again').onclick = rewind;
  $('scrub').oninput = e => { setPlay(false); cur().t = run.tEnd * e.target.value / 1000; show(); setPlay(false); };
  $('speed').append(seg('Speed', [[.4, 'Slow'], [1, 'Normal'], [2.4, 'Fast']], () => st.speed, v => { st.speed = v; $('pace').textContent = pace(); }));
  $('third').append(seg('Bottom graph', [['w', 'Energy w'], ['p', 'Power p']], () => st.third, v => { st.third = v; graphs(); show(); }));
  $('turnIn').value = st.turn; $('turnIn').oninput = e => { st.turn = +e.target.value; build(); };
  { let from = null; const g = $('gr'), go = e => { const b = g.getBoundingClientRect(), t = (((e.clientX - b.left) / b.width) * 640 - G.L) / (G.R - G.L); setPlay(false); cur().t = run.tEnd * Math.max(0, Math.min(1, t)); show(); setPlay(false); };
    g.addEventListener('pointerdown', e => { from = 1; g.setPointerCapture?.(e.pointerId); go(e); }); g.addEventListener('pointermove', e => from && go(e)); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => from = null); }
  { let from = null; const g = $('pic'); g.addEventListener('pointerdown', e => { if (st.tab === 'bd') { from = [e.clientX, st.turn]; g.setPointerCapture?.(e.pointerId); } }); g.addEventListener('pointermove', e => { if (from) { st.turn = Math.max(-80, Math.min(80, from[1] + (e.clientX - from[0]) / 3)); $('turnIn').value = st.turn; build(); } }); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => from = null); }
  $('helpBtn').onclick = e => { const on = $('help').hidden; $('help').hidden = !on; e.currentTarget.setAttribute('aria-expanded', String(on)); };
  $('darkBtn').onclick = e => { const on = document.documentElement.dataset.view !== 'dark'; document.documentElement.dataset.view = on ? 'dark' : 'light'; e.currentTarget.setAttribute('aria-pressed', String(on)); };
  addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
  $('exps').append(...P.tries.map((x, n) => h('div', { class: 'exp' }, h('h3', {}, `${n + 1}. ${x.name}`), h('p', {}, x.ask), h('button', { onclick: () => { const t = copy(START); st.sw = t.sw; st.sh = t.sh; st.bd = t.bd; st.third = x.third || 'w'; [...$('third').querySelectorAll('button')].forEach((b, j) => b.setAttribute('aria-pressed', String((j ? 'p' : 'w') === st.third))); Object.assign(st[x.tab], x.set); setTab(x.tab); $('stage').scrollIntoView({ block: 'nearest' }); } }, 'Set it up'), h('details', {}, h('summary', {}, 'Show answer'), h('p', {}, x.answer)))));
  setTab(st.tab);
  /* TEST HOOK: build.py --test puts the test hook on this line; the shipped pages have none */
}
